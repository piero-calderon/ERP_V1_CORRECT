/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Reportes
   Moneda: Euros (€)
   ============================================================ */

const DB = {

  usuarios: [
    { name: 'Ana García',   email: 'ana@gea.com',    rol: 'Analista Senior', estado: 'Activo',   acceso: 'Hoy 08:00'   },
    { name: 'Carlos Ruiz',  email: 'carlos@gea.com', rol: 'Analista',        estado: 'Activo',   acceso: 'Hoy 07:50'   },
    { name: 'María López',  email: 'maria@gea.com',  rol: 'Asistente',       estado: 'Inactivo', acceso: 'Ayer 17:30'  },
  ],

  periodos: ['Enero 2025','Febrero 2025','Marzo 2025','Abril 2025','Mayo 2025'],

  /* ── VENTAS ─────────────────────────────────────────────── */
  ventas: [
    { mes: 'Ene', ingresos: 72000, meta: 70000, pedidos: 48, clientes: 22 },
    { mes: 'Feb', ingresos: 68000, meta: 70000, pedidos: 45, clientes: 20 },
    { mes: 'Mar', ingresos: 81000, meta: 75000, pedidos: 54, clientes: 28 },
    { mes: 'Abr', ingresos: 75000, meta: 75000, pedidos: 50, clientes: 24 },
    { mes: 'May', ingresos: 84320, meta: 80000, pedidos: 57, clientes: 31 },
  ],

  /* ── COMPRAS ────────────────────────────────────────────── */
  compras: [
    { mes: 'Ene', gasto: 52000, ordenes: 18, proveedores: 6 },
    { mes: 'Feb', gasto: 48000, ordenes: 15, proveedores: 5 },
    { mes: 'Mar', gasto: 61000, ordenes: 22, proveedores: 7 },
    { mes: 'Abr', gasto: 57000, ordenes: 19, proveedores: 6 },
    { mes: 'May', gasto: 64800, ordenes: 23, proveedores: 8 },
  ],

  /* ── PRODUCCIÓN ─────────────────────────────────────────── */
  produccion: [
    { mes: 'Ene', producido: 1150, meta: 1200, eficiencia: 95.8, rechazos: 23 },
    { mes: 'Feb', producido: 1280, meta: 1200, eficiencia: 106.7,rechazos: 18 },
    { mes: 'Mar', producido: 1400, meta: 1500, eficiencia: 93.3, rechazos: 31 },
    { mes: 'Abr', producido: 1550, meta: 1500, eficiencia: 103.3,rechazos: 15 },
    { mes: 'May', producido: 1390, meta: 1400, eficiencia: 99.3, rechazos: 20 },
  ],

  /* ── ALMACÉN ────────────────────────────────────────────── */
  almacen: [
    { mes: 'Ene', cajas: 320, despachos: 298, stock: 1280 },
    { mes: 'Feb', cajas: 290, despachos: 285, stock: 1240 },
    { mes: 'Mar', cajas: 410, despachos: 390, stock: 1300 },
    { mes: 'Abr', cajas: 380, despachos: 365, stock: 1248 },
    { mes: 'May', cajas: 350, despachos: 340, stock: 1210 },
  ],

  /* ── FINANCIERO ─────────────────────────────────────────── */
  financiero: [
    { mes: 'Ene', ingresos: 72000, egresos: 58000, utilidad: 14000 },
    { mes: 'Feb', ingresos: 68000, egresos: 55000, utilidad: 13000 },
    { mes: 'Mar', ingresos: 81000, egresos: 62000, utilidad: 19000 },
    { mes: 'Abr', ingresos: 75000, egresos: 60000, utilidad: 15000 },
    { mes: 'May', ingresos: 84320, egresos: 64800, utilidad: 19520 },
  ],

  /* ── KPIs GLOBALES ──────────────────────────────────────── */
  kpisGlobales: {
    ventasTotales:     380320,
    gastoCompras:      282800,
    unidadesProducidas: 6770,
    eficienciaMedia:    99.7,
    stockActual:        1210,
    cajasDespacho:      350,
  },

  /* ── REPORTES GUARDADOS ─────────────────────────────────── */
  reportesGuardados: [
    { id: 'RPT-001', nombre: 'Reporte Ventas Mayo 2025',     tipo: 'Ventas',      fecha: '01/05/2025', generado: 'Ana García',  estado: 'Generado', formato: 'PDF'  },
    { id: 'RPT-002', nombre: 'Balance Financiero Q1 2025',   tipo: 'Financiero',  fecha: '01/04/2025', generado: 'Carlos Ruiz', estado: 'Generado', formato: 'XLSX' },
    { id: 'RPT-003', nombre: 'Análisis Producción Abr 2025', tipo: 'Producción',  fecha: '30/04/2025', generado: 'Ana García',  estado: 'Generado', formato: 'PDF'  },
    { id: 'RPT-004', nombre: 'Reporte Compras Mayo 2025',    tipo: 'Compras',     fecha: '02/05/2025', generado: 'Carlos Ruiz', estado: 'Pendiente',formato: 'PDF'  },
    { id: 'RPT-005', nombre: 'KPIs Globales Ejecutivo',      tipo: 'Ejecutivo',   fecha: '03/05/2025', generado: 'Ana García',  estado: 'Pendiente',formato: 'PDF'  },
  ],

  tiposReporte: ['Ventas','Compras','Producción','Almacén','Financiero','Ejecutivo'],

};
