// 实景/位置关系页的高德位置数据视图：数据源与规划链路共用 utils/amap-location-context.js。
const base = require('../../utils/amap-location-context')
const ADDR = {
  'helan-mountain': '江苏省盐城市射阳县丹顶鹤湿地',
  'helan-rock-painting': '江苏省盐城市亭湖区盐镇水街',
  'xixia-tombs': '江苏省盐城市亭湖区中国海盐博物馆',
  'lanshan-park': '江苏省盐城市亭湖区盐镇水街'
}
const KEYWORD = { 'helan-mountain': '丹顶鹤湿地', 'helan-rock-painting': '盐镇水街', 'xixia-tombs': '中国海盐博物馆', 'lanshan-park': '盐镇水街' }
const SPOTS = base.SPOTS.map(item => Object.assign({}, item, { address: ADDR[item.id], amapKeyword: KEYWORD[item.id] }))
const SPOT_MAP = SPOTS.reduce((acc, item) => { acc[item.id] = item; return acc }, {})
const STATION = base.STATION

function amapMarkerUri(spot) {
  if (!spot) return ''
  return 'https://uri.amap.com/marker?position=' + spot.longitude + ',' + spot.latitude +
    '&name=' + encodeURIComponent(spot.name) + '&src=heming-yancheng&coordinate=gaode&callnative=1'
}

function buildDiagramPoints() {
  const lons = SPOTS.concat([STATION]).map(item => item.longitude)
  const lats = SPOTS.concat([STATION]).map(item => item.latitude)
  const minLon = Math.min.apply(null, lons) - 0.018
  const maxLon = Math.max.apply(null, lons) + 0.018
  const minLat = Math.min.apply(null, lats) - 0.018
  const maxLat = Math.max.apply(null, lats) + 0.018
  const project = item => {
    const x = 12 + ((item.longitude - minLon) / (maxLon - minLon)) * 76
    const y = 90 - ((item.latitude - minLat) / (maxLat - minLat)) * 76
    return Object.assign({}, item, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })
  }
  return SPOTS.concat([STATION]).map(project)
}

module.exports = { STATION, SPOTS, SPOT_MAP, amapMarkerUri, buildDiagramPoints, ROUTE_QUERY_DATE: base.ROUTE_QUERY_DATE }