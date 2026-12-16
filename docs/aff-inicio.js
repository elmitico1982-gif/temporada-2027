/* AFF · aff-inicio.js (v116, fase 1.14c) — Inicio del diseño B
   Sustituye a ini() (lo que era «Mi Día»): saludo, sesión de hoy (planificada o realizada), avituallamiento automático, Nutrición de hoy,
   Estado de forma y Bienestar a 7 días. Se carga el ÚLTIMO (después de aff-nav.js) y redefine window.ini: la cadena anterior
   (aff-pantallas, aff-evt, aff-proyeccion, aff-dia, aff-turnos…) ya no se llama desde Inicio y «Tu día» desaparece sin tocar sus ficheros.
   - «Próximas sesiones» y «Realizadas» desaparecen. Se mantiene la campana (cabecera de aff-nav.js).
   - Marca oculta .pn-dia dentro de #ini: la red de seguridad guardDia() de aff-pantallas.js la ve y no añade «Tu día» ni su aviso.
   - Sesión planificada: bloques de los PASOS del evento (UP.cal.plan[].bl, o la sesión del Planificador). Sin pasos, sin gráfico. Los %FTP son el punto
     medio de cada zona (estimación; mismos valores que aff-dia.js y Nutrición).
   - Avituallamiento: solo si Nutrición prevé aporte de CH (NUT.intra, tabla 6.1 con el escalón vigente). Si Nutrición no tiene pauta de ese día se aplica
     la misma tabla con los parámetros de NUT.par(). La pauta se calcula con AFFDIA.avitPlan (AFA.plan con los parámetros de «Según el entrenamiento»).
   - Sesión realizada: lo que trae el calendario (TSS, IF, potencia, FC, Pw:Hr, zonas). La potencia segundo a segundo NO llega a la web: no se dibuja.
     Cumplimiento = TSS real / TSS previsto (act.tp o la sesión planificada emparejada).
   - CH tomados = lo registrado como Intraentreno en Comidas (localStorage «comidas»). No hay campo nuevo.
   - Digestión 0–3, «paré o reduje la ingesta» y «última comida» se guardan en Nutrición (el mismo campo que su apartado de digestión), a través de su pantalla.
   - «kJ reales» de Nutrición: se rellenan solos con la potencia media × tiempo de la salida realizada (misma regla que aff-dia.js: solo si el campo está vacío
     o lo escribió esta función; nunca sobre un valor manual).
   API: window.AFFINI = { version, render, sessions, forma, bienestar, nutHoy, needIntra } */
(function(){try{
if(window.AFFINI)return;
const host=document.getElementById('ini');
if(typeof window.ini!=='function'||!host)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d)=>{const v=Number(x);return isFinite(v)?v.toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}):'—'};
const sg=(x,d)=>{const v=Number(x);if(!isFinite(v))return '—';const a=Math.abs(v);return(v>0?'+':v<0?'−':'')+nf(a,d)};
const rd=Math.round;
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dur=s=>{const m=rd(s/60),h=Math.floor(m/60),mm=m%60;return h?h+' h'+(mm?' '+mm+' min':''):mm+' min'};
const go=n=>{if(typeof window.tab==='function')window.tab(n)};
const DK='aff-dia-v1',AK='aa-avit-v1',PK='aa-avit-plan-v1';

