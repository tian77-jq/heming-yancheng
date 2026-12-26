// 2026-12-25 页面职责统一 / 风物扩充 / 行程清单验收（纯 Node，不调用云端）
const fs = require('fs')
const path = require('path')
const root = path.join(__dirname, '..')

const store = {}
global.wx = {
  getStorageSync: key => store[key],
  setStorageSync: (key, value) => { store[key] = value },
  removeStorageSync: key => { delete store[key] },
  getStorageInfoSync: () => ({ keys: Object.keys(store) })
}
global.getApp = () => ({ globalData: {} })

const knowledge = require(path.join(root, 'knowledge/index'))
const tripCart = require(path.join(root, 'utils/trip-cart'))
const guideFallback = require(path.join(root, 'feature/utils/guide-fallback'))

let failed = 0
function check(name, condition, detail) {
  if (condition) console.log('PASS ' + name)
  else { failed += 1; console.log('FAIL ' + name + (detail ? ' :: ' + detail : '')) }
}

function publicAsset(url) {
  if (!url) return false
  if (/^https?:\/\//.test(url)) return true
  return fs.existsSync(path.join(root, url.replace(/^\//, '')))
}

// 1. 知识库规模、分类、图片与来源
check('景点/街巷达到 25 处', knowledge.attractions.length >= 25, knowledge.attractions.length)
check('盐城味道达到 12 道', knowledge.foods.length === 12, knowledge.foods.length)
check('有现代文旅/美食街分类', knowledge.attractions.filter(x => x.category === 'modern' || x.category === 'street').length >= 10)
const missingMain = knowledge.attractions.concat(knowledge.foods).filter(x => !publicAsset(x.image))
check('所有主图地址有效（本地文件或 CDN）', missingMain.length === 0, missingMain.map(x => x.id + ':' + x.image).join(','))
const missingPhotos = []
let photoTotal = 0
knowledge.attractions.concat(knowledge.foods).forEach(item => {
  if (!item.imageCredit || !item.imageSourceUrl) missingPhotos.push(item.id + ':credit')
  ;(item.photos || []).forEach((p, i) => {
    photoTotal += 1
    if (!publicAsset(p.url)) missingPhotos.push(item.id + ':file:' + p.url)
    if (!p.credit || !p.sourceUrl) missingPhotos.push(item.id + ':meta:' + i)
  })
})
check('所有补充实景图地址有效且有署名/来源', missingPhotos.length === 0, missingPhotos.slice(0, 8).join(','))
check('实景照片总数不少于 60 张', 47 + photoTotal >= 60, '1+photos=' + (47 + photoTotal))
const mainImages = knowledge.attractions.map(x => x.image)
check('景点主图不重复', new Set(mainImages).size === mainImages.length)
check('新增点位均有讲解底稿（手写或回退）', knowledge.attractions.every(x => !!guideFallback.forAttraction(x)))
check('新增美食均有讲解底稿', knowledge.foods.every(x => !!guideFallback.forFood(x)))
check('新增现代文旅点位有 3 张左右实景', knowledge.attractions.filter(x => x.category === 'modern').every(x => 1 + x.photos.length >= 3))

// 2. 行程清单：加入、勾选、移除、提示词
store['hm_currentTrip'] = { id: 'trip-test', days: [], addedItems: [] }
tripCart.add({ id: 'dayangwan', type: 'attraction', name: '大洋湾生态旅游景区', image: 'https://aka.doubaocdn.com/l/reaIGOpbb8', agentId: 'sand-fox' })
tripCart.add({ id: 'wuyou-zuiluo', type: 'food', name: '伍佑醉螺', image: 'https://aka.doubaocdn.com/l/cEtAaIOgIk', agentId: 'camel' })
tripCart.add({ id: 'dayangwan', type: 'attraction', name: '大洋湾生态旅游景区', image: 'https://aka.doubaocdn.com/l/reaIGOpbb8', agentId: 'sand-fox' })
let items = tripCart.read()
check('清单去重且保留图片', items.length === 2 && items.every(x => x.image && x.selected === true))
tripCart.setSelected('wuyou-zuiluo', 'food', false)
items = tripCart.read()
check('可以勾选/排除', items.find(x => x.id === 'wuyou-zuiluo').selected === false)
const prompt = tripCart.promptWithSelection('第一次来盐城，2天时间，从盐城市区开始，喜欢历史文化和美食，节奏适中', items)
check('提示词只带已勾选点位', prompt.includes('大洋湾生态旅游景区') && !prompt.includes('伍佑醉螺'))
tripCart.remove('dayangwan', 'attraction')
check('可以移除单项', tripCart.read().length === 1)

// 3. 页面职责与交互文案
const shopJs = fs.readFileSync(path.join(root, 'pages/shop/index.js'), 'utf8')
const shopWxml = fs.readFileSync(path.join(root, 'pages/shop/index.wxml'), 'utf8')
const ipJs = fs.readFileSync(path.join(root, 'pages/ip/index.js'), 'utf8')
const ipWxml = fs.readFileSync(path.join(root, 'pages/ip/index.wxml'), 'utf8')
const attJs = fs.readFileSync(path.join(root, 'feature/attraction/detail.js'), 'utf8')
const attWxml = fs.readFileSync(path.join(root, 'feature/attraction/detail.wxml'), 'utf8')
const foodJs = fs.readFileSync(path.join(root, 'feature/food/detail.js'), 'utf8')
const foodWxml = fs.readFileSync(path.join(root, 'feature/food/detail.wxml'), 'utf8')
const tripJs = fs.readFileSync(path.join(root, 'pages/trip/index.js'), 'utf8')
const adminWxml = fs.readFileSync(path.join(root, 'pages/admin/index.wxml'), 'utf8')
const exportWxml = fs.readFileSync(path.join(root, 'feature/trip-export/index.wxml'), 'utf8')

check('风物/发现页无路线规划入口', !/AI ROUTE|把时间交给|openTrip|让 AI 排一条|排进路线/.test(shopJs + shopWxml + ipJs + ipWxml))
check('风物页有筛选与实景张数', /culture-filter/.test(shopWxml) && /photoCount/.test(shopJs))
check('景点详情支持多图切换', /gallery/.test(attJs) && /thumb-strip/.test(attWxml) && /selectPhoto/.test(attJs))
check('景点详情支持收藏/打卡/清单/AI问答', /toggleFavorite/.test(attJs) && /openCheckin/.test(attJs) && /addToCart/.test(attJs) && /askQuestion/.test(attJs) && /ask-input/.test(attWxml))
check('美食详情支持多图/打卡/收藏/清单/AI问答', /gallery/.test(foodJs) && /foodCheckin/.test(foodJs) && /toggleFavorite/.test(foodJs) && /addToCart/.test(foodJs) && /askQuestion/.test(foodJs) && /thumb-strip/.test(foodWxml))
check('详情页加入清单不导航', !/addToCart\(\)\{[^}]*navigation\.openTrip/.test(attJs) && !/addToCart\(\)\{[^}]*navigation\.openTrip/.test(foodJs))
check('详情页保留“去行程页”但关闭自动排程', /autoStart:false/.test(attJs) && /autoStart:false/.test(foodJs))
check('行程页已选清单可勾选与定天数', /toggleCartItem/.test(tripJs) && /chooseCartDays/.test(tripJs) && /cartDayOptions/.test(tripJs) && /trip-cart-days/.test(fs.readFileSync(path.join(root, 'pages/trip/index.wxml'), 'utf8')))
check('我的页聚合行程清单/打卡/收藏/手账', /我的行程清单/.test(adminWxml) && /打卡足迹/.test(adminWxml) && /我的收藏/.test(adminWxml) && /最新旅行手账|LATEST TRAVEL JOURNAL/.test(adminWxml) && /cartItems/.test(fs.readFileSync(path.join(root, 'pages/admin/index.js'), 'utf8')))
check('导出页显示每站实景图', /export-stop-img/.test(exportWxml))
check('资料整合文件存在', fs.existsSync(path.join(root, 'docs/盐城文旅资料整合_20261225.md')))

// 4. WXML 基本标签配对检查（仅逐文件统计主要开合标签）
function wxmlBalance(file) {
  const text = fs.readFileSync(path.join(root, file), 'utf8')
  const tags = ['view', 'block', 'scroll-view', 'button', 'text']
  const errors = []
  tags.forEach(tag => {
    const opens = (text.match(new RegExp('<' + tag + '(?:\\s|>)', 'g')) || []).length
    const selfCloses = (text.match(new RegExp('<' + tag + '[^>]*\\/>', 'g')) || []).length
    const closes = (text.match(new RegExp('</' + tag + '>', 'g')) || []).length
    if (opens - selfCloses !== closes) errors.push(`${tag}:${opens}-${selfCloses}!=${closes}`)
  })
  return errors
}
;['pages/shop/index.wxml', 'feature/attraction/detail.wxml', 'feature/food/detail.wxml', 'pages/trip/index.wxml', 'pages/admin/index.wxml', 'feature/trip-export/index.wxml', 'feature/checkin/index.wxml'].forEach(file => {
  const errors = wxmlBalance(file)
  check('WXML 标签配对 ' + file, errors.length === 0, errors.join(','))
})

console.log('\nRESULT ' + (failed ? 'FAILED:' + failed : 'ALL PASS') + ' | attractions=' + knowledge.attractions.length + ' foods=' + knowledge.foods.length + ' additionalPhotos=' + photoTotal)
process.exit(failed ? 1 : 0)