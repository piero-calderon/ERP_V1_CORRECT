/* ============================================================
   js/app.js — Punto de entrada
   GEA Services · Sistema de Reportes
   ============================================================ */

function renderAll() {
  renderInicio();
  renderKPIs();
  renderDashCharts();
  renderVentas();
  renderCompras();
  renderProduccion();
  renderAlmacen();
  renderFinanciero();
  renderGuardados();
  renderConfig();
}

function renderInicio() {
  const sessionData = localStorage.getItem('gea_session_user');
  if (sessionData) {
    const user = JSON.parse(sessionData);
    const el = document.getElementById('inicio-user-name');
    if (el) el.textContent = user.name;
  }
  const dateEl = document.getElementById('inicio-date');
  if (dateEl) {
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('es-ES', { weekday:'long',year:'numeric',month:'long',day:'numeric' })
                       + ' · ' + now.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' });
  }
  const totalVentas = DB.ventas.reduce((s, v) => s + v.ingresos, 0);
  const utilidad    = DB.financiero.reduce((s, f) => s + f.utilidad, 0);

  const e = id => document.getElementById(id);
  if (e('inicio-stat-ventas'))   e('inicio-stat-ventas').textContent   = fmt(totalVentas);
  if (e('inicio-stat-utilidad')) e('inicio-stat-utilidad').textContent = fmt(utilidad);
  if (e('inicio-stat-rpts'))     e('inicio-stat-rpts').textContent     = DB.reportesGuardados.length;
  if (e('inicio-stat-alertas'))  e('inicio-stat-alertas').textContent  = DB.reportesGuardados.filter(r=>r.estado==='Pendiente').length;
}

function init() {
  const sesion = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if (!sesion) { window.location.replace('../login.html'); return; }

  const sessionData = localStorage.getItem('gea_session_user');
  if (sessionData) {
    const user = JSON.parse(sessionData);
    const initials = user.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
    document.getElementById('session-user-name').textContent    = user.name;
    document.getElementById('session-user-role').textContent    = user.rol;
    document.getElementById('user-avatar-initials').textContent = initials;
  }

  updateSessionDisplay();
  updateNotifDot();
  renderAll();
  showPage('inicio', document.querySelector('.nav-item[data-page="inicio"]'));
}

document.addEventListener('DOMContentLoaded', init);
