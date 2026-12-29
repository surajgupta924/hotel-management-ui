/**
 * Services Modules: Housekeeping, Maintenance, Restaurant & POS, Room Service
 */
window.ServicesModule = {
  posCart: [],

  // ---------------- HOUSEKEEPING ----------------
  renderHousekeeping(user) {
    const tasks = RBAC.getAssignedHousekeepingTasks(user);
    const canInspect = RBAC.hasPermission(user, 'housekeeping.inspect');
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Housekeeping Cleaning Board</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Task ID</th><th>Room</th><th>Type</th><th>Priority</th><th>Assigned</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${tasks.map(t => `
                <tr>
                  <td><strong>${t.id}</strong></td>
                  <td>Room ${t.roomNumber}</td>
                  <td>${t.taskType}</td>
                  <td>${UI.badge(t.priority)}</td>
                  <td>${t.assignedTo}</td>
                  <td>${UI.badge(t.status)}</td>
                  <td class="flex gap-2">
                    ${t.status === 'Pending' ? `<button class="btn btn-info btn-sm" onclick="ServicesModule.updateHK('${t.id}','In Progress','Cleaning')">Start</button>` : ''}
                    ${t.status === 'In Progress' ? `<button class="btn btn-success btn-sm" onclick="ServicesModule.updateHK('${t.id}','Completed','Inspected')">Complete</button>` : ''}
                    ${canInspect && t.status === 'Completed' ? `<button class="btn btn-primary btn-sm" onclick="ServicesModule.approveRoomReady('${t.roomId}','${t.roomNumber}')">Mark Available</button>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  updateHK(taskId, taskStatus, roomStatus) {
    const tasks = Store.get('housekeepingTasks') || [];
    const t = tasks.find(x => x.id === taskId);
    if (!t) return;
    t.status = taskStatus;
    Store.set('housekeepingTasks', tasks);

    const rooms = Store.get('rooms') || [];
    const rm = rooms.find(r => r.id === t.roomId);
    if (rm) { rm.status = roomStatus; Store.set('rooms', rooms); }

    Store.addAudit(App.currentUser, `Housekeeping ${t.id} (Room ${t.roomNumber}) -> ${taskStatus}`);
    UI.toast(`Room ${t.roomNumber} updated to ${roomStatus}`, 'success');
    App.navigate('housekeeping');
  },

  approveRoomReady(roomId, roomNumber) {
    const rooms = Store.get('rooms') || [];
    const rm = rooms.find(r => r.id === roomId);
    if (rm) { rm.status = 'Available'; Store.set('rooms', rooms); }
    UI.toast(`Room ${roomNumber} approved & Available for check-in!`, 'success');
    App.navigate('housekeeping');
  },

  // ---------------- MAINTENANCE ----------------
  renderMaintenance(user) {
    const orders = Store.get('maintenanceOrders') || [];
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Maintenance Work Orders</span>
          <button class="btn btn-primary btn-sm" onclick="ServicesModule.openNewWOModal()"><i data-lucide="plus"></i> New Work Order</button>
        </div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Room/Area</th><th>Equipment</th><th>Issue</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td><strong>${o.id}</strong></td>
                  <td>${o.roomNumber}</td>
                  <td>${o.equipment}</td>
                  <td>${o.issue}</td>
                  <td>${UI.badge(o.priority)}</td>
                  <td>${UI.badge(o.status)}</td>
                  <td>
                    ${o.status !== 'Completed'
                      ? `<button class="btn btn-success btn-sm" onclick="ServicesModule.completeWO('${o.id}')">Mark Completed</button>`
                      : '<span class="text-muted">Done</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openNewWOModal() {
    UI.openModal('New Maintenance Work Order', `
      <div class="form-grid-2">
        <div class="form-group"><label>Room / Area</label><input id="wo-room" placeholder="e.g. 204" /></div>
        <div class="form-group"><label>Priority</label><select id="wo-prio"><option>Normal</option><option>High</option><option>Urgent</option></select></div>
      </div>
      <div class="form-group"><label>Equipment</label><input id="wo-equip" placeholder="e.g. AC Unit / Plumbing" /></div>
      <div class="form-group"><label>Issue Description</label><textarea id="wo-issue" rows="2"></textarea></div>
    `, `
      <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="ServicesModule.createWO()">Submit</button>
    `);
  },

  createWO() {
    const room = document.getElementById('wo-room').value.trim() || 'General';
    const prio = document.getElementById('wo-prio').value;
    const equip = document.getElementById('wo-equip').value.trim() || 'Facility';
    const issue = document.getElementById('wo-issue').value.trim() || 'Inspection needed';
    const orders = Store.get('maintenanceOrders') || [];
    orders.unshift({
      id: 'WO' + (100 + orders.length + 1), hotelId: 'H1', roomNumber: room, equipment: equip,
      issue, priority: prio, assignedTo: 'Manoj Tiwari', status: 'Pending', partsUsed: '', createdAt: new Date().toISOString().slice(0, 10)
    });
    Store.set('maintenanceOrders', orders);
    UI.toast('Work order created', 'success');
    UI.closeModal();
    App.navigate('maintenance');
  },

  completeWO(id) {
    const orders = Store.get('maintenanceOrders') || [];
    const o = orders.find(x => x.id === id);
    if (o) { o.status = 'Completed'; Store.set('maintenanceOrders', orders); }
    UI.toast(`Work Order ${id} completed`, 'success');
    App.navigate('maintenance');
  },

  // ---------------- RESTAURANT & POS ----------------
  renderRestaurant(user) {
    const menu = Store.get('menuItems') || [];
    const kots = RBAC.getKitchenOrders(user);
    const canPOS = RBAC.hasPermission(user, 'restaurant.pos');
    const canKitchen = RBAC.hasPermission(user, 'restaurant.kitchen');

    return `
      ${canPOS ? `
      <div class="pos-layout mb-4">
        <div class="card">
          <div class="card-header"><span class="card-title">Restaurant Menu (Click to add)</span></div>
          <div class="card-body menu-grid">
            ${menu.map(m => `
              <div class="menu-item-card" onclick="ServicesModule.addToCart('${m.id}')">
                <div class="font-semibold">${m.name}</div>
                <div class="text-muted" style="font-size:11.5px;">${m.category}</div>
                <div class="font-bold mt-2" style="color:var(--primary-purple);">${UI.formatCurrency(m.price)}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">POS Order Cart</span></div>
          <div class="card-body">
            <div class="form-group">
              <label>Table / Room</label>
              <input id="pos-target" value="Table T-1" />
            </div>
            <div id="pos-cart-items" class="mb-4">${this.renderCartHtml()}</div>
            <button class="btn btn-primary btn-block" onclick="ServicesModule.submitPOSOrder()">Send to Kitchen &amp; Bill</button>
          </div>
        </div>
      </div>` : ''}

      <div class="card">
        <div class="card-header"><span class="card-title">Kitchen Order Tickets (KOT)</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>KOT</th><th>Location</th><th>Items</th><th>Total</th><th>Status</th>${canKitchen ? '<th>Action</th>' : ''}</tr></thead>
            <tbody>
              ${kots.map(k => `
                <tr>
                  <td><strong>${k.id}</strong></td>
                  <td>${k.tableOrRoom}</td>
                  <td>${k.items}</td>
                  <td>${UI.formatCurrency(k.total)}</td>
                  <td>${UI.badge(k.status)}</td>
                  ${canKitchen ? `<td>
                    ${k.status === 'Pending' ? `<button class="btn btn-info btn-sm" onclick="ServicesModule.updateKOT('${k.id}','Preparing')">Prepare</button>` : ''}
                    ${k.status === 'Preparing' ? `<button class="btn btn-success btn-sm" onclick="ServicesModule.updateKOT('${k.id}','Ready')">Mark Ready</button>` : ''}
                  </td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  addToCart(itemId) {
    const menu = Store.get('menuItems') || [];
    const item = menu.find(m => m.id === itemId);
    if (!item) return;
    const existing = this.posCart.find(c => c.id === itemId);
    if (existing) existing.qty += 1;
    else this.posCart.push({ ...item, qty: 1 });
    const el = document.getElementById('pos-cart-items');
    if (el) el.innerHTML = this.renderCartHtml();
  },

  renderCartHtml() {
    if (!this.posCart.length) return '<p class="text-muted">Cart is empty.</p>';
    const total = this.posCart.reduce((s, c) => s + c.price * c.qty, 0);
    return `
      ${this.posCart.map(c => `<div class="flex justify-between mb-2"><span>${c.qty}x ${c.name}</span><strong>${UI.formatCurrency(c.price * c.qty)}</strong></div>`).join('')}
      <div class="dropdown-divider"></div>
      <div class="flex justify-between font-bold mt-2"><span>Total</span><span>${UI.formatCurrency(total)}</span></div>
    `;
  },

  submitPOSOrder() {
    if (!this.posCart.length) return UI.toast('Add items to cart first', 'error');
    const target = document.getElementById('pos-target').value || 'Table T-1';
    const total = this.posCart.reduce((s, c) => s + c.price * c.qty, 0);
    const itemsStr = this.posCart.map(c => `${c.qty}x ${c.name}`).join(', ');
    const kots = Store.get('kitchenOrders') || [];
    kots.unshift({
      id: 'KOT' + (100 + kots.length + 1), hotelId: 'H1', tableOrRoom: target,
      items: itemsStr, total, status: 'Pending', type: target.toLowerCase().includes('room') ? 'Room Service' : 'Dine-In',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    Store.set('kitchenOrders', kots);
    this.posCart = [];
    UI.toast('Order sent to Kitchen!', 'success');
    App.navigate('restaurant');
  },

  updateKOT(id, status) {
    const kots = Store.get('kitchenOrders') || [];
    const k = kots.find(x => x.id === id);
    if (k) { k.status = status; Store.set('kitchenOrders', kots); }
    UI.toast(`KOT ${id} marked ${status}`, 'success');
    App.navigate('restaurant');
  },

  // ---------------- ROOM SERVICE ----------------
  renderRoomService() {
    const list = Store.get('roomServiceRequests') || [];
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Room Service Requests</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Room</th><th>Guest</th><th>Type</th><th>Details</th><th>Charge</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${list.map(r => `
                <tr>
                  <td><strong>${r.id}</strong></td>
                  <td>Room ${r.roomNumber}</td>
                  <td>${r.guestName}</td>
                  <td>${r.type}</td>
                  <td>${r.details}</td>
                  <td>${UI.formatCurrency(r.charge)}</td>
                  <td>${UI.badge(r.status)}</td>
                  <td>${r.status !== 'Completed' ? `<button class="btn btn-success btn-sm" onclick="ServicesModule.completeRS('${r.id}')">Complete</button>` : 'Done'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  completeRS(id) {
    const list = Store.get('roomServiceRequests') || [];
    const r = list.find(x => x.id === id);
    if (r) { r.status = 'Completed'; Store.set('roomServiceRequests', list); }
    UI.toast(`Room Service ${id} completed`, 'success');
    App.navigate('roomservice');
  }
};
