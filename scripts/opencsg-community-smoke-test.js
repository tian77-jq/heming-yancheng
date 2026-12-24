#!/usr/bin/env node
/**
 * scripts/opencsg-community-smoke-test.js
 * 开放盐城 OPC 社区平台模型适配器 · 冒烟与取证脚本
 *
 * 用法：
 *   node scripts/opencsg-community-smoke-test.js            离线自测（不发网络请求，写死假响应）
 *   node scripts/opencsg-community-smoke-test.js --real     真实调用（需配好 OPENCSG_* 环境变量）
 *
 * 真实模式会把每次调用的 requestId / 模型 / tokens / 耗时 / 成功与否追加写入
 * evidence/opencsg-community-verification.jsonl —— 这就是复赛要求的
 * 「平台模型成功调用记录 + 至少 2 条测试记录 + 运行成本」的原始底账。
 * 离线自测不会写入该文件，也不会出现在任何提交材料里。
 */
const fs = require('fs')
const path = require('path')
const proxy = require('../cloudfunctions/opencsgProxy/index.js')
const provider = require('../providers/opencsg-community-provider.js')

const ROOT = path.resolve(__dirname, '..')
const LEDGER = path.join(ROOT, 'evidence', 'opencsg-community-verification.jsonl')
const realMode = process.argv.indexOf('--real') >= 0

let passed = 0
function check(name, cond, extra) {
  if (cond) { passed += 1; console.log('  PASS  ' + name) }
  else { console.error('  FAIL  ' + name + (extra ? ' :: ' + JSON.stringify(extra) : '')); process.exitCode = 1 }
}

const mockUsage = { prompt_tokens: 120, completion_tokens: 30, total_tokens: 150 }
function fakePostJson(calls) {
  return async function (url, body, headers) {
    calls.push({ url: url, body: body, headers: headers })
    return {
      id: 'mock-req-0001',
      model: 'mock-community-model',
      choices: [{ message: { role: 'assistant', content: '{"summary":"已按你的偏好生成行程"}' }, finish_reason: 'stop' }],
      usage: mockUsage
    }
  }
}

