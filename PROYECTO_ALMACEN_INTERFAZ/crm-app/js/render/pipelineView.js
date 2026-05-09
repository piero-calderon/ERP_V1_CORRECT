/* ============================================================
   pipelineView.js — Tablero Kanban con Drag & Drop
   ============================================================ */

export function renderPipeline() {
  const container = document.getElementById('kanban-board');
  if (!container) return;

  container.innerHTML = '';

  DB_CRM.config.etapas.forEach(etapa => {
    const leadsEtapa = DB_CRM.contactos.filter(c => c.estado_pipeline === etapa.id);
    
    const col = document.createElement('div');
    col.className = 'kanban-column';
    col.innerHTML = `
      <div class="column-header">
        <span class="column-title" style="color: ${etapa.color}">${etapa.nombre}</span>
        <span class="column-count">${leadsEtapa.length}</span>
      </div>
      <div class="column-cards" id="col-${etapa.id}" ondragover="allowDrop(event)" ondrop="drop(event, '${etapa.id}')">
        ${leadsEtapa.map(l => `
          <div class="lead-card" draggable="true" ondragstart="drag(event, '${l.id}')">
            <div class="lead-name">${l.nombre}</div>
            <div class="lead-company"><i class="fa-solid fa-clock"></i> Creado hace poco</div>
            <div class="lead-footer">
              <span class="badge b-blue" style="font-size: 8px;">${l.canal_origen}</span>
              <div style="width: 24px; height: 24px; border-radius: 50%; background: var(--bg1); display: grid; place-items: center; font-size: 10px; color: var(--text3);">JP</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    container.appendChild(col);
  });
}

// Lógica de Drag & Drop
window.drag = (ev, id) => {
  ev.dataTransfer.setData("text", id);
};

window.allowDrop = (ev) => {
  ev.preventDefault();
  ev.currentTarget.classList.add('dragover');
};

window.drop = (ev, stageId) => {
  ev.preventDefault();
  ev.currentTarget.classList.remove('dragover');
  const id = ev.dataTransfer.getData("text");
  
  const leadIdx = DB_CRM.contactos.findIndex(c => c.id === id);
  if (leadIdx !== -1) {
    DB_CRM.contactos[leadIdx].estado_pipeline = stageId;
    saveCRM();
    renderPipeline();
  }
};

// Modal functions
export function openNewLeadModal() {
  if(window.openModal) window.openModal('modal-lead');
}

export function saveNewLead() {
  const name = document.getElementById('l-name').value;
  const origin = document.getElementById('l-origin').value;
  const stage = document.getElementById('l-stage').value;

  if(!name) return alert('Nombre requerido');

  const newId = 'L-' + (100 + DB_CRM.contactos.length + 1);
  DB_CRM.contactos.push({
    id: newId,
    nombre: name,
    canal_origen: origin,
    estado_pipeline: stage,
    tipo: 'lead',
    created_at: new Date().toISOString()
  });

  saveCRM();
  if(window.closeModal) window.closeModal('modal-lead');
  renderPipeline();
}
