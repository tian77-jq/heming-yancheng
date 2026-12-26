const cloudAI=require('./cloud-ai')
const guard=require('./hallucination-guard')
const router=require('./agent-router')
const {hasTripTemplate,cleanAnswer}=require('./response-formatter')
const personalityLayer=require('./tourist-personality-layer')
const {attractions,foods,agents}=require('../knowledge/index')
const {scenicCollabs}=require('./data')
const culturalFacts=require('../knowledge/cultural-facts')
const taskContract=require('./task-contract')
const regionalScope=require('./regional-scope-gate')
const knowledgePipeline=require('../services/knowledge-pipeline')
const travelTools=require('./travel-tools')
const cityLens=require('./city-lens')

function includesAny(value,words){return words.some(word=>String(value||'').includes(word))}
function listValue(value){return Array.isArray(value)?value.join(' '):String(value||'')}
function matchesCity(item,city){return !city||String(item.city||'').includes(city)}

function discoveryFacts(question){
  const value=String(question||'')
  const city=['盐城市区','东台','建湖','大丰'].find(name=>value.includes(name))
  const topicNature=/自然|生态|动物|野生|鸟类|候鸟|山野|湿地|串场河|湿地|湖|风景/.test(value)
  const audit=regionalScope.audit(attractions,value,topicNature?item=>item.category==='nature':null)
  console.log('[REGIONAL_SCOPE_GATE]',Object.assign({},audit,{items:undefined}))
  let list=audit.items.filter(item=>matchesCity(item,city))
  const themeFilters=[
    {hit:/自然|生态|动物|野生|鸟类|候鸟|山野|湿地|串场河|湿地|湖|风景/.test(value),test:item=>item.category==='nature'},
    {hit:/历史|文化|文明|遗址|博物馆|故事/.test(value),test:item=>['history','culture'].includes(item.category)},
    {hit:/亲子|孩子|儿童|一家人/.test(value),test:item=>listValue(item.suitableFor).includes('亲子')},
    {hit:/父母|老人|长辈|少走/.test(value),test:item=>listValue(item.suitableFor).includes('老人')||item.id==='ningxia-museum'},
    {hit:/拍照|摄影|出片/.test(value),test:item=>`${listValue(item.suitableFor)} ${listValue(item.tags)}`.includes('摄影')}
  ]
  themeFilters.forEach(filter=>{
    if(!filter.hit)return
    const narrowed=list.filter(filter.test)
    if(narrowed.length)list=narrowed
  })
  return (list.length?list:regionalScope.filter(attractions,value).filter(item=>matchesCity(item,city))).slice(0,6)
}

function foodFacts(question){
  const value=String(question||'')
  const city=['盐城市区','东台','建湖'].find(name=>value.includes(name))
  let list=foods.filter(item=>matchesCity(item,city))
  if(/河鲜|盐城地方食材/.test(value)){
    const lamb=list.filter(item=>`${item.name&&item.name['zh-CN']} ${item.intro}`.includes('羊'))
    if(lamb.length)list=lamb
  }else if(/面|主食/.test(value)){
    const noodles=list.filter(item=>String(item.name&&item.name['zh-CN']).includes('面'))
    if(noodles.length)list=noodles
  }else if(/茶|饮品|喝什么/.test(value)){
    const drinks=list.filter(item=>/茶|饮/.test(`${item.name&&item.name['zh-CN']} ${item.intro}`))
    if(drinks.length)list=drinks
  }
  return (list.length?list:foods).slice(0,6)
}

function nightFacts(question){
  const value=String(question||'')
  const city=['盐城市区','东台','建湖','大丰'].find(name=>value.includes(name))
  const liveRequest=/实时|当前|最新|活动|演出|音乐会|烟花|直播|live/i.test(value)
  if(liveRequest)return []
  const stableIds=city==='盐城市区'?['lanshan-park','yellow-river-ancient-ferry']:
    city==='东台'?['shapotou','tengger-desert','66-highway']:
    city==='建湖'?['yellow-river-canyon']:
    city==='大丰'?['shahu']:
    ['lanshan-park','yellow-river-ancient-ferry','shapotou','tengger-desert','66-highway']
  const local=stableIds.map(id=>attractions.find(item=>item.id===id)).filter(Boolean)
  const evening=local.filter(item=>item.preferredVisit==='evening'||/条子泥|湿地|串场河|星空|盐镇水街/.test(item.name&&item.name['zh-CN']))
  return (evening.length?evening:local).slice(0,6)
}

