/* AFF · aff-meteo.js (v269, M20 entrega A) — «El tiempo en la ruta», en la ficha de una ruta de Temporada › Rutas. Solo lectura.
   Viento (de cara, de lado, a favor), temperatura y lluvia a la hora prevista de paso por cada punto. Previsión de Open-Meteo (CC BY 4.0).
   SALE DEL DISPOSITIVO: de 10 a 20 puntos de la ruta redondeados a 2 decimales (≈ 1 km) con su altitud, y el día. Ningún punto a menos
   de 1 km de la salida ni del final; ese tramo usa la previsión del punto consultado más cercano.
   Hora de paso: con los % de Pacing; si la sesión de ese día usa esta ruta, con sus vatios (AFFSR). Sin paradas.
   Clave «meteo-v1» = {v:1, h:{'ruta|día':'HH:MM'}, c:{consulta:{ts,d}}}: solo en este dispositivo (sin prefijo «aff-»: ni copia ni sincronización).
   Se consulta al abrir la ficha o con «Actualizar previsión», con una hora de caché. No toca cálculos, Planificador ni Intervals. */
(function(){try{
if(window.AFFMETEO||!window.AFFRUTAS||!window.AFFPACE)return;
const API='https://api.open-meteo.com/v1/forecast',KEY='meteo-v1',HORA=36e5,MAXC=12,LEJOS=7,CASA=1000;
const VARS=['temperature_2m','precipitation_probability','precipitation','wind_speed_10m','wind_direction_10m','wind_gusts_10m'];
const COL=['#C2502E','#E8C15A','#4DBF8C'],NOM=['de cara','de lado','a favor'];
const CARD=['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'];
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d)=>x==null||!isFinite(x)?'—':(Math.round(x*10**(d||0))/10**(d||0)+0).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const p2=n=>String(n).padStart(2,'0');
const isoL=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const hoy=()=>isoL(Date.now());
const dias=d=>Math.round((Date.parse(d)-Date.parse(hoy()))/864e5);
const masDias=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const fecha=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',o);
const may=t=>t.charAt(0).toUpperCase()+t.slice(1);
const cuando=d=>{const n=dias(d);return n===0?'Hoy':n===1?'Mañana':n>1&&n<7?may(fecha(d,{weekday:'long'})):may(fecha(d,{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''))};
/* hora local de un instante, al múltiplo de 5 min */
const hh=t=>{const d=new Date(Math.round(t/3e5)*3e5);return d.getHours()+':'+p2(d.getMinutes())};
const hhmm=s=>{const m=String(s||'').match(/^(\d{1,2}):(\d{2})/);return m&&+m[1]<24&&+m[2]<60?p2(+m[1])+':'+m[2]:''};
const salida=(d,h)=>{const[y,m,q]=d.split('-').map(Number),[a,b]=h.split(':').map(Number);return new Date(y,m-1,q,a,b).getTime()};

/* ---------- almacén del dispositivo ---------- */
const lee=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)return o}catch(e){}return{v:1,h:{},c:{}}};
const guarda=o=>{const h=hoy();Object.keys(o.h).forEach(k=>{if(k.split('|')[1]<h)delete o.h[k]});
 const K=Object.keys(o.c).sort((a,b)=>o.c[b].ts-o.c[a].ts);K.slice(MAXC).forEach(k=>delete o.c[k]);
 try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){console.error('AFFMETEO guardar',e)}};

/* ---------- qué día y a qué hora ---------- */
const etapasDe=id=>{try{const rt=AFFPACE.state().rt;return AFFPACE.stages().filter(s=>(rt[s.k]||{}).ruta===id).map(s=>s.e[1])}catch(e){return[]}};
const hayPrueba=d=>{try{const rt=AFFPACE.state().rt;return AFFPACE.stages().some(s=>s.e[1]===d&&rt[s.k])}catch(e){return false}};
/* el primer día, de hoy en adelante, en que la ruta está puesta; si no lo está, hoy (o mañana, a partir de las 18:00) */
function diaDe(id){
 const h=hoy(),L=etapasDe(id);
 try{const st=AFFPACE.state();if((st.rt.libre||{}).ruta===id&&(st.libre||{}).d)L.push(st.libre.d)}catch(e){}
 try{const d=(JSON.parse(localStorage.getItem('aff-sesruta-v1'))||{}).d||{};Object.keys(d).forEach(k=>{if(d[k].id===id&&!d[k].none)L.push(k)})}catch(e){}
 return L.filter(d=>d>=h).sort()[0]||(new Date().getHours()<18?h:masDias(h,1))}
