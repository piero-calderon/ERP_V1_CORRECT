/* ============================================================
   js/modules/cart.js — Lógica del Carrito de Compras
   ============================================================ */

let cart = [];

/**
 * Carga el carrito desde localStorage
 */
export function loadCart() {
    const saved = localStorage.getItem('gea_ecommerce_cart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
        } catch (e) {
            cart = [];
        }
    }
    return cart;
}

/**
 * Guarda el carrito en localStorage
 */
export function saveCart() {
    localStorage.setItem('gea_ecommerce_cart', JSON.stringify(cart));
}

/**
 * Obtiene el estado actual del carrito
 */
export function getCart() {
    return cart;
}

/**
 * Agrega un producto al carrito
 * @param {Object} product 
 * @param {number} quantity 
 */
export function addToCart(product, quantity = 1) {
    const dbProd = window.DB.productos.find(p => p.code === product.code);
    if (!dbProd) return { success: false, msg: 'Producto no encontrado' };

    const existingItem = cart.find(item => item.product.code === product.code);
    const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

    if (newQuantity > dbProd.stock) {
        return { success: false, msg: 'Stock insuficiente para esa cantidad' };
    }

    if (existingItem) {
        existingItem.quantity = newQuantity;
    } else {
        cart.push({ product, quantity });
    }
    
    saveCart();
    return { success: true, msg: 'Producto agregado al carrito' };
}

/**
 * Actualiza la cantidad de un producto en el carrito
 * @param {string} code 
 * @param {number} quantity 
 */
export function updateCartQuantity(code, quantity) {
    const item = cart.find(i => i.product.code === code);
    if (!item) return { success: false, msg: 'Item no encontrado en el carrito' };

    const dbProd = window.DB.productos.find(p => p.code === code);
    if (!dbProd) return { success: false, msg: 'Producto no encontrado en inventario' };

    if (quantity > dbProd.stock) {
        return { success: false, msg: 'Stock insuficiente' };
    }

    if (quantity <= 0) {
        removeFromCart(code);
    } else {
        item.quantity = quantity;
        saveCart();
    }
    return { success: true, msg: 'Cantidad actualizada' };
}

/**
 * Elimina un producto del carrito
 * @param {string} code 
 */
export function removeFromCart(code) {
    cart = cart.filter(i => i.product.code !== code);
    saveCart();
}

/**
 * Vacía el carrito
 */
export function clearCart() {
    cart = [];
    saveCart();
}

/**
 * Procesa la compra del carrito actual
 */
export function checkout() {
    if (cart.length === 0) return { success: false, msg: 'El carrito está vacío' };

    // Validar stock una última vez
    for (const item of cart) {
        const dbProd = window.DB.productos.find(p => p.code === item.product.code);
        if (!dbProd || dbProd.stock < item.quantity) {
            return { success: false, msg: `Stock insuficiente para ${item.product.name}` };
        }
    }

    // Reducir stock en la DB
    for (const item of cart) {
        const dbProd = window.DB.productos.find(p => p.code === item.product.code);
        dbProd.stock -= item.quantity;
        if (dbProd.stock === 0) dbProd.estado = 'Sin stock';
        else if (dbProd.stock < 15) dbProd.estado = 'Stock bajo';
    }

    // Identificar usuario actual
    let clienteName = 'Cliente E-commerce';
    const sessionData = localStorage.getItem('gea_session_user');
    if (sessionData) {
        const user = JSON.parse(sessionData);
        clienteName = user.name;
    }

    // Generar ID de pedido (simplificado)
    const nextNum = window.DB.pedidos.length + 1001;
    const orderId = 'ORD-' + nextNum;
    
    // Calcular totales
    const totalProds = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Fecha en formato dd/mm/yyyy
    const now = new Date();
    const dateStr = now.toLocaleDateString('es-PE');

    // Crear nuevo pedido
    const newOrder = {
        id: orderId,
        cliente: clienteName,
        fecha: dateStr,
        estado: 'Pendiente',
        prods: totalProds,
        cajas: Math.ceil(totalProds / 10) // Simulación de cajas
    };

    window.DB.pedidos.push(newOrder);

    // Refrescar vistas globales del sistema si están disponibles
    if (typeof window.renderAll === 'function') window.renderAll();
    if (typeof window.updateNotifDot === 'function') window.updateNotifDot();

    clearCart();

    return { success: true, msg: `Compra exitosa. Pedido ${orderId} generado.` };
}

/**
 * Obtiene el historial de pedidos del usuario logueado
 */
export function getOrderHistory() {
    let clienteName = 'Cliente E-commerce';
    const sessionData = localStorage.getItem('gea_session_user');
    if (sessionData) {
        const user = JSON.parse(sessionData);
        clienteName = user.name;
    }
    // Filtrar pedidos que pertenecen a este usuario
    return window.DB.pedidos.filter(p => p.cliente === clienteName);
}
