const checkin = require('../../knowledge/checkin')
const knowledge = require('../../knowledge/index')
const checkinAI = require('../../utils/checkin-ai')
const amapContext = require('../../utils/amap-location-context')
const navigation = require('../../utils/navigation')

const STORAGE_KEY = 'yc_checkins_v1'
const SAMPLES = [
  { id: 'xixia-tombs', label: '海盐博物馆', path: '/assets/thumbs/scenic-collab/yancheng_salt_museum.jpg' },
  { id: 'zhenbeibao', label: '新四军纪念馆', path: '/assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg' },
  { id: 'shapotou', label: '条子泥', path: '/assets/thumbs/scenic-collab/yancheng_tiaozini.jpg' }
]

function agentForGuide(guide) {
  const item = guide && knowledge.getAttraction ? knowledge.getAttraction(guide.id) : null
  const id = (item && item.agentId) || 'camel'
  return (knowledge.agents || []).find(agent => agent.id === id) || knowledge.agents[0] || { id: 'camel', name: '勺嘴鹬', role: '海盐故事官', avatar: '🐦' }
}

function readCheckins() {
  try { return wx.getStorageSync(STORAGE_KEY) || {} } catch (error) { return {} }
}

function writeCheckin(guideId) {
  try {
    const all = readCheckins()
    const prev = all[guideId] || {}
    all[guideId] = { count: (Number(prev.count) || 0) + 1, lastAt: Date.now() }
    wx.setStorageSync(STORAGE_KEY, all)
    return all[guideId].count
  } catch (error) { return 1 }
}

function unique(list, max) {
  const out = []
  ;(list || []).forEach(item => {
    const text = String(item || '').trim()
    if (text && out.indexOf(text) < 0) out.push(text)
  })
  return out.slice(0, max || 4)
}

