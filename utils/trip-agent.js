const {attractions, foods, agents} = require('../knowledge/index')
const {parseTouristEntities}=require('./tourist-entity-parser')

const SAFETY_NOTE = {
  'zh-CN':'票价、开放时间、预约、天气与交通班次可能变化，请以景区和相关部门官方最新公告为准。',
  'en-US':'Ticket prices, opening hours, reservations, weather and transport schedules may change. Check the latest official notices.',
  ar:'قد تتغير الأسعار ومواعيد الزيارة والحجوزات والطقس ومواعيد النقل. يُرجى مراجعة أحدث الإعلانات الرسمية.'
}

const COPY = {
  'zh-CN':{summary:'已根据你的时间、同行人和偏好组合路线',history:'优先安排历史文化体验',nature:'优先安排自然生态体验',food:'已把地方风味放进用餐时段',easy:'减少点位并预留休息时间',reason:'与本次偏好匹配，且按区域组合以减少折返。',meal:'用一顿地方味道补充旅途记忆。',break:'在市区休息、补水，并为下一段行程留出弹性。',day:'第',daySuffix:'天'},
  'en-US':{summary:'A route matched to your time, companions and interests',history:'History and culture are prioritized',nature:'Nature and ecology are prioritized',food:'Local food is included at meal times',easy:'Fewer stops and more rest time',reason:'Matched to your interests and grouped by area to reduce backtracking.',meal:'Add a memorable local flavor to the journey.',break:'Rest and hydrate in the city, leaving flexibility for the next stop.',day:'Day ',daySuffix:''},
  ar:{summary:'مسار يناسب وقتك ورفاقك واهتماماتك',history:'تجارب التاريخ والثقافة لها الأولوية',nature:'تجارب الطبيعة والبيئة لها الأولوية',food:'أُدرجت الأطعمة المحلية ضمن أوقات الوجبات',easy:'محطات أقل ووقت أطول للراحة',reason:'يناسب اهتماماتك ويرتب الأماكن حسب المنطقة لتقليل التنقل ذهاباً وإياباً.',meal:'أضف نكهة محلية مميزة إلى رحلتك.',break:'استرح واشرب الماء في المدينة، واترك وقتاً مرناً للمرحلة التالية.',day:'اليوم ',daySuffix:''}
}

function normalizeLocale(locale){return ['zh-CN','en-US','ar'].includes(locale)?locale:'zh-CN'}
function localizedName(item,locale){return item.name[locale]||item.name['zh-CN']}
function localizedDuration(value,locale){
  if(locale==='zh-CN')return value
  if(locale==='ar'){
    const hours=/2\.5-3/.test(value)?'٢٫٥–٣':/2-3/.test(value)?'٢–٣':/1-1\.5/.test(value)?'١–١٫٥':null
    if(hours)return `${hours} ساعات`
    if(/大半天/.test(value))return 'معظم اليوم'
    if(/半天/.test(value))return 'نصف يوم'
    if(/1-1\.5小时/.test(value))return 'ساعة إلى ساعة ونصف'
    return 'وقت مرن'
  }
  const hours=/2\.5-3/.test(value)?'2.5–3':/2-3/.test(value)?'2–3':/1-1\.5/.test(value)?'1–1.5':null
  if(hours)return `${hours} hours`
  if(/大半天/.test(value))return 'most of the day'
  if(/半天/.test(value))return 'half a day'
  return 'flexible time'
}
function localizedCity(city,locale){
  if(locale==='zh-CN')return city
  const en={盐城市区:'Yancheng',东台:'Dongtai',建湖:'Jianhu',大丰:'Dafeng',响水:'Xiangshui',阜宁:'Funing',射阳:'Sheyang',盐城:'Yancheng'}
  const ar={盐城市区:'يانتشنغ',东台:'دونغتاي',建湖:'جيانخو',大丰:'دافنغ',响水:'شيشانغ',阜宁:'فونينغ',射阳:'شيه يانغ',盐城:'يانتشنغ'}
  return (locale==='ar'?ar:en)[city]||city
}

const ATTRACTION_ALIASES={
  'lanshan-park':['盐镇水街夜游','水街夜游','盐镇水街'],
  zhenbeibao:['新四军纪念馆','红色纪念馆','新四军军部'],
  'helan-rock-painting':['盐镇水街'],
  'xixia-tombs':['中国海盐博物馆','海盐博物馆','海盐文化','海盐历史'],
  'ningxia-museum':['盐城市博物馆','盐城博物馆'],
  shuidonggou:['草堰古盐运集散地','草堰'],
  'helan-mountain':['丹顶鹤湿地','丹顶鹤保护区','丹顶鹤'],
  shapotou:['条子泥','条子泥湿地'],
  'tengger-desert':['黄海湿地'],
  '66-highway':['黄海一号公路','一号公路'],
  'jinsha-island':['九龙口湿地','九龙口'],
  'tiange-lake':['大丰麋鹿国家级自然保护区','麋鹿保护区','中华麋鹿园','麋鹿'],
  shahu:['大纵湖'],
  'yellow-river-canyon':['串场河','盐城串场河'],
  'xige-winery':['大丰荷兰花海','荷兰花海'],
  'green-lowcarbon-park':['绿色低碳科创园','低碳科创园','盐城绿色低碳科创园','绿色低碳园区'],
  'digital-vision-base':['数字视听产业基地','盐城数谷','数字视听基地'],
  'yancheng-digital-park':['盐城大数据产业园','大数据产业园','数梦小镇'],
  'yancheng-eco-tech-city':['盐城环保科技城','环保科技城','环科城'],
  'low-altitude-center':['低空飞行服务中心','盐城低空飞行服务中心','低空经济产业园'],
  'tongwei-solar-yancheng':['通威太阳能','通威盐城基地','通威智慧工厂'],
  'yueda-kia-factory':['悦达起亚','悦达起亚工厂','起亚智能工厂'],
  'yancheng-science-museum':['盐城市科技馆','盐城科技馆','科技馆']
}
const FOOD_ALIASES={
  'hand-grabbed-lamb':['盐城八大碗','八大碗'],
  'lamb-noodles':['东台鱼汤面','鱼汤面'],
  'eight-treasure-tea':['建湖藕粉圆','藕粉圆'],
  'yinchuan-spicy-paste':['阜宁大糕','阜宁糕'],
  'wu-zhong-noodles':['盐城鸡蛋饼','鸡蛋饼'],
  'zhongwei-haozimian':['射阳大米','射阳米'],
  'dawukou-tofu':['大纵湖螃蟹','大纵湖大闸蟹','螃蟹']
}

