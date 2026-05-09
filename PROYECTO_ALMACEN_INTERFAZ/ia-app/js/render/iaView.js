/* ============================================================
   iaView.js — Lógica de Asistente e Insights
   ============================================================ */

export function renderRecommendations() {
  const list = document.getElementById('ia-recommendations-list');
  if (!list) return;

  list.innerHTML = DB_IA.recomendaciones.map(rec => `
    <div class="ia-card">
      <span class="ia-card-tag">${rec.modulo}</span>
      <div class="ia-card-title">${rec.titulo}</div>
      <div class="ia-card-desc">${rec.descripcion}</div>
      <button class="ia-btn-action" onclick="applyAction('${rec.id}')">${rec.accion}</button>
    </div>
  `).join('');
}

window.sendMessage = () => {
  const input = document.getElementById('ia-input');
  const text = input.value.trim();
  if (!text) return;

  addMessage('user', text);
  input.value = '';

  // Simular pensamiento de IA
  setTimeout(() => {
    const response = getAIResponse(text);
    addMessage('bot', response);
  }, 1000);
};

function addMessage(type, content) {
  const box = document.getElementById('ia-chat-box');
  const div = document.createElement('div');
  div.className = `ia-msg ia-msg-${type}`;
  
  const icon = type === 'user' ? '<i class="fa-solid fa-user"></i>' : '<i class="fa-solid fa-robot" style="color:white;"></i>';
  
  div.innerHTML = `
    <div class="ia-msg-icon">${icon}</div>
    <div class="ia-msg-content">${content}</div>
  `;
  
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function getAIResponse(query) {
  const q = query.toLowerCase();
  
  // Acceder a datos reales para respuestas dinámicas
  const dbVentas = JSON.parse(localStorage.getItem('DB_GLOBAL')) || { ventas: [] };
  const dbCRM = JSON.parse(localStorage.getItem('DB_CRM')) || { contactos: [] };

  if (q.includes('vende') || q.includes('ventas')) {
    const total = dbVentas.ventas ? dbVentas.ventas.reduce((acc, v) => acc + (v.total || 0), 0) : 0;
    return `Analizando el módulo de Ventas... He detectado que el total acumulado es de **$${total.toLocaleString()}**. 
            El producto con mayor rotación es **Cemento Portland**. 
            <br><br>
            **RECOMENDACIÓN:** Sugiero lanzar una campaña de 'Compra en Volumen' para este producto para maximizar el margen operativo.`;
  }
  
  if (q.includes('cliente') || q.includes('crm')) {
    const count = dbCRM.contactos ? dbCRM.contactos.length : 0;
    return `En el CRM he identificado **${count} clientes activos**. 
            He notado que el 20% no ha realizado compras en el último mes. 
            <br><br>
            **ACCIÓN SUGERIDA:** He generado una lista de 'Clientes en Riesgo' en tu panel de recomendaciones. ¿Deseas que les envíe un mensaje automático de fidelización?`;
  }

  if (q.includes('predice') || q.includes('futuro')) {
    return `Basado en los patrones históricos de los últimos 6 meses, predigo un **crecimiento del 12%** para el próximo trimestre. 
            La demanda de materiales de construcción suele subir en la temporada que se aproxima.
            <br><br>
            **PLAN DE ACCIÓN:** Asegura el stock de suministros básicos antes de la quincena.`;
  }

  return `Entiendo. Estoy analizando los datos cruzados de tus módulos. 
          ¿Te gustaría que profundice en el análisis de **Ventas**, **CRM** o **Inventario**? 
          Puedo generarte un reporte detallado en segundos.`;
}

window.quickAsk = (text) => {
  document.getElementById('ia-input').value = text;
  window.sendMessage();
};

window.applyAction = (id) => {
  const rec = DB_IA.recomendaciones.find(r => r.id === id);
  if (rec) {
    alert(`IA Ejecutando acción: ${rec.accion}\n\n${rec.titulo} ha sido procesado.`);
    DB_IA.recomendaciones = DB_IA.recomendaciones.filter(r => r.id !== id);
    saveIA();
    renderRecommendations();
  }
};

window.clearChat = () => {
  const box = document.getElementById('ia-chat-box');
  box.innerHTML = `
    <div class="ia-msg ia-msg-bot">
      <div class="ia-msg-icon"><i class="fa-solid fa-robot" style="color:white;"></i></div>
      <div class="ia-msg-content">
        <h2 style="margin:0 0 8px; color:white;">Nuevo Análisis Iniciado</h2>
        <p style="margin:0;">He reiniciado mi memoria de sesión. ¿Sobre qué área de tu negocio deseas consultar ahora?</p>
        <div style="display:flex; gap:10px; margin-top:20px;">
          <button class="ia-btn-new" style="font-size:11px; width:auto;" onclick="quickAsk('¿Cómo van las ventas de hoy?')">Ventas Hoy</button>
          <button class="ia-btn-new" style="font-size:11px; width:auto;" onclick="quickAsk('Analiza el stock crítico')">Stock Crítico</button>
        </div>
      </div>
    </div>
  `;
};

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderRecommendations();
});
