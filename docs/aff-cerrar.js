/* AFF · aff-cerrar.js (v176; v178: enseña lo que se asume al compensar) — «Cerrar comida» en el panel de Comidas (Nutrición › Hoy)
   Problema: registrar alimentos no fija la comida (aff-hecfix.js, v122), así que un reajuste posterior (kJ reales, déficit de hoy) podía repartir kcal
   a comidas ya hechas, y lo comido de más o de menos no lo compensaba el resto. El ✔ que lo resuelve estaba dentro de «Edición manual del plan».
   Solución: un botón en cada comida con alimentos registrados. Usa el mismo ✔ del motor (S.hec[comida]=1 y NUT.refresh()); no duplica ningún cálculo:
   - Cerrada: queda fija con lo registrado y el motor reparte la diferencia (CH, P y G) entre las comidas abiertas. Si luego editas sus alimentos, se recalcula sola.
   - Reabrir: vuelve a quedar abierta, con su objetivo.
   - Sin alimentos (los borras todos): se reabre sola.
   Intra y snack: el motor solo los compensa con el cambio de una línea de aff-nutricion.js (ver LEEME_v176). Sin ese cambio no se les pone botón.
   No crea claves nuevas: el estado va en «recalc-nutri-v1», como hasta ahora (copia y sincronización incluidas). Si falta algo, no hace nada.
   Se carga después de aff-nutri.js. Marcha atrás: quitar su línea de index.html. API: AFFCERRAR {version, cerrar(id), abrir(id), cerrada(id)} */
