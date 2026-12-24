const speech=require('../services/speech-text-builder')
const router=require('../services/character-router')

const answer='丹顶鹤湿地有丹顶鹤、蓝马鸡和金雕等有代表性的野生动物。观察时应保持距离，不干扰野生动物。'
const character=router.get('yanYang')
const speakText=speech.build(answer,character)
const pass=/丹顶鹤/.test(speakText)&&/蓝马鸡|金雕/.test(speakText)&&!/中国海盐博物馆|时间线|旅游路线/.test(speakText)
console.log(JSON.stringify({ANSWER_SPEECH_CONSISTENCY:pass?'PASS':'FAIL',character:character.id,answer,speakText},null,2))
if(!pass)process.exitCode=1
