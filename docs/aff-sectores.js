/* AFF · aff-sectores.js (v248, M10) — Sectores propios: mapa y subidas de una salida, y comparación de los pasos por un mismo tramo.
   Bajo demanda: solo se pide a Intervals (en directo, solo lectura, AFFENVIAR.leer) la salida que eliges. No pasa por la Action ni por docs/datos.
   - Entradas: «Sectores» en una salida de Calendario › Mensual, «Buscar la salida de hoy» y, de reserva, el FIT.
   - Consulta: Temporada › Análisis › Sectores (página #p6, vista «sectores»).
   Un paso cuenta si pasa a menos de 30 m del inicio y del final, con el 90 % del trazado a menos de 40 m, en orden y con la longitud ±7 %.
   Si un mismo paso sale dos veces, queda el que más se ajusta a la longitud. Tiempo total, con paradas. «Mejor» = menor tiempo.
   Umbrales: criterio propio, probado con dos salidas reales.
   Clave «aff-sectores-v1» = {v:1, s:{id:{n,len,g,tr,t}}, p:{id:{s,a,act,T,L,w,hr,hm,cad,tmp,vam,kj,stop,fl,cu,t}}}; lo borrado queda {t,del:1}. En copia y sincronización.
   El recorrido completo no se guarda; del sector, solo su trazado, sin los primeros y últimos 500 m de la salida.
   Marcha atrás: quitar aff-sectores.js y .css de index.html. API: AFFSEC {version, key, motor, datos(), abrir(fecha,i)} */
(function(){try{
if(window.AFFSEC||!window.AFFNAV)return;
const p6=document.getElementById('p6'),p7=document.getElementById('p7');if(!p6)return;

/* ===================== motor (sin pantalla ni red) ===================== */
const M=(()=>{
const T={0:[1,'getUint8',255],1:[1,'getInt8',127],2:[1,'getUint8',255],0x83:[2,'getInt16',32767],0x84:[2,'getUint16',65535],0x85:[4,'getInt32',2147483647],0x86:[4,'getUint32',4294967295],0x88:[4,'getFloat32',null],0x89:[8,'getFloat64',null],0x0a:[1,'getUint8',0],0x8b:[2,'getUint16',0],0x8c:[4,'getUint32',0],0x0d:[1,'getUint8',255]};
function fit(buf){
 const v=new DataView(buf);if(v.byteLength<14||v.getUint32(8,false)!==0x2e464954)throw Error('No es un archivo FIT.');
 let p=v.getUint8(0),last=0;const end=Math.min(p+v.getUint32(4,true),v.byteLength),def={},rec=[];
 try{while(p<end){
  const h=v.getUint8(p++);let l,ts=null;
  if(h&128){l=h>>5&3;last+=((h&31)-(last&31))&31;ts=last}
  else if(h&64){l=h&15;const le=!v.getUint8(p+1),g=v.getUint16(p+2,le),n=v.getUint8(p+4);p+=5;const fs=[];
   for(let i=0;i<n;i++,p+=3)fs.push([v.getUint8(p),v.getUint8(p+1),v.getUint8(p+2)]);
   let dv=0;if(h&32){const m=v.getUint8(p++);for(let i=0;i<m;i++,p+=3)dv+=v.getUint8(p+1)}
   def[l]={g,le,fs,dv};continue}
  else l=h&15;
  const D=def[l];if(!D)throw Error('No se reconoce la estructura del FIT.');
  const o={},use=D.g===20;
  for(const[n,sz,bt]of D.fs){const t=T[bt];if(t&&sz===t[0]&&(use||n===253)){const x=v[t[1]](p,D.le);if(x!==t[2]&&!Number.isNaN(x))o[n]=x}p+=sz}
  p+=D.dv;if(o[253])last=o[253];else if(ts)o[253]=ts;
  if(D.g===20)rec.push(o);}}catch(e){if(!(e instanceof RangeError))throw e}
 if(!rec.length)throw Error('El archivo no trae datos de la salida.');
 const G=180/2147483648,t0=rec[0][253],ms=(t0+631065600)*1000,C=f=>rec.map(f),z=x=>x==null?null:x;
 return salida({t:C(o=>o[253]==null?null:o[253]-t0),lat:C(o=>o[0]==null?null:o[0]*G),lon:C(o=>o[1]==null?null:o[1]*G),alt:C(o=>{const q=z(o[78])??z(o[2]);return q==null?null:q/5-500}),d:C(o=>o[5]==null?null:o[5]/100),
  w:C(o=>z(o[7])),hr:C(o=>z(o[3])),cad:C(o=>z(o[4])),tmp:C(o=>z(o[13]))},ms/1000-new Date(ms).getTimezoneOffset()*60,{fit:1})}
/* s = {t,lat,lon,alt,d,w,hr,cad,tmp} (listas; null si falta), ini = segundos «hora local» del instante t = 0 */
function salida(s,ini,ref){
 const N=s.t?s.t.length:0,q=[];let u=-1e9;
 for(let i=0;i<N;i++)if(s.lat[i]!=null&&s.lon[i]!=null&&s.t[i]!=null&&s.t[i]>=u&&isFinite(s.lat[i])&&isFinite(s.lon[i])){q.push(i);u=s.t[i]}
 if(q.length<60)throw Error('Esta salida no trae recorrido GPS.');
 const n=q.length,A=()=>new Float64Array(n),R=Object.assign({n,ini,ts:A(),lat:A(),lon:A(),alt:A(),d:A(),w:A(),hr:A(),cad:A(),tmp:A(),J:A()},ref),v=(k,i)=>{const x=s[k]&&s[k][i];return x==null||!isFinite(x)?NaN:+x};
 const i0=q.find(i=>v('alt',i)===v('alt',i));let a=i0==null?null:v('alt',i0),d=0;R.hasAlt=a!=null;
 const hd=!!(s.d&&s.d.some(x=>x>0));
 q.forEach((i,k)=>{R.ts[k]=s.t[i];R.lat[k]=s.lat[i];R.lon[k]=s.lon[i];const h=v('alt',i);if(h===h)a=h;R.alt[k]=a||0;
  if(hd){const x=v('d',i);if(x===x)d=Math.max(d,x)}else if(k)d+=Math.hypot((R.lon[k]-R.lon[k-1])*Math.cos(R.lat[k]/57.29578)*111320,(R.lat[k]-R.lat[k-1])*110574);
  R.d[k]=d;R.w[k]=v('w',i);R.hr[k]=v('hr',i)>0?v('hr',i):NaN;R.cad[k]=v('cad',i);R.tmp[k]=v('tmp',i);
  if(k){const dt=R.ts[k]-R.ts[k-1];R.J[k]=R.J[k-1]+(dt<=5&&R.w[k]>0?R.w[k]*dt:0)}});
 return R}
/* respuesta de Intervals (streams.json): la longitud va en data2 del tipo latlng */
function deIntervals(L,act){
 const m={};(Array.isArray(L)?L:[]).forEach(x=>{if(x&&x.type)m[x.type]=x});
 const g=m.latlng,D=k=>m[k]&&m[k].data;if(!g||!g.data||!D('time'))throw Error('Intervals no entrega el recorrido GPS de esta salida.');
 let la=g.data,lo=g.data2;if(!lo&&Array.isArray(g.data.find(x=>x!=null))){la=g.data.map(p=>p&&p[0]);lo=g.data.map(p=>p&&p[1])}
 if(!lo)throw Error('Intervals entrega el recorrido incompleto.');
 return salida({t:D('time'),lat:la,lon:lo,alt:D('altitude')||D('fixed_altitude'),d:D('distance'),w:D('watts'),hr:D('heartrate'),cad:D('cadence'),tmp:D('temp')},Date.parse(String(act.ini).slice(0,19)+'Z')/1000,{act:String(act.id)})}
async function files(f){
 const buf=await f.arrayBuffer(),v=new DataView(buf),inf=async(b,k)=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream(k))).arrayBuffer();
 if(v.byteLength>4&&v.getUint16(0)===0x1f8b)return[await inf(buf,'gzip')];
 if(v.byteLength<22||v.getUint32(0)!==0x504b0304)return[buf];
 let e=v.byteLength-22;while(e>=0&&v.getUint32(e)!==0x504b0506)e--;if(e<0)throw Error('El ZIP está dañado.');
 let p=v.getUint32(e+16,true);const out=[];
 for(let i=v.getUint16(e+10,true);i>0;i--){const me=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true)+v.getUint16(p+32,true),o=v.getUint32(p+42,true),nm=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));
  if(/\.fit$/i.test(nm)){const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),b=buf.slice(s,s+cs);out.push(me?await inf(b,'deflate-raw'):b)}p+=46+nl+xl}
 if(!out.length)throw Error('El ZIP no contiene ningún FIT.');return out}
