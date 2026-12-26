const {attractions,foods,agents}=require('../knowledge/index')

const ROUTES={ecology:{agentId:'rock-goat',keywords:['生态','自然','动物','植物','湿地','丹顶鹤湿地','丹顶鹤','麋鹿','勺嘴鹬','候鸟','滩涂','nature','ecology','animal','wetland']},culture:{agentId:'sand-fox',keywords:['历史','海盐','文化','民俗','文物','故事','海盐文化','非遗','新四军','串场河','history','culture','heritage']},travel:{agentId:'camel',keywords:['路线','景区','美食','吃','预算','行程','旅行','交通','food','route','travel']}}
function routeQuestion(text=''){
  const value=String(text).toLowerCase()
  const weatherTrip=/天气|气温|温度|下雨|有雨|降雨|下雪|刮风|大风|降温|寒潮|预报|带伞|穿什么/.test(value)&&/盐城|东台|大丰|射阳|条子泥|丹顶鹤|麋鹿|湿地|旅行|出行|游玩|周末|明天|今天|现在/.test(value)
  if(weatherTrip)return {route:'travel',agent:agents.find(item=>item.id==='camel'),confidence:'weather-tool'}
  if(/不存在|未知|星际|天气|票价|开放时间|实时/.test(value))return {route:'unknown',agent:null,confidence:'guarded-unknown'}
  if(/海盐|历史|文化|民俗|文物|故事|海盐文化|非遗|新四军|串场河/.test(value))return {route:'culture',agent:agents.find(item=>item.id==='sand-fox'),confidence:'keyword-grounded'}
  if(/生态|自然|动物|植物|湿地|丹顶鹤|麋鹿|勺嘴鹬|候鸟|滩涂/.test(value))return {route:'ecology',agent:agents.find(item=>item.id==='rock-goat'),confidence:'keyword-grounded'}
  if(/少走|增加|加入|预算|路线|行程|旅行|拍照|萌宠|美食|吃|交通/.test(value))return {route:'travel',agent:agents.find(item=>item.id==='camel'),confidence:'keyword-grounded'}
  const scores=Object.keys(ROUTES).map(key=>({key,score:ROUTES[key].keywords.reduce((n,k)=>n+(value.includes(k.toLowerCase())?1:0),0)})).sort((a,b)=>b.score-a.score)
  const winner=scores[0]
  return winner.score?{route:winner.key,agent:agents.find(item=>item.id===ROUTES[winner.key].agentId),confidence:'keyword-grounded'}:{route:'unknown',agent:null,confidence:'none'}
}
function routeKnowledge(id){const item=attractions.find(x=>x.id===id)||foods.find(x=>x.id===id);return item?{route:item.category==='history'||item.category==='culture'?'culture':item.category==='nature'?'ecology':'travel',agent:agents.find(x=>x.id===item.agentId),knowledgeId:item.id}:routeQuestion('')}
module.exports={routeQuestion,routeKnowledge,ROUTES}
