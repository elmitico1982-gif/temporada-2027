/* AFF · aff-gasto.js (v243; v244: excluir días sueltos; v245: fase 2) — «Gasto real estimado» (M8). La base solo cambia si pulsas «Aplicar» y confirmas.
   base = media diaria de (comidas − kcal de bici − kcal de fuerza) − (cambio de peso en kg × 7.700 ÷ días)
   - Semanas de 7 días desde «Empezar a contar». La cifra sale de las 4 semanas terminadas más recientes, seguidas y sin ninguna excluida.
   - Mínimos: 23 días completos (la misma definición que aff-ingesta.js) y 4 pesajes en cada semana. Peso: media de la 4ª semana − media de la 1ª (21 días).
   - Comidas: lo guardado en el seguimiento. Bici y fuerza: las del motor (kJ reales del día y fzKcal de la pauta).
   - Propuesta: pasos de 50 kcal, 100 como mucho, y no más de una cada 14 días. Con más de 250 kcal por debajo de la base no propone nada.
     No propone bajar con recuperación en precaución o comprometida, ni con el aviso de ingesta baja.
   v244: un día excluido sale de la media, sin reiniciar la cuenta; su semana, sus pesajes, el seguimiento y el aviso de ingesta no cambian.
   Clave «aff-gasto-v1» = {v:1, t, ini, exc:[primer día de semana], excD:[días], prop:{f,base,val,r?}}.
   v245: r = 'ok' (aplicada) o 'no' (dejada); f pasa a ser el día de la respuesta y no hay otra propuesta en 14 días. «Aplicar» escribe en «Base sin entreno»
   como si la teclearas (queda en el registro de cambios del motor) y antes guarda los días pasados pendientes con la base anterior. Entra en copia y sincronización.
   Marcha atrás: claude/v245/LEEME_v245.md. API: AFFGASTO {version, key, estado(fecha), render()} */
