/* ============================================================
   js/modules/navigation.js — Navegación entre páginas
   GEA Services · Sistema de Producción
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
  let active;
  if (sessionData) {
    active = JSON.parse(sessionData);
  } else {
    active = DB.usuarios.find(u => u.estado === 'Activo') || DB.usuarios[0];
  }
  if (!active) return;

  const initials = active.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  document.getElementById('session-user-name').textContent    = active.name;
  document.getElementById('session-user-role').textContent    = active.rol;
  document.getElementById('user-avatar-initials').textContent = initials;
}

function updateNotifDot() {
  const alertas = DB.ordenes.filter(o => o.estado === 'Pausada').length +
                  DB.maquinas.filter(m => m.estado !== 'Operativa').length;
  document.getElementById('notif-dot').style.display = alertas > 0 ? '' : 'none';
}

let _notifOpen = false;
function toggleNotifPanel() {
  if (_notifOpen) { _notifOpen = false; return; }

  const alerts = [
    ...DB.ordenes.filter(o => o.estado === 'Pausada').map(o => `⏸ OP pausada: ${o.id} - ${o.producto}`),
    ...DB.maquinas.filter(m => m.estado === 'En revisión').map(m => `⚠️ En revisión: ${m.nombre}`),
    ...DB.maquinas.filter(m => m.estado === 'Mantenimiento').map(m => `🔧 En mantenimiento: ${m.nombre}`),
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
