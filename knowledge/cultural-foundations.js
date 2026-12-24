// 鹤鸣盐城 · 盐城四色文化底稿（2026-12-23）
// 结构：可核对来源 + 四色文化章节 + 三位灵伴深读
// 原则：文化事实优先引用官方与馆方公开资料；设计寓意是当代转译，不冒充古代民俗定论。

const REFS = [
  {id:'ycOverview',group:'core',authors:'盐城市人民政府',title:'盐城概况：四色文化与城市标识',journal:'盐城市人民政府官网',year:'2025',issue:'',pages:'',type:'J',layer:'culture',use:'盐城“红色铁军、白色海盐、绿色湿地、蓝色海洋”四色文化框架与城市品牌。',url:'https://www.yancheng.gov.cn/col/col45055/index.html'},
  {id:'ycHistory',group:'core',authors:'盐城市人民政府',title:'盐城历史人文',journal:'盐城市人民政府官网',year:'2025',issue:'',pages:'',type:'J',layer:'history',use:'盐城因盐而生、因盐而兴的城市脉络；西汉设盐渎县、东晋改名盐城等历史线索。',url:'https://www.yancheng.gov.cn/col/col430/index.html'},
  {id:'saltMuseum',group:'core',authors:'中国海盐博物馆',title:'中国海盐博物馆：海盐文化展示',journal:'中国海盐博物馆官网',year:'2025',issue:'',pages:'',type:'J',layer:'salt',use:'海盐生产、盐运与盐城城市生活的关系；串场河、范公堤等文化遗存。',url:'https://www.chinahymuseum.com/show/1503.html'},
  {id:'n4a',group:'core',authors:'新四军纪念馆',title:'新四军在盐城重建军部',journal:'新四军纪念馆官网',year:'2025',issue:'',pages:'',type:'J',layer:'red',use:'1941年新四军在盐城重建军部；盐城红色铁军文化与纪念场馆。',url:'http://www.n4a.org.cn/c/h6rL0XgFsZ.html'},
  {id:'ycHeritage',group:'core',authors:'盐城市人民政府',title:'盐城国家级非物质文化遗产名录',journal:'盐城市人民政府官网',year:'2025',issue:'',pages:'',type:'J',layer:'heritage',use:'董永传说、淮剧、建湖“十八团”杂技、东台发绣、大丰瓷刻等非遗线索。',url:'https://www.yancheng.gov.cn/col/col45005/index.html'},
  {id:'ycTourism',group:'core',authors:'盐城市人民政府',title:'盐城文旅数据与公共文化服务',journal:'盐城市人民政府官网',year:'2025',issue:'',pages:'',type:'J',layer:'tourism',use:'盐城文旅市场、公共文化服务与游客接待等公开信息。',url:'https://www.yancheng.gov.cn/col/col82/index.html'}
]