const at=(a,i)=>{const k=Math.floor(i);return k>=a.length-1?a[a.length-1]:a[k]+(i-k)*(a[k+1]-a[k])};
/* índice fraccionario en el que se alcanza la distancia x */
function idx(d,x){let a=0,b=d.length-1;if(x<=d[0])return 0;if(x>=d[b])return b;while(b-a>1){const m=a+b>>1;if(d[m]<x)a=m;else b=m}return a+(x-d[a])/((d[b]-d[a])||1)}
const CL={drop:40,flat:2500,trim:.02,len:1000,avg:.03,gain:100};
function climbs(R){
 if(!R.hasAlt)return[];
 const h=[],x=[],L=R.d[R.n-1];for(let q=R.d[0];q<L;q+=100){x.push(q);h.push(at(R.alt,idx(R.d,q)))}
 const n=h.length,s=h.map((v,i)=>i&&i<n-1?(h[i-1]+v+h[i+1])/3:v),gr=(a,b)=>b>a?(s[b]-s[a])/(x[b]-x[a]):0,out=[];let a=0,p=0;
 const close=()=>{let i=a,j=p;while(j-i>5&&gr(i,i+5)<CL.trim)i++;while(j-i>5&&gr(j-5,j)<CL.trim)j--;const l=x[j]-x[i],g=s[j]-s[i];if(l>=CL.len&&g>=CL.gain&&g/l>=CL.avg)out.push({a:x[i],b:x[j]})};
 for(let k=1;k<n;k++){if(s[k]>s[p])p=k;if(p===a&&s[k]<=s[a]){a=p=k;continue}
  if(s[p]-s[k]>CL.drop||x[k]-x[p]>CL.flat){close();let m=p;for(let q=p;q<=k;q++)if(s[q]<=s[m])m=q;a=p=m;for(let q=m;q<=k;q++)if(s[q]>s[p])p=q}}
 close();return out}
function track(R,a,b){const o=[];const n=Math.max(2,Math.round((b-a)/20));for(let k=0;k<=n;k++){const i=idx(R.d,a+(b-a)*k/n);o.push([at(R.lat,i),at(R.lon,i)])}return o}
const REG={ext:30,tray:40,min:.9,lon:.07};
/* pasos de la salida R por el trazado S=[[lat,lon],…] de longitud len: [{i,j}] con índices fraccionarios */
function match(R,S,len){
 const la0=S[0][0],lo0=S[0][1],kx=Math.cos(la0/57.29578)*111320,ky=110574,n=R.n,X=new Float64Array(n),Y=new Float64Array(n);
 for(let i=0;i<n;i++){X[i]=(R.lon[i]-lo0)*kx;Y[i]=(R.lat[i]-la0)*ky}
 const P=S.map(p=>[(p[1]-lo0)*kx,(p[0]-la0)*ky]);
 const near=([px,py])=>{const o=[];let c=null,l=-99;for(let i=0;i<n-1;i++){const vx=X[i+1]-X[i],vy=Y[i+1]-Y[i],f=Math.max(0,Math.min(1,((px-X[i])*vx+(py-Y[i])*vy)/(vx*vx+vy*vy+1e-9))),D=Math.hypot(X[i]+f*vx-px,Y[i]+f*vy-py);
  if(D<REG.ext){if(i-l>5){c={D,i:i+f};o.push(c)}else if(D<c.D){c.D=D;c.i=i+f}l=i}}return o.map(q=>q.i)};
 const A=near(P[0]),B=near(P[P.length-1]),C=[];
 for(const i of A)for(const j of B){if(j<=i)continue;const L=at(R.d,j)-at(R.d,i);if(Math.abs(L/len-1)>REG.lon)continue;
  const i0=Math.floor(i),j0=Math.min(n-1,Math.ceil(j));let ok=0,mx=-1,orden=0;
  for(const q of P){let D=1e9,w=0;for(let k=i0;k<=j0;k++){const e=(X[k]-q[0])**2+(Y[k]-q[1])**2;if(e<D){D=e;w=k}}if(D<REG.tray**2)ok++;if(w>=mx-5)orden++;mx=Math.max(mx,w)}
  if(ok/P.length>=REG.min&&orden/P.length>=REG.min)C.push({i,j,e:Math.abs(L-len)})}
 C.sort((a,b)=>a.e-b.e);const o=[];for(const c of C)if(o.every(q=>c.j<=q.i||c.i>=q.j))o.push(c);return o.sort((a,b)=>a.i-b.i)}
