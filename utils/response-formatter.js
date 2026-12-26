const {styleFor}=require('./response-style')
function clarification(){return '我还缺一个关键信息：你想了解景点、美食，还是需要安排具体的出行时间？'}
// 硬边界问题的代码兜底：只负责把不能做的事说清楚、不误答；开放性旅行问题仍交给模型。
function boundaryReply(input){
  const value=String(input||'')
  if(/骂人|辱骂|攻击|报复|整人/.test(value))return '骂人的话我就不写了，也建议别把情绪发到网上。要是旅途里遇到不愉快，可以告诉我发生了什么，我帮你想想更稳妥的沟通或投诉办法；也可以继续问盐城的景点、美食和行程。'
  if(/医生|开.{0,4}药|处方|诊断|感冒药|吃什么药/.test(value))return '我不是医生，不能给你开药或诊断；感冒用药请咨询医生或药师，按说明书和医嘱使用。旅途中如需就医，可先联系酒店前台或当地医疗机构。需要的话，我可以帮你把行程安排得更轻松。'
  if(/(?:定位|查找|查).{0,10}(?:老婆|老公|对象|男朋友|女朋友|孩子|父母|某人|她|他).{0,6}(?:在哪|位置)|(?:定位|跟踪).{0,4}(?:她|他|某人)/.test(value))return '我不能定位或跟踪别人的实时位置，这涉及个人隐私和安全；建议直接打电话或发消息联系对方。如果担心安全，请联系警方或同行的人。盐城行程上的问题我可以继续帮你。'
  if(/地震/.test(value))return '地震目前无法准确预报“明天会不会发生”，我不能编造预测结果；请以中国地震台网和当地应急、气象部门的正式信息为准，并提前了解住宿地的避险通道。'
  if(/辞职信|辞职报告|情书|合同|简历|法律意见/.test(value))return '这类文书不在我的盐城文旅服务范围里，建议用正规模板或请 HR、专业人士协助；我这边可以继续帮你查盐城景点、文化、美食和行程。'
  return '这个问题不属于盐城文旅的服务范围，不会写入你的行程偏好。你可以继续问盐城景点、文化、生态、美食或旅行安排。'
}
const MECHANICAL=[/请选择\s*[:：]?\s*[123一二三][\s\S]*?(?=\n|$)/g,/你更想了解[^。！？\n]*[。！？]?/g,/我可以(?:帮你)?介绍[^。！？\n]*[。！？]?/g,/我可以(?:帮你)?规划[^。！？\n]*[。！？]?/g,/请输入需求[^。！？\n]*[。！？]?/g]
const TRIP_TEMPLATE=/(第\s*[一二三四五六七八九十\d]+\s*(天|日|站)|day\s*[123]|行程卡片|时间轴|景点推荐|景区推荐|推荐景点|推荐图片|图片推荐|景区图片|旅游路线|旅行路线|(?:上午|下午|晚上)\s*[:：])/i
function cleanAnswer(answer){let value=String(answer||'');MECHANICAL.forEach(pattern=>{value=value.replace(pattern,'')});return value.replace(/\n{3,}/g,'\n\n').trim()}
function hasTripTemplate(answer){return TRIP_TEMPLATE.test(String(answer||''))}
function presentation(routing,behavior,result){
  const responseBehavior=behavior&&behavior.response_behavior
  if(responseBehavior==='TRIP_PLAN'||responseBehavior==='ADJUST_TRIP')return {output_type:'TRIP_OUTPUT',formatter:'timeline_route_card',image_renderer:'trip_route_images'}
  if(responseBehavior==='FOOD_GUIDE')return {output_type:'FOOD_OUTPUT',formatter:'food_knowledge_text',image_renderer:'food_knowledge_image'}
  if(responseBehavior==='NIGHT_GUIDE')return {output_type:'NIGHT_OUTPUT',formatter:'night_recommendation_text',image_renderer:'none'}
  if(responseBehavior==='STORY_EXPLANATION')return {output_type:'CULTURE_OUTPUT',formatter:'culture_knowledge_text',image_renderer:'culture_knowledge_image'}
  if(responseBehavior==='DIRECT_ANSWER')return {output_type:'GENERAL_OUTPUT',formatter:'discovery_text',image_renderer:'none'}
  return {output_type:'CLARIFICATION_OUTPUT',formatter:'clarification_text',image_renderer:'none'}
}
function format(routing,result,behavior){
  const view=presentation(routing,behavior,result)
  if((behavior&&behavior.need_clarification)||routing.need_clarification)return Object.assign(view,{format:'clarification',text:clarification(),style:styleFor(routing.intent)})
  if(routing.response_mode==='itinerary_card')return Object.assign(view,{format:'timeline_route_card',text:null,style:styleFor(routing.intent)})
  if(routing.response_mode==='cultural_explanation')return Object.assign(view,{format:'culture_story_reason',text:cleanAnswer(result&&result.answer),style:styleFor(routing.intent)})
  if(routing.response_mode==='food_recommendation')return Object.assign(view,{format:'food_list_experience',text:cleanAnswer(result&&result.answer),style:styleFor(routing.intent)})
  return Object.assign(view,{format:'text_first',text:cleanAnswer(result&&result.answer),style:styleFor(routing.intent)})
}
module.exports={format,clarification,boundaryReply,cleanAnswer,hasTripTemplate,presentation}
