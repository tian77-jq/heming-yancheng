// 盐城知识库：景点与美食均使用实景照片，图源与署名见 imageCredit / imageSourceUrl。
// 图片仅用于非商业竞赛展示，版权归原作者或原发布机构所有。
const attractions = [
  {
    "id": "xixia-tombs",
    "name": {
      "zh-CN": "中国海盐博物馆",
      "en-US": "China Sea Salt Museum",
      "ar": "متحف ملح البحر الصيني"
    },
    "city": "盐城市区",
    "category": "history",
    "intro": "系统了解盐城因盐而生、因盐而兴的城市脉络，适合作为盐城文化第一站。",
    "suitableFor": [
      "历史",
      "亲子",
      "文化"
    ],
    "duration": "2-3小时",
    "preferredVisit": "morning",
    "tags": [
      "海盐文化",
      "博物馆",
      "城市起源"
    ],
    "transport": "位于盐城市区，建议与盐镇水街、串场河组合安排。",
    "tips": "开放与预约以馆方最新公告为准。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_salt_museum.jpg",
    "source": "盐城市政府公开资料；图片：实景图，署名见图注",
    "imageCredit": "视觉中国/VCG（实景图）",
    "imageSourceUrl": "https://www.vcg.com/creative-photo/ZHONGHUARENMINGONGHEGUOZHANLANGUANTUKU/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者/视觉中国所有"
  },
  {
    "id": "helan-rock-painting",
    "name": {
      "zh-CN": "盐镇水街",
      "en-US": "Yanzhen Water Street",
      "ar": "شارع يانتشن للمياه"
    },
    "city": "盐城市区",
    "category": "culture",
    "intro": "以水街、古桥与盐运记忆为线索，感受盐城老城的水乡日常。",
    "suitableFor": [
      "城市漫步",
      "摄影",
      "文化"
    ],
    "duration": "1.5-2小时",
    "preferredVisit": "evening",
    "tags": [
      "水街",
      "海盐文化",
      "夜游"
    ],
    "transport": "位于盐城市区，适合傍晚散步并与市区餐饮组合。",
    "tips": "夜间出行请结合天气与返程时间，现场开放以官方公告为准。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_shuijie.jpg",
    "source": "盐城官方文旅叙事；图片：实景图，署名见图注",
    "imageCredit": "图行天下/百度百科图片（实景图）",
    "imageSourceUrl": "http://tupian.baike.com/499400/59.html?prd=zutu_thumbs",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "helan-mountain",
    "name": {
      "zh-CN": "丹顶鹤湿地",
      "en-US": "Red-crowned Crane Wetland",
      "ar": "أراضي الكركي الأحمر الرطبة"
    },
    "city": "射阳",
    "category": "nature",
    "intro": "在盐城黄海湿地观察丹顶鹤、芦苇与潮间带，是认识世界自然遗产的核心入口。",
    "suitableFor": [
      "自然",
      "生态",
      "摄影",
      "亲子"
    ],
    "duration": "半天",
    "preferredVisit": "morning",
    "tags": [
      "丹顶鹤",
      "湿地",
      "世界自然遗产"
    ],
    "transport": "建议预留往返交通时间，观鸟季节与开放区域以保护区公告为准。",
    "tips": "观鸟保持安静，不投喂、不追赶、不离开栈道。",
    "agentId": "rock-goat",
    "image": "/assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg",
    "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社发 汤德宏 摄（实景图）",
    "imageSourceUrl": "http://m.toutiao.com/group/7448673639773307442/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "shapotou",
    "name": {
      "zh-CN": "条子泥",
      "en-US": "Tiaozini Wetland",
      "ar": "أراضي تياوزيني الرطبة"
    },
    "city": "东台",
    "category": "nature",
    "intro": "潮汐塑造的滩涂纹理与候鸟群飞，是盐城黄海湿地最具辨识度的自然景观之一。",
    "suitableFor": [
      "自然",
      "观鸟",
      "摄影"
    ],
    "duration": "半天",
    "preferredVisit": "morning",
    "tags": [
      "滩涂",
      "候鸟",
      "世界自然遗产"
    ],
    "transport": "建议根据潮汐与开放公告安排，跨城行程预留充足时间。",
    "tips": "滩涂区域请服从现场管理，不进入未开放区域，不打扰候鸟。",
    "agentId": "rock-goat",
    "image": "/assets/thumbs/scenic-collab/yancheng_tiaozini.jpg",
    "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社记者 季春鹏 摄（实景图）",
    "imageSourceUrl": "http://pic-app.people.cn/n1/2025/0827/c1016-40551056-12.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "shahu",
    "name": {
      "zh-CN": "大纵湖",
      "en-US": "Dazong Lake",
      "ar": "بحيرة دازونغ"
    },
    "city": "盐城市区",
    "category": "nature",
    "intro": "湖荡、芦苇与木栈道构成轻松的水乡体验，适合亲子和慢节奏旅行。",
    "suitableFor": [
      "自然",
      "亲子",
      "摄影",
      "老人"
    ],
    "duration": "半天",
    "preferredVisit": "afternoon",
    "tags": [
      "湖泊",
      "芦苇",
      "水乡"
    ],
    "transport": "位于盐城市区西南，适合与市区景点组合。",
    "tips": "湖边风大，注意保暖与临水安全。",
    "agentId": "rock-goat",
    "image": "/assets/thumbs/scenic-collab/yancheng_dazonghu.jpg",
    "source": "盐城文旅公开资料；图片：实景图，署名见图注",
    "imageCredit": "图虫摄影师/图虫创意（实景图）",
    "imageSourceUrl": "https://stock.tuchong.com/image/detail/876246153911468126?source=doubao",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "zhenbeibao",
    "name": {
      "zh-CN": "新四军纪念馆",
      "en-US": "New Fourth Army Memorial",
      "ar": "نصب الجيش الرابع الجديد التذكاري"
    },
    "city": "盐城市区",
    "category": "culture",
    "intro": "了解1941年新四军在盐城重建军部等红色历史，是盐城“红色铁军”文化的庄重入口。",
    "suitableFor": [
      "历史",
      "文化",
      "亲子"
    ],
    "duration": "2-3小时",
    "preferredVisit": "morning",
    "tags": [
      "红色文化",
      "新四军",
      "纪念馆"
    ],
    "transport": "位于盐城市区，建议与市区其他点位分段安排。",
    "tips": "参观请保持庄重，遵守馆内拍摄与讲解秩序。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg",
    "source": "新四军纪念馆公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社《时政镜距离》2023-11-06（实景图）",
    "imageSourceUrl": "http://csdcc.org/xinwenzonglan/zhongyaoxinwen/1568.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "shuidonggou",
    "name": {
      "zh-CN": "草堰古盐运集散地",
      "en-US": "Caoyan Ancient Salt Transport Site",
      "ar": "موقع تسويق الملح القديم في تساوي"
    },
    "city": "大丰",
    "category": "history",
    "intro": "从古盐运河道与集镇遗存理解盐城海盐生产、运输与市镇形成的关系。",
    "suitableFor": [
      "历史",
      "文化",
      "摄影"
    ],
    "duration": "2-3小时",
    "preferredVisit": "morning",
    "tags": [
      "盐运",
      "古镇",
      "海盐文化"
    ],
    "transport": "位于大丰，建议与黄海一号公路或大丰麋鹿保护区组合。",
    "tips": "文物保护区域请勿触摸、攀爬，开放信息以现场公告为准。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_caoyan.jpg",
    "source": "盐城海盐文化公开资料；图片：实景图，署名见图注",
    "imageCredit": "盐城市大丰区人民政府（实景图）",
    "imageSourceUrl": "http://www.dafeng.gov.cn/art/2024/7/2/art_11801_4207622.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "yellow-river-canyon",
    "name": {
      "zh-CN": "串场河",
      "en-US": "Chuanchang River",
      "ar": "نهر تشوانتشانغ"
    },
    "city": "盐城市区",
    "category": "culture",
    "intro": "串场河是盐城海盐运输与城市生活的重要水道，沿岸适合慢走与人文观察。",
    "suitableFor": [
      "城市漫步",
      "历史",
      "摄影"
    ],
    "duration": "1.5-2小时",
    "preferredVisit": "afternoon",
    "tags": [
      "串场河",
      "盐运",
      "水岸"
    ],
    "transport": "位于盐城市区，可与盐镇水街、中国海盐博物馆组合。",
    "tips": "临水区域注意安全，夜间散步选择照明良好路段。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_chuanchang_river.jpg",
    "source": "盐城海盐文化公开资料；图片：实景图，署名见图注",
    "imageCredit": "盐城新闻网 2025-09-23（实景图）",
    "imageSourceUrl": "http://www.ycnews.cn/cjdh/2025/09-23/qkN853er.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "ningxia-museum",
    "name": {
      "zh-CN": "盐城市博物馆",
      "en-US": "Yancheng Museum",
      "ar": "متحف يانتشنغ"
    },
    "city": "盐城市区",
    "category": "history",
    "intro": "在室内集中了解盐城历史、海盐文化、红色记忆与城市发展。",
    "suitableFor": [
      "历史",
      "亲子",
      "老人",
      "文化"
    ],
    "duration": "2-3小时",
    "preferredVisit": "morning",
    "tags": [
      "博物馆",
      "历史",
      "室内"
    ],
    "transport": "位于盐城市区，适合与市区美食组合。",
    "tips": "预约与开放安排以馆方最新公告为准。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_museum.jpg",
    "source": "盐城市政府公开资料；图片：实景图，署名见图注",
    "imageCredit": "视觉中国/VCG（实景图）",
    "imageSourceUrl": "https://www.vcg.com/creative-image/yanchengbowuguan/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者/视觉中国所有"
  },
  {
    "id": "lanshan-park",
    "name": {
      "zh-CN": "盐镇水街夜游",
      "en-US": "Yanzhen Water Street Night Walk",
      "ar": "جولة ليلية في شارع يانتشن للمياه"
    },
    "city": "盐城市区",
    "category": "culture",
    "intro": "以水街灯火、桥影与地方小吃感受盐城夜晚的轻松节奏。",
    "suitableFor": [
      "摄影",
      "情侣",
      "老人",
      "城市漫步"
    ],
    "duration": "1-1.5小时",
    "preferredVisit": "evening",
    "tags": [
      "夜游",
      "水街",
      "城市风景"
    ],
    "transport": "位于盐城市区，适合作为当天最后一段轻松体验。",
    "tips": "傍晚出行请结合天气、体力和返程时间。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_shuijie.jpg",
    "source": "盐城官方文旅叙事；图片：实景图，署名见图注",
    "imageCredit": "图行天下/百度百科图片（实景图）",
    "imageSourceUrl": "http://tupian.baike.com/499400/59.html?prd=zutu_thumbs",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "tengger-desert",
    "name": {
      "zh-CN": "黄海湿地",
      "en-US": "Yellow Sea Wetland",
      "ar": "أراضي البحر الأصفر الرطبة"
    },
    "city": "东台",
    "category": "nature",
    "intro": "以滩涂、潮沟与候鸟为线索，理解盐城“绿色湿地”的世界自然遗产价值。",
    "suitableFor": [
      "自然",
      "摄影",
      "观鸟"
    ],
    "duration": "半天",
    "preferredVisit": "morning",
    "tags": [
      "湿地",
      "候鸟",
      "滩涂"
    ],
    "transport": "建议与条子泥线路组合，跨景区交通需提前确认。",
    "tips": "开放区域与观鸟规则以保护区最新公告为准，做好防风、防晒。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_wetland.jpg",
    "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社记者 杨磊 摄（实景图）",
    "imageSourceUrl": "http://politics.gmw.cn/2023-09/20/content_36846144.htm",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "66-highway",
    "name": {
      "zh-CN": "黄海一号公路",
      "en-US": "Yellow Sea No.1 Coastal Road",
      "ar": "طريق البحر الأصفر الساحلي رقم 1"
    },
    "city": "大丰",
    "category": "nature",
    "intro": "沿海岸线、风车与湿地展开的自驾观景线路，适合把海风与滩涂纳入慢节奏旅程。",
    "suitableFor": [
      "自驾",
      "摄影",
      "自然"
    ],
    "duration": "半天",
    "preferredVisit": "daytime",
    "tags": [
      "公路旅行",
      "海岸线",
      "风车"
    ],
    "transport": "适合自驾或正规包车，出发前确认路况、补给点和返程时间。",
    "tips": "不要在无安全保障区域停车，实时路况和天气以官方信息为准。",
    "agentId": "camel",
    "image": "/assets/thumbs/scenic-collab/yancheng_coastal_road.jpg",
    "source": "盐城文旅公开资料；图片：实景图，署名见图注",
    "imageCredit": "盐城市大丰区人民政府（实景图）",
    "imageSourceUrl": "https://www.dafeng.gov.cn/art/2024/12/24/art_11801_4272645.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有"
  },
  {
    "id": "jinsha-island",
    "name": {
      "zh-CN": "九龙口湿地",
      "en-US": "Jiulongkou Wetland",
      "ar": "أراضي جيولونغكو الرطبة"
    },
    "city": "建湖",
    "category": "nature",
    "intro": "以湖荡、河道与芦苇景观形成的休闲型自然体验，适合亲子和摄影。",
    "suitableFor": [
      "自然",
      "亲子",
      "摄影"
    ],
    "duration": "半天",
    "preferredVisit": "daytime",
    "tags": [
      "湖荡",
      "湿地",
      "亲子"
    ],
    "transport": "位于建湖，建议预留往返与园区内移动时间。",
    "tips": "注意防晒、补水与临水安全，水上项目按现场要求参加。",
    "agentId": "rock-goat",
    "image": "/assets/thumbs/scenic-collab/yancheng_jiulongkou.jpg",
    "source": "盐城文旅公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社记者 李博 摄（实景图）",
    "imageSourceUrl": "http://m.toutiao.com/group/7276282613852226088/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "tiange-lake",
    "name": {
      "zh-CN": "大丰麋鹿国家级自然保护区",
      "en-US": "Dafeng Milu National Nature Reserve",
      "ar": "محمية ميلو الوطنية في دافنغ"
    },
    "city": "大丰",
    "category": "nature",
    "intro": "观察麋鹿种群与湿地草滩，是理解盐城“吉祥三宝”之一麋鹿的科普入口。",
    "suitableFor": [
      "自然",
      "亲子",
      "摄影",
      "老人"
    ],
    "duration": "半天",
    "preferredVisit": "morning",
    "tags": [
      "麋鹿",
      "湿地",
      "自然保护区"
    ],
    "transport": "建议与黄海一号公路或草堰古盐运集散地组合。",
    "tips": "不投喂、不追逐野生动物，开放区域以保护区公告为准。",
    "agentId": "rock-goat",
    "image": "/assets/thumbs/scenic-collab/yancheng_milu_reserve.jpg",
    "source": "大丰麋鹿保护区公开资料；图片：实景图，署名见图注",
    "imageCredit": "新华社记者 季春鹏 摄（实景图）",
    "imageSourceUrl": "https://news.cnr.cn/native/gd/20250924/t20250924_527374389.shtml",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有"
  },
  {
    "id": "xige-winery",
    "name": {
      "zh-CN": "大丰荷兰花海",
      "en-US": "Dafeng Holland Flower Sea",
      "ar": "بحر الزهور الهولندي في دافنغ"
    },
    "city": "大丰",
    "category": "culture",
    "intro": "以花田、风车与休闲场景为主的亲子友好型景点，适合轻松半日游。",
    "suitableFor": [
      "亲子",
      "摄影",
      "休闲"
    ],
    "duration": "2-3小时",
    "preferredVisit": "afternoon",
    "tags": [
      "花海",
      "亲子",
      "摄影"
    ],
    "transport": "位于大丰，建议自驾或正规包车前往。",
    "tips": "花期受季节影响，出行前确认开放与活动安排。",
    "agentId": "sand-fox",
    "image": "/assets/thumbs/scenic-collab/yancheng_flower_sea.jpg",
    "source": "盐城文旅公开资料；图片：实景图，署名见图注",
    "imageCredit": "人民图片/人民网（实景图）",
    "imageSourceUrl": "http://tuyou.people.com.cn/tytx/wenben?aid=2130920",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归人民图片/作者所有"
  }
]

