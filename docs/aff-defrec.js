/* AFF · aff-defrec.js (v213) — «Déficit según recuperación» (cola nº 5). La web propone, tú confirmas: nunca se aplica solo.
   - Solo hoy. Usa el campo de siempre «Déficit de hoy» (#dH) del motor: aceptar escribe 0; deshacer lo deja como estaba (vacío).
     Solo se recalculan las comidas abiertas; el intra, las comidas cerradas, la pauta guardada y Avituallamiento no cambian.
   - Se propone con Preparación en precaución o comprometida, con menos de 6 h de sueño o con síntomas en el chequeo de hoy.
   - No sale con el plan ya a déficit 0 (o terminado), modo etapas, pauta manual, «Déficit planificado» escrito a mano
     o algo escrito a mano en «Déficit de hoy».
   - Las cifras («Suma X kcal; queda un déficit de Y» y el reparto) salen del propio motor: se calcula con y sin el 0 y se deja
     todo como estaba. No se duplica ningún cálculo.
   Clave «aff-deficit-rec-v1» = {v:1, desde?, d:{fecha:{a:'ok'|'no'|'x', m:[motivos], prev, t}}}  ('x' = deshecho o sustituido a mano)
   No toca aff-nutricion.js, aff-core.js, el Planificador ni la Preparación. No escribe en Intervals.
   Marcha atrás: claude/v213/LEEME_v213.md. API: AFFDEF {version, key, cache(k,st), render(), estado()} */
