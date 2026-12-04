/**
 * utils.js - 通用工具函式庫
 */
window.App = window.App || {};

window.App.utils = {

  /* ── 單位換算（統一轉為 g） ── */
  UNIT_CONVERSIONS: {
    'g':   1,
    '公克': 1,
    'kg':  1000,
    '公斤': 1000,
    '台斤': 600,
    '台兩': 37.5,
    'ml':  1,
    '毫升': 1,
    'L':   1000,
    '公升': 1000,
    '個':   1,
    '顆':   1,
    '粒':   1,
    '包':   1,
    '瓶':   1,
    '罐':   1,
    '箱':   1,
    '條':   1,
    '把':   1,
    '片':   1,
    '盒':   1,
    '袋':   1,
    '串':   1,
    '杯':   1
  },

  toGrams(quantity, unit) {
    const factor = this.UNIT_CONVERSIONS[unit] || 1;
    return parseFloat(quantity) * factor;
  },

  unitOptions() {
    return [
      'g', 'kg', '公克', '公斤', '台斤', '台兩',
      'ml', 'L', '毫升', '公升',
      '個', '顆', '粒', '包', '袋', '瓶', '罐', '盒', '箱', '條', '把', '片', '串', '杯'
    ];
  },

  /* ── 日期 ── */
  today() {
    if (window.snapshotDefaultDate) return window.snapshotDefaultDate;
    const d = new Date();
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
  },

  formatDate(dateStr) {
    if (!dateStr) return '--';
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
  },

  daysAgo(n) {
    const d = new Date(); d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  },

  /** 取得本週 start / end (週一 ~ 週日) */
  thisWeek() {
    const now = new Date();
    const day = now.getDay() || 7;
    const mon = new Date(now); mon.setDate(now.getDate() - day + 1);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    return { start: mon.toISOString().split('T')[0], end: sun.toISOString().split('T')[0] };
  },

  /** 取得本月 start / end */
  thisMonth() {
    const now = new Date();
    const start = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
    const last = new Date(now.getFullYear(), now.getMonth()+1, 0);
    const end = last.toISOString().split('T')[0];
    return { start, end };
  },

  /* ── 貨幣格式 ── */
  formatCurrency(val) {
    if (val === null || val === undefined || isNaN(val)) return 'NT$0';
    return 'NT$' + Math.round(val).toLocaleString('zh-TW');
  },

  formatNum(val, decimals = 1) {
    if (isNaN(val)) return '0';
    return parseFloat(val).toFixed(decimals);
  },

  /* ── Toast 通知 ── */
  showToast(msg, type = 'success') {
    const toast = document.getElementById('app-toast');
    const body  = document.getElementById('toast-body');
    const icon  = document.getElementById('toast-icon');
    if (!toast) return;

    toast.classList.remove('toast-success','toast-danger','toast-info');
    const typeMap = {
      success: { cls: 'toast-success', icon: 'bi-check-circle-fill', color: 'var(--color-success)' },
      danger:  { cls: 'toast-danger',  icon: 'bi-x-circle-fill',     color: 'var(--color-danger)'  },
      info:    { cls: 'toast-info',    icon: 'bi-info-circle-fill',   color: 'var(--color-info)'    },
    };
    const t = typeMap[type] || typeMap.success;
    toast.classList.add(t.cls);
    body.textContent = msg;
    icon.className = `bi ${t.icon} fs-5`;
    icon.style.color = t.color;

    new bootstrap.Toast(toast, { delay: 3000 }).show();
  },

  /* ── 確認刪除 Modal ── */
  confirmDelete(msg) {
    return new Promise(resolve => {
      const modal = new bootstrap.Modal(document.getElementById('confirm-modal'));
      document.getElementById('confirm-modal-body').textContent = msg || '確定要刪除此項目嗎？此操作無法復原。';
      const btn = document.getElementById('confirm-delete-btn');
      const handler = () => { modal.hide(); btn.removeEventListener('click', handler); resolve(true); };
      btn.addEventListener('click', handler);
      document.getElementById('confirm-modal').addEventListener('hidden.bs.modal', () => {
        btn.removeEventListener('click', handler);
        resolve(false);
      }, { once: true });
      modal.show();
    });
  },

  /* ── Firebase 食材最新成本 ── */
  async getIngredientCostPerGram(ingredientId) {
    try {
      const snap = await window.db.collection('purchases')
        .where('ingredientId', '==', ingredientId)
        .orderBy('date', 'desc')
        .limit(5)
        .get();

      if (snap.empty) return 0;

      // 加權平均
      let totalGrams = 0, totalCost = 0;
      snap.forEach(doc => {
        const d = doc.data();
        totalGrams += d.quantityGrams || 0;
        totalCost  += d.totalCost || 0;
      });
      return totalGrams > 0 ? totalCost / totalGrams : 0;
    } catch {
      return 0;
    }
  },

  /* ── 計算配方成本（所有食材加總） ── */
  async calcRecipeCost(recipeItems) {
    let total = 0;
    for (const item of recipeItems) {
      const cpg = await this.getIngredientCostPerGram(item.ingredientId);
      total += cpg * (item.amount || 0);
    }
    return total;
  },

  /* ── 日期範圍內的 Firestore 查詢（用後端排序，避免複合索引） ── */
  queryByDate(collection, startDate, endDate) {
    return window.db.collection(collection)
      .where('date', '>=', startDate)
      .where('date', '<=', endDate);
    // 注：客戶端排序，避免 Firestore 複合索引問題
  },

  /* ── 取得所有食材 (含快取) ── */
  _ingredientCache: null,
  _ingredientCacheTime: 0,

  async getIngredients(force = false) {
    const now = Date.now();
    if (!force && this._ingredientCache && (now - this._ingredientCacheTime) < 30000) {
      return this._ingredientCache;
    }
    const snap = await window.db.collection('ingredients').orderBy('name').get();
    this._ingredientCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    this._ingredientCacheTime = now;
    return this._ingredientCache;
  },

  clearIngredientCache() { this._ingredientCache = null; },

  /* ── 取得所有餐點 (含快取) ── */
  _mealCache: null,
  _mealCacheTime: 0,

  async getMeals(force = false) {
    const now = Date.now();
    if (!force && this._mealCache && (now - this._mealCacheTime) < 30000) {
      return this._mealCache;
    }
    const snap = await window.db.collection('meals').orderBy('name').get();
    this._mealCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    this._mealCacheTime = now;
    return this._mealCache;
  },

  clearMealCache() { this._mealCache = null; },

  /* ── 取得餐點的配方 ── */
  async getRecipe(mealId) {
    const snap = await window.db.collection('recipes').where('mealId', '==', mealId).get();
    if (snap.empty) return [];
    return snap.docs[0].data().items || [];
  },

  /* ── 渲染 Loading ── */
  loadingHTML(msg = '資料載入中...') {
    return `<div class="loading-overlay">
      <div class="text-center">
        <div class="spinner-border" style="color:var(--accent);width:2.5rem;height:2.5rem;" role="status"></div>
        <p class="mt-3 text-muted small">${msg}</p>
      </div>
    </div>`;
  },

  /* ── 空狀態 ── */
  emptyHTML(icon = 'bi-inbox', msg = '尚無資料') {
    return `<div class="empty-state">
      <i class="bi ${icon}"></i>
      <p>${msg}</p>
    </div>`;
  },

  /* ── 渲染食材下拉選單 options ── */
  ingredientOptions(ingredients, selectedId = '') {
    return ingredients.map(ing =>
      `<option value="${ing.id}" ${ing.id === selectedId ? 'selected' : ''}>${ing.name}</option>`
    ).join('');
  },

  /* ── 渲染餐點下拉選單 options ── */
  mealOptions(meals, selectedId = '') {
    return meals.map(m =>
      `<option value="${m.id}" ${m.id === selectedId ? 'selected' : ''}>${m.name}</option>`
    ).join('');
  },

  /* ── 生成唯一 ID ── */
  uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
};
