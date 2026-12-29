/* AFF · aff-ficha.js (v215, cola nº 10) — Ficha después de cada prueba: previsto frente a real, por etapa.
   Datos propios en 'aff-ficha-v1' (entran en copia y sincronización). No escribe en Intervals ni toca Pacing, Planificador,
   Avituallamiento ni sus cálculos: solo los lee. Para desactivarlo, quitar esta línea y la de aff-ficha.css en index.html.
   API: window.AFFFICHA {encaje, lista, botones, abrir, ciclo, state} */
(function(){try{
if(window.AFFFICHA)return;
const KEY='aff-ficha-v1';
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString();
const today=()=>iso().slice(0,10),ahora=()=>iso().slice(0,16);
const num=v=>v==null||v===''||!isFinite(+v)?null:+v;
const nf=(x,d=0)=>x==null?'':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'});
const hm=s=>{const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const ms=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
const fecha=(d,o)=>{try{return new Date(d+'T12:00:00').toLocaleDateString('es-ES',o||{day:'numeric',month:'short'}).replace(/\./g,'').replace(',','')}catch(e){return d}};
const hora=s=>String(s||'').slice(11,16).replace(/^0/,'');

/* ====================================================================
   ENCAJE DE PUERTOS
   h = altitud prevista cada 100 m (dm) · s = serie grabada {a (dm), t (s en movimiento), j (julios)} cada 100 m.
   1) El recorrido grabado tiene que parecerse al previsto en conjunto; si no, todos «sin dato».
   2) Después, los puertos encajan en orden y cerca de su km. En caso de duda, «sin dato».
   Márgenes (unidades de 100 m y metros de altitud): v215, ajustados con recorridos simulados y dos salidas reales. */
const M={cola:10,nivel:50,bloque:50,relieve:20,busca:80,deriva:30,cadena:.6,primero:60,entre:35,maxdes:80,lado:15,desnivel:.10,doble:10};
const metros=a=>{const o=[];let v=null;for(let i=0;i<a.length;i++){if(a[i]!=null){v=a[i]/10}o.push(v)}const f=o.find(x=>x!=null);return o.map(x=>x==null?(f||0):x)};
const en=(Q,x)=>{if(x<0||x>Q.length-1)return null;const i=Math.floor(x),f=x-i;return f?Q[i]+(Q[i+1]-Q[i])*f:Q[i]};
const media=v=>v.reduce((a,b)=>a+b,0)/v.length;
const desv=v=>{const m=media(v);return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length)};
/* error de forma (e) sin la diferencia media de altitud (barómetro frente a mapa); esa diferencia (m) tiene que ser parecida en todo el recorrido */
function error(P,Q,i0,i1,o,k,ref){
 const d=[];let fuera=0;for(let i=i0;i<=i1;i++){const q=en(Q,ref+o+(i-ref)*k);if(q==null)fuera++;else d.push(q-P[i])}
 if(d.length<20||fuera>(i1-i0+1)*.2)return null;return{e:desv(d),m:media(d)}}
function parecido(P,Q){
 const B=[];
 for(let i=0;i+M.bloque<P.length;i+=M.bloque){
  /* solo cuentan los tramos que la grabación llega a cubrir (abandono, salida cortada) */
  if(i+M.bloque>Q.length-1+M.cola)break;
  const std=desv(P.slice(i,i+M.bloque+1));if(std<M.relieve)continue;
  let best=null;for(let o=-M.busca;o<=M.busca;o++){const q=error(P,Q,i,i+M.bloque,o,1,i);if(q&&(!best||q.e<best.e))best={e:q.e,m:q.m,o}}
  if(!best){B.push({ok:0});continue}
  B.push({ok:best.e<=Math.min(25,Math.max(8,.4*std)),o:best.o,m:best.m,i})}
 if(!B.length)return{n:0,score:0};
 /* cadena más larga de bloques que encajan con un desfase que evoluciona poco a poco */
 const L=[],de=[];let max=0,fin=-1;B.forEach((b,x)=>{L[x]=0;if(!b.ok)return;L[x]=1;de[x]=-1;for(let y=0;y<x;y++)if(B[y].ok&&L[y]+1>L[x]&&Math.abs(B[y].o-b.o)<=M.deriva&&Math.abs(B[y].m-b.m)<=M.nivel){L[x]=L[y]+1;de[x]=y}if(L[x]>max){max=L[x];fin=x}});
 const niv=[];for(let x=fin;x>=0;x=de[x])niv.push(B[x].m);niv.sort((a,b)=>a-b);
 return{n:B.length,score:max/B.length,cadena:max,nivel:niv.length?niv[niv.length>>1]:0}}
function encaje(h,C,s){
 const sin=x=>({ok:false,motivo:x,C:C.map(()=>({x}))});
 if(!s||!s.a)return sin('La grabación no tiene altitud.');
 if(!h||h.length<20)return sin('No se guardó el perfil previsto.');
 const P=metros(h),Q=metros(s.a);
 if(Q.length<50)return sin('La grabación es demasiado corta.');
 const G=parecido(P,Q),R=parecido(P,Q.slice().reverse());
 if(!G.n||G.score<M.cadena||(G.n>1&&G.cadena<2)||R.score>G.score)return sin('El recorrido grabado no se parece al previsto.');
 let prev=0,fin=0,primero=true;
 const out=C.map(c=>{
  const i0=Math.round(c.km0*10),i1=Math.min(P.length-1,i0+Math.max(1,Math.round(c.len/100)));
  const a=Math.max(0,i0-M.lado),b=Math.min(P.length-1,i1+M.lado),std=desv(P.slice(i0,i1+1));
  const lim=Math.min(25,Math.max(8,.3*std)),gan=P[i1]-P[i0],r=primero?M.primero:M.entre,cand=[];
  let cortado=true;
  for(let o=Math.round(prev-r);o<=prev+r;o++){
   if(Math.abs(o)>M.maxdes)continue;
   for(const k of[1,.99,1.01,.98,1.02,.97,1.03]){
    const x0=i0+o,x1=i0+o+(i1-i0)*k;
    if(x0<-2||x1>Q.length+1)continue;cortado=false;
    if(x0<fin-5)continue;
    const q=error(P,Q,a,b,o,k,i0);if(!q||q.e>lim||Math.abs(q.m-G.nivel)>M.nivel)continue;
    const e=q.e;
    const g=en(Q,Math.min(Q.length-1,x1))-en(Q,Math.max(0,x0));if(Math.abs(g-gan)>M.desnivel*Math.abs(gan))continue;
    cand.push({e,o,k})}}
  if(!cand.length)return{x:cortado?'La grabación no llega a este puerto.':'El perfil grabado no encaja con el previsto.'};
  cand.sort((p,q)=>p.e-q.e);const best=cand[0];
  if(cand.some(q=>Math.abs(q.o-best.o)>=M.doble&&q.e<=Math.max(best.e*1.5,best.e+4)))return{x:'Hay dos sitios que encajan: no se elige.'};
  const x0=Math.max(0,i0+best.o),x1=Math.min(Q.length-1,i0+best.o+(i1-i0)*best.k);
  const T=en(s.t,x1)-en(s.t,x0),J=s.j?en(s.j,x1)-en(s.j,x0):null;
  if(!(T>0))return{x:'Sin tiempos en ese tramo.'};
  prev=best.o;primero=false;fin=x1;
  return{t:Math.round(T),w:J==null?null:Math.round(J/T),km:Math.round(x0)/10}});
 return{ok:true,C:out}}

/* ====================================================================
   ALMACÉN. Cada parte (f previsión, r real, rp/cm notas, bor, del) lleva su marca de tiempo. */
function leer(){try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.v===1&&j.d&&typeof j.d==='object')return j}catch(e){}return{v:1,d:{}}}
function guardar(S){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){console.error('AFFFICHA guardar',e);return false}}
const viva=E=>!!E&&!(E.del&&E.del.t>=Math.max(...['f','r','rp','cm','bor'].map(k=>E[k]?E[k].t||0:0)));
const sinT=o=>{if(!o)return'';const c=Object.assign({},o);delete c.t;delete c.at;return JSON.stringify(c)};
function pon(S,k,parte,v){const E=S.d[k];if(sinT(E[parte])===sinT(v))return false;E[parte]=Object.assign({},v,{t:Date.now()});return true}

