/**
 * opencsgProxy —— 开放盐城 OPC 社区平台模型代理（赛期新增骨架）
 *
 * 作用：小程序端不直接持有社区平台密钥；由本云函数在服务端读取环境变量，
 * 以 OpenAI 兼容的 /chat/completions 协议调用社区平台模型，并把结果原样
 * 归一成 {success,response,model,requestId,usage,elapsedMs} 返回给小程序。
 *
 * 环境变量（只配在微信云开发/云函数控制台，不写入仓库）：
 *   OPENCSG_BASE_URL   社区模型网关地址，例如 https://opencsg.com/aigateway/v1
 *   OPENCSG_API_KEY    社区发放的项目密钥（绑定项目主账号后获取，只配在云函数环境变量）
 *   OPENCSG_MODEL      本次要调用的模型 ID，例如 deepseek-v4.1-flash-1214
 *   OPENCSG_CHAT_PATH  可选，默认 /v1/chat/completions；若 Base 已以 /v1 结尾会自动去重为 /chat/completions
 *   OPENCSG_TIMEOUT_MS 可选，默认 30000
 *
 * 说明：接口路径、模型 ID 与鉴权方式以报名后社区控制台实际给出的接入文档为准，
 * 若不同，只需改 buildEndpoint() 与本文件的 postJson()。
 */
const https = require('https')
const http = require('http')

const DEFAULT_CHAT_PATH = '/v1/chat/completions'
const MAX_MESSAGES = 16
const MAX_CONTENT_CHARS = 12000

function redact(value) {
  return String(value || '')
    .replace(/Bearer\s+[^\s,;]+/ig, 'Bearer [REDACTED]')
    .replace(/(api[_-]?key|token|authorization|secret)\s*[:=]\s*[^,;\s]+/ig, '$1=[REDACTED]')
    .slice(0, 800)
}

function buildEndpoint(baseUrl, chatPath) {
  const base = String(baseUrl || '').trim().replace(/\/+$/, '')
  if (!base) return ''
  if (/\/chat\/completions$/i.test(base)) return base
  let path = String(chatPath || DEFAULT_CHAT_PATH)
  if (!path.startsWith('/')) path = '/' + path
  // 社区控制台给的 Base URL 已经以 /v1 结尾；若调用方仍使用默认 /v1/chat/completions，避免拼成 /v1/v1/chat/completions。
  if (/\/v1$/i.test(base) && /^\/v1\//i.test(path)) path = path.replace(/^\/v1/i, '')
  return base + path
}

function sanitizeMessages(input) {
  return (Array.isArray(input) ? input : []).slice(-MAX_MESSAGES).map(function (item) {
    const role = ['system', 'user', 'assistant'].indexOf(item && item.role) >= 0 ? item.role : 'user'
    return { role: role, content: String((item && item.content) || '').slice(0, MAX_CONTENT_CHARS) }
  })
}

function postJsonImpl(url, body, headers, timeoutMs) {
  return new Promise(function (resolve, reject) {
    const target = new URL(url)
    const transport = target.protocol === 'http:' ? http : https
    const request = transport.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || (target.protocol === 'http:' ? 80 : 443),
        path: target.pathname + target.search,
        method: 'POST',
        headers: Object.assign({ 'content-type': 'application/json' }, headers || {})
      },
      function (response) {
        let raw = ''
        response.setEncoding('utf8')
        response.on('data', function (chunk) { raw += chunk })
        response.on('end', function () {
          let parsed = null
          try { parsed = raw ? JSON.parse(raw) : null } catch (error) { parsed = null }
          if (response.statusCode < 200 || response.statusCode >= 300) {
            const nested = parsed && parsed.error && typeof parsed.error === 'object' ? parsed.error : (parsed || {})
            const error = new Error(nested.message || ('OPENCSG_HTTP_' + response.statusCode))
            error.statusCode = response.statusCode
            error.upstreamCode = nested.code || ''
            return reject(error)
          }
          resolve(parsed)
        })
      }
    )
    request.on('error', reject)
    request.setTimeout(timeoutMs, function () { request.destroy(new Error('OPENCSG_TIMEOUT')) })
    request.write(JSON.stringify(body))
    request.end()
  })
}

function upstreamRequestId(headers) {
  const source = headers || {}
  const names = ['x-request-id', 'request-id', 'trace-id', 'x-trace-id']
  for (let i = 0; i < names.length; i++) {
    const value = source[names[i]] || source[names[i].toLowerCase()]
    if (value) return String(value).slice(0, 160)
  }
  return ''
}

