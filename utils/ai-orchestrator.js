const cloudAI=require('./cloud-ai')
const cityLens=require('./city-lens')
const tripAgent=require('./trip-agent')
const guard=require('./hallucination-guard')
const askPet=require('./ask-pet-ai')
const {responseModeRouter}=require('./response-mode-router')
const conversation=require('./conversation-state')
const conversationManager=require('./conversation-manager')
const touristMemory=require('./tourist-context-memory')
const formatter=require('./response-formatter')
const {styleFor}=require('./response-style')
const {parseTouristContext}=require('./tourist-context-parser')
const {responseBehaviorRouter}=require('./response-behavior-router')
const {cleanAnswer}=require('./response-formatter')
const config=require('../config/cloud')
const personalityLayer=require('./tourist-personality-layer')
const {parseTouristEntities}=require('./tourist-entity-parser')
const scenicVisionService=require('../services/scenicVisionService')
// Keep the release compatibility service reachable from the unified Agent Core;
// it adapts the existing local planner and does not create a second planner.
const tripService=require('../services/trip-service')
const taskContract=require('./task-contract')
const regionalStrategies=require('./trip-regional-strategies')
const feasibility=require('../services/plan-feasibility')
const locationContext=require('./amap-location-context')
const knowledgeCatalog=require('../knowledge/index')
const travelTools=require('./travel-tools')
const foodNearby=require('./food-nearby')

// 回答卡上的高德入口：只使用项目已核验的点位坐标或高德搜索链接，不伪造门店。
function answerMapActions(question,result){
  const actions=[]
  const text=String(question||'')
  if(foodNearby.needsFoodQuestion(text)){
    const food=foodNearby.getFoodTool(text)
    if(food&&food.amapSearchUrl)actions.push({label:'高德搜周边美食',url:food.amapSearchUrl})
  }
  const ids=(result&&result.knowledgeIds)||[]
  let spot=ids.map(id=>locationContext.SPOT_MAP[id]).find(Boolean)||null
  if(!spot){const spots=locationContext.SPOTS.slice().sort((a,b)=>String(b.name||'').length-String(a.name||'').length);spot=spots.find(item=>text.includes(item.name)||(item.short&&text.includes(item.short)))||null}
  if(spot&&!actions.some(item=>item.spotId===spot.id))actions.push({label:`高德地图看${spot.short||spot.name}`,url:locationContext.amapMarkerUrl(spot.id),latitude:spot.latitude,longitude:spot.longitude,name:spot.name,spotId:spot.id})
  return actions.slice(0,2)
}
// 回答执行度：仅按可解释的后台权重（来源、质量门禁、长度、知识命中、工具核验）计算，不是模型自评。
function textExecutionScore(result,question){
  let score=result&&result.source==='cloud'?55:(result&&result.source==='grounded-knowledge'?30:20)
  const gate=String(result&&result.quality_gate||'')
  if(/OPEN_CLOUD_ANSWER|CLOUD_POLISHED$|CLOUD_POLISHED$|CLOUD_POLISHED_REALTIME_CAVEATED/.test(gate))score+=15
  else if(/KEPT_WITH_WARNING/.test(gate))score+=10
  else score+=4
  const len=String(result&&result.answer||'').length
  score+=len>=80?10:len>=40?6:2
  if(result&&Array.isArray(result.knowledgeIds)&&result.knowledgeIds.length)score+=10
  if(/天气|气温|温度|下雨|降雨|预报|日出/.test(String(question||''))&&/Open-Meteo/.test(String(result&&result.answer||'')))score+=10
  return Math.max(40,Math.min(100,score))
}

function pipelineTrace(data){console.log('[AI_PIPELINE_TRACE]',JSON.stringify(data))}
function promptType(behavior,entryMode){if(entryMode==='guide'&&behavior==='DIRECT_ANSWER')return 'open_answer';return behavior==='FOOD_GUIDE'?'food_answer':behavior==='NIGHT_GUIDE'?'night_answer':behavior==='STORY_EXPLANATION'?'story_answer':behavior==='TRIP_PLAN'?'trip_plan':behavior==='ADJUST_TRIP'?'adjustment':'direct_answer'}
function selectedAgent(behavior,character){const legacy={yanYang:'rock-goat',luoTuo:'camel',shaHu:'sand-fox'};return legacy[character]||'none'}
function tripContract(plan){
  if(!plan||!Array.isArray(plan.days))return plan
  return Object.assign({},plan,{daysPlan:plan.days.map((day,index)=>({day:index+1,theme:day.date||`第${index+1}天`,morning:(day.items||[]).filter(item=>/^08|^09|^10|^11/.test(String(item.time||''))),afternoon:(day.items||[]).filter(item=>/^12|^13|^14|^15|^16/.test(String(item.time||''))),evening:(day.items||[]).filter(item=>/^17|^18|^19|^20|^21/.test(String(item.time||''))),notes:[]}))})
}
function checkedPlan(plan,constraints){const checked=feasibility.evaluate(guard.guardPlan(plan),constraints||{});const annotated=locationContext.annotatePlan(checked.plan,constraints||{});return {plan:tripContract(Object.assign({},annotated,{feasibility:checked.feasibility})),feasibility:checked.feasibility}}
function requestedUnknownPlace(value){
  const text=String(value||'').trim()
  const match=text.match(/[\u4e00-\u9fa5A-Za-z0-9·]{2,24}(?:景区|公园|古镇|寺|峡谷|陵|海盐文化|博物馆|影城|湖|石窟|湿地|花海)/)
  return String(match&&match[0]||'盐城小众旅行目的地').replace(/^(?:我|我们|游客)?(?:想|要|准备|计划)?去/,'').slice(-24)
}

function adjustmentText(instruction,parsed){
  if(!parsed||!parsed.changes)return instruction
  const changes=parsed.changes
  const labels=[]
  if(changes.pace==='slow'||changes.elderlyFriendly)labels.push('少走一点')
  if(changes.childFriendly)labels.push('适合亲子')
  if(changes.addFood)labels.push('增加美食')
  if(changes.lowerBudget)labels.push('预算降低')
  if(changes.changeStop)labels.push('换一个景点')
  if(changes.addCulture)labels.push('增加文化体验')
  return labels.join(' ')||instruction
}

