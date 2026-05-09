/* ============================================================
   js/modules/crud.js — Operaciones guardar / eliminar
   GEA Services · Sistema de Almacén
   ============================================================ */


/* ── CRUD: PALLETS ─────────────────────────────────────────── */

/** Guarda el formulario del modal de pallet (crea o edita) */
function savePallet() {
  const [y, m, d] = document.getElementById('pal-fecha').value.split('-');

  const entry = {
    id:      editingPallet !== null ? DB.pallets[editingPallet].id : nextPalId(),
    fecha:   `${d}/${m}/${y}`,
    llegada: document.getElementById('pal-llegada').value,
    fin:     document.getElementById('pal-fin').value,
    tipo:    document.getElementById('pal-tipo').value,
    eur:    +document.getElementById('pal-eur').value  || 0,
    epal:   +document.getElementById('pal-epal').value || 0,
    asig:   +document.getElementById('pal-asig').value || 0,
    dev:    +document.getElementById('pal-dev').value  || 0,
    estado:  document.getElementById('pal-estado').value,
    op:      document.getElementById('pal-op').value,
    nota:    document.getElementById('pal-nota').value,
  };

  if (editingPallet !== null) {
    DB.pallets[editingPallet] = entry;    /* editar */
  } else {
    DB.pallets.unshift(entry);            /* nuevo (al inicio) */
  }

  editingPallet = null;
  renderAll();
  closeModal('modal-pallet');
  showToast('Registro de pallet guardado', 'success');
}

/** Elimina un pallet tras confirmación */
function deletePallet(i) {
  confirmAction(`¿Eliminar el registro del ${DB.pallets[i].fecha}?`, () => {
    DB.pallets.splice(i, 1);
    renderAll();
    showToast('Registro eliminado');
  });
}


/* ── CRUD: BOXES ───────────────────────────────────────────── */

/** Guarda el formulario del modal de caja (crea o edita) */
function saveBox() {
  const id  = document.getElementById('box-id').value || nextBoxId();
  const box = {
    bc:      document.getElementById('box-bc').value    || genBC(),
    order:   document.getElementById('box-order').value || 'ORD-???',
    id,
    status:  document.getElementById('box-status').value,
    cliente: document.getElementById('box-cli').value,
    zona:    document.getElementById('box-zona').value,
    fecha:   editingBox
               ? DB.boxes.find(x => x.id === editingBox).fecha
               : todayLocal(),
    prods:   boxTempProds.length ? [...boxTempProds] : ['PROD-001(1)'],
  };

  if (editingBox) {
    const idx = DB.boxes.findIndex(x => x.id === editingBox);
    if (idx >= 0) DB.boxes[idx] = box;   /* editar */
  } else {
    DB.boxes.unshift(box);                /* nuevo */
  }

  editingBox   = null;
  boxTempProds = [];
  renderAll();
  closeModal('modal-box');
  showToast('Caja guardada', 'success');
}

/** Elimina una caja tras confirmación */
function deleteBox(id) {
  confirmAction(`¿Eliminar la caja ${id}?`, () => {
    DB.boxes = DB.boxes.filter(b => b.id !== id);
    renderAll();
    showToast('Caja eliminada');
  });
}

/**
 * Avanza el estado de una caja al siguiente en el flujo.
 * ASIGNADA → EN PREPARACIÓN → EN ALMACÉN → DESPACHADA
 */
function advanceBoxStatus(id) {
  const box = DB.boxes.find(x => x.id === id);
  if (!box) return;

  const idx = BOX_STATUS_FLOW.indexOf(box.status);
  if (idx < BOX_STATUS_FLOW.length - 1) {
    box.status = BOX_STATUS_FLOW[idx + 1];
    renderAll();
    showToast('Estado → ' + box.status, 'success');
  } else {
    showToast('La caja ya está en el estado final');
  }
}


/* ── CRUD: PRODUCTOS ───────────────────────────────────────── */

/** Guarda el formulario del modal de producto (crea o edita) */
function saveProducto() {
  const stock = +document.getElementById('prod-stock').value || 0;
  const entry = {
    code:   document.getElementById('prod-code').value || 'PROD-XXX',
    name:   document.getElementById('prod-name').value || 'Sin nombre',
    cat:    document.getElementById('prod-cat').value,
    stock,
    estado: stockEstado(stock),
    zona:   document.getElementById('prod-zona').value,
    rack:   document.getElementById('prod-rack').value || 'R-00',
  };

  if (editingProd !== null) {
    DB.productos[editingProd] = entry;    /* editar */
  } else {
    DB.productos.push(entry);             /* nuevo */
  }

  editingProd = null;
  renderProductos();
  closeModal('modal-producto');
  showToast('Producto guardado', 'success');
}

