/* ================================================================
   crm-app/js/data.js — DATA BRIDGE
   Los datos del CRM viven en GEA_API.MOCK_STORE bajo las claves:
   crm_contactos, crm_interacciones, crm_tareas.
   DB_CRM mantiene la estructura original para compatibilidad.
   ================================================================ */

const _store = (typeof GEA_API !== 'undefined') ? GEA_API.getStore() : {};

const DB_CRM = {
  contactos:      _store.crm_contactos     || [],
  interacciones:  _store.crm_interacciones || [],
  tareas:         _store.crm_tareas        || [],
  config: {
    etapas: [
      { id: 'nuevo_lead',    nombre: 'Nuevo Lead',  color: '#6366f1' },
      { id: 'contactado',    nombre: 'Contactado',  color: '#a855f7' },
      { id: 'interesado',    nombre: 'Interesado',  color: '#22d3ee' },
      { id: 'negociacion',   nombre: 'Negociación', color: '#fbbf24' },
      { id: 'cerrado_ganado',nombre: 'Ganado',      color: '#4ade80' },
      { id: 'cerrado_perdido',nombre:'Perdido',     color: '#f87171' }
    ]
  }
};

function saveCRM() {
  // En modo mock, GEA_API ya persiste en localStorage automáticamente.
  // En modo rest, las llamadas a GEA_API.put/post harán el persist.
}

window.DB_CRM = DB_CRM;
window.saveCRM = saveCRM;
