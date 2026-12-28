/* AFF · aff-nivplan.js (v137, mejora 1.8, paso (a)) — Planificador: junto a la dosis de cada sesión de calidad muestra el nivel de progresión de su zona.
   SOLO LECTURA: no cambia ninguna dosis ni el cálculo del Planificador (aff-planificador.js no se toca; generalDose, qLvl y _doseAnchor siguen mandando).
   Qué muestra, bajo las etiquetas de la sesión (.hp-sess):
     «Nivel Z4: 5 → siguiente 54 min (nivel 6)»  y  «Esta sesión: 3×18′ = 54 min · nivel 6» con una etiqueta (siguiente escalón / consolida / salta N niveles / …).
   De dónde sale:
   - Niveles: window.AFFNIV (aff-niveles.js): analizar() da el nivel y la dosis siguiente por zona; params() las escaleras, la tolerancia y el bloque mínimo.
   - Sesión planificada: AFFP.getState().generated, localizada con el hyId que el Planificador pone en los botones de cada sesión. Dosis = series × minutos de intervalSpec.
   - Nivel de la dosis planificada = misma regla que AFFNIV (mayor escalón alcanzado con la tolerancia).
   Solo se anotan sesiones con intervalSpec de UNA zona (Z3, Z4, Z5 o Z6). No se anotan: series de micro-intervalos, cambios de ritmo (Z3–Z4), activaciones, la semana de descarga ni las fases de afinado
   (puesta a punto, recuperación, transición, competición). Si falta AFFNIV, AFFP o no hay datos de niveles, no hace nada.
   Se vuelve a pintar solo cuando el Planificador redibuja (MutationObserver sobre #plannerRoot) o llegan datos de niveles (evento «aff-niveles»).
   Reversible: quitar la línea de index.html. API: AFFNIVPLAN {decorate(), info(sesion), version}. */
