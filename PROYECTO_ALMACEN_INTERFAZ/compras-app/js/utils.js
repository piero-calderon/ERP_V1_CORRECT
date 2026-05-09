/* ============================================================
   utils.js — Constantes y funciones reutilizables
   GEA Services · Sistema de Compras
   ============================================================ */

const OC_STATUS_BADGE = {
  'Borrador':   'b-gray',
  'Pendiente':  'b-amber',
  'Aprobada':   'b-blue',
  'Recibida':   'b-green',
  'Cancelada':  'b-red',
};

const PAGE_TITLES = {
  inicio:       ['Inicio',                '— Panel de acceso rápido'],
  dashboard:    ['Dashboard',             '— Vista general de compras'],
  proveedores:  ['Proveedores',           '— Gestión de proveedores'],
  ordenes:      ['Órdenes de Compra',     '— Seguimiento de OC'],
  recepciones:  ['Recepciones',           '— Control de recepciones'],
  solicitudes:  ['Solicitudes',           '— Solicitudes de compra'],
  pagos:        ['Pagos a Proveedores',   '— Control de pagos'],
  reportes:     ['Reportes',              '— Métricas de compras'],
  config:       ['Configuración',         '— Parámetros del sistema'],
};

/* ── HELPERS DE BADGE ──────────────────────────────────────── */

function badgeStatus(s) {
  const map = {
    'Borrador':   'b-gray',
    'Pendiente':  'b-amber',
    'Aprobada':   'b-blue',
    'Recibida':   'b-green',
    'Cancelada':  'b-red',
    'Pagado':     'b-green',
    'Vencido':    'b-red',
    'Activo':     'b-green',
    'Inactivo':   'b-red',
    'Aprobada_s': 'b-green',
    'En proceso': 'b-blue',
    'Rechazada':  'b-red',
    'Alta':       'b-red',
    'Media':      'b-amber',
    'Baja':       'b-gray',
    'Conforme':   'b-green',
    'No conforme':'b-red',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function getOcTotal(oc) {
  return oc.items.reduce((a, i) => a + i.qty * i.precio, 0);
}

function formatSol(n) {
  return '€ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}


/* ── HELPERS DE FECHA / ID ─────────────────────────────────── */

function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-PE'); }

function nextOcId() {
  const nums = DB.ordenes.map(o => parseInt(o.id.replace('OC-', '')) || 0);
  return 'OC-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}
function nextPrvId() {
  const nums = DB.proveedores.map(p => parseInt(p.id.replace('PRV-', '')) || 0);
  return 'PRV-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextRecId() {
  const nums = DB.recepciones.map(r => parseInt(r.id.replace('REC-', '')) || 0);
  return 'REC-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextSolId() {
  const nums = DB.solicitudes.map(s => parseInt(s.id.replace('SOL-', '')) || 0);
  return 'SOL-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextPagId() {
  const nums = DB.pagos.map(p => parseInt(p.id.replace('PAG-', '')) || 0);
  return 'PAG-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}


/* ── DOM HELPERS ───────────────────────────────────────────── */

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
  const labels   = ['Ene','Feb','Mar','Abr','May','Jun','Jul'];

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

function confirmAction(msg, fn) {
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('confirm-ok-btn').onclick  = () => { fn(); closeModal('modal-confirm'); };
  openModal('modal-confirm');
}


/* ── EXPORTAR CSV ──────────────────────────────────────────── */

function exportCSV() {
  const activePage = document.querySelector('.page.active')?.id;
  let rows = [], headers = [];

  switch (activePage) {
    case 'page-ordenes':
      headers = ['ID','Proveedor','Total €','Fecha','Entrega','Estado','Pago','Solicitante'];
      rows    = DB.ordenes.map(o => [o.id, o.proveedor, getOcTotal(o).toFixed(2), o.fecha, o.entrega, o.estado, o.pago, o.solicitante]);
      break;
    case 'page-proveedores':
      headers = ['ID','Nombre','RUC','Contacto','Email','Teléfono','Categoría','País','Estado','Condición'];
      rows    = DB.proveedores.map(p => [p.id,p.nombre,p.ruc,p.contacto,p.email,p.telefono,p.categoria,p.pais,p.estado,p.condicion]);
      break;
    case 'page-recepciones':
      headers = ['ID','OC','Proveedor','Fecha','Items','Conforme','Observaciones','Receptor'];
      rows    = DB.recepciones.map(r => [r.id,r.oc,r.proveedor,r.fecha,r.items,r.conforme?'Sí':'No',r.obs,r.receptor]);
      break;
    case 'page-solicitudes':
      headers = ['ID','Descripción','Área','Solicitante','Fecha','Prioridad','Estado','OC'];
      rows    = DB.solicitudes.map(s => [s.id,s.descripcion,s.area,s.solicitante,s.fecha,s.prioridad,s.estado,s.oc]);
      break;
    case 'page-pagos':
      headers = ['ID','OC','Proveedor','Monto €','Método','Fecha','Estado','Vencimiento'];
      rows    = DB.pagos.map(p => [p.id,p.oc,p.proveedor,p.monto,p.metodo,p.fecha,p.estado,p.vencimiento]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar');
      return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Compras_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const payload = { version: '1.0', timestamp: new Date().toISOString(), modulo: 'Compras', data: DB };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Compras_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
