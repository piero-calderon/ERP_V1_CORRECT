/* ============================================================
   js/modules/crud.js
   GEA Services · Sistema de Contabilidad
   ============================================================ */

/* ── ASIENTOS ──────────────────────────────────────────────── */

function saveAsiento() {
  if (!astTempPartidas.length) { showToast('Agrega al menos una partida', 'error'); return; }
  const totDebe  = astTempPartidas.reduce((s, p) => s + p.debe,  0);
  const totHaber = astTempPartidas.reduce((s, p) => s + p.haber, 0);
  if (Math.abs(totDebe - totHaber) > 0.01) { showToast('El asiento no está cuadrado', 'error'); return; }

  const [y, m, d] = document.getElementById('ast-fecha').value.split('-');
  const entry = {
    id:       editingAsiento !== null ? DB.asientos[editingAsiento].id : nextAstId(),
    fecha:    `${d}/${m}/${y}`,
    glosa:    document.getElementById('ast-glosa').value,
    tipo:     document.getElementById('ast-tipo').value,
    estado:   document.getElementById('ast-estado').value,
    usuario:  document.getElementById('ast-usuario').value,
    partidas: [...astTempPartidas],
  };

  if (!entry.glosa) { showToast('La glosa es obligatoria', 'error'); return; }

  if (editingAsiento !== null) DB.asientos[editingAsiento] = entry;
  else DB.asientos.unshift(entry);

  editingAsiento  = null;
  astTempPartidas = [];
  renderAll();
  closeModal('modal-asiento');
  showToast('Asiento guardado ✓', 'success');
}

function deleteAsiento(i) {
  confirmAction(`¿Eliminar el asiento ${DB.asientos[i].id}?`, () => {
    DB.asientos.splice(i, 1);
    renderAll();
    showToast('Asiento eliminado');
  });
}

/* ── COMPROBANTES ──────────────────────────────────────────── */

function saveCmp() {
  const gravado = parseFloat(document.getElementById('cmp-gravado').value) || 0;
  const igv     = Math.round(gravado * 0.18 * 100) / 100;
  const total   = Math.round((gravado + igv) * 100) / 100;
  const [y, m, d] = document.getElementById('cmp-fecha').value.split('-');
  const tipo    = document.getElementById('cmp-tipo').value;

  const entry = {
    id:        editingCmp !== null ? DB.comprobantes[editingCmp].id : nextCmpId(tipo),
    tipo,
    fecha:     `${d}/${m}/${y}`,
    cliente:   document.getElementById('cmp-cliente').value,
    ruc:       document.getElementById('cmp-ruc').value,
    gravado,
    igv,
    total,
    estado:    document.getElementById('cmp-estado').value,
    asiento:   document.getElementById('cmp-asiento').value,
  };

  if (!entry.cliente) { showToast('El cliente es obligatorio', 'error'); return; }

  if (editingCmp !== null) DB.comprobantes[editingCmp] = entry;
  else DB.comprobantes.unshift(entry);

  editingCmp = null;
  renderAll();
  closeModal('modal-comprobante');
  showToast('Comprobante guardado ✓', 'success');
}

function deleteCmp(i) {
  confirmAction(`¿Eliminar el comprobante ${DB.comprobantes[i].id}?`, () => {
    DB.comprobantes.splice(i, 1);
    renderAll();
    showToast('Comprobante eliminado');
  });
}

/* ── CXC ───────────────────────────────────────────────────── */

