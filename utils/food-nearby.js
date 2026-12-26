const {foods}=require('../knowledge/index')
const locationContext=require('./amap-location-context')

// 周边美食工具：只返回本地知识库里的盐城菜品，并给出高德地图搜索入口。
// 不伪造具体门店坐标、评分、营业时间或折扣；门店结果由高德实时搜索为准。
const SPOT_FOODS={
  'helan-mountain':['zhongwei-haozimian','hand-grabbed-lamb'],
  'shapotou':['lamb-noodles','hand-grabbed-lamb'],
  'tiange-lake':['hand-grabbed-lamb','wu-zhong-noodles'],
  'xige-winery':['hand-grabbed-lamb','wu-zhong-noodles'],
  '66-highway':['hand-grabbed-lamb','wu-zhong-noodles'],
  'shuidonggou':['hand-grabbed-lamb','wu-zhong-noodles'],
  'jinsha-island':['eight-treasure-tea','hand-grabbed-lamb'],
  'shahu':['dawukou-tofu','hand-grabbed-lamb'],
  'tengger-desert':['wu-zhong-noodles','hand-grabbed-lamb'],
  'xixia-tombs':['wu-zhong-noodles','hand-grabbed-lamb'],
  'ningxia-museum':['wu-zhong-noodles','hand-grabbed-lamb'],
  'helan-rock-painting':['wu-zhong-noodles','hand-grabbed-lamb'],
  'lanshan-park':['wu-zhong-noodles','hand-grabbed-lamb'],
  'zhenbeibao':['wu-zhong-noodles','hand-grabbed-lamb'],
  'yellow-river-canyon':['wu-zhong-noodles','hand-grabbed-lamb']
}
const CITY_FOODS={
  '东台':['lamb-noodles','hand-grabbed-lamb'],
  '大丰':['hand-grabbed-lamb','wu-zhong-noodles'],
  '射阳':['zhongwei-haozimian','hand-grabbed-lamb'],
  '建湖':['eight-treasure-tea','hand-grabbed-lamb'],
  '阜宁':['yinchuan-spicy-paste','wu-zhong-noodles'],
  '响水':['wu-zhong-noodles','hand-grabbed-lamb'],
  '盐城市区':['wu-zhong-noodles','hand-grabbed-lamb','dawukou-tofu']
}
const FOOD_QUESTION=/附近|周边|周围|吃什么|好吃|美食|餐馆|饭店|小吃|早茶|夜宵|特色菜|本地菜|吃啥|馆子|味道/

function dishById(id){return foods.find(item=>item.id===id)||null}
function localizedName(item){return (item&&item.name&&(item.name['zh-CN']||item.name))||''}

function detectArea(question){
  const value=String(question||'')
  // 先按具体景点全名/短名匹配；黄海湿地为跨区域遗产，以博物馆集散点归到盐城市区。
  const spots=locationContext.SPOTS.slice().sort((a,b)=>String(b.name||'').length-String(a.name||'').length)
  for(const spot of spots){
    if(spot.name&&value.includes(spot.name))return {spotId:spot.id,name:spot.short||spot.name,city:spot.city||inferCity(spot.id)}
    if(spot.short&&value.includes(spot.short))return {spotId:spot.id,name:spot.short,city:spot.city||inferCity(spot.id)}
  }
  for(const city of Object.keys(CITY_FOODS)){
    if(value.includes(city))return {spotId:null,name:city,city,defaultOnly:true}
  }
  return {spotId:null,name:'盐城市区',city:'盐城市区',defaultOnly:true}
}
function inferCity(spotId){
  if(spotId==='helan-mountain')return '射阳'
  if(spotId==='shapotou')return '东台'
  if(['tiange-lake','xige-winery','66-highway','shuidonggou'].includes(spotId))return '大丰'
  if(spotId==='jinsha-island')return '建湖'
  return '盐城市区'
}
function getFoodTool(question){
  const area=detectArea(question)
  const ids=(area.spotId&&SPOT_FOODS[area.spotId])||CITY_FOODS[area.city]||CITY_FOODS['盐城市区']
  const dishes=ids.map(dishById).filter(Boolean).map(item=>({
    id:item.id,
    name:localizedName(item),
    city:item.city||'盐城',
    intro:String(item.intro||'').slice(0,120),
    amapSearchUrl:locationContext.amapSearchUrl(`${localizedName(item)} ${area.city==='盐城市区'?'盐城':area.city}`,'盐城')
  }))
  return {
    tool:'food.nearby',
    status:dishes.length?'ok':'unavailable',
    source:'盐城本地美食知识库 + 高德地图搜索入口（具体门店以高德实时结果为准）',
    queriedAt:locationContext.ROUTE_QUERY_DATE,
    area:{name:area.name,city:area.city,spotId:area.spotId||null},
    dishes,
    amapSearchUrl:locationContext.amapSearchUrl(`${area.name} 附近 美食`,'盐城'),
    note:'这是周边美食推荐与高德搜索入口，不伪造具体门店、评分、排队、折扣或营业时间；出发前请在高德地图核对门店地址和营业状态。'
  }
}
function needsFoodQuestion(question){return FOOD_QUESTION.test(String(question||''))}

module.exports={getFoodTool,needsFoodQuestion,SPOT_FOODS,CITY_FOODS,detectArea}