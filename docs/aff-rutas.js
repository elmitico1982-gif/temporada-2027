/* AFF · aff-rutas.js (v269: hueco para «El tiempo en la ruta», aff-meteo.js; v267; v265, M18; nace en v259, M15 fase 1) — Temporada › Rutas: creador en el mapa (ruta y sector), biblioteca, «Recorrido» al añadir o editar una prueba y paso a Pacing.
   Clave «aff-rutas-v1» = {v:1, r:{id:{n,p,tr,len,g,c,w,t}}}; lo borrado queda {t,del:1}. En copia y sincronización.
     p  = puntos marcados [[lat,lon,recto],…] (vacío si la ruta viene de un GPX) · tr = trazado comprimido (lat, lon y altitud)
     w  = fuentes y avisos del GPX [[lat,lon,texto],…] · len, g (desnivel) y c (puertos) salen del cálculo de Pacing
   La prueba y su ruta se unen en el recorrido de Pacing: UP.pacing.rt[prueba].ruta = id. Cargar otro GPX en Pacing deshace la unión.
   Duración: con ruta y sin duración escrita, se guarda la de Pacing al cuarto de hora (UP.eventDetails[prueba].durAuto la marca como automática).
   Mapa: Leaflet desde cdnjs y teselas de OpenStreetMap. Trazado y altitud: Valhalla (servidor público, sin garantía).
   v262: el sector se crea tramo a tramo (lo marcado no se recalcula) y se puede recortar de una ruta guardada.
     S.seg[i] = trazado entre S.p[i] y S.p[i+1]; «Invertir» da la vuelta a lo guardado, sin volver a pedirlo.
   v265: lista A–Z con buscador, filtros, favoritas (f:1, sube t) y papelera; ficha con perfil y mapa unidos, reparto, partes y subidas.
     Puertos y tiempos: los de Pacing (climbs y simulate). Además, solo en la ficha: «Corta y dura» (≥ 1 km al 7 %) y «Muro» (≥ 600 m al 12 %), fuera de los puertos.
   No toca aff-core.js ni el Planificador. Marcha atrás: la de la v265.
   v266: tiempo estimado al crear la ruta y en su ficha (en Z2 y apretando en los puertos), y botones con icono en el creador.
   v267: recuento de puertos de lo guardado con la detección nueva de Pacing. cv = versión de la detección con la que se contó c; no sube t. */
(function(){try{
if(window.AFFRUTAS||!window.AFFNAV||!window.AFFPACE)return;
const VALHALLA='https://valhalla1.openstreetmap.de';
const LEAF='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min';
const TILES='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const KEY='aff-rutas-v1',LIBRE='libre',MAXP=10;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
const hm=h=>{const m=Math.round(h*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dia=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');

/* ---------- almacén ---------- */
const lee=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1&&o.r)return o}catch(e){}return{v:1,r:{}}};
const guarda=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){console.error('AFFRUTAS',e);return false}};
const NOG='No se ha podido guardar: el almacenamiento está lleno o bloqueado.';
const una=id=>{const r=lee().r[id];return r&&!r.del?Object.assign({id},r):null};
const todas=()=>{const o=lee();return Object.keys(o.r).filter(k=>!o.r[k].del).map(k=>Object.assign({id:k},o.r[k])).sort((a,b)=>b.t-a.t||(a.id<b.id?-1:1))};
const nuevoId=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

/* ---------- geometría y compresión ---------- */
function dist(a,b){const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2),y=Math.sin((b[1]-a[1])*r/2);
 return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*r)*Math.cos(b[0]*r)*y*y))}
/* quita puntos que no aportan: menos de 4 m de separación en el plano y 1,5 m en altitud respecto a la recta */
function simplifica(P){
 if(P.length<3)return P.slice();
 const keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const st=[[0,P.length-1]],X=[0];
 for(let i=1;i<P.length;i++)X.push(X[i-1]+dist(P[i-1],P[i]));
 while(st.length){const[a,b]=st.pop();if(b-a<2)continue;
  const A=P[a],B=P[b],ky=111320,kx=ky*Math.cos(A[0]*Math.PI/180),dx=(B[1]-A[1])*kx,dy=(B[0]-A[0])*ky,l=dx*dx+dy*dy,span=X[b]-X[a];
  let m=0,at=-1;
  for(let i=a+1;i<b;i++){const px=(P[i][1]-A[1])*kx,py=(P[i][0]-A[0])*ky,f=l?Math.max(0,Math.min(1,(px*dx+py*dy)/l)):0,
    h=Math.hypot(px-f*dx,py-f*dy)/4,v=Math.abs(P[i][2]-(A[2]+(B[2]-A[2])*(span?(X[i]-X[a])/span:0)))/1.5,e=Math.max(h,v,(X[i]-X[i-1])>400?2:0);
   if(e>m){m=e;at=i}}
  if(m>1){keep[at]=1;st.push([a,at],[at,b])}}
 return P.filter((_,i)=>keep[i])}
/* [[lat,lon,alt]] → texto: diferencias en enteros (1e-5 grados y decímetros), formato de polilínea */
function cod(P){let la=0,lo=0,el=0,o='';
 const n=v=>{v=v<0?~(v<<1):v<<1;while(v>=32){o+=String.fromCharCode((32|(v&31))+63);v>>>=5}o+=String.fromCharCode(v+63)};
 P.forEach(p=>{const a=Math.round(p[0]*1e5),b=Math.round(p[1]*1e5),c=Math.round(p[2]*10);n(a-la);n(b-lo);n(c-el);la=a;lo=b;el=c});return o}
function dec(t){const o=[];let i=0,la=0,lo=0,el=0;
 const n=()=>{let r=0,k=0,b;do{b=t.charCodeAt(i++)-63;r|=(b&31)<<k;k+=5}while(b>=32);return r&1?~(r>>1):r>>1};
 while(i<t.length){la+=n();lo+=n();el+=n();o.push([la/1e5,lo/1e5,el/10])}return o}
const xml=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function gpxDe(name,T,W){
 return'<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="aff-rutas" xmlns="http://www.topografix.com/GPX/1/1">'
  +(W||[]).map(w=>'<wpt lat="'+w[0]+'" lon="'+w[1]+'"><name>'+xml(w[2])+'</name>'+(w[3]?'<sym>'+xml(w[3])+'</sym>':'')+'</wpt>').join('')
  +'<trk><name>'+xml(name)+'</name><trkseg>'+T.map(p=>'<trkpt lat="'+p[0].toFixed(5)+'" lon="'+p[1].toFixed(5)+'"><ele>'+p[2].toFixed(1)+'</ele></trkpt>').join('')+'</trkseg></trk></gpx>'}
const gpx=r=>gpxDe(r.n,dec(r.tr),r.w);
/* un solo cálculo de distancia, desnivel y puertos en toda la web: el de Pacing */
function cifras(r){const rt=AFFPACE.parseGpx(gpx(r)),p=AFFPACE.profile(rt);return{rt,pr:p,C:AFFPACE.climbs(p),len:rt.len,g:Math.round(p.up)}}
const linea=r=>nf(r.len/1000,1)+' km · '+nf(r.g)+' m · '+(r.c?r.c+(r.c===1?' puerto':' puertos'):'sin puertos');
const CV=2;
/* cuenta otra vez los puertos de las rutas guardadas con una detección anterior: una sola vez por ruta */
function recuenta(){
 const o=lee();let n=0;
 Object.keys(o.r).forEach(k=>{const r=o.r[k];if(r.del||r.cv===CV)return;try{r.c=cifras(r).C.length;r.cv=CV;n++}catch(e){console.error('AFFRUTAS recuento',e)}});
 if(n)guarda(o)}
function guardaRuta(id,data){
 const o=lee(),old=o.r[id]||{},r=Object.assign({},old,data,{t:Date.now()});delete r.del;
 const k=cifras(r);r.len=k.len;r.g=k.g;r.c=k.C.length;r.cv=CV;o.r[id]=r;
 if(!guarda(o))throw Error(NOG);return Object.assign({id},r)}

/* ---------- GPX de fuera (organizador o descargado) ---------- */
function deGpx(txt,file){
 const g=AFFPACE.parseGpx(txt); /* valida: altitud, de 2 a 500 km */
 const x=new DOMParser().parseFromString(txt,'application/xml');
 let pts=[...x.getElementsByTagName('trkpt')];if(!pts.length)pts=[...x.getElementsByTagName('rtept')];
 const P=[];pts.forEach(p=>{const la=parseFloat(p.getAttribute('lat')),lo=parseFloat(p.getAttribute('lon')),e=p.getElementsByTagName('ele')[0],h=e?parseFloat(e.textContent):NaN;
  if(isFinite(la)&&isFinite(lo)&&isFinite(h))P.push([la,lo,h])});
 const W=[...x.getElementsByTagName('wpt')].slice(0,100).map(w=>{const tx=n=>{const e=w.getElementsByTagName(n)[0];return e?e.textContent.trim():''};
  return[+w.getAttribute('lat'),+w.getAttribute('lon'),tx('name').slice(0,30),(tx('sym')+' '+tx('type')).trim().slice(0,30)]}).filter(w=>isFinite(w[0])&&isFinite(w[1]));
 return{n:(g.name||String(file||'').replace(/\.gpx$/i,'')||'Ruta').slice(0,60),p:[],tr:cod(simplifica(P)),w:W}}

/* ---------- Pacing ---------- */
const st=()=>AFFPACE.state();
const rtDe=k=>st().rt[k]||null;
/* carga la ruta en Pacing, en la etapa (o «libre») indicada, por el mismo camino que un GPX */
function aPacing(k,r){
 const d=st(),prev=d.sel;d.sel=k;
 let ok=false;try{ok=AFFPACE.importText(gpx(r),r.n)}finally{d.sel=prev}
 if(ok){d.rt[k].ruta=r.id;delete d.rt[k].dj;AFFPACE.save()}
 return ok}
const firma=r=>Math.round(r.len)+'|'+r.g;
function quita(k){
 const d=st();if(!d.rt[k])return;let suya=false;
 try{suya=!!(window.AFA&&AFA.ruta()===k)}catch(e){}
 delete d.rt[k];AFFPACE.save();
 if(suya)try{if(window.AVRUTA&&AVRUTA.quitar)AVRUTA.quitar(true)}catch(e){console.error(e)}
 duraciones()}

