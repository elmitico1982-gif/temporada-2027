/* AFF · aff-sesruta.js (v260, M15 fase 2) — Nutrición › Avituallamiento: ruta de la sesión, series en sus subidas, avisos por km y FIT para el Edge.
   Reglas aprobadas el 29-12-2026: series al pie de la subida (botón para acabar arriba); varias por subida si caben (opción «Una por subida»);
   las tomas solo evitan las bajadas; beber cada 15 min; aviso de comida repetido 200 m después (se puede quitar); «LAP SERIE n» solo con «Press lap»;
   con sesión de bici manda la sesión y la ruta pone kilómetros, pendientes y fuentes. Pruebas y etapas, como antes.
   v262: en los avisos el dato principal es el km; el tiempo y la bebida se rotulan como aproximados (el cálculo no cambia).
   No cambia la sesión, lo enviado a Intervals, el TSS ni los niveles. La pauta es la de AFA.plan (aff-avit.js); la velocidad, la de Pacing.
   Clave «aff-sesruta-v1» = {v:1, d:{fecha:{id,none,off,top,t}}, o:{drink,rep,one,t}}. Marcha atrás: la de la v259. */
(function(){try{
if(window.AFFSR||!window.AFFPACE||!window.AFFRUTAS||!window.AFA||!window.AFFNAV)return;
const P=window.AFFPACE,KEY='aff-sesruta-v1',AK='aa-avit-v1',LIBRE='libre',STEP=40,EXT=30;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'});
const hm=m=>{const v=Math.round(m);return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};
const iso=d=>new Date(d-new Date(d).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=()=>iso(Date.now());
const dia=d=>d===today()?'Hoy':d===iso(Date.now()+864e5)?'Mañana':new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
const ZN=['Recuperación','Resistencia','Paso','Sweet Spot','Threshold','Alta intensidad','Anaeróbico'];
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const sigB=B=>B.map(b=>(+(+b.min).toFixed(2))+'|'+b.pct).join(';');

/* ---------- almacén ---------- */
const lee=()=>{const o=jget(KEY,null);return o&&o.v===1&&o.d?o:{v:1,d:{},o:{}}};
const guarda=o=>{const lim=iso(Date.now()-30*864e5);Object.keys(o.d).forEach(k=>{if(k<lim)delete o.d[k]});try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){console.error('AFFSR',e);toast('No se ha podido guardar: almacenamiento lleno o bloqueado.');return false}};
const opts=()=>Object.assign({drink:15,rep:true,one:false},lee().o||{});
const setO=v=>{const o=lee();o.o=Object.assign({},o.o,v,{t:Date.now()});guarda(o)};
const dayE=d=>lee().d[d]||{};
const setDay=(d,v)=>{const o=lee();o.d[d]=Object.assign({},o.d[d],v,{t:Date.now()});return guarda(o)};
const toast=m=>{try{if(window.affToast)affToast(m)}catch(e){}};

/* ---------- la sesión ---------- */
const esFuerza=x=>/fuerza|gimnasio|strength|gym/i.test((x&&x.n)||'');
/* ¿hay ese día una sesión de bici con pasos? (lectura directa, sin pasar por Inicio) */
function manda(d){
 try{if(window.AFFP&&AFFP.noHago&&(AFFP.noHago(d)||{}).bici)return false}catch(e){} /* v287: cancelada en el Planificador */
 try{if(typeof UP!=='undefined'&&UP.cal&&((window.AFFPREV?AFFPREV.cal():UP.cal).plan||[]).some(p=>p.d===d&&!esFuerza(p)&&+p.s>0&&p.bl&&p.bl.length))return true}catch(e){}
 try{return!!(window.AFFAVP&&AFFAVP.list&&AFFAVP.list().some(o=>o.date===d&&AFFAVP.conv(o.s)))}catch(e){return false}}
const esPrueba=d=>{try{const st=P.state();return P.stages().some(s=>s.e[1]===d&&st.rt[s.k])}catch(e){return false}};
function sesion(d){
 if(!window.AFFINI||esPrueba(d))return null;
 let s=null;try{s=AFFINI.sessions(d).find(x=>x.kind==='bici'&&!x.done&&!x.hoja&&x.blocks)}catch(e){console.error('AFFSR',e)}
 if(!s)return null;
 const B=s.blocks.map(b=>{const p=Math.round((b.p1+b.p2)/2);return{n:ZN[zOf(p)-1],s:b.s,min:b.s/60,pct:p,z:zOf(p)}});
 return{d,s,name:s.name||'Entrenamiento',B,min:B.reduce((a,b)=>a+b.min,0),ps:(s.p&&s.p.ps)||[]}}
function dias(){const o=[];for(let i=0;i<7;i++){const s=sesion(iso(Date.now()+i*864e5));if(s)o.push(s)}return o}

/* ---------- «Press lap»: en qué bloques va (líneas del texto de Intervals) ---------- */
function lineas(ps){
 const o=[];ps.forEach(l=>{const t=String(l).replace(/^\s*[-•]\s*/,'').trim(),rep=t.match(/(?:^|\s)(\d+)\s*x$/i),
   m=t.match(/(?:^|\s)((?:\d+h)?(?:\d+m)?(?:\d+s)?)(?=\s|$)/g),dur=m&&m.map(x=>x.trim()).find(x=>x);
  if(rep){o.push({rep:+rep[1]});return}
  if(!dur||!/%|freeride/i.test(t))return;
  const n=k=>{const q=dur.match(new RegExp('(\\d+)'+k));return q?+q[1]:0};
  o.push({s:n('h')*3600+n('m')*60+n('s'),lap:/press\s*lap/i.test(t)})});
 return o}
function alinea(L,B){
 const lap=new Array(B.length).fill(false),igual=(x,i)=>i<B.length&&Math.abs(B[i].s-x.s)<=1;let n=0;
 const go=(li,bi)=>{if(++n>4000)return false;
  if(li>=L.length)return bi===B.length;
  const x=L[li];
  if(x.rep===undefined){if(!igual(x,bi))return false;lap[bi]=x.lap;return go(li+1,bi+1)}
  for(let m=1;li+m<L.length&&L[li+m].rep===undefined;m++){let ok=true;
   for(let r=0;r<x.rep&&ok;r++)for(let q=0;q<m;q++){const i=bi+r*m+q;if(!igual(L[li+1+q],i)){ok=false;break}lap[i]=L[li+1+q].lap}
   if(ok&&go(li+1+m,bi+x.rep*m))return true}
  return false};
 return L.length&&go(0,0)?lap:null}
/* sin texto que leer: la misma regla con la que el Planificador pone «Press lap» (serie de 3 min o más en Z3 o superior) */
function porRegla(B){
 const lap=new Array(B.length).fill(false);
 for(let i=1;i<B.length;i++){if(B[i].z<3||B[i-1].z>=3)continue;
  let m=0;for(let k=i;k<B.length;k++){if(B[k].z>=3)m+=B[k].min;else if(!(B[k].min<=1&&B[k-1].min<=1.5&&B[k+1]&&B[k+1].z>=3&&B[k+1].min<=1.5))break}
  if(m>=3){lap[i-1]=true;while(i<B.length-1&&(B[i+1].z>=3||B[i].min<=1.5))i++}}
 return lap}
function series(S){
 const B=S.B,conTexto=S.ps.length>0,hayLap=!conTexto||S.ps.some(l=>/press\s*lap/i.test(l));
 let lap=null;if(hayLap)lap=(conTexto&&alinea(lineas(S.ps),B))||porRegla(B);
 const o=[];
 if(lap){for(let i=0;i<B.length-1;i++){if(!lap[i]||B[i+1].z<3)continue;
   let a=i+1,z=a;for(let k=a;k<B.length&&!(k>a&&lap[k]);k++){if(B[k].z>=3)z=k;else if(B[k].min>3)break}
   o.push({a,z,lap:true})}}
 else for(let i=1;i<B.length;i++){if(B[i].z<3||B[i-1].z>=3)continue;let z=i;while(B[z+1]&&B[z+1].z>=3)z++;
   let m=0;for(let k=i;k<=z;k++)m+=B[k].min;if(m>=3)o.push({a:i,z,lap:false});i=z}
 o.forEach(s=>{s.min=0;for(let k=s.a;k<=s.z;k++)s.min+=B[k].min});
 return{L:o,hayLap}}

/* ---------- la ruta del día ---------- */
function fuentesDe(key){try{const d=P.stageData(key);return d?d.srcs.map(f=>({km:f.km,tipo:f.tipo,n:f.n})):null}catch(e){return null}}
const GEO={};
function ruta(d){
 const e=dayE(d),st=P.state();if(e.none)return null;
 let r=e.id?AFFRUTAS.ruta(e.id):null,libre=false;
 if(!r&&(st.libre||{}).d===d&&st.rt.libre){libre=true;r=st.rt.libre.ruta?AFFRUTAS.ruta(st.rt.libre.ruta):null}
 if(!r&&!libre)return null;
 let rt;try{if(r){const k=r.id+'|'+r.t;rt=GEO[k]||(GEO[k]=P.parseGpx(AFFRUTAS.gpx(r)))}else rt=st.rt.libre}catch(x){console.error('AFFSR ruta',x);return null}
 /* fuentes: las marcadas en Pacing sobre esta ruta; si no está en Pacing, las del GPX */
 const key=libre?LIBRE:Object.keys(st.rt).find(k=>st.rt[k].ruta===r.id);
 const src=(key&&fuentesDe(key))||(rt.wp||[]).map(w=>({km:w.k,tipo:w.t,n:w.n}));
 const pr=P.profile(rt),C=P.climbs(pr).map(c=>({a:pr.x[c.i],b:pr.x[c.j]}));
 return{id:r?r.id:null,r,name:r?r.n:rt.name||'Ruta libre',rt,pr,C,len:rt.len,src}}

/* ---------- modelo: dónde estás en cada minuto ---------- */
function modelo(R){
 const p=P.par(),m=+p.kg+ +p.bike,{s,x,n}=R.pr;
 const grad=d=>{if(d>=R.len-1)return 0;const i=Math.max(0,Math.min(n-2,Math.floor(d/100))),L=x[i+1]-x[i];return L>0?Math.max(-.2,Math.min(.2,(s[i+1]-s[i])/L)):0};
 const alt=d=>s[Math.max(0,Math.min(n-1,Math.round(d/100)))];
 const vel=(d,pct)=>{const g=grad(d);return P.speed(g<-.02?0:pct/100*p.ftp,g,alt(d),m,p)};
 return{p,grad,alt,vel}}
function calcula(S,R){
 const M=modelo(R),B=S.B,{L,hayLap}=series(S),o=opts(),e=dayE(S.d),off=e.off||{},top=e.top||{};
 let d=0,t=0,tr=[[0,0]];
 const paso=(pct,dd)=>{t+=dd/M.vel(d,pct)/60;d+=dd;tr.push([t,d])};
 const rodar=(min,pct)=>{const end=t+min;while(t<end-1e-9){const v=M.vel(d,pct),dd=Math.min(STEP,v*(end-t)*60);paso(pct,Math.max(.5,dd))}};
 const hasta=(to,pct)=>{while(d<to-.5)paso(pct,Math.min(STEP,to-d))};
 const foto=()=>({d,t,n:tr.length}),vuelve=f=>{d=f.d;t=f.t;tr.length=f.n};
 /* minutos de la serie que caben antes del final de la subida */
 const enSubida=(from,s,fin)=>{const f=foto();d=from;let c=0;
  for(let k=s.a;k<=s.z&&d<fin;k++){let left=B[k].min;while(left>1e-9&&d<fin){const v=M.vel(d,B[k].pct),dd=Math.min(STEP,v*left*60,Math.max(.5,fin-d)),dt=dd/v/60;d+=dd;left-=dt;c+=dt}}
  vuelve(f);return c};
 const real=[],usadas=new Set(),info=[];
 for(let i=0;i<B.length;i++){
  const k=L.findIndex(s=>s.lap&&s.a===i+1),f=foto(),t0=t,d0=d;
  rodar(B[i].min,B[i].pct);
  if(k>=0){
   const s=L[k],d1=d,need=s.min-1;
   const libres=R.C.filter((c,j)=>!usadas.has(j)&&c.b>d1+200&&enSubida(Math.max(c.a,d1),s,c.b)>=need).length;
   const una=o.one&&libres>=L.length-k;
   const lista=R.C.map((c,j)=>({c,j,from:Math.max(c.a,d1)})).filter(q=>q.c.b>d1+200&&!(una&&usadas.has(q.j)));
   const lejos=q=>{if(q.from<=d1)return false;const g=foto();hasta(q.from,B[i].pct);const x=t-g.t;vuelve(g);return x>EXT};
   let q=lista.find(q=>!lejos(q)&&enSubida(q.from,s,q.c.b)>=need)||lista.find(q=>!lejos(q)&&enSubida(q.from,s,q.c.b)>=s.min*.5);
   let start=q?q.from:d1,arriba=false,puede=false;
   if(q&&enSubida(q.from,s,q.c.b)>=need){
    let lo=q.from,hi=q.c.b;for(let z=0;z<18;z++){const mid=(lo+hi)/2;if(enSubida(mid,s,q.c.b)>=s.min-.05)lo=mid;else hi=mid}
    puede=lo>q.from+100;if(puede&&top[k]){start=lo;arriba=true}}
   start=Math.max(d0,Math.min(R.len,start+(+off[k]||0)*100));
   vuelve(f);if(start>=d1){rodar(B[i].min,B[i].pct);hasta(start,B[i].pct)}else hasta(start,B[i].pct);
   info[k]={puede,arriba}}
  real.push({n:B[i].n,pct:B[i].pct,z:B[i].z,plan:B[i].min,t0,t1:t,k0:d0,k1:d});
  const j=L.findIndex(s=>s.a===i);if(j>=0){const c=R.C.findIndex(c=>real[i].k0>=c.a-150&&real[i].k0<c.b);if(c>=0)usadas.add(c)}}
 /* ruta más larga que la sesión: el resto se rueda como el último paso */
 if(d<R.len-50){const z2=B.filter(b=>b.z===2).sort((a,b)=>b.min-a.min)[0]||B[B.length-1],f=foto();hasta(R.len,z2.pct);
  real.push({n:z2.n,pct:z2.pct,z:z2.z,plan:0,t0:f.t,t1:t,k0:f.d,k1:d})}
 const T=t,tLen=(tr.find(q=>q[1]>=R.len-50)||tr[tr.length-1])[0];
 const dAt=m=>{let a=0,b=tr.length-1;while(a<b){const c=(a+b)>>1;if(tr[c][0]<m)a=c+1;else b=c}return tr[a][1]};
 const tAt=x=>{let a=0,b=tr.length-1;while(a<b){const c=(a+b)>>1;if(tr[c][1]<x)a=c+1;else b=c}return tr[a][0]};
 const baja=m=>{const x=dAt(m);return x<R.len-1&&(M.alt(Math.min(R.len,x+300))-M.alt(x))/300<-.02};
 /* series y lo que no cuadra */
 const W=[],SR=L.map((s,k)=>{
  const k0=real[s.a].k0,k1=real[s.z].k1,j=R.C.findIndex(c=>k0>=c.a-150&&k0<c.b),c=R.C[j];
  const cab=c?enSubida(k0,s,c.b):0,falta=s.min-cab;
  let txt;
  if(k0>=R.len-50){txt='fuera de la ruta';W.push('Serie '+(k+1)+': la ruta se acaba antes.')}
  else if(!c){txt='sin subida';W.push('Serie '+(k+1)+': no hay subida para ella.')}
  else{txt=falta>1?'acaba pasada la cima':'subida '+(j+1);if(falta>1)W.push('Serie '+(k+1)+': a la subida le faltan unos '+Math.round(falta)+' min.')}
  if(s.lap){const r=real[s.a-1],ex=(r.t1-r.t0)-r.plan;if(ex>=2)W.push('Antes de la serie '+(k+1)+' el paso suave pasa de '+Math.round(r.plan)+' a '+Math.round(r.t1-r.t0)+' min.');else if(ex<=-1)W.push('Antes de la serie '+(k+1)+' el paso suave se queda en '+Math.round(r.t1-r.t0)+' de '+Math.round(r.plan)+' min.')}
  return Object.assign({k,k0,k1,txt},s,info[k]||{})});
 L.forEach((s,k)=>{const nx=L[k+1];if(!nx)return;let m=0;for(let i=s.z+1;i<nx.a;i++)for(let x=real[i].k0;x<real[i].k1;x+=100)if(M.grad(x)>.07)m++;if(m>=2)W.push('La recuperación tras la serie '+(k+1)+' cae en rampa de más del 7 %.')});
 if(!hayLap&&L.length)W.push('La sesión no lleva «Press lap»: las series van por tiempo y no se pueden mover.');
 if(S.min-tLen>=10&&d>R.len+50)W.push('La ruta se acaba unos '+Math.round(S.min-tLen)+' min antes que la sesión.');
 else if(Math.abs(T-S.min)>=10)W.push('En la ruta son '+hm(T)+' y la sesión '+hm(S.min)+': '+Math.round(Math.abs(T-S.min))+' min '+(T>S.min?'más.':'menos.'));
 const Br=real.map(r=>({n:r.n,min:+(r.t1-r.t0).toFixed(2),pct:r.pct,km:'',sl:'',obs:''})).filter(b=>b.min>0);
 const srcs=R.src.filter(f=>f.km>0&&f.km*1000<R.len-200).map(f=>{const i=R.C.findIndex(c=>f.km*1000>c.a+500&&f.km*1000<c.b-500);return{km:f.km,tm:tAt(f.km*1000),tipo:f.tipo,n:f.n||'',rev:false,mid:i<0?0:i+1}}).filter(f=>f.tm>0&&f.tm<T);
 /* las tomas sólidas salen de las bajadas, sin cambiar cantidades */
 const mueve=ev=>{const duro=m=>{let c=0;for(const b of Br){c+=b.min;if(m<c)return b.pct>=89}return false};
  ev.forEach(x=>{if(!(x.sol||x.pill)||!baja(x.t))return;
   const gel=x.sol&&x.sol!=='gua';
   for(let q=1;q<=15;q++){const y=[x.t+q,x.t-q].find(y=>y>0&&y<T&&!baja(y)&&!(x.sol==='gua'&&duro(y))&&!(gel&&x.t>=60&&y<60));if(y!==undefined){x.t0=x.t;x.t=y;break}}})};
 return{S,R,Br,T,SR,W,hayLap,srcs,mueve,dAt,tAt,baja,sig:sigB(Br)}}

/* ---------- la pauta del día (mismo motor y mismos datos que la automática) ---------- */
const params=(d,n)=>{const p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:+P.par().ftp,mx:90,bx:false},jget(AK,{}).p||{},(c=>c==null?{}:{ch:c})(jget(AK,{}).chPrev)),NA=window.AVNAR||[[0,0,550],[0,0,550],[0,0,550]];
 if(window.AFFCD&&d)AFFCD.para(p,d);if(n!=null)p.calor=n;p.na=NA[Math.min(2,Math.max(0,+p.calor||0))][2];return p};
let MEMO={k:'',v:null};
const firma=d=>{const st=P.state();return JSON.stringify([d,dayE(d),opts().one,P.par(),(st.fu||{}),(st.del||{}),(st.libre||{}).d])};
function datos(d){
 const S=sesion(d),R=S&&ruta(d);if(!S||!R)return null;
 const k=firma(d)+JSON.stringify([S.B.map(b=>[b.s,b.pct]),S.ps,R.id,R.r&&R.r.t,R.len,R.src]);
 if(MEMO.k!==k)MEMO={k,v:calcula(S,R)};
 return MEMO.v}
function chDe(S){
 let n=null;try{n=AFFINI.needIntra(S.s,window.NUT&&NUT.intra?NUT.intra(S.d):null)}catch(e){}
 if(n&&!n.need)return{ch:0,src:'no'};
 if(n&&(n.src==='nut'||n.src==='hoja')&&n.g>0)return{ch:n.chh&&S.s.hoja?n.chh:Math.round(n.g/(S.min/60)*10)/10,src:'nut'};
 return{ch:+params().ch||70,src:'aj'}}
function pauta(c,n){
 const h=chDe(c.S),p=params(c.S.d,n);
 try{const r=AFA.plan(c.Br.map(b=>Object.assign({},b)),Object.assign({},p,{ch:h.ch,calor:+p.calor,rf:0,na:+p.na||0,srcs:c.srcs,sales:false,mueve:c.mueve}));return{r,h}}
 catch(e){console.error('AFFSR pauta',e);return null}}

/* ---------- avisos ---------- */
const limpio=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,'').toUpperCase().trim();
const corto=e=>{if(e.pill)return'SALES';if(e.sol==='gua')return'GUAYABA';if(e.sol==='g30')return'GEL30';if(e.sol==='g45')return'GEL45';return limpio(e.p).slice(0,13)||'COMER'};
function avisos(c,pa){
 const o=opts(),A=[],add=(t,txt,pri,ty,x)=>A.push({t,m:x===undefined?c.dAt(t):x,txt:txt.slice(0,15),pri,ty});
 const comida=pa?pa.r.ev.filter(e=>(e.sol||e.pill)&&e.t<c.T):[];
 const beb=[];if(o.drink>0)for(let x=o.drink;x<c.T-5;x+=o.drink){let y=x;for(let q=0;q<=7;q++){if(!c.baja(x+q)){y=x+q;break}if(!c.baja(x-q)){y=x-q;break}}beb.push(y)}
 const usado=new Set();
 comida.forEach(e=>{const n=corto(e),i=beb.findIndex((y,i)=>!usado.has(i)&&Math.abs(y-e.t)<6);let txt=n;
  if(i>=0&&(n+'+BEBER').length<=15){usado.add(i);txt=n+'+BEBER'}
  add(e.t,txt,2,4);if(o.rep){const x=c.dAt(e.t)+200;add(c.tAt(x),('AVISO 2:'+n).slice(0,15),1,4,x)}});
 beb.forEach((y,i)=>{if(!usado.has(i))add(y,'BEBER',0,3)});
 if(pa)pa.r.ev.filter(e=>e.ref&&e.km!=null).forEach(e=>add(e.t,'FUENTE'+(/bolsa/i.test(e.p)?'+BOLSA':''),3,3,e.km*1000));
 c.SR.filter(s=>s.lap).forEach(s=>add(c.tAt(s.k0),'LAP SERIE '+(s.k+1),4,0,s.k0));
 /* en orden de importancia; no hay dos en el mismo sitio (100 m de margen) */
 const out=[];A.sort((a,b)=>b.pri-a.pri||a.m-b.m).forEach(a=>{let m=Math.max(50,a.m);const paso=a.pri===1?150:-150;
  for(let q=0;q<20&&out.some(b=>Math.abs(b.m-m)<100);q++)m=Math.max(50,m+paso);
  if(m<c.R.len-20&&!out.some(b=>Math.abs(b.m-m)<20))out.push(Object.assign(a,{m,t:c.tAt(m)}))});
 return out.sort((a,b)=>a.m-b.m)}
