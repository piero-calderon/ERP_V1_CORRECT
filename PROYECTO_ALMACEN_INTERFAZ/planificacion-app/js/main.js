/* ============================================================
   main.js — GEA Services · Planificación · Moneda: €
   Sector: Almacén de Limpieza Industrial
   ============================================================ */

const PAGE_TITLES = {
  inicio:      ['Inicio',                '— Panel de acceso rápido'],
  dashboard:   ['Dashboard',             '— Vista general de planificación'],
  planes:      ['Planes Estratégicos',   '— Iniciativas de largo plazo'],
  presupuestos:['Presupuestos',          '— Asignación y ejecución por área'],
  objetivos:   ['Objetivos y KPIs',      '— Seguimiento de metas organizacionales'],
  calendario:  ['Calendario',            '— Eventos y actividades planificadas'],
  kpis:        ['KPIs Globales',         '— Indicadores clave de rendimiento'],
  config:      ['Configuración',         '— Parámetros del sistema'],
};

/* ── UTILS ─────────────────────────────────────────────────── */
function badgeStatus(s) {
  const map = {
    'En ejecución':'b-blue','Completado':'b-green','Pendiente':'b-gray','Cancelado':'b-red',
    'En curso':'b-blue','Cerrado':'b-green',
    'En progreso':'b-blue','En riesgo':'b-amber','Completado':'b-green',
    'Alta':'b-red','Media':'b-amber','Baja':'b-gray',
    'Programado':'b-blue','Realizado':'b-green',
  };
  return `<span class="badge ${map[s]||'b-gray'}">${s}</span>`;
}

function fmt(n) {
  return '€ ' + Number(n||0).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
}

function progBarra(pct, color='var(--green)') {
  const c = pct >= 100 ? 'var(--green)' : pct >= 60 ? color : pct >= 30 ? 'var(--amber)' : 'var(--red)';
  return `<div style="display:flex;align-items:center;gap:8px">
    <div style="flex:1;background:var(--bg4);border-radius:4px;height:6px;overflow:hidden">
      <div style="height:100%;border-radius:4px;width:${Math.min(pct,100)}%;background:${c}"></div>
    </div>
    <span style="font-size:10px;font-family:var(--mono);color:var(--text3);min-width:32px">${pct}%</span>
  </div>`;
}

function kpiTendencia(t) {
  return t==='up'?'<span style="color:var(--green)">▲</span>':t==='down'?'<span style="color:var(--red)">▼</span>':'<span style="color:var(--text3)">—</span>';
}

function todayISO() { return new Date().toISOString().split('T')[0]; }
function nextId(arr, prefix, pad=3) { const nums=arr.map(x=>parseInt(x.id.replace(prefix+'-',''))||0); return prefix+'-'+String(Math.max(0,...nums)+1).padStart(pad,'0'); }
function fillSelect(id,opts,selected='') { const el=document.getElementById(id);if(!el)return;el.innerHTML=opts.map(o=>`<option${o===selected?' selected':''}>${o}</option>`).join(''); }
function filterTable(tbodyId,value) { const v=value.toLowerCase();document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{tr.style.display=tr.textContent.toLowerCase().includes(v)?'':'none';}); }
function filterTableSelect(tbodyId,value,colIndex) { document.querySelectorAll('#'+tbodyId+' tr').forEach(tr=>{if(!value){tr.style.display='';return;}const td=tr.querySelectorAll('td')[colIndex];tr.style.display=(td&&td.textContent.includes(value))?'':'none';}); }

function showToast(msg,type='') {
  const t=document.getElementById('toast');t.textContent=msg;t.className='toast'+(type?' '+type:'');t.classList.add('show');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),2800);
}
function confirmAction(msg,fn) { document.getElementById('confirm-msg').textContent=msg;document.getElementById('confirm-ok-btn').onclick=()=>{fn();closeModal('modal-confirm');};openModal('modal-confirm'); }
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.addEventListener('click',e=>{document.querySelectorAll('.modal-overlay.open').forEach(o=>{if(e.target===o)o.classList.remove('open');});});