/* ---------- pruebas ---------- */
const num=(s,re)=>{const m=String(s||'').match(re);if(!m)return null;const v=Number(m[1].replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return isFinite(v)?v:null};
const kmDe=e=>num(e[2],/([\d.,]+)\s*km/i),eleDe=e=>num(e[2],/([\d.,]+)\s*m(?![a-z])/i);
function etapas(){try{const o=[];eventCompetitionBlocks().forEach(b=>b.stages.forEach(e=>o.push({k:competitionEventKey(e),e,b})));return o}catch(e){return[]}}
const etapa=k=>etapas().find(x=>x.k===k)||null;
const det=k=>(UP.eventDetails||{})[k]||{};
const cuarto=h=>Math.max(.25,Math.round(h*4)/4);
const horasPacing=k=>{try{const d=AFFPACE.stageData(k);return d&&d.R&&d.R.T>0?d.R.T/3600:0}catch(e){console.error(e);return 0}};
/* duración automática: solo en pruebas con ruta (o que ya la tenían automática) y mientras no se escriba otra */
function duraciones(){
 let cambia=false;const t=today();
 etapas().forEach(x=>{
  if(x.e[1]<t)return;
  const d=det(x.k),auto=d.durAuto!=null&&d.durAuto!=='',escrita=d.durationHours!=null&&String(d.durationHours)!=='';
  if(escrita&&!(auto&&Number(d.durationHours)===Number(d.durAuto))){if(auto){delete d.durAuto;cambia=true}return}
  const rt=rtDe(x.k);
  if(!rt){if(auto){d.durationHours='';delete d.durAuto;cambia=true}return}
  if(!rt.ruta&&!auto)return;
  const h=horasPacing(x.k);if(!h)return;
  const v=String(cuarto(h));
  if(String(d.durationHours)!==v||String(d.durAuto)!==v){UP.eventDetails=UP.eventDetails||{};UP.eventDetails[x.k]=Object.assign({},d,{durationHours:v,durAuto:v});cambia=true}});
 /* sin repintar el formulario (se cerraría lo abierto): se actualizan su campo, Objetivos y Nutrición */
 if(cambia){AFFPACE.save();
  document.querySelectorAll('#season [data-event-editor]').forEach(el=>{const i=el.querySelector('[data-field="stageDuration"]');if(!i||i===document.activeElement||i.value!==i.defaultValue)return;const v=det(el.dataset.eventEditor).durationHours||'';i.value=v;i.defaultValue=v});
  try{if(window.AFFOBJ)AFFOBJ.render();if(window.NUT&&NUT.refresh)NUT.refresh()}catch(e){console.error(e)}}
 return cambia}
let dp=0;const luegoDur=()=>{clearTimeout(dp);dp=setTimeout(()=>{try{duraciones()}catch(e){console.error('AFFRUTAS duración',e)}},300)};

/* cambios de nombre o fecha: el recorrido y sus fuentes siguen a la prueba */
function envuelve(name,fn){const o=window[name];if(typeof o!=='function')return;window[name]=function(){return fn(o,this,arguments)}}
envuelve('updateEventRecord',(o,self,a)=>{
 const old=a[0],data=a[1],r=o.apply(self,a);
 try{const k=competitionEventKey([data.name,data.date]),d=st();
  if(k!==old){['rt','fu','del'].forEach(p=>{const m=d[p];if(m&&m[old]!==undefined){m[k]=m[old];delete m[old]}});if(d.sel===old)d.sel=k;if(DR['e:'+old]){delete DR['e:'+old]}}
  else delete DR['e:'+old];
  delete MSGF['e:'+old];
  /* lo que se guarda a mano manda: no se vuelve a preguntar por esta ruta */
  const rt=d.rt[k],ru=rt&&rt.ruta&&una(rt.ruta);if(ru)rt.dj=firma(ru);
  AFFPACE.save();luegoDur()}catch(e){console.error('AFFRUTAS editar',e)}
 return r});
/* alta: la clave de la prueba no existe hasta guardar; la ruta se asocia después */
const filas=sel=>[...document.querySelectorAll(sel)].map(r=>r.dataset.rtId||'');
function asocia(list){
 let n=0;list.forEach(x=>{const r=x.id&&una(x.id);if(!r)return;try{const k=competitionEventKey([x.name,x.date]);if(aPacing(k,r)){st().rt[k].dj=firma(r);AFFPACE.save();n++}}catch(e){console.error('AFFRUTAS asociar',e)}});
 if(n)luegoDur()}
envuelve('addSingleEvent',(o,self,a)=>{const ids=filas('#season [data-create-prueba] [data-stage-row]'),r=o.apply(self,a);delete DR.alta;asocia([{id:ids[0],name:a[0].name,date:a[0].date}]);return r});
envuelve('createCompetitionWithStages',(o,self,a)=>{const ids=filas('#season [data-create-prueba] [data-stage-row]'),r=o.apply(self,a);delete DR.alta;
 asocia(a[0].stages.map((s,i)=>({id:ids[i],name:s.name||a[0].name+' · etapa '+(i+1),date:s.date})));return r});
envuelve('addCompetitionStage',(o,self,a)=>{const f=[...document.querySelectorAll('#season [data-add-stage-form]')].find(x=>x.dataset.addStageForm===a[0]),id=f&&f.dataset.rtId,r=o.apply(self,a);delete DR['n:'+a[0]];asocia([{id,name:a[1].name,date:a[1].date}]);return r});

/* ====================================================================
   BLOQUE «RECORRIDO» EN LOS FORMULARIOS DE PRUEBAS */
const DR={};   /* lo escrito y aún sin guardar, para no perderlo al ir al creador y volver */
const ASK={};  /* confirmaciones en curso */
const contenedores=()=>{const s=$('season');if(!s)return[];const o=[];
 const a=s.querySelector('[data-create-prueba]');if(a)o.push({id:'alta',el:a});
 s.querySelectorAll('[data-event-editor]').forEach(el=>o.push({id:'e:'+el.dataset.eventEditor,el}));
 s.querySelectorAll('[data-add-stage-form]').forEach(el=>o.push({id:'n:'+el.dataset.addStageForm,el}));return o};
function captura(c){
 if(c.id==='alta'){const v=k=>{const e=c.el.querySelector('[data-field="'+k+'"]');return e?e.value:''};
  DR.alta={f:{kind:v('kind'),name:v('name'),priority:v('priority'),profile:v('profile')},rows:[...c.el.querySelectorAll('[data-stage-row]')].map(r=>{const o={rtId:r.dataset.rtId||''};r.querySelectorAll('[data-s]').forEach(i=>o[i.dataset.s]=i.value);return o}),
   open:!!(c.el.closest('details')||{}).open}}
 /* en una prueba ya guardada solo se recuerda lo cambiado: lo demás sale de lo guardado */
 else{const f={};c.el.querySelectorAll('input[data-field]').forEach(i=>{if(i.value!==i.defaultValue)f[i.dataset.field]=i.value});DR[c.id]={f,rtId:c.el.dataset.rtId||''}}}
function repone(c){
 const d=DR[c.id];if(!d)return;
 const pon=(e,v)=>{if(e&&v!=null){e.value=v}};
 if(c.id==='alta'){
  const k=c.el.querySelector('[data-field="kind"]');pon(k,d.f.kind);if(k&&k.onchange)k.onchange();
  const add=c.el.querySelector('[data-add-row]');while(add&&add.onclick&&c.el.querySelectorAll('[data-stage-row]').length<d.rows.length)add.onclick();
  ['name','priority','profile'].forEach(f=>pon(c.el.querySelector('[data-field="'+f+'"]'),d.f[f]));
  const p=c.el.querySelector('[data-field="profile"]');if(p&&p.onchange)p.onchange();
  [...c.el.querySelectorAll('[data-stage-row]')].forEach((r,i)=>{const o=d.rows[i];if(!o)return;r.dataset.rtId=o.rtId;r.querySelectorAll('[data-s]').forEach(x=>pon(x,o[x.dataset.s]))});
  if(d.open){const x=c.el.closest('details');if(x)x.open=true}}
 else{c.el.querySelectorAll('[data-field]').forEach(i=>pon(i,d.f[i.dataset.field]));if(d.rtId)c.el.dataset.rtId=d.rtId}}

const mini=(r,cls)=>{const P=dec(r.tr);if(P.length<2)return'';const k=Math.cos(P[0][0]*Math.PI/180),step=Math.max(1,Math.floor(P.length/80)),Q=P.filter((_,i)=>i%step===0||i===P.length-1).map(p=>[p[1]*k,-p[0]]);
 const xs=Q.map(q=>q[0]),ys=Q.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,z=Math.min(52/(w||1e-9),38/(h||1e-9));
 return'<svg class="'+(cls||'rt-mini')+'" viewBox="0 0 64 48" aria-hidden="true"><polyline points="'+Q.map(q=>(6+(52-w*z)/2+(q[0]-x0)*z).toFixed(1)+','+(5+(38-h*z)/2+(q[1]-y0)*z).toFixed(1)).join(' ')+'"/></svg>'};
const btn=(a,t,cl,extra)=>'<button type="button" class="rt-b '+(cl||'')+'" data-rt="'+a+'"'+(extra||'')+'>'+t+'</button>';
const fileBtn=(a,t,cl)=>'<label class="rt-b '+(cl||'')+'" tabindex="0">'+t+'<input type="file" accept=".gpx,application/gpx+xml,application/octet-stream,text/xml" data-rt-file="'+a+'" hidden></label>';
const MSGF={};
/* v272 (M24): filas de redondos con el módulo común; los data-rt son los de siempre */
const IB=()=>window.AFFIB;
const ibBot=L=>'<div class="ib-bot">'+L.join('')+'</div>';
const ibFile=(a,t,dato,cl)=>'<label class="ib-red ib-a '+cl+'" tabindex="0"><i class="ib-i">'+IB().ico('sube')+'</i><span data-ib>'+t+'</span><input type="file" accept=".gpx,application/gpx+xml,application/octet-stream,text/xml" '+dato+' hidden></label>';
function bloqueHtml(t){
 /* t = {c: contenedor, row: fila del alta o null} */
 const key=t.key,id=t.row?t.row.dataset.rtId:t.el.dataset.rtId,rt=key?rtDe(key):null,ruta=una(key?(rt&&rt.ruta):id),msg=MSGF[t.tid];
 let h='';
 if(ruta){
  h+='<div class="rt-rc">'+mini(ruta)+'<div><b>'+esc(ruta.n)+'</b><small>'+linea(ruta)+'</small></div></div><p class="rt-n">Distancia y desnivel, puestos desde la ruta. La duración es la de Pacing mientras no escribas otra.</p>';
  if(key){const x=etapa(key);if(x){const a=kmDe(x.e),b=eleDe(x.e),kn=Math.round(ruta.len/100)/10;
    if((a!==kn||b!==ruta.g)&&rt.dj!==firma(ruta))h+='<div class="rt-ask"><p>La ruta da <b>'+nf(kn,1)+' km · '+nf(ruta.g)+' m</b>. La prueba tiene '+(a==null?'—':nf(a,1))+' km · '+(b==null?'—':nf(b))+' m.</p><div class="rt-2">'+btn('actualiza','Actualizar la prueba','rt-p')+btn('dejar','Dejar como está')+'</div></div>'}}
  h+='<div class="rt-2">'+btn('editar','Editar ruta')+btn('quitar','Quitar ruta')+'</div>'}
 else{
  h+='<b class="rt-h">Recorrido</b>';
  if(rt)h+='<p class="rt-n">GPX cargado en Pacing: '+nf(rt.len/1000,1)+' km. Si eliges una ruta, lo sustituye.</p>';
  else h+='<p class="rt-n">Crea la ruta y se rellenan distancia y desnivel. También puedes escribirlos a mano. Si el organizador da un GPX, mejor cárgalo.</p>';
  h+=(IB()?ibBot([IB().red('data-rt="crear"','map','Crear ruta','y'),IB().red('data-rt="elegir"','ruta','Mis rutas','g'),ibFile('form','Cargar GPX','data-rt-file="form"','rt-file')]):btn('crear','Crear ruta en el mapa','rt-p')+'<div class="rt-2">'+btn('elegir','Elegir una mía')+fileBtn('form','Cargar GPX')+'</div>')+(rt?btn('quitar','Quitar ruta','rt-del'):'')}
 return h+(msg?'<p class="rt-msg" role="status">'+esc(msg)+'</p>':'')}
function destinos(){
 const o=[];contenedores().forEach(c=>{
  if(c.id==='alta')c.el.querySelectorAll('[data-stage-row]').forEach((row,i)=>o.push({tid:'alta:'+i,c,el:row,row,key:null,km:row.querySelector('[data-s="km"]'),ele:row.querySelector('[data-s="ele"]'),dur:row.querySelector('[data-s="dur"]')}));
  else if(c.id[0]==='e')o.push({tid:c.id,c,el:c.el,row:null,key:c.el.dataset.eventEditor,km:c.el.querySelector('[data-field="stageKm"]'),ele:c.el.querySelector('[data-field="stageEle"]'),dur:c.el.querySelector('[data-field="stageDuration"]')});
  else o.push({tid:c.id,c,el:c.el.querySelector('div')||c.el,cont:c.el,row:null,key:null,km:c.el.querySelector('[data-field="newStageKm"]'),ele:c.el.querySelector('[data-field="newStageEle"]'),dur:c.el.querySelector('[data-field="newStageDuration"]')})});
 /* en «Nueva etapa» el id de la ruta va en el formulario, no en la rejilla */
 o.forEach(t=>{if(t.cont){const h=t.el;t.el=t.cont;t.host=h}else t.host=t.el});
 return o}
const horasRuta=r=>{const d=st();try{d.rt._rt=AFFPACE.parseGpx(gpx(r));return horasPacing('_rt')}catch(e){return 0}finally{delete d.rt._rt}};
function decora(){
 const s=$('season');if(!s)return;
 contenedores().forEach(c=>{if(!c.el.dataset.rtR){c.el.dataset.rtR='1';repone(c);c.el.addEventListener('input',()=>captura(c));c.el.addEventListener('change',()=>captura(c))}});
 destinos().forEach(t=>{
  let b=t.host.querySelector(':scope>.rt-rec');
  if(!b){b=document.createElement('div');b.className='rt-rec';b.dataset.tid=t.tid;t.host.insertBefore(b,t.host.firstChild)}
  b.dataset.tid=t.tid;
  const h=bloqueHtml(t);if(b.affH!==h){b.innerHTML=h;b.affH=h}
  const id=t.key?null:t.el.dataset.rtId,r=id&&una(id);
  if(t.dur){const ph=r?horasRuta(r):0;t.dur.placeholder=ph?hm(ph)+' estimada':''}})}
const destino=tid=>destinos().find(t=>t.tid===tid)||null;
function repinta(tid,msg){if(tid)MSGF[tid]=msg||'';decora()}
/* poner una ruta en un formulario (alta, etapa nueva) o en una prueba ya guardada */
function ponRuta(tid,id){
 const t=destino(tid),r=una(id);if(!t||!r)return false;
 if(t.key){if(!aPacing(t.key,r)){repinta(tid,NOG);return false}
  const x=etapa(t.key);
  if(x&&kmDe(x.e)==null&&eleDe(x.e)==null)actualiza(t.key);else duraciones();
  repinta(tid,'Ruta puesta en esta prueba.');return true}
 t.el.dataset.rtId=id;
 if(t.km)t.km.value=(r.len/1000).toFixed(1);if(t.ele)t.ele.value=String(r.g);
 captura(t.c);repinta(tid,'');return true}
function actualiza(key){
 const x=etapa(key),rt=rtDe(key),r=rt&&una(rt.ruta);if(!x||!r)return;
 try{updateEventRecord(key,{name:x.e[0],date:x.e[1],km:String(Math.round(r.len/100)/10),ele:String(r.g),priority:x.e[3]||x.b.priority,durationHours:det(key).durationHours||''});duraciones()}
 catch(e){console.error(e)}}
function quitaForm(tid){
 const t=destino(tid);if(!t)return;
 if(t.key){quita(t.key);repinta(tid,'Ruta quitada. La prueba conserva la distancia y el desnivel.')}
 else{delete t.el.dataset.rtId;captura(t.c);repinta(tid,'')}}
function abreHasta(el){for(let n=el;n;n=n.parentElement){if(n.tagName==='DETAILS')n.open=true;if(n.hidden&&n.dataset&&n.dataset.addStageForm!=null)n.hidden=false}}
function volverAForm(tid){
 AFFNAV.view(2,'pruebas');
 setTimeout(()=>{try{decora();const t=destino(tid);if(!t)return;
  if(tid[0]!=='a'&&window.AFFOBJ){const c=t.el.closest('#season>details');if(c){const b=c.querySelector('[data-comp-editor]');const ed=b&&document.querySelector('#obTop [data-ob="edit"][data-id="'+(window.CSS&&CSS.escape?CSS.escape(b.dataset.compEditor):b.dataset.compEditor)+'"]');if(ed)ed.click();else c.classList.add('ob-show')}}
  abreHasta(t.el);const b=t.host.querySelector(':scope>.rt-rec');if(b)b.scrollIntoView({block:'center'})}catch(e){console.error(e)}},150)}

/* ====================================================================
   PESTAÑA RUTAS */
let V={t:'lista'},RET=null,MSG='',MAL=false,ARM='';
const visible=()=>{const s=AFFNAV.state();return s.n===2&&s.vista==='rutas'};
function ver(v,m,mal){if(!((v.t==='ficha'||v.t==='subida')&&(V.t==='ficha'||V.t==='subida')&&v.id===V.id))POS=null;V=v;MSG=m||'';MAL=!!mal;ARM='';if(visible()){pinta();try{window.scrollTo(0,0)}catch(e){}}else AFFNAV.view(2,'rutas')}
const msgP=()=>'<p class="rt-msg'+(MAL?' rt-w':'')+'" id="rtMsg" role="status">'+esc(MSG)+'</p>';
const di=(t,m)=>{MSG=t||'';MAL=!!m;const e=$('rtMsg');if(e){e.textContent=MSG;e.className='rt-msg'+(MAL?' rt-w':'')}};
const atras=t=>'<button type="button" class="rt-back" data-rt="atras">‹ '+t+'</button>';
/* nombres: orden y búsqueda sin distinguir tildes ni mayúsculas (la ñ sí cuenta), como en Sectores */
const llano=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u0302\u0308]/g,'').normalize('NFC').toLocaleLowerCase('es');
const porNombre=(a,b)=>a.n.localeCompare(b.n,'es',{sensitivity:'base',numeric:true})||(a.id<b.id?-1:1);
const LI={q:'',f:'todas',y:0},PAP='🗑️';  /* la lista recuerda búsqueda, filtro y posición */
const svg=(p,c)=>'<svg class="'+(c||'rt-ic')+'" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const ICO={mas:'<path d="M12 5v14M5 12h14"/>',sube:'<path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/>',lupa:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 20.500 20.500"/>',
 pac:'<path d="M4 17a8.500 8.500 0 1 1 16 0M12 15l4-5"/><circle cx="12" cy="15.500" r="1.400"/>',ent:'<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3v4M15.500 3v4M12.700 12.500l-2.200 3h3l-2.200 3"/>',
 gar:'<rect x="6.500" y="3" width="11" height="18" rx="3"/><path d="M12 7v7M9.300 11.500 12 14.200l2.700-2.700M10 17.500h4"/>',carr:'<path d="M8 21 10.500 3M16 21 13.500 3M12 5.500v2M12 11v2.500M12 17v3"/>',recta:'<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M6.500 17.500l11-11"/>',des:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
 iv:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',loop:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/><circle cx="12" cy="12" r="1.600"/>',inv:'<path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/>',tij:'<circle cx="6" cy="6" r="2.500"/><circle cx="6" cy="18" r="2.500"/><path d="M8 7.500 20 17M8 16.500 20 7"/>',
 ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',yo:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',ruta:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7"/>',
 sec:'<path d="M3 19l6-11 4 6 2.500-4L21 19zM9 8V3l4 1.700L9 6.500"/>',
 ed:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',du:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',bo:'<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>'};
