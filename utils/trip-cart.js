// Cross-page trip wishlist: detail pages only collect places here.
// The trip workspace reads, lets the visitor choose, then injects selected names into the AI prompt.
const runtime = require('./runtime-state')

function normalize(items) {
  const seen = {}
  return (Array.isArray(items) ? items : [])
    .filter(item => item && item.id && item.type)
    .filter(item => {
      const key = item.type + '|' + item.id
      if (seen[key]) return false
      seen[key] = true
      return true
    })
    .map(item => ({
      id: String(item.id),
      type: String(item.type),
      name: String(item.name || item.id),
      source: String(item.source || ''),
      image: String(item.image || ''),
      agentId: String(item.agentId || ''),
      selected: item.selected !== false
    }))
}

function read() {
  const trip = runtime.get('currentTrip', null)
  return normalize(trip && trip.addedItems)
}

function write(items) {
  const list = normalize(items)
  const trip = runtime.get('currentTrip', null) || { id: 'trip-runtime', days: [], addedItems: [] }
  const next = Object.assign({}, trip, { addedItems: list })
  runtime.set('currentTrip', next)
  return list
}

function same(entry, item) {
  return entry.id === String(item.id) && entry.type === String(item.type)
}

function has(item, list) {
  return (list || read()).some(entry => same(entry, item))
}

function add(item) {
  const list = read()
  if (!has(item, list)) {
    list.push({
      id: String(item.id),
      type: String(item.type),
      name: String(item.name || item.id),
      source: String(item.source || ''),
      image: String(item.image || ''),
      agentId: String(item.agentId || ''),
      selected: true
    })
  }
  return write(list)
}

function toggle(item) {
  const list = read()
  const exists = has(item, list)
  const items = exists ? write(list.filter(entry => !same(entry, item))) : add(item)
  return { added: !exists, items }
}

function setSelected(id, type, selected) {
  return write(read().map(entry => {
    if (entry.id === String(id) && entry.type === String(type)) entry.selected = selected !== false
    return entry
  }))
}

function selectedItems(list) {
  return normalize(list || read()).filter(item => item.selected !== false)
}

function remove(id, type) {
  return write(read().filter(entry => !(entry.id === String(id) && entry.type === String(type))))
}

function clear() {
  return write([])
}

function names(items) {
  return selectedItems(items).map(item => item.name).filter(Boolean)
}

function defaultPrompt(items, locale) {
  if (locale === 'en-US') return 'First visit to Yancheng, two days starting from Yancheng, history and food'
  if (locale === 'ar') return 'أول زيارة إلى يانتشنغ، يومان انطلاقاً من وسط المدينة، تاريخ وطعام'
  const picked = names(items)
  return picked.length
    ? '第一次来盐城，两天时间，从盐城市区开始，喜欢历史文化和美食'
    : '第一次来盐城，两天时间，从盐城市区开始，喜欢历史文化和美食'
}

function looksLikePlanning(text) {
  const value = String(text || '').trim()
  if (!value) return false
  return /(?:\d+|[一二两三四五六七八九十半])\s*(?:天|日)|周末|一周|规划|安排|行程|路线|怎么玩|去哪玩|去哪|旅游|旅行|想去/.test(value)
}

function promptWithSelection(prompt, items, locale) {
  const base = String(prompt || '').trim()
  const list = names(items)
  if (!list.length) return base
  if (locale === 'en-US') return `${base}${base ? ' ' : ''}Selected places: ${list.join(', ')}. Please prioritise these selected places in the itinerary.`
  if (locale === 'ar') return `${base}${base ? ' ' : ''}الأماكن المختارة: ${list.join('، ')}. يرجى إدراج هذه الأماكن ضمن الرحلة.`
  return `${base}${base ? '；' : ''}已选点位（必须全部纳入行程，美食安排进午餐、晚餐或小吃时段）：${list.join('、')}。`
}

module.exports = { normalize, read, write, has, add, toggle, setSelected, selectedItems, remove, clear, names, defaultPrompt, looksLikePlanning, promptWithSelection }