/* ====================================================================
   DATOS DE LA WEB (solo lectura) */
const gup=()=>typeof UP!=='undefined'?UP:{};
function etapas(){
 const o=[];try{(eventCompetitionBlocks()||[]).forEach(b=>b.stages.forEach((e,i)=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e[1]))o.push({k:competitionEventKey(e),e,b,i,n:e[0],d:e[1]})}))}catch(e){console.error('AFFFICHA',e)}return o}
function horaSalida(d){
 try{const E=((gup().cal||{}).ev||[]).filter(e=>e.d===d&&e.ty==='bici'&&e.h);if(E.length)return E[0].h}catch(e){}return'09:00'}
const noDisputada=id=>{try{return((AFFP.getSeasonCfg().goalConfirm||{})[id]||{}).raced===false}catch(e){return false}};
const intraPrev=d=>{try{const I=window.NUT&&NUT.intra?NUT.intra(d):null;return I&&+I.g>0?Math.round(+I.g):null}catch(e){return null}};
function intraReal(d){
 try{const L=JSON.parse(localStorage.getItem('comidas')||'{}')||{},it=L[d]&&L[d].int;
  if(!Array.isArray(it)||!it.length)return null;
  return Math.round(it.reduce((s,x)=>s+(+x.ch||0)*(x.m==='u'?+x.q||0:(+x.q||0)/100),0))}catch(e){return null}}
const digReal=d=>{try{const x=window.NUT&&NUT.dig?NUT.dig(d):null;return x&&x.d!=null&&x.n!==0?+x.d:null}catch(e){return null}};
const DG=['0 · Ninguna','1 · Leves','2 · Moderadas','3 · Fuertes'];
const durPruebas=k=>{try{return Number(((gup().eventDetails||{})[k]||{}).durationHours)||0}catch(e){return 0}};

