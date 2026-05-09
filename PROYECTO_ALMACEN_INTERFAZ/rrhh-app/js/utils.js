/* ============================================================
   utils.js — RRHH GEA Services · €
   ============================================================ */

const PAGE_TITLES = {
  inicio:        ['Inicio',                    '— Panel de acceso rápido'],
  dashboard:     ['Dashboard',                 '— Resumen general de RRHH'],
  empleados:     ['Empleados',                 '— Plantilla del almacén'],
  contratos:     ['Contratos',                 '— Gestión de contratos laborales'],
  nomina:        ['Nómina / Planilla',         '— Liquidaciones del período'],
  asistencia:    ['Asistencia y Turnos',       '— Marcaje rápido del personal'],
  vacaciones:    ['Vacaciones y Permisos',     '— Solicitudes y aprobaciones'],
  evaluaciones:  ['Evaluación de Desempeño',   '— Resultados por empleado'],
  reclutamiento: ['Reclutamiento',             '— Postulantes y selección'],
  capacitaciones:['Capacitaciones',            '— Formación obligatoria y voluntaria'],
  organigrama:   ['Organigrama Interactivo',   '— Estructura jerárquica del equipo'],
  config:        ['Configuración',             '— Parámetros del sistema'],
};

/* ── BADGES ────────────────────────────────────────────────── */
function badgeStatus(s) {
  const map = {
    'Activo':'b-green', 'Inactivo':'b-red',
    'Vigente':'b-green', 'Vencido':'b-red',
    'Pagada':'b-green', 'Pendiente':'b-amber',
    'Presente':'b-green', 'Ausente':'b-red',
    'Tardanza':'b-amber', 'Justificado':'b-blue',
    'Sin marcar':'b-gray',
    'Aprobada':'b-green', 'Rechazada':'b-red',
    'Completada':'b-green', 'Programada':'b-blue',
    'Entrevistado':'b-blue', 'Seleccionado':'b-green',
    'Descartado':'b-red',
    'Indefinido':'b-blue', 'Tiempo determinado':'b-amber',
    'Excelente':'b-green', 'Bueno':'b-blue',
    'Regular':'b-amber', 'Deficiente':'b-red',
    'Obligatoria':'b-red', 'Voluntaria':'b-gray',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function turnoChip(t) {
  if (!t) return '<span class="badge b-gray">—</span>';
  if (t.includes('Mañana')) return '<span class="badge b-blue">☀ Mañana</span>';
  if (t.includes('Tarde'))  return '<span class="badge b-amber">🌤 Tarde</span>';
  if (t.includes('Noche'))  return '<span class="badge b-purple">🌙 Noche</span>';
  return `<span class="badge b-gray">${t}</span>`;
}

function nivelChip(n) {
  const map = { 'Excelente':'b-green', 'Bueno':'b-blue', 'Regular':'b-amber', 'Deficiente':'b-red' };
  return `<span class="badge ${map[n] || 'b-gray'}">${n}</span>`;
}

function getInitials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function avatarColor(name) {
  const colors = ['#6366f1','#4a9eff','#2ecc8a','#f5a623','#9b7dff','#22d3c8','#e84040','#f55a8e'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function avatar(name, size = 36) {
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${avatarColor(name)};color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:${size*0.4}px;flex-shrink:0">${getInitials(name)}</div>`;
}

/* ── MONEDA € ──────────────────────────────────────────────── */
function fmt(n) {
  if (n === undefined || n === null) return '€ 0,00';
  return '€ ' + Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ── HELPERS ───────────────────────────────────────────────── */
function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-ES'); }
function getEmpleado(id) { return DB.empleados.find(e => e.id === id); }
function getNombre(id)   { return DB.empleados.find(e => e.id === id)?.nombre || id; }

function nextId(arr, prefix, pad = 3) {
  const nums = arr.map(x => parseInt(x.id.replace(prefix + '-', '')) || 0);
  return prefix + '-' + String(Math.max(0, ...nums) + 1).padStart(pad, '0');
}

function fillSelect(id, opts, selected = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = opts.map(o => `<option${o === selected ? ' selected' : ''}>${o}</option>`).join('');
}

function fillSelectEmpleados(id, selected = '', includeEmpty = false) {
  const el = document.getElementById(id);
  if (!el) return;
  let opts = includeEmpty ? '<option value="">— ninguno —</option>' : '';
  opts += DB.empleados.filter(e => e.estado === 'Activo').map(e =>
    `<option value="${e.id}"${e.id === selected ? ' selected' : ''}>${e.id} — ${e.nombre} (${e.cargo})</option>`
  ).join('');
  el.innerHTML = opts;
}

function filterTable(tbodyId, value) {
  const v = value.toLowerCase();
  document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
    tr.style.display = tr.textContent.toLowerCase().includes(v) ? '' : 'none';
  });
}

function filterTableSelect(tbodyId, value, colIndex) {
  document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
    if (!value) { tr.style.display = ''; return; }
    const td = tr.querySelectorAll('td')[colIndex];
    tr.style.display = (td && td.textContent.includes(value)) ? '' : 'none';
  });
}

/* ── TOAST + CONFIRM ───────────────────────────────────────── */
function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = 'toast' + (type ? ' ' + type : '');
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

function confirmAction(msg, fn) {
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('confirm-ok-btn').onclick = () => { fn(); closeModal('modal-confirm'); };
  openModal('modal-confirm');
}

/* ── EXPORT ────────────────────────────────────────────────── */
function exportCSV() {
  const activePage = document.querySelector('.page.active')?.id;
  let rows = [], headers = [];
  switch (activePage) {
    case 'page-empleados':
      headers = ['ID','Nombre','DNI','Cargo','Depto','Zona','Turno','Contrato','Estado','Ingreso','Salario €'];
      rows = DB.empleados.map(e => [e.id,e.nombre,e.dni,e.cargo,e.depto,e.zona,e.turno,e.contrato,e.estado,e.ingreso,e.salario]);
      break;
    case 'page-nomina':
      headers = ['ID','Período','Empleado','Salario Base €','H.Extras','Plus Noche €','Descuentos €','Neto €','Estado'];
      rows = DB.nomina.map(n => [n.id,n.periodo,getNombre(n.empleado),n.salarioBase,n.hExtras,n.plusNoche,n.descuentos,n.neto,n.estado]);
      break;
    case 'page-asistencia':
      headers = ['ID','Empleado','Fecha','Entrada','Salida','Horas','Estado','Obs'];
      rows = DB.asistencia.map(a => [a.id,getNombre(a.empleado),a.fecha,a.entrada,a.salida,a.horas,a.estado,a.obs]);
      break;
    case 'page-vacaciones':
      headers = ['ID','Empleado','Tipo','Inicio','Fin','Días','Estado'];
      rows = DB.vacaciones.map(v => [v.id,getNombre(v.empleado),v.tipo,v.inicio,v.fin,v.dias,v.estado]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar'); return;
  }
  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: `GEA_RRHH_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify({ version:'2.0', timestamp: new Date().toISOString(), modulo:'RRHH', moneda:'EUR', data: DB }, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: `GEA_RRHH_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
