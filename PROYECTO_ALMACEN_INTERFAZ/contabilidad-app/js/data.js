/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Contabilidad
   ============================================================ */

const DB = {

  ejercicio: '2025',

  planCuentas: [
    { codigo: '1011', nombre: 'Caja MN',                        tipo: 'Activo',   saldo: 12500.00,  nivel: 4 },
    { codigo: '1012', nombre: 'Caja ME',                        tipo: 'Activo',   saldo:  3200.00,  nivel: 4 },
    { codigo: '1041', nombre: 'Cuentas corrientes MN',          tipo: 'Activo',   saldo: 84320.00,  nivel: 4 },
    { codigo: '1042', nombre: 'Cuentas corrientes ME',          tipo: 'Activo',   saldo: 22100.00,  nivel: 4 },
    { codigo: '1211', nombre: 'Facturas por cobrar',            tipo: 'Activo',   saldo: 48600.00,  nivel: 4 },
    { codigo: '1401', nombre: 'Mercaderías',                    tipo: 'Activo',   saldo: 65000.00,  nivel: 4 },
    { codigo: '3311', nombre: 'Capital social',                 tipo: 'Patrimonio',saldo:150000.00, nivel: 4 },
    { codigo: '4011', nombre: 'IGV — Cuenta propia',            tipo: 'Pasivo',   saldo:  9800.00,  nivel: 4 },
    { codigo: '4021', nombre: 'Renta de 3ra categoría',         tipo: 'Pasivo',   saldo:  4500.00,  nivel: 4 },
    { codigo: '4111', nombre: 'Remuneraciones por pagar',       tipo: 'Pasivo',   saldo: 28000.00,  nivel: 4 },
    { codigo: '4212', nombre: 'Emitidas',                       tipo: 'Pasivo',   saldo: 31500.00,  nivel: 4 },
    { codigo: '5011', nombre: 'Ventas',                         tipo: 'Ingreso',  saldo: 96000.00,  nivel: 4 },
    { codigo: '5211', nombre: 'Descuentos concedidos',          tipo: 'Ingreso',  saldo:  1200.00,  nivel: 4 },
    { codigo: '6011', nombre: 'Mercaderías',                    tipo: 'Egreso',   saldo: 52000.00,  nivel: 4 },
    { codigo: '6271', nombre: 'Servicios de terceros',          tipo: 'Egreso',   saldo:  8400.00,  nivel: 4 },
    { codigo: '6281', nombre: 'Remuneraciones',                 tipo: 'Egreso',   saldo: 28000.00,  nivel: 4 },
    { codigo: '6411', nombre: 'IGV',                            tipo: 'Egreso',   saldo:  9800.00,  nivel: 4 },
  ],

  asientos: [
    {
      id: 'AST-001', fecha: '01/05/2025', glosa: 'Venta mercadería a Cliente A — Fact. 001-0025',
      tipo: 'Venta', estado: 'Contabilizado', usuario: 'Ana García',
      partidas: [
        { cuenta: '1211', debe: 5900.00, haber: 0 },
        { cuenta: '5011', debe: 0,       haber: 5000.00 },
        { cuenta: '4011', debe: 0,       haber: 900.00 },
      ]
    },
    {
      id: 'AST-002', fecha: '02/05/2025', glosa: 'Compra mercadería a Proveedor B — OC-0003',
      tipo: 'Compra', estado: 'Contabilizado', usuario: 'Carlos Ruiz',
      partidas: [
        { cuenta: '6011', debe: 8100.00, haber: 0 },
        { cuenta: '6411', debe: 1458.00, haber: 0 },
        { cuenta: '4212', debe: 0,       haber: 9558.00 },
      ]
    },
    {
      id: 'AST-003', fecha: '03/05/2025', glosa: 'Planilla mayo 2025',
      tipo: 'Planilla', estado: 'Contabilizado', usuario: 'Ana García',
      partidas: [
        { cuenta: '6281', debe: 28000.00, haber: 0 },
        { cuenta: '4111', debe: 0,        haber: 28000.00 },
      ]
    },
    {
      id: 'AST-004', fecha: '04/05/2025', glosa: 'Venta mercadería a Cliente C — Fact. 001-0026',
      tipo: 'Venta', estado: 'Borrador', usuario: 'Ana García',
      partidas: [
        { cuenta: '1211', debe: 2360.00, haber: 0 },
        { cuenta: '5011', debe: 0,       haber: 2000.00 },
        { cuenta: '4011', debe: 0,       haber: 360.00 },
      ]
    },
    {
      id: 'AST-005', fecha: '02/05/2025', glosa: 'Servicios de mantenimiento — Recibo 005',
      tipo: 'Gasto', estado: 'Contabilizado', usuario: 'Carlos Ruiz',
      partidas: [
        { cuenta: '6271', debe: 1500.00, haber: 0 },
        { cuenta: '6411', debe:  270.00, haber: 0 },
        { cuenta: '1041', debe: 0,       haber: 1770.00 },
      ]
    },
  ],

  comprobantes: [
    { id: 'FAC-0025', tipo: 'Factura',       fecha: '01/05/2025', cliente: 'Cliente A', ruc: '20456789012', gravado: 5000.00, igv: 900.00,  total: 5900.00,  estado: 'Emitida',   asiento: 'AST-001' },
    { id: 'FAC-0026', tipo: 'Factura',       fecha: '04/05/2025', cliente: 'Cliente C', ruc: '20111222333', gravado: 2000.00, igv: 360.00,  total: 2360.00,  estado: 'Borrador',  asiento: 'AST-004' },
    { id: 'BOL-0040', tipo: 'Boleta',        fecha: '03/05/2025', cliente: 'Consumidor final', ruc: '—',    gravado:  500.00, igv:  90.00,  total:  590.00,  estado: 'Emitida',   asiento: '' },
    { id: 'NC-0003',  tipo: 'Nota de Crédito',fecha:'02/05/2025', cliente: 'Cliente B', ruc: '20222333444', gravado: 200.00,  igv:  36.00,  total:  236.00,  estado: 'Emitida',   asiento: '' },
    { id: 'FAC-0027', tipo: 'Factura',       fecha: '05/05/2025', cliente: 'Cliente D', ruc: '20999888777', gravado: 3500.00, igv: 630.00,  total: 4130.00,  estado: 'Anulada',   asiento: '' },
  ],

  cuentasPorCobrar: [
    { id: 'CXC-001', cliente: 'Cliente A', comprobante: 'FAC-0025', emision: '01/05/2025', vencimiento: '31/05/2025', monto: 5900.00, pagado: 0,       saldo: 5900.00, estado: 'Pendiente' },
    { id: 'CXC-002', cliente: 'Cliente B', comprobante: 'FAC-0018', emision: '15/04/2025', vencimiento: '15/05/2025', monto: 3540.00, pagado: 3540.00, saldo: 0,       estado: 'Cobrado'   },
    { id: 'CXC-003', cliente: 'Cliente D', comprobante: 'FAC-0020', emision: '10/04/2025', vencimiento: '10/05/2025', monto: 8260.00, pagado: 4000.00, saldo: 4260.00, estado: 'Parcial'   },
    { id: 'CXC-004', cliente: 'Cliente E', comprobante: 'FAC-0012', emision: '01/03/2025', vencimiento: '01/04/2025', monto: 2950.00, pagado: 0,       saldo: 2950.00, estado: 'Vencido'   },
  ],

  cuentasPorPagar: [
    { id: 'CXP-001', proveedor: 'Distribuidora Nacional SAC', comprobante: 'OC-0003', emision: '28/04/2025', vencimiento: '12/06/2025', monto: 9558.00, pagado: 0,       saldo: 9558.00, estado: 'Pendiente' },
    { id: 'CXP-002', proveedor: 'Metales del Norte SRL',       comprobante: 'OC-0006', emision: '25/04/2025', vencimiento: '10/06/2025', monto: 1760.00, pagado: 1760.00, saldo: 0,       estado: 'Pagado'    },
    { id: 'CXP-003', proveedor: 'Distribuidora Nacional SAC',  comprobante: 'OC-0001', emision: '01/05/2025', vencimiento: '31/05/2025', monto:  865.00, pagado: 0,       saldo:  865.00, estado: 'Vencido'   },
  ],

  balanceMensual: [
    { mes: 'Ene', ingresos: 72000, egresos: 58000 },
    { mes: 'Feb', ingresos: 68000, egresos: 55000 },
    { mes: 'Mar', ingresos: 81000, egresos: 62000 },
    { mes: 'Abr', ingresos: 75000, egresos: 60000 },
    { mes: 'May', ingresos: 84320, egresos: 64800 },
  ],

  usuarios: [
    { name: 'Ana García',   email: 'ana@gea.com',    rol: 'Contador General', estado: 'Activo',   acceso: 'Hoy 08:00'   },
    { name: 'Carlos Ruiz',  email: 'carlos@gea.com', rol: 'Asistente Contable', estado: 'Activo', acceso: 'Hoy 07:50'   },
    { name: 'María López',  email: 'maria@gea.com',  rol: 'Auxiliar',         estado: 'Inactivo', acceso: 'Ayer 17:30'  },
  ],

  periodos: ['Enero 2025','Febrero 2025','Marzo 2025','Abril 2025','Mayo 2025'],
  tiposAsiento: ['Venta','Compra','Planilla','Gasto','Ajuste','Apertura','Cierre'],
  tiposComprobante: ['Factura','Boleta','Nota de Crédito','Nota de Débito','Recibo'],

};
