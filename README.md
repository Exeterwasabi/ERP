# ERP 公開展示版

網站：https://exeterwasabi.github.io/ERP/

無需帳號或密碼。入口使用唯讀快照，不連接原站 Firebase，不提供共用資料寫入。

## 已完成

原站 16 個前端檔案、10 個功能模組已保存。原始入口在 archive/。16 個第三方資源分為 vendor-part-1.zip、vendor-part-2.zip、vendor-part-3.zip，全部解壓至根目錄可還原 vendor/。ZIP 已上傳且 Git blob SHA 與本機相符。來源與 SHA256 見 asset-manifest.json；公開頁仍引用 CDN。

## 資料已匯入

2026-12-04 23:20（Asia/Taipei）匯出，9 個已知集合共333筆，資料日期2026-03-02～2026-04-10。食材18、餐點4、配方集合0、每日菜單24、進貨121、銷售91、廚餘47、剩食27、盤點1。菜單內另含配方。errors空、無重複ID或失效食材／餐點關聯。原始資料未改寫，檢查結果見 data/validation.json。公開頁預設顯示最近資料日2026-04-10，唯讀且不需登入。這是匯出當時的快照，不與原站即時同步；未知集合、子集合、規則、索引、帳號及Storage不在備份範圍。

## 驗證

2026-12-04 Asia/Taipei：公開網址 HTTP 200；瀏覽器首頁、每日菜單切換均無登入提示。快照篩選、排序、限制筆數、單筆讀取和禁止寫入測試通過。

來源：https://ctbcai.ctbc.edu.tw/ctbcerp/database.html 。Firebase Web API key 已遮罩；未保存密碼、Cookie 或 session；原站權限未修改。第三方資源保留原授權註記。

