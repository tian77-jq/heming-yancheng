// 盐城主题漫游场景：图片均为官媒/创作者实景照片，页面与文档均标注来源。
// 图片仅用于非商业竞赛展示；纹理路径都在 feature 分包内，每张图 < 260 KB。
const SCENES = [
  {
    id: 'helan-sunset',
    src: '/feature/immersive/scene-helan.jpg',
    lonSpan: 132, latSpan: 66, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社发 汤德宏 摄（丹顶鹤湿地实景）'
  },
  {
    id: 'rock-art',
    src: '/feature/immersive/scene-rock.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -14, yawMax: 14, pitchMin: -12, pitchMax: 12, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：视觉中国/VCG（中国海盐博物馆实景）'
  },
  {
    id: 'xixia',
    src: '/feature/immersive/scene-xixia.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -14, yawMax: 14, pitchMin: -12, pitchMax: 12, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社记者 季春鹏 摄（条子泥湿地实景）'
  },
  {
    id: 'yinchuan-night',
    src: '/feature/immersive/scene-yinchuan.jpg',
    lonSpan: 106, latSpan: 70.67, yawMin: -10, yawMax: 10, pitchMin: -10, pitchMax: 10, defaultFov: 88, fovMin: 64, fovMax: 96,
    photoCredit: '图源：图虫摄影师/图虫创意（大纵湖实景）'
  },
  {
    id: 'n4a',
    src: '/feature/immersive/scene-n4a.jpg',
    lonSpan: 116, latSpan: 77.33, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社时政镜距离（新四军纪念馆航拍实景）'
  },
  {
    id: 'museum',
    src: '/feature/immersive/scene-museum.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -14, yawMax: 14, pitchMin: -12, pitchMax: 12, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：中新网（盐城市博物馆实景）'
  },
  {
    id: 'milu',
    src: '/feature/immersive/scene-milu.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社记者 季春鹏 摄（大丰麋鹿保护区实景）'
  },
  {
    id: 'shuijie',
    src: '/feature/immersive/scene-shuijie.jpg',
    lonSpan: 108, latSpan: 72, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 86, fovMin: 62, fovMax: 94,
    photoCredit: '图源：图行天下/百度百科图片（盐镇水街夜景实景）'
  },
  {
    id: 'jiulongkou',
    src: '/feature/immersive/scene-jiulongkou.jpg',
    lonSpan: 116, latSpan: 77.33, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社记者 李博 摄（九龙口湿地航拍实景）'
  },
  {
    id: 'flower',
    src: '/feature/immersive/scene-flower.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -14, yawMax: 14, pitchMin: -12, pitchMax: 12, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：人民图片（大丰荷兰花海实景）'
  },
  {
    id: 'caoyan',
    src: '/feature/immersive/scene-caoyan.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -14, yawMax: 14, pitchMin: -12, pitchMax: 12, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：大丰区政府（草堰古盐运集散地实景）'
  },
  {
    id: 'chuanchang',
    src: '/feature/immersive/scene-chuanchang.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：盐城新闻网（串场河水岸实景）'
  },
  {
    id: 'wetland',
    src: '/feature/immersive/scene-wetland.jpg',
    lonSpan: 116, latSpan: 77.33, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：新华社（黄海湿地风电与候鸟实景）'
  },
  {
    id: 'coast-road',
    src: '/feature/immersive/scene-coast-road.jpg',
    lonSpan: 112, latSpan: 74.67, yawMin: -12, yawMax: 12, pitchMin: -10, pitchMax: 10, defaultFov: 84, fovMin: 62, fovMax: 94,
    photoCredit: '图源：大丰区政府（黄海一号公路航拍实景）'
  }
]

