/* =========================================================
   鹤鸣盐城 · 盐城四色文化 AI 旅游灵伴 —— Web 公开版逻辑
   不依赖任何前端框架；AI 调用现有云端代理 /chat；不修改原小程序。
   ========================================================= */
(function () {
  'use strict';

  const D = window.HM_DATA;
  const APP = document.getElementById('app');
  if (!D || !APP) {
    document.body.innerHTML = '<div style="padding:40px;font-family:sans-serif">页面数据未能加载，请刷新重试。</div>';
    return;
  }

  const SITE_TITLE = '鹤鸣盐城 · 盐城四色文化 AI 旅游灵伴';
  function enforceSiteTitle() {
    if (document.title !== SITE_TITLE) document.title = SITE_TITLE;
    const t = document.querySelector('title');
    if (t && t.textContent !== SITE_TITLE) t.textContent = SITE_TITLE;
  }
  enforceSiteTitle();
  const META = D.meta || {};
  const API = String(META.apiBase || '').replace(/\/+$/, '');
  const MODEL = META.apiModel || 'qwen3.8-flash';
  const FALLBACK_IMG = 'assets/thumbs/banners/ningxia-hero-v1.jpg';
  const DATE_CN = (function () {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  })();

  const ATTR_BY_ID = new Map(D.attractions.map((a) => [a.id, a]));
  const ATTR_BY_NAME = new Map(D.attractions.map((a) => [a.name, a]));
  const FOOD_BY_ID = new Map(D.foods.map((f) => [f.id, f]));
  const FOOD_BY_NAME = new Map(D.foods.map((f) => [f.name, f]));
  const LENS_BY_ID = new Map(D.lens.map((l) => [l.id, l]));
  const AGENT_BY_ID = new Map(D.agents.map((a) => [a.id, a]));

  const AGENT_IMG = {
    'rock-goat': 'assets/thumbs/products/avatar_yanyang_ai.jpg',
    'sand-fox': 'assets/thumbs/products/avatar_fox_ai.jpg',
    'camel': 'assets/thumbs/products/avatar_camel_ai.jpg'
  };
  const AGENT_PERSONA = {
    'rock-goat': { quote: '先看一片湿地，再看一座城。', prompt: '我想从湿地和候鸟开始认识盐城：第一次来两天一夜，想看丹顶鹤、麋鹿和勺嘴鹬，帮我排一条不赶路的线路。' },
    'sand-fox': { quote: '会玩的人，先跟着早餐和夜市走。', prompt: '我想吃遍盐城本地味道，也想逛逛夜市和城市街区，帮我排两天一夜的吃货路线。' },
    'camel': { quote: '一粒盐里，藏着这座城的来历。', prompt: '我想了解盐城的海盐文化和红色记忆，帮我排一条两天一夜的人文路线，节奏适中。' }
  };

  const CAT_LABEL = {
    history: '海盐历史', culture: '人文街区', nature: '湿地生态', modern: '城市现代', street: '烟火夜市'
  };
  const CITY_LIST = ['全部', '盐城市区', '东台', '射阳', '大丰', '建湖'];
  const FOOD_CITY_LIST = ['全部', '盐城市区', '东台', '射阳', '建湖', '阜宁', '盐城多地'];
  const CAT_LIST = ['全部', 'history', 'culture', 'nature', 'modern', 'street'];

  const COLOURS = [
    { mark: '白', title: '海盐文化', en: 'SALT & MEMORY', desc: '因盐而生，一座城把咸味写进名字。', img: 'assets/thumbs/scenic-collab/yancheng_salt_museum.jpg', q: '海盐' },
    { mark: '绿', title: '湿地生灵', en: 'WETLAND & LIFE', desc: '丹顶鹤、麋鹿与勺嘴鹬，把黄海湿地当作驿站。', img: 'assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg', q: '湿地' },
    { mark: '红', title: '铁军记忆', en: 'RED MEMORY', desc: '走进新四军纪念馆，读一座城的骨气。', img: 'assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg', q: '新四军' },
    { mark: '蓝', title: '海洋文化', en: 'TOWARD THE SEA', desc: '沿黄海一号公路向海而行，看生态与产业共生。', img: 'assets/thumbs/scenic-collab/yancheng_coastal_road.jpg', q: '黄海' }
  ];

  const COLOUR_ROWS = [
    {
      mark: '白', en: 'SALT WHITE · 海盐文化', title: '盐城，为什么因盐而生？',
      img: 'assets/thumbs/scenic-collab/yancheng_salt_museum.jpg', q: '海盐', cta: '去风物里找海盐记忆',
      paras: [
        '盐城的名字里，就写着她的来路。这里因盐设县、因盐而兴，一粒盐牵出了城市的出生、河流的走向和一代代人的生活。',
        '想读懂这层底色，可以先从中国海盐博物馆开始，再沿着串场河与盐镇水街，把“盐的故事”走成一条线。'
      ],
      facts: ['中国海盐博物馆是全国唯一系统反映中国海盐历史文明的大型专题博物馆', '馆体设计灵感来自显微镜下不规则的盐结晶', '串场河串联起古盐场与运河，是盐城盐运历史的缩影']
    },
    {
      mark: '绿', en: 'WETLAND GREEN · 湿地生灵', title: '黄海湿地，候鸟的“加油站”',
      img: 'assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg', q: '湿地', cta: '去看鹤、看鹿、看潮汐',
      paras: [
        '条子泥的潮水一涨一落，滩涂就成了候鸟的餐桌；芦苇荡深处，丹顶鹤、麋鹿和勺嘴鹬各自守着自己的领地。',
        '在盐城看湿地，不是“打卡一个公园”，而是学会把脚步放轻、把时间放慢：不投喂、不追赶、不打扰。'
      ],
      facts: ['盐城黄海湿地是东亚—澳大利西亚候鸟迁徙路线上的重要节点', '2019 年，中国黄（渤）海候鸟栖息地（第一期）列入《世界遗产名录》', '观鸟请保持安静，不投喂、不追赶，潮汐与放飞场次以景区当天公告为准']
    },
    {
      mark: '红', en: 'RED MEMORY · 铁军记忆', title: '一座城的骨气，写在铁军记忆里',
      img: 'assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg', q: '新四军', cta: '走进盐城的红色课堂',
      paras: [
        '盐城是新四军重建军部所在地。新四军纪念馆里的一件件实物，把“铁军”二字从课本里请回到眼前。',
        '如果时间充裕，可以把新四军纪念馆与盐城市博物馆串成一条红色研学线，给历史留出慢慢阅读的时间。'
      ],
      facts: ['盐城是新四军重建军部所在地', '新四军纪念馆系统展示新四军的抗战历程', '参观纪念馆建议预留 1.5—2 小时，保持安静、尊重史料']
    },
    {
      mark: '蓝', en: 'OCEAN BLUE · 海洋文化', title: '向海而生，也向绿而新',
      img: 'assets/thumbs/scenic-collab/yancheng_coastal_road.jpg', q: '黄海', cta: '沿黄海一号公路看海',
      paras: [
        '黄海一号公路把沿海滩涂、湿地与港城风貌串在一起，车窗外的风景从芦苇荡一直铺到海天相接处。',
        '今天的盐城，还把风机、光伏、低空经济与绿色低碳园区写进了沿海故事里：向海，也向新。'
      ],
      facts: ['黄海一号公路串联起盐城沿海的湿地与港城风光', '沿海滩涂与湿地是盐城向海而生的自然底色', '盐城绿色低碳科创园、低空飞行服务中心与光伏智造工厂展示了城市向绿向新的一面']
    }
  ];

  const HOME_PERSONAS = [
    { agent: 'rock-goat', name: '丹顶鹤', title: '湿地观察员', quote: '先看一片湿地，再看一座城。', focus: '自然 · 候鸟 · 湿地生态' },
    { agent: 'camel', name: '勺嘴鹬', title: '海盐故事官', quote: '一粒盐里，藏着这座城的来历。', focus: '海盐文化 · 红色铁军 · 民俗' },
    { agent: 'sand-fox', name: '麋鹿', title: '盐城生活向导', quote: '会玩的人，先跟着早餐和夜市走。', focus: '城市 · 美食 · 夜游' }
  ];

  const MOODS = ['清晨看日出', '在湿地看鹤', '海风很轻', '老城烟火', '和老友同行', '慢慢走'];
  const JOURNAL_PLACES = ['中国海盐博物馆', '丹顶鹤湿地', '条子泥', '盐镇水街', '新四军纪念馆', '黄海一号公路', '大纵湖·东晋水城', '盐城这座城市'];

  const LENS_TPL_IDS = {
    balanced: ['wetland', 'salt', 'future', 'city', 'lake', 'red'],
    history: ['salt', 'red', 'wetland', 'city'],
    city: ['cityIndustry', 'future', 'scienceFamily', 'city'],
    future: ['future', 'scienceFamily', 'wetland', 'lake'],
    life: ['city', 'family', 'lake', 'salt']
  };

  const TRIP_STEPS = [
    '正在读你的清单，找到顺路的点位…',
    '正在查盐城各片区的位置关系…',
    '正在安排每天的节奏，避免来回折返…',
    '正在写这一趟的文化记忆…',
    '快好了，正在润色成可以直接出发的行程…'
  ];

  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9h13v-9"/><path d="M10 19v-5h4v5"/>',
    discover: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    explore: '<path d="M12 21c5-4 8-7.5 8-12a8 8 0 1 0-16 0c0 4.5 3 8 8 12Z"/><circle cx="12" cy="9" r="2.5"/>',
    trip: '<path d="M5 19c0-3 2-4 5-4s5-1 5-4-2-4-5-4"/><circle cx="5" cy="19" r="2"/><circle cx="15" cy="7" r="2"/>',
    journal: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-2 2V11.5a9 9 0 0 1 18 0Z"/><path d="M8 10.5h8M8 14.5h5"/>'
  };

  const NAV_ITEMS = [
    { id: 'home', label: '鹤·首页', short: '首页', href: '#/home' },
    { id: 'discover', label: '盐·发现', short: '发现', href: '#/discover' },
    { id: 'explore', label: '盐·风物', short: '风物', href: '#/explore' },
    { id: 'trip', label: 'AI 行程', short: '行程', href: '#/trip' },
    { id: 'journal', label: 'AI 旅记', short: '旅记', href: '#/journal' },
    { id: 'chat', label: '灵伴问答', short: '灵伴', href: '#/chat' }
  ];

  /* ---------------- utils ---------------- */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function attr(value) { return esc(value); }
  function safeText(value) { return String(value == null ? '' : value).trim(); }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function $id(id) { return document.getElementById(id); }
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function normalizeType(t) {
    const s = String(t || '').toLowerCase();
    if (/food|餐|美食|吃|饭|小吃|早餐|夜宵/.test(s)) return 'food';
    if (/transport|交通|车|高铁|抵达|返程|出发|自驾/.test(s)) return 'transport';
    if (/rest|休整|酒店|入住|休息|自由|咖啡|茶/.test(s)) return 'rest';
    return 'attraction';
  }
  function typeLabel(t) {
    return { attraction: '景点', food: '美食', transport: '交通', rest: '休整' }[t] || '行程';
  }
  function typeMark(t) {
    return { attraction: '景', food: '食', transport: '行', rest: '歇' }[t] || '游';
  }
  function imgTag(src, alt, className, fallback) {
    const fb = fallback || FALLBACK_IMG;
    return `<img src="${attr(src)}" alt="${attr(alt || '')}"${className ? ` class="${attr(className)}"` : ''} loading="lazy" data-fallback="${attr(fb)}">`;
  }
  function joinText(v) {
    if (Array.isArray(v)) return v.filter(Boolean).join('、');
    return safeText(v);
  }
  function visitTimeLabel(v) {
    const s = safeText(v).toLowerCase();
    const map = {
      morning: '清晨至上午', afternoon: '午后至傍晚', evening: '傍晚至夜间',
      daytime: '白天', lunch: '午餐前后', 'all-day': '全天皆宜', allday: '全天皆宜'
    };
    return map[s] || joinText(v) || '全年皆宜';
  }
  function formatAIText(text) {
    let safe = esc(String(text || '').trim());
    safe = safe.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '');
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/^#{1,4}\s*/gm, '');
    const blocks = safe.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    if (!blocks.length) return '';
    return blocks.map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      const listLines = lines.filter((l) => /^([-*•]|\d+[.、])\s*/.test(l));
      if (listLines.length === lines.length && lines.length > 0) {
        return '<ul>' + lines.map((l) => '<li>' + l.replace(/^([-*•]|\d+[.、])\s*/, '') + '</li>').join('') + '</ul>';
      }
      return '<p>' + lines.join('<br>') + '</p>';
    }).join('');
  }
  function copyText(text, okMsg) {
    const done = () => toast(okMsg || '已复制');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(text)).then(done).catch(() => fallbackCopy(String(text), done));
    } else fallbackCopy(String(text), done);
  }
  function fallbackCopy(text, done) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      done();
    } catch (e) { toast('复制失败，请手动长按选择复制'); }
  }
  let toastTimer = null;
  function toast(msg) {
    const el = $id('toast'); if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------------- state ---------------- */
  const storedLens = localStorage.getItem('hm_web_lens_v1');
  const storedSel = loadJSON('hm_web_selection_v1', { attractions: [], foods: [] });
  const cleanSel = {
    attractions: (Array.isArray(storedSel.attractions) ? storedSel.attractions : []).filter((id) => ATTR_BY_ID.has(id)),
    foods: (Array.isArray(storedSel.foods) ? storedSel.foods : []).filter((id) => FOOD_BY_ID.has(id))
  };
  const storedTrip = loadJSON('hm_web_trip_v1', null);
  const storedJournal = loadJSON('hm_web_journal_v1', null);

  const state = {
    route: { name: 'home', type: '', id: '', q: '', params: new URLSearchParams() },
    lens: LENS_BY_ID.has(storedLens) ? storedLens : 'balanced',
    selected: cleanSel,
    aiOnline: null,
    explore: { tab: 'attractions', q: '', city: '全部', cat: '全部' },
    detail: { index: 0 },
    trip: {
      days: 2,
      query: '',
      result: storedTrip && Array.isArray(storedTrip.days) ? storedTrip : null,
      loading: false,
      error: '',
      activeDay: 0,
      fallback: !!(storedTrip && storedTrip._fallback),
      loadingTimer: null
    },
    journal: {
      place: JOURNAL_PLACES[0],
      mood: '',
      companions: '',
      note: '',
      photos: [],
      result: storedJournal && storedJournal.body ? storedJournal : null,
      loading: false,
      error: '',
      fallback: !!(storedJournal && storedJournal._fallback),
      loadingTimer: null
    },
    chat: {
      agent: 'rock-goat',
      messages: [],
      loading: false,
      pending: null,
      input: ''
    },
    discover: { storiesAll: false }
  };
  if (state.lens !== storedLens) localStorage.setItem('hm_web_lens_v1', state.lens);

  /* ---------------- helpers for data ---------------- */
  function getLens(id) { return LENS_BY_ID.get(id || state.lens) || D.lens[0]; }
  function getAgent(id) { return AGENT_BY_ID.get(id || 'rock-goat') || D.agents[0]; }
  function getItem(type, id) { return type === 'food' ? FOOD_BY_ID.get(id) : ATTR_BY_ID.get(id); }
  function selectedCount() { return state.selected.attractions.length + state.selected.foods.length; }
  function isSelected(type, id) {
    return type === 'food' ? state.selected.foods.includes(id) : state.selected.attractions.includes(id);
  }
  function persistSelection() { saveJSON('hm_web_selection_v1', state.selected); }
  function toggleSelection(type, id) {
    const key = type === 'food' ? 'foods' : 'attractions';
    const item = getItem(type, id);
    if (!item) return false;
    const idx = state.selected[key].indexOf(id);
    let added;
    if (idx >= 0) { state.selected[key].splice(idx, 1); added = false; }
    else { state.selected[key].push(id); added = true; }
    persistSelection();
    return added;
  }
  function selectedItems() {
    return {
      attractions: state.selected.attractions.map((id) => ATTR_BY_ID.get(id)).filter(Boolean),
      foods: state.selected.foods.map((id) => FOOD_BY_ID.get(id)).filter(Boolean)
    };
  }
  function currentHashRoute() {
    return (location.hash || '#/home').replace(/^#\/?/, '');
  }
  function parseRoute() {
    const raw = currentHashRoute();
    const qi = raw.indexOf('?');
    const pathPart = qi >= 0 ? raw.slice(0, qi) : raw;
    const query = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '');
    const parts = pathPart.split('/').filter(Boolean);
    const name = parts[0] || 'home';
    let type = '', id = '';
    if (name === 'spot') { type = parts[1] || ''; id = parts[2] || ''; }
    return { name, type, id, q: query.get('q') || '', params: query };
  }

  /* ---------------- header / footer / bottom nav / tray ---------------- */
  function activeNavId() {
    const n = state.route.name;
    if (n === 'spot') return 'explore';
    return NAV_ITEMS.some((i) => i.id === n) ? n : 'home';
  }
  function renderHeader() {
    const active = activeNavId();
    const lens = getLens();
    const links = NAV_ITEMS.map((i) => `<a class="nav-link${active === i.id ? ' active' : ''}" href="${i.href}">${esc(i.label)}</a>`).join('');
    const aiText = state.aiOnline === null ? 'AI 连接中…' : (state.aiOnline === false ? 'AI 暂时离线' : 'AI 在线');
    const offClass = state.aiOnline === false ? ' offline' : '';
    $id('siteHeader').innerHTML = `
      <div class="header-inner">
        <a class="brand" href="#/home" aria-label="鹤鸣盐城 首页">
          <span class="brand-seal">鹤</span>
          <span class="brand-text"><strong>鹤鸣盐城</strong><small>AI TRAVEL COMPANION</small></span>
        </a>
        <nav class="desktop-nav" aria-label="主导航">${links}</nav>
        <div class="header-actions">
          <button class="lens-pill" type="button" data-action="jump-lens" title="切换城市观察视角">
            <span>看盐城</span><b>${esc(lens.mark)}</b><span>· ${esc(lens.label)}</span>
          </button>
          <span class="ai-status js-ai-status${offClass}"><i></i>${aiText}</span>
        </div>
      </div>`;
  }
  function renderFooter() {
    $id('siteFooter').innerHTML = `
      <div class="footer-inner">
        <div class="footer-col">
          <div class="footer-brand"><span class="brand-seal">鹤</span><strong>鹤鸣盐城</strong></div>
          <p>盐城四色文化 AI 旅游灵伴。<br>把海盐、湿地、铁军与向海而生的日常，讲成一首鹤鸣。</p>
        </div>
        <div class="footer-col">
          <h4>快速入口</h4>
          <div class="footer-links">
            <a href="#/discover">盐·发现 · 四色盐城</a>
            <a href="#/explore">盐·风物 · 33 个实景点位</a>
            <a href="#/trip">AI 行程规划</a>
            <a href="#/journal">AI 旅记</a>
            <a href="#/chat">问灵伴</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>关于这个公开网页版</h4>
          <p>这是《鹤鸣盐城》的公开 Web Demo，知识、故事与实景图复用小程序 v0.16.0。AI 问答、行程与旅记由云端模型实时生成，仅供参考；开放时间、票价、天气与预约规则请以官方最新公告为准。</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} 鹤鸣盐城 · 盐城四色文化 AI 旅游灵伴</span>
        <span>Web 公开版 · 数据来源：鹤鸣盐城小程序知识库</span>
      </div>`;
  }
  function renderBottomNav() {
    const active = activeNavId();
    $id('bottomNav').innerHTML = `<div class="bottom-nav-inner">${NAV_ITEMS.map((i) => `
      <a class="bnav-item${active === i.id ? ' active' : ''}" href="${i.href}" aria-label="${attr(i.label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i.id] || ICONS.home}</svg>
        <span>${esc(i.short)}</span>
      </a>`).join('')}</div>`;
  }
  function renderTray() {
    const el = $id('selectionTray');
    if (!el) return;
    const items = selectedItems();
    const total = items.attractions.length + items.foods.length;
    const visiblePages = ['home', 'discover', 'explore', 'spot'];
    if (!total || !visiblePages.includes(state.route.name)) {
      el.classList.remove('show');
      el.innerHTML = '';
      return;
    }
    const names = items.attractions.concat(items.foods).map((i) => i.name).join('、');
    el.innerHTML = `
      <div class="tray-info">
        <b>已选 ${items.attractions.length} 个景点 · ${items.foods.length} 道美食</b>
        <small>${esc(names)}</small>
      </div>
      <button class="tray-clear" type="button" data-action="clear-selection">清空</button>
      <a class="btn" href="#/trip" data-action="go-trip">去 AI 排行程 <span class="arrow">→</span></a>`;
    el.classList.add('show');
  }
  function refreshSelectionUI() {
    qsa('.js-add-btn').forEach((btn) => {
      const type = btn.dataset.type, id = btn.dataset.id;
      const added = isSelected(type, id);
      btn.classList.toggle('added', added);
      if (btn.classList.contains('spot-add')) {
        btn.innerHTML = added ? '✓' : '+';
        btn.setAttribute('aria-label', added ? '从行程清单移除' : '加入行程清单');
      } else {
        btn.innerHTML = added ? '✓ 已加入行程清单' : '＋ 加入我的行程';
      }
    });
    renderTray();
  }

  /* ---------------- AI call ---------------- */
  async function callChatAI(messages, opts) {
    opts = opts || {};
    if (!API) throw new Error('未配置 AI 服务地址');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeout || 45000);
    try {
      const res = await fetch(API + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: opts.temperature == null ? 0.62 : opts.temperature,
          max_tokens: opts.max_tokens || 1400,
          reasoning_effort: 'none'
        })
      });
      if (!res.ok) throw new Error('AI 服务返回 HTTP ' + res.status);
      const data = await res.json();
      const text = (data && data.response && data.response.choices && data.response.choices[0] && data.response.choices[0].message && data.response.choices[0].message.content)
        || (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content)
        || (data && data.content) || '';
      if (!text || !String(text).trim()) throw new Error('AI 返回为空');
      setAiOnline(true);
      return String(text).trim();
    } catch (err) {
      if (err && err.name === 'AbortError') throw new Error('AI 响应超时，请稍后重试');
      throw err;
    } finally { clearTimeout(timer); }
  }
  let healthTimer = null;
  let healthAttempt = 0;
  function paintAiStatus() {
    const el = qs('.js-ai-status');
    if (!el || state.aiOnline === null) return;
    const online = state.aiOnline === true;
    el.classList.toggle('offline', !online);
    el.innerHTML = `<i></i>${online ? 'AI 在线' : 'AI 暂时离线'}`;
  }
  function setAiOnline(online) {
    state.aiOnline = !!online;
    paintAiStatus();
    if (state.aiOnline) {
      healthAttempt = 0;
      if (healthTimer) { clearTimeout(healthTimer); healthTimer = null; }
    }
  }
  function checkAiHealth() {
    if (!API) { setAiOnline(false); return; }
    if (healthTimer) { clearTimeout(healthTimer); healthTimer = null; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    fetch(API + '/health', { signal: ctrl.signal, cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('AI 健康检查 HTTP ' + r.status); return r.json(); })
      .then((d) => {
        if (d && d.ok) { setAiOnline(true); return; }
        throw new Error('AI 健康检查未就绪');
      })
      .catch(() => {
        healthAttempt += 1;
        if (healthAttempt <= 3) {
          // 首载网络/冷启动抖动：先静默重试，避免首屏误报“AI 暂时离线”
          const delay = [1200, 3000, 6000][healthAttempt - 1] || 6000;
          healthTimer = setTimeout(checkAiHealth, delay);
        } else {
          setAiOnline(false);
          healthTimer = setTimeout(checkAiHealth, 15000);
        }
      })
      .finally(() => clearTimeout(timer));
  }
  function parseModelJSON(raw) {
    let s = String(raw || '').trim();
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const first = s.indexOf('{');
    const last = s.lastIndexOf('}');
    if (first >= 0 && last > first) s = s.slice(first, last + 1);
    return JSON.parse(s);
  }

  /* ---------------- knowledge retrieval (for AI grounding) ---------------- */
  const KEYWORD_LEXICON = ['湿地', '丹顶鹤', '麋鹿', '勺嘴鹬', '海盐', '盐', '新四军', '铁军', '黄海', '条子泥', '日出', '美食', '早餐', '夜市', '湖鲜', '水街', '博物馆', '亲子', '孩子', '拍照', '文创新', '低空', '光伏', '科技馆', '花海', '古镇'];
  function relevantKnowledge(query, limit) {
    const q = String(query || '').toLowerCase();
    const pool = [];
    D.attractions.forEach((item) => {
      let score = 0;
      const name = item.name;
      const hay = [name, item.city, item.category, item.intro, (item.tags || []).join(' '), item.tips, item.guide ? item.guide.hook : ''].join(' ').toLowerCase();
      if (q && q.includes(name.toLowerCase())) score += 20;
      name.split('').forEach((ch) => { if (q.includes(ch.toLowerCase())) score += 0.35; });
      (item.tags || []).forEach((t) => { if (t && q.includes(String(t).toLowerCase())) score += 2.5; });
      KEYWORD_LEXICON.forEach((k) => { if (q.includes(k) && hay.includes(k.toLowerCase())) score += 1.6; });
      if (q && q.includes(String(item.city || '').toLowerCase())) score += 1;
      pool.push({ item, topic: 'attraction', score });
    });
    D.foods.forEach((item) => {
      let score = 0;
      const name = item.name;
      const hay = [name, item.city, item.intro, item.culture, item.taste, (item.tags || []).join(' ')].join(' ').toLowerCase();
      if (q && q.includes(name.toLowerCase())) score += 20;
      name.split('').forEach((ch) => { if (q.includes(ch.toLowerCase())) score += 0.35; });
      (item.tags || []).forEach((t) => { if (t && q.includes(String(t).toLowerCase())) score += 2.2; });
      KEYWORD_LEXICON.forEach((k) => { if (q.includes(k) && hay.includes(k.toLowerCase())) score += 1.4; });
      pool.push({ item, topic: 'food', score });
    });
    pool.sort((a, b) => b.score - a.score);
    let hits = pool.filter((x) => x.score > 0.8).slice(0, limit || 5);
    if (hits.length < Math.min(3, limit || 5)) {
      const fallbackIds = ['丹顶鹤湿地', '中国海盐博物馆', '盐镇水街', '东台鱼汤面', '盐城八大碗', '条子泥'];
      fallbackIds.forEach((name) => {
        if (hits.length >= Math.min(limit || 5, 5)) return;
        const a = ATTR_BY_NAME.get(name) || FOOD_BY_NAME.get(name);
        if (!a) return;
        const topic = FOOD_BY_NAME.has(name) ? 'food' : 'attraction';
        if (!hits.some((h) => h.item.id === a.id)) hits.push({ item: a, topic, score: 0.5 });
      });
    }
    return hits;
  }
  function matchStory(query) {
    const q = String(query || '');
    let best = null, bestScore = 0;
    D.stories.forEach((s) => {
      let score = 0;
      if (q.includes(s.location || '__')) score += 4;
      [s.title, s.theme, s.hook, s.narrative].join(' ').split(/\s+/).forEach((w) => { if (w && w.length >= 2 && q.includes(w)) score += 1; });
      if (q.includes('湿地') && /湿地|候鸟/.test(s.theme + s.title)) score += 3;
      if ((q.includes('海盐') || q.includes('盐')) && /盐/.test(s.title + s.theme)) score += 3;
      if (q.includes('串场河') && /串场河/.test(s.title + s.location)) score += 3;
      if (score > bestScore) { bestScore = score; best = s; }
    });
    return bestScore >= 2 ? best : null;
  }
  function buildChatContext(query) {
    const hits = relevantKnowledge(query, 5);
    const lines = hits.map((h) => {
      const it = h.item;
      const parts = [`${it.name}（${it.city || '盐城'}）`, String(it.intro || '').slice(0, 160)];
      if (it.guide && it.guide.hook) parts.push('看点：' + it.guide.hook.slice(0, 150));
      if (h.topic === 'food' && it.culture) parts.push('文化：' + String(it.culture).slice(0, 120));
      if (h.topic === 'attraction' && it.tips) parts.push('提示：' + joinText(it.tips).slice(0, 100));
      return '- ' + parts.filter(Boolean).join('｜');
    }).join('\n');
    const story = matchStory(query);
    return `【盐城本地资料参考（来自「鹤鸣盐城」小程序知识库，仅作事实底稿，不要照抄）】\n${lines}`
      + (story ? `\n【可参考的盐城故事】《${story.title}》：${story.hook || ''} ${story.narrative || ''}` : '');
  }
  function buildChatSystem(userText) {
    const agent = getAgent(state.chat.agent);
    const lens = getLens();
    return `你是「鹤鸣盐城」的盐城四色文化 AI 旅游灵伴「${agent.name}」，角色是「${agent.role || '旅行灵伴'}」，关注 ${agent.focus || '盐城文旅'}，语气${agent.tone || '自然、温暖、清晰'}。
你在公开网页版里陪第一次来盐城或想深入了解盐城的旅客聊天。回答要像一位懂盐城的本地朋友：先直接回应问题，再给具体画面、来历或可执行建议；一般 250—450 字，可用短段落或小列表，不要空话、套话和堆砌形容词。

【盐城四色文化固定口径】盐城四色是「白（海盐文化）、绿（湿地文化）、红（铁军文化）、蓝（海洋文化）」，可对应中国海盐博物馆、丹顶鹤湿地、新四军纪念馆、黄海向海而生。讲四色时必须使用这四个字，不得改写成“白、青、蓝、金”或其它颜色。

${lens.prompt || ''}

${buildChatContext(userText)}

【回答边界】
- 只使用以上资料和通行常识；不编造实时票价、开放时间、预约规则、班次、潮汐、天气或临时活动；涉及时自然提醒“以景区/官方当天最新公告为准”。
- 不要把“资料卡”“检索片段”“权重百分比”等内部说法说出口，要把视角自然融入回答。
- 用户问路线时，给顺路、不过度赶路的安排，提醒远郊之间车程较长，一天不要塞三个远郊。
- 不提供医疗诊断；涉及海鲜过敏、老人小孩出行只给一般性提醒。
- 用简体中文回答，直接输出正文，不要输出 JSON，不要提及系统提示。`;
  }
  function localKnowledgeAnswer(query, agent) {
    const hits = relevantKnowledge(query, 3);
    if (!hits.length) {
      return {
        text: '云端灵伴暂时没有回应。你可以稍后再问一次，或先去「盐·风物」里逛逛盐城的实景点位。',
        note: '云端 AI 暂时繁忙，本条为本地提示，不是 AI 生成。'
      };
    }
    const lines = hits.map((h) => {
      const it = h.item;
      let extra = '';
      if (it.guide && it.guide.hook) extra = ' ' + it.guide.hook;
      else if (h.topic === 'food' && it.culture) extra = ' ' + it.culture;
      return `**${it.name}**（${it.city || '盐城'}）：${it.intro}${extra}`;
    }).join('\n\n');
    return {
      text: `云端灵伴暂时走神了，先给你一段来自「鹤鸣盐城」本地知识库的参考：\n\n${lines}\n\n稍后可以点“重新回答”，让云端 AI 接着为你展开。`,
      note: '云端 AI 暂时繁忙，本条为本地知识卡，不是云端 AI 生成。'
    };
  }

  /* ---------------- HOME ---------------- */
  function homeHtml() {
    const lens = getLens();
    const stories = D.stories.slice(0, 3).map((s, i) => storyCardHtml(s, D.stories.indexOf(s), i + 1)).join('');
    const lensCards = D.lens.map((p) => `
      <button class="lens-card${p.id === state.lens ? ' active' : ''}" type="button" data-action="set-lens" data-lens="${attr(p.id)}">
        <span class="mark">${esc(p.mark)}</span>
        <strong>${esc(p.label)}</strong>
        <span>${esc(p.desc)}</span>
      </button>`).join('');
    const weights = (lens.weightTags || []).map((w) => `
      <div class="weight-row">
        <div class="weight-top"><span>${esc(w.label)}</span><b>${esc(w.percent)}%</b></div>
        <div class="weight-bar"><i style="width:${Number(w.percent) || 0}%"></i></div>
      </div>`).join('');
    const colourCards = COLOURS.map((c) => `
      <a class="colour-card" href="#/explore?q=${encodeURIComponent(c.q)}">
        ${imgTag(c.img, c.title, '', FALLBACK_IMG)}
        <span class="colour-mark">${esc(c.mark)}</span>
        <div class="colour-info">
          <small>${esc(c.en)}</small>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.desc)}</p>
          <span class="go">去风物里看看 <span>→</span></span>
        </div>
      </a>`).join('');
    const personaCards = HOME_PERSONAS.map((p) => {
      const agent = getAgent(p.agent);
      const persona = AGENT_PERSONA[p.agent] || {};
      return `
        <article class="persona-card">
          <div class="persona-top">
            <div class="persona-avatar">${imgTag(AGENT_IMG[p.agent], p.name, '', AGENT_IMG['rock-goat'])}</div>
            <div><h3>${esc(p.name)}</h3><span>${esc(p.title)}</span></div>
          </div>
          <p class="persona-quote">“${esc(p.quote)}”</p>
          <p class="persona-focus">擅长：${esc(p.focus)}</p>
          <div class="persona-actions">
            <button class="btn" type="button" data-action="persona-trip" data-agent="${attr(p.agent)}">请 TA 帮我排路线 <span class="arrow">→</span></button>
            <button class="text-btn" type="button" data-action="persona-chat" data-agent="${attr(p.agent)}">先问一句</button>
          </div>
        </article>`;
    }).join('');
    const tripResultHint = state.trip.result ? `<p style="font-size:12px;color:var(--muted);margin:8px 0 0">上次规划：${esc(state.trip.result.title || '我的盐城行程')}（已保存在本机）</p>` : '';
    return `
      <div class="page-enter">
        <section class="hero">
          <div class="hero-bg" style="background-image:url('${attr(FALLBACK_IMG)}')"></div>
          <div class="hero-inner">
            <div class="hero-copy">
              <div class="hero-kicker"><span class="dot"></span>盐城 · 四色文化 AI 旅游灵伴</div>
              <h1>把盐城<br>讲成一首<span class="accent">鹤鸣</span>。</h1>
              <p class="hero-sub">AI 行程规划 · 旅行手记<br>从黄海湿地的第一缕日出出发。</p>
              <div class="hero-actions">
                <a class="btn btn-sun" href="#/explore">先逛风物，再排路线 <span class="arrow">→</span></a>
                <a class="btn btn-ghost-light" href="#/journal">写一篇盐城旅记</a>
              </div>
              <div class="hero-tags"><span>33 个实景点位</span><span>12 道盐城味道</span><span>3 位 AI 灵伴</span><span>云端模型实时生成</span></div>
            </div>
            <div class="hero-side">
              <div class="hero-stamp">盐</div>
              <div class="hero-ai-card"><span class="pulse"></span><div><b>AI 灵伴在线</b><small>OpenCSG 云端模型 · 实时生成</small></div></div>
            </div>
          </div>
        </section>

        <section class="section" id="aiMoments">
          <div class="container">
            <div class="section-head center">
              <div class="eyebrow center">ONE TRIP · TWO AI MOMENTS</div>
              <h2>让 AI 陪你走完一趟盐城</h2>
              <p>不是把景点堆成清单，而是先听懂你想怎么玩，再排出一条顺路、有记忆点的路线。</p>
            </div>
            <div class="ai-grid">
              <article class="ai-card ai-card-trip">
                <div class="ai-card-copy">
                  <div class="ai-card-label">AI ITINERARY · AI 行程</div>
                  <h3>把想去的风物，<br>排成一条顺路的线。</h3>
                  <p>先逛风物加进清单，也可以直接告诉我几天、和谁一起、想吃什么。AI 会按天排好时间、交通与美食节奏。</p>
                  <ul>
                    <li>严格按你选的天数排，不硬塞景点</li>
                    <li>远郊一天最多一个，路线尽量不折返</li>
                    <li>把这一趟的文化记忆，收进一句口诀</li>
                  </ul>
                  <a class="btn btn-primary" href="#/trip">开始排行程 <span class="arrow">→</span></a>
                  ${tripResultHint}
                </div>
                <div class="ai-card-visual">
                  ${imgTag('assets/thumbs/scenic-collab/yancheng_tiaozini.jpg', '条子泥湿地', '', FALLBACK_IMG)}
                  <div class="mini-plan">
                    <b>2 天 1 夜 · 与鹤同行</b>
                    <div class="mp-row"><i></i>09:00 丹顶鹤湿地</div>
                    <div class="mp-row"><i></i>12:30 东台鱼汤面</div>
                    <div class="mp-row"><i></i>15:00 条子泥看潮汐</div>
                  </div>
                </div>
              </article>
              <article class="ai-card ai-card-journal">
                <div class="journal-stamp"><span><b>旅</b>记</span></div>
                <div class="ai-card-copy">
                  <div class="ai-card-label crane">AI JOURNAL · AI 旅记</div>
                  <h3>把这一天，<br>写成一张盐城明信片。</h3>
                  <p>选几张照片、写一句心情，AI 帮你写成一封有画面、有温度的盐城旅记，还附一句祝福。</p>
                  <ul>
                    <li>照片只在本机预览，不上传服务器</li>
                    <li>可挑地点、心情与同行的人</li>
                    <li>生成后可一键复制文字</li>
                  </ul>
                  <a class="btn" href="#/journal">开始写旅记 <span class="arrow">→</span></a>
                </div>
                <div class="wave-line"></div>
              </article>
            </div>
          </div>
        </section>

        <section class="section lens-section" id="lensSection">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">CITY LENS · 城市观察视角</div>
                <h2>你想怎么看盐城？</h2>
                <p>选一个视角，AI 会把讲述的侧重点交给你：是先看湿地、读海盐，还是看城市产业与烟火日常。不是换滤镜，是换讲述的侧重点。</p>
              </div>
              <div class="lens-current">当前视角 <b>${esc(lens.mark)} · ${esc(lens.label)}</b></div>
            </div>
            <div class="lens-grid">${lensCards}</div>
            <div class="lens-panel">
              <div>
                <div class="weights-title">这个视角给 AI 的讲述侧重（六维权重）</div>
                <div class="weights">${weights}</div>
              </div>
              <div class="lens-panel-side">
                <p>权重只决定“先讲什么、讲多深”；每一段回答仍由云端 AI 根据你的问题现场生成，不会拿固定模板替换回答。</p>
                <button class="btn btn-primary" type="button" data-action="ask-lens">带着这个视角去问灵伴 <span class="arrow">→</span></button>
              </div>
            </div>
          </div>
        </section>

        <section class="section" id="coloursSection">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">FOUR COLOURS · 四色盐城</div>
                <h2>一座城，四种颜色</h2>
                <p>白是海盐的结晶，绿是湿地的生灵，红是铁军的记忆，蓝是向海而生的日常。点一张，去风物里找同色的盐城。</p>
              </div>
              <a class="link-more" href="#/discover">看四色故事全文 <span>→</span></a>
            </div>
            <div class="colours-grid">${colourCards}</div>
          </div>
        </section>

        <section class="section persona-section">
          <div class="container">
            <div class="section-head center">
              <div class="eyebrow light center">THREE COMPANIONS · 三位灵伴</div>
              <h2>不是三个按钮，是三个看盐城的视角</h2>
              <p>丹顶鹤带你走进湿地，勺嘴鹬给你讲海盐与铁军，麋鹿知道哪家早餐摊起得最早。</p>
            </div>
            <div class="persona-grid">${personaCards}</div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">SALT CITY STORIES · 盐城故事</div>
                <h2>先听一段盐城，再决定怎么出发</h2>
                <p>每个故事只讲清一件事：湿地为什么是候鸟的家、盐城为什么因盐而生、一条河如何改变一座城。</p>
              </div>
              <a class="link-more" href="#/discover">查看全部 ${D.stories.length} 篇故事 <span>→</span></a>
            </div>
            <div class="stories-grid">${stories}</div>
          </div>
        </section>

        <section class="section tight">
          <div class="container">
            <div class="journal-teaser">
              <div class="journal-teaser-copy">
                <div class="eyebrow light">AI TRAVEL JOURNAL · 旅行手记</div>
                <h2>把这一天，<br>写成一张盐城明信片。</h2>
                <p>旅行结束后，最怕的是“去过，但说不出来”。写下地点、心情和同行的人，让 AI 帮你把这一天的风、光和心情留在纸上。</p>
                <a class="btn btn-sun" href="#/journal">开始写旅记 <span class="arrow">→</span></a>
              </div>
              <div class="journal-teaser-visual">
                ${imgTag('assets/thumbs/scenic-collab/yancheng_shuijie.jpg', '盐镇水街', '', FALLBACK_IMG)}
                <div class="postcard">
                  <small>YANCHENG · POSTCARD</small>
                  <b>把盐城的风，<br>写进今天。</b>
                  <span>—— 鹤鸣盐城 · AI 旅记</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>`;
  }

  /* ---------------- DISCOVER ---------------- */
  function discoverHtml() {
    const rows = COLOUR_ROWS.map((r) => `
      <article class="colour-row">
        <div class="colour-row-media">
          ${imgTag(r.img, r.title, '', FALLBACK_IMG)}
          <span class="big-mark">${esc(r.mark)}</span>
        </div>
        <div class="colour-row-body">
          <div class="eyebrow">${esc(r.en)}</div>
          <h2>${esc(r.title)}</h2>
          ${r.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
          <ul class="fact-list">${r.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          <a class="btn btn-ghost btn-sm" href="#/explore?q=${encodeURIComponent(r.q)}">${esc(r.cta)} <span class="arrow">→</span></a>
        </div>
      </article>`).join('');
    const visibleStories = state.discover.storiesAll ? D.stories : D.stories.slice(0, 6);
    const stories = visibleStories.map((s, i) => storyCardHtml(s, D.stories.indexOf(s), D.stories.indexOf(s) + 1)).join('');
    const personas = HOME_PERSONAS.map((p) => {
      const persona = AGENT_PERSONA[p.agent] || {};
      return `
        <article class="persona-card">
          <div class="persona-top">
            <div class="persona-avatar">${imgTag(AGENT_IMG[p.agent], p.name, '', AGENT_IMG['rock-goat'])}</div>
            <div><h3>${esc(p.name)}</h3><span>${esc(p.title)}</span></div>
          </div>
          <p class="persona-quote">“${esc(p.quote)}”</p>
          <p class="persona-focus">擅长：${esc(p.focus)}</p>
          <div class="persona-actions">
            <button class="btn" type="button" data-action="persona-trip" data-agent="${attr(p.agent)}">请 TA 帮我排路线 <span class="arrow">→</span></button>
            <button class="text-btn" type="button" data-action="persona-chat" data-agent="${attr(p.agent)}">先问一句</button>
          </div>
        </article>`;
    }).join('');
    const routes = D.routeTemplates.map((t, i) => `
      <article class="route-mini">
        <div class="route-mini-img">
          ${imgTag(t.image, t.title, '', FALLBACK_IMG)}
          <span class="days">${esc(t.days)}</span>
        </div>
        <div class="route-mini-body">
          <span class="tag">${esc(t.no)} · ${esc(t.tag)}</span>
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.copy)}</p>
          <button class="btn btn-ghost btn-sm" type="button" data-action="use-template" data-index="${i}">用这条灵感排行程 <span class="arrow">→</span></button>
        </div>
      </article>`).join('');
    return `
      <div class="page-enter">
        <section class="page-hero" data-mark="发">
          <div class="container">
            <div class="eyebrow">SALT CITY DISCOVERY · 盐·发现</div>
            <h1>一座城，四种颜色；<br>三位灵伴，带你看盐城。</h1>
            <p>盐城不只有一种打开方式。先读四色故事，再挑一条灵感路线，或者直接让灵伴从你最好奇的那一部分讲起。</p>
            <div class="hero-stats">
              <div><b>${D.attractions.length}</b><span>个实景点位</span></div>
              <div><b>${D.foods.length}</b><span>道盐城味道</span></div>
              <div><b>${D.stories.length}</b><span>篇城市故事</span></div>
              <div><b>${D.lens.length}</b><span>种观察视角</span></div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-head">
              <div class="eyebrow">FOUR COLOURS · 四色盐城</div>
              <h2>先读懂这座城，再决定去哪</h2>
              <p>白、绿、红、蓝不是四张海报，而是盐城四条相互交织的线索：海盐给了城市名字，湿地给了城市呼吸，铁军给了城市骨气，海洋给了城市未来。</p>
            </div>
            <div class="colour-rows">${rows}</div>
          </div>
        </section>

        <section class="section lens-section">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">THREE COMPANIONS · 三位灵伴</div>
                <h2>选一位灵伴，陪你聊盐城</h2>
                <p>每位灵伴关注的重点不同，回答的语气也不同。你可以让 TA 排路线，也可以先问一个具体的问题。</p>
              </div>
              <button class="btn btn-ghost btn-sm" type="button" data-action="open-chat">直接去问灵伴 <span class="arrow">→</span></button>
            </div>
            <div class="persona-grid">${personas}</div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">SALT CITY STORIES · 盐城故事</div>
                <h2>${D.stories.length} 篇短故事，讲清盐城的来路</h2>
                <p>每篇只回答一个问题。点开任意一篇，可以读完再让 AI 灵伴接着讲。</p>
              </div>
              ${state.discover.storiesAll && D.stories.length > 6 ? `<button class="link-more" type="button" data-action="toggle-stories">收起故事 ↑</button>` : ''}
            </div>
            <div class="stories-grid all">${stories}</div>
            ${D.stories.length > 6 && !state.discover.storiesAll ? `<div style="text-align:center;margin-top:24px"><button class="btn btn-ghost" type="button" data-action="toggle-stories">展开更多故事 ↓</button></div>` : ''}
          </div>
        </section>

        <section class="section lens-section">
          <div class="container">
            <div class="section-head split">
              <div>
                <div class="eyebrow">ROUTE INSPIRATION · 灵感路线</div>
                <h2>九条盐城灵感路线，一键交给 AI 排</h2>
                <p>每条路线只给一个主题和方向，点“用这条灵感排行程”，AI 会根据你的天数和视角重新安排顺路顺序。</p>
              </div>
              <a class="link-more" href="#/trip">直接去 AI 行程 <span>→</span></a>
            </div>
            <div class="discover-routes">${routes}</div>
            <div class="cta-band">
              <div><h3>不知道怎么选？先让灵伴陪你聊两句。</h3><p>告诉它你有几天、和谁一起、最想看什么，它会先给你一个方向，再帮你排路线。</p></div>
              <button class="btn" type="button" data-action="open-chat">去问灵伴 <span class="arrow">→</span></button>
            </div>
          </div>
        </section>
      </div>`;
  }
  function storyCardHtml(s, index, num) {
    return `
      <button class="story-card" type="button" data-action="open-story" data-index="${index}">
        <span class="story-num">${pad(num || index + 1)}</span>
        <span class="chip">${esc(s.theme || '盐城故事')}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.hook || s.narrative || '')}</p>
        <span class="read">听这段盐城故事 <span>→</span></span>
      </button>`;
  }

  /* ---------------- EXPLORE ---------------- */
  function exploreFiltered() {
    const q = state.explore.q.trim().toLowerCase();
    let list = state.explore.tab === 'foods' ? D.foods.slice() : D.attractions.slice();
    if (state.explore.city !== '全部') list = list.filter((x) => x.city === state.explore.city);
    if (state.explore.tab === 'attractions' && state.explore.cat !== '全部') list = list.filter((x) => x.category === state.explore.cat);
    if (q) {
      list = list.filter((x) => {
        const hay = [x.name, x.city, x.intro, x.tags ? x.tags.join(' ') : '', x.culture || '', x.taste || '', joinText(x.suitableFor), x.guide ? x.guide.hook : ''].join(' ').toLowerCase();
        return q.split(/\s+/).every((word) => !word || hay.includes(word));
      });
    }
    return list;
  }
  function spotCardHtml(item, type) {
    const isFood = type === 'food';
    const added = isSelected(type, item.id);
    const badge = isFood ? '盐城味道' : (CAT_LABEL[item.category] || '盐城风物');
    const foot = isFood
      ? (item.taste ? `口味：${item.taste}` : '盐城本地味道')
      : (item.duration ? `建议停留：${item.duration}` : '盐城实景点位');
    return `
      <article class="spot-card">
        <a class="spot-media" href="#/spot/${type}/${attr(item.id)}" aria-label="${attr(item.name)}">
          ${imgTag(item.image, item.name, '', FALLBACK_IMG)}
          <span class="badge">${esc(badge)}</span>
          <span class="city-tag">${esc(item.city || '盐城')}</span>
        </a>
        <button class="spot-add js-add-btn${added ? ' added' : ''}" type="button" data-action="add-item" data-type="${type}" data-id="${attr(item.id)}" aria-label="${added ? '从行程清单移除' : '加入行程清单'}">${added ? '✓' : '+'}</button>
        <div class="spot-card-body">
          <h3><a href="#/spot/${type}/${attr(item.id)}">${esc(item.name)}</a></h3>
          <p>${esc(item.intro)}</p>
          <div class="spot-card-foot">
            <span>${esc(foot)}</span>
            <a class="go" href="#/spot/${type}/${attr(item.id)}">看详情 →</a>
          </div>
        </div>
      </article>`;
  }
  function exploreGridHtml() {
    const list = exploreFiltered();
    if (!list.length) {
      return `<div class="empty-state" style="grid-column:1/-1"><b>暂时没有找到匹配的风物</b>换个关键词，或点“全部”看看盐城的其他角落。</div>`;
    }
    return list.map((item) => spotCardHtml(item, state.explore.tab === 'foods' ? 'food' : 'attraction')).join('');
  }
  function exploreMetaHtml() {
    const list = exploreFiltered();
    const total = state.explore.tab === 'foods' ? D.foods.length : D.attractions.length;
    const label = state.explore.tab === 'foods' ? '道盐城味道' : '个盐城实景点位';
    const lens = getLens();
    return `<p>找到 <b>${list.length}</b> / ${total} ${label}${state.explore.q ? ` · 搜索“${esc(state.explore.q)}”` : ''}</p>
      <p style="display:flex;align-items:center;gap:6px">当前城市视角：<b>${esc(lens.mark)} · ${esc(lens.label)}</b> <button type="button" data-action="jump-lens" style="border:none;background:none;color:var(--crane);font-size:12.5px;padding:0">切换</button></p>`;
  }
  function exploreFilterRowsHtml() {
    const isFood = state.explore.tab === 'foods';
    const cities = isFood ? FOOD_CITY_LIST : CITY_LIST;
    const cityRow = `
      <div class="filter-row"><span>区域</span>${cities.map((c) => `<button class="filter-chip${state.explore.city === c ? ' active' : ''}" type="button" data-action="filter-chip" data-key="city" data-value="${attr(c)}">${esc(c)}</button>`).join('')}</div>`;
    const cats = CAT_LIST.map((c) => ({ value: c, label: c === '全部' ? '全部' : CAT_LABEL[c] }));
    const catRow = isFood ? '' : `<div class="filter-row"><span>类型</span>${cats.map((c) => `<button class="filter-chip${state.explore.cat === c.value ? ' active' : ''}" type="button" data-action="filter-chip" data-key="cat" data-value="${attr(c.value)}">${esc(c.label)}</button>`).join('')}</div>`;
    return cityRow + catRow;
  }
  function exploreHtml() {
    const isFood = state.explore.tab === 'foods';
    return `
      <div class="page-enter">
        <section class="page-hero" data-mark="风">
          <div class="container">
            <div class="eyebrow">SALT CITY TREASURES · 盐·风物</div>
            <h1>盐城的风景与味道，<br>先逛，再让 AI 帮你排路。</h1>
            <p>${D.attractions.length} 个实景点位、${D.foods.length} 道盐城味道。看到想去的就点“＋”加进清单，AI 会在行程里顺着路线安排它们。</p>
          </div>
        </section>
        <div class="explore-toolbar">
          <div class="container">
            <div class="explore-toolbar-row">
              <div class="tabs" role="tablist" aria-label="风物分类">
                <button class="tab-btn${!isFood ? ' active' : ''}" type="button" data-action="switch-tab" data-tab="attractions">景点<small>${D.attractions.length}</small></button>
                <button class="tab-btn${isFood ? ' active' : ''}" type="button" data-action="switch-tab" data-tab="foods">美食<small>${D.foods.length}</small></button>
              </div>
              <div class="search-box">
                <input id="exploreSearch" type="search" placeholder="${isFood ? '搜一搜鱼汤面、八大碗、鸡蛋饼…' : '搜一搜丹顶鹤、海盐博物馆、夜市…'}" value="${attr(state.explore.q)}" aria-label="搜索盐城风物">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
              </div>
            </div>
            <div class="filter-rows" id="exploreFilters">${exploreFilterRowsHtml()}</div>
          </div>
        </div>
        <section class="container">
          <div class="explore-meta" id="exploreMeta">${exploreMetaHtml()}</div>
          <div class="card-grid" id="exploreGrid">${exploreGridHtml()}</div>
        </section>
      </div>`;
  }
  function updateExploreGridOnly() {
    const grid = $id('exploreGrid');
    if (grid) grid.innerHTML = exploreGridHtml();
    const meta = $id('exploreMeta');
    if (meta) meta.innerHTML = exploreMetaHtml();
  }

  /* ---------------- DETAIL ---------------- */
  function galleryFor(item) {
    const list = [{ url: item.image, credit: item.imageCredit || '' }];
    (item.photos || []).forEach((p) => {
      if (p && p.url && p.url !== item.image && list.length < 5) list.push({ url: p.url, credit: p.credit || item.imageCredit || '' });
    });
    return list;
  }
  function detailHtml(type, id) {
    const item = getItem(type, id);
    if (!item) {
      return `<div class="page-enter"><div class="container" style="padding:70px 0"><div class="empty-state"><b>没有找到这个点位</b>它可能已经被移出清单，回到「盐·风物」看看其他盐城风物吧。<div style="margin-top:16px"><a class="btn btn-primary" href="#/explore">返回盐·风物</a></div></div></div></div>`;
    }
    const isFood = type === 'food';
    const gallery = galleryFor(item);
    const idx = Math.min(Math.max(state.detail.index || 0, 0), gallery.length - 1);
    const current = gallery[idx];
    const added = isSelected(type, item.id);
    const lens = getLens();
    const chips = Array.from(new Set((isFood
      ? [item.city || '盐城', ...(item.tags || []).slice(0, 3)]
      : [CAT_LABEL[item.category] || '盐城风物', item.city || '盐城', ...(item.tags || []).slice(0, 3)]
    ).filter(Boolean)));
    const thumbs = gallery.map((g, i) => `
      <button class="gallery-thumb${i === idx ? ' active' : ''}" type="button" data-action="gallery" data-index="${i}" aria-label="查看第 ${i + 1} 张实景图">
        ${imgTag(g.url, item.name + ' 实景图 ' + (i + 1), '', item.image)}
      </button>`).join('');
    const metaBoxes = isFood ? [
      { label: '口味', value: item.taste || '盐城本地味' },
      { label: '适合', value: joinText(item.suitableFor) || '本地风味体验' },
      { label: '片区', value: item.city || '盐城' }
    ] : [
      { label: '建议停留', value: item.duration || '半天' },
      { label: '适合人群', value: joinText(item.suitableFor) || '所有旅行者' },
      { label: '最佳时段', value: visitTimeLabel(item.preferredVisit) || '全年皆宜' }
    ];
    const guide = !isFood && item.guide ? item.guide : null;
    const guideSpots = guide && guide.spots && guide.spots.length ? `
      <div class="detail-block" style="margin-top:0">
        <h2>走进馆内 / 园中，看这几处</h2>
        <div class="guide-spots">
          ${guide.spots.map((s) => `<div class="guide-spot"><b>${esc(s.name)}</b>${s.look ? `<p>${esc(s.look)}</p>` : ''}${s.story ? `<p>${esc(s.story)}</p>` : ''}</div>`).join('')}
        </div>
      </div>` : '';
    const mainText = isFood ? `
      ${item.culture ? `<div class="hook-box"><p>${esc(item.culture)}</p></div>` : ''}
      <div class="detail-block">
        <h2>这道味道的来历</h2>
        <p>${esc(item.intro)}</p>
        ${item.culture && item.intro.includes(item.culture) ? '' : ''}
        ${item.taste ? `<p><strong>口感与吃法：</strong>${esc(item.taste)}</p>` : ''}
        ${item.suitableFor ? `<p><strong>适合这样吃：</strong>${esc(joinText(item.suitableFor))}</p>` : ''}
        <div class="tag-list" style="margin-top:14px">${(item.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      </div>` : `
      ${guide && guide.hook ? `<div class="hook-box"><p>${esc(guide.hook)}</p></div>` : ''}
      <div class="detail-block">
        <h2>为什么值得来</h2>
        <p>${esc(item.intro)}</p>
        ${item.tips ? `<p><strong>游玩提示：</strong>${esc(joinText(item.tips))}</p>` : ''}
        ${item.transport ? `<p><strong>怎么到达：</strong>${esc(joinText(item.transport))}</p>` : ''}
        ${item.suitableFor ? `<p><strong>适合这样的你：</strong>${esc(joinText(item.suitableFor))}</p>` : ''}
        <div class="tag-list" style="margin-top:14px">${(item.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      </div>`;
    const sideBlock = isFood ? `
      <div class="detail-block">
        <h2>本地人怎么推荐</h2>
        <p>${esc(item.intro)}</p>
        ${item.city ? `<p><strong>哪里能找到：</strong>${esc(item.city)}的早餐铺、老街小店或本地餐馆都可能遇见它；具体营业时间以商家当天为准。</p>` : ''}
        <p><strong>搭配建议：</strong>可以把这道味道加进你的行程清单，AI 会把它安排在顺路的用餐时段，而不用专程折返。</p>
      </div>` : `
      <div class="detail-block">
        <h2>游览小贴士</h2>
        <p>${esc(joinText(item.tips) || '建议提前查看景区官方公告，预留充足时间慢慢游览；节假日尽量错峰出行。')}</p>
        ${item.preferredVisit ? `<p><strong>推荐时段：</strong>${esc(joinText(item.preferredVisit))}</p>` : ''}
        <p><strong>行前提醒：</strong>开放时间、票价、预约方式与临时活动以景区官方最新公告为准；湿地类点位请保持安静，不投喂、不追赶野生动物。</p>
      </div>`;
    const relatedPool = isFood ? D.foods.filter((f) => f.id !== item.id) : D.attractions.filter((a) => a.id !== item.id && a.category === item.category);
    const related = (relatedPool.length >= 3 ? relatedPool : (isFood ? D.foods.filter((f) => f.id !== item.id) : D.attractions.filter((a) => a.id !== item.id))).slice(0, 3);
    const relatedHtml = related.map((r) => spotCardHtml(r, isFood ? 'food' : 'attraction')).join('');
    return `
      <div class="page-enter">
        <div class="container detail-wrap">
          <a class="breadcrumb" href="#/explore">← 返回盐·风物</a>
          <div class="detail-top">
            <div class="detail-gallery">
              <div class="detail-gallery-main" data-action="open-lightbox" title="点击放大">
                ${imgTag(current.url, item.name, '', item.image)}
                <span class="gallery-zoom">点击放大</span>
                ${current.credit ? `<span class="gallery-credit">图源：${esc(current.credit)}</span>` : ''}
              </div>
              ${gallery.length > 1 ? `<div class="gallery-thumbs">${thumbs}</div>` : ''}
            </div>
            <div class="detail-info">
              <div class="chips">${chips.map((c, i) => `<span class="chip ${i === 0 ? (isFood ? 'sun' : 'salt') : ''}">${esc(c)}</span>`).join('')}</div>
              <h1>${esc(item.name)}</h1>
              <p class="lead">${esc(item.intro)}</p>
              <div class="detail-meta">
                ${metaBoxes.map((m) => `<div class="meta-box"><small>${esc(m.label)}</small><b>${esc(m.value)}</b></div>`).join('')}
              </div>
              <div class="detail-actions">
                <button class="btn btn-primary js-add-btn${added ? ' added' : ''}" type="button" data-action="add-item" data-type="${type}" data-id="${attr(item.id)}">${added ? '✓ 已加入行程清单' : '＋ 加入我的行程'}</button>
                <button class="btn btn-ghost" type="button" data-action="ask-spot" data-type="${type}" data-id="${attr(item.id)}">问灵伴讲给我听 <span class="arrow">→</span></button>
              </div>
              <div class="detail-note">AI 讲解会按你当前选择的「${esc(lens.mark)} · ${esc(lens.label)}」视角来展开，可以继续追问。</div>
            </div>
          </div>

          <div class="detail-sections">
            ${mainText}
            ${sideBlock}
          </div>
          ${guideSpots ? `<div class="detail-sections" style="grid-template-columns:1fr;margin-top:18px">${guideSpots}</div>` : ''}
          <p class="credit-line">实景图与文字资料来自「鹤鸣盐城」小程序知识库与公开素材库${item.imageCredit ? `；封面图源：${item.imageCredit}` : ''}。开放时间、票价与预约信息请以官方最新公告为准。</p>

          <section class="related-section">
            <h2>${isFood ? '再尝尝这些盐城味道' : '顺路再看看'}</h2>
            <div class="card-grid" style="padding-bottom:0">${relatedHtml}</div>
          </section>
        </div>
      </div>`;
  }
  function syncGalleryDom(index) {
    const item = getItem(state.route.type, state.route.id);
    if (!item) return;
    const gallery = galleryFor(item);
    const safe = Math.min(Math.max(index, 0), gallery.length - 1);
    state.detail.index = safe;
    const main = qs('.detail-gallery-main');
    if (main) {
      const img = qs('img', main);
      if (img) {
        img.dataset.failed = '';
        img.src = gallery[safe].url;
        img.dataset.fallback = item.image;
      }
      const credit = qs('.gallery-credit', main);
      if (credit) credit.textContent = gallery[safe].credit ? '图源：' + gallery[safe].credit : '';
      else if (gallery[safe].credit) {
        const span = document.createElement('span'); span.className = 'gallery-credit'; span.textContent = '图源：' + gallery[safe].credit; main.appendChild(span);
      }
    }
    qsa('.gallery-thumb').forEach((b, i) => b.classList.toggle('active', i === safe));
  }

  /* ---------------- TRIP PLANNER ---------------- */
  function templateForDays(t) {
    return /2天|两天|2日/.test(t.days) ? 2 : /3天|三天|3日/.test(t.days) ? 3 : 1;
  }
  function tripTemplatesForLens() {
    const ids = LENS_TPL_IDS[state.lens] || LENS_TPL_IDS.balanced;
    const list = ids.map((id) => D.routeTemplates.find((t) => t.id === id)).filter(Boolean);
    return (list.length ? list : D.routeTemplates).slice(0, 6);
  }
  function selectedChipsHtml() {
    const items = selectedItems();
    const chips = items.attractions.map((a) => `<span class="sel-chip">${esc(a.name)}<button type="button" data-action="remove-selected" data-type="attraction" data-id="${attr(a.id)}" aria-label="移除 ${attr(a.name)}">×</button></span>`)
      .concat(items.foods.map((f) => `<span class="sel-chip food">${esc(f.name)}<button type="button" data-action="remove-selected" data-type="food" data-id="${attr(f.id)}" aria-label="移除 ${attr(f.name)}">×</button></span>`));
    if (!chips.length) return `<div class="empty-mini">还没选风物。可以先去「盐·风物」点几个想去的景点或想吃的味道；不想选，也可以直接在下面告诉我你的想法。</div>`;
    return chips.join('');
  }
  function tripEmptyHtml() {
    const templates = tripTemplatesForLens().map((t) => {
      const idx = D.routeTemplates.findIndex((x) => x.id === t.id);
      return `
        <button class="tpl-card" type="button" data-action="use-template" data-index="${idx}">
          ${imgTag(t.image, t.title, '', FALLBACK_IMG)}
          <span class="tpl-info"><small>${esc(t.no)} · ${esc(t.tag)} · ${esc(t.days)}</small><b>${esc(t.title)}</b><span>${esc(t.copy)}</span></span>
        </button>`;
    }).join('');
    return `
      <div class="trip-empty">
        <div class="trip-empty-head">
          <div>
            <div class="eyebrow">ROUTE INSPIRATION · 灵感路线</div>
            <h2>还没想好怎么走？先挑一条灵感</h2>
            <p>点任意一条，会把主题和天数填进左侧，你可以再改一句话，然后让 AI 重新排路。</p>
          </div>
          <span class="ai-live-badge"><i></i>云端 AI 现场生成</span>
        </div>
        <div class="trip-templates">${templates}</div>
      </div>`;
  }
  function tripLoadingHtml() {
    return `
      <div class="trip-loading" role="status" aria-live="polite">
        <div class="loader-orbit"></div>
        <h3>灵伴正在为你排这一趟盐城</h3>
        <p id="tripLoadingText">${esc(TRIP_STEPS[0])}</p>
        <div class="skeleton-lines"><i></i><i></i><i></i></div>
      </div>`;
  }
  function tripResultHtml(res, fallback) {
    const days = Array.isArray(res.days) ? res.days : [];
    const active = Math.min(Math.max(state.trip.activeDay || 0, 0), Math.max(days.length - 1, 0));
    const day = days[active] || { day: active + 1, theme: '', spots: [] };
    const tabs = days.length > 1 ? `<div class="day-tabs" role="tablist">${days.map((d, i) => `<button class="day-tab${i === active ? ' active' : ''}" type="button" data-action="day-tab" data-day="${i}">Day ${i + 1} · ${esc(d.theme || '盐城一日')}</button>`).join('')}</div>` : '';
    const items = (day.spots || []).map((s) => {
      const t = normalizeType(s.type);
      return `
        <div class="tl-item type-${t}">
          <div class="tl-time">${esc(s.time || '—')}</div>
          <div class="tl-axis"><span class="tl-dot">${typeMark(t)}</span></div>
          <div class="tl-body">
            <div class="tl-title-row"><b>${esc(s.name)}</b><span class="tl-type">${typeLabel(t)}</span>${s.duration ? `<span class="tl-duration">${esc(s.duration)}</span>` : ''}</div>
            ${s.reason ? `<p>${esc(s.reason)}</p>` : ''}
            ${s.tip ? `<p class="tl-tip">${esc(s.tip)}</p>` : ''}
          </div>
        </div>`;
    }).join('');
    const memory = res.memory || {};
    const missing = Array.isArray(res._missingSelected) ? res._missingSelected : [];
    const lens = getLens();
    return `
      ${fallback ? `<div class="trip-error" style="background:#fffaf0;border-color:#f0dfbd;color:#7b5b1c">云端 AI 暂时繁忙，当前展示的是**本地保底参考行程**，不是 AI 现场生成。可以稍后点“重新生成”再试一次。</div>` : ''}
      ${missing.length ? `<div class="trip-error">已选清单里的「${esc(missing.join('、'))}」没有排进这版行程。可以点下方“重新生成”，或在左侧补充一句“务必包含这些点位”。</div>` : ''}
      <article class="trip-result-card">
        <div class="trip-result-head">
          <div class="trip-result-top">
            <div>
              <div class="eyebrow" style="margin-bottom:9px">AI GENERATED ITINERARY · 自动保存在本机</div>
              <h2>${esc(res.title || '我的盐城行程')}</h2>
              <p>${esc(res.summary || '')}</p>
            </div>
            <div class="trip-meta-badges">
              <span class="chip salt">${esc(lens.mark)} · ${esc(lens.label)}</span>
              <span class="chip sun">${days.length} 天${days.length > 1 ? (days.length === 2 ? ' 1 夜' : ' 2 夜') : ''}</span>
              <span class="ai-live-badge${fallback ? ' fallback' : ''}"><i></i>${fallback ? '本地保底' : '云端 AI 实时生成'}</span>
            </div>
          </div>
        </div>
        ${tabs}
        <div class="day-content">
          <div class="day-theme"><span class="dn">DAY ${pad(active + 1)}</span><h3>${esc(day.theme || '盐城慢行')}</h3></div>
          <div class="timeline">${items || '<p style="color:var(--muted)">这一天的安排暂时为空，可以点重新生成。</p>'}</div>
        </div>
        <div class="memory-card">
          <div class="memory-seal"><span>盐城<br>记忆</span></div>
          <div class="memory-body">
            <small>这一趟的文化记忆</small>
            <strong>${esc(memory.mnemonic || '一盐一鹤，读懂盐城')}</strong>
            ${memory.oneLine ? `<p>${esc(memory.oneLine)}</p>` : ''}
            <div class="memory-tags">${(memory.tags || ['海盐文化', '湿地生灵']).slice(0, 5).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          </div>
        </div>
        <div class="trip-tips">
          <h4>出发前的小提醒</h4>
          <ul>${(res.tips && res.tips.length ? res.tips : ['开放时间、门票预约、丹顶鹤放飞场次与条子泥潮汐以景区当天最新公告为准。', '远郊点位之间车程较长，建议留足机动时间，不要一天赶多个远郊。']).slice(0, 6).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="trip-result-actions">
          <span class="adjust-label">不满意？让 AI 微调：</span>
          <button class="adjust-chip" type="button" data-action="adjust-trip" data-q="整体节奏再轻松一点，少走一点路，每天留出休息时间">少走一点路</button>
          <button class="adjust-chip" type="button" data-action="adjust-trip" data-q="多安排一点盐城本地美食，优先本地早餐和湖鲜">多加点美食</button>
          <button class="adjust-chip" type="button" data-action="adjust-trip" data-q="带爸妈出行，节奏慢一点，避免长时间步行和频繁换乘">带爸妈更轻松</button>
          <span class="spacer"></span>
          <button class="btn btn-ghost btn-sm" type="button" data-action="copy-trip">复制行程文字</button>
          <button class="btn btn-primary btn-sm" type="button" data-action="regenerate-trip">重新生成</button>
        </div>
      </article>`;
  }
  function tripAreaHtml() {
    if (state.trip.loading) return tripLoadingHtml();
    let html = '';
    if (state.trip.error) html += `<div class="trip-error">${esc(state.trip.error)}</div>`;
    if (state.trip.result) html += tripResultHtml(state.trip.result, state.trip.fallback);
    else html += tripEmptyHtml();
    return html;
  }
  function tripHtml() {
    const lens = getLens();
    return `
      <div class="page-enter">
        <section class="ai-page-hero" data-mark="程">
          <div class="container">
            <div class="eyebrow light">AI ITINERARY PLANNER · AI 行程规划</div>
            <h1>把想去的风物，排成一条顺路的线。</h1>
            <p>选几个想去的景点和想吃的味道，告诉 AI 你有几天、和谁一起、想怎么玩。它会按天排好时间与顺序，还会把这一趟的文化记忆收进一句口诀。</p>
            <div class="ai-steps">
              <span class="ai-step"><b>1</b>选风物</span>
              <span class="ai-step"><b>2</b>选天数 · 写想法</span>
              <span class="ai-step"><b>3</b>云端 AI 现场生成</span>
            </div>
          </div>
        </section>
        <div class="container">
          <div class="trip-layout">
            <aside class="trip-controls" aria-label="行程条件">
              <div class="control-group">
                <div class="control-label"><span class="n">1</span>已选风物 <span style="font-weight:400;color:var(--muted);margin-left:auto">${selectedCount()} 项</span></div>
                <div class="selected-chips">${selectedChipsHtml()}</div>
              </div>
              <div class="control-group">
                <div class="control-label"><span class="n">2</span>安排几天</div>
                <div class="seg" role="group" aria-label="安排天数">
                  ${[1, 2, 3].map((d) => `<button type="button" class="${state.trip.days === d ? 'active' : ''}" data-action="trip-days" data-days="${d}">${d === 1 ? '1 天' : d === 2 ? '2 天 1 夜' : '3 天 2 夜'}</button>`).join('')}
                </div>
              </div>
              <div class="control-group">
                <div class="control-label"><span class="n">3</span>城市观察视角</div>
                <div class="lens-mini">${D.lens.map((p) => `<button type="button" class="${state.lens === p.id ? 'active' : ''}" data-action="trip-lens" data-lens="${attr(p.id)}">${esc(p.mark)} · ${esc(p.label)}</button>`).join('')}</div>
              </div>
              <div class="control-group">
                <div class="control-label"><span class="n">4</span>用一句话告诉我你的想法</div>
                <textarea id="tripQuery" class="ai-input" rows="4" maxlength="300" placeholder="例如：第一次来盐城，带爸妈两天一夜，不想走太多路，想看丹顶鹤、逛逛水街，想吃鱼汤面和八大碗…">${esc(state.trip.query)}</textarea>
                <div class="quick-prompts">
                  <button class="quick-prompt" type="button" data-action="trip-quick" data-q="第一次来盐城两天一夜，想看丹顶鹤、麋鹿和踩踩滩涂，节奏适中，不要一天赶三个远郊">第一次来两天怎么玩</button>
                  <button class="quick-prompt" type="button" data-action="trip-quick" data-q="带爸妈去盐城两天一夜，节奏慢一点，少走路，安排海盐博物馆、盐镇水街和本地美食">带爸妈轻松玩</button>
                  <button class="quick-prompt" type="button" data-action="trip-quick" data-q="带8岁孩子盐城亲子一日游，想有自然科普，安排科技馆、麋鹿园或荷兰花海">亲子一日游</button>
                  <button class="quick-prompt" type="button" data-action="trip-quick" data-q="只有一天，想逛盐城市区：中国海盐博物馆、盐镇水街、本地早餐和盐城八大碗，晚上看夜景">市区一日暴走</button>
                </div>
              </div>
              <button class="btn btn-generate${state.trip.loading ? ' loading' : ''}" type="button" data-action="generate-trip">${state.trip.loading ? '灵伴正在排行程…' : '✨ 让 AI 为我排盐城行程'}</button>
              <p class="trip-hint">${esc(lens.mark)} · ${esc(lens.label)}视角会作为讲述重点。AI 不编造票价、开放时间与班次，涉及实时信息会提醒你核实。</p>
            </aside>
            <section class="trip-result-area" aria-live="polite">${tripAreaHtml()}</section>
          </div>
          <div class="ai-disclaimer">AI 行程由云端模型实时生成，已自动保存在本机浏览器；开放时间、票价、预约、天气、潮汐与放飞场次请以景区/官方当天最新公告为准。</div>
        </div>
      </div>`;
  }
  function tripToText(res) {
    if (!res) return '';
    const lines = [res.title || '我的盐城行程', '', res.summary || ''];
    (res.days || []).forEach((d, i) => {
      lines.push('', `Day ${i + 1}｜${d.theme || ''}`);
      (d.spots || []).forEach((s) => {
        lines.push(`${s.time || ''}  ${s.name}（${typeLabel(normalizeType(s.type))}${s.duration ? ' · ' + s.duration : ''}）`);
        if (s.reason) lines.push(`  ${s.reason}`);
        if (s.tip) lines.push(`  提示：${s.tip}`);
      });
    });
    if (res.memory) {
      lines.push('', `文化记忆口诀：${res.memory.mnemonic || ''}`);
      if (res.memory.oneLine) lines.push(res.memory.oneLine);
    }
    if (res.tips && res.tips.length) { lines.push('', '小提醒：'); res.tips.forEach((t) => lines.push(`- ${t}`)); }
    lines.push('', '—— 由「鹤鸣盐城」AI 行程规划生成，实时信息请以官方公告为准。');
    return lines.join('\n');
  }
  function buildTripPrompt(days, query, lens, selected) {
    const selectedNames = selected.attractions.map((a) => a.name).concat(selected.foods.map((f) => f.name));
    const selectedText = selectedNames.length ? selectedNames.join('、') : '（用户没有从风物清单里勾选，请根据他的文字需求挑选）';
    const selectedDetails = selected.attractions.concat(selected.foods).map((it) => {
      const kind = FOOD_BY_ID.has(it.id) ? '美食' : '景点';
      return `- ${it.name}（${kind}，${it.city || '盐城'}）：${String(it.intro || '').slice(0, 110)}`;
    }).join('\n');
    const spotNames = D.attractions.map((a) => `${a.name}（${a.city}）`).join('、');
    const foodNames = D.foods.map((f) => `${f.name}（${f.city || '盐城'}）`).join('、');
    const farSpots = ['丹顶鹤湿地', '条子泥', '黄海湿地', '黄海一号公路', '九龙口湿地', '中华麋鹿园', '大丰荷兰花海', '黄海森林公园', '西溪天仙缘景区', '安丰古镇', '大纵湖·东晋水城'];
    const system = `你是「鹤鸣盐城」的 AI 行程规划师，熟悉盐城的地理与四色文化（海盐文化、湿地生灵、铁军记忆、海洋文化）。你的任务是根据用户的天数、已选点位和自然语言需求，排出一条顺路、节奏合理、有文化记忆的盐城行程。

【输出格式】只输出一个合法 JSON 对象，不要输出 Markdown 代码块，不要解释，不要多余文字。结构必须为：
{"title":"行程标题，不超过16字","summary":"2句话概括这条线的主题与节奏，50字以内","days":[{"day":1,"theme":"当天主题，不超过10字","spots":[{"time":"09:00","name":"点位名称","type":"attraction|food|transport|rest","duration":"约2小时","reason":"为什么这样安排，具体、有画面感，40字以内","tip":"实用提醒，没有可留空字符串"}]}],"memory":{"mnemonic":"一句8-14字文化记忆口诀，朗朗上口","tags":["2-4个文化标签"],"oneLine":"一句话说明这趟旅行记住什么，40字以内"},"tips":["2-4条出发前提醒"]}

【硬约束】
1. days 数组长度必须恰好等于 ${days}，第 i 天 day 字段为 i。
2. 用户已选清单里的每一个景点和美食都必须出现在 days 的 spots 中，不得遗漏；如果已选很多，可合理分配到不同天，每天最多 6 个节点。
2.1 用户在自然语言需求里明确点名要去的真实景点或美食（名称在下方点位库中）也必须安排进去，不能只安排已选清单而忽略用户的文字。
3. 每天 3—5 个节点（含美食、休息或交通），时间从 08:00—09:30 开始，节奏不过度紧张；同一餐不要安排两道主食。
4. 远郊点位包括：${farSpots.join('、')}。同一天最多安排 1 个远郊，并给它留足半天；同一天不要同时安排两个方向相反的远郊。
5. 只能使用下面列出的真实盐城景点与美食名称，不要编造景点名、餐厅店名、街区名或演出名：
   - 盐城景点库：${spotNames}
   - 盐城美食库：${foodNames}
6. 不要编造门票价格、开放时间、预约方式、班次、潮汐时刻、天气或临时活动；不确定时在 tip 中写“开放时间/场次以景区当天公告为准”。
7. 用户没有明确要求时，不安排具体酒店、航班、高铁车次或餐厅店名。
8. 语言自然、具体、有盐城味道；reason 说明“为什么这样排”，不要只写“值得去”。

【城市观察视角】
${lens.planPrompt || lens.prompt || ''}

【用户条件】
- 天数：${days} 天${days === 2 ? ' 1 夜' : days === 3 ? ' 2 夜' : ''}
- 用户已选清单：${selectedText}
${selectedDetails ? '已选点位详情：\n' + selectedDetails : ''}
- 用户的自然语言需求：${query || '（没有额外说明，请按所选视角安排一条经典路线）'}`;
    return [
      { role: 'system', content: system },
      { role: 'user', content: `请按上面的要求，为我生成这份 ${days} 天盐城行程。只返回 JSON。` }
    ];
  }
  function normalizeTripResult(obj, days, selected, userQuery) {
    if (!obj || !Array.isArray(obj.days)) throw new Error('AI 返回缺少 days');
    const cleanDays = obj.days.slice().sort((a, b) => (Number(a.day) || 0) - (Number(b.day) || 0)).map((d, i) => ({
      day: i + 1,
      theme: safeText(d.theme) || `第 ${i + 1} 天`,
      spots: (Array.isArray(d.spots) ? d.spots : []).filter((s) => s && s.name).map((s) => ({
        time: safeText(s.time) || '',
        name: safeText(s.name),
        type: normalizeType(s.type),
        duration: safeText(s.duration) || '',
        reason: safeText(s.reason) || '',
        tip: safeText(s.tip) || ''
      })).filter((s) => s.name)
    })).filter((d) => d.spots.length);
    if (cleanDays.length !== days) throw new Error(`AI 返回天数不符（需要 ${days} 天，返回 ${cleanDays.length} 天）`);
    const memory = obj.memory || {};
    const result = {
      title: safeText(obj.title) || `${days} 天盐城行程`,
      summary: safeText(obj.summary) || '按你的天数与心愿，把盐城的风物排成一条顺路的线。',
      days: cleanDays.map((d, i) => Object.assign({}, d, { day: i + 1 })),
      memory: {
        mnemonic: safeText(memory.mnemonic) || '一盐一鹤，读懂盐城',
        oneLine: safeText(memory.oneLine) || safeText(obj.summary) || '',
        tags: Array.isArray(memory.tags) ? memory.tags.map(safeText).filter(Boolean).slice(0, 5) : []
      },
      tips: Array.isArray(obj.tips) ? obj.tips.map(safeText).filter(Boolean).slice(0, 6) : [],
      _fallback: false
    };
    const allText = result.days.map((d) => d.spots.map((s) => s.name).join(' ')).join(' ');
    const selectedNames = selected.attractions.map((a) => a.name).concat(selected.foods.map((f) => f.name));
    const q = String(userQuery || '');
    const mentioned = D.attractions.map((a) => a.name).concat(D.foods.map((f) => f.name)).filter((n) => q.includes(n));
    const requestedNames = Array.from(new Set(selectedNames.concat(mentioned)));
    result._missingSelected = requestedNames.filter((n) => !allText.includes(n));
    return result;
  }
  function buildFallbackTrip(days, query, lensId, selected) {
    const lens = getLens(lensId);
    const defaults = {
      balanced: ['中国海盐博物馆', '盐镇水街', '丹顶鹤湿地', '条子泥', '盐城市博物馆', '大洋湾生态旅游景区', '珠溪古镇（伍佑）', '黄海森林公园', '东台鱼汤面', '盐城八大碗'],
      history: ['中国海盐博物馆', '串场河', '盐镇水街', '新四军纪念馆', '盐城市博物馆', '安丰古镇', '东台鱼汤面', '建湖藕粉圆', '阜宁大糕'],
      city: ['盐城绿色低碳科创园', '盐城市科技馆', '盐城市低空飞行服务中心', '欧风花街', '新弄里', '大洋湾生态旅游景区', '盐城八大碗', '竹林大饭店', '龙冈锅贴'],
      future: ['丹顶鹤湿地', '条子泥', '黄海湿地', '九龙口湿地', '盐城绿色低碳科创园', '通威太阳能科技盐城基地', '盐城环保科技城', '射阳大米', '大纵湖螃蟹'],
      life: ['中国海盐博物馆', '盐镇水街', '竹林大饭店', '农民街夜市', '大洋湾生态旅游景区', '盐城鸡蛋饼', '伍佑糖麻花', '东台鱼汤面', '大纵湖螃蟹']
    };
    let atts = selected.attractions.slice();
    let foods = selected.foods.slice();
    const qText = String(query || '');
    D.attractions.forEach((a) => { if (qText.includes(a.name) && !atts.some((x) => x.id === a.id)) atts.push(a); });
    D.foods.forEach((f) => { if (qText.includes(f.name) && !foods.some((x) => x.id === f.id)) foods.push(f); });
    const defAtts = (defaults[lensId] || defaults.balanced).map((n) => ATTR_BY_NAME.get(n)).filter(Boolean);
    const defFoods = (defaults[lensId] || defaults.balanced).map((n) => FOOD_BY_NAME.get(n)).filter(Boolean);
    if (!atts.length) atts = defAtts.slice(0, Math.min(defAtts.length, days * 2 + 1));
    if (!foods.length) foods = defFoods.slice(0, Math.min(defFoods.length, days + 1));
    if (!foods.length) foods = D.foods.slice(0, days + 1);
    const dayThemes = ['初见盐城 · 读懂来路', '向海而行 · 湿地与风', '慢慢收尾 · 城市烟火'];
    const mnemonicByLens = { balanced: '一盐一鹤，读懂盐城', history: '一河盐运，满城骨气', city: '向绿向新，城在生长', future: '湿地为底，向海而新', life: '早起一碗，夜逛一街' };
    const outDays = [];
    const attQueue = atts.slice();
    const foodQueue = foods.slice();
    for (let i = 0; i < days; i++) {
      const spots = [];
      const a1 = attQueue.shift(); const a2 = attQueue.shift();
      const f1 = foodQueue.shift(); const f2 = foodQueue.shift();
      if (a1) spots.push({ time: '09:00', name: a1.name, type: 'attraction', duration: a1.duration || '约2小时', reason: '上午光线柔和、人流相对少，适合慢慢看这一趟的第一站。', tip: joinText(a1.tips).slice(0, 60) || '开放时间与预约以景区当天公告为准' });
      if (f1) spots.push({ time: '12:30', name: f1.name, type: 'food', duration: '约1小时', reason: '中午尝一道盐城本地味道，顺路补足体力。', tip: '' });
      if (a2) spots.push({ time: '14:30', name: a2.name, type: 'attraction', duration: a2.duration || '约2小时', reason: '下午安排同方向或市区的点位，减少来回折返。', tip: joinText(a2.tips).slice(0, 60) || '园区开放与预约以官方公告为准' });
      if (f2) spots.push({ time: '18:00', name: f2.name, type: 'food', duration: '约1小时', reason: '傍晚用另一道盐城味道收尾，晚上可以顺路散步。', tip: '' });
      if (!spots.length) {
        const fallback = D.attractions[i % D.attractions.length];
        spots.push({ time: '09:00', name: fallback.name, type: 'attraction', duration: fallback.duration || '约2小时', reason: fallback.intro.slice(0, 48), tip: '开放时间以景区公告为准' });
      }
      outDays.push({ day: i + 1, theme: dayThemes[i] || `第 ${i + 1} 天 · 盐城慢行`, spots });
    }
    const allNames = outDays.map((d) => d.spots.map((s) => s.name)).join(' ');
    const selectedNames = selected.attractions.map((a) => a.name).concat(selected.foods.map((f) => f.name));
    const missing = selectedNames.filter((n) => !allNames.includes(n));
    return {
      title: `${days === 1 ? '一日' : days + '天'}盐城 · ${lens.label}参考行程`,
      summary: query ? `根据你的想法，先给出一版不绕路的参考安排；稍后云端 AI 恢复后可以重新生成更细的版本。` : `按「${lens.label}」视角整理的一版盐城参考行程。`,
      days: outDays,
      memory: { mnemonic: mnemonicByLens[lensId] || mnemonicByLens.balanced, oneLine: '先看一座城的来路，再带走一处风景和一口味道。', tags: [lens.label, '盐城四色', '顺路慢游'] },
      tips: ['开放时间、门票预约、丹顶鹤放飞场次与条子泥潮汐以景区当天最新公告为准。', '远郊点位之间车程较长，建议留足机动时间。'],
      _fallback: true,
      _missingSelected: missing
    };
  }
  async function generateTrip(adjustText) {
    if (state.trip.loading) return;
    const query = (state.trip.query || '').trim();
    const selected = selectedItems();
    const selectedTotal = selected.attractions.length + selected.foods.length;
    if (!query && !selectedTotal && !adjustText) {
      toast('先选几个风物，或写一句你有几天、想怎么玩');
      const ta = $id('tripQuery'); if (ta) ta.focus();
      return;
    }
    if (state.route.name !== 'trip') { location.hash = '#/trip'; return; }
    const days = Number(state.trip.days) || 2;
    const fullQuery = [query, adjustText ? `额外调整要求：${adjustText}` : ''].filter(Boolean).join('\n');
    const lens = getLens();
    state.trip.loading = true;
    state.trip.error = '';
    render();
    let stepIndex = 0;
    clearInterval(state.trip.loadingTimer);
    state.trip.loadingTimer = setInterval(() => {
      const el = $id('tripLoadingText');
      if (el) { stepIndex = (stepIndex + 1) % TRIP_STEPS.length; el.textContent = TRIP_STEPS[stepIndex]; }
    }, 2300);
    let result = null;
    let fallback = false;
    try {
      const messages = buildTripPrompt(days, fullQuery, lens, selected);
      const raw = await callChatAI(messages, { temperature: 0.55, max_tokens: 3200, timeout: 60000 });
      const obj = parseModelJSON(raw);
      result = normalizeTripResult(obj, days, selected, fullQuery);
    } catch (err) {
      fallback = true;
      result = buildFallbackTrip(days, fullQuery, state.lens, selected);
      result._error = (err && err.message) || 'AI 调用失败';
    } finally {
      clearInterval(state.trip.loadingTimer);
      state.trip.loadingTimer = null;
    }
    state.trip.loading = false;
    state.trip.result = result;
    state.trip.fallback = fallback;
    state.trip.activeDay = 0;
    saveJSON('hm_web_trip_v1', result);
    if (state.route.name === 'trip') {
      render();
      setTimeout(() => {
        const area = qs('.trip-result-area');
        if (area) area.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  /* ---------------- JOURNAL ---------------- */
  const JOURNAL_SYSTEM = `你是「鹤鸣盐城」的旅行文学编辑，擅长把旅途中很小的瞬间写成克制、有画面感的文字。你的文字温暖、具体、不堆砌形容词，不写空泛的“心灵洗涤”。

【任务】根据用户给出的地点、心情、同行的人、记忆片段和照片数量，写一篇盐城旅记。
【输出格式】只输出一个合法 JSON 对象，不要 Markdown 代码块，不要解释。结构：
{"title":"旅记标题，不超过14字，有画面感","body":"350—500字，第一人称，分3段，段落之间用\\n\\n分隔","blessing":"一句20—40字的祝福，温暖但不矫情","tags":["3—4个短标签"]}

【写作要求】
1. 只用用户提供的细节，不要编造用户没说过的经历、同行人姓名、具体店名或数据。
2. 可以自然融入用户所在地点的一点点真实背景（如果用户消息里给了地点背景），但不能写成长篇百科。
3. 不要描写你没有看见的照片内容，只把照片当作“用户想留住的瞬间”。
4. 不要写“作为AI”之类的话，不要提到提示词或 JSON。
5. 语言以简体中文为主，节奏舒缓，有一两处具体的声音、光线或气味的细节。`;
  function journalNormalize(obj, fallbackTitle) {
    return {
      title: safeText(obj.title) || fallbackTitle,
      body: safeText(obj.body),
      blessing: safeText(obj.blessing) || '愿你带着盐城的海风，慢慢走，常常想起。',
      tags: Array.isArray(obj.tags) ? obj.tags.map(safeText).filter(Boolean).slice(0, 5) : ['盐城旅记', '把今天留住'],
      _fallback: false
    };
  }
  function buildFallbackJournal() {
    const j = state.journal;
    const place = j.place || '盐城';
    const mood = j.mood || '想把这一天慢慢记住';
    const note = safeText(j.note);
    const companions = safeText(j.companions);
    const title = `把${place.replace(/^中国/, '').replace(/·.*$/, '')}的风，装进这一天`.slice(0, 14);
    const p1 = note || `${mood}。在${place}的这一天，时间好像比平时慢了一点。`;
    const body = `今天把脚步放得很轻，${p1}${/[。！？…]$/.test(p1) ? '' : '。'}\n\n有些风景不是“看完”的，而是走进去之后，才慢慢听见它的声音。${place}让我记住的，不只是眼前的画面，还有当时愿意停下来、好好看一眼的自己。${companions ? `身边的人一直在旁边，和${companions}一起看的风景，好像又多了一层温度。` : ''}\n\n离开的时候，风还在吹。把这页旅记留给今天，也留给以后再想起盐城的自己。`;
    return {
      title,
      body,
      blessing: '愿你带着盐城的海风，慢慢走，常常想起。',
      tags: ['盐城旅记', place.replace(/^中国/, ''), mood.slice(0, 6)],
      _fallback: true
    };
  }
  async function generateJournal() {
    if (state.journal.loading) return;
    const j = state.journal;
    const note = safeText(j.note);
    if (!note && !j.mood) {
      toast('写一句当时的心情或画面，AI 才更好落笔');
      const ta = $id('journalNote'); if (ta) ta.focus();
      return;
    }
    state.journal.loading = true;
    state.journal.error = '';
    if (state.route.name !== 'journal') { location.hash = '#/journal'; return; }
    render();
    clearInterval(state.journal.loadingTimer);
    state.journal.loadingTimer = setInterval(() => {
      const el = $id('journalLoadingText');
      if (el) {
        const texts = ['正在听你讲这一天的细节…', '正在把画面写成句子…', '正在写一句给你的祝福…'];
        el.dataset.i = String(((Number(el.dataset.i) || 0) + 1) % texts.length);
        el.textContent = texts[Number(el.dataset.i)];
      }
    }, 1900);
    const placeItem = ATTR_BY_NAME.get(j.place);
    const userMsg = [
      `地点：${j.place || '盐城'}`,
      `当时的心情：${j.mood || '没有特别说明，只是想把这一天留住'}`,
      `同行的人：${j.companions || '没有特别说明'}`,
      `用户写下的记忆片段：${note || '（没有写，只给了地点和心情）'}`,
      `选择的照片数量：${j.photos.length}（只作灵感，不要描述你未看见的照片）`,
      placeItem ? `地点背景（只可自然化用，不要照抄）：${String(placeItem.intro || '').slice(0, 180)}` : ''
    ].filter(Boolean).join('\n');
    let result = null;
    try {
      const raw = await callChatAI([
        { role: 'system', content: JOURNAL_SYSTEM },
        { role: 'user', content: userMsg }
      ], { temperature: 0.78, max_tokens: 1500, timeout: 55000 });
      let obj;
      try {
        obj = parseModelJSON(raw);
        if (!safeText(obj.body)) throw new Error('缺少正文');
      } catch (parseErr) {
        obj = { title: `在${(j.place || '盐城').slice(0, 6)}，把今天留住`, body: String(raw).replace(/```/g, '').trim(), blessing: '愿你带着盐城的海风，慢慢走，常常想起。', tags: ['盐城旅记', '云端AI生成'] };
      }
      result = journalNormalize(obj, `在${(j.place || '盐城').slice(0, 6)}，把今天留住`);
    } catch (err) {
      result = buildFallbackJournal();
      result._error = (err && err.message) || 'AI 调用失败';
    } finally {
      clearInterval(state.journal.loadingTimer);
      state.journal.loadingTimer = null;
    }
    state.journal.loading = false;
    state.journal.result = result;
    state.journal.fallback = !!result._fallback;
    saveJSON('hm_web_journal_v1', result);
    if (state.route.name === 'journal') {
      render();
      setTimeout(() => {
        const area = qs('.journal-result-area');
        if (area && window.innerWidth <= 980) area.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }
  function letterMeta(j) {
    return [j.place || '盐城', DATE_CN, j.mood || '', j.companions ? `和${j.companions}` : ''].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('');
  }
  function journalResultHtml() {
    if (state.journal.loading) {
      return `<div class="journal-loading" role="status" aria-live="polite"><div class="loader-orbit"></div><h3>AI 正在为这一天落笔</h3><p id="journalLoadingText">正在听你讲这一天的细节…</p><div class="skeleton-lines"><i></i><i></i><i></i></div></div>`;
    }
    let html = '';
    if (state.journal.error) html += `<div class="trip-error">${esc(state.journal.error)}</div>`;
    const res = state.journal.result;
    if (!res) {
      return `
        ${html}
        <div class="journal-placeholder">
          <div class="big-seal">记</div>
          <h3>旅记还没开始写</h3>
          <p>在左边选一个地点，写一句当时的心情或画面，AI 会把它写成一篇 350—500 字的盐城旅记，还附一句给你的祝福。</p>
        </div>`;
    }
    const paras = String(res.body || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    const fallback = !!state.journal.fallback;
    return `
      ${html}
      ${fallback ? `<div class="trip-error" style="background:#fffaf0;border-color:#f0dfbd;color:#7b5b1c">云端 AI 暂时繁忙，当前是一篇**本地保底旅记**，不是 AI 现场生成。可以稍后点“再写一篇”重试。</div>` : ''}
      <article class="letter-card">
        <div class="letter-head">
          <div>
            <small>YANCHENG TRAVEL NOTES · 盐城旅记</small>
            <h2>${esc(res.title)}</h2>
          </div>
          <div class="letter-stamp"><span>鹤鸣<br>盐城</span></div>
        </div>
        <div class="letter-meta">${letterMeta(state.journal)}</div>
        <div class="letter-body">${paras || `<p>${esc(res.body)}</p>`}</div>
        <div class="blessing-box"><small>A BLESSING FOR YOU · 给你的祝福</small><p>${esc(res.blessing)}</p></div>
        <div class="letter-tags">${(res.tags || []).map((t) => `<span>#${esc(t)}</span>`).join('')}${fallback ? '' : '<span># 云端 AI 实时生成</span>'}</div>
        <div class="letter-actions">
          <button class="btn btn-primary btn-sm" type="button" data-action="copy-journal">复制文字</button>
          <button class="btn btn-ghost btn-sm" type="button" data-action="journal-again">再写一篇</button>
        </div>
      </article>`;
  }
  function journalHtml() {
    const j = state.journal;
    const photos = j.photos.map((p, i) => `<div class="photo-thumb">${imgTag(p.url, p.name || '旅行照片预览', '', FALLBACK_IMG)}<button type="button" data-action="journal-remove-photo" data-index="${i}" aria-label="移除照片">×</button></div>`).join('');
    return `
      <div class="page-enter">
        <section class="ai-page-hero" data-mark="记">
          <div class="container">
            <div class="eyebrow light">AI TRAVEL JOURNAL · AI 旅记</div>
            <h1>把这一天，写成一张盐城明信片。</h1>
            <p>选几张照片、写一句心情，AI 帮你写成一封有画面、有温度的盐城旅记。照片只在本机预览，不会上传服务器。</p>
            <div class="ai-steps">
              <span class="ai-step"><b>1</b>选地点 · 写心情</span>
              <span class="ai-step"><b>2</b>挑几张照片（可选）</span>
              <span class="ai-step"><b>3</b>云端 AI 落笔成文</span>
            </div>
          </div>
        </section>
        <div class="container">
          <div class="journal-layout">
            <aside class="journal-form" aria-label="旅记填写">
              <div class="form-row">
                <label for="journalPlaceSelect">这一刻，你在盐城哪里？</label>
                <select id="journalPlaceSelect" class="ai-input">${JOURNAL_PLACES.map((p) => `<option value="${attr(p)}"${p === j.place ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select>
              </div>
              <div class="form-row">
                <label>当时的心情 / 画面 <small>选一个，或自己写</small></label>
                <div class="mood-chips">${MOODS.map((m) => `<button class="mood-chip${j.mood === m ? ' active' : ''}" type="button" data-action="journal-mood" data-mood="${attr(m)}">${esc(m)}</button>`).join('')}</div>
              </div>
              <div class="form-row">
                <label for="journalCompanions">同行的人 <small>选填</small></label>
                <input id="journalCompanions" class="ai-input" type="text" maxlength="20" placeholder="比如：爸妈、女朋友、老朋友、一个人" value="${attr(j.companions)}">
              </div>
              <div class="form-row">
                <label for="journalNote">写一句当时的记忆 <small>选填，但写了会更像你的故事</small></label>
                <textarea id="journalNote" class="ai-input" rows="4" maxlength="300" placeholder="比如：清晨在条子泥看日出，风很大，但心里特别安静。">${esc(j.note)}</textarea>
              </div>
              <div class="form-row">
                <label>挑几张照片 <small>只在本机预览，不上传</small></label>
                <label class="upload-zone" for="journalPhotos">
                  <input id="journalPhotos" type="file" accept="image/*" multiple>
                  <div class="up-icon">＋</div>
                  <b>点这里选择照片</b>
                  <small>最多 6 张；照片只在本机预览，不会发送到 AI 或服务器</small>
                </label>
                <div class="photo-preview" id="journalPhotoPreview">${photos}</div>
              </div>
              <button class="btn-generate${j.loading ? ' loading' : ''}" type="button" data-action="generate-journal">${j.loading ? 'AI 正在落笔…' : '✨ 让 AI 写成一篇盐城旅记'}</button>
              <p class="trip-hint">AI 会根据你给的地点、心情和一句记忆来写，不会编造你没说过的经历。</p>
            </aside>
            <section class="journal-result-area" aria-live="polite">${journalResultHtml()}</section>
          </div>
          <div class="ai-disclaimer">AI 旅记由云端模型实时生成，已自动保存在本机浏览器；照片仅在本机以预览图方式展示，不会上传。</div>
        </div>
      </div>`;
  }
  function journalToText(res) {
    if (!res) return '';
    return [res.title || '盐城旅记', '', res.body || '', '', '给你的祝福：' + (res.blessing || ''), '', (res.tags || []).map((t) => '#' + t).join(' ')].join('\n');
  }
  function renderJournalPhotosOnly() {
    const box = $id('journalPhotoPreview');
    if (!box) return;
    box.innerHTML = state.journal.photos.map((p, i) => `<div class="photo-thumb">${imgTag(p.url, p.name || '旅行照片预览', '', FALLBACK_IMG)}<button type="button" data-action="journal-remove-photo" data-index="${i}" aria-label="移除照片">×</button></div>`).join('');
  }

  /* ---------------- CHAT ---------------- */
  function chatThreadHtml() {
    const agent = getAgent(state.chat.agent);
    const persona = AGENT_PERSONA[agent.id] || {};
    const msgs = state.chat.messages;
    let html = '';
    if (!msgs.length) {
      const greet = `你好，我是${agent.name}，${agent.role || '你的盐城灵伴'}。我关注${agent.focus || '盐城的四色文化'}。${persona.quote ? '“' + persona.quote + '”' : ''}\n\n不管你是第一次来盐城，还是想读懂这座城市，都可以直接问我：几天怎么玩、某个点位值不值得去、盐城有什么本地味道，或者只是想知道盐城为什么叫“盐城”。`;
      html += `
        <div class="msg assistant">
          <div class="msg-avatar">${imgTag(AGENT_IMG[agent.id], agent.name, '', AGENT_IMG['rock-goat'])}</div>
          <div>
            <div class="msg-name">${esc(agent.name)} · ${esc(agent.role || '')} <span class="live-dot"></span></div>
            <div class="msg-bubble">${formatAIText(greet)}</div>
          </div>
        </div>`;
    }
    msgs.forEach((m) => {
      if (m.role === 'user') {
        html += `<div class="msg user"><div class="msg-bubble">${esc(m.content).replace(/\n/g, '<br>')}</div></div>`;
      } else {
        html += `
          <div class="msg assistant">
            <div class="msg-avatar">${imgTag(AGENT_IMG[agent.id], agent.name, '', AGENT_IMG['rock-goat'])}</div>
            <div>
              <div class="msg-name">${esc(agent.name)} · ${m.local ? '本地知识卡' : '云端 AI 生成'} <span class="live-dot"></span></div>
              <div class="msg-bubble">${formatAIText(m.content)}${m.local ? `<span class="msg-note">${esc(m.note || '本条为本地知识卡，不是云端 AI 生成。')}</span>` : ''}${m.local ? `<div style="margin-top:8px"><button class="quick-prompt" type="button" data-action="retry-chat">重新回答</button></div>` : ''}</div>
            </div>
          </div>`;
      }
    });
    if (state.chat.loading) {
      html += `
        <div class="msg assistant">
          <div class="msg-avatar">${imgTag(AGENT_IMG[agent.id], agent.name, '', AGENT_IMG['rock-goat'])}</div>
          <div>
            <div class="msg-name">${esc(agent.name)} 正在想 <span class="live-dot"></span></div>
            <div class="typing-bubble" aria-label="AI 正在思考"><span></span><span></span><span></span></div>
          </div>
        </div>`;
    }
    return html;
  }
  function chatHtml() {
    const agent = getAgent(state.chat.agent);
    const lens = getLens();
    const agents = D.agents.map((a) => {
      const meta = AGENT_PERSONA[a.id] || {};
      return `
        <button class="agent-btn${state.chat.agent === a.id ? ' active' : ''}" type="button" data-action="chat-agent" data-agent="${attr(a.id)}">
          ${imgTag(AGENT_IMG[a.id] || AGENT_IMG['rock-goat'], a.name, '', AGENT_IMG['rock-goat'])}
          <span><b>${esc(a.name)}</b><small>${esc(a.role || '')}</small></span>
        </button>`;
    }).join('');
    const quick = ['第一次来盐城，两天怎么玩？', '丹顶鹤湿地为什么值得去？', '盐城八大碗是什么？', '带爸妈玩，不想走太多路怎么排？', '盐城为什么叫“盐城”？'];
    return `
      <div class="page-enter">
        <div class="chat-wrap">
          <div class="container">
            <div class="chat-shell">
              <aside class="chat-side">
                <div>
                  <h3>三位灵伴，三个视角</h3>
                  <p>换一位灵伴，就是换一个看盐城的入口。当前对话会随之重新开始。</p>
                </div>
                <div class="agent-list">${agents}</div>
                <div class="chat-lens-box">
                  <small>当前讲述视角</small>
                  <b>${esc(lens.mark)} · ${esc(lens.label)}</b>
                  <br><button type="button" data-action="jump-lens">换一个视角 →</button>
                </div>
                <p style="margin-top:auto">灵伴的回答由云端模型结合「鹤鸣盐城」本地知识库实时生成；不编造票价、开放时间与班次。</p>
              </aside>
              <section class="chat-main" aria-label="灵伴问答">
                <div class="chat-head">
                  <div class="chat-head-left">
                    <div class="chat-head-avatar">${imgTag(AGENT_IMG[agent.id] || AGENT_IMG['rock-goat'], agent.name, '', AGENT_IMG['rock-goat'])}</div>
                    <div><b>${esc(agent.name)} · ${esc(agent.role || '')}</b><small>${esc(agent.focus || '盐城四色文化')} · 语气${esc(agent.tone || '自然')}</small></div>
                  </div>
                  <span class="ai-live-badge"><i></i>云端 AI 实时生成</span>
                </div>
                <div class="chat-messages" id="chatThread" aria-live="polite">${chatThreadHtml()}</div>
                <div class="chat-quick">${quick.map((q) => `<button type="button" data-action="chat-quick" data-q="${attr(q)}">${esc(q)}</button>`).join('')}</div>
                <div class="chat-composer">
                  <textarea id="chatInput" rows="1" maxlength="500" placeholder="问盐城怎么玩、吃什么、为何叫盐城">${esc(state.chat.input)}</textarea>
                  <button class="chat-send" type="button" data-action="chat-send" aria-label="发送问题"${state.chat.loading ? ' disabled' : ''}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                  </button>
                </div>
                <div class="chat-footer-note">AI 内容由云端模型实时生成，仅供参考；开放时间、票价、天气等请以官方最新公告为准。你的问题不会用于公开。</div>
              </section>
            </div>
            <div class="ai-disclaimer">当前视角：${esc(lens.mark)} · ${esc(lens.label)}。回答由云端 AI 现场生成；如果网络繁忙，会先给本地知识卡并提示你重新回答。</div>
          </div>
        </div>
      </div>`;
  }
  function renderChatThread() {
    const box = $id('chatThread');
    if (!box) return;
    box.innerHTML = chatThreadHtml();
    const send = qs('.chat-send');
    if (send) send.disabled = !!state.chat.loading;
  }
  function scrollChatBottom() {
    const box = $id('chatThread');
    if (box) box.scrollTop = box.scrollHeight;
    try { box && box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); } catch (e) {}
  }
  function currentAgent() { return getAgent(state.chat.agent); }
  async function sendChat(rawText) {
    const text = String(rawText == null ? state.chat.input : rawText).trim();
    if (!text || state.chat.loading) return;
    if (text.length > 500) { toast('一次最多问 500 字，挑重点说说看'); return; }
    const agent = currentAgent();
    state.chat.messages.push({ role: 'user', content: text });
    state.chat.input = '';
    const input = $id('chatInput');
    if (input) { input.value = ''; input.style.height = 'auto'; }
    state.chat.loading = true;
    if (state.route.name === 'chat') { renderChatThread(); scrollChatBottom(); }
    try {
      const history = state.chat.messages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
      const messages = [{ role: 'system', content: buildChatSystem(text) }].concat(history);
      const answer = await callChatAI(messages, { temperature: 0.62, max_tokens: 1400, timeout: 52000 });
      state.chat.messages.push({ role: 'assistant', content: answer, local: false });
    } catch (err) {
      const local = localKnowledgeAnswer(text, agent);
      state.chat.messages.push({ role: 'assistant', content: local.text, local: true, note: local.note });
    }
    state.chat.loading = false;
    if (state.route.name === 'chat') { renderChatThread(); scrollChatBottom(); }
  }
  function retryChat() {
    if (state.chat.loading) return;
    const msgs = state.chat.messages;
    let lastUser = null;
    while (msgs.length && msgs[msgs.length - 1].role === 'assistant') {
      if (!msgs[msgs.length - 1].local) return;
      msgs.pop();
    }
    if (msgs.length && msgs[msgs.length - 1].role === 'user') lastUser = msgs.pop();
    if (!lastUser) return;
    sendChat(lastUser.content);
  }
  function openChatWithQuestion(question, agentId) {
    if (agentId && AGENT_BY_ID.has(agentId)) state.chat.agent = agentId;
    state.chat.messages = [];
    state.chat.input = '';
    state.chat.pending = { q: question };
    if (state.route.name === 'chat') {
      const pending = state.chat.pending; state.chat.pending = null;
      render();
      setTimeout(() => sendChat(pending.q), 100);
    } else {
      location.hash = '#/chat';
    }
  }

  /* ---------------- story modal / lightbox ---------------- */
  function openStoryModal(index) {
    const s = D.stories[index];
    if (!s) return;
    const root = $id('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal story-modal" role="dialog" aria-modal="true" aria-label="${attr(s.title)}" data-action="stop">
          <button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">×</button>
          <div class="eyebrow">${esc(s.theme || '盐城故事')} · ${esc(s.location || '盐城')}</div>
          <h2>${esc(s.title)}</h2>
          <p class="story-hook">${esc(s.hook || '')}</p>
          <p class="story-narrative">${esc(s.narrative || '')}</p>
          ${(s.facts && s.facts.length) ? `<div class="story-facts"><h4>故事里的盐城事实</h4><ul>${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>` : ''}
          ${s.whyItMatters ? `<div class="story-why"><h4>为什么值得记住</h4><p>${esc(s.whyItMatters)}</p></div>` : ''}
          <div class="story-modal-actions">
            <button class="btn btn-primary" type="button" data-action="story-ask" data-index="${index}">让灵伴接着讲 <span class="arrow">→</span></button>
            <button class="btn btn-ghost" type="button" data-action="close-modal">先看到这里</button>
          </div>
        </div>
      </div>`;
    root.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function openLightbox() {
    const item = getItem(state.route.type, state.route.id);
    if (!item) return;
    const gallery = galleryFor(item);
    const idx = Math.min(Math.max(state.detail.index || 0, 0), gallery.length - 1);
    const g = gallery[idx];
    const root = $id('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop lightbox" data-action="close-modal">
        <div class="lightbox-inner" data-action="stop">
          ${imgTag(g.url, item.name, '', item.image)}
          <p>${esc(item.name)}${g.credit ? ' · 图源：' + esc(g.credit) : ''} · 点击空白处关闭</p>
        </div>
        <button class="modal-close" type="button" data-action="close-modal" aria-label="关闭放大图">×</button>
      </div>`;
    root.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function closeModal() {
    const root = $id('modalRoot');
    if (!root) return;
    root.classList.remove('open');
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  /* ---------------- render & router ---------------- */
  function pageHtml() {
    const r = state.route;
    switch (r.name) {
      case 'discover': return discoverHtml();
      case 'explore': return exploreHtml();
      case 'spot': return detailHtml(r.type, r.id);
      case 'trip': return tripHtml();
      case 'journal': return journalHtml();
      case 'chat': return chatHtml();
      case 'home':
      default: return homeHtml();
    }
  }
  function render() {
    renderHeader();
    APP.innerHTML = pageHtml();
    renderFooter();
    renderBottomNav();
    renderTray();
    if (state.route.name === 'chat') {
      scrollChatBottom();
      const pending = state.chat.pending;
      if (pending) {
        state.chat.pending = null;
        setTimeout(() => sendChat(pending.q), 120);
      }
    }
  }
  function handleRoute(opts) {
    const r = parseRoute();
    state.route = r;
    if (r.name === 'spot') state.detail.index = 0;
    if (r.name === 'explore') {
      if (r.params.has('tab') && (r.params.get('tab') === 'foods' || r.params.get('tab') === 'attractions')) state.explore.tab = r.params.get('tab');
      if (r.params.has('q')) {
        state.explore.q = r.params.get('q') || '';
        state.explore.city = '全部';
        state.explore.cat = '全部';
      }
      const tabParam = r.params.get('tab');
      if (tabParam === 'foods' || tabParam === 'attractions') state.explore.tab = tabParam;
    }
    if (r.name === 'chat' && r.params.has('agent') && AGENT_BY_ID.has(r.params.get('agent'))) {
      state.chat.agent = r.params.get('agent');
    }
    if (r.name === 'trip' && r.params.has('seed')) {
      state.trip.query = r.params.get('seed') || '';
      if (r.params.has('days')) state.trip.days = Math.min(3, Math.max(1, Number(r.params.get('days')) || 2));
    }
    render();
    if (!opts || opts.scroll !== false) {
      window.scrollTo(0, 0);
    }
    if (r.name === 'home' && r.params.has('lens')) {
      setTimeout(() => { const el = $id('lensSection'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 180);
    }
  }

  /* ---------------- actions ---------------- */
  function scrollToLens() {
    if (state.route.name !== 'home') {
      location.hash = '#/home';
      setTimeout(() => { const el = $id('lensSection'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    } else {
      const el = $id('lensSection'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function useTemplate(index) {
    const t = D.routeTemplates[index];
    if (!t) return;
    state.trip.days = templateForDays(t);
    state.trip.query = t.prompt;
    state.trip.result = null;
    state.trip.fallback = false;
    state.trip.error = '';
    state.trip.activeDay = 0;
    try { localStorage.removeItem('hm_web_trip_v1'); } catch (e) {}
    if (state.route.name === 'trip') { render(); window.scrollTo(0, 0); }
    else location.hash = '#/trip';
  }
  function personaTrip(agentId) {
    const persona = AGENT_PERSONA[agentId] || {};
    state.lens = agentId === 'camel' ? 'history' : agentId === 'sand-fox' ? 'life' : 'balanced';
    localStorage.setItem('hm_web_lens_v1', state.lens);
    state.trip.days = 2;
    state.trip.query = persona.prompt || '';
    state.trip.result = null;
    state.trip.fallback = false;
    state.trip.error = '';
    state.trip.activeDay = 0;
    if (state.route.name === 'trip') { render(); window.scrollTo(0, 0); } else location.hash = '#/trip';
  }
  function openPersonaChat(agentId) {
    const persona = AGENT_PERSONA[agentId] || {};
    const q = `请先用「${getLens().label}」的视角，像朋友聊天一样告诉我：${getAgent(agentId).name}眼里最值得看的盐城是什么？再给我一条两天一夜的初步思路。`;
    openChatWithQuestion(q, agentId);
  }

  document.addEventListener('click', function (e) {
    const target = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'stop') return;
    if (action === 'jump-lens') { e.preventDefault(); scrollToLens(); return; }
    if (action === 'set-lens') {
      const id = target.dataset.lens;
      if (LENS_BY_ID.has(id)) { state.lens = id; localStorage.setItem('hm_web_lens_v1', id); render(); }
      return;
    }
    if (action === 'add-item') {
      e.preventDefault();
      const type = target.dataset.type === 'food' ? 'food' : 'attraction';
      const id = target.dataset.id;
      const item = getItem(type, id);
      if (!item) return;
      const added = toggleSelection(type, id);
      refreshSelectionUI();
      toast(added ? `已把「${item.name}」加入行程清单` : `已从行程清单移除「${item.name}」`);
      return;
    }
    if (action === 'remove-selected') {
      const type = target.dataset.type === 'food' ? 'food' : 'attraction';
      const id = target.dataset.id;
      toggleSelection(type, id);
      refreshSelectionUI();
      if (state.route.name === 'trip') render();
      return;
    }
    if (action === 'clear-selection') {
      state.selected = { attractions: [], foods: [] };
      persistSelection();
      refreshSelectionUI();
      if (state.route.name === 'trip') render();
      toast('已清空行程清单');
      return;
    }
    if (action === 'go-trip') {
      if (!selectedCount()) { e.preventDefault(); toast('先挑几个想去的景点或想吃的味道'); location.hash = '#/explore'; return; }
      return; // allow anchor
    }
    if (action === 'switch-tab') {
      const tab = target.dataset.tab === 'foods' ? 'foods' : 'attractions';
      state.explore.tab = tab; state.explore.city = '全部'; state.explore.cat = '全部';
      render();
      return;
    }
    if (action === 'filter-chip') {
      const key = target.dataset.key;
      const val = target.dataset.value || '全部';
      if (key === 'city') state.explore.city = val;
      if (key === 'cat') state.explore.cat = val;
      render();
      return;
    }
    if (action === 'gallery') {
      const i = Number(target.dataset.index) || 0;
      syncGalleryDom(i);
      return;
    }
    if (action === 'open-lightbox') { openLightbox(); return; }
    if (action === 'open-story') { openStoryModal(Number(target.dataset.index) || 0); return; }
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'story-ask') {
      const s = D.stories[Number(target.dataset.index) || 0];
      closeModal();
      if (s) openChatWithQuestion(`请接着讲讲《${s.title}》这个故事。它和盐城今天的生活有什么关系？可以多讲一个具体的细节或画面。`, s.title.includes('盐') ? 'camel' : 'rock-goat');
      return;
    }
    if (action === 'ask-spot') {
      const type = target.dataset.type === 'food' ? 'food' : 'attraction';
      const item = getItem(type, target.dataset.id);
      if (!item) return;
      const lens = getLens();
      const q = type === 'food'
        ? `请用「${lens.label}」的视角，像跟第一次来盐城的朋友聊天那样，讲讲「${item.name}」的来历、味道特点和怎么吃更地道。`
        : `请用「${lens.label}」的视角，像跟第一次来盐城的朋友聊天那样，讲讲「${item.name}」的来历、最值得看的细节和怎么玩更舒服。`;
      openChatWithQuestion(q, item.agentId);
      return;
    }
    if (action === 'ask-lens') {
      const lens = getLens();
      openChatWithQuestion(`我想用「${lens.label}」的视角认识盐城。请先告诉我：按这个视角，盐城最值得看的三样东西是什么？再给我一条两天一夜的初步思路。`, 'rock-goat');
      return;
    }
    if (action === 'open-chat') { location.hash = '#/chat'; return; }
    if (action === 'persona-trip') {
      personaTrip(target.dataset.agent || 'rock-goat');
      return;
    }
    if (action === 'persona-chat') {
      openPersonaChat(target.dataset.agent || 'rock-goat');
      return;
    }
    if (action === 'use-template') {
      useTemplate(Number(target.dataset.index) || 0);
      return;
    }
    if (action === 'trip-days') {
      state.trip.days = Number(target.dataset.days) || 2;
      render();
      return;
    }
    if (action === 'trip-lens') {
      const id = target.dataset.lens;
      if (LENS_BY_ID.has(id)) { state.lens = id; localStorage.setItem('hm_web_lens_v1', id); render(); }
      return;
    }
    if (action === 'trip-quick') {
      state.trip.query = target.dataset.q || '';
      const ta = $id('tripQuery');
      if (ta) { ta.value = state.trip.query; ta.focus(); }
      return;
    }
    if (action === 'generate-trip') { generateTrip(); return; }
    if (action === 'regenerate-trip') { generateTrip(); return; }
    if (action === 'adjust-trip') { generateTrip(target.dataset.q || ''); return; }
    if (action === 'day-tab') {
      state.trip.activeDay = Number(target.dataset.day) || 0;
      const area = qs('.trip-result-area');
      if (area && state.trip.result) { area.innerHTML = tripAreaHtml(); }
      return;
    }
    if (action === 'copy-trip') {
      copyText(tripToText(state.trip.result), '行程文字已复制');
      return;
    }
    if (action === 'journal-mood') {
      const mood = target.dataset.mood || '';
      state.journal.mood = state.journal.mood === mood ? '' : mood;
      qsa('.mood-chip').forEach((b) => b.classList.toggle('active', b.dataset.mood === state.journal.mood));
      return;
    }
    if (action === 'journal-remove-photo') {
      const i = Number(target.dataset.index);
      const p = state.journal.photos[i];
      if (p && p.url && p.url.startsWith('blob:')) { try { URL.revokeObjectURL(p.url); } catch (err) {} }
      state.journal.photos.splice(i, 1);
      renderJournalPhotosOnly();
      return;
    }
    if (action === 'generate-journal') { generateJournal(); return; }
    if (action === 'copy-journal') { copyText(journalToText(state.journal.result), '旅记文字已复制'); return; }
    if (action === 'journal-again') {
      state.journal.result = null; state.journal.fallback = false; state.journal.error = '';
      try { localStorage.removeItem('hm_web_journal_v1'); } catch (err) {}
      render();
      const note = $id('journalNote'); if (note) note.focus();
      return;
    }
    if (action === 'chat-agent') {
      const id = target.dataset.agent;
      if (!AGENT_BY_ID.has(id) || state.chat.loading) return;
      if (state.chat.agent === id) return;
      state.chat.agent = id;
      state.chat.messages = [];
      state.chat.input = '';
      render();
      return;
    }
    if (action === 'chat-quick') {
      const q = target.dataset.q || '';
      state.chat.input = q;
      const input = $id('chatInput'); if (input) input.value = q;
      sendChat(q);
      return;
    }
    if (action === 'chat-send') { sendChat(); return; }
    if (action === 'retry-chat') { retryChat(); return; }
    if (action === 'toggle-stories') {
      state.discover.storiesAll = !state.discover.storiesAll;
      render();
      return;
    }
  });

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'exploreSearch') {
      state.explore.q = t.value;
      updateExploreGridOnly();
      return;
    }
    if (t.id === 'tripQuery') { state.trip.query = t.value; return; }
    if (t.id === 'journalNote') { state.journal.note = t.value; return; }
    if (t.id === 'journalCompanions') { state.journal.companions = t.value; return; }
    if (t.id === 'chatInput') {
      state.chat.input = t.value;
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight || 46, 112) + 'px';
      return;
    }
  });
  document.addEventListener('change', function (e) {
    const t = e.target;
    if (!t) return;
    if (t.id === 'journalPlaceSelect') { state.journal.place = t.value; return; }
    if (t.id === 'journalPhotos') {
      const files = Array.from(t.files || []).filter((f) => /^image\//.test(f.type));
      if (!files.length) return;
      const remain = Math.max(0, 6 - state.journal.photos.length);
      if (!remain) { toast('最多选 6 张照片，可以先移除几张再选'); t.value = ''; return; }
      const picked = files.slice(0, remain);
      picked.forEach((f) => {
        state.journal.photos.push({ url: URL.createObjectURL(f), name: f.name });
      });
      if (files.length > remain) toast(`最多 6 张，已为你保留前 ${remain} 张`);
      t.value = '';
      renderJournalPhotosOnly();
      return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.target && e.target.id === 'chatInput' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChat();
    }
  });

  // image fallback（全局捕获，避免图片失效时出现破图）
  document.addEventListener('error', function (e) {
    const t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    if (t.dataset.failed === '1') return;
    const fb = t.dataset.fallback || FALLBACK_IMG;
    t.dataset.failed = '1';
    if (fb && t.src !== fb) t.src = fb;
  }, true);

  window.addEventListener('scroll', function () {
    const header = $id('siteHeader');
    if (header) header.classList.toggle('scrolled', window.scrollY > 16);
  }, { passive: true });

  window.addEventListener('hashchange', function () { handleRoute({ scroll: true }); });
  try {
    const titleObserver = new MutationObserver(function () { enforceSiteTitle(); });
    if (document.head) titleObserver.observe(document.head, { childList: true, subtree: true, characterData: true });
    setInterval(enforceSiteTitle, 800);
    document.addEventListener('visibilitychange', enforceSiteTitle);
  } catch (e) {}
  if (!location.hash) location.hash = '#/home';
  handleRoute({ scroll: false });
  enforceSiteTitle();
  checkAiHealth();
})();