(function(){try{
if(window.AFFGASTO)return;
const $=id=>document.getElementById(id);
const host=$('nutri'),panel=$('cpanel');
if(!host||!host.shadowRoot||!panel||!window.NUT||typeof NUT._s!=='function'||typeof NUT.day!=='function'||!window.AFFING||typeof AFFING.dia!=='function')return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id),S=()=>NUT._s();
const baseIn=q('base'),mg=sr.querySelector('#nuMain .nu-mg');
if(!baseIn||!mg){console.warn('AFFGASTO: no se encuentra la base sin entreno; no se muestra la tarjeta.');return}
const KEY='aff-gasto-v1',SEM=4,MIN_DIAS=23,MIN_PESOS=4,KCAL_KG=7700,ERR_KG=.3,PASO=100,RED=50,FRENO=250,CADA=14;
const DAY=864e5,uOf=k=>Date.parse(k+'T00:00:00Z'),add=(k,n)=>new Date(uOf(k)+n*DAY).toISOString().slice(0,10);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?0:x};
const nf=x=>(x<0&&Math.round(x)!==0?'−':'')+String(Math.abs(Math.round(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const f1=x=>x.toFixed(1).replace('.',',');
const media=a=>a.reduce((t,x)=>t+x,0)/a.length;
const DS=['dom','lun','mar','mié','jue','vie','sáb'],MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fecha=k=>(+k.slice(8))+' '+MS[+k.slice(5,7)-1],dia=k=>DS[new Date(uOf(k)).getUTCDay()]+' '+(+k.slice(8));

/* ---------- datos ---------- */
function lee(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)return Object.assign({exc:[],excD:[]},o)}catch(e){}return{v:1,exc:[],excD:[]}}
function guarda(o){o.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){console.error('AFFGASTO',e)}}
/* kcal de bici y fuerza del día, como el motor */
function gastoDia(k){
 let bici=0,fz=0;
 const sn=NUT.day(k);if(sn&&!sn.susp)bici=num(sn.kjR);
 const p=S().plan&&S().plan[k];if(p&&p.auto)fz=num(p.fzKcal);
 return{bici,fz}}
function mira(k){
 let d;try{d=AFFING.dia(k)}catch(e){console.error('AFFGASTO',e);return{ok:0,falta:'sin dato'}}
 if(!d.ok)return d;
 const g=gastoDia(k);
 return{ok:1,ing:d.k,bici:g.bici,fz:g.fz,est:d.est||0}}
function semana(ini,i,td,exc,excD){
 const a=add(ini,7*i),dias=[],pesos=[];
 for(let n=0;n<7;n++){const k=add(a,n);if(k>=td){const p=k===td?AFFING.peso(k):null;if(p!=null)pesos.push(p);break}
  const p=AFFING.peso(k);if(p!=null)pesos.push(p);dias.push(Object.assign({f:k,x:excD.indexOf(k)>-1},mira(k)))}
 return{i,ini:a,fin:add(a,6),hecha:add(a,6)<td,exc:exc.indexOf(a)>-1,dias,ok:dias.filter(d=>d.ok&&!d.x),pesos}}

/* ---------- evaluación (no escribe nada) ---------- */
function estado(f){
 const td=f||today(),o=lee(),base=num(S().base),E={td,base,ini:o.ini||null,fase:'off'};
 if(!o.ini||o.ini>td)return E;
 const W=[];for(let i=0;add(o.ini,7*i)<=td;i++)W.push(semana(o.ini,i,td,o.exc,o.excD));
 E.W=W;E.fase='junta';
 let win=null;
 for(let i=W.length-1;i>=SEM-1;i--){const x=W.slice(i-SEM+1,i+1);if(x.every(s=>s.hecha&&!s.exc)){win=x;break}}
 if(!win){ /* lo que va contando: las semanas seguidas sin excluir hasta hoy */
  const run=[];for(let i=W.length-1;i>=0&&!W[i].exc&&run.length<SEM;i--)run.unshift(W[i]);
  E.run=run;E.n=run.reduce((a,s)=>a+s.ok.length,0);
  /* primera fecha posible: 4 semanas seguidas desde la primera sin excluir */
  const desde=run.length?run[0].i:W.length;E.desde=add(o.ini,7*(desde+SEM));
  return E}
 E.run=win;E.n=win.reduce((a,s)=>a+s.ok.length,0);E.win=[win[0].ini,win[SEM-1].fin];
 E.corta=win.filter(s=>s.pesos.length<MIN_PESOS);
 if(E.n<MIN_DIAS||E.corta.length){E.desde=add(W[W.length-1].fin,1);return E}
 const D=win.reduce((a,s)=>a.concat(s.ok),[]);
 E.ing=media(D.map(d=>d.ing));E.bici=media(D.map(d=>d.bici));E.fz=media(D.map(d=>d.fz));E.nEst=D.reduce((a,d)=>a+d.est,0);
 E.p0=media(win[0].pesos);E.p1=media(win[SEM-1].pesos);E.sep=7*(SEM-1);
 E.dPeso=E.p1-E.p0;E.kPeso=E.dPeso*KCAL_KG/E.sep;
 E.res=E.ing-E.bici-E.fz-E.kPeso;E.margen=Math.round(ERR_KG*KCAL_KG/E.sep/10)*10;
 E.dif=E.res-base;
 E.frenos=[];
 try{const R=window.AFFPREP&&AFFPREP.readiness(td);if(R&&(R.estado==='precaucion'||R.estado==='comprometida'))E.frenos.push(R.estado==='precaucion'?'recuperación en precaución':'recuperación comprometida')}catch(e){}
 try{const I=AFFING.estado(td);if(I&&(I.def||I.peso))E.frenos.push('aviso de ingesta baja')}catch(e){}
 if(E.dif<-FRENO){E.fase='dudoso';return E}
 const paso=Math.max(-PASO,Math.min(PASO,Math.round(E.dif/RED)*RED));
 const P=o.prop,vigente=P&&td<add(P.f,CADA);
 if(vigente&&P.r){E.fase='hecha';E.r=P.r;E.de=P.base;E.a=P.val;E.f=P.f;E.hasta=add(P.f,CADA);return E}
 if(vigente&&P.base!==base){E.fase='espera';E.hasta=add(P.f,CADA);return E}
 const val=vigente?P.val:base+paso;
 if(val===base){E.fase='cuadra';return E}
 if(val<base&&E.frenos.length){E.fase='frenado';return E}
 E.fase='propuesta';E.val=val;E.f=vigente?P.f:td;E.nueva=!vigente;
 return E}

/* ---------- textos ---------- */
const fila=(t,v,c)=>'<div class="gs-f'+(c?' '+c:'')+'"><span>'+t+'</span><b>'+v+'</b></div>';
const bt=(a,t,cl,extra)=>'<button type="button" class="gs-b '+(cl||'')+'" data-gs="'+a+'"'+(extra||'')+'>'+t+'</button>';
const sig=x=>(x>0?'+':x<0?'−':'')+nf(Math.abs(x));
const resta=x=>(Math.round(x)?'−':'')+nf(x)+' kcal';
function cuentas(E){
 return fila('Comido, media al día',nf(E.ing)+' kcal')+fila('Bici',resta(E.bici))+fila('Fuerza',resta(E.fz))
  +fila('Peso: '+f1(E.p0)+' → '+f1(E.p1)+' kg en '+E.sep+' días',(E.kPeso>0?'−':E.kPeso<0?'+':'')+nf(Math.abs(E.kPeso))+' kcal')
  +fila('Resultado',nf(Math.round(E.res/10)*10)+' kcal <small>± '+E.margen+'</small>','t')
  +'<p class="gs-n">'+E.n+' días completos de '+SEM*7+' ('+fecha(E.win[0])+' – '+fecha(E.win[1])+').'+(E.nEst?' Incluye '+E.nEst+(E.nEst===1?' comida estimada.':' comidas estimadas.'):'')+'</p>'}
function reuniendo(E){
 const u=E.run[E.run.length-1],pct=Math.min(100,Math.round(E.n/MIN_DIAS*100));
 let h=fila('Días completos',E.n+' de '+MIN_DIAS)+'<div class="gs-bar" role="progressbar" aria-label="Días completos" aria-valuemin="0" aria-valuemax="'+MIN_DIAS+'" aria-valuenow="'+Math.min(E.n,MIN_DIAS)+'"><i style="width:'+pct+'%"></i></div>';
 const act=E.W[E.W.length-1];
 h+=fila('Pesajes de esta semana',act.pesos.length+', mínimo '+MIN_PESOS);
 if(E.win){
  if(E.n<MIN_DIAS)h+='<p class="gs-n">Del '+fecha(E.win[0])+' al '+fecha(E.win[1])+' no hay '+MIN_DIAS+' días completos.</p>';
  if(E.corta.length)h+='<p class="gs-n">Faltan pesajes en: '+E.corta.map(s=>'semana del '+fecha(s.ini)+' ('+s.pesos.length+')').join(', ')+'.</p>';
  h+='<p class="gs-n">Se vuelve a calcular el '+fecha(E.desde)+', con las 4 semanas anteriores.</p>'}
 else h+='<p class="gs-n">'+(u?'Primera cifra posible: '+fecha(E.desde)+'.':'Esta semana está excluida: la cuenta sigue con la siguiente.')+'</p>';
 return h}
function diaFila(d){
 const t=d.x?'Excluido':d.ok?'Cuenta':'No cuenta: '+esc(d.falta),que=(d.x?'Incluir':'Excluir')+' el '+dia(d.f);
 return'<div class="gs-w gs-day'+(d.x?' gs-off':'')+'"><div><b>'+dia(d.f)+'</b><small>'+t+'</small></div>'
  +(d.ok||d.x?bt('dia',d.x?'Incluir':'Excluir','',' data-d="'+d.f+'" aria-label="'+que+'"'):'')+'</div>'}
function semanas(E){
 const L=E.W.slice(-8).reverse();
 return L.map(s=>{const fuera=s.dias.filter(d=>d.x).length;
  return'<div class="gs-w'+(s.exc?' gs-off':'')+'"><div><b>'+fecha(s.ini)+' – '+fecha(s.fin)+(s.hecha?'':' · en curso')+'</b><small>'+(s.exc?'Semana excluida':s.ok.length+' de 7 días · '+s.pesos.length+(s.pesos.length===1?' pesaje':' pesajes')+(fuera?' · '+fuera+(fuera===1?' excluido':' excluidos'):''))+'</small></div>'
   +bt('exc',s.exc?'Incluir semana':'Excluir semana','',' data-w="'+s.ini+'" aria-label="'+(s.exc?'Incluir':'Excluir')+' la semana del '+fecha(s.ini)+'"')+'</div>'
   +(!s.exc&&s.dias.length?'<details class="gs-dd" data-s="'+s.ini+'"'+(dAb[s.ini]?' open':'')+'><summary>Días</summary>'+s.dias.map(diaFila).join('')+'</details>':'')}).join('')}
function cuerpo(E){
 if(E.fase==='off')return'<p>Estima tu base sin entreno con lo que registras: comidas, entrenos y peso. Necesita 4 semanas.</p>'
  +(E.ini?'<p class="gs-n">Empieza el '+fecha(E.ini)+'.</p>':'<div class="gs-bs">'+bt('ini','Empezar a contar','p')+'</div>');
 if(E.fase==='junta')return reuniendo(E);
 let h='';
 if(E.fase==='propuesta')h+='<div class="gs-2"><div><small>Base actual</small><b>'+nf(E.base)+'</b></div><div class="p"><small>Propuesta</small><b>'+nf(E.val)+'</b></div></div>'
  +'<p class="gs-n">Propuesta del '+fecha(E.f)+' ('+sig(E.val-E.base)+' kcal).</p>'
  +(conf===E.val?'<p class="gs-a" role="alert"><b>¿Cambiar tu base de '+nf(E.base)+' a '+nf(E.val)+' kcal?</b> Se recalculan las pautas automáticas de hoy en adelante.</p><div class="gs-bs">'+bt('si','Confirmar','p')+bt('cancel','Cancelar')+'</div>'
   :'<div class="gs-bs">'+bt('apl','Aplicar '+nf(E.val),'p')+bt('dejar','Dejar '+nf(E.base))+'</div>');
 else if(E.fase==='hecha')h+='<p><b>'+(E.r==='ok'?'Base cambiada de '+nf(E.de)+' a '+nf(E.a)+' kcal':'Has dejado la base en '+nf(E.de)+' kcal')+'</b> el '+fecha(E.f)+'. La próxima propuesta, a partir del '+fecha(E.hasta)+'.</p>';
 else if(E.fase==='dudoso')h+='<p class="gs-a"><b>Registro poco fiable.</b> Sale '+nf(-E.dif)+' kcal por debajo de tu base. Lo más probable es que falte comida por anotar: revisa el registro. No se propone ningún cambio.</p>';
 else if(E.fase==='frenado')h+='<p class="gs-a"><b>No se propone bajar</b> con '+E.frenos.join(' y ')+'.</p>';
 else if(E.fase==='espera')h+='<p>Sin propuesta nueva hasta el '+fecha(E.hasta)+': como mucho, una cada 2 semanas.</p>';
 else h+='<p><b>Tu base cuadra</b> con lo registrado: no hay cambio que proponer.</p>';
 return h+cuentas(E)}
let abierto=false,conf=null;const dAb={};
function html(E){
 let h='<h3>Gasto real estimado</h3>'+cuerpo(E);
 if(E.W)h+='<details class="gs-d"'+(abierto?' open':'')+'><summary>Semanas</summary>'+semanas(E)+'<div class="gs-bs">'+bt('re','Volver a empezar hoy')+'</div></details>';
 return h+'<p class="gs-n">No mide el metabolismo: ajusta la cifra de la web a lo que registras.</p>'}

/* ---------- pintado ---------- */
const st=document.createElement('style');st.id='gsCss';st.textContent=[
 '#afGasto{min-width:0;border:1px solid var(--line,#E9E7F1);border-radius:18px;padding:14px;font-size:14px;line-height:1.45;color:var(--ink,#14141A)}',
 '#afGasto h3{margin:0 0 8px;font-size:15px;font-weight:600}#afGasto p{margin:8px 0 0}',
 '.gs-f{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0}.gs-f b{white-space:nowrap}.gs-f.t{border-top:1px solid var(--line,#E9E7F1);margin-top:4px;padding-top:9px;font-size:15px}.gs-f small{font-weight:400;color:var(--mut,#62626E)}',
 '.gs-bar{height:8px;border-radius:9px;background:#E9E7F1;overflow:hidden;margin:2px 0 6px}.gs-bar i{display:block;height:100%;background:#1F7A5C;border-radius:9px}',
 '.gs-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gs-2>div{background:#F6F5FA;border-radius:14px;padding:10px 12px}.gs-2>div.p{background:#DDF3E8;color:#145440}.gs-2 small{display:block;font-size:12px}.gs-2 b{font-size:22px}',
 '#afGasto .gs-n{font-size:12.5px;color:var(--mut,#62626E)}#afGasto .gs-a{margin:0 0 8px;padding:10px 12px;border-radius:14px;background:#FCE9C8;color:#6B4300;font-size:13px}',
 '.gs-bs{margin-top:10px;display:flex;gap:8px;flex-wrap:wrap}',
 '#afGasto .gs-b{width:auto;min-height:44px;margin:0;padding:0 14px;border-radius:999px;border:1px solid #D9D7E3;background:#fff;color:#14141A;font:inherit;font-size:13px;font-weight:600;cursor:pointer}#afGasto .gs-b.p{background:#14141A;border-color:#14141A;color:#fff}',
 '.gs-dd>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:13px;text-decoration:underline}.gs-dd{padding-left:12px}.gs-day.gs-off b{color:var(--mut,#62626E)}',
 '.gs-d{margin-top:10px}.gs-d>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600;font-size:13px}',
 '.gs-w{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line,#E9E7F1)}.gs-w>div{min-width:0}.gs-w b{display:block;font-size:13px}.gs-w small{display:block;font-size:12px;color:var(--mut,#62626E)}.gs-w.gs-off b{color:var(--mut,#62626E)}',
 '#gsLin{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px;padding:6px 8px 6px 16px;background:#fff;border-radius:20px;box-shadow:0 10px 30px rgba(60,50,100,.08);font-size:14px;color:#14141A}',
 '#gsLin[hidden]{display:none}#gsLin button{width:auto;min-height:44px;margin:0;padding:0 14px;border:0;background:none;color:#14141A;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}'
].join('\n');
sr.appendChild(st);
const card=document.createElement('section');card.id='afGasto';card.setAttribute('aria-label','Gasto real estimado');
/* justo debajo de la base sin entreno */
let w=baseIn;while(w.parentNode&&w.parentNode!==mg)w=w.parentNode;
if(w.parentNode===mg)mg.insertBefore(card,w.nextSibling);else mg.appendChild(card);
/* línea de Nutrición › Hoy: en la página (fuera del shadow), con sus estilos propios */
const lin=document.createElement('div');lin.id='gsLin';lin.setAttribute('slot','nv-hoy');lin.hidden=true;
host.insertBefore(lin,panel);
const st2=document.createElement('style');st2.textContent=st.textContent.split('\n').filter(x=>x.indexOf('#gsLin')===0).join('\n');document.head.appendChild(st2);

const t0=performance.now();
let lastC='',lastL='';
function render(){
 const s=S();if(!s)return;
 let E=estado();
 /* la fecha de la propuesta se anota una vez, cuando ya han cargado calendario y seguimiento */
 if(E.fase==='propuesta'&&E.nueva&&performance.now()-t0>6000){const o=lee();o.prop={f:E.td,base:E.base,val:E.val};guarda(o);E=estado()}
 if(E.fase!=='propuesta'||E.val!==conf)conf=null;
 const h=html(E);if(h!==lastC){card.innerHTML=h;lastC=h}
 const l=E.fase==='propuesta'&&s.date===E.td?'<span>Tu base podría ser <b>'+nf(E.val)+' kcal</b></span><button type="button" data-gs="ver">Ver</button>':'';
 if(l!==lastL){lin.innerHTML=l;lastL=l}lin.hidden=!l;
 const ref=$('afIng')||$('afDef')||$('nhTop');if(ref&&ref.parentNode===host&&ref.nextElementSibling!==lin)host.insertBefore(lin,ref.nextSibling)}
let tm=0;
function sched(){clearTimeout(tm);tm=setTimeout(()=>{try{render()}catch(e){console.error('AFFGASTO',e)}},150)}

card.addEventListener('toggle',e=>{const c=e.target.classList;if(!c)return;if(c.contains('gs-d'))abierto=e.target.open;else if(c.contains('gs-dd'))dAb[e.target.dataset.s]=e.target.open},true);
/* una propuesta ya contestada se conserva: cuenta para «una cada 2 semanas» */
function olvida(o){if(o.prop&&!o.prop.r)delete o.prop}
function responde(a){
 const E=estado();
 if(a==='cancel'||E.fase!=='propuesta')conf=null;
 else if(a==='apl')conf=E.val;
 else if(a==='dejar'){const o=lee();o.prop={f:E.td,base:E.base,val:E.val,r:'no'};guarda(o);conf=null}
 else if(a==='si'&&conf===E.val){
  try{if(window.AFFUSO&&AFFUSO.guardar)AFFUSO.guardar()}catch(e){console.error('AFFGASTO',e)}
  baseIn.value=String(E.val);baseIn.dispatchEvent(new Event('change',{bubbles:true}));
  if(num(S().base)===E.val){const o=lee();o.prop={f:E.td,base:E.base,val:E.val,r:'ok'};guarda(o)}
  else console.error('AFFGASTO: la base no ha cambiado');
  conf=null}
 render();
 const n=card.querySelector(a==='apl'?'[data-gs="si"]':'[data-gs="apl"]');if(n)try{n.focus({preventScroll:true})}catch(e){}}
card.addEventListener('click',ev=>{
 const b=ev.target.closest&&ev.target.closest('[data-gs]');if(!b)return;
 const a=b.dataset.gs,o=lee(),td=today();
 if(a==='apl'||a==='cancel'||a==='si'||a==='dejar'){try{responde(a)}catch(e){console.error('AFFGASTO',e)}return}
 if(a==='ini'){o.ini=td;o.exc=[];o.excD=[];olvida(o)}
 else if(a==='re'){if(typeof window.twice==='function'&&!window.twice(b,'volver a empezar'))return;o.ini=td;o.exc=[];o.excD=[];olvida(o)}
 else if(a==='exc'){const k=b.dataset.w,i=o.exc.indexOf(k);if(i>-1)o.exc.splice(i,1);else o.exc.push(k);olvida(o)}
 else if(a==='dia'){const k=b.dataset.d,i=o.excD.indexOf(k);if(i>-1)o.excD.splice(i,1);else o.excD.push(k);olvida(o)}
 guarda(o);
 try{render()}catch(e){console.error('AFFGASTO',e)}
 if(a==='exc'){const n=card.querySelector('[data-gs="exc"][data-w="'+b.dataset.w+'"]');if(n)try{n.focus({preventScroll:true})}catch(e){}}
 if(a==='dia'){const n=card.querySelector('[data-gs="dia"][data-d="'+b.dataset.d+'"]');if(n)try{n.focus({preventScroll:true})}catch(e){}}});
lin.addEventListener('click',ev=>{if(!ev.target.closest('[data-gs="ver"]'))return;
 try{if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(10,'param')}catch(e){console.error('AFFGASTO',e)}
 setTimeout(()=>{card.style.scrollMarginTop='96px';card.scrollIntoView({behavior:'smooth',block:'start'})},260)});

const ws=q('wsum');if(ws)new MutationObserver(sched).observe(ws,{childList:true,subtree:true,characterData:true});
sr.addEventListener('change',sched);
['aff-view','aff-datos','visibilitychange','fz-log'].forEach(n=>document.addEventListener(n,sched));
setInterval(()=>{if(!document.hidden)sched()},60000);
window.AFFGASTO={version:'v245',key:KEY,estado,render};
render();setTimeout(sched,1200);setTimeout(sched,6500);
}catch(e){console.error('AFFGASTO (aff-gasto.js)',e)}})();