/** Elimina un producto tras confirmación */
function deleteProducto(i) {
  confirmAction(`¿Eliminar "${DB.productos[i].name}"?`, () => {
    DB.productos.splice(i, 1);
    renderProductos();
    showToast('Producto eliminado');
  });
}


/* ── CRUD: PEDIDOS ─────────────────────────────────────────── */

/** Guarda el formulario del modal de pedido (crea o edita) */
function savePedido() {
  const [y, m, d] = document.getElementById('ped-fecha').value.split('-');
  const entry = {
    id:      document.getElementById('ped-id').value || `ORD-${Date.now().toString().slice(-4)}`,
    cliente: document.getElementById('ped-cli').value,
    fecha:   `${d}/${m}/${y}`,
    estado:  document.getElementById('ped-estado').value,
    prods:  +document.getElementById('ped-prods').value || 0,
    cajas:  +document.getElementById('ped-cajas').value || 0,
  };

  if (editingPedido !== null) {
    DB.pedidos[editingPedido] = entry;    /* editar */
  } else {
    DB.pedidos.unshift(entry);            /* nuevo */
  }

  editingPedido = null;
  renderPedidos();
  closeModal('modal-pedido');
  showToast('Pedido guardado', 'success');
}

/** Marca un pedido como Completado directamente desde la tabla */
function completePedido(id) {
  const p = DB.pedidos.find(x => x.id === id);
  if (!p) return;
  p.estado = 'Completado';
  renderPedidos();
  renderKPIs();
  showToast(`Pedido ${id} completado`, 'success');
}

/** Elimina un pedido tras confirmación */
function deletePedido(i) {
  confirmAction(`¿Eliminar el pedido ${DB.pedidos[i].id}?`, () => {
    DB.pedidos.splice(i, 1);
    renderPedidos();
    showToast('Pedido eliminado');
  });
}


/* ── CRUD: USUARIOS ────────────────────────────────────────── */

/** Guarda el formulario del modal de usuario (crea o edita) */
function saveUser() {
  const entry = {
    name:   document.getElementById('usr-name').value  || 'Nuevo usuario',
    email:  document.getElementById('usr-email').value || '',
    rol:    document.getElementById('usr-rol').value,
    estado: document.getElementById('usr-estado').value,
    acceso: editingUser !== null ? DB.usuarios[editingUser].acceso : 'Nunca',
  };

  if (editingUser !== null) {
    DB.usuarios[editingUser] = entry;     /* editar */
  } else {
    DB.usuarios.push(entry);              /* nuevo */
  }

  editingUser = null;
  renderUsuarios();
  closeModal('modal-user');
  showToast('Usuario guardado', 'success');
  updateSessionDisplay();
}

/** Alterna el estado Activo / Inactivo de un usuario */
function toggleUser(i) {
  DB.usuarios[i].estado = DB.usuarios[i].estado === 'Activo' ? 'Inactivo' : 'Activo';
  renderUsuarios();
  showToast('Estado de usuario actualizado');
}

/** Elimina un usuario tras confirmación (siempre debe quedar al menos uno) */
function deleteUser(i) {
  if (DB.usuarios.length <= 1) {
    showToast('Debe haber al menos un usuario', 'error');
    return;
  }
  confirmAction(`¿Eliminar al usuario "${DB.usuarios[i].name}"?`, () => {
    DB.usuarios.splice(i, 1);
    renderUsuarios();
    showToast('Usuario eliminado');
  });
}


/* ── CRUD: CONFIGURACIÓN ───────────────────────────────────── */

/** Agrega una nueva zona al sistema */
function addConfigZone() {
  const code = prompt('Código de zona (ej: Z6):');
  if (!code?.trim()) return;
  const z = code.trim().toUpperCase();
  if (DB.zonas.includes(z)) { showToast('La zona ya existe', 'error'); return; }
  DB.zonas.push(z);
  renderConfig();
  showToast('Zona agregada', 'success');
}

/** Elimina una zona tras confirmación */
function deleteZona(i) {
  confirmAction(`¿Eliminar la zona "${DB.zonas[i]}"?`, () => {
    DB.zonas.splice(i, 1);
    renderConfig();
    showToast('Zona eliminada');
  });
}

/** Agrega un nuevo cliente al sistema */
function addConfigCliente() {
  const nombre = prompt('Nombre del cliente:');
  if (!nombre?.trim()) return;
  if (DB.clientes.includes(nombre.trim())) { showToast('El cliente ya existe', 'error'); return; }
  DB.clientes.push(nombre.trim());
  renderConfig();
  showToast('Cliente agregado', 'success');
}

/** Elimina un cliente tras confirmación */
function deleteCliente(i) {
  confirmAction(`¿Eliminar al cliente "${DB.clientes[i]}"?`, () => {
    DB.clientes.splice(i, 1);
    renderConfig();
    showToast('Cliente eliminado');
  });
}