function stats(R,i,j){
 const a=Math.floor(i)+1,b=Math.floor(j)+1,t=at(R.ts,j)-at(R.ts,i),L=at(R.d,j)-at(R.d,i),g=at(R.alt,j)-at(R.alt,i);
 const mean=(v,f=x=>x===x)=>{let s=0,c=0;for(let k=a;k<b;k++)if(f(v[k])){s+=v[k];c++}return c?s/c:null};
 let hm=null,stop=0;for(let k=a;k<b;k++){if(R.hr[k]>(hm||0))hm=R.hr[k];const dt=R.ts[k]-R.ts[k-1];if(dt>5||(dt>0&&(R.d[k]-R.d[k-1])/dt<.8))stop+=dt}
 const w=mean(R.w),part=[];
 if(w)for(let q=0;q<5;q++){const u=Math.ceil(idx(R.d,at(R.d,i)+L*q/5)),z=Math.ceil(idx(R.d,at(R.d,i)+L*(q+1)/5));let s=0,c=0;for(let k=u;k<z;k++)if(R.w[k]===R.w[k]){s+=R.w[k];c++}part.push(c?s/c:null)}
 let flojo=null;part.forEach((x,q)=>{if(x!=null&&x<.85*w&&(!flojo||x<flojo.w))flojo={q,w:x,L}});
 return{t,L,g,w,hr:mean(R.hr),hm,cad:mean(R.cad,x=>x>0),tmp:mean(R.tmp),vam:g/t*3600,kj:at(R.J,i)/1000,stop,flojo,kmh:L/t*3.6}}
/* curva resumida del paso, 101 puntos: potencia y pulso (media de 30 s) y tiempo */
function curva(R,m){const d0=at(R.d,m.i),L=at(R.d,m.j)-d0,o={w:[],hr:[],t:[]},r=x=>x==null?null:Math.round(x),sm=(v,c)=>{let s=0,k=0;for(let q=c;q>=0&&R.ts[c]-R.ts[q]<=15;q--)if(v[q]===v[q]){s+=v[q];k++}for(let q=c+1;q<R.n&&R.ts[q]-R.ts[c]<=15;q++)if(v[q]===v[q]){s+=v[q];k++}return k?s/k:null};
 for(let k=0;k<=100;k++){const i=idx(R.d,d0+L*k/100),c=Math.round(i);o.w.push(r(sm(R.w,c)));o.hr.push(r(sm(R.hr,c)));o.t.push(r(at(R.ts,i)-at(R.ts,m.i)))}return o}
return{fit,files,deIntervals,climbs,track,match,stats,curva,at,idx,REG}})();

/* ===================== datos ===================== */
const KEY='aff-sectores-v1';
const lee=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1&&o.s&&o.p)return o}catch(e){}return{v:1,s:{},p:{}}};
const guarda=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){console.error('AFFSEC',e);return false}};
const sectores=o=>Object.keys(o.s).filter(k=>!o.s[k].del).map(k=>Object.assign({id:k},o.s[k])).sort((a,b)=>a.id<b.id?-1:1);
const pasosDe=(o,id)=>Object.keys(o.p).filter(k=>!o.p[k].del&&o.p[k].s===id).map(k=>Object.assign({id:k},o.p[k])).sort((a,b)=>a.T-b.T||a.a-b.a);
/* trazado compacto: enteros de 1e-5 grados (≈ 1 m), en diferencias */
const cod=tr=>{let a=0,b=0;const o=[];tr.forEach(p=>{const x=Math.round(p[0]*1e5),y=Math.round(p[1]*1e5);o.push(x-a,y-b);a=x;b=y});return o};
const dec=c=>{let a=0,b=0;const o=[];for(let i=0;i<c.length;i+=2){a+=c[i];b+=c[i+1];o.push([a/1e5,b/1e5])}return o};
const r1=(v,d)=>v==null||!isFinite(v)?null:+v.toFixed(d||0);
/* pasos de la salida R por el sector s (sin guardar) */
function busca(R,s){return M.match(R,dec(s.tr),s.len).map(m=>{const x=M.stats(R,m.i,m.j);
 return{s:s.id,a:Math.round(R.ini+M.at(R.ts,m.i)),act:R.act||null,T:r1(x.t,1),L:r1(x.L),w:r1(x.w),hr:r1(x.hr),hm:r1(x.hm),cad:r1(x.cad),tmp:r1(x.tmp),vam:R.hasAlt?r1(x.vam):null,kj:x.w==null?null:r1(x.kj),wh:x.w&&x.hr?r1(x.w/x.hr,2):null,
  stop:r1(x.stop),fl:x.flojo?{q:x.flojo.q,w:r1(x.flojo.w)}:null,cu:M.curva(R,m),da:M.at(R.d,m.i),db:M.at(R.d,m.j)}})}
/* el mismo paso ya guardado (desde Intervals o desde el FIT): mismo sector y menos de 2 min de diferencia */
const yaEsta=(o,p)=>Object.keys(o.p).find(k=>!o.p[k].del&&o.p[k].s===p.s&&Math.abs(o.p[k].a-p.a)<120);
function mete(o,P){const t=Date.now();P.forEach(p=>{const q=Object.assign({},p,{t});delete q.da;delete q.db;o.p[yaEsta(o,p)||p.s+'-'+p.a]=q})}

/* ===================== formato ===================== */
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=(v,d)=>v==null||!isFinite(v)?'—':v.toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
const tm=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
const iso=a=>new Date(a*1000).toISOString().slice(0,10);
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dia=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:d.slice(0,4)===hoy().slice(0,4)?undefined:'numeric',timeZone:'UTC'}).replace('.','');
/* nombre de cada paso: fecha y, si hay varios ese día, su número */
function nombres(P){const o={};P.forEach(p=>{const d=iso(p.a),m=P.filter(q=>iso(q.a)===d).sort((x,y)=>x.a-y.a);o[p.id||p.a]=dia(d)+(m.length>1?', paso '+(m.indexOf(p)+1):'')});return o}
const ficha=s=>nf(s.len/1000,1)+' km · '+nf(s.g)+' m · '+nf(s.g/s.len*100,1)+' %';
const cifras=p=>[p.w!=null&&nf(p.w)+' W',p.hr!=null&&nf(p.hr)+' ppm',p.vam!=null&&'VAM '+nf(p.vam),p.kj!=null&&nf(p.kj)+' kJ antes'].filter(Boolean).join(' · ');
const avisos=(p,len)=>(p.fl?'<p class="sc-av">Esfuerzo desigual: del km '+nf(p.fl.q*len/5000,1)+' al '+nf((p.fl.q+1)*len/5000,1)+' fuiste a '+nf(p.fl.w)+' W.</p>':'')+(p.stop>3?'<p class="sc-av">Incluye '+nf(p.stop)+' s parado.</p>':'');

