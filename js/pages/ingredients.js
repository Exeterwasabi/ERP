/* ingredients.js - 食材管理 */
window.App = window.App || {};
window.App.Pages = window.App.Pages || {};

window.App.Pages.ingredients = {
  render() {
    return `
    <div class="fade-in-up">
      <div class="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
        <div>
          <h1 class="page-title"><i class="bi bi-boxes me-2" style="color:var(--accent)"></i>食材管理</h1>
          <p class="page-subtitle">管理所有食材，單位統一使用公克（g）</p>
        </div>
      </div>

      <!-- Add Form -->
      <div class="app-card mb-4">
        <div class="app-card-title mb-3"><i class="bi bi-plus-circle"></i> 新增食材</div>
        <div class="row g-2 align-items-end">
          <div class="col-sm-6 col-md-5">
            <label class="form-label">食材名稱</label>
            <input type="text" id="ing-name" class="form-control" placeholder="例：白米、雞胸肉、青江菜">
          </div>
          <div class="col-sm-4 col-md-3">
            <label class="form-label">單位</label>
            <input type="text" class="form-control" value="g" disabled>
          </div>
          <div class="col-sm-2 col-md-2">
            <label class="form-label">警戒庫存（g）</label>
            <input type="number" id="ing-min-stock" class="form-control" placeholder="0">
          </div>
          <div class="col-sm-12 col-md-2">
            <button class="btn-accent w-100" id="ing-add-btn">
              <i class="bi bi-plus-lg"></i> 新增
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Modal (Custom Overlay for reliable centering) -->
      <div id="ing-edit-overlay" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);align-items:center;justify-content:center;" onclick="window.App.Pages.ingredients.closeEditModal(event)">
        <div class="app-card" style="width:100%;max-width:440px;margin:16px;position:relative;" onclick="event.stopPropagation()">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="mb-0" style="color:var(--accent);"><i class="bi bi-pencil-square me-2"></i>編輯食材</h5>
            <button class="btn-icon-sm" onclick="window.App.Pages.ingredients.closeEditModal()"><i class="bi bi-x-lg"></i></button>
          </div>
          <div class="mb-3">
            <label class="form-label">食材名稱</label>
            <input type="text" id="ing-edit-name" class="form-control">
          </div>
          <div class="mb-4">
            <label class="form-label">警戒庫存（g）</label>
            <input type="number" id="ing-edit-min" class="form-control">
          </div>
          <input type="hidden" id="ing-edit-id">
          <div class="d-flex justify-content-end gap-2">
            <button class="btn-ghost" onclick="window.App.Pages.ingredients.closeEditModal()">取消</button>
            <button class="btn-accent" id="ing-save-btn">儲存</button>
          </div>
        </div>
      </div>

      <!-- List -->
      <div class="app-card">
        <div class="app-card-header">
          <div class="app-card-title"><i class="bi bi-list-ul"></i> 食材列表</div>
          <div id="ing-count" class="text-muted small"></div>
        </div>
        <div id="ing-list">${window.App.utils.loadingHTML()}</div>
      </div>
    </div>`;
  },

  async init() {
    await this.loadList();
    document.getElementById('ing-add-btn').addEventListener('click', () => this.addIngredient());
    document.getElementById('ing-name').addEventListener('keydown', e => { if (e.key === 'Enter') this.addIngredient(); });
    document.getElementById('ing-save-btn').addEventListener('click', () => this.saveEdit());
  },

  async loadList() {
    const u = window.App.utils;
    const el = document.getElementById('ing-list');
    const countEl = document.getElementById('ing-count');
    if (!el) return;

    try {
      const ings = await u.getIngredients(true);
      countEl.textContent = `共 ${ings.length} 種食材`;

      if (ings.length === 0) {
        el.innerHTML = u.emptyHTML('bi-boxes', '尚未建立任何食材，請由上方表單新增');
        return;
      }

      el.innerHTML = `
        <div class="app-table-wrapper">
          <table class="app-table">
            <thead><tr>
              <th>#</th><th>食材名稱</th><th>單位</th><th>警戒庫存</th><th>操作</th>
            </tr></thead>
            <tbody>
              ${ings.map((ing, i) => `
                <tr>
                  <td class="text-muted">${i+1}</td>
                  <td><strong>${ing.name}</strong></td>
                  <td><span class="badge-custom badge-muted">g</span></td>
                  <td>${ing.minStock ? ing.minStock + ' g' : '<span class="text-muted">未設定</span>'}</td>
                  <td>
                    <div class="d-flex gap-1">
                      <button class="btn-icon-sm edit" title="編輯" onclick="window.App.Pages.ingredients.openEdit('${ing.id}','${ing.name}',${ing.minStock||0})">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn-icon-sm del" title="刪除" onclick="window.App.Pages.ingredients.deleteIng('${ing.id}','${ing.name}')">
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    } catch (e) {
      el.innerHTML = `<div class="app-alert app-alert-danger m-3"><i class="bi bi-exclamation-triangle"></i> 載入失敗：${e.message}</div>`;
    }
  },

  async addIngredient() {
    const nameEl = document.getElementById('ing-name');
    const minEl  = document.getElementById('ing-min-stock');
    const name   = nameEl.value.trim();
    const u      = window.App.utils;

    if (!name) { u.showToast('請輸入食材名稱', 'danger'); nameEl.focus(); return; }

    try {
      const btn = document.getElementById('ing-add-btn');
      btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
      await window.db.collection('ingredients').add({
        name,
        unit: 'g',
        minStock: parseFloat(minEl.value) || 0,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      u.clearIngredientCache();
      nameEl.value = ''; minEl.value = '';
      u.showToast(`食材「${name}」已新增`);
      await this.loadList();
    } catch(e) {
      window.App.utils.showToast('新增失敗：' + e.message, 'danger');
    } finally {
      const btn = document.getElementById('ing-add-btn');
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="bi bi-plus-lg"></i> 新增'; }
    }
  },

  openEdit(id, name, minStock) {
    document.getElementById('ing-edit-id').value = id;
    document.getElementById('ing-edit-name').value = name;
    document.getElementById('ing-edit-min').value = minStock || '';
    const overlay = document.getElementById('ing-edit-overlay');
    if (overlay) { overlay.style.display = 'flex'; }
    setTimeout(() => document.getElementById('ing-edit-name').focus(), 100);
  },

  closeEditModal(e) {
    // Only close if clicking the overlay background itself
    const overlay = document.getElementById('ing-edit-overlay');
    if (overlay) overlay.style.display = 'none';
  },

  async saveEdit() {
    const id      = document.getElementById('ing-edit-id').value;
    const name    = document.getElementById('ing-edit-name').value.trim();
    const minStock = parseFloat(document.getElementById('ing-edit-min').value) || 0;
    const u       = window.App.utils;
    const btn     = document.getElementById('ing-save-btn');

    if (!name) { u.showToast('食材名稱不可為空', 'danger'); return; }

    try {
      btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
      await window.db.collection('ingredients').doc(id).update({ name, minStock });
      u.clearIngredientCache();
      this.closeEditModal();
      u.showToast('食材已更新');
      await this.loadList();
    } catch(e) {
      u.showToast('更新失敗：' + e.message, 'danger');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '儲存'; }
    }
  },

  async deleteIng(id, name) {
    const confirmed = await window.App.utils.confirmDelete(`確定刪除食材「${name}」？`);
    if (!confirmed) return;
    try {
      await window.db.collection('ingredients').doc(id).delete();
      window.App.utils.clearIngredientCache();
      window.App.utils.showToast(`食材「${name}」已刪除`);
      await this.loadList();
    } catch(e) {
      window.App.utils.showToast('刪除失敗：' + e.message, 'danger');
    }
  }
};
