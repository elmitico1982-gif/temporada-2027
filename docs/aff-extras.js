/* v64 · Settings → Exportar / importar en Markdown (.md)
   Cuatro bloques independientes: ciclo, datos (rendimiento+bienestar+temporada+FTP), calendario y fuerza.
   Cada archivo lleva cabecera (aff_export, tipo), un resumen legible y un bloque ```json que es la fuente de verdad al importar.
   Importar siempre pide confirmación y sustituye solo el contenido de ese apartado. */
(function(){
'use strict';
const VER=1,host=document.getElementById('xio');if(!host)return;
const clone=o=>JSON.parse(JSON.stringify(o));
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const es=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cell=v=>String(v==null||v===''?'—':v).replace(/\|/g,'/').replace(/\r?\n/g,' ');
const todayISO=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())};
const rng=a=>{const d=a.filter(x=>typeof x==='string'&&ISO.test(x)).sort();return d.length?d[0]+' → '+d[d.length-1]:'—'};
const h1=v=>{const n=Number(v);return Number.isFinite(n)?String(Math.round(n*10)/10):'—'};
const hms=s=>{s=Number(s);if(!(s>0))return '—';const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h'};
const tbl=(head,rows)=>'| '+head.join(' | ')+' |\n|'+head.map(()=>'---').join('|')+'|\n'+rows.map(r=>'| '+r.map(cell).join(' | ')+' |').join('\n');
const pl=(n,s,p)=>n+' '+(n===1?s:p);
const refresh=()=>{try{applyUP()}catch(e){}try{saveUP()}catch(e){}try{refreshAll()}catch(e){}try{updBars()}catch(e){}};

/* ---------- Ciclo actual ---------- */
/* Contexto del que dependen Evaluar ciclo y la replanificación: pruebas, objetivos y configuración de temporada. */
const CTXA=['manualEventKeys','hiddenEventKeys','deletedCompetitionIds'],CTXO=['competitions','eventCompetition','eventDetails','seasonConfig'],CTX=['ev'].concat(CTXA,CTXO);
const ciclo={
 title:'Ciclo actual',file:'AFF_ciclo',
 desc:'Ciclo generado con replanificaciones y evaluaciones, más las pruebas y objetivos de los que dependen.',
 collect(){
  const P=window.AFFP;if(!P||!P.getState)throw new Error('El planificador no está disponible.');
  const st=clone(P.getState()),c=st.generated,L=['## Resumen',''];
  L.push('- Configuración: inicio '+(st.start||'—')+' · foco '+(st.focus||'—')+' · fase '+(st.phase||'auto'));
  L.push('- Ciclo generado: '+(c?'sí ('+c.start+' → '+c.end+')':'no, solo configuración'));
  L.push('- Replanificaciones: '+(st.replanHistory||[]).length+' · Evaluaciones guardadas: '+(st.evaluationHistory||[]).length+' · Plan original conservado: '+(st.originalCycle?'sí':'no'));
  if(st.previousCycle&&st.previousCycle.start)L.push('- Ciclo anterior guardado: '+st.previousCycle.start+' → '+st.previousCycle.end);
  if(c&&Array.isArray(c.weeks)){
   const rows=[];
   c.weeks.forEach(w=>(w.days||[]).forEach(d=>{
    const s=d.session,s2=d.secondarySession;
    rows.push([d.date,d.code||'—',s?s.type:'—',s?h1(s.hours):'—',s?s.zone:'—']);
    if(s2&&Number(s2.hours)>0)rows.push([d.date,'',(s2.type||'')+' (2.ª sesión)',h1(s2.hours),s2.zone||'—'])}));
   L.push('','## Sesiones','',tbl(['Fecha','Turno','Sesión','Horas','Zona'],rows))}
  const ctx={};CTX.forEach(k=>{if(UP[k]!==undefined&&UP[k]!==null)ctx[k]=clone(UP[k])});
  const cf=ctx.seasonConfig||{},nc=Object.keys(ctx.competitions||{}).length;
  L.push('- Contexto de planificación incluido: '+pl((ctx.ev||[]).length,'prueba','pruebas')+', '+pl(nc,'competición','competiciones')+(cf.mainGoalId?', objetivo principal '+cf.mainGoalId:'')+(cf.start?', temporada '+cf.start+' → '+(cf.end||'—'):''));
  return{data:{estado:st,contexto:ctx},resumen:L.join('\n'),brief:(c?c.start+' → '+c.end:'solo configuración')+' + pruebas y objetivos'}},
 check(d){
  const s=d.estado,P=window.AFFP;
  if(!isObj(s)||!ISO.test(String(s.start||'')))return{err:'El archivo no contiene un ciclo válido (falta la fecha de inicio).'};
  if(s.generated!=null&&(!isObj(s.generated)||!Array.isArray(s.generated.weeks)))return{err:'El ciclo generado del archivo está incompleto.'};
  if(!P||!P.replaceState)return{err:'El planificador no está disponible.'};
  const x=d.contexto;
  if(x!=null){
   if(!isObj(x)||(x.ev!=null&&(!Array.isArray(x.ev)||x.ev.some(e=>!Array.isArray(e)||!ISO.test(String(e[1]))))))return{err:'Las pruebas del archivo no tienen el formato esperado.'};
   if(CTXA.some(k=>x[k]!=null&&!Array.isArray(x[k]))||CTXO.some(k=>x[k]!=null&&!isObj(x[k])))return{err:'Los objetivos o la configuración de temporada del archivo no tienen el formato esperado.'}}
  const cur=P.getState().generated,g=s.generated,eng=g&&P.ENGINE&&g.engineVersion!==P.ENGINE;
  return{preview:'Ciclo '+(g?g.start+' → '+g.end:'(solo configuración, inicio '+s.start+')')+'. Sustituirá '+(cur?'el ciclo actual ('+cur.start+' → '+cur.end+')':'la configuración actual')+'.'+(x?' Incluye pruebas y objetivos ('+pl((x.ev||[]).length,'prueba','pruebas')+'): sustituirán los actuales.':' Este archivo no incluye pruebas ni objetivos (exportado con v63): se conservan los actuales.')+(eng?' Fue generado con otra versión del motor: se conservará como ciclo anterior y tendrás que volver a generarlo.':''),
   apply(){
    if(x){CTX.forEach(k=>{if(x[k]!=null)UP[k]=x[k]});if(x.ev!=null)EV=UP.ev;try{initCompetitionModel()}catch(e){}try{saveUP()}catch(e){}}
    const r=P.replaceState(s);try{refreshAll()}catch(e){}return'Ciclo importado'+(r&&r.engineChanged?' como ciclo anterior (otra versión del motor): vuelve a generarlo en Planificador.':'. Ya está activo en Planificador.')}}}};

/* ---------- Datos: rendimiento + bienestar + temporada (+ registro FTP) ---------- */
const datos={
 title:'Rendimiento, bienestar y temporada',file:'AFF_datos',
 desc:'Un solo archivo: actividades y CTL/ATL, bienestar, potencias y registro de FTP.',
 collect(){
  const tem=UP.tem||null,bie=UP.bie||null,ren=UP.ren||null,ftp=Array.isArray(FREG)?FREG:[];
  const L=['## Resumen',''];
  if(tem&&tem.act){const rd=tem.act.rd||[],ot=tem.act.ot||[],ct=tem.ctl||[];
   L.push('- Temporada: '+pl(rd.length,'salida de bici','salidas de bici')+', '+pl(ot.length,'otra actividad','otras actividades')+', '+pl(ct.length,'día de CTL/ATL','días de CTL/ATL')+' ('+rng(rd.map(r=>r[0]).concat(ot.map(r=>r[0]),ct.map(x=>x.d)))+')')}
  else L.push('- Temporada: sin datos cargados (se usan los incluidos en la web)');
  L.push(bie&&bie.length?'- Bienestar: '+pl(bie.length,'día','días')+' ('+rng(bie.map(x=>x.d))+')':'- Bienestar: sin datos cargados (se usan los incluidos en la web)');
  L.push(ren?'- Rendimiento: potencias cargadas'+(ren.ef?' · eFTP '+ren.ef.valor+' W ('+ren.ef.fecha+')':''):'- Rendimiento: sin datos cargados (se usan los incluidos en la web)');
  L.push('- Registro de FTP: '+pl(ftp.length,'entrada','entradas'));
  if(ren&&ren.t){const D=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']];
   L.push('','## Potencias (W)','',tbl(['Duración','Temporada','U45','Histórico'],D.map(([s,n])=>[n,(ren.t||{})[s],(ren.u||{})[s],(ren.h||{})[s]])))}
  if(ftp.length)L.push('','## Registro de FTP','',tbl(['Fecha','FTP (W)','Peso (kg)','Nota'],ftp.slice().sort((a,b)=>String(a.d)<String(b.d)?-1:1).map(x=>[x.d,x.ftp,x.kg,x.t])));
  const upd={};['tem','bie','ren'].forEach(k=>{if(UP.upd&&UP.upd[k])upd[k]=UP.upd[k]});
  return{data:{tem:clone(tem),bie:clone(bie),ren:clone(ren),ftp:clone(ftp),upd},resumen:L.join('\n'),brief:'temporada, bienestar, rendimiento y FTP'}},
 check(d){
  const out=[],has=k=>d[k]!=null;
  if(!['tem','bie','ren','ftp'].some(has))return{err:'El archivo no contiene datos de temporada, bienestar, rendimiento ni FTP.'};
  if(has('tem')){const t=d.tem;
   if(!isObj(t)||!isObj(t.act)||!Array.isArray(t.act.rd)||!Array.isArray(t.act.ot)||(t.ctl!=null&&!Array.isArray(t.ctl)))return{err:'Los datos de temporada del archivo no tienen el formato esperado.'};
   if(t.act.rd.some(r=>!Array.isArray(r)||!ISO.test(String(r[0])))||t.act.ot.some(r=>!Array.isArray(r)||!ISO.test(String(r[0]))))return{err:'Hay actividades de temporada sin fecha válida.'};
   if((t.ctl||[]).some(x=>!isObj(x)||!ISO.test(String(x.d))))return{err:'Hay días de CTL/ATL sin fecha válida.'};
   out.push('temporada ('+pl(t.act.rd.length,'salida','salidas')+', '+pl(t.act.ot.length,'otra','otras')+', '+pl((t.ctl||[]).length,'día CTL/ATL','días CTL/ATL')+')')}
  if(has('bie')){if(!Array.isArray(d.bie)||d.bie.some(x=>!isObj(x)||!ISO.test(String(x.d))))return{err:'Los datos de bienestar del archivo no tienen el formato esperado.'};out.push('bienestar ('+pl(d.bie.length,'día','días')+')')}
  if(has('ren')){if(!isObj(d.ren)||!isObj(d.ren.t)||!isObj(d.ren.u)||!isObj(d.ren.h))return{err:'Los datos de rendimiento del archivo no tienen el formato esperado.'};out.push('rendimiento')}
  if(has('ftp')){if(!Array.isArray(d.ftp)||d.ftp.some(x=>!isObj(x)||!ISO.test(String(x.d))||!(Number(x.ftp)>0)))return{err:'El registro de FTP del archivo no tiene el formato esperado.'};out.push('registro de FTP ('+d.ftp.length+')')}
  return{preview:'Contiene: '+out.join(', ')+'. Sustituirá esos apartados; lo que el archivo no incluya se conserva.',
   apply(){
    if(has('tem'))UP.tem={act:{rd:d.tem.act.rd,ot:d.tem.act.ot,du:d.tem.act.du||''},ctl:d.tem.ctl||[]};
    if(has('bie'))UP.bie=d.bie;
    if(has('ren'))UP.ren=d.ren;
    if(isObj(d.upd))['tem','bie','ren'].forEach(k=>{if(has(k)&&typeof d.upd[k]==='string')UP.upd[k]=d.upd[k]});
    if(has('ftp')){FREG=d.ftp;try{localStorage.setItem('ftpreg',JSON.stringify(FREG))}catch(e){}}
    refresh();return'Importado: '+out.join(', ')+'.'}}}};

/* ---------- Calendario ---------- */
const calendario={
 title:'Calendario',file:'AFF_calendario',
 desc:'Actividades realizadas y sesiones planificadas del calendario.',
 collect(){
  const cal=UP.cal||{act:[],plan:[]},act=cal.act||[],plan=cal.plan||[],hoy=todayISO(),L=['## Resumen',''];
  L.push('- Actividades: '+act.length+' ('+rng(act.map(a=>a.d))+')');
  L.push('- Sesiones planificadas: '+plan.length+' ('+rng(plan.map(a=>a.d))+')');
  const nx=plan.filter(a=>a.d>=hoy).sort((a,b)=>a.d<b.d?-1:1).slice(0,14);
  if(nx.length)L.push('','## Próximas sesiones planificadas','',tbl(['Fecha','Sesión','Duración','TSS'],nx.map(a=>[a.d,a.n,hms(a.s),a.tss!=null?Math.round(a.tss):null])));
  return{data:{cal:{act:clone(act),plan:clone(plan)},upd:(UP.upd&&UP.upd.cal)||null},resumen:L.join('\n'),brief:pl(act.length,'actividad','actividades')+' y '+pl(plan.length,'planificada','planificadas')}},
 check(d){
  const c=d.cal;
  if(!isObj(c)||!Array.isArray(c.act)||!Array.isArray(c.plan))return{err:'El archivo no contiene un calendario válido.'};
  if(c.act.concat(c.plan).some(a=>!isObj(a)||!ISO.test(String(a.d))))return{err:'Hay entradas del calendario sin fecha válida.'};
  const cur=UP.cal||{act:[],plan:[]};
  return{preview:pl(c.act.length,'actividad','actividades')+' y '+pl(c.plan.length,'sesión planificada','sesiones planificadas')+'. Sustituirán el calendario actual ('+(cur.act||[]).length+' y '+(cur.plan||[]).length+').',
   apply(){UP.cal={act:c.act,plan:c.plan};if(typeof d.upd==='string')UP.upd.cal=d.upd;refresh();return'Calendario importado: '+pl(c.act.length,'actividad','actividades')+' y '+pl(c.plan.length,'planificada','planificadas')+'.'}}}};

/* ---------- Registro de fuerza ---------- */
const KEY=/^w(\d+)([AB])$/;
const fkeys=o=>Object.keys(o||{}).filter(k=>KEY.test(k)).sort((a,b)=>{const x=a.match(KEY),y=b.match(KEY);return(+x[1]-+y[1])||x[2].localeCompare(y[2])});
const withLoads=s=>(s.ex||[]).some(e=>e&&e.k!==''&&e.k!=null&&e.k!==0);
const fuerza={
 title:'Registro de fuerza',file:'AFF_fuerza',
 desc:'Sesiones A/B con ejercicio, series, repeticiones, kg y RIR.',
 collect(){
  const ks=fkeys(LG),reg={},L=['## Resumen',''];
  ks.forEach(k=>{reg[k]=clone(LG[k])});
  L.push('- Sesiones registradas: '+ks.length+' ('+rng(ks.map(k=>LG[k].d))+') · con cargas anotadas: '+ks.filter(k=>withLoads(LG[k])).length);
  ks.forEach(k=>{const s=LG[k];L.push('','### '+k+' · '+(s.d||'sin fecha'));
   if((s.ex||[]).length)L.push(tbl(['Ejercicio','Series','Reps','Kg','RIR'],s.ex.map(e=>[e.n,e.s,e.r,e.k,e.i])));
   if(s.note)L.push('','Nota: '+String(s.note).replace(/\r?\n/g,' '))});
  return{data:{registro:reg},resumen:L.join('\n'),brief:pl(ks.length,'sesión','sesiones')}},
 check(d){
  const r=d.registro;
  if(!isObj(r))return{err:'El archivo no contiene un registro de fuerza.'};
  const ks=fkeys(r);if(!ks.length)return{err:'El registro del archivo no tiene sesiones válidas.'};
  if(ks.some(k=>!isObj(r[k])||!Array.isArray(r[k].ex)||r[k].ex.some(e=>!isObj(e))))return{err:'Alguna sesión del registro tiene un formato incorrecto.'};
  const cur=fkeys(LG).length;
  return{preview:pl(ks.length,'sesión','sesiones')+' ('+rng(ks.map(k=>r[k].d))+'). Sustituirán el registro actual ('+pl(cur,'sesión','sesiones')+').',
   apply(){const clean={};ks.forEach(k=>{clean[k]=r[k]});LG=Object.assign({},BASE,clean);if(typeof save==='function')save();if(typeof fz==='function')fz();return'Registro de fuerza importado: '+pl(ks.length,'sesión','sesiones')+'.'}}}};

/* ---------- v207 · Chequeo al levantarse ---------- */
const CKEY='aff-chequeo-v1';
const ckGet=()=>{try{const o=JSON.parse(localStorage.getItem(CKEY));if(o&&o.d)return o}catch(e){}return{v:1,d:{}}};
const chequeo={
 title:'Chequeo al levantarse',file:'AFF_chequeo',
 desc:'Piernas, molestias y síntomas de cada día contestado. Un día sin contestar no aparece: es «sin dato».',
 collect(){
  const o=ckGet(),ks=Object.keys(o.d).filter(k=>ISO.test(k)).sort(),L=['## Resumen','','- Días contestados: '+ks.length+(ks.length?' ('+rng(ks)+')':'')];
  if(ks.length)L.push('',tbl(['Fecha','Piernas','Molestias','Síntomas'],ks.map(k=>{const r=o.d[k];return[k,{f:'frescas',n:'normales',p:'pesadas'}[r.p]||'sin dato',
   r.mo==='no'?'no':r.mo==='si'?(r.z||[]).map(z=>z.z+(z.l?' '+(z.l==='I'?'izq.':'dcha.'):'')+(z.g?' ('+(z.g===2?'me limita':'leve')+')':'')).join(', ')||'sí, sin zona':'sin dato',['ninguno','leves','importantes'][r.s]||'sin dato']})));
  return{data:{chequeo:o.d},resumen:L.join('\n'),brief:pl(ks.length,'día','días')}},
 check(d){
  const c=d.chequeo;
  if(!isObj(c)||Object.keys(c).some(k=>!ISO.test(k)||!isObj(c[k])))return{err:'El archivo no contiene un chequeo válido.'};
  const n=Object.keys(c).length;
  return{preview:pl(n,'día','días')+'. Sustituirán el chequeo actual ('+pl(Object.keys(ckGet().d).length,'día','días')+').',
   apply(){localStorage.setItem(CKEY,JSON.stringify({v:1,d:c}));if(window.AFFINI)AFFINI.render();return'Chequeo importado: '+pl(n,'día','días')+'.'}}}};

const B={ciclo,datos,calendario,fuerza,chequeo},ORDER=['ciclo','datos','calendario','fuerza','chequeo'];

/* ---------- Formato md ---------- */
function buildMd(tipo,c){
 const json=Object.keys(c.data).filter(k=>c.data[k]!==undefined).map(k=>'  '+JSON.stringify(k)+': '+JSON.stringify(c.data[k])).join(',\n').replace(/`/g,'\u0060');
 return'---\naff_export: '+VER+'\ntipo: '+tipo+'\napp: Temporada 2027\nexportado: '+stamp()+'\n---\n\n# '+B[tipo].title+'\n\n'+c.resumen+'\n\n## Datos para importar\n\nEl bloque siguiente es lo que lee la web al importar. No lo modifiques a mano.\n\n```json\n{\n'+json+'\n}\n```\n'}
function parseMd(txt){
 txt=String(txt||'').replace(/^﻿/,'');
 const fm=txt.match(/^---\r?\n([\s\S]*?)\r?\n---/);
 if(!fm)return{err:'Este archivo no está exportado desde esta web (falta la cabecera).'};
 const h={};fm[1].split(/\r?\n/).forEach(l=>{const m=l.match(/^([a-z_]+):\s*(.*)$/);if(m)h[m[1]]=m[2].trim()});
 if(!h.aff_export||!h.tipo)return{err:'Este archivo no está exportado desde esta web (cabecera incompleta).'};
 if(+h.aff_export>VER)return{err:'El archivo se exportó con una versión más reciente de la web.'};
 const jb=txt.match(/```json\r?\n([\s\S]*?)\r?\n```/);
 if(!jb)return{err:'El archivo no contiene el bloque de datos.'};
 let data;try{data=JSON.parse(jb[1])}catch(e){return{err:'El bloque de datos está dañado o se editó incorrectamente.'}}
 if(!isObj(data))return{err:'El bloque de datos no tiene el formato esperado.'};
 return{h,data}}

/* ---------- Descarga ---------- */
async function saveFile(name,text){
 const D=(typeof DLS!=='undefined'&&DLS)?DLS:null;
 if(D){await D.save({filename:name,data:text});return}
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
 a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}

/* ---------- Interfaz ---------- */
const PEND={};
const mEl=t=>document.getElementById('xm-'+t);
function setMsg(t,txt,ok,warn){const e=mEl(t);if(!e)return;e.className='upm'+(ok?' ok':'');e.style.color=warn?'var(--coral)':'';e.textContent=txt||''}
function askConfirm(t,txt){const e=mEl(t);if(!e)return;e.className='upm';e.style.color='';
 e.innerHTML=es(txt)+'<span class="fa" style="margin-top:8px"><button type="button" class="fb p" data-xy="'+t+'">Reemplazar</button><button type="button" class="fb" data-xn="'+t+'">Cancelar</button></span>'}
host.innerHTML='<p class="note" style="margin-top:0">Archivos .md con un resumen legible y los datos para volver a importarlos. Al importar se muestra qué contiene y se pide confirmación; solo se sustituye el apartado elegido.</p>'+
 ORDER.map((t,i)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 0;'+(i?'border-top:1px solid var(--line)':'')+'"><div style="min-width:0;flex:1 1 200px"><b>'+es(B[t].title)+'</b><div class="note" style="margin-top:2px">'+es(B[t].desc)+'</div></div><div class="fa"><button type="button" class="fb p" data-xe="'+t+'">Exportar</button><label class="fb" style="cursor:pointer">Importar<input type="file" accept=".md,.txt,text/markdown,text/plain" data-xi="'+t+'" hidden></label></div></div><div class="upm" id="xm-'+t+'"></div>').join('');

async function doExport(t){
 try{
  setMsg(t,'Preparando…');
  const c=B[t].collect(),name=B[t].file+'_'+todayISO()+'.md';
  await saveFile(name,buildMd(t,c));
  setMsg(t,'Archivo preparado: '+name+' ('+c.brief+').',1)}
 catch(e){setMsg(t,e&&e.code==='declined'?'Descarga cancelada.':e&&e.code==='host_unavailable'?'Este dispositivo no puede guardar archivos: ábrelo en un navegador.':'No se ha podido exportar'+(e&&e.message?': '+e.message:'.'),0,!(e&&e.code==='declined'))}}
function doImport(t,file){
 delete PEND[t];setMsg(t,'Leyendo archivo…');
 file.text().then(txt=>{
  const p=parseMd(txt);if(p.err)return setMsg(t,p.err,0,1);
  if(p.h.tipo!==t)return setMsg(t,'Este archivo es de «'+(B[p.h.tipo]?B[p.h.tipo].title:p.h.tipo)+'», no de «'+B[t].title+'». Impórtalo en su apartado.',0,1);
  const r=B[t].check(p.data);if(r.err)return setMsg(t,r.err,0,1);
  PEND[t]=r;askConfirm(t,r.preview+(p.h.exportado?' Exportado el '+p.h.exportado+'.':'')+' ¿Reemplazar?')
 }).catch(()=>setMsg(t,'No se ha podido leer el archivo.',0,1))}

host.addEventListener('click',e=>{
 const x=e.target.closest('[data-xe]');if(x){doExport(x.dataset.xe);return}
 const y=e.target.closest('[data-xy]');if(y){const t=y.dataset.xy,r=PEND[t];delete PEND[t];if(!r)return;
  try{setMsg(t,r.apply(),1)}catch(er){setMsg(t,'Error al aplicar la importación'+(er&&er.message?': '+er.message:'.')+' Revisa el archivo.',0,1)}return}
 const n=e.target.closest('[data-xn]');if(n){const t=n.dataset.xn;delete PEND[t];setMsg(t,'Importación cancelada. No se ha modificado nada.',1)}});
host.addEventListener('change',e=>{const i=e.target.closest('[data-xi]');if(!i)return;const f=i.files&&i.files[0];if(f)doImport(i.dataset.xi,f);i.value=''});
window.AFFIO={build:buildMd,parse:parseMd,blocks:B};
})();
;
window.twice=function(b,m){if(b._armed){b._armed=false;b.textContent=b._orig;return true}b._orig=b.textContent;b._armed=true;b.textContent='Pulsa otra vez: '+m;setTimeout(function(){if(b._armed){b._armed=false;b.textContent=b._orig}},4000);return false};
;
/* AFF · Copia de seguridad completa (un único .json con todos los datos de este dispositivo) y modo instalable
   v140: las claves salen de aff-claves.js (window.AFFKEYS): las de siempre, las que fueron quedando fuera (niveles, pasos, temporada, avituallamiento…)
   y cualquier clave aff-* o aa-* nueva, menos las excluidas (token de sincronización, marca de copia, huella del cierre). Al restaurar se acepta la misma regla.
   Sin aff-claves.js, la lista de siempre (15 claves). Las copias hechas con versiones anteriores se siguen pudiendo restaurar. */
(function(){
 const host=document.getElementById('bkp');
 const KEYS=['upl','fz2','lts','ftpreg','chk','avit','cmpf','theme','foods','foodsts','comidas','comidasts','recalc-nutri-v1','aa-avit-v1','aff-cycle-planner-v1'];
 const KS=()=>{try{if(window.AFFKEYS&&typeof AFFKEYS.list==='function')return AFFKEYS.list()}catch(e){}return KEYS};
 const OKK=k=>{try{if(window.AFFKEYS&&typeof AFFKEYS.ok==='function')return AFFKEYS.ok(k)}catch(e){}return KEYS.includes(k)};
 const TS=['lts','foodsts','comidasts'],PLAIN=['theme'].concat(TS);
 const td=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const fdate=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
 let PEND=null;
 function lastTxt(){let t=0;try{t=+localStorage.getItem('aff-backup-ts')||0}catch(e){}return t?'Última copia descargada: '+fdate(t)+'.':'Aún no has descargado ninguna copia.'}
 function msg(t,k){const e=document.getElementById('bkpm');if(!e)return;e.textContent=t||'';e.style.color=k==='err'?'var(--coral)':k==='ok'?'var(--btn)':'';e.style.fontWeight=k?'600':''}
 function draw(){if(!host)return;host.innerHTML='<p class="note" style="margin-top:0">Un único archivo con todos los datos de este dispositivo: temporada, bienestar, calendario, fuerza, FTP, nutrición, comidas, avituallamiento, planificador, niveles y ajustes. El token y la frase de la sincronización no se incluyen. Guárdalo en un lugar seguro; también te sirve para pasar los datos a otro dispositivo.</p>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="btn upb" data-a="exp">Descargar copia completa</button><label class="btn upb" style="cursor:pointer">Restaurar copia<input type="file" id="bkpf" accept=".json,application/json" hidden></label></div>'
  +'<p class="note" id="bkpm"></p><div id="bkpc"></div><p class="note" id="bkpl" style="margin-bottom:0">'+lastTxt()+'</p>'}
 function exportAll(){
  const claves={};let n=0;
  KS().forEach(k=>{let v=null;try{v=localStorage.getItem(k)}catch(e){}if(v!=null){claves[k]=v;n++}});
  if(!n){msg('No hay datos guardados que exportar.','err');return}
  const blob=new Blob([JSON.stringify({aff_backup:1,app:'AFF Temporada 2027',fecha:new Date().toISOString(),claves})],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='AFF_copia_completa_'+td()+'.json';document.body.appendChild(a);a.click();
  setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},1500);
  try{localStorage.setItem('aff-backup-ts',String(Date.now()))}catch(e){}
  const l=document.getElementById('bkpl');if(l)l.textContent=lastTxt();
  msg('Copia descargada ('+n+' apartados).','ok');try{bell()}catch(e){}}
 function readFile(f){
  PEND=null;const c=document.getElementById('bkpc');if(c)c.innerHTML='';
  f.text().then(t=>{
   let j;try{j=JSON.parse(t)}catch(e){return msg('El archivo no es una copia válida (no se puede leer).','err')}
   if(!j||j.aff_backup!==1||!j.claves||typeof j.claves!=='object')return msg('Este archivo no es una copia completa de AFF.','err');
   const ks=Object.keys(j.claves).filter(k=>OKK(k)&&typeof j.claves[k]==='string');
   if(!ks.length)return msg('La copia no contiene datos reconocibles.','err');
   /* solo se comprueba que sea JSON válido en las claves de siempre; las nuevas se aceptan tal cual (alguna puede ser texto plano, como avmode) */
   for(const k of ks){if(PLAIN.includes(k)||!KEYS.includes(k))continue;try{JSON.parse(j.claves[k])}catch(e){return msg('La copia está dañada en el apartado «'+k+'». No se ha modificado nada.','err')}}
   PEND={ks,claves:j.claves};msg('');
   if(c)c.innerHTML='<p class="note" style="color:var(--ink)">Se restaurarán '+ks.length+' apartados'+(j.fecha?' de la copia del '+fdate(j.fecha):'')+'. Esto sustituye los datos actuales de este dispositivo.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn upb" data-a="yes">Restaurar</button><button type="button" class="btn upb" data-a="no" style="background:var(--soft);color:var(--ink)">Cancelar</button></div>'
  }).catch(()=>msg('No se pudo leer el archivo.','err'))}
 function restore(){
  if(!PEND)return;const prev={};
  try{
   PEND.ks.forEach(k=>{prev[k]=localStorage.getItem(k);localStorage.setItem(k,PEND.claves[k])});
   const now=String(Date.now());TS.forEach(k=>{if(PEND.ks.includes(k))localStorage.setItem(k,now)});
  }catch(e){
   Object.keys(prev).forEach(k=>{try{if(prev[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,prev[k])}catch(x){}});
   PEND=null;return msg('No se pudo restaurar (almacenamiento lleno o bloqueado). No se ha modificado nada.','err')}
  PEND=null;msg('Copia restaurada. Recargando…','ok');affToast('Copia restaurada');setTimeout(()=>location.reload(),700)}
 if(host){draw();
  host.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
   if(a==='exp')exportAll();else if(a==='yes')restore();else if(a==='no'){PEND=null;const c=document.getElementById('bkpc');if(c)c.innerHTML='';msg('Restauración cancelada.')}});
  host.addEventListener('change',e=>{if(e.target.id==='bkpf'&&e.target.files[0]){readFile(e.target.files[0]);e.target.value=''}})}
 /* instalable y sin conexión: solo en http(s); si falta sw.js no pasa nada */
 try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
})();
