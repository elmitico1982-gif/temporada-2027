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

/* avisos del motor que solo se ven con «Plan del día y ajustes» abierto */
function avisos(){return [].map.call(sr.querySelectorAll('#warns .alert,#warns .note'),e=>e.textContent.trim()).filter(t=>/^Se asumen|^No (hay comidas ajustables|se pueden repartir)|por debajo de/.test(t))}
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

/* ---------- pintado: añade lo suyo al panel que ya dibuja aff-comidas.js ---------- */
function deco(){
 const nd=day();if(!nd||!nd.meals)return;
 /* cerrada con alimentos que se han borrado todos: se reabre. Un ✔ puesto a mano sin alimentos («tomada con lo planificado») se respeta */
 nd.meals.forEach(m=>{if(cerrada(m.id)&&m.real)SEEN[nd.k+'|'+m.id]=1});
 const vac=nd.meals.filter(m=>cerrada(m.id)&&!m.real&&SEEN[nd.k+'|'+m.id]);
 if(vac.length){vac.forEach(m=>{delete SEEN[nd.k+'|'+m.id];set(m.id,0)});AFFCOM.render();return}
 [].forEach.call(panel.querySelectorAll('.u-r[data-m]'),r=>{
  const id=r.dataset.m,m=nd.meals.find(x=>x.id===id);if(!m)return;
  const on=cerrada(id),b=r.querySelector('.t>b');
  if(on&&b&&!b.querySelector('.cz-c'))b.insertAdjacentHTML('beforeend',' <span class="cz-c">Cerrada</span>');
  const box=r.parentNode.querySelector('.u-fd'),fa=box&&box.querySelector('.u-fa');
  if(!fa||box.querySelector('.cz')||!m.real||!can(id))return;
  let h;
  if(on)h='<p>Fija con lo registrado. Plan inicial: CH '+nf(m.base.ch)+' · P '+nf(m.base.p)+' · G '+nf(m.base.g)+' g.</p>'
   +(NOTE&&NOTE.k===nd.k&&NOTE.id===id?'<p>'+esc(NOTE.t)+'</p>':'')+avisos().map(t=>'<p class="cz-w">'+esc(t)+'</p>').join('')
   +'<button type="button" class="u-b" data-cz="a" data-m="'+id+'">Reabrir</button>';
  else{const d=Math.round(kc(m.real)-kc(m));
   h='<button type="button" class="u-b" data-cz="c" data-m="'+id+'">Cerrar comida</button><p>'+(d===0?'Coincide con el objetivo.':'Llevas '+nf(d)+' kcal '+(d>0?'más':'menos')+' que el objetivo: al cerrarla, '+(d>0?'se restan del resto del día, sin dejar ninguna comida por debajo de su mínimo.':'pasan al resto del día.'))+'</p>'}
  fa.insertAdjacentHTML('afterend','<div class="cz">'+h+'</div>')})}
let q=0;
function sched(){if(q)return;q=1;Promise.resolve().then(()=>{q=0;try{deco()}catch(e){console.error('AFFCERRAR',e)}})}
panel.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cz]');if(!b)return;e.stopPropagation();
 try{b.dataset.cz==='c'?cerrar(b.dataset.m):abrir(b.dataset.m)}catch(x){console.error('AFFCERRAR',x)}});
new MutationObserver(sched).observe(panel,{childList:true});

const st=document.createElement('style');st.id='czCss';st.textContent=
 '#cpanel .cz{margin-top:10px;padding-top:10px;border-top:1px solid var(--sk-line,#E3E0EE);display:grid;gap:8px;justify-items:start}'
 +'#cpanel .cz p{margin:0;font-size:.8rem;line-height:1.4;color:var(--mute,#62626E)}'
 +'#cpanel .cz p.cz-w{color:var(--warnink,#7A3B28)}'
 +'#cpanel .cz .u-b{min-height:44px}'
 +'#cpanel .cz-c{display:inline-block;margin-left:4px;padding:1px 8px;border-radius:99px;background:var(--bar,#EEECF4);color:var(--ink,#14141A);font-size:.68rem;font-weight:600;vertical-align:middle}';
document.head.appendChild(st);

/* ¿está puesto el cambio de una línea en aff-nutricion.js? (intra y snack) */
try{const s=document.querySelector('script[src*="aff-nutricion.js"]');
 if(s&&window.fetch)fetch(s.src).then(r=>r.ok?r.text():'').then(t=>{if(t.indexOf('S.hec[m.id]===1&&')>-1){optOk=true;AFFCOM.render()}}).catch(()=>{})}catch(e){}
window.AFFCERRAR={version:'v178',cerrar:cerrar,abrir:abrir,cerrada:cerrada};
sched();
}catch(e){console.error('AFFCERRAR (aff-cerrar.js)',e)}})();