function fit(c,av){const r=c.R.r;return AFFRUTAS.fit(r,av,c.tAt,c.R.len)}

/* ---------- la pauta automática de hoy usa la ruta (aff-autopauta.js) ---------- */
const hoyD=()=>{try{return datos(today())}catch(e){console.error('AFFSR',e);return null}};
if(window.AFFHOJA&&AFFHOJA.para){const o=AFFHOJA.para;AFFHOJA.para=B=>{const c=hoyD();if(c&&B&&sigB(B)===c.sig)return{srcs:c.srcs,sales:false,rf:0,mueve:c.mueve};return o(B)}}
function ajusta(t){
 const c=hoyD();if(!c||sigB(c.S.B)!==t.k)return t;
 const chh=t.chh;return Object.assign({},t,{k0:t.k,B:c.Br,k:c.sig,chh,g:Math.round(chh*c.T/60),ruta:c.R.name})}
const sig=()=>{const c=hoyD();return c?c.sig+JSON.stringify(c.srcs):''};

/* ====================================================================
   PANTALLA */
const root=$('avRuta');if(!root)return;
const arriba=document.createElement('div'),abajo=document.createElement('div');arriba.id='srTop';abajo.id='srBot';
root.insertBefore(arriba,root.firstChild);root.insertBefore(abajo,root.querySelector('.avr-fold'));
let DIA='',ABRE=false,TODOS=false;
const btn=(a,t,cl,x)=>'<button type="button" class="avr-b '+(cl||'')+'" data-sr="'+a+'"'+(x||'')+'>'+t+'</button>';
const card=h=>'<div class="avr-card">'+h+'</div>';
const cab=(t,s,e)=>'<div class="avr-h"><div><b>'+t+'</b><small>'+s+'</small></div>'+(e||'')+'</div>';
const CD=()=>window.AFFCD,rd=(a,i,t,c)=>CD().red('data-sr="'+a+'"',i,t,c);
const elegir=()=>CD().bot([rd('elegir','ruta','Mis rutas',1),rd('crear','mas','Crear ruta',4),'<label class="cd-rd ib-red ib-a" tabindex="0"><i class="ib-i"><svg class="ib-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/></svg></i><em>Cargar GPX</em><input type="file" accept=".gpx,application/gpx+xml,application/octet-stream,text/xml" data-sr-file hidden></label>']);
function perfil(c,av){
 const{s,x,n}=c.R.pr,len=c.R.len,W=326,H=140,lo=Math.min(...s),hi=Math.max(Math.max(...s),lo+150),X=m=>2+Math.min(1,m/len)*(W-4),Y=v=>H-20-(H-48)*(v-lo)/(hi-lo),at=m=>s[Math.max(0,Math.min(n-1,Math.round(m/100)))];
 let d='';for(let i=0;i<n;i++)d+=(i?'L':'M')+X(x[i]).toFixed(1)+' '+Y(s[i]).toFixed(1);
 let g='';let ult=-20;c.SR.forEach((q,i)=>{if(q.k0>=len)return;const a=X(q.k0),b=X(q.k1),m=(a+b)/2;g+='<rect x="'+a.toFixed(1)+'" y="20" width="'+Math.max(2,b-a).toFixed(1)+'" height="'+(H-40)+'" fill="#FBE3D9"/>';if(m-ult>=16){g+='<text x="'+m.toFixed(1)+'" y="14" text-anchor="middle" font-size="12" font-weight="600">S'+(i+1)+'</text>';ult=m}});
 g+='<path d="'+d+'" fill="none" stroke="#14141A" stroke-width="2"/>';
 av.filter(a=>(a.pri===2)||a.pri===3).forEach(a=>g+='<circle cx="'+X(a.m).toFixed(1)+'" cy="'+Y(at(a.m)).toFixed(1)+'" r="5" fill="'+(a.pri===3?'#3B7DD8':'#1F7A5C')+'" stroke="#fff" stroke-width="2"/>');
 return'<svg class="sr-prf" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Perfil de la ruta con las series, la comida y las fuentes">'+g+'<text x="2" y="'+(H-4)+'" font-size="11" fill="#62626E">0 km</text><text x="'+(W-2)+'" y="'+(H-4)+'" font-size="11" fill="#62626E" text-anchor="end">'+nf(len/1000,1)+' km</text></svg>'}