/* previsión de una etapa: Pacing + hoja de ruta; sin GPX, duración de Pruebas + intra de Nutrición */
function prevision(x,tarde){
 let sd=null,h=null;
 try{if(window.AFFPACE){sd=AFFPACE.stageData(x.k);h=(AFFPACE.state().rt||{})[x.k]}}catch(e){console.error('AFFFICHA pacing',e)}
 if(sd&&h){
  const R=sd.R;let ch=tarde?intraPrev(x.d):null;
  if(ch==null)try{const c=window.AFFHOJA&&AFFHOJA.calc(x.k);if(c&&c.r&&isFinite(c.r.CH))ch=Math.round(c.r.CH)}catch(e){console.error('AFFFICHA hoja',e)}
  return{late:tarde?1:0,src:'gpx',mov:Math.round(R.T),np:Math.round(R.np),iff:Math.round(R.IF*100)/100,tss:Math.round(R.tss),kj:Math.round(R.kJ),
   km:Math.round(R.len/100)/10,up:Math.round(R.up),ch,len:R.len,h:h.h.slice(),
   C:R.C.map(c=>({n:c.name,km0:Math.round(c.km0*10)/10,len:Math.round(c.len),t:Math.round(c.t),w:Math.round(c.J/c.t)}))}}
 const d=durPruebas(x.k),ch=intraPrev(x.d);
 if(!d&&ch==null)return null;
 return{late:tarde?1:0,src:'dur',mov:d?Math.round(d*3600):null,ch}}

/* calendario y series (solo se piden si hay alguna etapa de hoy o ya pasada) */
let CAL=null,CALP=null;const SER={};
const web=()=>/^https?:$/.test(location.protocol);
function calendario(){
 if(!web())return Promise.resolve(null);
 if(!CALP)CALP=fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{CAL=j&&Array.isArray(j.actividades)?j.actividades:null;if(!CAL)CALP=null;return CAL});
 return CALP}
const actsDe=d=>(CAL||[]).filter(a=>a&&a.fecha===d&&a.tipo==='bici'&&a.id);
function serie(id){
 if(!web()||!/^[A-Za-z0-9_-]+$/.test(String(id)))return Promise.resolve(null);
 if(!SER[id])SER[id]=fetch('datos/series/'+id+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)
  .then(j=>{const ok=j&&j.tipo==='serie'&&Array.isArray(j.t);if(!ok)delete SER[id];return ok?j:null});
 return SER[id]}
const elige=A=>{const c=A.filter(a=>/carrera|race/i.test(String(a.subtipo||'')));return c.length===1?c[0]:A.length===1?A[0]:null};

function real(x,a,s,f,auto){
 const v=(p,q)=>num(p)!=null?num(p):num(q);
 const r={fecha:x.d,aid:String(a.id),auto:auto?1:0,an:String(a.nombre||''),serie:s?1:0,
  mov:v(s&&s.mov,a.segundos),total:s?num(s.total):null,km:v(s&&s.km,a.km),np:v(s&&s.np,a.pot_norm),iff:v(a.if,s&&s.if),tss:v(a.tss,s&&s.tss),kj:s?num(s.kj):null,
  inicio:s?String(s.inicio||''):'',C:null,motivo:''};
 if(f&&f.C&&f.C.length){
  if(s){const E=encaje(f.h,f.C,s);r.C=E.C;r.motivo=E.ok?'':E.motivo}
  else r.motivo='La serie de la salida todavía no ha llegado.'}
 return r}

/* ciclo: guarda previsiones antes de la salida y rellena lo real después. forzar = clave a releer */
let enCurso=null;
function ciclo(forzar){
 if(enCurso)return enCurso.then(()=>forzar?ciclo(forzar):null);
 enCurso=hacer(forzar).catch(e=>console.error('AFFFICHA ciclo',e)).then(()=>{enCurso=null});return enCurso}
