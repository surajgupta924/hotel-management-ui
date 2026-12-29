/**
 * Role-Specific Dashboards for all 21 Roles
 */
window.DashboardModule = {
  render(user) {
    const R = window.RBAC.ROLES;
    const rooms = Store.get('rooms') || [];
    const bookings = Store.get('bookings') || [];
    const invoices = Store.get('invoices') || [];
    const hkTasks = Store.get('housekeepingTasks') || [];
    const maintOrders = Store.get('maintenanceOrders') || [];
    const kitchenOrders = Store.get('kitchenOrders') || [];
    const rsRequests = Store.get('roomServiceRequests') || [];
    const invItems = Store.get('inventoryItems') || [];
    const hotels = Store.get('hotels') || [];
    const expenses = Store.get('expenses') || [];

    const occupied = rooms.filter(r => r.status === 'Occupied').length;
    const available = rooms.filter(r => r.status === 'Available').length;
    const dirty = rooms.filter(r => r.status === 'Dirty').length;
    const ooo = rooms.filter(r => r.status === 'Out of Order').length;
    const occupancyRate = rooms.length ? Math.round((occupied / rooms.length) * 100) : 0;
    const totalRevenue = invoices.reduce((s, i) => s + (i.paid || 0), 0);
    const pendingPayments = invoices.reduce((s, i) => s + Math.max(0, (i.total || 0) - (i.paid || 0)), 0);

    // 1. GUEST PORTAL DASHBOARD
    if (user.role === R.GUEST_PORTAL) {
      const myBookings = bookings.filter(b => b.guestId === user.guestId);
      const myInvoices = invoices.filter(i => i.guestId === user.guestId);
      const myRequests = rsRequests.filter(r => r.guestId === user.guestId);
      const totalDue = myInvoices.reduce((s, i) => s + Math.max(0, i.total - i.paid), 0);
      return `
        <div class="kpi-grid">
          ${kpi('My Bookings', myBookings.length, 'Total stays', 'luggage', 'kpi-purple')}
          ${kpi('Active Stay', myBookings.find(b => b.status === 'Checked In')?.roomNumber || 'None', 'Current room', 'key', 'kpi-green')}
          ${kpi('Outstanding Balance', UI.formatCurrency(totalDue), 'Pending folio', 'receipt', 'kpi-orange')}
          ${kpi('Service Requests', myRequests.length, 'Room service & laundry', 'bell-ring', 'kpi-blue')}
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Welcome, ${user.name}</span><a href="#guest-portal" class="btn btn-sm btn-primary">Open My Stay Portal</a></div>
          <div class="card-body">
            <p class="text-muted">Manage your bookings, view invoices, and request room service or laundry directly from your portal.</p>
          </div>
        </div>
      `;
    }

    // 2. HOUSEKEEPING STAFF
    if (user.role === R.HOUSEKEEPING_STAFF) {
      return `
        <div class="kpi-grid">
          ${kpi('Dirty Rooms', dirty, 'Needs cleaning', 'sparkles', 'kpi-orange')}
          ${kpi('Cleaning In Progress', rooms.filter(r => r.status === 'Cleaning').length, 'Active tasks', 'loader', 'kpi-blue')}
          ${kpi('Inspected / Ready', rooms.filter(r => r.status === 'Inspected').length, 'Ready for check-in', 'check-circle', 'kpi-green')}
          ${kpi('Pending Tasks', hkTasks.filter(t => t.status !== 'Completed').length, 'Assigned queue', 'clipboard-list', 'kpi-purple')}
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Housekeeping Queue</span><a href="#housekeeping" class="btn btn-sm btn-primary">Open Cleaning Board</a></div>
          <div class="card-body table-responsive">
            <table><thead><tr><th>Room</th><th>Task</th><th>Priority</th><th>Assigned</th><th>Status</th></tr></thead>
            <tbody>${hkTasks.slice(0, 6).map(t => `<tr><td><strong>${t.roomNumber}</strong></td><td>${t.taskType}</td><td>${UI.badge(t.priority)}</td><td>${t.assignedTo}</td><td>${UI.badge(t.status)}</td></tr>`).join('')}</tbody></table>
          </div>
        </div>
      `;
    }

    // 3. CHEF / RESTAURANT STAFF
    if (user.role === R.CHEF) {
      return `
        <div class="kpi-grid">
          ${kpi('Active Kitchen Orders', kitchenOrders.filter(k => k.status !== 'Ready').length, 'Pending & Preparing', 'flame', 'kpi-orange')}
          ${kpi('Ready for Delivery', kitchenOrders.filter(k => k.status === 'Ready').length, 'Ready to serve', 'check-circle', 'kpi-green')}
          ${kpi('Room Service Orders', rsRequests.filter(r => r.type === 'Food Order').length, 'In-room dining', 'bell-ring', 'kpi-blue')}
          ${kpi('Menu Items', (Store.get('menuItems') || []).length, 'Active dishes', 'utensils', 'kpi-purple')}
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Kitchen & POS Live Feed</span><a href="#restaurant" class="btn btn-sm btn-primary">Open Restaurant & POS</a></div>
          <div class="card-body table-responsive">
            <table><thead><tr><th>KOT</th><th>Location</th><th>Items</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>${kitchenOrders.map(k => `<tr><td>${k.id}</td><td>${k.tableOrRoom}</td><td>${k.items}</td><td>${k.type}</td><td>${UI.badge(k.status)}</td></tr>`).join('')}</tbody></table>
          </div>
        </div>
      `;
    }

    // 4. RECEPTIONIST / FRONT DESK DASHBOARD (No Revenue, Profit, Expenses, or Admin Charts)
    if (user.role === R.RECEPTIONIST) {
      const visibleRooms = RBAC.getVisibleRooms(user);
      const visibleBookings = RBAC.getVisibleBookings(user);
      const arrivals = visibleBookings.filter(b => b.status === 'Confirmed');
      const inHouse = visibleBookings.filter(b => b.status === 'Checked In');
      const availRooms = visibleRooms.filter(r => r.status === 'Available').length;
      const occRooms = visibleRooms.filter(r => r.status === 'Occupied').length;
      return `
        <div class="kpi-grid">
          ${kpi('Today\'s Arrivals', arrivals.length, 'Pending check-in', 'log-in', 'kpi-blue')}
          ${kpi('In-House / Departures', inHouse.length, 'Active stays', 'log-out', 'kpi-purple')}
          ${kpi('Available Rooms', availRooms, `${occRooms} occupied`, 'bed-double', 'kpi-green')}
          ${kpi('Guest Requests', rsRequests.filter(r => r.status !== 'Completed').length, 'Front desk queue', 'bell-ring', 'kpi-orange')}
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><span class="card-title">Pending Check-Ins</span><a href="#frontdesk" class="btn btn-sm btn-primary">Open Front Desk</a></div>
            <div class="card-body table-responsive">
              <table><thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Dates</th></tr></thead>
              <tbody>${arrivals.slice(0, 6).map(b => `<tr><td><strong>${b.id}</strong></td><td>${b.guestName}</td><td>Room ${b.roomNumber}</td><td>${b.checkIn}</td></tr>`).join('') || '<tr><td colspan="4" class="text-muted">No pending arrivals</td></tr>'}</tbody></table>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><span class="card-title">Active Guest Requests</span><a href="#roomservice" class="btn btn-sm btn-secondary">View Requests</a></div>
            <div class="card-body table-responsive">
              <table><thead><tr><th>Room</th><th>Type</th><th>Details</th><th>Status</th></tr></thead>
              <tbody>${rsRequests.slice(0, 6).map(r => `<tr><td>Room ${r.roomNumber}</td><td>${r.type}</td><td>${r.details}</td><td>${UI.badge(r.status)}</td></tr>`).join('')}</tbody></table>
            </div>
          </div>
        </div>
      `;
    }

    // 5. HOTEL ADMIN DASHBOARD (Full Operations, Finance & Analytics)
    const lowStock = invItems.filter(i => i.stock <= i.minStock).length;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

    return `
      <div class="flex justify-between items-center flex-wrap gap-2 mb-4">
        <div class="flex gap-2 flex-wrap">
          ${RBAC.hasPermission(user, 'bookings.create') ? `<button class="btn btn-primary btn-sm" onclick="App.navigate('bookings'); setTimeout(()=>OperationsModule.openNewBookingModal(),50)"><i data-lucide="plus"></i> New Booking</button>` : ''}
          ${RBAC.hasPermission(user, 'frontdesk.checkin') ? `<a href="#frontdesk" class="btn btn-secondary btn-sm"><i data-lucide="key"></i> Check-In / Out</a>` : ''}
          ${RBAC.hasPermission(user, 'rooms.view') ? `<a href="#rooms" class="btn btn-secondary btn-sm"><i data-lucide="bed-double"></i> Room Board</a>` : ''}
          ${RBAC.hasPermission(user, 'reports.view') ? `<a href="#reports" class="btn btn-secondary btn-sm"><i data-lucide="bar-chart-3"></i> Reports</a>` : ''}
        </div>
        <select id="dash-timeframe" style="width:auto;" onchange="DashboardModule.updateTrendChart()">
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      <div class="kpi-grid">
        ${kpi('Total Rooms', rooms.length, `${available} available now`, 'bed-double', 'kpi-blue')}
        ${kpi('Occupancy Rate', occupancyRate + '%', `${occupied} occupied · ${dirty} dirty`, 'trending-up', 'kpi-purple')}
        ${kpi('Total Revenue', UI.formatCurrency(totalRevenue), `Pending: ${UI.formatCurrency(pendingPayments)}`, 'indian-rupee', 'kpi-green')}
        ${kpi('Active Bookings', bookings.filter(b => ['Confirmed', 'Checked In'].includes(b.status)).length, `${lowStock} low stock alerts`, 'calendar-check', 'kpi-orange')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Occupancy &amp; Revenue Trend</span></div>
          <div class="card-body"><div class="chart-wrap"><canvas id="chart-occupancy-trend"></canvas></div></div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Booking Sources Breakdown</span></div>
          <div class="card-body"><div class="chart-wrap"><canvas id="chart-booking-sources"></canvas></div></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Room Status Distribution (Click to view)</span></div>
          <div class="card-body"><div class="chart-wrap"><canvas id="chart-room-status"></canvas></div></div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">Revenue vs Expenses</span></div>
          <div class="card-body"><div class="chart-wrap"><canvas id="chart-revenue"></canvas></div></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Recent Bookings</span>
          ${RBAC.hasPermission(user, 'bookings.view') ? '<a href="#bookings" class="btn btn-sm btn-secondary">View All</a>' : ''}
        </div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Booking ID</th><th>Guest</th><th>Room</th><th>Check-In</th><th>Check-Out</th><th>Status</th></tr></thead>
            <tbody>
              ${bookings.slice(0, 6).map(b => `
                <tr>
                  <td><strong>${b.id}</strong></td>
                  <td>${b.guestName}</td>
                  <td>${b.roomNumber} (${b.roomType})</td>
                  <td>${b.checkIn}</td>
                  <td>${b.checkOut}</td>
                  <td>${UI.badge(b.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    function kpi(label, value, sub, icon, colorClass) {
      return `
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${label}</div>
            <div class="kpi-value">${value}</div>
            <div class="kpi-sub">${sub}</div>
          </div>
          <div class="kpi-icon ${colorClass}"><i data-lucide="${icon}"></i></div>
        </div>
      `;
    }
  },

  afterRender() {
    const rooms = Store.get('rooms') || [];
    const invoices = Store.get('invoices') || [];
    const expenses = Store.get('expenses') || [];
    const bookings = Store.get('bookings') || [];

    this.updateTrendChart();

    if (document.getElementById('chart-booking-sources')) {
      const sources = ['Direct Website', 'Walk-in', 'Booking.com', 'MakeMyTrip', 'Corporate', 'Travel Agent'];
      const counts = sources.map(s => bookings.filter(b => b.source === s).length);
      UI.renderChart('chart-booking-sources', {
        type: 'bar',
        data: {
          labels: sources,
          datasets: [{ label: 'Bookings', data: counts, backgroundColor: '#4F46E5', borderRadius: 6 }]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
    }

    if (document.getElementById('chart-room-status')) {
      const counts = ['Available', 'Occupied', 'Reserved', 'Dirty', 'Out of Order'].map(
        st => rooms.filter(r => r.status === st).length
      );
      UI.renderChart('chart-room-status', {
        type: 'doughnut',
        data: {
          labels: ['Available', 'Occupied', 'Reserved', 'Dirty', 'Out of Order'],
          datasets: [{ data: counts, backgroundColor: ['#10B981', '#7C3AED', '#F59E0B', '#3B82F6', '#EF4444'] }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          onClick: () => App.navigate('rooms'),
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }

    if (document.getElementById('chart-revenue')) {
      const rev = invoices.reduce((s, i) => s + (i.paid || 0), 0);
      const exp = expenses.reduce((s, e) => s + (e.amount || 0), 0);
      UI.renderChart('chart-revenue', {
        type: 'bar',
        data: {
          labels: ['Collected Revenue', 'Operating Expenses', 'Net Margin'],
          datasets: [{
            label: 'Amount (₹)',
            data: [rev, exp, Math.max(0, rev - exp)],
            backgroundColor: ['#7C3AED', '#EF4444', '#10B981'],
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
    }
  },

  updateTrendChart() {
    if (!document.getElementById('chart-occupancy-trend')) return;
    const tf = document.getElementById('dash-timeframe')?.value || '7d';
    const labels = tf === '7d'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const occData = tf === '7d' ? [62, 68, 74, 71, 85, 92, 88] : [66, 74, 81, 86];
    const revData = tf === '7d' ? [48, 54, 61, 58, 76, 89, 82] : [210, 245, 280, 310];

    UI.renderChart('chart-occupancy-trend', {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Occupancy %', data: occData, borderColor: '#7C3AED', backgroundColor: 'rgba(124,58,237,0.12)', fill: true, tension: 0.35 },
          { label: tf === '7d' ? 'Revenue (₹k)' : 'Revenue (₹10k)', data: revData, borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.08)', fill: true, tension: 0.35 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false } }
    });
  }
};
