// 视角 × 天数 × 节奏矩阵回归：
// 验证“历史人文 / 城市与产业 / 未来与生态 / 烟火与拍照 / 均衡探索”真的进入约束、默认提示词、选点与兜底路线；
// 同时验证已选美食作为硬约束保留、不同节奏每天承载量不同。
const assert = require('assert')
const cityLens = require('../utils/city-lens')
const cloudAI = require('../utils/cloud-ai')
const travelTools = require('../utils/travel-tools')
const orchestrator = require('../utils/ai-orchestrator')
const knowledge = require('../knowledge/index')
const { MODERN_INDUSTRY_IDS } = cityLens

const LENSES = ['balanced', 'history', 'city', 'future', 'life']
const DAYS = [1, 2, 3, 4]
const PACES = [
  { id: 'compact', text: '节奏紧凑，多安排景点', expect: 'high' },
  { id: 'balanced', text: '节奏适中', expect: 'balanced' },
  { id: 'relaxed', text: '节奏轻松，少走一点', expect: 'relaxed' }
]

function foodName(id) {
  const item = knowledge.foods.find(food => food.id === id)
  return item && item.name && item.name['zh-CN'] || ''
}
function attractionName(id) {
  const item = knowledge.attractions.find(attraction => attraction.id === id)
  return item && item.name && item.name['zh-CN'] || ''
}

async function run() {
  const foods = knowledge.foods.slice(0, 2).map(item => item.name['zh-CN'])
  assert(foods.length === 2 && foods.every(Boolean), '需要两道可用于测试的盐城美食')

  const originalExtract = cloudAI.extractIntent
  const originalGenerate = cloudAI.generateTripPlan
  const originalTools = travelTools.collectForPlan

  try {
    cloudAI.extractIntent = async (text, base) => base
    cloudAI.generateTripPlan = async () => { throw new Error('MATRIX_TEST_FORCE_LOCAL_FALLBACK') }
    travelTools.collectForPlan = async () => ({})

    let cases = 0
    for (const lens of LENSES) {
      for (const days of DAYS) {
        for (const pace of PACES) {
          const preset = cityLens.getPreset(lens)
          const basePrompt = cityLens.defaultPrompt(lens, `${days}天`)
          if (lens === 'balanced') {
            assert(basePrompt.includes('历史、文化、产业、生态和美食'), 'balanced 默认提示词应覆盖多主题')
          } else {
            assert(basePrompt.includes(preset.label), `${lens}: 默认提示词必须包含视角标签`)
          }
          if (lens !== 'history' && lens !== 'balanced') {
            assert(!basePrompt.includes('喜欢历史文化和美食'), `${lens}: 默认提示词不得回退为旧的“历史文化和美食”`)
          }
          if (lens === 'future') assert(basePrompt.includes('低空经济') && basePrompt.includes('光伏'), 'future 默认提示词应包含未来产业关键词')
          if (lens === 'city') assert(basePrompt.includes('环保科技城') && basePrompt.includes('数字视听'), 'city 默认提示词应包含现代产业关键词')
          if (lens === 'life') assert(basePrompt.includes('早餐') && basePrompt.includes('夜市'), 'life 默认提示词应包含烟火体验关键词')

          const text = `第一次来盐城，${days}天时间，从盐城市区开始，${basePrompt.replace(/^第一次来盐城，.*?从盐城市区开始，/, '').replace(/，节奏适中$/, '')}，${pace.text}。已选美食：${foods.join('、')}`
          const result = await orchestrator.plan(text, 'zh-CN', null, { cityLensPreset: lens })
          const plan = result.plan
          const c = plan.constraints
          assert(c.cityLensPreset === lens, `${lens}/${days}/${pace.id}: 视角未写入约束`)
          assert(c.cityLensLabel === preset.label, `${lens}/${days}/${pace.id}: 视角标签不匹配`)
          assert(Array.isArray(c.lensPriorityPlaces) && c.lensPriorityPlaces.length > 0, `${lens}: 缺少视角优先点位`)
          assert(c.cityLensPrompt && c.cityLensPrompt.includes(preset.label), `${lens}: 规划上下文未带视角提示`)
          assert.strictEqual(c.days, days, `${lens}/${days}: 天数边界错误`)
          assert.strictEqual(c.pace, pace.expect, `${lens}/${days}/${pace.id}: 节奏解析错误`)
          assert(Array.isArray(c.requestedFoods) && c.requestedFoods.length === 2, `${lens}/${days}/${pace.id}: 已选美食没有进入约束`)
          for (const foodId of c.requestedFoods) assert(foodId, '已选美食 ID 为空')
          assert.strictEqual(plan.days.length, days, `${lens}/${days}/${pace.id}: 返回天数不等于约束天数`)

          const dayItems = plan.days.reduce((all, day) => all.concat(day.items || []), [])
          for (const foodId of c.requestedFoods) {
            assert(dayItems.some(item => item.type === 'food' && item.id === foodId), `${lens}/${days}/${pace.id}: 已选美食 ${foodId} 没有排进行程`)
          }

          const attractionItems = dayItems.filter(item => item.type === 'attraction')
          assert(attractionItems.length > 0, `${lens}/${days}/${pace.id}: 没有任何景点`)
          if (lens === 'city' || lens === 'future') {
            assert(attractionItems.some(item => MODERN_INDUSTRY_IDS.includes(item.id)), `${lens}/${days}/${pace.id}: 未排入现代产业/科技点位`)
          }
          if (lens === 'history') {
            assert(['xixia-tombs', 'ningxia-museum', 'zhenbeibao', 'shuidonggou', 'anfeng-ancient-town', 'zhuxi-ancient-mail'].includes(attractionItems[0].id) || attractionItems[0].id === 'zhuxi-ancient-town', `${lens}/${days}: 首站不符合历史人文视角`)
          }
          if (lens === 'life') {
            assert(['nongmin-street', 'zhuxi-ancient-town', 'european-street', 'dayangwan', 'lanshan-park', 'zhulin-hotel', 'xige-winery'].includes(attractionItems[0].id), `${lens}/${days}: 首站不符合烟火与拍照视角`)
          }
          if (pace.expect === 'relaxed') {
            for (const day of plan.days) {
              assert((day.items || []).filter(item => item.type === 'attraction').length <= 1, `${lens}/${days}/relaxed: 轻松节奏每天不应超过 1 个主景点`)
            }
          }
          cases += 1
        }
      }
    }

    assert(cases === LENSES.length * DAYS.length * PACES.length, '矩阵用例数量不完整')
    console.log('CITY_LENS_MATRIX_PASS', { cases, lenses: LENSES, days: DAYS, paces: PACES.map(item => item.id) })
    console.log('CITY_LENS_SAMPLE_FIRST_STOPS', LENSES.map(lens => {
      const prompt = cityLens.defaultPrompt(lens, '2天')
      return `${lens}: ${prompt}`
    }))
    console.log('CITY_LENS_PRIORITY_SAMPLE', {
      future: cityLens.rankPresetPlaces('future', 6).map(item => item.id),
      city: cityLens.rankPresetPlaces('city', 6).map(item => item.id)
    })
  } finally {
    cloudAI.extractIntent = originalExtract
    cloudAI.generateTripPlan = originalGenerate
    travelTools.collectForPlan = originalTools
  }
}

run().catch(error => { console.error('CITY_LENS_MATRIX_FAIL', error && error.stack || error); process.exit(1) })