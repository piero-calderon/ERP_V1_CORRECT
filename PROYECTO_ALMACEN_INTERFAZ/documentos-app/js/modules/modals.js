/* ============================================================
   js/modules/modals.js
   GEA Services · Sistema de Documentos
   ============================================================ */

let editingDoc  = null;
let editingExp  = null;
let editingFir  = null;

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openNewModal() {
  const activePage = document.querySelector('.page.active')?.id;
  if      (activePage === 'page-documentos')  openNewDoc();
  else if (activePage === 'page-expedientes') openNewExp();
  else if (activePage === 'page-firmas')      openNewFir();
  else showToast('Selecciona una sección para crear un registro', '');
}

/* ── MODAL: DOCUMENTO ──────────────────────────────────────── */

function openNewDoc(idx) {
  editingDoc = (idx !== undefined) ? idx : null;
  const d    = editingDoc !== null ? DB.documentos[editingDoc] : null;

  document.getElementById('modal-doc-title').textContent = d ? 'Editar Documento' : 'Nuevo Documento';
  document.getElementById('doc-titulo').value    = d?.titulo   || '';
  document.getElementById('doc-archivo').value   = d?.archivo  || '';
  document.getElementById('doc-version').value   = d?.version  || 'v1.0';
  document.getElementById('doc-monto').value     = d?.monto    || '';
  document.getElementById('doc-tags').value      = d?.tags?.join(', ') || '';
  document.getElementById('doc-fecha').value     = d ? d.fecha.split('/').reverse().join('-')      : todayISO();
  document.getElementById('doc-venc').value      = d?.vencimiento ? d.vencimiento.split('/').reverse().join('-') : '';
  fillSelect('doc-categoria',   DB.categorias,    d?.categoria || 'Contrato');
  fillSelect('doc-depto',       DB.departamentos, d?.depto     || 'Administración');
  fillSelect('doc-estado',      ['Vigente','En revisión','Pendiente','Archivado','Anulado'], d?.estado || 'Vigente');
  fillSelect('doc-autor',       DB.usuarios.map(u => u.name), d?.autor || DB.usuarios[0]?.name);

  openModal('modal-doc');
}

/* ── MODAL: EXPEDIENTE ─────────────────────────────────────── */

function openNewExp(idx) {
  editingExp = (idx !== undefined) ? idx : null;
  const e    = editingExp !== null ? DB.expedientes[editingExp] : null;

  document.getElementById('modal-exp-title').textContent = e ? 'Editar Expediente' : 'Nuevo Expediente';
  document.getElementById('exp-nombre').value      = e?.nombre      || '';
  document.getElementById('exp-docs').value        = e?.docs?.join(', ') || '';
  document.getElementById('exp-fecha').value       = e ? e.fecha.split('/').reverse().join('-') : todayISO();
  fillSelect('exp-responsable', DB.usuarios.map(u => u.name), e?.responsable || DB.usuarios[0]?.name);
  fillSelect('exp-depto',       DB.departamentos,              e?.depto       || 'Administración');
  fillSelect('exp-estado',      ['Abierto','En proceso','Cerrado'],            e?.estado || 'Abierto');

  openModal('modal-exp');
}

/* ── MODAL: FIRMA ──────────────────────────────────────────── */

function openNewFir(idx) {
  editingFir = (idx !== undefined) ? idx : null;
  const f    = editingFir !== null ? DB.firmas[editingFir] : null;

  document.getElementById('modal-fir-title').textContent = f ? 'Editar Firma' : 'Nueva Firma';
  document.getElementById('fir-cargo').value     = f?.cargo    || '';
  document.getElementById('fir-fecha').value     = f?.fecha ? f.fecha.split('/').reverse().join('-') : '';
  fillSelect('fir-documento', DB.documentos.map(d => d.id), f?.documento || DB.documentos[0]?.id);
  fillSelect('fir-firmante',  DB.usuarios.map(u => u.name), f?.firmante  || DB.usuarios[0]?.name);
  fillSelect('fir-tipo',      ['Digital','Física'],          f?.tipo      || 'Digital');
  fillSelect('fir-estado',    ['Pendiente','Firmado'],       f?.estado    || 'Pendiente');

  openModal('modal-fir');
}

/* ── VER DETALLE DOCUMENTO ─────────────────────────────────── */

function showDocDetail(id) {
  const d = DB.documentos.find(x => x.id === id);
  if (!d) return;
  const firmasDoc = DB.firmas.filter(f => f.documento === id);

  document.getElementById('detail-content').innerHTML = `
    <div class="detail-row"><span class="detail-key">ID</span><span class="detail-val code">${d.id}</span></div>
    <div class="detail-row"><span class="detail-key">Título</span><span class="detail-val" style="font-size:12px">${d.titulo}</span></div>
    <div class="detail-row"><span class="detail-key">Categoría</span><span class="detail-val">${catBadge(d.categoria)}</span></div>
    <div class="detail-row"><span class="detail-key">Departamento</span><span class="detail-val">${d.depto}</span></div>
    <div class="detail-row"><span class="detail-key">Estado</span><span class="detail-val">${badgeStatus(d.estado)}</span></div>
    <div class="detail-row"><span class="detail-key">Versión</span><span class="detail-val code">${d.version}</span></div>
    <div class="detail-row"><span class="detail-key">Fecha</span><span class="detail-val code">${d.fecha}</span></div>
    <div class="detail-row"><span class="detail-key">Vencimiento</span><span class="detail-val code">${d.vencimiento || '—'}</span></div>
    <div class="detail-row"><span class="detail-key">Autor</span><span class="detail-val">${d.autor}</span></div>
    <div class="detail-row"><span class="detail-key">Monto (€)</span><span class="detail-val code" style="color:var(--green)">${fmt(d.monto)}</span></div>
    <div class="detail-row"><span class="detail-key">Archivo</span><span class="detail-val" style="font-size:11px;color:var(--teal)">${d.archivo}</span></div>
    <div class="detail-row"><span class="detail-key">Tags</span><span class="detail-val" style="font-size:11px;color:var(--text3)">${d.tags?.join(' · ') || '—'}</span></div>
    ${firmasDoc.length ? `
    <div style="margin:12px 0 6px;font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.5px">Firmas</div>
    ${firmasDoc.map(f => `
      <div class="detail-row">
        <span class="detail-key">${f.firmante} — ${f.cargo}</span>
        <span class="detail-val">${badgeStatus(f.estado)}</span>
      </div>`).join('')}` : ''}`;

  document.getElementById('modal-detail-title').textContent = 'Detalle ' + d.id;
  openModal('modal-detail');
}

document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});