// 跨区/车程可行性预检：代码只做硬约束检测，发现高风险时把具体原因交回模型重排，
// 最终行程仍由模型生成；模型仍无法满足时才落到确定性安全兜底。
async function checkWithModelRepair(generated,constraints,text,locale,toolContext){
  let checked=checkedPlan(generated,constraints)
  if(!checked||!checked.feasibility||checked.feasibility.finalStatus!=='SAFE_FALLBACK')return checked
  const reasons=(checked.feasibility.violations||[]).filter(v=>v.severity==='HIGH'||v.severity==='CRITICAL').slice(0,4).map(v=>v.message||v.code).filter(Boolean).join('；')
  const hint=`【可行性预检｜必须遵守】当前方案仍有 ${checked.feasibility.highViolationCount} 个高风险问题${reasons?`：${reasons}`:''}。同一天远郊主线只能保留一个：大丰麋鹿、条子泥、丹顶鹤湿地不要互相混排；大丰麋鹿/条子泥也不要和盐城市区的大纵湖、中国海盐博物馆、盐城市博物馆、串场河、盐镇水街硬排同一天。请重新安排先后顺序、删去无法按时赶到的组合或把受限点移到另一天，保留用户已点名的核心景点和天数；不要编造车程，只使用位置快照里的距离与时间。`
  console.log('[PLAN_FEASIBILITY_MODEL_REPAIR]',{highViolationCount:checked.feasibility.highViolationCount,reasons:reasons.slice(0,120)})
  try{
    const repaired=await cloudAI.generateTripPlan(text,constraints,locale,checked.plan,toolContext,{previousPlan:checked.plan,instruction:hint})
    const rechecked=checkedPlan(repaired,constraints)
    if(rechecked&&rechecked.feasibility&&(rechecked.feasibility.finalStatus!=='SAFE_FALLBACK'||rechecked.feasibility.highViolationCount<checked.feasibility.highViolationCount)){
      console.log('[PLAN_FEASIBILITY_MODEL_REPAIR]',{result:'IMPROVED',before:checked.feasibility.highViolationCount,after:rechecked.feasibility.highViolationCount,finalStatus:rechecked.feasibility.finalStatus})
      return rechecked
    }
    console.log('[PLAN_FEASIBILITY_MODEL_REPAIR]',{result:'KEPT_LOCAL_SAFE',after:rechecked&&rechecked.feasibility&&rechecked.feasibility.highViolationCount})
  }catch(error){console.log('[PLAN_FEASIBILITY_MODEL_REPAIR]',{result:'MODEL_REPAIR_FAILED',reason:String(error&&error.message||error).slice(0,160)})}
  return checked
}

function applyCityLensToConstraints(constraints,presetId){
  if(!constraints)return constraints
  const ctx=cityLens.planContext(presetId||constraints.cityLensPreset||null)
  constraints.cityLensPreset=ctx.presetId
  constraints.cityLensLabel=ctx.presetLabel
  constraints.cityLensPrompt=ctx.prompt
  constraints.lensPriorityPlaces=ctx.priorityIds
  constraints.lensKeywords=ctx.keywords
  if(ctx.presetId!=='balanced'){
    const hasSelectedFood=Array.isArray(constraints.requestedFoods)&&constraints.requestedFoods.length>0
    constraints.interests=Object.assign({},constraints.interests,{
      history:ctx.presetId==='history',
      nature:ctx.presetId==='future',
      food:ctx.presetId==='life'||hasSelectedFood,
      photo:ctx.presetId==='life'
    })
    constraints.experiences=ctx.presetId==='future'?['nature_ecology','slow_city']:ctx.presetId==='city'?['slow_city']:ctx.presetId==='history'?['history_culture']:['photography','food_wine']
  }
  return constraints
}

async function plan(text,locale,hostContext,runtimeOptions={}){
  console.log('[TRIP_FLOW][ORCHESTRATOR_START]',{task:'plan',promptLength:String(text||'').length})
  const base=tripAgent.parseConstraints(text,locale)
  if(hostContext){base.city=hostContext.city;base.requestedStops=[hostContext.landmarkId];base.hostContext={landmarkId:hostContext.landmarkId,city:hostContext.city}}
  applyCityLensToConstraints(base,runtimeOptions.cityLensPreset||null)
  console.log('[TRIP_FLOW][LENS_PLAN]',{lens:base.cityLensPreset,label:base.cityLensLabel,priorityCount:(base.lensPriorityPlaces||[]).length})
  try{
    const constraints=applyCityLensToConstraints(await cloudAI.extractIntent(text,base,locale),runtimeOptions.cityLensPreset||base.cityLensPreset)
    const baseline=guard.guardPlan(tripAgent.planTrip(constraints,{locale}))
    const toolContext=await travelTools.collectForPlan(text,constraints)
    try{
      const generated=await cloudAI.generateTripPlan(text,constraints,locale,baseline,toolContext)
      console.log('[AI][CLOUD] planning completed',{engine:'cloud-ai-planner'})
      const checked=await checkWithModelRepair(generated,constraints,text,locale,toolContext);console.log('[PLAN_FEASIBILITY_TRACE]',JSON.stringify({checkerVersion:feasibility.VERSION,finalStatus:checked.feasibility.finalStatus,repairRounds:checked.feasibility.repairRounds.length,highViolationCount:checked.feasibility.highViolationCount,fallbackUsed:checked.feasibility.fallbackUsed})); return {plan:checked.plan,feasibility:checked.feasibility,source:'cloud',reason:'',engine:'cloud-ai-planner'}
    }catch(planError){
      console.log('[TRIP_FLOW][CLOUD_PLAN_FAIL]',{reason:planError.message||'CLOUD_AI_INVALID_TRIP_PLAN'})
      console.log('[AI][LOCAL] planning fallback',{after:'cloud_schema'})
      const checked=checkedPlan(baseline,constraints);return {plan:checked.plan,feasibility:checked.feasibility,source:'local-fallback',reason:planError.message||'CLOUD_AI_PLAN_FALLBACK',engine:'local-safe-fallback'}
    }
  }catch(error){
    console.log('[TRIP_FLOW][CLOUD_FAIL]',{reason:error.message||'CLOUD_AI_ERROR'}); console.log('[TRIP_FLOW][FALLBACK]',{task:'plan'}); const checked=checkedPlan(tripAgent.planTrip(base,{locale}),base);return {plan:checked.plan,feasibility:checked.feasibility,source:'local-fallback',reason:error.message||'CLOUD_AI_ERROR'}
  }
}

function mergeAdjustmentConstraints(previousPlan,instruction){
  const prev=previousPlan&&previousPlan.constraints||{}
  const extra=tripAgent.parseConstraints(instruction,prev.locale||(previousPlan&&previousPlan.locale)||'zh-CN')
  const unique=values=>[...new Set((values||[]).filter(Boolean))]
  const excluded=unique(extra.excludedStops)
  const requested=unique((prev.requestedStops||[]).concat(extra.requestedStops||[])).filter(id=>!excluded.includes(id))
  const merged=Object.assign({},prev,{
    raw:instruction,
    city:extra.cityExplicit?extra.city:(prev.city||extra.city),
    cityExplicit:Boolean(prev.cityExplicit||extra.cityExplicit),
    days:extra.days||prev.days||2,
    budget:extra.budget||prev.budget,
    people:prev.people||extra.people,
    peopleCount:prev.peopleCount||extra.peopleCount,
    withElderly:Boolean(prev.withElderly||extra.withElderly),
    withChildren:Boolean(prev.withChildren||extra.withChildren),
    student:Boolean(prev.student||extra.student),
    experiences:unique((prev.experiences||[]).concat(extra.experiences||[])),
    experienceLabels:unique((prev.experienceLabels||[]).concat(extra.experienceLabels||[])),
    requestedStops:requested,
    excludedStops:unique((prev.excludedStops||[]).concat(excluded)),
    requestedFoods:unique((prev.requestedFoods||[]).concat(extra.requestedFoods||[])),
    dayOverrides:Object.assign({},prev.dayOverrides||{},extra.dayOverrides||{}),
    requestedTimeSlots:Object.assign({},prev.requestedTimeSlots||{},extra.requestedTimeSlots||{}),
    interests:Object.assign({},prev.interests,{history:Boolean(prev.interests&&prev.interests.history||extra.interests&&extra.interests.history),nature:Boolean(prev.interests&&prev.interests.nature||extra.interests&&extra.interests.nature),food:Boolean(prev.interests&&prev.interests.food||extra.interests&&extra.interests.food),photo:Boolean(prev.interests&&prev.interests.photo||extra.interests&&extra.interests.photo)})
  })
  const text=String(instruction||'')
  const explicitTransport=/不自驾|不开车|没有车|没车|无车|公交|公共交通|高铁|火车|动车|自驾|开车/.test(text)
  merged.transport=explicitTransport?extra.transport:(prev.transport||extra.transport||'flexible')
  merged.pace=/紧凑|多安排景点|多打卡|尽可能多/.test(text)?'high':/少走|轻松|不累|慢一点|别太赶|太赶|少排|少一个|删掉|带爸妈|父母|老人/.test(text)?'relaxed':(prev.pace||extra.pace||'balanced')
  return merged
}

