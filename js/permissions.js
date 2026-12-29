/**
 * Centralized Role-Based Access Control (RBAC) — 5 Roles
 * NOTE: Frontend-only demo authorization. Production requires server-side enforcement.
 */

const ROLES = {
  HOTEL_ADMIN: 'Hotel Admin',
  RECEPTIONIST: 'Receptionist / Front Desk',
  HOUSEKEEPING_STAFF: 'Housekeeping Staff',
  CHEF: 'Chef / Restaurant Staff',
  GUEST_PORTAL: 'Guest Portal User'
};

const ALL_PERMISSIONS = [
  'dashboard.view',
  'rooms.view', 'rooms.create', 'rooms.edit', 'rooms.delete', 'rooms.status',
  'bookings.view', 'bookings.create', 'bookings.edit', 'bookings.cancel', 'bookings.calendar',
  'frontdesk.checkin', 'frontdesk.checkout', 'frontdesk.assign_room',
  'guests.view', 'guests.create', 'guests.edit', 'guests.docs',
  'billing.view', 'billing.create', 'payments.receive', 'refunds.approve',
  'housekeeping.view', 'housekeeping.assign', 'housekeeping.execute', 'housekeeping.inspect',
  'maintenance.view', 'maintenance.assign', 'maintenance.execute', 'maintenance.equipment',
  'restaurant.view', 'restaurant.menu', 'restaurant.pos', 'restaurant.kitchen', 'restaurant.tables',
  'roomservice.view', 'roomservice.create', 'roomservice.manage',
  'inventory.view', 'inventory.manage', 'inventory.po',
  'staff.view', 'staff.manage', 'hr.attendance', 'hr.leave', 'hr.payroll',
  'accounting.view', 'accounting.expenses', 'accounting.closing',
  'reports.view', 'reports.export',
  'roles.manage', 'settings.manage', 'audit.view', 'demo.reset',
  'guest_portal.access'
];

const DEFAULT_ROLE_PERMISSIONS = {
  [ROLES.HOTEL_ADMIN]: ALL_PERMISSIONS.filter(p => p !== 'guest_portal.access'),
  [ROLES.RECEPTIONIST]: [
    'dashboard.view',
    'rooms.view', 'rooms.status',
    'bookings.view', 'bookings.create', 'bookings.edit', 'bookings.cancel', 'bookings.calendar',
    'frontdesk.checkin', 'frontdesk.checkout', 'frontdesk.assign_room',
    'guests.view', 'guests.create', 'guests.edit', 'guests.docs',
    'billing.view', 'billing.create', 'payments.receive',
    'roomservice.view', 'roomservice.create'
  ],
  [ROLES.HOUSEKEEPING_STAFF]: [
    'dashboard.view',
    'rooms.view', 'rooms.status',
    'housekeeping.view', 'housekeeping.execute',
    'maintenance.view'
  ],
  [ROLES.CHEF]: [
    'dashboard.view',
    'restaurant.view', 'restaurant.kitchen',
    'roomservice.view', 'roomservice.manage',
    'inventory.view'
  ],
  [ROLES.GUEST_PORTAL]: [
    'dashboard.view',
    'guest_portal.access'
  ]
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', section: 'Overview', perm: 'dashboard.view' },
  { id: 'rooms', label: 'Rooms & Status', icon: 'bed-double', section: 'Front Office', perm: 'rooms.view' },
  { id: 'bookings', label: 'Reservations', icon: 'calendar-check', section: 'Front Office', perm: 'bookings.view' },
  { id: 'frontdesk', label: 'Check-In / Out', icon: 'key', section: 'Front Office', perm: 'frontdesk.checkin' },
  { id: 'guests', label: 'Guests', icon: 'users', section: 'Front Office', perm: 'guests.view' },
  { id: 'billing', label: 'Billing & Folios', icon: 'receipt', section: 'Finance', perm: 'billing.view' },
  { id: 'housekeeping', label: 'Housekeeping', icon: 'sparkles', section: 'Operations', perm: 'housekeeping.view' },
  { id: 'maintenance', label: 'Maintenance', icon: 'wrench', section: 'Operations', perm: 'maintenance.view' },
  { id: 'restaurant', label: 'Restaurant & Kitchen', icon: 'utensils', section: 'F&B', perm: 'restaurant.view' },
  { id: 'roomservice', label: 'Room Service', icon: 'bell-ring', section: 'F&B', perm: 'roomservice.view' },
  { id: 'inventory', label: 'Inventory & PO', icon: 'package', section: 'Supply Chain', perm: 'inventory.view' },
  { id: 'hr', label: 'Staff & HR', icon: 'id-card', section: 'Administration', perm: 'staff.view' },
  { id: 'accounting', label: 'Accounting & P&L', icon: 'landmark', section: 'Finance', perm: 'accounting.view' },
  { id: 'reports', label: 'Reports & Analytics', icon: 'bar-chart-3', section: 'Analytics', perm: 'reports.view' },
  { id: 'roles', label: 'Roles & Permissions', icon: 'shield-check', section: 'Administration', perm: 'roles.manage' },
  { id: 'audit', label: 'Audit Logs', icon: 'file-text', section: 'Administration', perm: 'audit.view' },
  { id: 'settings', label: 'Hotel Settings', icon: 'settings', section: 'Administration', perm: 'settings.manage' },
  { id: 'guest-portal', label: 'My Stay & Portal', icon: 'luggage', section: 'Guest Portal', perm: 'guest_portal.access' },
  { id: 'notifications', label: 'Notifications', icon: 'bell', section: 'System', perm: 'dashboard.view' }
];

