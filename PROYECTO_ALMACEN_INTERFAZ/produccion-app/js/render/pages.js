/* ============================================================
   js/render/calidad.js
   GEA Services · Sistema de Producción
   ============================================================ */

function renderCalidad() {
  const aprobados  = DB.calidad.reduce((a, c) => a + c.aprobados, 0);
  const rechazados = DB.calidad.reduce((a, c) => a + c.rechazados, 0);
  const total = aprobados + rechazados;
  const tasa  = total ? Math.round((aprobados / total) * 100) : 0;

  document.getElementById('cal-stat-inspec').textContent    = DB.calidad.length;
  document.getElementById('cal-stat-aprobados').textContent = aprobados.toLocaleString();
  document.getElementById('cal-stat-rechazados').textContent= rechazados.toLocaleString();
  document.getElementById('cal-stat-tasa').textContent      = tasa + '%';

  document.getElementById('tbody-calidad').innerHTML = DB.calidad.map((c, i) => `
    <tr>
      <td class="code">${c.id}</td>
      <td class="code">${c.op}</td>
      <td style="font-size:12px;color:var(--text)">${c.producto}</td>
      <td class="code">${c.lote}</td>
      <td class="code" style="color:var(--green)">${c.aprobados.toLocaleString()}</td>
      <td class="code" style="color:var(--red)">${c.rechazados.toLocaleString()}</td>
      <td style="font-size:11px;color:var(--text3);max-width:160px">${c.defecto || '—'}</td>
      <td class="code">${c.fecha}</td>
      <td style="font-size:12px">${c.inspector}</td>
      <td>${badgeStatus(c.resultado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewCalidad(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteCalidad(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}


/* ============================================================
   js/render/mantenimiento.js
   ============================================================ */

function renderMantenimiento() {
  const pendientes  = DB.mantenimientos.filter(m => m.estado === 'Pendiente').length;
  const enCurso     = DB.mantenimientos.filter(m => m.estado === 'En curso').length;
  const programados = DB.mantenimientos.filter(m => m.estado === 'Programado').length;
  const completados = DB.mantenimientos.filter(m => m.estado === 'Completado').length;

  document.getElementById('mnt-stat-total').textContent      = DB.mantenimientos.length;
  document.getElementById('mnt-stat-pendiente').textContent  = pendientes;
  document.getElementById('mnt-stat-curso').textContent      = enCurso;
  document.getElementById('mnt-stat-programado').textContent = programados;
  document.getElementById('mnt-stat-completado').textContent = completados;

  document.getElementById('tbody-mnt').innerHTML = DB.mantenimientos.map((m, i) => `
    <tr>
      <td class="code">${m.id}</td>
      <td class="code">${m.maquina}</td>
      <td>${badgeStatus(m.tipo)}</td>
      <td style="font-size:11px;color:var(--text2);max-width:200px">${m.descripcion}</td>
      <td class="code">${m.fecha}</td>
      <td style="font-size:12px">${m.tecnico}</td>
      <td>${badgeStatus(m.estado)}</td>
      <td class="code">${m.duracion}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewMnt(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteMnt(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}


/* ============================================================
   js/render/reportes.js
   ============================================================ */

function renderReportes() {
  const totalProducido = DB.ordenes.reduce((a, o) => a + o.producido, 0);
  const totalMeta      = DB.ordenes.reduce((a, o) => a + o.cantidad,  0);
  const eficiencia     = totalMeta ? Math.round((totalProducido / totalMeta) * 100) : 0;
  const tasaCalidad    = (() => {
    const ap = DB.calidad.reduce((a, c) => a + c.aprobados, 0);
    const re = DB.calidad.reduce((a, c) => a + c.rechazados, 0);
    return (ap + re) ? Math.round((ap / (ap + re)) * 100) : 0;
  })();

  document.getElementById('rep-stat-producido').textContent  = totalProducido.toLocaleString();
  document.getElementById('rep-stat-eficiencia').textContent = eficiencia + '%';
  document.getElementById('rep-stat-calidad').textContent    = tasaCalidad + '%';
  document.getElementById('rep-stat-maquinas').textContent   = DB.maquinas.filter(m => m.estado === 'Operativa').length + '/' + DB.maquinas.length;

  /* Producción por línea */
  const lineas = ['L1','L2','L3','L4'];
  document.getElementById('rep-lineas-table').innerHTML = lineas.map(l => {
    const ords = DB.ordenes.filter(o => o.linea === l);
    const prod  = ords.reduce((a, o) => a + o.producido, 0);
    const meta  = ords.reduce((a, o) => a + o.cantidad,  0);
    const ef    = meta ? Math.round((prod / meta) * 100) : 0;
    return `
      <tr>
        <td><span class="zone-chip ${LINEA_CLASS[l]}">${l}</span></td>
        <td class="code">${ords.length}</td>
        <td class="code">${meta.toLocaleString()}</td>
        <td class="code">${prod.toLocaleString()}</td>
        <td style="min-width:100px">${progresoBarra(prod, meta, 'var(--blue)')}</td>
      </tr>`;
  }).join('');

  /* Top productos */
  const prodMap = {};
  DB.ordenes.forEach(o => {
    prodMap[o.producto] = (prodMap[o.producto] || 0) + o.producido;
  });
  document.getElementById('rep-prod-table').innerHTML = Object.entries(prodMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([prod, qty]) => `
      <tr>
        <td style="font-size:12px;color:var(--text)">${prod}</td>
        <td class="code">${qty.toLocaleString()}</td>
      </tr>`).join('');
}


/* ============================================================
   js/render/config.js
   ============================================================ */

function renderConfig() {
  document.getElementById('cfg-operarios-count').textContent = DB.operarios.length;
  document.getElementById('cfg-lineas-count').textContent    = DB.lineas.length;

  document.getElementById('cfg-operarios-list').innerHTML = DB.operarios.map((op, i) => `
    <div class="detail-row">
      <span class="detail-key">${op}</span>
      <div class="action-btn" onclick="removeOperario(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');

  document.getElementById('cfg-lineas-list').innerHTML = DB.lineas.map((l, i) => `
    <div class="detail-row">
      <span class="detail-key"><span class="zone-chip ${LINEA_CLASS[l]||'z1'}">${l}</span></span>
      <div class="action-btn" onclick="removeLinea(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');
}

function addOperario() {
  const v = document.getElementById('cfg-new-operario').value.trim();
  if (!v || DB.operarios.includes(v)) { showToast('Nombre inválido o ya existe', 'error'); return; }
  DB.operarios.push(v);
  document.getElementById('cfg-new-operario').value = '';
  renderConfig();
  showToast('Operario agregado ✓', 'success');
}

function removeOperario(i) {
  DB.operarios.splice(i, 1);
  renderConfig();
  showToast('Operario eliminado');
}

function addLinea() {
  const v = document.getElementById('cfg-new-linea').value.trim().toUpperCase();
  if (!v || DB.lineas.includes(v)) { showToast('Línea inválida o ya existe', 'error'); return; }
  DB.lineas.push(v);
  document.getElementById('cfg-new-linea').value = '';
  renderConfig();
  showToast('Línea agregada ✓', 'success');
}

function removeLinea(i) {
  DB.lineas.splice(i, 1);
  renderConfig();
  showToast('Línea eliminada');
}
