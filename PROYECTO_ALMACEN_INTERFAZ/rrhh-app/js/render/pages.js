/* ============================================================
   render/pages.js — RRHH
   Vistas interactivas: Asistencia con botones, Organigrama con
   nodos clickables, empleados como cards
   ============================================================ */

/* ── DASHBOARD ─────────────────────────────────────────────── */
function renderKPIs() {
  const activos = DB.empleados.filter(e => e.estado === 'Activo').length;
  const masaNom = DB.empleados.filter(e => e.estado === 'Activo').reduce((s, e) => s + e.salario, 0);
  const persPend = DB.vacaciones.filter(v => v.estado === 'Pendiente').length;
  const capOblig = DB.capacitaciones.filter(c => c.tipo === 'Obligatoria' && c.estado === 'Completada').length;
  const capObligTotal = DB.capacitaciones.filter(c => c.tipo === 'Obligatoria').length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card" style="border-left:3px solid #6366f1">
      <div class="kpi-label">Empleados activos</div>
      <div class="kpi-value">${activos} <span style="font-size:13px;color:var(--text3);font-weight:400">/ ${DB.empleados.length}</span></div>
      <div class="kpi-sub">Inactivos: <span style="color:var(--red)">${DB.empleados.length - activos}</span></div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Masa salarial mensual</div>
      <div class="kpi-value" style="font-size:18px">${fmt(masaNom)}</div>
      <div class="kpi-sub">Empleados activos</div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Permisos pendientes</div>
      <div class="kpi-value">${persPend}</div>
      <div class="kpi-sub">Contratos vencidos: <span style="color:var(--red)">${DB.contratos.filter(c => c.estado === 'Vencido').length}</span></div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Capacitaciones obligatorias</div>
      <div class="kpi-value">${capOblig} <span style="font-size:13px;color:var(--text3);font-weight:400">/ ${capObligTotal}</span></div>
      <div class="kpi-sub">Completadas / Total</div>
    </div>`;
}

function renderDashEmpleados() {
  document.getElementById('dash-emp-list').innerHTML = DB.empleados.slice(0, 6).map(e => `
    <div class="emp-mini-card" onclick="showEmpDetail('${e.id}')">
      ${avatar(e.nombre, 36)}
      <div style="flex:1;min-width:0">
        <div style="font-size:12px;color:var(--text);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.nombre}</div>
        <div style="font-size:10px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.cargo}</div>
      </div>
      ${turnoChip(e.turno)}
    </div>`).join('');
}

function renderDashZonas() {
  document.getElementById('dash-zonas').innerHTML = DB.zonas.map(z => {
    const cnt = DB.empleados.filter(e => e.zona === z && e.estado === 'Activo').length;
    const turnos = { M:0, T:0, N:0 };
    DB.empleados.filter(e => e.zona === z && e.estado === 'Activo').forEach(e => {
      if      (e.turno.includes('Mañana')) turnos.M++;
      else if (e.turno.includes('Tarde'))  turnos.T++;
      else                                 turnos.N++;
    });
    const max = Math.max(...DB.zonas.map(zz => DB.empleados.filter(ee => ee.zona === zz && ee.estado === 'Activo').length)) || 1;
    const pct = Math.round(cnt / max * 100);
    return `
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <div>
            <div style="font-size:12px;color:var(--text);font-weight:500">${z}</div>
            <div style="font-size:10px;color:var(--text3);margin-top:1px">M:${turnos.M} · T:${turnos.T} · N:${turnos.N}</div>
          </div>
          <span style="font-size:18px;font-weight:700;color:#6366f1">${cnt}</span>
        </div>
        <div style="height:4px;background:var(--bg4);border-radius:2px;overflow:hidden">
          <div style="height:100%;width:${pct}%;background:#6366f1;transition:width .4s"></div>
        </div>
      </div>`;
  }).join('');
}

/* ============================================================
   EMPLEADOS — Vista cards + tabla
   ============================================================ */
function renderEmpleados() {
  const searchVal = (document.getElementById('page-empleados')?.querySelector('.search-input')?.value || '').toLowerCase();
  const cargoFilter = document.getElementById('emp-cargo-filter')?.value || '';

  let empleados = DB.empleados.filter(e => {
    const matchesSearch = !searchVal || 
      e.nombre.toLowerCase().includes(searchVal) || 
      e.cargo.toLowerCase().includes(searchVal) || 
      e.zona.toLowerCase().includes(searchVal) ||
      e.depto.toLowerCase().includes(searchVal);
    const matchesCargo = !cargoFilter || e.cargo === cargoFilter;
    return matchesSearch && matchesCargo;
  });

  const activos = empleados.filter(e => e.estado === 'Activo').length;
  document.getElementById('emp-stat-total').textContent   = empleados.length;
  document.getElementById('emp-stat-activos').textContent = activos;
  document.getElementById('emp-stat-indef').textContent   = empleados.filter(e => e.contrato === 'Indefinido').length;
  document.getElementById('emp-stat-temp').textContent    = empleados.filter(e => e.contrato === 'Tiempo determinado').length;

  /* CARDS GRID */
  document.getElementById('emp-cards').innerHTML = empleados.map((e, i) => {
    const originalIndex = DB.empleados.indexOf(e);
    return `
    <div class="emp-card" onclick="showEmpDetail('${e.id}')">
      <div class="emp-card-header">
        ${avatar(e.nombre, 44)}
        <div style="flex:1;min-width:0">
          <div class="emp-card-name">${e.nombre}</div>
          <div class="emp-card-cargo">${e.cargo}</div>
        </div>
        ${e.estado === 'Activo' ? '<div class="status-dot-pulse"></div>' : '<div class="status-dot-off"></div>'}
      </div>
      <div class="emp-card-info">
        <div class="emp-info-row"><span class="emp-info-key">📍 Zona</span><span class="emp-info-val">${e.zona.split('—')[1]?.trim() || e.zona}</span></div>
        <div class="emp-info-row"><span class="emp-info-key">⏰ Turno</span>${turnoChip(e.turno)}</div>
        <div class="emp-info-row"><span class="emp-info-key">📄 Contrato</span>${badgeStatus(e.contrato)}</div>
        ${e.contrato === 'Tiempo determinado' && e.contratoFin ? `<div class="emp-info-row"><span class="emp-info-key">⏳ Vence</span><span class="emp-info-val code" style="color:var(--amber)">${e.contratoFin}</span></div>` : ''}
        <div class="emp-info-row"><span class="emp-info-key">💶 Salario</span><span class="emp-info-val code" style="color:var(--green);font-weight:600">${fmt(e.salario)}</span></div>
      </div>
      <div class="emp-card-actions" onclick="event.stopPropagation()">
        <button class="action-btn-card" onclick="showEmpDetail('${e.id}')" title="Ver ficha">👁 Ficha</button>
        <button class="action-btn-card" onclick="openNewEmp(${originalIndex})" title="Editar">✏️ Editar</button>
        <button class="action-btn-card" onclick="deleteEmp(${originalIndex})" title="Eliminar" style="color:var(--red)">🗑</button>
      </div>
    </div>`;
  }).join('');

  /* TABLA */
  document.getElementById('tbody-emp').innerHTML = empleados.map((e, i) => {
    const originalIndex = DB.empleados.indexOf(e);
    return `
    <tr onclick="showEmpDetail('${e.id}')" style="cursor:pointer">
      <td class="code">${e.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${avatar(e.nombre, 28)}<span style="font-size:12px;color:var(--text);font-weight:500">${e.nombre}</span></div></td>
      <td style="font-size:11px;color:var(--text2)">${e.cargo}</td>
      <td style="font-size:11px;color:var(--text2)">${e.depto}</td>
      <td style="font-size:11px">${e.zona.split('—')[1]?.trim() || e.zona}</td>
      <td>${turnoChip(e.turno)}</td>
      <td>${badgeStatus(e.contrato)}</td>
      <td>${badgeStatus(e.estado)}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(e.salario)}</td>
      <td onclick="event.stopPropagation()">
        <div class="action-row">
          <div class="action-btn" onclick="openNewEmp(${originalIndex})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteEmp(${originalIndex})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function toggleEmpView(view) {
  document.querySelectorAll('#page-empleados .view-toggle button').forEach(b => b.classList.remove('active'));
  document.querySelector(`#page-empleados .view-toggle button[data-view="${view}"]`).classList.add('active');
  document.getElementById('emp-cards-wrap').style.display = view === 'cards' ? '' : 'none';
  document.getElementById('emp-table-wrap').style.display = view === 'table' ? '' : 'none';
}

