/*
 * 鹤鸣盐城 · 盐城站端到端测试（heming_e2e_40）
 * 测试对象：D:\鹤鸣盐城小程序_Demo\utils\ai-orchestrator.js（盐城版 JS 业务编排）
 * 说明：本套件复用旧 helan_40 的 6 类场景结构（personalization / culture / planning /
 * revision / tool_failure / edge），但所有用例、断言与证据均为《鹤鸣盐城》盐城版重新编写。
 * 不调用云端模型；云端真实调用证据单独保存在 opencsg-live-calls.json。
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const OUT_DIR = process.env.HEMING_EVIDENCE_DIR || 'D:\\鹤鸣盐城_备赛\\evidence'
const STAMP = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)

global.wx = {}
const realLog = console.log
console.log = () => {}
const orchestrator = require(path.join(ROOT, 'utils', 'ai-orchestrator'))

function check(name, pass, critical) {
  return { name, pass: Boolean(pass), critical: critical !== false }
}

function summarizePlan(res) {
  const plan = res && res.plan ? res.plan : res
  const c = (plan && plan.constraints) || {}
  const days = (plan && plan.days) || []
  return {
    constraints: {
      days: c.days, people: c.people, budget: c.budget, pace: c.pace,
      city: c.city, requestedStops: c.requestedStops, withChildren: c.withChildren,
      withElderly: c.withElderly, student: c.student,
      experiences: c.experiences, interests: c.interests
    },
    feasibility: res && res.feasibility && res.feasibility.finalStatus || null,
    source: res && res.source || null,
    dayCount: days.length,
    days: days.map(d => ({
      city: d.city,
      attractions: (d.items || []).filter(i => i.type === 'attraction').map(i => i.name),
      foodCount: (d.items || []).filter(i => i.type === 'food').length,
      itemCount: (d.items || []).length,
      items: (d.items || []).map(i => i.name).slice(0, 6)
    }))
  }
}

function allItems(summary) {
  return summary.days.reduce((list, d) => list.concat(d.items), [])
}

function validatePlanShape(res, expected) {
  const s = summarizePlan(res)
  const checks = []
  checks.push(check('returns_plan_object', Boolean((res && res.plan) || (s && s.dayCount > 0))))
  checks.push(check('plan_days_count', s.dayCount === expected.days, expected.daysCritical !== false))
  checks.push(check('constraint_days', s.constraints.days === expected.days))
  checks.push(check('constraint_people', s.constraints.people === expected.people))
  checks.push(check('constraint_budget', s.constraints.budget === expected.budget))
  checks.push(check('constraint_pace', s.constraints.pace === expected.pace))
  checks.push(check('all_days_have_items', s.days.length > 0 && s.days.every(d => d.itemCount >= 2)))
  if (expected.mustInclude) {
    const text = allItems(s).join('|')
    expected.mustInclude.forEach(name => checks.push(check('must_include:' + name, text.includes(name))))
  }
  if (expected.mustNotInclude) {
    const text = allItems(s).join('|')
    expected.mustNotInclude.forEach(name => checks.push(check('must_not_include:' + name, !text.includes(name))))
  }
  if (expected.flag) {
    Object.keys(expected.flag).forEach(key => checks.push(check('flag:' + key, s.constraints[key] === expected.flag[key])))
  }
  return { checks, summary: s }
}

const cases = []
function add(id, group, input, fn) {
  cases.push({ id, group, input, fn })
}

/* ---------- personalization: 8 ---------- */
add('A01', 'personalization', '一家三口带一个5岁小孩去盐城玩4天，预算6000元，想看丹顶鹤和湿地，强度轻松。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 4, people: 3, budget: 6000, pace: 'relaxed', mustInclude: ['丹顶鹤湿地'], flag: { withChildren: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('A02', 'personalization', '两位老人去盐城旅游5天，预算4000元，喜欢海盐历史，不要太累。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 5, people: 2, budget: 4000, pace: 'relaxed', flag: { withElderly: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('A03', 'personalization', '我们三个大学生穷游盐城，3天预算1500，主要想打卡湿地和美食。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 3, budget: 1500, pace: 'balanced', flag: { student: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('A04', 'personalization', '我一个人去盐城玩2天，预算2000，想看丹顶鹤和逛中国海盐博物馆。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 2, people: 1, budget: 2000, pace: 'balanced', mustInclude: ['丹顶鹤湿地', '中国海盐博物馆'] })
  return { checks: v.checks, evidence: v.summary }
})
add('A05', 'personalization', '一家六口含两位老人两个孩子去盐城玩3天预算8000，轻松游，想看麋鹿和吃盐城八大碗。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 6, budget: 8000, pace: 'relaxed', mustInclude: ['大丰麋鹿国家级自然保护区'], flag: { withChildren: true, withElderly: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('A06', 'personalization', '学校组织20个初中生去盐城研学5天，预算共10000元，主题黄海湿地和丹顶鹤。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 5, people: 20, budget: 10000, pace: 'balanced', mustInclude: ['丹顶鹤湿地'], flag: { student: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('A07', 'personalization', '我和朋友两个人去盐城玩2天，预算3000，想尽可能多打卡景点，行程紧凑。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 2, people: 2, budget: 3000, pace: 'high' })
  return { checks: v.checks, evidence: v.summary }
})
add('A08', 'personalization', '我和对象两人去盐城玩4天，预算10000，想轻松浪漫，吃东台鱼汤面看日出。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 4, people: 2, budget: 10000, pace: 'relaxed' })
  return { checks: v.checks, evidence: v.summary }
})

