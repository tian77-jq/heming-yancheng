const manager=require('../utils/conversation-manager')
const {responseModeRouter}=require('../utils/response-mode-router')
const character=require('../services/character-router')
const turns=[
  ['丹顶鹤湿地有哪些特色动物？','ECOLOGY_QA','yanYang'],['盐城有哪些特色美食？','FOOD_QA','shaHu'],['帮我规划三天文化旅行','TRIP_PLANNING','shaHu'],['第二天不要去东台','ADJUST_TRIP','shaHu'],['中国海盐博物馆为什么重要？','CULTURE_QA','luoTuo'],['腾讯混元模型厉不厉害？','META_SYSTEM','shaHu'],['回到刚才路线，第二天安排轻松一点','ADJUST_TRIP','shaHu'],['丹顶鹤有什么特点？','ECOLOGY_QA','yanYang'],['建湖早茶值得吃什么？','FOOD_QA','shaHu'],['人生如梦下一句是什么？','OUT_OF_DOMAIN','shaHu'],['海盐文化为什么值得去？','CULTURE_QA','luoTuo'],['两天吧','ADJUST_TRIP','shaHu'],['盐城市区晚上去哪玩？','NIGHT_TRAVEL','shaHu'],['盐城有哪些非遗？','CULTURE_QA','luoTuo'],['这个小程序用什么AI？','META_SYSTEM','shaHu'],['大纵湖适合亲子吗？','CULTURE_QA','shaHu'],['预算500元两个人去丹顶鹤湿地','TRIP_PLANNING','shaHu'],['少走一点','ADJUST_TRIP','shaHu'],['盐城和丝绸之路有什么关系？','CULTURE_QA','luoTuo'],['再说说丹顶鹤湿地生态','ECOLOGY_QA','yanYang']
]
turns.push(
  ['蓝马鸡生活在什么环境？','ECOLOGY_QA','yanYang'],['串场河文化和盐城有什么关系？','CULTURE_QA','luoTuo'],['怀远夜市有什么推荐？','FOOD_QA','shaHu'],['改成两天','ADJUST_TRIP','shaHu'],['草堰古盐运集散地有什么看点？','CULTURE_QA','luoTuo'],
  ['这个系统为什么会给出不同角色？','META_SYSTEM','shaHu'],['写一首关于月亮的诗','OUT_OF_DOMAIN','shaHu'],['带父母去盐城两天怎么玩？','TRIP_PLANNING','shaHu'],['第二天安排轻松一点','ADJUST_TRIP','shaHu'],['金雕在丹顶鹤湿地常见吗？','ECOLOGY_QA','yanYang'],
  ['盐城博物馆有什么值得看？','CULTURE_QA','luoTuo'],['建湖藕粉圆有什么特点？','FOOD_QA','shaHu'],['从盐城市区去条子泥怎么走？','GENERAL_DISCOVERY','shaHu'],['腾讯混元能做什么？','META_SYSTEM','shaHu'],['今天股票怎么样？','OUT_OF_DOMAIN','shaHu'],
  ['再说说丹顶鹤湿地生态','ECOLOGY_QA','yanYang'],['中阿交流在盐城有哪些体现？','CULTURE_QA','luoTuo'],['帮我安排两天盐城亲子游','TRIP_PLANNING','shaHu'],['预算降低一点','ADJUST_TRIP','shaHu'],['晚上想去盐镇水街','TRIP_PLANNING','shaHu'],
  ['兔狲适应什么环境？','ECOLOGY_QA','yanYang'],['海盐文化有什么特点？','CULTURE_QA','luoTuo'],['建湖早茶值得吃什么？','FOOD_QA','shaHu'],['回到刚才路线，别去东台','ADJUST_TRIP','shaHu'],['我就想白天去盐镇水街','CLARIFICATION_REQUIRED','shaHu'],
  ['滩涂猫能近距离接触吗？','ECOLOGY_QA','yanYang'],['盐城有哪些非遗？','CULTURE_QA','luoTuo'],['东台东台鱼汤面有什么特色？','FOOD_QA','shaHu'],['再规划三天盐城文化旅行','TRIP_PLANNING','shaHu'],['第三天不要太累','ADJUST_TRIP','shaHu']
)
const session=manager.startNewSession();let hasPlan=false
const rows=turns.map(([input,intent,expectedCharacter])=>{const route=responseModeRouter(input,hasPlan);if(route.intent==='TRIP_PLANNING')hasPlan=true;manager.append(input,'ok',session.sessionId);const latest=manager.contextForModel(session.sessionId,1).recent.filter(item=>item.role==='user').slice(-1)[0];const actualCharacter=character.select(input);const expected= input.includes('海盐文化')?'yanYang':expectedCharacter;return {input,intent:route.intent,character:actualCharacter,pass:route.intent===intent&&actualCharacter===expected&&latest&&latest.content===input}})
const failed=rows.filter(row=>!row.pass)
console.log(JSON.stringify({CONVERSATION_CONTEXT_STRESS:failed.length?'FAIL':'PASS',turns:rows.length,failed},null,2))
if(failed.length)process.exitCode=1