const estrella=r=>'<button type="button" class="rt-fav" data-rt="fav" data-id="'+esc(r.id)+'" aria-pressed="'+!!r.f+'" aria-label="'+(r.f?'Quitar de favoritas ':'Marcar como favorita ')+esc(r.n)+'">'+(r.f?'★':'☆')+'</button>';
/* dónde está puesta una ruta: pruebas por venir, ruta libre y sesiones de hoy en adelante */
function usos(id){
 const o=[],t=today(),rt=st().rt;
 etapas().forEach(x=>{if(x.e[1]>=t&&(rt[x.k]||{}).ruta===id)o.push(x.e[0])});
 if((rt[LIBRE]||{}).ruta===id)o.push('tu «Ruta libre»');
 try{const d=(JSON.parse(localStorage.getItem('aff-sesruta-v1'))||{}).d||{};Object.keys(d).sort().forEach(k=>{if(k>=t&&d[k].id===id&&!d[k].none)o.push('la sesión del '+dia(k))})}catch(e){}
 return o}
const avisoBorrar=id=>{const u=usos(id);return'Se borra la ruta. Los sectores creados con ella se quedan.'+(u.length?' Está puesta en '+(u.length>1?u.slice(0,-1).join(', ')+' y '+u[u.length-1]:u[0])+': las pruebas y Pacing conservan su recorrido; una sesión se queda sin ruta.':'')};
function borra(id){
 const o=lee();o.r[id]={t:Date.now(),del:1};if(!guarda(o)){di(NOG,1);return false}
 const d=st();Object.keys(d.rt).forEach(k=>{if(d.rt[k].ruta===id){delete d.rt[k].ruta;delete d.rt[k].dj}});AFFPACE.save();if(E&&E.id===id)E=null;return true}
function lista(){
 recuenta();
 const n=todas().length,pick=V.pick,chip=(k,t)=>'<button type="button" class="rt-chip" data-rt="filtro" data-f="'+k+'" aria-pressed="'+(LI.f===k)+'">'+t+'</button>';
 return(pick?atras('Volver'):'')+'<section class="card rt-c"><h2>'+(pick?'Elegir una ruta':'Mis rutas')+'</h2>'
  +'<div class="rt-2">'+btn('nueva',svg(ICO.mas)+'Crear ruta','rt-p')+fileBtn('lib',svg(ICO.sube)+'Cargar GPX')+'</div>'+msgP()
  +(n?'<div class="rt-q">'+svg(ICO.lupa)+'<input type="text" id="rtQ" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Buscar una ruta" aria-label="Buscar una ruta"><button type="button" id="rtX" data-rt="limpiaq" aria-label="Limpiar la búsqueda">×</button></div>'
   +'<div class="rt-chips" role="group" aria-label="Filtro">'+chip('todas','Todas')+chip('fav','★ Favoritas')+chip('puertos','Con puertos')+'</div><p id="rtCnt" class="rt-n" role="status"></p><div id="rtL" class="rt-lis"></div><p id="rtBo" class="rt-msg rt-w" role="alert" hidden></p>'
   :'<p class="rt-n">Aún no tienes ninguna. Créala en el mapa o carga un GPX.</p>')+'</section>'
  +(!pick&&n?'<section class="card rt-c">'+(IB()?ibBot([IB().red('data-rt="exporta"','baja','Exportar','a')]):btn('exporta','Exportar todas mis rutas'))+'<p class="rt-n">Se guardan en este dispositivo y, con la sincronización conectada, cifradas en tu gist. El archivo exportado (un GPX por ruta) <b>no va cifrado</b>: enseña los recorridos.</p></section>':'')}
/* solo redibuja las filas: el campo de búsqueda no se toca y el teclado sigue abierto */
function filasL(){
 const el=$('rtL');if(!el)return;const S=todas().sort(porNombre),q=llano(LI.q.trim()),y=LI.y,pick=V.pick;
 const F=S.filter(r=>llano(r.n).includes(q)&&(LI.f==='todas'||(LI.f==='fav'?r.f:r.c)));
 $('rtX').hidden=!LI.q;$('rtBo').hidden=true;
 $('rtCnt').textContent=F.length===S.length&&LI.f==='todas'&&!q?S.length+(S.length===1?' ruta':' rutas, de la A a la Z'):F.length+' de '+S.length+(S.length===1?' ruta':' rutas');
 el.innerHTML=F.map(r=>'<div class="rt-fi">'+(pick?'':estrella(r))+'<button type="button" class="rt-ab" data-rt="'+(pick?'usar':'ficha')+'" data-id="'+esc(r.id)+'">'+mini(r)+'<span><b>'+(pick&&r.f?'★ ':'')+esc(r.n)+'</b><small>'+linea(r)+'</small></span>'+(pick?'<i>'+(ARM===r.id?'Toca otra vez':'›')+'</i>':'')+'</button>'+(pick?'':'<button type="button" class="rt-pap" data-rt="rm" data-id="'+esc(r.id)+'" aria-label="Eliminar '+esc(r.n)+'">'+PAP+'</button>')+'</div>').join('')
  ||'<p class="rt-n rt-nada">'+(q?'Ninguna ruta coincide con la búsqueda.':LI.f==='fav'?'Aún no tienes favoritas. Toca la estrella de una ruta.':'Ninguna ruta tiene puertos.')+'</p>';
 altoL(el);el.scrollTop=y;el.onscroll=()=>{LI.y=el.scrollTop}}
/* altura fija de unas seis filas; el resto se desliza dentro */
function altoL(el){el.style.maxHeight='';const f=el.children;if(f.length<=6||!f[6].offsetParent)return;el.style.maxHeight=(f[6].offsetTop-f[0].offsetTop)+'px'}
function montaLista(){const q=$('rtQ');if(!q)return;q.value=LI.q;q.oninput=()=>{LI.q=q.value;LI.y=0;filasL()};filasL()}
function desarma(b){if(!b.isConnected||!b.dataset.ok)return;delete b.dataset.ok;clearTimeout(+b.dataset.r);b.textContent=PAP;const n=$('rtBo');if(n&&!box.querySelector('.rt-pap[data-ok]'))n.hidden=true}

/* ====================================================================
   FICHA: cálculo (todo sale del perfil y del modelo de Pacing) */
const PEND=[[0,'#8FB8DE','Baja'],[3,'#7CC7A0','0–3 %'],[6,'#F2CF63','3–6 %'],[9,'#EE9550','6–9 %'],[Infinity,'#CF4B3B','+9 %']];
const nivel=p=>PEND.findIndex((x,i)=>i===4||p<x[0]),color=p=>PEND[nivel(p)][1];
const minu=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h'};
/* interpola y (valores) en la abscisa m; x creciente */
function inter(x,y,m){let a=0,b=x.length-1;if(m<=x[0])return y[0];if(m>=x[b])return y[b];while(b-a>1){const c=(a+b)>>1;if(x[c]<=m)a=c;else b=c}return y[a]+(y[b]-y[a])*(m-x[a])/((x[b]-x[a])||1)}
/* trozos de «paso» metros entre a y b; un resto de menos de un 10 % del paso se une al anterior */
function trozos(alt,a,b,paso){const o=[];for(let q=a;q<b-1e-6;){let z=Math.min(b,q+paso);if(b-z<paso*.1)z=b;const m=alt(z)-alt(q);o.push({a:q,b:z,m,p:Math.round(m/(z-q)*1000)/10});q=z}return o}
/* subidas cortas y duras fuera de los puertos: ≥ 1 km al 7 % o ≥ 600 m al 12 %. Altitud cada 20 m, sin suavizar.
   Los primeros y últimos 60 m deben subir al 5 % o más: así no se alarga una rampa con llano hasta llegar al mínimo */
const CORTA=[{t:'Corta y dura',len:1000,p:.07},{t:'Muro',len:600,p:.12}],MAXC=3000;
function cortas(T,X,puertos){
 const D=20,len=X[X.length-1],n=Math.floor(len/D),h=[],A=T.map(p=>p[2]);let j=1;
 for(let i=0;i<=n;i++){const m=i*D;while(j<X.length-1&&X[j]<m)j++;h.push(A[j-1]+(A[j]-A[j-1])*Math.max(0,Math.min(1,(m-X[j-1])/((X[j]-X[j-1])||1))))}
 const libre=new Uint8Array(n+1).fill(1);puertos.forEach(c=>{for(let i=Math.ceil(c.a/D);i<=Math.min(n,Math.floor(c.b/D));i++)libre[i]=0});
 const tipo=(L,g)=>CORTA.find(q=>L>=q.len&&g/L>=q.p-5e-4),out=[];
 const S=3,cu=new Uint8Array(n+1);for(let i=0;i+S<=n;i++)cu[i]=(h[i+S]-h[i])/(S*D)>=.05?1:0;
 for(let v=0;v<30;v++){
  let best=null;
  for(let i=0;i<n;i++){if(!libre[i]||!cu[i])continue;for(let k=i+1;k<=n&&k-i<=MAXC/D&&libre[k];k++){const g=h[k]-h[i];if((!best||g>best.g+1e-9)&&g>=70-.5&&k-S>i&&cu[k-S]&&tipo((k-i)*D,g))best={i,k,g}}}
  if(!best)break;
  const{i,k}=best;
  for(let q=i;q<=k;q++)libre[q]=0;
  out.push({t:tipo((k-i)*D,h[k]-h[i]).t,a:i*D,b:k*D,g:h[k]-h[i],alt:m=>inter(X,A,m)})}
 return out}
let MEM={k:'',v:null};
/* si la ruta ya está en Pacing (en una prueba por venir o como ruta libre), valen los % y nombres puestos allí */
function enPacing(id){const d=st(),t=today(),x=etapas().find(x=>x.e[1]>=t&&(d.rt[x.k]||{}).ruta===id),l=d.rt[LIBRE];return x?d.rt[x.k]:l&&l.ruta===id?l:null}
function analiza(r){
 const pa=AFFPACE.par(),cl=(enPacing(r.id)||{}).cl||null,key=JSON.stringify([r.id,r.t,r.n,r.tr,pa,cl]);if(MEM.k===key)return MEM.v;
 const rt=AFFPACE.parseGpx(gpx(r));if(cl)rt.cl=cl;
 const R=AFFPACE.simulate(rt,pa),{s,x,n}=R.pr,T=dec(r.tr),X=metros(T),alt=m=>inter(x,s,m),tx=[0],tt=[0];
 R.seg.forEach(q=>{tx.push(x[q.i]+q.L);tt.push(tt[tt.length-1]+q.t)});
 const tm=(a,b)=>inter(tx,tt,b)-inter(tx,tt,a);
 /* desnivel acumulado con la misma regla que Pacing (cambios de 3 m o más): las partes suman el total */
 const cu=[0];let up=0,ref=s[0];for(let i=1;i<n;i++){if(s[i]-ref>=3){up+=s[i]-ref;ref=s[i]}else if(ref-s[i]>=3)ref=s[i];cu.push(up)}
 const P=R.C.map((c,i)=>({t:'Puerto',num:i+1,name:c.name!=='Puerto '+(i+1)?c.name:'',a:x[c.i],b:x[c.j],g:c.gain,pct:c.pct,s:c.t,alt}));
 const sub=P.concat(cortas(T,X,P).map(c=>Object.assign(c,{pct:+pa.rest,s:tm(c.a,c.b)}))).sort((a,b)=>a.a-b.a);
 sub.forEach(c=>{c.len=c.b-c.a;c.p=c.g/c.len*100});
 /* partes: puertos, bajadas (la misma regla, al revés) y lo que queda entre medias */
 const B=AFFPACE.climbs({s:s.map(v=>-v),x,n}).map(c=>({k:'b',a:x[c.i],b:x[c.j]})),F=P.map(c=>({k:'p',a:c.a,b:c.b,c})).concat(B).sort((a,b)=>a.a-b.a),Q=[];let z=0;
 F.forEach(f=>{f.a=Math.max(f.a,z);if(f.b-f.a<100)return;if(f.a>z)Q.push({k:'e',a:z,b:f.a});Q.push(f);z=f.b});if(rt.len-z>1)Q.push({k:'e',a:z,b:rt.len});
 /* un enlace de menos de 1 km se une a la bajada de al lado */
 for(let i=Q.length-1;i>=0;i--)if(Q[i].k==='e'&&Q[i].b-Q[i].a<1000){const l=Q[i-1],m=Q[i+1];if(l&&l.k==='b'){l.b=Q[i].b;Q.splice(i,1)}else if(m&&m.k==='b'){m.a=Q[i].a;Q.splice(i,1)}}
 Q.forEach((q,i)=>{q.up=Math.round(inter(x,cu,q.b))-Math.round(inter(x,cu,q.a));q.s=tm(q.a,q.b);const km=(q.b-q.a)/1000,plano=q.up/km<6,fin=i===Q.length-1&&i>0;
  q.n=q.k==='p'?q.c.name||(P.length>1?'Puerto '+q.c.num:'El puerto'):q.k==='b'?'Bajada':fin?(plano?'Final llano':'Final ondulado'):plano?'Llano':'Sube y baja';
  const co=sub.filter(c=>c.t!=='Puerto'&&c.a>=q.a-1&&c.b<=q.b+1).length;
  q.d=q.k==='p'?nf(q.c.g)+' m':q.k==='b'?nf(km,1)+' km seguidos':(plano?nf(km,1)+' km'+(q.up>=10?', '+nf(q.up)+' m de subida':''):nf(q.up)+' m de subida')+(co?', con '+co+(co===1?' subida corta':' subidas cortas'):P.length&&!plano?', sin puertos':'')});
 const bar=trozos(alt,0,rt.len,500);
 MEM={k:key,v:{r,rt,R,tt:tiempos(rt),len:rt.len,T,X,x,s,alt,tm,sub,P,Q,bar,pa}};return MEM.v}
const nomSub=(k,c)=>c.name||(c.t==='Puerto'?(k.P.length>1?'Puerto '+c.num:'Puerto'):c.t);

/* ---------- ficha: pantalla ---------- */
const leyenda=B=>'<p class="rt-ley">'+PEND.filter((x,i)=>B.some(b=>nivel(b.p)===i)).map(x=>'<span><i style="background:'+x[1]+'"></i>'+x[2]+'</span>').join('')+'</p>';
const mapeo=(c,k)=>trozos(c.alt,c.a,c.b,Math.max(200,c.len/16)).map(b=>{const h=m=>(36-32*Math.max(0,Math.min(1,(c.alt(m)-c.alt(c.a))/(c.g||1)))).toFixed(1),x=m=>((m-c.a)/c.len*62).toFixed(1);return'<path fill="'+color(b.p)+'" d="M'+x(b.a)+' 38V'+h(b.a)+'L'+x(b.b)+' '+h(b.b)+'V38Z"/>'}).join('');
const redondo=(a,i,t,cl,off)=>'<button type="button" class="rt-red '+cl+'" data-rt="'+a+'"'+(off?' disabled':'')+'><span>'+svg(ICO[i])+'</span>'+t+'</button>';
/* selector de dos opciones con icono: [[acción, icono, texto, activa],…] */
const segm=(L,t)=>'<div class="rt-seg" role="group" aria-label="'+t+'">'+L.map(q=>'<button type="button" data-rt="'+q[0]+'" aria-pressed="'+!!q[3]+'">'+(q[1]?svg(ICO[q[1]]):'')+q[2]+'</button>').join('')+'</div>';
/* segundos en movimiento con el modelo de Pacing: toda la ruta en Z2, y con los puertos y el resto a los % de Pacing */
const Z2=65;
function tiempos(rt){const pa=AFFPACE.par();return{pa,z:AFFPACE.simulate(Object.assign({},rt,{cl:null}),Object.assign({},pa,{climb:Z2,rest:Z2})).T,p:AFFPACE.simulate(rt,pa).T}}
function cajaT(t){
 const pa=t?t.pa:AFFPACE.par(),c=(a,b,s)=>'<div><span>'+a+'</span><b>'+(s?hm(s/3600)+' h':'—')+'</b><small>'+b+'</small></div>',ig=t&&hm(t.z/3600)===hm(t.p/3600);
 return'<p class="rt-n rt-tn">Tiempo estimado, sin viento ni paradas</p><div class="rt-tt'+(ig?' rt-t1':'')+'">'+c('Todo en Z2',Z2+' % · '+nf(Z2/100*pa.ftp)+' W',t&&t.z)+(ig?'':c('Puertos al '+pa.climb+' %','Resto al '+pa.rest+' %',t&&t.p))+'</div>'}
