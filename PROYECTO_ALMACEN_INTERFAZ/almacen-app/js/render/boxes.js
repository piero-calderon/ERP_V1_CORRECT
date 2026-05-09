/* ============================================================
   js/render/boxes.js — Render de Control Boxes y Cajas por Zona
   GEA Services · Sistema de Almacén
   ============================================================ */


/** Renderiza las stat-mini cards del encabezado de la página Boxes */
function renderBoxesStats() {
  const counts = {};
  BOX_STATUS_FLOW.forEach(s => (counts[s] = 0));
  DB.boxes.forEach(b => (counts[b.status] = (counts[b.status] || 0) + 1));

  document.getElementById('boxes-stats').innerHTML = `
    <div class="stat-mini">
      <div class="stat-num">${DB.boxes.length}</div>
      <div class="stat-lbl">Total cajas</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--blue)">${counts['ASIGNADA']}</div>
      <div class="stat-lbl">Asignadas</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--amber)">${counts['EN PREPARACIÓN']}</div>
      <div class="stat-lbl">En preparación</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--purple)">${counts['EN ALMACÉN']}</div>
      <div class="stat-lbl">En almacén</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--green)">${counts['DESPACHADA']}</div>
      <div class="stat-lbl">Despachadas</div>
    </div>`;
}


/** Renderiza la tabla completa de boxes */
function renderBoxes() {
  renderBoxesStats();

  /* Actualizar filtro de clientes dinámicamente con los clientes actuales */
  const clientes = [...new Set(DB.boxes.map(b => b.cliente))].sort();
  const sel      = document.getElementById('filter-box-cliente');
  const cur      = sel ? sel.value : '';
  if (sel) {
    sel.innerHTML =
      '<option value="">Cliente: todos</option>' +
      clientes.map(c => `<option${c === cur ? ' selected' : ''}>${c}</option>`).join('');
  }

  document.getElementById('boxes-table').innerHTML = DB.boxes.map(b => `
    <tr>
      <td><span class="code">|||${b.bc.slice(-5)}</span></td>
      <td class="code">${b.order}</td>
      <td class="code">${b.id}</td>
      <td><span class="badge ${BOX_STATUS_BADGE[b.status]}">${b.status}</span></td>
      <td>${b.cliente}</td>
      <td><span class="zone-chip ${ZONE_CLASS[b.zona] || 'z1'}">${b.zona}</span></td>
      <td class="code">${b.fecha}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showBoxDetail('${b.id}')" title="Ver detalle">👁</div>
          <div class="action-btn success" onclick="advanceBoxStatus('${b.id}')" title="Avanzar estado">↻</div>
          <div class="action-btn" onclick="editBox('${b.id}')" title="Editar">✏️</div>
          <div class="action-btn danger" onclick="deleteBox('${b.id}')" title="Eliminar">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}


/** Renderiza la página de Cajas por Zona (stats + tabla) */
function renderZonas() {
  /* Stats por zona */
  const zones = {};
  DB.boxes.forEach(b => { zones[b.zona] = (zones[b.zona] || 0) + 1; });

  document.getElementById('zona-stats').innerHTML = Object.entries(zones)
    .sort()
    .map(([z, c]) => `
      <div class="stat-mini">
        <div class="stat-num">
          <span class="zone-chip ${ZONE_CLASS[z] || 'z1'}" style="width:auto;padding:0 10px">${z}</span>
        </div>
        <div class="stat-lbl">${c} cajas</div>
      </div>`)
    .join('');

  /* Tabla */
  document.getElementById('zonas-table').innerHTML = DB.boxes.map(b => `
    <tr>
      <td class="code">${b.id}</td>
      <td><span class="zone-chip ${ZONE_CLASS[b.zona] || 'z1'}">${b.zona}</span></td>
      <td style="font-family:var(--mono)">${totalQty(b.prods)}</td>
      <td><div class="prod-chips">${b.prods.map(prodChip).join('')}</div></td>
      <td>${b.prods.length > 1
        ? '<span class="badge b-purple">Mixta</span>'
        : '<span class="badge b-teal">Único producto</span>'}</td>
      <td><span class="badge ${BOX_STATUS_BADGE[b.status]}">${b.status}</span></td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showBoxDetail('${b.id}')">👁</div>
          <div class="action-btn success" onclick="advanceBoxStatus('${b.id}')" title="Avanzar estado">↻</div>
        </div>
      </td>
    </tr>`).join('');
}
