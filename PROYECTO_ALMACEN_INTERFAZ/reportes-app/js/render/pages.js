/* ============================================================
   js/render/pages.js
   GEA Services · Sistema de Reportes
   ============================================================ */

/* ── DASHBOARD EJECUTIVO ───────────────────────────────────── */

function renderKPIs() {
  const ventasMay = DB.ventas[DB.ventas.length - 1];
  const utilTotal = DB.financiero.reduce((s, f) => s + f.utilidad, 0);
  const efMedia   = DB.produccion.reduce((s, p) => s + p.eficiencia, 0) / DB.produccion.length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Ventas del período</div>
      <div class="kpi-value" style="font-size:20px">${fmt(DB.kpisGlobales.ventasTotales)}</div>
      <div class="kpi-sub">Último mes: <span class="kpi-accent">${fmt(ventasMay.ingresos)}</span></div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Utilidad acumulada</div>
      <div class="kpi-value" style="font-size:20px">${fmt(utilTotal)}</div>
      <div class="kpi-sub">Margen medio: <span class="kpi-accent">${fmtPct(utilTotal / DB.kpisGlobales.ventasTotales * 100)}</span></div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Eficiencia producción</div>
      <div class="kpi-value">${fmtPct(efMedia)}</div>
      <div class="kpi-sub">Unidades: <span style="color:var(--blue)">${fmtNum(DB.kpisGlobales.unidadesProducidas)}</span></div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Gasto en compras</div>
      <div class="kpi-value" style="font-size:20px">${fmt(DB.kpisGlobales.gastoCompras)}</div>
      <div class="kpi-sub">Stock actual: <span style="color:var(--teal)">${fmtNum(DB.kpisGlobales.stockActual)} uds</span></div>
    </div>`;
}

function renderDashCharts() {
  miniChart('chart-ventas',
    [DB.ventas.map(v=>v.ingresos), DB.ventas.map(v=>v.meta)],
    ['var(--green)','var(--text3)'],
    DB.ventas.map(v=>v.mes)
  );
  miniChart('chart-produccion',
    DB.produccion.map(p=>p.producido),
    ['var(--amber)'],
    DB.produccion.map(p=>p.mes)
  );
  miniChart('chart-financiero',
    [DB.financiero.map(f=>f.ingresos), DB.financiero.map(f=>f.egresos)],
    ['var(--green)','var(--red)'],
    DB.financiero.map(f=>f.mes)
  );
  miniChart('chart-almacen',
    DB.almacen.map(a=>a.despachos),
    ['var(--blue)'],
    DB.almacen.map(a=>a.mes)
  );
}

/* ── VENTAS ────────────────────────────────────────────────── */

function renderVentas() {
  const totalVentas = DB.ventas.reduce((s, v) => s + v.ingresos, 0);
  const totalPedidos= DB.ventas.reduce((s, v) => s + v.pedidos, 0);
  const totalMeta   = DB.ventas.reduce((s, v) => s + v.meta, 0);
  const cumplimiento= Math.round(totalVentas / totalMeta * 100);

  document.getElementById('v-stat-total').textContent    = fmt(totalVentas);
  document.getElementById('v-stat-pedidos').textContent  = totalPedidos;
  document.getElementById('v-stat-meta').textContent     = fmtPct(cumplimiento);
  document.getElementById('v-stat-ticket').textContent   = fmt(totalVentas / totalPedidos);

  document.getElementById('tbody-ventas').innerHTML = DB.ventas.map(v => {
    const cumpl = Math.round(v.ingresos / v.meta * 100);
    const pct   = Math.min(cumpl, 120);
    return `
    <tr>
      <td style="font-weight:600;color:var(--text)">${v.mes}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(v.ingresos)}</td>
      <td class="code" style="color:var(--text2)">${fmt(v.meta)}</td>
      <td style="min-width:120px">
        <div style="display:flex;align-items:center;gap:8px">
          <div class="progress-bar" style="flex:1"><div class="progress-fill" style="width:${Math.min(pct,100)}%;background:${cumpl>=100?'var(--green)':'var(--amber)'}"></div></div>
          <span style="font-size:10px;font-family:var(--mono);color:${cumpl>=100?'var(--green)':'var(--amber)'};min-width:36px">${cumpl}%</span>
        </div>
      </td>
      <td class="code">${v.pedidos}</td>
      <td class="code">${v.clientes}</td>
      <td class="code" style="color:var(--text2)">${fmt(v.ingresos/v.pedidos)}</td>
    </tr>`;
  }).join('');

  miniChart('chart-ventas-full',
    [DB.ventas.map(v=>v.ingresos), DB.ventas.map(v=>v.meta)],
    ['var(--green)','var(--text3)'],
    DB.ventas.map(v=>v.mes)
  );
}

/* ── COMPRAS ───────────────────────────────────────────────── */

function renderCompras() {
  const totalGasto   = DB.compras.reduce((s, c) => s + c.gasto, 0);
  const totalOrdenes = DB.compras.reduce((s, c) => s + c.ordenes, 0);
  const maxPrvs      = Math.max(...DB.compras.map(c => c.proveedores));

  document.getElementById('c-stat-gasto').textContent   = fmt(totalGasto);
  document.getElementById('c-stat-ordenes').textContent = totalOrdenes;
  document.getElementById('c-stat-ticket').textContent  = fmt(totalGasto / totalOrdenes);
  document.getElementById('c-stat-prvs').textContent    = maxPrvs;

  document.getElementById('tbody-compras').innerHTML = DB.compras.map(c => `
    <tr>
      <td style="font-weight:600;color:var(--text)">${c.mes}</td>
      <td class="code" style="color:var(--red);font-weight:600">${fmt(c.gasto)}</td>
      <td class="code">${c.ordenes}</td>
      <td class="code">${c.proveedores}</td>
      <td class="code" style="color:var(--text2)">${fmt(c.gasto/c.ordenes)}</td>
    </tr>`).join('');

  miniChart('chart-compras-full',
    DB.compras.map(c=>c.gasto),
    ['var(--red)'],
    DB.compras.map(c=>c.mes)
  );
}

/* ── PRODUCCIÓN ────────────────────────────────────────────── */

function renderProduccion() {
  const totalProd  = DB.produccion.reduce((s, p) => s + p.producido, 0);
  const totalMeta  = DB.produccion.reduce((s, p) => s + p.meta, 0);
  const efMedia    = DB.produccion.reduce((s, p) => s + p.eficiencia, 0) / DB.produccion.length;
  const rechazos   = DB.produccion.reduce((s, p) => s + p.rechazos, 0);

  document.getElementById('p-stat-producido').textContent  = fmtNum(totalProd);
  document.getElementById('p-stat-meta').textContent       = fmtNum(totalMeta);
  document.getElementById('p-stat-eficiencia').textContent = fmtPct(efMedia);
  document.getElementById('p-stat-rechazos').textContent   = rechazos;

  document.getElementById('tbody-prod').innerHTML = DB.produccion.map(p => {
    const ef = p.eficiencia;
    return `
    <tr>
      <td style="font-weight:600;color:var(--text)">${p.mes}</td>
      <td class="code" style="color:var(--blue);font-weight:600">${fmtNum(p.producido)}</td>
      <td class="code" style="color:var(--text2)">${fmtNum(p.meta)}</td>
      <td class="code" style="color:${ef>=100?'var(--green)':'var(--amber)'}">${fmtPct(ef)}</td>
      <td class="code" style="color:var(--red)">${p.rechazos}</td>
      <td class="code" style="color:var(--text2)">${fmtPct(p.rechazos/p.producido*100)}</td>
    </tr>`;
  }).join('');

  miniChart('chart-prod-full',
    [DB.produccion.map(p=>p.producido), DB.produccion.map(p=>p.meta)],
    ['var(--blue)','var(--text3)'],
    DB.produccion.map(p=>p.mes)
  );
}

/* ── ALMACÉN ───────────────────────────────────────────────── */

function renderAlmacen() {
  const totalCajas    = DB.almacen.reduce((s, a) => s + a.cajas, 0);
  const totalDespachos= DB.almacen.reduce((s, a) => s + a.despachos, 0);
  const ultimoStock   = DB.almacen[DB.almacen.length - 1].stock;
  const tasaDespacho  = Math.round(totalDespachos / totalCajas * 100);

  document.getElementById('a-stat-cajas').textContent    = fmtNum(totalCajas);
  document.getElementById('a-stat-despachos').textContent= fmtNum(totalDespachos);
  document.getElementById('a-stat-stock').textContent    = fmtNum(ultimoStock);
  document.getElementById('a-stat-tasa').textContent     = fmtPct(tasaDespacho);

  document.getElementById('tbody-alm').innerHTML = DB.almacen.map(a => `
    <tr>
      <td style="font-weight:600;color:var(--text)">${a.mes}</td>
      <td class="code" style="color:var(--blue)">${fmtNum(a.cajas)}</td>
      <td class="code" style="color:var(--green)">${fmtNum(a.despachos)}</td>
      <td class="code" style="color:var(--amber)">${fmtNum(a.stock)}</td>
      <td class="code" style="color:var(--text2)">${fmtPct(a.despachos/a.cajas*100)}</td>
    </tr>`).join('');

  miniChart('chart-alm-full',
    [DB.almacen.map(a=>a.cajas), DB.almacen.map(a=>a.despachos)],
    ['var(--blue)','var(--green)'],
    DB.almacen.map(a=>a.mes)
  );
}

/* ── FINANCIERO ────────────────────────────────────────────── */

function renderFinanciero() {
  const totalIng  = DB.financiero.reduce((s, f) => s + f.ingresos, 0);
  const totalEgr  = DB.financiero.reduce((s, f) => s + f.egresos, 0);
  const utilidad  = DB.financiero.reduce((s, f) => s + f.utilidad, 0);
  const margen    = Math.round(utilidad / totalIng * 100 * 10) / 10;

  document.getElementById('f-stat-ingresos').textContent = fmt(totalIng);
  document.getElementById('f-stat-egresos').textContent  = fmt(totalEgr);
  document.getElementById('f-stat-utilidad').textContent = fmt(utilidad);
  document.getElementById('f-stat-margen').textContent   = fmtPct(margen);

  document.getElementById('tbody-fin').innerHTML = DB.financiero.map(f => {
    const marg = Math.round(f.utilidad / f.ingresos * 100 * 10) / 10;
    return `
    <tr>
      <td style="font-weight:600;color:var(--text)">${f.mes}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(f.ingresos)}</td>
      <td class="code" style="color:var(--red)">${fmt(f.egresos)}</td>
      <td class="code" style="color:${f.utilidad>=0?'var(--green)':'var(--red)'};font-weight:700">${fmt(f.utilidad)}</td>
      <td class="code" style="color:${marg>=20?'var(--green)':marg>=10?'var(--amber)':'var(--red)'}">${fmtPct(marg)}</td>
    </tr>`;
  }).join('');

  miniChart('chart-fin-full',
    [DB.financiero.map(f=>f.ingresos), DB.financiero.map(f=>f.egresos)],
    ['var(--green)','var(--red)'],
    DB.financiero.map(f=>f.mes)
  );
}

/* ── REPORTES GUARDADOS ────────────────────────────────────── */

function renderGuardados() {
  const generados  = DB.reportesGuardados.filter(r => r.estado === 'Generado').length;
  const pendientes = DB.reportesGuardados.filter(r => r.estado === 'Pendiente').length;

  document.getElementById('g-stat-total').textContent    = DB.reportesGuardados.length;
  document.getElementById('g-stat-generados').textContent= generados;
  document.getElementById('g-stat-pendiente').textContent= pendientes;

  document.getElementById('tbody-guardados').innerHTML = DB.reportesGuardados.map((r, i) => `
    <tr>
      <td class="code">${r.id}</td>
      <td style="font-size:12px;color:var(--text)">${r.nombre}</td>
      <td>${tipoBadge(r.tipo)}</td>
      <td class="code">${r.fecha}</td>
      <td style="font-size:12px">${r.generado}</td>
      <td>${badgeStatus(r.estado)}</td>
      <td><span class="badge b-gray">${r.formato}</span></td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openEditRpt(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteRpt(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── CONFIG ────────────────────────────────────────────────── */

function renderConfig() {
  document.getElementById('cfg-periodos-count').textContent = DB.periodos.length;
  document.getElementById('cfg-periodos-list').innerHTML = DB.periodos.map((p, i) => `
    <div class="detail-row">
      <span class="detail-key">${p}</span>
      <div class="action-btn" onclick="removePeriodo(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');
}

function addPeriodo() {
  const v = document.getElementById('cfg-new-periodo').value.trim();
  if (!v || DB.periodos.includes(v)) { showToast('Período inválido o ya existe', 'error'); return; }
  DB.periodos.push(v);
  document.getElementById('cfg-new-periodo').value = '';
  renderConfig();
  showToast('Período agregado ✓', 'success');
}

function removePeriodo(i) {
  DB.periodos.splice(i, 1);
  renderConfig();
  showToast('Período eliminado');
}
