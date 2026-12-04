/* inventory.js - 庫存管理（從 dailyMenu 計算理論耗用） */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.inventory = {
  render() {
    return `
    <div class="fade-in-up">
      <div class="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <h1 class="page-title"><i class="bi bi-archive me-2" style="color:var(--accent)"></i>庫存管理</h1>
          <p class="page-subtitle">系統自動計算：累計進貨 − 理論耗用（菜單配方×銷售量）− 廚餘 ＝ 庫存量</p>
        </div>
        <button class="btn-accent" id="inv-refresh-btn">
          <i class="bi bi-arrow-clockwise"></i> 重新計算
        </button>
      </div>

      <div class="row g-3 mb-4" id="inv-summary-row">
        <div class="col-6 col-md-3">
          <div class="kpi-card info fade-in-up">
            <div class="kpi-icon"><i class="bi bi-boxes"></i></div>
            <div class="kpi-label">食材種類</div>
            <div class="kpi-value" id="inv-total-types">--</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="kpi-card success fade-in-up">
            <div class="kpi-icon"><i class="bi bi-check-circle"></i></div>
            <div class="kpi-label">庫存充足</div>
            <div class="kpi-value" id="inv-ok-count">--</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="kpi-card danger fade-in-up">
            <div class="kpi-icon"><i class="bi bi-exclamation-triangle"></i></div>
            <div class="kpi-label">庫存不足</div>
            <div class="kpi-value" id="inv-low-count">--</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="kpi-card accent fade-in-up">
            <div class="kpi-icon"><i class="bi bi-currency-dollar"></i></div>
            <div class="kpi-label">庫存總值</div>
            <div class="kpi-value" id="inv-total-value">--</div>
          </div>
        </div>
      </div>

      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-table"></i> 庫存明細</div>
          <div class="d-flex gap-2">
            <button class="btn-ghost btn-sm active" id="inv-filter-all" onclick="window.App.Pages.inventory.setFilter('all',this)">全部</button>
            <button class="btn-ghost btn-sm" id="inv-filter-low" onclick="window.App.Pages.inventory.setFilter('low',this)">不足</button>
            <button class="btn-ghost btn-sm" id="inv-filter-ok"  onclick="window.App.Pages.inventory.setFilter('ok',this)">充足</button>
          </div>
        </div>
        <div id="inv-table">${window.App.utils.loadingHTML('計算庫存中...')}</div>
      </div>
    </div>`;
  },

  _data: [],
  _filter: 'all',

  async init() {
    document.getElementById('inv-refresh-btn').addEventListener('click', () => this.calcInventory());
    await this.calcInventory();
  },

  setFilter(f, btn) {
    this._filter = f;
    document.querySelectorAll('#inv-filter-all,#inv-filter-low,#inv-filter-ok').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this.renderTable();
  },

  /* ─── 核心計算邏輯 ─── */
  async calcInventory() {
    const u   = window.App.utils;
    const btn = document.getElementById('inv-refresh-btn');
    if (btn) btn.disabled = true;
    const el = document.getElementById('inv-table');
    if (el) el.innerHTML = u.loadingHTML('計算庫存中...');

    try {
      // 1. 取得所有食材、進貨、廚餘、銷售、每日菜單
      const [ings, purchSnap, wasteSnap, salesSnap, menuSnap] = await Promise.all([
        u.getIngredients(true),
        window.db.collection('purchases').get(),
        window.db.collection('waste').get(),
        window.db.collection('sales').get(),
        window.db.collection('dailyMenu').get(),
      ]);

      // 2. 累計進貨（g）
      const purchased = {}, costMap = {};
      purchSnap.docs.sort((a,b) => (a.data().date||'') > (b.data().date||'') ? -1 : 1);
      purchSnap.forEach(doc => {
        const d = doc.data();
        purchased[d.ingredientId] = (purchased[d.ingredientId] || 0) + (d.quantityGrams || 0);
        if (!costMap[d.ingredientId]) costMap[d.ingredientId] = d.costPerGram || 0;
      });

      // 3. 建立 dailyMenu recipe map：date → { lunchARecipe, lunchBRecipe, dinnerRecipe }
      const menuMap = {};
      menuSnap.forEach(doc => {
        const d = doc.data();
        menuMap[d.date] = {
          lunchARecipe: d.lunchARecipe || [],
          lunchBRecipe: d.lunchBRecipe || [],
          dinnerRecipe: d.dinnerRecipe || [],
        };
      });

      // 4. 建立 sales map：date → { lunchAQty, lunchBQty, dinnerQty }
      //   mealName 判斷欄位：A餐（主食一）, B餐（主食二）, 晚餐主菜
      const salesByDate = {};
      salesSnap.forEach(doc => {
        const d = doc.data();
        if (!salesByDate[d.date]) salesByDate[d.date] = { lunchA: 0, lunchB: 0, dinner: 0 };
        const nm = (d.mealName||'').toLowerCase();
        const ty = (d.mealType||'');
        if (nm.includes('a餐') || nm.includes('主食一')) salesByDate[d.date].lunchA += d.quantity||0;
        else if (nm.includes('b餐') || nm.includes('主食二')) salesByDate[d.date].lunchB += d.quantity||0;
        else if (ty === 'dinner') salesByDate[d.date].dinner += d.quantity||0;
      });

      // 5. 計算理論耗用（菜單配方 × 銷售量）
      const usedTheoretical = {};
      const addUsage = (recipe, qty) => {
        recipe.forEach(item => {
          if (!item.ingredientId) return;
          usedTheoretical[item.ingredientId] = (usedTheoretical[item.ingredientId] || 0) + (item.amount || 0) * qty;
        });
      };

      Object.entries(salesByDate).forEach(([date, salesQty]) => {
        const menu = menuMap[date];
        if (!menu) return;
        addUsage(menu.lunchARecipe, salesQty.lunchA);
        addUsage(menu.lunchBRecipe, salesQty.lunchB);
        addUsage(menu.dinnerRecipe, salesQty.dinner);
      });

      // 6. 廚餘
      const usedWaste = {};
      wasteSnap.forEach(doc => {
        const d = doc.data();
        usedWaste[d.ingredientId] = (usedWaste[d.ingredientId] || 0) + (d.weight || 0);
      });

      // 7. 組合（使用 seed 配方作為回退，若 dailyMenu 無 recipe）
      // 取得舊 recipes 作為備用
      let fallbackRecipes = {};
      try {
        const recipeSnap = await window.db.collection('recipes').get();
        recipeSnap.forEach(doc => { fallbackRecipes[doc.data().mealId] = doc.data().items || []; });
      } catch(e) { /* ignore */ }

      this._data = ings.map(ing => {
        const totalIn = purchased[ing.id] || 0;
        const theor   = usedTheoretical[ing.id] || 0;
        const waste   = usedWaste[ing.id] || 0;
        const stock   = Math.max(0, totalIn - theor - waste);
        const cpg     = costMap[ing.id] || 0;
        const value   = stock * cpg;
        const minStock = ing.minStock || 0;
        const isLow   = minStock > 0 && stock < minStock;
        return { ...ing, totalIn, theor, waste, stock, cpg, value, isLow };
      });

      // 8. Summary
      const lowCount = this._data.filter(d => d.isLow).length;
      const okCount  = this._data.length - lowCount;
      const totalVal = this._data.reduce((s,d) => s+d.value, 0);
      document.getElementById('inv-total-types').textContent = this._data.length;
      document.getElementById('inv-ok-count').textContent   = okCount;
      document.getElementById('inv-low-count').textContent  = lowCount;
      document.getElementById('inv-total-value').textContent = u.formatCurrency(totalVal);

      this.renderTable();
    } catch(e) {
      if (el) el.innerHTML = `<div class="app-alert app-alert-danger m-3"><i class="bi bi-exclamation-triangle me-2"></i>${e.message}</div>`;
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  renderTable() {
    const u  = window.App.utils;
    const el = document.getElementById('inv-table');
    if (!el) return;
    const data = this._filter === 'low' ? this._data.filter(d => d.isLow)
               : this._filter === 'ok'  ? this._data.filter(d => !d.isLow)
               : this._data;
    if (data.length === 0) { el.innerHTML = u.emptyHTML('bi-archive', '無符合條件的食材'); return; }

    el.innerHTML = `
      <div class="app-table-wrapper">
        <table class="app-table">
          <thead><tr>
            <th>食材</th><th>累計進貨</th><th>理論耗用</th><th>廚餘/耗損</th><th>庫存量</th><th>警戒值</th><th>狀態</th><th>庫存總價</th>
          </tr></thead>
          <tbody>
            ${data.map(d => `
              <tr>
                <td><strong>${d.name}</strong></td>
                <td class="text-muted">${d.totalIn.toFixed(0)}</td>
                <td class="text-muted">${d.theor.toFixed(0)}</td>
                <td class="text-muted">${d.waste.toFixed(0)}</td>
                <td><strong>${d.stock.toFixed(0)}</strong></td>
                <td>${d.minStock ? d.minStock : '--'}</td>
                <td>
                  ${d.isLow
                    ? '<span class="badge-custom badge-danger"><i class="bi bi-exclamation-triangle me-1"></i>庫存不足</span>'
                    : '<span class="badge-custom badge-success"><i class="bi bi-check me-1"></i>充足</span>'}
                </td>
                <td class="cost-value">${u.formatCurrency(d.value)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }
};