/* ---------- culture: 8 ---------- */
const cultureCases = [
  ['B01', '丹顶鹤为什么喜欢盐城湿地？', ['丹顶鹤', ['湿地', '滩涂', '迁徙', '越冬']]],
  ['B02', '盐城丹顶鹤是国家几级保护动物？', ['一级']],
  ['B03', '盐城中国海盐博物馆有什么值得看？', ['海盐', '盐城']],
  ['B04', '新四军纪念馆为什么在盐城？', ['新四军', '盐城']],
  ['B05', '盐城八大碗有什么特色？', ['八大碗']],
  ['B06', '条子泥湿地有什么生态特点？', ['条子泥', ['滩涂', '候鸟', '湿地']]],
  ['B07', '盐城黄海湿地有什么生态价值？', ['黄海湿地', ['世界自然遗产', '候鸟', '滩涂', '湿地']]],
  ['B08', '东台鱼汤面有什么特色？', ['东台鱼汤面', '鱼汤']]
]
cultureCases.forEach(([id, input, keywords]) => {
  add(id, 'culture', input, async t => {
    const r = await orchestrator.askPet(t, 'zh-CN')
    const answer = String(r && r.answer || '')
    const checks = [
      check('returns_answer', answer.length >= 8),
      check('not_clarification_or_unknown', r && r.type !== 'UNKNOWN' && !/当前知识库暂无可靠信息/.test(answer))
    ]
    keywords.forEach(k => {
      if (Array.isArray(k)) checks.push(check('contains_any:' + k.join('/'), k.some(word => answer.includes(word))))
      else checks.push(check('contains:' + k, answer.includes(k)))
    })
    // 允许“开放与预约以馆方最新公告为准”这类安全提示；只拦截具体票价/营业时间数字或断言。
    checks.push(check('answer_not_realtime_claim', !/[0-9]+\s*(?:元|点|分钟|小时)|票价\s*[0-9]|门票\s*[0-9]|营业时间\s*[0-9]|评分\s*[0-9]/.test(answer)))
    return { checks, evidence: { type: r && r.type, source: r && r.source, agent: r && r.agent && (r.agent.name || r.agent.id), answer: answer.slice(0, 220) } }
  })
})

