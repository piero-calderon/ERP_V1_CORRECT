/* ============================================================
   js/modules/crud.js — Operaciones guardar / eliminar
   GEA Services · Sistema de Compras
   ============================================================ */

/* ── CRUD: ORDEN DE COMPRA ─────────────────────────────────── */

function saveOc() {
  if (!ocTempItems.length) { showToast('Agrega al menos un ítem', 'error'); return; }

  const [yf, mf, df] = document.getElementById('oc-fecha').value.split('-');
  const entregaRaw   = document.getElementById('oc-entrega').value;
  let entregaFmt = '';
  if (entregaRaw) { const [ye,me,de] = entregaRaw.split('-'); entregaFmt = `${de}/${me}/${ye}`; }

  const prvRaw = document.getElementById('oc-proveedor').value;
  const prvId  = prvRaw.split(' — ')[0];

  const entry = {
    id:          editingOc !== null ? DB.ordenes[editingOc].id : nextOcId(),
    proveedor:   prvId,
    items:       [...ocTempItems],
    fecha:       `${df}/${mf}/${yf}`,
    entrega:     entregaFmt,
    estado:      document.getElementById('oc-estado').value,
    pago:        document.getElementById('oc-pago').value,
    solicitante: document.getElementById('oc-solicitante').value,
    obs:         document.getElementById('oc-obs').value,
  };

  if (editingOc !== null) {
    DB.ordenes[editingOc] = entry;
  } else {
    DB.ordenes.unshift(entry);
  }

  editingOc   = null;
  ocTempItems = [];
  renderAll();
  closeModal('modal-oc');
  showToast('Orden de compra guardada ✓', 'success');
}

function deleteOc(i) {
  confirmAction(`¿Eliminar la orden ${DB.ordenes[i].id}?`, () => {
    DB.ordenes.splice(i, 1);
    renderAll();
    showToast('Orden eliminada');
  });
}

/* ── CRUD: PROVEEDOR ───────────────────────────────────────── */

function savePrv() {
  const nombre = document.getElementById('prv-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }

  const entry = {
    id:        editingPrv !== null ? DB.proveedores[editingPrv].id : nextPrvId(),
    nombre,
    ruc:       document.getElementById('prv-ruc').value,
    contacto:  document.getElementById('prv-contacto').value,
    email:     document.getElementById('prv-email').value,
    telefono:  document.getElementById('prv-telefono').value,
    categoria: document.getElementById('prv-categoria').value,
    pais:      document.getElementById('prv-pais').value,
    estado:    document.getElementById('prv-estado').value,
    condicion: document.getElementById('prv-condicion').value,
  };

  if (editingPrv !== null) {
    DB.proveedores[editingPrv] = entry;
  } else {
    DB.proveedores.push(entry);
  }

  editingPrv = null;
  renderAll();
  closeModal('modal-proveedor');
  showToast('Proveedor guardado ✓', 'success');
}

function deletePrv(i) {
  confirmAction(`¿Eliminar el proveedor ${DB.proveedores[i].nombre}?`, () => {
    DB.proveedores.splice(i, 1);
    renderAll();
    showToast('Proveedor eliminado');
  });
}

/* ── CRUD: RECEPCIÓN ───────────────────────────────────────── */

function saveRec() {
  const [y, m, d] = document.getElementById('rec-fecha').value.split('-');

  const entry = {
    id:        editingRec !== null ? DB.recepciones[editingRec].id : nextRecId(),
    oc:        document.getElementById('rec-oc').value,
    proveedor: document.getElementById('rec-proveedor').value,
    fecha:     `${d}/${m}/${y}`,
    items:    +document.getElementById('rec-items').value || 1,
    conforme:  document.getElementById('rec-conforme').value === 'Conforme',
    obs:       document.getElementById('rec-obs').value,
    receptor:  document.getElementById('rec-receptor').value,
  };

  if (editingRec !== null) {
    DB.recepciones[editingRec] = entry;
  } else {
    DB.recepciones.unshift(entry);
  }

  editingRec = null;
  renderAll();
  closeModal('modal-recepcion');
  showToast('Recepción registrada ✓', 'success');
}

function deleteRec(i) {
  confirmAction(`¿Eliminar la recepción ${DB.recepciones[i].id}?`, () => {
    DB.recepciones.splice(i, 1);
    renderAll();
    showToast('Recepción eliminada');
  });
}

/* ── CRUD: SOLICITUD ───────────────────────────────────────── */

function saveSol() {
  const desc = document.getElementById('sol-descripcion').value.trim();
  if (!desc) { showToast('La descripción es obligatoria', 'error'); return; }
  const [y, m, d] = document.getElementById('sol-fecha').value.split('-');

  const entry = {
    id:          editingSol !== null ? DB.solicitudes[editingSol].id : nextSolId(),
    descripcion: desc,
    area:        document.getElementById('sol-area').value,
    solicitante: document.getElementById('sol-solicitante').value,
    fecha:       `${d}/${m}/${y}`,
    prioridad:   document.getElementById('sol-prioridad').value,
    estado:      document.getElementById('sol-estado').value,
    oc:          document.getElementById('sol-oc').value,
  };

  if (editingSol !== null) {
    DB.solicitudes[editingSol] = entry;
  } else {
    DB.solicitudes.unshift(entry);
  }

  editingSol = null;
  renderAll();
  closeModal('modal-solicitud');
  showToast('Solicitud guardada ✓', 'success');
}

function deleteSol(i) {
  confirmAction(`¿Eliminar la solicitud ${DB.solicitudes[i].id}?`, () => {
    DB.solicitudes.splice(i, 1);
    renderAll();
    showToast('Solicitud eliminada');
  });
}

/* ── CRUD: PAGO ────────────────────────────────────────────── */

function savePago() {
  const monto = parseFloat(document.getElementById('pago-monto').value) || 0;
  if (!monto) { showToast('El monto es obligatorio', 'error'); return; }

  const [yf, mf, df] = document.getElementById('pago-fecha').value.split('-');
  const vencRaw      = document.getElementById('pago-vencimiento').value;
  let vencFmt = '';
  if (vencRaw) { const [yv,mv,dv] = vencRaw.split('-'); vencFmt = `${dv}/${mv}/${yv}`; }

  const entry = {
    id:          editingPago !== null ? DB.pagos[editingPago].id : nextPagId(),
    oc:          document.getElementById('pago-oc').value,
    proveedor:   document.getElementById('pago-proveedor').value,
    monto,
    metodo:      document.getElementById('pago-metodo').value,
    fecha:       `${df}/${mf}/${yf}`,
    estado:      document.getElementById('pago-estado').value,
    vencimiento: vencFmt,
  };

  if (editingPago !== null) {
    DB.pagos[editingPago] = entry;
  } else {
    DB.pagos.unshift(entry);
  }

  editingPago = null;
  renderAll();
  closeModal('modal-pago');
  showToast('Pago registrado ✓', 'success');
}

function deletePago(i) {
  confirmAction(`¿Eliminar el pago ${DB.pagos[i].id}?`, () => {
    DB.pagos.splice(i, 1);
    renderAll();
    showToast('Pago eliminado');
  });
}
