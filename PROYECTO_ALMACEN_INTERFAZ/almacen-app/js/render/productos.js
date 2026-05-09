/* ============================================================
   js/render/productos.js — Render de Productos
   GEA Services · Sistema de Almacén
   ============================================================ */


/** Renderiza la tabla completa de productos con barra de stock */
function renderProductos() {
  const max = Math.max(...DB.productos.map(p => p.stock), 1);

  document.getElementById('prods-table').innerHTML = DB.productos.map((p, i) => {
    const pct = Math.round(p.stock / max * 100);
    return `
      <tr>
        <td class="code">${p.code}</td>
        <td>${p.name}</td>
        <td><span class="badge b-gray">${p.cat}</span></td>
        <td>
          <div style="font-family:var(--mono);font-size:12px">${p.stock}</div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%;background:${stockColor(p.stock)}"></div>
          </div>
        </td>
        <td>${badgeStatus(p.estado)}</td>
        <td><span class="zone-chip ${ZONE_CLASS[p.zona] || 'z1'}">${p.zona}</span></td>
        <td class="code">${p.rack}</td>
        <td>
          <div class="action-row">
            <div class="action-btn" onclick="editProducto(${i})" title="Editar">✏️</div>
            <div class="action-btn danger" onclick="deleteProducto(${i})" title="Eliminar">🗑</div>
          </div>
        </td>
      </tr>`;
  }).join('');
}
