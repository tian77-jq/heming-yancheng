function parseTouristContext(text=''){
  const value=String(text).trim()
  const dayMatch=value.match(/(\d+)\s*(天|日)/)
  const ageMatch=value.match(/(\d+)\s*岁/)
  const budgetMatch=value.match(/(?:预算|花费|人均)[^\d]{0,8}(\d+)/)
  const places=[]
  ;[['盐城市区','盐城市区'],['东台','东台'],['建湖','建湖'],['大丰','大丰'],['响水','响水'],['阜宁','阜宁'],['射阳','射阳'],['中国海盐博物馆','中国海盐博物馆'],['海盐文化','海盐文化'],['条子泥','条子泥'],['新四军纪念馆','新四军纪念馆'],['草堰古盐运集散地','草堰古盐运集散地'],['大纵湖','大纵湖']].forEach(([key,label])=>{if(value.includes(key))places.push(label)})
  const companions=[]
  if(/父母|老人|长辈/.test(value))companions.push('parents')
  if(/孩子|儿童|亲子|小朋友/.test(value))companions.push('children')
  if(/情侣|对象|两个人/.test(value))companions.push('couple')
  if(/朋友|同学/.test(value))companions.push('friends')
  const interests=[]
  if(/历史|文化|海盐|海盐文化|博物馆/.test(value))interests.push('history_culture')
  if(/自然|生态|湿地|候鸟|观鸟|串场河|摄影/.test(value))interests.push('nature_ecology')
  if(/美食|吃|河鲜|建湖藕粉圆|阜宁大糕|东台鱼汤面|盐城八大碗/.test(value))interests.push('food')
  const constraints=[]
  if(/不喜欢爬山|不爬山|少走|不想走|轻松|不能走太多/.test(value))constraints.push('low_walking')
  if(/不喜欢|不要|避免/.test(value))constraints.push('preference_avoidance')
  if(/第一次|初次/.test(value))constraints.push('first_visit')
  return {time:/明天/.test(value)?'明天':/半天/.test(value)?'半天':/一天/.test(value)?'一天':dayMatch?`${dayMatch[1]}天`:null,city:places.find(x=>['盐城市区','东台','建湖','大丰','响水','阜宁','射阳'].includes(x))||null,places,companions,age:ageMatch?Number(ageMatch[1]):null,interests,budget:budgetMatch?Number(budgetMatch[1]):null,constraints,raw:value}
}
module.exports={parseTouristContext}
