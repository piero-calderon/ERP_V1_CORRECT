/* ============================================================
   js/render/dashboard.js — Render del Dashboard
   GEA Services · Sistema de Almacén
   ============================================================ */


/** Renderiza las 4 tarjetas KPI del dashboard */
function renderKPIs() {
  const eurToday    = DB.pallets[0]?.eur  || 0;
  const epalToday   = DB.pallets[0]?.epal || 0;
  const asigToday   = DB.pallets[0]?.asig || 0;
  const devToday    = DB.pallets[0]?.dev  || 0;
  const cajas       = DB.boxes.filter(b => b.status === 'DESPACHADA').length;
  const completados = DB.pedidos.filter(p => p.estado === 'Completado').length;
  const enProceso   = DB.pedidos.filter(p => p.estado !== 'Completado').length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Pallets EUR hoy</div>
      <div class="kpi-value">${eurToday.toLocaleString()}</div>
      <div class="kpi-sub">Total asignados: <span class="kpi-accent">${asigToday.toLocaleString()}</span></div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Pallets EPAL hoy</div>
      <div class="kpi-value">${epalToday.toLocaleString()}</div>
      <div class="kpi-sub">Devueltos: <span style="color:var(--amber)">${devToday.toLocaleString()}</span></div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Cajas despachadas</div>
      <div class="kpi-value">${cajas}</div>
      <div class="kpi-sub">Total cajas: ${DB.boxes.length}</div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Pedidos completados</div>
      <div class="kpi-value">${completados}</div>
      <div class="kpi-sub">En proceso: <span style="color:var(--blue)">${enProceso}</span></div>
    </div>`;
}


/** Renderiza la tarjeta de control de pallet del día en el dashboard */
function renderDashPalletCard() {
  const p = DB.pallets[0];

  if (!p) {
    document.getElementById('dash-pallet-details').innerHTML =
      '<div style="color:var(--text3);font-size:12px;padding:10px 0">Sin registros hoy</div>';
    return;
  }

  document.getElementById('dash-eur-total').textContent  = p.eur.toLocaleString();
  document.getElementById('dash-eur-dev').textContent    = p.dev.toLocaleString();
  document.getElementById('dash-epal-total').textContent = p.epal.toLocaleString();
  document.getElementById('dash-epal-asig').textContent  = p.asig.toLocaleString();

  document.getElementById('dash-pallet-details').innerHTML = `
    <div class="detail-row"><span class="detail-key">Hora llegada</span><span class="detail-val">${p.llegada}</span></div>
    <div class="detail-row"><span class="detail-key">Hora fin descarga</span><span class="detail-val">${p.fin}</span></div>
    <div class="detail-row"><span class="detail-key">Operador</span><span class="detail-val">${p.op}</span></div>
    <div class="detail-row"><span class="detail-key">Nota</span><span class="detail-val" style="color:var(--text3)">${p.nota || 'Sin nota'}</span></div>`;
}


/** Renderiza la tabla de boxes recientes en el dashboard */
function renderDashBoxes() {
  document.getElementById('dash-boxes-table').innerHTML = DB.boxes.slice(0, 4).map(b => `
    <tr>
      <td><span class="code">|||${b.bc.slice(-5)}</span></td>
      <td class="code">${b.order}</td>
      <td>${b.cliente}</td>
      <td><span class="badge ${BOX_STATUS_BADGE[b.status]}">${b.status}</span></td>
      <td class="code">${b.fecha}</td>
      <td class="code">${b.id}</td>
      <td><div class="action-btn" onclick="showBoxDetail('${b.id}')">👁</div></td>
    </tr>`).join('');
}


/** Renderiza la tabla de cajas por zona en el dashboard */
function renderDashZonas() {
  document.getElementById('dash-zonas-table').innerHTML = DB.boxes.slice(0, 4).map(b => `
    <tr>
      <td class="code">${b.id}</td>
      <td><span class="zone-chip ${ZONE_CLASS[b.zona] || 'z1'}">${b.zona}</span></td>
      <td style="font-family:var(--mono)">${totalQty(b.prods)}</td>
      <td><div class="prod-chips">${b.prods.map(prodChip).join('')}</div></td>
      <td>${b.prods.length > 1
        ? '<span class="badge b-purple">Mixta</span>'
        : '<span class="badge b-teal">Único</span>'}</td>
      <td><div class="action-btn" onclick="showBoxDetail('${b.id}')">👁</div></td>
    </tr>`).join('');
}


/** Renderiza la sección de Reportes (gráficos + top productos) */
function renderReportes() {
  miniChart('rep-chart1',
    [[1250, 980, 1100, 1100, 850, 720, 900], [870, 0, 1100, 760, 0, 600, 800]],
    ['var(--amber)', 'var(--blue)']
  );
  miniChart('rep-chart2', [284, 198, 320, 267, 310, 145, 290], ['var(--green)']);
  miniChart('rep-chart3', [47, 38, 52, 41, 49, 23, 45],        ['var(--red)']);

  const topProducts = [
    { code: 'PROD-001', name: 'Cable USB-C 2m',    count: 48, pct: 96 },
    { code: 'PROD-002', name: 'Adaptador HDMI',     count: 36, pct: 72 },
    { code: 'PROD-004', name: 'Arroz integral 1kg', count: 28, pct: 56 },
    { code: 'PROD-003', name: 'Caja cartón 40x30',  count: 25, pct: 50 },
    { code: 'PROD-007', name: 'Cable HDMI 1.5m',    count: 20, pct: 40 },
  ];

  document.getElementById('top-products').innerHTML = topProducts.map(p => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;margin-bottom:4px">
        <span style="font-size:12px">${p.name} <span class="code">${p.code}</span></span>
        <span style="font-size:12px;font-family:var(--mono);color:var(--text2)">${p.count} usos</span>
      </div>
      <div class="progress-bar" style="height:6px">
        <div class="progress-fill" style="width:${p.pct}%;background:var(--red)"></div>
      </div>
    </div>`).join('');
}