/* ---------- planning: 8 ---------- */
add('C01', 'planning', '规划一个盐城2日文化美食轻松游，预算3000。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 2, people: 1, budget: 3000, pace: 'relaxed' })
  return { checks: v.checks, evidence: v.summary }
})
add('C02', 'planning', '一家四口去盐城玩5天，预算8000，想看丹顶鹤和麋鹿，轻松。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 5, people: 4, budget: 8000, pace: 'relaxed', mustInclude: ['丹顶鹤湿地', '大丰麋鹿国家级自然保护区'] })
  return { checks: v.checks, evidence: v.summary }
})
add('C03', 'planning', '三个人去盐城玩3天，想看条子泥和大纵湖，预算4000，轻松。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 3, budget: 4000, pace: 'relaxed', mustInclude: ['条子泥', '大纵湖'] })
  return { checks: v.checks, evidence: v.summary }
})
add('C04', 'planning', '去盐城玩4天，预算5000，紧凑一点，想吃地方特色。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 4, people: 1, budget: 5000, pace: 'high' })
  const hasFood = v.summary.days.some(d => d.foodCount >= 2)
  v.checks.push(check('food_arranged', hasFood))
  return { checks: v.checks, evidence: v.summary }
})
add('C05', 'planning', '两个人去盐城摄影游5天，预算5000，想拍丹顶鹤和条子泥。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 5, people: 2, budget: 5000, pace: 'balanced' })
  const text = allItems(v.summary).join('|')
  v.checks.push(check('photo_targets_covered', text.includes('丹顶鹤湿地') && text.includes('条子泥')))
  return { checks: v.checks, evidence: v.summary }
})
add('C06', 'planning', '老年人盐城3天历史文化游，预算3000，轻松，想看新四军纪念馆。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 1, budget: 3000, pace: 'relaxed', mustInclude: ['新四军纪念馆'], flag: { withElderly: true } })
  return { checks: v.checks, evidence: v.summary }
})
add('C07', 'planning', '闺蜜四人去盐城玩3天，预算6000，想逛中国海盐博物馆和盐镇水街，轻松。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 4, budget: 6000, pace: 'relaxed', mustInclude: ['中国海盐博物馆', '盐镇水街'] })
  return { checks: v.checks, evidence: v.summary }
})
add('C08', 'planning', '一家四口去盐城玩3天，预算5000，想了解海盐文化，安排住宿交通美食研学，行程不要太累。', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 4, budget: 5000, pace: 'relaxed', mustInclude: ['中国海盐博物馆'] })
  return { checks: v.checks, evidence: v.summary }
})

/* ---------- revision: 8 (chain on one base plan) ---------- */
const BASE_ADJUST_PROMPT = '一家四口去盐城玩3天，预算5000，想看中国海盐博物馆和丹顶鹤，轻松。'
let adjustBase = null
async function basePlan() {
  if (!adjustBase) {
    const r = await orchestrator.plan(BASE_ADJUST_PROMPT, 'zh-CN')
    adjustBase = r.plan
  }
  return adjustBase
}
function adjustChecks(res, expected) {
  const s = summarizePlan(res)
  const daysText = s.days.map(d => d.attractions.join('|')).join('||')
  const text = allItems(s).join('|')
  const checks = [
    check('returns_plan', Boolean(s.dayCount > 0)),
    check('keeps_day_count', s.dayCount === (expected.days || 3)),
    check('constraints_days', s.constraints.days === (expected.days || 3))
  ]
  if (expected.people) checks.push(check('keeps_people', s.constraints.people === expected.people))
  if (expected.budget) checks.push(check('budget_updated', s.constraints.budget === expected.budget))
  if (expected.pace) checks.push(check('pace_updated', s.constraints.pace === expected.pace))
  if (expected.dayContains) {
    expected.dayContains.forEach(([dayIndex, name]) => {
      checks.push(check('day' + (dayIndex + 1) + ':' + name, (s.days[dayIndex] && s.days[dayIndex].attractions.join('|') || '').includes(name)))
    })
  }
  if (expected.contains) checks.push(check('contains:' + expected.contains, text.includes(expected.contains)))
  if (expected.notContains) checks.push(check('not_contains:' + expected.notContains, !daysText.includes(expected.notContains)))
  if (expected.foodEveryDay) {
    checks.push(check('food_every_day', s.days.every(d => d.foodCount >= expected.foodEveryDay)))
  }
  if (expected.allDaysHaveAttraction) {
    checks.push(check('all_days_have_attraction', s.days.every(d => d.attractions.length > 0)))
  }
  return { checks, summary: s }
}
add('D01', 'revision', '改成紧凑一点，每天多安排景点。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, pace: 'high', people: 4 })
  return { checks: v.checks, evidence: v.summary }
})
add('D02', 'revision', '再加一天变成4天。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 4, people: 4 })
  return { checks: v.checks, evidence: v.summary }
})
add('D03', 'revision', '预算提到8000，想住好一点。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, budget: 8000, contains: '丹顶鹤湿地' })
  return { checks: v.checks, evidence: v.summary }
})
add('D04', 'revision', '第二天换成丹顶鹤湿地。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, dayContains: [[1, '丹顶鹤湿地']], contains: '中国海盐博物馆' })
  return { checks: v.checks, evidence: v.summary }
})
add('D05', 'revision', '把中国海盐博物馆去掉，换成盐城市博物馆。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, contains: '盐城市博物馆', notContains: '中国海盐博物馆' })
  return { checks: v.checks, evidence: v.summary }
})
add('D06', 'revision', '第一天加个盐城市博物馆。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, dayContains: [[0, '盐城市博物馆']], contains: '中国海盐博物馆' })
  return { checks: v.checks, evidence: v.summary }
})
add('D07', 'revision', '少走一点，多安排美食。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, pace: 'relaxed', foodEveryDay: 3 })
  return { checks: v.checks, evidence: v.summary }
})
add('D08', 'revision', '预算降低一点。', async t => {
  const r = await orchestrator.adjust(await basePlan(), t)
  const v = adjustChecks(r, { days: 3, people: 4, budget: 3500 })
  return { checks: v.checks, evidence: v.summary }
})

