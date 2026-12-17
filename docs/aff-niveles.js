/* AFF · aff-niveles.js (v136, mejora 1.8; v135 = primera entrega) — Temporada › Niveles: escalera de progresión 1–10 por zona (Z3 Paso, Z4 Sweet Spot, Z5 Threshold, Z6 VO2)
   Qué hace: lee los intervalos de cada salida en bici (datos/calendario.json, sync v134), mide la dosis de trabajo en cada zona y decide si la sesión «cuenta» para subir de nivel.
   HEURÍSTICA PROPIA, NO VALIDADA: los umbrales (caída de potencia, desacople, deriva de FC, RPE, escalones) son hipótesis de partida y se pueden cambiar en «Ajustes».
   Cómo se integra (no toca aff-core.js ni aff-nav.js ni aff-datos.js):
   - Pestaña nueva «Niveles» dentro de Temporada, en la página #p6 (la de Rendimiento): este módulo cambia en tiempo de ejecución AFFNAV.groups (Rendimiento pasa a vista «rend»,
     Niveles es la vista «niveles»), ajusta los botones ya pintados de #nvTabs y alterna #rend / #niveles al recibir el evento «aff-view».
   - Datos: envuelve loadFile() para el hueco «cal» (carga manual y automática) y consulta él mismo datos/calendario.json (solo si la web va por http/https).
     Guarda una copia compacta en localStorage «aff-niveles-act» (solo salidas en bici desde el inicio de temporada) y los ajustes en «aff-niveles-par».
   Reglas (todas editables):
   - Zona de cada intervalo = % FTP del intervalo (campo «if», FTP del momento) con los límites de Intervals.icu: Z3 75–88, Z4 88–95, Z5 95–106, Z6 106–121.
   - Dosis de la sesión en una zona = minutos de bloques de esa zona (cada bloque ≥ mínimo de la zona). Nivel de la sesión = el mayor escalón que alcanza la dosis (con tolerancia).
   - Criterios de la sesión (los que no se pueden medir quedan «–» y no cuentan): cumplimiento TSS/TSS plan, caída de potencia entre primer y último bloque, deriva potencia:FC entre bloques,
     desacople medio de los bloques de ≥ 10 min (Z3 y Z4), RPE de la salida. Sesión válida = ningún criterio fallado y al menos 2 medidos; si no, «no evaluable».
   - Nivel de la zona (en orden cronológico): válida y mayor que el actual → sube un escalón (la primera vez toma el nivel de la sesión); igual → consolida; menor → sin efecto.
     No válida en el nivel actual: dos seguidas bajan un escalón; en un nivel superior o sin nivel previo, solo mantiene.
   Temporadas (v136): el inicio de temporada se lee de SEASON0 (el mismo de toda la web; aff-core.js lo toma de config.json / aff-season-v1). Los datos guardados llevan el inicio de la temporada a la que
   pertenecen. Cuando el inicio cambia (cierre de temporada o config.json nuevo), los niveles finales de la temporada que acaba pasan a UP.niv.hist (dentro de «upl»: van en la copia, en el archivo de cierre y
   en la sincronización; copia de seguridad también en localStorage «aff-niveles-hist») y la temporada nueva EMPIEZA DE CERO. Los ajustes (escaleras y umbrales) no se reinician.
   aff-cierre.js (v136) pide a este módulo, si existe, los textos y datos para el archivo y el resumen de cierre: AFFNIV.cierre() / md() / html().
   API: AFFNIV {analizar(), params(), reset(), estado(), refrescar(), cierre(), md(), html(), historial(), version}.  Si algo falla, no hace nada. */