function horaPlan(d){
 if(!hayPrueba(d))try{const o=window.AFFP&&AFFP.horaDia&&AFFP.horaDia(d),h=o&&o.bici&&hhmm(o.bici.h);if(h)return{h,de:'del Planificador'}}catch(e){console.error('AFFMETEO hora',e)}
 try{if(window.AFFP&&AFFP.noHago&&(AFFP.noHago(d)||{}).bici)return{h:'',de:''}}catch(e){} /* v287: salida cancelada en el Planificador */
 try{const ev=(UP.cal&&UP.cal.ev||[]).find(x=>x&&x.d===d&&x.ty==='bici'&&hhmm(x.h));if(ev)return{h:hhmm(ev.h),de:'de Intervals'}}catch(e){}
 return{h:'',de:''}}
const SEL={};   /* día elegido en la tarjeta, por ruta, mientras la página siga abierta */
const diaSel=id=>SEL[id]||diaDe(id);
function horaSel(id,d){const m=lee().h[id+'|'+d];return m?{h:m,de:'mano'}:horaPlan(d)}

/* ---------- geometría ---------- */
function dist(a,b){const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2),y=Math.sin((b[1]-a[1])*r/2);
 return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*r)*Math.cos(b[0]*r)*y*y))}
function rumbo(a,b){const r=Math.PI/180;return(Math.atan2((b[1]-a[1])*Math.cos((a[0]+b[0])/2*r),b[0]-a[0])/r+360)%360}
/* posición [lat,lon,alt] en el metro m de la ruta (m en la distancia de Pacing) */
function pos(k,m){
 const X=k.X,T=k.T,q=Math.max(0,Math.min(1,m/k.len))*X[X.length-1];let a=0,b=X.length-1;
 while(b-a>1){const c=(a+b)>>1;if(X[c]<=q)a=c;else b=c}
 const f=Math.max(0,Math.min(1,(q-X[a])/((X[b]-X[a])||1)));return[0,1,2].map(j=>T[a][j]+(T[b][j]-T[a][j])*f)}
/* 0 de cara (menos de 60° entre el rumbo y de dónde sopla), 2 a favor (más de 120°), 1 de lado */
const lado=(rum,de)=>{const x=Math.abs((rum-de+540)%360-180);return x<60?0:x>120?2:1};
/* puntos que se consultan: repartidos por la ruta, nunca a menos de CASA metros de la salida o del final */
function puntos(k){
 const n=Math.min(20,Math.max(10,Math.ceil(k.len/5000)+1)),A=k.T[0],B=k.T[k.T.length-1],paso=k.len/400;
 const libre=[];for(let i=0;i<=400;i++){const m=i*paso,p=pos(k,m);if(dist(p,A)>=CASA&&dist(p,B)>=CASA)libre.push(m)}
 if(!libre.length)return[];
 const o=[];for(let i=0;i<n;i++){const m=libre[Math.round(i*(libre.length-1)/(n-1))];if(o.length&&o[o.length-1].m===m)continue;
  const p=pos(k,m);o.push({m,lat:p[0].toFixed(2),lon:p[1].toFixed(2),alt:isFinite(p[2])?Math.round(p[2]):null})}
 return o}

/* ---------- la consulta ---------- */
function consulta(P,d){
 const ini=Math.floor(salida(d,'00:00')/HORA)*HORA,h=t=>new Date(t).toISOString().slice(0,13)+':00';
 const q=['latitude='+P.map(p=>p.lat).join(','),'longitude='+P.map(p=>p.lon).join(',')];
 if(P.every(p=>p.alt!=null))q.push('elevation='+P.map(p=>p.alt).join(','));
 q.push('hourly='+VARS.join(','),'timeformat=unixtime','start_hour='+h(ini),'end_hour='+h(ini+48*HORA));
 return API+'?'+q.join('&')}