function ficha(){
 const r=una(V.id);if(!r){V={t:'lista'};return lista()}
 let k;try{k=analiza(r)}catch(e){console.error('AFFRUTAS',e);return atras('Mis rutas')+'<section class="card rt-c"><p class="rt-msg rt-w">No se puede leer esta ruta: '+esc(e.message)+'</p>'+btn('borrar','Borrar ruta','rt-del')+'</section>'}
 let uso='';
 if(V.uso){const libre=rtDe(LIBRE),otra=libre&&libre.ruta!==r.id,d=(st().libre||{}).d;
  uso='<div class="rt-ask"><label class="rt-f"><span>Día del entrenamiento</span><input type="date" id="rtDia" value="'+esc(V.d||today())+'"></label>'
   +(otra&&!(window.AFFSR&&AFFSR.manda(V.d||today()))?'<p><b>Sustituirá tu «Ruta libre» actual</b>: '+esc(libre.name||'sin nombre')+(d?', del '+dia(d):'')+'.</p>':'')
   +'<div class="rt-2">'+btn('usaok',otra&&!(window.AFFSR&&AFFSR.manda(V.d||today()))?'Sustituir y usar':'Usar ese día','rt-p')+btn('usano','Cancelar')+'</div></div>'}
 else if(V.sec)uso='<div class="rt-pan">'+(IB()?ibBot([k.P.length?IB().red('data-rt="sectores"','sector',k.P.length===1?'De su puerto':'De puertos','y'):'',IB().red('data-rt="recfic"','tij','Recortar','y')]):(k.P.length?btn('sectores',k.P.length===1?'Crear un sector de su puerto':'Crear sectores de sus puertos'):'')+btn('recfic','Recortar un sector'))+'</div>';
 const kc=PEND.map(()=>0),tc=PEND.map(()=>0);k.bar.forEach(b=>{const i=nivel(b.p);kc[i]+=b.b-b.a;tc[i]+=k.tm(b.a,b.b)});
 const hay=PEND.map((x,i)=>i).filter(i=>kc[i]>0);
 return atras('Mis rutas')+'<section class="card rt-c"><div class="rt-tit"><h2>'+esc(r.n)+'</h2>'+estrella(r)+'</div>'
  +metr([['Distancia',nf(k.len/1000,1)+' km'],['Desnivel',nf(k.R.up)+' m'],['Puertos',k.P.length]])+cajaT(k.tt)
  +'<div class="rt-bot" role="group" aria-label="Usar esta ruta">'+redondo('pacing','pac','Pacing','rt-r1')+redondo('usar1','ent','Entreno','rt-r2')+redondo('fit','gar','Garmin','rt-r3')+redondo('versec','sec','Sectores','rt-r1')+'</div><button type="button" id="rtMzL" class="mz-l" hidden></button>'+msgP()+uso
  +'<svg id="rtPer" class="rt-gr" role="img" aria-label="Perfil de '+nf(k.len/1000,1)+' km, coloreado por pendiente cada 500 m"></svg>'+leyenda(k.bar)
  +'<div id="rtCur" class="rt-cur" role="status"><span>Toca el perfil o el mapa: se marca en los dos.</span></div>'
  +'<svg id="rtPla" class="rt-gr" role="img" aria-label="Trazado de la ruta, con los mismos colores que el perfil"></svg><p id="rtVe" class="rt-n" role="status"></p></section>'
  +'<section class="card rt-c" id="rtMz" hidden></section>'
  +'<section class="card rt-c"><h2>De un vistazo</h2><div class="rt-fs">'+k.Q.map(q=>'<div class="rt-f1"><span class="rt-tag">km '+(q.a?nf(q.a/1000,1):'0')+'–'+nf(q.b/1000,1)+'</span><div><b>'+esc(q.n)+'</b><small>'+q.d+' · <span class="rt-nw">'+minu(q.s)+'</span>'+'</small></div></div>').join('')+'</div></section>'
  +'<section class="card rt-c"><h2>Cómo se reparte</h2><div class="rt-sb" aria-hidden="true">'+hay.map(i=>'<i style="flex:'+Math.round(kc[i])+';background:'+PEND[i][1]+'"></i>').join('')+'</div><table class="rt-t"><thead><tr><th>Pendiente</th><th>km</th><th>% ruta</th><th>Tiempo</th></tr></thead><tbody>'
   +hay.map(i=>'<tr><td><i style="background:'+PEND[i][1]+'"></i>'+PEND[i][2]+'</td><td>'+nf(kc[i]/1000,1)+'</td><td>'+nf(kc[i]/k.len*100)+' %</td><td>'+minu(tc[i])+'</td></tr>').join('')+'</tbody></table></section>'
  +'<section class="card rt-c"><h2>Subidas</h2>'+(k.sub.length?'<p class="rt-n">'+(k.sub.length>1?'Toca una para verla por dentro.':'Tócala para verla por dentro.')+'</p><div class="rt-fs">'+k.sub.map((c,i)=>'<button type="button" class="rt-f1" data-rt="subida" data-i="'+i+'"><svg class="rt-ms" viewBox="0 0 62 38" aria-hidden="true">'+mapeo(c)+'</svg><div><b>'+esc(nomSub(k,c))+' · km '+nf(c.a/1000,1)+'</b><small>'+nf(c.len/1000,1)+' km · '+nf(c.p,1)+' % · '+nf(c.g)+' m</small></div><strong>'+minu(c.s)+'</strong></button>').join('')+'</div>'
   :'<p class="rt-n">Esta ruta no tiene ninguna subida larga ni dura.</p>')
  +'<p class="rt-n">Tiempos con los puertos al '+k.pa.climb+' % y el resto al '+k.pa.rest+' %, como en Pacing.</p></section>'
  +'<section class="card rt-c"><div class="rt-pie3">'+['editarf|ed|Editar','duplicar|du|Duplicar','borrar|bo|Borrar'].map(q=>{const[a,i,t]=q.split('|');return'<button type="button" class="'+(a==='borrar'?'rt-rojo':'')+'" data-rt="'+a+'">'+svg(ICO[i])+'<span>'+t+'</span></button>'}).join('')+'</div><p id="rtBo" class="rt-msg rt-w" role="alert" hidden></p></section>'}

/* ---------- dibujos ---------- */
const pinS=(el,W,H,h)=>{el.setAttribute('viewBox','0 0 '+W+' '+H);el.style.height=H+'px';el.innerHTML=h},anchoS=el=>el.clientWidth||320;
let POS=null; /* metro marcado en la ficha */
function montaFicha(){
 const r=una(V.id),per=$('rtPer'),pla=$('rtPla');if(!r||!per||!pla)return;const k=analiza(r),W=anchoS(per),len=k.len,x=m=>m/len*W;
 /* perfil */
 const top=k.P.length?36:10,base=top+168,H=base+22,lo=Math.min(...k.s),hi=Math.max(Math.max(...k.s),lo+100),y=v=>base-4-(v-lo)/(hi-lo)*(base-4-top);
 const pts=(a,b)=>{const o=[[a,k.alt(a)]];k.x.forEach((m,i)=>{if(m>a&&m<b)o.push([m,k.s[i]])});o.push([b,k.alt(b)]);return o.map(q=>x(q[0]).toFixed(1)+' '+y(q[1]).toFixed(1)).join('L')};
 let o=k.bar.map(b=>'<path fill="'+color(b.p)+'" stroke="'+color(b.p)+'" stroke-width=".4" d="M'+x(b.a).toFixed(1)+' '+base+'L'+pts(b.a,b.b)+'L'+x(b.b).toFixed(1)+' '+base+'Z"/>').join('')+'<path fill="none" stroke="#14141A" stroke-width="1.500" stroke-linejoin="round" d="M'+pts(0,len)+'"/>';
 k.P.forEach(c=>{const a=x(c.a),b=Math.max(x(c.b),a+4),uno=k.P.length===1,t=uno?esc(c.name||'Puerto').slice(0,40)+' · '+nf(c.len/1000,1)+' km · '+nf(c.p,1)+' %':String(c.num),w=t.length*(uno?3.300:3.600);
  o+='<path fill="none" stroke="#14141A" stroke-width="1.300" d="M'+a.toFixed(1)+' 27V20H'+b.toFixed(1)+'V27"/><text class="rt-b7" text-anchor="middle" y="13" x="'+Math.max(w,Math.min(W-w,(a+b)/2)).toFixed(1)+'">'+t+'</text>'});
 const km=len/1000,sk=[1,2,5,10,20,50,100].find(v=>km/v<=6)||100;
 for(let q=0;q<=km;q+=sk)if(!q||x(len)-x(q*1000)>58)o+='<text y="'+(H-5)+'" x="'+x(q*1000).toFixed(1)+'" text-anchor="'+(q?'middle':'start')+'">'+q+'</text>';
 o+='<text y="'+(H-5)+'" x="'+W+'" text-anchor="end">'+nf(km,1)+' km</text>';
 pinS(per,W,H,o+'<g id="rtM1"></g>');
 /* mapa: norte arriba */
 const kx=Math.cos(k.T[0][0]/57.29578),G=k.T.map(p=>[p[1]*kx,-p[0]]),xs=G.map(p=>p[0]),ys=G.map(p=>p[1]),mn=a=>a.reduce((u,v)=>Math.min(u,v)),mx=a=>a.reduce((u,v)=>Math.max(u,v)),x0=mn(xs),y0=mn(ys),gw=mx(xs)-x0,gh=mx(ys)-y0;
 const HM=Math.round(Math.max(200,Math.min(W*.95,320,60+(W-60)*gh/(gw||1e-9)))),z=Math.min((W-60)/(gw||1e-9),(HM-60)/(gh||1e-9)),ox=(W-gw*z)/2,oy=(HM-gh*z)/2,pt=p=>[ox+(p[0]-x0)*z,oy+(p[1]-y0)*z],Z=G.map(pt),xk=k.X[k.X.length-1]/len;
 const zx=Z.map(p=>p[0]),zy=Z.map(p=>p[1]),pun=m=>[inter(k.X,zx,m*xk),inter(k.X,zy,m*xk)],f1=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
 let g='<path fill="none" stroke="#fff" stroke-width="8.500" stroke-linejoin="round" stroke-linecap="round" d="M'+Z.map(f1).join('L')+'"/>',j=0;
 k.bar.forEach(b=>{const a=b.a*xk,c=b.b*xk,l=[pun(b.a)];while(j<k.X.length&&k.X[j]<=a)j++;for(let i=j;i<k.X.length&&k.X[i]<c;i++)l.push(Z[i]);l.push(pun(b.b));g+='<path fill="none" stroke="'+color(b.p)+'" stroke-width="4.600" stroke-linejoin="round" stroke-linecap="round" d="M'+l.map(f1).join('L')+'"/>'});
 /* rótulos: cada uno en el primer hueco libre; los km que no caben no salen */
 const oc=[],cab=q=>q[0]>=2&&q[1]>=2&&q[0]+q[2]<=W-2&&q[1]+q[3]<=HM-2&&!oc.some(u=>q[0]<u[0]+u[2]+2&&u[0]<q[0]+q[2]+2&&q[1]<u[1]+u[3]+2&&u[1]<q[1]+q[3]+2);
 const rot=(m,t)=>{const p=pun(m),w=t.length*6.800+14,h=21;g+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="#111114"/>';
  const q=[[10,-h/2],[-w-10,-h/2],[-w/2,10],[-w/2,-h-10],[8,8],[-w-8,8],[8,-h-8],[-w-8,-h-8]].map(d=>[p[0]+d[0],p[1]+d[1],w,h]).find(cab);if(!q)return;oc.push(q,[p[0]-4,p[1]-4,8,8]);
  g+='<rect x="'+q[0].toFixed(1)+'" y="'+q[1].toFixed(1)+'" width="'+w.toFixed(1)+'" height="21" rx="10.500" fill="#111114"/><text class="rt-bl" text-anchor="middle" x="'+(q[0]+w/2).toFixed(1)+'" y="'+(q[1]+14.800).toFixed(1)+'">'+t+'</text>'};
 rot(0,'Salida');if(dist(k.T[0],k.T[k.T.length-1])>300)rot(len,'Final');
 if(k.P.length===1){rot(k.P[0].a,'Pie');rot(k.P[0].b,'Cima')}else k.P.forEach(c=>rot(c.b,'Puerto '+c.num));
 const sm=[1,2,5,10,20,50].find(v=>km/v<=7)||50;for(let q=sm;q<km;q+=sm){const p=pun(q*1000),c=[p[0]-10,p[1]-10,20,20];if(!cab(c))continue;oc.push(c);g+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(q>99?11.500:9.500)+'" fill="#fff" stroke="#62626E"/><text class="rt-b7" text-anchor="middle" x="'+p[0].toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'">'+q+'</text>'}
 pinS(pla,W,HM,'<rect width="'+W+'" height="'+HM+'" rx="16" fill="#EEF3EC"/>'+g+'<g id="rtM2"></g>');
 const marca=(m,veces)=>{
  POS=m=Math.max(0,Math.min(len,m));const b=k.bar.find(q=>m<=q.b+1e-6)||k.bar[k.bar.length-1],p=pun(m),X1=x(m).toFixed(1);
  $('rtM1').innerHTML='<path stroke="#14141A" stroke-width="1.300" stroke-dasharray="3 3" d="M'+X1+' '+top+'V'+base+'"/><circle cx="'+X1+'" cy="'+y(k.alt(m)).toFixed(1)+'" r="5.500" fill="#fff" stroke="#14141A" stroke-width="2.500"/>';
  $('rtM2').innerHTML='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="7" fill="#fff" stroke="#14141A" stroke-width="3"/>';
  const c=k.sub.find(q=>m>=q.a&&m<q.b),s=k.sub.find(q=>q.a>m),D=q=>nf(q/1000,1)+' km';
  $('rtCur').innerHTML='<b>km '+(b.a?nf(b.a/1000,1):'0')+' a '+nf(b.b/1000,1)+' · '+nf(b.p,1)+' % · '+nf(b.m)+' m</b><span>'+(c?esc(nomSub(k,c))+' · quedan '+D(c.b-m)+' y '+nf(Math.max(0,c.alt(c.b)-c.alt(m)))+' m a la cima':s?esc(nomSub(k,s))+' en '+D(s.a-m):'Quedan '+D(len-m)+' para acabar')+'</span>';$('rtVe').textContent=veces?'Pasas '+(veces===2?'dos':veces)+' veces por aquí. Toca otra vez para ver '+(veces===2?'la otra.':'las demás.'):''};
 const dedo=e=>{const b=per.getBoundingClientRect();marca((e.clientX-b.left)/b.width*len)};
 per.onpointerdown=dedo;per.onpointermove=e=>{if(e.pointerType!=='mouse'||e.buttons)dedo(e)};
 /* toque en el mapa: el punto más cercano; si la ruta pasa varias veces, el km más próximo al marcado y, al repetir, el siguiente */
 pla.onclick=e=>{const b=pla.getBoundingClientRect(),q=[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*HM/b.height],C=[];
  for(let i=1;i<Z.length;i++){const vx=Z[i][0]-Z[i-1][0],vy=Z[i][1]-Z[i-1][1],f=Math.max(0,Math.min(1,((q[0]-Z[i-1][0])*vx+(q[1]-Z[i-1][1])*vy)/(vx*vx+vy*vy||1)));C.push([Math.hypot(Z[i-1][0]+f*vx-q[0],Z[i-1][1]+f*vy-q[1]),(k.X[i-1]+f*(k.X[i]-k.X[i-1]))/xk])}
  const best=mn(C.map(c=>c[0]));if(best>40)return;
  const N=[];C.filter(c=>c[0]<=best+5).forEach(c=>{const l=N[N.length-1],sep=Math.max(500,30/z*111320);if(l&&c[1]-l.fin<sep){l.fin=c[1];if(c[0]<l.d){l.d=c[0];l.m=c[1]}}else N.push({d:c[0],m:c[1],fin:c[1]})});
  let i=0;if(POS!=null){i=N.reduce((u,c,n)=>Math.abs(c.m-POS)<Math.abs(N[u].m-POS)?n:u,0);if(N.length>1&&Math.abs(N[i].m-POS)<Math.max(200,12/z*111320))i=(i+1)%N.length}
  marca(N[i].m,N.length>1?N.length:0)};
 if(POS!=null)marca(POS)}

