/**
 * providers/opencsg-community-provider.js
 * 鹤鸣盐城 · 开放盐城 OPC 社区平台文本模型 Provider（盐城站赛期新增）
 *
 * 位置：小程序端 Provider。它不直接联网、不持有密钥：
 *   - 默认走微信云托管容器 ai-proxy（wx.cloud.callContainer，HTTPS/内网私有协议）；
 *   - 保留云函数 opencsgProxy 作为兼容回退（transport='function'）。
 * 把返回结果整理成与 utils/cloud-ai.js 现有 model.generateText(request)
 * 完全一致的 OpenAI 风格结构，便于零改动切换。
 *
 * 当前状态：config/cloud.js 已启用 textModelRouting.active='opencsg'，
 * 云托管环境 heming-yancheng / 服务 ai-proxy 承载 OPENCSG_* 环境变量。
 */

const PROVIDER_ID = 'opencsg'
const DEFAULT_FUNCTION = 'opencsgProxy'
const DEFAULT_SERVICE = 'ai-proxy'
const DEFAULT_CONTAINER_PATH = '/chat'
const DEFAULT_TIMEOUT_MS = 60000

let runtimeConfig = null
let callFunctionImpl = null
let callContainerImpl = null

/** 仅用于离线自测：注入假的云函数/云托管调用与配置，不影响线上默认行为。 */
function _configureForTest(options) {
  const o = options || {}
  if ('runtimeConfig' in o) runtimeConfig = o.runtimeConfig
  if ('callFunction' in o) callFunctionImpl = o.callFunction
  if ('callContainer' in o) callContainerImpl = o.callContainer
}

function settings() {
  // 动态读取配置：既支持运行时替换 config/cloud.js（回归测试），也避免持有过期引用。
  // _configureForTest 可传 {enabled,model,...} 或完整的 {communityModel:{...}} 两种形状。
  const hasRuntime = Boolean(runtimeConfig)
  const shared = runtimeConfig || require('../config/cloud')
  const c = hasRuntime ? (runtimeConfig.communityModel || runtimeConfig) : (shared.communityModel || {})
  const cloudRun = (!hasRuntime && shared.cloudRun) ? shared.cloudRun : {}
  // 显式配置优先；旧的单测/旧配置没有 transport 时按云函数处理，保持向后兼容。
  const transport = c.transport || (hasRuntime ? 'function' : (cloudRun.enabled === true ? 'cloudrun' : 'function'))
  return {
    enabled: c.enabled === true,
    transport: transport,
    functionName: c.functionName || DEFAULT_FUNCTION,
    serviceName: c.serviceName || cloudRun.serviceName || DEFAULT_SERVICE,
    containerEnvId: c.containerEnvId || cloudRun.envId || '',
    path: c.path || cloudRun.path || DEFAULT_CONTAINER_PATH,
    model: c.model || '',
    timeoutMs: Math.max(3000, Number(c.timeoutMs) || cloudRun.timeoutMs || DEFAULT_TIMEOUT_MS)
  }
}

function capabilityStatus() {
  const s = settings()
  const cloudRunReady = s.transport === 'cloudrun' && Boolean(s.containerEnvId && s.serviceName)
  const ready = s.transport === 'cloudrun' ? cloudRunReady : true
  return {
    provider: PROVIDER_ID,
    enabled: s.enabled,
    transport: s.transport,
    functionName: s.functionName,
    serviceName: s.serviceName,
    containerEnvId: s.containerEnvId,
    path: s.path,
    model: s.model,
    configured: Boolean(s.enabled && s.model && ready)
  }
}

function isConfigured() {
  return capabilityStatus().configured
}

function withTimeout(promise, ms) {
  let timer = null
  const timeout = new Promise(function (_, reject) {
    timer = setTimeout(function () { reject(new Error('OPENCSG_CLIENT_TIMEOUT')) }, ms)
  })
  return Promise.race([promise, timeout]).finally(function () { clearTimeout(timer) })
}

