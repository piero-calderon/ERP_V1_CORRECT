/* ============================================================
   data.js — Fuente de Verdad Comunicaciones
   ============================================================ */

const DB_COMMS = JSON.parse(localStorage.getItem('DB_COMMS')) || {
  conversaciones: [
    {
      id: 'CH-001',
      contacto_id: 'L-101', // Carlos Mendoza
      nombre: 'Carlos Mendoza',
      canal: 'whatsapp',
      ultimo_msg: '¿Tienen stock del Cemento Portland?',
      hora: '10:45 AM',
      unread: true,
      estado: 'nuevo',
      usuario_id: 'vendedor_1'
    },
    {
      id: 'CH-002',
      contacto_id: 'L-104', // Mariana Costa
      nombre: 'Mariana Costa',
      canal: 'facebook',
      ultimo_msg: 'Perfecto, envíame el presupuesto.',
      hora: '09:20 AM',
      unread: false,
      estado: 'en_proceso',
      usuario_id: 'vendedor_1'
    },
    {
      id: 'CH-003',
      contacto_id: 'L-103', // Andrés Alcántara
      nombre: 'Andrés Alcántara',
      canal: 'instagram',
      ultimo_msg: '¿Hacen envíos a provincia?',
      hora: 'Ayer',
      unread: false,
      estado: 'cerrado',
      usuario_id: 'vendedor_2'
    }
  ],
  mensajes: [
    { id: 1, conversacion_id: 'CH-001', remitente: 'cliente', contenido: 'Hola, buenos días.', fecha: '2026-05-01T10:40:00Z' },
    { id: 2, conversacion_id: 'CH-001', remitente: 'cliente', contenido: '¿Tienen stock del Cemento Portland?', fecha: '2026-05-01T10:45:00Z' },
    
    { id: 3, conversacion_id: 'CH-002', remitente: 'agente', contenido: 'Hola Mariana, ya tengo listo tu presupuesto.', fecha: '2026-05-01T09:15:00Z' },
    { id: 4, conversacion_id: 'CH-002', remitente: 'cliente', contenido: 'Perfecto, envíame el presupuesto.', fecha: '2026-05-01T09:20:00Z' }
  ],
  plantillas: [
    { id: 1, titulo: 'Saludo Inicial', contenido: 'Hola, ¡bienvenido a GEA Services! ¿En qué podemos ayudarte hoy?' },
    { id: 2, titulo: 'Envío Catálogo', contenido: 'Te adjunto nuestro catálogo actualizado de productos de construcción.' },
    { id: 3, titulo: 'Cierre Venta', contenido: 'Gracias por tu compra. Te enviaremos el comprobante a la brevedad.' }
  ]
};

function saveComms() {
  localStorage.setItem('DB_COMMS', JSON.stringify(DB_COMMS));
}

window.DB_COMMS = DB_COMMS;
window.saveComms = saveComms;
