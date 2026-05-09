/* ================================================================
   ventas-app/js/data.js — DATA BRIDGE
   Alias DB → GEA_API.MOCK_STORE para compatibilidad.
   ================================================================ */

const DB = (typeof GEA_API !== 'undefined')
  ? GEA_API.getStore()
  : { productos: [], directorio_clientes: [], ventas: [], detalle_venta: [] };

window.DB = DB;