const HOTSPOTS = [
  {
    id: 'helan-sunset', sceneId: 'helan-sunset', mapKey: 'helan-mountain', short: '鹤', yaw: 0, pitch: 0,
    kicker: '鹤 · 芦苇与晨光', title: '丹顶鹤湿地晨光',
    copy: '盐城黄海湿地是东亚—澳大利西亚候鸟迁徙路上的重要驿站。清晨的芦苇、浅滩与风车构成盐城特有的海岸湿地景观；丹顶鹤等珍禽在此越冬或停歇，观鸟请保持距离、不投喂、不打扰。',
    source: '盐城黄海湿地公开资料；图片：新华社发 汤德宏 摄（实景图）',
    prompt: '让丹顶鹤讲讲盐城黄海湿地', questionLabel: '让丹顶鹤讲讲盐城黄海湿地',
    addItem: { id: 'helan-mountain', type: 'attraction', name: '丹顶鹤湿地' }
  },
  {
    id: 'rock-art', sceneId: 'rock-art', mapKey: 'xixia-tombs', short: '盐', yaw: 0, pitch: 0,
    kicker: '盐 · 一把盐晶立成馆', title: '中国海盐博物馆',
    copy: '中国海盐博物馆位于盐城市区开放大道，基本陈列《海盐华章》从引海制盐、行盐四方、盐政春秋到海盐兴城，讲述盐城因盐而生、因盐而兴的城市脉络；馆外白色多面体像一堆盐的结晶体。',
    source: '中国海盐博物馆官网及公开资料；图片：视觉中国/VCG（实景图）',
    prompt: '让讲解员讲讲中国海盐博物馆的盐晶建筑', questionLabel: '让讲解员讲讲中国海盐博物馆的盐晶建筑',
    addItem: { id: 'xixia-tombs', type: 'attraction', name: '中国海盐博物馆' }
  },
  {
    id: 'xixia', sceneId: 'xixia', mapKey: 'shapotou', short: '滩', yaw: 0, pitch: 0,
    kicker: '滩 · 先查潮汐再看潮汐树', title: '条子泥潮间带',
    copy: '条子泥位于东台沿海，是黄（渤）海候鸟栖息地（第一期）世界自然遗产的重要组成部分。退潮后水道像一棵棵潮汐树，滩涂成为鸻鹬类水鸟觅食的驿站；来之前先查潮汐表。',
    source: '盐城黄海湿地公开资料；图片：新华社记者 季春鹏 摄（实景图）',
    prompt: '让讲解员讲讲条子泥为什么要先查潮汐', questionLabel: '让讲解员讲讲条子泥为什么要先查潮汐',
    addItem: { id: 'shapotou', type: 'attraction', name: '条子泥' }
  },
  {
    id: 'yinchuan-night', sceneId: 'yinchuan-night', mapKey: 'shahu', short: '湖', yaw: 0, pitch: 0,
    kicker: '湖 · 芦荡迷宫与鱼灯', title: '大纵湖落日栈道',
    copy: '大纵湖位于盐都区西南，湖荡、芦苇与木栈道构成慢节奏的水乡黄昏。坐船钻进芦荡迷宫，再去东晋水城看鱼灯；看完落日，再回市区尝一碗东台鱼汤面或盐城八大碗。',
    source: '盐城市人民政府及大纵湖公开资料；图片：图虫摄影师/图虫创意（实景图）',
    prompt: '让讲解员讲讲大纵湖的芦荡迷宫', questionLabel: '让讲解员讲讲大纵湖的芦荡迷宫',
    addItem: { id: 'shahu', type: 'attraction', name: '大纵湖' }
  },
  {
    id: 'zhenbeibao', sceneId: 'n4a', mapKey: 'zhenbeibao', short: '红', yaw: 0, pitch: 0,
    kicker: '红 · 铁军忠魂与重建军部', title: '新四军纪念馆',
    copy: '1941 年 1 月 25 日，新四军在盐城泰山庙重建军部。先看主馆区把全史捋一遍，再去重建军部旧址和建军广场大铜马——本地资料常推荐“史—址—碑”的参观顺序。',
    source: '新四军纪念馆官网及盐城市亭湖区政府公开资料；图片：新华社时政镜距离（航拍实景）',
    prompt: '让讲解员讲讲新四军纪念馆怎么按史址碑参观', questionLabel: '让讲解员讲讲新四军纪念馆怎么按史址碑参观',
    addItem: { id: 'zhenbeibao', type: 'attraction', name: '新四军纪念馆' }
  },
  {
    id: 'ningxia-museum', sceneId: 'museum', mapKey: 'ningxia-museum', short: '城', yaw: 0, pitch: 0,
    kicker: '城 · 四色盐城一站读懂', title: '盐城市博物馆',
    copy: '想用一站读懂盐城，先来盐城市博物馆：从“盐渎”到“盐城”的两千多年，再到海盐、湿地、铁军、海洋四条文化主线。记住“四色盐城”：白色海盐、绿色湿地、红色铁军、蓝色海洋。',
    source: '盐城市政府及盐城广电公开资料；图片：中新网（实景）',
    prompt: '让讲解员用四色盐城讲讲盐城市博物馆', questionLabel: '让讲解员用四色盐城讲讲盐城市博物馆',
    addItem: { id: 'ningxia-museum', type: 'attraction', name: '盐城市博物馆' }
  },
  {
    id: 'tiange-lake', sceneId: 'milu', mapKey: 'tiange-lake', short: '鹿', yaw: 0, pitch: 0,
    kicker: '鹿 · 坐观光车进滩涂', title: '中华麋鹿园',
    copy: '在大丰麋鹿国家级自然保护区看麋鹿，千万别省观光车：园区很大，坐车进半散养区，才看得到成群麋鹿在草滩和芦苇荡间奔跑；冬季还能看到脱角后的鹿群。',
    source: '盐城市政府、盐城广电公开报道；图片：新华社记者 季春鹏 摄（实景）',
    prompt: '让讲解员讲讲为什么看麋鹿别省观光车', questionLabel: '让讲解员讲讲为什么看麋鹿别省观光车',
    addItem: { id: 'tiange-lake', type: 'attraction', name: '中华麋鹿园' }
  },
  {
    id: 'helan-rock-painting', sceneId: 'shuijie', mapKey: 'helan-rock-painting', short: '街', yaw: 0, pitch: 0,
    kicker: '街 · 白墙黛瓦红灯笼', title: '盐镇水街',
    copy: '白墙黛瓦、石桥画舫，傍晚红灯笼次第亮起，是盐城最容易被记住的夜景。盐镇水街免费逛，但别在节假日人挤人的时候才来；入夜后灯笼映在水里，是水街最经典的机位。',
    source: '盐城文旅官方 Citywalk 线路；图片：图行天下/百度百科图片（实景）',
    prompt: '让讲解员讲讲盐镇水街的夜景怎么逛', questionLabel: '让讲解员讲讲盐镇水街的夜景怎么逛',
    addItem: { id: 'helan-rock-painting', type: 'attraction', name: '盐镇水街' }
  },
  {
    id: 'jinsha-island', sceneId: 'jiulongkou', mapKey: 'jinsha-island', short: '戏', yaw: 0, pitch: 0,
    kicker: '戏 · 九龙汇湖，转身听淮剧', title: '九龙口湿地',
    copy: '九条河道在这里汇成一片潟湖，转个身就能进淮剧小镇听戏——建湖把“湿地”和“非遗”拼在了一张地图上；淮剧小镇以《小镇》为蓝本再现 18 个场景。',
    source: '盐城市政府《湿地非遗 建湖九龙口有景有戏有未来》；图片：新华社记者 李博 摄（航拍实景）',
    prompt: '让讲解员讲讲九龙口为什么叫九龙口', questionLabel: '让讲解员讲讲九龙口为什么叫九龙口',
    addItem: { id: 'jinsha-island', type: 'attraction', name: '九龙口湿地' }
  },
  {
    id: 'xige-winery', sceneId: 'flower', mapKey: 'xige-winery', short: '花', yaw: 0, pitch: 0,
    kicker: '花 · 三千万株郁金香', title: '大丰荷兰花海',
    copy: '3000 万株郁金香是春天的荷兰花海；但这里四季都有花，还有“花田里的博物馆”和“只有爱”戏剧幻城。不同季节花不同，出发前看官方花期。',
    source: '荷兰花海官网及盐城市政府公开资料；图片：人民图片（实景）',
    prompt: '让讲解员讲讲荷兰花海四季各看什么花', questionLabel: '让讲解员讲讲荷兰花海四季各看什么花',
    addItem: { id: 'xige-winery', type: 'attraction', name: '大丰荷兰花海' }
  },
  {
    id: 'shuidonggou', sceneId: 'caoyan', mapKey: 'shuidonggou', short: '堰', yaw: 0, pitch: 0,
    kicker: '堰 · 没有围墙的盐运博物馆', title: '草堰古盐运集散地',
    copy: '没有围墙的“古海盐文化露天博物馆”：古盐运河、老闸口与青石板街，把盐运历史留在原地。慢慢走，先看河道再看街。',
    source: '盐城市史志办《盐之城》公开资料；图片：大丰区政府（实景）',
    prompt: '让讲解员讲讲草堰古盐运河道的故事', questionLabel: '让讲解员讲讲草堰古盐运河道的故事',
    addItem: { id: 'shuidonggou', type: 'attraction', name: '草堰古盐运集散地' }
  },
  {
    id: 'yellow-river-canyon', sceneId: 'chuanchang', mapKey: 'yellow-river-canyon', short: '河', yaw: 0, pitch: 0,
    kicker: '河 · 一条河串起百里盐场', title: '串场河',
    copy: '串场河不是一条普通的河，它把盐城沿海的盐场“串”在一起，是城市最早的经济动脉；沿河步道与桥梁，是市区最适合散步的线性水岸。',
    source: '盐城市史志办《盐之城》及盐城市政府公开资料；图片：盐城新闻网（实景）',
    prompt: '让讲解员讲讲串场河为什么是盐城的经济动脉', questionLabel: '让讲解员讲讲串场河为什么是盐城的经济动脉',
    addItem: { id: 'yellow-river-canyon', type: 'attraction', name: '串场河' }
  },
  {
    id: 'tengger-desert', sceneId: 'wetland', mapKey: 'tengger-desert', short: '滩', yaw: 0, pitch: 0,
    kicker: '滩 · 太平洋西岸的候鸟驿站', title: '黄海湿地',
    copy: '盐城有 582 公里海岸线、4553 平方公里沿海滩涂，占江苏全省滩涂约七成。这里不是一片“景点”，而是候鸟迁徙路上的家园；滩涂随潮汐变化，鸟群随季节来去。',
    source: '盐城市政府及盐城市史志办公开资料；图片：新华社（实景）',
    prompt: '让讲解员讲讲盐城黄海湿地为什么是候鸟家园', questionLabel: '让讲解员讲讲盐城黄海湿地为什么是候鸟家园',
    addItem: { id: 'tengger-desert', type: 'attraction', name: '黄海湿地' }
  },
  {
    id: '66-highway', sceneId: 'coast-road', mapKey: '66-highway', short: '路', yaw: 0, pitch: 0,
    kicker: '路 · 贴着黄海慢慢开', title: '黄海一号公路',
    copy: '一条贴着黄海开的路：风车、海堤、滩涂和候鸟一路排开，适合自驾慢慢停、慢慢看；拍照请停在合法停车点，不要占用行车道。',
    source: '盐城市政府及盐城文旅公开资料；图片：大丰区政府（航拍实景）',
    prompt: '让讲解员讲讲黄海一号公路怎么玩', questionLabel: '让讲解员讲讲黄海一号公路怎么玩',
    addItem: { id: '66-highway', type: 'attraction', name: '黄海一号公路' }
  },
  {
    id: 'lanshan-park', sceneId: 'shuijie', mapKey: 'lanshan-park', short: '夜', yaw: 4, pitch: 0,
    kicker: '夜 · 灯笼映水的盐城记忆', title: '盐镇水街夜游',
    copy: '把盐镇水街留到傍晚：白墙黛瓦、石桥画舫，红灯笼一盏盏亮起，水面倒影比白天更有记忆点；免费逛，节假日晚间人多注意错峰。',
    source: '盐城文旅夜游公开报道；图片：图行天下/百度百科图片（实景）',
    prompt: '让讲解员讲讲盐镇水街夜游怎么安排', questionLabel: '让讲解员讲讲盐镇水街夜游怎么安排',
    addItem: { id: 'lanshan-park', type: 'attraction', name: '盐镇水街夜游' }
  }
]
const UI = {
  'zh-CN': {
    brandKicker: 'YANCHENG · THEMATIC SCENES',
    brandTitle: '盐城入眼',
    introKicker: '3D · 盐城主题场景漫游',
    introTitle: '拖一拖，先看见盐城的湿地、海盐与湖荡',
    introCopy: '十五处盐城实景画面 · 点选场景卡，听讲解，再把这里加入行程',
    drag: '↔ 拖动环视',
    zoom: '＋ 双指缩放',
    tap: '点选下方场景卡深入了解',
    startPlan: '从这片湿地出发，规划盐城之旅',
    artNote: '实景照片（来源见场景卡）· 球面视差渲染，不是实拍 360° 全景',
    integrity: '文化事实按公开资料整理；图片为实景照片并标注来源',
    ask: '问灵伴',
    checkin: '拍照打卡 · 问 AI 讲解员',
    add: '加入行程',
    added: '已加入行程',
    remove: '点击移除',
    planHere: '按这里规划 →',
    boundary: '代码负责事实、路线与校验；AI只负责讲解与表达，不编造价格与实时信息。',
    fallback: '当前设备不支持 WebGL，已切换为平面模式',
    auto: '自动环视中',
    manual: '拖动查看',
    reset: '视角回正',
    addedToast: '已加入待规划清单',
    removedToast: '已从清单移除',
    selectionCleared: '已清空清单',
    selectedPrefix: '已选点位',
    selectedUnit: '个点位',
    selectionNote: '可继续看其他场景，或直接按清单规划路线',
    clearSelection: '清空',
    planSelection: '按清单规划 →',
    photoLabel: '实景照片',
    geoTitle: '高德地图定位',
    geoNote: '从盐城站出发',
    geoOpen: '打开高德地图导航',
    geoCopy: '复制高德定位',
    geoCopied: '高德定位链接已复制',
    geoDataNote: '内置静态估算 2026-12-23，非实时',
    mapEntry: '点位位置关系与高德定位 →',
    loading: '场景载入中…'
  },
  'en-US': {
    brandKicker: 'YANCHENG · THEMATIC SCENES',
    brandTitle: 'Into Yancheng',
    introKicker: '3D IMMERSIVE THEMATIC SCENES',
    introTitle: 'Drag to explore Yancheng’s wetlands, sea salt and lakes',
    introCopy: 'Fifteen real Yancheng scenes · Tap a card, hear a guide, add it to your trip',
    drag: '↔ Drag to look around',
    zoom: '＋ Pinch to zoom',
    tap: 'Tap a scene card below to explore',
    startPlan: 'Start a Yancheng journey from here',
    artNote: 'Real photos (credit on each scene card) · spherical parallax rendering, not a 360° capture',
    integrity: 'Cultural facts follow public sources; photos are real and credited',
    ask: 'Ask guide',
    checkin: 'Check in · Ask AI',
    add: 'Add to trip',
    added: 'Added',
    remove: 'tap to remove',
    planHere: 'Plan from here →',
    boundary: 'Code owns facts, routes and validation; AI only explains, never invents prices or live info.',
    fallback: 'WebGL is unavailable; showing the still mode',
    auto: 'Auto look-around',
    manual: 'Drag to look',
    reset: 'Reset view',
    addedToast: 'Added to your planning list',
    removedToast: 'Removed from your list',
    selectionCleared: 'Planning list cleared',
    selectedPrefix: 'Selected',
    selectedUnit: 'places',
    selectionNote: 'Keep exploring other scenes, or plan from this list now',
    clearSelection: 'Clear',
    planSelection: 'Plan with selected →',
    photoLabel: 'Real photo',
    geoTitle: 'Amap location',
    geoNote: 'From Yancheng Railway Station',
    geoOpen: 'Open map',
    geoCopy: 'Copy Amap link',
    geoCopied: 'Amap link copied',
    geoDataNote: 'Built-in static estimate 2026-12-23, not live',
    mapEntry: 'Places map & Amap locations →',
    loading: 'Loading scene…'
  },
  ar: {
    brandKicker: 'يانتشنغ · مشاهد موضوعية',
    brandTitle: 'يانتشنغ في عينيك',
    introKicker: 'جولة ثلاثية الأبعاد في مشاهد يانتشنغ',
    introTitle: 'اسحب لترى أراضي يانتشنغ الرطبة والملح والبحيرات',
    introCopy: 'خمس عشرة صورة حقيقية من يانتشنغ · اختر المشهد واسأل الدليل ثم أضفه إلى رحلتك',
    drag: '↔ اسحب للدوران',
    zoom: '＋ اضغط بإصبعين للتكبير',
    tap: 'اضغط على بطاقة المشهد بالأسفل',
    startPlan: 'ابدأ رحلة يانتشنغ من هنا',
    artNote: 'صور فوتوغرافية حقيقية (المصدر على بطاقة المشهد) · عرض متحرك وليس لقطة 360 درجة',
    integrity: 'الحقائق الثقافية وفق المصادر العامة؛ الصور حقيقية ومذكورة المصدر',
    ask: 'اسأل الدليل',
    checkin: 'التقط صورة · اسأل المرشد الذكي',
    add: 'أضف إلى الرحلة',
    added: 'تمت الإضافة',
    remove: 'اضغط للإزالة',
    planHere: 'خطط من هنا ←',
    boundary: 'الكود مسؤول عن الحقائق والمسارات والتحقق، والذكاء الاصطناعي يشرح فقط ولا يختلق الأسعار.',
    fallback: 'لا يدعم الجهاز WebGL، تم عرض الصورة الثابتة',
    auto: 'جولة تلقائية',
    manual: 'اسحب للنظر',
    reset: 'إعادة الزاوية',
    addedToast: 'أضيف إلى قائمة التخطيط',
    removedToast: 'أزيل من القائمة',
    selectionCleared: 'تم مسح القائمة',
    selectedPrefix: 'الأماكن المختارة',
    selectedUnit: 'أماكن',
    selectionNote: 'يمكنك متابعة المشاهد الأخرى أو التخطيط من القائمة',
    clearSelection: 'مسح',
    planSelection: 'خطط حسب القائمة ←',
    photoLabel: 'صورة حقيقية',
    geoTitle: 'موقع أماب',
    geoNote: 'من محطة قطارات يانتشنغ',
    geoOpen: 'افتح الخريطة',
    geoCopy: 'انسخ رابط أماب',
    geoCopied: 'تم نسخ رابط أماب',
    geoDataNote: 'تقدير ثابت مدمج 2026-12-23، غير مباشر',
    mapEntry: 'خريطة المواقع وروابط أماب ←',
    loading: 'جارٍ تحميل المشهد…'
  }
}

