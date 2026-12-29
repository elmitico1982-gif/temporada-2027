/* AFF · aff-nav.js (v196; v195; v194; v193; v125, fase 1.14h; v124, fase 1.14g; v118, fase 1.14e) — navegación del diseño B
   Menú desplegable de 7 entradas (maqueta «Menu-desplegable»), pestañas internas por pantalla y cabecera interior (menú + título + fecha + campana).
   v195: Temporada gana Resumen (página 3, vista «res», aff-resumen.js). Abrir la página 3 sin pedir vista sigue llevando a Forma (enlaces antiguos).
   v194: Temporada pasa a Análisis · Plan · Objetivos. Una pestaña puede abarcar varias páginas o vistas («sub»): Análisis = página 3 (Forma) y 6 (rend · niveles);
     Objetivos = página 2 (pruebas · pacing · calor). El selector interior lo pinta aff-temporada.js. Los números de página no cambian.
   v193: Fuerza pasa a Hoy (vista «sesion», sin cambiar el nombre interno) · Músculos · Progreso. No cambia nada más.
   v125: Settings (n=8) pasa a tener tres vistas: datos · copia · temporada (Datos · Copia y sincronización · Temporada). Las muestra aff-settings.js (que va justo antes que este módulo). No cambia nada más.
   v124: Fuerza (n=4: sesion · evolucion · historial) y Bienestar (n=5: tend · turno · pasos) pasan a tener vistas; Temporada y Settings no cambian.
   NO sustituye a tab(n): se monta encima. Se carga el ÚLTIMO de la cadena que envuelve tab() (después de aff-avit.js, aff-avit-plan.js, aff-turnos.js, aff-calendario.js y aff-nutri.js).
   - Las páginas siguen siendo #p1…#p13 y los botones #t1…#t13 siguen existiendo (ocultos, dentro de #sidebar): aff-core.js los necesita al arrancar
     y aff-avit-plan.js escucha el clic de #t1. Este módulo navega con #tN.click(), es decir, por el mismo camino que antes.
   - tab(12) sigue abriendo Avituallamiento en modo automático (lo resuelve aff-avit.js); aquí el 12 se trata como la pestaña «Avituallamiento».
   - Las pestañas internas llaman a tab(n) con el número de página real. Solo se muestran las que ya existen como página (n definido);
     las que llegan en fases posteriores están en la configuración con «pend» y no se pintan: cuando existan, basta con poner su n.
   - v117: varias pestañas pueden compartir página («vistas»): {n:7,v:'mes'}, {n:7,v:'dia'}, {n:7,v:'turnos'}. Cambiar de vista dentro de la misma página NO llama a tab():
     guarda la vista (ST.v[n]) y avisa con el evento «aff-view» de document, detail {n, v}. El evento se emite también tras cada tab(n) (v = vista vigente de esa página, o null si no tiene vistas),
     y es lo que usa aff-calendario.js para mostrar Mensual, Diaria o Turnos.
   - v118: Nutrición = {n:10,v:'hoy'}, {n:10,v:'alimentos'}, {n:1} Avituallamiento, {n:10,v:'param'}. La pestaña transitoria «Comidas» (página 11) desaparece: sus botones («Abrir Comidas» de Inicio, etc.)
     siguen llamando a tab(11)/#t11 y aquí se redirigen a Nutrición › Hoy (el panel de Comidas ya vive allí, ver aff-nutri.js).
   API: AFFNAV.open() · close() · go(n[,v]) · view(n,v) · viewOf(n) · sync() · state() · groups (configuración editable). */
