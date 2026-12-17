/* AFF · aff-rotulos.js (v141) · Rótulos del peso: «referencia» → «objetivo» (Bienestar) y «de cálculo» (Nutrición)
   Aclaración del usuario (17-12-2026): hay tres pesos distintos y el nombre «peso de referencia» los mezclaba.
   - Bienestar: el texto fijo «peso de referencia 65 kg» (lo dibuja aff-core.js) es el peso OBJETIVO (65–66 kg, si el rendimiento se mantiene).
   - Nutrición: el «Peso de referencia (kg)» (68,5 kg) es el peso con el que se calculan los g/kg (fijo, editable): pasa a «Peso de cálculo».
   - El registro de FTP guarda el peso de la fecha de cada test; el peso actual diario viene de Intervals (Bienestar). Ninguno de los dos cambia.
   Solo cambia texto visible: no toca claves, datos ni cálculos, ni aff-core.js ni aff-nutricion.js. Se carga DESPUÉS de aff-nutri.js y aff-nufix.js.
   Marcha atrás: quitar la línea de aff-rotulos.js de index.html (vuelven los rótulos antiguos).
   API: window.AFFROT { fix(texto, ctx), scan(raíz, ctx), version }  ctx = 'bien' | 'nutri'. */
(function(){try{
if(window.AFFROT)return;
var RULES={
 bien:[[/peso de referencia 65\s*kg/gi,'objetivo 65–66 kg']],
 nutri:[[/Peso de referencia/g,'Peso de cálculo'],[/Los g\/kg usan este peso/g,'Peso de cálculo: los g/kg usan este peso']]
};
function fix(t,ctx){
 var r=RULES[ctx],s=String(t==null?'':t);if(!r)return s;
 r.forEach(function(x){s=s.replace(x[0],x[1])});
 return s}
function scan(root,ctx){
 if(!root||!RULES[ctx])return 0;
 var n=0,w,doc=root.ownerDocument||document;
 try{w=doc.createTreeWalker(root,4)}catch(e){return 0}
 var nodes=[],x;while((x=w.nextNode()))nodes.push(x);
 nodes.forEach(function(nd){var a=nd.nodeValue;if(!a)return;var b=fix(a,ctx);if(b!==a){nd.nodeValue=b;n++}});
 return n}
var tm={};
function later(k,fn){clearTimeout(tm[k]);tm[k]=setTimeout(function(){try{fn()}catch(e){console.error('aff-rotulos',e)}},30)}
function watch(k,get,ctx,opt){
 var t=get();if(!t){return false}
 scan(t,ctx);
 try{new MutationObserver(function(){later(k,function(){scan(get(),ctx)})}).observe(t,opt||{childList:true,subtree:true})}catch(e){console.error('aff-rotulos',e)}
 return true}
function init(){
 watch('bien',function(){return document.getElementById('bien')},'bien');
 watch('nutri',function(){var h=document.getElementById('nutri');return h&&h.shadowRoot},'nutri')}
window.AFFROT={fix:fix,scan:scan,version:141};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(e){try{console.error('aff-rotulos',e)}catch(x){}}})();