/* ===================== vista ===================== */
/* «Sectores» como cuarta opción de Análisis, sin tocar aff-nav.js ni aff-temporada.js */
const box=document.createElement('div');box.id='sectores';p6.appendChild(box);
AFFNAV.groups.forEach(g=>g.tabs.forEach(t=>{if(t.l==='Análisis'&&t.sub&&!t.sub.some(x=>x.v==='sectores'))t.sub.push({n:6,v:'sectores'})}));
function boton(){document.querySelectorAll('#p3>.tm-seg,#p6>.tm-seg').forEach(d=>{if(d.querySelector('[data-v="sectores"]'))return;
 const b=document.createElement('button');b.type='button';b.dataset.n='6';b.dataset.v='sectores';b.setAttribute('aria-pressed','false');b.textContent='Sectores';d.appendChild(b)})}
boton();
let V={t:'lista'},R=null,ACT=null,sel=[],MSG='',mal=false,vuelta=0,CERO=false;
const visible=()=>{const s=AFFNAV.state();return s.n===6&&s.vista==='sectores'};
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n!==6)return;const on=d.v==='sectores',era=p6.classList.contains('sc-on');p6.classList.toggle('sc-on',on);if(!on&&era){MSG='';mal=false}if(on&&(!era||!box.firstChild||V.t==='lista'))pinta()});
/* tocar «Sectores» en el selector vuelve a la lista */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tm-seg [data-v="sectores"]');if(b&&V.t!=='lista'){ir({t:'lista'})}},true);
const di=(t,m)=>{MSG=t||'';mal=!!m;const e=$('scMsg');if(e){e.textContent=MSG;e.className='sc-m'+(mal?' sc-mal':'')}};
function ir(v,m){V=v;sel=[];MSG=m||'';mal=false;if(visible()){pinta();try{scrollTo(0,0)}catch(e){}}}
const cab=(t,s,a)=>'<div class="sc-cab"><button type="button" class="sc-b sc-at" data-sc="atras">‹ '+a+'</button><h2>'+t+'</h2>'+(s?'<p class="sc-n">'+s+'</p>':'')+'</div>';
const msg=()=>'<p id="scMsg" class="sc-m'+(mal?' sc-mal':'')+'" role="status">'+esc(MSG)+'</p>';
const fit=t=>'<label class="sc-b sc-file">'+t+'<input type="file" accept=".fit,.zip,.gz,application/octet-stream,application/zip" data-sc-fit></label>';
const PINTA={lista,sec,sal,nuevo,elige};
function pinta(){try{PINTA[V.t]()}catch(e){console.error('AFFSEC',e);if(V.t!=='lista'){V={t:'lista'};lista();di('No se ha podido mostrar esa pantalla.',1)}}}

function lista(){const o=lee(),S=sectores(o);let n=0;
 const h=S.map(s=>{const P=pasosDe(o,s.id),u=P.slice().sort((a,b)=>b.a-a.a)[0];n+=P.length;
  return'<button type="button" class="sc-s" data-sc="sec" data-id="'+s.id+'"><span class="sc-r"><b>'+esc(s.n)+'</b><strong>'+(P[0]?tm(P[0].T):'—')+'</strong></span><span class="sc-r sc-n"><span>'+ficha(s)+'</span>'+(P[0]?'<span class="sc-tag">Mejor: '+dia(iso(P[0].a))+'</span>':'')+'</span><span class="sc-n">'+(u?'Último: '+dia(iso(u.a))+', '+tm(u.T)+' · ':'')+P.length+(P.length===1?' paso':' pasos')+' ›</span></button>'}).join('');
 box.innerHTML='<section class="card sc-c"><h2>Mis sectores</h2>'+(S.length?'<p class="sc-n">'+S.length+(S.length===1?' guardado':' guardados')+' · '+n+(n===1?' paso':' pasos')+'</p>'+h:'<p class="sc-n">Aún no hay ninguno. Abre una salida, elige una de sus subidas y guárdala.</p>')+'</section>'
 +'<section class="card sc-c"><h2>Añadir un paso o un sector</h2>'+msg()+'<button type="button" class="sc-b sc-p" data-sc="hoy">Buscar la salida de hoy</button>'+(window.AFFRUTAS?'<button type="button" class="sc-b" data-sc="mapa">Crear en el mapa</button>':'')+'<p class="sc-n">Para otro día, abre la salida en Calendario y pulsa «Sectores». Solo se descarga el GPS de esa salida.</p><div class="sc-fila"><button type="button" class="sc-b" data-sc="cal">Ir a Calendario</button>'+fit('Cargar un FIT')+'</div></section>'}

/* ---------- una salida ---------- */
const CICLO={Ride:1,GravelRide:1,MountainBikeRide:1,EBikeRide:1};
const clave=()=>'<label class="sc-n" for="scKey">Clave de la API de Intervals (Settings › Developer Settings). Queda cifrada en este dispositivo y sirve también para enviar sesiones.</label><input type="password" id="scKey" autocomplete="off" spellcheck="false"><button type="button" class="sc-b sc-p" data-sc="clave">Guardar y seguir</button>';
function api(){if(!window.AFFENVIAR||!AFFENVIAR.leer)throw Error('Falta el módulo de conexión con Intervals.');return AFFENVIAR}
function fallo(e){if(e&&e.sinClave){V.clave=1;pinta();return}pinta();di(e&&e.message||'No se ha podido leer la salida.',1)}
async function traer(act){const k=++vuelta;R=null;ACT=act;V={t:'sal',de:V.de};MSG='';if(visible())pinta();di('Pidiendo el recorrido a Intervals…');
 try{if(!act.id||!act.ini){
   const L=await api().leer('/activities?oldest='+act.f+'&newest='+act.f),B=(L||[]).filter(x=>CICLO[x.type]&&!x.trainer),
    c=B.filter(x=>act.s==null||Math.abs((+x.moving_time||0)-act.s)<=2),x=(c.length?c:B.length===1?B:[])[0];
   if(k!==vuelta)return;if(!x)throw Error('No encuentro en Intervals una salida al aire libre que coincida con esta.');
   Object.assign(act,{id:x.id,ini:x.start_date_local,n:x.name})}
  const s=await api().leer('/activity/'+encodeURIComponent(act.id)+'/streams.json?types=time,distance,latlng,altitude,watts,heartrate,cadence,temp');
  if(k!==vuelta)return;R=M.deIntervals(s,act);MSG='';if(visible())pinta()}
 catch(e){if(k===vuelta&&V.t==='sal')fallo(e)}}
