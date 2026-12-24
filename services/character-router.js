const PERSONAS = require('./persona-config')
const CHARACTERS = Object.assign({}, PERSONAS, {
  yanYang: Object.assign({}, PERSONAS.yanYang, { legacyId: 'rock-goat', image: PERSONAS.yanYang.avatar, focus: PERSONAS.yanYang.knowledgeFocus }),
  shaHu: Object.assign({}, PERSONAS.shaHu, { legacyId: 'sand-fox', image: PERSONAS.shaHu.avatar, focus: PERSONAS.shaHu.knowledgeFocus }),
  luoTuo: Object.assign({}, PERSONAS.luoTuo, { legacyId: 'camel', image: PERSONAS.luoTuo.avatar, focus: PERSONAS.luoTuo.knowledgeFocus })
})

function normalize(value) {
  if (CHARACTERS[value]) return value
  const item = Object.values(CHARACTERS).find(character => character.legacyId === value)
  return item ? item.id : 'shaHu'
}

function intent(question) {
  const text = String(question || '')
  if (/海盐文化/.test(text)) return 'CULTURE_HISTORY'
  if (/美食|吃什么|必吃|盐城八大碗|建湖藕粉圆|盐城鸡蛋饼|阜宁大糕|东台鱼汤面|河鲜|夜市/.test(text)) return 'FOOD'
  if (/海盐|海盐文化|串场河文化|历史|非遗|红色铁军|新四军|博物馆|草堰古盐运集散地|文化价值|文明/.test(text)) return 'CULTURE_HISTORY'
  if (/晚上|夜游|去哪玩|怎么玩|路线|行程|交通|住宿|景点推荐|几天|几点去|景点|景区|公园|适合看|预算/.test(text)) return /晚上|夜游/.test(text) ? 'NIGHT_TRAVEL' : 'TRAVEL_PLAN'
  if (/丹顶鹤湿地|丹顶鹤|麋鹿|勺嘴鹬|震旦鸦雀|生态|自然保护|动植物|湿地|候鸟|滩涂|森林|环境/.test(text)) return 'ECOLOGY'
  return 'GENERAL_NINGXIA'
}

function select(question, hint) {
  const routedIntent = intent(question)
  const byIntent = { ECOLOGY: 'yanYang', CULTURE_HISTORY: 'luoTuo', TRAVEL_PLAN: 'shaHu', SCENIC_RECOMMEND: 'shaHu', FOOD: 'shaHu', NIGHT_TRAVEL: 'shaHu', TRANSPORT: 'shaHu', IP_STORY: 'shaHu', GENERAL_NINGXIA: 'shaHu' }
  // Legacy hints are accepted only when there is no topic evidence to contradict them.
  if (routedIntent === 'GENERAL_NINGXIA' && hint) return normalize(hint)
  return byIntent[routedIntent]
}

function get(id) { return CHARACTERS[normalize(id)] }

function toAgent(characterId) {
  const character = get(characterId)
  return { id: character.legacyId || character.id, name: character.name, role: character.role, avatar: character.avatar, character: character.id }
}

module.exports = { CHARACTERS, normalize, select, get, intent, toAgent }
