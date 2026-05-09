/* ============================================================
   js/modules/navigation.js — Navegación entre páginas
   GEA Services · Sistema de Almacén
   ============================================================ */


/**
 * Muestra la página indicada y actualiza el sidebar.
 * Llamada desde onclick en los .nav-item del HTML.
 *
 * @param {string}  id - Identificador de página (ej: 'dashboard', 'boxes')
 * @param {Element} el - Elemento .nav-item clickeado
 */
function showPage(id, el) {
  /* Seguridad: solo Admin puede acceder a la página de usuarios */
  if (id === 'usuarios') {
    const session = localStorage.getItem('gea_session_user');
    if (session) {
      const user = JSON.parse(session);
      if (user.rol !== 'Admin') {
        showToast('Acceso denegado. Solo administradores pueden gestionar usuarios.', 'error');
        return;
      }
    }
  }

  /* Ocultar todas las páginas y desactivar todos los nav-items */
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  /* Activar la página y el ítem del sidebar */
  document.getElementById('page-' + id).classList.add('active');
  if (el) el.classList.add('active');

  /* Actualizar título y subtítulo del topbar */
  const [title, subtitle] = PAGE_TITLES[id] || [id, ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-sub').textContent   = subtitle;
}


/**
 * Actualiza el nombre, rol e iniciales del usuario
 * mostrado en el footer del sidebar.
 * Toma el primer usuario con estado Activo.
 */
function updateSessionDisplay() {
  /* Priorizar el usuario de la sesión activa (localStorage) */
  const sessionData = localStorage.getItem('gea_session_user');
  let active;
  if (sessionData) {
    active = JSON.parse(sessionData);
  } else {
    active = DB.usuarios.find(u => u.estado === 'Activo') || DB.usuarios[0];
  }
  if (!active) return;

  const initials = active.name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  document.getElementById('session-user-name').textContent    = active.name;
  document.getElementById('session-user-role').textContent    = active.rol;
  document.getElementById('user-avatar-initials').textContent = initials;

  /* Ocultar/mostrar botón de Usuarios según el rol */
  const navUsuarios = document.getElementById('nav-usuarios');
  if (navUsuarios) {
    navUsuarios.style.display = (active.rol === 'Admin') ? '' : 'none';
  }
}


/**
 * Muestra u oculta el punto de alerta (notif-dot) en el topbar
 * según si hay productos con stock bajo o sin stock.
 */
function updateNotifDot() {
  const hasAlerts = DB.productos.some(p => p.stock < 15);
  document.getElementById('notif-dot').style.display = hasAlerts ? '' : 'none';
}


/* ── PANEL DE NOTIFICACIONES ───────────────────────────────── */

let _notifOpen = false;

/**
 * Muestra un toast con las alertas de stock activas.
 * Se llama al hacer clic en el botón de notificaciones del topbar.
 */
function toggleNotifPanel() {
  if (_notifOpen) { _notifOpen = false; return; }

  const alerts = [
    ...DB.productos.filter(p => p.stock === 0).map(p => `⚠️ Sin stock: ${p.name}`),
    ...DB.productos.filter(p => p.stock > 0 && p.stock < 15).map(p => `📦 Stock bajo: ${p.name} (${p.stock})`),
  ];

  showToast(
    alerts.length ? alerts.slice(0, 3).join('\n') : 'Sin alertas activas ✓',
    alerts.length ? 'error' : 'success'
  );

  _notifOpen = true;
  setTimeout(() => { _notifOpen = false; }, 3000);
}


/* ── EXPORTAR CSV ──────────────────────────────────────────── */

/**
 * Exporta los datos de la página activa a un archivo CSV.
 * Detecta automáticamente qué página está visible y elige los datos.
 */
function exportCSV() {
  const activePage = document.querySelector('.page.active')?.id;
  let rows = [], headers = [];

  switch (activePage) {
    case 'page-pallets':
    case 'page-dashboard':
      headers = ['ID', 'Fecha', 'Llegada', 'Fin', 'Tipo', 'EUR', 'EPAL', 'Asignados', 'Devueltos', 'Estado', 'Operador', 'Nota'];
      rows    = DB.pallets.map(p => [p.id, p.fecha, p.llegada, p.fin, p.tipo, p.eur, p.epal, p.asig, p.dev, p.estado, p.op, p.nota]);
      break;
    case 'page-boxes':
    case 'page-zonas':
      headers = ['ID', 'Barcode', 'Order', 'Status', 'Cliente', 'Zona', 'Fecha', 'Productos'];
      rows    = DB.boxes.map(b => [b.id, b.bc, b.order, b.status, b.cliente, b.zona, b.fecha, b.prods.join(';')]);
      break;
    case 'page-productos':
      headers = ['Código', 'Nombre', 'Categoría', 'Stock', 'Estado', 'Zona', 'Rack'];
      rows    = DB.productos.map(p => [p.code, p.name, p.cat, p.stock, p.estado, p.zona, p.rack]);
      break;
    case 'page-pedidos':
      headers = ['ID', 'Cliente', 'Fecha', 'Estado', 'Productos', 'Cajas'];
      rows    = DB.pedidos.map(p => [p.id, p.cliente, p.fecha, p.estado, p.prods, p.cajas]);
      break;
    case 'page-usuarios':
      headers = ['Nombre', 'Email', 'Rol', 'Estado', 'Último acceso'];
      rows    = DB.usuarios.map(u => [u.name, u.email, u.rol, u.estado, u.acceso]);
      break;
    default:
      showToast('Selecciona una página con datos para exportar');
      return;
  }

  const esc = v => (typeof v === 'string' && v.includes(',')) ? `"${v}"` : v;
  const csv = [headers.join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), {
    href:     url,
    download: `GEA_${activePage.replace('page-', '')}_${todayISO()}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV exportado ✓', 'success');
}


/* ── BACKUP JSON ───────────────────────────────────────────── */

/**
 * Descarga un backup completo de todos los datos en formato JSON.
 */
function downloadBackup() {
  const payload = {
    version:   '1.0',
    timestamp: new Date().toISOString(),
    data:      DB,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), {
    href:     url,
    download: `GEA_backup_${todayISO()}.json`,
  });
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup descargado ✓', 'success');
}
