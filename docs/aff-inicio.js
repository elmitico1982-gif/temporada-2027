/* AFF · aff-inicio.js (v207; v205; v193; v127; v126; v116, fase 1.14c) — Inicio del diseño B
   v207: chequeo al levantarse (window.AFFCHK, aff-chequeo.js): aviso, tarjeta y, con síntomas, título, subtítulo y color del estado. Sin ese archivo, igual que v205.
   v205: diseño «El panel»: estado para entrenar (AFFPREP), sesión o sesiones, avituallamiento, Nutrición en gramos y Esta semana. Sin Forma ni Bienestar en Inicio.
     Solo cambia la presentación: mismos cálculos y datos guardados. Las descripciones de v116–v127 sobre tarjetas anteriores ya no aplican.
   v193: Fuerza con detalle por serie: el volumen se suma serie a serie y la fila enseña las reps y el RIR de cada serie hecha (AFFSETS, del Planificador).
     Sin detalle, igual que antes.
   v127: «Nutrición de hoy» aplica la misma regla que Nutrición y Comidas: el intraentreno y el snack registrados en Comidas solo cuentan (kcal, macros, «Comidas n/n»)
     si están activos en la pauta del día. Antes Inicio los sumaba siempre: un intra guardado en un día sin bici inflaba el total (2.438 frente a 2.206 kcal en Nutrición › Hoy).
   Sustituye a ini() (lo que era «Mi Día»): saludo, sesión de hoy (planificada o realizada), avituallamiento automático, Nutrición de hoy,
   Estado de forma y Bienestar a 7 días. Se carga el ÚLTIMO (después de aff-nav.js) y redefine window.ini: la cadena anterior
   (aff-pantallas, aff-evt, aff-proyeccion, aff-dia, aff-turnos…) ya no se llama desde Inicio y «Tu día» desaparece sin tocar sus ficheros.
   v126:
   - Nutrición de hoy: anillo grande (96 px) de tres colores. Cada macro ocupa un tramo del anillo proporcional a su % de las kcal objetivo del día
     (CH × 4, proteína × 4, grasa × 9) y se rellena según lo registrado de ese macro; sin pauta del día, los tramos se reparten según lo registrado.
     Las comidas registradas van a la derecha del anillo y los macros (como en la maqueta), no debajo.
   - Fuerza: la tarjeta muestra la sesión prevista (ejercicios, series × repeticiones, carga y RIR de AFFP.strengthRxForWeek / del ciclo del Planificador)
     y, una vez anotada en Fuerza (registro «fz2»), la sesión registrada con su cumplimiento sobre el plan. Igual que bici planificada / realizada.
   - Estado de forma y Bienestar recuperan sus colores (verde y lila de la maqueta), icono y chevrón negro.
   - Siguiente comportamiento de siempre: sin pasos no hay gráfico; nada se inventa (si no hay prescripción se dice).
   Resto (v116):
   - «Próximas sesiones» y «Realizadas» desaparecen. Se mantiene la campana (cabecera de aff-nav.js).
   - Marca oculta .pn-dia dentro de #ini: la red de seguridad guardDia() de aff-pantallas.js la ve y no añade «Tu día» ni su aviso.
   - Sesión planificada: bloques de los PASOS del evento (UP.cal.plan[].bl, o la sesión del Planificador). Sin pasos, sin gráfico. Los %FTP son el punto
     medio de cada zona (estimación; mismos valores que aff-dia.js y Nutrición).
   - Avituallamiento: solo si Nutrición prevé aporte de CH (NUT.intra, tabla 6.1 con el escalón vigente). Si Nutrición no tiene pauta de ese día se aplica
     la misma tabla con los parámetros de NUT.par(). La pauta se calcula con AFFDIA.avitPlan (AFA.plan con los parámetros de «Según el entrenamiento»).
   - Sesión realizada: lo que trae el calendario (TSS, IF, potencia, FC, Pw:Hr, zonas). La potencia segundo a segundo NO llega a la web: no se dibuja.
     Cumplimiento = TSS real / TSS previsto (act.tp o la sesión planificada emparejada).
   - CH tomados = lo registrado como Intraentreno en Comidas (localStorage «comidas»). No hay campo nuevo.
   - Digestión 0–3, «paré o reduje la ingesta» y «última comida» se guardan en Nutrición (el mismo campo que su apartado de digestión), a través de su pantalla.
   - «kJ reales» de Nutrición: se rellenan solos con la potencia media × tiempo de la salida realizada (misma regla que aff-dia.js: solo si el campo está vacío
     o lo escribió esta función; nunca sobre un valor manual).
   API: window.AFFINI = { version, render, sessions, forma, bienestar, nutHoy, needIntra, fuerza } */
(function(){try{
if(window.AFFINI)return;
const host=document.getElementById('ini');
if(typeof window.ini!=='function'||!host)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d)=>{const v=Number(x);return isFinite(v)?v.toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}):'—'};
/* miles con punto también en 4 cifras (2.180), como la maqueta */
const nfk=x=>{const v=Math.round(Number(x));return isFinite(v)?String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'—'};
/* número corto: hasta 2 decimales sin ceros de relleno (45 · 22,5) */
const fk=x=>{const v=Number(x);return isFinite(v)?String(Math.round(v*100)/100).replace('.',','):'—'};
const sg=(x,d)=>{const v=Number(x);if(!isFinite(v))return '—';const a=Math.abs(v);return(v>0?'+':v<0?'−':'')+nf(a,d)};
const rd=Math.round;
const isNm=v=>typeof v==='number'&&isFinite(v);
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dur=s=>{const m=rd(s/60),h=Math.floor(m/60),mm=m%60;return h?h+' h'+(mm?' '+mm+' min':''):mm+' min'};
const go=n=>{if(typeof window.tab==='function')window.tab(n)};
const DK='aff-dia-v1',AK='aa-avit-v1',PK='aa-avit-plan-v1';

