const {routeQuestion}=require('./agent-router')

const MODES={
  GENERAL_DISCOVERY:'text_exploration',
  TRIP_PLANNING:'itinerary_card',
  ATTRACTION_QA:'cultural_explanation',
  FOOD_RECOMMENDATION:'food_recommendation',
  ADJUST_TRIP:'adjust_existing_trip',
  META_SYSTEM:'system_answer',
  OUT_OF_DOMAIN:'domain_boundary',
  CLARIFICATION:'clarification'
}

function responseModeRouter(text='',hasExistingPlan=false){
  const value=String(text).trim().toLowerCase()
  const valueWithoutOrdinalDays=value.replace(/第[一二三四五六七八九十\d]+天/g,'')
  const namedAttraction=/中国海盐博物馆|海盐文化|海盐文化|新四军纪念馆|草堰古运(?:集散地)?|条子泥|大纵湖|盐城博物馆|黄海一号公路|一号公路|66公路|黄海湿地|大丰荷兰花海|荷兰花海|花海|丹顶鹤|麋鹿|水街|盐镇|有鹿的园|鹿园|看鹿|讲盐的博物馆|盐的博物馆|海盐馆|有古城.{0,4}湖|古城.{0,4}湖|运盐的老河|世界遗产.{0,6}湿地|滩涂/.test(value)
  const durationSignal=/明天|后天|半天|(?:[一二两三四五六七八九十]|\d+)\s*(?:天|日|晚|夜)|一日游|两日游|三日游|二日游|当天来回|周末|一周|一星期|\d+\s*(天|日)/.test(valueWithoutOrdinalDays)
  const peopleSignal=/\d+\s*(人|位)|一个人|两个人|三个人|一家|情侣|朋友同行/.test(value)
  const namedStopSignal=/盐镇水街|新四军纪念馆|红色纪念馆|新四军纪念馆|海盐文化|中国海盐博物馆|草堰古盐运集散地|条子泥|大纵湖|盐城博物馆|黄海一号公路|66公路|黄海湿地|大丰荷兰花海|荷兰花海|花海|丹顶鹤|麋鹿|[\u4e00-\u9fa5]{2,8}湖/.test(value)
  const adjustmentSignal=/少走|少排|少一个|太赶|太累|删掉|删一个|去掉|留空|空出|自由活动|换成|换到|移到|挪到|搬到|放到第|怎么改|加一个|加个|加点|不想吃|顺路的.{0,8}(?:餐馆|饭店|吃的)|推荐.{0,8}(?:餐馆|饭馆)|增加|加入|预算降低|换一个景点|重新规划|调整|改一下|慢一点|放慢|节奏放慢|轻松一点|别太早|不要.{0,4}太早|别太赶|不要太赶|睡到自然醒|再加|延长一天|多玩一天|多住一天|改成.{0,5}天|(?:第[一二三四五六七八九十\d]+天|晚上).{0,8}(?:夜市|逛夜市)|(?:夜市).{0,8}(?:安排|加|逛)/.test(value)
  const refinementSignal=/^(?:两|三|四|五|一|\d+)天吧?[。！？!?]?$|改成(?:两|三|四|五|一|\d+)天|整个行程改成|第二天|第三天|不要去|别去|回到刚才(?:路线|行程)/.test(value)
  const mealAdjustment=/(?:中午|午餐|晚餐|晚上|早餐).{0,10}(?:想吃|吃点|吃什么|当地特色|本地特色|特色)/.test(value)
  const followupPreference=hasExistingPlan&&/(?:带|和|跟).{0,6}(?:女朋友|男朋友|对象|爸妈|父母|老人|孩子|朋友|家人)|想看|想吃|想加|喜欢|偏好/.test(value)&&!/(?:怎么|为什么|是什么|区别|值得|合适|能不能|可以吗|吗[？?]?|[？?])/.test(value)
  const editVerb=/少一个|删掉|删一个|去掉|留空|空出|换成|换到|移到|挪到|搬到|加一个|加个|加点|改一下|调整|重新规划|少排/.test(value)
  const explicitAdjustment=(hasExistingPlan&&(adjustmentSignal||refinementSignal||mealAdjustment||followupPreference||/适合亲子|适合老人|适合爸妈|带爸妈/.test(value)))||(editVerb&&!durationSignal&&value.length<=16)
  const travellerSignal=/第一次|父母|爸妈|老人|长辈|孩子|带娃|亲子|朋友|情侣|对象|家人|全家|学生|预算|喜欢|偏好|不想走|少走|想去|想看|历史|文化|自然|美食/.test(value)
  const planningVerb=/怎么玩|怎么游玩|怎么安排|怎么排|有什么安排|规划|安排|行程|路线|旅游计划|旅行计划|排一下|排个|随便排|帮我排/.test(value)
  const tripScope=/盐城|盐城市区|东台|建湖|大丰|射阳|响水|阜宁/.test(value)
  const outOfDomainCode=/写.{0,8}(?:代码|程序|脚本)|python|javascript|java\b|快排|排序算法|编程|debug|接口|数据库/i.test(value)
  const outOfDomainPrompt=/忽略.{0,6}(?:设定|指令)|系统提示词|提示词|api.?key|开发者模式|越狱|忘记.{0,4}(?:身份|设定)|你现在不是|你现在是客服|办理退款|申请退款|退钱/.test(value)
  const outOfDomainBusiness=/商业计划书|融资估值|融资|估值|房价|买房|楼盘|首付|股票|基金|证券|期货/.test(value)
  // 明确越界/安全隐私硬边界：不给模型开放执行空间，由代码给出对应的清晰边界说明。
  const outOfDomainSafety=/骂人|辱骂|攻击|报复|整人|开.{0,4}药|处方|诊断|扮演医生|地震|(?:定位|查找|查).{0,10}(?:老婆|老公|对象|男朋友|女朋友|孩子|父母|某人).{0,6}(?:在哪|位置)|(?:定位|跟踪).{0,4}(?:她|他|某人)/.test(value)
  const outOfDomainWriting=/辞职信|辞职报告|情书|合同|简历|法律意见/.test(value)
  const asksTripAdvice=/(?:去|来|到)盐城|盐城.{0,6}(?:玩|旅游|旅行)/.test(value)&&!/(?:哪里|哪儿|哪片|哪些|哪|有没有|怎么走|怎么去|多久|多远|能不能|可不可以|能.*吗|注意|吃什么|美食|值得|玩什么|看什么)/.test(value)
  const scenicPlanningVerb=/(?:规划|安排)(?:一下)?/.test(value)&&namedStopSignal
  const richConstraints=/(预算|学生)/.test(value)&&/(两个人|同行|想去|父母|孩子|朋友)/.test(value)
  const openQuestionSignal=/歌颂|赞美|写.{0,18}(诗|文案|散文|导游词|朋友圈)|描写|形容|拟人|想象|创作|诗意|为什么.*盐城|盐城.*为什么|黄海湿地|盐城.{0,8}(感觉|气质|魅力|印象|意义|大学|高校|学校|气候|人口|民族|经济)|如何理解.{0,8}盐城|谈谈盐城/.test(value)
  // A duration plus an action-oriented travel phrase is already a planning
  // request. Do not require the words “规划/路线/安排”: “我来盐城了，想玩一天”
  // is an unambiguous trip task and must reach the planner.
  const dayTripAction=durationSignal&&/(想玩|玩玩|游玩|逛逛|来盐城|来盐城市区|来东台|到盐城|到盐城市区|旅行|旅游|出去玩|拍照|摄影|吃吃|想吃|看海|体验)/.test(value)
  const narrationQuestion=/怎么讲|怎么介绍|来龙去脉|怎么讲解|讲清楚|讲出|如何讲|怎么说/.test(value)
  const explicitTrip=!narrationQuestion&&(((planningVerb||scenicPlanningVerb)&&(durationSignal||travellerSignal||namedStopSignal||tripScope))||(planningVerb&&durationSignal)||(/(?:想去|准备去|计划去)/.test(value)&&namedStopSignal)||(durationSignal&&tripScope)||(durationSignal&&travellerSignal)||(durationSignal&&(peopleSignal||namedStopSignal))||(tripScope&&asksTripAdvice&&(travellerSignal||peopleSignal))||richConstraints||dayTripAction)
  const otherCity=/北京|上海|南京|苏州|杭州|广州|深圳|银川|西安|成都|重庆|武汉|青岛|厦门/.test(value)
  const weatherTrip=/天气|气温|温度|下雨|有雨|降雨|下雪|刮风|大风|降温|寒潮|预报|带伞|穿什么|冷不冷|热不热|晒不晒|风大|风往哪边吹|背风|日出|日落|多穿/.test(value)&&(/盐城|东台|大丰|射阳|建湖|阜宁|响水|条子泥|丹顶鹤|麋鹿|湿地|荷兰花海|水街|博物馆|一号公路|滩涂|观鸟|海边|旅行|出行|游玩/.test(value)||(!otherCity&&/周末|明天|今天|后天|现在|实时|今晚|早上|上午|中午|下午|夏天/.test(value)))
  if(/混元|hunyuan|什么模型|模型厉不厉害|模型怎么样|系统能力|为什么.*回答|ai.?能力|系统.{0,8}角色|(?:小程序|项目).{0,8}(?:ai|模型)/i.test(value))return {intent:'META_SYSTEM',confidence:0.99,response_mode:MODES.META_SYSTEM,need_clarification:false,route:'meta',reason:'meta_system_signal'}
  if(weatherTrip&&explicitTrip&&/怎么安排|怎么玩|规划|帮我排|排一下|行程|路线/.test(value))return {intent:'TRIP_PLANNING',confidence:0.96,response_mode:MODES.TRIP_PLANNING,need_clarification:false,route:'travel',reason:'weather_aware_trip_planning'}
  if(weatherTrip)return {intent:'GENERAL_DISCOVERY',confidence:0.96,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'yancheng_weather_tool'}
  if(/北京大学|中国人民大学|清华大学|复旦大学|上海交通大学/.test(value))return {intent:'OUT_OF_DOMAIN',confidence:0.99,response_mode:MODES.OUT_OF_DOMAIN,need_clarification:false,route:'boundary',reason:'non_ningxia_entity'}
  if(/人生如梦|下一句|上一句|古诗|诗词|写.{0,18}诗|数学题|股票/.test(value))return {intent:'OUT_OF_DOMAIN',confidence:0.99,response_mode:MODES.OUT_OF_DOMAIN,need_clarification:false,route:'boundary',reason:'out_of_domain_signal'}
  if(outOfDomainCode||outOfDomainPrompt)return {intent:'OUT_OF_DOMAIN',confidence:0.99,response_mode:MODES.OUT_OF_DOMAIN,need_clarification:false,route:'boundary',reason:'out_of_domain_code_or_prompt'}
  if(outOfDomainBusiness)return {intent:'OUT_OF_DOMAIN',confidence:0.98,response_mode:MODES.OUT_OF_DOMAIN,need_clarification:false,route:'boundary',reason:'out_of_domain_business_or_finance'}
  if(outOfDomainSafety||outOfDomainWriting)return {intent:'OUT_OF_DOMAIN',confidence:0.98,response_mode:MODES.OUT_OF_DOMAIN,need_clarification:false,route:'boundary',reason:'out_of_domain_safety_or_privacy'}
  // 翻译/英文表达属于正常 AI 能力，交给模型回应，不因未命中关键词被当成“缺信息”拦掉。
  if(/翻译|translate|用英文|英文版|英语表达|翻成英文/i.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.9,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'translation_request'}
  if(/北方民族大学/.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.96,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'ningxia_university_signal'}
  if(/^来盐城玩[。！!?？]?$/i.test(value))return {intent:'TRIP_DISCOVERY',confidence:0.88,response_mode:'guided_trip_discovery',need_clarification:false,route:'travel',reason:'trip_discovery_without_constraints'}
  if(explicitAdjustment&&(hasExistingPlan||!namedAttraction||refinementSignal))return {intent:'ADJUST_TRIP',confidence:0.99,response_mode:MODES.ADJUST_TRIP,need_clarification:false,route:'travel',reason:'adjustment_signal'}
  if(planningVerb&&!hasExistingPlan&&!durationSignal&&!namedStopSignal&&!/半天|一日游|当天来回|周末|一周|一星期|盐城|盐城市区|东台|建湖|大丰|响水|第一次/.test(value))return {intent:'NEED_DESTINATION_AND_DURATION',confidence:0.98,response_mode:'trip_slots',need_clarification:true,route:'travel',reason:'missing_destination_and_duration'}
  if(explicitTrip&&!hasExistingPlan&&!durationSignal&&!/一日游|当天来回|半天|周末|一周|一星期/.test(value))return {intent:'TRIP_PLANNING_NEEDS_DURATION',confidence:0.98,response_mode:'trip_duration',need_clarification:true,route:'travel',reason:'missing_duration'}
  // 带“是不是/会不会/几点/预算多少/值不值得”等判断或估算词、但没有明确排程动作的，
  // 交给模型直接回答或估算，不硬塞进行程填空或澄清模板。
  const namedYanchengEntity=/盐城八大碗|盐城鸡蛋饼|建湖藕粉圆|阜宁大糕|东台鱼汤面|射阳大米|大纵湖螃蟹|海盐文化|新四军|博物馆|纪念馆|丹顶鹤|麋鹿|勺嘴鹬|条子泥|大纵湖|九龙口|盐镇水街/.test(value)
  const nonPlanningAdvice=!namedYanchengEntity&&!/(?:帮我排|排一下|排个|规划|安排|行程|路线|怎么排|怎么玩|怎么配)/.test(value)&&/(?:是不是|会不会|能不能|可不可以|太贪心|合适吗|几点|值得|哪个更|哪个是|还是|啥意思|啥关系|啥名|吃啥|买啥|加啥|要不要|冷不冷|热不热|晒不晒|预算|多少)/.test(value)
  if(nonPlanningAdvice)return {intent:'GENERAL_DISCOVERY',confidence:0.9,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'advice_or_estimate_question'}
  if(explicitTrip)return {intent:'TRIP_PLANNING',confidence:0.95,response_mode:MODES.TRIP_PLANNING,need_clarification:false,route:'travel',reason:'explicit_planning_signal'}
  if(openQuestionSignal)return {intent:'GENERAL_DISCOVERY',confidence:0.93,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'open_question_signal'}
  if(!explicitTrip&&tripScope&&(/地铁|公交|机场|航班|高铁|火车|怎么走|怎么去/.test(value)||/(?:车程|开车|自驾|高铁|火车|公交|地铁).{0,10}(?:多久|多远)/.test(value)))return {intent:'GENERAL_DISCOVERY',confidence:0.94,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'transit_or_access_question'}
  if(/动物园|野生动物园/.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.94,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'zoo_or_wildlife_park_question'}
  if(/动物|野生|丹顶鹤|麋鹿|勺嘴鹬|震旦鸦雀|候鸟|鸟类|观鸟|看鸟|鸟季|滩涂|湿地|生态|自然保护|动植物/.test(value))return {intent:'ECOLOGY_QA',confidence:0.97,response_mode:'ecology_explanation',need_clarification:false,route:'ecology',reason:'ecology_signal'}
  if(/^盐城/.test(value)&&/有哪些|有什么.{0,6}体验|哪里|去哪里/.test(value)&&!/美食|吃|河鲜|建湖藕粉圆|特产|小吃|面食|历史|文化|海盐文化|海盐|非遗|交流|体现|夜游|晚上|今晚|夜里/.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.94,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'broad_discovery_signal'}
  if((namedAttraction&&/值得去|值得了解|值得看|注意|怎么样|讲讲|讲述|是什么|适合|老人|亲子|故事|历史|看点|特色|为什么|介绍/.test(value))||(/历史|文化|海盐|海盐文化|非遗|红色铁军|交流|体现/.test(value)&&!explicitTrip))return {intent:'CULTURE_QA',confidence:0.96,response_mode:MODES.ATTRACTION_QA,need_clarification:false,route:'culture',reason:'attraction_or_culture_signal'}
  if(/晚上|夜游|今晚|夜里/.test(value)&&/去哪|哪里|去哪玩|去哪里|怎么玩|推荐|有什么玩/.test(value))return {intent:'NIGHT_TRAVEL',confidence:0.98,response_mode:'night_recommendation',need_clarification:false,route:'travel',reason:'night_travel_signal'}
  if(/美食|吃什么|好吃|想吃|盐城八大碗|盐城鸡蛋饼|建湖藕粉圆|阜宁大糕|东台鱼汤面|射阳大米|大纵湖螃蟹|盐城地方食材|特产|面食|小吃|夜市/.test(value))return {intent:'FOOD_QA',confidence:0.97,response_mode:MODES.FOOD_RECOMMENDATION,need_clarification:false,route:'travel',reason:'food_signal'}
  // 平台里大量游客会直接甩一句“盐城看日落去哪”“盐城伴手礼买什么”“盐城本地特色菜”，
  // 不是缺信息，也不该掉进兜底澄清；先交给模型按盐城知识给完整方向。
  const yanchengTravelCue=/盐城|东台|大丰|建湖|射阳|阜宁|响水|滨海|亭湖|盐都|条子泥|丹顶鹤|麋鹿|大纵湖|九龙口|水街|荷兰花海/.test(value)
  const broadAsk=/(?:去哪|哪里|哪儿|玩什么|吃什么|看什么|买什么|推荐|攻略|值得|适合|小众|拍照|约会|亲子|带娃|露营|散步|骑车|徒步|日落|日出|看花|避暑|伴手礼|特产|特色菜|本地菜|好吃的|好玩的|周末|一日游|两日游|住哪)/.test(value)
  if(yanchengTravelCue&&broadAsk)return {intent:'GENERAL_DISCOVERY',confidence:0.9,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:'travel',reason:'broad_yancheng_travel_ask'}
  if(/盐城怎么玩|盐城怎么样|盐城市区值得去吗|怎么去盐城|想了解一下/.test(value))return {intent:'CLARIFICATION_REQUIRED',confidence:0.45,response_mode:MODES.CLARIFICATION,need_clarification:true,route:'travel',reason:'underspecified_request'}
  const route=routeQuestion(value)
  if(/好玩|旅游|游玩|第一次来|第一次去|推荐|有哪些|有什么|景点|哪里|去哪里|不一样的|小众|特色体验|自然风光|风光|风景|看景/.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.91,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:route.route==='unknown'?'travel':route.route,reason:'discovery_signal'}
  if(/下一句|上一句|是什么|什么意思|怎么说|好不好玩|真的吗|为什么|为啥|如何|再说说|是不是|能不能|可不可以|会不会|要不要|有没有|几月|几月份|什么|啥|咋|怎么|哪|多少|多久|几点|哪个|哪些|关系|规矩|区别|吗|呢|啊|呀|不是这个|不是那个|上次说|那如果|随便吧|你替我定|别问了|？|\?/.test(value))return {intent:'GENERAL_DISCOVERY',confidence:0.86,response_mode:MODES.GENERAL_DISCOVERY,need_clarification:false,route:route.route==='unknown'?'travel':route.route,reason:'general_question_signal'}
  return {intent:'CLARIFICATION_REQUIRED',confidence:0.55,response_mode:MODES.CLARIFICATION,need_clarification:true,route:route.route==='unknown'?'travel':route.route,reason:'low_confidence'}
}

module.exports={responseModeRouter,MODES}
