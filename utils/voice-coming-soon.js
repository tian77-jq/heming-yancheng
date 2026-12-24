const COPY={
  yanYang:{title:'丹顶鹤的声音还在准备中',body:'声音还在准备中，先让我用文字陪你看看丹顶鹤湿地。'},
  luoTuo:{title:'勺嘴鹬的声音还在准备中',body:'声音还在准备中，先让我用文字带你翻开盐城的历史。'},
  shaHu:{title:'麋鹿的声音还在准备中',body:'声音还在准备中，先让我用文字带你逛盐城。'}
}
function copy(character){return COPY[character]||COPY.shaHu}
module.exports={copy}
