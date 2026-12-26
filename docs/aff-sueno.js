/* AFF · aff-sueno.js (v209) · A3 «Plan de sueño para las noches»
   Tarjeta de Bienestar › Hoy (la pinta aff-bien-hoy.js). Solo propone horas, orientativas: no mueve sesiones ni comidas,
   no cambia la Preparación diaria, el plan ni los avisos, y no escribe en Intervals. No es un diagnóstico.
   - Sale desde la víspera de la primera noche y hasta el final del día tras la última. El «día» cambia a la hora de acostarse, no a medianoche.
   - Ajustes en UP.sueno = {v:1, bed:'HH:MM', out:'HH:MM', coffee:bool, nap:bool, t:ms}. Va dentro de «upl»: entra solo en la copia y la sincronización.
   - Sesiones: Planificador (AFFP.horaDia); fuera del ciclo, el evento de Intervals. Comidas: NUT.sch (solo lectura).
   API: window.AFFSUE = { version, html(), modelo(fecha), dia(), cfg() }
   Marcha atrás: quitar sus líneas (js y css) de index.html y sw.js; Bienestar funciona sin él. */
(function(){try{
if(window.AFFSUE)return;
/* valores de partida (dados por el usuario el 26-12-2026) */
const DEF={bed:'06:30',out:'21:15',coffee:true,nap:true};
const LIM={bed:[360,600],out:[1080,1310]};
/* reglas aprobadas, en minutos */
const SUENO_ENTRE=420,TRAS=330,TRAS_TARDE=270,CAMA_NOCHE=1380,CAFE=360,SIESTA1=90,SIESTA2=60,SIESTA_MIN=20,
 MARGEN=60,COMIDA=30,TURNO=1320,FIN=1800;
const DAY=864e5,p2=n=>String(n).padStart(2,'0');
const u=s=>Date.parse(s+'T00:00:00Z'),add=(s,n)=>new Date(u(s)+n*DAY).toISOString().slice(0,10);
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DS=['dom','lun','mar','mié','jue','vie','sáb'];
const dm=s=>(+s.slice(8))+' '+MES[+s.slice(5,7)-1],dd=s=>DS[new Date(u(s)).getUTCDay()]+' '+(+s.slice(8));
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mins=v=>{const m=/^(\d{1,2}):(\d{2})$/.exec(String(v==null?'':v).trim());return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};
const hm=n=>{n=((Math.round(n)%1440)+1440)%1440;return Math.floor(n/60)+':'+p2(n%60)};
const r5=n=>Math.ceil(n/5)*5;
const dur=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?' '+(n%60)+' min':'');

/* ---------- ajustes ---------- */
const vale=(k,v)=>{const m=mins(v);return m!=null&&m>=LIM[k][0]&&m<=LIM[k][1]};
function cfg(){
 let s={};try{if(typeof UP!=='undefined'&&UP.sueno)s=UP.sueno}catch(e){}
 return{bed:vale('bed',s.bed)?s.bed:DEF.bed,out:vale('out',s.out)?s.out:DEF.out,
  coffee:typeof s.coffee==='boolean'?s.coffee:DEF.coffee,nap:typeof s.nap==='boolean'?s.nap:DEF.nap}}

/* ---------- datos (solo lectura) ---------- */
const turno=d=>{try{return window.AFFTURN?AFFTURN.get(d):null}catch(e){return null}};
const noche=d=>turno(d)==='N';
const limpia=n=>String(n||'Sesión').replace(/^\s*\[[^\]]*\]\s*/,'');
function sesiones(d){
 let p=null;try{p=window.AFFP&&AFFP.horaDia?AFFP.horaDia(d):null}catch(e){}
 let L=[];
 if(p)L=[p.fuerza,p.bici].filter(x=>x&&mins(x.h)!=null).map(x=>({a:mins(x.h),b:mins(x.h)+(x.min||60),n:limpia(x.type),o:'Hora del Planificador'}));
 else{let ev=[];try{ev=(UP.cal&&UP.cal.ev)||[]}catch(e){}
  L=ev.filter(x=>x&&x.d===d&&(x.ty==='bici'||x.ty==='fuerza')&&mins(x.h)).map(x=>({a:mins(x.h),b:mins(x.h)+Math.round((+x.s||3600)/60),n:limpia(x.n),o:'Hora de Intervals'}))}
 return L.sort((a,b)=>a.a-b.a)}
function comidas(d){
 try{const hr=window.NUT&&NUT.sch?NUT.sch(d).hr:null;if(!hr)return[];
  return[['des','desayuno'],['com','comida'],['mer','merienda'],['cen','cena']].filter(x=>isFinite(hr[x[0]])&&hr[x[0]]!=null).map(x=>({h:+hr[x[0]],n:x[1]}))}
 catch(e){return[]}}

/* ---------- siesta: dentro de su franja; se mueve o se acorta; con menos de 20 min no se propone ---------- */
function siesta(desde,hasta,largo,S,C){
 const busy=S.map(s=>({a:s.a,b:s.b+MARGEN,n:'la sesión'})).concat(C.map(c=>({a:c.h,b:c.h+COMIDA,n:'la '+c.n}))).filter(x=>x.b>desde&&x.a<hasta).sort((x,y)=>x.a-y.a);
 const libres=[];let p=desde;
 busy.forEach(x=>{if(x.a>p)libres.push([p,Math.min(x.a,hasta)]);p=Math.max(p,x.b)});
 if(p<hasta)libres.push([p,hasta]);
 const L=libres.map(l=>[r5(l[0]),Math.floor(l[1]/5)*5]).filter(l=>l[1]>l[0]);
 let h=L.find(l=>l[1]-l[0]>=largo),a,b;
 if(h){a=h[0];b=a+largo}
 else{h=L.slice().sort((x,y)=>(y[1]-y[0])-(x[1]-x[0]))[0];if(h){a=h[0];b=h[1]}}
 const por=[...new Set(busy.map(x=>x.n))].join(' y ')||'el hueco';
 if(!h||b-a<SIESTA_MIN)return{no:true,txt:'No cabe entre las '+hm(desde)+' y las '+hm(hasta)+' por '+por+'.'};
 let txt='Si no te duermes, descansa tumbado';
 if(b-a<largo)txt='Acortada a '+dur(b-a)+' por '+por;
 else if(a>desde)txt='Movida a las '+hm(a)+' por '+por;
 return{a,b,txt}}

/* ---------- modelo de un día ---------- */
function tras(c,d){ /* despertar del día tras noche d */
 return mins(c.bed)+(turno(d)==='T'?TRAS_TARDE:TRAS)}
function modelo(d){
 const c=cfg(),ayer=noche(add(d,-1)),hoy=noche(d),man=noche(add(d,1));
 const kind=hoy?(ayer?'entre':'primera'):ayer?'tras':man?'vispera':null;
 if(!kind)return null;
 const M={d,kind,c,t:turno(d),S:sesiones(d),C:comidas(d),sleep:[],nap:null,cafe:null,avisos:[],k:0,n:0,falta:null};
 if(kind==='vispera'){M.man=modelo(add(d,1));return M}
 const fin=hoy?d:add(d,-1);
 let a=fin,b=fin;while(noche(add(a,-1)))a=add(a,-1);while(noche(add(b,1)))b=add(b,1);
 M.n=Math.round((u(b)-u(a))/DAY)+1;M.k=hoy?Math.round((u(d)-u(a))/DAY)+1:M.n;
 if(!turno(add(b,1)))M.falta={dia:add(b,1),ultima:b};
 const bed=mins(c.bed),out=mins(c.out);
 if(kind==='entre')M.sleep.push({a:bed,b:bed+SUENO_ENTRE});
 if(kind==='tras'){
  if(M.t==='M'){M.choque=true;return M}
  M.sleep.push({a:bed,b:tras(c,d)},{a:CAMA_NOCHE,b:FIN});
 }else{
  if(c.nap)M.nap=kind==='primera'?siesta(out-315,out-105,SIESTA1,M.S,M.C):siesta(out-165,out-105,SIESTA2,M.S,M.C);
  if(c.coffee)M.cafe=bed+1440-CAFE;
  const s=add(d,1);M.luego=noche(s)?{h:bed+SUENO_ENTRE,alarma:false}:{h:tras(c,s),alarma:true,tarde:turno(s)==='T',man:turno(s)==='M'}}
 M.S.forEach(s=>{M.sleep.forEach(z=>{
  if(s.a<z.b&&s.b>z.a)M.avisos.push('<b>'+esc(s.n)+', '+hm(s.a)+'–'+hm(s.b)+',</b> pisa el sueño ('+hm(z.a)+'–'+hm(z.b)+'). No se mueve nada.');
  else if(s.b<=z.a&&z.a-s.b<MARGEN&&z.a===CAMA_NOCHE)M.avisos.push('<b>'+esc(s.n)+' acaba a las '+hm(s.b)+',</b> menos de 1 h antes de acostarte. No se mueve nada.')})});
 return M}

/* ---------- el día de la tarjeta: cambia a la hora de acostarse ---------- */
function dia(now){
 const x=new Date((now||Date.now())-mins(cfg().bed)*6e4);
 return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate())}

