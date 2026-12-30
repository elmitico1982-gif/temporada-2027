/* AFF · aff-pacing.js (v221: «Enviar a Avituallamiento» lleva las fuentes y genera la pauta; fecha en la ruta libre · v211: botón «Hoja de ruta»; v210, A4 entrega 1) — Temporada › Objetivos › Pacing
   Perfil con puertos y fuentes, cifras de la etapa, lista de fuentes, la prueba entera y ajustes.
   El modelo (perfil, puertos, vatios, tiempos, IF, TSS y tramos para Avituallamiento) es el de la v165, sin cambios.
   TODO SON ESTIMACIONES DE MODELO (sin viento; rodadura y aerodinámica supuestas), no mediciones.
   No toca aff-core.js, aff-nav.js, aff-avit.js, aff-sync.js ni el Planificador.
   Datos en UP.pacing («upl»: copia y sincronización):
     rt[etapa] = GPX (altitud cada 100 m, puntos de interés ya situados en su km; sin coordenadas)
     fu[etapa] = fuentes puestas a mano {id,k (km),n,t,s (firma del recorrido revisado)}; sobreviven a cambiar o quitar el GPX
     libre = {d (fecha opcional de la ruta libre)}
     del[etapa] = puntos del GPX borrados o editados {s,k,t}
   v267: una subida que no llega a puerto contada desde su inicio se vuelve a medir desde el punto más bajo que sí cumple.
   Marcha atrás: volver a los cuatro archivos de la v209. */
(function(){try{
if(window.AFFPACE)return;
const STEP=100,G=9.81,EFF=.975,LIBRE='libre';
/* detección de puertos: valores de partida (hipótesis) */
const CL={drop:40,flat:2500,trim:.02,len:1000,avg:.03,gain:100};
const DEF={kg:'',bike:9,ftp:'',climb:80,rest:65,cda:.32,crr:.005,vmax:45};
const LIM={kg:[40,120],bike:[5,25],ftp:[100,500],climb:[50,105],rest:[40,90],cda:[.2,.6],crr:[.002,.015],vmax:[25,90]};
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const hm=s=>{const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dl=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});

/* ---------- estado (UP puede ser sustituido por una carga: se lee cada vez) ---------- */
let MSG='',MSGAT='top',ARM=false;
function db(){
 let q=UP.pacing;
 if(!q||q.v!==1)q=UP.pacing={v:1,par:{},rt:{},sel:''};
 q.par=q.par||{};q.rt=q.rt||{};q.fu=q.fu||{};q.del=q.del||{};return q}
function save(){
 try{const t=JSON.stringify(UP);localStorage.setItem('upl',t);if(typeof saveUP==='function')saveUP();return true}
 catch(e){MSG='⚠ No se ha podido guardar (almacenamiento lleno o bloqueado).';return false}}

/* ---------- datos de la web ---------- */
function ftpWeb(){try{const R=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),l=R[R.length-1];if(l)return{v:+l.ftp,d:l.d,kg:+l.kg}}catch(e){}return{v:297,d:null,kg:69.5}}
function kgWeb(){
 try{const t=today(),from=new Date(Date.parse(t)-7*864e5).toISOString().slice(0,10),w=(UP.bie||[]).filter(x=>x.w!=null&&x.d>from&&x.d<=t).map(x=>+x.w);
  if(w.length)return{v:Math.round(w.reduce((a,b)=>a+b,0)/w.length*10)/10,src:'media de '+w.length+' peso(s) de los últimos 7 días'}}catch(e){}
 return{v:ftpWeb().kg||69.5,src:'peso del último registro de FTP'}}
function par(){
 const p=Object.assign({},DEF,db().par);
 if(p.kg===''||p.kg==null)p.kg=kgWeb().v;
 if(p.ftp===''||p.ftp==null)p.ftp=ftpWeb().v;
 return p}
function blocks(){
 try{const t=today();return eventCompetitionBlocks().filter(b=>b.end>=t)}catch(e){return[]}}
function stages(){
 const o=[];blocks().forEach(b=>b.stages.forEach((e,i)=>o.push({k:competitionEventKey(e),e,b,i,multi:b.stages.length>1})));return o}
const durOf=k=>{try{return Number(((UP.eventDetails||{})[k]||{}).durationHours)||0}catch(e){return 0}};

/* ---------- GPX → perfil cada 100 m ---------- */
function dist(a,b){const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2),y=Math.sin((b[1]-a[1])*r/2);
 return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*r)*Math.cos(b[0]*r)*y*y))}
/* ---------- puntos de interés del GPX (wpt) ---------- */
const NEAR=150,SPLIT=1000;
function wptType(t){
 const s=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[_-]/g,' ');
 if(/\bno[n ] ?potable\b/.test(s))return null;
 if(/\b(water|drinking|agua|fuente|fontaine|eau|potable|fontana)\b/.test(s))return'fuente';
 if(/\b(bar|cafe|cafeteria|restaurant|restaurante|food|comida|refuge|refugio)\b/.test(s))return'bar';
 if(/\b(village|town|city|ville|pueblo|poblacion)\b/.test(s))return'pueblo';
 return null}
/* cada paso a menos de 150 m cuenta; dos pasos separados por más de 1 km de ruta son dos fuentes */
function readWpts(x,P,X){
 const wp=[];let ign=0,far=0;
 [...x.getElementsByTagName('wpt')].slice(0,500).forEach(w=>{
  const la=parseFloat(w.getAttribute('lat')),lo=parseFloat(w.getAttribute('lon'));if(!isFinite(la)||!isFinite(lo))return;
  const tx=n=>{const e=w.getElementsByTagName(n)[0];return e?e.textContent.trim():''};
  const t=wptType(tx('sym')+' '+tx('type'))||wptType(tx('name'))||wptType(tx('cmt')+' '+tx('desc'));
  if(!t){ign++;return}
  const ky=111320,kx=ky*Math.cos(la*Math.PI/180),hits=[];
  for(let i=1;i<P.length;i++){
   const ax=(P[i-1][1]-lo)*kx,ay=(P[i-1][0]-la)*ky,dx=(P[i][1]-lo)*kx-ax,dy=(P[i][0]-la)*ky-ay,l=dx*dx+dy*dy,
    f=l?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)):0,d=Math.hypot(ax+f*dx,ay+f*dy);
   if(d>NEAR)continue;
   const at=X[i-1]+f*(X[i]-X[i-1]),h=hits[hits.length-1];
   if(h&&at-h.end<SPLIT){h.end=at;if(d<h.d){h.d=d;h.at=at}}else hits.push({d,at,end:at})}
  if(!hits.length){far++;return}
  hits.forEach(h=>wp.push({k:Math.round(h.at/100)/10,n:tx('name').slice(0,30),t}))});
 wp.sort((a,b)=>a.k-b.k);
 return{wp:wp.slice(0,200),ign,far}}