async function adjust(previousPlan,instruction,conversationState,runtimeOptions={}){
  const session=conversationManager.getSession(conversationState&&conversationState.sessionId)
  const context=touristMemory.ingest(instruction,session.sessionId)
  const modelContext=conversationManager.contextForModel(session,3)
  const latestHistoryInput=(session.history||[]).slice().reverse().find(item=>item.role==='user')
  const historyIntent=latestHistoryInput?responseModeRouter(latestHistoryInput.content,false).intent:'NONE'
  const finalInstruction=`当前问题 intent=ADJUST_TRIP；只调整已有路线，历史只用于补充游客画像。`
  console.log('[CONTEXT_PRIORITY_TRACE]',`inputLength=${String(instruction||'').length} history_count=${modelContext.historyCount} current_intent=ADJUST_TRIP history_intent=${historyIntent}`)
  const traceBase={sessionId:session.sessionId,input:String(instruction||'').slice(0,240),history:modelContext.recent,intent:'ADJUST_TRIP',behavior:'ADJUST_TRIP',resolvedCharacter:'shaHu',selected_agent:'sand-fox',prompt_type:'adjustment',messages_count:3,model:config.cloudAiModel}
  pipelineTrace(Object.assign({},traceBase,{final_response_type:'pending'}))
  console.log('[REAL_AI_TRACE]',`inputLength=${String(instruction||'').length} page=pages/trip/index.js sessionId=${session.sessionId} historyCount=${session.history.length} intent=ADJUST_TRIP behavior=TRIP_PLAN`)
  let normalized=instruction
  let reason=''
  try{normalized=adjustmentText(instruction,await cloudAI.interpretAdjustment(instruction,previousPlan.locale,{history:modelContext.recent,historySummary:modelContext.summary,historyCount:modelContext.historyCount,currentIntent:'ADJUST_TRIP',historyIntent,contextPriorityInstruction:finalInstruction,context}))}catch(error){reason=error.message||'CLOUD_AI_ERROR';console.log('[AI][CLOUD] failed',{task:'adjust_trip',reason});console.log('[AI][FALLBACK] local agent activated')}
  const constraints=mergeAdjustmentConstraints(previousPlan,instruction)
  applyCityLensToConstraints(constraints,runtimeOptions.cityLensPreset||(previousPlan&&previousPlan.constraints&&previousPlan.constraints.cityLensPreset)||null)
  let result=null
  try{
    const toolContext=await travelTools.collectForPlan(instruction,constraints)
    const generated=await cloudAI.generateTripPlan(previousPlan.query||instruction,constraints,previousPlan.locale||'zh-CN',previousPlan,toolContext,{previousPlan,instruction})
    let checked=checkedPlan(generated,constraints)
    const attractionCount=plan=>((plan&&plan.days)||[]).reduce((sum,day)=>sum+(day.items||[]).filter(item=>item.type==='attraction').length,0)
    const itemAttractionId=item=>{
      if(!item)return ''
      if(item.knowledgeId)return item.knowledgeId
      if(item.id)return item.id
      const byName=(knowledgeCatalog.attractions||[]).find(a=>a&&a.name&&a.name['zh-CN']===item.name)
      return byName?byName.id:''
    }
    const attractionIds=plan=>new Set(((plan&&plan.days)||[]).flatMap(day=>(day.items||[]).filter(item=>item.type==='attraction').map(itemAttractionId)).filter(Boolean))
    const attractionOccurrences=(plan,id)=>((plan&&plan.days)||[]).reduce((sum,day)=>sum+(day.items||[]).filter(item=>item.type==='attraction'&&itemAttractionId(item)===id).length,0)
    const dayAttractionIds=(plan,dayNumber)=>attractionIds({days:[((plan&&plan.days)||[])[dayNumber-1]].filter(Boolean)})
    const catalogName=id=>{const a=(knowledgeCatalog.attractions||[]).find(x=>x.id===id);return a&&a.name&&a.name['zh-CN']||id}
    const beforeCount=attractionCount(previousPlan)
    const previousIds=attractionIds(previousPlan)
    const dayMatch=String(instruction||'').match(/第([一二三四五六七八九十\d]+)天/)
    const dayMap={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
    const dayNumberFromMatch=dayMatch?(/^\d+$/.test(dayMatch[1])?parseInt(dayMatch[1],10):(dayMap[dayMatch[1]]||0)):0
    const asksToRemove=/少排一个|少一个点|减一个点|删一个点|哪些地方要删掉|删掉一个|去掉一个/.test(String(instruction||''))
    const asksRain=/下雨|雨天|雨雪|下雪|天气不好|遇雨/.test(String(instruction||''))
    const explicitRequested=[...new Set((tripAgent.parseConstraints(instruction).requestedStops||[]).filter(id=>!(constraints.excludedStops||[]).includes(id)))]
    const explicitExcluded=[...new Set(tripAgent.parseConstraints(instruction).excludedStops||[])]
    const outdoorRainIds=['helan-mountain','tiange-lake','shapotou','shahu','66-highway','yellow-river-canyon','xige-winery','jinsha-island','shuidonggou','tengger-desert']
    const buildRetryHints=plan=>{
      const hints=[]
      const currentIds=attractionIds(plan)
      if(asksToRemove&&beforeCount>1&&attractionCount(plan)>=beforeCount){
        const days=((plan&&plan.days)||[])
        let targetIndex=dayNumberFromMatch>0&&days[dayNumberFromMatch-1]?dayNumberFromMatch-1:0
        if(!(dayNumberFromMatch>0)){days.forEach((day,i)=>{if((day.items||[]).filter(x=>x.type==='attraction').length>(days[targetIndex].items||[]).filter(x=>x.type==='attraction').length)targetIndex=i})}
        const targetAttractions=((days[targetIndex]&&days[targetIndex].items)||[]).filter(item=>item.type==='attraction')
        const candidate=targetAttractions[targetAttractions.length-1]
        const candidateId=itemAttractionId(candidate)
        hints.push(`必须真正删掉至少一个非核心景点，把 attraction 景点总数从 ${beforeCount} 减到 ${beforeCount-1} 或更少；不能只改摘要或加“休息”项。建议直接删除第${targetIndex+1}天的“${candidate?candidate.name:'次要景点'}”${candidateId?`（knowledgeId=${candidateId}）`:''}，也可以删当天另一个次要景点，但必须删掉一个、不得新增，并同步改写摘要和 tips 使其不再提到被删景点。`)
      }
      const stillExcluded=explicitExcluded.filter(id=>currentIds.has(id))
      if(stillExcluded.length)hints.push(`游客本轮明确表示不去/删掉 ${stillExcluded.map(id=>`${catalogName(id)}（knowledgeId=${id}）`).join('、')}，但行程里仍然保留着。必须把它从行程中彻底删除，不能只在摘要或 tips 里解释为什么保留；用游客本轮点名的景点或顺路替代，并同步改写摘要和 tips。`)
      const duplicateIds=[...currentIds].filter(id=>attractionOccurrences(plan,id)>1)
      if(duplicateIds.length)hints.push(`同一景点在行程里出现多次：${duplicateIds.map(id=>catalogName(id)).join('、')}。每个景点全程只保留一次，删掉重复出现的项、不要跨天重复排同一个地方，并同步改写摘要和 tips。`)
      const missingRequested=explicitRequested.filter(id=>!currentIds.has(id))
      if(asksRain){
        const asksRainAll=!/第[一二三四五六七八九十\d]+天|今天|明天|后天/.test(String(instruction||''))
        const hasForecast=Boolean(toolContext&&toolContext.weather&&toolContext.weather.status==='ok'&&Array.isArray(toolContext.weather.daily))
        const todayStr=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
        // weather.daily 从今天开始返回，而行程从明天起排；按未来日期对齐，避免把第2天的雪误套到第1天/把第1天的雨漏掉。
        const planDaily=hasForecast?(toolContext.weather.daily||[]).filter(day=>!day.date||day.date>todayStr):[]
        const wetDays=planDaily.map((day,index)=>({index,...day})).filter(day=>Number(day.precipitationProbabilityMax)>=50||/雨|雪/.test(String(day.weather||'')))
        // “如果下雨怎么改/下雨的话怎么调整”没有限定哪一天，是在问整趟行程的雨天方案，必须按全行程雨天处理；
        // 只有明确说了第几天或天气工具确实只报某天有雨时，才只改对应那一天。
        const wetIndexes=asksRainAll?((plan&&plan.days)||[]).map((_,index)=>index):wetDays.map(day=>day.index).filter(index=>index>=0&&index<((plan&&plan.days)||[]).length)
        const stillOutdoor=[]
        wetIndexes.forEach(index=>{const day=(plan.days||[])[index];const forecast=planDaily[index]||{};((day&&day.items)||[]).filter(item=>item.type==='attraction'&&outdoorRainIds.includes(itemAttractionId(item))).forEach(item=>stillOutdoor.push({day:index+1,name:item.name,date:forecast.date,weather:forecast.weather,prob:forecast.precipitationProbabilityMax}))})
        if(stillOutdoor.length&&asksRainAll)hints.push(`游客问的是下雨天怎么调整整趟行程，但方案仍把户外景点 ${stillOutdoor.map(x=>`第${x.day}天「${x.name}」`).join('、')} 留在行程里，只在 tips 写“若遇雨改”不算落实。必须把这些户外景点全部替换成室内文化馆（中国海盐博物馆/盐城市博物馆/新四军纪念馆任选且同一天不重复），同步改写摘要和 tips，并说明这是雨天替代方案；不得保留原户外景点。`)
        else if(stillOutdoor.length)hints.push(`天气工具显示 ${stillOutdoor.map(x=>`第${x.day}天（${x.date} ${x.weather}，降水概率${x.prob}%）`).join('、')} 有雨雪/高降水概率，但方案仍把户外景点 ${stillOutdoor.map(x=>`第${x.day}天「${x.name}」`).join('、')} 留在行程里，只写进 tips 不算落实。必须把这些受影响的户外景点直接替换成室内文化馆（中国海盐博物馆/盐城市博物馆/新四军纪念馆任选且同一天不重复），同步改写摘要和 tips，不要保留原户外景点再写“若遇雨改”；其他天不受影响的可保留。`)
      }
      if(missingRequested.length){
        const removable=((plan&&plan.days)||[]).flatMap(day=>(day.items||[]).filter(item=>item.type==='attraction'&&!explicitRequested.includes(itemAttractionId(item))).map(item=>item.name)).filter((name,i,arr)=>name&&arr.indexOf(name)===i)
        hints.push(`游客本轮点名想看的景点：${missingRequested.map(id=>`${catalogName(id)}（knowledgeId=${id}）`).join('、')} 当前行程里还没有。必须把它们全部排进行程（例如两天就把两个远郊分别放在第1天和第2天），不得以“保留旧行程”或“一天一个远郊”为由漏掉。为了腾出时间，直接删掉或替换当前行程里没有被点名的次要景点${removable.length?`（如 ${removable.slice(0,4).join('、')}）`:''}，并同步改写摘要和 tips，不能只在摘要里口头提及。`)
      }
      if(dayMatch){
        const wrongDay=explicitRequested.filter(id=>currentIds.has(id)&&dayNumberFromMatch>0&&(!dayAttractionIds(plan,dayNumberFromMatch).has(id)||attractionOccurrences(plan,id)>1))
        if(wrongDay.length)hints.push(`游客希望把 ${wrongDay.map(id=>`${catalogName(id)}（knowledgeId=${id}）`).join('、')} 安排在第${dayMatch[1]}天且全程只出现一次；如果它现在出现在其他天，请从其他天删掉并移到第${dayMatch[1]}天；如果它已经在第${dayMatch[1]}天又重复出现，请删掉重复项。同时同步摘要说明已放到第${dayMatch[1]}天。`)
      }
      return hints
    }
    const feasibilityHint=current=>current&&current.feasibility&&current.feasibility.finalStatus==='SAFE_FALLBACK'?`当前方案的可行性检查仍是 SAFE_FALLBACK（高风险项 ${current.feasibility.highViolationCount} 个），通常是同一天跨区或相邻景点之间车程不足。不要靠把跨区景点硬排到下午来凑：同一天远郊主线只保留一个，大丰麋鹿/条子泥不要和盐城市区的大纵湖、中国海盐博物馆、盐城市博物馆、串场河、盐镇水街排在同一天；请把冲突的次要景点删掉或移到另一天，保留用户点名的核心景点，并同步改写 summary 和 tips 的时段。`:''
    const collectHints=current=>buildRetryHints(current.plan).concat(feasibilityHint(current)?[feasibilityHint(current)]:[])
    let retryHints=collectHints(checked)
    for(let retryAttempt=1;retryAttempt<=3&&retryHints.length;retryAttempt++){
      console.log('[AI][CLOUD] adjustment structural retry',{attempt:retryAttempt,reasons:retryHints.map(x=>x.slice(0,40)),beforeCount,afterCount:attractionCount(checked.plan)})
      const retryInstruction=`${instruction}（系统复核本轮修改未完全落实，请按下面要求重做本轮修订：${retryHints.join(' ')}）`
      const regenerated=await cloudAI.generateTripPlan(previousPlan.query||instruction,constraints,previousPlan.locale||'zh-CN',previousPlan,toolContext,{previousPlan,instruction:retryInstruction})
      const rechecked=checkedPlan(regenerated,constraints)
      const nextHints=collectHints(rechecked)
      const improved=nextHints.length<retryHints.length||(nextHints.length===retryHints.length&&rechecked.feasibility.finalStatus!=='SAFE_FALLBACK'&&checked.feasibility.finalStatus==='SAFE_FALLBACK')
      if(improved){checked=rechecked;console.log('[AI][CLOUD] adjustment structural retry applied',{attempt:retryAttempt,beforeCount,afterCount:attractionCount(checked.plan),feasibility:checked.feasibility.finalStatus,unresolved:nextHints.length})}
      retryHints=collectHints(checked)
    }
    console.log('[AI][CLOUD] adjustment completed',{engine:'cloud-ai-adjuster'})
    console.log('[PLAN_FEASIBILITY_TRACE]',JSON.stringify({checkerVersion:feasibility.VERSION,finalStatus:checked.feasibility.finalStatus,repairRounds:checked.feasibility.repairRounds.length,highViolationCount:checked.feasibility.highViolationCount,fallbackUsed:checked.feasibility.fallbackUsed}))
    result={plan:checked.plan,feasibility:checked.feasibility,source:'cloud',reason:'',engine:'cloud-ai-adjuster'}
  }catch(planError){
    console.log('[AI][CLOUD] adjustment revision failed',{reason:planError.message||'CLOUD_AI_ADJUST_FALLBACK'})
  }
  if(!result){
    const rawAdjusted=tripAgent.adjustTrip(previousPlan,normalized)
    const adjusted=checkedPlan(rawAdjusted,rawAdjusted.constraints||(previousPlan&&previousPlan.constraints)||{})
    result={plan:adjusted.plan,feasibility:adjusted.feasibility,source:'local-fallback',reason:reason||'CLOUD_AI_ADJUST_PLAN_FALLBACK',engine:'local-safe-adjuster'}
  }
  conversationManager.append(instruction,'行程已调整',session.sessionId)
  pipelineTrace(Object.assign({},traceBase,{final_response_type:'TRIP_PLAN'}))
  console.log('[REAL_AI_TRACE]',`agent=TRIP_AGENT prompt=adjustment model=${result.source==='cloud'?'cloud':'local-fallback'} responseType=TRIP_ADJUSTMENT`)
  return result
}

async function respond(text,locale,existingPlan,conversationState,entryMode='auto',runtimeOptions={}){
  const isGuideEntry=entryMode==='guide'
  const session=conversationManager.getSession(conversationState&&conversationState.sessionId)
  let state=conversationState||conversation.load()
  let reference=conversation.resolveReference(text,state)
  // A short cultural follow-up (for example “注意事项？”) inherits only the
  // immediately preceding topic, not its response mode or trip-planning state.
  if(/^(?:注意事项|有什么要注意|注意什么)[？?！!。.]?$/.test(String(reference.text||'').trim())&&['ATTRACTION_QA','CULTURE_QA'].includes(state.last_intent)&&state.last_topic){
    const topic=guard.knowledgeItem(state.last_topic)
    if(topic)reference=Object.assign({},reference,{text:`${topic.name['zh-CN']}有什么值得了解和注意？`,entity:topic,referenced:true})
  }
  const priorContext=touristMemory.load(session.sessionId)
  const entities=parseTouristEntities(reference.text)
  if(runtimeOptions.hostContext){
    const host=runtimeOptions.hostContext
    if(!entities.cities.length&&!entities.destinations.length){entities.cities=[host.city];entities.destinations=[host.scenicName];entities.destinationIds=[host.landmarkId]}
  }
  console.log('[TOURIST_ENTITY_TRACE]',JSON.stringify({inputLength:reference.text.length,destinations:entities.destinationIds,cities:entities.cities,originCity:entities.originCity||null,companions:entities.companions,budget:entities.budget,days:entities.days,constraints:entities.constraints,preferences:entities.preferences}))
  const context=Object.assign({},parseTouristContext(reference.text),touristMemory.ingest(reference.text,session.sessionId))
  // Slot continuation has priority over a fresh intent classification. A
  // reply such as “盐城市区” or “湖北襄阳” is first interpreted as the answer to
  // the question we just asked, never as a standalone QA query.
  const pending=state.pendingTripRequest
  let pendingOriginOnly=false
  let pendingRegionalChoice=false
  let pendingDurationOnly=false
  if(!isGuideEntry&&pending&&pending.awaitingSlot==='BASE_CITY'){
    const cityAnswer=entities.cities&&entities.cities[0]
    const bareOriginMatch=String(reference.text||'').trim().match(/^(湖北襄阳|襄阳|北京|上海|西安|兰州)$/)
    const originAnswer=entities.originCity||(bareOriginMatch&&bareOriginMatch[1])
    if(/还没决定|没决定|不知道从哪/.test(reference.text)){
      pendingRegionalChoice=true
      state=conversation.clearPendingTrip(state)
    }else if(cityAnswer){
      reference=Object.assign({},reference,{text:`${pending.originalInput}，主要从${cityAnswer}开始玩`})
      state=conversation.save(Object.assign({},state,{baseCity:cityAnswer,originCity:pending.tripSlots&&pending.tripSlots.originCity||state.originCity||null}))
      state=conversation.clearPendingTrip(state)
    }else if(originAnswer){
      pending.tripSlots=Object.assign({},pending.tripSlots,{originCity:originAnswer})
      state=conversation.save(Object.assign({},state,{originCity:originAnswer,baseCity:null}))
      pendingOriginOnly=true
      state=conversation.setPendingTrip(state,pending)
    }else{
      // A fresh question is not an answer to the base-city slot. Drop the
      // stale slot so phrases such as “盐城有什么美食” cannot become a city.
      state=conversation.clearPendingTrip(state)
    }
  }else if(!isGuideEntry&&pending&&pending.awaitingSlot==='DURATION'&&entities.days){
    reference=Object.assign({},reference,{text:`${pending.originalInput}，${entities.days}天`})
    state=conversation.clearPendingTrip(state)
  }else if(!isGuideEntry&&pending&&pending.awaitingSlot==='DURATION'){
    const isConstraintOnly=Boolean((entities.companions&&entities.companions.length)||(entities.constraints&&entities.constraints.length)||(entities.preferences&&entities.preferences.length))&&!/[？?]|什么|怎么|哪里|推荐/.test(reference.text)
    if(isConstraintOnly){
      pending.originalInput=`${pending.originalInput}，${reference.text}`
      state=conversation.setPendingTrip(state,pending)
      pendingDurationOnly=true
    }else state=conversation.clearPendingTrip(state)
  }
  // The page entry is a hard product boundary: the Q&A entry never inherits
  // a planning mode from old turns, while the planning entry never silently
  // turns a knowledge question into a route.
  let detectedRouting=pendingOriginOnly
    ? {intent:'TRIP_NEEDS_BASE_CITY',confidence:0.99,response_mode:'trip_base_city',need_clarification:true,route:'travel',reason:'base_city_slot_continuation'}
    : pendingDurationOnly
      ? {intent:'TRIP_PLANNING_NEEDS_DURATION',confidence:0.99,response_mode:'trip_duration',need_clarification:true,route:'travel',reason:'duration_slot_context_update'}
    : responseModeRouter(reference.text,!!existingPlan)
  if(pendingRegionalChoice)detectedRouting={intent:'TRIP_REGIONAL_OPTIONS',confidence:0.99,response_mode:'trip_regional_options',need_clarification:false,route:'travel',reason:'regional_choice_required'}
  let routing=isGuideEntry&&['TRIP_PLANNING','TRIP_PLANNING_NEEDS_DURATION','TRIP_NEEDS_BASE_CITY','TRIP_REGIONAL_OPTIONS','ADJUST_TRIP','CLARIFICATION_REQUIRED'].includes(detectedRouting.intent)
    ? {intent:'GENERAL_DISCOVERY',confidence:0.99,response_mode:'text_exploration',need_clarification:false,route:'travel',reason:'q_and_a_entry'}
    : detectedRouting
  // 问答入口的未命中问题仍然是开放问题，不得被本地澄清模板截断。
  // 只有空输入才允许页面层拦截；非空文本统一交给 Hunyuan open-answer。
  if(isGuideEntry&&routing.intent==='CLARIFICATION_REQUIRED')routing={intent:'GENERAL_DISCOVERY',confidence:0.7,response_mode:'text_exploration',need_clarification:false,route:'travel',reason:'guide_open_question_fallback'}
  const hasPriorContext=priorContext.first_visit||(priorContext.companions&&priorContext.companions.length)||(priorContext.time)||(priorContext.location)||(priorContext.budget)||(priorContext.preferences&&priorContext.preferences.length)||(priorContext.action_limits&&priorContext.action_limits.length)
  // One day in Yancheng is actionable, but Yancheng is too large to pick a
  // departure city by popularity. Ask only for the blocking slot; preserve the
  // original request so the next chip tap can resume planning.
  if(!isGuideEntry&&routing.intent==='TRIP_PLANNING'&&entities.days<=2&&!entities.cities.length&&!entities.destinations.length&&!priorContext.location&&!/红色|湿地|生态|博物馆|麋鹿|丹顶鹤|条子泥|大纵湖|九龙口|一号公路|预算|亲子|带娃|父母|老人|研学|错峰|反向/.test(reference.text)){
    routing={intent:'TRIP_NEEDS_BASE_CITY',confidence:0.99,response_mode:'trip_base_city',need_clarification:true,route:'travel',reason:'short_regional_trip_missing_base_city'}
    state=conversation.setPendingTrip(state,{originalInput:reference.text,taskType:'TRIP_PLANNING',tripSlots:{days:entities.days,destinationScope:entities.destinationScope||'盐城',originCity:entities.originCity||'',arrivalCity:entities.arrivalCity||'盐城',repeatVisitorHint:Boolean(entities.repeatVisitorHint)},missingSlots:['baseCity'],awaitingSlot:'BASE_CITY'})
  }
  if(!isGuideEntry&&routing.intent==='TRIP_PLANNING_NEEDS_DURATION')state=conversation.setPendingTrip(state,{originalInput:reference.text,taskType:'TRIP_PLANNING',tripSlots:{destinationScope:'盐城'},missingSlots:['days'],awaitingSlot:'DURATION'})
  if(!isGuideEntry&&routing.intent==='ADJUST_TRIP'&&!existingPlan&&hasPriorContext){
    // A preference-only follow-up cannot create an itinerary without a
    // duration. Keep the preference in memory and collect the missing slot.
    routing={intent:'TRIP_PLANNING_NEEDS_DURATION',confidence:0.99,response_mode:'trip_duration',need_clarification:true,route:'travel',reason:'preference_follow_up_missing_duration'}
    state=conversation.setPendingTrip(state,{originalInput:reference.text,taskType:'TRIP_PLANNING',tripSlots:{destinationScope:'盐城'},missingSlots:['days'],awaitingSlot:'DURATION'})
  }
  // entryMode is only a UI hint. It must never convert an unrelated or
  // underspecified utterance into a trip task.
  if(routing.intent==='META_SYSTEM'||routing.intent==='OUT_OF_DOMAIN'){
    const isMeta=routing.intent==='META_SYSTEM'
    const response={source:'local-fallback',type:routing.intent,answer:isMeta?'鹤鸣盐城把云端大模型的通识理解与盐城旅行任务路由、角色讲解、行程规划和旅行手记结合使用；模型输出会经过事实提醒与安全约束，不宣称自研大模型。':formatter.boundaryReply(text),agent:null,knowledgeIds:[],quality_gate:isMeta?'META_SYSTEM_BOUNDARY':'OUT_OF_DOMAIN_BOUNDARY'}
    const behavior={response_behavior:'DIRECT_ANSWER',need_clarification:false}
    const formatted=formatter.format(routing,response,behavior)
    conversationManager.append(text,response.answer,session.sessionId)
    console.log('[CURRENT_TURN_BOUNDARY]',JSON.stringify({inputLength:text.length,intent:routing.intent,tripStatePreserved:Boolean(existingPlan)}))
    return Object.assign(routing,{kind:'text',context,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:Object.assign(conversation.update(state,routing,response,text),{sessionId:session.sessionId})})
  }
  const behavior=responseBehaviorRouter(routing,context)
  const contract=taskContract.contract(routing)
  // 用户点名哪种盐城灵物，就让对应角色来讲解，避免“问丹顶鹤却由麋鹿回答”的错位。
  const explicitSpecies=/丹顶鹤|灵鹤/.test(reference.text)?'yanYang':/麋鹿|灵鹿/.test(reference.text)?'luoTuo':/勺嘴鹬|灵鹬/.test(reference.text)?'shaHu':''
  const resolvedCharacter=explicitSpecies||contract.character
  const personality=personalityLayer.resolve(routing.intent,behavior.response_behavior,context)
  const modelContext=conversationManager.contextForModel(session,3)
  const latestHistoryInput=(session.history||[]).slice().reverse().find(item=>item.role==='user')
  const historyIntent=latestHistoryInput?responseModeRouter(latestHistoryInput.content,false).intent:'NONE'
  const intentOverride=historyIntent!=='NONE'&&historyIntent!==routing.intent
  const finalInstruction=intentOverride
    ? `当前问题 intent=${routing.intent} 与历史 intent=${historyIntent} 不同；必须回答当前问题，历史仅可提供游客画像，禁止延续历史的回答模式。`
    : `当前问题 intent=${routing.intent}；历史只用于补充游客画像，不得替代当前问题。`
  console.log('[CONTEXT_PRIORITY_TRACE]',`inputLength=${String(text||'').length} history_count=${modelContext.historyCount} current_intent=${routing.intent} history_intent=${historyIntent}`)
  const traceBase={sessionId:session.sessionId,entry_mode:entryMode,inputLength:String(text||'').length,historyCount:modelContext.historyCount,intent:routing.intent,taskType:contract.intent,behavior:behavior.response_behavior,resolvedCharacter,selected_agent:selectedAgent(behavior.response_behavior,resolvedCharacter),prompt_type:promptType(behavior.response_behavior,entryMode),messages_count:3,model:config.cloudAiModel}
  pipelineTrace(Object.assign({},traceBase,{final_response_type:'pending'}))
  console.log('[REAL_AI_TRACE]',`inputLength=${String(text||'').length} page=pages/trip/index.js sessionId=${session.sessionId} historyCount=${session.history.length} intent=${routing.intent} behavior=${behavior.response_behavior}`)
  console.log('[AI][RESPONSE_ROUTER]',{intent:routing.intent,response_behavior:behavior.response_behavior,sessionId:session.sessionId})
  if(routing.intent==='TRIP_REGIONAL_OPTIONS'){
    const days=pending&&pending.tripSlots&&pending.tripSlots.days||entities.days||2
    const options=regionalStrategies.filter(item=>item.duration[0]<=days&&item.duration[1]>=days)
    const response={source:'local-fallback',type:'TRIP_REGIONAL_OPTIONS',answer:days<=1?'一天不适合跨很多城市，我先给你几个有依据的起点方向：':'第一次来、两天左右又想兼顾景区和美食，可以先选一种区域节奏：',agent:null,knowledgeIds:[],regionalOptions:(options.length?options:regionalStrategies).map(item=>({id:item.id,label:item.label,description:item.why,prompt:`${pending.originalInput}，选择${item.label}`}))}
    const formatted=formatter.format(routing,response,behavior)
    conversationManager.append(text,response.answer,session.sessionId)
    return Object.assign(routing,{kind:'text',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})
  }
  if(routing.intent==='TRIP_DISCOVERY'){
    const response={source:'local-fallback',type:'TRIP_DISCOVERY',answer:'欢迎来盐城。你是想先看看哪里值得去，还是直接让我帮你规划？',agent:null,knowledgeIds:[],tripDiscoveryOptions:['看看有什么好玩','直接规划','今晚怎么玩','找盐城美食']}
    const formatted=formatter.format(routing,response,behavior)
    conversationManager.append(text,response.answer,session.sessionId)
    return Object.assign(routing,{kind:'text',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})
  }
  // The planning page also accepts ordinary questions. Only explicit route
  // requests enter the itinerary renderer; other questions use open-answer.
  if(routing.intent==='TRIP_PLANNING_NEEDS_DURATION'&&!isGuideEntry){
    // 天数缺失时不再用一句冷冰冰的本地模板截断：代码只补上“先给方向、再问天数”的约束，正文交给模型生成；模型失败才用原兜底。
    let modelAnswer='',modelResult=null
    try{
      const guidedQuestion=`${reference.text}\n\n【回复要求】用户还没说准备玩几天。请先给出1到2条实用的盐城玩法方向或景点建议，再自然地问一句打算玩几天；不要只回复“先把时间告诉我”，也不要直接输出完整逐日行程表。`
      modelResult=await cloudAI.askOpen(guidedQuestion,{id:'sand-fox'},[],locale,{history:modelContext.recent,historySummary:modelContext.summary,historyCount:modelContext.historyCount,context:{location:(context&&context.location)||''},entrySource:'trip-page',intent:routing.intent,responseMode:'text_first'})
      modelAnswer=cleanAnswer(modelResult&&modelResult.answer||'')
    }catch(e){console.log('[TRIP_DURATION_MODEL_FALLBACK]',e&&e.message||e)}
    const modelUsable=modelResult&&String(modelAnswer).replace(/\s/g,'').length>=20
    const durationOptions=['半天','1天','2天','3天','4天','5天+']
    const response=modelUsable
      ?{source:'cloud',type:'TRIP_PLANNING_NEEDS_DURATION',answer:modelAnswer,agent:{id:'sand-fox'},character:resolvedCharacter,knowledgeIds:[],clarificationDays:'',durationOptions,answerOrigin:'cloud-model'}
      :{source:'local-fallback',type:'TRIP_PLANNING_NEEDS_DURATION',answer:'好，先把时间告诉我，我就能帮你把盐城排得舒服一点。',agent:null,character:resolvedCharacter,knowledgeIds:[],clarificationDays:'',durationOptions}
    const formatted=formatter.format(routing,response,behavior)
    conversationManager.append(text,response.answer,session.sessionId)
    pipelineTrace(Object.assign({},traceBase,{selected_agent:response.agent&&response.agent.id||'none',prompt_type:'clarification',final_response_type:response.type}))
    console.log('[FINAL_RESPONSE_TRACE]',`intent=${routing.intent} behavior=${behavior.response_behavior} agent=${response.agent&&response.agent.id||'none'} prompt_type=clarification formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`)
    return Object.assign(routing,{kind:'text',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})
  }
  if(behavior.need_clarification){console.log('[AI_PIPELINE]',`intent=${routing.intent} behavior=${behavior.response_behavior} selected_agent=CLARIFICATION prompt_type=clarification final_mode=clarification`);const durationPrompt=routing.intent==='TRIP_PLANNING_NEEDS_DURATION';const baseCityPrompt=routing.intent==='TRIP_NEEDS_BASE_CITY';const slotPrompt=routing.intent==='NEED_DESTINATION_AND_DURATION';const pendingDays=state.pendingTripRequest&&state.pendingTripRequest.tripSlots&&state.pendingTripRequest.tripSlots.days;const dayLabel=pendingDays||entities.days||'';const dayText=dayLabel?`${dayLabel}天`:'这段时间';const originLabel=state.originCity||entities.originCity;const response={source:'local-fallback',type:durationPrompt?'TRIP_PLANNING_NEEDS_DURATION':baseCityPrompt?'TRIP_NEEDS_BASE_CITY':slotPrompt?'NEED_DESTINATION_AND_DURATION':'CLARIFICATION',answer:durationPrompt?'好，先把时间告诉我，我就能帮你把盐城排得舒服一点。':baseCityPrompt?`${originLabel?`记住了，你从${originLabel}来。`:''}到盐城后这${dayText}想从哪个城市开始？盐城市区 / 东台 / 建湖 / 响水 / 大丰`:slotPrompt?'想去盐城哪个城市或区域？大概玩几天？我会按你的时间先排一版可执行路线。':formatter.clarification(),agent:null,character:resolvedCharacter,knowledgeIds:[],clarificationDays:dayLabel,durationOptions:durationPrompt?['半天','1天','2天','3天','4天','5天+']:[],baseCityOptions:baseCityPrompt?['盐城市区','东台','建湖','响水','大丰','我还没决定']:[]};const formatted=formatter.format(routing,response,behavior);conversationManager.append(text,response.answer,session.sessionId);pipelineTrace(Object.assign({},traceBase,{selected_agent:'none',prompt_type:'clarification',final_response_type:response.type}));console.log('[FINAL_RESPONSE_TRACE]',`intent=${routing.intent} behavior=${behavior.response_behavior} agent=none prompt_type=clarification formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`);return Object.assign(routing,{kind:'text',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})}
  if(behavior.response_behavior==='TRIP_PLAN'&&routing.intent==='TRIP_PLANNING'){
    const boundary=askPet.placeBoundary(reference.text,false)
    if(boundary){
      const concept=boundary.type==='CONCEPT_ONLY'
      const unknownName=concept?boundary.item.scenicName:requestedUnknownPlace(reference.text)
      const visual=concept?null:await scenicVisionService.generateTravelImage({scenicName:unknownName,scene:unknownName,userPrompt:reference.text,description:'根据游客需求生成旅行氛围参考，不代表景区真实外观',cultureTags:['盐城','丹顶鹤湿地','串场河文化'],style:'真实摄影风格'})
      const response={source:'local-fallback',type:boundary.type,answer:concept?`“${boundary.item.scenicName}”目前仅是小程序中的联名视觉提案，尚未进入已核验旅行目录，因此不能为它编造路线、开放信息或景区图片推荐。请换成已收录景点，或以官方信息为准。`:`“${unknownName}”目前不在已核验的盐城本地景点目录中，因此我不会编造票价、开放信息或交通数据。下面的图片仅是腾讯混元生成的旅行效果预览，不代表目的地真实外观；实际出行请先核对官方资料。`,agent:null,knowledgeIds:[],visual}
      const formatted=formatter.format(Object.assign({},routing,{response_mode:'text_exploration'}),response,{response_behavior:'DIRECT_ANSWER'})
      conversationManager.append(text,response.answer,session.sessionId)
      pipelineTrace(Object.assign({},traceBase,{selected_agent:'none',prompt_type:'place_boundary',final_response_type:boundary.type}))
      return Object.assign(routing,{kind:'text',context,behavior:{response_behavior:'DIRECT_ANSWER'},response_behavior:'DIRECT_ANSWER',response_style:personality,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})
    }
    console.log('[AI_PIPELINE]',`inputLength=${String(text||'').length} intent=${routing.intent} behavior=${behavior.response_behavior} selected_agent=sand-fox prompt_type=trip_plan final_mode=itinerary_card`);const result=await plan(`${reference.text}\n游客上下文：${touristMemory.prompt(context)}`,locale,runtimeOptions.hostContext,runtimeOptions);const formatted=formatter.format(routing,result,behavior);conversationManager.append(text,result.plan&&result.plan.summary||'行程已生成',session.sessionId);pipelineTrace(Object.assign({},traceBase,{final_response_type:'TRIP_PLAN'}));console.log('[FINAL_RESPONSE_TRACE]',`inputLength=${String(text||'').length} intent=${routing.intent} behavior=${behavior.response_behavior} agent=sand-fox prompt_type=trip_plan formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`);return Object.assign(routing,{kind:'plan',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,response_style:personality,result,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,result,text)})}
  if(routing.intent==='ADJUST_TRIP'){
    if(existingPlan){const result=await adjust(existingPlan,text,{sessionId:session.sessionId},runtimeOptions);const formatted=formatter.format(routing,result,behavior);console.log('[FINAL_RESPONSE_TRACE]',`inputLength=${String(text||'').length} intent=${routing.intent} behavior=${behavior.response_behavior} agent=camel prompt_type=adjustment formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`);return Object.assign(routing,{kind:'plan',context,behavior,response_behavior:behavior.response_behavior,response_style:personality,result,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,result,text)})}
    const response={source:'local-fallback',type:'CLARIFICATION',answer:'告诉我出行时间或目的地，我就能把这个偏好放进行程。',agent:null,knowledgeIds:[]};const formatted=formatter.format(routing,response,behavior);conversationManager.append(text,response.answer,session.sessionId);console.log('[FINAL_RESPONSE_TRACE]',`inputLength=${String(text||'').length} intent=${routing.intent} behavior=${behavior.response_behavior} agent=none prompt_type=clarification formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`);return Object.assign(routing,{kind:'text',context,behavior,response_behavior:behavior.response_behavior,result:response,format:formatted,sessionId:session.sessionId,conversationState:conversation.update(state,routing,response,text)})
  }
  const result=await askPet.ask(reference.text,locale,reference.entity&&reference.entity.id,{hostContext:runtimeOptions.hostContext,city:(entities&&entities.cities&&entities.cities[0])||(context&&context.location)||'',responseMode:routing.response_mode,style:styleFor(routing.intent),context,responseBehavior:behavior.response_behavior,history:modelContext.recent,historySummary:modelContext.summary,historyCount:modelContext.historyCount,currentIntent:routing.intent,historyIntent,contextPriorityInstruction:finalInstruction,intent:routing.intent,forceOpen:isGuideEntry,personality,resolvedCharacter,lensPresetId:runtimeOptions.cityLensPreset||null,lensItemId:runtimeOptions.lensItemId||null,lensItemType:runtimeOptions.lensItemType||null})
  result.answer=cleanAnswer(result.answer)
  result.executionScore=textExecutionScore(result,reference.text)
  result.mapActions=answerMapActions(reference.text,result)
  conversationManager.append(text,result.answer,session.sessionId)
  const formatted=formatter.format(routing,result,behavior)
  pipelineTrace(Object.assign({},traceBase,{selected_agent:result.agent&&result.agent.id||'none',final_response_type:result.type||'UNKNOWN'}))
  console.log('[REAL_AI_TRACE]',`agent=${result.agent&&result.agent.id||'none'} final_mode=${routing.response_mode||'text_first'} responseType=${result.type||'UNKNOWN'} textLength=${String(result.answer||'').length}`)
  console.log('[FINAL_RESPONSE_TRACE]',`inputLength=${String(text||'').length} intent=${routing.intent} behavior=${behavior.response_behavior} agent=${result.agent&&result.agent.id||'none'} prompt_type=${promptType(behavior.response_behavior,entryMode)} formatter=${formatted.formatter} image_renderer=${formatted.image_renderer} final_type=${formatted.output_type}`)
  return Object.assign(routing,{kind:'text',context,contract,resolvedCharacter,behavior,response_behavior:behavior.response_behavior,response_style:personality,result,referencedEntity:reference.entity||null,format:formatted,sessionId:session.sessionId,conversationState:Object.assign(conversation.update(state,routing,result,text),{sessionId:session.sessionId})})
}

async function askPetThroughPipeline(text,locale,itemId){
  const session=conversationManager.getSession()
  const routed=await respond(text,locale,null,{sessionId:session.sessionId,turns:[]})
  if(routed.result&&typeof routed.result==='object'){
    routed.result.pipelineFormat=routed.format
    routed.result.pipelineRouting={sessionId:routed.sessionId,intent:routed.intent,behavior:routed.response_behavior,response_style:routed.response_style}
  }
  return routed.result
}

module.exports={plan,adjust}
module.exports.respond=respond
module.exports.askPet=askPetThroughPipeline
module.exports.evaluateOpenAnswer=cloudAI.evaluateOpenAnswer
module.exports.startNewSession=conversationManager.startNewSession
module.exports.restoreSession=conversationManager.restoreSession
module.exports._checkWithModelRepair=checkWithModelRepair