async function pide(url,n){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);let res,j;
 try{res=await fetch(url,{signal:c.signal,referrerPolicy:'no-referrer'});j=await res.json()}
 catch(e){throw Error(navigator.onLine===false?'No hay conexión.':res?'El servidor del tiempo responde algo que no se entiende.':'No se llega al servidor del tiempo.')}
 finally{clearTimeout(t)}
 if(!res.ok||j.error)throw Error('El servidor del tiempo responde con un error ('+res.status+(j.reason?': '+String(j.reason).slice(0,100):'')+').');
 const L=Array.isArray(j)?j:[j];
 if(L.length!==n||L.some(x=>!x.hourly||!x.hourly.time||VARS.some(v=>!Array.isArray(x.hourly[v]))))throw Error('La previsión ha llegado incompleta.');
 return{t:L[0].hourly.time,p:L.map(x=>VARS.map(v=>x.hourly[v]))}}

/* ---------- el tiempo en un punto y un instante ---------- */
/* temperatura, viento y dirección son del instante; lluvia y rachas, de la hora anterior: vale la hora en que se cumple */
function enHora(D,i,t){
 const s=t/1000,T=D.t;if(s<T[0]||s>T[T.length-1])return null;
 let a=0;while(a<T.length-2&&T[a+1]<=s)a++;const f=(s-T[a])/((T[a+1]-T[a])||1),V=D.p[i];
 const li=v=>{const x=V[v][a],y=V[v][a+1];return x==null||y==null?null:x+(y-x)*f},sig=v=>V[v][f>0?a+1:a];
 const u=V[4][a],w=V[4][a+1],r=Math.PI/180;
 const de=u==null||w==null?null:(Math.atan2(Math.sin(u*r)*(1-f)+Math.sin(w*r)*f,Math.cos(u*r)*(1-f)+Math.cos(w*r)*f)/r+360)%360;
 return{tmp:li(0),prob:sig(1),mm:sig(2),v:li(3),de,ra:sig(5)}}
/* entre dos puntos consultados se interpola por distancia; antes del primero y tras el último, el más cercano */
function enRuta(P,D,m,t){
 let b=0;while(b<P.length&&P[b].m<m)b++;
 if(b===0||b===P.length)return enHora(D,b?P.length-1:0,t);
 const A=enHora(D,b-1,t),B=enHora(D,b,t);if(!A||!B)return null;
 const f=(m-P[b-1].m)/((P[b].m-P[b-1].m)||1),li=k=>A[k]==null||B[k]==null?null:A[k]+(B[k]-A[k])*f;
 const de=A.de==null||B.de==null?null:(A.de+((B.de-A.de+540)%360-180)*f+360)%360;
 return{tmp:li('tmp'),prob:li('prob'),mm:li('mm'),v:li('v'),de,ra:li('ra')}}

/* tramos seguidos del mismo lado; los de menos de 2 km se unen al anterior */
function tramos(S){
 const junta=G=>G.reduce((o,g)=>{const l=o[o.length-1];if(l&&l.q===g.q)l.b=g.b;else o.push(Object.assign({},g));return o},[]);
 let G=junta(S.map(s=>({q:s.q,a:s.a,b:s.b})));
 for(;;){const i=G.findIndex(g=>g.b-g.a<2000);if(i<0||G.length<2)break;const j=i?i-1:1;G[j].a=Math.min(G[j].a,G[i].a);G[j].b=Math.max(G[j].b,G[i].b);G.splice(i,1);G=junta(G)}
 return G}

/* segundos desde la salida hasta el metro m */
function reloj(k,d){
 try{const c=window.AFFSR&&AFFSR.datos(d);if(c&&c.R.id===k.r.id){const f=c.R.len/k.len;return{de:'sesion',s:m=>c.tAt(m*f)*60}}}catch(e){console.error('AFFMETEO sesión',e)}
 return{de:'pacing',s:m=>AFFPACE.timeAt(k.R,m/1000)}}

