/* ============================================================
   js/modules/modals.js — Apertura y cierre de modales
   GEA Services · Sistema de Almacén
   ============================================================ */


/* ── ESTADO DE EDICIÓN ─────────────────────────────────────── */
/* Variables compartidas con crud.js para saber qué se está editando */

let editingPallet = null;  // índice en DB.pallets  (null = nuevo)
let editingBox    = null;  // id de caja            (null = nuevo)
let editingProd   = null;  // índice en DB.productos(null = nuevo)
let editingPedido = null;  // índice en DB.pedidos  (null = nuevo)
let editingUser   = null;  // índice en DB.usuarios (null = nuevo)
let boxTempProds  = [];    // productos construidos en el modal de caja


/* ── APERTURA / CIERRE GENÉRICO ────────────────────────────── */

/** Abre un modal por su ID */
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

/** Cierra un modal por su ID */
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

/**
 * Abre el modal más relevante según la página activa.
 * Usado por el botón "+ Nuevo registro" del topbar.
 */
function openNewModal() {
  const activePage = document.querySelector('.page.active')?.id;
  const map = {
    'page-pallets':   () => openPalletModal(),
    'page-dashboard': () => openPalletModal(),
    'page-boxes':     () => openBoxModal(),
    'page-zonas':     () => openBoxModal(),
    'page-usuarios':  () => openUserModal(),
    'page-productos': () => openProductoModal(),
    'page-pedidos':   () => openPedidoModal(),
  };
  (map[activePage] || (() => openPalletModal()))();
}

/* Cierra cualquier modal al hacer clic en el overlay */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function (e) {
      if (e.target === this) this.classList.remove('open');
    });
  });
});


/* ── MODAL: DETALLE GENÉRICO ───────────────────────────────── */

/** Abre el modal de detalle de una caja */
function showBoxDetail(id) {
  const b = DB.boxes.find(x => x.id === id);
  if (!b) return;

  document.getElementById('modal-detail-title').textContent = `Caja ${b.id}`;
  document.getElementById('modal-detail-body').innerHTML = `
    <div class="detail-row"><span class="detail-key">Codice ID</span><span class="detail-val code">${b.id}</span></div>
    <div class="detail-row"><span class="detail-key">Código de barras</span><span class="detail-val code">${b.bc}</span></div>
    <div class="detail-row"><span class="detail-key">Order</span><span class="detail-val code">${b.order}</span></div>
    <div class="detail-row"><span class="detail-key">Cliente</span><span class="detail-val">${b.cliente}</span></div>
    <div class="detail-row">
      <span class="detail-key">Zona</span>
      <span class="detail-val"><span class="zone-chip ${ZONE_CLASS[b.zona] || 'z1'}">${b.zona}</span></span>
    </div>
    <div class="detail-row">
      <span class="detail-key">Status</span>
      <span class="detail-val"><span class="badge ${BOX_STATUS_BADGE[b.status]}">${b.status}</span></span>
    </div>
    <div class="detail-row"><span class="detail-key">Fecha</span><span class="detail-val code">${b.fecha}</span></div>
    <div class="detail-row">
      <span class="detail-key">Total mercadería</span>
      <span class="detail-val" style="font-family:var(--mono)">${totalQty(b.prods)} unidades</span>
    </div>
    <div class="detail-row" style="border-bottom:none">
      <span class="detail-key">Productos</span>
      <div class="prod-chips" style="justify-content:flex-end">${b.prods.map(prodChip).join('')}</div>
    </div>`;

  openModal('modal-detail');
}

/** Abre el modal de detalle de un pallet */
function showPalletDetail(i) {
  const p = DB.pallets[i];
  document.getElementById('modal-detail-title').textContent = `Registro pallet — ${p.fecha}`;
  document.getElementById('modal-detail-body').innerHTML = `
    <div class="detail-row"><span class="detail-key">Tipo</span><span class="detail-val"><span class="badge ${palletBadge(p.tipo)}">${p.tipo}</span></span></div>
    <div class="detail-row"><span class="detail-key">Hora llegada</span><span class="detail-val code">${p.llegada}</span></div>
    <div class="detail-row"><span class="detail-key">Hora fin descarga</span><span class="detail-val code">${p.fin}</span></div>
    <div class="detail-row"><span class="detail-key">Total EUR</span><span class="detail-val code">${p.eur.toLocaleString()}</span></div>
    <div class="detail-row"><span class="detail-key">Total EPAL</span><span class="detail-val code">${p.epal.toLocaleString()}</span></div>
    <div class="detail-row"><span class="detail-key">Asignados</span><span class="detail-val code" style="color:var(--green)">${p.asig.toLocaleString()}</span></div>
    <div class="detail-row"><span class="detail-key">Devueltos</span><span class="detail-val code" style="color:var(--red2)">${p.dev.toLocaleString()}</span></div>
    <div class="detail-row"><span class="detail-key">Operador</span><span class="detail-val">${p.op}</span></div>
    <div class="detail-row"><span class="detail-key">Estado</span><span class="detail-val">${badgeStatus(p.estado)}</span></div>
    <div class="detail-row" style="border-bottom:none">
      <span class="detail-key">Nota</span>
      <span class="detail-val">${p.nota || 'Sin nota'}</span>
    </div>`;

  openModal('modal-detail');
}


