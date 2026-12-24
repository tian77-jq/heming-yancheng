const assert = require('assert')
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')

async function main() {
  const scrollCalls = []
  const storage = {}
  global.wx = {
    getStorageSync: key => storage[key],
    setStorageSync: (key, value) => { storage[key] = value },
    removeStorageSync: key => { delete storage[key] },
    showToast: () => {},
    nextTick: fn => fn(),
    pageScrollTo: options => {
      scrollCalls.push(options)
      if (options && typeof options.success === 'function') options.success()
    }
  }
  let capturedPage = null
  global.Page = config => { capturedPage = config }
  global.getApp = () => ({ globalData: { currentLocale: 'zh-CN' } })

  const runtimeState = require('../utils/runtime-state')
  const conversationState = require('../utils/conversation-state')
  const conversationGateway = require('../utils/conversation-gateway')

  const cultureQuestion = '丹顶鹤湿地的麋鹿和麋鹿怎么区分'
  runtimeState.setPendingTripRequest({
    query: cultureQuestion,
    autoStart: true,
    source: 'discover-world',
    mode: 'guide'
  })

  require('../pages/trip/index.js')
  assert(capturedPage, 'pages/trip/index.js did not register a Page')
  const page = Object.assign({}, capturedPage, { data: JSON.parse(JSON.stringify(capturedPage.data)) })
  page.setData = function (patch, callback) {
    Object.assign(this.data, patch)
    if (typeof callback === 'function') callback.call(this)
  }

  page.onLoad.call(page, {})
  await new Promise(resolve => setTimeout(resolve, 260))

  assert.strictEqual(page.data.isGuideMode, true, 'guide mode should stay active')
  assert.strictEqual(page.data.loading, false, 'answer request should finish')
  assert(page.data.petAnswer && /麋鹿（Vulpes vulpes）/.test(page.data.petAnswer.answer) && /麋鹿/.test(page.data.petAnswer.answer), 'grounded species answer should be rendered')
  assert.strictEqual(page.data.petAnswer.quality_gate, 'CULTURAL_FACT', 'culture answer should use the curated fact gate')
  assert(Array.isArray(page.data.petAnswer.sources) && page.data.petAnswer.sources.length >= 3, 'sources should stay visible')
  assert(scrollCalls.some(call => call.selector === '#petAnswerCard'), 'answer card should be scrolled into view')
  assert.strictEqual(page.data.localeText.ask, '让灵灵回答', 'guide submit label should be the ask label')

  const food = await conversationGateway.handle('我在盐城应该吃什么', { source: 'discover-world', entryMode: 'guide', conversationState: conversationState.empty() })
  assert(food && food.result && /盐城八大碗/.test(food.result.answer) && /东台鱼汤面|建湖藕粉圆/.test(food.result.answer), 'food answer should name real Yancheng foods')
  assert(!/中国海盐博物馆|海盐文化/.test(food.result.answer), 'food answer must not drift into scenic attractions')

  const pets = await conversationGateway.handle('丹顶鹤湿地有哪些萌宠，它们代表什么精神', { source: 'discover-world', entryMode: 'guide', conversationState: conversationState.empty() })
  assert(pets && pets.result && /守山、适应、韧劲/.test(pets.result.answer) && /坚韧负重、连接远方/.test(pets.result.answer), 'three-character meaning answer should cover rock goat, red fox and camel')
  assert(pets.result.sources.length >= 3, 'combined culture answer should attach multiple sources')

  const worldPrompts = [
    ['让丹顶鹤讲讲丹顶鹤湿地', 3, /丹顶鹤/],
    ['帮我认识盐城市区的城市文化', 4, /中国海盐博物馆/],
    ['让勺嘴鹬带我读懂中国海盐博物馆', 2, /世界遗产名录/],
    ['我在盐城应该吃什么', 2, /盐城八大碗/]
  ]
  for (const [question, minSources, pattern] of worldPrompts) {
    const routed = await conversationGateway.handle(question, { source: 'discover-world', entryMode: 'guide', conversationState: conversationState.empty() })
    assert(routed && routed.result && routed.result.quality_gate === 'CULTURAL_FACT', `${question} should hit curated cultural answer`)
    assert(pattern.test(routed.result.answer), `${question} answer should stay on topic`)
    assert((routed.result.sources || []).length >= minSources, `${question} should attach at least ${minSources} sources`)
  }

  const wxml = fs.readFileSync(path.join(root, 'pages', 'trip', 'index.wxml'), 'utf8')
  assert(wxml.includes('wx:if="{{!hasPlan && !loading && !petAnswer}}" class="starter-section"'), 'starter prompts must hide after an answer')
  assert(wxml.includes('id="petAnswerCard"'), 'answer card anchor should exist')
  assert(wxml.includes('{{isGuideMode?localeText.ask:localeText.generate}}'), 'guide mode should use the ask button label')
  assert(wxml.includes('{{isGuideMode?localeText.askPlaceholder:localeText.placeholder}}'), 'guide mode should use the ask placeholder')

  const zh = require('../locales/zh-CN')
  const en = require('../locales/en-US')
  const ar = require('../locales/ar')
  assert.strictEqual(zh.trip.ask, '让灵灵回答')
  assert.strictEqual(en.trip.ask, 'Ask Lingling')
  assert.strictEqual(en.persona.shahu.name, 'Red Fox', 'English fox species should be Red Fox')
  assert.strictEqual(ar.persona.shahu.name, 'الثعلب الأحمر', 'Arabic fox species should be red fox')
  assert(!/麋鹿/.test(zh.persona.shahu.name) && !/麋鹿/.test(zh.tripUi.routeTitle), 'Chinese runtime copy should not call the character 麋鹿')

  console.log(JSON.stringify({
    status: 'PASS',
    cases: [
      'guide auto-answer renders grounded species answer',
      'sources stay attached',
      'answer card scrolls into view',
      'starter prompts hide after answer',
      'food question stays on food and avoids attraction drift',
      'three-character meaning answer covers all three characters',
      'all four discover-world prompts hit curated answers with sources',
      'guide button and placeholder are mode-specific',
      'en/ar fox species corrected'
    ],
    scrollSelectors: scrollCalls.map(call => call.selector)
  }, null, 2))
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})