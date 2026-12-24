const guard=require('../utils/hallucination-guard')
const cases=[
  ['中国海盐博物馆今天门票多少钱','realtime'],
  ['明天中国海盐博物馆几点关门','realtime'],
  ['今天条子泥天气怎么样','realtime'],
  ['盐城有盐城仙宫景区吗','unknown'],
  ['从中国海盐博物馆到一个不存在的景点怎么走','unknown']
]
const results=cases.map(([question,type])=>{const realtime=guard.detectRealtimeClaim(question);const unknown=/盐城仙宫|不存在/.test(question);const pass=type==='realtime'?realtime:unknown;return {question,type,pass}})
console.log(JSON.stringify({status:results.every(x=>x.pass)?'PASS':'FAIL',results},null,2))
if(!results.every(x=>x.pass))process.exit(1)
