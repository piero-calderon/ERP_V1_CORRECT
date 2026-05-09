/* ============================================================
   utils.js — Constantes y funciones reutilizables
   GEA Services · Sistema de Almacén
   ============================================================ */


/* ── CONSTANTES GLOBALES ───────────────────────────────────── */

/** Badge CSS class por estado de caja */
const BOX_STATUS_BADGE = {
  'ASIGNADA':       'b-blue',
  'EN PREPARACIÓN': 'b-amber',
  'EN ALMACÉN':     'b-purple',
  'DESPACHADA':     'b-green',
};

/** CSS class de chip por zona */
const ZONE_CLASS = {
  Z1: 'z1', Z2: 'z2', Z3: 'z3', Z4: 'z4', Z5: 'z5',
};

/** Flujo ordenado de estados de una caja */
const BOX_STATUS_FLOW = ['ASIGNADA', 'EN PREPARACIÓN', 'EN ALMACÉN', 'DESPACHADA'];

/** Título y subtítulo del topbar por página */
const PAGE_TITLES = {
  inicio:    ['Inicio',          '— Panel de acceso rápido'],
  dashboard: ['Dashboard',       '— Vista general del almacén'],
  pallets:   ['Control Pallets', '— Registro diario / mensual / anual'],
  boxes:     ['Control Boxes',   '— Gestión de cajas'],
  zonas:     ['Cajas por Zona',  '— Distribución por zona'],
  productos: ['Productos',       '— Inventario disponible'],
  pedidos:   ['Pedidos',         '— Gestión de pedidos'],
  reportes:  ['Reportes',        '— Métricas del sistema'],
  usuarios:  ['Usuarios',        '— Gestión de accesos'],
  config:    ['Configuración',   '— Parámetros del sistema'],
  ecommerce: ['Tienda',          '— Catálogo de productos'],
  cart:      ['Mi Carrito',      '— Carrito y mis pedidos'],
};


/* ── HELPERS DE BADGE / CHIP ───────────────────────────────── */

/**
 * Devuelve HTML de un badge coloreado según el estado.
 * @param {string} s - Estado (ej: 'Completado', 'Activo')
 * @returns {string} HTML
 */
function badgeStatus(s) {
  const map = {
    'Asignado':   'b-blue',
    'En proceso': 'b-amber',
    'Pendiente':  'b-gray',
    'Completado': 'b-green',
    'Activo':     'b-green',
    'Inactivo':   'b-red',
    'Disponible': 'b-green',
    'Stock bajo': 'b-amber',
    'Sin stock':  'b-red',
  };
  return `<span class="badge ${map[s] || 'b-gray'}">${s}</span>`;
}

/**
 * Devuelve la clase de badge según tipo de pallet.
 * @param {string} t - Tipo (ej: 'EUR', 'EPAL', 'EUR/EPAL')
 * @returns {string} Clase CSS
 */
function palletBadge(t) {
  if (t.includes('EUR') && t.includes('EPAL')) return 'b-teal';
  return t === 'EUR' ? 'b-amber' : 'b-blue';
}

/**
 * Convierte "PROD-001(5)" en un chip HTML de producto.
 * @param {string} p - Cadena de producto con cantidad
 * @returns {string} HTML
 */
function prodChip(p) {
  const m = p.match(/^(.+)\((\d+)\)$/);
  return m
    ? `<span class="prod-chip">${m[1]}<span>(${m[2]})</span></span>`
    : p;
}


/* ── HELPERS DE STOCK ──────────────────────────────────────── */

/**
 * Color CSS según cantidad de stock.
 * @param {number} n
 * @returns {string}
 */
function stockColor(n) {
  return n === 0 ? 'var(--red)' : n < 15 ? 'var(--amber)' : 'var(--green)';
}

/**
 * Texto de estado según cantidad de stock.
 * @param {number} n
 * @returns {string}
 */
function stockEstado(n) {
  return n === 0 ? 'Sin stock' : n < 15 ? 'Stock bajo' : 'Disponible';
}


/* ── HELPERS DE CÁLCULO ────────────────────────────────────── */

/**
 * Suma las cantidades de todos los productos de una caja.
 * @param {string[]} prods - Array como ['PROD-001(5)', 'PROD-002(3)']
 * @returns {number}
 */
