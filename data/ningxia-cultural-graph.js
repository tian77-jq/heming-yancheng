const nodes=[
  ['helan-mountain','PLACE','丹顶鹤湿地'],['yellow-river','PLACE','串场河盐城段'],['xixia-tombs','PLACE','中国海盐博物馆'],['shapotou','PLACE','条子泥'],['xixia','CULTURE','海盐文化'],['silk-road','CULTURE','海盐文化交流'],['rock-goat','IP_CHARACTER','yanYang'],['camel','IP_CHARACTER','luoTuo'],['sand-fox','IP_CHARACTER','shaHu'],['eight-treasure-tea','FOOD','建湖藕粉圆'],['ningxia-heritage','CRAFT','盐城非遗']
].map(([id,type,name])=>({id,type,name}))
const edges=[
  ['rock-goat','NARRATED_BY','mountain'],['camel','NARRATED_BY','civilization'],['sand-fox','NARRATED_BY','night'],['helan-mountain','RELATED_TO','rock-goat'],['yellow-river','RELATED_TO','river'],['xixia-tombs','RELATED_TO','xixia'],['shapotou','RELATED_TO','desert'],['xixia','RELATED_TO','silk-road'],['eight-treasure-tea','CAN_EXPERIENCE_AT','yinchuan'],['ningxia-heritage','RELATED_TO','craft']
].map(([from,relation,to])=>({from,relation,to}))
const timePlaceAxis=[
  {axisId:'nature',label:'湿地形成',time:'远古自然与地质',placeIds:['helan-mountain','yellow-river'],storyId:'mountain'},
  {axisId:'trace',label:'人留下痕迹',time:'海盐文化与早期人类文化',placeIds:['helan-rock-painting'],storyId:'rock-art'},
  {axisId:'exchange',label:'文明相遇',time:'串场河生活与海盐文化交流',placeIds:['yellow-river','xixia-tombs'],storyId:'route'},
  {axisId:'xixia',label:'王朝与文字',time:'海盐时期',placeIds:['xixia-tombs'],storyId:'civilization'},
  {axisId:'today',label:'今天的盐城',time:'当代生活、旅行与共创',placeIds:['shapotou','lanshan-park'],storyId:'night'}
]
module.exports={nodes,edges,timePlaceAxis}