function parseGpx(txt){
 const x=new DOMParser().parseFromString(txt,'application/xml');
 if(x.getElementsByTagName('parsererror').length)throw Error('el archivo no es un GPX válido.');
 let pts=[...x.getElementsByTagName('trkpt')];if(!pts.length)pts=[...x.getElementsByTagName('rtept')];
 if(pts.length<2)throw Error('no contiene recorrido (trkpt o rtept).');
 const P=[];let noEle=0;
 pts.forEach(p=>{const la=parseFloat(p.getAttribute('lat')),lo=parseFloat(p.getAttribute('lon')),e=p.getElementsByTagName('ele')[0],h=e?parseFloat(e.textContent):NaN;
  if(!isFinite(la)||!isFinite(lo))return;if(!isFinite(h)){noEle++;return}P.push([la,lo,h])});
 if(P.length<2||noEle>pts.length*.1)throw Error('no trae altitud: sin ella no se pueden calcular los puertos.');
 const X=[0];for(let i=1;i<P.length;i++)X.push(X[i-1]+dist(P[i-1],P[i]));
 const len=X[X.length-1];
 if(len<2000)throw Error('el recorrido mide menos de 2 km.');
 if(len>500000)throw Error('el recorrido mide más de 500 km.');
 const h=[];let j=0;
 for(let d=0;;d+=STEP){
  const q=Math.min(d,len);while(j<X.length-2&&X[j+1]<q)j++;
  const span=X[j+1]-X[j],f=span>0?(q-X[j])/span:0;
  h.push(Math.round((P[j][2]+(P[j+1][2]-P[j][2])*f)*10));
  if(d>=len)break}
 const nm=[...x.getElementsByTagName('name')].find(n=>!['wpt','trkpt','rtept'].includes(n.parentNode.localName));
 const W=readWpts(x,P,X);
 return{name:nm?nm.textContent.trim().slice(0,80):'',len:Math.round(len),h,wp:W.wp,ign:W.ign,far:W.far}}

/* ---------- perfil, desnivel y puertos ---------- */
function profile(rt){
 const raw=rt.h.map(v=>v/10),n=raw.length;
 const s=raw.map((v,i)=>i===0||i===n-1?v:(raw[i-1]+v+raw[i+1])/3);
 const x=raw.map((_,i)=>Math.min(i*STEP,rt.len));
 let up=0,ref=s[0];for(let i=1;i<n;i++){if(s[i]-ref>=3){up+=s[i]-ref;ref=s[i]}else if(ref-s[i]>=3)ref=s[i]}
 return{s,x,n,up}}
function climbs(pr){
 const{s,x,n}=pr,out=[];
 const gr=(a,b)=>x[b]>x[a]?(s[b]-s[a])/(x[b]-x[a]):0;
 let a=0,p=0;
 const close=()=>{
  let i=a,j=p;
  while(j-i>5&&gr(i,i+5)<CL.trim)i++;
  while(j-i>5&&gr(j-5,j)<CL.trim)j--;
  /* v267: un sube y baja previo puede arrastrar el inicio kilómetros atrás y hundir la media: antes de descartar, se busca el pie */
  const ok=q=>{const L=x[j]-x[q],g=s[j]-s[q];return L>=CL.len&&g>=CL.gain&&g/L>=CL.avg};
  if(!ok(i)){let b=-1;for(let q=i+1;q+5<j;q++)if(ok(q)&&gr(q,q+5)>=CL.trim&&(b<0||s[q]<s[b]))b=q;if(b>=0)i=b}
  const L=x[j]-x[i],g=s[j]-s[i];
  if(L>=CL.len&&g>=CL.gain&&g/L>=CL.avg)out.push({i,j,len:L,gain:g,avg:g/L,km0:x[i]/1000,top:s[j]})};
 for(let k=1;k<n;k++){
  if(s[k]>s[p])p=k;
  if(p===a&&s[k]<=s[a]){a=p=k;continue}
  const lost=s[p]-s[k]>CL.drop||x[k]-x[p]>CL.flat;
  if(lost){close();
   let m=p;for(let q=p;q<=k;q++)if(s[q]<=s[m])m=q;
   a=p=m;for(let q=m;q<=k;q++)if(s[q]>s[p])p=q}}
 close();
 return out}

/* ---------- modelo físico ---------- */
function speed(P,g,alt,m,p){
 const th=Math.atan(g),F=m*G*(Math.sin(th)+p.crr*Math.cos(th)),k=.5*1.225*Math.exp(-alt/8434)*p.cda,vm=p.vmax/3.6;
 if(P<=0)return Math.max(3,Math.min(vm,F<0?Math.sqrt(-F/k):3));
 let lo=.3,hi=30;const w=P*EFF;
 for(let i=0;i<40;i++){const v=(lo+hi)/2;if(F*v+k*v*v*v>w)hi=v;else lo=v}
 return Math.max(1.1,Math.min(vm,lo))}
function simulate(rt,p){
 const pr=profile(rt),C=climbs(pr),{s,x,n}=pr,m=+p.kg+ +p.bike,ov=rt.cl||{};
 C.forEach((c,i)=>{c.key=String(Math.round(c.km0));const o=ov[c.key]||{};c.pct=+o.pct||+p.climb;c.name=o.name||'Puerto '+(i+1);c.W=Math.round(c.pct/100*p.ftp);c.t=0;c.J=0});
 const inC=new Array(n).fill(null);C.forEach(c=>{for(let i=c.i;i<c.j;i++)inC[i]=c});
 const seg=[];let T=0,J=0;
 for(let i=0;i<n-1;i++){
  const L=x[i+1]-x[i];if(!(L>0))continue;
  const g=Math.max(-.2,Math.min(.2,(s[i+1]-s[i])/L)),c=inC[i],pct=g<-.02?0:c?c.pct:+p.rest,W=pct/100*p.ftp,v=speed(W,g,(s[i]+s[i+1])/2,m,p),t=L/v;
  seg.push({i,L,t,W,pct,g,c});T+=t;J+=W*t;if(c){c.t+=t;c.J+=W*t}}
 /* potencia normalizada del modelo: media móvil de 30 s elevada a la cuarta */
 const sec=[];let acc=0;seg.forEach(q=>{acc+=q.t;while(sec.length<acc-.5)sec.push(q.W)});
 let sum=0,s4=0,c4=0;for(let i=0;i<sec.length;i++){sum+=sec[i];if(i>=30)sum-=sec[i-30];if(i>=29){const a=sum/30;s4+=a*a*a*a;c4++}}
 const np=c4?Math.pow(s4/c4,.25):J/T,IF=np/p.ftp;
 C.forEach(c=>{c.vam=c.t?c.gain/c.t*3600:0;c.kmh=c.t?c.len/c.t*3.6:0;c.wkg=c.W/p.kg});
 return{pr,C,seg,T,kJ:J/1000,np,IF,tss:T/3600*IF*IF*100,len:rt.len,up:pr.up}}

