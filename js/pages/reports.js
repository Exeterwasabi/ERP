/* reports.js - 分析報表 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.reports = {
  _charts: {},

  render() {
    const u         = window.App.utils;
    const today     = u.today();
    const week      = u.thisWeek();
    const month     = u.thisMonth();

    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-bar-chart-line me-2" style="color:var(--accent)"></i>分析報表</h1>
        <p class="page-subtitle">每日 / 每週 / 每月成本、浪費、毛利分析</p>
      </div>

      <!-- Date Range Selector -->
      <div class="app-card mb-4">
        <div class="row g-2 align-items-end">
          <div class="col-12 col-md-auto">
            <div class="d-flex gap-1 flex-wrap">
              <button class="btn-ghost btn-sm" id="rpt-btn-today"  onclick="window.App.Pages.reports.setPreset('today')">今日</button>
              <button class="btn-ghost btn-sm" id="rpt-btn-week"   onclick="window.App.Pages.reports.setPreset('week')">本週</button>
              <button class="btn-accent btn-sm" id="rpt-btn-month" onclick="window.App.Pages.reports.setPreset('month')">本月</button>
              <button class="btn-ghost btn-sm" id="rpt-btn-all"    onclick="window.App.Pages.reports.setPreset('all')">全部資料</button>
            </div>
          </div>
          <div class="col-sm-auto d-flex align-items-center gap-2">
            <input type="date" id="rpt-start" class="form-control form-control-sm" value="2026-03-01" style="width:140px;">
            <span class="text-muted">~</span>
            <input type="date" id="rpt-end"   class="form-control form-control-sm" value="2026-04-30" style="width:140px;">
          </div>
          <div class="col-sm-auto">
            <button class="btn-accent" id="rpt-search-btn">
              <i class="bi bi-search"></i> 查詢
            </button>
          </div>
        </div>
        <div class="mt-2">
          <small class="text-muted"><i class="bi bi-info-circle me-1"></i>資料期間：2026/03/02 ~ 2026/04/10（共 24 天模擬資料）</small>
        </div>
      </div>

      <!-- KPI Summary -->
      <div class="row g-3 mb-4" id="rpt-kpi-row">
        <div class="col-6 col-lg-2-4">
          <div class="kpi-card accent fade-in-up">
            <div class="kpi-icon"><i class="bi bi-cash-coin"></i></div>
            <div class="kpi-label">總營收</div>
            <div class="kpi-value" id="rpt-revenue">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-2-4">
          <div class="kpi-card info fade-in-up">
            <div class="kpi-icon"><i class="bi bi-cart3"></i></div>
            <div class="kpi-label">進貨成本</div>
            <div class="kpi-value" id="rpt-cost">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-2-4">
          <div class="kpi-card danger fade-in-up">
            <div class="kpi-icon"><i class="bi bi-trash3"></i></div>
            <div class="kpi-label">浪費總成本</div>
            <div class="kpi-value" id="rpt-waste">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-2-4">
          <div class="kpi-card success fade-in-up">
            <div class="kpi-icon"><i class="bi bi-graph-up"></i></div>
            <div class="kpi-label">毛利</div>
            <div class="kpi-value" id="rpt-profit">--</div>
          </div>
        </div>
        <div class="col-6 col-lg-2-4">
          <div class="kpi-card purple fade-in-up">
            <div class="kpi-icon"><i class="bi bi-percent"></i></div>
            <div class="kpi-label">浪費率</div>
            <div class="kpi-value" id="rpt-waste-rate">--</div>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="row g-3 mb-4">
        <!-- Daily Cost Trend -->
        <div class="col-lg-8">
          <div class="app-card">
            <div class="app-card-title mb-3"><i class="bi bi-graph-up-arrow"></i> 每日成本趨勢</div>
            <div class="chart-container" style="height:280px;">
              <canvas id="rpt-trend-chart"></canvas>
            </div>
          </div>
        </div>
        <!-- Waste Breakdown -->
        <div class="col-lg-4">
          <div class="app-card">
            <div class="app-card-title mb-3"><i class="bi bi-pie-chart-fill"></i> 成本結構</div>
            <div class="chart-container" style="height:280px;">
              <canvas id="rpt-pie-chart"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Waste & Leftover -->
      <div class="row g-3 mb-4">
        <div class="col-md-6">
          <div class="app-card">
            <div class="app-card-title mb-3"><i class="bi bi-trophy"></i> 浪費最多食材 Top 5</div>
            <div id="rpt-top-waste"></div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="app-card">
            <div class="app-card-title mb-3"><i class="bi bi-trophy-fill"></i> 剩食最多餐點 Top 5</div>
            <div id="rpt-top-leftover"></div>
          </div>
        </div>
      </div>

      <!-- Daily Detail Table -->
      <div class="app-card">
        <div class="app-card-title mb-3"><i class="bi bi-table"></i> 每日明細</div>
        <div id="rpt-daily-table">${window.App.utils.loadingHTML('計算報表中...')}</div>
      </div>
    </div>`;
  },

  async init() {
    document.getElementById('rpt-search-btn').addEventListener('click', () => this.runReport());
    // 預設查詢全部資料範圍
    document.getElementById('rpt-start').value = '2026-03-01';
    document.getElementById('rpt-end').value   = '2026-04-30';
    await this.runReport();
  },

  setPreset(preset) {
    const u = window.App.utils;
    let start, end;
    const today = u.today();
    if (preset === 'today')      { start = end = today; }
    else if (preset === 'week')  { const w = u.thisWeek();  start = w.start; end = w.end; }
    else if (preset === 'month') { const m = u.thisMonth(); start = m.start; end = m.end; }
    else if (preset === 'all')   { start = '2026-03-01'; end = '2026-04-30'; }
    document.getElementById('rpt-start').value = start;
    document.getElementById('rpt-end').value   = end;
    ['today','week','month','all'].forEach(p => {
      const btn = document.getElementById(`rpt-btn-${p}`);
      if (btn) btn.className = (p === preset) ? 'btn-accent btn-sm' : 'btn-ghost btn-sm';
    });
    this.runReport();
  },

  destroyCharts() {
    Object.values(this._charts).forEach(c => c?.destroy());
    this._charts = {};
  },

  async runReport() {
    const u     = window.App.utils;
    const start = document.getElementById('rpt-start').value;
    const end   = document.getElementById('rpt-end').value;
    if (!start || !end) return;

    const btn = document.getElementById('rpt-search-btn');
    btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
    this.destroyCharts();

    try {
      const [salesSnap, purchSnap, wasteSnap, leftoverSnap, mealsSnap] = await Promise.all([
        u.queryByDate('sales',    start, end).get(),
        u.queryByDate('purchases',start, end).get(),
        u.queryByDate('waste',    start, end).get(),
        u.queryByDate('leftover', start, end).get(),
        u.getMeals()
      ]);

      const mealMap = {};
      mealsSnap.forEach(m => { mealMap[m.id] = m; });

      // Aggregate by date
      const dateMap = {};
      const ensureDate = d => { if (!dateMap[d]) dateMap[d] = { date:d, revenue:0, cost:0, kitchenWaste:0, leftoverCost:0, salesQty:0 }; };

      salesSnap.forEach(doc => {
        const d = doc.data(); ensureDate(d.date);
        // 直接用銷售記錄中的 price 欄位，避免 mealMap 查詢失敗
        dateMap[d.date].revenue   += (d.price || 0) * (d.quantity || 0);
        dateMap[d.date].salesQty  += d.quantity||0;
      });
      purchSnap.forEach(doc => {
        const d = doc.data(); ensureDate(d.date);
        dateMap[d.date].cost += d.totalCost||0;
      });
      wasteSnap.forEach(doc => {
        const d = doc.data(); ensureDate(d.date);
        dateMap[d.date].kitchenWaste += d.wasteCost||0;
      });
      leftoverSnap.forEach(doc => {
        const d = doc.data(); ensureDate(d.date);
        dateMap[d.date].leftoverCost += d.leftoverCost||0;
      });

      const dates = Object.keys(dateMap).sort();
      const rows  = dates.map(d => ({ ...dateMap[d],
        totalWaste: (dateMap[d].kitchenWaste||0) + (dateMap[d].leftoverCost||0),
        profit:     (dateMap[d].revenue||0) - (dateMap[d].cost||0),
        wasteRate:  (dateMap[d].cost||0) > 0 ? ((dateMap[d].kitchenWaste||0)+(dateMap[d].leftoverCost||0))/(dateMap[d].cost||0)*100 : 0
      }));

      const totRev   = rows.reduce((s,r)=>s+r.revenue,0);
      const totCost  = rows.reduce((s,r)=>s+r.cost,0);
      const totWaste = rows.reduce((s,r)=>s+r.totalWaste,0);
      const totPro   = rows.reduce((s,r)=>s+r.profit,0);
      const avgRate  = totCost > 0 ? totWaste/totCost*100 : 0;

      document.getElementById('rpt-revenue').textContent    = u.formatCurrency(totRev);
      document.getElementById('rpt-cost').textContent       = u.formatCurrency(totCost);
      document.getElementById('rpt-waste').textContent      = u.formatCurrency(totWaste);
      document.getElementById('rpt-profit').textContent     = u.formatCurrency(totPro);
      document.getElementById('rpt-waste-rate').textContent = `${avgRate.toFixed(1)}%`;

      // -- Chart 1: Trend --
      const trendCtx = document.getElementById('rpt-trend-chart');
      if (trendCtx && dates.length > 0) {
        this._charts.trend = new Chart(trendCtx, {
          type: 'bar',
          data: {
            labels: dates.map(d => u.formatDate(d)),
            datasets: [
              { label:'營收', data: rows.map(r=>r.revenue),     backgroundColor:'rgba(245,158,11,0.7)', borderRadius:4 },
              { label:'進貨', data: rows.map(r=>r.cost),        backgroundColor:'rgba(56,189,248,0.6)', borderRadius:4 },
              { label:'浪費', data: rows.map(r=>r.totalWaste),  backgroundColor:'rgba(239,68,68,0.6)',  borderRadius:4 },
              { label:'毛利', data: rows.map(r=>r.profit),      type:'line', borderColor:'#22c55e', pointBackgroundColor:'#22c55e', tension:0.4, fill:false, yAxisID:'y' }
            ]
          },
          options: { responsive:true, maintainAspectRatio:false,
            plugins:{ legend:{ labels:{ color:'#c9d1d9', font:{size:11} } } },
            scales:{
              x:{ ticks:{color:'#7d8590'}, grid:{color:'rgba(255,255,255,0.05)'} },
              y:{ ticks:{color:'#7d8590', callback:v=>'NT$'+v.toLocaleString()}, grid:{color:'rgba(255,255,255,0.05)'} }
            }
          }
        });
      }

      // -- Chart 2: Pie --
      const pieCtx = document.getElementById('rpt-pie-chart');
      const totKWaste = rows.reduce((s,r)=>s+r.kitchenWaste,0);
      const totLWaste = rows.reduce((s,r)=>s+r.leftoverCost,0);
      const netCost   = Math.max(0, totCost - totKWaste - totLWaste);
      if (pieCtx) {
        this._charts.pie = new Chart(pieCtx, {
          type: 'doughnut',
          data: {
            labels: ['有效進貨','廚餘','剩食'],
            datasets:[{ data:[netCost, totKWaste, totLWaste],
              backgroundColor:['rgba(56,189,248,0.7)','rgba(239,68,68,0.7)','rgba(251,113,133,0.7)'],
              borderColor:['#38bdf8','#ef4444','#fb7185'], borderWidth:2 }]
          },
          options: { responsive:true, maintainAspectRatio:false,
            plugins:{ legend:{ position:'bottom', labels:{ color:'#c9d1d9', font:{size:11}, padding:12 } } }
          }
        });
      }

      // -- Top wasted ingredients --
      const ingWasteMap = {};
      wasteSnap.forEach(doc => {
        const d = doc.data();
        if (!ingWasteMap[d.ingredientName]) ingWasteMap[d.ingredientName] = { cost:0, weight:0 };
        ingWasteMap[d.ingredientName].cost   += d.wasteCost||0;
        ingWasteMap[d.ingredientName].weight += d.weight||0;
      });
      const topWaste = Object.entries(ingWasteMap).sort((a,b)=>b[1].cost-a[1].cost).slice(0,5);
      const topWasteEl = document.getElementById('rpt-top-waste');
      if (topWaste.length === 0) {
        topWasteEl.innerHTML = u.emptyHTML('bi-stars', '此區間無廚餘記錄');
      } else {
        const maxW = topWaste[0][1].cost || 1;
        topWasteEl.innerHTML = topWaste.map(([name, d], i) => `
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="text-muted fw-700" style="width:20px;font-size:.8rem;">#${i+1}</div>
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between mb-1">
                <span>${name}</span>
                <span class="waste-cost-value">${u.formatCurrency(d.cost)}</span>
              </div>
              <div class="progress" style="height:5px;background:var(--bg-input);">
                <div class="progress-bar bg-danger" style="width:${(d.cost/maxW*100).toFixed(0)}%"></div>
              </div>
              <div class="text-muted" style="font-size:.7rem;">${d.weight.toFixed(0)}g 廚餘</div>
            </div>
          </div>`).join('');
      }

      // -- Top leftover meals --
      const mealLeftMap = {};
      leftoverSnap.forEach(doc => {
        const d = doc.data();
        if (!mealLeftMap[d.mealName]) mealLeftMap[d.mealName] = { cost:0, qty:0 };
        mealLeftMap[d.mealName].cost += d.leftoverCost||0;
        mealLeftMap[d.mealName].qty  += d.quantity||0;
      });
      const topLeft = Object.entries(mealLeftMap).sort((a,b)=>b[1].cost-a[1].cost).slice(0,5);
      const topLeftEl = document.getElementById('rpt-top-leftover');
      if (topLeft.length === 0) {
        topLeftEl.innerHTML = u.emptyHTML('bi-stars', '此區間無剩食記錄');
      } else {
        const maxL = topLeft[0][1].cost || 1;
        topLeftEl.innerHTML = topLeft.map(([name, d], i) => `
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="text-muted fw-700" style="width:20px;font-size:.8rem;">#${i+1}</div>
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between mb-1">
                <span>${name}</span>
                <span class="waste-cost-value">${u.formatCurrency(d.cost)}</span>
              </div>
              <div class="progress" style="height:5px;background:var(--bg-input);">
                <div class="progress-bar" style="width:${(d.cost/maxL*100).toFixed(0)}%;background:var(--color-pink,'#fb7185');"></div>
              </div>
              <div class="text-muted" style="font-size:.7rem;">${d.qty} 份剩食</div>
            </div>
          </div>`).join('');
      }

      // -- Daily detail table --
      const tableEl = document.getElementById('rpt-daily-table');
      if (rows.length === 0) {
        tableEl.innerHTML = u.emptyHTML('bi-bar-chart', '此期間無任何資料');
      } else {
        tableEl.innerHTML = `
          <div class="app-table-wrapper">
            <table class="app-table">
              <thead><tr>
                <th>日期</th><th>營收</th><th>進貨成本</th><th>廚餘成本</th><th>剩食成本</th><th>浪費率</th><th>毛利</th>
              </tr></thead>
              <tbody>
                ${rows.map(r => `<tr>
                  <td>${u.formatDate(r.date)}</td>
                  <td class="cost-value">${u.formatCurrency(r.revenue)}</td>
                  <td class="text-muted">${u.formatCurrency(r.cost)}</td>
                  <td style="color:var(--color-danger);">${u.formatCurrency(r.kitchenWaste)}</td>
                  <td style="color:var(--color-pink,'#fb7185');">${u.formatCurrency(r.leftoverCost)}</td>
                  <td>
                    <span style="color:${r.wasteRate>30?'var(--color-danger)':r.wasteRate>15?'var(--accent)':'var(--color-success)'};">
                      ${r.wasteRate.toFixed(1)}%
                    </span>
                  </td>
                  <td style="color:${r.profit>=0?'var(--color-success)':'var(--color-danger)'};font-weight:700;">
                    ${u.formatCurrency(r.profit)}
                  </td>
                </tr>`).join('')}
              </tbody>
              <tfoot>
                <tr class="report-highlight">
                  <td>合計</td>
                  <td>${u.formatCurrency(totRev)}</td>
                  <td>${u.formatCurrency(totCost)}</td>
                  <td>${u.formatCurrency(totKWaste)}</td>
                  <td>${u.formatCurrency(totLWaste)}</td>
                  <td>${avgRate.toFixed(1)}%</td>
                  <td>${u.formatCurrency(totPro)}</td>
                </tr>
              </tfoot>
            </table>
          </div>`;
      }
    } catch(e) {
      window.App.utils.showToast('報表計算失敗：' + e.message, 'danger');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i class="bi bi-search"></i> 查詢';
    }
  }
};
