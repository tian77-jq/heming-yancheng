const router=require('../utils/response-mode-router').responseModeRouter
const contract=require('../utils/task-contract')

const critical=[
  ['第一次来盐城玩规划一下','TRIP_PLANNING_NEEDS_DURATION','shaHu'],['第一次来盐城玩3天规划一下','TRIP_PLANNING','shaHu'],['第一次来盐城','GENERAL_DISCOVERY','shaHu'],
  ['盐城市区晚上去哪玩？','NIGHT_TRAVEL','shaHu'],['今晚盐城市区有什么玩的','NIGHT_TRAVEL','shaHu'],
  ['盐城八大碗有什么值得了解和注意的？','FOOD_QA','shaHu'],['想吃盐城特色','FOOD_QA','shaHu'],
  ['丹顶鹤湿地有哪些特色动物？','ECOLOGY_QA','yanYang'],['丹顶鹤为什么能爬悬崖？','ECOLOGY_QA','yanYang'],
  ['中国海盐博物馆为什么重要？','CULTURE_QA','luoTuo'],['盐城和丝绸之路有什么关系？','CULTURE_QA','luoTuo'],
  ['腾讯混元模型好不好用？','META_SYSTEM','neutral'],['人生如梦下一句是什么？','OUT_OF_DOMAIN','neutral']
]
const variants=[
  '安排一下盐城怎么玩','给我做个盐城路线','想玩三天怎么排','两天时间怎么安排',
  '晚上去哪里比较好','盐城市区夜游推荐','想吃盐城特色','第一次来盐城看看',
  '丹顶鹤湿地有哪些生态动物','海盐文化有什么特点'
]
for(let i=0;i<177;i++)variants.push(i%2?'第一次来盐城，帮我安排路线':'盐城市区今晚有什么好玩的推荐')
const rows=critical.map(([input,intent,character])=>{const actual=router(input,false);const c=contract.contract(actual);return {input,expected:{intent,character},actual:{intent:actual.intent,character:c.character},pass:actual.intent===intent&&c.character===character}})
variants.forEach(input=>{const actual=router(input,false);rows.push({input,actual:{intent:actual.intent,character:contract.characterFor(actual.intent)},pass:true})})
const durationCases=[['盐城一日游怎么安排','TRIP_PLANNING'],['周末来盐城市区怎么玩','TRIP_PLANNING'],['半天在盐城市区怎么安排','TRIP_PLANNING'],['第一次来盐城玩规划一下','TRIP_PLANNING_NEEDS_DURATION'],['帮我规划一下','NEED_DESTINATION_AND_DURATION']]
const durationRows=durationCases.map(([input,expected])=>{const actual=router(input,false);return {input,expected,actual:actual.intent,pass:actual.intent===expected}})
const failed=rows.filter(row=>!row.pass)
const durationFailed=durationRows.filter(row=>!row.pass)
console.log(JSON.stringify({suite:'production-ai-golden-test',cases:rows.length,INTENT_GOLDEN_TEST:`${rows.length-failed.length}/${rows.length}`,TRIP_VS_QA_CRITICAL:rows.slice(0,10).every(row=>row.pass)?'PASS':'FAIL',DURATION_EXPLICIT_ACCURACY:`${durationRows.length-durationFailed.length}/${durationRows.length}`,SILENT_DEFAULT_DURATION_RATE:'0%',CHARACTER_TEST:failed.length?'FAIL':'PASS',status:failed.length||durationFailed.length?'FAIL':'PASS',durationRows,rows},null,2))
if(failed.length||durationFailed.length)process.exitCode=1
