/* AFF · aff-sectores.js (v268; v263, M16; nace en v248, M10) — Sectores propios: mapa y subidas de una salida, y comparación de los pasos por un mismo tramo.
   Bajo demanda: solo se pide a Intervals (en directo, solo lectura, AFFENVIAR.leer) la salida que eliges. No pasa por la Action ni por docs/datos.
   - Entradas: «Sectores» en una salida de Calendario › Mensual, «Buscar la salida de hoy» y, de reserva, el FIT.
   - Consulta: Temporada › Análisis › Sectores (página #p6, vista «sectores»).
   Un paso cuenta si pasa a menos de 30 m del inicio y del final, con el 90 % del trazado a menos de 40 m, en orden y con la longitud ±7 %.
   Si un mismo paso sale dos veces, queda el que más se ajusta a la longitud. Tiempo total, con paradas. «Mejor» = menor tiempo.
   Umbrales: criterio propio, probado con dos salidas reales.
   v263: lista con buscador, filtros y favoritos; perfil en barras de 500 m; gráficas de cada paso y comparación con el mejor o con otro.
   Altitud del sector: al (metros enteros en diferencias, puntos repartidos por igual) y ao (origen: «s» salida, «m» mapa o ruta). Manda sobre g.
   Si falta, se pide una vez a Valhalla /height (AFFRUTAS.altitudes) al abrir el sector. La altitud no sube t (ver mergeSect en aff-sync.js).
   v268: subidas de una salida, con la misma búsqueda del pie que Pacing (v267).
   Clave «aff-sectores-v1» = {v:1, s:{id:{n,len,g,tr,al,ao,f,t}}, p:{id:{s,a,act,T,L,w,hr,hm,cad,tmp,vam,kj,stop,fl,cu,t}}}; lo borrado queda {t,del:1}. En copia y sincronización.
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
 const close=()=>{let i=a,j=p;while(j-i>5&&gr(i,i+5)<CL.trim)i++;while(j-i>5&&gr(j-5,j)<CL.trim)j--;
  const ok=q=>{const l=x[j]-x[q],g=s[j]-s[q];return l>=CL.len&&g>=CL.gain&&g/l>=CL.avg};
  if(!ok(i)){let b=-1;for(let q=i+1;q+5<j;q++)if(ok(q)&&gr(q,q+5)>=CL.trim&&(b<0||s[q]<s[b]))b=q;if(b>=0)i=b}
  const l=x[j]-x[i],g=s[j]-s[i];if(l>=CL.len&&g>=CL.gain&&g/l>=CL.avg)out.push({a:x[i],b:x[j]})};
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
/* altitud entre las distancias a y b: tantos puntos como el trazado de un sector de longitud len */
function altura(d,alt,a,b,len){const n=Math.max(2,Math.round(len/20)),o=[];for(let k=0;k<=n;k++)o.push(Math.round(at(alt,idx(d,a+(b-a)*k/n))));return o}
/* perfil del sector: altitud suavizada (±50 m, sin mover los extremos), relativa al inicio, y barras de 500 m.
   La suma de las barras es exactamente el desnivel neto. Un resto de menos de 50 m se une a la barra anterior. */
function perfilDe(h,len){const n=h.length-1,paso=len/n,k=Math.max(1,Math.round(50/paso)),
  y=h.map((v,i)=>{const q=Math.min(k,i,n-i);let t=0;for(let j=i-q;j<=i+q;j++)t+=h[j];return t/(2*q+1)-h[0]}),
  en=m=>at(y,m/paso),B=[];
 for(let a=0;a<len-1e-6;){let b=Math.min(len,a+500);if(len-b<50)b=len;const m=en(b)-en(a);B.push({a,b,m,p:Math.round(m/(b-a)*1000)/10});a=b}
 return{y,paso,len,B,en,g:y[n],lo:Math.min(0,...y),hi:Math.max(...y)}}
return{fit,files,deIntervals,climbs,track,match,stats,curva,at,idx,altura,perfilDe,REG}})();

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
const codA=h=>h.map((v,i)=>i?v-h[i-1]:v),decA=c=>{let a=0;return c.map(v=>a+=v)};
const conAlt=s=>Array.isArray(s.al)&&s.al.length>2;
/* una sola cifra de desnivel: la del perfil si lo hay; si no, la guardada al crear el sector */
const desn=s=>conAlt(s)?decA(s.al)[s.al.length-1]-s.al[0]:s.g;
/* pone la altitud sin subir t; la de una salida sustituye a la del mapa, nunca al revés */
function ponAlt(o,id,h,ao){const s=o.s[id];if(!s||s.del||(conAlt(s)&&(s.ao==='s'||ao!=='s')))return false;s.al=codA(h);s.ao=ao;return true}
/* nombres: orden y búsqueda sin distinguir tildes ni mayúsculas (la ñ sí cuenta) */
const llano=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').normalize('NFC').toLocaleLowerCase('es');
const porNombre=(a,b)=>a.n.localeCompare(b.n,'es',{sensitivity:'base',numeric:true})||(a.id<b.id?-1:1);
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
const ficha=s=>{const g=desn(s);return nf(s.len/1000,1)+' km · '+nf(g)+' m · '+nf(g/s.len*100,1)+' %'};
const corta=s=>nf(s.len/1000,1)+' km · '+nf(desn(s)/s.len*100,1)+' %';
const cifras=p=>[p.w!=null&&nf(p.w)+' W',p.hr!=null&&nf(p.hr)+' ppm',p.vam!=null&&'VAM '+nf(p.vam),p.kj!=null&&nf(p.kj)+' kJ antes'].filter(Boolean).join(' · ');
const avisos=(p,len)=>(p.fl?'<p class="sc-av">Esfuerzo desigual: del km '+nf(p.fl.q*len/5000,1)+' al '+nf((p.fl.q+1)*len/5000,1)+' fuiste a '+nf(p.fl.w)+' W.</p>':'')+(p.stop>3?'<p class="sc-av">Incluye '+nf(p.stop)+' s parado.</p>':'');

