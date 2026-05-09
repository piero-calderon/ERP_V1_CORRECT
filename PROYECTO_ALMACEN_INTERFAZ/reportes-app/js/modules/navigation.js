/* ============================================================
   js/modules/navigation.js
   GEA Services · Sistema de Reportes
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
  document.getElementById('session-user-role').textContent    = active.rol || 'Reportes';
  document.getElementById('user-avatar-initials').textContent = initials;
}

function updateNotifDot() {
  const alertas = DB.reportesGuardados.filter(r => r.estado === 'Pendiente').length;
  document.getElementById('notif-dot').style.display = alertas > 0 ? '' : 'none';
}

let _notifOpen = false;
function toggleNotifPanel() {
  if (_notifOpen) { _notifOpen = false; return; }
  const alerts = DB.reportesGuardados.filter(r => r.estado === 'Pendiente')
    .map(r => `⏳ Reporte pendiente: ${r.nombre}`);
  showToast(
    alerts.length ? alerts.slice(0, 3).join('\n') : 'Todos los reportes generados ✓',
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

/* ── MODALES ───────────────────────────────────────────────── */

let editingRpt = null;

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openNewModal() {
  editingRpt = null;
  document.getElementById('modal-rpt-title').textContent = 'Generar Nuevo Reporte';
  document.getElementById('rpt-nombre').value  = '';
  document.getElementById('rpt-fecha').value   = todayISO();
  fillSelect('rpt-tipo',    DB.tiposReporte, 'Ventas');
  fillSelect('rpt-periodo', DB.periodos,     DB.periodos[DB.periodos.length - 1]);
  fillSelect('rpt-generado',DB.usuarios.map(u => u.name), DB.usuarios[0]?.name);
  fillSelect('rpt-formato', ['PDF','XLSX','CSV'], 'PDF');
  fillSelect('rpt-estado',  ['Pendiente','Generado'], 'Generado');
  openModal('modal-rpt');
}

function openEditRpt(idx) {
  editingRpt = idx;
  const r = DB.reportesGuardados[idx];
  document.getElementById('modal-rpt-title').textContent = 'Editar Reporte';
  document.getElementById('rpt-nombre').value  = r.nombre;
  document.getElementById('rpt-fecha').value   = r.fecha.split('/').reverse().join('-');
  fillSelect('rpt-tipo',    DB.tiposReporte, r.tipo);
  fillSelect('rpt-periodo', DB.periodos,     DB.periodos[0]);
  fillSelect('rpt-generado',DB.usuarios.map(u => u.name), r.generado);
  fillSelect('rpt-formato', ['PDF','XLSX','CSV'], r.formato);
  fillSelect('rpt-estado',  ['Pendiente','Generado'], r.estado);
  openModal('modal-rpt');
}

function saveRpt() {
  const nombre = document.getElementById('rpt-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }
  const [y, m, d] = document.getElementById('rpt-fecha').value.split('-');

  const entry = {
    id:       editingRpt !== null ? DB.reportesGuardados[editingRpt].id : nextRptId(),
    nombre,
    tipo:     document.getElementById('rpt-tipo').value,
    fecha:    `${d}/${m}/${y}`,
    generado: document.getElementById('rpt-generado').value,
    estado:   document.getElementById('rpt-estado').value,
    formato:  document.getElementById('rpt-formato').value,
  };

  if (editingRpt !== null) DB.reportesGuardados[editingRpt] = entry;
  else DB.reportesGuardados.unshift(entry);

  editingRpt = null;
  renderAll();
  closeModal('modal-rpt');
  showToast('Reporte guardado ✓', 'success');
}

function deleteRpt(i) {
  confirmAction(`¿Eliminar el reporte ${DB.reportesGuardados[i].id}?`, () => {
    DB.reportesGuardados.splice(i, 1);
    renderAll();
    showToast('Reporte eliminado');
  });
}

document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});
