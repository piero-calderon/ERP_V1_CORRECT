/* ============================================================
   utils.js — GEA Services · Proyectos · €
   ============================================================ */
const PAGE_TITLES = {
  inicio:      ['Inicio',         '— Panel de acceso rápido'],
  dashboard:   ['Dashboard',      '— Vista general de proyectos'],
  proyectos:   ['Proyectos',      '— Cartera de proyectos activos'],
  tareas:      ['Tareas',         '— Gestión de tareas por proyecto'],
  hitos:       ['Hitos',          '— Puntos de control y entregables'],
  riesgos:     ['Riesgos',        '— Registro de riesgos del portafolio'],
  reportes:    ['Reportes',       '— Análisis de avance y presupuesto'],
  config:      ['Configuración',  '— Parámetros del sistema'],
};

function badgeStatus(s) {
  const map = {
    'Planificado':'b-gray','En curso':'b-blue','En pausa':'b-amber',
    'Completado':'b-green','Completada':'b-green','Cancelado':'b-red',
    'Alta':'b-red','Media':'b-amber','Baja':'b-gray',
    'Pendiente':'b-amber','Activo':'b-red','Cerrado':'b-green',
  };
  return `<span class="badge ${map[s]||'b-gray'}">${s}</span>`;
}

function fmt(n) { return '€ ' + Number(n||0).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function todayISO() { return new Date().toISOString().split('T')[0]; }
function todayLocal() { return new Date().toLocaleDateString('es-ES'); }
function nextId(arr, prefix, pad=3) { const nums=arr.map(x=>parseInt(x.id.replace(prefix+'-',''))||0); return prefix+'-'+String(Math.max(0,...nums)+1).padStart(pad,'0'); }
function fillSelect(id, opts, selected='') { const el=document.getElementById(id); if(!el)return; el.innerHTML=opts.map(o=>`<option${o===selected?' selected':''}>${o}</option>`).join(''); }
function filterTable(tbodyId, value) { const v=value.toLowerCase(); document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{tr.style.display=tr.textContent.toLowerCase().includes(v)?'':'none';}); }
function filterTableSelect(tbodyId, value, colIndex) { document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{if(!value){tr.style.display='';return;}const td=tr.querySelectorAll('td')[colIndex];tr.style.display=(td&&td.textContent.includes(value))?'':'none';}); }

function progresoBarra(pct, color='var(--blue)') {
  return `<div style="display:flex;align-items:center;gap:8px"><div class="progress-bar" style="flex:1;background:var(--bg4);border-radius:4px;height:6px;overflow:hidden"><div style="height:100%;border-radius:4px;width:${Math.min(pct,100)}%;background:${pct>=100?'var(--green)':color}"></div></div><span style="font-size:10px;font-family:var(--mono);color:var(--text3);min-width:30px">${pct}%</span></div>`;
}

function showToast(msg,type='') { const t=document.getElementById('toast');t.textContent=msg;t.className='toast'+(type?' '+type:'');t.classList.add('show');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),2800); }
function confirmAction(msg,fn) { document.getElementById('confirm-msg').textContent=msg;document.getElementById('confirm-ok-btn').onclick=()=>{fn();closeModal('modal-confirm');};openModal('modal-confirm'); }
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.addEventListener('click',e=>{document.querySelectorAll('.modal-overlay.open').forEach(o=>{if(e.target===o)o.classList.remove('open');});});

