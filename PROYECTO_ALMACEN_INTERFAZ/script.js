/* ============================================================
   SISTEMA DE GESTIÓN EMPRESARIAL — JavaScript global
   ============================================================ */

'use strict';

/* ── Auth y roles gestionados por shared/auth.js ─────────────────────────
   USUARIOS_DB y ROLES_CONFIG se eliminaron de este archivo.
   Para agregar usuarios o roles: editar shared/auth.js → MOCK_USERS y ROLES.
   Para conectar el backend: cambiar GEA_AUTH.config.mode = 'jwt'
   y configurar GEA_AUTH.config.apiBase.
──────────────────────────────────────────────────────────────────────── */
// Alias de compatibilidad — apunta a GEA_AUTH para no romper código antiguo
const ROLES_CONFIG = (typeof GEA_AUTH !== 'undefined') ? GEA_AUTH.ROLES : {};

// ── Utilidades ──────────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatDate(d = new Date()) {
  return d.toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

// ── Sidebar toggle ──────────────────────────────────────────
function initSidebar() {
  const sidebar     = $('#sidebar');
  const mainContent = $('#mainContent');
  const logoZone    = $('.header-logo-zone');
  const toggleBtn   = $('#sidebarToggle');
  if (!sidebar || !toggleBtn) return;

  let collapsed = localStorage.getItem('sidebarCollapsed') === 'true';
  applyCollapse(collapsed);

  toggleBtn.addEventListener('click', () => {
    collapsed = !collapsed;
    localStorage.setItem('sidebarCollapsed', collapsed);
    applyCollapse(collapsed);
  });

  function applyCollapse(c) {
    sidebar.classList.toggle('collapsed', c);
    mainContent?.classList.toggle('expanded', c);
    logoZone?.classList.toggle('collapsed', c);
  }
}

// ── Fecha en header ─────────────────────────────────────────
function initDate() {
  const el = $('#headerDate');
  if (el) el.textContent = formatDate();
}

// ── Dropdown de usuario ─────────────────────────────────────
function initUserDropdown() {
  const chip     = $('#userChip');
  const dropdown = $('#userDropdown');
  if (!chip || !dropdown) return;

  chip.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = dropdown.classList.toggle('open');
    chip.classList.toggle('open', open);
  });

  document.addEventListener('click', () => {
    dropdown.classList.remove('open');
    chip.classList.remove('open');
  });
}

// ── Panel de notificaciones ─────────────────────────────────
function initNotifications() {
  const btn   = $('#notifBtn');
  const panel = $('#notifPanel');
  const close = $('#notifClose');
  if (!btn || !panel) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
    // quitar badge al abrir
    const badge = btn.querySelector('.notif-badge');
    if (badge) badge.style.display = 'none';
  });

  close?.addEventListener('click', () => panel.classList.remove('open'));

  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && e.target !== btn) {
      panel.classList.remove('open');
    }
  });
}

// ── Búsqueda de módulos ─────────────────────────────────────
function initSearch() {
  const input   = $('#searchInput');
  const cards   = $$('.module-card');
  const sections = $$('.modules-section');

  if (!input) return;

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();

    if (!q) {
      cards.forEach(c => { c.style.display = ''; });
      sections.forEach(s => { s.style.display = ''; });
      return;
    }

    sections.forEach(section => {
      const sectionCards = $$('.module-card', section);
      let visible = 0;
      sectionCards.forEach(card => {
        const name = card.querySelector('.module-name')?.textContent.toLowerCase() || '';
        const show = name.includes(q);
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      section.style.display = visible === 0 ? 'none' : '';
    });
  });
}

// ── Navegación activa en sidebar ────────────────────────────
function initNavActive() {
  const items = $$('.nav-item[data-module]');
  const current = document.body.dataset.page || 'dashboard';

  items.forEach(item => {
    if (item.dataset.module === current) item.classList.add('active');
    item.addEventListener('click', () => {
      const href = item.dataset.href;
      if (href) window.location.href = href;
    });
  });
}

// ── Cards de módulos ─────────────────────────────────────────
function initModuleCards() {
  $$('.module-card[data-href]').forEach(card => {
    card.addEventListener('click', () => {
      window.location.href = card.dataset.href;
    });
  });

  // Módulos en desarrollo → modal
  $$('.module-card.dev').forEach(card => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      showDevModal(card.querySelector('.module-name')?.textContent);
    });
  });
}

// ── Modal "en desarrollo" ───────────────────────────────────
function showDevModal(name = 'Este módulo') {
  const overlay = $('#devModal');
  if (!overlay) return;
  $('#devModalName').textContent = name;
  overlay.classList.add('open');
}

function initModals() {
  const overlay = $('#devModal');
  if (!overlay) return;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
  $('#devModalClose')?.addEventListener('click', () => overlay.classList.remove('open'));
}

// ── Toast ───────────────────────────────────────────────────
window.showToast = function(msg, type = 'info', duration = 3000) {
  const container = $('#toastContainer') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(30px)';
    setTimeout(() => toast.remove(), 300); }, duration);
};

