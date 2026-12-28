/* AFF · aff-libre.js (v239, M6) · kJ del tramo libre de los tests
   El Planificador exporta el test a Intervals como «freeride»: sin vatios, así que no llega a los bloques (UP.cal.plan[].bl).
   Aquí se añade ese tramo en su sitio, marcado libre:1, para que Nutrición, Inicio, Día y Avituallamiento lo cuenten.
   Vatios (estimación): 20 min = FTP ÷ 0,95; otra duración, la mejor marca propia de los últimos 90 días y, si no hay, la histórica.
   No cambia el entrenamiento de Intervals. Solo sesiones de test (nombre o paso con «test», o DUR5). Al hacer la salida mandan los kJ reales.
   Los vatios se calculan al leer (w), no se guardan. Sin esta línea en index.html, todo queda como en la v238.
   API: window.AFFLIBRE { w(segundos) → {w, src} | null, completa(sesión) }. */
(function(){
if(typeof loadFile!=='function'||typeof UP==='undefined')return;
const D={'5s':5,'1min':60,'5min':300,'10min':600,'20min':1200,'60min':3600};
const sec=k=>D[k]||(+k>0?+k:0);
const ftp=()=>{try{if(typeof ftpN==='function'){const v=ftpN();if(v>0)return v}}catch(e){}return 297};
/* {segundos: vatios} a partir de uno o varios objetos de marcas (número o {v}); por duración, la mayor */
function tabla(...L){const t={};L.forEach(o=>Object.entries(o||{}).forEach(([k,x])=>{const s=sec(k),v=+(x&&typeof x==='object'?x.v:x);if(s&&v>0)t[s]=Math.max(t[s]||0,v)}));return t}
/* la marca de la duración igual o siguiente (nunca una más corta, que daría más vatios); por encima de la mayor, la mayor */
function marca(t,s){const d=Object.keys(t).map(Number).sort((a,b)=>a-b);if(!d.length)return 0;const x=d.find(q=>q>=s);return x!=null?t[x]:t[d[d.length-1]]}
function w(s){
  if(s===1200)return{w:Math.round(ftp()/0.95),src:'FTP ÷ 0,95'};
  const R=UP.ren||{};
  let v=marca(tabla(R.u90),s);if(v)return{w:Math.round(v),src:'mejor marca de 90 días'};
  v=marca(tabla(R.h,R.act&&R.act.h),s);return v?{w:Math.round(v),src:'mejor marca histórica'}:null}
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
/* segundos de una línea de paso («Test 20m freeride», «Rodaje 1h30m 66%») */
function dur(l){let s=0;String(l).replace(/(\d+(?:[.,]\d+)?)\s*(h|min|m|s)(?![a-z])/gi,(a,n,u)=>{n=parseFloat(n.replace(',','.'));u=u.toLowerCase();s+=u==='h'?n*3600:u==='s'?n:n*60});return Math.round(s)}
function completa(p){
  if(!p||!Array.isArray(p.ps))return false;
  const antes=JSON.stringify(p.bl||[]),bl=(Array.isArray(p.bl)?p.bl:[]).filter(b=>!b.libre),test=/\btest\b|dur5/i.test(p.n||'');
  const F=[];p.ps.forEach((l,i)=>{if(/freeride/i.test(l)&&(test||/\btest\b/i.test(l))){const s=dur(String(l).split(/freeride/i)[0]);if(s>0)F.push({i,s})}});
  const suma=bl.reduce((a,b)=>a+b.s,0),libre=F.reduce((a,f)=>a+f.s,0);
  /* si los bloques ya cubren la sesión, no se añade nada */
  if(F.length&&!(+p.s>0&&+p.s-suma<libre/2)){
    F.slice().reverse().forEach(f=>{
      /* posición: por la duración de los pasos que van detrás (tras el test no hay repeticiones) */
      const cola=p.ps.slice(f.i+1).reduce((a,l)=>a+(/%|\bw\b|freeride/i.test(l)?dur(l):0),0);
      let j=bl.length,acc=0;while(j>0&&acc<cola){j--;acc+=bl[j].s}
      const q=w(f.s),z=q?zOf(q.w/ftp()*100):5;
      bl.splice(j,0,{s:f.s,z,z2:null,libre:1})})}
  if(JSON.stringify(bl)===antes)return false;
  p.bl=bl;return true}
function todo(){let ch=false;try{((UP.cal&&UP.cal.plan)||[]).forEach(p=>{if(completa(p))ch=true});if(ch&&typeof saveUP==='function')saveUP()}catch(e){console.error('aff-libre',e)}return ch}
const orig=loadFile;
loadFile=function(slot){const r=orig.apply(this,arguments);if(slot==='cal')todo();return r};
window.AFFLIBRE={version:'v239',w,completa};
todo();
})();
