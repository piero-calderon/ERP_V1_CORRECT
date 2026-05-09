/* ============================================================
   main.js — RRHH — Navigation + Modals + CRUD interactivo
   ============================================================ */

/* ── NAVIGATION ────────────────────────────────────────────── */
function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (el) el.classList.add('active');
  const [title, subtitle] = PAGE_TITLES[id] || [id, ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-sub').textContent = subtitle;
}

function updateSessionDisplay() {
  const data = localStorage.getItem('gea_session_user');
  const u = data ? JSON.parse(data) : (DB.usuarios[0] || {});
  if (!u.name) return;
  document.getElementById('session-user-name').textContent = u.name;
  document.getElementById('session-user-role').textContent = u.rol || 'RRHH';
  document.getElementById('user-avatar-initials').textContent = getInitials(u.name);
}

function updateNotifDot() {
  const n = DB.vacaciones.filter(v => v.estado === 'Pendiente').length
          + DB.contratos.filter(c => c.estado === 'Vencido').length
          + DB.nomina.filter(no => no.estado === 'Pendiente').length;
  document.getElementById('notif-dot').style.display = n > 0 ? '' : 'none';
}

let _notifOpen = false;
function toggleNotifPanel() {
  if (_notifOpen) { _notifOpen = false; return; }
  const alerts = [
    ...DB.vacaciones.filter(v => v.estado === 'Pendiente').map(v => `⏳ Permiso pendiente: ${getNombre(v.empleado)}`),
    ...DB.contratos.filter(c => c.estado === 'Vencido').map(c => `⚠️ Contrato vencido: ${getNombre(c.empleado)}`),
    ...DB.nomina.filter(n => n.estado === 'Pendiente').map(n => `💶 Nómina pendiente: ${getNombre(n.empleado)}`),
  ];
  showToast(alerts.length ? alerts.slice(0,3).join('\n') : 'Sin alertas activas ✓', alerts.length ? 'error' : 'success');
  _notifOpen = true;
  setTimeout(() => { _notifOpen = false; }, 3000);
}

function logoutUser() {
  localStorage.removeItem('gea_session_user');
  sessionStorage.removeItem('SESSION_USER');
  window.location.replace('../login.html');
}

/* ── MODAL UTILS ───────────────────────────────────────────── */
let editIdx = {};
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function openNewModal() {
  const p = document.querySelector('.page.active')?.id;
  if      (p === 'page-empleados')      openNewEmp();
  else if (p === 'page-contratos')      openNewCon();
  else if (p === 'page-nomina')         openNewNom();
  else if (p === 'page-vacaciones')     openNewVac();
  else if (p === 'page-evaluaciones')   openNewEva();
  else if (p === 'page-reclutamiento')  openNewPos();
  else if (p === 'page-capacitaciones') openNewCap();
  else showToast('Selecciona una sección para agregar', '');
}

document.addEventListener('click', e => {
  document.querySelectorAll('.modal-overlay.open').forEach(o => { if (e.target === o) o.classList.remove('open'); });
});

/* ============================================================
   EMPLEADO — Modal con secciones organizadas
   ============================================================ */
function openNewEmp(idx) {
  editIdx.emp = idx !== undefined ? idx : null;
  const e = editIdx.emp !== null ? DB.empleados[editIdx.emp] : null;
  document.getElementById('modal-emp-title').textContent = e ? '✏️ Editar Empleado' : '➕ Nuevo Empleado';

  ['emp-nombre','emp-dni','emp-email','emp-telefono','emp-uniforme'].forEach(id => {
    const field = id.replace('emp-','');
    document.getElementById(id).value = e?.[field] || '';
  });
  document.getElementById('emp-salario').value = e?.salario || '';
  document.getElementById('emp-ingreso').value = e ? e.ingreso.split('/').reverse().join('-') : todayISO();

  fillSelect('emp-cargo',    DB.cargos,         e?.cargo    || DB.cargos[0]);
  fillSelect('emp-depto',    DB.departamentos,  e?.depto    || DB.departamentos[0]);
  fillSelect('emp-zona',     DB.zonas,          e?.zona     || DB.zonas[0]);
  fillSelect('emp-turno',    DB.turnos,         e?.turno    || DB.turnos[0]);
  fillSelect('emp-contrato', ['Indefinido','Tiempo determinado'], e?.contrato || 'Indefinido');
  fillSelect('emp-estado',   ['Activo','Inactivo'],                e?.estado   || 'Activo');
  fillSelectEmpleados('emp-jefe', e?.jefe || '', true);

  /* CAMPO CONDICIONAL: fin de contrato sólo si determinado */
  const finField = document.getElementById('emp-contratoFin-wrap');
  if (e?.contrato === 'Tiempo determinado') {
    finField.style.display = '';
    document.getElementById('emp-contratoFin').value = e?.contratoFin ? e.contratoFin.split('/').reverse().join('-') : '';
  } else {
    finField.style.display = 'none';
    document.getElementById('emp-contratoFin').value = '';
  }

  /* Listener para mostrar/ocultar fin de contrato */
  document.getElementById('emp-contrato').onchange = function() {
    const fin = document.getElementById('emp-contratoFin-wrap');
    if (this.value === 'Tiempo determinado') {
      fin.style.display = '';
      if (!document.getElementById('emp-contratoFin').value) {
        const d = new Date();
        d.setMonth(d.getMonth() + 6);
        document.getElementById('emp-contratoFin').value = d.toISOString().split('T')[0];
      }
    } else {
      fin.style.display = 'none';
      document.getElementById('emp-contratoFin').value = '';
    }
  };

  /* Checkboxes EPP */
  document.getElementById('emp-epp-checks').innerHTML = DB.eppLista.map(item => {
    const checked = e?.epp?.includes(item) ? 'checked' : '';
    return `<label class="check-pill"><input type="checkbox" value="${item}" ${checked}><span>${item}</span></label>`;
  }).join('');

  /* Checkboxes Capacitaciones */
  document.getElementById('emp-cap-checks').innerHTML = DB.capacitacionesLista.map(item => {
    const checked = e?.capacitaciones?.includes(item) ? 'checked' : '';
    return `<label class="check-pill"><input type="checkbox" value="${item}" ${checked}><span>${item}</span></label>`;
  }).join('');

  openModal('modal-emp');
}