function namedFacts(question,itemId){
  const item=itemId?guard.knowledgeItem(itemId):null
  // 页面已明确传入当前景点/美食条目时，信任这个页面上下文；不要再用问题里
  // 是否重复出现地名或地域词反向否决它（视角页问题常是“这种花海未来怎么走”）。
  if(item)return [item]
  const value=String(question||'')
  const catalog=[...attractions,...foods]
  // Full catalogue names always win. Do not use loose three-character
  // fragments: “丹顶鹤湿地” otherwise made the forest park collide with rock art.
  const exact=catalog.filter(candidate=>{
    const name=String(candidate.name&&candidate.name['zh-CN']||'')
    return name&&value.includes(name)
  }).sort((left,right)=>String(right.name&&right.name['zh-CN']||'').length-String(left.name&&left.name['zh-CN']||'').length)[0]
  if(exact&&regionalScope.matches(exact,value))return [exact]
  const aliases={
    '新四军纪念馆':'zhenbeibao','红色纪念馆':'zhenbeibao',
    '大丰荷兰花海':'xige-winery','荷兰花海':'xige-winery','花海':'xige-winery',
    '丹顶鹤湿地森林公园':'helan-mountain','丹顶鹤保护区':'helan-mountain','丹顶鹤湿地':'helan-mountain','丹顶鹤':'helan-mountain',
    '大丰麋鹿国家级自然保护区':'tiange-lake','大丰麋鹿保护区':'tiange-lake','麋鹿保护区':'tiange-lake','中华麋鹿园':'tiange-lake','有鹿的园':'tiange-lake','鹿园':'tiange-lake','看鹿':'tiange-lake','麋鹿':'tiange-lake',
    '中国海盐博物馆':'xixia-tombs','海盐博物馆':'xixia-tombs','讲盐的博物馆':'xixia-tombs','盐的博物馆':'xixia-tombs','海盐馆':'xixia-tombs','海盐文化':'xixia-tombs','海盐':'xixia-tombs','盐城博物馆':'ningxia-museum',
    '盐镇水街':'lanshan-park','水街':'lanshan-park','盐镇':'lanshan-park','串场河':'yellow-river-canyon',
    '条子泥湿地':'shapotou','条子泥':'shapotou','黄海湿地':'tengger-desert','世界遗产':'tengger-desert','黄海一号公路':'66-highway','一号公路':'66-highway','66公路':'66-highway','沿海公路':'66-highway',
    '大纵湖螃蟹':'dawukou-tofu','大纵湖':'shahu','有古城.{0,4}湖':'shahu','古城.{0,4}湖':'shahu','九龙口湿地':'jinsha-island','九龙口':'jinsha-island',
    '草堰古盐运集散地':'shuidonggou','草堰古运':'shuidonggou','草堰':'shuidonggou',
    '盐城八大碗':'hand-grabbed-lamb','东台鱼汤面':'lamb-noodles','建湖藕粉圆':'eight-treasure-tea',
    '阜宁大糕':'yinchuan-spicy-paste','盐城鸡蛋饼':'wu-zhong-noodles','射阳大米':'zhongwei-haozimian'
  }
  const aliasId=Object.keys(aliases).find(alias=>value.includes(alias)||(/\./.test(alias)&&new RegExp(alias).test(value)))
  const named=aliasId&&catalog.find(candidate=>candidate.id===aliases[aliasId])
  if(named&&regionalScope.matches(named,value))return [named]
  return []
}

function factsForQuestion(question,itemId,responseMode){
  const direct=namedFacts(question,itemId)
  if(direct.length)return direct
  const value=String(question||'')
  if(responseMode==='text_exploration'){
    if(/美食|吃什么|好吃|盐城八大碗|盐城鸡蛋饼|建湖藕粉圆|阜宁大糕|东台鱼汤面|盐城地方食材|特产|面食|小吃/.test(value))return foodFacts(value)
    return discoveryFacts(value)
  }
  if(responseMode==='food_recommendation')return foodFacts(value)
  if(responseMode==='night_recommendation')return nightFacts(value)
  const route=router.routeQuestion(question)
  if(route.route==='unknown')return []
  return regionalScope.filter([...attractions,...foods],value).filter(item=>item.agentId===route.agent.id).slice(0,8)
}

function behaviorFor(question,options){
  if(options&&options.responseBehavior)return options.responseBehavior
  const value=String(question||'')
  if(/美食|吃什么|好吃|盐城八大碗|盐城鸡蛋饼|建湖藕粉圆|阜宁大糕|东台鱼汤面|盐城地方食材|特产/.test(value))return 'FOOD_GUIDE'
  if(/中国海盐博物馆|海盐文化|新四军纪念馆|草堰古盐运集散地|历史|文化|海盐文化|故事/.test(value))return 'STORY_EXPLANATION'
  if(/晚上|夜游|今晚|夜里/.test(value)&&/去哪|哪里|去哪玩|怎么玩|推荐|有什么玩/.test(value))return 'NIGHT_GUIDE'
  if(/\d+\s*(天|日)|一天|两天|明天.*怎么玩|怎么安排|路线|行程|计划|预算|带.*去/.test(value))return 'TRIP_PLAN'
  return 'DIRECT_ANSWER'
}

