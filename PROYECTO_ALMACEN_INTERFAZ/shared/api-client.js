/* ================================================================
   GEA SERVICES — API CLIENT
   shared/api-client.js  |  v3.0

   MODO ACTUAL: Mock (datos en memoria — sin servidor)
   MODO FUTURO: fetch() real contra backend REST/GraphQL

   MIGRACIÓN AL BACKEND (3 pasos):
   1. Cambiar GEA_API.config.mode de 'mock' a 'rest'
   2. Configurar GEA_API.config.baseURL con la URL del backend
   3. Opcional: añadir endpoints personalizados en GEA_API.config.endpoints

   USO EN CADA MÓDULO (después de cargar auth.js):
     <script src="../shared/api-client.js"></script>
     <script>
       // En modo mock: resuelve instantáneamente con datos locales
       GEA_API.get('productos').then(({ data }) => renderProductos(data));
       GEA_API.post('pedidos', nuevoP).then(({ data }) => { ... });
       GEA_API.put('pedidos', id, cambios).then(...);
       GEA_API.delete('pedidos', id).then(...);
     </script>
   ================================================================ */

'use strict';

const GEA_API = (() => {

  /* ── Configuración ─────────────────────────────────────────── */
  const config = {
    /** 'mock' = datos en memoria | 'rest' = fetch al backend */
    mode: 'mock',

    /** URL base del backend (solo en modo 'rest') */
    baseURL: '',

    /** Delay simulado en ms para modo mock (0 = sin delay) */
    mockDelay: 0,

    /** Versión de la API para endpoints */
    apiVersion: 'v1',

    /** Endpoints por recurso (solo en modo 'rest') */
    endpoints: {
      productos:           '/api/v1/productos',
      pedidos:             '/api/v1/pedidos',
      detalle_pedido:      '/api/v1/pedidos/:id/detalle',
      clientes:            '/api/v1/clientes',
      pallets:             '/api/v1/pallets',
      boxes:               '/api/v1/boxes',
      ventas:              '/api/v1/ventas',
      detalle_venta:       '/api/v1/ventas/:id/detalle',
      crm_contactos:       '/api/v1/crm/contactos',
      crm_interacciones:   '/api/v1/crm/interacciones',
      crm_tareas:          '/api/v1/crm/tareas',
      tickets:             '/api/v1/helpdesk/tickets',
      comunicaciones:      '/api/v1/comunicaciones/chats',
      usuarios:            '/api/v1/usuarios',
      dashboard_kpis:      '/api/v1/dashboard/kpis',
      reportes:            '/api/v1/reportes',
      ia_chat:             '/api/v1/ia/chat'
    }
  };

  /* ================================================================
     STORE MOCK — Base de datos en memoria (estado actual)
     IMPORTANTE: Al migrar al backend, este objeto se vuelve
     irrelevante. El backend será la fuente de verdad.
     Para la demo actual, aquí viven todos los datos del sistema.
  ================================================================ */
  const MOCK_STORE = {

    productos: [
      { id: 'PROD-001', code: 'PROD-001', sku: 'SKU-CUSB-01', name: 'Cable USB-C Premium 2m',     cat: 'Electrónica',  stock: 245, estado: 'Disponible', zona: 'Z1', rack: 'R-12', precio: 15.99,  precio_descuento: 12.99, peso: 0.10, imagen_url: 'ecommerce-app/img/usb_cable_dark_1777682434371.png',     descripcion: 'Cable USB-C a USB-C con recubrimiento trenzado. Soporta carga rápida hasta 100W y transferencia de datos a 10Gbps.' },
      { id: 'PROD-002', code: 'PROD-002', sku: 'SKU-HDMIA-02', name: 'Adaptador HDMI 4K Multipuerto',cat: 'Electrónica',  stock: 12,  estado: 'Stock bajo',  zona: 'Z1', rack: 'R-13', precio: 45.00,  precio_descuento: null,  peso: 0.25, imagen_url: 'ecommerce-app/img/hdmi_adapter_dark_1777682448070.png',  descripcion: 'HUB USB-C a HDMI 4K 60Hz con 3 puertos USB 3.0 y lector SD. Aluminio.' },
      { id: 'PROD-003', code: 'PROD-003', sku: 'SKU-CART-03', name: 'Caja Cartón Reforzada 40x30',  cat: 'Insumos',      stock: 0,   estado: 'Sin stock',   zona: 'Z3', rack: 'R-01', precio: 2.50,   precio_descuento: null,  peso: 0.50, imagen_url: 'ecommerce-app/img/cardboard_box_1777682741598.png',     descripcion: 'Caja corrugado doble pared 40x30x20cm. Alta resistencia.' },
      { id: 'PROD-004', code: 'PROD-004', sku: 'SKU-WTCH-04', name: 'Smartwatch GEA X1',           cat: 'Electrónica',  stock: 88,  estado: 'Disponible', zona: 'Z2', rack: 'R-05', precio: 129.99, precio_descuento: 99.99, peso: 0.15, imagen_url: 'ecommerce-app/img/smartwatch_dark_1777682769750.png',    descripcion: 'Reloj con GPS, SpO2 y batería 14 días. Resistente 5ATM.' },
      { id: 'PROD-005', code: 'PROD-005', sku: 'SKU-SHRT-05', name: 'Remera Corporativa M',         cat: 'Textil',       stock: 34,  estado: 'Disponible', zona: 'Z4', rack: 'R-22', precio: 19.99,  precio_descuento: 14.99, peso: 0.20, imagen_url: '', descripcion: 'Algodón 100% premium. Logo bordado.' },
      { id: 'PROD-006', code: 'PROD-006', sku: 'SKU-TORN-06', name: 'Set Tornillos Titanio (x100)', cat: 'Ferretería',   stock: 8,   estado: 'Stock bajo',  zona: 'Z3', rack: 'R-02', precio: 12.00,  precio_descuento: null,  peso: 0.30, imagen_url: '', descripcion: 'Titanio grado aeroespacial. Alta resistencia.' },
      { id: 'PROD-007', code: 'PROD-007', sku: 'SKU-KBD-07',  name: 'Teclado Mecánico RGB',         cat: 'Periféricos',  stock: 25,  estado: 'Disponible', zona: 'Z2', rack: 'R-08', precio: 85.50,  precio_descuento: null,  peso: 0.90, imagen_url: '', descripcion: 'Switches mecánicos Cherry MX Blue. Retroiluminación RGB.' },
      { id: 'PROD-008', code: 'PROD-008', sku: 'SKU-MSE-08',  name: 'Mouse Gamer Pro',              cat: 'Periféricos',  stock: 50,  estado: 'Disponible', zona: 'Z2', rack: 'R-09', precio: 45.90,  precio_descuento: 39.99, peso: 0.18, imagen_url: '', descripcion: '12000 DPI. 6 botones programables. Cable trenzado.' }
    ],

    pedidos: [
      { id: 'ORD-1001', usuario_id: 'juan@gea.com', cliente: 'Juan Pérez', telefono: '+51 987654321', direccion: 'Av. Las Palmas 123, Lima', metodo_pago: 'transferencia', fecha: '2025-05-12', estado: 'en_proceso', total: 114.98, prods: 2, peso_total: 0.35 }
    ],

    detalle_pedido: [
      { id: 'DET-1001-1', pedido_id: 'ORD-1001', producto_id: 'PROD-001', cantidad: 1, precio_unitario: 15.99 },
      { id: 'DET-1001-2', pedido_id: 'ORD-1001', producto_id: 'PROD-004', cantidad: 1, precio_unitario: 98.99 }
    ],

    clientes: [
      { id: 'CLI-001', nombre: 'Ana Robles',       telefono: '+51 999111222', direccion: 'Av. Siempre Viva 123', email: 'ana@example.com',    canal_origen: 'WhatsApp' },
      { id: 'CLI-002', nombre: 'Carlos Ruiz',       telefono: '+51 988333444', direccion: 'Urb. Los Pinos 45',    email: 'carlos@example.com',  canal_origen: 'Web' },
      { id: 'CLI-003', nombre: 'María Fernanda',   telefono: '+51 912345678', direccion: 'Res. San Felipe T-B',  email: 'mafe@example.com',    canal_origen: 'Facebook' }
    ],

    ventas: [],
    detalle_venta: [],
    pallets: [],
    boxes: [],

    crm_contactos: [
      { id: 'L-101', nombre: 'Carlos Mendoza',   email: 'carlos.m@gmail.com',    telefono: '+51 987 654 321', canal_origen: 'WhatsApp',  tipo: 'lead', estado_pipeline: 'nuevo_lead',     created_at: new Date().toISOString() },
      { id: 'L-102', nombre: 'Sofía Rodríguez',  email: 'sofia.rod@outlook.com', telefono: '+51 912 345 678', canal_origen: 'Facebook',  tipo: 'lead', estado_pipeline: 'interesado',     created_at: new Date().toISOString() },
      { id: 'L-103', nombre: 'Andrés Alcántara', email: 'andres.a@hotmail.com',  telefono: '+51 955 444 333', canal_origen: 'Instagram', tipo: 'lead', estado_pipeline: 'contactado',     created_at: new Date().toISOString() },
      { id: 'L-104', nombre: 'Mariana Costa',    email: 'm.costa@empresa.pe',    telefono: '+51 988 777 666', canal_origen: 'Web',       tipo: 'lead', estado_pipeline: 'negociacion',    created_at: new Date().toISOString() },
      { id: 'L-105', nombre: 'Roberto Gómez',    email: 'rgomez@gmail.com',      telefono: '+51 922 111 000', canal_origen: 'WhatsApp',  tipo: 'lead', estado_pipeline: 'cerrado_ganado', created_at: new Date().toISOString() }
    ],

    crm_interacciones: [
      { id: 1, contacto_id: 'L-101', tipo: 'llamada', descripcion: 'Primer contacto, no contestó.',           fecha: new Date().toISOString() },
      { id: 2, contacto_id: 'L-102', tipo: 'mensaje', descripcion: 'Envié catálogo por WhatsApp.',            fecha: new Date().toISOString() },
      { id: 3, contacto_id: 'L-104', tipo: 'reunion', descripcion: 'Zoom para discutir presupuesto.',         fecha: new Date().toISOString() }
    ],

    crm_tareas: [
      { id: 1, contacto_id: 'L-101', descripcion: 'Volver a llamar mañana', fecha: '2026-05-02', estado: 'pendiente' },
      { id: 2, contacto_id: 'L-103', descripcion: 'Enviar propuesta formal', fecha: '2026-05-03', estado: 'pendiente' }
    ],

    tickets: [
      { id: 'TK-001', cliente_id: 'CLI-001', asunto: 'No recibí mi pedido',  prioridad: 'alta',   estado: 'abierto',      agente: 'Sin asignar',    creado: new Date().toISOString() },
      { id: 'TK-002', cliente_id: 'CLI-002', asunto: 'Problema de factura',   prioridad: 'media',  estado: 'en_progreso',  agente: 'Carlos Mendez',  creado: new Date().toISOString() },
      { id: 'TK-003', cliente_id: 'CLI-003', asunto: 'Consulta sobre envío',  prioridad: 'baja',   estado: 'resuelto',     agente: 'Ana Comercial',  creado: new Date().toISOString() }
    ],

    usuarios: [
      { id: 1, nombre: 'Administrador', email: 'admin@gea.com',    rol: 'admin',        estado: 'Activo',   iniciales: 'AD' },
      { id: 2, nombre: 'Carlos Mendez', email: 'cmendez@gea.com',  rol: 'almacen_jefe', estado: 'Activo',   iniciales: 'CM' },
      { id: 3, nombre: 'Ana Comercial', email: 'acomer@gea.com',   rol: 'comercial',    estado: 'Activo',   iniciales: 'AC' },
      { id: 4, nombre: 'Jorge Gerente', email: 'jgerente@gea.com', rol: 'gerente',      estado: 'Activo',   iniciales: 'JG' }
    ],

    dashboard_kpis: {
      ventas_mes:      84320,
      productos_stock: 1248,
      pedidos_activos: 57,
      alertas_stock:   8
    }
  };

  /* ── Persistencia del store mock en localStorage ────────────── */
  function _loadStore() {
    try {
      const saved = localStorage.getItem('GEA_MOCK_STORE');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge solo colecciones que ya existen en MOCK_STORE
        Object.keys(MOCK_STORE).forEach(key => {
          if (parsed[key] !== undefined) MOCK_STORE[key] = parsed[key];
        });
      }
    } catch { /* store corrupto → usar defaults */ }
  }

  function _saveStore() {
    try { localStorage.setItem('GEA_MOCK_STORE', JSON.stringify(MOCK_STORE)); }
    catch { /* quota excedida → ignorar */ }
  }

  _loadStore();  // Cargar al inicializar

  /* ── Generador de IDs ────────────────────────────────────────── */
  function _genId(prefix = 'ID') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  /* ── HTTP Client (modo 'rest') ─────────────────────────────── */
  async function _fetchRest(method, resource, { id, body, params } = {}) {
    let url = `${config.baseURL}${config.endpoints[resource] || `/api/${config.apiVersion}/${resource}`}`;

    if (id)     url = url.replace(':id', id).replace(/\/:id$/, `/${id}`);
    if (params) url += '?' + new URLSearchParams(params).toString();

    const user    = window.GEA_AUTH?.getUser();
    const token   = window.GEA_AUTH?.getToken();
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res  = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) { window.GEA_AUTH?.logout(); return { ok: false, status: 401, error: 'No autorizado.' }; }
      if (!res.ok) return { ok: false, status: res.status, error: data.message || 'Error del servidor.' };

      return { ok: true, status: res.status, data };
    } catch (err) {
      return { ok: false, status: 0, error: 'Sin conexión con el servidor.' };
    }
  }

  /* ── Mock handlers (modo 'mock') ────────────────────────────── */
  function _delay() { return new Promise(r => setTimeout(r, config.mockDelay)); }

  function _mockGet(resource, { id, params } = {}) {
    const col = MOCK_STORE[resource];
    if (!col) return { ok: false, error: `Recurso '${resource}' no existe en el mock.` };

    if (id) {
      const item = Array.isArray(col) ? col.find(x => x.id === id) : null;
      return item ? { ok: true, data: item } : { ok: false, status: 404, error: 'No encontrado.' };
    }

    let result = Array.isArray(col) ? [...col] : col;

    // Filtros básicos por params
    if (params && Array.isArray(result)) {
      Object.entries(params).forEach(([k, v]) => {
        result = result.filter(x => String(x[k]) === String(v));
      });
    }

    return { ok: true, data: result };
  }

  function _mockPost(resource, body) {
    const col = MOCK_STORE[resource];
    if (!Array.isArray(col)) return { ok: false, error: `'${resource}' no es una colección.` };
    const item = { id: _genId(resource.slice(0, 3).toUpperCase()), ...body, created_at: new Date().toISOString() };
    col.push(item);
    _saveStore();
    return { ok: true, status: 201, data: item };
  }

  function _mockPut(resource, id, body) {
    const col = MOCK_STORE[resource];
    if (!Array.isArray(col)) return { ok: false, error: `'${resource}' no es una colección.` };
    const idx = col.findIndex(x => x.id === id);
    if (idx === -1) return { ok: false, status: 404, error: 'No encontrado.' };
    col[idx] = { ...col[idx], ...body, updated_at: new Date().toISOString() };
    _saveStore();
    return { ok: true, data: col[idx] };
  }

  function _mockDelete(resource, id) {
    const col = MOCK_STORE[resource];
    if (!Array.isArray(col)) return { ok: false, error: `'${resource}' no es una colección.` };
    const idx = col.findIndex(x => x.id === id);
    if (idx === -1) return { ok: false, status: 404, error: 'No encontrado.' };
    const [removed] = col.splice(idx, 1);
    _saveStore();
    return { ok: true, data: removed };
  }

  /* ── API pública ─────────────────────────────────────────────── */

  /**
   * get(resource, options)
   * @param {string} resource  — nombre del recurso ('productos', 'pedidos', etc.)
   * @param {object} [options] — { id?, params? }
   */
  async function get(resource, options = {}) {
    await _delay();
    if (config.mode === 'mock') return _mockGet(resource, options);
    return _fetchRest('GET', resource, options);
  }

  /**
   * post(resource, body)
   * Crea un nuevo elemento en el recurso.
   */
  async function post(resource, body) {
    await _delay();
    if (config.mode === 'mock') return _mockPost(resource, body);
    return _fetchRest('POST', resource, { body });
  }

  /**
   * put(resource, id, body)
   * Actualiza un elemento existente.
   */
  async function put(resource, id, body) {
    await _delay();
    if (config.mode === 'mock') return _mockPut(resource, id, body);
    return _fetchRest('PUT', resource, { id, body });
  }

  /**
   * remove(resource, id)
   * Elimina un elemento.
   */
  async function remove(resource, id) {
    await _delay();
    if (config.mode === 'mock') return _mockDelete(resource, id);
    return _fetchRest('DELETE', resource, { id });
  }

  /**
   * Acceso directo al store mock (solo para módulos que leen DB directamente).
   * En modo 'rest', devuelve un objeto vacío para no romper nada.
   */
  function getStore() {
    if (config.mode !== 'mock') return {};
    return MOCK_STORE;
  }

  /** Permite configurar el cliente desde el módulo que lo use */
  function configure(opts) { Object.assign(config, opts); }

  /**
   * Helper de toast global (usa el container de tokens.css)
   */
  function toast(msg, type = 'info', duration = 3000) {
    if (typeof window.showToast === 'function') { window.showToast(msg, type, duration); return; }
    let container = document.getElementById('gea-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'gea-toast-container';
      container.className = 'gea-toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `gea-toast ${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    el.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; setTimeout(() => el.remove(), 300); }, duration);
  }

  return { config, MOCK_STORE, get, post, put, remove, getStore, configure, toast };

})();

if (typeof window !== 'undefined') window.GEA_API = GEA_API;
