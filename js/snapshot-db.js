/* Public, read-only snapshot. Never connects to the source Firebase project. */
(() => {
  let collections = {};
  const blocked = () => { throw new Error('公開展示版僅供查閱，不會寫入原站資料。'); };
  function query(name, filters = [], orders = [], count = Infinity) {
    return {
      where: (key, op, value) => query(name, [...filters, [key, op, value]], orders, count),
      orderBy: (key, direction = 'asc') => query(name, filters, [...orders, [key, direction]], count),
      limit: n => query(name, filters, orders, n),
      async get() {
        await window.snapshotReady;
        let rows = (collections[name]?.documents || []).filter(r => filters.every(([k,op,v]) => {
          const x = r.data[k];
          if (op === '==') return x === v;
          if (op === '>=') return x >= v;
          if (op === '<=') return x <= v;
          throw new Error('Unsupported snapshot operator: ' + op);
        }));
        rows = rows.filter(r => orders.every(([k]) => r.data[k] !== undefined));
        rows.sort((a,b) => { for (const [k,d] of orders) { const n = a.data[k] < b.data[k] ? -1 : a.data[k] > b.data[k] ? 1 : 0; if(n) return d === 'desc' ? -n : n; } return a.id.localeCompare(b.id); });
        const docs = rows.slice(0,count).map(r => ({id:r.id, data:()=>structuredClone(r.data)}));
        return {docs, size:docs.length, empty:!docs.length, forEach:fn=>docs.forEach(fn)};
      },
      doc(id) { return {id, async get() { const s=await query(name).get(); const d=s.docs.find(d=>d.id===id); return {exists:!!d,id,data:()=>d?.data()}; },set:blocked,update:blocked,delete:blocked}; },
      add:blocked
    };
  }
  window.db = {collection:name=>query(name),batch:()=>({set:blocked,commit:blocked})};
  window.snapshotReady = fetch('data/status.json?v=20261204-data1', {cache:'no-store'}).then(r=>{if(!r.ok)throw Error('狀態讀取失敗');return r.json();}).then(async status=>{
    if(status.available) {
      const r=await fetch('data/ctbc-erp-data.json?v=20261204-data1', {cache:'no-store'}); if(!r.ok)throw Error('資料讀取失敗');
      const data=await r.json(); if(!data.completeKnownCollections)throw Error('資料匯出不完整');
      collections=data.collections;
      const dates=Object.values(collections).flatMap(c=>c.documents.map(r=>r.data.date).filter(Boolean)).sort();
      window.snapshotDefaultDate=dates.at(-1);
      window.snapshotStatus='公開資料快照｜'+dates[0]+'～'+dates.at(-1)+'｜預設顯示最近資料日｜僅供查閱';
    } else window.snapshotStatus='原站資料尚未匯入｜目前僅展示網頁結構，數字不代表原站營運資料';
  }).catch(e=>{window.snapshotStatus='資料載入失敗：'+e.message;});
  document.addEventListener('DOMContentLoaded',async()=>{
    await window.snapshotReady;
    document.getElementById('snapshot-status').textContent=window.snapshotStatus;
    document.addEventListener('click',e=>{
      const button=e.target.closest('button,a');
      if(button && /新增|儲存|保存|刪除|編輯|記錄銷售|確認盤點/.test(button.textContent)) {
        e.preventDefault();e.stopImmediatePropagation();alert('公開展示版僅供查閱。');
      }
    },true);
  });
})();
