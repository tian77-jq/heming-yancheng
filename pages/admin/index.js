const tracker=require('../../utils/tracker')
const runtimeState=require('../../utils/runtime-state')
const navigation=require('../../utils/navigation')
const {ipRoles}=require('../../utils/data')
const themeContract=require('../../design-tokens/theme-contract');const motionTokens=require('../../design-tokens/motion-tokens')
const sceneEntry=require('../../utils/scene-entry-controller')
const {regions,getRegion}=require('../../utils/memory-region-registry')
const scanRouter=require('../../utils/safe-scan-router')
const hostRuntime=require('../../utils/host-runtime')
const i18n=require('../../utils/i18n-runtime')
const {attractions,foods}=require('../../knowledge/index')
const tripCart=require('../../utils/trip-cart')
function findPlace(id){return attractions.find(x=>x.id===id)||foods.find(x=>x.id===id)||null}
function placeName(id){const item=findPlace(id);return item&&item.name&&item.name['zh-CN']||''}
function localizedRegion(region,locale){const id=region.regionId||'mountain';const suffix=id==='river'?'River':id==='desert'?'Desert':'Mountain';return Object.assign({},region,{label:i18n.t('my.region'+suffix,locale),emptyState:i18n.t('my.empty'+suffix,locale)})}
const BADGES={"helan-explorer":{id:'helan-explorer',icon:'⌁',name:'丹顶鹤湿地探索者',description:'完成“识盐城”文化关卡'},"xixia-interpreter":{id:'xixia-interpreter',icon:'◇',name:'海盐文化解读者',description:'完成“解文脉”文化关卡'},"ningxia-guide":{id:'ningxia-guide',icon:'＋',name:'盐城旅行推荐官',description:'完成“当导游”文化关卡'},"culture-translator":{id:'culture-translator',icon:'✦',name:'文化转译者',description:'完成“传世界”文化关卡'}}
const ROUTE_PAINS=[
  {id:'distant',mark:'远',tag:'2天取舍',tone:'reed',title:'丹顶鹤、麋鹿、条子泥，能一次玩完吗？',copy:'三个湿地在盐城不同方向，AI 按车程帮你砍掉折返。',prompt:'第一次来盐城玩两天，想看丹顶鹤、麋鹿和条子泥，但不想一天赶三个远郊湿地。请按位置和车程帮我取舍，安排一条不折返的两日路线，并提醒我丹顶鹤放飞时间以景区当天公告为准。'},
  {id:'nodrive',mark:'行',tag:'不自驾',tone:'sea',title:'高铁到盐城，远郊怎么走最省心？',copy:'住哪一片、哪天包车、哪段打车，一次排清。',prompt:'我不自驾，坐高铁到盐城站，想玩两天，去丹顶鹤湿地和中华麋鹿园，或者只选一个顺路的远郊湿地。请按不自驾的方式安排每天怎么走、住哪一片最省折腾，并提醒我远郊包车或正规一日游要提前确认。'},
  {id:'parent',mark:'慢',tag:'带父母',tone:'sun',title:'带父母两天，不想走太多路怎么排？',copy:'一天一个主场，午后留白，不把行程排满。',prompt:'带父母来盐城玩两天，不想走太多路，也不想频繁换酒店。请安排一条轻松的两日路线，一天只放一个主要景点，午后留休息时间，并推荐一家顺路的本地味道。'},
  {id:'oneday',mark:'一',tag:'只有一天',tone:'crane',title:'第一次来只有一天，看什么不遗憾？',copy:'海盐博物馆、水街夜景与本地早餐，刚刚好。',prompt:'第一次来盐城只有一天，不想赶路，想同时感受海盐文化和城市夜景，最好还能吃到本地早餐或八大碗。请帮我排一条市区一日路线，水街傍晚亮灯后再去。'},
  {id:'tide',mark:'潮',tag:'观鸟卡点',tone:'sea',title:'条子泥看鸟，潮汐和放飞时间怎么卡？',copy:'看鸟先看潮，别把时间浪费在空滩上。',prompt:'我想去条子泥看鸟，也想看丹顶鹤。请按两天一夜排路线，一天最多一个远郊主场；提醒我提前查潮汐和保护区公告、丹顶鹤放飞以景区当天公告为准，不要编造具体潮时。'},
  {id:'rain',mark:'雨',tag:'天气备选',tone:'reed',title:'下雨或大风，盐城行程怎么改？',copy:'把室内博物馆顶上来，不把一天浪费在雨里。',prompt:'盐城下雨或大风时，帮我排一条室内一天路线：从中国海盐博物馆、盐城市博物馆、新四军纪念馆里挑两个，适合带父母慢慢看，不要排湿地。'}
]
function buildTravelNotes(trip){
  const c=trip&&trip.constraints||{}
  const ids=(trip&&trip.days||[]).reduce((all,day)=>all.concat((day.items||[]).map(item=>item.knowledgeId||item.id)),[])
  const notes=[]
  if(ids.includes('helan-mountain')||ids.includes('tiange-lake')||ids.includes('shapotou'))notes.push({title:'远郊湿地别贪多',copy:'丹顶鹤湿地在射阳、麋鹿园在大丰、条子泥在东台，方向不同；一天最多安排一个远郊主场。'})
  if(ids.includes('shapotou'))notes.push({title:'条子泥先看潮汐',copy:'看鸟和潮位关系很大，出发前查当日潮汐与保护区公告；不要按固定时间硬等。'})
  if(ids.includes('helan-mountain'))notes.push({title:'丹顶鹤看放飞，不赶场',copy:'常见放飞展示在上午和下午，具体场次以景区当天公告为准，建议把上午留给湿地。'})
  if(c.transport==='public')notes.push({title:'不自驾，远郊别硬排公交',copy:'盐城站—水街—聚龙湖一线住宿吃饭最省心；远郊优先正规包车或一日游，提前确认返程。'})
  if(c.withElderly||c.pace==='relaxed')notes.push({title:'带父母，午后要留白',copy:'一天一个主场，午饭后回酒店休息 1 小时；体力不适时直接取消下一个加点。'})
  if(c.withChildren)notes.push({title:'带孩子，室内外穿插',copy:'长时间车程后安排吃饭或室内馆，避免一天赶两个远郊湿地；亲子项目以现场安全限制为准。'})
  const defaults=[
    {title:'住哪一片最省折腾',copy:'第一次来建议住盐城站—盐镇水街—聚龙湖一带：去市区馆和水街打车近，去远郊也方便集合。'},
    {title:'一顿本地味道怎么点',copy:'早餐试鱼汤面或鸡蛋饼，正餐可点八大碗；湖鲜海鲜先问清价格再下单，避免“时价”纠纷。'},
    {title:'交通时间不要压线',copy:'远郊车程受堵车和路况影响，不要把返程高铁或晚饭卡得太紧；出发前在高德地图复核。'}
  ]
  defaults.forEach(item=>{if(notes.length<3&&!notes.some(note=>note.title===item.title))notes.push(item)})
  return notes.slice(0,3)
}
Page({
  data:{pets:ipRoles,badges:[],preferredPet:'',localeLabel:'中文',hasTrip:false,tripTitle:'还没有旅行计划',tripCopy:'还没有旅行计划，让 AI 带你认识盐城。',favoriteCount:0,wishCount:0,memoryCount:0,journalCount:0,cartItems:[],cartCount:0,selectedCount:0,checkinCount:0,footprints:[],favorites:[],latestJournal:null,routePains:ROUTE_PAINS,travelNotes:buildTravelNotes(null),journeyStats:{},regions,activeRegion:regions.mountain,stars:[],activeStar:null,sceneToken:themeContract.resolve('STAR'),motionToken:motionTokens.grammar.STAR,motionMode:'FULL'},
  onShow(){i18n.bindPage(this,this.applyLocale);sceneEntry.activate(this,'STAR');this.refresh();const hostContext=hostRuntime.active();this.setData({hostContext});if(hostContext)hostRuntime.record('STAR',{},hostContext);tracker.trackEvent('page_view',{page:'my'})},
  onUnload(){if(this.__localeUnsubscribe)this.__localeUnsubscribe()},
  applyLocale(locale){this.setData({locale,isEnglish:locale==='en-US',isRtl:i18n.isRtl(locale),ui:{profile:i18n.t('my.profile',locale),subtitle:i18n.t('my.subtitle',locale),scan:i18n.t('my.scan',locale),settings:i18n.t('my.settings',locale),mall:i18n.t('my.mall',locale),atlas:i18n.t('my.atlas',locale),atlasTitle:i18n.t('my.atlasTitle',locale),memories:i18n.t('my.memories',locale),generateMemory:i18n.t('my.generateMemory',locale),favorites:i18n.t('my.favorites',locale),language:i18n.t('my.language',locale),privacy:i18n.t('my.privacy',locale),clear:i18n.t('my.clear',locale),returnToScenic:i18n.t('my.returnToScenic',locale),portalMountain:i18n.t('my.portalMountain',locale),portalRiver:i18n.t('my.portalRiver',locale),portalDesert:i18n.t('my.portalDesert',locale),continueJourney:i18n.t('my.continueJourney',locale),starDetailCopy:i18n.t('my.starDetailCopy',locale),continueWithCompanion:i18n.t('my.continueWithCompanion',locale),rejoinTrip:i18n.t('my.rejoinTrip',locale),viewContinuePlan:i18n.t('my.viewContinuePlan',locale),planWithAi:i18n.t('my.planWithAi',locale),constellationTitle:i18n.t('my.constellationTitle',locale)}})},
  returnToHost(){hostRuntime.returnToHost()},
  refresh(){
    const trip=runtimeState.get('currentTrip',null)
    const locale=i18n.getCurrentLocale()
    const labels={'zh-CN':'简体中文','en-US':'English',ar:'العربية'}
    const progress=runtimeState.get('culturalProgress',{badges:[]})
    const saved=wx.getStorageSync('hm_trip_memories')||[]
    const journals=wx.getStorageSync('hm_travel_journals')||[]
    const latestRaw=Array.isArray(journals)&&journals.length?journals[0]:null
    const latestJournal=latestRaw?Object.assign({},latestRaw,{excerpt:String(latestRaw.body||'').replace(/\s+/g,' ').slice(0,92)}):null
    const cartItems=tripCart.read()
    const selectedCount=tripCart.selectedItems(cartItems).length
    const favoriteRaw=wx.getStorageSync('hm_favorites')||[]
    const favorites=(Array.isArray(favoriteRaw)?favoriteRaw:[]).filter(x=>x&&x.id).map(item=>{
      const place=findPlace(item.id)
      return Object.assign({},item,{
        type:item.type||(foods.some(f=>f.id===item.id)?'food':'attraction'),
        name:item.name||placeName(item.id)||'盐城风物',
        image:item.image||(place&&place.image)||''
      })
    })
    const checkinRaw=wx.getStorageSync('yc_checkins_v1')||{}
    const footprints=Object.keys(checkinRaw).map(id=>{
      const rec=checkinRaw[id]||{}
      const place=findPlace(id)
      return {
        id,
        name:placeName(id)||id,
        image:(place&&place.image)||'',
        type:foods.some(f=>f.id===id)||rec.type==='food'?'food':'attraction',
        count:Number(rec.count)||0,
        lastAt:Number(rec.lastAt)||0,
        lastLabel:rec.lastAt?new Date(rec.lastAt).toLocaleDateString('zh-CN'):''
      }
    }).filter(x=>x.count>0).sort((a,b)=>b.lastAt-a.lastAt)
    const planned=(trip&&trip.days||[]).reduce((all,day)=>all.concat(day.items||[]),[]).filter(item=>item.type==='attraction')
    const savedStars=saved.map(item=>({memoryId:item.id,landmarkId:item.placeId||item.landmarkId,sceneId:item.sceneId||null,memoryType:'STORY_MEMORY',character:item.agent&&item.agent.id||'camel',tripId:item.tripId||null,storyId:item.storyId||null,createdAt:item.createdAt,visited:false,saved:true,label:item.placeName||'盐城记忆',state:'SAVED'}))
    const plannedStars=planned.map(item=>({memoryId:`planned-${item.id}`,landmarkId:item.landmarkId||item.knowledgeId||item.id,sceneId:item.sceneId||null,memoryType:'TRIP_MEMORY',character:item.character||'camel',tripId:trip.id||null,storyId:null,createdAt:null,visited:false,saved:false,label:item.name||item.title||'盐城行程',state:'PLANNED'}))
    const discovery=[{memoryId:'discovery-helan',landmarkId:'helan-mountain',memoryType:'LANDMARK_MEMORY',label:'丹顶鹤湿地',state:'DISCOVERY_STAR'},{memoryId:'discovery-yellow-river',landmarkId:'yellow-river',memoryType:'LANDMARK_MEMORY',label:'串场河',state:'DISCOVERY_STAR'},{memoryId:'discovery-shapotou',landmarkId:'shapotou',memoryType:'LANDMARK_MEMORY',label:'条子泥',state:'DISCOVERY_STAR'}]
    this.setData({
      badges:(progress.badges||[]).map(id=>BADGES[id]).filter(Boolean),
      hasTrip:!!(trip&&trip.days&&trip.days.length),
      tripTitle:trip&&trip.summary||i18n.t('trip.title',locale),
      tripCopy:trip&&trip.days?i18n.t('trip.saved',locale):i18n.t('trip.subtitle',locale),
      preferredPet:(runtimeState.get('userPreferences',{})||{}).preferredPet||'',
      localeLabel:labels[locale]||'简体中文',
      cartItems,cartCount:cartItems.length,selectedCount,
      checkinCount:footprints.length,footprints,
      favoriteCount:favorites.length,favorites,
      wishCount:tracker.getDesignFavorites().length,
      memoryCount:saved.length,
      journalCount:Array.isArray(journals)?journals.length:0,
      latestJournal,
      journeyStats:tracker.getDashboardStats(),
      travelNotes:buildTravelNotes(trip),
      activeRegion:localizedRegion(this.data.activeRegion||regions.mountain,locale),
      stars:savedStars.concat(plannedStars,discovery)
    })
  },
  switchRegion(e){const id=e.currentTarget.dataset.id;const region=localizedRegion(getRegion(id),i18n.getCurrentLocale());this.setData({activeRegion:null,motionToken:`STAR-PORTAL-${id}-${Date.now()}`},()=>this.setData({activeRegion:region}))},
  openStar(e){const star=this.data.stars.find(item=>item.memoryId===e.currentTarget.dataset.id);if(!star)return;this.setData({activeStar:star});tracker.trackEvent('memory_star_open',{landmarkId:star.landmarkId,memoryType:star.memoryType,state:star.state})},
  closeStar(){this.setData({activeStar:null})},
  noop(){},
  askMemoryAI(){const star=this.data.activeStar;if(!star)return;navigation.openTrip({mode:'guide',prompt:`请介绍${star.label}的真实景观与值得体验的内容`,source:'memory-star'})},
  openTrip(){navigation.openTrip(this.data.hasTrip?{}:{prompt:'第一次来盐城，两天时间，喜欢历史和美食'})},
  openTripCart(){navigation.openTrip({mode:'plan',query:'',autoStart:false,source:'my-cart'})},
  scrollTo(id){if(wx.pageScrollTo)wx.pageScrollTo({selector:'#'+id,duration:260,fail:()=>{}})},
  openFootprints(){this.scrollTo('footprintCard')},
  openItem(e){const data=e&&e.currentTarget&&e.currentTarget.dataset||{};if(!data.id)return;const base=data.type==='food'?'/feature/food/detail?id=':'/feature/attraction/detail?id=';wx.navigateTo({url:base+encodeURIComponent(data.id)})},
  openPain(e){const id=e&&e.currentTarget&&e.currentTarget.dataset&&e.currentTarget.dataset.id;const pain=ROUTE_PAINS.find(item=>item.id===id);if(!pain)return;console.log('[MY_TRIP_PAIN]',{id:pain.id,source:'my-page'});navigation.openTrip({prompt:pain.prompt,mode:'plan',source:'my-trip-pain'})},
  openFavorites(){this.scrollTo('favoritesCard')},
  openMemories(){navigation.navigate('/feature/memory/index')},
  openJournal(){wx.navigateTo({url:'/feature/journal/index?from=my'})},
  openWishlist(){wx.switchTab({url:'/pages/shop/index'})},
  openSettings(){this.openLanguage()},
  openMall(){this.openWishlist()},
  choosePet(e){const id=e.currentTarget.dataset.id;const prefs=runtimeState.get('userPreferences',{});runtimeState.set('userPreferences',Object.assign({},prefs,{preferredPet:id}));this.setData({preferredPet:id});wx.showToast({title:'已记住你的萌宠伙伴',icon:'success'})},
  openLanguage(){navigation.navigate('/pages/language/index')},
  scan(){
    wx.scanCode({success:result=>{
      const route=scanRouter.resolve(result&&result.result)
      if(!route.ok){wx.showToast({title:'暂不支持该二维码',icon:'none'});return}
      wx.navigateTo({url:route.url})
    },fail:()=>{wx.showToast({title:'未完成扫码',icon:'none'})}})
  },
  feedback(){wx.showModal({title:'意见反馈',editable:true,placeholderText:'告诉我们你遇到的问题或建议',success:r=>{if(r.confirm&&r.content){tracker.saveSurvey({type:'游客反馈',message:r.content,source:'my'});wx.showToast({title:'反馈已保存',icon:'success'})}}})},
  about(){wx.showModal({title:'关于鹤鸣盐城',content:'鹤鸣盐城把盐城文旅知识库与云端大模型结合，专注把行程规划做好：按你的天数、同行人、节奏和远郊取舍，排出能出发的路线，再顺手生成 AI 旅记。',showCancel:false})},
  clearLocalData(){wx.showModal({title:'清除本机数据',content:'将删除本机保存的旅行计划、对话、收藏、作品记录、偏好、反馈和诊断记录。此操作不可撤销。',confirmText:'确认清除',confirmColor:'#b54535',success:result=>{if(!result.confirm)return;try{const info=wx.getStorageInfoSync();(info.keys||[]).filter(key=>/^hm_|^helan_|^yc_checkins_v1$|^digitalAssets$|^LAST_TTS_DIAGNOSTIC$/.test(key)).forEach(key=>wx.removeStorageSync(key));this.refresh();wx.showToast({title:'本机数据已清除',icon:'success'})}catch(error){wx.showToast({title:'清除失败，请稍后重试',icon:'none'})}}})},
  privacy(){wx.showModal({title:'隐私与 AI 说明（竞赛体验版）',content:'当前为竞赛体验版，不收费、不需要登录或创建账号。旅行计划、旅记、收藏、作品记录与偏好保存在本机。只有你主动点击生成行程、旅记或讲解时，才会把必要的文字条件发送到微信云托管并调用 OpenCSG 云端大模型；照片只在本机用于旅记排版，不会上传。你可在本页清除本机数据。',showCancel:false})}
})
