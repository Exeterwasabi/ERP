/* menu.js - 每日菜單查詢 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.menu = {
  render() {
    const today = window.App.utils.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-calendar-week me-2" style="color:var(--accent)"></i>每日菜單查詢</h1>
        <p class="page-subtitle">依日期或菜名搜尋 114 學年度第二學期餐點表</p>
      </div>

      <!-- Search Card -->
      <div class="app-card mb-4">
        <div class="row g-3 align-items-end">
          <div class="col-md-4">
            <label class="form-label">依日期查詢</label>
            <input type="date" id="menu-date-input" class="form-control" value="${today}">
          </div>
          <div class="col-md-5">
            <label class="form-label">依菜名搜尋（輸入料理關鍵字）</label>
            <div class="input-group">
              <span class="input-group-text"><i class="bi bi-search"></i></span>
              <input type="text" id="menu-search-input" class="form-control" placeholder="例：炸雞、豬排、海鮮...">
            </div>
          </div>
          <div class="col-md-3">
            <div class="d-flex gap-2">
              <button class="btn-accent flex-grow-1" id="menu-date-btn">
                <i class="bi bi-calendar3"></i> 日期查詢
              </button>
              <button class="btn-outline-accent flex-grow-1" id="menu-search-btn">
                <i class="bi bi-search"></i> 搜尋
              </button>
            </div>
          </div>
        </div>

        <!-- Quick week buttons -->
        <div class="mt-3 d-flex flex-wrap gap-1">
          <span class="text-muted small me-2 align-self-center">快速切換週別：</span>
          <button class="btn-ghost btn-sm" onclick="window.App.Pages.menu.loadWeek('2026-03-02','2026-03-06')">3/2-3/6</button>
          <button class="btn-ghost btn-sm" onclick="window.App.Pages.menu.loadWeek('2026-03-09','2026-03-13')">3/9-3/13</button>
          <button class="btn-ghost btn-sm" onclick="window.App.Pages.menu.loadWeek('2026-03-16','2026-03-20')">3/16-3/20</button>
          <button class="btn-ghost btn-sm" onclick="window.App.Pages.menu.loadWeek('2026-03-23','2026-03-27')">3/23-3/27</button>
          <button class="btn-ghost btn-sm" onclick="window.App.Pages.menu.loadWeek('2026-04-07','2026-04-10')">4/7-4/10</button>
        </div>
      </div>

      <!-- Results -->
      <div id="menu-results">${window.App.utils.loadingHTML('載入菜單資料...')}</div>
    </div>`;
  },

  async init() {
    await this.loadWeek('2026-03-09', '2026-03-13'); // Default: first full week

    document.getElementById('menu-date-btn').addEventListener('click', () => {
      const d = document.getElementById('menu-date-input').value;
      if (d) this.loadByDate(d);
    });
    document.getElementById('menu-search-btn').addEventListener('click', () => {
      const q = document.getElementById('menu-search-input').value.trim();
      if (q) this.searchByName(q);
    });
    document.getElementById('menu-search-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const q = document.getElementById('menu-search-input').value.trim();
        if (q) this.searchByName(q);
      }
    });
    document.getElementById('menu-date-input').addEventListener('change', () => {
      const d = document.getElementById('menu-date-input').value;
      if (d) this.loadByDate(d);
    });
  },

  async loadByDate(date) {
    const el = document.getElementById('menu-results');
    el.innerHTML = window.App.utils.loadingHTML();
    try {
      const snap = await window.db.collection('dailyMenu').where('date', '==', date).get();
      if (snap.empty) {
        el.innerHTML = `<div class="app-alert app-alert-info"><i class="bi bi-info-circle"></i> ${window.App.utils.formatDate(date)} 沒有菜單資料</div>`;
        return;
      }
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      el.innerHTML = `<div class="row g-3">${docs.map(m => this.renderMenuCard(m)).join('')}</div>`;
      // Load sales for this date
      this.loadSalesForDates(docs.map(d => d.date));
    } catch(e) {
      el.innerHTML = `<div class="app-alert app-alert-danger"><i class="bi bi-exclamation-triangle"></i> ${e.message}</div>`;
    }
  },

  async loadWeek(start, end) {
    const el = document.getElementById('menu-results');
    el.innerHTML = window.App.utils.loadingHTML();
    try {
      const snap = await window.db.collection('dailyMenu')
        .where('date', '>=', start)
        .where('date', '<=', end)
        .orderBy('date')
        .get();
      if (snap.empty) {
        el.innerHTML = window.App.utils.emptyHTML('bi-calendar-x', '此週無菜單資料');
        return;
      }
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      el.innerHTML = `<div class="row g-3">${docs.map(m => this.renderMenuCard(m)).join('')}</div>`;
      this.loadSalesForDates(docs.map(d => d.date));
    } catch(e) {
      el.innerHTML = `<div class="app-alert app-alert-danger"><i class="bi bi-exclamation-triangle"></i> ${e.message}</div>`;
    }
  },

  async searchByName(keyword) {
    const el = document.getElementById('menu-results');
    el.innerHTML = window.App.utils.loadingHTML(`搜尋「${keyword}」中...`);
    try {
      // Query searchTerms array-contains - we need to check all terms
      // Firestore doesn't support substring search, so we query all docs and filter client-side
      const snap = await window.db.collection('dailyMenu').orderBy('date').get();
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const matched = all.filter(m =>
        [m.lunchA, m.lunchB, m.dinner, m.side1, m.side2, m.soup, m.drink, m.dinnerSide, m.dinnerSoup]
          .some(v => v && v.includes(keyword))
      );
      if (matched.length === 0) {
        el.innerHTML = `<div class="app-alert app-alert-info"><i class="bi bi-search"></i> 找不到包含「${keyword}」的菜單</div>`;
        return;
      }
      el.innerHTML = `
        <div class="app-alert app-alert-success mb-3"><i class="bi bi-check-circle"></i> 找到 ${matched.length} 天的菜單含有「${keyword}」</div>
        <div class="row g-3">${matched.map(m => this.renderMenuCard(m, keyword)).join('')}</div>`;
      this.loadSalesForDates(matched.map(d => d.date));
    } catch(e) {
      el.innerHTML = `<div class="app-alert app-alert-danger"><i class="bi bi-exclamation-triangle"></i> ${e.message}</div>`;
    }
  },

  renderMenuCard(m, highlight = '') {
    const u = window.App.utils;
    const hl = (txt) => {
      if (!txt) return '<span class="text-muted">—</span>';
      if (highlight && txt.includes(highlight)) {
        return txt.replace(highlight, `<mark style="background:rgba(245,158,11,.3);color:var(--accent);border-radius:3px;padding:0 2px;">${highlight}</mark>`);
      }
      return txt;
    };
    const dayLabels = ['日','一','二','三','四','五','六'];
    const d = new Date(m.date + 'T00:00:00');
    const dayLabel = `（${dayLabels[d.getDay()]}）`;

    return `
    <div class="col-12 col-md-6 col-xl-4">
      <div class="app-card h-100">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <div>
            <div class="fw-700" style="color:var(--accent);font-size:1rem;">${u.formatDate(m.date)} ${dayLabel}</div>
          </div>
          <span class="badge-custom badge-muted" id="menu-sales-badge-${m.date}">載入銷售...</span>
        </div>

        <div class="menu-section mb-3">
          <div class="section-label mb-2" style="font-size:.68rem;font-weight:700;color:var(--text-dim);text-transform:uppercase;letter-spacing:.06em;">🌞 午 餐</div>
          <div class="menu-row">
            <span class="menu-type">主食一 A</span>
            <span class="menu-dish">${hl(m.lunchA)}</span>
          </div>
          <div class="menu-row">
            <span class="menu-type">主食二 B</span>
            <span class="menu-dish">${hl(m.lunchB)}</span>
          </div>
          ${m.side1 ? `<div class="menu-row"><span class="menu-type">配菜一</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.side1)}</span></div>` : ''}
          ${m.side2 ? `<div class="menu-row"><span class="menu-type">配菜二</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.side2)}</span></div>` : ''}
          ${m.soup  ? `<div class="menu-row"><span class="menu-type">湯品</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.soup)}</span></div>` : ''}
          ${m.drink ? `<div class="menu-row"><span class="menu-type">飲料</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.drink)}</span></div>` : ''}
        </div>

        ${m.dinner ? `
        <div class="menu-section">
          <div class="section-label mb-2" style="font-size:.68rem;font-weight:700;color:var(--text-dim);text-transform:uppercase;letter-spacing:.06em;">🌙 晚 餐</div>
          <div class="menu-row">
            <span class="menu-type">主菜</span>
            <span class="menu-dish">${hl(m.dinner)}</span>
          </div>
          ${m.dinnerSide ? `<div class="menu-row"><span class="menu-type">配菜</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.dinnerSide)}</span></div>` : ''}
          ${m.dinnerSoup ? `<div class="menu-row"><span class="menu-type">湯品</span><span class="menu-dish text-muted" style="font-size:.82rem;">${hl(m.dinnerSoup)}</span></div>` : ''}
        </div>` : `<div class="text-muted small"><i class="bi bi-moon me-1"></i>今日無晚餐</div>`}
      </div>
    </div>`;
  },

  async loadSalesForDates(dates) {
    if (!dates || dates.length === 0) return;
    const u = window.App.utils;
    try {
      for (const date of dates) {
        const snap = await window.db.collection('sales').where('date', '==', date).get();
        let total = 0;
        snap.forEach(doc => {
          const d = doc.data();
          total += (d.price || 0) * (d.quantity || 0);
        });
        const badge = document.getElementById(`menu-sales-badge-${date}`);
        if (badge) {
          badge.className = 'badge-custom badge-success';
          badge.textContent = `營收 ${u.formatCurrency(total)}`;
        }
      }
    } catch(e) { /* silent */ }
  }
};

/* Extra CSS for menu cards */
const menuStyle = document.createElement('style');
menuStyle.textContent = `
  .menu-row { display:flex; align-items:flex-start; gap:8px; padding:4px 0; border-bottom:1px solid rgba(255,255,255,.04); }
  .menu-row:last-child { border-bottom:none; }
  .menu-type { font-size:.68rem; font-weight:600; color:var(--accent); min-width:52px; flex-shrink:0; padding-top:2px; }
  .menu-dish { font-size:.88rem; color:var(--text-primary); line-height:1.4; flex:1; }
  .menu-section { padding:12px; background:var(--bg-input); border-radius:var(--radius-sm); border:1px solid var(--border-color); }
`;
document.head.appendChild(menuStyle);
