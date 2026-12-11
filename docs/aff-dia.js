/* AFF · Tu día (v90, ajuste 1.9)
   Tarjeta al principio de Inicio que reúne la sesión de hoy, su avituallamiento y las comidas del día.
   - Envuelve ini() desde fuera (patrón de aff-calfix / aff-proyeccion): aff-core.js NO se toca. Sustituye la sección «Sesión del día».
   - aff-nutricion.js NO se toca. Se lee su estado guardado (localStorage «recalc-nutri-v1») y, para las comidas recalculadas,
     su propia pantalla (shadow DOM de #nutri). Para escribir kJ se usa su campo «kJ reales», como lo haría el usuario.
   - Avituallamiento: la pauta se calcula con AFA.plan (aff-avit.js) y los parámetros guardados de «Según el entrenamiento»,
     sin cambiar nada en esa pestaña hasta que el usuario pulsa «Cargar en Avituallamiento».
   - kJ de la sesión = suma de (minutos × %FTP × FTP) de los pasos. %FTP = punto medio de la zona. Es una estimación.
   - kJ reales = potencia media × tiempo de la actividad del calendario. Se escriben en «kJ reales» de Nutrición solo si ese campo
     está vacío o si lo escribió antes esta misma función (etiqueta AUTO). Un valor escrito a mano nunca se sobrescribe.
   Se carga después de aff-avit-plan.js. */