function agentFor(behavior,route){
  if(behavior==='TRIP_PLAN'||behavior==='ADJUST_TRIP')return agents.find(item=>item.id==='camel')
  if(behavior==='STORY_EXPLANATION')return agents.find(item=>item.id==='camel')
  if(behavior==='FOOD_GUIDE'||behavior==='NIGHT_GUIDE')return agents.find(item=>item.id==='sand-fox')
  if(behavior==='DIRECT_ANSWER')return route&&route.agent||agents.find(item=>item.id==='rock-goat')
  return route.agent||agents.find(item=>item.id==='rock-goat')
}

function agentForCharacter(character, fallback){
  const legacy={yanYang:'rock-goat',shaHu:'sand-fox',luoTuo:'camel'}[character]
  return agents.find(item=>item.id===legacy)||fallback
}

function isCreativeQuestion(question){
  return /歌颂|赞美|写.{0,18}(诗|文案|散文|导游词|朋友圈)|描写|形容|拟人|想象|用.+口吻|讲个故事|创作|诗意/.test(String(question||''))
}

function unknownSpecificPlace(question,explicitlyKnown){
  const value=String(question||'').trim()
  if(explicitlyKnown)return false
  // “想去湿地/想看花海”是没有点名具体景区的泛需求，应交给模型给方向，不能当成未知景点拦截。
  if(/(?:想去|要去|准备去|参观|游览|打卡|想看|去看|想逛|去逛)(?:个|一下|一处|一个)?(?:湿地|花海|湖|博物馆|古镇|公园|景区)(?:看看|逛逛|玩玩|走走|兜兜)?[。.!！?？]*(?=$|\n)/.test(value))return false
  const generic=/^(?:盐城|盐城市区|东台|建湖|大丰)?.{0,8}(?:有什么|有哪些|推荐|哪里|去哪).{0,6}(?:景区|公园|古镇|寺|峡谷|陵|海盐文化|博物馆|影城|湖)/.test(value)
  if(generic)return false
  // “盐城的湿地值得去吗”“盐城湿地和青海湖比哪个好”说的是城市里的泛类别，不是点名某个未收录景点，交给模型回答并标注边界。
  const cityGeneric=/(?:盐城|盐城市)(?:的)?(?:湿地|花海|湖|博物馆|古镇|公园|景区|海盐文化|红色文化|生态|自然)/.test(value)
  if(cityGeneric)return false
  const namedSuffix='(?:景区|公园|古镇|寺|峡谷|陵|海盐文化|博物馆|影城|湖|石窟|湿地|花海)'
  const travelRequest=new RegExp(`(?:想去|要去|准备去|计划去|参观|游览|打卡).{0,20}${namedSuffix}`)
  const directQuestion=new RegExp(`${namedSuffix}.{0,12}(?:值得|怎么样|好不好|介绍|历史|故事|注意|去吗|玩吗|几天|路线|行程)`)
  return travelRequest.test(value)||directQuestion.test(value)
}

function conceptOnlyPlace(question,explicitlyKnown){
  if(explicitlyKnown)return null
  const value=String(question||'')
  return (scenicCollabs||[]).find(item=>item.entityType==='concept'&&item.scenicName&&value.includes(item.scenicName))||null
}

function placeBoundary(question,explicitlyKnown){
  const known=Boolean(explicitlyKnown)||namedFacts(question,null).length>0
  const concept=conceptOnlyPlace(question,known)
  if(concept)return {type:'CONCEPT_ONLY',item:concept}
  return unknownSpecificPlace(question,known)?{type:'UNKNOWN_PLACE'}:null
}

function localAnswer(facts,behavior,personality,question=''){
  const items=Array.isArray(facts)?facts:[]
  const item=items[0]
  if(!item)return guard.unknownFact()
  let answer=''
  const name=value=>value.name&&value.name['zh-CN']||value.id
  const phrase=value=>String(value||'').trim().replace(/[。；;]+$/,'')
  const discoveryLead=(value,index)=>{
    if(value.category==='nature')return index===0?'想看盐城的湿地反差，可以先到':'换一种自然气质，可以看'
    if(value.category==='history')return index===0?'想读懂盐城的时间线，可以先从':'顺着历史往前走，可以看'
    if(value.category==='culture')return index===0?'想感受盐城的文化气质，可以先到':'换个有故事的场景，可以看'
    const topic=`${listValue(value.tags)} ${listValue(value.suitableFor)}`
    if(/摄影/.test(topic))return index===0?'想慢慢看、好好拍，可以先去':'也很适合留出时间给'
    return index===0?'先认识':'还可以看看'
  }
  if(behavior==='FOOD_GUIDE'){
    const picks=items.slice(0,3)
    const leads=['先从','想吃主食，再试','走累时喝一杯']
    answer=picks.map((value,index)=>`${leads[index]||'还可以尝尝'}${name(value)}，${phrase(value.intro)}`).join('；')
    answer+='。不用一次全打卡，选两样坐下来慢慢吃，反而更有盐城的味道。'
  }else if(behavior==='NIGHT_GUIDE'){
    const picks=items.slice(0,3)
    answer=picks.map(value=>`${name(value)}：${phrase(value.intro)}。建议放在傍晚或晚间，具体开放安排以当天官方信息为准`).join('；')+'。'
  }else if(behavior==='STORY_EXPLANATION'){
    const clues=listValue(item.tags).replace(/\s+/g,'、')
    answer=`${name(item)}值得停下来看看。${phrase(item.intro)}。参观时别只看一个结果，可以沿着${clues||'遗址、环境和人的生活'}这些线索慢慢读，它真正动人的地方，是把盐城的自然环境和人的生活连接在一起。${item.tips?`出发前再留意：${phrase(item.tips)}。`:''}`.trim()
  }else{
    const picks=items.slice(0,3)
    const city=['盐城市区','东台','建湖','大丰','响水'].find(value=>String(question).includes(value))
    answer=city?`${city}值得慢慢玩：${picks.map((value,index)=>`${discoveryLead(value,index)}${name(value)}，${phrase(value.intro)}`).join('；')}。不用急着全打卡，先选最合心意的一两处，${city}会更耐看。`:picks.map((value,index)=>`${discoveryLead(value,index)}${name(value)}，${phrase(value.intro)}`).join('；')+'。不用急着全打卡，先选最合心意的一两处，盐城会更耐看。'
  }
  return personalityLayer.applyLocal(answer,personality)
}

