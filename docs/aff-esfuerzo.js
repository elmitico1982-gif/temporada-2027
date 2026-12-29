/* AFF · aff-esfuerzo.js (v237, M3) — RPE esperado frente a real. SOLO LECTURA: no guarda nada ni toca el plan ni la Preparación diaria.
   Lee datos/calendario.json (rpe, if, segundos, zonas_pot, fc_media, pot_norm). El RPE llega de Intervals.
   Pone una línea al final de «Hecho hoy» (Inicio, a través de aff-inicio.js) y una tarjeta en Temporada › Análisis › Rendimiento.
   Marcha atrás: quitar aff-esfuerzo.js y .css de index.html (aff-inicio.js sin este módulo no pinta la línea).
   API: AFFESF = { version, cfg, calcular(actividades, desde), inicio(sesión, fecha), datos(), cargar, render } */
(function(){try{
if(window.AFFESF)return;
/* Umbrales: criterio propio, sin validar. Revisar tras uno o dos ciclos. */
const CFG={ZMIN:.20,IF:.04,DUR:.30,MIN:3,SENAL:2,ULT:5};
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>typeof v==='number'&&isFinite(v);
const med=a=>{const v=a.filter(num).sort((x,y)=>x-y),n=v.length;return n?(n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2):null};
const F=x=>num(x)?x.toLocaleString('es-ES',{maximumFractionDigits:1}):'—';
const E=x=>num(x)?String(Math.round(x)):'—';
const fecha=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','');
const corta=d=>+d.slice(8)+'/'+(+d.slice(5,7));
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];
const ETQ={dura:['Más dura de lo normal','más dura'],facil:['Más fácil de lo normal','más fácil'],normal:['Normal','normal']};

/* ---------- cálculo ---------- */
const calidad=a=>Array.isArray(a.zonas_pot)&&a.zonas_pot.length>=7&&a.segundos>0?a.zonas_pot.slice(3,7).reduce((s,x)=>s+(+x||0),0)/a.segundos>=CFG.ZMIN:null;
/* Cada salida de bici, en orden, con su resultado. motivo: 'rpe' (sin RPE), 'datos' (sin IF, duración o zonas), 'pocas' (menos de 3 parecidas). */
function calcular(acts,desde){
 const B=(Array.isArray(acts)?acts:[]).filter(a=>a&&a.tipo==='bici'&&/^\d{4}-\d\d-\d\d$/.test(a.fecha||'')&&(!desde||a.fecha>=desde))
  .map((a,i)=>({a,i})).sort((x,y)=>x.a.fecha<y.a.fecha?-1:x.a.fecha>y.a.fecha?1:String(x.a.hora||'').localeCompare(String(y.a.hora||''))||x.i-y.i).map(x=>x.a);
 const prev=[];
 return B.map(a=>{
  const rpe=num(a.rpe)&&a.rpe>0?a.rpe:null,q=calidad(a),apta=num(a.if)&&a.if>0&&a.segundos>0&&q!=null;
  const o={fecha:a.fecha,nombre:String(a.nombre||''),s:a.segundos,rpe,fc:num(a.fc_media)?a.fc_media:null,np:num(a.pot_norm)?a.pot_norm:null,calidad:q,motivo:null};
  const P=apta?prev.filter(x=>x.q===q&&Math.round(Math.abs(x.if-a.if)*1000)<=Math.round(CFG.IF*1000)&&Math.abs(x.s/a.segundos-1)<=CFG.DUR+1e-9):[];
  if(rpe==null)o.motivo='rpe';else if(!apta)o.motivo='datos';else if(P.length<CFG.MIN)o.motivo='pocas';
  else{o.esp=med(P.map(x=>x.rpe));o.dif=rpe-o.esp;o.senal=o.dif>=CFG.SENAL?'dura':o.dif<=-CFG.SENAL?'facil':'normal';
   o.fcP=med(P.map(x=>x.fc));o.npP=med(P.map(x=>x.np));o.con=P.map(x=>x.fecha)}
  if(rpe!=null&&apta)prev.push({fecha:a.fecha,q,if:a.if,s:a.segundos,rpe,fc:o.fc,np:o.np});
  return o})}

/* ---------- datos ---------- */
let L=null,ERR=false,pidiendo=null,ultima=0,abierta=-1,CACHE='';
const desde=()=>{try{return typeof SEASON0==='string'?SEASON0:''}catch(e){return''}};
function cargar(){
 if(!/^https?:$/.test(location.protocol))return Promise.resolve();
 if(pidiendo)return pidiendo;
 pidiendo=fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(j&&Array.isArray(j.actividades)){L=calcular(j.actividades,desde());ERR=false}else ERR=true})
  .catch(()=>{ERR=true})
  .then(()=>{pidiendo=null;ultima=Date.now();render();
   const p=$('p9');if(p&&!p.classList.contains('hidden')&&window.AFFINI)AFFINI.render()});
 return pidiendo}

/* ---------- Inicio: una línea ---------- */
/* s = sesión hecha de aff-inicio.js ({a:{n,s}}), td = su fecha. Si no se puede comparar, no sale nada. */
function inicio(s,td){
 if(!L||!s||!s.a)return'';
 const C=L.filter(o=>o.fecha===td&&Math.abs(o.s-(+s.a.s||0))<=1),o=C.find(x=>x.nombre===s.a.n)||C[0];
 if(!o||!o.senal)return'';
 return'<button type="button" class="esf-l" data-esf="ir"><span>Esfuerzo '+F(o.rpe)+'</span><span class="esf-chip esf-'+o.senal+'">'+ETQ[o.senal][0]+'</span></button>'}