(function(){try{
if(typeof window.ini!=='function'||!document.getElementById('ini'))return;
const $=id=>document.getElementById(id);
const NK='recalc-nutri-v1',DK='aff-dia-v1',AK='aa-avit-v1',PK='aa-avit-plan-v1';
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=x=>(x>0?'+':x<0?'−':'')+nf(Math.abs(x));
const rd=x=>Math.round(x);
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const dur=s=>{const m=Math.round(s/60),h=Math.floor(m/60),mm=m%60;return h?h+' h'+(mm?' '+mm+' min':''):mm+' min'};
const sumMin=B=>B.reduce((a,b)=>a+(+b.min||0),0);

/* ---------- zonas: %FTP = punto medio de la zona (las mismas del Planificador) ---------- */
const ZMID={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
const ZN=['Recuperación','Resistencia','Paso','Sweet Spot','Threshold','Alta intensidad','Anaeróbico'];
const ZC=['#8E8E8A','#6E9BEA','#6DBE7A','#F2DC4B','#F08A5D','#D8453A','#9A7BD8'];
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
/* pasos de la sesión planificada del calendario (bl: [{s segundos, z zona, z2 zona final}]) */
function blocksCal(p){
 if(!p||!Array.isArray(p.bl)||!p.bl.length)return null;
 const B=p.bl.map(b=>{const z=Math.min(7,Math.max(1,Math.round(+b.z)||1)),z2=Math.min(7,Math.max(1,Math.round(+b.z2)||z)),pct=Math.round((ZMID[z]+ZMID[z2])/2);
  return{n:ZN[zOf(pct)-1],min:(+b.s)/60,pct}}).filter(b=>b.min>0);
 return B.length?B:null}
/* pasos de la sesión del Planificador (aff-avit-plan.js) */
function blocksPl(s){
 try{if(!s||!window.AFFAVP||!AFFAVP.conv||!AFFAVP.conv(s))return null;
  return s.steps.map(x=>({n:String(x.name||'Bloque').replace(/[0-9].*$/,'').trim()||'Bloque',min:+x.min,pct:AFFAVP.pctOf(x.zone)}))}catch(e){return null}}

/* ---------- Nutrición (solo lectura del estado guardado + su pantalla) ---------- */
const MEALS=[['des','Desayuno'],['com','Comida'],['mer','Merienda'],['cen','Cena'],['int','Intraentreno',1],['sna','Snack',1]];
const nutState=()=>jget(NK,null);
function snapOf(st,k){
 if(!st)return null;const e=st.days&&st.days[k];if(e&&e.m&&Object.keys(e.m).length)return e;
 const d=st.plan&&st.plan[k];if(!d)return null;
 const c=d.comidas||{},m={};
 MEALS.forEach(([id,,opt])=>{let s=c[id];const on=opt?(s&&s.on!==0?1:0):1;s=s||{};m[id]={ch:+s.ch||0,p:+s.p||0,g:+s.g||0,on}});
 return{m,kjP:+d.kjPrev||0,kjR:e&&e.kjR!=null?e.kjR:'',susp:e&&e.susp?1:0}}
/* lo registrado en Comidas, por comida (misma regla que Nutrición: intraentreno y snack solo si están activos) */
function realMeals(k,sn){
 const L=jget('comidas',{}),d=L&&L[k],o={};if(!d)return o;
 MEALS.forEach(([id,,opt])=>{const it=d[id];if(!Array.isArray(it)||!it.length)return;
  if(opt&&sn&&sn.m&&sn.m[id]&&!sn.m[id].on)return;
  let ch=0,p=0,g=0;it.forEach(x=>{const f=x.m==='u'?(+x.q||0):(+x.q||0)/100;ch+=(+x.ch||0)*f;p+=(+x.p||0)*f;g+=(+x.g||0)*f});
  o[id]={ch:rd(ch),p:rd(p),g:rd(g)}});
 return o}
/* comidas recalculadas: las que Nutrición muestra ahora mismo en «Plan recalculado» (solo si ese día es el que está abierto en Nutrición) */
function scrapeRecalc(k,st){
 try{const h=$('nutri'),r=h&&h.shadowRoot;if(!r||!st||st.date!==k)return null;
  const rows=[].slice.call(r.querySelectorAll('#res .rr:not(.tot)'));if(!rows.length)return null;
  const num=t=>{const v=parseFloat(String(t).replace(/\./g,'').replace(',','.'));return isFinite(v)?v:null},o={};
  rows.forEach(row=>{const nm=(row.querySelector('.nm')||{}).textContent||'',m=MEALS.find(x=>nm.indexOf(x[1])===0);if(!m)return;
   const c=[].slice.call(row.querySelectorAll('.c b')).map(b=>num(b.textContent));
   if(c.length>=3&&c.slice(0,3).every(v=>v!=null))o[m[0]]={ch:c[0],p:c[1],g:c[2],removed:/suprimido/.test(nm)}});
  return Object.keys(o).length?o:null}catch(e){return null}}
function nutDay(k){
 const st=nutState(),sn=snapOf(st,k);if(!st||!sn)return null;
 const plan=(st.plan&&st.plan[k])||null,rec=scrapeRecalc(k,st),real=realMeals(k,sn),meals=[];
 MEALS.forEach(([id,n,opt])=>{const s=(sn.m||{})[id];if(!s)return;if(opt&&!s.on)return;
  const base={ch:+s.ch||0,p:+s.p||0,g:+s.g||0};let v=Object.assign({},base);
  if(rec&&rec[id]){if(rec[id].removed&&!real[id])return;v={ch:rec[id].ch,p:rec[id].p,g:rec[id].g}}
  const c=plan&&plan.comidas&&plan.comidas[id],h=c&&typeof c.hora==='string'?c.hora.trim():'';
  meals.push(Object.assign({id,n,hora:id==='int'?'en la salida':(/^([01]?\d|2[0-3]):[0-5]\d$/.test(h)?h:''),base,real:real[id]||null},v))});
 const kc=m=>m.ch*4+m.p*4+m.g*9,bk=meals.reduce((a,m)=>a+kc(m.base),0),rk=meals.reduce((a,m)=>a+kc(m),0);
 const D=jget(DK,{}),cur=String(sn.kjR==null?'':sn.kjR).trim(),kjR=cur===''?null:(parseFloat(cur.replace(',','.'))||0);
 return{k,hasPlan:!!plan,kjP:+sn.kjP||0,kjR,susp:!!sn.susp,thr:st.thr==null?100:+st.thr,recalc:!!rec,eff:rec?rk-bk:0,meals,
  auto:cur!==''&&!!D.auto&&String(D.auto[k])===cur,onScreen:st.date===k}}
/* escribe «kJ reales» en Nutrición como lo haría el usuario: abre el día (solo si se permite), rellena el campo y dispara su recálculo */
function nutSet(k,kj,allowSwitch){
 try{const h=$('nutri'),r=h&&h.shadowRoot,st=nutState();if(!r||!st||!snapOf(st,k))return false;
  if(st.date!==k){if(!allowSwitch)return false;const b=r.querySelector('.dc[data-k="'+k+'"]');if(!b)return false;b.click()}
  const inp=r.getElementById('kjR');if(!inp||inp.disabled)return false;
  inp.value=String(rd(kj));inp.dispatchEvent(new Event('input',{bubbles:true}));return true}catch(e){return false}}
function markAuto(k,kj){const D=jget(DK,{});D.auto=D.auto||{};D.auto[k]=String(rd(kj));jset(DK,D)}
/* kJ reales de una salida realizada: se escriben solos si el campo está vacío o ya lo puso esta función; nunca sobre un valor manual */
function autoFill(k,kj){
 const st=nutState(),sn=snapOf(st,k);if(!sn||sn.susp||!(kj>0))return;
 const cur=String(sn.kjR==null?'':sn.kjR).trim(),D=jget(DK,{}),a=D.auto&&D.auto[k];
 if(cur!==''&&String(a)!==cur)return;
 const val=String(rd(kj));if(cur===val){if(String(a)!==val)markAuto(k,kj);return}
 if(st.date!==k)return;
 if(nutSet(k,kj,false))markAuto(k,kj)}

/* ---------- Avituallamiento ---------- */
let AC={k:'',r:null};
function avitPlan(B){
 if(!B||!B.length||!window.AFA||!AFA.plan)return null;
 const st=jget(AK,{}),p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false},st.p||{}),NA=window.AVNAR||[[0,0,550],[0,0,550],[0,0,550]];
 p.na=NA[Math.min(2,Math.max(0,+p.calor||0))][2];
 const q=Object.assign({},p,{ch:+p.ch,calor:+p.calor,rf:+p.rf||0,na:+p.na||0}),BB=B.map(b=>({n:b.n,min:b.min,pct:b.pct,km:'',sl:'',obs:''}));
 let key='';try{key=JSON.stringify([BB,q,localStorage.getItem('avit')])}catch(e){}
 if(key&&AC.k===key)return AC.r;
 let r=null;try{r=AFA.plan(BB,q);r.ch_obj=q.ch}catch(e){r={err:e&&e.message||'error'}}
 AC={k:key,r};return r}
/* carga las pasos en «Según el entrenamiento» por su cuadro de texto (como «Cargar texto») y genera la pauta */
function loadAvit(B){
 try{const root=$('avAutoRoot');if(!root||!B||!B.length)return false;
  if(typeof window.tab==='function')window.tab(12);
  let ta=$('aaT');if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');if(!ta||!bt)return false;
  ta.value='Sesión de hoy\n'+B.map(b=>'- '+b.n+' '+(+(+b.min).toFixed(2))+'m '+b.pct+'%').join('\n');
  ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  const go=root.querySelector('[data-a="go"]');if(go)go.click();return true}catch(e){return false}}

/* ---------- sesión de hoy ---------- */
function items(td){
 const cl=(typeof UP!=='undefined'&&UP&&UP.cal)?UP.cal:null,mk=k=>a=>Object.assign({k},a);
 return{H:cl?(cl.act||[]).filter(a=>a.d===td).map(mk('a')).concat((cl.plan||[]).filter(a=>a.d===td).map(mk('p'))):[],hasCal:!!cl}}
function strengthToday(td,item){
 let rx=null,s=null;
 try{const P=window.AFFP,st=P&&P.getState&&P.getState(),g=st&&st.generated;
  if(g&&Array.isArray(g.weeks))g.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(rx||!d||d.date!==td)return;
   [d.session,d.secondarySession].forEach(x=>{if(!rx&&x&&x.priority==='fuerza'&&x.strengthRx){s=x;rx=x.strengthRx}})}))}catch(e){}
 if(!rx&&item&&typeof CUR!=='undefined'){const m=/(?:sesi[oó]n\s*|fuerza\s*)([AB])\b/i.exec(item.n||'');
  if(m&&window.AFFP&&AFFP.strengthRxForWeek){try{const w=AFFP.strengthRxForWeek(CUR);rx=(w&&w[m[1].toUpperCase()])||null}catch(e){}}}
 return rx&&Array.isArray(rx.rows)&&rx.rows.length?{s,rx}:null}
