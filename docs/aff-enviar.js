/* AFF · aff-enviar.js (v167, F2 de DISEÑO_Escritura_Intervals) · ENVÍO REAL a Intervals.
   Usa AFFENVIO.calcular (aff-envio.js, v166) para vincular y clasificar, pero con el calendario leído EN DIRECTO de Intervals.
   Reglas: nada se escribe sin confirmación; nunca se escribe antes de DESDE; nunca se borra un evento del plan (solo los de la prueba,
   creados por este módulo); se crea (POST) o se actualiza por id (PUT), sin upsert (con clave personal no empareja por external_id).
   La clave se guarda cifrada (AES-GCM, clave no extraíble) en IndexedDB: fuera de localStorage, de las copias y de la sincronización.
   Para desactivarlo: quitar en index.html la línea de aff-enviar.js. */
(function(){try{
'use strict';
const DESDE='2027-01-11';               /* primer día en el que se permite escribir */
const API='https://intervals.icu/api/v1/athlete/0';
const STORE='aff-cycle-planner-v1';
const PRUEBA='aff-prueba-';
const FUERZA_RE=/(gimnasio|fuerza|strength|gym|pesas|sesión\s+\d+)/i;
const TIPOS={Ride:'bici',VirtualRide:'bici',GravelRide:'bici',MountainBikeRide:'bici',EBikeRide:'bici',Handcycle:'bici',WeightTraining:'fuerza',Workout:'fuerza',Crossfit:'fuerza'};
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hoyISO=()=>iso(Date.now());
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const dur=s=>{if(!(s>0))return '—';const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h'};
const lineas=t=>String(t||'').split(/\r?\n/).map(x=>x.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean);

/* ---------- clave: IndexedDB, cifrada ---------- */
let memoria=null;
const idb=()=>new Promise((ok,mal)=>{const r=indexedDB.open('affiv',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
async function kv(modo,fn){const db=await idb();try{return await new Promise((ok,mal)=>{const t=db.transaction('k',modo),q=fn(t.objectStore('k'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>mal(t.error)})}finally{db.close()}}
async function guardarClave(txt){memoria=txt;
 const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),v=crypto.getRandomValues(new Uint8Array(12));
 const d=await crypto.subtle.encrypt({name:'AES-GCM',iv:v},k,new TextEncoder().encode(txt));
 await kv('readwrite',s=>s.put({k,v,d},'clave'))}
async function leerClave(){if(memoria)return memoria;
 try{const x=await kv('readonly',s=>s.get('clave'));if(!x)return null;memoria=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.v},x.k,x.d));return memoria}catch(e){return null}}
async function olvidarClave(){memoria=null;try{await kv('readwrite',s=>s.delete('clave'))}catch(e){}}

/* ---------- API ---------- */
async function api(clave,metodo,ruta,cuerpo){
 let r;
 try{r=await fetch(API+ruta,{method:metodo,cache:'no-store',headers:Object.assign({Authorization:'Basic '+btoa('API_KEY:'+clave),Accept:'application/json'},cuerpo?{'Content-Type':'application/json'}:{}),body:cuerpo?JSON.stringify(cuerpo):undefined})}
 catch(e){throw new Error('Sin respuesta de Intervals (conexión o bloqueo del navegador).')}
 if(!r.ok){let t='';try{t=(await r.text()).slice(0,160)}catch(e){}
  const x=new Error(r.status===401||r.status===403?'Intervals rechaza la clave ('+r.status+').':'Intervals responde '+r.status+(t?': '+t:'')+'.');x.status=r.status;throw x}
 const t=await r.text();return t?JSON.parse(t):null}

/* mismo formato que datos/calendario.json (sync_intervals.py v160) */
function aCal(eventos,actividades){
 const cal={actualizado:'en directo',eventos:[],notas:[],planificadas:[],actividades:[]};
 (eventos||[]).forEach(e=>{
  const cat=String(e.category||'').toUpperCase(),f=String(e.start_date_local||'').slice(0,10);
  if(!f||e.hide_from_athlete||(cat!=='WORKOUT'&&cat!=='NOTE'))return;
  const id=e.id==null?null:String(e.id),ext=e.external_id||null,h=String(e.start_date_local).slice(11,16);
  const fzNota=cat==='NOTE'&&FUERZA_RE.test((e.name||'')+' '+(e.description||''));
  if(cat==='NOTE')cal.notas.push({id,external_id:ext,fecha:f,nombre:String(e.name||'').slice(0,60),texto:String(e.description||'').slice(0,400),en_eventos:fzNota?1:0});
  if(cat==='NOTE'&&!fzNota)return;
  const tipo=fzNota?'fuerza':(TIPOS[e.type]||'bici');
  cal.eventos.push({id,external_id:ext,fecha:f,hora:h&&h!=='00:00'?h:null,nombre:String(e.name||'Entrenamiento').slice(0,60),segundos:e.moving_time==null?null:Math.round(e.moving_time),
   tss:e.icu_training_load==null?null:Math.round(e.icu_training_load),tipo,nota:fzNota?1:0,emparejada:e.paired_activity_id?1:0});
  if(id)cal.planificadas.push({id,pasos:lineas(e.description)})});
 (actividades||[]).forEach(a=>{const f=String(a.start_date_local||'').slice(0,10);if(f)cal.actividades.push({fecha:f,tipo:TIPOS[a.type]||'otro'})});
 return cal}

/* lo leído de vuelta frente a lo enviado */
function contrastar(it,ev){
 const mal=[];
 if(!ev)return['no se ha podido leer el evento'];
 if(String(ev.start_date_local||'').slice(0,16)!==it.envio.start_date_local.slice(0,16))mal.push('fecha u hora distinta ('+String(ev.start_date_local).slice(0,16)+')');
 if(String(ev.name||'').trim()!==it.envio.name.trim())mal.push('nombre distinto');
 if(it.clase!=='sesion')return mal;
 if(!(Math.abs((+ev.moving_time||0)-it.seg)<=60))mal.push('duración '+dur(ev.moving_time)+' en vez de '+dur(it.seg));
 if(it.tipo==='bici'&&it.tss){const t=ev.icu_training_load;
  if(t==null)mal.push('Intervals no calcula TSS');else if(Math.abs(t-it.tss)>Math.max(5,it.tss*.1))mal.push('TSS '+Math.round(t)+' frente a '+it.tss+' del plan')}
 return mal}

/* ---------- plan ---------- */
const estadoPlan=()=>window.AFFP&&AFFP.getState?AFFP.getState():null;
function ciclo(){const s=estadoPlan(),c=s&&s.generated;return c&&Array.isArray(c.weeks)&&c.weeks.length&&c.start===s.start?c:null}
function guardarPlan(){const t=JSON.stringify(estadoPlan());localStorage.setItem(STORE,t);if(localStorage.getItem(STORE)!==t)throw new Error('No se ha podido guardar el ciclo en este dispositivo. No se envía nada.')}
function huella(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)}
function anotar(c,it,id){
 const iv={id:String(id),fecha:it.fecha,hora:it.hora||null,huella:huella(JSON.stringify(it.envio)),en:new Date().toISOString()};
 c.weeks.forEach(w=>w.days.forEach(d=>{
  if(it.clase==='nota'){if(d.date===it.fecha)d.hyIvNota=iv;return}
  [d.session,d.secondarySession].forEach(s=>{if(s&&s.hyId===it.hyId)s.iv=iv})}))}

async function calcularVivo(clave){
 const c=ciclo();if(!c)throw new Error('No hay un ciclo generado en este dispositivo.');
 const fin=c.end||c.weeks[c.weeks.length-1].days.slice(-1)[0].date,hoy=hoyISO();
 const ev=await api(clave,'GET','/events?oldest='+c.start+'&newest='+fin);
 const act=await api(clave,'GET','/activities?oldest='+hoy+'&newest='+hoy);
 if(!Array.isArray(ev))throw new Error('Respuesta inesperada de Intervals.');
 const r=window.AFFENVIO.calcular(c,aCal(ev,act),hoy);
 r.items.forEach(it=>{it.enviable=(it.estado==='nueva'||it.estado==='cambia'||it.estado==='dudosa')&&it.fecha>=DESDE&&!!it.hyId});
 return r}

const firma=it=>JSON.stringify([it.fecha,it.estado,it.ev&&it.ev.id,it.envio]);
async function enviar(clave,claves,vistos,avisa){
 const r=await calcularVivo(clave),c=ciclo(),sel=r.items.filter(i=>i.enviable&&claves.has(i.hyId));
 if(sel.length!==claves.size||sel.some(i=>vistos.get(i.hyId)!==firma(i)))throw new Error('El plan o Intervals han cambiado desde la revisión. Vuelve a revisar.');
 guardarPlan();
 const log=[];
 for(let n=0;n<sel.length;n++){
  const it=sel[n],linea={fecha:it.fecha,nombre:it.nombre};avisa('Enviando '+(n+1)+' de '+sel.length+'…');
  try{
   const res=it.ev?await api(clave,'PUT','/events/'+encodeURIComponent(it.ev.id),it.envio):await api(clave,'POST','/events',it.envio);
   const id=res&&res.id!=null?res.id:it.ev&&it.ev.id;if(id==null)throw new Error('Intervals no devuelve el identificador.');
   anotar(c,it,id);guardarPlan();
   const mal=contrastar(it,await api(clave,'GET','/events/'+encodeURIComponent(id)));
   linea.ok=!mal.length;linea.texto=(it.ev?'actualizada':'creada')+(mal.length?' · REVISAR: '+mal.join('; '):'');
  }catch(e){linea.ok=false;linea.texto=e.message;log.push(linea);log.push({fecha:'',nombre:'Envío detenido',ok:false,texto:(sel.length-n-1)+' sin enviar'});break}
  log.push(linea);await pausa(250)}
 return log}

/* crea, relee y borra una sesión de cada contenido distinto en una fecha lejana */
async function probar(clave,avisa){
 const r=await calcularVivo(clave),vistas=new Set(),muestras=[],log=[];
 r.items.forEach(i=>{const k=i.tipo+'|'+i.envio.description;if(i.clase==='sesion'&&i.envio.description&&!vistas.has(k)){vistas.add(k);muestras.push(i)}});
 if(!muestras.length)throw new Error('No hay sesiones con contenido para probar.');
 const dia=iso(Date.now()+45*864e5),sello=PRUEBA+Date.now().toString(36);
 try{
  for(let n=0;n<muestras.length;n++){
   const m=muestras[n];avisa('Probando '+(n+1)+' de '+muestras.length+'…');
   const envio=Object.assign({},m.envio,{name:'PRUEBA AFF (se borra) '+(n+1),start_date_local:dia+m.envio.start_date_local.slice(10),external_id:sello+'-'+n});
   const res=await api(clave,'POST','/events',envio);
   const mal=contrastar(Object.assign({},m,{envio}),await api(clave,'GET','/events/'+encodeURIComponent(res.id)));
   log.push({fecha:m.fecha,nombre:m.nombre,ok:!mal.length,texto:mal.length?mal.join('; '):'coincide'});await pausa(250)}
 }finally{
  /* limpieza: solo eventos con el sello de esta u otra prueba */
  avisa('Borrando los eventos de prueba…');let quedan=0;
  try{for(const e of await api(clave,'GET','/events?oldest='+dia+'&newest='+dia)){if(!String(e.external_id||'').startsWith(PRUEBA))continue;
    try{await api(clave,'DELETE','/events/'+encodeURIComponent(e.id))}catch(x){quedan++}}}
  catch(x){quedan=-1}
  if(quedan)log.push({fecha:dia,nombre:'Limpieza incompleta',ok:false,texto:'Borra a mano en Intervals los eventos «PRUEBA AFF» del '+dia+'.'})}
 return log}

/* ---------- interfaz ---------- */
let rev=null,ocupado=false,informe='';
const $=(b,s)=>b.querySelector(s);
const aviso=(b,t,mal)=>{$(b,'.ev-out').innerHTML='<p class="'+(mal?'env-av':'hp-note')+'">'+esc(t)+'</p>'};
function pintaLog(b,titulo,log){
 informe=titulo+' · '+new Date().toLocaleString('es-ES')+'\n'+log.map(l=>(l.ok?'OK':'!!')+' '+l.fecha+' · '+l.nombre+' · '+l.texto).join('\n');
 $(b,'.ev-out').innerHTML='<h4>'+esc(titulo)+': '+log.filter(l=>l.ok).length+' correctos, '+log.filter(l=>!l.ok).length+' a revisar</h4>'
  +log.map(l=>'<p class="'+(l.ok?'hp-note':'env-av')+'">'+esc([l.fecha,l.nombre,l.texto].filter(Boolean).join(' · '))+'</p>').join('')
  +'<button type="button" class="hp-btn sm" data-ev="copiar">Copiar resultado</button>'}
function pintaRevision(b,r){
 const env=r.items.filter(i=>i.enviable),prot=r.items.filter(i=>i.fecha<DESDE).length;
 $(b,'.ev-out').innerHTML='<p class="hp-note">Leído ahora de Intervals. '+env.length+' para enviar · '+r.items.filter(i=>i.estado==='igual').length+' sin cambios'+(prot?' · '+prot+' protegidas (antes del '+DESDE+')':'')+'.</p>'
  +env.map(i=>'<label class="hp-note" style="display:flex;gap:10px;align-items:flex-start;min-height:44px"><input type="checkbox" data-id="'+esc(i.hyId)+'"'+(i.estado==='dudosa'?'':' checked')+' style="width:20px;height:20px;flex:none"><span>'+esc(i.fecha+(i.hora?' '+i.hora:'')+' · '+i.nombre)+'<br>'
   +esc(i.estado==='nueva'?'Se crea':i.estado==='dudosa'?'Sustituiría a «'+i.ev.nombre+'»: márcala solo si es la misma':'Se actualiza: '+i.dif.join(' · '))+'</span></label>').join('')
  +(env.length?'<button type="button" class="hp-btn pri" data-ev="enviar">Aplicar en Intervals</button>':'<p class="hp-note">No hay nada que enviar.</p>')}
async function accion(b,a,boton){
 if(a==='copiar'){try{await navigator.clipboard.writeText(informe);boton.textContent='Copiado'}catch(e){const t=document.createElement('textarea');t.value=informe;t.className='env-txt';boton.after(t);t.select()}return}
 if(ocupado)return;ocupado=true;
 try{
  if(a==='guardar'){const i=$(b,'.ev-key'),v=i.value.trim();if(!v)throw new Error('Escribe la clave.');
   aviso(b,'Comprobando la clave…');await api(v,'GET','/events?oldest='+hoyISO()+'&newest='+hoyISO());i.value='';
   let nota='Clave correcta y guardada en este dispositivo.';try{await guardarClave(v)}catch(e){memoria=v;nota='Clave correcta. No se ha podido guardar: valdrá hasta que cierres la web.'}
   await estadoClave(b);aviso(b,nota)}
  else if(a==='olvidar'){await olvidarClave();rev=null;await estadoClave(b);aviso(b,'Clave borrada de este dispositivo.')}
  else{const k=await leerClave();if(!k)throw new Error('Guarda primero la clave.');
   if(a==='revisar'){rev=null;aviso(b,'Leyendo Intervals…');const r=await calcularVivo(k);rev=new Map(r.items.filter(i=>i.enviable).map(i=>[i.hyId,firma(i)]));pintaRevision(b,r)}
   else if(a==='probar'){if(!confirm('Se crearán en Intervals eventos «PRUEBA AFF» a 45 días vista y se borrarán al terminar. No se toca ningún evento tuyo. ¿Continuar?'))return;
    pintaLog(b,'Prueba de escritura',await probar(k,t=>aviso(b,t)))}
   else if(a==='enviar'){const ids=new Set(Array.from(b.querySelectorAll('.ev-out input:checked')).map(x=>x.dataset.id));
    if(!ids.size)throw new Error('No hay ninguna marcada. Vuelve a revisar.');
    if(!confirm('Se van a escribir '+ids.size+' eventos en Intervals. ¿Continuar?'))return;
    const vistos=rev||new Map();rev=null;pintaLog(b,'Envío',await enviar(k,ids,vistos,t=>aviso(b,t)))}}
 }catch(e){console.error('AFFENVIAR',e);aviso(b,e.message,true)}
 finally{ocupado=false}}
async function estadoClave(b){
 const hay=!!(await leerClave());
 $(b,'.ev-cl').innerHTML=hay?'<p class="hp-note">Clave guardada en este dispositivo.</p><div class="hp-row"><button type="button" class="hp-btn pri" data-ev="revisar">Revisar envío</button> <button type="button" class="hp-btn sm" data-ev="probar">Prueba de escritura</button> <button type="button" class="hp-btn sm" data-ev="olvidar">Borrar clave</button></div>'
  :'<label class="hp-note">Clave de la API de Intervals (Settings › Developer Settings)<input type="password" class="ev-key" autocomplete="off" spellcheck="false" style="width:100%;min-height:44px"></label><button type="button" class="hp-btn pri" data-ev="guardar">Comprobar y guardar</button>'}
function montar(){
 const ref=document.getElementById('envCard')||document.getElementById('cpOutput');
 if(!ref||document.getElementById('evCard')||!ciclo()||!window.AFFENVIO)return;
 const b=document.createElement('div');b.id='evCard';b.className='card env-card';
 b.innerHTML='<h2>Enviar a Intervals</h2><p class="hp-note">Escribe solo lo que confirmes, desde el '+DESDE+'. No borra eventos del plan.</p><div class="ev-cl"></div><div class="ev-out"></div>';
 b.addEventListener('click',e=>{const t=e.target.closest('[data-ev]');if(t)accion(b,t.dataset.ev,t)});
 ref.after(b);estadoClave(b)}
window.AFFENVIAR={aCal,contrastar,calcularVivo,enviar,probar,firma,DESDE,version:'v167'};
const root=typeof document!=='undefined'&&document.getElementById('plannerRoot');
if(root){new MutationObserver(montar).observe(root,{childList:true,subtree:true});montar()}
}catch(e){try{console.error('AFFENVIAR (aff-enviar.js)',e)}catch(x){}}})();