const CHAPTERS = [
  {
    id:'salt',
    no:'01',
    title:'白色海盐：盐城为何因盐而生',
    summary:'盐城的城市名字、河道与市镇，都与海盐生产运输密切相关。理解海盐，是理解盐城的第一把钥匙。',
    points:[
      '西汉元狩四年设盐渎县，东晋义熙七年因“环城皆盐场”改名盐城，城市名字本身就是海盐记忆。',
      '串场河、范公堤与中国海盐博物馆，把海盐生产、盐运与城市生活连接成一条可读的文化线。',
      '今天讲海盐文化，不是只讲“产盐”，更要讲靠海吃海、因盐成城的地方智慧与盐民生活。'
    ],
    productLink:'给勺嘴鹬一份“海盐故事官”的任务：从中国海盐博物馆、串场河和草堰古盐运集散地串起盐城的时间线。',
    refIds:['ycHistory','saltMuseum']
  },
  {
    id:'red',
    no:'02',
    title:'红色铁军：庄重的城市记忆',
    summary:'1941年新四军在盐城重建军部，盐城由此留下厚重的红色记忆。红色叙事要庄重、准确，不娱乐化。',
    points:[
      '新四军纪念馆、大铜马、泰山庙等，是盐城红色文化的重要空间载体。',
      '红色文化适合用“事实+地点+敬意”讲述，不用萌宠卖萌替代严肃历史。',
      'AI 讲解红色文化时，应引用馆方与官方资料，避免戏说和未经核实的细节。'
    ],
    productLink:'角色只做“带路与解释”，不把红色历史娱乐化；行程中可加入新四军纪念馆的庄重参观提示。',
    refIds:['ycOverview','n4a']
  },
  {
    id:'green',
    no:'03',
    title:'绿色湿地：丹顶鹤、麋鹿与勺嘴鹬',
    summary:'盐城黄海湿地是世界自然遗产的重要组成部分。丹顶鹤、麋鹿、勺嘴鹬构成“吉祥三宝”，也是《鹤鸣盐城》三位灵伴的真实依据。',
    points:[
      '2019年，中国黄（渤）海候鸟栖息地（第一期）列入《世界遗产名录》，盐城是重要组成部分；2022年盐城获“国际湿地城市”。',
      '丹顶鹤、麋鹿是国家保护野生动物；勺嘴鹬是迁徙候鸟，条子泥湿地是它迁徙途中的重要停歇地。',
      '观鸟与湿地旅行要坚持不投喂、不追赶、不进入未开放区域，把“低扰动”写进行程。'
    ],
    productLink:'三位灵伴分别对应湿地、种群与迁徙；先讲真实物种，再讲设计寓意，所有观鸟建议都带边界提示。',
    refIds:['ycOverview','ycHistory']
  },
  {
    id:'blue',
    no:'04',
    title:'蓝色海洋与可信 AI：从文化资源到旅行体验',
    summary:'盐城有582公里海岸线、港口、海上风电与中韩合作资源。把“蓝色海洋”讲成体验，需要可信内容与可执行路线。',
    points:[
      '蓝色海洋不只是海景，还包括港口、风电、海盐产业与沿海生活方式。',
      'AI 能增强文化叙事，也可能转译失真；文化事实走受控知识卡与来源，模型负责解释、行程与陪伴。',
      '闭环：内容获客 → AI 问答/行程 → 文化证据讲解 → 记忆保存与分享 → IP 联名/文创试点。先跑通体验，再验证合作。'
    ],
    productLink:'把四色文化变成三层披露：第一屏人话结论，第二层故事与来源，第三层可核对出处。',
    refIds:['ycOverview','ycHeritage','ycTourism']
  }
]