/* ---------- tramos para Avituallamiento ---------- */
function blocksFor(R){
 const raw=[];
 R.seg.forEach(q=>{
  const k=q.c?'c'+q.c.i:q.g<-.02?'d':'e',l=raw[raw.length-1];
  if(l&&l.k===k){l.t+=q.t;l.J+=q.W*q.t;l.L+=q.L;l.i1=q.i+1}else raw.push({k,c:q.c,t:q.t,J:q.W*q.t,L:q.L,i0:q.i,i1:q.i+1})});
 /* los tramos cortos (< 5 min) que no son puerto se unen al vecino */
 const join=(a,b)=>{a.t+=b.t;a.J+=b.J;a.L+=b.L;a.i0=Math.min(a.i0,b.i0);a.i1=Math.max(a.i1,b.i1)};
 for(;;){
  let at=-1,best=300;raw.forEach((b,i)=>{if(!b.c&&b.t<best&&((raw[i-1]&&!raw[i-1].c)||(raw[i+1]&&!raw[i+1].c))){best=b.t;at=i}});
  if(at<0)break;
  const b=raw[at],L=raw[at-1],N=raw[at+1],to=L&&!L.c&&(!N||N.c||L.t>=N.t)?L:N;
  if(b.t>to.t)to.k=b.k;join(to,b);raw.splice(at,1)}
 for(let i=raw.length-1;i>0;i--){const a=raw[i-1],b=raw[i];if(!a.c&&!b.c&&(a.k===b.k||a.t<120||b.t<120)){if(b.t>a.t)a.k=b.k;join(a,b);raw.splice(i,1)}}
 if(raw.length>1&&!raw[0].c&&raw[0].t<120){join(raw[1],raw[0]);raw.shift()}
 return raw.map(b=>{const h=R.pr.s,sl=b.L?(h[b.i1]-h[b.i0])/b.L*100:0;
  return{n:b.c?b.c.name:b.k==='d'?'Bajada':'Enlace',min:Math.round(b.t/6)/10,pct:Math.round(b.J/b.t/R.ftp*100),km:Math.round(b.L/100)/10,sl:Math.round(sl*10)/10}}).filter(b=>b.min>0)}
/* v235: ¿la pauta cargada en Avituallamiento es la de este recorrido? (enviada desde aquí o cargada sola el día de la etapa) */
function pautaDe(key){try{if(!window.AFA||!window.AVRUTA||!AVRUTA.quitar)return false;if(AFA.ruta()===key)return true;
 const r=AFA.res();return!!(r&&!AFA.ruta()&&window.AFFHOJA&&AFFHOJA.ruta&&AFFHOJA.ruta(key,r.tl))}catch(e){return false}}
function sendAvit(R,p,key){
 try{
  R.ftp=+p.ftp;const B=blocksFor(R),Hj=key&&window.AFFHOJA&&AFFHOJA.ruta?AFFHOJA:null,hoy=Hj&&Hj.hoy();
  if(typeof window.tab!=='function'||!$('avAutoRoot'))throw Error('no se encuentra Avituallamiento.');
  window.tab(12);
  /* v221: si es la ruta de hoy, su pauta ya es la automática del día */
  if(hoy&&hoy.key===key&&window.AFFAUTO&&AFFAUTO.targets().length){AFFAUTO.back();return{n:B.length,miss:0,gen:true,fu:hoy.srcs.length}}
  const root=$('avAutoRoot');let ta=$('aaT');
  if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');if(!ta||!bt)throw Error('no se encuentra «Cargar texto».');
  /* el importador corta el nombre en la primera cifra: se envía sin cifras y se restaura después */
  ta.value='Ruta\n'+B.map(b=>'- Tramo '+b.min+'m '+b.pct+'%').join('\n');
  ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  let miss=0;
  B.forEach((b,i)=>['n','km','sl'].forEach(f=>{
   const el=root.querySelector('input[data-i="'+i+'"][data-f="'+f+'"]');
   if(!el){miss++;return}el.value=String(b[f]);el.dispatchEvent(new Event('input',{bubbles:true}))}));
  if(!Hj)return{n:B.length,miss};
  const h=stageData(key);AFA.setRuta(key,h.name,Hj.chEnvio(key));if(window.AFFAUTO&&AFFAUTO.setManual)AFFAUTO.setManual(true);AFA.regen();
  return{n:B.length,miss,gen:!!AFA.res(),fu:h.srcs.length}
 }catch(e){MSG='⚠ No se ha podido enviar: '+e.message;render();return null}}

/* ---------- fuentes ---------- */
const TIPO={fuente:'Fuente',pueblo:'Pueblo',bar:'Bar'};
const round1=v=>Math.round(v*10)/10;
function sigOf(rt){let h=5381;const s=rt.len+':'+rt.h.join(',');for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)}
/* lista visible: las puestas a mano y las del GPX que no estén borradas ni tapadas por una mía a menos de 200 m */
function sources(key,rt){
 const sig=sigOf(rt),end=round1(rt.len/1000),mine=db().fu[key]||[],gone=(db().del[key]||[]).filter(d=>d.s===sig);
 const L=mine.map(f=>({id:f.id,src:'u',k:f.k,n:f.n,t:f.t,out:f.k>end+1e-9,rev:f.k<=end+1e-9&&f.s!==sig}));
 (rt.wp||[]).forEach((w,i)=>{
  if(gone.some(d=>d.t===w.t&&Math.abs(d.k-w.k)<.05))return;
  if(mine.some(f=>Math.abs(f.k-w.k)<.2-1e-9))return;
  L.push({id:'g'+i,src:'g',k:w.k,n:w.n,t:w.t,out:false,rev:false})});
 return L.sort((a,b)=>a.k-b.k)}
/* segundos en movimiento hasta un km (del mismo cálculo de la etapa) */
function timeAt(R,km){const m=km*1000;let T=0;for(const q of R.seg){const a=R.pr.x[q.i];if(m>=a+q.L){T+=q.t;continue}if(m>a)T+=q.t*(m-a)/q.L;break}return T}

/* v211: datos de una etapa con GPX para la hoja de ruta, Inicio y Avituallamiento */
function stageData(key){
 const rt=db().rt[key];if(!rt)return null;
 const p=par();let R;try{R=simulate(rt,p)}catch(e){console.error('AFFPACE',e);return null}
 R.ftp=+p.ftp;
 const st=stages().find(s=>s.k===key)||null,km=R.len/1000;
 const srcs=sources(key,rt).filter(f=>!f.out).map(f=>{const i=R.C.findIndex(c=>f.k>c.km0+.5&&f.k<c.km0+c.len/1000-.5);
  return{km:f.k,tm:timeAt(R,f.k)/60,tipo:f.t,n:f.n||'',rev:!!f.rev,mid:i<0?0:i+1}});
 return{key,name:st?st.e[0]:key===LIBRE?'Ruta libre':rt.name||'Ruta',date:st?st.e[1]:key===LIBRE&&(db().libre||{}).d||null,R,p,km,up:R.up,T:R.T/60,blocks:blocksFor(R),srcs,at:k=>timeAt(R,k)/60}}

/* ---------- vista ---------- */
let CUR=null,SELC='',ED=null;
const nm=f=>f.n||TIPO[f.t];
const note=at=>MSG&&MSGAT===at?'<p class="pac-msg'+(MSG[0]==='⚠'?' pac-w':'')+'" role="status">'+esc(MSG)+'</p>':'';
const say=(t,at)=>{MSG=t;MSGAT=at||'top'};
const lenKm=()=>round1(CUR.rt.len/1000);