const foods = [
  {
    "id": "hand-grabbed-lamb",
    "name": {
      "zh-CN": "盐城八大碗",
      "en-US": "Yancheng Eight Bowls",
      "ar": "أطباق يانتشنغ الثمانية"
    },
    "city": "盐城多地",
    "intro": "盐城传统宴席代表，以汤菜、焖菜和河海鲜见长。",
    "culture": "八碗成席，体现盐城待客与共享餐桌的地方礼俗。",
    "taste": "鲜香、醇厚",
    "suitableFor": "多人同行、初次体验盐城风味",
    "agentId": "camel",
    "image": "/assets/thumbs/food-collab/yancheng_badawan.jpg",
    "imageCredit": "盐城新闻网（实景图）",
    "imageSourceUrl": "http://m.ycnews.cn/p/789524.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有",
    "source": "盐城公开资料"
  },
  {
    "id": "lamb-noodles",
    "name": {
      "zh-CN": "东台鱼汤面",
      "en-US": "Dongtai Fish Soup Noodles",
      "ar": "نودلز حساء السمك من دونغتاي"
    },
    "city": "东台",
    "intro": "以鱼汤熬白、面条细滑为特色的东台早餐代表。",
    "culture": "一碗鱼汤面把东台的水乡物产与日常早餐连接起来。",
    "taste": "汤白、鲜香",
    "suitableFor": "学生、家庭、早餐",
    "agentId": "sand-fox",
    "image": "/assets/thumbs/food-collab/dongtai_yutangmian.jpg",
    "imageCredit": "东台西溪天仙缘景区官网（实景图）",
    "imageSourceUrl": "http://www.dtxxjq.com/a/xinwenzhongxin/xixidongtai/2886.html",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有",
    "source": "盐城公开资料"
  },
  {
    "id": "eight-treasure-tea",
    "name": {
      "zh-CN": "建湖藕粉圆",
      "en-US": "Jianhu Lotus Root Starch Balls",
      "ar": "كرات نشا جذر اللوتس من جيانخو"
    },
    "city": "建湖",
    "intro": "以藕粉制皮、馅心香甜的传统甜品，口感软糯。",
    "culture": "常见于建湖节庆与待客场景，是水乡藕文化的手工表达。",
    "taste": "软糯、甜润",
    "suitableFor": "休息、伴手礼、甜品体验",
    "agentId": "camel",
    "image": "/assets/thumbs/food-collab/jianhu_oufen.jpg",
    "imageCredit": "视觉中国/VCG（实景图）",
    "imageSourceUrl": "https://www.vcg.com/creative-image/402372/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者/视觉中国所有",
    "source": "盐城公开资料"
  },
  {
    "id": "yinchuan-spicy-paste",
    "name": {
      "zh-CN": "阜宁大糕",
      "en-US": "Funing Rice Cake",
      "ar": "كعك الأرز من فونينغ"
    },
    "city": "阜宁",
    "intro": "雪白细腻、入口绵软的传统糕点，是阜宁代表性伴手礼。",
    "culture": "以糯米与糖的转化呈现盐城北部节庆与走亲访友的甜味记忆。",
    "taste": "清甜、绵软",
    "suitableFor": "伴手礼、茶点",
    "agentId": "camel",
    "image": "/assets/thumbs/food-collab/funing_dagao.jpg",
    "imageCredit": "阜乡园糕点企业店实拍（实景图）",
    "imageSourceUrl": "https://haohuo.jinritemai.com/ecommerce/trade/detail/index.html?origin_type=old_h5&id=3705193665589805252",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有",
    "source": "盐城公开资料"
  },
  {
    "id": "wu-zhong-noodles",
    "name": {
      "zh-CN": "盐城鸡蛋饼",
      "en-US": "Yancheng Egg Pancake",
      "ar": "فطيرة البيض من يانتشنغ"
    },
    "city": "盐城市区",
    "intro": "盐城街头常见早餐，以面饼、鸡蛋与酱料组合。",
    "culture": "把城市清晨的烟火气卷进一张热乎的饼里。",
    "taste": "咸香、松软",
    "suitableFor": "早餐、轻午餐",
    "agentId": "sand-fox",
    "image": "/assets/thumbs/food-collab/yancheng_jidanbing.jpg",
    "imageCredit": "视觉中国/VCG（实景图）",
    "imageSourceUrl": "https://www.vcg.com/creative-image/yanchengmeishi/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者/视觉中国所有",
    "source": "盐城公开资料"
  },
  {
    "id": "zhongwei-haozimian",
    "name": {
      "zh-CN": "射阳大米",
      "en-US": "Sheyang Rice",
      "ar": "أرز شيه يانغ"
    },
    "city": "射阳",
    "intro": "射阳沿海稻米产区的地方物产，米香清甜。",
    "culture": "把黄海之滨的土壤、水与耕作传统端上餐桌。",
    "taste": "米香、清甜",
    "suitableFor": "家庭餐、伴手礼",
    "agentId": "sand-fox",
    "image": "/assets/thumbs/food-collab/sheyang_rice.jpg",
    "imageCredit": "新华社记者 季春鹏 摄（实景图）",
    "imageSourceUrl": "http://m.toutiao.com/group/7437087625695035942/",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归新华社/作者所有",
    "source": "盐城公开资料"
  },
  {
    "id": "dawukou-tofu",
    "name": {
      "zh-CN": "大纵湖螃蟹",
      "en-US": "Dazong Lake Crab",
      "ar": "سلطعون بحيرة دازونغ"
    },
    "city": "盐城市区",
    "intro": "大纵湖水域出产的时令湖鲜，适合秋季品尝。",
    "culture": "湖荡、芦苇与蟹塘共同构成盐城水乡的时令饮食。",
    "taste": "鲜甜、细嫩",
    "suitableFor": "秋季、多人餐",
    "agentId": "camel",
    "image": "/assets/thumbs/food-collab/dazonghu_crab.jpg",
    "imageCredit": "盐城市盐都区融媒体中心/腾讯新闻（实景图）",
    "imageSourceUrl": "http://news.qq.com/rain/a/20261027A0DC2R00",
    "imageLicenseNote": "仅用于非商业竞赛展示，版权归原作者所有",
    "source": "盐城公开资料"
  }
]