/* ===================== vista ===================== */
/* «Sectores» como cuarta opción de Análisis, sin tocar aff-nav.js ni aff-temporada.js */
const box=document.createElement('div');box.id='sectores';p6.appendChild(box);
AFFNAV.groups.forEach(g=>g.tabs.forEach(t=>{if(t.l==='Análisis'&&t.sub&&!t.sub.some(x=>x.v==='sectores'))t.sub.push({n:6,v:'sectores'})}));
function boton(){document.querySelectorAll('#p3>.tm-seg,#p6>.tm-seg').forEach(d=>{if(d.querySelector('[data-v="sectores"]'))return;
 const b=document.createElement('button');b.type='button';b.dataset.n='6';b.dataset.v='sectores';b.setAttribute('aria-pressed','false');b.textContent='Sectores';d.appendChild(b)})}
boton();
let V={t:'lista'},R=null,ACT=null,MSG='',mal=false,vuelta=0;
/* la lista recuerda búsqueda, filtro y posición; ALT = petición de altitud por sector ('' pidiendo; texto = fallo) */
const L={q:'',f:'todos',y:0},ALT={};
const visible=()=>{const s=AFFNAV.state();return s.n===6&&s.vista==='sectores'};
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n!==6)return;const on=d.v==='sectores',era=p6.classList.contains('sc-on');p6.classList.toggle('sc-on',on);if(!on&&era){MSG='';mal=false}if(on&&(!era||!box.firstChild||V.t==='lista')){if(V.t==='lista'&&document.activeElement===$('scQ')&&$('scQ'))filas();else pinta()}});
/* tocar «Sectores» en el selector vuelve a la lista */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tm-seg [data-v="sectores"]');if(b&&V.t!=='lista'){ir({t:'lista'})}},true);
const di=(t,m)=>{MSG=t||'';mal=!!m;const e=$('scMsg');if(e){e.textContent=MSG;e.className='sc-m'+(mal?' sc-mal':'')}};
function ir(v,m){V=v;MSG=m||'';mal=false;if(visible()){pinta();try{scrollTo(0,0)}catch(e){}}}
const cab=(t,s,a)=>'<div class="sc-cab"><button type="button" class="sc-b sc-at" data-sc="atras">‹ '+a+'</button><h2>'+t+'</h2>'+(s?'<p class="sc-n">'+s+'</p>':'')+'</div>';
const msg=()=>'<p id="scMsg" class="sc-m'+(mal?' sc-mal':'')+'" role="status">'+esc(MSG)+'</p>';
const fit=t=>'<label class="sc-b sc-file">'+t+'<input type="file" accept=".fit,.zip,.gz,application/octet-stream,application/zip" data-sc-fit></label>';
const PINTA={lista,sec,paso,otro,sal,nuevo,elige};
function pinta(){try{PINTA[V.t]()}catch(e){console.error('AFFSEC',e);if(V.t!=='lista'){V={t:'lista'};lista();di('No se ha podido mostrar esa pantalla.',1)}}}

/* ---------- lista ---------- */
const PAP='🗑️';
const estrella=(s,id)=>'<button type="button" class="sc-fav" data-sc="fav" data-id="'+esc(id)+'" aria-pressed="'+!!s.f+'" aria-label="'+(s.f?'Quitar de favoritos ':'Marcar como favorito ')+esc(s.n)+'">'+(s.f?'★':'☆')+'</button>';
const LUPA='<svg class="sc-lupa" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.7 12.7 17 17"/></svg>';
function lista(){const o=lee(),n=sectores(o).length;
 const chip=(k,t)=>'<button type="button" class="sc-chip" data-sc="filtro" data-f="'+k+'" aria-pressed="'+(L.f===k)+'">'+t+'</button>';
 box.innerHTML='<section class="card sc-c"><h2>Mis sectores</h2>'+(n?'<div class="sc-q">'+LUPA+'<input type="text" id="scQ" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Buscar un sector" aria-label="Buscar un sector"><button type="button" id="scX" data-sc="limpia" aria-label="Limpiar la búsqueda">×</button></div><div class="sc-chips" role="group" aria-label="Filtro">'+chip('todos','Todos')+chip('fav','★ Favoritos')+chip('pasos','Con pasos')+'</div><p id="scCnt" class="sc-n" role="status"></p><div id="scL" class="sc-l"></div><p id="scBo" class="sc-n" role="alert" hidden>Se borran el sector y sus pasos guardados.</p>':'<p class="sc-n">Aún no hay ninguno. Abre una salida, elige una de sus subidas y guárdala.</p>')+'</section>'
 +'<section class="card sc-c"><h2>Añadir un paso o un sector</h2>'+msg()+(window.AFFIB?'<div class="ib-bot">'+AFFIB.red('data-sc="hoy"','lupa','Salida hoy','g')+(window.AFFRUTAS?AFFIB.red('data-sc="mapa"','map','En el mapa','y'):'')+AFFIB.red('data-sc="cal"','cal','Calendario','l')
 +'<label class="ib-red ib-a sc-file" tabindex="-1"><i class="ib-i">'+AFFIB.ico('sube')+'</i><span data-ib>Cargar FIT</span><input type="file" accept=".fit,.zip,.gz,application/octet-stream,application/zip" data-sc-fit></label></div>'
 +'<p class="sc-n">Para otro día, abre la salida en Calendario y pulsa «Sectores». Solo se descarga el GPS de esa salida.</p></section>'
 :'<button type="button" class="sc-b sc-p" data-sc="hoy">Buscar la salida de hoy</button>'+(window.AFFRUTAS?'<button type="button" class="sc-b" data-sc="mapa">Crear en el mapa</button>':'')+'<p class="sc-n">Para otro día, abre la salida en Calendario y pulsa «Sectores». Solo se descarga el GPS de esa salida.</p><div class="sc-fila"><button type="button" class="sc-b" data-sc="cal">Ir a Calendario</button>'+fit('Cargar un FIT')+'</div></section>');
 if(!n)return;const q=$('scQ');q.value=L.q;q.oninput=()=>{L.q=q.value;L.y=0;filas()};filas()}
