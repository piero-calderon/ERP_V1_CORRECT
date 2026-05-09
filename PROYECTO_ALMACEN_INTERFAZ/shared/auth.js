/* ================================================================
   GEA SERVICES — AUTH MODULE CENTRALIZADO
   shared/auth.js  |  v3.0

   MODO ACTUAL: localStorage / sessionStorage (sin backend)
   MODO FUTURO: JWT + refresh tokens contra API REST

   MIGRACIÓN AL BACKEND:
   1. Cambiar GEA_AUTH.config.mode de 'local' a 'jwt'
   2. Configurar GEA_AUTH.config.apiBase con la URL del backend
   3. El resto del código no necesita cambios

   USO EN CADA MÓDULO:
     <script src="../shared/auth.js"></script>
     <script>GEA_AUTH.guard();</script>   ← redirige si no hay sesión
   ================================================================ */

'use strict';

const GEA_AUTH = (() => {

  /* ── Configuración ─────────────────────────────────────────── */
  const config = {
    /** 'local' = localStorage/sessionStorage sin backend.
     *  'jwt'   = tokens JWT con backend REST.               */
    mode: 'local',

    /** URL base de la API (ignorado en modo 'local') */
    apiBase: '',

    /** Endpoints del backend (ignorado en modo 'local') */
    endpoints: {
      login:   '/api/auth/login',
      refresh: '/api/auth/refresh',
      logout:  '/api/auth/logout',
      me:      '/api/auth/me'
    },

    /** Clave usada en storage */
    storageKey: 'SESSION_USER',

    /** Nombre de la cookie para JWT (modo jwt) */
    jwtKey: 'GEA_TOKEN',

    /** Ruta del login relativa a la raíz del proyecto */
    loginPath: 'login.html',

    /** Tiempo de inactividad antes de cerrar sesión (ms). 0 = deshabilitado */
    inactivityTimeout: 0
  };

  /* ── USUARIOS MOCK (solo modo 'local') ──────────────────────
     En modo 'jwt' esto NO se usa — el backend valida credenciales.
     Para agregar usuarios en demo, editar este array.
  ────────────────────────────────────────────────────────────── */
  const MOCK_USERS = [
    { id: 1, usuario: 'admin',        password: 'admin123',       nombre: 'Administrador', iniciales: 'AD', rol: 'admin' },
    { id: 2, usuario: 'jefe.almacen', password: 'almacen123',     nombre: 'Carlos Mendez', iniciales: 'CM', rol: 'almacen_jefe' },
    { id: 3, usuario: 'comercial',    password: 'comercial123',   nombre: 'Ana Comercial', iniciales: 'AC', rol: 'comercial' },
    { id: 4, usuario: 'gerente',      password: 'gerente123',     nombre: 'Jorge Gerente', iniciales: 'JG', rol: 'gerente' }
  ];

  /* ── Roles y permisos ──────────────────────────────────────── */
  const ROLES = {
    admin: {
      label: 'Administrador',
      /** '*' = acceso a todo */
      modulos: '*'
    },
    almacen_jefe: {
      label: 'Jefe de Almacén',
      modulos: ['almacen', 'produccion', 'compras', 'reportes']
    },
    comercial: {
      label: 'Área Comercial',
      modulos: ['crm', 'ventas', 'ecommerce', 'comunicaciones', 'reportes']
    },
    gerente: {
      label: 'Gerente',
      modulos: [
        'almacen', 'produccion', 'compras', 'contabilidad', 'documentos',
        'reportes', 'crm', 'ventas', 'ecommerce', 'comunicaciones',
        'helpdesk', 'ia', 'rrhh', 'proyectos', 'planificacion'
      ]
    }
  };

  /* ── Utilidades internas ────────────────────────────────────── */

  /** Detecta la profundidad de carpeta para construir rutas relativas */
  function _getRootPath() {
    const depth = window.location.pathname.split('/').filter(Boolean).length;
    if (depth <= 1) return '';           // raíz del proyecto
    return '../'.repeat(depth - 1);
  }

  /** Lee la sesión desde storage */
  function _readSession() {
    try {
      const raw = sessionStorage.getItem(config.storageKey)
                || localStorage.getItem(config.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  /** Escribe la sesión en storage */
  function _writeSession(user, remember = false) {
    const payload = JSON.stringify(user);
    sessionStorage.setItem(config.storageKey, payload);
    if (remember) localStorage.setItem(config.storageKey, payload);
  }

  /** Elimina la sesión de todos los storages */
  function _clearSession() {
    sessionStorage.removeItem(config.storageKey);
    localStorage.removeItem(config.storageKey);
    if (config.mode === 'jwt') {
      document.cookie = `${config.jwtKey}=; Max-Age=0; path=/`;
    }
  }

  /* ── API pública ─────────────────────────────────────────────── */

  /**
   * guard() — Llama al inicio de cada módulo protegido.
   * Si no hay sesión activa, redirige al login.
   * Opcionalmente filtra por rol permitido.
   *
   * @param {string|string[]} [rolesPermitidos] — si se pasa, verifica el rol del usuario
   */
  function guard(rolesPermitidos = null) {
    const user = _readSession();
    const root = _getRootPath();

    if (!user) {
      window.location.replace(`${root}${config.loginPath}`);
      return null;
    }

    if (rolesPermitidos) {
      const allowed = Array.isArray(rolesPermitidos) ? rolesPermitidos : [rolesPermitidos];
      if (!allowed.includes(user.rol)) {
        window.location.replace(`${root}index.html?error=unauthorized`);
        return null;
      }
    }

    return user;
  }

  /**
   * login() — Autentica un usuario.
   * Modo 'local': busca en MOCK_USERS.
   * Modo 'jwt':   POST al backend y almacena el token.
   *
   * @param {string} usuario
   * @param {string} password
   * @param {boolean} remember — si true, persiste en localStorage
   * @returns {Promise<{ok: boolean, user?: object, error?: string}>}
   */
  async function login(usuario, password, remember = false) {
    if (config.mode === 'local') {
      const found = MOCK_USERS.find(
        u => u.usuario === usuario.trim() && u.password === password
      );
      if (found) {
        const { password: _, ...safeUser } = found;   // no guardar password
        _writeSession(safeUser, remember);
        return { ok: true, user: safeUser };
      }
      return { ok: false, error: 'Credenciales incorrectas.' };
    }

    /* ── Modo JWT ─────────────────────────────────────────────── */
    try {
      const res = await fetch(`${config.apiBase}${config.endpoints.login}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.message || 'Error del servidor.' };

      /* El backend devuelve: { token, user: {...} } */
      _writeSession({ ...data.user, _token: data.token }, remember);
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: 'No se pudo conectar con el servidor.' };
    }
  }

  /**
   * logout() — Cierra la sesión.
   * Modo 'jwt': también invalida el token en el servidor.
   */
  async function logout() {
    if (config.mode === 'jwt') {
      const session = _readSession();
      if (session?._token) {
        try {
          await fetch(`${config.apiBase}${config.endpoints.logout}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${session._token}` }
          });
        } catch { /* continúa aunque falle el servidor */ }
      }
    }
    _clearSession();
    const root = _getRootPath();
    window.location.replace(`${root}${config.loginPath}`);
  }

  /** Devuelve el usuario de la sesión actual (o null) */
  function getUser() { return _readSession(); }

  /** Devuelve el token JWT actual (solo modo 'jwt') */
  function getToken() {
    const s = _readSession();
    return s?._token || null;
  }

  /**
   * can(modulo) — Verifica si el usuario actual puede acceder a un módulo.
   * @param {string} modulo — nombre del módulo (e.g. 'ventas')
   * @returns {boolean}
   */
  function can(modulo) {
    const user = _readSession();
    if (!user) return false;
    const roleConf = ROLES[user.rol];
    if (!roleConf) return false;
    if (roleConf.modulos === '*') return true;
    return roleConf.modulos.includes(modulo);
  }

  /** Devuelve el label del rol actual */
  function getRoleLabel() {
    const user = _readSession();
    if (!user) return '';
    return ROLES[user.rol]?.label || user.rol;
  }

  /** Devuelve todos los módulos permitidos para el rol actual */
  function getAllowedModules() {
    const user = _readSession();
    if (!user) return [];
    const roleConf = ROLES[user.rol];
    if (!roleConf) return [];
    if (roleConf.modulos === '*') return Object.keys(ROLES.admin);
    return roleConf.modulos;
  }

  /**
   * updateUI(options) — Rellena elementos del DOM con datos del usuario.
   * Llama después de DOMContentLoaded.
   *
   * @param {object} [sel] — selectores CSS de los elementos a rellenar
   */
  function updateUI({
    nameEl      = '#session-user-name, #userName, #user-name',
    roleEl      = '#session-user-role, #userRole, #user-role',
    initialsEl  = '#user-avatar-initials, #userAvatar, #user-avatar',
    logoutEl    = '#btnCerrarSesion, .logout-btn, #logout-btn'
  } = {}) {
    const user = _readSession();
    if (!user) return;

    const set = (sel, fn) => {
      document.querySelectorAll(sel).forEach(el => fn(el));
    };

    set(nameEl,     el => { el.textContent = user.nombre; });
    set(roleEl,     el => { el.textContent = getRoleLabel(); });
    set(initialsEl, el => {
      if (el.tagName === 'INPUT') el.value = user.iniciales;
      else el.textContent = user.iniciales;
    });
    set(logoutEl, el => {
      el.addEventListener('click', (e) => { e.preventDefault(); logout(); });
    });
  }

  /* Exponer configuración para que script.js pueda sobrescribir sin romper nada */
  function configure(opts) { Object.assign(config, opts); }

  return { config, ROLES, guard, login, logout, getUser, getToken, can, getRoleLabel, getAllowedModules, updateUI, configure };

})();

/* ── Auto-bind: si existe window.GEA_AUTH ya inicializado, no sobreescribir ── */
if (typeof window !== 'undefined') window.GEA_AUTH = GEA_AUTH;
