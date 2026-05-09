/* ============================================================
   customerPanelView.js — Integración 360 con CRM
   ============================================================ */

export function renderCustomerPanel(contactoId) {
  const container = document.getElementById('customer-panel');
  if (!container) return;

  // Intentar obtener datos del CRM global
  const DB_CRM = JSON.parse(localStorage.getItem('DB_CRM')) || { contactos: [] };
  const DB_VENTAS = JSON.parse(localStorage.getItem('DB_GLOBAL')) || { ventas: [] };

  const contacto = DB_CRM.contactos.find(c => c.id === contactoId);
  const compras = DB_VENTAS.ventas ? DB_VENTAS.ventas.filter(v => v.cliente_id === contactoId) : [];
  const totalInvertido = compras.reduce((acc, v) => acc + (v.total || 0), 0);

  if (!contacto) {
    container.innerHTML = `<div style="text-align:center; color:var(--text3);">Contacto no registrado en CRM</div>`;
    return;
  }

  container.innerHTML = `
    <div style="text-align:center; margin-bottom:24px;">
      <div style="width:80px; height:80px; border-radius:20px; background:var(--bg3); margin:0 auto 16px; display:grid; place-items:center; font-size:32px; font-weight:800; color:var(--accent); border:1px solid var(--border);">
        ${contacto.nombre[0]}
      </div>
      <h3 style="font-size:18px; font-weight:800;">${contacto.nombre}</h3>
      <p style="font-size:12px; color:var(--text3);">${contacto.email}</p>
    </div>

    <div class="detail-section">
      <div class="detail-label">Estado en Pipeline</div>
      <div style="display:flex; align-items:center; gap:10px; background:var(--bg3); padding:10px; border-radius:10px; border:1px solid var(--border);">
        <div style="width:10px; height:10px; border-radius:50%; background:var(--orange);"></div>
        <span style="font-size:13px; font-weight:600;">${contacto.estado_pipeline.replace('_', ' ').toUpperCase()}</span>
      </div>
    </div>

    <div class="detail-section">
       <div class="detail-label">Historial de Ventas</div>
       <div style="background:var(--bg3); padding:12px; border-radius:10px; border:1px solid var(--border);">
         <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
           <span style="font-size:12px; color:var(--text3);">Compras:</span>
           <span style="font-size:12px; font-weight:700;">${compras.length}</span>
         </div>
         <div style="display:flex; justify-content:space-between;">
           <span style="font-size:12px; color:var(--text3);">Total:</span>
           <span style="font-size:12px; font-weight:700; color:var(--green);">$${totalInvertido.toFixed(2)}</span>
         </div>
       </div>
    </div>

    <div class="detail-section">
      <div class="detail-label">Etiquetas</div>
      <div style="display:flex; flex-wrap:wrap; gap:6px;">
        <span class="badge b-blue">INTERESADO</span>
        <span class="badge b-green">LEAD CALIENTE</span>
      </div>
    </div>

    <button class="btn-pay" style="margin-top:20px; font-size:13px; display:flex; align-items:center; justify-content:center; gap:8px;" onclick="alert('Generando orden de venta...')">
      <i class="fa-solid fa-cart-plus"></i> Crear Venta Directa
    </button>
  `;
}
