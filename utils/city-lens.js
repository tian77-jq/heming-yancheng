// 城市观察视角：用户选择“想怎么看盐城”，代码负责把用户偏好与地点属性
// 折算成权重并写进提示约束；正文始终交给云端模型生成。
const STORAGE_KEY='yc_city_lens_preset_v1'

const DIMENSIONS=[
  {id:'history',label:'历史'},
  {id:'culture',label:'文化'},
  {id:'economy',label:'经济'},
  {id:'governance',label:'政治与治理'},
  {id:'future',label:'未来'},
  {id:'life',label:'生活体验'}
]

const PRESETS=[
  {id:'balanced',mark:'衡',label:'均衡探索',desc:'历史、文化、经济、未来都看一眼，适合第一次来盐城。',weights:{history:55,culture:55,economy:50,governance:45,future:50,life:55}},
  {id:'history',mark:'史',label:'历史人文',desc:'把海盐、铁军、串场河和城市记忆讲透。',weights:{history:95,culture:85,economy:45,governance:55,future:35,life:40}},
  {id:'city',mark:'城',label:'城市与产业',desc:'看盐城今天怎么运转：产业、商贸、城市治理与更新。',weights:{history:60,culture:55,economy:95,governance:85,future:85,life:50}},
  {id:'future',mark:'未',label:'未来与生态',desc:'从湿地保护、生态治理和城市未来规划看盐城。',weights:{history:35,culture:50,economy:65,governance:75,future:98,life:55}},
  {id:'life',mark:'味',label:'烟火与拍照',desc:'早餐、湖鲜、夜市、花海和出片机位，先要好玩好拍。',weights:{history:35,culture:65,economy:65,governance:35,future:40,life:98}}
]

const PLACE_WEIGHTS={
  'xixia-tombs':{history:95,culture:80,economy:60,governance:70,future:60,life:45},
  'helan-rock-painting':{history:50,culture:85,economy:80,governance:45,future:50,life:95},
  'helan-mountain':{history:35,culture:45,economy:40,governance:75,future:95,life:70},
  'shapotou':{history:30,culture:45,economy:40,governance:80,future:96,life:72},
  'shahu':{history:50,culture:68,economy:65,governance:48,future:60,life:95},
  'zhenbeibao':{history:95,culture:82,economy:45,governance:95,future:55,life:35},
  'shuidonggou':{history:95,culture:78,economy:86,governance:60,future:48,life:55},
  'yellow-river-canyon':{history:88,culture:80,economy:86,governance:82,future:75,life:78},
  'ningxia-museum':{history:95,culture:90,economy:55,governance:70,future:60,life:50},
  'lanshan-park':{history:45,culture:82,economy:85,governance:50,future:52,life:98},
  'tengger-desert':{history:30,culture:50,economy:40,governance:78,future:98,life:68},
  '66-highway':{history:28,culture:52,economy:76,governance:64,future:92,life:88},
  'jinsha-island':{history:42,culture:60,economy:48,governance:68,future:86,life:76},
  'tiange-lake':{history:50,culture:64,economy:45,governance:76,future:96,life:72},
  'xige-winery':{history:25,culture:62,economy:95,governance:50,future:86,life:92},
  'dayangwan':{history:30,culture:65,economy:75,governance:60,future:80,life:95},
  'european-street':{history:35,culture:78,economy:82,governance:45,future:78,life:98},
  'zhuxi-ancient-town':{history:70,culture:85,economy:78,governance:55,future:60,life:95},
  'huanghai-forest':{history:25,culture:55,economy:52,governance:60,future:92,life:86},
  'xinlongli':{history:30,culture:78,economy:92,governance:45,future:86,life:96},
  'zhulin-hotel':{history:65,culture:88,economy:80,governance:42,future:48,life:94},
  'nongmin-street':{history:55,culture:82,economy:82,governance:35,future:35,life:98},
  'xixi-tianxianyuan':{history:68,culture:86,economy:72,governance:50,future:62,life:92},
  'chuanchang-eye':{history:62,culture:78,economy:82,governance:65,future:88,life:93},
  'anfeng-ancient-town':{history:85,culture:82,economy:62,governance:55,future:42,life:84},
  'green-lowcarbon-park':{history:35,culture:70,economy:95,governance:90,future:98,life:65},
  'digital-vision-base':{history:30,culture:78,economy:95,governance:82,future:92,life:78},
  'yancheng-digital-park':{history:30,culture:66,economy:96,governance:85,future:94,life:60},
  'yancheng-eco-tech-city':{history:40,culture:68,economy:96,governance:90,future:95,life:55},
  'low-altitude-center':{history:30,culture:66,economy:94,governance:90,future:98,life:62},
  'tongwei-solar-yancheng':{history:25,culture:60,economy:98,governance:86,future:98,life:48},
  'yueda-kia-factory':{history:35,culture:62,economy:98,governance:88,future:96,life:42},
  'yancheng-science-museum':{history:40,culture:74,economy:70,governance:72,future:92,life:78},
  'hand-grabbed-lamb':{history:72,culture:86,economy:76,governance:28,future:42,life:96},
  'lamb-noodles':{history:66,culture:80,economy:74,governance:25,future:38,life:98},
  'eight-treasure-tea':{history:72,culture:86,economy:70,governance:25,future:35,life:95},
  'yinchuan-spicy-paste':{history:76,culture:82,economy:76,governance:25,future:35,life:90},
  'wu-zhong-noodles':{history:52,culture:75,economy:70,governance:25,future:35,life:96},
  'zhongwei-haozimian':{history:64,culture:70,economy:90,governance:45,future:56,life:86},
  'dawukou-tofu':{history:52,culture:75,economy:86,governance:44,future:50,life:96},
  'wuyou-tangmahua':{history:58,culture:80,economy:72,governance:30,future:35,life:95},
  'wuyou-zuiluo':{history:72,culture:84,economy:74,governance:30,future:38,life:93},
  'longgang-guotie':{history:58,culture:78,economy:68,governance:30,future:34,life:96},
  'shrimp-huntun':{history:58,culture:78,economy:68,governance:30,future:34,life:96},
  'meihuagao':{history:55,culture:80,economy:66,governance:28,future:32,life:96}
}