// 2026-12-25 扩充：现代文旅、美食街与更多在地味道；为已有条目补多角度实景图。
const expansion = require('./expansion')
expansion.extraAttractions.forEach(item => { if (!attractions.some(x => x.id === item.id)) attractions.push(item) })
expansion.extraFoods.forEach(item => { if (!foods.some(x => x.id === item.id)) foods.push(item) })
attractions.concat(foods).forEach(item => {
  const patch = expansion.existingAttractionPatches[item.id] || expansion.existingFoodPatches[item.id]
  if (patch) Object.assign(item, patch)
  const photos = expansion.existingAttractionPhotos[item.id] || expansion.existingFoodPhotos[item.id] || item.photos || []
  item.photos = Array.isArray(photos) ? photos : []
})

const cultureAttractionIds=["xixia-tombs","helan-rock-painting","zhenbeibao","shuidonggou","ningxia-museum","lanshan-park"]
attractions.forEach(item=>{if(cultureAttractionIds.indexOf(item.id)>=0)item.agentId='camel'})

const agents = [
  {
    "id": "rock-goat",
    "name": "丹顶鹤",
    "role": "湿地探索官",
    "focus": "自然、候鸟、湿地与生态",
    "tone": "优雅、温暖、尊重自然",
    "avatar": "🕊️"
  },
  {
    "id": "sand-fox",
    "name": "麋鹿",
    "role": "盐城生活向导",
    "focus": "城市、美食、夜游与旅行建议",
    "tone": "灵动、清晰、务实",
    "avatar": "🦌"
  },
  {
    "id": "camel",
    "name": "勺嘴鹬",
    "role": "海盐故事官",
    "focus": "海盐文化、红色铁军、海盐文化与民俗",
    "tone": "温暖、有故事感、尊重史实",
    "avatar": "🐦"
  }
]

function getAttraction(id){return attractions.find(item=>item.id===id)}
function getFood(id){return foods.find(item=>item.id===id)}

module.exports={attractions,foods,agents,getAttraction,getFood}
