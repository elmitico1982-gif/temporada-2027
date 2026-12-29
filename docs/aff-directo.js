/* AFF · aff-directo.js (v250) · Lectura directa de Intervals: la noche al despertar y la salida al acabar, sin esperar a la Action
   Va justo DESPUÉS de aff-cifra.js (envuelve su window.fetch) y ANTES de los demás.
   - Pide a Intervals (solo GET, con AFFENVIAR.leer y la clave de este dispositivo) bienestar y actividades de AYER y HOY, los intervalos de las salidas de 20 min o más
     y (v250) las sesiones previstas y notas desde ayer hasta el final del ciclo (mínimo 16 días, máximo 60): Nutrición se ajusta sin esperar a la Action.
   - Lo leído se convierte al mismo formato que sync_intervals.py y se superpone a datos/calendario, temporada y bienestar.json cada vez que un módulo los pide:
     así todos los módulos ven lo mismo, sin cambiarlos. No se escribe nada en Intervals ni en el repositorio.
   - Si la Action se ha ejecutado después de la lectura (datos/estado.json), manda la Action.
   - Cuándo: al abrir y al volver a la web si han pasado 10 min (1 min si falta la noche o falló), y con el botón de Inicio.
   - Inicio: una línea bajo el saludo. NO cambia lo que enseña Inicio: siguen las medias de 7 días. Los valores del día van a Bienestar, como siempre.
   - Guarda «affdirecto-v1» (sin «aff-» a propósito: no entra en la copia ni en la sincronización). Nunca guarda la clave.
   Para desactivarlo: quitar sus dos líneas de index.html (.js y .css).
   API: window.AFFDIRECTO { leer(manual, nueva), estado(), sinBici(fecha), conv, version }. nueva = 1: si ya hay una lectura en marcha, espera y lee otra vez. */
