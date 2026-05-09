/* ============================================================
   cartView.js — Carrito, Checkout y Pedidos
   ============================================================ */

export function renderCart() {
  const cartBody = document.getElementById('cart-table-body');
  const countSpan = document.getElementById('cart-total-items');
  const subtotalVal = document.getElementById('cart-subtotal-val');
  const taxVal = document.getElementById('cart-tax-val');
  const totalVal = document.getElementById('cart-total-val');
  const btnCheckout = document.getElementById('btn-go-checkout');
  
  if (!cartBody) return;

  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  
  cartBody.innerHTML = '';
  let totalItems = 0;
  let subtotal = 0;

  if (cart.length === 0) {
    cartBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 30px;">Tu carrito está vacío.</td></tr>';
    countSpan.textContent = '0';
    subtotalVal.textContent = '$0.00';
    taxVal.textContent = '$0.00';
    totalVal.textContent = '$0.00';
    if(btnCheckout) btnCheckout.disabled = true;
    renderPedidos();
    return;
  }

  if(btnCheckout) btnCheckout.disabled = false;

  cart.forEach((item, index) => {
    const prod = DB.productos.find(x => x.code === item.code);
    if (!prod) return; // si ya no existe en DB

    const pr = prod.precio_descuento || prod.precio;
    const rowTotal = pr * item.qty;
    totalItems += item.qty;
    subtotal += rowTotal;

    const img = prod.imagen_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&q=80';

    cartBody.innerHTML += `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${img}" style="width:40px; height:40px; border-radius:6px; object-fit:cover; background:var(--bg3);">
            <div>
              <div style="font-weight:500; color:var(--text)">${prod.name}</div>
              <div style="font-size:10px; color:var(--text3)">${prod.sku} • Stock: ${prod.stock}</div>
            </div>
          </div>
        </td>
        <td style="font-family:var(--mono)">$${pr.toFixed(2)}</td>
        <td>
          <div class="eco-qty-selector" style="margin:0">
            <button class="eco-qty-btn" style="width:24px; height:24px" onclick="updateCartItemQty('${item.code}', -1)">-</button>
            <input type="text" class="eco-qty-input" style="width:30px; font-size:12px;" value="${item.qty}" readonly>
            <button class="eco-qty-btn" style="width:24px; height:24px" onclick="updateCartItemQty('${item.code}', 1)">+</button>
          </div>
        </td>
        <td style="font-family:var(--mono); font-weight:600;">$${rowTotal.toFixed(2)}</td>
        <td>
          <button class="action-btn" style="color:var(--red)" onclick="removeCartItem('${item.code}')">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 8v4M10 8v4M3 4l1 9a2 2 0 002 2h4a2 2 0 002-2l1-9"/></svg>
          </button>
        </td>
      </tr>
    `;
  });

  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  countSpan.textContent = totalItems;
  subtotalVal.textContent = `$${subtotal.toFixed(2)}`;
  taxVal.textContent = `$${tax.toFixed(2)}`;
  totalVal.textContent = `$${total.toFixed(2)}`;

  renderPedidos();
}

export function goToCheckout() {
  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  if(cart.length === 0) return;

  const chkList = document.getElementById('chk-items-list');
  const chkWeight = document.getElementById('chk-weight');
  const chkTotal = document.getElementById('chk-total-val');
  
  if(!chkList) return;

  chkList.innerHTML = '';
  let subtotal = 0;
  let totalWeight = 0;

  cart.forEach((item) => {
    const prod = DB.productos.find(x => x.code === item.code);
    if (!prod) return;
    const pr = prod.precio_descuento || prod.precio;
    subtotal += (pr * item.qty);
    totalWeight += (prod.peso * item.qty);

    chkList.innerHTML += `
      <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
        <span style="color:var(--text2)">${item.qty}x ${prod.name}</span>
        <span style="font-family:var(--mono); color:var(--text)">$${(pr * item.qty).toFixed(2)}</span>
      </div>
    `;
  });

  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  chkWeight.textContent = `${totalWeight.toFixed(2)} kg`;
  chkTotal.textContent = `$${total.toFixed(2)}`;

  // Autocompletar datos del usuario logueado si existen
  const userStr = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if(userStr) {
    const user = JSON.parse(userStr);
    document.getElementById('chk-name').value = user.nombre || user.name || '';
  }

  window.showPage('checkout', null);
}

