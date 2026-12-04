/* stocktake.js - 盤點作業 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.stocktake = {
  _ings: [],
  _theoretical: {},

  render() {
    const today = window.App.utils.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-clipboard-check me-2" style="color:var(--accent)"></i>盤點作業</h1>
        <p class="page-subtitle">輸入實際庫存，系統自動與理論耗用比較，找出差異</p>
      </div>

      <!-- Controls -->
      <div class="app-card mb-4">
        <div class="row g-3 align-items-end">
          <div class="col-md-4">
            <label class="form-label">盤點日期</label>
            <input type="date" id="st-date" class="form-control" value="${today}">
          </div>
          <div class="col-md-4">
            <label class="form-label">盤點說明（選填）</label>
            <input type="text" id="st-note" class="form-control" placeholder="例：月底盤點">
          </div>
          <div class="col-md-4">
            <button class="btn-accent w-100" id="st-load-btn">
              <i class="bi bi-clipboard-check"></i> 載入盤點表
            </button>
          </div>
        </div>
      </div>

      <!-- Stocktake Form -->
      <div id="st-form-area" class="mb-4" style="display:none;">
        <div class="app-alert app-alert-warning mb-3">
          <i class="bi bi-info-circle"></i>
          <div>請輸入每種食材目前的實際庫存（公克），系統會自動計算差異。差異 = 實際耗用 − 理論耗用</div>
        </div>
        <div class="app-card">
          <div class="app-card-header">
            <div class="app-card-title"><i class="bi bi-table"></i> 盤點輸入表</div>
            <div class="text-muted small">理論庫存 = 累計進貨 − 理論耗用</div>
          </div>
          <div id="st-table-body"></div>
          <div class="mt-3 pt-3 text-end" style="border-top:1px solid var(--border-color);">
            <button class="btn-accent" id="st-save-btn">
              <i class="bi bi-floppy"></i> 儲存盤點記錄
            </button>
          </div>
        </div>
      </div>

      <!-- History -->
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-clock-history"></i> 盤點歷史</div>
          <div class="d-flex gap-2">
            <input type="date" id="st-hist-start" class="form-control form-control-sm" value="${window.App.utils.daysAgo(30)}" style="width:130px;">
            <span class="text-muted align-self-center">~</span>
            <input type="date" id="st-hist-end" class="form-control form-control-sm" value="${today}" style="width:130px;">
            <button class="btn-ghost btn-sm" id="st-hist-search"><i class="bi bi-search"></i> 查詢</button>
          </div>
        </div>
        <div id="st-history">${window.App.utils.loadingHTML()}</div>
      </div>
    </div>`;
  },

  async init() {
    document.getElementById('st-load-btn').addEventListener('click', () => this.loadStocktakeForm());
    document.getElementById('st-hist-search').addEventListener('click', () => this.loadHistory());
    await this.loadHistory();
  },

  async loadStocktakeForm() {
    const u    = window.App.utils;
    const btn  = document.getElementById('st-load-btn');
    btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> 計算中...';

    try {
      this._ings = await u.getIngredients(true);
      if (this._ings.length === 0) {
        u.showToast('請先新增食材', 'danger');
        return;
      }

      // 改讀 dailyMenu recipes 代替舊 recipes collection
      const [purchSnap, wasteSnap, salesSnap, menuSnap] = await Promise.all([
        window.db.collection('purchases').get(),
        window.db.collection('waste').get(),
        window.db.collection('sales').get(),
        window.db.collection('dailyMenu').get(),
      ]);

      const purchased = {}, costMap = {};
      purchSnap.docs.sort((a,b) => (a.data().date||'') > (b.data().date||'') ? -1 : 1);
      purchSnap.forEach(doc => {
        const d = doc.data();
        purchased[d.ingredientId] = (purchased[d.ingredientId]||0) + (d.quantityGrams||0);
        if (!costMap[d.ingredientId]) costMap[d.ingredientId] = d.costPerGram||0;
      });

      // 建立 dailyMenu recipe map
      const menuMap = {};
      menuSnap.forEach(doc => {
        const d = doc.data();
        menuMap[d.date] = { lunchAR: d.lunchARecipe||[], lunchBR: d.lunchBRecipe||[], dinnerR: d.dinnerRecipe||[] };
      });

      // 建立 銷售 map
      const salesByDate = {};
      salesSnap.forEach(doc => {
        const d = doc.data();
        if (!salesByDate[d.date]) salesByDate[d.date] = { lunchA:0, lunchB:0, dinner:0 };
        const nm = (d.mealName||'').toLowerCase();
        if (nm.includes('a餐') || nm.includes('主食一')) salesByDate[d.date].lunchA += d.quantity||0;
        else if (nm.includes('b餐') || nm.includes('主食二')) salesByDate[d.date].lunchB += d.quantity||0;
        else if (d.mealType === 'dinner') salesByDate[d.date].dinner += d.quantity||0;
      });

      // 計算理論耗用
      const usedTheor = {};
      const addU = (recipe, qty) => recipe.forEach(item => {
        if (item.ingredientId) usedTheor[item.ingredientId] = (usedTheor[item.ingredientId]||0) + (item.amount||0)*qty;
      });
      Object.entries(salesByDate).forEach(([date, q]) => {
        const m = menuMap[date]; if (!m) return;
        addU(m.lunchAR, q.lunchA); addU(m.lunchBR, q.lunchB); addU(m.dinnerR, q.dinner);
      });

      const usedWaste = {};
      wasteSnap.forEach(doc => {
        const d = doc.data();
        usedWaste[d.ingredientId] = (usedWaste[d.ingredientId]||0) + (d.weight||0);
      });

      this._theoretical = {};
      this._ings.forEach(ing => {
        const totalIn = purchased[ing.id]||0;
        const theor   = usedTheor[ing.id]||0;
        const waste   = usedWaste[ing.id]||0;
        this._theoretical[ing.id] = { totalIn, theor, waste, stock: Math.max(0,totalIn-theor-waste), cpg: costMap[ing.id]||0 };
      });

      // Render form
      const tbody = document.getElementById('st-table-body');
      tbody.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr>
              <th>食材</th><th>理論庫存</th><th>實際數量</th><th>差異量</th><th>差異成本</th>
            </tr></thead>
            <tbody id="st-rows">
              ${this._ings.map(ing => {
                const t = this._theoretical[ing.id];
                return `<tr id="st-row-${ing.id}">
                  <td><strong>${ing.name}</strong></td>
                  <td class="text-muted">${(t.stock).toFixed(0)}</td>
                  <td>
                    <input type="number" id="st-actual-${ing.id}" class="form-control form-control-sm" placeholder="輸入實際庫存" min="0"
                      oninput="window.App.Pages.stocktake.calcRowDiff('${ing.id}')">
                  </td>
                  <td id="st-diff-${ing.id}" class="text-muted">--</td>
                  <td id="st-diff-cost-${ing.id}" class="text-muted">--</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;

      document.getElementById('st-form-area').style.display = '';
      document.getElementById('st-save-btn').addEventListener('click', () => this.saveStocktake());
    } catch(e) {
      u.showToast('載入失敗：' + e.message, 'danger');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i class="bi bi-clipboard-check"></i> 載入盤點表';
    }
  },

  calcRowDiff(ingId) {
    const t      = this._theoretical[ingId];
    const actual = parseFloat(document.getElementById(`st-actual-${ingId}`)?.value);
    const diffEl = document.getElementById(`st-diff-${ingId}`);
    const costEl = document.getElementById(`st-diff-cost-${ingId}`);
    if (isNaN(actual) || !t) {
      diffEl.textContent = '--'; costEl.textContent = '--'; return;
    }
    // actual耗用 = totalIn+進貨初期 - actual；差異 = 實際耗用 - 理論耗用(theor+waste)
    const actualUsed = t.totalIn - actual;
    const theorUsed  = t.theor + t.waste;
    const diff       = actualUsed - theorUsed;
    const diffCost   = diff * (t.cpg||0);
    diffEl.innerHTML = `<span style="color:${diff>10?'var(--color-danger)':diff<-10?'var(--color-info)':'var(--color-success)'};font-weight:700;">${diff>0?'+':''}${diff.toFixed(1)}</span>`;
    costEl.innerHTML = `<span style="color:${Math.abs(diffCost)>10?'var(--color-danger)':'var(--text-muted)'};">${window.App.utils.formatCurrency(Math.abs(diffCost))}</span>`;
  },

  async saveStocktake() {
    const u    = window.App.utils;
    const date = document.getElementById('st-date').value;
    const note = document.getElementById('st-note').value;
    const btn  = document.getElementById('st-save-btn');
    if (!date) { u.showToast('請選擇日期', 'danger'); return; }

    const records = [];
    this._ings.forEach(ing => {
      const actualVal = document.getElementById(`st-actual-${ing.id}`)?.value;
      if (actualVal === '' || actualVal === null || actualVal === undefined) return;
      const actual    = parseFloat(actualVal);
      const t         = this._theoretical[ing.id];
      const actualUsed = t.totalIn - actual;
      const theorUsed  = t.theor + t.waste;
      const diff       = actualUsed - theorUsed;
      records.push({
        date, note, ingredientId: ing.id, ingredientName: ing.name,
        theorStock: t.stock, actualStock: actual,
        theorUsed, actualUsed, diff, diffCost: diff * (t.cpg||0),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });

    if (records.length === 0) { u.showToast('請至少輸入一筆實際庫存', 'danger'); return; }
    try {
      btn.disabled = true;
      const batch = window.db.batch();
      records.forEach(r => batch.set(window.db.collection('stocktake').doc(), r));
      await batch.commit();
      u.showToast(`已儲存 ${records.length} 筆盤點記錄`);
      document.getElementById('st-form-area').style.display = 'none';
      await this.loadHistory();
    } catch(e) {
      u.showToast('儲存失敗：' + e.message, 'danger');
    } finally { btn.disabled = false; }
  },

  async loadHistory() {
    const u  = window.App.utils;
    const el = document.getElementById('st-history');
    if (!el) return;
    const s = document.getElementById('st-hist-start')?.value || u.today();
    const e = document.getElementById('st-hist-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await u.queryByDate('stocktake', s, e).get();
      if (snap.empty) { el.innerHTML = u.emptyHTML('bi-clipboard', '此區間無盤點記錄'); return; }
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr><th>日期</th><th>食材</th><th>理論庫存</th><th>實際庫存</th><th>差異量</th><th>差異成本</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr>
                <td>${u.formatDate(r.date)}</td>
                <td><strong>${r.ingredientName}</strong></td>
                <td class="text-muted">${(r.theorStock||0).toFixed(0)}</td>
                <td>${(r.actualStock||0).toFixed(0)}</td>
                <td>
                  <span style="color:${(r.diff||0)>10?'var(--color-danger)':(r.diff||0)<-10?'var(--color-info)':'var(--color-success)'};font-weight:700;">
                    ${(r.diff||0)>0?'+':''}${(r.diff||0).toFixed(1)}
                  </span>
                </td>
                <td class="${Math.abs(r.diffCost||0)>10?'waste-cost-value':'text-muted'}">${u.formatCurrency(Math.abs(r.diffCost||0))}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch(e) { el.innerHTML = `<div class="app-alert app-alert-danger m-3">${e.message}</div>`; }
  }
};
