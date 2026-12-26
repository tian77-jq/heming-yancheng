const config=require('../config/cloud')

const WEATHER_CODE_TEXT={0:'晴',1:'大致晴朗',2:'多云',3:'阴',45:'雾',48:'雾凇',51:'小毛毛雨',53:'毛毛雨',55:'较大毛毛雨',56:'冻毛毛雨',57:'强冻毛毛雨',61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'强冻雨',71:'小雪',73:'中雪',75:'大雪',77:'米雪',80:'阵雨',81:'较强阵雨',82:'强阵雨',85:'阵雪',86:'强阵雪',95:'雷阵雨',96:'雷阵雨伴冰雹',99:'强雷雨伴冰雹'}

// 覆盖盐城 15 个景点所在区域与主要区县；坐标与高德位置快照一致，供实时天气工具按提问地点定位。
const PLACES=[
  {city:'射阳',name:'射阳丹顶鹤湿地',latitude:33.602981,longitude:120.516867,keywords:['丹顶鹤','射阳','湿地珍禽']},
  {city:'东台',name:'东台条子泥',latitude:32.739372,longitude:120.953074,keywords:['条子泥','东台','弶港']},
  {city:'大丰',name:'大丰麋鹿保护区',latitude:32.99077,longitude:120.808077,keywords:['麋鹿','中华麋鹿园','大丰']},
  {city:'大丰',name:'大丰荷兰花海',latitude:33.262782,longitude:120.433026,keywords:['荷兰花海','花海']},
  {city:'大丰',name:'黄海一号公路',latitude:32.761089,longitude:120.774233,keywords:['黄海一号公路','一号公路','沿海公路']},
  {city:'大丰',name:'草堰古盐运集散地',latitude:32.94981,longitude:120.32419,keywords:['草堰','古盐运']},
  {city:'建湖',name:'建湖九龙口',latitude:33.40944,longitude:119.639569,keywords:['九龙口','建湖']},
  {city:'盐城市区',name:'大纵湖',latitude:33.174572,longitude:119.824233,keywords:['大纵湖']},
  {city:'盐城市区',name:'黄海湿地博物馆',latitude:33.382629,longitude:120.173576,keywords:['黄海湿地博物馆','黄海湿地','世界自然遗产']},
  {city:'阜宁',name:'阜宁',latitude:33.779,longitude:119.801,keywords:['阜宁']},
  {city:'响水',name:'响水',latitude:34.199,longitude:119.579,keywords:['响水']},
  {city:'盐城市区',name:'盐城市区（盐城站）',latitude:33.37331,longitude:120.184614,keywords:['盐城站','盐城市区','水街','盐镇水街','中国海盐博物馆','海盐博物馆','盐城市博物馆','新四军纪念馆','串场河','盐城']}
]

let requestImpl=null
let callContainerImpl=null

function _configureForTest(options){
  const o=options||{}
  if('request' in o)requestImpl=o.request
  if('callContainer' in o)callContainerImpl=o.callContainer
}

function weatherText(code){return WEATHER_CODE_TEXT[Number(code)]||'未知'}

function resolvePlace(text,city){
  const value=String(text||'')
  const hit=PLACES.find(item=>item.keywords.some(word=>value.includes(word)))
  if(hit)return hit
  if(city){const byCity=PLACES.find(item=>item.city===city);if(byCity)return byCity}
  return PLACES[PLACES.length-1]
}

function withTimeout(promise,ms,label){
  let timer=null
  const timeout=new Promise(function(_,reject){timer=setTimeout(function(){reject(new Error(label||'TOOL_TIMEOUT'))},ms)})
  return Promise.race([Promise.resolve(promise),timeout]).finally(function(){clearTimeout(timer)})
}

function normalizeDaily(daily){
  const source=daily&&typeof daily==='object'?daily:{}
  const list=Array.isArray(source.daily)?source.daily:Array.isArray(source.time)?source.time.map(function(date,index){
    return {date,weatherCode:source.weather_code&&source.weather_code[index],weather:source.weather&&source.weather[index],minTempC:source.temperature_2m_min&&source.temperature_2m_min[index],maxTempC:source.temperature_2m_max&&source.temperature_2m_max[index],precipitationProbabilityMax:source.precipitation_probability_max&&source.precipitation_probability_max[index]}
  }):[]
  return list.slice(0,5).map(function(item){
    const code=Number(item.weatherCode)
    return {date:String(item.date||''),weatherCode:code,weather:String(item.weather||weatherText(code)),minTempC:Number.isFinite(Number(item.minTempC))?Number(item.minTempC):null,maxTempC:Number.isFinite(Number(item.maxTempC))?Number(item.maxTempC):null,precipitationProbabilityMax:Number.isFinite(Number(item.precipitationProbabilityMax))?Number(item.precipitationProbabilityMax):null}
  })
}

