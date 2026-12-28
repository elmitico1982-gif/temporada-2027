/* AFF · aff-log.js (v143) · N1 · Registro de errores visible en Settings
   Desde el móvil no hay consola: casi todos los módulos hacen try{…}catch(e){console.error('módulo',e)} y un fallo así solo se nota por una pantalla vacía.
   Este módulo guarda los últimos 20 errores (hora, módulo y mensaje) y los muestra en Settings › Datos › «Registro de errores».
   Qué recoge: console.error(…), errores de JavaScript sin capturar (window «error») y promesas rechazadas sin capturar («unhandledrejection»).
   Qué NO hace: no cambia el comportamiento de ningún módulo (console.error sigue funcionando igual), no toca aff-core.js y no escribe en las claves de datos.
   DEBE CARGARSE EL PRIMERO (antes de aff-base.js) para ver también los errores del arranque. Si falla, no hace nada.
   Se guarda en este dispositivo con la clave «afflog-v1». Esa clave NO empieza por «aff-»: no entra en la copia de seguridad, ni en la restauración, ni en la sincronización
   (el registro de un dispositivo no debe viajar a otro). Para diagnosticar hay un botón «Copiar registro».
   Marcha atrás: quitar la línea de aff-log.js de index.html (desaparece la tarjeta; la clave afflog-v1 puede quedarse o borrarse con el botón «Borrar»).
   API: window.AFFLOG { lista(), nuevos(), texto(), borrar(), anotar(modulo,mensaje), pintar(), version }. */
