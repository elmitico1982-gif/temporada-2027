/* AFF · aff-preparacion.js (v205: expone tsb(); en Inicio el estado lo dibuja aff-inicio.js y la línea de abajo ya no encuentra tarjetas. v153) — Preparación diaria, entrega 1: línea de encaje en la tarjeta de la sesión de hoy (Inicio). SOLO LECTURA.
   Qué hace: valora el estado de recuperación de hoy y lo cruza con el tipo de la sesión prevista. Pinta UNA línea, sin cifras, justo debajo de la cabecera de la tarjeta
   de la sesión planificada de hoy (bici o fuerza) o de la tarjeta «Descanso». Siempre visible, también cuando todo va bien. Al tocarla abre el Planificador (que arranca en la
   semana de hoy). NO cambia sesiones, NO escribe en ningún dato y NO toca aff-core.js ni aff-inicio.js: se coloca encima de lo que dibuja Inicio y se vuelve a colocar solo tras cada
   redibujado (MutationObserver sobre #ini). Para desactivarlo basta quitar su línea de index.html (y la de sw.js).
   Estado (mismos criterios que Bienestar y el Planificador; AFFSIG de aff-base.js):
   - Señales: HRV, FC en reposo y sueño (media de los últimos 7 días frente a los 28 días previos a esa ventana) y TSB < −20 (CTL − ATL del día anterior: la forma con la que sales hoy).
     La sensación subjetiva solo corrobora: cuenta únicamente si ya hay otra señal (AFFP.feelSignal, como el Planificador). Ninguna métrica aislada decide.
   - 0 señales adversas: Normal · 1: Precaución · ≥ 2: Recuperación comprometida · sin señales evaluables: «Sin datos suficientes».
   - «Sin dato de hoy»: si la fila de hoy no trae el sueño de anoche, no se valora (nunca se usa el dato de ayer como si fuera de hoy).
   - Una señal solo se evalúa con ≥ 3 registros en la ventana reciente y ≥ 7 en la referencia (un solo dato no mueve el estado).
   Ventana de 7 días y no de 3: ver LEEME_v153 (con tus datos desde el 15-8-2026 la de 3 días cambia de estado 3 veces más y no avisa antes).
   Tipo de sesión (de los pasos del evento, no del nombre): calidad (≥ 3 min en Z5–Z7, o test/FTP) · fondo (≥ 180 min) · tempo/sweet spot (≥ 15 min en Z3–Z4) · Z1–Z2 (el resto) · fuerza.
   Sin pasos: por nombre y, si no, por IF.
   API: window.AFFPREP = { version, cfg, readiness(fecha), tipoSesion(sesion), encaje(sesion, estado), linea(estado, sesion), inject }. Las constantes ajustables están en cfg (PP_*). */
