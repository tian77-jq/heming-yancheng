const fs = require('fs')
const path = require('path')
const assert = require('assert')
const ROOT = path.join(__dirname, '..')
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')

const storage = new Map()
const capturedMessages = []
const mockDays = () => ({
  summary: '两天盐城市区慢行：一天看海盐文化，一天逛城市博物馆，车程与停留都留有余地。',
  days: [
    { date: '第1天', theme: '海盐文化与城市水岸', items: [
      { time: '09:00', type: 'attraction', knowledgeId: 'xixia-tombs', reason: '先看海盐如何写进盐城的名字。', duration: '2小时' },
      { time: '12:00', type: 'rest', name: '午餐与休息', reason: '留出用餐与步行缓冲。', duration: '1小时' },
      { time: '14:30', type: 'attraction', knowledgeId: 'helan-rock-painting', reason: '沿着串场河看水街的老盐摊与夜色。', duration: '2小时' }
    ] },
    { date: '第2天', theme: '城市博物馆与街巷慢行', items: [
      { time: '09:30', type: 'attraction', knowledgeId: 'ningxia-museum', reason: '从城市博物馆补齐盐城的历史脉络。', duration: '2小时' },
      { time: '12:00', type: 'rest', name: '午餐与休息', reason: '留出用餐与步行缓冲。', duration: '1小时' }
    ] }
  ],
  tips: ['高德位置与车程为静态参考，出发前请复核。']
})
global.wx = {
  getStorageSync: key => storage.get(key),
  setStorageSync: (key, value) => storage.set(key, value),
  removeStorageSync: key => storage.delete(key),
  cloud: {
    init() {},
    extend: {
      AI: {
        createModel: () => ({
          generateText: async request => {
            capturedMessages.push(request.messages)
            return { choices: [{ message: { content: JSON.stringify(mockDays()) } }] }
          }
        })
      }
    }
  }
}

const tripCart = require('../utils/trip-cart')
const tripAgent = require('../utils/trip-agent')
const locationContext = require('../utils/amap-location-context')
const cloudAI = require('../utils/cloud-ai')

async function main() {
  const indexWxml = read('pages/index/index.wxml')
  const indexJs = read('pages/index/index.js')
  const tripWxml = read('pages/trip/index.wxml')
  const tripJs = read('pages/trip/index.js')
  const exportWxml = read('feature/trip-export/index.wxml')
  const exportJs = read('feature/trip-export/index.js')

  assert(indexWxml.includes('先逛风物，再排路线'), 'homepage hero CTA leads with browsing')
  assert(!indexWxml.includes('让 AI 排一条路线'), 'homepage no longer promises instant route generation')
  assert(indexJs.includes('/pages/trip/index?mode=plan&source=home-entry'), 'AI trip card opens an empty workspace')
  assert(!/entries=\[[\s\S]*?pages\/trip\/index[^\n]*prompt=/.test(indexJs.slice(0, indexJs.indexOf('const colors'))), 'AI trip card carries no auto-start prompt')
  assert(indexJs.includes("newTrip(){wx.switchTab({url:'/pages/shop/index'})}"), 'newTrip sends visitors to browse first')
  assert(indexJs.includes("autoStart:false"), 'home plan entries do not auto-generate')
  assert(tripWxml.includes('browse-first-card') && tripWxml.includes('goBrowse'), 'trip page has browse-first guidance when cart is empty')
  assert(tripJs.includes('goBrowse(){wx.switchTab'), 'trip guidance jumps to browse page')

  const selected = [
    { id: 'xixia-tombs', type: 'attraction', name: '中国海盐博物馆', selected: true },
    { id: 'wuyou-zuiluo', type: 'food', name: '伍佑醉螺', selected: true },
    { id: 'longgang-guotie', type: 'food', name: '龙冈锅贴', selected: true }
  ]
  const basePrompt = '第一次来盐城，2天时间，从盐城市区开始，喜欢历史文化和美食，节奏适中'
  const composed = tripCart.promptWithSelection(basePrompt, selected)
  assert(composed.includes('伍佑醉螺') && composed.includes('龙冈锅贴'), 'selected foods are copied into the plan prompt')
  assert(composed.includes('必须全部纳入行程') && composed.includes('美食安排进午餐'), 'selected prompt states food is a hard requirement')
  const constraints = tripAgent.parseConstraints(composed)
  assert.deepStrictEqual(constraints.requestedFoods, ['wuyou-zuiluo', 'longgang-guotie'], 'constraints parse both selected foods')
  assert.deepStrictEqual(constraints.requestedStops, ['xixia-tombs'], 'constraints parse selected attraction')
  assert.strictEqual(constraints.days, 2, 'constraints keep requested duration')

  const result = await cloudAI.generateTripPlan(composed, constraints, 'zh-CN', { days: [] })
  const items = result.days.flatMap(day => day.items || [])
  const foods = items.filter(item => item.type === 'food').map(item => item.id || item.knowledgeId)
  assert(foods.includes('wuyou-zuiluo') && foods.includes('longgang-guotie'), 'cloud plan auto-fills selected foods even when the model omitted them')
  const retryCall = capturedMessages.find(msgs => msgs.some(msg => String(msg.content || '').includes('漏掉了用户明确点名的')))
  assert(retryCall, 'missing selected foods trigger a model repair retry')
  assert(retryCall.some(msg => String(msg.content || '').includes('美食：伍佑醉螺、龙冈锅贴')), 'repair prompt names missing foods')
  assert(capturedMessages[0][0].content.includes('constraints.requestedFoods 里的美食都必须出现在行程里'), 'planner system rule treats selected food as hard constraint')

  const annotated = locationContext.annotatePlan(result, constraints)
  const foodItems = annotated.days.flatMap(day => day.items).filter(item => item.type === 'food')
  assert(foodItems.length >= 2, 'tagged foods remain in annotated plan')
  for (const food of foodItems) {
    assert(food.amap && food.amap.searchOnly === true, 'food carries AMap search-only metadata')
    assert(food.amap.uri.includes('uri.amap.com/search?keyword='), 'food AMap URI is a search link, not a fabricated coordinate')
    assert(!('latitude' in food.amap) && !('longitude' in food.amap), 'food does not fabricate store coordinates')
  }
  const newSpot = locationContext.annotateItem({ type: 'attraction', id: 'dayangwan', name: '大洋湾生态旅游景区' })
  assert(newSpot.amap && newSpot.amap.searchOnly === true, 'newly expanded attraction without stored coordinates also gets AMap search fallback')
  assert(tripWxml.includes("planItem.amap.searchOnly?'1':'0'") && tripWxml.includes('高德找店'), 'trip card exposes AMap find-shop entry for food')
  assert(tripJs.includes('copySearch') && tripJs.includes('去高德搜索'), 'trip AMap tap copies a search link for food')
  assert(exportWxml.includes("it.amap.searchOnly?'1':'0'") && exportWxml.includes('高德找店'), 'export card exposes AMap find-shop entry')
  assert(exportJs.includes('item.amap.searchOnly') && exportJs.includes('高德搜索：'), 'export text and poster explain food AMap search')

  console.log('v014-home-selection-food-test PASS: browse-first homepage, selected foods hard-guaranteed, AMap find-shop metadata')
}
main().catch(error => { console.error(error.stack || error); process.exitCode = 1 })