/* ── MODAL: PALLET ─────────────────────────────────────────── */

/**
 * Abre el modal de pallet para crear o editar.
 * @param {number|null} idx - Índice a editar, null = nuevo
 */
function openPalletModal(idx = null) {
  editingPallet = idx;

  /* Poblar select de operadores con usuarios activos */
  fillSelect('pal-op', DB.usuarios.filter(u => u.estado === 'Activo').map(u => u.name));

  document.getElementById('modal-pallet-title').textContent = idx !== null ? 'Editar registro de pallet' : 'Nuevo registro de pallet';
  document.getElementById('pal-save-btn').textContent       = idx !== null ? 'Guardar cambios'           : 'Guardar registro';

  if (idx !== null) {
    /* Modo edición: rellenar campos con datos existentes */
    const p     = DB.pallets[idx];
    const parts = p.fecha.split('/');
    document.getElementById('pal-tipo').value    = p.tipo;
    document.getElementById('pal-fecha').value   = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : todayISO();
    document.getElementById('pal-llegada').value = p.llegada;
    document.getElementById('pal-fin').value     = p.fin;
    document.getElementById('pal-eur').value     = p.eur;
    document.getElementById('pal-epal').value    = p.epal;
    document.getElementById('pal-asig').value    = p.asig;
    document.getElementById('pal-dev').value     = p.dev;
    document.getElementById('pal-op').value      = p.op;
    document.getElementById('pal-estado').value  = p.estado;
    document.getElementById('pal-nota').value    = p.nota;
  } else {
    /* Modo creación: limpiar campos y poner valores por defecto */
    document.getElementById('pal-fecha').value   = todayISO();
    document.getElementById('pal-llegada').value = '08:00';
    document.getElementById('pal-fin').value     = '09:30';
    document.getElementById('pal-estado').value  = 'Completado';
    document.getElementById('pal-nota').value    = '';
    ['pal-eur', 'pal-epal', 'pal-asig', 'pal-dev'].forEach(id => {
      document.getElementById(id).value = '';
    });
  }

  openModal('modal-pallet');
}

function editPallet(i) { openPalletModal(i); }


/* ── MODAL: BOX ────────────────────────────────────────────── */

/** Actualiza los tags de productos visibles dentro del modal de caja */
function renderBoxProdTags() {
  document.getElementById('box-prods-list').innerHTML = boxTempProds
    .map((p, i) => `<span class="prod-tag">${p}<span class="prod-tag-del" onclick="removeProdFromBox(${i})">×</span></span>`)
    .join('');
}

/** Agrega un producto a la lista temporal del modal */
function addProdToBox() {
  const sel = document.getElementById('box-prod-sel').value;
  const qty = +document.getElementById('box-prod-qty').value || 1;
  if (!sel) return;

  const existing = boxTempProds.findIndex(p => p.startsWith(sel + '('));
  if (existing >= 0) {
    const cur = +boxTempProds[existing].match(/\((\d+)\)/)[1];
    boxTempProds[existing] = `${sel}(${cur + qty})`;
  } else {
    boxTempProds.push(`${sel}(${qty})`);
  }
  document.getElementById('box-prod-qty').value = 1;
  renderBoxProdTags();
}

/** Elimina un producto de la lista temporal por su índice */
function removeProdFromBox(i) {
  boxTempProds.splice(i, 1);
  renderBoxProdTags();
}

/**
 * Abre el modal de caja para crear o editar.
 * @param {string|null} id - ID de la caja a editar, null = nueva
 */
