const {attractions,agents}=require('../../knowledge/index')
const checkin=require('../../knowledge/checkin')
const guideFallback=require('../utils/guide-fallback')
const checkinAI=require('../../utils/checkin-ai')
const {scenicCollabs}=require('../../utils/data')
const navigation=require('../../utils/navigation')
const tripCart=require('../../utils/trip-cart')

const FAV_KEY='hm_favorites'

function readFavorites(){
  try{
    const raw=wx.getStorageSync(FAV_KEY)
    const list=Array.isArray(raw)?raw:[]
    return list.filter(item=>item&&item.id).map(item=>({
      id:String(item.id),type:item.type||'attraction',name:item.name||'',
      image:item.image||'',addedAt:item.addedAt||0
    }))
  }catch(error){return []}
}

function writeFavorites(list){
  try{wx.setStorageSync(FAV_KEY,list.slice(0,200))}catch(error){console.warn('[FAV] write fail',error)}
}

function isFavorite(id,type){
  return readFavorites().some(item=>item.id===String(id)&&item.type===type)
}

Page({
  data:{
    item:null,agent:null,guide:null,scene:null,
    gallery:[],activePhoto:0,activeCredit:'',
    inCart:false,liked:false,
    chatOpen:false,chatInput:'',chatMessages:[],chatLoading:false,suggestions:[],
    loading:false,error:''
  },
  onLoad(options){
    const id=options&&options.id
    const aliases={'shapotou-camel-collab':'shapotou','zhenbeibao-fox-collab':'zhenbeibao','huanghe-grand-canyon':'yellow-river-canyon'}
    const item=attractions.find(x=>x.id===(aliases[id]||id))||attractions[0]
    const agent=agents.find(x=>x.id===item.agentId)||agents[2]
    const visual=scenicCollabs.find(x=>x.id===id)
    const guide=guideFallback.forAttraction(item)||null
    const scene=checkin.sceneForGuide(item.id)
    const cover=visual&&visual.image||item.image
    const gallery=[{url:cover,credit:item.imageCredit||'实景图'}].concat(item.photos||[]).filter((photo,index,list)=>photo&&photo.url&&list.findIndex(p=>p.url===photo.url)===index)
    const title=item.name['zh-CN']
    this.setData({
      item:Object.assign({},item,{image:cover,suitableText:(item.suitableFor||[]).join(' · ')}),
      agent,guide,scene,gallery,activePhoto:0,
      activeCredit:gallery.length?gallery[0].credit:'',
      suggestions:(guide&&guide.askSuggestions||[]).slice(0,3)
    })
    this.refreshState()
    if(wx.setNavigationBarTitle)wx.setNavigationBarTitle({title})
  },
  onShow(){this.refreshState()},
  refreshState(){
    const item=this.data.item
    if(!item)return
    this.setData({
      inCart:tripCart.has({id:item.id,type:'attraction'}),
      liked:isFavorite(item.id,'attraction')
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
    const exists=list.some(x=>x.id===item.id&&x.type==='attraction')
    const next=exists?list.filter(x=>!(x.id===item.id&&x.type==='attraction')):list.concat([{
      id:item.id,type:'attraction',name:item.name['zh-CN'],image:item.image,addedAt:Date.now()
    }])
    writeFavorites(next)
    this.setData({liked:!exists})
    wx.showToast({title:exists?'已取消收藏':'已收藏，可在「我的」查看',icon:exists?'none':'success'})
  },
  openCheckin(){
    const item=this.data.item
    if(!item)return
    wx.navigateTo({url:'/feature/checkin/index?id='+encodeURIComponent(item.id)})
  },
  openImmersive(){
    const scene=this.data.scene
    if(!scene){wx.showToast({title:'这个点位暂时只有图文讲解，先拍照打卡吧',icon:'none'});return}
    wx.navigateTo({url:'/feature/immersive/index?hotspot='+encodeURIComponent(scene.hotspot)})
  },
  addToCart(){
    const item=this.data.item
    if(!item)return
    tripCart.add({id:item.id,type:'attraction',name:item.name['zh-CN'],source:'detail',image:item.image,agentId:item.agentId})
    this.setData({inCart:true})
    wx.showToast({title:'已加入行程清单，可继续逛',icon:'success'})
  },
  goTripCart(){
    navigation.openTrip({mode:'plan',query:'',autoStart:false,source:'detail-cart'})
  },
  toggleAsk(){this.setData({chatOpen:!this.data.chatOpen})},
  onAskInput(e){this.setData({chatInput:e.detail.value})},
  tapSuggestion(e){this.askQuestion(e.currentTarget.dataset.q||'')},
  submitAsk(){this.askQuestion(this.data.chatInput)},
  async askQuestion(raw){
    const question=String(raw||'').trim()
    if(!question||this.data.chatLoading)return
    const guide=this.data.guide
    if(!guide){wx.showToast({title:'这个点位暂时没有讲解资料',icon:'none'});return}
    const history=this.data.chatMessages.map(msg=>({role:msg.role==='ai'?'assistant':'user',content:msg.text})).slice(-6)
    const messages=this.data.chatMessages.concat([{id:'u'+Date.now(),role:'user',text:question}])
    this.setData({chatMessages:messages,chatInput:'',chatLoading:true,chatOpen:true})
    try{
      const res=await checkinAI.askGuide(guide,question,history)
      const answer=(res&&res.answer)||'这次没查到讲解内容，可以先看上面的图文介绍。'
      this.setData({
        chatMessages:messages.concat([{id:'a'+Date.now(),role:'ai',text:answer,source:res&&res.source||'local-fallback'}]),
        chatLoading:false
      })
    }catch(error){
      this.setData({
        chatMessages:messages.concat([{id:'a'+Date.now(),role:'ai',text:'AI 讲解暂时没有回应，可以先看页面里的图文介绍，或稍后再问。',source:'local-fallback'}]),
        chatLoading:false
      })
    }
  },
  goHome(){navigation.switchTab('/pages/index/index')},
  onShareAppMessage(){return {title:`${this.data.item.name['zh-CN']} · 鹤鸣盐城`,path:`/feature/attraction/detail?id=${this.data.item.id}`}}
})