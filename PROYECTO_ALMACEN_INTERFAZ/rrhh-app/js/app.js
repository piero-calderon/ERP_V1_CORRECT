/* ============================================================
   app.js — RRHH GEA Services
   ============================================================ */
function renderAll() {
  renderInicio(); renderKPIs(); renderDashEmpleados(); renderDashZonas();
  renderEmpleados(); renderContratos(); renderNomina();
  renderAsistencia();
  renderVacaciones(); renderEvaluaciones(); renderReclutamiento();
  renderCapacitaciones(); renderOrganigrama(); renderConfig();
}

function renderInicio() {
  const data = localStorage.getItem('gea_session_user');
  if (data) { const u = JSON.parse(data); const el = document.getElementById('inicio-user-name'); if (el) el.textContent = u.name; }
  const dateEl = document.getElementById('inicio-date');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
                       + ' · ' + now.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' });
  }

  const masaActiva = DB.empleados.filter(e => e.estado === 'Activo').reduce((s, e) => s + e.salario, 0);
  const e = id => document.getElementById(id);
  if (e('inicio-stat-emp'))     e('inicio-stat-emp').textContent     = DB.empleados.filter(x => x.estado === 'Activo').length;
  if (e('inicio-stat-masa'))    e('inicio-stat-masa').textContent    = fmt(masaActiva);
  if (e('inicio-stat-perms'))   e('inicio-stat-perms').textContent   = DB.vacaciones.filter(v => v.estado === 'Pendiente').length;
  if (e('inicio-stat-alertas')) e('inicio-stat-alertas').textContent = DB.contratos.filter(c => c.estado === 'Vencido').length + DB.nomina.filter(n => n.estado === 'Pendiente').length;
}

function init() {
  const sesion = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if (!sesion) { window.location.replace('../login.html'); return; }
  const data = localStorage.getItem('gea_session_user');
  if (data) {
    const u = JSON.parse(data);
    document.getElementById('session-user-name').textContent = u.name;
    document.getElementById('session-user-role').textContent = u.rol;
    document.getElementById('user-avatar-initials').textContent = getInitials(u.name);
  }

  initAsistenciaHoy();
  updateSessionDisplay();
  updateNotifDot();
  renderAll();
  showPage('inicio', document.querySelector('.nav-item[data-page="inicio"]'));
}
document.addEventListener('DOMContentLoaded', init);
