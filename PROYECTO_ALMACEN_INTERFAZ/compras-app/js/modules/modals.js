/* ============================================================
   js/modules/modals.js — Control de modales
   GEA Services · Sistema de Compras
   ============================================================ */

let editingOc       = null;
let editingPrv      = null;
let editingRec      = null;
let editingSol      = null;
let editingPago     = null;
let ocTempItems     = [];

/* ── ABRIR / CERRAR ────────────────────────────────────────── */

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openNewModal() {
  const activePage = document.querySelector('.page.active')?.id;
  if      (activePage === 'page-ordenes')     openNewOc();
  else if (activePage === 'page-proveedores') openNewPrv();
  else if (activePage === 'page-recepciones') openNewRec();
  else if (activePage === 'page-solicitudes') openNewSol();
  else if (activePage === 'page-pagos')       openNewPago();
  else showToast('Selecciona una sección para crear un registro', '');
}

/* ── MODAL: ORDEN DE COMPRA ────────────────────────────────── */

function openNewOc(idx) {
  editingOc   = (idx !== undefined) ? idx : null;
  const o     = editingOc !== null ? DB.ordenes[editingOc] : null;
  ocTempItems = o ? [...o.items] : [];

  document.getElementById('modal-oc-title').textContent = o ? 'Editar Orden de Compra' : 'Nueva Orden de Compra';
  fillSelect('oc-proveedor', DB.proveedores.map(p => p.id + ' — ' + p.nombre), o ? (o.proveedor + ' — ' + (DB.proveedores.find(p=>p.id===o.proveedor)?.nombre||'')) : undefined);
  document.getElementById('oc-fecha').value    = o ? o.fecha.split('/').reverse().join('-')    : todayISO();
  document.getElementById('oc-entrega').value  = o ? o.entrega.split('/').reverse().join('-')  : '';
  document.getElementById('oc-obs').value      = o?.obs || '';
  fillSelect('oc-estado',      ['Borrador','Pendiente','Aprobada','Recibida','Cancelada'], o?.estado || 'Borrador');
  fillSelect('oc-pago',        ['Contado','Crédito 15d','Crédito 30d','Crédito 45d'],      o?.pago   || 'Contado');
  fillSelect('oc-solicitante', DB.solicitantes, o?.solicitante || DB.solicitantes[0]);

  renderOcItems();
  openModal('modal-oc');
}

function renderOcItems() {
  const tbody = document.getElementById('oc-items-tbody');
  tbody.innerHTML = ocTempItems.map((item, i) => `
    <tr>
      <td style="padding:6px 8px;font-size:12px;color:var(--text)">${item.producto}</td>
      <td style="padding:6px 8px;font-size:12px;color:var(--text2)">${item.qty}</td>
      <td style="padding:6px 8px;font-size:12px;color:var(--text2)">${formatSol(item.precio)}</td>
      <td style="padding:6px 8px;font-size:12px;color:var(--green)">${formatSol(item.qty * item.precio)}</td>
      <td style="padding:6px 8px"><div class="action-btn" onclick="removeOcItem(${i})" style="color:var(--red)">✕</div></td>
    </tr>`).join('');

  const total = ocTempItems.reduce((a, i) => a + i.qty * i.precio, 0);
  document.getElementById('oc-total-display').textContent = formatSol(total);
}

function addOcItem() {
  const prod  = document.getElementById('oc-item-prod').value.trim();
  const qty   = parseFloat(document.getElementById('oc-item-qty').value)   || 0;
  const precio= parseFloat(document.getElementById('oc-item-precio').value) || 0;
  if (!prod || !qty || !precio) { showToast('Completa producto, cantidad y precio', 'error'); return; }
  ocTempItems.push({ producto: prod, qty, precio });
  document.getElementById('oc-item-prod').value  = '';
  document.getElementById('oc-item-qty').value   = '';
  document.getElementById('oc-item-precio').value= '';
  renderOcItems();
}

function removeOcItem(i) {
  ocTempItems.splice(i, 1);
  renderOcItems();
}

/* ── MODAL: PROVEEDOR ──────────────────────────────────────── */

function openNewPrv(idx) {
  editingPrv = (idx !== undefined) ? idx : null;
  const p    = editingPrv !== null ? DB.proveedores[editingPrv] : null;

  document.getElementById('modal-prv-title').textContent = p ? 'Editar Proveedor' : 'Nuevo Proveedor';
  document.getElementById('prv-nombre').value    = p?.nombre    || '';
  document.getElementById('prv-ruc').value       = p?.ruc       || '';
  document.getElementById('prv-contacto').value  = p?.contacto  || '';
  document.getElementById('prv-email').value     = p?.email     || '';
  document.getElementById('prv-telefono').value  = p?.telefono  || '';
  document.getElementById('prv-pais').value      = p?.pais      || 'Perú';
  fillSelect('prv-categoria', ['Insumos','Materias primas','Maquinaria','Empaques','Tecnología','Servicios'], p?.categoria);
  fillSelect('prv-condicion', ['Contado','Crédito 15d','Crédito 30d','Crédito 45d','Crédito 60d'], p?.condicion);
  fillSelect('prv-estado',    ['Activo','Inactivo'], p?.estado || 'Activo');

  openModal('modal-proveedor');
}

/* ── MODAL: RECEPCIÓN ──────────────────────────────────────── */