function calcula(k,P,D,t0,R){
 const len=k.len,n=Math.max(1,Math.round(len/500)),S=[];
 const en=m=>{const t=t0+R.s(m)*1000,w=enRuta(P,D,m,t);if(!w||w.tmp==null||w.v==null||w.de==null)return null;
  const rum=rumbo(pos(k,Math.max(0,m-250)),pos(k,Math.min(len,m+250)));return Object.assign(w,{m,t,q:lado(rum,w.de)})};
 for(let i=0;i<n;i++){const s=en((i+.5)*len/n);if(!s)return null;s.a=i*len/n;s.b=(i+1)*len/n;S.push(s)}
 const min=a=>a.reduce((u,v)=>v<u?v:u),max=a=>a.reduce((u,v)=>v>u?v:u),con=f=>S.filter(s=>s[f]!=null);
 const G=tramos(S),tm=S.map(s=>s.tmp),pr=con('prob'),ra=con('ra');
 const X={S,G,en,seg:R.s,t0,fin:t0+R.s(len)*1000,tl:min(tm),th:max(tm),vmax:max(S.map(s=>s.v)),ra:ra.length?max(ra.map(s=>s.ra)):null,
  prob:pr.length?max(pr.map(s=>s.prob)):null,mm:S.some(s=>s.mm>=.1),llu:S.find(s=>s.prob!=null&&s.prob>=40)};
 X.sth=S.find(s=>s.tmp>=X.th-.35);X.stl=S[tm.indexOf(X.tl)];X.sll=X.prob==null?null:pr.find(s=>s.prob===X.prob);
 /* de dónde sopla de media (suma de vectores, pesada con la velocidad) */
 const r=Math.PI/180;X.de=(Math.atan2(S.reduce((u,s)=>u+s.v*Math.sin(s.de*r),0),S.reduce((u,s)=>u+s.v*Math.cos(s.de*r),0))/r+360)%360;
 return X}
const rosa=g=>CARD[Math.round(g/45)%8];
const FLOJO=10; /* km/h: por debajo no se habla de viento de cara */
const caras=X=>X.G.filter(g=>g.q===0).sort((a,b)=>(b.b-b.a)-(a.b-a.a));
const tramo=g=>'del km '+nf(g.a/1000)+' al '+nf(g.b/1000);
function frase(X){
 const C=caras(X),o=[];
 if(X.vmax<FLOJO)o.push('Viento flojo.');
 else if(!C.length)o.push('Sin tramos de viento de cara.');
 else if(C.length>2)o.push('Viento de cara en '+C.length+' tramos; el más largo, '+tramo(C[0])+'.');
 else o.push('Viento de cara '+C.slice().sort((a,b)=>a.a-b.a).map(tramo).join(' y ')+'.');
 if(X.llu)o.push('Posible lluvia desde las '+hh(X.llu.t)+'.');else if(X.prob!=null)o.push('Lluvia poco probable.');
 return o.join(' ')}
const grados=X=>nf(X.tl)===nf(X.th)?nf(X.tl)+'°':nf(X.tl)+' a '+nf(X.th)+'°';

/* ====================================================================
   PANTALLA */
let A=null;      /* ficha en pantalla: {id,r,k,P} */
const EN={};     /* consultas en curso */
const MAL={};    /* consultas fallidas: {t,m} */
let CUR=null;    /* punto marcado en la franja (metro) */
const ahora=ts=>{const d=isoL(ts),h=new Date(ts);return(d===hoy()?'hoy':d===masDias(hoy(),-1)?'ayer':'el '+fecha(d,{day:'numeric',month:'short'}).replace('.',''))+' a las '+h.getHours()+':'+p2(h.getMinutes())};

function estado(){
 const d=diaSel(A.id),H=horaSel(A.id,d),n=dias(d),o={d,h:H.h,de:H.de,n};
 if(n<0)o.no='pasada';else if(n>LEJOS)o.no='pronto';else if(!H.h)o.no='hora';else if(!A.P.length)o.no='casa';
 if(!o.no){o.url=consulta(A.P,d);const c=lee().c[o.url];if(c)o.c=c}
 return o}