Page({
  data: {
    guide: null,
    scene: null,
    agent: null,
    amap: null,
    samples: [],
    status: 'idle',
    photoPath: '',
    result: null,
    error: '',
    chatOpen: false,
    chatMessages: [],
    chatInput: '',
    chatLoading: false,
    suggestions: [],
    checkinCount: 0,
    lastSource: ''
  },

  onLoad(options) {
    const opts = options || {}
    const rawId = opts.id || opts.landmarkId || opts.mapKey || 'xixia-tombs'
    let guide = checkin.getGuide(rawId) || checkin.resolveGuideByText(rawId) || checkin.getGuide('xixia-tombs')
    this._guide = guide
    this._applyGuide(guide)
  },

  _applyGuide(guide) {
    const scene = checkin.sceneForGuide(guide.id)
    const agent = agentForGuide(guide)
    const amap = amapContext.SPOT_MAP[guide.id] || null
    const currentSamples = SAMPLES.filter(item => item.id === guide.id)
    const samples = currentSamples.concat(SAMPLES.filter(item => item.id !== guide.id)).slice(0, 3).map(item => {
      const g = checkin.getGuide(item.id)
      return { id: item.id, label: (g && g.shortName) || item.label, path: item.path }
    })
    const record = readCheckins()[guide.id] || {}
    this._agent = agent
    if (wx.setNavigationBarTitle) wx.setNavigationBarTitle({ title: '打卡 · ' + (guide.shortName || guide.name) })
    this.setData({
      guide,
      scene,
      agent,
      amap,
      samples,
      checkinCount: Number(record.count) || 0,
      suggestions: unique(guide.askSuggestions, 4)
    })
  },

  choosePhoto() {
    if (this.data.status === 'recognizing') return
    wx.showActionSheet({
      itemList: ['现在拍一张', '从相册选一张'],
      success: res => {
        const source = res.tapIndex === 0 ? 'camera' : 'album'
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          sourceType: [source],
          sizeType: ['compressed'],
          camera: 'back',
          success: media => {
            const file = media && media.tempFiles && media.tempFiles[0]
            if (file && file.tempFilePath) this.runRecognize(file.tempFilePath)
          },
          fail: err => {
            const msg = String((err && err.errMsg) || '')
            if (!/cancel/i.test(msg)) wx.showToast({ title: '没有选到照片，可以点示例图先体验', icon: 'none' })
          }
        })
      }
    })
  },

  tapSample(e) {
    const path = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.path : ''
    if (path) this.runRecognize(path)
  },

  runRecognize(filePath) {
    if (!filePath || this.data.status === 'recognizing') return
    this.setData({
      status: 'recognizing',
      photoPath: filePath,
      result: null,
      error: '',
      chatOpen: false,
      chatMessages: [],
      chatInput: '',
      chatLoading: false,
      lastSource: ''
    })
    checkinAI.recognizeAttraction(filePath, { guideId: this._guide.id }).then(result => {
      this._applyResult(result, filePath)
    }).catch(error => {
      const fallback = checkinAI.localGuideResult(this._guide, (error && error.message) || '')
      this._applyResult(fallback, filePath)
    })
  },

  _applyResult(result, filePath) {
    const guide = result.guide || this._guide
    this._guide = guide
    this._applyGuide(guide)
    const count = writeCheckin(guide.id)
    const agent = this._agent
    const greeting = `我是${agent.name}，${guide.shortName || guide.name}的讲解搭档。这张照片我已经看过了——想接着问哪一处？`
    const firstHighlight = result.highlights && result.highlights[0] ? String(result.highlights[0]).split(/[：:]/)[0].slice(0, 14) : ''
    const highlightPrompt = firstHighlight ? `讲讲“${firstHighlight}”` : ''
    const suggestions = unique([highlightPrompt].concat(guide.askSuggestions || []), 4)
    this.setData({
      status: 'done',
      photoPath: filePath,
      result,
      error: '',
      checkinCount: count,
      chatOpen: true,
      chatMessages: [{ role: 'assistant', text: greeting, source: result.source }],
      suggestions,
      lastSource: result.source || ''
    })
    setTimeout(() => { wx.pageScrollTo({ selector: '#checkinResult', duration: 280, fail: () => wx.pageScrollTo({ scrollTop: 520, duration: 280 }) }) }, 120)
  },

  retryPhoto() {
    this.setData({ status: 'idle', photoPath: '', result: null, error: '', chatOpen: false, chatMessages: [], chatInput: '', chatLoading: false, lastSource: '' })
    this._applyGuide(this._guide)
  },

  onInput(e) {
    this.setData({ chatInput: (e && e.detail && e.detail.value) || '' })
  },

  onConfirm() {
    this.sendChat()
  },

  tapSuggestion(e) {
    const text = e && e.currentTarget && e.currentTarget.dataset ? e.currentTarget.dataset.text : ''
    if (text) this.ask(text)
  },

  sendChat() {
    const text = String(this.data.chatInput || '').trim()
    if (!text) return
    this.ask(text)
  },

  ask(text) {
    const question = String(text || '').trim().slice(0, 180)
    if (!question || this.data.chatLoading) return
    const prior = this.data.chatMessages.map(msg => ({ role: msg.role === 'assistant' ? 'assistant' : 'user', content: msg.text }))
    const nextMessages = this.data.chatMessages.concat([{ role: 'user', text: question }])
    this.setData({ chatMessages: nextMessages, chatInput: '', chatLoading: true })
    this._scrollToChatTail()
    checkinAI.askGuide(this._guide, question, prior).then(res => {
      this.setData({
        chatMessages: this.data.chatMessages.concat([{ role: 'assistant', text: res.answer, source: res.source }]),
        chatLoading: false,
        lastSource: res.source || ''
      })
      this._scrollToChatTail()
    }).catch(error => {
      this.setData({
        chatMessages: this.data.chatMessages.concat([{ role: 'assistant', text: checkinAI.localAnswer(this._guide, question), source: 'local-fallback' }]),
        chatLoading: false,
        lastSource: 'local-fallback'
      })
      this._scrollToChatTail()
    })
  },

  _scrollToChatTail() {
    setTimeout(() => {
      wx.pageScrollTo({ selector: '#chatTail', duration: 200, fail: () => {} })
    }, 120)
  },

  openImmersive() {
    const scene = this.data.scene
    if (!scene) {
      wx.showToast({ title: '这个点位暂时只有图文讲解，建议先拍照打卡', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/feature/immersive/index?hotspot=' + encodeURIComponent(scene.hotspot) })
  },

  openMap() {
    const amap = this.data.amap
    if (!amap) {
      wx.showToast({ title: '该点位暂无高德坐标，可在行程页查看导航', icon: 'none' })
      return
    }
    const fallback = () => {
      if (wx.setClipboardData) wx.setClipboardData({ data: `高德坐标：${amap.latitude},${amap.longitude}（${amap.name}）`, success: () => wx.showToast({ title: '已复制高德坐标', icon: 'none' }) })
    }
    wx.openLocation({
      latitude: Number(amap.latitude),
      longitude: Number(amap.longitude),
      name: amap.name || (this.data.guide && this.data.guide.name) || '盐城景点',
      address: '盐城 · 高德坐标（2026-12-23 静态参考，出发前复核）',
      scale: 15,
      fail: fallback
    })
  },

  goPlan() {
    const guide = this.data.guide
    if (!guide) return
    const prompt = `我想去${guide.name}，请把它排进我的盐城行程，并说说顺路还能去哪`
    navigation.openTrip({ mode: 'plan', prompt, query: prompt, source: 'checkin', autoStart: true })
  },

  goBack() {
    wx.navigateBack({ delta: 1, fail: () => wx.reLaunch({ url: '/pages/index/index' }) })
  },

  onShareAppMessage() {
    const guide = this.data.guide
    return {
      title: `${guide ? guide.name : '盐城景点'} · 拍照让 AI 讲解`,
      path: `/feature/checkin/index?id=${guide ? guide.id : 'xixia-tombs'}`
    }
  }
})