/**
 * LocalStorage Store & Realistic Hotel ERP Seed Data
 */
(function () {
  const PREFIX = 'hms_erp_v2_';

  function todayOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function generateSeedData() {
    const R = window.RBAC.ROLES;

    const hotels = [
      { id: 'H1', name: 'Aurelia Grand Hotel', city: 'Mumbai', address: '14 Marine Drive, Mumbai', phone: '+91 22 4001 9000', email: 'grand@aurelia.com', plan: 'Enterprise', status: 'Active', taxRate: 12, currency: '₹', checkInTime: '14:00', checkOutTime: '11:00', branches: 3 },
      { id: 'H2', name: 'Aurelia Beach Resort', city: 'Goa', address: '88 Calangute Coast, Goa', phone: '+91 832 227 4500', email: 'beach@aurelia.com', plan: 'Pro', status: 'Active', taxRate: 12, currency: '₹', checkInTime: '15:00', checkOutTime: '11:00', branches: 1 },
      { id: 'H3', name: 'Aurelia City Suites', city: 'Bengaluru', address: '22 MG Road, Bengaluru', phone: '+91 80 4112 3300', email: 'suites@aurelia.com', plan: 'Starter', status: 'Suspended', taxRate: 12, currency: '₹', checkInTime: '13:00', checkOutTime: '11:00', branches: 1 }
    ];

    const users = [
      { id: 'U1', username: 'admin', email: 'admin@aurelia.com', password: 'demo123', name: 'Priya Nair', role: R.HOTEL_ADMIN, hotelId: 'H1', department: 'Administration', status: 'Active' },
      { id: 'U2', username: 'receptionist', email: 'receptionist@aurelia.com', password: 'demo123', name: 'Riya Verma', role: R.RECEPTIONIST, hotelId: 'H1', department: 'Front Office', status: 'Active' },
      { id: 'U3', username: 'hkstaff', email: 'hkstaff@aurelia.com', password: 'demo123', name: 'Ramesh Kumar', role: R.HOUSEKEEPING_STAFF, hotelId: 'H1', department: 'Housekeeping', status: 'Active' },
      { id: 'U4', username: 'chef', email: 'chef@aurelia.com', password: 'demo123', name: 'Chef Ranveer', role: R.CHEF, hotelId: 'H1', department: 'Kitchen & Restaurant', status: 'Active' },
      { id: 'U5', username: 'guest', email: 'guest@aurelia.com', password: 'demo123', name: 'Aarav Khanna', role: R.GUEST_PORTAL, hotelId: 'H1', guestId: 'G1', department: 'Guest', status: 'Active' }
    ];

    const roomTypes = [
      { id: 'RT1', name: 'Standard Room', basePrice: 3500, capacity: 2, bed: 'Queen Bed', amenities: ['WiFi', 'AC', 'TV', 'Tea/Coffee'] },
      { id: 'RT2', name: 'Deluxe Room', basePrice: 5200, capacity: 2, bed: 'King Bed', amenities: ['WiFi', 'AC', 'Smart TV', 'Minibar', 'City View'] },
      { id: 'RT3', name: 'Executive Suite', basePrice: 8500, capacity: 3, bed: 'King + Sofa', amenities: ['WiFi', 'AC', 'Lounge', 'Minibar', 'Bathtub', 'Breakfast'] },
      { id: 'RT4', name: 'Presidential Suite', basePrice: 16500, capacity: 4, bed: '2 King Beds', amenities: ['WiFi', 'AC', 'Private Pool', 'Butler', 'Dining', 'Sea View'] },
      { id: 'RT5', name: 'Family Room', basePrice: 6800, capacity: 4, bed: '2 Queen Beds', amenities: ['WiFi', 'AC', 'Smart TV', 'Kids Corner', 'Balcony'] }
    ];

    const statuses = ['Available', 'Reserved', 'Occupied', 'Dirty', 'Cleaning', 'Inspected', 'Out of Order', 'Blocked'];
    const rooms = [];
    for (let i = 1; i <= 54; i++) {
      const floor = Math.ceil(i / 10);
      const num = `${floor}${String((i - 1) % 10 + 1).padStart(2, '0')}`;
      const rt = roomTypes[(i - 1) % roomTypes.length];
      let status = 'Available';
      if (i <= 14) status = 'Occupied';
      else if (i <= 24) status = 'Reserved';
      else if (i <= 30) status = 'Dirty';
      else if (i <= 33) status = 'Cleaning';
      else if (i <= 36) status = 'Inspected';
      else if (i === 52 || i === 53) status = 'Out of Order';
      else if (i === 54) status = 'Blocked';
      rooms.push({
        id: `RM${i}`, hotelId: 'H1', number: num, floor, building: floor <= 3 ? 'Main Wing' : 'Tower B',
        typeId: rt.id, typeName: rt.name, price: rt.basePrice, capacity: rt.capacity,
        bedType: rt.bed, amenities: rt.amenities, status
      });
    }

    const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Diya', 'Ananya', 'Saanvi', 'Aadhya', 'Pari', 'Myra', 'Rhea', 'Tara', 'Kavya', 'Nisha'];
    const lastNames = ['Khanna', 'Sharma', 'Patel', 'Verma', 'Reddy', 'Nair', 'Kapoor', 'Malhotra', 'Mehta', 'Joshi', 'Gupta', 'Iyer', 'Desai', 'Kulkarni', 'Rao'];
    const guests = [];
    for (let i = 1; i <= 105; i++) {
      const fn = firstNames[(i - 1) % firstNames.length];
      const ln = lastNames[(i - 1) % lastNames.length];
      guests.push({
        id: `G${i}`, hotelId: 'H1',
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`,
        phone: `+91 98${String(10000000 + i * 12345).slice(0, 8)}`,
        idType: i % 2 === 0 ? 'Passport' : 'Aadhaar',
        idNumber: i % 2 === 0 ? `P${1000000 + i}` : `XXXX-XXXX-${String(1000 + i).slice(-4)}`,
        vip: i <= 12,
        preferences: i % 3 === 0 ? 'High floor, non-smoking' : 'Extra pillows',
        stays: (i % 6) + 1
      });
    }

    const bookingStatuses = ['Confirmed', 'Checked In', 'Checked Out', 'Pending', 'Inquiry', 'Cancelled', 'No Show'];
    const sources = ['Direct Website', 'Walk-in', 'Booking.com', 'MakeMyTrip', 'Corporate', 'Travel Agent'];
    const bookings = [];
    for (let i = 1; i <= 55; i++) {
      const guest = guests[(i - 1) % guests.length];
      const room = rooms[(i - 1) % 45];
      let status = 'Confirmed';
      let checkIn = todayOffset(1);
      let checkOut = todayOffset(3);
      if (i <= 14) { status = 'Checked In'; checkIn = todayOffset(-1); checkOut = todayOffset(2); }
      else if (i <= 24) { status = 'Confirmed'; checkIn = todayOffset(0); checkOut = todayOffset(3); }
      else if (i <= 36) { status = 'Checked Out'; checkIn = todayOffset(-5); checkOut = todayOffset(-2); }
      else if (i <= 44) { status = 'Pending'; checkIn = todayOffset(2); checkOut = todayOffset(5); }
      else if (i <= 49) { status = 'Inquiry'; checkIn = todayOffset(4); checkOut = todayOffset(6); }
      else if (i <= 53) { status = 'Cancelled'; checkIn = todayOffset(-2); checkOut = todayOffset(0); }
      else { status = 'No Show'; checkIn = todayOffset(-1); checkOut = todayOffset(1); }

      const nights = 3;
      const roomTotal = room.price * nights;
      const tax = Math.round(roomTotal * 0.12);
      const total = roomTotal + tax;
      const paid = status === 'Checked Out' ? total : status === 'Checked In' ? Math.round(total * 0.5) : status === 'Confirmed' ? Math.round(total * 0.3) : 0;

      bookings.push({
        id: `BK${1000 + i}`, hotelId: 'H1', guestId: guest.id, guestName: guest.name,
        roomId: room.id, roomNumber: room.number, roomType: room.typeName,
        checkIn, checkOut, nights, guestsCount: (i % 3) + 1,
        source: sources[i % sources.length], ratePlan: i % 4 === 0 ? 'Corporate' : 'Standard',
        status, roomRate: room.price, tax, totalAmount: total, paidAmount: paid,
        specialRequest: i % 3 === 0 ? 'Airport pickup requested' : ''
      });
    }

    const invoices = bookings.slice(0, 36).map((b, idx) => ({
      id: `INV${2000 + idx + 1}`, hotelId: 'H1', bookingId: b.id, guestId: b.guestId, guestName: b.guestName,
      roomNumber: b.roomNumber, roomCharges: b.roomRate * b.nights, extraCharges: idx % 3 === 0 ? 1250 : 0,
      tax: b.tax, discount: 0, total: b.totalAmount + (idx % 3 === 0 ? 1250 : 0),
      paid: b.paidAmount, status: b.paidAmount >= b.totalAmount ? 'Paid' : b.paidAmount > 0 ? 'Partial' : 'Unpaid',
      date: b.checkIn
    }));

    const payments = invoices.filter(inv => inv.paid > 0).map((inv, idx) => ({
      id: `PAY${3000 + idx + 1}`, hotelId: 'H1', invoiceId: inv.id, bookingId: inv.bookingId,
      guestName: inv.guestName, amount: inv.paid, method: idx % 3 === 0 ? 'Card' : idx % 3 === 1 ? 'UPI' : 'Cash',
      date: inv.date, status: 'Completed'
    }));

    const housekeepingTasks = rooms.filter(r => ['Dirty', 'Cleaning', 'Inspected'].includes(r.status)).map((r, idx) => ({
      id: `HK${100 + idx + 1}`, hotelId: 'H1', roomId: r.id, roomNumber: r.number,
      taskType: r.status === 'Dirty' ? 'Full Cleaning' : r.status === 'Cleaning' ? 'In Progress' : 'Inspection',
      assignedTo: 'Ramesh Kumar', priority: idx % 3 === 0 ? 'High' : 'Normal',
      status: r.status === 'Dirty' ? 'Pending' : r.status === 'Cleaning' ? 'In Progress' : 'Completed',
      notes: 'Standard turnover', updatedAt: todayOffset(0)
    }));

    const maintenanceOrders = [
      { id: 'WO101', hotelId: 'H1', roomNumber: '502', equipment: 'Split AC Unit', issue: 'AC not cooling properly', priority: 'High', assignedTo: 'Manoj Tiwari', status: 'In Progress', partsUsed: 'Refrigerant R32', createdAt: todayOffset(-1) },
      { id: 'WO102', hotelId: 'H1', roomNumber: '503', equipment: 'Bathroom Plumbing', issue: 'Hot water valve leakage', priority: 'Urgent', assignedTo: 'Manoj Tiwari', status: 'Pending', partsUsed: '', createdAt: todayOffset(0) },
      { id: 'WO103', hotelId: 'H1', roomNumber: 'Lobby', equipment: 'Main Elevator #2', issue: 'Scheduled preventive check', priority: 'Normal', assignedTo: 'Manoj Tiwari', status: 'Completed', partsUsed: 'Lubricant', createdAt: todayOffset(-3) }
    ];

    const menuItems = [
      { id: 'M1', name: 'Butter Chicken', category: 'Main Course', price: 480, available: true },
      { id: 'M2', name: 'Paneer Tikka Masala', category: 'Main Course', price: 420, available: true },
      { id: 'M3', name: 'Dal Makhani', category: 'Main Course', price: 360, available: true },
      { id: 'M4', name: 'Garlic Naan', category: 'Breads', price: 95, available: true },
      { id: 'M5', name: 'Hyderabadi Biryani', category: 'Rice', price: 450, available: true },
      { id: 'M6', name: 'Caesar Salad', category: 'Starters', price: 320, available: true },
      { id: 'M7', name: 'Club Sandwich', category: 'Snacks', price: 290, available: true },
      { id: 'M8', name: 'Margherita Pizza', category: 'Continental', price: 460, available: true },
      { id: 'M9', name: 'Fresh Lime Soda', category: 'Beverages', price: 140, available: true },
      { id: 'M10', name: 'Cappuccino', category: 'Beverages', price: 180, available: true },
      { id: 'M11', name: 'Gulab Jamun (2 pcs)', category: 'Desserts', price: 160, available: true },
      { id: 'M12', name: 'Chocolate Brownie', category: 'Desserts', price: 220, available: true }
    ];

    const restaurantTables = Array.from({ length: 10 }, (_, i) => ({
      id: `T${i + 1}`, number: `T-${i + 1}`, capacity: i % 2 === 0 ? 4 : 2,
      status: i < 3 ? 'Occupied' : i === 3 ? 'Reserved' : 'Available'
    }));

    const kitchenOrders = [
      { id: 'KOT101', hotelId: 'H1', tableOrRoom: 'Table T-1', items: '2x Butter Chicken, 3x Garlic Naan', total: 1245, status: 'Preparing', type: 'Dine-In', time: '12:40 PM' },
      { id: 'KOT102', hotelId: 'H1', tableOrRoom: 'Room 101', items: '1x Club Sandwich, 2x Cappuccino', total: 650, status: 'Pending', type: 'Room Service', time: '12:52 PM' },
      { id: 'KOT103', hotelId: 'H1', tableOrRoom: 'Table T-2', items: '1x Hyderabadi Biryani, 1x Fresh Lime Soda', total: 590, status: 'Ready', type: 'Dine-In', time: '12:30 PM' }
    ];

    const roomServiceRequests = [
      { id: 'RS101', hotelId: 'H1', bookingId: 'BK1001', roomNumber: '101', guestId: 'G1', guestName: 'Aarav Khanna', type: 'Food Order', details: '1x Club Sandwich, 2x Cappuccino', priority: 'Normal', assignedTo: 'Chef Ranveer', status: 'In Progress', charge: 650, createdAt: todayOffset(0) },
      { id: 'RS102', hotelId: 'H1', bookingId: 'BK1002', roomNumber: '102', guestId: 'G2', guestName: 'Vivaan Sharma', type: 'Extra Towels', details: '2 bath towels & 1 hand towel', priority: 'High', assignedTo: 'Ramesh Kumar', status: 'Pending', charge: 0, createdAt: todayOffset(0) },
      { id: 'RS103', hotelId: 'H1', bookingId: 'BK1003', roomNumber: '103', guestId: 'G3', guestName: 'Aditya Patel', type: 'Laundry', details: '3 shirts, 2 trousers express', priority: 'Normal', assignedTo: 'Sunita Rao', status: 'Completed', charge: 450, createdAt: todayOffset(-1) }
    ];

    const inventoryItems = [
      { id: 'INV01', name: 'Bath Towels (White)', category: 'Housekeeping', stock: 180, minStock: 50, unit: 'pcs', price: 320, expiry: 'N/A' },
      { id: 'INV02', name: 'Shampoo Mini Bottles', category: 'Housekeeping', stock: 42, minStock: 60, unit: 'pcs', price: 25, expiry: '2027-06-30' },
      { id: 'INV03', name: 'Basmati Rice (25kg)', category: 'Kitchen F&B', stock: 14, minStock: 8, unit: 'bags', price: 2400, expiry: '2027-03-15' },
      { id: 'INV04', name: 'Fresh Cream (1L)', category: 'Kitchen F&B', stock: 6, minStock: 10, unit: 'packs', price: 210, expiry: todayOffset(5) },
      { id: 'INV05', name: 'LED Bulbs 9W', category: 'Maintenance', stock: 45, minStock: 20, unit: 'pcs', price: 110, expiry: 'N/A' },
      { id: 'INV06', name: 'Coffee Beans (1kg)', category: 'Kitchen F&B', stock: 12, minStock: 5, unit: 'packs', price: 950, expiry: '2027-01-20' }
    ];

    const purchaseOrders = [
      { id: 'PO501', supplier: 'Metro Hospitality Supplies', item: 'Shampoo Mini Bottles', qty: 200, total: 5000, status: 'Approved', date: todayOffset(-1) },
      { id: 'PO502', supplier: 'FreshFarm Dairy', item: 'Fresh Cream (1L)', qty: 25, total: 5250, status: 'Pending', date: todayOffset(0) }
    ];

    const expenses = [
      { id: 'EXP101', category: 'Utilities', description: 'Monthly Electricity Bill', amount: 145000, vendor: 'Tata Power', date: todayOffset(-4), status: 'Paid' },
      { id: 'EXP102', category: 'F&B Supplies', description: 'Weekly Produce & Dairy', amount: 42500, vendor: 'FreshFarm Dairy', date: todayOffset(-2), status: 'Paid' },
      { id: 'EXP103', category: 'Maintenance', description: 'HVAC Annual Service', amount: 18500, vendor: 'CoolAir Services', date: todayOffset(-1), status: 'Pending' }
    ];

    const securityLogs = [
      { id: 'SEC101', type: 'Visitor', name: 'Rahul Verma', purpose: 'Meeting Guest in Room 104', vehicle: 'MH-01-AB-4421', time: '10:15 AM', status: 'Checked In' },
      { id: 'SEC102', type: 'Incident', name: 'Parking Gate B', purpose: 'Minor bumper scratch reported', vehicle: 'MH-02-CD-9910', time: '11:40 AM', status: 'Resolved' }
    ];

    const notifications = [
      { id: 'N1', title: 'New Check-In Today', message: 'Room 101 (Aarav Khanna) checked in.', time: '10 mins ago', read: false },
      { id: 'N2', title: 'Low Stock Alert', message: 'Shampoo Mini Bottles below minimum stock (42/60).', time: '35 mins ago', read: false },
      { id: 'N3', title: 'Maintenance Urgent', message: 'Room 503 hot water valve leakage reported.', time: '1 hr ago', read: false }
    ];

    const auditLogs = [
      { id: 'AUD1', user: 'Priya Nair (Hotel Admin)', action: 'Updated Room 502 status to Out of Order', time: todayOffset(0) + ' 09:30' },
      { id: 'AUD2', user: 'Riya Verma (Receptionist)', action: 'Checked in Booking BK1001 (Aarav Khanna)', time: todayOffset(0) + ' 10:05' },
      { id: 'AUD3', user: 'Priya Nair (Hotel Admin)', action: 'Recorded payment PAY3001 (₹5,880)', time: todayOffset(0) + ' 11:20' }
    ];

    return {
      hotels, users, roomTypes, rooms, guests, bookings, invoices, payments,
      housekeepingTasks, maintenanceOrders, menuItems, restaurantTables, kitchenOrders,
      roomServiceRequests, inventoryItems, purchaseOrders, expenses, securityLogs,
      notifications, auditLogs,
      rolePermissions: window.RBAC.DEFAULT_ROLE_PERMISSIONS
    };
  }

  function initStore() {
    if (!localStorage.getItem(PREFIX + 'initialized')) {
      const seed = generateSeedData();
      Object.keys(seed).forEach(k => {
        localStorage.setItem(PREFIX + k, JSON.stringify(seed[k]));
      });
      localStorage.setItem(PREFIX + 'initialized', 'true');
    }
  }

  window.Store = {
    init: initStore,
    get(key) {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    },
    set(key, val) {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
    },
    addAudit(user, action) {
      const logs = this.get('auditLogs') || [];
      logs.unshift({
        id: 'AUD' + Date.now(),
        user: `${user.name} (${user.role})`,
        action,
        time: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
      this.set('auditLogs', logs.slice(0, 100));
    },
    addNotification(title, message) {
      const notifs = this.get('notifications') || [];
      notifs.unshift({ id: 'N' + Date.now(), title, message, time: 'Just now', read: false });
      this.set('notifications', notifs.slice(0, 50));
    },
    resetDemoData() {
      Object.keys(localStorage).forEach(k => {
        if (k.startsWith(PREFIX)) localStorage.removeItem(k);
      });
      initStore();
    }
  };

  window.Store.init();
})();
