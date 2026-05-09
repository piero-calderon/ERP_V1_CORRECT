/* ============================================================
   js/modules/crud.js — Operaciones guardar / eliminar
   GEA Services · Sistema de Producción
   ============================================================ */


/* ── CRUD: ÓRDENES ─────────────────────────────────────────── */

function saveOrden() {
  const [yi, mi, di] = document.getElementById('op-inicio').value.split('-');
  const [yf, mf, df] = (document.getElementById('op-fin').value || todayISO()).split('-');

  const entry = {
    id:        editingOrden !== null ? DB.ordenes[editingOrden].id : nextOpId(),
    producto:  document.getElementById('op-producto').value,
    linea:     document.getElementById('op-linea').value,
    cantidad: +document.getElementById('op-cantidad').value  || 0,
    producido:+document.getElementById('op-producido').value || 0,
    estado:    document.getElementById('op-estado').value,
    inicio:    `${di}/${mi}/${yi}`,
    fin:       `${df}/${mf}/${yf}`,
    op:        document.getElementById('op-operario').value,
    prioridad: document.getElementById('op-prioridad').value,
  };

  if (!entry.producto) { showToast('El producto es obligatorio', 'error'); return; }

  if (editingOrden !== null) {
    DB.ordenes[editingOrden] = entry;
  } else {
    DB.ordenes.unshift(entry);
  }

  editingOrden = null;
  renderAll();
  closeModal('modal-orden');
  showToast('Orden guardada ✓', 'success');
}

function deleteOrden(i) {
  confirmAction(`¿Eliminar la orden ${DB.ordenes[i].id}?`, () => {
    DB.ordenes.splice(i, 1);
    renderAll();
    showToast('Orden eliminada');
  });
}


/* ── CRUD: MÁQUINAS ────────────────────────────────────────── */

function saveMaquina() {
  const mntRaw = document.getElementById('maq-mantenimiento').value;
  let mntFmt = '';
  if (mntRaw) {
    const [y, m, d] = mntRaw.split('-');
    mntFmt = `${d}/${m}/${y}`;
  }

  const entry = {
    id:             editingMaquina !== null ? DB.maquinas[editingMaquina].id : nextMaqId(),
    nombre:         document.getElementById('maq-nombre').value,
    linea:          document.getElementById('maq-linea').value,
    estado:         document.getElementById('maq-estado').value,
    mantenimiento:  mntFmt,
    turno:          document.getElementById('maq-turno').value,
    op:             document.getElementById('maq-op').value,
    obs:            document.getElementById('maq-obs').value,
  };

  if (!entry.nombre) { showToast('El nombre es obligatorio', 'error'); return; }

  if (editingMaquina !== null) {
    DB.maquinas[editingMaquina] = entry;
  } else {
    DB.maquinas.push(entry);
  }

  editingMaquina = null;
  renderAll();
  closeModal('modal-maquina');
  showToast('Máquina guardada ✓', 'success');
}

function deleteMaquina(i) {
  confirmAction(`¿Eliminar la máquina ${DB.maquinas[i].nombre}?`, () => {
    DB.maquinas.splice(i, 1);
    renderAll();
    showToast('Máquina eliminada');
  });
}


/* ── CRUD: CALIDAD ─────────────────────────────────────────── */

function saveCalidad() {
  const [y, m, d] = document.getElementById('cal-fecha').value.split('-');

  const entry = {
    id:         editingCalidad !== null ? DB.calidad[editingCalidad].id : nextIcId(),
    op:         document.getElementById('cal-op').value,
    producto:   document.getElementById('cal-producto').value,
    lote:       document.getElementById('cal-lote').value,
    aprobados: +document.getElementById('cal-aprobados').value  || 0,
    rechazados:+document.getElementById('cal-rechazados').value || 0,
    defecto:    document.getElementById('cal-defecto').value,
    fecha:      `${d}/${m}/${y}`,
    inspector:  document.getElementById('cal-inspector').value,
    resultado:  document.getElementById('cal-resultado').value,
  };

  if (!entry.producto) { showToast('El producto es obligatorio', 'error'); return; }

  if (editingCalidad !== null) {
    DB.calidad[editingCalidad] = entry;
  } else {
    DB.calidad.unshift(entry);
  }

  editingCalidad = null;
  renderAll();
  closeModal('modal-calidad');
  showToast('Inspección guardada ✓', 'success');
}

function deleteCalidad(i) {
  confirmAction(`¿Eliminar la inspección ${DB.calidad[i].id}?`, () => {
    DB.calidad.splice(i, 1);
    renderAll();
    showToast('Inspección eliminada');
  });
}


/* ── CRUD: MANTENIMIENTO ───────────────────────────────────── */

function saveMnt() {
  const [y, m, d] = document.getElementById('mnt-fecha').value.split('-');

  const entry = {
    id:          editingMnt !== null ? DB.mantenimientos[editingMnt].id : nextMntId(),
    maquina:     document.getElementById('mnt-maquina').value,
    tipo:        document.getElementById('mnt-tipo').value,
    descripcion: document.getElementById('mnt-descripcion').value,
    fecha:       `${d}/${m}/${y}`,
    tecnico:     document.getElementById('mnt-tecnico').value,
    estado:      document.getElementById('mnt-estado').value,
    duracion:    document.getElementById('mnt-duracion').value,
  };

  if (!entry.descripcion) { showToast('La descripción es obligatoria', 'error'); return; }

  if (editingMnt !== null) {
    DB.mantenimientos[editingMnt] = entry;
  } else {
    DB.mantenimientos.unshift(entry);
  }

  editingMnt = null;
  renderAll();
  closeModal('modal-mantenimiento');
  showToast('Mantenimiento guardado ✓', 'success');
}

function deleteMnt(i) {
  confirmAction(`¿Eliminar el mantenimiento ${DB.mantenimientos[i].id}?`, () => {
    DB.mantenimientos.splice(i, 1);
    renderAll();
    showToast('Mantenimiento eliminado');
  });
}
