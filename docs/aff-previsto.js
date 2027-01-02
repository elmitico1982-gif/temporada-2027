/* aff-previsto.js · v288 · Lo PREVISTO sale del Planificador en toda la app; lo HECHO, siempre de Intervals.
   Da una vista del calendario (misma forma que UP.cal: plan y ev) para quien enseña o calcula con sesiones previstas: Nutrición, Inicio, Calendario, proyección…
   No modifica UP.cal: la revisión semanal, la simulación y el envío a Intervals siguen leyendo los eventos tal cual.
   Alcance: de hoy en adelante y dentro del ciclo vigente. Fuera de él, días con prueba y lo ya hecho hoy: Intervals.
   Reglas (aprobadas el 02-01-2027):
   1. Cada sesión del Planificador se enlaza con su evento por contenido, día y día original. Si coinciden, se usan los datos de Intervals (cifras iguales), en el día del Planificador.
   2. Si el contenido es otro (Z2, acortada, vuelta…), mandan los datos del Planificador.
   3. Un evento que no corresponde a ninguna sesión del Planificador se mantiene y cuenta.
   4. El evento de una sesión cancelada se queda en su día (cada pantalla lo trata como cancelado), salvo que ese día haya otra sesión del mismo tipo.
   API: window.AFFPREV { cal(), manda(fecha), info(), olvida(), version } */
