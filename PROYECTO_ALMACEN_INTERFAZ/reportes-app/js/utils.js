/* ============================================================
   utils.js
   GEA Services · Sistema de Reportes · Moneda: €
   ============================================================ */

const PAGE_TITLES = {
  inicio:      ['Inicio',            '— Panel de acceso rápido'],
  dashboard:   ['Dashboard Ejecutivo','— KPIs globales de la empresa'],
  ventas:      ['Reporte de Ventas', '— Análisis de ingresos y pedidos'],
  compras:     ['Reporte de Compras','— Análisis de gasto y proveedores'],
  produccion:  ['Reporte de Producción','— Eficiencia y unidades producidas'],
  almacen:     ['Reporte de Almacén','— Cajas, despachos y stock'],
  financiero:  ['Reporte Financiero','— Ingresos, egresos y utilidad'],
  guardados:   ['Reportes Guardados','— Historial de reportes generados'],
  config:      ['Configuración',     '— Parámetros del sistema'],
};

function fmt(n, decimals = 2) {
  if (n === undefined || n === null) return '€ 0,00';
  return '€ ' + Number(n).toLocaleString('es-ES', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtNum(n) {
  return Number(n).toLocaleString('es-ES');
}

function fmtPct(n) {
  return Number(n).toFixed(1) + '%';
}

function badgeStatus(s) {
  const map = {
    'Generado':  'b-green',
    'Pendiente': 'b-amber',
    'Error':     'b-red',
    'Activo':    'b-green',
    'Inactivo':  'b-red',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function tipoBadge(t) {
  const map = {
    'Ventas':     'b-green',
    'Compras':    'b-blue',
    'Producción': 'b-amber',
    'Almacén':    'b-gray',
    'Financiero': 'b-purple',
    'Ejecutivo':  'b-teal',
  };
  return `<span class="badge ${map[t] || 'b-gray'}">${t}</span>`;
}

function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-ES'); }

function nextRptId() {
  const nums = DB.reportesGuardados.map(r => parseInt(r.id.replace('RPT-', '')) || 0);
  return 'RPT-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}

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
function miniChart(elId, dataArr, colors, labels) {
  const el = document.getElementById(elId);
  if (!el) return;
  const isDouble = Array.isArray(dataArr[0]);
  const flat     = isDouble ? [...dataArr[0], ...dataArr[1]] : dataArr;
  const max      = Math.max(...flat) || 1;
  const lbls     = labels || ['Ene','Feb','Mar','Abr','May'];

  el.innerHTML = lbls.map((label, i) => {
    if (isDouble) {
      const h1 = Math.round(dataArr[0][i] / max * 100);
      const h2 = Math.round(dataArr[1][i] / max * 100);
      return `<div class="bar-wrap">
        <div style="display:flex;gap:2px;align-items:flex-end;height:100px">
          <div class="bar" style="background:${colors[0]};height:${h1}px;width:10px"></div>
          <div class="bar" style="background:${colors[1]};height:${h2}px;width:10px"></div>
        </div><div class="bar-lbl">${label}</div></div>`;
    }
    const h = Math.round(dataArr[i] / max * 100);
    return `<div class="bar-wrap"><div class="bar" style="background:${colors[0]};height:${h}px"></div><div class="bar-lbl">${label}</div></div>`;
  }).join('');
}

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

function exportCSV() {
  const activePage = document.querySelector('.page.active')?.id;
  let rows = [], headers = [];

  if (activePage === 'page-guardados') {
    headers = ['ID','Nombre','Tipo','Fecha','Generado por','Estado','Formato'];
    rows    = DB.reportesGuardados.map(r => [r.id,r.nombre,r.tipo,r.fecha,r.generado,r.estado,r.formato]);
  } else if (activePage === 'page-ventas') {
    headers = ['Mes','Ingresos €','Meta €','Pedidos','Clientes'];
    rows    = DB.ventas.map(v => [v.mes,v.ingresos,v.meta,v.pedidos,v.clientes]);
  } else if (activePage === 'page-compras') {
    headers = ['Mes','Gasto €','Órdenes','Proveedores'];
    rows    = DB.compras.map(c => [c.mes,c.gasto,c.ordenes,c.proveedores]);
  } else if (activePage === 'page-financiero') {
    headers = ['Mes','Ingresos €','Egresos €','Utilidad €'];
    rows    = DB.financiero.map(f => [f.mes,f.ingresos,f.egresos,f.utilidad]);
  } else {
    showToast('Selecciona una página con datos para exportar'); return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Reportes_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const payload = { version: '1.0', timestamp: new Date().toISOString(), modulo: 'Reportes', moneda: 'EUR', data: DB };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Reportes_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