/* ---------- dibujo ---------- */
const pc=m=>(Math.max(360,Math.min(FIN,m))-360)/(FIN-360)*100;
function barra(M){
 const B=[],txt=[];
 const put=(a,b,k,t)=>{const x=pc(a),w=pc(b)-x;if(w>0){B.push('<i class="'+k+'" style="left:'+x.toFixed(2)+'%;width:'+w.toFixed(2)+'%"></i>');txt.push(t+' '+hm(a)+' a '+hm(b))}};
 M.sleep.forEach(z=>put(z.a,z.b,'s','dormir'));
 M.S.forEach(s=>put(s.a,s.b,'e','entreno'));
 if(M.nap&&!M.nap.no)put(M.nap.a,M.nap.b,'n','siesta');
 if(M.kind!=='tras')put(TURNO,FIN,'t','turno');else if(M.t==='T')put(840,1320,'t','turno');
 if(M.cafe!=null){B.push('<i class="c" style="left:'+pc(M.cafe).toFixed(2)+'%"></i>');txt.push('último café '+hm(M.cafe))}
 return'<div class="su-bar" role="img" aria-label="'+txt.join(', ')+'">'+B.join('')+'</div><div class="su-ax" aria-hidden="true"><span>6:00</span><span>12:00</span><span>18:00</span><span>0:00</span><span>6:00</span></div>'}
