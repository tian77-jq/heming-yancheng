const imageService=require('../../services/image-service')
const analytics=require('../../services/analytics-service')
const narrative=require('../../utils/cultural-narrative-engine')
const imageComposition=require('../../utils/image-composition')
function friendlyError(result){
  const code=String(result&&result.code||'').toUpperCase(),detail=String(result&&result.detail||'').toUpperCase()
  if(code==='-504003'||code.indexOf('FUNCTIONS_TIME_LIMIT_EXCEEDED')>=0||detail.indexOf('FUNCTIONS_TIME_LIMIT_EXCEEDED')>=0)return '云函数超时：请稍后重试'
  if(code.indexOf('AUTH')>=0||code.indexOf('PERMISSION')>=0||detail.indexOf('UNAUTHORIZED')>=0)return '腾讯混元权限未开通，请检查云函数服务账号权限'
  if(code==='429'||code.indexOf('QUOTA')>=0||code.indexOf('LIMIT')>=0||detail.indexOf('429')>=0)return '腾讯混元当前触发限流或额度不足（429），请稍后重试'
  return (result&&result.message)||'AI创作暂时不可用，请稍后重试'
}
const {scenicCollabs}=require('../../utils/data')
const LOCAL_KEYS=[['盐城|海盐文化|湿地','丹顶鹤湿地'],['条子泥|湿地|东台','条子泥'],['海盐|陵','中国海盐博物馆'],['串场河|峡谷|渡','串场河古渡'],['盐城市区|城市|夜色|老城','盐城市区']]
function localSceneFor(name){
  const pair=LOCAL_KEYS.find(item=>new RegExp(item[0]).test(String(name||'')))||LOCAL_KEYS[0]
  const found=scenicCollabs.find(item=>String(item.title||'').indexOf(pair[1])>=0||String(item.scenicName||'').indexOf(pair[1])>=0)
  return {image:found?found.image:(pair[1]==='盐城市区'?'/assets/thumbs/scenic-collab/yancheng_salt_museum.jpg':'/assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg'),location:pair[1]}
}
function buildLocalComposition(input){
  const scene=localSceneFor(input&&input.scene)
  return {success:true,provider:'local-composition',source:'LOCAL_DEMO_MODE',mode:'OFFLINE_TEMPLATE_CARD',isLocalComposition:true,imageUrl:scene.image,message:'云端生图暂不可用，已用真实实景图与文字排版生成体验卡（未调用云端 AI 生图）。'}
}
Page({
  data:{prompt:'',scene:'丹顶鹤湿地',culture:'海盐文化',pet:'丹顶鹤',style:'文旅纪念卡',storyId:'mountain',loading:false,saved:false,error:'',notice:'',promptObject:null,imageUrl:'',result:null,composition:null},
  onLoad(options){const story=narrative.getStory(options&&options.storyId)||narrative.getStory('mountain');this.setData({storyId:story.storyId,scene:story.location},()=>this.setData({prompt:narrative.buildCreatePrompt(story,story.location,this.data.style)}))},
  input(e){this.setData({prompt:e.detail.value,error:'',notice:'',saved:false})},
  choose(e){
    const field=e.currentTarget.dataset.field,value=e.currentTarget.dataset.value
    const next=Object.assign({},this.data,{[field]:value})
    const story=narrative.getStory(next.storyId||this.data.storyId)||narrative.getStory('mountain')
    const prompt=narrative.buildCreatePrompt(story,next.scene,next.style)+` 使用${next.pet}原创萌宠IP，融入${next.culture}元素。`
    this.setData({[field]:value,prompt,error:'',notice:'',saved:false,promptObject:null,imageUrl:'',result:null,composition:null})
    wx.nextTick(()=>this.setData({prompt}))
  },
  generate(){
    const prompt=String(this.data.prompt||'').trim()
    if(!prompt)return this.setData({error:'请先选择景区、文化、萌宠和风格，或输入提示词'})
    const input={scene:this.data.scene,culture:this.data.culture,pet:this.data.pet,style:this.data.style}
    this.setData({loading:true,saved:false,error:'',notice:'',promptObject:null,imageUrl:'',result:null,composition:null})
    imageService.generateImage(input).then(original=>{
      const result=original||{},imageUrl=result.imageUrl||''
      const resolved=(result.success===false||!imageUrl)&&result.code!=='AI_IMAGE_DISABLED'?buildLocalComposition(input):result
      const finalImageUrl=resolved.imageUrl||''
      analytics.track('work_generated',{mode:resolved.source||'LOCAL_DEMO_MODE',scene:input.scene})
      console.log('[CREATE_RUNTIME_RESULT]',{provider:resolved.provider,mode:resolved.source,status:resolved.success?'success':'failed',code:result.code,hasImageUrl:Boolean(finalImageUrl),localComposition:Boolean(resolved.isLocalComposition),rawMessage:result.message})
      const composition=imageComposition.buildComposition({location:this.data.scene,character:this.data.pet,quote:prompt})
      this.setData({promptObject:resolved.prompt||input,imageUrl:finalImageUrl,result:resolved,composition,saved:false,loading:false,error:resolved.success===false?friendlyError(resolved):'',notice:resolved.isLocalComposition?resolved.message:''})
    }).catch(error=>{console.error('[CREATE_RUNTIME_LOG]',error);this.setData({loading:false,error:'当前生成失败，请稍后重试'})})
  },
  saveWork(){
    if(this.data.saved)return
    const result=this.data.result,isRemote=Boolean(result&&String(result.provider||'').indexOf('hunyuan')===0),isLocal=Boolean(result&&result.isLocalComposition===true)
    if(!result||!this.data.imageUrl||(!isRemote&&!isLocal))return wx.showToast({title:'当前没有可保存的作品，请先生成',icon:'none'})
    const savedImage=result.fileID||this.data.imageUrl
    const work={id:'work-'+Date.now(),userId:'anonymous',theme:this.data.style,location:this.data.scene,scene:this.data.scene,culture:this.data.culture,pet:this.data.pet,prompt:this.data.prompt||'',composition:this.data.composition||null,image:savedImage,imageUrl:savedImage,fileID:result.fileID||'',provider:isRemote?'hunyuan':'local-composition',sdk:result.sdk||'',model:result.model||'',createdAt:new Date().toISOString(),source:isRemote?'HUNYUAN_MODE':'LOCAL_COMPOSITION',commercialStatus:isRemote?'PERSONAL_ONLY':'LOCAL_DEMO_ONLY',isLocalComposition:isLocal}
    const works=wx.getStorageSync('digitalAssets')||[]
    works.push(work)
    wx.setStorageSync('digitalAssets',works.slice(-50))
    this.setData({saved:true})
    wx.showToast({title:isRemote?'作品已保存':'本地体验卡已保存',icon:'success'})
  },
  openStar(){wx.switchTab({url:'/pages/admin/index'})}
})