async function hacer(forzar){
 if(window.AFFLOAD&&!AFFLOAD.done)return;
 const X=etapas(),t=today(),now=ahora();
 if(forzar){CALP=null;delete SER[((leer().d[forzar]||{}).r||{}).aid]}
 if(X.some(x=>x.d<=t))await calendario();
 const nuevas={},ini=Date.now();
 for(const x of X){
  let S=leer(),E=S.d[x.k];
  const salida=x.d+'T'+horaSalida(x.d),antes=now<salida;
  const meta={n:x.n,d:x.d,bn:x.b.name,bid:String(x.b.id),bi:x.i,ns:x.b.stages.length};
  if(!viva(E))E=null;
  const crea=()=>{if(!S.d[x.k]||!viva(S.d[x.k]))S.d[x.k]=Object.assign({},meta);else Object.assign(S.d[x.k],meta)};
  let ch=false;
  if(antes&&!(E&&E.r&&E.r.aid)){
   const f=prevision(x,false);
   if(f){crea();const old=S.d[x.k].f;if(sinT(old)!==sinT(f)){S.d[x.k].f=Object.assign(f,{t:Date.now(),at:now});ch=true}}}
  else if(!antes){
   if(!(E&&E.f)){const f=prevision(x,true);if(f){crea();S.d[x.k].f=Object.assign(f,{t:Date.now(),at:now});ch=true}}}
  if(x.d<=t){
   /* la etapa ya pasada tiene ficha aunque no haya ni previsión ni actividad */
   if(x.d<t&&!E)ch=true;
   crea();const F=S.d[x.k],r=F.r,A=actsDe(x.d),manual=r&&!r.auto,forzado=forzar===x.k;
   let a=null,auto=true;
   if(manual){auto=false;if(!r.none)a=A.find(q=>String(q.id)===r.aid)||null}
   else a=elige(A);
   const reciente=(Date.parse(t)-Date.parse(x.d))<=15*864e5;
   if(a&&(forzado||!r||r.aid!==String(a.id)||(!r.serie&&reciente))){
    const s=await serie(a.id);
    const nr=real(x,a,s,F.f,auto);
    if(!r||r.aid!==nr.aid||forzado||nr.serie>r.serie){nr.ch=r&&r.aid===nr.aid?r.ch:null;nr.dg=r&&r.aid===nr.aid?r.dg:null;
     /* se vuelve a leer el almacén: la nota se puede haber escrito mientras llegaba la serie */
     const S2=leer(),F2=S2.d[x.k]||F;F2.r=Object.assign(nr,{t:Date.now()});Object.assign(F2,meta);S.d[x.k]=F2;ch=true}}
   else if(!manual&&!a&&r&&r.aid&&A.length>1){delete S.d[x.k].r;ch=true}
   const G=S.d[x.k];
   if(G.r&&G.r.aid){const c=intraReal(x.d),g=digReal(x.d),nr=Object.assign({},G.r);if(c!=null)nr.ch=c;if(g!=null)nr.dg=g;if(pon(S,x.k,'r',nr))ch=true}
   if(x.d===t&&!G.f&&!G.r&&!G.rp&&!G.cm){delete S.d[x.k];ch=false}}
  if(ch)nuevas[x.k]=S.d[x.k]}
 const ks=Object.keys(nuevas);
 if(ks.length){const S=leer();ks.forEach(k=>{const o=S.d[k]||{},n=nuevas[k];/* lo escrito mientras corría el ciclo manda */
   ['f','r','rp','cm','bor','del'].forEach(p=>{if(o[p]&&o[p].t>=ini&&(!n[p]||o[p].t>n[p].t))n[p]=o[p]});['rp','cm','bor','del'].forEach(p=>{if(o[p]&&(!n[p]||o[p].t>n[p].t))n[p]=o[p]});S.d[k]=n});guardar(S);refresca()}}

/* ====================================================================
   PANTALLA */
let VER=null;/* {k} etapa · {bid} resumen */
const box=document.createElement('div');box.id='ficha';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Ficha de prueba');
document.body.appendChild(box);
const dif=(a,b,fmt,u)=>{if(a==null||b==null)return'';const d=b-a,s=fmt(Math.abs(d));return(s===fmt(0)?'':d>0?'+':'−')+s+(u||'')};
const fila=(n,p,r,d)=>'<div class="fi-r"><span>'+n+'</span><span>'+(p==null?'—':p)+'</span><b>'+(r==null?'sin dato':r)+'</b><span>'+(d||'')+'</span></div>';
const cabT='<div class="fi-r fi-h"><span></span><span>Previsto</span><span>Real</span><span>Diferencia</span></div>';
const boton=(c,attr,t)=>'<button type="button" class="'+c+'" '+attr+'>'+t+'</button>';
const porH=(ch,mov)=>ch!=null&&mov?ch/(mov/3600):null;

function sinActividad(E,k){
 if(E.r&&E.r.none)return'<div class="fi-c"><b>Ninguna actividad es la prueba</b><p class="fi-m">Lo marcaste así.</p>'+(actsDe(E.d).length?boton('fi-b','data-fa="cambiar"','Elegir actividad'):'')+'</div>';
 if(noDisputada(E.bid))return'<div class="fi-c"><b>No disputada</b><p class="fi-m">Según lo confirmado en el Planificador.</p></div>';
 const A=actsDe(E.d);
 if(A.length)return selector(A);
 return'<div class="fi-c"><b>Sin actividad recibida todavía</b><p class="fi-m">Se rellena sola cuando llegue. Si confirmaste en el Planificador que no la disputaste, dirá «No disputada».</p></div>'}
const selector=A=>'<div class="fi-c"><b>¿Cuál fue la prueba?</b>'+A.map(a=>boton('fi-l','data-fa="act" data-aid="'+esc(a.id)+'"','<b>«'+esc(a.nombre)+'»</b><span class="fi-m">'+(a.segundos?hm(a.segundos):'—')+' · '+(a.km!=null?nf(a.km)+' km':'sin distancia')+'</span>')).join('')+boton('fi-b','data-fa="ninguna"','Ninguna de estas')+'</div>';