/* solo redibuja las filas: el campo de búsqueda no se toca y el teclado sigue abierto */
function filas(){const el=$('scL');if(!el)return;const o=lee(),S=sectores(o).sort(porNombre),q=llano(L.q.trim()),y=L.y;
 const F=S.map(s=>({s,P:pasosDe(o,s.id)})).filter(x=>llano(x.s.n).includes(q)&&(L.f==='todos'||(L.f==='fav'?x.s.f:x.P.length)));
 $('scX').hidden=!L.q;$('scBo').hidden=true;
 $('scCnt').textContent=F.length===S.length&&L.f==='todos'&&!q?S.length+(S.length===1?' sector':' sectores, de la A a la Z'):F.length+' de '+S.length+(S.length===1?' sector':' sectores');
 el.innerHTML=F.map(x=>'<div class="sc-fi">'+estrella(x.s,x.s.id)+'<button type="button" class="sc-ab" data-sc="sec" data-id="'+esc(x.s.id)+'"><span><b>'+esc(x.s.n)+'</b><span class="sc-n">'+corta(x.s)+'</span></span><strong>'+(x.P[0]?tm(x.P[0].T):'—')+'</strong></button><button type="button" class="sc-del" data-sc="bs" data-id="'+esc(x.s.id)+'" aria-label="Eliminar '+esc(x.s.n)+'">'+PAP+'</button></div>').join('')
  ||'<p class="sc-n sc-nada">'+(q?'Ningún sector coincide con la búsqueda.':L.f==='fav'?'Aún no tienes favoritos. Toca la estrella de un sector.':'Ningún sector tiene pasos guardados.')+'</p>';
 alto(el);el.scrollTop=y;el.onscroll=()=>{L.y=el.scrollTop}}
/* altura fija de unas seis filas; el resto se desliza dentro */
function alto(el){el.style.maxHeight='';const f=el.children;if(f.length<=6||!f[6].offsetParent)return;el.style.maxHeight=(f[6].offsetTop-f[0].offsetTop)+'px'}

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

/* ---------- sector ---------- */
const PEND=[[0,'#8FB8DE','Baja'],[3,'#7CC7A0','0–3 %'],[6,'#F2CF63','3–6 %'],[9,'#EE9550','6–9 %'],[Infinity,'#CF4B3B','+9 %']];
const color=p=>p<0?PEND[0][1]:p<3?PEND[1][1]:p<6?PEND[2][1]:p<9?PEND[3][1]:PEND[4][1];
const leyenda=()=>'<p class="sc-ley">'+PEND.map(x=>'<span><i style="background:'+x[1]+'"></i>'+x[2]+'</span>').join('')+'</p>';
const perfilS=s=>conAlt(s)?M.perfilDe(decA(s.al),s.len):null;
const sector=id=>sectores(lee()).find(x=>x.id===id);
/* altitud de un sector ya guardado: una sola petición con 400 puntos como mucho, al abrirlo */
async function pideAlt(s){if(conAlt(s)||ALT[s.id]!=null)return;const id=s.id;
 if(!window.AFFRUTAS||!AFFRUTAS.altitudes){ALT[id]='Falta el módulo de rutas, que pide la altitud.';return}
 ALT[id]='';const c=new AbortController(),reloj=setTimeout(()=>c.abort(),20000);
 try{const tr=dec(s.tr),n=tr.length,m=Math.min(n,400),q=[];for(let i=0;i<m;i++)q.push(tr[Math.round(i*(n-1)/(m-1))]);
  const h=await AFFRUTAS.altitudes(q,c.signal),todo=tr.map((p,i)=>Math.round(M.at(h,i*(m-1)/(n-1)))),o=lee();
  if(ponAlt(o,id,todo,'m')&&!guarda(o))throw Error(NOG);delete ALT[id]}
 catch(e){ALT[id]=e&&e.name==='AbortError'?'El servidor de rutas no responde.':e&&e.message||'No se ha podido pedir la altitud.'}
 finally{clearTimeout(reloj)}
 if(visible()&&V.id===id&&(V.t==='sec'||V.t==='paso'))repinta()}
