const orchestrator=require('../utils/ai-orchestrator')
const memory=require('../utils/tourist-context-memory')
const {hasTripTemplate}=require('../utils/response-formatter')

const storage=new Map()
global.wx={getStorageSync:key=>storage.get(key),setStorageSync:(key,value)=>storage.set(key,value)}

const cases=[
  ...['盐城有什么好玩的？','第一次去盐城值得去哪？','盐城有哪些景点？','推荐几个盐城景点','盐城适合摄影的地方有哪些？','盐城有哪些自然体验？','盐城市区有什么值得看？','盐城历史景点有哪些？','第一次来盐城注意什么？','盐城适合亲子去哪里？','盐城有什么小众体验？','盐城有哪些文化体验？','去盐城玩有什么建议？','盐城有哪些适合老人的景点？','盐城有哪些适合秋天去的地方？'].map(input=>({input,intent:/历史|文化/.test(input)?'CULTURE_QA':'GENERAL_DISCOVERY',behavior:/历史|文化/.test(input)?'STORY_EXPLANATION':'DIRECT_ANSWER',agent:'rock-goat'})),
  ...['盐城有什么特色美食？','哪里河鲜最好吃？','盐城特产有哪些？','第一次来盐城吃什么？','建湖藕粉圆怎么体验？','盐城八大碗有什么特点？','盐城鸡蛋饼是什么味道？','盐城地方食材有什么特色？','盐城市区有什么好吃的？','建湖有什么美食？','东台有什么特色面食？','阜宁大糕适合当伴手礼吗？','盐城有哪些特色小吃？'].map(input=>({input,intent:'FOOD_QA',behavior:'FOOD_GUIDE',agent:'rock-goat'})),
  ...['海盐文化有什么故事？','中国海盐博物馆值得去吗？','海盐文化有什么值得了解？','中国海盐博物馆有什么历史？','新四军纪念馆有什么文化故事？','草堰古盐运集散地是什么地方？','盐城博物馆值得去吗？','海盐文化讲述了什么？','海盐文化有什么特点？','海盐文化适合带孩子了解吗？','草堰古盐运集散地有什么历史意义？','新四军纪念馆适合摄影吗？'].map(input=>({input,intent:'CULTURE_QA',behavior:'STORY_EXPLANATION',agent:'sand-fox'})),
  {input:'帮我安排两天盐城路线',intent:'TRIP_NEEDS_BASE_CITY',behavior:'ASK_BASE_CITY',agent:null},
  {input:'两天怎么玩？',intent:'TRIP_NEEDS_BASE_CITY',behavior:'ASK_BASE_CITY',agent:null},
  ...['明天带父母盐城市区一天怎么玩？','三天盐城行程怎么安排？','我只有一天在盐城市区怎么游玩？','四天盐城旅行计划'].map(input=>({input,intent:'TRIP_PLANNING',behavior:'TRIP_PLAN',agent:null})),
  {input:'预算500元两人盐城怎么玩？',intent:'TRIP_PLANNING_NEEDS_DURATION',behavior:'ASK_DURATION',agent:null},
  {input:'带7岁孩子去条子泥怎么安排？',intent:'TRIP_PLANNING_NEEDS_DURATION',behavior:'ASK_DURATION',agent:null},
  {input:'情侣两天盐城路线',intent:'TRIP_NEEDS_BASE_CITY',behavior:'ASK_BASE_CITY',agent:null}
]

const blocked=['请选择','你更想了解','我可以帮你介绍','我可以帮你规划']
async function single(test){
  const session=orchestrator.startNewSession()
  const result=await orchestrator.respond(test.input,'zh-CN',null,{sessionId:session.sessionId,turns:[]})
  const answer=String(result.result&&result.result.answer||'')
  const noTrip=test.intent!=='TRIP_PLANNING'?result.kind==='text'&&result.response_behavior!=='TRIP_PLAN'&&!hasTripTemplate(answer):result.kind==='plan'
  const clean=!blocked.some(word=>answer.includes(word))
  return {input:test.input,expected:test.intent,intent:result.intent,behavior:result.response_behavior,kind:result.kind,agent:result.result&&result.result.agent&&result.result.agent.id||null,pass:result.intent===test.intent&&result.response_behavior===test.behavior&&noTrip&&clean}
}

async function conversation(){
  const session=orchestrator.startNewSession()
  const state={sessionId:session.sessionId,turns:[]}
  await orchestrator.respond('第一次去盐城','zh-CN',null,state)
  const second=await orchestrator.respond('带父母','zh-CN',null,state)
  const third=await orchestrator.respond('少走路','zh-CN',second.result&&second.result.plan||null,state)
  const context=memory.load(session.sessionId)
  return {input:'第一次去盐城 → 带父母 → 少走路',expected:'context_preserved_while_collecting_duration',intent:third.intent,behavior:third.response_behavior,kind:third.kind,agent:null,pass:context.first_visit&&context.companions.includes('parents')&&context.action_limits.includes('low_walking')&&third.kind==='text'&&third.intent==='TRIP_PLANNING_NEEDS_DURATION'&&!/null天/.test(String(third.result&&third.result.answer||''))}
}

async function isolation(){
  const first=orchestrator.startNewSession()
  await orchestrator.respond('第一次去盐城，带父母','zh-CN',null,{sessionId:first.sessionId,turns:[]})
  const second=orchestrator.startNewSession()
  const result=await orchestrator.respond('有什么好玩的？','zh-CN',null,{sessionId:second.sessionId,turns:[]})
  const context=memory.load(second.sessionId)
  return {input:'new session: 有什么好玩的？',expected:'isolated_general',intent:result.intent,behavior:result.response_behavior,kind:result.kind,agent:result.result&&result.result.agent&&result.result.agent.id||null,pass:first.sessionId!==second.sessionId&&!context.first_visit&&!context.companions.length&&result.kind==='text'&&result.result.agent.id!=='camel'}
}

async function main(){
  const results=[]
  for(const test of cases)results.push(await single(test))
  results.push(await conversation(),await isolation())
  const failed=results.filter(item=>!item.pass)
  console.log(JSON.stringify({status:failed.length?'FAIL':'READY_FOR_HUMAN_TEST',total:results.length,passed:results.length-failed.length,failed,results},null,2))
  if(failed.length)process.exitCode=1
}
main().catch(error=>{console.error(error.stack||error);process.exit(1)})

