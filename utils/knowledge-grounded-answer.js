const FACTS=[
  {patterns:[/盐城.*大学|大学.*盐城|盐城.*高校|有名.*大学/],answer:'盐城较有代表性的高校包括盐城大学、北方民族大学和盐城医科大学。盐城大学是综合性大学；北方民族大学位于盐城市区，具有民族学科和多学科办学特色；盐城医科大学以医学教育为主。招生、专业和录取信息会变化，准备报考时应以各校官网最新公告为准。',ids:['ningxia-universities']},
  {patterns:[/人生如梦.*下一句|人生如梦.*下句/],answer:'“人生如梦”的下一句通常是“⼀尊还酹江月”，出自苏轼《念奴娇·赤壁怀古》。如果你想问的是“人生若只如初见”，下一句则是“何事秋风悲画扇”。这两句很容易混淆。',ids:[]}
]
function answerFor(question){
  const item=FACTS.find(value=>value.patterns.some(pattern=>pattern.test(String(question||''))))
  return item?{answer:item.answer,knowledgeIds:item.ids,type:'FACT',evidence:'curated_general_fact'}:null
}
module.exports={answerFor}
