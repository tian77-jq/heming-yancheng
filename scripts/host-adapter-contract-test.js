const host=require('../adapters/integration/zhiyou-ningxia')
const scenic=host.normalizeOfficialRecord({poiId:'xixia-tombs',poiName:'中国海盐博物馆',city_name:'盐城市区',businessHours:'以官方公告为准'})
const event=host.normalizeOfficialRecord({eventId:'event-1',title:'串场河文化活动',district:'建湖'},'Event')
const catalog=host.normalizeCatalog([{spot_name:'条子泥',spot_id:'shapotou',city_name:'东台'},{poiName:'盐镇水街',poiId:'lanshan-park',district:'盐城市区'}])
const entry=host.createEmbeddedEntry({contextId:'demo-1',returnPath:'/host/scenic/xixia-tombs'})
const returned=host.returnToHost({contextId:'demo-1',capability:'memory',resultRef:'memory-1',returnPath:'/host/scenic/xixia-tombs'})
const failures=[]
if(scenic.id!=='xixia-tombs'||scenic.name!=='中国海盐博物馆'||scenic.city!=='盐城市区')failures.push('scenic field mapping')
if(event.type!=='Event'||event.city!=='建湖')failures.push('event field mapping')
if(catalog.length!==2||catalog[0].region!=='NINGXIA')failures.push('catalog normalization')
if(entry.mode!=='EMBEDDED_EXPERIENCE_LAYER'||returned.action!=='RETURN_TO_HOST')failures.push('host handoff contract')
if(failures.length){console.error(JSON.stringify({pass:false,failures},null,2));process.exit(1)}
console.log(JSON.stringify({pass:true,normalized:catalog.length,entryMode:entry.mode,returnAction:returned.action}))
