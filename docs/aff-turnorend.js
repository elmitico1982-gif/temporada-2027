/* AFF · aff-turnorend.js (v217) · Rendimiento según el turno (Bienestar › Por turno, tarjeta plegada). Cola nº 8 (E5).
   SOLO LECTURA sobre el entrenamiento: no coloca ni mueve sesiones, no cambia la Preparación diaria, el Planificador ni Bienestar; no escribe en Intervals.
   Lee: datos/calendario.json (actividades y eventos; con «hora» y «rodillo» desde sync_intervals.py v217), AFFTURN (turnos) y AFFPROG.comparable (filtro Z2 de Progresión).
   Guarda 'aff-turnorend-v1' = {v:1, s:{idActividad:línea}, p:{fecha:{d,ok,u}}}: una línea por salida y una por día con bici prevista ({x:1} = retirada). Entra en copia, sincronización y cierre.
   - Se recalculan solo las líneas de la temporada en curso; las anteriores quedan como están (así sobreviven al cierre).
   - Línea: f fecha, d tipo de día, a turno del día anterior, s tipo de sesión, h hora, r rodillo, c cumplimiento %, rpe, z Z2 comparable, ef, dc, de (% frente a referencia), dd (pp),
     u fecha de los datos con que cambió por última vez.
   - Referencia de EF y desacople: Z2 comparables de días libres a ±28 días, sin la propia salida, mínimo 3. Sin referencia, la salida no entra en la comparación.
   - Se señala solo si la mediana supera el margen y al menos 4 de cada 5 salidas van en el mismo sentido.
   API: window.AFFTREND { version, cfg, construir, celda, unir, render, datos }. Quitar: su línea y la del CSS en index.html. */