function openBoxModal(id = null) {
  editingBox   = id;
  boxTempProds = [];

  fillSelect('box-cli',      DB.clientes);
  fillSelect('box-prod-sel', DB.productos.map(p => p.code));

  document.getElementById('modal-box-title').textContent = id ? `Editar caja ${id}` : 'Nueva caja';
  document.getElementById('box-save-btn').textContent    = id ? 'Guardar cambios'   : 'Crear caja';

  if (id) {
    const b = DB.boxes.find(x => x.id === id);
    document.getElementById('box-id').value     = b.id;
    document.getElementById('box-bc').value     = b.bc;
    document.getElementById('box-order').value  = b.order;
    document.getElementById('box-cli').value    = b.cliente;
    document.getElementById('box-zona').value   = b.zona;
    document.getElementById('box-status').value = b.status;
    boxTempProds = [...b.prods];
  } else {
    ['box-id', 'box-bc', 'box-order'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('box-status').value = 'ASIGNADA';
  }

  renderBoxProdTags();
  openModal('modal-box');
}

function editBox(id) { openBoxModal(id); }


/* ── MODAL: PRODUCTO ───────────────────────────────────────── */

/**
 * Abre el modal de producto para crear o editar.
 * @param {number|null} idx - Índice a editar, null = nuevo
 */
function openProductoModal(idx = null) {
  editingProd = idx;

  document.getElementById('modal-producto-title').textContent = idx !== null ? 'Editar producto'   : 'Agregar producto';
  document.getElementById('prod-save-btn').textContent        = idx !== null ? 'Guardar cambios'   : 'Agregar producto';

  if (idx !== null) {
    const p = DB.productos[idx];
    document.getElementById('prod-code').value    = p.code;
    document.getElementById('prod-name').value    = p.name;
    document.getElementById('prod-cat').value     = p.cat;
    document.getElementById('prod-stock').value   = p.stock;
    document.getElementById('prod-zona').value    = p.zona;
    document.getElementById('prod-rack').value    = p.rack;
    document.getElementById('prod-code').readOnly = true;
  } else {
    ['prod-code', 'prod-name', 'prod-rack'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('prod-stock').value   = 0;
    document.getElementById('prod-code').readOnly = false;
  }

  openModal('modal-producto');
}

function editProducto(i) { openProductoModal(i); }


/* ── MODAL: PEDIDO ─────────────────────────────────────────── */

/**
 * Abre el modal de pedido para crear o editar.
 * @param {number|null} idx - Índice a editar, null = nuevo
 */
function openPedidoModal(idx = null) {
  editingPedido = idx;
  fillSelect('ped-cli', DB.clientes);

  document.getElementById('modal-pedido-title').textContent = idx !== null ? 'Editar pedido'   : 'Nuevo pedido';
  document.getElementById('ped-save-btn').textContent       = idx !== null ? 'Guardar cambios' : 'Crear pedido';

  if (idx !== null) {
    const p     = DB.pedidos[idx];
    const parts = p.fecha.split('/');
    document.getElementById('ped-id').value       = p.id;
    document.getElementById('ped-cli').value      = p.cliente;
    document.getElementById('ped-fecha').value    = parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : todayISO();
    document.getElementById('ped-estado').value   = p.estado;
    document.getElementById('ped-prods').value    = p.prods;
    document.getElementById('ped-cajas').value    = p.cajas;
    document.getElementById('ped-id').readOnly    = true;
  } else {
    document.getElementById('ped-id').value       = '';
    document.getElementById('ped-fecha').value    = todayISO();
    document.getElementById('ped-estado').value   = 'Pendiente';
    document.getElementById('ped-prods').value    = 0;
    document.getElementById('ped-cajas').value    = 0;
    document.getElementById('ped-id').readOnly    = false;
  }

  openModal('modal-pedido');
}

function editPedido(i) { openPedidoModal(i); }


/* ── MODAL: USUARIO ────────────────────────────────────────── */

/**
 * Abre el modal de usuario para crear o editar.
 * @param {number|null} idx - Índice a editar, null = nuevo
 */
function openUserModal(idx = null) {
  editingUser = idx;

  document.getElementById('modal-user-title').textContent = idx !== null ? 'Editar usuario'   : 'Nuevo usuario';
  document.getElementById('usr-save-btn').textContent     = idx !== null ? 'Guardar cambios'  : 'Crear usuario';

  if (idx !== null) {
    const u = DB.usuarios[idx];
    document.getElementById('usr-name').value   = u.name;
    document.getElementById('usr-email').value  = u.email;
    document.getElementById('usr-rol').value    = u.rol;
    document.getElementById('usr-estado').value = u.estado;
  } else {
    ['usr-name', 'usr-email'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('usr-rol').value    = 'Operador';
    document.getElementById('usr-estado').value = 'Activo';
  }

  openModal('modal-user');
}

function editUser(i) { openUserModal(i); }
