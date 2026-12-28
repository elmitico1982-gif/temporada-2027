/* AFF · v122 · Registrar alimentos ya no cambia el objetivo de la comida.
   Causa (aff-nutricion.js v113, calc()): una comida de las cuatro principales se da por «tomada» (✔) en cuanto tiene algo registrado en Comidas
   (parámetro «hechaMin» = 0 significaba «basta con registrar algo»). Una comida tomada queda fija con lo REGISTRADO: su fila de «Plan recalculado»
   pasa a ser la suma de los alimentos y el resto de comidas compensa la diferencia. aff-dia.js (nutDay) lee esa fila como objetivo de la comida,
   así que el panel de Comidas mostraba «consumido / consumido» y no se podía ajustar la comida al plan.
   Arreglo (sin tocar aff-nutricion.js): el estado S.hec (comidas marcadas a mano) se lee a través de un proxy que, mientras «hechaMin» sea 0,
   devuelve 0 («no tomada») para las comidas que la persona no ha marcado. Resultado:
   - Registrar alimentos NO marca la comida ni cambia su objetivo, ni el de las demás.
   - Con ✔ (botón de la comida, apartado «Comidas del plan») la comida sigue quedando fija con lo registrado y el resto compensa, como hasta ahora.
   - «hechaMin» > 0 conserva el comportamiento anterior (tomada sola al llegar a ese % de sus kcal). Ahora 0 significa «nunca sola».
   Los textos de ese parámetro y de la ayuda de «Comidas del plan» se corrigen para que no digan lo contrario.
   Se carga justo después de aff-nutricion.js y antes de aff-alimentos.js (que lee «Plan recalculado» al arrancar). Si algo no encaja, no hace nada. */
(function(){try{
 var N=window.NUT;if(!N||typeof N._s!=='function')return;
 var S=N._s();if(!S||typeof S!=='object')return;
 var d=Object.getOwnPropertyDescriptor(S,'hec');
 if(d&&d.configurable===false)return;
 var M4=['des','com','mer','cen'];
 var inner=(S.hec&&typeof S.hec==='object')?S.hec:{};
 /* true = «hechaMin» > 0: la comida se da por tomada sola al llegar a ese % (comportamiento anterior) */
 function autoOn(){var v=S.par?+S.par.hechaMin:0;return v>0}
 var H={get:function(t,k){var v=t[k];if(v===undefined&&typeof k==='string'&&M4.indexOf(k)>-1&&!autoOn())return 0;return v}};
 Object.defineProperty(S,'hec',{configurable:true,enumerable:true,
  get:function(){return new Proxy(inner,H)},
  set:function(v){inner=(v&&typeof v==='object')?v:{}}});
 /* textos: que no digan «0 = basta con registrar algo» */
 try{
  var host=document.getElementById('nutri'),sr=host&&host.shadowRoot;
  if(sr){
   var rep=function(sel,a,b){[].forEach.call(sr.querySelectorAll(sel),function(e){var t=e.textContent;if(t.indexOf(a)>-1&&!e.children.length)e.textContent=t.replace(a,b)})};
   rep('#parBox span','Comida «tomada» si lo registrado llega al','Comida «tomada» sola si lo registrado llega al');
   rep('#parBox small','0 = basta con registrar algo','0 = nunca sola: solo con ✔. Registrar alimentos no cambia el objetivo de la comida');
   rep('#s2 .hint','✔ tomada, queda fija','✔ tomada (la marcas tú; registrar alimentos no la marca), queda fija');
  }
 }catch(e){}
 /* repinta con el estado nuevo (las comidas ya registradas dejan de contar como tomadas) */
 try{N.refresh()}catch(e){}
}catch(e){try{console.error('aff-hecfix',e)}catch(x){}}})();