function saveCxc() {
  const monto  = parseFloat(document.getElementById('cxc-monto').value)  || 0;
  const pagado = parseFloat(document.getElementById('cxc-pagado').value) || 0;
  const [ye, me, de] = document.getElementById('cxc-emision').value.split('-');
  const [yv, mv, dv] = (document.getElementById('cxc-vencimiento').value || todayISO()).split('-');

  const entry = {
    id:           editingCxc !== null ? DB.cuentasPorCobrar[editingCxc].id : nextCxcId(),
    cliente:      document.getElementById('cxc-cliente').value,
    comprobante:  document.getElementById('cxc-comprobante').value,
    emision:      `${de}/${me}/${ye}`,
    vencimiento:  `${dv}/${mv}/${yv}`,
    monto,
    pagado,
    saldo:        Math.max(0, monto - pagado),
    estado:       document.getElementById('cxc-estado').value,
  };

  if (!entry.cliente) { showToast('El cliente es obligatorio', 'error'); return; }

  if (editingCxc !== null) DB.cuentasPorCobrar[editingCxc] = entry;
  else DB.cuentasPorCobrar.unshift(entry);

  editingCxc = null;
  renderAll();
  closeModal('modal-cxc');
  showToast('CxC guardada ✓', 'success');
}

function deleteCxc(i) {
  confirmAction(`¿Eliminar la cuenta por cobrar ${DB.cuentasPorCobrar[i].id}?`, () => {
    DB.cuentasPorCobrar.splice(i, 1);
    renderAll();
    showToast('CxC eliminada');
  });
}

/* ── CXP ───────────────────────────────────────────────────── */

function saveCxp() {
  const monto  = parseFloat(document.getElementById('cxp-monto').value)  || 0;
  const pagado = parseFloat(document.getElementById('cxp-pagado').value) || 0;
  const [ye, me, de] = document.getElementById('cxp-emision').value.split('-');
  const [yv, mv, dv] = (document.getElementById('cxp-vencimiento').value || todayISO()).split('-');

  const entry = {
    id:           editingCxp !== null ? DB.cuentasPorPagar[editingCxp].id : nextCxpId(),
    proveedor:    document.getElementById('cxp-proveedor').value,
    comprobante:  document.getElementById('cxp-comprobante').value,
    emision:      `${de}/${me}/${ye}`,
    vencimiento:  `${dv}/${mv}/${yv}`,
    monto,
    pagado,
    saldo:        Math.max(0, monto - pagado),
    estado:       document.getElementById('cxp-estado').value,
  };

  if (!entry.proveedor) { showToast('El proveedor es obligatorio', 'error'); return; }

  if (editingCxp !== null) DB.cuentasPorPagar[editingCxp] = entry;
  else DB.cuentasPorPagar.unshift(entry);

  editingCxp = null;
  renderAll();
  closeModal('modal-cxp');
  showToast('CxP guardada ✓', 'success');
}

function deleteCxp(i) {
  confirmAction(`¿Eliminar la cuenta por pagar ${DB.cuentasPorPagar[i].id}?`, () => {
    DB.cuentasPorPagar.splice(i, 1);
    renderAll();
    showToast('CxP eliminada');
  });
}

/* ── PLAN DE CUENTAS ───────────────────────────────────────── */

function saveCuenta() {
  const codigo = document.getElementById('cuenta-codigo').value.trim();
  const nombre = document.getElementById('cuenta-nombre').value.trim();
  if (!codigo || !nombre) { showToast('Código y nombre son obligatorios', 'error'); return; }

  const entry = {
    id:      editingCuenta !== null ? DB.planCuentas[editingCuenta].id : undefined,
    codigo,
    nombre,
    tipo:    document.getElementById('cuenta-tipo').value,
    saldo:   parseFloat(document.getElementById('cuenta-saldo').value) || 0,
    nivel:   codigo.length,
  };

  if (editingCuenta !== null) DB.planCuentas[editingCuenta] = entry;
  else DB.planCuentas.push(entry);

  DB.planCuentas.sort((a, b) => a.codigo.localeCompare(b.codigo));
  editingCuenta = null;
  renderAll();
  closeModal('modal-cuenta');
  showToast('Cuenta guardada ✓', 'success');
}

function deleteCuenta(i) {
  confirmAction(`¿Eliminar la cuenta ${DB.planCuentas[i].codigo}?`, () => {
    DB.planCuentas.splice(i, 1);
    renderAll();
    showToast('Cuenta eliminada');
  });
}
