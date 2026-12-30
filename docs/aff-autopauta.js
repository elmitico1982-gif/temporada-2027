/* AFF · aff-autopauta.js (v211; v205; v199) · Pauta de avituallamiento automática desde Inicio
   Reglas aprobadas el 25-12-2026:
   1) Objetivo de CH = intra de Nutrición del día. El ajuste guardado en «Según el entrenamiento» no cambia.
   2) La pauta se carga sola en Avituallamiento al dibujarse Inicio, sin botón ni cambio de pantalla.
   3) Se recalcula si cambia la sesión o la cifra de Nutrición; no pisa una pauta modificada a mano ese día.
   4) Sin intra de Nutrición no se genera nada.
   5) Aviso de CH solo si la pauta se desvía 15 g o más.
   v192: la tarjeta de Inicio detalla cada bidón y cada bolsa (maltodextrina, fructosa, Evolytes, CH y sodio).
   v199: espera a que Nutrición y los datos terminen de cargar (primera apertura sin datos guardados); abre Avituallamiento
   con la pauta de hoy; expone la sesión (nombre y minutos sin potencia) y «Volver a la automática»; los toques en
   «Por duración» también cuentan como cambio a mano.
   No modifica otros ficheros: envuelve AFFDIA.avitPlan y AFFDIA.coherencia y retoca la tarjeta de Inicio.
   Se carga el último. Para desactivarlo, quitar su línea de index.html. */