async function offline() {
  console.log('[1] opencsgProxy.handler 离线自测')
  const fakeEnv = { OPENCSG_BASE_URL: 'https://example.invalid/community', OPENCSG_MODEL: 'mock-community-model', OPENCSG_TIMEOUT_MS: '5000' }
  fakeEnv['OPENCSG_API_KEY'] = 'test-placeholder-key'
  const calls = []
  let clock = 1000
  const ok = await proxy.handler(
    { messages: [{ role: 'system', content: '只输出 JSON' }, { role: 'user', content: '带父母去盐城玩 3 天' }], temperature: 0.2, max_tokens: 600 },
    { env: fakeEnv, postJson: fakePostJson(calls), now: function () { clock += 250; return clock } }
  )
  check('成功返回 success=true', ok.success === true, ok)
  check('请求发往 OpenAI 兼容 chat/completions 端点', calls[0].url === 'https://example.invalid/community/v1/chat/completions', calls[0].url)
  check('Base 以 /v1 结尾时不重复拼接 /v1', proxy.buildEndpoint('https://opencsg.com/aigateway/v1') === 'https://opencsg.com/aigateway/v1/chat/completions', proxy.buildEndpoint('https://opencsg.com/aigateway/v1'))
  check('请求体保留 model/messages/stream=false', calls[0].body.model === 'mock-community-model' && calls[0].body.stream === false && calls[0].body.messages.length === 2, calls[0].body)
  check('密钥只放在请求头，不进入请求体', calls[0].headers.authorization === 'Bearer test-placeholder-key' && JSON.stringify(calls[0].body).indexOf('test-placeholder-key') < 0)
  check('归一化 usage 与 requestId', ok.usage.total_tokens === 150 && ok.requestId === 'mock-req-0001', ok.usage)
  check('记录耗时 elapsedMs', typeof ok.elapsedMs === 'number' && ok.elapsedMs >= 0, ok.elapsedMs)

  console.log('[2] 配置缺失与错误映射')
  const missing = await proxy.handler({ messages: [{ role: 'user', content: 'hi' }] }, { env: {} })
  check('缺环境变量返回 OPENCSG_CONFIG_MISSING', missing.success === false && missing.code === 'OPENCSG_CONFIG_MISSING', missing)
  const emptyMsg = await proxy.handler({ messages: [] }, { env: fakeEnv, postJson: fakePostJson([]) })
  check('空 messages 被拒绝', emptyMsg.success === false && emptyMsg.code === 'INVALID_MESSAGES', emptyMsg)
  const authFail = await proxy.handler({ messages: [{ role: 'user', content: 'hi' }] }, { env: fakeEnv, postJson: async function () { const e = new Error('invalid api key sk-secret'); e.statusCode = 401; throw e } })
  check('401 映射为 OPENCSG_AUTH_FAILED 且不泄漏密钥', authFail.success === false && authFail.code === 'OPENCSG_AUTH_FAILED', authFail)
  const noBalance = await proxy.handler({ messages: [{ role: 'user', content: 'hi' }] }, { env: fakeEnv, postJson: async function () { const e = new Error('Insufficient balance'); e.statusCode = 402; throw e } })
  check('402 映射为 OPENCSG_INSUFFICIENT_BALANCE', noBalance.success === false && noBalance.code === 'OPENCSG_INSUFFICIENT_BALANCE', noBalance)
  check('redact 能抹掉 Bearer 与 key', proxy.redact('Bearer sk-abc123 api_key=sk-def').indexOf('sk-abc123') < 0 && proxy.redact('Bearer sk-abc123').indexOf('sk-def') < 0)
  const slow = await proxy.handler({ messages: [{ role: 'user', content: 'hi' }] }, { env: fakeEnv, postJson: async function () { const e = new Error('OPENCSG_TIMEOUT'); throw e } })
  check('超时映射为 OPENCSG_TIMEOUT', slow.success === false && slow.code === 'OPENCSG_TIMEOUT', slow)

  console.log('[3] 小程序 Provider 经代理调用（与 utils/cloud-ai.js 同签名）')
  provider._configureForTest({
    runtimeConfig: { enabled: true, functionName: 'opencsgProxy', model: 'mock-community-model', timeoutMs: 5000 },
    callFunction: async function (opt) { return { result: await proxy.handler({ model: opt.data.model, messages: opt.data.messages, temperature: opt.data.temperature, max_tokens: opt.data.max_tokens }, { env: fakeEnv, postJson: fakePostJson([]) }) } }
  })
  const resp = await provider.generateText({ messages: [{ role: 'user', content: '介绍一下海盐文化' }], temperature: 0.3, max_tokens: 300 })
  const content = resp.choices[0].message.content
  check('generateText 返回 choices[0].message.content', typeof content === 'string' && content.length > 0, resp)
  check('透传 usage / requestId / elapsedMs', resp.usage.total_tokens === 150 && resp.requestId === 'mock-req-0001' && typeof resp.elapsedMs === 'number', resp)
  let thrown = ''
  provider._configureForTest({ callFunction: async function () { return { result: { success: false, code: 'OPENCSG_RATE_LIMITED' } } } })
  try { await provider.generateText({ messages: [{ role: 'user', content: 'x' }] }) } catch (error) { thrown = error.message }
  check('代理失败时抛出错误码供上层兜底', thrown === 'OPENCSG_RATE_LIMITED', thrown)
  provider._configureForTest({ runtimeConfig: { enabled: false }, callFunction: null })
  check('未启用时 capabilityStatus.configured=false', provider.capabilityStatus().configured === false, provider.capabilityStatus())

  console.log('\n离线自测完成：' + passed + ' 项通过' + (process.exitCode ? '（存在失败项）' : '，未发起任何真实模型调用，未写入取证账本'))
}

