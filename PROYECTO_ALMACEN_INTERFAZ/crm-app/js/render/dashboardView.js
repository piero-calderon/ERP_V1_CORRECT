/* ============================================================
   dashboardView.js — Lógica y Renderizado del Dashboard CRM
   ============================================================ */

export function renderDashboard() {
  const container = document.getElementById('dashboard-container');
  if (!container) return;

  // Datos calculados o ficticios para el dashboard
  const totalLeads = DB_CRM.contactos.length;
  const leadsGanados = DB_CRM.contactos.filter(c => c.estado_pipeline === 'cerrado_ganado').length;
  const convRate = totalLeads > 0 ? ((leadsGanados / totalLeads) * 100).toFixed(1) : 0;

  container.innerHTML = `
    <div class="crm-dashboard" style="padding:0; display:grid; grid-template-columns: repeat(4, 1fr); gap: 20px;">
      
      <!-- Metrics Row -->
      <div class="metric-card">
        <span class="metric-label">Total Leads</span>
        <span class="metric-value">${totalLeads}</span>
        <span class="metric-trend trend-up"><i class="fa-solid fa-arrow-up"></i> 12% vs mes ant.</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">Leads Nuevos (7d)</span>
        <span class="metric-value">4</span>
        <span class="metric-trend trend-up"><i class="fa-solid fa-arrow-up"></i> 8%</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">Tasa de Conversión</span>
        <span class="metric-value">${convRate}%</span>
        <span class="metric-trend trend-down"><i class="fa-solid fa-arrow-down"></i> 2%</span>
      </div>
      <div class="metric-card">
        <span class="metric-label">Ventas CRM</span>
        <span class="metric-value">$12.5k</span>
        <span class="metric-trend trend-up"><i class="fa-solid fa-arrow-up"></i> 24%</span>
      </div>

      <!-- Main Dashboard Content -->
      <div style="grid-column: span 3; display: flex; flex-direction: column; gap: 20px;">
        
        <!-- Section: Leads Prioritarios -->
        <div class="chart-card">
          <div class="card-title">
            <span>Leads de Alta Prioridad (Hot Leads)</span>
            <button class="badge b-blue" style="border:none; cursor:pointer;">Ver todos</button>
          </div>
          <table class="crm-table">
            <thead>
              <tr>
                <th>Contacto</th>
                <th>Score</th>
                <th>Estado</th>
                <th>Vendedor</th>
                <th style="text-align:right">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><div style="display:flex; align-items:center; gap:10px;"><div style="width:28px; height:28px; border-radius:50%; background:var(--accent); display:grid; place-items:center; font-size:10px;">MC</div> Mariana Costa</div></td>
                <td><span class="score-badge score-high">98 / 100</span></td>
                <td><span class="badge" style="background:rgba(251,191,36,0.1); color:var(--orange)">Negociación</span></td>
                <td>Juan Pérez</td>
                <td style="text-align:right"><i class="fa-solid fa-ellipsis-vertical" style="cursor:pointer; color:var(--text3)"></i></td>
              </tr>
              <tr>
                <td><div style="display:flex; align-items:center; gap:10px;"><div style="width:28px; height:28px; border-radius:50%; background:var(--purple); display:grid; place-items:center; font-size:10px;">SR</div> Sofía Rodríguez</div></td>
                <td><span class="score-badge score-high">85 / 100</span></td>
                <td><span class="badge" style="background:rgba(34,211,238,0.1); color:var(--cyan)">Interesado</span></td>
                <td>Juan Pérez</td>
                <td style="text-align:right"><i class="fa-solid fa-ellipsis-vertical" style="cursor:pointer; color:var(--text3)"></i></td>
              </tr>
              <tr>
                <td><div style="display:flex; align-items:center; gap:10px;"><div style="width:28px; height:28px; border-radius:50%; background:var(--green); display:grid; place-items:center; font-size:10px;">AA</div> Andrés Alcántara</div></td>
                <td><span class="score-badge score-medium">62 / 100</span></td>
                <td><span class="badge" style="background:rgba(168,85,247,0.1); color:var(--purple)">Contactado</span></td>
                <td>Juan Pérez</td>
                <td style="text-align:right"><i class="fa-solid fa-ellipsis-vertical" style="cursor:pointer; color:var(--text3)"></i></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section: Canales de Origen -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div class="chart-card">
            <div class="card-title">Canales de Origen</div>
            <div style="display:flex; flex-direction:column; gap:15px; margin-top:10px;">
              ${['WhatsApp', 'Facebook', 'Instagram', 'Web'].map((c, i) => {
                const colors = ['#4ade80', '#6366f1', '#a855f7', '#22d3ee'];
                const values = [45, 30, 15, 10];
                return `
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="width:80px; font-size:12px; color:var(--text2)">${c}</span>
                    <div style="flex:1; height:8px; background:var(--bg3); border-radius:4px; overflow:hidden;">
                      <div style="width:${values[i]}%; height:100%; background:${colors[i]};"></div>
                    </div>
                    <span style="font-size:12px; font-weight:700;">${values[i]}%</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="chart-card">
             <div class="card-title">Embudo de Ventas (Funnel)</div>
             <div class="funnel-container">
                <div class="funnel-step" style="width: 100%; background: rgba(99, 102, 241, 0.8)"><span>Leads</span><span>100%</span></div>
                <div class="funnel-step" style="width: 80%; background: rgba(99, 102, 241, 0.65)"><span>Contactados</span><span>80%</span></div>
                <div class="funnel-step" style="width: 60%; background: rgba(99, 102, 241, 0.5)"><span>Interesados</span><span>60%</span></div>
                <div class="funnel-step" style="width: 35%; background: rgba(99, 102, 241, 0.35)"><span>Negociación</span><span>35%</span></div>
                <div class="funnel-step" style="width: 15%; background: var(--green); color: #000"><span>Cerrados</span><span>15%</span></div>
             </div>
          </div>
        </div>

      </div>

      <!-- Right Sidebar: Activity & Tasks -->
      <div style="display: flex; flex-direction: column; gap: 20px;">
        
        <div class="chart-card" style="min-height: auto;">
          <div class="card-title">Actividad Reciente</div>
          <div class="activity-list">
            <div class="activity-item">
              <div class="activity-icon" style="background: var(--accent-soft); color: var(--accent);"><i class="fa-solid fa-user-plus"></i></div>
              <div class="activity-content">
                <div style="font-size:13px; font-weight:600;">Nuevo Lead: Carlos M.</div>
                <div class="activity-time">Hace 10 min · WhatsApp</div>
              </div>
            </div>
            <div class="activity-item">
              <div class="activity-icon" style="background: rgba(74,222,128,0.1); color: var(--green);"><i class="fa-solid fa-cart-shopping"></i></div>
              <div class="activity-content">
                <div style="font-size:13px; font-weight:600;">Venta Cerrada: Roberto G.</div>
                <div class="activity-time">Hace 2 horas · $1,200.00</div>
              </div>
            </div>
            <div class="activity-item">
              <div class="activity-icon" style="background: rgba(251,191,36,0.1); color: var(--orange);"><i class="fa-solid fa-phone"></i></div>
              <div class="activity-content">
                <div style="font-size:13px; font-weight:600;">Llamada pendiente</div>
                <div class="activity-time">Mariana C. · Prioridad Alta</div>
              </div>
            </div>
          </div>
        </div>

        <div class="chart-card" style="min-height: auto; border-left: 4px solid var(--orange);">
          <div class="card-title" style="margin-bottom:10px;">Alertas Críticas</div>
          <p style="font-size:12px; color:var(--text3); line-height:1.4;">
            Tienes <strong>3 leads</strong> sin contacto en las últimas 48 horas.
          </p>
          <button class="btn-pay" style="margin-top:15px; background:var(--bg3); color:var(--text); font-size:12px; padding:8px;">
            Ver Tareas
          </button>
        </div>

      </div>

    </div>
  `;
}
