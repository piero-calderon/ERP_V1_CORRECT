/* ============================================================
   js/render/pages.js — Todas las vistas
   GEA Services · Sistema de Documentos
   ============================================================ */

/* ── KPIs DASHBOARD ────────────────────────────────────────── */

function renderKPIs() {
  const total      = DB.documentos.length;
  const vigentes   = DB.documentos.filter(d => d.estado === 'Vigente').length;
  const pendientes = DB.documentos.filter(d => d.estado === 'Pendiente' || d.estado === 'En revisión').length;
  const montoTotal = DB.documentos.reduce((s, d) => s + (d.monto || 0), 0);
  const firmasPend = DB.firmas.filter(f => f.estado === 'Pendiente').length;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card" style="border-left:3px solid var(--teal)">
      <div class="kpi-label">Total documentos</div>
      <div class="kpi-value">${total}</div>
      <div class="kpi-sub">Vigentes: <span style="color:var(--green)">${vigentes}</span></div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Pendientes / En revisión</div>
      <div class="kpi-value">${pendientes}</div>
      <div class="kpi-sub">Firmas pendientes: <span style="color:var(--red)">${firmasPend}</span></div>
    </div>
    <div class="kpi-card kpi-green">
      <div class="kpi-label">Valor contractual</div>
      <div class="kpi-value" style="font-size:20px">€ ${montoTotal.toLocaleString('es-ES',{minimumFractionDigits:2})}</div>
      <div class="kpi-sub">Documentos con valor económico</div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Expedientes activos</div>
      <div class="kpi-value">${DB.expedientes.filter(e => e.estado !== 'Cerrado').length}</div>
      <div class="kpi-sub">Total: ${DB.expedientes.length}</div>
    </div>`;
}

function renderDashDocs() {
  document.getElementById('dash-docs-table').innerHTML = DB.documentos.slice(0, 5).map(d => `
    <tr>
      <td class="code">${d.id}</td>
      <td style="font-size:11px;color:var(--text);max-width:200px">${d.titulo}</td>
      <td>${catBadge(d.categoria)}</td>
      <td style="font-size:11px;color:var(--text2)">${d.depto}</td>
      <td>${badgeStatus(d.estado)}</td>
      <td><div class="action-btn" onclick="showDocDetail('${d.id}')">👁</div></td>
    </tr>`).join('');
}

function renderDashActividad() {
  document.getElementById('dash-actividad').innerHTML = DB.actividad.slice(0, 5).map(a => `
    <div class="detail-row">
      <div>
        <div style="font-size:12px;color:var(--text)">${a.accion}</div>
        <div style="font-size:10px;color:var(--text3)">${a.doc} · ${a.usuario} · ${a.fecha}</div>
      </div>
    </div>`).join('');
}

function renderDashFirmas() {
  const pendientes = DB.firmas.filter(f => f.estado === 'Pendiente');
  document.getElementById('dash-firmas').innerHTML = pendientes.length
    ? pendientes.map(f => `
        <div class="detail-row">
          <div>
            <div style="font-size:12px;color:var(--text)">${f.firmante}</div>
            <div style="font-size:10px;color:var(--text3)">${f.documento} · ${f.cargo}</div>
          </div>
          <span class="badge b-amber">Pendiente</span>
        </div>`).join('')
    : `<div style="font-size:12px;color:var(--text3);padding:12px 0;text-align:center">Sin firmas pendientes ✓</div>`;
}

/* ── DOCUMENTOS ────────────────────────────────────────────── */

function renderDocumentos() {
  const vigentes   = DB.documentos.filter(d => d.estado === 'Vigente').length;
  const revision   = DB.documentos.filter(d => d.estado === 'En revisión').length;
  const pendientes = DB.documentos.filter(d => d.estado === 'Pendiente').length;
  const archivados = DB.documentos.filter(d => d.estado === 'Archivado').length;

  document.getElementById('doc-stat-total').textContent    = DB.documentos.length;
  document.getElementById('doc-stat-vigentes').textContent = vigentes;
  document.getElementById('doc-stat-revision').textContent = revision;
  document.getElementById('doc-stat-pend').textContent     = pendientes;
  document.getElementById('doc-stat-arch').textContent     = archivados;

  document.getElementById('tbody-docs').innerHTML = DB.documentos.map((d, i) => `
    <tr>
      <td class="code">${d.id}</td>
      <td style="font-size:11px;color:var(--text);max-width:220px">${d.titulo}</td>
      <td>${catBadge(d.categoria)}</td>
      <td style="font-size:11px;color:var(--text2)">${d.depto}</td>
      <td class="code">${d.fecha}</td>
      <td class="code" style="${d.vencimiento && d.estado==='Vigente'?'color:var(--amber)':''}">${d.vencimiento||'—'}</td>
      <td class="code">${d.version}</td>
      <td>${badgeStatus(d.estado)}</td>
      <td style="font-size:11px">${d.autor}</td>
      <td class="code" style="color:var(--green)">${fmt(d.monto)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showDocDetail('${d.id}')" title="Ver detalle">👁</div>
          <div class="action-btn" onclick="openNewDoc(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteDoc(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── EXPEDIENTES ───────────────────────────────────────────── */

function renderExpedientes() {
  const abiertos   = DB.expedientes.filter(e => e.estado === 'Abierto').length;
  const enProceso  = DB.expedientes.filter(e => e.estado === 'En proceso').length;
  const cerrados   = DB.expedientes.filter(e => e.estado === 'Cerrado').length;

  document.getElementById('exp-stat-total').textContent   = DB.expedientes.length;
  document.getElementById('exp-stat-abiertos').textContent= abiertos;
  document.getElementById('exp-stat-proceso').textContent = enProceso;
  document.getElementById('exp-stat-cerrados').textContent= cerrados;

  document.getElementById('tbody-exp').innerHTML = DB.expedientes.map((e, i) => `
    <tr>
      <td class="code">${e.id}</td>
      <td style="font-size:12px;color:var(--text)">${e.nombre}</td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          ${e.docs.map(d => `<span class="badge b-gray" style="font-size:9px">${d}</span>`).join('')}
        </div>
      </td>
      <td style="font-size:12px">${e.responsable}</td>
      <td style="font-size:11px;color:var(--text2)">${e.depto}</td>
      <td class="code">${e.fecha}</td>
      <td>${badgeStatus(e.estado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewExp(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteExp(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── FIRMAS ────────────────────────────────────────────────── */

function renderFirmas() {
  const firmadas  = DB.firmas.filter(f => f.estado === 'Firmado').length;
  const pendientes= DB.firmas.filter(f => f.estado === 'Pendiente').length;

  document.getElementById('fir-stat-total').textContent    = DB.firmas.length;
  document.getElementById('fir-stat-firmadas').textContent = firmadas;
  document.getElementById('fir-stat-pend').textContent     = pendientes;

  document.getElementById('tbody-fir').innerHTML = DB.firmas.map((f, i) => `
    <tr>
      <td class="code">${f.id}</td>
      <td class="code">${f.documento}</td>
      <td style="font-size:12px;color:var(--text)">${f.firmante}</td>
      <td style="font-size:11px;color:var(--text2)">${f.cargo}</td>
      <td>${badgeStatus(f.tipo)}</td>
      <td class="code">${f.fecha || '—'}</td>
      <td>${badgeStatus(f.estado)}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewFir(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteFir(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}

/* ── ACTIVIDAD ─────────────────────────────────────────────── */

function renderActividad() {
  document.getElementById('tbody-act').innerHTML = DB.actividad.map(a => `
    <tr>
      <td class="code">${a.id}</td>
      <td class="code">${a.doc}</td>
      <td style="font-size:12px;color:var(--text)">${a.accion}</td>
      <td style="font-size:12px">${a.usuario}</td>
      <td style="font-size:11px;color:var(--text2)">${a.fecha}</td>
    </tr>`).join('');
}

/* ── REPORTES DOCUMENTALES ─────────────────────────────────── */

function renderReportesDoc() {
  /* Por categoría */
  const catMap = {};
  DB.documentos.forEach(d => { catMap[d.categoria] = (catMap[d.categoria] || 0) + 1; });
  document.getElementById('rep-cat-table').innerHTML = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, count]) => `
      <tr>
        <td>${catBadge(cat)}</td>
        <td class="code">${count}</td>
        <td class="code" style="color:var(--green)">€ ${DB.documentos.filter(d=>d.categoria===cat).reduce((s,d)=>s+(d.monto||0),0).toLocaleString('es-ES',{minimumFractionDigits:2})}</td>
      </tr>`).join('');

  /* Por departamento */
  const deptoMap = {};
  DB.documentos.forEach(d => { deptoMap[d.depto] = (deptoMap[d.depto] || 0) + 1; });
  document.getElementById('rep-depto-table').innerHTML = Object.entries(deptoMap)
    .sort((a, b) => b[1] - a[1])
    .map(([depto, count]) => `
      <tr>
        <td style="font-size:12px;color:var(--text)">${depto}</td>
        <td class="code">${count}</td>
      </tr>`).join('');
}

/* ── CONFIG ────────────────────────────────────────────────── */

function renderConfig() {
  document.getElementById('cfg-cat-count').textContent = DB.categorias.length;
  document.getElementById('cfg-cat-list').innerHTML = DB.categorias.map((c, i) => `
    <div class="detail-row">
      <span class="detail-key">${c}</span>
      <div class="action-btn" onclick="removeCat(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');

  document.getElementById('cfg-depto-count').textContent = DB.departamentos.length;
  document.getElementById('cfg-depto-list').innerHTML = DB.departamentos.map((d, i) => `
    <div class="detail-row">
      <span class="detail-key">${d}</span>
      <div class="action-btn" onclick="removeDepto(${i})" style="color:var(--red);font-size:12px">✕</div>
    </div>`).join('');
}

function addCat() {
  const v = document.getElementById('cfg-new-cat').value.trim();
  if (!v || DB.categorias.includes(v)) { showToast('Categoría inválida o ya existe', 'error'); return; }
  DB.categorias.push(v);
  document.getElementById('cfg-new-cat').value = '';
  renderConfig();
  showToast('Categoría agregada ✓', 'success');
}
function removeCat(i) { DB.categorias.splice(i, 1); renderConfig(); showToast('Categoría eliminada'); }

function addDepto() {
  const v = document.getElementById('cfg-new-depto').value.trim();
  if (!v || DB.departamentos.includes(v)) { showToast('Departamento inválido o ya existe', 'error'); return; }
  DB.departamentos.push(v);
  document.getElementById('cfg-new-depto').value = '';
  renderConfig();
  showToast('Departamento agregado ✓', 'success');
}
function removeDepto(i) { DB.departamentos.splice(i, 1); renderConfig(); showToast('Departamento eliminado'); }
