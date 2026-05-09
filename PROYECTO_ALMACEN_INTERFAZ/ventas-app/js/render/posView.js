/* ============================================================
   posView.js — Lógica de Punto de Venta de Alta Velocidad
   ============================================================ */

let currentTicket = [];

export function renderPos() {
  const grid = document.getElementById('pos-products-grid');
  const catContainer = document.getElementById('pos-categories-container');
  const customerSelect = document.getElementById('pos-customer');
  
  if (!grid) return;

  // Renderizar Categorías
  const categories = ['Todos', ...new Set(DB.productos.map(p => p.cat))];
  catContainer.innerHTML = categories.map(cat => `
    <button class="badge ${cat === 'Todos' ? 'b-blue' : 'b-red'}" 
            style="border:none; cursor:pointer; padding: 8px 16px;" 
            onclick="filterByCategory('${cat}')">${cat}</button>
  `).join('');

  // Renderizar Clientes
  customerSelect.innerHTML = '<option value="">Cliente genérico (Venta al paso)</option>' + 
    DB.directorio_clientes.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');

  renderProducts(DB.productos);
}

function renderProducts(products) {
  const grid = document.getElementById('pos-products-grid');
  grid.innerHTML = products.map(p => `
    <div class="product-card" onclick="addToPosTicket('${p.code}')">
      <img src="${p.imagen_url}" class="product-img" alt="${p.name}">
      <div class="product-info">
        <h4>${p.name}</h4>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="product-price">$${(p.precio_descuento || p.precio).toFixed(2)}</span>
          <span class="product-stock">${p.stock} uni.</span>
        </div>
      </div>
    </div>
  `).join('');
}

export function filterPosProducts() {
  const query = document.getElementById('pos-search').value.toLowerCase();
  const filtered = DB.productos.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.sku.toLowerCase().includes(query) ||
    p.code.toLowerCase().includes(query)
  );
  renderProducts(filtered);
}

window.filterByCategory = (category) => {
  if (category === 'Todos') renderProducts(DB.productos);
  else renderProducts(DB.productos.filter(p => p.cat === category));
}

export function addToPosTicket(code) {
  const product = DB.productos.find(p => p.code === code);
  if (!product || product.stock <= 0) return;

  const existing = currentTicket.find(item => item.code === code);
  if (existing) {
    existing.qty++;
  } else {
    currentTicket.push({ ...product, qty: 1 });
  }
  updatePosTicket();
}

export function updatePosTicket() {
  const container = document.getElementById('pos-ticket-items');
  
  if (currentTicket.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text3); margin-top: 40px;">
        <i class="fa-solid fa-cart-shopping" style="font-size: 32px; margin-bottom: 12px; opacity: 0.2;"></i>
        <p style="font-size: 14px;">El ticket está vacío</p>
      </div>
    `;
    updateTotals(0);
    return;
  }

  container.innerHTML = currentTicket.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <span style="font-family: var(--mono); color: var(--green);">$${(item.precio_descuento || item.precio).toFixed(2)}</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="changeQty(${idx}, -1)">-</button>
        <span style="font-family: var(--mono); width: 20px; text-align: center;">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
        <i class="fa-solid fa-trash" style="color: var(--text3); cursor: pointer; font-size: 12px; margin-left: 8px;" onclick="changeQty(${idx}, -999)"></i>
      </div>
    </div>
  `).join('');

  const subtotal = currentTicket.reduce((acc, item) => acc + ((item.precio_descuento || item.precio) * item.qty), 0);
  updateTotals(subtotal);
}

window.changeQty = (idx, delta) => {
  currentTicket[idx].qty += delta;
  if (currentTicket[idx].qty <= 0) {
    currentTicket.splice(idx, 1);
  }
  updatePosTicket();
}

function updateTotals(subtotal) {
  const discountInput = document.getElementById('pos-discount-input');
  const discountVal = parseFloat(discountInput.value) || 0;
  const total = subtotal - discountVal;

  document.getElementById('pos-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('pos-discount').textContent = `-$${discountVal.toFixed(2)}`;
  document.getElementById('pos-total').textContent = `$${total.toFixed(2)}`;
}

export function processSale() {
  if (currentTicket.length === 0) return;

  const subtotal = currentTicket.reduce((acc, item) => acc + ((item.precio_descuento || item.precio) * item.qty), 0);
  const discount = parseFloat(document.getElementById('pos-discount-input').value) || 0;
  const total = subtotal - discount;
  const clientId = document.getElementById('pos-customer').value;
  const canal = document.getElementById('pos-channel').value;
  const payment = document.getElementById('pos-payment').value;

  const ventaId = 'V-' + (1000 + DB.ventas.length + 1);
  
  const nuevaVenta = {
    id: ventaId,
    cliente_id: clientId || null,
    usuario_id: 'juan@gea.com',
    canal: canal,
    metodo_pago: payment,
    subtotal: subtotal,
    descuento: discount,
    total: total,
    estado: 'pagado',
    fecha: new Date().toISOString()
  };

  // Registrar detalles y descontar stock
  currentTicket.forEach(item => {
    DB.detalle_venta.push({
      id: `DV-${ventaId}-${Math.random().toString(36).substr(2, 5)}`,
      venta_id: ventaId,
      producto_code: item.code,
      cantidad: item.qty,
      precio_unitario: item.precio_descuento || item.precio
    });

    const realProd = DB.productos.find(p => p.code === item.code);
    if(realProd) realProd.stock -= item.qty;
  });

  DB.ventas.push(nuevaVenta);
  localStorage.setItem('DB_GLOBAL', JSON.stringify(DB));

  alert(`Venta ${ventaId} procesada con éxito.\nTotal: $${total.toFixed(2)}`);
  
  currentTicket = [];
  document.getElementById('pos-discount-input').value = 0;
  updatePosTicket();
  renderPos();
}
