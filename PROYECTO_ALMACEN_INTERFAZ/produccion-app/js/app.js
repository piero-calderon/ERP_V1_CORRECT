/* ============================================================
   js/app.js — Punto de entrada
   GEA Services · Sistema de Producción
   ============================================================ */

function renderAll() {
  renderInicio();
  renderKPIs();
  renderDashOrdenes();
  renderDashMaquinas();
  renderDashCalidad();
  miniChart(
    'dash-chart',
    [
      DB.reporteProduccion.map(r => r.producido),
      DB.reporteProduccion.map(r => r.meta),
    ],
    ['var(--blue)', 'var(--text3)']
  );
  renderOrdenes();
  renderMaquinas();
  renderCalidad();
  renderMantenimiento();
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

  const totalProducido = DB.ordenes.reduce((a, o) => a + o.producido, 0);
  const totalMeta      = DB.ordenes.reduce((a, o) => a + o.cantidad,  0);
  const ef = totalMeta ? Math.round((totalProducido / totalMeta) * 100) : 0;

  const e = id => document.getElementById(id);
  if (e('inicio-stat-ordenes'))   e('inicio-stat-ordenes').textContent   = DB.ordenes.length;
  if (e('inicio-stat-maquinas'))  e('inicio-stat-maquinas').textContent  = DB.maquinas.filter(m => m.estado === 'Operativa').length + '/' + DB.maquinas.length;
  if (e('inicio-stat-ef'))        e('inicio-stat-ef').textContent        = ef + '%';
  if (e('inicio-stat-alertas'))   e('inicio-stat-alertas').textContent   = DB.maquinas.filter(m => m.estado !== 'Operativa').length + DB.ordenes.filter(o => o.estado === 'Pausada').length;
}

function init() {
  /* Auth */
  const sesion = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if (!sesion) { window.location.replace('../login.html'); return; }

  /* Restaurar sesión al sidebar */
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
