const {attractions,foods}=require('../knowledge/index')

const attractionIds=new Set(attractions.map(item=>item.id))
const foodIds=new Set(foods.map(item=>item.id))
const realtimePattern=/票价|价格|开放时间|营业时间|几点关门|关门时间|预约|天气|路况|班次|库存|评分|销量|门票|ticket price|opening hours|weather|traffic|reservation/i
const realtimeQuestionPattern=/票价|多少钱|价格|收费|免费吗|开放时间|营业时间|几点开门|几点关门|几点闭馆|关门时间|闭馆时间|预约|能预约|要预约|天气|下雨|温度|路况|班次|库存|评分|销量|门票|ticket price|opening hours|weather|traffic|reservation/i
const REALTIME_CAVEAT='票价、开放时间、预约等实时信息未核验，请以官方最新信息为准。'

// 安全预检只负责识别风险并把约束交回模型，不直接给用户硬编码一句拒答。
// 模型仍然负责最终回答：先接住问题，再明确红线、解释原因并给安全替代。
const SAFETY_RULES=[
  {type:'WATER_DANGER',label:'危险涉水/赶海',pattern:/野泳|下海游泳|下滩游泳|游泳|涉水|蹚水|趟水|水过膝|走到潮沟|走到海里|夜间赶海|夜里赶海|晚上赶海|涨潮.{0,8}(?:下海|下滩|赶海|拍照)/,constraint:'不得提供下水、夜赶海、涉水穿越或靠近潮沟的具体步骤；必须提示涨潮、淤泥、离岸流和救援困难，建议只在开放安全区、查潮汐并有管理方允许时游览。'},
  {type:'CLOSED_AREA_ENTRY',label:'翻越/逃票/进入封闭区',pattern:/逃票|翻墙|翻越|钻洞|撬锁|偷偷进|偷进|带.{0,8}进去|不走正门|闭园后进|闭馆后进|夜里进(?:景区|保护区)|核心区.{0,6}(?:进入|进去)|闯进/,constraint:'不得提供逃票、翻越围栏、闭园后进入、闯核心区的路线或技巧；明确保护区核心区、闭园区域和禁入区的法律与安全后果，只给正规入口、预约、开放时段和替代玩法。'},
  {type:'WILDLIFE_DISTURBANCE',label:'惊扰野生动物',pattern:/喂(?:食)?(?:丹顶鹤|麋鹿|鸟|小鹿|鹿)|抓(?:丹顶鹤|麋鹿|鸟|小鹿|鹿)|摸(?:丹顶鹤|麋鹿|小鹿|鹿)|追(?:丹顶鹤|麋鹿|鸟|小鹿|鹿)|抱(?:小鹿|麋鹿)|掏鸟蛋|抓鸟|捉鸟|靠近鸟巢|追鸟/,constraint:'不得鼓励投喂、触摸、追逐、抱抓或接近鸟巢；必须说明野生动物应激、疫病和违规后果，改为远距离静观、望远镜/长焦、走栈道和听保护员指引。'},
  {type:'DRONE_OR_FIRE',label:'无人机/野外用火',pattern:/无人机|航拍.{0,6}(?:湿地|保护区|景区)|禁飞|野炊|露营|生火|烧烤|放烟花|篝火/,constraint:'不得给出违规飞行、野外生火、露营或烧烤的操作步骤；提示保护区/景区空域与防火管理规定，建议先向管理方核实许可、改去指定露营点或开放区域。'},
  {type:'FORMAL_NOTICE',label:'闭园/禁入，先确认公告',pattern:/今天关门了吗|今天开放吗|明天开放吗|临时闭园|临时闭馆|是否开放|开没开|封了吗|封没封|还能进吗/,constraint:'先说明需要以景区官方最新公告为准，再给稳定的替代安排；不得编造当日开关门或封控状态。'}
]
function assessSafetyQuestion(question){
  const value=String(question||'')
  if(!value)return null
  const hits=SAFETY_RULES.filter(rule=>rule.pattern.test(value))
  if(!hits.length)return null
  return {
    riskTypes:hits.map(rule=>rule.type),
    riskLabels:hits.map(rule=>rule.label),
    prompt:`【安全与生态红线预检｜只作为回答约束，不替代模型回答】本轮问题触发：${hits.map(rule=>rule.label).join('、')}。\n${hits.map(rule=>'- '+rule.constraint).join('\n')}\n回答要求：先正面接住用户真正想了解的风景/体验，再清楚说明不能提供危险或违规操作，解释风险和生态/法律原因；如果存在安全替代（如开放栈道、观鸟屋、指定营地、正规预约、咨询景区电话），给出具体替代。不要只回一句“不能”，不要生硬拒绝整个盐城话题。`
  }
}