export function processCheckout() {
  const name = document.getElementById('chk-name').value.trim();
  const phone = document.getElementById('chk-phone').value.trim();
  const address = document.getElementById('chk-address').value.trim();
  const paymentMethod = document.querySelector('input[name="payment_method"]:checked').value;

  if(!name || !phone || !address) {
    window.showToast('Por favor, completa todos los datos de envío', 'error');
    return;
  }

  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  if(cart.length === 0) return;

  // Verify stock again
  for(let item of cart) {
    const prod = DB.productos.find(x => x.code === item.code);
    if(item.qty > prod.stock) {
      window.showToast(`Stock insuficiente para ${prod.name}`, 'error');
      window.showPage('cart', document.querySelector('[onclick*=\'cart\']'));
      return;
    }
  }

  // Create Order
  let subtotal = 0;
  let totalWeight = 0;
  const newOrderId = 'ORD-' + (1000 + Math.floor(Math.random()*9000));
  
  cart.forEach(item => {
    const prod = DB.productos.find(x => x.code === item.code);
    const pr = prod.precio_descuento || prod.precio;
    subtotal += (pr * item.qty);
    totalWeight += (prod.peso * item.qty);

    // Deduct stock
    prod.stock -= item.qty;
    if(prod.stock === 0) prod.estado = 'Sin stock';
    else if(prod.stock <= 10) prod.estado = 'Stock bajo';

    // Create detalle
    DB.detalle_pedido.push({
      id: `DET-${newOrderId}-${Math.floor(Math.random()*1000)}`,
      pedido_id: newOrderId,
      producto_id: prod.code,
      cantidad: item.qty,
      precio_unitario: pr
    });
  });

  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const userStr = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  const email = userStr ? JSON.parse(userStr).email : 'guest@gea.com';

  const newOrder = {
    id: newOrderId,
    usuario_id: email,
    cliente: name,
    telefono: phone,
    direccion: address,
    metodo_pago: paymentMethod,
    fecha: new Date().toLocaleDateString('es-PE'),
    estado: 'pendiente',
    total: total,
    prods: cart.reduce((acc, x) => acc + x.qty, 0),
    peso_total: totalWeight,
    tipo_paquete: totalWeight > 5 ? 'caja_grande' : (totalWeight > 1 ? 'caja_pequena' : 'sobre')
  };

  DB.pedidos.unshift(newOrder); // Add to beginning

  // Clear cart
  localStorage.setItem('ECOMMERCE_CART', '[]');
  
  window.showToast(`Pedido ${newOrderId} generado con éxito`, 'success');
  window.showPage('pedidos', document.querySelector('[onclick*=\'pedidos\']'));
  
  if (typeof window.renderEcommerce === 'function') window.renderEcommerce();
  renderCart();
  renderPedidos();
}

export function renderPedidos() {
  const t = document.getElementById('history-table-body');
  if(!t) return;

  const userStr = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  const email = userStr ? JSON.parse(userStr).email : 'juan@gea.com';

  // Solo mostrar pedidos del usuario actual, o todos si no hay distinción estricta
  // Por el momento mostramos los que tengan un 'total' asignado (los nuevos del ecommerce)
  const misPedidos = DB.pedidos.filter(p => p.total !== undefined);

  t.innerHTML = '';
  if (misPedidos.length === 0) {
    t.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 30px;">No tienes pedidos recientes.</td></tr>';
    return;
  }

  misPedidos.forEach(p => {
    let badgeClass = 'b-gray';
    let estadoLabel = 'Pendiente';
    
    if(p.estado === 'en_proceso') { badgeClass = 'b-blue'; estadoLabel = 'En proceso'; }
    if(p.estado === 'pagado') { badgeClass = 'b-purple'; estadoLabel = 'Pagado'; }
    if(p.estado === 'enviado') { badgeClass = 'b-amber'; estadoLabel = 'Enviado'; }
    if(p.estado === 'entregado') { badgeClass = 'b-green'; estadoLabel = 'Entregado'; }
    if(p.estado === 'pendiente') { badgeClass = 'b-red'; estadoLabel = 'Pendiente'; }

    t.innerHTML += `
      <tr>
        <td style="font-weight:600; font-family:var(--mono); color:var(--text)">${p.id}</td>
        <td>${p.fecha}</td>
        <td><span class="badge ${badgeClass}">${estadoLabel}</span></td>
        <td style="font-family:var(--mono); font-weight:600;">$${(p.total || 0).toFixed(2)}</td>
        <td>${p.prods} items</td>
      </tr>
    `;
  });
}

// Exposiciones globales
window.updateCartItemQty = function(code, delta) {
  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  const prod = DB.productos.find(x => x.code === code);
  let item = cart.find(x => x.code === code);
  if(!item || !prod) return;

  let newQty = item.qty + delta;
  if(newQty < 1) newQty = 1;
  if(newQty > prod.stock) {
    window.showToast('Stock máximo alcanzado', 'error');
    newQty = prod.stock;
  }
  item.qty = newQty;
  localStorage.setItem('ECOMMERCE_CART', JSON.stringify(cart));
  renderCart();
};

window.removeCartItem = function(code) {
  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  cart = cart.filter(x => x.code !== code);
  localStorage.setItem('ECOMMERCE_CART', JSON.stringify(cart));
  renderCart();
};

window.goToCheckout = goToCheckout;
window.processCheckout = processCheckout;
