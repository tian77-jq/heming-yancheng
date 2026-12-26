// 为 2026-12-25 新增点位/美食生成可用的讲解底稿；已有手写讲解仍优先使用 checkin.getGuide。
const checkin = require('../../knowledge/checkin')
const knowledge = require('../../knowledge/index')

function labelOf(item) {
  return (item && item.name && (item.name['zh-CN'] || item.name)) || ''
}

function fromAttraction(item) {
  const name = labelOf(item)
  const shortName = name.replace(/（.*?）/g, '').replace(/·.*/, '')
  const tags = (item.tags || []).slice(0, 3)
  const spots = []
  if (item.intro) spots.push({ name: '这里是什么', look: item.intro, story: item.source || '', photoTip: '把标志性建筑、入口或水岸放在画面中间，光线充足时更好看。' })
  if (tags.length) spots.push({ name: '现场找这些线索', look: tags.join(' · '), story: '结合现场导览牌和景区当天提示来确认。', photoTip: '拍摄时带上景区标牌或特色建筑，方便识别与回忆。' })
  return {
    id: item.id,
    name,
    shortName,
    aliases: [shortName],
    image: item.image,
    imageCredit: item.imageCredit || '实景图',
    badge: (item.tags && item.tags[0]) || '盐城风物',
    hook: item.intro || `这里是${name}。`,
    identifying: tags,
    spots,
    askSuggestions: [
      `这里最值得先看的是什么？`,
      `${shortName}适合安排多久？`,
      `带老人孩子来怎么走更轻松？`
    ],
    practical: item.tips || '开放、门票与演出以景区官方当日公告为准。',
    sources: [item.source || '盐城公开资料']
  }
}

function fromFood(item) {
  const name = labelOf(item)
  return {
    id: item.id,
    name,
    shortName: name,
    aliases: [name],
    image: item.image,
    imageCredit: item.imageCredit || '实景图',
    badge: '盐城在地味道',
    hook: item.intro || `${name}是盐城餐桌上的地方味道。`,
    identifying: (item.tags || [item.taste]).filter(Boolean),
    spots: [
      { name: '风味与吃法', look: `${item.taste || '地方风味'}；${item.suitableFor || '适合顺路尝鲜'}。`, story: item.culture || item.intro || '', photoTip: '拍食物时从 45 度角靠近，让热气、汤汁或主食纹理成为画面重点。' },
      { name: '在哪里吃', look: '优先找本地老店或美食街现做档口，点小份多尝几样。', story: '盐城味道多藏在街巷和早市里，顺路吃比专程打卡更自在。', photoTip: '把店面招牌和食物一起拍，更容易记住是哪一家。' }
    ],
    askSuggestions: [
      `这道${name}是什么味道？`,
      `第一次吃${name}怎么点不踩雷？`,
      `附近还有哪些盐城味道可以一起尝？`
    ],
    practical: '口味偏好与商家营业时间以现场为准；海鲜/水产类请确认新鲜度与个人过敏情况。',
    sources: [item.source || '盐城公开美食资料']
  }
}

function forAttraction(item) {
  if (!item) return null
  return checkin.getGuide(item.id) || fromAttraction(item)
}

function forFood(item) {
  if (!item) return null
  return fromFood(item)
}

function forId(id) {
  const attraction = knowledge.getAttraction(id)
  if (attraction) return forAttraction(attraction)
  const food = knowledge.getFood(id)
  if (food) return forFood(food)
  return null
}

module.exports = { fromAttraction, fromFood, forAttraction, forFood, forId }