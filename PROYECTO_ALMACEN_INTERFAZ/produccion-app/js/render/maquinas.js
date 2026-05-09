/* ============================================================
   js/render/maquinas.js
   GEA Services · Sistema de Producción
   ============================================================ */

function renderMaquinas() {
  const operativas    = DB.maquinas.filter(m => m.estado === 'Operativa').length;
  const revision      = DB.maquinas.filter(m => m.estado === 'En revisión').length;
  const mantenimiento = DB.maquinas.filter(m => m.estado === 'Mantenimiento').length;

  document.getElementById('maq-stat-total').textContent      = DB.maquinas.length;
  document.getElementById('maq-stat-operativas').textContent = operativas;
  document.getElementById('maq-stat-revision').textContent   = revision;
  document.getElementById('maq-stat-mnt').textContent        = mantenimiento;

  document.getElementById('tbody-maquinas').innerHTML = DB.maquinas.map((m, i) => `
    <tr>
      <td class="code">${m.id}</td>
      <td style="font-size:12px;color:var(--text)">${m.nombre}</td>
      <td><span class="zone-chip ${LINEA_CLASS[m.linea] || 'z1'}">${m.linea}</span></td>
      <td>${badgeStatus(m.estado)}</td>
      <td class="code">${m.mantenimiento}</td>
      <td style="font-size:11px;color:var(--text2)">${m.turno}</td>
      <td style="font-size:12px">${m.op}</td>
      <td style="font-size:11px;color:var(--text3);max-width:160px">${m.obs || '—'}</td>
      <td>
        <div class="action-row">
          <div class="action-btn" onclick="openNewMaquina(${i})" title="Editar">✏️</div>
          <div class="action-btn" onclick="deleteMaquina(${i})" title="Eliminar" style="color:var(--red)">🗑</div>
        </div>
      </td>
    </tr>`).join('');
}