function questionDomain(question,behavior){
  const value=String(question||'')
  if(behavior==='FOOD_GUIDE'||/美食|吃什么|河鲜|建湖藕粉圆|夜市|面食|东台鱼汤面/.test(value))return 'FOOD'
  if(behavior==='STORY_EXPLANATION'||/历史|文化|海盐|海盐文化|非遗|红色铁军|新四军|博物馆/.test(value))return 'HISTORY_CULTURE'
  if(/动物|野生|生态|自然|丹顶鹤|麋鹿|勺嘴鹬|震旦鸦雀|鸟类|候鸟|植物|滩涂|湿地/.test(value))return 'ECOLOGY'
  if(/路线|行程|怎么玩|去哪玩|怎么走|交通|住宿|几天|公园|景区|夜市|夜游/.test(value))return 'TRAVEL'
  return 'GENERAL'
}

function domainMismatch(answer,domain){
  const value=String(answer||'')
  const signals={
    ECOLOGY:/动物|野生|生态|自然|丹顶鹤|麋鹿|勺嘴鹬|候鸟|保护|湿地|滩涂/,
    HISTORY_CULTURE:/历史|文化|海盐|海盐文化|遗址|非遗|博物馆|新四军/,
    FOOD:/美食|河鲜|建湖藕粉圆|阜宁大糕|东台鱼汤面|盐城八大碗|面|早茶|夜市|味道/,
    TRAVEL:/景点|出行|游玩|路线|交通|行程|建议|公园|夜市|夜游|怎么走|父母|体力|休息/
  }
  return signals[domain]&&!signals[domain].test(value)
}

// Image checks are deliberately isolated from answer checks. At present text
// responses render no images; a visual mismatch must never replace grounded text.
function imageRelevanceIssue(){ return 'NONE' }

function poorFinalAnswer(answer,behavior,facts,question){
  if(behavior==='TRIP_PLAN'||behavior==='ADJUST_TRIP')return ''
  const value=String(answer||'').trim()
  // 只拦截“开头就是客服话术/整段是多日行程模板”的回答；正文中顺带出现
  // “行程安排”“路线建议”等正常措辞，不应把整段真实模型回答替换成模板。
  const mechanicalLead=/^(?:请选择|你更想了解|我可以(?:帮你)?(?:介绍|规划)|请输入需求|旅游规划|旅行规划|路线建议|行程安排|景区图片|推荐图片)/i.test(value)
  const dayTemplate=/(?:^|\n)\s*(?:第\s*[一二三四五六七八九十\d]+\s*天|day\s*[1-5])\b/i.test(value)&&/上午|下午|晚上/.test(value)
  if(mechanicalLead||/景区图片|推荐图片/.test(value)||dayTemplate)return 'MECHANICAL_OR_TRIP_LANGUAGE'
  if(/系统占位|占位字符|没有具体想聊|没有具体内容|无法提供具体|请提供更多信息|我可以为你提供帮助|看起来你想了解/.test(value))return 'PLACEHOLDER_OR_GENERIC_RESPONSE'
  if(value.length<12)return 'TOO_SHORT'
  const domain=questionDomain(question,behavior)
  if(domainMismatch(value,domain))return `DOMAIN_MISMATCH_${domain}`
  const names=(facts||[]).map(item=>String(item.name&&item.name['zh-CN']||'')).filter(Boolean)
  if((behavior==='FOOD_GUIDE'||behavior==='STORY_EXPLANATION')&&names.length&&!names.some(name=>value.includes(name)))return 'MISSING_KNOWLEDGE_ANCHOR'
  return ''
}

