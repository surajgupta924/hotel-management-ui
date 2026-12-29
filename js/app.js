/**
 * Main Application Controller: Auth, Routing, RBAC Guard, Sidebar & Topbar
 */
window.App = {
  currentUser: null,

  init() {
    this.bindLoginEvents();
    this.bindShellEvents();

    const savedSession = localStorage.getItem('hms_erp_session');
    if (savedSession) {
      const users = Store.get('users') || [];
      const found = users.find(u => u.id === savedSession);
      if (found) {
        this.loginSuccess(found);
        return;
      }
    }
    this.showLogin();
  },

  bindLoginEvents() {
    const form = document.getElementById('login-form');
    const togglePwd = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('login-password');
    const toggleCreds = document.getElementById('toggle-demo-creds');
    const credsList = document.getElementById('demo-creds-list');

    togglePwd.addEventListener('click', () => {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      togglePwd.innerHTML = `<i data-lucide="${isPwd ? 'eye-off' : 'eye'}"></i>`;
      UI.refreshIcons();
    });

    document.getElementById('forgot-password-link').addEventListener('click', (e) => {
      e.preventDefault();
      UI.toast('Demo mode: Use password "demo123" for any account.', 'info');
    });

    toggleCreds.addEventListener('click', () => {
      credsList.classList.toggle('hidden');
    });

    const users = Store.get('users') || [];
    const grid = document.getElementById('demo-creds-grid');
    grid.innerHTML = users.map(u => `
      <button type="button" class="demo-cred-chip" onclick="App.fillDemo('${u.username}')">
        <strong>${u.role}</strong>
        <span>${u.username}</span>
      </button>
    `).join('');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ident = document.getElementById('login-username').value.trim().toLowerCase();
      const pass = pwdInput.value;
      const errBox = document.getElementById('login-error');

      const allUsers = Store.get('users') || [];
      const user = allUsers.find(u =>
        (u.username.toLowerCase() === ident || u.email.toLowerCase() === ident) && u.password === pass
      );

      if (!user) {
        errBox.textContent = 'Invalid username/email or password.';
        errBox.classList.remove('hidden');
        return;
      }
      errBox.classList.add('hidden');
      this.loginSuccess(user);
    });

    UI.refreshIcons();
  },

  fillDemo(username) {
    document.getElementById('login-username').value = username;
    document.getElementById('login-password').value = 'demo123';
    document.getElementById('login-error').classList.add('hidden');
  },

  loginSuccess(user) {
    this.currentUser = user;
    localStorage.setItem('hms_erp_session', user.id);
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    this.renderShell();

    const hash = window.location.hash.replace('#', '') || 'dashboard';
    this.navigate(hash);
  },

  showLogin() {
    this.currentUser = null;
    localStorage.removeItem('hms_erp_session');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-view').classList.remove('hidden');
    UI.refreshIcons();
  },

  bindShellEvents() {
    document.getElementById('btn-logout-sidebar').addEventListener('click', () => this.showLogin());
    document.getElementById('btn-logout-top').addEventListener('click', () => this.showLogin());
    document.getElementById('btn-switch-account').addEventListener('click', () => this.showLogin());

    document.getElementById('profile-menu-btn').addEventListener('click', () => {
      document.getElementById('profile-dropdown').classList.toggle('hidden');
    });

    document.getElementById('btn-notifications').addEventListener('click', () => this.navigate('notifications'));

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      Store.resetDemoData();
      UI.toast('Demo data reset to defaults!', 'success');
      this.navigate('dashboard');
    });

    document.getElementById('modal-close').addEventListener('click', () => UI.closeModal());
    document.getElementById('sidebar-toggle-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-overlay').classList.remove('hidden');
    });
    document.getElementById('sidebar-collapse-btn').addEventListener('click', () => {
      const sb = document.getElementById('sidebar');
      sb.classList.toggle('collapsed');
      const icon = sb.classList.contains('collapsed') ? 'panel-left-open' : 'panel-left-close';
      document.getElementById('sidebar-collapse-btn').innerHTML = `<i data-lucide="${icon}"></i>`;
      UI.refreshIcons();
    });
    document.getElementById('sidebar-search').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('#sidebar-nav .nav-item').forEach(el => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
      });
    });
    document.getElementById('sidebar-close-btn').addEventListener('click', () => this.closeSidebar());
    document.getElementById('sidebar-overlay').addEventListener('click', () => this.closeSidebar());

    window.addEventListener('hashchange', () => {
      if (this.currentUser) {
        const mod = window.location.hash.replace('#', '') || 'dashboard';
        this.navigate(mod);
      }
    });
  },

  closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  },

  renderShell() {
    const u = this.currentUser;
    document.getElementById('sidebar-role-badge').textContent = u.role;
    document.getElementById('profile-name').textContent = u.name;
    document.getElementById('profile-role').textContent = u.role;
    document.getElementById('dd-name').textContent = u.name;
    document.getElementById('dd-email').textContent = u.email;
    document.getElementById('profile-avatar').textContent = u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const resetBtn = document.getElementById('btn-reset-demo');
    if (RBAC.hasPermission(u, 'demo.reset')) resetBtn.classList.remove('hidden');
    else resetBtn.classList.add('hidden');

    const hotels = Store.get('hotels') || [];
    const hotel = hotels.find(h => h.id === u.hotelId);
    if (hotel) {
      document.getElementById('sidebar-hotel-name').textContent = hotel.name;
      document.getElementById('topbar-hotel-label').textContent = hotel.name;
      document.getElementById('topbar-hotel-pill').classList.remove('hidden');
    }

    const notifs = (Store.get('notifications') || []).filter(n => !n.read);
    const badge = document.getElementById('notif-badge');
    if (notifs.length) {
      badge.textContent = notifs.length;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    // Build role-specific sidebar with live count badges
    const items = RBAC.getVisibleNavItems(u);
    const nav = document.getElementById('sidebar-nav');
    const counts = {
      bookings: (Store.get('bookings') || []).filter(b => b.status === 'Confirmed').length,
      housekeeping: (Store.get('housekeepingTasks') || []).filter(t => t.status !== 'Completed').length,
      maintenance: (Store.get('maintenanceOrders') || []).filter(m => m.status !== 'Completed').length,
      restaurant: (Store.get('kitchenOrders') || []).filter(k => k.status !== 'Ready').length,
      notifications: notifs.length
    };
    let lastSection = '';
    nav.innerHTML = items.map(item => {
      let sec = '';
      if (item.section !== lastSection) {
        lastSection = item.section;
        sec = `<div class="nav-section-label">${item.section}</div>`;
      }
      const cnt = counts[item.id] ? `<span class="nav-badge">${counts[item.id]}</span>` : '';
      return `${sec}<a href="#${item.id}" class="nav-item" data-mod="${item.id}" title="${item.label}"><i data-lucide="${item.icon}"></i><span>${item.label}</span>${cnt}</a>`;
    }).join('');

    UI.refreshIcons();
  },

  navigate(moduleId) {
    if (!this.currentUser) return;
    window.location.hash = '#' + moduleId;
    this.closeSidebar();
    document.getElementById('profile-dropdown').classList.add('hidden');

    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.mod === moduleId);
    });

    const navItem = RBAC.NAV_ITEMS.find(n => n.id === moduleId);
    const title = navItem ? navItem.label : 'Module';
    document.getElementById('page-title').textContent = title;
    document.getElementById('page-breadcrumb').textContent = `Home / ${title}`;

    const main = document.getElementById('main-content');

    // Strict RBAC route guard
    if (!RBAC.canAccessModule(this.currentUser, moduleId)) {
      main.innerHTML = UI.renderAccessDenied(title);
      UI.refreshIcons();
      return;
    }

    const u = this.currentUser;
    switch (moduleId) {
      case 'dashboard':
        main.innerHTML = DashboardModule.render(u);
        DashboardModule.afterRender();
        break;
      case 'rooms': main.innerHTML = OperationsModule.renderRooms(u); break;
      case 'bookings': main.innerHTML = OperationsModule.renderBookings(u); break;
      case 'frontdesk': main.innerHTML = OperationsModule.renderFrontDesk(u); break;
      case 'guests': main.innerHTML = OperationsModule.renderGuests(u); break;
      case 'billing': main.innerHTML = OperationsModule.renderBilling(u); break;
      case 'housekeeping': main.innerHTML = ServicesModule.renderHousekeeping(u); break;
      case 'maintenance': main.innerHTML = ServicesModule.renderMaintenance(u); break;
      case 'restaurant': main.innerHTML = ServicesModule.renderRestaurant(u); break;
      case 'roomservice': main.innerHTML = ServicesModule.renderRoomService(u); break;
      case 'inventory': main.innerHTML = AdminModule.renderInventory(u); break;
      case 'hr': main.innerHTML = AdminModule.renderHR(u); break;
      case 'accounting': main.innerHTML = AdminModule.renderAccounting(u); break;
      case 'reports': main.innerHTML = AdminModule.renderReports(u); break;
      case 'roles': main.innerHTML = AdminModule.renderRoles(u); break;
      case 'audit': main.innerHTML = AdminModule.renderAudit(u); break;
      case 'settings': main.innerHTML = AdminModule.renderSettings(u); break;
      case 'guest-portal': main.innerHTML = AdminModule.renderGuestPortal(u); break;
      case 'notifications': main.innerHTML = AdminModule.renderNotifications(u); break;
      default: main.innerHTML = UI.renderAccessDenied(title);
    }
    UI.refreshIcons();
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