function normalizePayload(payload,place,elapsedMs){
  const body=payload&&payload.data&&payload.data.success!==undefined?payload.data:payload
  if(!body||!body.success)throw new Error(body&&body.code||'WEATHER_FAILED')
  const current=body.current||{}
  return {
    tool:'weather.forecast',
    status:'ok',
    source:'open-meteo',
    location:{name:place.name,city:place.city,latitude:Number(body.latitude)||place.latitude,longitude:Number(body.longitude)||place.longitude},
    queriedAt:body.queriedAt||new Date().toISOString(),
    timezone:body.timezone||'Asia/Shanghai',
    current:{time:String(current.time||''),weather:String(current.weather||weatherText(current.weatherCode)),temperatureC:Number.isFinite(Number(current.temperatureC))?Number(current.temperatureC):null,humidityPct:Number.isFinite(Number(current.humidityPct))?Number(current.humidityPct):null,windSpeedKmh:Number.isFinite(Number(current.windSpeedKmh))?Number(current.windSpeedKmh):null},
    daily:normalizeDaily(body),
    elapsedMs:Number(body.elapsedMs)||elapsedMs
  }
}

async function callCloudRun(place,days){
  const call=callContainerImpl||(typeof wx!=='undefined'&&wx.cloud&&typeof wx.cloud.callContainer==='function'?wx.cloud.callContainer:null)
  if(!call)throw new Error('WEATHER_CONTAINER_UNAVAILABLE')
  if(typeof wx!=='undefined'&&wx.cloud&&typeof wx.cloud.init==='function'){
    try{wx.cloud.init(Object.assign({traceUser:true},config.cloudRun&&config.cloudRun.envId?{env:config.cloudRun.envId}:{}))}catch(error){}
  }
  const env=config.cloudRun&&config.cloudRun.envId||''
  const service=config.cloudRun&&config.cloudRun.serviceName||'ai-proxy'
  const result=await withTimeout(call({config:{env},path:'/weather',method:'POST',header:{'X-WX-SERVICE':service,'content-type':'application/json'},data:{latitude:place.latitude,longitude:place.longitude,days:Math.min(Math.max(Number(days)||3,1),5)},timeout:9000}),9500,'WEATHER_CLOUD_TIMEOUT')
  const status=Number(result&&result.statusCode)
  if(status&&(status<200||status>=300))throw new Error('WEATHER_CONTAINER_HTTP_'+status)
  return result&&result.data!==undefined?result.data:result
}

function callDirectOpenMeteo(place,days){
  const request=requestImpl||(typeof wx!=='undefined'&&typeof wx.request==='function'?wx.request:null)
  if(!request)return Promise.reject(new Error('WEATHER_REQUEST_UNAVAILABLE'))
  const url='https://api.open-meteo.com/v1/forecast?latitude='+encodeURIComponent(place.latitude)+'&longitude='+encodeURIComponent(place.longitude)+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days='+Math.min(Math.max(Number(days)||3,1),5)
  return withTimeout(new Promise(function(resolve,reject){
    request({url,method:'GET',timeout:8000,success:function(res){resolve(res)},fail:function(err){reject(new Error(err&&err.errMsg||'WEATHER_REQUEST_FAILED'))}})
  }),9000,'WEATHER_DIRECT_TIMEOUT').then(function(res){
    const status=Number(res&&res.statusCode)
    if(status&&(status<200||status>=300))throw new Error('WEATHER_HTTP_'+status)
    const raw=res&&res.data
    const cur=raw&&raw.current||{},daily=raw&&raw.daily||{}
    return {success:true,source:'open-meteo direct',queriedAt:new Date().toISOString(),timezone:raw&&raw.timezone||'Asia/Shanghai',latitude:raw&&raw.latitude||place.latitude,longitude:raw&&raw.longitude||place.longitude,current:{time:cur.time||'',weatherCode:cur.weather_code,weather:weatherText(cur.weather_code),temperatureC:cur.temperature_2m,humidityPct:cur.relative_humidity_2m,windSpeedKmh:cur.wind_speed_10m},daily:normalizeDaily(daily)}
  })
}

const CACHE={}

async function getWeatherTool(options){
  const o=options||{}
  const place=resolvePlace(o.text,o.city)
  const days=Math.min(Math.max(Number(o.days)||3,1),5)
  const cacheKey=place.city+':'+days
  const cached=CACHE[cacheKey]
  if(cached&&cached.expiresAt>Date.now())return Object.assign({},cached.value,{cached:true})
  const started=Date.now()
  const calls=[callCloudRun,callDirectOpenMeteo]
  const errors=[]
  for(const call of calls){
    try{
      const payload=await call(place,days)
      const value=normalizePayload(payload,place,Date.now()-started)
      CACHE[cacheKey]={expiresAt:Date.now()+10*60*1000,value}
      return value
    }catch(error){errors.push(String(error&&error.message||error).slice(0,120))}
  }
  const unavailable={tool:'weather.forecast',status:'unavailable',source:'',location:{name:place.name,city:place.city,latitude:place.latitude,longitude:place.longitude},queriedAt:new Date().toISOString(),reason:errors[0]||'WEATHER_UNAVAILABLE',errors,elapsedMs:Date.now()-started}
  CACHE[cacheKey]={expiresAt:Date.now()+60*1000,value:unavailable}
  return unavailable
}

module.exports={getWeatherTool,resolvePlace,weatherText,normalizeDaily,_configureForTest}