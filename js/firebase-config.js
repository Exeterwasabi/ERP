/**
 * Firebase 設定檔 - ctbc-erp 專案
 * 使用 Firebase Compat SDK（與全站 JS 模組相容）
 */
const firebaseConfig = {
  apiKey:            "REPLACE_WITH_YOUR_FIREBASE_WEB_API_KEY",
  authDomain:        "ctbc-erp.firebaseapp.com",
  projectId:         "ctbc-erp",
  storageBucket:     "ctbc-erp.firebasestorage.app",
  messagingSenderId: "138331634790",
  appId:             "1:138331634790:web:31ccbda6b9e99c964f41a7",
  measurementId:     "G-RT0TE1771P"
};

try {
  firebase.initializeApp(firebaseConfig);
  window.db = firebase.firestore();
  window.auth = firebase.auth();
  console.log('[Firebase] 連線成功');
} catch (e) {
  console.error('[Firebase] 初始化失敗，請檢查 firebase-config.js：', e);
  document.addEventListener('DOMContentLoaded', () => {
    const el = document.getElementById('page-content');
    if (el) {
      el.innerHTML = `
        <div class="d-flex align-items-center justify-content-center" style="height:60vh;">
          <div class="app-card text-center" style="max-width:480px;">
            <div class="mb-3" style="font-size:3rem;">🔧</div>
            <h4 class="mb-3" style="color:var(--accent)">請先設定 Firebase</h4>
            <p class="text-muted small">開啟 <code style="color:var(--accent)">js/firebase-config.js</code><br>填入你的 Firebase 專案設定後重新整理</p>
            <div class="app-alert app-alert-warning text-start mt-3 mb-0">
              <i class="bi bi-info-circle"></i>
              <div>Firebase Console → 專案設定 → 一般 → 複製 firebaseConfig</div>
            </div>
          </div>
        </div>`;
    }
  });
}
