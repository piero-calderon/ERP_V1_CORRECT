/* ============================================================
   ventasView.js — Historial, Clientes y Reportes
   ============================================================ */

export function renderVentas() {
  const container = document.getElementById('historial-container');
  const searchQuery = document.getElementById('search-ventas')?.value.toLowerCase() || '';
  const statusFilter = document.getElementById('filter-venta-status')?.value || 'todos';
  
  if (!container) return;

  let filteredVentas = DB.ventas;

  // Aplicar Filtros
  if (searchQuery) {
    filteredVentas = filteredVentas.filter(v => {
      const client = DB.directorio_clientes.find(c => c.id === v.cliente_id)?.nombre || 'Venta al paso';
      return v.id.toLowerCase().includes(searchQuery) || client.toLowerCase().includes(searchQuery);
    });
  }

  if (statusFilter !== 'todos') {
    filteredVentas = filteredVentas.filter(v => v.estado === statusFilter);
  }

  if (filteredVentas.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding:40px; color:var(--text3);">No se encontraron ventas</div>';
    return;
  }

  container.innerHTML = `
    <div class="table-wrap" style="background: var(--bg2); border-radius: 12px; padding: 16px; border: 1px solid var(--border);">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <thead>
          <tr style="text-align: left; color: var(--text3); border-bottom: 1px solid var(--border);">
            <th style="padding: 12px;">ID VENTA</th>
            <th>FECHA</th>
            <th>CLIENTE</th>
            <th>CANAL</th>
            <th>TOTAL</th>
            <th>ESTADO</th>
            <th style="text-align:right">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          ${filteredVentas.map(v => {
            const client = DB.directorio_clientes.find(c => c.id === v.cliente_id)?.nombre || 'Venta al paso';
            const statusColors = {
              'pagado': 'b-green',
              'pendiente': 'rgba(255, 165, 2, 0.2)',
              'anulado': 'b-red'
            };
            const sCol = statusColors[v.estado] || 'b-blue';
            
            return `
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.03); transition: background 0.2s;">
                <td style="padding: 12px; font-family: var(--mono); font-weight: 600; color: var(--accent);">${v.id}</td>
                <td>${new Date(v.fecha).toLocaleDateString()}</td>
                <td style="font-weight:500;">${client}</td>
                <td><span class="badge b-blue">${v.canal}</span></td>
                <td style="font-family: var(--mono); color: var(--green); font-weight: bold;">$${v.total.toFixed(2)}</td>
                <td><span class="badge" style="background: ${sCol.startsWith('b-') ? '' : sCol}; color: ${sCol === 'b-green' ? '#4ade80' : (sCol === 'b-red' ? '#f87171' : '#ffa502')}; ${sCol.startsWith('b-') ? '' : 'padding: 4px 8px; border-radius: 6px;'}">${v.estado.toUpperCase()}</span></td>
                <td style="text-align:right">
                  <button onclick="editSale('${v.id}')" style="background: var(--bg3); border: none; color: var(--orange); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; margin-right: 4px;"><i class="fa-solid fa-pen"></i></button>
                  <button onclick="deleteSale('${v.id}')" style="background: var(--bg3); border: none; color: var(--red); width: 28px; height: 28px; border-radius: 6px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderClientes() {
  const container = document.getElementById('clientes-container');
  const query = document.getElementById('search-clientes')?.value.toLowerCase() || '';
  if (!container) return;

  const filtered = DB.directorio_clientes.filter(c => 
    c.nombre.toLowerCase().includes(query) || 
    c.id.toLowerCase().includes(query) || 
    c.telefono.toLowerCase().includes(query)
  );

  container.innerHTML = `
    <div class="grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px;">
      ${filtered.map(c => {
        const ventasCli = DB.ventas.filter(v => v.cliente_id === c.id);
        const ultimaVenta = ventasCli.length > 0 ? ventasCli[ventasCli.length - 1] : null;
        let detalleUltima = '';
        if(ultimaVenta) {
          const det = DB.detalle_venta.find(dv => dv.venta_id === ultimaVenta.id);
          const prod = DB.productos.find(p => p.code === det?.producto_code);
          detalleUltima = prod ? prod.name : 'Varios productos';
        }

        return `
          <div style="background: var(--bg2); border: 1px solid var(--border); border-radius: 16px; padding: 24px; position: relative; transition: transform 0.2s; border-left: 4px solid var(--accent);">
            <div style="position: absolute; top: 16px; right: 16px; display: flex; gap: 8px;">
              <button onclick="editCustomer('${c.id}')" style="background: var(--bg3); border: none; color: var(--orange); width: 32px; height: 32px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-pen-to-square"></i></button>
              <button onclick="deleteCustomer('${c.id}')" style="background: var(--bg3); border: none; color: var(--red); width: 32px; height: 32px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
            </div>

            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
              <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(99, 102, 241, 0.1); display: grid; place-items: center; color: var(--accent); font-size: 20px;"><i class="fa-solid fa-user"></i></div>
              <div>
                <div style="font-weight: 700; font-size: 16px;">${c.nombre}</div>
                <div style="font-size: 12px; color: var(--text3); font-family: var(--mono);">${c.id}</div>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px; color: var(--text2); margin-bottom: 20px;">
              <div>
                <span style="display: block; font-size: 10px; font-weight: 800; color: var(--text3); text-transform: uppercase; margin-bottom: 4px;">Contacto</span>
                <p><i class="fa-solid fa-phone" style="color: var(--accent); margin-right: 6px;"></i> ${c.telefono}</p>
              </div>
              <div>
                <span style="display: block; font-size: 10px; font-weight: 800; color: var(--text3); text-transform: uppercase; margin-bottom: 4px;">Ubicación</span>
                <p style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"><i class="fa-solid fa-location-dot" style="color: var(--accent); margin-right: 6px;"></i> ${c.direccion}</p>
              </div>
            </div>

            <div style="background: rgba(255,255,255,0.02); border-radius: 12px; padding: 12px; border: 1px solid var(--border);">
              <span style="display: block; font-size: 10px; font-weight: 800; color: var(--text3); text-transform: uppercase; margin-bottom: 8px;">Última Compra</span>
              ${ultimaVenta ? `
                <div style="display: flex; flex-direction: column; gap: 4px;">
                  <div style="display: flex; justify-content: space-between; font-weight: 600; color: var(--text);">
                    <span>${detalleUltima}</span>
                    <span style="color: var(--green);">$${ultimaVenta.total.toFixed(2)}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text3);">
                    <span><i class="fa-solid fa-store"></i> ${ultimaVenta.canal}</span>
                    <span><i class="fa-solid fa-calendar"></i> ${new Date(ultimaVenta.fecha).toLocaleDateString()}</span>
                  </div>
                </div>
              ` : '<div style="font-size: 12px; color: var(--text3); font-style: italic;">Sin historial de compras</div>'}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function renderReportes() {
  const container = document.getElementById('reportes-container');
  if (!container) return;

  const totalIngresos = DB.ventas.reduce((acc, v) => acc + v.total, 0);
  const ticketPromedio = DB.ventas.length > 0 ? totalIngresos / DB.ventas.length : 0;

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 32px;">
      <div style="background: var(--bg2); border-radius: 12px; padding: 20px; border: 1px solid var(--border);">
        <div style="color: var(--text3); font-size: 12px; font-weight: 600; text-transform: uppercase; margin-bottom: 8px;">Ingresos Totales</div>
        <div style="font-size: 28px; font-weight: 800; color: var(--green); font-family: var(--mono);">$${totalIngresos.toFixed(2)}</div>
      </div>
      <div style="background: var(--bg2); border-radius: 12px; padding: 20px; border: 1px solid var(--border);">
        <div style="color: var(--text3); font-size: 12px; font-weight: 600; text-transform: uppercase; margin-bottom: 8px;">Total Ventas</div>
        <div style="font-size: 28px; font-weight: 800; color: var(--text); font-family: var(--mono);">${DB.ventas.length}</div>
      </div>
      <div style="background: var(--bg2); border-radius: 12px; padding: 20px; border: 1px solid var(--border);">
        <div style="color: var(--text3); font-size: 12px; font-weight: 600; text-transform: uppercase; margin-bottom: 8px;">Ticket Promedio</div>
        <div style="font-size: 28px; font-weight: 800; color: var(--accent); font-family: var(--mono);">$${ticketPromedio.toFixed(2)}</div>
      </div>
    </div>
  `;
}

export function openNewCustomerModal() {
  document.getElementById('modal-customer-title').textContent = 'Nuevo Cliente';
  document.getElementById('edit-cli-id').value = '';
  
  // Limpiar campos
  document.getElementById('new-cli-name').value = '';
  document.getElementById('new-cli-phone').value = '';
  document.getElementById('new-cli-dir').value = '';
  document.getElementById('edit-sale-prod').value = '';
  document.getElementById('edit-sale-canal').value = 'Tienda Física';
  document.getElementById('edit-sale-date').value = new Date().toISOString().split('T')[0];

  document.getElementById('edit-purchase-section').style.display = 'block';
  if(window.openModal) window.openModal('modal-customer');
}

export function saveNewCustomer() {
  const editId = document.getElementById('edit-cli-id').value;
  const name = document.getElementById('new-cli-name').value;
  const phone = document.getElementById('new-cli-phone').value;
  const dir = document.getElementById('new-cli-dir').value;

  // Datos de compra (si estamos en modo edición)
  const prodName = document.getElementById('edit-sale-prod').value;
  const canal = document.getElementById('edit-sale-canal').value;
  const date = document.getElementById('edit-sale-date').value;

  if(!name) {
    alert('El nombre es obligatorio');
    return;
  }

  if(editId) {
    // Modo Edición: Cliente
    const idx = DB.directorio_clientes.findIndex(c => c.id === editId);
    if(idx !== -1) {
      DB.directorio_clientes[idx].nombre = name;
      DB.directorio_clientes[idx].telefono = phone;
      DB.directorio_clientes[idx].direccion = dir;
    }

    // Modo Edición: Última Compra
    const ventasCli = DB.ventas.filter(v => v.cliente_id === editId);
    if(ventasCli.length > 0) {
      const ultimaVenta = ventasCli[ventasCli.length - 1];
      ultimaVenta.canal = canal;
      if(date) ultimaVenta.fecha = new Date(date).toISOString();
      
      const detIdx = DB.detalle_venta.findIndex(dv => dv.venta_id === ultimaVenta.id);
      if(detIdx !== -1) {
        // Simulación: Guardamos el nombre en el producto para que se vea el cambio
        const prodMatch = DB.productos.find(p => p.name.toLowerCase() === prodName.toLowerCase());
        if(prodMatch) DB.detalle_venta[detIdx].producto_code = prodMatch.code;
      }
    }
  } else {
    // Modo Nuevo
    const newId = 'CLI-' + Math.floor(100 + Math.random() * 900);
    DB.directorio_clientes.push({
      id: newId, nombre: name, telefono: phone, direccion: dir
    });

    // Registrar compra inicial si hay producto
    if(prodName) {
      const vId = 'V-' + (1000 + DB.ventas.length + 1);
      DB.ventas.push({
        id: vId, cliente_id: newId, usuario_id: 'juan@gea.com', canal: canal, 
        total: 0, estado: 'pagado', fecha: date ? new Date(date).toISOString() : new Date().toISOString()
      });
      DB.detalle_venta.push({
        id: `DV-${vId}-1`, venta_id: vId, producto_code: 'PROD-001', cantidad: 1, precio_unitario: 0
      });
    }
  }

  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));

  // Limpiar inputs
  document.getElementById('edit-cli-id').value = '';
  document.getElementById('new-cli-name').value = '';
  document.getElementById('new-cli-phone').value = '';
  document.getElementById('new-cli-dir').value = '';
  document.getElementById('edit-sale-prod').value = '';

  if(window.closeModal) window.closeModal('modal-customer');
  alert(editId ? 'Datos actualizados con éxito' : 'Cliente y compra registrados');
  
  renderClientes();
}

export function editCustomer(id) {
  document.getElementById('modal-customer-title').textContent = 'Editar Cliente';
  const cli = DB.directorio_clientes.find(c => c.id === id);
  if(!cli) return;

  document.getElementById('edit-cli-id').value = cli.id;
  document.getElementById('new-cli-name').value = cli.nombre;
  document.getElementById('new-cli-phone').value = cli.telefono;
  document.getElementById('new-cli-dir').value = cli.direccion;

  // Cargar datos de compra
  const ventasCli = DB.ventas.filter(v => v.cliente_id === id);
  const purchaseSection = document.getElementById('edit-purchase-section');
  
  if(ventasCli.length > 0) {
    purchaseSection.style.display = 'block';
    const ultimaVenta = ventasCli[ventasCli.length - 1];
    const det = DB.detalle_venta.find(dv => dv.venta_id === ultimaVenta.id);
    const prod = DB.productos.find(p => p.code === det?.producto_code);
    
    document.getElementById('edit-sale-prod').value = prod ? prod.name : 'Varios productos';
    document.getElementById('edit-sale-canal').value = ultimaVenta.canal;
    document.getElementById('edit-sale-date').value = new Date(ultimaVenta.fecha).toISOString().split('T')[0];
  } else {
    purchaseSection.style.display = 'none';
  }

  if(window.openModal) window.openModal('modal-customer');
}

export function deleteCustomer(id) {
  if(!confirm('¿Estás seguro de eliminar este cliente?')) return;
  
  DB.directorio_clientes = DB.directorio_clientes.filter(c => c.id !== id);
  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));
  renderClientes();
}

// --- CRUD VENTAS ---
export function editSale(id) {
  const sale = DB.ventas.find(v => v.id === id);
  if(!sale) return;

  document.getElementById('edit-sale-id').value = sale.id;
  document.getElementById('edit-v-canal').value = sale.canal;
  document.getElementById('edit-v-status').value = sale.estado;
  document.getElementById('edit-v-payment').value = sale.metodo_pago;
  document.getElementById('edit-v-total').value = sale.total;

  if(window.openModal) window.openModal('modal-sale');
}

export function saveSaleChanges() {
  const id = document.getElementById('edit-sale-id').value;
  const idx = DB.ventas.findIndex(v => v.id === id);
  
  if(idx !== -1) {
    DB.ventas[idx].canal = document.getElementById('edit-v-canal').value;
    DB.ventas[idx].estado = document.getElementById('edit-v-status').value;
    DB.ventas[idx].metodo_pago = document.getElementById('edit-v-payment').value;
    DB.ventas[idx].total = parseFloat(document.getElementById('edit-v-total').value);
    
    localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));
    alert('Venta actualizada con éxito');
    if(window.closeModal) window.closeModal('modal-sale');
    renderVentas();
  }
}

export function deleteSale(id) {
  if(!confirm('¿Estás seguro de eliminar permanentemente este registro de venta?')) return;
  
  DB.ventas = DB.ventas.filter(v => v.id !== id);
  // También limpiar detalles
  DB.detalle_venta = DB.detalle_venta.filter(dv => dv.venta_id !== id);
  
  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));
  renderVentas();
}

// --- CRUD GESTIÓN DE DATOS (PRODUCTOS) ---
export function renderGestionProductos() {
  const container = document.getElementById('productos-gestion-container');
  const query = document.getElementById('search-productos')?.value.toLowerCase() || '';
  if (!container) return;

  const filtered = DB.productos.filter(p => 
    p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)
  );

  container.innerHTML = `
    <div class="table-wrap" style="background: var(--bg2); border-radius: 12px; padding: 16px; border: 1px solid var(--border);">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <thead>
          <tr style="text-align: left; color: var(--text3); border-bottom: 1px solid var(--border);">
            <th style="padding: 12px;">IMAGEN</th>
            <th>PRODUCTO</th>
            <th>CATEGORÍA</th>
            <th>SKU</th>
            <th>PRECIO</th>
            <th>STOCK</th>
            <th style="text-align:right">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(p => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
              <td style="padding: 8px 12px;">
                <img src="${p.imagen_url}" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover; background: var(--bg3);">
              </td>
              <td style="font-weight: 600;">${p.name}</td>
              <td><span class="badge b-blue">${p.cat}</span></td>
              <td style="font-family: var(--mono); color: var(--text3);">${p.sku}</td>
              <td style="font-family: var(--mono); color: var(--green); font-weight: bold;">$${p.precio.toFixed(2)}</td>
              <td style="font-family: var(--mono); font-weight: 600; color: ${p.stock < 10 ? 'var(--red)' : 'var(--text)'}">${p.stock}</td>
              <td style="text-align:right">
                <button onclick="editProduct('${p.code}')" style="background: var(--bg3); border: none; color: var(--orange); width: 28px; height: 28px; border-radius: 6px; cursor: pointer; margin-right: 4px;"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteProduct('${p.code}')" style="background: var(--bg3); border: none; color: var(--red); width: 28px; height: 28px; border-radius: 6px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function openProductModal() {
  document.getElementById('modal-product-title').textContent = 'Nuevo Producto';
  document.getElementById('edit-prod-code').value = '';
  document.getElementById('p-name').value = '';
  document.getElementById('p-cat').value = '';
  document.getElementById('p-sku').value = '';
  document.getElementById('p-price').value = '';
  document.getElementById('p-stock').value = '';
  document.getElementById('p-img').value = '';

  if(window.openModal) window.openModal('modal-product');
}

export function saveProduct() {
  const code = document.getElementById('edit-prod-code').value;
  const name = document.getElementById('p-name').value;
  const cat = document.getElementById('p-cat').value;
  const sku = document.getElementById('p-sku').value;
  const price = parseFloat(document.getElementById('p-price').value);
  const stock = parseInt(document.getElementById('p-stock').value);
  const img = document.getElementById('p-img').value;

  if(!name || isNaN(price)) {
    alert('Nombre y Precio son obligatorios');
    return;
  }

  if(code) {
    // Editar
    const idx = DB.productos.findIndex(p => p.code === code);
    if(idx !== -1) {
      DB.productos[idx] = { ...DB.productos[idx], name, cat, sku, precio: price, stock, imagen_url: img };
    }
  } else {
    // Nuevo
    const newCode = 'PROD-' + Math.floor(100 + Math.random() * 899);
    DB.productos.push({
      code: newCode, name, cat, sku, precio: price, stock, imagen_url: img || 'https://via.placeholder.com/150'
    });
  }

  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));
  alert(code ? 'Producto actualizado' : 'Producto creado');
  if(window.closeModal) window.closeModal('modal-product');
  renderGestionProductos();
}

export function editProduct(code) {
  const p = DB.productos.find(prod => prod.code === code);
  if(!p) return;

  document.getElementById('modal-product-title').textContent = 'Editar Producto';
  document.getElementById('edit-prod-code').value = p.code;
  document.getElementById('p-name').value = p.name;
  document.getElementById('p-cat').value = p.cat;
  document.getElementById('p-sku').value = p.sku;
  document.getElementById('p-price').value = p.precio;
  document.getElementById('p-stock').value = p.stock;
  document.getElementById('p-img').value = p.imagen_url;

  if(window.openModal) window.openModal('modal-product');
}

export function deleteProduct(code) {
  if(!confirm('¿Eliminar este producto del catálogo maestro?')) return;
  DB.productos = DB.productos.filter(p => p.code !== code);
  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));
  renderGestionProductos();
}