/* ---------- zonas: un solo modelo (el de la web). %FTP = punto medio de la zona ---------- */
const ZMID={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
const ZN=['Recuperación','Resistencia','Paso','Sweet Spot','Threshold','Alta intensidad','Anaeróbico'];
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const cz=z=>Math.min(7,Math.max(1,Math.round(+z)||1));
const ftpV=()=>{try{if(typeof ftpN==='function'){const v=ftpN();if(v>0)return v}}catch(e){}return 297};

/* ---------- datos del calendario ---------- */
const cal=()=>{try{return(window.AFFPREV?AFFPREV.cal():typeof UP!=='undefined'&&UP&&UP.cal)||null}catch(e){return null}};
const isStrN=x=>/fuerza|gimnasio|strength|gym/i.test((x&&x.n)||'');
function evHora(td,n,s){const c=cal(),ev=(c&&c.ev)||[];for(const x of ev){if(x&&x.d===td&&x.ty==='bici'&&x.h&&(x.n===n||x.n===String(n).slice(0,60))&&Math.abs((+x.s||0)-(+s||0))<60)return x.h}return null}
/* pasos del evento planificado → [{s seg, p1, p2 (%FTP al inicio y al final del paso)}] */
function blocksOf(p){
 if(!p||!Array.isArray(p.bl)||!p.bl.length)return null;
 const B=p.bl.map(b=>{if(b.libre){const q=window.AFFLIBRE&&AFFLIBRE.w(+b.s);if(q){const v=Math.round(q.w/ftpV()*100);return{s:+b.s,p1:v,p2:v}}}
  const z=cz(b.z),z2=b.z2!=null?cz(b.z2):z;return{s:+b.s,p1:ZMID[z],p2:ZMID[z2]}}).filter(b=>b.s>0);
 return B.length?B:null}
function blocksFromPl(s){
 try{if(!window.AFFDIA||!AFFDIA.blocksPl)return null;const B=AFFDIA.blocksPl(s);
  return B&&B.length?B.map(b=>({s:b.min*60,p1:b.pct,p2:b.pct})):null}catch(e){return null}}
const pctMid=b=>(b.p1+b.p2)/2;
const sumS=B=>B.reduce((a,b)=>a+b.s,0);
const estKj=(B,ftp)=>B.reduce((a,b)=>a+b.s*(pctMid(b)/100)*ftp/1000,0);
const toAvit=B=>B.map(b=>{const p=rd(pctMid(b));return{n:ZN[zOf(p)-1],min:b.s/60,pct:p}});

/* ---------- Fuerza: registro «fz2» (FZAPI.log()), prescripción del Planificador (AFFP) ---------- */
const fzLog=()=>{try{return(window.FZAPI&&FZAPI.log&&FZAPI.log())||{}}catch(e){return{}}};
const exReg=e=>!!(e&&e.n&&(isNm(e.s)||isNm(e.r)||isNm(e.k)));
const exFull=e=>!!(e&&e.n&&isNm(e.s)&&isNm(e.r)&&isNm(e.k));
/* semana de Fuerza (0 = la del inicio de temporada) de una fecha ISO */
function fzWeek(td){try{const ws=window.FZAPI&&FZAPI.ws;if(!(ws>0))return null;const p=td.split('-');return Math.max(0,Math.floor((Date.UTC(+p[0],+p[1]-1,+p[2])-ws)/(7*864e5)))}catch(e){return null}}
/* sesiones de Fuerza anotadas con la fecha de hoy (campo «Fecha en que la haces») */
function fzRegistered(td){
 const L=fzLog(),out=[];
 Object.keys(L).forEach(key=>{const m=/^w(\d+)([AB])$/.exec(key);if(!m)return;const s=L[key];if(!s||s.d!==td)return;
  const ex=(s.ex||[]).filter(exReg);
  if(ex.length||(s.note&&String(s.note).trim()))out.push({key,k:+m[1],l:m[2],ex,note:s.note||''})});
 return out.sort((a,b)=>a.l>b.l?1:-1)}
/* sesión de Fuerza de hoy en el ciclo del Planificador (si lo hay): prescripción y duración */
function fzGen(td,k){
 try{if(!window.AFFP||!AFFP.getState)return null;
  if(k!=null&&AFFP.strengthRxForWeek){try{AFFP.strengthRxForWeek(k)}catch(e){}}  /* aplica la prescripción al ciclo (lo mismo que hace la pantalla Fuerza) */
  const st=AFFP.getState(),c=st&&st.generated;if(!c||!Array.isArray(c.weeks))return null;
  for(const w of c.weeks)for(const d of(w.days||[])){if(d.date!==td)continue;
   for(const x of[d.session,d.secondarySession])if(x&&x.priority==='fuerza'&&Number(x.hours)>0)return{rx:x.strengthRx||null,name:x.type||'Fuerza',hours:Number(x.hours)}}}catch(e){}
 return null}
/* prescripción de la sesión A/B de una semana */
function fzPlanFor(k,l,gen){
 let rx=null;
 try{const W=k!=null&&window.AFFP&&AFFP.strengthRxForWeek?AFFP.strengthRxForWeek(k):null;rx=(W&&W[l])||null}catch(e){}
 if(!rx&&gen&&gen.rx&&gen.rx.tpl===l)rx=gen.rx;
 return rx}
/* ¿A o B? ciclo del Planificador → nombre del evento → primera sesión de la semana sin anotar (como la vista Sesión de Fuerza) */
function fzLetter(k,gen,name){
 if(gen&&gen.rx&&gen.rx.tpl)return gen.rx.tpl;
 const m=/(?:fuerza|sesi[oó]n|gym|gimnasio)\s*[·\-:]?\s*(?:sesi[oó]n\s*)?([AB])\b/i.exec(name||'');if(m)return m[1].toUpperCase();
 const L=fzLog();return['A','B'].find(l=>{const s=L['w'+k+l];return!(s&&(s.ex||[]).some(exReg))})||'A'}
/* entradas de Fuerza del día: una por sesión anotada; si no hay ninguna, la del calendario / evento / ciclo (prevista o hecha sin series anotadas) */
/* v286: lo cancelado en el Planificador no sale en Inicio aunque siga en Intervals (salvo que conste hecho) */
const cancelada=td=>{try{return(window.AFFP&&AFFP.noHago&&AFFP.noHago(td))||{}}catch(e){return{}}};
function fzEntries(td,fAct,fPl,c){
 const out=[],reg=fzRegistered(td),k=fzWeek(td),gen=fzGen(td,k);
 const evn=((c&&c.ev)||[]).find(x=>x&&x.d===td&&x.ty==='fuerza')||null,a0=fAct[0]||null,p0=fPl[0]||null;
 const s0=(a0&&+a0.s>0?+a0.s:0)||(p0&&+p0.s>0?+p0.s:0)||(evn&&+evn.s>0?+evn.s:0)||(gen&&gen.hours>0?gen.hours*3600:0);
 if(!reg.length&&!a0&&!(evn&&evn.pa)&&cancelada(td).fuerza)return out;
 const h=(evn&&evn.h)||null;
 if(reg.length){
  reg.forEach((r,i)=>out.push({kind:'fuerza',done:true,reg:r,l:r.l,k:r.k,a:i===0?a0:null,p:null,gen,h,name:(i===0&&a0&&a0.n)||('Fuerza · Sesión '+r.l),s:i===0?s0:0,rx:fzPlanFor(r.k,r.l,gen)}));
  return out}
 if(a0||p0||evn||gen){
  const nm=(a0&&a0.n)||(p0&&p0.n)||(evn&&evn.n)||(gen&&gen.name)||'Fuerza',l=fzLetter(k,gen,nm),done=!!a0||!!(evn&&evn.pa&&!p0);
  out.push({kind:'fuerza',done,reg:null,l,k,a:a0,p:p0,gen,h,name:nm,s:s0,rx:fzPlanFor(k,l,gen)})}
 return out}

/* sesiones del día: bici (hechas y planificadas), fuerza; doble sesión = una entrada por sesión */
function sessions(td){
 const c=cal(),acts=c?(c.act||[]).filter(a=>a.d===td):[],plans=c?(c.plan||[]).filter(a=>a.d===td):[],out=[];
 const plS=plans.filter(x=>+x.s>0),used=new Set();
 const bAct=acts.filter(a=>String(a.ty||'bici').toLowerCase()==='bici'&&+a.s>0),fAct=acts.filter(a=>String(a.ty||'').toLowerCase()==='fuerza');
 const bPl=cancelada(td).bici?[]:plans.filter(x=>!isStrN(x)),fPl=plans.filter(isStrN);
 bAct.forEach((a,j)=>{
  let p=null;
  if(+a.sp>0)p=bPl.find(x=>!used.has(x)&&Math.abs((+x.s||0)-a.sp)<=60)||null; /* sp = duración de la sesión planificada que Intervals emparejó */
  if(p)used.add(p);
  out.push({kind:'bici',done:true,a,p,j,name:a.n||'Bici',s:+a.s,blocks:p?blocksOf(p):null,h:evHora(td,a.n,a.s)})});
 bPl.forEach(p=>{if(used.has(p))return;
  out.push({kind:'bici',done:false,a:null,p,pj:plS.indexOf(p),name:p.n||'Entrenamiento',s:+p.s||0,blocks:blocksOf(p),h:evHora(td,p.n,p.s)})});
 fzEntries(td,fAct,fPl,c).forEach(x=>out.push(x));
 /* sin sesión de bici en el calendario: la del Planificador, si tiene pasos */
 if(!out.some(x=>x.kind==='bici')){
  try{const pl=window.AFFAVP&&AFFAVP.list?AFFAVP.list().find(o=>o.date===td):null,B=pl?blocksFromPl(pl.s):null;
   if(B)out.unshift({kind:'bici',done:false,a:null,p:null,pj:-1,name:(pl.s&&pl.s.type)||'Sesión del Planificador',s:sumS(B),blocks:B,pl,h:null,fromPl:true})}catch(e){}}
 /* v211: el día de una etapa con GPX, la salida de bici pendiente es la de Pacing (una sola pauta) */
 let H=null;try{H=window.AFFHOJA&&AFFHOJA.sesion(td)}catch(e){console.error('Inicio · etapa',e)}
 if(H&&!out.some(x=>x.kind==='bici'&&x.done)){
  const i=out.findIndex(x=>x.kind==='bici'),x=i>=0?out[i]:{kind:'bici',done:false,a:null,p:null,pj:-1,name:H.name,h:null};
  const rest=out.filter(o=>o.kind!=='bici');out.length=0;out.push(Object.assign({},x,{s:H.s,blocks:H.blocks,fromPl:false,hoja:true}),...rest)}
 out.sort((x,y)=>(x.kind===y.kind?0:x.kind==='bici'?-1:1)||(x.h&&y.h?(x.h<y.h?-1:1):0));
 return out}

/* ---------- Nutrición: lectura (NUT) y escritura por su pantalla ---------- */
const NUTok=()=>!!(window.NUT&&typeof NUT.day==='function');
const nutS=()=>{try{return window.NUT&&NUT._s?NUT._s():null}catch(e){return null}};
const nutRoot=()=>{const h=$('nutri');return h&&h.shadowRoot};
function nutIntra(td){try{return window.NUT&&NUT.intra?NUT.intra(td):null}catch(e){return null}}
function nutPar(){try{return window.NUT&&NUT.par?NUT.par():null}catch(e){return null}}
const MEALS=[['des','Desayuno'],['com','Comida'],['mer','Merienda'],['cen','Cena'],['int','Intraentreno'],['sna','Snack']];
/* lo registrado en Comidas (localStorage «comidas»): g por comida, misma regla de cantidades que Comidas y Nutrición */
function registrado(td){
 const d=jget('comidas',{})[td],o={};if(!d||typeof d!=='object')return o;
 MEALS.forEach(([id])=>{const it=d[id];if(!Array.isArray(it)||!it.length)return;
  let ch=0,p=0,g=0;it.forEach(x=>{const f=x.m==='u'?(+x.q||0):(+x.q||0)/100;ch+=(+x.ch||0)*f;p+=(+x.p||0)*f;g+=(+x.g||0)*f});
  o[id]={ch:rd(ch),p:rd(p),g:rd(g)}});
 return o}
const kcal=m=>m.ch*4+m.p*4+m.g*9;
function nutHoy(td){
 const sn=NUTok()?NUT.day(td):null,reg=registrado(td);
 /* v127: intra y snack solo cuentan si la pauta del día los tiene activos (como comDia() de Nutrición y realMeals() de aff-dia.js); sin pauta, se cuentan */
 const act=id=>!((id==='int'||id==='sna')&&sn&&sn.m&&sn.m[id]&&!sn.m[id].on);
 const T={ch:0,p:0,g:0};Object.keys(reg).forEach(k=>{if(!act(k))return;T.ch+=reg[k].ch;T.p+=reg[k].p;T.g+=reg[k].g});
 const obj=sn&&sn.tot?{ch:+sn.tot.ch||0,p:+sn.tot.p||0,g:+sn.tot.g||0}:null;
 const meals=MEALS.filter(([id])=>{const m=sn&&sn.m&&sn.m[id];return id==='int'||id==='sna'?(!!(m&&m.on)||(!!reg[id]&&act(id))):true}).map(([id,n])=>{
  let h='';try{h=window.NUT&&NUT.hora?NUT.hora(td,id):''}catch(e){}
  return{id,n:id==='int'?'Intra':n,hora:id==='int'?'':h,on:!!reg[id]}});
 return{td,hasPlan:!!obj,obj,cons:T,kcons:kcal(T),kobj:obj?kcal(obj):null,meals,kjP:sn?+sn.kjP||0:null,kjR:sn?sn.kjR:null,susp:!!(sn&&sn.susp)}}

/* escribe «kJ reales» en Nutrición como lo haría el usuario (misma regla que aff-dia.js; la marca es la suya, «aff-dia-v1») */
function markAuto(k,kj){const D=jget(DK,{});D.auto=D.auto||{};D.auto[k]=String(rd(kj));jset(DK,D)}
function autoFill(k,kj){
 try{if(!NUTok())return;const sn=NUT.day(k);if(!sn||sn.susp||!(kj>0))return;
  const cur=String(sn.kjR==null?'':sn.kjR).trim(),D=jget(DK,{}),a=D.auto&&D.auto[k];
  if(cur!==''&&String(a)!==cur)return;
  const val=String(rd(kj));if(cur===val){if(String(a)!==val)markAuto(k,kj);return}
  const S=nutS(),r=nutRoot();if(!S||!r||S.date!==k)return;
  const inp=r.getElementById('kjR');if(!inp||inp.disabled)return;
  inp.value=val;inp.dispatchEvent(new Event('input',{bubbles:true}));markAuto(k,kj)}catch(e){}}

/* digestión de la sesión j del día (Nutrición: S.dig[fecha][j] = {d 0-3|null, p 1|0, u 'HH:MM'}) */
function digGet(k,j){const S=nutS(),a=S&&S.dig&&S.dig[k]&&S.dig[k][j];return a||{}}
function normHM(s){const m=String(s==null?'':s).trim().match(/^(\d{1,2})[:.hH]?(\d{2})$/);if(!m)return'';const h=+m[1],n=+m[2];return h>23||n>59?'':(h<10?'0':'')+h+':'+(n<10?'0':'')+n}
function digSet(k,j,f,v){ /* f: g (0-3 o ''), p (bool), u (HH:MM o '') */
 const S=nutS(),r=nutRoot();let ok=false;
 try{if(S&&r){
   if(S.date!==k){const b=r.querySelector('.dc[data-k="'+k+'"]');if(b)b.click()}
   const el=r.getElementById('d'+f+j);
   if(el){if(f==='p')el.checked=!!v;else el.value=v==null?'':String(v);el.dispatchEvent(new Event('change',{bubbles:true}));ok=true}}}catch(e){}
 if(!ok&&S){ /* sin su pantalla de digestión (p. ej. sesión sin hora en Nutrición): se escribe en su estado y se pide el recálculo */
  try{const A=S.dig[k]||(S.dig[k]=[]);while(A.length<=j)A.push({});const a=A[j]||(A[j]={});
   if(f==='g')a.d=(v===''||v==null)?null:Math.max(0,Math.min(3,+v));else if(f==='p')a.p=v?1:0;else{if(v)a.u=v;else delete a.u}
   if(window.NUT&&NUT.refresh)NUT.refresh();ok=true}catch(e){}}
 return ok}

/* ---------- criterio de intra (tabla 6.1, 04_REGLAS §15) ---------- */
function intensaDe(s){
 const P=nutPar()||{},z4=+P.z4min||20,B=s.blocks;let m4=null;
 if(B){m4=0;B.forEach(b=>{if(zOf(pctMid(b))>=4)m4+=b.s});m4=m4/60}
 const o=s.a||s.p||{};
 return(m4!=null&&m4>=z4)||(+o.iff>=(+P.intIF||0.8))||/sweet|umbral|threshold|vo2|series|subidas|test/i.test(s.name||'')}
/* ¿pide aporte de CH la sesión? Primero lo que prevé Nutrición (NUT.intra); sin pauta suya, la tabla con sus parámetros */
function needIntra(s,I){
 if(s&&s.hoja){const n=window.AFFHOJA&&AFFHOJA.need();if(n)return n}
 if(I&&I.man)return{need:+I.g>0,g:+I.g||0,chh:null,src:'nut',man:true};
 if(I&&Array.isArray(I.ss)&&I.ss.length){
  const q=s.pj!=null&&s.pj>=0?I.ss[s.pj]:(I.ss.length===1?I.ss[0]:null);
  if(q)return{need:q.g>0,g:+q.g||0,chh:+q.chh||null,src:'nut',tr:q.tr}}
 const P=nutPar()||{},m=(s.s||0)/60,d0=+P.iD0||60,d1=+P.iD1||90,I2=intensaDe(s);
 let need=false;
 if(m>d0)need=m<=d1?(I2?(+P.iCorta>=0?+P.iCorta:30)>0:(+P.iCortaS||0)>0):true;
 return{need,g:null,chh:null,src:'tabla'}}

/* ---------- avituallamiento (AFFDIA) ---------- */
function loadAvit(B){
 try{const root=$('avAutoRoot');if(!root||!B||!B.length)return false;
  go(12);
  let ta=$('aaT');if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');if(!ta||!bt)return false;
  ta.value='Sesión de hoy\n'+B.map(b=>'- '+b.n+' '+(+(+b.min).toFixed(2))+'m '+b.pct+'%').join('\n');
  ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  const g=root.querySelector('[data-a="go"]');if(g)g.click();return true}catch(e){return false}}

function nutKjNote(td,B,ftp){
 try{if(!B||!NUTok())return'';const sn=NUT.day(td);if(!sn||sn.susp||String(sn.kjR==null?'':sn.kjR).trim()!=='')return'';
  const est=estKj(B,ftp),nut=+sn.kjP||0;
  if(!(est>0))return'';
  if(nut===0)return'<p class="pi-w">Nutrición no prevé entreno hoy (0 kJ), pero la sesión es de ≈ '+nf(est)+' kJ. <button type="button" class="pi-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
  const dp=(est-nut)/nut*100;
  if(Math.abs(dp)>10)return'<p class="pi-w">Los kJ de la sesión (≈ '+nf(est)+') difieren un '+nf(Math.abs(dp))+' % de los de la pauta de Nutrición ('+nf(nut)+'). <button type="button" class="pi-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
 }catch(e){}return''}
/* ---------- Estado de forma y Bienestar a 7 días ---------- */
const DAY_MS=864e5;
function forma(){
 try{if(typeof FIT==='undefined'||!FIT||!Array.isArray(FIT.ctl)||!FIT.ctl.length)return null;
  const n=FIT.ctl.length,i=n-1,c=FIT.ctl[i],a=FIT.atl[i];if(!(c>0)&&!(a>0))return null;
  const j=Math.max(0,i-7),sl=arr=>arr.slice(j,i+1),c7=FIT.ctl[j],a7=FIT.atl[j];
  let fecha=null;try{if(typeof FD0!=='undefined')fecha=new Date(FD0+i*DAY_MS).toISOString().slice(0,10)}catch(e){}
  return{ctl:c,atl:a,tsb:c-a,dctl:c-c7,datl:a-a7,dtsb:(c-a)-(c7-a7),sc:sl(FIT.ctl),sa:sl(FIT.atl),st:sl(FIT.ctl).map((x,k)=>x-sl(FIT.atl)[k]),fecha,dias:i-j}}catch(e){return null}}
function bienestar(td){
 try{if(typeof BI==='undefined'||!BI||!Array.isArray(BI.hrv))return null;
  const p=td.split('-'),B0=Date.UTC(2026,6,1),ti=Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-B0)/DAY_MS),i1=Math.min(ti,BI.hrv.length-1);if(i1<0)return null;
  const val=(a,k)=>{let v=a&&a[k];if(v==null||v===''||!isFinite(v))return null;v=+v;return v},
  ser=(a,conv)=>{const o=[];for(let k=i1-6;k<=i1;k++){let v=k>=0?val(a,k):null;o.push(v!=null&&conv?conv(v):v)}return o},
  prev=(a,conv)=>{const o=[];for(let k=i1-13;k<=i1-7;k++){let v=k>=0?val(a,k):null;if(v!=null)o.push(conv?conv(v):v)}return o},
  mean=v=>{const x=v.filter(q=>q!=null);return x.length?x.reduce((s,q)=>s+q,0)/x.length:null},
  sl=v=>v>24?v/3600:v;
  const M=(a,conv)=>{const s=ser(a,conv),m=mean(s),pm=mean(prev(a,conv));return{s,m,d:(m!=null&&pm!=null)?m-pm:null,n:s.filter(q=>q!=null).length}};
  const r={sueno:M(BI.sl,sl),hrv:M(BI.hrv),rhr:M(BI.rhr)};
  /* sensaciones de las sesiones de los últimos 7 días (escala del calendario: 1 fuerte · 5 débil) */
  const c=cal(),d0=new Date(Date.UTC(+p[0],+p[1]-1,+p[2])-6*DAY_MS).toISOString().slice(0,10),fe=c?(c.act||[]).filter(a=>a.d>=d0&&a.d<=td&&a.fe!=null&&isFinite(+a.fe)&&+a.fe>=1&&+a.fe<=5).map(a=>+a.fe):[];
  r.sens=fe.length?{m:mean(fe),n:fe.length}:null;
  r.hasAny=['sueno','hrv','rhr'].some(k=>r[k].n>0)||!!r.sens;
  const fch=new Date(B0+i1*DAY_MS).toISOString().slice(0,10);r.fecha=fch;
  return r}catch(e){return null}}