/** Renderiza la sección de Configuración */
function renderConfig() {
  document.getElementById('config-zones').innerHTML = DB.zonas.map((z, i) => `
    <div class="detail-row">
      <span class="detail-key">
        <span class="zone-chip ${ZONE_CLASS[z.split(' ')[0]] || 'z1'}" style="margin-right:6px">${z.split(' ')[0]}</span>${z}
      </span>
      <div class="action-btn danger" onclick="deleteZona(${i})" title="Eliminar">🗑</div>
    </div>`).join('');

  document.getElementById('config-cats').innerHTML = DB.clientes.map((c, i) => `
    <div class="detail-row">
      <span class="detail-key">${c}</span>
      <div class="action-btn danger" onclick="deleteCliente(${i})" title="Eliminar">🗑</div>
    </div>`).join('');

  document.getElementById('config-states').innerHTML = BOX_STATUS_FLOW.map(s => `
    <div class="detail-row"><span class="badge ${BOX_STATUS_BADGE[s]}">${s}</span></div>`).join('');

  document.getElementById('config-pallets').innerHTML = [
    'EUR — Europallet estándar 1200×800mm',
    'EPAL — Pallet EPAL certificado',
  ].map(p => `<div class="detail-row"><span class="detail-key" style="font-size:12px">${p}</span></div>`).join('');
}


/** Renderiza la sección de Usuarios */
function renderUsuarios() {
  const rolBadge = { Admin: 'b-red', Supervisor: 'b-purple', Operador: 'b-blue' };
  document.getElementById('users-table').innerHTML = DB.usuarios.map((u, i) => `
    <tr>
      <td>${u.name}</td>
      <td class="code" style="font-size:11px">${u.email}</td>
      <td><span class="badge ${rolBadge[u.rol] || 'b-blue'}">${u.rol}</span></td>
      <td>${badgeStatus(u.estado)}</td>
      <td style="font-size:11px;color:var(--text3)">${u.acceso}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="editUser(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="toggleUser(${i})" title="${u.estado === 'Activo' ? 'Desactivar' : 'Activar'}">${u.estado === 'Activo' ? '⏸' : '▶'}</div>
          <div class="action-btn danger" onclick="deleteUser(${i})" title="Eliminar">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}
