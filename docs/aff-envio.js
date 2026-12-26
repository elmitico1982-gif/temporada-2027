/* AFF · aff-envio.js (v166, F2 de DISEÑO_Escritura_Intervals) · SOLO SIMULACIÓN.
   Muestra qué enviaría la web a Intervals con el ciclo del Planificador, a partir de hoy, y cómo lo vincularía con lo que ya hay
   (datos/calendario.json, v160). NO escribe en Intervals, no pide la clave de la API, no guarda nada y no modifica el ciclo.
   API: AFFENVIO {calcular, informe, version}. Lleva su propia hoja de estilos. Para desactivarlo: quitar en index.html la línea de aff-envio.js. */
(function(){try{
'use strict';
const RANK={clave:'CLAVE',secundaria:'SEC',comodin:'COM'};
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hoyISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const masUno=d=>new Date(Date.parse(d+'T00:00:00Z')+864e5).toISOString().slice(0,10);
const fecha=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^\s*\[[^\]]*\]\s*/,'').replace(/\s+/g,' ').trim();
const lineas=t=>(Array.isArray(t)?t:String(t||'').split(/\r?\n/)).map(x=>String(x).replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean).join('\n');
const dur=s=>{if(!(s>0))return '—';const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h'};
const esFuerza=s=>s.priority==='fuerza';
const real=s=>!!s&&Number(s.hours)>0&&s.priority!=='event'&&s.priority!=='descanso';
function nombre(s){const o=s.corta?s.corta.orig:s,p=o.priority,k=p==='calidad'||p==='calidad2'||p==='test'||p==='fondo'?'clave':p==='fuerza'?'secundaria':(Number(o.hours)>=2?'secundaria':'comodin'); /* v206: el rango de una versión corta es el de la original */
 return '['+RANK[s.rank||k]+'] '+String(s.type||'Sesión')}
function tssWeb(s,w){const t=Number(s.estimatedTss)||0;if(!t)return null;return Math.round(s.priority==='fuerza'||s.priority==='test'?t:t/(Number(w.tssCal)||1))}

/* ---------- lo que la web enviaría ---------- */
function desdeCiclo(c,hoy){
 const items=[],fuera=[];
 (c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{
  if(d.date<hoy)return;
  const conf=!!w.hyConf,L=[d.session,d.secondarySession].filter(Boolean);
  const HD=window.AFFP.horaDia?window.AFFP.horaDia(d.date):null;
  L.forEach(s=>{
   if(s.priority==='event'){fuera.push({fecha:d.date,texto:'Prueba: '+(s.type||'competición')+' (no se envía)'});return}
   if(!real(s))return;
   const fz=esFuerza(s),h=HD?(fz?HD.fuerza:[HD.bici].find(x=>x&&(!s.hyId||x.id===s.hyId))||HD.bici):null;
   const wo=window.AFFP.intervalsText(s),seg=Math.round(Number(s.hours)*3600);
   items.push({clase:'sesion',fecha:d.date,conf,tipo:fz?'fuerza':'bici',hora:h?h.h:null,horaMan:!!(h&&h.man),nombre:nombre(s),seg,tss:tssWeb(s,w),hyId:s.hyId||null,
    envio:{category:'WORKOUT',type:fz?'WeightTraining':'Ride',name:nombre(s),start_date_local:d.date+'T'+(h?h.h:'10:00')+':00',moving_time:seg,description:wo.text,external_id:s.hyId||null}});
  });
  if(!L.some(real)&&!d.eventInfo&&d.session&&(d.session.priority==='descanso'||d.session.priority==='recuperacion')){
   const s=d.session,nom=String(s.type||'Descanso');
   items.push({clase:'nota',fecha:d.date,conf,tipo:'nota',hora:null,nombre:nom,hyId:'aff-nota-'+d.date,
    envio:{category:'NOTE',name:nom,start_date_local:d.date+'T00:00:00',end_date_local:masUno(d.date)+'T00:00:00',description:String(s.objective||''),external_id:'aff-nota-'+d.date}});
  }
 }));
 return{items,fuera}}

/* ---------- vínculo con lo que ya está en Intervals ---------- */
function vincular(items,cal,desde,hasta){
 const en=x=>x&&x.fecha>=desde&&x.fecha<=hasta;
 const ev=(cal.eventos||[]).filter(x=>en(x)&&!x.nota).map(x=>Object.assign({clase:'sesion'},x));
 /* notas de fuerza (en_eventos) se comparan como sesión de fuerza */
 (cal.eventos||[]).filter(x=>en(x)&&x.nota).forEach(x=>ev.push(Object.assign({clase:'sesion'},x)));
 const notas=(cal.notas||[]).filter(x=>en(x)&&!x.en_eventos).map(x=>Object.assign({clase:'nota',tipo:'nota'},x));
 const libres=new Set(ev.concat(notas));
 const tomar=(it,x,como)=>{it.ev=x;it.como=como;libres.delete(x)};
 const busca=(it,f)=>Array.from(libres).filter(x=>x.clase===it.clase&&f(x));
 items.forEach(it=>{if(!it.hyId)return;const x=busca(it,x=>x.external_id===it.hyId)[0];if(x)tomar(it,x,'id')});
 items.forEach(it=>{if(it.ev)return;const L=busca(it,x=>x.fecha===it.fecha&&x.tipo===it.tipo&&norm(x.nombre)===norm(it.nombre));
  if(!L.length)return;L.sort((a,b)=>Math.abs((a.segundos||0)-(it.seg||0))-Math.abs((b.segundos||0)-(it.seg||0)));tomar(it,L[0],'nombre')});
 items.forEach(it=>{if(it.ev)return;const L=busca(it,x=>x.fecha===it.fecha&&x.tipo===it.tipo&&(it.clase!=='nota'||/descanso|recuperaci/i.test(x.nombre||'')));
  if(!L.length)return;L.sort((a,b)=>Math.abs((a.segundos||0)-(it.seg||0))-Math.abs((b.segundos||0)-(it.seg||0)));tomar(it,L[0],'dudoso')});
 return Array.from(libres).filter(x=>x.clase==='sesion'||/descanso|recuperaci/i.test(x.nombre||'')).sort((a,b)=>a.fecha.localeCompare(b.fecha))}

/* ---------- estado de cada elemento ---------- */
function estado(it,cal,pasos,hoy){
 const x=it.ev,dif=[];
 if(x){
  if(x.fecha!==it.fecha)dif.push('fecha '+x.fecha+' → '+it.fecha);
  if(it.clase==='sesion'){
   if(x.segundos!=null&&Math.abs(x.segundos-it.seg)>60)dif.push('duración '+dur(x.segundos)+' → '+dur(it.seg));
   if(it.hora&&x.hora!==it.hora)dif.push('hora '+(x.hora||'sin hora')+' → '+it.hora);
   const p=x.id!=null?pasos.get(String(x.id)):null;
   if(p&&lineas(p)!==lineas(it.envio.description)){dif.push('contenido distinto');
    const A=lineas(p).split('\n'),B=lineas(it.envio.description).split('\n');
    it.cambios=A.filter(l=>!B.includes(l)).slice(0,3).map(l=>'en Intervals: '+l).concat(B.filter(l=>!A.includes(l)).slice(0,3).map(l=>'en la web: '+l))}
   it.sinContenido=!p;
  }else if(lineas(x.texto)!==lineas(it.envio.description).slice(0,400))dif.push('texto distinto');
  if(String(x.nombre||'').trim()!==it.nombre.slice(0,60).trim())dif.push('nombre «'+x.nombre+'» → «'+it.nombre+'»');
  if(x.tss!=null&&it.tss!=null)it.tssInt=x.tss;
 }
 it.dif=dif;
 const hecha=it.fecha===hoy&&it.clase==='sesion'&&(cal.actividades||[]).some(a=>a.fecha===hoy&&a.tipo===it.tipo);
 if(it.conf)it.estado='bloqueada',it.motivo='semana confirmada';
 else if(x&&x.emparejada)it.estado='bloqueada',it.motivo='ya emparejada con una actividad';
 else if(hecha)it.estado='bloqueada',it.motivo='hoy ya hay una actividad';
 else if(!x)it.estado='nueva';
 else if(it.como==='dudoso')it.estado='dudosa';
 else it.estado=dif.length?'cambia':'igual'}

function calcular(c,cal,hoy){
 hoy=hoy||hoyISO();
 const{items,fuera}=desdeCiclo(c,hoy);
 const desde=hoy>c.start?hoy:c.start,hasta=c.end||(c.weeks[c.weeks.length-1].days.slice(-1)[0].date);
 const solo=vincular(items,cal,c.start,hasta).filter(x=>x.fecha>=desde);
 const pasos=new Map((cal.planificadas||[]).filter(p=>p.id!=null).map(p=>[String(p.id),p.pasos||[]]));
 items.forEach(it=>estado(it,cal,pasos,hoy));
 const n={nueva:0,igual:0,cambia:0,dudosa:0,bloqueada:0};items.forEach(it=>n[it.estado]++);
 const avisos=[];
 if(!Array.isArray(cal.notas)||(cal.eventos||[]).some(e=>e.id===undefined))avisos.push('El calendario descargado no trae los identificadores de la v160.');
 const sinId=items.filter(i=>i.clase==='sesion'&&!i.hyId).length;
 if(sinId)avisos.push(sinId+' sesiones sin identificador propio: abre la vista del ciclo antes de simular.');
 const sinTexto=items.filter(i=>i.clase==='sesion'&&!i.envio.description).length;
 if(sinTexto)avisos.push(sinTexto+' sesiones sin pasos (se enviarían sin contenido).');
 const sinHora=items.filter(i=>i.clase==='sesion'&&!i.hora).length;
 if(sinHora)avisos.push(sinHora+' sesiones sin hora en el Planificador (saldrían a las 10:00).');
 return{hoy,desde,hasta,actualizado:cal.actualizado||null,items,solo,fuera,n,avisos}}

const ROT={nueva:'Se crearía',igual:'Sin cambios',cambia:'Se actualizaría',dudosa:'Por confirmar',bloqueada:'No se toca'};

function informe(r){
 const L=['SIMULACIÓN DE ENVÍO A INTERVALS (no se ha escrito nada)',
  'Del '+r.desde+' al '+r.hasta+' · calendario de Intervals actualizado el '+(r.actualizado||'?'),
  Object.keys(ROT).map(k=>ROT[k]+': '+r.n[k]).join(' · '),''];
 r.avisos.forEach(a=>L.push('AVISO: '+a));
 r.items.forEach(i=>L.push(i.fecha+(i.hora?' '+i.hora:'')+' · '+ROT[i.estado]+' · '+i.nombre+(i.clase==='sesion'?' · '+dur(i.seg)+(i.tss!=null?' · TSS web '+i.tss:'')+(i.tssInt!=null?' / Intervals '+i.tssInt:''):' · nota')+(i.motivo?' · '+i.motivo:'')+(i.como==='dudoso'?' · candidato «'+i.ev.nombre+'»':'')+(i.dif.length?' · '+i.dif.join('; '):'')+(i.cambios&&i.cambios.length?'\n    '+i.cambios.join('\n    '):'')));
 if(r.solo.length){L.push('','SOLO EN INTERVALS (la web no lo tocaría):');r.solo.forEach(x=>L.push(x.fecha+' · '+x.nombre+(x.emparejada?' · emparejada':'')))}
 r.fuera.forEach(f=>L.push(f.fecha+' · '+f.texto));
 return L.join('\n')}

/* ---------- interfaz ---------- */
function fila(i){
 const meta=i.clase==='sesion'?[i.hora,dur(i.seg),i.tss!=null?'TSS '+i.tss+(i.tssInt!=null?' (Intervals '+i.tssInt+')':''):null].filter(Boolean).join(' · '):'Nota de día completo';
 return '<details class="env-r"><summary><span class="env-d">'+esc(fecha(i.fecha))+'</span><span class="env-n">'+esc(i.nombre)+'<small>'+esc(meta)+'</small></span><span class="env-t env-'+i.estado+'">'+ROT[i.estado]+'</span></summary>'
  +(i.motivo?'<p class="hp-note">No se toca: '+esc(i.motivo)+'.</p>':'')
  +(i.como==='dudoso'?'<p class="hp-note">Ese día Intervals tiene «'+esc(i.ev.nombre)+'» con otro nombre. Habrá que confirmar si es la misma.</p>':'')
  +(i.dif.length?'<p class="hp-note">Diferencias: '+esc(i.dif.join(' · '))+'</p>':'')
  +(i.ev&&i.clase==='sesion'&&i.sinContenido?'<p class="hp-note">Contenido no comparado.</p>':'')
  +(i.cambios||[]).map(x=>'<p class="hp-note">'+esc(x)+'</p>').join('')
  +'<pre>'+esc(i.envio.description||'(sin texto)')+'</pre></details>'}
function pinta(r){
 return '<p class="hp-note">Del '+esc(fecha(r.desde))+' al '+esc(fecha(r.hasta))+'. Calendario de Intervals del '+esc(r.actualizado||'?')+' (se actualiza cada hora).</p>'
  +'<div class="env-k">'+Object.keys(ROT).map(k=>'<div><b>'+r.n[k]+'</b><small>'+ROT[k]+'</small></div>').join('')+'</div>'
  +r.avisos.map(a=>'<p class="env-av">'+esc(a)+'</p>').join('')
  +r.items.map(fila).join('')
  +(r.solo.length?'<h4>Solo en Intervals (no se tocaría)</h4>'+r.solo.map(x=>'<p class="hp-note">'+esc(fecha(x.fecha))+' · '+esc(x.nombre)+(x.emparejada?' · hecha':'')+'</p>').join(''):'')
  +r.fuera.map(f=>'<p class="hp-note">'+esc(fecha(f.fecha))+' · '+esc(f.texto)+'</p>').join('')
  +'<button type="button" class="hp-btn sm" data-env="copiar">Copiar informe</button>'}

let ultimo=null;
const CSS=".env-card{margin-top:12px}.env-card h4{margin:14px 0 4px}.env-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px;margin:10px 0}.env-k div{border:1px solid var(--line);border-radius:12px;padding:8px;text-align:center}.env-k b{display:block;font-size:1.25rem}.env-k small{color:var(--muted,#667)}.env-r{border-top:1px solid var(--line);padding:8px 0}.env-r summary{display:flex;gap:8px;align-items:center;cursor:pointer;list-style:none;min-height:44px}.env-r summary::-webkit-details-marker{display:none}.env-d{flex:0 0 64px;font-size:.78rem}.env-n{flex:1;min-width:0;font-size:.86rem;font-weight:600}.env-n small{display:block;font-weight:400;color:var(--muted,#667)}.env-t{flex:0 0 auto;font-size:.72rem;font-weight:700;border-radius:99px;padding:3px 8px;background:#eef;color:#334}.env-nueva{background:#e3f5ec;color:#0a6b47}.env-cambia{background:#fdf0d5;color:#8a5a00}.env-dudosa{background:#fde4e1;color:#a32d22}.env-r pre{white-space:pre-wrap;word-break:break-word;font-size:.75rem;background:var(--soft);border-radius:10px;padding:8px;margin:6px 0 0}.env-av{border:1px solid #e0a800;border-radius:10px;padding:8px;font-size:.82rem}.env-txt{width:100%;height:160px;margin-top:8px}";
function estilos(){if(document.getElementById('envCss'))return;const s=document.createElement('style');s.id='envCss';s.textContent=CSS;document.head.appendChild(s)}
function ciclo(){const s=window.AFFP&&AFFP.getState?AFFP.getState():null,c=s&&s.generated;return c&&Array.isArray(c.weeks)&&c.weeks.length&&c.start===s.start?c:null}
async function simular(box){
 const out=box.querySelector('.env-out');ultimo=null;
 const c=ciclo();if(!c){out.innerHTML='<p class="env-av">No hay un ciclo generado en este dispositivo.</p>';return}
 out.innerHTML='<p class="hp-note">Leyendo el calendario…</p>';
 let cal;
 try{const q=await fetch('datos/calendario.json',{cache:'no-store'});if(!q.ok)throw new Error(q.status);cal=await q.json();if(!cal||!Array.isArray(cal.eventos))throw new Error('formato')}
 catch(e){out.innerHTML='<p class="env-av">No se ha podido leer datos/calendario.json. Sin él no se puede vincular ('+esc(e.message)+').</p>';return}
 try{ultimo=calcular(c,cal);out.innerHTML=pinta(ultimo)}
 catch(e){console.error('AFFENVIO',e);out.innerHTML='<p class="env-av">Error al simular: '+esc(e.message)+'</p>'}}
function copiar(b){const t=informe(ultimo),ok=()=>{b.textContent='Copiado'},mal=()=>{const a=document.createElement('textarea');a.value=t;a.className='env-txt';b.after(a);a.select();b.textContent='Selecciona y copia'};
 try{navigator.clipboard.writeText(t).then(ok,mal)}catch(e){mal()}}
function montar(){
 const out=document.getElementById('cpOutput');if(!out||document.getElementById('envCard')||!ciclo())return;
 const b=document.createElement('div');b.id='envCard';b.className='card env-card';
 b.innerHTML='<h2>Enviar a Intervals · simulación</h2><p class="hp-note">Muestra qué se enviaría desde hoy. No escribe nada en Intervals.</p><button type="button" class="hp-btn pri" data-env="simular">Simular envío</button><div class="env-out"></div>';
 b.addEventListener('click',e=>{const t=e.target.closest('[data-env]');if(!t)return;if(t.dataset.env==='simular')simular(b);else if(ultimo)copiar(t)});
 out.after(b)}
function caducar(){const o=document.querySelector('#envCard .env-out');if(o&&ultimo){ultimo=null;o.innerHTML='<p class="hp-note">El plan ha cambiado. Vuelve a simular.</p>'}}
function arrancar(){
 estilos();
 const root=document.getElementById('plannerRoot');if(!root)return;
 new MutationObserver(m=>{montar();if(m.some(x=>x.target&&x.target.id==='cpOutput'))caducar()}).observe(root,{childList:true,subtree:true});
 montar()}
['aff-horas','aff-turnos'].forEach(t=>document.addEventListener(t,caducar));
window.AFFENVIO={calcular,informe,version:'v166'};
arrancar();
}catch(e){try{console.error('AFFENVIO (aff-envio.js)',e)}catch(x){}}})();