(function(){try{
if(window.AFFLOG)return;
var KEY='afflog-v1',MAX=20,SEMANA=7*864e5,LM=48,LX=240,LS=360;
var L=[],seen=0,saveT=0,paintT=0,armed=0;
function now(){return Date.now()}
function cut(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(id){return document.getElementById(id)}

/* ---------- almacenamiento ---------- */
function cargar(){try{
 var j=JSON.parse(localStorage.getItem(KEY)||'null');
 if(j&&Array.isArray(j.l)){L=j.l.filter(function(x){return x&&typeof x==='object'&&isFinite(x.t)}).slice(-MAX);seen=isFinite(j.seen)?+j.seen:0}
}catch(e){L=[];seen=0}}
function guardar(){try{localStorage.setItem(KEY,JSON.stringify({v:1,l:L,seen:seen}))}catch(e){}}
function guardarPronto(){clearTimeout(saveT);saveT=setTimeout(guardar,400)}
cargar();

/* ---------- formato de lo que llega ---------- */
function esErr(x){return x&&typeof x==='object'&&typeof x.message==='string'&&(typeof x.stack==='string'||typeof x.name==='string')}
function txt(a){
 if(esErr(a))return(a.name&&a.name!=='Error'?a.name+': ':'')+a.message;
 if(typeof a==='string')return a;
 if(a===undefined)return'undefined';
 try{var s=JSON.stringify(a);return s===undefined?String(a):s}catch(e){return String(a)}}
function pila(e){
 if(!esErr(e)||!e.stack)return'';
 var l=String(e.stack).split('\n').map(function(s){return s.trim()}).filter(Boolean);
 if(l.length&&l[0].indexOf(e.message)>=0)l=l.slice(1);
 return cut(l.slice(0,4).join('\n').replace(/https?:\/\/[^\s)]*\//g,''),LS)}
function modDe(s){var m=/(aff[\w.-]*\.js)/i.exec(String(s||''));return m?m[1].toLowerCase():''}
/* console.error('aff-turnos', e) → módulo «aff-turnos». Un solo argumento: se intenta sacar el módulo de la pila. */
function desdeConsola(args){
 var a=[].slice.call(args),mod='',rest=a,err=null,i;
 if(a.length>=2&&typeof a[0]==='string'&&a[0].length<=LM&&!/\n/.test(a[0])&&/^[A-Za-zÁÉÍÓÚÑáéíóúñ][\w .()·\-ÁÉÍÓÚÑáéíóúñ]*$/.test(a[0])&&(/^aff/i.test(a[0])||(a[0].length<=24&&a[0].split(' ').length<=3))){mod=a[0];rest=a.slice(1)}
 for(i=0;i<rest.length;i++)if(esErr(rest[i])){err=rest[i];break}
 if(!mod&&err)mod=modDe(err.stack);
 return{m:mod||'—',x:cut(rest.map(txt).join(' '),LX),s:pila(err)}}

/* ---------- anotar ---------- */
function anotar(mod,msg,stack){try{
 mod=cut(mod||'—',LM);msg=cut(msg,LX);
 if(!msg&&mod==='—')return;
 var u=L[L.length-1];
 if(u&&u.m===mod&&u.x===msg){u.n=(u.n||1)+1;u.t=now()}
 else{L.push({t:now(),m:mod,x:msg,s:stack?cut(stack,LS):'',n:1});if(L.length>MAX)L=L.slice(-MAX)}
 guardarPronto();pintarPronto()
}catch(e){}}
function ruido(m){return /ResizeObserver loop/i.test(String(m||''))}

/* ---------- ganchos (sin cambiar el comportamiento original) ---------- */
try{
 var oe=console.error;
 console.error=function(){try{var r=desdeConsola(arguments);if(!ruido(r.x))anotar(r.m,r.x,r.s)}catch(e){}return oe.apply(console,arguments)}
}catch(e){}
try{window.addEventListener('error',function(ev){try{
 if(!ev||(!ev.message&&!ev.error))return;
 if(ruido(ev.message))return;
 var err=ev.error,m=modDe(ev.filename)||modDe(err&&err.stack)||'—',
  x=(err&&esErr(err)?txt(err):String(ev.message||''))+(ev.lineno?' ('+(String(ev.filename||'').split('/').pop()||'')+':'+ev.lineno+')':'');
 anotar(m,x,pila(err))}catch(e){}})}catch(e){}
try{window.addEventListener('unhandledrejection',function(ev){try{
 var r=ev&&ev.reason;anotar((esErr(r)&&modDe(r.stack))||'promesa',txt(r),pila(r))}catch(e){}})}catch(e){}
try{window.addEventListener('pagehide',guardar);document.addEventListener('visibilitychange',function(){if(document.hidden)guardar()})}catch(e){}

/* ---------- texto para copiar ---------- */
function fh(t){try{return new Date(t).toLocaleString('es-ES',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return String(t)}}
function texto(){
 var o=['AFF · registro de errores (v143) · '+fh(now()),'Dispositivo: '+cut(navigator.userAgent||'',140),L.length?'':'Sin errores anotados.'];
 L.slice().reverse().forEach(function(x){o.push(fh(x.t)+' · '+x.m+' · '+x.x+(x.n>1?' (×'+x.n+')':'')+(x.s?'\n    '+x.s.replace(/\n/g,'\n    '):''))});
 return o.filter(function(s){return s!==''}).join('\n')}
function nuevos(){var d=now()-SEMANA;return L.filter(function(x){return x.t>seen&&x.t>=d})}
function marcarVisto(){var u=L.length?L[L.length-1].t:0;if(u>seen){seen=u;guardar();try{if(typeof window.bell==='function'&&window.BELL&&window.BELL.open!==null)window.bell()}catch(e){}}}

/* ---------- tarjeta de Settings ---------- */
var CSS=[
 'html #p8 #logErr .le-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 4px}',
 'html #p8 #logErr .le-top small{font:500 12px/1.4 \'DM Sans\',system-ui,sans-serif;color:#6B6B76}',
 'html #p8 #logErr .le-ul{margin:10px 0 0;padding:0;list-style:none}',
 'html #p8 #logErr .le-ul li{padding:10px 0;border-top:1px solid var(--bar)}',
 'html #p8 #logErr .le-ul li:first-child{border-top:0}',
 'html #p8 #logErr .le-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;color:#6B6B76}',
 'html #p8 #logErr .le-m{font:600 11.5px/1.2 ui-monospace,Menlo,Consolas,monospace;padding:3px 8px;border-radius:999px;background:var(--soft);color:var(--ink);border:1px solid var(--sk-line);overflow-wrap:anywhere}',
 'html #p8 #logErr .le-x{margin:4px 0 0;font-size:13px;line-height:1.45;overflow-wrap:anywhere}',
 'html #p8 #logErr details{margin-top:4px}',
 'html #p8 #logErr summary{font-size:12px;color:#6B6B76;cursor:pointer;min-height:24px}',
 'html #p8 #logErr pre{margin:6px 0 0;padding:8px 10px;border-radius:12px;background:var(--soft);font:11px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--ink)}',
 'html #p8 #logErr .le-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}',
 'html #p8 #logErr .le-b button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--sk-line);background:#fff;color:var(--ink);font:600 14px/1 \'DM Sans\',system-ui,sans-serif;cursor:pointer}',
 'html #p8 #logErr .le-b button[data-le="borrar"][data-armed]{background:#FCE9E3;color:#8F3A22;border-color:transparent}',
 'html #p8 #logErr .le-msg{margin:8px 0 0;font-size:12.5px;color:#6B6B76}'
].join('\n');
function css(){if($('logCss'))return;var s=document.createElement('style');s.id='logCss';s.textContent=CSS;document.head.appendChild(s)}
function visible(){var p=$('p8');return!!p&&!p.classList.contains('hidden')&&(!p.getAttribute('data-sv')||p.getAttribute('data-sv')==='datos')}
function ago(t){var m=Math.round((now()-t)/6e4);if(m<1)return'hace un momento';if(m<60)return'hace '+m+' min';var h=Math.round(m/60);if(h<48)return'hace '+h+' h';return'hace '+Math.round(h/24)+' días'}
function html(){
 var n=nuevos().length,u=L.length?L[L.length-1]:null,h='';
 h+='<div class="st-h"><h2 class="st-t">Registro de errores</h2><p class="st-sub">Fallos que la web ha anotado en este dispositivo</p></div>';
 h+='<div class="le-top">'+(L.length?'<span class="pn-chip w">'+L.length+(L.length===1?' entrada':' entradas')+'</span><small>Último: '+esc(ago(u.t))+(n?' · '+n+(n===1?' nuevo':' nuevos')+' desde la última vez que lo miraste':'')+'</small>':'<span class="pn-chip">Sin errores</span><small>Nada anotado en este dispositivo.</small>')+'</div>';
 if(L.length)h+='<ul class="le-ul">'+L.slice().reverse().map(function(x){
  return'<li><div class="le-h"><span>'+esc(fh(x.t))+'</span><span class="le-m">'+esc(x.m)+'</span>'+(x.n>1?'<span>×'+x.n+'</span>':'')+'</div><p class="le-x">'+esc(x.x||'(sin mensaje)')+'</p>'+(x.s?'<details><summary>Detalle</summary><pre>'+esc(x.s)+'</pre></details>':'')+'</li>'}).join('')+'</ul>';
 h+='<div class="le-b"><button type="button" data-le="copiar">Copiar registro</button>'+(L.length?'<button type="button" data-le="borrar"'+(armed?' data-armed="1"':'')+'>'+(armed?'Pulsa otra vez para borrar':'Borrar registro')+'</button>':'')+'<button type="button" data-le="probar">Probar el registro</button></div><p class="le-msg" id="logMsg" role="status"></p>';
 h+='<p class="st-foot">Se guardan los últimos '+MAX+' errores (console.error, errores de JavaScript sin capturar y promesas rechazadas). Un error anotado no siempre es grave: muchos módulos lo registran y siguen funcionando. Si algo no se ve bien, copia el registro y pégaselo a Claude. No viaja en la copia de seguridad ni en la sincronización.</p>';
 return h}
function msg(t){var e=$('logMsg');if(e)e.textContent=t}
function tarjeta(){
 var c=$('logErr');if(c)return c;
 var ref=$('xio'),host=ref&&ref.closest&&ref.closest('.st-c'),p8=$('p8');
 if(!p8)return null;
 c=document.createElement('div');c.id='logErr';c.className='card st-c';c.setAttribute('data-st','datos');
 if(host&&host.parentNode)host.parentNode.insertBefore(c,host.nextSibling);else p8.appendChild(c);
 c.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest('[data-le]');if(!b)return;
  var a=b.getAttribute('data-le');
  if(a==='copiar')copiar();
  else if(a==='borrar'){if(!armed){armed=1;pintar();setTimeout(function(){if(armed){armed=0;pintar()}},4000)}else{armed=0;borrar();pintar();msg('Registro borrado.')}}
  else if(a==='probar'){try{console.error('aff-log (prueba)',new Error('Entrada de prueba: si la ves aquí, el registro funciona'))}catch(e){}pintar();msg('Entrada de prueba añadida arriba.')}});
 return c}
function copiar(){
 var t=texto();
 function fallback(){try{var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-999px;top:0';document.body.appendChild(ta);ta.select();var ok=document.execCommand&&document.execCommand('copy');document.body.removeChild(ta);msg(ok?'Registro copiado.':'No se pudo copiar automáticamente.')}catch(e){msg('No se pudo copiar automáticamente.')}}
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){msg('Registro copiado.')},fallback);else fallback()}catch(e){fallback()}}
function pintar(){try{
 css();var c=tarjeta();if(!c)return;
 c.innerHTML=html();
 if(visible())marcarVisto()
}catch(e){try{anotar('aff-log (pintar)',txt(e),pila(e))}catch(x){}}}
function pintarPronto(){clearTimeout(paintT);paintT=setTimeout(function(){if($('logErr'))pintar()},250)}
function borrar(){L=[];seen=now();guardar()}

window.AFFLOG={lista:function(){return L.slice()},nuevos:nuevos,texto:texto,borrar:borrar,anotar:anotar,pintar:pintar,version:143};
function init(){pintar();document.addEventListener('aff-view',function(ev){var d=ev.detail||{};if(d.n===8)setTimeout(pintar,0)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(e){try{console.log('aff-log (aff-log.js)',e)}catch(x){}}})();
