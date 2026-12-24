const router = require('../services/character-router')

const cases = [
  ['丹顶鹤湿地有哪些珍稀动物？', 'yanYang'],
  ['海盐文化有什么文化价值？', 'yanYang'],
  ['中国海盐博物馆为什么重要？', 'luoTuo'],
  ['海盐王朝有什么特点？', 'luoTuo'],
  ['盐城有什么值得吃的？', 'shaHu'],
  ['盐城八大碗哪里值得吃？', 'shaHu'],
  ['盐城市区晚上去哪里玩？', 'shaHu'],
  ['三天盐城怎么玩？', 'shaHu'],
  ['条子泥几点去比较好？', 'shaHu'],
  ['海盐文化为什么值得去？', 'yanYang']
]

const results = cases.map(([question, expected]) => {
  const actual = router.select(question)
  return { question, expected, actual, pass: actual === expected }
})
const passed = results.filter(item => item.pass).length
console.log(JSON.stringify({ CHARACTER_ROUTER_TEST_PASS_RATE: `${passed}/${results.length}`, status: passed === results.length ? 'PASS' : 'FAIL', results }, null, 2))
process.exitCode = passed === results.length ? 0 : 1
