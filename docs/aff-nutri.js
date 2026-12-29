/* AFF · aff-nutri.js (v118 → v123, fase 1.14e) — Nutrición del diseño B: Hoy · Alimentos · (Avituallamiento = p1) · Parámetros
   NO edita aff-nutricion.js, aff-alimentos.js ni aff-comidas.js: reparte su contenido en pestañas DESDE FUERA y no quita ninguna función.
   - La vista vigente la fija aff-nav.js con el evento «aff-view» (detail {n,v}); aquí solo cuenta n = 10 con v = 'hoy' | 'alimentos' | 'param'.
     Se refleja en el atributo data-nv de #nutri (y de #p10). Sin ese atributo (o si este módulo no arranca) Nutrición se ve entera, como en v117.
   - HOY: tira de días · tarjeta «Nutrición de hoy» (anillo kcal + macros, de AFFDIA.nutDay) · panel de Comidas (#cpanel de aff-comidas.js y #cnotas, que pasan a
     la ranura «nv-hoy» de Nutrición) · botón «Plan del día y ajustes» (cerrado por defecto; v120 lo rediseña, ver abajo) · Seguimiento semanal.
   - PLAN DEL DÍA Y AJUSTES (v120–v123): sin numeración ni «héroes» de la v113. Orden: Plan recalculado (el resultado) → Pauta del día (intra, digestión, horario, avisos) → Ajustes del día (kJ reales,
     déficit de hoy, entreno suspendido, momento) → «Edición manual del plan» (Totales y Comidas del plan, los criterios previos al motor automático; se abre solo si el día es manual o de archivo).
     Los textos de ayuda largos quedan tras «Mostrar ayuda». Todo son los mismos nodos y ids de aff-nutricion.js, solo reordenados y con otros títulos.
   - ALIMENTOS: #fods (la lista de aff-alimentos.js, que estaba en Settings) dentro de #nuali, con buscador, filtros Todos/Favoritos/Recientes y estrella de favorito
     (favoritos y recientes = clave «cmpf», la misma de Comidas).
   - PARÁMETROS: «Ajustes principales» (se MUEVEN los campos existentes: peso, objetivo semanal, % de subida/bajada a CH, redondeo, base sin entreno; no se duplica ningún id)
     · apartado 7 (escalón de CH/h) · apartado 6 (parámetros del motor, con recuento por grupo) · apartados 8 y 9 (informe de periodo e importación de Claude).
   - A prueba de fallos: si falta cualquiera de los ids de Nutrición que necesita, no hace nada. Si falla a mitad, devuelve cada nodo a su sitio.
   API: AFFNUT {version, vista(), show(vista), render()} */
