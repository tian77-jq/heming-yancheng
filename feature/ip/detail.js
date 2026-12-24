const tracker=require('../../utils/tracker')
const {ipRoles}=require('../../utils/data')
const {toFeatureAsset}=require('../utils/assets')
const digitalAvatar=require('../../services/digital-avatar-service')
const narrative=require('../../utils/cultural-narrative-engine')
const imprintService=require('../services/cultural-imprint-service')
const characterByLegacy={'rock-goat':'yanYang','sand-fox':'shaHu','camel':'luoTuo'}
Page({
  data:{role:{},storyAvatar:null,story:null,storyLevels:[],voiceSheetVisible:false,voiceSheetTitle:'',voiceSheetBody:'',imprint:null},
  onLoad(options){options=options||{};const story=narrative.getStory(options.storyId);const source=ipRoles.find(item=>item.id===options.id)||ipRoles[0];const role=Object.assign({},source,{image:toFeatureAsset(source.image)});const selectedStory=story||narrative.storiesForCharacter(characterByLegacy[role.id]||'yanYang')[0];const storyAvatar=digitalAvatar.prepare({answerText:selectedStory.narrative||role.story,character:selectedStory.narrator},'');if(storyAvatar.characterProfile&&storyAvatar.characterProfile.name==='麋鹿')storyAvatar.characterProfile=Object.assign({},storyAvatar.characterProfile,{name:'麋鹿'});this.setData({role,story:selectedStory,storyLevels:narrative.buildLevels(selectedStory),storyAvatar});tracker.trackEvent('page_view',{page:'ip_detail',ipId:role.id,storyId:selectedStory.storyId})},
  recommend(){const title=this.data.story&&this.data.story.title||'盐城文化故事';wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent(`围绕“${title}”帮我规划一天的盐城行程`)+'&source=ip-story'})},
  openCreate(){wx.navigateTo({url:'/pages/ai-create/index?storyId='+(this.data.story&&this.data.story.storyId||'mountain')})},
  earnImprint(){const value=imprintService.earn(this.data.story&&this.data.story.storyId,'story-detail');this.setData({imprint:value});wx.showToast({title:'已收下数字探索印记',icon:'success'})},
  listenStory(){const copy=require('../../utils/voice-coming-soon').copy(this.data.story&&this.data.story.narrator);this.setData({voiceSheetVisible:true,voiceSheetTitle:copy.title,voiceSheetBody:copy.body})},
  closeVoiceSheet(){this.setData({voiceSheetVisible:false})},
  continueVoiceChat(){const story=this.data.story;this.setData({voiceSheetVisible:false},()=>wx.navigateTo({url:'/pages/trip/index?mode=plan&prompt='+encodeURIComponent('围绕“'+(story&&story.title||'盐城文化故事')+'”帮我规划一天的盐城行程')}))},
  stopStory(){this.storyAudio&&this.storyAudio.stop&&this.storyAudio.stop();this.setData({storyAvatar:Object.assign({},this.data.storyAvatar,{avatarState:'IDLE'})})}
  ,noop(){}
})
