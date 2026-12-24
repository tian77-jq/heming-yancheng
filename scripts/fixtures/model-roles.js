// Role boundary: GPT Luna develops this repository; it never answers end users.
const DEVELOPMENT_MODEL='GPT_LUNA'
const RUNTIME_PRIMARY={provider:'cloudbase',model:'hy3',role:'USER_RUNTIME_TEXT_MODEL',status:'ACTIVE'}
const RUNTIME_SECONDARY={provider:'coding-plan',model:'Deepseek-v4-flash',role:'USER_RUNTIME_TEXT_MODEL',status:'STANDBY'}
// 盐城站赛期新增：开放盐城 OPC 社区平台模型经云函数 opencsgProxy 调用。
const RUNTIME_COMMUNITY={provider:'opencsg',model:'deepseek-v4.1-flash-1214',role:'COMPETITION_COMMUNITY_TEXT_MODEL',status:'ACTIVE'}

const productionProviderRegistry=[RUNTIME_PRIMARY,RUNTIME_SECONDARY,RUNTIME_COMMUNITY]

module.exports={
  DEVELOPMENT_MODEL,
  RUNTIME_PRIMARY_MODEL:'HUNYUAN_HY3',
  RUNTIME_SECONDARY_MODEL:'DEEPSEEK_V4_FLASH',
  RUNTIME_COMMUNITY_MODEL:'DEEPSEEK_V4_1_FLASH_1214',
  runtimePrimary:RUNTIME_PRIMARY,
  runtimeSecondary:RUNTIME_SECONDARY,
  runtimeCommunity:RUNTIME_COMMUNITY,
  productionProviderRegistry,
  traffic:{HUNYUAN_HY3:1,DEEPSEEK_V4_FLASH:0,OPENCSG_COMMUNITY:1,GPT_LUNA:null}
}
