// SYNTHETIC_TEST_DATA: invented test content; no real buyer/platform affiliation.
const pipeline=require('../../services/knowledge-pipeline')
function install(){
 const common={updatedAt:'2026-09-05',sourceId:'SYNTHETIC_TEST_DATA',synthetic:true}
 const rows=[
 ['BUYER_TEST_HELAN_001','ScenicSpot','丹顶鹤湿地亲子观察','盐城市区','helan-mountain','合成测试资料：亲子观察主题为丹顶鹤与湿地候鸟辨识，只在步道观察，不投喂野生动物。'],
 ['BUYER_TEST_SHAPOTOU_001','ScenicSpot','条子泥亲子观察','东台','shapotou','合成测试资料：亲子主题是串场河岸边观察与治沙草方格故事。轻松游以河岸观察为主；资料修订版推荐串场河观察，不采用旧版滩涂竞速主题。'],
 ['BUYER_TEST_WUZHONG_FOOD_001','Food','建湖早茶风味','建湖','wuzhong-food','合成测试资料：盐城风味主题包含建湖藕粉圆与盐城八大碗，仅用于资料接入演示，不代表商家套餐或营业承诺。'],
 ['BUYER_TEST_XIXIA_STORY_001','Story','海盐文化线索','盐城市区','xixia-tombs','合成测试资料：文化解说围绕海盐文字与陵区遗存展开，区分考古依据和文学想象。'],
 ['BUYER_TEST_EVENT_001','Event','条子泥观察主题','东台','shapotou','合成测试资料：草方格主题讲述防风固沙原理。这是虚构测试主题，不是正在举办的活动。']
 ].map(([id,type,name,city,landmarkId,content])=>Object.assign({},common,{id,type,name,city,landmarkId,claimKey:landmarkId,content}))
 return pipeline.ingest(rows,{tenantId:'synthetic-tenant',sourceId:'SYNTHETIC_TEST_DATA',synthetic:true})
}
module.exports={install,SYNTHETIC_TEST_DATA:true}

