/* AFF · aff-cambiodia.js (v161) — Nutrición › Hoy: el panel de Comidas y la tarjeta «Nutrición de hoy» siguen al día abierto
   Qué corrige: al pulsar un día en la tira de Nutrición, el panel de Comidas y «Nutrición de hoy» se quedaban con los datos del día anterior hasta pulsar otros días.
   Causa (leída en el código; no medida en el móvil):
   - aff-comidas.js se entera del cambio de día solo porque aff-alimentos.js repinta su lista oculta #cmeals. Esa lista se rellena con las filas de «Plan recalculado» que
     reconoce por el nombre EXACTO de la comida; desde que las filas llevan la hora y el papel («Desayuno 07:45 · previa») solo reconoce Intraentreno. En un día sin intra
     #cmeals queda vacío, y vaciar lo que ya estaba vacío no avisa a nadie: el panel no se repinta.
   - aff-nutri.js repinta «Nutrición de hoy» con un clic sobre #days / .wnav, pero Nutrición rehace los botones de la tira en ese mismo clic: cuando llega el aviso, el botón
     pulsado ya no cuelga de #days y closest('#days,.wnav') no se cumple para los días (solo para las flechas de semana).
   Qué hace: vigila Nutrición directamente. Cuando el día abierto cambia, repinta Comidas (AFFCOM.render) y Hoy (AFFNUT.render) y lo repite 250 ms después, por si Nutrición
   terminó de guardar tarde. Solo actúa si el día CAMBIA: no repinta mientras escribes o añades alimentos (así no corta la animación de «recién añadido»).
   No toca aff-nutricion.js, aff-alimentos.js, aff-comidas.js ni aff-nutri.js, y no escribe ningún dato. Marcha atrás: quitar su línea de index.html.
   Va DESPUÉS de aff-comidas.js y aff-nutri.js (usa AFFCOM y AFFNUT en tiempo de ejecución). Si falta Nutrición o MutationObserver, no hace nada.
   API: window.AFFCDIA {version, check(), repaints()} */
(function(){try{
if(window.AFFCDIA)return;
const host=document.getElementById('nutri'),sr=host&&host.shadowRoot;
if(!sr||!window.MutationObserver)return;
/* día abierto en Nutrición: el campo de fecha manda; si no, el botón marcado de la tira (misma regla que aff-comidas.js y aff-nutri.js) */
function day(){
 try{const di=sr.getElementById('date');if(di&&di.value)return di.value;
  const on=sr.querySelector('#days .dc.on');return on&&on.dataset&&on.dataset.k?on.dataset.k:''}
 catch(e){return''}}
let seen=day(),t1=0,t2=0,n=0;
function repaint(){
 n++;
 try{if(window.AFFCOM&&typeof AFFCOM.render==='function')AFFCOM.render()}catch(e){console.error('AFFCDIA (Comidas)',e)}
 try{if(window.AFFNUT&&typeof AFFNUT.render==='function')AFFNUT.render()}catch(e){console.error('AFFCDIA (Hoy)',e)}}
function check(){
 const d=day();if(!d||d===seen)return;
 seen=d;clearTimeout(t1);clearTimeout(t2);
 t1=setTimeout(repaint,0);t2=setTimeout(repaint,250)}
/* Nutrición rehace la tira, #res y los totales en cada cambio de día: cualquier alta o baja de nodos dentro de su shadow DOM es motivo para comparar el día (barato: una cadena) */
new MutationObserver(check).observe(sr,{childList:true,subtree:true});
/* respaldo: el clic en un día o en las flechas de semana, y el cambio manual del campo de fecha. composedPath() se fija al empezar el clic, aunque la tira se rehaga después */
sr.addEventListener('click',e=>{
 const p=typeof e.composedPath==='function'?e.composedPath():[];
 if(p.some(x=>x&&(x.id==='days'||(x.classList&&x.classList.contains('wnav'))))){setTimeout(check,0);setTimeout(check,300)}});
sr.addEventListener('change',e=>{if(e.target&&e.target.id==='date'){setTimeout(check,0);setTimeout(check,300)}});
window.AFFCDIA={version:'v161',check:check,repaints:()=>n};
}catch(e){console.error('AFFCDIA (aff-cambiodia.js)',e)}})();
