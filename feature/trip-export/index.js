const {attractions,foods}=require('../../knowledge/index')
const amap=require('../../utils/amap-location-context')

const AMAP_NOTE='2026-12-23 静态估算（含高德路线查询快照），非实时；出发前请在高德地图复核。'
const IMAGE_NOTE='实景图仅用于非商业竞赛展示，版权归原作者/原发布机构所有；页面已保留作者、媒体与原文链接。'

function wrapByChars(text,maxChars){
  const raw=String(text||'').replace(/\s+/g,' ').trim()
  if(!raw)return ['']
  const out=[]
  for(let i=0;i<raw.length;i+=maxChars)out.push(raw.slice(i,i+maxChars))
  return out
}
function creditOf(item){
  const id=item.knowledgeId||item.id
  let source=attractions.find(x=>x.id===id)||foods.find(x=>x.id===id)
  if(!source){
    const name=String(item.name||'').replace(/[（(].*?[）)]/g,'')
    source=attractions.concat(foods).find(x=>{const n=(x.name&&x.name['zh-CN'])||'';return n&&(n.indexOf(name)>=0||name.indexOf(n.replace(/[（(].*?[）)]/g,''))>=0)})
  }
  if(!source)return ''
  return source.imageCredit||''
}
function buildText(ctx){
  const {plan,prompt}=ctx
  const c=plan.constraints||{}
  const lines=[]
  lines.push('鹤鸣盐城 · AI 行程卡')
  lines.push('需求：'+(prompt||'（未填写）'))
  if(plan.summary)lines.push('概述：'+plan.summary)
  const meta=[]
  if(c.days)meta.push(c.days+' 天')
  if(plan.cityLabel)meta.push(plan.cityLabel)
  if(c.pace)meta.push(c.pace==='relaxed'?'轻松节奏':'均衡节奏')
  if(c.budget)meta.push('预算 '+c.budget)
  if(meta.length)lines.push(meta.filter(Boolean).join(' · '))
  lines.push('')
  ;(plan.days||[]).forEach((day,di)=>{
    lines.push(`【第 ${di+1} 天】${day.date||''}${day.theme?' · '+day.theme:''}`)
    ;(day.items||[]).forEach(item=>{
      const typeLabel=item.type==='food'?'盐城味道':item.type==='rest'?'弹性时间':item.type==='transit'?'交通衔接':'目的地'
      lines.push(`${item.time||'时间弹性'} · ${item.name||''}（${typeLabel}）`)
      if(item.reason)lines.push('  理由：'+item.reason)
      if(item.duration)lines.push('  停留：'+item.duration)
      if(item.amap){
        if(item.amap.searchOnly){
          lines.push(`  高德找店：${item.amap.searchKeyword||item.amap.short}（${item.amap.city||'盐城'}）——搜索当地店铺，查看地址、营业与导航`)
          lines.push(`  高德搜索：${item.amap.uri||''}`)
        }else{
          lines.push(`  高德坐标：${item.amap.latitude}, ${item.amap.longitude}（距盐城站约 ${item.amap.fromStation.distanceKm} km / ${item.amap.fromStation.durationMin} 分钟，静态）`)
          lines.push(`  高德定位：${item.amap.uri||amap.amapMarkerUrl(item.amap.spotId)||''}`)
        }
      }
      const credit=creditOf(item)
      if(credit)lines.push('  图源：'+credit)
    })
    lines.push('')
  })
  if(plan.amapContext&&Array.isArray(plan.amapContext.legs)&&plan.amapContext.legs.length){
    lines.push('【高德路况参考】')
    plan.amapContext.legs.forEach(leg=>lines.push('· '+leg.label))
    lines.push(plan.amapContext.note||AMAP_NOTE)
    lines.push('')
  }
  if(Array.isArray(plan.tips)&&plan.tips.length){
    lines.push('【出发前请确认】')
    plan.tips.forEach(tip=>lines.push('· '+tip))
    lines.push('')
  }
  lines.push('——')
  lines.push('本行程由 AI 生成；车程为 '+AMAP_NOTE)
  lines.push(IMAGE_NOTE)
  return lines.join('\n')
}
function buildPosterLines(ctx,days,credits){
  const out=[]
  const push=(text,size,color,extraGap)=>{wrapByChars(text,Math.max(8,Math.floor(654/size))).forEach((line,index,arr)=>out.push({text:line,size,color,extraGap:index===arr.length-1?(extraGap||0):0}))}
  push('鹤鸣盐城 · AI 行程卡',44,'#ffffff',6)
  push('AI 规划 × 高德坐标 × 实景图源',22,'#cfe6e6',18)
  push(ctx.plan.summary||'你的盐城行程',26,'#183b45',16)
  days.forEach((day,di)=>{
    push(`第 ${di+1} 天 · ${day.date||''}${day.theme?'｜'+day.theme:''}`,30,'#155e75',10)
    day.items.forEach(item=>{
      const typeLabel=item.type==='food'?'盐城味道':item.type==='rest'?'弹性时间':item.type==='transit'?'交通衔接':'目的地'
      push(`${item.time||'弹性'} · ${item.name||''}（${typeLabel}）`,25,'#243b42',4)
      if(item.reason)push(item.reason,20,'#5c6d70',2)
      if(item.duration)push(`停留：${item.duration}`,19,'#5c6d70',2)
      if(item.amap)push(item.amap.searchOnly?`高德找店：${item.amap.short}（${item.amap.city||'盐城'}）· 搜索链接见导出文本`:`高德坐标 ${item.amap.latitude}, ${item.amap.longitude} · 距盐城站约 ${item.amap.fromStation.distanceKm}km/${item.amap.fromStation.durationMin}分钟（静态）`,18,'#2f6f77',10)
    })
  })
  if(credits.length)push('实景图源：'+credits.join('；'),17,'#6b7c7f',10)
  push('本行程由 AI 生成；车程为 '+AMAP_NOTE,17,'#6b7c7f',4)
  push('实景图仅用于非商业竞赛展示，版权归原作者/原发布机构所有。',17,'#6b7c7f',0)
  return out
}
function estimatePosterHeight(lines){
  let h=120+368+42
  lines.forEach(l=>{h+=Math.round(l.size*1.55)+l.extraGap})
  return Math.max(1500,Math.min(4200,h+120))
}
function typeLabel(type){return type==='food'?'盐城味道':type==='rest'?'弹性时间':type==='transit'?'交通衔接':'目的地'}

