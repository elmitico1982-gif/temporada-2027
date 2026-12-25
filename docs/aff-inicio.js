/* AFF · aff-inicio.js (v193; v127; v126; v116, fase 1.14c) — Inicio del diseño B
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
const cal=()=>{try{return(typeof UP!=='undefined'&&UP&&UP.cal)||null}catch(e){return null}};
const isStrN=x=>/fuerza|gimnasio|strength|gym/i.test((x&&x.n)||'');
function evHora(td,n,s){const c=cal(),ev=(c&&c.ev)||[];for(const x of ev){if(x&&x.d===td&&x.ty==='bici'&&x.h&&(x.n===n||x.n===String(n).slice(0,60))&&Math.abs((+x.s||0)-(+s||0))<60)return x.h}return null}
/* pasos del evento planificado → [{s seg, p1, p2 (%FTP al inicio y al final del paso)}] */
function blocksOf(p){
 if(!p||!Array.isArray(p.bl)||!p.bl.length)return null;
 const B=p.bl.map(b=>{const z=cz(b.z),z2=b.z2!=null?cz(b.z2):z;return{s:+b.s,p1:ZMID[z],p2:ZMID[z2]}}).filter(b=>b.s>0);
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
function fzEntries(td,fAct,fPl,c){
 const out=[],reg=fzRegistered(td),k=fzWeek(td),gen=fzGen(td,k);
 const evn=((c&&c.ev)||[]).find(x=>x&&x.d===td&&x.ty==='fuerza')||null,a0=fAct[0]||null,p0=fPl[0]||null;
 const s0=(a0&&+a0.s>0?+a0.s:0)||(p0&&+p0.s>0?+p0.s:0)||(evn&&+evn.s>0?+evn.s:0)||(gen&&gen.hours>0?gen.hours*3600:0);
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
 const bPl=plans.filter(x=>!isStrN(x)),fPl=plans.filter(isStrN);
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

/* ---------- piezas de SVG ---------- */
const zf=z=>'fill:var(--z'+z+',#bbb)';
function chartBlocks(B,opt){
 opt=opt||{};const W=320,base=104,top=36,T=sumS(B),mx=Math.max(110,...B.map(b=>Math.max(b.p1,b.p2))),hh=p=>(p/mx)*(base-top);
 let x=0,sv='',lab='';
 B.forEach(b=>{const w=b.s/T*W,h1=hh(b.p1),h2=hh(b.p2),z=zOf(rd(pctMid(b))),xe=x+w;
  const d=Math.abs(b.p1-b.p2)<1?'M'+x.toFixed(1)+' '+base+'V'+(base-h1).toFixed(1)+'H'+xe.toFixed(1)+'V'+base+'Z':'M'+x.toFixed(1)+' '+base+'V'+(base-h1).toFixed(1)+'L'+xe.toFixed(1)+' '+(base-h2).toFixed(1)+'V'+base+'Z';
  sv+='<path d="'+d+'" style="'+zf(z)+(opt.ghost?';opacity:.5':'')+'" stroke="#fff" stroke-width=".6"/>';
  if(!opt.ghost&&w>=26){const ty=base-Math.max(h1,h2);lab+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(ty-12).toFixed(1)+'" text-anchor="middle" class="ni-t1">'+rd(b.s/60)+'′</text><text x="'+(x+w/2).toFixed(1)+'" y="'+(ty-3).toFixed(1)+'" text-anchor="middle" class="ni-t2">'+rd(pctMid(b))+' %</text>'}
  x=xe});
 const y100=base-hh(100);
 let ax='<line x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'" class="ni-ax"/><line x1="0" y1="'+y100.toFixed(1)+'" x2="'+W+'" y2="'+y100.toFixed(1)+'" class="ni-ftp"/>';
 ax+='<text x="0" y="119" class="ni-t3">0 h</text>';
 for(let h=1;h*3600<T-300;h++){const xx=h*3600/T*W;ax+='<line x1="'+xx.toFixed(1)+'" y1="'+base+'" x2="'+xx.toFixed(1)+'" y2="'+(base+4)+'" class="ni-ax"/><text x="'+xx.toFixed(1)+'" y="119" text-anchor="middle" class="ni-t3">'+h+' h</text>'}
 ax+='<text x="'+W+'" y="119" text-anchor="end" class="ni-t3">'+esc(dur(T))+'</text>';
 return'<svg viewBox="0 '+(opt.ghost?22:0)+' '+W+' '+(opt.ghost?104:126)+'" width="100%" role="img" aria-label="'+esc(opt.aria||'Estructura de la sesión por bloques')+'" class="ni-chart">'+ax+sv+lab+'</svg>'}
function spark(v,w,h,col){
 const a=v.map((x,i)=>x!=null&&isFinite(x)?[i,+x]:null).filter(Boolean);if(a.length<2)return'';
 const lo=Math.min(...a.map(p=>p[1])),hi=Math.max(...a.map(p=>p[1])),sp=hi-lo||1,n=v.length-1||1;
 const pt=p=>[(p[0]/n*(w-4)+2).toFixed(1),(h-3-((p[1]-lo)/sp)*(h-6)).toFixed(1)];
 const l=a.map(pt),last=l[l.length-1];
 return'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true" class="ni-sp"><polyline points="'+l.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="2.4" fill="#fff" stroke="'+col+'" stroke-width="1.8"/></svg>'}
/* Anillo de Nutrición: tres tramos (CH · proteína · grasa) con el tamaño de su % de las kcal objetivo del día; cada tramo se rellena con lo registrado.
   Sin pauta del día no hay objetivo: los tramos salen del reparto de lo registrado y van enteros. */
const NUC={ch:'#4DBF8C',p:'#F08CB4',g:'#F2C94C',gd:'#E2B21F'};
function ringTri(n){
 const R=42,C=2*Math.PI*R,SW=10,GAP=4,o=n.obj,c=n.cons;
 const K=[['ch',NUC.ch,4],['p',NUC.p,4],['g',NUC.g,9]];
 const base=K.map(([k,,m])=>(o?o[k]:c[k])*m),T=base.reduce((a,b)=>a+b,0);
 const arc=(len,start,col,op)=>'<circle cx="48" cy="48" r="'+R+'" fill="none" stroke="'+col+'" stroke-width="'+SW+'" stroke-linecap="round" stroke-dasharray="'+Math.max(.01,len).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-start).toFixed(2)+'"'+(op<1?' opacity="'+op+'"':'')+' transform="rotate(-90 48 48)"/>';
 let s='';
 if(T>0){let pos=0;
  K.forEach(([k,col],i)=>{const seg=base[i]/T*C;if(seg<=0)return;
   const vis=seg-GAP-SW,st=pos+GAP/2+SW/2,f=o?(o[k]>0?Math.min(1,c[k]/o[k]):0):1;
   s+=arc(vis,st,col,.28);if(f>0)s+=arc(vis*f,st,col,1);pos+=seg})}
 else s='<circle cx="48" cy="48" r="'+R+'" fill="none" stroke-width="'+SW+'" class="ni-rg0"/>';
 const lab='Energía registrada: '+nfk(n.kcons)+(n.kobj!=null?' de '+nfk(n.kobj):'')+' kcal. Carbohidratos '+nf(c.ch)+(o?' de '+nf(o.ch):'')+' g, proteína '+nf(c.p)+(o?' de '+nf(o.p):'')+' g, grasa '+nf(c.g)+(o?' de '+nf(o.g):'')+' g.';
 return'<svg viewBox="0 0 96 96" role="img" aria-label="'+esc(lab)+'" class="ni-ring">'+s+'<text x="48" y="51" text-anchor="middle" class="ni-r1">'+nfk(n.kcons)+'</text><text x="48" y="64" text-anchor="middle" class="ni-r2">'+(n.kobj!=null?'de '+nfk(n.kobj)+' kcal':'kcal')+'</text></svg>'}
const ics=d=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const chev='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const CK='<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const IC_N='<path d="M12 7c-3-3-8-1-8 4 0 5 3 9 5 9 1 0 2-.7 3-.7s2 .7 3 .7c2 0 5-4 5-9 0-5-5-7-8-4zM12 7c0-2 1-4 3-5"/>',IC_F='<path d="M5 20V11M12 20V5M19 20v-7"/>',IC_B='<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>';
const kf=(l,v,s)=>'<div class="ni-k"><small>'+l+'</small><b>'+v+'</b>'+(s?'<i>'+s+'</i>':'')+'</div>';
const bar=(p,cls)=>'<div class="ni-bar'+(cls?' '+cls:'')+'" role="presentation"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>';

/* ---------- tarjetas de sesión ---------- */
function planKpis(s,ftp){
 const o=s.p||{},B=s.blocks,t=s.s||0,k=[];
 k.push(kf('Duración',t?dur(t):'—'));
 if(B){const kj=estKj(B,ftp);k.push(kf('Potencia media','≈ '+nf(kj*1000/sumS(B))+' W','estimado'));k.push(kf('Energía','≈ '+nf(kj)+' kJ','estimado'))}
 else{if(o.tss!=null)k.push(kf('TSS',nf(o.tss)));if(o.iff!=null)k.push(kf('IF',nf(o.iff,2)))}
 return'<div class="ni-k3">'+k.join('')+'</div>'}
function nutKjNote(td,B,ftp){
 try{if(!B||!NUTok())return'';const sn=NUT.day(td);if(!sn||sn.susp||String(sn.kjR==null?'':sn.kjR).trim()!=='')return'';
  const est=estKj(B,ftp),nut=+sn.kjP||0;
  if(!(est>0))return'';
  if(nut===0)return'<p class="ni-w">Nutrición no prevé entreno hoy (0 kJ), pero la sesión es de ≈ '+nf(est)+' kJ. <button type="button" class="ni-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
  const dp=(est-nut)/nut*100;
  if(Math.abs(dp)>10)return'<p class="ni-w">Los kJ de la sesión (≈ '+nf(est)+') difieren un '+nf(Math.abs(dp))+' % de los de la pauta de Nutrición ('+nf(nut)+'). <button type="button" class="ni-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
 }catch(e){}return''}
function sesPlan(s,td,ftp){
 const o=s.p||{},meta=[];if(s.h)meta.push('Salida '+s.h);if(o.iff!=null&&s.blocks)meta.push('IF '+nf(o.iff,2));if(o.tss!=null&&s.blocks)meta.push(nf(o.tss)+' TSS');
 let body=planKpis(s,ftp);
 if(s.blocks)body+=chartBlocks(s.blocks,{aria:'Estructura de «'+s.name+'»: '+s.blocks.length+' bloques, '+dur(sumS(s.blocks))})+'<p class="ni-note">Bloques de los pasos de la sesión. %FTP = punto medio de la zona de cada paso (FTP '+ftp+' W): estimación.</p>';
 else body+='<p class="ni-note">La sesión no trae pasos: sin gráfico ni estimación de potencia.</p>';
 body+=nutKjNote(td,s.blocks,ftp);
 return'<article class="ni-card ni-ses" aria-label="Sesión planificada"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cp">Planificado'+(s.fromPl?' · Planificador':'')+'</span><h3>'+esc(s.name)+'</h3>'+(meta.length?'<p class="ni-sub">'+meta.map(esc).join(' · ')+'</p>':'')+'</div></header>'+body+'</article>'}
function zonasBar(zp){
 if(!Array.isArray(zp)||zp.length<7)return'';const T=zp.reduce((a,x)=>a+(+x||0),0);if(!(T>0))return'';
 const seg=zp.map((x,i)=>x>0?'<i style="flex:'+x+';'+zf(i+1).replace('fill','background')+'" title="Z'+(i+1)+' '+esc(ZN[i])+'"></i>':'').join('');
 const lg=zp.map((x,i)=>x/T>=.01?'<li><i style="'+zf(i+1).replace('fill','background')+'"></i><span>Z'+(i+1)+'</span><b>'+dur(x)+'</b><em>'+rd(x/T*100)+' %</em></li>':'').join('');
 return'<div class="ni-zn"><h4>Tiempo en zonas</h4><div class="ni-zb" role="img" aria-label="Tiempo en zonas de potencia">'+seg+'</div><ul class="ni-zl">'+lg+'</ul></div>'}
function sesReal(s,td,ftp){
 const a=s.a,k=[];
 k.push(kf('Duración',dur(a.s)));
 if(a.tss!=null)k.push(kf('TSS',nf(a.tss)));
 if(a.iff!=null)k.push(kf('IF',nf(a.iff,2)));
 if(+a.pm>0)k.push(kf('Pot. media',nf(a.pm)+' W',+a.np>0?'NP '+nf(a.np)+' W':''));
 if(+a.fc>0)k.push(kf('FC media',nf(a.fc)+' lpm'));
 if(a.dc!=null&&isFinite(+a.dc))k.push(kf('Pw:Hr',nf(a.dc,1)+' %'));
 const meta=[];if(+a.km>0)meta.push(nf(a.km,1)+' km');if(+a.de>0)meta.push(nf(a.de)+' m de desnivel');if(s.h)meta.push('Salida '+s.h);
 /* cumplimiento = TSS real / TSS previsto */
 const tp=+a.tp>0?+a.tp:(s.p&&+s.p.tss>0?+s.p.tss:null);let cu='';
 if(a.tss!=null&&tp){const pc=rd(a.tss/tp*100);cu='<div class="ni-cu"><div class="ni-cr"><span>Cumplimiento</span><b>'+pc+' %</b></div>'+bar(pc,pc<90?'w':'')+'<p class="ni-note">TSS real '+nf(a.tss)+' · previsto '+nf(tp)+'.</p></div>'}
 else if(a.cu!=null)cu='<div class="ni-cu"><div class="ni-cr"><span>Cumplimiento</span><b>'+rd(a.cu)+' %</b></div>'+bar(a.cu)+'</div>';
 let ch='';
 if(s.blocks)ch=chartBlocks(s.blocks,{ghost:1,aria:'Estructura prevista de «'+s.name+'»'})+'<p class="ni-note">Estructura prevista. La potencia de cada segundo no llega a la web: aquí no se dibuja la real.</p>';
 return'<article class="ni-card ni-ses" aria-label="Sesión realizada"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cr0">Realizado</span><h3>'+esc(s.name)+'</h3>'+(meta.length?'<p class="ni-sub">'+meta.map(esc).join(' · ')+'</p>':'')+'</div></header><div class="ni-k3 ni-kg">'+k.join('')+'</div>'+cu+ch+zonasBar(a.zp)+'</article>'}

/* ---------- Fuerza: sesión prevista / registrada ---------- */
const rxTxt=r=>r.s+' × '+r.rr+' · '+r.kTxt;
function fzPlanRow(r){
 return'<li class="ni-xr"><div class="ni-xn"><b>'+esc(r.n)+'</b><span>'+esc(rxTxt(r))+'</span></div><small>RIR '+esc(r.rir)+(r.last?' · última '+esc(r.last):'')+(r.prov?' · provisional':'')+'</small></li>'}
/* v193: series hechas del detalle (null si la sesión no lo tiene) y volumen serie a serie */
const fzDet=e=>{try{return window.AFFSETS?AFFSETS.detail(e):null}catch(x){return null}};
const fzVol=e=>{try{if(window.AFFSETS)return AFFSETS.volume(e)}catch(x){}return exFull(e)?e.s*e.r*e.k:0};
function fzRegRow(e,pr){
 const d=fzDet(e);
 if(d){const eq=d.every(x=>x.k===d[0].k),ri=d.some(x=>isNm(x.i));
  return'<li class="ni-xr"><div class="ni-xn"><b>'+esc(e.n)+'</b><span>'+d.map(x=>x.r).join('/')+' · '+(eq?fk(d[0].k):d.map(x=>fk(x.k)).join('/'))+' kg</span></div>'
   +'<small>'+(ri?'RIR '+d.map(x=>isNm(x.i)?fk(x.i):'–').join('/'):'RIR sin anotar')+(pr?' · plan '+esc(rxTxt(pr)):'')+'</small></li>'}
 const full=isNm(e.s)||isNm(e.r)||isNm(e.k);
 return'<li class="ni-xr"><div class="ni-xn"><b>'+esc(e.n)+'</b><span>'+(isNm(e.s)&&isNm(e.r)?e.s+' × '+e.r:'—')+(isNm(e.k)?' · '+fk(e.k)+' kg':'')+'</span></div>'
  +(full?'<small>'+(isNm(e.i)?'RIR '+fk(e.i):'RIR sin anotar')+(pr?' · plan '+esc(rxTxt(pr)):'')+'</small>':'')+'</li>'}
function sesFuerza(s,td){
 const rx=s.rx,rows=rx&&Array.isArray(rx.rows)?rx.rows:null,reg=s.reg,tpl=(window.FZAPI&&FZAPI.tpl&&FZAPI.tpl[s.l])||[];
 const meta=['Sesión '+s.l];if(s.h)meta.push('Hora '+s.h);if(rx&&rx.label)meta.push(rx.label+(rx.deload?' · descarga':''));
 const pSets=rows?rows.reduce((a,r)=>a+(+r.s||0),0):0;
 let kp=[],body='',btn='';
 if(reg){ /* sesión anotada en Fuerza */
  const ex=reg.ex,sets=ex.reduce((a,e)=>a+(isNm(e.s)?e.s:0),0),vol=ex.reduce((a,e)=>a+fzVol(e),0);
  kp.push(s.s>0?kf('Duración',dur(s.s)):kf('Ejercicios',String(ex.length)));
  kp.push(kf('Series',String(sets),pSets?'plan '+pSets:''));
  kp.push(kf('Volumen',vol>0?nf(vol)+' kg':'—',ex.some(fzDet)?'serie a serie':'series × reps × kg'));
  body='<ul class="ni-xl">'+ex.map(e=>fzRegRow(e,rows&&rows.find(r=>r.n===e.n))).join('')
   +(rows?rows.filter(r=>!ex.some(e=>e.n===r.n)).map(r=>'<li class="ni-xr off"><div class="ni-xn"><b>'+esc(r.n)+'</b><span>pendiente</span></div><small>plan '+esc(rxTxt(r))+'</small></li>').join(''):'')+'</ul>';
  if(pSets>0){const pc=rd(sets/pSets*100);body+='<div class="ni-cu"><div class="ni-cr"><span>Series sobre el plan</span><b>'+pc+' %</b></div>'+bar(pc,pc<90?'w':'')+'<p class="ni-note">'+sets+' series anotadas · '+pSets+' previstas.</p></div>'}
  if(reg.note&&String(reg.note).trim())body+='<p class="ni-note">'+esc(reg.note)+'</p>';
  btn='<button type="button" class="ni-b" data-ia="fz" data-k="'+reg.k+'" data-l="'+esc(reg.l)+'">Editar en Fuerza</button>'}
 else{ /* prevista (o hecha según el calendario, sin series anotadas) */
  const ne=rows?rows.length:tpl.length;
  kp.push(s.s>0?kf('Duración',dur(s.s)):kf('Ejercicios',String(ne||'—')));
  kp.push(kf('Series',pSets?String(pSets):'—',rows?'':'sin prescripción'));
  kp.push(kf('RIR',rx&&rx.rirTxt?esc(rx.rirTxt):'—','objetivo'));
  if(rows)body='<ul class="ni-xl">'+rows.map(fzPlanRow).join('')+'</ul>'+'<p class="ni-note">'+esc(rx.sum||'')+'. Las cargas con ≈ son estimaciones; se recalculan al anotar la sesión anterior.</p>';
  else if(tpl.length)body='<ul class="ni-xl">'+tpl.map(n=>'<li class="ni-xr"><div class="ni-xn"><b>'+esc(n)+'</b><span>sin prescripción</span></div></li>').join('')+'</ul><p class="ni-note">No hay prescripción de cargas para esta semana: genera el ciclo en el Planificador. Se muestran los ejercicios de la sesión '+esc(s.l)+'.</p>';
  else body='<p class="ni-note">La prescripción detallada de la sesión está en Fuerza.</p>';
  if(s.done)body='<p class="ni-note">El calendario da la sesión por hecha, pero no hay series anotadas en Fuerza para hoy.</p>'+body;
  btn='<button type="button" class="ni-b p" data-ia="fz" data-k="'+(s.k==null?'':s.k)+'" data-l="'+esc(s.l)+'">'+(s.done?'Anotar en Fuerza':'Registrar en Fuerza')+'</button>'}
 const done=!!s.done;
 return'<article class="ni-card ni-ses" aria-label="'+(done?'Sesión de fuerza realizada':'Sesión de fuerza planificada')+'"><header class="ni-sh"><div class="ni-st"><span class="ni-chip '+(done?'ni-cr0':'ni-cp')+'">'+(done?'Realizado':'Planificado')+'</span><h3>'+esc(s.name)+'</h3><p class="ni-sub">'+meta.map(esc).join(' · ')+'</p></div></header>'
  +'<div class="ni-k3">'+kp.join('')+'</div>'+body+'<div class="ni-a">'+btn+'</div></article>'}
function descanso(hasCal){
 return'<article class="ni-card ni-ses" aria-label="Descanso"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cd">Descanso</span><h3>Hoy no hay sesión</h3></div></header><p class="ni-note">'+(hasCal?'No hay entrenamiento ni fuerza en el calendario de hoy.':'Todavía no hay calendario cargado.')+'</p>'+(hasCal?'':'<div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="8">Ir a Settings</button></div>')+'</article>'}

/* ---------- avituallamiento de una sesión planificada ---------- */
function avitPlanned(s,td,I){
 const nd=needIntra(s,I);
 if(!nd.need)return''; /* ≤ 60 min, o 60–90 suave: sin aporte → la tarjeta no se muestra */
 const head=chip=>'<header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cp">'+chip+'</span><h3>Avituallamiento</h3></div></header>';
 const nutTx=nd.src==='nut'&&nd.g>0?'Nutrición prevé '+nf(nd.g)+' g de CH'+(nd.chh?' ('+nf(nd.chh)+' g/h)':'')+(nd.man?', indicados a mano':'')+'.':'';
 if(!s.blocks){
  return'<article class="ni-card ni-av" aria-label="Avituallamiento">'+head('Sin pasos')+'<p class="ni-note">'+esc(nutTx||'La tabla de intra pide aporte de CH para esta salida.')+' La sesión no trae pasos: prepara la pauta a mano en Avituallamiento.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Ir a Avituallamiento</button></div></article>'}
 const D=window.AFFDIA;
 if(!D||!D.avitPlan)return'<article class="ni-card ni-av">'+head('No disponible')+'<p class="ni-note">El módulo de avituallamiento no está disponible.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Ir a Avituallamiento</button></div></article>';
 const B=toAvit(s.blocks);let r=null;try{r=D.avitPlan(B)}catch(e){r={err:e&&e.message||'error'}}
 if(!r||r.err)return'<article class="ni-card ni-av">'+head('Sin cálculo')+'<p class="ni-w">No se pudo calcular la pauta'+(r&&r.err?' ('+esc(r.err)+')':'')+'.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Abrir Avituallamiento</button></div></article>';
 const CAT=window.AVCAT||{},prod=[];
 if(r.used){if(r.used.g30)prod.push(r.used.g30+'× Gel30');if(r.used.g45)prod.push(r.used.g45+'× Gel45');if(r.used.gua)prod.push(r.used.gua+'× Guayaba');
  (r.XK||[]).forEach(k=>{if(r.used[k])prod.push(r.used[k]+'× '+((CAT[k]||{}).n||k))})}
 const bots=(r.bots||[]).map(b=>b.cap).join(' + ')+' ml'+((r.bots||[]).some(b=>b.ch>0)?' con CH':'');
 const L=jget(PK,null),loaded=!!(L&&L.date===td),stale=loaded&&window.AFFAVP&&AFFAVP.stale?AFFAVP.stale():null;
 const warns=[];
 try{const al=window.AVNA&&AVNA.alarm?AVNA.alarm(r.ev,r.naH,r.T):null;if(al&&al.bad)warns.push('Sodio insuficiente con los productos disponibles: faltan ≈ '+nf(Math.round(al.miss/10)*10)+' mg.')}catch(e){}
 try{if(r.val&&!r.val.every(v=>v.ok||v.soft))warns.push('El plan tiene desviaciones: revisa las comprobaciones en Avituallamiento.')}catch(e){}
 try{if(D.coherencia){const nd2=D.nutDay?D.nutDay(td):null,ir=nd2&&nd2.meals?nd2.meals.find(x=>x.id==='int'):null;D.coherencia(td,r,ir,warns)}}catch(e){}
 if(stale)warns.push('Pauta desactualizada. '+stale+' La pauta cargada es de la versión anterior.');
 const btns=loaded&&!stale?'<button type="button" class="ni-b p" data-ia="avopen">Abrir pauta</button>':'<button type="button" class="ni-b p" data-ia="avload">'+(stale?'Volver a cargar':'Cargar en Avituallamiento')+'</button>'+(loaded?'<button type="button" class="ni-b" data-ia="avopen">Abrir pauta</button>':'');
 return'<article class="ni-card ni-av" aria-label="Avituallamiento" data-i="'+(s.pj!=null?s.pj:-1)+'">'+head('Calculado con la sesión de hoy')+
  '<div class="ni-k4">'+kf('CH / h',nf(r.avg))+kf('CH total',nf(r.CH)+' g')+kf('Líquido',nf(r.LQ/1000,2)+' L')+kf('Sodio',nf(r.NA)+' mg')+'</div>'+
  '<p class="ni-prod">'+esc(bots)+(prod.length?' · '+esc(prod.join(' · ')):'')+(r.eTot>0?' · '+nf(r.eTot,1)+' g de Evolytes en los bidones':'')+(r.nbag?' · '+r.nbag+' bolsa(s)':'')+'</p>'+
  '<p class="ni-note">'+esc(nutTx)+(nutTx?' ':'')+'Pauta calculada con los parámetros de «Según el entrenamiento» (CH objetivo '+nf(r.ch_obj)+' g/h). Los ajustas en Avituallamiento.</p>'+
  warns.map(w=>'<p class="ni-w">'+esc(w)+'</p>').join('')+(loaded&&!stale?'<p class="ni-note">✓ Pauta cargada de «'+esc(L.type||'sesión')+'».</p>':'')+
  '<div class="ni-a">'+btns+'</div></article>'}

/* ---------- avituallamiento del día ya hecho: pauta vs tomado, digestión, «paré la ingesta», última comida ---------- */
function avitDone(done,td,I){
 const horas=done.reduce((a,s)=>a+(+s.a.s||0),0)/3600,reg=registrado(td),tom=reg.int?reg.int.ch:0;
 const pg=I&&!I.man&&I.g>0?+I.g:(I&&I.man&&I.g>0?+I.g:0),pchh=pg>0&&I.chh?+I.chh:null;
 const ritmo=horas>0?tom/horas:0,pc=pg>0?rd(tom/pg*100):null;
 let h='<article class="ni-card ni-av" aria-label="Avituallamiento de la sesión"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cr0">Realizado</span><h3>Avituallamiento</h3></div></header>';
 h+='<div class="ni-k3">'+kf('Pauta',pg>0?nf(pg)+' g':'—',pg>0?(pchh?nf(pchh)+' g/h':(I.man?'a mano':'')):'sin aporte previsto')+kf('Tomado',reg.int?nf(tom)+' g':'—','en Comidas')+kf('Ritmo',reg.int&&horas>0?nf(ritmo)+' g/h':'—')+'</div>';
 if(pg>0&&reg.int)h+='<div class="ni-cu"><div class="ni-cr"><span>De la pauta</span><b>'+pc+' %</b></div>'+bar(pc,pc<90?'w':'')+'</div>';
 else if(!reg.int)h+='<p class="ni-note">'+(pg>0?'No hay intraentreno registrado en Comidas.':'Sin intraentreno registrado en Comidas.')+' <button type="button" class="ni-lk" data-ia="go" data-n="11">Abrir Comidas</button></p>';
 else h+='<p class="ni-note">Nutrición no preveía aporte para esta salida; se ha registrado un intraentreno.</p>';
 done.forEach((s,j)=>{
  const g=digGet(td,j),dg=g.d==null?null:+g.d,two=done.length>1;
  h+='<div class="ni-dg" data-j="'+j+'">'+(two?'<h4>'+esc(s.name)+'</h4>':'')+
   '<div class="ni-dgh"><span id="nid'+j+'">Digestión</span><small>0 sin molestias · 3 fuertes</small></div>'+
   '<div class="ni-seg" role="group" aria-labelledby="nid'+j+'">'+[0,1,2,3].map(n=>'<button type="button" data-ia="dg" data-j="'+j+'" data-v="'+n+'" aria-pressed="'+(dg===n)+'">'+n+'</button>').join('')+'</div>'+
   '<div class="ni-sw"><span id="nip'+j+'">Paré o reduje la ingesta</span><button type="button" class="ni-swb" role="switch" data-ia="pa" data-j="'+j+'" aria-checked="'+(!!g.p)+'" aria-labelledby="nip'+j+'"><i></i></button></div>'+
   '<label class="ni-lf"><span>Última comida antes de salir</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="HH:MM" data-ia="ul" data-j="'+j+'" value="'+esc(g.u||'')+'" aria-label="Hora de la última comida antes de salir'+(two?' ('+esc(s.name)+')':'')+'"></label></div>'});
 return h+'</article>'}

/* ---------- Nutrición de hoy ---------- */
function nutCard(td){
 const n=nutHoy(td),pc=n.kobj>0?rd(n.kcons/n.kobj*100):null,o=n.obj,c=n.cons;
 const mc=(k,l,col)=>'<div class="ni-mc"><div class="ni-mn"><i style="background:'+col+'"></i>'+l+'</div><div class="ni-mv"><b>'+nf(c[k])+'</b><em>'+(o?'/'+nf(o[k])+' g':' g')+'</em></div></div>';
 const reg=n.meals.filter(m=>m.on).length;
 const box='<div class="ni-cm" role="group" aria-label="Comidas registradas"><div class="ni-cmh">Comidas '+reg+'/'+n.meals.length+'</div>'
  +n.meals.map(m=>'<div class="ni-cmr"><span>'+esc(m.n)+'</span>'+(m.on?'<i class="ni-ck on" role="img" aria-label="Registrada">'+CK+'</i>':'<i class="ni-ck" role="img" aria-label="Sin registrar"></i>')+'</div>').join('')+'</div>';
 return'<article class="ni-card ni-nu" aria-label="Nutrición de hoy"><div class="ni-nh"><span class="ni-ic ni-ic-n" aria-hidden="true">'+ics(IC_N)+'</span><h3>Nutrición de hoy</h3><button type="button" class="ni-go" data-ia="go" data-n="11" aria-label="Abrir Comidas">'+chev+'</button></div>'+
  '<div class="ni-nr">'+ringTri(n)+'<div class="ni-mcs">'+mc('ch','Carbohidratos',NUC.ch)+mc('p','Proteína',NUC.p)+mc('g','Grasa',NUC.gd)+'</div>'+box+'</div>'+
  (n.hasPlan?'<div class="ni-pr">'+bar(pc,'ni-bg')+'<b>'+pc+' % del objetivo</b></div>':'<p class="ni-note">No hay pauta de Nutrición para hoy. <button type="button" class="ni-lk" data-ia="go" data-n="8">Ir a Settings</button></p>')+'</article>'}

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
const arrow=(d,dec,u)=>d==null?'<i class="ni-d">sin referencia</i>':(Math.abs(d)<(dec?0.05:0.5)?'<i class="ni-d">= sin cambio</i>':'<i class="ni-d">'+(d>0?'▲ ':'▼ ')+sg(d,dec)+(u?' '+u:'')+'</i>');
/* cabecera de los paneles de color: icono + chevrón negro, título y subtítulo */
const panelHead=(icCls,icon,title,sub,n,aria)=>'<div class="ni-th"><span class="ni-ic '+icCls+'" aria-hidden="true">'+ics(icon)+'</span><button type="button" class="ni-go" data-ia="go" data-n="'+n+'" aria-label="'+aria+'">'+chev+'</button></div><h3 class="ni-pt">'+title+'</h3>'+(sub?'<p class="ni-ps">'+sub+'</p>':'');
const FC_={ctl:'#2A8C6B',atl:'#EE7FAE',tsb:'#E2B21F'},BC_={sue:'#6B5BC4',hrv:'#EE7FAE',fc:'#E2B21F'};
function formaCard(){
 const f=forma();
 let h='<article class="ni-card ni-fo" aria-label="Estado de forma">'+panelHead('ni-ic-f',IC_F,'Estado de forma',f?'Cambio frente a hace '+f.dias+' días':'',3,'Abrir Temporada, Forma');
 if(!f)return h+'<p class="ni-note">Sin datos de carga: carga el archivo de temporada en Settings.</p></article>';
 const row=(l,v,d,s,col)=>'<div class="ni-fr"><div><small><i class="ni-dot" style="background:'+col+'"></i>'+l+'</small><b>'+nf(v,1)+'</b>'+arrow(d,1)+'</div>'+spark(s,64,28,col)+'</div>';
 h+=row('CTL',f.ctl,f.dctl,f.sc,FC_.ctl)+row('ATL',f.atl,f.datl,f.sa,FC_.atl)+row('TSB',f.tsb,f.dtsb,f.st,FC_.tsb);
 return h+'<p class="ni-note">TSB = CTL − ATL'+(f.fecha&&f.fecha<isoToday()?'. Datos al '+esc(fmtD(f.fecha)):'')+'.</p></article>'}
function fmtD(k){try{return new Date(k+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}catch(e){return k}}
function bienCard(td){
 const b=bienestar(td);
 let h='<article class="ni-card ni-bi" aria-label="Bienestar a 7 días">'+panelHead('ni-ic-b',IC_B,'Bienestar','Últimos 7 días',5,'Abrir Bienestar');
 if(!b||!b.hasAny)return h+'<p class="ni-note">Sin datos de bienestar en los últimos 7 días.</p></article>';
 const row=(l,o,dec,u,col)=>o.n>0?'<div class="ni-fr"><div><small><i class="ni-dot" style="background:'+col+'"></i>'+l+'</small><b>'+nf(o.m,dec)+(u?'<em> '+u+'</em>':'')+'</b>'+arrow(o.d,dec,u)+'</div>'+spark(o.s,64,28,col)+'</div>':'<div class="ni-fr"><div><small><i class="ni-dot" style="background:'+col+'"></i>'+l+'</small><b>—</b><i class="ni-d">sin datos</i></div></div>';
 h+=row('Sueño',b.sueno,1,'h',BC_.sue)+row('HRV',b.hrv,0,'ms',BC_.hrv)+row('FC reposo',b.rhr,0,'lpm',BC_.fc);
 if(b.sens)h+='<div class="ni-fr"><div><small><i class="ni-dot" style="background:#5E8A81"></i>Sensaciones</small><b>'+nf(b.sens.m,1)+'<em> / 5</em></b><i class="ni-d">'+b.sens.n+(b.sens.n===1?' sesión':' sesiones')+' · 1 fuerte, 5 débil</i></div></div>';
 return h+'<p class="ni-note">Media de 7 días y cambio frente a los 7 anteriores'+(b.fecha&&b.fecha<td?'. Datos hasta el '+esc(fmtD(b.fecha)):'')+'.</p></article>'}

/* ---------- saludo ---------- */
function hero(td,S){
 const hr=new Date().getHours(),sal=(hr<6?'¡Buenas noches':hr<13?'¡Buenos días':hr<21?'¡Buenas tardes':'¡Buenas noches')+', Alfredo!';
 const b=S.filter(x=>x.kind==='bici'),f=S.filter(x=>x.kind==='fuerza');let tx;
 if(b.length){const d=b.filter(x=>x.done),pl=b.filter(x=>!x.done);
  tx=(d.length?'Hecho hoy: '+d.map(x=>x.name).join(' + ')+(d.some(x=>x.a.tss!=null)?' · '+nf(d.reduce((a,x)=>a+(+x.a.tss||0),0))+' TSS':''):'')+(d.length&&pl.length?' · ':'')+(pl.length?'Hoy: '+pl.map(x=>x.name+(x.s?' · '+dur(x.s):'')).join(' + '):'')}
 else if(f.length)tx=(f[0].done?'Hecho hoy: ':'Hoy: ')+f[0].name;
 else tx=cal()?'Hoy toca descansar':'Calendario sin cargar';
 return'<section class="ni-hero" aria-label="Resumen de hoy"><i class="pn-dia" hidden></i><h2>'+esc(sal)+'</h2><p class="ni-hc">'+esc(tx)+'</p></section>'}

/* ---------- Inicio ---------- */
function build(){
 const td=isoToday(),S=sessions(td),ftp=ftpV(),I=nutIntra(td),hasCal=!!cal(),col1=[],done=S.filter(x=>x.kind==='bici'&&x.done);
 /* kJ reales de la salida realizada → «kJ reales» de Nutrición */
 done.forEach(s=>{if(+s.a.pm>0&&+s.a.s>0)autoFill(td,s.a.pm*s.a.s/1000)});
 S.forEach(s=>{col1.push(s.kind==='fuerza'?sesFuerza(s,td):s.done?sesReal(s,td,ftp):sesPlan(s,td,ftp))});
 if(!S.length)col1.push(descanso(hasCal));
 S.filter(x=>x.kind==='bici'&&!x.done).forEach(s=>{const a=avitPlanned(s,td,I);if(a)col1.push(a)});
 if(done.length)col1.push(avitDone(done,td,I));
 return hero(td,S)+'<div class="ni-grid"><div class="ni-col">'+col1.join('')+'</div><div class="ni-col">'+nutCard(td)+'<div class="ni-duo">'+formaCard()+bienCard(td)+'</div></div></div>'}
function render(){
 const e=$('ini');if(!e)return;
 let y=0;try{y=window.scrollY||0}catch(x){}
 const act=document.activeElement,keep=act&&e.contains(act)?{ia:act.dataset.ia,j:act.dataset.j,v:act.dataset.v}:null;
 try{e.innerHTML=build()}catch(er){console.error('Inicio',er);e.innerHTML='<article class="ni-card"><p class="ni-w">No se pudo dibujar Inicio ('+esc(er&&er.message||er)+').</p></article>'}
 if(keep&&keep.ia){const el=e.querySelector('[data-ia="'+keep.ia+'"]'+(keep.j!=null?'[data-j="'+keep.j+'"]':'')+(keep.v!=null?'[data-v="'+keep.v+'"]':''));if(el){try{el.focus({preventScroll:true})}catch(x){}}}
 try{window.scrollTo(0,y)}catch(x){}}

/* ---------- acciones ---------- */
host.addEventListener('click',e=>{
 const b=e.target.closest('[data-ia]');if(!b||b.tagName==='INPUT')return;const a=b.dataset.ia,td=isoToday();
 if(a==='go')go(+b.dataset.n);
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
   if(pl&&s&&blocksFromPl(pl.s)&&Math.abs(sumS(blocksFromPl(pl.s))-sumS(s.blocks))<=120&&AFFAVP.open){ok=AFFAVP.open(pl.s,pl.date,pl.i);if(ok){const g=document.querySelector('#avAutoRoot [data-a="go"]');if(g)g.click()}}}catch(er){ok=false}
  if(!ok&&s)ok=loadAvit(toAvit(s.blocks));
  if(!ok){const n=b.closest('.ni-card');if(n&&!n.querySelector('.ni-w.err'))n.insertAdjacentHTML('beforeend','<p class="ni-w err">No se pudo cargar la sesión en Avituallamiento.</p>')}}
 else if(a==='dg'){const j=+b.dataset.j,v=+b.dataset.v,cur=digGet(td,j).d;digSet(td,j,'g',cur===v?'':v);render()}
 else if(a==='pa'){const j=+b.dataset.j;digSet(td,j,'p',!digGet(td,j).p);render()}});
host.addEventListener('change',e=>{
 const t=e.target;if(!t||t.dataset.ia!=='ul')return;const j=+t.dataset.j,raw=t.value.trim(),v=normHM(raw);
 if(raw!==''&&!v){t.classList.add('bad');t.setAttribute('aria-invalid','true');return}
 t.classList.remove('bad');t.removeAttribute('aria-invalid');digSet(isoToday(),j,'u',v);render()});
host.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t&&t.dataset&&t.dataset.ia==='ul'){e.preventDefault();t.blur()}});
/* una sesión de Fuerza anotada o cambiada (en Fuerza, o al llegar los datos de la cuenta) se refleja en Inicio si está a la vista */
document.addEventListener('fz-log',()=>{
 try{const p=$('p9');if(!p||p.classList.contains('hidden'))return;
  const ae=document.activeElement;if(ae&&host.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName))return;render()}catch(e){}});

/* ---------- integración con ini() ---------- */
window.ini=function(){render()};
window.AFFINI={version:'v193',render,sessions,forma,bienestar,nutHoy,needIntra,fuerza:{registered:fzRegistered,plan:fzPlanFor,entries:fzEntries}};
window.ini();
}catch(e){console.error('Inicio (aff-inicio.js)',e)}})();
