const {attractions,agents}=require('../../knowledge/index')
const checkin=require('../../knowledge/checkin')
const {scenicCollabs}=require('../../utils/data')
const state=require('../../utils/runtime-state')
const navigation=require('../../utils/navigation')
Page({
  data:{item:null,agent:null,guide:null,scene:null,loading:false,error:''},
  onLoad(options){
    const id=options&&options.id
    const aliases={'shapotou-camel-collab':'shapotou','zhenbeibao-fox-collab':'zhenbeibao','huanghe-grand-canyon':'yellow-river-canyon'}
    const item=attractions.find(x=>x.id===(aliases[id]||id))||attractions[0]
    const agent=agents.find(x=>x.id===item.agentId)||agents[2]
    const visual=scenicCollabs.find(x=>x.id===id)
    const guide=checkin.getGuide(item.id)||null
    const scene=checkin.sceneForGuide(item.id)
    this.setData({item:Object.assign({},item,{image:visual&&visual.image||item.image,suitableText:(item.suitableFor||[]).join(' · ')}),agent,guide,scene})
    if(wx.setNavigationBarTitle)wx.setNavigationBarTitle({title:item.name['zh-CN']})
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
  ask(){navigation.openTrip({mode:'plan',prompt:'我想去'+this.data.item.name['zh-CN']+'，请把它排进我的盐城行程，并说说顺路还能去哪'})},
  add(){
    state.addTripItem({id:this.data.item.id,type:'attraction',name:this.data.item.name['zh-CN'],agentId:this.data.item.agentId,image:this.data.item.image})
    wx.showToast({title:'已加入当前行程',icon:'success'})
  },
  goHome(){navigation.switchTab('/pages/index/index')},
  onShareAppMessage(){return {title:`${this.data.item.name['zh-CN']} · 鹤鸣盐城`,path:`/feature/attraction/detail?id=${this.data.item.id}`}}
})