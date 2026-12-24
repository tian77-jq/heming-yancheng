const assert=require('assert')
const {parseTouristEntities}=require('../utils/tourist-entity-parser')
const trip=require('../utils/trip-agent')
const router=require('../utils/response-mode-router').responseModeRouter

const cases=[
  {input:'我要去盐城市区然后带父母来玩，还要去条子泥',check:e=>e.destinationIds.includes('shapotou')&&e.companions.includes('parents')},
  {input:'预算300元两个人学生，想去丹顶鹤湿地和条子泥',check:e=>e.budget===300&&e.destinationIds.includes('helan-mountain')&&e.destinationIds.includes('shapotou')&&e.companions.includes('students')},
  {input:'不想走太多路，带老人去盐城市区',check:e=>e.companions.includes('parents')&&e.constraints.includes('low_walking')&&e.cities.includes('盐城市区')},
  {input:'我还想去条子泥',check:e=>e.destinationIds.includes('shapotou')},
  {input:'周末想去盐城玩五天',check:e=>e.days===5},
  {input:'想去盐镇水街拍照',check:e=>e.destinationIds.includes('lanshan-park')},
  {input:'想看海盐文化的历史',check:e=>e.destinationIds.includes('helan-rock-painting')},
  {input:'公共交通去盐城市区和东台',check:e=>e.cities.includes('盐城市区')&&e.cities.includes('东台')},
  {input:'带孩子去条子泥',check:e=>e.destinationIds.includes('shapotou')&&e.companions.includes('children')},
  {input:'学生想吃盐城美食',check:e=>e.companions.includes('students')&&e.preferences.includes('food')}
]
const rows=cases.map(item=>{const entities=parseTouristEntities(item.input);const pass=item.check(entities);return {input:item.input,pass,entities}})
const planCases=[
  {input:'规划条子泥',requiresDuration:true},
  {input:'预算300元两个人学生，想去丹顶鹤湿地和条子泥',requiresDuration:true},
  {input:'安排一天游览盐镇水街，两个人，喜欢拍照',requiresDuration:false}
]
const plans=planCases.map(({input,requiresDuration})=>{const constraints=trip.parseConstraints(input);const route=router(input,false);const result=constraints.days?trip.planTrip(constraints,{locale:'zh-CN'}):null;const retained=result&&constraints.requestedStops.every(id=>result.days.flatMap(day=>day.items).some(item=>item.id===id));return {input,days:constraints.days,stops:constraints.requestedStops,pass:requiresDuration?constraints.days===null&&['TRIP_PLANNING_NEEDS_DURATION','NEED_DESTINATION_AND_DURATION'].includes(route.intent):Boolean(retained)}})
const failed=rows.filter(row=>!row.pass).concat(plans.filter(row=>!row.pass))
console.log(JSON.stringify({status:failed.length?'BLOCKED':'READY_FOR_WECHAT_HUMAN_TEST',entityCases:rows.length,planCases:plans.length,passed:rows.filter(row=>row.pass).length+plans.filter(row=>row.pass).length,failed},null,2))
if(failed.length)process.exitCode=1
