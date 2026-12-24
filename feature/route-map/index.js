const i18n = require('../../utils/i18n-runtime')
const mapData = require('../immersive/map-data')

const COPY = {
  'zh-CN': {
    kicker: 'AMAP · SPATIAL RELIEF',
    title: '四站位置关系',
    desc: '用公开地图坐标画出相对方位；点任意一站，可打开系统地图，或复制高德定位链接。',
    dataNote: '里程与车程：内置静态估算，起点盐城站，2026-12-23',
    origin: '出发',
    minUnit: '分钟车程',
    fromStation: '从盐城站出发',
    openNav: '打开地图导航',
    copyAmap: '复制高德定位',
    copied: '高德定位链接已复制',
    guide: '回到实景讲解 →',
    boundary: '位置图为离线示意，不替代实时导航；实际道路与营业状态以高德地图为准。',
    navTitle: '位置与路线'
  },
  'en-US': {
    kicker: 'AMAP · SPATIAL RELIEF',
    title: 'Four Stops, One Map',
    desc: 'Relative bearings are plotted from public map coordinates. Tap a stop to open the map or copy its Amap link.',
    dataNote: 'Built-in static estimate from Yancheng Station, 2026-12-23, not live',
    origin: 'Start',
    minUnit: 'min drive',
    fromStation: 'from Yancheng Railway Station',
    openNav: 'Open map',
    copyAmap: 'Copy Amap link',
    copied: 'Amap link copied',
    guide: 'Back to real-scene guide →',
    boundary: 'This offline diagram is illustrative, not live navigation; follow Amap for road and opening status.',
    navTitle: 'Map & Routes'
  },
  ar: {
    kicker: 'أماب · توزيع المكان',
    title: 'أربع محطات على خريطة',
    desc: 'المواقع النسبية مرسومة من إحداثيات خرائط عامة. اختر محطة لفتح الخريطة أو نسخ رابط أماب.',
    dataNote: 'تقدير ثابت مدمج من محطة يانتشنغ، 2026-12-23، غير مباشر',
    origin: 'البداية',
    minUnit: 'دقيقة بالسيارة',
    fromStation: 'من محطة قطارات يانتشنغ',
    openNav: 'افتح الخريطة',
    copyAmap: 'انسخ رابط أماب',
    copied: 'تم نسخ رابط أماب',
    guide: 'العودة إلى الشرح ←',
    boundary: 'المخطط تقريبي للعرض وليس ملاحة حية؛ اتبع أماب للطرق وساعات العمل.',
    navTitle: 'الخريطة والمسارات'
  }
}

function normalized(locale) {
  return Object.prototype.hasOwnProperty.call(COPY, locale) ? locale : 'zh-CN'
}

Page({
  data: {
    locale: 'zh-CN',
    isRtl: false,
    copy: COPY['zh-CN'],
    points: [],
    spots: [],
    focus: 'helan-mountain',
    statusBarHeight: 20
  },

  onLoad(options) {
    const locale = normalized(i18n.getCurrentLocale ? i18n.getCurrentLocale() : 'zh-CN')
    const requested = options && options.spot
    const focus = mapData.SPOT_MAP[requested] ? requested : 'helan-mountain'
    const sys = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    this.setData({
      locale,
      isRtl: locale === 'ar',
      copy: COPY[locale],
      points: mapData.buildDiagramPoints(),
      spots: mapData.SPOTS,
      focus,
      statusBarHeight: Number(sys.statusBarHeight) || 20
    })
    if (wx.setNavigationBarTitle) {
      wx.setNavigationBarTitle({ title: COPY[locale].navTitle })
    }
  },

  selectSpot(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id
    if (mapData.SPOT_MAP[id]) this.setData({ focus: id })
  },

  openLocation(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id
    const spot = mapData.SPOT_MAP[id] || mapData.SPOT_MAP[this.data.focus]
    if (!spot) return
    wx.openLocation({
      latitude: spot.latitude,
      longitude: spot.longitude,
      name: spot.name,
      address: spot.address,
      scale: 14,
      fail: () => this.copyAmap(e)
    })
  },

  copyAmap(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id
    const spot = mapData.SPOT_MAP[id] || mapData.SPOT_MAP[this.data.focus]
    const uri = mapData.amapMarkerUri(spot)
    if (!uri) return
    wx.setClipboardData({
      data: uri,
      success: () => {
        if (wx.showToast) wx.showToast({ title: this.data.copy.copied, icon: 'none' })
      }
    })
  },

  openGuide(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id
    const spot = mapData.SPOT_MAP[id] || mapData.SPOT_MAP[this.data.focus]
    if (!spot) return
    wx.redirectTo({ url: '/feature/immersive/index?hotspot=' + encodeURIComponent(spot.hotspotId) })
  },

  goBack() {
    if (typeof getCurrentPages === 'function' && getCurrentPages().length > 1) wx.navigateBack()
    else wx.redirectTo({ url: '/feature/immersive/index' })
  }
})

