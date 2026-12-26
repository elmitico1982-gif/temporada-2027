/* AFF · v212 · Días libres seguidos (cola nº 9). Calendario › Turnos.
   Dice con antelación si los turnos dejan sitio para los bloques de días libres que el Planificador busca antes del objetivo A.
   SOLO LECTURA: no coloca sesiones, no cambia turnos ni plan, no guarda nada y no escribe en Intervals.
   Lee: AFFTURN.get (turnos), AFFP.huecos() (ventanas y duraciones del Planificador), AFFP.planningCompetitionBlocks() (objetivo y pruebas),
   AFFP.phaseForWeek() (fase y perfil) y AFFP.getState() (ciclo generado). No toca aff-core.js ni el motor (ENGINE 53).
   Criterio de cada día del bloque: turno L; no tras noche; fuera de descarga, de puesta a punto y de los días excluidos por pruebas
   (copia del criterio usable() del Planificador: ni el día de una prueba ni los 2 siguientes, ni la víspera de una A o B).
   El bloque empieza dentro de la ventana y puede acabar después. Las horas no se comprueban: cada L cuenta como día entero.
   API: window.AFFHUECOS {modelo(hoy), campana(hoy), render}. */
(function(){try{
if(typeof window.alerts!=='function'||!window.AFFP||!AFFP.huecos||!window.AFFTURN)return;
const DAY=864e5,AVISO=56,MARGEN=5;
const u=d=>Date.parse(d+'T00:00:00Z');
const plus=(d,n)=>new Date(u(d)+n*DAY).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((u(b)-u(a))/DAY);
const mod=(n,m)=>((n%m)+m)%m;
const hoyISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(d,o)=>new Date(u(d)).toLocaleDateString('es-ES',Object.assign({timeZone:'UTC'},o));
const mes=d=>fmt(d,{month:'short'}).replace('.','');
const dm=d=>(+d.slice(8))+' '+mes(d);
const rango=(a,b,sep)=>a===b?dm(a):a.slice(0,7)===b.slice(0,7)?(+a.slice(8))+(sep||'–')+dm(b):dm(a)+(sep||' – ')+dm(b);
const sem=d=>fmt(d,{weekday:'short'}).replace('.','');
const dias=(a,n)=>{const b=plus(a,n-1);return sem(a)+' '+(a.slice(0,7)===b.slice(0,7)?+a.slice(8):dm(a))+' – '+sem(b)+' '+dm(b)};

function modelo(hoy){
 hoy=hoy||hoyISO();
 const bl=AFFP.planningCompetitionBlocks();
 const goal=bl.filter(b=>String(b.priority).toUpperCase()==='A'&&b.start>hoy).sort((a,b)=>a.start.localeCompare(b.start))[0];
 if(!goal)return{aplica:false,titulo:'Bloques de días libres',motivo:'No hay un objetivo A por delante. Añádelo en Temporada › Objetivos.'};
 const st=AFFP.getState()||{},focus=st.focus||'base';
 const fase=ws=>AFFP.phaseForWeek({start:ws,focus,phase:'auto'},null,0);
 const titulo='Bloques antes de '+goal.name,lunes=d=>plus(d,-mod(new Date(u(d)).getUTCDay()-1,7));
 const gp=(fase(lunes(goal.start)).demandProfile)||{};
 if(!(gp.maxRun>=2))return{aplica:false,titulo,motivo:(goal.stages.length>1?'Sin etapas en días seguidos':'Con una sola etapa')+' el Planificador no pone bloques.'};
 if(gp.profile!=='alta-montana')return{aplica:false,titulo,motivo:'El Planificador solo pone bloques en objetivos de alta montaña.'};

 /* ciclo: el generado; si no cubre la fecha, se prevén descargas contando ciclos de 28 días desde él */
 const gen=st.generated&&st.generated.start?st.generated:null,prev=st.previousCycle&&st.previousCycle.start?st.previousCycle:null;
 const base=gen||prev,anchor=base?base.start:null;
 const cubierto=d=>[gen,prev].some(c=>c&&d>=c.start&&d<=(c.end||plus(c.start,27)));
 const descarga=d=>!!anchor&&mod(diff(anchor,d),28)>=21;
 const ciclo=d=>anchor?Math.floor(diff(anchor,d)/28):0;
 const semana=d=>anchor?plus(anchor,Math.floor(diff(anchor,d)/7)*7):lunes(d);
 const fc={},faseDe=d=>{const w=semana(d);return fc[w]||(fc[w]=fase(w))};

 const ev={};bl.forEach(b=>b.stages.forEach(s=>{ev[s.date]={name:b.name,prio:String(b.priority||'C').toUpperCase()}}));
 /* motivo de calendario por el que un día no vale (null si vale) */
 const fuera=d=>{
  for(let k=0;k<3;k++){const e=ev[plus(d,-k)];if(e)return e.name}
  const m=ev[plus(d,1)];if(m&&(m.prio==='A'||m.prio==='B'))return 'víspera de '+m.name;
  if(descarga(d))return cubierto(d)?'descarga':'descarga prevista';
  const f=faseDe(d);
  if(f.gk==='taper'||f.gk==='competition')return 'puesta a punto';
  if(!f.focusBlock||f.focusBlock.start!==goal.start||(f.gk!=='development'&&f.gk!=='specific'))return 'fuera de preparación';
  return null};
 /* 1 vale · 0 no vale · [día sin registrar] */
 const dia=d=>{if(fuera(d))return 0;const c=AFFTURN.get(d);if(!c)return[d];if(c!=='D')return 0;const p=AFFTURN.get(plus(d,-1));if(!p)return[plus(d,-1)];return p==='N'?0:1};
 const run=(s,n)=>{let faltan=[];for(let i=0;i<n;i++){const x=dia(plus(s,i));if(x===0)return null;if(x!==1)faltan.push(x[0])}return faltan};

 const H=AFFP.huecos(),idx=gp.maxRun>=4?2:gp.maxRun===3?1:0;
 const slots=H.slots.filter(s=>!(s.normal&&s.pair&&s.id==='C')).map(s=>{
  const len=s.len[idx],lens=[...new Set(s.opts.map(o=>Math.min(len,o.h.length)))].sort((a,b)=>b-a),min=lens[lens.length-1];
  const win=Array.from({length:s.hi-s.lo+1},(_,k)=>plus(goal.start,-(s.hi-k)));
  const carga=x=>Array.from({length:min},(_,k)=>k).every(k=>!descarga(plus(x,k)));
  const movido=!win.some(carga);let starts=win;
  if(movido){starts=[];for(let k=1;k<=H.desplaza;k++)[plus(win[0],-k),plus(win[win.length-1],k)].forEach(x=>{if(diff(x,goal.start)>=H.minDtg&&carga(x))starts.push(x)})}
  return{id:s.id,lo:s.lo,hi:s.hi,len,lens,win,starts,movido,pareja:!!s.pair,ciclos:new Set(win.concat(starts).map(ciclo))};
 });
 /* como el Planificador: si la descarga obliga a mover un hueco, en ese ciclo cambia la prioridad y los bloques van separados 5 días */
 const conMov=s=>slots.some(m=>m.movido&&[...m.ciclos].some(c=>s.ciclos.has(c)));
 const orden=slots.some(s=>s.movido)?slots.slice().sort((a,b)=>H.prio.indexOf(a.id)-H.prio.indexOf(b.id)):slots;
 const puestos=[];
 orden.forEach(s=>{
  const libre=(x,n)=>!conMov(s)||puestos.every(p=>diff(p.b,x)>=MARGEN||diff(plus(x,n-1),p.a)>=MARGEN);
  const starts=s.starts.filter(x=>x>=hoy);
  /* en la pareja el Planificador prefiere el arranque que deja un día para la calidad ≥ 48 h antes, en la misma semana */
  const calidad=x=>{const w=semana(x),ult=puestos.filter(p=>ciclo(p.a)===ciclo(x)).pop();for(let d=w;diff(d,x)>=2;d=plus(d,1)){
    const trasNoche=AFFTURN.get(plus(d,-1))==='N'&&AFFTURN.get(d)!=='N';if(!trasNoche&&!ev[d]&&(!ult||diff(ult.b,d)>=MARGEN))return true}return false};
  const hallar=n=>{const v=starts.filter(x=>{const r=run(x,n);return r&&!r.length&&libre(x,n)});return(s.pareja&&v.find(calidad))||v[0]||null};
  const posibles=n=>{const f=[];starts.forEach(x=>{const r=run(x,n);if(r&&r.length&&libre(x,n))f.push(...r)});return f.sort()};
  const n=s.len,cortas=s.lens.slice(1);
  const corta=()=>{for(const k of cortas){const x=hallar(k);if(x)return{k,x}}return null};
  const ultimo=(s.starts.length?s.starts:s.win).slice().sort().pop();
  let r;
  if(ultimo<hoy)r={estado:'pasada'};
  else{const full=hallar(n);
   if(full)r={estado:'cabe',k:n,x:full};
   else{const pn=posibles(n),c=corta();
    if(pn.length)r={estado:'faltan',faltan:pn,ya:c};
    else if(c)r={estado:'corta',k:c.k,x:c.x};
    else{let pc=[];for(const k of cortas){pc=posibles(k);if(pc.length)break}
     r=pc.length?{estado:'faltan',faltan:pc,ya:null}:{estado:'no'}}}}
  if(r.x)puestos.push({a:r.x,b:plus(r.x,r.k-1)});
  /* días del tramo que no cuentan, agrupados por motivo */
  const fin=plus(s.win[s.win.length-1],n-1),grupos=[];
  for(let d=s.win[0];d<=fin;d=plus(d,1)){const m=fuera(d);if(!m)continue;const g=grupos[grupos.length-1];if(g&&g.m===m&&plus(g.b,1)===d)g.b=d;else grupos.push({m,a:d,b:d})}
  const aviso=plus(s.win[0],-AVISO);
  Object.assign(s,r,{aviso,activo:hoy>=aviso&&r.estado!=='pasada',grupos,desde:s.win[0],hasta:s.win[s.win.length-1]});
 });
 return{aplica:true,titulo,hoy,quedan:diff(hoy,goal.start),sinCiclo:!anchor,previstas:!!anchor&&slots.some(s=>!cubierto(s.desde)||!cubierto(plus(s.hasta,s.len-1))),slots};
}

const etiqueta=s=>({cabe:'Cabe',no:'No cabe',faltan:'Faltan turnos',pasada:'Pasada'}[s.estado])||('Caben '+s.k+' de '+s.len);
const registrar=s=>{const a=s.faltan[0],b=s.faltan[s.faltan.length-1];return a===b?'el '+dm(a):'del '+rango(a,b,' al ')};
const ventana=s=>rango(s.desde,s.hasta,' – ');
function campana(hoy){
 const m=modelo(hoy);if(!m.aplica)return[];
 return m.slots.filter(s=>s.activo&&s.estado!=='cabe').map(s=>{
  if(s.estado==='corta')return 'Turnos: '+etiqueta(s)+' ('+ventana(s)+').';
  if(s.estado==='no')return 'Turnos: no caben '+s.len+' días libres seguidos ('+ventana(s)+').';
  return 'Turnos: faltan turnos '+registrar(s)+' para saber si cabe el bloque de '+s.len+' días ('+ventana(s)+').'});
}

let abierto=false;
function fila(s){
 const L=[],sm=[];
 if(s.estado==='cabe')L.push(dias(s.x,s.k));
 if(s.estado==='corta')L.push(dias(s.x,s.k));
 if(s.estado==='faltan'){
  if(s.ya)L.push('Ya caben '+s.ya.k+': '+dias(s.ya.x,s.ya.k));
  sm.push('Registra '+registrar(s)+(s.activo?'':' · aviso desde el '+dm(s.aviso)));}
 if(s.estado!=='pasada'){
  if(s.movido)sm.push(s.starts.length?'Ventana movida hasta 7 días por la descarga':'La descarga ocupa la ventana');
  if(s.grupos.length)sm.push('No cuentan: '+s.grupos.map(g=>rango(g.a,g.b)+' ('+g.m+')').join(' · '))}
 const col=s.estado==='faltan'?(s.activo?'faltan':'gris'):s.estado==='pasada'?'gris':s.estado;
 return '<div class="hu-row'+(s.estado==='pasada'?' past':'')+'" data-hu="'+s.id+'"><div class="hu-top"><b>'+E(ventana(s))+' · '+s.len+' días</b><span class="hu-pill '+col+'">'+E(etiqueta(s))+'</span></div>'
  +L.map(t=>'<div class="hu-l">'+E(t)+'</div>').join('')+sm.map(t=>'<div class="hu-s">'+E(t)+'</div>').join('')+'</div>';
}
let host=null;
function html(m){
 if(!m.aplica)return '<h2>'+E(m.titulo)+'</h2><p class="hu-s">'+E(m.motivo)+'</p>';
 return '<div><h2>'+E(m.titulo)+'</h2><p class="hu-s">Días libres seguidos · quedan '+m.quedan+' días</p></div>'
  +m.slots.map(fila).join('')
  +(m.sinCiclo?'<p class="hu-s">No hay ciclo generado: no se descuenta la semana de descarga.</p>':m.previstas?'<p class="hu-s">Fuera del ciclo generado, las descargas son previstas: ciclos de 28 días.</p>':'')
  +'<button type="button" class="hu-btn" aria-expanded="'+abierto+'">Cómo se cuenta '+(abierto?'▴':'▾')+'</button>'
  +(abierto?'<ul class="hu-ul"><li>Turno L. El día tras noche no cuenta.</li><li>El bloque empieza dentro de la ventana y puede acabar después; todos sus días tienen que valer.</li><li>Sin descarga ni puesta a punto. Sin el día de una prueba, los 2 siguientes, ni la víspera de una A o B.</li><li>Cada L cuenta como día entero. Al preparar el ciclo, el Planificador pide además 5 h el primer día y 3 h los demás.</li><li>Si llegas con fatiga, el Planificador puede poner menos.</li><li>Los festivos no se cuentan aquí.</li></ul>':'');
}
function render(){
 const reg=document.getElementById('turnos');if(!reg||!reg.parentNode)return;
 if(!host){host=document.createElement('section');host.id='affHuecos';host.className='card';
  host.addEventListener('click',e=>{if(e.target.closest('.hu-btn')){abierto=!abierto;render();const b=host.querySelector('.hu-btn');if(b)b.focus()}})}
 if(host.nextSibling!==reg)reg.parentNode.insertBefore(host,reg);
 try{host.innerHTML=html(modelo());host.hidden=false}catch(e){host.hidden=true;console.error('AFFHUECOS',e)}
}

const o=window.alerts;
window.alerts=function(){const A=o.apply(this,arguments);try{campana().forEach(x=>A.push(x))}catch(e){console.error('AFFHUECOS',e)}return A};
const campanaNueva=()=>{try{if(typeof window.bell==='function')window.bell()}catch(e){console.error('AFFHUECOS',e)}};
/* AFFTURN.render reescribe #turnos al abrir la vista y en cada cambio: la tarjeta se recalcula ahí (también tras generar un ciclo) */
const reg=document.getElementById('turnos');
if(reg)new MutationObserver(render).observe(reg,{childList:true});
document.addEventListener('aff-turnos',()=>{render();campanaNueva()});
render();campanaNueva();
window.AFFHUECOS={modelo,campana,render,version:'v212'};
}catch(e){console.error('AFFHUECOS (aff-huecos.js)',e)}})();