function pickSession(td,H){
 const isStr=x=>x.ty==='fuerza'||/fuerza/i.test(x.n||''),
  ai=H.findIndex(x=>x.k==='a'&&x.ty==='bici'),pi=H.findIndex(x=>x.k==='p'&&!isStr(x)),fa=H.findIndex(x=>x.k==='a'&&isStr(x)),fp=H.findIndex(x=>x.k==='p'&&isStr(x));
 const R={kind:'none',done:false,idx:-1,act:null,plan:null,blocks:null,pl:null,rx:null,s:null,fromPl:false};
 if(ai>=0){R.kind='bici';R.done=true;R.idx=ai;R.act=H[ai];R.plan=pi>=0?H[pi]:null}
 else if(pi>=0){R.kind='bici';R.idx=pi;R.plan=H[pi]}
 else if(fa>=0){R.kind='fuerza';R.done=true;R.idx=fa;R.act=H[fa];R.plan=fp>=0?H[fp]:null}
 else if(fp>=0){R.kind='fuerza';R.idx=fp;R.plan=H[fp]}
 let pl=null;try{if(window.AFFAVP&&AFFAVP.list)pl=AFFAVP.list().find(o=>o.date===td)||null}catch(e){}
 if(R.kind==='bici'){
  const cb=blocksCal(R.plan),pb=pl?blocksPl(pl.s):null;R.blocks=cb||pb;
  if(pl&&pb&&R.blocks&&Math.abs(sumMin(pb)-sumMin(R.blocks))<=2)R.pl=pl}
 else if(R.kind==='none'&&pl&&blocksPl(pl.s)){R.kind='bici';R.fromPl=true;R.pl=pl;R.blocks=blocksPl(pl.s)}
 if(R.kind==='fuerza'||R.kind==='none'){const ex=strengthToday(td,R.plan||R.act);
  if(ex){if(R.kind==='none'){R.kind='fuerza';R.fromPl=true}R.rx=ex.rx;R.s=ex.s}}
 R.sec=H.filter(x=>x!==R.act&&x!==R.plan&&(x.k==='a'||x.k==='p')).map(x=>x.n).filter(Boolean);
 return R}

/* ---------- piezas de HTML ---------- */
const kp=(l,v,i,c)=>'<div class="td-k '+(c||'')+'"><small>'+l+'</small><b>'+v+'</b>'+(i?'<i>'+i+'</i>':'')+'</div>';
function barHtml(B){
 const T=sumMin(B);if(!(T>0))return'';const W=320,H=64;let x=0,sv='';
 B.forEach(b=>{const w=b.min/T*W,h=Math.round(6+Math.min(150,b.pct)*.38);
  sv+='<rect x="'+x.toFixed(1)+'" y="'+(H-h)+'" width="'+Math.max(.5,w-1).toFixed(1)+'" height="'+h+'" rx="2" fill="'+ZC[zOf(b.pct)-1]+'"/>';
  if(w>=22)sv+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-3)+'" font-size="8" text-anchor="middle" fill="#0F110F" font-family="Space Mono,monospace">'+Math.round(b.min)+'′</text>';x+=w});
 return'<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Estructura de la sesión por zonas" style="display:block">'+sv+'</svg>'}
function ftpInfo(){
 let ftp=297,t='';try{if(typeof ftpN==='function')ftp=ftpN();const R=(typeof FREG!=='undefined'?FREG:[]).slice().sort((a,b)=>a.d<b.d?-1:1),l=R[R.length-1];if(l&&l.t)t=String(l.t).toLowerCase()}catch(e){}
 let eft=null;try{if(typeof EFT!=='undefined'&&EFT&&+EFT.valor>0)eft=+EFT.valor}catch(e){}
 return{ftp,t,eft}}
