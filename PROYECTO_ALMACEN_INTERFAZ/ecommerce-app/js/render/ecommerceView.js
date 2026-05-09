/* ============================================================
   ecommerceView.js — Catálogo y Detalle de Producto
   ============================================================ */

export function renderEcommerce() {
  const grid = document.getElementById('ecommerce-products-grid');
  if (!grid) return;

  // Poblar filtro de categorías si está vacío
  const catFilter = document.getElementById('eco-cat-filter');
  if (catFilter && catFilter.options.length === 1) {
    const cats = [...new Set(DB.productos.map(p => p.cat))];
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = c;
      catFilter.appendChild(opt);
    });
  }

  // Leer filtros
  const term = (document.getElementById('eco-search-input')?.value || '').toLowerCase();
  const cat = document.getElementById('eco-cat-filter')?.value || '';
  const priceRange = document.getElementById('eco-price-filter')?.value || '';

  // Filtrar
  const filtrados = DB.productos.filter(p => {
    if (term && !p.name.toLowerCase().includes(term) && !p.sku.toLowerCase().includes(term)) return false;
    if (cat && p.cat !== cat) return false;
    if (priceRange) {
      const pr = p.precio_descuento || p.precio;
      if (priceRange === '0-50' && pr > 50) return false;
      if (priceRange === '50-100' && (pr <= 50 || pr > 100)) return false;
      if (priceRange === '100+' && pr <= 100) return false;
    }
    return true;
  });

  grid.innerHTML = '';
  if (filtrados.length === 0) {
    grid.innerHTML = '<div style="grid-column: 1/-1; padding: 40px; text-align: center; color: var(--text3);">No se encontraron productos.</div>';
    return;
  }

  filtrados.forEach(p => {
    const isSale = p.precio_descuento != null;
    const isLowStock = p.stock > 0 && p.stock <= 10;
    const isOut = p.stock === 0;

    const img = p.imagen_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';
    
    let badges = '';
    if (isSale) badges += `<div class="eco-badge sale">Oferta</div>`;
    if (isLowStock) badges += `<div class="eco-badge low-stock">Quedan ${p.stock}</div>`;
    if (isOut) badges += `<div class="eco-badge" style="background:var(--bg4); color:var(--text3)">Agotado</div>`;

    const prHtml = isSale 
      ? `<span class="eco-price">$${p.precio_descuento.toFixed(2)}</span><span class="eco-price-old">$${p.precio.toFixed(2)}</span>`
      : `<span class="eco-price">$${p.precio.toFixed(2)}</span>`;

    const btnHtml = isOut
      ? `<button class="eco-btn-add" disabled style="opacity:0.5; cursor:not-allowed">Sin Stock</button>`
      : `<button class="eco-btn-add" onclick="event.stopPropagation(); window.ecommerceAddToCart('${p.code}', 1)">Agregar al carrito</button>`;

    grid.innerHTML += `
      <div class="eco-card" onclick="window.viewProductDetail('${p.code}')">
        <div class="eco-card-img-wrap">
          <img src="${img}" class="eco-card-img" alt="${p.name}">
          <div class="eco-badge-container">${badges}</div>
        </div>
        <div class="eco-card-body">
          <div class="eco-card-cat">${p.cat}</div>
          <div class="eco-card-title">${p.name}</div>
          <div class="eco-card-price-row">${prHtml}</div>
          ${btnHtml}
        </div>
      </div>
    `;
  });
}

export function filterEcommerce() {
  renderEcommerce();
}

