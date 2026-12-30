/* AFF · aff-salud.js (v261) · N2 · Panel de salud de los datos (Settings › Datos) + avisos en la campana
   La Action de GitHub escribe datos/estado.json en cada ejecución (hora, modo, motivo, avisos y cuántos datos ha recogido). La web no lo leía: solo usaba AFFLOAD.fail y STALE = 3 días.
   Este módulo lo consulta y lo muestra en una tarjeta nueva «Salud de los datos» (bajo «Estado de los archivos»):
   · Última ejecución de la descarga (hace cuánto) y si va retrasada: ≥ 26 h = retrasada, ≥ 48 h = parada (v261: la Action corre una vez al día, a las 00:00; lo de hoy se pide desde Inicio).
   · Modo (completo / incremental / en espera), motivo, ventana y rango.
   · Avisos de la descarga (los de sync_intervals.py: curvas vacías, intervalos sin leer, pasos…).
   · Cobertura (actividades, días de CTL/ATL y bienestar, pasos, eventos, intervalos…).
   · Fuentes: solo se listan las que están desactualizadas, con el motivo probable: la descarga está parada, Intervals no tiene datos nuevos, o este dispositivo tiene una copia antigua.
   · Esta sesión: si algún archivo de datos no se pudo cargar (AFFLOAD.fail).
   Campana (usa la existente; no duplica alerts()): se envuelve window.alerts como hacen aff-planificador.js y aff-peso.js y se añaden hasta tres avisos:
   descarga retrasada/parada · avisos nuevos de la descarga (una vez por conjunto distinto, hasta que se abre la tarjeta) · errores nuevos del registro de aff-log.js (si está cargado).
   CORRECCIÓN QUE SE HACE AQUÍ (fallo del core v100, que no se toca): alerts() hace A.push(texto,8,'id') en los dos avisos «No se pudo guardar…» y «No se pudieron cargar…»,
   lo que mete tres elementos en la lista (el texto, un «8» y el id) y descuadra los enlaces de la campana. Este módulo los separa si aparecen.
   Solo lee. Solo escribe «affsalud-v1» (qué avisos se han visto; no empieza por «aff-»: no entra en copia ni sincronización).
   El service worker deja datos/estado.json siempre en red (sin caché): sin conexión no se muestra un estado antiguo como si fuera de ahora.
   Marcha atrás: quitar la línea de aff-salud.js de index.html (y, si se quiere, usar el sw.js de la v142). No queda nada guardado que importe.
   API: window.AFFSALUD { estado(), accion(), alertas(), consultar(forzar), pintar(), update(), version }. */