async function deHoy(){const k=++vuelta;di('Preguntando a Intervals…');
 try{const L=await api().leer('/activities?oldest='+hoy()+'&newest='+hoy()),B=(L||[]).filter(x=>CICLO[x.type]&&!x.trainer);
  if(k!==vuelta)return;if(!B.length)return di('Intervals aún no tiene ninguna salida al aire libre de hoy.');
  const A=B.map(x=>({id:x.id,ini:x.start_date_local,f:hoy(),s:x.moving_time,n:x.name}));V.de=0;
  if(A.length===1)traer(A[0]);else ir({t:'elige',A})}
 catch(e){if(k!==vuelta)return;if(e&&e.sinClave)V={t:'lista',clave:1,hoy:1};if(e&&e.sinClave)pideClave();else di(e.message,1)}}
function pideClave(){box.innerHTML='<section class="card sc-c">'+cab('Conexión con Intervals','','Volver')+msg()+clave()+'</section>'}
function elige(){box.innerHTML='<section class="card sc-c">'+cab('Salidas de hoy','','Sectores')+V.A.map((a,i)=>'<button type="button" class="sc-s" data-sc="una" data-i="'+i+'"><b>'+esc(a.n)+'</b><span class="sc-n">'+String(a.ini).slice(11,16)+' · '+tm(+a.s||0)+'</span></button>').join('')+'</section>'}
const COL=['#257de0','#1F7A5C','#C94A7A','#6B5BC4','#B58A0F'];
function sal(){const f=R?iso(R.ini):ACT&&ACT.f,at=V.de===7?'Calendario':'Sectores';
 if(V.clave){box.innerHTML='<section class="card sc-c">'+cab('Conexión con Intervals','',at)+msg()+clave()+'</section>';return}
 if(!R){box.innerHTML='<section class="card sc-c">'+cab(f?'Salida del '+dia(f):'Salida','',at)+msg()+'<p class="sc-n">Si Intervals no la entrega, puedes cargar su FIT: Garmin Connect web › actividad › rueda dentada › «Exportar archivo original».</p>'+fit('Cargar el FIT')+'</section>';return}
 const o=lee(),S=sectores(o);V.N=[];const T=[];
 S.forEach((s,k)=>{const P=busca(R,s),c=COL[k%COL.length];P.forEach((p,i)=>{const g=pasosDe(o,s.id).filter(q=>Math.abs(q.a-p.a)>=120),b=g[0]?g[0].T:null,ya=!!yaEsta(o,p);if(!ya)V.N.push(p);
  T.push({c,p,h:'<div class="sc-s"><span class="sc-r"><b><i style="background:'+c+'"></i>'+esc(s.n)+'</b><strong>'+tm(p.T)+'</strong></span><span class="sc-n">'+(P.length>1?'Paso '+(i+1)+' · ':'')+cifras(p)+'</span><span class="sc-n">'+(b==null?'Primer día en este sector':p.T<b?'Mejor marca por '+nf(Math.max(1,b-p.T))+' s':'+'+nf(p.T-b)+' s sobre tu mejor')+(ya?' · Guardado':'')+'</span>'+avisos(p,s.len)+'</div>'})})});
 V.C=M.climbs(R);
 box.innerHTML='<section class="card sc-c">'+cab('Salida del '+dia(f),nf(R.d[R.n-1]/1000,1)+' km'+(ACT&&ACT.n&&!R.fit?' · '+esc(ACT.n):''),at)+msg()+'<svg id="scMap" role="img" aria-label="Recorrido de la salida, con los sectores y las subidas"></svg><svg id="scPer" role="img" aria-label="Perfil de altitud"></svg>'
 +(S.length?'<p class="sc-n">'+(T.length?T.length===1?'1 paso por tus sectores':T.length+' pasos por tus sectores':'Esta salida no pasa por ninguno de tus sectores.')+'</p>':'')+T.map(x=>x.h).join('')
 +(V.N.length?'<button type="button" class="sc-b sc-p" data-sc="guarda">Guardar '+(V.N.length===1?'el paso':'los '+V.N.length+' pasos')+'</button>':'')+'</section>'
 +'<section class="card sc-c"><h2>Subidas</h2>'+(V.C.length?V.C.map((c,k)=>{const x=M.stats(R,M.idx(R.d,c.a),M.idx(R.d,c.b));return'<div class="sc-s"><span class="sc-r"><b>'+(k+1)+' · km '+nf(c.a/1000,1)+'</b><strong>'+tm(x.t)+'</strong></span><span class="sc-n">'+nf(x.L/1000,1)+' km · '+nf(x.g)+' m · '+nf(x.g/x.L*100,1)+' %</span><span class="sc-n">'+cifras({w:x.w,hr:x.hr,vam:x.vam,kj:x.w==null?null:x.kj})+'</span><button type="button" class="sc-b" data-sc="crea" data-i="'+k+'">Crear sector</button></div>'}).join(''):'<p class="sc-n">No hay subidas de al menos 1 km, 100 m y 3 % de media.</p>')+'<button type="button" class="sc-b" data-sc="crea" data-i="-1">Crear sector en otro tramo</button></section>';
 mapa($('scMap'),R,T.map(x=>({a:x.p.da,b:x.p.db,c:x.c})),V.C);perfil($('scPer'),R,T.map(x=>({a:x.p.da,b:x.p.db,c:x.c})),V.C)}

/* ---------- crear ---------- */
function nuevo(){if(!R)return ir({t:'lista'});
 const st=(k,t)=>'<div class="sc-st"><button type="button" class="sc-b" data-sc="mv" data-k="'+k+'" data-q="-100" aria-label="'+t+', 100 m antes">−</button><div><b id="sc_'+k+'"></b><span class="sc-n">'+t+'</span></div><button type="button" class="sc-b" data-sc="mv" data-k="'+k+'" data-q="100" aria-label="'+t+', 100 m después">+</button></div>';
 box.innerHTML='<section class="card sc-c">'+cab('Nuevo sector','','Salida')+'<svg id="scMap" role="img" aria-label="Recorrido con el sector marcado"></svg><svg id="scPer" role="img" aria-label="Perfil con el sector marcado"></svg>'+st('a','Inicio')+st('b','Final')+'<p id="scRe" class="sc-re"></p><p class="sc-n">Elige un inicio y un final por los que pases siempre: si un día das la vuelta antes, ese paso no cuenta.</p><label class="sc-n" for="scNom">Nombre</label><input type="text" id="scNom" maxlength="60" autocomplete="off">'+msg()+'<button type="button" class="sc-b sc-p" data-sc="ok">Guardar sector y sus pasos de esta salida</button></section>';
 $('scNom').value=V.n||'';$('scNom').oninput=e=>{V.n=e.target.value};tramo()}
