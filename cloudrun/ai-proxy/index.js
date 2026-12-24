/**
 * 鹤鸣盐城 · 微信云托管 OpenCSG 代理服务
 *
 * 部署：微信云托管环境 heming-yancheng / 服务 ai-proxy，容器端口 8080。
 * 环境变量（只配在云托管控制台，不写入代码仓库）：
 *   OPENCSG_API_KEY   赛事提供的 OpenCSG 项目密钥
 *   OPENCSG_BASE_URL  可选，默认 https://opencsg.com/aigateway/v1
 *   OPENCSG_MODEL     可选，默认 deepseek-v4.1-flash-1214
 *   OPENCSG_TIMEOUT_MS 可选，默认 30000
 *
 * 接口：
 *   GET  /health                 健康检查
 *   POST /chat                   与 opencsgProxy 云函数同返回结构
 *   POST /v1/chat/completions    OpenAI 兼容入口（供 HTTPS 域名调试）
 */
const https = require('https')
const http = require('http')

const PORT = Number(process.env.PORT) || 8080
const DEFAULT_BASE_URL = 'https://opencsg.com/aigateway/v1'
const DEFAULT_MODEL = 'deepseek-v4.1-flash-1214'
const MAX_MESSAGES = 16
const MAX_CONTENT_CHARS = 12000
const MAX_TEXT_CHARS = 6000
const MAX_IMAGES_PER_REQUEST = 2
const MAX_IMAGE_DATA_CHARS = 2.4 * 1024 * 1024
const MAX_BODY_BYTES = 4 * 1024 * 1024
const IMAGE_DATA_URI = /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\r\n]+$/i

function redact(value) {
  return String(value || '')
    .replace(/Bearer\s+[^\s,;]+/ig, 'Bearer [REDACTED]')
    .replace(/(api[_-]?key|token|authorization|secret)\s*[:=]\s*[^,;\s]+/ig, '$1=[REDACTED]')
    .slice(0, 800)
}

function buildEndpoint(baseUrl) {
  let base = String(baseUrl || DEFAULT_BASE_URL).trim().replace(/\/+$/, '')
  if (!base) base = DEFAULT_BASE_URL
  if (/\/chat\/completions$/i.test(base)) return base
  if (/\/v1$/i.test(base)) return base + '/chat/completions'
  return base + '/v1/chat/completions'
}

function sanitizeImageUrl(part) {
  const url = String((part && part.image_url && part.image_url.url) || '').trim()
  if (!url || url.length > MAX_IMAGE_DATA_CHARS) return ''
  if (!IMAGE_DATA_URI.test(url)) return ''
  // 去掉 base64 里的换行，部分上游对多行 data URI 解析不稳定。
  return url.replace(/\r?\n/g, '')
}

function sanitizeMessages(input) {
  let imageCount = 0
  return (Array.isArray(input) ? input : []).slice(-MAX_MESSAGES).map(function (item) {
    const role = ['system', 'user', 'assistant'].indexOf(item && item.role) >= 0 ? item.role : 'user'
    const source = item && item.content
    if (Array.isArray(source)) {
      // 多模态输入：保留 OpenAI 风格 content 数组，不能 String() 成 [object Object]。
      const parts = []
      let textChars = 0
      source.forEach(function (part) {
        if (!part || typeof part !== 'object') return
        if (part.type === 'text' && textChars < MAX_TEXT_CHARS) {
          const text = String(part.text || '').slice(0, MAX_TEXT_CHARS - textChars)
          if (text) {
            parts.push({ type: 'text', text: text })
            textChars += text.length
          }
        } else if (part.type === 'image_url' && imageCount < MAX_IMAGES_PER_REQUEST) {
          const url = sanitizeImageUrl(part)
          if (url) {
            parts.push({ type: 'image_url', image_url: { url: url } })
            imageCount += 1
          }
        }
      })
      if (parts.length) return { role: role, content: parts }
      return { role: role, content: '' }
    }
    return { role: role, content: String(source || '').slice(0, MAX_CONTENT_CHARS) }
  })
}

function postJson(url, body, headers, timeoutMs) {
  return new Promise(function (resolve, reject) {
    const target = new URL(url)
    const transport = target.protocol === 'http:' ? http : https
    const request = transport.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || (target.protocol === 'http:' ? 80 : 443),
      path: target.pathname + target.search,
      method: 'POST',
      headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(JSON.stringify(body)) }, headers || {})
    }, function (response) {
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
    })
    request.on('error', reject)
    request.setTimeout(timeoutMs, function () { request.destroy(new Error('OPENCSG_TIMEOUT')) })
    request.write(JSON.stringify(body))
    request.end()
  })
}