/* ---------- una subida por dentro ---------- */
const deSub=(k,c)=>k.r.n+' · '+(c.t==='Puerto'?'puerto '+c.num:c.t.toLowerCase()+' km '+nf(c.a/1000,1));
const ptsSub=(k,c)=>{const f=k.X[k.X.length-1]/k.len;return corta(k.T,k.X,c.a*f,c.b*f)};
/* segundos con unos vatios fijos, con la velocidad de Pacing (0 W en bajadas de más del 2 %) */
function tiempoA(k,c,pct){const p=k.pa,m=+p.kg+ +p.bike;return trozos(c.alt,c.a,c.b,100).reduce((t,q)=>{const g=Math.max(-.2,Math.min(.2,q.m/(q.b-q.a)));return t+(q.b-q.a)/AFFPACE.speed(g<-.02?0:pct/100*p.ftp,g,(c.alt(q.a)+c.alt(q.b))/2,m,p)},0)}
function subida(){
 const r=una(V.id),k=r&&analiza(r),c=k&&k.sub[V.i];if(!c){V={t:'ficha',id:V.id};return ficha()}
 let duro='';if(c.len>=1500){let b=null;for(let m=c.a;m+1000<=c.b+1e-6;m+=100){const g=c.alt(m+1000)-c.alt(m);if(!b||g>b.g)b={m,g}}
  duro='<p class="rt-n">Kilómetro más duro: del '+nf((b.m-c.a)/1000,1)+' al '+nf((b.m-c.a)/1000+1,1)+', al '+nf(b.g/10,1)+' %.</p>'}
 const paso=c.len<2000?100:500,ps=[70,80,90];if(!ps.includes(c.pct))ps.push(c.pct);ps.sort((a,b)=>a-b);
 let sec='';if(window.AFFSEC&&AFFSEC.cerca){const q=AFFSEC.cerca(ptsSub(k,c));
  sec='<section class="card rt-c"><h2>En Mis sectores</h2>'+(q?'<div class="rt-f1 rt-solo"><div><b>'+esc(q.n)+'</b><small>'+(q.p?'Tu mejor paso · '+dia(q.p.d)+(q.p.w!=null?' · '+nf(q.p.w)+' W':'')+(q.p.hr!=null?' · '+nf(q.p.hr)+' ppm':''):'Aún sin pasos guardados')+'</small></div>'+(q.p?'<strong class="rt-gd">'+q.p.T+'</strong>':'')+'</div>'+btn('ira','Ver el sector','',' data-id="'+esc(q.id)+'"')
   :'<p class="rt-n">Guárdala para comparar tus tiempos cada vez que la subas.</p>'+btn('gsub','Guardar como sector'))+'</section>'}
 return atras(esc(r.n))+'<section class="card rt-c"><h2>'+esc(nomSub(k,c))+' · km '+nf(c.a/1000,1)+' a '+nf(c.b/1000,1)+'</h2>'+metr([['Longitud',nf(c.len/1000,1)+' km'],['Desnivel',nf(c.g)+' m'],['Media',nf(c.p,1)+' %']])+msgP()
  +'<svg id="rtBar" class="rt-gr" role="img" aria-label="Pendiente de la subida en barras de '+paso+' m"></svg>'+leyenda(trozos(c.alt,c.a,c.b,paso))+'<div id="rtCur" class="rt-cur" role="status"></div><p class="rt-n">Cada barra son '+paso+' m; más alta, más dura. Toca una.</p>'+duro+'</section>'
  +'<section class="card rt-c"><h2>¿Cuánto tardarías?</h2><table class="rt-t"><thead><tr><th>Ritmo</th><th>Vatios</th><th>Tiempo</th></tr></thead><tbody>'+ps.map(p=>'<tr><td>'+p+' % del FTP'+(p===c.pct?' · Pacing':'')+'</td><td>'+nf(p/100*k.pa.ftp)+' W</td><td><b>'+minu(tiempoA(k,c,p))+'</b></td></tr>').join('')+'</tbody></table><p class="rt-n">Estimado, sin viento, con tu FTP de '+nf(k.pa.ftp)+' W y '+nf(k.pa.kg,1)+' kg.</p></section>'+sec}
function montaSubida(){
 const r=una(V.id),el=$('rtBar');if(!r||!el)return;const k=analiza(r),c=k.sub[V.i],paso=c.len<2000?100:500,B=trozos(c.alt,c.a,c.b,paso),W=anchoS(el),h=140,base=h+20,x=m=>(m-c.a)/c.len*W,mx=Math.max(1,...B.map(b=>b.p)),gap=B.length>30?.6:1.200;
 let top=0;B.forEach((b,i)=>{if(b.b-b.a>=paso*.99&&(B[top].b-B[top].a<paso*.99||b.p>B[top].p))top=i});
 const km=c.len/1000,sk=[.2,.5,1,2,5,10].find(v=>km/v<=6)||10;let o='';
 for(let q=0;q<=km+1e-9;q+=sk)if(!q||W-q/km*W>34)o+='<text y="'+(base+18)+'" x="'+(q/km*W).toFixed(1)+'" text-anchor="'+(q?'middle':'start')+'">'+nf(q,sk<1&&q?1:0)+'</text>';
 o+='<text y="'+(base+18)+'" x="'+W+'" text-anchor="end">'+nf(km,1)+' km</text>';
 const pon=i=>{V.b=i;const b=B[i];
  pinS(el,W,base+24,B.map((b,n)=>{const z=Math.max(3,b.p/mx*h);return'<rect rx="'+Math.min(3,W/B.length/3).toFixed(1)+'" x="'+(x(b.a)+gap).toFixed(1)+'" width="'+Math.max(1,x(b.b)-x(b.a)-2*gap).toFixed(1)+'" y="'+(base-z).toFixed(1)+'" height="'+z.toFixed(1)+'" fill="'+color(b.p)+'"'+(n===i?' stroke="#14141A" stroke-width="2"':'')+'/>'+(n===i?'<text class="rt-b7" text-anchor="middle" y="'+(base-z-6).toFixed(1)+'" x="'+Math.max(18,Math.min(W-18,(x(b.a)+x(b.b))/2)).toFixed(1)+'">'+nf(b.p,1)+' %</text>':'')}).join('')+o);
  $('rtCur').innerHTML='<b>km '+nf((b.a-c.a)/1000,1)+' a '+nf((b.b-c.a)/1000,1)+' · '+nf(b.p,1)+' % · '+nf(b.m)+' m</b><span>'+(i===top?'El tramo de '+paso+' m más duro':'Quedan '+nf((c.b-b.b)/1000,1)+' km y '+nf(Math.max(0,c.alt(c.b)-c.alt(b.b)))+' m a la cima')+'</span>'};
 const dedo=e=>{const b=el.getBoundingClientRect(),m=c.a+(e.clientX-b.left)/b.width*c.len,i=B.findIndex(q=>m<=q.b);pon(i<0?(m<c.a?0:B.length-1):i)};
 el.onpointerdown=dedo;el.onpointermove=e=>{if(e.pointerType!=='mouse'||e.buttons)dedo(e)};pon(V.b!=null&&B[V.b]?V.b:top)}

/* ---------- acciones de la ficha ---------- */
function libreOk(r,d){
 if(!aPacing(LIBRE,r))return false;
 st().libre=d?{d}:{};st().sel=LIBRE;return AFFPACE.save()!==false}
function abrirPacing(r){
 const x=etapas().filter(x=>x.e[1]>=today()).find(x=>(rtDe(x.k)||{}).ruta===r.id);
 if(x){st().sel=x.k;AFFPACE.save()}
 else{const l=rtDe(LIBRE);
  if(l&&l.ruta===r.id){st().sel=LIBRE;AFFPACE.save()}
  else{if(l&&ARM!=='pacing'){ARM='pacing';return di('Sustituirá tu «Ruta libre» actual ('+(l.name||'sin nombre')+'). Toca otra vez «Abrir en Pacing».',1)}
   if(!libreOk(r,null))return di(NOG,1)}}
 AFFNAV.view(2,'pacing');window.scrollTo(0,0)}
function sectoresDe(r){
 if(!window.AFFSEC||!AFFSEC.alta)return di('No está disponible el módulo de sectores.',1);
 const k=cifras(r),T=dec(r.tr),X=[0];for(let i=1;i<T.length;i++)X.push(X[i-1]+dist(T[i-1],T[i]));
 let n=0,ya=0;
 try{k.C.forEach((c,i)=>{const a=k.pr.x[c.i],b=k.pr.x[c.j],res=AFFSEC.alta(r.n+' · puerto '+(i+1),corta(T,X,a,b));if(res.nuevo)n++;else ya++})}
 catch(e){return di(e.message,1)}
 di((n?n+(n===1?' sector creado':' sectores creados')+' en Análisis › Sectores.':'No se ha creado ninguno.')+(ya?' '+ya+(ya===1?' ya existía.':' ya existían.'):''))}
function corta(T,X,a,b){
 const at=m=>{let i=1;while(i<X.length-1&&X[i]<m)i++;const f=Math.max(0,Math.min(1,(m-X[i-1])/((X[i]-X[i-1])||1)));return[0,1,2].map(j=>T[i-1][j]+(T[i][j]-T[i-1][j])*f)};
 const o=[at(a)];T.forEach((p,i)=>{if(X[i]>a&&X[i]<b)o.push(p)});o.push(at(b));return o}

/* archivo FIT de recorrido (el que Garmin Connect abre y envía al Edge). v260: con «av» añade avisos (course_point);
   av=[{m (metros),txt (≤15, sin tildes),ty (0 genérico, 3 agua, 4 comida)}] en orden; tAt da el minuto de cada metro y len la longitud del cálculo */
function fit(r,av,tAt,len){
 const T0=dec(r.tr),T=[T0[0]];
 for(let i=1;i<T0.length;i++){const a=T0[i-1],b=T0[i],n=Math.max(1,Math.ceil(dist(a,b)/40));for(let j=1;j<=n;j++)T.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*j/n))}
 const X=[0];for(let i=1;i<T.length;i++)X.push(X[i-1]+dist(T[i-1],T[i]));
 const N=T.length-1,B=[],F0=Math.floor(Date.now()/1000)-631065600,S=[],esc_=av&&len?X[N]/len:1;X.forEach((x,i)=>S.push(i?Math.max(S[i-1]+1,Math.round(tAt?tAt(x/esc_)*60:x/7)):0));
 const sc=v=>Math.round(v*2147483648/180),u=(v,n)=>{for(let i=0;i<n;i++)B.push(Math.floor(v/Math.pow(2,8*i))&255)},Z={e:[1,0],h:[2,0x84],I:[4,0x86],i:[4,0x85],z:[4,0x8c]};
 const def=(l,g,f)=>{B.push(64|l,0,0);u(g,2);B.push(f.length);f.forEach(([n,k])=>B.push(n,...(k>0?[k,7]:Z[k])));return(...v)=>{B.push(l);f.forEach(([,k],j)=>{if(k>0){const t=new TextEncoder().encode(v[j]);for(let i=0;i<k;i++)B.push(i<k-1?t[i]||0:0)}else u(v[j]<0?v[j]+4294967296:v[j],Z[k][0])})}};
 def(0,0,[[0,'e'],[1,'h'],[2,'h'],[3,'z'],[4,'I']])(6,255,1,F0,F0);
 def(1,31,[[4,'e'],[5,32]])(2,r.n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x20-\x7e]/g,' '));
 def(2,19,[[253,'I'],[2,'I'],[3,'i'],[4,'i'],[5,'i'],[6,'i'],[7,'I'],[8,'I'],[9,'I'],[21,'h'],[254,'h']])(F0+S[N],F0,sc(T[0][0]),sc(T[0][1]),sc(T[N][0]),sc(T[N][1]),S[N]*1000,S[N]*1000,Math.round(X[N]*100),r.g,0);
 const ev=def(3,21,[[253,'I'],[0,'e'],[1,'e'],[4,'e']]);ev(F0,0,0,0);
 if(av&&av.length){const cp=def(4,32,[[254,'h'],[1,'I'],[2,'i'],[3,'i'],[4,'I'],[5,'e'],[6,16]]);let j=0,ult=-1;
  av.forEach((a,k)=>{const x=a.m*esc_;while(j<N&&X[j]<x)j++;if(j<=ult)j=Math.min(N,ult+1);ult=j;cp(k,F0+S[j],sc(T[j][0]),sc(T[j][1]),Math.round(X[j]*100),a.ty,a.txt.slice(0,15))})}
 const rc=def(5,20,[[253,'I'],[0,'i'],[1,'i'],[2,'h'],[5,'I']]);T.forEach((p,i)=>rc(F0+S[i],sc(p[0]),sc(p[1]),Math.max(0,Math.round((p[2]+500)*5)),Math.round(X[i]*100)));ev(F0+S[N],0,9,0);
 const crc=b=>{const t=[0,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400];let c=0;for(const x of b)for(const n of[x&15,x>>4]){const q=t[c&15];c=(c>>4)&0xfff;c^=q^t[n]}return c};
 const H=[14,16,2132&255,2132>>8,...[0,8,16,24].map(k=>B.length>>k&255),46,70,73,84],c=crc(H);H.push(c&255,c>>8);const D=H.concat(B),e=crc(D);D.push(e&255,e>>8);return new Uint8Array(D)}