function scale(s,i0,i1,H){let lo=1e9,hi=-1e9;for(let i=i0;i<=i1;i++){lo=Math.min(lo,s[i]);hi=Math.max(hi,s[i])}hi=Math.max(hi,lo+100);return v=>H-6-(H-18)*(v-lo)/(hi-lo)}
function profileHtml(R,L){
 const{s,x,n}=R.pr,H=120,Y=scale(s,0,n-1,H),X=m=>m/R.len*1000;
 let d='';for(let i=0;i<n;i++)d+=(i?'L':'M')+X(x[i]).toFixed(1)+' '+Y(s[i]).toFixed(1);
 let bands='',nums='',last=-99;
 R.C.forEach((c,k)=>{const a=X(x[c.i]),b=X(x[c.j]),mid=(a+b)/20;
  bands+='<rect x="'+a.toFixed(1)+'" y="0" width="'+(b-a).toFixed(1)+'" height="'+H+'" class="pac-band'+(c.key===SELC?' on':'')+'"/>';
  if(mid-last>=6){nums+='<b style="left:'+mid.toFixed(2)+'%">'+(k+1)+'</b>';last=mid}});
 let dots='';L.filter(f=>!f.out).forEach(f=>{const i=Math.min(n-1,Math.round(f.k*10));
  dots+='<i class="pac-dot'+(f.rev?' rev':'')+'" style="left:'+(X(f.k*1000)/10).toFixed(2)+'%;top:'+Y(s[i]).toFixed(0)+'px"></i>'});
 const lo=Math.min(...s),hi=Math.max(...s);
 return'<div class="pac-nums" aria-hidden="true">'+nums+'</div><div class="pac-prof" data-prof="main" role="img" aria-label="Perfil de '+nf(R.len/1000,1)+' km con '+R.C.length+' puertos y '+L.filter(f=>!f.out).length+' fuentes, pueblos o bares">'
  +'<svg viewBox="0 0 1000 '+H+'" preserveAspectRatio="none" width="100%" height="'+H+'" aria-hidden="true">'+bands+'<path class="pac-area" d="'+d+'L1000 '+H+'L0 '+H+'Z"/><path class="pac-line" d="'+d+'"/></svg>'+dots
  +(ED&&ED.km!=null?'<i class="pac-mk" id="pacMk" style="left:'+(Math.max(0,Math.min(1,ED.km*1000/R.len))*100).toFixed(2)+'%"></i>':'')+'</div>'
  +'<div class="pac-ax"><span>0 km</span><span>Altitud '+nf(lo)+'–'+nf(hi)+' m</span><span>'+nf(R.len/1000,1)+'</span></div>'}

function zoomHtml(){
 const R=CUR.R,{s,x,n}=R.pr,H=90,span=Math.min(8,R.len/1000),a=Math.max(0,Math.min(R.len/1000-span,ED.c-span/2)),b=a+span;
 ED.a=a;ED.b=b;
 const i0=Math.max(0,Math.floor(a*10)),i1=Math.min(n-1,Math.ceil(b*10)),Y=scale(s,i0,i1,H),X=m=>(m/1000-a)/span*1000;
 let d='';for(let i=i0;i<=i1;i++)d+=(i===i0?'M':'L')+X(x[i]).toFixed(1)+' '+Y(s[i]).toFixed(1);
 return'<div class="pac-prof pac-zoom" data-prof="zoom" role="img" aria-label="Ampliación del km '+nf(a)+' al '+nf(b)+'"><svg viewBox="0 0 1000 '+H+'" preserveAspectRatio="none" width="100%" height="'+H+'" aria-hidden="true"><path class="pac-area" d="'+d+'L'+X(x[i1]).toFixed(1)+' '+H+'L'+X(x[i0]).toFixed(1)+' '+H+'Z"/><path class="pac-line" d="'+d+'"/></svg>'
  +'<i class="pac-mk" style="left:'+(Math.max(0,Math.min(1,(ED.km-a)/span))*100).toFixed(2)+'%"></i></div><div class="pac-ax"><span>'+nf(a,1)+'</span><span>'+nf((a+b)/2,1)+'</span><span>'+nf(b,1)+' km</span></div>'}

function editorHtml(){
 const e=ED,old=e.id!=null;
 return'<div class="pac-ed"><h3>'+(old?'Editar':'Nueva fuente')+(e.src==='g'?' <small>del GPX: al guardar pasa a ser tuya</small>':'')+'</h3>'
  +'<p class="pac-m">'+(e.km==null?'Toca el perfil cerca del punto, o escribe el km.':'Toca en la ampliación para afinar.')+'</p>'
  +'<div id="pacZoom">'+(e.km==null?'':zoomHtml())+'</div>'
  +'<div class="pac-step"><button type="button" data-pac="km-" aria-label="100 metros antes">−</button><label><span>km</span><input id="pacKm" inputmode="decimal" autocomplete="off" value="'+(e.km==null?'':esc(String(e.km).replace('.',',')))+'"></label><button type="button" data-pac="km+" aria-label="100 metros después">+</button></div>'
  +'<label class="pac-f"><span>Nombre (opcional)</span><input id="pacNom" maxlength="30" autocomplete="off" value="'+esc(e.n)+'"></label>'
  +'<div class="pac-tipo" role="group" aria-label="Tipo">'+Object.keys(TIPO).map(t=>'<button type="button" data-pac="tipo" data-t="'+t+'" aria-pressed="'+(t===e.t)+'">'+TIPO[t]+'</button>').join('')+'</div>'
  +note('ed')
  +'<div class="pac-two"><button type="button" class="pac-b2" data-pac="cancel">Cancelar</button><button type="button" class="pac-b1" data-pac="save">Guardar</button></div>'
  +(old?'<button type="button" class="pac-del" data-pac="fdel">Borrar</button>':'')+'</div>'}

function climbHtml(c,i){
 const z=c.pct<76||c.pct>88;
 return'<div class="pac-cl"><label class="pac-f"><span>Nombre del puerto '+(i+1)+'</span><input class="pac-n" data-cn="'+c.key+'" maxlength="30" value="'+esc(c.name)+'"></label>'
  +'<p class="pac-m">km '+nf(c.km0,1)+' · '+nf(c.len/1000,1)+' km · '+nf(c.gain)+' m · '+nf(c.avg*100,1)+' % · cima '+nf(c.top)+' m</p>'
  +'<div class="pac-step"><button type="button" data-pac="pct-" data-k="'+c.key+'" aria-label="Bajar el % de FTP">−</button><label><span>% FTP</span><input data-cp="'+c.key+'" inputmode="numeric" value="'+c.pct+'"></label><button type="button" data-pac="pct+" data-k="'+c.key+'" aria-label="Subir el % de FTP">+</button></div>'
  +'<div class="pac-3"><div><span>VAM</span><b>'+nf(c.vam)+'</b><span>m/h</span></div><div><span>W/kg</span><b>'+nf(c.wkg,2)+'</b><span>'+c.W+' W</span></div><div><span>km/h</span><b>'+nf(c.kmh,1)+'</b><span>'+hm(c.t)+' h</span></div></div>'
  +(z?'<p class="pac-warn">Fuera de «Paso» (76–88 %).</p>':'')+'</div>'}

