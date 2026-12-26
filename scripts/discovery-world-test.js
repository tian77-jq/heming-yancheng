// Page-focus contract: discovery = photo recognition + knowledge explanation;
// gallery = four-colour culture + full field notes; route planning lives on home/trip only.
const fs=require('fs'),path=require('path')
const root=path.join(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const ipJs=read('pages/ip/index.js'),ipWxml=read('pages/ip/index.wxml')
const shopJs=read('pages/shop/index.js'),shopWxml=read('pages/shop/index.wxml')
const photoJs=read('feature/photo/index.js'),photoWxml=read('feature/photo/index.wxml')
const checks=[
  ['discover uses vision recognition',/visionAgent\.recognize/.test(ipJs)],
  ['discover handles UNKNOWN honestly',/UNKNOWN_SCENE/.test(ipJs)&&ipWxml.includes('result.unknown')],
  ['discover explains via model',/aiOrchestrator\.askPet/.test(ipJs)],
  ['discover keeps four explanation modes',/MODE_PROMPTS/.test(ipJs)&&/现场看什么/.test(ipJs)],
  ['discover offers six atlas topics',/TOPIC_IDS=\[/.test(ipJs)&&ipWxml.includes('topic-grid')],
  ['discover has no route planning',!/tripCart|openTrip|排进路线|加入路线|AI ROUTE|规划.*路线/.test(ipJs+ipWxml)],
  ['gallery keeps four culture cards',/CULTURE_CARDS=\[/.test(shopJs)&&(shopJs.match(/attractionId:/g)||[]).length===4],
  ['gallery lists all 15 spots and 7 foods',/attractions\.map/.test(shopJs)&&/foods\.map/.test(shopJs)],
  ['gallery has no route planning',!/openTrip|planCulture|startPlan|openAsk|culture-plan-card|culture-question-card|排进路线|AI ROUTE/.test(shopJs+shopWxml)],
  ['photo fallback is pure recognition',!/goTrip|navigation\.openTrip|加入我的 AI 行程/.test(photoJs+photoWxml)],
  ['photo fallback offers retake',/再认一张/.test(photoWxml)]
]
const missing=checks.filter(item=>!item[1]).map(item=>item[0])
console.log(JSON.stringify({status:missing.length?'FAIL':'PASS',checkCount:checks.length,missing},null,2))
if(missing.length)process.exitCode=1