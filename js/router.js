/**
 * router.js - SPA 路由與應用程式初始化
 */
window.App = window.App || {};

window.App.router = {
  _currentPage: null,

  pageConfig: {
    menu:        { title: '每日菜單查詢', navId: 'menu'       },
    dashboard:   { title: '今日總覽',  navId: 'dashboard'   },
    ingredients: { title: '食材管理',  navId: 'ingredients' },
    mealplan:    { title: '菜單規劃',  navId: 'mealplan'    },
    purchase:    { title: '採購進貨',  navId: 'purchase'    },
    inventory:   { title: '庫存管理',  navId: 'inventory'   },
    sales:       { title: '銷售記錄',  navId: 'sales'       },
    waste:       { title: '廚餘/剩食', navId: 'waste'       },
    stocktake:   { title: '盤點作業',  navId: 'stocktake'   },
    reports:     { title: '分析報表',  navId: 'reports'     },
  },

  async navigate(page) {
    const pageModule = window.App.Pages[page];
    if (!pageModule) {
      console.error('[Router] Page not found:', page);
      return;
    }
    this._currentPage = page;
    const config = this.pageConfig[page] || { title: page };

    // Update active nav links
    document.querySelectorAll('[data-page]').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });

    // Update topbar title
    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = config.title;

    // Render page
    const content = document.getElementById('page-content');
    if (content) {
      content.innerHTML = pageModule.render();
      // Scroll to top
      content.scrollTop = 0;
      window.scrollTo(0, 0);
    }

    // Init page async
    await pageModule.init();

    // Close mobile sidebar if open
    this.closeMobileSidebar();
  },

  closeMobileSidebar() {
    const sidebar  = document.getElementById('sidebar');
    const overlay  = document.getElementById('sidebar-overlay');
    if (sidebar)  sidebar.classList.remove('mobile-open');
    if (overlay)  overlay.classList.remove('active');
  },

  openMobileSidebar() {
    const sidebar  = document.getElementById('sidebar');
    const overlay  = document.getElementById('sidebar-overlay');
    if (sidebar)  sidebar.classList.add('mobile-open');
    if (overlay)  overlay.classList.add('active');
  },

  toggleSidebarCollapse() {
    const sidebar   = document.getElementById('sidebar');
    const mainArea  = document.querySelector('.main-area');
    const isCollapsed = sidebar.classList.toggle('collapsed');
    if (mainArea) mainArea.classList.toggle('sidebar-collapsed', isCollapsed);
    try { localStorage.setItem('sidebar-collapsed', isCollapsed); } catch(e) {}
  },

  updateDate() {
    const now = new Date();
    const opts = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    const str  = now.toLocaleDateString('zh-TW', opts);
    const el1  = document.getElementById('sidebar-date');
    const el2  = document.getElementById('topbar-date');
    if (el1) el1.textContent = str;
    if (el2) el2.textContent = str;
  },

  init() {
    // Restore sidebar collapse state
    try {
      if (localStorage.getItem('sidebar-collapsed') === 'true') {
        const sidebar  = document.getElementById('sidebar');
        const mainArea = document.querySelector('.main-area');
        if (sidebar)  sidebar.classList.add('collapsed');
        if (mainArea) mainArea.classList.add('sidebar-collapsed');
      }
    } catch(e) {}

    // Update date
    this.updateDate();
    setInterval(() => this.updateDate(), 60000);

    // Sidebar nav links
    document.querySelectorAll('[data-page]').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.dataset.page;
        if (page) this.navigate(page);
      });
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', () => this.openMobileSidebar());
    }

    // Sidebar overlay click (close)
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
      overlay.addEventListener('click', () => this.closeMobileSidebar());
    }

    // Sidebar collapse toggle (desktop)
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => this.toggleSidebarCollapse());
    }

    // Navigate to dashboard on load
    this.navigate('dashboard');
  }
};

// Bootstrap the app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  if (window.snapshotReady) await window.snapshotReady;
  // Wait for Firebase to be ready
  if (!window.db) {
    console.warn('[App] Firebase db not initialized. Please check firebase-config.js');
    return;
  }
  window.App.router.init();
});
