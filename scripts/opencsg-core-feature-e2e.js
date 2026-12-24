#!/usr/bin/env node
/**
 * scripts/opencsg-core-feature-e2e.js
 * 验证券费用核心链路：utils/cloud-ai.js → providers/opencsg-community-provider.js
 *   → 云函数 opencsgProxy（本地等价 handler）→ 开放盐城 OPC 社区平台模型网关。
 *
 * 仅做真实的「文化讲解 askPet」核心功能调用；需要先在当前进程配置 OPENCSG_* 环境变量。
 * 真实结果追加到 evidence/opencsg-core-feature-e2e.jsonl（脱敏，不含密钥）。
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const LEDGER = path.join(ROOT, 'evidence', 'opencsg-core-feature-e2e.jsonl')

async function main() {
  const env = process.env
  if (!env.OPENCSG_BASE_URL || !env.OPENCSG_API_KEY || !env.OPENCSG_MODEL) {
    console.error('需要配置 OPENCSG_BASE_URL / OPENCSG_API_KEY / OPENCSG_MODEL 后运行')
    process.exitCode = 2
    return
  }
  const proxy = require(path.join(ROOT, 'cloudfunctions', 'opencsgProxy', 'index.js'))
  const store = new Map()
  global.wx = {
    getStorageSync: key => store.get(key),
    setStorageSync: (key, value) => store.set(key, value),
    removeStorageSync: key => store.delete(key),
    cloud: {
      init() {},
      callFunction: async function (options) {
        const data = (options && options.data) || {}
        const result = await proxy.handler({ model: data.model, messages: data.messages, temperature: data.temperature, max_tokens: data.max_tokens }, { env: env })
        return { result: result }
      }
    }
  }
  const config = require(path.join(ROOT, 'config', 'cloud.js'))
  const router = require(path.join(ROOT, 'utils', 'text-model-router.js'))
  const cloudAI = require(path.join(ROOT, 'utils', 'cloud-ai.js'))
  const state = router.providerState(config)
  const agent = { id: 'lingyang', name: '灵羊', role: '鹤鸣盐城 IP 文化讲解员' }
  const facts = [{
    id: 'helan-rock-painting',
    name: '海盐文化',
    intro: '海盐文化位于盐城盐城市区市盐城黄海湿地，是古代北方游牧民族凿刻在岩石上的图像，题材包括人面像、动物、狩猎等。'
  }]
  const started = Date.now()
  let record
  try {
    const value = await cloudAI.askPet('海盐文化是什么人留下的、画了什么？', agent, facts, 'zh-CN', { entrySource: 'yancheng-core-e2e' })
    record = {
      timestamp: new Date().toISOString(),
      mode: 'REAL',
      feature: 'askPet 文化讲解',
      success: true,
      activeProvider: state.active,
      configuredModel: config.communityModel.model,
      gateway: config.communityModel.functionName + ' -> ' + env.OPENCSG_BASE_URL,
      traceId: value.traceId || '',
      type: value.type || '',
      knowledgeIds: value.knowledgeIds || [],
      answerExcerpt: String(value.answer || '').replace(/\s+/g, ' ').slice(0, 160),
      elapsedMs: Date.now() - started
    }
  } catch (error) {
    record = {
      timestamp: new Date().toISOString(),
      mode: 'REAL',
      feature: 'askPet 文化讲解',
      success: false,
      activeProvider: state.active,
      configuredModel: config.communityModel.model,
      code: error && error.message ? error.message : 'UNKNOWN_ERROR',
      elapsedMs: Date.now() - started
    }
  }
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true })
  fs.appendFileSync(LEDGER, JSON.stringify(record) + '\n', 'utf8')
  console.log(JSON.stringify(record, null, 2))
  if (!record.success) process.exitCode = 1
}

main().catch(function (error) { console.error(error && error.stack || error); process.exitCode = 1 })