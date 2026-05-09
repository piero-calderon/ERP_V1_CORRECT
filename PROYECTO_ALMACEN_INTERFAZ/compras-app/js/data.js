/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Compras
   ============================================================ */

const DB = {

  proveedores: [
    { id: 'PRV-001', nombre: 'Distribuidora Nacional SAC',  ruc: '20456789012', contacto: 'Jorge Ríos',     email: 'jrios@distnac.com',    telefono: '987-654-321', categoria: 'Insumos',       pais: 'Perú',      estado: 'Activo',   condicion: 'Crédito 30d' },
    { id: 'PRV-002', nombre: 'Importaciones Globales EIRL', ruc: '20312456789', contacto: 'María Chen',     email: 'mchen@impglobal.com',  telefono: '987-111-222', categoria: 'Maquinaria',    pais: 'China',     estado: 'Activo',   condicion: 'Contado' },
    { id: 'PRV-003', nombre: 'Metales del Norte SRL',       ruc: '20567891234', contacto: 'Pedro Huanca',   email: 'phuanca@metnorte.com', telefono: '987-333-444', categoria: 'Materias primas',pais: 'Perú',     estado: 'Activo',   condicion: 'Crédito 45d' },
    { id: 'PRV-004', nombre: 'TechSupply Peru SAC',         ruc: '20678912345', contacto: 'Ana Vargas',     email: 'avargas@techsupply.pe', telefono: '987-555-666',categoria: 'Tecnología',    pais: 'Perú',      estado: 'Inactivo', condicion: 'Crédito 15d' },
    { id: 'PRV-005', nombre: 'Empaques y Más SA',           ruc: '20789123456', contacto: 'Luis Salinas',   email: 'lsalinas@empmasas.com', telefono: '987-777-888',categoria: 'Empaques',      pais: 'Perú',      estado: 'Activo',   condicion: 'Contado' },
  ],

  ordenes: [
    { id: 'OC-0001', proveedor: 'PRV-001', items: [{ producto: 'Tornillos M4x20 (caja 100)', qty: 50, precio: 12.50 }, { producto: 'Tuercas M4 (caja 100)', qty: 30, precio: 8.00 }],  fecha: '01/05/2025', entrega: '08/05/2025', estado: 'Aprobada',   pago: 'Crédito 30d', solicitante: 'Carlos Ruiz',  obs: '' },
    { id: 'OC-0002', proveedor: 'PRV-002', items: [{ producto: 'Sensor temperatura TH-200',   qty:  5, precio: 280.00 }], fecha: '30/04/2025', entrega: '15/05/2025', estado: 'Pendiente',  pago: 'Contado',     solicitante: 'Ana García',   obs: 'Urgente' },
    { id: 'OC-0003', proveedor: 'PRV-003', items: [{ producto: 'Plancha aluminio 3mm (m²)',   qty: 100, precio: 45.00 }, { producto: 'Varilla acero 10mm (m)', qty: 200, precio: 18.00 }], fecha: '28/04/2025', entrega: '05/05/2025', estado: 'Recibida',   pago: 'Crédito 45d', solicitante: 'Juan Pérez',   obs: '' },
    { id: 'OC-0004', proveedor: 'PRV-005', items: [{ producto: 'Caja cartón 40x30x20',        qty: 500, precio: 2.50 }], fecha: '02/05/2025', entrega: '06/05/2025', estado: 'Aprobada',   pago: 'Contado',     solicitante: 'María López',  obs: '' },
    { id: 'OC-0005', proveedor: 'PRV-001', items: [{ producto: 'Lubricante industrial 1L',    qty: 20, precio: 35.00 }], fecha: '03/05/2025', entrega: '10/05/2025', estado: 'Borrador',   pago: 'Crédito 30d', solicitante: 'Luis Torres',  obs: '' },
    { id: 'OC-0006', proveedor: 'PRV-003', items: [{ producto: 'Perfil L 40x40x3mm (m)',      qty: 80, precio: 22.00 }], fecha: '25/04/2025', entrega: '02/05/2025', estado: 'Recibida',   pago: 'Crédito 45d', solicitante: 'Carlos Ruiz',  obs: '' },
    { id: 'OC-0007', proveedor: 'PRV-002', items: [{ producto: 'Módulo PLC Siemens S7-1200',  qty:  2, precio: 1200.00 }], fecha: '20/04/2025', entrega: '30/04/2025', estado: 'Cancelada',  pago: 'Contado',     solicitante: 'Ana García',   obs: 'Cancelado por cambio de proveedor' },
  ],

  recepciones: [
    { id: 'REC-001', oc: 'OC-0003', proveedor: 'PRV-003', fecha: '05/05/2025', items: 2, conforme: true,  obs: '',                        receptor: 'Juan Pérez'  },
    { id: 'REC-002', oc: 'OC-0006', proveedor: 'PRV-003', fecha: '02/05/2025', items: 1, conforme: true,  obs: '',                        receptor: 'Carlos Ruiz' },
    { id: 'REC-003', oc: 'OC-0001', proveedor: 'PRV-001', fecha: '07/05/2025', items: 2, conforme: false, obs: 'Tornillos con rebaba',     receptor: 'María López' },
  ],

  solicitudes: [
    { id: 'SOL-001', descripcion: 'Aceite hidráulico para prensa', area: 'Producción', solicitante: 'Carlos Ruiz',  fecha: '03/05/2025', prioridad: 'Alta',   estado: 'Aprobada',   oc: 'OC-0005' },
    { id: 'SOL-002', descripcion: 'Papel bond A4 para oficina',    area: 'Administración', solicitante: 'Ana García', fecha: '02/05/2025', prioridad: 'Baja',   estado: 'Pendiente',  oc: '' },
    { id: 'SOL-003', descripcion: 'Guantes de seguridad talla M',  area: 'Producción', solicitante: 'Juan Pérez',   fecha: '01/05/2025', prioridad: 'Media',  estado: 'En proceso', oc: '' },
    { id: 'SOL-004', descripcion: 'Computadora portátil para diseño', area: 'Producción', solicitante: 'María López', fecha: '28/04/2025', prioridad: 'Alta',  estado: 'Rechazada',  oc: '' },
  ],

  pagos: [
    { id: 'PAG-001', oc: 'OC-0003', proveedor: 'PRV-003', monto: 8100.00, metodo: 'Transferencia', fecha: '10/05/2025', estado: 'Pendiente', vencimiento: '15/05/2025' },
    { id: 'PAG-002', oc: 'OC-0006', proveedor: 'PRV-003', monto: 1760.00, metodo: 'Transferencia', fecha: '02/05/2025', estado: 'Pagado',    vencimiento: '20/05/2025' },
    { id: 'PAG-003', oc: 'OC-0001', proveedor: 'PRV-001', monto:  865.00, metodo: 'Cheque',        fecha: '08/05/2025', estado: 'Vencido',   vencimiento: '08/05/2025' },
  ],

  areas: ['Producción', 'Administración', 'Almacén', 'Logística', 'Mantenimiento'],

  solicitantes: ['Carlos Ruiz', 'María López', 'Juan Pérez', 'Ana García', 'Luis Torres'],

  usuarios: [
    { name: 'Ana García',   email: 'ana@gea.com',    rol: 'Jefe de Compras', estado: 'Activo',   acceso: 'Hoy 08:00'   },
    { name: 'Carlos Ruiz',  email: 'carlos@gea.com', rol: 'Comprador',       estado: 'Activo',   acceso: 'Hoy 07:50'   },
    { name: 'María López',  email: 'maria@gea.com',  rol: 'Asistente',       estado: 'Activo',   acceso: 'Ayer 17:30'  },
    { name: 'Juan Pérez',   email: 'juan@gea.com',   rol: 'Receptor',        estado: 'Activo',   acceso: 'Hoy 09:00'   },
    { name: 'Luis Torres',  email: 'luis@gea.com',   rol: 'Asistente',       estado: 'Inactivo', acceso: 'Hace 3 días' },
  ],

};
