// 鹤鸣盐城 · 风物扩充资料（2026-12-25）
// 新增现代文旅场景、美食街与更多盐城味道，并为已有景点/美食补充多角度实景图。
// 图片来源均为公开可核实的实景报道/图库页面，仅用于非商业竞赛展示；版权归原作者/原发布机构所有。
// 资料整合说明见 docs/盐城文旅资料整合_20261225.md。
const LICENSE = '仅用于非商业竞赛展示，版权归原作者/原发布机构所有'

function photo(url, credit, sourceUrl) {
  return { url, credit, sourceUrl, license: LICENSE }
}

const extraAttractions = [
  {
    id: 'dayangwan',
    name: { 'zh-CN': '大洋湾生态旅游景区', 'en-US': 'Dayang Bay Ecological Scenic Area', ar: 'منتجع دايانغوان' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐城近郊的生态度假湾：登瀛阁登高、春季樱花、长乐水世界与唐渎里街区，一次装下自然和现代游乐。',
    suitableFor: ['亲子', '赏花', '夜游', '休闲度假'],
    duration: '3-5小时',
    preferredVisit: 'afternoon',
    tags: ['现代文旅', '登瀛阁', '樱花', '长乐水世界', '亲子'],
    transport: '位于亭湖区南洋镇，紧邻盐城机场方向，建议自驾或打车前往，可与市区晚餐组合。',
    tips: '樱花、水世界与夜游项目季节/时段不同，开放与票价以大洋湾景区当日公告为准。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/reaIGOpbb8',
    imageCredit: '公开实景图（大洋湾景区/遇见盐城）',
    imageSourceUrl: 'http://www.qinghailong.com/news/04232404232020.html',
    imageLicenseNote: LICENSE,
    source: '盐城市文化广电和旅游局“必玩”名录；携程盐城必打卡景点榜；盐城文旅公开报道',
    photos: [
      photo('https://aka.doubaocdn.com/l/SoZJ5U2N9G', '公开实景图（盐城大洋湾樱花林）', 'http://m.toutiao.com/group/7704907397827002930/'),
      photo('https://aka.doubaocdn.com/l/vNb4MO3v2h', '盐城文旅/新浪公开实景图（大洋湾樱花大道）', 'https://k.sina.cn/article_3733965085_de8fc91d019013keq.html')
    ]
  },
  {
    id: 'european-street',
    name: { 'zh-CN': '欧风花街（聚龙湖景区）', 'en-US': 'European Flower Street', ar: 'شارع الزهور الأوروبي' },
    city: '盐城市区',
    category: 'modern',
    intro: '聚龙湖畔的欧式风情街区，钟楼、水岸、盐立方与夜间灯光连成一片，是盐城现代夜游的代表场景。',
    suitableFor: ['夜游', '拍照', '情侣', '城市漫步'],
    duration: '1.5-3小时',
    preferredVisit: 'evening',
    tags: ['现代文旅', '夜游', '聚龙湖', '盐立方', '欧式街区'],
    transport: '位于盐南高新区聚龙湖景区，市区公交/打车方便，建议傍晚到，连逛欧风花街与串场之眼。',
    tips: '开放式街区，夜间餐饮与游船以商家/景区当日公告为准；节假日停车较紧张。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/TBmJoU9UV6',
    imageCredit: '视觉中国/VCG（欧风花街夜景实景）',
    imageSourceUrl: 'https://www.vcg.com/creative-image/6785195',
    imageLicenseNote: LICENSE,
    source: '盐城市文化广电和旅游局“必玩”名录；盐阜大众报“畅游盐城六必榜”；携程社区公开游记',
    photos: [
      photo('https://aka.doubaocdn.com/l/tuf7lDYlal', '图虫摄影师/图虫创意（欧风花街夜景）', 'https://stock.tuchong.com/image/detail/836075805828972593'),
      photo('https://aka.doubaocdn.com/l/27A1XULBVZ', '携程社区用户实拍（欧风花街夜景）', 'http://m.ctrip.com/webapp/you/community/detail?articleId=3981332')
    ]
  },
  {
    id: 'zhuxi-ancient-town',
    name: { 'zh-CN': '珠溪古镇（伍佑）', 'en-US': 'Zhuxi Ancient Town', ar: 'بلدة تشوتشي القديمة' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐城南郊的千年古镇：青石板、珠溪桥、文昌阁与海盐市井，夜里灯影落在河面，白天可以慢慢逛古镇和吃伍佑醉螺。',
    suitableFor: ['古镇', '夜游', '汉服拍照', '亲子'],
    duration: '2-3小时',
    preferredVisit: 'evening',
    tags: ['古镇', '海盐文化', '夜游', '伍佑', '非遗'],
    transport: '位于盐南高新区伍佑街道，市区自驾约20分钟；可与聚龙湖、欧风花街串成南线夜游。',
    tips: '古镇免费开放；文昌阁等点位是否预约、夜间演艺以景区当日公告为准。',
    agentId: 'camel',
    image: 'https://aka.doubaocdn.com/l/Kc7YrSOVqT',
    imageCredit: '视觉中国/VCG（伍佑珠溪古镇夜景）',
    imageSourceUrl: 'https://www.vcg.com/creative-image/zuiluo/',
    imageLicenseNote: LICENSE,
    source: '盐城市人民政府《盐南高新区文商旅体融合激活假日经济》；南京晨报《盐城珠溪古镇与聚龙湖景区》',
    photos: [
      photo('https://aka.doubaocdn.com/l/L8cnASVOim', '去哪儿用户实拍（珠溪古镇水巷）', 'https://travelnews.qunar.com/ugc/yancheng-wuzhu-ancient-town-free'),
      photo('https://aka.doubaocdn.com/l/myAU8f2I9m', '公开实景图（珠溪古镇夜景）', 'https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E5%8F%A4%E9%95%87/')
    ]
  },
  {
    id: 'huanghai-forest',
    name: { 'zh-CN': '黄海森林公园', 'en-US': 'Huanghai Forest Park', ar: 'حديقة غابة هوانغهاي' },
    city: '东台',
    category: 'modern',
    intro: '东台沿海的大型森林度假地：水杉林、观鸟塔、空中栈道与湿地长廊，四季颜色不同，是盐城“绿”的另一面。',
    suitableFor: ['森林徒步', '亲子', '摄影', '避暑'],
    duration: '3-5小时',
    preferredVisit: 'morning',
    tags: ['现代文旅', '森林', '水杉', '观鸟', '亲子'],
    transport: '位于东台市沿海，距盐城市区较远，建议自驾并和条子泥、黄海一号公路组合成东台一日线。',
    tips: '园区较大，可乘观光车/租车；红杉季与观鸟季客流集中，开放与门票以景区公告为准。',
    agentId: 'rock-goat',
    image: 'https://aka.doubaocdn.com/l/bfCMBGeOHU',
    imageCredit: '荔枝新闻（黄海国家森林公园实景）',
    imageSourceUrl: 'https://m.jstv.com/photo/2024/9/24/1288152877291118592.html',
    imageLicenseNote: LICENSE,
    source: '携程盐城必打卡景点榜；盐城市文化广电和旅游局“必玩”名录；盐城文旅公开报道',
    photos: [
      photo('https://aka.doubaocdn.com/l/QKU1cczzUF', '人民图片/人民网（东台黄海森林秋色）', 'http://vip.people.com.cn/albumsDetail?aid=1274605'),
      photo('https://aka.doubaocdn.com/l/koxOiF3806', '视觉中国/VCG（黄海森林公园晨雾）', 'https://www.vcg.com/creative-image/54588880/')
    ]
  },
  {
    id: 'xinlongli',
    name: { 'zh-CN': '新弄里', 'en-US': 'Xinlongli Block', ar: 'حي شينلونغلي' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐城年轻人的潮流街区：霓虹天幕、创意市集、餐饮酒吧与赛事“第二现场”，适合晚上来感受城市活力。',
    suitableFor: ['夜游', '美食', '朋友聚会', '市集'],
    duration: '1.5-3小时',
    preferredVisit: 'evening',
    tags: ['现代文旅', '夜经济', '市集', '美食街区'],
    transport: '位于盐南高新区人民路/海洋路一带，市区打车方便，可与欧风花街、串场之眼组合夜游。',
    tips: '街区以餐饮、酒吧和市集为主，营业时间各家不同；活动与停车以现场为准。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/NNb3ATQ1B1',
    imageCredit: '携程社区用户实拍（新弄里夜景）',
    imageSourceUrl: 'http://m.ctrip.com/webapp/you/community/detail?articleId=113393589',
    imageLicenseNote: LICENSE,
    source: '盐城市文化广电和旅游局“必玩”名录；我苏网、盐城新闻网夜经济报道',
    photos: [
      photo('https://aka.doubaocdn.com/l/9vQ7VQXwoV', '公开实景图（新弄里天幕街区）', 'https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E6%96%B0%E5%BC%84%E9%87%8Cspace%E9%85%92%E5%90%A7/'),
      photo('https://aka.doubaocdn.com/l/UIWfc8lwWi', '公开实景图（新弄里广场）', 'https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E6%96%B0%E5%BC%84%E9%87%8Cspace%E9%85%92%E5%90%A7/')
    ]
  },
  {
    id: 'zhulin-hotel',
    name: { 'zh-CN': '竹林大饭店（盐城民俗博物馆）', 'en-US': 'Zhulin Hotel · Yancheng Folk Museum', ar: 'فندق تشولين' },
    city: '盐城市区',
    category: 'street',
    intro: '建军路商圈里一栋“装得下老盐城”的美食文化综合体：一二层小吃档口，三四层正餐，五层非遗，六层空中花园。',
    suitableFor: ['美食街', '怀旧拍照', '亲子', '一站式尝鲜'],
    duration: '1.5-2.5小时',
    preferredVisit: 'lunch',
    tags: ['美食街', '盐城民俗博物馆', '老字号', '建军路'],
    transport: '位于亭湖区建军路商圈，市区步行/打车方便；逛完可顺路看建军路夜景。',
    tips: '内部为餐饮与民俗场景综合体，各档口营业不同；想拍复古照片建议避开饭点高峰。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/8WdPn8X0Ny',
    imageCredit: '公开实景图（竹林大饭店中庭）',
    imageSourceUrl: 'http://mp.weixin.qq.com/s?__biz=MzUxNzkzNTg3Mg==&idx=6&mid=2247929405&sn=9ee1de75a617e4335aa2e4b6212d7201',
    imageLicenseNote: LICENSE,
    source: '盐城新闻网《一栋楼，装得下整座老盐城》（2026-12-14）；东方网《盐城市亭湖区：烟火气里“潮”出新消费》',
    photos: [
      photo('https://aka.doubaocdn.com/l/6HGZJc0Zpo', '现代快报/凤凰网（竹林大饭店内景）', 'http://ishare.ifeng.com/c/s/v002g0kHqX0s4tjiwtGlD6K--c2zkkw0VEaw--ceT34mOUV--0__'),
      photo('https://aka.doubaocdn.com/l/f3OnWOFzFL', '视觉中国/VCG（竹林大饭店复古场景）', 'https://www.vcg.com/creative-image/zhuyan/')
    ]
  },
  {
    id: 'nongmin-street',
    name: { 'zh-CN': '农民街夜市（榆河路）', 'en-US': 'Nongmin Street Night Market', ar: 'سوق شارع نونغمن الليلي' },
    city: '盐城市区',
    category: 'street',
    intro: '盐城烟火气最旺的夜间小吃街之一：约1200米、200多家摊铺，从鸡蛋饼、梅花糕到全国各地小吃一路吃过去。',
    suitableFor: ['夜市', '小吃', '朋友聚餐', '城市烟火气'],
    duration: '1-2小时',
    preferredVisit: 'evening',
    tags: ['美食街', '夜市', '小吃', '老字号'],
    transport: '位于亭湖区榆河路（西起开放大道），市区打车/公交方便；建议晚上7点后去，边走边吃。',
    tips: '夜市人多车多，注意财物与交通；各摊营业时间不同，以现场为准。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/oI3vgROijU',
    imageCredit: '学习强国盐城学习平台（农民街俯瞰实景）',
    imageSourceUrl: 'https://article.xuexi.cn/articles/index.html?art_id=8936312817579521683',
    imageLicenseNote: LICENSE,
    source: '盐城新闻网《盐之有味｜盐城“农民街”：烟火气的原产地》；扬州网《江苏亭湖“夜经济”点亮城市幸福感》',
    photos: [
      photo('https://aka.doubaocdn.com/l/gn8xUSxQtk', '微信公众号“亭湖发布”（农民街夜市）', 'http://mp.weixin.qq.com/s?__biz=MzU0Mjg1NDE3NQ==&idx=1&mid=2247502404&sn=0d267f94d4ce30818f927cfb7d61b47f'),
      photo('https://aka.doubaocdn.com/l/olwA5zRXic', '美篇用户实拍（农民街夜市）', 'https://www.meipian.cn/5ja33j3p')
    ]
  },
  {
    id: 'xixi-tianxianyuan',
    name: { 'zh-CN': '西溪天仙缘景区', 'en-US': 'Xixi Tianxianyuan Scenic Area', ar: 'منطقة شيشي تيانشيان يوان' },
    city: '东台',
    category: 'modern',
    intro: '东台西溪的“董永七仙女”文化地标：古镇水街、犁木街、海盐文化与夜间实景演出，适合东台线里安排半天到一晚。',
    suitableFor: ['古镇', '夜游', '文化演艺', '亲子'],
    duration: '2-4小时',
    preferredVisit: 'afternoon',
    tags: ['现代文旅', '古镇', '非遗传说', '夜游'],
    transport: '位于东台市西溪旅游文化景区，可从盐城市区自驾或高铁到东台后打车；与黄海森林公园组合需留足车程。',
    tips: '西溪古镇街区与收费景区/演出区域不同，演出场次和票价以景区当日公告为准。',
    agentId: 'camel',
    image: 'https://aka.doubaocdn.com/l/o4m3yWxSUU',
    imageCredit: '公开实景图（东台西溪天仙缘景区）',
    imageSourceUrl: 'https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E8%A5%BF%E6%BA%AA%E5%A4%A9%E4%BB%99%E7%BC%98/',
    imageLicenseNote: LICENSE,
    source: '盐阜大众报“畅游盐城六必榜”；盐城市文化广电和旅游局“必玩”名录；东台文旅公开资料',
    photos: [
      photo('https://aka.doubaocdn.com/l/4rUB5Ccy9p', '视觉中国/VCG（西溪古镇犁木街）', 'https://www.vcg.com/creative-image/146851446'),
      photo('https://aka.doubaocdn.com/l/p1SC2en9sc', '公开实景图（西溪天仙缘夜景）', 'http://52maps.com/jingdian/230349.html')
    ]
  },
  {
    id: 'chuanchang-eye',
    name: { 'zh-CN': '串场之眼', 'en-US': 'Chuanchang Eye', ar: 'عين تشوانتشانغ' },
    city: '盐城市区',
    category: 'modern',
    intro: '横跨串场河的“廊桥+商业”新地标：白色眼形桥廊、落日音乐会与微醺市集，是盐城夜晚最出片的水岸场景之一。',
    suitableFor: ['夜游', '拍照', '市集', '城市漫步'],
    duration: '1-2小时',
    preferredVisit: 'evening',
    tags: ['现代文旅', '夜游', '串场河', '廊桥', '市集'],
    transport: '位于盐南高新区串场河畔，市区打车方便；可与欧风花街、聚龙湖步行/短途串联。',
    tips: '廊桥与商业空间开放时间、演出和市集以现场为准；傍晚日落前到可同时拍白天和夜景。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/3ddiRczNlb',
    imageCredit: '盐城新闻网（“串场之眼”夜景实景）',
    imageSourceUrl: 'https://m.ycnews.cn/p/942909.html',
    imageLicenseNote: LICENSE,
    source: '盐城新闻网《每日一景丨盐城：“串场之眼”新地标》；盐城市人民政府《盐南高新区文商旅体融合激活假日经济》',
    photos: [
      photo('https://aka.doubaocdn.com/l/wI5swBw6tF', '视觉中国/VCG（串场之眼夜景）', 'https://www.vcg.com/creative/1526898660.html'),
      photo('https://aka.doubaocdn.com/l/A8tuIbLO3d', '盐城新闻网/我言新闻（串场之眼航拍）', 'http://www.ycnews.cn/2024/10-02/z1zjboP1.html')
    ]
  },
  {
    id: 'anfeng-ancient-town',
    name: { 'zh-CN': '安丰古镇', 'en-US': 'Anfeng Ancient Town', ar: 'بلدة آنفنغ القديمة' },
    city: '东台',
    category: 'modern',
    intro: '东台的中国历史文化名镇：明清古街、盐场市井与安丰盐运记忆，节奏比热门古镇慢，适合和西溪一起走东台人文线。',
    suitableFor: ['古镇', '历史', '慢游', '摄影'],
    duration: '1.5-2.5小时',
    preferredVisit: 'morning',
    tags: ['古镇', '盐运文化', '中国历史文化名镇', '东台'],
    transport: '位于东台市安丰镇，建议自驾或从东台市区打车；可与西溪天仙缘串成东台一日线。',
    tips: '古街为开放式街区，部分展馆/景点单独开放，以现场公告为准。',
    agentId: 'camel',
    image: 'https://aka.doubaocdn.com/l/HtgkbfH7NY',
    imageCredit: '图虫创意（东台安丰古镇实景）',
    imageSourceUrl: 'https://stock.tuchong.com/image/detail/1643352575997902883',
    imageLicenseNote: LICENSE,
    source: '盐城市文化广电和旅游局“必玩”名录；东台文旅公开资料',
    photos: [
      photo('https://aka.doubaocdn.com/l/luIUpslrbM', '图虫创意（安丰古街戏台）', 'https://stock.tuchong.com/image/detail/1385167351473111054'),
      photo('https://aka.doubaocdn.com/l/FeK9aJo7KM', '视觉中国/VCG（安丰古镇牌坊）', 'https://www.vcg.com/creative/1527856122.html')
    ]
  },
  {
    id: 'green-lowcarbon-park',
    name: { 'zh-CN': '盐城绿色低碳科创园', 'en-US': 'Yancheng Green & Low-Carbon Innovation Park', ar: 'حديقة يانتشنغ للابتكار الأخضر منخفض الكربون' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐南高新区的绿色低碳科创园：示范区会客厅用“风、光、氢、储、智、海、农”数字沙盘讲清盐城的新能源版图，还能体验低碳步行者、碳足迹互动，适合看“未来产业”怎么落地。',
    suitableFor: ['科技研学', '未来产业', '绿色低碳', '亲子'],
    duration: '1.5-2.5小时',
    preferredVisit: 'afternoon',
    tags: ['未来产业', '绿色低碳', '数字沙盘', '新能源', '科创园'],
    transport: '位于盐南高新区，建议打车或自驾前往；属于科创园区，散客参观以园区开放日、科普研学或预约安排为准。',
    tips: '园区不是全天候景区，会客厅与互动装置是否开放以园区当日安排为准；参观前先预约确认，不要直接闯入办公区。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/mNXJAkfl6t',
    imageCredit: '现代快报（盐城绿色低碳科创园示范区会客厅实景）',
    imageSourceUrl: 'https://www.yzwb.net/news/yw/202604/t20260424_345465.html',
    imageLicenseNote: LICENSE,
    source: '现代快报/紫牛新闻《开局之年看中国·遇见不一样的江苏》（2026-04-24）；大众网转载',
    photos: [
      photo('https://aka.doubaocdn.com/l/7xbsGGDTe7', '大众网/现代快报（绿色低碳科创园会客厅）', 'http://www.dzwww.com/xinwen/guoneixinwen/202604/t20260424_17666333.htm'),
      photo('https://aka.doubaocdn.com/l/v4MNjRXM6I', '“向绿而行”网络主题宣传/微信公众号（绿色低碳科创园动态沙盘）', 'https://mp.weixin.qq.com/s/oxqVPNCHicMwlJDEq9uDeA'),
      photo('https://aka.doubaocdn.com/l/nOxN32Vleg', '今日头条（西伏河绿色低碳发展示范区会客厅）', 'http://m.toutiao.com/group/7477870701836239371/')
    ]
  },
  {
    id: 'digital-vision-base',
    name: { 'zh-CN': '长三角（盐城）数字视听产业基地', 'en-US': 'Yangtze River Delta (Yancheng) Digital Audio-Visual Base', ar: 'قاعدة الوسائط الرقمية في يانتشنغ' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐南高新区的“盐城数谷”：MR艺术漫游、XR拍摄、AI短视频车间和快速数字人生成，把数字技术与新文旅体验放在同一个空间里，是看盐城数字经济最有画面感的窗口。',
    suitableFor: ['未来产业', '数字经济', '新文旅', '科技研学'],
    duration: '1.5-2小时',
    preferredVisit: 'afternoon',
    tags: ['数字经济', '数字人', 'MR', 'XR', '新文旅'],
    transport: '位于盐南高新区，建议打车或自驾；基地以企业办公、数字内容生产和研学接待为主，散客参观以预约/开放日为准。',
    tips: 'MR/XR体验和数字人产线是否开放取决于当日接待安排，需提前预约确认；不要直播拍摄企业生产画面。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/8Z8xmh0uUg',
    imageCredit: '现代快报/新京报（盐城数谷 MR 体验现场）',
    imageSourceUrl: 'https://m.bjnews.com.cn/detail/1777280851129179.html',
    imageLicenseNote: LICENSE,
    source: '新京报《2026年全国重点媒体盐城行｜“新”潮澎湃，未来已来》（2026-04-27）',
    photos: [
      photo('https://aka.doubaocdn.com/l/8Z8xmh0uUg', '现代快报/新京报（盐城数谷 MR 体验）', 'https://m.bjnews.com.cn/detail/1777280851129179.html'),
      photo('https://aka.doubaocdn.com/l/AbLvCCNu0s', '腾讯新闻（数字视听基地数字人采集阵列）', 'https://view.inews.qq.com/k/20250601A0237M00'),
      photo('https://aka.doubaocdn.com/l/Pt88biIv8l', '搜狐（记者团在数字视听基地体验3D建模）', 'https://www.sohu.com/a/900503441_121835335')
    ]
  },
  {
    id: 'yancheng-digital-park',
    name: { 'zh-CN': '盐城大数据产业园', 'en-US': 'Yancheng Big Data Industrial Park', ar: 'حديقة صناعة البيانات الكبيرة في يانتشنغ' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐南高新区的盐城大数据产业园：聚焦大数据、人工智能和机器人产业，数梦小镇、西伏河科创走廊与高层研发楼组成盐城数字经济的城市天际线。',
    suitableFor: ['未来产业', '数字经济', '城市地标', '科技研学'],
    duration: '1-2小时',
    preferredVisit: 'afternoon',
    tags: ['大数据', '人工智能', '机器人', '数字经济', '城市地标'],
    transport: '位于盐南高新区，公交/打车方便；园区以办公和产业载体为主，建议在公共区域参观或参加开放活动，不进入企业办公区。',
    tips: '园区内部办公区不对外开放，参观以公共区域、展示中心或官方开放日为准；拍摄前留意园区管理提示。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/fQdXHM5Ll2',
    imageCredit: '中新网江苏/盐城市委宣传部（盐城大数据产业园区）',
    imageSourceUrl: 'http://www.js.chinanews.com.cn/news/2022/0321/209543.html',
    imageLicenseNote: LICENSE,
    source: '中新网江苏《盐城以创新为“钥”打开高质量发展之“门”》（2022-03-21）；新浪财经《江苏盐城：以新型工业化催生新质生产力》（2024-03-28）',
    photos: [
      photo('https://aka.doubaocdn.com/l/92Aj5UYaiG', '新浪财经（盐城大数据产业园）', 'https://finance.sina.com.cn/jjxw/2024-03-28/doc-inapwqvq5457458.shtml'),
      photo('https://aka.doubaocdn.com/l/V8skbtUNQH', '美篇用户实拍（数梦小镇夜景）', 'https://www.meipian.cn/54zxyspn'),
      photo('https://aka.doubaocdn.com/l/WUggjaIvKC', 'GDF 设计（数梦小镇文化艺术园区夜景）', 'https://www.gdfarchitects.com/case/161/1078.html')
    ]
  },
  {
    id: 'yancheng-eco-tech-city',
    name: { 'zh-CN': '盐城环保科技城', 'en-US': 'Yancheng Eco-Tech City', ar: 'مدينة يانتشنغ للبيئة والتكنولوجيا' },
    city: '盐城市区',
    category: 'modern',
    intro: '亭湖区的盐城环保科技城：以烟气治理、水处理、土壤修复和固废资源化为特色，集聚环保研发平台与绿色工厂，是看盐城环保产业和绿色制造的主场。',
    suitableFor: ['城市与产业', '环保科技', '绿色制造', '科技研学'],
    duration: '1-2小时',
    preferredVisit: 'afternoon',
    tags: ['环保产业', '绿色制造', '科技园区', '节能降碳'],
    transport: '位于亭湖区，建议打车或自驾前往；园区以企业、研发机构为主，散客参观以开放日、科普研学或预约安排为准。',
    tips: '环保企业厂区、实验室一般不对散客开放；可在园区公共区域了解产业布局，或提前预约开放活动，不编造参观场次。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/0goJxrOABW',
    imageCredit: '亭湖区融媒体中心供图/新浪财经（盐城环保科技城航拍）',
    imageSourceUrl: 'http://finance.sina.cn/2025-07-09/detail-infewcvr2776523.d.html',
    imageLicenseNote: LICENSE,
    source: '新浪财经/亭湖区融媒体中心《盐城亭湖：创新生态聚变 科技产业共荣》（2025-07-09）；中新网江苏《盐城环保科技城：让绿色成为发展“主旋律”》（2023-11-26）',
    photos: [
      photo('https://aka.doubaocdn.com/l/LpwdpFELf1', '新华日报/长三角频道（盐城环保科技城鸟瞰）', 'http://ayacd.yrdcpcn.org.cn/_d3/c18/20241225/i275270.phtml'),
      photo('https://aka.doubaocdn.com/l/YyJibAQQHv', '亭湖区融媒体中心供图/中新网江苏（环保科技城绿色工厂）', 'http://www.js.chinanews.com.cn/news/2023/1126/220267.html')
    ]
  },
  {
    id: 'low-altitude-center',
    name: { 'zh-CN': '盐城市低空飞行服务中心', 'en-US': 'Yancheng Low-Altitude Flight Service Center', ar: 'مركز خدمات الطيران منخفض الارتفاع في يانتشنغ' },
    city: '建湖',
    category: 'modern',
    intro: '建湖低空经济产业园里的盐城市低空飞行服务中心：调度大屏、无人机应急救援/城市巡检/农林植保场景和模拟飞行研学，能直观看到“低空经济”怎么飞进城市日常。',
    suitableFor: ['未来产业', '低空经济', '无人机', '科普研学'],
    duration: '1.5-2.5小时',
    preferredVisit: 'morning',
    tags: ['低空经济', '无人机', '科普研学', '智慧城市'],
    transport: '位于建湖低空经济产业园，依托建湖通用机场；建议从建湖县城打车或自驾，是否接待散客以中心预约/开放日为准。',
    tips: '无人机实操受空域、天气和现场安全安排影响，需提前预约并听从工作人员指挥；不编造飞行场次或体验价格。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/VuK9SyDwhh',
    imageCredit: '凤凰网江苏（盐城市第一中学在低空飞行服务中心研学实景）',
    imageSourceUrl: 'https://js.ifeng.com/c/8x9w4XXqGV5',
    imageLicenseNote: LICENSE,
    source: '凤凰网江苏《以青春之名，赴科技之约》（2026-10-13）；盐城晚报《触摸科技脉搏 感受创新魅力》（2026-10-10）',
    photos: [
      photo('https://aka.doubaocdn.com/l/bU0D4KXeDZ', '今日头条/盐城行（低空飞行服务中心无人机展品）', 'http://m.toutiao.com/group/7633049832050999854/'),
      photo('https://aka.doubaocdn.com/l/D37n6ivV7t', '盐城师范学院（学生无人机实操研学）', 'https://old.yctu.edu.cn/2026/0407/c22a147785/page.htm')
    ]
  },
  {
    id: 'tongwei-solar-yancheng',
    name: { 'zh-CN': '通威太阳能科技盐城基地', 'en-US': 'Tongwei Solar Yancheng Base', ar: 'قاعدة تونغوي للطاقة الشمسية في يانتشنغ' },
    city: '盐城市区',
    category: 'modern',
    intro: '通威太阳能科技盐城基地：全球光伏组件单体规模最大的智慧工厂之一，5G工业互联网、AGV小车和AOI视觉检测把“一块光伏板怎么造出来”讲得很具体。',
    suitableFor: ['未来产业', '光伏', '智能工厂', '工业研学'],
    duration: '1-1.5小时',
    preferredVisit: 'afternoon',
    tags: ['光伏', '智能工厂', '绿色能源', '5G', '工业研学'],
    transport: '位于盐城经济技术开发区，属于企业生产基地，非日常景区；参观以企业或科协发布的开放日、科普研学预约和审核为准。',
    tips: '生产厂区有安全管理要求，不接待未预约散客；能否进入智慧展厅或参观通道，以企业/科普研学组织方当日通知为准。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/mGAUYfBQNo',
    imageCredit: '通威集团官网（通威太阳能科技盐城基地航拍）',
    imageSourceUrl: 'https://www.tongwei.com/news/detail/168331.html',
    imageLicenseNote: LICENSE,
    source: '通威集团官网《通威太阳能科技盐城基地入选2025年江苏省先进级智能工厂名单》；盐城经济技术开发区《速来打卡 科普研学路线“上新”啦》（2024-09-26）',
    photos: [
      photo('https://aka.doubaocdn.com/l/vAade9c0x6', '新浪财经（通威太阳能科技盐城基地智能制造生产线）', 'https://finance.sina.com.cn/money/bond/2024-05-28/doc-inawtvpu5999156.shtml'),
      photo('https://aka.doubaocdn.com/l/q2krPBFOto', '盐城科技/通威（盐城基地厂区入口）', 'https://yancheng.jstec.com.cn/news/202412920527654084')
    ]
  },
  {
    id: 'yueda-kia-factory',
    name: { 'zh-CN': '悦达起亚智能智造工厂', 'en-US': 'Yueda Kia Smart Manufacturing Plant', ar: 'مصنع يوييدا كيا للتصنيع الذكي' },
    city: '盐城市区',
    category: 'modern',
    intro: '悦达起亚盐城智能智造工厂：冲压、焊装、涂装、总装四大车间，焊装车间机器人密度高、自动化率高，是看盐城汽车产业从“制造”走向“智造”的硬核窗口。',
    suitableFor: ['城市与产业', '汽车制造', '智能工厂', '工业研学'],
    duration: '1-1.5小时',
    preferredVisit: 'morning',
    tags: ['汽车制造', '智能工厂', '机器人', '工业研学'],
    transport: '位于盐城经济技术开发区；工厂参观需通过企业或科普研学团队预约，散客不要直接前往厂区。',
    tips: '生产线参观有安全与保密要求，需提前预约并由工作人员带领；接待场次与是否开放以企业/组织方当日通知为准。',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/lyLdKbtdVB',
    imageCredit: '中国环境网/悦达起亚（焊装车间机器人产线实景）',
    imageSourceUrl: 'https://www.cenews.com.cn/news.html?aid=1808095',
    imageLicenseNote: LICENSE,
    source: '盐城经济技术开发区《速来打卡 科普研学路线“上新”啦》（2024-09-26）；现代快报《探秘悦达起亚盐城4.0智能智造工厂》（2024-04-17）',
    photos: [
      photo('https://aka.doubaocdn.com/l/eGCUzEO4jl', '现代快报（悦达起亚盐城智能智造工厂）', 'https://www.xdkb.net/m1/qcyc/j9m11/470000.html'),
      photo('https://aka.doubaocdn.com/l/mGgJkedXEZ', '新华社/头条（悦达起亚全自动汽车生产线）', 'http://m.toutiao.com/group/6492361563163329037/')
    ]
  },
  {
    id: 'yancheng-science-museum',
    name: { 'zh-CN': '盐城市科技馆', 'en-US': 'Yancheng Science and Technology Museum', ar: 'متحف العلوم والتكنولوجيا في يانتشنغ' },
    city: '盐城市区',
    category: 'modern',
    intro: '盐城科技馆：综合性科技馆，常设“湿地与海洋”等展厅，把黄海湿地、滩涂生态和科学原理做成可动手的展项，适合亲子研学和雨天室内备选。',
    suitableFor: ['亲子', '科技研学', '室内', '雨天备选'],
    duration: '2-3小时',
    preferredVisit: 'morning',
    tags: ['科技馆', '亲子', '科普', '湿地与海洋', '室内'],
    transport: '位于盐城市区，公交/打车方便；开放时间、预约方式和票价以盐城科技馆官方公告为准。',
    tips: '闭馆日、节假日开放安排和部分展项预约以科技馆官方公告为准；周末亲子客流较多，建议提前查看官方信息。',
    agentId: 'camel',
    image: 'https://aka.doubaocdn.com/l/kkKKVNqbWU',
    imageCredit: '江苏社科年鉴/盐城市科技馆（科技馆外景）',
    imageSourceUrl: 'https://xianxiao.ssap.com.cn/catalog/detail/id/5017950.html',
    imageLicenseNote: LICENSE,
    source: '盐城市科技馆官网资料；江苏社科年鉴《盐城市科技馆》',
    photos: [
      photo('https://aka.doubaocdn.com/l/Dvg551Wvqw', '公开图（盐城科技馆外观）', 'http://www.ucxinwen.com/index.php/image/17755011910.html'),
      photo('https://aka.doubaocdn.com/l/GyIAivkfDf', '百度百科（盐城市科技馆高清组图）', 'https://baike.baidu.com/pic/%E7%9B%90%E5%9F%8E%E5%B8%82%E7%A7%91%E6%8A%80%E9%A6%86/1554295/1463869176/4e4a20a4462309f73f651ca27b0e0cf3d7cad67b')
    ]
  }
]

const extraFoods = [
  {
    id: 'wuyou-tangmahua',
    name: { 'zh-CN': '伍佑糖麻花', 'en-US': 'Wuyou Sugar Twisted Dough', ar: 'حلوى وويو الملتوية' },
    city: '盐城市区',
    intro: '伍佑古镇的传统名点，形如双龙盘旋，入口酥脆香甜，是盐城人走亲访友的经典伴手礼。',
    culture: '伍佑镇“五云斋”“董大同”等老茶食店经营此物数百年，糖麻花因坯形如绳，本地俗称“油绳”。',
    taste: '酥脆、香甜',
    suitableFor: '伴手礼、下午茶、带回家',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/RvPknIoz8a',
    imageCredit: '公开实景图（伍佑糖麻花）',
    imageSourceUrl: 'https://d-answer.cn/dyzl/227073.html',
    imageLicenseNote: LICENSE,
    source: '本地屋《伍佑糖麻花》；盐城公开美食资料',
    photos: [
      photo('https://aka.doubaocdn.com/l/gcBsxKDbVm', '公开实景图（伍佑糖麻花特写）', 'http://m.toutiao.com/group/7549015150042202659/')
    ]
  },
  {
    id: 'wuyou-zuiluo',
    name: { 'zh-CN': '伍佑醉螺', 'en-US': 'Wuyou Drunken Mud Snails', ar: 'حلزون وويو المنقوع' },
    city: '盐城市区',
    intro: '黄海滩涂泥螺配陈年曲酒腌制，壳软透亮、酒香浓郁、咸鲜回甘，是伍佑最有辨识度的下酒菜。',
    culture: '伍佑醉螺始于明代，百年老字号“合成昌”最有名；2011年入选江苏省级非物质文化遗产。',
    taste: '酒香、咸鲜、爽脆',
    suitableFor: '下酒、佐餐、尝鲜',
    agentId: 'camel',
    image: 'https://aka.doubaocdn.com/l/cEtAaIOgIk',
    imageCredit: '我苏网（伍佑醉螺实景）',
    imageSourceUrl: 'https://m.ourjiangsu.com/news/2026/12/14/1582084675493687296.html',
    imageLicenseNote: LICENSE,
    source: '我苏网《这一口“老滋味”，藏在盐南古镇的烟火里》（2026-12-14）；盐城公开美食资料',
    photos: [
      photo('https://aka.doubaocdn.com/l/PJAy75OuVC', '公开实景图（伍佑醉螺特写）', 'https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E9%86%89%E8%9E%BA/')
    ]
  },
  {
    id: 'longgang-guotie',
    name: { 'zh-CN': '龙冈锅贴', 'en-US': 'Longgang Pan-fried Dumplings', ar: 'فطائر لونغانغ' },
    city: '盐城市区',
    intro: '龙冈老集镇的招牌小吃：大铁锅一圈圈煎出，底部焦脆、馅料多汁，刚出锅时最香。',
    culture: '龙冈老街坊桥口的贾氏锅贴在当地经营多年，是盐城西乡人从小吃到大的街巷味道。',
    taste: '底脆、馅鲜',
    suitableFor: '早餐/下午茶、老街觅食',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/LBaBq0uyjV',
    imageCredit: '搜狐/龙冈贾氏锅贴实拍',
    imageSourceUrl: 'https://www.sohu.com/a/778349011_420849',
    imageLicenseNote: LICENSE,
    source: '搜狐《盐城西乡古镇龙冈老集镇坊桥口贾氏锅贴》；盐城公开美食资料',
    photos: [
      photo('https://aka.doubaocdn.com/l/2GUjYSQp5V', '公开实景图（龙冈锅贴出锅）', 'http://m.toutiao.com/group/7642482105791808036/')
    ]
  },
  {
    id: 'shrimp-huntun',
    name: { 'zh-CN': '虾糠馄饨', 'en-US': 'Shrimp-bran Wonton', ar: 'وونتون قشر الروبيان' },
    city: '盐城市区',
    intro: '盐城市井小吃：虾糠熬汤提鲜，馄饨皮薄馅嫩，汤底自带海味，是水街、竹林大饭店里很受欢迎的一碗。',
    culture: '把海盐产区的虾皮、虾糠入汤，是盐城人把海味放进日常早餐和夜宵的朴素做法。',
    taste: '汤鲜、皮滑',
    suitableFor: '早餐、夜宵、暖胃',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/Ud5tlVM8dx',
    imageCredit: '携程用户实拍（水街八大碗虾糠馄饨）',
    imageSourceUrl: 'https://you.ctrip.com/travels/Yancheng493/4144505.html',
    imageLicenseNote: LICENSE,
    source: '携程游记《执浓香，游水街》；盐城新闻网副刊《虾糠汤馄饨》',
    photos: [
      photo('https://aka.doubaocdn.com/l/VL8VJZx4Jc', '盐城新闻网（虾糠汤馄饨）', 'http://www.ycnews.cn/')
    ]
  },
  {
    id: 'meihuagao',
    name: { 'zh-CN': '梅花糕', 'en-US': 'Plum Blossom Cake', ar: 'كعكة زهرة البرقوق' },
    city: '盐城市区',
    intro: '盐城街头常见的甜口小吃：糯米浆倒进梅花形模具，撒上红枣、果仁、小元宵，外脆里糯。',
    culture: '农民街、竹林大饭店等老街市里常见现做现卖的梅花糕，是很多人记忆里的放学点心。',
    taste: '外脆、内糯、甜香',
    suitableFor: '街头小吃、下午茶',
    agentId: 'sand-fox',
    image: 'https://aka.doubaocdn.com/l/UQaVRRyZe2',
    imageCredit: '大众点评用户实拍（盐城梅花糕）',
    imageSourceUrl: 'http://www.dianping.com/photos/456731952',
    imageLicenseNote: LICENSE,
    source: '大众点评盐城美食；盐城新闻网“农民街”报道',
    photos: [
      photo('https://aka.doubaocdn.com/l/IOENQO7gZU', '公开实景图（梅花糕制作）', 'http://m.toutiao.com/group/7050221264434102791/')
    ]
  }
]

// 已有 15 个景点的多角度实景补充（第一张仍使用原主图）
const existingAttractionPhotos = {
  'xixia-tombs': [
    photo('https://aka.doubaocdn.com/l/vIHfEN3bHg', '新华报业/视觉中国（中国海盐博物馆水景）', 'https://jnews.xhby.net/show/10/SRrYLjpgOsphTbYA'),
    photo('https://aka.doubaocdn.com/l/PA0zaq7JQD', '视觉中国/VCG（中国海盐博物馆晴日外观）', 'https://www.vcg.com/creative/1507421707.html'),
    photo('https://aka.doubaocdn.com/l/elaGQMwuwZ', '公开实景图（中国海盐博物馆航拍）', 'http://tupian.baike.com/507508/41.html?prd=zutu_thumbs')
  ],
  'helan-rock-painting': [
    photo('https://aka.doubaocdn.com/l/W7LgYfTgjo', '视觉中国/VCG（盐镇水街夜景）', 'https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/'),
    photo('https://aka.doubaocdn.com/l/2S6V5F6y3P', '公开实景图（盐镇水街石桥夜景）', 'http://tupian.baike.com/503018/19.html?prd=zutu_thumbs')
  ],
  'helan-mountain': [
    photo('https://aka.doubaocdn.com/l/bbklVmmglj', '蒋晓鹏/IC photo（丹顶鹤湿地）', 'https://m.jstv.com/photo/2025/2/10/1338430833901916160.html'),
    photo('https://aka.doubaocdn.com/l/DcBqQQk6Km', '视觉中国/VCG（盐城丹顶鹤湿地）', 'https://www.vcg.com/creative-image/tinghuqu/')
  ],
  shapotou: [
    photo('https://aka.doubaocdn.com/l/QoDgnqJ3X6', '视觉中国/VCG（条子泥潮汐滩涂）', 'https://www.vcg.com/creative-photo/ZIYOUXINGYUNTU/'),
    photo('https://aka.doubaocdn.com/l/RhgIuxkf6y', '视觉中国/VCG（条子泥风车湿地）', 'https://www.vcg.com/creative-image/yanchengtantu/'),
    photo('https://aka.doubaocdn.com/l/B3WbKKiPJA', '公开实景图（条子泥盐蒿地）', 'https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E6%9D%A1%E5%AD%90%E6%B3%A5%E6%99%AF%E5%8C%BA/')
  ],
  shahu: [
    photo('https://aka.doubaocdn.com/l/2wldaou7MU', '视觉中国/VCG（大纵湖东晋水城航拍）', 'https://www.vcg.com/creative-photo/yancheng/?page=5'),
    photo('https://aka.doubaocdn.com/l/VuUcftiGUJ', '图虫创意（东晋水城夜景）', 'https://stock.tuchong.com/image/detail/1146107959964991531')
  ],
  zhenbeibao: [
    photo('https://aka.doubaocdn.com/l/uepmU6KOnb', '澎湃新闻记者 孙湛 摄（新四军纪念馆雕塑）', 'https://n.eastday.com/mnews/162565569477017438'),
    photo('https://aka.doubaocdn.com/l/AjDJ8LpHr6', '新华社《时政镜距离》（新四军纪念馆展厅）', 'https://news.sina.cn/2023-12-05/detail-imzwxqsx3397908.d.html')
  ],
  shuidonggou: [
    photo('/feature/immersive/scene-caoyan.jpg', '大丰区政府（草堰古盐运集散地实景）', 'https://www.yancheng.gov.cn/')
  ],
  'yellow-river-canyon': [
    photo('/feature/immersive/scene-chuanchang.jpg', '盐城新闻网（串场河水岸实景）', 'https://www.ycnews.cn/')
  ],
  'ningxia-museum': [
    photo('/feature/immersive/scene-museum.jpg', '中新网（盐城市博物馆实景）', 'https://www.chinanews.com.cn/')
  ],
  'lanshan-park': [
    photo('https://aka.doubaocdn.com/l/W7LgYfTgjo', '视觉中国/VCG（盐镇水街夜景）', 'https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/'),
    photo('https://aka.doubaocdn.com/l/2S6V5F6y3P', '公开实景图（盐镇水街石桥夜景）', 'http://tupian.baike.com/503018/19.html?prd=zutu_thumbs')
  ],
  'tengger-desert': [
    photo('/feature/immersive/scene-wetland.jpg', '新华社（黄海湿地风电与候鸟实景）', 'https://www.xinhuanet.com/')
  ],
  '66-highway': [
    photo('https://aka.doubaocdn.com/l/8YesFrVoYI', '公开实景图（黄海旅游1号公路月亮湾段）', 'http://m.toutiao.com/group/7692646322939167272/'),
    photo('https://aka.doubaocdn.com/l/Vz7XoEIRJQ', '公开实景图（黄海1号公路日落滩涂）', 'http://m.toutiao.com/group/7568855669516812800/')
  ],
  'jinsha-island': [
    photo('/feature/immersive/scene-jiulongkou.jpg', '新华社记者 李博 摄（九龙口湿地航拍）', 'https://www.xinhuanet.com/')
  ],
  'tiange-lake': [
    photo('/feature/immersive/scene-milu.jpg', '新华社记者 季春鹏 摄（大丰麋鹿保护区实景）', 'https://www.xinhuanet.com/')
  ],
  'xige-winery': [
    photo('https://aka.doubaocdn.com/l/KAa8VhayEo', '图虫创意（大丰荷兰花海航拍）', 'https://stock.tuchong.com/image/detail/1489171058259001355'),
    photo('https://aka.doubaocdn.com/l/YtxnuAmrDe', '图虫创意（荷兰花海郁金香）', 'https://stock.tuchong.com/image/detail/1396127317746909202')
  ]
}

// 已有 7 道味道的多角度补充
const existingFoodPhotos = {
  'hand-grabbed-lamb': [
    photo('https://aka.doubaocdn.com/l/PsNmw5Wiw9', '现代快报（盐城八大碗宴席）', 'http://m.toutiao.com/group/7331669913696174655/'),
    photo('https://aka.doubaocdn.com/l/huo2xMRUJs', '公开实景图（盐城八大碗）', 'https://www.greentourasia.com/article/jiangsumeishi')
  ],
  'lamb-noodles': [
    photo('https://aka.doubaocdn.com/l/aY0xUQdClq', '公开实景图（东台鱼汤面）', 'https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E9%B1%BC%E6%B1%A4%E9%9D%A2%E7%85%A7%E7%89%87/'),
    photo('https://aka.doubaocdn.com/l/ghlnSTXzvr', '公开实景图（东台鱼汤面）', 'http://m.toutiao.com/group/7709353250922840616/')
  ],
  'eight-treasure-tea': [
    photo('https://aka.doubaocdn.com/l/GbXbZof1Rp', '视觉中国/VCG（建湖藕粉圆）', 'https://www.vcg.com/creative-image/402372/'),
    photo('https://aka.doubaocdn.com/l/PecNK777ZU', '公开实景图（建湖藕粉圆）', 'https://ecywang.com/pic/%E5%BB%BA%E6%B9%96%E8%97%95%E7%B2%89%E5%9C%86%E5%AD%90/')
  ],
  'wu-zhong-noodles': [
    photo('https://aka.doubaocdn.com/l/RT7ep4bz1V', '公开实景图（盐城鸡蛋饼）', 'http://m.guangdong800.com/hairstyle/yanchengjidanbing-7893680.html'),
    photo('https://aka.doubaocdn.com/l/cVOFLVKrWI', '公开实景图（盐城鸡蛋饼）', 'https://app.yc123.com/wap/thread/view-thread/tid/766410')
  ]
}

// 对已有条目做小幅信息订正/更清晰的命名（不改 ID，兼容旧链接）
const existingAttractionPatches = {
  shahu: {
    name: { 'zh-CN': '大纵湖·东晋水城', 'en-US': 'Dazong Lake & Dongjin Water City', ar: 'بحيرة دازونغ ومدينة دونغجين المائية' },
    intro: '大纵湖芦荡迷宫与东晋水城相连：白天坐船钻芦苇荡，傍晚看水城灯火，是盐都水乡的慢节奏代表。',
    tags: ['湖泊', '芦荡迷宫', '东晋水城', '夜游']
  },
  'tiange-lake': {
    name: { 'zh-CN': '中华麋鹿园', 'en-US': 'Milu Park', ar: 'حديقة الميلو' },
    intro: '在大丰麋鹿国家级自然保护区看麋鹿：园区很大，建议坐观光车进半散养区看成群鹿群，冬季还能看脱角后的鹿群。'
  },
  'lanshan-park': {
    name: { 'zh-CN': '盐镇水街·盐田音乐夜市', 'en-US': 'Yanzhen Water Street Night Market', ar: 'سوق شارع المياه الليلي' },
    image: 'https://aka.doubaocdn.com/l/W7LgYfTgjo',
    imageCredit: '视觉中国/VCG（盐镇水街夜景）',
    imageSourceUrl: 'https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/',
    intro: '盐镇水街的夜间版本：盐田音乐夜市、游船、红灯笼与水上戏台，适合晚饭后慢慢逛。',
    tags: ['夜市', '夜游', '盐镇水街', '美食街区']
  }
}

const existingFoodPatches = {
  'hand-grabbed-lamb': {
    culture: '八碗成席，半汤半菜、半荤半素；烩土膘、糯米肉圆、涨蛋糕、红烧刀子鱼等，是盐城待客与团圆饭的底色。'
  }
}

module.exports = { extraAttractions, extraFoods, existingAttractionPhotos, existingFoodPhotos, existingAttractionPatches, existingFoodPatches }