/* ============================================================
   js/render/dashboard.js
   GEA Services · Sistema de Compras
   ============================================================ */

function renderKPIs() {
  const totalOc      = DB.ordenes.length;
  const aprobadas    = DB.ordenes.filter(o => o.estado === 'Aprobada').length;
  const pendientes   = DB.ordenes.filter(o => o.estado === 'Pendiente').length;
  const gastoTotal   = DB.ordenes.filter(o => o.estado !== 'Cancelada').reduce((a, o) => a + getOcTotal(o), 0);
  const pagosPend    = DB.pagos.filter(p => p.estado === 'Pendiente' || p.estado === 'Vencido').reduce((a, p) => a + p.monto, 0);
  const vencidos     = DB.pagos.filter(p => p.estado === 'Vencido').length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Gasto total OC</div>
      <div class="kpi-value" style="font-size:22px">${formatSol(gastoTotal)}</div>
      <div class="kpi-sub">Órdenes activas: <span class="kpi-accent">${aprobadas}</span></div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Total OC emitidas</div>
      <div class="kpi-value">${totalOc}</div>
      <div class="kpi-sub">Pendientes aprobación: <span style="color:var(--amber)">${pendientes}</span></div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Pagos pendientes</div>
      <div class="kpi-value" style="font-size:22px">${formatSol(pagosPend)}</div>
      <div class="kpi-sub">Proveedores activos: <span style="color:var(--blue)">${DB.proveedores.filter(p=>p.estado==='Activo').length}</span></div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Pagos vencidos</div>
      <div class="kpi-value">${vencidos}</div>
      <div class="kpi-sub">Solicitudes pendientes: <span style="color:var(--amber)">${DB.solicitudes.filter(s=>s.estado==='Pendiente').length}</span></div>
    </div>`;
}

function renderDashOrdenes() {
  document.getElementById('dash-oc-table').innerHTML = DB.ordenes.slice(0, 5).map(o => {
    const prv = DB.proveedores.find(p => p.id === o.proveedor);
    return `
    <tr>
      <td class="code">${o.id}</td>
      <td style="font-size:12px;color:var(--text)">${prv?.nombre || o.proveedor}</td>
      <td class="code" style="color:var(--green)">${formatSol(getOcTotal(o))}</td>
      <td class="code">${o.entrega}</td>
      <td>${badgeStatus(o.estado)}</td>
      <td><div class="action-btn" onclick="showOcDetail('${o.id}')">👁</div></td>
    </tr>`;
  }).join('');
}

function renderDashProveedores() {
  const activos = DB.proveedores.filter(p => p.estado === 'Activo');
  document.getElementById('dash-prv-list').innerHTML = activos.slice(0, 4).map(p => `
    <div class="detail-row">
      <div>
        <div style="font-size:12px;color:var(--text);font-weight:500">${p.nombre}</div>
        <div style="font-size:10px;color:var(--text3)">${p.categoria} · ${p.condicion}</div>
      </div>
      <span class="badge b-green">Activo</span>
    </div>`).join('');
}

function renderDashSolicitudes() {
  document.getElementById('dash-sol-list').innerHTML = DB.solicitudes.slice(0, 4).map(s => `
    <div class="detail-row">
      <div>
        <div style="font-size:12px;color:var(--text)">${s.descripcion}</div>
        <div style="font-size:10px;color:var(--text3)">${s.area} · ${s.solicitante}</div>
      </div>
      ${badgeStatus(s.estado)}
    </div>`).join('');
}


/* ============================================================
   js/render/ordenes.js
   ============================================================ */

function renderOrdenes() {
  const total      = DB.ordenes.length;
  const aprobadas  = DB.ordenes.filter(o => o.estado === 'Aprobada').length;
  const pendientes = DB.ordenes.filter(o => o.estado === 'Pendiente').length;
  const recibidas  = DB.ordenes.filter(o => o.estado === 'Recibida').length;
  const canceladas = DB.ordenes.filter(o => o.estado === 'Cancelada').length;

  document.getElementById('oc-stat-total').textContent     = total;
  document.getElementById('oc-stat-aprobadas').textContent = aprobadas;
  document.getElementById('oc-stat-pendientes').textContent= pendientes;
  document.getElementById('oc-stat-recibidas').textContent = recibidas;
  document.getElementById('oc-stat-canceladas').textContent= canceladas;

  document.getElementById('tbody-ordenes').innerHTML = DB.ordenes.map((o, i) => {
    const prv   = DB.proveedores.find(p => p.id === o.proveedor);
    const total = getOcTotal(o);
    return `
    <tr>
      <td class="code">${o.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:160px">${prv?.nombre || o.proveedor}</td>
      <td style="font-size:11px;color:var(--text2)">${o.items.length} ítem(s)</td>
      <td class="code" style="color:var(--green);font-weight:600">${formatSol(total)}</td>
      <td class="code">${o.fecha}</td>
      <td class="code">${o.entrega}</td>
      <td>${badgeStatus(o.estado)}</td>
      <td style="font-size:11px;color:var(--text2)">${o.pago}</td>
      <td style="font-size:12px">${o.solicitante}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showOcDetail('${o.id}')" title="Ver detalle">👁</div>
          <div class="action-btn" onclick="openNewOc(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteOc(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}


/* ============================================================
   js/render/proveedores.js
   ============================================================ */

function renderProveedores() {
  const activos   = DB.proveedores.filter(p => p.estado === 'Activo').length;
  const inactivos = DB.proveedores.filter(p => p.estado === 'Inactivo').length;

  document.getElementById('prv-stat-total').textContent    = DB.proveedores.length;
  document.getElementById('prv-stat-activos').textContent  = activos;
  document.getElementById('prv-stat-inactivos').textContent= inactivos;

  document.getElementById('tbody-proveedores').innerHTML = DB.proveedores.map((p, i) => `
    <tr>
      <td class="code">${p.id}</td>
      <td style="font-size:12px;color:var(--text);font-weight:500">${p.nombre}</td>
      <td class="code">${p.ruc}</td>
      <td style="font-size:12px">${p.contacto}</td>
      <td style="font-size:11px;color:var(--text3)">${p.email}</td>
      <td style="font-size:11px;color:var(--text3)">${p.telefono}</td>
      <td><span class="badge b-gray">${p.categoria}</span></td>
      <td style="font-size:11px;color:var(--text2)">${p.pais}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td style="font-size:11px;color:var(--text2)">${p.condicion}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewPrv(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deletePrv(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}


/* ============================================================
   js/render/recepciones.js
   ============================================================ */

function renderRecepciones() {
  const conformes    = DB.recepciones.filter(r => r.conforme).length;
  const noConformes  = DB.recepciones.filter(r => !r.conforme).length;

  document.getElementById('rec-stat-total').textContent      = DB.recepciones.length;
  document.getElementById('rec-stat-conforme').textContent   = conformes;
  document.getElementById('rec-stat-noconf').textContent     = noConformes;

  document.getElementById('tbody-recepciones').innerHTML = DB.recepciones.map((r, i) => {
    const prv = DB.proveedores.find(p => p.id === r.proveedor);
    return `
    <tr>
      <td class="code">${r.id}</td>
      <td class="code">${r.oc}</td>
      <td style="font-size:12px;color:var(--text)">${prv?.nombre || r.proveedor}</td>
      <td class="code">${r.fecha}</td>
      <td class="code">${r.items}</td>
      <td>${badgeStatus(r.conforme ? 'Conforme' : 'No conforme')}</td>
      <td style="font-size:11px;color:var(--text3);max-width:160px">${r.obs || '—'}</td>
      <td style="font-size:12px">${r.receptor}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewRec(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteRec(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}


/* ============================================================
   js/render/solicitudes.js
   ============================================================ */

function renderSolicitudes() {
  const pendientes = DB.solicitudes.filter(s => s.estado === 'Pendiente').length;
  const proceso    = DB.solicitudes.filter(s => s.estado === 'En proceso').length;
  const aprobadas  = DB.solicitudes.filter(s => s.estado === 'Aprobada').length;
  const rechazadas = DB.solicitudes.filter(s => s.estado === 'Rechazada').length;

  document.getElementById('sol-stat-total').textContent     = DB.solicitudes.length;
  document.getElementById('sol-stat-pendiente').textContent = pendientes;
  document.getElementById('sol-stat-proceso').textContent   = proceso;
  document.getElementById('sol-stat-aprobadas').textContent = aprobadas;
  document.getElementById('sol-stat-rechazadas').textContent= rechazadas;

  document.getElementById('tbody-solicitudes').innerHTML = DB.solicitudes.map((s, i) => `
    <tr>
      <td class="code">${s.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:200px">${s.descripcion}</td>
      <td style="font-size:11px;color:var(--text2)">${s.area}</td>
      <td style="font-size:12px">${s.solicitante}</td>
      <td class="code">${s.fecha}</td>
      <td>${badgeStatus(s.prioridad)}</td>
      <td>${badgeStatus(s.estado)}</td>
      <td class="code">${s.oc || '—'}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewSol(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteSol(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}


/* ============================================================
   js/render/pagos.js
   ============================================================ */

function renderPagos() {
  const pagados  = DB.pagos.filter(p => p.estado === 'Pagado').length;
  const pendPag  = DB.pagos.filter(p => p.estado === 'Pendiente').length;
  const vencidos = DB.pagos.filter(p => p.estado === 'Vencido').length;
  const totalPend= DB.pagos.filter(p => p.estado !== 'Pagado').reduce((a, p) => a + p.monto, 0);

  document.getElementById('pag-stat-total').textContent    = DB.pagos.length;
  document.getElementById('pag-stat-pagados').textContent  = pagados;
  document.getElementById('pag-stat-pendiente').textContent= pendPag;
  document.getElementById('pag-stat-vencidos').textContent = vencidos;
  document.getElementById('pag-stat-monto').textContent    = formatSol(totalPend);

  document.getElementById('tbody-pagos').innerHTML = DB.pagos.map((p, i) => {
    const prv = DB.proveedores.find(x => x.id === p.proveedor);
    return `
    <tr>
      <td class="code">${p.id}</td>
      <td class="code">${p.oc}</td>
      <td style="font-size:12px;color:var(--text)">${prv?.nombre || p.proveedor}</td>
      <td class="code" style="color:var(--green);font-weight:600">${formatSol(p.monto)}</td>
      <td style="font-size:11px;color:var(--text2)">${p.metodo}</td>
      <td class="code">${p.fecha}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td class="code" style="${p.estado==='Vencido'?'color:var(--red)':''}">${p.vencimiento}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewPago(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deletePago(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}


/* ============================================================
   js/render/reportes.js
   ============================================================ */

function renderReportes() {
  const gastoTotal = DB.ordenes.filter(o => o.estado !== 'Cancelada').reduce((a, o) => a + getOcTotal(o), 0);
  const pagado     = DB.pagos.filter(p => p.estado === 'Pagado').reduce((a, p) => a + p.monto, 0);
  const pendiente  = DB.pagos.filter(p => p.estado !== 'Pagado').reduce((a, p) => a + p.monto, 0);

  document.getElementById('rep-stat-gasto').textContent   = formatSol(gastoTotal);
  document.getElementById('rep-stat-pagado').textContent  = formatSol(pagado);
  document.getElementById('rep-stat-pend').textContent    = formatSol(pendiente);
  document.getElementById('rep-stat-prvs').textContent    = DB.proveedores.filter(p => p.estado === 'Activo').length;

  /* Gasto por proveedor */
  const prvGasto = {};
  DB.ordenes.filter(o => o.estado !== 'Cancelada').forEach(o => {
    prvGasto[o.proveedor] = (prvGasto[o.proveedor] || 0) + getOcTotal(o);
  });
  document.getElementById('rep-prv-table').innerHTML = Object.entries(prvGasto)
    .sort((a, b) => b[1] - a[1])
    .map(([prvId, monto]) => {
      const prv = DB.proveedores.find(p => p.id === prvId);
      return `
        <tr>
          <td style="font-size:12px;color:var(--text)">${prv?.nombre || prvId}</td>
          <td class="code" style="color:var(--green)">${formatSol(monto)}</td>
          <td style="font-size:11px;color:var(--text2)">${prv?.categoria || '—'}</td>
        </tr>`;
    }).join('');

  /* OC por estado */
  const estados = ['Borrador','Pendiente','Aprobada','Recibida','Cancelada'];
  document.getElementById('rep-estado-table').innerHTML = estados.map(est => {
    const count = DB.ordenes.filter(o => o.estado === est).length;
    const monto = DB.ordenes.filter(o => o.estado === est).reduce((a, o) => a + getOcTotal(o), 0);
    return `
      <tr>
        <td>${badgeStatus(est)}</td>
        <td class="code">${count}</td>
        <td class="code" style="color:var(--green)">${formatSol(monto)}</td>
      </tr>`;
  }).join('');
}


/* ============================================================
   js/render/config.js
   ============================================================ */

function renderConfig() {
  document.getElementById('cfg-areas-count').textContent = DB.areas.length;

  document.getElementById('cfg-areas-list').innerHTML = DB.areas.map((a, i) => `
    <div class="detail-row">
      <span class="detail-key">${a}</span>
      <div class="action-btn" onclick="removeArea(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');
}

function addArea() {
  const v = document.getElementById('cfg-new-area').value.trim();
  if (!v || DB.areas.includes(v)) { showToast('Área inválida o ya existe', 'error'); return; }
  DB.areas.push(v);
  document.getElementById('cfg-new-area').value = '';
  renderConfig();
  showToast('Área agregada ✓', 'success');
}

function removeArea(i) {
  DB.areas.splice(i, 1);
  renderConfig();
  showToast('Área eliminada');
}
