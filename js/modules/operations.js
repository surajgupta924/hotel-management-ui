/**
 * Core Hotel Operations: Rooms, Bookings & Calendar, Front Desk Check-In/Out, Guests, Billing
 */
window.OperationsModule = {
  // ---------------- ROOMS ----------------
  renderRooms(user) {
    const rooms = RBAC.getVisibleRooms(user);
    const canCreate = RBAC.hasPermission(user, 'rooms.create');
    const canEdit = RBAC.hasPermission(user, 'rooms.edit') || RBAC.hasPermission(user, 'rooms.status');

    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Room Inventory &amp; Live Status (${rooms.length} Rooms)</span>
          <div class="flex gap-2">
            <select id="filter-room-status" style="width:auto;" onchange="OperationsModule.filterRooms()">
              <option value="">All Statuses</option>
              ${['Available', 'Reserved', 'Occupied', 'Dirty', 'Cleaning', 'Inspected', 'Out of Order', 'Blocked'].map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            ${canCreate ? `<button class="btn btn-primary btn-sm" onclick="OperationsModule.openAddRoomModal()"><i data-lucide="plus"></i> Add Room</button>` : ''}
          </div>
        </div>
        <div class="card-body">
          <div id="room-grid-container" class="room-grid">
            ${this.renderRoomCards(rooms, canEdit)}
          </div>
        </div>
      </div>
    `;
  },

  renderRoomCards(rooms, canEdit) {
    return rooms.map(r => `
      <div class="room-card" onclick="${canEdit ? `OperationsModule.openRoomStatusModal('${r.id}')` : ''}">
        <div class="flex justify-between items-center">
          <span class="room-card-num">Room ${r.number}</span>
          ${UI.badge(r.status)}
        </div>
        <div class="room-card-type">${r.typeName} · Floor ${r.floor}</div>
        <div class="text-muted" style="font-size:11.5px;">${r.bedType} · Max ${r.capacity} guests</div>
        <div class="room-card-price">${UI.formatCurrency(r.price)} / night</div>
      </div>
    `).join('');
  },

  filterRooms() {
    const val = document.getElementById('filter-room-status').value;
    const rooms = (Store.get('rooms') || []).filter(r => !val || r.status === val);
    const canEdit = RBAC.hasPermission(App.currentUser, 'rooms.edit') || RBAC.hasPermission(App.currentUser, 'rooms.status');
    document.getElementById('room-grid-container').innerHTML = this.renderRoomCards(rooms, canEdit);
  },

  openRoomStatusModal(roomId) {
    const rooms = Store.get('rooms') || [];
    const r = rooms.find(x => x.id === roomId);
    if (!r) return;
    UI.openModal(`Room ${r.number} — Update Status`, `
      <div class="form-group">
        <label>Current Type</label>
        <input type="text" value="${r.typeName} (${UI.formatCurrency(r.price)}/night)" disabled />
      </div>
      <div class="form-group">
        <label>Room Status</label>
        <select id="edit-room-status">
          ${['Available', 'Reserved', 'Occupied', 'Dirty', 'Cleaning', 'Inspected', 'Out of Order', 'Blocked'].map(s => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
    `, `
      <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="OperationsModule.saveRoomStatus('${r.id}')">Save Status</button>
    `);
  },

  saveRoomStatus(roomId) {
    const status = document.getElementById('edit-room-status').value;
    const rooms = Store.get('rooms') || [];
    const idx = rooms.findIndex(r => r.id === roomId);
    if (idx > -1) {
      rooms[idx].status = status;
      Store.set('rooms', rooms);
      Store.addAudit(App.currentUser, `Updated Room ${rooms[idx].number} status to ${status}`);
      UI.toast(`Room ${rooms[idx].number} marked as ${status}`, 'success');
      UI.closeModal();
      App.navigate('rooms');
    }
  },

  openAddRoomModal() {
    const types = Store.get('roomTypes') || [];
    UI.openModal('Add New Room', `
      <div class="form-grid-2">
        <div class="form-group"><label>Room Number</label><input id="new-rm-num" placeholder="e.g. 601" required /></div>
        <div class="form-group"><label>Floor</label><input id="new-rm-floor" type="number" value="6" /></div>
      </div>
      <div class="form-group"><label>Room Type</label>
        <select id="new-rm-type">${types.map(t => `<option value="${t.id}">${t.name} (${UI.formatCurrency(t.basePrice)})</option>`).join('')}</select>
      </div>
    `, `
      <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="OperationsModule.createRoom()">Create Room</button>
    `);
  },

  createRoom() {
    const num = document.getElementById('new-rm-num').value.trim();
    const floor = Number(document.getElementById('new-rm-floor').value) || 1;
    const typeId = document.getElementById('new-rm-type').value;
    if (!num) return UI.toast('Room number is required', 'error');
    const types = Store.get('roomTypes') || [];
    const rt = types.find(t => t.id === typeId) || types[0];
    const rooms = Store.get('rooms') || [];
    if (rooms.some(r => r.number === num)) return UI.toast('Room number already exists', 'error');
    rooms.push({
      id: 'RM' + Date.now(), hotelId: 'H1', number: num, floor, building: 'Main Wing',
      typeId: rt.id, typeName: rt.name, price: rt.basePrice, capacity: rt.capacity,
      bedType: rt.bed, amenities: rt.amenities, status: 'Available'
    });
    Store.set('rooms', rooms);
    Store.addAudit(App.currentUser, `Created Room ${num}`);
    UI.toast(`Room ${num} created`, 'success');
    UI.closeModal();
    App.navigate('rooms');
  },

  // ---------------- RESERVATIONS & BOOKINGS ----------------
  renderBookings(user) {
    const bookings = RBAC.getVisibleBookings(user);
    const canCreate = RBAC.hasPermission(user, 'bookings.create');
    const canCancel = RBAC.hasPermission(user, 'bookings.cancel');

    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Reservations &amp; Bookings (${bookings.length})</span>
          <div class="flex gap-2">
            <input id="search-bookings" placeholder="Search guest or ID..." style="width:210px;" oninput="OperationsModule.filterBookings()" />
            ${canCreate ? `<button class="btn btn-primary btn-sm" onclick="OperationsModule.openNewBookingModal()"><i data-lucide="plus"></i> New Booking</button>` : ''}
          </div>
        </div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Guest</th><th>Room</th><th>Dates</th><th>Source</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody id="bookings-tbody">
              ${this.renderBookingRows(bookings, canCancel)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderBookingRows(bookings, canCancel) {
    return bookings.slice(0, 30).map(b => `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>${b.guestName}</td>
        <td>${b.roomNumber} (${b.roomType})</td>
        <td>${b.checkIn} → ${b.checkOut}</td>
        <td>${b.source}</td>
        <td>${UI.formatCurrency(b.totalAmount)}</td>
        <td>${UI.badge(b.status)}</td>
        <td>
          ${canCancel && ['Confirmed', 'Pending', 'Inquiry'].includes(b.status)
            ? `<button class="btn btn-danger btn-sm" onclick="OperationsModule.cancelBooking('${b.id}')">Cancel</button>`
            : '<span class="text-muted">—</span>'}
        </td>
      </tr>
    `).join('');
  },

  filterBookings() {
    const q = document.getElementById('search-bookings').value.toLowerCase();
    const bookings = (Store.get('bookings') || []).filter(b =>
      b.id.toLowerCase().includes(q) || b.guestName.toLowerCase().includes(q) || b.roomNumber.includes(q)
    );
    const canCancel = RBAC.hasPermission(App.currentUser, 'bookings.cancel');
    document.getElementById('bookings-tbody').innerHTML = this.renderBookingRows(bookings, canCancel);
  },

  openNewBookingModal() {
    const guests = Store.get('guests') || [];
    const rooms = (Store.get('rooms') || []).filter(r => r.status === 'Available' || r.status === 'Inspected');
    const today = new Date().toISOString().slice(0, 10);
    const next = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);

    UI.openModal('New Reservation', `
      <div class="form-group">
        <label>Guest</label>
        <select id="bk-guest">${guests.slice(0, 40).map(g => `<option value="${g.id}">${g.name} (${g.phone})</option>`).join('')}</select>
      </div>
      <div class="form-group">
        <label>Available Room</label>
        <select id="bk-room">${rooms.map(r => `<option value="${r.id}">Room ${r.number} — ${r.typeName} (${UI.formatCurrency(r.price)}/night)</option>`).join('')}</select>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label>Check-In Date</label><input id="bk-in" type="date" value="${today}" /></div>
        <div class="form-group"><label>Check-Out Date</label><input id="bk-out" type="date" value="${next}" /></div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label>Booking Source</label>
          <select id="bk-source"><option>Direct Website</option><option>Walk-in</option><option>Booking.com</option><option>Corporate</option></select>
        </div>
        <div class="form-group"><label>Advance Payment (₹)</label><input id="bk-adv" type="number" value="0" min="0" /></div>
      </div>
    `, `
      <button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="OperationsModule.createBooking()">Confirm Booking</button>
    `);
  },

  createBooking() {
    const guestId = document.getElementById('bk-guest').value;
    const roomId = document.getElementById('bk-room').value;
    const checkIn = document.getElementById('bk-in').value;
    const checkOut = document.getElementById('bk-out').value;
    const source = document.getElementById('bk-source').value;
    const adv = Number(document.getElementById('bk-adv').value) || 0;

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return UI.toast('Check-out date must be after check-in date', 'error');
    }

    const bookings = Store.get('bookings') || [];
    // Double-booking prevention
    const overlap = bookings.some(b =>
      b.roomId === roomId &&
      ['Confirmed', 'Checked In', 'Pending'].includes(b.status) &&
      !(checkOut <= b.checkIn || checkIn >= b.checkOut)
    );
    if (overlap) {
      return UI.toast('Double-booking prevented! Room is already booked for selected dates.', 'error');
    }

    const guest = (Store.get('guests') || []).find(g => g.id === guestId);
    const rooms = Store.get('rooms') || [];
    const room = rooms.find(r => r.id === roomId);
    const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
    const roomTotal = room.price * nights;
    const tax = Math.round(roomTotal * 0.12);
    const total = roomTotal + tax;

    const newBk = {
      id: 'BK' + (1000 + bookings.length + 1),
      hotelId: 'H1', guestId: guest.id, guestName: guest.name,
      roomId: room.id, roomNumber: room.number, roomType: room.typeName,
      checkIn, checkOut, nights, guestsCount: 2, source, ratePlan: 'Standard',
      status: 'Confirmed', roomRate: room.price, tax, totalAmount: total, paidAmount: adv, specialRequest: ''
    };
    bookings.unshift(newBk);
    Store.set('bookings', bookings);

    room.status = 'Reserved';
    Store.set('rooms', rooms);

    const invoices = Store.get('invoices') || [];
    invoices.unshift({
      id: 'INV' + (2000 + invoices.length + 1), hotelId: 'H1', bookingId: newBk.id,
      guestId: guest.id, guestName: guest.name, roomNumber: room.number,
      roomCharges: roomTotal, extraCharges: 0, tax, discount: 0, total, paid: adv,
      status: adv >= total ? 'Paid' : adv > 0 ? 'Partial' : 'Unpaid', date: checkIn
    });
    Store.set('invoices', invoices);

    Store.addAudit(App.currentUser, `Created Booking ${newBk.id} for ${guest.name} (Room ${room.number})`);
    Store.addNotification('New Booking Confirmed', `${newBk.id} — ${guest.name} in Room ${room.number}`);
    UI.toast(`Booking ${newBk.id} confirmed!`, 'success');
    UI.closeModal();
    App.navigate('bookings');
  },

  cancelBooking(bookingId) {
    const bookings = Store.get('bookings') || [];
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx === -1) return;
    bookings[idx].status = 'Cancelled';
    Store.set('bookings', bookings);

    const rooms = Store.get('rooms') || [];
    const rIdx = rooms.findIndex(r => r.id === bookings[idx].roomId);
    if (rIdx > -1 && rooms[rIdx].status === 'Reserved') {
      rooms[rIdx].status = 'Available';
      Store.set('rooms', rooms);
    }
    Store.addAudit(App.currentUser, `Cancelled Booking ${bookingId}`);
    UI.toast(`Booking ${bookingId} cancelled`, 'info');
    App.navigate('bookings');
  },

  // ---------------- FRONT DESK (CHECK-IN / CHECK-OUT) ----------------
  renderFrontDesk(user) {
    const bookings = Store.get('bookings') || [];
    const arrivals = bookings.filter(b => b.status === 'Confirmed');
    const inHouse = bookings.filter(b => b.status === 'Checked In');

    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Pending Arrivals (${arrivals.length})</span></div>
          <div class="card-body table-responsive">
            <table>
              <thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Action</th></tr></thead>
              <tbody>
                ${arrivals.slice(0, 12).map(b => `
                  <tr>
                    <td><strong>${b.id}</strong></td>
                    <td>${b.guestName}</td>
                    <td>Room ${b.roomNumber}</td>
                    <td><button class="btn btn-success btn-sm" onclick="OperationsModule.checkIn('${b.id}')">Check In</button></td>
                  </tr>
                `).join('') || '<tr><td colspan="4" class="text-muted">No pending arrivals</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">In-House Guests (${inHouse.length})</span></div>
          <div class="card-body table-responsive">
            <table>
              <thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Action</th></tr></thead>
              <tbody>
                ${inHouse.slice(0, 12).map(b => `
                  <tr>
                    <td><strong>${b.id}</strong></td>
                    <td>${b.guestName}</td>
                    <td>Room ${b.roomNumber}</td>
                    <td><button class="btn btn-warning btn-sm" onclick="OperationsModule.checkOut('${b.id}')">Check Out</button></td>
                  </tr>
                `).join('') || '<tr><td colspan="4" class="text-muted">No in-house guests</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  checkIn(bookingId) {
    const bookings = Store.get('bookings') || [];
    const bk = bookings.find(b => b.id === bookingId);
    if (!bk) return;
    bk.status = 'Checked In';
    Store.set('bookings', bookings);

    const rooms = Store.get('rooms') || [];
    const rm = rooms.find(r => r.id === bk.roomId);
    if (rm) { rm.status = 'Occupied'; Store.set('rooms', rooms); }

    Store.addAudit(App.currentUser, `Checked in ${bk.guestName} to Room ${bk.roomNumber}`);
    UI.toast(`${bk.guestName} checked into Room ${bk.roomNumber}`, 'success');
    App.navigate('frontdesk');
  },

  checkOut(bookingId) {
    const bookings = Store.get('bookings') || [];
    const bk = bookings.find(b => b.id === bookingId);
    if (!bk) return;
    bk.status = 'Checked Out';
    Store.set('bookings', bookings);

    const rooms = Store.get('rooms') || [];
    const rm = rooms.find(r => r.id === bk.roomId);
    if (rm) {
      rm.status = 'Dirty';
      Store.set('rooms', rooms);
      const hk = Store.get('housekeepingTasks') || [];
      hk.unshift({
        id: 'HK' + Date.now(), hotelId: 'H1', roomId: rm.id, roomNumber: rm.number,
        taskType: 'Checkout Turnover', assignedTo: 'Ramesh Kumar', priority: 'High',
        status: 'Pending', notes: 'Auto-created on checkout', updatedAt: new Date().toISOString().slice(0, 10)
      });
      Store.set('housekeepingTasks', hk);
    }

    Store.addAudit(App.currentUser, `Checked out ${bk.guestName} from Room ${bk.roomNumber} (Room marked Dirty)`);
    UI.toast(`Checked out! Room ${bk.roomNumber} marked Dirty for Housekeeping.`, 'info');
    App.navigate('frontdesk');
  },

  // ---------------- GUESTS ----------------
  renderGuests(user) {
    const guests = RBAC.getVisibleGuests(user);
    const canDocs = RBAC.hasPermission(user, 'guests.docs');
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">Guest Directory (${guests.length} Guests)</span>
          <input id="search-guests" placeholder="Search name or phone..." style="width:240px;" oninput="OperationsModule.filterGuests()" />
        </div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Email</th><th>VIP</th><th>Stays</th>${canDocs ? '<th>ID Record</th>' : ''}</tr></thead>
            <tbody id="guests-tbody">
              ${this.renderGuestRows(guests.slice(0, 30), canDocs)}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderGuestRows(list, canDocs) {
    return list.map(g => `
      <tr>
        <td>${g.id}</td>
        <td><strong>${g.name}</strong></td>
        <td>${g.phone}</td>
        <td>${g.email}</td>
        <td>${g.vip ? '<span class="badge badge-purple">VIP</span>' : '—'}</td>
        <td>${g.stays}</td>
        ${canDocs ? `<td>${g.idType}: ${g.idNumber}</td>` : ''}
      </tr>
    `).join('');
  },

  filterGuests() {
    const q = document.getElementById('search-guests').value.toLowerCase();
    const guests = (Store.get('guests') || []).filter(g => g.name.toLowerCase().includes(q) || g.phone.includes(q));
    const canDocs = RBAC.hasPermission(App.currentUser, 'guests.docs');
    document.getElementById('guests-tbody').innerHTML = this.renderGuestRows(guests.slice(0, 30), canDocs);
  },

  // ---------------- BILLING & FOLIOS ----------------
  renderBilling(user) {
    const invoices = Store.get('invoices') || [];
    const canPay = RBAC.hasPermission(user, 'payments.receive');
    return `
      <div class="card">
        <div class="card-header"><span class="card-title">Guest Folios &amp; Invoices</span></div>
        <div class="card-body table-responsive">
          <table>
            <thead><tr><th>Invoice</th><th>Booking</th><th>Guest</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${invoices.slice(0, 25).map(inv => {
                const bal = Math.max(0, inv.total - inv.paid);
                return `
                  <tr>
                    <td><strong>${inv.id}</strong></td>
                    <td>${inv.bookingId}</td>
                    <td>${inv.guestName}</td>
                    <td>${UI.formatCurrency(inv.total)}</td>
                    <td>${UI.formatCurrency(inv.paid)}</td>
                    <td><strong>${UI.formatCurrency(bal)}</strong></td>
                    <td>${UI.badge(inv.status)}</td>
                    <td class="flex gap-2">
                      ${canPay && bal > 0 ? `<button class="btn btn-success btn-sm" onclick="OperationsModule.receivePayment('${inv.id}')">Pay</button>` : ''}
                      <button class="btn btn-secondary btn-sm" onclick="window.print()">Print</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  receivePayment(invoiceId) {
    const invoices = Store.get('invoices') || [];
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    const bal = Math.max(0, inv.total - inv.paid);
    inv.paid += bal;
    inv.status = 'Paid';
    Store.set('invoices', invoices);

    const payments = Store.get('payments') || [];
    payments.unshift({
      id: 'PAY' + Date.now(), hotelId: 'H1', invoiceId: inv.id, bookingId: inv.bookingId,
      guestName: inv.guestName, amount: bal, method: 'Card', date: new Date().toISOString().slice(0, 10), status: 'Completed'
    });
    Store.set('payments', payments);
    Store.addAudit(App.currentUser, `Collected payment of ${UI.formatCurrency(bal)} for ${inv.id}`);
    UI.toast(`Payment of ${UI.formatCurrency(bal)} recorded!`, 'success');
    App.navigate('billing');
  }
};