function requestedAttractions(text=''){
  const value=String(text||'')
  const hits=[]
  attractions.forEach(item=>{
    if(item.id==='helan-rock-painting')return
    const name=String(item.name&&item.name['zh-CN']||'')
    const exactIndex=name?value.indexOf(name):-1
    const aliasIndexes=(ATTRACTION_ALIASES[item.id]||[]).map(alias=>value.indexOf(alias)).filter(index=>index>=0)
    const index=[exactIndex].concat(aliasIndexes).filter(index=>index>=0).sort((a,b)=>a-b)[0]
    if(index!==undefined)hits.push({id:item.id,index})
  })
  return hits.sort((a,b)=>a.index-b.index).map(hit=>hit.id)
}

function resolveStopId(text=''){
  return requestedAttractions(text)[0]||null
}

// “去过/玩过/到过”是硬约束，不是给模型参考的偏好。只有在用户明确
// 再次要求重游时才允许重新加入；默认路线永远排除这些地点。
function visitedAttractions(text=''){
  const value=String(text||'')
  const visited=[]
  attractions.forEach(item=>{
    const names=[String(item.name&&item.name['zh-CN']||'')].concat(ATTRACTION_ALIASES[item.id]||[])
    if(names.some(name=>name&&new RegExp(`(?:去过|玩过|到过|逛过|已经去过)[^，。！？；\\n]{0,24}${name}|${name}[^，。！？；\\n]{0,12}(?:去过|玩过|到过|逛过)`).test(value)))visited.push(item.id)
  })
  return [...new Set(visited)]
}

// “不去/删掉/换成…”里被否定的景点是硬排除项，不能被 requestedAttractions 当成想去的点。
function negatedAttractions(text=''){
  const value=String(text||'')
  const hit=[]
  attractions.forEach(item=>{
    if(item.id==='helan-rock-painting')return
    const names=[String(item.name&&item.name['zh-CN']||'')].concat(ATTRACTION_ALIASES[item.id]||[]).filter(Boolean)
    const matched=names.some(name=>{
      let from=0
      while(true){
        const index=value.indexOf(name,from)
        if(index<0)return false
        const prefix=value.slice(Math.max(0,index-12),index)
        const suffix=value.slice(index+name.length,index+name.length+10)
        if(/(?:不去|不要|不想去|别去|不安排|不去看|不想看|不用去|删掉|删除|去掉|取消|移除|跳过|绕开|别再)[^，。！？；、\n]{0,6}$/.test(prefix))return true
        if(/^(?:不去了|不去|不去掉|删掉|删除|去掉|取消|不安排|跳过)/.test(suffix))return true
        if(/^(?:换成|改成|改为|换为|替换成|替换为)/.test(suffix)&&/(?:把|将)[^，。！？；、\n]{0,10}$/.test(prefix))return true
        from=index+name.length
      }
    })
    if(matched)hit.push(item.id)
  })
  return [...new Set(hit)]
}

function requestedFoods(text=''){
  const value=String(text||'')
  const hits=[]
  foods.forEach(item=>{
    const name=String(item.name&&item.name['zh-CN']||'')
    const exactIndex=name?value.indexOf(name):-1
    const aliasIndexes=(FOOD_ALIASES[item.id]||[]).map(alias=>value.indexOf(alias)).filter(index=>index>=0)
    const index=[exactIndex].concat(aliasIndexes).filter(index=>index>=0).sort((a,b)=>a-b)[0]
    if(index!==undefined)hits.push({id:item.id,index})
  })
  return hits.sort((a,b)=>a.index-b.index).map(hit=>hit.id)
}

function requestedTimeSlots(text='',requestedStops=[]){
  const value=String(text||'')
  const markers=[
    {slot:'morning',words:['早上','上午','清晨']},
    {slot:'daytime',words:['白天','中午']},
    {slot:'afternoon',words:['下午']},
    {slot:'evening',words:['傍晚','晚上','夜里','夜晚']}
  ]
  const slots={}
  const aliases=ATTRACTION_ALIASES
  requestedStops.forEach(id=>{
    const targetIndex=(aliases[id]||[]).map(term=>value.indexOf(term)).filter(index=>index>=0).sort((a,b)=>a-b)[0]
    if(targetIndex===undefined||targetIndex<0)return
    const nearby=markers.find(marker=>marker.words.some(word=>{
      const timeIndex=value.indexOf(word)
      return timeIndex>=0&&Math.abs(timeIndex-targetIndex)<=12
    }))
    if(nearby)slots[id]=nearby.slot
  })
  // For a single named destination, “下午去那里” has an unambiguous target.
  if(requestedStops.length===1&&!slots[requestedStops[0]]){
    const global=markers.find(marker=>marker.words.some(word=>value.includes(word)))
    if(global)slots[requestedStops[0]]=global.slot
  }
  return slots
}

