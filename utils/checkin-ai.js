// 鹤鸣盐城 · 打卡识景与馆内讲解 AI 封装
// 视觉：OpenCSG 多模态模型（经云托管 ai-proxy 转发 image_url data URI）
// 对话：复用 cloudAI.askPet，只喂当前景点讲解资料，不让模型编造票价/开放时间。
const config = require('../config/cloud')
const cloudAI = require('./cloud-ai')
const knowledge = require('../knowledge/index')
const checkin = require('../knowledge/checkin')
const cityLens = require('./city-lens')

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

// wx.cloud.callContainer 的请求 data 上限只有 100KB（真机实测 >100KB 直接报错），
// 真机照片压缩后 base64 如果再叠加系统提示词，68,000 字符容易顶到上限导致整次请求失败；
// 收紧到 46,000 字符（约 34KB），给提示词和 JSON 外壳留出足够余量。
const VISION_MAX_BASE64_CHARS = 46000
const VISION_COMPRESS_STEPS = [
  { quality: 58, width: 860 },
  { quality: 46, width: 760 },
  { quality: 38, width: 680 },
  { quality: 30, width: 600 },
  { quality: 26, width: 520 },
  { quality: 22, width: 460 },
  { quality: 18, width: 400 },
  { quality: 15, width: 340 }
]

