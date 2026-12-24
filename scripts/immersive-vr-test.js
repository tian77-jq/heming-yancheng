const assert = require('assert')
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const { hotspotsFor, scenesFor, SCENES } = require('../feature/immersive/copy')
const { FRAGMENT_SHADER } = require('../feature/immersive/panorama-engine')
const mapData = require('../feature/immersive/map-data')
const { answerFor } = require('../knowledge/cultural-facts')
const { attractions, foods } = require('../knowledge')

function findFact(prompt) {
  return answerFor(prompt)
}

const appJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8'))
const featurePages = (appJson.subPackages || []).find(item => item.root === 'feature').pages
assert(featurePages.includes('immersive/index'), 'feature/immersive/index registered')
assert(featurePages.includes('route-map/index'), 'feature/route-map/index registered')

// 1. Real photographs exist, are local, unique, and below the 200 KB media gate.
const sceneIds = new Set()
scenesFor('zh-CN').forEach(scene => {
  assert(!sceneIds.has(scene.id), 'scene id unique: ' + scene.id)
  sceneIds.add(scene.id)
  assert(/^\/feature\/immersive\/scene-[a-z-]+\.jpg$/.test(scene.src), 'local real scene path: ' + scene.src)
  const file = path.join(ROOT, scene.src.replace(/^\//, ''))
  assert(fs.existsSync(file), 'scene file exists: ' + scene.src)
  const bytes = fs.statSync(file).size
  assert(bytes > 30000 && bytes < 200 * 1024, 'scene media size gate: ' + scene.src + ' = ' + bytes)
  assert(scene.lonSpan > scene.latSpan, 'real scene angular span matches wide/landscape ratio')
  assert(scene.photoCredit && scene.photoCredit.length > 6, 'scene has real photo credit')
})
assert(!fs.existsSync(path.join(ROOT, 'feature/immersive/helan-360.jpg')), 'old generated panorama removed')

// 2. Four scene cards, each mapped to one hotspot and a unique real scene.
const hotspots = hotspotsFor('zh-CN')
assert.strictEqual(hotspots.length, 4, 'four scene hotspots')
assert.strictEqual(new Set(hotspots.map(h => h.sceneId)).size, 4, 'four unique scene hotspots')
hotspots.forEach(hotspot => {
  assert(sceneIds.has(hotspot.sceneId), 'hotspot scene exists: ' + hotspot.id)
  assert(hotspot.scene && hotspot.scene.src && hotspot.scene.photoCredit, 'hotspot carries scene photo and credit')
  const fact = findFact(hotspot.prompt)
  assert(fact, 'prompt hits curated CULTURAL_FACT: ' + hotspot.prompt)
  assert.strictEqual(fact.quality_gate, 'CULTURAL_FACT', 'curated fact gate: ' + hotspot.prompt)
  assert(Array.isArray(fact.sources) && fact.sources.length >= 2, 'fact sources >= 2: ' + hotspot.prompt)
  const item = hotspot.addItem
  if (item.type === 'attraction') {
    const attraction = attractions.find(entry => entry.id === item.id)
    assert(attraction, 'addItem attraction exists: ' + item.id)
    assert.strictEqual(attraction.name['zh-CN'], item.name, 'attraction name matches knowledge: ' + item.id)
  } else if (item.type === 'food') {
    assert(foods && foods.length, 'food knowledge loaded')
    assert.strictEqual(item.name, '盐城八大碗', 'food display name')
  } else {
    assert.fail('unexpected addItem type: ' + item.type)
  }
})

// 3. Three-language parity for the four real-scene hotspots.
for (const locale of ['zh-CN', 'en-US', 'ar']) {
  const list = hotspotsFor(locale)
  assert.strictEqual(list.length, 4, locale + ' has four hotspots')
  list.forEach(item => {
    assert(item.title && item.kicker && item.copy && item.questionLabel, locale + ' copy complete: ' + item.id)
    assert(item.scene.photoCredit === hotspots.find(h => h.id === item.id).scene.photoCredit, locale + ' preserves photo credit: ' + item.id)
  })
}

// 4. Shader is range-limited spherical parallax instead of a fake 360 wrap seam.
assert(FRAGMENT_SHADER.includes('uLonSpan') && FRAGMENT_SHADER.includes('uLatSpan'), 'shader supports bounded angular spans')
assert(!FRAGMENT_SHADER.includes('fract('), 'shader no longer wraps a fake 360 seam')
assert(FRAGMENT_SHADER.includes('clamp(uv'), 'shader clamps texture edge')

// 5. Amap route data / coordinates / deep links are real, positive, and within Yancheng demo bounds.
assert.strictEqual(mapData.SPOTS.length, 4, 'four Amap POI spots')
const allSpots = mapData.SPOTS.concat([mapData.STATION])
allSpots.forEach(spot => {
  assert(spot.latitude > 38.3 && spot.latitude < 38.9, 'latitude in Yancheng area: ' + spot.id)
  assert(spot.longitude > 105.8 && spot.longitude < 106.4, 'longitude in Yancheng area: ' + spot.id)
})
mapData.SPOTS.forEach(spot => {
  assert(spot.distanceKm > 0 && spot.durationMin > 0, 'positive Amap route metrics: ' + spot.id)
  const uri = mapData.amapMarkerUri(spot)
  assert(uri.includes('https://uri.amap.com/marker?position='), 'Amap marker URI: ' + spot.id)
  assert(uri.includes(encodeURIComponent(spot.name)), 'Amap URI carries POI name: ' + spot.id)
  const hotspot = hotspots.find(h => h.mapKey === spot.id)
  assert(hotspot, 'hotspot linked to Amap spot: ' + spot.id)
})
const diagram = mapData.buildDiagramPoints()
assert.strictEqual(diagram.length, 5, 'diagram has four spots plus Yancheng Station')
diagram.forEach(point => {
  assert(point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100, 'diagram point in viewport: ' + point.id)
})

// 6. Page implementation closes the loop: real scene switch -> guide / add trip / plan -> map navigation.
const indexJs = fs.readFileSync(path.join(ROOT, 'feature/immersive/index.js'), 'utf8')
const indexWxml = fs.readFileSync(path.join(ROOT, 'feature/immersive/index.wxml'), 'utf8')
const indexWxss = fs.readFileSync(path.join(ROOT, 'feature/immersive/index.wxss'), 'utf8')
assert(indexJs.includes('switchSceneForHotspot'), 'scene switching on hotspot selection')
assert(indexJs.includes('loadSceneTexture') && indexJs.includes('preloadScenes'), 'multi-scene texture loading and preload')
assert(indexJs.includes("openTrip({ mode: 'guide'"), 'ask guide opens trip Q&A')
assert(indexJs.includes('tripCart.toggle'), 'add to trip toggles shared trip cart')
assert(indexJs.includes('planWithSelection') && indexJs.includes('clearSelection'), 'selection bar can plan from or clear the cart')
assert(indexWxml.includes('selection-bar') && indexWxml.includes('addedCount'), 'selection bar renders selected count and actions')
assert(indexJs.includes("mode: 'plan'"), 'plan from hotspot opens trip planning')
assert(indexJs.includes('wx.openLocation'), 'high-level map navigation button')
assert(indexJs.includes('wx.setClipboardData') && indexJs.includes('amapMarkerUri'), 'Amap link copy fallback')
assert(indexWxml.includes('ui.geoTitle') && indexWxml.includes('mapInfo.name'), 'detail renders Amap location card')
assert(indexWxml.includes('activeScene.src'), 'fallback image follows active real scene')
assert(indexWxss.includes('.geo-card') && indexWxss.includes('.chip-thumb'), 'real-scene thumbnail and map styles exist')

const routeJs = fs.readFileSync(path.join(ROOT, 'feature/route-map/index.js'), 'utf8')
const routeWxml = fs.readFileSync(path.join(ROOT, 'feature/route-map/index.wxml'), 'utf8')
assert(routeJs.includes('buildDiagramPoints'), 'route-map uses coordinate projection')
assert(routeJs.includes('wx.openLocation') && routeJs.includes('amapMarkerUri'), 'route-map has navigation + Amap link')
assert(routeJs.includes('/feature/immersive/index?hotspot='), 'route-map links back to real-scene guide')
assert(routeWxml.includes('copy.dataNote') && routeWxml.includes('points'), 'route-map displays source note and points')

console.log('immersive-vr-test PASS: 4 real photo scenes, bounded WebGL parallax, 4 verified cultural prompts, Amap coordinates/routes and closed-loop actions')