function htmlEtapa(k){
 const E=leer().d[k];if(!viva(E))return'<div class="fi-c"><p class="fi-m">Esta ficha ya no existe.</p></div>';
 const f=E.f||null,r=E.r&&E.r.aid?E.r:null,p=f||{};
 let av='';
 if(f)av=f.late?'Previsión calculada después':'Previsión guardada el '+fecha(f.at.slice(0,10))+' a las '+hora(f.at)+(r&&r.inicio&&f.at>r.inicio.slice(0,16)?' · guardada después de salir':'');
 else av='Sin previsión: no hay GPX, duración en Pruebas ni intra';
 const km=p.km!=null?p.km:r&&r.km;
 let h='<div class="fi-cab"><h2>'+esc(E.n)+'</h2><span>'+esc(fecha(E.d,{weekday:'short',day:'numeric',month:'short',year:'numeric'}))+(km!=null?' · '+nf(km,1)+' km':'')+(p.up!=null?' · '+nf(p.up)+' m':'')+'</span>'
  +'<span class="'+(f&&(f.late||/después de salir/.test(av))?'fi-av':'')+'">'+esc(av)+'</span>'+(E.bor?'<span class="fi-av">Prueba borrada de Objetivos</span>':'')+'</div>';
 if(!r)h+=sinActividad(E,k);
 else{
  const c=(v,fn)=>v==null?null:fn(v),w=v=>nf(v)+' W',g=v=>nf(v)+' g',d2=v=>nf(v,2),d0=v=>nf(v),d1=v=>nf(v,1);
  const pch=porH(p.ch,p.mov),rch=porH(r.ch,r.mov);
  h+='<div class="fi-c">'+cabT
   +fila('En movimiento',c(p.mov,hm),c(r.mov,hm),p.mov!=null&&r.mov!=null?dif(Math.round(p.mov/60)*60,Math.round(r.mov/60)*60,hm):'')
   +fila('Potencia norm.',c(p.np,w),c(r.np,w),dif(p.np,r.np,d0,' W'))
   +fila('IF',c(p.iff,d2),c(r.iff,d2),dif(p.iff,r.iff,d2))
   +fila('TSS',c(p.tss,d0),c(r.tss,d0),dif(p.tss,r.tss,d0))
   +fila('kJ',c(p.kj,d0),c(r.kj,d0),dif(p.kj,r.kj,d0))
   +fila('Distancia',c(p.km,d1),c(r.km,d1),dif(p.km,r.km,d1,' km'))
   +fila('CH totales',c(p.ch,g),c(r.ch,g),dif(p.ch,r.ch,d0,' g'))
   +fila('CH por hora',c(pch,g),c(rch,g),pch!=null&&rch!=null?dif(Math.round(pch),Math.round(rch),d0,' g'):'')
   +fila('Digestión',null,r.dg!=null?DG[r.dg]||r.dg:null,'')
   +fila('Paradas',null,r.total!=null&&r.mov!=null?Math.max(0,Math.round((r.total-r.mov)/60))+' min':null,'')
   +'<p class="fi-m">Real: «'+esc(r.an)+'». '+(p.src==='gpx'?'Pacing no prevé paradas ni viento.':p.src==='dur'?'Sin GPX, lo previsto es tu duración de Pruebas y el intra de Nutrición.':'')+(r.serie?'':' La serie de la salida no ha llegado: faltan kJ, paradas y puertos.')+'</p></div>';
  if(p.C&&p.C.length){
   h+='<div class="fi-c"><h3>Puertos</h3>'+p.C.map((q,i)=>{
    const x=(r.C||[])[i]||{x:r.motivo||'Sin serie de la salida.'},ok=x.t!=null;
    return'<div class="fi-p"><b>'+(i+1)+' · '+esc(q.n)+' · '+nf(q.len/1000,1)+' km</b><span>'+nf(q.w)+' W · '+ms(q.t)+' → <b>'+(ok?(x.w!=null?nf(x.w)+' W':'sin dato')+' · '+ms(x.t):'sin dato')+'</b></span><span class="fi-m">'
     +(ok?[x.w!=null?dif(q.w,x.w,d0,' W'):'',dif(q.t,x.t,ms),'encajado en el km '+nf(x.km,1)].filter(Boolean).join(' · '):esc(x.x))+'</span></div>'}).join('')
    +'<p class="fi-m">Potencia media en movimiento, prevista y real.</p></div>'}
  else if(p.src==='gpx')h+='<div class="fi-c"><p class="fi-m">El recorrido no tiene puertos detectados.</p></div>'}
 h+='<div class="fi-c"><label for="fiRep">Repetir</label><textarea id="fiRep" data-n="rp" rows="3" maxlength="2000" placeholder="Qué te funcionó">'+esc(E.rp&&E.rp.v||'')+'</textarea>'
  +'<label for="fiCam">Cambiar</label><textarea id="fiCam" data-n="cm" rows="3" maxlength="2000" placeholder="Qué harías distinto">'+esc(E.cm&&E.cm.v||'')+'</textarea><p class="fi-m" id="fiG" role="status">Se guardan solas.</p></div>';
 if(r)h+=boton('fi-b','data-fa="act2"','Actualizar las cifras reales')+boton('fi-t','data-fa="cambiar"','Cambiar actividad');
 if(E.bor)h+=boton('fi-t fi-x','data-fa="borrar"','Eliminar esta ficha');
 return h}

