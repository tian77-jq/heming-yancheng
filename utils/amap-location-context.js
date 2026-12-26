// 盐城位置参考（2026-12-23，静态估算；坐标为公开地图/高德路线查询所得，车程为离线参考，非实时）
const {attractions,foods}=require('../knowledge/index')

const DATE='2026-12-23'
const IDS={S:'yancheng-station'}
const STATION={id:IDS.S,name:'盐城站',short:'盐城站',latitude:33.37331,longitude:120.184614}

// 每个点位：景点ID | 场景热点ID | 短名 | 纬度 | 经度 | 距盐城站公里 | 距盐城站分钟
const SPOTS=[
  {id:'helan-mountain',hotspotId:'helan-sunset',short:'丹顶鹤湿地',latitude:33.602981,longitude:120.516867,distanceKm:50.0,durationMin:95},
  {id:'helan-rock-painting',hotspotId:'rock-art',short:'盐镇水街',latitude:33.361527,longitude:120.167977,distanceKm:2.5,durationMin:9},
  {id:'xixia-tombs',hotspotId:'salt-museum',short:'中国海盐博物馆',latitude:33.357807,longitude:120.17186,distanceKm:2.6,durationMin:9},
  {id:'lanshan-park',hotspotId:'yinchuan-night',short:'盐镇水街夜游',latitude:33.361527,longitude:120.167977,distanceKm:2.5,durationMin:9},
  {id:'ningxia-museum',hotspotId:'yancheng-museum',short:'盐城市博物馆',latitude:33.380505,longitude:120.120227,distanceKm:7.6,durationMin:17},
  {id:'zhenbeibao',hotspotId:'n4a-memorial',short:'新四军纪念馆',latitude:33.389714,longitude:120.161521,distanceKm:3.7,durationMin:8},
  {id:'yellow-river-canyon',hotspotId:'chuanchang-river',short:'串场河',latitude:33.353814,longitude:120.173896,distanceKm:4.3,durationMin:9},
  {id:'shahu',hotspotId:'dazong-lake',short:'大纵湖',latitude:33.174572,longitude:119.824233,distanceKm:48.8,durationMin:54},
  {id:'shapotou',hotspotId:'tiaozini',short:'条子泥',latitude:32.739372,longitude:120.953074,distanceKm:133.8,durationMin:100},
  {id:'jinsha-island',hotspotId:'jiulongkou',short:'九龙口湿地',latitude:33.40944,longitude:119.639569,distanceKm:58.6,durationMin:65},
  {id:'tiange-lake',hotspotId:'milu-reserve',short:'大丰麋鹿保护区',latitude:32.99077,longitude:120.808077,distanceKm:91.1,durationMin:91},
  {id:'xige-winery',hotspotId:'flower-sea',short:'大丰荷兰花海',latitude:33.262782,longitude:120.433026,distanceKm:35.1,durationMin:32},
  {id:'66-highway',hotspotId:'coastal-road',short:'黄海一号公路',latitude:32.761089,longitude:120.774233,distanceKm:116.4,durationMin:82},
  {id:'shuidonggou',hotspotId:'caoyan',short:'草堰古盐运集散地',latitude:32.94981,longitude:120.32419,distanceKm:55.6,durationMin:58},
  {id:'tengger-desert',hotspotId:'yellow-sea-wetland',short:'黄海湿地博物馆（湿地集散参照）',latitude:33.382629,longitude:120.173576,distanceKm:2.7,durationMin:8,note:'黄海湿地是跨区域世界自然遗产，导航以中国黄海湿地博物馆作为集散与科普参照'}
].map(s=>{const k=attractions.find(x=>x.id===s.id);return Object.assign({},s,{name:k?k.name['zh-CN']:s.short})})

// 已核对的点位间车程（km/min）；未列出的点对不编造，由出发前高德复核。
const LEGS=[
  {from:'helan-rock-painting',to:'xixia-tombs',distanceKm:0.7,durationMin:5},
  {from:'xixia-tombs',to:'helan-rock-painting',distanceKm:0.7,durationMin:5},
  {from:'xixia-tombs',to:'yellow-river-canyon',distanceKm:0.7,durationMin:5},
  {from:'yellow-river-canyon',to:'xixia-tombs',distanceKm:0.7,durationMin:5},
  {from:'helan-rock-painting',to:'lanshan-park',distanceKm:0.0,durationMin:4},
  {from:'lanshan-park',to:'helan-rock-painting',distanceKm:0.0,durationMin:4},
  {from:'xixia-tombs',to:'lanshan-park',distanceKm:0.7,durationMin:5},
  {from:'lanshan-park',to:'xixia-tombs',distanceKm:0.7,durationMin:5},
  {from:'zhenbeibao',to:'ningxia-museum',distanceKm:4.9,durationMin:12},
  {from:'ningxia-museum',to:'zhenbeibao',distanceKm:4.9,durationMin:12},
  {from:'zhenbeibao',to:'xixia-tombs',distanceKm:5.7,durationMin:12},
  {from:'xixia-tombs',to:'zhenbeibao',distanceKm:5.7,durationMin:12},
  {from:'zhenbeibao',to:'yellow-river-canyon',distanceKm:7.4,durationMin:12},
  {from:'yellow-river-canyon',to:'zhenbeibao',distanceKm:7.4,durationMin:12},
  {from:'shapotou',to:'tiange-lake',distanceKm:41.3,durationMin:39},
  {from:'tiange-lake',to:'shapotou',distanceKm:41.3,durationMin:39},
  {from:'xixia-tombs',to:'ningxia-museum',distanceKm:6.9,durationMin:15},
  {from:'ningxia-museum',to:'xixia-tombs',distanceKm:6.9,durationMin:15},
  {from:'ningxia-museum',to:'helan-rock-painting',distanceKm:8.9,durationMin:13},
  {from:'ningxia-museum',to:'yellow-river-canyon',distanceKm:6.9,durationMin:15},
  {from:'helan-rock-painting',to:'yellow-river-canyon',distanceKm:2.0,durationMin:4},
  {from:'yellow-river-canyon',to:'helan-rock-painting',distanceKm:2.0,durationMin:4}
]

