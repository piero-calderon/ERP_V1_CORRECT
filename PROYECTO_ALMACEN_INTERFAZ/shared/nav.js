/* ================================================================
   GEA SERVICES — NAVEGACIÓN COMPARTIDA
   shared/nav.js  |  v3.0

   Inyecta en cada módulo una topbar unificada con:
   - Logo + nombre del módulo activo
   - Botón "← Portal" para volver al index.html
   - Nombre + iniciales del usuario en sesión
   - Botón de logout
   - Búsqueda rápida de módulos (opcional)

   USO EN CADA MÓDULO:
     <!-- Antes del cierre </body> -->
     <script src="../shared/auth.js"></script>
     <script src="../shared/nav.js"></script>
     <script>
       GEA_NAV.init({ module: 'crm', label: 'CRM Empresarial' });
     </script>
   ================================================================ */

'use strict';

const GEA_NAV = (() => {

  /* ── Mapa completo de módulos del sistema ──────────────────── */
  const ALL_MODULES = [
    /* Área Administrativa */
    { id: 'contabilidad', label: 'Contabilidad',         href: 'contabilidad-app/index.html', area: 'Administrativa', icon: 'fa-file-invoice-dollar' },
    { id: 'documentos',   label: 'Documentos',            href: 'documentos-app/index.html',   area: 'Administrativa', icon: 'fa-folder-open' },
    { id: 'reportes',     label: 'Reportes',              href: 'reportes-app/index.html',     area: 'Administrativa', icon: 'fa-chart-bar' },
    /* Área Comercial */
    { id: 'crm',          label: 'CRM Empresarial',       href: 'crm-app/index.html',          area: 'Comercial',      icon: 'fa-handshake' },
    { id: 'ventas',       label: 'Ventas & POS',          href: 'ventas-app/index.html',       area: 'Comercial',      icon: 'fa-bag-shopping' },
    { id: 'ecommerce',    label: 'E-Commerce',            href: 'ecommerce-app/index.html',    area: 'Comercial',      icon: 'fa-cart-shopping' },
    /* Área Operativa */
    { id: 'almacen',      label: 'Almacén',               href: 'almacen-app/index.html',      area: 'Operativa',      icon: 'fa-warehouse' },
    { id: 'produccion',   label: 'Producción',            href: 'produccion-app/index.html',   area: 'Operativa',      icon: 'fa-industry' },
    { id: 'compras',      label: 'Compras',               href: 'compras-app/index.html',      area: 'Operativa',      icon: 'fa-truck' },
    /* Gestión Empresarial */
    { id: 'rrhh',         label: 'Recursos Humanos',      href: 'rrhh-app/index.html',         area: 'Empresarial',    icon: 'fa-users' },
    { id: 'proyectos',    label: 'Proyectos',             href: 'proyectos-app/index.html',    area: 'Empresarial',    icon: 'fa-diagram-project' },
    { id: 'planificacion',label: 'Planificación',         href: 'planificacion-app/index.html',area: 'Empresarial',    icon: 'fa-calendar-days' },
    /* Sistemas Digitales */
    { id: 'comunicaciones',label:'Comunicaciones',        href: 'comunicaciones-app/index.html',area:'Digitales',      icon: 'fa-comments' },
    { id: 'helpdesk',     label: 'Helpdesk',              href: 'helpdesk-app/index.html',     area: 'Digitales',      icon: 'fa-headset' },
    { id: 'ia',           label: 'Inteligencia Artificial',href:'ia-app/index.html',           area: 'Digitales',      icon: 'fa-robot' }
  ];

  /* ── CSS inyectado en tiempo de ejecución (topbar) ─────────── */
  const TOPBAR_CSS = `
    .gea-topbar {
      position: sticky; top: 0; z-index: 9000;
      height: 54px;
      background: #13161d;
      border-bottom: 1px solid rgba(255,255,255,0.07);
      display: flex; align-items: center; gap: 14px;
      padding: 0 18px;
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    }
    .gea-topbar-logo {
      display: flex; align-items: center; gap: 8px;
      text-decoration: none; flex-shrink: 0;
    }
    .gea-topbar-badge {
      width: 26px; height: 26px; border-radius: 7px;
      background: #e63946; color: #fff;
      font-size: 9px; font-weight: 900;
      display: grid; place-items: center; letter-spacing: 0.5px;
    }
    .gea-topbar-brand {
      font-size: 12px; font-weight: 800;
      color: #f0f2f8; line-height: 1;
    }
    .gea-topbar-brand small {
      display: block; font-size: 9px; font-weight: 500;
      color: #545c73; margin-top: 1px;
    }
    .gea-topbar-sep {
      width: 1px; height: 18px;
      background: rgba(255,255,255,0.10);
      flex-shrink: 0;
    }
    .gea-topbar-module {
      font-size: 12px; font-weight: 600; color: #8b92a9;
    }
    .gea-topbar-spacer { flex: 1; }

    /* Quick launcher */
    .gea-ql-wrap { position: relative; }
    .gea-ql-btn {
      display: flex; align-items: center; gap: 7px;
      padding: 5px 12px; border-radius: 8px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      color: #8b92a9; font-size: 11px; font-weight: 600;
      cursor: pointer; transition: .18s;
    }
    .gea-ql-btn:hover { background: rgba(255,255,255,0.08); color: #f0f2f8; }
    .gea-ql-dropdown {
      display: none; position: absolute; top: calc(100% + 8px); left: 0;
      width: 260px; background: #1a1e28;
      border: 1px solid rgba(255,255,255,0.10);
      border-radius: 12px; padding: 8px;
      box-shadow: 0 8px 32px rgba(0,0,0,.4);
      z-index: 9999;
    }
    .gea-ql-dropdown.open { display: block; }
    .gea-ql-search {
      width: 100%; background: rgba(255,255,255,0.06);
      border: none; border-radius: 7px;
      padding: 7px 10px; color: #f0f2f8; font-size: 12px;
      margin-bottom: 6px; outline: none;
    }
    .gea-ql-area {
      font-size: 9px; font-weight: 800; letter-spacing: 1px;
      color: #545c73; padding: 6px 8px 2px; text-transform: uppercase;
    }
    .gea-ql-item {
      display: flex; align-items: center; gap: 9px;
      padding: 8px; border-radius: 7px;
      color: #8b92a9; font-size: 12px; font-weight: 500;
      cursor: pointer; transition: .15s;
      text-decoration: none;
    }
    .gea-ql-item:hover { background: rgba(255,255,255,0.07); color: #f0f2f8; }
    .gea-ql-item.active { color: #e63946; }
    .gea-ql-icon { width: 14px; text-align: center; font-size: 11px; }

    /* Botón Portal */
    .gea-topbar-back {
      display: flex; align-items: center; gap: 6px;
      padding: 5px 12px; border-radius: 8px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      color: #8b92a9; font-size: 11px; font-weight: 600;
      text-decoration: none; transition: .18s; flex-shrink: 0;
    }
    .gea-topbar-back:hover { background: rgba(255,255,255,0.08); color: #f0f2f8; }

    /* User chip */
    .gea-user-chip {
      display: flex; align-items: center; gap: 9px;
      cursor: pointer; position: relative;
      padding: 4px 10px 4px 4px; border-radius: 99px;
      border: 1px solid transparent; transition: .18s;
    }
    .gea-user-chip:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.10); }
    .gea-user-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      background: rgba(230,57,70,.15); border: 1.5px solid #e63946;
      color: #e63946; font-size: 10px; font-weight: 800;
      display: grid; place-items: center;
    }
    .gea-user-info { display: flex; flex-direction: column; line-height: 1.2; }
    .gea-user-name { font-size: 12px; font-weight: 600; color: #f0f2f8; }
    .gea-user-role { font-size: 10px; color: #545c73; }

    /* User dropdown */
    .gea-user-dropdown {
      display: none; position: absolute; top: calc(100% + 8px); right: 0;
      min-width: 180px; background: #1a1e28;
      border: 1px solid rgba(255,255,255,0.10);
      border-radius: 12px; padding: 8px;
      box-shadow: 0 8px 32px rgba(0,0,0,.4); z-index: 9999;
    }
    .gea-user-dropdown.open { display: block; }
    .gea-user-dd-item {
      display: flex; align-items: center; gap: 8px;
      padding: 9px 10px; border-radius: 7px;
      color: #8b92a9; font-size: 12px; font-weight: 500;
      cursor: pointer; transition: .15s;
    }
    .gea-user-dd-item:hover { background: rgba(255,255,255,0.07); color: #f0f2f8; }
    .gea-user-dd-item.danger:hover { color: #e63946; }
    .gea-user-dd-divider { height: 1px; background: rgba(255,255,255,0.08); margin: 4px 0; }
  `;

  /* ── Detectar profundidad de carpeta ─────────────────────────── */
  function _depth() {
    return window.location.pathname.split('/').filter(Boolean).length;
  }

  function _rootPrefix() {
    const d = _depth();
    if (d <= 1) return '';
    return '../'.repeat(d - 1);
  }

  /* ── Construir el HTML del topbar ────────────────────────────── */
  function _buildTopbar(opts) {
    const root  = _rootPrefix();
    const user  = window.GEA_AUTH?.getUser() || {};
    const label = opts.label || opts.module || 'Módulo';

    // Filtrar módulos según permisos del usuario
    const visibleModules = ALL_MODULES.filter(m =>
      window.GEA_AUTH ? window.GEA_AUTH.can(m.id) : true
    );

    // Agrupar por área
    const byArea = {};
    visibleModules.forEach(m => {
      if (!byArea[m.area]) byArea[m.area] = [];
      byArea[m.area].push(m);
    });

    const qlItems = Object.entries(byArea).map(([area, mods]) => `
      <div class="gea-ql-area">${area}</div>
      ${mods.map(m => `
        <a class="gea-ql-item ${m.id === opts.module ? 'active' : ''}"
           href="${root}${m.href}" title="${m.label}">
          <i class="fa-solid ${m.icon} gea-ql-icon"></i>
          ${m.label}
        </a>
      `).join('')}
    `).join('');

    return `
      <nav class="gea-topbar" id="gea-topbar" role="navigation" aria-label="Navegación GEA">

        <!-- Logo -->
        <a class="gea-topbar-logo" href="${root}index.html" title="Portal Principal">
          <div class="gea-topbar-badge">GEA</div>
          <div class="gea-topbar-brand">
            GEA Services
            <small>SISTEMA DE GESTIÓN</small>
          </div>
        </a>

        <div class="gea-topbar-sep"></div>
        <span class="gea-topbar-module">${label}</span>

        <div class="gea-topbar-spacer"></div>

        <!-- Quick Launcher (buscar módulo) -->
        <div class="gea-ql-wrap">
          <button class="gea-ql-btn" id="gea-ql-btn" aria-label="Cambiar de módulo">
            <i class="fa-solid fa-th-large" style="font-size:10px"></i>
            Módulos
            <i class="fa-solid fa-chevron-down" style="font-size:9px"></i>
          </button>
          <div class="gea-ql-dropdown" id="gea-ql-dropdown">
            <input class="gea-ql-search" id="gea-ql-search"
                   type="text" placeholder="Buscar módulo…" autocomplete="off" />
            <div id="gea-ql-list">${qlItems}</div>
          </div>
        </div>

        <!-- Volver al Portal -->
        <a class="gea-topbar-back" href="${root}index.html">
          <i class="fa-solid fa-house" style="font-size:10px"></i>
          Portal
        </a>

        <!-- Usuario -->
        <div class="gea-user-chip" id="gea-user-chip" role="button" tabindex="0" aria-haspopup="true">
          <div class="gea-user-avatar" id="gea-user-avatar">${user.iniciales || '??'}</div>
          <div class="gea-user-info">
            <span class="gea-user-name"  id="gea-user-name">${user.nombre || 'Usuario'}</span>
            <span class="gea-user-role"  id="gea-user-role">${window.GEA_AUTH?.getRoleLabel() || ''}</span>
          </div>
          <div class="gea-user-dropdown" id="gea-user-dropdown">
            <div class="gea-user-dd-item">
              <i class="fa-solid fa-user" style="width:14px;font-size:11px"></i>
              Mi perfil
            </div>
            <div class="gea-user-dd-divider"></div>
            <div class="gea-user-dd-item danger" id="gea-logout-btn">
              <i class="fa-solid fa-right-from-bracket" style="width:14px;font-size:11px"></i>
              Cerrar sesión
            </div>
          </div>
        </div>

      </nav>
    `;
  }

  /* ── Listeners del topbar ────────────────────────────────────── */
  function _bindListeners() {
    // Quick launcher
    const qlBtn   = document.getElementById('gea-ql-btn');
    const qlDrop  = document.getElementById('gea-ql-dropdown');
    const qlSearch= document.getElementById('gea-ql-search');
    const qlList  = document.getElementById('gea-ql-list');

    qlBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      qlDrop?.classList.toggle('open');
      if (qlDrop?.classList.contains('open')) qlSearch?.focus();
    });

    qlSearch?.addEventListener('input', () => {
      const q = qlSearch.value.toLowerCase();
      qlList?.querySelectorAll('.gea-ql-item').forEach(el => {
        const match = el.textContent.toLowerCase().includes(q);
        el.style.display = match ? '' : 'none';
      });
      qlList?.querySelectorAll('.gea-ql-area').forEach(area => {
        const next = area.nextElementSibling;
        // Hide area label if all its items are hidden
        let sibling = area.nextElementSibling;
        let allHidden = true;
        while (sibling && !sibling.classList.contains('gea-ql-area')) {
          if (sibling.style.display !== 'none') { allHidden = false; break; }
          sibling = sibling.nextElementSibling;
        }
        area.style.display = allHidden ? 'none' : '';
      });
    });

    // User dropdown
    const userChip  = document.getElementById('gea-user-chip');
    const userDrop  = document.getElementById('gea-user-dropdown');
    const logoutBtn = document.getElementById('gea-logout-btn');

    userChip?.addEventListener('click', (e) => {
      e.stopPropagation();
      userDrop?.classList.toggle('open');
    });

    logoutBtn?.addEventListener('click', () => {
      if (window.GEA_AUTH) window.GEA_AUTH.logout();
      else {
        sessionStorage.removeItem('SESSION_USER');
        localStorage.removeItem('SESSION_USER');
        window.location.replace(_rootPrefix() + 'login.html');
      }
    });

    // Cerrar dropdowns al hacer click fuera
    document.addEventListener('click', () => {
      qlDrop?.classList.remove('open');
      userDrop?.classList.remove('open');
    });

    // Tecla Escape cierra dropdowns
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        qlDrop?.classList.remove('open');
        userDrop?.classList.remove('open');
      }
    });
  }

  /* ── Inyectar CSS ────────────────────────────────────────────── */
  function _injectCSS() {
    if (document.getElementById('gea-nav-css')) return;
    const style = document.createElement('style');
    style.id = 'gea-nav-css';
    style.textContent = TOPBAR_CSS;
    document.head.appendChild(style);
  }

  /* ── Ajustar el primer elemento del body para el topbar ──────── */
  function _adjustBodyPadding() {
    // Algunos módulos tienen overflow:hidden en body — añadimos wrapper si hace falta
    const firstEl = document.body.firstElementChild;
    if (!firstEl || firstEl.id === 'gea-topbar') return;
    // Si el elemento principal usa height:100vh, lo dejamos; el topbar es sticky
  }

  /* ── API pública ─────────────────────────────────────────────── */

  /**
   * init(options)
   *
   * @param {object} opts
   * @param {string}  opts.module  — ID del módulo activo (e.g. 'crm')
   * @param {string} [opts.label]  — Etiqueta legible (e.g. 'CRM Empresarial')
   * @param {boolean}[opts.prepend]— Si true inserta el topbar ANTES del primer elemento del body (default: true)
   */
  function init(opts = {}) {
    _injectCSS();

    const run = () => {
      const topbarHTML = _buildTopbar(opts);
      const wrapper = document.createElement('div');
      wrapper.innerHTML = topbarHTML;
      const topbar = wrapper.firstElementChild;

      if (opts.prepend !== false) {
        document.body.insertBefore(topbar, document.body.firstChild);
      } else {
        document.body.appendChild(topbar);
      }

      _adjustBodyPadding();
      _bindListeners();
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run);
    } else {
      run();
    }
  }

  return { init, ALL_MODULES };

})();

if (typeof window !== 'undefined') window.GEA_NAV = GEA_NAV;
