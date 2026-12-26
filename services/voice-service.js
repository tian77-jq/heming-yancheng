// 真实语音合成：调用已部署的 ttsSpeak 云函数，拿到云存储 fileID 后换取临时播放 URL。
// 任何一步失败都返回明确错误码，页面据此给出“文字讲解 + 失败原因”，不再假装有声音。
const GUIDE_AUDIO=require('../config/voice-guide-audio')

const TTS_ENV='cloudbase-d6g1u2dzk45c62fc1'

function status(){return {available:true,mode:'GUIDE_AUDIO',reason:''}}

function tempUrl(fileID){
  return new Promise((resolve,reject)=>{
    wx.cloud.getTempFileURL({fileList:[fileID],config:{env:TTS_ENV}}).then(result=>{
      const item=result&&result.fileList&&result.fileList[0]
      if(item&&item.tempFileURL)return resolve(item.tempFileURL)
      reject(Object.assign(new Error('TTS_TEMP_URL_FAILED'),{code:'TTS_TEMP_URL_FAILED'}))
    }).catch(error=>reject(Object.assign(new Error(error&&error.errMsg||'TTS_TEMP_URL_FAILED'),{code:'TTS_TEMP_URL_FAILED'})))
  })
}

function callTts(text,character,options={}){
  return new Promise((resolve,reject)=>{
    if(typeof wx==='undefined'||!wx.cloud||typeof wx.cloud.callFunction!=='function'){
      return reject(Object.assign(new Error('CLOUD_TTS_UNAVAILABLE'),{code:'CLOUD_TTS_UNAVAILABLE'}))
    }
    try{if(typeof wx.cloud.init==='function')wx.cloud.init({traceUser:true})}catch(error){}
    let settled=false
    const timer=setTimeout(()=>{if(settled)return;settled=true;reject(Object.assign(new Error('TTS_TIMEOUT'),{code:'TTS_TIMEOUT'}))},options.timeoutMs||15000)
    wx.cloud.callFunction({name:'ttsSpeak',config:{env:TTS_ENV},data:{character,text:String(text||'').slice(0,600)}}).then(response=>{
      if(settled)return;settled=true;clearTimeout(timer)
      const result=response&&response.result||{}
      if(!result.success||!result.audioFileId){
        return reject(Object.assign(new Error(result.errorMessage||result.message||result.errorCode||'TTS_FAILED'),{code:result.errorCode||'TTS_FAILED',stage:result.stage||'',raw:result}))
      }
      tempUrl(result.audioFileId).then(audio=>resolve({audio,audioFileId:result.audioFileId,subtitles:result.subtitles||[],character:result.character||character,voiceType:result.voiceType||'',cached:Boolean(result.cached),provider:result.provider||'tencent-tts'})).catch(reject)
    }).catch(error=>{
      if(settled)return;settled=true;clearTimeout(timer)
      const code=error&&(error.errCode||error.code)||'TTS_CALL_FAILED'
      reject(Object.assign(new Error(error&&(error.errMsg||error.message)||'TTS_CALL_FAILED'),{code}))
    })
  })
}

function synthesize(text,character='shaHu',options={}){
  const safe=String(text||'').replace(/\s+/g,' ').trim()
  if(!safe)return Promise.reject(Object.assign(new Error('EMPTY_TTS_TEXT'),{code:'EMPTY_TTS_TEXT'}))
  const wanted=['yanYang','shaHu','luoTuo'].includes(character)?character:'shaHu'
  const assetId=String(options.assetId||'').trim()
  const matched=assetId&&GUIDE_AUDIO[assetId]
  if(matched||GUIDE_AUDIO.generic){
    return Promise.resolve({audio:matched||GUIDE_AUDIO.generic,audioFileId:'',subtitles:[],character:wanted,voiceType:'prebuilt-guide',cached:true,provider:'prebuilt-guide',assetId:matched?assetId:'generic'})
  }
  return callTts(safe,wanted,options).catch(error=>{
    // 历史部署里只给 yanYang 配了稳定音色；其他角色音色未配置时先用已授权音色兜底，
    // 页面仍标注当前角色，不谎称音色失败。
    const canFallback=wanted!=='yanYang'&&/INVALID_VOICE|NO_VOICE|VOICE_NOT/i.test(String(error.code||'')+' '+String(error.message||''))
    if(!canFallback)throw error
    console.warn('[VOICE][FALLBACK_VOICE]',{from:wanted,to:'yanYang',code:error.code})
    return callTts(safe,'yanYang',options)
  })
}

module.exports={status,synthesize}