# CTBC ERP 網頁備份

來源：https://ctbcai.ctbc.edu.tw/ctbcerp/database.html

擷取日期：2026-12-04（Asia/Taipei）。私人儲存庫：https://github.com/Exeterwasabi/ERP

## 已保存

- 入口及主頁 HTML、自訂 CSS、Firebase 設定模板、工具函式、路由和 10 個功能模組，共 16 個站內檔案。
- `vendor/` 保存 HTML 直接引用的第三方 JS、CSS 及 CSS 引用的字型；URL、大小和 SHA256 見 `asset-manifest.json`。原始 HTML 保留 CDN 路徑，未改造成離線網站。
- `tools/export-data.js`：從原站已登入頁面唯讀匯出前端使用的 9 個集合。

## 資料狀態：尚未取得

Firestore 未登入請求回傳 403 PERMISSION_DENIED。不能把網頁檔案當作資料庫完整備份。請於原站已登入的 `database.html` 打開開發者工具 Console，執行 `tools/export-data.js`，取得 `ctbc-erp-data.json` 後交回匯入本儲存庫。腳本只讀資料，不修改原站，不匯出憑證；逐集合分頁讀取，失敗會記錄在 errors。

已知集合：ingredients、meals、recipes、dailyMenu、purchases、sales、waste、leftover、stocktake。

## 範圍及使用限制

- 未取得伺服器原始碼、Firestore 規則／索引、未知集合或子集合、Firebase Authentication 帳號、Storage 檔案。完整後端備份需專案管理者另行匯出。
- 依專案規範，Firebase Web API key 已替換成占位字串；未保存密碼、Cookie 或登入 session。
- 本副本仍為原站程式結構，尚未驗證可獨立部署，未啟用 GitHub Pages。請先配置自己的 Firebase 專案與權限，再執行會寫入資料的原站功能。
- 第三方程式碼保留原有授權註記；未替來源網站另行宣告授權。

本機已備妥、尚待上傳的 vendor 資源分成 vendor-part-1.zip、vendor-part-2.zip、vendor-part-3.zip；全部解壓到儲存庫根目錄即可還原 vendor/ 結構。

## 公開網頁版本
入口 index.html 與 database.html 已改為免登入、唯讀快照版，不連接原站 Firebase；原始入口留在 archive/。data/status.json 明確標記資料尚未匯入。三份 vendor ZIP 已上傳。公開頁面發布後可直接瀏覽，不需要帳號或密碼。原站資料匯出仍待完成；公開資料匯入前須另核對具體內容。