/* redibuja sin perder la posición ni lo que se esté escribiendo en «Nombre» */
function repinta(){const y=window.scrollY,i=$('scRen'),v=i&&i.value,foco=i&&document.activeElement===i;pinta();const j=$('scRen');if(j&&v!=null){j.value=v;if(foco)j.focus({preventScroll:true})}window.scrollTo(0,y)}
const sinPerfil=id=>ALT[id]?'<p class="sc-av">No se ve el perfil. '+esc(ALT[id])+'</p><button type="button" class="sc-b" data-sc="reint">Reintentar</button>':'<p class="sc-n" role="status">Pidiendo la altitud del sector…</p>';
/* v264: marcas y pasos por temporada. Solo cambia la pantalla: no se borra ni se guarda nada */
const T0=()=>window.AFFCOPIA?AFFCOPIA.temporadas():[];
function marcas(P,T){const act=T.find(x=>x.act);if(!act||!P.length)return'';
 const de=p=>AFFCOPIA.tempDe(iso(p.a),T),A=P.find(p=>de(p).ini===act.ini),B=P.find(p=>de(p).ini!==act.ini);if(!B)return'';
 const c=(t,p,v)=>'<div'+(v?' class="sc-va"':'')+'><span>'+esc(t)+'</span><b>'+(p?tm(p.T):'—')+'</b><span>'+(p?(p.w!=null?nf(p.w)+' W · ':'')+dia(iso(p.a)):'Aún sin pasos')+'</span></div>',d=A?Math.round(A.T)-Math.round(B.T):0;
 return'<h2>Marcas</h2><div class="sc-2">'+c('Esta temporada',A,A===P[0])+c(de(B).ini?de(B).n:'Antes',B,B===P[0])+'</div>'+(A?'<p class="sc-n">'+(d>0?'Te faltan '+nf(d)+' s para tu mejor marca.':d<0?'Es tu mejor marca, por '+nf(-d)+' s.':'Has igualado tu mejor marca.')+'</p>':'')}
function sec(){const s=sector(V.id);if(!s)return ir({t:'lista'});pideAlt(s);const o=lee(),P=pasosDe(o,s.id),N=nombres(P),pf=perfilS(s),T=T0(),
  fila=p=>{const i=P.indexOf(p);return'<button type="button" class="sc-s" data-sc="paso" data-id="'+esc(p.id)+'"><span class="sc-r"><b>'+N[p.id]+(i===0&&P.length>1?' <span class="sc-tag">Mejor</span>':'')+'</b><strong>'+tm(p.T)+'</strong></span><span class="sc-n">'+(i?'+'+nf(p.T-P[0].T)+' s · ':'')+cifras({w:p.w,hr:p.hr,vam:p.vam})+'</span></button>'},
  G=[];P.forEach(p=>{const t=T.length?AFFCOPIA.tempDe(iso(p.a),T):{ini:'',n:''},g=G.find(x=>x.t.ini===t.ini);g?g.P.push(p):G.push({t,P:[p]})});G.sort((a,b)=>a.t.ini<b.t.ini?1:-1);
 box.innerHTML='<section class="card sc-c"><div class="sc-cab"><button type="button" class="sc-b sc-at" data-sc="atras">‹ Sectores</button></div><div class="sc-tit"><h2>'+esc(s.n)+'</h2>'+estrella(s,s.id)+'</div><p class="sc-n">'+ficha(s)+'</p>'+msg()
 +(pf?'<svg id="scBar" role="img" aria-label="Perfil del sector en barras de 500 m, coloreadas por pendiente"></svg><p id="scLee" class="sc-re" role="status"></p>'+leyenda()+'<p class="sc-n">Cada barra son 500 m. Toca una para ver su pendiente.</p>':sinPerfil(s.id))+'</section>'
 +'<section class="card sc-c">'+marcas(P,T)+'<h2>Pasos</h2>'+(P.length?'<p class="sc-n">'+(P.length>1?'Del mejor al peor. Toca uno para ver su gráfica.':'Toca el paso para ver su gráfica.')+'</p>'+G.map(g=>(G.length>1?'<h3>'+esc(g.t.n)+'</h3>':'')+g.P.map(fila).join('')).join(''):'<p class="sc-n">Sin pasos guardados. Abre una salida que pase por aquí y guárdalos.</p>')+'</section>'
 +'<section class="card sc-c"><label class="sc-n" for="scRen">Nombre del sector</label><input type="text" id="scRen" maxlength="60" autocomplete="off"><button type="button" class="sc-b" data-sc="ren">Cambiar nombre</button></section>';
 $('scRen').value=s.n;if(pf)barras($('scBar'),pf)}

