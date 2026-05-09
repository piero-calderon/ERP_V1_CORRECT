/* ============================================================
   js/app.js — Punto de entrada
   GEA Services · Sistema de Compras
   ============================================================ */

function renderAll() {
  renderInicio();
  renderKPIs();
  renderDashOrdenes();
  renderDashProveedores();
  renderDashSolicitudes();
  miniChart(
    'dash-chart',
    [18000, 24000, 19500, 31000, 28000, 22000, 35000],
    ['var(--green)']
  );
  renderOrdenes();
  renderProveedores();
  renderRecepciones();
  renderSolicitudes();
  renderPagos();
  renderReportes();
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
    const now  = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('es-PE', opts) + ' · ' + now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }

  const gastoTotal = DB.ordenes.filter(o => o.estado !== 'Cancelada').reduce((a, o) => a + getOcTotal(o), 0);

  const e = id => document.getElementById(id);
  if (e('inicio-stat-ocs'))     e('inicio-stat-ocs').textContent     = DB.ordenes.length;
  if (e('inicio-stat-prvs'))    e('inicio-stat-prvs').textContent    = DB.proveedores.filter(p=>p.estado==='Activo').length;
  if (e('inicio-stat-gasto'))   e('inicio-stat-gasto').textContent   = formatSol(gastoTotal);
  if (e('inicio-stat-alertas')) e('inicio-stat-alertas').textContent =
    DB.pagos.filter(p=>p.estado==='Vencido').length + DB.solicitudes.filter(s=>s.estado==='Pendiente').length;
}

function init() {
  const sesion = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if (!sesion) { window.location.replace('../login.html'); return; }

  const sessionData = localStorage.getItem('gea_session_user');
  if (sessionData) {
    const user = JSON.parse(sessionData);
    const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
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