const estKj=(B,ftp)=>B.reduce((a,b)=>a+b.min*60*(b.pct/100)*ftp/1000,0);

function fzHtml(rx){
 const sets=rx.rows.reduce((a,r)=>a+(+r.s||0),0),prov=rx.rows.some(r=>r.prov);
 return'<div class="td-fz">'+rx.rows.map(r=>'<div class="td-fr"><div class="t"><b>'+esc(r.n)+'</b><small>'+(r.last?'Última: '+esc(r.last):'Sin registro previo')+'</small></div><div class="p"><span class="dots" aria-hidden="true">'+'●'.repeat(Math.min(8,+r.s||0))+'</span><b>'+esc(r.s)+' × '+esc(r.rr)+'</b><small>'+esc(r.kTxt)+' · RIR '+esc(r.rir)+'</small></div></div>').join('')+'</div>'+
 '<p class="td-note">'+sets+' series · '+rx.rows.length+' ejercicios · '+esc(rx.sum||'')+'. Las cargas son las que propone el Planificador'+(prov?' (algunas provisionales hasta que anotes la sesión anterior)':'')+'; las anotas en Fuerza.</p>'}

function ctx0(){return{td:isoToday(),idx:-1,blocks:null,pl:null,kjRef:null,msg:''}}
let CTX=ctx0(),MSG='';