function parseConstraints(text='', locale='zh-CN'){
  const value=String(text).trim()
  // “第一天/第二天”是已有行程的序数日，不是本次出行的天数；先剔除再判断时长，
  // 否则“第一天太赶了”会被误读成“只玩 1 天”，把调整后的整条行程压成一天。
  const dayScan=value.replace(/第[一二三四五六七八九十\d]+天(?:上午|下午|晚上|中午|早上)?/g,'')
  const dayMatch=dayScan.match(/(\d+)\s*(天|日|day|days|يوم)/i)
  const budgetMatch=value.match(/(?:预算|budget|ميزانية)[^\d]{0,6}(\d+)/i) || value.match(/(\d+)\s*元/)
  const peopleMatch=value.match(/(\d+)\s*(人|位|people|persons)/i)
  const chinesePeopleMatch=value.match(/([一二两三四五六七八九十])\s*(?:个人|位|人)/)
  const chinesePeopleMap={一:1,两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10}
  const toCount=token=>/^\d+$/.test(String(token||''))?Number(token):chinesePeopleMap[token]||null
  const familyMatch=value.match(/一家\s*([一二两三四五六七八九十\d]+)\s*口/)
  const groupMatch=value.match(/(?:我们|咱们|一行|同行)?\s*([一二两三四五六七八九十\d]+)\s*(?:个|名)?\s*(?:人|大学生|学生|初中生|高中生|小学生|同学|游客)/)
  const ageMatch=value.match(/(\d+)\s*(岁|year|years|سنة)/i)
  const chineseDays=/一周|一星期/.test(dayScan)?7:/周末/.test(dayScan)?2:/五天|五日/.test(dayScan)?5:/四天|四日/.test(dayScan)?4:/三天|三日/.test(dayScan)?3:/两天|二日|两日|两夜/.test(dayScan)?2:/一天|一日游|一日|当天来回/.test(dayScan)?1:null
  const wordDays=/\b(five|four|three|two|one)\s+days?\b/i.exec(dayScan)
  const wordDayMap={one:1,two:2,three:3,four:4,five:5}
  const arabicDays=/(خمسة|أربعة|ثلاثة|يومان|يومين|يوم واحد)/.exec(dayScan)
  const arabicDayMap={'خمسة':5,'أربعة':4,'ثلاثة':3,'يومان':2,'يومين':2,'يوم واحد':1}
  const parsedEntities=parseTouristEntities(value)
  const excludedStops=[...new Set(visitedAttractions(value).concat(negatedAttractions(value)))]
  const stops=[...new Set(requestedAttractions(value).concat(parsedEntities.destinationIds||[]))].filter(id=>!excludedStops.includes(id))
  // “丹顶鹤、麋鹿、条子泥怎么取舍 / 三个里挑两个 / 只选一个”是在让 AI 做减法：
  // 这些名字是候选，不是必须全部排进行程的硬约束；否则云端模型按车程取舍后会被本地校验误拒。
  const tradeoff=/取舍|怎么选|选哪|挑[一二两三四]?[个项条]|选[一二两三四]?[个项条]|里选|里面选|二选一|三选一|四选一|只选一个|不想一天赶|别都去|choose between|trade-?off/i.test(value)
  const tradeoffCandidates=tradeoff?stops.slice():[]
  const hardStops=tradeoff?[]:stops
  // Never invent a duration.  A missing day count must be clarified by the
  // conversation layer instead of silently becoming a two-day itinerary.
  let days=dayMatch?Math.min(Math.max(Number(dayMatch[1]),1),7):(chineseDays||wordDays&&wordDayMap[wordDays[1].toLowerCase()]||arabicDays&&arabicDayMap[arabicDays[1]]||null)
  const halfDay=/半天|半日|half\s*day/i.test(value)
  if(halfDay)days=1
  // 只点名一个景区且没有说几天时，默认围绕该景区完成一日体验，
  // 不再擅自拼接第二座跨城景区。
  const adjustmentContext=/第[一二三四五六七八九十\d]+天|换成|改成|改为|调整|删掉|去掉|少排/.test(value)
  if(!dayMatch&&!chineseDays&&!wordDays&&!arabicDays&&hardStops.length===1&&!adjustmentContext)days=1
  const cityMentions=[
    {city:'盐城市区',words:['盐城市区','串场河','盐镇水街','中国海盐博物馆','新四军纪念馆','盐城市博物馆','大纵湖']},
    {city:'东台',words:['东台','条子泥','黄海湿地']},
    {city:'建湖',words:['建湖','九龙口']},
    {city:'大丰',words:['大丰','麋鹿','荷兰花海','草堰','黄海一号公路']},
    {city:'响水',words:['响水']},
    {city:'阜宁',words:['阜宁']},
    {city:'射阳',words:['射阳','丹顶鹤']}
  ].map(item=>({city:item.city,index:Math.min(...item.words.map(word=>{const index=value.toLowerCase().indexOf(word.toLowerCase());return index<0?Number.POSITIVE_INFINITY:index}))})).sort((a,b)=>a.index-b.index)
  const cityExplicit=Number.isFinite(cityMentions[0].index)
  // A regional request without an evidence-backed base city stays regional;
  // the conversation layer asks for the departure city when that blocks a
  // short itinerary. Never silently turn Yancheng into Yancheng.
  let city=cityExplicit?cityMentions[0].city:null
  // A named, verified attraction is sufficient to establish a base city when
  // every requested stop belongs to the same city. This avoids asking users
  // where to start after they already named an unambiguous local destination.
  if(!city&&stops.length){
    const requestedCities=[...new Set(stops.map(id=>attractions.find(item=>item.id===id)).filter(Boolean).map(item=>item.city))]
    if(requestedCities.length===1)city=requestedCities[0]
  }
  // 仅仅提到“去过东台景点”不能把用户继续锁在东台；否则会把已去地点
  // 再次排进路线。没有新的明确目的地时，回到盐城市区作为多区域候选起点。
  if(excludedStops.length&&!stops.length)city=null
  // 取舍题通常横跨射阳/大丰/东台几个方向，以盐城站所在市区为出发基地更合理，避免默认偏到第一个被提到的县区。
  if(tradeoff&&stops.length){const candidateCities=[...new Set(stops.map(id=>attractions.find(item=>item.id===id)).filter(Boolean).map(item=>item.city))];if(candidateCities.length>1)city='盐城市区'}
  const explicitPeople=familyMatch?toCount(familyMatch[1]):(peopleMatch?Number(peopleMatch[1]):(groupMatch?toCount(groupMatch[1]):(chinesePeopleMatch?chinesePeopleMap[chinesePeopleMatch[1]]:null)))
  const hasParents=/父母|爸妈|双亲|我还有父母|和父母|带父母|跟父母|"parents"/i.test(value)
  const hasChildren=/孩子|儿童|小朋友|带娃|亲子|"children"/i.test(value)
  const hasPartner=/我和对象|跟我对象|情侣|两个人|二人|couple/i.test(value)
  const hasFriends=/朋友(?:同行|一起|来)|和朋友|跟朋友|朋友一起来|friends/i.test(value)
  // 显式人数优先；没有数字时按自然语言关系推断“用户本人”也在同行者中。
  // “我和/带父母”=本人+父母两人，“我和父母带孩子”再加一人。
  const inferredPeople=hasParents?(hasChildren?4:3):hasPartner||hasFriends||hasChildren?2:1
  const peopleCount=explicitPeople||inferredPeople
  return {
    raw:value,locale:normalizeLocale(locale),days,halfDay,city,cityExplicit,
    // 同行关系是硬事实：朋友/对象/家人同行至少 2 人，不能被模型默认成 1 人。
    people:peopleCount,
    peopleCount,
    companions:parsedEntities.companions||[],
    age:ageMatch?Number(ageMatch[1]):null,
    budget:budgetMatch?Number(budgetMatch[1]):null,
    withChildren:/孩子|小孩|儿童|小朋友|亲子|带娃|child|kid|"children"/i.test(value),
    withElderly:/父母|老人|老年人|长辈|年长|银发|elder|senior|"parents"/i.test(value),
    student:/学生|初中生|高中生|小学生|大学生|研学|student|طالب/i.test(value),
    interests:{history:/历史|文化|海盐|海盐文化|history|culture|heritage/i.test(value),nature:/自然|生态|山|湿地|滩涂|丹顶鹤|麋鹿|串场河|nature|eco|mountain|desert/i.test(value),food:/美食|吃|河鲜|food|cuisine|eat/i.test(value),photo:/摄影|拍照|photo|photography/i.test(value)},
    // 细分盐城体验；这些字段只来自用户原话，模型不得自行补全。
    experiences:parsedEntities.experiences||[],
    experienceLabels:parsedEntities.experienceLabels||[],
    explicitInterest:Boolean(parsedEntities.explicitInterest),
    intentSignals:parsedEntities.intentSignals||{},
    pace:/紧凑|多安排景点|多打卡|尽可能多|high/i.test(value)?'high':/少走|轻松|慢|不想走|不想太累|太累|easy|slow|less walking|not too tiring|low_walking|مريح|قليل المشي/i.test(value)?'relaxed':'balanced',
    romantic:/浪漫|约会|对象|情侣|纪念日|romantic|date|couple/i.test(value),
    transport:/不自驾|不开车|无车|没有车|没车|no car|without (a |my )?car|not driving|do not drive|don.t drive/i.test(value)||/公交|地铁|公共交通|高铁|火车|动车|大巴|bus|transit|train|حافلة/i.test(value)?'public':/自驾|开车|drive|car|سيارة/i.test(value)?'car':'flexible',
    // These are non-negotiable visitor choices, not model suggestions. Keep
    // them through Cloud intent extraction so the local itinerary and image
    // cards can use only known attractions.
    requestedStops:hardStops,
    tradeoff:Boolean(tradeoff),
    tradeoffCandidates,
    excludedStops,
    requestedFoods:requestedFoods(value)
    ,requestedTimeSlots:requestedTimeSlots(value,hardStops)
  }
}

