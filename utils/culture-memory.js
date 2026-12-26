// 行程文化记忆层：把每个景点压缩成“一个关键词 + 一句记忆钩子”，
// 让游客在 3 秒内抓住这条线的画面顺序；文化事实均来自盐城公开资料与项目知识库。
const COLORS = {
  salt: { short: '白', tag: '白色海盐' },
  wetland: { short: '绿', tag: '绿色湿地' },
  red: { short: '红', tag: '红色铁军' },
  ocean: { short: '蓝', tag: '蓝色海洋' },
  flower: { short: '彩', tag: '彩色花海' },
  night: { short: '夜', tag: '夜色灯火' },
  all: { short: '四色', tag: '四色盐城' },
  future: { short: '新', tag: '未来产业' },
  taste: { short: '味', tag: '味觉记忆' }
}

const MEMORY = {
  'xixia-tombs': {
    keyword: '盐晶',
    color: 'salt',
    hook: '一把盐晶，立成一座馆',
    line: '先看白色多面体屋顶——像一堆散落的盐结晶；进馆记住四步：取卤、淋卤、煎炼、结晶。',
    char: '盐'
  },
  zhenbeibao: {
    keyword: '铁军',
    color: 'red',
    hook: '一座馆，记住“史—址—碑”',
    line: '1941 年 1 月 25 日新四军在盐城重建军部；先主馆看史，再去泰山庙旧址，最后看建军广场大铜马。',
    char: '铁'
  },
  'ningxia-museum': {
    keyword: '四色',
    color: 'all',
    hook: '一馆看懂盐城的四种颜色',
    line: '白色海盐、绿色湿地、红色铁军、蓝色海洋——先记住“白绿红蓝”，再看盐城两千年。',
    char: '城'
  },
  'helan-mountain': {
    keyword: '等鹤',
    color: 'wetland',
    hook: '来盐城，看一只鹤的背影',
    line: '每年 11 月至次年 3 月丹顶鹤在此越冬；在观鸟屋或水禽湖用望远镜看，不追、不喂、不打扰。',
    char: '鹤'
  },
  'tiange-lake': {
    keyword: '麋鹿',
    color: 'wetland',
    hook: '别省观光车，坐进去看鹿群',
    line: '园区很大，坐观光车进半散养区才看得到成群麋鹿在草滩与芦苇间奔跑；偶遇鹿群别下车追。',
    char: '鹿'
  },
  shapotou: {
    keyword: '潮汐树',
    color: 'wetland',
    hook: '先查潮汐表，再找潮汐树',
    line: '退潮后泥滩上的水道像一棵棵大树；11 月至次年 3 月看候鸟，夏秋在安全区域赶海。',
    char: '潮'
  },
  'helan-rock-painting': {
    keyword: '灯笼',
    color: 'night',
    hook: '白墙黛瓦，红灯笼映在水里',
    line: '傍晚亮灯后从石桥看河面倒影；盐镇水街免费逛，节假日错峰，顺路可连海盐博物馆。',
    char: '灯'
  },
  shahu: {
    keyword: '芦荡',
    color: 'wetland',
    hook: '坐船钻一次芦荡迷宫',
    line: '芦苇把湖面切成纵横水道；傍晚去东晋水城看鱼灯，把节奏放慢。',
    char: '芦'
  },
  'jinsha-island': {
    keyword: '九河',
    color: 'wetland',
    hook: '九条河汇成一湖，转身上岸听淮剧',
    line: '航拍才看得出“九龙戏珠”的水网；看完湿地进淮剧小镇，18 个场景按《小镇》复原。',
    char: '戏'
  },
  'xige-winery': {
    keyword: '郁金香',
    color: 'flower',
    hook: '三千万株郁金香，是盐城春天的颜色',
    line: '春看郁金香，夏看玫瑰百合，冬有室内花市；不同季节花不同，出发前查官方花期。',
    char: '花'
  },
  shuidonggou: {
    keyword: '古盐河',
    color: 'salt',
    hook: '没有围墙的“古盐运露天博物馆”',
    line: '古盐运河、老闸口与青石板街留在原地；先看河道，再沿街慢慢走。',
    char: '堰'
  },
  'yellow-river-canyon': {
    keyword: '串场河',
    color: 'salt',
    hook: '一条河，串起百里盐场',
    line: '它不是普通的河，是盐城最早的经济动脉；沿河步道和桥梁最适合傍晚散步。',
    char: '河'
  },
  'tengger-desert': {
    keyword: '候鸟',
    color: 'ocean',
    hook: '582 公里海岸线，是候鸟的家',
    line: '4553 平方公里沿海滩涂，占江苏全省滩涂约七成；滩涂随潮汐变，鸟群随季节来。',
    char: '滩'
  },
  '66-highway': {
    keyword: '一号路',
    color: 'ocean',
    hook: '一条贴着黄海开的路',
    line: '风车、海堤、滩涂和候鸟一路排开；自驾慢慢停，拍照别占行车道。',
    char: '路'
  },
  'lanshan-park': {
    keyword: '夜水街',
    color: 'night',
    hook: '把水街留到傍晚，看灯亮起来',
    line: '红灯笼、石桥、画舫倒影，是盐城最容易被记住的夜景；免费逛，晚间错峰。',
    char: '夜'
  },
  'green-lowcarbon-park': {
    keyword: '低碳沙盘',
    color: 'future',
    hook: '风、光、氢、储，一块沙盘看懂绿色未来',
    line: '先看“风、光、氢、储、智、海、农”数字沙盘，再体验低碳步行者和碳足迹互动；参观以园区开放日或预约为准。',
    char: '碳'
  },
  'digital-vision-base': {
    keyword: '数字人',
    color: 'future',
    hook: '3分钟生成一个数字人，MR里走进画中',
    line: '在盐城数谷看AI短视频车间、XR拍摄和MR艺术漫游；体验项目以基地当日预约和接待安排为准。',
    char: '数'
  },
  'yancheng-digital-park': {
    keyword: '算力',
    color: 'future',
    hook: '东数绿算，楼宇里藏着城市的大脑',
    line: '看数梦小镇与研发楼群的天际线，知道大数据、人工智能和机器人产业在盐城哪里集聚；办公区不对外开放。',
    char: '算'
  },
  'yancheng-eco-tech-city': {
    keyword: '环保城',
    color: 'future',
    hook: '把烟气、污水和固废变成一门产业',
    line: '盐城环保科技城聚焦烟气治理、水处理、土壤修复和固废资源化；先去园区公共区域或预约开放活动，不闯企业厂区。',
    char: '环'
  },
  'low-altitude-center': {
    keyword: '低空',
    color: 'future',
    hook: '无人机从展厅起飞，城市多了一双天眼',
    line: '在盐城市低空飞行服务中心看调度大屏和应急/巡检/植保场景；模拟飞行和实操以预约及现场空域、天气安排为准。',
    char: '飞'
  },
  'tongwei-solar-yancheng': {
    keyword: '光伏',
    color: 'future',
    hook: '一块电池板，从5G工厂走向零碳',
    line: '通威太阳能科技盐城基地用5G产线、AGV小车和AOI视觉检测生产光伏组件；厂区参观须通过官方开放日或科普研学预约。',
    char: '光'
  },
  'yueda-kia-factory': {
    keyword: '智造',
    color: 'future',
    hook: '机器人手臂起落，一辆车从钢板变成整车',
    line: '悦达起亚盐城智能智造工厂的冲压、焊装、涂装、总装车间展示汽车智造流程；参观须经企业或研学团队预约，不自行进入厂区。',
    char: '车'
  },
  'yancheng-science-museum': {
    keyword: '科技馆',
    color: 'future',
    hook: '在“湿地与海洋”里，把候鸟和滩涂玩明白',
    line: '盐城科技馆适合亲子研学和雨天室内备选；常设展厅、闭馆日和预约方式以科技馆官方公告为准。',
    char: '科'
  },
  dayangwan: {
    keyword: '登瀛阁',
    color: 'flower',
    hook: '登高看湾，春天再看一场樱花',
    line: '大洋湾适合半日慢游：登瀛阁看水湾、春季看樱花，长乐水世界与唐渎里按季节和当日公告开放。',
    char: '湾'
  },
  'european-street': {
    keyword: '欧风街',
    color: 'night',
    hook: '钟楼、湖面和盐立方，把夜晚点亮',
    line: '傍晚到聚龙湖畔的欧风花街，顺着水岸看钟楼和灯光，再连逛串场之眼；游船与店铺营业以当日为准。',
    char: '街'
  },
  'zhuxi-ancient-town': {
    keyword: '珠溪桥',
    color: 'night',
    hook: '青石板与水巷，古镇夜色慢慢走',
    line: '珠溪古镇适合傍晚到夜里逛：珠溪桥、水巷和文昌阁亮灯后更有画面；演艺与展馆开放以景区公告为准。',
    char: '镇'
  },
  'huanghai-forest': {
    keyword: '水杉',
    color: 'wetland',
    hook: '坐小火车钻进黄海边的森林',
    line: '黄海森林公园看水杉林、观鸟塔和湿地长廊；园内交通与项目开放以景区当日公告为准。',
    char: '林'
  },
  xinlongli: {
    keyword: '新弄里',
    color: 'night',
    hook: '老盐仓改成的街区，晚上最热闹',
    line: '新弄里适合晚饭后逛：老建筑、餐饮和夜间灯光连成一片，店铺营业时间以现场为准。',
    char: '弄'
  },
  'zhulin-hotel': {
    keyword: '老盐栈',
    color: 'night',
    hook: '竹林大饭店里藏着一座民俗博物馆',
    line: '竹林大饭店（盐城民俗博物馆）把老盐城生活场景装进一栋楼；参观与餐饮营业以现场公告为准。',
    char: '俗'
  },
  'nongmin-street': {
    keyword: '夜宵',
    color: 'taste',
    hook: '榆河路的灯一亮，盐城人的夜宵才开始',
    line: '农民街夜市适合傍晚后去，边走边挑本地小吃；点餐前确认价格、分量和忌口。',
    char: '宵'
  },
  'xixi-tianxianyuan': {
    keyword: '天仙缘',
    color: 'night',
    hook: '董永七仙女的传说落在西溪夜色里',
    line: '西溪天仙缘景区把海盐文化与爱情传说完在一起；演艺场次和夜游开放以景区公告为准。',
    char: '缘'
  },
  'chuanchang-eye': {
    keyword: '串场之眼',
    color: 'night',
    hook: '一座桥把老盐河和现代夜景缝在一起',
    line: '串场之眼适合傍晚散步，看桥体灯光与河面倒影；亮灯时间以现场安排为准。',
    char: '眼'
  },
  'anfeng-ancient-town': {
    keyword: '安丰盐场',
    color: 'salt',
    hook: '七里长街，盐商故事还在青石板上',
    line: '安丰古镇适合慢慢逛：明清古街、盐运记忆和市井生活连在一起，部分展馆单独开放。',
    char: '丰'
  },
  'hand-grabbed-lamb': {
    keyword: '八大碗',
    color: 'taste',
    hook: '一桌八大碗，是盐城人的待客礼',
    line: '把地方味道排进正餐，点餐前确认价格与分量，按同行人忌口选择。'
  },
  'lamb-noodles': {
    keyword: '鱼汤面',
    color: 'taste',
    hook: '一碗汤白如奶的东台鱼汤面',
    line: '到东台或市区老店，先喝一口汤再动筷。'
  },
  'eight-treasure-tea': {
    keyword: '藕粉圆',
    color: 'taste',
    hook: '糯里透甜的一颗建湖藕粉圆',
    line: '吃完咸鲜的八大碗，用一颗藕粉圆收尾。'
  },
  'yinchuan-spicy-paste': {
    keyword: '大糕',
    color: 'taste',
    hook: '薄如纸的阜宁大糕，一片一片撕着吃',
    line: '甜而不腻，适合当路上小点心；买前看生产日期。'
  },
  'wu-zhong-noodles': {
    keyword: '鸡蛋饼',
    color: 'taste',
    hook: '街头的盐城鸡蛋饼，是本地人的早晨',
    line: '赶早班车前，来一份热乎的鸡蛋饼。'
  },
  'zhongwei-haozimian': {
    keyword: '射阳米',
    color: 'taste',
    hook: '黄海边的米香，一碗射阳大米',
    line: '米饭也能成为旅途记忆，配本地家常菜更香。'
  },
  'dawukou-tofu': {
    keyword: '大闸蟹',
    color: 'taste',
    hook: '秋天的大纵湖螃蟹，膏黄正当时',
    line: '秋季限定，点前确认时价与分量。'
  }
}

const ORDINALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

function buildChant(keywords) {
  const list = (keywords || []).filter(Boolean)
  if (!list.length) return ''
  if (list.length === 1) return '这趟只记一个画面：' + list[0]
  if (list.length <= 5) return list.map((word, index) => ORDINALS[index] + '看' + word).join('，')
  return list.slice(0, 4).map((word, index) => ORDINALS[index] + '看' + word).join('，') + '……一共记住 ' + list.length + ' 个画面'
}

function decorateItem(item) {
  if (!item) return item
  const key = item.knowledgeId || item.id
  const memory = MEMORY[key] || MEMORY[item.id]
  if (!memory) return item
  const color = COLORS[memory.color] || COLORS.salt
  return Object.assign({}, item, {
    memory: Object.assign({}, memory, { short: color.short, tag: color.tag })
  })
}

function buildMemoryLayer(plan) {
  if (!plan || !Array.isArray(plan.days)) return plan
  if (plan.locale && plan.locale !== 'zh-CN') return plan
  const stops = []
  const seen = {}
  const stopAlias = { 'helan-rock-painting': 'lanshan-park' }
  const days = plan.days.map(day => {
    const items = (day.items || []).map(item => {
      const next = decorateItem(item)
      const stopKey = next && (stopAlias[next.id] || next.id)
      if (next && next.type === 'attraction' && next.memory && !seen[stopKey]) {
        seen[stopKey] = true
        stops.push({
          order: stops.length + 1,
          id: next.id,
          name: next.name,
          keyword: next.memory.keyword,
          color: next.memory.color,
          short: next.memory.short,
          tag: next.memory.tag,
          hook: next.memory.hook,
          line: next.memory.line
        })
      }
      return next
    })
    const daySeen = {}
    const dayKeywords = items.filter(item => {
      const stopKey = item && (stopAlias[item.id] || item.id)
      if (item.type !== 'attraction' || !item.memory || daySeen[stopKey]) return false
      daySeen[stopKey] = true
      return true
    }).map(item => item.memory.keyword)
    return Object.assign({}, day, {
      items,
      memoryLine: dayKeywords.length ? dayKeywords.join(' → ') : ''
    })
  })
  const colors = []
  stops.forEach(stop => {
    if (!colors.some(c => c.color === stop.color)) {
      colors.push({ color: stop.color, short: stop.short, tag: stop.tag })
    }
  })
  const keywords = stops.map(stop => stop.keyword)
  const lensLabel=plan.constraints&&plan.constraints.cityLensLabel||''
  const memory = {
    version: '2026.12-memory-v1',
    title: stops.length ? '记住 ' + stops.length + ' 个画面，就记住了这趟盐城' : '先记住盐城的四种颜色',
    subtitle: lensLabel ? `按「${lensLabel}」把每个停留点压成一个画面；路上默念一遍口诀，再点开听 30 秒 AI 文化讲解。` : '每个景点先压成一个画面；路上默念一遍口诀，再点开听 30 秒 AI 文化讲解。',
    chant: buildChant(keywords),
    colors,
    stops,
    aiStory: '',
    aiStoryLoading: false
  }
  return Object.assign({}, plan, { days, memory })
}

module.exports = { COLORS, MEMORY, buildChant, buildMemoryLayer }