function mapError(error) {
  const status = error && error.statusCode
  if (/OPENCSG_TIMEOUT/.test(String(error && error.message))) return { code: 'OPENCSG_TIMEOUT', message: '社区模型请求超时' }
  if (status === 401 || status === 403) return { code: 'OPENCSG_AUTH_FAILED', message: '社区模型鉴权失败，请核对 OPENCSG_API_KEY 与项目绑定状态' }
  if (status === 402) return { code: 'OPENCSG_INSUFFICIENT_BALANCE', message: '社区账户余额或 Token 券不足，请到社区账单页查看额度' }
  if (status === 429) return { code: 'OPENCSG_RATE_LIMITED', message: '社区模型限流或额度不足，请稍后重试并查看额度页' }
  if (status === 404) return { code: 'OPENCSG_ENDPOINT_OR_MODEL_NOT_FOUND', message: '社区模型地址或模型 ID 不存在，请核对 OPENCSG_BASE_URL / OPENCSG_CHAT_PATH / OPENCSG_MODEL' }
  return { code: 'OPENCSG_UPSTREAM_ERROR', message: redact(error && error.message ? error.message : '社区模型调用失败') }
}

/**
 * handler 与微信云函数入口解耦，便于本地用假的 postJson 做离线自测。
 * @param {Object} event {messages,model,temperature,max_tokens}
 * @param {Object} deps  {env,postJson,now}
 */
async function handler(event, deps) {
  const input = event || {}
  const options = deps || {}
  const env = options.env || process.env
  const postJson = options.postJson || postJsonImpl
  const now = options.now || Date.now

  const baseUrl = env.OPENCSG_BASE_URL || ''
  const apiKey = env.OPENCSG_API_KEY || ''
  const model = String(input.model || env.OPENCSG_MODEL || '')
  const timeoutMs = Math.max(1000, Number(env.OPENCSG_TIMEOUT_MS) || 30000)

  if (!baseUrl || !apiKey || !model) {
    return {
      success: false,
      code: 'OPENCSG_CONFIG_MISSING',
      message: '缺少 OPENCSG_BASE_URL / OPENCSG_API_KEY / OPENCSG_MODEL，请在云函数环境变量中配置'
    }
  }
  const messages = sanitizeMessages(input.messages)
  if (!messages.length) return { success: false, code: 'INVALID_MESSAGES', message: 'messages 不能为空' }

  const body = {
    model: model,
    messages: messages,
    stream: false,
    temperature: typeof input.temperature === 'number' ? input.temperature : 0.3,
    max_tokens: typeof input.max_tokens === 'number' ? input.max_tokens : 1200
  }
  // 仅透传白名单内、非敏感的推理控制项。结构化 JSON 任务可传 reasoning_effort:'none' 关闭思考，避免推理 Token 吃光 max_tokens 导致正文为空。
  if (typeof input.reasoning_effort === 'string' && ['none', 'low', 'medium', 'high', 'max'].includes(input.reasoning_effort)) body.reasoning_effort = input.reasoning_effort
  if (input.thinking && typeof input.thinking === 'object' && ['enabled', 'disabled'].includes(input.thinking.type)) body.thinking = { type: input.thinking.type }
  const endpoint = buildEndpoint(baseUrl, env.OPENCSG_CHAT_PATH)
  const started = now()
  try {
    const raw = await postJson(endpoint, body, { authorization: 'Bearer ' + apiKey }, timeoutMs)
    const choice = raw && Array.isArray(raw.choices) && raw.choices[0] ? raw.choices[0] : null
    if (!choice || !choice.message) {
      return { success: false, code: 'OPENCSG_EMPTY_RESPONSE', message: '社区模型返回为空或格式不符', elapsedMs: now() - started }
    }
    const usage = raw.usage || {}
    return {
      success: true,
      response: {
        id: raw.id || '',
        model: raw.model || model,
        choices: [{ index: 0, message: { role: 'assistant', content: String(choice.message.content || '') }, finish_reason: choice.finish_reason || 'stop' }],
        usage: usage
      },
      model: raw.model || model,
      requestId: String(raw.id || upstreamRequestId(raw._headers) || ''),
      usage: {
        prompt_tokens: Number(usage.prompt_tokens) || 0,
        completion_tokens: Number(usage.completion_tokens) || 0,
        total_tokens: Number(usage.total_tokens) || 0
      },
      elapsedMs: now() - started
    }
  } catch (error) {
    const mapped = mapError(error)
    return {
      success: false,
      code: mapped.code,
      message: mapped.message,
      upstreamStatus: error && error.statusCode ? error.statusCode : null,
      elapsedMs: now() - started
    }
  }
}

function main(event) {
  return handler(event, {})
}

module.exports = { main: main, handler: handler, buildEndpoint: buildEndpoint, redact: redact, sanitizeMessages: sanitizeMessages }