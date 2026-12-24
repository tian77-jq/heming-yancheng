const {routeQuestion}=require('../utils/agent-router')

const cases=[
  ['为什么丹顶鹤湿地有丹顶鹤','ecology'],['盐城有哪些自然生态','ecology'],['湿地里的动物和植物','ecology'],['丹顶鹤湿地地理特点','ecology'],['想了解湿地生态','ecology'],['丹顶鹤适合什么环境','ecology'],['自然摄影去哪','ecology'],
  ['中国海盐博物馆为什么值得去','culture'],['海盐文化讲什么','culture'],['盐城历史故事','culture'],['有哪些民俗文化','culture'],['文物和海盐文明','culture'],['新四军纪念馆的文化故事','culture'],['给孩子讲历史','culture'],
  ['第一次来盐城市区吃什么','travel'],['两天路线怎么安排','travel'],['预算300元怎么规划','travel'],['建湖有什么美食','travel'],['少走一点怎么改','travel'],['加入盐城八大碗','travel'],['旅行纪念怎么做','travel'],
  ['未知的星际景区在哪里','unknown'],['今天实时天气','unknown'],['票价多少','unknown'],['开放时间','unknown'],['景区交通','travel'],['路线和文化混合','culture'],['生态和美食混合','ecology'],['拍照识盐城','travel'],['问萌宠规划','travel']
]

const results=cases.map(([question,expected])=>{const actual=routeQuestion(question).route;return {question,expected,actual,pass:actual===expected}})
const pass=results.filter(item=>item.pass).length
console.log(JSON.stringify({status:pass===30?'PASS':'PARTIAL',pass,total:30,results},null,2))
