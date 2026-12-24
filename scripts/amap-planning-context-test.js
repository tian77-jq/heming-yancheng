const assert = require('assert')
const locationContext = require('../utils/amap-location-context')

let capturedMessages = null
const storage = new Map()
global.wx = {
  getStorageSync: key => storage.get(key),
  setStorageSync: (key, value) => storage.set(key, value),
  removeStorageSync: key => storage.delete(key),
  cloud: {
    init() {},
    extend: {
      AI: {
        createModel: () => ({
          generateText: async request => {
            capturedMessages = request.messages
            return {
              choices: [{
                message: {
                  content: JSON.stringify({
                    summary: '两天盐城市区轻松行：从盐城市区站到丹顶鹤湿地约35.1公里，车程约42分钟；丹顶鹤湿地到海盐文化约14.1公里，车程约20分钟；虚构的99公里已剔除。',
                    days: [{
                      date: '第1天',
                      items: [
                        { time: '09:00', type: 'attraction', knowledgeId: 'helan-mountain', reason: '从盐城市区站出发约35.1公里、驾车约42分钟；车程约99公里不实。', duration: '半天' },
                        { time: '12:30', type: 'food', knowledgeId: 'hand-grabbed-lamb', reason: '顺路吃一顿地方风味。', duration: '1小时' },
                        { time: '14:30', type: 'attraction', knowledgeId: 'helan-rock-painting', reason: '与丹顶鹤湿地相距约14.1公里，驾车约20分钟。', duration: '2-3小时' }
                      ]
                    }],
                    tips: ['车程为参考值，出发前在高德地图复核。']
                  })
                }
              }]
            }
          }
        })
      }
    }
  }
}

const cloudAI = require('../utils/cloud-ai')
const tripService = require('../services/trip-service')

async function main() {
  assert.strictEqual(locationContext.SPOTS.length, 4, 'four Amap spots')
  assert.strictEqual(locationContext.LEGS.length, 16, '4 station legs + 12 directed inter-spot legs')
  const inter = locationContext.LEGS.filter(item => item.from !== locationContext.STATION.id)
  assert.strictEqual(inter.length, 12, 'directed matrix among four spots')
  assert(locationContext.leg('helan-mountain', 'helan-rock-painting').distanceKm === 14.1, 'mountain -> rock leg')
  assert(locationContext.leg('lanshan-park', 'xixia-tombs').durationMin === 37, 'lanshan -> xixia leg')
  assert(locationContext.leg('helan-mountain', 'yinchuan-station') === null, 'unqueried reverse-to-station leg stays absent')
  assert(locationContext.isLocationQuestion('从盐城市区站先去丹顶鹤湿地再去海盐文化顺路吗？'), 'location question detected')
  assert(!locationContext.isLocationQuestion('中国海盐博物馆有什么历史故事？'), 'culture question does not inject traffic block')
  assert(locationContext.promptForQuestion('从盐城市区站到中国海盐博物馆多远？').includes('18.9'), 'prompt carries verified station leg')

  const prompt = locationContext.forPrompt()
  assert.strictEqual(prompt.queriedAt, '2026-12-22', 'snapshot date')
  assert.strictEqual(prompt.spots.length, 4, 'prompt spots')
  assert(prompt.interSpotLegs.some(item => item.from === 'helan-mountain' && item.to === 'helan-rock-painting' && item.km === 14.1 && item.min === 20), 'prompt carries inter-spot leg')

  const sanitized = locationContext.sanitizeNarrative('从盐城市区站到中国海盐博物馆约18.9公里，驾车约29分钟；如果编造约99公里或车程17分钟就删掉。预留90分钟休息。')
  assert(sanitized.includes('18.9'), 'verified distance kept')
  assert(sanitized.includes('29'), 'verified duration kept')
  assert(!sanitized.includes('99'), 'fabricated distance removed')
  assert(!sanitized.includes('17'), 'fabricated drive duration removed')
  assert(sanitized.includes('90分钟'), 'non-travel duration kept')

  const constraints = { days: 1, city: '盐城市区', requestedStops: ['helan-mountain', 'helan-rock-painting'], excludedStops: [], interests: { history: false, nature: true, food: false, photo: false }, pace: 'balanced' }
  const result = await cloudAI.generateTripPlan('盐城市区一天，丹顶鹤湿地和海盐文化，两个人', constraints, 'zh-CN', { days: [] })
  assert(capturedMessages && capturedMessages[0].content.includes('高德位置资源快照'), 'planner system prompt carries Amap rules')
  assert(capturedMessages[1].content.includes('"queriedAt":"2026-12-22"') && capturedMessages[1].content.includes('"km":14.1'), 'planner user message carries snapshot legs')
  assert(result.summary.includes('35.1') && result.summary.includes('14.1'), 'verified numbers kept in summary')
  assert(!result.summary.includes('99'), 'fabricated distance removed from summary')
  const mountain = result.days[0].items.find(item => item.knowledgeId === 'helan-mountain')
  assert(mountain.reason.includes('35.1') && !mountain.reason.includes('99'), 'item reason sanitized')

  const local = await tripService.plan('安排一天游览中国海盐博物馆和海盐文化，两个人', { locale: 'zh-CN' })
  assert(local.success && local.plan && local.plan.amapContext, 'local plan annotated with Amap context')
  assert(local.plan.amapContext.legs.some(item => item.from === 'yinchuan-station' && item.to === 'xixia-tombs'), 'origin leg attached')
  assert(local.plan.amapContext.legs.some(item => item.from === 'xixia-tombs' && item.to === 'helan-rock-painting'), 'inter-spot leg attached')
  const rock = local.plan.days.flatMap(day => day.items).find(item => item.id === 'helan-rock-painting')
  assert(rock && rock.amap && rock.amap.fromStation.distanceKm === 38.4, 'item carries Amap metadata')
  assert(rock.amapFromPrevious && rock.amapFromPrevious.from === 'xixia-tombs' && rock.amapFromPrevious.distanceKm === 41.4 && rock.amapFromPrevious.durationMin === 44, 'transition leg attached to item')

  console.log('amap-planning-context-test PASS: 16 Amap legs, prompt injection, short-prompt plan, narrative sanitization, local plan annotation')
}

main().catch(error => { console.error(error.stack || error); process.exitCode = 1 })