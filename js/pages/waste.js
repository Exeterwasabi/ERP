/* waste.js - 廚餘 / 剩食記錄 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.waste = {
  _activeTab: 'waste',

  render() {
    const today = window.App.utils.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-trash3 me-2" style="color:var(--accent)"></i>廚餘 / 剩食</h1>
        <p class="page-subtitle">記錄廚餘原料與未售餐點，系統自動換算浪費成本</p>
      </div>

      <!-- Tabs -->
      <div class="app-tabs mb-4">
        <button class="app-tab active" id="waste-tab-waste" onclick="window.App.Pages.waste.switchTab('waste')">
          🗑️ 廚餘（原料）
        </button>
        <button class="app-tab" id="waste-tab-leftover" onclick="window.App.Pages.waste.switchTab('leftover')">
          🍱 剩食（餐點）
        </button>
      </div>

      <!-- ── 廚餘 Panel ── -->
      <div id="waste-panel-waste" class="tab-pane-content active">
        <div class="app-card mb-4">
          <div class="app-card-header">
            <div class="app-card-title"><i class="bi bi-recycle"></i> 廚餘登記</div>
            <div class="d-flex align-items-center gap-2">
              <label class="form-label mb-0">日期</label>
              <input type="date" id="waste-date" class="form-control form-control-sm" value="${today}" style="width:150px;">
            </div>
          </div>
          <div class="row g-2 align-items-end mb-3">
            <div class="col-sm-4">
              <label class="form-label">食材</label>
              <select id="waste-ing" class="form-select">
                <option value="">載入中...</option>
              </select>
            </div>
            <div class="col-sm-3">
              <label class="form-label">廚餘重量</label>
              <div class="input-group">
                <input type="number" id="waste-weight" class="form-control" placeholder="0" min="0" step="0.1">
                <span class="input-group-text">g</span>
              </div>
            </div>
            <div class="col-sm-3">
              <label class="form-label">估算成本</label>
              <div class="form-control" id="waste-cost-preview" style="background:var(--bg-surface);color:var(--color-danger);font-weight:700;">--</div>
            </div>
            <div class="col-sm-2">
              <button class="btn-accent w-100" id="waste-add-btn">
                <i class="bi bi-plus-lg"></i> 新增
              </button>
            </div>
          </div>
          <div class="app-alert app-alert-info">
            <i class="bi bi-info-circle"></i>
            <div>廚餘成本 = 重量(g) × 該食材最新進貨每公克成本</div>
          </div>
        </div>

        <div class="app-card">
          <div class="app-card-header">
            <div class="app-card-title"><i class="bi bi-clock-history"></i> 廚餘歷史</div>
            <div class="d-flex gap-2 flex-wrap align-items-center">
              <input type="date" id="waste-hist-start" class="form-control form-control-sm" value="2026-03-01" style="width:130px;">
              <span class="text-muted align-self-center">~</span>
              <input type="date" id="waste-hist-end" class="form-control form-control-sm" value="2026-04-30" style="width:130px;">
              <button class="btn-ghost btn-sm" id="waste-hist-search"><i class="bi bi-search"></i> 查詢</button>
              <button class="btn-ghost btn-sm" id="waste-hist-today"><i class="bi bi-calendar-day"></i> 今日</button>
            </div>
          </div>
          <div id="waste-history">${window.App.utils.loadingHTML()}</div>
        </div>
      </div>

      <!-- ── 剩食 Panel ── -->
      <div id="waste-panel-leftover" class="tab-pane-content">
        <div class="app-card mb-4">
          <div class="app-card-header">
            <div class="app-card-title"><i class="bi bi-box"></i> 剩食登記</div>
            <div class="d-flex align-items-center gap-2">
              <label class="form-label mb-0">日期</label>
              <input type="date" id="leftover-date" class="form-control form-control-sm" value="${today}" style="width:150px;">
            </div>
          </div>
          <div class="row g-2 align-items-end mb-3">
            <div class="col-sm-4">
              <label class="form-label">餐點</label>
              <select id="leftover-meal" class="form-select">
                <option value="">載入中...</option>
              </select>
            </div>
            <div class="col-sm-3">
              <label class="form-label">剩食份數</label>
              <div class="input-group">
                <input type="number" id="leftover-qty" class="form-control" placeholder="0" min="0">
                <span class="input-group-text">份</span>
              </div>
            </div>
            <div class="col-sm-3">
              <label class="form-label">估算成本</label>
              <div class="form-control" id="leftover-cost-preview" style="background:var(--bg-surface);color:var(--color-danger);font-weight:700;">--</div>
            </div>
            <div class="col-sm-2">
              <button class="btn-accent w-100" id="leftover-add-btn">
                <i class="bi bi-plus-lg"></i> 新增
              </button>
            </div>
          </div>
          <div class="app-alert app-alert-info">
            <i class="bi bi-info-circle"></i>
            <div>剩食成本 = 配方食材成本 × 份數（根據最新進貨成本計算）</div>
          </div>
        </div>

        <div class="app-card">
          <div class="app-card-header">
            <div class="app-card-title"><i class="bi bi-clock-history"></i> 剩食歷史</div>
            <div class="d-flex gap-2 flex-wrap align-items-center">
              <input type="date" id="leftover-hist-start" class="form-control form-control-sm" value="2026-03-01" style="width:130px;">
              <span class="text-muted align-self-center">~</span>
              <input type="date" id="leftover-hist-end" class="form-control form-control-sm" value="2026-04-30" style="width:130px;">
              <button class="btn-ghost btn-sm" id="leftover-hist-search"><i class="bi bi-search"></i> 查詢</button>
              <button class="btn-ghost btn-sm" id="leftover-hist-today"><i class="bi bi-calendar-day"></i> 今日</button>
            </div>
          </div>
          <div id="leftover-history">${window.App.utils.loadingHTML()}</div>
        </div>
      </div>
    </div>`;
  },

  async init() {
    const u    = window.App.utils;
    const ings  = await u.getIngredients();

    // Populate waste ingredient select
    const ingSelect  = document.getElementById('waste-ing');
    if (ingSelect)  ingSelect.innerHTML  = u.ingredientOptions(ings);

    // Populate leftover meal select from today's dailyMenu
    await this._loadLeftoverMealSelect(u.today());

    // When leftover date changes, refresh the meal select
    document.getElementById('leftover-date')?.addEventListener('change', async (e) => {
      await this._loadLeftoverMealSelect(e.target.value);
    });

    // Waste cost preview
    const calcWasteCost = async () => {
      const ingId  = document.getElementById('waste-ing')?.value;
      const weight = parseFloat(document.getElementById('waste-weight')?.value) || 0;
      const el     = document.getElementById('waste-cost-preview');
      if (!el) return;
      if (!ingId || weight <= 0) { el.textContent = '--'; return; }
      const cpg  = await u.getIngredientCostPerGram(ingId);
      el.textContent = u.formatCurrency(cpg * weight);
    };
    document.getElementById('waste-ing')?.addEventListener('change', calcWasteCost);
    document.getElementById('waste-weight')?.addEventListener('input', calcWasteCost);
    document.getElementById('waste-add-btn')?.addEventListener('click', () => this.addWaste(ings));
    document.getElementById('waste-hist-search')?.addEventListener('click', () => this.loadWasteHistory());
    document.getElementById('waste-hist-today')?.addEventListener('click', () => {
      const today = window.App.utils.today();
      document.getElementById('waste-hist-start').value = today;
      document.getElementById('waste-hist-end').value   = today;
      this.loadWasteHistory();
    });

    // Leftover cost preview
    const calcLeftoverCost = async () => {
      const mealId = document.getElementById('leftover-meal')?.value;
      const qty    = parseFloat(document.getElementById('leftover-qty')?.value) || 0;
      const el     = document.getElementById('leftover-cost-preview');
      if (!el) return;
      if (!mealId || qty <= 0) { el.textContent = '--'; return; }
      // 計算配方成本（如果有 recipe）或用單價×分數
      const priceEl = document.getElementById(`leftover-price-${mealId}`);
      const unitCost = priceEl ? parseFloat(priceEl.dataset.cost)||0 : 0;
      el.textContent = u.formatCurrency(unitCost * qty);
    };
    document.getElementById('leftover-meal')?.addEventListener('change', calcLeftoverCost);
    document.getElementById('leftover-qty')?.addEventListener('input', calcLeftoverCost);
    document.getElementById('leftover-add-btn')?.addEventListener('click', () => this.addLeftoverFromMenu());
    document.getElementById('leftover-hist-search')?.addEventListener('click', () => this.loadLeftoverHistory());
    document.getElementById('leftover-hist-today')?.addEventListener('click', () => {
      const today = window.App.utils.today();
      document.getElementById('leftover-hist-start').value = today;
      document.getElementById('leftover-hist-end').value   = today;
      this.loadLeftoverHistory();
    });

    await this.loadWasteHistory();
    await this.loadLeftoverHistory();
  },

  /* 從 dailyMenu 載入剩食選單 */
  async _loadLeftoverMealSelect(date) {
    const u   = window.App.utils;
    const sel = document.getElementById('leftover-meal');
    if (!sel) return;
    try {
      const snap = await window.db.collection('dailyMenu').where('date','==',date).get();
      if (snap.empty) {
        // fallback: generic meals
        const meals = await u.getMeals();
        sel.innerHTML = meals.length > 0
          ? meals.map(m => `<option value="${m.id}" data-price="${m.price||0}">${m.name}</option>`).join('')
          : '<option value="">此日無菜單資料</option>';
        return;
      }
      const m = snap.docs[0].data();
      const menuId = snap.docs[0].id;
      const opts = [];
      if (m.lunchA) opts.push({ label: `A餐 ${m.lunchA}`, val: `${menuId}__lunchA`, cost: 80, dishName: m.lunchA });
      if (m.lunchB) opts.push({ label: `B餐 ${m.lunchB}`, val: `${menuId}__lunchB`, cost: 70, dishName: m.lunchB });
      if (m.dinner) opts.push({ label: `晚餐 ${m.dinner}`, val: `${menuId}__dinner`, cost: 75, dishName: m.dinner });
      if (opts.length === 0) {
        sel.innerHTML = '<option value="">此日無菜品資料</option>';
        return;
      }
      sel.innerHTML = opts.map(o =>
        `<option value="${o.val}" data-cost="${o.cost}" data-dish="${o.dishName}">${o.label}</option>`
      ).join('');
      // 擴充隐藏元素供成本查詢
      opts.forEach(o => {
        const hidden = document.getElementById(`leftover-price-${o.val}`);
        if (!hidden) {
          const el = document.createElement('span'); el.id=`leftover-price-${o.val}`;
          el.dataset.cost = o.cost; el.style.display='none'; document.body.appendChild(el);
        }
      });
    } catch(e) {
      sel.innerHTML = '<option value="">載入失敗</option>';
    }
  },

  switchTab(tab) {
    this._activeTab = tab;
    document.getElementById('waste-tab-waste').classList.toggle('active', tab==='waste');
    document.getElementById('waste-tab-leftover').classList.toggle('active', tab==='leftover');
    document.getElementById('waste-panel-waste').classList.toggle('active', tab==='waste');
    document.getElementById('waste-panel-leftover').classList.toggle('active', tab==='leftover');
  },

  async addWaste(ings) {
    const u      = window.App.utils;
    const date   = document.getElementById('waste-date').value;
    const ingId  = document.getElementById('waste-ing').value;
    const weight = parseFloat(document.getElementById('waste-weight').value) || 0;
    const ingName= ings.find(i=>i.id===ingId)?.name || '';
    if (!date || !ingId || weight <= 0) { u.showToast('請完整填寫廚餘資料', 'danger'); return; }

    const btn = document.getElementById('waste-add-btn');
    btn.disabled = true;
    try {
      const cpg  = await u.getIngredientCostPerGram(ingId);
      const cost = cpg * weight;
      await window.db.collection('waste').add({
        date, ingredientId: ingId, ingredientName: ingName,
        weight, costPerGram: cpg, wasteCost: cost,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      u.showToast(`廚餘記錄已新增（成本：${u.formatCurrency(cost)}）`);
      document.getElementById('waste-weight').value = '';
      document.getElementById('waste-cost-preview').textContent = '--';
      await this.loadWasteHistory();
    } catch(e) { u.showToast('新增失敗：' + e.message, 'danger'); }
    finally { btn.disabled = false; }
  },

  async addLeftoverFromMenu() {
    const u      = window.App.utils;
    const date   = document.getElementById('leftover-date').value;
    const selEl  = document.getElementById('leftover-meal');
    const selVal = selEl?.value;
    const qty    = parseInt(document.getElementById('leftover-qty').value) || 0;
    if (!date || !selVal || qty <= 0) { u.showToast('請完整填寫剩食資料', 'danger'); return; }

    const selectedOption = selEl.options[selEl.selectedIndex];
    const dishName = selectedOption?.dataset?.dish || '';
    const unitCost = parseFloat(selectedOption?.dataset?.cost) || 0;
    const leftoverCost = unitCost * qty;

    // 准備存儲資料
    const [menuId, slot] = selVal.split('__');
    let mealName = selectedOption?.text || '';

    const btn = document.getElementById('leftover-add-btn');
    btn.disabled = true;
    try {
      await window.db.collection('leftover').add({
        date,
        mealId: menuId,
        mealName,
        dishName,
        quantity: qty,
        recipeCost: unitCost,
        leftoverCost,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      u.showToast(`剩食記錄已新增（成本：${u.formatCurrency(leftoverCost)}）`);
      document.getElementById('leftover-qty').value = '';
      document.getElementById('leftover-cost-preview').textContent = '--';
      await this.loadLeftoverHistory();
    } catch(e) { u.showToast('新增失敗：' + e.message, 'danger'); }
    finally { btn.disabled = false; }
  },

  async loadWasteHistory() {
    const u  = window.App.utils;
    const el = document.getElementById('waste-history');
    if (!el) return;
    const s = document.getElementById('waste-hist-start')?.value || u.daysAgo(7);
    const e = document.getElementById('waste-hist-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await u.queryByDate('waste', s, e).get();
      if (snap.empty) { el.innerHTML = u.emptyHTML('bi-trash3', `${u.formatDate(s)} ~ ${u.formatDate(e)} 無廚餘記錄`); return; }
      const rows  = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a,b) => b.date.localeCompare(a.date));
      let total   = 0; rows.forEach(r => total += r.wasteCost||0);
      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr><th>日期</th><th>食材</th><th>使用/耗損量</th><th>單位成本</th><th>廚餘成本</th><th>操作</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr>
                <td>${u.formatDate(r.date)}</td>
                <td><strong>${r.ingredientName}</strong></td>
                <td>${(r.weight||0).toFixed(1)}</td>
                <td class="text-muted small">${(r.costPerGram||0).toFixed(4)}</td>
                <td class="waste-cost-value">${u.formatCurrency(r.wasteCost)}</td>
                <td><button class="btn-icon-sm del" onclick="window.App.Pages.waste.deleteWaste('${r.id}')"><i class="bi bi-trash3"></i></button></td>
              </tr>`).join('')}
            </tbody>
            <tfoot><tr><td colspan="4" class="text-muted small">合計</td><td class="waste-cost-value">${u.formatCurrency(total)}</td><td></td></tr></tfoot>
          </table>
        </div>`;
    } catch(e) { el.innerHTML = `<div class="app-alert app-alert-danger m-3">${e.message}</div>`; }
  },

  async loadLeftoverHistory() {
    const u  = window.App.utils;
    const el = document.getElementById('leftover-history');
    if (!el) return;
    const s = document.getElementById('leftover-hist-start')?.value || u.daysAgo(7);
    const e = document.getElementById('leftover-hist-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await u.queryByDate('leftover', s, e).get();
      if (snap.empty) { el.innerHTML = u.emptyHTML('bi-box', `${u.formatDate(s)} ~ ${u.formatDate(e)} 無剩食記錄`); return; }
      const rows  = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a,b) => b.date.localeCompare(a.date));
      let total   = 0; rows.forEach(r => total += r.leftoverCost||0);
      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr><th>日期</th><th>餐點</th><th>實際菜品</th><th>份數</th><th>配方成本/份</th><th>剩食成本</th><th>操作</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr>
                <td>${u.formatDate(r.date)}</td>
                <td><strong>${r.mealName}</strong></td>
                <td style="color:var(--accent);font-size:.85rem;">${r.dishName||'—'}</td>
                <td>${r.quantity} 份</td>
                <td class="text-muted small">${u.formatCurrency(r.recipeCost)}</td>
                <td class="waste-cost-value">${u.formatCurrency(r.leftoverCost)}</td>
                <td><button class="btn-icon-sm del" onclick="window.App.Pages.waste.deleteLeftover('${r.id}')"><i class="bi bi-trash3"></i></button></td>
              </tr>`).join('')}
            </tbody>
            <tfoot><tr><td colspan="5" class="text-muted small">合計</td><td class="waste-cost-value">${u.formatCurrency(total)}</td><td></td></tr></tfoot>
          </table>
        </div>`;
    } catch(e) { el.innerHTML = `<div class="app-alert app-alert-danger m-3">${e.message}</div>`; }
  },

  async deleteWaste(id) {
    if (!await window.App.utils.confirmDelete('確定刪除此廚餘記錄？')) return;
    await window.db.collection('waste').doc(id).delete();
    window.App.utils.showToast('已刪除');
    await this.loadWasteHistory();
  },

  async deleteLeftover(id) {
    if (!await window.App.utils.confirmDelete('確定刪除此剩食記錄？')) return;
    await window.db.collection('leftover').doc(id).delete();
    window.App.utils.showToast('已刪除');
    await this.loadLeftoverHistory();
  }
};