(function(){try{
if(window.AFFSALUD)return;
var $=function(id){return document.getElementById(id)};
var H=36e5,DAY=864e5,AV_H=26,CR_H=48,GAP=60e3,KEY='affsalud-v1',ALERTA_LOG=true;
var isHttp=/^https?:$/.test(location.protocol);
var ST={j:null,http:null,err:null,at:0,busy:false};
var seenAv='',bellSig='',tm=0;
try{var q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&typeof q.seen==='string')seenAv=q.seen}catch(e){}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function cut(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s}
function hash(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)}
function p2(n){return String(n).padStart(2,'0')}
function todayISO(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function days(a,b){return Math.round((Date.parse(String(b).slice(0,10))-Date.parse(String(a).slice(0,10)))/DAY)}
function fd(iso){try{return new Date(String(iso).slice(0,10)+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}catch(e){return String(iso)}}
function fh(t){try{return new Date(t).toLocaleString('es-ES',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return String(t)}}
function dur(ms){var m=Math.max(0,Math.round(ms/6e4));if(m<1)return'un momento';if(m<60)return m+' min';var h=Math.floor(m/60);if(h<3)return h+' h'+(m%60?' '+(m%60)+' min':'');if(h<48)return h+' h';return Math.round(h/24)+' días'}
function num(v){return v!=null&&v!==''&&isFinite(v)?+v:null}

/* ---------- consulta de estado.json ---------- */
function consultar(forzar){
 if(!isHttp)return Promise.resolve();
 if(ST.busy||(!forzar&&Date.now()-ST.at<GAP))return Promise.resolve();
 ST.busy=true;
 return fetch('datos/estado.json',{cache:'no-store'}).then(function(r){ST.http=r.status;return r.ok?r.text():null}).then(function(t){
  ST.at=Date.now();
  if(t==null){ST.err='no se pudo leer (HTTP '+ST.http+')';return}
  var j=null;try{j=JSON.parse(t)}catch(e){}
  if(!j||typeof j!=='object'||Array.isArray(j)||!j.generado){ST.err='el archivo no tiene el formato esperado';return}
  ST.err=null;ST.j=j
 }).catch(function(e){ST.at=Date.now();ST.http=null;ST.err=cut((e&&e.message)||'sin conexión',80)}).then(function(){ST.busy=false;update()})}

/* ---------- lectura del estado ---------- */
function accion(){
 var j=ST.j;
 if(!isHttp)return{k:'na',chip:'Sin consultar',titulo:'Solo con la web publicada',detalle:'La consulta se hace cuando la web se abre desde su dirección (https), no desde un archivo local.'};
 if(!j)return ST.err?{k:'s',chip:'Sin respuesta',titulo:'No se pudo leer la última descarga',detalle:'Probablemente no hay conexión. '+ST.err+'.'}:{k:'s',chip:'Consultando',titulo:'Consultando la última descarga…',detalle:''};
 var t=Date.parse(j.generado);
 if(!isFinite(t))return{k:'b',chip:'Revisar',titulo:'estado.json sin fecha válida',detalle:cut(j.generado,60)};
 var h=(Date.now()-t)/H,k=h>=CR_H?'b':h>=AV_H?'w':'ok',fresca=!ST.err&&ST.at&&Date.now()-ST.at<=30*60e3;
 var o={k:k,chip:k==='ok'?'Al día':k==='w'?'Retrasada':'Parada',titulo:'Última ejecución hace '+dur(Date.now()-t),detalle:fh(t),h:h,t:t,fresca:!!fresca};
 if(k!=='ok'&&fresca)o.alerta='Datos: la descarga automática de Intervals no se ejecuta desde hace '+dur(Date.now()-t)+' (última: '+fh(t)+'). Revisa la Action de GitHub.';
 return o}
function avisos(){var j=ST.j,a=j&&Array.isArray(j.avisos)?j.avisos.filter(function(x){return typeof x==='string'&&x}):[];return a}
function sigAv(a){return hash(a.map(function(s){return s.replace(/\d+/g,'#')}).join('|'))}
function cobertura(j){
 var o=[],r=Array.isArray(j.rango)?j.rango:null,nd=r&&r[0]&&r[1]?days(r[0],r[1])+1:null;
 function add(l,v,w){if(v!=null&&v!=='')o.push([l,v,!!w])}
 add('Actividades',num(j.actividades));
 if(num(j.dias_ctl_atl)!=null)add('Días con CTL/ATL',nd!=null?j.dias_ctl_atl+' de '+nd:j.dias_ctl_atl,nd!=null&&j.dias_ctl_atl<nd-2);
 add('Días de bienestar',num(j.dias_bienestar_exportados));
 add('Días con pasos',num(j.dias_con_pasos));
 add('Días con fatiga',num(j.dias_con_fatiga));
 add('Sesiones planificadas',num(j.planificadas));
 if(num(j.eventos)!=null)add('Eventos del calendario',j.eventos+(num(j.eventos_emparejados)!=null?' ('+j.eventos_emparejados+' emparejados)':''));
 if(num(j.bicis_20min)!=null)add('Bicis ≥ 20 min con intervalos',(num(j.bicis_con_intervalos)!=null?j.bicis_con_intervalos:'?')+' de '+j.bicis_20min,num(j.bicis_con_intervalos)!=null&&j.bicis_con_intervalos<j.bicis_20min);
 add('Bicis con RPE',num(j.bicis_con_rpe));
 if(Array.isArray(j.mejores_potencias_con_actividad))add('Mejores potencias con actividad',j.mejores_potencias_con_actividad.join(' · ')+' (temporada · 45 d · histórico)');
 return o}
/* fuentes desactualizadas, con el motivo probable. Mismos umbrales que alerts() del core: 3 días (Temporada, Bienestar, Calendario) y 15 (Rendimiento). */
function fuentes(a){
 var out=[],j=ST.j,F=[];
 if(!j||!a||a.k==='na'||a.k==='s')return out;
 try{if(typeof fsrc==='function')F=fsrc()}catch(e){}
 var gen=String(j.generado).slice(0,10),parada=a.k!=='ok';
 F.forEach(function(x){
  var s=x[3];if(s!=='t3'&&s!=='wel'&&s!=='ren'&&s!=='cal')return;
  var aU=x[4]?days(x[4],todayISO()):null,aD=x[2]?days(x[2],todayISO()):null,lim=s==='ren'?15:3,viejo;
  if(s==='ren')viejo=aU==null||aU>lim;else if(s==='cal')viejo=aU==null||aU>=lim;else viejo=(aU!=null&&aU>=lim)||(aD!=null&&aD>=lim);
  var ant=x[4]&&String(x[4]).slice(0,10)<gen&&!parada;
  if(!viejo&&!ant)return;
  var c=ant&&!viejo?'el archivo cargado es del '+fd(x[4])+' y la última descarga es del '+fd(gen)+': este dispositivo tiene una copia antigua; recarga la web.'
   :parada?'sin datos nuevos y la descarga lleva '+dur(a.t?Date.now()-a.t:0)+' sin ejecutarse; revisa la Action de GitHub.'
   :'la descarga está al día pero Intervals no tiene datos más recientes de esta fuente (reloj o sincronización con Intervals).'+(aD!=null&&aD>=lim?' Último dato: '+fd(x[2])+'.':'');
  out.push([x[0],c])});
 return out}

/* ---------- tarjeta ---------- */
var CL={ok:'',w:' w',b:' b',s:' s',na:' s'};
var CSS=[
 'html #p8 #saludDatos .sa-row{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}',
 'html #p8 #saludDatos .sa-big{display:block;font-size:15px;font-weight:600;line-height:1.3}',
 'html #p8 #saludDatos .sa-sub{display:block;margin-top:2px;font:500 12px/1.45 \'DM Sans\',system-ui,sans-serif;color:#6B6B76}',
 'html #p8 #saludDatos .sa-dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px;margin:14px 0 0}',
 'html #p8 #saludDatos .sa-dl div{min-width:0}',
 'html #p8 #saludDatos .sa-dl dt{margin:0;font-size:11.5px;font-weight:600;color:#6B6B76}',
 'html #p8 #saludDatos .sa-dl dd{margin:2px 0 0;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}',
 'html #p8 #saludDatos .sa-dl dd.w{color:#8A5A00}',
 'html #p8 #saludDatos .sa-h{margin:18px 0 6px;font-size:12px;font-weight:600;color:#6B6B76}',
 'html #p8 #saludDatos .sa-ul{margin:0;padding:0;list-style:none}',
 'html #p8 #saludDatos .sa-ul li{padding:9px 0;border-top:1px solid var(--bar);font-size:13px;line-height:1.45;overflow-wrap:anywhere}',
 'html #p8 #saludDatos .sa-ul li:first-child{border-top:0}',
 'html #p8 #saludDatos .sa-ul li b{font-weight:600}',
 'html #p8 #saludDatos .sa-ok{margin:0;font-size:13px;line-height:1.45;color:#17664F}',
 'html #p8 #saludDatos .sa-wr{margin:10px 0 0;padding:10px 12px;border-radius:14px;background:#FFF1D6;color:#7A4E00;font-size:12.5px;line-height:1.45}',
 'html #p8 #saludDatos .sa-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}',
 'html #p8 #saludDatos .sa-b button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--sk-line);background:#fff;color:var(--ink);font:600 14px/1 \'DM Sans\',system-ui,sans-serif;cursor:pointer}',
 'html #p8 #saludDatos .sa-msg{margin:8px 0 0;font-size:12.5px;color:#6B6B76}',
 '@media(max-width:380px){html #p8 #saludDatos .sa-dl{grid-template-columns:1fr}}'
].join('\n');
function css(){if($('saludCss'))return;var s=document.createElement('style');s.id='saludCss';s.textContent=CSS;document.head.appendChild(s)}
function rg(a){return Array.isArray(a)&&a[0]&&a[1]?fd(a[0])+' – '+fd(a[1]):'—'}
function html(){
 var j=ST.j,a=accion(),h='';
 h+='<div class="st-h"><h2 class="st-t">Salud de los datos</h2><p class="st-sub">Última descarga automática desde Intervals.icu</p></div>';
 h+='<div class="sa-row"><div><span class="sa-big">'+esc(a.titulo)+'</span>'+(a.detalle?'<span class="sa-sub">'+esc(a.detalle)+'</span>':'')+'</div><span class="pn-chip'+CL[a.k]+'">'+esc(a.chip)+'</span></div>';
 if(j&&ST.err&&isHttp)h+='<p class="sa-wr">No se pudo actualizar la consulta ahora ('+esc(ST.err)+'). Se muestra la última respuesta recibida.</p>';
 if(j){
  h+='<dl class="sa-dl"><div><dt>Modo</dt><dd>'+esc(j.modo||'—')+'</dd></div><div><dt>Motivo</dt><dd>'+esc(cut(j.motivo||'—',90))+'</dd></div>'
   +'<div><dt>Ventana pedida a Intervals</dt><dd>'+esc(rg(j.ventana))+'</dd></div><div><dt>Rango de la temporada</dt><dd>'+esc(rg(j.rango))+'</dd></div></dl>';
  var av=avisos();
  h+='<div class="sa-h">Avisos de la descarga'+(av.length?' ('+av.length+')':'')+'</div>'
   +(av.length?'<ul class="sa-ul">'+av.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':'<p class="sa-ok">Sin avisos.</p>');
  var C=cobertura(j);
  if(C.length)h+='<div class="sa-h">Qué ha recogido</div><dl class="sa-dl">'+C.map(function(x){return'<div><dt>'+esc(x[0])+'</dt><dd'+(x[2]?' class="w"':'')+'>'+esc(x[1])+'</dd></div>'}).join('')+'</dl>';
  var F=fuentes(a);
  h+='<div class="sa-h">Fuentes en este dispositivo</div>'
   +(F.length?'<ul class="sa-ul">'+F.map(function(x){return'<li><b>'+esc(x[0])+':</b> '+esc(x[1])+'</li>'}).join('')+'</ul>':'<p class="sa-ok">Temporada, Bienestar, Calendario y Rendimiento están al día.</p>')
 }
 if(isHttp&&window.AFFLOAD){
  var f=AFFLOAD.fail||[];
  h+='<div class="sa-h">Esta sesión</div>'+(f.length?'<p class="sa-wr">No se pudieron cargar: '+esc(f.map(function(n){return n+'.json'}).join(', '))+'. Los datos pueden estar desactualizados.</p>':AFFLOAD.done?'<p class="sa-ok">Los cuatro archivos de datos se cargaron al abrir la web.</p>':'<p class="sa-sub">Cargando los archivos de datos…</p>')}
 h+='<div class="sa-b"><button type="button" data-sa="consultar"'+(isHttp?'':' disabled')+'>Volver a consultar</button></div><p class="sa-msg" id="saMsg" role="status"></p>';
 h+='<p class="st-foot">Fuente: datos/estado.json, que escribe la Action de GitHub en cada ejecución (una vez al día, a las 00:00). «Retrasada» desde 26 h sin ejecutarse y «Parada» desde 48 h. Los datos de hoy se piden desde Inicio. Los avisos de la descarga son los que genera sync_intervals.py; un aviso no siempre es un fallo (por ejemplo, un día sin pasos). La comprobación de cada fuente usa los mismos umbrales que la campana.</p>';
 return h}
function visible(){var p=$('p8');return!!p&&!p.classList.contains('hidden')&&(!p.getAttribute('data-sv')||p.getAttribute('data-sv')==='datos')}
function tarjeta(){
 var c=$('saludDatos');if(c)return c;
 var ref=$('sst'),host=ref&&ref.closest&&ref.closest('.st-c'),p8=$('p8');
 if(!p8)return null;
 c=document.createElement('div');c.id='saludDatos';c.className='card st-c';c.setAttribute('data-st','datos');
 if(host&&host.parentNode)host.parentNode.insertBefore(c,host.nextSibling);else p8.appendChild(c);
 c.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest('[data-sa]');if(!b||b.disabled)return;
  if(b.getAttribute('data-sa')==='consultar'){b.disabled=true;consultar(true).then(function(){var m=$('saMsg');if(m)m.textContent=ST.err?'No se pudo consultar: '+ST.err+'.':'Consulta hecha a las '+new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})+'.'})}});
 return c}
function pintar(){
 css();var c=tarjeta();if(!c)return;
 var m=$('saMsg'),msg=m?m.textContent:'',s=html();
 if(c.getAttribute('data-sig')!==hash(s)){c.innerHTML=s;c.setAttribute('data-sig',hash(s));var m2=$('saMsg');if(m2&&msg)m2.textContent=msg}
 if(visible()){var a=avisos();if(a.length&&sigAv(a)!==seenAv){seenAv=sigAv(a);try{localStorage.setItem(KEY,JSON.stringify({seen:seenAv}))}catch(e){}}}}

/* ---------- campana ---------- */
function alertas(){
 var o=[],a=accion();
 if(a.alerta)o.push({t:a.alerta,id:'saludDatos'});
 var av=avisos();
 if(av.length&&a.fresca&&sigAv(av)!==seenAv)o.push({t:'Datos: la última descarga de Intervals trae '+av.length+(av.length===1?' aviso: ':' avisos; el primero: ')+cut(av[0],120),id:'saludDatos'});
 if(ALERTA_LOG&&window.AFFLOG&&typeof AFFLOG.nuevos==='function'){
  var n=AFFLOG.nuevos();
  if(n.length){var u=n[n.length-1];o.push({t:'Registro de errores: '+n.length+(n.length===1?' error nuevo':' errores nuevos')+' en este dispositivo (último: '+u.m+').',id:'logErr'})}}
 return o}
/* separa los avisos que el core mete de tres en tres (A.push(texto,8,'id')) y reconstruye ALERT_GO; si no hay ninguno, no toca nada */
function arreglar(A){
 var G=(typeof ALERT_GO!=='undefined'&&Array.isArray(ALERT_GO))?ALERT_GO:[],N=[],NG=[],gi=0,hubo=false,i,x;
 for(i=0;i<A.length;i++){
  x=A[i];
  if(typeof x==='string'&&A[i+1]===8&&typeof A[i+2]==='string'&&/^[A-Za-z]+$/.test(A[i+2])){N.push(x);NG.push([8,A[i+2]]);i+=2;hubo=true;continue}
  N.push(x);NG.push(G[gi]||null);gi++}
 if(!hubo)return false;
 A.length=0;N.forEach(function(t){A.push(t)});
 ALERT_GO=NG;return true}
function hookBell(){try{
 if(window.__saBellHook||typeof window.alerts!=='function')return false;
 window.__saBellHook=true;var o=window.alerts;
 window.alerts=function(){
  var A=o.apply(this,arguments);
  try{
   arreglar(A);
   alertas().forEach(function(x){if(!Array.isArray(ALERT_GO))ALERT_GO=[];ALERT_GO[A.length]=[8,x.id];A.push(x.t)})
  }catch(e){try{console.error('aff-salud (campana)',e)}catch(x){}}
  return A};
 return true}catch(e){return false}}
function hookGo(){try{
 if(window.__saGoHook||typeof window.goAlert!=='function')return false;
 window.__saGoHook=true;var g0=window.goAlert;
 window.goAlert=function(i){
  try{var g=(window.ALERT_GO||[])[i];if(g&&g[0]===8&&(g[1]==='saludDatos'||g[1]==='logErr')&&window.AFFNAV&&typeof AFFNAV.view==='function')AFFNAV.view(8,'datos')}catch(e){try{console.error('aff-salud (goAlert)',e)}catch(x){}}
  return g0.apply(this,arguments)};
 return true}catch(e){return false}}
function refreshBell(){try{if(typeof window.bell==='function'&&window.BELL&&window.BELL.open!==null)window.bell()}catch(e){}}

/* ---------- ciclo ---------- */
function update(){
 try{pintar()}catch(e){try{console.error('aff-salud',e)}catch(x){}}
 var s=alertas().map(function(x){return x.t}).join('|');
 if(s!==bellSig){bellSig=s;refreshBell()}}
function init(){
 css();hookBell();hookGo();
 try{if(typeof ALERT_LBL==='object'&&ALERT_LBL){ALERT_LBL.saludDatos='Settings › Salud de los datos';ALERT_LBL.logErr='Settings › Registro de errores'}}catch(e){}
 document.addEventListener('aff-view',function(ev){var d=ev.detail||{};if(d.n===8){consultar(false);setTimeout(update,0)}});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)consultar(false)});
 setInterval(function(){if(!document.hidden)consultar(false)},10*60e3);
 pintar();
 setTimeout(function(){consultar(true)},1200)}
window.AFFSALUD={estado:function(){return ST},accion:accion,alertas:alertas,consultar:consultar,pintar:pintar,update:update,version:261};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(e){try{console.error('aff-salud (aff-salud.js)',e)}catch(x){}}})();