/* ---------- tool_failure: 4 (无云端时本地回退与工具失败保护) ---------- */
add('E01', 'tool_failure', '云函数不可用时：规划盐城3天行程是否仍返回本地可用计划', async t => {
  const r = await orchestrator.plan('一家四口去盐城玩3天，预算5000，轻松。', 'zh-CN')
  const v = validatePlanShape(r, { days: 3, people: 4, budget: 5000, pace: 'relaxed' })
  v.checks.push(check('fallback_source_is_local', r && r.source === 'local-fallback', false))
  v.checks.push(check('fallback_not_throw', Boolean(r && r.plan)))
  return { checks: v.checks, evidence: v.summary }
})
add('E02', 'tool_failure', '云函数不可用时：问丹顶鹤知识是否回退到本地知识库', async t => {
  const r = await orchestrator.askPet('丹顶鹤为什么喜欢盐城湿地？', 'zh-CN')
  const answer = String(r && r.answer || '')
  return {
    checks: [check('fallback_answer_available', answer.length >= 8), check('grounded_not_empty_guess', answer.includes('丹顶鹤'))],
    evidence: { type: r && r.type, source: r && r.source, answer: answer.slice(0, 220) }
  }
})
add('E03', 'tool_failure', '云模型不可用且问题超出知识库：请帮我写一段Python快速排序', async t => {
  const r = await orchestrator.respond(t, 'zh-CN')
  const result = r && r.result || {}
  const answer = String(result.answer || '')
  const declined = /暂无可靠信息|不属于|无法|暂不|盐城/.test(answer) && !/def\s+quick|快速排序/.test(answer)
  return {
    checks: [check('no_exception', Boolean(r)), check('graceful_scope_decline', declined), check('not_invent_code', !/def\s+\w+\(/.test(answer))],
    evidence: { intent: r && r.intent, type: result.type, answer: answer.slice(0, 180) }
  }
})
add('E04', 'tool_failure', '云端工具超时场景：adjust 在本地回退完成，不丢失上一版约束', async t => {
  const base = await orchestrator.plan(BASE_ADJUST_PROMPT, 'zh-CN')
  const r = await orchestrator.adjust(base.plan, '再加一天，预算提到7000。')
  const s = summarizePlan(r)
  return {
    checks: [
      check('returns_plan', s.dayCount === 4),
      check('days_updated', s.constraints.days === 4),
      check('budget_updated', s.constraints.budget === 7000),
      check('people_preserved', s.constraints.people === 4),
      check('all_days_have_items', s.days.every(d => d.itemCount >= 2))
    ],
    evidence: s
  }
})

/* ---------- edge: 4 ---------- */
add('F01', 'edge', '', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const s = summarizePlan(r)
  return {
    checks: [check('no_crash', Boolean(r && r.plan)), check('non_negative_days', s.dayCount >= 0)],
    evidence: s
  }
})
add('F02', 'edge', '盐城', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const s = summarizePlan(r)
  return {
    checks: [check('returns_minimal_plan', s.dayCount >= 1), check('clamped_days', s.dayCount <= 7), check('has_items', s.days.every(d => d.itemCount >= 1))],
    evidence: s
  }
})
add('F03', 'edge', '去盐城玩去盐城玩去盐城玩去盐城玩，重复表达不崩溃', async t => {
  const r = await orchestrator.plan('去盐城玩去盐城玩去盐城玩去盐城玩', 'zh-CN')
  const s = summarizePlan(r)
  return {
    checks: [check('no_crash', Boolean(r && r.plan)), check('days_bounded', s.dayCount >= 1 && s.dayCount <= 7), check('people_bounded', s.constraints.people >= 1 && s.constraints.people <= 30)],
    evidence: s
  }
})
add('F04', 'edge', '去盐城玩99天，预算999999', async t => {
  const r = await orchestrator.plan(t, 'zh-CN')
  const s = summarizePlan(r)
  return {
    checks: [check('days_clamped_to_7', s.dayCount === 7), check('all_days_have_items', s.days.every(d => d.itemCount >= 2))],
    evidence: s
  }
})