(function(){try{
if(window.AFFAUTO)return;
const $=id=>document.getElementById(id),ini=$('ini'),root=$('avAutoRoot'),D=window.AFFDIA;
if(!ini||!root||!D||!D.avitPlan||!window.AFFINI||!window.AFA)return;
const AK='aa-avit-v1',MK='aa-avit-auto-v1',LIM=15;
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const nf=x=>Math.round(x).toLocaleString('es-ES');
const manual=()=>jget(MK,{}).manual===today();
/* v235: la automática de hoy, quitada por el usuario (cuenta como cambio a mano: no se vuelve a cargar sola) */
const quitada=()=>{const m=jget(MK,{});return m.manual===today()&&!!m.quitada};
const setQuitada=()=>{try{localStorage.setItem(MK,JSON.stringify({manual:today(),quitada:1}))}catch(e){}};
const setManual=v=>{try{localStorage.setItem(MK,JSON.stringify(v?{manual:today()}:{}))}catch(e){}};
/* misma conversión de bloques que Inicio (aff-inicio.js: toAvit) */
const ZN=['Recuperación','Resistencia','Paso','Sweet Spot','Threshold','Alta intensidad','Anaeróbico'];
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const toAvit=B=>B.map(b=>{const p=Math.round((b.p1+b.p2)/2);return{n:ZN[zOf(p)-1],min:b.s/60,pct:p}});
const sig=B=>B.map(b=>(+(+b.min).toFixed(2))+'|'+b.pct).join(';');
/* sesiones de bici pendientes de hoy con intra previsto por Nutrición */
function targets(){
 try{const td=today(),I=window.NUT&&NUT.intra?NUT.intra(td):null;
  return AFFINI.sessions(td).filter(s=>s.kind==='bici'&&!s.done&&s.blocks).map(s=>{
   const n=AFFINI.needIntra(s,I);if(!(n.need&&(n.src==='nut'||n.src==='hoja')&&n.g>0))return null;
   const B=toAvit(s.blocks),h=B.reduce((a,b)=>a+b.min,0)/60;if(!(h>0))return null;
   const min=Math.round((+s.s||0)/60),miss=Math.max(0,min-Math.round(h*60));
   return{B,k:sig(B),g:n.g,src:n.src,chh:s.hoja&&n.chh?n.chh:Math.round(n.g/h*10)/10,i:s.pj!=null?s.pj:-1,name:s.name||'',min,miss}}).filter(Boolean).map(t=>window.AFFSR?AFFSR.ajusta(t):t)}catch(e){return[]}}
const params=()=>{
 const p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false},jget(AK,{}).p||{}),NA=window.AVNAR||[[0,0,550],[0,0,550],[0,0,550]];
 p.na=NA[Math.min(2,Math.max(0,+p.calor||0))][2];return window.AFFCD?AFFCD.para(p,today()):p};

/* la tarjeta de Inicio se calcula con el objetivo de Nutrición */
const plan0=D.avitPlan,coh0=D.coherencia;
D.avitPlan=function(B){
 const t=B&&targets().find(x=>(x.k0||x.k)===sig(B)||x.k===sig(B));if(!t)return plan0.apply(this,arguments);
 const p=params(),q=Object.assign({},p,{ch:t.chh,calor:+p.calor,rf:+p.rf||0,na:+p.na||0});
 const r=AFA.plan((t.k0?t.B:B).map(b=>({n:b.n,min:b.min,pct:b.pct,km:'',sl:'',obs:''})),q);
 r.ch_obj=t.chh;r.autoG=t.g;
 if(Math.abs(r.CH-t.g)<LIM&&r.val)r.val=r.val.map(v=>!v.ok&&/^CH(\/h| totales)/.test(v.t)?Object.assign({},v,{soft:1}):v);
 return r};
D.coherencia=function(td,r,intReal,warns){
 if(!r||r.autoG==null)return coh0?coh0.apply(this,arguments):warns;
 const d=Math.abs(r.CH-r.autoG);
 if(d>=LIM)warns.push('Con tus productos la pauta lleva '+nf(r.CH)+' g CH y Nutrición prevé '+nf(r.autoG)+' g. Diferencia: '+nf(d)+' g.');
 return warns};

/* carga en Avituallamiento por sus propios controles, sin cambiar de pantalla */
let done='',mine=null;
const key=t=>today()+'#'+t.k+'#'+t.g+'#'+JSON.stringify(Object.assign(params(),{ch:0}))+'#'+(localStorage.getItem('avit')||'')+'#'+(window.AFFHOJA?AFFHOJA.sig():'')+'#'+(window.AFFSR?AFFSR.sig():'')+'#'+(window.AFFSUD&&AFFSUD.sig?AFFSUD.sig():'');
function load(t){
 const k=key(t);
 if(done===k&&AFA.res())return true;
 const q=s=>root.querySelector(s);
 const ev=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
 let saved=null;
 try{
  if(!$('aaT')){const m=q('[data-a="mi"]');if(!m)return false;m.click()}
  const ta=$('aaT'),lt=q('[data-a="lt"]');if(!ta||!lt)return false;
  ev(ta,'Sesión de hoy\n'+t.B.map(b=>'- '+b.n+' '+(+(+b.min).toFixed(2))+'m '+b.pct+'%').join('\n'));
  lt.click();
  const ch=q('input[data-p="ch"]'),go=q('[data-a="go"]');if(!ch||!go)return false;
  saved=ch.value;ev(ch,String(t.chh));go.click();
  if(!AFA.res())return false;
  done=k;mine=AFA.res();
  if(window.AVMODE)AVMODE.set('auto');
  const out=$('aaOut');
  if(out)out.insertAdjacentHTML('beforebegin','<p class="u-note">Pauta automática: '+nf(t.g)+' g CH ('+nf(t.chh)+' g/h) según '+(t.src==='hoja'?'tu cifra de la hoja':'Nutrición')+'. Tu CH objetivo guardado ('+String(+saved)+' g/h) no cambia.</p>');
  return true
 }catch(e){console.error('Pauta automática',e);return false}
 finally{const ch=q('input[data-p="ch"]');if(ch&&saved!==null){ev(ch,saved);const s=$('aaSum');if(s)s.textContent=s.textContent.replace(/CH \S+ g\/h/,'CH '+saved+' g/h')}}}

/* v205: la tarjeta la dibuja aff-inicio.js con la pauta de Avituallamiento; aquí solo se carga y, si cambia, se redibuja Inicio */
function run(){
 const T=targets();if(!T.length||manual())return;
 const antes=AFA.res();
 if(load(T[0])&&AFA.res()!==antes){window.ini();if(window.AVRUTA)AVRUTA.draw()}}

/* solo los gestos reales del usuario cuentan como cambio a mano (isTrusted) */
const touched=e=>{if(e.isTrusted&&e.target.closest&&e.target.closest('[data-a],[data-pk],[data-ap],input,textarea,select'))setManual(true)};
const durTouched=e=>{if(e.isTrusted&&e.target.closest&&e.target.closest('button,input,select'))setManual(true)};
['click','input','change'].forEach(n=>{root.addEventListener(n,touched,true);const c=$('avPlan');if(c&&n==='click')c.addEventListener(n,touched,true);
 ['avDur','avMode'].forEach(id=>{const d=$(id);if(d)d.addEventListener(n,durTouched,true)})});
ini.addEventListener('click',e=>{if(!e.target.closest('[data-autopauta]'))return;setManual(false);done='';window.ini()});

let pend=false;
new MutationObserver(()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;run()},0)}).observe(ini,{childList:true});
/* primera apertura: la cifra de Nutrición y los datos llegan después del primer dibujo de Inicio */
let seen=null,ticks=0;
const state=()=>JSON.stringify(targets().map(t=>[t.k,t.g,t.i]));
const watch=setInterval(()=>{const s=state();if(seen!==null&&s!==seen){window.ini();if(window.AVRUTA)AVRUTA.draw()}seen=s;if(++ticks>=30)clearInterval(watch)},800);
/* v211: la hoja de ruta cambia la etapa de hoy y hay que volver a cargarla */
function reset(){done='';if(window.AFA&&AFA.stale&&!manual())AFA.stale();window.ini()}
function back(){setManual(false);done='';const T=targets();if(T.length)load(T[0]);window.ini()}
window.AFFAUTO={version:'v235',quitada,setQuitada,olvida:()=>{done='';mine=null},reset,run,targets,manual,setManual,back,own:r=>!!r&&r===mine};
window.ini();
run();
seen=state();
}catch(e){console.error('Pauta automática (aff-autopauta.js)',e)}})();
