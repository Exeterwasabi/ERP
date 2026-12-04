/* dashboard.js - 今日總覽 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.dashboard = {
  render() {
    const u = window.App.utils;
    const today = u.today();
    // 預設顯示最近一筆有資料的日期（最新一筆種子資料為 2026-04-10）
    const defaultDate = '2026-03-27'; // 最近一個有完整資料的日期
    return `
    <div class="fade-in-up">
      <div class="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <h1 class="page-title"><i class="bi bi-speedometer2 me-2" style="color:var(--accent)"></i>今日總覽</h1>
          <p class="page-subtitle" id="dash-date-sub">載入中...</p>
        </div>
        <div class="d-flex gap-2 align-items-center">
          <input type="date" id="dash-date-picker" class="form-control form-control-sm" value="${today}" style="width:160px;" title="選擇查詢日期">
          <button class="btn-ghost btn-sm" id="dash-date-btn"><i class="bi bi-search"></i> 查詢</button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="row g-3 mb-4" id="dash-kpi-row">
        <div class="col-6 col-lg-3">
          <div class="kpi-card accent fade-in-up">
            <div class="kpi-icon"><i class="bi bi-cash-coin"></i></div>
            <div class="kpi-label">今日營收</div>
            <div class="kpi-value" id="dash-revenue">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="kpi-card info fade-in-up">
            <div class="kpi-icon"><i class="bi bi-cart3"></i></div>
            <div class="kpi-label">進貨成本</div>
            <div class="kpi-value" id="dash-cost">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="kpi-card danger fade-in-up">
            <div class="kpi-icon"><i class="bi bi-trash3"></i></div>
            <div class="kpi-label">浪費成本</div>
            <div class="kpi-value" id="dash-waste">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="kpi-card success fade-in-up">
            <div class="kpi-icon"><i class="bi bi-graph-up-arrow"></i></div>
            <div class="kpi-label">毛利</div>
            <div class="kpi-value" id="dash-profit">--</div>
            <div class="kpi-sub" id="dash-profit-rate"></div>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <!-- Waste Breakdown -->
        <div class="col-md-4">
          <div class="app-card h-100">
            <div class="app-card-header">
              <div class="app-card-title"><i class="bi bi-pie-chart"></i>浪費明細</div>
            </div>
            <div id="dash-waste-detail">
              <div class="d-flex justify-content-between align-items-center py-2 border-bottom" style="border-color:var(--border-color)!important;">
                <span class="text-muted small"><i class="bi bi-recycle me-1"></i>廚餘成本</span>
                <span class="cost-value" id="dash-kitchen-waste">--</span>
              </div>
              <div class="d-flex justify-content-between align-items-center py-2">
                <span class="text-muted small"><i class="bi bi-box me-1"></i>剩食成本</span>
                <span class="cost-value" id="dash-leftover">--</span>
              </div>
              <div class="mt-3">
                <div class="d-flex justify-content-between small mb-1">
                  <span class="text-muted">浪費率</span>
                  <span id="dash-waste-rate-pct" style="color:var(--color-danger);font-weight:700;">--%</span>
                </div>
                <div class="progress" style="height:6px;background:var(--bg-input);">
                  <div id="dash-waste-bar" class="progress-bar bg-danger" style="width:0%"></div>
                </div>
              </div>
              <div class="mt-3 pt-2" style="border-top:1px solid var(--border-color);">
                <div class="d-flex justify-content-between small">
                  <span class="text-muted">銷售份數</span>
                  <span id="dash-sales-count" style="font-weight:700;">-- 份</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Today's Sales -->
        <div class="col-md-8">
          <div class="app-card h-100">
            <div class="app-card-header">
              <div class="app-card-title"><i class="bi bi-receipt"></i>當日銷售明細</div>
              <a href="#" class="btn-ghost btn-sm" onclick="window.App.router.navigate('sales');return false;">
                <i class="bi bi-plus-lg"></i> 記錄銷售
              </a>
            </div>
            <div id="dash-sales-list">${window.App.utils.loadingHTML('載入銷售資料...')}</div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="app-card mb-3">
        <div class="app-card-title mb-3"><i class="bi bi-lightning-charge"></i> 快速作業</div>
        <div class="row g-2">
          <div class="col-6 col-md-3">
            <button class="btn btn-outline-secondary w-100 py-3 d-flex flex-column align-items-center gap-1"
              style="border-color:var(--border-color);color:var(--text-muted);background:var(--bg-input);border-radius:var(--radius-sm);"
              onclick="window.App.router.navigate('purchase')">
              <i class="bi bi-cart-plus fs-4" style="color:var(--accent)"></i>
              <span class="small">採購進貨</span>
            </button>
          </div>
          <div class="col-6 col-md-3">
            <button class="btn btn-outline-secondary w-100 py-3 d-flex flex-column align-items-center gap-1"
              style="border-color:var(--border-color);color:var(--text-muted);background:var(--bg-input);border-radius:var(--radius-sm);"
              onclick="window.App.router.navigate('sales')">
              <i class="bi bi-cash-coin fs-4" style="color:var(--color-success)"></i>
              <span class="small">銷售記錄</span>
            </button>
          </div>
          <div class="col-6 col-md-3">
            <button class="btn btn-outline-secondary w-100 py-3 d-flex flex-column align-items-center gap-1"
              style="border-color:var(--border-color);color:var(--text-muted);background:var(--bg-input);border-radius:var(--radius-sm);"
              onclick="window.App.router.navigate('waste')">
              <i class="bi bi-trash3 fs-4" style="color:var(--color-danger)"></i>
              <span class="small">廚餘/剩食</span>
            </button>
          </div>
          <div class="col-6 col-md-3">
            <button class="btn btn-outline-secondary w-100 py-3 d-flex flex-column align-items-center gap-1"
              style="border-color:var(--border-color);color:var(--text-muted);background:var(--bg-input);border-radius:var(--radius-sm);"
              onclick="window.App.router.navigate('reports')">
              <i class="bi bi-bar-chart-line fs-4" style="color:var(--color-info)"></i>
              <span class="small">分析報表</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Today's Menu -->
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-calendar-week"></i> 當日菜單</div>
          <a href="#" class="btn-ghost btn-sm" onclick="window.App.router.navigate('menu');return false;">
            <i class="bi bi-search"></i> 查詢菜單
          </a>
        </div>
        <div id="dash-today-menu">${window.App.utils.loadingHTML('載入菜單...')}</div>
      </div>
    </div>`;
  },

  async init() {
    const u = window.App.utils;
    const today = u.today();

    // Try to find the most recent date with data
    document.getElementById('dash-date-btn').addEventListener('click', async () => {
      const d = document.getElementById('dash-date-picker').value;
      if (d) await this.loadDate(d);
    });
    document.getElementById('dash-date-picker').addEventListener('change', async (e) => {
      await this.loadDate(e.target.value);
    });

    // Try today first, fallback to most recent seed date
    await this.loadDate(today);
  },

  async loadDate(date) {
    const u = window.App.utils;
    document.getElementById('dash-date-sub').textContent = `${u.formatDate(date)} 的營運數據`;

    // Zero out KPIs
    ['dash-revenue','dash-cost','dash-waste','dash-profit'].forEach(id => {
      const el = document.getElementById(id); if(el) el.textContent = '--';
    });

    // Parallel data fetch
    const [salesSnap, purchaseSnap, wasteSnap, leftoverSnap] = await Promise.all([
      window.db.collection('sales').where('date','==',date).get(),
      window.db.collection('purchases').where('date','==',date).get(),
      window.db.collection('waste').where('date','==',date).get(),
      window.db.collection('leftover').where('date','==',date).get(),
    ]);

    // Revenue – use price stored in sales record directly
    let revenue = 0, salesQty = 0;
    const salesRows = [];
    salesSnap.forEach(doc => {
      const d = doc.data();
      const sub = (d.price || 0) * (d.quantity || 0);
      revenue += sub;
      salesQty += d.quantity || 0;
      salesRows.push({ name: d.mealName, dishName: d.dishName||'', qty: d.quantity, price: d.price||0, type: d.mealType, sub });
    });

    // Ingredient cost
    let ingCost = 0;
    purchaseSnap.forEach(doc => { ingCost += doc.data().totalCost || 0; });

    // Waste cost
    let kitchenWaste = 0;
    wasteSnap.forEach(doc => { kitchenWaste += doc.data().wasteCost || 0; });

    // Leftover cost
    let leftoverCost = 0;
    leftoverSnap.forEach(doc => { leftoverCost += doc.data().leftoverCost || 0; });

    const totalWaste = kitchenWaste + leftoverCost;
    const profit = revenue - ingCost;
    const wasteRate = ingCost > 0 ? (totalWaste / ingCost * 100) : 0;

    document.getElementById('dash-revenue').textContent = u.formatCurrency(revenue);
    document.getElementById('dash-cost').textContent = u.formatCurrency(ingCost);
    document.getElementById('dash-waste').textContent = u.formatCurrency(totalWaste);
    document.getElementById('dash-profit').innerHTML = u.formatCurrency(profit);
    document.getElementById('dash-profit-rate').textContent = ingCost > 0 ? `毛利率 ${(profit/ingCost*100).toFixed(1)}%` : '';
    document.getElementById('dash-kitchen-waste').textContent = u.formatCurrency(kitchenWaste);
    document.getElementById('dash-leftover').textContent = u.formatCurrency(leftoverCost);
    document.getElementById('dash-waste-rate-pct').textContent = `${wasteRate.toFixed(1)}%`;
    document.getElementById('dash-waste-bar').style.width = `${Math.min(wasteRate, 100)}%`;
    document.getElementById('dash-sales-count').textContent = `${salesQty} 份`;

    // Sales list
    const salesEl = document.getElementById('dash-sales-list');
    if (salesRows.length === 0) {
      salesEl.innerHTML = `<div class="text-center py-4 text-muted">
        <i class="bi bi-receipt fs-1 d-block mb-2 opacity-25"></i>
        <div>${u.formatDate(date)} 無銷售記錄</div>
        <div class="small mt-1">（資料期間：2026/03/02 ~ 2026/04/10）</div>
        <button class="btn-ghost btn-sm mt-2" onclick="
          var d=document.getElementById('dash-date-picker');
          d.value='2026-03-27';
          window.App.Pages.dashboard.loadDate('2026-03-27');
        ">查看 2026/03/27 資料</button>
      </div>`;
    } else {
      const typeLabel = { lunch:'午餐', dinner:'晚餐', fruit:'水果', both:'全餐' };
      salesEl.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr>
              <th>餐點類型</th><th>當日菜品</th><th>類型</th><th>數量</th><th>小計</th>
            </tr></thead>
            <tbody>
              ${salesRows.map(r => `
                <tr>
                  <td><strong>${r.name}</strong></td>
                  <td style="color:var(--accent);font-size:.85rem;">${r.dishName||'—'}</td>
                  <td><span class="badge-custom badge-muted">${typeLabel[r.type]||r.type}</span></td>
                  <td>${r.qty} 份</td>
                  <td class="cost-value">${u.formatCurrency(r.sub)}</td>
                </tr>`).join('')}
            </tbody>
            <tfoot><tr>
              <td colspan="4" class="text-muted small">今日總營收</td>
              <td class="cost-value">${u.formatCurrency(revenue)}</td>
            </tr></tfoot>
          </table>
        </div>`;
    }

    // Today's menu from dailyMenu collection
    const menuEl = document.getElementById('dash-today-menu');
    if (menuEl) {
      try {
        const menuSnap = await window.db.collection('dailyMenu').where('date','==',date).get();
        if (menuSnap.empty) {
          menuEl.innerHTML = `<div class="text-muted small text-center py-3">
            <i class="bi bi-calendar-x me-1"></i>${u.formatDate(date)} 無菜單資料
          </div>`;
        } else {
          const m = menuSnap.docs[0].data();
          const row = (label, val) => val ? `
            <div class="d-flex gap-2 py-1" style="border-bottom:1px solid var(--border-color);">
              <span style="min-width:56px;font-size:.69rem;font-weight:700;color:var(--accent);padding-top:2px;">${label}</span>
              <span style="font-size:.88rem;">${val}</span>
            </div>` : '';
          menuEl.innerHTML = `
            <div class="row g-3">
              <div class="col-md-6">
                <div class="p-3" style="background:var(--bg-input);border-radius:var(--radius-sm);border:1px solid var(--border-color);">
                  <div style="font-size:.68rem;font-weight:700;color:var(--text-dim);letter-spacing:.06em;margin-bottom:8px;">🌞 午 餐</div>
                  ${row('主食一 A', m.lunchA)}${row('主食二 B', m.lunchB)}
                  ${row('配菜一', m.side1)}${row('配菜二', m.side2)}
                  ${row('湯品', m.soup)}${row('飲料', m.drink)}
                </div>
              </div>
              <div class="col-md-6">
                <div class="p-3" style="background:var(--bg-input);border-radius:var(--radius-sm);border:1px solid var(--border-color);">
                  <div style="font-size:.68rem;font-weight:700;color:var(--text-dim);letter-spacing:.06em;margin-bottom:8px;">🌙 晚 餐</div>
                  ${m.dinner
                    ? row('主菜', m.dinner)+row('配菜', m.dinnerSide)+row('湯品', m.dinnerSoup)
                    : '<div class="text-muted small"><i class="bi bi-moon me-1"></i>今日無晚餐</div>'}
                </div>
              </div>
            </div>`;
        }
      } catch(e) {
        if (menuEl) menuEl.innerHTML = `<div class="text-muted small text-center py-2">菜單載入失敗：${e.message}</div>`;
      }
    }
  }
};
