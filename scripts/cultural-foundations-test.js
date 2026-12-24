const assert = require('assert')
const foundations = require('../knowledge/cultural-foundations')
const ask = require('../utils/ask-pet-ai')

async function main() {
  const refs = foundations.REFS
  const wps = refs.filter(item => item.group === 'wps')
  const core = refs.filter(item => item.group === 'core')
  assert.ok(refs.length >= 20, `refs too few: ${refs.length}`)
  assert.ok(wps.length === 10, `wps refs expected 10, got ${wps.length}`)
  assert.ok(core.length >= 10, `core refs too few: ${core.length}`)
  assert.ok(refs.every(item => item.id && item.authors && item.title && item.journal && item.year), 'incomplete ref fields')
  assert.strictEqual(new Set(refs.map(item => item.id)).size, refs.length, 'duplicate ref id')

  const chapters = foundations.getChaptersForUI()
  assert.ok(chapters.length === 4, `chapters expected 4, got ${chapters.length}`)
  assert.ok(chapters.every(item => item.title && item.summary && item.points.length >= 3 && item.productLink && item.refText), 'incomplete chapter')

  const deeps = foundations.getDeepDivesForUI()
  assert.ok(deeps.length === 3, `deep dives expected 3, got ${deeps.length}`)
  assert.ok(deeps.every(item => item.storySeeds.length === 3 && item.dontSay.length >= 2 && item.refText), 'incomplete deep dive')

  const cases = [
    ['海盐文化是什么？', 'foundation-rockart-what', '海盐文化'],
    ['丹顶鹤为什么是丹顶鹤湿地的名片？', 'foundation-rock-goat-namecard', '丹顶鹤'],
    ['麋鹿为什么在丹顶鹤湿地常见？', 'foundation-fox-helan', '麋鹿'],
    ['勺嘴鹬为什么代表海盐文化？', 'foundation-camel-silkroad', '勺嘴鹬'],
    ['丹顶鹤湿地有哪些生态故事？', 'culture-rock-goat', '丹顶鹤湿地'],
    ['麋鹿和麋鹿有什么区别？', 'culture-red-fox', '麋鹿']
  ]
  const rows = []
  for (const [question, expectedId, mustContain] of cases) {
    const result = await ask.ask(question, 'zh-CN', null, {})
    const pass = result.source === 'grounded-knowledge' &&
      result.quality_gate === 'CULTURAL_FACT' &&
      result.knowledgeIds.includes(expectedId) &&
      Array.isArray(result.sources) && result.sources.length >= 3 &&
      String(result.answer).includes(mustContain)
    rows.push({ question, pass, id: result.knowledgeIds && result.knowledgeIds[0], sources: (result.sources || []).length })
    assert.ok(pass, `foundation answer failed: ${question}`)
  }

  const night = await ask.ask('盐城市区晚上去哪玩？', 'zh-CN', null, {})
  const nightPass = (night.knowledgeIds || []).includes('lanshan-park') && String(night.answer).includes('盐镇水街')
  assert.ok(nightPass, 'night recommendation regression')

  console.log(JSON.stringify({
    status: 'PASS',
    refs: refs.length,
    wpsRefs: wps.length,
    coreRefs: core.length,
    chapters: chapters.length,
    deepDives: deeps.length,
    answers: rows,
    night: { pass: nightPass, ids: night.knowledgeIds }
  }, null, 2))
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1 })