function openNewRec(idx) {
  editingRec = (idx !== undefined) ? idx : null;
  const r    = editingRec !== null ? DB.recepciones[editingRec] : null;

  document.getElementById('modal-rec-title').textContent = r ? 'Editar Recepción' : 'Nueva Recepción';
  fillSelect('rec-oc',       DB.ordenes.map(o => o.id), r?.oc || DB.ordenes[0]?.id);
  fillSelect('rec-proveedor',DB.proveedores.map(p => p.id), r?.proveedor || DB.proveedores[0]?.id);
  fillSelect('rec-receptor', DB.solicitantes, r?.receptor || DB.solicitantes[0]);
  fillSelect('rec-conforme', ['Conforme','No conforme'], r ? (r.conforme ? 'Conforme' : 'No conforme') : 'Conforme');
  document.getElementById('rec-fecha').value = r ? r.fecha.split('/').reverse().join('-') : todayISO();
  document.getElementById('rec-items').value = r?.items || 1;
  document.getElementById('rec-obs').value   = r?.obs   || '';

  openModal('modal-recepcion');
}

/* ── MODAL: SOLICITUD ──────────────────────────────────────── */

function openNewSol(idx) {
  editingSol = (idx !== undefined) ? idx : null;
  const s    = editingSol !== null ? DB.solicitudes[editingSol] : null;

  document.getElementById('modal-sol-title').textContent = s ? 'Editar Solicitud' : 'Nueva Solicitud de Compra';
  document.getElementById('sol-descripcion').value = s?.descripcion || '';
  document.getElementById('sol-oc').value          = s?.oc          || '';
  fillSelect('sol-area',        DB.areas,            s?.area        || DB.areas[0]);
  fillSelect('sol-solicitante', DB.solicitantes,     s?.solicitante || DB.solicitantes[0]);
  fillSelect('sol-prioridad',   ['Alta','Media','Baja'], s?.prioridad || 'Media');
  fillSelect('sol-estado',      ['Pendiente','En proceso','Aprobada','Rechazada'], s?.estado || 'Pendiente');
  document.getElementById('sol-fecha').value = s ? s.fecha.split('/').reverse().join('-') : todayISO();

  openModal('modal-solicitud');
}

/* ── MODAL: PAGO ───────────────────────────────────────────── */

function openNewPago(idx) {
  editingPago = (idx !== undefined) ? idx : null;
  const p     = editingPago !== null ? DB.pagos[editingPago] : null;

  document.getElementById('modal-pago-title').textContent = p ? 'Editar Pago' : 'Registrar Pago';
  fillSelect('pago-oc',        DB.ordenes.map(o => o.id),   p?.oc        || DB.ordenes[0]?.id);
  fillSelect('pago-proveedor', DB.proveedores.map(x => x.id), p?.proveedor || DB.proveedores[0]?.id);
  fillSelect('pago-metodo',    ['Transferencia','Cheque','Efectivo','Depósito'], p?.metodo || 'Transferencia');
  fillSelect('pago-estado',    ['Pendiente','Pagado','Vencido'], p?.estado || 'Pendiente');
  document.getElementById('pago-monto').value       = p?.monto       || '';
  document.getElementById('pago-fecha').value       = p ? p.fecha.split('/').reverse().join('-')       : todayISO();
  document.getElementById('pago-vencimiento').value = p ? p.vencimiento.split('/').reverse().join('-') : '';

  openModal('modal-pago');
}

/* ── VER DETALLE OC ────────────────────────────────────────── */

function showOcDetail(id) {
  const o = DB.ordenes.find(x => x.id === id);
  if (!o) return;
  const prv = DB.proveedores.find(p => p.id === o.proveedor);
  const total = getOcTotal(o);

  document.getElementById('detail-content').innerHTML = `
    <div class="detail-row"><span class="detail-key">ID Orden</span><span class="detail-val code">${o.id}</span></div>
    <div class="detail-row"><span class="detail-key">Proveedor</span><span class="detail-val">${prv?.nombre || o.proveedor}</span></div>
    <div class="detail-row"><span class="detail-key">Estado</span><span class="detail-val">${badgeStatus(o.estado)}</span></div>
    <div class="detail-row"><span class="detail-key">Fecha emisión</span><span class="detail-val code">${o.fecha}</span></div>
    <div class="detail-row"><span class="detail-key">Fecha entrega</span><span class="detail-val code">${o.entrega}</span></div>
    <div class="detail-row"><span class="detail-key">Condición pago</span><span class="detail-val">${o.pago}</span></div>
    <div class="detail-row"><span class="detail-key">Solicitante</span><span class="detail-val">${o.solicitante}</span></div>
    <div style="margin:14px 0 8px;font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.5px">Ítems</div>
    ${o.items.map(i => `
      <div class="detail-row">
        <span class="detail-key">${i.producto}</span>
        <span class="detail-val" style="font-size:11px">${i.qty} × ${formatSol(i.precio)} = <strong style="color:var(--green)">${formatSol(i.qty*i.precio)}</strong></span>
      </div>`).join('')}
    <div class="detail-row" style="margin-top:8px">
      <span class="detail-key" style="font-weight:700;color:var(--text)">TOTAL</span>
      <span class="detail-val" style="font-size:14px;font-weight:700;color:var(--green)">${formatSol(total)}</span>
    </div>
    ${o.obs ? `<div class="detail-row"><span class="detail-key">Observaciones</span><span class="detail-val" style="color:var(--text3)">${o.obs}</span></div>` : ''}`;

  document.getElementById('modal-detail-title').textContent = 'Detalle Orden ' + o.id;
  openModal('modal-detail');
}

/* Clic fuera cierra */
document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});
