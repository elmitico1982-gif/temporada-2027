/* AFF · aff-calordia.js (v270, M20 entrega B) — nivel de calor por día, con la previsión de la ruta. Solo se aplica con un botón.
   Clave «aff-calor-dia-v1» = {v:1, d:{fecha:{n:0|1|2|null (aplicado), no:nivel propuesto descartado, f:nivel al bajar el FIT, t}}}.
   Sin nivel aplicado, ninguna pauta cambia: para() devuelve los parámetros tal cual.
   El ajuste general (aa-avit-v1.p.calor) no se toca. El modo «Por duración» tiene su propio calor y no se ve afectado.
   También: botones redondos de Avituallamiento (red/bot) y la línea de previsión de la ruta de la sesión y de Pacing. */
(function(){try{
if(window.AFFCD)return;
const KEY='aff-calor-dia-v1',AK='aa-avit-v1',NOM=['Fresco','Templado','Caluroso'],UMB=[18,24];
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'});
const iso=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hoy=()=>iso(Date.now());
const mas=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return iso(d.getTime())};
const fecha=(d,o)=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',o);
const may=t=>t.charAt(0).toUpperCase()+t.slice(1);
const toast=m=>{try{if(window.affToast)affToast(m)}catch(e){}};

/* ---------- almacén ---------- */
const lee=()=>{const o=jget(KEY,null);return o&&o.v===1&&o.d?o:{v:1,d:{}}};
const dia=d=>lee().d[d]||{};
const set=(d,v)=>{const o=lee(),lim=mas(-30);o.d[d]=Object.assign({},o.d[d],v,{t:Date.now()});Object.keys(o.d).forEach(k=>{if(k<lim)delete o.d[k]});
 try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){console.error('AFFCD',e);toast('No se ha podido guardar: almacenamiento lleno o bloqueado.');return false}};
const lim=n=>Math.min(2,Math.max(0,n));
const general=()=>{const c=((jget(AK,{})||{}).p||{}).calor;return c==null||c===''||isNaN(+c)?1:lim(+c)};
const aplicado=d=>{const n=dia(d).n;return n==null?null:lim(+n)};
const nivel=d=>{const n=aplicado(d);return n==null?general():n};
/* parámetros de una pauta de ese día: solo cambian si hay nivel aplicado */
function para(p,d){const n=d?aplicado(d):null;if(n!=null){p.calor=n;const R=window.AVNAR;if(R)p.na=R[n][2]}return p}
/* fecha de la pauta que se genera a mano: la de la etapa enviada desde Pacing; si no, hoy */
function fechaDe(key){try{if(key&&window.AFFPACE){if(key==='libre')return(AFFPACE.state().libre||{}).d||hoy();const s=AFFPACE.stages().find(s=>s.k===key);if(s)return s.e[1]}}catch(e){console.error('AFFCD',e)}return hoy()}
const sig=()=>{const o=lee().d;return Object.keys(o).filter(k=>o[k].n!=null&&k>=hoy()).sort().map(k=>k+':'+o[k].n).join()};

/* ---------- la regla: media de la salida por tiempo de paso; 1 h o más en un nivel superior, el superior ---------- */
const nivelT=t=>t<=UMB[0]?0:t<=UMB[1]?1:2;
function regla(P){ /* P = [{t:°C, s:segundos}] */
 const T=P.reduce((a,p)=>a+p.s,0);if(!(T>0))return null;
 const tm=Math.round(P.reduce((a,p)=>a+p.t*p.s,0)/T*10)/10,base=nivelT(tm);let n=base,alto=null;
 for(let k=2;k>base;k--){const Q=P.filter(p=>nivelT(Math.round(p.t*10)/10)>=k),s=Q.reduce((a,p)=>a+p.s,0);
  if(s>=3600){n=k;alto={s,t:Q.reduce((a,p)=>a+p.t*p.s,0)/s};break}}
 const u=alto?null:UMB.findIndex(x=>Math.abs(tm-x)<1);
 return{tm,n,alto,otro:u==null||u<0?null:n===u?u+1:u}}

/* ---------- botones redondos ---------- */
const ICO={ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',no:'<path d="M6 6l12 12M18 6 6 18"/>',undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
 save:'<path d="M6 4h12v16l-6-4-6 4z"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 box:'<rect x="4" y="4" width="16" height="16" rx="5"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5"/>',
 ruta:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7"/>',mas:'<path d="M12 5v14M5 12h14"/>',
 sube:'<path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/>',cambia:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',agua:'<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
 gar:'<rect x="6.500" y="3" width="11" height="18" rx="3"/><path d="M12 7v7M9.300 11.500 12 14.200l2.700-2.700M10 17.500h4"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7.500h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1"/>'};
const svg=i=>'<i class="ib-i"><svg class="ib-s" viewBox="0 0 24 24" aria-hidden="true">'+ICO[i]+'</svg></i>';
/* v271 (M24): mismo aspecto, con las clases comunes de aff-botones.css */
const COL={1:'g',2:'l',3:'a',4:'y',5:'r'};
const red=(attrs,i,t,c)=>'<button type="button" class="cd-rd ib-red ib-'+COL[c]+'" '+attrs+'>'+svg(i)+'<em>'+t+'</em></button>';
const bot=L=>{const B=L.filter(Boolean);return'<div class="cd-bt n'+B.length+'">'+B.join('')+'</div>'};

/* ---------- la línea de previsión (ruta de la sesión y Pacing) ---------- */
function dentro(rid,d){
 let v=null;try{v=window.AFFMETEO&&AFFMETEO.linea(rid,d)}catch(e){console.error('AFFCD línea',e)}
 return v?'<span><b>'+esc(v.l1)+'</b><small>'+esc(v.l2)+'</small></span><i aria-hidden="true">›</i>':''}
function linea(rid,d){if(!rid||!window.AFFMETEO)return'';const h=dentro(rid,d||'');
 return'<button type="button" class="cd-l" data-cdl="'+esc(rid)+'" data-d="'+esc(d||'')+'"'+(h?'':' hidden')+'>'+h+'</button>'}
function lineas(){document.querySelectorAll('[data-cdl]').forEach(b=>{const h=dentro(b.dataset.cdl,b.dataset.d);b.innerHTML=h;b.hidden=!h})}
function pacing(el,key,st,rt){
 if(!rt||!window.AFFRUTAS)return;const ref=el.querySelector('.pac-sel');if(!ref)return;
 const d=st?st.e[1]:((AFFPACE.state().libre||{}).d||'');
 const h=rt.ruta&&AFFRUTAS.ruta(rt.ruta)?(d&&d<hoy()?'':linea(rt.ruta,d)):'<p class="cd-n">Para ver el tiempo, guarda este recorrido en Rutas.</p>';
 if(h)ref.insertAdjacentHTML('afterend',h)}

/* ---------- la tarjeta ---------- */
function rutaId(d){
 try{const e=((jget('aff-sesruta-v1',{})||{}).d||{})[d]||{},st=AFFPACE.state();
  const s=AFFPACE.stages().find(s=>s.e[1]===d&&st.rt[s.k]);if(s)return{id:st.rt[s.k].ruta||null,key:s.k};
  if(e.none)return{id:null};if(e.id)return{id:e.id};
  if((st.libre||{}).d===d&&st.rt.libre)return{id:st.rt.libre.ruta||null,key:'libre'};
 }catch(x){console.error('AFFCD ruta',x)}
 return{id:null}}
const planDe=(d,q,n)=>{try{
 if(q.key&&q.key!=='libre')return window.AFFHOJA&&AFFHOJA.plan?AFFHOJA.plan(q.key,n):null;
 const c=window.AFFSR&&AFFSR.datos(d);if(c){const pa=AFFSR.pauta(c,n);return pa&&pa.r}
 return q.key==='libre'&&window.AFFHOJA&&AFFHOJA.plan?AFFHOJA.plan('libre',n):null}catch(e){console.error('AFFCD pauta',e);return null}};
function ses(d){try{const L=window.AFFINI?AFFINI.sessions(d).filter(s=>s.kind==='bici'):[];
 if(!L.length)return{};const p=L.find(s=>!s.done);if(!p)return{hecha:true};
 return{rodillo:/rodillo|indoor|zwift|virtual/i.test(p.name||''),s:+p.s||0}}catch(e){console.error('AFFCD sesión',e);return{}}}
/* lo que hay que enseñar de un día */
function mira(i){
 const d=mas(i),q=rutaId(d),o={i,d,q,cur:nivel(d),ap:aplicado(d),E:dia(d)},S=ses(d);
 if(S.hecha){o.no='Hecha';return o}
 if(S.rodillo){o.no='Rodillo';return o}
 if(!q.id||!window.AFFRUTAS||!AFFRUTAS.ruta(q.id)){o.no='Sin ruta';return o}
 let m=null;try{m=AFFMETEO.dia(q.id,d)}catch(e){console.error('AFFCD meteo',e)}
 if(!m||m.no){o.no=!m?'Sin datos':m.no==='hora'?'Sin hora':m.no==='cargando'?'…':'Sin datos';return o}
 const X=m.X,R=regla(X.S.map(s=>({t:s.tmp,s:X.seg(s.b)-X.seg(s.a)})));if(!R){o.no='Sin datos';return o}
 Object.assign(o,{X,R,h:m.h,ts:m.ts,min:(X.fin-X.t0)/6e4});return o}
const cuando=d=>d===hoy()?'Hoy':d===mas(1)?'Mañana':d===mas(2)?'Pasado mañana':may(fecha(d,{weekday:'long'}));
const elDia=d=>d===hoy()?'de hoy':'del '+fecha(d,{weekday:'long'});
const grados=X=>nf(X.tl)===nf(X.th)?nf(X.tl)+'°':nf(X.tl)+' a '+nf(X.th)+'°';
const estado=o=>o.no?(o.ap!=null?NOM[o.ap]+' ✓':o.no):o.ap!=null&&o.ap===o.R.n?NOM[o.ap]+' ✓':o.E.no===o.R.n||(o.R.n===o.cur&&o.R.otro==null)?NOM[o.cur]:'Por decidir';
function tabla(o,n){
 const a=planDe(o.d,o.q,o.cur),b=planDe(o.d,o.q,n),f=[];
 const lh=(k,r)=>{if(r)return r.Lh;const L=[500,650,800][k];const s=window.AFFSUD&&AFFSUD.agua?AFFSUD.agua(k,o.min,L):null;return s?s.lh:L};
 f.push(['Agua por hora',nf(lh(o.cur,a))+' ml',nf(lh(n,b))+' ml'],['Sodio por hora',nf(window.AVNAR[o.cur][2])+' mg',nf(window.AVNAR[n][2])+' mg']);
 let aviso='';
 if(a&&b){f.push(['Líquido en la pauta',nf(a.LQ/1000,1)+' L',nf(b.LQ/1000,1)+' L'],['Sodio en la pauta',nf(a.NA)+' mg',nf(b.NA)+' mg']);
  const C=window.AVCAT||{},nom=(k,v)=>k==='g30'?'Gel30':k==='g45'?'Gel45':k==='gua'?(v>1?'guayabas':'guayaba'):(C[k]||{}).n||k;
  const D=Object.keys(Object.assign({},a.used,b.used)).map(k=>[k,(b.used[k]||0)-(a.used[k]||0)]).filter(x=>x[1]);
  if((b.nbag||0)!==(a.nbag||0))D.push(['bolsa',(b.nbag||0)-(a.nbag||0)]);
  const t=D.sort((x,y)=>x[1]-y[1]).map(([k,v])=>Math.abs(v)+' '+esc(k==='bolsa'?(Math.abs(v)>1?'bolsas':'bolsa'):nom(k,Math.abs(v)))+(v<0?' menos':' más'));
  if(t.length)aviso='<div class="cd-am"><b>También cambian los productos</b><span>'+(t.length>1?t.slice(0,-1).join(', ')+' y '+t[t.length-1]:t[0])+'.</span></div>'}
 return'<table class="cd-t"><tr><th></th><th>'+NOM[o.cur]+'</th><th>'+NOM[n]+'</th></tr>'+f.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</table>'
  +(a&&b?'':'<p class="cd-n">Sin sesión ese día: solo agua y sodio por hora.</p>')+aviso}
const NOTA='<p class="cd-n">Solo cambia ese día. Temperatura del aire: no cuenta viento ni sol. Umbrales, agua y sodio son estimaciones. Datos de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0).</p>';
const volver=()=>bot([red('data-cd="volver"','undo','Volver al general ('+NOM[general()]+')',1)]);
const azul=h=>'<div class="cd-az">'+h+'</div>';
function cuerpo(o){
 const sub=o.h?'<p class="cd-s">'+esc(cuando(o.d)+', '+fecha(o.d,{weekday:'long'})+' · '+o.h.replace(/^0/,'')+' · '+Math.floor(Math.round(o.min)/60)+' h '+String(Math.round(o.min)%60).padStart(2,'0'))+'</p>':'';
 if(o.no)return o.ap!=null?azul('<p><b>Nivel '+elDia(o.d)+': '+NOM[o.ap]+'</b></p>'+volver()):'<p class="cd-n">'+esc(cuando(o.d))+': '+({'Sin ruta':'sin ruta puesta, no se propone nada.','Sin hora':'falta la hora de salida (Planificador o ficha de la ruta).','Rodillo':'sesión de rodillo.','Hecha':'la salida ya está hecha.','…':'consultando la previsión…'}[o.no]||'no hay previsión disponible.')+'</p>';
 const R=o.R,prev='Previsión de '+grados(o.X),media='Media de la salida, '+nf(R.tm)+' °C.'+(R.alto?' Pasas '+nf(R.alto.s/3600,1)+' h a unos '+nf(R.alto.t)+' °C.':'');
 if(o.ap!=null&&o.ap===R.n)return azul(sub+'<p><b>Nivel '+elDia(o.d)+': '+NOM[o.ap]+'</b><br>'+prev+', media '+nf(R.tm)+' °C.</p>'+volver());
 if(o.E.no===R.n&&R.n!==o.cur)return azul(sub+'<p><b>Dejado en '+NOM[o.cur]+'</b><br>'+prev+': daría '+NOM[R.n]+'.</p>'+bot([red('data-cd="aplica" data-n="'+R.n+'"','ok','Aplicar '+NOM[R.n].toLowerCase(),1),o.ap!=null&&red('data-cd="volver"','undo','Volver al general',1)]));
 let n=R.n,tit=prev+': nivel '+NOM[n].toLowerCase();
 if(R.n===o.cur){
  if(R.otro==null||o.E.no===R.otro)return azul(sub+'<p><b>'+prev+': coincide con tu nivel, '+NOM[o.cur]+'</b></p>'+(o.ap!=null?volver():''));
  n=R.otro}
 if(R.otro!=null)tit=prev+': en el límite';
 return sub+'<h3>'+tit+'</h3><p>'+media+' Tienes puesto '+NOM[o.cur]+'.'+(o.d!==hoy()?' La pauta de abajo sigue siendo la de hoy.':'')+'</p>'+tabla(o,n)
  +bot([red('data-cd="aplica" data-n="'+n+'"','ok','Aplicar '+NOM[n].toLowerCase(),1),red('data-cd="deja" data-n="'+n+'"','no','Dejar '+NOM[o.cur].toLowerCase(),1)])+NOTA}
function avisos(o){
 let h='';const n=nivel(o.d);
 if(o.d===hoy()&&o.ap!=null&&window.AFFAUTO&&AFFAUTO.manual())h+='<div class="cd-am"><b>Hoy has cambiado la pauta a mano</b><span>No se ha tocado. El nivel entra si vuelves a la automática o generas otra.</span></div>';
 if(o.E.f!=null&&o.E.f!==n)h+='<div class="cd-am"><b>Vuelve a descargar el archivo del Garmin</b><span>Lo bajaste con el nivel '+NOM[o.E.f].toLowerCase()+'.</span></div>';
 return h}
let SEL=null,ELEG=null,D=[],last='';
function html(){
 D=[0,1,2].map(mira);
 const util=o=>!o.no||o.ap!=null,lejos=[3,4,5].map(mira).filter(o=>!o.no);
 if(!D.some(util)&&!lejos.length)return'';
 let h='';
 if(D.some(util)){
  /* sin elección del usuario manda el primer día con algo que enseñar (o aún consultando): así no se queda en el que llegó antes */
  SEL=D.some(o=>o.d===ELEG)?ELEG:(D.find(o=>util(o)||o.no==='…')||D[0]).d;
  const o=D.find(x=>x.d===SEL);
  h+='<div class="cd-dd" role="group" aria-label="Día">'+D.map((x,i)=>'<button type="button" data-cd="dia" data-d="'+x.d+'" aria-pressed="'+(x.d===SEL)+'"><b>'+['Hoy','Mañana','Pasado'][i]+'</b><small>'+esc(estado(x))+'</small></button>').join('')+'</div>'+cuerpo(o)+avisos(o)}
 h+=lejos.map(o=>'<p class="cd-n">'+esc(cuando(o.d))+' (orientativo): '+grados(o.X)+', nivel '+NOM[o.R.n].toLowerCase()+'.</p>').join('');
 return'<div class="cd-card">'+h+'</div>'}
function draw(){
 const top=$('avTop');if(!top)return;const p=$('p1');if(!p||p.classList.contains('hidden'))return;
 let el=$('avCalor');if(!el){el=document.createElement('div');el.id='avCalor';top.parentNode.insertBefore(el,top);el.addEventListener('click',pulsa);last=''}
 const h=window.AVMODE&&AVMODE.get()!=='auto'?'':html();if(h!==last){el.innerHTML=h;last=h}}
let pend=false;const luego=()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;try{draw()}catch(e){console.error('AFFCD tarjeta',e)}},60)};
/* rehace lo que usa el nivel de ese día, sin pisar una pauta cambiada a mano */
function rehace(d){
 try{if(d===hoy()&&window.AFFAUTO&&!AFFAUTO.manual()&&AFFAUTO.targets().length)AFFAUTO.reset();else if(typeof window.ini==='function')window.ini();
  if(window.AFFSR)AFFSR.draw();if(window.AVRUTA)AVRUTA.draw()}catch(e){console.error('AFFCD',e)}
 luego()}
