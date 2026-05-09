/* ============================================================
   js/render/dashboard.js
   GEA Services · Sistema de Producción
   ============================================================ */

function renderKPIs() {
  const completadas  = DB.ordenes.filter(o => o.estado === 'Completada').length;
  const enProceso    = DB.ordenes.filter(o => o.estado === 'En proceso').length;
  const pausadas     = DB.ordenes.filter(o => o.estado === 'Pausada').length;
  const maqOperativa = DB.maquinas.filter(m => m.estado === 'Operativa').length;
  const totalProducido = DB.ordenes.reduce((a, o) => a + o.producido, 0);
  const totalMeta      = DB.ordenes.reduce((a, o) => a + o.cantidad, 0);
  const eficiencia = totalMeta ? Math.round((totalProducido / totalMeta) * 100) : 0;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Total producido</div>
      <div class="kpi-value">${totalProducido.toLocaleString()}</div>
      <div class="kpi-sub">Eficiencia: <span class="kpi-accent">${eficiencia}%</span></div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Órdenes completadas</div>
      <div class="kpi-value">${completadas}</div>
      <div class="kpi-sub">En proceso: <span style="color:var(--amber)">${enProceso}</span></div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Máquinas operativas</div>
      <div class="kpi-value">${maqOperativa} / ${DB.maquinas.length}</div>
      <div class="kpi-sub">Con alertas: <span style="color:var(--red)">${DB.maquinas.length - maqOperativa}</span></div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Órdenes pausadas</div>
      <div class="kpi-value">${pausadas}</div>
      <div class="kpi-sub">Pendientes: <span style="color:var(--purple)">${DB.ordenes.filter(o=>o.estado==='Pendiente').length}</span></div>
    </div>`;
}

function renderDashOrdenes() {
  document.getElementById('dash-ordenes-table').innerHTML = DB.ordenes.slice(0, 5).map(o => {
    const pct = o.cantidad ? Math.round((o.producido / o.cantidad) * 100) : 0;
    return `
    <tr>
      <td class="code">${o.id}</td>
      <td>${o.producto}</td>
      <td><span class="zone-chip ${LINEA_CLASS[o.linea] || 'z1'}">${o.linea}</span></td>
      <td style="min-width:120px">${progresoBarra(o.producido, o.cantidad)}</td>
      <td>${badgeStatus(o.estado)}</td>
      <td>${prioridadBadge(o.prioridad)}</td>
      <td><div class="action-btn" onclick="showOrdenDetail('${o.id}')">👁</div></td>
    </tr>`;
  }).join('');
}

function renderDashMaquinas() {
  document.getElementById('dash-maquinas-cards').innerHTML = DB.maquinas.slice(0, 4).map(m => `
    <div class="card" style="padding:16px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <span style="font-size:12px;font-weight:600;color:var(--text)">${m.nombre}</span>
        ${badgeStatus(m.estado)}
      </div>
      <div class="detail-row" style="padding:6px 0"><span class="detail-key">Línea</span><span class="detail-val"><span class="zone-chip ${LINEA_CLASS[m.linea]||'z1'}">${m.linea}</span></span></div>
      <div class="detail-row" style="padding:6px 0"><span class="detail-key">Turno</span><span class="detail-val" style="font-size:11px">${m.turno}</span></div>
      <div class="detail-row" style="padding:6px 0;border-bottom:none"><span class="detail-key">Operario</span><span class="detail-val" style="font-size:11px">${m.op}</span></div>
    </div>`).join('');
}

function renderDashCalidad() {
  const aprobados  = DB.calidad.reduce((a, c) => a + c.aprobados, 0);
  const rechazados = DB.calidad.reduce((a, c) => a + c.rechazados, 0);
  const total = aprobados + rechazados;
  const tasa = total ? Math.round((aprobados / total) * 100) : 0;

  document.getElementById('dash-calidad-resumen').innerHTML = `
    <div style="display:flex;gap:16px;margin-bottom:12px">
      <div class="stat-mini"><div class="stat-num" style="color:var(--green)">${aprobados.toLocaleString()}</div><div class="stat-lbl">Aprobados</div></div>
      <div class="stat-mini"><div class="stat-num" style="color:var(--red)">${rechazados.toLocaleString()}</div><div class="stat-lbl">Rechazados</div></div>
      <div class="stat-mini"><div class="stat-num" style="color:var(--blue)">${tasa}%</div><div class="stat-lbl">Tasa calidad</div></div>
    </div>
    ${DB.calidad.slice(0, 3).map(c => `
      <div class="detail-row">
        <span class="detail-key">${c.id} — ${c.producto}</span>
        <span class="detail-val">${badgeStatus(c.resultado)}</span>
      </div>`).join('')}`;
}