function tramo(){const x=M.stats(R,M.idx(R.d,V.a),M.idx(R.d,V.b)),c=[{a:V.a,b:V.b,c:COL[0]}];mapa($('scMap'),R,c,[]);perfil($('scPer'),R,c,[]);
 $('sc_a').textContent='km '+nf(V.a/1000,1);$('sc_b').textContent='km '+nf(V.b/1000,1);$('scRe').textContent=nf(x.L/1000,2)+' km · '+nf(x.g)+' m · '+nf(x.g/x.L*100,1)+' % · '+tm(x.t)}
function lim(a,b){const L=R.d[R.n-1];return a<500||b>L-500?'Los primeros y últimos 500 m de la salida no se usan.':b-a<500?'El sector debe medir al menos 500 m.':''}

/* ---------- historial y comparación ---------- */
function sec(){const o=lee(),s=sectores(o).find(x=>x.id===V.id);if(!s)return ir({t:'lista'});const P=pasosDe(o,s.id),N=nombres(P);
 sel=sel.filter(k=>P.some(p=>p.id===k));if(!CERO&&P.length>1&&!sel.length){const u=P.slice().sort((a,b)=>b.a-a.a)[0];sel=[P[0].id,(u===P[0]?P[1]:u).id]}CERO=false;
 box.innerHTML='<section class="card sc-c">'+cab(esc(s.n),ficha(s),'Sectores')+msg()+(P.length>1?'<p class="sc-n">Del mejor al peor tiempo. Marca dos para compararlos.</p>':'')
 +(P.length?P.map((p,i)=>{const k=sel.indexOf(p.id);return'<div class="sc-h"><button type="button" class="sc-m1" data-sc="marca" data-id="'+esc(p.id)+'" aria-pressed="'+(k>=0)+'"><i class="sc-ck'+(k===0?' A':k===1?' B':'')+'"></i><span class="sc-r"><b>'+N[p.id]+(i===0&&P.length>1?' <span class="sc-tag">Mejor</span>':'')+'</b><strong>'+tm(p.T)+'</strong></span><span class="sc-n">'+(i?'+'+nf(p.T-P[0].T)+' s · ':'')+cifras(p)+'</span></button>'+avisos(p,s.len)+'</div>'}).join(''):'<p class="sc-n">Sin pasos guardados. Abre una salida que pase por aquí y guárdalos.</p>')+'</section>'
 +(P.length>1?'<section class="card sc-c" id="scCmp"></section>':'')
 +'<section class="card sc-c"><h2>Ajustes del sector</h2><label class="sc-n" for="scRen">Nombre</label><input type="text" id="scRen" maxlength="60" autocomplete="off"><div class="sc-fila"><button type="button" class="sc-b" data-sc="ren">Cambiar nombre</button>'+(sel.length===1||P.length===1?'<button type="button" class="sc-b" data-sc="bp">Borrar el paso marcado</button>':'')+'<button type="button" class="sc-b" data-sc="bs">Borrar sector</button></div>'+(P.length>1&&sel.length!==1?'<p class="sc-n">Para borrar un paso, deja marcado solo ese.</p>':'')+'</section>';
 $('scRen').value=s.n;if(P.length>1)compara(s,P,N)}
function compara(s,P,N){const el=$('scCmp'),a=P.find(p=>p.id===sel[0]),b=P.find(p=>p.id===sel[1]);
 if(!a||!b){el.innerHTML='<h2>Comparación</h2><p class="sc-n">Marca dos pasos del historial.</p>';return}
 const f=[['Tiempo',tm(a.T),tm(b.T)],['Potencia, W',nf(a.w),nf(b.w)],['Pulso medio',nf(a.hr),nf(b.hr)],['Pulso máximo',nf(a.hm),nf(b.hm)],['W por pulsación',nf(a.wh,2),nf(b.wh,2)],['Cadencia',nf(a.cad),nf(b.cad)],['VAM, m/h',nf(a.vam),nf(b.vam)],['kJ antes',nf(a.kj),nf(b.kj)],['Temperatura, °C',nf(a.tmp),nf(b.tmp)]];
 const casi=a.w&&b.w&&Math.abs(b.w/a.w-1)<.02&&Math.abs(b.T/a.T-1)>.02&&!a.fl&&!b.fl&&!(a.stop>3)&&!(b.stop>3);
 el.innerHTML='<h2>Comparación</h2><table class="sc-t"><thead><tr><th></th><th><i class="A"></i>'+N[a.id]+'</th><th><i class="B"></i>'+N[b.id]+'</th></tr></thead><tbody>'+f.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</tbody></table>'
 +(casi?'<p class="sc-av">Casi los mismos vatios y tiempos distintos: pudo influir el viento, el peso, ir en grupo o el medidor. El tiempo solo no indica mejor forma.</p>':'')+(a.tmp!=null&&b.tmp!=null&&Math.abs(a.tmp-b.tmp)>=4?'<p class="sc-av">Hay '+nf(Math.abs(a.tmp-b.tmp))+' °C de diferencia. El calor sube el pulso.</p>':'')
 +[['w','Potencia, W'],['hr','Pulso'],['dt','Ventaja de '+N[a.id]+', en segundos']].map(q=>'<h3>'+q[1]+'</h3><p class="sc-n" id="scl_'+q[0]+'"></p><svg id="scg_'+q[0]+'" role="img" aria-label="'+q[1]+' a lo largo del sector"></svg>').join('');
 linea('w',[a.cu.w,b.cu.w],s.len);linea('hr',[a.cu.hr,b.cu.hr],s.len);linea('dt',[b.cu.t.map((v,i)=>v-a.cu.t[i])],s.len)}

