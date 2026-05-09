/* ============================================================
   js/render/pages.js — Todas las vistas
   GEA Services · Sistema de Contabilidad
   ============================================================ */

/* ── DASHBOARD KPIs ────────────────────────────────────────── */

function renderKPIs() {
  const totalVentas   = DB.comprobantes.filter(c => c.estado === 'Emitida').reduce((s, c) => s + c.total, 0);
  const totalCxC      = DB.cuentasPorCobrar.reduce((s, c) => s + c.saldo, 0);
  const totalCxP      = DB.cuentasPorPagar.reduce((s, c) => s + c.saldo, 0);
  const asientosPend  = DB.asientos.filter(a => a.estado === 'Borrador').length;
  const utilidad      = DB.balanceMensual.reduce((s, b) => s + b.ingresos - b.egresos, 0);

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-purple">
      <div class="kpi-label">Ventas del período</div>
      <div class="kpi-value" style="font-size:20px">${fmt(totalVentas)}</div>
      <div class="kpi-sub">Comprobantes emitidos: <span class="kpi-accent">${DB.comprobantes.filter(c=>c.estado==='Emitida').length}</span></div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Utilidad acumulada</div>
      <div class="kpi-value" style="font-size:20px">${fmt(utilidad)}</div>
      <div class="kpi-sub">Ejercicio ${DB.ejercicio}</div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Cuentas por cobrar</div>
      <div class="kpi-value" style="font-size:20px">${fmt(totalCxC)}</div>
      <div class="kpi-sub">Vencidas: <span style="color:var(--red)">${DB.cuentasPorCobrar.filter(c=>c.estado==='Vencido').length}</span></div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Cuentas por pagar</div>
      <div class="kpi-value" style="font-size:20px">${fmt(totalCxP)}</div>
      <div class="kpi-sub">Asientos borrador: <span style="color:var(--amber)">${asientosPend}</span></div>
    </div>`;
}

function renderDashAsientos() {
  document.getElementById('dash-ast-table').innerHTML = DB.asientos.slice(0, 5).map(a => `
    <tr>
      <td class="code">${a.id}</td>
      <td class="code">${a.fecha}</td>
      <td style="font-size:11px;color:var(--text2);max-width:200px">${a.glosa}</td>
      <td>${badgeStatus(a.tipo)}</td>
      <td class="code" style="color:var(--green)">${fmt(getTotalAsiento(a))}</td>
      <td>${badgeStatus(a.estado)}</td>
      <td><div class="action-btn" onclick="showAsientoDetail('${a.id}')">👁</div></td>
    </tr>`).join('');
}

function renderDashResumen() {
  const totalActivo    = DB.planCuentas.filter(c=>c.tipo==='Activo').reduce((s,c)=>s+c.saldo,0);
  const totalPasivo    = DB.planCuentas.filter(c=>c.tipo==='Pasivo').reduce((s,c)=>s+c.saldo,0);
  const totalPatrim    = DB.planCuentas.filter(c=>c.tipo==='Patrimonio').reduce((s,c)=>s+c.saldo,0);

  document.getElementById('dash-balance-resumen').innerHTML = `
    <div class="detail-row"><span class="detail-key">Total Activos</span><span class="detail-val code" style="color:var(--blue)">${fmt(totalActivo)}</span></div>
    <div class="detail-row"><span class="detail-key">Total Pasivos</span><span class="detail-val code" style="color:var(--amber)">${fmt(totalPasivo)}</span></div>
    <div class="detail-row"><span class="detail-key">Patrimonio</span><span class="detail-val code" style="color:var(--purple)">${fmt(totalPatrim)}</span></div>
    <div class="detail-row" style="border-top:1px solid var(--border2);margin-top:8px;padding-top:8px">
      <span class="detail-key" style="font-weight:600;color:var(--text)">Activos = Pas + Pat</span>
      <span class="detail-val code" style="color:${Math.abs(totalActivo-(totalPasivo+totalPatrim))<1?'var(--green)':'var(--red)'}">${Math.abs(totalActivo-(totalPasivo+totalPatrim))<1?'✓ Cuadrado':'⚠ Revisar'}</span>
    </div>`;
}

/* ── LIBRO DIARIO ──────────────────────────────────────────── */

function renderAsientos() {
  const total        = DB.asientos.length;
  const contabilizados = DB.asientos.filter(a => a.estado === 'Contabilizado').length;
  const borradores   = DB.asientos.filter(a => a.estado === 'Borrador').length;
  const montoTotal   = DB.asientos.filter(a=>a.estado==='Contabilizado').reduce((s,a)=>s+getTotalAsiento(a),0);

  document.getElementById('ast-stat-total').textContent        = total;
  document.getElementById('ast-stat-contabilizados').textContent = contabilizados;
  document.getElementById('ast-stat-borradores').textContent   = borradores;
  document.getElementById('ast-stat-monto').textContent        = fmt(montoTotal);

  document.getElementById('tbody-asientos').innerHTML = DB.asientos.map((a, i) => `
    <tr>
      <td class="code">${a.id}</td>
      <td class="code">${a.fecha}</td>
      <td style="font-size:11px;color:var(--text2);max-width:220px">${a.glosa}</td>
      <td>${badgeStatus(a.tipo)}</td>
      <td class="code">${a.partidas.length}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(getTotalAsiento(a))}</td>
      <td>${badgeStatus(a.estado)}</td>
      <td style="font-size:12px">${a.usuario}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showAsientoDetail('${a.id}')" title="Ver detalle">👁</div>
          <div class="action-btn" onclick="openNewAsiento(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteAsiento(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── PLAN DE CUENTAS ───────────────────────────────────────── */