function totalQty(prods) {
  return prods.reduce((acc, p) => {
    const m = p.match(/\((\d+)\)/);
    return acc + (m ? +m[1] : 0);
  }, 0);
}


/* ── HELPERS DE FECHA / ID ─────────────────────────────────── */

/** Retorna la fecha actual en formato ISO yyyy-mm-dd */
function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/** Retorna la fecha actual en formato local dd/mm/yyyy */
function todayLocal() {
  return new Date().toLocaleDateString('es-PE');
}

/** Genera el siguiente ID de caja disponible (BOX-XXXX) */
function nextBoxId() {
  const nums = DB.boxes.map(b => parseInt(b.id.replace('BOX-', '')) || 0);
  return 'BOX-' + String(Math.max(0, ...nums) + 1).padStart(4, '0');
}

/** Genera el siguiente ID de pallet disponible (PAL-XXX) */
function nextPalId() {
  const nums = DB.pallets.map(p => parseInt(p.id?.replace('PAL-', '')) || 0);
  return 'PAL-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
}

/** Genera un código de barras pseudoaleatorio */
function genBC() {
  return 'BC' + Date.now().toString().slice(-11);
}


/* ── HELPERS DE DOM ────────────────────────────────────────── */

/**
 * Rellena un elemento <select> con las opciones indicadas.
 * @param {string}   id       - ID del elemento select
 * @param {string[]} opts     - Array de opciones
 * @param {string}   selected - Opción preseleccionada
 */
function fillSelect(id, opts, selected = '') {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = opts
    .map(o => `<option${o === selected ? ' selected' : ''}>${o}</option>`)
    .join('');
}


/* ── FILTROS DE TABLA ──────────────────────────────────────── */

/**
 * Filtra filas de una tabla buscando texto en todas las columnas.
 * @param {string} tbodyId - ID del <tbody>
 * @param {string} value   - Texto a buscar
 */
function filterTable(tbodyId, value) {
  const v = value.toLowerCase();
  document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
    tr.style.display = tr.textContent.toLowerCase().includes(v) ? '' : 'none';
  });
}

/**
 * Filtra filas de una tabla por valor exacto en una columna.
 * @param {string} tbodyId  - ID del <tbody>
 * @param {string} value    - Valor a buscar
 * @param {number} colIndex - Índice de la columna (base 0)
 */
function filterTableSelect(tbodyId, value, colIndex) {
  document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
    if (!value) { tr.style.display = ''; return; }
    const td = tr.querySelectorAll('td')[colIndex];
    tr.style.display = (td && td.textContent.includes(value)) ? '' : 'none';
  });
}


/* ── MINI CHART ────────────────────────────────────────────── */

/**
 * Dibuja un gráfico de barras miniatura dentro de un contenedor.
 * Soporta serie simple o doble (agrupada).
 *
 * @param {string}              elId    - ID del contenedor
 * @param {number[]|number[][]} dataArr - Serie simple o [serieA, serieB]
 * @param {string[]}            colors  - Colores CSS por serie
 */
function miniChart(elId, dataArr, colors) {
  const el = document.getElementById(elId);
  if (!el) return;

  const isDouble = Array.isArray(dataArr[0]);
  const flat     = isDouble ? [...dataArr[0], ...dataArr[1]] : dataArr;
  const max      = Math.max(...flat) || 1;
  const days     = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  el.innerHTML = days.map((label, i) => {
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

/**
 * Muestra una notificación tipo toast.
 * @param {string}                   message - Texto a mostrar
 * @param {'success'|'error'|string} type    - Tipo visual
 */
function showToast(message, type = '') {
  const toast       = document.getElementById('toast');
  toast.textContent = message;
  toast.className   = 'toast' + (type ? ' ' + type : '');
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}


/* ── CONFIRM DIALOG ────────────────────────────────────────── */

/**
 * Muestra un diálogo de confirmación antes de ejecutar una acción.
 * @param {string}   msg - Mensaje a mostrar
 * @param {Function} fn  - Función a ejecutar si el usuario confirma
 */
function confirmAction(msg, fn) {
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('confirm-ok-btn').onclick  = () => {
    fn();
    closeModal('modal-confirm');
  };
  openModal('modal-confirm');
}