window.RBAC = {
  ROLES,
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  NAV_ITEMS,

  getRolePermissionsMap() {
    const custom = window.Store ? window.Store.get('rolePermissions') : null;
    return custom || DEFAULT_ROLE_PERMISSIONS;
  },

  hasPermission(user, perm) {
    if (!user) return false;
    const map = this.getRolePermissionsMap();
    const perms = map[user.role] || [];
    return perms.includes(perm);
  },

  canAccessModule(user, moduleId) {
    if (!user) return false;
    const item = NAV_ITEMS.find(n => n.id === moduleId);
    if (!item) return false;
    return this.hasPermission(user, item.perm);
  },

  getVisibleNavItems(user) {
    if (!user) return [];
    return NAV_ITEMS.filter(item => this.hasPermission(user, item.perm));
  },

  canAccessHotelRecord(user, recordHotelId) {
    if (!user) return false;
    return user.hotelId === recordHotelId;
  },

  canAccessGuestRecord(user, guestId) {
    if (!user) return false;
    if (user.role === ROLES.GUEST_PORTAL) {
      return user.guestId === guestId;
    }
    return this.hasPermission(user, 'guests.view');
  },

  // --- Centralized Session & Data Isolation Selectors ---
  getCurrentUser() {
    return window.App ? window.App.currentUser : null;
  },

  getCurrentRole() {
    const u = this.getCurrentUser();
    return u ? u.role : null;
  },

  getPermissions(user) {
    if (!user) return [];
    const map = this.getRolePermissionsMap();
    return map[user.role] || [];
  },

  canPerformAction(user, actionPerm) {
    return this.hasPermission(user, actionPerm);
  },

  getVisibleRooms(user) {
    if (!user || !this.hasPermission(user, 'rooms.view')) return [];
    const rooms = (window.Store.get('rooms') || []).filter(r => r.hotelId === user.hotelId);
    if (user.role === ROLES.HOUSEKEEPING_STAFF) {
      const assignedIds = this.getAssignedHousekeepingTasks(user).map(t => t.roomId);
      return rooms.filter(r => assignedIds.includes(r.id) || ['Dirty', 'Cleaning', 'Inspected'].includes(r.status));
    }
    return rooms;
  },

  getVisibleBookings(user) {
    if (!user) return [];
    const bookings = (window.Store.get('bookings') || []).filter(b => b.hotelId === user.hotelId);
    if (user.role === ROLES.GUEST_PORTAL) {
      return bookings.filter(b => b.guestId === user.guestId);
    }
    if (!this.hasPermission(user, 'bookings.view')) return [];
    return bookings;
  },

  getVisibleGuests(user) {
    if (!user) return [];
    const guests = (window.Store.get('guests') || []).filter(g => g.hotelId === user.hotelId);
    if (user.role === ROLES.GUEST_PORTAL) {
      return guests.filter(g => g.id === user.guestId);
    }
    if (!this.hasPermission(user, 'guests.view')) return [];
    return guests;
  },

  getAssignedHousekeepingTasks(user) {
    if (!user || !this.hasPermission(user, 'housekeeping.view')) return [];
    const tasks = (window.Store.get('housekeepingTasks') || []).filter(t => t.hotelId === user.hotelId);
    if (user.role === ROLES.HOUSEKEEPING_STAFF) {
      return tasks.filter(t => !t.assignedTo || t.assignedTo === user.name);
    }
    return tasks;
  },

  getKitchenOrders(user) {
    if (!user || !this.hasPermission(user, 'restaurant.view')) return [];
    return (window.Store.get('kitchenOrders') || []).filter(k => k.hotelId === user.hotelId);
  },

  getGuestOwnRecords(user) {
    if (!user || user.role !== ROLES.GUEST_PORTAL) {
      return { bookings: [], invoices: [], payments: [], requests: [] };
    }
    const bookings = (window.Store.get('bookings') || []).filter(b => b.guestId === user.guestId);
    const invoices = (window.Store.get('invoices') || []).filter(i => i.guestId === user.guestId);
    const payments = (window.Store.get('payments') || []).filter(p => invoices.some(i => i.id === p.invoiceId));
    const requests = (window.Store.get('roomServiceRequests') || []).filter(r => r.guestId === user.guestId);
    return { bookings, invoices, payments, requests };
  }
};
