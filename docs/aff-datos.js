/* AFF · aff-datos.js (v131) — la web conserva los datos nuevos de la consulta a Intervals (v121)
   Qué hace: aff-core.js v100 (que no se toca) solo copia de bienestar.json {hrv, fc_reposo, sueno_h, peso} y de rendimiento.json {potencias, eftp, durabilidad, marcas}.
   Este módulo envuelve loadFile() (carga manual y automática; mismo patrón que aff-evt.js y aff-upfix.js) y, tras la carga normal, guarda además:
   - Bienestar: `pasos` (campo steps del wellness) y `fatiga` (campo fatigue, tal como lo guarda Intervals) en cada fila de UP.bie, como `st` y `fa`.
     El valor de pasos de HOY es parcial (el reloj sigue sumando); se corrige solo en la siguiente carga.
   - Rendimiento: la actividad donde se logró cada mejor marca, en UP.ren.act = {t:{seg:{v,id,f}}, u:{…}, h:{…}} (t = temporada, u = últimos 45 días, h = histórico;
     seg = segundos de la duración; v = vatios del archivo; id = actividad de Intervals; f = fecha AAAA-MM-DD).
   v131 (los pasos no salían sin cargar archivos a mano): pasos y fatiga ya no dependen solo de las filas de UP.bie, que el core sustituye en cada carga y que una
   sincronización puede pisar. Ahora tienen una copia propia (localStorage «aff-datos-bie», {AAAA-MM-DD:[pasos,fatiga]}) y se vuelven a poner en las filas
   (a) al arrancar, (b) cada vez que se redibuja #bien, (c) tras cada carga de bienestar. Además el módulo consulta él mismo datos/bienestar.json al arrancar y
   al volver a la pestaña (si pasaron más de 2 min), sin depender del orden en que el core haga su autocarga. Si no hay pasos, el aviso de Pasos añade una línea
   de diagnóstico (consulta, días con pasos en el archivo, días guardados).
   Si el archivo no trae las claves (consulta anterior a v121), no cambia nada y la web se ve como antes.
   La escala de «fatiga» NO está confirmada (todos los valores reales son 1): se guarda tal cual y no se interpreta.
   API: AFFDATA {pasos(iso), fatiga(iso), serie(desde,hasta), mapa(), estado(), consultar(), marca(bloque,seg), version}.  Si algo falla, no hace nada. */
(function(){try{
if(typeof loadFile!=='function'||typeof UP==='undefined')return;
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const D5={'5s':5,'1min':60,'5min':300,'10min':600,'20min':1200,'60min':3600};
const KEY='aff-datos-bie';
const nn=v=>v!=null&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
const day=v=>{const s=String(v||'').slice(0,10);return ISO.test(s)?s:null};
const secOf=k=>{const s=D5[String(k).toLowerCase().replace(/\s/g,'')];return s||(+k>0?+k:0)};
const lf0=loadFile;
function tell(n){try{document.dispatchEvent(new CustomEvent('aff-datos',{detail:{tipo:n}}))}catch(e){}try{diagSoon()}catch(e){}}

/* copia propia de pasos y fatiga: MAP[iso]=[pasos,fatiga] */
let MAP={};try{const q=JSON.parse(localStorage.getItem(KEY)||'{}');if(q&&typeof q==='object'&&!Array.isArray(q))MAP=q}catch(e){MAP={}}
const ST={http:null,err:null,n:0,at:0,pidiendo:false};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(MAP))}catch(e){}}
/* j = bienestar.json ya leído. Devuelve true si MAP cambió. Un día sin pasos ni fatiga en el archivo no borra lo que ya había. */
function feed(j){
 if(!j||j.tipo!=='bienestar'||!Array.isArray(j.datos))return false;
 let ch=false;
 j.datos.forEach(x=>{const d=day(x&&x.fecha);if(!d)return;
  const st=nn(x.pasos),fa=nn(x.fatiga);if(st==null&&fa==null)return;
  const o=MAP[d]||[null,null];
  if(o[0]!==st||o[1]!==fa){MAP[d]=[st,fa];ch=true}});
 if(ch)persist();
 return ch}
/* pone MAP en las filas actuales de UP.bie (UP se lee cada vez: la sincronización puede haberlo sustituido). Devuelve true si alguna fila cambió. */
function inject(){
 if(typeof UP==='undefined'||!UP||!Array.isArray(UP.bie))return false;
 let ch=false;
 UP.bie.forEach(r=>{const q=r&&MAP[r.d];if(!q)return;if(r.st!==q[0]){r.st=q[0];ch=true}if(r.fa!==q[1]){r.fa=q[1];ch=true}});
 return ch}
function guardar(){try{if(typeof saveUP==='function')saveUP()}catch(e){console.error('aff-datos',e)}}
function ren(txt){
 let j=null;try{j=JSON.parse(txt)}catch(e){}
 if(!j||j.tipo!=='rendimiento'||!UP.ren)return false;
 const blk=o=>{const r={};if(!o||!o.potencias||!o.actividades)return r;
  Object.keys(o.potencias).forEach(k=>{const s=secOf(k),a=o.actividades[k],v=nn(o.potencias[k]);
   if(s&&v!=null&&a&&a.id)r[s]={v:Math.round(v),id:String(a.id),f:day(a.fecha)}});return r};
 const act={t:blk(j.temporada27),u:blk(j.u45),h:blk(j.historico)};
 const any=Object.keys(act.t).length+Object.keys(act.u).length+Object.keys(act.h).length>0;
 const prev=JSON.stringify([UP.ren.act||null,UP.ren.u90||null]);
 /* v239: mejores marcas de 90 días (kJ de un test, aff-libre.js) */
 const p90=j.u90&&j.u90.potencias;if(p90&&Object.keys(p90).length)UP.ren.u90=p90;else delete UP.ren.u90;
 if(any){UP.ren.act=act}else delete UP.ren.act;
 return JSON.stringify([UP.ren.act||null,UP.ren.u90||null])!==prev}
