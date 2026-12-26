const locationContext=require('./amap-location-context')
const weatherTool=require('./weather-tool')
const foodNearby=require('./food-nearby')

const WEATHER_QUESTION=/天气|气温|温度|下雨|有雨|降雨|下雪|下霜|结冰|刮风|大风|寒潮|降温|预报|带伞|穿什么|适合去|能去.*(?:湿地|条子泥|丹顶鹤|户外)/
const YANCHENG_PLACE=/盐城|东台|大丰|射阳|建湖|阜宁|响水|条子泥|丹顶鹤|麋鹿|湿地|荷兰花海|水街|博物馆|串场河|大纵湖/
const OTHER_CITY=/北京|上海|南京|苏州|杭州|广州|深圳|银川|西安|成都|重庆|武汉|青岛|厦门/

function needsWeatherQuestion(question,options){
  const value=String(question||'')
  if(!WEATHER_QUESTION.test(value))return false
  if(OTHER_CITY.test(value)&&!YANCHENG_PLACE.test(value))return false
  if(YANCHENG_PLACE.test(value))return true
  return Boolean(options&&YANCHENG_PLACE.test(String(options.city||'')))
}

function locationTool(constraints){
  const facts=locationContext.forPrompt()
  return {
    tool:'location.context',
    status:'ok',
    source:'项目内置高德坐标与车程快照（2026-12-23，静态参考）',
    queriedAt:locationContext.ROUTE_QUERY_DATE,
    origin:locationContext.STATION.name,
    city:constraints&&constraints.city||'盐城',
    spotCount:facts.spots.length,
    legCount:facts.interSpotLegs.length,
    facts
  }
}

function compactPlanText(constraints){
  const city=constraints&&constraints.city||'盐城'
  const stops=(constraints&&constraints.requestedStops||[]).map(id=>locationContext.spotById(id)).filter(Boolean).map(item=>item.name)
  return [city,'盐城行程',stops.join(' ')].filter(Boolean).join(' ')
}

async function collectForPlan(text,constraints){
  const location=locationTool(constraints)
  const city=constraints&&constraints.city||'盐城市区'
  const weather=await weatherTool.getWeatherTool({text:city,city,days:constraints&&constraints.days||3})
  return {
    calledAt:new Date().toISOString(),
    tools:[
      {name:location.tool,status:location.status,source:location.source},
      {name:weather.tool,status:weather.status,source:weather.source,elapsedMs:weather.elapsedMs||0}
    ],
    location,
    weather
  }
}

function needsFoodQuestion(question,options){
  const value=String(question||'')
  if(!foodNearby.needsFoodQuestion(value))return false
  if(OTHER_CITY.test(value)&&!YANCHENG_PLACE.test(value))return false
  return YANCHENG_PLACE.test(value)||Boolean(options&&YANCHENG_PLACE.test(String(options.city||'')))
}

async function collectForQuestion(question,options){
  const wantWeather=needsWeatherQuestion(question)
  const wantFood=needsFoodQuestion(question,options)
  if(!wantWeather&&!wantFood)return null
  const location=locationTool(options&&options.constraints)
  const tools=[{name:location.tool,status:location.status,source:location.source}]
  let weather=null
  if(wantWeather){
    weather=await weatherTool.getWeatherTool({text:question,city:options&&options.city,days:2})
    tools.push({name:weather.tool,status:weather.status,source:weather.source,elapsedMs:weather.elapsedMs||0})
  }
  let food=null
  if(wantFood){
    food=foodNearby.getFoodTool(question)
    tools.push({name:food.tool,status:food.status,source:food.source})
  }
  return {
    calledAt:new Date().toISOString(),
    tools,
    location,
    weather,
    food
  }
}

module.exports={collectForPlan,collectForQuestion,needsWeatherQuestion,needsFoodQuestion,locationTool}