function exportCSV() {
  const p=document.querySelector('.page.active')?.id;
  let rows=[],headers=[];
  if(p==='page-proyectos'){headers=['ID','Nombre','Categoría','Responsable','Inicio','Fin','Presupuesto €','Gastado €','Estado','Prioridad','Progreso%'];rows=DB.proyectos.map(x=>[x.id,x.nombre,x.categoria,x.responsable,x.inicio,x.fin,x.presupuesto,x.gastado,x.estado,x.prioridad,x.progreso]);}
  else if(p==='page-tareas'){headers=['ID','Proyecto','Tarea','Asignado','Inicio','Fin','Estado','Prioridad'];rows=DB.tareas.map(x=>[x.id,x.proyecto,x.nombre,x.asignado,x.inicio,x.fin,x.estado,x.prioridad]);}
  else{showToast('Selecciona una página con datos');return;}
  const esc=v=>(typeof v==='string'&&v.includes(','))?`"${v}"`:v;
  const csv=[headers.join(','),...rows.map(r=>r.map(esc).join(','))].join('\n');
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);
  const a=Object.assign(document.createElement('a'),{href:url,download:`GEA_Proyectos_${p.replace('page-','')}_${todayISO()}.csv`});a.click();URL.revokeObjectURL(url);
  showToast('CSV exportado ✓','success');
}
function downloadBackup() { const blob=new Blob([JSON.stringify({version:'1.0',timestamp:new Date().toISOString(),modulo:'Proyectos',moneda:'EUR',data:DB},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=Object.assign(document.createElement('a'),{href:url,download:`GEA_Proyectos_backup_${todayISO()}.json`});a.click();URL.revokeObjectURL(url);showToast('Backup descargado ✓','success'); }

/* ── NAVIGATION ────────────────────────────────────────────── */
function showPage(id,el) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  if(el)el.classList.add('active');
  const [title,subtitle]=PAGE_TITLES[id]||[id,''];
  document.getElementById('page-title').textContent=title;
  document.getElementById('page-sub').textContent=subtitle;
}
function updateSessionDisplay() { const d=localStorage.getItem('gea_session_user');const u=d?JSON.parse(d):(DB.usuarios[0]||{});if(!u.name)return;const ini=u.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();document.getElementById('session-user-name').textContent=u.name;document.getElementById('session-user-role').textContent=u.rol||'Proyectos';document.getElementById('user-avatar-initials').textContent=ini; }
function updateNotifDot() { const n=DB.riesgos.filter(r=>r.estado==='Activo').length+DB.hitos.filter(h=>h.estado==='Pendiente').length;document.getElementById('notif-dot').style.display=n>0?'':'none'; }
let _no=false;
function toggleNotifPanel() { if(_no){_no=false;return;}const a=[...DB.riesgos.filter(r=>r.estado==='Activo').map(r=>`⚠️ Riesgo activo: PRY ${r.proyecto}`),...DB.hitos.filter(h=>h.estado==='Pendiente').map(h=>`🎯 Hito pendiente: ${h.nombre.substring(0,30)}`)];showToast(a.length?a.slice(0,3).join('\n'):'Sin alertas activas ✓',a.length?'error':'success');_no=true;setTimeout(()=>{_no=false;},3000); }
function logoutUser() { localStorage.removeItem('gea_session_user');sessionStorage.removeItem('SESSION_USER');window.location.replace('../login.html'); }

/* ── MODALES CRUD ──────────────────────────────────────────── */
let editIdx={};

function openNewModal() {
  const p=document.querySelector('.page.active')?.id;
  if(p==='page-proyectos') openNewPry();
  else if(p==='page-tareas') openNewTar();
  else if(p==='page-hitos') openNewHit();
  else if(p==='page-riesgos') openNewRie();
  else showToast('Selecciona una sección','');
}

function openNewPry(idx) {
  editIdx.pry=idx!==undefined?idx:null;
  const x=editIdx.pry!==null?DB.proyectos[editIdx.pry]:null;
  document.getElementById('modal-pry-title').textContent=x?'Editar Proyecto':'Nuevo Proyecto';
  document.getElementById('pry-nombre').value=x?.nombre||'';
  document.getElementById('pry-descripcion').value=x?.descripcion||'';
  document.getElementById('pry-presupuesto').value=x?.presupuesto||'';
  document.getElementById('pry-gastado').value=x?.gastado||0;
  document.getElementById('pry-progreso').value=x?.progreso||0;
  document.getElementById('pry-equipo').value=x?.equipo?.join(', ')||'';
  document.getElementById('pry-inicio').value=x?x.inicio.split('/').reverse().join('-'):todayISO();
  document.getElementById('pry-fin').value=x?x.fin.split('/').reverse().join('-'):'';
  fillSelect('pry-categoria',DB.categorias,x?.categoria||DB.categorias[0]);
  fillSelect('pry-responsable',DB.usuarios.map(u=>u.name),x?.responsable||DB.usuarios[0]?.name);
  fillSelect('pry-estado',DB.estados,x?.estado||'Planificado');
  fillSelect('pry-prioridad',DB.prioridades,x?.prioridad||'Media');
  openModal('modal-pry');
}

function openNewTar(idx) {
  editIdx.tar=idx!==undefined?idx:null;
  const x=editIdx.tar!==null?DB.tareas[editIdx.tar]:null;
  document.getElementById('modal-tar-title').textContent=x?'Editar Tarea':'Nueva Tarea';
  document.getElementById('tar-nombre').value=x?.nombre||'';
  document.getElementById('tar-obs').value=x?.obs||'';
  document.getElementById('tar-inicio').value=x?x.inicio.split('/').reverse().join('-'):todayISO();
  document.getElementById('tar-fin').value=x?x.fin.split('/').reverse().join('-'):'';
  fillSelect('tar-proyecto',DB.proyectos.map(p=>p.id+' — '+p.nombre.substring(0,30)),x?(x.proyecto+' — '+(DB.proyectos.find(p=>p.id===x.proyecto)?.nombre||'').substring(0,30)):undefined);
  fillSelect('tar-asignado',DB.usuarios.map(u=>u.name),x?.asignado||DB.usuarios[0]?.name);
  fillSelect('tar-estado',['Pendiente','En curso','Completada','Bloqueada'],x?.estado||'Pendiente');
  fillSelect('tar-prioridad',DB.prioridades,x?.prioridad||'Media');
  openModal('modal-tar');
}

function openNewHit(idx) {
  editIdx.hit=idx!==undefined?idx:null;
  const x=editIdx.hit!==null?DB.hitos[editIdx.hit]:null;
  document.getElementById('modal-hit-title').textContent=x?'Editar Hito':'Nuevo Hito';
  document.getElementById('hit-nombre').value=x?.nombre||'';
  document.getElementById('hit-fecha').value=x?x.fecha.split('/').reverse().join('-'):todayISO();
  fillSelect('hit-proyecto',DB.proyectos.map(p=>p.id+' — '+p.nombre.substring(0,30)),x?(x.proyecto+' — '+(DB.proyectos.find(p=>p.id===x.proyecto)?.nombre||'').substring(0,30)):undefined);
  fillSelect('hit-estado',['Pendiente','Completado'],x?.estado||'Pendiente');
  openModal('modal-hit');
}

function openNewRie(idx) {
  editIdx.rie=idx!==undefined?idx:null;
  const x=editIdx.rie!==null?DB.riesgos[editIdx.rie]:null;
  document.getElementById('modal-rie-title').textContent=x?'Editar Riesgo':'Nuevo Riesgo';
  document.getElementById('rie-descripcion').value=x?.descripcion||'';
  document.getElementById('rie-mitigacion').value=x?.mitigacion||'';
  fillSelect('rie-proyecto',DB.proyectos.map(p=>p.id+' — '+p.nombre.substring(0,30)),x?(x.proyecto+' — '+(DB.proyectos.find(p=>p.id===x.proyecto)?.nombre||'').substring(0,30)):undefined);
  fillSelect('rie-probabilidad',['Alta','Media','Baja'],x?.probabilidad||'Media');
  fillSelect('rie-impacto',['Alto','Medio','Bajo'],x?.impacto||'Medio');
  fillSelect('rie-estado',['Activo','Cerrado'],x?.estado||'Activo');
  openModal('modal-rie');
}

function savePry() {
  const nombre=document.getElementById('pry-nombre').value.trim();if(!nombre){showToast('Nombre obligatorio','error');return;}
  const [yi,mi,di]=document.getElementById('pry-inicio').value.split('-');
  const fRaw=document.getElementById('pry-fin').value;let finFmt='';if(fRaw){const[yf,mf,df]=fRaw.split('-');finFmt=`${df}/${mf}/${yf}`;}
  const entry={id:editIdx.pry!==null?DB.proyectos[editIdx.pry].id:nextId(DB.proyectos,'PRY',3),nombre,categoria:document.getElementById('pry-categoria').value,responsable:document.getElementById('pry-responsable').value,inicio:`${di}/${mi}/${yi}`,fin:finFmt,presupuesto:parseFloat(document.getElementById('pry-presupuesto').value)||0,gastado:parseFloat(document.getElementById('pry-gastado').value)||0,estado:document.getElementById('pry-estado').value,prioridad:document.getElementById('pry-prioridad').value,progreso:parseInt(document.getElementById('pry-progreso').value)||0,equipo:document.getElementById('pry-equipo').value.split(',').map(s=>s.trim()).filter(Boolean),descripcion:document.getElementById('pry-descripcion').value};
  if(editIdx.pry!==null)DB.proyectos[editIdx.pry]=entry;else DB.proyectos.unshift(entry);
  editIdx.pry=null;renderAll();closeModal('modal-pry');showToast('Proyecto guardado ✓','success');
}
function deletePry(i){confirmAction(`¿Eliminar ${DB.proyectos[i].nombre}?`,()=>{DB.proyectos.splice(i,1);renderAll();showToast('Proyecto eliminado');});}

function saveTar() {
  const nombre=document.getElementById('tar-nombre').value.trim();if(!nombre){showToast('Nombre obligatorio','error');return;}
  const raw=document.getElementById('tar-proyecto').value;const pryId=raw.split(' — ')[0];
  const [yi,mi,di]=document.getElementById('tar-inicio').value.split('-');
  const fRaw=document.getElementById('tar-fin').value;let finFmt='';if(fRaw){const[yf,mf,df]=fRaw.split('-');finFmt=`${df}/${mf}/${yf}`;}
  const entry={id:editIdx.tar!==null?DB.tareas[editIdx.tar].id:nextId(DB.tareas,'TAR',3),proyecto:pryId,nombre,asignado:document.getElementById('tar-asignado').value,inicio:`${di}/${mi}/${yi}`,fin:finFmt,estado:document.getElementById('tar-estado').value,prioridad:document.getElementById('tar-prioridad').value,obs:document.getElementById('tar-obs').value};
  if(editIdx.tar!==null)DB.tareas[editIdx.tar]=entry;else DB.tareas.unshift(entry);
  editIdx.tar=null;renderAll();closeModal('modal-tar');showToast('Tarea guardada ✓','success');
}
function deleteTar(i){confirmAction(`¿Eliminar tarea?`,()=>{DB.tareas.splice(i,1);renderAll();showToast('Tarea eliminada');});}

function saveHit() {
  const nombre=document.getElementById('hit-nombre').value.trim();if(!nombre){showToast('Nombre obligatorio','error');return;}
  const raw=document.getElementById('hit-proyecto').value;const pryId=raw.split(' — ')[0];
  const [y,m,d]=document.getElementById('hit-fecha').value.split('-');
  const entry={id:editIdx.hit!==null?DB.hitos[editIdx.hit].id:nextId(DB.hitos,'HIT',3),proyecto:pryId,nombre,fecha:`${d}/${m}/${y}`,estado:document.getElementById('hit-estado').value};
  if(editIdx.hit!==null)DB.hitos[editIdx.hit]=entry;else DB.hitos.unshift(entry);
  editIdx.hit=null;renderAll();closeModal('modal-hit');showToast('Hito guardado ✓','success');
}
function deleteHit(i){confirmAction(`¿Eliminar hito?`,()=>{DB.hitos.splice(i,1);renderAll();showToast('Hito eliminado');});}

function saveRie() {
  const desc=document.getElementById('rie-descripcion').value.trim();if(!desc){showToast('Descripción obligatoria','error');return;}
  const raw=document.getElementById('rie-proyecto').value;const pryId=raw.split(' — ')[0];
  const entry={id:editIdx.rie!==null?DB.riesgos[editIdx.rie].id:nextId(DB.riesgos,'RIE',3),proyecto:pryId,descripcion:desc,probabilidad:document.getElementById('rie-probabilidad').value,impacto:document.getElementById('rie-impacto').value,mitigacion:document.getElementById('rie-mitigacion').value,estado:document.getElementById('rie-estado').value};
  if(editIdx.rie!==null)DB.riesgos[editIdx.rie]=entry;else DB.riesgos.unshift(entry);
  editIdx.rie=null;renderAll();closeModal('modal-rie');showToast('Riesgo guardado ✓','success');
}
function deleteRie(i){confirmAction(`¿Eliminar riesgo?`,()=>{DB.riesgos.splice(i,1);renderAll();showToast('Riesgo eliminado');});}

/* ── RENDER ────────────────────────────────────────────────── */
function renderKPIs() {
  const enCurso=DB.proyectos.filter(p=>p.estado==='En curso').length;
  const totalPres=DB.proyectos.reduce((s,p)=>s+p.presupuesto,0);
  const totalGast=DB.proyectos.reduce((s,p)=>s+p.gastado,0);
  const riesgosAct=DB.riesgos.filter(r=>r.estado==='Activo').length;
  document.getElementById('kpi-grid').innerHTML=`
    <div class="kpi-card kpi-blue"><div class="kpi-label">Proyectos en curso</div><div class="kpi-value">${enCurso}</div><div class="kpi-sub">Total: <span class="kpi-accent">${DB.proyectos.length}</span></div></div>
    <div class="kpi-card kpi-green"><div class="kpi-label">Presupuesto total</div><div class="kpi-value" style="font-size:18px">${fmt(totalPres)}</div><div class="kpi-sub">Ejecutado: <span class="kpi-accent">${fmt(totalGast)}</span></div></div>
    <div class="kpi-card kpi-amber"><div class="kpi-label">Hitos pendientes</div><div class="kpi-value">${DB.hitos.filter(h=>h.estado==='Pendiente').length}</div><div class="kpi-sub">Completados: <span style="color:var(--green)">${DB.hitos.filter(h=>h.estado==='Completado').length}</span></div></div>
    <div class="kpi-card kpi-red"><div class="kpi-label">Riesgos activos</div><div class="kpi-value">${riesgosAct}</div><div class="kpi-sub">Cerrados: <span style="color:var(--green)">${DB.riesgos.filter(r=>r.estado==='Cerrado').length}</span></div></div>`;
}

function renderDashProyectos() {
  document.getElementById('dash-pry-table').innerHTML=DB.proyectos.slice(0,5).map(p=>`
    <tr><td class="code">${p.id}</td><td style="font-size:12px;color:var(--text)">${p.nombre.substring(0,40)}</td><td>${badgeStatus(p.estado)}</td><td style="min-width:100px">${progresoBarra(p.progreso)}</td><td class="code" style="color:var(--green)">${fmt(p.presupuesto)}</td></tr>`).join('');
}

function renderProyectos() {
  document.getElementById('pry-stat-total').textContent=DB.proyectos.length;
  document.getElementById('pry-stat-curso').textContent=DB.proyectos.filter(p=>p.estado==='En curso').length;
  document.getElementById('pry-stat-comp').textContent=DB.proyectos.filter(p=>p.estado==='Completado').length;
  document.getElementById('pry-stat-pres').textContent=fmt(DB.proyectos.reduce((s,p)=>s+p.presupuesto,0));

  document.getElementById('tbody-pry').innerHTML=DB.proyectos.map((p,i)=>`
    <tr>
      <td class="code">${p.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:200px">${p.nombre}</td>
      <td><span class="badge b-gray">${p.categoria}</span></td>
      <td style="font-size:12px">${p.responsable}</td>
      <td class="code">${p.inicio}</td>
      <td class="code">${p.fin}</td>
      <td class="code" style="color:var(--green)">${fmt(p.presupuesto)}</td>
      <td class="code" style="color:var(--amber)">${fmt(p.gastado)}</td>
      <td style="min-width:110px">${progresoBarra(p.progreso)}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td>${badgeStatus(p.prioridad)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewPry(${i})">✏️</div><div class="action-btn" onclick="deletePry(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderTareas() {
  document.getElementById('tar-stat-total').textContent=DB.tareas.length;
  document.getElementById('tar-stat-curso').textContent=DB.tareas.filter(t=>t.estado==='En curso').length;
  document.getElementById('tar-stat-comp').textContent=DB.tareas.filter(t=>t.estado==='Completada').length;
  document.getElementById('tar-stat-pend').textContent=DB.tareas.filter(t=>t.estado==='Pendiente').length;

  document.getElementById('tbody-tar').innerHTML=DB.tareas.map((t,i)=>`
    <tr>
      <td class="code">${t.id}</td>
      <td class="code">${t.proyecto}</td>
      <td style="font-size:12px;color:var(--text)">${t.nombre}</td>
      <td style="font-size:12px">${t.asignado}</td>
      <td class="code">${t.inicio}</td>
      <td class="code">${t.fin}</td>
      <td>${badgeStatus(t.estado)}</td>
      <td>${badgeStatus(t.prioridad)}</td>
      <td style="font-size:11px;color:var(--text3)">${t.obs||'—'}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewTar(${i})">✏️</div><div class="action-btn" onclick="deleteTar(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderHitos() {
  document.getElementById('hit-stat-total').textContent=DB.hitos.length;
  document.getElementById('hit-stat-comp').textContent=DB.hitos.filter(h=>h.estado==='Completado').length;
  document.getElementById('hit-stat-pend').textContent=DB.hitos.filter(h=>h.estado==='Pendiente').length;

  document.getElementById('tbody-hit').innerHTML=DB.hitos.map((h,i)=>`
    <tr>
      <td class="code">${h.id}</td>
      <td class="code">${h.proyecto}</td>
      <td style="font-size:12px;color:var(--text)">${h.nombre}</td>
      <td class="code">${h.fecha}</td>
      <td>${badgeStatus(h.estado)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewHit(${i})">✏️</div><div class="action-btn" onclick="deleteHit(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderRiesgos() {
  document.getElementById('rie-stat-total').textContent=DB.riesgos.length;
  document.getElementById('rie-stat-activos').textContent=DB.riesgos.filter(r=>r.estado==='Activo').length;
  document.getElementById('rie-stat-cerrados').textContent=DB.riesgos.filter(r=>r.estado==='Cerrado').length;

  document.getElementById('tbody-rie').innerHTML=DB.riesgos.map((r,i)=>`
    <tr>
      <td class="code">${r.id}</td>
      <td class="code">${r.proyecto}</td>
      <td style="font-size:12px;color:var(--text);max-width:200px">${r.descripcion}</td>
      <td>${badgeStatus(r.probabilidad)}</td>
      <td>${badgeStatus(r.impacto==='Alto'?'Alta':r.impacto==='Medio'?'Media':'Baja')}</td>
      <td style="font-size:11px;color:var(--text2);max-width:160px">${r.mitigacion}</td>
      <td>${badgeStatus(r.estado)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewRie(${i})">✏️</div><div class="action-btn" onclick="deleteRie(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderReportes() {
  const totalPres=DB.proyectos.reduce((s,p)=>s+p.presupuesto,0);
  const totalGast=DB.proyectos.reduce((s,p)=>s+p.gastado,0);
  const ejecucion=totalPres?Math.round(totalGast/totalPres*100):0;
  document.getElementById('rep-pres').textContent=fmt(totalPres);
  document.getElementById('rep-gast').textContent=fmt(totalGast);
  document.getElementById('rep-rest').textContent=fmt(totalPres-totalGast);
  document.getElementById('rep-ejec').textContent=ejecucion+'%';

  document.getElementById('rep-pry-table').innerHTML=DB.proyectos.map(p=>{
    const ejec=p.presupuesto?Math.round(p.gastado/p.presupuesto*100):0;
    return `<tr><td style="font-size:12px;color:var(--text)">${p.nombre.substring(0,35)}</td><td class="code">${fmt(p.presupuesto)}</td><td class="code" style="color:var(--amber)">${fmt(p.gastado)}</td><td style="min-width:90px">${progresoBarra(ejec,'var(--amber)')}</td><td>${badgeStatus(p.estado)}</td></tr>`;
  }).join('');
}

function renderConfig() {}

/* ── APP ───────────────────────────────────────────────────── */
function renderAll() {
  renderInicio();renderKPIs();renderDashProyectos();
  renderProyectos();renderTareas();renderHitos();renderRiesgos();renderReportes();
}

function renderInicio() {
  const d=localStorage.getItem('gea_session_user');if(d){const u=JSON.parse(d);const el=document.getElementById('inicio-user-name');if(el)el.textContent=u.name;}
  const dateEl=document.getElementById('inicio-date');if(dateEl){const now=new Date();dateEl.textContent=now.toLocaleDateString('es-ES',{weekday:'long',year:'numeric',month:'long',day:'numeric'})+' · '+now.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});}
  const e=id=>document.getElementById(id);
  if(e('inicio-stat-pry'))e('inicio-stat-pry').textContent=DB.proyectos.filter(p=>p.estado==='En curso').length;
  if(e('inicio-stat-pres'))e('inicio-stat-pres').textContent=fmt(DB.proyectos.reduce((s,p)=>s+p.presupuesto,0));
  if(e('inicio-stat-tareas'))e('inicio-stat-tareas').textContent=DB.tareas.filter(t=>t.estado==='En curso').length;
  if(e('inicio-stat-alertas'))e('inicio-stat-alertas').textContent=DB.riesgos.filter(r=>r.estado==='Activo').length;
}

function init() {
  const sesion=sessionStorage.getItem('SESSION_USER')||localStorage.getItem('SESSION_USER');
  if(!sesion){window.location.replace('../login.html');return;}
  const d=localStorage.getItem('gea_session_user');
  if(d){const u=JSON.parse(d);const ini=u.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();document.getElementById('session-user-name').textContent=u.name;document.getElementById('session-user-role').textContent=u.rol;document.getElementById('user-avatar-initials').textContent=ini;}
  updateSessionDisplay();updateNotifDot();renderAll();
  showPage('inicio',document.querySelector('.nav-item[data-page="inicio"]'));
}
document.addEventListener('DOMContentLoaded',init);