function mapError(error) {
  const status = error && error.statusCode
  if (/OPENCSG_TIMEOUT/.test(String(error && error.message))) return { code: 'OPENCSG_TIMEOUT', message: '社区模型请求超时' }
  if (status === 401 || status === 403) return { code: 'OPENCSG_AUTH_FAILED', message: '社区模型鉴权失败，请核对 OPENCSG_API_KEY 与项目绑定状态' }
  if (status === 402) return { code: 'OPENCSG_INSUFFICIENT_BALANCE', message: '社区账户余额或 Token 券不足，请到社区账单页查看额度' }
  if (status === 429) return { code: 'OPENCSG_RATE_LIMITED', message: '社区模型限流或额度不足，请稍后重试并查看额度页' }
  if (status === 404) return { code: 'OPENCSG_ENDPOINT_OR_MODEL_NOT_FOUND', message: '社区模型地址或模型 ID 不存在，请核对 OPENCSG_BASE_URL / OPENCSG_MODEL' }
  return { code: 'OPENCSG_UPSTREAM_ERROR', message: redact(error && error.message ? error.message : '社区模型调用失败') }
}

async function chat(input) {
  const bodyIn = input || {}
  const apiKey = process.env.OPENCSG_API_KEY || ''
  const baseUrl = process.env.OPENCSG_BASE_URL || DEFAULT_BASE_URL
  const model = String(bodyIn.model || process.env.OPENCSG_MODEL || DEFAULT_MODEL)
  const timeoutMs = Math.max(1000, Number(process.env.OPENCSG_TIMEOUT_MS) || 30000)

  if (!apiKey) {
    return { success: false, code: 'OPENCSG_CONFIG_MISSING', message: '缺少 OPENCSG_API_KEY，请在云托管服务环境变量中配置' }
  }
  const messages = sanitizeMessages(bodyIn.messages)
  if (!messages.length) return { success: false, code: 'INVALID_MESSAGES', message: 'messages 不能为空' }

  const body = {
    model: model,
    messages: messages,
    stream: false,
    temperature: typeof bodyIn.temperature === 'number' ? bodyIn.temperature : 0.3,
    max_tokens: typeof bodyIn.max_tokens === 'number' ? bodyIn.max_tokens : 1200
  }
  if (typeof bodyIn.reasoning_effort === 'string' && ['none', 'low', 'medium', 'high', 'max'].indexOf(bodyIn.reasoning_effort) >= 0) body.reasoning_effort = bodyIn.reasoning_effort
  if (bodyIn.thinking && typeof bodyIn.thinking === 'object' && ['enabled', 'disabled'].indexOf(bodyIn.thinking.type) >= 0) body.thinking = { type: bodyIn.thinking.type }

  const endpoint = buildEndpoint(baseUrl)
  const started = Date.now()
  try {
    const raw = await postJson(endpoint, body, { authorization: 'Bearer ' + apiKey }, timeoutMs)
    const choice = raw && Array.isArray(raw.choices) && raw.choices[0] ? raw.choices[0] : null
    if (!choice || !choice.message) {
      return { success: false, code: 'OPENCSG_EMPTY_RESPONSE', message: '社区模型返回为空或格式不符', elapsedMs: Date.now() - started }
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
      requestId: String(raw.id || ''),
      usage: {
        prompt_tokens: Number(usage.prompt_tokens) || 0,
        completion_tokens: Number(usage.completion_tokens) || 0,
        total_tokens: Number(usage.total_tokens) || 0
      },
      elapsedMs: Date.now() - started
    }
  } catch (error) {
    const mapped = mapError(error)
    return { success: false, code: mapped.code, message: mapped.message, upstreamStatus: error && error.statusCode ? error.statusCode : null, elapsedMs: Date.now() - started }
  }
}

function sendJson(res, status, payload) {
  const raw = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-allow-methods': 'GET, POST, OPTIONS'
  })
  res.end(raw)
}

const server = http.createServer(function (req, res) {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {})
  if (req.method === 'GET' && (req.url === '/health' || req.url === '/')) {
    return sendJson(res, 200, { ok: true, service: 'ai-proxy', model: process.env.OPENCSG_MODEL || DEFAULT_MODEL, configured: Boolean(process.env.OPENCSG_API_KEY), time: new Date().toISOString() })
  }
  if (req.method !== 'POST') return sendJson(res, 405, { success: false, code: 'METHOD_NOT_ALLOWED', message: '仅支持 GET /health 与 POST /chat' })

  let raw = ''
  let overflow = false
  req.setEncoding('utf8')
  req.on('data', function (chunk) {
    if (overflow) return
    raw += chunk
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) { overflow = true; sendJson(res, 413, { success: false, code: 'BODY_TOO_LARGE', message: '请求体超过 4MB 限制' }); req.destroy() }
  })
  req.on('end', async function () {
    if (overflow) return
    let body
    try { body = raw ? JSON.parse(raw) : {} } catch (error) { return sendJson(res, 400, { success: false, code: 'INVALID_JSON', message: '请求体不是合法 JSON' }) }
    const result = await chat(body)
    sendJson(res, 200, result)
  })
  req.on('error', function () { try { res.destroy() } catch (error) {} })
})

server.listen(PORT, '0.0.0.0', function () { console.log('ai-proxy listening on', PORT) })
