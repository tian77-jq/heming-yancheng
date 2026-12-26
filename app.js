let cloudConfig={
  envId:'',
  AI_MODE:'local',
  featureVisionEnabled:false,
  cloudAiProvider:'unavailable',
  cloudAiModel:'unavailable'
}
const i18nRuntime=require('./utils/i18n-runtime')
try {
  cloudConfig=Object.assign(cloudConfig,require('./config/cloud'))
} catch (error) {
  // Configuration failure must not prevent App() registration or page render.
  console.error('[BOOT][CONFIG_FAIL]',error&&error.message)
}

function safeStorage(key,fallback){
  try{return wx.getStorageSync(key)||fallback}catch(error){console.error('[BOOT][STORAGE_FAIL]',{key,message:error&&error.message});return fallback}
}

App({
  globalData: {
    projectName: '鹤鸣盐城',
    version: '2026 盐城站',
    currentLocale: i18nRuntime.getCurrentLocale(),
    // 生产环境请由安全后端提供 AI 能力；客户端不得保存模型密钥。
    aiServiceBaseUrl: '',
    AI_MODE:cloudConfig.AI_MODE,
    networkOnline:null,
    featureVisionEnabled:cloudConfig.featureVisionEnabled,
    tripIsTabBar:false,
    currentTrip: safeStorage('hm_currentTrip',null),
    currentQuery: safeStorage('hm_currentQuery',''),
    userPreferences: safeStorage('hm_userPreferences',{}),
    buildId: '20261225-heming-yancheng-v0.16.0'
  },
  onLaunch() {
    this.globalData.currentLocale=i18nRuntime.initialize(this)
    const launchAt=Date.now()
    this.globalData.startupTimeline={APP_LAUNCH:launchAt}
    console.log('[BUILD] '+this.globalData.buildId)
    console.log('[DEVICE_REVIEW_CANDIDATE]',false)
    console.log('[VERSION] '+this.globalData.version)
    console.log('[BOOT][COMPONENT_MODE]',{lazyCodeLoading:'disabled',customComponentCount:0})
    try{if(!wx.getStorageSync('hm_started_at'))wx.setStorageSync('hm_started_at',launchAt)}catch(error){console.error('[BOOT][START_MARK_FAIL]',error)}
    console.log('[BOOT] static home mode; cloud services are lazy')
    console.log('[BOOT][CLOUD_INIT_DEFERRED]',{reason:'feature-service-lazy-init'})
    this.watchNetworkState()
  },
  watchNetworkState(){
    if(typeof wx==='undefined')return
    const set=online=>{this.globalData.networkOnline=online}
    if(typeof wx.getNetworkType==='function')try{wx.getNetworkType({success:res=>set(!res||res.networkType!=='none'),fail:()=>set(null)})}catch(error){set(null)}
    if(typeof wx.onNetworkStatusChange==='function')try{wx.onNetworkStatusChange(res=>set(!res||res.isConnected!==false))}catch(error){}
  },
  onShow() {
    const locale = i18nRuntime.getCurrentLocale()
    if (typeof wx !== 'undefined' && typeof wx.nextTick === 'function') wx.nextTick(() => i18nRuntime.syncTabBar(locale))
    else setTimeout(() => i18nRuntime.syncTabBar(locale), 0)
  },
  onError(error) {
    const message = String(error || 'UNKNOWN_APP_ERROR')
    console.error('[APP_RUNTIME_ERROR]', message)
    try { wx.setStorageSync('hm_last_runtime_error', {message, at: Date.now()}) } catch (ignore) {}
  },
  onPageNotFound(res) {
    console.error('[PAGE_NOT_FOUND]',res)
    const pathParts = res && res.path ? String(res.path).split('/') : []
    if (pathParts[1] === 'feature' && pathParts[2] === 'create') {
      wx.redirectTo({url:'/feature/create/index'})
    }
  }
})


