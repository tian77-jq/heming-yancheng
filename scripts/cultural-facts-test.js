const assert = require('assert')
const ask = require('../utils/ask-pet-ai')

async function main() {
  const cases = [
    ['丹顶鹤代表什么精神？', 'culture-red-crane', '丹顶鹤'],
    ['麋鹿和麋鹿有什么区别？', 'culture-milu', '麋鹿'],
    ['勺嘴鹬是丹顶鹤湿地野生的吗？', 'culture-spoonbill', '勺嘴鹬'],
    ['丹顶鹤湿地有哪些生态故事？', 'culture-red-crane', '丹顶鹤湿地']
  ]
  const rows = []
  for (const [question, expectedId, mustContain] of cases) {
    const result = await ask.ask(question, 'zh-CN', null, { intent: 'ECOLOGY_QA' })
    const pass = result.source === 'grounded-knowledge' &&
      result.quality_gate === 'CULTURAL_FACT' &&
      Array.isArray(result.sources) && result.sources.length >= 2 &&
      result.knowledgeIds.includes(expectedId) &&
      String(result.answer).includes(mustContain)
    rows.push({ question, pass, source: result.source, gate: result.quality_gate, sources: (result.sources || []).length })
    assert.ok(pass, `cultural fact failed: ${question}`)
  }
  console.log(JSON.stringify({ status: 'PASS', cases: rows.length, rows }, null, 2))
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1 })