/* ZIP sin compresión con un GPX por ruta */
function zip(files){
 const TB=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;TB[n]=c>>>0}
 const le=(v,k)=>{const a=[];for(let i=0;i<k;i++)a.push(Math.floor(v/Math.pow(2,8*i))&255);return a},parts=[],dir=[];let off=0;
 const d=new Date(),dt=((d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate())*65536+(d.getHours()<<11|d.getMinutes()<<5);
 files.forEach(f=>{const data=new TextEncoder().encode(f.text),name=new TextEncoder().encode(f.name);let c=~0;for(const x of data)c=TB[(c^x)&255]^(c>>>8);c=~c>>>0;
  const com=[...le(20,2),...le(0x800,2),...le(0,2),...le(dt,4),...le(c,4),...le(data.length,4),...le(data.length,4),...le(name.length,2),...le(0,2)];
  const loc=new Uint8Array([...le(0x04034b50,4),...com]);parts.push(loc,name,data);
  dir.push(new Uint8Array([...le(0x02014b50,4),...le(20,2),...com,...le(0,2),...le(0,2),...le(0,2),...le(0,4),...le(off,4)]),name);off+=loc.length+name.length+data.length});
 const size=dir.reduce((a,x)=>a+x.length,0);
 return new Blob([...parts,...dir,new Uint8Array([...le(0x06054b50,4),...le(0,4),...le(files.length,2),...le(files.length,2),...le(size,4),...le(off,4),...le(0,2)])],{type:'application/zip'})}
