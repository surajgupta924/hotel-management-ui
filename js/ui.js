/**
 * Reusable UI Helpers: Modals, Toasts, Badges, Charts, Access Denied
 */
window.UI = {
  charts: {},

  refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  },

  formatCurrency(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  },

  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  openModal(title, bodyHtml, footerHtml = '') {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    const footer = document.getElementById('modal-footer');
    if (footerHtml) {
      footer.innerHTML = footerHtml;
      footer.classList.remove('hidden');
    } else {
      footer.innerHTML = '';
      footer.classList.add('hidden');
    }
    document.getElementById('modal-backdrop').classList.remove('hidden');
    this.refreshIcons();
  },

  closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  },

  badge(status) {
    const map = {
      'Available': 'badge-green', 'Active': 'badge-green', 'Completed': 'badge-green', 'Paid': 'badge-green', 'Ready': 'badge-green', 'Inspected': 'badge-green', 'Approved': 'badge-green', 'Resolved': 'badge-green',
      'Confirmed': 'badge-blue', 'Checked In': 'badge-purple', 'Occupied': 'badge-purple', 'In Progress': 'badge-blue', 'Preparing': 'badge-blue', 'Cleaning': 'badge-blue',
      'Reserved': 'badge-orange', 'Pending': 'badge-orange', 'Dirty': 'badge-orange', 'Partial': 'badge-orange', 'Inquiry': 'badge-gray', 'Checked Out': 'badge-gray',
      'Out of Order': 'badge-red', 'Blocked': 'badge-red', 'Cancelled': 'badge-red', 'No Show': 'badge-red', 'Suspended': 'badge-red', 'Unpaid': 'badge-red', 'Urgent': 'badge-red', 'High': 'badge-orange'
    };
    const cls = map[status] || 'badge-gray';
    return `<span class="badge ${cls}">${status}</span>`;
  },

  renderAccessDenied(moduleName) {
    return `
      <div class="access-denied-box">
        <i data-lucide="shield-x"></i>
        <h2>Access Denied</h2>
        <p class="text-muted mt-2">You do not have permission to access <strong>${moduleName}</strong>.</p>
        <p class="text-muted mt-2" style="font-size:12px;">Contact your Hotel Administrator if you believe this is an error.</p>
        <a href="#dashboard" class="btn btn-primary mt-4">Return to Dashboard</a>
      </div>
    `;
  },

  renderChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    this.charts[canvasId] = new Chart(canvas, config);
  }
};