/* ---------- zonas: un solo modelo (el de la web). %FTP = punto medio de la zona ---------- */
const ZMID={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
const ZN=['Recuperación','Resistencia','Paso','Sweet Spot','Threshold','Alta intensidad','Anaeróbico'];
const zOf=p=>p<=56?1:p<=75?2:p<=88?3:p<=95?4:p<=106?5:p<=121?6:7;
const cz=z=>Math.min(7,Math.max(1,Math.round(+z)||1));
const ftpV=()=>{try{if(typeof ftpN==='function'){const v=ftpN();if(v>0)return v}}catch(e){}return 297};

/* ---------- datos del calendario ---------- */
const cal=()=>{try{return(typeof UP!=='undefined'&&UP&&UP.cal)||null}catch(e){return null}};
const isStrN=x=>/fuerza|gimnasio|strength|gym/i.test((x&&x.n)||'');
function evHora(td,n,s){const c=cal(),ev=(c&&c.ev)||[];for(const x of ev){if(x&&x.d===td&&x.ty==='bici'&&x.h&&(x.n===n||x.n===String(n).slice(0,60))&&Math.abs((+x.s||0)-(+s||0))<60)return x.h}return null}
/* pasos del evento planificado → [{s seg, p1, p2 (%FTP al inicio y al final del paso)}] */
function blocksOf(p){
 if(!p||!Array.isArray(p.bl)||!p.bl.length)return null;
 const B=p.bl.map(b=>{const z=cz(b.z),z2=b.z2!=null?cz(b.z2):z;return{s:+b.s,p1:ZMID[z],p2:ZMID[z2]}}).filter(b=>b.s>0);
 return B.length?B:null}
function blocksFromPl(s){
 try{if(!window.AFFDIA||!AFFDIA.blocksPl)return null;const B=AFFDIA.blocksPl(s);
  return B&&B.length?B.map(b=>({s:b.min*60,p1:b.pct,p2:b.pct})):null}catch(e){return null}}
const pctMid=b=>(b.p1+b.p2)/2;
const sumS=B=>B.reduce((a,b)=>a+b.s,0);
const estKj=(B,ftp)=>B.reduce((a,b)=>a+b.s*(pctMid(b)/100)*ftp/1000,0);
const toAvit=B=>B.map(b=>{const p=rd(pctMid(b));return{n:ZN[zOf(p)-1],min:b.s/60,pct:p}});

/* sesiones del día: bici (hechas y planificadas), fuerza; doble sesión = una entrada por sesión */
function sessions(td){
 const c=cal(),acts=c?(c.act||[]).filter(a=>a.d===td):[],plans=c?(c.plan||[]).filter(a=>a.d===td):[],out=[];
 const plS=plans.filter(x=>+x.s>0),used=new Set();
 const bAct=acts.filter(a=>String(a.ty||'bici').toLowerCase()==='bici'&&+a.s>0),fAct=acts.filter(a=>String(a.ty||'').toLowerCase()==='fuerza');
 const bPl=plans.filter(x=>!isStrN(x)),fPl=plans.filter(isStrN);
 bAct.forEach((a,j)=>{
  let p=null;
  if(+a.sp>0)p=bPl.find(x=>!used.has(x)&&Math.abs((+x.s||0)-a.sp)<=60)||null; /* sp = duración de la sesión planificada que Intervals emparejó */
  if(p)used.add(p);
  out.push({kind:'bici',done:true,a,p,j,name:a.n||'Bici',s:+a.s,blocks:p?blocksOf(p):null,h:evHora(td,a.n,a.s)})});
 bPl.forEach(p=>{if(used.has(p))return;
  out.push({kind:'bici',done:false,a:null,p,pj:plS.indexOf(p),name:p.n||'Entrenamiento',s:+p.s||0,blocks:blocksOf(p),h:evHora(td,p.n,p.s)})});
 fAct.forEach(a=>out.push({kind:'fuerza',done:true,a,p:null,name:a.n||'Fuerza',s:+a.s||0,h:null}));
 fPl.forEach(p=>out.push({kind:'fuerza',done:false,a:null,p,name:p.n||'Fuerza',s:+p.s||0,h:null}));
 if(!out.some(x=>x.kind==='fuerza')){ /* nota de fuerza del calendario (sin duración) */
  const ev=((c&&c.ev)||[]).find(x=>x&&x.d===td&&x.ty==='fuerza');
  if(ev)out.push({kind:'fuerza',done:!!ev.pa,a:null,p:null,name:ev.n||'Fuerza',s:+ev.s||0,h:ev.h||null})}
 /* sin sesión de bici en el calendario: la del Planificador, si tiene pasos */
 if(!out.some(x=>x.kind==='bici')){
  try{const pl=window.AFFAVP&&AFFAVP.list?AFFAVP.list().find(o=>o.date===td):null,B=pl?blocksFromPl(pl.s):null;
   if(B)out.unshift({kind:'bici',done:false,a:null,p:null,pj:-1,name:(pl.s&&pl.s.type)||'Sesión del Planificador',s:sumS(B),blocks:B,pl,h:null,fromPl:true})}catch(e){}}
 out.sort((x,y)=>(x.kind===y.kind?0:x.kind==='bici'?-1:1)||(x.h&&y.h?(x.h<y.h?-1:1):0));
 return out}

/* ---------- Nutrición: lectura (NUT) y escritura por su pantalla ---------- */
const NUTok=()=>!!(window.NUT&&typeof NUT.day==='function');
const nutS=()=>{try{return window.NUT&&NUT._s?NUT._s():null}catch(e){return null}};
const nutRoot=()=>{const h=$('nutri');return h&&h.shadowRoot};
function nutIntra(td){try{return window.NUT&&NUT.intra?NUT.intra(td):null}catch(e){return null}}
function nutPar(){try{return window.NUT&&NUT.par?NUT.par():null}catch(e){return null}}
const MEALS=[['des','Desayuno'],['com','Comida'],['mer','Merienda'],['cen','Cena'],['int','Intraentreno'],['sna','Snack']];
/* lo registrado en Comidas (localStorage «comidas»): g por comida, misma regla de cantidades que Comidas y Nutrición */
function registrado(td){
 const d=jget('comidas',{})[td],o={};if(!d||typeof d!=='object')return o;
 MEALS.forEach(([id])=>{const it=d[id];if(!Array.isArray(it)||!it.length)return;
  let ch=0,p=0,g=0;it.forEach(x=>{const f=x.m==='u'?(+x.q||0):(+x.q||0)/100;ch+=(+x.ch||0)*f;p+=(+x.p||0)*f;g+=(+x.g||0)*f});
  o[id]={ch:rd(ch),p:rd(p),g:rd(g)}});
 return o}
const kcal=m=>m.ch*4+m.p*4+m.g*9;
function nutHoy(td){
 const sn=NUTok()?NUT.day(td):null,reg=registrado(td);
 const T={ch:0,p:0,g:0};Object.keys(reg).forEach(k=>{T.ch+=reg[k].ch;T.p+=reg[k].p;T.g+=reg[k].g});
 const obj=sn&&sn.tot?{ch:+sn.tot.ch||0,p:+sn.tot.p||0,g:+sn.tot.g||0}:null;
 const meals=MEALS.filter(([id])=>{const m=sn&&sn.m&&sn.m[id];return id==='int'||id==='sna'?(!!(m&&m.on)||!!reg[id]):true}).map(([id,n])=>{
  let h='';try{h=window.NUT&&NUT.hora?NUT.hora(td,id):''}catch(e){}
  return{id,n:id==='int'?'Intra':n,hora:id==='int'?'':h,on:!!reg[id]}});
 return{td,hasPlan:!!obj,obj,cons:T,kcons:kcal(T),kobj:obj?kcal(obj):null,meals,kjP:sn?+sn.kjP||0:null,kjR:sn?sn.kjR:null,susp:!!(sn&&sn.susp)}}

/* escribe «kJ reales» en Nutrición como lo haría el usuario (misma regla que aff-dia.js; la marca es la suya, «aff-dia-v1») */
function markAuto(k,kj){const D=jget(DK,{});D.auto=D.auto||{};D.auto[k]=String(rd(kj));jset(DK,D)}
function autoFill(k,kj){
 try{if(!NUTok())return;const sn=NUT.day(k);if(!sn||sn.susp||!(kj>0))return;
  const cur=String(sn.kjR==null?'':sn.kjR).trim(),D=jget(DK,{}),a=D.auto&&D.auto[k];
  if(cur!==''&&String(a)!==cur)return;
  const val=String(rd(kj));if(cur===val){if(String(a)!==val)markAuto(k,kj);return}
  const S=nutS(),r=nutRoot();if(!S||!r||S.date!==k)return;
  const inp=r.getElementById('kjR');if(!inp||inp.disabled)return;
  inp.value=val;inp.dispatchEvent(new Event('input',{bubbles:true}));markAuto(k,kj)}catch(e){}}

/* digestión de la sesión j del día (Nutrición: S.dig[fecha][j] = {d 0-3|null, p 1|0, u 'HH:MM'}) */
function digGet(k,j){const S=nutS(),a=S&&S.dig&&S.dig[k]&&S.dig[k][j];return a||{}}
function normHM(s){const m=String(s==null?'':s).trim().match(/^(\d{1,2})[:.hH]?(\d{2})$/);if(!m)return'';const h=+m[1],n=+m[2];return h>23||n>59?'':(h<10?'0':'')+h+':'+(n<10?'0':'')+n}
function digSet(k,j,f,v){ /* f: g (0-3 o ''), p (bool), u (HH:MM o '') */
 const S=nutS(),r=nutRoot();let ok=false;
 try{if(S&&r){
   if(S.date!==k){const b=r.querySelector('.dc[data-k="'+k+'"]');if(b)b.click()}
   const el=r.getElementById('d'+f+j);
   if(el){if(f==='p')el.checked=!!v;else el.value=v==null?'':String(v);el.dispatchEvent(new Event('change',{bubbles:true}));ok=true}}}catch(e){}
 if(!ok&&S){ /* sin su pantalla de digestión (p. ej. sesión sin hora en Nutrición): se escribe en su estado y se pide el recálculo */
  try{const A=S.dig[k]||(S.dig[k]=[]);while(A.length<=j)A.push({});const a=A[j]||(A[j]={});
   if(f==='g')a.d=(v===''||v==null)?null:Math.max(0,Math.min(3,+v));else if(f==='p')a.p=v?1:0;else{if(v)a.u=v;else delete a.u}
   if(window.NUT&&NUT.refresh)NUT.refresh();ok=true}catch(e){}}
 return ok}

/* ---------- criterio de intra (tabla 6.1, 04_REGLAS §15) ---------- */
function intensaDe(s){
 const P=nutPar()||{},z4=+P.z4min||20,B=s.blocks;let m4=null;
 if(B){m4=0;B.forEach(b=>{if(zOf(pctMid(b))>=4)m4+=b.s});m4=m4/60}
 const o=s.a||s.p||{};
 return(m4!=null&&m4>=z4)||(+o.iff>=(+P.intIF||0.8))||/sweet|umbral|threshold|vo2|series|subidas|test/i.test(s.name||'')}
/* ¿pide aporte de CH la sesión? Primero lo que prevé Nutrición (NUT.intra); sin pauta suya, la tabla con sus parámetros */
function needIntra(s,I){
 if(I&&I.man)return{need:+I.g>0,g:+I.g||0,chh:null,src:'nut',man:true};
 if(I&&Array.isArray(I.ss)&&I.ss.length){
  const q=s.pj!=null&&s.pj>=0?I.ss[s.pj]:(I.ss.length===1?I.ss[0]:null);
  if(q)return{need:q.g>0,g:+q.g||0,chh:+q.chh||null,src:'nut',tr:q.tr}}
 const P=nutPar()||{},m=(s.s||0)/60,d0=+P.iD0||60,d1=+P.iD1||90,I2=intensaDe(s);
 let need=false;
 if(m>d0)need=m<=d1?(I2?(+P.iCorta>=0?+P.iCorta:30)>0:(+P.iCortaS||0)>0):true;
 return{need,g:null,chh:null,src:'tabla'}}

/* ---------- avituallamiento (AFFDIA) ---------- */
function loadAvit(B){
 try{const root=$('avAutoRoot');if(!root||!B||!B.length)return false;
  go(12);
  let ta=$('aaT');if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');if(!ta||!bt)return false;
  ta.value='Sesión de hoy\n'+B.map(b=>'- '+b.n+' '+(+(+b.min).toFixed(2))+'m '+b.pct+'%').join('\n');
  ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  const g=root.querySelector('[data-a="go"]');if(g)g.click();return true}catch(e){return false}}

/* ---------- piezas de SVG ---------- */
const zf=z=>'fill:var(--z'+z+',#bbb)';
function chartBlocks(B,opt){
 opt=opt||{};const W=320,base=104,top=36,T=sumS(B),mx=Math.max(110,...B.map(b=>Math.max(b.p1,b.p2))),hh=p=>(p/mx)*(base-top);
 let x=0,sv='',lab='';
 B.forEach(b=>{const w=b.s/T*W,h1=hh(b.p1),h2=hh(b.p2),z=zOf(rd(pctMid(b))),xe=x+w;
  const d=Math.abs(b.p1-b.p2)<1?'M'+x.toFixed(1)+' '+base+'V'+(base-h1).toFixed(1)+'H'+xe.toFixed(1)+'V'+base+'Z':'M'+x.toFixed(1)+' '+base+'V'+(base-h1).toFixed(1)+'L'+xe.toFixed(1)+' '+(base-h2).toFixed(1)+'V'+base+'Z';
  sv+='<path d="'+d+'" style="'+zf(z)+(opt.ghost?';opacity:.5':'')+'" stroke="#fff" stroke-width=".6"/>';
  if(!opt.ghost&&w>=26){const ty=base-Math.max(h1,h2);lab+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(ty-12).toFixed(1)+'" text-anchor="middle" class="ni-t1">'+rd(b.s/60)+'′</text><text x="'+(x+w/2).toFixed(1)+'" y="'+(ty-3).toFixed(1)+'" text-anchor="middle" class="ni-t2">'+rd(pctMid(b))+' %</text>'}
  x=xe});
 const y100=base-hh(100);
 let ax='<line x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'" class="ni-ax"/><line x1="0" y1="'+y100.toFixed(1)+'" x2="'+W+'" y2="'+y100.toFixed(1)+'" class="ni-ftp"/>';
 ax+='<text x="0" y="119" class="ni-t3">0 h</text>';
 for(let h=1;h*3600<T-300;h++){const xx=h*3600/T*W;ax+='<line x1="'+xx.toFixed(1)+'" y1="'+base+'" x2="'+xx.toFixed(1)+'" y2="'+(base+4)+'" class="ni-ax"/><text x="'+xx.toFixed(1)+'" y="119" text-anchor="middle" class="ni-t3">'+h+' h</text>'}
 ax+='<text x="'+W+'" y="119" text-anchor="end" class="ni-t3">'+esc(dur(T))+'</text>';
 return'<svg viewBox="0 '+(opt.ghost?22:0)+' '+W+' '+(opt.ghost?104:126)+'" width="100%" role="img" aria-label="'+esc(opt.aria||'Estructura de la sesión por bloques')+'" class="ni-chart">'+ax+sv+lab+'</svg>'}
function spark(v,w,h,col){
 const a=v.map((x,i)=>x!=null&&isFinite(x)?[i,+x]:null).filter(Boolean);if(a.length<2)return'';
 const lo=Math.min(...a.map(p=>p[1])),hi=Math.max(...a.map(p=>p[1])),sp=hi-lo||1,n=v.length-1||1;
 const pt=p=>[(p[0]/n*(w-4)+2).toFixed(1),(h-3-((p[1]-lo)/sp)*(h-6)).toFixed(1)];
 const l=a.map(pt),last=l[l.length-1];
 return'<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true" class="ni-sp"><polyline points="'+l.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="2.4" fill="'+col+'"/></svg>'}
function ring(val,max,txt,sub){
 const R=30,C=2*Math.PI*R,f=max>0?Math.min(1,val/max):0;
 return'<svg viewBox="0 0 76 76" width="76" height="76" role="img" aria-label="'+esc(txt+' '+sub)+'" class="ni-ring"><circle cx="38" cy="38" r="'+R+'" fill="none" stroke-width="9" class="ni-rg0"/><circle cx="38" cy="38" r="'+R+'" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 38 38)" class="ni-rg1"/><text x="38" y="38" text-anchor="middle" class="ni-r1">'+esc(txt)+'</text><text x="38" y="50" text-anchor="middle" class="ni-r2">'+esc(sub)+'</text></svg>'}
const chev='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const kf=(l,v,s)=>'<div class="ni-k"><small>'+l+'</small><b>'+v+'</b>'+(s?'<i>'+s+'</i>':'')+'</div>';
const bar=(p,cls)=>'<div class="ni-bar'+(cls?' '+cls:'')+'" role="presentation"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>';

/* ---------- tarjetas de sesión ---------- */
function planKpis(s,ftp){
 const o=s.p||{},B=s.blocks,t=s.s||0,k=[];
 k.push(kf('Duración',t?dur(t):'—'));
 if(B){const kj=estKj(B,ftp);k.push(kf('Potencia media','≈ '+nf(kj*1000/sumS(B))+' W','estimado'));k.push(kf('Energía','≈ '+nf(kj)+' kJ','estimado'))}
 else{if(o.tss!=null)k.push(kf('TSS',nf(o.tss)));if(o.iff!=null)k.push(kf('IF',nf(o.iff,2)))}
 return'<div class="ni-k3">'+k.join('')+'</div>'}
function nutKjNote(td,B,ftp){
 try{if(!B||!NUTok())return'';const sn=NUT.day(td);if(!sn||sn.susp||String(sn.kjR==null?'':sn.kjR).trim()!=='')return'';
  const est=estKj(B,ftp),nut=+sn.kjP||0;
  if(!(est>0))return'';
  if(nut===0)return'<p class="ni-w">Nutrición no prevé entreno hoy (0 kJ), pero la sesión es de ≈ '+nf(est)+' kJ. <button type="button" class="ni-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
  const dp=(est-nut)/nut*100;
  if(Math.abs(dp)>10)return'<p class="ni-w">Los kJ de la sesión (≈ '+nf(est)+') difieren un '+nf(Math.abs(dp))+' % de los de la pauta de Nutrición ('+nf(nut)+'). <button type="button" class="ni-lk" data-ia="go" data-n="10">Revisar en Nutrición</button></p>';
 }catch(e){}return''}
function sesPlan(s,td,ftp){
 const o=s.p||{},meta=[];if(s.h)meta.push('Salida '+s.h);if(o.iff!=null&&s.blocks)meta.push('IF '+nf(o.iff,2));if(o.tss!=null&&s.blocks)meta.push(nf(o.tss)+' TSS');
 let body=planKpis(s,ftp);
 if(s.blocks)body+=chartBlocks(s.blocks,{aria:'Estructura de «'+s.name+'»: '+s.blocks.length+' bloques, '+dur(sumS(s.blocks))})+'<p class="ni-note">Bloques de los pasos de la sesión. %FTP = punto medio de la zona de cada paso (FTP '+ftp+' W): estimación.</p>';
 else body+='<p class="ni-note">La sesión no trae pasos: sin gráfico ni estimación de potencia.</p>';
 body+=nutKjNote(td,s.blocks,ftp);
 return'<article class="ni-card ni-ses" aria-label="Sesión planificada"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cp">Planificado'+(s.fromPl?' · Planificador':'')+'</span><h3>'+esc(s.name)+'</h3>'+(meta.length?'<p class="ni-sub">'+meta.map(esc).join(' · ')+'</p>':'')+'</div></header>'+body+'</article>'}
function zonasBar(zp){
 if(!Array.isArray(zp)||zp.length<7)return'';const T=zp.reduce((a,x)=>a+(+x||0),0);if(!(T>0))return'';
 const seg=zp.map((x,i)=>x>0?'<i style="flex:'+x+';'+zf(i+1).replace('fill','background')+'" title="Z'+(i+1)+' '+esc(ZN[i])+'"></i>':'').join('');
 const lg=zp.map((x,i)=>x/T>=.01?'<li><i style="'+zf(i+1).replace('fill','background')+'"></i><span>Z'+(i+1)+'</span><b>'+dur(x)+'</b><em>'+rd(x/T*100)+' %</em></li>':'').join('');
 return'<div class="ni-zn"><h4>Tiempo en zonas</h4><div class="ni-zb" role="img" aria-label="Tiempo en zonas de potencia">'+seg+'</div><ul class="ni-zl">'+lg+'</ul></div>'}
function sesReal(s,td,ftp){
 const a=s.a,k=[];
 k.push(kf('Duración',dur(a.s)));
 if(a.tss!=null)k.push(kf('TSS',nf(a.tss)));
 if(a.iff!=null)k.push(kf('IF',nf(a.iff,2)));
 if(+a.pm>0)k.push(kf('Pot. media',nf(a.pm)+' W',+a.np>0?'NP '+nf(a.np)+' W':''));
 if(+a.fc>0)k.push(kf('FC media',nf(a.fc)+' lpm'));
 if(a.dc!=null&&isFinite(+a.dc))k.push(kf('Pw:Hr',nf(a.dc,1)+' %'));
 const meta=[];if(+a.km>0)meta.push(nf(a.km,1)+' km');if(+a.de>0)meta.push(nf(a.de)+' m de desnivel');if(s.h)meta.push('Salida '+s.h);
 /* cumplimiento = TSS real / TSS previsto */
 const tp=+a.tp>0?+a.tp:(s.p&&+s.p.tss>0?+s.p.tss:null);let cu='';
 if(a.tss!=null&&tp){const pc=rd(a.tss/tp*100);cu='<div class="ni-cu"><div class="ni-cr"><span>Cumplimiento</span><b>'+pc+' %</b></div>'+bar(pc,pc<90?'w':'')+'<p class="ni-note">TSS real '+nf(a.tss)+' · previsto '+nf(tp)+'.</p></div>'}
 else if(a.cu!=null)cu='<div class="ni-cu"><div class="ni-cr"><span>Cumplimiento</span><b>'+rd(a.cu)+' %</b></div>'+bar(a.cu)+'</div>';
 let ch='';
 if(s.blocks)ch=chartBlocks(s.blocks,{ghost:1,aria:'Estructura prevista de «'+s.name+'»'})+'<p class="ni-note">Estructura prevista. La potencia de cada segundo no llega a la web: aquí no se dibuja la real.</p>';
 return'<article class="ni-card ni-ses" aria-label="Sesión realizada"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cr0">Realizado</span><h3>'+esc(s.name)+'</h3>'+(meta.length?'<p class="ni-sub">'+meta.map(esc).join(' · ')+'</p>':'')+'</div></header><div class="ni-k3 ni-kg">'+k.join('')+'</div>'+cu+ch+zonasBar(a.zp)+'</article>'}
function sesFuerza(s){
 const meta=[];if(s.s>0)meta.push(dur(s.s));if(s.h)meta.push('Hora '+s.h);
 return'<article class="ni-card ni-ses" aria-label="Sesión de fuerza"><header class="ni-sh"><div class="ni-st"><span class="ni-chip '+(s.done?'ni-cr0':'ni-cp')+'">'+(s.done?'Realizado':'Planificado')+'</span><h3>'+esc(s.name)+'</h3>'+(meta.length?'<p class="ni-sub">'+meta.map(esc).join(' · ')+'</p>':'')+'</div></header><p class="ni-note">'+(s.done?'Sesión de fuerza hecha. El detalle está en Fuerza.':'La prescripción detallada de la sesión está en Fuerza.')+'</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="4">Abrir Fuerza</button></div></article>'}
function descanso(hasCal){
 return'<article class="ni-card ni-ses" aria-label="Descanso"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cd">Descanso</span><h3>Hoy no hay sesión</h3></div></header><p class="ni-note">'+(hasCal?'No hay entrenamiento ni fuerza en el calendario de hoy.':'Todavía no hay calendario cargado.')+'</p>'+(hasCal?'':'<div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="8">Ir a Settings</button></div>')+'</article>'}

/* ---------- avituallamiento de una sesión planificada ---------- */
function avitPlanned(s,td,I){
 const nd=needIntra(s,I);
 if(!nd.need)return''; /* ≤ 60 min, o 60–90 suave: sin aporte → la tarjeta no se muestra */
 const head=chip=>'<header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cp">'+chip+'</span><h3>Avituallamiento</h3></div></header>';
 const nutTx=nd.src==='nut'&&nd.g>0?'Nutrición prevé '+nf(nd.g)+' g de CH'+(nd.chh?' ('+nf(nd.chh)+' g/h)':'')+(nd.man?', indicados a mano':'')+'.':'';
 if(!s.blocks){
  return'<article class="ni-card ni-av" aria-label="Avituallamiento">'+head('Sin pasos')+'<p class="ni-note">'+esc(nutTx||'La tabla de intra pide aporte de CH para esta salida.')+' La sesión no trae pasos: prepara la pauta a mano en Avituallamiento.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Ir a Avituallamiento</button></div></article>'}
 const D=window.AFFDIA;
 if(!D||!D.avitPlan)return'<article class="ni-card ni-av">'+head('No disponible')+'<p class="ni-note">El módulo de avituallamiento no está disponible.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Ir a Avituallamiento</button></div></article>';
 const B=toAvit(s.blocks);let r=null;try{r=D.avitPlan(B)}catch(e){r={err:e&&e.message||'error'}}
 if(!r||r.err)return'<article class="ni-card ni-av">'+head('Sin cálculo')+'<p class="ni-w">No se pudo calcular la pauta'+(r&&r.err?' ('+esc(r.err)+')':'')+'.</p><div class="ni-a"><button type="button" class="ni-b" data-ia="go" data-n="12">Abrir Avituallamiento</button></div></article>';
 const CAT=window.AVCAT||{},prod=[];
 if(r.used){if(r.used.g30)prod.push(r.used.g30+'× Gel30');if(r.used.g45)prod.push(r.used.g45+'× Gel45');if(r.used.gua)prod.push(r.used.gua+'× Guayaba');
  (r.XK||[]).forEach(k=>{if(r.used[k])prod.push(r.used[k]+'× '+((CAT[k]||{}).n||k))})}
 const bots=(r.bots||[]).map(b=>b.cap).join(' + ')+' ml'+((r.bots||[]).some(b=>b.ch>0)?' con CH':'');
 const L=jget(PK,null),loaded=!!(L&&L.date===td),stale=loaded&&window.AFFAVP&&AFFAVP.stale?AFFAVP.stale():null;
 const warns=[];
 try{const al=window.AVNA&&AVNA.alarm?AVNA.alarm(r.ev,r.naH,r.T):null;if(al&&al.bad)warns.push('Sodio insuficiente con los productos disponibles: faltan ≈ '+nf(Math.round(al.miss/10)*10)+' mg.')}catch(e){}
 try{if(r.val&&!r.val.every(v=>v.ok||v.soft))warns.push('El plan tiene desviaciones: revisa las comprobaciones en Avituallamiento.')}catch(e){}
 try{if(D.coherencia){const nd2=D.nutDay?D.nutDay(td):null,ir=nd2&&nd2.meals?nd2.meals.find(x=>x.id==='int'):null;D.coherencia(td,r,ir,warns)}}catch(e){}
 if(stale)warns.push('Pauta desactualizada. '+stale+' La pauta cargada es de la versión anterior.');
 const btns=loaded&&!stale?'<button type="button" class="ni-b p" data-ia="avopen">Abrir pauta</button>':'<button type="button" class="ni-b p" data-ia="avload">'+(stale?'Volver a cargar':'Cargar en Avituallamiento')+'</button>'+(loaded?'<button type="button" class="ni-b" data-ia="avopen">Abrir pauta</button>':'');
 return'<article class="ni-card ni-av" aria-label="Avituallamiento" data-i="'+(s.pj!=null?s.pj:-1)+'">'+head('Calculado con la sesión de hoy')+
  '<div class="ni-k4">'+kf('CH / h',nf(r.avg))+kf('CH total',nf(r.CH)+' g')+kf('Líquido',nf(r.LQ/1000,2)+' L')+kf('Sodio',nf(r.NA)+' mg')+'</div>'+
  '<p class="ni-prod">'+esc(bots)+(prod.length?' · '+esc(prod.join(' · ')):'')+(r.eTot>0?' · '+nf(r.eTot,1)+' g de Evolytes en los bidones':'')+(r.nbag?' · '+r.nbag+' bolsa(s)':'')+'</p>'+
  '<p class="ni-note">'+esc(nutTx)+(nutTx?' ':'')+'Pauta calculada con los parámetros de «Según el entrenamiento» (CH objetivo '+nf(r.ch_obj)+' g/h). Los ajustas en Avituallamiento.</p>'+
  warns.map(w=>'<p class="ni-w">'+esc(w)+'</p>').join('')+(loaded&&!stale?'<p class="ni-note">✓ Pauta cargada de «'+esc(L.type||'sesión')+'».</p>':'')+
  '<div class="ni-a">'+btns+'</div></article>'}

/* ---------- avituallamiento del día ya hecho: pauta vs tomado, digestión, «paré la ingesta», última comida ---------- */
function avitDone(done,td,I){
 const horas=done.reduce((a,s)=>a+(+s.a.s||0),0)/3600,reg=registrado(td),tom=reg.int?reg.int.ch:0;
 const pg=I&&!I.man&&I.g>0?+I.g:(I&&I.man&&I.g>0?+I.g:0),pchh=pg>0&&I.chh?+I.chh:null;
 const ritmo=horas>0?tom/horas:0,pc=pg>0?rd(tom/pg*100):null;
 let h='<article class="ni-card ni-av" aria-label="Avituallamiento de la sesión"><header class="ni-sh"><div class="ni-st"><span class="ni-chip ni-cr0">Realizado</span><h3>Avituallamiento</h3></div></header>';
 h+='<div class="ni-k3">'+kf('Pauta',pg>0?nf(pg)+' g':'—',pg>0?(pchh?nf(pchh)+' g/h':(I.man?'a mano':'')):'sin aporte previsto')+kf('Tomado',reg.int?nf(tom)+' g':'—','en Comidas')+kf('Ritmo',reg.int&&horas>0?nf(ritmo)+' g/h':'—')+'</div>';
 if(pg>0&&reg.int)h+='<div class="ni-cu"><div class="ni-cr"><span>De la pauta</span><b>'+pc+' %</b></div>'+bar(pc,pc<90?'w':'')+'</div>';
 else if(!reg.int)h+='<p class="ni-note">'+(pg>0?'No hay intraentreno registrado en Comidas.':'Sin intraentreno registrado en Comidas.')+' <button type="button" class="ni-lk" data-ia="go" data-n="11">Abrir Comidas</button></p>';
 else h+='<p class="ni-note">Nutrición no preveía aporte para esta salida; se ha registrado un intraentreno.</p>';
 done.forEach((s,j)=>{
  const g=digGet(td,j),dg=g.d==null?null:+g.d,two=done.length>1;
  h+='<div class="ni-dg" data-j="'+j+'">'+(two?'<h4>'+esc(s.name)+'</h4>':'')+
   '<div class="ni-dgh"><span id="nid'+j+'">Digestión</span><small>0 sin molestias · 3 fuertes</small></div>'+
   '<div class="ni-seg" role="group" aria-labelledby="nid'+j+'">'+[0,1,2,3].map(n=>'<button type="button" data-ia="dg" data-j="'+j+'" data-v="'+n+'" aria-pressed="'+(dg===n)+'">'+n+'</button>').join('')+'</div>'+
   '<div class="ni-sw"><span id="nip'+j+'">Paré o reduje la ingesta</span><button type="button" class="ni-swb" role="switch" data-ia="pa" data-j="'+j+'" aria-checked="'+(!!g.p)+'" aria-labelledby="nip'+j+'"><i></i></button></div>'+
   '<label class="ni-lf"><span>Última comida antes de salir</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="HH:MM" data-ia="ul" data-j="'+j+'" value="'+esc(g.u||'')+'" aria-label="Hora de la última comida antes de salir'+(two?' ('+esc(s.name)+')':'')+'"></label></div>'});
 return h+'</article>'}

/* ---------- Nutrición de hoy ---------- */
function nutCard(td){
 const n=nutHoy(td),pc=n.kobj>0?rd(n.kcons/n.kobj*100):null,mc=(l,c,o,cls)=>'<div class="ni-mc '+cls+'"><small>'+l+'</small><b>'+nf(c)+(o!=null?'<em> / '+nf(o)+' g</em>':' g')+'</b></div>';
 const boxes=n.meals.map(m=>'<li class="'+(m.on?'on':'')+'"><span class="ni-ck" aria-hidden="true">'+(m.on?'✓':'')+'</span><b>'+esc(m.n)+'</b>'+(m.hora?'<small>'+esc(m.hora)+'</small>':'')+'<span class="ni-vh">'+(m.on?'registrada':'pendiente')+'</span></li>').join('');
 return'<article class="ni-card ni-nu" aria-label="Nutrición de hoy"><button type="button" class="ni-hd" data-ia="go" data-n="11" aria-label="Abrir Comidas"><h3>Nutrición de hoy</h3><span class="ni-chv">'+chev+'</span></button>'+
  '<div class="ni-nr">'+ring(n.kcons,n.kobj||0,nf(n.kcons),n.kobj!=null?'/ '+nf(n.kobj)+' kcal':'kcal')+'<div class="ni-mcs">'+mc('CH',n.cons.ch,n.obj&&n.obj.ch,'ch')+mc('Proteína',n.cons.p,n.obj&&n.obj.p,'p')+mc('Grasas',n.cons.g,n.obj&&n.obj.g,'g')+'</div></div>'+
  '<ul class="ni-ml">'+boxes+'</ul>'+
  (n.hasPlan?'<div class="ni-cu"><div class="ni-cr"><span>Registrado sobre el objetivo del día</span><b>'+pc+' %</b></div>'+bar(pc)+'</div>':'<p class="ni-note">No hay pauta de Nutrición para hoy. <button type="button" class="ni-lk" data-ia="go" data-n="8">Ir a Settings</button></p>')+'</article>'}

/* ---------- Estado de forma y Bienestar a 7 días ---------- */
const DAY_MS=864e5;
function forma(){
 try{if(typeof FIT==='undefined'||!FIT||!Array.isArray(FIT.ctl)||!FIT.ctl.length)return null;
  const n=FIT.ctl.length,i=n-1,c=FIT.ctl[i],a=FIT.atl[i];if(!(c>0)&&!(a>0))return null;
  const j=Math.max(0,i-7),sl=arr=>arr.slice(j,i+1),c7=FIT.ctl[j],a7=FIT.atl[j];
  let fecha=null;try{if(typeof FD0!=='undefined')fecha=new Date(FD0+i*DAY_MS).toISOString().slice(0,10)}catch(e){}
  return{ctl:c,atl:a,tsb:c-a,dctl:c-c7,datl:a-a7,dtsb:(c-a)-(c7-a7),sc:sl(FIT.ctl),sa:sl(FIT.atl),st:sl(FIT.ctl).map((x,k)=>x-sl(FIT.atl)[k]),fecha,dias:i-j}}catch(e){return null}}
function bienestar(td){
 try{if(typeof BI==='undefined'||!BI||!Array.isArray(BI.hrv))return null;
  const p=td.split('-'),B0=Date.UTC(2026,6,1),ti=Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-B0)/DAY_MS),i1=Math.min(ti,BI.hrv.length-1);if(i1<0)return null;
  const val=(a,k)=>{let v=a&&a[k];if(v==null||v===''||!isFinite(v))return null;v=+v;return v},
  ser=(a,conv)=>{const o=[];for(let k=i1-6;k<=i1;k++){let v=k>=0?val(a,k):null;o.push(v!=null&&conv?conv(v):v)}return o},
  prev=(a,conv)=>{const o=[];for(let k=i1-13;k<=i1-7;k++){let v=k>=0?val(a,k):null;if(v!=null)o.push(conv?conv(v):v)}return o},
  mean=v=>{const x=v.filter(q=>q!=null);return x.length?x.reduce((s,q)=>s+q,0)/x.length:null},
  sl=v=>v>24?v/3600:v;
  const M=(a,conv)=>{const s=ser(a,conv),m=mean(s),pm=mean(prev(a,conv));return{s,m,d:(m!=null&&pm!=null)?m-pm:null,n:s.filter(q=>q!=null).length}};
  const r={sueno:M(BI.sl,sl),hrv:M(BI.hrv),rhr:M(BI.rhr)};
  /* sensaciones de las sesiones de los últimos 7 días (escala del calendario: 1 fuerte · 5 débil) */
  const c=cal(),d0=new Date(Date.UTC(+p[0],+p[1]-1,+p[2])-6*DAY_MS).toISOString().slice(0,10),fe=c?(c.act||[]).filter(a=>a.d>=d0&&a.d<=td&&a.fe!=null&&isFinite(+a.fe)&&+a.fe>=1&&+a.fe<=5).map(a=>+a.fe):[];
  r.sens=fe.length?{m:mean(fe),n:fe.length}:null;
  r.hasAny=['sueno','hrv','rhr'].some(k=>r[k].n>0)||!!r.sens;
  const fch=new Date(B0+i1*DAY_MS).toISOString().slice(0,10);r.fecha=fch;
  return r}catch(e){return null}}
