/* ============================================================
   utils.js
   GEA Services · Sistema de Documentos · Moneda: €
   ============================================================ */

const PAGE_TITLES = {
  inicio:       ['Inicio',          '— Panel de acceso rápido'],
  dashboard:    ['Dashboard',       '— Vista general de documentos'],
  documentos:   ['Documentos',      '— Gestión y búsqueda de documentos'],
  expedientes:  ['Expedientes',     '— Carpetas y agrupaciones'],
  firmas:       ['Firmas',          '— Control de firmas digitales y físicas'],
  actividad:    ['Actividad',       '— Historial de cambios y acciones'],
  reportes:     ['Reportes',        '— Estadísticas documentales'],
  config:       ['Configuración',   '— Parámetros del sistema'],
};

/* ── BADGES ────────────────────────────────────────────────── */

function badgeStatus(s) {
  const map = {
    'Vigente':      'b-green',
    'Archivado':    'b-gray',
    'En revisión':  'b-amber',
    'Pendiente':    'b-amber',
    'Vencido':      'b-red',
    'Anulado':      'b-red',
    'Firmado':      'b-green',
    'Abierto':      'b-blue',
    'En proceso':   'b-amber',
    'Cerrado':      'b-gray',
    'Activo':       'b-green',
    'Inactivo':     'b-red',
    'Digital':      'b-blue',
    'Física':       'b-gray',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

function catBadge(c) {
  const map = {
    'Contrato':  'b-blue',
    'Factura':   'b-green',
    'Acuerdo':   'b-purple',
    'Acta':      'b-teal',
    'Informe':   'b-amber',
    'Propuesta': 'b-amber',
    'Legal':     'b-red',
    'RRHH':      'b-purple',
    'Técnico':   'b-gray',
    'Otro':      'b-gray',
  };
  return `<span class="badge ${map[c] || 'b-gray'}">${c}</span>`;
}

/* ── MONEDA € ──────────────────────────────────────────────── */

function fmt(n) {
  if (n === undefined || n === null || n === 0) return '—';
  return '€ ' + Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ── IDs ───────────────────────────────────────────────────── */

function todayISO()   { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-ES'); }

function nextDocId() {
  const nums = DB.documentos.map(d => parseInt(d.id.replace('DOC-', '')) || 0);
  return 'DOC-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}
function nextExpId() {
  const nums = DB.expedientes.map(e => parseInt(e.id.replace('EXP-', '')) || 0);
  return 'EXP-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}
function nextFirId() {
  const nums = DB.firmas.map(f => parseInt(f.id.replace('FIR-', '')) || 0);
  return 'FIR-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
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

function miniChart(elId, dataArr, colors, labels) {
  const el = document.getElementById(elId);
  if (!el) return;
  const isDouble = Array.isArray(dataArr[0]);
  const flat     = isDouble ? [...dataArr[0], ...dataArr[1]] : dataArr;
  const max      = Math.max(...flat) || 1;
  const lbls     = labels || ['Ene','Feb','Mar','Abr','May','Jun'];

  el.innerHTML = lbls.map((label, i) => {
    if (isDouble) {
      const h1 = Math.round(dataArr[0][i] / max * 100);
      const h2 = Math.round(dataArr[1][i] / max * 100);
      return `
        <div class="bar-wrap">
          <div style="display:flex;gap:2px;align-items:flex-end;height:100px">
            <div class="bar" style="background:${colors[0]};height:${h1}px;width:10px"></div>
            <div class="bar" style="background:${colors[1]};height:${h2}px;width:10px"></div>
          </div>
          <div class="bar-lbl">${label}</div>
        </div>`;
    }
    const h = Math.round(dataArr[i] / max * 100);
    return `
      <div class="bar-wrap">
        <div class="bar" style="background:${colors[0]};height:${h}px"></div>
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
    case 'page-documentos':
      headers = ['ID','Título','Categoría','Depto','Fecha','Vencimiento','Versión','Estado','Autor','Monto €','Archivo'];
      rows    = DB.documentos.map(d => [d.id,d.titulo,d.categoria,d.depto,d.fecha,d.vencimiento,d.version,d.estado,d.autor,d.monto,d.archivo]);
      break;
    case 'page-expedientes':
      headers = ['ID','Nombre','Documentos','Responsable','Depto','Fecha','Estado'];
      rows    = DB.expedientes.map(e => [e.id,e.nombre,e.docs.join(';'),e.responsable,e.depto,e.fecha,e.estado]);
      break;
    case 'page-firmas':
      headers = ['ID','Documento','Firmante','Fecha','Tipo','Estado','Cargo'];
      rows    = DB.firmas.map(f => [f.id,f.documento,f.firmante,f.fecha,f.tipo,f.estado,f.cargo]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar');
      return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Documentos_${activePage.replace('page-','')}_${todayISO()}.csv` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}

function downloadBackup() {
  const payload = { version: '1.0', timestamp: new Date().toISOString(), modulo: 'Documentos', moneda: 'EUR', data: DB };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: `GEA_Documentos_backup_${todayISO()}.json` });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
