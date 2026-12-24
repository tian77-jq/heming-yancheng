const assert=require('assert')
const path=require('path')
const ROOT=path.resolve(__dirname,'..')
const storage=new Map()
const toasts=[]

global.wx={
  getStorageSync:key=>storage.get(key),
  setStorageSync:(key,value)=>storage.set(key,value),
  removeStorageSync:key=>storage.delete(key),
  getNetworkType:options=>{options&&options.success&&options.success({networkType:'none'})},
  onNetworkStatusChange:()=>{},
  showToast:options=>{toasts.push(options||{});return toasts.length},
  showLoading:()=>{},hideLoading:()=>{},showModal:()=>{},
  nextTick:callback=>{try{callback()}catch(error){setTimeout(()=>{throw error},0)}},
  navigateTo:()=>{},switchTab:()=>{},redirectTo:()=>{}
}

let appConfig=null
global.App=config=>{appConfig=config}
require(path.join(ROOT,'app.js'))
const appContext={globalData:{networkOnline:null}}
appConfig.watchNetworkState.call(appContext)
assert.strictEqual(appContext.globalData.networkOnline,false,'app tracks offline state from wx.getNetworkType')
global.getApp=()=>({globalData:{networkOnline:false,startupTimeline:{}}})
global.getCurrentPages=()=>[]

const tripCart=require(path.join(ROOT,'utils/trip-cart'))
tripCart.clear()
const cloudAi=require(path.join(ROOT,'utils/cloud-ai'))

let pageConfig=null
global.Page=config=>{pageConfig=config}
require(path.join(ROOT,'pages/ai-create/index.js'))

function makePage(config){
  const page=Object.assign({},config,{data:JSON.parse(JSON.stringify(config.data||{}))})
  page.setData=function(patch,callback){
    Object.keys(patch||{}).forEach(key=>{
      if(key.indexOf('.')>=0){
        const parts=key.split('.')
        let target=this.data
        for(let i=0;i<parts.length-1;i++){
          if(!target[parts[i]]||typeof target[parts[i]]!=='object')target[parts[i]]={}
          target=target[parts[i]]
        }
        target[parts[parts.length-1]]=patch[key]
      }else this.data[key]=patch[key]
    })
    if(typeof callback==='function')callback.call(this)
  }
  return page
}

function waitUntil(predicate,label){
  return new Promise((resolve,reject)=>{
    const started=Date.now()
    const timer=setInterval(()=>{
      if(predicate()){clearInterval(timer);resolve()}
      else if(Date.now()-started>3000){clearInterval(timer);reject(new Error('timeout: '+label))}
    },10)
  })
}

