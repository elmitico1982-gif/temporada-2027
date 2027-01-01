/* AFF · aff-enviar.js (v170, F2 + F3 + F4 de DISEÑO_Escritura_Intervals) · ENVÍO, CAMBIOS, DESVIACIONES y REGISTRO en Intervals.
   Usa AFFENVIO.calcular (aff-envio.js, v166) para vincular y clasificar, con el calendario leído EN DIRECTO de Intervals.
   Reglas: nada se escribe sin confirmación; nunca se escribe antes de DESDE; se crea (POST) o se actualiza por id (PUT), sin upsert.
   Solo se borran eventos creados por la web (external_id propio), no emparejados y fuera de semanas confirmadas: los futuros y, v277, la sesión de HOY
   si ya no está en el plan y hoy no hay ninguna actividad de su tipo.
   Lo cambiado a mano en Intervals desde el último envío sale sin marcar: solo se sobrescribe o borra si el usuario lo marca.
   La clave se guarda cifrada (AES-GCM, clave no extraíble) en IndexedDB: fuera de localStorage, de las copias y de la sincronización.
   v250: al terminar «Aplicar», relee Intervals en directo (aff-directo.js) para que Nutrición y el resto se ajusten sin esperar a la Action.
   Para desactivarlo: quitar en index.html la línea de aff-enviar.js. */
