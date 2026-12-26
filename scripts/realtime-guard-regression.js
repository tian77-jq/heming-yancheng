// Regression for v0.10.3:
// 1) A non-realtime food/story question must keep the model's substantive
//    answer even when a sentence mentions opening hours/price; only the
//    realtime clause is removed and a caveat is appended.
// 2) A genuinely realtime question still gets the safety template, but is
//    marked as safety-template so the UI does not call it cloud AI content.
const assert = require('assert')
const guard = require('../utils/hallucination-guard')
const cloudAI = require('../utils/cloud-ai')
const askPet = require('../utils/ask-pet-ai')

async function run() {
  assert.strictEqual(guard.asksRealtimeInfo('东台鱼汤面有什么值得了解和注意的？'), false)
  assert.strictEqual(guard.asksRealtimeInfo('中国海盐博物馆几点关门？'), true)
  assert.strictEqual(guard.asksRealtimeInfo('明天盐城天气怎么样？'), true)
  const stripped = guard.stripRealtimeClaims('东台鱼汤面是早餐，汤白面韧，具体营业时间以门店为准。')
  assert.strictEqual(stripped, '东台鱼汤面是早餐，汤白面韧')

  const originalAskPet = cloudAI.askPet
  try {
    // Case A: non-realtime question, model answer includes an opening-hours clause.
    cloudAI.askPet = async () => ({
      type: 'REALTIME_UNVERIFIED',
      answer: '东台鱼汤面最值得尝的是乳白鱼汤，面条细滑，本地人常当早餐。具体营业时间以门店为准。',
      knowledgeIds: ['lamb-noodles']
    })
    const a = await askPet.ask('东台鱼汤面有什么值得了解和注意的？', 'zh-CN', undefined, { toolContext: {}, hostContext: {}, intent: 'FOOD_QA', responseBehavior: 'FOOD_GUIDE' })
    assert.strictEqual(a.source, 'cloud')
    assert.strictEqual(a.type, 'FACT')
    assert.strictEqual(a.realtimeSanitized, true)
    assert(a.answer.includes('乳白鱼汤'), 'must keep substantive AI content')
    assert(a.answer.includes('面条细滑'), 'must keep substantive AI content')
    assert(!a.answer.includes('具体营业时间以门店为准'), 'must remove unverified realtime clause')
    assert(a.answer.includes(guard.REALTIME_CAVEAT), 'must append still-unverified caveat')
    console.log('CASE_A_OK', a.answer)

    // Case B: explicit realtime question -> safety template + honest origin.
    cloudAI.askPet = async () => ({ type: 'FACT', answer: '中国海盐博物馆每天 9:00-17:00 开放，17:00 关门。', knowledgeIds: ['xixia-tombs'] })
    const b = await askPet.ask('中国海盐博物馆几点关门？', 'zh-CN', undefined, { toolContext: {}, hostContext: {}, intent: 'CULTURE_QA', responseBehavior: 'STORY_EXPLANATION' })
    assert.strictEqual(b.answer, '实时信息暂未核验，请以官方最新信息为准。')
    assert.strictEqual(b.answerOrigin, 'safety-template')
    assert.strictEqual(b.source, 'local-fallback')
    console.log('CASE_B_OK', b.type, b.answerOrigin)

    // Case C: normal food answer with no realtime terms remains intact.
    cloudAI.askPet = async () => ({ type: 'FACT', answer: '东台鱼汤面的精髓是乳白鱼汤，鲫鱼和鱼骨久熬，面条细滑，本地人常当早餐。', knowledgeIds: ['lamb-noodles'] })
    const c = await askPet.ask('东台鱼汤面有什么值得了解和注意的？', 'zh-CN', undefined, { toolContext: {}, hostContext: {}, intent: 'FOOD_QA', responseBehavior: 'FOOD_GUIDE' })
    assert.strictEqual(c.source, 'cloud')
    assert.strictEqual(c.answerOrigin, 'cloud-model')
    assert.strictEqual(c.realtimeSanitized, undefined)
    assert(c.answer.includes('乳白鱼汤'))
    console.log('CASE_C_OK', c.answer)
  } finally {
    cloudAI.askPet = originalAskPet
  }
  console.log('REALTIME_GUARD_REGRESSION_PASS')
}
run().catch(error => { console.error('REALTIME_GUARD_REGRESSION_FAIL', error && error.stack || error); process.exit(1) })