window.loadFile=loadFile=function(slot,txt){
 const r=lf0.apply(this,arguments);
 try{
  let ch=false,tp=null;
  if(slot==='wel'){let j=null;try{j=JSON.parse(txt)}catch(e){}feed(j);ch=inject();tp='bienestar'}
  else if(slot==='ren'){ch=ren(txt);tp='rendimiento'}
  if(ch)guardar();
  if(tp)tell(tp)
 }catch(e){console.error('aff-datos',e)}
 return r};

/* consulta propia de datos/bienestar.json (solo si la web se sirve por http/https) */
function consultar(){
 if(!/^https?:$/.test(location.protocol)||ST.pidiendo)return Promise.resolve();
 ST.pidiendo=true;
 return fetch('datos/bienestar.json',{cache:'no-store'}).then(x=>{ST.http=x.status;return x.ok?x.text():null}).then(t=>{
  ST.at=Date.now();
  if(!t){ST.err='no se pudo leer el archivo';return}
  let j=null;try{j=JSON.parse(t)}catch(e){}
  if(!j||j.tipo!=='bienestar'||!Array.isArray(j.datos)){ST.err='el archivo no es de bienestar';return}
  ST.err=null;ST.n=j.datos.filter(x=>nn(x&&x.pasos)!=null).length;
  feed(j);
  if(inject())guardar()
 }).catch(e=>{ST.err=String((e&&e.message)||e||'error')}).then(()=>{ST.pidiendo=false;tell('bienestar');diagSoon()})}

/* diagnóstico en el aviso «Todavía no hay pasos…» de Bienestar › Pasos */
let dgT=0;
function diagSoon(){clearTimeout(dgT);dgT=setTimeout(diag,200)}
function diag(){try{
 const p=document.querySelector('#bwPasos p.note');
 if(!p||!/^Todav[ií]a no hay pasos/.test(p.textContent)||p.querySelector('.dg'))return;
 const nf=(Array.isArray(UP.bie)?UP.bie:[]).length;
 p.insertAdjacentHTML('beforeend','<br><small class="dg">Diagnóstico: '+(ST.http==null?'archivo sin consultar':'archivo HTTP '+ST.http)+(ST.err?' ('+ST.err+')':'')+' · días con pasos en el archivo: '+ST.n+' · días con pasos guardados en la web: '+Object.keys(MAP).length+' · días de bienestar cargados: '+nf+'.</small>')
}catch(e){}}

/* cada vez que el core redibuja #bien se vuelven a poner los pasos en las filas, antes de que aff-bienestar.js los lea (este módulo se carga antes y su observador va primero) */
try{const rb=document.getElementById('bien');if(rb)new MutationObserver(()=>{try{inject()}catch(e){}diagSoon()}).observe(rb,{childList:true})}catch(e){console.error('aff-datos',e)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ST.at>12e4)consultar()});

/* lectura */
const rows=()=>Array.isArray(UP.bie)?UP.bie:[];
const rowOf=iso=>rows().find(r=>r&&r.d===iso)||null;
function mapa(){const o={};
 rows().forEach(r=>{if(r&&r.d&&(r.st!=null||r.fa!=null))o[r.d]={pasos:r.st!=null?Number(r.st):null,fatiga:r.fa!=null?Number(r.fa):null}});
 Object.keys(MAP).forEach(d=>{o[d]={pasos:MAP[d][0],fatiga:MAP[d][1]}});
 return o}
window.AFFDATA={
 pasos:iso=>{if(MAP[iso]&&MAP[iso][0]!=null)return Number(MAP[iso][0]);const r=rowOf(iso);return r&&r.st!=null?Number(r.st):null},
 fatiga:iso=>{if(MAP[iso]&&MAP[iso][1]!=null)return Number(MAP[iso][1]);const r=rowOf(iso);return r&&r.fa!=null?Number(r.fa):null},
 serie:(a,b)=>{const m=mapa();return Object.keys(m).filter(d=>d>=a&&d<=b).sort().map(d=>({d,pasos:m[d].pasos,fatiga:m[d].fatiga}))},
 mapa,
 estado:()=>({http:ST.http,error:ST.err,dias_con_pasos_en_archivo:ST.n,dias_guardados:Object.keys(MAP).length,filas_bienestar:rows().length}),
 consultar,
 marca:(bq,seg)=>{const o=UP.ren&&UP.ren.act&&UP.ren.act[bq];return o&&o[seg]?o[seg]:null},
 version:'v131'};

/* arranque: copia guardada → filas (antes de que aff-bienestar.js dibuje) y consulta propia */
inject();
consultar();
}catch(e){try{console.error('aff-datos',e)}catch(x){}}})();