function createToastContainer() {
  const c = document.createElement('div');
  c.id = 'toastContainer'; c.className = 'toast-container';
  document.body.appendChild(c);
  return c;
}

// ── KPI animados ────────────────────────────────────────────
function animateKPIs() {
  $$('.kpi-value[data-target]').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const isDecimal = String(target).includes('.');
    let current = 0;
    const step = target / 50;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.round(current).toLocaleString('es-ES')) + suffix;
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

// ── Filtrado por Rol (usa GEA_AUTH) ────────────────────────
function filtrarPorRol(sessionUser) {
  // Usar GEA_AUTH si está disponible (modo centralizado)
  const canAll = typeof GEA_AUTH !== 'undefined'
    ? GEA_AUTH.can('__all__') || sessionUser.rol === 'admin'
    : ROLES_CONFIG[sessionUser.rol]?.modulosPermitidos === '*';

  const isAdmin = canAll;
  const config = { modulosPermitidos: isAdmin ? '*' : GEA_AUTH?.getAllowedModules() || [] };
  
  const sidebar = $('#sidebar');
  const mainContent = $('#mainContent');
  const logoZone = $('.header-logo-zone');
  
  if (!isAdmin) {
    sidebar?.classList.add('collapsed');
    mainContent?.classList.add('expanded');
    logoZone?.classList.add('collapsed');
    localStorage.setItem('sidebarCollapsed', 'true');
  } else {
    sidebar?.classList.remove('collapsed');
    mainContent?.classList.remove('expanded');
    logoZone?.classList.remove('collapsed');
    localStorage.setItem('sidebarCollapsed', 'false');
  }

  // Filtrar tarjetas del home
  const cards = $$('.module-card');
  cards.forEach(card => {
    const mod = card.dataset.module;
    if (mod && !isAdmin && (!Array.isArray(config.modulosPermitidos) || !config.modulosPermitidos.includes(mod))) {
      card.style.display = 'none';
    }
  });

  // Ocultar secciones sin tarjetas visibles
  const sections = $$('.modules-section');
  sections.forEach(sec => {
    const visibleCards = $$('.module-card', sec).filter(c => c.style.display !== 'none');
    if (visibleCards.length === 0) {
      sec.style.display = 'none';
    }
  });

  // Filtrar ítems del sidebar
  const sidebarItems = $$('.sidebar-nav .nav-item[data-module]');
  sidebarItems.forEach(item => {
    const mod = item.dataset.module;
    if (mod !== 'dashboard' && mod && !isAdmin && (!Array.isArray(config.modulosPermitidos) || !config.modulosPermitidos.includes(mod))) {
      item.style.display = 'none';
    }
  });

  // Ocultar categorías del sidebar sin ítems visibles
  const navCategories = $$('.sidebar-nav .nav-category');
  navCategories.forEach(cat => {
    let next = cat.nextElementSibling;
    let hasVisibleItems = false;
    while(next && !next.classList.contains('nav-category')) {
      if (next.classList.contains('nav-item') && next.style.display !== 'none') {
        hasVisibleItems = true;
        break;
      }
      next = next.nextElementSibling;
    }
    if (!hasVisibleItems) {
      cat.style.display = 'none';
    }
  });
}

// ── Init global ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const isLoginPage = document.body.dataset.page === 'login';

  if (!isLoginPage) {
    // Leer sesión desde GEA_AUTH (o fallback a storage directo)
    const sessionUser = (typeof GEA_AUTH !== 'undefined')
      ? GEA_AUTH.getUser()
      : JSON.parse(sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER') || 'null');

    if (!sessionUser) { window.location.replace('login.html'); return; }
    
    // Actualizar UI del usuario
    const userAvatar = $('#userAvatar');
    const userName = $('#userName');
    const userRole = $('#userRole');
    
    if(userAvatar) userAvatar.textContent = sessionUser.iniciales;
    if(userName) userName.textContent = sessionUser.nombre;
    
    const roleLabel = (typeof GEA_AUTH !== 'undefined')
      ? GEA_AUTH.getRoleLabel()
      : (ROLES_CONFIG[sessionUser.rol]?.label || sessionUser.rol);
    if (userRole) userRole.textContent = roleLabel;

    // Lógica de cerrar sesión (delegada a GEA_AUTH)
    const btnCerrarSesion = $('#btnCerrarSesion');
    if (btnCerrarSesion) {
      btnCerrarSesion.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof GEA_AUTH !== 'undefined') GEA_AUTH.logout();
        else {
          sessionStorage.removeItem('SESSION_USER');
          localStorage.removeItem('SESSION_USER');
          window.location.replace('login.html');
        }
      });
    }

    initSidebar();
    initDate();
    initUserDropdown();
    initNotifications();
    initSearch();
    initNavActive();
    initModuleCards();
    initModals();
    animateKPIs();
    
    // Aplicar filtrado por rol después de inicializar
    filtrarPorRol(sessionUser);
  }
});