function exportCSV() {
  const p=document.querySelector('.page.active')?.id;
  let rows=[],headers=[];
  if(p==='page-presupuestos'){headers=['ID','Área','Período','Asignado €','Ejecutado €','Estado'];rows=DB.presupuestos.map(x=>[x.id,x.area,x.periodo,x.asignado,x.ejecutado,x.estado]);}
  else if(p==='page-planes'){headers=['ID','Nombre','Área','Responsable','Período','Presupuesto €','Estado','Progreso%'];rows=DB.planesEstrategicos.map(x=>[x.id,x.nombre,x.area,x.responsable,x.periodo,x.presupuesto,x.estado,x.progreso]);}
  else { showToast('Selecciona una sección con datos');return; }
  const esc=v=>(typeof v==='string'&&v.includes(','))?`"${v}"`:v;
  const csv=[headers.join(','),...rows.map(r=>r.map(esc).join(','))].join('\n');
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);
  const a=Object.assign(document.createElement('a'),{href:url,download:`GEA_Planificacion_${p.replace('page-','')}_${todayISO()}.csv`});a.click();URL.revokeObjectURL(url);
  showToast('CSV exportado ✓','success');
}
function downloadBackup() {
  const blob=new Blob([JSON.stringify({version:'1.0',timestamp:new Date().toISOString(),modulo:'Planificación',moneda:'EUR',data:DB},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=Object.assign(document.createElement('a'),{href:url,download:`GEA_Planificacion_backup_${todayISO()}.json`});a.click();URL.revokeObjectURL(url);
  showToast('Backup descargado ✓','success');
}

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
function updateSessionDisplay() {
  const d=localStorage.getItem('gea_session_user');const u=d?JSON.parse(d):(DB.usuarios[0]||{});if(!u.name)return;
  const ini=u.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  document.getElementById('session-user-name').textContent=u.name;
  document.getElementById('session-user-role').textContent=u.rol||'Planificación';
  document.getElementById('user-avatar-initials').textContent=ini;
}
function updateNotifDot() {
  const n=DB.objetivos.filter(o=>o.estado==='En riesgo').length+DB.calendario.filter(c=>c.estado==='Programado').length;
  document.getElementById('notif-dot').style.display=n>0?'':'none';
}
let _no=false;
function toggleNotifPanel() {
  if(_no){_no=false;return;}
  const a=[...DB.objetivos.filter(o=>o.estado==='En riesgo').map(o=>`⚠️ Objetivo en riesgo: ${o.nombre.substring(0,35)}`),...DB.calendario.slice(0,2).map(c=>`📅 Próximo: ${c.titulo} — ${c.fecha}`)];
  showToast(a.length?a.slice(0,3).join('\n'):'Sin alertas activas ✓',a.length?'error':'success');
  _no=true;setTimeout(()=>{_no=false;},3000);
}
function logoutUser() { localStorage.removeItem('gea_session_user');sessionStorage.removeItem('SESSION_USER');window.location.replace('../login.html'); }

/* ── MODALES CRUD ──────────────────────────────────────────── */
let editIdx={};

function openNewModal() {
  const p=document.querySelector('.page.active')?.id;
  if(p==='page-planes')        openNewPlan();
  else if(p==='page-presupuestos') openNewPre();
  else if(p==='page-objetivos') openNewObj();
  else if(p==='page-calendario')openNewCal();
  else showToast('Selecciona una sección','');
}

/* PLAN */
function openNewPlan(idx) {
  editIdx.plan=idx!==undefined?idx:null;
  const x=editIdx.plan!==null?DB.planesEstrategicos[editIdx.plan]:null;
  document.getElementById('modal-plan-title').textContent=x?'Editar Plan Estratégico':'Nuevo Plan Estratégico';
  document.getElementById('plan-nombre').value=x?.nombre||'';
  document.getElementById('plan-descripcion').value=x?.descripcion||'';
  document.getElementById('plan-presupuesto').value=x?.presupuesto||'';
  document.getElementById('plan-progreso').value=x?.progreso||0;
  fillSelect('plan-area',DB.areas,x?.area||DB.areas[0]);
  fillSelect('plan-responsable',DB.usuarios.map(u=>u.name),x?.responsable||DB.usuarios[0]?.name);
  fillSelect('plan-periodo',DB.periodos,x?.periodo||DB.periodos[0]);
  fillSelect('plan-estado',['Pendiente','En ejecución','Completado','Cancelado'],x?.estado||'Pendiente');
  fillSelect('plan-prioridad',['Alta','Media','Baja'],x?.prioridad||'Media');
  openModal('modal-plan');
}
function savePlan() {
  const nombre=document.getElementById('plan-nombre').value.trim();if(!nombre){showToast('Nombre obligatorio','error');return;}
  const entry={id:editIdx.plan!==null?DB.planesEstrategicos[editIdx.plan].id:nextId(DB.planesEstrategicos,'PLE',3),nombre,area:document.getElementById('plan-area').value,responsable:document.getElementById('plan-responsable').value,periodo:document.getElementById('plan-periodo').value,presupuesto:parseFloat(document.getElementById('plan-presupuesto').value)||0,estado:document.getElementById('plan-estado').value,prioridad:document.getElementById('plan-prioridad').value,descripcion:document.getElementById('plan-descripcion').value,progreso:parseInt(document.getElementById('plan-progreso').value)||0};
  if(editIdx.plan!==null)DB.planesEstrategicos[editIdx.plan]=entry;else DB.planesEstrategicos.unshift(entry);
  editIdx.plan=null;renderAll();closeModal('modal-plan');showToast('Plan guardado ✓','success');
}
function deletePlan(i){confirmAction(`¿Eliminar el plan "${DB.planesEstrategicos[i].nombre.substring(0,30)}…"?`,()=>{DB.planesEstrategicos.splice(i,1);renderAll();showToast('Plan eliminado');});}

/* PRESUPUESTO */
function openNewPre(idx) {
  editIdx.pre=idx!==undefined?idx:null;
  const x=editIdx.pre!==null?DB.presupuestos[editIdx.pre]:null;
  document.getElementById('modal-pre-title').textContent=x?'Editar Presupuesto':'Nuevo Presupuesto';
  document.getElementById('pre-asignado').value=x?.asignado||'';
  document.getElementById('pre-ejecutado').value=x?.ejecutado||0;
  fillSelect('pre-area',DB.areas,x?.area||DB.areas[0]);
  fillSelect('pre-periodo',DB.periodos,x?.periodo||DB.periodos[0]);
  fillSelect('pre-estado',['En curso','Cerrado','Aprobado'],x?.estado||'En curso');
  openModal('modal-pre');
}
function savePre() {
  const asignado=parseFloat(document.getElementById('pre-asignado').value)||0;
  if(!asignado){showToast('El monto asignado es obligatorio','error');return;}
  const entry={id:editIdx.pre!==null?DB.presupuestos[editIdx.pre].id:nextId(DB.presupuestos,'PRE',3),area:document.getElementById('pre-area').value,periodo:document.getElementById('pre-periodo').value,asignado,ejecutado:parseFloat(document.getElementById('pre-ejecutado').value)||0,estado:document.getElementById('pre-estado').value};
  if(editIdx.pre!==null)DB.presupuestos[editIdx.pre]=entry;else DB.presupuestos.unshift(entry);
  editIdx.pre=null;renderAll();closeModal('modal-pre');showToast('Presupuesto guardado ✓','success');
}
function deletePre(i){confirmAction(`¿Eliminar presupuesto ${DB.presupuestos[i].id}?`,()=>{DB.presupuestos.splice(i,1);renderAll();showToast('Presupuesto eliminado');});}

/* OBJETIVO */
function openNewObj(idx) {
  editIdx.obj=idx!==undefined?idx:null;
  const x=editIdx.obj!==null?DB.objetivos[editIdx.obj]:null;
  document.getElementById('modal-obj-title').textContent=x?'Editar Objetivo':'Nuevo Objetivo';
  document.getElementById('obj-nombre').value=x?.nombre||'';
  document.getElementById('obj-kpi').value=x?.kpi||'';
  document.getElementById('obj-meta').value=x?.meta||'';
  document.getElementById('obj-actual').value=x?.actual||'';
  document.getElementById('obj-plazo').value=x?x.plazo.split('/').reverse().join('-'):todayISO();
  document.getElementById('obj-progreso').value=x?.progreso||0;
  fillSelect('obj-area',DB.areas,x?.area||DB.areas[0]);
  fillSelect('obj-responsable',DB.usuarios.map(u=>u.name),x?.responsable||DB.usuarios[0]?.name);
  fillSelect('obj-estado',['En progreso','En riesgo','Completado','Cancelado'],x?.estado||'En progreso');
  openModal('modal-obj');
}
function saveObj() {
  const nombre=document.getElementById('obj-nombre').value.trim();if(!nombre){showToast('Nombre obligatorio','error');return;}
  const [y,m,d]=document.getElementById('obj-plazo').value.split('-');
  const entry={id:editIdx.obj!==null?DB.objetivos[editIdx.obj].id:nextId(DB.objetivos,'OBJ',3),nombre,area:document.getElementById('obj-area').value,responsable:document.getElementById('obj-responsable').value,plazo:`${d}/${m}/${y}`,kpi:document.getElementById('obj-kpi').value,meta:document.getElementById('obj-meta').value,actual:document.getElementById('obj-actual').value,estado:document.getElementById('obj-estado').value,progreso:parseInt(document.getElementById('obj-progreso').value)||0};
  if(editIdx.obj!==null)DB.objetivos[editIdx.obj]=entry;else DB.objetivos.unshift(entry);
  editIdx.obj=null;renderAll();closeModal('modal-obj');showToast('Objetivo guardado ✓','success');
}
function deleteObj(i){confirmAction(`¿Eliminar objetivo?`,()=>{DB.objetivos.splice(i,1);renderAll();showToast('Objetivo eliminado');});}

/* CALENDARIO */
function openNewCal(idx) {
  editIdx.cal=idx!==undefined?idx:null;
  const x=editIdx.cal!==null?DB.calendario[editIdx.cal]:null;
  document.getElementById('modal-cal-title').textContent=x?'Editar Evento':'Nuevo Evento';
  document.getElementById('cal-titulo').value=x?.titulo||'';
  document.getElementById('cal-responsable').value=x?.responsable||'';
  document.getElementById('cal-fecha').value=x?x.fecha.split('/').reverse().join('-'):todayISO();
  fillSelect('cal-tipo',['Reunión','Auditoría','Formación','Proyecto','Mantenimiento','RRHH','Tecnología'],x?.tipo||'Reunión');
  fillSelect('cal-area',DB.areas,x?.area||DB.areas[0]);
  fillSelect('cal-estado',['Programado','Completado','Cancelado'],x?.estado||'Programado');
  openModal('modal-cal');
}
function saveCal() {
  const titulo=document.getElementById('cal-titulo').value.trim();if(!titulo){showToast('Título obligatorio','error');return;}
  const [y,m,d]=document.getElementById('cal-fecha').value.split('-');
  const entry={id:editIdx.cal!==null?DB.calendario[editIdx.cal].id:nextId(DB.calendario,'CAL',3),titulo,fecha:`${d}/${m}/${y}`,tipo:document.getElementById('cal-tipo').value,area:document.getElementById('cal-area').value,responsable:document.getElementById('cal-responsable').value,estado:document.getElementById('cal-estado').value};
  if(editIdx.cal!==null)DB.calendario[editIdx.cal]=entry;else DB.calendario.unshift(entry);
  editIdx.cal=null;renderAll();closeModal('modal-cal');showToast('Evento guardado ✓','success');
}
function deleteCal(i){confirmAction(`¿Eliminar evento "${DB.calendario[i].titulo}"?`,()=>{DB.calendario.splice(i,1);renderAll();showToast('Evento eliminado');});}

/* ── RENDER ────────────────────────────────────────────────── */
function renderKPIs() {
  const totalPres=DB.planesEstrategicos.reduce((s,p)=>s+p.presupuesto,0);
  const enEjecucion=DB.planesEstrategicos.filter(p=>p.estado==='En ejecución').length;
  const objRiesgo=DB.objetivos.filter(o=>o.estado==='En riesgo').length;
  const totalPresupAct=DB.presupuestos.filter(p=>p.estado==='En curso').reduce((s,p)=>s+p.asignado,0);
  const totalEjecAct=DB.presupuestos.filter(p=>p.estado==='En curso').reduce((s,p)=>s+p.ejecutado,0);
  const pctEjec=totalPresupAct?Math.round(totalEjecAct/totalPresupAct*100):0;

  document.getElementById('kpi-grid').innerHTML=`
    <div class="kpi-card" style="border-left:3px solid var(--green)">
      <div class="kpi-label">Planes estratégicos</div>
      <div class="kpi-value">${enEjecucion} en ejecución</div>
      <div class="kpi-sub">Total: <span class="kpi-accent">${DB.planesEstrategicos.length}</span></div>
    </div>
    <div class="kpi-card kpi-blue">
      <div class="kpi-label">Inversión planificada</div>
      <div class="kpi-value" style="font-size:18px">${fmt(totalPres)}</div>
      <div class="kpi-sub">Todos los planes activos</div>
    </div>
    <div class="kpi-card kpi-amber">
      <div class="kpi-label">Ejecución presupuestal</div>
      <div class="kpi-value">${pctEjec}%</div>
      <div class="kpi-sub">${fmt(totalEjecAct)} de ${fmt(totalPresupAct)}</div>
    </div>
    <div class="kpi-card kpi-red">
      <div class="kpi-label">Objetivos en riesgo</div>
      <div class="kpi-value">${objRiesgo}</div>
      <div class="kpi-sub">Requieren atención inmediata</div>
    </div>`;
}

function renderDashPlanes() {
  document.getElementById('dash-planes').innerHTML=DB.planesEstrategicos.slice(0,4).map(p=>`
    <div style="padding:10px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <div style="font-size:12px;color:var(--text);font-weight:500">${p.nombre.substring(0,40)}</div>
        ${badgeStatus(p.estado)}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <span style="font-size:10px;color:var(--text3)">${p.area} · ${p.periodo}</span>
        <span style="font-size:11px;color:var(--green);font-family:var(--mono)">${fmt(p.presupuesto)}</span>
      </div>
      ${progBarra(p.progreso)}
    </div>`).join('');
}

function renderDashKPIs() {
  document.getElementById('dash-kpis').innerHTML=DB.kpis.map(k=>{
    const pct=k.meta?Math.round(k.valor/k.meta*100):100;
    const ok=k.nombre.includes('tiempo')||k.nombre.includes('Accidente')?k.valor<=k.meta:k.valor>=k.meta;
    return `
      <div class="detail-row">
        <div>
          <div style="font-size:12px;color:var(--text);font-weight:500">${k.nombre}</div>
          <div style="font-size:10px;color:var(--text3);margin-top:2px">${k.area}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:14px;font-weight:700;color:${ok?'var(--green)':'var(--red)'}">${k.valor}${k.unidad}</div>
          <div style="font-size:10px;color:var(--text3)">meta: ${k.meta}${k.unidad} ${kpiTendencia(k.tendencia)}</div>
        </div>
      </div>`;
  }).join('');
}

function renderPlanes() {
  document.getElementById('ple-stat-total').textContent=DB.planesEstrategicos.length;
  document.getElementById('ple-stat-ejec').textContent=DB.planesEstrategicos.filter(p=>p.estado==='En ejecución').length;
  document.getElementById('ple-stat-comp').textContent=DB.planesEstrategicos.filter(p=>p.estado==='Completado').length;
  document.getElementById('ple-stat-pres').textContent=fmt(DB.planesEstrategicos.reduce((s,p)=>s+p.presupuesto,0));

  document.getElementById('tbody-planes').innerHTML=DB.planesEstrategicos.map((p,i)=>`
    <tr>
      <td class="code">${p.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:200px">${p.nombre}</td>
      <td><span class="badge b-gray">${p.area}</span></td>
      <td style="font-size:12px">${p.responsable}</td>
      <td class="code">${p.periodo}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(p.presupuesto)}</td>
      <td style="min-width:110px">${progBarra(p.progreso)}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td>${badgeStatus(p.prioridad)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewPlan(${i})">✏️</div><div class="action-btn" onclick="deletePlan(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderPresupuestos() {
  const totalAsig=DB.presupuestos.reduce((s,p)=>s+p.asignado,0);
  const totalEjec=DB.presupuestos.reduce((s,p)=>s+p.ejecutado,0);
  document.getElementById('pre-stat-total').textContent=fmt(totalAsig);
  document.getElementById('pre-stat-ejec').textContent=fmt(totalEjec);
  document.getElementById('pre-stat-rest').textContent=fmt(totalAsig-totalEjec);
  document.getElementById('pre-stat-pct').textContent=totalAsig?Math.round(totalEjec/totalAsig*100)+'%':'0%';

  document.getElementById('tbody-pre').innerHTML=DB.presupuestos.map((p,i)=>{
    const pct=p.asignado?Math.round(p.ejecutado/p.asignado*100):0;
    return `
    <tr>
      <td class="code">${p.id}</td>
      <td><span class="badge b-gray">${p.area}</span></td>
      <td class="code">${p.periodo}</td>
      <td class="code" style="color:var(--green);font-weight:600">${fmt(p.asignado)}</td>
      <td class="code" style="color:var(--amber)">${fmt(p.ejecutado)}</td>
      <td class="code" style="color:var(--blue)">${fmt(p.asignado-p.ejecutado)}</td>
      <td style="min-width:110px">${progBarra(pct,'var(--amber)')}</td>
      <td>${badgeStatus(p.estado)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewPre(${i})">✏️</div><div class="action-btn" onclick="deletePre(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`;
  }).join('');
}

function renderObjetivos() {
  document.getElementById('obj-stat-total').textContent=DB.objetivos.length;
  document.getElementById('obj-stat-prog').textContent=DB.objetivos.filter(o=>o.estado==='En progreso').length;
  document.getElementById('obj-stat-riesgo').textContent=DB.objetivos.filter(o=>o.estado==='En riesgo').length;
  document.getElementById('obj-stat-comp').textContent=DB.objetivos.filter(o=>o.estado==='Completado').length;

  document.getElementById('tbody-obj').innerHTML=DB.objetivos.map((o,i)=>`
    <tr>
      <td class="code">${o.id}</td>
      <td style="font-size:12px;color:var(--text);max-width:180px">${o.nombre}</td>
      <td><span class="badge b-gray">${o.area}</span></td>
      <td style="font-size:12px">${o.responsable}</td>
      <td style="font-size:11px;color:var(--text2)">${o.kpi}</td>
      <td class="code" style="color:var(--green)">${o.meta}</td>
      <td class="code" style="color:var(--blue)">${o.actual}</td>
      <td class="code">${o.plazo}</td>
      <td style="min-width:100px">${progBarra(o.progreso)}</td>
      <td>${badgeStatus(o.estado)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewObj(${i})">✏️</div><div class="action-btn" onclick="deleteObj(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderCalendario() {
  document.getElementById('cal-stat-total').textContent=DB.calendario.length;
  document.getElementById('cal-stat-prog').textContent=DB.calendario.filter(c=>c.estado==='Programado').length;
  document.getElementById('cal-stat-comp').textContent=DB.calendario.filter(c=>c.estado==='Completado').length;

  document.getElementById('tbody-cal').innerHTML=DB.calendario.map((c,i)=>`
    <tr>
      <td class="code">${c.id}</td>
      <td style="font-size:12px;color:var(--text)">${c.titulo}</td>
      <td><span class="badge b-gray">${c.tipo}</span></td>
      <td class="code">${c.fecha}</td>
      <td><span class="badge b-gray">${c.area}</span></td>
      <td style="font-size:12px">${c.responsable}</td>
      <td>${badgeStatus(c.estado)}</td>
      <td><div class="action-row"><div class="action-btn" onclick="openNewCal(${i})">✏️</div><div class="action-btn" onclick="deleteCal(${i})" style="color:var(--red)">🗑</div></div></td>
    </tr>`).join('');
}

function renderKPIsPage() {
  document.getElementById('kpis-grid').innerHTML=DB.kpis.map(k=>{
    const menor = k.nombre.includes('tiempo')||k.nombre.includes('Accidente');
    const ok = menor ? k.valor<=k.meta : k.valor>=k.meta;
    const pct = k.meta ? Math.min(Math.round((menor?(k.meta/k.valor):(k.valor/k.meta))*100),100) : 100;
    return `
      <div class="kpi-card" style="border-left:3px solid ${ok?'var(--green)':'var(--amber)'}">
        <div style="font-size:10px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">${k.area}</div>
        <div class="kpi-label">${k.nombre}</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin:8px 0">
          <div class="kpi-value" style="color:${ok?'var(--green)':'var(--amber)'}">${k.valor}<span style="font-size:11px;font-weight:400;color:var(--text3);margin-left:3px">${k.unidad}</span></div>
          <div style="font-size:11px;color:var(--text3)">Meta: ${k.meta}${k.unidad} ${kpiTendencia(k.tendencia)}</div>
        </div>
        ${progBarra(pct, ok?'var(--green)':'var(--amber)')}
      </div>`;
  }).join('');
}

function renderConfig() {
  document.getElementById('cfg-periodos-list').innerHTML=DB.periodos.map((p,i)=>`
    <div class="detail-row"><span class="detail-key">${p}</span>
    <div class="action-btn" onclick="removePeriodo(${i})" style="color:var(--red);font-size:12px">✕</div></div>`).join('');
  document.getElementById('cfg-periodos-count').textContent=DB.periodos.length;
}
function addPeriodo(){const v=document.getElementById('cfg-new-periodo').value.trim();if(!v||DB.periodos.includes(v)){showToast('Período inválido o ya existe','error');return;}DB.periodos.push(v);document.getElementById('cfg-new-periodo').value='';renderConfig();showToast('Período agregado ✓','success');}
function removePeriodo(i){DB.periodos.splice(i,1);renderConfig();}

/* ── APP ───────────────────────────────────────────────────── */
function renderAll() {
  renderInicio();renderKPIs();renderDashPlanes();renderDashKPIs();
  renderPlanes();renderPresupuestos();renderObjetivos();renderCalendario();renderKPIsPage();renderConfig();
}

function renderInicio() {
  const d=localStorage.getItem('gea_session_user');if(d){const u=JSON.parse(d);const el=document.getElementById('inicio-user-name');if(el)el.textContent=u.name;}
  const dateEl=document.getElementById('inicio-date');if(dateEl){const now=new Date();dateEl.textContent=now.toLocaleDateString('es-ES',{weekday:'long',year:'numeric',month:'long',day:'numeric'})+' · '+now.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});}
  const e=id=>document.getElementById(id);
  if(e('inicio-stat-planes'))e('inicio-stat-planes').textContent=DB.planesEstrategicos.filter(p=>p.estado==='En ejecución').length;
  if(e('inicio-stat-pres'))  e('inicio-stat-pres').textContent=fmt(DB.planesEstrategicos.reduce((s,p)=>s+p.presupuesto,0));
  if(e('inicio-stat-obj'))   e('inicio-stat-obj').textContent=DB.objetivos.filter(o=>o.estado==='Completado').length+'/'+DB.objetivos.length;
  if(e('inicio-stat-eventos'))e('inicio-stat-eventos').textContent=DB.calendario.filter(c=>c.estado==='Programado').length;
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