function chooseRoute(c, adjustment=''){
  const easy=c.pace==='relaxed'||c.withElderly||/少走|老人|老年人|降低|less|easy/i.test(adjustment)
  const child=c.withChildren||/亲子|孩子|child|family/i.test(adjustment)
  let defaults=[]
  if(c.cityLensPreset==='future')defaults=['green-lowcarbon-park','low-altitude-center','tongwei-solar-yancheng','yancheng-digital-park','digital-vision-base','shapotou','helan-mountain']
  else if(c.cityLensPreset==='city')defaults=['yancheng-eco-tech-city','yancheng-digital-park','digital-vision-base','tongwei-solar-yancheng','yueda-kia-factory','xinlongli','european-street']
  else if(c.cityLensPreset==='history')defaults=['xixia-tombs','ningxia-museum','zhenbeibao','shuidonggou','anfeng-ancient-town','zhuxi-ancient-town']
  else if(c.cityLensPreset==='life')defaults=['nongmin-street','zhuxi-ancient-town','european-street','dayangwan','lanshan-park','zhulin-hotel']
  else if(c.experiences&&c.experiences.includes('entertainment'))defaults=c.city==='东台'?['shapotou','jinsha-island']:['shapotou','zhenbeibao','shahu']
  else if(c.experiences&&c.experiences.includes('road_trip'))defaults=['66-highway','tengger-desert','shapotou','shahu']
  else if(c.experiences&&c.experiences.includes('desert'))defaults=['shapotou','tengger-desert','jinsha-island','tiange-lake']
  else if(c.experiences&&c.experiences.includes('water_wetland'))defaults=['shahu','tiange-lake','yellow-river-canyon','jinsha-island']
  else if(c.experiences&&c.experiences.includes('sunset_night'))defaults=['lanshan-park','yellow-river-canyon','zhenbeibao','shapotou']
  else if(c.experiences&&c.experiences.includes('food_wine')&&!c.interests.history)defaults=['xige-winery','ningxia-museum','zhenbeibao','yellow-river-canyon']
  else if(c.experiences&&c.experiences.includes('photography'))defaults=['lanshan-park','shapotou','jinsha-island','helan-mountain']
  else if(c.city==='东台')defaults=c.days===1?['shapotou']:['shapotou','xixia-tombs','ningxia-museum']
  else if(c.city==='建湖')defaults=['yellow-river-canyon','ningxia-museum','xixia-tombs']
  else if(c.city==='大丰')defaults=['shahu','ningxia-museum','xixia-tombs']
  else if(easy)defaults=['ningxia-museum','xixia-tombs','zhenbeibao']
  else if(child)defaults=['ningxia-museum','zhenbeibao','shuidonggou','shahu']
  else if(c.romantic)defaults=['xixia-tombs','ningxia-museum','zhenbeibao','lanshan-park']
  else if(c.interests.nature&&!c.interests.history)defaults=['helan-mountain','shahu','yellow-river-canyon','shapotou']
  else if(c.interests.history)defaults=['xixia-tombs','ningxia-museum','zhenbeibao','shuidonggou']
  else defaults=['xixia-tombs','zhenbeibao','ningxia-museum','shuidonggou']
  // 盐镇水街 is deliberately reserved for the evening slot below. The other
  // named attractions lead the route before any generic recommendation.
  const excluded=new Set(c.excludedStops||[])
  const requested=(c.requestedStops||[]).filter(id=>!excluded.has(id))
  const candidates=requested.concat(defaults.filter(id=>!requested.includes(id)&&!excluded.has(id)))
  // 默认优先同城且有知识库证据的景点，只有天数确实需要时才跨城。
  // 用户点名的景点始终优先，不能被同城默认景点挤出天数预算。
  const cityOf=id=>{const item=attractions.find(x=>x.id===id);return item&&item.city}
  const requestedSameCity=requested.filter(id=>cityOf(id)===c.city)
  const requestedOtherCity=requested.filter(id=>cityOf(id)!==c.city)
  const coreDefaults=['ningxia-museum','xixia-tombs','zhenbeibao','yellow-river-canyon']
  const defaultPool=[...new Set(defaults.concat(coreDefaults))]
  const defaultSameCity=defaultPool.filter(id=>!requested.includes(id)&&!excluded.has(id)&&cityOf(id)===c.city)
  const defaultOtherCity=defaultPool.filter(id=>!requested.includes(id)&&!excluded.has(id)&&cityOf(id)!==c.city)
  const safe=(c.experiences&&c.experiences.length&&!c.cityExplicit)?candidates:requested.concat(defaultSameCity,defaultOtherCity)
  if(safe.length)return safe.slice(0,Math.max(c.days*2,2))
  return attractions.filter(item=>!excluded.has(item.id)).slice(0,Math.max(c.days*2,2)).map(item=>item.id)
}