/* ---------- Análisis: tarjeta ---------- */
const pos=v=>Math.max(0,Math.min(10,v))*10;
function fila(o,i){
 const ab=abierta===i,dif=(o.dif>0?'+':o.dif<0?'−':'')+F(Math.abs(o.dif));
 return'<button type="button" class="esf-f esf-'+o.senal+'" data-esf="fila" data-i="'+i+'" aria-expanded="'+ab+'" aria-label="'+esc(fecha(o.fecha)+': RPE '+F(o.rpe)+', esperado '+F(o.esp)+', '+ETQ[o.senal][0])+'">'
  +'<span>'+fecha(o.fecha)+'</span><span class="esf-b" aria-hidden="true"><span><i class="esf-e" style="left:'+pos(o.esp)+'%"></i><i class="esf-r" style="left:'+pos(o.rpe)+'%"></i></span></span><span class="esf-t">'+F(o.rpe)+' · '+ETQ[o.senal][1]+'</span></button>'
  +(ab?'<div class="esf-d"><p class="esf-n">'+esc(o.nombre)+'</p>'
    +'<div class="esf-2"><div><small>RPE real</small><b>'+F(o.rpe)+'</b></div><div><small>RPE esperado</small><b>'+F(o.esp)+'</b></div></div>'
    +'<p class="esf-av esf-'+o.senal+'">'+ETQ[o.senal][0]+(o.dif?' ('+dif+')':'')+'</p>'
    +'<dl><div><dt>Pulso medio</dt><dd>'+E(o.fc)+' · en las parecidas, '+E(o.fcP)+'</dd></div>'
    +'<div><dt>Potencia NP</dt><dd>'+E(o.np)+' W · en las parecidas, '+E(o.npP)+'</dd></div>'
    +'<div><dt>Comparada con</dt><dd>'+lista(o.con.map(corta))+'</dd></div></dl></div>':'')}
function fechas(t,a){
 if(!a.length)return'';
 const mismo=a.every(o=>o.fecha.slice(0,7)===a[0].fecha.slice(0,7)),u=[...new Set(a.map(o=>o.fecha))];
 const txt=mismo?lista(u.map(d=>String(+d.slice(8))))+' '+fecha(u[0]).split(' ')[1]:lista(u.map(fecha));
 return'<div class="esf-s"><span>'+t+'</span><span>'+txt+'</span></div>'}
function cuerpo(){
 const h='<div class="an-h"><h2>Esfuerzo: esperado y real</h2></div>';
 if(!L)return h+'<p class="an-n">'+(ERR?'Sin datos: no se ha podido leer datos/calendario.json.':'Cargando…')+'</p>';
 const C=L.filter(o=>o.senal),U=C.slice(-CFG.ULT).reverse(),ini=U.length?U[U.length-1].fecha:'';
 /* salidas sin comparación desde la más antigua que se ve; si no hay ninguna comparable, las 5 últimas */
 let N=L.filter(o=>!o.senal&&o.fecha>=ini);if(!U.length)N=N.slice(-CFG.ULT);
 const sin=fechas('Sin salidas parecidas suficientes',N.filter(o=>o.motivo==='pocas'))+fechas('Sin RPE',N.filter(o=>o.motivo==='rpe'))+fechas('Sin potencia',N.filter(o=>o.motivo==='datos'));
 if(!U.length)return h+'<p class="an-n">Todavía no hay ninguna salida con '+CFG.MIN+' parecidas anteriores.</p>'+sin;
 const enc=U.filter(o=>o.dif>0).length;
 return h+'<p class="an-n">'+(U.length===1?'Última salida comparable':'Últimas '+U.length+' salidas comparables')+'</p>'
  +'<p class="esf-k">'+enc+' de '+U.length+' por encima de lo esperado</p>'
  +'<p class="esf-ley"><span><i class="esf-e"></i>Esperado</span><span><i class="esf-r"></i>Real</span><span>RPE de 0 a 10</span></p>'
  +'<div>'+U.map(fila).join('')+'</div>'+sin
  +'<p class="an-n">Esperado: mediana del RPE de salidas anteriores parecidas en tipo, intensidad y duración. No descuenta calor, terreno ni sueño.</p>'}
function render(){
 const p=$('p6');if(!p)return;
 let e=$('anEsf');if(!e){e=document.createElement('div');e.id='anEsf';e.className='an-r card an-card';p.appendChild(e);CACHE=''}
 const h=cuerpo();if(h===CACHE)return;
 const a=document.activeElement,i=a&&e.contains(a)?a.dataset.i:null;
 e.innerHTML=CACHE=h;
 if(i!=null){const b=e.querySelector('[data-i="'+i+'"]');if(b)b.focus({preventScroll:true})}}

document.addEventListener('click',ev=>{
 const b=ev.target.closest&&ev.target.closest('[data-esf]');if(!b)return;
 if(b.dataset.esf==='fila'){const i=+b.dataset.i;abierta=abierta===i?-1:i;render();return}
 if(window.AFFNAV){AFFNAV.go(6,'rend');setTimeout(()=>{const e=$('anEsf');if(e)e.scrollIntoView({block:'start'})},200)}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ultima>12e4)cargar()});
window.AFFESF={version:'v237',cfg:CFG,calcular,inicio,datos:()=>L,cargar,render};
document.addEventListener('aff-directo',cargar); /* v249: lectura directa de Intervals */
render();cargar();
}catch(e){try{console.error('Esfuerzo (aff-esfuerzo.js)',e)}catch(x){}}})();
