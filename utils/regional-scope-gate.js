const YANCHENG_CITIES=['盐城市区','大丰','建湖','响水','东台','阜宁','射阳']
// 仅用于把问题限定在盐城范围内；跨区域词只影响范围判断，不会改变知识包内容。
const CROSS_REGION_TERMS=/跨区域|周边|盐城周边|长三角|上海|南京|苏州|无锡|常州|扬州|泰州|淮安|连云港|山东|浙江|安徽/
const IN_SCOPE='YANCHENG_ADMINISTRATIVE_REGION'

function itemScope(item){
  const city=String(item&&item.city||'')
  const isYancheng=city==='盐城'||city.includes('盐城')||YANCHENG_CITIES.some(name=>city.includes(name))
  return {
    regionCode:isYancheng?'YANCHENG':'OUTSIDE_YANCHENG',
    region:isYancheng?'盐城':city||'UNKNOWN',
    province:isYancheng?'江苏省':'UNKNOWN',
    city:city||null,
    county:isYancheng&&YANCHENG_CITIES.includes(city)?city:null,
    scenicId:item&&item.id||null,
    geoScope:isYancheng?IN_SCOPE:'OUTSIDE_YANCHENG',
    scopeConfidence:isYancheng?1:0.99,
    topicScope:item&&item.category||'UNKNOWN',
    sourceId:item&&item.source||null,
    evidenceLevel:item&&item.evidenceLevel||'LOCAL_CATALOG'
  }
}

function queryScope(question){
  let value=String(question||'')
  const cross=CROSS_REGION_TERMS.test(value)
  // 出发地/抵达地/住宿地只是行程起点，不是本轮目的地范围；
  // 例如“从盐城市区出发去盐城玩两天”不能把范围锁死在市区，否则会误拒大丰/东台/射阳景点。
  value=value
    .replace(/(?:从|由|自)?[^，。,.；;？?]{1,12}(?:出发|动身|启程)/g,' ')
    .replace(/(?:从|由|自)[^，。,.；;？?]{1,12}(?:过来|来盐城|到盐城|抵达盐城|前往盐城)/g,' ')
    .replace(/(?:抵达|到达|先到|住在|住宿在|住进|落脚在|住在)[^，。,.；;？?]{1,10}/g,' ')
    .replace(/(?:从|由)[^，。,.；;？?]{1,8}(?:坐|乘|开车|自驾|高铁|火车|飞机)[^，。,.；;？?]{0,10}(?:到|去)/g,' ')
  const city=YANCHENG_CITIES.find(name=>value.includes(name))
  return cross?'CROSS_REGION':city?`CITY:${city}`:IN_SCOPE
}

function queryScopeDetails(question){
  const value=String(question||'')
  const scope=queryScope(value)
  return {
    region:scope.startsWith('CITY:')?scope.slice(5):'盐城',
    strictRegion:scope!=='CROSS_REGION',
    topic:/生态|自然|动物|候鸟|湿地|湖|丹顶鹤|麋鹿|勺嘴鹬|海盐|红色|历史/.test(value)?'ECOLOGY':'GENERAL',
    scope
  }
}

function matches(item,question){
  const scope=queryScope(question)
  if(scope==='CROSS_REGION')return true
  if(scope.startsWith('CITY:'))return String(itemScope(item).city||'').includes(scope.slice(5))
  return itemScope(item).geoScope===IN_SCOPE
}

function annotate(item){return Object.assign({},item,itemScope(item))}
function filter(items,question){return (Array.isArray(items)?items:[]).filter(item=>matches(item,question)).map(annotate)}
function audit(items,question,topicMatcher){
  const retrieved=Array.isArray(items)?items:[]
  const topicMatched=topicMatcher?retrieved.filter(topicMatcher):retrieved
  const regionMatched=topicMatched.filter(item=>matches(item,question))
  const selected=regionMatched.filter(item=>itemScope(item).scopeConfidence>=0.99)
  return {
    queryScope:queryScopeDetails(question),
    retrievedCount:retrieved.length,
    topicMatchedCount:topicMatched.length,
    regionMatchedCount:regionMatched.length,
    entityValidatedCount:selected.length,
    selectedCount:selected.length,
    rejectedCrossRegionCount:retrieved.length-regionMatched.length,
    items:selected.map(annotate)
  }
}

module.exports={
  YANCHENG_CITIES,
  // 兼容旧脚本中的导出名；值已经是盐城各区县。
  NINGXIA_CITIES:YANCHENG_CITIES,
  queryScope,
  queryScopeDetails,
  itemScope,
  matches,
  filter,
  audit,
  annotate
}