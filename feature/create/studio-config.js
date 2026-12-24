// 鹤鸣盐城 · AI 文旅共创空间配置
// “盐城文化增强型生成算法”由场景、盐城知识、IP 人格、风格和输出约束组成。
const scenes=[
  {id:'travel_memory',title:'我的盐城旅行纪念照',short:'把一次盐城旅行变成可分享的专属纪念',icon:'📮',accent:'gold',subScenes:[['crane_wetland','丹顶鹤湿地'],['tiaozini','条子泥'],['dazonghu','大纵湖'],['salt_museum','中国海盐博物馆'],['n4a_memorial','新四军纪念馆'],['water_street','盐镇水街'],['coastal_road','黄海一号公路'],['holland_flower','大丰荷兰花海']],defaultStyle:'poster',note:'适合生成手机壁纸、朋友圈海报或纪念明信片。'},
  {id:'yellow_river',title:'串场河文化 AI 画卷',short:'让三位盐城灵伴带你读懂串场河',icon:'🌊',accent:'blue',subScenes:[['chuanchang_river','串场河水岸'],['salt_transport','古盐运河道'],['yellow_sea_wetland','黄海湿地'],['river_city','盐城母亲河'],['water_town','盐韵水乡']],defaultStyle:'guofeng',note:'偏东方美学与文化叙事，适合比赛展示。'},
  {id:'xixia',title:'海盐文化复原空间',short:'与盐城灵伴一起打开盐城海盐历史想象',icon:'🏺',accent:'ink',subScenes:[['sea_salt','煮海为盐'],['salt_road','盐运古道'],['yandu_city','盐渎古城'],['salt_museum','中国海盐博物馆'],['salt_folk','海盐民俗']],defaultStyle:'guofeng',note:'强调海盐文化脉络、历史氛围与数字文化表达。'},
  {id:'helan_ecology',title:'丹顶鹤湿地生态守护者',short:'和丹丹一起成为黄海湿地守护者',icon:'🏔️',accent:'green',subScenes:[['crane_wetland','丹顶鹤湿地'],['tiaozini_tidal','条子泥潮滩'],['milu_grassland','麋鹿草滩'],['migratory_birds','候鸟迁徙'],['eco_poster','湿地守护海报']],defaultStyle:'healing',note:'突出湿地、候鸟、自然观察与生态美育。'},
  {id:'food_collab',title:'盐城美食 × 灵伴联名海报',short:'把地方味道做成一张打卡海报',icon:'🍵',accent:'red',subScenes:[['hand_lamb','盐城八大碗'],['egg_pancake','盐城鸡蛋饼'],['eight_tea','建湖藕粉圆'],['funing_cake','阜宁大糕'],['dazong_crab','大纵湖螃蟹'],['noodles','东台鱼汤面']],defaultStyle:'cute',note:'适合美食商家、景区联名和社交传播。'}
]
const pets=[
  {id:'rockyan',name:'丹丹',animal:'丹顶鹤',icon:'🕊️',role:'丹顶鹤湿地生态向导',keywords:'湿地、候鸟、自然、守护、优雅',fit:'丹顶鹤湿地、条子泥、黄海湿地、生态保护'},
  {id:'lingling',name:'小盐',animal:'勺嘴鹬',icon:'🐦',role:'海盐文化探索者',keywords:'海盐、串场河、历史、非遗、城市记忆',fit:'中国海盐博物馆、盐镇水街、串场河、新四军纪念馆'},
  {id:'tuotuo',name:'鹿鹿',animal:'麋鹿',icon:'🦌',role:'盐城生活向导',keywords:'湿地、滩涂、美食、亲子、慢旅行',fit:'大丰麋鹿保护区、黄海湿地、盐城美食、亲子旅行'}
]
const styles=[{id:'guofeng',name:'国风插画',hint:'东方美学与文化叙事'},{id:'poster',name:'文旅海报',hint:'构图完整，适合分享'},{id:'postcard',name:'明信片风',hint:'旅行纪念与留白感'},{id:'healing',name:'可爱治愈',hint:'温暖轻松的灵伴陪伴'}]
const outputTypes=[{id:'wallpaper',name:'手机壁纸',ratio:'9:16'},{id:'poster',name:'分享海报',ratio:'4:5'},{id:'postcard',name:'纪念明信片',ratio:'3:2'}]
function sceneById(id){return scenes.find(item=>item.id===id)||scenes[0]}
function petById(id){return pets.find(item=>item.id===id)||pets[1]}
function styleById(id){return styles.find(item=>item.id===id)||styles[1]}
function outputById(id){return outputTypes.find(item=>item.id===id)||outputTypes[1]}
module.exports={scenes,pets,styles,outputTypes,sceneById,petById,styleById,outputById}