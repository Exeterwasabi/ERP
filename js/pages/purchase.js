/* purchase.js - 採購進貨 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.purchase = {
  _rows: [],

  render() {
    const today = window.App.utils.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-cart3 me-2" style="color:var(--accent)"></i>採購進貨</h1>
        <p class="page-subtitle">記錄每日進貨，系統自動換算每公克成本</p>
      </div>

      <!-- Input Card -->
      <div class="app-card mb-4">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-pencil-square"></i> 今日進貨輸入</div>
          <div class="d-flex align-items-center gap-2">
            <label class="form-label mb-0 me-1">日期</label>
            <input type="date" id="pur-date" class="form-control form-control-sm" value="${today}" style="width:150px;">
          </div>
        </div>

        <!-- Entry Rows -->
        <div class="entry-rows" id="pur-rows"></div>
        <button class="btn-ghost w-100 mt-2" id="pur-add-row">
          <i class="bi bi-plus-lg"></i> 新增一筆食材
        </button>
        <div class="mt-3 pt-3 d-flex justify-content-between align-items-center" style="border-top:1px solid var(--border-color);">
          <div class="small text-muted">本次合計：<span class="cost-value" id="pur-total">NT$0</span></div>
          <button class="btn-accent" id="pur-save-btn">
            <i class="bi bi-floppy"></i> 儲存進貨記錄
          </button>
        </div>
      </div>

      <!-- History -->
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-clock-history"></i> 進貨歷史</div>
          <div class="d-flex gap-2 flex-wrap align-items-center">
            <input type="date" id="pur-hist-start" class="form-control form-control-sm" value="2026-03-01" style="width:140px;">
            <span class="text-muted align-self-center">~</span>
            <input type="date" id="pur-hist-end" class="form-control form-control-sm" value="2026-04-30" style="width:140px;">
            <button class="btn-ghost btn-sm" id="pur-hist-search"><i class="bi bi-search"></i> 查詢</button>
            <button class="btn-ghost btn-sm" id="pur-hist-today" title="只看今日"><i class="bi bi-calendar-day"></i> 今日</button>
          </div>
        </div>
        <div id="pur-history">${window.App.utils.loadingHTML('載入歷史記錄...')}</div>
      </div>
    </div>`;
  },

  async init() {
    const u = window.App.utils;
    this._rows = [];
    const ings = await u.getIngredients();

    // Init with one empty row
    this.addRow(ings);

    document.getElementById('pur-add-row').addEventListener('click', () => this.addRow(ings));
    document.getElementById('pur-save-btn').addEventListener('click', () => this.saveAll(ings));
    document.getElementById('pur-hist-search').addEventListener('click', () => this.loadHistory());
    document.getElementById('pur-hist-today')?.addEventListener('click', () => {
      const today = u.today();
      document.getElementById('pur-hist-start').value = today;
      document.getElementById('pur-hist-end').value   = today;
      this.loadHistory();
    });
    await this.loadHistory();
  },

  _rowId: 0,
  addRow(ings) {
    const id = ++this._rowId;
    this._rows.push({ id, ingredientId: ings[0]?.id||'', ingredientName: ings[0]?.name||'', quantity:0, unit:'kg', totalCost:0 });

    const container = document.getElementById('pur-rows');
    const div = document.createElement('div');
    div.className = 'entry-row';
    div.id = `pur-row-${id}`;
    div.innerHTML = `
      <div class="row g-2 align-items-center">
        <div class="col-1 d-none d-md-block">
          <div class="entry-row-number" style="margin:auto;">${this._rows.length}</div>
        </div>
        <div class="col-12 col-md-3">
          <select class="form-select form-select-sm" id="pur-ing-${id}">
            ${window.App.utils.ingredientOptions(ings)}
          </select>
        </div>
        <div class="col-5 col-md-2">
          <input type="number" class="form-control form-control-sm" id="pur-qty-${id}" placeholder="數量" min="0" step="0.01">
        </div>
        <div class="col-5 col-md-2">
          <select class="form-select form-select-sm" id="pur-unit-${id}">
            ${window.App.utils.unitOptions().map(u => `<option value="${u}" ${u==='kg'?'selected':''}>${u}</option>`).join('')}
          </select>
        </div>
        <div class="col-10 col-md-2">
          <div class="input-group input-group-sm">
            <span class="input-group-text">NT$</span>
            <input type="number" class="form-control" id="pur-cost-${id}" placeholder="金額" min="0">
          </div>
        </div>
        <div class="col-2 col-md-1">
          <div class="text-muted" id="pur-cpg-${id}" style="font-size:.7rem;">--/g</div>
        </div>
        <div class="col-12 col-md-1 text-end">
          <button class="entry-row-remove" onclick="window.App.Pages.purchase.removeRow(${id})" title="移除">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>`;
    container.appendChild(div);

    // Bind events
    const calcCpg = () => {
      const qty = parseFloat(document.getElementById(`pur-qty-${id}`)?.value) || 0;
      const unit = document.getElementById(`pur-unit-${id}`)?.value || 'kg';
      const cost = parseFloat(document.getElementById(`pur-cost-${id}`)?.value) || 0;
      const grams = window.App.utils.toGrams(qty, unit);
      const cpg = grams > 0 ? cost / grams : 0;
      const cpgEl = document.getElementById(`pur-cpg-${id}`);
      if (cpgEl) cpgEl.textContent = grams > 0 ? `${cpg.toFixed(3)}/g` : '--/g';

      // Update row data
      const row = this._rows.find(r => r.id === id);
      if (row) {
        const ingEl = document.getElementById(`pur-ing-${id}`);
        row.ingredientId   = ingEl?.value || '';
        row.ingredientName = ingEl?.options[ingEl.selectedIndex]?.text || '';
        row.quantity       = qty;
        row.unit           = unit;
        row.totalCost      = cost;
        row.quantityGrams  = grams;
        row.costPerGram    = cpg;
      }
      this.updateTotal();
    };

    [`pur-qty-${id}`,`pur-cost-${id}`,`pur-unit-${id}`,`pur-ing-${id}`].forEach(eid => {
      const el = document.getElementById(eid);
      if (el) el.addEventListener('change', calcCpg);
      if (el) el.addEventListener('input', calcCpg);
    });
  },

  removeRow(id) {
    const idx = this._rows.findIndex(r => r.id === id);
    if (idx > -1) this._rows.splice(idx, 1);
    const el = document.getElementById(`pur-row-${id}`);
    if (el) el.remove();
    this.updateTotal();
  },

  updateTotal() {
    const total = this._rows.reduce((s,r) => s + (parseFloat(r.totalCost)||0), 0);
    const el = document.getElementById('pur-total');
    if (el) el.textContent = window.App.utils.formatCurrency(total);
  },

  async saveAll(ings) {
    const u    = window.App.utils;
    const date = document.getElementById('pur-date').value;
    const btn  = document.getElementById('pur-save-btn');

    if (!date) { u.showToast('請選擇日期', 'danger'); return; }

    // Read latest values from DOM
    this._rows.forEach(row => {
      const ingEl  = document.getElementById(`pur-ing-${row.id}`);
      const qtyEl  = document.getElementById(`pur-qty-${row.id}`);
      const unitEl = document.getElementById(`pur-unit-${row.id}`);
      const costEl = document.getElementById(`pur-cost-${row.id}`);
      if (!ingEl) return;
      row.ingredientId   = ingEl.value;
      row.ingredientName = ingEl.options[ingEl.selectedIndex]?.text || '';
      row.quantity       = parseFloat(qtyEl?.value) || 0;
      row.unit           = unitEl?.value || 'g';
      row.totalCost      = parseFloat(costEl?.value) || 0;
      row.quantityGrams  = u.toGrams(row.quantity, row.unit);
      row.costPerGram    = row.quantityGrams > 0 ? row.totalCost / row.quantityGrams : 0;
    });

    const validRows = this._rows.filter(r => r.ingredientId && r.totalCost > 0);
    if (validRows.length === 0) { u.showToast('請至少輸入一筆有效進貨資料', 'danger'); return; }

    try {
      btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> 儲存中...';
      const batch = window.db.batch();
      validRows.forEach(row => {
        const ref = window.db.collection('purchases').doc();
        batch.set(ref, {
          date, ingredientId: row.ingredientId, ingredientName: row.ingredientName,
          quantity: row.quantity, unit: row.unit, quantityGrams: row.quantityGrams,
          totalCost: row.totalCost, costPerGram: row.costPerGram,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      });
      await batch.commit();
      u.showToast(`已儲存 ${validRows.length} 筆進貨記錄`);
      // Reset rows
      this._rows = [];
      this._rowId = 0;
      document.getElementById('pur-rows').innerHTML = '';
      this.updateTotal();
      this.addRow(ings);
      await this.loadHistory();
    } catch(e) {
      u.showToast('儲存失敗：' + e.message, 'danger');
    } finally {
      const b = document.getElementById('pur-save-btn');
      if (b) { b.disabled = false; b.innerHTML = '<i class="bi bi-floppy"></i> 儲存進貨記錄'; }
    }
  },

  async loadHistory() {
    const u    = window.App.utils;
    const el   = document.getElementById('pur-history');
    if (!el) return;
    const start = document.getElementById('pur-hist-start')?.value || u.daysAgo(7);
    const end   = document.getElementById('pur-hist-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await u.queryByDate('purchases', start, end).get();
      if (snap.empty) { el.innerHTML = u.emptyHTML('bi-cart-x', `${u.formatDate(start)} ~ ${u.formatDate(end)} 無進貨記錄`); return; }
      // 客戶端排序（日期降序）
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a,b) => b.date.localeCompare(a.date));
      let total = 0; rows.forEach(r => total += r.totalCost||0);

      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr><th>日期</th><th>食材</th><th>數量</th><th>金額</th><th>每g成本</th><th>操作</th></tr></thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td>${u.formatDate(r.date)}</td>
                  <td><strong>${r.ingredientName}</strong></td>
                  <td>${r.quantity} ${r.unit} <span class="text-muted small">(${(r.quantityGrams||0).toFixed(0)}基本單位)</span></td>
                  <td class="cost-value">${u.formatCurrency(r.totalCost)}</td>
                  <td class="text-muted small">${(r.costPerGram||0).toFixed(4)} /預設單位</td>
                  <td>
                    <button class="btn-icon-sm del" onclick="window.App.Pages.purchase.deleteRecord('${r.id}')">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </td>
                </tr>`).join('')}
            </tbody>
            <tfoot><tr>
              <td colspan="3" class="text-muted small">合計</td>
              <td class="cost-value">${u.formatCurrency(total)}</td>
              <td colspan="2"></td>
            </tr></tfoot>
          </table>
        </div>`;
    } catch(e) {
      el.innerHTML = `<div class="app-alert app-alert-danger m-3">查詢失敗：${e.message}</div>`;
    }
  },

  async deleteRecord(id) {
    const ok = await window.App.utils.confirmDelete('確定刪除此進貨記錄？');
    if (!ok) return;
    await window.db.collection('purchases').doc(id).delete();
    window.App.utils.showToast('記錄已刪除');
    await this.loadHistory();
  }
};