function normalizeProxyBody(raw, defaultModel, started) {
  const body = typeof raw === 'string' ? JSON.parse(raw) : (raw || {})
  if (!body.success) {
    const error = new Error(body.code || 'OPENCSG_PROXY_FAILED')
    error.detail = { code: body.code, message: body.message, upstreamStatus: body.upstreamStatus }
    throw error
  }
  const response = body.response || {}
  const choice = response.choices && response.choices[0]
  if (!choice || !choice.message) throw new Error('OPENCSG_EMPTY_RESPONSE')
  return {
    id: response.id || body.requestId || '',
    model: response.model || body.model || defaultModel,
    choices: [{ index: 0, message: { role: 'assistant', content: String(choice.message.content || '') }, finish_reason: choice.finish_reason || 'stop' }],
    usage: body.usage || response.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
    requestId: body.requestId || '',
    elapsedMs: Number(body.elapsedMs) || (Date.now() - started)
  }
}

async function callByCloudRun(s, payload, started) {
  const call = callContainerImpl || (typeof wx !== 'undefined' && wx.cloud && typeof wx.cloud.callContainer === 'function' ? wx.cloud.callContainer : null)
  if (!call) throw new Error('OPENCSG_CLOUD_CONTAINER_UNAVAILABLE')
  const result = await withTimeout(Promise.resolve(call({
    config: { env: s.containerEnvId },
    path: s.path,
    method: 'POST',
    header: { 'X-WX-SERVICE': s.serviceName, 'content-type': 'application/json' },
    data: payload,
    timeout: s.timeoutMs
  })), s.timeoutMs)
  const status = Number(result && result.statusCode)
  if (status && (status < 200 || status >= 300)) {
    const error = new Error('OPENCSG_CONTAINER_HTTP_' + status)
    error.detail = { statusCode: status }
    throw error
  }
  return normalizeProxyBody(result && result.data, s.model, started)
}

async function callByFunction(s, payload, started) {
  const call = callFunctionImpl || (typeof wx !== 'undefined' && wx.cloud && typeof wx.cloud.callFunction === 'function' ? wx.cloud.callFunction : null)
  if (!call) throw new Error('OPENCSG_CLOUD_FUNCTION_UNAVAILABLE')
  const result = await withTimeout(Promise.resolve(call({ name: s.functionName, data: payload })), s.timeoutMs)
  return normalizeProxyBody(result && result.result, s.model, started)
}

/**
 * 与 utils/cloud-ai.js 期望的 model.generateText(request) 同签名。
 * request: { model?, messages:[{role,content}], temperature?, max_tokens? }
 * 返回：{ id, model, choices:[{index,message:{role:'assistant',content},finish_reason}], usage, requestId, elapsedMs }
 * 失败：抛出 Error(code)，由上层现有 try/catch 走本地兜底。
 */
async function generateText(request) {
  const s = settings()
  if (!s.enabled) throw new Error('OPENCSG_DISABLED')
  const req = request || {}
  const payload = {
    model: s.model,
    messages: Array.isArray(req.messages) ? req.messages : [],
    temperature: typeof req.temperature === 'number' ? req.temperature : 0.3,
    // DeepSeek V4.1-Flash 为推理模型，completion_tokens 含 reasoning_tokens；行程 JSON 较长时 1200 会只消耗推理预算而没有正文。
    max_tokens: typeof req.max_tokens === 'number' ? req.max_tokens : 3200
  }
  if (typeof req.reasoning_effort === 'string' && req.reasoning_effort) payload.reasoning_effort = req.reasoning_effort
  if (req.thinking && typeof req.thinking === 'object') payload.thinking = req.thinking

  const started = Date.now()
  if (s.transport === 'cloudrun') {
    const hasContainer = Boolean(callContainerImpl || (typeof wx !== 'undefined' && wx.cloud && typeof wx.cloud.callContainer === 'function'))
    const hasFunction = Boolean(callFunctionImpl || (typeof wx !== 'undefined' && wx.cloud && typeof wx.cloud.callFunction === 'function'))
    // 真机/体验版有 callContainer 时走云托管；旧基础库或旧单测桩只有 callFunction 时平滑回退。
    if (hasContainer) return callByCloudRun(s, payload, started)
    if (hasFunction) return callByFunction(s, payload, started)
    throw new Error('OPENCSG_CLOUD_CONTAINER_UNAVAILABLE')
  }
  return callByFunction(s, payload, started)
}

module.exports = { PROVIDER_ID: PROVIDER_ID, generateText: generateText, isConfigured: isConfigured, capabilityStatus: capabilityStatus, _configureForTest: _configureForTest }