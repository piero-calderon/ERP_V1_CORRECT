/* ============================================================
   js/app.js — Punto de entrada
   GEA Services · Sistema de Documentos
   ============================================================ */

function renderAll() {
  renderInicio();
  renderKPIs();
  renderDashDocs();
  renderDashActividad();
  renderDashFirmas();
  miniChart('dash-chart',
    [6, 8, 5, 10, 7, 9],
    ['var(--teal)'],
    ['Ene','Feb','Mar','Abr','May','Jun']
  );
  renderDocumentos();
  renderExpedientes();
  renderFirmas();
  renderActividad();
  renderReportesDoc();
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
  const montoTotal = DB.documentos.reduce((s, d) => s + (d.monto || 0), 0);

  const e = id => document.getElementById(id);
  if (e('inicio-stat-docs'))     e('inicio-stat-docs').textContent     = DB.documentos.length;
  if (e('inicio-stat-vigentes')) e('inicio-stat-vigentes').textContent = DB.documentos.filter(d=>d.estado==='Vigente').length;
  if (e('inicio-stat-valor'))    e('inicio-stat-valor').textContent    = '€ ' + montoTotal.toLocaleString('es-ES',{minimumFractionDigits:2});
  if (e('inicio-stat-alertas'))  e('inicio-stat-alertas').textContent  =
    DB.firmas.filter(f=>f.estado==='Pendiente').length +
    DB.documentos.filter(d=>d.estado==='En revisión'||d.estado==='Pendiente').length;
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
