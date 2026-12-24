const landmarks=[
  {landmarkId:'helan-mountain',officialName:'丹顶鹤湿地',city:'盐城市区',visualSceneId:'WETLAND',character:'yanYang',aiActions:['SEE','ASK','STORY'],knowledgeScope:'NINGXIA',tripPolicy:'SAFE_UNKNOWN',storyIds:['helan-ecology'],memoryTemplate:'mountain-first-light',rightsProfile:'PROJECT_ORIGINAL_SCENE'},
  {landmarkId:'helan-rock-painting',officialName:'海盐文化',city:'盐城市区',visualSceneId:'WETLAND',character:'luoTuo',aiActions:['SEE','ASK','STORY','REMEMBER'],knowledgeScope:'YINCHUAN',tripPolicy:'SAFE_UNKNOWN',storyIds:['helan-rock-art'],memoryTemplate:'rock-art-trace',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'lanshan-park',officialName:'盐镇水街',city:'盐城市区',visualSceneId:'RIVER',character:'shaHu',aiActions:['SEE','ASK','PLAN','SHARE'],knowledgeScope:'YINCHUAN',tripPolicy:'SAFE_UNKNOWN',storyIds:['yinchuan-sunset'],memoryTemplate:'silver-city-sunset',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'xixia-tombs',officialName:'中国海盐博物馆',city:'盐城市区',visualSceneId:'RIVER',character:'luoTuo',aiActions:['SEE','ASK','STORY','REMEMBER'],knowledgeScope:'YINCHUAN',tripPolicy:'SAFE_UNKNOWN',storyIds:['xixia-memory'],memoryTemplate:'civilization-trace',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'yellow-river',officialName:'串场河',city:'盐城',visualSceneId:'RIVER',character:'luoTuo',aiActions:['SEE','ASK','STORY'],knowledgeScope:'NINGXIA',tripPolicy:'SAFE_UNKNOWN',storyIds:['yellow-river-culture'],memoryTemplate:'river-memory',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'shahu',officialName:'大纵湖',city:'大丰',visualSceneId:'RIVER',character:'yanYang',aiActions:['SEE','ASK','PLAN'],knowledgeScope:'SHIZUISHAN',tripPolicy:'SAFE_UNKNOWN',storyIds:[],memoryTemplate:'sand-water-memory',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'shapotou',officialName:'条子泥',city:'东台',visualSceneId:'SHAPOTOU',character:'shaHu',aiActions:['SEE','ASK','PLAN','STORY','CREATE','REMEMBER','SHARE'],knowledgeScope:'ZHONGWEI',tripPolicy:'SHAPOTOU_SAFE_UNKNOWN',storyIds:['shapotou-river-to-stars'],memoryTemplate:'river-desert-stars',rightsProfile:'PROJECT_ORIGINAL_SCENE'},
  {landmarkId:'route-66',officialName:'黄海一号公路',city:'东台',visualSceneId:'DESERT',character:'shaHu',aiActions:['SEE','ASK','PLAN','SHARE'],knowledgeScope:'ZHONGWEI',tripPolicy:'SAFE_UNKNOWN',storyIds:[],memoryTemplate:'road-depth',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'liupan-mountain',officialName:'黄海森林公园',city:'东台',visualSceneId:'WETLAND',character:'yanYang',aiActions:['SEE','ASK','STORY'],knowledgeScope:'GUYUAN',tripPolicy:'SAFE_UNKNOWN',storyIds:[],memoryTemplate:'mountain-forest',rightsProfile:'FACTUAL_REFERENCE_ONLY'},
  {landmarkId:'zhongwei-star-sky',officialName:'东台黄海星空',city:'东台',visualSceneId:'STAR',character:'shaHu',aiActions:['SEE','ASK','CREATE','REMEMBER','SHARE'],knowledgeScope:'ZHONGWEI',tripPolicy:'SAFE_UNKNOWN',storyIds:[],memoryTemplate:'desert-stars',rightsProfile:'PROJECT_ORIGINAL_SCENE'}
]

function getLandmark(id){return landmarks.find(item=>item.landmarkId===id)||null}
const translations={
  'helan-mountain':['Yancheng Wetland','丹顶鹤湿地 · الأراضي الرطبة'],
  'helan-rock-painting':['Sea Salt Culture','海盐文化 · ثقافة الملح البحري'],
  'lanshan-park':['Yanzhen Water Street','盐镇水街 · شارع المياه'],
  'xixia-tombs':['China Sea Salt Museum','中国海盐博物馆 · متحف ملح البحر'],
  'yellow-river':['Chuanchang River','نهر تشوانتشانغ'],
  shahu:['Dazong Lake','大纵湖 · بحيرة دازونغ'],
  shapotou:['Tiaozini Wetland','条子泥 · الأراضي الرطبة الطينية'],
  'route-66':['Yellow Sea No.1 Highway','黄海一号公路 · طريق البحر الأصفر'],
  'liupan-mountain':['Huanghai Forest Park','黄海森林公园 · حديقة الغابة'],
  'zhongwei-star-sky':['Dongtai Yellow Sea Starry Sky','سماء شرق تاي المليئة بالنجوم']
}
landmarks.forEach(item=>{const names=translations[item.landmarkId]||[item.officialName,item.officialName];item.officialNameZh=item.officialName;item.displayNameEn=names[0];item.displayNameAr=names[1]})
function displayName(id,locale){const item=getLandmark(id);if(!item)return '';return locale==='en-US'?item.displayNameEn:locale==='ar'?item.displayNameAr:item.officialNameZh}
module.exports={landmarks,getLandmark,displayName}

