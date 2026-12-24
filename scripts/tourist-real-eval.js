const {responseModeRouter}=require('../utils/response-mode-router')
const {parseTouristContext}=require('../utils/tourist-context-parser')
const {responseBehaviorRouter}=require('../utils/response-behavior-router')
const {format}=require('../utils/response-formatter')
const {styleFor}=require('../utils/response-style')
const detector=require('./mechanical-response-detector')
const inputs=['海盐文化有什么值得了解和注意的？','明天带父母盐城市区一天怎么玩？','盐城有什么美食？','第一次去盐城需要注意什么？','中国海盐博物馆适合老人吗？','盐城怎么玩？','中国海盐博物馆讲个故事','第一次来盐城，不喜欢爬山怎么玩？','建湖藕粉圆适合什么时候喝？','推荐几个适合摄影的地方','条子泥值得去吗？','带7岁孩子去盐城怎么玩？','我只有半天在盐城市区，想看历史','预算500元想吃盐城美食','盐城有哪些自然体验？','父母不想走太多路怎么安排','想了解海盐文化','盐城怎么样？','盐城市区值得去吗？','我想了解一下盐城']
const results=inputs.map(input=>{const routing=responseModeRouter(input,false);const context=parseTouristContext(input);const behavior=responseBehaviorRouter(routing,context);const formatted=format(routing,{answer:null},behavior);const response=formatted.text||`[RUNTIME_CLOUD_AI_RESPONSE_REQUIRED:${formatted.format}]`;const mechanical=detector.detect(response);return {input,intent:routing.intent,context,behavior:behavior.behavior,response,mechanical_phrases:mechanical.hits,result:mechanical.pass?'PASS':'FAIL',runtime:'ROUTING_AND_FORMATTER_ONLY'}})
const pass=results.filter(item=>item.result==='PASS').length
console.log(JSON.stringify({status:pass===results.length?'STATIC_PASS':'FAIL',runtimeModelExecuted:false,pass,total:results.length,results},null,2))
if(pass!==results.length)process.exitCode=1
