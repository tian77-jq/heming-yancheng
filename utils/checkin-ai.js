// 鹤鸣盐城 · 打卡识景与馆内讲解 AI 封装
// 视觉：OpenCSG deepseek-v4.1-flash-1214（经云托管 ai-proxy 转发 image_url data URI）
// 对话：复用 cloudAI.askPet，只喂当前景点讲解资料，不让模型编造票价/开放时间。
const config = require('../config/cloud')
const cloudAI = require('./cloud-ai')
const knowledge = require('../knowledge/index')
const checkin = require('../knowledge/checkin')

let cloudInited = false
let providerInstance = null

function ensureCloudReady() {
  if (cloudInited) return
  if (typeof wx !== 'undefined' && wx.cloud && typeof wx.cloud.init === 'function') {
    // 与 utils/cloud-ai.js 的 getModel 保持一致；env 由 callContainer 的 config.env 显式指定。
    try { wx.cloud.init({ traceUser: true }) } catch (error) { console.warn('[CHECKIN_AI] cloud init warn', error && error.message) }
  }
  cloudInited = true
}

function getProvider() {
  if (!providerInstance) providerInstance = require('../providers/opencsg-community-provider')
  return providerInstance
}

function readBase64(filePath) {
  return new Promise((resolve, reject) => {
    if (typeof wx === 'undefined' || !wx.getFileSystemManager) return reject(new Error('FS_UNAVAILABLE'))
    wx.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: res => resolve(String(res.data || '')),
      fail: err => reject(new Error((err && err.errMsg) || 'READ_IMAGE_FAILED'))
    })
  })
}

function compressImage(src, quality, width) {
  return new Promise(resolve => {
    if (typeof wx === 'undefined' || typeof wx.compressImage !== 'function') return resolve(src)
    const options = { src, quality, success: res => resolve((res && res.tempFilePath) || src), fail: () => resolve(src) }
    // compressedWidth / compressedHeight 在较新基础库可用；老基础库会忽略未知参数。
    if (width) options.compressedWidth = width
    wx.compressImage(options)
  })
}

async function prepareImage(filePath) {
  if (!filePath) throw new Error('IMAGE_PATH_REQUIRED')
  let path = filePath
  let base64 = await readBase64(path)
  let compressed = false
  // WeChat callContainer 请求体与代理单图上限都留余量：base64 控制在约 1.1MB 内。
  if (base64.length > 950000) {
    path = await compressImage(path, 55, 1280)
    base64 = await readBase64(path)
    compressed = true
  }
  if (base64.length > 1300000) {
    path = await compressImage(path, 30, 1024)
    base64 = await readBase64(path)
    compressed = true
  }
  if (base64.length > 1900000) throw new Error('IMAGE_TOO_LARGE')
  return { dataUri: 'data:image/jpeg;base64,' + base64, base64Length: base64.length, compressed, path }
}

function cleanText(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max || 300)
}

function normalizeConfidence(value) {
  const v = String(value || '').toLowerCase()
  if (v === 'high' || v === 'medium' || v === 'low') return v
  return 'medium'
}

function splitLooseList(input) {
  if (Array.isArray(input)) return input
  if (typeof input === 'string' && input.trim()) return input.split(/[、；;，,|]/).map(item => item.trim()).filter(Boolean)
  return []
}

function normalizeSeen(input, guide) {
  const source = splitLooseList(input)
  const cleaned = source.map(item => cleanText(item, 26)).filter(Boolean).slice(0, 4)
  if (cleaned.length) return cleaned
  // 模型没给“看到了什么”时，只取最外显、最不容易与照片冲突的线索。
  return ((guide && guide.identifying) || []).slice(0, 2)
}

function normalizeHighlights(input, guide) {
  const source = splitLooseList(input)
  const cleaned = source.map(item => cleanText(item, 46)).filter(Boolean).slice(0, 3)
  if (cleaned.length) return cleaned
  return ((guide && guide.spots) || []).slice(0, 3).map(spot => spot.name)
}

function localGuideResult(guide, extra) {
  const spots = (guide && guide.spots) || []
  const highlights = spots.slice(0, 3).map(spot => spot.name)
  const intro = guide
    ? `${guide.hook}${spots[0] ? ' 现场可以先看：' + spots[0].name + '——' + spots[0].look : ''}`
    : '暂时没有识别出具体景点，可以换一张包含建筑、展项或标牌的照片再试。'
  return Object.assign({
    source: 'local-fallback',
    guide,
    attractionId: guide ? guide.id : '',
    attractionName: guide ? guide.name : '盐城景点',
    recognized: Boolean(guide),
    confidence: guide ? 'medium' : 'low',
    seen: ((guide && guide.identifying) || []).slice(0, 3),
    intro: cleanText(intro, 220),
    highlights,
    photoTip: spots[0] && spots[0].photoTip ? spots[0].photoTip : '拍照时把主体放在画面中间，关闭闪光灯，不触碰展品、不惊扰动物。',
    reason: extra || ''
  }, extra && extra.usage ? { usage: extra.usage } : {})
}

