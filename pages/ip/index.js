const tracker=require('../../utils/tracker')
const navigation=require('../../utils/navigation')
const i18n=require('../../utils/i18n-runtime')
const themeContract=require('../../design-tokens/theme-contract')
const motionTokens=require('../../design-tokens/motion-tokens')
const sceneEntry=require('../../utils/scene-entry-controller')
const aiOrchestrator=require('../../utils/ai-orchestrator')
const visionAgent=require('../../utils/vision-agent')
const {attractions,foods}=require('../../knowledge/index')
const agents=require('../../knowledge/index').agents||[]
const VISION_MODES=[
  {id:'brief',label:'30秒听懂'},
  {id:'deep',label:'深度听故事'},
  {id:'child',label:'讲给小朋友'},
  {id:'scene',label:'现场看什么'}
]
const MODE_PROMPTS={
  brief:'请用30秒听懂的方式讲清它是什么、为什么值得认一认',
  deep:'请深度讲解它的历史文化、看点与容易被忽略的细节',
  child:'请用给小朋友讲故事的方式讲清它，语言要亲切简单',
  scene:'请讲清现场应该看什么、怎么观察，聚焦眼前的景物本身'
}
const TOPIC_IDS=['xixia-tombs','helan-mountain','shapotou','shahu','66-highway','lanshan-park']
function zh(item){return (item&&item.name&&(item.name['zh-CN']||item.name['en-US']))||''}
function entityType(item){return attractions.indexOf(item)>=0?'attraction':'food'}
function tagsFor(item){if(!item)return [];if(Array.isArray(item.tags)&&item.tags.length)return item.tags.slice(0,4);return [item.taste,item.city].filter(Boolean).slice(0,3)}
function buildTopics(locale){
  return TOPIC_IDS.map(id=>attractions.concat(foods).find(item=>item.id===id)).filter(Boolean).map(item=>({
    id:item.id,
    name:item.name[locale]||zh(item),
    image:item.image,
    credit:item.imageCredit||'',
    type:entityType(item),
    typeLabel:entityType(item)==='food'?'盐城味道':'盐城风景'
  }))
}
function defaultAgent(){return {avatar:'✦',name:'盐小灵',role:'盐城灵伴',focus:'照片识别与风物讲解'}}
Page({
  data:{
    locale:'zh-CN',
    isEnglish:false,
    isRtl:false,
    themeToken:themeContract.resolve('RIVER'),
    motionToken:motionTokens.grammar.RIVER,
    imagePath:'',
    recognizing:false,
    error:'',
    result:null,
    hasResult:false,
    explanation:null,
    explanationLoading:false,
    explainError:'',
    activeMode:'brief',
    modes:VISION_MODES,
    topics:buildTopics('zh-CN'),
    recognizableCount:{spots:attractions.length,foods:foods.length},
    agents
  },
  onShow(){
    i18n.bindPage(this,this.applyLocale)
    sceneEntry.activate(this,'RIVER')
    tracker.trackEvent('page_view',{page:'discover-vision'})
  },
  onUnload(){
    this.destroyed=true
    if(this.__localeUnsubscribe)this.__localeUnsubscribe()
    if(this.uploadPromise&&this.uploadPromise.cancel)this.uploadPromise.cancel()
  },
  applyLocale(locale){
    this.setData({locale,isEnglish:locale==='en-US',isRtl:i18n.isRtl(locale),topics:buildTopics(locale)})
  },
  choose(){
    if(this.data.recognizing)return
    wx.chooseMedia({
      count:1,
      mediaType:['image'],
      sourceType:['camera','album'],
      sizeType:['compressed'],
      success:res=>{
        const file=res.tempFiles&&res.tempFiles[0]
        if(!file||!file.tempFilePath){this.setData({error:'这张照片没有读出来，请重新拍一张或换一张试试。'});return}
        this.setData({imagePath:file.tempFilePath,error:'',result:null,hasResult:false,explanation:null,explainError:'',activeMode:'brief'})
        this.recognize()
      },
      fail:error=>{
        if(!/cancel/i.test(error&&error.errMsg||''))this.setData({error:'暂时打不开相机或相册，请稍后再试。'})
      }
    })
  },
  recognize(){
    if(!this.data.imagePath||this.data.recognizing)return
    this.setData({recognizing:true,error:'',result:null,hasResult:false,explanation:null,explainError:''})
    tracker.trackEvent('vision_recognize_start',{page:'discover'})
    const uploadPromise=visionAgent.recognize(this.data.imagePath,this.data.locale)
    this.uploadPromise=uploadPromise
    uploadPromise.then(result=>{
      if(this.destroyed)return
      if(result.status==='UNKNOWN'){
        this.setData({recognizing:false,result:{unknown:true},hasResult:true,error:'',explanation:null})
        tracker.trackEvent('vision_recognize_unknown',{page:'discover',reason:result.reason})
        return
      }
      const known=visionAgent.entityById(result.knowledgeId)
      if(!known)throw new Error('UNKNOWN_SCENE')
      const confidenceValue=result.confidence>1?result.confidence:result.confidence*100
      const normalized=Object.assign({},result,{
        id:known.id,
        type:entityType(known),
        name:known.name[this.data.locale]||zh(known),
        image:known.image,
        tags:tagsFor(known),
        confidenceLabel:`${Math.round(confidenceValue)}%`,
        description:result.description||''
      })
      this.setData({recognizing:false,result:normalized,hasResult:true,error:'',explanation:null,explainError:'',activeMode:'brief'})
      tracker.trackEvent('vision_recognize_success',{page:'discover',itemId:known.id,source:'vision'})
      this.explainResult('brief')
    }).catch(error=>{
      if(this.destroyed)return
      this.setData({recognizing:false,error:visionAgent.friendlyError(error),hasResult:false,result:null})
      tracker.trackEvent('vision_recognize_failure',{page:'discover',reason:error&&error.message||'unknown'})
    })
  },
  selectTopic(e){
    const id=e.currentTarget.dataset.id
    const known=attractions.concat(foods).find(item=>item.id===id)
    if(!known)return
    const result={
      id:known.id,
      type:entityType(known),
      name:known.name[this.data.locale]||zh(known),
      image:known.image,
      tags:tagsFor(known),
      manual:true,
      confidence:null,
      description:''
    }
    this.setData({imagePath:'',result,hasResult:true,error:'',explanation:null,explainError:'',activeMode:'brief'})
    tracker.trackEvent('vision_topic_select',{page:'discover',itemId:known.id})
    this.explainResult('brief')
  },
  explainResult(mode){
    const result=this.data.result
    if(!result||!result.id)return
    const nextMode=mode||this.data.activeMode||'brief'
    const prompt=`${MODE_PROMPTS[nextMode]||MODE_PROMPTS.brief}「${result.name}」。`
    this.setData({explanationLoading:true,explainError:'',activeMode:nextMode})
    aiOrchestrator.askPet(prompt,this.data.locale,result.id).then(pet=>{
      if(this.destroyed)return
      this.setData({
        explanationLoading:false,
        explanation:{agent:(pet&&pet.agent)||defaultAgent(),content:(pet&&pet.answer)||'',safetyNote:'现场开放与实时信息请以官方最新公告为准。',source:pet&&pet.source},
        explainError:''
      })
    }).catch(error=>{
      if(this.destroyed)return
      this.setData({explanationLoading:false,explainError:'讲解暂时没接上，可以点一下再试。'})
      tracker.trackEvent('vision_explain_failure',{page:'discover',itemId:result.id,reason:error&&error.message||'unknown'})
    })
  },
  changeMode(e){
    const mode=e.currentTarget.dataset.mode
    if(!mode||mode===this.data.activeMode||this.data.explanationLoading)return
    tracker.trackEvent('vision_explain_mode',{page:'discover',itemId:this.data.result&&this.data.result.id,mode})
    this.explainResult(mode)
  },
  retryExplain(){this.explainResult(this.data.activeMode||'brief')},
  openDetail(){
    const result=this.data.result
    if(!result||!result.id)return
    const base=result.type==='food'?'/feature/food/detail?id=':'/feature/attraction/detail?id='
    navigation.navigate(base+result.id)
  },
  onShareAppMessage(){
    return {title:this.data.result&&this.data.result.name?`我在鹤鸣盐城认出了${this.data.result.name}`:'拍一拍，认出眼前的盐城',path:'/pages/ip/index'}
  }
})
