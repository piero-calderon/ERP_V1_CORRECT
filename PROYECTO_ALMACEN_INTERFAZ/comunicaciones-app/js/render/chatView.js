/* ============================================================
   chatView.js — Ventana de conversación
   ============================================================ */

let currentChatId = null;

export function renderChat(id) {
  currentChatId = id;
  const container = document.getElementById('chat-messages');
  if (!container) return;

  const msgs = DB_COMMS.mensajes.filter(m => m.conversacion_id === id);
  
  if (msgs.length === 0) {
    container.innerHTML = `<div style="margin:auto; text-align:center; color:var(--text3);">No hay mensajes previos.</div>`;
    return;
  }

  container.innerHTML = msgs.map(m => `
    <div class="message ${m.remitente === 'agente' ? 'me' : 'them'}">
      ${m.contenido}
      <div style="font-size:9px; opacity:0.5; margin-top:4px; text-align:right;">
        ${new Date(m.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  `).join('');

  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

export function sendMessage() {
  const input = document.getElementById('chat-input');
  if (!input || !input.value.trim() || !currentChatId) return;

  const newMsg = {
    id: Date.now(),
    conversacion_id: currentChatId,
    remitente: 'agente',
    contenido: input.value.trim(),
    fecha: new Date().toISOString()
  };

  DB_COMMS.mensajes.push(newMsg);
  
  // Actualizar último mensaje en la conversación
  const chat = DB_COMMS.conversaciones.find(c => c.id === currentChatId);
  if (chat) {
    chat.ultimo_msg = input.value.trim();
    chat.hora = 'Ahora';
  }

  saveComms();
  input.value = '';
  renderChat(currentChatId);
  
  // Refrescar inbox para ver el último msg
  if (window.selectChat) {
      // Necesitamos una forma de refrescar sin re-seleccionar, pero renderInbox es exportada
      // Para simplificar en este demo, el import directo en index.html funciona
  }
}