(function(){try{
if(window.AFFNIV)return;
var ISO=/^\d{4}-\d{2}-\d{2}$/;
var LS_PAR='aff-niveles-par',LS_ACT='aff-niveles-act';
var LEGACY0='2026-11-09';                 /* inicio de la temporada de los datos guardados por la v135 (sin marca de temporada) */
var LS_HIST='aff-niveles-hist';
var ZN=[3,4,5,6];
var ZNAME={3:'Paso',4:'Sweet Spot',5:'Threshold',6:'VO2'};
var MAXB={3:40,4:30,5:20,6:5};
var PREF={3:15,4:15,5:8,6:4};            /* longitud de bloque preferida para el ejemplo */          /* bloque más largo que se propone en el ejemplo de la dosis siguiente */
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var DEF={
 lim:{3:[75,88],4:[88,95],5:[95,106],6:[106,121]},
 minb:{3:4,4:8,5:5,6:2},
 esc:{3:[16,24,30,40,50,60,75,90,120,150],4:[20,24,30,36,45,54,60,72,84,96],5:[10,15,20,25,30,36,40,45,52,60],6:[6,8,10,12,15,18,20,24,28,32]},
 tol:5,
 caida:{3:3,4:3,5:3,6:5},
 deriva:5,
 dec:5,
 rpe:{3:5,4:6,5:7,6:9},
 cumMin:90,
 cumMax:0
};
var P=null;
var ACTS={},ASEASON=null;
var ST={http:null,err:null,n:0,at:0,pidiendo:false,vista:null};

/* ---------- utilidades ---------- */
function $(id){return document.getElementById(id)}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nn(v){return v!=null&&v!==''&&isFinite(Number(v))?Number(v):null}
function clone(o){return JSON.parse(JSON.stringify(o))}
function f1(x){return (Math.round(x*10)/10).toFixed(1).replace('.',',')}
function f0(x){return String(Math.round(x))}
function sgn(x,d){var s=d?f1(x):f0(x);return (x>0?'+':'')+s}
function fdate(iso){var p=String(iso).split('-');return (+p[2])+' '+MES[(+p[1])-1]}

/* ---------- ajustes ---------- */
function mergeP(base,src){
 var o=clone(base);if(!src||typeof src!=='object')return o;
 ['tol','deriva','dec','cumMin','cumMax'].forEach(function(k){var v=nn(src[k]);if(v!=null&&v>=0)o[k]=v});
 ['minb','caida','rpe'].forEach(function(k){ZN.forEach(function(z){var v=src[k]&&nn(src[k][z]);if(v!=null&&v>=0)o[k][z]=v})});
 ZN.forEach(function(z){var e=src.esc&&src.esc[z];
  if(Array.isArray(e)&&e.length===10&&e.every(function(v,i){v=nn(v);return v!=null&&v>0&&(i===0||v>nn(e[i-1]))}))o.esc[z]=e.map(Number)});
 return o}
function loadP(){var q=null;try{q=JSON.parse(localStorage.getItem(LS_PAR)||'null')}catch(e){}P=mergeP(DEF,q)}
function saveP(){try{localStorage.setItem(LS_PAR,JSON.stringify(P))}catch(e){}}

/* ---------- datos ---------- */
function season(){
 var c=null;try{if(typeof SEASON0==='string'&&ISO.test(SEASON0))c=SEASON0}catch(e){}
 if(!c&&window.AFFSEASON&&ISO.test(String(window.AFFSEASON.start||'')))c=window.AFFSEASON.start;
 return c||LEGACY0}
function today(){return new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function loadA(){
 var q=null;try{q=JSON.parse(localStorage.getItem(LS_ACT)||'null')}catch(e){}
 ACTS={};ASEASON=null;
 if(q&&typeof q==='object'&&!Array.isArray(q)){
  if(q.a&&typeof q.a==='object'&&typeof q.s==='string'){ACTS=q.a;ASEASON=q.s}
  else{Object.keys(q).forEach(function(k){if(q[k]&&q[k].i&&q[k].d)ACTS[k]=q[k]});if(Object.keys(ACTS).length)ASEASON=LEGACY0}}}
function saveA(){try{localStorage.setItem(LS_ACT,JSON.stringify({s:ASEASON,a:ACTS}))}catch(e){}}
/* ---------- historial de temporadas cerradas (niveles finales) ---------- */
function histAll(){
 var out=[],seen={};
 function add(a){if(Array.isArray(a))a.forEach(function(x){if(x&&ISO.test(String(x.inicio||''))&&!seen[x.inicio]){seen[x.inicio]=1;out.push(x)}})}
 try{if(typeof UP!=='undefined'&&UP&&UP.niv)add(UP.niv.hist)}catch(e){}
 try{add(JSON.parse(localStorage.getItem(LS_HIST)||'[]'))}catch(e){}
 return out.sort(function(a,b){return a.inicio<b.inicio?-1:1})}
function saveHist(arr){
 try{localStorage.setItem(LS_HIST,JSON.stringify(arr))}catch(e){}
 try{if(typeof UP!=='undefined'&&UP&&typeof UP==='object'){UP.niv=Object.assign({},UP.niv,{hist:arr});if(typeof saveUP==='function')saveUP()}}catch(e){console.error('aff-niveles',e)}}
/* cierra la temporada que empezó en «inicio»: niveles finales al historial (si no estaban ya) */
function archivarTemporada(inicio){
 var h=histAll();if(h.some(function(x){return x.inicio===inicio}))return;
 var R=analizar(),niv={};ZN.forEach(function(z){niv[z]=R.zonas[z].L});
 var fin=null,cer=null;
 try{var cs=(UP.seasonConfig&&UP.seasonConfig.cerradas)||[];cs.forEach(function(c){if(c&&c.inicio===inicio){fin=c.fin||null;cer=c.cerrada||null}})}catch(e){}
 h.push({inicio:inicio,fin:fin,cerrada:cer||today(),hasta:R.hasta,salidas:R.conInt,ftp:R.ftp,niveles:niv});
 saveHist(h)}
/* si el inicio de temporada cambió desde la última vez: archiva los niveles finales y empieza de cero */
function transicion(){
 var cur=season();
 if(ASEASON==null){ASEASON=cur;return false}
 if(ASEASON===cur)return false;
 if(cur>ASEASON&&Object.keys(ACTS).length)archivarTemporada(ASEASON);
 ACTS={};ASEASON=cur;saveA();return true}
function compact(a){
 var iv=null;
 if(Array.isArray(a.intervalos))iv=a.intervalos.map(function(x){return[nn(x.ini),nn(x.s),nn(x.w),nn(x.np),nn(x.fc),nn(x['if']),nn(x.dec)]});
 return{i:String(a.id),d:a.fecha,n:String(a.nombre||''),s:nn(a.segundos),'if':nn(a['if']),tss:nn(a.tss),tp:nn(a.tss_plan),sp:nn(a.segundos_plan),
  pw:nn(a.pw_hr),rpe:nn(a.rpe),ftp:nn(a.ftp),iv:iv}}
/* j = calendario.json ya leído. Sustituye lo que trae el archivo, conserva lo anterior y quita lo que Intervals ya no tiene dentro del rango del archivo. */
function feed(j){
 if(!j||j.tipo!=='calendario'||!Array.isArray(j.actividades))return false;
 transicion();var S0=ASEASON||season();
 var bici=j.actividades.filter(function(a){return a&&a.id&&a.tipo==='bici'&&ISO.test(String(a.fecha||''))&&Object.prototype.hasOwnProperty.call(a,'intervalos')});
 if(!bici.length)return false;
 var before=JSON.stringify(ACTS),ids={},d0=ISO.test(String(j.desde||''))?j.desde:S0,d1=ISO.test(String(j.hasta||''))?j.hasta:'9999-12-31';
 bici.forEach(function(a){ids[String(a.id)]=1});
 Object.keys(ACTS).forEach(function(k){var x=ACTS[k];if(x.d>=d0&&x.d<=d1&&!ids[k])delete ACTS[k]});
 bici.forEach(function(a){if(a.fecha>=S0)ACTS[String(a.id)]=compact(a)});
 var ch=JSON.stringify(ACTS)!==before;if(ch)saveA();return ch}

/* ---------- motor ---------- */
function zoneOf(p){for(var i=0;i<ZN.length;i++){var l=P.lim[ZN[i]];if(p>l[0]&&p<=l[1])return ZN[i]}return 0}
function nivelDe(z,dose){var e=P.esc[z],n=0;for(var l=0;l<10;l++){if(dose>=e[l]*(1-P.tol/100))n=l+1}return n}
function crit(v,ok){return{v:v,ok:ok}}
/* sesión a en la zona z → null si no hay bloques de esa zona */
function sesZ(a,z){
 if(!Array.isArray(a.iv))return null;
 var bl=a.iv.filter(function(x){if(x[5]==null||x[1]==null||x[2]==null)return false;return zoneOf(Math.round(x[5]*100))===z&&x[1]>=P.minb[z]*60});
 if(!bl.length)return null;
 var sec=0,sa=0;bl.forEach(function(x){sec+=x[1];sa+=x[1]*x[5]*100});
 var o={dose:sec/60,avg:sa/sec,nb:bl.length,level:nivelDe(z,sec/60),c:{cum:null,fade:null,drift:null,dec:null,rpe:null},ok:null};
 if(!o.level)return o;
 var c=o.c,first=bl[0],last=bl[bl.length-1];
 if(a.tp&&a.tss!=null){var r=a.tss/a.tp*100;c.cum=crit(r,r>=P.cumMin&&(!P.cumMax||r<=P.cumMax))}
 if(bl.length>=2){var fv=(last[2]/first[2]-1)*100;c.fade=crit(fv,fv>=-P.caida[z])}
 if((z===3||z===4)&&bl.length>=2&&first[4]&&last[4]){var dv=((first[2]/first[4])/(last[2]/last[4])-1)*100;c.drift=crit(dv,dv<=P.deriva)}
 if(z===3||z===4){var ds=bl.filter(function(x){return x[1]>=600&&x[6]!=null}).map(function(x){return x[6]});
  if(ds.length){var m=ds.reduce(function(s,v){return s+v},0)/ds.length;c.dec=crit(m,m<P.dec)}}
 if(a.rpe!=null)c.rpe=crit(a.rpe,a.rpe<=P.rpe[z]);
 var ev=0,ko=0;['cum','fade','drift','dec','rpe'].forEach(function(k){if(c[k]){ev++;if(!c[k].ok)ko++}});
 o.ev=ev;o.ok=ko?false:(ev>=2?true:null);
 return o}
function analizar(){
 var list=Object.keys(ACTS).map(function(k){return ACTS[k]}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.i<b.i?-1:1)});
 var out={zonas:{},n:list.length,conInt:list.filter(function(a){return Array.isArray(a.iv)}).length,sinLeer:list.filter(function(a){return a.iv===null}).length,
  ftp:null,desde:list.length?list[0].d:null,hasta:list.length?list[list.length-1].d:null};
 list.forEach(function(a){if(a.ftp)out.ftp=a.ftp});
 ZN.forEach(function(z){
  var L=0,fl=0,hist=[],last=null;
  list.forEach(function(a){
   var s=sesZ(a,z);if(!s||!s.level)return;
   var L0=L,acc;
   if(s.ok===null)acc='noeval';
   else if(s.ok){
    if(L0===0||s.level>L0){L=L0===0?s.level:Math.min(s.level,L0+1);acc='sube';fl=0}
    else if(s.level===L0){acc='consolida';fl=0}
    else acc='inferior'}
   else{
    if(L0===0||s.level>L0)acc='mantiene';
    else if(s.level===L0){fl++;acc='falla';if(fl>=2){L=Math.max(1,L0-1);fl=0;acc='baja'}}
    else acc='inferior'}
   var h={d:a.d,i:a.i,n:a.n,s:s,acc:acc,L0:L0,L:L};hist.push(h);
   if(acc==='sube'||acc==='consolida')last=h});
  var nx=L<10?P.esc[z][L]:null;
  out.zonas[z]={L:L,fl:fl,hist:hist,last:last,next:nx}});
 return out}

/* ---------- vista ---------- */
var ACC={sube:['Sube al nivel ','ok'],consolida:['Consolida el nivel ','ok'],mantiene:['No cumple: mantiene','ko'],falla:['No cumple en su nivel (1.ª)','ko'],baja:['No cumple (2.ª seguida): baja al nivel ','ko'],
 inferior:['Nivel inferior al actual: sin efecto','na'],noeval:['No evaluable','na']};
var CL={cum:'Cumplimiento',fade:'Potencia 1.º→último',drift:'Deriva FC',dec:'Desacople',rpe:'RPE'};
function cVal(k,c){
 if(!c)return'–';
 if(k==='cum')return f0(c.v)+' %';
 if(k==='fade')return sgn(c.v,1)+' %';
 if(k==='drift')return sgn(c.v,1)+' %';
 if(k==='dec')return f1(c.v)+' %';
 return f0(c.v)}
function ejemplo(z,D){
 var best=null,bd=1e9;
 for(var k=1;k<=10;k++){var b=D/k;if(D%k!==0||b<P.minb[z]||b>MAXB[z])continue;var d=Math.abs(b-PREF[z]);if(d<bd){bd=d;best=k===1?b+'′':k+'×'+b+'′'}}
 return best}
function chips(z,s){
 return ['cum','fade','drift','dec','rpe'].filter(function(k){return!((k==='drift'||k==='dec')&&z>4)}).map(function(k){
  var c=s.c[k];return'<span class="nl-c '+(c?(c.ok?'ok':'ko'):'na')+'" title="'+esc(c?(c.ok?'cumple':'no cumple'):'no medido')+'"><i aria-hidden="true">'+(c?(c.ok?'✓':'✗'):'–')+'</i>'+CL[k]+' <b>'+cVal(k,c)+'</b></span>'}).join('')}
function rowH(z,h){
 var a=ACC[h.acc],t=a[0]+((h.acc==='sube'||h.acc==='consolida'||h.acc==='baja')?h.L:'');
 return'<li class="nl-row"><div class="nl-rh"><b>'+esc(fdate(h.d))+'</b> · '+esc(h.n||'Salida')+'</div>'
  +'<div class="nl-rs">'+f0(h.s.dose)+' min a '+f0(h.s.avg)+' % FTP · '+h.s.nb+(h.s.nb===1?' bloque':' bloques')+' · nivel de la sesión '+h.s.level+'</div>'
  +'<div class="nl-ch">'+chips(z,h.s)+'</div><div class="nl-ac '+a[1]+'">'+esc(t)+'</div></li>'}
function cardZ(z,r){
 var l=P.lim[z],bar='';for(var i=1;i<=10;i++)bar+='<i'+(i<=r.L?' class="on"':'')+'></i>';
 var nx=r.next,ex=nx!=null?ejemplo(z,nx):null;
 var h='<section class="card pn-card nl-z" data-z="'+z+'"><div class="nl-top"><span class="nl-dot" style="background:var(--z'+z+')"></span>'
  +'<h3>Z'+z+' · '+esc(ZNAME[z])+'<small>'+l[0]+'–'+l[1]+' % FTP</small></h3>'
  +'<div class="nl-lv"><b>'+(r.L||'–')+'</b><span>de 10</span></div></div>'
  +'<div class="nl-bar" role="img" aria-label="Nivel '+r.L+' de 10">'+bar+'</div>';
 if(r.L===0)h+='<p class="nl-nx">Sin sesiones válidas todavía en esta zona. Nivel 1: <b>'+P.esc[z][0]+' min</b>'+(ex?' (p. ej. '+ex+')':'')+' entre '+l[0]+' y '+l[1]+' % FTP.</p>';
 else if(nx!=null)h+='<p class="nl-nx">Siguiente: <b>nivel '+(r.L+1)+' · '+nx+' min</b> en Z'+z+(ex?' (p. ej. '+ex+')':'')+'.</p>';
 else h+='<p class="nl-nx">Nivel máximo alcanzado.</p>';
 if(r.last)h+='<p class="nl-ls">Última que cuenta: '+esc(fdate(r.last.d))+' · '+esc(r.last.n||'Salida')+' · '+f0(r.last.s.dose)+' min a '+f0(r.last.s.avg)+' % FTP.</p>';
 if(r.fl)h+='<p class="nl-wr">Una sesión seguida sin cumplir en este nivel; otra más y baja un escalón.</p>';
 h+='<details class="nl-hist"><summary>Historial de sesiones ('+r.hist.length+')</summary>'
  +(r.hist.length?'<ul class="nl-list">'+r.hist.slice().reverse().map(function(x){return rowH(z,x)}).join('')+'</ul>':'<p class="pn-note">Ninguna salida de la temporada tiene bloques de esta zona que lleguen al nivel 1.</p>')+'</details></section>';
 return h}
function fld(id,lab,val,hint){return'<label class="nl-f"><span>'+lab+(hint?' <small>'+hint+'</small>':'')+'</span><input type="text" inputmode="decimal" id="'+id+'" value="'+esc(val)+'"></label>'}
function ajustes(){
 var h='<details class="card pn-card nl-set"><summary>Ajustes de los niveles</summary><div class="nl-sb"><p class="pn-note">Valores de partida: hipótesis de trabajo, no umbrales validados. Los cambios se guardan en este dispositivo y recalculan todo el historial.</p>';
 ZN.forEach(function(z){
  h+='<fieldset class="nl-fs"><legend>Z'+z+' · '+esc(ZNAME[z])+'</legend>'
   +fld('nlE'+z,'Escalera (minutos totales, 10 niveles)',P.esc[z].join(', '))
   +'<div class="nl-g">'+fld('nlM'+z,'Bloque mínimo',P.minb[z],'min')+fld('nlC'+z,'Caída máx. de potencia',P.caida[z],'%')+fld('nlR'+z,'RPE máx.',P.rpe[z])+'</div></fieldset>'});
 h+='<fieldset class="nl-fs"><legend>Generales</legend><div class="nl-g">'+fld('nlT','Tolerancia de dosis',P.tol,'%')+fld('nlD','Desacople medio máx. (Z3 y Z4)',P.dec,'%')+fld('nlV','Deriva Pw:FC máx. (Z3 y Z4)',P.deriva,'%')
  +fld('nlK','Cumplimiento mín.',P.cumMin,'%')+fld('nlX','Cumplimiento máx.',P.cumMax,'% (0 = sin límite)')+'</div></fieldset>'
  +'<p class="nl-err" id="nlErr" hidden></p><div class="nl-bt"><button type="button" class="tp-btn" id="nlOk">Aplicar</button><button type="button" class="nl-b2" id="nlRs">Restablecer valores de partida</button></div></div></details>';
 return h}
function prevCard(){
 var h=histAll();if(!h.length)return'';
 return'<details class="card pn-card nl-prev"><summary>Temporadas anteriores ('+h.length+')</summary><div class="nl-sb">'
  +h.slice().reverse().map(function(x){
   return'<div class="nl-pv"><div class="nl-rh"><b>Desde el '+esc(fdate(x.inicio))+' de '+esc(x.inicio.slice(0,4))+'</b>'+(x.hasta?' · datos hasta '+esc(fdate(x.hasta)):'')+'</div>'
    +'<div class="nl-ch">'+ZN.map(function(z){var v=x.niveles&&x.niveles[z];return'<span class="nl-c '+(v?'ok':'na')+'">Z'+z+' <b>'+(v||'–')+'</b></span>'}).join('')+'</div>'
    +'<div class="nl-rs">Niveles finales (nivel 1–10) de '+(x.salidas||0)+' salidas con intervalos'+(x.ftp?' · FTP '+x.ftp+' W':'')+'. Referencia: la temporada siguiente empieza de cero.</div></div>'}).join('')
  +'</div></details>'}
function render(){
 var el=$('niveles');if(!el)return;
 var open=el.querySelector('.nl-set[open]')!=null,openP=el.querySelector('.nl-prev[open]')!=null;
 var R=analizar(),hasH=histAll().length>0,S=ASEASON||season();
 var h='<section class="card pn-card nl-head"><div class="pn-h"><h2>Niveles de progresión</h2></div>'
  +'<p class="pn-note">Escalera de 1 a 10 por zona según los minutos de trabajo que completas con calidad. Heurística propia sin validar: los criterios y escalones son hipótesis que puedes cambiar en Ajustes.</p>'
  +'<p class="nl-meta">Temporada desde el '+esc(fdate(S))+' de '+esc(S.slice(0,4))+' · '+(R.conInt?R.conInt+' salidas con intervalos · '+esc(fdate(R.desde))+' – '+esc(fdate(R.hasta))+(R.ftp?' · FTP '+R.ftp+' W':'')+' · zonas de Intervals.icu':'sin salidas con intervalos todavía')+'</p>'
  +(hasH&&!R.conInt?'<p class="pn-note">Temporada nueva: los niveles empiezan de cero y aparecerán con las primeras salidas con trabajo en zona.</p>':'')
  +(R.sinLeer?'<p class="nl-wr">'+R.sinLeer+(R.sinLeer===1?' salida no tiene':' salidas no tienen')+' los intervalos leídos (error de lectura en el sync) y no cuentan.</p>':'')+'</section>';
 if(!R.conInt&&!hasH)h+='<section class="card pn-card"><p class="pn-note">Todavía no hay intervalos guardados. Necesitas el sync v134 (sync_intervals.py) y cargar o actualizar datos/calendario.json desde Settings › Datos.</p></section>';
 else ZN.forEach(function(z){h+=cardZ(z,R.zonas[z])});
 h+=prevCard()+ajustes();
 el.innerHTML=h;
 if(open){var d=el.querySelector('.nl-set');if(d)d.open=true}
 if(openP){var d2=el.querySelector('.nl-prev');if(d2)d2.open=true}}

/* ---------- datos y textos para el archivo y el resumen del cierre de temporada (los pide aff-cierre.js) ---------- */
var RES={sube:'sube',consolida:'consolida',mantiene:'no cumple, mantiene',falla:'no cumple (1.ª)',baja:'no cumple, baja',inferior:'nivel inferior, sin efecto',noeval:'no evaluable'};
function r1(x){return x==null?null:Math.round(x*10)/10}
function cierre(){
 var R=analizar(),zs={};
 ZN.forEach(function(z){var r=R.zonas[z];
  zs['Z'+z]={nombre:ZNAME[z],limites_pct_ftp:P.lim[z].slice(),nivel:r.L,siguiente_dosis_min:r.next,
   sesiones_analizadas:r.hist.length,sesiones_que_cuentan:r.hist.filter(function(h){return h.acc==='sube'||h.acc==='consolida'}).length,
   ultima_que_cuenta:r.last?{fecha:r.last.d,nombre:r.last.n,min:Math.round(r.last.s.dose),pct_ftp:Math.round(r.last.s.avg)}:null,
   historial:r.hist.map(function(h){var c={};['cum','fade','drift','dec','rpe'].forEach(function(k){var x=h.s.c[k];c[{cum:'cumplimiento_pct',fade:'caida_potencia_pct',drift:'deriva_fc_pct',dec:'desacople_pct',rpe:'rpe'}[k]]=x?{valor:r1(x.v),cumple:!!x.ok}:null});
    return{fecha:h.d,nombre:h.n,min:Math.round(h.s.dose),pct_ftp:Math.round(h.s.avg),bloques:h.s.nb,nivel_sesion:h.s.level,resultado:h.acc,nivel_tras:h.L,criterios:c}})}});
 return{version:1,nota:'Heurística propia, no validada. Dosis = minutos en la zona; zonas de Intervals.icu (% FTP del intervalo). Criterios y escalones editables; los usados van en «parametros».',
  temporada_inicio:ASEASON||season(),datos_hasta:R.hasta,salidas_con_intervalos:R.conInt,salidas_sin_leer:R.sinLeer,ftp_w:R.ftp,zonas:zs,parametros:clone(P),temporadas_anteriores:histAll()}}
function md(){
 var C=cierre(),m='\n## Niveles de progresión por zona (heurística propia, sin validar)\n';
 m+='Temporada desde '+C.temporada_inicio+'. '+C.salidas_con_intervalos+' salidas con intervalos'+(C.datos_hasta?' hasta '+C.datos_hasta:'')+(C.ftp_w?' · FTP '+C.ftp_w+' W':'')+'. Dosis = minutos en la zona (zonas de Intervals.icu, % FTP del intervalo). Al abrir la temporada siguiente los niveles empiezan de cero.\n\n';
 m+='| Zona | Nivel (1–10) | Siguiente (min) | Sesiones que cuentan | Última que cuenta |\n|---|---|---|---|---|\n';
 ZN.forEach(function(z){var o=C.zonas['Z'+z],u=o.ultima_que_cuenta;m+='| Z'+z+' · '+o.nombre+' ('+o.limites_pct_ftp[0]+'–'+o.limites_pct_ftp[1]+' % FTP) | '+(o.nivel||'—')+' | '+(o.siguiente_dosis_min==null?'—':o.siguiente_dosis_min)+' | '+o.sesiones_que_cuentan+' de '+o.sesiones_analizadas+' | '+(u?u.fecha+' · '+u.nombre+' · '+u.min+' min a '+u.pct_ftp+' %':'—')+' |\n'});
 ZN.forEach(function(z){var o=C.zonas['Z'+z];if(!o.historial.length)return;
  m+='\n### Z'+z+' · '+o.nombre+'\n| Fecha | Sesión | Min | % FTP | Nivel sesión | Resultado | Nivel tras |\n|---|---|---|---|---|---|---|\n';
  o.historial.forEach(function(h){m+='| '+h.fecha+' | '+h.nombre+' | '+h.min+' | '+h.pct_ftp+' | '+h.nivel_sesion+' | '+RES[h.resultado]+' | '+h.nivel_tras+' |\n'})});
 var p=C.parametros;
 m+='\nParámetros usados: tolerancia de dosis '+p.tol+' %; cumplimiento ≥ '+p.cumMin+' %'+(p.cumMax?' y ≤ '+p.cumMax+' %':' (sin máximo)')+'; desacople medio < '+p.dec+' % y deriva Pw:FC ≤ '+p.deriva+' % (Z3 y Z4); caída de potencia máx. '+ZN.map(function(z){return'Z'+z+' '+p.caida[z]+' %'}).join(', ')+'; RPE máx. '+ZN.map(function(z){return'Z'+z+' '+p.rpe[z]}).join(', ')+'; bloque mínimo (min) '+ZN.map(function(z){return'Z'+z+' '+p.minb[z]}).join(', ')+'. Escaleras (min): '+ZN.map(function(z){return'Z'+z+' '+p.esc[z].join('/')}).join(' · ')+'.\n';
 if(C.temporadas_anteriores.length)m+='\nNiveles finales de temporadas anteriores: '+C.temporadas_anteriores.map(function(x){return'desde '+x.inicio+' → '+ZN.map(function(z){return'Z'+z+' '+((x.niveles&&x.niveles[z])||'—')}).join(', ')}).join('; ')+'.\n';
 return m}
function html(){
 var C=cierre(),tb=function(hd,rows){return'<table><thead><tr>'+hd.map(function(x){return'<th>'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return'<tr>'+r.map(function(x){return'<td>'+esc(x==null||x===''?'—':x)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>'};
 var h='<h2>Niveles de progresión por zona</h2><p class="nota">Heurística propia, no validada. Dosis = minutos en la zona (zonas de Intervals.icu, % FTP del intervalo). '+C.salidas_con_intervalos+' salidas con intervalos'+(C.datos_hasta?' hasta '+esc(fdate(C.datos_hasta)):'')+(C.ftp_w?' · FTP '+C.ftp_w+' W':'')+'. La temporada siguiente empieza de cero.</p>';
 h+=tb(['Zona','Nivel (1–10)','Siguiente (min)','Sesiones que cuentan','Última que cuenta'],ZN.map(function(z){var o=C.zonas['Z'+z],u=o.ultima_que_cuenta;return['Z'+z+' · '+o.nombre+' ('+o.limites_pct_ftp[0]+'–'+o.limites_pct_ftp[1]+' % FTP)',o.nivel||'—',o.siguiente_dosis_min,o.sesiones_que_cuentan+' de '+o.sesiones_analizadas,u?fdate(u.fecha)+' · '+u.nombre+' · '+u.min+' min a '+u.pct_ftp+' %':'—']}));
 if(C.temporadas_anteriores.length)h+='<p class="nota">Niveles finales de temporadas anteriores: '+C.temporadas_anteriores.map(function(x){return esc('desde '+x.inicio+' → '+ZN.map(function(z){return'Z'+z+' '+((x.niveles&&x.niveles[z])||'—')}).join(', '))}).join('; ')+'.</p>';
 return h}

/* ---------- ajustes: leer y aplicar ---------- */
function num(id){var e=$(id);if(!e)return NaN;var s=String(e.value).trim().replace(',','.');return s===''?NaN:Number(s)}
function aplicar(){
 var q=clone(P),err=null;
 ZN.forEach(function(z){
  var t=($('nlE'+z)||{value:''}).value.split(/[,;\s]+/).filter(Boolean).map(function(s){return Number(s.replace(',','.'))});
  if(t.length!==10||t.some(function(v){return!isFinite(v)||v<=0})||t.some(function(v,i){return i&&v<=t[i-1]}))err=err||'La escalera de Z'+z+' necesita 10 valores positivos y crecientes.';
  else q.esc[z]=t;
  var m=num('nlM'+z),c=num('nlC'+z),r=num('nlR'+z);
  if(!(m>=1&&m<=60))err=err||'El bloque mínimo de Z'+z+' debe estar entre 1 y 60 min.';else q.minb[z]=m;
  if(!(c>=0&&c<=30))err=err||'La caída máxima de Z'+z+' debe estar entre 0 y 30 %.';else q.caida[z]=c;
  if(!(r>=1&&r<=10))err=err||'El RPE máximo de Z'+z+' debe estar entre 1 y 10.';else q.rpe[z]=r});
 var T=num('nlT'),D=num('nlD'),V=num('nlV'),K=num('nlK'),X=num('nlX');
 if(!(T>=0&&T<=30))err=err||'La tolerancia debe estar entre 0 y 30 %.';else q.tol=T;
 if(!(D>=0&&D<=30))err=err||'El desacople máximo debe estar entre 0 y 30 %.';else q.dec=D;
 if(!(V>=0&&V<=30))err=err||'La deriva máxima debe estar entre 0 y 30 %.';else q.deriva=V;
 if(!(K>=0&&K<=200))err=err||'El cumplimiento mínimo debe estar entre 0 y 200 %.';else q.cumMin=K;
 if(!(X>=0&&X<=300&&(X===0||X>=K)))err=err||'El cumplimiento máximo debe ser 0 (sin límite) o no menor que el mínimo.';else q.cumMax=X;
 var e=$('nlErr');
 if(err){if(e){e.textContent=err;e.hidden=false}return false}
 P=q;saveP();render();return true}
function reset(){P=clone(DEF);try{localStorage.removeItem(LS_PAR)}catch(e){}render()}

/* ---------- pestaña, vistas y navegación ---------- */
function ensureBox(){
 var n=$('niveles');if(n)return n;
 var p=$('p6');if(!p)return null;
 n=document.createElement('div');n.id='niveles';n.className='nl-off';p.appendChild(n);return n}
function show(on){
 var rend=$('rend'),niv=ensureBox();if(!niv)return;
 if(rend)rend.classList.toggle('nl-off',!!on);
 niv.classList.toggle('nl-off',!on);
 if(on)render()}
function navPatch(){
 var N=window.AFFNAV;if(!N||!Array.isArray(N.groups))return false;
 var g=null;N.groups.forEach(function(x){if(x.id==='temporada')g=x});if(!g)return false;
 var i=-1;g.tabs.forEach(function(t,k){if(t.n===6&&i<0)i=k});if(i<0)return false;
 if(!g.tabs.some(function(t){return t.n===6&&t.v==='niveles'})){g.tabs[i].v='rend';g.tabs.splice(i+1,0,{n:6,v:'niveles',l:'Niveles'})}
 var el=$('nvTabs');
 if(el){var b=el.querySelector('.nv-tab[data-n="6"]');
  if(b&&!el.querySelector('.nv-tab[data-v="niveles"]')){
   if(!b.dataset.v)b.dataset.v='rend';
   var c=b.cloneNode(false);c.dataset.v='niveles';c.id='nvt6niveles';c.textContent='Niveles';c.setAttribute('aria-selected','false');c.tabIndex=-1;
   if(b.nextSibling)b.parentNode.insertBefore(c,b.nextSibling);else b.parentNode.appendChild(c)}}
 try{N.sync()}catch(e){console.error('aff-niveles',e)}
 return true}
document.addEventListener('aff-view',function(e){
 try{var d=e.detail||{};if(d.n===6){ST.vista=d.v;show(d.v==='niveles')}}catch(x){console.error('aff-niveles',x)}});
document.addEventListener('click',function(e){
 try{var t=e.target;
  if(t.id==='nlOk'){aplicar();return}
  if(t.id==='nlRs'){reset();return}}catch(x){console.error('aff-niveles',x)}});

/* ---------- carga de datos ---------- */
function tell(){try{document.dispatchEvent(new CustomEvent('aff-niveles',{detail:{n:Object.keys(ACTS).length}}))}catch(e){}}
function refrescar(){
 if(!/^https?:$/.test(location.protocol)||ST.pidiendo)return Promise.resolve();
 ST.pidiendo=true;
 return fetch('datos/calendario.json',{cache:'no-store'}).then(function(x){ST.http=x.status;return x.ok?x.text():null}).then(function(t){
  ST.at=Date.now();
  if(!t){ST.err='no se pudo leer el archivo';return}
  var j=null;try{j=JSON.parse(t)}catch(e){}
  if(!j||j.tipo!=='calendario'){ST.err='el archivo no es de calendario';return}
  ST.err=null;
  if(feed(j)&&ST.vista==='niveles')render();
  tell()}).catch(function(e){ST.err=String((e&&e.message)||e||'error')}).then(function(){ST.pidiendo=false})}
if(typeof loadFile==='function'){
 var lf0=loadFile;
 window.loadFile=loadFile=function(slot,txt){
  var r=lf0.apply(this,arguments);
  try{if(slot==='cal'){var j=null;try{j=JSON.parse(txt)}catch(e){}if(feed(j)){if(ST.vista==='niveles')render();tell()}}}catch(e){console.error('aff-niveles',e)}
  return r}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-ST.at>12e4)refrescar()});

window.AFFNIV={analizar:analizar,params:function(){return clone(P)},reset:reset,refrescar:refrescar,cierre:cierre,md:md,html:html,historial:histAll,
 estado:function(){return{http:ST.http,error:ST.err,salidas:Object.keys(ACTS).length,vista:ST.vista,temporada:ASEASON||season()}},version:'v136'};

/* arranque */
loadP();loadA();try{transicion()}catch(e){console.error('aff-niveles',e)}ensureBox();
if(!navPatch()){window.addEventListener('load',function(){try{navPatch()}catch(e){console.error('aff-niveles',e)}})}
refrescar();
}catch(e){try{console.error('aff-niveles',e)}catch(x){}}})();