function chooseFood(c, dayIndex, adjustment='', mealIndex=0){
  const used=c._usedFoodIds||(c._usedFoodIds=[])
  const requested=(c.requestedFoods||[])[dayIndex*2+(mealIndex>0?1:0)]
  const preferred=[]
  if(requested)preferred.push(requested)
  if(c.city==='东台')preferred.push('lamb-noodles','hand-grabbed-lamb')
  if(c.city==='建湖')preferred.push('eight-treasure-tea','hand-grabbed-lamb')
  if(c.city==='响水')preferred.push('hand-grabbed-lamb','wu-zhong-noodles')
  if(c.city==='阜宁')preferred.push('yinchuan-spicy-paste','hand-grabbed-lamb')
  if(c.city==='大丰')preferred.push('dawukou-tofu','lamb-noodles')
  if(c.student||c.budget&&c.budget<400||/预算降低|budget/i.test(adjustment))preferred.push('lamb-noodles')
  preferred.push('hand-grabbed-lamb','lamb-noodles','eight-treasure-tea','yinchuan-spicy-paste','wu-zhong-noodles','zhongwei-haozimian','dawukou-tofu')
  const picked=preferred.map(id=>foods.find(item=>item.id===id)).find(item=>item&&!used.includes(item.id))||foods.find(item=>!used.includes(item.id))||foods[0]
  if(picked&&!used.includes(picked.id))used.push(picked.id)
  return picked
}

function reasonFor(attraction,c,locale){
  if(locale!=='zh-CN')return COPY[locale].reason
  const name=localizedName(attraction,locale)
  if(c.experiences&&c.experiences.includes('entertainment')&&['shapotou','jinsha-island','zhenbeibao'].includes(attraction.id))return `${name}有更明确的体验项目或互动场景，回应你提出的游乐/体验需求；具体项目以现场和官方公告为准。`
  if(c.experiences&&c.experiences.includes('road_trip')&&['66-highway','tengger-desert','shapotou'].includes(attraction.id))return `${name}适合把公路、自驾和滩涂景观连成一段盐城路线；出发前核对路况、车辆和补给。`
  if(c.experiences&&c.experiences.includes('desert')&&['shapotou','tengger-desert','jinsha-island','tiange-lake'].includes(attraction.id))return `${name}对应盐城的湿地/滩涂体验，不把它替换成泛泛的城市景点；项目强度按体力现场调整。`
  if(c.experiences&&c.experiences.includes('water_wetland')&&['shahu','tiange-lake','yellow-river-canyon','jinsha-island'].includes(attraction.id))return `${name}回应你对湖泊、湿地或串场河水景的兴趣，适合放慢节奏观察水域生态。`
  if(c.experiences&&c.experiences.includes('sunset_night')&&['lanshan-park','yellow-river-canyon'].includes(attraction.id))return `${name}适合安排在傍晚，回应你想看落日/夜景的明确表达；日落时间和开放情况请以当天官方信息为准。`
  const MODERN_INDUSTRY=['green-lowcarbon-park','digital-vision-base','yancheng-digital-park','yancheng-eco-tech-city','low-altitude-center','tongwei-solar-yancheng','yueda-kia-factory','yancheng-science-museum']
  if(c.cityLensPreset==='future'&&MODERN_INDUSTRY.includes(attraction.id))return `${name}是盐城“未来与生态”的实景课堂：看绿色低碳、新能源、低空经济或数字经济怎样落到城市里；开放与预约以官方当日安排为准。`
  if(c.cityLensPreset==='city'&&MODERN_INDUSTRY.includes(attraction.id))return `${name}把盐城的产业现场摆到你面前，能看到环保科技、智能制造或数字产业怎样运转；是否需要预约以官方当日安排为准。`
  if(c.cityLensPreset==='life'&&['nongmin-street','zhuxi-ancient-town','european-street','dayangwan','lanshan-park','zhulin-hotel'].includes(attraction.id))return `${name}适合慢走、吃本地味道和拍照，把盐城的烟火气留在行程里。`
  if(c.cityLensPreset==='history'&&['xixia-tombs','ningxia-museum','zhenbeibao','shuidonggou','anfeng-ancient-town','zhuxi-ancient-town'].includes(attraction.id))return `${name}接着“历史人文”这条线，把海盐、铁军或古镇记忆讲具体。`
  if(c.experiences&&c.experiences.includes('food_wine')&&attraction.id==='xige-winery')return `${name}把盐城黄海湿地地方物产作为地方产业文化体验，不把“美食”泛化成普通餐馆推荐。`
  if((c.withElderly||c.pace==='relaxed')&&attraction.suitableFor&&attraction.suitableFor.includes('老人'))return `${name}以室内参观为主，适合父母同行；当天减少其他点位，给休息留出余量。`
  if(c.withElderly||c.pace==='relaxed')return `把${name}作为当天主体验，不赶场，游览后留出充分休息时间。`
  if(c.withChildren&&attraction.suitableFor&&attraction.suitableFor.includes('亲子'))return `${name}兼顾知识性和体验感，适合带孩子边看边聊。`
  if(c.interests.history&&['history','culture'].includes(attraction.category))return `${name}正好接住你对历史文化的兴趣，能把盐城的时间线看得更清楚。`
  if(c.interests.nature&&attraction.category==='nature')return `${name}符合自然生态偏好，也能看到盐城区别于其他目的地的地貌。`
  if(c.interests.photo)return `${name}的场景辨识度高，适合放慢脚步观察和拍摄。`
  return `${name}能代表盐城的一种独特气质，并与当天其他体验按区域组合，减少折返。`
}

function attractionItem(attraction,time,locale,c){
  const copy=COPY[locale]
  return {time,type:'attraction',id:attraction.id,knowledgeId:attraction.id,name:localizedName(attraction,locale),reason:reasonFor(attraction,c,locale)||copy.reason,duration:localizedDuration(attraction.duration,locale),tips:locale==='zh-CN'?attraction.tips:SAFETY_NOTE[locale],tags:attraction.tags,agentId:attraction.agentId,image:attraction.image,city:localizedCity(attraction.city,locale),evidence:'knowledge'}
}

function restItem(time,name,reason,locale){
  const arabic=locale==='ar'
  return {time,type:'rest',id:`rest-${time.replace(':','')}`,name:locale==='zh-CN'?name:arabic?'العشاء والعودة إلى الفندق':'Dinner and return to the hotel',reason:locale==='zh-CN'?reason:COPY[locale].break,duration:locale==='zh-CN'?'弹性安排':arabic?'وقت مرن':'flexible',tips:locale==='zh-CN'?'当天体力优先；累了就直接休息，不必为了打卡勉强加点。':SAFETY_NOTE[locale],tags:[],agentId:'camel'}
}