const archivo=n=>(n.replace(/[^\p{L}\p{N} _.-]+/gu,' ').replace(/\s+/g,' ').trim()||'ruta').slice(0,50);
function baja(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
function exporta(){const used={};baja('AFF rutas '+today()+'.zip',zip(todas().map(r=>{let n=archivo(r.n);used[n]=(used[n]||0)+1;if(used[n]>1)n+=' '+used[n];return{name:n+'.gpx',text:gpx(r)}})))}

/* ====================================================================
   MOTOR DE TRAZADO (Valhalla) */
function dec6(t){const o=[];let i=0,la=0,lo=0;const n=()=>{let r=0,k=0,b;do{b=t.charCodeAt(i++)-63;r|=(b&31)<<k;k+=5}while(b>=32);return r&1?~(r>>1):r>>1};
 while(i<t.length){la+=n();lo+=n();o.push([la/1e6,lo/1e6])}return o}
let last=0;
async function wait(signal){const t=Math.max(0,last+1100-Date.now());if(t)await new Promise(r=>setTimeout(r,t));if(signal.aborted)throw new DOMException('','AbortError');last=Date.now()}
async function getJSON(url,opt){
 let res,txt;
 try{res=await fetch(url,opt);txt=await res.text()}
 catch(e){if(e.name==='AbortError')throw e;throw Error(navigator.onLine===false?'No hay conexión.':'No se llega al servidor de rutas.')}
 if(!res.ok||txt[0]!=='{'){let m='';try{m=JSON.parse(txt).error||''}catch(e){}throw Error('El servidor de rutas responde con un error ('+res.status+(m?': '+m.slice(0,100):'')+').')}
 return JSON.parse(txt)}
async function altitudes(shape,signal){
 const out=[];
 for(let i=0;i<shape.length;i+=400){const part=shape.slice(i,i+400);await wait(signal);
  const h=await getJSON(VALHALLA+'/height',{method:'POST',signal,body:JSON.stringify({range:true,shape:part.map(p=>({lat:+p[0].toFixed(6),lon:+p[1].toFixed(6)}))})});
  const rh=h.range_height;if(!rh||rh.length!==part.length||rh.some(q=>q[1]==null))throw Error('El servidor no da la altitud de ese tramo.');
  rh.forEach(q=>out.push(q[1]))}
 return out}
/* línea recta: un punto cada 30 m como mínimo, con su altitud */
async function recta(a,b,signal){
 const d=dist(a,b);if(d>100000)throw Error('El tramo recto mide más de 100 km.');
 const n=Math.max(1,Math.ceil(d/Math.max(30,d/390))),S=[];for(let i=0;i<=n;i++)S.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
 const h=await altitudes(S,signal);return S.map((p,i)=>[p[0],p[1],h[i]])}
async function request(p,signal){
 const q={locations:p.map(x=>({lat:+x[0].toFixed(6),lon:+x[1].toFixed(6),search_filter:{min_road_class:'residential'}})),
  costing:'bicycle',costing_options:{bicycle:{bicycle_type:'Road',use_roads:1,avoid_bad_surfaces:0.9,use_hills:0.5}},elevation_interval:30};
 await wait(signal);
 const d=await getJSON(VALHALLA+'/route?json='+encodeURIComponent(JSON.stringify(q)),{signal}),all=[];
 for(const leg of d.trip.legs){
  const sh=dec6(leg.shape),ele=leg.elevation,step=leg.elevation_interval||30;
  let rh=null;if(!ele||!ele.length)rh=await altitudes(sh,signal);
  let m=0;
  all.push(sh.map((c,i)=>{if(i)m+=dist(sh[i-1],c);let e;
   if(rh)e=rh[i];else{const k=Math.min(ele.length-1,m/step),j=Math.floor(k),n=Math.min(ele.length-1,j+1);e=ele[j]+(ele[n]-ele[j])*(k-j)}
   if(e==null||!isFinite(e))throw Error('El servidor no da la altitud de ese tramo.');
   return[c[0],c[1],e]}))}
 return all}
/* tramos ya calculados: «modo salida|llegada». El servidor admite 10 puntos por petición */
const legs=new Map(),ck=x=>x[0].toFixed(5)+','+x[1].toFixed(5);
async function trazar(p,signal){
 const n=p.length-1,key=i=>(p[i+1][2]?'r ':'c ')+ck(p[i])+'|'+ck(p[i+1]);
 let i=0;
 while(i<n){
  if(legs.has(key(i))){i++;continue}
  if(p[i+1][2]){legs.set(key(i),await recta(p[i],p[i+1],signal));i++;continue}
  let j=i+1;while(j<n&&j-i<MAXP-1&&!p[j+1][2]&&!legs.has(key(j)))j++;
  const r=await request(p.slice(i,j+1),signal);
  if(r.length!==j-i)throw Error('Respuesta incompleta del servidor.');
  r.forEach((l,k)=>legs.set(key(i+k),l));i=j}
 const out=[];for(let k=0;k<n;k++)legs.get(key(k)).forEach((q,m)=>{if(!(m===0&&out.length&&dist(out[out.length-1],q)<1))out.push(q)});
 return out}

/* ====================================================================
   CREADOR */
/* E = ruta en edición {id,n,p,T (trazado),w,hist,straight,busy,err,dirty}
   S = sector {p:[A,…,B], seg:[trazado de cada tramo o null], T (todos unidos o null), n, recto, busy, err}
   C = recorte de una ruta {id,n,T,X (metros),a,b,mv (extremo que mueve el toque)} */
let E=null,S=null,MODO='ruta',map=null,capa=[],seq=0,ctl=null,leafP=null;
const nuevaE=()=>({id:null,n:'',p:[],T:null,hist:[],recto:false,busy:false,err:''});
const nuevaS=()=>({p:[],seg:[],T:null,n:'',recto:false,busy:false,err:''});
let C=null;
function crear(o){
 o=o||{};MODO=o.modo||'ruta';RET=o.ret||null;
 if(o.id){const r=una(o.id);if(!r)return;E=nuevaE();E.id=r.id;E.n=r.n;E.p=(r.p||[]).map(p=>p.slice());E.T=dec(r.tr);E.gpx=!E.p.length;E.recto=false}
 else if(o.limpia||!E){E=nuevaE()}
 if(o.limpia||!S)S=nuevaS();
 ver({t:'crear',fit:true})}
function leaflet(){
 if(window.L&&window.L.map)return Promise.resolve();
 if(leafP)return leafP;
 leafP=new Promise((ok,no)=>{
  const c=document.createElement('link');c.rel='stylesheet';c.href=LEAF+'.css';document.head.appendChild(c);
  const s=document.createElement('script');s.src=LEAF+'.js';s.onload=()=>window.L?ok():no(Error('mapa'));s.onerror=()=>{leafP=null;s.remove();c.remove();no(Error('mapa'))};document.head.appendChild(s)});
 return leafP}
let CENTRO=null;
function quitaMapa(){if(map){try{CENTRO={c:map.getCenter(),z:map.getZoom()};map.remove()}catch(e){}map=null;capa=[]}}
function montaMapa(){
 const el=$('rtMap');if(!el)return;
 leaflet().then(()=>{
  if(!el.isConnected||map)return;
  const L=window.L;map=L.map(el,{zoomControl:true});
  if(CENTRO)map.setView(CENTRO.c,CENTRO.z);
  else{const r=todas()[0];if(r){const p=dec(r.tr)[0];map.setView([p[0],p[1]],12)}else map.setView([40.2,-3.7],6)}
  L.tileLayer(TILES,{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · rutas: Valhalla (FOSSGIS)'}).addTo(map);
  map.on('click',e=>toca([e.latlng.lat,e.latlng.lng]));
  dibuja(V.fit);V.fit=false;
  setTimeout(()=>{if(map)map.invalidateSize()},250)
 }).catch(()=>{if(el.isConnected)el.innerHTML='<p>No se puede cargar el mapa sin conexión. Tus rutas guardadas se siguen viendo en «Mis rutas».</p>'})}
function punto(i,txt,color,p,drag){
 const L=window.L,m=L.marker([p[0],p[1]],{draggable:true,title:txt?'Punto '+txt:'Punto intermedio '+i,icon:L.divIcon({className:'rt-mk',iconSize:[30,30],html:txt?'<span style="background:'+color+'">'+txt+'</span>':'<span class="rt-mid" style="background:'+color+'"></span>'})});
 m.on('dragend',e=>{const c=e.target.getLatLng();drag([c.lat,c.lng])});m.addTo(map);capa.push(m)}
function linea_(T,color,w,fit){const l=window.L.polyline(T.map(p=>[p[0],p[1]]),{color,weight:w});l.addTo(map);capa.push(l);if(fit)map.fitBounds(l.getBounds(),{padding:[30,30]})}
function dibuja(fit){
 if(!map)return;capa.forEach(x=>x.remove());capa=[];
 if(V.t==='recorte'){if(!C)return;linea_(C.T,'#8b8898',4,fit);linea_(corta(C.T,C.X,C.a,C.b),'#C4502F',6);
  [['a','A','#111114'],['b','B','#C4502F']].forEach(q=>punto(0,q[1],q[2],enKm(C[q[0]]),p=>{mueveA(q[0],p)}));return}
 if(MODO==='ruta'){
  if(E.T&&E.T.length>1)linea_(E.T,'#1F7A5C',5,fit);
  E.p.forEach((p,i)=>punto(i,i+1,i?'#1F7A5C':'#111114',p,q=>{paso();E.p[i]=[q[0],q[1],E.p[i][2]];calcula()}))}
 else{
  const hechos=S.seg.filter(Boolean);hechos.forEach(T=>linea_(T,'#C4502F',5));
  if(fit&&hechos.length)map.fitBounds(window.L.latLngBounds([].concat(...hechos).map(p=>[p[0],p[1]])),{padding:[30,30]});
  const n=S.p.length;
  S.p.forEach((p,i)=>punto(i,!i?'A':i===n-1?'B':'',!i?'#111114':'#C4502F',p,q=>{
   S.p[i]=[q[0],q[1],S.p[i][2]];if(i)S.seg[i-1]=null;if(i<S.seg.length)S.seg[i]=null;calcula()}))}}
const paso=()=>{E.hist.push({p:E.p.map(p=>p.slice()),T:E.T});if(E.hist.length>50)E.hist.shift()};
function toca(q){
 if(V.t==='recorte')return C&&mueveA(C.mv,q,true);
 if(MODO==='ruta'){
  if(E.gpx)return di('Esta ruta viene de un GPX: no se puede redibujar.',1);
  paso();E.p.push([q[0],q[1],E.p.length&&E.recto?1:0]);calcula()}
 else{MSG='';S.p.push([q[0],q[1],S.p.length&&S.recto?1:0]);if(S.p.length>1)S.seg.push(null);calcula()}}
const falla=e=>'No se ha podido calcular. '+(e.name==='AbortError'?'Ha tardado demasiado.':e.message);
async function calcula(){
 if(MODO==='sector')return calculaS();
 const M=E,my=++seq;if(ctl)ctl.abort();M.T=null;M.err='';M.busy=M.p.length>1;pie();dibuja();
 if(M.p.length<2){M.busy=false;pie();return}
 const c=new AbortController(),t=setTimeout(()=>c.abort(),90000);ctl=c;
 try{const T=await trazar(M.p,c.signal);if(my!==seq)return;M.T=simplifica(T);M.busy=false;pie();dibuja()}
 catch(e){if(my!==seq)return;M.busy=false;M.err=falla(e)+' Prueba con «Deshacer».';pie()}
 finally{clearTimeout(t)}}
/* sector: solo se piden los tramos que faltan; los ya calculados no se tocan */
function une(){
 S.T=null;if(S.p.length<2||S.seg.some(x=>!x))return;
 const o=[];S.seg.forEach(T=>T.forEach((q,m)=>{if(!(m===0&&o.length&&dist(o[o.length-1],q)<1))o.push(q)}));S.T=o}
async function calculaS(){
 const my=++seq;if(ctl)ctl.abort();S.err='';S.busy=S.seg.some(x=>!x);une();pie();dibuja();
 for(let i=0;i<S.seg.length;i++){
  if(S.seg[i])continue;
  const c=new AbortController(),t=setTimeout(()=>c.abort(),90000);ctl=c;
  try{const T=await trazar([S.p[i],S.p[i+1]],c.signal);if(my!==seq)return;S.seg[i]=simplifica(T);
   if(!S.seg.some(x=>!x)){S.busy=false;une()}pie();dibuja()}
  catch(e){if(my!==seq)return;S.busy=false;S.err=falla(e)+' Lo ya marcado se conserva: pulsa «Reintentar» o «Deshacer».';pie();return}
  finally{clearTimeout(t)}}}
/* quita solo el último punto y su tramo */
function deshazS(){if(!S.p.length)return;if(ctl)ctl.abort();seq++;S.p.pop();S.seg.length=Math.max(0,S.p.length-1);S.err='';S.busy=false;calcula()}
/* da la vuelta a lo ya trazado, sin pedirlo otra vez (podría cambiar de carretera) */
function inviertePartes(){
 if(!S.T)return;const n=S.p.length,p=S.p.slice().reverse().map(q=>[q[0],q[1],0]);
 for(let k=0;k<n-1;k++)p[n-1-k][2]=S.p[k+1][2];
 S.p=p;S.seg=S.seg.slice().reverse().map(T=>T.slice().reverse());une();pie();dibuja()}
/* un cálculo interrumpido al salir de la pantalla se rehace al volver */
function retoma(){if(MODO==='sector'){if(S.busy||(!S.err&&S.seg.some(x=>!x)))calcula();return}if(E.busy||(!E.T&&E.p.length>1&&!E.err))calcula()}
function metr(a){return'<div class="rt-3">'+a.map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'</div>'}
function largo(T){let d=0;for(let i=1;i<T.length;i++)d+=dist(T[i-1],T[i]);return d}
function pie(){
 const el=$('rtPie');if(!el)return;
 const M=MODO==='ruta'?E:S,aviso=M.busy?'Calculando…':M.err;
 const av='<p class="rt-msg'+(M.err?' rt-w':'')+'" id="rtMsg" role="status">'+esc(aviso||MSG)+'</p>';
 let h='';
 if(MODO==='ruta'){
  let k=null;if(E.T&&E.T.length>1&&largo(E.T)>=2000&&largo(E.T)<=500000)try{k=cifras({n:'r',tr:cod(E.T)})}catch(e){console.error(e)}
  const corto=E.T&&!k;
  let t=null;if(k)try{const l=E.id&&enPacing(E.id);if(l&&l.cl)k.rt.cl=l.cl;t=tiempos(k.rt)}catch(e){console.error(e)}
  h=metr([['Distancia',E.T?nf((k?k.len:largo(E.T))/1000,1)+' km':'—'],['Desnivel',k?nf(k.g)+' m':'—'],['Puertos',k?k.C.length:'—']])+cajaT(t)
   +(corto?'<p class="rt-n">Para guardarla debe medir de 2 a 500 km.</p>':!E.p.length&&!E.gpx?'<p class="rt-n">Toca el mapa para marcar la salida.</p>':'')+av;
  if(!E.gpx)h+='<p class="rt-n">Siguiente tramo</p>'+segm([['carretera','carr','Por carretera',!E.recto],['recta','recta','Línea recta',E.recto]],'Siguiente tramo')
   +'<div class="rt-bot">'+redondo('undo','des','Deshacer','rt-r1',!E.hist.length)+redondo('idavuelta','iv','Ida y vuelta','rt-r1',E.p.length<2)+redondo('loop','loop','A la salida','rt-r1',E.p.length<2)+redondo('limpia','bo','Borrar','rt-r5',!E.p.length)+'</div>';
  else h+='<p class="rt-n">Esta ruta viene de un GPX: puedes cambiarle el nombre, pero no redibujarla.</p>';
  h+='<label class="rt-f"><span>Nombre de la ruta</span><input type="text" id="rtNom" maxlength="60" autocomplete="off" value="'+esc(E.n)+'" placeholder="Ruta del '+dia(today())+'"></label>'+btn('guardar',svg(ICO.ok)+'Guardar ruta','rt-p',k&&!E.busy?'':' disabled')}
 else{
  const T=S.T,d=T?largo(T):0,g=T?T[T.length-1][2]-T[0][2]:0,n=S.p.length;
  h=metr([['Longitud',T?nf(d/1000,1)+' km':'—'],['Desnivel',T?nf(g)+' m':'—'],['Media',T&&d?nf(g/d*100,1)+' %':'—']])
   +'<p class="rt-n">'+(!n?'Toca el mapa para marcar el inicio (A).':n===1?'Toca el mapa para marcar el siguiente punto.':'Cada toque alarga el sector desde B; lo ya marcado no cambia. Solo cuenta de A a B.')+'</p>'+(T&&d<500?'<p class="rt-n">El sector debe medir al menos 500 m.</p>':'')+av
   +(S.err?btn('reintenta','Reintentar'):'')
   +'<p class="rt-n">Siguiente tramo</p>'+segm([['carretera','carr','Por carretera',!S.recto],['recta','recta','Línea recta',S.recto]],'Siguiente tramo')
   +'<div class="rt-bot">'+redondo('undo','des','Deshacer','rt-r1',!n)+redondo('invertir','inv','Invertir','rt-r1',!T)+redondo('rlista','tij','De una ruta','rt-r4')+redondo('limpia','bo','Borrar','rt-r5',!n)+'</div>'
   +'<label class="rt-f"><span>Nombre del sector</span><input type="text" id="rtNomS" maxlength="60" autocomplete="off" value="'+esc(S.n)+'"></label>'
   +btn('gsector',svg(ICO.ok)+'Guardar en Mis sectores','rt-p',T&&d>=500&&!S.busy?'':' disabled')}
 el.innerHTML=h}
/* ---------- recortar un sector de una ruta guardada (sin servidor) ---------- */
const metros=T=>{const X=[0];for(let i=1;i<T.length;i++)X.push(X[i-1]+dist(T[i-1],T[i]));return X};
const enKm=m=>corta(C.T,C.X,m,m)[0];
function abreRecorte(id,de){
 const r=una(id);if(!r)return;const T=dec(r.tr),X=metros(T),len=X[X.length-1];
 if(len<500)return di('Esta ruta mide menos de 500 m.',1);
 C={id,n:'',ruta:r.n,T,X,a:0,b:len,mv:'a',de};ver({t:'recorte',fit:true})}
/* pone un extremo; A y B no se cruzan y quedan a 500 m o más */
function ponKm(k,m){
 const len=C.X[C.X.length-1];
 C[k]=k==='a'?Math.max(0,Math.min(C.b-500,m)):Math.min(len,Math.max(C.a+500,m))}
/* toque o arrastre en el mapa: el punto de la ruta más cercano. Si pasa dos veces por ahí, el de km más próximo al actual */
function mueveA(k,q,sigue){
 const T=C.T,X=C.X,c=Math.cos(q[0]*Math.PI/180),cand=[];let best=1e18;
 for(let i=1;i<T.length;i++){const ax=(T[i-1][1]-q[1])*c*111320,ay=(T[i-1][0]-q[0])*110574,vx=(T[i][1]-T[i-1][1])*c*111320,vy=(T[i][0]-T[i-1][0])*110574,
   f=Math.max(0,Math.min(1,-(ax*vx+ay*vy)/(vx*vx+vy*vy||1))),d=Math.hypot(ax+f*vx,ay+f*vy);
  cand.push([d,X[i-1]+f*(X[i]-X[i-1])]);if(d<best)best=d}
 const otro=k==='a'?m=>m<=C.b-500:m=>m>=C.a+500,cerca=cand.filter(x=>x[0]<=best+25),val=cerca.filter(x=>otro(x[1]));
 if(best>500){dibuja();return di('Toca más cerca de la ruta.',1)}
 ponKm(k,(val.length?val:cerca).sort((a,b)=>Math.abs(a[1]-C[k])-Math.abs(b[1]-C[k]))[0][1]);
 MSG='';if(sigue&&k==='a')C.mv='b';pieR();dibuja()}
const medidas=()=>{const P=corta(C.T,C.X,C.a,C.b),d=C.b-C.a,g=P[P.length-1][2]-P[0][2];return metr([['Longitud',nf(d/1000,2)+' km'],['Desnivel',nf(g)+' m'],['Media',nf(g/d*100,1)+' %']])};
function extremo(k,t){
 const len=C.X[C.X.length-1],km=nf(C[k]/1000,2);
 return'<div class="rt-ext"><div class="rt-st">'+btn('rmenos','−','',' data-k="'+k+'" aria-label="'+t+', 100 m antes"')+'<div><span>'+t+' ('+k.toUpperCase()+')</span><b id="rtKm_'+k+'">km '+km+'</b></div>'+btn('rmas','+','',' data-k="'+k+'" aria-label="'+t+', 100 m después"')+'</div>'
  +'<input type="range" id="rtR_'+k+'" data-rt-km="'+k+'" min="0" max="'+Math.ceil(len)+'" step="10" value="'+Math.round(C[k])+'" aria-label="'+t+' del sector"></div>'}
function pieR(){
 const el=$('rtPie');if(!el||!C)return;
 el.innerHTML='<div id="rtMed">'+medidas()+'</div>'+extremo('a','Inicio')+extremo('b','Final')
  +'<p class="rt-n">Al tocar el mapa se mueve:</p>'+segm([['mva','','Inicio (A)',C.mv==='a'],['mvb','','Final (B)',C.mv==='b']],'Al tocar el mapa se mueve')
  +btn('rinv',svg(ICO.inv)+'Invertir sentido')
  +'<p class="rt-msg'+(MAL?' rt-w':'')+'" id="rtMsg" role="status">'+esc(MSG)+'</p>'
  +'<label class="rt-f"><span>Nombre del sector</span><input type="text" id="rtNomC" maxlength="60" autocomplete="off" value="'+esc(C.n)+'" placeholder="'+esc(C.ruta)+' · sector"></label>'
  +btn('grec',svg(ICO.ok)+'Guardar en Mis sectores','rt-p')}
/* al arrastrar el deslizador solo se actualiza lo que cambia (no se repinta el propio control) */
function desliza(i){
 const k=i.dataset.rtKm;ponKm(k,+i.value);i.value=Math.round(C[k]);
 $('rtKm_'+k).textContent='km '+nf(C[k]/1000,2);$('rtMed').innerHTML=medidas();dibuja()}
function recorte(){
 return atras(C.de==='ficha'?'Volver a la ruta':'Elegir otra ruta')+'<section class="card rt-c"><h2>Recortar de una ruta</h2><p class="rt-n">'+esc(C.ruta)+' · el sector sale exacto de la ruta, sin conexión con el servidor.</p>'
  +'<div class="rt-mapbox"><div id="rtMap" role="application" aria-label="Mapa de la ruta con el inicio y el final del sector"><p>Cargando el mapa…</p></div></div><div id="rtPie" class="rt-c"></div></section>'}
function rlista(){
 const L=todas().sort(porNombre);
 return atras('Volver al mapa')+'<section class="card rt-c"><h2>¿De qué ruta?</h2>'+msgP()+(L.length?'<div class="rt-l">'+L.map(r=>'<button type="button" class="rt-it" data-rt="recortar" data-id="'+r.id+'">'+mini(r)+'<span><b>'+esc(r.n)+'</b><small>'+linea(r)+'</small></span><i aria-hidden="true">›</i></button>').join('')+'</div>':'<p class="rt-n">Aún no tienes rutas guardadas. Crea una o carga un GPX en «Mis rutas».</p>')+'</section>'}
function guardaRecorte(){
 if(!C||!window.AFFSEC||!AFFSEC.alta)return;
 try{const res=AFFSEC.alta((C.n||'').trim()||C.ruta+' · sector',corta(C.T,C.X,C.a,C.b));C=null;aSectores(res)}
 catch(e){di(e.message,1)}}
function aSectores(res){
 RET=null;V={t:'lista'};quitaMapa();AFFNAV.go(6,'sectores');try{window.scrollTo(0,0)}catch(e){}
 try{if(window.affToast)affToast(res.nuevo?'Sector guardado. Sus pasos se añaden al abrir una salida que pase por él.':'Ese sector ya estaba en «Mis sectores».')}catch(e){}}
function creador(){
 return atras(RET&&RET.tipo==='form'?'Volver a la prueba':RET&&RET.tipo==='pacing'?'Volver a Pacing':RET&&RET.tipo==='sesion'?'Volver a Avituallamiento':RET&&RET.tipo==='sectores'?'Volver a Sectores':E&&E.id?'Volver':'Mis rutas')
  +'<section class="card rt-c"><h2>Crear en el mapa</h2>'+segm([['mruta','ruta','Ruta',MODO==='ruta'],['msector','sec','Sector',MODO==='sector']],'Qué crear')
  +'<div class="rt-mapbox"><div id="rtMap" role="application" aria-label="Mapa: toca para marcar puntos"><p>Cargando el mapa…</p></div>'+'<button type="button" class="rt-loc" data-rt="loc" aria-label="Ir a mi ubicación">'+svg(ICO.yo)+'</button>'+'</div><div id="rtPie" class="rt-c"></div>'
  +'<p class="rt-n">Los puntos marcados se envían a valhalla1.openstreetmap.de. El desnivel es una estimación del mapa.</p></section>'}
function guardarRuta(){
 if(!E.T||E.busy)return;
 const id=E.id||nuevoId();let r;
 try{r=guardaRuta(id,{n:(E.n||'').trim()||'Ruta del '+dia(today()),p:E.p.map(p=>[+p[0].toFixed(5),+p[1].toFixed(5),p[2]?1:0]),tr:cod(E.T)})}catch(e){return di(e.message,1)}
 /* las pruebas y la ruta libre que la usan reciben el trazado nuevo */
 const era=!!E.id;if(era){const d=st();Object.keys(d.rt).forEach(k=>{if(d.rt[k].ruta===id){const dj=d.rt[k].dj;aPacing(k,r);if(dj&&dj===firma(r))d.rt[k].dj=dj}});AFFPACE.save();luegoDur()}
 const ret=RET;RET=null;E=null;
 if(ret&&ret.tipo==='form'){V={t:'lista'};volverAForm(ret.tid);setTimeout(()=>{if(!era)ponRuta(ret.tid,id);else decora()},200);return}
 if(ret&&ret.tipo==='pacing'){V={t:'lista'};return usarEnPacing(ret.key,id)}
 if(ret&&ret.tipo==='sesion'){V={t:'lista'};return enSesion(ret.d,id)}
 ver({t:'ficha',id},'Ruta guardada.')}
function enSesion(d,id){if(window.AFFSR&&AFFSR.pon(d,id))AFFSR.ir();else ver({t:'ficha',id},NOG,1)}
function guardarSector(){
 if(!S.T||!window.AFFSEC||!AFFSEC.alta)return;
 try{const res=AFFSEC.alta((S.n||'').trim(),simplifica(S.T));S=nuevaS();aSectores(res)}
 catch(e){di(e.message,1)}}
function usarEnPacing(key,id){
 const r=una(id);if(!r)return;
 if(!aPacing(key,r))return ver({t:'ficha',id},NOG,1);
 st().sel=key;AFFPACE.save();luegoDur();AFFNAV.view(2,'pacing');window.scrollTo(0,0)}
/* «Elegir una de mis rutas» desde Pacing o desde un formulario */
function elegir(ret){RET=ret;ver({t:'lista',pick:true})}
function volver(){
 const ret=RET;RET=null;
 if(ret&&ret.tipo==='form'){V={t:'lista'};return volverAForm(ret.tid)}
 if(ret&&ret.tipo==='pacing'){V={t:'lista'};return AFFNAV.view(2,'pacing')}
 if(ret&&ret.tipo==='sesion'){V={t:'lista'};quitaMapa();return AFFNAV.go(1)}
 if(ret&&ret.tipo==='sectores'){V={t:'lista'};return AFFNAV.go(6,'sectores')}
 if(V.t==='crear'&&E&&E.id)return ver({t:'ficha',id:E.id});
 ver({t:'lista'})}

/* ---------- pintado y eventos ---------- */
let box=null;
function pinta(){
 if(!box)return;quitaMapa();
 if((V.t==='recorte'&&(!C||!una(C.id))))V={t:'lista'};
 try{box.innerHTML=V.t==='crear'?creador():V.t==='ficha'?ficha():V.t==='recorte'?recorte():V.t==='rlista'?rlista():V.t==='subida'?subida():lista()}catch(e){console.error('AFFRUTAS',e);box.innerHTML='<section class="card rt-c"><p class="rt-msg rt-w">No se ha podido mostrar esta pantalla: '+esc(e.message)+'</p></section>';V={t:'lista'};return}
 if(V.t==='crear'){pie();montaMapa();retoma()}
 else if(V.t==='recorte'){pieR();montaMapa()}
 else if(V.t==='lista')montaLista();
 else if(V.t==='ficha'){montaFicha();if(window.AFFMETEO)try{AFFMETEO.monta(V.id)}catch(e){console.error('AFFMETEO',e)}}
 else if(V.t==='subida')montaSubida()}
/* repinta sin perder la posición */
function repintaF(){const y=window.scrollY;pinta();window.scrollTo(0,y)}
function leeGpx(f,done,fail){
 if(f.size>15e6)return fail('El archivo pesa más de 15 MB.');
 f.text().then(x=>{const d=deGpx(x,f.name),id=nuevoId();guardaRuta(id,d);done(id)}).catch(e=>fail('No se ha cargado: '+e.message))}
function accion(b){
 const a=b.dataset.rt,tid=(b.closest('.rt-rec')||{dataset:{}}).dataset.tid;
 if(tid){
  const t=destino(tid);if(!t)return;captura(t.c);MSGF[tid]='';
  const key=t.key,rt=key&&rtDe(key),id=key?rt&&rt.ruta:t.el.dataset.rtId;
  if(a==='crear'){crear({limpia:true,ret:{tipo:'form',tid}})}
  else if(a==='elegir')elegir({tipo:'form',tid});
  else if(a==='editar'){crear({id,ret:{tipo:'form',tid}})}
  else if(a==='quitar'){if(ASK[tid]){delete ASK[tid];quitaForm(tid)}else{ASK[tid]=1;b.textContent='Toca otra vez para quitar';setTimeout(()=>{delete ASK[tid];if(b.isConnected)b.textContent='Quitar ruta'},3000)}}
  else if(a==='actualiza'){actualiza(key);repinta(tid,'Prueba actualizada.')}
  else if(a==='dejar'){const r=una(id);if(r){rt.dj=firma(r);AFFPACE.save()}repinta(tid,'')}
  return}
 const r=V.id&&una(V.id);
 const alMapa=()=>{MODO='sector';ver({t:'crear',fit:true})};
 if(a==='atras'&&V.t==='rlista')alMapa();
 else if(a==='atras'&&V.t==='recorte'){if(C.de==='ficha')ver({t:'ficha',id:C.id});else ver({t:'rlista'})}
 else if(a==='atras'&&V.t==='subida'){const y=V.y||0;ver({t:'ficha',id:V.id});window.scrollTo(0,y)}
 else if(a==='atras'){if(V.uso)V.uso=false;volver()}
 else if(a==='subida')ver({t:'subida',id:V.id,i:+b.dataset.i,y:window.scrollY});
 else if(a==='fav'){const o=lee(),q=o.r[b.dataset.id];if(!q||q.del)return;q.f=q.f?0:1;q.t=Date.now();if(!guarda(o))return di(NOG,1);
  if(V.t==='lista'){filasL();const n=[...box.querySelectorAll('.rt-fav')].find(x=>x.dataset.id===b.dataset.id);if(n)n.focus({preventScroll:true})}
  else{b.setAttribute('aria-pressed',String(!!q.f));b.setAttribute('aria-label',(q.f?'Quitar de favoritas ':'Marcar como favorita ')+q.n);b.textContent=q.f?'★':'☆'}}
 else if(a==='filtro'){LI.f=b.dataset.f;LI.y=0;box.querySelectorAll('.rt-chip').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filasL()}
 else if(a==='limpiaq'){LI.q='';LI.y=0;const q=$('rtQ');q.value='';filasL();q.focus()}
 else if(a==='rm'){const n=$('rtBo');if(!b.dataset.ok){box.querySelectorAll('.rt-pap[data-ok]').forEach(desarma);b.dataset.ok='1';b.textContent='Toca otra vez';n.textContent=avisoBorrar(b.dataset.id);n.hidden=false;b.dataset.r=setTimeout(()=>desarma(b),4000);return}
  if(!borra(b.dataset.id))return;const y=window.scrollY;MSG='Ruta borrada.';MAL=false;pinta();window.scrollTo(0,y)}
 else if(a==='versec'){V.sec=!V.sec;V.uso=false;MSG='';repintaF()}
 else if(a==='ira'){V={t:'ficha',id:V.id};AFFSEC.ver(b.dataset.id)}
 else if(a==='gsub'){const k=r&&analiza(r),c=k&&k.sub[V.i];if(!c)return;AFFSEC.alta(deSub(k,c),ptsSub(k,c));MSG='Sector guardado. Sus pasos se añaden al abrir una salida que pase por él.';MAL=false;repintaF();try{$('rtMsg').scrollIntoView({block:'center'})}catch(e){}}
 else if(a==='rlista'){if(ctl)ctl.abort();seq++;ver({t:'rlista'})}
 else if(a==='recortar')abreRecorte(b.dataset.id,'lista');
 else if(a==='recfic'){if(r){RET=null;abreRecorte(r.id,'ficha')}}
 else if(a==='rmenos'||a==='rmas'){ponKm(b.dataset.k,C[b.dataset.k]+(a==='rmas'?100:-100));pieR();dibuja()}
 else if(a==='mva'||a==='mvb'){C.mv=a==='mva'?'a':'b';pieR()}
 else if(a==='rinv'){const len=C.X[C.X.length-1];C.T=C.T.slice().reverse();C.X=metros(C.T);const a0=C.a;C.a=len-C.b;C.b=len-a0;pieR();dibuja()}
 else if(a==='grec')guardaRecorte();
 else if(a==='nueva')crear({limpia:true,ret:RET});
 else if(a==='ficha')ver({t:'ficha',id:b.dataset.id});
 else if(a==='usar'){const id=b.dataset.id,ret=RET;if(!ret)return ver({t:'ficha',id});
  if(ret.tipo==='sesion'){RET=null;V={t:'lista'};enSesion(ret.d,id)}
  else if(ret.tipo==='pacing'){const rt=rtDe(ret.key);if(rt&&rt.ruta!==id&&ARM!==id){ARM=id;pinta();return di('Sustituirá el recorrido que ya hay en Pacing'+(rt.name?' ('+rt.name+')':'')+'. Toca otra vez la ruta.',1)}RET=null;V={t:'lista'};usarEnPacing(ret.key,id)}
  else{const d=DR[ret.tid],key=ret.tid[0]==='e'?ret.tid.slice(2):null,rt=key&&rtDe(key);
   if(rt&&!rt.ruta&&ARM!==id){ARM=id;pinta();return di('La prueba ya tiene un GPX en Pacing: se sustituirá. Toca otra vez la ruta.',1)}
   RET=null;V={t:'lista'};volverAForm(ret.tid);setTimeout(()=>ponRuta(ret.tid,id),200)}}
 else if(a==='exporta')exporta();
 else if(a==='pacing'){if(r)abrirPacing(r)}
 else if(a==='usar1'){V.uso=!V.uso;V.sec=false;V.d=today();MSG='';repintaF()}
 else if(a==='usano'){V.uso=false;repintaF()}
 else if(a==='usaok'){const d=$('rtDia').value;if(!/^20\d\d-\d\d-\d\d$/.test(d))return di('Indica el día.',1);
  if(r&&window.AFFSR&&AFFSR.manda(d)){V.uso=false;if(!AFFSR.pon(d,r.id))return di(NOG,1);if(d===today())return AFFSR.ir();MSG='Puesta en tu sesión del '+dia(d)+'. La verás en Avituallamiento.';MAL=false;return repintaF()}
  if(!r||!libreOk(r,d))return di(NOG,1);V.uso=false;MSG='Puesta como «Ruta libre» del '+dia(d)+'. Ese día, Inicio y Avituallamiento la usan.';MAL=false;
  if(etapas().some(x=>x.e[1]===d&&rtDe(x.k)))MSG+=' Ojo: ese día hay una prueba con recorrido, y manda la prueba.';repintaF()}
 else if(a==='sectores'){if(r)sectoresDe(r)}
 else if(a==='fit'){if(r){try{baja(archivo(r.n)+'.fit',new Blob([fit(r)],{type:'application/octet-stream'}));di('Descargado. En el móvil, ábrelo con Garmin Connect y envíalo al Edge.')}catch(e){console.error(e);di('No se ha podido crear el archivo.',1)}}}
 else if(a==='editarf'){if(r)crear({id:r.id,limpia:false})}
 else if(a==='duplicar'){if(!r)return;const id=nuevoId(),d=Object.assign({},r,{n:(r.n+' (copia)').slice(0,60)});delete d.id;delete d.f;try{guardaRuta(id,d);ver({t:'ficha',id},'Copia creada.')}catch(e){di(e.message,1)}}
 else if(a==='borrar'){const t=b.querySelector('span')||b,n=$('rtBo');
  if(!b.dataset.ok){b.dataset.ok='1';const v=t.textContent;t.textContent='Toca otra vez';if(n){n.textContent=avisoBorrar(V.id);n.hidden=false}setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;t.textContent=v;if(n)n.hidden=true}},4000);return}
  if(borra(V.id))ver({t:'lista'},'Ruta borrada. Las pruebas que la usaban conservan sus datos y su GPX en Pacing.')}
 else if(a==='mruta'||a==='msector'){const m=a==='mruta'?'ruta':'sector';if(m===MODO)return;if(ctl)ctl.abort();seq++;MODO=m;MSG='';pinta()}
 else if(a==='loc'){if(map)map.locate({setView:true,maxZoom:14});if(map&&!map.affLoc){map.affLoc=1;map.on('locationerror',()=>di('No se ha podido obtener tu ubicación.',1))}}
 else if(a==='carretera'||a==='recta'){(MODO==='ruta'?E:S).recto=a==='recta';pie()}
 else if(a==='reintenta')calcula();
 else if(a==='undo'&&MODO==='sector')deshazS();
 else if(a==='undo'){const h=E.hist.pop();if(!h)return;if(ctl)ctl.abort();seq++;E.p=h.p;E.T=h.T;E.err='';E.busy=false;dibuja();if(!E.T&&E.p.length>1)calcula();else pie()}
 else if(a==='idavuelta'){paso();const n=E.p.length;for(let i=n-2;i>=0;i--)E.p.push([E.p[i][0],E.p[i][1],E.p[i+1][2]]);calcula()}
 else if(a==='loop'){paso();E.p.push([E.p[0][0],E.p[0][1],E.recto?1:0]);calcula()}
 else if(a==='limpia'){if(ctl)ctl.abort();seq++;if(MODO==='ruta'){paso();E.p=[];E.T=null;E.err='';E.busy=false}else{const n=S.n,rc=S.recto;S=nuevaS();S.n=n;S.recto=rc}pie();dibuja()}
 else if(a==='invertir')inviertePartes();
 else if(a==='guardar')guardarRuta();
 else if(a==='gsector')guardarSector()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rt]');if(!b||b.disabled)return;e.preventDefault();try{accion(b)}catch(x){console.error('AFFRUTAS',x);di('Algo ha fallado: '+x.message,1)}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('label.rt-b,label.rt-file')){e.preventDefault();e.target.querySelector('input').click()}});