function build(){
 const td=isoToday(),{H,hasCal}=items(td),R=pickSession(td,H),nd=nutDay(td),C=ctx0();C.td=td;C.idx=R.fromPl?-1:R.idx;C.blocks=R.blocks;C.pl=R.pl;
 const fi=ftpInfo(),warns=[];
 /* kJ de la sesión */
 const est=R.kind==='bici'&&R.blocks?estKj(R.blocks,fi.ftp):null;
 const real=R.done&&R.act&&+R.act.pm>0&&+R.act.s>0?R.act.pm*R.act.s/1000:null;
 if(real&&nd&&nd.hasPlan)autoFill(td,real);
 const nd2=real?nutDay(td):nd; /* releer tras escribir los kJ reales */
 const nut=nd2&&nd2.hasPlan?nd2.kjP:null,ref=real!=null?real:est;C.kjRef=ref;
 const dp=ref!=null&&nut>0?(ref-nut)/nut*100:null,noNut=ref!=null&&nut===0&&nd2&&nd2.hasPlan&&!nd2.susp,free=!!nd2&&(nd2.kjR==null||(nd2.auto&&nd2.kjR!==rd(ref||0))),ajusta=!!nd2&&nd2.hasPlan&&!nd2.susp&&ref>0&&free&&(noNut||(dp!=null&&Math.abs(dp)>10));
 /* --- sección Sesión --- */
 let ses='';
 if(R.kind==='none'){
  ses='<div class="td-s"><div class="td-sh"><span class="td-eb">Sesión</span></div><p class="td-v">'+(hasCal?'No hay sesión en el calendario para hoy.':'No hay sesión en el calendario para hoy. Carga un archivo de calendario en Settings.')+'</p>'+(hasCal?'':'<div class="td-a"><button class="td-b" type="button" data-td="set">Ir a Settings</button></div>')+'</div>'}
 else{
  const a=R.act,p=R.plan,name=(a&&a.n)||(p&&p.n)||(R.pl&&R.pl.s.type)||(R.s&&R.s.type)||'Sesión',tag=R.done?['Realizada',0]:['Planificada',1],
   secs=(R.done&&a&&+a.s>0)?+a.s:(p&&+p.s>0)?+p.s:(R.blocks?sumMin(R.blocks)*60:(R.s&&+R.s.hours>0?R.s.hours*3600:0)),
   m=[];
  if(secs)m.push(dur(secs));
  if(R.kind==='bici'){const o=a||p;if(o&&o.iff!=null)m.push('IF '+nf(o.iff,2));if(o&&o.tss!=null)m.push(nf(o.tss)+' TSS');if(R.done&&a&&a.cu!=null)m.push('cumplimiento '+rd(a.cu)+' %');if(R.done&&a&&a.km!=null)m.push(nf(a.km)+' km')}
  else if(R.rx)m.push(R.rx.rows.length+' ejercicios');
  let body='';
  if(R.kind==='bici'){
   if(R.blocks)body+=barHtml(R.blocks);
   /* kJ */
   let kj='';
   if(real!=null){
    const planKpi=est!=null?kp('Sesión plan',nf(est)+' kJ','estimado'):'';
    kj='<div class="td-k3">'+kp('Reales'+(nd2&&nd2.auto&&nd2.kjR===rd(real)?' <span class="au">AUTO</span>':''),nf(real)+' kJ','potencia media × tiempo','ok')+planKpi+(nut!=null?kp('Pauta Nutrición',nf(nut)+' kJ','kJ previstos'):'')+'</div>';
    let nt='Reales = potencia media '+nf(R.act.pm)+' W × '+dur(R.act.s)+', del calendario.';
    if(nd2&&nd2.hasPlan){
     if(nd2.kjR!=null&&!nd2.auto)nt+=' Nutrición usa '+nf(nd2.kjR)+' kJ escritos por ti; no se tocan.';
     else if(nd2.recalc){nt+=Math.abs(nd2.eff)<1?' Nutrición mantiene el plan: el cambio queda bajo su umbral de '+nf(nd2.thr)+' kcal.':' Nutrición ha recalculado el día ('+sg(nd2.eff)+' kcal).'}
    }
    kj+='<p class="td-note">'+esc(nt)+'</p>'}
   else if(est!=null){
    const d=dp,w=d!=null&&Math.abs(d)>10;
    kj='<div class="td-k3">'+kp('Sesión · estimado',nf(est)+' kJ','pasos × %FTP')+(nut!=null?kp('Pauta Nutrición',nf(nut)+' kJ','kJ previstos')+(nut>0?kp('Diferencia',sg(d)+' %',w?'fuera de ±10 %':'dentro de ±10 %',w?'w':''):''):'')+'</div>';
    let nt='Potencia media de los pasos (%FTP de cada zona) × tiempo, con FTP '+fi.ftp+' W'+(fi.t?' ('+esc(fi.t)+')':'')+'.';
    if(fi.eft&&Math.abs(fi.eft/fi.ftp-1)>.03)nt+=' Con el eFTP de Intervals ('+nf(fi.eft)+' W) saldrían ≈ '+nf(est*fi.eft/fi.ftp)+' kJ ('+sg(rd((fi.eft/fi.ftp-1)*100))+' %).';
    if(nut==null&&nd2===null)nt+=' No hay pauta de Nutrición para hoy.';
    kj+='<p class="td-note">'+nt+'</p>'}
   else kj='<p class="td-note">La sesión no trae pasos detallados: no se pueden estimar los kJ ni preparar la pauta automática.</p>';
   body+=kj}
  else if(R.rx)body+=fzHtml(R.rx);
  else body+='<p class="td-note">'+(R.done?'Sesión de fuerza realizada. El detalle está en la pestaña Fuerza.':'Sesión de fuerza. La prescripción detallada está en la pestaña Fuerza (se calcula al generar el ciclo en el Planificador).')+'</p>';
  const acts=[];if(R.idx>=0&&!R.fromPl&&typeof detCard==='function')acts.push('<button class="td-b" type="button" data-td="det">'+(typeof INI!=='undefined'&&INI.h===R.idx?'Ocultar detalle':'Ver detalle')+'</button>');
  if(R.kind==='fuerza')acts.push('<button class="td-b p" type="button" data-td="fz">Abrir Fuerza</button>');
  const det=(typeof INI!=='undefined'&&INI.h===R.idx&&R.idx>=0&&!R.fromPl&&typeof detCard==='function')?detCard(H[R.idx],td,'ih'):'';
  ses='<div class="td-s"><div class="td-sh"><span class="td-eb">Sesión</span><span class="tag'+(tag[1]?' d':'')+'">'+tag[0]+(R.fromPl?' · Planificador':'')+'</span></div><div><div class="td-n">'+esc(name)+'</div><div class="td-m">'+m.map(esc).join(' · ')+'</div></div>'+body+
   (R.sec.length?'<p class="td-note">También hoy: '+R.sec.map(esc).join(', ')+'.</p>':'')+(acts.length?'<div class="td-a">'+acts.join('')+'</div>':'')+det+'</div>'}
 /* --- sección Avituallamiento --- */
 let av='';
 if(R.kind==='none'){av=''}
 else if(R.kind==='fuerza'){av='<div class="td-s"><div class="td-sh"><span class="td-eb">Avituallamiento</span></div><p class="td-v">Sin salida en bici: no hace falta pauta de avituallamiento.</p></div>'}
 else{
  const r=avitPlan(R.blocks);let h='';
  const L=jget(PK,null),loaded=!!(L&&L.date===td),stale=loaded&&window.AFFAVP&&AFFAVP.stale?AFFAVP.stale():null;
  const intReal=nd2&&nd2.meals?nd2.meals.find(x=>x.id==='int'):null;
  if(!R.blocks){h='<p class="td-v">La sesión no trae pasos detallados: prepara la pauta a mano en Avituallamiento.</p><div class="td-a"><button class="td-b" type="button" data-td="avopen">Ir a Avituallamiento</button></div>'}
  else if(!r){h='<p class="td-v">No se puede preparar la pauta: el módulo de avituallamiento no está disponible.</p>'}
  else if(r.err){h='<div class="td-w">⚠ No se pudo calcular la pauta ('+esc(r.err)+').</div><div class="td-a"><button class="td-b" type="button" data-td="avopen">Abrir Avituallamiento</button></div>'}
  else{
   const CAT=window.AVCAT||{},prod=[];
   if(r.used.g30)prod.push(r.used.g30+'× Gel30');if(r.used.g45)prod.push(r.used.g45+'× Gel45');if(r.used.gua)prod.push(r.used.gua+'× Guayaba');
   (r.XK||[]).forEach(k=>{if(r.used[k])prod.push(r.used[k]+'× '+esc((CAT[k]||{}).n||k))});
   const al=window.AVNA&&AVNA.alarm?AVNA.alarm(r.ev,r.naH,r.T):null,okv=r.val.every(v=>v.ok||v.soft);
   const bots=r.bots.map(b=>b.cap).join(' + ')+' ml'+(r.bots.some(b=>b.ch>0)?' con CH':'');
   if(R.done&&intReal&&intReal.real){
    const ch=intReal.real.ch,hrs=R.act&&+R.act.s>0?R.act.s/3600:0;
    h='<div class="td-chips"><span class="td-chip">'+nf(ch)+' g CH</span>'+(hrs?'<span class="td-chip">'+nf(ch/hrs)+' g CH/h</span>':'')+(r.CH>0?'<span class="td-chip">'+rd(ch/r.CH*100)+' % de la pauta</span>':'')+'</div><p class="td-note">Registrado en Comidas como intraentreno. La pauta calculada con tus parámetros es de '+nf(r.CH)+' g CH en '+dur(r.T*60)+'.</p>'}
   else{
    h='<div class="td-chips"><span class="td-chip">'+nf(r.avg)+' g CH/h</span><span class="td-chip">'+nf(r.CH)+' g CH</span><span class="td-chip">'+nf(r.NA)+' mg Na</span><span class="td-chip">'+nf(r.LQ/1000,2)+' L</span></div>'+
    '<p class="td-note" style="color:var(--ink)">'+bots+(prod.length?' · '+prod.join(' · '):'')+(r.eTot>0?' · '+nf(r.eTot,1)+' g de Evolytes en los bidones':'')+(r.nbag?' · '+r.nbag+' bolsa(s)':'')+'.</p>'+
    '<p class="td-note">Pauta calculada con los parámetros guardados de «Según el entrenamiento» (CH objetivo '+nf(r.ch_obj)+' g/h'+(Math.abs(r.avg-r.ch_obj)>5?'; el plan consigue '+nf(r.avg)+' g/h con tus productos':'')+'). Los ajustas en Avituallamiento.</p>'+
    (R.done?'<p class="td-note">La salida ya está hecha y no hay intraentreno registrado en Comidas.</p>':'')+
    (!R.done&&al&&al.bad?'<div class="td-w">⚠ Sodio insuficiente con los productos disponibles: faltan ≈'+nf(Math.round(al.miss/10)*10)+' mg.</div>':'')+(R.done||okv?'':'<div class="td-w">⚠ El plan tiene desviaciones: revisa las comprobaciones en Avituallamiento.</div>')+
    (!R.done&&stale?'<div class="td-w">⚠ Pauta desactualizada<br><span style="font-weight:400">'+stale+' La pauta cargada es de la versión anterior.</span></div>':'')+
    (!R.done&&loaded&&!stale?'<p class="td-note">✓ Pauta cargada de «'+esc(L.type||'sesión')+'», al día con el Planificador.</p>':'')+
    (R.done?'':'<div class="td-a">'+(loaded&&!stale?'<button class="td-b p" type="button" data-td="avopen">Abrir pauta</button>':'<button class="td-b p" type="button" data-td="avload">'+(stale?'Volver a cargar':'Cargar en Avituallamiento')+'</button>'+(loaded?'<button class="td-b" type="button" data-td="avopen">Abrir pauta</button>':''))+'</div>');
    /* aviso de coherencia: CH del intraentreno de Nutrición frente a la pauta */
    if(!R.done&&intReal&&intReal.base){const dc=intReal.ch-r.CH;if(Math.abs(dc)>=15&&Math.abs(dc)/Math.max(intReal.ch,r.CH)>.15)warns.push('El intraentreno de Nutrición ('+nf(intReal.ch)+' g CH) no coincide con la pauta de avituallamiento ('+nf(r.CH)+' g CH). Diferencia: '+nf(Math.abs(dc))+' g.')}}
  }
  av='<div class="td-s"><div class="td-sh"><span class="td-eb">Avituallamiento</span></div>'+h+'</div>'}
 /* --- avisos de kJ --- */
 if(ref!=null&&nd2&&nd2.hasPlan&&!nd2.susp&&nd2.kjR==null){
  if(noNut)warns.unshift('Nutrición no prevé entreno hoy (0 kJ), pero la sesión es de ≈'+nf(ref)+' kJ. Ajusta Nutrición o revisa la pauta.');
  else if(dp!=null&&Math.abs(dp)>10)warns.unshift('Los kJ '+(real!=null?'reales':'de la sesión')+' ('+nf(ref)+') '+(dp>0?'superan':'quedan por debajo de')+' los de la pauta de Nutrición ('+nf(nut)+') en un '+nf(Math.abs(dp))+' %. Revisa cuál es el correcto.')}
 if(R.kind!=='bici'&&hasCal&&nd2&&nd2.hasPlan&&nd2.kjP>0&&!nd2.susp)warns.push('Nutrición prevé '+nf(nd2.kjP)+' kJ de entreno, pero no hay salida en bici en el calendario de hoy. Si se cancela, marca «Entreno suspendido» en Nutrición.');
 if(MSG){warns.push(MSG)}
 CTX=C;
 return'<div class="glass-card td"><div class="td-h"><h2>Tu día</h2><span>'+esc(new Date(td+'T00:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}))+'</span></div>'+ses+av+comHtml(nd2,ajusta)+(warns.length?'<div class="td-s">'+warns.map(w=>'<div class="td-w">⚠ '+esc(w)+'</div>').join('')+'</div>':'')+'</div>'}

/* consumido / objetivo de un macro, con la barra del color del macro */
function mac(cl,lab,v,o){const p=o>0?Math.round(v/o*100):0;
 return'<div class="td-mc"><div class="mh"><span class="'+cl+'">'+lab+'</span><span class="mono"><b>'+nf(v)+'</b> / '+nf(o)+' g</span><em>'+p+' %</em></div><div class="td-pb thin '+cl+'"><i style="width:'+Math.min(100,p)+'%"></i></div></div>'}
const kc3=m=>m.ch*4+m.p*4+m.g*9,effm=m=>m.real?Object.assign({},m,m.real):m;
function comHtml(nd,ajusta){
 if(!nd||!nd.meals.length)return'<div class="td-s"><div class="td-sh"><span class="td-eb">Comidas</span></div><p class="td-v">No hay pauta nutricional para hoy. Carga la pauta en Settings.</p><div class="td-a"><button class="td-b" type="button" data-td="set">Ir a Settings</button></div></div>';
 const M=nd.meals,T=M.reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),
  X=M.filter(m=>m.real).map(effm).reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),pct=T.k>0?rd(X.k/T.k*100):0,
  nx=M.findIndex(m=>!m.real&&m.id!=='int');
 let chip;
 if(nd.susp)chip='Entreno suspendido';
 else if(!nd.kjP)chip='Sin entreno de bici';
 else if(!nd.recalc)chip='Plan de la pauta';
 else if(Math.abs(nd.eff)<1)chip='Plan sin cambios'
 else chip='Recalculado '+sg(nd.eff)+' kcal';
 const rows=M.map((m,i)=>{const on=!!m.real,e=effm(m),
   mac3=on?'CH <b class="td-ch">'+e.ch+'</b> · P <b class="td-p">'+e.p+'</b> · G <b class="td-g">'+e.g+'</b>':'plan · CH '+m.ch+' · P '+m.p+' · G '+m.g;
  return'<div class="td-r'+(i===nx?' next':'')+(on?' reg':'')+'"><span class="td-ck'+(on?' on':'')+'" aria-label="'+(on?'Registrada':'Pendiente')+'">'+(on?'✓':'')+'</span><div class="t"><b>'+esc(m.n)+'</b><small>'+(m.hora?esc(m.hora)+' · ':'')+mac3+'</small></div><span class="kc">'+nf(kc3(e))+'</span></div>'}).join('');
 return'<div class="td-s"><div class="td-sh"><span class="td-eb">Comidas</span><span class="td-chip s">'+esc(chip)+'</span></div>'+
  '<div><div class="td-big"><b>'+nf(X.k)+'</b><span>/ '+nf(T.k)+' kcal</span></div><div class="td-pb" style="margin-top:6px"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="td-pl"><span>Registrado en Comidas, sobre el objetivo del día</span><b>'+pct+' %</b></div></div>'+
  '<div class="td-macs">'+mac('td-ch','Carbohidratos',X.ch,T.ch)+mac('td-p','Proteína',X.p,T.p)+mac('td-g','Grasas',X.g,T.g)+'</div>'+
  '<div class="td-ml">'+rows+'</div><div class="td-a"><button class="td-b p" type="button" data-td="com">Abrir Comidas</button>'+(ajusta?'<button class="td-b" type="button" data-td="nut">Ajustar en Nutrición</button>':'')+'</div></div>'}

/* ---------- estilos (todo bajo .td: no toca el resto de la web) ---------- */
const CSS=`.td{padding:18px 16px;margin-bottom:18px;--tdch:#b5573f;--tdp:#1f9a6e;--tdg:#a77a4a}
[data-theme="dark"] .td{--tdch:#e07a5f;--tdp:#34d399;--tdg:#d4a574}
.td .td-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.td .td-h h2{margin:0}.td .td-h span{font:.76rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.td .td-s{display:flex;flex-direction:column;gap:10px}.td .td-h+.td-s{margin-top:14px}.td .td-s+.td-s{border-top:1px solid var(--line);margin-top:16px;padding-top:16px}
.td .td-sh{display:flex;justify-content:space-between;align-items:center;gap:8px}
.td .td-eb{font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
.td .td-n{font-size:1.15rem;font-weight:500;letter-spacing:-.02em;line-height:1.25}.td .td-m{font:.78rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.td .tag{font-size:.74rem;white-space:nowrap}
.td .td-v{font-size:.86rem;color:var(--mute);margin:0}
.td .td-note{font-size:.8rem;color:var(--mute);margin:0}
.td .td-w{background:var(--warns);color:var(--warnt);border-radius:18px;padding:12px 14px;font-size:.84rem;font-weight:500;line-height:1.4;margin:0}
.td .td-k3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.td .td-k{background:var(--soft);border-radius:18px;padding:10px 12px;min-width:0}.td .td-k small{display:block;font:.62rem 'Space Mono',ui-monospace,monospace;color:var(--mute);text-transform:uppercase;letter-spacing:.03em;line-height:1.3}
.td .td-k b{display:block;font-size:1.3rem;font-weight:400;letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1.2;margin-top:4px}.td .td-k i{font-style:normal;color:var(--mute);font-size:.72rem;line-height:1.3;display:block}
.td .td-k.w{background:var(--warns)}.td .td-k.w b,.td .td-k.w small,.td .td-k.w i{color:var(--warnt)}.td .td-k.ok{outline:1.5px solid var(--acc);outline-offset:-1.5px}
.td .td-k .au{display:inline-block;font:700 .56rem 'Space Mono',ui-monospace,monospace;padding:1px 6px;border-radius:999px;background:var(--lime);color:#0F110F;vertical-align:middle;margin-left:4px;letter-spacing:.04em}
.td .td-chips{display:flex;flex-wrap:wrap;gap:6px}.td .td-chip{font-size:.8rem;padding:5px 12px;border-radius:999px;background:var(--lime);color:#0F110F;font-weight:500}.td .td-chip.s{background:var(--soft);color:var(--ink);border:1px solid var(--line)}
.td .td-a{display:flex;gap:8px;flex-wrap:wrap}
.td .td-b{border:0;border-radius:999px;padding:8px 15px;font:inherit;font-size:.82rem;font-weight:500;cursor:pointer;background:var(--soft);color:var(--ink)}.td .td-b.p{background:var(--btn);color:var(--onbtn)}
.td .td-big{display:flex;align-items:baseline;gap:8px}.td .td-big b{font:700 1.9rem 'Space Mono',ui-monospace,monospace;letter-spacing:-.04em}.td .td-big span{color:var(--mute);font-size:.9rem;margin:0}
.td .td-ch{color:var(--tdch)}.td .td-p{color:var(--tdp)}.td .td-g{color:var(--tdg)}
.td .td-pb{height:8px;border-radius:99px;background:var(--bar);overflow:hidden}.td .td-pb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--emerald),var(--emerald-light))}.td .td-pb.thin{height:6px;margin-top:4px}.td .td-pb.thin i{background:currentColor}
.td .td-pl{display:flex;justify-content:space-between;font-size:.78rem;color:var(--mute);margin:5px 0 0}.td .td-pl b{color:var(--ink);font-weight:500}
.td .td-macs{display:flex;flex-direction:column;gap:10px}
.td .td-mc .mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.88rem}.td .td-mc .mh>span:first-child{font-weight:500}.td .td-mc .mh .mono{font-size:.8rem;color:var(--ink)}.td .td-mc .mh em{font-style:normal;font-size:.74rem;color:var(--mute);min-width:38px;text-align:right}
.td .td-ml{display:flex;flex-direction:column}
.td .td-r{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)}.td .td-r:first-child{border-top:0}
.td .td-ck{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--bar);flex:none;margin-top:3px;display:grid;place-items:center;font-size:.62rem;font-weight:700}.td .td-ck.on{background:var(--acc);border-color:var(--acc);color:var(--onacc)}
.td .td-r .t{flex:1;min-width:0}.td .td-r .t>b{font-weight:500;display:block;line-height:1.3}.td .td-r .t small{white-space:nowrap;font:.68rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.td .td-r:not(.reg) .t small,.td .td-r:not(.reg) .kc{opacity:.7}.td .td-r:not(.reg) .kc{font-weight:400}.td .td-r.reg .t small b{font-weight:700}.td .td-r .kc{font:700 .88rem 'Space Mono',ui-monospace,monospace;white-space:nowrap}
.td .td-r.next{background:var(--soft);border-radius:14px;padding:9px 10px;margin:2px -10px;border-top:0}
.td .td-fz{display:flex;flex-direction:column}
.td .td-fr{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid var(--line)}.td .td-fr:first-child{border-top:0}
.td .td-fr .t{min-width:0}.td .td-fr .t>b{font-weight:500;display:block;line-height:1.3}.td .td-fr small{display:block;font:.68rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.td .td-fr .p{text-align:right;flex:none}.td .td-fr .p b{font:700 .92rem 'Space Mono',ui-monospace,monospace;display:block}.td .td-fr .dots{color:var(--acc);font-size:.5rem;letter-spacing:3px;display:block;line-height:1}`;
function css(){if($('aff-dia-css'))return;const s=document.createElement('style');s.id='aff-dia-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- integración con ini() ---------- */
function dropOld(e){
 const h=[].slice.call(e.children).find(x=>x.tagName==='H2'&&x.textContent.trim()==='Sesión del día');if(!h)return;
 let n=h.nextElementSibling;h.remove();while(n&&n.tagName!=='H2'){const nx=n.nextElementSibling;n.remove();n=nx}}
const ini0=window.ini;
window.ini=function(){const r=ini0.apply(this,arguments);
 try{const e=$('ini');if(e){css();const h=build();dropOld(e);e.insertAdjacentHTML('afterbegin',h)}}catch(er){console.error('Tu día',er)}
 return r};

/* ---------- acciones ---------- */
document.addEventListener('click',e=>{
 const b=e.target.closest('#ini [data-td]');if(!b)return;const a=b.dataset.td,go=n=>{if(typeof window.tab==='function')window.tab(n)};
 if(a==='det'){if(typeof INI!=='undefined'){INI.h=INI.h===CTX.idx?null:CTX.idx;MSG='';window.ini()}}
 else if(a==='com')go(11);
 else if(a==='fz')go(4);
 else if(a==='set')go(8);
 else if(a==='avopen')go(12);
 else if(a==='avload'){MSG='';let ok=false;
  try{if(CTX.pl&&window.AFFAVP&&AFFAVP.open){ok=AFFAVP.open(CTX.pl.s,CTX.pl.date,CTX.pl.i);if(ok){const g=document.querySelector('#avAutoRoot [data-a="go"]');if(g)g.click()}}}catch(er){ok=false}
  if(!ok)ok=loadAvit(CTX.blocks);
  if(!ok){MSG='No se pudo cargar la sesión en Avituallamiento.';window.ini()}}
 else if(a==='nut'){MSG='';
  if(CTX.kjRef>0&&nutSet(CTX.td,CTX.kjRef,true)){markAuto(CTX.td,CTX.kjRef);go(10)}
  else{MSG='No se pudo escribir en Nutrición (¿entreno suspendido o sin pauta para hoy?).';window.ini()}}
});

window.AFFDIA={build,nutDay,comidas:fecha=>comHtml(nutDay(fecha||isoToday()),false),blocksCal,blocksPl,estKj,avitPlan};
window.ini();
}catch(e){console.error('Tu día (aff-dia.js)',e)}})();