// 未来产业/现代产业的“新点位池”：选「城市与产业」「未来与生态」时，
// 代码用这个池子检查行程有没有真的排进现代产业点位，避免只排老景点。
const MODERN_INDUSTRY_IDS=['green-lowcarbon-park','digital-vision-base','yancheng-digital-park','yancheng-eco-tech-city','low-altitude-center','tongwei-solar-yancheng','yueda-kia-factory','yancheng-science-museum']

const LENS_PLAN_GUIDES={
  balanced:{focus:'历史、文化、产业、生态与美食都各看一面，优先把海盐馆/湿地/现代文旅/本地味道串成一条有节奏的线',defaultText:'历史、文化、产业、生态和美食都想看看',keywords:['海盐','湿地','现代文旅','本地美食'],preferIds:['xixia-tombs','helan-mountain','shahu','dayangwan','european-street','shuidonggou','lamb-noodles']},
  history:{focus:'海盐文化、串场河、铁军记忆、古盐运河与古镇街巷，把盐城的历史来历讲深讲透',defaultText:'重点看历史人文：海盐文化、串场河、新四军纪念馆和古镇街巷',keywords:['海盐文化','串场河','铁军记忆','古镇'],preferIds:['xixia-tombs','ningxia-museum','zhenbeibao','shuidonggou','yellow-river-canyon','anfeng-ancient-town','zhuxi-ancient-town']},
  city:{focus:'盐城今天怎么运转：环保科技城、大数据产业园、数字视听基地、光伏/汽车智能工厂、城市夜经济；优先安排现代产业与城市更新点位',defaultText:'想看城市与产业：环保科技城、大数据产业园、数字视听基地、智能工厂和城市夜经济',keywords:['环保科技','大数据','数字视听','智能工厂','城市更新'],preferIds:['yancheng-eco-tech-city','yancheng-digital-park','digital-vision-base','tongwei-solar-yancheng','yueda-kia-factory','xinlongli','european-street']},
  future:{focus:'盐城的未来与生态：绿色低碳科创园、低空经济、光伏智能工厂、数字经济，以及黄海湿地保护与零碳城市；优先排现代科技+生态治理点位',defaultText:'想看未来与生态：绿色低碳科创园、低空经济、光伏智能工厂和湿地生态保护',keywords:['绿色低碳','低空经济','光伏','数字经济','湿地保护'],preferIds:['green-lowcarbon-park','low-altitude-center','tongwei-solar-yancheng','yancheng-digital-park','digital-vision-base','shapotou','helan-mountain']},
  life:{focus:'盐城的烟火与拍照：本地早餐、湖鲜、夜市、花海、古镇和出片机位，优先好逛好吃好拍的组合',defaultText:'想体验烟火与拍照：本地早餐、湖鲜、夜市、花海和出片机位',keywords:['早餐','湖鲜','夜市','花海','拍照'],preferIds:['nongmin-street','zhuxi-ancient-town','european-street','dayangwan','lanshan-park','zhulin-hotel','xige-winery']}
}

let memoryPreset='balanced'

