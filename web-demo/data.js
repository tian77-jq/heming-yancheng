window.HM_DATA = {
  "meta": {
    "title": "鹤鸣盐城 · 盐城四色文化 AI 旅游灵伴",
    "version": "web-public-v1.0.0",
    "sourceVersion": "miniprogram-v0.16.0",
    "sourceAppId": "wx920901977a92a001",
    "buildId": "20261225-heming-yancheng-web-public-v1",
    "apiBase": "https://ai-proxy-371764-6-1574982400.sh.run.tcloudbase.com",
    "apiModel": "qwen3.8-flash",
    "generatedAt": "2026-12-25T15:07:17.901Z"
  },
  "lens": [
    {
      "id": "balanced",
      "mark": "衡",
      "label": "均衡探索",
      "desc": "历史、文化、经济、未来都看一眼，适合第一次来盐城。",
      "weights": {
        "history": 18,
        "culture": 18,
        "economy": 16,
        "governance": 14,
        "future": 16,
        "life": 18
      },
      "weightTags": [
        {
          "id": "history",
          "label": "历史",
          "percent": 18
        },
        {
          "id": "culture",
          "label": "文化",
          "percent": 18
        },
        {
          "id": "economy",
          "label": "经济",
          "percent": 16
        },
        {
          "id": "governance",
          "label": "政治与治理",
          "percent": 14
        },
        {
          "id": "future",
          "label": "未来",
          "percent": 16
        },
        {
          "id": "life",
          "label": "生活体验",
          "percent": 18
        }
      ],
      "prompt": "【城市观察视角与权重】旅客选择「均衡探索」。当前是盐城城市/旅行话题。六维关注权重：历史18%、文化18%、经济16%、政治与治理15%、未来16%、生活体验17%。请按权重取舍，不要机械分六段报菜名式作答：历史、文化权重最高，必须讲深，给出具体画面、人物或地方因果与例子；其余维度自然穿插、两三句带过。尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。",
      "planPrompt": "【行程视角｜均衡探索】本轮必须按旅客选择的「均衡探索」来选点、排顺序和写推荐理由。主线：历史、文化、产业、生态与美食都各看一面，优先把海盐馆/湿地/现代文旅/本地味道串成一条有节奏的线。优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：1.中国海盐博物馆、2.丹顶鹤湿地、3.大纵湖·东晋水城、4.大洋湾生态旅游景区、5.欧风花街（聚龙湖景区）、6.草堰古盐运集散地、7.东台鱼汤面、8.串场河、9.串场之眼、10.长三角（盐城）数字视听产业基地。不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。每一天的 theme 和 attraction 的 reason 要能看出「均衡探索」的观察角度；不编造开放时间、预约、票价或实时信息。"
    },
    {
      "id": "history",
      "mark": "史",
      "label": "历史人文",
      "desc": "把海盐、铁军、串场河和城市记忆讲透。",
      "weights": {
        "history": 27,
        "culture": 24,
        "economy": 13,
        "governance": 15,
        "future": 10,
        "life": 11
      },
      "weightTags": [
        {
          "id": "history",
          "label": "历史",
          "percent": 27
        },
        {
          "id": "culture",
          "label": "文化",
          "percent": 24
        },
        {
          "id": "economy",
          "label": "经济",
          "percent": 13
        },
        {
          "id": "governance",
          "label": "政治与治理",
          "percent": 15
        },
        {
          "id": "future",
          "label": "未来",
          "percent": 10
        },
        {
          "id": "life",
          "label": "生活体验",
          "percent": 11
        }
      ],
      "prompt": "【城市观察视角与权重】旅客选择「均衡探索」。当前是盐城城市/旅行话题。六维关注权重：历史18%、文化18%、经济16%、政治与治理15%、未来16%、生活体验17%。请按权重取舍，不要机械分六段报菜名式作答：历史、文化权重最高，必须讲深，给出具体画面、人物或地方因果与例子；其余维度自然穿插、两三句带过。尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。",
      "planPrompt": "【行程视角｜历史人文】本轮必须按旅客选择的「历史人文」来选点、排顺序和写推荐理由。主线：海盐文化、串场河、铁军记忆、古盐运河与古镇街巷，把盐城的历史来历讲深讲透。优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：1.中国海盐博物馆、2.盐城市博物馆、3.新四军纪念馆、4.草堰古盐运集散地、5.串场河、6.安丰古镇、7.珠溪古镇（伍佑）、8.串场之眼、9.西溪天仙缘景区、10.竹林大饭店（盐城民俗博物馆）。不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。每一天的 theme 和 attraction 的 reason 要能看出「历史人文」的观察角度；不编造开放时间、预约、票价或实时信息。"
    },
    {
      "id": "city",
      "mark": "城",
      "label": "城市与产业",
      "desc": "看盐城今天怎么运转：产业、商贸、城市治理与更新。",
      "weights": {
        "history": 14,
        "culture": 13,
        "economy": 22,
        "governance": 20,
        "future": 20,
        "life": 11
      },
      "weightTags": [
        {
          "id": "history",
          "label": "历史",
          "percent": 14
        },
        {
          "id": "culture",
          "label": "文化",
          "percent": 13
        },
        {
          "id": "economy",
          "label": "经济",
          "percent": 22
        },
        {
          "id": "governance",
          "label": "政治与治理",
          "percent": 20
        },
        {
          "id": "future",
          "label": "未来",
          "percent": 20
        },
        {
          "id": "life",
          "label": "生活体验",
          "percent": 11
        }
      ],
      "prompt": "【城市观察视角与权重】旅客选择「均衡探索」。当前是盐城城市/旅行话题。六维关注权重：历史18%、文化18%、经济16%、政治与治理15%、未来16%、生活体验17%。请按权重取舍，不要机械分六段报菜名式作答：历史、文化权重最高，必须讲深，给出具体画面、人物或地方因果与例子；其余维度自然穿插、两三句带过。尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。",
      "planPrompt": "【行程视角｜城市与产业】本轮必须按旅客选择的「城市与产业」来选点、排顺序和写推荐理由。主线：盐城今天怎么运转：环保科技城、大数据产业园、数字视听基地、光伏/汽车智能工厂、城市夜经济；优先安排现代产业与城市更新点位。优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：1.盐城环保科技城、2.盐城大数据产业园、3.长三角（盐城）数字视听产业基地、4.通威太阳能科技盐城基地、5.悦达起亚智能智造工厂、6.新弄里、7.欧风花街（聚龙湖景区）、8.串场河、9.盐城绿色低碳科创园、10.串场之眼。不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。每一天的 theme 和 attraction 的 reason 要能看出「城市与产业」的观察角度；不编造开放时间、预约、票价或实时信息。"
    },
    {
      "id": "future",
      "mark": "未",
      "label": "未来与生态",
      "desc": "从湿地保护、生态治理和城市未来规划看盐城。",
      "weights": {
        "history": 9,
        "culture": 13,
        "economy": 17,
        "governance": 20,
        "future": 26,
        "life": 15
      },
      "weightTags": [
        {
          "id": "history",
          "label": "历史",
          "percent": 9
        },
        {
          "id": "culture",
          "label": "文化",
          "percent": 13
        },
        {
          "id": "economy",
          "label": "经济",
          "percent": 17
        },
        {
          "id": "governance",
          "label": "政治与治理",
          "percent": 20
        },
        {
          "id": "future",
          "label": "未来",
          "percent": 26
        },
        {
          "id": "life",
          "label": "生活体验",
          "percent": 15
        }
      ],
      "prompt": "【城市观察视角与权重】旅客选择「均衡探索」。当前是盐城城市/旅行话题。六维关注权重：历史18%、文化18%、经济16%、政治与治理15%、未来16%、生活体验17%。请按权重取舍，不要机械分六段报菜名式作答：历史、文化权重最高，必须讲深，给出具体画面、人物或地方因果与例子；其余维度自然穿插、两三句带过。尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。",
      "planPrompt": "【行程视角｜未来与生态】本轮必须按旅客选择的「未来与生态」来选点、排顺序和写推荐理由。主线：盐城的未来与生态：绿色低碳科创园、低空经济、光伏智能工厂、数字经济，以及黄海湿地保护与零碳城市；优先排现代科技+生态治理点位。优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：1.盐城绿色低碳科创园、2.盐城市低空飞行服务中心、3.通威太阳能科技盐城基地、4.盐城大数据产业园、5.长三角（盐城）数字视听产业基地、6.条子泥、7.丹顶鹤湿地、8.串场河、9.盐城环保科技城、10.串场之眼。不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。每一天的 theme 和 attraction 的 reason 要能看出「未来与生态」的观察角度；不编造开放时间、预约、票价或实时信息。"
    },
    {
      "id": "life",
      "mark": "味",
      "label": "烟火与拍照",
      "desc": "早餐、湖鲜、夜市、花海和出片机位，先要好玩好拍。",
      "weights": {
        "history": 11,
        "culture": 19,
        "economy": 19,
        "governance": 10,
        "future": 12,
        "life": 29
      },
      "weightTags": [
        {
          "id": "history",
          "label": "历史",
          "percent": 11
        },
        {
          "id": "culture",
          "label": "文化",
          "percent": 19
        },
        {
          "id": "economy",
          "label": "经济",
          "percent": 19
        },
        {
          "id": "governance",
          "label": "政治与治理",
          "percent": 10
        },
        {
          "id": "future",
          "label": "未来",
          "percent": 12
        },
        {
          "id": "life",
          "label": "生活体验",
          "percent": 29
        }
      ],
      "prompt": "【城市观察视角与权重】旅客选择「均衡探索」。当前是盐城城市/旅行话题。六维关注权重：历史18%、文化18%、经济16%、政治与治理15%、未来16%、生活体验17%。请按权重取舍，不要机械分六段报菜名式作答：历史、文化权重最高，必须讲深，给出具体画面、人物或地方因果与例子；其余维度自然穿插、两三句带过。尽量把「历史来历—当下生活/产业—未来走向」串成有温度的人话；讲政治与治理时落到城市治理、公共生活或规划选择，不讲空口号。回答篇幅以 220—360 字为宜，把高权重维度讲透，不堆砌空话。只讲有把握的内容；不确定的地方自然说明，不要编造实时票价、开放时间、班次或天气，不要在回答里提“权重百分比”。",
      "planPrompt": "【行程视角｜烟火与拍照】本轮必须按旅客选择的「烟火与拍照」来选点、排顺序和写推荐理由。主线：盐城的烟火与拍照：本地早餐、湖鲜、夜市、花海、古镇和出片机位，优先好逛好吃好拍的组合。优先从这些匹配点位里选 2-4 个作为主线（可结合顺路点位与已选美食）：1.农民街夜市（榆河路）、2.珠溪古镇（伍佑）、3.欧风花街（聚龙湖景区）、4.大洋湾生态旅游景区、5.盐镇水街·盐田音乐夜市、6.竹林大饭店（盐城民俗博物馆）、7.大丰荷兰花海、8.串场之眼、9.串场河、10.新弄里。不要机械沿用“海盐馆—水街—丹顶鹤—八大碗”的固定组合，也不要让“历史文化+美食”覆盖本轮视角。已选点位和已选美食仍是硬约束，必须全部排进行程；美食保持原样即可，不必为美食改变视角主线。每一天的 theme 和 attraction 的 reason 要能看出「烟火与拍照」的观察角度；不编造开放时间、预约、票价或实时信息。"
    }
  ],
  "agents": [
    {
      "id": "rock-goat",
      "name": "丹顶鹤",
      "role": "湿地探索官",
      "focus": "自然、候鸟、湿地与生态",
      "tone": "优雅、温暖、尊重自然",
      "avatar": "🕊️"
    },
    {
      "id": "sand-fox",
      "name": "麋鹿",
      "role": "盐城生活向导",
      "focus": "城市、美食、夜游与旅行建议",
      "tone": "灵动、清晰、务实",
      "avatar": "🦌"
    },
    {
      "id": "camel",
      "name": "勺嘴鹬",
      "role": "海盐故事官",
      "focus": "海盐文化、红色铁军与民俗",
      "tone": "温暖、有故事感、尊重史实",
      "avatar": "🐦"
    }
  ],
  "attractions": [
    {
      "id": "xixia-tombs",
      "name": "中国海盐博物馆",
      "nameEn": "China Sea Salt Museum",
      "city": "盐城市区",
      "category": "history",
      "intro": "系统了解盐城因盐而生、因盐而兴的城市脉络，适合作为盐城文化第一站。",
      "suitableFor": [
        "历史",
        "亲子",
        "文化"
      ],
      "duration": "2-3小时",
      "preferredVisit": "morning",
      "tags": [
        "海盐文化",
        "博物馆",
        "城市起源"
      ],
      "transport": "位于盐城市区，建议与盐镇水街、串场河组合安排。",
      "tips": "开放与预约以馆方最新公告为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_salt_museum.jpg",
      "imageCredit": "视觉中国/VCG（实景图）",
      "source": "盐城市政府公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "https://www.vcg.com/creative-photo/ZHONGHUARENMINGONGHEGUOZHANLANGUANTUKU/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/vIHfEN3bHg",
          "credit": "新华报业/视觉中国（中国海盐博物馆水景）",
          "sourceUrl": "https://jnews.xhby.net/show/10/SRrYLjpgOsphTbYA"
        },
        {
          "url": "https://aka.doubaocdn.com/l/PA0zaq7JQD",
          "credit": "视觉中国/VCG（中国海盐博物馆晴日外观）",
          "sourceUrl": "https://www.vcg.com/creative/1507421707.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/elaGQMwuwZ",
          "credit": "公开实景图（中国海盐博物馆航拍）",
          "sourceUrl": "http://tupian.baike.com/507508/41.html?prd=zutu_thumbs"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "先看建筑：它像一堆白色的盐的结晶体。中国海盐博物馆是全国唯一一座系统反映中国海盐历史文明的大型专题博物馆，由程泰宁院士设计，灵感来自显微镜下不规则的盐结晶。",
        "badge": "全国唯一海盐史专题博物馆",
        "identifying": [
          "白色、不规则多面体的“盐晶”建筑群",
          "开阔的广场与周边水岸/城市天际线",
          "馆内“炼卤煎盐”“晒海为盐”等场景复原"
        ],
        "spots": [
          {
            "name": "盐晶建筑外观",
            "look": "白色外立面不是普通方盒子，而是像一串散落的盐结晶；民间还把它比作“玉皇大帝撒下的一把盐”。",
            "story": "程泰宁院士从显微镜下的盐结晶取形，把“盐”直接做成了建筑本身。先看懂这座房子，再进馆看盐城。"
          },
          {
            "name": "范公堤与串场河",
            "look": "博物馆东西两侧分别是范公堤与串场河；串场河是古代运盐的盐河，“串场百里皆盐场”。",
            "story": "盐城因盐而生：汉武帝元狩四年（前119）置盐渎县，东晋义熙七年（411）因“环城皆盐场”改名盐城。串场河把盐场、盐仓和城市串在一起。"
          },
          {
            "name": "炼卤煎盐与晒海为盐",
            "look": "馆内用场景复原讲海水如何一步步变成盐：取卤、淋卤、煎炼、结晶。",
            "story": "“盘铁”是古代重要的煎盐工具。1984 年盐城市县前街出土过一块直径约 1.9 米、四周有 10 个鋬、重 2 吨多的盘铁，使用年代约在唐宋。盘铁煎盐往往要多家拼盘、轮班“团煎共煮”，这也是盐城人协作传统的实物注脚。"
          },
          {
            "name": "串场河景观带",
            "look": "与博物馆连成一体的串场河景观带，串联盐字广场、唐之盐政、宋之盐政、明清盐政、煮海祭宗、淋卤煎盐、八卦盐田等节点。",
            "story": "把馆内看到的制盐流程，带到河边对照实景：一条河就是一座露天的海盐文化走廊。"
          }
        ]
      }
    },
    {
      "id": "helan-rock-painting",
      "name": "盐镇水街",
      "nameEn": "Yanzhen Water Street",
      "city": "盐城市区",
      "category": "culture",
      "intro": "以水街、古桥与盐运记忆为线索，感受盐城老城的水乡日常。",
      "suitableFor": [
        "城市漫步",
        "摄影",
        "文化"
      ],
      "duration": "1.5-2小时",
      "preferredVisit": "evening",
      "tags": [
        "水街",
        "海盐文化",
        "夜游"
      ],
      "transport": "位于盐城市区，适合傍晚散步并与市区餐饮组合。",
      "tips": "夜间出行请结合天气与返程时间，现场开放以官方公告为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_shuijie.jpg",
      "imageCredit": "图行天下/百度百科图片（实景图）",
      "source": "盐城官方文旅叙事；图片：实景图，署名见图注",
      "imageSourceUrl": "http://tupian.baike.com/499400/59.html?prd=zutu_thumbs",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/W7LgYfTgjo",
          "credit": "视觉中国/VCG（盐镇水街夜景）",
          "sourceUrl": "https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/2S6V5F6y3P",
          "credit": "公开实景图（盐镇水街石桥夜景）",
          "sourceUrl": "http://tupian.baike.com/503018/19.html?prd=zutu_thumbs"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "白墙黛瓦、石桥画舫，傍晚红灯笼次第亮起，是盐城最容易被记住的夜景。盐镇水街免费逛，但别在节假日人挤人的时候才来。",
        "badge": "免费开放 · 傍晚亮灯最出片",
        "identifying": [
          "白墙黛瓦的仿古水街、石桥与河道",
          "成排红灯笼、画舫游船",
          "夜色中的单孔石拱桥、红灯笼与暖色灯带楼阁"
        ],
        "spots": [
          {
            "name": "水街石桥与红灯笼",
            "look": "河道两岸的仿古建筑，入夜后灯笼映在水里，是水街最经典的机位。",
            "story": "盐镇水街依托盐运水道与海盐文化而建，是海盐历史文化景区的一部分。水街、欧风花街都免费，遇到收费带路拍照可以直接拒绝。"
          },
          {
            "name": "画舫与《串场夜画》",
            "look": "乘画舫从水面看水街，是另一种视角；近年官方把《串场夜画》作为夜游 IP 推出。",
            "story": "串场河是盐城的运盐水脉。《串场夜画》以夜游演艺讲盐城故事，属于从“看景”到“入戏”的夜游产品；演出与船票以景区/官方当日公告为准。"
          },
          {
            "name": "串联周边：海盐博物馆与欧风花街",
            "look": "水街与海盐博物馆、欧风花街同属市区串场河—盐镇一片，适合傍晚一起走。",
            "story": "官方 Citywalk 里有一条“串场河线”：盐镇水街 → 中国海盐博物馆 → 串场之眼 → 欧风花街 → 盐立方 → 珠溪古镇。先看水街夜景，第二天白天再进海盐博物馆。"
          }
        ]
      }
    },
    {
      "id": "helan-mountain",
      "name": "丹顶鹤湿地",
      "nameEn": "Red-crowned Crane Wetland",
      "city": "射阳",
      "category": "nature",
      "intro": "在盐城黄海湿地观察丹顶鹤、芦苇与潮间带，是认识世界自然遗产的核心入口。",
      "suitableFor": [
        "自然",
        "生态",
        "摄影",
        "亲子"
      ],
      "duration": "半天",
      "preferredVisit": "morning",
      "tags": [
        "丹顶鹤",
        "湿地",
        "世界自然遗产"
      ],
      "transport": "建议预留往返交通时间，观鸟季节与开放区域以保护区公告为准。",
      "tips": "观鸟保持安静，不投喂、不追赶、不离开栈道。",
      "image": "assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg",
      "imageCredit": "新华社发 汤德宏 摄（实景图）",
      "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://m.toutiao.com/group/7448673639773307442/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/bbklVmmglj",
          "credit": "蒋晓鹏/IC photo（丹顶鹤湿地）",
          "sourceUrl": "https://m.jstv.com/photo/2025/2/10/1338430833901916160.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/DcBqQQk6Km",
          "credit": "视觉中国/VCG（盐城丹顶鹤湿地）",
          "sourceUrl": "https://www.vcg.com/creative-image/tinghuqu/"
        }
      ],
      "agentId": "rock-goat",
      "guide": {
        "hook": "每年 11 月至次年 3 月，丹顶鹤在这里越冬。这里不是“圈养动物园”，而是黄海湿地的一部分：看鹤靠望远镜和耐心，不靠追。",
        "badge": "世界自然遗产 · 11月—次年3月观鸟季",
        "identifying": [
          "大片芦苇、浅滩与木栈道",
          "观鸟屋、水禽湖、放飞场地",
          "丹顶鹤、白琵鹭、雁鸭类等湿地鸟类（丹顶鹤红色头顶、白羽、细长喙的头部/半身实拍可认）"
        ],
        "spots": [
          {
            "name": "水禽湖",
            "look": "水面开阔、芦苇环绕，是官方观鸟指南推荐的最佳观鸟点之一。",
            "story": "盐城黄海湿地是东亚—澳大利西亚候鸟迁徙路上的关键驿站。冬季水禽聚集，安静观察才能看到它们自然的行为。"
          },
          {
            "name": "丹顶鹤救护繁育中心",
            "look": "了解丹顶鹤救助、繁育与野化训练的场所，也是常见游玩点。",
            "story": "这里同时承担保护与科普功能。放飞展示通常每天 10:30、15:30，但遇天气变化或景区临时安排会调整，务必以当日公告为准。"
          },
          {
            "name": "放鹤亭 · 亲水栈道 · 观鸟屋",
            "look": "栈道深入湿地，观鸟屋可以把人“藏”起来看鸟。",
            "story": "盐城观鸟季通常从 11 月开始；具体年份首批野生丹顶鹤抵达日期每年不同，以保护区当年公告为准。"
          },
          {
            "name": "徐秀娟故居与生态眼",
            "look": "与守鹤人徐秀娟相关的纪念点，以及俯瞰湿地的“生态眼”、鹤鸣亭。",
            "story": "像保护眼睛一样保护湿地，是这里最想讲给孩子的故事。看完再去盐城黄海湿地世界遗产展示中心，会更理解“世界自然遗产”四个字的分量。"
          }
        ]
      }
    },
    {
      "id": "shapotou",
      "name": "条子泥",
      "nameEn": "Tiaozini Wetland",
      "city": "东台",
      "category": "nature",
      "intro": "潮汐塑造的滩涂纹理与候鸟群飞，是盐城黄海湿地最具辨识度的自然景观之一。",
      "suitableFor": [
        "自然",
        "观鸟",
        "摄影"
      ],
      "duration": "半天",
      "preferredVisit": "morning",
      "tags": [
        "滩涂",
        "候鸟",
        "世界自然遗产"
      ],
      "transport": "建议根据潮汐与开放公告安排，跨城行程预留充足时间。",
      "tips": "滩涂区域请服从现场管理，不进入未开放区域，不打扰候鸟。",
      "image": "assets/thumbs/scenic-collab/yancheng_tiaozini.jpg",
      "imageCredit": "新华社记者 季春鹏 摄（实景图）",
      "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://pic-app.people.cn/n1/2025/0827/c1016-40551056-12.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/QoDgnqJ3X6",
          "credit": "视觉中国/VCG（条子泥潮汐滩涂）",
          "sourceUrl": "https://www.vcg.com/creative-photo/ZIYOUXINGYUNTU/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/RhgIuxkf6y",
          "credit": "视觉中国/VCG（条子泥风车湿地）",
          "sourceUrl": "https://www.vcg.com/creative-image/yanchengtantu/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/B3WbKKiPJA",
          "credit": "公开实景图（条子泥盐蒿地）",
          "sourceUrl": "https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E6%9D%A1%E5%AD%90%E6%B3%A5%E6%99%AF%E5%8C%BA/"
        }
      ],
      "agentId": "rock-goat",
      "guide": {
        "hook": "来条子泥，第一件事不是拍照，是查潮汐表。退潮才有“潮汐树”和候鸟觅食，没查潮汐表冲过去，可能只见一片灰泥。",
        "badge": "世界自然遗产核心区 · 看潮汐",
        "identifying": [
          "大片平坦滩涂与树枝状的潮沟“潮汐树”",
          "成排白色风车与海堤",
          "海堤内规整的养殖水塘/田块与浅滩"
        ],
        "spots": [
          {
            "name": "720 亩高潮位候鸟栖息地",
            "look": "“720 高地”是专门为候鸟在高潮位时提供歇脚地的地方。",
            "story": "这里是国内较早探索固定高潮位候鸟栖息地的保护样板；涨潮时候鸟被逼向高处，反而更集中，观鸟台和观鸟塔配高倍望远镜就能看到勺嘴鹬、黑脸琵鹭等珍稀鸟类。"
          },
          {
            "name": "潮汐树与滩涂",
            "look": "退潮后，海水在泥滩上冲出的水道像一棵棵大树，是条子泥最出片的画面。",
            "story": "条子泥位于东台市弶港镇，是黄（渤）海候鸟栖息地（第一期）世界自然遗产核心区。农历每月初一、十五前后潮差大，潮汐树更明显；出发前一晚查好目标日低潮时间，提前 60–90 分钟到场。"
          },
          {
            "name": "候鸟与赶海",
            "look": "11 月至次年 3 月是观鸟季，春秋迁徙期可见“鸟浪”；夏秋适合在安全区域赶海。",
            "story": "条子泥记录鸟类超过 400 种，是东亚—澳大利西亚候鸟迁飞路线上的关键枢纽。潮水上涨很快，涨潮时远离滩涂，严禁下海游泳。"
          }
        ]
      }
    },
    {
      "id": "shahu",
      "name": "大纵湖·东晋水城",
      "nameEn": "Dazong Lake & Dongjin Water City",
      "city": "盐城市区",
      "category": "nature",
      "intro": "大纵湖芦荡迷宫与东晋水城相连：白天坐船钻芦苇荡，傍晚看水城灯火，是盐都水乡的慢节奏代表。",
      "suitableFor": [
        "自然",
        "亲子",
        "摄影",
        "老人"
      ],
      "duration": "半天",
      "preferredVisit": "afternoon",
      "tags": [
        "湖泊",
        "芦荡迷宫",
        "东晋水城",
        "夜游"
      ],
      "transport": "位于盐城市区西南，适合与市区景点组合。",
      "tips": "湖边风大，注意保暖与临水安全。",
      "image": "assets/thumbs/scenic-collab/yancheng_dazonghu.jpg",
      "imageCredit": "图虫摄影师/图虫创意（实景图）",
      "source": "盐城文旅公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "https://stock.tuchong.com/image/detail/876246153911468126?source=doubao",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/2wldaou7MU",
          "credit": "视觉中国/VCG（大纵湖东晋水城航拍）",
          "sourceUrl": "https://www.vcg.com/creative-photo/yancheng/?page=5"
        },
        {
          "url": "https://aka.doubaocdn.com/l/VuUcftiGUJ",
          "credit": "图虫创意（东晋水城夜景）",
          "sourceUrl": "https://stock.tuchong.com/image/detail/1146107959964991531"
        }
      ],
      "agentId": "rock-goat",
      "guide": {
        "hook": "坐船钻进芦荡迷宫，再去东晋水城看鱼灯——大纵湖的节奏要慢，不用赶。",
        "badge": "芦荡迷宫 · 东晋水城夜游",
        "identifying": [
          "开阔湖面、大片芦苇荡与水道",
          "航拍时芦苇带围成回环/螺旋迷宫水道，水道中有小船",
          "画舫游船、水城门楼"
        ],
        "spots": [
          {
            "name": "芦荡迷宫",
            "look": "大片芦苇把湖面切成纵横水道，船行其中像走迷宫。",
            "story": "大纵湖位于盐都区西南，是里下河湖荡水乡的代表。芦苇迷宫需要坐船进入，别自行下水；听船工安排，不伸手喂水鸟。"
          },
          {
            "name": "东晋水城",
            "look": "城门楼、水街与夜游鱼灯，是近年大纵湖的夜游核心。",
            "story": "东晋水城以水乡古城为形，节假日有灯会、鱼灯巡游等活动（以景区公告为准）。看完夜景，可以尝大纵湖大闸蟹等湖鲜，秋季最肥。"
          }
        ]
      }
    },
    {
      "id": "zhenbeibao",
      "name": "新四军纪念馆",
      "nameEn": "New Fourth Army Memorial",
      "city": "盐城市区",
      "category": "culture",
      "intro": "了解1941年新四军在盐城重建军部等红色历史，是盐城“红色铁军”文化的庄重入口。",
      "suitableFor": [
        "历史",
        "文化",
        "亲子"
      ],
      "duration": "2-3小时",
      "preferredVisit": "morning",
      "tags": [
        "红色文化",
        "新四军",
        "纪念馆"
      ],
      "transport": "位于盐城市区，建议与市区其他点位分段安排。",
      "tips": "参观请保持庄重，遵守馆内拍摄与讲解秩序。",
      "image": "assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg",
      "imageCredit": "新华社《时政镜距离》2023-11-06（实景图）",
      "source": "新四军纪念馆公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://csdcc.org/xinwenzonglan/zhongyaoxinwen/1568.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/uepmU6KOnb",
          "credit": "澎湃新闻记者 孙湛 摄（新四军纪念馆雕塑）",
          "sourceUrl": "https://n.eastday.com/mnews/162565569477017438"
        },
        {
          "url": "https://aka.doubaocdn.com/l/AjDJ8LpHr6",
          "credit": "新华社《时政镜距离》（新四军纪念馆展厅）",
          "sourceUrl": "https://news.sina.cn/2023-12-05/detail-imzwxqsx3397908.d.html"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "1941 年 1 月 25 日，新四军在盐城泰山庙重建军部。先看主馆区把全史捋一遍，再去重建军部旧址和建军广场大铜马——本地资料常推荐“史—址—碑”的参观顺序。",
        "badge": "免费开放 · 周一闭馆",
        "identifying": [
          "灰白色庄重展馆、宽阔广场与纪念群雕",
          "主馆区《铁军忠魂——新四军历史陈列》",
          "序厅“铁军忠魂”雕塑"
        ],
        "spots": [
          {
            "name": "序厅“铁军忠魂”雕塑",
            "look": "主馆区入口序厅的重要视觉中心，也是免费定时讲解的等候点。",
            "story": "把这里当作参观起点：先听一场讲解或从序厅主题雕塑进入，再沿主展线看新四军在盐城浴火重生的历史。"
          },
          {
            "name": "《铁军忠魂》主展线",
            "look": "主馆区核心陈列，展线密、信息量大，媒体与场馆资料都建议留足两小时以上。",
            "story": "1940 年 10 月白驹狮子口会师，1941 年 1 月 25 日在盐城泰山庙重建军部；盐城现存重要革命遗址 248 处。先看主馆区，再去旧址看细节，最后到建军广场看大铜马。"
          },
          {
            "name": "新四军人物馆",
            "look": "以人物故事补充主展线，适合在看完通史后再慢慢看。",
            "story": "主馆区讲解 230 元/场、人物馆讲解 100 元/场属收费服务；但馆方每天有免费定时讲解，主馆区 9:30、10:30、14:30、15:30（周一闭馆、法定节假日除外，以当日公告为准），一般已够用。"
          },
          {
            "name": "重建军部旧址（泰山庙）",
            "look": "与主馆区分开的一处旧址，免费定时讲解 9:30、10:30、15:00，等候点在泰山庙前殿前广场。",
            "story": "1941 年 1 月 25 日新四军在此重建军部，刘少奇、陈毅等在此运筹华中抗战。看完主馆再到这里，历史会从展板落到具体院落里。"
          }
        ]
      }
    },
    {
      "id": "shuidonggou",
      "name": "草堰古盐运集散地",
      "nameEn": "Caoyan Ancient Salt Transport Site",
      "city": "大丰",
      "category": "history",
      "intro": "从古盐运河道与集镇遗存理解盐城海盐生产、运输与市镇形成的关系。",
      "suitableFor": [
        "历史",
        "文化",
        "摄影"
      ],
      "duration": "2-3小时",
      "preferredVisit": "morning",
      "tags": [
        "盐运",
        "古镇",
        "海盐文化"
      ],
      "transport": "位于大丰，建议与黄海一号公路或大丰麋鹿保护区组合。",
      "tips": "文物保护区域请勿触摸、攀爬，开放信息以现场公告为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_caoyan.jpg",
      "imageCredit": "盐城市大丰区人民政府（实景图）",
      "source": "盐城海盐文化公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://www.dafeng.gov.cn/art/2024/7/2/art_11801_4207622.html",
      "photos": [
        {
          "url": "/feature/immersive/scene-caoyan.jpg",
          "credit": "大丰区政府（草堰古盐运集散地实景）",
          "sourceUrl": "https://www.yancheng.gov.cn/"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "没有围墙的“古海盐文化露天博物馆”：古盐运河、老闸口与青石板街，把盐运历史留在原地。",
        "badge": "露天海盐文化博物馆",
        "identifying": [
          "古盐运河道、石桥与老闸口",
          "青石板老街与传统民居",
          "笔直盐运河道、石驳岸栏杆与白墙黛瓦沿河民居"
        ],
        "spots": [
          {
            "name": "古盐运河道",
            "look": "河道、老闸和石板街共同构成古盐运集散地的骨架。",
            "story": "草堰是古代海盐集散与盐运的重要节点，被称为“没有明显界限的古海盐文化露天博物馆”。看盐城海盐史，除了逛博物馆，也可以来这类原址走一走。"
          }
        ]
      }
    },
    {
      "id": "yellow-river-canyon",
      "name": "串场河",
      "nameEn": "Chuanchang River",
      "city": "盐城市区",
      "category": "culture",
      "intro": "串场河是盐城海盐运输与城市生活的重要水道，沿岸适合慢走与人文观察。",
      "suitableFor": [
        "城市漫步",
        "历史",
        "摄影"
      ],
      "duration": "1.5-2小时",
      "preferredVisit": "afternoon",
      "tags": [
        "串场河",
        "盐运",
        "水岸"
      ],
      "transport": "位于盐城市区，可与盐镇水街、中国海盐博物馆组合。",
      "tips": "临水区域注意安全，夜间散步选择照明良好路段。",
      "image": "assets/thumbs/scenic-collab/yancheng_chuanchang_river.jpg",
      "imageCredit": "盐城新闻网 2025-09-23（实景图）",
      "source": "盐城海盐文化公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://www.ycnews.cn/cjdh/2025/09-23/qkN853er.html",
      "photos": [
        {
          "url": "/feature/immersive/scene-chuanchang.jpg",
          "credit": "盐城新闻网（串场河水岸实景）",
          "sourceUrl": "https://www.ycnews.cn/"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "串场河不是一条普通的河，它把盐城沿海的盐场“串”在一起，是城市最早的经济动脉。",
        "badge": "两千多年运盐古道",
        "identifying": [
          "穿城而过的河道与两岸绿道",
          "跨河桥梁、亲水步道",
          "两岸垂柳、草坪与城市住宅楼"
        ],
        "spots": [
          {
            "name": "串场河景观带",
            "look": "沿河步道与桥梁，是盐城市区最适合散步的线性水岸。",
            "story": "串场河有 2100 多年历史，“串场百里皆盐场”。围绕它打造的海盐历史文化景区包含中国海盐博物馆；河畔景观带有盐字广场、唐之盐政、宋之盐政、明清盐政、煮海祭宗、淋卤煎盐、八卦盐田等节点。"
          }
        ]
      }
    },
    {
      "id": "ningxia-museum",
      "name": "盐城市博物馆",
      "nameEn": "Yancheng Museum",
      "city": "盐城市区",
      "category": "history",
      "intro": "在室内集中了解盐城历史、海盐文化、红色记忆与城市发展。",
      "suitableFor": [
        "历史",
        "亲子",
        "老人",
        "文化"
      ],
      "duration": "2-3小时",
      "preferredVisit": "morning",
      "tags": [
        "博物馆",
        "历史",
        "室内"
      ],
      "transport": "位于盐城市区，适合与市区美食组合。",
      "tips": "预约与开放安排以馆方最新公告为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_museum.jpg",
      "imageCredit": "视觉中国/VCG（实景图）",
      "source": "盐城市政府公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "https://www.vcg.com/creative-image/yanchengbowuguan/",
      "photos": [
        {
          "url": "/feature/immersive/scene-museum.jpg",
          "credit": "中新网（盐城市博物馆实景）",
          "sourceUrl": "https://www.chinanews.com.cn/"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "想用一站读懂盐城，先来盐城市博物馆：从“盐渎”到“盐城”的两千多年，再到海盐、湿地、铁军、海洋四条文化主线。",
        "badge": "免预约入馆 · 冬季延时",
        "identifying": [
          "现代简洁的浅色方形展馆",
          "馆内城市历史与地方文化展陈",
          "馆外广场与市区街景"
        ],
        "spots": [
          {
            "name": "从盐渎到盐城",
            "look": "城市历史展陈里的建置沿革线索。",
            "story": "汉武帝元狩四年（前119）置盐渎县，因为“遍地皆为煮盐亭场，到处是运盐的盐河”；东晋义熙七年（411）因“环城皆盐场”更名为盐城。东汉孙坚还做过盐渎县丞。"
          },
          {
            "name": "“四色盐城”主线",
            "look": "把盐城文化拆成四种颜色来记：白色海盐、绿色湿地、红色铁军、蓝色海洋。",
            "story": "盐城既有全国唯一以“盐”命名的城市文脉，也有黄海湿地的世界自然遗产、新四军重建军部的红色记忆。先在市博物馆建立总框架，再去海盐博物馆、新四军纪念馆和湿地逐一对照。"
          },
          {
            "name": "淮剧与里下河民俗",
            "look": "盐城是淮剧发源地，也是中国杂技发源地之一，两者都是国家级非遗。",
            "story": "淮剧从盐阜民间生活小戏、号子和田歌里长出来，至今有 200 多年历史，2008 年入选国家级非遗名录。想听现场，可以去建湖九龙口淮剧小镇。"
          }
        ]
      }
    },
    {
      "id": "lanshan-park",
      "name": "盐镇水街·盐田音乐夜市",
      "nameEn": "Yanzhen Water Street Night Market",
      "city": "盐城市区",
      "category": "culture",
      "intro": "盐镇水街的夜间版本：盐田音乐夜市、游船、红灯笼与水上戏台，适合晚饭后慢慢逛。",
      "suitableFor": [
        "摄影",
        "情侣",
        "老人",
        "城市漫步"
      ],
      "duration": "1-1.5小时",
      "preferredVisit": "evening",
      "tags": [
        "夜市",
        "夜游",
        "盐镇水街",
        "美食街区"
      ],
      "transport": "位于盐城市区，适合作为当天最后一段轻松体验。",
      "tips": "傍晚出行请结合天气、体力和返程时间。",
      "image": "assets/remote/spot-lanshan-park.jpg",
      "imageCredit": "视觉中国/VCG（盐镇水街夜景）",
      "source": "盐城官方文旅叙事；图片：实景图，署名见图注",
      "imageSourceUrl": "https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/W7LgYfTgjo",
          "credit": "视觉中国/VCG（盐镇水街夜景）",
          "sourceUrl": "https://www.vcg.com/creative-image/SHUIJIEYEWANTUPIAN/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/2S6V5F6y3P",
          "credit": "公开实景图（盐镇水街石桥夜景）",
          "sourceUrl": "http://tupian.baike.com/503018/19.html?prd=zutu_thumbs"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "白墙黛瓦、石桥画舫，傍晚红灯笼次第亮起，是盐城最容易被记住的夜景。盐镇水街免费逛，但别在节假日人挤人的时候才来。",
        "badge": "免费开放 · 傍晚亮灯最出片",
        "identifying": [
          "白墙黛瓦的仿古水街、石桥与河道",
          "成排红灯笼、画舫游船",
          "夜色中的单孔石拱桥、红灯笼与暖色灯带楼阁"
        ],
        "spots": [
          {
            "name": "水街石桥与红灯笼",
            "look": "河道两岸的仿古建筑，入夜后灯笼映在水里，是水街最经典的机位。",
            "story": "盐镇水街依托盐运水道与海盐文化而建，是海盐历史文化景区的一部分。水街、欧风花街都免费，遇到收费带路拍照可以直接拒绝。"
          },
          {
            "name": "画舫与《串场夜画》",
            "look": "乘画舫从水面看水街，是另一种视角；近年官方把《串场夜画》作为夜游 IP 推出。",
            "story": "串场河是盐城的运盐水脉。《串场夜画》以夜游演艺讲盐城故事，属于从“看景”到“入戏”的夜游产品；演出与船票以景区/官方当日公告为准。"
          },
          {
            "name": "串联周边：海盐博物馆与欧风花街",
            "look": "水街与海盐博物馆、欧风花街同属市区串场河—盐镇一片，适合傍晚一起走。",
            "story": "官方 Citywalk 里有一条“串场河线”：盐镇水街 → 中国海盐博物馆 → 串场之眼 → 欧风花街 → 盐立方 → 珠溪古镇。先看水街夜景，第二天白天再进海盐博物馆。"
          }
        ]
      },
      "imageRemote": "https://aka.doubaocdn.com/l/W7LgYfTgjo"
    },
    {
      "id": "tengger-desert",
      "name": "黄海湿地",
      "nameEn": "Yellow Sea Wetland",
      "city": "东台",
      "category": "nature",
      "intro": "以滩涂、潮沟与候鸟为线索，理解盐城“绿色湿地”的世界自然遗产价值。",
      "suitableFor": [
        "自然",
        "摄影",
        "观鸟"
      ],
      "duration": "半天",
      "preferredVisit": "morning",
      "tags": [
        "湿地",
        "候鸟",
        "滩涂"
      ],
      "transport": "建议与条子泥线路组合，跨景区交通需提前确认。",
      "tips": "开放区域与观鸟规则以保护区最新公告为准，做好防风、防晒。",
      "image": "assets/thumbs/scenic-collab/yancheng_wetland.jpg",
      "imageCredit": "新华社记者 杨磊 摄（实景图）",
      "source": "盐城黄海湿地公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://politics.gmw.cn/2023-09/20/content_36846144.htm",
      "photos": [
        {
          "url": "/feature/immersive/scene-wetland.jpg",
          "credit": "新华社（黄海湿地风电与候鸟实景）",
          "sourceUrl": "https://www.xinhuanet.com/"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "盐城有 582 公里海岸线、4553 平方公里沿海滩涂，占江苏全省滩涂约七成。这里不是一片“景点”，而是候鸟迁徙路上的家园。",
        "badge": "世界自然遗产",
        "identifying": [
          "辽阔滩涂、芦苇荡与海堤",
          "风车群、浅滩与候鸟",
          "盐蒿红滩（秋季）"
        ],
        "spots": [
          {
            "name": "滩涂与候鸟",
            "look": "滩涂随潮汐变化，鸟群随季节来去。",
            "story": "2019 年 7 月，中国黄（渤）海候鸟栖息地（第一期）列入《世界遗产名录》。盐城段是核心组成部分。观鸟季通常为 11 月至次年 3 月；不投喂、不追赶、不惊扰。"
          }
        ]
      }
    },
    {
      "id": "66-highway",
      "name": "黄海一号公路",
      "nameEn": "Yellow Sea No.1 Coastal Road",
      "city": "大丰",
      "category": "nature",
      "intro": "沿海岸线、风车与湿地展开的自驾观景线路，适合把海风与滩涂纳入慢节奏旅程。",
      "suitableFor": [
        "自驾",
        "摄影",
        "自然"
      ],
      "duration": "半天",
      "preferredVisit": "daytime",
      "tags": [
        "公路旅行",
        "海岸线",
        "风车"
      ],
      "transport": "适合自驾或正规包车，出发前确认路况、补给点和返程时间。",
      "tips": "不要在无安全保障区域停车，实时路况和天气以官方信息为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_coastal_road.jpg",
      "imageCredit": "盐城市大丰区人民政府（实景图）",
      "source": "盐城文旅公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "https://www.dafeng.gov.cn/art/2024/12/24/art_11801_4272645.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/8YesFrVoYI",
          "credit": "公开实景图（黄海旅游1号公路月亮湾段）",
          "sourceUrl": "http://m.toutiao.com/group/7692646322939167272/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/Vz7XoEIRJQ",
          "credit": "公开实景图（黄海1号公路日落滩涂）",
          "sourceUrl": "http://m.toutiao.com/group/7568855669516812800/"
        }
      ],
      "agentId": "camel",
      "guide": {
        "hook": "一条贴着黄海开的路：风车、海堤、滩涂和候鸟一路排开，适合自驾慢慢停、慢慢看。",
        "badge": "沿海最美风景道",
        "identifying": [
          "笔直海岸公路、白色风车群",
          "海堤与滩涂、日出/日落",
          "路边观景台与湿地标识"
        ],
        "spots": [
          {
            "name": "风车海岸线",
            "look": "公路一侧是风电巨臂，一侧是滩涂湿地。",
            "story": "黄海一号公路串联盐城沿海的湿地与景区，是“世界自然遗产·黄海一号公路”线路的主骨架。沿线可按季节看候鸟、滩涂、盐蒿红滩，但不要随意在行车道停车。"
          }
        ]
      }
    },
    {
      "id": "jinsha-island",
      "name": "九龙口湿地",
      "nameEn": "Jiulongkou Wetland",
      "city": "建湖",
      "category": "nature",
      "intro": "以湖荡、河道与芦苇景观形成的休闲型自然体验，适合亲子和摄影。",
      "suitableFor": [
        "自然",
        "亲子",
        "摄影"
      ],
      "duration": "半天",
      "preferredVisit": "daytime",
      "tags": [
        "湖荡",
        "湿地",
        "亲子"
      ],
      "transport": "位于建湖，建议预留往返与园区内移动时间。",
      "tips": "注意防晒、补水与临水安全，水上项目按现场要求参加。",
      "image": "assets/thumbs/scenic-collab/yancheng_jiulongkou.jpg",
      "imageCredit": "新华社记者 李博 摄（实景图）",
      "source": "盐城文旅公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://m.toutiao.com/group/7276282613852226088/",
      "photos": [
        {
          "url": "/feature/immersive/scene-jiulongkou.jpg",
          "credit": "新华社记者 李博 摄（九龙口湿地航拍）",
          "sourceUrl": "https://www.xinhuanet.com/"
        }
      ],
      "agentId": "rock-goat",
      "guide": {
        "hook": "九条河道在这里汇成一片潟湖，转个身就能进淮剧小镇听戏——建湖把“湿地”和“非遗”拼在了一张地图上。",
        "badge": "潟湖湿地 · 淮剧小镇",
        "identifying": [
          "九条河道汇流的湖荡水网、航拍冲击力强",
          "淮剧小镇古戏台、脸谱、仿古街巷",
          "芦苇、荷塘与船只"
        ],
        "spots": [
          {
            "name": "九龙口湿地",
            "look": "潟湖型原生态湿地，多条河道在此汇合，航拍能看出“九龙戏珠”的水网。",
            "story": "九龙口国家湿地公园是建湖的生态名片；动植物资源丰富，适合坐船慢看。湿地与淮剧小镇在同一片区，可以“上午看湿地、下午进小镇”。"
          },
          {
            "name": "淮剧小镇",
            "look": "4A 级景区，按“修旧如旧、建新如旧”复原先“村在荡中，荡在村中”的风貌，以淮剧《小镇》为蓝本再现 18 个场景。",
            "story": "沙庄古村是淮剧发祥地之一。淮剧从盐阜民间生活小戏、号子田歌发展而来，至今 200 多年历史，2008 年入选国家级非遗名录；建湖杂技同批入选。小镇常驻演员，常有淮剧、杂技、剪纸等活动（以景区当日公告为准）。"
          }
        ]
      }
    },
    {
      "id": "tiange-lake",
      "name": "中华麋鹿园",
      "nameEn": "Milu Park",
      "city": "大丰",
      "category": "nature",
      "intro": "在大丰麋鹿国家级自然保护区看麋鹿：园区很大，建议坐观光车进半散养区看成群鹿群，冬季还能看脱角后的鹿群。",
      "suitableFor": [
        "自然",
        "亲子",
        "摄影",
        "老人"
      ],
      "duration": "半天",
      "preferredVisit": "morning",
      "tags": [
        "麋鹿",
        "湿地",
        "自然保护区"
      ],
      "transport": "建议与黄海一号公路或草堰古盐运集散地组合。",
      "tips": "不投喂、不追逐野生动物，开放区域以保护区公告为准。",
      "image": "assets/thumbs/scenic-collab/yancheng_milu_reserve.jpg",
      "imageCredit": "新华社记者 季春鹏 摄（实景图）",
      "source": "大丰麋鹿保护区公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "https://news.cnr.cn/native/gd/20250924/t20250924_527374389.shtml",
      "photos": [
        {
          "url": "/feature/immersive/scene-milu.jpg",
          "credit": "新华社记者 季春鹏 摄（大丰麋鹿保护区实景）",
          "sourceUrl": "https://www.xinhuanet.com/"
        }
      ],
      "agentId": "rock-goat",
      "guide": {
        "hook": "在盐城看麋鹿，千万别省观光车：园区很大，坐车进半散养区，才看得到成群麋鹿在草滩和芦苇荡间奔跑。",
        "badge": "世界面积最大麋鹿保护区",
        "identifying": [
          "成群的麋鹿、角与蹄印（雄鹿分叉鹿角、鹿群头部/半身实拍可认）",
          "大片草滩、芦苇荡与湿地水面",
          "园区观光车、鹿王/麋鹿主题雕塑"
        ],
        "spots": [
          {
            "name": "观光车深入半散养区",
            "look": "园区面积大、步行耗体力，观光车是大多数游客看鹿的主要方式。",
            "story": "大丰麋鹿保护区是世界面积最大、种群最多的野生麋鹿园。麋鹿曾在中国本土灭绝，后来从海外重归故土，在盐城黄海湿地重新扎根。"
          },
          {
            "name": "鹿群观察",
            "look": "雄性麋鹿的角、夏季争王的泥潭、冬季脱角后的鹿群，都是不同季節的看点。",
            "story": "冬至前后雄鹿开始脱角、晃脑袋蹭树，是冬季限定的自然观察。麋鹿胆小，不投喂自带食物、不穿红色衣服、不追赶、不喧哗。"
          },
          {
            "name": "启明路与野鹿荡方向",
            "look": "启明路“不买门票”也能偶遇野生麋鹿群穿过马路或散在滩涂，附近有“鸥水相依”“鹿鸣呦呦”两处观景平台。",
            "story": "需要区分：启明路/野鹿荡属于野外观察路线，不是中华麋鹿园园区内部。清晨或傍晚更容易偶遇；它们是野生的，请压低声音、不要追赶。"
          }
        ]
      }
    },
    {
      "id": "xige-winery",
      "name": "大丰荷兰花海",
      "nameEn": "Dafeng Holland Flower Sea",
      "city": "大丰",
      "category": "culture",
      "intro": "以花田、风车与休闲场景为主的亲子友好型景点，适合轻松半日游。",
      "suitableFor": [
        "亲子",
        "摄影",
        "休闲"
      ],
      "duration": "2-3小时",
      "preferredVisit": "afternoon",
      "tags": [
        "花海",
        "亲子",
        "摄影"
      ],
      "transport": "位于大丰，建议自驾或正规包车前往。",
      "tips": "花期受季节影响，出行前确认开放与活动安排。",
      "image": "assets/thumbs/scenic-collab/yancheng_flower_sea.jpg",
      "imageCredit": "人民图片/人民网（实景图）",
      "source": "盐城文旅公开资料；图片：实景图，署名见图注",
      "imageSourceUrl": "http://tuyou.people.com.cn/tytx/wenben?aid=2130920",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/KAa8VhayEo",
          "credit": "图虫创意（大丰荷兰花海航拍）",
          "sourceUrl": "https://stock.tuchong.com/image/detail/1489171058259001355"
        },
        {
          "url": "https://aka.doubaocdn.com/l/YtxnuAmrDe",
          "credit": "图虫创意（荷兰花海郁金香）",
          "sourceUrl": "https://stock.tuchong.com/image/detail/1396127317746909202"
        }
      ],
      "agentId": "sand-fox",
      "guide": {
        "hook": "3000 万株郁金香是春天的荷兰花海；但这里四季都有花，还有“花田里的博物馆”和“只有爱”戏剧幻城。",
        "badge": "四季有花 · 只有爱戏剧幻城",
        "identifying": [
          "成片郁金香/百合/玫瑰花田",
          "风车、欧式建筑与花田步道",
          "“只有爱”戏剧幻城建筑"
        ],
        "spots": [
          {
            "name": "四季花田",
            "look": "春有郁金香、夏有玫瑰百合、冬有室内花市；不同季节花不同。",
            "story": "景区春季有 300 余个品种、约 3000 万株郁金香；但官网常年活动表显示四季都有主题花事，不要以为“只有 4 月能来”。具体花期以景区当日公告为准。"
          },
          {
            "name": "花田里的博物馆",
            "look": "荷兰花海与盐城市博物馆合作的项目，把展板搬进花田。",
            "story": "它讲脚下土地的变迁：从盐田到棉田、再到花田。看完就明白：盐城的“花海”不是凭空造景，而是 salt 土地重新长出的产业与生活。"
          },
          {
            "name": "只有爱·戏剧幻城",
            "look": "景区内的大型沉浸式戏剧演艺，单独售票或有联票。",
            "story": "以“爱”为主题的行进式观演，把舞台、建筑和花海连在一起。票种与场次以景区当日公告为准。"
          }
        ]
      }
    },
    {
      "id": "dayangwan",
      "name": "大洋湾生态旅游景区",
      "nameEn": "Dayang Bay Ecological Scenic Area",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐城近郊的生态度假湾：登瀛阁登高、春季樱花、长乐水世界与唐渎里街区，一次装下自然和现代游乐。",
      "suitableFor": [
        "亲子",
        "赏花",
        "夜游",
        "休闲度假"
      ],
      "duration": "3-5小时",
      "preferredVisit": "afternoon",
      "tags": [
        "现代文旅",
        "登瀛阁",
        "樱花",
        "长乐水世界",
        "亲子"
      ],
      "transport": "位于亭湖区南洋镇，紧邻盐城机场方向，建议自驾或打车前往，可与市区晚餐组合。",
      "tips": "樱花、水世界与夜游项目季节/时段不同，开放与票价以大洋湾景区当日公告为准。",
      "image": "assets/remote/spot-dayangwan.jpg",
      "imageCredit": "公开实景图（大洋湾景区/遇见盐城）",
      "source": "盐城市文化广电和旅游局“必玩”名录；携程盐城必打卡景点榜；盐城文旅公开报道",
      "imageSourceUrl": "http://www.qinghailong.com/news/04232404232020.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/SoZJ5U2N9G",
          "credit": "公开实景图（盐城大洋湾樱花林）",
          "sourceUrl": "http://m.toutiao.com/group/7704907397827002930/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/vNb4MO3v2h",
          "credit": "盐城文旅/新浪公开实景图（大洋湾樱花大道）",
          "sourceUrl": "https://k.sina.cn/article_3733965085_de8fc91d019013keq.html"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/reaIGOpbb8"
    },
    {
      "id": "european-street",
      "name": "欧风花街（聚龙湖景区）",
      "nameEn": "European Flower Street",
      "city": "盐城市区",
      "category": "modern",
      "intro": "聚龙湖畔的欧式风情街区，钟楼、水岸、盐立方与夜间灯光连成一片，是盐城现代夜游的代表场景。",
      "suitableFor": [
        "夜游",
        "拍照",
        "情侣",
        "城市漫步"
      ],
      "duration": "1.5-3小时",
      "preferredVisit": "evening",
      "tags": [
        "现代文旅",
        "夜游",
        "聚龙湖",
        "盐立方",
        "欧式街区"
      ],
      "transport": "位于盐南高新区聚龙湖景区，市区公交/打车方便，建议傍晚到，连逛欧风花街与串场之眼。",
      "tips": "开放式街区，夜间餐饮与游船以商家/景区当日公告为准；节假日停车较紧张。",
      "image": "assets/remote/spot-european-street.jpg",
      "imageCredit": "视觉中国/VCG（欧风花街夜景实景）",
      "source": "盐城市文化广电和旅游局“必玩”名录；盐阜大众报“畅游盐城六必榜”；携程社区公开游记",
      "imageSourceUrl": "https://www.vcg.com/creative-image/6785195",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/tuf7lDYlal",
          "credit": "图虫摄影师/图虫创意（欧风花街夜景）",
          "sourceUrl": "https://stock.tuchong.com/image/detail/836075805828972593"
        },
        {
          "url": "https://aka.doubaocdn.com/l/27A1XULBVZ",
          "credit": "携程社区用户实拍（欧风花街夜景）",
          "sourceUrl": "http://m.ctrip.com/webapp/you/community/detail?articleId=3981332"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/TBmJoU9UV6"
    },
    {
      "id": "zhuxi-ancient-town",
      "name": "珠溪古镇（伍佑）",
      "nameEn": "Zhuxi Ancient Town",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐城南郊的千年古镇：青石板、珠溪桥、文昌阁与海盐市井，夜里灯影落在河面，白天可以慢慢逛古镇和吃伍佑醉螺。",
      "suitableFor": [
        "古镇",
        "夜游",
        "汉服拍照",
        "亲子"
      ],
      "duration": "2-3小时",
      "preferredVisit": "evening",
      "tags": [
        "古镇",
        "海盐文化",
        "夜游",
        "伍佑",
        "非遗"
      ],
      "transport": "位于盐南高新区伍佑街道，市区自驾约20分钟；可与聚龙湖、欧风花街串成南线夜游。",
      "tips": "古镇免费开放；文昌阁等点位是否预约、夜间演艺以景区当日公告为准。",
      "image": "assets/remote/spot-zhuxi-ancient-town.jpg",
      "imageCredit": "视觉中国/VCG（伍佑珠溪古镇夜景）",
      "source": "盐城市人民政府《盐南高新区文商旅体融合激活假日经济》；南京晨报《盐城珠溪古镇与聚龙湖景区》",
      "imageSourceUrl": "https://www.vcg.com/creative-image/zuiluo/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/L8cnASVOim",
          "credit": "去哪儿用户实拍（珠溪古镇水巷）",
          "sourceUrl": "https://travelnews.qunar.com/ugc/yancheng-wuzhu-ancient-town-free"
        },
        {
          "url": "https://aka.doubaocdn.com/l/myAU8f2I9m",
          "credit": "公开实景图（珠溪古镇夜景）",
          "sourceUrl": "https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E5%8F%A4%E9%95%87/"
        }
      ],
      "agentId": "camel",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/Kc7YrSOVqT"
    },
    {
      "id": "huanghai-forest",
      "name": "黄海森林公园",
      "nameEn": "Huanghai Forest Park",
      "city": "东台",
      "category": "modern",
      "intro": "东台沿海的大型森林度假地：水杉林、观鸟塔、空中栈道与湿地长廊，四季颜色不同，是盐城“绿”的另一面。",
      "suitableFor": [
        "森林徒步",
        "亲子",
        "摄影",
        "避暑"
      ],
      "duration": "3-5小时",
      "preferredVisit": "morning",
      "tags": [
        "现代文旅",
        "森林",
        "水杉",
        "观鸟",
        "亲子"
      ],
      "transport": "位于东台市沿海，距盐城市区较远，建议自驾并和条子泥、黄海一号公路组合成东台一日线。",
      "tips": "园区较大，可乘观光车/租车；红杉季与观鸟季客流集中，开放与门票以景区公告为准。",
      "image": "assets/remote/spot-huanghai-forest.jpg",
      "imageCredit": "荔枝新闻（黄海国家森林公园实景）",
      "source": "携程盐城必打卡景点榜；盐城市文化广电和旅游局“必玩”名录；盐城文旅公开报道",
      "imageSourceUrl": "https://m.jstv.com/photo/2024/9/24/1288152877291118592.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/QKU1cczzUF",
          "credit": "人民图片/人民网（东台黄海森林秋色）",
          "sourceUrl": "http://vip.people.com.cn/albumsDetail?aid=1274605"
        },
        {
          "url": "https://aka.doubaocdn.com/l/koxOiF3806",
          "credit": "视觉中国/VCG（黄海森林公园晨雾）",
          "sourceUrl": "https://www.vcg.com/creative-image/54588880/"
        }
      ],
      "agentId": "rock-goat",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/bfCMBGeOHU"
    },
    {
      "id": "xinlongli",
      "name": "新弄里",
      "nameEn": "Xinlongli Block",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐城年轻人的潮流街区：霓虹天幕、创意市集、餐饮酒吧与赛事“第二现场”，适合晚上来感受城市活力。",
      "suitableFor": [
        "夜游",
        "美食",
        "朋友聚会",
        "市集"
      ],
      "duration": "1.5-3小时",
      "preferredVisit": "evening",
      "tags": [
        "现代文旅",
        "夜经济",
        "市集",
        "美食街区"
      ],
      "transport": "位于盐南高新区人民路/海洋路一带，市区打车方便，可与欧风花街、串场之眼组合夜游。",
      "tips": "街区以餐饮、酒吧和市集为主，营业时间各家不同；活动与停车以现场为准。",
      "image": "assets/remote/spot-xinlongli.jpg",
      "imageCredit": "携程社区用户实拍（新弄里夜景）",
      "source": "盐城市文化广电和旅游局“必玩”名录；我苏网、盐城新闻网夜经济报道",
      "imageSourceUrl": "http://m.ctrip.com/webapp/you/community/detail?articleId=113393589",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/9vQ7VQXwoV",
          "credit": "公开实景图（新弄里天幕街区）",
          "sourceUrl": "https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E6%96%B0%E5%BC%84%E9%87%8Cspace%E9%85%92%E5%90%A7/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/UIWfc8lwWi",
          "credit": "公开实景图（新弄里广场）",
          "sourceUrl": "https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E6%96%B0%E5%BC%84%E9%87%8Cspace%E9%85%92%E5%90%A7/"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/NNb3ATQ1B1"
    },
    {
      "id": "zhulin-hotel",
      "name": "竹林大饭店（盐城民俗博物馆）",
      "nameEn": "Zhulin Hotel · Yancheng Folk Museum",
      "city": "盐城市区",
      "category": "street",
      "intro": "建军路商圈里一栋“装得下老盐城”的美食文化综合体：一二层小吃档口，三四层正餐，五层非遗，六层空中花园。",
      "suitableFor": [
        "美食街",
        "怀旧拍照",
        "亲子",
        "一站式尝鲜"
      ],
      "duration": "1.5-2.5小时",
      "preferredVisit": "lunch",
      "tags": [
        "美食街",
        "盐城民俗博物馆",
        "老字号",
        "建军路"
      ],
      "transport": "位于亭湖区建军路商圈，市区步行/打车方便；逛完可顺路看建军路夜景。",
      "tips": "内部为餐饮与民俗场景综合体，各档口营业不同；想拍复古照片建议避开饭点高峰。",
      "image": "assets/remote/spot-zhulin-hotel.jpg",
      "imageCredit": "公开实景图（竹林大饭店中庭）",
      "source": "盐城新闻网《一栋楼，装得下整座老盐城》（2026-12-14）；东方网《盐城市亭湖区：烟火气里“潮”出新消费》",
      "imageSourceUrl": "http://mp.weixin.qq.com/s?__biz=MzUxNzkzNTg3Mg==&idx=6&mid=2247929405&sn=9ee1de75a617e4335aa2e4b6212d7201",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/6HGZJc0Zpo",
          "credit": "现代快报/凤凰网（竹林大饭店内景）",
          "sourceUrl": "http://ishare.ifeng.com/c/s/v002g0kHqX0s4tjiwtGlD6K--c2zkkw0VEaw--ceT34mOUV--0__"
        },
        {
          "url": "https://aka.doubaocdn.com/l/f3OnWOFzFL",
          "credit": "视觉中国/VCG（竹林大饭店复古场景）",
          "sourceUrl": "https://www.vcg.com/creative-image/zhuyan/"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/8WdPn8X0Ny"
    },
    {
      "id": "nongmin-street",
      "name": "农民街夜市（榆河路）",
      "nameEn": "Nongmin Street Night Market",
      "city": "盐城市区",
      "category": "street",
      "intro": "盐城烟火气最旺的夜间小吃街之一：约1200米、200多家摊铺，从鸡蛋饼、梅花糕到全国各地小吃一路吃过去。",
      "suitableFor": [
        "夜市",
        "小吃",
        "朋友聚餐",
        "城市烟火气"
      ],
      "duration": "1-2小时",
      "preferredVisit": "evening",
      "tags": [
        "美食街",
        "夜市",
        "小吃",
        "老字号"
      ],
      "transport": "位于亭湖区榆河路（西起开放大道），市区打车/公交方便；建议晚上7点后去，边走边吃。",
      "tips": "夜市人多车多，注意财物与交通；各摊营业时间不同，以现场为准。",
      "image": "assets/remote/spot-nongmin-street.jpg",
      "imageCredit": "学习强国盐城学习平台（农民街俯瞰实景）",
      "source": "盐城新闻网《盐之有味｜盐城“农民街”：烟火气的原产地》；扬州网《江苏亭湖“夜经济”点亮城市幸福感》",
      "imageSourceUrl": "https://article.xuexi.cn/articles/index.html?art_id=8936312817579521683",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/gn8xUSxQtk",
          "credit": "微信公众号“亭湖发布”（农民街夜市）",
          "sourceUrl": "http://mp.weixin.qq.com/s?__biz=MzU0Mjg1NDE3NQ==&idx=1&mid=2247502404&sn=0d267f94d4ce30818f927cfb7d61b47f"
        },
        {
          "url": "https://aka.doubaocdn.com/l/olwA5zRXic",
          "credit": "美篇用户实拍（农民街夜市）",
          "sourceUrl": "https://www.meipian.cn/5ja33j3p"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/oI3vgROijU"
    },
    {
      "id": "xixi-tianxianyuan",
      "name": "西溪天仙缘景区",
      "nameEn": "Xixi Tianxianyuan Scenic Area",
      "city": "东台",
      "category": "modern",
      "intro": "东台西溪的“董永七仙女”文化地标：古镇水街、犁木街、海盐文化与夜间实景演出，适合东台线里安排半天到一晚。",
      "suitableFor": [
        "古镇",
        "夜游",
        "文化演艺",
        "亲子"
      ],
      "duration": "2-4小时",
      "preferredVisit": "afternoon",
      "tags": [
        "现代文旅",
        "古镇",
        "非遗传说",
        "夜游"
      ],
      "transport": "位于东台市西溪旅游文化景区，可从盐城市区自驾或高铁到东台后打车；与黄海森林公园组合需留足车程。",
      "tips": "西溪古镇街区与收费景区/演出区域不同，演出场次和票价以景区当日公告为准。",
      "image": "assets/remote/spot-xixi-tianxianyuan.jpg",
      "imageCredit": "公开实景图（东台西溪天仙缘景区）",
      "source": "盐阜大众报“畅游盐城六必榜”；盐城市文化广电和旅游局“必玩”名录；东台文旅公开资料",
      "imageSourceUrl": "https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E8%A5%BF%E6%BA%AA%E5%A4%A9%E4%BB%99%E7%BC%98/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/4rUB5Ccy9p",
          "credit": "视觉中国/VCG（西溪古镇犁木街）",
          "sourceUrl": "https://www.vcg.com/creative-image/146851446"
        },
        {
          "url": "https://aka.doubaocdn.com/l/p1SC2en9sc",
          "credit": "公开实景图（西溪天仙缘夜景）",
          "sourceUrl": "http://52maps.com/jingdian/230349.html"
        }
      ],
      "agentId": "camel",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/o4m3yWxSUU"
    },
    {
      "id": "chuanchang-eye",
      "name": "串场之眼",
      "nameEn": "Chuanchang Eye",
      "city": "盐城市区",
      "category": "modern",
      "intro": "横跨串场河的“廊桥+商业”新地标：白色眼形桥廊、落日音乐会与微醺市集，是盐城夜晚最出片的水岸场景之一。",
      "suitableFor": [
        "夜游",
        "拍照",
        "市集",
        "城市漫步"
      ],
      "duration": "1-2小时",
      "preferredVisit": "evening",
      "tags": [
        "现代文旅",
        "夜游",
        "串场河",
        "廊桥",
        "市集"
      ],
      "transport": "位于盐南高新区串场河畔，市区打车方便；可与欧风花街、聚龙湖步行/短途串联。",
      "tips": "廊桥与商业空间开放时间、演出和市集以现场为准；傍晚日落前到可同时拍白天和夜景。",
      "image": "assets/remote/spot-chuanchang-eye.jpg",
      "imageCredit": "盐城新闻网（“串场之眼”夜景实景）",
      "source": "盐城新闻网《每日一景丨盐城：“串场之眼”新地标》；盐城市人民政府《盐南高新区文商旅体融合激活假日经济》",
      "imageSourceUrl": "https://m.ycnews.cn/p/942909.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/wI5swBw6tF",
          "credit": "视觉中国/VCG（串场之眼夜景）",
          "sourceUrl": "https://www.vcg.com/creative/1526898660.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/A8tuIbLO3d",
          "credit": "盐城新闻网/我言新闻（串场之眼航拍）",
          "sourceUrl": "http://www.ycnews.cn/2024/10-02/z1zjboP1.html"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/3ddiRczNlb"
    },
    {
      "id": "anfeng-ancient-town",
      "name": "安丰古镇",
      "nameEn": "Anfeng Ancient Town",
      "city": "东台",
      "category": "modern",
      "intro": "东台的中国历史文化名镇：明清古街、盐场市井与安丰盐运记忆，节奏比热门古镇慢，适合和西溪一起走东台人文线。",
      "suitableFor": [
        "古镇",
        "历史",
        "慢游",
        "摄影"
      ],
      "duration": "1.5-2.5小时",
      "preferredVisit": "morning",
      "tags": [
        "古镇",
        "盐运文化",
        "中国历史文化名镇",
        "东台"
      ],
      "transport": "位于东台市安丰镇，建议自驾或从东台市区打车；可与西溪天仙缘串成东台一日线。",
      "tips": "古街为开放式街区，部分展馆/景点单独开放，以现场公告为准。",
      "image": "assets/remote/spot-anfeng-ancient-town.jpg",
      "imageCredit": "图虫创意（东台安丰古镇实景）",
      "source": "盐城市文化广电和旅游局“必玩”名录；东台文旅公开资料",
      "imageSourceUrl": "https://stock.tuchong.com/image/detail/1643352575997902883",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/luIUpslrbM",
          "credit": "图虫创意（安丰古街戏台）",
          "sourceUrl": "https://stock.tuchong.com/image/detail/1385167351473111054"
        },
        {
          "url": "https://aka.doubaocdn.com/l/FeK9aJo7KM",
          "credit": "视觉中国/VCG（安丰古镇牌坊）",
          "sourceUrl": "https://www.vcg.com/creative/1527856122.html"
        }
      ],
      "agentId": "camel",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/HtgkbfH7NY"
    },
    {
      "id": "green-lowcarbon-park",
      "name": "盐城绿色低碳科创园",
      "nameEn": "Yancheng Green & Low-Carbon Innovation Park",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐南高新区的绿色低碳科创园：示范区会客厅用“风、光、氢、储、智、海、农”数字沙盘讲清盐城的新能源版图，还能体验低碳步行者、碳足迹互动，适合看“未来产业”怎么落地。",
      "suitableFor": [
        "科技研学",
        "未来产业",
        "绿色低碳",
        "亲子"
      ],
      "duration": "1.5-2.5小时",
      "preferredVisit": "afternoon",
      "tags": [
        "未来产业",
        "绿色低碳",
        "数字沙盘",
        "新能源",
        "科创园"
      ],
      "transport": "位于盐南高新区，建议打车或自驾前往；属于科创园区，散客参观以园区开放日、科普研学或预约安排为准。",
      "tips": "园区不是全天候景区，会客厅与互动装置是否开放以园区当日安排为准；参观前先预约确认，不要直接闯入办公区。",
      "image": "assets/remote/spot-green-lowcarbon-park.jpg",
      "imageCredit": "现代快报（盐城绿色低碳科创园示范区会客厅实景）",
      "source": "现代快报/紫牛新闻《开局之年看中国·遇见不一样的江苏》（2026-04-24）；大众网转载",
      "imageSourceUrl": "https://www.yzwb.net/news/yw/202604/t20260424_345465.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/7xbsGGDTe7",
          "credit": "大众网/现代快报（绿色低碳科创园会客厅）",
          "sourceUrl": "http://www.dzwww.com/xinwen/guoneixinwen/202604/t20260424_17666333.htm"
        },
        {
          "url": "https://aka.doubaocdn.com/l/v4MNjRXM6I",
          "credit": "“向绿而行”网络主题宣传/微信公众号（绿色低碳科创园动态沙盘）",
          "sourceUrl": "https://mp.weixin.qq.com/s/oxqVPNCHicMwlJDEq9uDeA"
        },
        {
          "url": "https://aka.doubaocdn.com/l/nOxN32Vleg",
          "credit": "今日头条（西伏河绿色低碳发展示范区会客厅）",
          "sourceUrl": "http://m.toutiao.com/group/7477870701836239371/"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/mNXJAkfl6t"
    },
    {
      "id": "digital-vision-base",
      "name": "长三角（盐城）数字视听产业基地",
      "nameEn": "Yangtze River Delta (Yancheng) Digital Audio-Visual Base",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐南高新区的“盐城数谷”：MR艺术漫游、XR拍摄、AI短视频车间和快速数字人生成，把数字技术与新文旅体验放在同一个空间里，是看盐城数字经济最有画面感的窗口。",
      "suitableFor": [
        "未来产业",
        "数字经济",
        "新文旅",
        "科技研学"
      ],
      "duration": "1.5-2小时",
      "preferredVisit": "afternoon",
      "tags": [
        "数字经济",
        "数字人",
        "MR",
        "XR",
        "新文旅"
      ],
      "transport": "位于盐南高新区，建议打车或自驾；基地以企业办公、数字内容生产和研学接待为主，散客参观以预约/开放日为准。",
      "tips": "MR/XR体验和数字人产线是否开放取决于当日接待安排，需提前预约确认；不要直播拍摄企业生产画面。",
      "image": "assets/remote/spot-digital-vision-base.jpg",
      "imageCredit": "现代快报/新京报（盐城数谷 MR 体验现场）",
      "source": "新京报《2026年全国重点媒体盐城行｜“新”潮澎湃，未来已来》（2026-04-27）",
      "imageSourceUrl": "https://m.bjnews.com.cn/detail/1777280851129179.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/8Z8xmh0uUg",
          "credit": "现代快报/新京报（盐城数谷 MR 体验）",
          "sourceUrl": "https://m.bjnews.com.cn/detail/1777280851129179.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/AbLvCCNu0s",
          "credit": "腾讯新闻（数字视听基地数字人采集阵列）",
          "sourceUrl": "https://view.inews.qq.com/k/20250601A0237M00"
        },
        {
          "url": "https://aka.doubaocdn.com/l/Pt88biIv8l",
          "credit": "搜狐（记者团在数字视听基地体验3D建模）",
          "sourceUrl": "https://www.sohu.com/a/900503441_121835335"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/8Z8xmh0uUg"
    },
    {
      "id": "yancheng-digital-park",
      "name": "盐城大数据产业园",
      "nameEn": "Yancheng Big Data Industrial Park",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐南高新区的盐城大数据产业园：聚焦大数据、人工智能和机器人产业，数梦小镇、西伏河科创走廊与高层研发楼组成盐城数字经济的城市天际线。",
      "suitableFor": [
        "未来产业",
        "数字经济",
        "城市地标",
        "科技研学"
      ],
      "duration": "1-2小时",
      "preferredVisit": "afternoon",
      "tags": [
        "大数据",
        "人工智能",
        "机器人",
        "数字经济",
        "城市地标"
      ],
      "transport": "位于盐南高新区，公交/打车方便；园区以办公和产业载体为主，建议在公共区域参观或参加开放活动，不进入企业办公区。",
      "tips": "园区内部办公区不对外开放，参观以公共区域、展示中心或官方开放日为准；拍摄前留意园区管理提示。",
      "image": "assets/remote/spot-yancheng-digital-park.jpg",
      "imageCredit": "中新网江苏/盐城市委宣传部（盐城大数据产业园区）",
      "source": "中新网江苏《盐城以创新为“钥”打开高质量发展之“门”》（2022-03-21）；新浪财经《江苏盐城：以新型工业化催生新质生产力》（2024-03-28）",
      "imageSourceUrl": "http://www.js.chinanews.com.cn/news/2022/0321/209543.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/92Aj5UYaiG",
          "credit": "新浪财经（盐城大数据产业园）",
          "sourceUrl": "https://finance.sina.com.cn/jjxw/2024-03-28/doc-inapwqvq5457458.shtml"
        },
        {
          "url": "https://aka.doubaocdn.com/l/V8skbtUNQH",
          "credit": "美篇用户实拍（数梦小镇夜景）",
          "sourceUrl": "https://www.meipian.cn/54zxyspn"
        },
        {
          "url": "https://aka.doubaocdn.com/l/WUggjaIvKC",
          "credit": "GDF 设计（数梦小镇文化艺术园区夜景）",
          "sourceUrl": "https://www.gdfarchitects.com/case/161/1078.html"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/fQdXHM5Ll2"
    },
    {
      "id": "yancheng-eco-tech-city",
      "name": "盐城环保科技城",
      "nameEn": "Yancheng Eco-Tech City",
      "city": "盐城市区",
      "category": "modern",
      "intro": "亭湖区的盐城环保科技城：以烟气治理、水处理、土壤修复和固废资源化为特色，集聚环保研发平台与绿色工厂，是看盐城环保产业和绿色制造的主场。",
      "suitableFor": [
        "城市与产业",
        "环保科技",
        "绿色制造",
        "科技研学"
      ],
      "duration": "1-2小时",
      "preferredVisit": "afternoon",
      "tags": [
        "环保产业",
        "绿色制造",
        "科技园区",
        "节能降碳"
      ],
      "transport": "位于亭湖区，建议打车或自驾前往；园区以企业、研发机构为主，散客参观以开放日、科普研学或预约安排为准。",
      "tips": "环保企业厂区、实验室一般不对散客开放；可在园区公共区域了解产业布局，或提前预约开放活动，不编造参观场次。",
      "image": "assets/remote/spot-yancheng-eco-tech-city.jpg",
      "imageCredit": "亭湖区融媒体中心供图/新浪财经（盐城环保科技城航拍）",
      "source": "新浪财经/亭湖区融媒体中心《盐城亭湖：创新生态聚变 科技产业共荣》（2025-07-09）；中新网江苏《盐城环保科技城：让绿色成为发展“主旋律”》（2023-11-26）",
      "imageSourceUrl": "http://finance.sina.cn/2025-07-09/detail-infewcvr2776523.d.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/LpwdpFELf1",
          "credit": "新华日报/长三角频道（盐城环保科技城鸟瞰）",
          "sourceUrl": "http://ayacd.yrdcpcn.org.cn/_d3/c18/20241225/i275270.phtml"
        },
        {
          "url": "https://aka.doubaocdn.com/l/YyJibAQQHv",
          "credit": "亭湖区融媒体中心供图/中新网江苏（环保科技城绿色工厂）",
          "sourceUrl": "http://www.js.chinanews.com.cn/news/2023/1126/220267.html"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/0goJxrOABW"
    },
    {
      "id": "low-altitude-center",
      "name": "盐城市低空飞行服务中心",
      "nameEn": "Yancheng Low-Altitude Flight Service Center",
      "city": "建湖",
      "category": "modern",
      "intro": "建湖低空经济产业园里的盐城市低空飞行服务中心：调度大屏、无人机应急救援/城市巡检/农林植保场景和模拟飞行研学，能直观看到“低空经济”怎么飞进城市日常。",
      "suitableFor": [
        "未来产业",
        "低空经济",
        "无人机",
        "科普研学"
      ],
      "duration": "1.5-2.5小时",
      "preferredVisit": "morning",
      "tags": [
        "低空经济",
        "无人机",
        "科普研学",
        "智慧城市"
      ],
      "transport": "位于建湖低空经济产业园，依托建湖通用机场；建议从建湖县城打车或自驾，是否接待散客以中心预约/开放日为准。",
      "tips": "无人机实操受空域、天气和现场安全安排影响，需提前预约并听从工作人员指挥；不编造飞行场次或体验价格。",
      "image": "assets/remote/spot-low-altitude-center.jpg",
      "imageCredit": "凤凰网江苏（盐城市第一中学在低空飞行服务中心研学实景）",
      "source": "凤凰网江苏《以青春之名，赴科技之约》（2026-10-13）；盐城晚报《触摸科技脉搏 感受创新魅力》（2026-10-10）",
      "imageSourceUrl": "https://js.ifeng.com/c/8x9w4XXqGV5",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/bU0D4KXeDZ",
          "credit": "今日头条/盐城行（低空飞行服务中心无人机展品）",
          "sourceUrl": "http://m.toutiao.com/group/7633049832050999854/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/D37n6ivV7t",
          "credit": "盐城师范学院（学生无人机实操研学）",
          "sourceUrl": "https://old.yctu.edu.cn/2026/0407/c22a147785/page.htm"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/VuK9SyDwhh"
    },
    {
      "id": "tongwei-solar-yancheng",
      "name": "通威太阳能科技盐城基地",
      "nameEn": "Tongwei Solar Yancheng Base",
      "city": "盐城市区",
      "category": "modern",
      "intro": "通威太阳能科技盐城基地：全球光伏组件单体规模最大的智慧工厂之一，5G工业互联网、AGV小车和AOI视觉检测把“一块光伏板怎么造出来”讲得很具体。",
      "suitableFor": [
        "未来产业",
        "光伏",
        "智能工厂",
        "工业研学"
      ],
      "duration": "1-1.5小时",
      "preferredVisit": "afternoon",
      "tags": [
        "光伏",
        "智能工厂",
        "绿色能源",
        "5G",
        "工业研学"
      ],
      "transport": "位于盐城经济技术开发区，属于企业生产基地，非日常景区；参观以企业或科协发布的开放日、科普研学预约和审核为准。",
      "tips": "生产厂区有安全管理要求，不接待未预约散客；能否进入智慧展厅或参观通道，以企业/科普研学组织方当日通知为准。",
      "image": "assets/remote/spot-tongwei-solar-yancheng.jpg",
      "imageCredit": "通威集团官网（通威太阳能科技盐城基地航拍）",
      "source": "通威集团官网《通威太阳能科技盐城基地入选2025年江苏省先进级智能工厂名单》；盐城经济技术开发区《速来打卡 科普研学路线“上新”啦》（2024-09-26）",
      "imageSourceUrl": "https://www.tongwei.com/news/detail/168331.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/vAade9c0x6",
          "credit": "新浪财经（通威太阳能科技盐城基地智能制造生产线）",
          "sourceUrl": "https://finance.sina.com.cn/money/bond/2024-05-28/doc-inawtvpu5999156.shtml"
        },
        {
          "url": "https://aka.doubaocdn.com/l/q2krPBFOto",
          "credit": "盐城科技/通威（盐城基地厂区入口）",
          "sourceUrl": "https://yancheng.jstec.com.cn/news/202412920527654084"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/mGAUYfBQNo"
    },
    {
      "id": "yueda-kia-factory",
      "name": "悦达起亚智能智造工厂",
      "nameEn": "Yueda Kia Smart Manufacturing Plant",
      "city": "盐城市区",
      "category": "modern",
      "intro": "悦达起亚盐城智能智造工厂：冲压、焊装、涂装、总装四大车间，焊装车间机器人密度高、自动化率高，是看盐城汽车产业从“制造”走向“智造”的硬核窗口。",
      "suitableFor": [
        "城市与产业",
        "汽车制造",
        "智能工厂",
        "工业研学"
      ],
      "duration": "1-1.5小时",
      "preferredVisit": "morning",
      "tags": [
        "汽车制造",
        "智能工厂",
        "机器人",
        "工业研学"
      ],
      "transport": "位于盐城经济技术开发区；工厂参观需通过企业或科普研学团队预约，散客不要直接前往厂区。",
      "tips": "生产线参观有安全与保密要求，需提前预约并由工作人员带领；接待场次与是否开放以企业/组织方当日通知为准。",
      "image": "assets/remote/spot-yueda-kia-factory.jpg",
      "imageCredit": "中国环境网/悦达起亚（焊装车间机器人产线实景）",
      "source": "盐城经济技术开发区《速来打卡 科普研学路线“上新”啦》（2024-09-26）；现代快报《探秘悦达起亚盐城4.0智能智造工厂》（2024-04-17）",
      "imageSourceUrl": "https://www.cenews.com.cn/news.html?aid=1808095",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/eGCUzEO4jl",
          "credit": "现代快报（悦达起亚盐城智能智造工厂）",
          "sourceUrl": "https://www.xdkb.net/m1/qcyc/j9m11/470000.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/mGgJkedXEZ",
          "credit": "新华社/头条（悦达起亚全自动汽车生产线）",
          "sourceUrl": "http://m.toutiao.com/group/6492361563163329037/"
        }
      ],
      "agentId": "sand-fox",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/lyLdKbtdVB"
    },
    {
      "id": "yancheng-science-museum",
      "name": "盐城市科技馆",
      "nameEn": "Yancheng Science and Technology Museum",
      "city": "盐城市区",
      "category": "modern",
      "intro": "盐城科技馆：综合性科技馆，常设“湿地与海洋”等展厅，把黄海湿地、滩涂生态和科学原理做成可动手的展项，适合亲子研学和雨天室内备选。",
      "suitableFor": [
        "亲子",
        "科技研学",
        "室内",
        "雨天备选"
      ],
      "duration": "2-3小时",
      "preferredVisit": "morning",
      "tags": [
        "科技馆",
        "亲子",
        "科普",
        "湿地与海洋",
        "室内"
      ],
      "transport": "位于盐城市区，公交/打车方便；开放时间、预约方式和票价以盐城科技馆官方公告为准。",
      "tips": "闭馆日、节假日开放安排和部分展项预约以科技馆官方公告为准；周末亲子客流较多，建议提前查看官方信息。",
      "image": "assets/remote/spot-yancheng-science-museum.jpg",
      "imageCredit": "江苏社科年鉴/盐城市科技馆（科技馆外景）",
      "source": "盐城市科技馆官网资料；江苏社科年鉴《盐城市科技馆》",
      "imageSourceUrl": "https://xianxiao.ssap.com.cn/catalog/detail/id/5017950.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/Dvg551Wvqw",
          "credit": "公开图（盐城科技馆外观）",
          "sourceUrl": "http://www.ucxinwen.com/index.php/image/17755011910.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/GyIAivkfDf",
          "credit": "百度百科（盐城市科技馆高清组图）",
          "sourceUrl": "https://baike.baidu.com/pic/%E7%9B%90%E5%9F%8E%E5%B8%82%E7%A7%91%E6%8A%80%E9%A6%86/1554295/1463869176/4e4a20a4462309f73f651ca27b0e0cf3d7cad67b"
        }
      ],
      "agentId": "camel",
      "guide": null,
      "imageRemote": "https://aka.doubaocdn.com/l/kkKKVNqbWU"
    }
  ],
  "foods": [
    {
      "id": "hand-grabbed-lamb",
      "name": "盐城八大碗",
      "nameEn": "Yancheng Eight Bowls",
      "city": "盐城多地",
      "intro": "盐城传统宴席代表，以汤菜、焖菜和河海鲜见长。",
      "culture": "八碗成席，半汤半菜、半荤半素；烩土膘、糯米肉圆、涨蛋糕、红烧刀子鱼等，是盐城待客与团圆饭的底色。",
      "taste": "鲜香、醇厚",
      "suitableFor": "多人同行、初次体验盐城风味",
      "tags": [
        "盐城味道",
        "盐城多地"
      ],
      "agentId": "camel",
      "image": "assets/thumbs/food-collab/yancheng_badawan.jpg",
      "imageCredit": "盐城新闻网（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "http://m.ycnews.cn/p/789524.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/PsNmw5Wiw9",
          "credit": "现代快报（盐城八大碗宴席）",
          "sourceUrl": "http://m.toutiao.com/group/7331669913696174655/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/huo2xMRUJs",
          "credit": "公开实景图（盐城八大碗）",
          "sourceUrl": "https://www.greentourasia.com/article/jiangsumeishi"
        }
      ]
    },
    {
      "id": "lamb-noodles",
      "name": "东台鱼汤面",
      "nameEn": "Dongtai Fish Soup Noodles",
      "city": "东台",
      "intro": "以鱼汤熬白、面条细滑为特色的东台早餐代表。",
      "culture": "一碗鱼汤面把东台的水乡物产与日常早餐连接起来。",
      "taste": "汤白、鲜香",
      "suitableFor": "学生、家庭、早餐",
      "tags": [
        "盐城味道",
        "东台"
      ],
      "agentId": "sand-fox",
      "image": "assets/thumbs/food-collab/dongtai_yutangmian.jpg",
      "imageCredit": "东台西溪天仙缘景区官网（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "http://www.dtxxjq.com/a/xinwenzhongxin/xixidongtai/2886.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/aY0xUQdClq",
          "credit": "公开实景图（东台鱼汤面）",
          "sourceUrl": "https://ecywang.com/pic/%E4%B8%9C%E5%8F%B0%E9%B1%BC%E6%B1%A4%E9%9D%A2%E7%85%A7%E7%89%87/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/ghlnSTXzvr",
          "credit": "公开实景图（东台鱼汤面）",
          "sourceUrl": "http://m.toutiao.com/group/7709353250922840616/"
        }
      ]
    },
    {
      "id": "eight-treasure-tea",
      "name": "建湖藕粉圆",
      "nameEn": "Jianhu Lotus Root Starch Balls",
      "city": "建湖",
      "intro": "以藕粉制皮、馅心香甜的传统甜品，口感软糯。",
      "culture": "常见于建湖节庆与待客场景，是水乡藕文化的手工表达。",
      "taste": "软糯、甜润",
      "suitableFor": "休息、伴手礼、甜品体验",
      "tags": [
        "盐城味道",
        "建湖"
      ],
      "agentId": "camel",
      "image": "assets/thumbs/food-collab/jianhu_oufen.jpg",
      "imageCredit": "视觉中国/VCG（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "https://www.vcg.com/creative-image/402372/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/GbXbZof1Rp",
          "credit": "视觉中国/VCG（建湖藕粉圆）",
          "sourceUrl": "https://www.vcg.com/creative-image/402372/"
        },
        {
          "url": "https://aka.doubaocdn.com/l/PecNK777ZU",
          "credit": "公开实景图（建湖藕粉圆）",
          "sourceUrl": "https://ecywang.com/pic/%E5%BB%BA%E6%B9%96%E8%97%95%E7%B2%89%E5%9C%86%E5%AD%90/"
        }
      ]
    },
    {
      "id": "yinchuan-spicy-paste",
      "name": "阜宁大糕",
      "nameEn": "Funing Rice Cake",
      "city": "阜宁",
      "intro": "雪白细腻、入口绵软的传统糕点，是阜宁代表性伴手礼。",
      "culture": "以糯米与糖的转化呈现盐城北部节庆与走亲访友的甜味记忆。",
      "taste": "清甜、绵软",
      "suitableFor": "伴手礼、茶点",
      "tags": [
        "盐城味道",
        "阜宁"
      ],
      "agentId": "camel",
      "image": "assets/thumbs/food-collab/funing_dagao.jpg",
      "imageCredit": "阜乡园糕点企业店实拍（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "https://haohuo.jinritemai.com/ecommerce/trade/detail/index.html?origin_type=old_h5&id=3705193665589805252",
      "photos": []
    },
    {
      "id": "wu-zhong-noodles",
      "name": "盐城鸡蛋饼",
      "nameEn": "Yancheng Egg Pancake",
      "city": "盐城市区",
      "intro": "盐城街头常见早餐，以面饼、鸡蛋与酱料组合。",
      "culture": "把城市清晨的烟火气卷进一张热乎的饼里。",
      "taste": "咸香、松软",
      "suitableFor": "早餐、轻午餐",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "sand-fox",
      "image": "assets/thumbs/food-collab/yancheng_jidanbing.jpg",
      "imageCredit": "视觉中国/VCG（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "https://www.vcg.com/creative-image/yanchengmeishi/",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/RT7ep4bz1V",
          "credit": "公开实景图（盐城鸡蛋饼）",
          "sourceUrl": "http://m.guangdong800.com/hairstyle/yanchengjidanbing-7893680.html"
        },
        {
          "url": "https://aka.doubaocdn.com/l/cVOFLVKrWI",
          "credit": "公开实景图（盐城鸡蛋饼）",
          "sourceUrl": "https://app.yc123.com/wap/thread/view-thread/tid/766410"
        }
      ]
    },
    {
      "id": "zhongwei-haozimian",
      "name": "射阳大米",
      "nameEn": "Sheyang Rice",
      "city": "射阳",
      "intro": "射阳沿海稻米产区的地方物产，米香清甜。",
      "culture": "把黄海之滨的土壤、水与耕作传统端上餐桌。",
      "taste": "米香、清甜",
      "suitableFor": "家庭餐、伴手礼",
      "tags": [
        "盐城味道",
        "射阳"
      ],
      "agentId": "sand-fox",
      "image": "assets/thumbs/food-collab/sheyang_rice.jpg",
      "imageCredit": "新华社记者 季春鹏 摄（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "http://m.toutiao.com/group/7437087625695035942/",
      "photos": []
    },
    {
      "id": "dawukou-tofu",
      "name": "大纵湖螃蟹",
      "nameEn": "Dazong Lake Crab",
      "city": "盐城市区",
      "intro": "大纵湖水域出产的时令湖鲜，适合秋季品尝。",
      "culture": "湖荡、芦苇与蟹塘共同构成盐城水乡的时令饮食。",
      "taste": "鲜甜、细嫩",
      "suitableFor": "秋季、多人餐",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "camel",
      "image": "assets/thumbs/food-collab/dazonghu_crab.jpg",
      "imageCredit": "盐城市盐都区融媒体中心/腾讯新闻（实景图）",
      "source": "盐城公开资料",
      "imageSourceUrl": "http://news.qq.com/rain/a/20261027A0DC2R00",
      "photos": []
    },
    {
      "id": "wuyou-tangmahua",
      "name": "伍佑糖麻花",
      "nameEn": "Wuyou Sugar Twisted Dough",
      "city": "盐城市区",
      "intro": "伍佑古镇的传统名点，形如双龙盘旋，入口酥脆香甜，是盐城人走亲访友的经典伴手礼。",
      "culture": "伍佑镇“五云斋”“董大同”等老茶食店经营此物数百年，糖麻花因坯形如绳，本地俗称“油绳”。",
      "taste": "酥脆、香甜",
      "suitableFor": "伴手礼、下午茶、带回家",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "sand-fox",
      "image": "assets/remote/food-wuyou-tangmahua.jpg",
      "imageCredit": "公开实景图（伍佑糖麻花）",
      "source": "本地屋《伍佑糖麻花》；盐城公开美食资料",
      "imageSourceUrl": "https://d-answer.cn/dyzl/227073.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/gcBsxKDbVm",
          "credit": "公开实景图（伍佑糖麻花特写）",
          "sourceUrl": "http://m.toutiao.com/group/7549015150042202659/"
        }
      ],
      "imageRemote": "https://aka.doubaocdn.com/l/RvPknIoz8a"
    },
    {
      "id": "wuyou-zuiluo",
      "name": "伍佑醉螺",
      "nameEn": "Wuyou Drunken Mud Snails",
      "city": "盐城市区",
      "intro": "黄海滩涂泥螺配陈年曲酒腌制，壳软透亮、酒香浓郁、咸鲜回甘，是伍佑最有辨识度的下酒菜。",
      "culture": "伍佑醉螺始于明代，百年老字号“合成昌”最有名；2011年入选江苏省级非物质文化遗产。",
      "taste": "酒香、咸鲜、爽脆",
      "suitableFor": "下酒、佐餐、尝鲜",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "camel",
      "image": "assets/remote/food-wuyou-zuiluo.jpg",
      "imageCredit": "我苏网（伍佑醉螺实景）",
      "source": "我苏网《这一口“老滋味”，藏在盐南古镇的烟火里》（2026-12-14）；盐城公开美食资料",
      "imageSourceUrl": "https://m.ourjiangsu.com/news/2026/12/14/1582084675493687296.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/PJAy75OuVC",
          "credit": "公开实景图（伍佑醉螺特写）",
          "sourceUrl": "https://ecywang.com/pic/%E7%9B%90%E5%9F%8E%E9%86%89%E8%9E%BA/"
        }
      ],
      "imageRemote": "https://aka.doubaocdn.com/l/cEtAaIOgIk"
    },
    {
      "id": "longgang-guotie",
      "name": "龙冈锅贴",
      "nameEn": "Longgang Pan-fried Dumplings",
      "city": "盐城市区",
      "intro": "龙冈老集镇的招牌小吃：大铁锅一圈圈煎出，底部焦脆、馅料多汁，刚出锅时最香。",
      "culture": "龙冈老街坊桥口的贾氏锅贴在当地经营多年，是盐城西乡人从小吃到大的街巷味道。",
      "taste": "底脆、馅鲜",
      "suitableFor": "早餐/下午茶、老街觅食",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "sand-fox",
      "image": "assets/remote/food-longgang-guotie.jpg",
      "imageCredit": "搜狐/龙冈贾氏锅贴实拍",
      "source": "搜狐《盐城西乡古镇龙冈老集镇坊桥口贾氏锅贴》；盐城公开美食资料",
      "imageSourceUrl": "https://www.sohu.com/a/778349011_420849",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/2GUjYSQp5V",
          "credit": "公开实景图（龙冈锅贴出锅）",
          "sourceUrl": "http://m.toutiao.com/group/7642482105791808036/"
        }
      ],
      "imageRemote": "https://aka.doubaocdn.com/l/LBaBq0uyjV"
    },
    {
      "id": "shrimp-huntun",
      "name": "虾糠馄饨",
      "nameEn": "Shrimp-bran Wonton",
      "city": "盐城市区",
      "intro": "盐城市井小吃：虾糠熬汤提鲜，馄饨皮薄馅嫩，汤底自带海味，是水街、竹林大饭店里很受欢迎的一碗。",
      "culture": "把海盐产区的虾皮、虾糠入汤，是盐城人把海味放进日常早餐和夜宵的朴素做法。",
      "taste": "汤鲜、皮滑",
      "suitableFor": "早餐、夜宵、暖胃",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "sand-fox",
      "image": "assets/remote/food-shrimp-huntun.jpg",
      "imageCredit": "携程用户实拍（水街八大碗虾糠馄饨）",
      "source": "携程游记《执浓香，游水街》；盐城新闻网副刊《虾糠汤馄饨》",
      "imageSourceUrl": "https://you.ctrip.com/travels/Yancheng493/4144505.html",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/VL8VJZx4Jc",
          "credit": "盐城新闻网（虾糠汤馄饨）",
          "sourceUrl": "http://www.ycnews.cn/"
        }
      ],
      "imageRemote": "https://aka.doubaocdn.com/l/Ud5tlVM8dx"
    },
    {
      "id": "meihuagao",
      "name": "梅花糕",
      "nameEn": "Plum Blossom Cake",
      "city": "盐城市区",
      "intro": "盐城街头常见的甜口小吃：糯米浆倒进梅花形模具，撒上红枣、果仁、小元宵，外脆里糯。",
      "culture": "农民街、竹林大饭店等老街市里常见现做现卖的梅花糕，是很多人记忆里的放学点心。",
      "taste": "外脆、内糯、甜香",
      "suitableFor": "街头小吃、下午茶",
      "tags": [
        "盐城味道",
        "盐城市区"
      ],
      "agentId": "sand-fox",
      "image": "assets/remote/food-meihuagao.jpg",
      "imageCredit": "大众点评用户实拍（盐城梅花糕）",
      "source": "大众点评盐城美食；盐城新闻网“农民街”报道",
      "imageSourceUrl": "http://www.dianping.com/photos/456731952",
      "photos": [
        {
          "url": "https://aka.doubaocdn.com/l/IOENQO7gZU",
          "credit": "公开实景图（梅花糕制作）",
          "sourceUrl": "http://m.toutiao.com/group/7050221264434102791/"
        }
      ],
      "imageRemote": "https://aka.doubaocdn.com/l/UQaVRRyZe2"
    }
  ],
  "stories": [
    {
      "storyId": "mountain",
      "title": "湿地，为什么是候鸟的家",
      "hook": "如果黄海湿地会说话，它会先告诉你：一片滩涂如何成为数百万候鸟的驿站？",
      "theme": "湿地与候鸟",
      "location": "盐城黄海湿地",
      "era": "古今",
      "narrator": "yanYang",
      "narrative": "跟着丹顶鹤从芦苇、滩涂和潮汐认识盐城黄海湿地：它不只是背景，而是候鸟迁徙与城市生活共同依赖的家园。",
      "facts": [
        "盐城黄海湿地是东亚—澳大利西亚候鸟迁徙路线上的重要节点",
        "丹顶鹤、麋鹿与勺嘴鹬让盐城的湿地故事有了可观察的主角"
      ],
      "whyItMatters": "理解湿地的作用，旅行才会从拍照变成尊重环境、看见生命。"
    },
    {
      "storyId": "civilization",
      "title": "盐城为什么因盐而生",
      "hook": "一座城市为什么把“盐”写进名字里？",
      "theme": "海盐与城市",
      "location": "中国海盐博物馆",
      "era": "西汉至今",
      "narrator": "luoTuo",
      "narrative": "勺嘴鹬带你沿着博物馆、串场河和古盐运集散地，读一座城市如何因海盐而聚落、而成城。",
      "facts": [
        "西汉元狩四年设盐渎县，东晋义熙七年因“环城皆盐场”改名盐城",
        "串场河、范公堤与中国海盐博物馆共同讲述海盐生产与盐运"
      ],
      "whyItMatters": "文化遗产不是静止的旧物，而是帮助我们理解地方身份的证据。"
    },
    {
      "storyId": "river",
      "title": "串场河为什么改变盐城",
      "hook": "一条运盐的河道，为什么能塑造一座城市的日常？",
      "theme": "河流与生活",
      "location": "串场河",
      "era": "古今",
      "narrator": "yanYang",
      "narrative": "从河道、码头到餐桌，丹顶鹤带你看见串场河如何把海盐生产变成城市生活。",
      "facts": [
        "串场河连接盐场与运销通道，是盐城海盐文化的重要水系",
        "河道、堤坝与市镇共同塑造了盐城的水乡生活"
      ],
      "whyItMatters": "理解水与城市的关系，才能把“风景”读成一套真实的生活系统。"
    },
    {
      "storyId": "route",
      "title": "一只小勺子，如何连接远方",
      "hook": "一只嘴巴像勺子的鸟，为什么每年要飞越那么远的海岸线？",
      "theme": "迁徙与连接",
      "location": "条子泥湿地",
      "era": "当代观察",
      "narrator": "luoTuo",
      "narrative": "勺嘴鹬从滩涂、潮汐和觅食讲起，把盐城放进更大的候鸟迁徙网络里：这里既是目的地，也是停歇补给的地方。",
      "facts": [
        "勺嘴鹬是长途迁徙候鸟，条子泥湿地是它迁徙途中的重要停歇地",
        "迁徙路线连接多个国家与地区，保护需要跨国协作"
      ],
      "whyItMatters": "旅行不是孤立打卡，而是进入地方与更大世界的关系网络。"
    },
    {
      "storyId": "desert",
      "title": "滩涂不是空白",
      "hook": "看起来只有泥水的滩涂，为什么其实充满生命？",
      "theme": "滩涂与共生",
      "location": "条子泥与黄海湿地",
      "era": "古今",
      "narrator": "shaHu",
      "narrative": "麋鹿带你放慢速度，看潮沟、贝类、候鸟脚印和人的赶海智慧：滩涂不是空白，而是一种需要被读懂的秩序。",
      "facts": [
        "潮汐滩涂拥有丰富的底栖生物，是候鸟的重要食物来源",
        "滩涂与候鸟、渔民生活共同构成盐城沿海的地方秩序"
      ],
      "whyItMatters": "只有先看见脆弱与韧性，才知道怎样更负责任地进入自然。"
    },
    {
      "storyId": "food",
      "title": "盐城到底是什么味道",
      "hook": "盐城的味道，为什么总和水、海、米、面以及人的待客方式连在一起？",
      "theme": "食物与人情",
      "location": "盐城、东台、建湖、阜宁",
      "era": "古今",
      "narrator": "shaHu",
      "narrative": "麋鹿不把美食只讲成“好吃”，而是从食材、做法、场景和待客方式讲一口盐城如何进入人的记忆。",
      "facts": [
        "盐城饮食呈现海盐、水乡与农耕生活的交汇",
        "盐城八大碗、东台鱼汤面、建湖藕粉圆、阜宁大糕是地方文化入口"
      ],
      "whyItMatters": "吃懂地方，才能理解一座城市的日常，而不是只收集菜单。"
    },
    {
      "storyId": "night",
      "title": "太阳落下以后，盐城才刚刚开始",
      "hook": "当黄海的光线退到天边，盐城的另一种生活从哪里开始？",
      "theme": "城市与夜生活",
      "location": "盐城市区夜游",
      "era": "当代",
      "narrator": "shaHu",
      "narrative": "麋鹿带你从日落后的城市视角重新认识盐城：夜景不是灯光清单，而是散步、吃饭、聊天和安全回程的节奏。",
      "facts": [
        "夜游需要关注开放时间、交通和安全边界",
        "城市夜间体验连接了水街、街区、餐饮与地方生活"
      ],
      "whyItMatters": "好的夜游让游客进入城市日常，也让行动建议真正可执行。"
    },
    {
      "storyId": "craft",
      "title": "这些手艺为什么还活着",
      "hook": "一门手艺能够留下来，靠的是过去，还是今天仍然有人需要它？",
      "theme": "非遗与传承",
      "location": "盐城非遗与地方社区",
      "era": "古今",
      "narrator": "luoTuo",
      "narrative": "勺嘴鹬从一件器物、一种纹样或一段唱腔讲起，带你理解手艺背后的人、时间与当代生活。",
      "facts": [
        "盐城拥有淮剧、建湖“十八团”杂技、东台发绣、大丰瓷刻等非遗",
        "非遗的生命力来自技艺、使用场景与传承关系"
      ],
      "whyItMatters": "文化传承不是把手艺封存，而是让它在合适的生活里继续有意义。"
    },
    {
      "storyId": "mountain-ecology",
      "title": "丹顶鹤为什么选择盐城",
      "hook": "在潮汐、芦苇和滩涂之间，丹顶鹤凭什么把这里当作迁徙驿站？",
      "theme": "动物与适应",
      "location": "盐城黄海湿地",
      "era": "当代观察",
      "narrator": "yanYang",
      "narrative": "丹顶鹤从嘴、腿、芦苇荡和潮汐讲起，带你理解它为何停歇盐城，也提醒你观察自然首先要尊重边界。",
      "facts": [
        "丹顶鹤是国家一级保护野生动物，依赖完整湿地生态",
        "观鸟需要保持距离，不投喂、不追赶、不离开栈道"
      ],
      "whyItMatters": "一只鸟不是可随意接近的打卡道具，而是生态系统中的生命。"
    },
    {
      "storyId": "rock-art",
      "title": "海盐文化留下了什么",
      "hook": "为什么盐城的城市记忆，不只写在书里，也写在河道、堤坝和盐场里？",
      "theme": "海盐与记忆",
      "location": "中国海盐博物馆",
      "era": "西汉至今",
      "narrator": "yanYang",
      "narrative": "丹顶鹤带你从盐晶、河道与博物馆展品开始，把海盐文化读成一场跨越时间的相遇，而不是一块可以随意触碰的展板。",
      "facts": [
        "海盐文化是盐城城市形成的重要线索",
        "遗址参观应遵守保护规定，不触摸、不刻画"
      ],
      "whyItMatters": "保护痕迹，才有可能让更多人继续读到这段记忆。"
    },
    {
      "storyId": "xixia-origin",
      "title": "盐城从哪里来",
      "hook": "一座城市的“来处”，为什么不能只用一个标签概括？",
      "theme": "城市与变迁",
      "location": "盐城老城与博物馆",
      "era": "西汉至今",
      "narrator": "luoTuo",
      "narrative": "勺嘴鹬不急着给出单一答案，而是带你从盐场、河道、行政沿革与地方生活，拼出一座城市的来处。",
      "facts": [
        "盐城置县与海盐生产、盐运管理密切相关",
        "城市叙事应区分可靠事实与后人的解释"
      ],
      "whyItMatters": "理解历史的复杂性，才能避免把城市简化成标签。"
    },
    {
      "storyId": "xixia-script",
      "title": "盐城的地名有什么特别",
      "hook": "为什么“盐”这个字，会一直留在城市名字里？",
      "theme": "地名与记忆",
      "location": "中国海盐博物馆",
      "era": "西汉至今",
      "narrator": "luoTuo",
      "narrative": "勺嘴鹬带你观察地名、河道与盐场的关系，理解“看见名字”与“读懂历史”之间还隔着证据和研究。",
      "facts": [
        "盐城地名与海盐生产、盐场管理密切相关",
        "地名解读需要依靠地方志与官方资料，不能凭想象附会"
      ],
      "whyItMatters": "文化尊重从承认未知开始，而不是把地名随意解释。"
    }
  ],
  "routeTemplates": [
    {
      "id": "wetland",
      "no": "01",
      "mark": "鹤",
      "tag": "世遗湿地",
      "title": "与鹤同行",
      "days": "2天1夜",
      "image": "assets/thumbs/scenic-collab/yancheng_crane_wetland.jpg",
      "credit": "图源：新华社发 汤德宏 摄",
      "copy": "丹顶鹤、麋鹿、勺嘴鹬，走条子泥与黄海一号公路。",
      "prompt": "第一次来盐城两天一夜，丹顶鹤、麋鹿、勺嘴鹬三个远郊湿地怎么取舍？以世界自然遗产黄海湿地为主线规划：走条子泥和黄海一号公路，节奏适中；丹顶鹤放飞场次按景区当天公告核对，条子泥提前查潮汐，一天不要赶三个远郊湿地"
    },
    {
      "id": "salt",
      "no": "02",
      "mark": "盐",
      "tag": "海盐寻根",
      "title": "串场河一日",
      "days": "1天",
      "image": "assets/thumbs/scenic-collab/yancheng_salt_museum.jpg",
      "credit": "图源：视觉中国/VCG",
      "copy": "从中国海盐博物馆到盐镇水街，读懂“因盐而生”。",
      "prompt": "以海盐文化为主线，帮我规划盐城一日游：中国海盐博物馆、串场河、盐镇水街夜景，中间安排本地鱼汤面；水街傍晚到夜里逛，串场河慢慢走"
    },
    {
      "id": "red",
      "no": "03",
      "mark": "红",
      "tag": "铁军记忆",
      "title": "红色研学",
      "days": "1天",
      "image": "assets/thumbs/scenic-collab/yancheng_n4a_memorial.jpg",
      "credit": "图源：新华社《时政镜距离》",
      "copy": "走进新四军纪念馆与盐城市博物馆，读一座城的骨气。",
      "prompt": "以铁军红色文化为主线，帮我规划盐城一日游：新四军纪念馆为主，串联盐城市博物馆和重建军部旧址，适合学生研学，节奏适中，留出看展时间"
    },
    {
      "id": "lake",
      "no": "04",
      "mark": "湖",
      "tag": "湖荡慢游",
      "title": "芦花与湖鲜",
      "days": "1天",
      "image": "assets/thumbs/scenic-collab/yancheng_dazonghu.jpg",
      "credit": "图源：图虫摄影师",
      "copy": "大纵湖芦苇迷宫、湖鲜与里下河水乡的慢时光。",
      "prompt": "以盐城西部湖荡湿地为主线，帮我规划盐城一日游：大纵湖坐画舫游芦荡迷宫，东晋水城夜景，安排湖鲜美食，节奏放松，少走路"
    },
    {
      "id": "family",
      "no": "05",
      "mark": "花",
      "tag": "亲子花海",
      "title": "鹿苑童行",
      "days": "1天",
      "image": "assets/thumbs/scenic-collab/yancheng_flower_sea.jpg",
      "credit": "图源：人民图片/人民网",
      "copy": "荷兰花海与中华麋鹿园，给孩子的自然与花田一日。",
      "prompt": "带8岁孩子来盐城亲子一日游：大丰荷兰花海（4月郁金香最盛）和中华麋鹿园，路线轻松、少走路、有自然科普，麋鹿园坐观光车进放养区"
    },
    {
      "id": "city",
      "no": "06",
      "mark": "城",
      "tag": "城市烟火",
      "title": "盐城十二时辰",
      "days": "1天",
      "image": "assets/thumbs/scenic-collab/yancheng_shuijie.jpg",
      "credit": "图源：图行天下/百度百科图片",
      "copy": "博物馆、盐镇水街、本地早餐与八大碗，第一次来就选它。",
      "prompt": "第一次来盐城，只有一天，想逛盐城市区：盐城市博物馆或中国海盐博物馆、盐镇水街、本地早餐和八大碗，晚上看夜景，水街傍晚亮灯后最出片"
    },
    {
      "id": "future",
      "no": "07",
      "mark": "未",
      "tag": "未来与生态",
      "title": "向绿向新",
      "days": "2天1夜",
      "image": "https://aka.doubaocdn.com/l/mNXJAkfl6t",
      "credit": "图源：现代快报（盐城绿色低碳科创园）",
      "copy": "绿色低碳科创园、低空飞行服务中心、光伏智慧工厂，再接黄海湿地保护。",
      "prompt": "第一次来盐城两天一夜，从盐城市区开始，重点是未来与生态：看盐城绿色低碳科创园的数字沙盘和低碳互动、盐城市低空飞行服务中心的无人机场景、通威太阳能盐城基地的光伏智能工厂，再安排条子泥或黄海湿地看生态保护；节奏适中，产业园区参观以开放日或预约为准"
    },
    {
      "id": "cityIndustry",
      "no": "08",
      "mark": "产",
      "tag": "城市与产业",
      "title": "盐城智造",
      "days": "1天",
      "image": "https://aka.doubaocdn.com/l/0goJxrOABW",
      "credit": "图源：亭湖区融媒体中心/新浪财经（盐城环保科技城）",
      "copy": "环保科技城、大数据产业园、数字视听基地，晚上到欧风花街看城市夜经济。",
      "prompt": "第一次来盐城一天，从盐城市区开始，重点看城市与产业：盐城环保科技城的环保产业、盐城大数据产业园的数字经济和城市天际线、长三角（盐城）数字视听产业基地的MR/数字人体验，晚上到欧风花街或新弄里看城市夜经济；节奏适中，园区以预约或开放日为准"
    },
    {
      "id": "scienceFamily",
      "no": "09",
      "mark": "科",
      "tag": "科普研学",
      "title": "科技馆与低空",
      "days": "1天",
      "image": "https://aka.doubaocdn.com/l/kkKKVNqbWU",
      "credit": "图源：江苏社科年鉴/盐城市科技馆",
      "copy": "盐城科技馆的湿地与海洋展厅，加建湖低空飞行服务中心的无人机研学。",
      "prompt": "带8岁孩子来盐城亲子一日游，重点是科技与未来：盐城科技馆的湿地与海洋展厅、建湖低空飞行服务中心的无人机展示和模拟飞行；节奏轻松、少走路，开放与预约以官方公告为准"
    }
  ]
};
