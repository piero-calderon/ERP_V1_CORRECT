/* ── GEA_API Bridge ─────────────────────────────────────── */
const _hdStore = (typeof GEA_API !== 'undefined') ? GEA_API.getStore() : {};
/* Si hay tickets en el store centralizado, usarlos; si no, usar los datos locales */
if (_hdStore.tickets && _hdStore.tickets.length > 0) {
  // Los datos vendrán del store — la variable TICKETS_DB se actualiza abajo
}
/* ─────────────────────────────────────────────────────── */

/* ============================================================
   data.js — Base de Datos de Helpdesk
   ============================================================ */

const DB_HELPDESK_INITIAL = {
  tickets: [
    {
      id: "TK-1001",
      contacto_id: "CONT-001",
      canal: "whatsapp",
      asunto: "Retraso en entrega de pedido",
      descripcion: "El cliente indica que su pedido no ha llegado tras 3 días.",
      prioridad: "alta",
      estado: "en_proceso",
      categoria: "logistica",
      agente_id: "USER-01",
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(), // Hace 2h
      sla_deadline: new Date(Date.now() + 3600000 * 2).toISOString() // SLA en 2h
    },
    {
      id: "TK-1002",
      contacto_id: "CONT-002",
      canal: "web",
      asunto: "Producto defectuoso - Cemento",
      descripcion: "Llegó una bolsa rota.",
      prioridad: "critica",
      estado: "abierto",
      categoria: "devolucion",
      agente_id: "USER-01",
      created_at: new Date(Date.now() - 600000).toISOString(),
      sla_deadline: new Date(Date.now() + 1800000).toISOString() // SLA en 30min
    }
  ],
  mensajes: [
    { id: 1, ticket_id: "TK-1001", remitente: "sistema", contenido: "Ticket creado automáticamente desde WhatsApp.", fecha: new Date().toISOString(), tipo: "nota" },
    { id: 2, ticket_id: "TK-1001", remitente: "agente", contenido: "Estamos revisando con el almacén.", fecha: new Date().toISOString(), tipo: "texto" }
  ],
  articulos_faq: [
    { id: 1, titulo: "Política de Devoluciones", contenido: "Las devoluciones se aceptan hasta 7 días después...", tags: ["devolucion", "garantia"] },
    { id: 2, titulo: "Tiempos de Entrega", contenido: "Lima: 24-48h, Provincias: 3-5 días.", tags: ["logistica", "envios"] }
  ],
  satisfaccion: []
};

// Cargar o Inicializar
let DB_HELPDESK = JSON.parse(localStorage.getItem('DB_HELPDESK')) || DB_HELPDESK_INITIAL;

function saveHelpdesk() {
  localStorage.setItem('DB_HELPDESK', JSON.stringify(DB_HELPDESK));
}
