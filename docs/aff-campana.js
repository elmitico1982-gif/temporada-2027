/* AFF · aff-campana.js (v220) · Campana: enlaces de los avisos que se quedaban en texto.
   Planificador (semana por confirmar, adelantar la descarga) y Turnos (días libres seguidos).
   Los demás avisos ya tienen su enlace (core, aff-salud, aff-peso, aff-ingesta, aff-ficha) y no se tocan.
   Solo navega: no escribe datos, no confirma ni cambia nada. Marcha atrás: quitar su línea de index.html. */
(function(){'use strict';try{
if(window.AFFCAMP)return;
const $=id=>document.getElementById(id),panel=$('alerts');if(!panel)return;
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

function destino(t){
 if(/^Planificador:/.test(t)){
  if(/está lista para confirmar/.test(t))return{k:'cerrar',l:'Planificador › Cerrar semana'};
  if(/adelantar la descarga/.test(t))return{k:'descarga',l:'Planificador › Revisión de la semana'};
  return{k:'plan',l:'Planificador'}}
 if(/^Turnos:/.test(t))return{k:'turnos',l:'Calendario › Turnos'};
 return null}

/* baja hasta el elemento y lo resalta; espera a que exista y repite el desplazamiento si la página se recoloca */
function llevar(busca){
 let n=0;
 const paso=()=>{const el=busca();if(!el){if(++n<20)setTimeout(paso,100);return}
  el.style.scrollMarginTop='96px';
  const baja=()=>{try{el.scrollIntoView({behavior:'auto',block:'start'})}catch(e){}};
  baja();setTimeout(baja,450);
  const o=el.style.boxShadow;el.style.boxShadow='0 0 0 3px var(--coral,#F08CB4)';setTimeout(()=>{el.style.boxShadow=o},2400)};
 setTimeout(paso,120)}

function planificador(k){
 AFFNAV.go(13);
 if(window.AFFPLAN)AFFPLAN.ver('ciclo');
 const c=window.AFFP&&AFFP.getState().generated,sel=s=>document.querySelector('#plCiclo '+s);
 if(k==='cerrar'&&c){ /* misma regla que el aviso: primera semana terminada (o que termina hoy) sin confirmar */
  const i=c.weeks.findIndex(w=>!w.hyConf&&w.days[w.days.length-1].date<=hoy()),b=sel('[data-plwk="'+i+'"]');
  if(b)b.click()}
 const titulo=k==='cerrar'?'Cerrar semana':k==='descarga'?'Valora adelantar la descarga':null;
 llevar(()=>{if(!titulo)return $('p13');
  const f=sel('details[data-plf="rev"]');if(!f)return null;f.open=true;
  const h=[...f.querySelectorAll('h3')].find(x=>x.textContent.trim()===titulo);
  return h?(h.closest('.hp-card:not(.hp-fold)')||h.parentElement):f})}

function turnos(t){
 AFFNAV.go(7,'turnos');
 llevar(()=>{const card=$('affHuecos');if(!card||card.hidden)return null;
  /* la fila del bloque del aviso, por sus fechas «(x – y)» */
  const m=/\(([^()]+)\)\.$/.exec(t),fila=m&&[...card.querySelectorAll('.hu-row')].find(r=>{const b=r.querySelector('b');return b&&b.textContent.indexOf(m[1])===0});
  return fila||card})}

function ir(k,t){
 try{if(window.BELL){BELL.open=false;if(typeof window.bell==='function')bell()}
  if(k==='turnos')turnos(t);else planificador(k)}catch(e){console.error('AFFCAMP',e)}}

function deco(){
 [].forEach.call(panel.querySelectorAll('p'),p=>{
  const t=p.textContent,d=destino(t);if(!d)return;
  const b=document.createElement('button');b.type='button';
  b.style.cssText='display:block;width:100%;min-height:44px;text-align:left;border:0;border-top:1px solid var(--bar);background:transparent;color:inherit;font:inherit;padding:9px 0;cursor:pointer';
  b.textContent=t;
  const s=document.createElement('span');s.className='mono';s.style.cssText='display:block;color:var(--acc);font-size:.75rem;margin-top:3px';s.textContent='Ir a '+d.l+' ›';b.appendChild(s);
  b.addEventListener('click',()=>ir(d.k,t));
  p.replaceWith(b)})}
new MutationObserver(deco).observe(panel,{childList:true});
deco();
window.AFFCAMP={destino,version:'v220'};
}catch(e){console.error('AFFCAMP (aff-campana.js)',e)}})();
