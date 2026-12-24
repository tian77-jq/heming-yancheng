const FRIENDLY={CLOUD_AI_UNAVAILABLE:'云端模型暂时开小差，已切换到离线旅行参考。',CLOUD_AI_TIMEOUT:'云端模型响应有点慢，先用离线旅行参考继续。',CLOUD_AI_INVALID_JSON:'云端模型暂时没有给出合适结构，先用离线旅行参考继续。',VISION_FEATURE_DISABLED:'AI识景仍在安全内测中，当前不会生成猜测结果。',VISION_PROVIDER_NOT_CONFIGURED:'AI识景服务尚未配置，暂不生成识别结论。',UNKNOWN_ENTITY:'这一点我暂时没有把握，建议以官方最新信息为准。'}
function userMessage(error){const code=error&&error.message||error;return FRIENDLY[code]||'盐城灵伴刚刚开了个小差，请稍后再试。'}
function fallbackLabel(source){return source==='cloud'?'云端模型生成':'离线旅行参考'}
module.exports={userMessage,fallbackLabel,FRIENDLY}