const HOTSPOTS_EN_AR = {
  'helan-sunset': {
    en: { short: 'Crane', kicker: 'Crane · Reeds & Morning Light', title: 'Red-crowned Crane Wetland', copy: 'The Yellow Sea Wetland in Yancheng is an important stop on the East Asian–Australasian Flyway. Reeds, tidal flats and wind turbines shape this coastal landscape; keep distance and never feed or disturb the birds.', source: 'Yancheng Yellow Sea Wetland public materials; real photo, credited in app', questionLabel: 'Let the red-crowned crane explain Yancheng’s Yellow Sea Wetland' },
    ar: { short: 'كركي', kicker: 'الكركي · القصب وضوء الصباح', title: 'أراضي الكركي الأحمر الرطبة', copy: 'تُعد أراضي البحر الأصفر الرطبة في يانتشنغ محطة مهمة على طريق هجرة الطيور. القصب والمسطحات الطينية وعنفات الرياح تصنع هذا المشهد الساحلي؛ حافظ على المسافة ولا تطعم الطيور أو تزعجها.', source: 'مواد عامة عن أراضي يانتشنغ الرطبة؛ صورة حقيقية مع ذكر المصدر', questionLabel: 'دع الكركي الأحمر يشرح أراضي يانتشنغ الرطبة' }
  },
  'rock-art': {
    en: { short: 'Salt', kicker: 'Museum · Sea Salt & City', title: 'China Sea Salt Museum', copy: 'Located on Kaifang Avenue in Yancheng, the museum tells how sea-salt production, salt transport and salt administration shaped the city. Its main exhibition is titled “Sea Salt Splendor”.', source: 'China Sea Salt Museum official site and public materials; real photo, credited in app', questionLabel: 'Let the spoon-billed sandpiper guide me through the Sea Salt Museum' },
    ar: { short: 'ملح', kicker: 'المتحف · الملح البحري والمدينة', title: 'متحف ملح البحر الصيني', copy: 'يقع المتحف في شارع كايفانغ بمدينة يانتشنغ، ويحكي كيف شكل إنتاج الملح ونقله وإدارته هوية المدينة. معرضه الرئيسي بعنوان «روعة ملح البحر».', source: 'الموقع الرسمي لمتحف ملح البحر الصيني ومواد عامة؛ صورة حقيقية مع ذكر المصدر', questionLabel: 'دع الطائر ذا المنقار الملعقي يرشدني في المتحف' }
  },
  'xixia': {
    en: { short: 'Tidal', kicker: 'Tidal Flat · Migration & Birds', title: 'Tiaozini Tidal Flat', copy: 'Tiaozini in Dongtai is part of the Yellow Sea-Bohai Gulf Migratory Bird Sanctuaries (Phase I) World Heritage site. At low tide, channels on the mudflats become feeding grounds for shorebirds.', source: 'Yancheng Yellow Sea Wetland public materials; real photo, credited in app', questionLabel: 'Let the spoon-billed sandpiper explain Tiaozini Wetland' },
    ar: { short: 'مد', kicker: 'المسطح الطيني · الهجرة والطيور', title: 'مسطح تياوزيني الطيني', copy: 'تياوزيني في دونغتاي جزء من موقع التراث العالمي لمحميات الطيور المهاجرة في خليج البحر الأصفر وبوهاي. عند الجزر تتحول جداول الطين إلى موائد تغذٍ للطيور الساحلية.', source: 'مواد عامة عن أراضي يانتشنغ الرطبة؛ صورة حقيقية مع ذكر المصدر', questionLabel: 'دع الطائر ذا المنقار الملعقي يشرح مسطح تياوزيني' }
  },
  'yinchuan-night': {
    en: { short: 'Lake', kicker: 'Lake · Reeds & Sunset', title: 'Dazong Lake Boardwalk at Sunset', copy: 'Dazong Lake lies in the southwest of Yandu District, where lakeshore reeds and wooden boardwalks slow the pace of dusk. After sunset, return to the city for Dongtai fish soup noodles or Yancheng Eight Bowls.', source: 'Yancheng Government and Dazong Lake public materials; real photo, credited in app', questionLabel: 'Let the milu deer show me dusk at Dazong Lake' },
    ar: { short: 'بحيرة', kicker: 'البحيرة · القصب والغروب', title: 'ممشى بحيرة دازونغ عند الغروب', copy: 'تقع بحيرة دازونغ جنوب غرب حي ياندو، حيث يجعل القصب والمماشي الخشبية الغروب أهدأ. بعد الغروب عد إلى المدينة لتجربة حساء السمك أو أطباق يانتشنغ الثمانية.', source: 'مواد حكومة يانتشنغ ومواد بحيرة دازونغ العامة؛ صورة حقيقية مع ذكر المصدر', questionLabel: 'دع غزال ميلو يريني الغروب في بحيرة دازونغ' }
  }
}

function normalizedLocale(locale) {
  return Object.prototype.hasOwnProperty.call(UI, locale) ? locale : 'zh-CN'
}

function scenesFor(locale) {
  return SCENES.map(item => Object.assign({}, item))
}

function sceneById(id) {
  return SCENES.find(item => item.id === id) || SCENES[0]
}

function hotspotsFor(locale) {
  const key = normalizedLocale(locale)
  if (key === 'zh-CN') {
    return HOTSPOTS.map(item => Object.assign({}, item, { scene: sceneById(item.sceneId) }))
  }
  return HOTSPOTS.map(item => {
    const override = HOTSPOTS_EN_AR[item.id] && HOTSPOTS_EN_AR[item.id][key === 'en-US' ? 'en' : 'ar'] || {}
    return Object.assign({}, item, override, {
      id: item.id,
      sceneId: item.sceneId,
      mapKey: item.mapKey,
      yaw: item.yaw,
      pitch: item.pitch,
      prompt: item.prompt,
      addItem: item.addItem,
      scene: sceneById(item.sceneId)
    })
  })
}

function uiFor(locale) {
  return UI[normalizedLocale(locale)]
}

module.exports = { SCENES, HOTSPOTS, UI, scenesFor, sceneById, hotspotsFor, uiFor }