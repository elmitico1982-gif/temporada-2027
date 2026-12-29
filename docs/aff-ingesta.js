/* AFF · aff-ingesta.js (v214) — «Aviso de ingesta baja» (cola nº 7). Es un aviso, no un diagnóstico: no cambia pautas, cifras ni el seguimiento.
   - Ventana: los 7 días terminados (sin hoy). Día completo: guardado en el seguimiento, desayuno, comida, merienda y cena con alimentos,
     el intra si hubo salida y estaba previsto, y los kJ de la salida. Menos de 5 completos: «sin dato».
   - Déficit: real (gasto − ingesta del seguimiento) > 1,5 × objetivo semanal. Si ningún día completo tenía déficit previsto, > objetivo.
     «Previsto» es el «Déficit planificado» del día; el 0 aceptado con la v213 (déficit de hoy) no cambia el límite.
   - Peso: la media de 7 días (≥ 3 pesos) baja más de 0,5 kg en cada una de las 2 últimas semanas.
   - La recuperación (Preparación de hoy) no avisa sola: endurece el texto.
   Clave «aff-ingesta-v1» = {v:1, desde?, d:{fecha:{t,def,peso,pct,caida}}}  (avisos descartados)
   No toca aff-core.js, el Planificador ni la Preparación. No escribe en Intervals.
   Marcha atrás: claude/v214/LEEME_v214.md. API: AFFING {version, key, estado(fecha), render()} */
