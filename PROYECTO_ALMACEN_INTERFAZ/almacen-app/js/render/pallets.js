/* ============================================================
   js/render/pallets.js — Render de Control Pallets
   GEA Services · Sistema de Almacén
   ============================================================ */


/** Renderiza las stat-mini cards del encabezado de la página */
function renderPalletsStats() {
  const total = DB.pallets.reduce((acc, p) => acc + p.eur + p.epal, 0);
  document.getElementById('pallets-stats').innerHTML = `
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--amber)">${(DB.pallets[0]?.eur || 0).toLocaleString()}</div>
      <div class="stat-lbl">EUR hoy</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--blue)">${(DB.pallets[0]?.epal || 0).toLocaleString()}</div>
      <div class="stat-lbl">EPAL hoy</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--green)">${(DB.pallets[0]?.asig || 0).toLocaleString()}</div>
      <div class="stat-lbl">Asignados</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num" style="color:var(--red2)">${(DB.pallets[0]?.dev || 0).toLocaleString()}</div>
      <div class="stat-lbl">Devueltos</div>
    </div>
    <div class="stat-mini">
      <div class="stat-num">${total.toLocaleString()}</div>
      <div class="stat-lbl">Acumulado</div>
    </div>`;
}


/** Renderiza la tabla completa de pallets */
function renderPallets() {
  renderPalletsStats();

  document.getElementById('pallets-table').innerHTML = DB.pallets.map((p, i) => `
    <tr>
      <td class="code">${p.fecha}</td>
      <td class="code">${p.llegada}</td>
      <td class="code">${p.fin}</td>
      <td><span class="badge ${palletBadge(p.tipo)}">${p.tipo}</span></td>
      <td style="font-family:var(--mono)">${p.eur.toLocaleString()}</td>
      <td style="font-family:var(--mono)">${p.epal.toLocaleString()}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td>${p.op}</td>
      <td style="color:var(--text3);font-size:11px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"
          title="${p.nota}">${p.nota || '—'}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showPalletDetail(${i})" title="Ver detalle">👁</div>
          <div class="action-btn" onclick="editPallet(${i})" title="Editar">✏️</div>
          <div class="action-btn danger" onclick="deletePallet(${i})" title="Eliminar">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}