Page({
  data:{ready:false,error:'',plan:null,days:[],exportText:'',posterHeight:1800,posterPath:'',posterReady:false,credits:[],prompt:'',ui:{exportTitle:'盐城行程卡',exportCopy:'复制完整行程',exportPoster:'保存行程长图',exportHint:'文本与长图都会带高德坐标、静态车程参考和实景图来源说明。',amapOpen:'地图查看',amapFallback:'已复制高德定位链接',amapTitle:'高德坐标',exportNote:'本行程由 AI 生成，车程为 2026-12-23 静态估算，出发前请在高德地图复核。'}},
  onLoad(){
    let ctx=null
    try{ctx=wx.getStorageSync('hm_trip_export')}catch(error){console.error('[TRIP_EXPORT][READ_FAIL]',error&&error.message)}
    const plan=ctx&&ctx.plan
    if(!plan||!Array.isArray(plan.days)||!plan.days.length){this.setData({error:'还没有可导出的行程，请先在“鹤鸣引路”中生成一条路线。'});return}
    const days=plan.days.map((day,di)=>({date:day.date||`第 ${di+1} 天`,items:(day.items||[]).map(item=>{
      const amapInfo=item.amap?Object.assign({},item.amap,{uri:item.amap.uri||amap.amapMarkerUrl(item.amap.spotId)}):null
      const credit=creditOf(item)
      return {time:item.time||'弹性',name:item.name||'',type:item.type||'attraction',typeLabel:typeLabel(item.type),reason:item.reason||'',duration:item.duration||'',image:item.image||'',amap:amapInfo,credit}
    })}))
    const credits=[]
    days.forEach(day=>day.items.forEach(item=>{if(item.credit&&!credits.includes(item.credit))credits.push(item.credit)}))
    const textCtx={plan,prompt:ctx.prompt||''}
    const exportText=buildText(textCtx)
    const posterLines=buildPosterLines(textCtx,days,credits)
    this._posterLines=posterLines
    const posterHeight=estimatePosterHeight(posterLines)
    this.setData({ready:true,plan,prompt:ctx.prompt||'',days,exportText,credits,posterHeight})
    console.log('[TRIP_EXPORT][READY]',{days:days.length,items:days.reduce((n,d)=>n+d.items.length,0),credits:credits.length})
  },
  copyAll(){
    if(!this.data.exportText)return
    wx.setClipboardData({data:this.data.exportText,success:()=>wx.showToast({title:'行程已复制，可粘贴到微信/备忘录',icon:'none'})})
  },
  drawPoster(callback){
    if(!this.data.plan)return
    const lines=this._posterLines||[]
    const width=750
    const ctx=wx.createCanvasContext('tripPoster',this)
    ctx.setFillStyle('#ffffff');ctx.fillRect(0,0,width,this.data.posterHeight)
    ctx.setFillStyle('#0f4c5c');ctx.fillRect(0,0,width,108)
    let y=52
    // 标题行（白字）放在顶部色带内
    const titleLine=lines[0]
    if(titleLine){ctx.setFillStyle('#ffffff');ctx.setFontSize(40);ctx.fillText(titleLine.text,48,y);y=92
      ctx.setFillStyle('#cfe6e6');ctx.setFontSize(20);ctx.fillText('AI 规划 × 高德坐标 × 实景图源',48,y)}
    // 实景头图
    const hero='/assets/thumbs/banners/ningxia-hero-v1.jpg'
    try{ctx.drawImage(hero,0,120,width,368)}catch(error){console.warn('[TRIP_EXPORT][HERO_FAIL]',error&&error.message)}
    y=120+368+44
    // 跳过前两行（已在顶部画过）
    for(let i=2;i<lines.length;i++){
      const line=lines[i]
      if(y>this.data.posterHeight-96)break
      ctx.setFillStyle(line.color||'#243b42')
      ctx.setFontSize(line.size)
      ctx.fillText(line.text,48,y)
      y+=Math.round(line.size*1.55)+(line.extraGap||0)
    }
    ctx.setFillStyle('#e7f0ef');ctx.fillRect(0,this.data.posterHeight-70,width,70)
    ctx.setFillStyle('#46676d');ctx.setFontSize(18);ctx.fillText('鹤鸣盐城 · 实景图仅用于非商业竞赛展示 · 高德车程为静态参考',48,this.data.posterHeight-30)
    ctx.draw(false,()=>{
      setTimeout(()=>{
        wx.canvasToTempFilePath({canvasId:'tripPoster',x:0,y:0,width,height:this.data.posterHeight,destWidth:width,destHeight:this.data.posterHeight,success:res=>{this.setData({posterPath:res.tempFilePath,posterReady:true});if(typeof callback==='function')callback(res.tempFilePath)},fail:error=>{console.error('[TRIP_EXPORT][CANVAS_FAIL]',error);wx.showToast({title:'长图生成失败，请先复制文本',icon:'none'})}},this)
      },220)
    })
  },
  savePoster(){
    const save=filePath=>{wx.saveImageToPhotosAlbum({filePath,success:()=>wx.showToast({title:'行程长图已保存到相册',icon:'success'}),fail:error=>{
      if(String(error&&error.errMsg||'').includes('auth'))wx.showModal({title:'需要相册权限',content:'请在设置中允许保存图片，或先复制行程文本。',confirmText:'去设置',success:r=>{if(r.confirm)wx.openSetting({})}})
      else wx.showToast({title:'保存失败，可先复制行程文本',icon:'none'})
    }})}
    if(this.data.posterPath)save(this.data.posterPath)
    else this.drawPoster(save)
  },
  previewPoster(){
    if(this.data.posterPath)wx.previewImage({urls:[this.data.posterPath]})
    else this.drawPoster(path=>wx.previewImage({urls:[path]}))
  },
  openAmap(e){
    const data=e&&e.currentTarget&&e.currentTarget.dataset||{}
    const name=String(data.name||'盐城点位'),uri=String(data.uri||'')
    const searchOnly=String(data.search||'')==='1'||data.lat===undefined||data.lat===''||data.lat===null||data.lng===undefined||data.lng===''||data.lng===null
    const copySearch=()=>{if(!uri){wx.showToast({title:'该点位暂无高德链接',icon:'none'});return}wx.setClipboardData({data:uri,success:()=>{if(wx.showModal)wx.showModal({title:'去高德搜索「'+name+'」',content:'搜索链接已复制。打开高德地图，把链接粘贴到搜索框，就能查看地址、营业时间和导航。',showCancel:false,confirmText:'知道了'});else wx.showToast({title:'已复制高德找店链接',icon:'none'})}})}
    if(searchOnly){copySearch();return}
    const latitude=Number(data.lat),longitude=Number(data.lng)
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude)){copySearch();return}
    const fallback=()=>{if(uri&&wx.setClipboardData){wx.setClipboardData({data:uri,success:()=>wx.showToast({title:this.data.ui.amapFallback,icon:'none'})})}}
    wx.openLocation({latitude,longitude,name,address:'盐城 · 高德坐标（2026-12-23 静态）',scale:14,fail:fallback})
  },
  goBack(){wx.navigateBack({fail:()=>wx.switchTab({url:'/pages/index/index'})})},
  onShareAppMessage(){return {title:'鹤鸣盐城 · AI 行程卡',path:'/pages/trip/index'}}
})