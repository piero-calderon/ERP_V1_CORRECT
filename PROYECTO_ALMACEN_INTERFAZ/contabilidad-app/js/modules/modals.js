/* ============================================================
   js/modules/modals.js
   GEA Services · Sistema de Contabilidad
   ============================================================ */

let editingAsiento  = null;
let editingCmp      = null;
let editingCxc      = null;
let editingCxp      = null;
let editingCuenta   = null;
let astTempPartidas = [];

/* ── ABRIR / CERRAR ────────────────────────────────────────── */

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openNewModal() {
  const activePage = document.querySelector('.page.active')?.id;
  if      (activePage === 'page-asientos')     openNewAsiento();
  else if (activePage === 'page-comprobantes') openNewCmp();
  else if (activePage === 'page-cxc')          openNewCxc();
  else if (activePage === 'page-cxp')          openNewCxp();
  else if (activePage === 'page-plan')         openNewCuenta();
  else showToast('Selecciona una sección para crear un registro', '');
}

/* ── MODAL: ASIENTO ────────────────────────────────────────── */

function openNewAsiento(idx) {
  editingAsiento  = (idx !== undefined) ? idx : null;
  const a         = editingAsiento !== null ? DB.asientos[editingAsiento] : null;
  astTempPartidas = a ? a.partidas.map(p => ({ ...p })) : [];

  document.getElementById('modal-ast-title').textContent = a ? 'Editar Asiento' : 'Nuevo Asiento Contable';
  document.getElementById('ast-glosa').value  = a?.glosa  || '';
  document.getElementById('ast-fecha').value  = a ? a.fecha.split('/').reverse().join('-') : todayISO();
  fillSelect('ast-tipo',   DB.tiposAsiento, a?.tipo    || 'Venta');
  fillSelect('ast-estado', ['Borrador','Contabilizado'], a?.estado || 'Borrador');
  fillSelect('ast-usuario',DB.usuarios.map(u => u.name), a?.usuario || DB.usuarios[0]?.name);

  renderAstPartidas();
  openModal('modal-asiento');
}

function renderAstPartidas() {
  const tbody = document.getElementById('ast-partidas-tbody');
  tbody.innerHTML = astTempPartidas.map((p, i) => `
    <tr>
      <td style="padding:5px 8px;font-size:11px;color:var(--text)">${p.cuenta}</td>
      <td style="padding:5px 8px;font-size:11px;color:var(--text)">${DB.planCuentas.find(c=>c.codigo===p.cuenta)?.nombre||'—'}</td>
      <td style="padding:5px 8px;font-size:11px;color:var(--green)">${p.debe ? fmt(p.debe) : '—'}</td>
      <td style="padding:5px 8px;font-size:11px;color:var(--amber)">${p.haber ? fmt(p.haber) : '—'}</td>
      <td style="padding:5px 8px"><div class="action-btn" onclick="removePartida(${i})" style="color:var(--red)">✕</div></td>
    </tr>`).join('');

  const totDebe  = astTempPartidas.reduce((s, p) => s + p.debe,  0);
  const totHaber = astTempPartidas.reduce((s, p) => s + p.haber, 0);
  const ok       = Math.abs(totDebe - totHaber) < 0.01;
  document.getElementById('ast-tot-debe').textContent  = fmt(totDebe);
  document.getElementById('ast-tot-haber').textContent = fmt(totHaber);
  document.getElementById('ast-balance-status').textContent = ok ? '✓ Cuadrado' : '⚠ Descuadrado';
  document.getElementById('ast-balance-status').style.color = ok ? 'var(--green)' : 'var(--red)';
}

function addPartida() {
  const cuenta = document.getElementById('ast-p-cuenta').value.trim();
  const debe   = parseFloat(document.getElementById('ast-p-debe').value)  || 0;
  const haber  = parseFloat(document.getElementById('ast-p-haber').value) || 0;
  if (!cuenta) { showToast('Ingresa el código de cuenta', 'error'); return; }
  if (!debe && !haber) { showToast('Ingresa debe o haber', 'error'); return; }
  astTempPartidas.push({ cuenta, debe, haber });
  document.getElementById('ast-p-cuenta').value = '';
  document.getElementById('ast-p-debe').value   = '';
  document.getElementById('ast-p-haber').value  = '';
  renderAstPartidas();
}

function removePartida(i) {
  astTempPartidas.splice(i, 1);
  renderAstPartidas();
}

/* ── MODAL: COMPROBANTE ────────────────────────────────────── */

function openNewCmp(idx) {
  editingCmp = (idx !== undefined) ? idx : null;
  const c    = editingCmp !== null ? DB.comprobantes[editingCmp] : null;

  document.getElementById('modal-cmp-title').textContent = c ? 'Editar Comprobante' : 'Nuevo Comprobante';
  document.getElementById('cmp-cliente').value  = c?.cliente  || '';
  document.getElementById('cmp-ruc').value      = c?.ruc      || '';
  document.getElementById('cmp-gravado').value  = c?.gravado  || '';
  document.getElementById('cmp-asiento').value  = c?.asiento  || '';
  document.getElementById('cmp-fecha').value    = c ? c.fecha.split('/').reverse().join('-') : todayISO();
  fillSelect('cmp-tipo',   DB.tiposComprobante, c?.tipo   || 'Factura');
  fillSelect('cmp-estado', ['Borrador','Emitida','Anulada'], c?.estado || 'Borrador');

  openModal('modal-comprobante');
}

/* ── MODAL: CXC ────────────────────────────────────────────── */

