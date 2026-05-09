/* ============================================================
   data.js — Datos y Motor de IA
   ============================================================ */

const DB_IA_INITIAL = {
  recomendaciones: [
    {
      id: "REC-001",
      modulo: "ventas",
      titulo: "Optimización de Inventario",
      descripcion: "El producto 'Cemento Portland' tiene alta demanda pero stock bajo (15 unid). Sugiero reposición inmediata.",
      prioridad: "alta",
      estado: "pendiente",
      accion: "Pedir Stock"
    },
    {
      id: "REC-002",
      modulo: "crm",
      titulo: "Recuperación de Cliente",
      descripcion: "Carlos Mendoza no ha realizado compras en 30 días. Sugiero enviar cupón del 10%.",
      prioridad: "media",
      estado: "pendiente",
      accion: "Enviar Cupón"
    }
  ],
  logs: []
};

let DB_IA = JSON.parse(localStorage.getItem('DB_IA')) || DB_IA_INITIAL;

function saveIA() {
  localStorage.setItem('DB_IA', JSON.stringify(DB_IA));
}