const fila=(h,t,s,k)=>'<li class="'+(k||'')+'"><b>'+h+'</b><div>'+t+(s?'<small>'+s+'</small>':'')+'</div></li>';
function filas(M){
 const c=M.c,bed=mins(c.bed),L=[];
 const ses=()=>M.S.map(s=>[s.a,fila(hm(s.a)+'–'+hm(s.b),esc(s.n),s.o)]);
 if(M.kind==='primera')L.push([0,fila('Al despertar','Sin despertador','Duerme lo que pida el cuerpo','s')]);
 if(M.kind==='entre')L.push([bed,fila(hm(bed)+'–'+hm(bed+SUENO_ENTRE),'Dormir al llegar','Cuarto oscuro y móvil en silencio. Alarma a las '+hm(bed+SUENO_ENTRE)+' como tarde','s')]);
 if(M.kind==='tras'){
  const w=tras(c,M.d);
  L.push([bed,fila(hm(bed)+'–'+hm(w),'Dormir corto','Pon alarma, aunque apetezca seguir','s')]);
  L.push([w,fila(hm(w),'Levántate y sal a la luz',M.t==='T'?'Hoy tienes turno de tarde':'','')]);
  if(M.t==='T')L.push([840,fila('14:00–22:00','Turno de tarde','')]);
  L.push(...ses());
  L.push([w+1,fila('Sin siesta','Aguanta hasta la noche','Para acostarte con sueño','s')]);
  L.push([CAMA_NOCHE,fila(hm(CAMA_NOCHE),'A dormir',noche(add(M.d,1))?'Mañana vuelves a noches':turno(add(M.d,1))==='M'?'Mañana tienes turno de mañana':'Tu horario normal','s')])}
 else{
  L.push(...ses());
  if(M.nap)L.push(M.nap.no?[mins(c.out)-106,fila('Sin siesta',M.nap.txt,'','s')]:[M.nap.a,fila(hm(M.nap.a)+'–'+hm(M.nap.b),'Siesta',M.nap.txt,'s')]);
  L.push([mins(c.out),fila(hm(mins(c.out)),'Salir de casa','')]);
  if(M.cafe!=null)L.push([M.cafe,fila(hm(M.cafe),'Último café','6 h antes de acostarte','c')]);
  const l=M.luego;
  L.push([bed+1440,fila(hm(bed),'A dormir',l.man?'Revisa el turno de mañana':l.alarma?'Alarma a las '+hm(l.h)+(l.tarde?', que tienes turno de tarde':''):'Hasta las '+hm(l.h),'s')])}
 return'<ul class="su-l">'+L.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'</ul>'}
function comidasDormido(M){
 const L=M.C.filter(x=>M.sleep.some(z=>x.h>=z.a&&x.h<z.b));
 if(!L.length)return'';
 const t=L.map(x=>x.n+' '+hm(x.h));
 return'<p class="su-com">Caen mientras duermes: '+(t.length>1?t.slice(0,-1).join(', ')+' y '+t[t.length-1]:t[0])+'. No se mueven.</p>'}
function cuerpo(M){
 if(M.choque)return'<div class="su-note al"><b>Revisa el turno:</b> la noche acaba a las 6:00 y la mañana empieza a las 6:00. No propongo horas.</div>';
 return barra(M)+filas(M)+M.avisos.map(a=>'<div class="su-note al">'+a+'</div>').join('')+comidasDormido(M)}