(function(){try{
if(window.AFFPREP)return;
const host=document.getElementById('ini');
if(!host)return;

/* ---------- constantes ajustables ---------- */
const PP={
 VENTANA:7,        /* días de la media reciente (incluido hoy) */
 BASE:28,          /* días de referencia, justo antes de la ventana */
 MIN_REC:3,        /* registros mínimos de una señal en la ventana reciente */
 MIN_REF:7,        /* registros mínimos de una señal en la referencia */
 TSB:-20,          /* TSB por debajo del cual cuenta como señal (CTL − ATL del día anterior) */
 CTL_MAX_EDAD:3,   /* días máximos de antigüedad del último CTL/ATL (como el Planificador) */
 FEEL_REC:3,FEEL_REF:7, /* mínimos de sensaciones (recientes / referencia), como el Planificador */
 FONDO_MIN:180,    /* minutos desde los que una salida es «fondo» */
 TEMPO_MIN:15,     /* minutos totales en Z3–Z4 desde los que es tempo / sweet spot */
 CALIDAD_MIN:3,    /* minutos totales en Z5–Z7 desde los que es calidad */
 IF_CALIDAD:.88,IF_TEMPO:.76 /* solo sin pasos y sin pistas en el nombre */
};
/* acción por estado y tipo de sesión (tabla del diseño, sección 4). ok = mantener */
const ENCAJE={
 normal:      {z2:'ok',     tempo:'ok',      calidad:'ok',      fondo:'ok',      fuerza:'ok'},
 precaucion:  {z2:'ok',     tempo:'vigilar', calidad:'reducir', fondo:'recortar',fuerza:'ok'},
 comprometida:{z2:'suave',  tempo:'sustituir',calidad:'sustituir',fondo:'sustituir',fuerza:'suave'}
};

/* ---------- utilidades ---------- */
const DAY=864e5,rd=Math.round;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const plus=(iso,n)=>{const p=iso.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])+n*DAY).toISOString().slice(0,10)};
const daysBetween=(a,b)=>{const x=a.split('-'),y=b.split('-');return rd((Date.UTC(+y[0],+y[1]-1,+y[2])-Date.UTC(+x[0],+x[1]-1,+x[2]))/DAY)};
const B0=Date.UTC(2026,6,1); /* BI (aff-core.js) empieza el 1-7-2026 */
const dIdx=iso=>{const p=iso.split('-');return rd((Date.UTC(+p[0],+p[1]-1,+p[2])-B0)/DAY)};
const BIok=()=>{try{return typeof BI!=='undefined'&&BI&&Array.isArray(BI.hrv)?BI:null}catch(e){return null}};
const UPo=()=>{try{return typeof UP!=='undefined'&&UP?UP:null}catch(e){return null}};
/* valor válido de una serie de BI en el índice i (null si falta o no es > 0); sueño en horas */
const val=(a,i,sleep)=>{if(!a||i<0||i>=a.length)return null;let v=a[i];if(v==null||v===''||!isFinite(v))return null;v=+v;if(sleep&&v>24)v/=3600;return v>0?v:null};
const serie=(a,i0,i1,sleep)=>{const o=[];for(let i=i0;i<=i1;i++){const v=val(a,i,sleep);if(v!=null)o.push(v)}return o};

/* ---------- estado de recuperación de un día ---------- */
const MOTIVO={hrv:'HRV por debajo de tu base',rhr:'FC en reposo elevada',sleep:'sueño por debajo de tu media',tsb:'fatiga acumulada alta',feel:'sensaciones peores'};
function filaTsb(td){
 const U=UPo(),tem=U&&U.tem&&Array.isArray(U.tem.ctl)?U.tem.ctl:[];let f=null;
 tem.forEach(x=>{if(x&&x.d&&x.d<td&&isFinite(x.ctl)&&isFinite(x.atl)&&(!f||x.d>f.d))f=x});
 return f&&daysBetween(f.d,td)<=PP.CTL_MAX_EDAD?f:null}
