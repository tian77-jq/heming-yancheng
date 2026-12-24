const ipRoles = [
  {id:'rock-goat',name:'丹顶鹤',animal:'🕊️',title:'湿地与候鸟的观察者',personality:'优雅、温暖、可靠、守护',culturalMeaning:'盐城黄海湿地代表性鸟类；从候鸟迁徙与湿地共生提炼“守候、适应、向海”',targetUsers:'喜欢自然、动物、生态与观鸟的旅行者',recommendedProducts:['丹顶鹤抱枕','丹顶鹤钥匙扣','丹顶鹤明信片','丹顶鹤礼盒'],story:'它从盐城黄海湿地的芦苇与滩涂间飞来，用温暖而准确的方式讲解湿地生态；角色寓意是设计转译，不冒充古代神话。',tags:['湿地讲解','自然探索','候鸟记忆'],image:'/assets/thumbs/products/avatar_yanyang_ai.jpg',imageCredit:'新华社记者 李博 摄（实景图）',imageSourceUrl:'https://news.ifeng.com/c/8vYabqZTNUS',color:'#d8b07a'},
  {id:'sand-fox',name:'麋鹿',animal:'🦌',title:'今天盐城的旅行伙伴',personality:'灵动、好奇、活泼、有探索欲',culturalMeaning:'盐城大丰麋鹿种群与湿地共生；从麋鹿重回故土的故事提炼“归来、好奇、连接日常”',targetUsers:'喜欢路线、美食、城市漫步与轻松体验的旅行者',recommendedProducts:['麋鹿抱枕','麋鹿钥匙扣','麋鹿帆布包','麋鹿食品包装'],story:'“湿地灵鹿”是品牌角色名，它陪你发现今天盐城的日常、街巷与海风。',tags:['路线规划','盐城美食','城市漫步'],image:'/assets/thumbs/products/avatar_fox_ai.jpg',imageCredit:'新华社记者 杨磊 摄（实景图）',imageSourceUrl:'http://pic.people.com.cn/n1/2023/0921/c1016-40082333-6.html',color:'#e3aa69'},
  {id:'camel',name:'勺嘴鹬',animal:'🐦',title:'海盐与海风的讲述者',personality:'沉稳、可靠、包容、有故事感',culturalMeaning:'勺嘴鹬是盐城条子泥湿地的旗舰候鸟；从长途迁徙与滩涂觅食提炼“连接远方、珍惜停留”',targetUsers:'喜欢历史、文化、非遗与海盐故事的旅行者',recommendedProducts:['勺嘴鹬抱枕','勺嘴鹬冰箱贴','建湖藕粉圆礼盒','文旅伴手礼'],story:'它从黄海滩涂与迁徙路线里走来，把海盐文化、串场河与新四军故事讲成可亲近的旅行叙事。',tags:['海盐文化','红色铁军','文明讲解'],image:'/assets/thumbs/products/avatar_camel_ai.jpg',imageCredit:'新华社发 李东明 摄（实景图）',imageSourceUrl:'http://m.toutiao.com/group/7515715110493602367/',color:'#b89470'}
]
const products = [
  {id:'p-goat-pillow',name:'丹顶鹤抱枕',category:'萌宠抱枕',ipId:'rock-goat',scene:'自用陪伴 / 温暖礼物',tags:['治愈','湿地IP'],story:'把黄海湿地的守候感带回日常，适合宿舍、客厅和长途旅程。',recommendedWith:'丹顶鹤明信片',image:'/assets/thumbs/products/avatar_yanyang_ai.jpg',isPreSale:true},
  {id:'p-fox-pillow',name:'麋鹿抱枕',category:'萌宠抱枕',ipId:'sand-fox',scene:'自用陪伴 / 校园礼物',tags:['灵动','湿地IP'],story:'把滩涂的弧线和探索的好奇心带回日常。',recommendedWith:'麋鹿钥匙扣',image:'/assets/thumbs/products/avatar_fox_ai.jpg',isPreSale:true},
  {id:'p-fox-key',name:'麋鹿钥匙扣',category:'周边产品',ipId:'sand-fox',scene:'校园文创 / 旅游纪念',tags:['轻量','年轻共创'],story:'一枚随身携带的小小麋鹿，让探索精神每天发生。',recommendedWith:'麋鹿明信片',image:'/assets/thumbs/products/avatar_fox_ai.jpg',isPreSale:true},
  {id:'p-fox-bag',name:'麋鹿帆布包',category:'周边产品',ipId:'sand-fox',scene:'日常使用 / 校园出行',tags:['实用','灵动'],story:'将湿地的暖色与年轻设计装进一只可重复使用的包。',recommendedWith:'麋鹿钥匙扣',image:'/assets/thumbs/products/avatar_fox_ai.jpg',isPreSale:true},
  {id:'p-camel-pillow',name:'勺嘴鹬抱枕',category:'萌宠抱枕',ipId:'camel',scene:'候鸟纪念 / 温暖礼物',tags:['陪伴','候鸟IP'],story:'把勺嘴鹬的迁徙记忆带进日常空间。',recommendedWith:'建湖藕粉圆联名礼盒',image:'/assets/thumbs/products/avatar_camel_ai.jpg',isPreSale:true},
  {id:'p-camel-magnet',name:'勺嘴鹬冰箱贴',category:'周边产品',ipId:'camel',scene:'旅行纪念 / 文化收藏',tags:['纪念','海盐文化'],story:'让一次盐城旅行，在冰箱门上留下可见的坐标。',recommendedWith:'建湖藕粉圆联名礼盒',image:'/assets/thumbs/products/avatar_camel_ai.jpg',isPreSale:true},
  {id:'p-camel-tea',name:'建湖藕粉圆联名礼盒',category:'IP联名食品包装',ipId:'camel',scene:'跨文化礼物 / 文旅伴手礼',tags:['盐城味道','湿地联名'],story:'以勺嘴鹬承载迁徙记忆，将盐城特色消费品转化为可分享的IP体验。',recommendedWith:'勺嘴鹬冰箱贴',image:'/assets/thumbs/products/avatar_camel_ai.jpg',isPreSale:true},
  {id:'p-tour-box',name:'留学生文旅礼盒',category:'文旅礼盒',ipId:'sand-fox',scene:'跨文化礼物 / 旅游纪念',tags:['双语传播','文化体验'],story:'从IP故事、文创周边到盐城特色消费品的组合体验，适合跨文化赠礼。',recommendedWith:'双语祝福卡',image:'/assets/thumbs/products/avatar_fox_ai.jpg',isPreSale:true},
  {id:'p-postcard',name:'黄海湿地生态明信片',category:'周边产品',ipId:'rock-goat',scene:'旅游纪念 / 了解盐城文化',tags:['故事传播','轻文创'],story:'每一张卡片都是一个打开IP故事馆的入口。',recommendedWith:'丹顶鹤钥匙扣',image:'/assets/thumbs/products/avatar_yanyang_ai.jpg',isPreSale:true}
]
const conceptCollabProducts = [
  {id:'cc-06',name:'麋鹿流苏书签',category:'联名文具',ipId:'sand-fox',scene:'阅读礼物 / 轻收藏',tags:['麋鹿','流苏','金属'],story:'麋鹿头像与流苏相遇，成为轻巧而有辨识度的阅读伴手礼。',conceptNote:'概念设计：采用麋鹿头像、细线纹样和流苏结构，突出灵动而不喧闹的礼物感。',image:'/assets/thumbs/products/avatar_fox_ai.jpg'},
  {id:'cc-11',name:'丹顶鹤鎏金书签',category:'联名文具',ipId:'rock-goat',scene:'阅读陪伴 / 文化礼赠',tags:['丹顶鹤','书签','鎏金'],story:'以丹顶鹤正面形象结合云纹与边框，形成一款适合文化礼赠的书签提案。',conceptNote:'概念设计：鎏金质感为效果表达，实际工艺可选金属蚀刻、烫金或珐琅方案。',image:'/assets/thumbs/products/avatar_yanyang_ai.jpg'},
  {id:'cc-14',name:'丹顶鹤证件挂件',category:'联名挂件',ipId:'rock-goat',scene:'校园出行 / 旅行收纳',tags:['丹顶鹤','挂件','卡套'],story:'把丹顶鹤头像放入简洁的卡套结构，适合校园、展会与旅行收纳场景。',conceptNote:'概念设计：展示图不对应任何真实证件、门票或官方身份标识。',image:'/assets/thumbs/products/avatar_yanyang_ai.jpg'},
  {id:'cc-15',name:'盐城萌宠马克杯组',category:'联名套装',ipId:'sand-fox',scene:'家庭使用 / 文旅礼物',tags:['马克杯','三灵伴','套装'],story:'丹顶鹤、麋鹿、勺嘴鹬组成一组马克杯，让三种盐城地域气质在同一张餐桌上相遇。',conceptNote:'概念设计：适合作为展厅中的系列陈列主视觉，实际杯型与包装需进一步打样。',image:'/assets/thumbs/products/avatar_fox_ai.jpg'},
  {id:'cc-17',name:'麋鹿手机壳',category:'联名手机壳',ipId:'sand-fox',scene:'日常使用 / 旅行纪念',tags:['麋鹿','手机壳','灵动'],story:'把麋鹿的灵动形象放到日常设备背面，成为轻巧的盐城旅行记号。',conceptNote:'概念设计：展示图为视觉效果提案，实际型号、材质与开孔方案需后续打样确认。',image:'/assets/thumbs/products/avatar_fox_ai.jpg'},
  {id:'cc-19',name:'勺嘴鹬流苏书签礼盒',category:'联名文具',ipId:'camel',scene:'候鸟纪念 / 文化礼赠',tags:['勺嘴鹬','书签','流苏'],story:'以勺嘴鹬、滩涂纹样与流苏组合，表达盐城作为旅行目的地的文化连接。',conceptNote:'概念设计：礼盒与金色书签仅作创意展示，实际材质和工艺尚未确定。',image:'/assets/thumbs/products/avatar_camel_ai.jpg'},
  {id:'cc-21',name:'灵伴暖饮礼盒组',category:'联名套装',ipId:'camel',scene:'文旅礼物 / 系列展示',tags:['饮具','礼盒','组合'],story:'把丹顶鹤、麋鹿、勺嘴鹬的杯具与包装放在同一组视觉中，呈现完整的文创展厅提案。',conceptNote:'概念设计：合辑图只作为系列展示，不重复拆成同款商品；实际套装组合待定。',image:'/assets/thumbs/products/avatar_camel_ai.jpg'},
  {id:'cc-25',name:'麋鹿绒感手账本',category:'联名文具',ipId:'sand-fox',scene:'日常记录 / 旅行手账',tags:['麋鹿','手账','收藏'],story:'把麋鹿完整形象置于手账封面，适合与丹顶鹤、勺嘴鹬款组成系列文具。',conceptNote:'概念设计：封面纹理和刺绣效果为视觉提案，未对应现售商品。',image:'/assets/thumbs/products/avatar_fox_ai.jpg'}
]
const creativeProducts = products.concat(conceptCollabProducts)
const productVisuals={matrix:'/assets/thumbs/banners/ningxia-hero-v1.jpg'}
const scenicCollabSources = [
  {id:'helan-mountain',title:'鹤鸣盐城 × 丹顶鹤湿地',scenicName:'丹顶鹤湿地',subtitle:'黄海之滨，鹤鸣同行',tag:'世界自然遗产',image:'/assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg',imageCredit:'新华社发 汤德宏 摄（实景图）',imageSourceUrl:'http://m.toutiao.com/group/7448673639773307442/',description:'丹顶鹤、麋鹿与勺嘴鹬走进黄海湿地，让生态IP成为认识盐城的年轻入口。'},
  {id:'shapotou',title:'鹤鸣盐城 × 条子泥',scenicName:'条子泥',subtitle:'潮汐滩涂，候鸟驿站',tag:'黄海湿地',image:'/assets/thumbs/scenic-collab/yancheng_tiaozini.jpg',imageCredit:'新华社记者 季春鹏 摄（实景图）',imageSourceUrl:'http://pic-app.people.cn/n1/2025/0827/c1016-40551056-12.html',description:'从潮汐滩涂到候鸟群飞，萌宠陪伴游客发现盐城独特的世界自然遗产景观。'},
  {id:'shahu',title:'鹤鸣盐城 × 大纵湖',scenicName:'大纵湖',subtitle:'湖荡芦苇，水韵盐城',tag:'湖荡湿地',image:'/assets/thumbs/scenic-collab/yancheng_dazonghu.jpg',imageCredit:'图虫摄影师/图虫创意（实景图）',imageSourceUrl:'https://stock.tuchong.com/image/detail/876246153911468126?source=doubao',description:'以麋鹿的灵动连接湖荡与芦苇，拓展生态IP的文旅表达。'},
  {id:'xixia-tombs',title:'鹤鸣盐城 × 中国海盐博物馆',scenicName:'中国海盐博物馆',subtitle:'海盐记忆，年轻表达',tag:'海盐文化',image:'/assets/thumbs/scenic-collab/yancheng_salt_museum.jpg',imageCredit:'视觉中国/VCG（实景图）',imageSourceUrl:'https://www.vcg.com/creative-photo/ZHONGHUARENMINGONGHEGUOZHANLANGUANTUKU/',description:'以勺嘴鹬承接海盐记忆，让白色海盐文化通过年轻化IP被更多人理解。'},
  {id:'zhenbeibao',title:'鹤鸣盐城 × 新四军纪念馆',scenicName:'新四军纪念馆',subtitle:'红色铁军，庄重同行',tag:'红色文化',image:'/assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg',imageCredit:'新华社《时政镜距离》2023-11-06（实景图）',imageSourceUrl:'http://csdcc.org/xinwenzonglan/zhongyaoxinwen/1568.html',description:'让原创萌宠IP进入红色文化场景，用年轻化视觉传递庄重的城市记忆。'},
  {id:'66-highway',title:'鹤鸣盐城 × 黄海一号公路',scenicName:'黄海一号公路',subtitle:'一路向海，鹤鸣相伴',tag:'海岸公路',image:'/assets/thumbs/scenic-collab/yancheng_coastal_road.jpg',imageCredit:'盐城市大丰区人民政府（实景图）',imageSourceUrl:'https://www.dafeng.gov.cn/art/2024/12/24/art_11801_4272645.html',description:'联名视觉提案，展示萌宠与盐城海岸公路的文创表达。'},
  {id:'huanghe-grand-canyon',title:'鹤鸣盐城 × 串场河',scenicName:'串场河',subtitle:'串场河畔，盐运千年',tag:'海盐文化',image:'/assets/thumbs/scenic-collab/yancheng_chuanchang_river.jpg',imageCredit:'盐城新闻网 2025-09-23（实景图）',imageSourceUrl:'http://www.ycnews.cn/cjdh/2025/09-23/qkN853er.html',description:'沿着串场河展开联名想象，让海盐文化与水乡生活成为IP共创的真实背景。'},
  {id:'lanshan-park',title:'鹤鸣盐城 × 盐镇水街',scenicName:'盐镇水街',subtitle:'城市水街，夜色有灵',tag:'城市风景',image:'/assets/thumbs/scenic-collab/yancheng_shuijie.jpg',imageCredit:'图行天下/百度百科图片（实景图）',imageSourceUrl:'http://tupian.baike.com/499400/59.html?prd=zutu_thumbs',description:'联名视觉提案，展示萌宠与盐城城市水街的联名表达。'}
]
const scenicEntityAliases={'shapotou-camel-collab':'shapotou','zhenbeibao-fox-collab':'zhenbeibao','huanghe-grand-canyon':'yellow-river-canyon'}
const scenicCollabs = Array.from(new Map(scenicCollabSources.map(item=>[
  item.id+'|'+item.image,
  {
    ...item,
    entityType:item.source?'concept':'attraction',
    entityId:item.source?'concept-'+item.id:(scenicEntityAliases[item.id]||item.id),
    route:item.source?'preview':'/feature/attraction/detail',
    displayMode:item.source?'aspectFit':'aspectFill',
    fallbackImage:'/assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg',
    focus:['shapotou-camel-collab','zhenbeibao-fox-collab'].includes(item.id)?'35% center':'center center'
  }
])).values())
const foodCollabs = [
  {id:'hand-grabbed-lamb',foodId:'hand-grabbed-lamb',title:'盐城八大碗',subtitle:'鲜香醇厚 · 盐城宴席',image:'/assets/thumbs/food-collab/yancheng_badawan.jpg',imageCredit:'盐城新闻网（实景图）',imageSourceUrl:'http://m.ycnews.cn/p/789524.html'},
  {id:'lamb-noodles',foodId:'lamb-noodles',title:'东台鱼汤面',subtitle:'汤白面韧 · 东台日常风味',image:'/assets/thumbs/food-collab/dongtai_yutangmian.jpg',imageCredit:'东台西溪天仙缘景区官网（实景图）',imageSourceUrl:'http://www.dtxxjq.com/a/xinwenzhongxin/xixidongtai/2886.html'},
  {id:'eight-treasure-tea',foodId:'eight-treasure-tea',title:'建湖藕粉圆',subtitle:'甜润有层次 · 建湖待客味道',image:'/assets/thumbs/food-collab/jianhu_oufen.jpg',imageCredit:'视觉中国/VCG（实景图）',imageSourceUrl:'https://www.vcg.com/creative-image/402372/'},
  {id:'yinchuan-spicy-paste',foodId:'yinchuan-spicy-paste',title:'阜宁大糕',subtitle:'雪白细腻 · 阜宁传统糕点',image:'/assets/thumbs/food-collab/funing_dagao.jpg',imageCredit:'阜乡园糕点企业店实拍（实景图）',imageSourceUrl:'https://haohuo.jinritemai.com/ecommerce/trade/detail/index.html?origin_type=old_h5&id=3705193665589805252'},
  {id:'wu-zhong-noodles',foodId:'wu-zhong-noodles',title:'盐城鸡蛋饼',subtitle:'街头烟火 · 盐城市区早餐',image:'/assets/thumbs/food-collab/yancheng_jidanbing.jpg',imageCredit:'视觉中国/VCG（实景图）',imageSourceUrl:'https://www.vcg.com/creative-image/yanchengmeishi/'},
  {id:'zhongwei-haozimian',foodId:'zhongwei-haozimian',title:'射阳大米',subtitle:'米香清甜 · 射阳物产',image:'/assets/thumbs/food-collab/sheyang_rice.jpg',imageCredit:'新华社记者 季春鹏 摄（实景图）',imageSourceUrl:'http://m.toutiao.com/group/7437087625695035942/'},
  {id:'dawukou-tofu',foodId:'dawukou-tofu',title:'大纵湖螃蟹',subtitle:'湖鲜风味 · 大纵湖时令',image:'/assets/thumbs/food-collab/dazonghu_crab.jpg',imageCredit:'盐城市盐都区融媒体中心/腾讯新闻（实景图）',imageSourceUrl:'http://news.qq.com/rain/a/20261027A0DC2R00'}
]
const languageTexts = {zh:'鹤鸣盐城以盐城四色文化知识库与原创萌宠智能体，帮助游客规划、理解和记录盐城旅行。',en:'Heming Yancheng uses a Yancheng culture knowledge base and original mascot agents to help visitors plan, understand and remember their journey.'}
const optionLists = {userTypes:['学生','游客','留学生','老师 / 家长','企业客户'],budgets:['轻巧便携','日常陪伴','文化纪念','组合展示','不限范围'],purposes:['自用陪伴','生日礼物','旅游纪念','校园文创','跨文化礼物','企业定制'],recipients:['自己','同学 / 朋友','老师','家人','留学生朋友','客户 / 合作方'],styles:['可爱治愈','高级简约','国潮风','实用型','文化纪念型'],needs:['想了解盐城文化','想收藏原创设计','想看组合展示','想要双语祝福卡','想看风格推荐'],surveyUserTypes:['学生','游客','留学生','老师','其他'],knowledge:['了解','听过','不了解'],priceRanges:['轻巧便携','日常陪伴','文化纪念','组合展示','不限范围'],productTypes:['抱枕','钥匙扣','冰箱贴','明信片','帆布包','食品礼盒','文旅礼盒'],yesNo:['愿意','不确定','不愿意']}
module.exports = {ipRoles,products,conceptCollabProducts,creativeProducts,languageTexts,optionLists,productVisuals,scenicCollabs,foodCollabs}