function saveEmp() {
  const nombre = document.getElementById('emp-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }
  if (!document.getElementById('emp-dni').value.trim()) { showToast('El DNI es obligatorio', 'error'); return; }

  const [y,m,d] = document.getElementById('emp-ingreso').value.split('-');
  const finRaw = document.getElementById('emp-contratoFin').value;
  let contratoFin = '';
  if (finRaw) { const [yf,mf,df] = finRaw.split('-'); contratoFin = `${df}/${mf}/${yf}`; }

  const epp = [...document.querySelectorAll('#emp-epp-checks input:checked')].map(i => i.value);
  const caps = [...document.querySelectorAll('#emp-cap-checks input:checked')].map(i => i.value);

  const entry = {
    id:       editIdx.emp !== null ? DB.empleados[editIdx.emp].id : nextId(DB.empleados, 'EMP', 3),
    nombre, dni: document.getElementById('emp-dni').value,
    cargo:    document.getElementById('emp-cargo').value,
    depto:    document.getElementById('emp-depto').value,
    zona:     document.getElementById('emp-zona').value,
    turno:    document.getElementById('emp-turno').value,
    contrato: document.getElementById('emp-contrato').value,
    estado:   document.getElementById('emp-estado').value,
    ingreso:  `${d}/${m}/${y}`,
    salario:  parseFloat(document.getElementById('emp-salario').value) || 0,
    email:    document.getElementById('emp-email').value,
    telefono: document.getElementById('emp-telefono').value,
    uniforme: document.getElementById('emp-uniforme').value,
    epp, capacitaciones: caps,
    jefe:     document.getElementById('emp-jefe').value,
    contratoFin,
  };

  if (editIdx.emp !== null) DB.empleados[editIdx.emp] = entry;
  else DB.empleados.unshift(entry);

  editIdx.emp = null;
  renderAll();
  closeModal('modal-emp');
  showToast(`Empleado ${entry.id} guardado ✓`, 'success');
}

function deleteEmp(i) {
  confirmAction(`¿Eliminar a ${DB.empleados[i].nombre}? Se eliminarán también sus registros relacionados.`, () => {
    const id = DB.empleados[i].id;
    DB.empleados.splice(i, 1);
    DB.empleados.forEach(e => { if (e.jefe === id) e.jefe = ''; });
    renderAll();
    showToast('Empleado eliminado');
  });
}

/* ============================================================
   FICHA DETALLE EMPLEADO
   ============================================================ */
function showEmpDetail(id) {
  const e = getEmpleado(id);
  if (!e) return;

  const subordinados = DB.empleados.filter(x => x.jefe === id);
  const jefe = e.jefe ? getEmpleado(e.jefe) : null;
  const contrato = DB.contratos.find(c => c.empleado === id && c.estado === 'Vigente');
  const ultimaEval = DB.evaluaciones.filter(ev => ev.empleado === id).slice(-1)[0];
  const vacacionesAct = DB.vacaciones.filter(v => v.empleado === id);

  document.getElementById('detail-content').innerHTML = `
    <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
      ${avatar(e.nombre, 64)}
      <div style="flex:1">
        <div style="font-size:20px;font-weight:600;color:var(--text)">${e.nombre}</div>
        <div style="font-size:13px;color:var(--text2);margin-top:2px">${e.cargo} · ${e.depto}</div>
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
          ${turnoChip(e.turno)}${badgeStatus(e.estado)}${badgeStatus(e.contrato)}
        </div>
      </div>
      <div style="text-align:right">
        <div style="font-size:20px;font-weight:700;color:var(--green)">${fmt(e.salario)}</div>
        <div style="font-size:10px;color:var(--text3)">salario bruto/mes</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;margin-bottom:16px">
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">ID</span><span class="detail-val code">${e.id}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">DNI</span><span class="detail-val code">${e.dni}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Email</span><span class="detail-val" style="font-size:11px">${e.email}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Teléfono</span><span class="detail-val code">${e.telefono}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Zona</span><span class="detail-val">${e.zona.split('—')[1]?.trim() || e.zona}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Ingreso</span><span class="detail-val code">${e.ingreso}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Uniforme</span><span class="detail-val">Talla ${e.uniforme}</span></div>
      <div class="detail-row" style="border:none;padding:6px 0"><span class="detail-key">Reporta a</span><span class="detail-val" style="font-size:11px">${jefe ? jefe.nombre : '— ninguno —'}</span></div>
      ${e.contrato === 'Tiempo determinado' && e.contratoFin ? `<div class="detail-row" style="border:none;padding:6px 0;grid-column:span 2"><span class="detail-key">⏰ Fin de contrato</span><span class="detail-val code" style="color:var(--amber)">${e.contratoFin}</span></div>` : ''}
    </div>

    <div style="margin-bottom:14px">
      <div style="font-size:10px;color:var(--text3);font-weight:600;letter-spacing:.5px;text-transform:uppercase;margin-bottom:6px">🦺 EPP asignado</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px">
        ${e.epp?.length ? e.epp.map(x => `<span class="badge b-blue" style="font-size:10px">${x}</span>`).join('') : '<span style="color:var(--text3);font-size:11px">Sin EPP asignado</span>'}
      </div>
    </div>

    <div style="margin-bottom:14px">
      <div style="font-size:10px;color:var(--text3);font-weight:600;letter-spacing:.5px;text-transform:uppercase;margin-bottom:6px">🎓 Capacitaciones</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px">
        ${e.capacitaciones?.length ? e.capacitaciones.map(x => `<span class="badge b-green" style="font-size:10px">${x}</span>`).join('') : '<span style="color:var(--text3);font-size:11px">Sin capacitaciones</span>'}
      </div>
    </div>

    ${ultimaEval ? `
    <div style="margin-bottom:14px;padding:10px;background:var(--bg3);border-radius:8px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div style="font-size:10px;color:var(--text3);font-weight:600;letter-spacing:.5px;text-transform:uppercase">Última evaluación · ${ultimaEval.periodo}</div>
          <div style="font-size:18px;font-weight:700;color:var(--blue);margin-top:2px">${ultimaEval.total} / 10</div>
        </div>
        ${nivelChip(ultimaEval.nivel)}
      </div>
    </div>` : ''}

    ${subordinados.length ? `
    <div style="margin-bottom:14px">
      <div style="font-size:10px;color:var(--text3);font-weight:600;letter-spacing:.5px;text-transform:uppercase;margin-bottom:6px">👥 Reportan a esta persona (${subordinados.length})</div>
      <div style="display:flex;flex-direction:column;gap:6px">
        ${subordinados.map(s => `<div style="display:flex;align-items:center;gap:8px;padding:6px;background:var(--bg3);border-radius:6px">${avatar(s.nombre, 28)}<div style="flex:1"><div style="font-size:12px;color:var(--text)">${s.nombre}</div><div style="font-size:10px;color:var(--text3)">${s.cargo}</div></div></div>`).join('')}
      </div>
    </div>` : ''}
  `;
  document.getElementById('modal-detail-title').textContent = '👤 ' + e.nombre;
  openModal('modal-detail');
}

/* ============================================================
   CONTRATO — Con campo Fin condicional al tipo
   ============================================================ */
function openNewCon(idx) {
  editIdx.con = idx !== undefined ? idx : null;
  const c = editIdx.con !== null ? DB.contratos[editIdx.con] : null;
  document.getElementById('modal-con-title').textContent = c ? '✏️ Editar Contrato' : '➕ Nuevo Contrato';

  document.getElementById('con-salario').value = c?.salario || '';
  document.getElementById('con-jornada').value = c?.jornada || '40h/sem';
  document.getElementById('con-obs').value = c?.obs || '';
  document.getElementById('con-renovaciones').value = c?.renovaciones || 0;
  document.getElementById('con-inicio').value = c ? c.inicio.split('/').reverse().join('-') : todayISO();

  fillSelectEmpleados('con-empleado', c?.empleado || '');
  fillSelect('con-tipo', ['Indefinido','Tiempo determinado'], c?.tipo || 'Indefinido');
  fillSelect('con-estado', ['Vigente','Vencido'], c?.estado || 'Vigente');

  /* CAMPO FIN CONDICIONAL */
  const finWrap = document.getElementById('con-fin-wrap');
  if (c?.tipo === 'Tiempo determinado') {
    finWrap.style.display = '';
    document.getElementById('con-fin').value = c?.fin ? c.fin.split('/').reverse().join('-') : '';
  } else {
    finWrap.style.display = 'none';
    document.getElementById('con-fin').value = '';
  }

  document.getElementById('con-tipo').onchange = function() {
    const fw = document.getElementById('con-fin-wrap');
    if (this.value === 'Tiempo determinado') {
      fw.style.display = '';
      const f = document.getElementById('con-fin');
      if (!f.value) {
        const d = new Date();
        d.setMonth(d.getMonth() + 6);
        f.value = d.toISOString().split('T')[0];
      }
    } else {
      fw.style.display = 'none';
      document.getElementById('con-fin').value = '';
    }
  };

  openModal('modal-con');
}

function saveCon() {
  const empId = document.getElementById('con-empleado').value;
  if (!empId) { showToast('Selecciona un empleado', 'error'); return; }

  const [yi,mi,di] = document.getElementById('con-inicio').value.split('-');
  const tipo = document.getElementById('con-tipo').value;
  let finFmt = '';
  if (tipo === 'Tiempo determinado') {
    const finRaw = document.getElementById('con-fin').value;
    if (!finRaw) { showToast('Indica fecha de fin para contrato determinado', 'error'); return; }
    const [yf,mf,df] = finRaw.split('-');
    finFmt = `${df}/${mf}/${yf}`;
  }

  const entry = {
    id: editIdx.con !== null ? DB.contratos[editIdx.con].id : nextId(DB.contratos, 'CON', 3),
    empleado: empId, tipo,
    inicio: `${di}/${mi}/${yi}`, fin: finFmt,
    salario: parseFloat(document.getElementById('con-salario').value) || 0,
    jornada: document.getElementById('con-jornada').value,
    estado: document.getElementById('con-estado').value,
    renovaciones: parseInt(document.getElementById('con-renovaciones').value) || 0,
    obs: document.getElementById('con-obs').value,
  };

  if (editIdx.con !== null) DB.contratos[editIdx.con] = entry;
  else DB.contratos.unshift(entry);

  editIdx.con = null;
  renderAll();
  closeModal('modal-con');
  showToast(`Contrato ${entry.id} guardado ✓`, 'success');
}

function deleteCon(i) {
  confirmAction(`¿Eliminar contrato ${DB.contratos[i].id}?`, () => {
    DB.contratos.splice(i, 1); renderAll(); showToast('Contrato eliminado');
  });
}

/* ============================================================
   NÓMINA
   ============================================================ */
function openNewNom(idx) {
  editIdx.nom = idx !== undefined ? idx : null;
  const n = editIdx.nom !== null ? DB.nomina[editIdx.nom] : null;
  document.getElementById('modal-nom-title').textContent = n ? '✏️ Editar Nómina' : '➕ Nueva Nómina';

  document.getElementById('nom-salarioBase').value = n?.salarioBase || '';
  document.getElementById('nom-hExtras').value = n?.hExtras || 0;
  document.getElementById('nom-plusNoche').value = n?.plusNoche || 0;
  document.getElementById('nom-descuentos').value = n?.descuentos || 0;
  document.getElementById('nom-neto').value = n?.neto || 0;
  document.getElementById('nom-fechaPago').value = n?.fechaPago ? n.fechaPago.split('/').reverse().join('-') : '';

  fillSelectEmpleados('nom-empleado', n?.empleado || '');
  fillSelect('nom-periodo', DB.periodos, n?.periodo || DB.periodos[DB.periodos.length-1]);
  fillSelect('nom-estado', ['Pendiente','Pagada'], n?.estado || 'Pendiente');

  /* Auto-fill salario base al cambiar empleado */
  document.getElementById('nom-empleado').onchange = function() {
    const emp = getEmpleado(this.value);
    if (emp && !n) {
      document.getElementById('nom-salarioBase').value = emp.salario;
      document.getElementById('nom-descuentos').value = (emp.salario * 0.15).toFixed(2);
      calcNeto();
    }
  };
  ['nom-salarioBase','nom-hExtras','nom-plusNoche','nom-descuentos'].forEach(id => {
    document.getElementById(id).oninput = calcNeto;
  });

  openModal('modal-nom');
}

function calcNeto() {
  const base = parseFloat(document.getElementById('nom-salarioBase').value) || 0;
  const hExt = parseFloat(document.getElementById('nom-hExtras').value) || 0;
  const plus = parseFloat(document.getElementById('nom-plusNoche').value) || 0;
  const desc = parseFloat(document.getElementById('nom-descuentos').value) || 0;
  const valorHora = base / 160;
  const totalHExtras = hExt * valorHora * 1.5;
  document.getElementById('nom-neto').value = (base + totalHExtras + plus - desc).toFixed(2);
}

function saveNom() {
  const empId = document.getElementById('nom-empleado').value;
  if (!empId) { showToast('Selecciona un empleado', 'error'); return; }
  const fechaRaw = document.getElementById('nom-fechaPago').value;
  let fechaFmt = '';
  if (fechaRaw) { const [y,m,d] = fechaRaw.split('-'); fechaFmt = `${d}/${m}/${y}`; }

  const entry = {
    id: editIdx.nom !== null ? DB.nomina[editIdx.nom].id : nextId(DB.nomina, 'NOM', 3),
    periodo: document.getElementById('nom-periodo').value, empleado: empId,
    salarioBase: parseFloat(document.getElementById('nom-salarioBase').value) || 0,
    hExtras: parseFloat(document.getElementById('nom-hExtras').value) || 0,
    plusNoche: parseFloat(document.getElementById('nom-plusNoche').value) || 0,
    descuentos: parseFloat(document.getElementById('nom-descuentos').value) || 0,
    neto: parseFloat(document.getElementById('nom-neto').value) || 0,
    estado: document.getElementById('nom-estado').value, fechaPago: fechaFmt,
  };

  if (editIdx.nom !== null) DB.nomina[editIdx.nom] = entry;
  else DB.nomina.unshift(entry);

  editIdx.nom = null;
  renderAll();
  closeModal('modal-nom');
  showToast('Nómina guardada ✓', 'success');
}

function deleteNom(i) {
  confirmAction(`¿Eliminar nómina ${DB.nomina[i].id}?`, () => {
    DB.nomina.splice(i, 1); renderAll(); showToast('Nómina eliminada');
  });
}

/* ============================================================
   ASISTENCIA INTERACTIVA — botones rápidos por empleado
   ============================================================ */
function marcarAsistencia(empId, estado) {
  const hoy = todayLocal();
  let asi = DB.asistencia.find(a => a.empleado === empId && a.fecha === hoy);

  if (!asi) {
    asi = {
      id: nextId(DB.asistencia, 'ASI', 3),
      empleado: empId, fecha: hoy,
      entrada: '', salida: '', horas: 0, estado: 'Sin marcar', obs: '',
    };
    DB.asistencia.push(asi);
  }

  const ahora = new Date();
  const hhmm = String(ahora.getHours()).padStart(2,'0') + ':' + String(ahora.getMinutes()).padStart(2,'0');

  asi.estado = estado;
  if (estado === 'Presente') {
    if (!asi.entrada) asi.entrada = hhmm;
    asi.horas = 8.0;
  } else if (estado === 'Tardanza') {
    if (!asi.entrada) asi.entrada = hhmm;
    asi.horas = 7.5;
  } else if (estado === 'Ausente') {
    asi.entrada = ''; asi.salida = ''; asi.horas = 0;
  } else if (estado === 'Justificado') {
    asi.horas = 0;
  }

  renderAsistenciaInteractiva();
  renderAsistenciaTabla();
  showToast(`${getNombre(empId)} → ${estado}`, estado === 'Presente' ? 'success' : '');
}

function marcarSalida(empId) {
  const hoy = todayLocal();
  const asi = DB.asistencia.find(a => a.empleado === empId && a.fecha === hoy);
  if (!asi || !asi.entrada) {
    showToast('Marca primero la entrada', 'error');
    return;
  }
  const ahora = new Date();
  const hhmm = String(ahora.getHours()).padStart(2,'0') + ':' + String(ahora.getMinutes()).padStart(2,'0');
  asi.salida = hhmm;
  /* Calcular horas reales */
  const [eH, eM] = asi.entrada.split(':').map(Number);
  const [sH, sM] = hhmm.split(':').map(Number);
  let mins = (sH * 60 + sM) - (eH * 60 + eM);
  if (mins < 0) mins += 24 * 60;
  asi.horas = Math.round((mins / 60) * 10) / 10;
  renderAsistenciaInteractiva();
  renderAsistenciaTabla();
  showToast(`Salida registrada ${hhmm} · ${asi.horas}h trabajadas`, 'success');
}

function abrirAsistenciaObs(empId) {
  const hoy = todayLocal();
  const asi = DB.asistencia.find(a => a.empleado === empId && a.fecha === hoy);
  document.getElementById('obs-emp-id').value = empId;
  document.getElementById('obs-text').value = asi?.obs || '';
  document.getElementById('obs-emp-name').textContent = getNombre(empId);
  openModal('modal-obs');
}

function guardarAsistenciaObs() {
  const empId = document.getElementById('obs-emp-id').value;
  const hoy = todayLocal();
  const asi = DB.asistencia.find(a => a.empleado === empId && a.fecha === hoy);
  if (asi) {
    asi.obs = document.getElementById('obs-text').value;
    renderAsistenciaInteractiva();
    renderAsistenciaTabla();
    closeModal('modal-obs');
    showToast('Observación guardada ✓', 'success');
  }
}

/* ============================================================
   VACACIONES
   ============================================================ */
function openNewVac(idx) {
  editIdx.vac = idx !== undefined ? idx : null;
  const v = editIdx.vac !== null ? DB.vacaciones[editIdx.vac] : null;
  document.getElementById('modal-vac-title').textContent = v ? '✏️ Editar Solicitud' : '➕ Nueva Solicitud';

  document.getElementById('vac-dias').value = v?.dias || '';
  document.getElementById('vac-obs').value = v?.obs || '';
  document.getElementById('vac-inicio').value = v ? v.inicio.split('/').reverse().join('-') : todayISO();
  document.getElementById('vac-fin').value = v?.fin ? v.fin.split('/').reverse().join('-') : '';

  fillSelectEmpleados('vac-empleado', v?.empleado || '');
  fillSelect('vac-tipo', DB.tiposPermiso, v?.tipo || 'Vacaciones');
  fillSelect('vac-estado', ['Pendiente','Aprobada','Rechazada'], v?.estado || 'Pendiente');
  fillSelect('vac-aprobadoPor', ['', ...DB.usuarios.map(u => u.name)], v?.aprobadoPor || '');

  /* Auto-cálculo de días */
  const calcDias = () => {
    const ini = document.getElementById('vac-inicio').value;
    const fin = document.getElementById('vac-fin').value;
    if (ini && fin) {
      const diff = Math.round((new Date(fin) - new Date(ini)) / 86400000) + 1;
      if (diff > 0) document.getElementById('vac-dias').value = diff;
    }
  };
  document.getElementById('vac-inicio').oninput = calcDias;
  document.getElementById('vac-fin').oninput = calcDias;

  openModal('modal-vac');
}

function saveVac() {
  const empId = document.getElementById('vac-empleado').value;
  if (!empId) { showToast('Selecciona un empleado', 'error'); return; }

  const [yi,mi,di] = document.getElementById('vac-inicio').value.split('-');
  const finRaw = document.getElementById('vac-fin').value;
  let finFmt = '';
  if (finRaw) { const [yf,mf,df] = finRaw.split('-'); finFmt = `${df}/${mf}/${yf}`; }

  const entry = {
    id: editIdx.vac !== null ? DB.vacaciones[editIdx.vac].id : nextId(DB.vacaciones, 'VAC', 3),
    empleado: empId, tipo: document.getElementById('vac-tipo').value,
    inicio: `${di}/${mi}/${yi}`, fin: finFmt,
    dias: parseInt(document.getElementById('vac-dias').value) || 0,
    estado: document.getElementById('vac-estado').value,
    aprobadoPor: document.getElementById('vac-aprobadoPor').value,
    obs: document.getElementById('vac-obs').value,
  };

  if (editIdx.vac !== null) DB.vacaciones[editIdx.vac] = entry;
  else DB.vacaciones.unshift(entry);

  editIdx.vac = null;
  renderAll();
  closeModal('modal-vac');
  showToast('Solicitud guardada ✓', 'success');
}

function aprobarVac(i) {
  DB.vacaciones[i].estado = 'Aprobada';
  const u = JSON.parse(localStorage.getItem('gea_session_user') || '{}');
  DB.vacaciones[i].aprobadoPor = u.name || 'Ana García';
  renderAll();
  showToast('Solicitud aprobada ✓', 'success');
}

function rechazarVac(i) {
  DB.vacaciones[i].estado = 'Rechazada';
  const u = JSON.parse(localStorage.getItem('gea_session_user') || '{}');
  DB.vacaciones[i].aprobadoPor = u.name || 'Ana García';
  renderAll();
  showToast('Solicitud rechazada');
}

function deleteVac(i) {
  confirmAction(`¿Eliminar solicitud ${DB.vacaciones[i].id}?`, () => {
    DB.vacaciones.splice(i, 1); renderAll(); showToast('Solicitud eliminada');
  });
}

/* ============================================================
   EVALUACIÓN
   ============================================================ */
function openNewEva(idx) {
  editIdx.eva = idx !== undefined ? idx : null;
  const e = editIdx.eva !== null ? DB.evaluaciones[editIdx.eva] : null;
  document.getElementById('modal-eva-title').textContent = e ? '✏️ Editar Evaluación' : '➕ Nueva Evaluación';

  ['eva-puntualidad','eva-rendimiento','eva-trabajo_equipo','eva-cumplimiento'].forEach(id => {
    document.getElementById(id).value = e?.[id.replace('eva-','')] ?? 5;
  });
  document.getElementById('eva-obs').value = e?.obs || '';
  document.getElementById('eva-fecha').value = e ? e.fecha.split('/').reverse().join('-') : todayISO();

  fillSelectEmpleados('eva-empleado', e?.empleado || '');
  fillSelect('eva-periodo', DB.periodos, e?.periodo || DB.periodos[DB.periodos.length-1]);
  fillSelect('eva-evaluador', DB.empleados.map(emp => emp.nombre), e?.evaluador || DB.empleados[0]?.nombre);

  /* Visualizador de promedio en tiempo real */
  const updateMedia = () => {
    const p = parseFloat(document.getElementById('eva-puntualidad').value) || 0;
    const r = parseFloat(document.getElementById('eva-rendimiento').value) || 0;
    const t = parseFloat(document.getElementById('eva-trabajo_equipo').value) || 0;
    const c = parseFloat(document.getElementById('eva-cumplimiento').value) || 0;
    const total = Math.round(((p + r + t + c) / 4) * 10) / 10;
    const nivel = total >= 9 ? 'Excelente' : total >= 7.5 ? 'Bueno' : total >= 6 ? 'Regular' : 'Deficiente';
    const color = total >= 9 ? 'var(--green)' : total >= 7.5 ? 'var(--blue)' : total >= 6 ? 'var(--amber)' : 'var(--red)';
    document.getElementById('eva-total-display').innerHTML = `<div style="font-size:32px;font-weight:700;color:${color}">${total}</div><div style="font-size:11px;color:var(--text3)">${nivel}</div>`;
  };
  ['eva-puntualidad','eva-rendimiento','eva-trabajo_equipo','eva-cumplimiento'].forEach(id => {
    document.getElementById(id).oninput = updateMedia;
  });
  updateMedia();

  openModal('modal-eva');
}

function saveEva() {
  const empId = document.getElementById('eva-empleado').value;
  if (!empId) { showToast('Selecciona un empleado', 'error'); return; }

  const p = parseFloat(document.getElementById('eva-puntualidad').value) || 0;
  const r = parseFloat(document.getElementById('eva-rendimiento').value) || 0;
  const t = parseFloat(document.getElementById('eva-trabajo_equipo').value) || 0;
  const c = parseFloat(document.getElementById('eva-cumplimiento').value) || 0;
  const total = Math.round(((p + r + t + c) / 4) * 10) / 10;
  const nivel = total >= 9 ? 'Excelente' : total >= 7.5 ? 'Bueno' : total >= 6 ? 'Regular' : 'Deficiente';
  const [y,m,d] = document.getElementById('eva-fecha').value.split('-');

  const entry = {
    id: editIdx.eva !== null ? DB.evaluaciones[editIdx.eva].id : nextId(DB.evaluaciones, 'EVA', 3),
    empleado: empId, periodo: document.getElementById('eva-periodo').value,
    puntualidad: p, rendimiento: r, trabajo_equipo: t, cumplimiento: c, total, nivel,
    evaluador: document.getElementById('eva-evaluador').value,
    fecha: `${d}/${m}/${y}`, obs: document.getElementById('eva-obs').value,
  };

  if (editIdx.eva !== null) DB.evaluaciones[editIdx.eva] = entry;
  else DB.evaluaciones.unshift(entry);

  editIdx.eva = null;
  renderAll();
  closeModal('modal-eva');
  showToast('Evaluación guardada ✓', 'success');
}

function deleteEva(i) {
  confirmAction(`¿Eliminar evaluación?`, () => {
    DB.evaluaciones.splice(i, 1); renderAll(); showToast('Evaluación eliminada');
  });
}

/* ============================================================
   POSTULANTE / RECLUTAMIENTO
   ============================================================ */
function openNewPos(idx) {
  editIdx.pos = idx !== undefined ? idx : null;
  const p = editIdx.pos !== null ? DB.postulantes[editIdx.pos] : null;
  document.getElementById('modal-pos-title').textContent = p ? '✏️ Editar Postulante' : '➕ Nuevo Postulante';

  document.getElementById('pos-nombre').value = p?.nombre || '';
  document.getElementById('pos-cv').value = p?.cv || '';
  document.getElementById('pos-nota').value = p?.nota || 0;
  document.getElementById('pos-obs').value = p?.obs || '';
  document.getElementById('pos-fecha').value = p ? p.fecha.split('/').reverse().join('-') : todayISO();

  fillSelect('pos-cargo', DB.cargos, p?.cargo || DB.cargos[0]);
  fillSelect('pos-zona', DB.zonas, p?.zona || DB.zonas[0]);
  fillSelect('pos-estado', ['Pendiente','Entrevistado','Seleccionado','Descartado'], p?.estado || 'Pendiente');

  openModal('modal-pos');
}

function savePos() {
  const nombre = document.getElementById('pos-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }
  const [y,m,d] = document.getElementById('pos-fecha').value.split('-');

  const entry = {
    id: editIdx.pos !== null ? DB.postulantes[editIdx.pos].id : nextId(DB.postulantes, 'POS', 3),
    nombre, cargo: document.getElementById('pos-cargo').value,
    zona: document.getElementById('pos-zona').value,
    fecha: `${d}/${m}/${y}`, estado: document.getElementById('pos-estado').value,
    cv: document.getElementById('pos-cv').value,
    nota: parseFloat(document.getElementById('pos-nota').value) || 0,
    obs: document.getElementById('pos-obs').value,
  };

  if (editIdx.pos !== null) DB.postulantes[editIdx.pos] = entry;
  else DB.postulantes.unshift(entry);

  editIdx.pos = null;
  renderAll();
  closeModal('modal-pos');
  showToast('Postulante guardado ✓', 'success');
}

function deletePos(i) {
  confirmAction(`¿Eliminar postulante ${DB.postulantes[i].nombre}?`, () => {
    DB.postulantes.splice(i, 1); renderAll(); showToast('Postulante eliminado');
  });
}

/* ============================================================
   CAPACITACIÓN — selección de empleados con checkboxes
   ============================================================ */
function openNewCap(idx) {
  editIdx.cap = idx !== undefined ? idx : null;
  const c = editIdx.cap !== null ? DB.capacitaciones[editIdx.cap] : null;
  document.getElementById('modal-cap-title').textContent = c ? '✏️ Editar Capacitación' : '➕ Nueva Capacitación';

  document.getElementById('cap-nombre').value = c?.nombre || '';
  document.getElementById('cap-duracion').value = c?.duracion || '';
  document.getElementById('cap-instructor').value = c?.instructor || '';
  document.getElementById('cap-fecha').value = c ? c.fecha.split('/').reverse().join('-') : todayISO();

  fillSelect('cap-tipo', ['Obligatoria','Voluntaria'], c?.tipo || 'Obligatoria');
  fillSelect('cap-estado', ['Programada','Completada'], c?.estado || 'Programada');

  /* Checkboxes empleados */
  document.getElementById('cap-emp-checks').innerHTML = DB.empleados.filter(e => e.estado === 'Activo').map(e => {
    const checked = c?.empleados?.includes(e.id) ? 'checked' : '';
    return `<label class="check-pill"><input type="checkbox" value="${e.id}" ${checked}><span>${e.nombre} <span style="color:var(--text3);font-size:10px">(${e.id})</span></span></label>`;
  }).join('');

  openModal('modal-cap');
}

function saveCap() {
  const nombre = document.getElementById('cap-nombre').value.trim();
  if (!nombre) { showToast('El nombre es obligatorio', 'error'); return; }
  const [y,m,d] = document.getElementById('cap-fecha').value.split('-');
  const empleados = [...document.querySelectorAll('#cap-emp-checks input:checked')].map(i => i.value);

  const entry = {
    id: editIdx.cap !== null ? DB.capacitaciones[editIdx.cap].id : nextId(DB.capacitaciones, 'CAP', 3),
    nombre, tipo: document.getElementById('cap-tipo').value,
    duracion: document.getElementById('cap-duracion').value,
    fecha: `${d}/${m}/${y}`, instructor: document.getElementById('cap-instructor').value,
    empleados, estado: document.getElementById('cap-estado').value,
  };

  if (editIdx.cap !== null) DB.capacitaciones[editIdx.cap] = entry;
  else DB.capacitaciones.unshift(entry);

  editIdx.cap = null;
  renderAll();
  closeModal('modal-cap');
  showToast('Capacitación guardada ✓', 'success');
}

function deleteCap(i) {
  confirmAction(`¿Eliminar capacitación?`, () => {
    DB.capacitaciones.splice(i, 1); renderAll(); showToast('Capacitación eliminada');
  });
}

/* ============================================================
   ORGANIGRAMA — agregar subordinado desde nodo
   ============================================================ */
function agregarSubordinado(jefeId) {
  /* Abre el modal de empleado con jefe ya pre-seleccionado */
  editIdx.emp = null;
  const e = null;
  document.getElementById('modal-emp-title').textContent = '➕ Nuevo Subordinado de ' + getNombre(jefeId);

  ['emp-nombre','emp-dni','emp-email','emp-telefono','emp-uniforme','emp-salario'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('emp-ingreso').value = todayISO();

  fillSelect('emp-cargo',    DB.cargos,         DB.cargos[0]);
  fillSelect('emp-depto',    DB.departamentos,  DB.departamentos[0]);
  fillSelect('emp-zona',     DB.zonas,          DB.zonas[0]);
  fillSelect('emp-turno',    DB.turnos,         DB.turnos[0]);
  fillSelect('emp-contrato', ['Indefinido','Tiempo determinado'], 'Indefinido');
  fillSelect('emp-estado',   ['Activo','Inactivo'], 'Activo');
  fillSelectEmpleados('emp-jefe', jefeId, true);

  document.getElementById('emp-contratoFin-wrap').style.display = 'none';
  document.getElementById('emp-contratoFin').value = '';

  document.getElementById('emp-contrato').onchange = function() {
    const fin = document.getElementById('emp-contratoFin-wrap');
    if (this.value === 'Tiempo determinado') {
      fin.style.display = '';
      const d = new Date(); d.setMonth(d.getMonth() + 6);
      document.getElementById('emp-contratoFin').value = d.toISOString().split('T')[0];
    } else {
      fin.style.display = 'none';
      document.getElementById('emp-contratoFin').value = '';
    }
  };

  document.getElementById('emp-epp-checks').innerHTML = DB.eppLista.map(item =>
    `<label class="check-pill"><input type="checkbox" value="${item}"><span>${item}</span></label>`).join('');
  document.getElementById('emp-cap-checks').innerHTML = DB.capacitacionesLista.map(item =>
    `<label class="check-pill"><input type="checkbox" value="${item}"><span>${item}</span></label>`).join('');

  openModal('modal-emp');
}
