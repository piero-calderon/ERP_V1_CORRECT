/* ============================================================
   js/modules/crud.js
   GEA Services · Sistema de Documentos
   ============================================================ */

/* ── DOCUMENTOS ────────────────────────────────────────────── */

function saveDoc() {
  const titulo = document.getElementById('doc-titulo').value.trim();
  if (!titulo) { showToast('El título es obligatorio', 'error'); return; }

  const fechaRaw = document.getElementById('doc-fecha').value;
  const vencRaw  = document.getElementById('doc-venc').value;
  const [yf, mf, df] = fechaRaw.split('-');
  let vencFmt = '';
  if (vencRaw) { const [yv, mv, dv] = vencRaw.split('-'); vencFmt = `${dv}/${mv}/${yv}`; }

  const tagsRaw = document.getElementById('doc-tags').value;
  const tags    = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

  const entry = {
    id:          editingDoc !== null ? DB.documentos[editingDoc].id : nextDocId(),
    titulo,
    categoria:   document.getElementById('doc-categoria').value,
    depto:       document.getElementById('doc-depto').value,
    fecha:       `${df}/${mf}/${yf}`,
    vencimiento: vencFmt,
    version:     document.getElementById('doc-version').value || 'v1.0',
    estado:      document.getElementById('doc-estado').value,
    autor:       document.getElementById('doc-autor').value,
    monto:       parseFloat(document.getElementById('doc-monto').value) || 0,
    archivo:     document.getElementById('doc-archivo').value,
    tags,
  };

  if (editingDoc !== null) DB.documentos[editingDoc] = entry;
  else DB.documentos.unshift(entry);

  /* Registrar actividad */
  DB.actividad.unshift({
    id:     'ACT-' + String(DB.actividad.length + 1).padStart(3, '0'),
    doc:    entry.id,
    accion: editingDoc !== null ? `Documento editado ${entry.version}` : 'Documento creado',
    usuario: entry.autor,
    fecha:  new Date().toLocaleString('es-ES'),
  });

  editingDoc = null;
  renderAll();
  closeModal('modal-doc');
  showToast('Documento guardado ✓', 'success');
}

function deleteDoc(i) {
  confirmAction(`¿Eliminar el documento ${DB.documentos[i].id}?`, () => {
    DB.documentos.splice(i, 1);
    renderAll();
    showToast('Documento eliminado');
  });
}

/* ── EXPEDIENTES ───────────────────────────────────────────── */

function saveExp() {
  const nombre = document.getElementById('exp-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }

  const docsRaw = document.getElementById('exp-docs').value;
  const docs    = docsRaw ? docsRaw.split(',').map(d => d.trim()).filter(Boolean) : [];
  const [y, m, d] = document.getElementById('exp-fecha').value.split('-');

  const entry = {
    id:           editingExp !== null ? DB.expedientes[editingExp].id : nextExpId(),
    nombre,
    docs,
    responsable:  document.getElementById('exp-responsable').value,
    depto:        document.getElementById('exp-depto').value,
    fecha:        `${d}/${m}/${y}`,
    estado:       document.getElementById('exp-estado').value,
  };

  if (editingExp !== null) DB.expedientes[editingExp] = entry;
  else DB.expedientes.unshift(entry);

  editingExp = null;
  renderAll();
  closeModal('modal-exp');
  showToast('Expediente guardado ✓', 'success');
}

function deleteExp(i) {
  confirmAction(`¿Eliminar el expediente ${DB.expedientes[i].id}?`, () => {
    DB.expedientes.splice(i, 1);
    renderAll();
    showToast('Expediente eliminado');
  });
}

/* ── FIRMAS ────────────────────────────────────────────────── */

function saveFir() {
  const cargo = document.getElementById('fir-cargo').value.trim();
  if (!cargo) { showToast('El cargo es obligatorio', 'error'); return; }

  const fechaRaw = document.getElementById('fir-fecha').value;
  let fechaFmt = '';
  if (fechaRaw) { const [y, m, d] = fechaRaw.split('-'); fechaFmt = `${d}/${m}/${y}`; }

  const entry = {
    id:        editingFir !== null ? DB.firmas[editingFir].id : nextFirId(),
    documento: document.getElementById('fir-documento').value,
    firmante:  document.getElementById('fir-firmante').value,
    fecha:     fechaFmt,
    tipo:      document.getElementById('fir-tipo').value,
    estado:    document.getElementById('fir-estado').value,
    cargo,
  };

  if (editingFir !== null) DB.firmas[editingFir] = entry;
  else DB.firmas.unshift(entry);

  editingFir = null;
  renderAll();
  closeModal('modal-fir');
  showToast('Firma guardada ✓', 'success');
}

function deleteFir(i) {
  confirmAction(`¿Eliminar la firma ${DB.firmas[i].id}?`, () => {
    DB.firmas.splice(i, 1);
    renderAll();
    showToast('Firma eliminada');
  });
}
