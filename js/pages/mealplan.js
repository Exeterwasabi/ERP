/* mealplan.js - 菜單規劃（合併餐點管理 + 配方管理） */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.mealplan = {
  _ings: [],
  _editing: null, // date string being edited, or null for list view

  render() {
    const u = window.App.utils;
    const today = u.today();
    return `
    <div class="fade-in-up">
      <div class="page-header">
        <h1 class="page-title"><i class="bi bi-calendar-plus me-2" style="color:var(--accent)"></i>菜單規劃</h1>
        <p class="page-subtitle">設定每日餐點、配菜與採用食材，資料自動同步至每日菜單查詢</p>
      </div>

      <!-- List View -->
      <div id="mp-list-view">
        <div class="app-card mb-4">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex gap-2 align-items-center flex-wrap">
              <input type="date" id="mp-filter-start" class="form-control form-control-sm" value="${u.daysAgo(14)}" style="width:140px;">
              <span class="text-muted">~</span>
              <input type="date" id="mp-filter-end" class="form-control form-control-sm" value="${today}" style="width:140px;">
              <button class="btn-ghost btn-sm" id="mp-filter-btn"><i class="bi bi-search"></i> 查詢</button>
            </div>
            <button class="btn-accent" id="mp-add-btn">
              <i class="bi bi-plus-circle"></i> 新增菜單
            </button>
          </div>
        </div>
        <div id="mp-list-content">${u.loadingHTML('載入菜單列表...')}</div>
      </div>

      <!-- Edit View -->
      <div id="mp-edit-view" style="display:none;">
        <div class="app-card mb-3">
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-0" id="mp-edit-title" style="color:var(--accent);"><i class="bi bi-pencil-square me-2"></i>新增/編輯菜單</h5>
            <button class="btn-ghost" id="mp-back-btn"><i class="bi bi-arrow-left me-1"></i>返回列表</button>
          </div>
        </div>

        <!-- Date -->
        <div class="app-card mb-3">
          <div class="row g-3 align-items-center">
            <div class="col-md-4">
              <label class="form-label">菜單日期 <span style="color:var(--color-danger);">*</span></label>
              <input type="date" id="mp-date" class="form-control">
            </div>
          </div>
        </div>

        <!-- Tabs -->
        <div class="app-tabs mb-3" id="mp-tabs">
          <button class="app-tab active" data-tab="lunch">🌞 午餐</button>
          <button class="app-tab" data-tab="dinner">🌙 晚餐</button>
          <button class="app-tab" data-tab="sides">🍱 配菜 / 湯 / 飲料</button>
        </div>

        <!-- Lunch Tab -->
        <div class="mp-tab-content" id="mp-tab-lunch">
          <div class="row g-3">
            <div class="col-md-6">
              <div class="app-card h-100">
                <div class="app-card-title mb-3"><span style="color:var(--accent);font-weight:700;">A</span> 主食一</div>
                <label class="form-label">菜品名稱</label>
                <input type="text" id="mp-lunchA" class="form-control mb-3" placeholder="例：日式豬排定食">
                <label class="form-label">採用食材</label>
                <div id="mp-lunchA-ings" class="mb-2"></div>
                <button class="btn-ghost btn-sm w-100" onclick="window.App.Pages.mealplan.addIngRow('lunchA')">
                  <i class="bi bi-plus"></i> 新增食材
                </button>
              </div>
            </div>
            <div class="col-md-6">
              <div class="app-card h-100">
                <div class="app-card-title mb-3"><span style="color:var(--color-info);font-weight:700;">B</span> 主食二</div>
                <label class="form-label">菜品名稱</label>
                <input type="text" id="mp-lunchB" class="form-control mb-3" placeholder="例：奶油雞腿義大利麵">
                <label class="form-label">採用食材</label>
                <div id="mp-lunchB-ings" class="mb-2"></div>
                <button class="btn-ghost btn-sm w-100" onclick="window.App.Pages.mealplan.addIngRow('lunchB')">
                  <i class="bi bi-plus"></i> 新增食材
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Dinner Tab -->
        <div class="mp-tab-content" id="mp-tab-dinner" style="display:none;">
          <div class="app-card">
            <div class="app-card-title mb-3">晚餐主菜</div>
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label">菜品名稱</label>
                <input type="text" id="mp-dinner" class="form-control" placeholder="例：港式蔥油雞撈丁">
              </div>
              <div class="col-md-6">
                <label class="form-label">晚餐配菜</label>
                <input type="text" id="mp-dinnerSide" class="form-control" placeholder="例：生菜沙拉 荷包蛋">
              </div>
              <div class="col-md-6">
                <label class="form-label">晚餐湯品</label>
                <input type="text" id="mp-dinnerSoup" class="form-control" placeholder="例：洋蔥濃湯">
              </div>
            </div>
            <label class="form-label">採用食材</label>
            <div id="mp-dinner-ings" class="mb-2"></div>
            <button class="btn-ghost btn-sm" onclick="window.App.Pages.mealplan.addIngRow('dinner')">
              <i class="bi bi-plus"></i> 新增食材
            </button>
          </div>
        </div>

        <!-- Sides Tab -->
        <div class="mp-tab-content" id="mp-tab-sides" style="display:none;">
          <div class="app-card">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">配菜一</label>
                <input type="text" id="mp-side1" class="form-control" placeholder="例：炒花椰菜">
              </div>
              <div class="col-md-6">
                <label class="form-label">配菜二</label>
                <input type="text" id="mp-side2" class="form-control" placeholder="例：洋蔥炒蛋">
              </div>
              <div class="col-md-6">
                <label class="form-label">湯品</label>
                <input type="text" id="mp-soup" class="form-control" placeholder="例：玉米濃湯">
              </div>
              <div class="col-md-6">
                <label class="form-label">附餐飲料</label>
                <input type="text" id="mp-drink" class="form-control" placeholder="例：綠茶">
              </div>
            </div>
          </div>
        </div>

        <!-- Save -->
        <div class="mt-3 text-end">
          <button class="btn-ghost me-2" id="mp-cancel-btn">取消</button>
          <button class="btn-accent" id="mp-save-btn">
            <i class="bi bi-floppy"></i> 儲存菜單
          </button>
        </div>
      </div>
    </div>`;
  },

  async init() {
    this._ings = await window.App.utils.getIngredients();
    this._editing = null;

    document.getElementById('mp-filter-btn').addEventListener('click', () => this.loadList());
    document.getElementById('mp-add-btn').addEventListener('click', () => this.openEdit(null));
    document.getElementById('mp-back-btn').addEventListener('click', () => this.showList());
    document.getElementById('mp-cancel-btn').addEventListener('click', () => this.showList());
    document.getElementById('mp-save-btn').addEventListener('click', () => this.saveMenu());

    // Tabs
    document.querySelectorAll('#mp-tabs .app-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#mp-tabs .app-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.mp-tab-content').forEach(el => el.style.display = 'none');
        document.getElementById(`mp-tab-${btn.dataset.tab}`).style.display = '';
      });
    });

    await this.loadList();
  },

  async loadList() {
    const u   = window.App.utils;
    const el  = document.getElementById('mp-list-content');
    const start = document.getElementById('mp-filter-start')?.value || u.daysAgo(14);
    const end   = document.getElementById('mp-filter-end')?.value   || u.today();
    el.innerHTML = u.loadingHTML();
    try {
      const snap = await window.db.collection('dailyMenu')
        .where('date', '>=', start)
        .where('date', '<=', end)
        .get();
      if (snap.empty) {
        el.innerHTML = `
          ${u.emptyHTML('bi-calendar-x', `${u.formatDate(start)} ~ ${u.formatDate(end)} 無菜單資料`)}
          <div class="text-center mt-2"><button class="btn-accent" onclick="window.App.Pages.mealplan.openEdit(null)"><i class="bi bi-plus-circle me-1"></i>新增菜單</button></div>`;
        return;
      }
      const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a,b) => b.date.localeCompare(a.date));
      const dayLabels = ['日','一','二','三','四','五','六'];
      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr>
              <th>日期</th><th>主食一A</th><th>主食二B</th><th>晚餐主菜</th><th>配菜/湯</th><th>操作</th>
            </tr></thead>
            <tbody>
              ${rows.map(r => {
                const wd = new Date(r.date+'T00:00:00').getDay();
                return `<tr>
                  <td><span style="color:var(--accent);font-weight:700;">${u.formatDate(r.date)}</span><br><span class="text-muted" style="font-size:.72rem;">（${dayLabels[wd]}）</span></td>
                  <td>${r.lunchA||'<span class="text-muted">—</span>'}</td>
                  <td>${r.lunchB||'<span class="text-muted">—</span>'}</td>
                  <td>${r.dinner||'<span class="text-muted">無晚餐</span>'}</td>
                  <td class="text-muted small">${[r.side1,r.side2,r.soup,r.drink].filter(Boolean).join(' / ')||'—'}</td>
                  <td>
                    <button class="btn-icon-sm" onclick="window.App.Pages.mealplan.openEdit('${r.id}')" title="編輯">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn-icon-sm del" onclick="window.App.Pages.mealplan.deleteMenu('${r.id}')" title="刪除">
                      <i class="bi bi-trash3"></i>
                    </button>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;
    } catch(e) {
      el.innerHTML = `<div class="app-alert app-alert-danger m-3">載入失敗：${e.message}</div>`;
    }
  },

  showList() {
    document.getElementById('mp-list-view').style.display = '';
    document.getElementById('mp-edit-view').style.display = 'none';
    this._editing = null;
  },

  showEdit() {
    document.getElementById('mp-list-view').style.display = 'none';
    document.getElementById('mp-edit-view').style.display = '';
  },

  _ingRows: { lunchA:[], lunchB:[], dinner:[] },
  _ingRowId: 0,

  addIngRow(slot, data = {}) {
    const id   = ++this._ingRowId;
    const u    = window.App.utils;
    this._ingRows[slot] = this._ingRows[slot] || [];
    this._ingRows[slot].push({ id, ingredientId: data.ingredientId||'', amount: data.amount||0 });
    const container = document.getElementById(`mp-${slot}-ings`);
    const div = document.createElement('div');
    div.className = 'mp-ing-row d-flex gap-2 align-items-center mb-2';
    div.id = `mp-ing-${id}`;
    div.innerHTML = `
      <select class="form-select form-select-sm" id="mp-ing-sel-${id}">
        ${this._ings.map(ing => `<option value="${ing.id}" ${ing.id===data.ingredientId?'selected':''}>${ing.name}</option>`).join('')}
      </select>
      <div class="input-group input-group-sm" style="max-width:120px;">
        <input type="number" class="form-control" id="mp-ing-amt-${id}" value="${data.amount||''}" placeholder="用量" min="0">
        <span class="input-group-text">單位</span>
      </div>
      <button class="btn-icon-sm del" onclick="window.App.Pages.mealplan.removeIngRow(${id},'${slot}')">
        <i class="bi bi-x-lg"></i>
      </button>`;
    container.appendChild(div);
  },

  removeIngRow(id, slot) {
    const idx = (this._ingRows[slot]||[]).findIndex(r => r.id === id);
    if (idx > -1) this._ingRows[slot].splice(idx, 1);
    const el = document.getElementById(`mp-ing-${id}`);
    if (el) el.remove();
  },

  async openEdit(docId) {
    const u = window.App.utils;
    // Reset
    this._ingRows = { lunchA:[], lunchB:[], dinner:[] };
    ['mp-lunchA-ings','mp-lunchB-ings','mp-dinner-ings'].forEach(id => {
      const el = document.getElementById(id); if(el) el.innerHTML='';
    });
    ['mp-lunchA','mp-lunchB','mp-dinner','mp-side1','mp-side2','mp-soup','mp-drink','mp-dinnerSide','mp-dinnerSoup'].forEach(id => {
      const el = document.getElementById(id); if(el) el.value='';
    });

    if (docId) {
      this._editing = docId;
      document.getElementById('mp-edit-title').innerHTML = '<i class="bi bi-pencil-square me-2"></i>編輯菜單';
      try {
        const doc = await window.db.collection('dailyMenu').doc(docId).get();
        const m   = doc.data();
        document.getElementById('mp-date').value = m.date||'';
        document.getElementById('mp-lunchA').value = m.lunchA||'';
        document.getElementById('mp-lunchB').value = m.lunchB||'';
        document.getElementById('mp-dinner').value = m.dinner||'';
        document.getElementById('mp-side1').value = m.side1||'';
        document.getElementById('mp-side2').value = m.side2||'';
        document.getElementById('mp-soup').value = m.soup||'';
        document.getElementById('mp-drink').value = m.drink||'';
        document.getElementById('mp-dinnerSide').value = m.dinnerSide||'';
        document.getElementById('mp-dinnerSoup').value = m.dinnerSoup||'';
        (m.lunchARecipe||[]).forEach(item => this.addIngRow('lunchA', item));
        (m.lunchBRecipe||[]).forEach(item => this.addIngRow('lunchB', item));
        (m.dinnerRecipe||[]).forEach(item => this.addIngRow('dinner', item));
      } catch(e) { u.showToast('載入失敗：'+e.message,'danger'); return; }
    } else {
      this._editing = null;
      document.getElementById('mp-edit-title').innerHTML = '<i class="bi bi-pencil-square me-2"></i>新增菜單';
      document.getElementById('mp-date').value = u.today();
    }

    // Reset to lunch tab
    document.querySelectorAll('#mp-tabs .app-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('#mp-tabs .app-tab')[0]?.classList.add('active');
    document.querySelectorAll('.mp-tab-content').forEach(el => el.style.display = 'none');
    const lt = document.getElementById('mp-tab-lunch'); if(lt) lt.style.display='';

    this.showEdit();
  },

  async saveMenu() {
    const u    = window.App.utils;
    const date = document.getElementById('mp-date').value;
    if (!date) { u.showToast('請選擇日期','danger'); return; }
    const btn  = document.getElementById('mp-save-btn');
    btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';

    // Collect ingredient rows
    const readIngRows = (slot) => {
      return (this._ingRows[slot]||[]).map(row => {
        const selEl = document.getElementById(`mp-ing-sel-${row.id}`);
        const amtEl = document.getElementById(`mp-ing-amt-${row.id}`);
        const ing = this._ings.find(i => i.id === selEl?.value);
        return {
          ingredientId: selEl?.value||'',
          ingredientName: ing?.name||'',
          amount: parseFloat(amtEl?.value)||0
        };
      }).filter(r => r.ingredientId && r.amount > 0);
    };

    const lunchA = document.getElementById('mp-lunchA').value.trim();
    const lunchB = document.getElementById('mp-lunchB').value.trim();
    const dinner = document.getElementById('mp-dinner').value.trim();
    const side1  = document.getElementById('mp-side1').value.trim();
    const side2  = document.getElementById('mp-side2').value.trim();
    const soup   = document.getElementById('mp-soup').value.trim();
    const drink  = document.getElementById('mp-drink').value.trim();
    const dinnerSide = document.getElementById('mp-dinnerSide').value.trim();
    const dinnerSoup = document.getElementById('mp-dinnerSoup').value.trim();
    const terms  = [lunchA,lunchB,dinner,side1,side2,soup,drink,dinnerSide,dinnerSoup].filter(Boolean);

    const payload = {
      date, lunchA, lunchB, dinner,
      side1, side2, soup, drink, dinnerSide, dinnerSoup,
      lunchARecipe: readIngRows('lunchA'),
      lunchBRecipe: readIngRows('lunchB'),
      dinnerRecipe: readIngRows('dinner'),
      searchTerms: terms,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
      if (this._editing) {
        await window.db.collection('dailyMenu').doc(this._editing).update(payload);
      } else {
        payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        await window.db.collection('dailyMenu').add(payload);
      }
      u.showToast('菜單已儲存');
      this.showList();
      await this.loadList();
    } catch(e) {
      u.showToast('儲存失敗：'+e.message,'danger');
    } finally {
      btn.disabled = false; btn.innerHTML = '<i class="bi bi-floppy"></i> 儲存菜單';
    }
  },

  async deleteMenu(id) {
    const ok = await window.App.utils.confirmDelete('確定刪除此菜單？');
    if (!ok) return;
    await window.db.collection('dailyMenu').doc(id).delete();
    window.App.utils.showToast('菜單已刪除');
    await this.loadList();
  }
};