(function(){try{
'use strict';
const DESDE='2027-01-11';               /* primer día en el que se permite escribir */
const API='https://intervals.icu/api/v1/athlete/0';
const STORE='aff-cycle-planner-v1';
const LIBRO='aff-iv-v1';                /* lo enviado desde este dispositivo: {external_id:{h,fecha,nombre,v}} */
const REGISTRO='aff-iv-log-v1';         /* operaciones de escritura, las 200 últimas */
const PRUEBA='aff-prueba-';
const ID_SESION=/^h[0-9a-z]{10,16}$/,ID_NOTA=/^aff-nota-\d{4}-\d{2}-\d{2}$/;
const FUERZA_RE=/(gimnasio|fuerza|strength|gym|pesas|sesión\s+\d+)/i;
const TIPOS={Ride:'bici',VirtualRide:'bici',GravelRide:'bici',MountainBikeRide:'bici',EBikeRide:'bici',Handcycle:'bici',WeightTraining:'fuerza',Workout:'fuerza',Crossfit:'fuerza'};
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hoyISO=()=>iso(Date.now());
const masDias=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const dur=s=>{if(!(s>0))return '—';const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h'};
const lineas=t=>String(t||'').split(/\r?\n/).map(x=>x.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean);
const propio=x=>{const e=String(x&&x.external_id||'');return ID_SESION.test(e)||ID_NOTA.test(e)};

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
 try{r=await fetch((/^\/activity\//.test(ruta)?API.replace('/athlete/0',''):API)+ruta,{method:metodo,cache:'no-store',headers:Object.assign({Authorization:'Basic '+btoa('API_KEY:'+clave),Accept:'application/json'},cuerpo?{'Content-Type':'application/json'}:{}),body:cuerpo?JSON.stringify(cuerpo):undefined})}
 catch(e){throw new Error('Sin respuesta de Intervals (conexión o bloqueo del navegador).')}
 if(!r.ok){let t='';try{t=(await r.text()).slice(0,160)}catch(e){}
  const x=new Error(r.status===401||r.status===403?'Intervals rechaza la clave ('+r.status+').':'Intervals responde '+r.status+(t?': '+t:'')+'.');x.status=r.status;throw x}
 const t=await r.text();return t?JSON.parse(t):null}
/* un reintento, solo para operaciones repetibles (PUT, DELETE): un POST repetido duplicaría */
async function reintenta(clave,metodo,ruta,cuerpo){
 try{return await api(clave,metodo,ruta,cuerpo)}
 catch(e){if(e.status&&e.status<500&&e.status!==429)throw e;await pausa(1500);return api(clave,metodo,ruta,cuerpo)}}

/* v248 · para aff-sectores.js: solo lectura (GET) con la clave de este dispositivo; la clave no sale de este módulo */
async function leer(ruta){const k=await leerClave();if(!k){const e=new Error('Falta la clave de Intervals en este dispositivo.');e.sinClave=1;throw e}return reintenta(k,'GET',ruta)}
async function ponerClave(v){v=String(v||'').trim();if(!v)throw new Error('Escribe la clave.');await api(v,'GET','/events?oldest='+hoyISO()+'&newest='+hoyISO());try{await guardarClave(v)}catch(e){memoria=v}}

/* mismo formato que datos/calendario.json (sync_intervals.py v160) */
function aCal(eventos,actividades){
 const cal={actualizado:'en directo',eventos:[],notas:[],planificadas:[],actividades:[]};
 (eventos||[]).forEach(e=>{
  const cat=String(e.category||'').toUpperCase(),f=String(e.start_date_local||'').slice(0,10);
  if(!f||e.hide_from_athlete||(cat!=='WORKOUT'&&cat!=='NOTE'))return;
  const id=e.id==null?null:String(e.id),ext=e.external_id||null,h=String(e.start_date_local).slice(11,16);
  /* una nota de descanso de la web es siempre nota, aunque su texto mencione la fuerza */
  const fzNota=cat==='NOTE'&&!ID_NOTA.test(ext||'')&&FUERZA_RE.test((e.name||'')+' '+(e.description||''));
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
const leerLibro=()=>{try{return JSON.parse(localStorage.getItem(LIBRO))||{}}catch(e){return{}}};
const guardarLibro=l=>{try{localStorage.setItem(LIBRO,JSON.stringify(l))}catch(e){}};
const apunte=it=>({h:huella(JSON.stringify(it.envio)),fecha:it.fecha,nombre:it.nombre});
const confirmadas=c=>{const s=new Set();c.weeks.forEach(w=>{if(w.hyConf)w.days.forEach(d=>s.add(d.date))});return s};
function anotar(c,it,id){
 const iv={id:String(id),fecha:it.fecha,hora:it.hora||null,huella:huella(JSON.stringify(it.envio)),en:new Date().toISOString()};
 c.weeks.forEach(w=>w.days.forEach(d=>{
  if(it.clase==='nota'){if(d.date===it.fecha)d.hyIvNota=iv;return}
  [d.session,d.secondarySession].forEach(s=>{if(s&&s.hyId===it.hyId)s.iv=iv})}));
 const l=leerLibro();if(it.ev&&it.ev.external_id&&it.ev.external_id!==it.hyId)delete l[it.ev.external_id];l[it.hyId]=apunte(it);guardarLibro(l)}

/* ---------- F4: foto de lo que Intervals devolvió tras el envío, y registro ---------- */
const foto=e=>({t:String(e.start_date_local||'').slice(0,16),n:String(e.name||'').trim(),s:String(e.category||'').toUpperCase()==='NOTE'?null:(+e.moving_time||0),d:huella(lineas(e.description).join('\n'))});
/* qué campos de Intervals ya no son los de la última foto */
function desvio(e,v){
 if(!e||!v)return[];
 const a=foto(e),mal=[];
 if(a.t!==v.t)mal.push('fecha u hora');
 if(a.n!==v.n)mal.push('nombre');
 if(v.s!=null&&a.s!=null&&Math.abs(a.s-v.s)>60)mal.push('duración');
 if(a.d!==v.d)mal.push('contenido');
 return mal}
/* la foto va en el libro y también en el ciclo, por si el libro falta */
function fotoDe(c,ext){
 const l=leerLibro()[ext];if(l&&l.v)return l.v;
 let v=null;
 c.weeks.forEach(w=>w.days.forEach(d=>{
  if(ext==='aff-nota-'+d.date&&d.hyIvNota&&d.hyIvNota.v)v=d.hyIvNota.v;
  [d.session,d.secondarySession].forEach(s=>{if(s&&s.hyId===ext&&s.iv&&s.iv.v)v=s.iv.v})}));
 return v}
function guardarFoto(c,it,ev){
 const v=foto(ev);
 c.weeks.forEach(w=>w.days.forEach(d=>{
  if(it.clase==='nota'){if(d.date===it.fecha&&d.hyIvNota)d.hyIvNota.v=v;return}
  [d.session,d.secondarySession].forEach(s=>{if(s&&s.hyId===it.hyId&&s.iv)s.iv.v=v})}));
 const l=leerLibro();if(l[it.hyId]){l[it.hyId].v=v;guardarLibro(l)}}
const leerRegistro=()=>{try{const x=JSON.parse(localStorage.getItem(REGISTRO));return Array.isArray(x)?x:[]}catch(e){return[]}};
function registrar(l){try{localStorage.setItem(REGISTRO,JSON.stringify(leerRegistro().concat(Object.assign({en:new Date().toISOString()},l)).slice(-200)))}catch(e){}}

/* ---------- F3: bajas, notas que cambian de día y eventos borrados en Intervals ---------- */
function cambios(r,c,hoy,crudos,act){
 const conf=confirmadas(c),prot=d=>d<DESDE||d<hoy||conf.has(d),libro=leerLibro(),vivo=x=>crudos&&x&&x.id!=null?crudos.get(String(x.id)):null;
 /* antes de tocar el libro: fotos vigentes */
 const fotos=new Map();
 const mira=x=>{const e=vivo(x),ext=x&&x.external_id;if(!e||!ext)return[];if(!fotos.has(ext))fotos.set(ext,fotoDe(c,ext));return desvio(e,fotos.get(ext))};
 /* v277: la de hoy solo si se han leído las actividades de hoy y no hay ninguna de su tipo (podría ser esa sesión, sin emparejar) */
 const sinHacer=x=>x.clase==='sesion'&&Array.isArray(act)&&!act.some(a=>a.fecha===hoy&&a.tipo===x.tipo);
 const bajas=(r.solo||[]).filter(x=>propio(x)&&x.id!=null&&!x.emparejada&&(x.fecha>hoy||(x.fecha===hoy&&sinHacer(x)))&&!prot(x.fecha));
 /* la nota que sobra y la que falta son la misma: se mueve, no se borra y se crea */
 r.items.filter(i=>i.clase==='nota'&&i.estado==='nueva'&&!prot(i.fecha)).forEach(it=>{
  const L=bajas.filter(x=>x.clase==='nota').sort((a,b)=>Math.abs(Date.parse(a.fecha)-Date.parse(it.fecha))-Math.abs(Date.parse(b.fecha)-Date.parse(it.fecha)));
  if(!L.length)return;it.ev=L[0];it.estado='cambia';it.dif=['nota del '+L[0].fecha+' → '+it.fecha];bajas.splice(bajas.indexOf(L[0]),1)});
 r.items.forEach(it=>{
  /* mismo día y tipo, creado por la web: sesión sustituida o regenerada */
  if(it.estado==='dudosa'&&propio(it.ev)){it.estado='cambia';const i=bajas.indexOf(it.ev);if(i>=0)bajas.splice(i,1);if(!it.dif.length)it.dif=['sustituye a «'+it.ev.nombre+'»']}
  it.borrada=it.estado==='nueva'&&!!libro[it.hyId];
  it.enviable=(it.estado==='nueva'||it.estado==='cambia'||it.estado==='dudosa')&&!!it.hyId&&!prot(it.fecha)&&!(it.ev&&prot(it.ev.fecha));
  it.desvio=it.estado==='cambia'||it.estado==='dudosa'?mira(it.ev):[];
  it.visto=vivo(it.ev)?foto(vivo(it.ev)):null;
  if(it.estado==='igual'&&it.hyId&&it.ev&&it.ev.external_id===it.hyId){const e=vivo(it.ev),v=e?foto(e):libro[it.hyId]&&libro[it.hyId].v;
   libro[it.hyId]=Object.assign(apunte(it),v?{v}:{})}});
 bajas.forEach(x=>{x.desvio=mira(x);x.visto=vivo(x)?foto(vivo(x)):null});
 guardarLibro(libro);
 r.bajas=bajas;return r}

/* v277: ¿hay ya bici o fuerza hoy en los datos cargados? */
function hechoHoy(hoy){try{return UP.cal.act.some(a=>a&&a.d===hoy&&(a.ty==='bici'||a.ty==='fuerza'))}catch(e){return false}}
/* cuántos cambios faltan por aplicar, sin consultar Intervals (null: nada enviado desde este dispositivo) */
function pendientes(){
 const c=ciclo(),libro=leerLibro(),ids=Object.keys(libro);if(!c||!ids.length)return null;
 const hoy=hoyISO(),conf=confirmadas(c),vale=d=>d>hoy&&d>=DESDE&&!conf.has(d);
 const r=window.AFFENVIO.calcular(c,{eventos:[],notas:[],planificadas:[],actividades:[]},hoy);
 const fin=c.end||c.weeks[c.weeks.length-1].days.slice(-1)[0].date,hay=new Set(r.items.map(i=>i.hyId));
 return r.items.filter(i=>i.hyId&&vale(i.fecha)&&(!libro[i.hyId]||libro[i.hyId].h!==apunte(i).h)).length
  +ids.filter(k=>!hay.has(k)&&(vale(libro[k].fecha)||(libro[k].fecha===hoy&&hoy>=DESDE&&!conf.has(hoy)&&ID_SESION.test(k)&&!hechoHoy(hoy)))&&libro[k].fecha>=c.start&&libro[k].fecha<=fin).length}

async function calcularVivo(clave){
 const c=ciclo();if(!c)throw new Error('No hay un ciclo generado en este dispositivo.');
 const fin=c.end||c.weeks[c.weeks.length-1].days.slice(-1)[0].date,hoy=hoyISO();
 const ev=await api(clave,'GET','/events?oldest='+c.start+'&newest='+fin);
 const act=await api(clave,'GET','/activities?oldest='+hoy+'&newest='+hoy);
 if(!Array.isArray(ev))throw new Error('Respuesta inesperada de Intervals.');
 const crudos=new Map(ev.filter(e=>e.id!=null).map(e=>[String(e.id),e]));
 const cal=aCal(ev,act);
 return cambios(window.AFFENVIO.calcular(c,cal,hoy),c,hoy,crudos,Array.isArray(act)?cal.actividades:null)}

/* la firma incluye lo visto en Intervals: un cambio entre revisar y aplicar obliga a revisar otra vez */
const firma=it=>JSON.stringify([it.fecha,it.estado,it.ev&&it.ev.id,it.envio,it.visto]);
const claveBaja=x=>'del:'+x.id;
const firmaBaja=x=>JSON.stringify([x.id,x.fecha,x.external_id,x.nombre,x.visto]);
const firmas=r=>new Map(r.items.filter(i=>i.enviable).map(i=>[i.hyId,firma(i)]).concat(r.bajas.map(x=>[claveBaja(x),firmaBaja(x)])));

async function enviar(clave,claves,vistos,avisa){
 const r=await calcularVivo(clave),c=ciclo(),ahora=firmas(r);
 if(Array.from(claves).some(k=>!ahora.has(k)||vistos.get(k)!==ahora.get(k)))throw new Error('El plan o Intervals han cambiado desde la revisión. Vuelve a revisar.');
 const sel=r.items.filter(i=>i.enviable&&claves.has(i.hyId));
 /* primero actualizar, luego crear y al final borrar: un corte no deja huecos */
 const ops=sel.filter(i=>i.ev).concat(sel.filter(i=>!i.ev),r.bajas.filter(x=>claves.has(claveBaja(x))).map(x=>({baja:x,fecha:x.fecha,nombre:x.nombre})));
 guardarPlan();
 const log=[];
 for(let n=0;n<ops.length;n++){
  const it=ops[n],linea={fecha:it.fecha,nombre:it.nombre};avisa('Aplicando '+(n+1)+' de '+ops.length+'…');
  const op=it.baja?'borrar':it.ev?'actualizar':'crear',forzado=(it.baja?it.baja.desvio:it.desvio)||[];
  const apuntar=()=>registrar({fecha:linea.fecha,nombre:linea.nombre,op,ok:linea.ok,texto:linea.texto+(forzado.length?' · sobrescribe cambios hechos en Intervals ('+forzado.join(', ')+')':'')});
  try{
   if(it.baja){
    try{await reintenta(clave,'DELETE','/events/'+encodeURIComponent(it.baja.id))}catch(e){if(e.status!==404)throw e}
    const l=leerLibro();delete l[it.baja.external_id];guardarLibro(l);linea.ok=true;linea.texto='borrada'}
   else{
    const res=it.ev?await reintenta(clave,'PUT','/events/'+encodeURIComponent(it.ev.id),it.envio):await api(clave,'POST','/events',it.envio);
    const id=res&&res.id!=null?res.id:it.ev&&it.ev.id;if(id==null)throw new Error('Intervals no devuelve el identificador.');
    anotar(c,it,id);guardarPlan();
    const leido=await api(clave,'GET','/events/'+encodeURIComponent(id)),mal=contrastar(it,leido);
    if(leido){guardarFoto(c,it,leido);guardarPlan()}
    linea.ok=!mal.length;linea.texto=(it.ev?'actualizada':'creada')+(mal.length?' · REVISAR: '+mal.join('; '):'')}
  }catch(e){linea.ok=false;linea.texto=e.message;log.push(linea);apuntar();
   const alto={fecha:'',nombre:'Envío detenido',ok:false,texto:(ops.length-n-1)+' sin aplicar. Vuelve a «Revisar cambios».'};log.push(alto);break}
  log.push(linea);apuntar();await pausa(250)}
 return log}

/* en fechas lejanas: crea, relee y borra una sesión de cada contenido; mueve una sesión y una nota; comprueba la detección de desviaciones */
async function probar(clave,avisa){
 const r=await calcularVivo(clave),vistas=new Set(),muestras=[],log=[];
 r.items.forEach(i=>{const k=i.tipo+'|'+i.envio.description;if(i.clase==='sesion'&&i.envio.description&&!vistas.has(k)){vistas.add(k);muestras.push(i)}});
 if(!muestras.length)throw new Error('No hay sesiones con contenido para probar.');
 const nota=r.items.find(i=>i.clase==='nota');if(nota)muestras.push(nota);
 const dia=iso(Date.now()+45*864e5),otro=masDias(dia,1),sello=PRUEBA+Date.now().toString(36),movidas=new Set(),fotos=new Map();
 try{
  for(let n=0;n<muestras.length;n++){
   const m=muestras[n];avisa('Probando '+(n+1)+' de '+muestras.length+'…');
   const en=d=>Object.assign({},m.envio,{name:'PRUEBA AFF (se borra) '+(n+1),start_date_local:d+m.envio.start_date_local.slice(10),external_id:sello+'-'+n},m.clase==='nota'?{end_date_local:masDias(d,1)+'T00:00:00'}:{});
   const envio=en(dia),res=await api(clave,'POST','/events',envio),ruta='/events/'+encodeURIComponent(res.id);
   let leido=await api(clave,'GET',ruta);
   const mal=contrastar(Object.assign({},m,{envio}),leido);
   log.push({fecha:m.fecha,nombre:m.nombre,ok:!mal.length,texto:mal.length?mal.join('; '):'coincide'});
   if(!movidas.has(m.clase)){movidas.add(m.clase);
    const nuevo=en(otro);await api(clave,'PUT',ruta,nuevo);
    const ev=await api(clave,'GET',ruta),mm=contrastar(Object.assign({},m,{envio:nuevo}),ev);
    if(ev&&ev.external_id!==nuevo.external_id)mm.push('se pierde el identificador propio');
    log.push({fecha:m.fecha,nombre:(m.clase==='nota'?'Mover nota':'Mover sesión'),ok:!mm.length,texto:mm.length?mm.join('; '):'coincide'});
    leido=ev}
   if(leido)fotos.set(String(res.id),foto(leido));
   await pausa(250)}
  /* la foto se toma de un evento suelto y se compara con la lista: no debe haber falsos avisos */
  avisa('Comprobando desviaciones…');
  const lista=()=>api(clave,'GET','/events?oldest='+dia+'&newest='+otro);
  const L=(await lista()).filter(e=>fotos.has(String(e.id)));
  const falsos=L.filter(e=>desvio(e,fotos.get(String(e.id))).length);
  log.push({fecha:dia,nombre:'Sin falsos avisos',ok:L.length===fotos.size&&!falsos.length,texto:falsos.length?falsos.length+' con aviso falso ('+desvio(falsos[0],fotos.get(String(falsos[0].id))).join(', ')+')':L.length+' de '+fotos.size+' comparados'});
  if(L.length){const e=L[0],id=String(e.id);
   await api(clave,'PUT','/events/'+encodeURIComponent(id),{name:e.name+' cambiado',external_id:e.external_id});
   const d=desvio((await lista()).find(x=>String(x.id)===id),fotos.get(id));
   log.push({fecha:dia,nombre:'Detecta un cambio',ok:d.includes('nombre'),texto:d.length?'avisa: '+d.join(', '):'no lo detecta'})}
 }finally{
  /* limpieza: solo eventos con el sello de esta u otra prueba */
  avisa('Borrando los eventos de prueba…');let quedan=0;
  try{for(const e of await api(clave,'GET','/events?oldest='+dia+'&newest='+otro)){if(!String(e.external_id||'').startsWith(PRUEBA))continue;
    try{await api(clave,'DELETE','/events/'+encodeURIComponent(e.id))}catch(x){quedan++}}}
  catch(x){quedan=-1}
  if(quedan)log.push({fecha:dia,nombre:'Limpieza incompleta',ok:false,texto:'Borra a mano en Intervals los eventos «PRUEBA AFF» del '+dia+' y el '+otro+'.'});
  registrar({fecha:dia,nombre:'Prueba de escritura',op:'prueba',ok:!quedan&&log.every(l=>l.ok),texto:log.filter(l=>l.ok).length+' correctos, '+log.filter(l=>!l.ok).length+' a revisar'})}
 return log}

/* ---------- interfaz ---------- */
let rev=null,ocupado=false,informe='',reloj=0;
const $=(b,s)=>b.querySelector(s);
const aviso=(b,t,mal)=>{$(b,'.ev-out').innerHTML='<p class="'+(mal?'env-av':'hp-note')+'">'+esc(t)+'</p>'};
function pintaPendientes(){
 const p=document.querySelector('#evCard .ev-pend');if(!p)return;
 let n=null;try{n=pendientes()}catch(e){console.error('AFFENVIAR',e)}
 const t=n==null?'':n?n+(n===1?' cambio pendiente':' cambios pendientes')+' de aplicar en Intervals.':'Sin cambios pendientes desde este dispositivo.';
 if(p.textContent!==t){p.textContent=t;p.className='ev-pend '+(n?'env-av':'hp-note')}}
function pintaLog(b,titulo,log){
 informe=titulo+' · '+new Date().toLocaleString('es-ES')+'\n'+log.map(l=>(l.ok?'OK':'!!')+' '+l.fecha+' · '+l.nombre+' · '+l.texto).join('\n');
 $(b,'.ev-out').innerHTML='<h4>'+esc(titulo)+': '+log.filter(l=>l.ok).length+' correctos, '+log.filter(l=>!l.ok).length+' a revisar</h4>'
  +log.map(l=>'<p class="'+(l.ok?'hp-note':'env-av')+'">'+esc([l.fecha,l.nombre,l.texto].filter(Boolean).join(' · '))+'</p>').join('')
  +'<button type="button" class="hp-btn sm" data-ev="copiar">Copiar resultado</button>'}
function pintaRegistro(b){
 const L=leerRegistro().slice().reverse(),txt=l=>[new Date(l.en).toLocaleString('es-ES'),l.op,l.fecha,l.nombre,l.texto].filter(Boolean).join(' · ');
 informe='Registro de operaciones\n'+L.map(l=>(l.ok?'OK':'!!')+' '+txt(l)).join('\n');
 $(b,'.ev-out').innerHTML=L.length?'<h4>Registro de este dispositivo</h4>'+L.map(l=>'<p class="'+(l.ok?'hp-note':'env-av')+'">'+esc(txt(l))+'</p>').join('')
  +'<button type="button" class="hp-btn sm" data-ev="copiar">Copiar registro</button>':'<p class="hp-note">Todavía no hay operaciones.</p>'}
const casilla=(id,marcada,titulo,detalle,mal)=>'<label class="'+(mal?'env-av':'hp-note')+'" style="display:flex;gap:10px;align-items:flex-start;min-height:44px"><input type="checkbox" data-id="'+esc(id)+'"'+(marcada?' checked':'')+' style="width:20px;height:20px;flex:none"><span>'+esc(titulo)+'<br>'+esc(detalle)+'</span></label>';
const cambiado=x=>'CAMBIADO EN INTERVALS ('+x.desvio.join(', ')+'). ';
function pintaRevision(b,r){
 const env=r.items.filter(i=>i.enviable),prot=r.items.filter(i=>i.fecha<DESDE).length,total=env.length+r.bajas.length;
 const des=env.concat(r.bajas).filter(x=>x.desvio.length).length;
 $(b,'.ev-out').innerHTML='<p class="hp-note">Leído ahora de Intervals. '+total+' cambios · '+r.items.filter(i=>i.estado==='igual').length+' sin cambios'+(prot?' · '+prot+' protegidas (antes del '+DESDE+')':'')+'.</p>'
  +(des?'<p class="env-av">'+des+' cambiados en Intervals desde el último envío. Salen sin marcar: márcalos para aplicar la web, o déjalos sin tocar.</p>':'')
  +env.map(i=>casilla(i.hyId,i.estado!=='dudosa'&&!i.borrada&&!i.desvio.length,i.fecha+(i.hora?' '+i.hora:'')+' · '+i.nombre,
     i.desvio.length?cambiado(i)+'Si la marcas se sobrescribe: '+i.dif.join(' · '):i.borrada?'Se envió y ya no está en Intervals: márcala para recrearla':i.estado==='nueva'?'Se crea':i.estado==='dudosa'?'Sustituiría a «'+i.ev.nombre+'»: márcala solo si es la misma':'Se actualiza: '+i.dif.join(' · '),i.desvio.length)).join('')
  +r.bajas.map(x=>casilla(claveBaja(x),x.clase==='nota'&&!x.desvio.length,x.fecha+' · '+x.nombre,(x.desvio.length?cambiado(x):'')+'Se BORRA: ya no está en el plan'+(x.fecha===hoyISO()?'. Es de HOY: márcala solo si no la has hecho':''),x.desvio.length)).join('')
  +(total?'<button type="button" class="hp-btn pri" data-ev="enviar">Aplicar en Intervals</button>':'<p class="hp-note">No hay nada que aplicar.</p>')}
/* v250 */
async function releer(b){
 const D=window.AFFDIRECTO;if(!D)return;
 const p=document.createElement('p');p.setAttribute('role','status');const pon=(t,mal)=>{p.className=mal?'env-av':'hp-note';p.textContent=t};
 pon('Actualizando la web con Intervals…');const h=$(b,'.ev-out h4');if(h)h.after(p);else $(b,'.ev-out').prepend(p);
 try{const t0=Date.now();await D.leer(true,1);const s=D.estado();
  if(s.err||s.sinClave||s.mala||!(s.ts>=t0))throw new Error(s.err||'sin lectura');
  pon('Web actualizada con Intervals. Nutrición rehace los días automáticos.')}
 catch(e){console.error('AFFENVIAR · releer',e);pon('La web no se ha podido actualizar con Intervals. Pulsa actualizar en Inicio.',true)}}
async function accion(b,a,boton){
 if(a==='copiar'){try{await navigator.clipboard.writeText(informe);boton.textContent='Copiado'}catch(e){const t=document.createElement('textarea');t.value=informe;t.className='env-txt';boton.after(t);t.select()}return}
 if(ocupado)return;ocupado=true;
 try{
  if(a==='registro')pintaRegistro(b);
  else if(a==='guardar'){const i=$(b,'.ev-key'),v=i.value.trim();if(!v)throw new Error('Escribe la clave.');
   aviso(b,'Comprobando la clave…');await api(v,'GET','/events?oldest='+hoyISO()+'&newest='+hoyISO());i.value='';
   let nota='Clave correcta y guardada en este dispositivo.';try{await guardarClave(v)}catch(e){memoria=v;nota='Clave correcta. No se ha podido guardar: valdrá hasta que cierres la web.'}
   await estadoClave(b);aviso(b,nota)}
  else if(a==='olvidar'){await olvidarClave();rev=null;await estadoClave(b);aviso(b,'Clave borrada de este dispositivo.')}
  else{const k=await leerClave();if(!k)throw new Error('Guarda primero la clave.');
   if(a==='revisar'){rev=null;aviso(b,'Leyendo Intervals…');const r=await calcularVivo(k);rev=firmas(r);pintaRevision(b,r)}
   else if(a==='probar'){if(!confirm('Se crearán en Intervals eventos «PRUEBA AFF» a 45 días vista, se moverán y se borrarán al terminar. No se toca ningún evento tuyo. ¿Continuar?'))return;
    pintaLog(b,'Prueba de escritura',await probar(k,t=>aviso(b,t)))}
   else if(a==='enviar'){const L=Array.from(b.querySelectorAll('.ev-out input:checked')).map(x=>x.dataset.id),ids=new Set(L),del=L.filter(x=>x.startsWith('del:')).length;
    if(!ids.size)throw new Error('No hay ninguna marcada. Vuelve a revisar.');
    if(!confirm('Se van a escribir '+(ids.size-del)+' eventos y BORRAR '+del+' en Intervals. El borrado no se puede deshacer. ¿Continuar?'))return;
    const vistos=rev||new Map();rev=null;const log=await enviar(k,ids,vistos,t=>aviso(b,t));pintaLog(b,'Envío',log);await releer(b)}}
 }catch(e){console.error('AFFENVIAR',e);aviso(b,e.message,true)}
 finally{ocupado=false;pintaPendientes()}}
async function estadoClave(b){
 const hay=!!(await leerClave());
 $(b,'.ev-cl').innerHTML=(hay?'<p class="hp-note">Clave guardada en este dispositivo.</p><div class="hp-row"><button type="button" class="hp-btn pri" data-ev="revisar">Revisar cambios</button> <button type="button" class="hp-btn sm" data-ev="probar">Prueba de escritura</button> <button type="button" class="hp-btn sm" data-ev="olvidar">Borrar clave</button></div>'
  :'<label class="hp-note">Clave de la API de Intervals (Settings › Developer Settings)<input type="password" class="ev-key" autocomplete="off" spellcheck="false" style="width:100%;min-height:44px"></label><button type="button" class="hp-btn pri" data-ev="guardar">Comprobar y guardar</button>')
  +' <button type="button" class="hp-btn sm" data-ev="registro">Registro</button>'}
function montar(){
 clearTimeout(reloj);reloj=setTimeout(pintaPendientes,400);
 const ref=document.getElementById('envCard')||document.getElementById('cpOutput');
 if(!ref||document.getElementById('evCard')||!ciclo()||!window.AFFENVIO)return;
 const b=document.createElement('div');b.id='evCard';b.className='card env-card';
 b.innerHTML='<h2>Enviar a Intervals</h2><p class="hp-note">Escribe solo lo que confirmes, desde el '+DESDE+'. Solo borra eventos creados por la web.</p><p class="ev-pend hp-note"></p><div class="ev-cl"></div><div class="ev-out"></div>';
 b.addEventListener('click',e=>{const t=e.target.closest('[data-ev]');if(t)accion(b,t.dataset.ev,t)});
 ref.after(b);estadoClave(b)}
window.AFFENVIAR={aCal,contrastar,calcularVivo,cambios,pendientes,enviar,probar,firmas,foto,desvio,registro:leerRegistro,leer,ponerClave,DESDE,version:'v277'};
const root=typeof document!=='undefined'&&document.getElementById('plannerRoot');
if(root){new MutationObserver(montar).observe(root,{childList:true,subtree:true});['aff-horas','aff-turnos'].forEach(t=>document.addEventListener(t,montar));montar()}
}catch(e){try{console.error('AFFENVIAR (aff-enviar.js)',e)}catch(x){}}})();
