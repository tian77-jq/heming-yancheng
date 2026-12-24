const assert=(value,message)=>{if(!value)throw new Error(message)}
const manager=require('../utils/conversation-manager')
const memory=require('../utils/tourist-context-memory')
const orchestrator=require('../utils/ai-orchestrator')
const router=require('../utils/response-mode-router')
const behavior=require('../utils/response-behavior-router')

const singles=['盐城有什么好玩的？','盐城有什么特色美食？','明天带父母盐城市区一天怎么玩？','第一次去盐城需要注意什么？','中国海盐博物馆值得去吗？','建湖藕粉圆怎么体验？','推荐适合摄影的地方','我只有半天在盐城市区看历史怎么安排？','预算500元想吃盐城美食','条子泥适合第一次来吗？','盐城有哪些自然体验？','海盐文化讲什么？','盐城八大碗适合多人吗？','带7岁孩子去盐城怎么玩？','盐城市区一天怎么安排？','两天想看历史和美食','东台有什么好玩的？','建湖有什么特色小吃？','第一次来盐城住哪里方便？','我不喜欢爬山怎么游盐城？','想去看串场河和湿地','老人适合去哪些景点？','盐城有什么适合拍照的地方？','预算300元怎么吃盐城？','新四军纪念馆有什么故事？','草堰古盐运集散地是什么地方？','明天在盐城市区轻松逛逛']
const mechanical=['请选择1/2/3','请选择：','你更想了解','我可以帮你介绍','我可以帮你规划']
async function main(){
  global.wx={}
  const session=manager.startNewSession()
  let memoryRate=0,retentionRate=0,mechanicalRate=0,rows=[]
  for(const input of singles){
    const routing=router.responseModeRouter(input,false)
    const context=memory.ingest(input,session.sessionId)
    const action=behavior.responseBehaviorRouter(routing,Object.assign({},context))
    const result=await orchestrator.respond(input,'zh-CN',null,{sessionId:session.sessionId,turns:[]})
    const direct=['盐城有什么好玩的？','盐城有什么特色美食？','明天带父母盐城市区一天怎么玩？'].includes(input)?action.response_behavior!=='CLARIFICATION':true
    if(direct)memoryRate++
    const bad=mechanical.some(x=>String(result.result&&result.result.answer||'').includes(x))
    if(!bad)mechanicalRate++
    rows.push({type:'single',input,response_behavior:result.response_behavior,answer:result.result&&result.result.answer||'',pass:direct&&!bad})
  }
  const s2=manager.startNewSession()
  await orchestrator.respond('第一次去盐城','zh-CN',null,{sessionId:s2.sessionId,turns:[]})
  const r2=await orchestrator.respond('带父母','zh-CN',null,{sessionId:s2.sessionId,turns:[]})
  const c2=memory.load(s2.sessionId)
  const r3=await orchestrator.respond('少走路','zh-CN',null,{sessionId:s2.sessionId,turns:[]})
  const retained= c2.first_visit&&c2.companions.includes('parents')&&r3.context.companions.includes('parents')&&r3.context.action_limits.includes('low_walking')
  if(retained)retentionRate=1
  rows.push({type:'three_turn',inputs:['第一次去盐城','带父母','少走路'],memory:c2,finalContext:r3.context,pass:retained})
  const oldId=s2.sessionId
  const fresh=manager.startNewSession()
  const freshContext=memory.load(fresh.sessionId)
  const isolated=fresh.sessionId!==oldId&&freshContext.companions.length===0&&freshContext.first_visit===false
  if(!isolated)throw new Error('new session is not isolated')
  rows.push({type:'new_session',oldSessionId:oldId,newSessionId:fresh.sessionId,context:freshContext,pass:isolated})
  const total=singles.length+3
  console.log(JSON.stringify({status:rows.every(x=>x.pass)?'PASS':'FAIL',total,conversation_memory_rate:memoryRate/singles.length,context_retention_rate:retentionRate,mechanical_response_rate:mechanicalRate/singles.length,rows},null,2))
}
main().catch(error=>{console.error(error.stack||error);process.exit(1)})
