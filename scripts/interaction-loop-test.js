const assert = require('assert')
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const storage = new Map()
global.wx = {
  getStorageSync: key => storage.get(key),
  setStorageSync: (key, value) => storage.set(key, value),
  removeStorageSync: key => storage.delete(key),
  showToast() {}
}
global.getApp = () => ({ globalData: {} })

const tripCart = require('../utils/trip-cart')
const tripAgent = require('../utils/trip-agent')
const { hotspotsFor } = require('../feature/immersive/copy')

// 1. Cross-page cart: add from 3D scenes, dedupe, remove, clear, and never
// destroy an existing generated itinerary when the cart changes.
const existingPlan = { id: 'plan-1', days: [{ date: '第1天', items: [{ id: 'xixia-tombs' }] }], summary: '已有行程' }
tripCart.write([])
// write([]) must keep the existing days when currentTrip already holds a plan.
const runtimeState = require('../utils/runtime-state')
runtimeState.set('currentTrip', Object.assign({}, existingPlan, { addedItems: [] }))
const hotspots = hotspotsFor('zh-CN')
assert.strictEqual(hotspots.length, 4, 'four scene hotspots')
hotspots.forEach(hotspot => {
  const result = tripCart.toggle(Object.assign({}, hotspot.addItem, { source: 'immersive-vr' }))
  assert(result.added === true, 'first tap adds: ' + hotspot.id)
})
assert.strictEqual(tripCart.read().length, 4, 'four selected places stored')
assert.strictEqual(tripCart.toggle(Object.assign({}, hotspots[0].addItem)).added, false)
assert.strictEqual(tripCart.read().length, 3, 'second tap removes the same place')
assert.deepStrictEqual(tripCart.names(tripCart.read()), ['海盐文化', '中国海盐博物馆', '盐城八大碗'], 'cart names keep insertion order')
const afterEdit = runtimeState.get('currentTrip', null)
assert.strictEqual(afterEdit.days.length, 1, 'cart edits keep the existing itinerary')
assert.strictEqual(afterEdit.days[0].items[0].id, 'xixia-tombs', 'cart edits keep itinerary items')

// 2. Trip planning prompt: selected places are injected and actually planned
// by the same local planner used as cloud fallback.
const selected = tripCart.read()
assert.strictEqual(tripCart.looksLikePlanning('中国海盐博物馆有什么历史故事？'), false, 'knowledge questions never receive the planning suffix')
assert.strictEqual(tripCart.looksLikePlanning('第一次来盐城，两天时间，从盐城市区出发'), true, 'planning requests receive the planning suffix')
assert.strictEqual(tripCart.looksLikePlanning('帮我规划盐城旅行'), true, 'explicit planning verb is recognised')
const { responseModeRouter } = require('../utils/response-mode-router')
assert.notStrictEqual(responseModeRouter('中国海盐博物馆有什么历史故事？', false).intent.slice(0, 12), 'TRIP_PLANNING', 'ordinary question stays a Q&A intent')
const base = '第一次来盐城，两天时间，从盐城市区出发，喜欢历史文化和美食'
const composed = tripCart.promptWithSelection(base, selected, 'zh-CN')
assert(composed.includes('已选点位：海盐文化、中国海盐博物馆、盐城八大碗'), 'planning prompt carries selected places')
const constraints = tripAgent.parseConstraints(composed, 'zh-CN')
assert(constraints.requestedStops.includes('helan-rock-painting') && constraints.requestedStops.includes('xixia-tombs'), 'selected attractions become requested stops')
assert(constraints.requestedFoods.includes('hand-grabbed-lamb'), 'selected food becomes requested food')
const plan = tripAgent.planTrip(composed, { locale: 'zh-CN' })
const plannedIds = plan.days.flatMap(day => day.items.map(item => item.id))
assert(plannedIds.includes('helan-rock-painting'), 'selected rock painting enters the itinerary')
assert(plannedIds.includes('xixia-tombs'), 'selected Yancheng tomb enters the itinerary')
assert(plannedIds.includes('hand-grabbed-lamb'), 'selected food enters the itinerary')

// 3. Empty prompt / empty cart stay clean, and English/Arabic keep their base.
assert.strictEqual(tripCart.promptWithSelection('hello', [], 'en-US'), 'hello', 'empty cart leaves prompt unchanged')
assert(tripCart.defaultPrompt(selected, 'en-US').includes('Yancheng'), 'English default prompt')
assert(tripCart.defaultPrompt(selected, 'ar').includes('نينغشيا'), 'Arabic default prompt')

// 4. Removing the last item clears the cart but still keeps the itinerary.
tripCart.clear()
assert.strictEqual(tripCart.read().length, 0, 'clear empties selected places')
assert.strictEqual(runtimeState.get('currentTrip', null).days.length, 1, 'clear keeps the existing itinerary')
tripCart.remove('missing', 'food')
assert.strictEqual(tripCart.read().length, 0, 'removing an absent item is a no-op')

// 5. Page wiring closes the loop on both sides: scene -> cart -> trip -> plan -> memory.
const tripJs = fs.readFileSync(path.join(ROOT, 'pages/trip/index.js'), 'utf8')
const tripWxml = fs.readFileSync(path.join(ROOT, 'pages/trip/index.wxml'), 'utf8')
const tripWxss = fs.readFileSync(path.join(ROOT, 'pages/trip/index.wxss'), 'utf8')
const immersiveJs = fs.readFileSync(path.join(ROOT, 'feature/immersive/index.js'), 'utf8')
const immersiveWxml = fs.readFileSync(path.join(ROOT, 'feature/immersive/index.wxml'), 'utf8')
const ipJs = fs.readFileSync(path.join(ROOT, 'pages/ip/index.js'), 'utf8')
const appJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8'))
const featurePages = (appJson.subPackages || []).find(item => item.root === 'feature').pages