(function(){try{
'use strict';
if(window.AFFPREV)return;
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const FZ=/fuerza|gimnasio|strength|gym/i;
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const ZM={Z1:[45,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,150]};
const zDe=z=>{const k=String(z||'').match(/Z[1-7]/g);if(!k)return null;return zOf(Math.round((Math.min(...k.map(q=>ZM[q][0]))+Math.max(...k.map(q=>ZM[q][1])))/2))};
const lin=t=>(Array.isArray(t)?t:String(t||'').split(/\r?\n/)).map(x=>String(x).replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean);
const letra=n=>{const m=/(?:sesi[oó]n\s*|fuerza\s*[·:-]?\s*)([ABC])\b/i.exec(String(n||''));return m?m[1].toUpperCase():''};
/* minutos de Z3 o más: distingue una sesión con intervalos de un rodaje */
const alta=bl=>(bl||[]).reduce((t,b)=>t+(b.libre||Math.max(+b.z||0,+b.z2||0)>=3?+b.s||0:0),0)/60;
const real=s=>!!s&&Number(s.hours)>0&&!['event','descanso'].includes(s.priority);
const tyS=s=>s.priority==='fuerza'?'fuerza':'bici';
function ciclo(){try{const st=window.AFFP&&AFFP.getState&&AFFP.getState(),c=st&&st.generated;return c&&Array.isArray(c.weeks)&&c.weeks.length&&c.start===st.start?c:null}catch(e){return null}}

/* diferencia de contenido entre la sesión y su evento (0 = iguales) */
function dif(x,r){
 const a=x.seg,b=+r.s||0,dd=a>0&&b>0?Math.abs(a-b)/Math.max(a,b):1;
 if(x.ty==='fuerza'){const p=letra(x.n),q=letra(r.n);return dd+(p&&q&&p!==q?.3:0)}
 const A=alta(x.bl),B=r.p&&r.p.bl&&r.p.bl.length?alta(r.p.bl):null,t=x.tss>0&&+r.tss>0?Math.abs(x.tss-r.tss)/Math.max(x.tss,+r.tss):0;
 return dd+(B==null?0:Math.abs(A-B)/60)+t*.5}
function igual(x,r){
 const a=x.seg,b=+r.s||0;if(!(a>0&&b>0)||Math.abs(a-b)/Math.max(a,b)>.05)return false;
 if(x.ty==='fuerza'){const p=letra(x.n),q=letra(r.n);return!(p&&q&&p!==q)}
 const ps=r.p&&r.p.ps;if(ps&&ps.length&&lin(ps).join('\n')===x.ps.join('\n'))return true;
 if(r.p&&r.p.bl&&r.p.bl.length&&Math.abs(alta(x.bl)-alta(r.p.bl))>4)return false;
 return!(x.tss>0&&+r.tss>0)||Math.abs(x.tss-r.tss)/Math.max(x.tss,+r.tss)<=.12}

function construye(){
 const C=(typeof UP!=='undefined'&&UP&&UP.cal)||null;if(!C)return null;
 const base={plan:C.plan||[],ev:C.ev||[],on:false,desde:null,hasta:null,no:new Set(),info:[]};
 const c=ciclo();if(!c||!window.AFFENVIO||!AFFENVIO.desdeCiclo)return base;
 const td=hoy(),fin=c.end||c.weeks[c.weeks.length-1].days.slice(-1)[0].date,desde=td>c.start?td:c.start;if(fin<desde)return base;
 const no=new Set(),porId=new Map();c.weeks.forEach((w,wi)=>(w.days||[]).forEach(d=>{if(d.eventInfo||[d.session,d.secondarySession].some(s=>s&&s.priority==='event'))no.add(d.date);[d.session,d.secondarySession].forEach(s=>{if(s&&s.hyId)porId.set(s.hyId,{s,wi})})}));
 const hecha={};(C.act||[]).forEach(a=>{if(a&&a.d===td)hecha[String(a.ty||'bici').toLowerCase()]=1});
 const dentro=(d,ty)=>d>=desde&&d<=fin&&!no.has(d)&&!(d===td&&hecha[ty]);
 const semDe=d=>c.weeks.findIndex(w=>w.days&&w.days.length&&w.days[0].date<=d&&d<=w.days[w.days.length-1].date);
 /* eventos pendientes de Intervals: la fila de «plan» y la de «ev» son el mismo evento */
 const raws=[],evU=new Set(),EV=C.ev||[];
 (C.plan||[]).forEach(p=>{if(!p)return;const e=EV.find(x=>x&&!evU.has(x)&&!x.pa&&x.d===p.d&&(x.n===p.n||x.n===String(p.n||'').slice(0,60))&&Math.abs((+x.s||0)-(+p.s||0))<60)||null,ty=e?e.ty:FZ.test(p.n||'')?'fuerza':'bici';
  if(!dentro(p.d,ty))return;if(e)evU.add(e);raws.push({p,e,ty,d:p.d,n:p.n,s:p.s,tss:p.tss})});
 EV.forEach(e=>{if(e&&!e.pa&&!evU.has(e)&&dentro(e.d,e.ty)){evU.add(e);raws.push({p:null,e,ty:e.ty,d:e.d,n:e.n,s:e.s,tss:e.tss})}});
 /* sesiones del Planificador: las vivas, tal como se enviarían, y las canceladas */
 const D=c.weeks.flatMap(w=>w.hyDisc||[]).filter(e=>e&&e.s),S=[];
 AFFENVIO.desdeCiclo(c,desde).items.forEach(it=>{if(it.clase!=='sesion'||no.has(it.fecha)||it.fecha>fin)return;
  const q=porId.get(it.hyId)||{},s=q.s||{},dias=new Set([it.fecha]);if(s.hyFrom)dias.add(s.hyFrom);D.forEach(e=>{if(e.subId&&e.subId===it.hyId){dias.add(e.from);if(e.at)dias.add(e.at)}});
  const bl=it.tipo==='fuerza'?[]:(s.steps||[]).map(x=>({s:Math.round((+x.min||0)*60),z:zDe(x.zone),z2:null})).filter(b=>b.s>0&&b.z);
  /* hecha: hoy ya hay una actividad de ese tipo. Solo sirve para retirar su evento si seguía en otro día */
  S.push({viva:1,hecha:it.fecha===td&&!!hecha[it.tipo],d:it.fecha,ty:it.tipo,n:it.nombre,seg:it.seg,tss:it.tipo==='fuerza'?null:it.tss,h:it.hora,bl,ps:lin(it.envio.description),dias,wi:q.wi,id:it.hyId})});
 const subs=new Set(D.map(e=>e.subId).filter(Boolean));
 D.forEach(e=>{if(!real(e.s)||(e.subId&&porId.has(e.subId))||subs.has(e.s.hyId))return;const z=e.subId&&D.find(x=>x.s.hyId===e.subId);
  S.push({viva:0,d:(z&&(z.at||z.from))||e.at||e.from,ty:tyS(e.s),n:e.s.type,seg:Math.round(Number(e.s.hours)*3600),tss:tyS(e.s)==='fuerza'?null:Number(e.s.estimatedTss)||null,bl:(e.s.steps||[]).map(x=>({s:Math.round((+x.min||0)*60),z:zDe(x.zone)})),ps:[],dias:new Set([e.from,e.at,z&&z.from,z&&z.at].filter(Boolean)),wi:semDe(e.from),id:e.s.hyId})});
 const P=[];S.forEach((x,i)=>raws.forEach((r,j)=>{if(x.ty!==r.ty)return;const k=dif(x,r),cerca=x.dias.has(r.d);
  const eq=igual(x,r);if(!cerca&&!(x.viva&&!x.hecha&&x.wi===semDe(r.d)&&eq))return;
  P.push({i,j,c:k+(eq?0:.5)+(r.d===x.d?0:cerca?.08:.3)+(x.viva?0:.01)})}));
 P.sort((a,b)=>a.c-b.c);const deS=new Map(),deR=new Map();P.forEach(q=>{if(deS.has(q.i)||deR.has(q.j))return;deS.set(q.i,q.j);deR.set(q.j,q.i)});
 const quitaP=new Set(),quitaE=new Set(),plan=[],ev=[],info=[];
 const fuera=r=>{if(r.p)quitaP.add(r.p);if(r.e)quitaE.add(r.e)};
 S.forEach((x,i)=>{if(!x.viva)return;const r=deS.has(i)?raws[deS.get(i)]:null;
  if(x.hecha){if(r)fuera(r);return}
  if(r&&igual(x,r)){
   if(r.d===x.d){info.push([x.d,x.ty,'igual']);return}
   fuera(r);if(r.p)plan.push(Object.assign({},r.p,{d:x.d}));
   ev.push(Object.assign({},r.e||{n:r.n,s:r.s,tss:r.tss,iff:r.p&&r.p.iff,nt:0,pa:0,ac:null},{d:x.d,ty:x.ty,h:x.h||null}));info.push([x.d,x.ty,'movida desde '+r.d]);return}
  if(r)fuera(r);
  const f=x.tss>0&&x.seg>0?Math.round(Math.sqrt(x.tss*36/x.seg)*100)/100:null,n=x.n;
  const p={d:x.d,n,s:x.seg,iff:f,tss:x.tss,bl:x.bl,ps:x.ps,ty:x.ty,pv:1};if(x.ty==='bici'&&window.AFFLIBRE&&AFFLIBRE.completa)try{AFFLIBRE.completa(p)}catch(e){}
  plan.push(p);ev.push({d:x.d,n,s:x.seg,tss:x.tss,iff:f,h:x.h||null,ty:x.ty,nt:0,pa:0,ac:null,pv:1});info.push([x.d,x.ty,r?'modificada':'sin evento en Intervals'])});
 const vivo=new Set(S.filter(x=>x.viva).map(x=>x.d+x.ty));
 raws.forEach((r,j)=>{if(deR.has(j)){if(!S[deR.get(j)].viva){if(vivo.has(r.d+r.ty))fuera(r);info.push([r.d,r.ty,'cancelada'])}}else info.push([r.d,r.ty,'solo en Intervals'])});
 const ord=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0;
 return{plan:(C.plan||[]).filter(p=>!quitaP.has(p)).concat(plan).sort(ord),ev:EV.filter(e=>!quitaE.has(e)).concat(ev).sort(ord),on:true,desde,hasta:fin,no,hecha,td,info}}

/* la vista vale solo dentro de la misma tarea: nunca queda vieja */
let memo=null;
function olvida(){memo=null}
function vista(){if(memo)return memo;let v=null;try{v=construye()}catch(e){console.error('AFFPREV',e);const C=UP.cal||{};v={plan:C.plan||[],ev:C.ev||[],on:false,info:[]}}
 memo=v;if(v)Promise.resolve().then(olvida);return v}
function cal(){const C=(typeof UP!=='undefined'&&UP&&UP.cal)||null;if(!C)return C;const v=vista();return v?Object.assign({},C,{plan:v.plan,ev:v.ev}):C}
/* ¿la bici de ese día la decide el Planificador? */
function manda(d){const v=vista();return!!(v&&v.on&&d>=v.desde&&d<=v.hasta&&!v.no.has(d)&&!(d===v.td&&v.hecha.bici))}
window.AFFPREV={cal,manda,info:()=>{const v=vista();return v?v.info:[]},olvida,version:'v288'};

/* al cambiar el Planificador, los turnos o los datos: Nutrición e Inicio se rehacen (escuchan «fz-log») */
let t=0;const avisa=ms=>{olvida();clearTimeout(t);t=setTimeout(()=>{olvida();try{document.dispatchEvent(new Event('fz-log'))}catch(e){}},ms)};
['aff-horas','aff-turnos','aff-datos'].forEach(n=>document.addEventListener(n,()=>avisa(120)));
avisa(0);
}catch(e){console.error('AFFPREV (aff-previsto.js)',e)}})();