(function(){try{
if(window.AFFNIVPLAN)return;
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var SKIP={taper:1,recovery:1,transition:1,'final':1,competition:1};   /* fases de afinado: sin línea */
var CADUCA=35;                                                        /* días; igual que la ventana del ancla del Planificador (decisión del 17-12-2026; aquí solo se informa) */
var obs=null,tmr=null,root=null;

function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fdate(iso){var p=String(iso).split('-');return (+p[2])+' '+MES[(+p[1])-1]}
function today(){return new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function dias(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)}
function nivelDe(P,z,dose){var e=P.esc[z],n=0;for(var l=0;l<10;l++){if(dose>=e[l]*(1-P.tol/100))n=l+1}return n}   /* misma regla que aff-niveles.js */
function fm(x){return String(Math.round(x*10)/10).replace('.',',')}

/* sesión del Planificador → {z, sets, work, dose} o null si no es una sesión de calidad de una sola zona con dosis comparable */
function info(s){
 var sp=s&&s.intervalSpec;if(!sp)return null;
 var m=/^Z([3-6])$/.exec(String(sp.zone||'').trim());if(!m)return null;
 if(sp.pattern==='activation'||sp.pattern==='micro'||sp.pattern==='surges')return null;
 var sets=Number(sp.sets),work=Number(sp.workMin);
 if(!(sets>=1&&work>0))return null;
 return{z:+m[1],sets:sets,work:work,dose:sets*work}}

function findSess(c,id){
 if(!c||!Array.isArray(c.weeks))return null;
 for(var i=0;i<c.weeks.length;i++){var w=c.weeks[i];
  var ds=(w&&w.days)||[];
  for(var j=0;j<ds.length;j++){var d=ds[j],L=[d.session,d.secondarySession];
   for(var k=0;k<L.length;k++){if(L[k]&&L[k].hyId===id)return{w:w,d:d,s:L[k]}}}}
 return null}

/* HTML de la línea para una sesión; null si no procede */
function linea(f,R,P){
 var q=info(f.s);if(!q)return null;
 if(f.w&&(f.w.deload||SKIP[f.w.phase]))return null;
 var z=q.z,r=R.zonas&&R.zonas[z];if(!r)return null;
 var L=r.L,lp=nivelDe(P,z,q.dose),h='';
 h+='<div class="np-t"><b>Nivel Z'+z+': '+(L?L:'–')+'</b>';
 if(L)h+=r.next!=null?' → siguiente <b>'+r.next+' min</b> (nivel '+(L+1)+')':' · nivel máximo';
 else h+=' · sin sesiones válidas todavía';
 h+='</div>';
 var tag,cls;
 if(!lp){tag='no llega al nivel 1 ('+P.esc[z][0]+' min)';cls='na'}
 else if(!L){tag='si sale válida, tomará el nivel '+lp;cls='na'}
 else if(lp>L+1){tag='salta '+(lp-L)+' niveles: aunque salga válida, el nivel subirá solo a '+(L+1);cls='ko'}
 else if(lp===L+1){tag='es el siguiente escalón';cls='ok'}
 else if(lp===L){tag='consolida el nivel actual';cls='ok'}
 else{tag='por debajo del nivel actual: no lo cambia';cls='na'}
 h+='<div class="np-s">Esta sesión: '+fm(q.sets)+'×'+fm(q.work)+'′ = '+fm(q.dose)+' min'+(lp?' · nivel '+lp:'')+' <span class="np-g '+cls+'">'+esc(tag)+'</span></div>';
 if(q.work<P.minb[z])h+='<div class="np-w">Bloques de '+fm(q.work)+'′, por debajo del mínimo de la zona ('+P.minb[z]+'′): esta sesión no contará para el nivel.</div>';
 if(r.last){var age=dias(r.last.d,today());
  h+='<div class="np-m">Última que cuenta: '+esc(fdate(r.last.d))+(age>=0?' (hace '+age+' d)':'')+(age>CADUCA?' · pasados '+CADUCA+' días':'')+(r.fl?' · 1 sesión seguida sin cumplir en este nivel':'')+'</div>'}
 else if(r.fl)h+='<div class="np-m">1 sesión seguida sin cumplir en este nivel</div>';
 return h}

function css(){
 if(document.getElementById('npStyle'))return;
 var s=document.createElement('style');s.id='npStyle';
 s.textContent='.hp-sess .np-lv{margin:0;padding:8px 12px;border-radius:12px;background:var(--soft,#f2f0f8);color:var(--ink,#1b1b2b);font-size:.82rem;line-height:1.4;font-variant-numeric:tabular-nums}'
  +'.hp-sess .np-lv>div+div{margin-top:3px}'
  +'.hp-sess .np-g{display:inline-block;padding:1px 8px;border-radius:999px;font-size:.74rem;font-weight:600;background:var(--panel,#fff)}'
  +'.hp-sess .np-g.ok{color:var(--ok,#0f7a5c)}.hp-sess .np-g.ko{color:var(--warnt,#a35a00)}.hp-sess .np-g.na{color:var(--mut,var(--mute,#6b6b7b));font-weight:400}'
  +'.hp-sess .np-w{color:var(--warnt,#a35a00);font-size:.78rem}'
  +'.hp-sess .np-m{color:var(--mut,var(--mute,#6b6b7b));font-size:.74rem}';
 document.head.appendChild(s)}

function pause(){if(obs)obs.disconnect()}
function resume(){if(obs&&root)obs.observe(root,{childList:true,subtree:true})}

function decorate(){
 try{
  root=document.getElementById('plannerRoot')||document.getElementById('p13');if(!root)return;
  var N=window.AFFNIV,A=window.AFFP;
  var els=root.querySelectorAll('.hp-sess');
  pause();
  try{
   if(!N||typeof N.analizar!=='function'||typeof N.params!=='function'||!A||typeof A.getState!=='function'){
    els.forEach(function(e){var o=e.querySelector(':scope > .np-lv');if(o)o.remove()});return}
   var st=A.getState(),c=st&&st.generated,R=null,P=null;
   els.forEach(function(el){
    var old=el.querySelector(':scope > .np-lv');
    var b=el.querySelector('[data-id]'),id=b&&b.getAttribute('data-id'),f=(c&&id)?findSess(c,id):null,h=null;
    if(f){if(!R){R=N.analizar();P=N.params()}h=linea(f,R,P)}
    if(!h){if(old)old.remove();return}
    var d=old||document.createElement('div');d.className='np-lv';d.innerHTML=h;
    if(!old){var kv=el.querySelector(':scope > .hp-kv');if(kv)kv.insertAdjacentElement('afterend',d);else el.insertBefore(d,el.children[1]||null)}});
  }finally{css();resume()}
 }catch(e){try{console.error('aff-nivplan',e)}catch(x){}}}

function later(){clearTimeout(tmr);tmr=setTimeout(decorate,40)}
function start(){
 root=document.getElementById('plannerRoot')||document.getElementById('p13');
 if(root&&typeof MutationObserver==='function'){obs=new MutationObserver(later);obs.observe(root,{childList:true,subtree:true})}
 document.addEventListener('aff-niveles',later);
 document.addEventListener('aff-view',later);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')later()});
 later()}

window.AFFNIVPLAN={decorate:decorate,info:info,version:'v137'};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('load',later);
}catch(e){try{console.error('aff-nivplan',e)}catch(x){}}})();
