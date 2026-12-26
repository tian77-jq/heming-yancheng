// 盐城识景统一入口：复用打卡识景的真实多模态链路（OpenCSG qwen3.8-flash，经云托管 ai-proxy）。
// 只做候选确认：认出景点才返回知识库 id；认不出返回 UNKNOWN，不把页面上下文当识别结果。
const checkinAI=require('./checkin-ai')
const {attractions,foods}=require('../knowledge/index')

const SERVICE_FAILURE=/PREPARE_FAILED|PROVIDER_NOT_CONFIGURED|CLOUD_FAILED|TIMEOUT|IMAGE_TOO_LARGE|IMAGE_PATH|READ_IMAGE|FS_UNAVAILABLE|OPENCSG|CONTAINER/i

function confidenceText(score,level){
  if(typeof score==='number'&&score>0)return Math.max(0,Math.min(1,score))
  if(level==='high')return 0.92
  if(level==='medium')return 0.78
  return score===0?0:0.5
}

async function recognize(filePath,locale){
  const result=await checkinAI.recognizeAttraction(filePath,{})
  const errorCode=String(result&&result.errorCode||'')
  if(errorCode&&SERVICE_FAILURE.test(errorCode))throw new Error(errorCode.split(':')[0]||'VISION_FAILED')
  if(!result||!result.recognized||!result.attractionId)return {status:'UNKNOWN',reason:'UNKNOWN_SCENE'}
  const entity=entityById(result.attractionId)
  if(!entity)return {status:'UNKNOWN',reason:'UNKNOWN_SCENE'}
  const seen=Array.isArray(result.seen)&&result.seen.length?result.seen.join(' · '):''
  const description=(seen||String(result.intro||'')).slice(0,160)
  return {
    knowledgeId:entity.id,
    entityName:result.attractionName||entity.name&&entity.name['zh-CN']||entity.id,
    category:'attraction',
    confidence:confidenceText(result.confidenceScore,result.confidence),
    description
  }
}

function entityById(id){
  return attractions.concat(foods).find(item=>item.id===id)||null
}

function friendlyError(error){
  const code=String(error&&error.message||'')
  if(/IMAGE_TOO_LARGE|PREPARE_FAILED|IMAGE_PATH|READ_IMAGE|FS_UNAVAILABLE/i.test(code))return '这张照片压缩后仍然偏大，没能传给 AI。可以靠近主体拍，或先截图、裁剪后再试。'
  if(/PROVIDER_NOT_CONFIGURED/i.test(code))return 'AI 识景服务暂未就绪，请稍后再试。'
  if(/CLOUD_FAILED|TIMEOUT|OPENCSG|CONTAINER|NETWORK|VISION_FAILED/i.test(code))return 'AI 识别服务这次没有返回结果，所以不猜。请稍后再拍一张试试。'
  return '这张照片这次没有识别成功，不硬猜。可以换一张对着建筑、动物或景区标牌拍的照片再试。'
}

module.exports={recognize,entityById,friendlyError}