(function(){try{
if(window.AFFNAV)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(d,s)=>'<svg width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
/* iconos de la maqueta (24 × 24, trazo 2) */
const IC={
home:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
food:'<path d="M12 7c-3-3-8-1-8 4 0 5 3 9 5 9 1 0 2-.7 3-.7s2 .7 3 .7c2 0 5-4 5-9 0-5-5-7-8-4zM12 7c0-2 1-4 3-5"/>',
gym:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
bell:'<path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 21a2 2 0 0 0 4 0"/>',
chev:'<path d="M9 6l6 6-6 6"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>'};

/* Configuración. Cada grupo es una entrada del menú; sus pestañas son páginas reales (n = número de #pN).
   Una pestaña sin n todavía no existe (pend = fase en la que llega): no se pinta ni se cuenta en el subtítulo del menú.
   v = vista dentro de una página compartida por varias pestañas (v117). tmp = pestaña transitoria que desaparece en esa fase. */
const GROUPS=[
 {id:'inicio',t:'Inicio',ic:'home',tabs:[{n:9,l:'Inicio'}]},
 {id:'calendario',t:'Calendario',ic:'cal',tabs:[{n:7,v:'mes',l:'Mensual'},{n:7,v:'dia',l:'Diaria'},{n:7,v:'turnos',l:'Turnos'}]},
 {id:'nutricion',t:'Nutrición',ic:'food',tabs:[{n:10,v:'hoy',l:'Hoy'},{n:10,v:'hist',l:'Historial'},{n:1,l:'Avituallamiento'},{n:10,v:'alimentos',l:'Alimentos'}]},
 {id:'fuerza',t:'Fuerza',ic:'gym',tabs:[{n:4,v:'sesion',l:'Hoy'},{n:4,v:'musculos',l:'Músculos'},{n:4,v:'progreso',l:'Progreso'}]},
 {id:'temporada',t:'Temporada',ic:'trend',tabs:[{n:3,v:'res',l:'Resumen'},{n:3,v:'forma',l:'Análisis',sub:[{n:6,v:'rend'},{n:6,v:'niveles'}]},{n:13,l:'Plan'},{n:2,v:'pruebas',l:'Objetivos',sub:[{n:2,v:'pacing'},{n:2,v:'calor'}]}]},
 {id:'bienestar',t:'Bienestar',ic:'heart',tabs:[{n:5,v:'tend',l:'Hoy'},{n:5,v:'turno',l:'Por turno'},{n:5,v:'pasos',l:'Pasos'}]},
 {id:'settings',t:'Settings',ic:'cog',tabs:[{n:8,v:'datos',l:'Datos'},{n:8,v:'copia',l:'Copia y sincronización'},{n:8,v:'temporada',l:'Temporada'}]}
];
const avail=g=>g.tabs.filter(t=>t.n!=null);
const pages=t=>[t].concat(t.sub||[]);
const has=(t,n)=>pages(t).some(p=>p.n===n);
const isAt=(t,n,v)=>pages(t).some(p=>p.n===n&&(!p.v||p.v===v));
const LINK={3:'forma'};let INGO=false;   /* vista de los enlaces que solo dan la página */
const groupOf=n=>GROUPS.find(g=>g.tabs.some(t=>has(t,n)))||GROUPS[0];
const ST={open:false,n:9,g:null,tg:null,opener:null,tm:0,v:{}};
const root=document.documentElement;
const reduced=()=>{try{return window.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
/* vista vigente de una página: la elegida o, si no hay, la de su primera pestaña con vista (null si la página no tiene vistas) */
function viewOf(n){
 if(ST.v[n])return ST.v[n];
 let t=null;groupOf(n).tabs.some(x=>t=pages(x).find(p=>p.n===n&&p.v));return t?t.v:null}

/* ---------- fecha de la cabecera ---------- */
function setDate(){const e=$('dd');if(!e)return;const d=new Date(),W=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
 e.textContent=W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()}

/* ---------- menú desplegable ---------- */
let ov=null;
function season(){try{return typeof TEMP_L==='string'?TEMP_L:'Temporada 2027'}catch(e){return'Temporada 2027'}}
function build(){
 ov=document.createElement('div');ov.id='nvMenu';ov.className='nv-ov';ov.hidden=true;
 ov.innerHTML='<div class="nv-sheet" role="dialog" aria-modal="true" aria-labelledby="nvMenuT">'
  +'<div class="nv-sh"><button type="button" class="nv-ib nv-x" data-nv="close" aria-label="Cerrar menú">'+svg(IC.x)+'</button><h2 id="nvMenuT">Menú</h2>'
  +'<button type="button" class="nv-ib nv-bell" data-nv="bell" aria-label="Alertas">'+svg(IC.bell)+'<span class="notification-dot nv-mdot" hidden></span></button></div>'
  +'<nav aria-label="Secciones" class="nv-nav">'+GROUPS.map(g=>{const a=avail(g),sub=a.length>1?a.map(t=>t.l).join(' · '):'';
   return'<button type="button" class="nv-it" data-g="'+g.id+'"><span class="nv-ic">'+svg(IC[g.ic])+'</span><span class="nv-tx"><span class="nv-t">'+esc(g.t)+'</span>'+(sub?'<span class="nv-s">'+esc(sub)+'</span>':'')+'</span><span class="nv-ch">'+svg(IC.chev,18)+'</span></button>'}).join('')+'</nav>'
  +'<div class="nv-ft"><div class="nv-av" aria-hidden="true">AL</div><div><div class="nv-nm">Alfredo</div><div class="nv-rl" id="nvRole"></div></div></div><div class="nv-gr" aria-hidden="true"></div></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',e=>{
  if(e.target===ov){close();return}
  const b=e.target.closest('[data-nv],[data-g]');if(!b)return;
  if(b.dataset.nv==='close'){close();return}
  if(b.dataset.nv==='bell'){close(false);try{window.scrollTo(0,0)}catch(x){}
   try{if(window.BELL&&typeof window.bell==='function'){window.BELL.open=true;window.bell()}}catch(x){console.error('AFFNAV.bell',x)}
   const hb=$('bell');if(hb)hb.focus();return}
  const g=GROUPS.find(x=>x.id===b.dataset.g);if(!g)return;
  const same=ST.g&&ST.g.id===g.id;
  close();
  if(!same){const t0=avail(g)[0];go(t0.n,t0.v)}});
 ov.addEventListener('keydown',e=>{
  if(e.key==='Tab'){const f=[].filter.call(ov.querySelectorAll('button'),b=>!b.hidden&&b.offsetParent!==null);if(!f.length)return;
   const i=f.indexOf(document.activeElement);
   if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){const its=[].slice.call(ov.querySelectorAll('.nv-it')),i=its.indexOf(document.activeElement);
   if(i<0)return;e.preventDefault();its[(i+(e.key==='ArrowDown'?1:its.length-1))%its.length].focus()}});
}
function mark(){
 if(!ov)return;
 [].forEach.call(ov.querySelectorAll('.nv-it'),b=>{if(ST.g&&b.dataset.g===ST.g.id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const r=$('nvRole');if(r)r.textContent='Ciclista · '+season();
 const d=ov.querySelector('.nv-mdot'),bd=$('bdot');
 if(d){let on=false;try{on=!!bd&&getComputedStyle(bd).display!=='none'}catch(e){}d.hidden=!on}}
function open(){
 if(ST.open)return;if(!ov)build();
 ST.open=true;ST.opener=document.activeElement;clearTimeout(ST.tm);mark();
 ov.hidden=false;void ov.offsetWidth;ov.classList.add('open');
 root.classList.add('nv-lock');const dash=document.querySelector('.dashboard');if(dash)dash.inert=true;
 const m=$('mtog');if(m)m.setAttribute('aria-expanded','true');
 const f=ov.querySelector('.nv-it[aria-current]')||ov.querySelector('.nv-it');if(f)f.focus()}
function close(restore){
 if(!ST.open)return;ST.open=false;
 ov.classList.remove('open');root.classList.remove('nv-lock');const dash=document.querySelector('.dashboard');if(dash)dash.inert=false;
 const m=$('mtog');if(m)m.setAttribute('aria-expanded','false');
 clearTimeout(ST.tm);ST.tm=setTimeout(()=>{if(!ST.open)ov.hidden=true},reduced()?0:230);
 if(restore!==false){const t=ST.opener&&ST.opener.isConnected&&ST.opener.focus?ST.opener:m;if(t)t.focus()}}

/* ---------- navegación ---------- */
/* Se navega por el botón #tN (oculto): mismo camino que antes (onclick del core → tab() con todos sus envoltorios + oyente de #t1). */
/* Si el panel de alertas está abierto (el core lo abre solo cuando hay alertas) tapa la cabecera y las pestañas: al navegar se cierra. */
function hideAlerts(){try{if(window.BELL&&window.BELL.open&&typeof window.bell==='function'){window.BELL.open=false;window.bell()}}catch(e){console.error('AFFNAV.alerts',e)}}
/* go(n[,v]): abre la página n; con v fija antes la vista de esa página (la lee sync() al terminar tab()). La antigua página 11 (Comidas) es Nutrición › Hoy (v118). */
function go(n,v){hideAlerts();if(n===11){n=10;v=v||'hoy'}v=v||LINK[n];if(v)ST.v[n]=v;const b=$('t'+n);INGO=true;try{if(b&&typeof b.click==='function')b.click();else if(typeof window.tab==='function')window.tab(n)}finally{INGO=false}}
/* view(n,v): como go(), pero si ya estás en la página n solo cambia la vista (sin tab(): no recarga ni sube la pantalla). */
function view(n,v){
 if(n===11){n=10;v=v||'hoy'}
 if(ST.n===n&&ST.g){hideAlerts();if(v)ST.v[n]=v;renderTabs(ST.g,n);emit()}
 else go(n,v)}
function current(){for(let i=1;i<=13;i++){const p=$('p'+i);if(p&&!p.classList.contains('hidden'))return i}return 9}
function emit(){try{document.dispatchEvent(new CustomEvent('aff-view',{detail:{n:ST.n,v:viewOf(ST.n)}}))}catch(e){console.error('AFFNAV.emit',e)}}

/* ---------- pestañas internas ---------- */
function renderTabs(g,n){
 const el=$('nvTabs');if(!el)return;
 const a=avail(g);
 if(a.length<2){el.hidden=true;el.innerHTML='';ST.tg=null;return}
 if(ST.tg!==g.id){
  el.innerHTML=a.map(t=>'<button type="button" role="tab" class="nv-tab" data-n="'+t.n+'"'+(t.v?' data-v="'+t.v+'"':'')+' id="nvt'+t.n+(t.v||'')+'" aria-controls="p'+t.n+'">'+esc(t.l)+'</button>').join('');
  [].forEach.call(el.children,(b,i)=>b.affTab=a[i]);
  ST.tg=g.id;el.scrollLeft=0}
 el.hidden=false;
 const cv=viewOf(n);
 [].forEach.call(el.querySelectorAll('.nv-tab'),b=>{const on=b.affTab?isAt(b.affTab,n,cv):+b.dataset.n===n&&(!b.dataset.v||b.dataset.v===cv);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
 const s=el.querySelector('[aria-selected="true"]');if(!s&&el.firstElementChild)el.firstElementChild.tabIndex=0;
 if(s){const l=s.offsetLeft,r=l+s.offsetWidth;if(l<el.scrollLeft)el.scrollLeft=Math.max(0,l-8);else if(r>el.scrollLeft+el.clientWidth)el.scrollLeft=r-el.clientWidth+8}}

/* ---------- sincronizar cabecera, pestañas y menú con la página mostrada ---------- */
function sync(n){
 if(n===12)n=1;                       /* «Avituallamiento automático»: es la pestaña Avituallamiento (aff-avit.js ya fijó el modo) */
 if(n===11)n=10;                      /* Comidas ya no es página propia: vive en Nutrición › Hoy (v118) */
 if(!(n>=1&&n<=13))n=current();
 if(n!==10&&ST.v[10]==='param')ST.v[10]='hoy';   /* v253: Ajustes no es una pestaña: al volver a Nutrición se abre Hoy */
 const g=groupOf(n);ST.n=n;ST.g=g;
 const t=$('av');if(t)t.textContent=g.t;   /* título = nombre del grupo (el core escribe el de la página) */
 root.setAttribute('data-nv-page',String(n));
 renderTabs(g,n);mark();emit()}

/* ---------- arranque ---------- */
const mt=$('mtog'),tabs=$('nvTabs');
if(mt){mt.onclick=null;mt.setAttribute('aria-haspopup','dialog');mt.setAttribute('aria-controls','nvMenu');mt.setAttribute('aria-expanded','false');
 mt.addEventListener('click',()=>{ST.open?close():open()})}
if(tabs){
 tabs.addEventListener('click',e=>{const b=e.target.closest('.nv-tab');if(!b)return;const n=+b.dataset.n,v=b.dataset.v||null;
  if(b.affTab&&b.affTab.sub&&isAt(b.affTab,ST.n,viewOf(ST.n)))return;   /* ya estás dentro de esa pestaña: no salta a su primera vista */
  if(n!==ST.n)go(n,v);else if(v&&v!==viewOf(n))view(n,v)});
 tabs.addEventListener('keydown',e=>{
  const k=e.key;if(k!=='ArrowRight'&&k!=='ArrowLeft'&&k!=='Home'&&k!=='End')return;
  const bs=[].slice.call(tabs.querySelectorAll('.nv-tab')),i=bs.indexOf(document.activeElement);if(i<0)return;e.preventDefault();
  const j=k==='Home'?0:k==='End'?bs.length-1:(i+(k==='ArrowRight'?1:bs.length-1))%bs.length;
  bs.forEach(b=>b.tabIndex=-1);bs[j].tabIndex=0;bs[j].focus()})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ST.open){e.preventDefault();close()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setDate()});

/* envoltorio de tab(): el más externo de la cadena (aff-avit → aff-avit-plan → aff-turnos → aff-nav).
   v118: tab(11) (Comidas) se convierte en tab(10) con la vista «Hoy» de Nutrición, donde ahora está el panel de Comidas. */
if(typeof window.tab==='function'){
 const t0=window.tab;
 window.tab=function(n){let r;if(n===11){n=10;ST.v[10]='hoy'}
  if(!INGO&&LINK[n])ST.v[n]=LINK[n];
  try{r=t0.apply(this,[n].concat([].slice.call(arguments,1)))}finally{try{sync(n)}catch(e){console.error('AFFNAV.sync',e)}}return r}}
setDate();sync(current());
window.AFFNAV={version:'v253',groups:GROUPS,open,close,go,view,viewOf,sync:()=>sync(current()),state:()=>({n:ST.n,grupo:ST.g&&ST.g.id,vista:viewOf(ST.n),abierto:ST.open})};
}catch(e){console.error('AFFNAV (aff-nav.js)',e)}})();
