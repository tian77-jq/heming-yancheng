const {attractions,foods}=require('../../knowledge/index')
const i18n=require('../../utils/i18n-runtime')
const themeContract=require('../../design-tokens/theme-contract')
const motionTokens=require('../../design-tokens/motion-tokens')
const sceneEntry=require('../../utils/scene-entry-controller')

const CULTURE_CARDS=[
  {id:'salt',attractionId:'xixia-tombs',kicker:'01 · 白',title:'海盐文化',copy:'从中国海盐博物馆到盐镇水街，读懂“因盐而生、因盐而兴”的盐城。',look:'看海盐如何写进一座城的名字'},
  {id:'wetland',attractionId:'helan-mountain',kicker:'02 · 绿',title:'湿地生灵',copy:'丹顶鹤、麋鹿与勺嘴鹬为什么都选择盐城？从黄海湿地寻找答案。',look:'看候鸟、麋鹿与潮汐森林'},
  {id:'red',attractionId:'zhenbeibao',kicker:'03 · 红',title:'铁军记忆',copy:'走进新四军纪念馆，听一段盐城与铁军的故事。',look:'看一座城如何记住铁军'},
  {id:'ocean',attractionId:'66-highway',kicker:'04 · 蓝',title:'海洋文化',copy:'沿着黄海一号公路看海、追风，从条子泥读懂盐城的蓝色海岸线。',look:'看海风、滩涂与黄海一号公路'}
]
const FILTERS=[
  {id:'all',label:'全部',en:'All'},
  {id:'scenic',label:'风景',en:'Scenic'},
  {id:'modern',label:'现代文旅',en:'Modern'},
  {id:'food',label:'盐城味道',en:'Taste'}
]
function localizedName(item,locale){return (item&&item.name&&(item.name[locale]||item.name['zh-CN']))||''}
function findAttraction(id){return attractions.find(item=>item.id===id)}
function buildCultureCards(locale){
  return CULTURE_CARDS.map(card=>{
    const item=findAttraction(card.attractionId)||{}
    return Object.assign({},card,{name:localizedName(item,locale)||card.title,image:item.image||'',credit:item.imageCredit||''})
  })
}
function buildGallery(locale){
  const scenic=attractions.map(item=>{
    const group=item.category==='modern'||item.category==='street'?'modern':'scenic'
    return {
      id:item.id,
      type:'attraction',
      group,
      typeLabel:item.category==='street'?'街巷/美食街':(item.category==='modern'?'现代文旅':'风景'),
      name:localizedName(item,locale),
      intro:item.intro,
      image:item.image,
      credit:item.imageCredit||'实景图',
      photoCount:1+((item.photos||[]).length),
      city:item.city||'盐城'
    }
  })
  const flavor=foods.map(item=>({
    id:item.id,
    type:'food',
    group:'food',
    typeLabel:'味道',
    name:localizedName(item,locale),
    intro:item.intro,
    image:item.image,
    credit:item.imageCredit||'实景图',
    photoCount:1+((item.photos||[]).length),
    city:item.city||'盐城'
  }))
  return scenic.concat(flavor)
}
function filterLabel(filter,locale){const found=FILTERS.find(x=>x.id===filter)||FILTERS[0];return locale==='en-US'?found.en:found.label}

Page({
  data:{
    locale:'zh-CN',
    isEnglish:false,
    isRtl:false,
    filter:'all',
    filters:FILTERS.map(x=>({id:x.id,label:x.label})),
    themeToken:themeContract.resolve('DESERT'),
    motionToken:motionTokens.grammar.DESERT,
    cultureCards:buildCultureCards('zh-CN'),
    gallery:buildGallery('zh-CN'),
    spotCount:attractions.length,
    foodCount:foods.length,
    modernCount:attractions.filter(item=>item.category==='modern'||item.category==='street').length,
    photoCount:buildGallery('zh-CN').reduce((sum,item)=>sum+(item.photoCount||1),0),
    note:'实景图均标注来源，仅用于非商业竞赛展示；版权归原作者/原发布机构所有。开放、票价与演出以官方当日公告为准。'
  },
  onShow(){i18n.bindPage(this,this.applyLocale);sceneEntry.activate(this,'DESERT')},
  onUnload(){if(this.__localeUnsubscribe)this.__localeUnsubscribe()},
  applyLocale(locale){
    const all=buildGallery(locale)
    const filter=this.data.filter||'all'
    this.setData({
      locale,isEnglish:locale==='en-US',isRtl:i18n.isRtl(locale),
      filters:FILTERS.map(x=>({id:x.id,label:locale==='en-US'?x.en:x.label})),
      cultureCards:buildCultureCards(locale),
      gallery:filter==='all'?all:all.filter(item=>item.group===filter)
    })
  },
  setFilter(e){
    const filter=String(e.currentTarget.dataset.filter||'all')
    const all=buildGallery(this.data.locale)
    this.setData({filter,gallery:filter==='all'?all:all.filter(item=>item.group===filter)})
  },
  openCulture(e){
    const id=e.currentTarget.dataset.id
    const card=CULTURE_CARDS.find(item=>item.id===id)
    if(!card||!card.attractionId)return
    wx.navigateTo({url:'/feature/attraction/detail?id='+card.attractionId})
  },
  openItem(e){
    const data=e.currentTarget.dataset||{}
    if(!data.id)return
    const base=data.type==='food'?'/feature/food/detail?id=':'/feature/attraction/detail?id='
    wx.navigateTo({url:base+data.id})
  },
  onShareAppMessage(){return {title:'盐·风物｜读懂盐城的海盐、湿地、铁军、海洋与现代烟火',path:'/pages/shop/index'}}
})