/* resumen de una prueba de varias etapas */
const delBloque=bid=>Object.entries(leer().d).filter(([k,E])=>viva(E)&&E.bid===bid).sort((a,b)=>a[1].d<b[1].d?-1:a[1].d>b[1].d?1:a[1].bi-b[1].bi);
function htmlResumen(bid){
 const L=delBloque(bid);if(!L.length)return'';
 const ns=Math.max(...L.map(x=>x[1].ns||1));
 const R=L.map(x=>({f:x[1].f||{},r:x[1].r&&x[1].r.aid?x[1].r:{}}));
 /* cada fila suma solo las etapas que tienen los dos datos; si faltan, lo dice */
 const suma=(n,fn,pf,fm,u)=>{
  const q=R.map(o=>[fn(o.f),fn(o.r)]),dos=q.filter(v=>v[0]!=null&&v[1]!=null),uso=dos.length?dos:q;
  const s=i=>{const v=uso.map(z=>z[i]).filter(z=>z!=null);return v.length?v.reduce((a,b)=>a+b,0):null};
  const cuantas=(dos.length?dos:q.filter(v=>v[1]!=null)).length,P=s(0),Re=s(1);
  return fila(n,P==null?null:pf(P),Re==null?null:pf(Re)+(cuantas<ns?'<small>'+cuantas+' de '+ns+' etapas</small>':''),dos.length?dif(Math.round(P),Math.round(Re),fm,u):'')};
 const g=v=>nf(v)+' g',d0=v=>nf(v);
 let h='<div class="fi-cab"><h2>'+esc(L[0][1].bn)+'</h2><span>Resumen de '+ns+' etapas</span></div><div class="fi-c">'+cabT
  +suma('En movimiento',o=>num(o.mov),hm,hm)+suma('TSS',o=>num(o.tss),d0,d0)+suma('kJ',o=>num(o.kj),d0,d0)+suma('CH totales',o=>num(o.ch),g,d0,' g');
 const hch=i=>{const q=R.filter(o=>o.f.ch!=null&&o.f.mov&&o.r.ch!=null&&o.r.mov),base=q.length?q:R;const v=base.map(o=>o[i]).filter(o=>o.ch!=null&&o.mov);
  return{v:v.length?v.reduce((a,o)=>a+o.ch,0)/(v.reduce((a,o)=>a+o.mov,0)/3600):null,n:v.length,dos:q.length}};
 const a=hch('f'),b=hch('r');
 h+=fila('CH por hora',a.v==null?null:g(a.v),b.v==null?null:g(b.v)+(b.n<ns?'<small>'+b.n+' de '+ns+' etapas</small>':''),b.dos?dif(Math.round(a.v),Math.round(b.v),d0,' g'):'');
 const dg=R.map(o=>o.r.dg).filter(v=>v!=null);
 h+=fila('Peor digestión',null,dg.length?(DG[Math.max(...dg)])+(dg.length<ns?'<small>'+dg.length+' de '+ns+' etapas</small>':''):null,'')+'</div>';
 h+='<div class="fi-c">'+L.map(([k,E])=>{const f=E.f||{},r=E.r&&E.r.aid?E.r:null;
  const t=[r&&r.mov?hm(r.mov):noDisputada(E.bid)?'No disputada':'sin actividad',r&&r.iff!=null?'IF '+(f.iff!=null?nf(f.iff,2)+' → ':'')+nf(r.iff,2):'',(E.rp&&E.rp.v)||(E.cm&&E.cm.v)?'con notas':'falta la nota'].filter(Boolean).join(' · ');
  return boton('fi-l','data-fa="ver" data-k="'+esc(k)+'"','<b>'+esc(E.n)+' ›</b><span class="fi-m">'+esc(t)+'</span>')}).join('')+'<p class="fi-m">El IF no se suma.</p></div>';
 return h}

function pinta(){
 if(!VER)return;
 box.innerHTML='<div class="fi-top">'+boton('fi-b','data-fa="cerrar"',VER.de?'‹ Resumen':'‹ Volver')+'</div>'+(VER.k?htmlEtapa(VER.k):htmlResumen(VER.bid))}
let FOCO=null;
function abrir(v){
 if(box.hidden)FOCO=document.activeElement;
 VER=v;pinta();box.hidden=false;box.scrollTop=0;document.documentElement.classList.add('fi-on');
 try{box.querySelector('[data-fa="cerrar"]').focus({preventScroll:true})}catch(e){}
 ciclo()}
function cerrar(){anota.flush();VER=null;box.hidden=true;box.innerHTML='';document.documentElement.classList.remove('fi-on');try{FOCO&&FOCO.focus({preventScroll:true})}catch(e){}refresca()}

