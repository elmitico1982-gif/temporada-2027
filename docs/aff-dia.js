/* AFF · Tu día (v113; base v92 = ajuste 1.11 sobre el 1.9 de v90)
   Tarjeta al principio de Inicio que reúne la sesión de hoy, su avituallamiento y las comidas del día.
   - v113 (E4 del ajuste 1.12): el aviso de coherencia entre el intraentreno de Nutrición y la pauta de avituallamiento usa ahora el intra
     automático de Nutrición (window.NUT.intra / NUT.par): enseña los g y g/h de Nutrición con su escalón frente a los de la pauta, avisa si
     Nutrición no prevé intra y la pauta sí, y si la pauta pasa del escalón de CH/h tolerado. Solo para una salida que aún no se ha hecho.
   - v92: los estilos y las piezas comunes salen de aff-ui.css y aff-ui.js (AFFUI). Este archivo ya no lleva CSS propio.
   - v92: macros consumidos en el color de su barra; el plan siempre en gris, también en cada comida («CH 95/95 · P 30/30 · G 15/15»). Cada macro es un bloque
     que no se parte: la línea salta de renglón en pantallas estrechas en lugar de recortarse (antes solo se veía CH).
   - Envuelve ini() desde fuera (patrón de aff-calfix / aff-proyeccion): aff-core.js NO se toca. Sustituye la sección «Sesión del día».
   - aff-nutricion.js NO se toca desde aquí. Se lee su estado guardado (localStorage «recalc-nutri-v1») y, para las comidas recalculadas,
     su propia pantalla (shadow DOM de #nutri). Para escribir kJ se usa su campo «kJ reales», como lo haría el usuario.
   - Avituallamiento: la pauta se calcula con AFA.plan (aff-avit.js) y los parámetros guardados de «Según el entrenamiento»,
     sin cambiar nada en esa pestaña hasta que el usuario pulsa «Cargar en Avituallamiento».
   - kJ de la sesión = suma de (minutos × %FTP × FTP) de los pasos. %FTP = punto medio de la zona. Es una estimación.
   - kJ reales = potencia media × tiempo de la actividad del calendario. Se escriben en «kJ reales» de Nutrición solo si ese campo
     está vacío o si lo escribió antes esta misma función (etiqueta AUTO). Un valor escrito a mano nunca se sobrescribe.
   Se carga después de aff-avit-plan.js. Necesita aff-ui.js (AFFUI). */
(function(){try{
if(typeof window.ini!=='function'||!document.getElementById('ini')||!window.AFFUI)return;
const $=id=>document.getElementById(id);
const NK='recalc-nutri-v1',DK='aff-dia-v1',AK='aa-avit-v1',PK='aa-avit-plan-v1';
const {esc,nf}=AFFUI;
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
 const B=p.bl.map(b=>{if(b.libre){const q=window.AFFLIBRE&&AFFLIBRE.w(+b.s);if(q)return{n:'Test (estimado)',min:(+b.s)/60,pct:Math.round(q.w/((typeof ftpN==='function'&&ftpN())||297)*100)}}
  const z=Math.min(7,Math.max(1,Math.round(+b.z)||1)),z2=Math.min(7,Math.max(1,Math.round(+b.z2)||z)),pct=Math.round((ZMID[z]+ZMID[z2])/2);
  return{n:ZN[zOf(pct)-1],min:(+b.s)/60,pct}}).filter(b=>b.min>0);
 return B.length?B:null}
/* pasos de la sesión del Planificador (aff-avit-plan.js) */
function blocksPl(s){
 try{if(!s||!window.AFFAVP||!AFFAVP.conv||!AFFAVP.conv(s))return null;
  return s.steps.map(x=>({n:String(x.name||'Bloque').replace(/[0-9].*$/,'').trim()||'Bloque',min:+x.min,pct:AFFAVP.pctOf(x.zone)}))}catch(e){return null}}

/* ---------- Nutrición (solo lectura del estado guardado + su pantalla) ---------- */
/* [id, nombre, opcional, alias]: el alias es el nombre corto que puede mostrar Nutrición en pantalla («Intra») */
const MEALS=[['des','Desayuno'],['com','Comida'],['mer','Merienda'],['cen','Cena'],['int','Intraentreno',1,'Intra'],['sna','Snack',1]];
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
  rows.forEach(row=>{const nm=(row.querySelector('.nm')||{}).textContent||'',m=MEALS.find(x=>nm.indexOf(x[1])===0||(x[3]&&nm.indexOf(x[3])===0));if(!m)return;
   const c=[].slice.call(row.querySelectorAll('.c b')).map(b=>num(b.textContent));
   if(c.length>=3&&c.slice(0,3).every(v=>v!=null))o[m[0]]={ch:c[0],p:c[1],g:c[2],removed:/suprimido/.test(nm)}});
  return Object.keys(o).length?o:null}catch(e){return null}}