function profileCard(R,L){
 let h='<section class="card pac" id="pacTop">'+profileHtml(R,L);
 if(ED)return h+editorHtml()+'</section>';
 const off=R.C.map((c,i)=>c.pct<76||c.pct>88?i+1:0).filter(Boolean);
 if(!R.C.length)h+='<p class="pac-m">Sin subidas de al menos 1 km, 100 m y 3 % de media.</p>';
 else{h+='<div class="pac-chips" role="group" aria-label="Puertos">'+R.C.map((c,i)=>'<button type="button" data-pac="climb" data-k="'+c.key+'" aria-pressed="'+(c.key===SELC)+'"'+(off.includes(i+1)?' class="off"':'')+' aria-label="'+esc(c.name)+(off.includes(i+1)?', fuera de Paso':'')+'">'+(i+1)+'</button>').join('')+'</div>';
  if(off.length)h+='<p class="pac-warn">Fuera de «Paso» (76–88 %): '+(off.length===1?'puerto ':'puertos ')+off.join(', ').replace(/, (\d+)$/,' y $1')+'.</p>';
  const i=R.C.findIndex(c=>c.key===SELC);if(i>=0)h+=climbHtml(R.C[i],i)}
 return h+'</section>'}

function figuresCard(R,st){
 return'<section class="card pac"><div class="pac-big"><div><span>En movimiento</span><b>'+hm(R.T)+'</b></div><div><span>TSS</span><b>'+nf(R.tss)+'</b></div><div><span>IF</span><b>'+nf(R.IF,2)+'</b></div></div>'
  +(R.IF>.755?'<p class="pac-warn">Con estos vatios la etapa sale a IF '+nf(R.IF,2)+', por encima de 0,75. Baja el % de los puertos o del resto si es una etapa a encadenar.</p>':'')
  +'<div class="pac-3"><div><b>'+nf(R.len/1000,1)+'</b><span>km · '+nf(R.len/R.T*3.6,1)+' km/h</span></div><div><b>'+nf(R.up)+'</b><span>m de desnivel</span></div><div><b>'+nf(R.kJ)+'</b><span>kJ · NP '+nf(R.np)+' W</span></div></div>'
  +'<p class="pac-m">A IF 0,70 → '+nf(R.T/3600*49)+' TSS · a IF 0,75 → '+nf(R.T/3600*56.25)+' TSS. Estimación de un modelo sin viento, no una medición.</p>'
  +(window.AFFIB?'<div class="ib-bot">'+(window.AFFHOJA?AFFIB.red('data-pac="hoja"','txt','Hoja de ruta','g'):'')+AFFIB.red('data-pac="avit"','bot','Avituallar','a')+(st?AFFIB.red('data-pac="ev"','regla','A la prueba','g'):'')+'</div>':''
  +(window.AFFHOJA?'<button type="button" class="pac-b1" data-pac="hoja">Hoja de ruta</button>':'')
  +'<button type="button" class="'+(window.AFFHOJA?'pac-b2':'pac-b1')+'" data-pac="avit">Enviar a Avituallamiento</button>'
  +(st?'<button type="button" class="pac-b2" data-pac="ev">Poner km y desnivel en Pruebas</button>':''))+note('act')+'</section>'}

function sourcesCard(R,L){
 let prev=0;
 const row=f=>{const gap=f.k-prev;if(!f.out)prev=f.k;
  return'<li class="pac-fu"><button type="button" data-pac="fopen" data-id="'+f.id+'"><i class="pac-t '+f.t+(f.out?' out':'')+'" aria-hidden="true">'+TIPO[f.t][0]+'</i><span><b>'+esc(nm(f))+'</b>'
   +'<small>'+(f.n?TIPO[f.t]+' · ':'')+'km '+nf(f.k,1)+(f.out?'':' · paso tras '+hm(timeAt(R,f.k))+' h')+'</small>'
   +(f.out?'<small class="pac-w">Fuera del recorrido</small>':'<small>'+nf(gap,1)+' km desde '+(gap===f.k?'la salida':'la anterior')+(f.src==='g'?' · del GPX':'')+'</small>')
   +(f.rev?'<small class="pac-w">Por revisar</small>':'')+'</span></button>'
   +(f.rev?'<button type="button" class="pac-ok" data-pac="ok" data-id="'+f.id+'" aria-label="Está bien: '+esc(nm(f))+', km '+nf(f.k,1)+'">Está bien</button>':'')+'</li>'};
 const rows=L.map(row),nrev=L.filter(f=>f.rev).length;
 let h='<section class="card pac" id="pacFu"><h3>Fuentes, pueblos y bares'+(L.length?' ('+L.length+')':'')+'</h3>'+note('fu');
 if(nrev)h+='<div class="pac-banner"><span>Has cambiado el GPX: '+(nrev===1?'1 fuente sigue en su km':nrev+' fuentes siguen en su km')+'.</span><button type="button" data-pac="okall">Todas revisadas</button></div>';
 h+=(window.AFFIB?'<div class="ib-bot">'+AFFIB.red('data-pac="add"','mas','Añadir fuente','y')+'</div>':'<button type="button" class="pac-b2" data-pac="add">＋ Añadir fuente</button>');
 if(!L.length)h+='<p class="pac-m">Aún no hay ninguna. Márcalas sobre el perfil.</p>';
 else h+='<ul class="pac-ul">'+rows.slice(0,5).join('')+'</ul>';
 if(rows.length>5)h+='<details id="pacMas"><summary>'+(rows.length===6?'Ver la otra':'Ver las '+(rows.length-5)+' restantes')+'</summary><ul class="pac-ul">'+rows.slice(5).join('')+'</ul></details>';
 return h+'</section>'}

function numF(k,l,v,auto){return'<label class="pac-f"><span>'+l+'</span><input data-p="'+k+'" inputmode="decimal" value="'+esc(db().par[k]??(auto?'':DEF[k]))+'"'+(auto?' placeholder="'+esc(String(v).replace('.',','))+'"':'')+'></label>'}
function parCard(p,rt){
 const fw=ftpWeb(),kw=kgWeb();
 return'<details class="card pac pac-fold" id="pacPar"><summary><span>Ajustes<small>'+nf(+p.kg,1)+' + '+nf(+p.bike,1)+' kg · FTP '+p.ftp+' W'+(rt?' · GPX':'')+'</small></span></summary><div class="pac-g">'
  +numF('kg','Tu peso (kg)',kw.v,1)+numF('bike','Bici y equipo (kg)')+numF('ftp','FTP (W)',fw.v,1)+numF('climb','% FTP en puertos')+numF('rest','% FTP resto')+numF('vmax','Máx. en bajada (km/h)')+numF('cda','CdA (m²)')+numF('crr','Rodadura (Crr)')
  +'</div>'+note('par')+'<p class="pac-m">Peso vacío: '+esc(kw.src)+'. FTP vacío: último registro'+(fw.d?' ('+dl(fw.d)+')':'')+'. CdA, rodadura y velocidad de bajada son supuestos; en llano y bajada influyen mucho. En bajadas de más del 2 % se cuenta 0 W. No se corrige la potencia por altitud ni calor.</p>'
  +'<button type="button" class="pac-b2" data-pac="reset">Valores de partida</button>'
  +(rt?'<p class="pac-m">Archivo: '+esc(rt.name||'sin nombre')+(rt.ign||rt.far?' · puntos del GPX no leídos: '+[rt.ign?rt.ign+' de otro tipo':'',rt.far?rt.far+' a más de 150 m':''].filter(Boolean).join(', '):'')+'</p>'
   +'<label class="pac-b2 pac-file" tabindex="0">Cambiar GPX<input type="file" data-file accept=".gpx,application/gpx+xml" hidden></label><button type="button" class="pac-del" data-pac="del">Quitar GPX</button>':'')+'</details>'}