/* v205: el mismo TSB que usa la valoración, también cuando no hay dato de hoy (Inicio lo muestra) */
function tsb(fecha){try{const f=filaTsb(fecha||isoToday());return f?{valor:+f.ctl-+f.atl,fila:f.d}:null}catch(e){return null}}
function readiness(fecha){
 const td=fecha||isoToday();
 const R={fecha:td,estado:'sin_datos',adversas:0,hoy:false,senales:[],motivos:[],tsb:null,datos:{}};
 const B=BIok(),S=window.AFFSIG;
 if(!B||!S||typeof S.evalSignal!=='function')return R;
 const i=dIdx(td);
 /* v276: hoy no se valora hasta que llega el sueño de anoche (HRV o FC en reposo sueltas no bastan); en días pasados, como antes */
 R.hoy=val(B.sl,i,true)!=null||(td!==isoToday()&&(val(B.hrv,i)!=null||val(B.rhr,i)!=null));
 if(!R.hoy){R.estado='sin_dato_hoy';return R}
 /* HRV, FC reposo y sueño: ventana reciente [d−6, d] frente a la referencia [d−34, d−7] */
 let disp=0,adv=0;
 [['hrv','hrv',false],['rhr','rhr',false],['sleep','sl',true]].forEach(([key,fld,sl])=>{
  const rec=serie(B[fld],i-(PP.VENTANA-1),i,sl),ref=serie(B[fld],i-(PP.VENTANA-1)-PP.BASE,i-PP.VENTANA,sl);
  let e=null;if(rec.length>=PP.MIN_REC&&ref.length>=PP.MIN_REF){try{e=S.evalSignal(key,rec,ref)}catch(er){e=null}}
  const s={key,disponible:!!e,adversa:!!(e&&e.adverse),nRec:rec.length,nRef:ref.length};
  R.senales.push(s);R.datos[key]=e?{a:e.a,b:e.b,delta:e.delta,drop:e.drop,thr:e.thr}:null;
  if(e){disp++;if(e.adverse){adv++;R.motivos.push(MOTIVO[key])}}});
 /* TSB: fila del día anterior (o la última anterior a hoy, de ≤ 3 días). Sin fila reciente: no cuenta (no es «normal», es «sin dato») */
 try{
  const f=filaTsb(td);
  if(f){R.tsb=+f.ctl-+f.atl;R.datos.tsb={fila:f.d,valor:R.tsb};
   R.senales.push({key:'tsb',disponible:true,adversa:R.tsb<PP.TSB});if(R.tsb<PP.TSB){adv++;R.motivos.push(MOTIVO.tsb)}}
  else R.senales.push({key:'tsb',disponible:false,adversa:false})}catch(er){}
 /* sensación: solo corrobora (cuenta si ya hay otra señal) */
 try{
  const U=UPo();
  if(adv>=1&&window.AFFP&&typeof AFFP.feelSignal==='function'&&U&&U.cal&&Array.isArray(U.cal.act)){
   const fe=AFFP.feelSignal(U.cal.act,plus(td,-(PP.VENTANA-1)),td,plus(td,-(PP.VENTANA-1)-PP.BASE),plus(td,-PP.VENTANA),PP.FEEL_REC,PP.FEEL_REF);
   R.senales.push({key:'feel',disponible:!!(fe&&fe.available),adversa:!!(fe&&fe.available&&fe.adverse),corrobora:true});
   if(fe&&fe.available&&fe.adverse){adv++;R.motivos.push(MOTIVO.feel)}}}catch(er){}
 R.adversas=adv;
 if(disp===0){R.estado='sin_datos';R.motivos=[];R.adversas=0;return R}
 R.estado=adv>=2?'comprometida':adv===1?'precaucion':'normal';
 return R}