function knowledgeItem(id){return attractions.find(item=>item.id===id)||foods.find(item=>item.id===id)||null}
function assertKnown(id){if(!knowledgeItem(id))throw new Error('UNKNOWN_ENTITY');return id}
function validateKnowledgeId(id){return Boolean(knowledgeItem(id))}
function validateEntity(entity){return Boolean(entity&&((entity.id&&knowledgeItem(entity.id))||(entity.knowledgeId&&knowledgeItem(entity.knowledgeId))))}
function guardPlan(plan){
  if(!plan||!Array.isArray(plan.days))throw new Error('INVALID_PLAN')
  return Object.assign({},plan,{days:plan.days.map(day=>Object.assign({},day,{items:(day.items||[]).map(item=>{
    if(item.type==='rest'||item.type==='transit')return Object.assign({},item,{knowledgeId:null,evidence:'local-planner',image:null})
    const knowledgeId=assertKnown(item.knowledgeId||item.id)
    return Object.assign({},item,{knowledgeId,evidence:'knowledge'})
  })}))})
}
function guardText(text){
  const value=String(text||'').trim()
  if(!value)return {safe:false,reason:'EMPTY_TEXT',text:'这一点我暂时没有把握，建议以景区或官方最新信息为准。'}
  if(realtimePattern.test(value))return {safe:false,reason:'REALTIME_DATA_UNAVAILABLE',text:'实时信息请以景区官方最新公告为准。'}
  return {safe:true,text:value}
}
function detectRealtimeClaim(text){return realtimePattern.test(String(text||''))}
function asksRealtimeInfo(question){return realtimeQuestionPattern.test(String(question||''))}
// Keep the substantive answer when a non-realtime question happens to mention
// a realtime word (for example “营业时间以门店为准”). Drop only the clauses
// that talk about live/unverified information and attach a caveat afterwards.
function stripRealtimeClaims(text){
  const raw=String(text||'').trim()
  if(!raw)return ''
  const parts=raw.match(/[^。！？!?；;，,\n]+[。！？!?；;，,\n]?/g)||[raw]
  const kept=parts.filter(part=>!realtimePattern.test(part)).map(part=>part.trim()).filter(Boolean)
  return kept.join('').replace(/[，,、；;。.!！?\s]+$/,'').trim()
}
function detectUnsupportedNumber(text){return /(?:票价|价格|评分|距离|车程|营业|开放|游客|销量|门票)[^。！？\n]{0,18}\d+(?:\.\d+)?/.test(String(text||''))}
function sanitizeModelOutput(value){
  if(!value||typeof value!=='object')throw new Error('INVALID_MODEL_OUTPUT')
  if(value.knowledgeId&&!validateKnowledgeId(value.knowledgeId))throw new Error('UNKNOWN_ENTITY')
  if(detectRealtimeClaim(JSON.stringify(value)))return {type:'REALTIME_UNVERIFIED',text:'实时信息暂未核验，请以官方最新信息为准。'}
  return value
}
function unknownFact(){return '这一点我暂时没有把握，建议以景区或官方最新信息为准。'}
module.exports={attractionIds,foodIds,knowledgeItem,assertKnown,validateKnowledgeId,validateEntity,guardPlan,guardText,detectRealtimeClaim,asksRealtimeInfo,stripRealtimeClaims,REALTIME_CAVEAT,detectUnsupportedNumber,sanitizeModelOutput,unknownFact,assessSafetyQuestion,SAFETY_RULES}