function buildVisionMessages(guide) {
  const catalog = checkin.modelCatalog()
  const hint = guide ? `用户当前从「${guide.name}」页面发起打卡，可作参考，但请以照片证据为准。` : ''
  const system = [
    '你是“鹤鸣盐城”的 AI 打卡讲解员，服务来江苏盐城的游客。',
    '任务：看游客上传的照片，识别它拍的是盐城哪个景点/场馆，并做一段有现场感的讲解。',
    '只输出一个 JSON，不要 Markdown，不要代码块，字段如下：',
    '{"attractionId":"候选中的id，无法判断则空字符串","attractionName":"景点名","recognized":true,"confidence":"high|medium|low","seen":["照片里真实看到的线索1","线索2","线索3"],"intro":"90-160字讲解，先点出照片里的线索，再讲这个景点的来历或独有之处","highlights":["最值得看的看点1（12-28字）","看点2","看点3"],"photoTip":"一句可执行的拍照建议（20-40字）"}',
    '硬规则：',
    '1. 只能使用下面“候选景点”与“参考讲解资料”中的事实，不编造票价、开放时间、演出场次、潮汐和统计数字；不确定就写“以官方当日公告为准”。',
    '2. seen 必须描述照片中实际可见的内容（建筑形状、色彩、展项、动物、水面等）；看不清就少写，不臆测。',
    '3. 如果是自拍/人物特写/模糊图，recognized=false，但可结合当前景点页面给 1 句建议，confidence=low。',
    '4. 如果识别为别的盐城景点，以识别结果为准，并给出对应建议。',
    '5. 语气自然、有温度，像熟悉盐城的讲解员；不要客服腔，不要“作为AI”。',
    `候选景点（id/名称/别名/现场识别线索）：${JSON.stringify(catalog).slice(0, 3800)}`,
    `参考讲解资料：${guide ? checkin.guideText(guide).slice(0, 2400) : '无'}`,
    hint
  ].filter(Boolean).join('\n')
  const user = [
    { type: 'text', text: '请识别这张照片并讲解。' + (guide ? `当前页面：${guide.name}。` : '') + '只返回 JSON。' },
    { type: 'image_url', image_url: { url: '__IMAGE_DATA_URI__' } }
  ]
  return [{ role: 'system', content: system }, { role: 'user', content: user }]
}

async function recognizeAttraction(filePath, options) {
  const opts = options || {}
  const hintGuide = opts.guideId ? checkin.getGuide(opts.guideId) : null
  let prepared
  try {
    prepared = await prepareImage(filePath)
  } catch (error) {
    return Object.assign(localGuideResult(hintGuide, 'PREPARE_FAILED:' + error.message), { errorCode: error.message })
  }
  const provider = getProvider()
  if (!provider.isConfigured()) {
    return Object.assign(localGuideResult(hintGuide, 'PROVIDER_NOT_CONFIGURED'), { errorCode: 'PROVIDER_NOT_CONFIGURED' })
  }
  ensureCloudReady()
  const messages = buildVisionMessages(hintGuide)
  messages[1].content[1].image_url.url = prepared.dataUri
  const started = Date.now()
  try {
    const response = await provider.generateText({
      model: (config.communityModel && config.communityModel.model) || 'deepseek-v4.1-flash-1214',
      messages,
      temperature: 0.2,
      max_tokens: 900,
      reasoning_effort: 'none'
    })
    const content = response && response.choices && response.choices[0] && response.choices[0].message ? response.choices[0].message.content : ''
    let raw
    try { raw = cloudAI.cleanJson(content) } catch (parseError) {
      // 若模型没有严格返回 JSON，就把纯文本当作讲解，不让整次打卡失败。
      const plain = String(content || '').replace(/^```(?:json)?|```$/g, '').trim()
      if (plain.length >= 12) raw = { intro: plain, recognized: true, confidence: 'low' }
      else return Object.assign(localGuideResult(hintGuide, 'INVALID_VISION_JSON'), { errorCode: 'INVALID_VISION_JSON' })
    }
    if (!raw || typeof raw !== 'object') return Object.assign(localGuideResult(hintGuide, 'EMPTY_VISION_RESULT'), { errorCode: 'EMPTY_VISION_RESULT' })
    let guide = raw.attractionId ? checkin.getGuide(String(raw.attractionId)) : null
    if (!guide && raw.attractionName) guide = checkin.resolveGuideByText(raw.attractionName)
    const recognized = raw.recognized !== false && Boolean(guide)
    if (!guide && recognized) guide = hintGuide
    const finalGuide = guide || hintGuide
    const intro = cleanText(raw.intro || raw.explanation || '', 260)
    const result = {
      source: 'cloud',
      guide: finalGuide,
      attractionId: finalGuide ? finalGuide.id : '',
      attractionName: finalGuide ? finalGuide.name : (cleanText(raw.attractionName, 36) || '盐城景点'),
      recognized: recognized || Boolean(finalGuide),
      confidence: normalizeConfidence(raw.confidence),
      seen: normalizeSeen(raw.seen || raw.photoSeen || raw.clues || raw.observed || raw.visualClues, finalGuide),
      intro: intro || (finalGuide ? localGuideResult(finalGuide).intro : '这张照片暂时看不清具体景点，换一张包含建筑、展项或标牌的照片再试试。'),
      highlights: normalizeHighlights(raw.highlights || raw.mustSee, finalGuide),
      photoTip: cleanText(raw.photoTip || raw.photoSuggestion || '', 90) || (finalGuide && finalGuide.spots && finalGuide.spots[0] ? finalGuide.spots[0].photoTip : ''),
      elapsedMs: Number(response && response.elapsedMs) || (Date.now() - started),
      usage: (response && response.usage) || null,
      imageBytesBase64: prepared.base64Length,
      compressed: prepared.compressed,
      model: (response && response.model) || (config.communityModel && config.communityModel.model) || '',
      reason: ''
    }
    if (!result.recognized) {
      result.intro = 'AI 没能完全确认照片里的景点，但可以结合你所在的页面继续讲解。' + result.intro
    }
    return result
  } catch (error) {
    console.warn('[CHECKIN_AI] vision failed', error && error.message)
    return Object.assign(localGuideResult(hintGuide, 'CLOUD_FAILED:' + ((error && error.message) || 'UNKNOWN')), { errorCode: (error && error.message) || 'CLOUD_FAILED', elapsedMs: Date.now() - started })
  }
}

