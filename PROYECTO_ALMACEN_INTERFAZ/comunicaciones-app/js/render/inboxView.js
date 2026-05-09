/* ============================================================
   inboxView.js — Lógica de la bandeja de entrada
   ============================================================ */
import { renderChat } from './chatView.js';
import { renderCustomerPanel } from './customerPanelView.js';

let activeChatId = null;

export function renderInbox() {
  const list = document.getElementById('chat-list');
  const query = document.getElementById('search-inbox')?.value.toLowerCase() || '';
  const filter = window.currentChannelFilter || 'all';
  if (!list) return;

  const filtered = DB_COMMS.conversaciones.filter(chat => {
    const matchesQuery = chat.nombre.toLowerCase().includes(query);
    const matchesFilter = filter === 'all' || chat.canal === filter;
    return matchesQuery && matchesFilter;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div style="padding:20px; text-align:center; color:var(--text3); font-size:12px;">No se encontraron chats</div>`;
    return;
  }

  list.innerHTML = filtered.map(chat => {
    const channelIcons = {
      whatsapp: { icon: 'fa-whatsapp', color: '#25D366' },
      facebook: { icon: 'fa-facebook-messenger', color: '#006AFF' },
      instagram: { icon: 'fa-instagram', color: '#E1306C' },
      web: { icon: 'fa-globe', color: '#6366f1' }
    };
    const ch = channelIcons[chat.canal];

    return `
      <div class="chat-item ${activeChatId === chat.id ? 'active' : ''}" onclick="selectChat('${chat.id}')">
        <div class="chat-avatar">
          ${chat.nombre[0]}
          <div class="channel-icon" style="background: ${ch.color}">
            <i class="fa-brands ${ch.icon}"></i>
          </div>
        </div>
        <div style="flex:1; overflow:hidden;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span style="font-weight:700; font-size:14px;">${chat.nombre}</span>
            <span style="font-size:10px; color:var(--text3);">${chat.hora}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <p style="font-size:12px; color:var(--text3); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${chat.ultimo_msg}
            </p>
            ${chat.unread ? '<div style="width:8px; height:8px; border-radius:50%; background:var(--accent);"></div>' : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export function selectChat(id) {
  activeChatId = id;
  const chat = DB_COMMS.conversaciones.find(c => c.id === id);
  if (!chat) return;

  // Actualizar UI Header
  document.getElementById('active-chat-name').textContent = chat.nombre;
  document.getElementById('active-chat-avatar').textContent = chat.nombre[0];
  chat.unread = false;

  renderInbox();
  renderChat(id);
  renderCustomerPanel(chat.contacto_id);
}