async function prepareImage(filePath) {
  if (!filePath) throw new Error('IMAGE_PATH_REQUIRED')
  let path = filePath
  let base64 = await readBase64(path)
  let compressed = false
  // 真机相机原图常为 3–10MB，必须逐级压缩到 callContainer 能承受的大小；
  // 之前按 1MB 预留导致真机全部静默落到本地兜底，再把页面景点当成识别结果。
  for (let i = 0; i < VISION_COMPRESS_STEPS.length && base64.length > VISION_MAX_BASE64_CHARS; i += 1) {
    const step = VISION_COMPRESS_STEPS[i]
    path = await compressImage(path, step.quality, step.width)
    base64 = await readBase64(path)
    compressed = true
  }
  if (base64.length > VISION_MAX_BASE64_CHARS) throw new Error('IMAGE_TOO_LARGE_FOR_CONTAINER')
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

// 后台置信度统一为 0–1，便于 UI 展示与低置信拦截；不额外调用评审模型。
const CONFIDENCE_SCORE = { high: 0.92, medium: 0.75, low: 0.4 }
function confidenceScore(level) {
  return CONFIDENCE_SCORE[normalizeConfidence(level)] || 0.5
}

function splitLooseList(input) {
  if (Array.isArray(input)) return input
  if (typeof input === 'string' && input.trim()) return input.split(/[、；;，,|]/).map(item => item.trim()).filter(Boolean)
  return []
}

function normalizeSeen(input) {
  const source = splitLooseList(input)
  return source.map(item => cleanText(item, 26)).filter(Boolean).slice(0, 4)
}

function normalizeHighlights(input, guide, recognized) {
  if (!recognized) return []
  const source = splitLooseList(input)
  const cleaned = source.map(item => cleanText(item, 46)).filter(Boolean).slice(0, 3)
  if (cleaned.length) return cleaned
  return ((guide && guide.spots) || []).slice(0, 3).map(spot => spot.name)
}

function failureMessage(extra) {
  const code = String(extra || '')
  if (/IMAGE_TOO_LARGE|PREPARE_FAILED|IMAGE_PATH|READ_IMAGE|FS_UNAVAILABLE/i.test(code)) {
    return '这张照片压缩后仍然偏大，没能传给 AI，所以这次没有识别结果。可以靠近主体拍，或先截图、裁剪后再试。'
  }
  if (/CLOUD_FAILED|TIMEOUT|OPENCSG|CONTAINER|NETWORK|PROVIDER/i.test(code)) {
    return 'AI 识别服务这次没有连上，所以不猜景点，也没给你记错打卡。可以再拍一张，也可以直接手动选景点完成打卡。'
  }
  return '这张照片这次没有识别成功，不硬猜景点。可以换一张对着建筑、展项、动物或景区标牌拍的照片再试。'
}

// 识别失败/没认出景点时的兜底：如实说没认出来，绝不把当前页面景点当成识别结果。
function localGuideResult(guide, extra) {
  const code = String(extra || '')
  const errorCode = code.indexOf(':') > 0 ? code.split(':')[0] : code
  return {
    source: 'local-fallback',
    guide: guide || null,
    attractionId: '',
    attractionName: '未识别出景点',
    recognized: false,
    confidence: 'low',
    confidenceScore: 0,
    seen: [],
    intro: failureMessage(extra),
    highlights: [],
    photoTip: '拍照时把建筑、展项、动物或景区标牌放在画面中间，光线充足、对焦清楚再拍。',
    reason: extra || '',
    errorCode
  }
}

function buildVisionMessages(guide) {
  const catalog = checkin.modelCatalog()
  const hint = guide ? `页面上下文（仅用于确认景点后的讲解）：用户当前从「${guide.name}」页面发起打卡。它绝对不是照片内容的证据：如果照片里没有该景点的可见特征，必须判定未识别，并如实说照片里是什么。` : ''
  const system = [
    '你是“鹤鸣盐城”的 AI 打卡讲解员，服务来江苏盐城的游客。',
    '任务分两步：先只看照片本身判断拍到了什么，再判断它是否能被确认为盐城的某个景点/场馆。',
    '只输出一个 JSON，不要 Markdown，不要代码块，字段如下：',
    '{"attractionId":"候选中的id，无法判断则空字符串","attractionName":"景点名，无法判断则空字符串","recognized":true或false,"confidence":"high|medium|low","seen":["照片里真实看到的线索1","线索2"],"intro":"讲解；recognized=false 时直接说明照片里看起来是什么、不是哪个景点","highlights":["最值得看的看点1（12-28字）","看点2","看点3"],"photoTip":"一句可执行的拍照建议（20-40字）"}',
    '硬规则：',
    '1. 先看照片，绝对不要默认照片就是当前页面景点。页面上下文只是参考，不是镜头里的事实。',
    '2. 如果照片是水杯、饮料、食物、文具、桌面、室内杂物、自拍/人物特写、卡通头像/插画/表情包、屏幕截图、模糊失焦图，或没有出现任何盐城景点特征，必须 recognized=false、attractionId=""、attractionName=""、confidence="low"；highlights 返回空数组。',
    '3. recognized=false 时，seen 必须如实描述照片里实际看到的东西（如“蓝紫色水杯”“白色桌面”），intro 直接说“这张照片看起来是……，不是盐城景点，没法当作景点打卡”，不要套用当前景点的历史、看点或“现场可以先看”式讲解。',
    '4. 只有照片里出现足够辨识度的景点特征（例如大纵湖的航拍迷宫水道/芦苇荡/湖面/画舫/城门楼，条子泥的海堤/滩涂/风机/潮沟，串场河的穿城河道/垂柳绿道/跨河桥，或候选里的代表建筑、展项、动物、标牌）时才 recognized=true；仅凭当前页面位置或猜测不能算识别。不确定就 false，宁可不认，不要乱认。但如果照片是丹顶鹤、麋鹿等盐城代表动物的清晰实拍（包括头部、半身特写），可直接识别为对应的盐城湿地/物种体验，不要求出现景区标牌或确认具体拍摄点；讲解时说明这是盐城代表物种，不硬说具体拍摄位置。',
    '5. seen 必须描述照片中实际可见的内容；看不清就少写，不臆测。recognized=true 时只能使用候选景点与参考讲解资料中的事实，不编造票价、开放时间、演出场次、潮汐和统计数字；不确定就写“以官方当日公告为准”。',
    '6. 判断前先逐一比对下面“候选景点”的 identify 线索：如果照片中的具体视觉组合（如航拍回环迷宫水道、海堤内规整水塘与风机、夜色石拱桥红灯笼仿古楼阁、穿城河道垂柳与亲水步道）与某个候选的两项以上线索吻合，即使它和当前页面景点不同，也必须按照片证据识别为该候选，不得因为页面不同就拒认；如果照片确实识别为别的盐城景点，以照片证据为准，并给出对应建议。',
    '7. 语气自然、有温度；recognized=false 时也要坦率，不要为了顺着页面硬说认出来了。不要客服腔，不要“作为AI”。',
    `候选景点（id/名称/别名/现场识别线索）：${JSON.stringify(catalog).slice(0, 3800)}`,
    `参考讲解资料（仅在 recognized=true 且确认为该景点后使用）：${guide ? checkin.guideText(guide).slice(0, 1800) : '无'}`,
    hint
  ].filter(Boolean).join('\n')
  const user = [
    { type: 'text', text: '请只看这张照片本身：它是什么？是不是盐城景点？只返回 JSON。' },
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
      model: (config.communityModel && config.communityModel.model) || 'qwen3.8-flash',
      messages,
      temperature: 0.2,
      max_tokens: 900,
      reasoning_effort: 'none'
    })
    const content = response && response.choices && response.choices[0] && response.choices[0].message ? response.choices[0].message.content : ''
    let raw
    try { raw = cloudAI.cleanJson(content) } catch (parseError) {
      // 模型没有严格返回 JSON 时不能当作“已识别”，只能把纯文本作为未识别提示展示。
      const plain = String(content || '').replace(/^```(?:json)?|```$/g, '').trim()
      if (plain.length >= 12) raw = { intro: plain, recognized: false, confidence: 'low' }
      else return Object.assign(localGuideResult(hintGuide, 'INVALID_VISION_JSON'), { errorCode: 'INVALID_VISION_JSON' })
    }
    if (!raw || typeof raw !== 'object') return Object.assign(localGuideResult(hintGuide, 'EMPTY_VISION_RESULT'), { errorCode: 'EMPTY_VISION_RESULT' })
    let guide = raw.attractionId ? checkin.getGuide(String(raw.attractionId)) : null
    if (!guide && raw.attractionName) guide = checkin.resolveGuideByText(raw.attractionName)
    // 只有模型明确说 recognized=true 且匹配到候选景点，才算识别成功；页面提示不能替代照片证据。
    const rawRecognized = raw.recognized === true || raw.recognized === 'true'
    const recognized = rawRecognized && Boolean(guide)
    const confidenceLevel = recognized ? normalizeConfidence(raw.confidence) : 'low'
    const lowConfidence = recognized && confidenceLevel === 'low'
    const accepted = recognized && !lowConfidence
    const finalGuide = accepted ? guide : hintGuide
    const seen = normalizeSeen(raw.seen || raw.photoSeen || raw.clues || raw.observed || raw.visualClues)
    const intro = cleanText(raw.intro || raw.explanation || '', 260)
    const photoTip = cleanText(raw.photoTip || raw.photoSuggestion || '', 90) || (accepted && guide && guide.spots && guide.spots[0] ? guide.spots[0].photoTip : '拍照时把建筑、展项、动物或景区标牌放在画面中间，光线充足、对焦清楚再拍。')
    const result = {
      source: 'cloud',
      guide: finalGuide,
      attractionId: accepted && guide ? guide.id : '',
      attractionName: accepted && guide ? guide.name : '未识别出景点',
      recognized: accepted,
      confidence: accepted ? confidenceLevel : 'low',
      confidenceScore: accepted ? confidenceScore(confidenceLevel) : 0.4,
      lowConfidenceCandidate: lowConfidence && guide ? guide.name : '',
      seen,
      intro: lowConfidence && guide
        ? `这张照片有点像${guide.name}，但我目前把握还不够，先不记这次打卡。可以靠近${guide.name}的标志性建筑、展项或标牌，换个角度再拍一张。`
        : (intro || (accepted && guide ? `${guide.hook}` : '这张照片看起来不是盐城景点，我没认出来。可以换一张对着建筑、展项、动物或景区标牌拍的照片再试。')),
      highlights: normalizeHighlights(raw.highlights || raw.mustSee, finalGuide, accepted),
      photoTip,
      elapsedMs: Number(response && response.elapsedMs) || (Date.now() - started),
      usage: (response && response.usage) || null,
      imageBytesBase64: prepared.base64Length,
      compressed: prepared.compressed,
      model: (response && response.model) || (config.communityModel && config.communityModel.model) || '',
      reason: ''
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
    const lens = cityLens.resolve({ itemId: guide.id, placeName: guide.name, question: q })
    const response = await cloudAI.askPet(q, agent, facts, 'zh-CN', {
      entrySource: 'checkin-chat',
      intent: 'ATTRACTION_QA',
      currentIntent: 'ATTRACTION_QA',
      responseBehavior: 'STORY_EXPLANATION',
      character: agent.id,
      lensPrompt: lens.prompt,
      lensPresetId: lens.presetId,
      history: (Array.isArray(history) ? history : []).slice(-6),
      historyCount: Math.ceil((Array.isArray(history) ? history.length : 0) / 2),
      context: {
        scene: '景点打卡后的馆内/园内讲解',
        attraction: guide.name,
        practical: guide.practical,
        rule: '只讲当前景点；涉及票价、开放、演出、潮汐等实时信息，引用实用提示并提醒以官方当日公告为准；不编造。'
      }
    })
    const rawAnswer = String(response && response.answer || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/__(.+?)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^#{1,6}\s*/gm, '')
      .replace(/^\s*[-*]\s+/gm, '· ')
    const answer = cleanText(rawAnswer, 600)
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