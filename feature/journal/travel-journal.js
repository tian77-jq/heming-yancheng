const MOODS={
  '治愈':{opening:'这趟盐城没有赶路，更多时候是在风里慢慢走。',line:'原来被一片湿地接住的感觉，是心里忽然安静下来。',blessing:'愿你在往后的日子里，也常常想起这片海风，累了就允许自己慢一点。'},
  '开阔':{opening:'到了盐城才发现，天空可以很低，海岸可以很长。',line:'当视线越过芦苇与滩涂，很多拧巴的小事也跟着松开了。',blessing:'愿你一直保有这份向远处看的勇气，路越走越宽，心也越走越亮。'},
  '恋恋不舍':{opening:'离开盐城的时候，才发现两天原来这样短。',line:'有些地方不是打卡完就结束，而是会在回家后的某个瞬间又想起来。',blessing:'愿这段盐城记忆替你留住风、鸟鸣和落日，下一次出发还会再见。'},
  '充满能量':{opening:'一路走、一路看，盐城把储存了很久的能量交给了我。',line:'从城市水岸到黄海湿地，每一步都像在给生活重新充电。',blessing:'愿你带着这股盐城的风，把接下来的日子过得明亮、笃定、有劲。'},
  '安静':{opening:'这趟旅行很轻，轻到一起风、一段河水都变得清晰。',line:'没有太多计划，反而听见了自己心里的声音。',blessing:'愿你在热闹之外，总能找到一处安静的岸，安放自己，也重新出发。'}
}
const COMPANION_LINES={
  '一个人':{line:'一个人旅行，反而更容易记住风的方向。',blessing:'愿你在独处时也感到被世界温柔托住。'},
  '和爱人':{line:'并肩看过同一片海，普通的一天也有了纪念意义。',blessing:'愿你们把盐城的海风带回家，在平常日子里继续并肩。'},
  '和家人':{line:'和家里人一起出门，风景里多了很多安心。',blessing:'愿你和家人常有机会一起看风景，把平凡的日子过成好日子。'},
  '和朋友':{line:'和朋友们一起笑闹，路途的每一段都变得很轻。',blessing:'愿你们下一次见面，还带着这次盐城的风和笑声。'}
}
const PLACE_LINES={
  '丹顶鹤湿地':{scene:'芦苇在风里起伏，远处的鸟鸣让时间慢了下来。',title:'把脚步放轻，去看一只鹤'},
  '条子泥':{scene:'潮水退去，滩涂像一面刚刚擦净的镜子，把天空留了下来。',title:'在潮汐之间，捡到一片天'},
  '中国海盐博物馆':{scene:'从一只盐粒、一段河道开始，这座城的名字忽然有了来处。',title:'盐城，原来从一滴海水开始'},
  '盐镇水街':{scene:'水边的灯亮起来时，老城的夜色像一封慢慢展开的信。',title:'水街的灯，把夜晚照旧了'},
  '大纵湖':{scene:'芦苇迷宫把水路藏起来，船一转弯，风也跟着换了方向。',title:'在芦荡深处，迷路也很好'},
  '黄海一号公路':{scene:'公路把海与天空拉成一条线，车窗外的风一直向前。',title:'沿着海风，把路开成诗'},
  '市区慢游':{scene:'早餐的热气、街巷的树影，是盐城最日常的温柔。',title:'在盐城的日常里，慢一点'}
}
function hashText(text){let value=0;const textValue=String(text||'');for(let i=0;i<textValue.length;i++)value=(value*31+textValue.charCodeAt(i))>>>0;return value}
function pickPlaceLine(places){
  for(let i=0;i<places.length;i++){const line=PLACE_LINES[places[i]];if(line)return line}
  return {scene:'海风从水面吹来，芦苇、鸟群与远处的天光，把这趟旅行写得很慢。',title:'把盐城的海风，装进口袋'}
}
function buildLocalJournal(input){
  const data=input||{}
  const places=Array.isArray(data.places)&&data.places.length?data.places.slice(0,5):[]
  const placeLine=pickPlaceLine(places)
  const mood=MOODS[data.mood]||MOODS['治愈']
  const companion=COMPANION_LINES[data.companions]||COMPANION_LINES['一个人']
  const note=String(data.note||'').trim().slice(0,120)
  const photoCount=Math.max(0,Number(data.photoCount)||0)
  const joined=places.length?places.join('、'):'盐城'
  const titlePool=[placeLine.title,`把盐城写成${data.mood||'温柔'}的一天`,`这趟盐城，舍不得翻篇`]
  const title=titlePool[hashText(joined+(data.mood||'')+(data.companions||''))%titlePool.length]
  const opening=`这次去了${joined}。${mood.opening}${photoCount>=2?`手机里留下了 ${photoCount} 张照片，每一张都替我记得当时的风。`:photoCount===1?'一张照片没装下所有风景，却刚好装下了当时的心情。':''}`
  const scene=`${placeLine.scene}${companion.line}`
  const noteLine=note?`最想记住的是自己写下的那句：“${note}”。`:'有些瞬间当时没来得及说什么，回头再看，已经悄悄留在了心里。'
  const feel=`${mood.line}旅行大概不是去一个多有名的地方，而是允许自己暂时从熟悉的生活里走出来，重新感受风、水、云和身边的人。`
  const body=[opening,scene,`${noteLine}${feel}`].join('\n\n')
  const blessing=`${companion.blessing}${mood.blessing}`
  return {title,body,blessing,tags:[data.mood||'治愈',places[0]||'盐城','旅行手记'],source:'local-fallback',generatedBy:'local-journal'}
}
module.exports={buildLocalJournal,MOODS,PLACES:Object.keys(PLACE_LINES)}