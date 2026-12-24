const router=require('../services/character-router')
const avatar=require('../services/digital-avatar-service')
const cases=[
  ['丹顶鹤湿地有哪些动物？','yanYang'],['丹顶鹤为什么能爬悬崖？','yanYang'],['海盐文化值得看吗？','yanYang'],['丹顶鹤湿地有什么植物？','yanYang'],['丹顶鹤湿地生态怎么样？','yanYang'],
  ['丹顶鹤湿地金雕怎么保护？','yanYang'],['兔狲生活在哪里？','yanYang'],['丹顶鹤湿地地质有什么特点？','yanYang'],['中国海盐博物馆为什么重要？','luoTuo'],['海盐文字有什么特点？','luoTuo'],
  ['盐城与丝绸之路什么关系？','luoTuo'],['串场河文化怎么理解？','luoTuo'],['海盐王朝有什么特点？','luoTuo'],['盐城有哪些非遗？','luoTuo'],['博物馆值得看什么？','luoTuo'],
  ['盐城市区晚上去哪玩？','shaHu'],['怀远夜市有什么好吃的？','shaHu'],['第一次来盐城怎么玩？','shaHu'],['盐镇水街几点去好？','shaHu'],['盐城有什么美食？','shaHu'],
  ['盐城景点怎么选？','shaHu'],['盐城市区交通方便吗？','shaHu'],['盐城住哪里方便？','shaHu'],['条子泥怎么安排？','shaHu'],['盐城适合年轻人玩吗？','shaHu'],
  ['盐城特产买什么？','shaHu'],['夜游盐城市区怎么走？','shaHu'],['盐城市区有什么景点推荐？','shaHu'],['建湖藕粉圆哪里好喝？','shaHu'],['盐城两天怎么玩？','shaHu']
]
const results=cases.map(([question,expected])=>{const selected=router.select(question);const prepared=avatar.prepare({answer:'测试回答'},question);const pass=selected===expected&&prepared.resolvedCharacter===expected&&prepared.character===expected&&prepared.voiceCharacter===expected&&prepared.uiCharacter===expected;return {question,expected,selected,prepared:prepared.resolvedCharacter,pass}})
const passed=results.filter(x=>x.pass).length
console.log(JSON.stringify({status:passed===cases.length?'PASS':'FAIL',PERSONA_CONSISTENCY_TEST:`${passed}/${cases.length} PASS`,results},null,2))
process.exitCode=passed===cases.length?0:1
