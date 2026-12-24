// 鹤鸣盐城 · 角色物种与文化依据
// 原则：先讲物种事实，再讲设计转译；不把设计寓意说成古代神话或民俗定论。
// 资料核对日期：2026-12-23。

const SOURCES = {
  craneWetland: {
    title: '盐城：黄海湿地与丹顶鹤',
    publisher: '盐城市人民政府',
    date: '2025-06-01',
    url: 'https://www.yancheng.gov.cn/col/col430/index.html'
  },
  miluReserve: {
    title: '大丰麋鹿国家级自然保护区',
    publisher: '盐城市人民政府',
    date: '2025-06-01',
    url: 'https://www.yancheng.gov.cn/col/col430/index.html'
  },
  spoonbill: {
    title: '条子泥湿地与勺嘴鹬',
    publisher: '盐城市人民政府',
    date: '2025-06-01',
    url: 'https://www.yancheng.gov.cn/col/col430/index.html'
  },
  saltMuseum: {
    title: '中国海盐博物馆：盐城海盐文化',
    publisher: '中国海盐博物馆',
    url: 'https://www.chinahymuseum.com/show/1503.html'
  },
  n4a: {
    title: '新四军纪念馆：盐城红色记忆',
    publisher: '新四军纪念馆',
    url: 'http://www.n4a.org.cn/c/h6rL0XgFsZ.html'
  },
  cityCulture: {
    title: '盐城概况与四色文化',
    publisher: '盐城市人民政府',
    url: 'https://www.yancheng.gov.cn/col/col45055/index.html'
  },
  foodCulture: {
    title: '盐城文旅与地方味道',
    publisher: '盐城市人民政府',
    url: 'https://www.yancheng.gov.cn/col/col82/index.html'
  }
}

