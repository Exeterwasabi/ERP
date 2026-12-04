# ERP 公開展示版

網站：https://exeterwasabi.github.io/ERP/

無需帳號或密碼。入口使用唯讀快照，不連接原站 Firebase，不提供共用資料寫入。

## 已完成

原站 16 個前端檔案、10 個功能模組已保存。原始入口在 archive/。16 個第三方資源分為 vendor-part-1.zip、vendor-part-2.zip、vendor-part-3.zip，全部解壓至根目錄可還原 vendor/。ZIP 已上傳且 Git blob SHA 與本機相符。來源與 SHA256 見 asset-manifest.json；公開頁仍引用 CDN。

## 資料尚未匯入

data/status.json 為 available=false；畫面零值及空表不代表原站實際資料。原站未登入 API 回傳 403。tools/export-data.js 可於原站登入頁面 Console 唯讀匯出 ingredients、meals、recipes、dailyMenu、purchases、sales、waste、leftover、stocktake。取得 JSON 後需核對錯誤、筆數與公開內容再匯入。未知集合、子集合、規則、索引、帳號及 Storage 未備份。

## 驗證

2026-12-04 Asia/Taipei：公開網址 HTTP 200；瀏覽器首頁、每日菜單切換均無登入提示。快照篩選、排序、限制筆數、單筆讀取和禁止寫入測試通過。

來源：https://ctbcai.ctbc.edu.tw/ctbcerp/database.html 。Firebase Web API key 已遮罩；未保存密碼、Cookie 或 session；原站權限未修改。第三方資源保留原授權註記。
