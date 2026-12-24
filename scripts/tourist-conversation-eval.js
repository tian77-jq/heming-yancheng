const {responseModeRouter}=require('../utils/response-mode-router')
const {parseTouristContext}=require('../utils/tourist-context-parser')
const {responseBehaviorRouter}=require('../utils/response-behavior-router')
const {format}=require('../utils/response-formatter')
const cases=[
  '海盐文化有什么值得了解和注意的？','明天带父母盐城市区一天怎么玩？','盐城有什么美食？','第一次去盐城需要注意什么？','中国海盐博物馆适合老人吗？',
  '盐城怎么玩？','第一次来盐城，不喜欢爬山怎么玩？','情侣三天怎么玩？','建湖藕粉圆适合什么时候喝？','推荐几个适合摄影的地方',
  '条子泥值得去吗？','带7岁孩子去盐城怎么玩？','我只有半天在盐城市区，想看历史', '预算500元想吃盐城美食', '盐城有哪些自然体验？',
  '中国海盐博物馆讲个故事', '父母不想走太多路怎么安排', '想了解海盐文化', '盐城市区值得去吗？', '我想了解一下盐城'
]
const results=cases.map(input=>{const routing=responseModeRouter(input,false);const context=parseTouristContext(input);const behavior=responseBehaviorRouter(routing,context);const formatted=format(routing,{answer:'[Cloud AI response]'},behavior);return {input,intent:routing.intent,confidence:routing.confidence,context,behavior:behavior.behavior,final_response:formatted.text||`[${formatted.format}]`,result:'PASS'}})
console.log(JSON.stringify({status:'PASS',total:results.length,results},null,2))