(function(){try{
if(window.AFFCERRAR)return;
const $=id=>document.getElementById(id);
const panel=$('cpanel'),host=$('nutri'),N=window.NUT;
if(!panel||!host||!host.shadowRoot||!N||typeof N._s!=='function'||typeof N.refresh!=='function'||!window.AFFDIA||typeof AFFDIA.nutDay!=='function'||!window.AFFCOM||typeof AFFCOM.render!=='function')return;
const sr=host.shadowRoot,M4=['des','com','mer','cen'],OPT=['int','sna'];
const SEEN={}; /* cerradas vistas con alimentos: día|comida */
let optOk=false,NOTE=null; /* NOTE: resultado del último cierre {k día, id, t texto} */
const S=()=>N._s();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=x=>String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const sg=x=>{const r=Math.round(x);return(r>0?'+':r<0?'−':'')+nf(r)};
const kc=m=>m.ch*4+m.p*4+m.g*9;
const toast=t=>{try{if(typeof window.affToast==='function')window.affToast(t)}catch(e){}};
const can=id=>M4.indexOf(id)>-1||(optOk&&OPT.indexOf(id)>-1);
const day=()=>{try{return AFFDIA.nutDay(S().date)}catch(e){return null}};
const cerrada=id=>{try{const s=S();return can(id)&&s.hec[id]===1&&!(s.lock&&s.lock[id])}catch(e){return false}};

function set(id,v){
 const s=S();if(!s||!can(id))return false;
 if(s.lock)s.lock[id]=0;
 if(OPT.indexOf(id)>-1&&!v)delete s.hec[id];else s.hec[id]=v?1:0;
 N.refresh();return true}
function cerrar(id){
 const a=day(),m=a&&a.meals.find(x=>x.id===id);
 if(!m||!m.real||cerrada(id))return false;
 if(!set(id,1))return false;
 const b=day(),ch=[];
 if(b)b.meals.forEach(x=>{const o=a.meals.find(y=>y.id===x.id);if(!o||x.id===id||cerrada(x.id))return;
  const p=[['CH',x.ch-o.ch],['P',x.p-o.p],['G',x.g-o.g]].filter(q=>Math.round(q[1])!==0).map(q=>q[0]+' '+sg(q[1]));
  if(p.length)ch.push({n:x.n,t:p.join(' · '),big:kc(o)>0&&Math.abs(kc(x)-kc(o))>.4*kc(o)})});
 let t=ch.length?'Reajustado: '+ch.map(x=>x.n+' ('+x.t+' g)').join(', ')+'.':'El resto del día no cambia.';
 if(ch.some(x=>x.big))t+=' Es un cambio grande para una sola comida: no hace falta compensarlo todo hoy.';
 NOTE={k:S().date,id:id,t:t};
 toast(m.n+' cerrada. '+(ch.length?'Resto del día reajustado.':'El resto no cambia.'));
 AFFCOM.render();return true}
function abrir(id){if(!cerrada(id))return false;set(id,0);if(NOTE&&NOTE.id===id)NOTE=null;AFFCOM.render();return true}

/* v218 · diferencia, parte compensada y parte asumida de una comida estimada */
function estHtml(E,on){
 const d=Math.round(E.dif),c=Math.round(E.comp),a=Math.round(E.asum),w=E.why||{},fila=(t,v)=>'<span style="display:flex;justify-content:space-between;gap:8px"><span>'+t+'</span><b style="display:inline">'+v+' kcal</b></span>';
 const cambios=E.cambios.map(x=>esc(x.n)+': '+[['CH',x.ch],['P',x.p],['G',x.g]].filter(q=>q[1]).map(q=>q[0]+' '+sg(q[1])).join(', ')+' g');
 const notas=[];
 if(w.sin)notas.push('No quedan comidas abiertas: se asume todo.');
 if(w.ent)notas.push('Los hidratos de antes y después del entreno no se recortan.');
 if(w.gra)notas.push('La grasa del día no se recorta por debajo de '+nf(E.gMin)+' g.');
 if(w.min)notas.push('Ninguna comida baja del '+E.cMin+' % de su plan.');
 return'<div class="cz cz-est'+(on?' cz-on':' cz-am')+'"><p>'+fila('Diferencia con el plan',sg(d))+fila(on?'Compensado hoy':'Se compensa hoy',c*d<0?sg(c):nf(c))+fila(d<0&&a<0?'Queda sin cubrir':'Se asume',nf(a))+'</p>'
  +(cambios.length?'<p>'+cambios.join('<br>')+'</p>':'')+(notas.length?'<p>'+notas.join(' ')+'</p>':'')+'</div>'}

/* ---------- pintado: añade lo suyo al panel que ya dibuja aff-comidas.js ---------- */
function deco(){
 const nd=day();if(!nd||!nd.meals)return;
 /* cerrada con alimentos que se han borrado todos: se reabre. Un ✔ puesto a mano sin alimentos («tomada con lo planificado») se respeta */
 nd.meals.forEach(m=>{if(cerrada(m.id)&&m.real)SEEN[nd.k+'|'+m.id]=1});
 const vac=nd.meals.filter(m=>cerrada(m.id)&&!m.real&&SEEN[nd.k+'|'+m.id]);
 if(vac.length){vac.forEach(m=>{delete SEEN[nd.k+'|'+m.id];set(m.id,0)});AFFCOM.render();return}
 /* v202 · solo cambia cómo se enseña, en la tarjeta de la comida abierta */
 [].forEach.call(panel.querySelectorAll('.nh-open[data-open]'),box=>{
  const id=box.dataset.open,m=nd.meals.find(x=>x.id===id);
  const fa=box.querySelector('.u-fa');
  if(!m||!fa||box.querySelector('.cz')||!can(id))return;
  const on=cerrada(id);
  let es=false;try{es=!!(N.est&&N.est().k===nd.k&&N.est().meals[id])}catch(e){}
  if(on&&!es){
   fa.insertAdjacentHTML('beforebegin','<div class="cz cz-on"><b>Fija con lo registrado</b><p>Plan inicial: CH '+nf(m.base.ch)+' · P '+nf(m.base.p)+' · G '+nf(m.base.g)+' g.</p>'
    +(NOTE&&NOTE.k===nd.k&&NOTE.id===id?'<p>'+esc(NOTE.t)+'</p>':'')+'</div>');
   fa.insertAdjacentHTML('afterbegin','<button type="button" class="nh-btn s" data-cz="a" data-m="'+id+'">Reabrir</button>');return}
  if(!m.real)return;
  /* v218: comida estimada, con las cifras del motor (NUT.est), sin calcular nada aquí */
  let E=null;try{const x=N.est&&N.est();if(x&&x.k===nd.k)E=x.meals[id]||null}catch(e){}
  if(E){
   const h=estHtml(E,on);
   if(on){const old=box.querySelector('.cz-on');if(old)old.remove();
    fa.insertAdjacentHTML('beforebegin','<div class="cz cz-on"><b>Fija con lo estimado</b><p>Plan inicial: CH '+nf(m.base.ch)+' · P '+nf(m.base.p)+' · G '+nf(m.base.g)+' g.</p></div>'+h);
    fa.insertAdjacentHTML('afterbegin','<button type="button" class="nh-btn s" data-cz="a" data-m="'+id+'">Reabrir</button>');return}
   if(!m.real)return;
   fa.insertAdjacentHTML('beforebegin',h);
   fa.insertAdjacentHTML('afterbegin','<button type="button" class="nh-btn p" data-cz="c" data-m="'+id+'">Cerrar comida</button>');return}
  const d=Math.round(kc(m.real)-kc(m));
  /* ¿queda otra comida que pueda absorber la diferencia? */
  const s=S(),otras=nd.meals.some(x=>x.id!==id&&x.id!=='int'&&!cerrada(x.id)&&!(s.lock&&s.lock[x.id]));
  const t=d===0?'<b>Coincide con el objetivo</b>':'<b>Llevas '+nf(d)+' kcal '+(d>0?'más':'menos')+' que el objetivo</b><p>'+(d>0?(otras?'Al cerrarla, se restan del resto del día, sin dejar ninguna comida por debajo de su mínimo.':'No quedan otras comidas abiertas: el exceso se asume.'):(otras?'Al cerrarla, pasan al resto del día.':'No quedan otras comidas abiertas a las que pasarlas.'))+'</p>';
  fa.insertAdjacentHTML('beforebegin','<div class="cz'+(d===0?' cz-ok':' cz-am')+'">'+t+'</div>');
  fa.insertAdjacentHTML('afterbegin','<button type="button" class="nh-btn p" data-cz="c" data-m="'+id+'">Cerrar comida</button>')})}
let q=0;
function sched(){if(q)return;q=1;Promise.resolve().then(()=>{q=0;try{deco()}catch(e){console.error('AFFCERRAR',e)}})}
panel.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cz]');if(!b)return;e.stopPropagation();
 try{b.dataset.cz==='c'?cerrar(b.dataset.m):abrir(b.dataset.m)}catch(x){console.error('AFFCERRAR',x)}});
new MutationObserver(sched).observe(panel,{childList:true});

/* ¿está puesto el cambio de una línea en aff-nutricion.js? (intra y snack) */
try{const s=document.querySelector('script[src*="aff-nutricion.js"]');
 if(s&&window.fetch)fetch(s.src).then(r=>r.ok?r.text():'').then(t=>{if(t.indexOf('S.hec[m.id]===1&&')>-1){optOk=true;AFFCOM.render()}}).catch(()=>{})}catch(e){}
window.AFFCERRAR={version:'v218',cerrar:cerrar,abrir:abrir,cerrada:cerrada};
sched();
}catch(e){console.error('AFFCERRAR (aff-cerrar.js)',e)}})();