/* ---------- ajustes plegados ---------- */
const UI={open:false,draft:null,err:''};
const seg=(k,v)=>'<div class="su-seg" role="group" aria-label="'+(k==='coffee'?'Café':'Siesta')+'"><span>'+(k==='coffee'?'Café en las noches':'Siesta antes del turno')+'</span>'
 +[[true,'Sí'],[false,'No']].map(o=>'<button type="button" data-su="'+k+'" data-v="'+(o[0]?1:0)+'" aria-pressed="'+(v===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
function ajustes(){
 let h='<button type="button" class="su-b" data-su="fold" aria-expanded="'+UI.open+'">'+(UI.open?'Cerrar ajustes':'Ajustar mis horas')+'</button>';
 if(!UI.open)return h;
 const v=UI.draft||cfg();
 return h+'<div class="su-set"><label>Me acuesto al volver<input type="time" data-su-i="bed" value="'+esc(v.bed)+'"></label><label>Salgo de casa<input type="time" data-su-i="out" value="'+esc(v.out)+'"></label>'
  +seg('coffee',v.coffee)+seg('nap',v.nap)+(UI.err?'<p class="su-err" role="alert">'+UI.err+'</p>':'')+'<button type="button" class="su-b p" data-su="save">Guardar</button></div>'}

function html(){
 try{
  const d=dia(),M=modelo(d);if(!M)return'';
  const vis=M.kind==='vispera',X=vis?M.man:M;
  const chip=vis?'Mañana, 1.ª noche':M.kind==='tras'?'Día tras noche':M.k+'.ª noche'+(M.n>1?' de '+M.n:'');
  let h='<section class="bh-card su" aria-label="Plan de sueño"><div class="su-h"><h3>Plan de sueño</h3><span>'+chip+'</span></div><p class="su-or">Horas orientativas: la tarjeta propone y tú decides.</p>';
  if(vis)h+='<ul class="su-l">'+fila('Esta noche','Acuéstate a tu hora','Sin trasnochar adrede','s')+'</ul><h4>Mañana, '+dd(X.d)+'</h4>';
  h+=cuerpo(X);
  if(X.falta)h+='<div class="su-note av"><b>El '+dm(X.falta.dia)+' no tiene turno.</b> Cuento el '+dm(X.falta.ultima)+' como última noche.<button type="button" class="su-b" data-su="turnos">Añadir en Turnos</button></div>';
  if(!vis)h+='<div class="su-note av"><b>Al salir a las 6:00:</b> si tienes sueño, no conduzcas. Duerme 20 min antes o vuelve de otra forma.</div>';
  return h+ajustes()+'<p class="su-f">No mueve sesiones ni comidas.</p></section>'}
 catch(e){console.error('AFFSUE',e);return''}}

/* ---------- eventos ---------- */
const root=document.getElementById('bien');
const pinta=()=>{try{if(window.AFFHOY)AFFHOY.mount()}catch(e){}programa()};
const borrador=()=>UI.draft||(UI.draft=cfg());
function guardar(){
 const v=borrador();
 if(!vale('bed',v.bed)){UI.err='La hora de acostarte debe estar entre las 6:00 y las 10:00.';return}
 if(!vale('out',v.out)){UI.err='La hora de salir debe estar entre las 18:00 y las 21:50.';return}
 try{UP.sueno={v:1,bed:v.bed,out:v.out,coffee:!!v.coffee,nap:!!v.nap,t:Date.now()};saveUP();UI.open=false;UI.draft=null;UI.err=''}
 catch(e){UI.err='No se ha podido guardar.'}}
if(root){
 root.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.suI;if(k)borrador()[k]=e.target.value});
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-su]');if(!b)return;const a=b.dataset.su;
  if(a==='turnos'){if(window.AFFTURN)AFFTURN.openTurnos();return}
  if(a==='fold'){UI.open=!UI.open;UI.draft=null;UI.err=''}
  else if(a==='coffee'||a==='nap')borrador()[a]=b.dataset.v==='1';
  else if(a==='save')guardar();
  pinta();
  const f=root.querySelector('[data-su="'+(a==='save'?'fold':a)+'"]'+(b.dataset.v!=null?'[data-v="'+b.dataset.v+'"]':''));if(f)f.focus({preventScroll:true})})}
/* cambio de día a la hora de acostarse, también con la web abierta */
let tm=0;
function programa(){clearTimeout(tm);const n=new Date(),x=new Date(n),m=mins(cfg().bed);x.setHours(Math.floor(m/60),m%60,5,0);if(x<=n)x.setDate(x.getDate()+1);tm=setTimeout(pinta,x-n)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pinta()});
['aff-turnos','aff-horas'].forEach(t=>document.addEventListener(t,()=>setTimeout(pinta,0)));
window.AFFSUE={version:'v209',html,modelo,dia,cfg};
programa();
}catch(e){console.error('aff-sueno',e)}})();