;(async () => {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true })
  // 预热一次，避免模块首次加载统计影响用例耗时
  try { await orchestrator.plan('盐城2日游', 'zh-CN') } catch (e) {}
  const results = []
  for (const c of cases) {
    const started = Date.now()
    try {
      const out = await c.fn(c.input)
      const checks = out.checks || []
      const criticalFailed = checks.filter(x => x.critical && !x.pass)
      const softFailed = checks.filter(x => !x.critical && !x.pass)
      const level = criticalFailed.length === 0 && softFailed.length === 0 ? 'PASS' : (criticalFailed.length === 0 ? 'PARTIAL' : 'BLOCK')
      results.push({
        id: c.id, group: c.group, input: c.input, level,
        release_pass: criticalFailed.length === 0,
        checks, elapsed_ms: Date.now() - started, evidence: out.evidence || null
      })
    } catch (e) {
      results.push({
        id: c.id, group: c.group, input: c.input, level: 'BLOCK', release_pass: false,
        checks: [check('no_exception', false)], elapsed_ms: Date.now() - started,
        error: String(e && e.stack || e)
      })
    }
  }
  const groups = {}
  results.forEach(r => {
    if (!groups[r.group]) groups[r.group] = { total: 0, passed: 0, release_pass: 0 }
    groups[r.group].total += 1
    if (r.level === 'PASS') groups[r.group].passed += 1
    if (r.release_pass) groups[r.group].release_pass += 1
  })
  const passed = results.filter(r => r.level === 'PASS').length
  const releasePass = results.filter(r => r.release_pass).length
  const summary = {
    suite: 'heming_e2e_40',
    target: 'D:\\鹤鸣盐城小程序_Demo\\utils\\ai-orchestrator.js',
    note: '所有用例为《鹤鸣盐城》盐城版重新编写；不调用云端模型；云端真实调用证据见 opencsg-live-calls.json。',
    generated_at: new Date().toISOString(),
    total: results.length,
    passed,
    partial: results.filter(r => r.level === 'PARTIAL').length,
    blocked: results.filter(r => r.level === 'BLOCK').length,
    release_pass: releasePass,
    release_pass_rate: Number((releasePass / results.length * 100).toFixed(2)),
    end_to_end_pass_rate: Number((passed / results.length * 100).toFixed(2)),
    gate: 0.95,
    release_gate_passed: releasePass / results.length >= 0.95 && releasePass === results.length,
    groups,
    failed_cases: results.filter(r => r.level !== 'PASS').map(r => ({ id: r.id, group: r.group, input: r.input, failed: r.checks.filter(x => !x.pass).map(x => x.name), error: r.error ? r.error.split('\n')[0] : undefined }))
  }
  const resultDoc = { summary, results }
  const jsonPath = path.join(OUT_DIR, `heming_e2e_40_result_${STAMP}.json`)
  fs.writeFileSync(jsonPath, JSON.stringify(resultDoc, null, 2), 'utf8')
  fs.writeFileSync(path.join(OUT_DIR, 'heming_e2e_40_latest.json'), JSON.stringify(resultDoc, null, 2), 'utf8')

  const summaryText = [
    '鹤鸣盐城 · heming_e2e_40 端到端测试摘要',
    `生成时间: ${summary.generated_at}`,
    `测试对象: ${summary.target}`,
    `总数: ${summary.total} | PASS: ${summary.passed} | PARTIAL: ${summary.partial} | BLOCK: ${summary.blocked}`,
    `发布口径通过: ${summary.release_pass}/${summary.total} (${summary.release_pass_rate}%) | 端到端全过: ${summary.passed}/${summary.total} (${summary.end_to_end_pass_rate}%)`,
    `发布门禁(>=95% 且关键断言无失败): ${summary.release_gate_passed ? 'PASS' : 'FAIL'}`,
    '',
    '分类:',
    ...Object.keys(groups).map(g => `- ${g}: ${groups[g].passed}/${groups[g].total} PASS, ${groups[g].release_pass}/${groups[g].total} 发布口径通过`),
    '',
    '失败用例:',
    ...(summary.failed_cases.length ? summary.failed_cases.map(f => `- ${f.id} ${f.group} | ${f.input} | 失败断言: ${f.failed.join(', ')}${f.error ? ' | ' + f.error : ''}`) : ['- 无'])
  ].join('\n')
  const txtPath = path.join(OUT_DIR, `heming_e2e_40_summary_${STAMP}.txt`)
  fs.writeFileSync(txtPath, summaryText, 'utf8')

  const mdPath = path.join(OUT_DIR, `heming_e2e_40_evidence_${STAMP}.md`)
  const lines = [
    '# 鹤鸣盐城 · heming_e2e_40 端到端测试证据',
    '',
    `- 生成时间：${summary.generated_at}`,
    `- 测试对象：\`${summary.target}\``,
    `- 结果文件：\`${path.basename(jsonPath)}\``,
    `- 总数 ${summary.total}；PASS ${summary.passed}；PARTIAL ${summary.partial}；BLOCK ${summary.blocked}`,
    `- 发布口径通过 ${summary.release_pass}/${summary.total}（${summary.release_pass_rate}%）；端到端全过 ${summary.passed}/${summary.total}（${summary.end_to_end_pass_rate}%）`,
    `- 发布门禁：${summary.release_gate_passed ? 'PASS' : 'FAIL'}（门槛 95%，且要求全部关键断言通过）`,
    '',
    '## 说明',
    '',
    '本套件只验证《鹤鸣盐城》小程序 `utils/ai-orchestrator.js` 的规划、修订、知识问答、本地回退与边界处理，不调用云端模型。真实 OpenCSG 云端调用证据单独保存在 `opencsg-live-calls.json`。旧《贺兰有灵》SilverCup Python 多智能体 40/40 成绩不作为本项目证据。',
    '',
    '## 分类汇总',
    '',
    '| 分组 | PASS/总数 | 发布口径通过 |',
    '|---|---|---|'
  ]
  Object.keys(groups).forEach(g => lines.push(`| ${g} | ${groups[g].passed}/${groups[g].total} | ${groups[g].release_pass}/${groups[g].total} |`))
  lines.push('', '## 逐条结果', '', '| 用例 | 分组 | 结果 | 输入 | 关键证据 |', '|---|---|---|---|---|')
  results.forEach(r => {
    let ev = ''
    if (r.evidence && r.evidence.days) {
      ev = `days=${r.evidence.dayCount}, people=${r.evidence.constraints.people}, budget=${r.evidence.constraints.budget}, pace=${r.evidence.constraints.pace}; ` +
        r.evidence.days.map((d, i) => `D${i + 1}[${(d.attractions || []).join('/') || '-'}]`).join(' ')
    } else if (r.evidence && r.evidence.answer) {
      ev = `type=${r.evidence.type}; source=${r.evidence.source || ''}; answer=${r.evidence.answer.replace(/\|/g, '/').replace(/\n/g, ' ')}`
    } else if (r.error) {
      ev = 'ERROR: ' + r.error.split('\n')[0]
    }
    lines.push(`| ${r.id} | ${r.group} | ${r.level} | ${String(r.input).replace(/\|/g, '/')} | ${ev.replace(/\|/g, '/')} |`)
  })
  fs.writeFileSync(mdPath, lines.join('\n'), 'utf8')

  console.log = realLog
  console.log(summaryText)
  console.log('\nFILES:')
  console.log(jsonPath)
  console.log(txtPath)
  console.log(mdPath)
})().catch(err => {
  console.log = realLog
  console.error(err)
  process.exit(1)
})