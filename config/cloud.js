module.exports={
  envId:'',
  AI_MODE:'hybrid',
  cloudAiProvider:'cloudbase',
  cloudAiModel:'hy3',
  textModelRouting:{primary:'cloudbase',secondary:'coding-plan',active:'opencsg',fallbackMode:'manual',autoFailover:false},
  codingPlanFunctionName:'codingPlanProxy',
  codingPlanModel:'Deepseek-v4-flash',
  // 盐城站赛期新增：开放盐城 OPC 社区平台模型（OpenCSG AI Gateway）。
  // 小程序端不持有密钥，经微信云托管容器服务 ai-proxy 调用（wx.cloud.callContainer）；
  // 云托管环境绑定本小程序（heming-yancheng），密钥只在该服务环境变量里，不进代码仓库/前端。
  cloudRun:{enabled:true,envId:'heming-yancheng-d6fo0a0c9a490843',serviceName:'ai-proxy',path:'/chat',timeoutMs:30000},
  communityModel:{enabled:true,transport:'cloudrun',functionName:'opencsgProxy',serviceName:'ai-proxy',containerEnvId:'heming-yancheng-d6fo0a0c9a490843',path:'/chat',model:'deepseek-v4.1-flash-1214',timeoutMs:30000},
  providerCapabilities:{
    cloudbase:{provider:'cloudbase',model:'hy3',text:true,toolCalling:true,imageInput:true,reasoning:true,contextLimit:'provider-managed'},
    'coding-plan':{provider:'coding-plan',model:'Deepseek-v4-flash',text:true,toolCalling:true,imageInput:true,reasoning:true,contextLimit:200000},
    opencsg:{provider:'opencsg',model:'deepseek-v4.1-flash-1214',text:true,toolCalling:true,imageInput:true,reasoning:true,contextLimit:'model-card-managed',gateway:'https://opencsg.com/aigateway/v1'}
  },
  textModelRealId:'',
  textModelEndpoint:'CloudBase AI.createModel',
  VISION_MODE:'HUNYUAN_ENABLED',
  visionModes:{LOCAL_ONLY:'LOCAL_ONLY',HUNYUAN_ENABLED:'HUNYUAN_ENABLED',FALLBACK_MODE:'FALLBACK_MODE'},
  hunyuanTravelImageFunctionName:'generateImage',
  imageFunctionName:'generateImage',
  imageProvider:'Tencent CloudBase',
  imageModel:'HY-Image-3.0-Plus-4090-Tob-v1.0',
  imageMode:'HUNYUAN_MODE',
  textMode:'LOCAL_DEMO_MODE',
  // 技术实现保留，但当前比赛版本不开放入口、不发起视觉模型请求，避免图片 token 成本。
  featureVisionEnabled:false,
  visionModel:'glm-5v-turbo',
  visionConfidenceThreshold:0.72,
  visionFunctionName:'visionRecognize'
}

