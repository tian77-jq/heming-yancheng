// Regression for v0.11: city lens weights + model-first answer retention.
const assert = require('assert')
const cityLens = require('../utils/city-lens')
const cloudAI = require('../utils/cloud-ai')
const askPet = require('../utils/ask-pet-ai')

async function run() {
  const presetIds = cityLens.PRESETS.map(item => item.id)
  assert.deepStrictEqual(presetIds, ['balanced', 'history', 'city', 'future', 'life'])
  for (const id of presetIds) {
    const weights = cityLens.normalizeWeights(cityLens.getPreset(id).weights)
    assert.strictEqual(Object.values(weights).reduce((a, b) => a + b, 0), 100)
  }

  const museumHistory = cityLens.resolve({ presetId: 'history', itemId: 'xixia-tombs' })
  assert.strictEqual(museumHistory.placeName, '中国海盐博物馆')
  assert.strictEqual(museumHistory.presetLabel, '历史人文')
  assert.strictEqual(Object.values(museumHistory.combinedWeights).reduce((a, b) => a + b, 0), 100)
  assert(museumHistory.prompt.includes('历史人文'))
  assert(museumHistory.prompt.includes('中国海盐博物馆'))
  assert(museumHistory.prompt.includes('历史来历'))
  assert(museumHistory.prompt.includes('政治与治理'))
  assert(museumHistory.prompt.includes('220—360'))
  assert(!museumHistory.prompt.includes('六段固定'))

  const craneFuture = cityLens.resolve({ presetId: 'future', itemId: 'helan-mountain' })
  assert.strictEqual(craneFuture.placeName, '丹顶鹤湿地')
  assert(craneFuture.combinedWeights.future >= craneFuture.combinedWeights.history, 'future preset + wetland should prioritise future')
  assert(craneFuture.prompt.includes('未来与生态'))

  const noodleLife = cityLens.resolve({ presetId: 'life', itemId: 'lamb-noodles' })
  assert.strictEqual(noodleLife.placeName, '东台鱼汤面')
  assert(noodleLife.combinedWeights.life >= 25, 'life preset + food should make life-experience weight high')

  const questionMatch = cityLens.resolve({ presetId: 'history', question: '丹顶鹤湿地有什么值得了解和注意的？' })
  assert.strictEqual(questionMatch.placeName, '丹顶鹤湿地')

  cityLens.savePreset('future')
  assert.strictEqual(cityLens.load().presetId, 'future')
  cityLens.savePreset('balanced')
  assert.strictEqual(cityLens.load().presetId, 'balanced')

  const originalAskPet = cloudAI.askPet
  const originalAskOpen = cloudAI.askOpen
  try {
    // 1) Lens prompt + expanded style reach the model; substantive cloud answer is kept.
    let captured = null
    cloudAI.askPet = async (question, agent, facts, locale, options) => {
      captured = options
      return {
        type: 'FACT',
        answer: '中国海盐博物馆把两千多年的煮海为盐史讲成一条清楚的线：从汉代盐铁制度、串场河盐运，到今天的城市公共文化空间。它不只是看展，更是理解盐城“因盐而生”的钥匙。今天的馆陈也在回应城市更新与公共教育，让老盐业记忆成为市民共享的文化客厅。未来，这里可以继续把海盐遗产与湿地的生态叙事连接起来，让游客从一件制盐工具看懂一座城如何向海而生。',
        knowledgeIds: ['xixia-tombs']
      }
    }
    const a = await askPet.ask('中国海盐博物馆有什么值得了解和注意的？', 'zh-CN', undefined, {
      toolContext: {}, hostContext: {}, intent: 'CULTURE_QA', responseBehavior: 'STORY_EXPLANATION',
      lensPresetId: 'history', lensItemId: 'xixia-tombs', lensItemType: 'attraction'
    })
    assert(captured && captured.lensPrompt, 'lens prompt must be passed to cloudAI.askPet')
    assert(captured.lensPrompt.includes('历史人文'))
    assert(captured.lensPrompt.includes('中国海盐博物馆'))
    assert(captured.lensPrompt.includes('历史25%') || captured.lensPrompt.includes('历史2'), 'combined weight should be concrete')
    assert(captured.personality.max >= 340, 'lens answer should allow a deeper 340+ character style budget')
    assert.strictEqual(a.source, 'cloud')
    assert.strictEqual(a.answerOrigin, 'cloud-model')
    assert.strictEqual(a.cityLens.presetLabel, '历史人文')
    assert(a.answer.includes('海盐博物馆'))
    console.log('LENS_PROMPT_OK', a.cityLens.weights)

    // 2) Model-first: model returned type=UNKNOWN with no knowledgeIds, but body is substantive.
    cloudAI.askPet = async () => ({
      type: 'UNKNOWN',
      answer: '东台鱼汤面讲究“汤白如乳、面细而韧”，鲫鱼、猪骨和鳝骨久熬成汤，是东台人清早最踏实的一碗。它背后是里下河水乡的鱼米之便，也是盐城早餐摊上的日常烟火。',
      knowledgeIds: []
    })
    const b = await askPet.ask('东台鱼汤面有什么值得了解和注意的？', 'zh-CN', undefined, {
      toolContext: {}, hostContext: {}, intent: 'FOOD_QA', responseBehavior: 'FOOD_GUIDE', lensPresetId: 'life'
    })
    assert.strictEqual(b.source, 'cloud', 'valid model body must not be replaced just because type=UNKNOWN/knowledgeIds empty')
    assert.strictEqual(b.answerOrigin, 'cloud-model')
    assert(b.answer.includes('汤白如乳'))
    assert.strictEqual(b.cityLens.presetLabel, '烟火与拍照')
    console.log('MODEL_FIRST_UNKNOWN_KEPT_OK', b.answer.slice(0, 24))

    // 3) Soft quality warning (no knowledge-name anchor) keeps the model's useful body.
    cloudAI.askPet = async () => ({
      type: 'FACT',
      answer: '这碗面最动人的是乳白鱼汤，鲫鱼和鱼骨熬到汤色像牛奶，面条细滑，撒一点葱花和胡椒粉，清早吃完整个人都暖了。',
      knowledgeIds: ['lamb-noodles']
    })
    const c = await askPet.ask('东台鱼汤面有什么值得了解和注意的？', 'zh-CN', undefined, {
      toolContext: {}, hostContext: {}, intent: 'FOOD_QA', responseBehavior: 'FOOD_GUIDE'
    })
    assert.strictEqual(c.source, 'cloud')
    assert.strictEqual(c.answerOrigin, 'cloud-model')
    assert.strictEqual(c.quality_gate, 'CLOUD_ANSWER_KEPT_WITH_WARNING')
    console.log('SOFT_QUALITY_KEPT_OK', c.quality_gate)

    // 4) Truly empty/placeholder output still falls back to curated knowledge.
    cloudAI.askPet = async () => ({ type: 'FACT', answer: '', knowledgeIds: ['lamb-noodles'] })
    const d = await askPet.ask('东台鱼汤面有什么值得了解和注意的？', 'zh-CN', undefined, {
      toolContext: {}, hostContext: {}, intent: 'FOOD_QA', responseBehavior: 'FOOD_GUIDE'
    })
    assert.strictEqual(d.source, 'local-fallback')
    assert.strictEqual(d.answerOrigin, 'knowledge-template')
    assert.strictEqual(d.quality_gate, 'EMPTY_OR_PLACEHOLDER_ANSWER')
    console.log('EMPTY_FALLBACK_OK', d.answerOrigin)

    // 5) Open-answer path also receives the lens prompt.
    let openOptions = null
    cloudAI.askOpen = async (question, agent, facts, locale, options) => {
      openOptions = options
      return { type: 'OPEN_ANSWER', answer: '盐城的城市气质来自海盐、湿地与人的长期相处：先民煮海为盐，串场河把盐运向四方，今天的黄海湿地又把生态保护写进城市未来。', knowledgeIds: [] }
    }
    const e = await askPet.ask('用一句话说说盐城为什么特别', 'zh-CN', undefined, {
      toolContext: {}, hostContext: {}, intent: 'GENERAL_DISCOVERY', forceOpen: true, lensPresetId: 'city'
    })
    assert(openOptions && openOptions.lensPrompt && openOptions.lensPrompt.includes('城市与产业'))
    assert.strictEqual(e.source, 'cloud')
    assert(e.answer.length > 20)
    console.log('OPEN_PATH_LENS_OK', e.answer.slice(0, 18))
  } finally {
    cloudAI.askPet = originalAskPet
    cloudAI.askOpen = originalAskOpen
    cityLens.savePreset('balanced')
  }
  console.log('CITY_LENS_REGRESSION_PASS')
}
run().catch(error => { console.error('CITY_LENS_REGRESSION_FAIL', error && error.stack || error); process.exit(1) })