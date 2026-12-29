/* AFF · aff-pruebas.js (v255) · Duración y carga estimada de cada prueba
   Una sola estimación para toda la web. Solo lectura: no guarda nada ni escribe en Intervals. Lo usa Nutrición (aff-nutricion.js).
   DURACIÓN, por este orden: 1) «Duración prevista» de la ficha de la prueba; 2) tiempo de Pacing (GPX, en movimiento);
     3) (km + desnivel/100) / 28. El 28 sale de las previsiones del usuario para las etapas de Pirineos 2027, no de tiempos reales.
   IF: el de Pacing si hay GPX; si no, 0,80 hasta 2 h y 0,02 menos por hora, con tope de 0,75 (2-3 etapas) o 0,70 (4 o más). HIPÓTESIS sin calibrar con carreras.
   TSS = h × IF² × 100. kJ = FTP × IF ÷ 1,10 × h × 3,6 (1,10 = potencia normalizada ÷ media, hipótesis); con GPX, la potencia media de Pacing.
   Todo son estimaciones: con la salida hecha mandan sus datos.
   API: window.AFFPRU { etapa(prueba, nEtapas, durBloque) → {h, src:'prevista'|'pacing'|'estimada', if, w, tss, kj, gpx} | null, carga(h, nEtapas, gpx), firma(), version } */
(function(){
if(window.AFFPRU)return;
const VEL=28,VI=1.10,IF0=.80,PASO=.02,IFMIN=.55;
const U=()=>{try{return typeof UP!=='undefined'&&UP?UP:{}}catch(e){return{}}};
const num=v=>{const n=parseFloat(String(v==null?'':v).replace(',','.'));return n>0&&isFinite(n)?n:0};
const ftp=()=>{try{if(typeof ftpN==='function'){const v=ftpN();if(v>0)return v}}catch(e){}return 297};
/* «112 km · 2.400 m» (formato de la web, miles con punto y decimales con coma) */
const cifra=(s,re)=>{const m=String(s||'').match(re);if(!m)return 0;const v=Number(m[1].replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return v>0?v:0};
const km=s=>cifra(s,/([\d.,]+)\s*km/i),des=s=>cifra(s,/([\d.,]+)\s*m(?![a-z])/i);
const tope=n=>n>=4?.70:n>=2?.75:1;
/* gpx = {if, w} de Pacing o null */
function carga(h,n,gpx){
 h=num(h);if(!h)return null;
 const f=gpx&&gpx.if>0?gpx.if:Math.max(IFMIN,Math.min(tope(+n||1),IF0-PASO*Math.max(0,h-2))),w=gpx&&gpx.w>0?gpx.w:ftp()*f/VI;
 return{h,if:Math.round(f*1000)/1000,w:Math.round(w),tss:Math.round(h*f*f*100),kj:Math.round(w*h*3.6)}}
/* firma ligera del GPX y los ajustes de Pacing: el cálculo solo se repite si cambian */
const MEMO={};
function sigG(k){
 const p=U().pacing||{},r=(p.rt||{})[k];if(!r)return'';
 let kg='';try{kg=(p.par&&p.par.kg)||(U().bie||[]).filter(x=>x&&x.w!=null).slice(-7).map(x=>x.d+x.w).join()}catch(e){}
 return JSON.stringify([r.len,(r.h||[]).length,(r.h||[]).reduce((a,x)=>a+(+x||0),0),r.cl||0,p.par||0,ftp(),kg])}
function pacing(k){
 const s=sigG(k);if(!s||!window.AFFPACE||!AFFPACE.stageData)return null;
 if(!MEMO[k]||MEMO[k].s!==s){let v=null;
  try{const d=AFFPACE.stageData(k),R=d&&d.R;if(R&&R.T>0&&R.kJ>0)v={h:R.T/3600,if:R.IF,w:R.kJ*1000/R.T}}catch(e){console.error('AFFPRU pacing',e)}
  MEMO[k]={s,v}}
 return MEMO[k].v}
/* prueba = [nombre, fecha, «km · m», prioridad] (aff-core) o {name, date, detail, durationHours} (Planificador) */
function etapa(e,n,durBloque){
 if(!e)return null;
 const a=Array.isArray(e)?e:[e.name,e.date,e.detail||'',e.priority];let k='';
 try{k=competitionEventKey(a)}catch(x){return null}
 const g=pacing(k),det=((U().eventDetails||{})[k]||{}).durationHours;
 let h=num(det)||num(e.durationHours)||num(durBloque),src='prevista';
 if(!h&&g){h=g.h;src='pacing'}
 if(!h){const q=km(a[2]);if(q){h=(q+des(a[2])/100)/VEL;h=Math.max(.25,Math.round(h*4)/4);src='estimada'}}
 const c=carga(h,n,g);return c?Object.assign(c,{src,gpx:g?{if:g.if,w:g.w}:null}):null}
/* cambia si cambia algo que altere las estimaciones (para no repetir cálculos en Nutrición) */
function firma(){try{return ftp()+'|'+Object.keys((U().pacing||{}).rt||{}).map(k=>k+sigG(k)).join()+'|'+!!window.AFFPACE}catch(e){return''}}
window.AFFPRU={version:'v255',etapa,carga,firma};
/* si se crea, cambia o borra una prueba (o su GPX), Nutrición rehace los días automáticos afectados */
let last=null;
const ver=()=>{const u=U();try{return JSON.stringify([u.ev,u.competitions,u.eventCompetition,u.eventDetails,u.hiddenEventKeys])+firma()}catch(e){return''}};
const mira=()=>setTimeout(()=>{const v=ver();if(v===last)return;last=v;try{if(window.NUT&&NUT.refresh)NUT.refresh()}catch(e){}},0);
window.addEventListener('load',()=>{last=ver();
 const o=window.season;if(typeof o==='function')window.season=function(){const r=o.apply(this,arguments);mira();return r};
 document.addEventListener('aff-view',mira)});
})();