function trae(url,forzar,np){
 const c=lee().c[url];
 if(EN[url]||(!forzar&&c&&Date.now()-c.ts<HORA)||(!forzar&&MAL[url]&&Date.now()-MAL[url].t<6e4))return;
 delete MAL[url];const n=np||A.P.length;
 EN[url]=pide(url,n).then(d=>{const o=lee();o.c[url]={ts:Date.now(),d};guarda(o)})
  .catch(e=>{console.error('AFFMETEO',e);MAL[url]={t:Date.now(),m:e.message}}).then(()=>{delete EN[url];pinta();document.dispatchEvent(new CustomEvent('aff-meteo'))})}

/* v270: la previsión de una ruta un día, sin ficha en pantalla (nivel de calor y línea de la sesión y de Pacing) */
const GEO={};
function datosDe(id){const r=AFFRUTAS.ruta(id);if(!r)return null;const k=id+'|'+r.t;
 if(!GEO[k])try{const a=AFFRUTAS.analiza(r);GEO[k]={id,r,k:a,P:puntos(a)}}catch(e){return null}
 return GEO[k]}
function dia(id,d){
 const G=datosDe(id);if(!G)return null;const n=dias(d),H=horaSel(id,d);
 if(n<0)return{no:'pasada',n};if(n>LEJOS)return{no:'pronto',n};if(!H.h)return{no:'hora',n};if(!G.P.length)return{no:'casa',n};
 const url=consulta(G.P,d),c=lee().c[url];trae(url,false,G.P.length);
 /* con más de 12 h y sin poder actualizar, no sirve */
 if(!c||Date.now()-c.ts>12*HORA)return{no:EN[url]?'cargando':'sin',n};
 const R=reloj(G.k,d),X=calcula(G.k,G.P,c.d,salida(d,H.h),R);
 return X?{X,R,h:H.h,ts:c.ts,n}:{no:'sin',n}}
/* las dos líneas azules, como en la ficha de la ruta */
function linea(id,d){
 d=d||diaSel(id);const m=dia(id,d);if(!m)return null;const H=horaSel(id,d),cu=cuando(d)+(H.h?' a las '+H.h.replace(/^0/,''):'');
 if(m.no)return{pasada:null,pronto:{l1:cu,l2:'Aún es pronto para la previsión'},hora:{l1:'El tiempo en la ruta',l2:'Pon la hora de salida'},casa:null,cargando:{l1:cu,l2:'Consultando la previsión…'},sin:{l1:cu,l2:'No se ha podido ver la previsión'}}[m.no];
 const X=m.X,C=caras(X);
 return{l1:cu+' · '+grados(X),l2:m.n>5?(X.llu?'Posible lluvia':'Orientativo')+' · viento del '+rosa(X.de):(X.vmax<FLOJO?'Viento flojo':C.length?'De cara '+tramo(C[0]):'Sin viento de cara')+(X.llu?' · posible lluvia '+hh(X.llu.t):'')}}
function abre(id,d){if(d)SEL[id]=d;AFFNAV.go(3);AFFRUTAS.ficha(id);setTimeout(()=>{const s=$('rtMz');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},350)}

function controles(E){
 return'<div class="mz-c"><label class="rt-f"><span>Día</span><input type="date" data-mz-in="d" value="'+E.d+'" min="'+hoy()+'"></label>'
  +'<div class="rt-f"><span>Hora de salida</span><div class="mz-h"><button type="button" data-mz="menos" aria-label="Salir 30 minutos antes">−</button>'
  +'<input type="time" data-mz-in="h" value="'+E.h+'" aria-label="Hora de salida"><button type="button" data-mz="mas" aria-label="Salir 30 minutos después">+</button></div></div></div>'}
const nota=t=>'<p class="rt-n">'+t+'</p>';
const aviso=t=>'<p class="rt-msg rt-w" role="status">'+t+'</p>';
const caja=(a,b,c)=>'<div><span>'+a+'</span><b>'+b+'</b><span>'+c+'</span></div>';
const origen=()=>nota('Datos de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0).');

