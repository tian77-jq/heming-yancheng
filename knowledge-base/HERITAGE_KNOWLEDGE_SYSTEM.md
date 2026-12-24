# 盐城文旅知识资产系统

五类资产：景区库、美食库、非遗库、历史文化库、IP 故事库。

统一字段：`name`、`description`、`source`、`authority`、`updateTime`、`relatedIP`、`category`、`tags`。

质量规则：官方/专家来源进入 REAL_DATA；来源待核验进入 REVIEW；AI 扩写进入 AI_ENHANCED；纯创意进入 GENERATED。系统不把未核验内容作为事实推荐。
