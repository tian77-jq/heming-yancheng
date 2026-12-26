// 2026-12-25 v0.13 现行 AI 路由回归（替代宁夏时期 51 条旧用例）
const assert = require('assert')
const storage = new Map()
global.wx = {
  getStorageSync: key => storage.get(key),
  setStorageSync: (key, value) => storage.set(key, value),
  removeStorageSync: key => storage.delete(key)
}
const orchestrator = require('../utils/ai-orchestrator')
const memory = require('../utils/tourist-context-memory')
const { responseModeRouter } = require('../utils/response-mode-router')

const cases = [
  ['盐城有什么好玩的？', 'GENERAL_DISCOVERY', 'DIRECT_ANSWER', 'text'],
  ['第一次去盐城值得去哪？', 'GENERAL_DISCOVERY', 'DIRECT_ANSWER', 'text'],
  ['第一次来盐城注意什么？', 'GENERAL_DISCOVERY', 'DIRECT_ANSWER', 'text'],
  ['第一次来盐城吃什么？', 'FOOD_QA', 'FOOD_GUIDE', 'text'],
  ['海盐文化有什么故事？', 'CULTURE_QA', 'STORY_EXPLANATION', 'text'],
  ['带7岁孩子去条子泥怎么安排？', 'TRIP_PLANNING_NEEDS_DURATION', 'ASK_DURATION', 'text'],
  ['帮我安排两天盐城路线', 'TRIP_PLANNING', 'TRIP_PLAN', 'plan']
]

async function main () {
  const results = []
  for (const [input, intent, behavior, kind] of cases) {
    const session = orchestrator.startNewSession()
    const result = await orchestrator.respond(input, 'zh-CN', null, { sessionId: session.sessionId, turns: [] })
    const pass = result.intent === intent && result.response_behavior === behavior && result.kind === kind
    results.push({ input, intent: result.intent, behavior: result.response_behavior, kind: result.kind, pass })
    assert.strictEqual(pass, true, `${input} -> ${result.intent}/${result.response_behavior}/${result.kind}`)
  }

  // 景点文化问答必须直接回答，不能塞进行程规划或“先选几天”模板
  for (const input of ['中国海盐博物馆值得去吗？', '盐城博物馆值得去吗？']) {
    const session = orchestrator.startNewSession()
    const result = await orchestrator.respond(input, 'zh-CN', null, { sessionId: session.sessionId, turns: [] })
    const pass = result.kind === 'text' && ['GENERAL_DISCOVERY', 'CULTURE_QA'].includes(result.intent) && !/null天|请选择/.test(String(result.result && result.result.answer || ''))
    results.push({ input, intent: result.intent, behavior: result.response_behavior, kind: result.kind, pass })
    assert.strictEqual(pass, true, `${input} -> ${result.intent}/${result.kind}`)
  }

  // 已有行程时说“少走一点”必须走调整，而不是澄清
  assert.strictEqual(responseModeRouter('少走一点', true).intent, 'ADJUST_TRIP')
  results.push({ input: '少走一点（已有行程）', intent: 'ADJUST_TRIP', pass: true })

  // 多轮上下文：第一次/带父母/少走路 记忆要保留，且不能崩溃或出 null天
  const session = orchestrator.startNewSession()
  const state = { sessionId: session.sessionId, turns: [] }
  await orchestrator.respond('第一次去盐城', 'zh-CN', null, state)
  const second = await orchestrator.respond('带父母', 'zh-CN', null, state)
  const third = await orchestrator.respond('少走路', 'zh-CN', second.result && second.result.plan || null, state)
  const context = memory.load(session.sessionId)
  const contextPass = !!context.first_visit && context.companions.includes('parents') && context.action_limits.includes('low_walking') && third.kind === 'text' && !/null天/.test(String(third.result && third.result.answer || ''))
  results.push({ input: '第一次去盐城 → 带父母 → 少走路', intent: third.intent, pass: contextPass })
  assert.strictEqual(contextPass, true, 'multi-turn context not preserved')

  const passed = results.filter(item => item.pass).length
  console.log(JSON.stringify({ status: passed === results.length ? 'PASS' : 'FAIL', total: results.length, passed, results }, null, 2))
  if (passed !== results.length) process.exitCode = 1
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1 })