function pinta(){
 const sec=$('rtMz'),lin=$('rtMzL');if(!A||!sec||!lin||sec.dataset.id!==A.id)return;
 const E=estado();if(E.url)trae(E.url);
 const foco=sec.contains(document.activeElement)?document.activeElement.dataset.mz:null;
 let h='<h2>El tiempo en la ruta</h2>'+controles(E),l1='El tiempo en la ruta',l2='',X=null,R=null;
 const cuandoH=cuando(E.d)+(E.h?' a las '+E.h.replace(/^0/,''):'');
 if(E.no==='pasada'){h+=aviso('Esa fecha ya ha pasado.');l2='La fecha elegida ya ha pasado'}
 else if(E.no==='pronto'){const t='Aún es pronto: la previsión se enseña desde '+LEJOS+' días antes, a partir del '+fecha(masDias(E.d,-LEJOS),{day:'numeric',month:'long'})+'.';h+=nota(t);l1=cuandoH;l2='Aún es pronto para la previsión'}
 else if(E.no==='hora'){h+=nota('Pon la hora de salida para ver la previsión.');l2='Pon la hora de salida'}
 else if(E.no==='casa'){h+=nota('Toda la ruta queda a menos de 1 km de la salida o del final: no se consulta, para no enviar esa zona.');l2='Sin previsión para esta ruta'}
 else{
  const busca=!!EN[E.url],mal=MAL[E.url];
  if(E.c){R=reloj(A.k,E.d);X=calcula(A.k,A.P,E.c.d,salida(E.d,E.h),R)}
  l1=cuandoH;
  if(!X){
   if(busca){h+=nota('Consultando la previsión…');l2='Consultando la previsión…'}
   else{h+=aviso(esc(mal?mal.m:'La previsión no cubre toda la salida a esa hora.'))+'<button type="button" class="rt-b" data-mz="act">Reintentar</button>';l2='No se ha podido ver la previsión'}
  }else{
   const C=caras(X),corto=E.n>5;
   l1=cuandoH+' · '+grados(X);
   l2=(X.vmax<FLOJO?'Viento flojo':C.length?'De cara '+tramo(C[0]):'Sin viento de cara')+(X.llu?' · posible lluvia '+hh(X.llu.t):'');
   if(mal)h+=aviso(esc(mal.m)+' Se enseña la previsión guardada.');
   if(E.n>=3)h+='<p class="mz-or">Orientativo: faltan '+E.n+' días.</p>';
   if(corto){
    l2=(X.llu?'Posible lluvia':'Orientativo')+' · viento del '+rosa(X.de);
    h+='<div class="rt-3">'+caja('Temperatura',grados(X),'aprox.')+caja('Lluvia',X.prob==null?'—':nf(X.prob)+' %','probabilidad')+caja('Viento',nf(X.vmax)+' km/h','del '+rosa(X.de))+'</div>'
     +nota('A '+E.n+' días solo vale como tendencia. El detalle por tramos sale desde 5 días antes.')
   }else{
    h+='<p class="mz-f">'+frase(X)+'</p><div class="rt-3">'
     +caja('Temperatura',grados(X),X.th-X.tl<1?'sin cambios':'máx. hacia las '+hh(X.sth.t))
     +caja('Lluvia',X.prob==null?'—':nf(X.prob)+' %',X.prob==null?'sin dato':X.prob<1?'probabilidad':'hacia las '+hh(X.sll.t))
     +caja('Viento',nf(X.vmax)+' km/h',X.ra==null?'del '+rosa(X.de):'rachas '+nf(X.ra))+'</div>'
     +'<svg id="mzG" class="rt-gr" role="img" aria-label="Perfil con viento, probabilidad de lluvia y temperatura por kilómetro"></svg>'
     +'<p class="rt-ley">'+NOM.map((t,i)=>'<span><i style="background:'+COL[i]+'"></i>'+may(t)+'</span>').join('')+'</p>'
     +'<div id="mzCur" class="rt-cur" role="status"></div>';
   }
   h+=nota('Previsión de '+ahora(E.c.ts)+'. Llegada hacia las '+hh(X.fin)+'. Horas de paso aproximadas, sin paradas, '+(R.de==='sesion'?'con los vatios de tu sesión':'con los % de Pacing')+'.'
     +(E.de==='mano'?'':' Hora de salida '+E.de+'.')+' Cambiar aquí el día o la hora no toca el Planificador.')
    +nota('Viento medido a 10 m de altura. En valles y puertos puede ser muy distinto, y las tormentas de montaña fallan más. No es un aviso de seguridad'+(A.alto>1000?': en montaña, mira también el boletín de AEMET o Météo-France':'')+'.')
    +'<button type="button" class="rt-b" data-mz="act"'+(busca?' disabled':'')+'>'+(busca?'Actualizando…':'Actualizar previsión')+'</button>'+origen();
  }
 }
 sec.innerHTML=h;sec.hidden=false;
 lin.innerHTML='<span><b>'+esc(l1)+'</b><small>'+esc(l2)+'</small></span><i aria-hidden="true">›</i>';lin.hidden=false;
 if(X&&$('mzG'))dibuja(X);
 if(foco){const b=sec.querySelector('[data-mz="'+foco+'"]');if(b)b.focus({preventScroll:true})}}