(function(){try{
if(window.AFFTREND)return;

const CFG={MIN:5,REF_DIAS:28,REF_MIN:3,EF:3,DC:2,CUM:10,SENTIDO:[4,5],LARGA_S:10800};
const KEY='aff-turnorend-v1';
const CALIDAD=/\bSS\b|sweet\s*spot|torque|umbral|threshold|vo2/i;
const TIPOS=[['D','Libre','L','#047857'],['M','Mañana','M','#8a6420'],['T','Tarde','T','#b04a2e'],['N1','Noche 1.ª','N','#4b4bc0'],['S','Noche seguida','N','#33338f'],['P','Tras noche','L','#66665f']];
const TURNO={M:'Mañana',T:'Tarde',N:'Noche',D:'Libre'};
const ISO=/^\d{4}-\d{2}-\d{2}$/,DAY=864e5;
const uOf=s=>Date.parse(s+'T00:00:00Z'),addD=(s,n)=>new Date(uOf(s)+n*DAY).toISOString().slice(0,10);
const hoyISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const num=v=>v==null||v===''||!isFinite(+v)?null:+v;
const red=(x,d)=>{const k=Math.pow(10,d);return Math.round(x*k)/k};
const med=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const vacio=()=>({v:1,s:{},p:{}});
const esStore=o=>!!o&&o.v===1&&o.s&&typeof o.s==='object'&&o.p&&typeof o.p==='object';
/* texto estable (claves ordenadas): solo se escribe si cambia algo */
const canon=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}'):JSON.stringify(v);
const sinU=o=>{const c=Object.assign({},o);delete c.u;return canon(c)};

/* ---------- líneas ---------- */
/* ctx = {season, hoy, hayTurnos, cat(iso), turno(iso), comparable(x)} */
function construir(prev,cal,ctx){
 const S=vacio(),out={store:S,sinTurno:0};
 if(esStore(prev)){Object.assign(S.s,prev.s);Object.assign(S.p,prev.p)}
 if(!ctx.hayTurnos||!cal||!Array.isArray(cal.actividades)||!ISO.test(String(cal.desde||'')))return out;
 const lo=ctx.season&&ctx.season>cal.desde?ctx.season:cal.desde,u=ISO.test(String(cal.actualizado||''))?cal.actualizado:ctx.hoy;
 const evs=(Array.isArray(cal.eventos)?cal.eventos:[]).filter(e=>e&&e.tipo==='bici'&&ISO.test(String(e.fecha||'')));
 const nomEv={};evs.forEach(e=>{if(e.act!=null)nomEv[String(e.act)]=String(e.nombre||'')});
 const bici=cal.actividades.filter(a=>a&&a.tipo==='bici'&&a.id!=null&&ISO.test(String(a.fecha||'')));
 const cur={},diaBici={};
 bici.forEach(a=>{
  diaBici[a.fecha]=1;
  if(a.fecha<lo)return;
  const d=ctx.cat(a.fecha);if(!d){out.sinTurno++;return}
  const id=String(a.id),seg=num(a.segundos),tss=num(a.tss),tp=num(a.tss_plan),rod=a.rodillo?1:0;
  const z2=!!ctx.comparable({d:a.fecha,s:seg,iff:a.if,ef:a.ef,dc:a.pw_hr,zp:a.zonas_pot,carrera:/carrera|race/i.test(String(a.subtipo||''))});
  const s=CALIDAD.test(String(a.nombre||''))||CALIDAD.test(nomEv[id]||'')?'cal':seg!=null&&seg>=CFG.LARGA_S?'larga':z2?'z2':'otra';
  const z=z2&&!rod?1:0;
  cur[id]={f:a.fecha,d,a:ctx.turno(addD(a.fecha,-1))||'',s,h:typeof a.hora==='string'&&/^\d\d:\d\d$/.test(a.hora)?a.hora:null,r:rod,
   c:tp>0&&tss!=null?red(tss/tp*100,1):null,rpe:num(a.rpe),z,ef:z?num(a.ef):null,dc:z?num(a.pw_hr):null,de:null,dd:null}});
 /* Salida borrada en Intervals o sin turno: queda marcada {x:1} (no se borra la clave, o la sincronización la traería de vuelta). Nunca las de temporadas anteriores.
    Una línea cambiada con datos más recientes que los de este dispositivo se respeta. */
 const antes=Object.assign({},S.s),vieja=o=>o&&String(o.u||'')>u;
 Object.keys(S.s).forEach(id=>{const x=S.s[id];if(!x.x&&x.f>=lo&&x.f<=u&&!cur[id]&&!vieja(x))S.s[id]={f:x.f,x:1,u}});
 Object.keys(cur).forEach(id=>{if(vieja(antes[id]))delete cur[id];else S.s[id]=cur[id]});
 /* referencia: Z2 comparables de días libres (de cualquier temporada guardada) */
 const pool=Object.keys(S.s).filter(id=>!S.s[id].x&&S.s[id].z&&S.s[id].d==='D').map(id=>Object.assign({id},S.s[id]));
 Object.keys(cur).forEach(id=>{const x=cur[id];
  if(x.z){
   const R=pool.filter(q=>q.id!==id&&Math.abs(uOf(q.f)-uOf(x.f))<=CFG.REF_DIAS*DAY);
   const re=R.map(q=>q.ef).filter(v=>v!=null&&v>0),rc=R.map(q=>q.dc).filter(v=>v!=null);
   if(x.ef!=null&&re.length>=CFG.REF_MIN)x.de=red((x.ef/med(re)-1)*100,3);
   if(x.dc!=null&&rc.length>=CFG.REF_MIN)x.dd=red(x.dc-med(rc),3)}
  const o=antes[id];x.u=o&&o.u&&sinU(o)===sinU(x)?o.u:u});
 /* días con bici prevista ya pasados: hecho si hay evento emparejado o alguna salida ese día */
 const u10=u.slice(0,10),tope=ctx.hoy<u10?ctx.hoy:u10,dias={};
 evs.forEach(e=>{if(e.fecha>=lo&&e.fecha<tope)dias[e.fecha]=dias[e.fecha]||(e.emparejada||diaBici[e.fecha]?1:0)});
 Object.keys(S.p).forEach(f=>{const o=S.p[f];if(!o.x&&f>=lo&&f<tope&&!vieja(o)&&(dias[f]===undefined||!ctx.cat(f)))S.p[f]={x:1,u}});
 Object.keys(dias).forEach(f=>{const d=ctx.cat(f),o=S.p[f];if(!d||vieja(o))return;const n={d,ok:dias[f]};n.u=o&&!o.x&&o.u&&o.d===d&&o.ok===n.ok?o.u:u;S.p[f]=n});
 return out}

/* unión entre dispositivos: todas las líneas; si difieren, gana la de datos más recientes (a igual fecha, la de este dispositivo) */
function unir(l,r){
 if(!esStore(l)||!esStore(r))return null;
 const m=vacio();
 ['s','p'].forEach(g=>{Object.keys(l[g]).concat(Object.keys(r[g]).filter(k=>!(k in l[g]))).sort().forEach(k=>{
  const a=l[g][k],b=r[g][k];
  if(!a||!b){m[g][k]=a||b;return}
  const ua=String(a.u||''),ub=String(b.u||'');
  m[g][k]=sinU(a)===sinU(b)?(ub&&ub<ua?b:a):(ub>ua?b:a)})});
 return m}

/* ---------- cifras ---------- */
const lineas=S=>Object.keys(S.s).map(k=>S.s[k]).filter(x=>!x.x);
/* ind: 'cum' | 'ef' | 'dc' | 'rpe'; sub: 'z2' | 'larga' | 'cal' */
function celda(store,ind,sub,d,season){
 const L=lineas(store);
 const vals=(tipo)=>{
  const q=L.filter(x=>x.d===tipo);
  if(ind==='cum')return q.filter(x=>x.c!=null).map(x=>({v:x.c,f:x.f}));
  if(ind==='rpe')return q.filter(x=>x.s===sub&&x.rpe!=null).map(x=>({v:x.rpe,f:x.f}));
  const k=ind==='ef'?'ef':'dc',dk=ind==='ef'?'de':'dd';
  return q.filter(x=>x[k]!=null&&(tipo==='D'||x[dk]!=null)).map(x=>({v:x[k],dif:x[dk],f:x.f}))};
 const V=vals(d),n=V.length,o={n,ant:V.filter(x=>season&&x.f<season).length,med:null,dif:null,senal:0,refN:null};
 if(ind==='ef'||ind==='dc')o.sinRef=d==='D'?0:L.filter(x=>x.d===d&&x[ind]!=null&&x[ind==='ef'?'de':'dd']==null).length;
 if(n<CFG.MIN)return o;
 o.med=med(V.map(x=>x.v));
 if(d==='D'||ind==='rpe')return o;
 const R=vals('D');o.refN=R.length;
 if(R.length<CFG.MIN)return o;
 const base=ind==='cum'?med(R.map(x=>x.v)):0,difs=V.map(x=>red(ind==='cum'?x.v-base:x.dif,3));
 const dif=red(med(difs),3),margen=ind==='cum'?CFG.CUM:ind==='ef'?CFG.EF:CFG.DC;
 o.dif=dif;
 if(Math.abs(dif)>margen){
  const mismo=difs.filter(x=>dif>0?x>0:x<0).length;
  if(mismo*CFG.SENTIDO[1]>=n*CFG.SENTIDO[0])o.senal=dif>0?1:-1;
  else o.disperso=true}
 return o}

/* ---------- datos ---------- */
const season=()=>{try{return typeof SEASON0==='string'&&ISO.test(SEASON0)?SEASON0:''}catch(e){return''}};
const leer=()=>{try{const j=JSON.parse(localStorage.getItem(KEY)||'null');return esStore(j)?j:vacio()}catch(e){return vacio()}};
let CAL=null,CALE='',pidiendo=null,STORE=null,SINT=0,HAYT=false,ultima=0;
function contexto(){
 const T=window.AFFTURN,P=window.AFFPROG;
 if(!T||typeof T.cat!=='function'||!P||typeof P.comparable!=='function')return null;
 return{season:season(),hoy:hoyISO(),hayTurnos:T.all().length>0,cat:T.cat,turno:T.get,comparable:P.comparable}}
function recalcular(){
 const c=contexto();if(!c){STORE=leer();return}
 const prev=leer(),r=construir(prev,CAL,c);
 STORE=r.store;SINT=r.sinTurno;HAYT=c.hayTurnos;
 const txt=canon(r.store);
 if((Object.keys(r.store.s).length||Object.keys(r.store.p).length||localStorage.getItem(KEY)!=null)&&txt!==canon(prev)){
  try{localStorage.setItem(KEY,txt)}catch(e){console.error('AFFTREND guardar',e)}}}
function cargar(){
 if(pidiendo)return pidiendo;
 pidiendo=fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(j&&Array.isArray(j.actividades)){CAL=j;CALE=''}else CALE='No se ha podido leer datos/calendario.json.'})
  .catch(()=>{CALE='Sin conexión y sin copia de los datos: se ve lo guardado.'})
  .then(()=>{pidiendo=null;ultima=Date.now();try{recalcular()}catch(e){console.error('AFFTREND',e)}pintar()});
 return pidiendo}

