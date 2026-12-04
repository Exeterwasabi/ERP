/* 在原站已登入的 database.html 開發者工具 Console 執行。
 * 僅從伺服器讀取 9 個前端使用的集合，下載 JSON；不修改資料或讀取憑證。
 * 不代表管理員備份：未涵蓋未知集合、子集合、安全規則、索引、Authentication 或 Storage。
 */
(async () => {
  if (location.origin !== 'https://ctbcai.ctbc.edu.tw' || !window.db || !window.auth?.currentUser) {
    throw new Error('請在原站 database.html 登入後執行。');
  }
  const names = ['ingredients','meals','recipes','dailyMenu','purchases','sales','waste','leftover','stocktake'];
  function encode(v) {
    if (v === null || typeof v !== 'object') return v;
    if (v instanceof firebase.firestore.Timestamp) return {__type:'Timestamp',seconds:v.seconds,nanoseconds:v.nanoseconds};
    if (v instanceof firebase.firestore.GeoPoint) return {__type:'GeoPoint',latitude:v.latitude,longitude:v.longitude};
    if (v instanceof firebase.firestore.DocumentReference) return {__type:'DocumentReference',path:v.path};
    if (v instanceof firebase.firestore.Blob) return {__type:'Bytes',base64:v.toBase64()};
    if (Array.isArray(v)) return v.map(encode);
    return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,encode(x)]));
  }
  const result = {formatVersion:1,source:location.origin+location.pathname,startedAt:new Date().toISOString(),collections:{},errors:{}};
  for (const name of names) {
    try {
      const docs=[];
      let cursor=null;
      while (true) {
        let query=window.db.collection(name).orderBy(firebase.firestore.FieldPath.documentId()).limit(500);
        if(cursor)query=query.startAfter(cursor);
        const page=await query.get({source:'server'});
        docs.push(...page.docs.map(d=>({id:d.id,path:d.ref.path,data:encode(d.data())})));
        if(page.size<500)break;
        cursor=page.docs[page.docs.length-1];
      }
      result.collections[name]={count:docs.length,documents:docs};
      console.log(name,docs.length);
    } catch(e) {result.errors[name]={code:e.code||'unknown',message:e.message};}
  }
  result.completedAt=new Date().toISOString();
  result.completeKnownCollections=Object.keys(result.errors).length===0;
  const blob=new Blob([JSON.stringify(result,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='ctbc-erp-data.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  console.log('匯出完成，請將 ctbc-erp-data.json 交給 Codex。', {complete:result.completeKnownCollections,errors:result.errors});
})();
