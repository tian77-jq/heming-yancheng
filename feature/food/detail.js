const {foods,agents}=require('../../knowledge/index')
const guideFallback=require('../utils/guide-fallback')
const checkinAI=require('../../utils/checkin-ai')
const navigation=require('../../utils/navigation')
const tripCart=require('../../utils/trip-cart')

const FAV_KEY='hm_favorites'
const CHECKIN_KEY='yc_checkins_v1'

function readFavorites(){
  try{
    const raw=wx.getStorageSync(FAV_KEY)
    return (Array.isArray(raw)?raw:[]).filter(item=>item&&item.id).map(item=>({
      id:String(item.id),type:item.type||'food',name:item.name||'',image:item.image||'',addedAt:item.addedAt||0
    }))
  }catch(error){return []}
}
function writeFavorites(list){try{wx.setStorageSync(FAV_KEY,list.slice(0,200))}catch(error){console.warn('[FAV] write fail',error)}}
function isFavorite(id,type){return readFavorites().some(item=>item.id===String(id)&&item.type===type)}
function readCheckins(){try{return wx.getStorageSync(CHECKIN_KEY)||{}}catch(error){return {}}}
function addFoodCheckin(id){
  try{
    const all=readCheckins()
    const prev=all[id]||{}
    all[id]={count:(Number(prev.count)||0)+1,lastAt:Date.now(),type:'food'}
    wx.setStorageSync(CHECKIN_KEY,all)
    return all[id].count
  }catch(error){return 1}
}

Page({
  data:{
    item:null,agent:null,guide:null,
    gallery:[],activePhoto:0,activeCredit:'',
    inCart:false,liked:false,checkinCount:0,
    chatInput:'',chatMessages:[],chatLoading:false,suggestions:[]
  },
  onLoad(options){
    const item=foods.find(x=>x.id===(options&&options.id))||foods[0]
    const agent=agents.find(x=>x.id===item.agentId)||agents[2]
    const guide=guideFallback.forFood(item)
    const gallery=[{url:item.image,credit:item.imageCredit||'实景图'}].concat(item.photos||[]).filter((photo,index,list)=>photo&&photo.url&&list.findIndex(p=>p.url===photo.url)===index)
    const record=readCheckins()[item.id]||{}
    this.setData({
      item,agent,guide,gallery,activePhoto:0,
      activeCredit:gallery.length?gallery[0].credit:'',
      checkinCount:Number(record.count)||0,
      suggestions:(guide&&guide.askSuggestions||[]).slice(0,3)
    })
    this.refreshState()
    if(wx.setNavigationBarTitle)wx.setNavigationBarTitle({title:item.name['zh-CN']})
  },
  onShow(){this.refreshState()},
  refreshState(){
    const item=this.data.item
    if(!item)return
    this.setData({
      inCart:tripCart.has({id:item.id,type:'food'}),
      liked:isFavorite(item.id,'food')
    })
  },
  selectPhoto(e){
    const index=Number(e.currentTarget.dataset.index)
    const photo=this.data.gallery[index]
    if(!photo)return
    this.setData({activePhoto:index,activeCredit:photo.credit||''})
  },
  previewPhoto(){
    const photo=this.data.gallery[this.data.activePhoto]
    if(photo&&wx.previewImage)wx.previewImage({urls:this.data.gallery.map(x=>x.url),current:photo.url})
  },
  toggleFavorite(){
    const item=this.data.item
    if(!item)return
    const list=readFavorites()
    const exists=list.some(x=>x.id===item.id&&x.type==='food')
    const next=exists?list.filter(x=>!(x.id===item.id&&x.type==='food')):list.concat([{
      id:item.id,type:'food',name:item.name['zh-CN'],image:item.image,addedAt:Date.now()
    }])
    writeFavorites(next)
    this.setData({liked:!exists})
    wx.showToast({title:exists?'已取消收藏':'已收藏，可在「我的」查看',icon:exists?'none':'success'})
  },
  foodCheckin(){
    const item=this.data.item
    if(!item)return
    const count=addFoodCheckin(item.id)
    this.setData({checkinCount:count})
    wx.showToast({title:'已打卡这道味道，可在「我的」查看',icon:'success'})
  },
  addToCart(){
    const item=this.data.item
    if(!item)return
    tripCart.add({id:item.id,type:'food',name:item.name['zh-CN'],source:'food-detail',image:item.image,agentId:item.agentId})
    this.setData({inCart:true})
    wx.showToast({title:'已加入行程清单，可继续逛',icon:'success'})
  },
  goTripCart(){navigation.openTrip({mode:'plan',query:'',autoStart:false,source:'food-detail-cart'})},
  goShop(){navigation.switchTab('/pages/shop/index')},
  onAskInput(e){this.setData({chatInput:e.detail.value})},
  tapSuggestion(e){this.askQuestion(e.currentTarget.dataset.q||'')},
  submitAsk(){this.askQuestion(this.data.chatInput)},
  async askQuestion(raw){
    const question=String(raw||'').trim()
    if(!question||this.data.chatLoading)return
    const guide=this.data.guide
    if(!guide){wx.showToast({title:'这道味道暂时没有讲解资料',icon:'none'});return}
    const history=this.data.chatMessages.map(msg=>({role:msg.role==='ai'?'assistant':'user',content:msg.text})).slice(-6)
    const messages=this.data.chatMessages.concat([{id:'u'+Date.now(),role:'user',text:question}])
    this.setData({chatMessages:messages,chatInput:'',chatLoading:true})
    try{
      const res=await checkinAI.askGuide(guide,question,history)
      const answer=(res&&res.answer)||'这次没查到讲解内容，可以先看上面的风味介绍。'
      this.setData({chatMessages:messages.concat([{id:'a'+Date.now(),role:'ai',text:answer,source:res&&res.source||'local-fallback'}]),chatLoading:false})
    }catch(error){
      this.setData({chatMessages:messages.concat([{id:'a'+Date.now(),role:'ai',text:'AI 讲解暂时没有回应，可以先看页面里的风味介绍，或稍后再问。',source:'local-fallback'}]),chatLoading:false})
    }
  },
  goHome(){navigation.switchTab('/pages/index/index')},
  onShareAppMessage(){return {title:`${this.data.item.name['zh-CN']} · 盐城味道`,path:`/feature/food/detail?id=${this.data.item.id}`}}
})