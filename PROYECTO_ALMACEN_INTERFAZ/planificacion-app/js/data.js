/* ============================================================
   data.js — GEA Services · Planificación · Moneda: €
   Sector: Almacén de Limpieza Industrial
   ============================================================ */

const DB = {

  usuarios: [
    { name: 'Ana García',  email: 'ana@gea.com',   rol: 'Directora de Planificación', estado: 'Activo' },
    { name: 'Carlos Ruiz', email: 'carlos@gea.com', rol: 'Planificador',               estado: 'Activo' },
    { name: 'Juan Pérez',  email: 'juan@gea.com',   rol: 'Analista',                   estado: 'Activo' },
  ],

  periodos: ['T1 2025','T2 2025','T3 2025','T4 2025','T1 2026'],
  areas: ['Operaciones','Logística','RRHH','Administración','Mantenimiento','Seguridad'],

  planesEstrategicos: [
    { id: 'PLE-001', nombre: 'Plan de Expansión de Capacidad 2025',      area: 'Operaciones',    responsable: 'Ana García',  periodo: 'T2 2025', presupuesto: 120000.00, estado: 'En ejecución', prioridad: 'Alta',  descripcion: 'Ampliación del 30% de la capacidad de almacenamiento mediante la habilitación de nuevas zonas.',  progreso: 45 },
    { id: 'PLE-002', nombre: 'Plan de Digitalización ERP',               area: 'Administración', responsable: 'Ana García',  periodo: 'T3 2025', presupuesto:  85000.00, estado: 'En ejecución', prioridad: 'Alta',  descripcion: 'Implantación del sistema ERP GEA para digitalización integral de todos los procesos del almacén.', progreso: 50 },
    { id: 'PLE-003', nombre: 'Plan de Seguridad y PRL 2025',             area: 'Seguridad',      responsable: 'Carlos Ruiz', periodo: 'T1 2025', presupuesto:  18000.00, estado: 'Completado',   prioridad: 'Alta',  descripcion: 'Plan anual de prevención de riesgos laborales y seguridad en el almacén.',                       progreso: 100 },
    { id: 'PLE-004', nombre: 'Plan de Optimización Logística',           area: 'Logística',      responsable: 'Juan Pérez',  periodo: 'T3 2025', presupuesto:  22000.00, estado: 'Pendiente',    prioridad: 'Media', descripcion: 'Rediseño de rutas internas y procesos de picking para reducir tiempos de preparación en 20%.',  progreso: 0  },
    { id: 'PLE-005', nombre: 'Plan de Contratación y RRHH 2025',         area: 'RRHH',           responsable: 'Ana García',  periodo: 'T2 2025', presupuesto:  14000.00, estado: 'En ejecución', prioridad: 'Media', descripcion: 'Plan de incorporación de 8 nuevos operarios y refuerzo del equipo de supervisión.',              progreso: 35 },
  ],

  presupuestos: [
    { id: 'PRE-001', area: 'Operaciones',    periodo: 'T1 2025', asignado: 48000.00, ejecutado: 45200.00, estado: 'Cerrado'    },
    { id: 'PRE-002', area: 'Logística',      periodo: 'T1 2025', asignado: 22000.00, ejecutado: 19800.00, estado: 'Cerrado'    },
    { id: 'PRE-003', area: 'RRHH',           periodo: 'T1 2025', asignado: 12000.00, ejecutado: 11800.00, estado: 'Cerrado'    },
    { id: 'PRE-004', area: 'Mantenimiento',  periodo: 'T1 2025', asignado: 15000.00, ejecutado: 13500.00, estado: 'Cerrado'    },
    { id: 'PRE-005', area: 'Operaciones',    periodo: 'T2 2025', asignado: 52000.00, ejecutado: 31000.00, estado: 'En curso'   },
    { id: 'PRE-006', area: 'Logística',      periodo: 'T2 2025', asignado: 24000.00, ejecutado: 11200.00, estado: 'En curso'   },
    { id: 'PRE-007', area: 'RRHH',           periodo: 'T2 2025', asignado: 14000.00, ejecutado:  4900.00, estado: 'En curso'   },
    { id: 'PRE-008', area: 'Mantenimiento',  periodo: 'T2 2025', asignado: 16000.00, ejecutado:  7200.00, estado: 'En curso'   },
    { id: 'PRE-009', area: 'Seguridad',      periodo: 'T2 2025', asignado: 10000.00, ejecutado:  3800.00, estado: 'En curso'   },
  ],

  objetivos: [
    { id: 'OBJ-001', nombre: 'Reducir tiempo de picking en 20%',          area: 'Logística',   responsable: 'Juan Pérez',  plazo: '30/09/2025', kpi: 'Tiempo medio por pedido',     meta: '< 8 min',  actual: '10 min',  estado: 'En progreso', progreso: 60 },
    { id: 'OBJ-002', nombre: 'Cero accidentes laborales graves',          area: 'Seguridad',   responsable: 'Carlos Ruiz', plazo: '31/12/2025', kpi: 'Accidentes graves',           meta: '0',        actual: '0',       estado: 'En progreso', progreso: 100},
    { id: 'OBJ-003', nombre: 'Ocupación del almacén > 85%',               area: 'Operaciones', responsable: 'Ana García',  plazo: '30/06/2025', kpi: '% ocupación media',           meta: '> 85%',    actual: '78%',     estado: 'En riesgo',   progreso: 78 },
    { id: 'OBJ-004', nombre: 'Incorporar 8 nuevos operarios',             area: 'RRHH',        responsable: 'Ana García',  plazo: '31/07/2025', kpi: 'Nº incorporaciones',          meta: '8',        actual: '3',       estado: 'En progreso', progreso: 38 },
    { id: 'OBJ-005', nombre: '100% personal con PRL básica completada',   area: 'Seguridad',   responsable: 'Carlos Ruiz', plazo: '30/04/2025', kpi: '% personal certificado PRL',  meta: '100%',     actual: '100%',    estado: 'Completado',  progreso: 100},
    { id: 'OBJ-006', nombre: 'Implantar ERP en todos los módulos',        area: 'Administración',responsable:'Ana García', plazo: '31/12/2025', kpi: 'Módulos activos',             meta: '10',       actual: '5',       estado: 'En progreso', progreso: 50 },
  ],

  calendario: [
    { id: 'CAL-001', titulo: 'Auditoría interna Q2',          fecha: '01/06/2025', tipo: 'Auditoría',    area: 'Administración', responsable: 'Ana García',  estado: 'Programado' },
    { id: 'CAL-002', titulo: 'Revisión presupuestaria T2',    fecha: '30/06/2025', tipo: 'Reunión',       area: 'Administración', responsable: 'Ana García',  estado: 'Programado' },
    { id: 'CAL-003', titulo: 'Formación PRL turno noche',     fecha: '20/06/2025', tipo: 'Formación',     area: 'Seguridad',      responsable: 'Carlos Ruiz', estado: 'Programado' },
    { id: 'CAL-004', titulo: 'Inicio obras Zona C',           fecha: '01/05/2025', tipo: 'Proyecto',      area: 'Operaciones',    responsable: 'Juan Pérez',  estado: 'Completado' },
    { id: 'CAL-005', titulo: 'Go-live ERP módulos adicionales',fecha:'01/07/2025', tipo: 'Tecnología',    area: 'Administración', responsable: 'Ana García',  estado: 'Programado' },
    { id: 'CAL-006', titulo: 'Evaluación desempeño Q2',       fecha: '15/07/2025', tipo: 'RRHH',          area: 'RRHH',           responsable: 'Ana García',  estado: 'Programado' },
    { id: 'CAL-007', titulo: 'Mantenimiento anual maquinaria',fecha: '01/08/2025', tipo: 'Mantenimiento', area: 'Mantenimiento',  responsable: 'Carlos Ruiz', estado: 'Programado' },
  ],

  kpis: [
    { id: 'KPI-001', nombre: 'Rotación de inventario',           valor: 4.2,  meta: 5.0,  unidad: 'veces/año', tendencia: 'up',   area: 'Logística'     },
    { id: 'KPI-002', nombre: 'Tasa de ocupación almacén',        valor: 78,   meta: 85,   unidad: '%',          tendencia: 'up',   area: 'Operaciones'   },
    { id: 'KPI-003', nombre: 'Tiempo medio preparación pedido',  valor: 10,   meta: 8,    unidad: 'min',        tendencia: 'down', area: 'Logística'     },
    { id: 'KPI-004', nombre: 'Accidentes laborales',             valor: 0,    meta: 0,    unidad: 'incidents',  tendencia: 'same', area: 'Seguridad'     },
    { id: 'KPI-005', nombre: 'Ejecución presupuestaria T2',      valor: 54,   meta: 100,  unidad: '%',          tendencia: 'up',   area: 'Administración'},
    { id: 'KPI-006', nombre: 'Satisfacción personal (NPS)',      valor: 7.2,  meta: 8.0,  unidad: '/10',        tendencia: 'up',   area: 'RRHH'          },
  ],

};