(function(){try{
if(window.AFFING)return;
const $=id=>document.getElementById(id);
const host=$('nutri'),panel=$('cpanel');
if(!host||!host.shadowRoot||!panel||!window.NUT||typeof NUT._s!=='function'||typeof NUT.day!=='function'||!window.AFFDIA||typeof AFFDIA.nutDay!=='function')return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id),S=()=>NUT._s();
const KEY='aff-ingesta-v1',MIN_DIAS=5,FACTOR=1.5,CAIDA=.5,MIN_PESOS=3,DESC_DIAS=7,MAS_PCT=3,MAS_CAIDA=.2;
const M4=[['des','desayuno'],['com','comida'],['mer','merienda'],['cen','cena']];
const DAY=864e5,uOf=k=>Date.parse(k+'T00:00:00Z'),add=(k,n)=>new Date(uOf(k)+n*DAY).toISOString().slice(0,10);
/* la misma fecha «de hoy» que la Preparación, Inicio y aff-defrec.js */
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?0:x},vac=v=>String(v==null?'':v).trim()==='';
const nf=x=>String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const f1=x=>x.toFixed(1).replace('.',','),pc=x=>String(Math.round(x*10)/10).replace('.',',');
const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const DS=['dom','lun','mar','mié','jue','vie','sáb'],MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dia=k=>DS[new Date(uOf(k)).getUTCDay()]+' '+(+k.slice(8));
const rango=(a,b)=>a.slice(5,7)===b.slice(5,7)?(+a.slice(8))+'–'+(+b.slice(8))+' '+MS[+b.slice(5,7)-1]:(+a.slice(8))+' '+MS[+a.slice(5,7)-1]+' – '+(+b.slice(8))+' '+MS[+b.slice(5,7)-1];

/* ---------- datos ---------- */
const cal=()=>{try{const c=typeof UP!=='undefined'&&UP&&UP.cal;return c&&Array.isArray(c.act)&&c.act.length?c:null}catch(e){return null}};
const salida=(c,k)=>c.act.some(a=>a&&a.d===k&&String(a.ty||'bici').toLowerCase()==='bici'&&+a.s>0);
function peso(k){try{
 if(typeof BI==='undefined'||!BI||!Array.isArray(BI.w))return null;
 const v=BI.w[Math.round((uOf(k)-Date.UTC(2026,6,1))/DAY)];
 return v!=null&&v!==''&&isFinite(v)&&+v>0?+v:null}catch(e){return null}}
function media(fin){const v=[];for(let i=0;i<7;i++){const x=peso(add(fin,-i));if(x!=null)v.push(x)}
 return v.length>=MIN_PESOS?v.reduce((a,b)=>a+b,0)/v.length:null}
/* un día de la ventana: {ok,g,k,dP} o {falta} */
function mira(k,s,com,c){
 const d=com[k]||{},e=s.log&&s.log[k],tiene=id=>Array.isArray(d[id])&&d[id].length;
 const f=M4.filter(m=>!tiene(m[0])).map(m=>m[1]);
 if(f.length===4)return{falta:'sin comidas'};
 if(f.length)return{falta:'falta '+f.join(' y ')};
 if(!e||e.k==null||!(e.g>0))return{falta:s.autoNo&&s.autoNo[k]?'día borrado':'sin guardar'};
 if(!c)return{falta:'calendario sin cargar'};
 let sn=null,nd=null;try{sn=NUT.day(k);nd=AFFDIA.nutDay(k)}catch(x){}
 const bici=salida(c,k);
 if((!sn&&bici)||(sn&&!sn.susp&&vac(sn.kjR)&&(bici||num(sn.kjP)>0)))return{falta:bici?'salida sin kJ':'bici prevista sin actividad'};
 if(bici&&nd&&!nd.susp&&Array.isArray(nd.meals)){const it=nd.meals.find(m=>m.id==='int');if(it&&it.ch>0&&!it.real&&!tiene('int'))return{falta:'intra sin registrar'}}
 const est=Object.keys(d).filter(m=>Array.isArray(d[m])&&d[m].some(x=>x&&x.est)&&(m!=='int'&&(m!=='sna'||!!(sn&&sn.m&&sn.m.sna&&sn.m.sna.on)))).length; /* v218 */
 return{ok:1,g:+e.g,k:+e.k,dP:num(e.dP),est}}

/* ---------- evaluación ---------- */
function estado(fecha){
 const td=fecha||today(),s=S(),com=lj('comidas',{}),c=cal(),dias=[];
 for(let i=7;i>=1;i--){const k=add(td,-i);dias.push(Object.assign({f:k},mira(k,s,com,c)))}
 const ok=dias.filter(d=>d.ok),wk=+s.wk||0;
 const E={td,dias,nEst:ok.reduce((a,d)=>a+(d.est||0),0),n:ok.length,ini:add(td,-7),fin:add(td,-1),wk,def:false,peso:false,pct:null,lim:null,kcal:null,medias:null,caida:null,noBaja:false,rec:'',desc:null};
 if(E.n>=MIN_DIAS&&wk>0){
  const g=ok.reduce((a,d)=>a+d.g,0),kc=ok.reduce((a,d)=>a+d.k,0);
  E.kcal=g-kc;E.pct=(g-kc)/g*100;
  E.lim=ok.some(d=>d.dP>0)?wk*FACTOR:wk;
  E.def=Math.round(E.pct*10)>Math.round(E.lim*10)}
 /* peso: medias de las 3 últimas semanas, también sin hoy */
 const m0=media(E.fin),m1=media(add(E.fin,-7)),m2=media(add(E.fin,-14));
 if(m0!=null&&m1!=null)E.noBaja=Math.round(m0*10)>=Math.round(m1*10);
 if(m0!=null&&m1!=null&&m2!=null){
  E.medias=[m2,m1,m0];
  E.peso=m1-m0>CAIDA+1e-9&&m2-m1>CAIDA+1e-9;
  E.caida=(m2-m0)/2}
 try{const R=window.AFFPREP&&AFFPREP.readiness(td);if(R&&(R.estado==='precaucion'||R.estado==='comprometida'))E.rec=R.estado}catch(e){}
 E.desc=descarte(E);
 return E}

/* ---------- descartar ---------- */
function todo(){const o=lj(KEY,null);return o&&o.d?o:{v:1,d:{}}}
/* fecha hasta la que sigue descartado, o null */
function descarte(E){
 const d=todo().d,k=Object.keys(d).filter(x=>x<=E.td).sort().pop();if(!k)return null;
 const r=d[k],hasta=add(k,DESC_DIAS);
 if(E.td>=hasta)return null;
 if((E.def&&!r.def)||(E.peso&&!r.peso))return null;
 if(E.def&&r.pct!=null&&E.pct>=r.pct+MAS_PCT-1e-9)return null;
 if(E.peso&&r.caida!=null&&E.caida>=r.caida+MAS_CAIDA-1e-9)return null;
 return hasta}
function descarta(){const E=estado(),o=todo();if(!E.def&&!E.peso)return;
 o.d[E.td]={t:Date.now(),def:E.def,peso:E.peso,pct:E.def?E.pct:null,caida:E.peso?E.caida:null};
 try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}

/* ---------- textos ---------- */
const estTxt=E=>'Incluye '+E.nEst+(E.nEst===1?' comida estimada.':' comidas estimadas.');
const AV='Es un aviso, no un diagnóstico. No cambia tus pautas.';
const recTxt=r=>r==='comprometida'?'recuperación comprometida':'recuperación en precaución';
const medTxt=E=>E.medias.map(f1).join(' → ')+' kg';
function textos(E){
 const firme=(E.def&&E.peso)||!!E.rec,why=[],p=[];
 let t;
 if(E.def&&E.peso)t='Come más: déficit alto y peso bajando';
 else if(E.def)t=E.rec?'Tu registro da un déficit alto y hay '+recTxt(E.rec):'Tu registro da un déficit alto';
 else t=E.rec?'El peso baja deprisa y hay '+recTxt(E.rec):'El peso está bajando deprisa';
 if(E.def)why.push('Déficit real '+f1(E.pct)+' % del gasto (objetivo '+pc(E.wk)+' %, aviso desde '+pc(E.lim)+' %).');
 if(E.peso)why.push('Media de peso de 7 días: '+medTxt(E)+' (dos semanas cayendo más de 0,5).');
 if(E.rec&&(E.def||E.peso))why.push(recTxt(E.rec).replace(/^./,x=>x.toUpperCase())+'.');
 if(E.def){
  p.push(E.n+' días completos de 7 ('+rango(E.ini,E.fin)+'): '+nf(E.kcal)+' kcal de déficit, unas '+nf(E.kcal/E.n)+' al día.');
  if(!E.peso&&E.noBaja)p.push('Tu peso no baja: revisa si falta algo por registrar.')}
 else p.push(E.pct!=null?'Déficit real: '+f1(E.pct)+' % en '+E.n+' días completos, sin pasar del '+pc(E.lim)+' %.'
   :'Déficit real: sin dato ('+E.n+' días completos de 7; hacen falta '+MIN_DIAS+').');
 if(E.def&&E.peso)p.push('No sigas con este déficit: sube algún día a mantenimiento y revisa los déficits por tipo de día.');
 else if(E.def)p.push(E.rec?'Con la recuperación así, pasa algún día a mantenimiento y mira qué comida se queda corta.':'Mira qué comida se queda corta. Puedes pasar algún día a mantenimiento.');
 else p.push('Revisa el déficit por tipo de día'+(E.pct==null?' y registra las cuatro comidas.':'.'));
 if(E.nEst)p.push(estTxt(E));
 return{firme,t,why,p}}
function campana(E){
 const x=[];
 if(E.def)x.push('déficit real '+f1(E.pct)+' % en '+E.n+' días (aviso desde '+pc(E.lim)+' %)');
 if(E.peso)x.push('media de peso '+medTxt(E));
 return'Ingesta baja: '+x.join('; ')+'.'}
function linea(E){
 const h='Ingesta, últimos 7 días: ';
 let t;
 if(E.pct==null){const no=E.dias.filter(d=>!d.ok).map(d=>dia(d.f)+' ('+d.falta+')');
  t=h+(E.wk>0?'sin dato ('+E.n+' de '+MIN_DIAS+' días completos).'+(no.length?' No cuentan: '+no.join(', ')+'.':''):'sin dato (no hay objetivo semanal).')}
 else t=h+'déficit real '+f1(E.pct)+' % en '+E.n+' días completos.';
 if(E.nEst)t+=' '+estTxt(E);
 if(E.def||E.peso)t+=E.desc?' Aviso descartado hasta el '+dia(E.desc)+'.':' Aviso arriba.';
 else if(E.pct!=null)t+=' Sin aviso.';
 return t}

/* ---------- pintado ---------- */
const box=document.createElement('div');box.id='afIng';box.setAttribute('slot','nv-hoy');box.hidden=true;
host.insertBefore(box,panel);
const lin=document.createElement('p');lin.id='ingLin';lin.hidden=true;
lin.style.cssText='margin:10px 0 0;font-size:12.5px;line-height:1.45;color:var(--mut,#62626E)';
/* v219: debajo de la fila del anillo, a todo el ancho (dentro de ella, el texto del déficit quedaba en una columna) */
const ws=q('wsum');if(ws)ws.parentNode.insertAdjacentElement('afterend',lin);
function html(E){
 if(!(E.def||E.peso)||E.desc)return'';
 const T=textos(E),semana=E.def&&!E.peso;
 return'<section class="ai-card'+(T.firme?' firm':'')+'" aria-label="Aviso de ingesta baja"><h3>'+esc(T.t)+'</h3><p class="ai-w">'+T.why.map(esc).join('<br>')+'</p>'+
  T.p.map(x=>'<p>'+esc(x)+'</p>').join('')+'<p class="ai-n">'+AV+'</p><div class="ai-bs">'+
  '<button type="button" class="ai-b p" data-ai="'+(semana?'sem':'par')+'">'+(semana?'Ver el historial':'Revisar déficits')+'</button>'+
  '<button type="button" class="ai-b" data-ai="no">Descartar</button></div></section>'}
let last='',bellSig='';
function render(){
 const s=S();if(!s)return;
 const E=estado(),hoy=s.date===E.td;
 const h=hoy?html(E):'';
 if(h!==last){box.innerHTML=h;last=h}
 box.hidden=!h;
 const t=hoy?linea(E):'';
 if(lin.textContent!==t)lin.textContent=t;lin.hidden=!t;
 /* detrás de la tarjeta de la v213 (o de la cabecera del día) */
 const ref=$('afDef')||$('nhTop');if(ref&&ref.parentNode===host&&ref.nextElementSibling!==box)host.insertBefore(box,ref.nextSibling);
 const sig=(E.def||E.peso)&&!E.desc?campana(E):'';
 if(sig!==bellSig){bellSig=sig;try{if(typeof window.bell==='function'&&window.BELL&&window.BELL.open!==null)window.bell()}catch(e){}}}
let tm=0;
function sched(){clearTimeout(tm);tm=setTimeout(()=>{try{render()}catch(e){console.error('AFFING',e)}},90)}

/* ---------- navegación ---------- */
function ir(a){
 if(a==='sem'&&window.AFFNHIST){AFFNHIST.abrir(7);return} /* v252 */
 try{if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(10,a==='par'?'param':'hoy');else if(typeof window.tab==='function')window.tab(10)}catch(e){console.error('AFFING',e)}
 setTimeout(()=>{try{
  let el=null;
  if(a==='par'){const i=sr.querySelector('#usoTop [data-k="dfDesc"]')||sr.querySelector('[data-k="dfDesc"]');el=i&&(i.closest('.pr')||i);
   for(let d=el&&el.parentElement;d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true}
  else if(a==='sem'){el=q('nhSem');if(el)el.open=true}
  else el=box;
  if(el){el.style.scrollMarginTop='96px';el.scrollIntoView({behavior:'smooth',block:'start'})}}catch(e){console.error('AFFING',e)}},260)}
box.addEventListener('click',ev=>{const b=ev.target.closest('[data-ai]');if(!b)return;
 if(b.dataset.ai==='no'){descarta();try{render()}catch(e){console.error('AFFING',e)}}else ir(b.dataset.ai)});

/* ---------- campana (como aff-peso: se envuelve window.alerts) ---------- */
try{if(typeof window.alerts==='function'){const o=window.alerts;window.alerts=function(){const A=o.apply(this,arguments);
 try{const E=estado();if((E.def||E.peso)&&!E.desc)A.push(campana(E))}catch(e){console.error('AFFING',e)}return A}}}catch(e){}
function deco(){const p=$('alerts');if(!p)return;
 [].forEach.call(p.querySelectorAll('p'),x=>{
  if(x.hasAttribute('data-ai-go')||!/^Ingesta baja:/.test(x.textContent))return;
  x.setAttribute('data-ai-go','1');x.setAttribute('role','button');x.tabIndex=0;x.style.cursor='pointer';
  x.insertAdjacentHTML('beforeend','<span style="display:block;color:var(--acc);font-size:12px;margin-top:3px">Ver en Nutrición ›</span>')})}
const al=$('alerts');if(al)new MutationObserver(deco).observe(al,{childList:true});
const abre=ev=>{const g=ev.target&&ev.target.closest&&ev.target.closest('[data-ai-go]');if(!g)return;
 if(ev.type==='keydown'){if(ev.key!=='Enter'&&ev.key!==' ')return;ev.preventDefault()}
 if(S().date!==today()){const b=sr.querySelector('#days .dc[data-k="'+today()+'"]');if(b)b.click()}
 ir('hoy')};
document.addEventListener('click',abre);document.addEventListener('keydown',abre);

if(ws)new MutationObserver(sched).observe(ws,{childList:true,subtree:true,characterData:true});
sr.addEventListener('change',sched);sr.addEventListener('click',sched);
['aff-view','aff-datos','visibilitychange','fz-log'].forEach(n=>document.addEventListener(n,sched));
setInterval(()=>{if(!document.hidden)sched()},60000);
/* v243: la definición de «día completo» y el peso, también para aff-gasto.js */
window.AFFING={version:'v243',key:KEY,estado,render,dia:k=>mira(k,S(),lj('comidas',{}),cal()),peso};
render();setTimeout(sched,900);setTimeout(sched,4500);
}catch(e){console.error('AFFING (aff-ingesta.js)',e)}})();