function dibuja(X){
 const el=$('mzG'),k=A.k,len=k.len,W=el.clientWidth||320,x=m=>m/len*W,f=v=>v.toFixed(1);
 const base=72,lo=Math.min(...k.s),hi=Math.max(Math.max(...k.s),lo+100),y=v=>base-(v-lo)/(hi-lo)*60;
 const linea=k.x.map((m,i)=>f(x(m))+' '+f(y(k.s[i]))).join('L');
 const rot=(yy,t)=>'<text x="0" y="'+yy+'">'+t+'</text>';
 let o='<path fill="#E4E1EC" d="M0 '+base+'L'+linea+'L'+W+' '+base+'Z"/><path fill="none" stroke="#8d889f" stroke-width="1.2" d="M'+linea+'"/>';
 o+=rot(94,'Viento');
 X.G.forEach(g=>{const a=x(g.a)+.8,b=x(g.b)-.8,t=may(NOM[g.q]);o+='<rect x="'+f(a)+'" y="100" width="'+f(Math.max(1,b-a))+'" height="24" rx="6" fill="'+COL[g.q]+'"/>';
  if(b-a>56)o+='<text class="'+(g.q?'rt-b7':'rt-bl')+'" text-anchor="middle" x="'+f((a+b)/2)+'" y="116">'+t+'</text>'});
 o+=rot(144,'Lluvia (probabilidad)');
 const nb=24;for(let i=0;i<nb;i++){const s=X.en((i+.5)*len/nb);if(!s||s.prob==null)continue;const h=Math.max(2,s.prob/100*40);
  o+='<rect x="'+f(i*W/nb+1.2)+'" y="'+f(190-h)+'" width="'+f(W/nb-2.4)+'" height="'+f(h)+'" rx="2" fill="'+(s.prob>=40?'#3E7FC1':'#B5D3EE')+'"/>'}
 o+='<path stroke="#E3E0EE" d="M0 190.500H'+W+'"/>'+rot(210,'Temperatura');
 const ty=v=>X.th-X.tl<1?240:252-(v-X.tl)/(X.th-X.tl)*24;
 o+='<path fill="none" stroke="#C4742A" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" d="M'+X.S.map(s=>f(x(s.m))+' '+f(ty(s.tmp))).join('L')+'"/>';
 const num=(s,yy)=>'<text class="rt-b7" text-anchor="middle" x="'+f(Math.max(14,Math.min(W-14,x(s.m))))+'" y="'+yy+'">'+nf(s.tmp)+'°</text>';
 o+=num(X.sth,f(Math.max(210,ty(X.th)-6)));if(X.th-X.tl>=1)o+=num(X.stl,268);
 /* horas en punto y el km por el que se pasa */
 const metro=t=>{let a=0,b=len;for(let i=0;i<30;i++){const c=(a+b)/2;if(X.t0+X.seg(c)*1000<t)a=c;else b=c}return b};
 const d0=new Date(X.t0);let ult=0;
 o+='<text y="286" x="0">'+hh(X.t0)+'</text><text y="302" x="0" class="mz-km">km 0</text>';
 const H=[];for(let t=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate(),d0.getHours()+1).getTime();t<X.fin;t+=HORA)H.push(t);
 H.forEach(t=>{const m=metro(t),X1=x(m);if(X1-ult<46||W-X1<22)return;ult=X1;
  o+='<path stroke="#C9C5D6" stroke-dasharray="2 3" d="M'+f(X1)+' 12V272"/><text y="286" text-anchor="middle" x="'+f(X1)+'">'+hh(t)+'</text><text y="302" text-anchor="middle" class="mz-km" x="'+f(X1)+'">'+nf(m/1000)+'</text>'});
 el.setAttribute('viewBox','0 0 '+W+' 308');el.style.height='308px';el.innerHTML=o+'<g id="mzM"></g>';
 const marca=m=>{
  CUR=m=Math.max(0,Math.min(len,m));const s=X.en(m);if(!s)return;const q=(X.G.find(g=>m<=g.b+1)||X.G[X.G.length-1]).q,X1=f(x(m));
  $('mzM').innerHTML='<path stroke="#14141A" stroke-width="1.600" d="M'+X1+' 8V272"/><circle cx="'+X1+'" cy="'+f(y(altEn(k,m)))+'" r="5.500" fill="#fff" stroke="#14141A" stroke-width="2.500"/>';
  $('mzCur').innerHTML='<b>km '+nf(m/1000)+' · hacia las '+hh(s.t)+' · '+nf(s.tmp)+' °C</b><span>Viento del '+rosa(s.de)+', '+nf(s.v)+' km/h'+(s.v<FLOJO?' (flojo)':', '+NOM[q])+(s.ra==null?'':' · rachas '+nf(s.ra))+'</span>'
   +(s.prob==null?'':'<span>Lluvia '+nf(s.prob)+' %'+(s.mm>=.1?' · '+nf(s.mm,1)+' mm en esa hora':'')+'</span>')};
 const dedo=e=>{const b=el.getBoundingClientRect();marca((e.clientX-b.left)/b.width*len)};
 el.onpointerdown=dedo;el.onpointermove=e=>{if(e.pointerType!=='mouse'||e.buttons)dedo(e)};
 const c=caras(X)[0];marca(CUR!=null?CUR:c?c.a+(c.b-c.a)/2:len/2)}