(function(){try{
if(window.AFFDEF)return;
const $=id=>document.getElementById(id);
const host=$('nutri'),panel=$('cpanel');
if(!host||!host.shadowRoot||!panel||!window.NUT||typeof NUT._s!=='function'||!window.AFFDIA||typeof AFFDIA.nutDay!=='function'||typeof AFFDIA.recalcDe!=='function')return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id);
if(!q('dH')||!q('res')){console.warn('AFFDEF: falta «Déficit de hoy» en Nutrición; no se propone nada.');return}
const KEY='aff-deficit-rec-v1',NK='recalc-nutri-v1',SUENO_MIN=6;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=x=>String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const sg=x=>(x>0?'+':x<0?'−':'')+nf(x);
/* la misma fecha «de hoy» que la Preparación, Inicio y aff-dia.js */
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const S=()=>NUT._s();

/* ---------- registro ---------- */
function todo(){try{const o=JSON.parse(get(KEY));if(o&&o.d)return o}catch(e){}return{v:1,d:{}}}
const rec=k=>todo().d[k]||null;
function anota(k,a,m){const o=todo(),r=o.d[k]||{};o.d[k]={a:a,m:m||r.m||[],prev:'',t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}

/* ---------- motivos de hoy ---------- */
function horasSueno(k){
 try{if(typeof BI==='undefined'||!BI||!BI.sl)return null;const p=k.split('-'),i=Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-Date.UTC(2026,6,1))/864e5);
  let v=BI.sl[i];if(v==null||v===''||!isFinite(v))return null;v=+v;if(v>24)v/=3600;return v>0?v:null}catch(e){return null}}
function motivos(k){
 const m=[];
 try{const R=window.AFFPREP&&AFFPREP.readiness(k);
  if(R&&(R.estado==='precaucion'||R.estado==='comprometida'))m.push((R.estado==='precaucion'?'Preparación en precaución':'Recuperación comprometida')+(R.motivos.length?': '+R.motivos.join(', '):''))}catch(e){}
 const h=horasSueno(k);
 if(h!=null&&h<SUENO_MIN){const t=Math.min(Math.round(h*60),SUENO_MIN*60-1);m.push('Has dormido '+Math.floor(t/60)+' h'+(t%60?' '+t%60+' min':''))}
 try{const s=window.AFFCHK&&AFFCHK.sintomas(k);if(s===1||s===2)m.push('Síntomas '+(s===2?'importantes':'leves')+' en el chequeo de hoy')}catch(e){}
 return m}

/* ---------- ¿se puede proponer hoy? (sin mirar los motivos ni el campo «Déficit de hoy») ---------- */
function apto(k){
 const s=S();if(!s||s.date!==k)return false;
 const p=s.plan&&s.plan[k];if(!p||!p.auto||(s.man&&s.man[k]))return false;
 if(p.eng&&p.eng.et&&p.eng.et.mode)return false;
 if(s.ov&&s.ov[k]&&s.ov[k].def!=null)return false;
 return +s.dP>0}

/* ---------- las dos cifras, calculadas por el motor ---------- */
let simulando=false;
function escribe(v){const e=q('dH');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}
const kc=m=>m.ch*4+m.p*4+m.g*9;
function simula(k){
 const raw=get(NK),orig=q('dH').value;simulando=true;
 try{
  escribe('');const a=AFFDIA.nutDay(k);
  escribe('0');const b=AFFDIA.nutDay(k);
  const abiertas=b?b.meals.filter(m=>[].some.call(sr.querySelectorAll('#res .rr:not(.tot):not(.fixed) .nm'),n=>n.textContent.indexOf(m.n)===0)).map(m=>m.n):[];
  const L=[];let x=0;
  if(a&&b)b.meals.forEach(m=>{const o=a.meals.find(y=>y.id===m.id);if(!o)return;const d={n:m.n,kc:kc(m)-kc(o),ch:m.ch-o.ch,p:m.p-o.p,g:m.g-o.g};x+=d.kc;if(d.ch||d.p||d.g)L.push(d)});
  return{x:Math.round(x),L,abiertas,queda:Math.round((+S().dP||0)-x)}
 }finally{
  try{escribe(orig);if(raw!=null)localStorage.setItem(NK,raw)}catch(e){console.error('AFFDEF sim',e)}
  simulando=false}}
let SIM={sig:'',r:null};
function cifras(k){
 const sig=k+'|'+get(NK)+'|'+get('comidas')+'|'+q('dH').value;
 if(SIM.sig!==sig){SIM={sig:'',r:null};const r=simula(k);SIM={sig:k+'|'+get(NK)+'|'+get('comidas')+'|'+q('dH').value,r:r}}
 return SIM.r}

/* ---------- estado de la tarjeta ---------- */
function estado(){
 const k=today(),s=S();if(!s||s.date!==k||!q('dH')||q('dH').disabled)return null;
 const r=rec(k),v=String(q('dH').value).trim();
 if(r&&r.a==='ok'&&v==='0')return{t:'ok',k,m:r.m||[],vigente:motivos(k).length>0,c:cifras(k)};
 if(v!==''||!apto(k))return null; /* escrito a mano (o no toca): nada */
 const m=motivos(k);if(!m.length)return null;
 const c=cifras(k);if(!(c.x>0))return null;
 return{t:r&&r.a==='no'?'no':'prop',k,m,c}}

/* ---------- tarjeta ---------- */
const box=document.createElement('div');box.id='afDef';box.setAttribute('slot','nv-hoy');box.hidden=true;
host.insertBefore(box,panel);
const ART={Desayuno:'el desayuno',Comida:'la comida',Merienda:'la merienda',Cena:'la cena',Snack:'el snack'};
const resumen=c=>'Suma '+nf(c.x)+' kcal; '+(c.queda>0?'queda un déficit de '+nf(c.queda):c.queda<0?'queda un superávit de '+nf(c.queda):'queda sin déficit')+'.';
function reparto(c){
 let h=c.L.length?'<ul class="af-l">'+c.L.map(d=>'<li><span>'+esc(d.n)+'</span><b>'+sg(d.kc)+' kcal</b><small>'+[['CH',d.ch],['P',d.p],['G',d.g]].filter(x=>x[1]).map(x=>x[0]+' '+sg(x[1])+' g').join(' · ')+'</small></li>').join('')+'</ul>':'';
 if(c.abiertas.length===1)h+='<p class="af-u">Solo queda abierta '+(ART[c.abiertas[0]]||esc(c.abiertas[0]))+': va todo ahí.</p>';
 return h}
const mot=m=>'<p class="af-m">'+m.map(esc).join('<br>')+'</p>';
const bt=(a,t,cl)=>'<button type="button" class="af-b '+(cl||'')+'" data-af="'+a+'">'+t+'</button>';
function html(E){
 if(!E)return'';
 const c=E.c;
 if(E.t==='prop')return'<section class="af-card" aria-label="Déficit según recuperación"><h3>'+(c.queda>0?'¿Reducir el déficit de hoy?':'¿Hoy sin déficit?')+'</h3>'+mot(E.m)+
  '<p class="af-r">'+resumen(c)+'</p>'+reparto(c)+'<p class="af-n">Solo hoy. El intra y las comidas cerradas no cambian.</p><div class="af-bs">'+bt('si','Sumar '+nf(c.x)+' kcal','p')+bt('no','Hoy no')+'</div></section>';
 if(E.t==='no')return'<div class="af-line"><span>Déficit mantenido hoy. '+E.m.map(esc).join('. ')+'.</span>'+bt('cambiar','Cambiar')+'</div>';
 const hay=c.x!==0&&c.L.length;
 return'<section class="af-card ok" aria-label="Déficit según recuperación"><h3>'+(!hay?'Cambio aceptado':c.queda>0?'Déficit de hoy reducido':'Hoy sin déficit')+'</h3>'+
  (hay?'<p class="af-r">'+resumen(c)+'</p>'+reparto(c):'<p class="af-r">'+(c.abiertas.length?'Ahora no cambia ninguna cifra.':'No quedan comidas abiertas: ya no cambia ninguna cifra.')+'</p>')+
  (E.m.length?mot(E.m):'')+(E.vigente?'':'<p class="af-n">El motivo ya no se cumple. Se mantiene hasta que lo deshagas.</p>')+'<div class="af-bs">'+bt('deshacer','Deshacer')+'</div></section>'}
let last='';
function render(){
 if(simulando)return;
 const h=html(estado());
 if(h!==last){box.innerHTML=h;last=h}
 box.hidden=!h;
 /* detrás de la cabecera del día, antes de la digestión y las comidas */
 const t=$('nhTop');if(t&&t.parentNode===host&&t.nextElementSibling!==box)host.insertBefore(box,t.nextSibling)}
let tm=0;
function sched(){clearTimeout(tm);tm=setTimeout(()=>{try{render()}catch(e){console.error('AFFDEF',e)}},60)}

box.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-af]');if(!b)return;
 const k=today(),a=b.dataset.af;
 if(S().date!==k)return;
 const m=motivos(k),r=rec(k);
 if(a==='si'){if(String(q('dH').value).trim()!=='')return;anota(k,'ok',m);escribe('0')}
 else if(a==='no')anota(k,'no',m);
 else if(a==='cambiar')anota(k,'x',m);
 else if(a==='deshacer'){anota(k,'x',r&&r.m);escribe(r&&r.prev!=null?r.prev:'')}
 try{render()}catch(e){console.error('AFFDEF',e)}
 const f=box.querySelector('.af-b');if(f)try{f.focus({preventScroll:true})}catch(e){}});

