/* ============================================================
   js/render/pedidos.js — Render de Pedidos
   GEA Services · Sistema de Almacén
   ============================================================ */


/** Renderiza la tabla completa de pedidos */
function renderPedidos() {
  const estadoMap = {
    'Pendiente':  'b-gray',
    'Asignado':   'b-blue',
    'En proceso': 'b-amber',
    'Completado': 'b-green',
  };

  document.getElementById('pedidos-table').innerHTML = DB.pedidos.map((p, i) => `
    <tr>
      <td class="code">${p.id}</td>
      <td>${p.cliente}</td>
      <td class="code">${p.fecha}</td>
      <td><span class="badge ${estadoMap[p.estado] || 'b-gray'}">${p.estado}</span></td>
      <td style="font-family:var(--mono)">${p.prods}</td>
      <td style="font-family:var(--mono)">${p.cajas}</td>
      <td>
        <div class="action-row">
          ${p.estado !== 'Completado'
            ? `<div class="action-btn success" onclick="completePedido('${p.id}')" title="Marcar completado">✓</div>`
            : ''}
          <div class="action-btn" onclick="editPedido(${i})" title="Editar">✏️</div>
          <div class="action-btn danger" onclick="deletePedido(${i})" title="Eliminar">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}