/* ---------- pintado ---------- */
const UI={open:false,tab:'cum',sub:'z2',fila:''};
const F=(x,d)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const SG=(x,d)=>{const v=red(x,d);return(v>0?'+':v<0?'−':'±')+F(Math.abs(v),d)};
const fecha=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const plural=(n,a,b)=>n+' '+(n===1?a:b);
function hora(q){const m=med(q.filter(x=>x.h).map(x=>+x.h.slice(0,2)*60+ +x.h.slice(3)));if(m==null)return'sin hora aún';const t=Math.round(m);return'sale ~'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function textoCelda(o,ind,d){
 if(o.med==null)return{v:'sin datos',s:o.n+' de '+CFG.MIN,no:1};
 const v=ind==='cum'?F(o.med,0)+' %':ind==='ef'?F(o.med,2):ind==='dc'?F(o.med,1)+' %':F(o.med,o.med%1?1:0);
 let s='n = '+o.n;
 if(ind!=='rpe'){
  if(d==='D')s+=' · referencia';
  else if(o.dif==null)s='libre: '+o.refN+' de '+CFG.MIN;
  else{
   const dif=ind==='cum'?SG(o.dif,0):ind==='ef'?SG(o.dif,0)+' %':SG(o.dif,1)+' pp';
   const mar=ind==='cum'?CFG.CUM:ind==='ef'?CFG.EF:CFG.DC;
   const pal=o.senal?(ind==='cum'?(o.senal>0?'por encima':'por debajo'):((ind==='ef')===(o.senal>0)?'mejor':'peor')):Math.abs(o.dif)<=mar?'en el margen':'';
   s=dif+(pal?' · '+pal:'')}}
 const mal=o.senal&&(ind==='cum'||((ind==='ef')!==(o.senal>0))),bien=o.senal&&!mal;
 return{v,s,cl:mal?'tr-mal':bien?'tr-bien':''}}
const AYUDA={cum:'TSS real frente al previsto, mediana. La diferencia es con los días libres.',
 ef:'Z2 comparables, mediana. La diferencia es frente a tus Z2 de días libres de ±28 días. Mayor es mejor.',
 dc:'Desacople Pw:Hr en Z2 comparables, mediana. La diferencia es frente a tus Z2 de días libres de ±28 días. Menor es mejor.',
 rpe:'Tu RPE, mediana, sin mezclar tipos de sesión. Sin señal: la web no tiene un margen para el RPE.'};
function cuerpo(){
 const S=STORE||leer(),L=lineas(S),sz=season();
 const boton=(attr,v,t,on,cl)=>'<button type="button" data-tr="'+attr+'" data-v="'+v+'" aria-pressed="'+on+'"'+(cl?' class="'+cl+'"':'')+'>'+t+'</button>';
 let h='';
 if(!CAL&&!CALE)h+='<p class="tr-n">Cargando…</p>';
 if(CALE)h+='<p class="tr-av">'+CALE+'</p>';
 if(window.AFFTURN&&!AFFTURN.all().length)h+='<p class="tr-av">No hay turnos registrados. Añádelos en Calendario › Turnos.</p>';
 if(L.length){const f=L.map(x=>x.f).sort(),ant=L.filter(x=>sz&&x.f<sz).length;
  h+='<p class="tr-n">'+plural(L.length,'salida','salidas')+' · '+fecha(f[0])+' – '+fecha(f[f.length-1])+' · de temporadas anteriores: '+ant+'</p>'}
 h+='<div class="tr-seg" role="group" aria-label="Indicador">'+[['cum','Cumplim.'],['ef','EF'],['dc','Desacople'],['rpe','RPE']].map(t=>boton('tab',t[0],t[1],UI.tab===t[0])).join('')+'</div>';
 if(UI.tab==='rpe')h+='<div class="tr-sub" role="group" aria-label="Tipo de sesión">'+[['z2','Z2'],['larga','Larga'],['cal','Calidad']].map(t=>boton('sub',t[0],t[1],UI.sub===t[0])).join('')+'</div>';
 h+='<p class="tr-n">'+AYUDA[UI.tab]+'</p><ul class="tr-l">';
 TIPOS.forEach(t=>{
  const d=t[0],q=L.filter(x=>x.d===d),o=celda(S,UI.tab,UI.sub,d,sz),c=textoCelda(o,UI.tab,d),ab=UI.fila===d;
  h+='<li><button type="button" class="tr-f" data-tr="fila" data-v="'+d+'" aria-expanded="'+ab+'"><i style="background:'+t[3]+'" aria-hidden="true">'+t[2]+'</i><span class="tr-a"><b>'+t[1]+'</b><small>'+hora(q)+'</small></span>'
   +'<span class="tr-c '+(c.no?'tr-no':c.cl||'')+'"><b>'+c.v+'</b><small>'+c.s+'</small></span></button>';
  if(ab){const a={};q.forEach(x=>{const k=TURNO[x.a]||'sin turno';a[k]=(a[k]||0)+1});
   const l=[q.length?'Venías de: '+Object.keys(a).sort((x,y)=>a[y]-a[x]).map(k=>k+' '+a[k]).join(' · ')+' (en '+plural(q.length,'salida','salidas')+').':'Aún no hay salidas de este tipo.'];
   if(o.ant)l.push('De temporadas anteriores: '+o.ant+' de '+o.n+'.');
   if(o.sinRef)l.push('Fuera de la comparación por no tener referencia: '+o.sinRef+'.');
   if(o.disperso)l.push('La diferencia supera el margen, pero no van 4 de cada 5 en el mismo sentido: sin señal.');
   h+='<p class="tr-det">'+l.join('<br>')+'</p>'}
  h+='</li>'});
 h+='</ul>';
 if(UI.tab==='cum'){
  const P=Object.keys(S.p).map(k=>S.p[k]).filter(y=>!y.x),x=TIPOS.map(t=>{const q=P.filter(y=>y.d===t[0]);return q.length?t[1]+' '+q.filter(y=>!y.ok).length+' de '+q.length:null}).filter(Boolean);
  h+='<p class="tr-box"><b>Sesiones previstas no hechas:</b> '+(x.length?x.join(' · '):'sin datos')+'. No cuentan las borradas o movidas en Intervals.</p>'}
 const rod=L.filter(x=>x.r).length;
 h+='<p class="tr-pie">Es una asociación, no una causa: la hora de salida puede pesar tanto como el turno.<br>Se señala solo si supera el margen (EF 3 %, desacople 2 pp, cumplimiento 10 puntos) y 4 de cada 5 salidas van en el mismo sentido. Mínimo 5 salidas por casilla, también en libre.';
 if(SINT)h+='<br>Sin turno registrado: '+plural(SINT,'salida queda fuera','salidas quedan fuera')+'.';
 if(rod)h+='<br>En rodillo: '+rod+' (no entran en EF ni desacople).';
 return h+'</p>'}
function pintar(){
 const el=document.getElementById('trCard');if(!el)return;
 const h='<button type="button" class="tr-tit" data-tr="abre" data-v="" aria-expanded="'+UI.open+'"><span><b>Rendimiento según el turno</b><small>Bici · cumplimiento, EF, desacople y RPE</small></span><i aria-hidden="true">'+(UI.open?'⌃':'⌄')+'</i></button>'+(UI.open?cuerpo():'');
 if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}

/* ---------- montaje ---------- */
const root=document.getElementById('bien');
function montar(){
 if(!root||!root.querySelector(':scope>.bw-done'))return;
 if(!document.getElementById('trCard')){
  const el=document.createElement('div');el.id='trCard';el.className='card bw-card tr';el.dataset.bw='turno';el.style.order='60';
  if(!window.AFFBIEN||AFFBIEN.vista()!=='turno')el.classList.add('bw-off');
  root.appendChild(el);pintar()}}
if(root){
 new MutationObserver(()=>{try{montar()}catch(e){console.error('AFFTREND',e)}}).observe(root,{childList:true});
 root.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('#trCard [data-tr]');if(!b)return;const a=b.dataset.tr,v=b.dataset.v;
  if(a==='abre'){UI.open=!UI.open;if(UI.open){try{recalcular()}catch(x){console.error('AFFTREND',x)}if(!CAL)cargar()}}
  else if(a==='tab')UI.tab=v;else if(a==='sub')UI.sub=v;else if(a==='fila')UI.fila=UI.fila===v?'':v;
  pintar();const n=document.querySelector('#trCard [data-tr="'+a+'"][data-v="'+v+'"]');if(n)n.focus({preventScroll:true})})}
let tmr=0;
const luego=(f,ms)=>{clearTimeout(tmr);tmr=setTimeout(f,ms)};
document.addEventListener('aff-turnos',()=>luego(()=>{try{recalcular()}catch(e){console.error('AFFTREND',e)}pintar()},500));
document.addEventListener('aff-datos',()=>luego(cargar,500));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ultima>6e5)cargar()});
document.addEventListener('aff-directo',cargar); /* v249 */
window.AFFTREND={version:'v217',cfg:CFG,construir,celda,unir,render:pintar,datos:()=>STORE||leer(),cargar};
montar();
/* el registro se pone al día al abrir la web, aunque la tarjeta no se abra */
setTimeout(cargar,1200);
}catch(e){try{console.error('aff-turnorend',e)}catch(x){}}})();
