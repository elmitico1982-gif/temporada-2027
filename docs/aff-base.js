/* AFF · avisos en pantalla y vigilancia del guardado (se carga antes que el resto) */
(function(){
 var last=0,box=null;
 window.AFFERR={save:0};
 window.AFFLOAD={fail:[],done:false};
 window.affToast=function(msg,kind){try{
  if(!box){box=document.createElement('div');box.id='affToast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');(document.body||document.documentElement).appendChild(box)}
  var t=document.createElement('div');t.className='aff-toast'+(kind==='err'?' err':'');t.textContent=String(msg);box.appendChild(t);
  setTimeout(function(){t.style.opacity='0';setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},400)},kind==='err'?6500:4000)}catch(e){}};
 window.affAlert=function(m){window.affToast(m,'err')};
 var o=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){try{return o.call(this,k,v)}catch(e){
  AFFERR.save=Date.now();AFFERR.key=k;
  if(Date.now()-last>20000){last=Date.now();window.affToast('No se pudo guardar en este dispositivo (almacenamiento lleno o bloqueado). Descarga una copia en Settings.','err')}
  try{if(typeof BELL!=='undefined')BELL.open=true;if(typeof bell==='function')bell()}catch(x){}
  throw e}};
})();
;
/* Criterio ÚNICO de señales de recuperación (Análisis, Bienestar y planificador). Compara la media de 7 días con la de los 28 días previos.
   HRV: umbral INDIVIDUAL = 0,75 × desviación típica de tus valores diarios (en escala logarítmica) de la referencia, acotado entre 5 % y 15 %; con menos de
        14 valores de referencia se usa 8 % fijo. Enfoque de variabilidad individual (Plews, Buchheit); el 0,75 se ha calibrado con tus datos (≈8 % de falsas alarmas).
   FC reposo: +3 lpm. Sueño: −1 h respecto a tu propia media (no un valor absoluto). Sensación subjetiva (0 = sin cambio): +0,5 puntos. Favorable = cambio igual de grande en sentido contrario. */
window.AFFSIG=(function(){
 const T={rhr:3,sleep:1,feel:.5,hrvFallback:.08,hrvK:.75,hrvMin:.05,hrvMax:.15,minBase:14};
 const ok=a=>(a||[]).map(Number).filter(x=>Number.isFinite(x)&&x>0),mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
 function hrvThreshold(base){const b=ok(base);if(b.length<T.minBase)return{thr:T.hrvFallback,individual:false};
  const l=b.map(Math.log),m=mean(l),sd=Math.sqrt(l.reduce((s,v)=>s+(v-m)*(v-m),0)/(l.length-1));
  return{thr:Math.max(T.hrvMin,Math.min(T.hrvMax,1-Math.exp(-T.hrvK*sd))),individual:true}}
 function evalSignal(key,rec,base){const r=ok(rec),b=ok(base),a=mean(r),c=mean(b);if(a==null||c==null)return null;
  if(key==='hrv'){const t=hrvThreshold(base),drop=(c-a)/c;return{key,a,b:c,delta:a-c,drop,thr:t.thr,individual:t.individual,adverse:drop>=t.thr,favourable:-drop>=t.thr}}
  const d=a-c;
  if(key==='rhr')return{key,a,b:c,delta:d,thr:T.rhr,adverse:d>=T.rhr,favourable:-d>=T.rhr};
  if(key==='sleep')return{key,a,b:c,delta:d,thr:T.sleep,adverse:-d>=T.sleep,favourable:d>=T.sleep};
  return{key,a,b:c,delta:d,thr:T.feel,adverse:d>=T.feel,favourable:-d>=T.feel}}
 return{T,hrvThreshold,evalSignal}})();