function weekCard(st,p){
 if(!st||!st.multi)return'';
 const L=st.b.stages;let T=0,kJ=0,tss=0,t70=0,n=0,nd=0;
 const rows=L.map((e,i)=>{const k=competitionEventKey(e),rt=db().rt[k];
  if(rt){const R=simulate(rt,p);n++;nd++;T+=R.T/3600;kJ+=R.kJ;tss+=R.tss;
   return'<tr><td>'+(i+1)+' · '+esc(e[3]||'')+'</td><td class="n">'+hm(R.T)+'</td><td class="n">'+nf(R.up)+'</td><td class="n">'+nf(R.IF,2)+'</td><td class="n">'+nf(R.tss)+'</td></tr>'}
  const d=durOf(k);if(d){nd++;t70+=d}
  return'<tr><td>'+(i+1)+' · '+esc(e[3]||'')+'</td><td class="n">'+(d?hm(d*3600):'—')+'</td><td class="n">—</td><td class="n">—</td><td class="n">sin GPX</td></tr>'}).join('');
 const H=T+t70,a=H*49,b=H*56.25,days=Math.round((Date.parse(st.b.end)-Date.parse(st.b.start))/864e5)+1;
 let ctl=null;try{const P=window.AFFPROY;if(P){const g=P.gather();if(!g.err&&g.last>g.baseDate){const o=P.run(g).out.find(q=>q.d===P.addD(st.b.start,-1));if(o)ctl=o.ctl}}}catch(e){}
 const full=nd===L.length;
 return'<details class="card pac pac-fold" id="pacSem"><summary><span>La prueba entera · '+L.length+' etapas<small>'+esc(st.b.name)+': tabla, totales y CTL</small></span></summary><div class="scroll"><table><thead><tr><th>Etapa</th><th class="n">Tiempo</th><th class="n">D+</th><th class="n">IF</th><th class="n">TSS</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
  +(nd?'<div class="kpis">'+kpi('Total '+(full?'prueba':nd+' de '+L.length+' etapas'),nf(H,1)+' h',n?nf(kJ)+' kJ ('+n+' con GPX)':'')
    +kpi('TSS a IF 0,70',nf(a),full?nf(a/days)+' al día':'')+kpi('TSS a IF 0,75',nf(b),full?nf(b/days)+' al día':'')+(n===L.length?kpi('TSS del modelo',nf(tss),nf(tss/days)+' al día'):'')+'</div>':'')
  +'<p class="pac-m">'+(full?'':'Total parcial: faltan etapas sin GPX ni duración prevista. ')+(ctl!=null?'CTL proyectado a la salida: <b>'+nf(ctl,1)+'</b> (hipótesis de Temporada › Análisis › Forma). Compáralo con el TSS al día solo como referencia: no hay un CTL mínimo validado.':'Sin CTL proyectado a la salida de esta prueba.')+'</p></details>'}
const kpi=(l,v,s)=>'<div class="kpi"><small>'+l+'</small><b>'+v+'</b>'+(s?'<br><i>'+s+'</i>':'')+'</div>';

function render(){
 const el=$('pacing');if(!el||el.classList.contains('pac-off'))return;
 const open=['pacPar','pacSem','pacMas'].filter(id=>$(id)&&$(id).open);
 ARM=false;
 const S=stages(),DB=db();
 if(DB.sel!==LIBRE&&!S.some(s=>s.k===DB.sel))DB.sel=S.length?S[0].k:LIBRE;
 const st=S.find(s=>s.k===DB.sel)||null,p=par(),rt=DB.rt[DB.sel]||null;
 let R=null;if(rt)try{R=simulate(rt,p)}catch(e){say('⚠ No se ha podido calcular la ruta: '+e.message);console.error('AFFPACE',e)}
 const L=R?sources(DB.sel,rt):[];
 CUR={key:DB.sel,st,rt,R,p,L};
 if(!R)ED=null;
 let h='<label class="pac-sel"><span class="pac-sr">Etapa o ruta</span><select id="pacSel">'+S.map(s=>'<option value="'+esc(s.k)+'"'+(s.k===DB.sel?' selected':'')+'>'+(DB.rt[s.k]?'● ':'')+esc(s.e[0])+' · '+dl(s.e[1])+'</option>').join('')
  +'<option value="'+LIBRE+'"'+(DB.sel===LIBRE?' selected':'')+'>'+(DB.rt[LIBRE]?'● ':'')+'Ruta libre (fuera de las pruebas)</option></select></label>'
  +(window.AFFRUTAS&&!ED?'<button type="button" class="pac-b2" data-pac="ruta">Elegir una de mis rutas</button>':'')
  +(R&&DB.sel===LIBRE?'<label class="pac-f pac-fecha"><span>Fecha de la salida (opcional)</span><input type="date" data-fecha value="'+esc((DB.libre||{}).d||'')+'"></label><p class="pac-m">Ese día, Inicio y Avituallamiento usarán esta ruta con tus fuentes.</p>':'')+note('top');
 if(!R){const saved=(DB.fu[DB.sel]||[]).length;
  h+='<section class="card pac"><h3>Aún no hay recorrido</h3><p class="pac-m">Carga el GPX para ver el perfil, los puertos y los tiempos, y para marcar las fuentes.'+(saved?' Hay '+saved+(saved===1?' fuente guardada: volverá':' fuentes guardadas: volverán')+' al cargarlo.':'')+'</p>'
   +'<label class="pac-b1 pac-file" tabindex="0">Cargar GPX<input type="file" data-file accept=".gpx,application/gpx+xml" hidden></label></section>'+weekCard(st,p)+parCard(p,rt)}
 else h+=profileCard(R,L)+(ED?'':figuresCard(R,st)+sourcesCard(R,L)+weekCard(st,p)+parCard(p,rt));
 el.innerHTML=h;
 if(window.AFFCD)try{AFFCD.pacing(el,DB.sel,st,rt)}catch(e){console.error('AFFPACE calor',e)}
 open.forEach(id=>{if($(id))$(id).open=true})}