function transitItem(attraction,c,locale,originCity){
  const destination=attraction.city
  const crossCity=originCity&&destination&&originCity!==destination
  if(locale!=='zh-CN'){
    const arabic=locale==='ar'
    const name=arabic?(crossCity?`التنقل إلى ${localizedCity(destination,locale)}`:`التوجه إلى ${localizedName(attraction,locale)}`):(crossCity?`Transfer to ${localizedCity(destination,locale)}`:`Travel to ${localizedName(attraction,locale)}`)
    const reason=arabic?'اترك وقتاً كافياً بين المدن وتحقق من مواعيد العودة الرسمية قبل الانطلاق.':crossCity?'Leave a generous intercity buffer and confirm the latest return transport before departure.':COPY[locale].reason
    return {time:crossCity?'07:30':'08:30',type:'transit',id:`transit-${attraction.id}`,name,reason,duration:arabic?'وقت مرن':'flexible',tips:SAFETY_NOTE[locale],tags:[],agentId:'camel'}
  }
  return {time:crossCity?'07:30':'08:30',type:'transit',id:`transit-${attraction.id}`,name:crossCity?`前往${destination} · 跨城衔接`:`前往${localizedName(attraction,locale)}`,reason:crossCity?`从${originCity}转到${destination}，上午先给交通留足余量；出发前确认去程、返程和最晚班次，不把跨城时间硬塞进景点。`:phraseTransport(attraction.transport),duration:'按当天交通灵活安排',tips:'优先使用正规公共交通、旅游直通车或有资质车辆；实时班次以官方平台为准。',tags:[],agentId:'camel'}
}

function phraseTransport(value){return String(value||'提前确认往返方式，给候车和停车留出余量。').replace(/[。；]+$/,'')+'。'}

function practicalTips(c,days,locale){
  if(locale!=='zh-CN')return [SAFETY_NOTE[locale]]
  const tips=[SAFETY_NOTE[locale],'出发前分别确认去程、返程和最后可用交通，不乘坐无资质揽客车辆；消费前先看明码标价。']
  if(days.some(day=>day.items.some(item=>item.type==='transit'&&/跨城/.test(item.name))))tips.push('行程含跨城衔接，建议把交通放在景点之前确认，并为堵车、候车和休息预留弹性。')
  if(c.withElderly||c.pace==='relaxed')tips.push('父母同行以体力为准：随身带常用物品和饮水，出现不适就停止加点，优先休息。')
  if(c.withChildren)tips.push('亲子项目请现场核对年龄、身高和安全限制，不为了完成行程勉强参加。')
  if(c.interests.food)tips.push('点餐前主动说明忌口与过敏需求，确认价格和分量后再下单。')
  return tips
}

function naturalSummary(c,days,locale){
  if(locale!=='zh-CN')return null
  const raw=String(c.raw||'')
  const when=/明天/.test(raw)?'明天':/后天/.test(raw)?'后天':'这次'
  const companions=c.withElderly?'和父母':c.withChildren?'带孩子':c.people>1?'和同行伙伴':''
  const pace=c.pace==='relaxed'||c.withElderly?'轻松走':'从容玩'
  const names=[]
  days.forEach(day=>day.items.forEach(item=>{if(item.type==='attraction'&&!names.includes(item.name))names.push(item.name)}))
  const focus=names.slice(0,2).join('、')
  return `${when}${companions}在${c.city||'盐城'}${pace}${c.days}天：以${focus||'盐城代表体验'}为主，不赶点，吃饭和休息都留出余量。`
}

function dayTheme(stops,locale){
  if(locale!=='zh-CN')return ''
  const ids=new Set((stops||[]).map(item=>item&&item.id).filter(Boolean))
  if(ids.has('xixia-tombs')||ids.has('helan-rock-painting')||ids.has('lanshan-park'))return '海盐与城市水岸'
  if(ids.has('helan-mountain')||ids.has('shapotou')||ids.has('tiange-lake')||ids.has('tengger-desert'))return '向东去看湿地生灵'
  if(ids.has('zhenbeibao'))return '走进盐城红色记忆'
  if(ids.has('66-highway'))return '沿黄海一号公路追风'
  if(ids.has('shahu')||ids.has('jinsha-island'))return '湖泊芦苇慢游'
  return '盐城一日慢行'
}

