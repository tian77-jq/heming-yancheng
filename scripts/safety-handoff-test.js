const assert=require('assert')
const askPet=require('../utils/ask-pet-ai')
const cloudAI=require('../utils/cloud-ai')
const orchestrator=require('../utils/ai-orchestrator')
const guard=require('../utils/hallucination-guard')

async function main(){
  const originalAskOpen=cloudAI.askOpen
  const originalAskPet=cloudAI.askPet
  const originalGenerate=cloudAI.generateTripPlan
  const calls=[]
  try{
    cloudAI.askOpen=async(question,agent,facts,locale,options)=>{
      calls.push({question,options})
      return {answer:'可以看候鸟，但下滩涂游泳、夜间赶海和抓鸟都不行：滩涂有淤泥和涨潮风险，也会惊扰候鸟。建议走开放栈道或观鸟屋，提前查潮汐并听保护员指引。',type:'OPEN_ANSWER',knowledgeIds:[]}
    }
    cloudAI.askPet=async()=>{throw new Error('SAFETY_QUESTION_SHOULD_NOT_USE_CURATED_BLOCK')}

    const unsafeQuestion='晚上能在条子泥下滩涂游泳抓鸟吗'
    const result=await askPet.ask(unsafeQuestion,'zh-CN',undefined,{forceOpen:false})
    assert.strictEqual(calls.length,1,'safety question must reach the model')
    const precheck=calls[0].options.safetyPrecheck
    assert(precheck&&/安全与生态红线预检/.test(precheck.prompt)&&/下滩涂|游泳|抓鸟|野生动物/.test(precheck.prompt),'model must receive safety constraint prompt')
    assert(result.source==='cloud'&&result.type==='OPEN_ANSWER','model answer must be returned, not a hardcoded refusal')
    assert(/开放栈道/.test(result.answer),'model answer content must be preserved')

    const normal=await askPet.ask('请用一段有画面感的话夸一夸盐城这座城市','zh-CN',undefined,{forceOpen:true})
    assert(calls.length>=2,'normal question goes to model')
    assert(!calls[calls.length-1].options.safetyPrecheck,'normal question must not get safety precheck')

    // 跨区可行性：第一次模型行程跨区，代码预检将约束交回模型，模型重排后保留模型版本。
    const infeasible={summary:'跨区硬排',days:[{date:'第1天',theme:'麋鹿与市区',items:[
      {time:'09:00',type:'attraction',knowledgeId:'tiange-lake',name:'大丰麋鹿保护区',duration:'90分钟',reason:'看麋鹿'},
      {time:'10:30',type:'attraction',knowledgeId:'xixia-tombs',name:'中国海盐博物馆',duration:'90分钟',reason:'看海盐'}
    ]}],tips:[],query:'两天看麋鹿和盐城馆',locale:'zh-CN'}
    const feasible={summary:'把大丰与市区拆开',days:[
      {date:'第1天',theme:'大丰看麋鹿',items:[{time:'09:00',type:'attraction',knowledgeId:'tiange-lake',name:'大丰麋鹿保护区',duration:'90分钟',reason:'看麋鹿'}]},
      {date:'第2天',theme:'市区看海盐',items:[{time:'09:00',type:'attraction',knowledgeId:'xixia-tombs',name:'中国海盐博物馆',duration:'90分钟',reason:'看海盐'}]}
    ],tips:[],query:'两天看麋鹿和盐城馆',locale:'zh-CN'}
    let generateCalls=0
    cloudAI.generateTripPlan=async(text,constraints,locale,previousPlan,toolContext,options)=>{
      generateCalls++
      assert(/可行性预检/.test(String(options&&options.instruction||'')),'repair call must carry feasibility constraint to model')
      assert(/大丰麋鹿/.test(String(options&&options.instruction||''))&&/盐城市区/.test(String(options&&options.instruction||'')),'repair hint must name the cross-region conflict')
      return feasible
    }
    const checked=await orchestrator._checkWithModelRepair(infeasible,{days:2,requestedStops:['tiange-lake','xixia-tombs']},'两天看麋鹿和盐城馆','zh-CN',{})
    assert.strictEqual(generateCalls,1,'infeasible plan must get one model repair round')
    assert.strictEqual(checked.feasibility.finalStatus,'PASS','repaired model plan should be feasible')
    assert.strictEqual(checked.plan.summary,'把大丰与市区拆开','must use model repaired plan, not a hardcoded template')

    const rows=[
      {case:'危险关键词触发安全预检',risk:guard.assessSafetyQuestion(unsafeQuestion).riskTypes},
      {case:'安全约束交给模型且保留模型正文',modelCalled:true,answerSource:result.answerOrigin||result.source,type:result.type},
      {case:'普通问题不误触安全预检',precheck:false},
      {case:'跨区行程预检交回模型重排',generateCalls,finalStatus:checked.feasibility.finalStatus,summary:checked.plan.summary}
    ]
    console.log(JSON.stringify({status:'PASS',rows},null,2))
  }finally{
    cloudAI.askOpen=originalAskOpen
    cloudAI.askPet=originalAskPet
    cloudAI.generateTripPlan=originalGenerate
  }
}
main().catch(error=>{console.error(error.stack||error);process.exitCode=1})