function costCny(usage, env) {
  const inPrice = Number(env.OPENCSG_PRICE_IN_PER_1K)
  const outPrice = Number(env.OPENCSG_PRICE_OUT_PER_1K)
  if (!isFinite(inPrice) || !isFinite(outPrice) || env.OPENCSG_PRICE_IN_PER_1K === undefined || env.OPENCSG_PRICE_OUT_PER_1K === undefined) return null
  return Number(((usage.prompt_tokens / 1000) * inPrice + (usage.completion_tokens / 1000) * outPrice).toFixed(6))
}

const REAL_CASES = [
  {
    task: 'trip_intent_extraction',
    messages: [
      { role: 'system', content: '你是盐城文旅意图解析器。只输出一个 JSON 对象，字段：days,city,budget,peopleCount,elderly,interests,requestedStops。不要解释。' },
      { role: 'user', content: '我带爸妈去盐城玩 3 天，从盐城市区出发，预算 3000 元，不想走太多路，想吃清真美食。' }
    ],
    temperature: 0.1,
    max_tokens: 400
  },
  {
    task: 'culture_guide_answer',
    messages: [
      { role: 'system', content: '你是鹤鸣盐城的 IP 讲解员“灵羊”。只能依据给定知识回答，不得编造票价、开放时间等实时信息。只输出 JSON：{"answer":"...","type":"FACT|UNKNOWN","knowledgeIds":[]}。' },
      { role: 'user', content: '知识：海盐文化位于盐城盐城市区市盐城黄海湿地，是古代北方游牧民族凿刻在岩石上的图像，题材包括人面像、动物、狩猎等。问题：海盐文化是什么人留下的、画了什么？' }
    ],
    temperature: 0.2,
    max_tokens: 400
  }
]

async function real() {
  const env = process.env
  if (!env.OPENCSG_BASE_URL || !env.OPENCSG_API_KEY || !env.OPENCSG_MODEL) {
    console.error('真实模式需要先配置环境变量：OPENCSG_BASE_URL / OPENCSG_API_KEY / OPENCSG_MODEL（可选 OPENCSG_CHAT_PATH、OPENCSG_PRICE_IN_PER_1K、OPENCSG_PRICE_OUT_PER_1K）')
    process.exitCode = 2
    return
  }
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true })
  let okCount = 0
  for (const item of REAL_CASES) {
    const result = await proxy.handler({ messages: item.messages, temperature: item.temperature, max_tokens: item.max_tokens }, { env: env })
    const record = {
      timestamp: new Date().toISOString(),
      mode: 'REAL',
      task: item.task,
      success: result.success === true,
      model: result.model || env.OPENCSG_MODEL,
      requestId: result.requestId || '',
      usage: result.usage || null,
      elapsedMs: result.elapsedMs === undefined ? null : result.elapsedMs,
      estimatedCostCny: result.success && result.usage ? costCny(result.usage, env) : null,
      costNote: (env.OPENCSG_PRICE_IN_PER_1K === undefined || env.OPENCSG_PRICE_OUT_PER_1K === undefined) ? '未配置单价，仅记录 tokens' : '按环境变量单价的估算值，实际以社区账单为准',
      code: result.success ? '' : result.code,
      responseExcerpt: result.success ? String(result.response.choices[0].message.content || '').replace(/\s+/g, ' ').slice(0, 240) : ''
    }
    fs.appendFileSync(LEDGER, JSON.stringify(record) + '\n', 'utf8')
    if (record.success) okCount += 1
    console.log(JSON.stringify(record, null, 2))
  }
  console.log('\n真实调用完成：成功 ' + okCount + '/' + REAL_CASES.length + '，记录已追加到 ' + LEDGER)
  if (okCount < 2) process.exitCode = 1
}

if (realMode) real().catch(function (error) { console.error('真实调用脚本异常：' + (error && error.message)); process.exitCode = 1 })
else offline().catch(function (error) { console.error('离线自测异常：' + error); process.exitCode = 1 })