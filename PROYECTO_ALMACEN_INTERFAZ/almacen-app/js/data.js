/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Almacén
   ============================================================ */

const DB = {

  clientes: ['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D'],

  zonas: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],

  pallets: [
    { id: 'PAL-001', fecha: '23/04/2025', llegada: '08:15', fin: '09:45', tipo: 'EUR/EPAL', eur: 1250, epal: 870,  asig: 1860, dev: 980,  estado: 'Completado', op: 'Juan Pérez',  nota: '' },
    { id: 'PAL-002', fecha: '22/04/2025', llegada: '07:50', fin: '09:10', tipo: 'EUR',      eur:  980, epal:   0,  asig: 1420, dev: 750,  estado: 'Completado', op: 'María López', nota: 'Daño en palet 3' },
    { id: 'PAL-003', fecha: '21/04/2025', llegada: '08:30', fin: '10:00', tipo: 'EPAL',     eur:    0, epal: 1100, asig: 1600, dev: 820,  estado: 'Completado', op: 'Carlos Ruiz', nota: '' },
    { id: 'PAL-004', fecha: '20/04/2025', llegada: '09:00', fin: '10:30', tipo: 'EUR/EPAL', eur: 1100, epal:  760, asig: 1750, dev: 900,  estado: 'Completado', op: 'Juan Pérez',  nota: '' },
    { id: 'PAL-005', fecha: '19/04/2025', llegada: '08:45', fin: '10:15', tipo: 'EUR',      eur:  850, epal:    0, asig: 1200, dev: 620,  estado: 'Completado', op: 'María López', nota: '' },
  ],

  boxes: [
    { bc: 'BC12345678901', order: 'ORD-1001', id: 'BOX-0001', status: 'ASIGNADA',       cliente: 'Cliente A', zona: 'Z1', fecha: '12/05/2024', prods: ['PROD-001(5)', 'PROD-002(7)', 'PROD-003(3)'] },
    { bc: 'BC12345678902', order: 'ORD-1002', id: 'BOX-0002', status: 'EN PREPARACIÓN', cliente: 'Cliente B', zona: 'Z2', fecha: '12/05/2024', prods: ['PROD-004(10)', 'PROD-005(6)', 'PROD-002(4)'] },
    { bc: 'BC12345678903', order: 'ORD-1003', id: 'BOX-0003', status: 'EN ALMACÉN',     cliente: 'Cliente C', zona: 'Z3', fecha: '11/05/2024', prods: ['PROD-006(12)'] },
    { bc: 'BC12345678904', order: 'ORD-1004', id: 'BOX-0004', status: 'DESPACHADA',     cliente: 'Cliente A', zona: 'Z4', fecha: '10/05/2024', prods: ['PROD-001(8)', 'PROD-007(5)', 'PROD-003(5)'] },
    { bc: 'BC12345678905', order: 'ORD-1001', id: 'BOX-0005', status: 'ASIGNADA',       cliente: 'Cliente A', zona: 'Z1', fecha: '12/05/2024', prods: ['PROD-001(3)', 'PROD-008(9)'] },
    { bc: 'BC12345678906', order: 'ORD-1005', id: 'BOX-0006', status: 'EN PREPARACIÓN', cliente: 'Cliente D', zona: 'Z5', fecha: '12/05/2024', prods: ['PROD-009(4)', 'PROD-010(6)', 'PROD-001(2)'] },
    { bc: 'BC12345678907', order: 'ORD-1006', id: 'BOX-0007', status: 'EN ALMACÉN',     cliente: 'Cliente B', zona: 'Z2', fecha: '11/05/2024', prods: ['PROD-002(15)'] },
    { bc: 'BC12345678908', order: 'ORD-1007', id: 'BOX-0008', status: 'DESPACHADA',     cliente: 'Cliente C', zona: 'Z3', fecha: '09/05/2024', prods: ['PROD-003(8)', 'PROD-004(4)'] },
  ],

  productos: [
    { code: 'PROD-001', name: 'Cable USB-C 2m',    cat: 'Electrónica', stock: 245, estado: 'Disponible', zona: 'Z1', rack: 'R-12' },
    { code: 'PROD-002', name: 'Adaptador HDMI',     cat: 'Electrónica', stock:  12, estado: 'Stock bajo', zona: 'Z1', rack: 'R-13' },
    { code: 'PROD-003', name: 'Caja cartón 40x30', cat: 'Ferretería',  stock:   0, estado: 'Sin stock',  zona: 'Z3', rack: 'R-01' },
    { code: 'PROD-004', name: 'Arroz integral 1kg', cat: 'Alimentos',   stock:  88, estado: 'Disponible', zona: 'Z2', rack: 'R-05' },
    { code: 'PROD-005', name: 'Remera blanca M',    cat: 'Textil',      stock:  34, estado: 'Disponible', zona: 'Z4', rack: 'R-22' },
    { code: 'PROD-006', name: 'Tornillo M4x20',     cat: 'Ferretería',  stock:   8, estado: 'Stock bajo', zona: 'Z3', rack: 'R-02' },
    { code: 'PROD-007', name: 'Cable HDMI 1.5m',    cat: 'Electrónica', stock:  67, estado: 'Disponible', zona: 'Z1', rack: 'R-14' },
    { code: 'PROD-008', name: 'Aceite girasol 1L',  cat: 'Alimentos',   stock: 152, estado: 'Disponible', zona: 'Z2', rack: 'R-06' },
    { code: 'PROD-009', name: 'Pantalón negro L',   cat: 'Textil',      stock:   3, estado: 'Stock bajo', zona: 'Z4', rack: 'R-23' },
    { code: 'PROD-010', name: 'Martillo 300g',       cat: 'Ferretería',  stock:  29, estado: 'Disponible', zona: 'Z3', rack: 'R-03' },
  ],

  pedidos: [
    { id: 'ORD-1001', cliente: 'Cliente A', fecha: '12/05/2024', estado: 'En proceso', prods: 14, cajas: 3 },
    { id: 'ORD-1002', cliente: 'Cliente B', fecha: '12/05/2024', estado: 'Asignado',   prods:  8, cajas: 1 },
    { id: 'ORD-1003', cliente: 'Cliente C', fecha: '11/05/2024', estado: 'Completado', prods:  6, cajas: 2 },
    { id: 'ORD-1004', cliente: 'Cliente A', fecha: '10/05/2024', estado: 'Completado', prods: 18, cajas: 4 },
    { id: 'ORD-1005', cliente: 'Cliente D', fecha: '12/05/2024', estado: 'Pendiente',  prods: 12, cajas: 2 },
    { id: 'ORD-1006', cliente: 'Cliente B', fecha: '11/05/2024', estado: 'Completado', prods:  9, cajas: 1 },
    { id: 'ORD-1007', cliente: 'Cliente C', fecha: '09/05/2024', estado: 'Completado', prods: 11, cajas: 2 },
  ],

  usuarios: [
    { name: 'Juan Pérez',  email: 'juan@gea.com',   rol: 'Operador',   estado: 'Activo',   acceso: 'Hoy 08:15'   },
    { name: 'María López', email: 'maria@gea.com',  rol: 'Supervisor', estado: 'Activo',   acceso: 'Hoy 07:50'   },
    { name: 'Carlos Ruiz', email: 'carlos@gea.com', rol: 'Operador',   estado: 'Activo',   acceso: 'Ayer 17:30'  },
    { name: 'Ana García',  email: 'ana@gea.com',    rol: 'Admin',      estado: 'Activo',   acceso: 'Hoy 09:00'   },
    { name: 'Luis Torres', email: 'luis@gea.com',   rol: 'Operador',   estado: 'Inactivo', acceso: 'Hace 5 días' },
  ],

};
