/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Documentos
   Moneda: Euros (€)
   ============================================================ */

const DB = {

  categorias: ['Contrato', 'Factura', 'Acuerdo', 'Acta', 'Informe', 'Propuesta', 'Legal', 'RRHH', 'Técnico', 'Otro'],

  departamentos: ['Administración', 'Contabilidad', 'Compras', 'Producción', 'RRHH', 'Legal', 'Gerencia'],

  usuarios: [
    { name: 'Ana García',   email: 'ana@gea.com',    rol: 'Jefa de Documentación', estado: 'Activo',   acceso: 'Hoy 08:00'   },
    { name: 'Carlos Ruiz',  email: 'carlos@gea.com', rol: 'Gestor',                estado: 'Activo',   acceso: 'Hoy 07:50'   },
    { name: 'María López',  email: 'maria@gea.com',  rol: 'Asistente',             estado: 'Activo',   acceso: 'Ayer 17:30'  },
    { name: 'Juan Pérez',   email: 'juan@gea.com',   rol: 'Revisor',               estado: 'Inactivo', acceso: 'Hace 2 días' },
  ],

  documentos: [
    { id: 'DOC-0001', titulo: 'Contrato Marco Proveedor Alpha SL',       categoria: 'Contrato',  depto: 'Legal',          fecha: '15/01/2025', vencimiento: '15/01/2026', version: 'v2.1', estado: 'Vigente',   autor: 'Ana García',   monto: 48000.00, archivo: 'contrato_alpha_v2.1.pdf',    tags: ['proveedor','legal','2025'] },
    { id: 'DOC-0002', titulo: 'Factura Servicios TechCorp — Feb 2025',   categoria: 'Factura',   depto: 'Contabilidad',   fecha: '01/02/2025', vencimiento: '01/03/2025', version: 'v1.0', estado: 'Archivado', autor: 'Carlos Ruiz',  monto:  3200.00, archivo: 'factura_techcorp_feb25.pdf',  tags: ['factura','techcorp'] },
    { id: 'DOC-0003', titulo: 'Acuerdo de Confidencialidad — Cliente B', categoria: 'Acuerdo',   depto: 'Legal',          fecha: '10/02/2025', vencimiento: '10/02/2026', version: 'v1.0', estado: 'Vigente',   autor: 'Ana García',   monto: 0,        archivo: 'nda_clienteB.pdf',           tags: ['nda','legal','cliente'] },
    { id: 'DOC-0004', titulo: 'Acta Reunión Directiva — Marzo 2025',     categoria: 'Acta',      depto: 'Gerencia',       fecha: '05/03/2025', vencimiento: '',           version: 'v1.0', estado: 'Vigente',   autor: 'Ana García',   monto: 0,        archivo: 'acta_directiva_mar25.pdf',   tags: ['reunión','directiva'] },
    { id: 'DOC-0005', titulo: 'Informe de Auditoría Interna Q1 2025',    categoria: 'Informe',   depto: 'Contabilidad',   fecha: '01/04/2025', vencimiento: '',           version: 'v1.2', estado: 'En revisión',autor: 'Carlos Ruiz',  monto: 0,        archivo: 'auditoria_q1_2025.pdf',      tags: ['auditoría','q1','2025'] },
    { id: 'DOC-0006', titulo: 'Propuesta Comercial Cliente D — 2025',    categoria: 'Propuesta', depto: 'Administración', fecha: '20/04/2025', vencimiento: '20/05/2025', version: 'v3.0', estado: 'Pendiente', autor: 'María López',  monto: 15500.00, archivo: 'propuesta_clienteD_v3.pdf',  tags: ['propuesta','cliente','comercial'] },
    { id: 'DOC-0007', titulo: 'Contrato Laboral — Luis Torres',          categoria: 'RRHH',      depto: 'RRHH',           fecha: '01/03/2025', vencimiento: '01/03/2026', version: 'v1.0', estado: 'Vigente',   autor: 'Ana García',   monto: 0,        archivo: 'contrato_ltorres.pdf',       tags: ['rrhh','contrato','laboral'] },
    { id: 'DOC-0008', titulo: 'Manual de Procedimientos de Almacén',     categoria: 'Técnico',   depto: 'Producción',     fecha: '15/01/2025', vencimiento: '',           version: 'v4.1', estado: 'Vigente',   autor: 'Carlos Ruiz',  monto: 0,        archivo: 'manual_almacen_v4.pdf',      tags: ['manual','almacén','procedimiento'] },
    { id: 'DOC-0009', titulo: 'Contrato Suministro Beta Logística',      categoria: 'Contrato',  depto: 'Compras',        fecha: '10/04/2025', vencimiento: '10/04/2026', version: 'v1.0', estado: 'Pendiente', autor: 'María López',  monto: 22000.00, archivo: 'contrato_beta_logistica.pdf', tags: ['contrato','compras','suministro'] },
    { id: 'DOC-0010', titulo: 'Informe Producción — Abril 2025',         categoria: 'Informe',   depto: 'Producción',     fecha: '30/04/2025', vencimiento: '',           version: 'v1.0', estado: 'Vigente',   autor: 'Juan Pérez',   monto: 0,        archivo: 'informe_prod_abr25.pdf',     tags: ['producción','informe','mensual'] },
  ],

  expedientes: [
    { id: 'EXP-001', nombre: 'Expediente Cliente A — 2025',     docs: ['DOC-0001','DOC-0003'], responsable: 'Ana García',  depto: 'Legal',    fecha: '15/01/2025', estado: 'Abierto'   },
    { id: 'EXP-002', nombre: 'Auditoría Interna Q1',            docs: ['DOC-0005'],            responsable: 'Carlos Ruiz', depto: 'Contabilidad', fecha: '01/04/2025', estado: 'En proceso'},
    { id: 'EXP-003', nombre: 'Contratos de Personal 2025',      docs: ['DOC-0007'],            responsable: 'Ana García',  depto: 'RRHH',     fecha: '01/03/2025', estado: 'Abierto'   },
    { id: 'EXP-004', nombre: 'Propuestas Comerciales Activas',  docs: ['DOC-0006','DOC-0009'], responsable: 'María López', depto: 'Administración', fecha: '20/04/2025', estado: 'Abierto' },
  ],

  firmas: [
    { id: 'FIR-001', documento: 'DOC-0001', firmante: 'Ana García',  fecha: '16/01/2025', tipo: 'Digital', estado: 'Firmado',   cargo: 'Representante Legal' },
    { id: 'FIR-002', documento: 'DOC-0001', firmante: 'Carlos Ruiz', fecha: '17/01/2025', tipo: 'Digital', estado: 'Firmado',   cargo: 'Director Comercial'  },
    { id: 'FIR-003', documento: 'DOC-0006', firmante: 'Ana García',  fecha: '',           tipo: 'Digital', estado: 'Pendiente', cargo: 'Representante Legal' },
    { id: 'FIR-004', documento: 'DOC-0009', firmante: 'María López', fecha: '',           tipo: 'Digital', estado: 'Pendiente', cargo: 'Jefa de Compras'     },
    { id: 'FIR-005', documento: 'DOC-0003', firmante: 'Juan Pérez',  fecha: '11/02/2025', tipo: 'Física',  estado: 'Firmado',   cargo: 'Asesor Legal'        },
  ],

  actividad: [
    { id: 'ACT-001', doc: 'DOC-0005', accion: 'Subida nueva versión v1.2', usuario: 'Carlos Ruiz', fecha: '02/05/2025 10:30' },
    { id: 'ACT-002', doc: 'DOC-0006', accion: 'Enviado para revisión',     usuario: 'María López', fecha: '01/05/2025 14:15' },
    { id: 'ACT-003', doc: 'DOC-0009', accion: 'Creado borrador v1.0',      usuario: 'María López', fecha: '30/04/2025 09:00' },
    { id: 'ACT-004', doc: 'DOC-0010', accion: 'Documento aprobado',        usuario: 'Ana García',  fecha: '30/04/2025 17:45' },
    { id: 'ACT-005', doc: 'DOC-0001', accion: 'Revisión periódica OK',     usuario: 'Ana García',  fecha: '28/04/2025 11:00' },
  ],

};
