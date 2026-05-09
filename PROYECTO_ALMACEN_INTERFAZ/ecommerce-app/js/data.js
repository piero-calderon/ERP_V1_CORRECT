/* ================================================================
   ecommerce-app/js/data.js — DATA BRIDGE
   Los datos viven en GEA_API.MOCK_STORE (shared/api-client.js).
   Este archivo expone el alias DB para compatibilidad.
   MIGRACIÓN: Cuando GEA_API.config.mode = 'rest', los datos
   vendrán del backend sin cambiar este archivo.
   ================================================================ */

/* DB es un proxy hacia GEA_API.MOCK_STORE */
const DB = (typeof GEA_API !== 'undefined')
  ? GEA_API.getStore()
  : {
      clientes: [], zonas: ['Z1','Z2','Z3','Z4','Z5'],
      pallets: [], boxes: [], productos: [], pedidos: [],
      detalle_pedido: [], usuarios: []
    };

/* Función de guardado (en modo mock persiste en localStorage via GEA_API) */
function saveDB() {
  if (typeof GEA_API !== 'undefined') GEA_API.getStore(); // ya persiste internamente
}
window.DB = DB;
window.saveDB = saveDB;