/* ===================== dibujos (norte arriba; sin los primeros y últimos 500 m) ===================== */
const ancho=el=>el.clientWidth||320,pon=(el,W,H,h)=>{el.setAttribute('viewBox','0 0 '+W+' '+H);el.style.height=H+'px';el.innerHTML=h};
function mapa(el,R,tr,C){const W=ancho(el),H=Math.min(400,Math.round(W*.86)),L=R.d[R.n-1],cut=L>3000?500:0,k=Math.cos(R.lat[0]/57.29578),P=[];
 for(let q=cut;q<=L-cut;q+=40){const i=M.idx(R.d,q);P.push([M.at(R.lon,i)*k,-M.at(R.lat,i),q])}
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,z=Math.min((W-50)/(w||1e-6),(H-54)/(h||1e-6)),ox=(W-w*z)/2,oy=(H-h*z)/2-8,pt=p=>[ox+(p[0]-x0)*z,oy+(p[1]-y0)*z];
 const line=(a,c,s)=>'<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+c+'" stroke-width="'+s+'" points="'+a.map(p=>pt(p).map(v=>v.toFixed(1)).join()).join(' ')+'"/>',cor=c=>P.filter(p=>p[2]>=c.a&&p[2]<=c.b);
 let o=line(P,'#b9b5c6',2.5),lab='';const us=[];
 C.forEach(c=>{const a=cor(c);if(a.length>1)o+=line(a,'#7d788f',3.5)});tr.forEach(c=>{const a=cor(c);if(a.length>1)o+=line(a,c.c,6)});
 C.forEach((c,n)=>{const a=cor(c);if(a.length<2)return;let m=null;for(const f of[.5,.75,.25,.9,.1])for(const[dx,dy]of[[20,0],[-20,0],[0,20],[0,-20]]){const p=pt(a[Math.floor((a.length-1)*f)]),q=[Math.max(14,Math.min(W-14,p[0]+dx)),Math.max(14,Math.min(H-34,p[1]+dy))],e=Math.min(99,...us.map(u=>Math.hypot(u[0]-q[0],u[1]-q[1])));if(!m||e>m.e+8)m={e,q}}
  us.push(m.q);lab+='<circle cx="'+m.q[0]+'" cy="'+m.q[1]+'" r="12" fill="#fff" stroke="#62626E" stroke-width="1.5"/><text x="'+m.q[0]+'" y="'+(m.q[1]+4.5)+'" text-anchor="middle" class="sc-num">'+(n+1)+'</text>'});
 const u=[.5,1,2,5,10].find(v=>v/111.32*z>45)||20,s=u/111.32*z;
 pon(el,W,H,o+lab+'<path d="M12 '+(H-5)+'h'+s.toFixed(1)+'" stroke="#14141A" stroke-width="2.5"/><text x="'+(12+s/2)+'" y="'+(H-11)+'" text-anchor="middle">'+nf(u,u<1?1:0)+' km</text>')}
function perfil(el,R,tr,C){if(!R.hasAlt){el.style.display='none';return}const W=ancho(el),H=126,L=R.d[R.n-1],P=[];for(let k=0;k<=200;k++)P.push(M.at(R.alt,M.idx(R.d,L*k/200)));
 const lo=Math.min(...P),hi=Math.max(...P),y=v=>108-(v-lo)/((hi-lo)||1)*86,x=q=>q/L*W,ar=c=>{const o=[];for(let k=0;k<=60;k++){const q=c.a+(c.b-c.a)*k/60;o.push(x(q).toFixed(1)+' '+y(M.at(R.alt,M.idx(R.d,q))).toFixed(1))}return'<path fill="'+c.c+'" d="M'+x(c.a).toFixed(1)+' 108L'+o.join('L')+'L'+x(c.b).toFixed(1)+' 108Z"/>'};
 pon(el,W,H,'<path fill="#dcd8e6" d="M0 108L'+P.map((v,k)=>(k/200*W).toFixed(1)+' '+y(v).toFixed(1)).join('L')+'L'+W+' 108Z"/>'+tr.map(ar).join('')+C.map((c,n)=>'<text x="'+Math.min(W-6,x(c.b))+'" y="'+(y(M.at(R.alt,M.idx(R.d,c.b)))-5)+'" text-anchor="middle" class="sc-num">'+(n+1)+'</text>').join('')+'<text x="0" y="123">km 0</text><text x="'+W+'" y="123" text-anchor="end">'+nf(L/1000,1)+'</text>')}
function linea(k,Y,len){const el=$('scg_'+k),pie=$('scl_'+k),W=ancho(el),H=146,al=Y.flat().filter(v=>v!=null);if(!al.length){pie.textContent='Sin dato';el.style.display='none';return}
 let lo=Math.min(...al),hi=Math.max(...al);if(k==='dt'){lo=Math.min(0,lo);hi=Math.max(0,hi)}const st=[1,2,5,10,20,25,50,100,200].find(s=>(hi-lo)/s<=4)||500;lo=Math.floor(lo/st)*st;hi=Math.max(lo+st,Math.ceil(hi/st)*st);
 const x0=34,x=i=>x0+i/100*(W-x0-6),y=v=>8+(hi-v)/(hi-lo)*110,c=Y.length>1?['#257de0','#f47230']:['#14141A'];let o='';
 for(let v=lo;v<=hi+1e-9;v+=st)o+='<path d="M'+x0+' '+y(v)+'H'+W+'" stroke="'+(v===0&&k==='dt'?'#8b8898':'#E3E0EE')+'"/><text x="'+(x0-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+nf(v)+'</text>';
 for(let q=0;q<=len/1000;q+=len>12000?5:len>6000?2:1)o+='<text x="'+x(q*1e5/len)+'" y="'+(H-6)+'" text-anchor="'+(q?'middle':'start')+'">'+q+(q?'':' km')+'</text>';
 Y.forEach((s,n)=>{let p='',on=0;s.forEach((v,i)=>{if(v==null){on=0;return}p+=(on?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);on=1});o+='<path fill="none" stroke-width="2" stroke-linejoin="round" stroke="'+c[n]+'" d="'+p+'"/>'});
 pon(el,W,H,o+'<path class="sc-cur" stroke="#14141A" stroke-dasharray="3 3" d=""/>');
 pie.textContent=k==='dt'?'Por encima de 0, va por delante. Toca para ver valores.':'Media de 30 s. Toca para ver valores.';
 el.onpointermove=el.onpointerdown=e=>{const b=el.getBoundingClientRect(),i=Math.max(0,Math.min(100,Math.round((e.clientX-b.left-x0)/(W-x0-6)*100)));el.querySelector('.sc-cur').setAttribute('d','M'+x(i)+' 8V118');pie.textContent='km '+nf(i*len/1e5,1)+': '+Y.map(s=>nf(s[i])).join(' y ')}}

/* ===================== acciones ===================== */
function dos(b){if(b.dataset.ok)return true;const t=b.textContent;b.dataset.ok='1';b.textContent='Toca otra vez para borrar';setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=t}},3000);return false}
const NOG='No se ha podido guardar en este dispositivo.';
const HAZ={
 atras(){if(V.t==='nuevo')ir({t:'sal',de:V.de});else if(V.t==='sal'&&V.de===7){vuelta++;MSG='';V={t:'lista'};AFFNAV.view(7,'mes')}else{vuelta++;ir({t:'lista'})}},
 sec(b){ir({t:'sec',id:b.dataset.id})},mapa(){AFFRUTAS.crear({modo:'sector',ret:{tipo:'sectores'}})},cal(){AFFNAV.view(7,'mes')},hoy(){deHoy()},una(b){traer(V.A[+b.dataset.i])},
 async clave(b){const v=$('scKey').value;b.disabled=true;di('Comprobando la clave…');try{await api().ponerClave(v);if(V.hoy){V={t:'lista'};lista();deHoy()}else traer(ACT)}catch(e){b.disabled=false;di(e.message,1)}},
 guarda(){const o=lee();mete(o,V.N);if(!guarda(o))return di(NOG,1);const n=V.N.length;pinta();di(n===1?'Paso guardado.':n+' pasos guardados.')},
 crea(b){const i=+b.dataset.i,L=R.d[R.n-1],c=i<0?{a:L*.4,b:L*.4+3000}:V.C[i],a=Math.max(500,c.a),z=Math.min(L-500,c.b);if(lim(a,z))return di('Esta salida es demasiado corta para crear un sector ahí.',1);ir({t:'nuevo',de:V.de,a,b:z,n:''})},
 mv(b){const k=b.dataset.k,v=V[k]+ +b.dataset.q,a=k==='a'?v:V.a,z=k==='b'?v:V.b,e=lim(a,z);if(e)return di(e,1);di('');V[k]=v;tramo()},
 ok(){const o=lee(),x=M.stats(R,M.idx(R.d,V.a),M.idx(R.d,V.b)),t=Date.now(),id=t.toString(36),s={n:(V.n||'').trim()||'Sector '+(sectores(o).length+1),len:Math.round(V.b-V.a),g:Math.round(x.g),tr:cod(M.track(R,V.a,V.b)),t};
  o.s[id]=s;const P=busca(R,Object.assign({id},s));mete(o,P);if(!guarda(o))return di(NOG,1);ir({t:'sec',id},'Sector guardado, con '+P.length+(P.length===1?' paso.':' pasos.'))},
 marca(b){const k=b.dataset.id,i=sel.indexOf(k);if(i>=0)sel.splice(i,1);else{if(sel.length>1)sel.pop();sel.push(k)}CERO=!sel.length;MSG='';const y=window.scrollY;pinta();window.scrollTo(0,y);const f=[...box.querySelectorAll('.sc-m1')].find(x=>x.dataset.id===k);if(f)f.focus({preventScroll:true})},
 ren(){const n=$('scRen').value.trim();if(!n)return di('Escribe un nombre.',1);const o=lee();o.s[V.id].n=n;o.s[V.id].t=Date.now();if(!guarda(o))return di(NOG,1);pinta();di('Nombre cambiado.')},
 bp(b){if(!dos(b))return;const o=lee(),k=sel[0]||(pasosDe(o,V.id)[0]||{}).id;if(!k)return;o.p[k]={t:Date.now(),del:1};if(!guarda(o))return di(NOG,1);sel=[];pinta();di('Paso borrado.')},
 bs(b){if(!dos(b))return;const o=lee(),t=Date.now();Object.keys(o.p).forEach(k=>{if(o.p[k].s===V.id)o.p[k]={t,del:1}});o.s[V.id]={t,del:1};if(!guarda(o))return di(NOG,1);ir({t:'lista'},'Sector borrado.')}};