const arrow=(d,dec,u)=>d==null?'<i class="ni-d">sin referencia</i>':(Math.abs(d)<(dec?0.05:0.5)?'<i class="ni-d">= sin cambio</i>':'<i class="ni-d">'+(d>0?'▲ ':'▼ ')+sg(d,dec)+(u?' '+u:'')+'</i>');
function formaCard(){
 const f=forma();
 let h='<article class="ni-card ni-fo" aria-label="Estado de forma"><button type="button" class="ni-hd" data-ia="go" data-n="3" aria-label="Abrir Temporada, Forma"><h3>Estado de forma</h3><span class="ni-chv">'+chev+'</span></button>';
 if(!f)return h+'<p class="ni-note">Sin datos de carga: carga el archivo de temporada en Settings.</p></article>';
 const row=(l,sub,v,d,s,col)=>'<div class="ni-fr"><div><small>'+l+'</small><b>'+nf(v,1)+'</b>'+arrow(d,1)+'</div>'+spark(s,64,28,col)+'</div>';
 h+=row('CTL · Forma','',f.ctl,f.dctl,f.sc,'#1F7A5C')+row('ATL · Fatiga','',f.atl,f.datl,f.sa,'#C2503E')+row('TSB','',f.tsb,f.dtsb,f.st,'#3A5F82');
 return h+'<p class="ni-note">TSB = CTL − ATL. Cambio frente a hace '+f.dias+' días'+(f.fecha&&f.fecha<isoToday()?'. Datos al '+esc(fmtD(f.fecha)):'')+'.</p></article>'}