const SPOT_MAP={},LEG_MAP={}
SPOTS.forEach(x=>SPOT_MAP[x.id]=x)
LEGS.forEach(x=>LEG_MAP[x.from+'>'+x.to]=x)
// 盐城站到各点位的出发段
SPOTS.forEach(s=>{LEG_MAP[IDS.S+'>'+s.id]={from:IDS.S,to:s.id,distanceKm:s.distanceKm,durationMin:s.durationMin}})
const DIST=new Set(LEGS.concat(SPOTS.map(s=>({distanceKm:s.distanceKm}))).map(x=>Number(x.distanceKm).toFixed(1)))
const MINS=new Set(LEGS.concat(SPOTS.map(s=>({durationMin:s.durationMin}))).map(x=>String(x.durationMin)))
const COPY={'zh-CN':['盐城位置参考','项目内置静态估算（2026-12-23，含高德路线查询快照），非实时；出发前请在高德地图复核。','公里','分钟','约'],'en-US':['Yancheng location basis','Built-in static estimate (2026-12-23, includes Amap route snapshots), not live. Recheck in Amap before departure.','km','min','~'],ar:['أساس موقع يانتشنغ','تقدير ثابت مدمج (2026-12-23، يشمل لقطات مسارات أماب)، غير مباشر؛ يُرجى التحقق في أماب قبل الانطلاق.','كم','دقيقة','نحو']}
const loc=v=>['zh-CN','en-US','ar'].includes(v)?v:'zh-CN'
const leg=(a,b)=>LEG_MAP[a+'>'+b]?Object.assign({},LEG_MAP[a+'>'+b]):null
const sn=id=>id===IDS.S?STATION.name:(SPOT_MAP[id]?SPOT_MAP[id].short:id)
function formatLeg(a,b,l){const f=leg(a,b);if(!f)return null;l=loc(l);const c=COPY[l];return{key:a+'>'+b,from:a,to:b,distanceKm:f.distanceKm,durationMin:f.durationMin,label:sn(a)+'→'+sn(b)+' '+f.distanceKm+c[2]+'/'+c[4]+f.durationMin+c[3]}}
function forPrompt(){return{source:'项目内置静态位置估算（公开地图坐标高德路线查询快照，非实时）',queriedAt:DATE,mode:'driving-estimate',origin:STATION.name,spots:SPOTS.map(x=>({id:x.id,name:x.name,latitude:x.latitude,longitude:x.longitude,fromStationKm:x.distanceKm,fromStationMin:x.durationMin,note:x.note||undefined})),interSpotLegs:LEGS.map(x=>({from:x.from,to:x.to,km:x.distanceKm,min:x.durationMin})),notes:['只引用快照列出的点对与数值；2026-12-23 静态估算，非实时路况，出发前在高德地图复核。']}}
const promptText=()=>JSON.stringify(forPrompt())
const isLocationQuestion=(q,o)=>{o=o||{};return o.responseBehavior==='TRIP_PLAN'||o.responseBehavior==='ADJUST_TRIP'||(o.intent&&/TRIP|ADJUST/.test(String(o.intent)))||/盐城站|车程|驾车|开车|自驾|多远|多久能到|多久到|怎么走|顺路|先去|再去|路线|行程|安排|规划|距离|公里|包车|出发/.test(String(q||''))}
const promptForQuestion=(q,o)=>isLocationQuestion(q,o)?promptText():''
const qaPrompt=(q,o)=>{const p=promptForQuestion(q,o);return p?'\n【高德位置资源｜只读事实】'+p+'\n位置资源规则：仅在涉及位置、顺路、车程或行程时引用快照数值；未列出的不要编造。不要写“实时路况/天气/开放时间/票价”；提醒只写“参考值，出发前在高德复核”。':''}
function searchAmapInfo(item){if(!item||(item.type!=='food'&&item.type!=='attraction'))return null;const isFood=item.type==='food'?true:false;const list=isFood?foods:attractions;const k=list.find(x=>x.id===(item.knowledgeId||item.id));if(!k)return null;const name=String(item.name||(k.name&&k.name['zh-CN'])||'');const rawCity=String(k.city||'');const city=['东台','大丰','建湖','阜宁','射阳','响水'].find(x=>rawCity.indexOf(x)>=0)||'盐城';return{spotId:k.id,short:name,searchOnly:true,searchKeyword:name,city,note:isFood?'高德搜索当地店铺；点开复制搜索链接，可见地址、营业与导航':'高德搜索该点位；点开复制搜索链接，可见地址与导航',uri:amapSearchUrl(name,city)}}
function annotateItem(item){if(!item)return item;const kind=item.type;if(kind!=='food'&&kind!=='attraction')return item;if(kind==='food'){const fa=searchAmapInfo(item);return fa?Object.assign({},item,{amap:fa}):item}const s=SPOT_MAP[item.knowledgeId||item.id];if(!s){const sa=searchAmapInfo(item);return sa?Object.assign({},item,{amap:sa}):item}return Object.assign({},item,{amap:{spotId:s.id,short:s.short,latitude:s.latitude,longitude:s.longitude,fromStation:{distanceKm:s.distanceKm,durationMin:s.durationMin},uri:amapMarkerUrl(s.id)}})}
function annotatePlan(plan,constraints,locale){if(!plan||!Array.isArray(plan.days))return plan;const l=loc(locale||plan.locale),c=COPY[l],out=[],push=(a,b)=>{const k=a+'>'+b;if(out.some(x=>x.key===k))return;const f=formatLeg(a,b,l);if(f)out.push(f)};let first=false;const days=plan.days.map((day,di)=>{let prev=null;const items=(day.items||[]).map(item=>{if(item.type==='food')return annotateItem(item);if(item.type!=='attraction')return item;const s=SPOT_MAP[item.knowledgeId||item.id];if(!s)return annotateItem(item);let n=annotateItem(item);if(prev){const b=leg(prev.id,s.id);if(b){n=Object.assign({},n,{amapFromPrevious:{from:prev.id,to:s.id,distanceKm:b.distanceKm,durationMin:b.durationMin}});push(prev.id,s.id)}}else if(!first&&di===0){push(IDS.S,s.id);first=true}prev=s;return n});return Object.assign({},day,{items})});return out.length?Object.assign({},plan,{days,amapContext:{title:c[0],note:c[1],queriedAt:DATE,legs:out}}):Object.assign({},plan,{days})}
function sanitizeNarrative(text){const v=String(text||'');if(!v)return v;const drive=/车程|驾车|开车|车行|从.{0,10}到|出发|公里|km/i;return(v.match(/[^。；;！？!\n]+[。；;！？!\n]?/g)||[v]).filter(cl=>{for(const raw of cl.match(/(\d+(?:\.\d+)?)\s*(?:公里|千米|km)/gi)||[]){const n=raw.match(/(\d+(?:\.\d+)?)/);if(n&&!DIST.has(Number(n[1]).toFixed(1)))return false}if(drive.test(cl))for(const raw of cl.match(/(\d+)\s*(?:分钟|min)/gi)||[]){const n=raw.match(/(\d+)/);if(n&&!MINS.has(String(Number(n[1]))))return false}return true}).join('').trim()}
function spotById(id){return SPOT_MAP[id]||null}
function amapMarkerUrl(id){const s=SPOT_MAP[id];if(!s)return '';return 'https://uri.amap.com/marker?position='+s.longitude+','+s.latitude+'&name='+encodeURIComponent(s.name)+'&coordinate=gaode&callnative=0'}
function amapSearchUrl(keyword,city){const k=String(keyword||'').trim();if(!k)return '';return 'https://uri.amap.com/search?keyword='+encodeURIComponent(k)+'&city='+encodeURIComponent(city||'盐城')+'&view=map&coordinate=gaode&callnative=0'}
function amapRouteUrl(fromId,toId,viaIds){const f=SPOT_MAP[fromId]||(fromId===IDS.S?STATION:null),t=SPOT_MAP[toId];if(!f||!t)return '';const vias=(viaIds||[]).map(id=>SPOT_MAP[id]).filter(Boolean).map(s=>s.longitude+','+s.latitude);let url='https://uri.amap.com/navigation?from='+f.longitude+','+f.latitude+','+encodeURIComponent(f.name)+'&to='+t.longitude+','+t.latitude+','+encodeURIComponent(t.name)+'&mode=car&policy=1&coordinate=gaode&callnative=0';if(vias.length)url+='&via='+vias.join('|');return url}
module.exports={ROUTE_QUERY_DATE:DATE,STATION,SPOTS,LEGS,SPOT_MAP,leg,forPrompt,promptText,isLocationQuestion,promptForQuestion,qaPrompt,annotateItem,annotatePlan,sanitizeNarrative,spotById,amapMarkerUrl,amapSearchUrl,amapRouteUrl}