/* ---------- tipo de la sesión ---------- */
const ZMID={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const pctMid=b=>(+b.p1+ +b.p2)/2;
const RE_CAL=/vo2|umbral|threshold|series|anaer|neuromus|arrancad|sprint|\btest\b|\bftp\b/i,RE_TEMPO=/sweet|\bss\b|tempo|\bpaso\b|sst/i;
/* s = entrada de AFFINI.sessions(): {kind, name, s (seg), blocks:[{s,p1,p2}]|null, p:{iff}...} */
function tipoSesion(s){
 if(!s)return null;
 if(s.kind==='fuerza')return'fuerza';
 const nm=String(s.name||''),mins=(+s.s||0)/60,B=Array.isArray(s.blocks)&&s.blocks.length?s.blocks:null;
 if(B){
  let hi=0,mid=0;B.forEach(b=>{const z=zOf(pctMid(b));if(z>=5)hi+=b.s;else if(z>=3)mid+=b.s});
  const tot=B.reduce((a,b)=>a+b.s,0)/60;
  if(hi/60>=PP.CALIDAD_MIN||/\btest\b|\bftp\b/i.test(nm))return'calidad';
  if(Math.max(mins,tot)>=PP.FONDO_MIN)return'fondo';
  if(mid/60>=PP.TEMPO_MIN)return'tempo';
  return'z2'}
 /* sin pasos: nombre → duración → IF */
 if(RE_CAL.test(nm))return'calidad';
 if(mins>=PP.FONDO_MIN)return'fondo';
 if(RE_TEMPO.test(nm))return'tempo';
 const iff=+((s.p&&s.p.iff)!=null?s.p.iff:(s.a&&s.a.iff)!=null?s.a.iff:NaN);
 if(isFinite(iff)){if(iff>=PP.IF_CALIDAD)return'calidad';if(iff>=PP.IF_TEMPO)return'tempo'}
 return'z2'}

/* ---------- encaje con la sesión y texto de la línea ---------- */
function encaje(s,estado){
 const st=typeof estado==='string'?estado:estado&&estado.estado,tipo=tipoSesion(s);
 if(!ENCAJE[st]||!tipo)return{estado:st||null,tipo:tipo,accion:null};
 return{estado:st,tipo,accion:ENCAJE[st][tipo]}}
const unir=a=>a.length<=1?(a[0]||''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
const ETQ={normal:'estado normal',precaucion:'precaución',comprometida:'recuperación comprometida'};
/* devuelve {nivel:'ok'|'av'|'al'|'nd', texto} */
function linea(estado,s){
 const R=typeof estado==='string'?{estado,motivos:[]}:estado||{estado:'sin_datos',motivos:[]},m=unir(R.motivos||[]);
 if(R.estado==='sin_dato_hoy')return{nivel:'nd',texto:'Sin dato de hoy'};
 if(R.estado==='sin_datos'||!ETQ[R.estado])return{nivel:'nd',texto:'Sin datos suficientes'};
 if(!s){ /* sin sesión prevista */
  return{nivel:R.estado==='normal'?'ok':R.estado==='precaucion'?'av':'al',texto:'Sin sesión prevista · '+ETQ[R.estado]+(R.estado!=='normal'&&m?': '+m:'')}}
 const e=encaje(s,R),a=e.accion,k=e.tipo;
 if(!a)return{nivel:'nd',texto:'Sin datos suficientes'};
 const mm=m?': '+m:'';
 switch(a){
  case'ok':return{nivel:'ok',texto:'Compatible con tu estado'};
  case'vigilar':return{nivel:'av',texto:'Compatible, vigila las sensaciones'+mm};
  case'reducir':return{nivel:'av',texto:'Reducir'+mm};
  case'recortar':return{nivel:'av',texto:'Valorar recortar'+mm};
  case'suave':return{nivel:'al',texto:'Suave o descanso'+mm};
  case'sustituir':return{nivel:'al',texto:(k==='fondo'?'Sustituir por Z1–Z2 o acortar':'Sustituir por Z1–Z2')+mm}}
 return{nivel:'nd',texto:'Sin datos suficientes'}}

/* ---------- pintado en Inicio ---------- */
const CHEV='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function html(L){
 return'<button type="button" class="pp-line pp-'+L.nivel+'" data-pp="go" aria-label="'+esc(L.texto)+'. Abrir el Planificador"><i class="pp-d" aria-hidden="true"></i><span class="pp-t">'+esc(L.texto)+'</span>'+CHEV+'</button>'}
function poner(card,L){
 const h=card.querySelector('header.ni-sh');
 if(h)h.insertAdjacentHTML('afterend',html(L));else card.insertAdjacentHTML('afterbegin',html(L))}
function inject(){
 try{
  host.querySelectorAll('.pp-line').forEach(x=>x.remove());
  const cards=Array.prototype.slice.call(host.querySelectorAll('.ni-grid > .ni-col:first-child > article.ni-ses'));
  if(!cards.length||!window.AFFINI||typeof AFFINI.sessions!=='function')return;
  const td=isoToday(),S=AFFINI.sessions(td),R=readiness(td);
  if(!Array.isArray(S))return;
  if(!S.length){if(cards.length===1)poner(cards[0],linea(R,null));return}
  if(cards.length!==S.length)return; /* sin correspondencia segura entre tarjetas y sesiones: no se pinta nada */
  S.forEach((s,i)=>{if(s&&!s.done)poner(cards[i],linea(R,s))})
 }catch(er){console.error('Preparación (aff-preparacion.js)',er)}}

host.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-pp="go"]');if(!b)return;
 if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(13); /* como el resto de la web: cierra la campana y sincroniza pestañas */
 else if(typeof window.tab==='function')window.tab(13)});

/* Inicio se redibuja entero (innerHTML) en cada ini(): tras cada redibujado se vuelve a poner la línea */
let pend=false;
try{
 new MutationObserver(()=>{if(pend)return;pend=true;Promise.resolve().then(()=>{pend=false;inject()})}).observe(host,{childList:true})
}catch(er){console.error('Preparación: sin MutationObserver',er)}

window.AFFPREP={version:'v205',cfg:PP,encajeTabla:ENCAJE,readiness,tsb,tipoSesion,encaje,linea,inject};
inject();
}catch(e){console.error('Preparación (aff-preparacion.js)',e)}})();