;(async()=>{
  // Offline text AI must fail fast into the existing local fallback rather than wait on remote timeout.
  const started=Date.now()
  let offlineReason=''
  try{await cloudAi.extractIntent('第一次来盐城，两天时间',{days:2,city:'盐城市区'},'zh-CN')}catch(error){offlineReason=error.message}
  assert.strictEqual(offlineReason,'CLOUD_AI_UNAVAILABLE','offline text AI reports cloud unavailable')
  assert(Date.now()-started<800,'offline preflight returns immediately')

  // AI create page: offline still produces a truthful local template card, can be saved, and buttons show selections.
  const createPage=makePage(pageConfig)
  createPage.onLoad({storyId:'mountain'})
  assert(createPage.data.prompt.includes('丹顶鹤湿地'),'create page pre-fills a real prompt')
  createPage.choose({currentTarget:{dataset:{field:'scene',value:'条子泥'}}})
  createPage.choose({currentTarget:{dataset:{field:'pet',value:'麋鹿'}}})
  assert.strictEqual(createPage.data.scene,'条子泥')
  assert.strictEqual(createPage.data.pet,'麋鹿')
  assert(createPage.data.prompt.includes('条子泥'),'choice updates the prompt')
  createPage.generate()
  await waitUntil(()=>createPage.data.loading===false&&Boolean(createPage.data.result),'create fallback result')
  assert.strictEqual(createPage.data.error,'','offline fallback is not shown as a fatal error')
  assert.strictEqual(createPage.data.result.isLocalComposition,true,'offline create is explicitly marked as local composition')
  assert(createPage.data.imageUrl.includes('shapotou'),'local card picks the matching real scenery asset')
  assert(createPage.data.notice.includes('未调用云端 AI 生图'),'local card explains it did not call cloud image generation')
  assert(!/access_token|trace:|callFunction/i.test(createPage.data.notice),'local card notice hides raw cloud diagnostics')
  assert(createPage.data.promptObject&&createPage.data.promptObject.scene==='条子泥','prompt summary still shows selected values for local cards')
  assert(createPage.data.composition&&createPage.data.composition.location==='条子泥','composition metadata matches the selected scene')
  createPage.saveWork()
  const works=storage.get('digitalAssets')||[]
  assert.strictEqual(works.length,1,'local template card can be saved for the demo flow')
  assert.strictEqual(createPage.data.saved,true,'save state shows confirmation')
  assert.strictEqual(works[0].provider,'local-composition')
  assert.strictEqual(works[0].commercialStatus,'LOCAL_DEMO_ONLY','local card keeps a distinct non-production record')
  assert(toasts.some(item=>item.title==='本地体验卡已保存'),'local save confirms truthfully')

  // Discover page: food add button reflects the shared cart state and toggles back.
  pageConfig=null
  global.Page=config=>{pageConfig=config}
  require(path.join(ROOT,'pages/ip/index.js'))
  const ipPage=makePage(pageConfig)
  ipPage.onShow()
  const foodTitle=ipPage.data.foodCollabs&&ipPage.data.foodCollabs[0]&&ipPage.data.foodCollabs[0].title
  assert(foodTitle,'discover page has food items')
  ipPage.addFood({currentTarget:{dataset:{food:foodTitle}}})
  assert.strictEqual(ipPage.data.addedFoodIds[foodTitle],true,'add button switches to added state')
  assert(tripCart.read().some(item=>item.name===foodTitle),'food enters the shared cart')
  ipPage.addFood({currentTarget:{dataset:{food:foodTitle}}})
  assert.strictEqual(ipPage.data.addedFoodIds[foodTitle],undefined,'second tap removes the added state')
  assert(!tripCart.read().some(item=>item.name===foodTitle),'second tap removes the food from the shared cart')
  tripCart.clear()

  // Trip page: selected places flow through the real page plan button into a local generated route.
  pageConfig=null
  global.Page=config=>{pageConfig=config}
  require(path.join(ROOT,'pages/trip/index.js'))
  tripCart.add({id:'helan-rock-painting',type:'attraction',name:'海盐文化',source:'immersive-vr'})
  tripCart.add({id:'xixia-tombs',type:'attraction',name:'中国海盐博物馆',source:'immersive-vr'})
  tripCart.add({id:'food-盐城八大碗',type:'food',name:'盐城八大碗',source:'discover'})
  const tripPage=makePage(pageConfig)
  tripPage.onLoad({mode:'plan'})
  assert.strictEqual(tripPage.data.addedItems.length,3,'trip page loads the shared selected list')
  tripPage.inputPrompt({detail:{value:'第一次来盐城，两天时间，从盐城市区出发，喜欢历史文化和美食'}})
  tripPage.planSelected()
  assert.strictEqual(tripPage.data.loading,true,'plan button enters loading state')
  await waitUntil(()=>tripPage.data.loading===false&&(tripPage.data.hasPlan||Boolean(tripPage.data.error)),'trip local plan result',)
  assert.strictEqual(tripPage.data.error,'','trip page produces a plan without network')
  assert.strictEqual(tripPage.data.hasPlan,true,'trip page renders the generated plan')
  const planIds=tripPage.data.plan.days.flatMap(day=>day.items.map(item=>item.id))
  assert(planIds.includes('helan-rock-painting')&&planIds.includes('xixia-tombs')&&planIds.includes('hand-grabbed-lamb'),'selected places enter the actual page itinerary')
  assert(tripPage.data.plan.aiSource==='local-fallback','offline plan is marked as local fallback')
  tripPage.createMemory()
  tripPage.composeMemory()
  assert(tripPage.data.workspace.createState.card,'trip page composes a memory card from the generated route')
  tripPage.saveWorkspaceMemory()
  const savedMemories=storage.get('hm_trip_memories')||[]
  assert.strictEqual(savedMemories.length,1,'saved memory is persisted for the star atlas')
  assert(savedMemories[0].copy.includes(tripPage.data.plan.summary),'memory card keeps the generated route summary')
  pageConfig=null
  global.Page=config=>{pageConfig=config}
  require(path.join(ROOT,'pages/admin/index.js'))
  const adminPage=makePage(pageConfig)
  adminPage.onShow()
  assert.strictEqual(adminPage.data.memoryCount,1,'star atlas reads the newly saved memory')
  assert(adminPage.data.stars.some(star=>star.state==='SAVED'&&star.saved===true),'saved memory lights a star in the atlas')
  tripCart.clear()

  console.log('prototype-e2e-test PASS: offline fast fallback -> truthful local create card -> save -> discover food add-state -> page-level selected trip plan -> memory save -> star atlas read')
})().catch(error=>{
  console.error('prototype-e2e-test FAIL',error)
  process.exit(1)
})