const DEEP_DIVES = [
  {
    characterId:'yanYang',
    brandName:'湿地灵鹤',
    speciesName:'丹顶鹤',
    scientificName:'Grus japonensis',
    status:'国家一级保护野生动物 · 盐城黄海湿地代表物种',
    coreFacts:[
      '体羽白色，颈侧与次级飞羽黑色，头顶裸露皮肤红色。',
      '盐城黄海湿地是丹顶鹤迁徙、停歇与越冬的重要区域。',
      '观鸟要保持安静，不投喂、不追赶、不离开栈道。'
    ],
    culturalLineage:'从黄海湿地的芦苇、滩涂与候鸟迁徙，到今天盐城的“绿色湿地”城市名片。',
    designMeaning:'“守候、适应、向海”是从真实生态提炼的设计寓意，不声称是古代神话或固定民俗定论。',
    storySeeds:[
      {title:'芦苇荡里的清晨',copy:'潮水退去，丹顶鹤在浅水里慢慢觅食。最好的观看，是站在栈道上不打扰。'},
      {title:'迁徙不是旅游',copy:'它飞越很远的海岸线，盐城只是旅途中的一站；保护湿地，就是保护它的停歇地。'},
      {title:'不投喂的合影',copy:'它按自己的节律站立，你在远处看，这才是湿地旅行该有的距离。'}
    ],
    dontSay:['不说丹顶鹤是盐城“特有物种”','不把投喂、追拍、近距离接触设计成体验','不把设计寓意说成古代神话'],
    experienceHooks:['AI问答给出观鸟距离与不投喂提醒','行程中的丹顶鹤湿地段加入“无痕旅行”提示','联名合作若涉及捐赠，必须有真实协议后再写'],
    refIds:['ycOverview','ycHistory']
  },
  {
    characterId:'shaHu',
    brandName:'湿地灵鹿',
    speciesName:'麋鹿',
    scientificName:'Elaphurus davidianus',
    status:'国家一级保护野生动物 · 盐城大丰麋鹿种群',
    coreFacts:[
      '麋鹿角似鹿、面似马、蹄似牛、尾似驴，被称为“四不像”。',
      '盐城大丰麋鹿国家级自然保护区是麋鹿重要栖息地。',
      '麋鹿偏爱湿地草滩与浅水环境，观察要保持距离。'
    ],
    culturalLineage:'从麋鹿“重回故土”的保护故事，到盐城人与自然共生的当代实践。',
    designMeaning:'“归来、好奇、亲近自然”是从种群恢复故事提炼的设计寓意。',
    storySeeds:[
      {title:'回到草滩',copy:'麋鹿在湿地草滩低头吃草，背后是漫长的保护和等待。'},
      {title:'四不像的辨识课',copy:'角、脸、蹄、尾各像一种动物，但它只属于湿地。'},
      {title:'远一点看',copy:'不投喂、不追逐，让野生动物保持野性。'}
    ],
    dontSay:['不把麋鹿写成“盐城特有物种”','不把投喂、追逐设计成体验','不把设计寓意说成古代神话'],
    experienceHooks:['AI问答解释麋鹿“四不像”特征','行程加入大丰麋鹿保护区观览提示','文创联名标注“概念设计”'],
    refIds:['ycOverview','ycHistory']
  },
  {
    characterId:'luoTuo',
    brandName:'滩涂灵鹬',
    speciesName:'勺嘴鹬',
    scientificName:'Calidris pygmaea',
    status:'国家一级保护野生动物 · 盐城条子泥湿地旗舰候鸟',
    coreFacts:[
      '最醒目特征是黑色、勺状的嘴，体型小巧。',
      '盐城条子泥湿地是勺嘴鹬迁徙途中的重要停歇地。',
      '勺嘴鹬是长途迁徙候鸟，不是常年留在盐城的留鸟。'
    ],
    culturalLineage:'从条子泥的潮汐滩涂与候鸟迁徙，到盐城作为“迁徙驿站”的生态角色。',
    designMeaning:'“连接远方、珍惜停留、尊重节律”是从迁徙习性提炼的设计寓意。',
    storySeeds:[
      {title:'小勺子在滩涂',copy:'潮水退去，勺嘴鹬在浅滩觅食；它的嘴像一把小勺子。'},
      {title:'只是路过',copy:'它飞越很远的海岸线，条子泥是补给站，不是终点。'},
      {title:'不进入滩涂',copy:'观鸟要站在开放区域，不打扰觅食，也不留下垃圾。'}
    ],
    dontSay:['不说勺嘴鹬是盐城留鸟','不把勺嘴鹬写成“本地常住居民”','不进入未开放滩涂拍摄'],
    experienceHooks:['AI问答区分“候鸟/留鸟”','行程加入潮汐与开放区域提示','海盐文化线用勺嘴鹬做“连接远方”的叙事'],
    refIds:['ycOverview','ycHistory']
  }
]

