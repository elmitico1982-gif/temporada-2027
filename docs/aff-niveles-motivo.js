/* AFF · aff-niveles-motivo.js (v144, mejora N4) — Temporada › Niveles: motivo de cada «no cumple» y de cada «no evaluable».
   Qué hace (solo lectura): tras pintar la pestaña Niveles, añade a cada sesión del historial una línea con el criterio que falló y el límite
   («RPE 7 > 6 · Desacople 5,95 % ≥ 5 %»), o, si no hay criterios suficientes, qué falta por medir. En el aviso de «una sesión seguida sin cumplir»
   de cada zona añade el motivo de esa última sesión. El valor del desacople se muestra con 2 decimales (el límite se compara con el valor exacto).
   Cómo se integra: lee AFFNIV.analizar() y AFFNIV.params() (API pública de aff-niveles.js, que NO se toca) y repinta con un MutationObserver sobre #niveles
   (aff-niveles.js reescribe su innerHTML en cada render). No cambia ningún cálculo, nivel, dato guardado ni la copia de seguridad.
   Si AFFNIV no existe o algo falla, no hace nada. Para desactivarlo basta quitar su línea <script> de index.html.
   API: AFFNIVMOTIVO {motivo(z,h), pintar(), version}. */
(function(){try{
if(window.AFFNIVMOTIVO)return;
var ORD=['cum','fade','drift','dec','rpe'];
var FALTA={cum:'cumplimiento (sin TSS planificado)',fade:'caída de potencia (un solo bloque)',drift:'deriva Pw:FC (un solo bloque o sin FC)',dec:'desacople (ningún bloque de ≥ 10 min con dato)',rpe:'RPE (sin anotar)'};
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var CSS='#niveles .nlm-mo{margin-top:4px;font-size:.76rem;line-height:1.4;font-variant-numeric:tabular-nums}'
 +'#niveles .nlm-mo.ko{color:var(--warnt)}#niveles .nlm-mo.na{color:var(--mute)}'
 +'#niveles .nlm-w{display:block;margin-top:4px;font-weight:600}';

function nf(x,d){var m=Math.pow(10,d);return String(Math.round(x*m)/m).replace('.',',')}
/* 1 decimal; si al redondear coincidiera con el límite, 2 decimales para que se vea de qué lado está */
function adapt(v,thr){var s=nf(v,1);return s===nf(thr,1)?nf(v,2):s}
function fdate(iso){var p=String(iso).split('-');return (+p[2])+' '+MES[(+p[1])-1]}

/* criterios fallados de una sesión s en la zona z (mismas condiciones que sesZ() de aff-niveles.js) */
function fallos(z,s,P){
 var c=s.c,o=[],v;
 if(c.cum&&!c.cum.ok){v=c.cum.v;o.push(v<P.cumMin?'Cumplimiento '+adapt(v,P.cumMin)+' % < '+nf(P.cumMin,1)+' %':'Cumplimiento '+adapt(v,P.cumMax)+' % ≥ '+nf(P.cumMax,1)+' % (máximo)')}
 if(c.fade&&!c.fade.ok)o.push('Caída de potencia '+nf(-c.fade.v,2)+' % > '+nf(P.caida[z],2)+' %');
 if(c.drift&&!c.drift.ok)o.push('Deriva Pw:FC +'+nf(c.drift.v,2)+' % > '+nf(P.deriva,2)+' %');
 if(c.dec&&!c.dec.ok)o.push('Desacople '+nf(c.dec.v,2)+' % ≥ '+nf(P.dec,2)+' %');
 if(c.rpe&&!c.rpe.ok)o.push('RPE '+nf(c.rpe.v,1)+' > '+nf(P.rpe[z],1));
 return o}
function sinMedir(z,s){
 var o=[];ORD.forEach(function(k){if((k==='drift'||k==='dec')&&z>4)return;if(!s.c[k])o.push(FALTA[k])});return o}
/* h = elemento del historial de AFFNIV.analizar().zonas[z].hist → {t:texto, cls:'ko'|'na', r:solo los motivos} o null */
function motivo(z,h,P){
 var s=h&&h.s;if(!s)return null;
 if(s.ok===false){var f=fallos(z,s,P);return f.length?{t:'Motivo: '+f.join(' · '),cls:'ko',r:f.join(' · ')}:null}
 if(s.ok===null){var n=s.ev||0,m=sinMedir(z,s);
  return{t:'Solo '+n+(n===1?' criterio medido':' criterios medidos')+'; hacen falta 2.'+(m.length?' Sin medir: '+m.join('; ')+'.':''),cls:'na',r:null}}
 return null}

/* ---------- pintado ---------- */
function mk(tag,cls,txt){var e=document.createElement(tag);e.className=cls;e.textContent=txt;return e}
function quitar(root,sel){Array.prototype.forEach.call(root.querySelectorAll(sel),function(e){e.parentNode.removeChild(e)})}
function pintar(){
 var el=document.getElementById('niveles'),A=window.AFFNIV;
 if(!el||!A||typeof A.analizar!=='function'||typeof A.params!=='function')return;
 var R=A.analizar(),P=A.params();
 Array.prototype.forEach.call(el.querySelectorAll('.nl-z'),function(sec){
  var z=+sec.getAttribute('data-z'),r=R.zonas&&R.zonas[z];if(!r)return;
  var rows=sec.querySelectorAll('.nl-row'),H=r.hist.slice().reverse();
  if(rows.length===H.length)Array.prototype.forEach.call(rows,function(row,i){
   var h=H[i],m=motivo(z,h,P);
   quitar(row,'.nlm-mo');
   if(m)row.appendChild(mk('div','nlm-mo '+m.cls,m.t));
   var d=h.s.c.dec;
   if(d)Array.prototype.forEach.call(row.querySelectorAll('.nl-c'),function(ch){
    var b=ch.querySelector('b');if(b&&ch.textContent.indexOf('Desacople')>-1)b.textContent=nf(d.v,2)+' %'})});
  var w=sec.querySelector('.nl-wr');
  if(w){quitar(w,'.nlm-w');
   if(r.fl>0)for(var j=r.hist.length-1;j>=0;j--){var h2=r.hist[j];
    if(h2.acc==='falla'){var m2=motivo(z,h2,P);if(m2&&m2.r)w.appendChild(mk('span','nlm-w','Última sesión ('+fdate(h2.d)+'): '+m2.r+'.'));break}}}})}

/* ---------- arranque ---------- */
var obs=null;
function engancha(){
 var el=document.getElementById('niveles');if(!el)return false;
 if(obs)return true;
 obs=new MutationObserver(function(){try{pintar()}catch(e){console.error('aff-niveles-motivo',e)}});
 obs.observe(el,{childList:true});
 if(el.querySelector('.nl-z'))pintar();
 return true}
if(!document.getElementById('nlm-css')){var st=document.createElement('style');st.id='nlm-css';st.textContent=CSS;document.head.appendChild(st)}
window.AFFNIVMOTIVO={motivo:function(z,h){return window.AFFNIV?motivo(z,h,window.AFFNIV.params()):null},pintar:pintar,version:'v144'};
if(!engancha())window.addEventListener('load',function(){try{engancha()}catch(e){console.error('aff-niveles-motivo',e)}});
}catch(e){try{console.error('aff-niveles-motivo',e)}catch(x){}}})();