/* lo que se teclea a mano en «Déficit de hoy» manda: deja de contar como aceptado */
['input','change'].forEach(n=>sr.addEventListener(n,ev=>{
 const t=ev.target;if(!ev.isTrusted||!t||t.id!=='dH')return;const k=today();if(S().date===k&&rec(k)&&rec(k).a==='ok')anota(k,'x')},true));

/* ---------- Inicio y Calendario con las mismas cifras aunque Nutrición esté mirando otro día ----------
   Solo para un día con la propuesta aceptada o deshecha: se guarda lo que Nutrición calculó para hoy y aff-dia.js lo usa. */
let CACHE=null;
const firma=(k,st)=>JSON.stringify([k,st&&st.plan&&st.plan[k],st&&st.days&&st.days[k],(JSON.parse(get('comidas')||'{}')||{})[k]||null]);
function captura(){
 try{const k=today();if(simulando||S().date!==k)return;const v=AFFDIA.recalcDe(k);if(v)CACHE={k,sig:firma(k,JSON.parse(get(NK))),v}}catch(e){console.error('AFFDEF cache',e)}}
function cache(k,st){
 try{if(!CACHE||CACHE.k!==k||!st||st.date===k)return null;const r=rec(k);if(!r||(r.a!=='ok'&&r.a!=='x'))return null;
  return CACHE.sig===firma(k,st)?CACHE.v:null}catch(e){return null}}

const mo=new MutationObserver(()=>{captura();sched()});
mo.observe(q('res'),{childList:true});
sr.addEventListener('change',sched);
document.addEventListener('aff-view',sched);document.addEventListener('aff-datos',sched);document.addEventListener('visibilitychange',sched);
setInterval(()=>{if(!document.hidden)sched()},60000);
window.AFFDEF={version:'v213',key:KEY,cache,render,estado};
captura();render();
}catch(e){console.error('AFFDEF (aff-defrec.js)',e)}})();
