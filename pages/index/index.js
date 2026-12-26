const entries=[
  {id:'trip',icon:'行',title:'AI 行程',copy:'先逛风物，把想去的景点和美食加进清单，再让 AI 按清单排路线；还没选好，也可以进去直接告诉我天数。',url:'/pages/trip/index?mode=plan&source=home-entry',prompt:'',primary:true},
  {id:'journal',icon:'记',title:'AI 旅记',copy:'选几张照片、写一句心情，AI 写成心得与祝福。',url:'/feature/journal/index',prompt:''}
]
const colors=[
  {id:'salt',kicker:'01 · 白',name:'海盐文化',copy:'因盐而生，因盐而兴。',image:'/assets/thumbs/scenic-collab/yancheng_salt_museum.jpg',credit:'图源：视觉中国/VCG（实景图）'},
  {id:'wetland',kicker:'02 · 绿',name:'湿地生灵',copy:'丹顶鹤、麋鹿与勺嘴鹬的栖息地。',image:'/assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg',credit:'图源：新华社发 汤德宏 摄（实景图）'},
  {id:'red',kicker:'03 · 红',name:'铁军记忆',copy:'走进新四军纪念馆，读一座城的骨气。',image:'/assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg',credit:'图源：新华社《时政镜距离》（实景图）'},
  {id:'ocean',kicker:'04 · 蓝',name:'海洋文化',copy:'沿黄海一号公路，把风与海装进口袋。',image:'/assets/thumbs/scenic-collab/yancheng_coastal_road.jpg',credit:'图源：盐城市大丰区人民政府（实景图）'}
]
const personas=[
  {id:'yanYang',name:'丹顶鹤',role:'湿地观察员',image:'/assets/thumbs/products/avatar_yanyang_ai.jpg',credit:'图源：新华社/李博 摄',copy:'从潮汐、芦苇和候鸟迁徙，看懂黄海湿地为什么被世界记住。',prompt:'以湿地观察员的视角，帮我规划盐城一日游，想看丹顶鹤、麋鹿和勺嘴鹬'},
  {id:'luoTuo',name:'勺嘴鹬',role:'海盐故事官',image:'/assets/thumbs/products/avatar_camel_ai.jpg',credit:'图源：新华社/李东明 摄',copy:'沿着串场河与中国海盐博物馆，讲清“盐”怎样写进这座城的名字。',prompt:'以海盐故事官的视角，帮我规划盐城一日游，从中国海盐博物馆和串场河出发'},
  {id:'shaHu',name:'麋鹿',role:'盐城生活向导',image:'/assets/thumbs/products/avatar_fox_ai.jpg',credit:'图源：新华社/杨磊 摄',copy:'从早餐、湖鲜到夜游路线，带你过一天盐城人的日常。',prompt:'以盐城生活向导的视角，帮我规划盐城一日游，吃本地早餐、尝湖鲜、晚上逛盐镇水街'}
]
const narrative=require('../../utils/cultural-narrative-engine')
const runtimeState=require('../../utils/runtime-state')
const memoryEngine=require('../../utils/ningxia-memory-engine')
const themeContract=require('../../design-tokens/theme-contract')
const motionTokens=require('../../design-tokens/motion-tokens')
const characterMotionKit=require('../../design-tokens/character-motion-kit')
const sceneEntry=require('../../utils/scene-entry-controller')
const i18n=require('../../utils/i18n-runtime')
const cityLens=require('../../utils/city-lens')
const initialLens=cityLens.load()
Page({
  data:{entries,colors,personas,stories:narrative.listStories().slice(0,3),sceneMeta:memoryEngine.getScene('mountain'),sceneToken:themeContract.resolve('MOUNTAIN'),motionToken:motionTokens.grammar.MOUNTAIN,motionMode:'FULL',characterMotionKit,hasTrip:false,tripTitle:'',runtimeErrors:0,startedAt:0,lensPresetId:initialLens.presetId,lensPresets:cityLens.presetViews(initialLens.presetId),lensWeights:cityLens.weightTags(initialLens.userWeights)},
  onLoad(){
    const app=getApp&&getApp()
    const startedAt=app&&app.globalData&&app.globalData.startupTimeline&&app.globalData.startupTimeline.APP_LAUNCH||Date.now()
    if(app&&app.globalData&&app.globalData.startupTimeline)app.globalData.startupTimeline.PAGE_LOAD=Date.now()
    this.setData({startedAt})
    try{console.log('[HOME_V2] static shell ready')}catch(error){this.data.runtimeErrors+=1;console.error('[HOME_RUNTIME_CHECK][LOAD]',error)}
  },
  onShow(){
    i18n.bindPage(this,this.applyLocale)
    sceneEntry.activate(this,'MOUNTAIN')
    this.replayHero()
    this.refreshLens()
    const trip=runtimeState.get('currentTrip',null)
    const seen=runtimeState.get('homeOnboardingSeen',false)
    this.setData({hasTrip:Boolean(trip&&trip.days&&trip.days.length),tripTitle:trip&&trip.summary||'',onboardingVisible:!seen})
  },
  replayHero(){
    clearTimeout(this._heroStart);clearTimeout(this._heroEnd)
    this.setData({heroEntering:false})
    if(this.data.motionMode!=='FULL')return
    this._heroStart=setTimeout(()=>{
      this.setData({heroEntering:true})
      this._heroEnd=setTimeout(()=>this.setData({heroEntering:false}),1600)
    },60)
  },
  onHeroLoad(){this.setData({heroImageLoaded:true,heroImageFailed:false});this.replayHero()},
  onHeroError(){this.setData({heroImageLoaded:false,heroImageFailed:true})},
  onHide(){clearTimeout(this._heroStart);clearTimeout(this._heroEnd);this.setData({heroEntering:false})},
  onUnload(){clearTimeout(this._heroStart);clearTimeout(this._heroEnd);if(this.__localeUnsubscribe)this.__localeUnsubscribe()},
  applyLocale(locale){
    const text=key=>i18n.t(`home.${key}`,locale)
    this.setData({locale,isEnglish:locale==='en-US',isRtl:i18n.isRtl(locale),ui:{eyebrow:text('eyebrow'),title:text('title'),subtitle:text('subtitle'),fallback:text('fallback'),caption:text('caption'),credit:text('credit'),vrEntry:text('vrEntry'),tripKicker:text('tripKicker'),tripTitle:text('tripTitle'),newTrip:text('newTrip'),create:text('create'),resumeTrip:text('resumeTrip'),noTrip:text('noTrip'),quick:text('quick'),qaKicker:text('qaKicker'),qaTitle:text('qaTitle'),qaCopy:text('qaCopy'),ask:text('ask'),scrollHint:text('scrollHint'),note:text('note')}})
  },
  onReady(){
    const now=Date.now();const startup=this.data.startedAt?now-this.data.startedAt:0;const app=getApp&&getApp();const timeline=app&&app.globalData&&app.globalData.startupTimeline||{};timeline.STATIC_SHELL_READY=now;timeline.FIRST_INTERACTIVE=now;if(app&&app.globalData)app.globalData.startupTimeline=timeline
    console.log('[HOME_RUNTIME_CHECK]',{startupMs:startup,firstPaintMs:null,firstPaintMeasurement:'NOT_DIRECTLY_MEASURED',timeline:{APP_LAUNCH:timeline.APP_LAUNCH,PAGE_LOAD:timeline.PAGE_LOAD,STATIC_SHELL_READY:timeline.STATIC_SHELL_READY,FIRST_INTERACTIVE:timeline.FIRST_INTERACTIVE},dataCount:{entries:this.data.entries.length,personas:this.data.personas.length,colors:this.data.colors.length},errorCount:this.data.runtimeErrors||0})
  },
  openEntry(e){const ds=e.currentTarget.dataset||{};let url=ds.url;if(!url)return;const path=String(url).split('?')[0];const tab=['/pages/ip/index','/pages/shop/index'].includes(path);wx[tab?'switchTab':'navigateTo']({url,fail:error=>console.error('[HOME_V2][NAV_FAIL]',{url,error})})}
  ,refreshLens(){const lens=cityLens.load();this.setData({lensPresetId:lens.presetId,lensPresets:cityLens.presetViews(lens.presetId),lensWeights:cityLens.weightTags(lens.userWeights)})}
  ,selectLens(e){const id=e&&e.currentTarget&&e.currentTarget.dataset&&e.currentTarget.dataset.id;if(!id)return;const lens=cityLens.savePreset(id);this.setData({lensPresetId:lens.presetId,lensPresets:cityLens.presetViews(lens.presetId),lensWeights:cityLens.weightTags(lens.userWeights)});if(wx.showToast)wx.showToast({title:'讲解视角：'+lens.presetLabel,icon:'none'})}
  ,openDraftPlan(prompt,source){runtimeState.setPendingTripRequest({query:String(prompt||''),mode:'plan',source:source||'home',autoStart:false});wx.navigateTo({url:'/pages/trip/index',fail:error=>console.error('[HOME_V2][PLAN_DRAFT_NAV_FAIL]',{source,error})})}
  ,openAsk(e){const prompt=String(e&&e.currentTarget&&e.currentTarget.dataset&&e.currentTarget.dataset.prompt||'第一次来盐城，两天时间，喜欢历史和美食，从盐城市区开始');this.openDraftPlan(prompt,'home-ask')}
  ,openColors(){wx.switchTab({url:'/pages/shop/index'})}
  ,openColor(e){const id=e.currentTarget.dataset.id;const card=colors.find(item=>item.id===id);if(id==='wetland'||id==='ocean'){const prompt=id==='wetland'?'以湿地生灵为主线，帮我规划盐城一日游，想看丹顶鹤、麋鹿和勺嘴鹬':'以海洋文化为主线，帮我规划盐城一日游，走黄海一号公路和条子泥';this.openDraftPlan(prompt,'home-colour');return}wx.switchTab({url:'/pages/shop/index',fail:()=>console.warn('[HOME][COLOUR]',card&&card.name)})}
  ,openPersona(e){const prompt=String(e.currentTarget.dataset.prompt||'');this.openDraftPlan(prompt,'home-persona')}
  ,openJournal(e){const from=e&&e.currentTarget&&e.currentTarget.dataset&&e.currentTarget.dataset.from;const query=from==='trip'?'?from=trip':'?from=home';wx.navigateTo({url:'/feature/journal/index'+query,fail:()=>wx.showToast({title:'旅记页暂时无法打开',icon:'none'})})}
  ,openStory(e){wx.navigateTo({url:'/feature/ip/detail?storyId='+e.currentTarget.dataset.id})}
  ,dismissOnboarding(){runtimeState.set('homeOnboardingSeen',true);this.setData({onboardingVisible:false})}
  ,closeTrip(){runtimeState.clear('currentTrip');this.setData({hasTrip:false,tripTitle:''})}
  ,newTrip(){wx.switchTab({url:'/pages/shop/index'})}
  ,resumeTrip(){wx.navigateTo({url:'/pages/trip/index?mode=resume'})}
  ,openDestination(e){const url=e.currentTarget.dataset.url;if(url)wx.navigateTo({url})}
  ,openTrip(){wx.navigateTo({url:'/pages/trip/index'})}
  ,openCreate(){this.openJournal()}
  ,openImmersive(){wx.navigateTo({url:'/feature/immersive/index'})}
  ,startTrip(){wx.navigateTo({url:'/pages/trip/index'})}
  ,handleHomePlanRuntime(){const prompt=String(this.data.heroPrompt||'').trim();if(prompt)runtimeState.setPendingTripRequest({query:prompt,mode:'plan',source:'home-ask'});return prompt}
  ,handleHomePetRuntime(){const request={query:'以湿地观察员的视角，帮我规划盐城一日游，想看丹顶鹤、麋鹿和勺嘴鹬',mode:'plan',source:'home-pet',autoStart:true};runtimeState.setPendingTripRequest(request);return Promise.resolve(request)}
  ,go(e){const url=e&&e.currentTarget&&e.currentTarget.dataset&&e.currentTarget.dataset.to;if(!url)return;const isTrip=url.indexOf('/pages/trip/index')===0;if(isTrip)runtimeState.setPendingTripRequest({query:'',mode:'plan',source:'home-entry',autoStart:false});wx.navigateTo({url})}
})