function fmtD(k){try{return new Date(k+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}catch(e){return k}}
/* ---------- piezas de presentación (v205, «El panel») ---------- */
const svg=(d,s,vb,extra)=>'<svg aria-hidden="true" focusable="false" width="'+s+'" height="'+s+'" viewBox="'+(vb||'0 0 16 16')+'" '+(extra||'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"')+'>'+d+'</svg>';
const CHEV=svg('<path d="M6 4L10 8L6 12"/>',16),CHEVD=svg('<path d="M4 6L8 10L12 6"/>',16),CHECK=svg('<path d="M3 8.5L6.5 12L13 4.5"/>',22);
const IC_BIKE=svg('<circle cx="-6" cy="3" r="4"/><circle cx="6.5" cy="3" r="4"/><path d="M-6,3L-2.5,-4H4L6.5,3M-2.5,-4L0,3L4,-4M3,-7H6"/>',28,'-11 -11 22 22','fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"');
const IC_GYM=svg('<path d="M-6,-5V5M-9,-2.5V2.5M6,-5V5M9,-2.5V2.5M-6,0H6"/>',28,'-11 -11 22 22','fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"');
const IC_MOON=svg('<path d="M12.5 10A5.5 5.5 0 0 1 6 3.5A5.5 5.5 0 1 0 12.5 10Z"/>',24,null,'fill="none" stroke="#3A3947" stroke-width="1.6" stroke-linejoin="round"');
const IC_FORK=svg('<path d="M-5,-8V-2A3,3 0 0 0 1,-2V-8M-2,-8V8M6,8V-8C3,-6 3,-1 3,1H6"/>',22,'-11 -11 22 22','fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"');
const IC_HEART=svg('<path d="M0,8S-8,3 -8,-3A4.5,4.5 0 0 1 0,-5.5A4.5,4.5 0 0 1 8,-3C8,3 0,8 0,8Z"/>',26,'-11 -11 22 22','fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"');
const sym=(d,s)=>svg(d,s,'-13 -13 26 26','');
const IC_GEL='<path d="M-6,-11H6V-7L8,-4V11H-8V-4L-6,-7Z" fill="#F4B860"/><path d="M-6,-8H6" stroke="#9A6412" stroke-width="1.6"/><path d="M1.5,-3L-3,3H0L-1.5,8L3.5,1.5H.5Z" fill="#6B430A"/>';
const IC_GUA='<path d="M-10,-4L0,-9L10,-4V5L0,10L-10,5Z" fill="#F08CA0"/><path d="M-10,-4L0,1L10,-4L0,-9Z" fill="#FBC3CD"/><path d="M0,1V10" stroke="#A83E56" stroke-width="1.4"/>';
const IC_EXTRA='<rect x="-11" y="-7" width="22" height="14" rx="5" fill="#C9A06B"/><path d="M-4,-7V7M3,-7V7" stroke="#6B430A" stroke-width="1.4"/>';
let uid=0;
function bottle(frac,big){const id='pib'+(++uid),w=big?38:32,h=big?66:56;
 return'<svg aria-hidden="true" width="'+w+'" height="'+h+'" viewBox="0 0 26 46"><defs><clipPath id="'+id+'"><rect x="2" y="9" width="22" height="35" rx="5"/></clipPath></defs><rect x="9" y="1" width="8" height="5" rx="3" fill="#4A4A55"/><rect x="4" y="4" width="18" height="5.5" rx="2.5" fill="#4A4A55"/><g clip-path="url(#'+id+')"><rect y="9" width="26" height="37" fill="#E6E3F0"/><rect y="'+(44-35*Math.max(0,Math.min(1,frac))).toFixed(1)+'" width="26" height="46" fill="#5DBE96"/></g></svg>'}
const bagIc='<svg aria-hidden="true" width="46" height="62" viewBox="0 0 46 62"><path d="M5,8H41L43,56A4,4 0 0 1 39,60H7A4,4 0 0 1 3,56Z" fill="#E6E3F0"/><path d="M4.2,30H41.9L43,56A4,4 0 0 1 39,60H7A4,4 0 0 1 3,56Z" fill="#F7F3E4"/><rect x="4" y="4" width="38" height="8" rx="3" fill="#5B5BD6"/></svg>';

const f1=x=>(Math.round((+x||0)*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const durS=s=>{const m=rd(s/60),h=Math.floor(m/60),r=m%60;return h?h+' h'+(r?' '+String(r).padStart(2,'0'):''):r+' min'};
const RANK={clave:['Clave','#B5432B'],sec:['Secundaria','#B58A0F'],com:['Complemento','#1F7A5C']};
const rankOf=n=>{const m=/^\s*\[(CLAVE|SEC|COM)\]/i.exec(n||'');return m?m[1].toLowerCase():''};
const corto=n=>String(n||'Sesión').replace(/^\s*\[(CLAVE|SEC|COM)\]\s*/i,'');
const chip=(t,cls)=>'<span class="pi-chip '+(cls||'')+'">'+t+'</span>';
const card=(h,cls,label)=>'<article class="pi-card'+(cls?' '+cls:'')+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+h+'</article>';
const kpis=L=>'<div class="pi-kp">'+L.map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const toMin=h=>+h.slice(0,2)*60+ +h.slice(3,5);
const hhmm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');

/* hora de la sesión: la del Planificador y, si no la tiene, la del evento (misma regla que Nutrición y Calendario › Diaria) */
function hora(s,td){let ph=null;try{ph=window.AFFP&&AFFP.horaDia?AFFP.horaDia(td):null}catch(e){}
 const p=ph&&ph[s.kind==='fuerza'?'fuerza':'bici'];return(p&&p.h)||s.h||''}

/* ---------- estado para entrenar (Preparación diaria, AFFPREP: mismos estados y límites) ---------- */
function prep(td){try{return window.AFFPREP?AFFPREP.readiness(td):null}catch(e){console.error('Inicio · preparación',e);return null}}
function tsbDe(td){try{return window.AFFPREP&&AFFPREP.tsb?AFFPREP.tsb(td):null}catch(e){return null}}
const MOT={hrv:'HRV por debajo de tu base',rhr:'FC en reposo elevada',sleep:'sueño por debajo de tu media'};
function senales(R,td){
 const S=(R&&R.senales)||[],d=(R&&R.datos)||{},t=tsbDe(td);
 const ad=k=>{const s=S.find(x=>x.key===k);return !s||!s.disponible?'nd':s.adversa?'mal':'ok'};
 const v=(k,dec,u)=>d[k]&&isNm(d[k].a)?nf(d[k].a,dec)+(u||''):'—';
 return[['Sueño',v('sleep',1,' h'),ad('sleep')],['HRV',v('hrv',0),ad('hrv')],['FC',v('rhr',0),ad('rhr')],['TSB',t?sg(t.valor,1):'—',ad('tsb')]].map(x=>x[1]==='—'?[x[0],x[1],'nd']:x)}
function tsbCuando(td){const t=tsbDe(td);if(!t)return'';const ay=new Date(Date.parse(td+'T00:00:00Z')-864e5).toISOString().slice(0,10);return t.fila===ay?'TSB de ayer':'TSB del '+fmtD(t.fila)}
/* con un solo motivo de HRV, FC o sueño se añaden las dos medias que se comparan */
function cifras(R,texto){
 if(!R||!R.motivos||R.motivos.length!==1)return texto;
 const k=Object.keys(MOT).find(x=>MOT[x]===R.motivos[0]),d=k&&R.datos&&R.datos[k];
 if(!d||!isNm(d.a)||!isNm(d.b))return texto;
 const dec=k==='sleep'?1:0;return texto+' ('+nf(d.a,dec)+' frente a '+nf(d.b,dec)+')'}
function estado(S,td){
 const R=prep(td);if(!R)return null;
 const pend=S.filter(x=>!x.done),done=S.filter(x=>x.done);
 let L=[];try{L=pend.map(s=>({s,l:AFFPREP.linea(R,s)}))}catch(e){}
 const otros=L.filter(x=>x.l.nivel!=='ok');
 let cls,tit,sub;
 if(R.estado==='sin_dato_hoy'){cls='nd';tit='Sin dato de hoy';sub='Falta el sueño de anoche. Se valorará cuando llegue'}
 else if(R.estado==='sin_datos'){cls='nd';tit='Sin datos suficientes';sub='No hay registros para valorar'}
 else{
  const comp=R.estado==='comprometida',rev=R.estado==='precaucion'&&otros.length>0;
  cls=comp?'al':R.estado==='precaucion'?'av':'ok';
  tit=comp?'Recuperación comprometida':rev?'Revisa la sesión':!S.length?(R.estado==='normal'?'Estado normal':'Precaución'):'Listo para entrenar';
  const txt=x=>cifras(R,x.l.texto),quien=x=>x.s.kind==='fuerza'?'Fuerza':'Bici';
  if(!S.length)sub='Sin sesión prevista'+(R.motivos.length?' · '+cifras(R,R.motivos.join(', ')):'');
  else if(otros.length)sub=L.length>1?otros.map(x=>quien(x)+': '+txt(x)).join('. '):txt(otros[0]);
  else sub=L.length>1?'Las dos sesiones, compatibles':'Compatible con tu estado';
  if(S.length&&R.estado==='precaucion'&&!rev&&R.motivos.length)sub+=' · Precaución: '+cifras(R,R.motivos.join(', '))}
 let falta='',manana=false;
 if(done.length&&pend.length){manana=true;falta='Falta: '+pend.map(x=>corto(x.name)).join(' y ')}
 return{R,cls,tit,sub,falta,manana}}
const ICO={ok:CHECK,av:svg('<path d="M8 3V9M8 12.5V13"/>',22),al:svg('<path d="M8 3V9M8 12.5V13"/>',22),nd:svg('<path d="M4 8H12"/>',22)};
function estadoCard(E,td){
 const sig=senales(E.R,td),nd=E.R.estado==='sin_dato_hoy';
 return'<section class="pi-st '+E.cls+'" aria-label="Estado para entrenar">'
  +'<button type="button" class="pi-sth" data-ia="go" data-n="13" aria-label="'+esc(E.tit+'. '+(E.falta?E.falta+'. ':'')+E.sub+'. Abrir el Planificador')+'"><i>'+ICO[E.cls]+'</i><span><b>'+esc(E.tit)+'</b>'+(E.falta?'<span class="pi-falta">'+esc(E.falta)+'</span>':'')+'<small>'+esc(E.sub)+'</small></span>'+CHEV+'</button>'
  +'<p class="pi-cap">'+(E.manana?'Estado de esta mañana · ':'')+'Medias de 7 días'+(tsbCuando(td)?' · '+tsbCuando(td):'')+'</p>'
  +'<div class="pi-sig">'+sig.map(x=>'<div class="'+(nd?'nd':x[2])+'"><small><i></i>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div>'
  +((E.sint?E.rev0:E.cls==='av'&&E.tit==='Revisa la sesión'||E.cls==='al')?'<button type="button" class="pi-rev" data-ia="go" data-n="13">Revisar en el Plan</button>':'')+'</section>'}
function estadoLinea(E,td){
 const s=senales(E.R,td),tit=E.sint?E.tit:{normal:'Recuperación normal',precaucion:'Precaución',comprometida:'Recuperación comprometida',sin_dato_hoy:'Sin dato de hoy',sin_datos:'Sin datos suficientes'}[E.R.estado]||'Estado';

 return'<button type="button" class="pi-line '+E.cls+'" data-ia="go" data-n="13">'+IC_HEART+'<span><b>'+tit+'</b><small>Medias de 7 días: '+s.slice(0,3).map(x=>x[0]+' '+x[1]).join(' · ')+' · '+(tsbCuando(td)||'TSB')+': '+s[3][1]+'</small></span>'+CHEV+'</button>'}

/* ---------- sesiones ---------- */
function perfil(B){
 const W=326,base=76,T=sumS(B),mx=Math.max(100,...B.map(b=>Math.max(b.p1,b.p2))),hh=p=>Math.max(6,(p-20)/(mx-20)*(base-9));
 const col=p=>{const z=zOf(rd(p));return z===1?'#C9C6D6':z===2?'#7FC8AC':z<=4?'#F4B860':'#E8785C'};
 let x=0,sv='',top=null;
 B.forEach(b=>{const w=b.s/T*W,h1=hh(b.p1),h2=hh(b.p2),xe=x+w,z=zOf(rd(pctMid(b)));
  sv+='<path d="M'+x.toFixed(1)+','+base+'V'+(base-h1).toFixed(1)+'L'+Math.min(W,xe+.5).toFixed(1)+','+(base-h2).toFixed(1)+'V'+base+'Z" fill="'+col(pctMid(b))+'"/>';
  if(z>=3&&(!top||pctMid(b)*b.s>top.v))top={v:pctMid(b)*b.s,x:x+w/2,y:base-Math.max(h1,h2),t:ZN[z-1]+' '+rd(b.s/60)+' min'};
  x=xe});
 if(top)sv+='<text x="'+Math.max(48,Math.min(W-48,top.x)).toFixed(1)+'" y="'+Math.max(11,top.y-6).toFixed(1)+'" text-anchor="middle" font-size="14.2" font-weight="600" fill="#62626E">'+top.t+'</text>';
 const step=T/3600>7?2:1;let ax='';for(let h=0;h*3600<=T-600;h+=step)ax+='<text x="'+(h===0?0:h*3600/T*W).toFixed(1)+'" y="94" text-anchor="'+(h===0?'start':'middle')+'" font-size="14.2" fill="#62626E">'+h+' h</text>';
 return'<svg role="img" aria-label="'+esc('Estructura de la sesión: '+B.length+' bloques, '+dur(T))+'" viewBox="0 0 '+W+' 98" width="100%" class="pi-prof">'+sv+ax+'</svg>'}
function bikeKpis(s,ftp){
 const o=s.p||{},B=s.blocks,L=[[s.s?durS(s.s):'—','duración']];
 if(o.tss!=null)L.push([nf(o.tss),'TSS']);
 if(B){L.push(['≈ '+nf(estKj(B,ftp)*1000/sumS(B))+' W','media estimada'])}else if(o.iff!=null)L.push([nf(o.iff,2),'IF']);
 return kpis(L)}
const sinRecibir=(s,h)=>!s.done&&h&&toMin(h)+(s.s||0)/60<nowMin()?'<div class="pi-soft"><b>Sin actividad recibida todavía.</b><span>Si ya la has hecho, aparecerá al sincronizar.</span></div>':'';
function zonas(zp){
 if(!Array.isArray(zp)||zp.length<7)return'';const T=zp.reduce((a,x)=>a+(+x||0),0);if(!(T>0))return'';
 const C=['#ADA6C0','#5DBE96','#F4B860','#E89A3C','#E8785C','#C9503A','#7A2E22'];
 return'<div class="pi-zb" aria-hidden="true">'+zp.map((x,i)=>x>0?'<i style="flex:'+x+';background:'+C[i]+'"></i>':'').join('')+'</div><div class="pi-zl">'+zp.map((x,i)=>x/T>=.01?'<span><i style="background:'+C[i]+'"></i>Z'+(i+1)+' '+durS(x)+'</span>':'').join('')+'</div>'}
function bikeCard(s,td,ftp){
 const h=hora(s,td),r=RANK[rankOf(s.name)];
 if(s.done){const a=s.a,tp=+a.tp>0?+a.tp:(s.p&&+s.p.tss>0?+s.p.tss:null),sp=+a.sp>0?+a.sp:(s.p&&+s.p.s>0?+s.p.s:null),L=[[durS(a.s),sp?'de '+durS(sp):'duración']];
  if(a.tss!=null)L.push([nf(a.tss),tp?'TSS de '+nf(tp):'TSS']);
  if(+a.pm>0)L.push([nf(a.pm)+' W','media']);
  if(+a.fc>0)L.push([nf(a.fc),'lpm']);
  return card('<div class="pi-h"><div><small>Hecho hoy</small><h3>'+esc(corto(s.name))+'</h3></div><span class="pi-ok" role="img" aria-label="Hecha">'+CHECK+'</span></div>'+zonas(a.zp)+kpis(L)+sud(td,s)+esf(td,s),'','Sesión realizada')}
 const when=h?(toMin(h)+(s.s||0)/60<nowMin()?'Prevista a las ':'Hoy a las ')+h:'Hoy';
 return card('<div class="pi-h"><div><small>'+when+(s.fromPl?' · Planificador':'')+'</small><h3>'+esc(corto(s.name))+'</h3></div>'+(r?'<span class="pi-chip" style="background:'+r[1]+';color:#fff">'+r[0]+'</span>':'')+'</div>'
  +(s.blocks?perfil(s.blocks):'')+bikeKpis(s,ftp)+(s.blocks?'':'<p class="pi-note">La sesión no trae pasos: sin perfil ni potencia estimada.</p>')+sinRecibir(s,h)+kjAviso(td,s.blocks,ftp)+sud(td,s),'','Sesión planificada')}
/* v237: línea de esfuerzo (aff-esfuerzo.js); sin ese archivo no sale nada */
const esf=(td,s)=>{try{return window.AFFESF?AFFESF.inicio(s,td):''}catch(e){console.error('Inicio · esfuerzo',e);return''}};
/* v232: sudoración (aff-sudor.js); sin ese archivo no sale nada */
const sud=(td,s)=>{try{return window.AFFSUD?AFFSUD.inicio(td,s):''}catch(e){console.error('Inicio · sudoración',e);return''}};
function kjAviso(td,B,ftp){const t=nutKjNote(td,B,ftp);return t}

/* Fuerza: prescripción (Planificador, la misma fuente que Fuerza) y registro «fz2» */
const fzDet=e=>{try{return window.AFFSETS?AFFSETS.detail(e):null}catch(x){return null}};
const fzVol=e=>{try{if(window.AFFSETS)return AFFSETS.volume(e)}catch(x){}return exFull(e)?e.s*e.r*e.k:0};
const rows=s=>s.rx&&Array.isArray(s.rx.rows)?s.rx.rows:null;
const tplOf=s=>(window.FZAPI&&FZAPI.tpl&&FZAPI.tpl[s.l])||[];
const kgTxt=e=>{const d=fzDet(e);if(d){const eq=d.every(x=>x.k===d[0].k);return eq?fk(d[0].k)+' kg':d.map(x=>fk(x.k)).join('/')+' kg'}return isNm(e.k)?fk(e.k)+' kg':'—'};
const repTxt=e=>{const d=fzDet(e);if(d)return d.map(x=>x.r).join('/');return isNm(e.s)&&isNm(e.r)?e.s+' × '+e.r:'—'};
const xrow=(n,mid,kg,cls)=>'<li class="'+(cls||'')+'"><b>'+esc(n)+'</b>'+(mid?'<span>'+esc(mid)+'</span>':'')+(kg?'<em>'+esc(kg)+'</em>':'')+'</li>';
function fzBtn(s){return s.reg?'<button type="button" class="pi-b" data-ia="fz" data-k="'+s.reg.k+'" data-l="'+esc(s.reg.l)+'">Editar en Fuerza</button>'
 :'<button type="button" class="pi-b p" data-ia="fz" data-k="'+(s.k==null?'':s.k)+'" data-l="'+esc(s.l)+'">'+(s.done?'Anotar en Fuerza':'Registrar en Fuerza')+'</button>'}
const nSets=s=>{const R=rows(s);return R?R.reduce((a,r)=>a+(+r.s||0),0):0};
const uniq=a=>a.every(x=>x===a[0])?a[0]:null;
function fzRegInfo(s){const ex=s.reg.ex,sets=ex.reduce((a,e)=>a+(isNm(e.s)?e.s:0),0),vol=ex.reduce((a,e)=>a+fzVol(e),0),p=nSets(s);return{ex,sets,vol,p}}
function fzBody(s,grid){
 const R=rows(s);let h='';
 if(s.reg){const I=fzRegInfo(s);
  h='<ul class="pi-xl'+(grid?' grid':'')+'">'+I.ex.map(e=>grid?xrow(e.n,'',kgTxt(e),'done'):xrow(e.n,repTxt(e),kgTxt(e),'done')).join('')
   +(R?R.filter(r=>!I.ex.some(e=>e.n===r.n)).map(r=>xrow(r.n,grid?'':'pendiente',r.kTxt,'off')).join(''):'')+'</ul>';
  if(s.reg.note&&String(s.reg.note).trim())h+='<p class="pi-note">'+esc(s.reg.note)+'</p>';return h}
 if(s.done)h+='<p class="pi-note">El calendario la da por hecha, pero no hay series anotadas en Fuerza.</p>';
 if(R){h+='<ul class="pi-xl'+(grid?' grid':'')+'">'+R.map(r=>xrow(r.n,grid?'':r.s+' × '+r.rr,r.kTxt)).join('')+'</ul>';
  if(R.some(r=>/≈/.test(r.kTxt)))h+='<p class="pi-note">«≈»: carga estimada por cambio de repeticiones.</p>';
  if(R.some(r=>r.prov))h+='<p class="pi-note">Hay cargas provisionales.</p>'}
 else{const t=tplOf(s);h+=t.length?'<ul class="pi-xl'+(grid?' grid':'')+'">'+t.map(n=>xrow(n,'','')).join('')+'</ul><p class="pi-note">No hay prescripción de cargas para esta semana: genera el ciclo en el Planificador.</p>':'<p class="pi-note">La prescripción de la sesión está en Fuerza.</p>'}
 return h}
function fzHead(s){
 const R=rows(s),ss=R?uniq(R.map(r=>String(r.s))):null,rir=s.rx&&s.rx.rirTxt;
 return[ss?ss+' series':'',rir?'RIR '+rir:''].filter(Boolean).join(' · ')}
function fzName(s){return/fuerza/i.test(s.name)&&/sesi[oó]n\s+[AB]\b/i.test(s.name)?corto(s.name).replace(/\s*\([^)]*\)\s*$/,''):'Fuerza · Sesión '+s.l}
function gymCard(s,td){
 const h=hora(s,td),R=rows(s),n=R?R.length:tplOf(s).length;
 let k;
 if(s.reg){const I=fzRegInfo(s);k=[[s.s>0?durS(s.s):String(I.ex.length),s.s>0?'duración':'ejercicios'],[I.sets+(I.p?' de '+I.p:''),'series'],[I.vol>0?nf(I.vol)+' kg':'—','volumen']]}
 else{const ss=R?uniq(R.map(r=>String(r.s))):null;k=[[s.s>0?durS(s.s):'—','duración'],[ss?n+' × '+ss:String(n||'—'),ss?'ejercicios × series':'ejercicios'],[s.rx&&s.rx.rirTxt?'RIR '+esc(s.rx.rirTxt):'—','objetivo']]}
 return card('<div class="pi-h"><span class="pi-ic gym">'+IC_GYM+'</span><div><small>'+(s.done?'Hecho hoy':h?'Hoy a las '+h:'Hoy')+(s.rx&&s.rx.deload?' · descarga':'')+'</small><h3>'+esc(fzName(s))+'</h3>'+(s.reg?'<span class="pi-reg">✓ Registrada</span>':'')+'</div></div>'+kpis(k)+fzBody(s)+fzBtn(s),'','Sesión de fuerza')}
/* dos sesiones o más: una sola tarjeta, por hora */
function manyCard(S,td,ftp){
 const L=S.map(s=>({s,h:hora(s,td)})).sort((a,b)=>String(a.h||'99').localeCompare(String(b.h||'99')));
 const tot=S.reduce((a,s)=>a+(s.done&&s.a?+s.a.s||0:s.s||0),0);
 let vistaSud=false; /* v232: un solo campo de sudoración en el día */
 let h='<div class="pi-h"><h4>Hoy, '+(S.length===2?'dos':S.length)+' sesiones</h4>'+(tot?'<small>'+durS(tot)+' en total</small>':'')+'</div>',prev=null;
 L.forEach(x=>{const s=x.s,fz=s.kind==='fuerza',len=s.done&&s.a?+s.a.s:s.s;
  if(prev&&prev.h&&x.h&&prev.len){const gap=toMin(x.h)-toMin(prev.h)-rd(prev.len/60);if(gap>0&&gap<=60)h+='<p class="pi-gap"><span>'+gap+' min entre las dos</span></p>'}
  prev={h:x.h,len};
  let sub='',side='',body='';
  if(fz){if(s.reg){const I=fzRegInfo(s);sub=I.sets+(I.p?' series de '+I.p:' series')}else side=fzHead(s);
   body=(s.reg?'':fzBody(s,true))}
  else if(s.done){const a=s.a,tp=+a.tp>0?+a.tp:(s.p&&+s.p.tss>0?+s.p.tss:null);sub=[durS(a.s),a.tss!=null?nf(a.tss)+' TSS'+(tp?' de '+nf(tp):''):null,+a.pm>0?nf(a.pm)+' W':null,+a.fc>0?nf(a.fc)+' lpm':null].filter(Boolean).join(' · ')}
  else body=(s.blocks?perfil(s.blocks):'')+bikeKpis(s,ftp)+(s.blocks?'':'<p class="pi-note">La sesión no trae pasos.</p>')+sinRecibir(s,x.h)+kjAviso(td,s.blocks,ftp);
  if(!fz&&(!s.done||!vistaSud)){const q=sud(td,s);if(q){body+=q;vistaSud=true}}
  if(!fz&&s.done)body+=esf(td,s);
  const when=x.h?x.h+(len?' – '+hhmm(toMin(x.h)+rd(len/60)):''):'Hoy';
  h+='<div class="pi-ss"><div class="pi-h"><span class="pi-ic '+(fz?'gym':'bike')+'">'+(fz?IC_GYM:IC_BIKE)+'</span><div><small>'+when+'</small><h4>'+esc(fz?fzName(s):corto(s.name))+'</h4>'+(sub?'<span class="pi-sub">'+sub+'</span>':'')+'</div>'
   +(s.done?chip(fz&&s.reg?'✓ Registrada':'✓ Hecha','ok'):side?'<small class="pi-side">'+esc(side)+'</small>':'')+'</div>'+body+'</div>'});
 const pf=L.map(x=>x.s).find(s=>s.kind==='fuerza'&&!s.reg)||L.map(x=>x.s).find(s=>s.kind==='fuerza');
 if(pf)h+=fzBtn(pf);
 return card(h,'','Sesiones de hoy')}
function restCard(){
 /* v255: prueba de hoy sin sesión en Intervals ni GPX: no es un día de descanso */
 try{const p=nutS().plan[isoToday()],e=p&&p.eng&&p.eng.et;if(e&&e.stage&&e.h>0&&!e.susp){const m=Math.round(e.h*60);
  return card('<div class="pi-h"><div><small>Hoy, prueba '+esc(e.pr||'')+'</small><h3>'+esc(e.name)+'</h3></div></div><p class="pi-note">'+Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')+' y '+nf(p.kjPrev)+' kJ previstos. En ruta, '+nf((p.comidas.int||{}).ch||0)+' g de hidratos.</p><button type="button" class="pi-b" data-ia="go" data-n="10">Ver Nutrición</button>','','Prueba de hoy')}}catch(x){}
 return card('<div class="pi-h"><span class="pi-ic rest">'+IC_MOON+'</span><div><small>Hoy</small><h3>Descanso</h3></div></div><p class="pi-note">'+(cal()?(x=>x.bici||x.fuerza?'Has cancelado el entrenamiento de hoy en el Planificador.':'No hay entrenamiento ni fuerza en el calendario de hoy.')(cancelada(isoToday())):'Todavía no hay calendario cargado.')+'</p>'+(cal()?'':'<button type="button" class="pi-b" data-ia="go" data-n="8">Ir a Settings</button>'),'','Descanso')}

/* ---------- avituallamiento ---------- */
const AV=()=>window.AFFAUTO;
const avHead=(t,right,go)=>go?'<button type="button" class="pi-ch" data-ia="avopen" aria-label="'+t+': abrir Avituallamiento"><h4>'+t+'</h4>'+(right||'')+CHEV+'</button>':'<div class="pi-ch"><h4>'+t+'</h4>'+(right||'')+'</div>';
const sigB=B=>B.map(b=>(+(+b.min).toFixed(2))+'|'+b.pct).join(';');
let PLEG=true;
/* pauta que se enseña: la que tiene Avituallamiento si es la de esta sesión; si no, la calculada con la sesión de hoy */
function pautaDe(s){
 const D=window.AFFDIA,B=toAvit(s.blocks);
 let res=null;try{res=window.AFA&&AFA.res()}catch(e){}
 if(s.hoja&&res&&!!res.stops!==!!(window.AFFHOJA&&AFFHOJA.para(B.map(b=>({min:b.min,pct:b.pct})))))res=null;
 const auto=!window.AVMODE||AVMODE.get()==='auto';
 if(res&&auto&&res.tl&&sigB(res.tl)===sigB(B))return{r:res,B,live:true};
 if(!D||!D.avitPlan)return{err:'El módulo de avituallamiento no está disponible.',B};
 let r=null;try{r=D.avitPlan(B)}catch(e){return{err:(e&&e.message)||'error',B}}
 if(!r||r.err)return{err:(r&&r.err)||'',B};
 return{r,B,live:false}}
function listo(){
 try{const D=window.chkItems&&chkItems();if(!D||typeof CHK==='undefined'||!CHK||!CHK.cur)return false;
  const L=D.L.filter(t=>!/^(Rellenos de agua|Hacia el min)/.test(t));return L.length>0&&L.every(t=>CHK.cur.ck[t])}catch(e){return false}}
function cont(cls,ic,title,sub,ch,e,powder){
 return'<div class="pi-ct'+(cls?' '+cls:'')+'"><div class="pi-ci">'+ic+'</div><b>'+title+'</b><small>'+sub+'</small><span class="pi-g">'+f1(ch)+' g CH</span><span class="pi-e">'+f1(e)+' g Evolytes</span><small>'+powder+'</small></div>'}
const polvo=o=>[o.m?'Malto '+f1(o.m):'',o.f?'Fructosa '+f1(o.f):''].filter(Boolean).join('<br>')||(o.e?'Agua y Evolytes':'Solo agua');
function solidos(r){
 const u=r.used||{},CAT=window.AVCAT||{},L=[];
 if(u.g30)L.push([u.g30,'Gel30',30*u.g30,IC_GEL]);if(u.g45)L.push([u.g45,'Gel45',45*u.g45,IC_GEL]);if(u.gua)L.push([u.gua,'Guayaba',23*u.gua,IC_GUA]);
 (r.XK||[]).forEach(k=>{if(u[k]){const c=CAT[k]||{};L.push([u[k],c.n||k,isNm(c.ch)?c.ch*u[k]:null,IC_EXTRA])}});
 return L}
function avCuerpo(r,t){
 const nb=(r.bots||[]).length+(r.bag?r.nbag||0:0);
 let h='<div class="pi-cts n'+(nb>3?2:Math.max(1,nb))+'">';
 (r.bots||[]).forEach((b,i)=>{h+=cont('',bottle(b.ml/(b.cap||b.ml)*.92,b.ml>600),'Bidón '+(i+1),nf(b.ml)+' ml',b.ch,b.e||0,polvo(b))});
 if(r.bag&&r.nbag){const R=(r.ev||[]).filter(e=>e.ref&&/bolsa/.test(e.p));
  for(let k=0;k<r.nbag;k++){const t2=R[k]?rd(R[k].t):null;h+=cont('',bagIc,'Bolsa '+(k+1),t2!=null?'a las '+Math.floor(t2/60)+':'+String(t2%60).padStart(2,'0'):f1(r.bag.w)+' g',r.bag.ch,r.bag.e||0,polvo(r.bag))}}
 h+='</div>';
 const S=solidos(r);
 if(S.length)h+='<div class="pi-sols">'+S.map(x=>'<div>'+sym(x[3],34)+'<span><b>'+x[0]+' × '+esc(x[1])+'</b>'+(x[2]!=null?'<small>'+f1(x[2])+' g CH</small>':'')+'</span></div>').join('')+'</div>';
 const eTot=(+r.eTot||0)+(r.bag&&r.nbag?(r.bag.e||0)*r.nbag:0);
 let na='';try{const al=window.AVNA&&AVNA.alarm?AVNA.alarm(r.ev,r.naH,r.T):null;if(al&&al.bad)na=' Faltan unos '+nf(Math.round(al.miss/10)*10)+' mg de sodio.'}catch(e){}
 if(eTot>0||na)h+='<p class="pi-w">'+(eTot>0?'Evolytes: '+f1(eTot)+' g en total.':'')+na+'</p>';
 return h}
function avCard(s,td,I,two){
 const tit='Avituallamiento'+(two?' · bici':''),nd=needIntra(s,I);
 if(!nd.need)return card(avHead(tit,chip('Sin intra previsto',''))+'<p class="pi-note">Nutrición no lo pide para esta salida.</p>','av',tit);
 const prevé=nd.src==='hoja'?'Etapa: '+nf(nd.chh)+' g/h, '+nf(nd.g)+' g CH (tu cifra, sin intra de Nutrición).':s.hoja&&nd.g>0?'Nutrición: '+nf(nd.chh)+' g/h, '+nf(nd.g)+' g CH para esta etapa.':nd.src==='nut'&&nd.g>0?'Nutrición prevé '+nf(nd.g)+' g CH'+(nd.chh?' ('+nf(nd.chh)+' g/h)':'')+(nd.man?', indicados a mano':'')+'.':'La tabla de intra pide aporte de CH.';
 /* v235: automática quitada hoy en Avituallamiento */
 if(!s.done&&AV()&&AV().quitada&&AV().quitada())return card(avHead(tit,chip('Quitada hoy','am'),true)+'<p class="pi-strong">'+prevé+'</p><p class="pi-note">Has quitado la pauta de hoy.</p><button type="button" class="pi-b" data-autopauta="1">Volver a la automática</button>','av',tit);
 if(!s.blocks)return card(avHead(tit,chip('Sin pauta','am'))+'<p class="pi-strong">'+prevé+'</p><p class="pi-note">La sesión no trae pasos: prepara la pauta a mano en Avituallamiento.</p><button type="button" class="pi-b p" data-pi="mano">Calcular a mano</button>','av',tit);
 const P=pautaDe(s);
 if(!P.r)return card(avHead(tit,chip('Sin cálculo','am'))+'<p class="pi-w">No se pudo calcular la pauta'+(P.err?' ('+esc(P.err)+')':'')+'.</p><button type="button" class="pi-b p" data-ia="avopen">Abrir Avituallamiento</button>','av',tit);
 if(!s.done){try{if(window.AFFSUD&&+s.s>=5400)AFFSUD.pauta(td,P.r.LQ)}catch(e){console.error('Inicio · sudoración',e)}} /* v232 */
 const r=P.r,A=AV(),man=!!(A&&A.manual()),L=jget(PK,null),loaded=P.live||!!(L&&L.date===td);
 const horas=(+r.T||sumS(s.blocks)/60)/60,total=nf(r.CH)+' g CH';
 const sol=solidos(r).reduce((a,x)=>a+x[0],0),nbo=(r.bots||[]).length,nba=r.bag?r.nbag||0:0;
 const warns=[];
 if(s.hoja){r.autoG=nd.g;if(nd.nutMin&&Math.abs(nd.nutMin-(+s.s)/60)>=1)warns.push('La etapa del GPX dura '+hmin((+s.s)/60)+' y Nutrición cuenta '+hmin(nd.nutMin)+'.')}
 const stale=!P.live&&L&&L.date===td&&window.AFFAVP&&AFFAVP.stale?AFFAVP.stale():null;
 if(stale)warns.push('Pauta desactualizada. '+stale);
 try{if(r.val&&!r.val.every(v=>v.ok||v.soft))warns.push('El plan tiene desviaciones: revisa las comprobaciones en Avituallamiento.')}catch(e){}
 try{const D=window.AFFDIA;if(D&&D.coherencia){const n2=D.nutDay?D.nutDay(td):null,ir=n2&&n2.meals?n2.meals.find(x=>x.id==='int'):null;D.coherencia(td,r,ir,warns)}}catch(e){}
 const miss=Math.max(0,rd((+s.s||0)/60)-rd(sumS(s.blocks)/60));
 if(miss>=1)warns.push('Faltan '+nf(miss)+' min en la pauta: los bloques con potencia no cubren toda la sesión.');
 if(s.hoja&&r.sales&&!r.sales.on&&r.sales.doses.length)warns.push('Puedes cubrir sodio con sales de Evolytes: actívalas en la hoja de ruta.');
 const w=(window.AFFSUD&&AFFSUD.linea?AFFSUD.linea(r):'')+warns.map(x=>'<p class="pi-w">'+esc(x)+'</p>').join(''); /* v233 */
 const foot=man?'<p class="pi-note">'+(P.live?'Pauta modificada a mano hoy.':'Hoy has modificado la pauta a mano en Avituallamiento. Aquí se ve la calculada con la sesión.')+'</p><button type="button" class="pi-b" data-autopauta="1">Volver a la automática</button>'
  :(!loaded||stale||!P.live?'<button type="button" class="pi-b" data-ia="avload">'+(stale?'Volver a cargar':'Cargar en Avituallamiento')+'</button>':'');
 if(P.live&&listo()){
  const res=total+' · '+[nbo?nbo+(nbo===1?' bidón':' bidones'):'',nba?nba+(nba===1?' bolsa':' bolsas'):'',sol?sol+(sol===1?' sólido':' sólidos'):''].filter(Boolean).join(', ');
  return card('<button type="button" class="pi-ch done" data-pi="pleg" aria-expanded="'+!PLEG+'"><i>'+CHECK+'</i><span><h4>Avituallamiento listo</h4><small>'+res+'</small></span>'+CHEVD+'</button>'+(PLEG?'':avCuerpo(r)+'<button type="button" class="pi-b" data-ia="avopen">Abrir pauta</button>')+w+(man?foot:''),'av',tit)}
 return card(avHead(tit,chip(total+' · '+nf(r.CH/horas)+' g/h','ok'),true)+avCuerpo(r)+w+foot,'av',tit)}

const hmin=m=>{const v=Math.round(m);return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};

/* salida(s) hechas: tomado frente a pauta y nota de digestión (mismo dato que Nutrición) */
let DGEDIT={};
const NIV=['Sin','Leves','Medias','Fuertes'];
function avDoneCard(done,td,I){
 const reg=registrado(td),tom=reg.int?reg.int.ch:null,pg=I&&I.g>0?+I.g:0;
 const tag=tom!=null?nf(tom)+(pg?' de '+nf(pg):'')+' g CH':pg?'Pauta '+nf(pg)+' g CH':'Sin intra previsto';
 let h=avHead('Avituallamiento',chip(tag,tom!=null?'ok':''),true);
 if(tom==null&&pg)h+='<p class="pi-note">Sin intraentreno registrado en Comidas.</p><button type="button" class="pi-b" data-ia="go" data-n="11">Abrir Comidas</button>';
 done.forEach((s,j)=>{
  const g=digGet(td,j),d=g.d==null?null:+g.d,two=done.length>1,nm=two?' · '+esc(corto(s.name)):'';
  if(d!=null&&!DGEDIT[j])h+='<button type="button" class="pi-dgd" data-pi="dged" data-j="'+j+'"><span>Digestión'+nm+': '+d+' · '+NIV[d]+'</span><em>Cambiar</em></button>';
  else h+='<p class="pi-strong" id="pid'+j+'">¿Qué tal la digestión?'+nm+'</p><div class="pi-seg" role="group" aria-labelledby="pid'+j+'">'+NIV.map((t,n)=>'<button type="button" data-ia="dg" data-j="'+j+'" data-v="'+n+'" aria-pressed="'+(d===n)+'"><b>'+n+'</b><span>'+t+'</span></button>').join('')+'</div>'+(d==null?'<p class="pi-note">Sin esta nota, el escalón de CH por hora no puede subir.</p>':'')});
 return card(h,'av','Avituallamiento de la salida')}

/* ---------- Nutrición: gramos que quedan y siguiente comida (regla de Nutrición v202) ---------- */
function comidas(td){
 let nd=null;try{nd=window.AFFDIA&&AFFDIA.nutDay?AFFDIA.nutDay(td):null}catch(e){}
 const n=nutHoy(td);
 let obj=n.obj,cons=n.cons;
 const sum=(L,f)=>L.reduce((a,m)=>{const x=f(m);if(x){a.ch+=x.ch;a.p+=x.p;a.g+=x.g}return a},{ch:0,p:0,g:0});
 if(nd&&nd.recalc&&nd.meals.length){obj=sum(nd.meals,m=>m);cons=sum(nd.meals,m=>m.real)}
 let next=null,quedan=0;
 if(nd&&nd.meals){
  const cerr=id=>{try{return!!(window.AFFCERRAR&&AFFCERRAR.cerrada(id))}catch(e){return false}};
  const lock=id=>{try{return!!(NUT._s().date===td&&NUT._s().lock&&NUT._s().lock[id])}catch(e){return false}};
  const onDay=(()=>{try{return NUT._s().date===td}catch(e){return false}})();
  const L=nd.meals.filter(m=>m.id!=='int'&&m.hora).slice().sort((a,b)=>a.hora.localeCompare(b.hora));
  next=L.find(m=>!m.real&&!(onDay&&cerr(m.id))&&!lock(m.id))||null;
  quedan=L.filter(m=>!m.real).length}
 return{obj,cons,next,quedan,hay:!!(nd&&nd.meals&&nd.meals.length)}}
function ring(left,o,col){
 const frac=o>0?Math.max(0,Math.min(1,(o-left)/o)):0,C=251.3,over=left<0;
 return'<div class="pi-ring"><svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#EEECF4" stroke-width="12"/>'+(frac>0?'<circle cx="50" cy="50" r="40" fill="none" stroke="'+(over?'#D98B12':col)+'" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(frac*C).toFixed(1)+' 999" transform="rotate(-90 50 50)"/>':'')+'</svg><span class="'+(over?'over':'')+'"><b>'+(over?'+':'')+nfk(Math.abs(left))+'</b><small>'+(over?'de más':'quedan')+'</small></span></div>'}
function nutCard(td){
 const n=comidas(td),o=n.obj,c=n.cons;
 let h='<button type="button" class="pi-ch" data-ia="go" data-n="11" aria-label="Nutrición: abrir Comidas"><h4>Nutrición · gramos</h4>'+CHEV+'</button>';
 if(!o)return card(h+'<p class="pi-note">No hay pauta de Nutrición para hoy.</p><button type="button" class="pi-b" data-ia="go" data-n="10">Ir a Nutrición</button>','','Nutrición');
 h+='<div class="pi-rings">'+[['ch','Hidratos','#4DBF8C'],['p','Proteína','#F08CB4'],['g','Grasa','#F2C94C']].map(x=>{const left=rd(o[x[0]]-c[x[0]]);
  return'<div>'+ring(left,o[x[0]],x[2])+'<b>'+x[1]+'</b><small>de '+nfk(o[x[0]])+' g</small></div>'}).join('')+'</div>';
 const m=n.next;
 if(m){const late=toMin(m.hora)<nowMin();
  h+='<button type="button" class="pi-next'+(late?' late':'')+'" data-ia="go" data-n="11">'+IC_FORK+'<span><small>'+(late?'Comida pendiente':'Siguiente comida')+'</small><b>'+esc(m.n)+', '+m.hora+'</b></span><em>CH '+nf(m.ch)+' · P '+nf(m.p)+' · G '+nf(m.g)+'</em></button>'}
 else if(n.hay)h+='<div class="pi-next all">'+CHECK+'<span><b>'+(n.quedan?'Sin comidas por registrar pendientes':'Todas las comidas registradas')+'</b></span></div>';
 return card(h,'nu','Nutrición')}

/* ---------- Esta semana: mismos totales que Calendario › Mensual ---------- */
const COL={cl:'#B5432B',se:'#B58A0F',co:'#1F7A5C',fz:'#5B5BD6',sr:'#74717F'};
function claseDe(a,plan){
 const c=cal(),ty=String(a.ty||'').toLowerCase();let k;
 if(!plan)k=ty==='bici'?'b':ty==='fuerza'?'f':'o';
 else{const e=((c&&c.ev)||[]).find(x=>x&&x.d===a.d&&x.n===a.n);k=e?(e.ty==='fuerza'?'f':'b'):(/fuerza/i.test(a.n||'')?'f':'b')}
 if(k==='f')return'fz';if(k==='o')return'sr';
 const r=rankOf(a.n);return r?{clave:'cl',sec:'se',com:'co'}[r]:'sr'}
function semana(td){
 const c=cal();if(!c)return'';
 const u=Date.parse(td+'T00:00:00Z'),dow=(new Date(u).getUTCDay()+6)%7,d=i=>new Date(u+(i-dow)*864e5).toISOString().slice(0,10);
 let w=null;try{w=window.AFFADH&&(AFFADH.periodos('w')||[]).find(x=>x.ini===d(0))}catch(e){}
 const done=w&&w.tn?rd(w.t):null,plan=w&&w.tpn?rd(w.tp):null;
 const lab=done!=null?nfk(done)+(plan!=null?' de '+nfk(plan):'')+' TSS':plan!=null?nfk(plan)+' TSS previstos':'';
 const days=[];for(let i=0;i<7;i++){const k=d(i);days.push({k,L:(c.act||[]).filter(a=>a.d===k).map(a=>({a,p:false})).concat((x=>(c.plan||[]).filter(a=>a.d===k&&!(k>=td&&x[isStrN(a)?'fuerza':'bici'])))(cancelada(k)).map(a=>({a,p:true}))).slice(0,3)})}
 const max=Math.max(1,...days.map(x=>x.L.reduce((s,y)=>s+(+y.a.tss||0),0))),kk=Math.min(.311,52/max);
 const says=[];
 const cols=days.map((x,i)=>{
  const bars=x.L.map(y=>{const col=COL[claseDe(y.a,y.p)],h=+y.a.tss>0?Math.max(10,rd(+y.a.tss*kk)):11;
   if(!y.p){says.push('LMXJVSD'[i]+' hecha');return'<i style="height:'+h+'px;background:'+col+'"></i>'}
   if(x.k<td){says.push('LMXJVSD'[i]+' no hecha');return'<i class="miss" style="height:'+Math.max(18,h)+'px">✕</i>'}
   says.push('LMXJVSD'[i]+' prevista');return'<i class="pl" style="height:'+h+'px;border-color:'+col+'"></i>'}).join('');
  return'<span class="pi-day">'+bars+'<b'+(x.k===td?' class="tod"':'')+'>'+'LMXJVSD'[i]+'</b></span>'}).join('');
 return'<button type="button" class="pi-card pi-wk" data-ia="go" data-n="7" aria-label="'+esc('Esta semana: '+lab+'. '+says.join(', ')+'. Abrir Calendario')+'"><span class="pi-ch"><h4>Esta semana</h4><em>'+lab+'</em>'+CHEV+'</span><span class="pi-days">'+cols+'</span></button>'}

/* ---------- cabecera: saludo, fecha y «Datos al…» (menú y campana son los de la web) ---------- */
function cabecera(){
 const on=document.documentElement.getAttribute('data-nv-page')==='9';
 let st=$('piStale');
 if(!on){if(st)st.hidden=true;return}
 const hr=new Date().getHours(),sal=(hr<6?'Buenas noches':hr<13?'Buenos días':hr<21?'Buenas tardes':'Buenas noches')+', Alfredo';
 const av=$('av'),dd=$('dd');if(av)av.textContent=sal;
 if(dd){const t=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'short'}).replace('.','');dd.textContent=t.charAt(0).toUpperCase()+t.slice(1)}
 if(!st&&dd){st=document.createElement('span');st.id='piStale';dd.parentNode.appendChild(st)}
 if(st){const f=forma(),old=f&&f.fecha&&f.fecha<isoToday();st.hidden=!old;if(old)st.textContent=' · Datos al '+fmtD(f.fecha)}}

/* ---------- Inicio ---------- */
function build(){
 const td=isoToday(),S=sessions(td),ftp=ftpV(),I=nutIntra(td),done=S.filter(x=>x.kind==='bici'&&x.done),pend=S.filter(x=>x.kind==='bici'&&!x.done);
 /* kJ reales de la salida realizada → «kJ reales» de Nutrición */
 done.forEach(s=>{if(+s.a.pm>0&&+s.a.s>0)autoFill(td,s.a.pm*s.a.s/1000)});
 uid=0;
 const C=window.AFFCHK,todo=S.length>0&&S.every(x=>x.done),out=[];
 let E=estado(S,td),arr='',deb='';
 if(C){try{E=C.ajusta(E,S,td);arr=C.arriba(S,td);deb=C.debajo(S,td,todo)}catch(e){console.error('Inicio · chequeo',e)}}
 if(arr)out.push(arr);
 if(E&&!todo)out.push(estadoCard(E,td));
 if(window.AFFPARON)try{const par=AFFPARON.inicio(td);if(par)out.push(par)}catch(e){console.error('Inicio · vuelta tras parón',e)}
 if(deb)out.push(deb);
 if(!S.length)out.push(restCard());
 else if(S.length===1)out.push(S[0].kind==='fuerza'?gymCard(S[0],td):bikeCard(S[0],td,ftp));
 else out.push(manyCard(S,td,ftp));
 pend.forEach(s=>out.push(avCard(s,td,I,S.length>1)));
 if(done.length)out.push(avDoneCard(done,td,I));
 out.push(nutCard(td));
 if(E&&todo)out.push(estadoLinea(E,td));
 out.push(semana(td));
 return'<i class="pn-dia" hidden></i><div class="pi">'+out.join('')+'</div>'}
function render(){
 const e=$('ini');if(!e)return;
 let y=0;try{y=window.scrollY||0}catch(x){}
 const act=document.activeElement,keep=act&&e.contains(act)?{ia:act.dataset.ia,pi:act.dataset.pi,n:act.dataset.n,j:act.dataset.j,v:act.dataset.v}:null;
 try{e.innerHTML=build()}catch(er){console.error('Inicio',er);e.innerHTML='<div class="pi"><article class="pi-card"><p class="pi-w">No se pudo dibujar Inicio ('+esc(er&&er.message||er)+').</p></article></div>'}
 try{cabecera()}catch(x){console.error('Inicio · cabecera',x)}
 if(keep&&(keep.ia||keep.pi)){const el=e.querySelector((keep.ia?'[data-ia="'+keep.ia+'"]':'[data-pi="'+keep.pi+'"]')+(keep.n!=null?'[data-n="'+keep.n+'"]':'')+(keep.j!=null?'[data-j="'+keep.j+'"]':'')+(keep.v!=null?'[data-v="'+keep.v+'"]':''));if(el){try{el.focus({preventScroll:true})}catch(x){}}}
 try{window.scrollTo(0,y)}catch(x){}}
const visible=()=>{const p=$('p9');return!!p&&!p.classList.contains('hidden')};

/* ---------- acciones ---------- */
host.addEventListener('click',e=>{
 const p=e.target.closest('[data-pi]');
 if(p){const a=p.dataset.pi;
  if(a==='pleg'){PLEG=!PLEG;render()}
  else if(a==='dged'){DGEDIT[+p.dataset.j]=1;render()}
  else if(a==='mano'){if(window.AFFAUTO)AFFAUTO.setManual(true);go(12)}
  return}
 const b=e.target.closest('[data-ia]');if(!b)return;const a=b.dataset.ia,td=isoToday();
 if(a==='go'){const n=+b.dataset.n;if(n===7&&window.AFFNAV)AFFNAV.go(7,'mes');else if(window.AFFNAV&&AFFNAV.go)AFFNAV.go(n);else go(n)}
 else if(a==='avopen')go(12);
 else if(a==='fz'){ /* abre Fuerza › Sesión en la semana y la sesión A/B de hoy */
  const k=b.dataset.k===''?null:+b.dataset.k,l=b.dataset.l;
  go(4);
  try{const r=$('fz');
   if(k!=null&&l&&r){ /* mismo gesto que «Editar sesión» del Historial de Fuerza: semana k, sesión l, vista Sesión (sin tocar aff-fuerza.js) */
    const t=document.createElement('button');t.type='button';t.hidden=true;t.dataset.fzEdit=k+l;r.appendChild(t);t.click();t.remove()}
   else if(window.AFFNAV&&AFFNAV.view)AFFNAV.view(4,'sesion')}catch(er){console.error('Inicio › Fuerza',er)}}
 else if(a==='avload'){
  const s=sessions(td).find(x=>x.kind==='bici'&&!x.done&&x.blocks);let ok=false;
  try{const pl=window.AFFAVP&&AFFAVP.list?AFFAVP.list().find(o=>o.date===td):null;
   if(pl&&s&&!s.hoja&&blocksFromPl(pl.s)&&Math.abs(sumS(blocksFromPl(pl.s))-sumS(s.blocks))<=120&&AFFAVP.open){ok=AFFAVP.open(pl.s,pl.date,pl.i);if(ok){const g=document.querySelector('#avAutoRoot [data-a="go"]');if(g)g.click()}}}catch(er){ok=false}
  if(!ok&&s)ok=loadAvit(toAvit(s.blocks));
  if(!ok){const n=b.closest('.pi-card');if(n&&!n.querySelector('.pi-w.err'))n.insertAdjacentHTML('beforeend','<p class="pi-w err">No se pudo cargar la sesión en Avituallamiento.</p>')}}
 else if(a==='dg'){const j=+b.dataset.j,v=+b.dataset.v,cur=digGet(td,j).d;DGEDIT[j]=0;digSet(td,j,'g',cur===v?'':v);render()}});
/* cambios hechos fuera: Fuerza, «Antes de salir», comidas; y al volver a Inicio */
document.addEventListener('fz-log',()=>{try{if(visible())render()}catch(e){}});
document.addEventListener('aff-view',e=>{try{if(e.detail&&e.detail.n===9)render();else cabecera()}catch(x){console.error('Inicio',x)}});
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&visible())setTimeout(render,50)}catch(e){}});

/* ---------- integración con ini() ---------- */
window.ini=function(){render()};
window.AFFINI={version:'v207',render,sessions,forma,bienestar,nutHoy,needIntra,fuerza:{registered:fzRegistered,plan:fzPlanFor,entries:fzEntries}};
window.ini();
}catch(e){console.error('Inicio (aff-inicio.js)',e)}})();