let ACT=null,lastA='',lastB='';
const visible=()=>{const s=$('p1');return s&&!s.classList.contains('hidden')};
function pinta(){
 const L=dias();let a='',b='';ACT=null;
 if(L.length){
  if(!L.some(s=>s.d===DIA))DIA=L[0].d;
  const S=L.find(s=>s.d===DIA),sel=L.length>1||S.d!==today()?'<label class="avr-f"><span>Sesión</span><select data-sr-dia>'+L.map(s=>'<option value="'+s.d+'"'+(s.d===DIA?' selected':'')+'>'+esc(dia(s.d)+' · '+s.name)+'</option>').join('')+'</select></label>':'';
  const sub=esc(S.name)+' · '+hm(S.min);
  let c=null,err='';try{c=datos(DIA)}catch(e){console.error('AFFSR',e);err=e.message}
  if(!c){
   a=card(cab('Ruta de la sesión',sub+' · sin ruta')+sel+(err?'<p class="avr-note">No se ha podido calcular la ruta: '+esc(err)+'</p>'+CD().bot([rd('quitar','bin','Quitar ruta',5)]):'')
     +(ABRE?elegir():'<p class="avr-note">Con una ruta, cada serie va a su subida y las tomas salen por kilómetro.</p>'+CD().bot([rd('abre','mas','Añadir ruta',4)])))}
  else{
   const pa=pauta(c),av=avisos(c,pa),o=opts(),R=c.R;ACT={c,pa,av};
   a=card(cab(esc(R.name),sub+' · '+nf(R.len/1000,1)+' km · '+hm(c.T)+' estimado')+sel+(window.AFFCD&&R.id?AFFCD.linea(R.id,DIA):'')+(ABRE?elegir()+CD().bot([rd('cierra','no','Cancelar',1)]):CD().bot([rd('abre','cambia','Cambiar',1),rd('quitar','bin','Quitar',5),R.id&&rd('fuentes','agua',R.src.length?'Fuentes: '+R.src.length:'Sin fuentes',1)]))+perfil(c,av)
     +'<small>Rojo: series · verde: comida · azul: fuente</small>');
   if(c.SR.length){
    const varias=c.R.C.length>1&&c.SR.length>1&&c.hayLap;
    a+=card(cab('Series en la ruta',c.hayLap?'Mueve cada una de 100 en 100 m':'Sin «Press lap»: van por tiempo')+c.SR.map((s,i)=>'<div class="sr-s"><div><b>Serie '+(i+1)+' · '+nf(s.min)+' min</b><small>km '+nf(Math.min(R.len,s.k0)/1000,1)+' – '+nf(Math.min(R.len,s.k1)/1000,1)+' · '+s.txt+'</small></div>'
       +(s.lap?'<button type="button" class="sr-m" data-sr="menos" data-k="'+i+'" aria-label="Serie '+(i+1)+' 100 m antes">−</button><button type="button" class="sr-m" data-sr="mas" data-k="'+i+'" aria-label="Serie '+(i+1)+' 100 m después">+</button>':'')+'</div>'
       +(s.puede?btn('top',s.arriba?'Serie '+(i+1)+': empezar al pie':'Serie '+(i+1)+': acabar arriba','sr-t',' data-k="'+i+'"'):'')).join('')
      +(varias?'<label class="sr-c"><input type="checkbox" data-sr-o="one"'+(o.one?' checked':'')+'>Una por subida, si hay para todas</label>':''))}
   a+=c.W.length?'<div class="avr-am"><b>Lo que no cuadra</b>'+c.W.map(w=>'<span>'+esc(w)+'</span>').join('')+'</div>':'<div class="avr-ok"><b>✓ Todo encaja</b></div>';
   if(!pa)b=card('<p class="avr-note">No se ha podido calcular la pauta.</p>');
   else{
    const r=pa.r,cargada=DIA===today()&&window.AFA&&AFA.res()&&AFA.res().T&&Math.abs(AFA.res().T-r.T)<.5;
    r.val.filter(v=>!v.ok&&/^Agua/.test(v.t)).slice(0,2).forEach(v=>b+='<div class="avr-am"><span>'+esc(v.t)+'</span></div>');
    if(pa.h.src==='no')b+='<div class="avr-am"><span>Nutrición no prevé carbohidratos en esta sesión: solo avisos de beber.'+(c.T-c.S.min>=30?' La ruta dura bastante más que la sesión: revisa si necesitas comer.':'')+'</span></div>';
    else if(pa.h.src==='aj')b+='<div class="avr-am"><span>Sin cifra de Nutrición: uso los '+nf(pa.h.ch)+' g/h de «Según el entrenamiento».</span></div>';
    if(!cargada){const u=r.used,pr=[u.gua?u.gua+' guayaba':'',u.g30?u.g30+' Gel30':'',u.g45?u.g45+' Gel45':''].concat((r.XK||[]).filter(k=>u[k]).map(k=>u[k]+' × '+(window.AVCAT[k]||{}).n)).filter(Boolean);
     b+=card(cab('Bidones de salida','Para '+nf(r.CH)+' g de CH · '+nf(r.CH/(r.T/60))+' g/h')+r.bots.map((x,i)=>'<div class="sr-s"><div><b>Bidón '+(i+1)+' · '+x.cap+' ml</b><small>'+nf(x.m,1)+' g maltodextrina · '+nf(x.f,1)+' g fructosa · '+nf(x.e,1)+' g Evolytes</small></div></div>').join('')
      +(r.bag&&r.nbag?'<small>Bolsas: '+r.nbag+' de '+nf(r.bag.w,1)+' g</small>':'')+'<small>'+(pr.length?'Llevar: '+esc(pr.join(', '))+' · ':'')+nf(r.LQ/1000,1)+' L · '+nf(r.NA)+' mg de sodio</small>')}}
   const ver=TODOS||av.length<=8?av:av.slice(0,6);
   b+=card(cab('Avisos en el Edge','Saltan por kilómetro · tiempos aproximados, sin viento ni paradas','<em>'+av.length+'</em>')
     +ver.map(q=>'<div class="sr-a"><span><u>km</u> '+nf(q.m/1000,1)+'</span><i class="'+(q.pri===4?'l':q.pri===3?'f':'')+'">'+esc(q.txt)+'</i><small>aprox. '+hm(q.t)+'</small></div>').join('')
     +(av.length>8?btn('todos',TODOS?'Ver menos':'Ver los '+av.length):'')
     +'<label class="avr-f"><span>Aviso de beber</span><select data-sr-o="drink">'+[[15,'Cada 15 min aprox.'],[20,'Cada 20 min aprox.'],[30,'Cada 30 min aprox.'],[0,'Sin aviso']].map(q=>'<option value="'+q[0]+'"'+(+o.drink===q[0]?' selected':'')+'>'+q[1]+'</option>').join('')+'</select></label>'
     +'<label class="sr-c"><input type="checkbox" data-sr-o="rep"'+(o.rep?' checked':'')+'>Repetir la comida 200 m después</label>'
     +(R.r?CD().bot([rd('fit','gar','FIT para el Edge',3)])+'<p class="avr-note">Ábrelo con Garmin Connect y envíalo al Edge.</p>':'<p class="avr-note">Este recorrido solo está en Pacing, sin trazado. Para el FIT, cárgalo con «Cambiar › Cargar GPX».</p>'))}}
 if(a!==lastA){arriba.innerHTML=a;lastA=a}
 if(b!==lastB){abajo.innerHTML=b;lastB=b}}