(function(){try{
if(window.AFFDIRECTO)return;
const KEY='affdirecto-v1',CADA=6e5,PRONTO=6e4,INT_MIN=1200,http=/^https?:$/.test(location.protocol);
const $=i=>document.getElementById(i);
const iso=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hoy=()=>iso(Date.now()),mas=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const hm=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'numeric',minute:'2-digit'});
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* G = {auto, ts, desde, hasta, fin, act, ev, notas, plan, wel, rec:{noche,salida}} */
let G={};try{const q=JSON.parse(localStorage.getItem(KEY)||'{}');if(q&&typeof q==='object'&&!Array.isArray(q))G=q}catch(e){}
const guarda=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
const ST={leyendo:null,intento:0,err:null,sinClave:false,mala:false,flash:0,gen:null};

/* ---------- conversión: la misma que sync_intervals.py ---------- */
const num=v=>{if(v==null||v==='')return null;const n=Number(v);return Number.isFinite(n)?n:null};
/* redondeo de Python (mitades exactas, al par) */
function r(v,n){if(v==null)return null;const x=Number(v);if(!Number.isFinite(x))return null;n=n||0;const p=10**n,m=x*p;
 if(Math.abs(m%1)===.5&&(x*1024)%1===0){const f=Math.floor(m);return(f%2===0?f:f+1)/p}
 return Number(x.toFixed(n))}
const TIPOS={Ride:'bici',VirtualRide:'bici',GravelRide:'bici',MountainBikeRide:'bici',EBikeRide:'bici',Handcycle:'bici',WeightTraining:'fuerza',Workout:'fuerza',Crossfit:'fuerza',Walk:'caminata',Hike:'caminata'};
const FZ=/(gimnasio|fuerza|strength|gym|pesas|sesión\s+\d+)/i;
const corta=(s,n)=>Array.from(String(s||'')).slice(0,n).join('');
const txt=v=>v==null||v===''?null:String(v);
const HO=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const horaA=a=>{const h=String(a.start_date_local||'').slice(11,16);return HO.test(h)?h:null};
const horaE=e=>{const h=String(e.start_date_local||'').slice(11,16);return /^\d{2}:\d{2}$/.test(h)&&h!=='00:00'?h:null};
const fechaE=e=>String(e.start_date_local||e.start_date||'').slice(0,10);
const cat=e=>String(e.category||'').toUpperCase();
const notaFz=e=>cat(e)==='NOTE'&&FZ.test((e.name||'')+' '+(e.description||''));
function actividad(a,plan){
 let zp=null;const zt=a.icu_zone_times;
 if(Array.isArray(zt)){const m={};zt.forEach(z=>{m[z.id]=z.secs});const z=[1,2,3,4,5,6,7].map(i=>m['Z'+i]==null?null:m['Z'+i]);if(z.some(v=>v!=null))zp=z}
 const o={id:String(a.id),fecha:a.start_date_local.slice(0,10),hora:horaA(a),rodillo:a.trainer||a.type==='VirtualRide'?1:0,nombre:corta(a.name,30),
  tipo:TIPOS[a.type]||String(a.type||'otro').toLowerCase(),subtipo:a.sub_type==null?null:a.sub_type,segundos:r(a.moving_time),km:a.distance?r(a.distance/1000,2):null,
  pot_media:r(a.icu_average_watts),pot_norm:r(a.icu_weighted_avg_watts),fc_media:r(a.average_heartrate),temp:r(a.average_temp,1),desnivel:r(a.total_elevation_gain),
  if:a.icu_intensity!=null?r(a.icu_intensity/100,2):null,tss:r(a.icu_training_load),ef:r(a.icu_efficiency_factor,2),pw_hr:r(a.decoupling,1)};
 const p=plan[String(a.id)];if(p){o.tss_plan=r(p.icu_training_load);o.segundos_plan=r(p.moving_time)}
 o.sensaciones=a.feel==null?null:a.feel;o.rpe=r(a.icu_rpe);o.ftp=r(a.icu_ftp);o.zonas_pot=zp;
 o.zonas_fc=Array.isArray(a.icu_hr_zone_times)&&a.icu_hr_zone_times.length?a.icu_hr_zone_times:null;
 return o}
function intervalos(d){
 return((d&&Array.isArray(d.icu_intervals)&&d.icu_intervals)||[]).filter(x=>x&&typeof x==='object'&&num(x.moving_time)!=null&&num(x.moving_time)>=60&&num(x.average_watts)!=null)
  .map(x=>{const i=num(x.intensity);return{ini:r(x.start_index),s:r(x.moving_time),w:r(x.average_watts),np:r(x.weighted_average_watts),fc:r(x.average_heartrate),if:i==null?null:r(i/100,2),dec:r(x.decoupling,1)}})
  .sort((a,b)=>(a.ini==null)-(b.ini==null)||(a.ini||0)-(b.ini||0))}
function zona(w,zt){
 if(!w)return null;
 let a=num(w.start!=null?w.start:w.value),b=num(w.end!=null?w.end:w.value);if(a==null&&b==null)return null;if(a==null)a=b;if(b==null)b=a;
 const m=(a+b)/2,u=String(w.units||'').toLowerCase(),Z=zt.filter(z=>z&&typeof z==='object'&&num(z.zone)>=1&&num(z.zone)<=7);
 if(u==='power_zone')return Math.max(1,Math.min(7,Math.floor(m+.5)));
 if(u==='%ftp'){
  for(const z of Z){const q=/^\s*([\d.]+)%\s*[-–]\s*([\d.]+)%/.exec(String(z.percentRange||''));if(q&&+q[1]-.01<=m&&m<=+q[2]+.01)return Math.trunc(num(z.zone))}
  const i=[56,75,88,95,106,121].findIndex(x=>m<=x);return i<0?7:i+1}
 if(u==='w'||u==='watts')for(const z of Z){const lo=num(z.minWatts),hi=num(z.maxWatts);if(lo!=null&&hi!=null&&lo-.01<=m&&m<=hi+.01)return Math.trunc(num(z.zone))}
 return null}
function bloques(e){
 const wd=e.workout_doc||{},zt=Array.isArray(wd.zoneTimes)?wd.zoneTimes:[],out=[];
 (function anda(L){(Array.isArray(L)?L:[]).forEach(s=>{if(!s||typeof s!=='object')return;
  if(Array.isArray(s.steps)&&s.steps.length){const n=Math.max(1,Math.min(30,Math.trunc(num(s.reps)||1)));for(let i=0;i<n;i++)anda(s.steps);return}
  const t=num(s.duration);if(t==null||t<=0)return;const z=zona(s.power,zt);if(z)out.push({segundos:Math.trunc(t),zona:z})})})(wd.steps);
 return[out,String(e.description||'').split(/\r?\n/).map(x=>x.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean)]}
function carga(e){
 const wd=e.workout_doc||{},d=num(e.moving_time),i=num(e.icu_intensity),t=num(e.icu_training_load);
 return{segundos:r(d!=null?d:num(wd.duration)),if:i==null?null:r(i>3?i/100:i,2),tss:r(t!=null?t:num(e.load_target))}}
function planificada(e,td){
 const f=fechaE(e);if(!f||f<td||e.hide_from_athlete||e.paired_activity_id||(cat(e)!=='WORKOUT'&&!notaFz(e)))return null;
 const b=bloques(e);return Object.assign({id:txt(e.id),external_id:txt(e.external_id),fecha:f,hora:horaE(e),nombre:String(e.name||'Entrenamiento')},carga(e),{bloques:b[0],pasos:b[1]})}
function evento(e,acts){
 const f=fechaE(e),nota=cat(e)==='NOTE';if(!f||e.hide_from_athlete||(cat(e)!=='WORKOUT'&&!notaFz(e)))return null;
 const tipo=nota?'fuerza':(TIPOS[e.type]||'bici');if(tipo!=='bici'&&tipo!=='fuerza')return null;
 const pid=e.paired_activity_id,a=pid?acts[String(pid)]:null;
 return Object.assign({id:txt(e.id),external_id:txt(e.external_id),fecha:f,hora:horaE(e),nombre:corta(e.name||'Entrenamiento',60)},carga(e),
  {tipo,nota:nota?1:0,emparejada:pid?1:0,act:a?{fecha:a.fecha,segundos:a.segundos,tss:a.tss,if:a.if,nombre:a.nombre}:null})}
function nota(e){
 const f=fechaE(e);if(cat(e)!=='NOTE'||e.hide_from_athlete||!f)return null;
 return{id:txt(e.id),external_id:txt(e.external_id),fecha:f,fin:String(e.end_date_local||e.end_date||'').slice(0,10)||null,nombre:corta(e.name,60),texto:corta(e.description,400),en_eventos:notaFz(e)?1:0}}
function dia(w){
 return{fecha:w.id,hrv:w.hrv==null?null:w.hrv,fc_reposo:w.restingHR==null?null:w.restingHR,sueno_h:w.sleepSecs?r(w.sleepSecs/3600,1):null,peso:w.weight==null?null:w.weight,
  pasos:num(w.steps)!=null?r(w.steps):null,fatiga:num(w.fatigue)!=null?r(w.fatigue):null}}
function convertir(A,E,W,td){
 const plan={},ids={};E.forEach(e=>{if(e.paired_activity_id)plan[String(e.paired_activity_id)]=e});
 const vis={},act=A.filter(a=>a&&a.start_date_local&&!vis[a.id]&&(vis[a.id]=1)).sort((a,b)=>a.start_date_local<b.start_date_local?-1:a.start_date_local>b.start_date_local?1:0).map(a=>actividad(a,plan));
 act.forEach(a=>{ids[a.id]=a});
 return{act,plan:E.map(e=>planificada(e,td)).filter(Boolean),ev:E.map(e=>evento(e,ids)).filter(Boolean),notas:E.map(nota).filter(Boolean),
  wel:W.filter(w=>w&&w.id).map(w=>({d:dia(w),c:w.ctl!=null&&w.atl!=null?{fecha:w.id,ctl:r(w.ctl,1),atl:r(w.atl,1)}:null}))}}

/* ---------- superposición sobre los archivos de la Action ---------- */
const FICH={calendario:'cal',temporada:'t3',bienestar:'wel'},CMP=(a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0;
function superponer(n,j){
 if(!j||j.tipo!==n||!G.ts||!G.desde)return j;
 const a=G.desde,b=G.hasta,fin=G.fin||b,td=hoy(),sale=x=>x&&(String(x.fecha)<a||String(x.fecha)>b),des=String(j.desde||''),ini=x=>x.fecha>=des;
 const junta=(L,N,f)=>(Array.isArray(L)?L:[]).filter(f||sale).concat(N.filter(ini)).sort(CMP),o=Object.assign({},j);
 if(String(o.actualizado||'')<b)o.actualizado=b;
 if(String(o.hasta||'')<b)o.hasta=b;
 if(n==='calendario'){
  const pa={},pe={},saleP=x=>x&&(String(x.fecha)<a||String(x.fecha)>fin); /* v250: lo previsto se releyó hasta fin */
  (j.actividades||[]).forEach(x=>{if(x&&x.id)pa[x.id]=x});(j.eventos||[]).forEach(x=>{if(x&&x.id)pe[x.id]=x});
  o.actividades=junta(j.actividades,G.act.map(x=>{const p=pa[x.id],y=Object.assign({},x);if(!p)return y;
   if(!Array.isArray(y.intervalos)&&Array.isArray(p.intervalos))y.intervalos=p.intervalos;
   if(y.tss_plan===undefined&&p.tss_plan!==undefined){y.tss_plan=p.tss_plan;y.segundos_plan=p.segundos_plan}return y}));
  o.eventos=junta(j.eventos,G.ev.map(x=>x.emparejada&&!x.act&&pe[x.id]&&pe[x.id].act?Object.assign({},x,{act:pe[x.id].act}):x),saleP);
  o.notas=junta(j.notas,G.notas,saleP);
  o.planificadas=junta(j.planificadas,G.plan,saleP).filter(x=>x.fecha>=td);
  /* los módulos descartan lo posterior a «hasta» */
  o.planificadas.concat(o.eventos).forEach(x=>{if(x.fecha>o.hasta)o.hasta=x.fecha})}
 else if(n==='temporada'){
  const c=G.wel.map(x=>x.c).filter(Boolean),t={};c.forEach(x=>{t[x.fecha]=1});
  o.ctl_atl=(j.ctl_atl||[]).filter(x=>x&&!t[x.fecha]).concat(c.filter(ini)).sort(CMP);
  o.actividades=junta(j.actividades,G.act.map(x=>x.tipo==='bici'?{fecha:x.fecha,tipo:x.tipo,km:x.km,segundos:x.segundos,desnivel:x.desnivel,tss:x.tss}:{fecha:x.fecha,tipo:x.tipo,segundos:x.segundos}))}
 else{
  const d=G.wel.map(x=>x.d).filter(x=>Object.keys(x).some(k=>k!=='fecha'&&x[k]!=null)),t={};d.forEach(x=>{t[x.fecha]=1});
  o.datos=(j.datos||[]).filter(x=>x&&!t[x.fecha]).concat(d.filter(ini)).sort(CMP)}
 return o}
const f1=window.fetch,dir=new URL('datos/',document.baseURI).href;
let EST=null,ESTAT=0;const ULT={};
/* hora de la última Action: una consulta por minuto como mucho */
function generado(){
 if(EST&&Date.now()-ESTAT<6e4)return EST;ESTAT=Date.now();
 return EST=f1.call(window,'datos/estado.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(j=>{const t=j?Date.parse(j.generado):NaN;return ST.gen=Number.isFinite(t)?t:ST.gen}).catch(()=>ST.gen)}
if(http&&typeof f1==='function')window.fetch=function(q){
 const p=f1.apply(window,arguments);let u='';try{u=new URL(typeof q==='string'?q:(q&&q.url)||String(q),document.baseURI).href}catch(e){}
 const m=u.indexOf(dir)===0&&/^(calendario|temporada|bienestar)\.json$/.exec(u.slice(dir.length).split('?')[0]);
 if(!m)return p;
 return p.then(x=>{if(!x.ok)return x;
  return Promise.all([x.text(),G.ts?generado():null]).then(([t,g])=>{
   if(G.ts&&!(g>G.ts))try{t=JSON.stringify(superponer(m[1],JSON.parse(t)))}catch(e){console.error('Lectura directa',e)}
   if(!(window.AFFLOAD&&AFFLOAD.done))ULT[m[1]]=t;
   return new Response(t,{status:200,headers:{'Content-Type':'application/json'}})})})};

/* ---------- lectura ---------- */
const noche=()=>{const x=(G.wel||[]).find(w=>w.d.fecha===hoy());return!!x&&(x.d.hrv!=null||x.d.fc_reposo!=null||x.d.sueno_h!=null)};
const hechas=()=>(G.act||[]).filter(a=>a.fecha===hoy()&&(a.tipo==='bici'||a.tipo==='fuerza'));
const leidoHoy=()=>!!G.ts&&G.hasta===hoy();
/* de madrugada, o volviendo del turno de noche, no se espera el dato de sueño (mismo corte que el chequeo) */
function espera(){const h=new Date().getHours();let n=false;try{n=!!window.AFFTURN&&AFFTURN.get(mas(hoy(),-1))==='N'}catch(e){}return h<(n?11:4)}
const falta=()=>leidoHoy()&&!noche()&&!hechas().length&&!espera();
/* v250: hasta dónde se releen las sesiones previstas: final del ciclo del Planificador, entre 16 y 60 días */
function finPlan(td){
 let f='';try{const c=AFFP.getState().generated,w=c&&c.weeks;f=c&&(c.end||w&&w.length&&w[w.length-1].days.slice(-1)[0].date)||''}catch(e){}
 const lo=mas(td,16),hi=mas(td,60);return !/^\d{4}-\d{2}-\d{2}$/.test(f)||f<lo?lo:f>hi?hi:f}
async function pedir(){
 const L=AFFENVIAR.leer,td=hoy(),d0=mas(td,-1),fin=finPlan(td),q='?oldest='+d0+'&newest=';
 const [W,A,E]=await Promise.all([L('/wellness'+q+td),L('/activities'+q+td),L('/events'+q+fin)]);
 if(![W,A,E].every(Array.isArray))throw new Error('Intervals ha dado una respuesta que no se entiende.');
 const c=convertir(A,E,W,td),prev={};(G.act||[]).forEach(a=>{prev[a.id]=a});
 for(const a of c.act){if(a.tipo!=='bici'||(a.segundos||0)<INT_MIN)continue;const p=prev[a.id];
  if(p&&Array.isArray(p.intervalos)&&p.intervalos.length&&p.segundos===a.segundos&&p.tss===a.tss&&p.ftp===a.ftp){a.intervalos=p.intervalos;continue}
  try{a.intervalos=intervalos(await L('/activity/'+encodeURIComponent(a.id)+'/intervals'))}catch(e){}}
 const ts=Date.now(),rec=G.hasta===td&&G.rec||{};
 G=Object.assign({auto:G.auto},c,{ts,desde:d0,hasta:td,fin,rec});
 if(noche()&&!rec.noche)rec.noche=ts;
 const h=hechas();if(h.length&&rec.n!==h.length){rec.n=h.length;rec.salida=ts}
 guarda()}
/* espera a que se suelte el campo que se esté rellenando: aplicar redibuja las pantallas */
const escribiendo=()=>{const a=document.activeElement;return!!a&&(a.isContentEditable||/^(TEXTAREA|SELECT)$/.test(a.tagName)||(a.tagName==='INPUT'&&!/^(button|checkbox|radio|range|file)$/.test(a.type)))};
const libre=()=>new Promise(ok=>{(function mira(){if(!escribiendo())ok();else setTimeout(mira,1000)})()});
async function aplicar(){
 const L=[];
 for(const n of Object.keys(FICH)){const x=await window.fetch('datos/'+n+'.json',{cache:'no-store'}).catch(()=>null);if(x&&x.ok){const t=await x.text();if(t!==ULT[n])L.push([n,t])}}
 if(!L.length)return;
 await libre();
 L.forEach(([n,t])=>{window.loadFile(FICH[n],t);ULT[n]=t});
 document.dispatchEvent(new CustomEvent('aff-directo'))}
const arranque=()=>new Promise(ok=>{const t0=Date.now();(function mira(){if((window.AFFLOAD&&AFFLOAD.done)||Date.now()-t0>15e3)ok();else setTimeout(mira,150)})()});
function leer(manual,nueva){
 if(!http||!window.AFFENVIAR||!AFFENVIAR.leer)return Promise.resolve();
 if(ST.leyendo)return nueva?ST.leyendo.then(()=>leer(manual)):ST.leyendo;
 ST.intento=Date.now();
 ST.leyendo=(async()=>{
  try{await arranque();await pedir();ST.err=null;ST.sinClave=ST.mala=false;if(manual)ST.flash=Date.now();
   try{await aplicar()}catch(e){console.error('Lectura directa',e);ST.err='Datos leídos, pero no se han podido cargar. Recarga la web.'}}
  catch(e){ST.sinClave=!!(e&&e.sinClave);ST.mala=!!(e&&(e.status===401||e.status===403));ST.err=ST.sinClave||ST.mala?null:(e&&e.message)||'No se ha podido leer Intervals.'}
  ST.leyendo=null;pinta();if(ST.flash)setTimeout(()=>{ST.flash=0;pinta()},4000)})();
 pinta();return ST.leyendo}
function auto(){
 if(G.auto===false||document.hidden)return pinta();
 const d=Date.now()-ST.intento,ya=Date.now()-(leidoHoy()?G.ts:0);
 if(ST.sinClave||((ST.err||falta())?d>=PRONTO:ya>=CADA&&d>=PRONTO))leer();else pinta()}

/* ---------- Inicio: la línea ---------- */
const GIRO='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/></svg>';
function linea(){
 const rec=G.rec||{};
 if(ST.leyendo)return['','<b>Leyendo Intervals…</b>','gira'];
 if(ST.sinClave)return['av','<b>Falta la clave de Intervals</b> en este dispositivo.','clave'];
 if(ST.mala)return['av','<b>Intervals rechaza la clave.</b> Revísala en Settings.','clave'];
 if(ST.err)return['av','<b>'+esc(ST.err)+'</b> Ves lo último guardado.'];
 if(!leidoHoy())return['nd','<b>Sin leer hoy.</b> Toca para actualizar.'];
 if(ST.flash)return['','<b>Actualizado</b> · '+hm(G.ts)];
 const h=hechas();
 if(h.length)return['','<b>'+(h.some(a=>a.tipo==='bici')?'Salida recibida':'Entrenamiento recibido')+'</b> · '+hm(rec.salida||G.ts)];
 if(noche())return['','<b>Datos de esta noche</b> · '+hm(rec.noche||G.ts)];
 if(falta())return['av','<b>Falta la noche en Intervals.</b> Abre Garmin Connect y actualiza.'];
 return['nd','<b>Intervals leído</b> · '+hm(G.ts)]}
function pinta(){try{
 const ini=$('ini');if(!http||!ini)return;
 let e=$('ivd');
 if(!e){e=document.createElement('div');e.id='ivd';e.innerHTML='<i aria-hidden="true"></i><span aria-live="polite"></span><button type="button"></button>';ini.before(e);
  e.querySelector('button').addEventListener('click',()=>{if(ST.sinClave||ST.mala)irClave();else leer(true)})}
 const L=linea(),b=e.querySelector('button'),s=e.querySelector('span'),c=L[2]==='clave';
 e.className=L[0]+(L[2]==='gira'?' gira':'');if(s.innerHTML!==L[1])s.innerHTML=L[1];
 b.className=c?'t':'';b.setAttribute('aria-label',c?'Poner la clave en Settings':'Actualizar ahora');b.innerHTML=c?'Poner':GIRO;
 tarjeta()}catch(x){console.error('Lectura directa',x)}}
function irClave(){try{AFFNAV.go(8,'datos');const c=$('ivCard');if(c)c.scrollIntoView({block:'start'});const i=$('ivK');if(i)i.focus()}catch(e){console.error('Lectura directa',e)}}

/* ---------- Settings › Datos: la tarjeta ---------- */
let MSG='',OCU=false;
const cuando=t=>{if(!t)return'—';const d=iso(t),h=hm(t);return d===hoy()?'Hoy, '+h:d===mas(hoy(),-1)?'Ayer, '+h:new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})+', '+h};
function tarjeta(){
 const p=$('p8');if(!p)return;
 let c=$('ivCard');
 if(!c){const ref=p.querySelector('.st-c[data-st="datos"]');if(!ref)return;c=document.createElement('div');c.id='ivCard';c.className='card st-c';c.dataset.st='datos';ref.before(c);
  c.innerHTML='<div class="st-h"><h2 class="st-t">Conexión directa con Intervals</h2><p class="st-sub">Lee ayer, hoy y las sesiones previstas del ciclo sin esperar a la Action</p></div><div class="iv-r"></div><div class="iv-k" hidden><label for="ivK">Clave de la API (Intervals › Settings › Developer Settings)</label><input type="password" id="ivK" autocomplete="off" spellcheck="false"><button type="button" class="iv-b" data-iv="clave">Comprobar y guardar</button></div><div class="iv-a"><button type="button" class="iv-b s" data-iv="leer">Leer ahora</button></div><p class="iv-m" role="status"></p>';
  c.addEventListener('click',accion)}
 const sin=ST.sinClave||ST.mala,k=ST.mala?'Rechazada':ST.sinClave?'Falta':G.ts||ST.intento&&!ST.leyendo?'Guardada':'Sin comprobar',fila=(a,b,cl)=>'<div><span>'+a+'</span><b'+(cl?' class="'+cl+'"':'')+'>'+b+'</b></div>';
 const h=fila('Clave en este dispositivo',k,sin?'mal':k==='Guardada'?'ok':'')
  +'<div><span id="ivAl">Actualizar al abrir la web</span><button type="button" class="iv-s" data-iv="auto" role="switch" aria-labelledby="ivAl" aria-checked="'+(G.auto!==false)+'">'+(G.auto!==false?'Sí':'No')+'</button></div>'
  +fila('Última lectura directa',cuando(G.ts))+fila('Última descarga de la Action',cuando(ST.gen));
 const R=c.querySelector('.iv-r');if(R.innerHTML!==h&&R.dataset.h!==h){const f=document.activeElement&&document.activeElement.dataset.iv==='auto'&&R.contains(document.activeElement);R.innerHTML=h;R.dataset.h=h;if(f)R.querySelector('[data-iv="auto"]').focus()}
 c.querySelector('.iv-k').hidden=!sin;c.querySelector('.iv-a').hidden=sin;
 const m=MSG||(ST.leyendo?'Leyendo Intervals…':ST.err||'');const M=c.querySelector('.iv-m');if(M.textContent!==m)M.textContent=m}
async function accion(e){
 const b=e.target.closest('[data-iv]');if(!b||OCU)return;const a=b.dataset.iv;
 if(a==='auto'){G.auto=G.auto===false;guarda();pinta();if(G.auto)auto();return}
 OCU=true;
 try{
  if(a==='clave'){const i=$('ivK');MSG='Comprobando la clave…';tarjeta();await AFFENVIAR.ponerClave(i.value);i.value='';ST.sinClave=ST.mala=false}
  MSG='';await leer(true);if(!ST.err&&!ST.sinClave&&!ST.mala)MSG='Leído a las '+hm(G.ts)+'.'}
 catch(x){MSG=(x&&x.message)||'No se ha podido comprobar la clave.'}
 finally{OCU=false;tarjeta();setTimeout(()=>{MSG='';tarjeta()},6000)}}

/* ---------- arranque ---------- */
function empieza(){
 if(!http)return;
 generado().then(tarjeta);auto();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(auto,300)});
 window.addEventListener('online',auto);
 document.addEventListener('aff-view',e=>{const n=e.detail&&e.detail.n;if(n===8)generado().then(tarjeta);if(n===9||n===8)auto()})}
/* v250: true solo si se ha leído hoy y ese día (hoy) no hay bici prevista ni hecha: la sesión se ha quitado o movido */
const sinBici=k=>leidoHoy()&&k===G.hasta&&!(G.ev||[]).concat(G.act||[]).some(x=>x.fecha===k&&x.tipo==='bici');
window.AFFDIRECTO={leer,sinBici,estado:()=>Object.assign({},ST,{ts:G.ts,linea:linea()}),conv:{convertir,intervalos,superponer,r},version:'v250'};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',empieza);else empieza();
}catch(e){try{console.error('Lectura directa (aff-directo.js)',e)}catch(x){}}})();
