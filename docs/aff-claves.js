/* AFF · aff-claves.js (v140) · Lista única de claves de localStorage que entran en la copia de seguridad completa
   Antes cada módulo llevaba su propia lista escrita a mano (aff-extras.js y aff-cierre.js: 15 claves fijadas en la v69; aff-sync.js: 18) y los módulos
   nuevos (niveles, pasos, temporada…) se quedaban fuera. Ahora hay una sola regla: las 15 de siempre + aa-avit-plan-v1, aff-dia-v1 y avmode
   + cualquier clave que empiece por «aff-» o «aa-», salvo las excluidas a propósito:
   - aff-sync-v1: token de GitHub y frase de cifrado. Nunca van en una copia (ni se aceptan al restaurar).
   - aff-backup-ts: marca de «última copia descargada» de este dispositivo.
   - aff-arch-v1: huella del archivo de cierre descargado en este dispositivo; es la guarda del cierre de temporada y no debe viajar con una copia.
   La usan aff-extras.js (descargar y restaurar la copia), aff-cierre.js (archivo de cierre) y aff-sync.js (copia previa a sincronizar).
   Va ANTES de aff-extras.js. Si falta este archivo, cada módulo usa la lista que tenía antes (marcha atrás: quitar su línea de index.html).
   API: window.AFFKEYS { ok(clave), list(), legacy, extra, excl, version }. list() devuelve las claves de siempre y las que existen ahora en este dispositivo. */
(function(){try{
if(window.AFFKEYS)return;
var LEGACY=['upl','fz2','lts','ftpreg','chk','avit','cmpf','theme','foods','foodsts','comidas','comidasts','recalc-nutri-v1','aa-avit-v1','aff-cycle-planner-v1'];
var EXTRA=['aa-avit-plan-v1','aff-dia-v1','avmode'];
var PFX=['aff-','aa-'];
var EXCL=['aff-sync-v1','aff-backup-ts','aff-arch-v1'];
function ok(k){
 if(typeof k!=='string'||!k||EXCL.indexOf(k)>=0)return false;
 if(LEGACY.indexOf(k)>=0||EXTRA.indexOf(k)>=0)return true;
 for(var i=0;i<PFX.length;i++)if(k.indexOf(PFX[i])===0)return true;
 return false}
function list(){
 var o=[],seen={};
 function add(k){if(!seen[k]){seen[k]=1;o.push(k)}}
 LEGACY.forEach(add);EXTRA.forEach(add);
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(ok(k))add(k)}}catch(e){}
 return o}
window.AFFKEYS={ok:ok,list:list,legacy:LEGACY.slice(),extra:EXTRA.slice(),excl:EXCL.slice(),version:140};
}catch(e){console.error('aff-claves',e)}})();