(function(){try{
if(window.AFFNUT)return;
const $=id=>document.getElementById(id);
const p10=$('p10'),host=$('nutri');
if(!p10||!host)return;
const sr=host.shadowRoot;
if(!sr){console.warn('AFFNUT: #nutri no tiene shadow DOM abierto; Nutrición se queda como estaba.');return}
const S=id=>sr.getElementById(id);
const NEED=['days','sa','s1','s2','s3','s4','s5','s6','s7','s8','s9'];
const miss=NEED.filter(id=>!S(id));
if(miss.length){console.warn('AFFNUT: faltan en Nutrición: '+miss.join(', ')+'. Nutrición se queda como estaba.');return}

const DAY=864e5;
const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
const nf=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const shortD=iso=>new Date(Date.parse(iso+'T00:00:00Z')).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
function dateNow(){const d=new Date(),W=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
 return W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()}

/* ---------- registro de lo que se mueve, para poder devolverlo todo a su sitio ---------- */
const undo=[],made=[],slotted=[];let titles=[];
function mv(n,to,ref){undo.push([n,n.parentNode,n.nextSibling]);to.insertBefore(n,ref||null)}
function make(tag,props,parent,ref){const e=document.createElement(tag);Object.keys(props||{}).forEach(k=>{if(k==='html')e.innerHTML=props[k];else if(k==='cls')e.className=props[k];else e.setAttribute(k,props[k])});
 made.push(e);if(parent)parent.insertBefore(e,ref||null);return e}
function rollback(){
 while(undo.length){const u=undo.pop();try{if(u[1])u[1].insertBefore(u[0],u[2]&&u[2].parentNode===u[1]?u[2]:null)}catch(e){}}
 titles.forEach(t=>{try{t[0].textContent=t[1]}catch(x){}});
 made.forEach(e=>{try{e.remove()}catch(x){}});slotted.forEach(e=>{try{e.removeAttribute('slot')}catch(x){}});
 host.removeAttribute('data-nv');host.removeAttribute('data-plan');host.removeAttribute('data-help');p10.removeAttribute('data-nv');
 const a=$('nuali');if(a)a.classList.remove('nu-off')}

/* ---------- estilos del shadow (solo reglas con :host([data-nv]) y piezas propias) ---------- */
const ICON={chev:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>',
 star:on=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/></svg>',
 search:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>'};
const SCSS=[
 '#nuTg,#nuHelp,#nuMain,.nu-grp{display:none}',
 ':host(:not([data-nv])) #nuMain{display:block}',
 ':host([data-nv="hoy"]) #nuTg{display:flex}',
 ':host([data-nv="hoy"][data-plan="1"]) #nuHelp{display:block}',
 ':host([data-nv="param"]) #nuMain,:host([data-nv="param"]) .nu-grp{display:block}',
 ':host([data-nv="hoy"]) #s6,:host([data-nv="hoy"]) #s7,:host([data-nv="hoy"]) #s8,:host([data-nv="hoy"]) #s9{display:none!important}',
 ':host([data-nv="hoy"][data-plan="0"]) #s4,:host([data-nv="hoy"][data-plan="0"]) #sa,:host([data-nv="hoy"][data-plan="0"]) #s3,:host([data-nv="hoy"][data-plan="0"]) #nuMan{display:none!important}',
 ':host([data-nv="param"]) #days,:host([data-nv="param"]) .wnav,:host([data-nv="param"]) slot,:host([data-nv="param"]) #sa,:host([data-nv="param"]) #s3,:host([data-nv="param"]) #s4,:host([data-nv="param"]) #nuMan,:host([data-nv="param"]) #s5{display:none!important}',
 /* textos de ayuda largos: tras «Mostrar ayuda» */
 ':host([data-nv="hoy"]:not([data-help="1"])) #sa .hint,:host([data-nv="hoy"]:not([data-help="1"])) #s3 .hint,:host([data-nv="hoy"]:not([data-help="1"])) #nuMan .hint,:host([data-nv="hoy"]:not([data-help="1"])) #s5 .hint{display:none}',
 /* Plan recalculado: el resultado, sin el reparto de energía (ya está en la fila «Total día» y en «Nutrición de hoy») y con el indicador más pequeño */
 ':host([data-nv="hoy"]) .hero{background:var(--card,#fff);border:1px solid var(--line)}',
 ':host([data-nv="hoy"]) #s4 #macros{display:none}',
 ':host([data-nv="hoy"]) #s4 .gauge{max-width:220px}',
 ':host([data-nv="hoy"]) #s4 .chips{margin-bottom:14px}',
 ':host([data-nv="hoy"]) #s4 .btns button,:host([data-nv="hoy"]) #sa .btns button,:host([data-nv="hoy"]) #s3 .tog{min-height:44px}',
 ':host([data-nv="hoy"]) #sa #intraRow{align-items:end}',
 /* botones de la cabecera del plan */
 '#nuTg{align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;margin:0 0 14px;padding:0 16px;border:0;border-radius:20px;background:var(--card,#fff);color:var(--ink,#14141A);font:inherit;font-size:.92rem;font-weight:600;cursor:pointer;text-align:left}',
 '#nuTg svg{flex:none;transition:transform .2s}#nuTg[aria-expanded="true"] svg{transform:rotate(180deg)}',
 '#nuTg:focus-visible,#nuHelp:focus-visible,#nuMan>summary:focus-visible{outline:2px solid var(--ink,#14141A);outline-offset:2px}',
 '#nuHelp{margin:-6px 0 8px;min-height:44px;padding:0 6px;border:0;background:none;color:var(--acc,#059669);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;text-align:left}',
 /* Edición manual del plan: desplegable con Totales y Comidas del plan */
 '#nuMan>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;cursor:pointer;list-style:none;font-size:.92rem;font-weight:600}',
 '#nuMan>summary::-webkit-details-marker{display:none}',
 '#nuMan>summary::after{content:"+";flex:none;color:var(--mut,#62626E);font-size:1.2rem;font-weight:400}',
 '#nuMan[open]>summary::after{content:"\\2212"}',
 '#nuMan>.nu-sub{margin:2px 0 0;font-size:12.5px;line-height:1.4;color:var(--mut,#62626E)}',
 '#nuMan>.card{margin:14px 0 0;padding:14px 0 0;border:0;border-top:1px solid var(--line);border-radius:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}',
 '#nuMan>.card>h2{margin:0 0 12px;font-size:1rem;font-weight:600;letter-spacing:0}',
 /* rótulos y cifras del plan: sin mono ni mayúsculas (criterio antiguo) */
 '#sa .mcap,#s3 .mcap,#nuMan .mcap{font-family:inherit;text-transform:none;letter-spacing:0;font-size:.82rem;font-weight:600;color:var(--ink,#14141A);margin:16px 0 8px}',
 '#s4 .st small,#s3 .st small,#nuMan .st small{font-family:inherit;text-transform:none;letter-spacing:0;font-size:.82rem}',
 '#sa input[type=text],#sa select,#s3 input[type=text],#nuMan input[type=text]{min-height:44px}',
 '#sa .seg button,#s3 .seg button{min-height:44px}',
 /* Totales del plan: resumen propio (kcal y g/kg) en lugar del anillo; los tres campos a mano debajo */
 '#nuMan.nu-ts #big1{display:none}',
 '#nuTot{display:grid;gap:12px;margin:0 0 14px}',
 '#nuTot .nt-k{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}',
 '#nuTot .nt-k b{font-size:1.9rem;font-weight:600;letter-spacing:-.02em;color:var(--ink,#14141A);font-variant-numeric:tabular-nums}',
 '#nuTot .nt-k span{font-size:.82rem;color:var(--mut,#62626E)}',
 '#nuTot .nt-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
 '#nuTot .nt-c{background:var(--soft,#F6F5FA);border-radius:16px;padding:10px 10px 11px;min-width:0}',
 '#nuTot .nt-c small{display:flex;align-items:center;gap:6px;font-size:.72rem;color:var(--mut,#62626E)}',
 '#nuTot .nt-c i{width:8px;height:8px;border-radius:50%;flex:none}',
 '#nuTot .nt-c b{display:block;margin-top:4px;font-size:1.05rem;font-weight:600;color:var(--ink,#14141A);font-variant-numeric:tabular-nums}',
 '#nuTot .nt-c em{font-style:normal;font-size:.72rem;color:var(--mut,#62626E)}',
 '#nuTot .nt-ch i{background:var(--mch,#4DBF8C)}#nuTot .nt-p i{background:var(--mp,#F08CB4)}#nuTot .nt-g i{background:var(--mg,#F2C94C)}',
 '#nuMan .g3{gap:8px}',
 '#nuMan .g3 label,#nuMan .meta label{font-size:.78rem;color:var(--mut,#62626E)}',
 '#nuMan input[type=text]{background:var(--card,#fff);border:1px solid var(--sk-line,#E3E0EE);border-radius:14px;color:var(--ink,#14141A);font-weight:600}',
 '#nuMan .g3 input{text-align:center}',
 '#nuMan .meta{flex-wrap:wrap;min-height:44px;margin-top:12px}',
 '#nuMan .meta input{width:84px;margin:0;padding:8px;text-align:center}',
 '#nuMan .meta .link{min-height:44px;padding:0 14px;border:1px solid var(--sk-line,#E3E0EE);border-radius:99px;background:none;color:var(--ink,#14141A);font-size:.82rem;font-weight:600;text-decoration:none}',
 /* Comidas del plan: cada comida es una tarjeta (nombre arriba; CH, P, G y estado debajo) */
 '#nuMan .mh{grid-template-columns:repeat(3,minmax(0,1fr)) 44px;gap:8px;margin:12px 0 6px;font-size:.72rem;color:var(--mut,#62626E);text-align:center}',
 '#nuMan .mh span:first-child{display:none}',
 '#nuMan .mr{grid-template-columns:repeat(3,minmax(0,1fr)) 44px;gap:8px;margin:0 0 8px;padding:10px 12px 12px;background:var(--soft,#F6F5FA);border-radius:18px}',
 '#nuMan .mr .nm{grid-column:1/-1;min-height:28px;font-size:.9rem;font-weight:600;color:var(--ink,#14141A)}',
 '#nuMan .mr input[type=text]{margin:0;padding:10px 6px;text-align:center;font-size:16px}',
 '#nuMan .mr .nm input[type=checkbox]{width:22px;height:22px;flex:none}',
 '#nuMan .lk,#nuMan .fix{display:grid;place-items:center;width:44px;height:44px;border-radius:14px}',
 /* Ajustes principales y resto */
 '#nuMain .nu-mg{display:grid;gap:14px}',
 '#nuMain .nu-mg>*{min-width:0}',
 '#nuMain .nu-mg .meta{margin-top:0}',
 '.nu-grp{margin:18px 4px 8px;font-size:.78rem;font-weight:600;color:var(--mut,#62626E)}',
 '.nu-cnt{display:inline-grid;place-items:center;min-width:22px;height:22px;margin-left:8px;padding:0 7px;border-radius:99px;background:var(--bar,#EEECF4);color:var(--ink,#14141A);font-size:.7rem;font-weight:600;vertical-align:middle}',
 '@media(prefers-reduced-motion:reduce){#nuTg svg{transition:none}}'
].join('\n');

try{
/* ===== estructura ===== */
const st=document.createElement('style');st.id='nuNvCss';st.textContent=SCSS;sr.appendChild(st);made.push(st);

const sa=S('sa'),par=sa.parentNode;
const s1=S('s1'),s2=S('s2'),s3=S('s3'),s4=S('s4'),s5=S('s5');
const slot=make('slot',{name:'nv-hoy'},par,sa);
const tg=make('button',{type:'button',id:'nuTg','aria-expanded':'false',html:'<span>Plan del día y ajustes</span>'+ICON.chev},par,sa);
const help=make('button',{type:'button',id:'nuHelp','aria-pressed':'false'},par,sa);help.textContent='Mostrar ayuda';

/* Plan del día y ajustes (v120–v123): Plan recalculado → Pauta del día → Ajustes del día → Edición manual del plan (Totales + Comidas del plan) */
titles=[];
function retitle(sec,t){const h=sec&&sec.querySelector('h2');if(h){titles.push([h,h.textContent]);h.textContent=t}}
retitle(s1,'Totales del plan');retitle(s2,'Comidas del plan');retitle(s3,'Ajustes del día');retitle(s4,'Plan recalculado');retitle(s5,'Seguimiento semanal del déficit');
if(s1.parentNode===par&&s2.parentNode===par&&s3.parentNode===par&&s4.parentNode===par){
 mv(s4,par,sa);                                  /* el resultado primero */
 mv(s3,par,s1);                                  /* ajustes del día antes de los criterios manuales */
 const man=make('details',{cls:'card',id:'nuMan',html:'<summary>Edición manual del plan</summary><p class="nu-sub">Totales y comidas del plan base, los criterios previos al motor automático. Si los tocas, el día pasa a manual y la web deja de rehacerlo sola.</p>'},par,s1);
 mv(s1,man);mv(s2,man);
 /* Totales: resumen en kcal y g/kg a partir de los tres campos y del peso (mismo cálculo que el motor: 4 kcal/g CH y P, 9 kcal/g G) */
 const b1=S('big1');
 if(b1&&b1.parentNode===s1){
  const tot=make('div',{id:'nuTot','aria-label':'Resumen de los totales del plan'},s1,b1);
  const nz=id=>{const e=S(id),v=parseFloat(String(e&&e.value||'').replace(',','.'));return isNaN(v)?0:v};
  const f1=x=>x.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});
  const paintTot=()=>{const ch=nz('tch'),p=nz('tp'),g=nz('tg'),w=nz('peso'),kc=ch*4+p*4+g*9;
   const c=(k,n,v)=>'<div class="nt-c nt-'+k+'"><small><i></i>'+n+'</small><b>'+nf(v)+' g</b><em>'+(w>0?f1(v/w)+' g/kg':'—')+'</em></div>';
   tot.innerHTML='<div class="nt-k"><b>'+nf(kc)+'</b><span>kcal del plan base'+(w>0?' · peso '+f1(w)+' kg':'')+'</span></div><div class="nt-m">'+c('ch','CH',ch)+c('p','Prot.',p)+c('g','Grasas',g)+'</div>'};
  let tq=0;const sched2=()=>{cancelAnimationFrame(tq);tq=requestAnimationFrame(paintTot)};
  sr.addEventListener('input',e=>{if(e.target&&/^(tch|tp|tg|peso)$/.test(e.target.id))sched2()});
  if(window.MutationObserver)new MutationObserver(sched2).observe(b1,{childList:true,subtree:true,characterData:true});
  man.classList.add('nu-ts');paintTot()}
}

/* Hoy: tarjeta resumen + Comidas (aff-comidas.js) + notas del día, en la ranura */
const hoy=make('div',{id:'nuhoy',slot:'nv-hoy'},host);
const cp=$('cpanel'),cn=$('cnotas');
[cp,cn].forEach(n=>{if(n&&n.parentNode!==host){mv(n,host)}if(n){n.setAttribute('slot','nv-hoy');slotted.push(n)}});

/* Parámetros: «Ajustes principales» con los campos existentes (se mueven con su etiqueta o bloque; no se duplica ningún id) */
const MAIN=['peso','wk','base','pctUp','pctDn','rnd'];
function wrapOf(id){
 const e=S(id);if(!e)return null;
 const w=e.closest('.sp')||(id==='peso'?e.closest('.meta'):null)||e.closest('label');
 if(!w||w===sr||w.matches('.card,section,.nu,#days'))return null;
 for(let i=0;i<MAIN.length;i++){if(MAIN[i]!==id&&w.querySelector('#'+MAIN[i]))return null}
 if(w.querySelector('#date')||w.querySelector('#saveDay'))return null;
 return w}
const s6=S('s6'),s7=S('s7'),s8=S('s8');
let moved=0;
if(s6.parentNode&&s6.parentNode===s7.parentNode&&s6.parentNode===s8.parentNode){
 mv(s7,s6.parentNode,s6);                       /* el escalón de CH/h antes del motor, como la maqueta */
 const grp=make('div',{cls:'nu-grp',html:'Evaluación con Claude'},s8.parentNode,s8);
 const wr=[],seen=new Set();MAIN.forEach(id=>{const w=wrapOf(id);if(w&&!seen.has(w)){seen.add(w);wr.push(w)}});
 if(wr.length){
  const card=make('section',{cls:'card',id:'nuMain',html:'<h2>Ajustes principales</h2><div class="nu-mg"></div>'},s7.parentNode,s7);
  const box=card.querySelector('.nu-mg');wr.forEach(w=>{mv(w,box);moved++})}}

/* Alimentos: #fods pasa de Settings a #nuali */
let ali=$('nuali');
if(!ali){ali=make('div',{id:'nuali'},p10)}
const fods=$('fods');
if(fods&&!ali.contains(fods))mv(fods,ali);
let bar=null;
if(fods){bar=make('div',{id:'nuAliBar',html:
 '<label class="nu-sq">'+ICON.search+'<input id="nuAliQ" type="search" placeholder="Buscar alimento…" autocomplete="off" aria-label="Buscar alimento"></label>'
 +'<div class="nu-ch" role="group" aria-label="Filtro de alimentos"><button type="button" class="u-chip s on" data-f="all" aria-pressed="true">Todos</button><button type="button" class="u-chip s" data-f="fav" aria-pressed="false">Favoritos</button><button type="button" class="u-chip s" data-f="rec" aria-pressed="false">Recientes</button></div>'
 +'<p class="nu-n" id="nuAliN" aria-live="polite"></p>'},ali,fods)}

/* ===== estado y pintado de la vista ===== */
const VIEWS=['hoy','hist','alimentos','param'];
let V='hoy',plan=false,helpOn=false;
function paint(){
 host.setAttribute('data-nv',V);host.setAttribute('data-plan',plan?'1':'0');host.setAttribute('data-help',helpOn?'1':'0');p10.setAttribute('data-nv',V);
 help.textContent=helpOn?'Ocultar ayuda':'Mostrar ayuda';help.setAttribute('aria-pressed',helpOn?'true':'false');
 tg.setAttribute('aria-expanded',plan?'true':'false');
 ali.classList.toggle('nu-off',V!=='alimentos')}

/* ---------- cabecera: subtítulo ---------- */
let mine='';
function header(n){
 const dd=$('dd');if(!dd)return;
 const t=n===10?(V==='alimentos'?'Base de alimentos':V==='param'?'Motor automático':V==='hist'?'Historial':null):n===1?'Pauta durante el ejercicio':null;
 if(t){dd.textContent=t;mine=t}
 else if(mine&&dd.textContent===mine){dd.textContent=dateNow();mine=''}}

/* ---------- Hoy: tarjeta «Nutrición de hoy» ---------- */
function curDay(){let v='';try{const di=S('date');if(di&&di.value)v=di.value;if(!v){const on=sr.querySelector('#days .dc.on');if(on)v=on.dataset.k||''}}catch(e){}return v||todayISO()}
const kc=m=>m.ch*4+m.p*4+m.g*9;
function renderHoy(){
 const k=curDay(),tod=k===todayISO();let nd=null;
 try{nd=window.AFFDIA&&typeof AFFDIA.nutDay==='function'?AFFDIA.nutDay(k):null}catch(e){console.error('AFFNUT nutDay',e)}
 const eb='<div class="u-sh"><span class="u-eb">'+(tod?'Nutrición de hoy':'Nutrición · '+E(shortD(k)))+'</span></div>';
 if(!nd||!nd.meals||!nd.meals.length){
  hoy.innerHTML='<div class="glass-card u-card">'+eb+'<p class="u-v" style="margin-top:12px">No hay pauta nutricional para este día. Carga la pauta en Settings › Datos.</p></div>';return}
 const T={ch:0,p:0,g:0,k:0},X={ch:0,p:0,g:0,k:0};
 nd.meals.forEach(m=>{T.ch+=m.ch;T.p+=m.p;T.g+=m.g;T.k+=kc(m);if(m.real){X.ch+=m.real.ch;X.p+=m.real.p;X.g+=m.real.g;X.k+=kc(m.real)}});
 const pct=T.k>0?Math.round(X.k/T.k*100):0,R=40,C=2*Math.PI*R,off=C*(1-Math.min(1,Math.max(0,pct/100)));
 const mac=(c,l,x,t)=>'<li><i class="nh-d '+c+'" aria-hidden="true"></i><span>'+l+'</span><b class="'+c+'">'+nf(x)+'<small>/'+nf(t)+' g</small></b></li>';
 hoy.innerHTML='<div class="glass-card u-card">'+eb
  +'<div class="nh-b"><div class="nh-ring" role="img" aria-label="'+pct+' % del objetivo de kcal registrado"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="'+R+'" fill="none" stroke="var(--bar,#EEECF4)" stroke-width="10"/><circle cx="50" cy="50" r="'+R+'" fill="none" stroke="var(--mch,#4DBF8C)" stroke-width="10" stroke-linecap="round" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+off.toFixed(2)+'" transform="rotate(-90 50 50)"/></svg><b>'+pct+'<small>%</small></b></div>'
  +'<div class="nh-t"><div class="u-big"><b>'+nf(X.k)+'</b><span>de '+nf(T.k)+' kcal</span></div><ul class="nh-m">'+mac('ch','CH',X.ch,T.ch)+mac('p','Proteína',X.p,T.p)+mac('g','Grasas',X.g,T.g)+'</ul></div></div>'
  +'<div class="u-pb" style="margin-top:14px"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="u-pl"><span>Registrado en Comidas</span><b>'+pct+' % del objetivo</b></div></div>'}
let tm=0;
function sched(){clearTimeout(tm);tm=setTimeout(()=>{try{renderHoy()}catch(e){console.error('AFFNUT',e)}},60)}

/* ---------- texto de Comidas: «Settings → Alimentos» ya no existe ---------- */
function patchText(root,re,to){
 if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){if(re.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(re,to)}}
function patchCom(){patchText(cp,/Settings\s*(?:→|›|>)\s*Alimentos/g,'Nutrición › Alimentos')}
if(cp&&window.MutationObserver)new MutationObserver(()=>{patchCom();sched()}).observe(cp,{childList:true,subtree:true});
patchCom();
sr.addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('#days,.wnav'))setTimeout(sched,120)});