let pend=false;
function luego(){if(pend)return;pend=true;setTimeout(()=>{pend=false;try{if(visible())pinta()}catch(e){console.error('AFFSR pantalla',e)}},30)}
/* tras cambiar algo: la pauta de hoy se rehace y con ella Inicio y Avituallamiento */
function cambia(){MEMO={k:'',v:null};try{if(window.AFFAUTO&&AFFAUTO.reset)AFFAUTO.reset();if(window.AVRUTA)AVRUTA.draw()}catch(e){console.error('AFFSR',e)}luego()}
function pon(d,id){if(!setDay(d,{id,none:0,off:{},top:{}}))return false;DIA=d;ABRE=false;TODOS=false;cambia();return true}
function ir(){AFFNAV.go(1);try{window.scrollTo(0,0)}catch(e){}luego()}
[arriba,abajo].forEach(box=>{
 box.addEventListener('click',e=>{const b=e.target.closest('[data-sr]');if(!b)return;const a=b.dataset.sr,k=+b.dataset.k,ev=dayE(DIA);
  try{
  if(a==='abre'){ABRE=true;luego()}
  else if(a==='cierra'){ABRE=false;luego()}
  else if(a==='quitar'){setDay(DIA,{id:null,none:1,off:{},top:{}});ABRE=false;cambia()}
  else if(a==='elegir'){ABRE=false;AFFRUTAS.elegir({tipo:'sesion',d:DIA})}
  else if(a==='crear'){ABRE=false;AFFRUTAS.crear({limpia:true,ret:{tipo:'sesion',d:DIA}})}
  else if(a==='fuentes'){if(ACT&&ACT.c.R.id)AFFRUTAS.ficha(ACT.c.R.id)}
  else if(a==='menos'||a==='mas'){const off=Object.assign({},ev.off);off[k]=(+off[k]||0)+(a==='mas'?1:-1);setDay(DIA,{off});cambia()}
  else if(a==='top'){const top=Object.assign({},ev.top),off=Object.assign({},ev.off);top[k]=top[k]?0:1;delete off[k];setDay(DIA,{top,off});cambia()}
  else if(a==='todos'){TODOS=!TODOS;luego()}
  else if(a==='fit'){const c=ACT&&ACT.c;if(!c||!c.R.r)return;const u=URL.createObjectURL(new Blob([fit(c,ACT.av)],{type:'application/octet-stream'})),l=document.createElement('a');
   l.href=u;l.download=((c.R.name+' avisos').replace(/[^\p{L}\p{N} _.-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,50)||'ruta')+'.fit';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},5000);if(window.AFFCD)AFFCD.fit(DIA);toast('Descargado. Ábrelo con Garmin Connect y envíalo al Edge.')}
  }catch(x){console.error('AFFSR',x);toast('Algo ha fallado: '+x.message)}});
 box.addEventListener('change',e=>{const i=e.target;
  if(i.matches('[data-sr-dia]')){DIA=i.value;ABRE=false;TODOS=false;luego()}
  else if(i.matches('[data-sr-o]')){const n=i.dataset.srO;setO({[n]:n==='drink'?+i.value:i.checked});if(n==='one'){const o=lee();if(o.d[DIA]){o.d[DIA].off={};guarda(o)}}cambia()}
  else if(i.matches('[data-sr-file]')&&i.files[0]){const f=i.files[0],d=DIA;i.value='';AFFRUTAS.importa(f).then(id=>pon(d,id)).catch(x=>toast('No se ha cargado: '+x.message))}});
 box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('label.avr-b,label.cd-rd')){e.preventDefault();e.target.querySelector('input').click()}})});
const top_=$('avTop');if(top_)new MutationObserver(luego).observe(top_,{childList:true});
document.addEventListener('aff-view',luego);
['aff-datos','aff-horas'].forEach(n=>document.addEventListener(n,()=>{MEMO={k:'',v:null};luego()}));
window.AFFSR={version:'v262',key:KEY,manda,sesion,ruta,datos,pauta,avisos,fit,series,lineas,alinea,pon,ir,ajusta,sig,draw:luego};
if(window.AFFAUTO&&hoyD())cambia();else luego();
}catch(e){console.error('AFFSR (aff-sesruta.js)',e)}})();