export function viewProductDetail(code) {
  const p = DB.productos.find(x => x.code === code);
  if (!p) return;

  const content = document.getElementById('eco-detail-content');
  const img = p.imagen_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80';
  const isSale = p.precio_descuento != null;
  const isOut = p.stock === 0;

  const prHtml = isSale 
    ? `<span class="eco-price" style="font-size:24px">$${p.precio_descuento.toFixed(2)}</span><span class="eco-price-old" style="font-size:16px">$${p.precio.toFixed(2)}</span>`
    : `<span class="eco-price" style="font-size:24px">$${p.precio.toFixed(2)}</span>`;

  let timerHtml = '';
  if (isSale) {
    timerHtml = `
      <div class="eco-sale-timer-wrap">
        <div class="eco-sale-seo">⚡ ¡Oferta Flash! Termina en:</div>
        <div class="eco-sale-timer">
           <div class="eco-time-box"><span id="det-hr">11</span><small>HRS</small></div>
           <span class="eco-time-sep">:</span>
           <div class="eco-time-box"><span id="det-min">59</span><small>MIN</small></div>
           <span class="eco-time-sep">:</span>
           <div class="eco-time-box"><span id="det-sec">59</span><small>SEC</small></div>
        </div>
      </div>
    `;
  }

  content.innerHTML = `
    <div class="eco-detail-container">
      <div class="eco-detail-gallery">
        <img src="${img}" alt="${p.name}">
      </div>
      <div class="eco-detail-info">
        <div class="eco-detail-cat">${p.cat} • ${p.sku}</div>
        <h1 class="eco-detail-title">${p.name}</h1>
        <div class="eco-card-price-row" style="margin-top:0; margin-bottom: ${isSale ? '12px' : '24px'};">${prHtml}</div>
        
        ${timerHtml}
        
        <p class="eco-detail-desc">${p.descripcion}</p>
        
        <div style="display:flex; gap: 24px; margin-bottom: 24px;">
          <div>
            <div style="font-size:11px; color:var(--text3); margin-bottom:4px; text-transform:uppercase;">Stock Disponible</div>
            <div style="font-size:14px; color:${isOut ? 'var(--red)' : 'var(--green)'}; font-weight:600;">${p.stock} unidades</div>
          </div>
          <div>
            <div style="font-size:11px; color:var(--text3); margin-bottom:4px; text-transform:uppercase;">Peso</div>
            <div style="font-size:14px; font-weight:500;">${p.peso} kg</div>
          </div>
        </div>

        <div style="margin-top: auto;">
          <div style="font-size:11px; color:var(--text3); margin-bottom:8px; text-transform:uppercase;">Cantidad</div>
          <div class="eco-qty-selector">
            <button class="eco-qty-btn" onclick="updateDetailQty(-1)" ${isOut ? 'disabled' : ''}>-</button>
            <input type="text" class="eco-qty-input" id="det-qty" value="${isOut ? 0 : 1}" readonly>
            <button class="eco-qty-btn" onclick="updateDetailQty(1, ${p.stock})" ${isOut ? 'disabled' : ''}>+</button>
          </div>
          
          <button class="btn btn-primary" style="width:100%; padding: 14px; font-size:14px; justify-content:center;" 
            onclick="addDetailToCart('${p.code}')" ${isOut ? 'disabled' : ''}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 2h3l2 8h6l2-6H5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="13" r="1.5"/><circle cx="12" cy="13" r="1.5"/></svg>
            ${isOut ? 'Agotado' : 'Añadir al carrito'}
          </button>
        </div>
      </div>
    </div>
  `;

  // Navigate to product detail page
  window.showPage('producto', null);

  // Inicializar timer si es oferta
  if (window.detailTimerInterval) clearInterval(window.detailTimerInterval);

  if (isSale) {
    const timerKey = 'TIMER_' + p.code;
    let endTime = parseInt(localStorage.getItem(timerKey));
    const now = Date.now();
    
    // Reiniciar temporizador de 12 horas si ya expiró o no existe
    if (!endTime || endTime < now) {
      endTime = now + 12 * 60 * 60 * 1000;
      localStorage.setItem(timerKey, endTime);
    }

    const updateTimer = () => {
      const diff = endTime - Date.now();
      if (diff <= 0) {
        clearInterval(window.detailTimerInterval);
        return;
      }
      const hr = Math.floor(diff / (1000 * 60 * 60));
      const min = Math.floor((diff / (1000 * 60)) % 60);
      const sec = Math.floor((diff / 1000) % 60);
      
      const elHr = document.getElementById('det-hr');
      const elMin = document.getElementById('det-min');
      const elSec = document.getElementById('det-sec');
      
      if (elHr) elHr.textContent = hr.toString().padStart(2, '0');
      if (elMin) elMin.textContent = min.toString().padStart(2, '0');
      if (elSec) elSec.textContent = sec.toString().padStart(2, '0');
    };

    updateTimer(); // ejecutar de inmediato
    window.detailTimerInterval = setInterval(updateTimer, 1000);
  }
}

// Global exposure
window.filterEcommerce = filterEcommerce;
window.viewProductDetail = viewProductDetail;

window.updateDetailQty = function(delta, max) {
  const inp = document.getElementById('det-qty');
  if(!inp) return;
  let v = parseInt(inp.value) + delta;
  if(v < 1) v = 1;
  if(max && v > max) {
    window.showToast('Stock máximo alcanzado', 'error');
    v = max;
  }
  inp.value = v;
};

window.addDetailToCart = function(code) {
  const qty = parseInt(document.getElementById('det-qty').value);
  window.ecommerceAddToCart(code, qty);
};

window.ecommerceAddToCart = function(code, qty) {
  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  const prod = DB.productos.find(x => x.code === code);
  if (!prod) return;

  const existing = cart.find(x => x.code === code);
  const newQty = existing ? existing.qty + qty : qty;

  if (newQty > prod.stock) {
    window.showToast('No hay suficiente stock', 'error');
    return;
  }

  if (existing) {
    existing.qty = newQty;
  } else {
    cart.push({ code, qty });
  }

  localStorage.setItem('ECOMMERCE_CART', JSON.stringify(cart));
  
  if (typeof window.showCartPopup === 'function') {
    window.showCartPopup(prod, qty);
  } else {
    window.showToast('Producto añadido al carrito', 'success');
  }

  if (typeof window.renderCart === 'function') window.renderCart();
};