box.addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(b&&HAZ[b.dataset.sc])HAZ[b.dataset.sc](b)});
box.addEventListener('change',async e=>{const i=e.target;if(!i.matches||!i.matches('[data-sc-fit]')||!i.files[0])return;const f=i.files[0],k=++vuelta;i.value='';di('Leyendo el archivo…');
 try{const B=await M.files(f),r=M.fit(B[0]);if(k!==vuelta)return;R=r;ACT={f:iso(r.ini)};ir({t:'sal',de:V.de})}catch(x){di(x.message||'No se puede leer el archivo.',1)}});

/* v259: alta de un sector trazado en el mapa o sacado de una ruta. pts = [[lat,lon,altitud],…] de A a B; empieza con 0 pasos. */
function alta(nombre,pts){
 const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot((pts[i][1]-pts[i-1][1])*Math.cos(pts[i][0]/57.29578)*111320,(pts[i][0]-pts[i-1][0])*110574));
 const len=d[d.length-1];if(!(len>=500))throw Error('El sector debe medir al menos 500 m.');
 const tr=M.track({d,lat:pts.map(p=>p[0]),lon:pts.map(p=>p[1])},0,len),o=lee(),m=(a,b)=>Math.hypot((b[1]-a[1])*Math.cos(a[0]/57.29578)*111320,(b[0]-a[0])*110574);
 const ya=sectores(o).find(s=>{const q=dec(s.tr);return Math.abs(s.len/len-1)<.05&&m(q[0],tr[0])<50&&m(q[q.length-1],tr[tr.length-1])<50});
 if(ya)return{id:ya.id,nuevo:false};
 const t=Date.now(),id=t.toString(36)+Math.random().toString(36).slice(2,5);
 o.s[id]={n:String(nombre||'').trim().slice(0,60)||'Sector '+(sectores(o).length+1),len:Math.round(len),g:Math.round(pts[pts.length-1][2]-pts[0][2]),tr:cod(tr),t};
 if(!guarda(o))throw Error(NOG);
 return{id,nuevo:true}}
/* desde Calendario: la salida i del día; su id sale de calendario.json y, si no está, se busca en Intervals ese día */
async function abrir(f,i){
 let a=null;try{a=(CLN.by[f]||[])[i]}catch(e){}
 V={t:'sal',de:7};R=null;ACT={f,s:a?a.s:null,n:a?a.n:''};MSG='';AFFNAV.go(6,'sectores');pinta();try{scrollTo(0,0)}catch(e){}
 const act=ACT;di('Pidiendo el recorrido a Intervals…');
 try{const j=await fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null),c=((j&&j.actividades)||[]).filter(x=>x.fecha===f&&x.id&&Math.abs((+x.segundos||0)-(+act.s||0))<=2);
  if(c.length===1)act.id=c[0].id}catch(e){}
 if(act!==ACT)return;
 /* la hora de inicio hace falta para no duplicar pasos y ordenar los del mismo día */
 if(act.id){try{const x=await api().leer('/activity/'+encodeURIComponent(act.id));if(act!==ACT)return;if(x&&x.start_date_local)act.ini=x.start_date_local}catch(e){if(act!==ACT)return;if(e&&e.sinClave)return fallo(e)}}
 traer(act)}
if(p7)p7.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sc-cal]');if(!b)return;const q=b.dataset.scCal.split('|');abrir(q[0],+q[1])});
let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0){w0=innerWidth;if(visible()&&(R||V.t==='sec')&&V.t!=='lista'&&!V.clave)pinta()}});
window.AFFSEC={version:'v259',key:KEY,motor:M,datos:lee,abrir,alta};
}catch(e){try{console.error('AFFSEC (aff-sectores.js)',e)}catch(x){}}})();