document.addEventListener('input',e=>{if(e.target.id==='rtNom'&&E)E.n=e.target.value;else if(e.target.id==='rtNomS'&&S)S.n=e.target.value;else if(e.target.id==='rtNomC'&&C)C.n=e.target.value;else if(e.target.dataset&&e.target.dataset.rtKm&&C)desliza(e.target);else if(e.target.id==='rtDia')V.d=e.target.value});
document.addEventListener('change',e=>{
 const i=e.target;if(!i.matches||!i.matches('[data-rt-file]')||!i.files[0])return;const f=i.files[0],tid=(i.closest('.rt-rec')||{dataset:{}}).dataset.tid;i.value='';
 if(tid){const t=destino(tid);if(!t)return;captura(t.c);repinta(tid,'Leyendo el GPX…');leeGpx(f,id=>{MSGF[tid]='';ponRuta(tid,id)},m=>repinta(tid,m))}
 else{di('Leyendo el GPX…');leeGpx(f,id=>{const ret=RET;
   if(ret&&ret.tipo==='form'){RET=null;V={t:'lista'};volverAForm(ret.tid);setTimeout(()=>ponRuta(ret.tid,id),200)}
   else if(ret&&ret.tipo==='pacing'){RET=null;V={t:'lista'};usarEnPacing(ret.key,id)}
   else if(ret&&ret.tipo==='sesion'){RET=null;V={t:'lista'};enSesion(ret.d,id)}
   else ver({t:'ficha',id},'GPX guardado en tus rutas.')},m=>di(m,1))}});

let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth===w0)return;w0=innerWidth;if(!visible())return;if(V.t==='ficha')montaFicha();else if(V.t==='subida')montaSubida();else if(V.t==='lista'&&$('rtL'))altoL($('rtL'))});
/* ---------- montaje ---------- */
AFFNAV.groups.forEach(g=>{if(g.id==='temporada'&&!g.tabs.some(t=>t.v==='rutas'))g.tabs.push({n:2,v:'rutas',l:'Rutas'})});
const p2=$('p2');if(!p2)return;
box=document.createElement('div');box.id='rutas';box.className='rt-off';p2.appendChild(box);
function muestra(on){
 const era=!box.classList.contains('rt-off');p2.classList.toggle('rt-on',on);box.classList.toggle('rt-off',!on);
 if(on&&!era)pinta();
 else if(!on&&era){if(ctl)ctl.abort();seq++;quitaMapa();box.innerHTML='';MSG=''}}
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n!==2){if(!box.classList.contains('rt-off'))muestra(false)}else muestra(d.v==='rutas');luegoDur()});
/* tocar la pestaña «Rutas» vuelve a «Mis rutas» y olvida el formulario de origen (lo escrito se conserva) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.nv-tab[data-v="rutas"]');if(b){RET=null;if(V.t!=='crear'||visible()){V={t:'lista'};MSG='';if(visible())pinta()}}},true);
if($('season'))new MutationObserver(()=>{try{decora()}catch(e){console.error('AFFRUTAS formulario',e)}}).observe($('season'),{childList:true,subtree:false});
/* las filas de etapa del alta se añaden dentro del formulario */
if($('season'))$('season').addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-add-row],[data-del-row]'))setTimeout(()=>{const c=contenedores()[0];if(c&&c.id==='alta'){decora();captura(c)}},0)});
if($('season'))$('season').addEventListener('change',e=>{if(e.target.matches&&e.target.matches('[data-field="kind"]'))setTimeout(decora,0)});
['aff-datos','aff-horas'].forEach(n=>document.addEventListener(n,()=>{luegoDur();decora()}));
window.addEventListener('load',luegoDur);
decora();luegoDur();
/* la pestaña se añade después de pintar la navegación: se repinta */
try{const s=AFFNAV.state();if(s.grupo==='temporada'){AFFNAV.go(9);AFFNAV.go(s.n,s.vista)}else AFFNAV.sync()}catch(e){}
const importa=f=>new Promise((ok,no)=>leeGpx(f,ok,m=>no(Error(m.replace(/^No se ha cargado: /,'')))));
window.AFFRUTAS={version:'v267',analiza,altitudes,ficha:id=>ver({t:'ficha',id}),importa,key:KEY,lista:todas,ruta:una,elegir,crear,gpx,fit,deGpx,cifras,codifica:cod,decodifica:dec,simplifica,duraciones,trazar};
}catch(e){console.error('AFFRUTAS (aff-rutas.js)',e)}})();
