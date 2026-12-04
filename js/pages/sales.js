/* sales.js - 銷售記錄 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.sales = {
  _meals: [],

  render() {
    const today = window.App.utils.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-cash-coin me-2" style="color:var(--accent)"></i>銷售記錄</h1>
        <p class="page-subtitle">記錄每日銷售數量，系統自動計算理論食材耗用</p>
      </div>

      <!-- Input Card -->
      <div class="app-card mb-4">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-pencil-square"></i> 輸入銷售</div>
          <div class="d-flex align-items-center gap-2">
            <label class="form-label mb-0">日期</label>
            <input type="date" id="sales-date" class="form-control form-control-sm" value="${today}" style="width:150px;">
          </div>
        </div>

        <!-- Meal Type Tabs -->
        <div class="app-tabs" id="sales-tabs">
          <button class="app-tab active" data-type="lunch">🌞 午餐</button>
          <button class="app-tab" data-type="dinner">🌙 晚餐</button>
        </div>

        <div id="sales-lunch-form" class="tab-pane-content active">
          <div id="sales-lunch-rows" class="mb-3"></div>
        </div>
        <div id="sales-dinner-form" class="tab-pane-content">
          <div id="sales-dinner-rows" class="mb-3"></div>
        </div>

        <div class="pt-3 d-flex justify-content-between align-items-center" style="border-top:1px solid var(--border-color);">
          <div class="small text-muted">預估營收：<span class="cost-value" id="sales-estimated">NT$0</span></div>
          <button class="btn-accent" id="sales-save-btn">
            <i class="bi bi-floppy"></i> 儲存銷售記錄
          </button>
        </div>
      </div>

      <!-- History -->
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-clock-history"></i> 銷售歷史</div>
          <div class="d-flex gap-2 flex-wrap align-items-center">
            <input type="date" id="sales-hist-start" class="form-control form-control-sm" value="2026-03-01" style="width:140px;">
            <span class="text-muted align-self-center">~</span>
            <input type="date" id="sales-hist-end" class="form-control form-control-sm" value="2026-04-30" style="width:140px;">
            <button class="btn-ghost btn-sm" id="sales-hist-search"><i class="bi bi-search"></i> 查詢</button>
            <button class="btn-ghost btn-sm" id="sales-hist-today" title="只看今日"><i class="bi bi-calendar-day"></i> 今日</button>
          </div>
        </div>
        <div id="sales-history">${window.App.utils.loadingHTML()}</div>
      </div>
    </div>`;
  },

  async init() {
    const u = window.App.utils;
    this._meals = await u.getMeals();

    this.renderMealRows('lunch');
    this.renderMealRows('dinner');

    // Tab switching
    document.querySelectorAll('.app-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.app-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const type = tab.dataset.type;
        document.getElementById('sales-lunch-form').classList.toggle('active', type==='lunch');
        document.getElementById('sales-dinner-form').classList.toggle('active', type==='dinner');
      });
    });

    document.getElementById('sales-save-btn').addEventListener('click', () => this.saveSales());
    document.getElementById('sales-hist-search').addEventListener('click', () => this.loadHistory());
    document.getElementById('sales-hist-today')?.addEventListener('click', () => {
      const today = u.today();
      document.getElementById('sales-hist-start').value = today;
      document.getElementById('sales-hist-end').value   = today;
      this.loadHistory();
    });
    await this.loadHistory();
  },

  renderMealRows(type) {
    const meals = this._meals.filter(m => m.mealType === type || m.mealType === 'both' || m.mealType === 'fruit');
    const container = document.getElementById(`sales-${type}-rows`);
    if (!container) return;

    if (meals.length === 0) {
      container.innerHTML = `<div class="text-muted small text-center py-3">尚無${type==='lunch'?'午餐':'晚餐'}餐點，請先至「餐點管理」設定</div>`;
      return;
    }

    container.innerHTML = meals.map(m => `
      <div class="d-flex align-items-center gap-3 py-2" style="border-bottom:1px solid var(--border-color);">
        <div class="flex-grow-1">
          <div class="fw-600">${m.name}</div>
          <div class="text-muted" style="font-size:.75rem;">售價 ${window.App.utils.formatCurrency(m.price||0)}</div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button class="btn-ghost btn-sm px-2" onclick="window.App.Pages.sales.adjustQty('${m.id}','${type}',-1)">
            <i class="bi bi-dash"></i>
          </button>
          <input type="number" id="sales-qty-${type}-${m.id}" class="form-control form-control-sm text-center" value="0" min="0"
            style="width:70px;" oninput="window.App.Pages.sales.updateEstimated()">
          <button class="btn-ghost btn-sm px-2" onclick="window.App.Pages.sales.adjustQty('${m.id}','${type}',1)">
            <i class="bi bi-plus"></i>
          </button>
          <span class="text-muted small" style="width:70px;" id="sales-sub-${type}-${m.id}">NT$0</span>
        </div>
      </div>`).join('');
  },

  adjustQty(mealId, type, delta) {
    const el = document.getElementById(`sales-qty-${type}-${mealId}`);
    if (!el) return;
    el.value = Math.max(0, (parseInt(el.value)||0) + delta);
    this.updateEstimated();
  },

  updateEstimated() {
    let total = 0;
    ['lunch','dinner'].forEach(type => {
      const meals = this._meals.filter(m => m.mealType===type || m.mealType==='both' || m.mealType==='fruit');
      meals.forEach(m => {
        const qtyEl = document.getElementById(`sales-qty-${type}-${m.id}`);
        const subEl = document.getElementById(`sales-sub-${type}-${m.id}`);
        const qty = parseInt(qtyEl?.value)||0;
        const sub = qty * (m.price||0);
        total += sub;
        if (subEl) subEl.textContent = window.App.utils.formatCurrency(sub);
      });
    });
    document.getElementById('sales-estimated').textContent = window.App.utils.formatCurrency(total);
  },

  async saveSales() {
    const u    = window.App.utils;
    const date = document.getElementById('sales-date').value;
    const btn  = document.getElementById('sales-save-btn');
    if (!date) { u.showToast('請選擇日期', 'danger'); return; }

    const records = [];
    ['lunch','dinner'].forEach(type => {
      const meals = this._meals.filter(m => m.mealType===type || m.mealType==='both' || m.mealType==='fruit');
      meals.forEach(m => {
        const qty = parseInt(document.getElementById(`sales-qty-${type}-${m.id}`)?.value) || 0;
        if (qty > 0) {
          records.push({ date, mealId: m.id, mealName: m.name, quantity: qty, mealType: type,
            price: m.price||0, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        }
      });
    });

    if (records.length === 0) { u.showToast('請輸入至少一筆銷售數量', 'danger'); return; }

    try {
      btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
      const batch = window.db.batch();
      records.forEach(r => batch.set(window.db.collection('sales').doc(), r));
      await batch.commit();
      u.showToast(`已儲存 ${records.length} 筆銷售記錄`);

      // Reset quantities
      ['lunch','dinner'].forEach(type => {
        this._meals.forEach(m => {
          const el = document.getElementById(`sales-qty-${type}-${m.id}`);
          if (el) el.value = 0;
        });
      });
      this.updateEstimated();
      await this.loadHistory();
    } catch(e) {
      u.showToast('儲存失敗：' + e.message, 'danger');
    } finally {
      const b = document.getElementById('sales-save-btn');
      if (b) { b.disabled = false; b.innerHTML = '<i class="bi bi-floppy"></i> 儲存銷售記錄'; }
    }
  },

  async loadHistory() {
    const u  = window.App.utils;
    const el = document.getElementById('sales-history');
    if (!el) return;
    const start = document.getElementById('sales-hist-start')?.value || u.daysAgo(7);
    const end   = document.getElementById('sales-hist-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await u.queryByDate('sales', start, end).get();
      if (snap.empty) { el.innerHTML = u.emptyHTML('bi-receipt-cutoff', `${u.formatDate(start)} ~ ${u.formatDate(end)} 無銷售記錄`); return; }
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a,b) => b.date.localeCompare(a.date));
      let totalRev = 0;
      rows.forEach(r => totalRev += (r.price||0) * (r.quantity||0));
      const typeLabel = { lunch:'午餐', dinner:'晚餐', fruit:'水果' };

      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr><th>日期</th><th>餐點類型</th><th>當日菜品</th><th>類型</th><th>數量</th><th>小計</th><th>操作</th></tr></thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td>${u.formatDate(r.date)}</td>
                  <td><strong>${r.mealName}</strong></td>
                  <td style="color:var(--accent);font-size:.85rem;">${r.dishName||'—'}</td>
                  <td><span class="badge-custom badge-muted">${typeLabel[r.mealType]||r.mealType}</span></td>
                  <td>${r.quantity} 份</td>
                  <td class="cost-value">${u.formatCurrency((r.price||0)*(r.quantity||0))}</td>
                  <td>
                    <button class="btn-icon-sm del" onclick="window.App.Pages.sales.deleteRecord('${r.id}')">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </td>
                </tr>`).join('')}
            </tbody>
            <tfoot><tr>
              <td colspan="5" class="text-muted small">合計營收</td>
              <td class="cost-value">${u.formatCurrency(totalRev)}</td>
              <td></td>
            </tr></tfoot>
          </table>
        </div>`;
    } catch(e) { el.innerHTML = `<div class="app-alert app-alert-danger m-3">${e.message}</div>`; }
  },

  async deleteRecord(id) {
    const ok = await window.App.utils.confirmDelete('確定刪除此銷售記錄？');
    if (!ok) return;
    await window.db.collection('sales').doc(id).delete();
    window.App.utils.showToast('記錄已刪除');
    await this.loadHistory();
  }
};