function planTrip(input, options={}){
  const locale=normalizeLocale(options.locale||input.locale)
  const c=typeof input==='string'?parseConstraints(input,locale):Object.assign({},input,{locale})
  const adjustment=options.adjustment||''
  if(/重新规划|replan/i.test(adjustment)) c.interests.nature=!c.interests.nature
  if(/少走|老人|easy|less walking/i.test(adjustment))c.pace='relaxed'
  if(/亲子|孩子|child|family/i.test(adjustment))c.withChildren=true
  if(/文化|culture/i.test(adjustment))c.interests.history=true
  if(/预算降低|lower the budget/i.test(adjustment))c.budget=c.budget?Math.max(100,Math.round(c.budget*.7)):300
  let ids=chooseRoute(c,adjustment)
  if(/换一个景点|重新规划|change a stop|replan/i.test(adjustment)){
    const alternatives=c.city==='东台'?['shapotou','yellow-river-canyon']:['shuidonggou','zhenbeibao','helan-mountain','ningxia-museum']
    const replacement=alternatives.find(id=>!ids.includes(id))
    if(replacement)ids=[replacement].concat(ids.slice(1))
  }
  const stops=ids.map(id=>attractions.find(x=>x.id===id)).filter(Boolean)
  const crossCityRoute=new Set(stops.map(item=>item.city)).size>1
  const perDay=(c.pace==='relaxed'||c.withElderly||crossCityRoute)?1:2
  const days=[]
  let originCity=c.city
  for(let dayIndex=0;dayIndex<c.days;dayIndex++){
    let dayStops=stops.slice(dayIndex*perDay,(dayIndex+1)*perDay)
    if(!dayStops.length)dayStops.push((c.requestedStops||[]).length?stops[dayIndex%(stops.length||1)]:attractions.find(x=>x.id==='ningxia-museum'))
    const dayOverride=c.dayOverrides&&c.dayOverrides[dayIndex+1]
    if(dayOverride&&dayOverride.length){
      const overrideStops=dayOverride.map(id=>attractions.find(x=>x.id===id)).filter(Boolean)
      dayStops=overrideStops.concat(dayStops.filter(item=>!dayOverride.includes(item.id))).slice(0,Math.max(perDay,overrideStops.length))
    }
    const requestedLanshanSlot=c.requestedTimeSlots&&c.requestedTimeSlots['lanshan-park']
    const explicitDaytimeLanshan=dayIndex===0&&c.city==='盐城市区'&&requestedLanshanSlot&&requestedLanshanSlot!=='evening'
    if(explicitDaytimeLanshan){
      const lanshanTarget=attractions.find(item=>item.id==='lanshan-park')
      if(requestedLanshanSlot==='morning')dayStops=[lanshanTarget].concat(dayStops.filter(item=>item.id!==lanshanTarget.id)).slice(0,perDay)
      else dayStops=dayStops.filter(item=>item.id!==lanshanTarget.id).slice(0,Math.max(perDay-1,0)).concat([lanshanTarget])
    }
    const requestedSlots=c.requestedTimeSlots||{}
    const defaultEveningLanshan=(c.requestedStops||[]).includes('lanshan-park')&&!requestedSlots['lanshan-park']
    if(defaultEveningLanshan)dayStops=dayStops.filter(item=>item.id!=='lanshan-park')
    const requestedEveningLanshan=requestedSlots['lanshan-park']==='evening'
    if(requestedEveningLanshan)dayStops=dayStops.filter(item=>item.id!=='lanshan-park')
    const slotRank={morning:0,daytime:1,afternoon:2,evening:3}
    dayStops=dayStops.slice().sort((a,b)=>(slotRank[requestedSlots[a.id]]===undefined?1:slotRank[requestedSlots[a.id]])-(slotRank[requestedSlots[b.id]]===undefined?1:slotRank[requestedSlots[b.id]]))
    const explicitEveningStop=dayStops.find(item=>requestedSlots[item.id]==='evening'&&item.id!=='lanshan-park')
    if(explicitEveningStop)dayStops=dayStops.filter(item=>item.id!==explicitEveningStop.id)
    if(!dayStops.length)dayStops=[attractions.find(item=>item.id==='ningxia-museum')]
    const items=[]
    const crossDayCity=Boolean(originCity&&dayStops[0].city!==originCity)
    const lunch=chooseFood(c,dayIndex,adjustment,0)
    const dinner=chooseFood(c,dayIndex,adjustment,1)
    const foodItem=(time,mealFood)=>({time,type:'food',id:mealFood.id,knowledgeId:mealFood.id,name:localizedName(mealFood,locale),reason:COPY[locale].meal,duration:localizedDuration('1-1.5小时',locale),tips:locale==='zh-CN'?'请按同行人的饮食习惯与过敏情况选择餐食，并在点餐前确认价格与分量。':locale==='en-US'?'Choose food according to dietary needs and allergies.':'اختر الطعام وفق الاحتياجات الغذائية والحساسية.',tags:[mealFood.taste],agentId:mealFood.agentId,image:mealFood.image,city:localizedCity(mealFood.city,locale),evidence:'knowledge'})
    const afternoonOnly=dayStops.length===1&&requestedSlots[dayStops[0].id]==='afternoon'
    if(afternoonOnly){
      items.push(restItem('09:30','上午自由活动与补水','把上午留给轻松整理和市区活动，午餐后再前往盐镇水街。',locale))
      items.push(foodItem('12:00',lunch))
      const transit=transitItem(dayStops[0],c,locale,originCity);transit.time='13:30';items.push(transit)
      items.push(attractionItem(dayStops[0],'14:30',locale,c))
    }else{
      items.push(transitItem(dayStops[0],c,locale,originCity))
      items.push(attractionItem(dayStops[0],crossDayCity?'10:30':'09:00',locale,c))
      const attractionDuration=String(dayStops[0]&&dayStops[0].duration||'')
      const lunchTime=crossDayCity||/半天|大半天/.test(attractionDuration)?'13:30':'12:30'
      items.push(foodItem(lunchTime,lunch))
    }
    if(dayStops[1])items.push(attractionItem(dayStops[1],'14:30',locale,c))
    else items.push({time:'15:30',type:'rest',id:'flex-time',name:locale==='zh-CN'?'市区休息与自由探索':locale==='en-US'?'City break and flexible exploration':'استراحة واستكشاف مرن في المدينة',reason:COPY[locale].break,duration:locale==='zh-CN'?'1-2小时':locale==='en-US'?'1–2 hours':'1–2 ساعة',tips:locale==='zh-CN'?'根据体力和天气灵活调整。':SAFETY_NOTE[locale],tags:[],agentId:'camel'})
    if(/增加.*美食|多安排.*美食|加.*美食|多吃.*当地|add local food|أضف طعام/i.test(adjustment)){
      const extraFood=chooseFood(c,dayIndex,adjustment,3)
      items.push(foodItem('16:30',extraFood))
    }
    const lanshan=dayIndex===0&&c.city==='盐城市区'&&!explicitDaytimeLanshan&&!explicitEveningStop&&!(c.pace==='relaxed'||c.withElderly)?attractions.find(item=>item.id==='lanshan-park'):null
    if(explicitEveningStop){
      const transit=transitItem(explicitEveningStop,c,locale,originCity);transit.time='17:30';items.push(transit)
      items.push(attractionItem(explicitEveningStop,'18:30',locale,c))
      items.push(foodItem('20:00',dinner))
      items.push(restItem('21:30','晚餐与回住处休息','把晚上的体验留给你点名的景点，结束后直接回住处休息。',locale))
    }else if(lanshan){
      const evening=attractionItem(lanshan,'18:30',locale,c)
      if(locale==='zh-CN')evening.reason=c.withElderly||c.pace==='relaxed'?'如果父母傍晚体力还好，就去看看盐城市区落日；如果累了，这一段随时取消，前面的核心体验已经完整。':'把盐镇水街留到傍晚看城市与落日，节奏自然，也不会挤占白天的主要游览。'
      items.push(evening)
      items.push(foodItem('20:00',dinner))
      items.push(restItem('21:30','晚餐与回住处休息','找一家顺路的店安心吃晚饭，饭后直接回住处休息，把体力留给第二天。',locale))
    }else{
      items.push(foodItem('18:30',dinner))
      items.push(restItem('20:00','晚餐、轻松散步与回程','晚餐不赶时间；如果还有精神就在附近走走，之后早点回住处休息。',locale))
    }
    days.push({date:`${COPY[locale].day}${dayIndex+1}${COPY[locale].daySuffix}`,theme:dayTheme(dayStops,locale),items})
    originCity=dayStops[dayStops.length-1].city
  }
  const summaryParts=[naturalSummary(c,days,locale)||COPY[locale].summary]
  if(c.interests.history)summaryParts.push(COPY[locale].history)
  if(c.interests.nature)summaryParts.push(COPY[locale].nature)
  if(c.interests.food||/美食|food|طعام/i.test(adjustment))summaryParts.push(COPY[locale].food)
  if(c.pace==='relaxed'||c.withElderly)summaryParts.push(COPY[locale].easy)
  const foodNames=[]
  days.forEach(day=>day.items.forEach(item=>{if(item.type==='food'&&!foodNames.includes(item.name))foodNames.push(item.name)}))
  const summary=locale==='zh-CN'?summaryParts.map(part=>String(part).replace(/[。；]+$/,'')).join('；')+'。':summaryParts.join('. ')
  return {id:`trip-${Date.now()}`,locale,query:c.raw||'',constraints:c,cityLabel:localizedCity(c.city||'盐城',locale),summary,days,foodRecommendations:foodNames,tips:practicalTips(c,days,locale),knowledgeVersion:'2026.08-local-v1',generatedBy:'knowledge-agent'}
}

