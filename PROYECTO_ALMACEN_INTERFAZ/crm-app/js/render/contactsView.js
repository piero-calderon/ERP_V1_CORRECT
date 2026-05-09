/* ============================================================
   contactsView.js — Directorio de Contactos con Filtros
   ============================================================ */

export function renderContacts() {
  const container = document.getElementById('contacts-container');
  const query = document.getElementById('search-contacts')?.value.toLowerCase() || '';
  if (!container) return;

  const filtered = DB_CRM.contactos.filter(c => 
    c.nombre.toLowerCase().includes(query) || 
    c.email.toLowerCase().includes(query) || 
    c.telefono.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 48px; text-align: center; color: var(--text3);">
        <i class="fa-solid fa-user-slash" style="font-size: 48px; margin-bottom: 16px; display: block; opacity: 0.5;"></i>
        <p>No se encontraron contactos que coincidan con la búsqueda.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="table-wrap" style="background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; overflow: hidden;">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Contacto</th>
            <th>Información de Contacto</th>
            <th>Origen</th>
            <th>Tipo</th>
            <th>Estado Pipeline</th>
            <th style="text-align:right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(c => {
            const etapa = DB_CRM.config.etapas.find(e => e.id === c.estado_pipeline);
            return `
              <tr>
                <td>
                  <div style="display:flex; align-items:center; gap:12px;">
                    <div style="width:36px; height:36px; border-radius:10px; background:var(--bg3); border:1px solid var(--border); display:grid; place-items:center; font-weight:700; color:var(--accent);">
                      ${c.nombre.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div style="font-weight:700; font-size:14px;">${c.nombre}</div>
                      <div style="font-size:11px; color:var(--text3);">ID: ${c.id}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div style="font-size:13px;"><i class="fa-solid fa-envelope" style="width:16px; color:var(--text3)"></i> ${c.email}</div>
                  <div style="font-size:13px; margin-top:4px;"><i class="fa-solid fa-phone" style="width:16px; color:var(--text3)"></i> ${c.telefono}</div>
                </td>
                <td>
                  <span class="badge" style="background:var(--bg3); color:var(--text2); border:1px solid var(--border);">${c.canal_origen}</span>
                </td>
                <td>
                  <span class="badge ${c.tipo === 'cliente' ? 'b-green' : 'b-blue'}">${c.tipo}</span>
                </td>
                <td>
                  <div style="display:flex; align-items:center; gap:8px;">
                    <div style="width:8px; height:8px; border-radius:50%; background:${etapa?.color || 'gray'}"></div>
                    <span style="font-size:13px; font-weight:500;">${etapa?.nombre || 'Desconocido'}</span>
                  </div>
                </td>
                <td style="text-align:right">
                  <button onclick="editContact('${c.id}')" style="background:transparent; border:none; color:var(--text3); cursor:pointer; margin-right:10px;"><i class="fa-solid fa-pen-to-square"></i></button>
                  <button onclick="deleteContact('${c.id}')" style="background:transparent; border:none; color:var(--red); cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top:16px; font-size:12px; color:var(--text3); display:flex; justify-content:space-between; align-items:center; padding: 0 10px;">
      <span>Mostrando ${filtered.length} de ${DB_CRM.contactos.length} contactos</span>
      <div style="display:flex; gap:8px;">
        <button class="badge" style="background:var(--bg2); border:1px solid var(--border); color:var(--text3); cursor:pointer; padding:5px 12px;">Anterior</button>
        <button class="badge" style="background:var(--bg3); border:1px solid var(--border); color:var(--text); cursor:pointer; padding:5px 12px;">Siguiente</button>
      </div>
    </div>
  `;
}