/* ---------- Parámetros: recuento por grupo y texto de ayuda ---------- */
function decoPar(){
 const pb=S('parBox');if(!pb)return;
 [].forEach.call(pb.querySelectorAll('details.pg'),d=>{
  const s=d.querySelector('summary');if(!s||s.querySelector('.nu-cnt'))return;
  const n=d.querySelectorAll('input,select,textarea').length;
  if(n){const b=document.createElement('span');b.className='nu-cnt';b.textContent=String(n);s.appendChild(b)}});
 if(moved)patchText(pb,/(?:en\s+)?(?:los\s+)?apartados\s+1,\s*3\s+y\s+5/g,'en «Ajustes principales» (arriba)')}
const pbx=S('parBox');
if(pbx&&window.MutationObserver)new MutationObserver(()=>decoPar()).observe(pbx,{childList:true});
decoPar();

/* ---------- Alimentos: buscador, filtros y favoritos (sobre la lista que ya dibuja aff-alimentos.js) ---------- */
let F='all';
const prefs=()=>{try{const p=JSON.parse(localStorage.getItem('cmpf')||'{}')||{};return{rec:Array.isArray(p.rec)?p.rec:[],fav:Array.isArray(p.fav)?p.fav:[]}}catch(e){return{rec:[],fav:[]}}};
const savePrefs=p=>{try{localStorage.setItem('cmpf',JSON.stringify({rec:p.rec,fav:p.fav}))}catch(e){}};
const idOf=r=>{const b=r.querySelector('[data-i]');return b?String(b.dataset.i):''};
const nameOf=r=>{const b=r.querySelector('.ft>b')||r.querySelector('b');return b?b.textContent:r.textContent};
function tagCards(){
 if(!fods)return;
 const fl=$('flist'),fm=$('fok'),bk=$('foodImportFile');
 const top=n=>{while(n&&n.parentNode&&n.parentNode!==fods)n=n.parentNode;return n&&n.parentNode===fods?n:null};
 const a=top(fl),b=top(fm),c=top(bk);
 if(a&&a!==b&&a!==c)a.classList.add('nu-fl');
 if(b&&b!==c)b.classList.add('nu-fm');
 if(c)c.classList.add('nu-bk')}
