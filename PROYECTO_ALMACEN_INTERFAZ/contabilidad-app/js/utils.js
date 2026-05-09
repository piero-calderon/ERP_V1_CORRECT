/* ============================================================
   utils.js — Constantes y funciones reutilizables
   GEA Services · Sistema de Contabilidad
   ============================================================ */

const PAGE_TITLES = {
  inicio:       ['Inicio',              '— Panel de acceso rápido'],
  dashboard:    ['Dashboard',           '— Vista general contable'],
  asientos:     ['Libro Diario',        '— Registro de asientos'],
  plan:         ['Plan de Cuentas',     '— Catálogo de cuentas PCGE'],
  comprobantes: ['Comprobantes',        '— Registro de ventas'],
  cxc:          ['Cuentas por Cobrar',  '— Gestión de cobranzas'],
  cxp:          ['Cuentas por Pagar',   '— Gestión de pagos'],
  reportes:     ['Reportes',            '— Balance, P&G y más'],
  config:       ['Configuración',       '— Parámetros del sistema'],
};

/* ── BADGES ────────────────────────────────────────────────── */

function badgeStatus(s) {
  const map = {
    'Contabilizado': 'b-green',
    'Borrador':      'b-gray',
    'Anulado':       'b-red',
    'Emitida':       'b-green',
    'Anulada':       'b-red',
    'Pendiente':     'b-amber',
    'Pagado':        'b-green',
    'Cobrado':       'b-green',
    'Parcial':       'b-blue',
    'Vencido':       'b-red',
    'Activo':        'b-green',
    'Inactivo':      'b-red',
    'Activo_p':      'b-green',
    'Pasivo':        'b-amber',
    'Ingreso':       'b-green',
    'Egreso':        'b-red',
    'Patrimonio':    'b-purple',
    'Venta':         'b-green',
    'Compra':        'b-blue',
    'Planilla':      'b-purple',
    'Gasto':         'b-red',
    'Ajuste':        'b-amber',
    'Apertura':      'b-teal',
    'Cierre':        'b-gray',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function tipoBadge(t) {
  const map = {
    'Activo':    'b-blue',
    'Pasivo':    'b-amber',
    'Ingreso':   'b-green',
    'Egreso':    'b-red',
    'Patrimonio':'b-purple',
  };
  return `<span class="badge ${map[t] || 'b-gray'}">${t}</span>`;
}

/* ── FORMATO MONEDA ────────────────────────────────────────── */

function fmt(n) {
  if (n === undefined || n === null) return '€ 0.00';
  return '€ ' + Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getTotalAsiento(a) {
  return a.partidas.reduce((s, p) => s + p.debe, 0);
}

/* ── IDs ───────────────────────────────────────────────────── */

function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-PE'); }

function nextAstId() {
  const nums = DB.asientos.map(a => parseInt(a.id.replace('AST-', '')) || 0);
  return 'AST-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextCmpId(tipo) {
  const prefix = tipo === 'Factura' ? 'FAC' : tipo === 'Boleta' ? 'BOL' : 'CMP';
  const nums   = DB.comprobantes.filter(c => c.id.startsWith(prefix))
                                .map(c => parseInt(c.id.split('-')[1]) || 0);
  return prefix + '-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}
function nextCxcId() {
  const nums = DB.cuentasPorCobrar.map(c => parseInt(c.id.replace('CXC-', '')) || 0);
  return 'CXC-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextCxpId() {
  const nums = DB.cuentasPorPagar.map(c => parseInt(c.id.replace('CXP-', '')) || 0);
  return 'CXP-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}

/* ── DOM ───────────────────────────────────────────────────── */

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

/* ── CHART ─────────────────────────────────────────────────── */

function miniChart(elId, dataArr, colors) {
  const el = document.getElementById(elId);
  if (!el) return;
  const isDouble = Array.isArray(dataArr[0]);
  const flat     = isDouble ? [...dataArr[0], ...dataArr[1]] : dataArr;
  const max      = Math.max(...flat) || 1;
  const labels   = isDouble
    ? DB.balanceMensual.map(b => b.mes)
    : ['L1','L2','L3','L4','L5'];

  el.innerHTML = labels.map((label, i) => {
    if (isDouble) {
      const h1 = Math.round(dataArr[0][i] / max * 100);
      const h2 = Math.round(dataArr[1][i] / max * 100);
      return `
        <div class="bar-wrap">
          <div style="display:flex;gap:2px;align-items:flex-end;height:100px">
            <div class="bar" style="background:${colors[0]};height:${h1}px;width:10px" title="${fmt(dataArr[0][i])}"></div>
            <div class="bar" style="background:${colors[1]};height:${h2}px;width:10px" title="${fmt(dataArr[1][i])}"></div>
          </div>
          <div class="bar-lbl">${label}</div>
        </div>`;
    }
    const h = Math.round(dataArr[i] / max * 100);
    return `
      <div class="bar-wrap">
        <div class="bar" style="background:${colors[0]};height:${h}px" title="${fmt(dataArr[i])}"></div>
        <div class="bar-lbl">${label}</div>
      </div>`;
  }).join('');
}

/* ── TOAST / CONFIRM ───────────────────────────────────────── */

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
    case 'page-asientos':
      headers = ['ID','Fecha','Glosa','Tipo','Estado','Total €','Usuario'];
      rows    = DB.asientos.map(a => [a.id, a.fecha, a.glosa, a.tipo, a.estado, getTotalAsiento(a).toFixed(2), a.usuario]);
      break;
    case 'page-plan':
      headers = ['Código','Nombre','Tipo','Saldo €'];
      rows    = DB.planCuentas.map(c => [c.codigo, c.nombre, c.tipo, c.saldo.toFixed(2)]);
      break;
    case 'page-comprobantes':
      headers = ['ID','Tipo','Fecha','Cliente','RUC','Gravado','IGV','Total','Estado'];
      rows    = DB.comprobantes.map(c => [c.id, c.tipo, c.fecha, c.cliente, c.ruc, c.gravado, c.igv, c.total, c.estado]);
      break;
    case 'page-cxc':
      headers = ['ID','Cliente','Comprobante','Emisión','Vencimiento','Monto','Pagado','Saldo','Estado'];
      rows    = DB.cuentasPorCobrar.map(c => [c.id, c.cliente, c.comprobante, c.emision, c.vencimiento, c.monto, c.pagado, c.saldo, c.estado]);
      break;
    case 'page-cxp':
      headers = ['ID','Proveedor','Comprobante','Emisión','Vencimiento','Monto','Pagado','Saldo','Estado'];
      rows    = DB.cuentasPorPagar.map(c => [c.id, c.proveedor, c.comprobante, c.emision, c.vencimiento, c.monto, c.pagado, c.saldo, c.estado]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar');
      return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Contabilidad_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const payload = { version: '1.0', timestamp: new Date().toISOString(), modulo: 'Contabilidad', data: DB };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Contabilidad_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