function nutDay(k){
 const st=nutState(),sn=snapOf(st,k);if(!st||!sn)return null;
 const plan=(st.plan&&st.plan[k])||null,rec=scrapeRecalc(k,st)||(window.AFFDEF&&AFFDEF.cache(k,st)),real=realMeals(k,sn),meals=[];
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

/* ---------- v113: intra automático de Nutrición (NUT.intra / NUT.par) y coherencia con la pauta ---------- */
function nutIntra(td){
 try{const N=window.NUT;if(!N||typeof N.intra!=='function')return null;
  const I=N.intra(td),pr=typeof N.par==='function'?N.par():null,e=pr&&+pr.esc>0?+pr.esc:null;
  return{I,esc:e,auto:!!(I&&!I.man&&Array.isArray(I.ss)),man:!!(I&&I.man)}}catch(e){return null}}
/* avisos de coherencia para una salida aún no hecha: intReal = intraentreno de Nutrición (nutDay), r = pauta de AFA.plan */
function coherencia(td,r,intReal,warns){
 if(!r||!(r.CH>=0))return warns;
 const ni=nutIntra(td),I=ni&&ni.I,au=!!(ni&&ni.auto),escn=ni?ni.esc:null,avg=+r.avg||0;
 if(intReal&&intReal.base){
  const dc=intReal.ch-r.CH;
  if(Math.abs(dc)>=15&&Math.abs(dc)/Math.max(intReal.ch,r.CH)>.15){
   let nu=nf(intReal.ch)+' g CH';
   if(au&&I.g>0&&I.chh>0)nu+=', '+nf(I.chh)+' g/h';
   if(escn)nu+=', escalón '+nf(escn)+' g/h';
   if(ni&&ni.man)nu+=', indicado a mano';
   warns.push('El intraentreno de Nutrición ('+nu+') no coincide con la pauta de avituallamiento ('+nf(r.CH)+' g CH, '+nf(avg)+' g/h). Diferencia: '+nf(Math.abs(dc))+' g.')}}
 else if(au&&I.g===0&&r.CH>=15){
  warns.push('Nutrición no prevé intraentreno para esta salida (tabla 6.1, escalón '+(escn?nf(escn)+' g/h':'vigente')+'), pero la pauta de avituallamiento lleva '+nf(r.CH)+' g CH ('+nf(avg)+' g/h). Revisa cuál es el correcto.')}
 if(escn&&avg>escn+.5)warns.push('La pauta de avituallamiento va a '+nf(avg)+' g CH/h, por encima del escalón de CH/h que Nutrición tolera ('+nf(escn)+' g/h). Súbelo solo si cumples los criterios de progresión de Nutrición (apartado 7).');
 return warns}

/* ---------- Avituallamiento ---------- */
let AC={k:'',r:null};
function avitPlan(B){
 if(!B||!B.length||!window.AFA||!AFA.plan)return null;
 const st=jget(AK,{}),p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false},st.p||{}),NA=window.AVNAR||[[0,0,550],[0,0,550],[0,0,550]];
 p.na=NA[Math.min(2,Math.max(0,+p.calor||0))][2];
 if(window.AFFCD)AFFCD.para(p,AFFCD.fechaDe());
 const q=Object.assign({},p,{ch:+p.ch,calor:+p.calor,rf:+p.rf||0,na:+p.na||0}),BB=B.map(b=>({n:b.n,min:b.min,pct:b.pct,km:'',sl:'',obs:''}));
 let key='';try{key=JSON.stringify([BB,q,localStorage.getItem('avit'),window.AFFHOJA?AFFHOJA.sig():'',window.AFFSUD&&AFFSUD.sig?AFFSUD.sig():''])}catch(e){}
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
 const cl=(typeof UP!=='undefined'&&UP&&UP.cal)?(window.AFFPREV?AFFPREV.cal():UP.cal):null,mk=k=>a=>Object.assign({k},a);let no={};try{no=(window.AFFP&&AFFP.noHago&&AFFP.noHago(td))||{}}catch(e){} /* v287: sin lo cancelado en el Planificador */
 return{H:cl?(cl.act||[]).filter(a=>a.d===td).map(mk('a')).concat((cl.plan||[]).filter(a=>a.d===td&&!no[/fuerza|gimnasio|strength|gym/i.test(a.n||'')?'fuerza':'bici']).map(mk('p'))):[],hasCal:!!cl}}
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
const kp=(l,v,i,c)=>'<div class="u-k '+(c||'')+'"><small>'+l+'</small><b>'+v+'</b>'+(i?'<i>'+i+'</i>':'')+'</div>';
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
 return'<div class="u-fz">'+rx.rows.map(r=>'<div class="u-fr"><div class="t"><b>'+esc(r.n)+'</b><small>'+(r.last?'Última: '+esc(r.last):'Sin registro previo')+'</small></div><div class="p"><span class="dots" aria-hidden="true">'+'●'.repeat(Math.min(8,+r.s||0))+'</span><b>'+esc(r.s)+' × '+esc(r.rr)+'</b><small>'+esc(r.kTxt)+' · RIR '+esc(r.rir)+'</small></div></div>').join('')+'</div>'+
 '<p class="u-note">'+sets+' series · '+rx.rows.length+' ejercicios · '+esc(rx.sum||'')+'. Las cargas son las que propone el Planificador'+(prov?' (algunas provisionales hasta que anotes la sesión anterior)':'')+'; las anotas en Fuerza.</p>'}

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
  ses='<div class="u-s"><div class="u-sh"><span class="u-eb">Sesión</span></div><p class="u-v">'+(hasCal?'No hay sesión en el calendario para hoy.':'No hay sesión en el calendario para hoy. Carga un archivo de calendario en Settings.')+'</p>'+(hasCal?'':'<div class="u-a"><button class="u-b" type="button" data-td="set">Ir a Settings</button></div>')+'</div>'}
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
    kj='<div class="u-k3">'+kp('Reales'+(nd2&&nd2.auto&&nd2.kjR===rd(real)?' <span class="au">AUTO</span>':''),nf(real)+' kJ','potencia media × tiempo','ok')+planKpi+(nut!=null?kp('Pauta Nutrición',nf(nut)+' kJ','kJ previstos'):'')+'</div>';
    let nt='Reales = potencia media '+nf(R.act.pm)+' W × '+dur(R.act.s)+', del calendario.';
    if(nd2&&nd2.hasPlan){
     if(nd2.kjR!=null&&!nd2.auto)nt+=' Nutrición usa '+nf(nd2.kjR)+' kJ escritos por ti; no se tocan.';
     else if(nd2.recalc){nt+=Math.abs(nd2.eff)<1?' Nutrición mantiene el plan: el cambio queda bajo su umbral de '+nf(nd2.thr)+' kcal.':' Nutrición ha recalculado el día ('+sg(nd2.eff)+' kcal).'}
    }
    kj+='<p class="u-note">'+esc(nt)+'</p>'}
   else if(est!=null){
    const d=dp,w=d!=null&&Math.abs(d)>10;
    kj='<div class="u-k3">'+kp('Sesión · estimado',nf(est)+' kJ','pasos × %FTP')+(nut!=null?kp('Pauta Nutrición',nf(nut)+' kJ','kJ previstos')+(nut>0?kp('Diferencia',sg(d)+' %',w?'fuera de ±10 %':'dentro de ±10 %',w?'w':''):''):'')+'</div>';
    let nt='Potencia media de los pasos (%FTP de cada zona) × tiempo, con FTP '+fi.ftp+' W'+(fi.t?' ('+esc(fi.t)+')':'')+'.';
    if(fi.eft&&Math.abs(fi.eft/fi.ftp-1)>.03)nt+=' Con el eFTP de Intervals ('+nf(fi.eft)+' W) saldrían ≈ '+nf(est*fi.eft/fi.ftp)+' kJ ('+sg(rd((fi.eft/fi.ftp-1)*100))+' %).';
    if(nut==null&&nd2===null)nt+=' No hay pauta de Nutrición para hoy.';
    kj+='<p class="u-note">'+nt+'</p>'}
   else kj='<p class="u-note">La sesión no trae pasos detallados: no se pueden estimar los kJ ni preparar la pauta automática.</p>';
   body+=kj}
  else if(R.rx)body+=fzHtml(R.rx);
  else body+='<p class="u-note">'+(R.done?'Sesión de fuerza realizada. El detalle está en la pestaña Fuerza.':'Sesión de fuerza. La prescripción detallada está en la pestaña Fuerza (se calcula al generar el ciclo en el Planificador).')+'</p>';
  const acts=[];if(R.idx>=0&&!R.fromPl&&typeof detCard==='function')acts.push('<button class="u-b" type="button" data-td="det">'+(typeof INI!=='undefined'&&INI.h===R.idx?'Ocultar detalle':'Ver detalle')+'</button>');
  if(R.kind==='fuerza')acts.push('<button class="u-b p" type="button" data-td="fz">Abrir Fuerza</button>');
  const det=(typeof INI!=='undefined'&&INI.h===R.idx&&R.idx>=0&&!R.fromPl&&typeof detCard==='function')?detCard(H[R.idx],td,'ih'):'';
  ses='<div class="u-s"><div class="u-sh"><span class="u-eb">Sesión</span><span class="u-chip'+(tag[1]?' w':'')+'">'+tag[0]+(R.fromPl?' · Planificador':'')+'</span></div><div><div class="u-n">'+esc(name)+'</div><div class="u-meta">'+m.map(esc).join(' · ')+'</div></div>'+body+
   (R.sec.length?'<p class="u-note">También hoy: '+R.sec.map(esc).join(', ')+'.</p>':'')+(acts.length?'<div class="u-a">'+acts.join('')+'</div>':'')+det+'</div>'}
 /* --- sección Avituallamiento --- */
 let av='';
 if(R.kind==='none'){av=''}
 else if(R.kind==='fuerza'){av='<div class="u-s"><div class="u-sh"><span class="u-eb">Avituallamiento</span></div><p class="u-v">Sin salida en bici: no hace falta pauta de avituallamiento.</p></div>'}
 else{
  const r=avitPlan(R.blocks);let h='';
  const L=jget(PK,null),loaded=!!(L&&L.date===td),stale=loaded&&window.AFFAVP&&AFFAVP.stale?AFFAVP.stale():null;
  const intReal=nd2&&nd2.meals?nd2.meals.find(x=>x.id==='int'):null;
  if(!R.blocks){h='<p class="u-v">La sesión no trae pasos detallados: prepara la pauta a mano en Avituallamiento.</p><div class="u-a"><button class="u-b" type="button" data-td="avopen">Ir a Avituallamiento</button></div>'}
  else if(!r){h='<p class="u-v">No se puede preparar la pauta: el módulo de avituallamiento no está disponible.</p>'}
  else if(r.err){h='<div class="u-w">⚠ No se pudo calcular la pauta ('+esc(r.err)+').</div><div class="u-a"><button class="u-b" type="button" data-td="avopen">Abrir Avituallamiento</button></div>'}
  else{
   const CAT=window.AVCAT||{},prod=[];
   if(r.used.g30)prod.push(r.used.g30+'× Gel30');if(r.used.g45)prod.push(r.used.g45+'× Gel45');if(r.used.gua)prod.push(r.used.gua+'× Guayaba');
   (r.XK||[]).forEach(k=>{if(r.used[k])prod.push(r.used[k]+'× '+esc((CAT[k]||{}).n||k))});
   const al=window.AVNA&&AVNA.alarm?AVNA.alarm(r.ev,r.naH,r.T):null,okv=r.val.every(v=>v.ok||v.soft);
   const bots=r.bots.map(b=>b.cap).join(' + ')+' ml'+(r.bots.some(b=>b.ch>0)?' con CH':'');
   if(R.done&&intReal&&intReal.real){
    const ch=intReal.real.ch,hrs=R.act&&+R.act.s>0?R.act.s/3600:0;
    h='<div class="u-chips"><span class="u-chip">'+nf(ch)+' g CH</span>'+(hrs?'<span class="u-chip">'+nf(ch/hrs)+' g CH/h</span>':'')+(r.CH>0?'<span class="u-chip">'+rd(ch/r.CH*100)+' % de la pauta</span>':'')+'</div><p class="u-note">Registrado en Comidas como intraentreno. La pauta calculada con tus parámetros es de '+nf(r.CH)+' g CH en '+dur(r.T*60)+'.</p>'}
   else{
    h='<div class="u-chips"><span class="u-chip">'+nf(r.avg)+' g CH/h</span><span class="u-chip">'+nf(r.CH)+' g CH</span><span class="u-chip">'+nf(r.NA)+' mg Na</span><span class="u-chip">'+nf(r.LQ/1000,2)+' L</span></div>'+
    '<p class="u-note" style="color:var(--ink)">'+bots+(prod.length?' · '+prod.join(' · '):'')+(r.eTot>0?' · '+nf(r.eTot,1)+' g de Evolytes en los bidones':'')+(r.nbag?' · '+r.nbag+' bolsa(s)':'')+'.</p>'+
    '<p class="u-note">Pauta calculada con los parámetros guardados de «Según el entrenamiento» (CH objetivo '+nf(r.ch_obj)+' g/h'+(Math.abs(r.avg-r.ch_obj)>5?'; el plan consigue '+nf(r.avg)+' g/h con tus productos':'')+'). Los ajustas en Avituallamiento.</p>'+
    (R.done?'<p class="u-note">La salida ya está hecha y no hay intraentreno registrado en Comidas.</p>':'')+
    (!R.done&&al&&al.bad?'<div class="u-w">⚠ Sodio insuficiente con los productos disponibles: faltan ≈'+nf(Math.round(al.miss/10)*10)+' mg.</div>':'')+(R.done||okv?'':'<div class="u-w">⚠ El plan tiene desviaciones: revisa las comprobaciones en Avituallamiento.</div>')+
    (!R.done&&stale?'<div class="u-w">⚠ Pauta desactualizada<br><span style="font-weight:400">'+stale+' La pauta cargada es de la versión anterior.</span></div>':'')+
    (!R.done&&loaded&&!stale?'<p class="u-note">✓ Pauta cargada de «'+esc(L.type||'sesión')+'», al día con el Planificador.</p>':'')+
    (R.done?'':'<div class="u-a">'+(loaded&&!stale?'<button class="u-b p" type="button" data-td="avopen">Abrir pauta</button>':'<button class="u-b p" type="button" data-td="avload">'+(stale?'Volver a cargar':'Cargar en Avituallamiento')+'</button>'+(loaded?'<button class="u-b" type="button" data-td="avopen">Abrir pauta</button>':''))+'</div>');
    /* v113: aviso de coherencia con el intra automático de Nutrición (solo si la salida no está hecha) */
    if(!R.done)coherencia(td,r,intReal,warns)}
  }
  av='<div class="u-s"><div class="u-sh"><span class="u-eb">Avituallamiento</span></div>'+h+'</div>'}
 /* --- avisos de kJ --- */
 if(ref!=null&&nd2&&nd2.hasPlan&&!nd2.susp&&nd2.kjR==null){
  if(noNut)warns.unshift('Nutrición no prevé entreno hoy (0 kJ), pero la sesión es de ≈'+nf(ref)+' kJ. Ajusta Nutrición o revisa la pauta.');
  else if(dp!=null&&Math.abs(dp)>10)warns.unshift('Los kJ '+(real!=null?'reales':'de la sesión')+' ('+nf(ref)+') '+(dp>0?'superan':'quedan por debajo de')+' los de la pauta de Nutrición ('+nf(nut)+') en un '+nf(Math.abs(dp))+' %. Revisa cuál es el correcto.')}
 if(R.kind!=='bici'&&hasCal&&nd2&&nd2.hasPlan&&nd2.kjP>0&&!nd2.susp)warns.push('Nutrición prevé '+nf(nd2.kjP)+' kJ de entreno, pero no hay salida en bici en el calendario de hoy. Si se cancela, marca «No lo hago» en Nutrición › Hoy.');
 if(MSG){warns.push(MSG)}
 CTX=C;
 return'<div class="glass-card u-card gap"><div class="u-h"><h2>Tu día</h2><span>'+esc(new Date(td+'T00:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}))+'</span></div>'+ses+av+comHtml(nd2,ajusta)+(warns.length?'<div class="u-s">'+warns.map(w=>'<div class="u-w">⚠ '+esc(w)+'</div>').join('')+'</div>':'')+'</div>'}

const kc3=m=>m.ch*4+m.p*4+m.g*9,effm=m=>m.real?Object.assign({},m,m.real):m;
function comHtml(nd,ajusta){
 if(!nd||!nd.meals.length)return'<div class="u-s"><div class="u-sh"><span class="u-eb">Comidas</span></div><p class="u-v">No hay pauta nutricional para hoy. Carga la pauta en Settings.</p><div class="u-a"><button class="u-b" type="button" data-td="set">Ir a Settings</button></div></div>';
 const M=nd.meals,T=M.reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),
  X=M.filter(m=>m.real).map(effm).reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),pct=T.k>0?rd(X.k/T.k*100):0,
  nx=M.findIndex(m=>!m.real&&m.id!=='int');
 let chip;
 if(nd.susp)chip='Entreno suspendido';
 else if(!nd.kjP)chip='Sin entreno de bici';
 else if(!nd.recalc)chip='Plan de la pauta';
 else if(Math.abs(nd.eff)<1)chip='Plan sin cambios'
 else chip='Recalculado '+sg(nd.eff)+' kcal';
 const rows=M.map((m,i)=>{const on=!!m.real,e=effm(m);
  return'<div class="u-r'+(i===nx?' next':'')+(on?' reg':'')+'"><span class="u-ck'+(on?' on':'')+'" aria-label="'+(on?'Registrada':'Pendiente')+'">'+(on?'✓':'')+'</span><div class="t"><b>'+esc(m.n)+'</b><small>'+AFFUI.mac3(m,e,on,m.hora)+'</small></div><span class="kc">'+nf(kc3(e))+'</span></div>'}).join('');
 return'<div class="u-s"><div class="u-sh"><span class="u-eb">Comidas</span><span class="u-chip s">'+esc(chip)+'</span></div>'+
  '<div><div class="u-big"><b>'+nf(X.k)+'</b><span>/ '+nf(T.k)+' kcal</span></div><div class="u-pb" style="margin-top:6px"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="u-pl"><span>Registrado en Comidas, sobre el objetivo del día</span><b>'+pct+' %</b></div></div>'+
  '<div class="u-macs">'+AFFUI.mac('u-ch','Carbohidratos',X.ch,T.ch,true)+AFFUI.mac('u-p','Proteína',X.p,T.p,true)+AFFUI.mac('u-g','Grasas',X.g,T.g,true)+'</div>'+
  '<div class="u-ml">'+rows+'</div><div class="u-a"><button class="u-b p" type="button" data-td="com">Abrir Comidas</button>'+(ajusta?'<button class="u-b" type="button" data-td="nut">Ajustar en Nutrición</button>':'')+'</div></div>'}

/* ---------- integración con ini() ---------- */
function dropOld(e){
 const h=[].slice.call(e.children).find(x=>x.tagName==='H2'&&x.textContent.trim()==='Sesión del día');if(!h)return;
 let n=h.nextElementSibling;h.remove();while(n&&n.tagName!=='H2'){const nx=n.nextElementSibling;n.remove();n=nx}}
const ini0=window.ini;
window.ini=function(){const r=ini0.apply(this,arguments);
 try{const e=$('ini');if(e){AFFUI.css();const h=build();dropOld(e);e.insertAdjacentHTML('afterbegin',h)}}catch(er){console.error('Tu día',er)}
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

window.AFFDIA={version:'v113',build,nutDay,recalcDe:k=>scrapeRecalc(k,nutState()),comidas:fecha=>comHtml(nutDay(fecha||isoToday()),false),blocksCal,blocksPl,estKj,avitPlan,coherencia};
window.ini();
}catch(e){console.error('Tu día (aff-dia.js)',e)}})();