function renderPlan() {
  const activos    = DB.planCuentas.filter(c=>c.tipo==='Activo').length;
  const pasivos    = DB.planCuentas.filter(c=>c.tipo==='Pasivo').length;
  const ingresos   = DB.planCuentas.filter(c=>c.tipo==='Ingreso').length;
  const egresos    = DB.planCuentas.filter(c=>c.tipo==='Egreso').length;

  document.getElementById('plan-stat-total').textContent   = DB.planCuentas.length;
  document.getElementById('plan-stat-activos').textContent = activos;
  document.getElementById('plan-stat-pasivos').textContent = pasivos;
  document.getElementById('plan-stat-ing').textContent     = ingresos;
  document.getElementById('plan-stat-egr').textContent     = egresos;

  document.getElementById('tbody-plan').innerHTML = DB.planCuentas.map((c, i) => `
    <tr>
      <td class="code">${c.codigo}</td>
      <td style="font-size:12px;color:var(--text)">${c.nombre}</td>
      <td>${tipoBadge(c.tipo)}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(c.saldo)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCuenta(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCuenta(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── COMPROBANTES ──────────────────────────────────────────── */

function renderComprobantes() {
  const emitidas   = DB.comprobantes.filter(c=>c.estado==='Emitida').length;
  const totalIGV   = DB.comprobantes.filter(c=>c.estado==='Emitida').reduce((s,c)=>s+c.igv,0);
  const totalGrav  = DB.comprobantes.filter(c=>c.estado==='Emitida').reduce((s,c)=>s+c.gravado,0);
  const totalVtas  = DB.comprobantes.filter(c=>c.estado==='Emitida').reduce((s,c)=>s+c.total,0);

  document.getElementById('cmp-stat-total').textContent   = DB.comprobantes.length;
  document.getElementById('cmp-stat-emitidas').textContent= emitidas;
  document.getElementById('cmp-stat-gravado').textContent = fmt(totalGrav);
  document.getElementById('cmp-stat-igv').textContent     = fmt(totalIGV);
  document.getElementById('cmp-stat-total2').textContent  = fmt(totalVtas);

  document.getElementById('tbody-comprobantes').innerHTML = DB.comprobantes.map((c, i) => `
    <tr>
      <td class="code">${c.id}</td>
      <td><span class="badge b-gray">${c.tipo}</span></td>
      <td class="code">${c.fecha}</td>
      <td style="font-size:12px;color:var(--text)">${c.cliente}</td>
      <td class="code" style="font-size:10px">${c.ruc}</td>
      <td class="code" style="color:var(--text2)">${fmt(c.gravado)}</td>
      <td class="code" style="color:var(--amber)">${fmt(c.igv)}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(c.total)}</td>
      <td>${badgeStatus(c.estado)}</td>
      <td class="code" style="font-size:10px">${c.asiento || '—'}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCmp(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCmp(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── CXC ───────────────────────────────────────────────────── */

function renderCxc() {
  const pendiente = DB.cuentasPorCobrar.filter(c=>c.estado==='Pendiente').length;
  const vencidos  = DB.cuentasPorCobrar.filter(c=>c.estado==='Vencido').length;
  const totalSaldo= DB.cuentasPorCobrar.reduce((s,c)=>s+c.saldo,0);
  const totalCob  = DB.cuentasPorCobrar.reduce((s,c)=>s+c.pagado,0);

  document.getElementById('cxc-stat-total').textContent    = DB.cuentasPorCobrar.length;
  document.getElementById('cxc-stat-pend').textContent     = pendiente;
  document.getElementById('cxc-stat-venc').textContent     = vencidos;
  document.getElementById('cxc-stat-saldo').textContent    = fmt(totalSaldo);
  document.getElementById('cxc-stat-cobrado').textContent  = fmt(totalCob);

  document.getElementById('tbody-cxc').innerHTML = DB.cuentasPorCobrar.map((c, i) => `
    <tr>
      <td class="code">${c.id}</td>
      <td style="font-size:12px;color:var(--text)">${c.cliente}</td>
      <td class="code">${c.comprobante}</td>
      <td class="code">${c.emision}</td>
      <td class="code" style="${c.estado==='Vencido'?'color:var(--red)':''}">${c.vencimiento}</td>
      <td class="code">${fmt(c.monto)}</td>
      <td class="code" style="color:var(--green)">${fmt(c.pagado)}</td>
      <td class="code" style="color:var(--amber);font-weight:600">${fmt(c.saldo)}</td>
      <td>${badgeStatus(c.estado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCxc(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCxc(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── CXP ───────────────────────────────────────────────────── */

function renderCxp() {
  const pendiente = DB.cuentasPorPagar.filter(c=>c.estado==='Pendiente').length;
  const vencidos  = DB.cuentasPorPagar.filter(c=>c.estado==='Vencido').length;
  const totalSaldo= DB.cuentasPorPagar.reduce((s,c)=>s+c.saldo,0);
  const totalPag  = DB.cuentasPorPagar.reduce((s,c)=>s+c.pagado,0);

  document.getElementById('cxp-stat-total').textContent   = DB.cuentasPorPagar.length;
  document.getElementById('cxp-stat-pend').textContent    = pendiente;
  document.getElementById('cxp-stat-venc').textContent    = vencidos;
  document.getElementById('cxp-stat-saldo').textContent   = fmt(totalSaldo);
  document.getElementById('cxp-stat-pagado').textContent  = fmt(totalPag);

  document.getElementById('tbody-cxp').innerHTML = DB.cuentasPorPagar.map((c, i) => `
    <tr>
      <td class="code">${c.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:160px">${c.proveedor}</td>
      <td class="code">${c.comprobante}</td>
      <td class="code">${c.emision}</td>
      <td class="code" style="${c.estado==='Vencido'?'color:var(--red)':''}">${c.vencimiento}</td>
      <td class="code">${fmt(c.monto)}</td>
      <td class="code" style="color:var(--green)">${fmt(c.pagado)}</td>
      <td class="code" style="color:var(--amber);font-weight:600">${fmt(c.saldo)}</td>
      <td>${badgeStatus(c.estado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCxp(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCxp(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── REPORTES ──────────────────────────────────────────────── */

function renderReportes() {
  const activo    = DB.planCuentas.filter(c=>c.tipo==='Activo').reduce((s,c)=>s+c.saldo,0);
  const pasivo    = DB.planCuentas.filter(c=>c.tipo==='Pasivo').reduce((s,c)=>s+c.saldo,0);
  const patrimonio= DB.planCuentas.filter(c=>c.tipo==='Patrimonio').reduce((s,c)=>s+c.saldo,0);
  const ingresos  = DB.planCuentas.filter(c=>c.tipo==='Ingreso').reduce((s,c)=>s+c.saldo,0);
  const egresos   = DB.planCuentas.filter(c=>c.tipo==='Egreso').reduce((s,c)=>s+c.saldo,0);
  const utilidad  = ingresos - egresos;

  /* Balance General */
  document.getElementById('rep-balance').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div>
        <div style="font-size:11px;font-weight:600;color:var(--blue);margin-bottom:10px;text-transform:uppercase;letter-spacing:.5px">ACTIVOS</div>
        ${DB.planCuentas.filter(c=>c.tipo==='Activo').map(c=>`
          <div class="detail-row">
            <span class="detail-key" style="font-size:11px">${c.codigo} — ${c.nombre}</span>
            <span class="detail-val code" style="font-size:11px">${fmt(c.saldo)}</span>
          </div>`).join('')}
        <div class="detail-row" style="border-top:1px solid var(--border2);margin-top:8px">
          <span class="detail-key" style="font-weight:700;color:var(--blue)">TOTAL ACTIVO</span>
          <span class="detail-val code" style="font-weight:700;color:var(--blue)">${fmt(activo)}</span>
        </div>
      </div>
      <div>
        <div style="font-size:11px;font-weight:600;color:var(--amber);margin-bottom:10px;text-transform:uppercase;letter-spacing:.5px">PASIVOS Y PATRIMONIO</div>
        ${DB.planCuentas.filter(c=>c.tipo==='Pasivo'||c.tipo==='Patrimonio').map(c=>`
          <div class="detail-row">
            <span class="detail-key" style="font-size:11px">${c.codigo} — ${c.nombre}</span>
            <span class="detail-val code" style="font-size:11px">${fmt(c.saldo)}</span>
          </div>`).join('')}
        <div class="detail-row" style="border-top:1px solid var(--border2);margin-top:8px">
          <span class="detail-key" style="font-weight:700;color:var(--amber)">TOTAL PAS+PAT</span>
          <span class="detail-val code" style="font-weight:700;color:var(--amber)">${fmt(pasivo+patrimonio)}</span>
        </div>
      </div>
    </div>`;

  /* Estado de Resultados */
  document.getElementById('rep-resultados').innerHTML = `
    <div class="detail-row">
      <span class="detail-key" style="font-size:11px;font-weight:600;color:var(--green)">INGRESOS</span>
      <span class="detail-val code" style="color:var(--green);font-weight:700">${fmt(ingresos)}</span>
    </div>
    ${DB.planCuentas.filter(c=>c.tipo==='Ingreso').map(c=>`
      <div class="detail-row">
        <span class="detail-key" style="font-size:11px;padding-left:12px">${c.codigo} — ${c.nombre}</span>
        <span class="detail-val code" style="font-size:11px">${fmt(c.saldo)}</span>
      </div>`).join('')}
    <div class="detail-row" style="margin-top:8px">
      <span class="detail-key" style="font-size:11px;font-weight:600;color:var(--red)">EGRESOS</span>
      <span class="detail-val code" style="color:var(--red);font-weight:700">${fmt(egresos)}</span>
    </div>
    ${DB.planCuentas.filter(c=>c.tipo==='Egreso').map(c=>`
      <div class="detail-row">
        <span class="detail-key" style="font-size:11px;padding-left:12px">${c.codigo} — ${c.nombre}</span>
        <span class="detail-val code" style="font-size:11px">${fmt(c.saldo)}</span>
      </div>`).join('')}
    <div class="detail-row" style="border-top:2px solid var(--border2);margin-top:12px;padding-top:8px">
      <span class="detail-key" style="font-weight:700;font-size:13px;color:${utilidad>=0?'var(--green)':'var(--red)'}">UTILIDAD / PÉRDIDA</span>
      <span class="detail-val code" style="font-weight:700;font-size:14px;color:${utilidad>=0?'var(--green)':'var(--red)'}">${fmt(utilidad)}</span>
    </div>`;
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
