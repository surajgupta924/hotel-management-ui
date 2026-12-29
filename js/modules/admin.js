/**
 * Admin, Supply Chain, HR, Finance, Security, Reports, Roles, Guest Portal, Notifications
 */
window.AdminModule = {
  renderInventory() {
    const items = Store.get('inventoryItems') || [];
    const pos = Store.get('purchaseOrders') || [];
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Inventory Stock Levels</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Item</th><th>Category</th><th>Stock</th><th>Min Stock</th><th>Unit Price</th><th>Status</th></tr></thead>
            <tbody>
              ${items.map(i => `
                <tr>
                  <td><strong>${i.name}</strong></td>
                  <td>${i.category}</td>
                  <td>${i.stock} ${i.unit}</td>
                  <td>${i.minStock} ${i.unit}</td>
                  <td>${UI.formatCurrency(i.price)}</td>
                  <td>${i.stock <= i.minStock ? '<span class="badge badge-red">Low Stock</span>' : '<span class="badge badge-green">In Stock</span>'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Purchase Orders</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>PO #</th><th>Supplier</th><th>Item</th><th>Qty</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${pos.map(p => `
                <tr>
                  <td><strong>${p.id}</strong></td><td>${p.supplier}</td><td>${p.item}</td><td>${p.qty}</td>
                  <td>${UI.formatCurrency(p.total)}</td><td>${UI.badge(p.status)}</td>
                  <td>${p.status === 'Pending' ? `<button class="btn btn-success btn-sm" onclick="AdminModule.approvePO('${p.id}')">Approve &amp; Receive</button>` : 'Received'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  approvePO(id) {
    const pos = Store.get('purchaseOrders') || [];
    const p = pos.find(x => x.id === id);
    if (p) { p.status = 'Approved'; Store.set('purchaseOrders', pos); }
    UI.toast(`Purchase Order ${id} approved`, 'success');
    App.navigate('inventory');
  },

  renderHR(user) {
    const users = (Store.get('users') || []).filter(u => u.role !== RBAC.ROLES.GUEST_PORTAL);
    const canPayroll = RBAC.hasPermission(user, 'hr.payroll');
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Staff Directory (${users.length} Employees)</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Role</th><th>Department</th><th>Status</th>${canPayroll ? '<th>Payroll</th>' : ''}</tr></thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td>${u.id}</td><td><strong>${u.name}</strong></td><td>${u.role}</td><td>${u.department}</td>
                  <td>${UI.badge(u.status)}</td>
                  ${canPayroll ? `<td>${UI.formatCurrency(38000)}/mo</td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderAccounting() {
    const expenses = Store.get('expenses') || [];
    const payments = Store.get('payments') || [];
    const totalIn = payments.reduce((s, p) => s + p.amount, 0);
    const totalOut = expenses.reduce((s, e) => s + e.amount, 0);
    return `
      <div class="kpi-grid">
        <div class="kpi-card"><div><div class="kpi-label">Total Receipts</div><div class="kpi-value">${UI.formatCurrency(totalIn)}</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Operating Expenses</div><div class="kpi-value">${UI.formatCurrency(totalOut)}</div></div></div>
        <div class="kpi-card"><div><div class="kpi-label">Net Cash Flow</div><div class="kpi-value">${UI.formatCurrency(totalIn - totalOut)}</div></div></div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Operating Expenses</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Category</th><th>Description</th><th>Vendor</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>${expenses.map(e => `<tr><td>${e.id}</td><td>${e.category}</td><td>${e.description}</td><td>${e.vendor}</td><td>${UI.formatCurrency(e.amount)}</td><td>${UI.badge(e.status)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderSecurity() {
    const logs = Store.get('securityLogs') || [];
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Security Visitor &amp; Incident Logs</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Type</th><th>Name / Area</th><th>Details</th><th>Vehicle</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>${logs.map(l => `<tr><td>${l.id}</td><td>${l.type}</td><td><strong>${l.name}</strong></td><td>${l.purpose}</td><td>${l.vehicle}</td><td>${l.time}</td><td>${UI.badge(l.status)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderReports() {
    const bookings = Store.get('bookings') || [];
    const rooms = Store.get('rooms') || [];
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Operational &amp; Financial Reports</span>
          <button class="btn btn-primary btn-sm" onclick="window.print()"><i data-lucide="printer"></i> Export / Print</button>
        </div>
        <div class="card-body">
          <p class="mb-4">Summary across <strong>${rooms.length}</strong> rooms and <strong>${bookings.length}</strong> bookings.</p>
          <div class="grid-3">
            <div class="kpi-card"><div><div class="kpi-label">Confirmed</div><div class="kpi-value">${bookings.filter(b => b.status === 'Confirmed').length}</div></div></div>
            <div class="kpi-card"><div><div class="kpi-label">Checked In</div><div class="kpi-value">${bookings.filter(b => b.status === 'Checked In').length}</div></div></div>
            <div class="kpi-card"><div><div class="kpi-label">Cancelled</div><div class="kpi-value">${bookings.filter(b => b.status === 'Cancelled').length}</div></div></div>
          </div>
        </div>
      </div>
    `;
  },

  renderRoles() {
    const roles = Object.values(RBAC.ROLES);
    const map = RBAC.getRolePermissionsMap();
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Role &amp; Permission Matrix (5 Roles)</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Role</th><th>Assigned Permissions</th></tr></thead>
            <tbody>
              ${roles.map(r => `<tr><td><strong>${r}</strong></td><td>${(map[r] || []).slice(0, 10).map(p => `<span class="badge badge-gray" style="margin:2px;">${p}</span>`).join('')} ${(map[r] || []).length > 10 ? `<span class="text-muted">+${(map[r] || []).length - 10} more</span>` : ''}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderAudit() {
    const logs = Store.get('auditLogs') || [];
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">System Audit Logs</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Time</th><th>User</th><th>Action</th></tr></thead>
            <tbody>${logs.map(l => `<tr><td>${l.time}</td><td><strong>${l.user}</strong></td><td>${l.action}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderSettings() {
    const hotel = (Store.get('hotels') || [])[0] || {};
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Hotel Configuration</span></div>
        <div class="card-body">
          <div class="form-grid-2">
            <div class="form-group"><label>Hotel Name</label><input value="${hotel.name || ''}" disabled /></div>
            <div class="form-group"><label>Currency</label><input value="${hotel.currency || '₹'}" disabled /></div>
            <div class="form-group"><label>Tax Rate (%)</label><input value="${hotel.taxRate || 12}" disabled /></div>
            <div class="form-group"><label>Check-In / Check-Out</label><input value="${hotel.checkInTime || '14:00'} / ${hotel.checkOutTime || '11:00'}" disabled /></div>
          </div>
        </div>
      </div>
    `;
  },

  renderGuestPortal(user) {
    const { bookings, invoices } = RBAC.getGuestOwnRecords(user);
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">My Bookings (${bookings.length})</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Booking</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>${bookings.map(b => `<tr><td><strong>${b.id}</strong></td><td>Room ${b.roomNumber} (${b.roomType})</td><td>${b.checkIn} → ${b.checkOut}</td><td>${UI.formatCurrency(b.totalAmount)}</td><td>${UI.badge(b.status)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">My Invoices</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Invoice</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
            <tbody>${invoices.map(i => `<tr><td><strong>${i.id}</strong></td><td>${UI.formatCurrency(i.total)}</td><td>${UI.formatCurrency(i.paid)}</td><td>${UI.badge(i.status)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderNotifications() {
    const notifs = Store.get('notifications') || [];
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Notifications</span></div>
        <div class="card-body">
          ${notifs.map(n => `<div class="mb-4" style="border-bottom:1px solid var(--border-color);padding-bottom:10px;"><strong>${n.title}</strong> <small class="text-muted">(${n.time})</small><div class="text-muted">${n.message}</div></div>`).join('')}
        </div>
      </div>
    `;
  }
};
