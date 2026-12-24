const {attractions,foods}=require('../../knowledge/index')
const i18n=require('../../utils/i18n-runtime')

const CULTURE_CARDS=[
  {id:'salt',attractionId:'xixia-tombs',kicker:'01 · 白',title:'海盐文化',copy:'从中国海盐博物馆到盐镇水街，读懂“因盐而生、因盐而兴”的盐城。',prompt:'海盐文化如何塑造盐城？',routePrompt:'以海盐文化为主线，帮我规划盐城一日游，从中国海盐博物馆和盐镇水街出发'},
  {id:'wetland',attractionId:'helan-mountain',kicker:'02 · 绿',title:'湿地生灵',copy:'丹顶鹤、麋鹿与勺嘴鹬为什么都选择盐城？从黄海湿地寻找答案。',prompt:'丹顶鹤、麋鹿、勺嘴鹬为什么都选择盐城？',routePrompt:'以湿地生灵为主线，帮我规划盐城一日游，想看丹顶鹤、麋鹿和勺嘴鹬'},
  {id:'red',attractionId:'zhenbeibao',kicker:'03 · 红',title:'铁军记忆',copy:'走进新四军纪念馆，听一段盐城与铁军的故事。',prompt:'新四军在盐城留下了什么？',routePrompt:'以铁军记忆为主线，帮我规划盐城一日游，参观新四军纪念馆'},
  {id:'ocean',attractionId:'66-highway',kicker:'04 · 蓝',title:'海洋文化',copy:'沿着黄海一号公路看海、追风，从条子泥读懂盐城的蓝色海岸线。',prompt:'盐城的黄海一号公路和条子泥怎么玩？',routePrompt:'以黄海海洋文化为主线，帮我规划盐城一日游，走黄海一号公路和条子泥'}
]
function localizedName(item,locale){return (item&&item.name&&(item.name[locale]||item.name['zh-CN']))||''}
function findAttraction(id){return attractions.find(item=>item.id===id)}
function buildCultureCards(locale){
  return CULTURE_CARDS.map(card=>{
    const item=findAttraction(card.attractionId)||{}
    return Object.assign({},card,{name:localizedName(item,locale)||card.title,image:item.image||'',credit:item.imageCredit||'',sourceUrl:item.imageSourceUrl||''})
  })
}
function buildGallery(locale){
  const scenicIds=['xixia-tombs','helan-mountain','shapotou','zhenbeibao','shahu','jinsha-island']
  const foodIds=['hand-grabbed-lamb','lamb-noodles']
  const scenic=scenicIds.map(id=>findAttraction(id)).filter(Boolean).map(item=>({id:item.id,type:'attraction',name:localizedName(item,locale),intro:item.intro,image:item.image,credit:item.imageCredit}))
  const flavor=foodIds.map(id=>foods.find(item=>item.id===id)).filter(Boolean).map(item=>({id:item.id,type:'food',name:localizedName(item,locale),intro:item.intro,image:item.image,credit:item.imageCredit}))
  return scenic.concat(flavor)
}
Page({
  data:{locale:'zh-CN',isEnglish:false,isRtl:false,cultureCards:buildCultureCards('zh-CN'),gallery:buildGallery('zh-CN'),questions:['第一次来盐城两天，怎样把海盐文化、湿地和美食排进路线？','带父母来盐城，不想太累，AI 能排一条轻松路线吗？','沿黄海一号公路自驾，一天怎么安排？','只有半天时间，想逛中国海盐博物馆和盐镇水街，怎么排？'],note:'实景图均标注来源，仅用于非商业竞赛展示；版权归原作者/原发布机构所有。'},
  onShow(){i18n.bindPage(this,this.applyLocale)},
  onUnload(){if(this.__localeUnsubscribe)this.__localeUnsubscribe()},
  applyLocale(locale){
    this.setData({locale,isEnglish:locale==='en-US',isRtl:i18n.isRtl(locale),cultureCards:buildCultureCards(locale),gallery:buildGallery(locale)})
  },
  openAsk(e){const prompt=e.currentTarget.dataset.prompt;if(!prompt)return;wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent(prompt)+'&source=culture-hub'})},
  planCulture(e){const id=e.currentTarget.dataset.id;const card=CULTURE_CARDS.find(item=>item.id===id);if(!card||!card.routePrompt)return;wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent(card.routePrompt)+'&source=culture-theme'})},
  startPlan(){wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent('从海盐文化、湿地生灵、铁军记忆和海洋文化出发，帮我规划两天一夜的盐城行程')+'&source=culture-hub'})},
  openItem(e){const data=e.currentTarget.dataset||{};if(!data.id)return;const base=data.type==='food'?'/feature/food/detail?id=':'/feature/attraction/detail?id=';wx.navigateTo({url:base+data.id})},
  onShareAppMessage(){return {title:'盐·风物｜用 AI 读懂盐城的海盐、湿地、铁军与海洋',path:'/pages/shop/index'}}
})