const TOPIC_ANSWERS = [
  {
    id:'four-colors',
    pattern:/四色文化|红色铁军|白色海盐|绿色湿地|蓝色海洋/,
    answer:'盐城的四色文化可以这样记：白色海盐是因盐而生的城市根脉，红色铁军是庄重的红色记忆，绿色湿地是丹顶鹤、麋鹿与候鸟的家园，蓝色海洋是海岸线、港口与向海发展的当代叙事。四色不是四个孤立标签，而是一条从历史到今天的城市线索。',
    refIds:['ycOverview','ycHistory','saltMuseum','n4a'],
    agentId:'camel',
    character:'luoTuo'
  },
  {
    id:'crane',
    pattern:/丹顶鹤|黄海湿地/,
    answer:'丹顶鹤是国家一级保护野生动物，盐城黄海湿地是它迁徙、停歇与越冬的重要区域。看丹顶鹤最重要的不是“拍到”，而是保持距离、不投喂、不追赶、不离开栈道。',
    refIds:['ycOverview','ycHistory'],
    agentId:'rock-goat',
    character:'yanYang'
  },
  {
    id:'milu',
    pattern:/麋鹿|四不像/,
    answer:'麋鹿因角似鹿、面似马、蹄似牛、尾似驴被称为“四不像”，是国家一级保护野生动物。盐城大丰麋鹿国家级自然保护区是麋鹿的重要栖息地，观察时要不投喂、不追逐。',
    refIds:['ycOverview','ycHistory'],
    agentId:'sand-fox',
    character:'shaHu'
  },
  {
    id:'spoonbill',
    pattern:/勺嘴鹬|条子泥/,
    answer:'勺嘴鹬最醒目的特征是黑色勺状嘴，是国家一级保护野生动物。盐城条子泥湿地是它迁徙途中的重要停歇地；要记住它是候鸟，不是常年留在盐城的留鸟。',
    refIds:['ycOverview','ycHistory'],
    agentId:'camel',
    character:'luoTuo'
  },
  {
    id:'food',
    pattern:/盐城.*(吃|美食|味道)|盐城八大碗|东台鱼汤面|建湖藕粉圆|阜宁大糕/,
    answer:'盐城味道可以先从四样开始：盐城八大碗是传统宴席，东台鱼汤面是早餐代表，建湖藕粉圆是软糯甜品，阜宁大糕是传统糕点。第一次来，选两样慢慢吃就好。',
    refIds:['ycTourism'],
    agentId:'sand-fox',
    character:'shaHu'
  }
]

function refById(id) { return REFS.find(item => item.id === id) || null }
function refsByIds(ids) { return (ids || []).map(refById).filter(Boolean) }
function citationOf(ref) {
  const issue = ref.issue ? `(${ref.issue})` : ''
  return `${ref.authors}. ${ref.title}[${ref.type === 'D' ? 'D' : 'J'}]. ${ref.journal}, ${ref.year}${issue}.`
}
function sourceOf(ref) {
  return {
    title: ref.title,
    publisher: `${ref.journal} ${ref.year}`,
    date: ref.year,
    url: ref.url || ''
  }
}
function getChaptersForUI() {
  return CHAPTERS.map(chapter => ({
    id: chapter.id,
    no: chapter.no,
    title: chapter.title,
    summary: chapter.summary,
    points: chapter.points,
    productLink: chapter.productLink,
    refText: refsByIds(chapter.refIds).map(ref => `${ref.authors}. ${ref.title}[${ref.type === 'D' ? 'D' : 'J'}]. ${ref.journal}, ${ref.year}.`).join('\n')
  }))
}
function getDeepDivesForUI() {
  return DEEP_DIVES.map(item => Object.assign({}, item, {
    refText: refsByIds(item.refIds).map(citationOf).join('\n')
  }))
}
function getReferencesForUI() {
  return REFS.map(ref => ({
    id: ref.id,
    group: ref.group === 'wps' ? '研究摘录' : '官方与馆方公开资料',
    citation: citationOf(ref),
    use: ref.use,
    url: ref.url || ''
  }))
}
function answerFor(question) {
  const text = String(question || '')
  const hit = TOPIC_ANSWERS.find(item => item.pattern.test(text))
  if (!hit) return null
  const refs = refsByIds(hit.refIds)
  return {
    source: 'grounded-knowledge',
    type: 'FACT',
    answer: hit.answer,
    knowledgeIds: ['foundation-' + hit.id],
    evidence: 'curated_cultural_foundation',
    quality_gate: 'CULTURAL_FACT',
    sources: refs.filter(ref => ref.url).map(sourceOf),
    cultureBoundary: '内容依据盐城官方、馆方公开资料与项目整理；开放、预约与票务以景区/馆方最新公告为准；设计寓意是当代转译。',
    agentId: hit.agentId,
    character: hit.character
  }
}

module.exports = {
  REFS,
  CHAPTERS,
  DEEP_DIVES,
  TOPIC_ANSWERS,
  citationOf,
  answerFor,
  getChaptersForUI,
  getDeepDivesForUI,
  getReferencesForUI,
  refsByIds
}