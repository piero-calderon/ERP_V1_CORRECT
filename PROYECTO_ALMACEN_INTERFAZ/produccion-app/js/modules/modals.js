/* ============================================================
   js/modules/modals.js — Control de modales
   GEA Services · Sistema de Producción
   ============================================================ */

let editingOrden    = null;
let editingMaquina  = null;
let editingCalidad  = null;
let editingMnt      = null;

/* ── ABRIR / CERRAR GENÉRICO ───────────────────────────────── */

function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

/* ── MODAL: NUEVA ORDEN / EDITAR ───────────────────────────── */

function openNewModal() {
  const activePage = document.querySelector('.page.active')?.id;
  if      (activePage === 'page-ordenes')       openNewOrden();
  else if (activePage === 'page-maquinas')      openNewMaquina();
  else if (activePage === 'page-calidad')       openNewCalidad();
  else if (activePage === 'page-mantenimiento') openNewMnt();
  else showToast('Selecciona una sección para crear un registro', '');
}

/* Orden */
function openNewOrden(idx) {
  editingOrden = (idx !== undefined) ? idx : null;
  const o = editingOrden !== null ? DB.ordenes[editingOrden] : null;

  document.getElementById('modal-orden-title').textContent = o ? 'Editar Orden' : 'Nueva Orden de Producción';
  document.getElementById('op-producto').value  = o?.producto  || '';
  document.getElementById('op-cantidad').value  = o?.cantidad  || '';
  document.getElementById('op-producido').value = o?.producido || 0;
  document.getElementById('op-inicio').value    = o ? o.inicio.split('/').reverse().join('-') : todayISO();
  document.getElementById('op-fin').value       = o ? o.fin.split('/').reverse().join('-')    : '';
  fillSelect('op-linea',     DB.lineas,     o?.linea     || 'L1');
  fillSelect('op-operario',  DB.operarios,  o?.op         || DB.operarios[0]);
  fillSelect('op-estado',    ['Pendiente','En proceso','Pausada','Completada'], o?.estado || 'Pendiente');
  fillSelect('op-prioridad', ['Alta','Media','Baja'], o?.prioridad || 'Media');

  openModal('modal-orden');
}

/* Máquina */
function openNewMaquina(idx) {
  editingMaquina = (idx !== undefined) ? idx : null;
  const m = editingMaquina !== null ? DB.maquinas[editingMaquina] : null;

  document.getElementById('modal-maq-title').textContent = m ? 'Editar Máquina' : 'Nueva Máquina';
  document.getElementById('maq-nombre').value        = m?.nombre        || '';
  document.getElementById('maq-obs').value           = m?.obs           || '';
  document.getElementById('maq-mantenimiento').value = m ? m.mantenimiento.split('/').reverse().join('-') : '';
  fillSelect('maq-linea',   DB.lineas,     m?.linea  || 'L1');
  fillSelect('maq-turno',   ['Mañana','Tarde','Noche'], m?.turno || 'Mañana');
  fillSelect('maq-op',      DB.operarios,  m?.op     || DB.operarios[0]);
  fillSelect('maq-estado',  ['Operativa','En revisión','Mantenimiento'], m?.estado || 'Operativa');

  openModal('modal-maquina');
}

/* Calidad */
function openNewCalidad(idx) {
  editingCalidad = (idx !== undefined) ? idx : null;
  const c = editingCalidad !== null ? DB.calidad[editingCalidad] : null;

  document.getElementById('modal-cal-title').textContent = c ? 'Editar Inspección' : 'Nueva Inspección de Calidad';
  document.getElementById('cal-op').value         = c?.op         || '';
  document.getElementById('cal-producto').value   = c?.producto   || '';
  document.getElementById('cal-lote').value       = c?.lote       || 'LOT-' + Date.now().toString().slice(-6);
  document.getElementById('cal-aprobados').value  = c?.aprobados  || '';
  document.getElementById('cal-rechazados').value = c?.rechazados || 0;
  document.getElementById('cal-defecto').value    = c?.defecto    || '';
  document.getElementById('cal-fecha').value      = c ? c.fecha.split('/').reverse().join('-') : todayISO();
  fillSelect('cal-inspector', DB.operarios, c?.inspector || DB.operarios[0]);
  fillSelect('cal-resultado', ['Aprobado','Rechazado'], c?.resultado || 'Aprobado');

  openModal('modal-calidad');
}

/* Mantenimiento */
function openNewMnt(idx) {
  editingMnt = (idx !== undefined) ? idx : null;
  const m = editingMnt !== null ? DB.mantenimientos[editingMnt] : null;

  document.getElementById('modal-mnt-title').textContent = m ? 'Editar Mantenimiento' : 'Nuevo Mantenimiento';
  document.getElementById('mnt-descripcion').value = m?.descripcion || '';
  document.getElementById('mnt-duracion').value    = m?.duracion    || '';
  fillSelect('mnt-maquina', DB.maquinas.map(x => x.id), m?.maquina || DB.maquinas[0]?.id);
  fillSelect('mnt-tipo',    ['Preventivo','Correctivo','Predictivo'], m?.tipo || 'Preventivo');
  fillSelect('mnt-tecnico', DB.operarios, m?.tecnico || DB.operarios[0]);
  fillSelect('mnt-estado',  ['Pendiente','En curso','Completado','Programado'], m?.estado || 'Programado');
  document.getElementById('mnt-fecha').value = m ? m.fecha.split('/').reverse().join('-') : todayISO();

  openModal('modal-mantenimiento');
}

/* ── VER DETALLE ───────────────────────────────────────────── */

function showOrdenDetail(id) {
  const o = DB.ordenes.find(x => x.id === id);
  if (!o) return;
  const pct = o.cantidad ? Math.round((o.producido / o.cantidad) * 100) : 0;
  document.getElementById('detail-content').innerHTML = `
    <div class="detail-row"><span class="detail-key">ID Orden</span><span class="detail-val code">${o.id}</span></div>
    <div class="detail-row"><span class="detail-key">Producto</span><span class="detail-val">${o.producto}</span></div>
    <div class="detail-row"><span class="detail-key">Línea</span><span class="detail-val">${o.linea}</span></div>
    <div class="detail-row"><span class="detail-key">Cantidad objetivo</span><span class="detail-val code">${o.cantidad.toLocaleString()}</span></div>
    <div class="detail-row"><span class="detail-key">Producido</span><span class="detail-val code">${o.producido.toLocaleString()} (${pct}%)</span></div>
    <div class="detail-row"><span class="detail-key">Estado</span><span class="detail-val">${badgeStatus(o.estado)}</span></div>
    <div class="detail-row"><span class="detail-key">Prioridad</span><span class="detail-val">${prioridadBadge(o.prioridad)}</span></div>
    <div class="detail-row"><span class="detail-key">Operario</span><span class="detail-val">${o.op}</span></div>
    <div class="detail-row"><span class="detail-key">Inicio</span><span class="detail-val code">${o.inicio}</span></div>
    <div class="detail-row"><span class="detail-key">Fecha fin</span><span class="detail-val code">${o.fin}</span></div>`;
  document.getElementById('modal-detail-title').textContent = 'Detalle Orden ' + o.id;
  openModal('modal-detail');
}

/* Clic fuera del modal cierra */
document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});