function decoAli(){
 if(!fods)return;const P=prefs();
 [].forEach.call(fods.querySelectorAll('.fr'),r=>{
  const id=idOf(r),eb=r.querySelector('[data-a="ed"]');if(!id||!eb)return;
  let s=r.querySelector('.nu-star');
  if(!s){s=document.createElement('button');s.type='button';s.className='nu-star';s.setAttribute('data-fv',id);s.setAttribute('aria-label','Favorito: '+nameOf(r).trim());eb.parentNode.insertBefore(s,eb)}
  const on=P.fav.indexOf(id)>-1;
  if(s.getAttribute('aria-pressed')!==String(on)){s.setAttribute('aria-pressed',String(on));s.classList.toggle('on',on);s.innerHTML=ICON.star(on)}
  else if(!s.firstChild)s.innerHTML=ICON.star(on)})}
function applyAli(){
 if(!fods||!bar)return;
 const qi=$('nuAliQ'),q=nrm(qi?qi.value:'').split(/\s+/).filter(Boolean),P=prefs(),rows=[].slice.call(fods.querySelectorAll('.fr'));let shown=0;
 rows.forEach(r=>{
  const id=idOf(r),nm=nrm(nameOf(r));let ok=q.every(t=>nm.indexOf(t)>-1);
  if(ok&&F==='fav')ok=!!id&&P.fav.indexOf(id)>-1;
  if(ok&&F==='rec')ok=!!id&&P.rec.indexOf(id)>-1;
  r.classList.toggle('nu-hide',!ok);if(ok)shown++});
 const n=$('nuAliN');
 if(n)n.textContent=!rows.length?'':(shown===rows.length?rows.length+(rows.length===1?' alimento':' alimentos'):shown?shown+' de '+rows.length+' alimentos':(q.length?'Sin coincidencias.':F==='fav'?'Aún no hay favoritos. Marca la estrella de un alimento.':'Aún no hay recientes.'))}
