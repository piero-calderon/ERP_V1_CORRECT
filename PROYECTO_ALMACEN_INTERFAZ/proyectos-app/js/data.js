/* ============================================================
   data.js — GEA Services · Proyectos · Moneda: €
   Sector: Almacén de Limpieza Industrial
   ============================================================ */

const DB = {

  usuarios: [
    { name: 'Ana García',  email: 'ana@gea.com',    rol: 'Jefa de Proyectos', estado: 'Activo' },
    { name: 'Carlos Ruiz', email: 'carlos@gea.com',  rol: 'Gestor',            estado: 'Activo' },
    { name: 'Juan Pérez',  email: 'jperez@gea.com',  rol: 'Técnico',           estado: 'Activo' },
    { name: 'Laura Díaz',  email: 'ldiaz@gea.com',   rol: 'Asistente',         estado: 'Activo' },
  ],

  categorias: ['Infraestructura', 'Equipamiento', 'Logística', 'RRHH', 'Tecnología', 'Limpieza', 'Seguridad', 'Otro'],
  estados: ['Planificado', 'En curso', 'En pausa', 'Completado', 'Cancelado'],
  prioridades: ['Alta', 'Media', 'Baja'],

  proyectos: [
    { id: 'PRY-001', nombre: 'Renovación Zona B — Almacén Químicos',   categoria: 'Infraestructura', responsable: 'Ana García',  inicio: '01/02/2025', fin: '30/06/2025', presupuesto: 48000.00, gastado: 31200.00, estado: 'En curso',    prioridad: 'Alta',  progreso: 65, equipo: ['Ana García','Carlos Ruiz','Juan Pérez'], descripcion: 'Remodelación completa de la zona de almacenamiento de productos químicos. Incluye nuevas estanterías, sistema de ventilación y señalización.' },
    { id: 'PRY-002', nombre: 'Implantación Sistema ERP',               categoria: 'Tecnología',      responsable: 'Ana García',  inicio: '01/01/2025', fin: '31/12/2025', presupuesto: 85000.00, gastado: 42500.00, estado: 'En curso',    prioridad: 'Alta',  progreso: 50, equipo: ['Ana García','Laura Díaz'], descripcion: 'Implementación del sistema ERP GEA para gestión integral del almacén.' },
    { id: 'PRY-003', nombre: 'Plan de Formación PRL 2025',             categoria: 'Seguridad',       responsable: 'Carlos Ruiz', inicio: '15/01/2025', fin: '15/06/2025', presupuesto: 12000.00, gastado: 11800.00, estado: 'Completado',  prioridad: 'Alta',  progreso: 100,equipo: ['Carlos Ruiz','Ana García'], descripcion: 'Plan anual de prevención de riesgos laborales para todo el personal del almacén.' },
    { id: 'PRY-004', nombre: 'Ampliación Zona C — Expedición',         categoria: 'Infraestructura', responsable: 'Juan Pérez',  inicio: '01/04/2025', fin: '30/09/2025', presupuesto: 65000.00, gastado: 8500.00,  estado: 'En curso',    prioridad: 'Media', progreso: 13, equipo: ['Juan Pérez','Carlos Ruiz'], descripcion: 'Ampliación del área de expedición para aumentar la capacidad de carga y descarga diaria.' },
    { id: 'PRY-005', nombre: 'Renovación Flota de Maquinaria',         categoria: 'Equipamiento',    responsable: 'Carlos Ruiz', inicio: '01/03/2025', fin: '31/05/2025', presupuesto: 32000.00, gastado: 32000.00, estado: 'Completado',  prioridad: 'Media', progreso: 100,equipo: ['Carlos Ruiz'], descripcion: 'Adquisición de 3 transpaletas eléctricas y 1 apilador para la nave principal.' },
    { id: 'PRY-006', nombre: 'Campaña Reclutamiento Operarios',        categoria: 'RRHH',            responsable: 'Laura Díaz',  inicio: '01/05/2025', fin: '30/06/2025', presupuesto:  3500.00, gastado:  1200.00, estado: 'En curso',    prioridad: 'Media', progreso: 34, equipo: ['Laura Díaz','Ana García'], descripcion: 'Proceso de selección para cubrir 4 vacantes de Almacenero en zonas A, B y E.' },
    { id: 'PRY-007', nombre: 'Optimización Rutas Logísticas Internas', categoria: 'Logística',       responsable: 'Juan Pérez',  inicio: '15/05/2025', fin: '15/08/2025', presupuesto:  8000.00, gastado:   500.00, estado: 'Planificado',  prioridad: 'Baja',  progreso:  6, equipo: ['Juan Pérez'], descripcion: 'Rediseño de las rutas de carretillas y optimización del flujo de mercancía dentro del almacén.' },
  ],

  tareas: [
    { id: 'TAR-001', proyecto: 'PRY-001', nombre: 'Retirada estanterías antiguas',       asignado: 'Carlos Ruiz', inicio: '01/02/2025', fin: '15/02/2025', estado: 'Completada', prioridad: 'Alta',  obs: '' },
    { id: 'TAR-002', proyecto: 'PRY-001', nombre: 'Instalación sistema ventilación',     asignado: 'Juan Pérez',  inicio: '16/02/2025', fin: '28/02/2025', estado: 'Completada', prioridad: 'Alta',  obs: '' },
    { id: 'TAR-003', proyecto: 'PRY-001', nombre: 'Colocación nuevas estanterías',       asignado: 'Carlos Ruiz', inicio: '01/03/2025', fin: '30/04/2025', estado: 'En curso',   prioridad: 'Alta',  obs: 'Pendiente 2ª sección' },
    { id: 'TAR-004', proyecto: 'PRY-001', nombre: 'Señalización y pintura de suelo',     asignado: 'Juan Pérez',  inicio: '01/05/2025', fin: '15/05/2025', estado: 'Pendiente',  prioridad: 'Media', obs: '' },
    { id: 'TAR-005', proyecto: 'PRY-002', nombre: 'Análisis de requerimientos ERP',      asignado: 'Ana García',  inicio: '01/01/2025', fin: '31/01/2025', estado: 'Completada', prioridad: 'Alta',  obs: '' },
    { id: 'TAR-006', proyecto: 'PRY-002', nombre: 'Módulo Almacén — implementación',     asignado: 'Ana García',  inicio: '01/02/2025', fin: '30/04/2025', estado: 'Completada', prioridad: 'Alta',  obs: '' },
    { id: 'TAR-007', proyecto: 'PRY-002', nombre: 'Módulos Producción y Compras',        asignado: 'Laura Díaz',  inicio: '01/05/2025', fin: '30/06/2025', estado: 'En curso',   prioridad: 'Alta',  obs: '' },
    { id: 'TAR-008', proyecto: 'PRY-004', nombre: 'Planimetría y permisos obra',         asignado: 'Juan Pérez',  inicio: '01/04/2025', fin: '30/04/2025', estado: 'Completada', prioridad: 'Media', obs: '' },
    { id: 'TAR-009', proyecto: 'PRY-006', nombre: 'Publicación ofertas de empleo',       asignado: 'Laura Díaz',  inicio: '01/05/2025', fin: '10/05/2025', estado: 'Completada', prioridad: 'Media', obs: '' },
    { id: 'TAR-010', proyecto: 'PRY-006', nombre: 'Criba curricular y entrevistas',      asignado: 'Laura Díaz',  inicio: '11/05/2025', fin: '31/05/2025', estado: 'En curso',   prioridad: 'Media', obs: '' },
  ],

  hitos: [
    { id: 'HIT-001', proyecto: 'PRY-001', nombre: 'Zona B operativa al 100%',         fecha: '30/06/2025', estado: 'Pendiente' },
    { id: 'HIT-002', proyecto: 'PRY-002', nombre: 'Go-live módulo Almacén',           fecha: '01/05/2025', estado: 'Completado' },
    { id: 'HIT-003', proyecto: 'PRY-002', nombre: 'Go-live módulos Producción/Compras',fecha:'01/07/2025', estado: 'Pendiente' },
    { id: 'HIT-004', proyecto: 'PRY-003', nombre: 'Certificación PRL todo el personal',fecha:'15/06/2025', estado: 'Completado' },
    { id: 'HIT-005', proyecto: 'PRY-004', nombre: 'Inicio obras Zona C',              fecha: '01/05/2025', estado: 'Completado' },
    { id: 'HIT-006', proyecto: 'PRY-006', nombre: '4 operarios incorporados',         fecha: '01/07/2025', estado: 'Pendiente' },
  ],

  riesgos: [
    { id: 'RIE-001', proyecto: 'PRY-001', descripcion: 'Retraso en entrega de estanterías por proveedor', probabilidad: 'Media', impacto: 'Alto', mitigacion: 'Contrato con penalización por retraso', estado: 'Activo' },
    { id: 'RIE-002', proyecto: 'PRY-002', descripcion: 'Resistencia al cambio por parte del personal',     probabilidad: 'Alta', impacto: 'Medio', mitigacion: 'Plan de formación y comunicación interna', estado: 'Activo' },
    { id: 'RIE-003', proyecto: 'PRY-004', descripcion: 'Sobrecosto en materiales de construcción',         probabilidad: 'Media', impacto: 'Alto', mitigacion: 'Reserva de contingencia del 15%', estado: 'Activo' },
    { id: 'RIE-004', proyecto: 'PRY-003', descripcion: 'Baja asistencia a formaciones en turno noche',     probabilidad: 'Alta', impacto: 'Medio', mitigacion: 'Formaciones presenciales y online', estado: 'Cerrado' },
  ],

};
