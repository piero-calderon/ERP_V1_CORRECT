/* ============================================================
   js/modules/navigation.js
   GEA Services · Sistema de Contabilidad
   ============================================================ */

function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (el) el.classList.add('active');
  const [title, subtitle] = PAGE_TITLES[id] || [id, ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-sub').textContent   = subtitle;
}

function updateSessionDisplay() {
  const sessionData = localStorage.getItem('gea_session_user');
  const active = sessionData ? JSON.parse(sessionData) : (DB.usuarios[0] || {});
  if (!active.name) return;
  const initials = active.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  document.getElementById('session-user-name').textContent    = active.name;
  document.getElementById('session-user-role').textContent    = active.rol || 'Contabilidad';
  document.getElementById('user-avatar-initials').textContent = initials;
}

function updateNotifDot() {
  const alertas = DB.cuentasPorCobrar.filter(c => c.estado === 'Vencido').length
                + DB.cuentasPorPagar.filter(c => c.estado === 'Vencido').length
                + DB.asientos.filter(a => a.estado === 'Borrador').length;
  document.getElementById('notif-dot').style.display = alertas > 0 ? '' : 'none';
}

let _notifOpen = false;
function toggleNotifPanel() {
  if (_notifOpen) { _notifOpen = false; return; }
  const alerts = [
    ...DB.cuentasPorCobrar.filter(c => c.estado === 'Vencido').map(c => `⚠️ CxC vencida: ${c.id} — ${fmt(c.saldo)}`),
    ...DB.cuentasPorPagar.filter(c => c.estado === 'Vencido').map(c => `⚠️ CxP vencida: ${c.id} — ${fmt(c.saldo)}`),
    ...DB.asientos.filter(a => a.estado === 'Borrador').map(a => `📋 Asiento borrador: ${a.id}`),
  ];
  showToast(
    alerts.length ? alerts.slice(0, 3).join('\n') : 'Sin alertas activas ✓',
    alerts.length ? 'error' : 'success'
  );
  _notifOpen = true;
  setTimeout(() => { _notifOpen = false; }, 3000);
}

function logoutUser() {
  localStorage.removeItem('gea_session_user');
  sessionStorage.removeItem('SESSION_USER');
  window.location.replace('../login.html');
}
