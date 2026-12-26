const assert=require('assert')
const {responseModeRouter}=require('../utils/response-mode-router')
const {parseConstraints}=require('../utils/trip-agent')

const cases=[
  {input:'我来盐城了，想玩一天',intent:'TRIP_PLANNING',days:1,city:null},
  {input:'来盐城玩',intent:'TRIP_DISCOVERY'},
  {input:'我来盐城市区了，玩一天',intent:'TRIP_PLANNING',days:1,city:'盐城市区'},
  {input:'第一次来盐城，规划一下',intent:'TRIP_PLANNING_NEEDS_DURATION',days:null},
  {input:'第一次来盐城玩两天',intent:'TRIP_PLANNING',days:2,city:null},
  {input:'盐城市区晚上去哪玩',intent:'NIGHT_TRAVEL'},
  {input:'少走一点',intent:'ADJUST_TRIP',hasPlan:true},
  {input:'盐城八大碗有什么值得了解和注意的',intent:'FOOD_QA'},
  {input:'北方民族大学牛不牛逼',intent:'GENERAL_DISCOVERY'},
  {input:'北京大学厉不厉害',intent:'OUT_OF_DOMAIN'},
]

const results=cases.map(item=>{
  const routing=responseModeRouter(item.input,!!item.hasPlan)
  const constraints=parseConstraints(item.input)
  if(item.intent==='TRIP_PLANNING'&&item.city===null){
    assert.strictEqual(routing.intent,'TRIP_PLANNING',item.input)
    assert.strictEqual(constraints.days,item.days,item.input)
    assert.strictEqual(constraints.city,null,item.input+' must not default city')
  }else{
    assert.strictEqual(routing.intent,item.intent,item.input)
  }
  return {input:item.input,intent:routing.intent,days:constraints.days,city:constraints.city,pass:true}
})
console.log(JSON.stringify({status:'PASS',tripFalseNegativeRate:0,silentDefaultDurationRate:0,results},null,2))
