/* ============================================================
   auth.js — Sesión de usuario
   GEA Services · Sistema de Almacén
   ============================================================
   Modo directo: no requiere login.
   El sistema entra automáticamente con el primer usuario
   activo de la base de datos (DB.usuarios).

   Para añadir autenticación en el futuro, restaurar la lógica
   de login aquí y volver a agregar el auth-screen en index.html.
   ============================================================ */

/**
 * Inicializa la sesión. Llamada desde app.js en DOMContentLoaded.
 * Toma el usuario guardado en localStorage, o el primer Activo de DB.
 */
function initAuth() {
  const stored = localStorage.getItem('gea_session_user');
  const user   = stored
    ? JSON.parse(stored)
    : (DB.usuarios.find(u => u.estado === 'Activo') || DB.usuarios[0]);

  localStorage.setItem('gea_session_user', JSON.stringify(user));
  applySession(user);
}

/**
 * Aplica los datos del usuario activo a la interfaz:
 * nombre, rol, iniciales y visibilidad del nav de Usuarios.
 */
function applySession(user) {
  const nameEl = document.getElementById('session-user-name');
  const roleEl = document.getElementById('session-user-role');
  const avatarEl = document.getElementById('user-avatar-initials');

  if (nameEl)   nameEl.textContent  = user.name;
  if (roleEl)   roleEl.textContent  = user.rol || 'Operador';
  if (avatarEl) avatarEl.textContent = user.name
    .split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  // Solo Admin ve la sección de Usuarios
  const navUsuarios = document.getElementById('nav-usuarios');
  if (navUsuarios) {
    navUsuarios.style.display = user.rol === 'Admin' ? 'flex' : 'none';
  }
}

/**
 * Cierra la sesión y regresa al Dashboard principal del sistema.
 */
function logoutUser() {
  localStorage.removeItem('gea_session_user');
  window.location.href = '../index.html';
}