const DOSSIERS = [
  {
    id: 'culture-red-crane',
    characterId: 'yanYang',
    agentId: 'rock-goat',
    brandName: '湿地灵鹤',
    speciesName: '丹顶鹤',
    scientificName: 'Grus japonensis',
    status: '国家一级保护野生动物 · 盐城黄海湿地代表物种',
    oneLine: '黄海湿地芦苇与滩涂间的“湿地精灵”，也是我们讲“绿色湿地”的第一位讲解员。',
    facts: [
      '丹顶鹤体羽以白色为主，颈侧与次级飞羽黑色，头顶裸露皮肤呈红色，因此得名。',
      '盐城黄海湿地是丹顶鹤等候鸟迁徙、停歇与越冬的重要区域，观鸟需要保持安静、不投喂、不追赶。',
      '丹顶鹤的迁徙依赖完整湿地生态，保护湿地就是保护候鸟的“驿站”。'
    ],
    designMeaning: '从丹顶鹤的迁徙与守候提炼“守候、适应、向海”：它不是被圈养的打卡道具，而是需要被尊重的野生生命。这是我们的设计转译，不声称是古代神话或固定民俗寓意。',
    boundary: '丹顶鹤是国家一级保护野生动物；萌宠形象是原创视觉，不是文物复刻，也不把投喂、追赶当成体验项目。',
    sourceKeys: ['craneWetland', 'cityCulture'],
    patterns: [
      /丹顶鹤.*(代表|象征|精神|寓意|文化|为什么|为啥|原型|来历|故事|保护|级别|特点)/,
      /(为什么|为啥|怎么).{0,8}(选|用).{0,4}丹顶鹤/,
      /黄海湿地.*丹顶鹤.*(文化|故事|寓意|代表)/
    ],
    answer: '丹顶鹤湿地所在的盐城黄海湿地，是丹顶鹤等候鸟迁徙、停歇的重要区域；丹顶鹤也是国家一级保护野生动物。它的真实特点是迁徙、依存湿地、对干扰敏感。盐城愿意用原创萌宠形象讲它，是想让更多人先看见湿地生态，再学会不投喂、不追赶、不打扰。我们由这些事实提炼“守候、适应、向海”三层设计寓意——这是设计转译，不把它说成古代神话或民俗定论。'
  },
  {
    id: 'culture-milu',
    characterId: 'shaHu',
    agentId: 'sand-fox',
    brandName: '湿地灵鹿',
    speciesName: '麋鹿',
    scientificName: 'Elaphurus davidianus',
    status: '国家一级保护野生动物 · 盐城大丰麋鹿种群',
    oneLine: '从“重回故土”到湿地草滩上的日常，它是我们讲“人与自然共生”的伙伴。',
    facts: [
      '麋鹿是我国特有的大型鹿科动物，因角似鹿、面似马、蹄似牛、尾似驴而被称为“四不像”。',
      '盐城大丰麋鹿国家级自然保护区是麋鹿重要栖息地，保护工作让种群逐步恢复。',
      '麋鹿喜欢湿地草滩与浅水环境，观察时应保持距离，不投喂、不追逐。'
    ],
    designMeaning: '从麋鹿“归来与适应”的故事提炼“归来、好奇、亲近自然”：它带游客看今天的盐城，而不是被当作遥远的符号。',
    boundary: '麋鹿是国家一级保护野生动物；“湿地灵鹿”是品牌角色名，物种原型统一为麋鹿，不把投喂、追逐当成体验项目。',
    sourceKeys: ['miluReserve', 'cityCulture'],
    patterns: [
      /(麋鹿|四不像|灵鹿).*(代表|象征|精神|寓意|文化|为什么|为啥|原型|区别|来历|故事|保护|级别|分布)/,
      /(为什么|为啥|怎么).{0,8}(选|用).{0,4}麋鹿/,
      /(麋鹿).*(和|与).*(丹顶鹤|勺嘴鹬).*(区别|不同|怎么分)/
    ],
    answer: '我们的角色原型是麋鹿（Elaphurus davidianus），国家一级保护野生动物。它因角似鹿、面似马、蹄似牛、尾似驴被称为“四不像”，盐城大丰麋鹿国家级自然保护区是它的重要栖息地。我们提炼“归来、好奇、亲近自然”的设计寓意——这是当代转译，不把它说成古代神话。'
  },
  {
    id: 'culture-spoonbill',
    characterId: 'luoTuo',
    agentId: 'camel',
    brandName: '滩涂灵鹬',
    speciesName: '勺嘴鹬',
    scientificName: 'Calidris pygmaea',
    status: '国家一级保护野生动物 · 盐城条子泥湿地旗舰候鸟',
    oneLine: '嘴巴像小勺子的长途迁徙者，也是我们讲“连接远方、珍惜停留”的讲解员。',
    facts: [
      '勺嘴鹬最醒目的特征是黑色、勺状的嘴，体型小巧，在滩涂浅水处觅食。',
      '盐城条子泥湿地是勺嘴鹬迁徙途中的重要停歇地，潮汐与滩涂为它提供食物。',
      '勺嘴鹬是长途迁徙候鸟，不是留鸟；观鸟需要保持距离，不进入未开放滩涂。'
    ],
    designMeaning: '从勺嘴鹬的长途迁徙与滩涂停歇提炼“连接远方、珍惜停留、尊重节律”：它把盐城放进更大的候鸟迁徙网络。',
    boundary: '勺嘴鹬是国家一级保护野生动物；它是迁徙候鸟，不能写成“常年留在盐城的本地鸟”；萌宠形象为原创设计。',
    sourceKeys: ['spoonbill', 'cityCulture'],
    patterns: [
      /(勺嘴鹬|小勺子|灵鹬).*(代表|象征|精神|寓意|文化|为什么|为啥|原型|来历|故事|保护|级别|迁徙|分布)/,
      /(为什么|为啥|怎么).{0,8}(选|用).{0,4}勺嘴鹬/,
      /勺嘴鹬.*(是|是不是).{0,12}(留鸟|候鸟|本地|野生|湿地|丹顶鹤)/
    ],
    answer: '我们采用勺嘴鹬（Calidris pygmaea）作为“连接远方”的角色原型，国家一级保护野生动物。它最醒目的特征是黑色勺状嘴，盐城条子泥湿地是它迁徙途中的重要停歇地。需要说清楚：勺嘴鹬是长途迁徙候鸟，不是常年留在盐城的留鸟；观鸟要不进入未开放滩涂、不打扰觅食。'
  }
]

function sourceList(keys) {
  return (keys || []).map(key => SOURCES[key]).filter(Boolean).map(item => ({
    title: item.title,
    publisher: item.publisher,
    date: item.date || '',
    url: item.url
  }))
}

function forUI() {
  return DOSSIERS.map(item => ({
    id: item.id,
    brandName: item.brandName,
    speciesName: item.speciesName,
    scientificName: item.scientificName,
    status: item.status,
    oneLine: item.oneLine,
    designMeaning: item.designMeaning,
    boundary: item.boundary,
    sourceText: sourceList(item.sourceKeys).map(source => `${source.publisher}${source.date ? ' ' + source.date : ''}`).slice(0, 2).join('；')
  }))
}

function answerFor(question) {
  const text = String(question || '')
  const dossier = DOSSIERS.find(item => item.patterns.some(pattern => pattern.test(text)))
  if (!dossier) return null
  return {
    source: 'grounded-knowledge',
    type: 'FACT',
    answer: dossier.answer,
    knowledgeIds: [dossier.id],
    evidence: 'curated_cultural_fact',
    quality_gate: 'CULTURAL_FACT',
    sources: sourceList(dossier.sourceKeys),
    cultureBoundary: dossier.boundary,
    agentId: dossier.agentId,
    character: dossier.characterId
  }
}

module.exports = { DOSSIERS, SOURCES, answerFor, forUI }