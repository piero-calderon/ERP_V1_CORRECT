/* ============================================================
   dashboard.js — Renderizado y lógica de tickets
   ============================================================ */

let currentTicketId = null;

window.showSection = (section) => {
  const content = document.getElementById('main-content');
  const title = document.getElementById('page-title');
  
  // Update sidebar UI
  document.querySelectorAll('.hd-nav-item').forEach(item => item.classList.remove('active'));
  event.currentTarget.classList.add('active');

  if (section === 'tickets' || section === 'mis-tickets') {
    title.textContent = section === 'tickets' ? 'Dashboard de Soporte' : 'Mis Tickets Asignados';
    content.innerHTML = `
      <div class="hd-stats">
        <div class="hd-stat-card"><div class="hd-stat-val" style="color:var(--medium)">0</div><div class="hd-stat-label">Pendientes</div></div>
        <div class="hd-stat-card"><div class="hd-stat-val" style="color:var(--critical)">0</div><div class="hd-stat-label">Fuera de SLA</div></div>
        <div class="hd-stat-card"><div class="hd-stat-val" style="color:var(--low)">94%</div><div class="hd-stat-label">Satisfacción</div></div>
        <div class="hd-stat-card"><div class="hd-stat-val">12</div><div class="hd-stat-label">Resueltos Hoy</div></div>
      </div>
      <div class="hd-table-container">
        <table>
          <thead><tr><th>ID</th><th>Cliente</th><th>Asunto</th><th>Prioridad</th><th>Estado</th><th>SLA</th><th>Acciones</th></tr></thead>
          <tbody id="tickets-body"></tbody>
        </table>
      </div>
    `;
    renderDashboard(section === 'mis-tickets');
  } else if (section === 'faq') {
    title.textContent = 'Base de Conocimiento (FAQ)';
    content.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:20px;">
        ${DB_HELPDESK.articulos_faq.map(art => `
          <div class="hd-stat-card" style="cursor:pointer;">
            <h3 style="margin:0 0 12px; font-size:16px; color:var(--medium);">${art.titulo}</h3>
            <p style="font-size:13px; color:#a0a0a0; line-height:1.5;">${art.contenido.substring(0,100)}...</p>
            <div style="margin-top:16px; display:flex; gap:6px;">
              ${art.tags.map(t => `<span class="badge" style="background:rgba(255,255,255,0.05); padding:4px 8px; border-radius:4px; font-size:10px;">${t.toUpperCase()}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (section === 'reportes') {
    title.textContent = 'Inteligencia de Soporte';
    content.innerHTML = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:32px; margin-bottom:32px;">
        <!-- Distribución Categorías -->
        <div class="hd-stat-card" style="padding:28px;">
          <h3 style="margin:0 0 24px; font-size:12px; text-transform:uppercase; color:#666; letter-spacing:1px; font-weight:800;">Distribución por Categoría</h3>
          <div style="display:flex; flex-direction:column; gap:20px;">
            <div class="report-row">
              <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px;"><span style="color:#fff; font-weight:600;">Logística</span><span style="color:var(--medium)">45%</span></div>
              <div class="progress-bg"><div class="progress-bar" style="width:45%; background:linear-gradient(90deg, var(--medium), #818cf8);"></div></div>
            </div>
            <div class="report-row">
              <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px;"><span style="color:#fff; font-weight:600;">Devoluciones</span><span style="color:var(--high)">30%</span></div>
              <div class="progress-bg"><div class="progress-bar" style="width:30%; background:linear-gradient(90deg, var(--high), #fbbf24);"></div></div>
            </div>
            <div class="report-row">
              <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:8px;"><span style="color:#fff; font-weight:600;">Soporte Técnico</span><span style="color:var(--low)">25%</span></div>
              <div class="progress-bg"><div class="progress-bar" style="width:25%; background:linear-gradient(90deg, var(--low), #34d399);"></div></div>
            </div>
          </div>
        </div>

        <!-- Flujo de Operaciones -->
        <div class="hd-stat-card" style="padding:28px;">
          <h3 style="margin:0 0 24px; font-size:12px; text-transform:uppercase; color:#666; letter-spacing:1px; font-weight:800;">Flujo de Operaciones</h3>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div style="background:rgba(77, 255, 136, 0.05); border:1px solid rgba(77, 255, 136, 0.1); padding:16px; border-radius:12px; text-align:center;">
              <div style="font-size:24px; font-weight:800; color:var(--low);">124</div>
              <div style="font-size:10px; color:#a0a0a0; text-transform:uppercase; margin-top:4px;">Resueltos (Mes)</div>
            </div>
            <div style="background:rgba(255, 148, 77, 0.05); border:1px solid rgba(255, 148, 77, 0.1); padding:16px; border-radius:12px; text-align:center;">
              <div style="font-size:24px; font-weight:800; color:var(--high);">18</div>
              <div style="font-size:10px; color:#a0a0a0; text-transform:uppercase; margin-top:4px;">En Proceso</div>
            </div>
            <div style="background:rgba(77, 148, 255, 0.05); border:1px solid rgba(77, 148, 255, 0.1); padding:16px; border-radius:12px; text-align:center;">
              <div style="font-size:24px; font-weight:800; color:var(--medium);">9</div>
              <div style="font-size:10px; color:#a0a0a0; text-transform:uppercase; margin-top:4px;">Esperando Cliente</div>
            </div>
            <div style="background:rgba(255, 77, 77, 0.05); border:1px solid rgba(255, 77, 77, 0.1); padding:16px; border-radius:12px; text-align:center;">
              <div style="font-size:24px; font-weight:800; color:var(--critical);">5</div>
              <div style="font-size:10px; color:#a0a0a0; text-transform:uppercase; margin-top:4px;">Reabiertos</div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr; gap:32px;">
        <!-- Rendimiento del Equipo -->
        <div class="hd-stat-card" style="padding:28px;">
           <h3 style="margin:0 0 24px; font-size:12px; text-transform:uppercase; color:#666; letter-spacing:1px; font-weight:800;">Rendimiento del Equipo</h3>
           <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px;">
             <div class="agent-report-card">
               <div style="display:flex; align-items:center; gap:16px;">
                 <div style="width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg, var(--medium), #312e81); display:grid; place-items:center; font-weight:800; font-size:14px; box-shadow:0 4px 10px rgba(0,0,0,0.3);">AD</div>
                 <div style="flex:1;">
                   <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;"><span style="color:#fff; font-weight:600;">Admin Gea Services</span><span style="color:#a0a0a0;">8 tickets activos</span></div>
                   <div class="progress-bg" style="height:6px;"><div class="progress-bar" style="width:80%; background:var(--medium);"></div></div>
                 </div>
               </div>
             </div>
             <!-- Otro agente para balancear -->
             <div class="agent-report-card" style="opacity:0.8;">
               <div style="display:flex; align-items:center; gap:16px;">
                 <div style="width:40px; height:40px; border-radius:12px; background:linear-gradient(135deg, #4b5563, #1f2937); display:grid; place-items:center; font-weight:800; font-size:14px;">RM</div>
                 <div style="flex:1;">
                   <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;"><span style="color:#fff; font-weight:600;">Rodrigo Mendoza</span><span style="color:#a0a0a0;">3 tickets activos</span></div>
                   <div class="progress-bg" style="height:6px;"><div class="progress-bar" style="width:30%; background:#4b5563;"></div></div>
                 </div>
               </div>
             </div>
           </div>
        </div>
      </div>
    `;
  }
};

export function renderDashboard(onlyMine = false) {
  const body = document.getElementById('tickets-body');
  if (!body) return;

  const ticketsToRender = onlyMine ? DB_HELPDESK.tickets.filter(t => t.agente_id === 'USER-01') : DB_HELPDESK.tickets;

  const stats = calculateStats();
  updateStatsUI(stats);

  body.innerHTML = ticketsToRender.map(tk => {
    const slaInfo = calculateSLAStatus(tk.sla_deadline);
    const dbCRM = JSON.parse(localStorage.getItem('DB_CRM')) || { contactos: [] };
    const cliente = dbCRM.contactos.find(c => c.id === tk.contacto_id) || { nombre: 'Desconocido' };

    return `
      <tr>
        <td style="font-family:'JetBrains Mono'; font-weight:700; color:var(--medium);">${tk.id}</td>
        <td>
          <div style="font-weight:600;">${cliente.nombre}</div>
          <div style="font-size:11px; color:#666;">Canal: ${tk.canal.toUpperCase()}</div>
        </td>
        <td style="max-width:250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${tk.asunto}</td>
        <td><span class="prio-badge prio-${tk.prioridad}">${tk.prioridad}</span></td>
        <td>
          <div style="display:flex; align-items:center; gap:6px;">
            <div style="width:8px; height:8px; border-radius:50%; background:${getStatusColor(tk.estado)}"></div>
            ${tk.estado.replace('_', ' ').toUpperCase()}
          </div>
        </td>
        <td>
          <div class="sla-timer ${slaInfo.urgent ? 'sla-warning' : ''}">
            ${slaInfo.text}
          </div>
        </td>
        <td>
          <button onclick="viewTicket('${tk.id}')" style="background:rgba(255,255,255,0.05); border:1px solid var(--border-help); color:white; padding:6px 12px; border-radius:6px; cursor:pointer;">
            <i class="fa-solid fa-eye"></i> Gestionar
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function calculateStats() {
  const now = new Date();
  return {
    pendientes: DB_HELPDESK.tickets.filter(t => t.estado !== 'resuelto' && t.estado !== 'cerrado').length,
    fueraSla: DB_HELPDESK.tickets.filter(t => new Date(t.sla_deadline) < now && t.estado !== 'resuelto').length,
    resueltos: DB_HELPDESK.tickets.filter(t => t.estado === 'resuelto').length,
    satisfaccion: 94 // Hardcoded por ahora
  };
}

function updateStatsUI(stats) {
  const cards = document.querySelectorAll('.hd-stat-val');
  if (cards.length >= 4) {
    cards[0].textContent = stats.pendientes;
    cards[1].textContent = stats.fueraSla;
    cards[2].textContent = stats.satisfaccion + '%';
    cards[3].textContent = stats.resueltos;
  }
}

function getStatusColor(status) {
  const colors = { abierto: '#ff4d4d', en_proceso: '#ff944d', pendiente_cliente: '#4d94ff', resuelto: '#4dff88' };
  return colors[status] || '#a0a0a0';
}

function calculateSLAStatus(deadline) {
  const diff = new Date(deadline) - new Date();
  if (diff < 0) return { text: 'VENCIDO', urgent: true };
  
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  
  return {
    text: `${hours}h ${mins}m`,
    urgent: hours < 1
  };
}

window.viewTicket = (id) => {
  currentTicketId = id;
  const tk = DB_HELPDESK.tickets.find(t => t.id === id);
  if (!tk) return;

  document.getElementById('modal-ticket-id').textContent = tk.id;
  document.getElementById('modal-ticket-subject').textContent = tk.asunto;
  
  renderMessages(id);
  renderCustomerInfo(tk.contacto_id);
  
  document.getElementById('ticket-modal').style.display = 'flex';
};

window.closeModal = () => {
  document.getElementById('ticket-modal').style.display = 'none';
};

function renderMessages(id) {
  const container = document.getElementById('ticket-messages');
  const msgs = DB_HELPDESK.mensajes.filter(m => m.ticket_id === id);
  
  container.innerHTML = msgs.map(m => `
    <div style="background:${m.tipo === 'nota' ? 'rgba(255, 230, 0, 0.05)' : 'rgba(255,255,255,0.02)'}; padding:12px; border-radius:12px; border:1px solid ${m.tipo === 'nota' ? 'rgba(255, 230, 0, 0.2)' : 'var(--border-help)'}">
      <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
        <span style="font-weight:700; font-size:12px; color:${m.tipo === 'nota' ? '#ffcc00' : 'var(--medium)'}">${m.remitente.toUpperCase()} ${m.tipo === 'nota' ? '(NOTA INTERNA)' : ''}</span>
        <span style="font-size:10px; color:#666;">${new Date(m.fecha).toLocaleTimeString()}</span>
      </div>
      <div style="font-size:13px; line-height:1.4;">${m.contenido}</div>
    </div>
  `).join('');
  container.scrollTop = container.scrollHeight;
}

function renderCustomerInfo(contactoId) {
  const side = document.getElementById('ticket-info-side');
  const dbCRM = JSON.parse(localStorage.getItem('DB_CRM')) || { contactos: [] };
  const dbVentas = JSON.parse(localStorage.getItem('DB_GLOBAL')) || { ventas: [] };
  
  const c = dbCRM.contactos.find(con => con.id === contactoId);
  const compras = dbVentas.ventas ? dbVentas.ventas.filter(v => v.cliente_id === contactoId) : [];

  if (!c) return;

  side.innerHTML = `
    <h3 style="font-size:14px; text-transform:uppercase; color:#666; margin-bottom:16px;">Detalle del Cliente</h3>
    <div style="display:flex; align-items:center; gap:12px; margin-bottom:24px;">
      <div style="width:48px; height:48px; border-radius:12px; background:var(--medium); display:grid; place-items:center; font-size:20px; font-weight:800;">${c.nombre[0]}</div>
      <div>
        <div style="font-weight:700;">${c.nombre}</div>
        <div style="font-size:11px; color:#666;">${c.email}</div>
      </div>
    </div>

    <h3 style="font-size:14px; text-transform:uppercase; color:#666; margin-bottom:16px;">Historial de Ventas</h3>
    ${compras.length > 0 ? compras.slice(0,3).map(v => `
      <div style="background:rgba(255,255,255,0.02); padding:10px; border-radius:8px; margin-bottom:8px; border:1px solid var(--border-help);">
        <div style="display:flex; justify-content:space-between; font-size:12px;">
          <span style="font-weight:700;">Ticket: ${v.ticket || 'N/A'}</span>
          <span style="color:var(--low)">$${v.total}</span>
        </div>
        <div style="font-size:10px; color:#666; margin-top:4px;">${v.fecha}</div>
      </div>
    `).join('') : '<p style="font-size:12px; color:#666;">Sin compras previas.</p>'}

    <button onclick="alert('Generando cupón de compensación...')" style="width:100%; margin-top:20px; background:transparent; border:1px solid var(--medium); color:var(--medium); padding:10px; border-radius:10px; font-weight:700; cursor:pointer;">
      Generar Cupón de Descuento
    </button>
  `;
}

window.sendReply = (tipo) => {
  const text = document.getElementById('reply-text');
  if (!text.value.trim() || !currentTicketId) return;

  const newMsg = {
    id: Date.now(),
    ticket_id: currentTicketId,
    remitente: 'agente',
    contenido: text.value.trim(),
    fecha: new Date().toISOString(),
    tipo: tipo
  };

  DB_HELPDESK.mensajes.push(newMsg);
  saveHelpdesk();
  text.value = '';
  renderMessages(currentTicketId);
};

window.resolveTicket = () => {
  const tk = DB_HELPDESK.tickets.find(t => t.id === currentTicketId);
  if (tk) {
    tk.estado = 'resuelto';
    saveHelpdesk();
    renderDashboard();
    closeModal();
    alert('¡Ticket marcado como resuelto! Se ha enviado la encuesta de satisfacción.');
  }
};

window.openCreateModal = () => {
  const select = document.getElementById('new-tk-cliente');
  const dbCRM = JSON.parse(localStorage.getItem('DB_CRM')) || { contactos: [] };
  
  select.innerHTML = dbCRM.contactos.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');
  document.getElementById('create-modal').style.display = 'flex';
};

window.closeCreateModal = () => {
  document.getElementById('create-modal').style.display = 'none';
};

window.saveNewTicket = () => {
  const clienteId = document.getElementById('new-tk-cliente').value;
  const asunto = document.getElementById('new-tk-asunto').value;
  const prio = document.getElementById('new-tk-prio').value;
  const cat = document.getElementById('new-tk-cat').value;
  const desc = document.getElementById('new-tk-desc').value;

  if (!asunto || !desc) return alert('Por favor completa el asunto y la descripción.');

  const slaMap = { critica: 1, alta: 4, media: 8, baja: 24 };
  const newTk = {
    id: "TK-" + (1000 + DB_HELPDESK.tickets.length + 1),
    contacto_id: clienteId,
    canal: "agente",
    asunto: asunto,
    descripcion: desc,
    prioridad: prio,
    estado: "abierto",
    categoria: cat,
    agente_id: "USER-01",
    created_at: new Date().toISOString(),
    sla_deadline: new Date(Date.now() + 3600000 * slaMap[prio]).toISOString()
  };

  DB_HELPDESK.tickets.push(newTk);
  saveHelpdesk();
  closeCreateModal();
  renderDashboard();
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();
});
setInterval(renderDashboard, 60000); // Refrescar SLA cada minuto