/* notas: se guardan solas */
const PEND={};let tmN=0;
function anota(k,p,v){PEND[k+'\n'+p]={k,p,v};clearTimeout(tmN);tmN=setTimeout(anota.flush,600)}
anota.flush=()=>{clearTimeout(tmN);const L=Object.keys(PEND);if(!L.length)return;const S=leer();let ch=false;
 L.forEach(x=>{const{k,p,v}=PEND[x];delete PEND[x];if(S.d[k]&&pon(S,k,p,{v}))ch=true});
 if(ch){const ok=guardar(S),m=$('fiG');if(m)m.textContent=ok?'Guardado.':'⚠ No se ha podido guardar (almacenamiento lleno o bloqueado).'}};
box.addEventListener('input',e=>{const p=e.target.dataset&&e.target.dataset.n;if(p&&VER&&VER.k)anota(VER.k,p,e.target.value)});
window.addEventListener('pagehide',anota.flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)anota.flush();else setTimeout(()=>ciclo(),500)});
document.addEventListener('aff-directo',()=>{CALP=null;setTimeout(()=>ciclo(),500)}); /* v249 */

async function elegir(k,aid){
 const S=leer(),E=S.d[k];if(!E)return;
 if(aid==null){E.r={t:Date.now(),fecha:E.d,aid:null,none:1,auto:0};guardar(S);pinta();refresca();return}
 const a=actsDe(E.d).find(q=>String(q.id)===aid);if(!a)return;
 const s=await serie(a.id),S2=leer(),F=S2.d[k];if(!F)return;
 const nr=real({d:F.d},a,s,F.f,false);nr.ch=intraReal(F.d);nr.dg=digReal(F.d);F.r=Object.assign(nr,{t:Date.now()});guardar(S2);pinta();refresca()}
box.addEventListener('click',async e=>{
 const b=e.target.closest('[data-fa]');if(!b)return;const a=b.dataset.fa,k=VER&&VER.k;
 if(a==='cerrar'){anota.flush();if(VER.de){abrir({bid:VER.de})}else cerrar()}
 else if(a==='ver')abrir({k:b.dataset.k,de:VER.bid})
 else if(a==='act')elegir(k,b.dataset.aid)
 else if(a==='ninguna')elegir(k,null)
 else if(a==='cambiar'){anota.flush();await calendario();const E=leer().d[k],A=E?actsDe(E.d):[];
  const d=document.createElement('div');d.innerHTML=A.length?selector(A):'<div class="fi-c"><p class="fi-m">No hay actividades de bici de ese día en los datos cargados. Las cifras guardadas no cambian.</p></div>';
  b.replaceWith(d.firstChild)}
 else if(a==='act2'){anota.flush();b.disabled=true;b.textContent='Actualizando…';await ciclo(k);pinta()}
 else if(a==='borrar'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca otra vez para eliminarla';return}
  const S=leer();if(S.d[k]){S.d[k]={n:S.d[k].n,d:S.d[k].d,del:{t:Date.now()}};guardar(S)}cerrar()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)cerrar()});

/* ====================================================================
   ENTRADAS: Objetivos (pruebas pasadas y prueba en curso) y campana */
const hecha=(k,E,t)=>E.d<t||!!(E.r&&(E.r.aid||E.r.none))||(E.d===t&&ahora()>=t+'T'+horaSalida(t));
/* una ficha de una prueba que ya no está en la lista solo se enseña si tiene algo que enseñar */
function hechas(){const t=today(),ks=new Set(etapas().map(x=>x.k));return Object.entries(leer().d).filter(([k,E])=>viva(E)&&E.d&&E.d<=t&&hecha(k,E,t)&&(ks.has(k)||E.r||E.rp||E.cm))}
const grupo=L=>{const G={};L.forEach(x=>{const b=x[1].bid||x[0];(G[b]=G[b]||[]).push(x)});
 return Object.values(G).map(g=>g.sort((a,b)=>a[1].d<b[1].d?-1:1)).sort((a,b)=>a[0][1].d<b[0][1].d?1:-1)};
const enlace=(k,E,t)=>'<button type="button" class="fi-en" data-fi="'+esc(k)+'"><span>'+esc(t||E.n)+' · '+esc(fecha(E.d))+(E.bor?' · borrada':'')+'</span><b>Ficha ›</b></button>';
const botonesDe=g=>((g[0][1].ns||1)>1?'<button type="button" class="fi-en" data-fib="'+esc(g[0][1].bid)+'"><span>Resumen de la prueba</span><b>Ver ›</b></button>':'')+g.map(([k,E])=>enlace(k,E)).join('');
/* para Objetivos: {n, html} de las fichas cuya prueba no está en «quita» (las que siguen en curso) */
function lista(quita){
 const G=grupo(hechas()).filter(g=>!(quita&&quita.has(g[0][1].bid)&&!g.every(x=>x[1].bor)));
 return{n:G.length,ids:G.map(g=>g[0][1].bid),html:G.map(g=>'<div class="ob-et"><b>'+esc(g[0][1].bn||g[0][1].n)+'</b>'+botonesDe(g)+'</div>').join(''),de:id=>{const g=G.find(g=>g[0][1].bid===id);return g?botonesDe(g):''}}}
