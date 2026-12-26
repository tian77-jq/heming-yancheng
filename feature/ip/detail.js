const tracker=require('../../utils/tracker')
const {ipRoles}=require('../../utils/data')
const {toFeatureAsset}=require('../utils/assets')
const digitalAvatar=require('../../services/digital-avatar-service')
const narrative=require('../../utils/cultural-narrative-engine')
const imprintService=require('../services/cultural-imprint-service')
const characterByLegacy={'rock-goat':'yanYang','sand-fox':'shaHu','camel':'luoTuo'}
Page({
  data:{role:{},storyAvatar:null,story:null,storyLevels:[],voiceSheetVisible:false,voiceSheetTitle:'',voiceSheetBody:'',imprint:null},
  onLoad(options){options=options||{};const story=narrative.getStory(options.storyId);const source=ipRoles.find(item=>item.id===options.id)||ipRoles[0];const role=Object.assign({},source,{image:toFeatureAsset(source.image)});const selectedStory=story||narrative.storiesForCharacter(characterByLegacy[role.id]||'yanYang')[0];const storyAvatar=digitalAvatar.prepare({answerText:selectedStory.narrative||role.story,character:selectedStory.narrator},'');storyAvatar.voiceAssetId=selectedStory.storyId;if(storyAvatar.characterProfile&&storyAvatar.characterProfile.name==='麋鹿')storyAvatar.characterProfile=Object.assign({},storyAvatar.characterProfile,{name:'麋鹿'});this.setData({role,story:selectedStory,storyLevels:narrative.buildLevels(selectedStory),storyAvatar});tracker.trackEvent('page_view',{page:'ip_detail',ipId:role.id,storyId:selectedStory.storyId})},
  recommend(){const title=this.data.story&&this.data.story.title||'盐城文化故事';wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent(`围绕“${title}”帮我规划一天的盐城行程`)+'&source=ip-story'})},
  openCreate(){wx.navigateTo({url:'/pages/ai-create/index?storyId='+(this.data.story&&this.data.story.storyId||'mountain')})},
  earnImprint(){const value=imprintService.earn(this.data.story&&this.data.story.storyId,'story-detail');this.setData({imprint:value});wx.showToast({title:'已收下数字探索印记',icon:'success'})},
  listenStory(){
    const payload=this.data.storyAvatar
    if(!payload)return
    if(payload.avatarState==='SPEAKING'){this.stopStory();return}
    const now=Date.now()
    if(this._voiceTapAt&&now-this._voiceTapAt<400)return
    if(this._voiceBusy)return
    this._voiceTapAt=now;this._voiceBusy=true
    digitalAvatar.speak(payload).then(result=>{
      this._voiceBusy=false
      this.setData({storyAvatar:result})
      const audioUrl=result.audio&&typeof result.audio==='object'?result.audio.url:result.audio
      if(audioUrl){
        if(this.storyAudio&&this.storyAudio.stop)this.storyAudio.stop()
        this.storyAudio=wx.createInnerAudioContext();this.storyAudio.obeyMuteSwitch=false;this.storyAudio.volume=1;this.storyAudio.src=audioUrl
        this.storyAudio.onPlay(()=>this.setData({storyAvatar:Object.assign({},this.data.storyAvatar,{avatarState:'SPEAKING'})}))
        this.storyAudio.onEnded(()=>this.setData({storyAvatar:Object.assign({},this.data.storyAvatar,{avatarState:'IDLE'})}))
        this.storyAudio.onError(error=>{console.log('[VOICE] story audio error',error&&error.errCode||'');this.setData({storyAvatar:Object.assign({},this.data.storyAvatar,{avatarState:'IDLE'}),voiceSheetVisible:true,voiceSheetTitle:'语音文件没能播放',voiceSheetBody:'故事文字已保留在本页，请检查手机媒体音量、静音开关或网络后再试。'})})
        this.storyAudio.play()
      }else{
        const reason=result.voiceReason||'TTS_FAILED'
        const readable=reason==='NO_CREDENTIAL'||reason==='TTS_DISABLED_BY_USER'?'云端语音服务尚未配置授权':reason==='CLOUD_TTS_UNAVAILABLE'||reason==='TTS_CALL_FAILED'?'当前环境暂时连不上云端语音服务':'云端语音合成这次没有返回声音'
        console.log('[VOICE][STORY_NO_AUDIO]',{reason,detail:result.voiceError||''})
        this.setData({voiceSheetVisible:true,voiceSheetTitle:'故事讲解暂时没能出声',voiceSheetBody:`${readable}；故事文字已经放在本页，请检查媒体音量或稍后再试。`})
      }
    }).catch(error=>{this._voiceBusy=false;console.error('[VOICE][STORY_FAIL]',{message:error&&error.message});this.setData({voiceSheetVisible:true,voiceSheetTitle:'故事讲解暂时没能出声',voiceSheetBody:'故事文字已保留在本页，请检查媒体音量或稍后再试。'})})
  },
  closeVoiceSheet(){this.setData({voiceSheetVisible:false})},
  continueVoiceChat(){const story=this.data.story;this.setData({voiceSheetVisible:false},()=>wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent('围绕“'+(story&&story.title||'盐城文化故事')+'”帮我规划一天的盐城行程')}))},
  stopStory(){this.storyAudio&&this.storyAudio.stop&&this.storyAudio.stop();this.setData({storyAvatar:Object.assign({},this.data.storyAvatar,{avatarState:'IDLE'})})}
  ,noop(){}
})
