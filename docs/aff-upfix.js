/* AFF · v119 · Arreglo: Nutrición no veía el calendario («Calendario sin cargar» en todos los días).
   Causa: aff-core.js declara `let UP=...`. Una variable global declarada con let NO es propiedad de window, y aff-nutricion.js (v110–v113) lee el calendario
   con `window.UP&&UP.cal`. Resultado: window.UP era siempre undefined, calOk() daba false y sess(), hasFz(), fzInfo(), evH(), actsDia(), decLook() y actBici()
   no encontraban nada: todos los días se generaban sin entreno ni fuerza, y «Regenerar día» daba lo mismo.
   Qué hace este módulo (se carga justo después de aff-core.js y antes de aff-nutricion.js; no se toca ningún otro fichero de JS):
   1. Expone window.UP como lectura (y escritura) de la variable real UP. Sigue valiendo si aff-core.js reasigna UP (sincronización, carga de archivos).
   2. Cuando se carga un calendario (autocarga de datos/calendario.json o archivo manual) emite «fz-log», el evento que Nutrición ya escucha para rehacer los días
      automáticos: así los días generados antes de que llegara el calendario se corrigen solos, sin pulsar nada.
   Si algo falla no hace nada (la web queda como antes). */
(function(){try{
 if(typeof UP==='undefined')return;
 var d=Object.getOwnPropertyDescriptor(window,'UP');
 if(!d||d.configurable){
  Object.defineProperty(window,'UP',{configurable:true,enumerable:false,get:function(){return UP},set:function(v){UP=v}})}
 var lf=window.loadFile,T=0;
 function aviso(){clearTimeout(T);T=setTimeout(function(){try{document.dispatchEvent(new Event('fz-log'))}catch(e){}},60)}
 if(typeof lf==='function'){
  window.loadFile=function(slot){
   var r=lf.apply(this,arguments);
   try{if(slot==='cal'||slot==='ev')aviso()}catch(e){}
   return r}}
}catch(e){try{console.error('aff-upfix',e)}catch(x){}}})();