function filterEmpleados() {
  renderEmpleados();
}

/* ============================================================
   CONTRATOS
   ============================================================ */
function renderContratos() {
  document.getElementById('con-stat-total').textContent    = DB.contratos.length;
  document.getElementById('con-stat-vigentes').textContent = DB.contratos.filter(c => c.estado === 'Vigente').length;
  document.getElementById('con-stat-vencidos').textContent = DB.contratos.filter(c => c.estado === 'Vencido').length;
  document.getElementById('con-stat-indef').textContent    = DB.contratos.filter(c => c.tipo === 'Indefinido').length;

  document.getElementById('tbody-con').innerHTML = DB.contratos.map((c, i) => {
    const emp = getEmpleado(c.empleado);
    const proxVencer = c.fin && c.estado === 'Vigente' && (new Date(c.fin.split('/').reverse().join('-')) - new Date()) / 86400000 < 30;
    return `
    <tr>
      <td class="code">${c.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${emp ? avatar(emp.nombre, 28) : ''}<span style="font-size:12px;color:var(--text)">${getNombre(c.empleado)}</span></div></td>
      <td>${badgeStatus(c.tipo)}</td>
      <td class="code">${c.inicio}</td>
      <td class="code" style="${proxVencer ? 'color:var(--amber);font-weight:600' : c.estado === 'Vencido' ? 'color:var(--red)' : ''}">${c.fin || '— Indefinido —'}${proxVencer ? ' ⚠️' : ''}</td>
      <td class="code" style="color:var(--green)">${fmt(c.salario)}</td>
      <td style="font-size:11px;color:var(--text2)">${c.jornada}</td>
      <td>${badgeStatus(c.estado)}</td>
      <td class="code">${c.renovaciones}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCon(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCon(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ============================================================
   NÓMINA
   ============================================================ */
function renderNomina() {
  const totalNeto = DB.nomina.filter(n => n.estado === 'Pagada').reduce((s, n) => s + n.neto, 0);
  const totalPend = DB.nomina.filter(n => n.estado === 'Pendiente').reduce((s, n) => s + n.neto, 0);
  document.getElementById('nom-stat-total').textContent    = DB.nomina.length;
  document.getElementById('nom-stat-pagadas').textContent  = DB.nomina.filter(n => n.estado === 'Pagada').length;
  document.getElementById('nom-stat-pendiente').textContent= DB.nomina.filter(n => n.estado === 'Pendiente').length;
  document.getElementById('nom-stat-monto').textContent    = fmt(totalNeto + totalPend);

  document.getElementById('tbody-nom').innerHTML = DB.nomina.map((n, i) => {
    const emp = getEmpleado(n.empleado);
    return `
    <tr>
      <td class="code">${n.id}</td>
      <td style="font-size:11px;color:var(--text2)">${n.periodo}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${emp ? avatar(emp.nombre, 28) : ''}<span style="font-size:12px;color:var(--text)">${getNombre(n.empleado)}</span></div></td>
      <td class="code">${fmt(n.salarioBase)}</td>
      <td class="code">${n.hExtras}</td>
      <td class="code" style="color:var(--purple)">${fmt(n.plusNoche)}</td>
      <td class="code" style="color:var(--red)">${fmt(n.descuentos)}</td>
      <td class="code" style="color:var(--green);font-weight:700">${fmt(n.neto)}</td>
      <td>${badgeStatus(n.estado)}</td>
      <td class="code">${n.fechaPago || '—'}</td>
      <td>
        <div class="action-row">
          ${n.estado === 'Pendiente' ? `<div class="action-btn" onclick="DB.nomina[${i}].estado='Pagada';DB.nomina[${i}].fechaPago=todayLocal();renderAll();showToast('Nómina marcada como pagada ✓','success');" title="Marcar como pagada" style="color:var(--green)">✓</div>` : ''}
          <div class="action-btn" onclick="openNewNom(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteNom(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ============================================================
   ASISTENCIA INTERACTIVA — botones rápidos por empleado
   ============================================================ */
function renderAsistencia() {
  renderAsistenciaInteractiva();
  renderAsistenciaTabla();
}

function renderAsistenciaInteractiva() {
  const hoy = todayLocal();
  const empleadosActivos = DB.empleados.filter(e => e.estado === 'Activo');

  /* Stats */
  let presentes = 0, tardanzas = 0, ausentes = 0, justificados = 0, sinMarcar = 0;
  empleadosActivos.forEach(e => {
    const asi = DB.asistencia.find(a => a.empleado === e.id && a.fecha === hoy);
    if      (!asi || asi.estado === 'Sin marcar') sinMarcar++;
    else if (asi.estado === 'Presente')           presentes++;
    else if (asi.estado === 'Tardanza')           tardanzas++;
    else if (asi.estado === 'Ausente')            ausentes++;
    else if (asi.estado === 'Justificado')        justificados++;
  });

  document.getElementById('asi-stat-presentes').textContent    = presentes;
  document.getElementById('asi-stat-tardanzas').textContent    = tardanzas;
  document.getElementById('asi-stat-ausentes').textContent     = ausentes;
  document.getElementById('asi-stat-sinmarcar').textContent    = sinMarcar;
  document.getElementById('asi-stat-fecha').textContent        = hoy;

  /* Filtro por turno */
  const filtroTurno = document.getElementById('asi-turno-filter')?.value || 'todos';

  const empFiltrados = empleadosActivos.filter(e => {
    if (filtroTurno === 'todos') return true;
    if (filtroTurno === 'M') return e.turno.includes('Mañana');
    if (filtroTurno === 'T') return e.turno.includes('Tarde');
    if (filtroTurno === 'N') return e.turno.includes('Noche');
    return true;
  });

  /* Agrupar por turno */
  const grupos = {
    'Mañana (06:00–14:00)': empFiltrados.filter(e => e.turno.includes('Mañana')),
    'Tarde (14:00–22:00)':  empFiltrados.filter(e => e.turno.includes('Tarde')),
    'Noche (22:00–06:00)':  empFiltrados.filter(e => e.turno.includes('Noche')),
  };

  document.getElementById('asi-grid').innerHTML = Object.entries(grupos).filter(([_, emps]) => emps.length > 0).map(([turno, emps]) => `
    <div class="turno-section">
      <div class="turno-header">
        ${turnoChip(turno)}
        <span style="font-size:11px;color:var(--text3)">${emps.length} empleado${emps.length !== 1 ? 's' : ''}</span>
      </div>
      <div class="asi-cards-grid">
        ${emps.map(e => {
          const asi = DB.asistencia.find(a => a.empleado === e.id && a.fecha === hoy);
          const estado = asi?.estado || 'Sin marcar';
          const stateColors = {
            'Presente':    '#2ecc8a',
            'Tardanza':    '#f5a623',
            'Ausente':     '#e84040',
            'Justificado': '#4a9eff',
            'Sin marcar':  '#5a6479',
          };
          const color = stateColors[estado];
          return `
          <div class="asi-emp-card" style="border-left:3px solid ${color}">
            <div class="asi-emp-header">
              ${avatar(e.nombre, 36)}
              <div style="flex:1;min-width:0">
                <div style="font-size:12px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.nombre}</div>
                <div style="font-size:10px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.cargo} · ${e.zona.split('—')[1]?.trim()}</div>
              </div>
            </div>

            ${asi && asi.entrada ? `
              <div class="asi-tiempos">
                <span>🟢 In: <span class="code">${asi.entrada}</span></span>
                ${asi.salida ? `<span>🔴 Out: <span class="code">${asi.salida}</span></span>` : ''}
                ${asi.horas ? `<span style="margin-left:auto;color:var(--blue);font-weight:600">${asi.horas}h</span>` : ''}
              </div>` : ''}

            <div class="asi-estado-actual">
              ${badgeStatus(estado)}
              ${asi?.obs ? `<span style="font-size:10px;color:var(--text3);font-style:italic" title="${asi.obs}">📝 ${asi.obs.substring(0, 25)}${asi.obs.length > 25 ? '…' : ''}</span>` : ''}
            </div>

            <div class="asi-buttons">
              <button class="asi-btn asi-btn-presente ${estado === 'Presente' ? 'active' : ''}" onclick="marcarAsistencia('${e.id}', 'Presente')" title="Marcar Presente">✓ Presente</button>
              <button class="asi-btn asi-btn-tardanza ${estado === 'Tardanza' ? 'active' : ''}" onclick="marcarAsistencia('${e.id}', 'Tardanza')" title="Marcar Tardanza">⏱ Tardanza</button>
              <button class="asi-btn asi-btn-ausente ${estado === 'Ausente' ? 'active' : ''}" onclick="marcarAsistencia('${e.id}', 'Ausente')" title="Marcar Ausente">✗ Ausente</button>
              <button class="asi-btn asi-btn-justif ${estado === 'Justificado' ? 'active' : ''}" onclick="marcarAsistencia('${e.id}', 'Justificado')" title="Marcar Justificado">📋 Justif.</button>
            </div>

            <div class="asi-extra-actions">
              ${asi?.entrada && !asi?.salida ? `<button class="asi-btn-secondary" onclick="marcarSalida('${e.id}')">🚪 Marcar salida</button>` : ''}
              <button class="asi-btn-secondary" onclick="abrirAsistenciaObs('${e.id}')">📝 ${asi?.obs ? 'Editar nota' : 'Añadir nota'}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`).join('') || '<div style="padding:40px;text-align:center;color:var(--text3)">Sin empleados en este turno</div>';
}

function renderAsistenciaTabla() {
  const tbody = document.getElementById('tbody-asi');
  if (!tbody) return;
  tbody.innerHTML = DB.asistencia.slice().reverse().map((a, idxRev) => {
    const i = DB.asistencia.length - 1 - idxRev;
    const emp = getEmpleado(a.empleado);
    return `
    <tr>
      <td class="code">${a.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${emp ? avatar(emp.nombre, 24) : ''}<span style="font-size:12px;color:var(--text)">${getNombre(a.empleado)}</span></div></td>
      <td class="code">${a.fecha}</td>
      <td class="code">${a.entrada || '—'}</td>
      <td class="code">${a.salida || '—'}</td>
      <td class="code">${a.horas ? a.horas + 'h' : '—'}</td>
      <td>${badgeStatus(a.estado)}</td>
      <td style="font-size:11px;color:var(--text3)">${a.obs || '—'}</td>
    </tr>`;
  }).join('');
}

/* ============================================================
   VACACIONES
   ============================================================ */
function renderVacaciones() {
  document.getElementById('vac-stat-total').textContent     = DB.vacaciones.length;
  document.getElementById('vac-stat-aprobadas').textContent = DB.vacaciones.filter(v => v.estado === 'Aprobada').length;
  document.getElementById('vac-stat-pendiente').textContent = DB.vacaciones.filter(v => v.estado === 'Pendiente').length;
  document.getElementById('vac-stat-rechazadas').textContent = DB.vacaciones.filter(v => v.estado === 'Rechazada').length;

  document.getElementById('tbody-vac').innerHTML = DB.vacaciones.map((v, i) => {
    const emp = getEmpleado(v.empleado);
    return `
    <tr>
      <td class="code">${v.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${emp ? avatar(emp.nombre, 28) : ''}<span style="font-size:12px;color:var(--text)">${getNombre(v.empleado)}</span></div></td>
      <td><span class="badge b-gray">${v.tipo}</span></td>
      <td class="code">${v.inicio}</td>
      <td class="code">${v.fin}</td>
      <td class="code" style="color:var(--blue);font-weight:600">${v.dias}d</td>
      <td>${badgeStatus(v.estado)}</td>
      <td style="font-size:11px;color:var(--text2)">${v.aprobadoPor || '—'}</td>
      <td>
        <div class="action-row">
          ${v.estado === 'Pendiente' ? `
            <div class="action-btn" onclick="aprobarVac(${i})" title="Aprobar" style="color:var(--green)">✓</div>
            <div class="action-btn" onclick="rechazarVac(${i})" title="Rechazar" style="color:var(--red)">✗</div>
          ` : ''}
          <div class="action-btn" onclick="openNewVac(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteVac(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ============================================================
   EVALUACIONES
   ============================================================ */
function renderEvaluaciones() {
  const media = DB.evaluaciones.length ? (DB.evaluaciones.reduce((s, e) => s + e.total, 0) / DB.evaluaciones.length).toFixed(1) : 0;
  document.getElementById('eva-stat-total').textContent   = DB.evaluaciones.length;
  document.getElementById('eva-stat-media').textContent   = media + ' / 10';
  document.getElementById('eva-stat-excel').textContent   = DB.evaluaciones.filter(e => e.nivel === 'Excelente').length;
  document.getElementById('eva-stat-regular').textContent = DB.evaluaciones.filter(e => e.nivel === 'Regular' || e.nivel === 'Deficiente').length;

  document.getElementById('tbody-eva').innerHTML = DB.evaluaciones.map((e, i) => {
    const emp = getEmpleado(e.empleado);
    return `
    <tr>
      <td class="code">${e.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${emp ? avatar(emp.nombre, 28) : ''}<span style="font-size:12px;color:var(--text)">${getNombre(e.empleado)}</span></div></td>
      <td style="font-size:11px;color:var(--text2)">${e.periodo}</td>
      <td class="code">${e.puntualidad}</td>
      <td class="code">${e.rendimiento}</td>
      <td class="code">${e.trabajo_equipo}</td>
      <td class="code">${e.cumplimiento}</td>
      <td class="code" style="font-size:14px;font-weight:700;color:var(--blue)">${e.total}</td>
      <td>${nivelChip(e.nivel)}</td>
      <td style="font-size:12px">${e.evaluador}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewEva(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteEva(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}

/* ============================================================
   RECLUTAMIENTO
   ============================================================ */
function renderReclutamiento() {
  document.getElementById('pos-stat-total').textContent     = DB.postulantes.length;
  document.getElementById('pos-stat-pendiente').textContent = DB.postulantes.filter(p => p.estado === 'Pendiente').length;
  document.getElementById('pos-stat-entrev').textContent    = DB.postulantes.filter(p => p.estado === 'Entrevistado').length;
  document.getElementById('pos-stat-selec').textContent     = DB.postulantes.filter(p => p.estado === 'Seleccionado').length;

  document.getElementById('tbody-pos').innerHTML = DB.postulantes.map((p, i) => `
    <tr>
      <td class="code">${p.id}</td>
      <td><div style="display:flex;align-items:center;gap:8px">${avatar(p.nombre, 28)}<span style="font-size:12px;color:var(--text);font-weight:500">${p.nombre}</span></div></td>
      <td style="font-size:11px;color:var(--text2)">${p.cargo}</td>
      <td style="font-size:11px">${p.zona.split('—')[1]?.trim() || p.zona}</td>
      <td class="code">${p.fecha}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td class="code" style="color:${p.nota >= 7.5 ? 'var(--green)' : p.nota >= 5 ? 'var(--amber)' : 'var(--red)'}">${p.nota || '—'}</td>
      <td style="font-size:11px;color:var(--teal)">${p.cv || '—'}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewPos(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deletePos(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ============================================================
   CAPACITACIONES
   ============================================================ */
function renderCapacitaciones() {
  document.getElementById('cap-stat-total').textContent = DB.capacitaciones.length;
  document.getElementById('cap-stat-oblig').textContent = DB.capacitaciones.filter(c => c.tipo === 'Obligatoria').length;
  document.getElementById('cap-stat-comp').textContent  = DB.capacitaciones.filter(c => c.estado === 'Completada').length;
  document.getElementById('cap-stat-prog').textContent  = DB.capacitaciones.filter(c => c.estado === 'Programada').length;

  document.getElementById('tbody-cap').innerHTML = DB.capacitaciones.map((c, i) => `
    <tr>
      <td class="code">${c.id}</td>
      <td style="font-size:12px;color:var(--text);font-weight:500">${c.nombre}</td>
      <td>${badgeStatus(c.tipo)}</td>
      <td class="code">${c.duracion}</td>
      <td class="code">${c.fecha}</td>
      <td style="font-size:11px;color:var(--text2)">${c.instructor}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <span class="badge b-blue">${c.empleados.length}</span>
          ${c.empleados.length > 0 ? `<div style="display:flex;margin-left:4px">${c.empleados.slice(0, 3).map(empId => {
            const emp = getEmpleado(empId);
            return emp ? `<div style="margin-left:-6px;border:2px solid var(--bg2);border-radius:50%">${avatar(emp.nombre, 22)}</div>` : '';
          }).join('')}${c.empleados.length > 3 ? `<div style="margin-left:-6px;width:22px;height:22px;border-radius:50%;background:var(--bg4);border:2px solid var(--bg2);display:inline-flex;align-items:center;justify-content:center;font-size:9px;color:var(--text2);font-weight:600">+${c.empleados.length - 3}</div>` : ''}</div>` : ''}
        </div>
      </td>
      <td>${badgeStatus(c.estado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCap(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCap(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ============================================================
   ORGANIGRAMA INTERACTIVO — árbol con líneas conectoras
   ============================================================ */
function renderOrganigrama() {
  const container = document.getElementById('org-container');
  if (!container) return;

  /* Construir árbol partiendo de los empleados sin jefe */
  const raices = DB.empleados.filter(e => !e.jefe && e.estado === 'Activo');

  const buildNode = (emp, depth = 0) => {
    const subordinados = DB.empleados.filter(s => s.jefe === emp.id && s.estado === 'Activo');
    return `
      <div class="org-node-wrap">
        <div class="org-node" data-id="${emp.id}" onclick="showEmpDetail('${emp.id}')">
          ${avatar(emp.nombre, 44)}
          <div class="org-node-info">
            <div class="org-node-name">${emp.nombre}</div>
            <div class="org-node-cargo">${emp.cargo}</div>
            <div class="org-node-meta">${emp.zona.split('—')[1]?.trim() || emp.zona} · ${emp.depto}</div>
          </div>
          <div class="org-node-actions" onclick="event.stopPropagation()">
            <button class="org-add-btn" onclick="agregarSubordinado('${emp.id}')" title="Agregar subordinado">+</button>
          </div>
        </div>
        ${subordinados.length > 0 ? `
          <div class="org-children">
            <div class="org-line-vertical"></div>
            <div class="org-children-row">
              ${subordinados.map(s => `
                <div class="org-child-wrap">
                  <div class="org-line-down"></div>
                  ${buildNode(s, depth + 1)}
                </div>`).join('')}
            </div>
          </div>` : ''}
      </div>`;
  };

  container.innerHTML = raices.length
    ? `<div class="org-tree">${raices.map(r => buildNode(r)).join('')}</div>`
    : '<div style="padding:40px;text-align:center;color:var(--text3)">No hay empleados activos</div>';

  /* Stats organigrama */
  document.getElementById('org-stat-total').textContent = DB.empleados.filter(e => e.estado === 'Activo').length;
  document.getElementById('org-stat-jefes').textContent = DB.empleados.filter(e => DB.empleados.some(s => s.jefe === e.id) && e.estado === 'Activo').length;
  document.getElementById('org-stat-niveles').textContent = (() => {
    const calcNivel = (id) => {
      const e = getEmpleado(id);
      if (!e || !e.jefe) return 1;
      return 1 + calcNivel(e.jefe);
    };
    const niveles = DB.empleados.filter(e => e.estado === 'Activo').map(e => calcNivel(e.id));
    return niveles.length ? Math.max(...niveles) : 0;
  })();
}

/* ============================================================
   CONFIG
   ============================================================ */
function renderConfig() {
  document.getElementById('cfg-zonas-count').textContent = DB.zonas.length;
  document.getElementById('cfg-zonas-list').innerHTML = DB.zonas.map((z, i) => `
    <div class="detail-row">
      <span class="detail-key" style="font-size:11px">${z}</span>
      <div class="action-btn" onclick="removeZona(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');

  document.getElementById('cfg-epp-count').textContent = DB.eppLista.length;
  document.getElementById('cfg-epp-list').innerHTML = DB.eppLista.map((z, i) => `
    <div class="detail-row">
      <span class="detail-key" style="font-size:11px">${z}</span>
      <div class="action-btn" onclick="removeEpp(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');
}

function addZona() {
  const v = document.getElementById('cfg-new-zona').value.trim();
  if (!v) return;
  DB.zonas.push(v);
  document.getElementById('cfg-new-zona').value = '';
  renderConfig();
  showToast('Zona agregada ✓', 'success');
}
function removeZona(i) { DB.zonas.splice(i, 1); renderConfig(); showToast('Zona eliminada'); }

function addEpp() {
  const v = document.getElementById('cfg-new-epp').value.trim();
  if (!v) return;
  DB.eppLista.push(v);
  document.getElementById('cfg-new-epp').value = '';
  renderConfig();
  showToast('EPP agregado ✓', 'success');
}
function removeEpp(i) { DB.eppLista.splice(i, 1); renderConfig(); showToast('EPP eliminado'); }
