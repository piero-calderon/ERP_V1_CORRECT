/* ============================================================
   utils.js — Constantes y funciones reutilizables
   GEA Services · Sistema de Producción
   ============================================================ */


/* ── CONSTANTES GLOBALES ───────────────────────────────────── */

const OP_STATUS_BADGE = {
  'Completada':  'b-green',
  'En proceso':  'b-amber',
  'Pendiente':   'b-gray',
  'Pausada':     'b-red',
};

const MNT_STATUS_BADGE = {
  'Pendiente':   'b-amber',
  'En curso':    'b-blue',
  'Programado':  'b-purple',
  'Completado':  'b-green',
};

const MAQ_STATUS_BADGE = {
  'Operativa':     'b-green',
  'En revisión':   'b-amber',
  'Mantenimiento': 'b-red',
};

const LINEA_CLASS = {
  L1: 'z1', L2: 'z2', L3: 'z3', L4: 'z4',
};

const PAGE_TITLES = {
  inicio:         ['Inicio',               '— Panel de acceso rápido'],
  dashboard:      ['Dashboard',            '— Vista general de producción'],
  ordenes:        ['Órdenes de Producción','— Gestión de órdenes activas'],
  maquinas:       ['Máquinas',             '— Estado del parque de máquinas'],
  calidad:        ['Control de Calidad',   '— Inspecciones y resultados'],
  mantenimiento:  ['Mantenimiento',        '— Plan de mantenimiento'],
  reportes:       ['Reportes',             '— Métricas de producción'],
  config:         ['Configuración',        '— Parámetros del sistema'],
};


/* ── HELPERS DE BADGE ──────────────────────────────────────── */

function badgeStatus(s) {
  const map = {
    'Completada':  'b-green',
    'En proceso':  'b-amber',
    'Pendiente':   'b-gray',
    'Pausada':     'b-red',
    'Operativa':   'b-green',
    'En revisión': 'b-amber',
    'Mantenimiento':'b-red',
    'Aprobado':    'b-green',
    'Rechazado':   'b-red',
    'En curso':    'b-blue',
    'Programado':  'b-purple',
    'Alta':        'b-red',
    'Media':       'b-amber',
    'Baja':        'b-gray',
    'Activo':      'b-green',
    'Inactivo':    'b-red',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function prioridadBadge(p) {
  const map = { 'Alta': 'b-red', 'Media': 'b-amber', 'Baja': 'b-gray' };
  return `<span class="badge ${map[p] || 'b-gray'}">${p}</span>`;
}

function progresoBarra(producido, total, color = 'var(--blue)') {
  if (!total) return '';
  const pct = Math.round((producido / total) * 100);
  return `
    <div style="display:flex;align-items:center;gap:8px">
      <div class="progress-bar" style="flex:1">
        <div class="progress-fill" style="width:${pct}%;background:${pct===100?'var(--green)':color}"></div>
      </div>
      <span style="font-size:10px;font-family:var(--mono);color:var(--text3);min-width:28px">${pct}%</span>
    </div>`;
}


/* ── HELPERS DE FECHA / ID ─────────────────────────────────── */

function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-PE'); }

function nextOpId() {
  const nums = DB.ordenes.map(o => parseInt(o.id.replace('OP-', '')) || 0);
  return 'OP-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}
function nextMaqId() {
  const nums = DB.maquinas.map(m => parseInt(m.id.replace('MAQ-', '')) || 0);
  return 'MAQ-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextIcId() {
  const nums = DB.calidad.map(c => parseInt(c.id.replace('IC-', '')) || 0);
  return 'IC-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextMntId() {
  const nums = DB.mantenimientos.map(m => parseInt(m.id.replace('MNT-', '')) || 0);
  return 'MNT-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}


/* ── HELPERS DE DOM ────────────────────────────────────────── */

function fillSelect(id, opts, selected = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = opts.map(o => `<option${o === selected ? ' selected' : ''}>${o}</option>`).join('');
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


/* ── MINI CHART ────────────────────────────────────────────── */

function miniChart(elId, dataArr, colors) {
  const el = document.getElementById(elId);
  if (!el) return;
  const isDouble = Array.isArray(dataArr[0]);
  const flat     = isDouble ? [...dataArr[0], ...dataArr[1]] : dataArr;
  const max      = Math.max(...flat) || 1;
  const labels   = ['S1','S2','S3','S4','S5','S6','S7'];

  el.innerHTML = labels.map((label, i) => {
    if (isDouble) {
      const h1 = Math.round(dataArr[0][i] / max * 100);
      const h2 = Math.round(dataArr[1][i] / max * 100);
      return `
        <div class="bar-wrap">
          <div style="display:flex;gap:2px;align-items:flex-end;height:100px">
            <div class="bar" style="background:${colors[0]};height:${h1}px;width:10px" title="${dataArr[0][i]}"></div>
            <div class="bar" style="background:${colors[1]};height:${h2}px;width:10px" title="${dataArr[1][i]}"></div>
          </div>
          <div class="bar-lbl">${label}</div>
        </div>`;
    }
    const h = Math.round(dataArr[i] / max * 100);
    return `
      <div class="bar-wrap">
        <div class="bar" style="background:${colors[0]};height:${h}px" title="${dataArr[i]}"></div>
        <div class="bar-lbl">${label}</div>
      </div>`;
  }).join('');
}


/* ── TOAST ─────────────────────────────────────────────────── */

function showToast(message, type = '') {
  const toast       = document.getElementById('toast');
  toast.textContent = message;
  toast.className   = 'toast' + (type ? ' ' + type : '');
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}


/* ── CONFIRM DIALOG ────────────────────────────────────────── */

function confirmAction(msg, fn) {
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('confirm-ok-btn').onclick  = () => {
    fn();
    closeModal('modal-confirm');
  };
  openModal('modal-confirm');
}


/* ── EXPORTAR CSV ──────────────────────────────────────────── */

function exportCSV() {
  const activePage = document.querySelector('.page.active')?.id;
  let rows = [], headers = [];

  switch (activePage) {
    case 'page-ordenes':
      headers = ['ID','Producto','Línea','Cantidad','Producido','Estado','Inicio','Fin','Operario','Prioridad'];
      rows    = DB.ordenes.map(o => [o.id,o.producto,o.linea,o.cantidad,o.producido,o.estado,o.inicio,o.fin,o.op,o.prioridad]);
      break;
    case 'page-maquinas':
      headers = ['ID','Nombre','Línea','Estado','Mantenimiento','Turno','Operario','Obs'];
      rows    = DB.maquinas.map(m => [m.id,m.nombre,m.linea,m.estado,m.mantenimiento,m.turno,m.op,m.obs]);
      break;
    case 'page-calidad':
      headers = ['ID','OP','Producto','Lote','Aprobados','Rechazados','Defecto','Fecha','Inspector','Resultado'];
      rows    = DB.calidad.map(c => [c.id,c.op,c.producto,c.lote,c.aprobados,c.rechazados,c.defecto,c.fecha,c.inspector,c.resultado]);
      break;
    case 'page-mantenimiento':
      headers = ['ID','Máquina','Tipo','Descripción','Fecha','Técnico','Estado','Duración'];
      rows    = DB.mantenimientos.map(m => [m.id,m.maquina,m.tipo,m.descripcion,m.fecha,m.tecnico,m.estado,m.duracion]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar');
      return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Produccion_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const payload = { version: '1.0', timestamp: new Date().toISOString(), modulo: 'Producción', data: DB };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Produccion_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