window.showCartPopup = function(prod, qtyAdded) {
  let popup = document.getElementById('eco-cart-popup');
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'eco-cart-popup';
    popup.className = 'eco-cart-popup';
    document.body.appendChild(popup);
  }
  
  let cart = JSON.parse(localStorage.getItem('ECOMMERCE_CART') || '[]');
  let totalItems = cart.reduce((acc, x) => acc + x.qty, 0);
  let subtotal = 0;
  cart.forEach(item => {
    const p = DB.productos.find(x => x.code === item.code);
    if(p) subtotal += (p.precio_descuento || p.precio) * item.qty;
  });

  const img = prod.imagen_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&q=80';

  popup.innerHTML = `
    <div class="eco-popup-header">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--green)"><path d="M14 4l-8 8-4-4"/></svg>
      Agregado al carrito
    </div>
    <div class="eco-popup-body">
      <img src="${img}" alt="${prod.name}">
      <div>
        <div class="eco-popup-title">${prod.name}</div>
        <div class="eco-popup-qty">Cantidad agregada: ${qtyAdded}</div>
      </div>
    </div>
    <div class="eco-popup-footer">
      <div style="font-size:12px; color:var(--text2)">
        Subtotal (${totalItems} items): <span style="font-family:var(--mono); color:var(--text); font-weight:600">$${subtotal.toFixed(2)}</span>
      </div>
      <button class="btn btn-primary btn-sm" onclick="showPage('cart', document.querySelector('[onclick*=\\\'cart\\\']')); document.getElementById('eco-cart-popup').classList.remove('show');">Ver Carrito</button>
    </div>
  `;

  // Forzar reflow para animación
  popup.classList.remove('show');
  void popup.offsetWidth;
  popup.classList.add('show');
  
  if (window.cartPopupTimeout) clearTimeout(window.cartPopupTimeout);
  window.cartPopupTimeout = setTimeout(() => {
    popup.classList.remove('show');
  }, 5000);
};

// Social Proof: Ventas simuladas cada 30 segundos
window.startFakeSales = function() {
  if (window.fakeSalesInterval) return;
  
  const cities = ['Lima', 'Arequipa', 'Trujillo', 'Cusco', 'Piura', 'Chiclayo', 'Ica', 'Tacna'];
  const names = ['Carlos M.', 'Ana R.', 'Luis P.', 'María G.', 'Jorge T.', 'Lucía F.', 'Fernando S.', 'Sofía V.'];

  window.fakeSalesInterval = setInterval(() => {
    const prods = DB.productos.filter(p => p.stock > 0);
    if (prods.length === 0) return;
    const p = prods[Math.floor(Math.random() * prods.length)];
    
    const city = cities[Math.floor(Math.random() * cities.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    const timeAgo = Math.floor(Math.random() * 15) + 1; // 1 a 15 min

    let popup = document.getElementById('eco-sale-popup');
    if (!popup) {
      popup = document.createElement('div');
      popup.id = 'eco-sale-popup';
      popup.className = 'eco-cart-popup'; 
      popup.style.bottom = '24px';
      popup.style.left = '24px';
      popup.style.right = 'auto';
      popup.style.zIndex = '10000'; // Asegurar que flote sobre el sidebar
      document.body.appendChild(popup);
    }
    
    const img = p.imagen_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&q=80';

    popup.innerHTML = `
      <div class="eco-popup-header" style="background:var(--bluebg); color:var(--blue); border-color:rgba(74, 158, 255, 0.2);">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="7"/><path d="M5 8l2 2 4-4"/></svg>
        Alguien acaba de comprar
      </div>
      <div class="eco-popup-body">
        <img src="${img}" alt="${p.name}">
        <div>
          <div class="eco-popup-title">${p.name}</div>
          <div class="eco-popup-qty">${name} de ${city}</div>
        </div>
      </div>
      <div class="eco-popup-footer" style="padding: 10px 16px; background:transparent;">
        <div style="font-size:11px; color:var(--text3)">Hace ${timeAgo} minuto${timeAgo>1?'s':''}</div>
        <div style="font-size:11px; color:var(--green); display:flex; align-items:center; gap:4px;">
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="8" r="4"/></svg> Compra verificada
        </div>
      </div>
    `;

    popup.classList.remove('show');
    void popup.offsetWidth;
    popup.classList.add('show');
    
    if (window.salePopupTimeout) clearTimeout(window.salePopupTimeout);
    window.salePopupTimeout = setTimeout(() => {
      popup.classList.remove('show');
    }, 6000);
    
  }, 30000);
};

// Iniciar simulador de ventas
window.startFakeSales();