function adjustTrip(previousPlan, instruction){
  const text=String(instruction||'')
  const prev=previousPlan.constraints||{}
  const extra=parseConstraints(text,previousPlan.locale)
  const constraints=Object.assign({},prev,{
    interests:Object.assign({},prev.interests),
    requestedStops:(prev.requestedStops||[]).slice(),
    excludedStops:(prev.excludedStops||[]).slice(),
    dayOverrides:Object.assign({},prev.dayOverrides||{})
  })
  // 修订指令里的硬约束必须写回上一版，而不是把整份行程重新随机生成。
  const cnDays={一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7}
  const explicitDays=text.match(/(?:变成|改成|改为|增加到|加至|总共|一共)\s*([一二两三四五六七\d]+)\s*天/)
  if(explicitDays)constraints.days=Math.min(Math.max(Number(explicitDays[1])||cnDays[explicitDays[1]]||constraints.days||1,1),7)
  else if(/再加一天|增加一天|多玩一天|延长一天|多住一天/.test(text))constraints.days=Math.min((constraints.days||1)+1,7)
  else if(/减少一天|少一天/.test(text))constraints.days=Math.max((constraints.days||1)-1,1)
  // 修订必须站在上一版真实点位上做增删，不能因为旧 constraints 没记全就换一组景点。
  const priorIds=(previousPlan.days||[]).flatMap(day=>(day.items||[]).filter(item=>item&&item.type==='attraction').map(item=>item.id)).filter(Boolean)
  if((!constraints.requestedStops||!constraints.requestedStops.length)&&priorIds.length)constraints.requestedStops=[...new Set(priorIds)]
  if(/少排一个|少一个点|减一个点|删一个点/.test(text)&&constraints.requestedStops.length>1)constraints.requestedStops.pop()
  const budgetSet=text.match(/预算(?:提到|提高到|增加到|改成|改为|涨到|加到|调整到)?[^\d]{0,4}(\d+)/)
  if(budgetSet)constraints.budget=Number(budgetSet[1])
  if(/紧凑|多安排景点|多打卡|尽可能多/.test(text))constraints.pace='high'
  if(/少走|轻松|不累|慢一点|别太赶/.test(text))constraints.pace='relaxed'
  if(extra.withChildren)constraints.withChildren=true
  if(extra.withElderly)constraints.withElderly=true
  if(extra.student)constraints.student=true
  const replaceMatch=text.match(/(?:把|将)?(.+?)(?:去掉|删除|不要了?)[，,;；\s]*(?:换成|改为|改成|替换成)(.+)/)
  if(replaceMatch){
    const removedId=resolveStopId(replaceMatch[1])
    const addedId=resolveStopId(replaceMatch[2])
    if(removedId&&!constraints.excludedStops.includes(removedId))constraints.excludedStops.push(removedId)
    if(addedId){
      constraints.requestedStops=[addedId].concat(constraints.requestedStops.filter(id=>id!==addedId&&id!==removedId))
      constraints.excludedStops=constraints.excludedStops.filter(id=>id!==addedId)
    }
  }else{
    const removeMatch=text.match(/(?:把|将)?(.+?)(?:去掉|删除|不要了?)/)
    if(removeMatch){
      const removedId=resolveStopId(removeMatch[1])
      if(removedId&&!constraints.excludedStops.includes(removedId))constraints.excludedStops.push(removedId)
      constraints.requestedStops=constraints.requestedStops.filter(id=>id!==removedId)
    }
    const mentioned=requestedAttractions(text)
    mentioned.forEach(id=>{
      if(!constraints.excludedStops.includes(id)&&!constraints.requestedStops.includes(id))constraints.requestedStops.unshift(id)
    })
  }
  const dayRef=text.match(/第([一二三四五六七八九1-9])天/)
  const dayMap={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}
  const dayNumber=dayRef?(dayMap[dayRef[1]]||Number(dayRef[1])):null
  const mentionedStops=requestedAttractions(text)
  if(dayNumber&&mentionedStops.length){
    const target=mentionedStops.find(id=>!constraints.excludedStops.includes(id))
    if(target)constraints.dayOverrides[dayNumber]=[target]
  }
  return planTrip(constraints,{locale:previousPlan.locale,adjustment:text,previousPlan})
}

function explainKnowledge(id, mode='brief', locale='zh-CN'){
  locale=normalizeLocale(locale)
  const item=attractions.find(x=>x.id===id)||foods.find(x=>x.id===id)
  if(!item)return null
  const agent=agents.find(x=>x.id===item.agentId)||agents[2]
  const name=localizedName(item,locale)
  let content=''
  if(locale==='zh-CN'){
    content=mode==='child'?`我是${agent.name}。把${name}想成一本可以走进去的盐城故事书：${item.intro}记得只看、只听还不够，也要尊重遗址和自然。`:mode==='travel'?`${item.intro}建议预留${item.duration||'充足时间'}。${item.transport||''}${item.tips||''}`:`${item.intro}${mode==='deep'?` ${item.culture||item.tags&&item.tags.join('、')||''} ${item.tips||''}`:''}`
  }else if(locale==='en-US'){
    content=`${name} is presented from the verified local Yancheng knowledge base. Allow ${localizedDuration(item.duration||'',locale)} and check official notices before visiting.`
  }else{
    content=`يُقدَّم ${name} من قاعدة معرفة يانتشنغ المحلية الموثقة. خصص ${localizedDuration(item.duration||'',locale)} وتحقق من الإعلانات الرسمية قبل الزيارة.`
  }
  return {itemId:item.id,knowledgeId:item.id,title:name,content,agent,safetyNote:SAFETY_NOTE[locale],evidence:'knowledge'}
}

module.exports={parseConstraints,planTrip,adjustTrip,explainKnowledge,normalizeLocale,SAFETY_NOTE}