assert(tripJs.includes('tripCart.promptWithSelection') && tripJs.includes('!this.data.plan'), 'fresh plan injects selected places exactly when no plan exists')
assert(tripJs.includes('removeAddedItem') && tripJs.includes('clearAddedItems') && tripJs.includes('planSelected'), 'trip page exposes remove, clear and plan-selected actions')
assert(tripWxml.includes('trip-cart-card') && tripWxml.includes('bindtap="planSelected"') && tripWxml.includes('catchtap="removeAddedItem"'), 'trip page renders the editable cart')
assert(tripWxss.includes('.trip-cart-card') && tripWxss.includes('.trip-cart-x'), 'trip cart has visible styles')
assert(tripJs.includes('openMemoryStar') && tripWxml.includes('workspace.createState.saved') && tripWxml.includes('openMemoryStar'), 'saved memory links to the star atlas')
assert(immersiveJs.includes('tripCart.toggle') && immersiveJs.includes('planWithSelection') && immersiveJs.includes('clearSelection'), 'VR page toggles, clears and plans from the cart')
assert(immersiveWxml.includes('selection-bar') && immersiveWxml.includes('ui.planSelection'), 'VR page renders the persistent selection bar')
assert(!ipJs.includes('tripCart') && !ipJs.includes('openTrip') && ipJs.includes('visionAgent.recognize'), 'discovery page stays a pure photo-recognition page with no route planning')
assert(featurePages.includes('host-demo/index') && featurePages.includes('host-return/index'), 'host demo stays registered in subpackage')
assert(!appJson.pages.some(page => page.includes('host-')), 'host demo pages stay out of main package budget')

// 6. Three-language copy parity for the new interaction labels.
for (const locale of ['zh-CN', 'en-US', 'ar']) {
  const ui = hotspotsFor(locale)
  assert(ui.length === 4, locale + ' hotspots loaded')
}
const zh = require('../locales/zh-CN'), en = require('../locales/en-US'), ar = require('../locales/ar')
for (const key of ['selectedTitle', 'selectedHint', 'selectedPlan', 'selectedClear', 'selectedRemoved', 'openMemory']) {
  assert(zh.tripUi[key] && en.tripUi[key] && ar.tripUi[key], 'tripUi locale key: ' + key)
}

// 7. Runtime simulation: page methods really toggle, remove, clear and reset
// the prior plan before asking the planner to run again.
let pageConfig = null
global.Page = config => { pageConfig = config }
const { uiFor } = require('../feature/immersive/copy')
require('../feature/immersive/index.js')
const vrPage = Object.assign({}, pageConfig, { data: JSON.parse(JSON.stringify(pageConfig.data)) })
vrPage.setData = function (patch, cb) { this.data = Object.assign({}, this.data, patch); if (cb) cb() }
vrPage._ui = uiFor('zh-CN')
vrPage._locale = 'zh-CN'
vrPage._hotspots = hotspots.map(item => Object.assign({}, item))
vrPage._destroyed = false
tripCart.clear()
vrPage.setData({ activeHotspot: vrPage._hotspots[0] })
vrPage.addToTrip()
assert.strictEqual(vrPage.data.addedCount, 1, 'VR page updates selected count')
assert.strictEqual(vrPage.data.addedIds[vrPage._hotspots[0].id], true, 'VR page marks selected hotspot')
vrPage.addToTrip()
assert.strictEqual(vrPage.data.addedCount, 0, 'VR page toggles the same hotspot off')
vrPage.setData({ activeHotspot: vrPage._hotspots[1] })
vrPage.addToTrip()
vrPage.clearSelection()
assert.strictEqual(vrPage.data.addedCount, 0, 'VR page clears the selection bar')

pageConfig = null
global.Page = config => { pageConfig = config }
require('../pages/trip/index.js')
const tripPage = Object.assign({}, pageConfig, { data: JSON.parse(JSON.stringify(pageConfig.data)) })
tripPage.setData = function (patch, cb) { this.data = Object.assign({}, this.data, patch); if (cb) cb() }
tripPage.setData({ locale: 'zh-CN', localeText: { selectedRemoved: '已从清单移除', selectedClear: '已清空' } })
tripCart.add({ id: 'helan-rock-painting', type: 'attraction', name: '海盐文化', source: 'immersive-vr' })
tripPage.setData({ addedItems: tripCart.read() })
tripPage.removeAddedItem({ currentTarget: { dataset: { id: 'helan-rock-painting', type: 'attraction' } } })
assert.strictEqual(tripPage.data.addedItems.length, 0, 'trip page removes an item and refreshes')
tripCart.add({ id: 'xixia-tombs', type: 'attraction', name: '中国海盐博物馆' })
tripCart.add({ id: 'food-盐城八大碗', type: 'food', name: '盐城八大碗' })
tripPage.setData({ addedItems: tripCart.read(), plan: { days: [1] }, hasPlan: true })
let called = null
tripPage.generate = function () { called = { prompt: this.data.prompt, mode: this.data.mode, plan: this.data.plan, hasPlan: this.data.hasPlan } }
tripPage.planSelected()
assert(called && called.mode === 'plan' && called.plan === null && called.hasPlan === false, 'planSelected resets old plan before fresh planning')
assert(called.prompt.includes('盐城市区') && !called.prompt.includes('中国海盐博物馆'), 'planSelected leaves selected names to the injector')
tripPage.clearAddedItems()
assert.strictEqual(tripPage.data.addedItems.length, 0, 'trip page clears the cart and refreshes')

console.log('interaction-loop-test PASS: 3D/VR cart -> editable trip list -> injected planning prompt -> itinerary -> saved memory link')