function fmtD(k){try{return new Date(k+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}catch(e){return k}}
function bienCard(td){
 const b=bienestar(td);
 let h='<article class="ni-card ni-bi" aria-label="Bienestar a 7 días"><button type="button" class="ni-hd" data-ia="go" data-n="5" aria-label="Abrir Bienestar"><h3>Bienestar · 7 días</h3><span class="ni-chv">'+chev+'</span></button>';
 if(!b||!b.hasAny)return h+'<p class="ni-note">Sin datos de bienestar en los últimos 7 días.</p></article>';
 const row=(l,o,dec,u,col)=>o.n>0?'<div class="ni-fr"><div><small>'+l+'</small><b>'+nf(o.m,dec)+(u?'<em> '+u+'</em>':'')+'</b>'+arrow(o.d,dec,u)+'</div>'+spark(o.s,64,28,col)+'</div>':'<div class="ni-fr"><div><small>'+l+'</small><b>—</b><i class="ni-d">sin datos</i></div></div>';
 h+=row('Sueño',b.sueno,1,'h','#3A5F82')+row('HRV',b.hrv,0,'ms','#1F7A5C')+row('FC reposo',b.rhr,0,'lpm','#C2503E');
 if(b.sens)h+='<div class="ni-fr"><div><small>Sensaciones</small><b>'+nf(b.sens.m,1)+'<em> / 5</em></b><i class="ni-d">'+b.sens.n+(b.sens.n===1?' sesión':' sesiones')+' · 1 fuerte, 5 débil</i></div></div>';
 return h+'<p class="ni-note">Media de 7 días y cambio frente a los 7 anteriores'+(b.fecha&&b.fecha<td?'. Datos hasta el '+esc(fmtD(b.fecha)):'')+'.</p></article>'}

/* ---------- saludo ---------- */
function hero(td,S){
 const hr=new Date().getHours(),sal=(hr<6?'¡Buenas noches':hr<13?'¡Buenos días':hr<21?'¡Buenas tardes':'¡Buenas noches')+', Alfredo!';
 const b=S.filter(x=>x.kind==='bici'),f=S.filter(x=>x.kind==='fuerza');let tx;
 if(b.length){const d=b.filter(x=>x.done),pl=b.filter(x=>!x.done);
  tx=(d.length?'Hecho hoy: '+d.map(x=>x.name).join(' + ')+(d.some(x=>x.a.tss!=null)?' · '+nf(d.reduce((a,x)=>a+(+x.a.tss||0),0))+' TSS':''):'')+(d.length&&pl.length?' · ':'')+(pl.length?'Hoy: '+pl.map(x=>x.name+(x.s?' · '+dur(x.s):'')).join(' + '):'')}
 else if(f.length)tx=(f[0].done?'Hecho hoy: ':'Hoy: ')+f[0].name;
 else tx=cal()?'Hoy toca descansar':'Calendario sin cargar';
 return'<section class="ni-hero" aria-label="Resumen de hoy"><i class="pn-dia" hidden></i><h2>'+esc(sal)+'</h2><p class="ni-hc">'+esc(tx)+'</p></section>'}

/* ---------- Inicio ---------- */
function build(){
 const td=isoToday(),S=sessions(td),ftp=ftpV(),I=nutIntra(td),hasCal=!!cal(),col1=[],done=S.filter(x=>x.kind==='bici'&&x.done);
 /* kJ reales de la salida realizada → «kJ reales» de Nutrición */
 done.forEach(s=>{if(+s.a.pm>0&&+s.a.s>0)autoFill(td,s.a.pm*s.a.s/1000)});
 S.forEach(s=>{col1.push(s.kind==='fuerza'?sesFuerza(s):s.done?sesReal(s,td,ftp):sesPlan(s,td,ftp))});
 if(!S.length)col1.push(descanso(hasCal));
 S.filter(x=>x.kind==='bici'&&!x.done).forEach(s=>{const a=avitPlanned(s,td,I);if(a)col1.push(a)});
 if(done.length)col1.push(avitDone(done,td,I));
 return hero(td,S)+'<div class="ni-grid"><div class="ni-col">'+col1.join('')+'</div><div class="ni-col">'+nutCard(td)+'<div class="ni-duo">'+formaCard()+bienCard(td)+'</div></div></div>'}
function render(){
 const e=$('ini');if(!e)return;
 let y=0;try{y=window.scrollY||0}catch(x){}
 const act=document.activeElement,keep=act&&e.contains(act)?{ia:act.dataset.ia,j:act.dataset.j,v:act.dataset.v}:null;
 try{e.innerHTML=build()}catch(er){console.error('Inicio',er);e.innerHTML='<article class="ni-card"><p class="ni-w">No se pudo dibujar Inicio ('+esc(er&&er.message||er)+').</p></article>'}
 if(keep&&keep.ia){const el=e.querySelector('[data-ia="'+keep.ia+'"]'+(keep.j!=null?'[data-j="'+keep.j+'"]':'')+(keep.v!=null?'[data-v="'+keep.v+'"]':''));if(el){try{el.focus({preventScroll:true})}catch(x){}}}
 try{window.scrollTo(0,y)}catch(x){}}

/* ---------- acciones ---------- */
host.addEventListener('click',e=>{
 const b=e.target.closest('[data-ia]');if(!b||b.tagName==='INPUT')return;const a=b.dataset.ia,td=isoToday();
 if(a==='go')go(+b.dataset.n);
 else if(a==='avopen')go(12);
 else if(a==='avload'){
  const s=sessions(td).find(x=>x.kind==='bici'&&!x.done&&x.blocks);let ok=false;
  try{const pl=window.AFFAVP&&AFFAVP.list?AFFAVP.list().find(o=>o.date===td):null;
   if(pl&&s&&blocksFromPl(pl.s)&&Math.abs(sumS(blocksFromPl(pl.s))-sumS(s.blocks))<=120&&AFFAVP.open){ok=AFFAVP.open(pl.s,pl.date,pl.i);if(ok){const g=document.querySelector('#avAutoRoot [data-a="go"]');if(g)g.click()}}}catch(er){ok=false}
  if(!ok&&s)ok=loadAvit(toAvit(s.blocks));
  if(!ok){const n=b.closest('.ni-card');if(n&&!n.querySelector('.ni-w.err'))n.insertAdjacentHTML('beforeend','<p class="ni-w err">No se pudo cargar la sesión en Avituallamiento.</p>')}}
 else if(a==='dg'){const j=+b.dataset.j,v=+b.dataset.v,cur=digGet(td,j).d;digSet(td,j,'g',cur===v?'':v);render()}
 else if(a==='pa'){const j=+b.dataset.j;digSet(td,j,'p',!digGet(td,j).p);render()}});
host.addEventListener('change',e=>{
 const t=e.target;if(!t||t.dataset.ia!=='ul')return;const j=+t.dataset.j,raw=t.value.trim(),v=normHM(raw);
 if(raw!==''&&!v){t.classList.add('bad');t.setAttribute('aria-invalid','true');return}
 t.classList.remove('bad');t.removeAttribute('aria-invalid');digSet(isoToday(),j,'u',v);render()});
host.addEventListener('keydown',e=>{const t=e.target;if(e.key==='Enter'&&t&&t.dataset&&t.dataset.ia==='ul'){e.preventDefault();t.blur()}});

/* ---------- integración con ini() ---------- */
window.ini=function(){render()};
window.AFFINI={version:'v116',render,sessions,forma,bienestar,nutHoy,needIntra};
window.ini();
}catch(e){console.error('Inicio (aff-inicio.js)',e)}})();