let am=0;
function runAli(){clearTimeout(am);am=setTimeout(()=>{try{tagCards();decoAli();applyAli()}catch(e){console.error('AFFNUT alimentos',e)}},0)}
if(fods&&bar){
 bar.addEventListener('input',e=>{if(e.target.id==='nuAliQ')applyAli()});
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;F=b.dataset.f;
  [].forEach.call(bar.querySelectorAll('[data-f]'),x=>{const on=x.dataset.f===F;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false')});applyAli()});
 fods.addEventListener('click',e=>{const s=e.target.closest('.nu-star');if(!s)return;
  const id=s.dataset.fv,P=prefs(),i=P.fav.indexOf(id);if(i>-1)P.fav.splice(i,1);else P.fav.push(id);savePrefs(P);decoAli();applyAli()});
 if(window.MutationObserver)new MutationObserver(runAli).observe(fods,{childList:true,subtree:true});
 runAli()}

/* ---------- cambio de vista ---------- */
function setView(v){
 if(VIEWS.indexOf(v)<0)v='hoy';
 V=v;paint();
 if(V==='hoy'){try{if(window.CMD&&typeof CMD.sync==='function')CMD.sync()}catch(e){console.error('AFFNUT CMD.sync',e)}renderHoy()}
 else if(V==='alimentos')runAli();
 else decoPar()}
document.addEventListener('aff-view',e=>{
 const d=e.detail||{};
 if(d.n===10)setView(d.v||'hoy');
 header(d.n)});
tg.addEventListener('click',()=>{plan=!plan;paint()});
help.addEventListener('click',()=>{helpOn=!helpOn;paint()});
/* la edición manual se abre sola cuando el día es manual, de archivo o sin pauta automática (ahí es lo único que se puede editar), y se cierra al volver a automático */
const man=S('nuMan'),ai=S('autoInfo');let lastMan=null;
function syncMan(){
 if(!man||!ai)return;
 const m=/Editada a mano|Pauta cargada desde un archivo|sin pauta automática/i.test(ai.textContent||'');
 if(m!==lastMan){if(lastMan!==null||m)man.open=m;lastMan=m}}
if(ai&&man){if(window.MutationObserver)new MutationObserver(syncMan).observe(ai,{childList:true,subtree:true,characterData:true});syncMan()}

paint();renderHoy();
window.AFFNUT={version:'v252',vista:()=>V,show:v=>{if(window.AFFNAV&&AFFNAV.view)AFFNAV.view(10,v);else setView(v)},render:()=>{renderHoy();decoPar();runAli()},movidos:moved};
}catch(e){console.error('AFFNUT (aff-nutri.js): se revierte',e);rollback()}
}catch(e){console.error('AFFNUT (aff-nutri.js)',e)}})();
