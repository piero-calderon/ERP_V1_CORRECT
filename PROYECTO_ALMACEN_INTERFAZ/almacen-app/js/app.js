/* ============================================================
   js/app.js — Punto de entrada de la aplicación
   GEA Services · Sistema de Almacén
   ============================================================
   Este archivo orquesta el arranque del sistema.
   Todos los demás módulos ya están cargados via <script>
   en index.html antes que este archivo.

   Orden de carga en index.html:
     1. data.js          ← DB (base de datos)
     2. utils.js         ← helpers, filterTable, miniChart, toast
     3. modules/navigation.js
     4. modules/modals.js
     5. modules/crud.js
     6. render/dashboard.js
     7. render/pallets.js
     8. render/boxes.js
     9. render/productos.js
    10. render/pedidos.js
    11. app.js           ← (este archivo, último)
   ============================================================ */


/**
 * Renderiza todas las secciones de la aplicación.
 * Se llama tras cada operación de CRUD para mantener
 * todas las vistas sincronizadas con DB.
 */
function renderAll() {
  /* Inicio */
  renderInicio();

  /* Dashboard */
  renderKPIs();
  renderDashPalletCard();
  renderDashBoxes();
  renderDashZonas();
  miniChart(
    'dash-chart',
    [[1250, 980, 1100, 1100, 850, 720, 900], [870, 0, 1100, 760, 0, 600, 800]],
    ['var(--amber)', 'var(--blue)']
  );

  /* Páginas */
  renderPallets();
  renderBoxes();
  renderZonas();
  renderProductos();
  renderPedidos();
  renderUsuarios();
  renderConfig();
  renderReportes();
}


/**
 * Renderiza la página de Inicio con datos dinámicos.
 */
function renderInicio() {
  /* Nombre del usuario */
  const sessionData = localStorage.getItem('gea_session_user');
  if (sessionData) {
    const user = JSON.parse(sessionData);
    const el = document.getElementById('inicio-user-name');
    if (el) el.textContent = user.name;
  }

  /* Fecha y hora */
  const dateEl = document.getElementById('inicio-date');
  if (dateEl) {
    const now = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const fecha = now.toLocaleDateString('es-PE', opts);
    const hora = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    dateEl.textContent = fecha + ' · ' + hora;
  }

  /* Estadísticas de administración */
  const usersEl = document.getElementById('inicio-stat-users');
  if (usersEl) usersEl.textContent = DB.usuarios.length;

  const palletsEl = document.getElementById('inicio-stat-pallets');
  if (palletsEl) palletsEl.textContent = DB.pallets.length;

  const pedidosEl = document.getElementById('inicio-stat-pedidos');
  if (pedidosEl) pedidosEl.textContent = DB.pedidos.filter(p => p.estado === 'En proceso' || p.estado === 'Pendiente').length;

  const prodsEl = document.getElementById('inicio-stat-prods');
  if (prodsEl) prodsEl.textContent = DB.productos.filter(p => p.stock > 0).length;
}


/**
 * Inicializa la aplicación:
 *  - Renderiza todas las vistas
 *  - Muestra el nombre del usuario en el sidebar
 *  - Activa el indicador de alertas de stock
 */
function init() {
  initAuth();
  renderAll();
  updateSessionDisplay();
  updateNotifDot();
}


/* Arrancar cuando el DOM esté listo */
document.addEventListener('DOMContentLoaded', init);