function agentForGuide(guide) {
  const item = guide && knowledge.getAttraction ? knowledge.getAttraction(guide.id) : null
  const id = (item && item.agentId) || 'camel'
  return (knowledge.agents || []).find(agent => agent.id === id) || knowledge.agents[0]
}

function localAnswer(guide, question) {
  const q = String(question || '')
  const spots = (guide && guide.spots) || []
  if (/几点|开放|闭馆|门票|票价|预约|演出|放飞|潮汐|时间/.test(q)) {
    return `${guide.name}的实用提示：${guide.practical} 实时变化请以官方当日公告为准。`
  }
  let best = null
  let bestScore = 0
  spots.forEach(spot => {
    const hay = `${spot.name}${spot.look}${spot.story}${spot.photoTip}`
    let score = 0
    q.split('').forEach(ch => { if (/[\u4e00-\u9fa5]/.test(ch) && hay.indexOf(ch) >= 0) score += 1 })
    ;['拍照', '机位', '故事', '孩子', '老人', '为什么', '怎么'].forEach(word => { if (q.indexOf(word) >= 0 && (hay.indexOf(word) >= 0 || (word === '拍照' && spot.photoTip))) score += 3 })
    if (score > bestScore) { best = spot; bestScore = score }
  })
  const spot = best || spots[0]
  if (spot) {
    return `${spot.name}：${spot.look} ${spot.story}${spot.photoTip ? ' 拍照小建议：' + spot.photoTip : ''}`
  }
  return `${guide.hook} ${guide.practical}`
}

async function askGuide(guide, question, history) {
  const q = cleanText(question, 180)
  if (!guide || !q) return { source: 'local-fallback', answer: guide ? guide.hook : '', errorCode: 'INVALID_INPUT' }
  const agent = agentForGuide(guide)
  const facts = [{
    sourceId: 'checkin-guide:' + guide.id,
    type: '官方公开资料整理',
    name: guide.name,
    text: checkin.guideText(guide),
    sources: guide.sources || []
  }]
  try {
    const response = await cloudAI.askPet(q, agent, facts, 'zh-CN', {
      entrySource: 'checkin-chat',
      intent: 'ATTRACTION_QA',
      currentIntent: 'ATTRACTION_QA',
      responseBehavior: 'STORY_EXPLANATION',
      character: agent.id,
      history: (Array.isArray(history) ? history : []).slice(-6),
      historyCount: Math.ceil((Array.isArray(history) ? history.length : 0) / 2),
      context: {
        scene: '景点打卡后的馆内/园内讲解',
        attraction: guide.name,
        practical: guide.practical,
        rule: '只讲当前景点；涉及票价、开放、演出、潮汐等实时信息，引用实用提示并提醒以官方当日公告为准；不编造。'
      }
    })
    const answer = cleanText(response && response.answer, 600)
    if (!answer) throw new Error('EMPTY_GUIDE_ANSWER')
    return { source: 'cloud', answer, type: (response && response.type) || 'ATTRACTION_QA', knowledgeIds: (response && response.knowledgeIds) || [], agent }
  } catch (error) {
    console.warn('[CHECKIN_AI] chat failed', error && error.message)
    return { source: 'local-fallback', answer: localAnswer(guide, q), errorCode: (error && error.message) || 'CLOUD_FAILED', agent }
  }
}

module.exports = {
  prepareImage,
  recognizeAttraction,
  askGuide,
  localGuideResult,
  localAnswer,
  buildVisionMessages,
  _resetForTest: function () { cloudInited = false; providerInstance = null }
}