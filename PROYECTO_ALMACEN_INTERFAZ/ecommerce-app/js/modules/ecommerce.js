/* ============================================================
   js/modules/ecommerce.js — Lógica de E-commerce
   ============================================================ */

/**
 * Obtiene todos los productos de la base de datos (DB global)
 * @returns {Array} Array de productos
 */
export function getProducts() {
    // Retornamos los productos directamente de la DB global cargada en data.js
    return window.DB ? window.DB.productos : [];
}

/**
 * Obtiene un producto específico por su código
 * @param {string} code 
 * @returns {Object|undefined} Producto o undefined
 */
export function getProductByCode(code) {
    const products = getProducts();
    return products.find(p => p.code === code);
}
