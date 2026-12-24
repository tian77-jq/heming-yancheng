const i18n = require('../../utils/i18n-runtime')
const navigation = require('../../utils/navigation')
const { createPanoramaRenderer } = require('./panorama-engine')
const { clamp } = require('./panorama-view')
const { hotspotsFor, scenesFor, sceneById, uiFor } = require('./copy')
const mapData = require('./map-data')
const tripCart = require('../../utils/trip-cart')

const START_PROMPT = '第一次来盐城，两天时间，从盐城市区开始，想体验丹顶鹤湿地、中国海盐博物馆和盐城美食'
const DEFAULT_SCENE_ID = 'helan-sunset'

function distance(a, b) {
  const dx = a.clientX - b.clientX
  const dy = a.clientY - b.clientY
  return Math.sqrt(dx * dx + dy * dy)
}

Page({
  data: {
    locale: 'zh-CN',
    isRtl: false,
    ui: uiFor('zh-CN'),
    hotspots: [],
    activeHotspot: null,
    activeScene: { id: DEFAULT_SCENE_ID, src: sceneById(DEFAULT_SCENE_ID).src, photoCredit: sceneById(DEFAULT_SCENE_ID).photoCredit },
    mapInfo: null,
    addedIds: {},
    addedCount: 0,
    fallbackMode: false,
    webglReady: false,
    textureLoading: false,
    autoStatus: 'auto',
    heading: 0,
    fallbackX: -18,
    statusBarHeight: 20,
    rightInset: 16,
    scrollTarget: ''
  },

  onLoad(options) {
    const locale = i18n.getCurrentLocale ? i18n.getCurrentLocale() : 'zh-CN'
    this._locale = locale
    this._ui = uiFor(locale)
    this._scenes = scenesFor(locale)
    this._hotspots = hotspotsFor(locale).map(item => Object.assign({}, item, {
      src: item.scene.src,
      photoCredit: item.scene.photoCredit
    }))
    this._sceneImages = {}
    this._canvas = null
    this._renderer = null
    this._textureReady = false
    this._autoRotate = true
    this._dragging = false
    this._target = null
    this._destroyed = false
    this._lastHotspotSync = 0
    this._sceneClock = 0
    this._loop = this._loop.bind(this)

    const initial = options && options.hotspot
      ? this._hotspots.find(item => item.id === options.hotspot || item.sceneId === options.hotspot)
      : null
    const initialScene = initial ? sceneById(initial.sceneId) : sceneById(DEFAULT_SCENE_ID)
    this._sceneId = initialScene.id
    this._scene = initialScene
    this._yaw = initial ? (initial.yaw || 0) : 0
    this._pitch = initial ? (initial.pitch || 0) : 0
    this._fov = initialScene.defaultFov
    this._autoRotate = !initial
    this._target = null

    const sys = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    this._width = Number(sys.windowWidth) || 375
    this._height = Number(sys.windowHeight) || 667
    let rightInset = 16
    if (typeof wx.getMenuButtonBoundingClientRect === 'function') {
      const menu = wx.getMenuButtonBoundingClientRect()
      if (menu && menu.left) rightInset = Math.max(16, Math.ceil(this._width - menu.left + 6))
    }
    const initialMap = initial ? mapData.SPOT_MAP[initial.mapKey] : null
    const cart = this.cartState()
    this.setData({
      locale,
      isRtl: locale === 'ar',
      ui: this._ui,
      hotspots: this._hotspots.map(item => ({
        id: item.id,
        short: item.short,
        title: item.title,
        kicker: item.kicker,
        src: item.src
      })),
      activeHotspot: initial || null,
      activeScene: this.buildActiveScene(initialScene),
      mapInfo: initialMap || null,
      addedIds: cart.ids,
      addedCount: cart.count,
      autoStatus: initial ? 'manual' : 'auto',
      statusBarHeight: Number(sys.statusBarHeight) || 20,
      rightInset
    })
  },

  onReady() {
    this._setupTimer = setTimeout(() => this.initRenderer(), 60)
  },

  onShow() {
    this._pageVisible = true
    if (this._renderer && this._textureReady && !this._destroyed) this.startLoop()
    if (this._hotspots && this._hotspots.length) this.syncAddedState()
  },

  onHide() {
    this._pageVisible = false
    this.stopLoop()
  },

  onResize() {
    clearTimeout(this._resizeTimer)
    this._resizeTimer = setTimeout(() => {
      if (this._destroyed || !this._renderer) return
      const query = wx.createSelectorQuery().in(this)
      query.select('#vrCanvas').fields({ node: false, size: true }).exec(res => {
        const info = res && res[0]
        if (!info || !info.width || !info.height) return
        this._width = info.width
        this._height = info.height
        const dpr = this._dpr || 1
        try {
          this._renderer.resize(this._width * dpr, this._height * dpr)
        } catch (error) {
          this.enterFallback('RESIZE_FAIL')
        }
      })
    }, 120)
  },

  onUnload() {
    this._destroyed = true
    clearTimeout(this._setupTimer)
    clearTimeout(this._resumeTimer)
    clearTimeout(this._resizeTimer)
    this.stopLoop()
    if (this._renderer) {
      this._renderer.destroy()
      this._renderer = null
    }
  },

  buildActiveScene(scene) {
    return {
      id: scene.id,
      src: scene.src,
      photoCredit: scene.photoCredit
    }
  },

  readAddedIds(entries) {
    const ids = {}
    const added = Array.isArray(entries) ? entries : tripCart.read()
    added.forEach(entry => {
      const hotspot = this._hotspots.find(item => item.addItem.id === entry.id || item.addItem.name === entry.name)
      if (hotspot) ids[hotspot.id] = true
    })
    return ids
  },

  cartState() {
    const entries = tripCart.read()
    return { ids: this.readAddedIds(entries), count: entries.length }
  },

  syncAddedState() {
    const cart = this.cartState()
    const next = cart.ids
    const current = this.data.addedIds || {}
    const changed = Object.keys(next).some(key => !current[key]) || Object.keys(current).some(key => !next[key]) || cart.count !== this.data.addedCount
    if (changed) this.setData({ addedIds: next, addedCount: cart.count })
  },

  initRenderer() {
    if (this._destroyed || this._initializing || this._renderer) return
    this._initializing = true
    const query = wx.createSelectorQuery().in(this)
    query.select('#vrCanvas').fields({ node: true, size: true }).exec(res => {
      this._initializing = false
      if (this._destroyed) return
      const info = res && res[0]
      if (!info || !info.node) {
        this._setupRetries = (this._setupRetries || 0) + 1
        if (this._setupRetries <= 3) {
          this._setupTimer = setTimeout(() => this.initRenderer(), 240)
          return
        }
        this.enterFallback('NO_CANVAS_NODE')
        return
      }
      const sys = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
      const dpr = Math.min(2, Number(sys.pixelRatio) || 1)
      this._canvas = info.node
      this._dpr = dpr
      this._width = info.width || Number(sys.windowWidth) || 375
      this._height = info.height || Number(sys.windowHeight) || 667
      try {
        const renderer = createPanoramaRenderer(this._canvas)
        if (!renderer) {
          this.enterFallback('NO_WEBGL_CONTEXT')
          return
        }
        renderer.resize(this._width * dpr, this._height * dpr)
        this._renderer = renderer
        this.setData({ webglReady: true, textureLoading: true })
        this.loadSceneTexture(this._scene, true)
      } catch (error) {
        console.error('[IMMERSIVE][WEBGL_INIT_FAIL]', error && error.message)
        this.enterFallback(error && error.message || 'WEBGL_INIT_FAIL')
      }
    })
  },

  loadSceneTexture(scene, isInitial) {
    if (this._destroyed || !this._renderer || !this._canvas || !scene) return
    const cached = this._sceneImages[scene.id]
    if (cached) {
      this.applySceneTexture(cached, scene)
      return
    }
    this.setData({ textureLoading: true })
    let image
    try {
      image = this._canvas.createImage()
    } catch (error) {
      console.error('[IMMERSIVE][IMAGE_CREATE_FAIL]', error && error.message)
      this.enterFallback('IMAGE_CREATE_FAIL')
      return
    }
    image.onload = () => {
      if (this._destroyed) return
      this._sceneImages[scene.id] = image
      if (this._sceneId !== scene.id) return
      this.applySceneTexture(image, scene)
    }
    image.onerror = error => {
      console.error('[IMMERSIVE][IMAGE_LOAD_FAIL]', scene.id, error)
      if (this._sceneId === scene.id) this.enterFallback('IMAGE_LOAD_FAIL')
    }
    image.src = scene.src
    if (isInitial) this._initialLoading = true
  },

  applySceneTexture(image, scene) {
    if (this._destroyed || !this._renderer || this._sceneId !== scene.id) return
    try {
      this._renderer.setTexture(image)
      this._textureReady = true
      this.setData({ textureLoading: false })
      this.startLoop()
      if (this._initialLoading) {
        this._initialLoading = false
        this.preloadScenes()
      }
    } catch (error) {
      console.error('[IMMERSIVE][TEXTURE_FAIL]', error && error.message)
      this.enterFallback('TEXTURE_FAIL')
    }
  },

  preloadScenes() {
    if (!this._canvas) return
    this._scenes.forEach(scene => {
      if (scene.id === this._sceneId || this._sceneImages[scene.id]) return
      try {
        const image = this._canvas.createImage()
        image.onload = () => {
          if (!this._destroyed) this._sceneImages[scene.id] = image
        }
        image.onerror = () => {}
        image.src = scene.src
      } catch (error) {
        // Lazy loading on scene click will retry; preload failure is non-fatal.
      }
    })
  },

  enterFallback(reason) {
    console.warn('[IMMERSIVE][FALLBACK]', reason)
    this.stopLoop()
    if (this._renderer) {
      this._renderer.destroy()
      this._renderer = null
    }
    this._textureReady = false
    const sys = wx.getSystemInfoSync ? wx.getSystemInfoSync() : {}
    if (!this._width) this._width = Number(sys.windowWidth) || 375
    if (!this._height) this._height = Number(sys.windowHeight) || 667
    this.setData({ fallbackMode: true, webglReady: false, textureLoading: false, autoStatus: 'manual' })
  },

  startLoop() {
    if (this._destroyed || this.data.fallbackMode || this._pageVisible === false) return
    if (this._rafId !== undefined && this._rafId !== null) return
    this._lastFrameTime = Date.now()
    this._rafId = this.scheduleFrame(this._loop)
  },

  stopLoop() {
    if (this._rafId === undefined || this._rafId === null) return
    if (this._rafIsTimeout) clearTimeout(this._rafId)
    else if (this._canvas && typeof this._canvas.cancelAnimationFrame === 'function') this._canvas.cancelAnimationFrame(this._rafId)
    this._rafId = null
  },

  scheduleFrame(fn) {
    if (this._canvas && typeof this._canvas.requestAnimationFrame === 'function') {
      this._rafIsTimeout = false
      return this._canvas.requestAnimationFrame(fn)
    }
    this._rafIsTimeout = true
    return setTimeout(fn, 33)
  },

  _loop() {
    if (this._destroyed || this.data.fallbackMode) return
    const now = Date.now()
    const last = this._lastFrameTime || now
    this._lastFrameTime = now
    const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000))
    const scene = this._scene || sceneById(DEFAULT_SCENE_ID)
    if (this._target) {
      const factor = 1 - Math.exp(-dt * 8)
      this._yaw = this._yaw + (this._target.yaw - this._yaw) * factor
      this._pitch = this._pitch + (this._target.pitch - this._pitch) * factor
      this._fov = this._fov + (this._target.fov - this._fov) * factor
      if (Math.abs(this._target.yaw - this._yaw) < 0.06 && Math.abs(this._target.pitch - this._pitch) < 0.06) this._target = null
    } else if (this._autoRotate && !this._dragging) {
      this._sceneClock += dt
      const range = Math.max(3, Math.min(10, (scene.yawMax - scene.yawMin) / 2.6))
      const targetYaw = Math.sin(this._sceneClock * 0.3) * range
      const targetPitch = Math.sin(this._sceneClock * 0.18) * 2.2
      const factor = 1 - Math.exp(-dt * 2.8)
      this._yaw = this._yaw + (targetYaw - this._yaw) * factor
      this._pitch = this._pitch + (targetPitch - this._pitch) * factor
    }
    if (this._renderer) {
      this._renderer.render({
        yaw: this._yaw,
        pitch: this._pitch,
        fov: this._fov,
        lonSpan: scene.lonSpan,
        latSpan: scene.latSpan
      })
    }
    if (now - this._lastHotspotSync > 160) this.syncHotspots()
    this._rafId = this.scheduleFrame(this._loop)
  },

  syncHotspots() {
    this._lastHotspotSync = Date.now()
    const heading = Math.round(this._yaw)
    if (heading !== this.data.heading) this.setData({ heading })
  },

  onTouchStart(e) {
    const touches = (e && e.touches) || []
    this._dragging = true
    this._autoRotate = false
    this._target = null
    if (this.data.autoStatus !== 'manual') this.setData({ autoStatus: 'manual' })
    if (this.data.fallbackMode) {
      if (touches.length === 1) this._fallbackDrag = { x: touches[0].clientX, start: this.data.fallbackX }
      return
    }
    if (touches.length === 1) {
      this._drag = { mode: 'rotate', x: touches[0].clientX, y: touches[0].clientY, yaw: this._yaw, pitch: this._pitch }
    } else if (touches.length >= 2) {
      this._drag = { mode: 'pinch', dist: distance(touches[0], touches[1]), fov: this._fov }
    }
  },

  onTouchMove(e) {
    const touches = (e && e.touches) || []
    if (this.data.fallbackMode) {
      if (!this._fallbackDrag || !touches.length) return
      const width = this._width || 375
      const dx = touches[0].clientX - this._fallbackDrag.x
      const next = clamp(this._fallbackDrag.start - dx / width * 60, -30, 0)
      this.setData({ fallbackX: Math.round(next * 10) / 10 })
      return
    }
    if (!this._drag) return
    const scene = this._scene || sceneById(DEFAULT_SCENE_ID)
    if (this._drag.mode === 'rotate' && touches.length === 1) {
      const dx = touches[0].clientX - this._drag.x
      const dy = touches[0].clientY - this._drag.y
      const sensitivity = (this._fov / 72) * 0.11
      this._yaw = clamp(this._drag.yaw - dx * sensitivity, scene.yawMin, scene.yawMax)
      this._pitch = clamp(this._drag.pitch + dy * sensitivity, scene.pitchMin, scene.pitchMax)
      this.syncHotspots()
    } else if (this._drag.mode === 'pinch' && touches.length >= 2) {
      const current = distance(touches[0], touches[1])
      if (current > 0 && this._drag.dist > 0) {
        this._fov = clamp(this._drag.fov * this._drag.dist / current, scene.fovMin || 52, scene.fovMax || 96)
      }
    }
  },

  onTouchEnd() {
    this._dragging = false
    this._drag = null
    this._fallbackDrag = null
  },

  selectHotspot(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id
    const hotspot = this._hotspots.find(item => item.id === id)
    if (!hotspot) return
    clearTimeout(this._resumeTimer)
    this._autoRotate = false
    this._dragging = false
    this._target = null
    this.switchSceneForHotspot(hotspot)
    this._target = { yaw: hotspot.yaw || 0, pitch: hotspot.pitch || 0, fov: (this._scene || hotspot.scene).defaultFov }
    const mapInfo = mapData.SPOT_MAP[hotspot.mapKey] || null
    this.setData({ activeHotspot: hotspot, mapInfo, autoStatus: 'manual', scrollTarget: 'detailPanel' })
  },

  switchSceneForHotspot(hotspot) {
    if (this._sceneId === hotspot.sceneId) return
    const scene = sceneById(hotspot.sceneId)
    this._sceneId = scene.id
    this._scene = scene
    this._yaw = 0
    this._pitch = 0
    this._fov = scene.defaultFov
    this._sceneClock = 0
    this._target = null
    this.setData({
      activeScene: this.buildActiveScene(scene),
      fallbackX: -18,
      textureLoading: !this.data.fallbackMode
    })
    if (!this.data.fallbackMode && this._renderer) this.loadSceneTexture(scene, false)
  },

  closeHotspot() {
    this.setData({ activeHotspot: null, mapInfo: null, scrollTarget: '' })
    clearTimeout(this._resumeTimer)
    if (!this.data.fallbackMode) {
      this._resumeTimer = setTimeout(() => {
        if (!this._destroyed && !this.data.activeHotspot && !this._dragging) {
          this._autoRotate = true
          this._sceneClock = 0
          this.setData({ autoStatus: 'auto' })
        }
      }, 1600)
    }
  },

  resetView() {
    clearTimeout(this._resumeTimer)
    const scene = this._scene || sceneById(DEFAULT_SCENE_ID)
    this._target = { yaw: 0, pitch: 0, fov: scene.defaultFov }
    this._autoRotate = false
    this._sceneClock = 0
    if (this.data.fallbackMode) {
      this.setData({ activeHotspot: null, mapInfo: null, fallbackX: -18, autoStatus: 'auto' })
      return
    }
    this.setData({ activeHotspot: null, mapInfo: null, autoStatus: 'auto' })
    this._resumeTimer = setTimeout(() => {
      if (!this._destroyed && !this.data.activeHotspot && !this._dragging) this._autoRotate = true
    }, 700)
  },

  noop() {},

  openMap() {
    const info = this.data.mapInfo
    if (!info) return
    wx.openLocation({
      latitude: info.latitude,
      longitude: info.longitude,
      name: info.name,
      address: info.address || '盐城市区',
      scale: 14,
      fail: () => this.copyAmap()
    })
  },

  copyAmap() {
    const info = this.data.mapInfo || mapData.STATION
    const uri = mapData.amapMarkerUri(info)
    if (!uri) return
    wx.setClipboardData({
      data: uri,
      success: () => {
        if (wx.showToast) wx.showToast({ title: this._ui.geoCopied, icon: 'none' })
      }
    })
  },

  openRouteMap() {
    const sceneKey = this._scene && this._scene.id === 'helan-sunset' ? 'helan-mountain' : (this._scene ? this._scene.id : '')
    const mapKey = this.data.activeHotspot ? this.data.activeHotspot.mapKey : (this._hotspots.find(item => item.sceneId === sceneKey) || {}).mapKey
    wx.navigateTo({ url: '/feature/route-map/index?spot=' + encodeURIComponent(mapKey || 'helan-mountain') })
  },

  openCheckinFromScene() {
    const hotspot = this.data.activeHotspot
    if (!hotspot) return
    const guideId = hotspot.mapKey || 'xixia-tombs'
    wx.navigateTo({ url: '/feature/checkin/index?id=' + encodeURIComponent(guideId) + '&hotspot=' + encodeURIComponent(hotspot.id) })
  },

  askPet() {
    const hotspot = this.data.activeHotspot
    if (!hotspot) return
    navigation.openTrip({ mode: 'plan', prompt: '请以「'+(hotspot.title||hotspot.name||hotspot.prompt||'盐城特色景观')+'」为主题，帮我规划一条盐城行程', source: 'immersive-vr', autoStart: true, locale: this._locale })
  },

  addToTrip() {
    const hotspot = this.data.activeHotspot
    if (!hotspot) return
    const result = tripCart.toggle(Object.assign({}, hotspot.addItem, { source: 'immersive-vr', addedLabel: hotspot.title }))
    this.setData({ addedIds: this.readAddedIds(result.items), addedCount: result.items.length })
    if (wx.showToast) wx.showToast({ title: result.added ? this._ui.addedToast : this._ui.removedToast, icon: 'none' })
  },

  clearSelection() {
    if (!tripCart.read().length) return
    tripCart.clear()
    this.setData({ addedIds: {}, addedCount: 0 })
    if (wx.showToast) wx.showToast({ title: this._ui.selectionCleared, icon: 'none' })
  },

  planWithSelection() {
    if (!tripCart.read().length) return this.startPlanning()
    navigation.openTrip({ mode: 'plan', prompt: START_PROMPT, query: START_PROMPT, source: 'immersive-vr', autoStart: true, locale: this._locale })
  },

  planWithHotspot() {
    const hotspot = this.data.activeHotspot
    if (!hotspot) return
    const prompt = `第一次来盐城，两天时间，从盐城市区开始，想去${hotspot.addItem.name}，喜欢历史文化和美食`
    navigation.openTrip({ mode: 'plan', prompt, query: prompt, source: 'immersive-vr', autoStart: true, locale: this._locale })
  },

  startPlanning() {
    navigation.openTrip({ mode: 'plan', prompt: START_PROMPT, query: START_PROMPT, source: 'immersive-vr', autoStart: true, locale: this._locale })
  },

  goBack() {
    if (typeof getCurrentPages === 'function' && getCurrentPages().length > 1) wx.navigateBack()
    else wx.switchTab({ url: '/pages/index/index' })
  }
})