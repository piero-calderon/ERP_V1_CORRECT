/* ============================================================
   js/render/ordenes.js
   GEA Services · Sistema de Producción
   ============================================================ */

function renderOrdenes() {
  const total      = DB.ordenes.length;
  const completadas = DB.ordenes.filter(o => o.estado === 'Completada').length;
  const enProceso  = DB.ordenes.filter(o => o.estado === 'En proceso').length;
  const pausadas   = DB.ordenes.filter(o => o.estado === 'Pausada').length;
  const pendientes = DB.ordenes.filter(o => o.estado === 'Pendiente').length;

  document.getElementById('op-stat-total').textContent      = total;
  document.getElementById('op-stat-completadas').textContent = completadas;
  document.getElementById('op-stat-proceso').textContent    = enProceso;
  document.getElementById('op-stat-pausadas').textContent   = pausadas;
  document.getElementById('op-stat-pendientes').textContent = pendientes;

  document.getElementById('tbody-ordenes').innerHTML = DB.ordenes.map((o, i) => {
    const pct = o.cantidad ? Math.round((o.producido / o.cantidad) * 100) : 0;
    return `
    <tr>
      <td class="code">${o.id}</td>
      <td style="font-size:12px;color:var(--text)">${o.producto}</td>
      <td><span class="zone-chip ${LINEA_CLASS[o.linea] || 'z1'}">${o.linea}</span></td>
      <td class="code">${o.cantidad.toLocaleString()}</td>
      <td class="code">${o.producido.toLocaleString()}</td>
      <td style="min-width:120px">${progresoBarra(o.producido, o.cantidad)}</td>
      <td>${badgeStatus(o.estado)}</td>
      <td>${prioridadBadge(o.prioridad)}</td>
      <td class="code">${o.inicio}</td>
      <td style="font-size:12px">${o.op}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="showOrdenDetail('${o.id}')" title="Ver detalle">👁</div>
          <div class="action-btn" onclick="openNewOrden(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteOrden(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`;
  }).join('');
}