/* ---------- acciones ---------- */
/* al cambiar de GPX se conservan nombre y % de los puertos que coinciden en longitud, desnivel y cima */
function keepClimbs(prev,g){
 const ov=prev&&prev.cl;if(!ov)return{kept:0,lost:0};
 const A=climbs(profile(prev)),B=climbs(profile(g)),used=new Set(),cl={};let kept=0,lost=0;
 A.forEach(a=>{const o=ov[String(Math.round(a.km0))];if(!o||!(o.pct||o.name))return;
  const c=B.filter(b=>!used.has(b)&&Math.abs(b.len-a.len)<=500&&Math.abs(b.gain-a.gain)<=30&&Math.abs(b.top-a.top)<=30).sort((u,v)=>Math.abs(u.km0-a.km0)-Math.abs(v.km0-a.km0))[0];
  if(c){used.add(c);cl[String(Math.round(c.km0))]=o;kept++}else lost++});
 if(kept)g.cl=cl;
 return{kept,lost}}
function importText(txt,file){
 const g=parseGpx(txt);if(!g.name)g.name=file||'';
 const key=db().sel,prev=db().rt[key],K=keepClimbs(prev,g);db().rt[key]=g;
 if(!save()){MSGAT='top';if(prev)db().rt[key]=prev;else delete db().rt[key];return false}
 SELC='';ED=null;
 const out=sources(key,g).filter(f=>f.out).length;
 say('GPX cargado: '+nf(g.len/1000,1)+' km.'+(g.wp.length?' Puntos leídos: '+g.wp.length+'.':'')+(g.ign?' '+g.ign+' de otro tipo, sin leer.':'')+(g.far?' '+g.far+' a más de 150 m, sin leer.':'')
  +(K.kept?' Puertos con tu nombre o %: '+K.kept+' conservados.':'')+(K.lost?' ⚠ '+K.lost+' sin equivalente: nombre y % perdidos.':'')+(out?' '+out+(out===1?' fuente queda':' fuentes quedan')+' fuera del recorrido.':''));
 return true}
function toEvent(){
 const{st,R}=CUR;if(!st||!R)return;
 try{updateEventRecord(st.k,{name:st.e[0],date:st.e[1],km:String(Math.round(R.len/100)/10),ele:String(Math.round(R.up)),priority:st.e[3]||st.b.priority,durationHours:((UP.eventDetails||{})[st.k]||{}).durationHours||''});
  say('Guardado en Pruebas: '+nf(R.len/1000,1)+' km · '+nf(R.up)+' m.','act')}
 catch(e){say('⚠ No se ha podido guardar en Pruebas: '+e.message,'act')}
 render()}

/* ---------- editor de fuentes ---------- */
const toTop=()=>{const n=$('pacTop');if(n&&n.scrollIntoView)n.scrollIntoView({block:'start'})};
function openEd(f){ED=f?{id:f.id,src:f.src,km:f.k,c:f.k,n:f.n||'',t:f.t,o:f}:{id:null,src:null,km:null,c:0,n:'',t:'fuente'};SELC='';say('');render();toTop()}
const readKm=()=>{const v=($('pacKm')?$('pacKm').value:'').trim().replace(',','.');return v!==''&&isFinite(+v)?round1(+v):null};
function keepFields(){if(!ED)return;if($('pacNom'))ED.n=$('pacNom').value}
/* mueve la marca sin redibujar los botones (un redibujado al salir del campo se comería el toque en «Guardar») */
function moveTo(km,recenter){
 const R=CUR.R,end=R.len/1000;
 ED.km=Math.max(0,Math.min(lenKm(),round1(km)));
 if(recenter||ED.a==null||ED.km<ED.a||ED.km>ED.b)ED.c=ED.km;
 $('pacZoom').innerHTML=zoomHtml();$('pacKm').value=String(ED.km).replace('.',',');
 const main=document.querySelector('#pacTop [data-prof="main"]');let mk=$('pacMk');
 if(!mk){mk=document.createElement('i');mk.className='pac-mk';mk.id='pacMk';main.appendChild(mk)}
 mk.style.left=(Math.min(1,ED.km/end)*100).toFixed(2)+'%';
 const m=document.querySelector('.pac-ed .pac-msg');if(m)m.style.visibility='hidden';say('')}
const delMark=(f)=>{const d=db().del,a=d[CUR.key]=d[CUR.key]||[];a.push({s:sigOf(CUR.rt),k:f.k,t:f.t})};
function commit(mut,msg){
 const snap=JSON.stringify([db().fu,db().del]);mut();
 if(!save()){const o=JSON.parse(snap);db().fu=o[0];db().del=o[1];MSGAT=ED?'ed':'fu';return false}
 say(msg,'fu');return true}
function saveEd(){
 keepFields();const km=readKm(),end=lenKm();
 if(km==null){say('⚠ Falta el km: toca el perfil o escríbelo.','ed');render();return}
 if(km<0||km>end+1e-9){say('⚠ Fuera del recorrido (0–'+nf(end,1)+' km): no se guarda.','ed');render();$('pacKm').value=String(km).replace('.',',');return}
 const others=CUR.L.filter(f=>f.id!==ED.id),dup=others.find(f=>Math.abs(f.k-km)<.2-1e-9);
 if(dup){openEd(dup);say('Ya hay una en el km '+nf(dup.k,1)+': no se duplica. Aquí la tienes.','ed');render();return}
 const near=others.filter(f=>!f.out&&Math.abs(f.k-km)<1-1e-9).sort((a,b)=>Math.abs(a.k-km)-Math.abs(b.k-km))[0];
 const e=ED,item={id:e.src==='u'?e.id:'u'+Date.now().toString(36),k:km,n:e.n.trim().slice(0,30),t:e.t,s:sigOf(CUR.rt)};
 const ok=commit(()=>{const fu=db().fu,a=fu[CUR.key]=fu[CUR.key]||[];
  if(e.src==='g')delMark(e.o);
  const i=a.findIndex(f=>f.id===item.id);if(i<0)a.push(item);else a[i]=item},
  'Guardada: km '+nf(km,1)+'.'+(near?' ⚠ Está a '+nf(Math.abs(near.k-km)*1000)+' m de otra.':''));
 if(ok){ED=null}render();if(ok){const n=$('pacFu');if(n&&n.scrollIntoView)n.scrollIntoView({block:'nearest'})}}
function removeEd(){
 const e=ED,f=e.o;
 const ok=commit(()=>{
  if(e.src==='g')delMark(f);
  else{db().fu[CUR.key]=(db().fu[CUR.key]||[]).filter(x=>x.id!==e.id);
   (CUR.rt.wp||[]).forEach(w=>{if(Math.abs(w.k-f.k)<.2-1e-9)delMark(w)})}},'Borrada.');
 if(ok)ED=null;render()}
function confirmFuentes(id){
 const sig=sigOf(CUR.rt),end=lenKm();
 commit(()=>(db().fu[CUR.key]||[]).forEach(f=>{if((!id||f.id===id)&&f.k<=end+1e-9)f.s=sig}),id?'Revisada.':'Todas revisadas.');render()}
function setPct(key,v){
 const rt=db().rt[db().sel];if(!rt)return;rt.cl=rt.cl||{};const o=rt.cl[key]=rt.cl[key]||{};
 if(v>=LIM.climb[0]&&v<=LIM.climb[1])o.pct=v;else delete o.pct}

