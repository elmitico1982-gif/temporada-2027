/* AFF · aff-settings.js (v125, fase 1.14h) — Settings en tres vistas del diseño B
   Settings (#p8) tiene tres pestañas internas que comparten página («vistas», ver aff-nav.js v117): Datos · Copia y sincronización · Temporada.
   Este módulo SOLO muestra u oculta bloques de #p8 según la vista (atributo data-sv en #p8 y data-st en cada bloque; el CSS está en aff-settings.css).
   No dibuja nada ni cambia ningún id: #fall #fres #svs .upm[data-m] #sst #xio #bkp #sync #ftpreg (#fd #fk #f20 #ff #fadd) #cierre siguen siendo los de siempre
   y los siguen dibujando aff-core.js / aff-pantallas.js / aff-extras.js / aff-sync.js / aff-cierre.js. Si este módulo no arrancase, Settings se ve entera (como en v124).
   Además:
   - Alertas de la campana (goAlert del core): cada alerta apunta a un id de Settings; antes de que el core haga el scroll se abre la vista donde está ese bloque
     (fall, sst → Datos · bkp → Copia y sincronización · ftpreg, cierre → Temporada).
   - «Registrar un test en Settings» (Temporada › Rendimiento, aff-temporada.js) abre Settings › Temporada, donde está el registro de FTP.
   - Subtítulo de la cabecera (#dd): nombre de la pestaña; al salir de Settings se restaura la fecha.
   API: AFFSET.vista() · AFFSET.show(v) · AFFSET.version. */
(function(){try{
if(window.AFFSET)return;
const $=id=>document.getElementById(id),p8=$('p8');
if(!p8)return;
const VIEWS={datos:'Datos',copia:'Copia y sincronización',temporada:'Temporada'};
const ALERT_VIEW={fall:'datos',sst:'datos',bkp:'copia',ftpreg:'temporada',cierre:'temporada'};
const ST={v:'datos',on:false,prev:null,mine:null};

/* fecha con el formato de la cabecera (misma que aff-nav.js) */
function dateTxt(){const d=new Date(),W=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
 return W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()}
/* subtítulo de la cabecera: lo escribo solo si sigue siendo mío al salir (otro módulo puede haberlo cambiado ya) */
function header(show){
 const e=$('dd');if(!e)return;
 if(show){if(!ST.on){ST.prev=e.textContent;ST.on=true}ST.mine=VIEWS[ST.v];e.textContent=ST.mine}
 else if(ST.on){ST.on=false;if(e.textContent===ST.mine)e.textContent=ST.prev||dateTxt();ST.mine=null;ST.prev=null}}
function show(v){
 if(!VIEWS[v])v=ST.v;
 ST.v=v;p8.setAttribute('data-sv',v);header(true)}

document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===8)show(d.v);else header(false)});

/* alertas de la campana: abrir la vista del bloque antes de que el core haga scroll */
{const g0=window.goAlert;
 if(typeof g0==='function')window.goAlert=function(i){
  try{const g=(window.ALERT_GO||[])[i],v=g&&g[0]===8?ALERT_VIEW[g[1]]:null;if(v&&window.AFFNAV&&AFFNAV.view)AFFNAV.view(8,v)}catch(er){console.error('AFFSET (alertas)',er)}
  return g0.apply(this,arguments)}}

/* «Registrar un test en Settings» (aff-temporada.js llama a AFFNAV.go(8) y hace scroll a #ftpreg): se abre antes la vista Temporada.
   Escucha en captura para ir por delante del manejador de aff-temporada.js. */
document.addEventListener('click',e=>{
 const b=e.target&&e.target.closest&&e.target.closest('[data-tp-go="ftp"]');if(!b)return;
 try{if(window.AFFNAV&&AFFNAV.go)AFFNAV.go(8,'temporada')}catch(er){console.error('AFFSET (ir al registro de FTP)',er)}},true);

/* si Settings ya estaba a la vista cuando carga el módulo (poco probable: arranca en Inicio) */
if(!p8.classList.contains('hidden'))show(window.AFFNAV&&AFFNAV.viewOf?AFFNAV.viewOf(8):'datos');
window.AFFSET={version:'v125',vista:()=>ST.v,show:v=>{if(window.AFFNAV&&AFFNAV.view)AFFNAV.view(8,v);else show(v)}};
}catch(e){console.error('AFFSET (aff-settings.js)',e)}})();