function pulsa(e){const b=e.target.closest('[data-cd]');if(!b)return;const a=b.dataset.cd;
 if(a==='dia'){SEL=ELEG=b.dataset.d;return luego()}
 const d=SEL;
 if(a==='aplica'){if(set(d,{n:+b.dataset.n,no:null}))rehace(d)}
 else if(a==='deja'){const o=D.find(x=>x.d===d);if(set(d,{no:o&&o.R&&o.R.n===o.cur?+b.dataset.n:o.R.n}))luego()}
 else if(a==='volver'){if(set(d,{n:null,no:null}))rehace(d)}}
document.addEventListener('click',e=>{
 const l=e.target.closest&&e.target.closest('[data-cdl]');
 if(l){try{AFFMETEO.abre(l.dataset.cdl,l.dataset.d)}catch(x){console.error('AFFCD',x)}return}
 /* elegir el calor a mano en «Ajustes» manda sobre el nivel aplicado hoy */
 if(e.isTrusted&&e.target.closest&&e.target.closest('#avAutoRoot [data-pk="calor"]')&&aplicado(hoy())!=null)set(hoy(),{n:null});
 if(e.target.closest&&e.target.closest('#t1,#t12,.nv-tab,[data-m],[data-r],[data-sr]'))setTimeout(luego,80)},true);
['aff-view','aff-datos','aff-horas'].forEach(n=>document.addEventListener(n,()=>{luego();setTimeout(lineas,80)}));
document.addEventListener('aff-meteo',()=>{luego();lineas()});
/* primer dibujo, cuando ya existen las pantallas */
let t=0;const ini=setInterval(()=>{if($('avTop')){new MutationObserver(luego).observe($('avTop'),{childList:true});clearInterval(ini);luego()}else if(++t>40)clearInterval(ini)},250);
window.AFFCD={version:'v270',key:KEY,general,aplicado,nivel,para,fechaDe,sig,regla,red,bot,linea,pacing,draw:luego,
 fit:d=>{set(d,{f:nivel(d)});luego()}};
}catch(e){console.error('AFFCD (aff-calordia.js)',e)}})();