function tapProfile(el,x){
 const r=el.getBoundingClientRect(),f=Math.max(0,Math.min(1,(x-r.left)/r.width));
 if(el.dataset.prof==='zoom'){moveTo(ED.a+f*(ED.b-ED.a));return}
 const km=f*CUR.R.len/1000,px=CUR.R.len/1000/r.width;
 if(ED){moveTo(km,true);return}
 const near=CUR.L.filter(q=>!q.out&&Math.abs(q.k-km)<=14*px).sort((a,b)=>Math.abs(a.k-km)-Math.abs(b.k-km))[0];
 if(near){openEd(near);return}
 const c=CUR.R.C.find(c=>km>=CUR.R.pr.x[c.i]/1000-6*px&&km<=CUR.R.pr.x[c.j]/1000+6*px);
 if(c){SELC=c.key;say('');render()}}

function wire(el){
 el.addEventListener('change',e=>{const t=e.target;
  if(t.id==='pacSel'){db().sel=t.value;SELC='';ED=null;say('');save();render();return}
  if(t.dataset.file!=null){const f=t.files&&t.files[0];if(!f)return;
   if(f.size>15e6){say('⚠ El archivo pesa más de 15 MB.');render();return}
   f.text().then(x=>{importText(x,f.name)}).catch(er=>{say('⚠ No se ha cargado: '+er.message)}).then(()=>{render();window.scrollTo(0,0)});return}
  if(t.dataset.fecha!=null){const v=t.value;if(v&&!/^20\d\d-\d\d-\d\d$/.test(v))return;db().libre=v?{d:v}:{};save();return}
  if(t.id==='pacKm'){const v=readKm();if(v!=null&&v>=0&&v<=lenKm()+1e-9)moveTo(v,true);else if(v!=null){ED.km=null;$('pacZoom').innerHTML='';const m=$('pacMk');if(m)m.remove()}return}
  if(t.dataset.p){const k=t.dataset.p,v=t.value.trim().replace(',','.');
   if(v===''){delete db().par[k];say('')}
   else if(!(+v>=LIM[k][0]&&+v<=LIM[k][1]))say('⚠ Valor fuera de rango ('+LIM[k][0]+'–'+LIM[k][1]+').','par');
   else{db().par[k]=+v;say('')}
   save();render();return}
  const ck=t.dataset.cp??t.dataset.cn;if(ck==null)return;
  const rt=db().rt[db().sel];if(!rt)return;
  if(t.dataset.cp!=null)setPct(ck,+t.value.replace(',','.'));
  else{rt.cl=rt.cl||{};const o=rt.cl[ck]=rt.cl[ck]||{},v=t.value.trim().slice(0,30);if(v)o.name=v;else delete o.name}
  say('');save();render()});
 el.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  if(e.target.matches('.pac-file')){e.preventDefault();e.target.querySelector('input').click()}
  else if(e.key==='Enter'&&(e.target.id==='pacKm'||e.target.id==='pacNom')){e.preventDefault();saveEd()}});
 el.addEventListener('click',e=>{
  if(!CUR)return;
  const pr=e.target.closest('[data-prof]');if(pr){tapProfile(pr,e.clientX);return}
  const b=e.target.closest('[data-pac]');if(!b)return;const a=b.dataset.pac;
  if(a==='climb'){SELC=SELC===b.dataset.k?'':b.dataset.k;say('');render()}
  else if(a==='pct-'||a==='pct+'){const c=CUR.R.C.find(c=>c.key===b.dataset.k);if(!c)return;const v=Math.max(LIM.climb[0],Math.min(LIM.climb[1],c.pct+(a==='pct+'?1:-1)));setPct(c.key,v);say('');save();render()}
  else if(a==='add')openEd(null);
  else if(a==='fopen'){const f=CUR.L.find(f=>f.id===b.dataset.id);if(f)openEd(f)}
  else if(a==='ok')confirmFuentes(b.dataset.id);
  else if(a==='okall')confirmFuentes(null);
  else if(a==='km-'||a==='km+'){const v=readKm();if(v==null){say('⚠ Toca antes el perfil o escribe el km.','ed');keepFields();render();return}moveTo(v+(a==='km+'?.1:-.1))}
  else if(a==='tipo'){ED.t=b.dataset.t;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(a==='cancel'){ED=null;say('');render()}
  else if(a==='save')saveEd();
  else if(a==='fdel'){if(b.dataset.ok)removeEd();else{b.dataset.ok=1;b.textContent='Toca otra vez para borrar'}}
  else if(a==='del'){if(b.dataset.ok){const n=(db().fu[db().sel]||[]).length;const key=db().sel,suya=pautaDe(key);delete db().rt[key];SELC='';save();let q='';if(suya)try{q=AVRUTA.quitar(true)}catch(x){console.error('Quitar pauta',x)}
   say('GPX quitado.'+(q?' También su pauta de Avituallamiento'+(q==='auto'?'; vuelve la automática de hoy.':'.'):'')+(n?' Tus fuentes se conservan.':''));render();window.scrollTo(0,0)}else{b.dataset.ok=1;b.textContent='Toca otra vez para quitar (tus fuentes se conservan)'}}
  else if(a==='reset'){db().par={};say('');save();render()}
  else if(a==='ruta'){if(window.AFFRUTAS)AFFRUTAS.elegir({tipo:'pacing',key:db().sel})}
  else if(a==='ev')toEvent();
  else if(a==='hoja'){if(window.AFFHOJA)AFFHOJA.open(CUR.key)}
  else if(a==='avit'&&CUR.R){
   let has=0;try{has=(JSON.parse(localStorage.getItem('aa-avit-v1')||'{}').B||[]).length}catch(x){}
   if(has&&!ARM){ARM=true;b.textContent='Sustituirá la estructura actual: toca otra vez';return}ARM=false;const r=sendAvit(CUR.R,CUR.p,CUR.key);if(r){say(r.n+' tramos enviados'+(r.miss?' (sin km o pendiente en algunos)':'')+'.','act');render();
   try{if(window.affToast)window.affToast(r.gen?'Pauta generada con '+(r.fu===1?'tu fuente':r.fu?'tus '+r.fu+' fuentes':'relleno por minutos: no hay fuentes')+'.':r.n+' tramos cargados. Ajusta los parámetros y pulsa «Generar plan».')}catch(x){}}}})}

/* ---------- pestaña ---------- */
function box(){
 let n=$('pacing');if(n)return n;const p=$('p2');if(!p)return null;
 n=document.createElement('div');n.id='pacing';n.className='pac-off';p.appendChild(n);wire(n);return n}
function show(on){
 const el=box();if(!el)return;
 $('p2').classList.toggle('pac-on',on);el.classList.toggle('pac-off',!on);
 if(on)render();else ED=null}
document.addEventListener('aff-view',e=>{try{const d=e.detail||{};if(d.n===2)show(d.v==='pacing')}catch(x){console.error('AFFPACE',x)}});

box();
window.AFFPACE={version:'v267',par,stageData,stages,save,timeAt,parseGpx,profile,climbs,speed,simulate,blocksFor,importText,sendAvit,render,state:db,sources:()=>CUR&&CUR.L};
}catch(e){console.error('AFFPACE (aff-pacing.js)',e)}})();
