/* ============================================================
   data.js — Base de datos en memoria
   GEA Services · Sistema de Producción
   ============================================================ */

const DB = {

  operarios: ['Carlos Ruiz', 'María López', 'Juan Pérez', 'Ana García', 'Luis Torres'],

  lineas: ['L1', 'L2', 'L3', 'L4'],

  maquinas: [
    { id: 'MAQ-001', nombre: 'Prensa Hidráulica A',  linea: 'L1', estado: 'Operativa',    mantenimiento: '15/06/2025', turno: 'Mañana',  op: 'Carlos Ruiz',  obs: '' },
    { id: 'MAQ-002', nombre: 'Cortadora CNC-200',     linea: 'L2', estado: 'En revisión',  mantenimiento: '10/05/2025', turno: 'Tarde',   op: 'María López',  obs: 'Falla sensor' },
    { id: 'MAQ-003', nombre: 'Ensambladora Auto B3',  linea: 'L1', estado: 'Operativa',    mantenimiento: '20/06/2025', turno: 'Mañana',  op: 'Juan Pérez',   obs: '' },
    { id: 'MAQ-004', nombre: 'Soldadora TIG-500',     linea: 'L3', estado: 'Operativa',    mantenimiento: '05/07/2025', turno: 'Noche',   op: 'Ana García',   obs: '' },
    { id: 'MAQ-005', nombre: 'Fresadora CNC-100',     linea: 'L2', estado: 'Mantenimiento', mantenimiento: '02/05/2025', turno: 'Mañana',  op: 'Luis Torres',  obs: 'Prog. mantenimiento anual' },
    { id: 'MAQ-006', nombre: 'Prensa Neumática C',    linea: 'L4', estado: 'Operativa',    mantenimiento: '18/07/2025', turno: 'Tarde',   op: 'Carlos Ruiz',  obs: '' },
  ],

  ordenes: [
    { id: 'OP-0001', producto: 'Componente A-200',   linea: 'L1', cantidad: 500, producido: 500, estado: 'Completada',  inicio: '01/05/2025', fin: '02/05/2025', op: 'Carlos Ruiz',  prioridad: 'Alta'   },
    { id: 'OP-0002', producto: 'Pieza B-100',        linea: 'L2', cantidad: 200, producido: 120, estado: 'En proceso',  inicio: '02/05/2025', fin: '04/05/2025', op: 'María López',  prioridad: 'Media'  },
    { id: 'OP-0003', producto: 'Módulo C-500',       linea: 'L3', cantidad: 150, producido: 0,   estado: 'Pendiente',  inicio: '05/05/2025', fin: '08/05/2025', op: 'Juan Pérez',   prioridad: 'Baja'   },
    { id: 'OP-0004', producto: 'Ensamble D-50',      linea: 'L1', cantidad: 300, producido: 300, estado: 'Completada',  inicio: '28/04/2025', fin: '30/04/2025', op: 'Ana García',   prioridad: 'Alta'   },
    { id: 'OP-0005', producto: 'Componente A-200',   linea: 'L4', cantidad: 400, producido: 180, estado: 'En proceso',  inicio: '03/05/2025', fin: '06/05/2025', op: 'Luis Torres',  prioridad: 'Alta'   },
    { id: 'OP-0006', producto: 'Pieza E-75',         linea: 'L2', cantidad: 100, producido: 0,   estado: 'Pausada',    inicio: '04/05/2025', fin: '07/05/2025', op: 'Carlos Ruiz',  prioridad: 'Media'  },
    { id: 'OP-0007', producto: 'Módulo F-300',       linea: 'L3', cantidad: 250, producido: 250, estado: 'Completada',  inicio: '25/04/2025', fin: '28/04/2025', op: 'María López',  prioridad: 'Baja'   },
    { id: 'OP-0008', producto: 'Base G-800',         linea: 'L1', cantidad: 600, producido: 0,   estado: 'Pendiente',  inicio: '07/05/2025', fin: '12/05/2025', op: 'Juan Pérez',   prioridad: 'Media'  },
  ],

  calidad: [
    { id: 'IC-001', op: 'OP-0001', producto: 'Componente A-200', lote: 'LOT-2025-001', aprobados: 490, rechazados: 10, defecto: 'Dimensión fuera de rango', fecha: '02/05/2025', inspector: 'Ana García',   resultado: 'Aprobado' },
    { id: 'IC-002', op: 'OP-0004', producto: 'Ensamble D-50',    lote: 'LOT-2025-002', aprobados: 295, rechazados:  5, defecto: 'Acabado superficial',     fecha: '30/04/2025', inspector: 'Carlos Ruiz', resultado: 'Aprobado' },
    { id: 'IC-003', op: 'OP-0007', producto: 'Módulo F-300',     lote: 'LOT-2025-003', aprobados: 210, rechazados: 40, defecto: 'Soldadura incompleta',     fecha: '28/04/2025', inspector: 'María López', resultado: 'Rechazado' },
    { id: 'IC-004', op: 'OP-0002', producto: 'Pieza B-100',      lote: 'LOT-2025-004', aprobados: 115, rechazados:  5, defecto: 'Tolerancia de corte',      fecha: '03/05/2025', inspector: 'Ana García',   resultado: 'Aprobado' },
  ],

  mantenimientos: [
    { id: 'MNT-001', maquina: 'MAQ-002', tipo: 'Correctivo',   descripcion: 'Reemplazo sensor de temperatura',  fecha: '10/05/2025', tecnico: 'Luis Torres',  estado: 'Pendiente',   duracion: '4h' },
    { id: 'MNT-002', maquina: 'MAQ-005', tipo: 'Preventivo',   descripcion: 'Lubricación general y calibración', fecha: '02/05/2025', tecnico: 'Carlos Ruiz',  estado: 'En curso',    duracion: '8h' },
    { id: 'MNT-003', maquina: 'MAQ-001', tipo: 'Preventivo',   descripcion: 'Cambio de aceite hidráulico',       fecha: '15/06/2025', tecnico: 'Juan Pérez',   estado: 'Programado',  duracion: '2h' },
    { id: 'MNT-004', maquina: 'MAQ-004', tipo: 'Predictivo',   descripcion: 'Revisión de electrodos y boquillas', fecha: '05/07/2025', tecnico: 'María López',  estado: 'Programado',  duracion: '3h' },
  ],

  reporteProduccion: [
    { semana: 'S1', meta: 1200, producido: 1150 },
    { semana: 'S2', meta: 1200, producido: 1280 },
    { semana: 'S3', meta: 1500, producido: 1400 },
    { semana: 'S4', meta: 1500, producido: 1550 },
    { semana: 'S5', meta: 1300, producido: 1100 },
    { semana: 'S6', meta: 1300, producido: 1320 },
    { semana: 'S7', meta: 1400, producido: 1390 },
  ],

  usuarios: [
    { name: 'Carlos Ruiz',  email: 'carlos@gea.com',  rol: 'Supervisor', estado: 'Activo',   acceso: 'Hoy 07:50'   },
    { name: 'María López',  email: 'maria@gea.com',   rol: 'Operario',   estado: 'Activo',   acceso: 'Hoy 08:15'   },
    { name: 'Juan Pérez',   email: 'juan@gea.com',    rol: 'Operario',   estado: 'Activo',   acceso: 'Ayer 17:30'  },
    { name: 'Ana García',   email: 'ana@gea.com',     rol: 'Inspector',  estado: 'Activo',   acceso: 'Hoy 09:00'   },
    { name: 'Luis Torres',  email: 'luis@gea.com',    rol: 'Técnico',    estado: 'Inactivo', acceso: 'Hace 2 días' },
  ],

};
