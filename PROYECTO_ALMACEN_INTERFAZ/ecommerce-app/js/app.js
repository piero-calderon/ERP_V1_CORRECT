function init() {
  initAuth();
  
  // Detect if there's a page query param
  const urlParams = new URLSearchParams(window.location.search);
  const targetPage = urlParams.get('page');
  
  renderAll();
  updateSessionDisplay();
  
  if (targetPage) {
     const navItem = document.querySelector(`.nav-item[onclick*='${targetPage}']`);
     if (navItem) showPage(targetPage, navItem);
  }
}

function renderAll() {
  /* E-Commerce */
  if (typeof window.renderEcommerce === 'function') window.renderEcommerce();
  if (typeof window.renderCart === 'function') window.renderCart();
}

function updateSessionDisplay() {
  const ses = sessionStorage.getItem('SESSION_USER') || localStorage.getItem('SESSION_USER');
  if(ses) {
    const user = JSON.parse(ses);
    const av = document.getElementById('session-user-name');
    const rol = document.getElementById('session-user-role');
    const ini = document.getElementById('user-avatar-initials');
    
    if(av) av.textContent = user.nombre;
    if(rol) rol.textContent = user.rol === 'admin' ? 'Administrador' : (user.rol === 'operador' ? 'Operador' : 'Jefe Almacén');
    if(ini) ini.textContent = user.iniciales;
  }
}

function logoutUser() {
  sessionStorage.removeItem('SESSION_USER');
  localStorage.removeItem('SESSION_USER');
  window.location.replace('../login.html');
}

document.addEventListener('DOMContentLoaded', init);