/* ---------- un paso ---------- */
/* this = el paso abierto; ref = el paso con el que se compara (V.ref, o el mejor) */
function paso(){const s=sector(V.id);if(!s)return ir({t:'lista'});pideAlt(s);const P=pasosDe(lee(),s.id),p=P.find(x=>x.id===V.pid);if(!p)return ir({t:'sec',id:s.id});
 const N=nombres(P),best=P[0],esMejor=p===best,ref=P.find(x=>x.id===V.ref&&x!==p)||(esMejor?null:best),cmp=!!(V.cmp&&ref),pf=perfilS(s);
 const nom=ref?(ref===best?'el mejor':'el '+N[ref.id]):'',otros=P.filter(x=>x!==p&&!(cmp&&x===ref));
 const dot=c=>'<i style="background:'+c+'"></i>',caja=(t,v)=>'<div><span>'+t+'</span><b>'+v+'</b></div>';
 const tog=(on,t,v)=>'<button type="button" data-sc="modo" data-v="'+v+'" aria-pressed="'+on+'">'+t+'</button>';
 const C=cmp?[p,ref]:[p],hay=k=>C.some(x=>x.cu&&x.cu[k]&&x.cu[k].some(v=>v!=null));
 const bloque=(k,t,sin)=>'<h3>'+t+'</h3>'+(hay(k)?'<svg id="scg_'+k+'" class="sc-g" role="img" aria-label="'+t+' a lo largo del sector"></svg>':'<p class="sc-n">'+sin+'</p>');
 let pierde='';
 if(cmp){const d=p.cu.t.map((v,i)=>v-ref.cu.t[i]);let m=null;for(let k=0;k<3;k++){const a=Math.round(k*100/3),b=Math.round((k+1)*100/3),x=d[b]-d[a];if(!m||x>m.x)m={a,b,x}}
  pierde=m.x>=1?'<p class="sc-av">Donde más pierdes: del km '+nf(m.a*s.len/1e5,1)+' al '+nf(m.b*s.len/1e5,1)+', '+nf(m.x)+' s.</p>':'<p class="sc-ok">No pierdes tiempo en ningún tercio del sector.</p>'}
 const f=[['Tiempo',x=>tm(x.T)],['Potencia, W',x=>nf(x.w)],['Pulso medio',x=>nf(x.hr)],['Pulso máximo',x=>nf(x.hm)],['W por pulsación',x=>nf(x.wh,2)],['Cadencia',x=>nf(x.cad)],['VAM, m/h',x=>nf(x.vam)],['kJ antes',x=>nf(x.kj)],['Temperatura, °C',x=>nf(x.tmp)]];
 const casi=cmp&&p.w&&ref.w&&Math.abs(ref.w/p.w-1)<.02&&Math.abs(ref.T/p.T-1)>.02&&!p.fl&&!ref.fl&&!(p.stop>3)&&!(ref.stop>3);
 const avi=C.map(x=>{const a=avisos(x,s.len);return a&&cmp?'<p class="sc-n"><b>'+N[x.id]+'</b></p>'+a:a}).join('')
  +(casi?'<p class="sc-av">Casi los mismos vatios y tiempos distintos: pudo influir el viento, el peso, ir en grupo o el medidor. El tiempo solo no indica mejor forma.</p>':'')
  +(cmp&&p.tmp!=null&&ref.tmp!=null&&Math.abs(p.tmp-ref.tmp)>=4?'<p class="sc-av">Hay '+nf(Math.abs(p.tmp-ref.tmp))+' °C de diferencia. El calor sube el pulso.</p>':'');
 box.innerHTML='<section class="card sc-c"><div class="sc-cab"><button type="button" class="sc-b sc-at" data-sc="atras">‹ '+esc(s.n)+'</button></div><div class="sc-tit"><h2>Paso del '+N[p.id]+'</h2><button type="button" class="sc-del" data-sc="bp" aria-label="Eliminar este paso">'+PAP+'</button></div>'+msg()
 +(cmp?'':'<div class="sc-3">'+caja('Tiempo',tm(p.T))+caja('Vatios',nf(p.w))+caja('Pulso',nf(p.hr))+'</div>')
 +(ref&&(cmp||!esMejor)?'<div class="sc-tog" role="group" aria-label="Qué ver">'+tog(!cmp,'Solo este paso',0)+tog(cmp,'Con '+nom,1)+'</div>':'')
 +(cmp?'<p class="sc-ley sc-ley2"><span>'+dot(C1)+N[p.id]+' · '+tm(p.T)+'</span><span>'+dot(C2)+(ref===best?'Mejor, ':'')+N[ref.id]+' · '+tm(ref.T)+'</span></p>':'')
 +bloque('w','Vatios','Sin dato de vatios.')+bloque('hr','Pulso','Sin dato de pulso.')
 +(cmp?'<h3>Segundos perdidos con '+nom+'</h3><svg id="scg_dt" class="sc-g" role="img" aria-label="Segundos perdidos a lo largo del sector"></svg>':'')
 +'<div id="scCur" class="sc-cur" role="status"></div>'+pierde
 +(otros.length&&(cmp||esMejor)?(window.AFFIB?'<div class="ib-bot">'+AFFIB.red('data-sc="otro"','ciclo','Comparar','g')+'</div>':'<button type="button" class="sc-b" data-sc="otro">Comparar con otro paso</button>'):'')
 +(pf?(cmp?'':leyenda()):sinPerfil(s.id))+(cmp?'':'<p class="sc-n">Desliza el dedo por la gráfica. Media de 30 s.'+(pf?' El fondo es el perfil del sector.':'')+'</p>')
 +'<details class="sc-det"'+(V.det?' open':'')+'><summary>Más datos'+(avi?' y avisos':'')+'</summary><table class="sc-t"><thead><tr><th></th>'+C.map((x,i)=>'<th>'+(cmp?dot(i?C2:C1):'')+N[x.id]+'</th>').join('')+'</tr></thead><tbody>'+f.map(r=>'<tr><td>'+r[0]+'</td>'+C.map(x=>'<td>'+r[1](x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+avi+'</details></section>';
 box.querySelector('.sc-det').ontoggle=e=>{V.det=e.target.open};
 graficas(s,pf,p,cmp?ref:null)}
function otro(){const s=sector(V.id);if(!s)return ir({t:'lista'});const P=pasosDe(lee(),s.id),N=nombres(P),p=P.find(x=>x.id===V.pid);if(!p)return ir({t:'sec',id:s.id});
 box.innerHTML='<section class="card sc-c">'+cab('Comparar con','','Paso del '+N[p.id])+P.map((x,i)=>x===p?'':'<button type="button" class="sc-s" data-sc="con" data-id="'+esc(x.id)+'"><span class="sc-r"><b>'+N[x.id]+(i===0?' <span class="sc-tag">Mejor</span>':'')+'</b><strong>'+tm(x.T)+'</strong></span><span class="sc-n">'+cifras({w:x.w,hr:x.hr,vam:x.vam})+'</span></button>').join('')+'</section>'}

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
const C1='#14141A',C2='#2563C9';
const marcasKm=(len,x,y)=>{const km=len/1000,st=[.5,1,2,3,5,10,20,50].find(v=>km/v<=4.5)||100;let o='';for(let q=0;q<=km+1e-9;q+=st)o+='<text x="'+x(q*1000).toFixed(1)+'" y="'+y+'" text-anchor="'+(q?x(q*1000)>x(len)-12?'end':'middle':'start')+'">'+nf(q,st<1&&q?1:0)+(q?'':' km')+'</text>';return o};
/* puntos del perfil entre a y b metros */
const tramoY=(pf,a,b)=>{const o=[[a,pf.en(a)]];for(let i=Math.floor(a/pf.paso)+1;i*pf.paso<b;i++)o.push([i*pf.paso,pf.y[i]]);o.push([b,pf.en(b)]);return o};
const areas=(pf,x,y,base,op)=>pf.B.map(k=>'<path fill="'+color(k.p)+'" fill-opacity="'+op+'" d="M'+x(k.a).toFixed(1)+' '+base+'L'+tramoY(pf,k.a,k.b).map(q=>x(q[0]).toFixed(1)+' '+y(q[1]).toFixed(1)).join('L')+'L'+x(k.b).toFixed(1)+' '+base+'Z"/>').join('');
/* desliza el dedo (o toca): devuelve la posición de 0 a 1 en el eje de km */
const dedo=(el,x0,x1,fn)=>{el.onpointerdown=el.onpointermove=e=>{const b=el.getBoundingClientRect(),W=el.viewBox.baseVal.width;fn(Math.max(0,Math.min(1,((e.clientX-b.left)*W/b.width-x0)/(x1-x0))))}};
function barras(el,pf){const W=ancho(el),H=276,x0=46,x1=W-4,len=pf.len,lo=pf.lo,hi=Math.max(pf.hi,lo+10),base=250,x=m=>x0+m/len*(x1-x0),y=v=>base-(v-lo)/(hi-lo)*224;
 const g=pf.B.length>30?.4:1.2;
 pon(el,W,H,areas(pf,x,y,base,1)+pf.B.slice(1).map(k=>'<path stroke="#fff" stroke-width="'+g+'" d="M'+x(k.a).toFixed(1)+' '+base+'V'+y(pf.en(k.a)).toFixed(1)+'"/>').join('')
  +'<path fill="none" stroke="#14141A" stroke-width="1.6" stroke-linejoin="round" d="M'+tramoY(pf,0,len).map(q=>x(q[0]).toFixed(1)+' '+y(q[1]).toFixed(1)).join('L')+'"/>'
  +'<text x="'+(x0-8)+'" y="'+(y(hi)+4)+'" text-anchor="end">'+nf(hi)+'</text><text x="'+(x0-8)+'" y="'+(y(lo)-2)+'" text-anchor="end">'+nf(lo)+'</text>'+marcasKm(len,x,H-6)+'<rect id="scMar" fill="none" stroke="#14141A" stroke-width="2" rx="4" y="8" height="'+(base-8)+'" width="0"/>');
 const marca=i=>{const k=pf.B[i];if(!k)return;V.b=i;const r=$('scMar'),w=Math.max(8,x(k.b)-x(k.a));r.setAttribute('x',(x(k.a)+x(k.b)-w)/2);r.setAttribute('width',w);
  $('scLee').textContent='km '+nf(k.a/1000,1)+' a '+nf(k.b/1000,1)+' · '+nf(k.p,1)+' % · '+nf(k.m)+' m'};
 dedo(el,x0,x1,q=>marca(Math.min(pf.B.length-1,pf.B.findIndex(k=>q*len<=k.b+1e-6))));
 if(V.b!=null)marca(V.b)}
/* vatios, pulso y segundos: mismo eje de km, perfil suave de fondo y cursor común (V.i, de 0 a 100) */
function graficas(s,pf,p,ref){const len=s.len,C=ref?[p,ref]:[p],G=[];
 ['w','hr','dt'].forEach(k=>{const el=$('scg_'+k);if(!el)return;
  const Y=k==='dt'?[p.cu.t.map((v,i)=>v-ref.cu.t[i])]:C.map(q=>q.cu[k]),al=Y.flat().filter(v=>v!=null);
  let lo=Math.min(...al),hi=Math.max(...al);if(k==='dt'){lo=Math.min(0,lo);hi=Math.max(0,hi)}
  const st=[1,2,5,10,20,25,50,100,200].find(v=>(hi-lo)/v<=4)||500;lo=Math.floor(lo/st)*st;hi=Math.max(lo+st,Math.ceil(hi/st)*st);
  G.push({k,el,Y,lo,hi,st})});
 /* los km van bajo Pulso (o Vatios, si no hay pulso) y bajo la de segundos */
 const conKm=G.filter(g=>g.k!=='dt').pop();
 G.forEach(g=>{const{k,el,Y,lo,hi,st}=g,km=g===conKm||k==='dt',W=ancho(el),H=km?146:128,x0=40,x1=W-4,x=m=>x0+m/len*(x1-x0),y=v=>10+(hi-v)/(hi-lo)*108,base=120;
  const c=k==='dt'?['#C4492F']:[C1,C2];let o='';
  if(pf){const h=(pf.hi-pf.lo)||1;o+=areas(pf,x,v=>base-4-(v-pf.lo)/h*104,base,k==='dt'?.2:.32)}
  for(let v=lo;v<=hi+1e-9;v+=st)o+='<path stroke="'+(v===0&&k==='dt'?'#8b8898':'rgba(98,98,110,.18)')+'" d="M'+x0+' '+y(v).toFixed(1)+'H'+x1+'"/><text x="'+(x0-8)+'" y="'+(y(v)+4).toFixed(1)+'" text-anchor="end">'+nf(v)+'</text>';
  if(km)o+=marcasKm(len,x,H-6);
  Y.map((q,n)=>[q,n]).reverse().forEach(([q,n])=>{let d='',on=0;q.forEach((v,i)=>{if(v==null){on=0;return}d+=(on?'L':'M')+x(len*i/100).toFixed(1)+' '+y(v).toFixed(1);on=1});o+='<path fill="none" stroke-width="2" stroke-linejoin="round" stroke="'+c[n]+'" d="'+d+'"/>'});
  pon(el,W,H,o+'<path class="sc-cl" stroke="#14141A" stroke-width="1.5" stroke-dasharray="4 4" d=""/>');
  g.x=x;dedo(el,x0,x1,q=>cursor(Math.round(q*100)))});
 function cursor(i){const box=$('scCur');if(!box)return;
  box.hidden=i==null;if(i==null)return;
  V.i=i;const m=len*i/100;G.forEach(g=>g.el.querySelector('.sc-cl').setAttribute('d','M'+g.x(m).toFixed(1)+' 6V120'));
  const b=pf&&pf.B.find(k=>m<=k.b+1e-6);
  box.innerHTML='<b>km '+nf(m/1000,1)+(b?' · '+nf(b.p,1)+' %':'')+'</b>'+C.map((q,n)=>'<p><i style="background:'+(n?C2:C1)+'"></i>'+nf(q.cu.w[i])+' W · '+nf(q.cu.hr[i])+' ppm · '+(q.cu.t[i]==null?'—':tm(q.cu.t[i]))+'</p>').join('')}
 cursor(V.i)}

/* ===================== acciones ===================== */
function desarma(b){if(!b.isConnected||!b.dataset.ok)return;delete b.dataset.ok;clearTimeout(+b.dataset.r);b.textContent=PAP;const n=$('scBo');if(n&&!box.querySelector('[data-ok]'))n.hidden=true}
function dos(b){if(b.dataset.ok)return true;box.querySelectorAll('[data-ok]').forEach(desarma);b.dataset.ok='1';b.textContent='Toca otra vez';const n=$('scBo');if(n)n.hidden=false;b.dataset.r=setTimeout(()=>desarma(b),3000);return false}
const NOG='No se ha podido guardar en este dispositivo.';
const HAZ={
 atras(){if(V.t==='paso')ir({t:'sec',id:V.id});else if(V.t==='otro')ir(Object.assign({},V,{t:'paso'}));else if(V.t==='nuevo')ir({t:'sal',de:V.de});else if(V.t==='sal'&&V.de===7){vuelta++;MSG='';V={t:'lista'};AFFNAV.view(7,'mes')}else{vuelta++;ir({t:'lista'})}},
 sec(b){ir({t:'sec',id:b.dataset.id})},mapa(){AFFRUTAS.crear({modo:'sector',ret:{tipo:'sectores'}})},cal(){AFFNAV.view(7,'mes')},hoy(){deHoy()},una(b){traer(V.A[+b.dataset.i])},
 async clave(b){const v=$('scKey').value;b.disabled=true;di('Comprobando la clave…');try{await api().ponerClave(v);if(V.hoy){V={t:'lista'};lista();deHoy()}else traer(ACT)}catch(e){b.disabled=false;di(e.message,1)}},
 guarda(){const o=lee();mete(o,V.N);if(R.hasAlt)V.N.forEach(p=>{const q=o.s[p.s];if(q&&!q.del)ponAlt(o,p.s,M.altura(R.d,R.alt,p.da,p.db,q.len),'s')});if(!guarda(o))return di(NOG,1);const n=V.N.length;pinta();di(n===1?'Paso guardado.':n+' pasos guardados.')},
 crea(b){const i=+b.dataset.i,L=R.d[R.n-1],c=i<0?{a:L*.4,b:L*.4+3000}:V.C[i],a=Math.max(500,c.a),z=Math.min(L-500,c.b);if(lim(a,z))return di('Esta salida es demasiado corta para crear un sector ahí.',1);ir({t:'nuevo',de:V.de,a,b:z,n:''})},
 mv(b){const k=b.dataset.k,v=V[k]+ +b.dataset.q,a=k==='a'?v:V.a,z=k==='b'?v:V.b,e=lim(a,z);if(e)return di(e,1);di('');V[k]=v;tramo()},
 ok(){const o=lee(),x=M.stats(R,M.idx(R.d,V.a),M.idx(R.d,V.b)),t=Date.now(),id=t.toString(36),s={n:(V.n||'').trim()||'Sector '+(sectores(o).length+1),len:Math.round(V.b-V.a),g:Math.round(x.g),tr:cod(M.track(R,V.a,V.b)),t};
  if(R.hasAlt){s.al=codA(M.altura(R.d,R.alt,V.a,V.b,s.len));s.ao='s'}
  o.s[id]=s;const P=busca(R,Object.assign({id},s));mete(o,P);if(!guarda(o))return di(NOG,1);ir({t:'sec',id},'Sector guardado, con '+P.length+(P.length===1?' paso.':' pasos.'))},
 filtro(b){L.f=b.dataset.f;L.y=0;box.querySelectorAll('.sc-chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filas()},
 limpia(){L.q='';L.y=0;const q=$('scQ');q.value='';filas();q.focus()},
 fav(b){const o=lee(),s=o.s[b.dataset.id];if(!s||s.del)return;s.f=s.f?0:1;s.t=Date.now();if(!guarda(o))return di(NOG,1);const k=b.dataset.id;if(V.t==='lista')filas();else repinta();const n=[...box.querySelectorAll('.sc-fav')].find(x=>x.dataset.id===k);if(n)n.focus({preventScroll:true})},
 paso(b){ir({t:'paso',id:V.id,pid:b.dataset.id})},
 modo(b){V.cmp=b.dataset.v==='1';repinta()},
 otro(){const P=pasosDe(lee(),V.id),p=P.find(x=>x.id===V.pid),ref=V.cmp&&(P.find(x=>x.id===V.ref&&x!==p)||(P[0]!==p?P[0]:null)),C=P.filter(x=>x!==p&&x!==ref);
  if(C.length===1&&!ref){V.ref=C[0].id;V.cmp=true;repinta()}else ir(Object.assign({},V,{t:'otro'}))},
 con(b){ir(Object.assign({},V,{t:'paso',ref:b.dataset.id,cmp:true}))},
 reint(){delete ALT[V.id];repinta()},
 ren(){const n=$('scRen').value.trim();if(!n)return di('Escribe un nombre.',1);const o=lee();o.s[V.id].n=n;o.s[V.id].t=Date.now();if(!guarda(o))return di(NOG,1);pinta();di('Nombre cambiado.')},
 bp(b){if(!dos(b))return;const o=lee();if(!o.p[V.pid])return;o.p[V.pid]={t:Date.now(),del:1};if(!guarda(o))return di(NOG,1);ir({t:'sec',id:V.id},'Paso borrado.')},
 bs(b){if(!dos(b))return;const o=lee(),t=Date.now(),id=b.dataset.id;Object.keys(o.p).forEach(k=>{if(o.p[k].s===id)o.p[k]={t,del:1}});o.s[id]={t,del:1};if(!guarda(o))return di(NOG,1);const y=window.scrollY;pinta();di('Sector borrado.');window.scrollTo(0,y)}};
box.addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(b&&HAZ[b.dataset.sc])HAZ[b.dataset.sc](b)});
box.addEventListener('change',async e=>{const i=e.target;if(!i.matches||!i.matches('[data-sc-fit]')||!i.files[0])return;const f=i.files[0],k=++vuelta;i.value='';di('Leyendo el archivo…');
 try{const B=await M.files(f),r=M.fit(B[0]);if(k!==vuelta)return;R=r;ACT={f:iso(r.ini)};ir({t:'sal',de:V.de})}catch(x){di(x.message||'No se puede leer el archivo.',1)}});

/* el sector ya guardado que coincide con un trazado: longitud ±5 %, y principio y final a menos de 50 m */
function igual(o,tr,len){const m=(a,b)=>Math.hypot((b[1]-a[1])*Math.cos(a[0]/57.29578)*111320,(b[0]-a[0])*110574);
 return sectores(o).find(s=>{const q=dec(s.tr);return Math.abs(s.len/len-1)<.05&&m(q[0],tr[0])<50&&m(q[q.length-1],tr[tr.length-1])<50})}
/* v265: para la ficha de la ruta. Sector que coincide con pts = [[lat,lon,…],…] y su mejor paso; null si no hay */
function cerca(pts){let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot((pts[i][1]-pts[i-1][1])*Math.cos(pts[i][0]/57.29578)*111320,(pts[i][0]-pts[i-1][0])*110574);
 const o=lee(),s=igual(o,pts,len);if(!s)return null;const p=pasosDe(o,s.id)[0];return{id:s.id,n:s.n,p:p?{T:tm(p.T),d:iso(p.a),w:p.w,hr:p.hr}:null}}
function ver(id){vuelta++;V={t:'sec',id};MSG='';mal=false;AFFNAV.go(6,'sectores');pinta();try{scrollTo(0,0)}catch(e){}}
/* v259: alta de un sector trazado en el mapa o sacado de una ruta. pts = [[lat,lon,altitud],…] de A a B; empieza con 0 pasos. */
function alta(nombre,pts){
 const d=[0];for(let i=1;i<pts.length;i++)d.push(d[i-1]+Math.hypot((pts[i][1]-pts[i-1][1])*Math.cos(pts[i][0]/57.29578)*111320,(pts[i][0]-pts[i-1][0])*110574));
 const len=d[d.length-1];if(!(len>=500))throw Error('El sector debe medir al menos 500 m.');
 const tr=M.track({d,lat:pts.map(p=>p[0]),lon:pts.map(p=>p[1])},0,len),o=lee();
 const ya=igual(o,tr,len);
 const h=pts.every(p=>p[2]!=null&&isFinite(p[2]))?M.altura(d,pts.map(p=>+p[2]),0,len,ya?ya.len:Math.round(len)):null;
 if(ya){if(h&&ponAlt(o,ya.id,h,'m'))guarda(o);return{id:ya.id,nuevo:false}}
 const t=Date.now(),id=t.toString(36)+Math.random().toString(36).slice(2,5);
 o.s[id]={n:String(nombre||'').trim().slice(0,60)||'Sector '+(sectores(o).length+1),len:Math.round(len),g:Math.round(pts[pts.length-1][2]-pts[0][2]),tr:cod(tr),t};
 if(h){o.s[id].al=codA(h);o.s[id].ao='m'}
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
let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0){w0=innerWidth;if(!visible())return;if(V.t==='lista'){const e=$('scL');if(e)alto(e)}else if((V.t==='sec'||V.t==='paso'||(R&&V.t!=='otro'))&&!V.clave)repinta()}});
window.AFFSEC={version:'v268',key:KEY,motor:M,datos:lee,abrir,alta,cerca,ver};
}catch(e){try{console.error('AFFSEC (aff-sectores.js)',e)}catch(x){}}})();