function openNewCxc(idx) {
  editingCxc = (idx !== undefined) ? idx : null;
  const c    = editingCxc !== null ? DB.cuentasPorCobrar[editingCxc] : null;

  document.getElementById('modal-cxc-title').textContent = c ? 'Editar Cuenta por Cobrar' : 'Nueva Cuenta por Cobrar';
  document.getElementById('cxc-cliente').value      = c?.cliente      || '';
  document.getElementById('cxc-comprobante').value  = c?.comprobante  || '';
  document.getElementById('cxc-monto').value        = c?.monto        || '';
  document.getElementById('cxc-pagado').value       = c?.pagado       || 0;
  document.getElementById('cxc-emision').value      = c ? c.emision.split('/').reverse().join('-')     : todayISO();
  document.getElementById('cxc-vencimiento').value  = c ? c.vencimiento.split('/').reverse().join('-') : '';
  fillSelect('cxc-estado', ['Pendiente','Cobrado','Parcial','Vencido'], c?.estado || 'Pendiente');

  openModal('modal-cxc');
}

/* ── MODAL: CXP ────────────────────────────────────────────── */

function openNewCxp(idx) {
  editingCxp = (idx !== undefined) ? idx : null;
  const c    = editingCxp !== null ? DB.cuentasPorPagar[editingCxp] : null;

  document.getElementById('modal-cxp-title').textContent = c ? 'Editar Cuenta por Pagar' : 'Nueva Cuenta por Pagar';
  document.getElementById('cxp-proveedor').value    = c?.proveedor    || '';
  document.getElementById('cxp-comprobante').value  = c?.comprobante  || '';
  document.getElementById('cxp-monto').value        = c?.monto        || '';
  document.getElementById('cxp-pagado').value       = c?.pagado       || 0;
  document.getElementById('cxp-emision').value      = c ? c.emision.split('/').reverse().join('-')     : todayISO();
  document.getElementById('cxp-vencimiento').value  = c ? c.vencimiento.split('/').reverse().join('-') : '';
  fillSelect('cxp-estado', ['Pendiente','Pagado','Vencido'], c?.estado || 'Pendiente');

  openModal('modal-cxp');
}

/* ── MODAL: CUENTA CONTABLE ────────────────────────────────── */

function openNewCuenta(idx) {
  editingCuenta = (idx !== undefined) ? idx : null;
  const c       = editingCuenta !== null ? DB.planCuentas[editingCuenta] : null;

  document.getElementById('modal-cuenta-title').textContent = c ? 'Editar Cuenta' : 'Nueva Cuenta Contable';
  document.getElementById('cuenta-codigo').value = c?.codigo || '';
  document.getElementById('cuenta-nombre').value = c?.nombre || '';
  document.getElementById('cuenta-saldo').value  = c?.saldo  || 0;
  fillSelect('cuenta-tipo', ['Activo','Pasivo','Patrimonio','Ingreso','Egreso'], c?.tipo || 'Activo');

  openModal('modal-cuenta');
}

/* ── VER DETALLE ASIENTO ───────────────────────────────────── */

function showAsientoDetail(id) {
  const a = DB.asientos.find(x => x.id === id);
  if (!a) return;
  const totDebe  = a.partidas.reduce((s, p) => s + p.debe,  0);
  const totHaber = a.partidas.reduce((s, p) => s + p.haber, 0);

  document.getElementById('detail-content').innerHTML = `
    <div class="detail-row"><span class="detail-key">ID Asiento</span><span class="detail-val code">${a.id}</span></div>
    <div class="detail-row"><span class="detail-key">Fecha</span><span class="detail-val code">${a.fecha}</span></div>
    <div class="detail-row"><span class="detail-key">Tipo</span><span class="detail-val">${badgeStatus(a.tipo)}</span></div>
    <div class="detail-row"><span class="detail-key">Estado</span><span class="detail-val">${badgeStatus(a.estado)}</span></div>
    <div class="detail-row"><span class="detail-key">Usuario</span><span class="detail-val">${a.usuario}</span></div>
    <div class="detail-row"><span class="detail-key">Glosa</span><span class="detail-val" style="font-size:11px;color:var(--text2)">${a.glosa}</span></div>
    <div style="margin:12px 0 6px;font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.5px">Partidas</div>
    <div class="table-wrap" style="border:1px solid var(--border)">
      <table>
        <thead><tr><th>Cuenta</th><th>Denominación</th><th>Debe</th><th>Haber</th></tr></thead>
        <tbody>
          ${a.partidas.map(p => `
            <tr>
              <td class="code">${p.cuenta}</td>
              <td style="font-size:11px">${DB.planCuentas.find(c=>c.codigo===p.cuenta)?.nombre||'—'}</td>
              <td class="code" style="color:var(--green)">${p.debe  ? fmt(p.debe)  : '—'}</td>
              <td class="code" style="color:var(--amber)">${p.haber ? fmt(p.haber) : '—'}</td>
            </tr>`).join('')}
          <tr style="border-top:1px solid var(--border2)">
            <td colspan="2" style="font-size:11px;font-weight:600;color:var(--text)">TOTALES</td>
            <td class="code" style="color:var(--green);font-weight:700">${fmt(totDebe)}</td>
            <td class="code" style="color:var(--amber);font-weight:700">${fmt(totHaber)}</td>
          </tr>
        </tbody>
      </table>
    </div>`;

  document.getElementById('modal-detail-title').textContent = 'Detalle Asiento ' + a.id;
  openModal('modal-detail');
}

document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(overlay => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});