function altEn(k,m){const i=Math.max(0,k.x.findIndex(v=>v>=m));if(!i)return k.s[m>0?k.s.length-1:0];const a=k.x[i-1],b=k.x[i];return k.s[i-1]+(k.s[i]-k.s[i-1])*(m-a)/((b-a)||1)}

function monta(id){
 const sec=$('rtMz');if(!sec)return;
 if(!A||A.id!==id)CUR=null;A=null;
 const r=AFFRUTAS.ruta(id);if(!r)return;
 let k;try{k=AFFRUTAS.analiza(r)}catch(e){return}
 A={id,r,k,P:puntos(k),alto:k.s.reduce((u,v)=>v>u?v:u)};sec.dataset.id=id;pinta()}

function cambia(que,v){
 if(!A)return;const d=diaSel(A.id);
 if(que==='d'){if(!/^20\d\d-\d\d-\d\d$/.test(v))return pinta();SEL[A.id]=v;CUR=null}
 else{const o=lee();if(hhmm(v))o.h[A.id+'|'+d]=hhmm(v);else delete o.h[A.id+'|'+d];SEL[A.id]=d;guarda(o)}
 pinta()}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#rtMzL,[data-mz]');if(!t||!A)return;e.preventDefault();
 try{
  if(t.id==='rtMzL'){const s=$('rtMz');if(s)s.scrollIntoView({behavior:'smooth',block:'start'});return}
  const a=t.dataset.mz,E=estado();
  if(a==='act'){if(E.url){trae(E.url,true);pinta()}}
  else{let m=9*60;if(E.h){const[x,y]=E.h.split(':').map(Number);m=x*60+y+(a==='mas'?30:-30)}m=(m+1440)%1440;cambia('h',p2(Math.floor(m/60))+':'+p2(m%60))}
 }catch(x){console.error('AFFMETEO',x)}});
document.addEventListener('change',e=>{const i=e.target;if(i.dataset&&i.dataset.mzIn)try{cambia(i.dataset.mzIn,i.value)}catch(x){console.error('AFFMETEO',x)}});
let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth===w0)return;w0=innerWidth;if(A&&$('rtMz'))pinta()});
window.AFFMETEO={version:'v270',dia,linea,abre,key:KEY,monta,puntos,consulta,lado,tramos,enHora};
}catch(e){console.error('AFFMETEO (aff-meteo.js)',e)}})();