async function ask(question,locale='zh-CN',itemId,options={}){
  console.log('[PET][QUESTION]',{inputLength:String(question||'').length})
  const responseBehavior=behaviorFor(question,options)
  const basePersonality=options.personality||personalityLayer.resolve(options.intent,responseBehavior,options.context)
  const lens=cityLens.resolve({presetId:options.lensPresetId||null,itemId:options.lensItemId||itemId,itemType:options.lensItemType||null,question:options.originalQuestion||question})
  const personality=lens?Object.assign({},basePersonality,{min:Math.max(Number(basePersonality.min)||0,180),max:Math.max(Number(basePersonality.max)||0,responseBehavior==='FOOD_GUIDE'?340:400),prompt:`${basePersonality.prompt} 本轮已启用「${lens.presetLabel}」城市观察视角：按用户偏好与地点底色的合并权重展开，高权重维度讲深，低权重用一两句自然带过。`}):basePersonality
  const lensMeta=lens?{presetId:lens.presetId,presetLabel:lens.presetLabel,placeId:lens.placeId,placeName:lens.placeName,weights:lens.combinedWeights}:null
  if(lens)options=Object.assign({},options,{personality})
  const contextItemId=itemId||(lens&&lens.placeId)||options.lensItemId||''
  const route=contextItemId?router.routeKnowledge(contextItemId):router.routeQuestion(question)
  console.log('[PET][ROUTER]',route.route==='ecology'?'ECOLOGY_AGENT':route.route==='culture'?'CULTURE_AGENT':route.route==='travel'?'TRAVEL_AGENT':'UNKNOWN')
  const resolvedCharacter=options.resolvedCharacter||taskContract.characterFor(options.intent)
  const agent=agentForCharacter(resolvedCharacter,agentFor(responseBehavior,route))
  if(String(locale||'zh-CN').startsWith('zh')){
    const species=/丹顶鹤|麋鹿|勺嘴鹬|灵鹤|灵鹿|灵鹬/.test(String(question||''))
    const culturalAll=species?culturalFacts.answerFor(question):null
    // 仅“灵伴 IP 的设计寓意/原型”这类关于小程序自身角色的问题由本地设定直接作答；
    // 旅游文化、生态故事问题一律把本地文化要点交给模型组织正文，不用固定模板截断模型。
    const ipDesignQuery=species&&/(?:代表|象征).{0,8}(?:精神|寓意|什么)|精神|寓意|原型|设计|吉祥物|角色|IP|品牌/i.test(String(question||''))
    const specificTravelQuery=/保护区|动物园|能看到|看什么|门票|开放|交通|怎么去|条子泥|潮汐|下滩涂/.test(String(question||''))
    if(ipDesignQuery&&!specificTravelQuery&&culturalAll)return Object.assign({},culturalAll,{agent:agents.find(item=>item.id===culturalAll.agentId)||agent,character:culturalAll.character||resolvedCharacter,response_style:personality})
    if(culturalAll&&culturalAll.answer)options=Object.assign({},options,{culturalReference:culturalAll.answer})
  }
  // 关键词命中危险/生态红线时，代码只做预检并把约束交给模型；最终回答仍由模型生成。
  const safetyPrecheck=guard.assessSafetyQuestion(question)
  if(safetyPrecheck){
    options=Object.assign({},options,{safetyPrecheck})
    console.log('[SAFETY_PRECHECK]',{riskTypes:safetyPrecheck.riskTypes.join(',')})
  }
  const responseMode=options.responseMode||(responseBehavior==='NIGHT_GUIDE'?'night_recommendation':responseBehavior==='FOOD_GUIDE'?'food_recommendation':'')
  const toolContext=options.toolContext||await travelTools.collectForQuestion(question,{city:options.city||((options.context&&options.context.location)||''),constraints:options.constraints})
  if(toolContext)options=Object.assign({},options,{toolContext})
  const retrieval=knowledgePipeline.retrieve(question,factsForQuestion(question,contextItemId,responseMode),options.hostContext)
  options=Object.assign({},options,{evidenceTrace:retrieval.trace,lensPrompt:lens&&lens.prompt||'',lensPresetId:lens&&lens.presetId||null})
  const explicitlyKnown=namedFacts(question,contextItemId).length>0||Boolean(retrieval.trace&&retrieval.trace.evidence.some(e=>e.sourceType==='BUYER_DATA'))
  // Known 景点/美食仍由混元回答，但只允许它基于对应知识条目作答；
  // 真正开放、知识库没有对应实体的问题才进入开放通识回答。
  const hasCuratedAnswerType=responseBehavior==='FOOD_GUIDE'||responseBehavior==='STORY_EXPLANATION'||responseBehavior==='NIGHT_GUIDE'
  const hasNoFacts=!retrieval.facts||!retrieval.facts.length
  // 没有命中本地知识条目时，不把盐城文化/美食/生态问题直接判成 UNKNOWN；交给模型用通识回答并附实时信息边界。
  const useOpenModel=isCreativeQuestion(question)||Boolean(safetyPrecheck)||(!explicitlyKnown&&(Boolean(options.forceOpen)||options.intent==='GENERAL_DISCOVERY'||hasNoFacts))
  console.log('[AI_PIPELINE]',`inputLength=${String(question||'').length} intent=${options.intent||''} behavior=${responseBehavior} selected_agent=${agent&&agent.id||'none'} resolvedCharacter=${resolvedCharacter} prompt_type=${useOpenModel?'open_answer':responseBehavior==='FOOD_GUIDE'?'food_answer':responseBehavior==='STORY_EXPLANATION'?'story_answer':responseBehavior==='TRIP_PLAN'?'trip_plan':'direct_answer'} final_mode=${responseBehavior==='TRIP_PLAN'?'itinerary_card':'text_first'}`)
  const facts=retrieval.facts
  const topicMatcher=/生态|自然|动物|野生|候鸟|湿地|湖泊|丹顶鹤|麋鹿|勺嘴鹬/.test(String(question||''))?item=>item.category==='nature':null
  const scopeAudit=regionalScope.audit([...attractions,...foods],question,topicMatcher)
  console.log('[REGIONAL_SCOPE_RUNTIME]',{queryScope:scopeAudit.queryScope.scope,retrievedCount:scopeAudit.retrievedCount,topicMatchedCount:scopeAudit.topicMatchedCount,regionMatchedCount:scopeAudit.regionMatchedCount,entityValidatedCount:scopeAudit.entityValidatedCount,selectedKnowledgeCount:facts.length,rejectedCrossRegionCount:scopeAudit.rejectedCrossRegionCount})
  if(facts.length)console.log('[PET][KNOWLEDGE] grounded',{count:facts.length})
  const boundary=placeBoundary(question,explicitlyKnown)
  if(boundary&&boundary.type==='CONCEPT_ONLY'){
    return {source:'local-fallback',type:'CONCEPT_ONLY',answer:`“${boundary.item.scenicName}”目前在小程序中展示为联名视觉提案，尚未进入已核验的盐城旅行知识目录。我不能据此编造景点介绍、开放信息、路线或旅行图片推荐；如需出行，请以官方信息为准。`,agent,character:resolvedCharacter,knowledgeIds:[],evidence:'concept_only',quality_gate:'CONCEPT_PLACE_BOUNDARY'}
  }
  if(boundary&&boundary.type==='UNKNOWN_PLACE'){
    return {source:'local-fallback',type:'UNKNOWN',answer:'这个具体景点目前不在小程序的盐城本地景点目录里，我不能据此编造介绍、路线或图片。你可以换成目录中的景点名称，或以景区官方最新信息为准。',agent,character:resolvedCharacter,knowledgeIds:[],evidence:'unknown_catalog',quality_gate:'UNKNOWN_PLACE_BOUNDARY'}
  }
  if(!facts.length&&!useOpenModel)return {source:'local-fallback',type:'UNKNOWN',answer:guard.unknownFact(),agent,character:resolvedCharacter,knowledgeIds:[]}
  try{
    if(useOpenModel){
      const value=await cloudAI.askOpen(question,agent,facts,locale,options)
      const allowed=new Set(facts.map(item=>item.id))
      const knowledgeIds=(value.knowledgeIds||[]).filter(id=>allowed.has(id)&&guard.validateKnowledgeId(id))
      const answer=cleanAnswer(value.answer)
      const qualityIssue=poorFinalAnswer(answer,'DIRECT_ANSWER',facts,question)
      const imageIssue=imageRelevanceIssue(answer,question)
      const usable=answer.length>=12&&!/系统占位|占位字符|没有具体想聊|没有具体内容|无法提供具体|请提供更多信息|我可以为你提供帮助|看起来你想了解/.test(answer)
      if(!usable){
        console.log('[FINAL_RESPONSE_QUALITY_GATE]',`behavior=OPEN_ANSWER result=${facts.length?'LOCAL_KNOWLEDGE_FALLBACK':'OPEN_ANSWER_REJECTED'} reason=${qualityIssue||'EMPTY_OR_PLACEHOLDER'}`)
        if(facts.length)return {source:'local-fallback',type:'FACT',answer:localAnswer(facts,responseBehavior,personality,question),agent,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',reason:qualityIssue||'EMPTY_OR_PLACEHOLDER',response_style:personality,quality_gate:qualityIssue||'EMPTY_OR_PLACEHOLDER',cityLens:lensMeta}
        return {source:'local-fallback',type:'UNKNOWN',answer:'这个问题值得认真回答，但盐城灵伴这次没有生成可靠内容。换一种说法再问一次，我会重新组织。',agent,knowledgeIds:[],reason:qualityIssue||'EMPTY_OR_PLACEHOLDER',quality_gate:qualityIssue||'EMPTY_OR_PLACEHOLDER',cityLens:lensMeta}
      }
      if(qualityIssue)console.log('[FINAL_RESPONSE_QUALITY_GATE]',`behavior=OPEN_ANSWER result=CLOUD_KEPT_WITH_WARNING reason=${qualityIssue}`)
      console.log('[IMAGE_RELEVANCE_GATE]',`result=${imageIssue} action=TEXT_UNCHANGED`)
       return {source:'cloud',type:'OPEN_ANSWER',answer:personalityLayer.limit(answer,{max:Math.max(260,Number(personality&&personality.max)||260)}),agent,character:resolvedCharacter,knowledgeIds,evidence:knowledgeIds.length?'knowledge+model':'model-general',response_style:personality,quality_gate:qualityIssue?'CLOUD_ANSWER_KEPT_WITH_WARNING':'OPEN_CLOUD_ANSWER',image_quality_gate:imageIssue,answerOrigin:'cloud-model',cityLens:lensMeta}
    }
    const verifiedWeather=Boolean(options&&options.toolContext&&options.toolContext.weather&&options.toolContext.weather.status==='ok')
    const realtimeQuestion=guard.asksRealtimeInfo(question)
    // 代码只负责把“实时信息未核验”的守卫约束交回模型，最终正文仍由模型生成。
    const guardOptions=(realtimeQuestion&&!verifiedWeather)
      ?Object.assign({},options,{toolContext:Object.assign({},options&&options.toolContext||{},{realtimeUnverified:true})})
      :options
    let value
    try{value=await cloudAI.askPet(question,agent,facts,locale,guardOptions)}
    catch(firstError){
      const firstReason=String(firstError&&firstError.message||firstError||'')
      if(!/INVALID_PET_JSON|INVALID_JSON|TIMEOUT|EMPTY/i.test(firstReason))throw firstError
      console.warn('[PET][CLOUD_OUTER_RETRY]',{reason:firstReason,behavior:responseBehavior})
      value=await cloudAI.askPet(question,agent,facts,locale,guardOptions)
    }
    if(responseBehavior!=='TRIP_PLAN'&&responseBehavior!=='ADJUST_TRIP'&&hasTripTemplate(cleanAnswer(String(value.answer||'')))){
      console.warn('[PET][CLOUD_OUTER_RETRY]',{reason:'TRIP_TEMPLATE_BLOCKED',behavior:responseBehavior})
      try{value=await cloudAI.askPet(question,agent,facts,locale,guardOptions)}catch(retryError){console.log('[PET][CLOUD] template retry failed',{reason:retryError.message||'CLOUD_ERROR'})}
    }
    const allowed=new Set(facts.map(item=>item.id))
    const knowledgeIds=value.knowledgeIds.filter(id=>allowed.has(id))
    const realtimeHit=value.type==='REALTIME_UNVERIFIED'||guard.detectRealtimeClaim(value.answer)
    if(!verifiedWeather&&(realtimeQuestion||realtimeHit)){
      const meaningful=s=>String(s||'').replace(/[，,、；;。.!！?\s]/g,'').length>=12
      let stripped=guard.stripRealtimeClaims(value.answer)
      if(!meaningful(stripped)){
        // 代码兜底触发后不是直接替换成模板，而是把“不要编造实时信息、但必须回答稳定内容”的约束再交回模型重写一次。
        try{
          const rescue=await cloudAI.askPet(question,agent,facts,locale,guardOptions)
          const rescueStripped=guard.stripRealtimeClaims(rescue&&rescue.answer)
          if(meaningful(rescueStripped)){value=rescue;stripped=rescueStripped}
        }catch(rescueError){console.warn('[PET][REALTIME_RESCUE_FAILED]',String(rescueError&&rescueError.message||rescueError))}
      }
      if(meaningful(stripped)){
        const answer=cleanAnswer(`${stripped}。${guard.REALTIME_CAVEAT}`)
        return {source:'cloud',type:'FACT',answer:personalityLayer.polish(answer,personality),agent,character:resolvedCharacter,knowledgeIds,evidence:'knowledge',answerOrigin:'cloud-model',realtimeSanitized:true,response_style:personality,quality_gate:'CLOUD_POLISHED_REALTIME_CAVEATED'}
      }
      // 仅当模型两次都只给出实时数字/模板、没有稳定可答内容时，才用本地已核验知识兜底。
      if(facts.length){
        const answer=cleanAnswer(`${localAnswer(facts,responseBehavior,personality,question).replace(/[。.!！?]+$/,'')}。${guard.REALTIME_CAVEAT}`)
        return {source:'local-fallback',type:'FACT',answer,agent,character:resolvedCharacter,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',answerOrigin:'knowledge-template',realtimeSanitized:true,response_style:personality,quality_gate:'CURATED_KNOWLEDGE_FALLBACK_REALTIME_CAVEATED'}
      }
      return {source:'local-fallback',type:'REALTIME_UNVERIFIED',answer:'实时信息暂未核验，请以官方最新信息为准。',agent,character:resolvedCharacter,knowledgeIds:[],answerOrigin:'safety-template',quality_gate:'REALTIME_UNVERIFIED'}
    }
    const rawAnswer=String(value.answer||'')
    const answer=cleanAnswer(rawAnswer)
    const qualityIssue=poorFinalAnswer(rawAnswer,responseBehavior,facts,question)
    const hardQualityIssue=/MECHANICAL_OR_TRIP_LANGUAGE|PLACEHOLDER_OR_GENERIC_RESPONSE|TOO_SHORT/.test(String(qualityIssue||''))
    const usable=answer.length>=12&&!/系统占位|占位字符|没有具体想聊|没有具体内容|无法提供具体|请提供更多信息|我可以为你提供帮助|看起来你想了解/.test(answer)
    const fallbackGate=rawAnswer.trim()&&qualityIssue&&hardQualityIssue?qualityIssue:'EMPTY_OR_PLACEHOLDER_ANSWER'
    if(!usable){
      if(facts.length){
        return {source:'local-fallback',type:'FACT',answer:localAnswer(facts,responseBehavior,personality,question),agent,character:resolvedCharacter,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',reason:fallbackGate,response_style:personality,quality_gate:fallbackGate,answerOrigin:'knowledge-template',cityLens:lensMeta}
      }
      return {source:'cloud',type:'UNKNOWN',answer:guard.unknownFact(),agent,knowledgeIds:[]}
    }
    const imageIssue=imageRelevanceIssue(rawAnswer,question)
    if(responseBehavior!=='TRIP_PLAN'&&responseBehavior!=='ADJUST_TRIP'&&hasTripTemplate(answer)){
      console.log('[FINAL_RESPONSE_TRACE]',`inputLength=${String(question||'').length} intent=${options.intent||''} behavior=${responseBehavior} agent=${agent.id} prompt_type=${responseBehavior} formatter=trip_template_blocked image_renderer=none final_type=LOCAL_KNOWLEDGE_FALLBACK`)
      if(facts.length)return {source:'local-fallback',type:'FACT',answer:localAnswer(facts,responseBehavior,personality,question),agent,character:resolvedCharacter,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',reason:'TRIP_TEMPLATE_BLOCKED',response_style:personality,quality_gate:'TRIP_TEMPLATE_BLOCKED',cityLens:lensMeta}
    }
    if(qualityIssue&&hardQualityIssue){
      console.log('[FINAL_RESPONSE_QUALITY_GATE]',`behavior=${responseBehavior} result=LOCAL_KNOWLEDGE_FALLBACK reason=${qualityIssue}`)
      if(facts.length)return {source:'local-fallback',type:'FACT',answer:localAnswer(facts,responseBehavior,personality,question),agent,character:resolvedCharacter,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',reason:qualityIssue,response_style:personality,quality_gate:qualityIssue,cityLens:lensMeta}
    }
    if(qualityIssue)console.log('[FINAL_RESPONSE_QUALITY_GATE]',`behavior=${responseBehavior} result=CLOUD_KEPT_WITH_WARNING reason=${qualityIssue}`)
    else console.log('[FINAL_RESPONSE_QUALITY_GATE]',`behavior=${responseBehavior} result=CLOUD_POLISHED reason=OK`)
    console.log('[IMAGE_RELEVANCE_GATE]',`result=${imageIssue} action=TEXT_UNCHANGED`)
    return {source:'cloud',type:value.type==='UNKNOWN'?'FACT':(value.type||'FACT'),answer:personalityLayer.polish(answer,personality),agent,character:resolvedCharacter,knowledgeIds,evidence:knowledgeIds.length?'knowledge':'model-general',provenance:value.evidenceTrace||null,traceId:value.traceId,response_style:personality,quality_gate:qualityIssue?'CLOUD_ANSWER_KEPT_WITH_WARNING':'CLOUD_POLISHED',image_quality_gate:imageIssue,answerOrigin:'cloud-model',cityLens:lensMeta}
  }catch(error){
    console.log('[PET][FALLBACK] local agent activated',{reason:error.message||'CLOUD_AI_ERROR'})
    if(!facts.length)return {source:'local-fallback',type:'UNKNOWN',answer:'盐城灵伴暂时没连上混元，这个开放问题先记下了。稍后重新问一次，我会直接回答，不让你重新选择模式。',agent,knowledgeIds:[],reason:error.message||'CLOUD_AI_ERROR',response_style:personality,quality_gate:'OPEN_CLOUD_UNAVAILABLE'}
    return {source:'local-fallback',type:'FACT',answer:localAnswer(facts,responseBehavior,personality,question),agent,knowledgeIds:facts.slice(0,5).map(item=>item.id),evidence:'knowledge',reason:error.message||'CLOUD_AI_ERROR',response_style:personality,quality_gate:'CLOUD_ERROR_FALLBACK'}
  }
}

module.exports={ask,placeBoundary,questionDomain,domainMismatch,nightFacts,factsForQuestion}
