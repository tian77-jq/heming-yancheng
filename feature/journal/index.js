const cloudAI=require('../../utils/cloud-ai')
const journal=require('./travel-journal')

const MOODS=['治愈','开阔','恋恋不舍','充满能量','安静']
const COMPANIONS=['一个人','和爱人','和家人','和朋友']
const PLACES=['丹顶鹤湿地','条子泥','中国海盐博物馆','盐镇水街','大纵湖','黄海一号公路','市区慢游']

function todayLabel(){
  const now=new Date()
  const y=now.getFullYear();const m=String(now.getMonth()+1).padStart(2,'0');const d=String(now.getDate()).padStart(2,'0')
  return `${y}.${m}.${d}`
}
function tripContextPlaces(){
  try{
    const stored=wx.getStorageSync('hm_journal_trip_context')||null
    const trip=stored&&Array.isArray(stored.days)?stored:(require('../../utils/runtime-state').get('currentTrip',null)||null)
    if(!trip||!Array.isArray(trip.days))return []
    const names=[]
    trip.days.forEach(day=>(day.items||[]).forEach(item=>{if(item&&item.type==='attraction'&&item.name)names.push(String(item.name))}))
    const unique=Array.from(new Set(names))
    const matched=unique.filter(name=>PLACES.indexOf(name)>=0).slice(0,4)
    return matched.length?matched:unique.slice(0,3).filter(name=>PLACES.indexOf(name)>=0)
  }catch(error){return []}
}

function placeViews(selected){const selectedSet=new Set(selected||[]);return PLACES.map(name=>({name,selected:selectedSet.has(name)}))}
Page({
  data:{
    imagePaths:[],photoCount:0,canAddPhoto:true,moodOptions:MOODS,companionOptions:COMPANIONS,placeOptions:PLACES,placeViews:placeViews([]),
    selectedMood:'治愈',selectedCompanion:'一个人',selectedPlaces:[],note:'',
    generating:false,result:null,paragraphs:[],saved:false,sourceLabel:'',error:'',from:'home',today:todayLabel()
  },
  onLoad(options){
    const from=options&&options.from||'home'
    const selectedPlaces=tripContextPlaces()
    this.setData({from,selectedPlaces,placeViews:placeViews(selectedPlaces)})
  },
  choosePhotos(){
    const remain=3-this.data.imagePaths.length
    if(remain<=0){wx.showToast({title:'最多选 3 张照片',icon:'none'});return}
    wx.chooseMedia({count:remain,mediaType:['image'],sourceType:['album','camera'],sizeType:['compressed'],success:res=>{
      const added=(res.tempFiles||[]).map(file=>file.tempFilePath).filter(Boolean)
      if(!added.length)return
      const next=this.data.imagePaths.concat(added).slice(0,3)
      this.setData({imagePaths:next,photoCount:next.length,canAddPhoto:next.length<3,saved:false})
    },fail:error=>{if(!/cancel/i.test(error&&error.errMsg||''))wx.showToast({title:'暂时无法选择照片',icon:'none'})}})
  },
  removePhoto(e){const index=Number(e.currentTarget.dataset.index);if(!Number.isInteger(index))return;const imagePaths=this.data.imagePaths.slice();imagePaths.splice(index,1);this.setData({imagePaths,photoCount:imagePaths.length,canAddPhoto:imagePaths.length<3,saved:false})},
  selectMood(e){this.setData({selectedMood:e.currentTarget.dataset.value,saved:false})},
  selectCompanion(e){this.setData({selectedCompanion:e.currentTarget.dataset.value,saved:false})},
  togglePlace(e){
    const value=e.currentTarget.dataset.value
    const current=this.data.selectedPlaces.slice()
    const index=current.indexOf(value)
    if(index>=0)current.splice(index,1);else{if(current.length>=4){wx.showToast({title:'最多选 4 个地点',icon:'none'});return}current.push(value)}
    this.setData({selectedPlaces:current,placeViews:placeViews(current),saved:false})
  },
  inputNote(e){this.setData({note:String(e&&e.detail&&e.detail.value||'').slice(0,120),saved:false})},
  async generateJournal(){
    if(this.data.generating)return
    const input={
      photoCount:this.data.imagePaths.length,
      places:this.data.selectedPlaces.length?this.data.selectedPlaces:['盐城'],
      mood:this.data.selectedMood,
      companions:this.data.selectedCompanion,
      note:this.data.note.trim(),
      tripSummary:(wx.getStorageSync('hm_journal_trip_context')||{}).summary||''
    }
    this.setData({generating:true,error:'',saved:false,result:null,sourceLabel:''})
    let result=null
    try{
      result=await cloudAI.writeTravelJournal(input,'zh-CN')
    }catch(error){
      console.warn('[JOURNAL][CLOUD_FAIL]',{message:error&&error.message||String(error)})
      result=journal.buildLocalJournal(input)
    }
    if(!result||!result.body){this.setData({generating:false,error:'这次没有写成，再试一次吧。'});return}
    const paragraphs=String(result.body).split(/\n{2,}|\r\n\r\n/).map(item=>item.trim()).filter(Boolean)
    this.setData({generating:false,result,paragraphs,sourceLabel:result.source==='cloud'?'云端 AI 写成':'离线旅记 · 本地生成'})
    if(result.source!=='cloud')console.log('[JOURNAL][LOCAL_FALLBACK]',{mood:input.mood,photoCount:input.photoCount})
  },
  regenerate(){this.generateJournal()},
  saveJournal(){
    const result=this.data.result
    if(!result){wx.showToast({title:'先生成一篇旅记',icon:'none'});return}
    try{
      const stored=wx.getStorageSync('hm_travel_journals')
      const list=Array.isArray(stored)?stored:[]
      const record={id:result.id||('journal-'+Date.now()),title:result.title,body:result.body,blessing:result.blessing,tags:result.tags||[],imagePaths:this.data.imagePaths,places:this.data.selectedPlaces,mood:this.data.selectedMood,companions:this.data.selectedCompanion,createdAt:Date.now(),dateLabel:todayLabel(),source:result.source||'local-fallback'}
      wx.setStorageSync('hm_travel_journals',[record,...list.filter(item=>item.id!==record.id)].slice(0,30))
      this.setData({saved:true,'result.id':record.id})
      wx.showToast({title:'已收进你的旅行手账',icon:'success'})
    }catch(error){wx.showToast({title:'保存失败，请先复制文字',icon:'none'})}
  },
  copyJournal(){
    const result=this.data.result
    if(!result){wx.showToast({title:'先生成一篇旅记',icon:'none'});return}
    const places=this.data.selectedPlaces.length?this.data.selectedPlaces.join('、'):'盐城'
    const text=`${result.title}\n\n${result.body}\n\n—— 盐城给你的祝福 ——\n${result.blessing}\n\n地点：${places}｜心情：${this.data.selectedMood}｜同行：${this.data.selectedCompanion}`
    wx.setClipboardData({data:text,success:()=>wx.showToast({title:'旅记已复制',icon:'none'})})
  },
  goTrip(){wx.navigateTo({url:'/pages/trip/index?mode=plan&source=journal'})},
  onShareAppMessage(){return{title:this.data.result&&this.data.result.title||'把盐城写成一段旅记',path:'/feature/journal/index'}}
})