function presetMap(){return PRESETS.reduce((map,item)=>{map[item.id]=item;return map},{})}
function getPreset(id){return presetMap()[id]||presetMap().balanced}
function normalizeWeights(weights){
  const safe={}
  DIMENSIONS.forEach(dim=>{safe[dim.id]=Math.max(0,Number(weights&&weights[dim.id])||0)})
  const total=DIMENSIONS.reduce((sum,dim)=>sum+safe[dim.id],0)||1
  const raw=DIMENSIONS.map(dim=>({id:dim.id,value:safe[dim.id]/total*100}))
  const values=raw.map(item=>Math.floor(item.value))
  let remainder=100-values.reduce((sum,value)=>sum+value,0)
  raw.map((item,index)=>({index,frac:item.value-Math.floor(item.value)})).sort((a,b)=>b.frac-a.frac).forEach(item=>{if(remainder>0){values[item.index]+=1;remainder-=1}})
  const result={}
  DIMENSIONS.forEach((dim,index)=>{result[dim.id]=values[index]})
  return result
}
function combineWeights(userWeights,placeWeights){
  const raw={}
  DIMENSIONS.forEach(dim=>{raw[dim.id]=(Number(userWeights&&userWeights[dim.id])||50)*0.55+(Number(placeWeights&&placeWeights[dim.id])||50)*0.45})
  return normalizeWeights(raw)
}
function load(){
  let presetId=memoryPreset
  try{
    if(typeof wx!=='undefined'&&typeof wx.getStorageSync==='function'){
      const stored=wx.getStorageSync(STORAGE_KEY)
      if(stored&&presetMap()[stored])presetId=stored
    }
  }catch(error){}
  const preset=getPreset(presetId)
  return {presetId:preset.id,presetLabel:preset.label,userWeights:normalizeWeights(preset.weights)}
}
function savePreset(presetId){
  const preset=getPreset(presetId)
  memoryPreset=preset.id
  try{if(typeof wx!=='undefined'&&typeof wx.setStorageSync==='function')wx.setStorageSync(STORAGE_KEY,preset.id)}catch(error){}
  return load()
}
function matchPlace(question){
  const text=String(question||'')
  try{
    const catalog=require('../knowledge/index')
    const all=[].concat(catalog.attractions||[],catalog.foods||[])
    const hit=all.find(item=>{
      const names=item&&item.name?Object.values(item.name).filter(Boolean):[]
      return names.some(name=>String(name).length>=2&&text.includes(String(name)))
    })
    if(hit)return hit
  }catch(error){}
  return null
}
function weightTags(weights){
  const safe=normalizeWeights(weights)
  return DIMENSIONS.map(dim=>({id:dim.id,label:dim.label,percent:safe[dim.id]}))
}
function presetViews(activeId){
  const active=getPreset(activeId).id
  return PRESETS.map(item=>({id:item.id,mark:item.mark,label:item.label,desc:item.desc,active:item.id===active,weights:normalizeWeights(item.weights)}))
}
function promptBlock(info){
  const weights=info.combinedWeights
  const tags=DIMENSIONS.map(dim=>`${dim.label}${weights[dim.id]}%`).join('、')
  const sorted=DIMENSIONS.slice().sort((a,b)=>weights[b.id]-weights[a.id])
  let high=DIMENSIONS.filter(dim=>weights[dim.id]>=20).map(dim=>dim.label)
  if(!high.length)high=sorted.slice(0,2).map(dim=>dim.label)
  const low=DIMENSIONS.filter(dim=>weights[dim.id]<10).map(dim=>dim.label)
  const placeLine=info.placeName?`当前讲解对象：${info.placeName}（地点底色与你的偏好已合并）。`:'当前是盐城城市/旅行话题。'
  return `【城市观察视角与权重】旅客选择「${info.presetLabel}」。${placeLine}六维关注权重：${tags}。`+
    `请按权重取舍，不要机械分六段报菜名式作答：${high.length?`${high.join('、')}权重最高，必须讲深，给出具体画面、人物或地方因果与例子`:'把权重最高的维度讲深'}；其余维度自然穿插、两三句带过${low.length?`，${low.join('、')}一笔带过即可`:''}。`+
    `尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。`
}
function planPromptBlock(presetId){
  const preset=getPreset(presetId)
  const guide=LENS_PLAN_GUIDES[preset.id]||LENS_PLAN_GUIDES.balanced
  const ranked=rankPresetPlaces(preset.id,10)
  const rankedText=ranked.map((item,index)=>`${index+1}.${item.name}`).join('、')
  return `【行程视角｜${preset.label}】本轮必须按旅客选择的「${preset.label}」来选点、排顺序和写推荐理由。主线：${guide.focus}。`+
    `优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：${rankedText}。`+
    `不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。`+
    `已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。`+
    `每一天的 theme 和 attraction 的 reason 要能看出「${preset.label}」的观察角度；不编造开放时间、预约、票价或实时信息。`
}
function rankPresetPlaces(presetId,limit=10){
  const preset=getPreset(presetId)
  let catalog={attractions:[],foods:[]}
  try{catalog=require('../knowledge/index')}catch(error){}
  const all=[].concat(catalog.attractions||[],catalog.foods||[])
  const rows=all.map(item=>{
    const place=PLACE_WEIGHTS[item.id]||{history:50,culture:50,economy:50,governance:50,future:50,life:50}
    const score=DIMENSIONS.reduce((sum,dim)=>sum+(Number(preset.weights[dim.id])||0)*(Number(place[dim.id])||50),0)
    const isFood=/food/.test(String(item.category||''))||(catalog.foods||[]).some(f=>f.id===item.id)
    return {id:item.id,name:item.name&&item.name['zh-CN']||item.id,score:score+(isFood?0:0),isFood}
  }).sort((a,b)=>b.score-a.score)
  const attractions=rows.filter(row=>!row.isFood)
  const preferred=(LENS_PLAN_GUIDES[preset.id]||LENS_PLAN_GUIDES.balanced).preferIds||[]
  const ordered=[]
  preferred.forEach(id=>{const row=rows.find(x=>x.id===id);if(row&&!ordered.includes(row))ordered.push(row)})
  attractions.forEach(row=>{if(!ordered.includes(row))ordered.push(row)})
  return ordered.slice(0,limit)
}
function defaultPrompt(presetId,days='2天'){
  const preset=getPreset(presetId)
  const guide=LENS_PLAN_GUIDES[preset.id]||LENS_PLAN_GUIDES.balanced
  const safeDays=String(days||'2天').trim()||'2天'
  return `第一次来盐城，${safeDays}时间，从盐城市区开始，${guide.defaultText}，节奏适中`
}
function allDefaultPrompts(days='2天'){
  return PRESETS.map(item=>defaultPrompt(item.id,days))
}
function planContext(presetId){
  const preset=getPreset(presetId)
  const guide=LENS_PLAN_GUIDES[preset.id]||LENS_PLAN_GUIDES.balanced
  return {
    presetId:preset.id,
    presetLabel:preset.label,
    focus:guide.focus,
    keywords:guide.keywords||[],
    preferIds:guide.preferIds||[],
    rankedPlaces:rankPresetPlaces(preset.id,10),
    priorityIds:rankPresetPlaces(preset.id,10).map(item=>item.id),
    prompt:planPromptBlock(preset.id)
  }
}
function resolve(options={}){
  const loaded=load()
  const preset=getPreset(options.presetId||loaded.presetId)
  const place=options.itemId?{id:options.itemId,name:options.placeName||''}:matchPlace(options.question||'')
  const placeId=place&&place.id||''
  let placeName=options.placeName||''
  if(!placeName&&placeId){
    try{
      const catalog=require('../knowledge/index')
      const item=(catalog.attractions||[]).concat(catalog.foods||[]).find(x=>x.id===placeId)
      if(item&&item.name)placeName=item.name['zh-CN']||String(Object.values(item.name)[0]||placeId)
    }catch(error){}
  }
  if(!placeName&&place&&place.name&&typeof place.name==='object'){
    placeName=String(Object.values(place.name).filter(Boolean)[0]||placeId)
  }
  if(!placeName)placeName=placeId||''
  const userWeights=normalizeWeights(preset.weights)
  const placeWeights=normalizeWeights(placeId&&PLACE_WEIGHTS[placeId]?PLACE_WEIGHTS[placeId]:{history:50,culture:50,economy:50,governance:50,future:50,life:50})
  const combinedWeights=combineWeights(userWeights,placeWeights)
  const info={presetId:preset.id,presetLabel:preset.label,placeId,placeName,userWeights,placeWeights,combinedWeights}
  info.weights=weightTags(combinedWeights)
  info.prompt=promptBlock(info)
  return info
}
function promptFor(options={}){return resolve(options).prompt}

module.exports={STORAGE_KEY,DIMENSIONS,PRESETS,MODERN_INDUSTRY_IDS,LENS_PLAN_GUIDES,PLACE_WEIGHTS,getPreset,normalizeWeights,combineWeights,load,savePreset,resolve,promptFor,promptBlock,weightTags,presetViews,planPromptBlock,rankPresetPlaces,defaultPrompt,allDefaultPrompts,planContext}