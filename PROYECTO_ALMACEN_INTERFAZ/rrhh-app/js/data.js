/* ============================================================
   data.js — GEA Services · Recursos Humanos
   Sector: Almacén de Limpieza Industrial
   Moneda: Euros (€)
   ============================================================ */

const DB = {

  zonas: ['Zona A — Nave Principal', 'Zona B — Almacén Químicos', 'Zona C — Expedición', 'Zona D — Oficinas', 'Zona E — Exterior'],
  turnos: ['Mañana (06:00–14:00)', 'Tarde (14:00–22:00)', 'Noche (22:00–06:00)'],
  departamentos: ['Operaciones', 'Logística', 'Administración', 'Mantenimiento', 'Supervisión', 'RRHH', 'Dirección'],
  cargos: ['Almacenero Auxiliar de Almacén', 'Supervisor de Zona', 'Jefe de Turno', 'Técnico de Mantenimiento', 'Administrativo', 'Jefe de RRHH', 'Director de Operaciones', 'Director General'],
  eppLista: ['Guantes de nitrilo', 'Gafas de protección', 'Mascarilla FFP2', 'Botas de seguridad', 'Mono de trabajo', 'Casco protector', 'Arnés de seguridad', 'Tapones auditivos'],
  capacitacionesLista: ['PRL básica', 'Manejo de químicos', 'Primeros auxilios', 'Trabajo en altura', 'Mantenimiento preventivo', 'Gestión de equipos', 'Manejo de carretillas', 'Espacios confinados'],
  tiposPermiso: ['Vacaciones','Permiso médico','Permiso personal','Baja médica','Maternidad/Paternidad'],
  periodos: ['Enero 2025','Febrero 2025','Marzo 2025','Abril 2025','Mayo 2025'],

  empleados: [
    { id: 'EMP-001', nombre: 'Roberto Alves',   dni: '11223344A', cargo: 'Director General',         depto: 'Dirección',     zona: 'Zona D — Oficinas',       turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '01/01/2018', salario: 4500.00, email: 'ralves@gea.com',   telefono: '600-111-222', uniforme: 'L', epp: ['Gafas de protección'], capacitaciones: ['PRL básica','Gestión de equipos'], jefe: '' },
    { id: 'EMP-002', nombre: 'Ana García',      dni: '67234512D', cargo: 'Jefe de RRHH',             depto: 'RRHH',          zona: 'Zona D — Oficinas',       turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '05/09/2019', salario: 3100.00, email: 'agarcia@gea.com',  telefono: '645-678-901', uniforme: 'S', epp: ['Gafas de protección'], capacitaciones: ['PRL básica','Gestión de equipos'], jefe: 'EMP-001' },
    { id: 'EMP-003', nombre: 'Juan Pérez',      dni: '38976541C', cargo: 'Director de Operaciones',  depto: 'Dirección',     zona: 'Zona A — Nave Principal', turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '10/06/2020', salario: 3800.00, email: 'jperez@gea.com',   telefono: '634-567-890', uniforme: 'XL', epp: ['Gafas de protección','Casco protector','Botas de seguridad'], capacitaciones: ['PRL básica','Gestión de equipos','Trabajo en altura'], jefe: 'EMP-001' },
    { id: 'EMP-004', nombre: 'Carlos Ruiz',     dni: '45678901A', cargo: 'Jefe de Turno',            depto: 'Supervisión',   zona: 'Zona A — Nave Principal', turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '15/01/2022', salario: 2600.00, email: 'cruiz@gea.com',    telefono: '612-345-678', uniforme: 'L', epp: ['Guantes de nitrilo','Gafas de protección','Botas de seguridad'], capacitaciones: ['PRL básica','Manejo de químicos','Primeros auxilios'], jefe: 'EMP-003' },
    { id: 'EMP-005', nombre: 'Sandra Vega',     dni: '56789012B', cargo: 'Jefe de Turno',            depto: 'Supervisión',   zona: 'Zona C — Expedición',     turno: 'Tarde (14:00–22:00)',   contrato: 'Indefinido',         estado: 'Activo',   ingreso: '20/03/2021', salario: 2600.00, email: 'svega@gea.com',    telefono: '623-456-781', uniforme: 'M', epp: ['Guantes de nitrilo','Gafas de protección','Botas de seguridad'], capacitaciones: ['PRL básica','Primeros auxilios'], jefe: 'EMP-003' },
    { id: 'EMP-006', nombre: 'Miguel Soto',     dni: '67890123C', cargo: 'Jefe de Turno',            depto: 'Supervisión',   zona: 'Zona B — Almacén Químicos', turno: 'Noche (22:00–06:00)', contrato: 'Indefinido',         estado: 'Activo',   ingreso: '12/08/2020', salario: 2700.00, email: 'msoto@gea.com',    telefono: '634-567-892', uniforme: 'L', epp: ['Guantes de nitrilo','Gafas de protección','Mascarilla FFP2','Botas de seguridad'], capacitaciones: ['PRL básica','Manejo de químicos','Primeros auxilios'], jefe: 'EMP-003' },
    { id: 'EMP-007', nombre: 'Carmen López',    dni: '78901234D', cargo: 'Supervisor de Zona',       depto: 'Supervisión',   zona: 'Zona A — Nave Principal', turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '05/05/2022', salario: 2200.00, email: 'clopez@gea.com',   telefono: '645-678-902', uniforme: 'S', epp: ['Guantes de nitrilo','Gafas de protección'], capacitaciones: ['PRL básica','Manejo de químicos'], jefe: 'EMP-004' },
    { id: 'EMP-008', nombre: 'María López',     dni: '52341678B', cargo: 'Almacenero Auxiliar de Almacén',     depto: 'Operaciones',   zona: 'Zona B — Almacén Químicos', turno: 'Tarde (14:00–22:00)',  contrato: 'Tiempo determinado', estado: 'Activo',   ingreso: '01/03/2023', salario: 1750.00, email: 'mlopez@gea.com',   telefono: '623-456-789', uniforme: 'M', epp: ['Guantes de nitrilo','Mascarilla FFP2','Mono de trabajo'], capacitaciones: ['PRL básica','Manejo de químicos'], jefe: 'EMP-005', contratoFin: '01/09/2025' },
    { id: 'EMP-009', nombre: 'Pedro Sánchez',   dni: '59876543G', cargo: 'Almacenero Auxiliar de Almacén',     depto: 'Operaciones',   zona: 'Zona B — Almacén Químicos', turno: 'Noche (22:00–06:00)', contrato: 'Tiempo determinado', estado: 'Activo',   ingreso: '15/02/2024', salario: 1820.00, email: 'psanchez@gea.com', telefono: '678-901-234', uniforme: 'M', epp: ['Guantes de nitrilo','Mascarilla FFP2','Gafas de protección','Mono de trabajo'], capacitaciones: ['PRL básica','Manejo de químicos'], jefe: 'EMP-006', contratoFin: '15/08/2025' },
    { id: 'EMP-010', nombre: 'Sofía Martín',    dni: '48123456F', cargo: 'Almacenero Auxiliar de Almacén',     depto: 'Operaciones',   zona: 'Zona E — Exterior',       turno: 'Tarde (14:00–22:00)',   contrato: 'Tiempo determinado', estado: 'Activo',   ingreso: '01/11/2024', salario: 1680.00, email: 'smartin@gea.com',  telefono: '667-890-123', uniforme: 'S', epp: ['Guantes de nitrilo','Mascarilla FFP2','Mono de trabajo','Botas de seguridad'], capacitaciones: ['PRL básica'], jefe: 'EMP-007', contratoFin: '01/05/2025' },
    { id: 'EMP-011', nombre: 'David Romero',    dni: '90123456E', cargo: 'Almacenero Auxiliar de Almacén',     depto: 'Operaciones',   zona: 'Zona A — Nave Principal', turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '10/07/2023', salario: 1850.00, email: 'dromero@gea.com',  telefono: '656-789-013', uniforme: 'L', epp: ['Guantes de nitrilo','Mono de trabajo','Botas de seguridad'], capacitaciones: ['PRL básica'], jefe: 'EMP-007' },
    { id: 'EMP-012', nombre: 'Luis Torres',     dni: '71234567E', cargo: 'Técnico de Mantenimiento', depto: 'Mantenimiento', zona: 'Zona A — Nave Principal', turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Inactivo', ingreso: '20/04/2021', salario: 2050.00, email: 'ltorres@gea.com',  telefono: '656-789-012', uniforme: 'L', epp: ['Guantes de nitrilo','Gafas de protección','Botas de seguridad','Casco protector'], capacitaciones: ['PRL básica','Mantenimiento preventivo'], jefe: 'EMP-003' },
    { id: 'EMP-013', nombre: 'Laura Díaz',      dni: '62345678H', cargo: 'Administrativo',           depto: 'Administración',zona: 'Zona D — Oficinas',       turno: 'Mañana (06:00–14:00)',  contrato: 'Indefinido',         estado: 'Activo',   ingreso: '12/07/2022', salario: 1950.00, email: 'ldiaz@gea.com',    telefono: '689-012-345', uniforme: 'M', epp: ['Gafas de protección'], capacitaciones: ['PRL básica'], jefe: 'EMP-002' },
  ],

  contratos: [
    { id: 'CON-001', empleado: 'EMP-001', tipo: 'Indefinido',         inicio: '01/01/2018', fin: '',           salario: 4500.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 0, obs: '' },
    { id: 'CON-002', empleado: 'EMP-002', tipo: 'Indefinido',         inicio: '05/09/2019', fin: '',           salario: 3100.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 0, obs: '' },
    { id: 'CON-003', empleado: 'EMP-003', tipo: 'Indefinido',         inicio: '10/06/2020', fin: '',           salario: 3800.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 0, obs: '' },
    { id: 'CON-004', empleado: 'EMP-004', tipo: 'Indefinido',         inicio: '15/01/2022', fin: '',           salario: 2600.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 0, obs: '' },
    { id: 'CON-005', empleado: 'EMP-008', tipo: 'Tiempo determinado', inicio: '01/03/2025', fin: '01/09/2025', salario: 1750.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 1, obs: 'Segunda renovación' },
    { id: 'CON-006', empleado: 'EMP-009', tipo: 'Tiempo determinado', inicio: '15/02/2024', fin: '15/08/2025', salario: 1820.00, jornada: '40h/sem', estado: 'Vigente', renovaciones: 1, obs: '' },
    { id: 'CON-007', empleado: 'EMP-010', tipo: 'Tiempo determinado', inicio: '01/11/2024', fin: '01/05/2025', salario: 1680.00, jornada: '40h/sem', estado: 'Vencido', renovaciones: 0, obs: 'Pendiente renovar' },
  ],

  nomina: [
    { id: 'NOM-001', periodo: 'Mayo 2025', empleado: 'EMP-001', salarioBase: 4500.00, hExtras: 0, plusNoche: 0,   descuentos: 675.00, neto: 3825.00, estado: 'Pagada',    fechaPago: '30/05/2025' },
    { id: 'NOM-002', periodo: 'Mayo 2025', empleado: 'EMP-002', salarioBase: 3100.00, hExtras: 0, plusNoche: 0,   descuentos: 465.00, neto: 2635.00, estado: 'Pagada',    fechaPago: '30/05/2025' },
    { id: 'NOM-003', periodo: 'Mayo 2025', empleado: 'EMP-003', salarioBase: 3800.00, hExtras: 0, plusNoche: 0,   descuentos: 570.00, neto: 3230.00, estado: 'Pagada',    fechaPago: '30/05/2025' },
    { id: 'NOM-004', periodo: 'Mayo 2025', empleado: 'EMP-004', salarioBase: 2600.00, hExtras: 4, plusNoche: 0,   descuentos: 390.00, neto: 2274.00, estado: 'Pagada',    fechaPago: '30/05/2025' },
    { id: 'NOM-005', periodo: 'Mayo 2025', empleado: 'EMP-006', salarioBase: 2700.00, hExtras: 8, plusNoche: 270, descuentos: 445.50, neto: 2724.50, estado: 'Pagada',    fechaPago: '30/05/2025' },
    { id: 'NOM-006', periodo: 'Mayo 2025', empleado: 'EMP-008', salarioBase: 1750.00, hExtras: 0, plusNoche: 0,   descuentos: 262.50, neto: 1487.50, estado: 'Pendiente', fechaPago: '' },
    { id: 'NOM-007', periodo: 'Mayo 2025', empleado: 'EMP-009', salarioBase: 1820.00, hExtras: 6, plusNoche: 182, descuentos: 300.30, neto: 1757.70, estado: 'Pendiente', fechaPago: '' },
    { id: 'NOM-008', periodo: 'Mayo 2025', empleado: 'EMP-013', salarioBase: 1950.00, hExtras: 0, plusNoche: 0,   descuentos: 292.50, neto: 1657.50, estado: 'Pagada',    fechaPago: '30/05/2025' },
  ],

  asistencia: [
    /* Asistencias del día actual — se generan dinámicamente al iniciar */
  ],

  vacaciones: [
    { id: 'VAC-001', empleado: 'EMP-004', tipo: 'Vacaciones',      inicio: '01/07/2025', fin: '15/07/2025', dias: 15, estado: 'Aprobada',  aprobadoPor: 'Ana García', obs: '' },
    { id: 'VAC-002', empleado: 'EMP-008', tipo: 'Permiso médico',  inicio: '05/05/2025', fin: '07/05/2025', dias: 3,  estado: 'Aprobada',  aprobadoPor: 'Ana García', obs: 'Con justificante' },
    { id: 'VAC-003', empleado: 'EMP-006', tipo: 'Vacaciones',      inicio: '01/08/2025', fin: '31/08/2025', dias: 30, estado: 'Pendiente', aprobadoPor: '',           obs: '' },
    { id: 'VAC-004', empleado: 'EMP-012', tipo: 'Baja médica',     inicio: '28/04/2025', fin: '10/05/2025', dias: 12, estado: 'Aprobada',  aprobadoPor: 'Ana García', obs: 'Parte médico presentado' },
    { id: 'VAC-005', empleado: 'EMP-010', tipo: 'Permiso personal',inicio: '10/05/2025', fin: '10/05/2025', dias: 1,  estado: 'Pendiente', aprobadoPor: '',           obs: '' },
  ],

  evaluaciones: [
    { id: 'EVA-001', empleado: 'EMP-004', periodo: 'Q1 2025', puntualidad: 9, rendimiento: 8, trabajo_equipo: 9, cumplimiento: 10, total: 9.0, nivel: 'Excelente', evaluador: 'Juan Pérez',  fecha: '01/04/2025', obs: 'Referente del equipo' },
    { id: 'EVA-002', empleado: 'EMP-008', periodo: 'Q1 2025', puntualidad: 7, rendimiento: 8, trabajo_equipo: 8, cumplimiento: 8,  total: 7.8, nivel: 'Bueno',     evaluador: 'Carlos Ruiz', fecha: '01/04/2025', obs: '' },
    { id: 'EVA-003', empleado: 'EMP-006', periodo: 'Q1 2025', puntualidad: 6, rendimiento: 9, trabajo_equipo: 7, cumplimiento: 9,  total: 7.8, nivel: 'Bueno',     evaluador: 'Ana García',  fecha: '01/04/2025', obs: 'Mejorar puntualidad' },
    { id: 'EVA-004', empleado: 'EMP-002', periodo: 'Q1 2025', puntualidad: 10,rendimiento: 9, trabajo_equipo: 10,cumplimiento: 10, total: 9.8, nivel: 'Excelente', evaluador: 'Roberto Alves',fecha:'01/04/2025', obs: 'Destacada' },
    { id: 'EVA-005', empleado: 'EMP-010', periodo: 'Q1 2025', puntualidad: 8, rendimiento: 7, trabajo_equipo: 8, cumplimiento: 7,  total: 7.5, nivel: 'Bueno',     evaluador: 'Carmen López',fecha: '01/04/2025', obs: 'Período de adaptación' },
    { id: 'EVA-006', empleado: 'EMP-009', periodo: 'Q1 2025', puntualidad: 5, rendimiento: 7, trabajo_equipo: 6, cumplimiento: 7,  total: 6.3, nivel: 'Regular',   evaluador: 'Miguel Soto', fecha: '01/04/2025', obs: 'Plan de mejora activo' },
  ],

  postulantes: [
    { id: 'POS-001', nombre: 'Elena Vega',     cargo: 'Almacenero Auxiliar de Almacén',     zona: 'Zona A — Nave Principal',  fecha: '25/04/2025', estado: 'Entrevistado', cv: 'elena_vega_cv.pdf',   nota: 7.5, obs: 'Buena actitud' },
    { id: 'POS-002', nombre: 'Marco Silva',    cargo: 'Supervisor de Zona',       zona: 'Zona C — Expedición',      fecha: '28/04/2025', estado: 'Pendiente',    cv: 'marco_silva_cv.pdf',  nota: 0,   obs: '' },
    { id: 'POS-003', nombre: 'Carmen Ruiz',    cargo: 'Almacenero Auxiliar de Almacén',     zona: 'Zona B — Almacén Químicos',fecha: '02/05/2025', estado: 'Seleccionado', cv: 'carmen_ruiz_cv.pdf',  nota: 8.8, obs: 'Incorporación 01/06' },
    { id: 'POS-004', nombre: 'Diego Morales',  cargo: 'Técnico de Mantenimiento', zona: 'Zona A — Nave Principal',  fecha: '03/05/2025', estado: 'Pendiente',    cv: 'diego_morales_cv.pdf',nota: 0,   obs: '' },
    { id: 'POS-005', nombre: 'Isabel Castro',  cargo: 'Almacenero Auxiliar de Almacén',     zona: 'Zona E — Exterior',        fecha: '04/05/2025', estado: 'Descartado',   cv: 'isabel_castro_cv.pdf',nota: 4.2, obs: 'No cumple requisitos' },
  ],

  capacitaciones: [
    { id: 'CAP-001', nombre: 'Manejo de productos químicos',                tipo: 'Obligatoria', duracion: '8h',  fecha: '15/03/2025', instructor: 'SafeWork SL',           empleados: ['EMP-004','EMP-008','EMP-006','EMP-009'],                              estado: 'Completada' },
    { id: 'CAP-002', nombre: 'Prevención de Riesgos Laborales (PRL básica)',tipo: 'Obligatoria', duracion: '20h', fecha: '01/02/2025', instructor: 'PrevenSalud',           empleados: ['EMP-001','EMP-002','EMP-003','EMP-004','EMP-005','EMP-006','EMP-007','EMP-008','EMP-009','EMP-010','EMP-011','EMP-012','EMP-013'], estado: 'Completada' },
    { id: 'CAP-003', nombre: 'Primeros auxilios',                           tipo: 'Obligatoria', duracion: '6h',  fecha: '10/04/2025', instructor: 'Cruz Roja',             empleados: ['EMP-004','EMP-005','EMP-006'],                                        estado: 'Completada' },
    { id: 'CAP-004', nombre: 'Trabajo en altura',                           tipo: 'Obligatoria', duracion: '12h', fecha: '20/06/2025', instructor: 'AlturaSafe',            empleados: ['EMP-003','EMP-012'],                                                  estado: 'Programada' },
    { id: 'CAP-005', nombre: 'Gestión de equipos de limpieza',              tipo: 'Voluntaria',  duracion: '4h',  fecha: '05/05/2025', instructor: 'Ana García (interno)',  empleados: ['EMP-002','EMP-004','EMP-005','EMP-006'],                              estado: 'Completada' },
  ],

  usuarios: [
    { name: 'Ana García', email: 'agarcia@gea.com', rol: 'Jefe de RRHH', estado: 'Activo' },
    { name: 'Laura Díaz', email: 'ldiaz@gea.com',   rol: 'Asistente',    estado: 'Activo' },
  ],
};

/* Genera asistencias del día actual al cargar — para que sea siempre interactivo */
function initAsistenciaHoy() {
  if (DB.asistencia.length === 0) {
    const hoy = new Date().toLocaleDateString('es-ES');
    DB.empleados.filter(e => e.estado === 'Activo').forEach((e, i) => {
      DB.asistencia.push({
        id: 'ASI-' + String(i + 1).padStart(3, '0'),
        empleado: e.id, fecha: hoy,
        entrada: '', salida: '', horas: 0,
        estado: 'Sin marcar', obs: ''
      });
    });
  }
}