function botones(bid){const g=grupo(hechas().filter(x=>x[1].bid===String(bid)&&!x[1].bor))[0];return g?'<div class="card fi-ob"><b>Etapas ya hechas</b>'+botonesDe(g)+'</div>':''}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fi],[data-fib]');if(!b)return;e.preventDefault();abrir(b.dataset.fi?{k:b.dataset.fi}:{bid:b.dataset.fib})});

/* un aviso por prueba: la etapa más reciente (de los últimos 7 días) sin ninguna nota */
function avisos(){
 const t=today(),dias=E=>Math.round((Date.parse(t)-Date.parse(E.d))/864e5),G={};
 hechas().filter(([k,E])=>dias(E)>=1&&dias(E)<=7&&!E.bor&&!(E.r&&E.r.none)&&!noDisputada(E.bid)&&!(E.rp&&E.rp.v)&&!(E.cm&&E.cm.v))
  .forEach(x=>{const g=x[1].bid||x[0];if(!G[g]||G[g][1].d<x[1].d)G[g]=x});
 return Object.values(G).map(([k,E])=>({k,txt:(dias(E)===1?'Ayer':'Hace '+dias(E)+' días')+': '+E.n+'. Falta tu nota.'}))}
let sigA='';
function refresca(){
 try{if(window.AFFOBJ)AFFOBJ.render()}catch(e){console.error('AFFFICHA',e)}
 try{const s=avisos().map(a=>a.txt).join('|');if(s!==sigA){sigA=s;if(typeof window.bell==='function'&&window.BELL&&window.BELL.open!==null)window.bell()}}catch(e){}}
try{if(typeof window.alerts==='function'){const o=window.alerts;window.alerts=function(){const A=o.apply(this,arguments);try{avisos().forEach(a=>A.push(a.txt))}catch(e){console.error('AFFFICHA',e)}return A}}}catch(e){}
function deco(){const p=$('alerts');if(!p)return;const A=avisos();
 [].forEach.call(p.querySelectorAll('p'),x=>{
  if(x.hasAttribute('data-fi'))return;const a=A.find(a=>x.textContent===a.txt);if(!a)return;
  x.setAttribute('data-fi',a.k);x.setAttribute('role','button');x.tabIndex=0;x.style.cursor='pointer';
  x.insertAdjacentHTML('beforeend','<span style="display:block;color:var(--acc);font-size:12px;margin-top:3px">Ver la ficha ›</span>')})}
{const al=$('alerts');if(al)new MutationObserver(deco).observe(al,{childList:true})}
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#alerts p[data-fi]')){e.preventDefault();e.target.click()}});

/* ====================================================================
   CAMBIOS EN PRUEBAS: mover o borrar la ficha con la prueba */
try{const o=window.updateEventRecord;if(typeof o==='function')window.updateEventRecord=function(old,data){
 const r=o.apply(this,arguments);
 try{const x=etapas().find(x=>x.n===data.name&&x.d===data.date),S=leer(),E=S.d[old];
  if(x&&x.k!==old&&viva(E)){const t=Date.now(),N=Object.assign({},E,{n:x.n,d:x.d,bn:x.b.name,bid:String(x.b.id),bi:x.i,ns:x.b.stages.length});
   delete N.del;['f','r','rp','cm'].forEach(p=>{if(N[p])N[p]=Object.assign({},N[p],{t})});
   /* antes de la salida la previsión se rehace sola; una actividad de otro día deja de valer */
   if(N.r&&N.r.fecha!==x.d&&x.d>today())delete N.r;
   S.d[x.k]=N;S.d[old]={n:E.n,d:E.d,del:{t}};guardar(S);setTimeout(()=>ciclo(),50)}
 }catch(e){console.error('AFFFICHA mover',e)}
 return r}}catch(e){console.error(e)}
try{const o=window.deleteEventRecord;if(typeof o==='function')window.deleteEventRecord=function(key){
 const r=o.apply(this,arguments);
 try{const S=leer(),E=S.d[key];
  if(viva(E)&&!etapas().some(x=>x.k===key)){
   if((E.r&&E.r.aid)||(E.rp&&E.rp.v)||(E.cm&&E.cm.v))E.bor={t:Date.now()};
   else S.d[key]={n:E.n,d:E.d,del:{t:Date.now()}};
   guardar(S);refresca()}
 }catch(e){console.error('AFFFICHA borrar',e)}
 return r}}catch(e){console.error(e)}

/* ====================================================================
   DISPARADORES */
let tm=0;const luego=()=>{clearTimeout(tm);tm=setTimeout(()=>ciclo().then(refresca),1500)};
['aff-datos','aff-horas'].forEach(n=>document.addEventListener(n,luego));
document.addEventListener('aff-view',e=>{if(e.detail&&e.detail.n===2)luego()});
(function espera(n){if(web()&&window.AFFLOAD&&!AFFLOAD.done&&n<40)return setTimeout(()=>espera(n+1),500);luego()})(0);

window.AFFFICHA={version:'v215',encaje,parecido,lista,botones,abrir,ciclo,state:leer};
}catch(e){console.error('AFFFICHA (aff-ficha.js)',e)}})();
