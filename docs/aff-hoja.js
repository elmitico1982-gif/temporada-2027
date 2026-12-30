/* AFF · aff-hoja.js (v221; v211, A4 entrega 2) — Hoja de ruta por etapa
   v221: la «Ruta libre» con fecha cuenta como etapa ese día; una ruta enviada a Avituallamiento usa sus fuentes y el mismo CH/h.
   - Botón «Hoja de ruta» de Pacing: preparación de la noche antes, puertos, tomas, rellenos, agua y sodio; «Guardar imagen».
   - El día de una etapa con GPX da a Inicio y Avituallamiento los tramos y las fuentes de Pacing (una sola pauta).
   - No calcula pautas: todo sale de AFA.plan (aff-avit.js). Sin etapa hoy no cambia nada.
   - CH/h: el intra de Nutrición de ese día; si no hay, el elegido en la hoja (parte del guardado en Avituallamiento).
   Datos: UP.pacing.hoja[etapa] = {ch, sales}. Para desactivarlo, quitar sus dos líneas de index.html. */
(function(){try{
if(window.AFFHOJA||!window.AFFPACE||!window.AFA)return;
const P=window.AFFPACE,AK='aa-avit-v1',W=820,FONT='-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'});
const hm=m=>{const v=Math.round(m);return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TIPO={fuente:'Fuente',pueblo:'Pueblo',bar:'Bar'};
const sigB=B=>B.map(b=>(+(+b.min).toFixed(2))+'|'+b.pct).join(';');
const opt=k=>((P.state().hoja||{})[k])||{};
const setOpt=(k,v)=>{const d=P.state();d.hoja=d.hoja||{};d.hoja[k]=Object.assign({},d.hoja[k],v);P.save()};

/* ---------- datos ---------- */
let MEMO={};
function data(key){
 const d=P.state(),rt=d.rt[key];if(!rt)return null;
 let sig='';try{sig=JSON.stringify([key==='libre'&&d.libre,d.par,d.fu[key],d.del[key],rt,(UP.bie||[]).slice(-10).map(x=>[x.d,x.w]),FREG.length&&FREG[FREG.length-1]])}catch(e){sig=String(Math.random())}
 if(!MEMO[key]||MEMO[key].sig!==sig)MEMO[key]={sig,v:P.stageData(key)};
 return MEMO[key].v}
function hoy(){
 try{const t=today(),d=P.state(),s=P.stages().find(s=>s.e[1]===t&&d.rt[s.k]);return s?data(s.k):(d.libre||{}).d===t&&d.rt.libre&&!(window.AFFSR&&AFFSR.manda(t))?data('libre'):null /* v260: con sesión de bici manda la sesión */}catch(e){console.error('AFFHOJA hoy',e);return null}}
const params=(fe,n)=>{const p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false},jget(AK,{}).p||{},(c=>c==null?{}:{ch:c})(jget(AK,{}).chPrev)),NA=window.AVNAR||[[0,0,550],[0,0,550],[0,0,550]];
 if(window.AFFCD&&fe)AFFCD.para(p,fe);if(n!=null)p.calor=n;
 p.na=NA[Math.min(2,Math.max(0,+p.calor||0))][2];return Object.assign(p,{ch:+p.ch,calor:+p.calor,rf:+p.rf||0,na:+p.na||0})};
/* CH/h de la etapa */
const enAvit=h=>!!(AFA.ruta&&AFA.ruta()===h.key);
function ch(h,libre_){
 const man=!!(h.date===today()&&window.AFFAUTO&&AFFAUTO.manual()),base=params().ch||70;
 if(man)return{chh:base,src:'manual'};
 if(!libre_&&enAvit(h)&&AFA.ch()>0)return{chh:AFA.ch(),src:'avit'};
 let I=null;try{I=h.date&&window.NUT&&NUT.intra?NUT.intra(h.date):null}catch(e){}
 if(I&&I.man&&+I.g>0)return{chh:Math.round(I.g/(h.T/60)*10)/10,src:'nut'};
 if(I&&Array.isArray(I.ss)){const q=I.ss.filter(s=>+s.g>0).sort((a,b)=>b.min-a.min)[0];
  if(q)return{chh:+q.chh||Math.round(q.g/(q.min/60)*10)/10,src:'nut',nutMin:+q.min||0}}
 const o=+opt(h.key).ch;return{chh:o>0?o:base,src:'hoja'}}
function para(B){
 const h=hoy();if(!h||!h.srcs.length||!B||sigB(B)!==sigB(h.blocks))return null;
 return{srcs:h.srcs,sales:!!opt(h.key).sales}}
/* ruta enviada a Avituallamiento: sus fuentes, mientras los tramos sean los de Pacing */
function ruta(key,B){
 const h=data(key);if(!h||!B||sigB(B)!==sigB(h.blocks))return null;
 return h.srcs.length?{srcs:h.srcs,sales:!!opt(key).sales}:{}}
const chEnvio=key=>{const h=data(key);return h?ch(h,true).chh:0};
function sesion(td){
 if(td!==today())return null;const h=hoy();if(!h)return null;
 const B=h.blocks.map(b=>({s:b.min*60,p1:b.pct,p2:b.pct}));
 return{name:h.name,s:B.reduce((a,b)=>a+b.s,0),blocks:B}}
function need(){
 const h=hoy();if(!h)return null;const c=ch(h),m=h.blocks.reduce((a,b)=>a+b.min,0);
 return{need:true,g:Math.round(c.chh*m/60),chh:c.chh,src:c.src==='nut'?'nut':'hoja',nutMin:c.nutMin||0}}
const sig=()=>{const h=hoy();return h?JSON.stringify([h.key,h.blocks.length,h.T,h.srcs,opt(h.key),ch(h),window.AFFCD?AFFCD.sig():'']):''};
/* la pauta de la etapa: el mismo AFA.plan que usan Inicio y Avituallamiento */
function calc(key){
 const h=data(key);if(!h)return null;const c=ch(h);
 const q=Object.assign(params(h.date),{ch:c.chh,srcs:h.srcs,sales:!!opt(key).sales});
 const r=AFA.plan(h.blocks.map(b=>({n:b.n,min:b.min,pct:b.pct,km:'',sl:'',obs:''})),q);
 return{h,c,q,r}}
/* v270: la pauta de la etapa con un nivel de calor concreto (tarjeta de calor) */
function plan(key,n){const h=data(key);if(!h)return null;const q=Object.assign(params(h.date,n),{ch:ch(h).chh,srcs:h.srcs,sales:!!opt(key).sales});
 return AFA.plan(h.blocks.map(b=>({n:b.n,min:b.min,pct:b.pct,km:'',sl:'',obs:''})),q)}

/* ---------- dibujo ---------- */
function svg(X){
 const{h,c,q,r}=X,R=h.R,M=30,BX=190,T=r.T,Lh=r.Lh,CAT=window.AVCAT||{};
 const cx=document.createElement('canvas').getContext('2d');
 const wrap=(s,sz,wg,max)=>{cx.font=wg+' '+sz+'px '+FONT;const out=[];let l='';String(s).split(' ').forEach(w=>{const t=l?l+' '+w:w;if(l&&cx.measureText(t).width>max){out.push(l);l=w}else l=t});if(l)out.push(l);return out};
 let o='',y=0;
 const rect=(x,y,w,hh,f,rx,ex)=>o+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="'+(rx==null?16:rx)+'" fill="'+f+'" '+(ex||'')+'/>';
 const tx=(x,y,s,sz,col,wg,an)=>o+='<text x="'+x+'" y="'+y+'" font-size="'+(sz||30)+'" fill="'+(col||'#1B2422')+'" font-weight="'+(wg||400)+'" text-anchor="'+(an||'start')+'">'+esc(s)+'</text>';
 /* bloque de líneas [texto, tamaño, color, peso] con fondo; left = [hora, km] */
 const box=(lines,opts)=>{const x=opts.left?BX:M+22,max=W-M-22-x,L=[];lines.filter(Boolean).forEach(([s,sz,col,wg])=>wrap(s,sz||30,wg||400,max).forEach(t=>L.push([t,sz||30,col,wg])));
  let hh=18;L.forEach(l=>hh+=Math.round(l[1]*1.34));hh=Math.max(hh+12,opts.left?100:0);
  rect(M,y,W-2*M,hh,opts.bg||'#fff',16,opts.ex);let yy=y+12;L.forEach(l=>{yy+=Math.round(l[1]*1.34);tx(x,yy-6,l[0],l[1],l[2],l[3])});
  if(opts.left){tx(M+18,y+46,opts.left[0],34,opts.lc||'#1B2422',700);tx(M+18,y+84,opts.left[1],30,'#55615D')}
  y+=hh+12};
 const text=(s,sz,col,wg)=>{wrap(s,sz,wg||400,W-2*M).forEach(t=>{y+=Math.round(sz*1.34);tx(M,y-6,t,sz,col,wg)})};
 const h2=s=>{y+=14;text(s,40,'#1B2422',700);y+=12};
 const km=R.len/1000,kmAt=t=>{let a=0,b=km;for(let i=0;i<30;i++){const m=(a+b)/2;h.at(m)<t?a=m:b=m}return a};
 const S=r.stops||null,caps=r.caps||q.combo.split('+').map(Number),sales=r.sales;

 /* cabecera */
 const tit=wrap(h.name,44,700,W-2*M),hh=tit.length*56+136;
 rect(0,0,W,hh,'#17322F',0);let yy=16;tit.forEach(t=>{yy+=56;tx(M,yy-8,t,44,'#fff',700)});
 tx(M,yy+40,nf(km,1)+' km · '+nf(h.up)+' m · '+hm(h.T)+' en movimiento',30,'#CFE5DE');
 tx(M,yy+84,nf(c.chh,1)+' g CH/h · '+['fresco','templado','caluroso'][q.calor]+' · '+nf(Lh)+' ml/h',30,'#CFE5DE');y=hh+6;

 /* preparar */
 h2('Preparar la noche antes');
 const g=x=>nf(x,1)+' g';
 const cards=[];
 r.bots.slice().sort((a,b)=>b.cap-a.cap).forEach(b=>cards.push({t:'Bidón '+b.cap,l:[nf(b.ch)+' g de CH en total',nf(b.ml)+' ml de agua',g(b.m)+' maltodextrina',g(b.f)+' fructosa',g(b.e)+' Evolytes']}));
 for(let k=0;k<r.nbag;k++)cards.push({t:'Bolsa '+(k+1)+' · '+g(r.bag.w),l:[g(r.bag.m)+' maltodextrina',g(r.bag.f)+' fructosa',g(r.bag.e)+' Evolytes']});
 if(sales)sales.doses.forEach((d,i)=>cards.push({t:'Sales '+(i+1),off:!sales.on,l:[g(d.g)+' Evolytes'].concat(sales.on?[]:['opcional','no activado'])}));
 const cw=(W-2*M-16)/2;
 for(let i=0;i<cards.length;i+=2){const row=cards.slice(i,i+2),ch_=Math.max(...row.map(c=>c.l.length))*40+74;
  row.forEach((cd,j)=>{const x=M+j*(cw+16);rect(x,y,cw,ch_,cd.off?'#F4F6F5':'#fff',16,cd.off?'stroke="#8A9591" stroke-width="2" stroke-dasharray="8 6"':'');
   tx(x+20,y+44,cd.t,32,cd.off?'#55615D':'#1B2422',700);cd.l.forEach((s,k)=>tx(x+20,y+88+k*40,s,30,cd.off?'#55615D':'#1B2422'))});y+=ch_+12}
 const pills={};r.ev.filter(e=>e.pill).forEach(e=>pills[e.p]=(pills[e.p]||0)+1);
 const pk=Object.keys(r.used).filter(k=>r.used[k]).map(k=>r.used[k]+' × '+((CAT[k]||{}).n||k)).concat(Object.keys(pills).map(n=>pills[n]+' × '+n));
 box([['Bolsillo: '+(pk.join(' · ')||'sin geles ni guayaba'),32,'#1B2422',700]],{});

 /* perfil */
 {const s=R.pr.s,ph=300,x0=M+22,x1=W-M-22,PX=k=>x0+(x1-x0)*k/km,lo=Math.min(...s),hi=Math.max(Math.max(...s),lo+100),PY=v=>y+240-160*(v-lo)/(hi-lo);
  y+=6;rect(M,y,W-2*M,ph,'#17322F');
  R.C.forEach((cl,i)=>{const a=PX(cl.km0),b=PX(cl.km0+cl.len/1000);rect(a,y+14,b-a,236,'#ffffff18',6);if(b-a>=36||R.C.length<9)tx((a+b)/2,y+46,'P'+(i+1),30,'#fff',700,'middle')});
  let d='M'+x0+' '+(y+250);s.forEach((v,i)=>d+='L'+PX(Math.min(i/10,km)).toFixed(1)+' '+PY(v).toFixed(1));o+='<path d="'+d+'L'+x1+' '+(y+250)+'Z" fill="#4B8F83"/>';
  h.srcs.forEach(f=>{const used=S&&S.some(z=>z.km===f.km),a=PY(s[Math.min(s.length-1,Math.round(f.km*10))]);o+='<circle cx="'+PX(f.km).toFixed(1)+'" cy="'+a.toFixed(1)+'" r="'+(used?13:8)+'" fill="'+(used?'#8CC9EA':'#B9C2BF')+'" stroke="#fff" stroke-width="'+(used?4:2)+'"/>'});
  const step=km>140?50:km>70?20:10;for(let k=0;k<=km-step/3;k+=step)tx(PX(k),y+284,String(k),30,'#CFE5DE',400,'middle');
  y+=ph+8}
 if(h.srcs.length)text('Azul: parada. Gris: agua disponible, por si la elegida está seca.',30,'#55615D');

 /* en ruta */
 h2('En ruta');
 text('Tiempo en movimiento desde la salida.',30,'#55615D');y+=10;
 box([['Bebe ≈ '+nf(Math.round(Lh/30)*10)+' ml cada 20 min, toda la etapa.',32,'#1B2422',700],['Al salir, primero el '+caps[0]+'.']],{bg:'#E3F1EC'});
 const E=[];
 R.C.forEach((cl,i)=>E.push({t:h.at(cl.km0),o:1,ty:'c',cl,i}));
 r.ev.filter(e=>e.sol||e.pill).forEach(e=>E.push({t:e.t,o:2,ty:'s',e}));
 if(S){S.forEach((z,i)=>E.push({t:z.t,o:0,ty:'r',z,i}));
  [{t:0,km:0}].concat(S).forEach((a,i)=>{const b=S[i]?S[i].km:km,free=h.srcs.filter(f=>f.km>a.km-1e-9&&f.km<b+1e-9&&!S.some(z=>z.km===f.km));if(free.length)E.push({t:a.t,o:.5,ty:'u',free})})}
 else r.ev.filter(e=>e.ref).forEach(e=>E.push({t:e.t,o:0,ty:'f',e}));
 E.push({t:T,o:3,ty:'m'});E.sort((a,b)=>a.t-b.t||a.o-b.o);
 const nxt=z=>{const f=h.srcs.find(f=>f.km>z.km+1e-9);return f?'Siguiente agua: a '+nf(f.km-z.km,1)+' km.':'No hay más agua hasta meta ('+nf(km-z.km,1)+' km).'};
 const at=(t,k)=>[hm(t),'km '+(k==null?nf(kmAt(t)):nf(k,1))];
 E.forEach(e=>{
  if(e.ty==='s'){const x=e.e;box([['1 '+x.p+(x.ch?' · '+nf(x.ch)+' g CH':x.na?' · '+nf(x.na)+' mg de sodio':''),32,'#1B2422',700]],{left:at(e.t)})}
  else if(e.ty==='c'){const cl=e.cl;box([['Puerto '+(e.i+1)+(/^Puerto \d+$/.test(cl.name)?'':' · '+cl.name),32,'#1B2422',700],[nf(cl.len/1000,1)+' km al '+nf(cl.avg*100,1)+' % · '+cl.W+' W ('+cl.pct+' %)'],['Subida '+hm(cl.t/60)+' · cima km '+nf(cl.km0+cl.len/1000,1)+', '+nf(cl.top)+' m',30,'#55615D']],{left:at(e.t,cl.km0),bg:'#F1E7D6'})}
  else if(e.ty==='r'){const z=e.z,big=caps[1]>=caps[0]?1:0,o_=1-z.bagAt;
   const bt=i=>caps[i]+': '+(z.level[i]>z.left[i]+1?AFA.nivel(z.level[i],caps[i]):'sin añadir')+(z.bagAt===i?' con la bolsa '+z.bag:'');
   const drink=z.dose&&sales.on?'Bebe primero el '+z.dose.cap+', que lleva las sales.':z.bagAt>=0&&z.first===o_?'Acaba antes el '+caps[o_]+' y sigue con la bolsa.':'Bebe primero el '+caps[z.first]+'.';
   box([['RELLENAR · '+(z.n||TIPO[z.tipo]),32,'#14506E',700],z.n?[TIPO[z.tipo],30,'#55615D']:null,z.rev?['Fuente por revisar',30,'#9A4B12',700]:null,
    ['Añade '+nf(Math.ceil(z.add/100-1e-6)/10,1)+' L',32,'#1B2422',700],[bt(big),32,'#1B2422',700],[bt(1-big),32,'#1B2422',700],[drink],
    z.dose?(sales.on?['Sales '+z.dose.n+': '+g(z.dose.g)+' de Evolytes en el '+z.dose.cap,32,'#8A3B12',700]:['Opcional, no activado: '+g(z.dose.g)+' de Evolytes en el '+z.dose.cap+' ('+nf(z.dose.na)+' mg de sodio)',30,'#55615D']):null,
    [nxt(z),30,'#14506E'],z.mid?['Cae a mitad del puerto '+z.mid+'.',30,'#9A4B12',700]:null],{left:at(e.t,z.km),bg:'#D7EEF9',ex:'stroke="#2E7DA6" stroke-width="3"'})}
  else if(e.ty==='u'){const L=e.free.map(f=>nf(Math.round(f.km))+(f.rev?' (por revisar)':''));box([['También hay agua: km '+(L.length>1?L.slice(0,-1).join(', ')+' y '+L[L.length-1]:L[0])+'.',30,'#55615D']],{bg:'#E4E8E7'})}
  else if(e.ty==='f'){const b=/bolsa (\d+)/.exec(e.e.p);box([['Rellenar agua'+(b?' y disolver la bolsa '+b[1]:''),32,'#14506E',700],['Sin fuente marcada: busca agua.',30,'#55615D']],{left:at(e.t),bg:'#D7EEF9'})}
  else box([['Meta',34,'#fff',700]],{left:at(T,km),bg:'#3E5C56',lc:'#fff'})});
 /* sobre el fondo oscuro de la meta, el km en claro */
 o=o.replace(new RegExp('fill="#55615D" font-weight="400" text-anchor="start">km '+nf(km,1)+'<','g'),'fill="#E3F1EC" font-weight="400" text-anchor="start">km '+nf(km,1)+'<');

 /* sodio */
 h2('Sodio');
 const al=window.AVNA?AVNA.alarm(r.ev,r.naH,r.T):null,L=[];
 if(al){L.push(al.bad?['Faltan ≈ '+nf(Math.round(al.miss/10)*10)+' mg',34,'#8A3B12',700]:['Sodio cubierto',34,'#1B5E45',700]);
  L.push(['La pauta aporta '+nf(al.sup)+' de '+nf(al.tgt)+' mg.']);
  if(sales&&sales.doses.length){const gr=sales.doses.reduce((a,d)=>a+d.g,0),txt=g(gr)+' de Evolytes en '+(sales.doses.length===1?'una parada':sales.doses.length+' paradas');
   const part=sales.doses.some(d=>d.full-d.na>=30);
   L.push(sales.on?['Incluye '+txt+' ('+nf(sales.na)+' mg'+(part?' antes de meta':'')+').']:['Para cubrirlo: '+txt+' suman '+nf(sales.na)+' mg'+(part?' antes de meta':'')+'. Sin activar.']);
   if(sales.rest>=150)L.push([(sales.on?'Siguen faltando ≈ ':'Aun así faltarían ≈ ')+nf(Math.round(sales.rest/10)*10)+' mg: con sales aparte.'])}
  else if(al.bad)L.push([S&&S.length?'No queda un relleno sin bolsa donde añadir Evolytes: compénsalo con sales aparte.':'Compénsalo con sales según sus mg.'])}
 L.push(['El objetivo ('+nf(q.na)+' mg/h) es una estimación: no has medido tu sudor.',30,'#55615D']);
 box(L,{bg:'#FBE9DF'});
 r.val.filter(v=>!v.ok&&!v.soft&&/^(Agua|CH)/.test(v.t)).concat(r.val.filter(v=>!v.ok&&v.soft&&/^Agua/.test(v.t))).forEach(v=>box([[v.t,30,'#8A3B12',700]],{bg:'#FBE9DF'}));
 y+=4;text('Total: '+nf(r.CH)+' g CH ('+nf(r.CH/(T/60))+' g/h) · '+nf(r.LQ/1000,1)+' L',32,'#1B2422',700);
 text('Tiempos y vatios de modelo, sin viento ni paradas.',30,'#55615D');y+=30;
 return{w:W,h:y,s:'<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+y+'" viewBox="0 0 '+W+' '+y+'" font-family=\''+FONT+'\'><rect width="'+W+'" height="'+y+'" fill="#EEF1F0"/>'+o+'</svg>'}}

/* ---------- pantalla ---------- */
let el=null,KEY='',FILE=null,SEQ=0,BACK=null;
function file(S){
 const n=++SEQ;FILE=null;const img=new Image();
 img.onload=()=>{if(n!==SEQ)return;const k=Math.min(1.5,Math.sqrt(15e6/(S.w*S.h))),cv=document.createElement('canvas');cv.width=Math.round(S.w*k);cv.height=Math.round(S.h*k);
  const x=cv.getContext('2d');x.drawImage(img,0,0,cv.width,cv.height);
  cv.toBlob(b=>{if(n!==SEQ||!b)return;FILE=b;const bt=el&&el.querySelector('[data-hj="img"]');if(bt){bt.disabled=false;bt.textContent='Guardar imagen'}},'image/png')};
 img.onerror=()=>{const bt=el&&el.querySelector('[data-hj="img"]');if(bt)bt.textContent='No se pudo crear la imagen'};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(S.s)}
const fileName=()=>'Hoja de ruta '+String((data(KEY)||{}).name||'').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim()+'.png';
function save(){
 if(!FILE)return;const name=fileName();
 try{const f=new File([FILE],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[f]}).catch(e=>{if(e&&e.name!=='AbortError')down(name)});return}}catch(e){}
 down(name)}
function down(name){const a=document.createElement('a');a.href=URL.createObjectURL(FILE);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function render(){
 if(!el)return;let X=null,S=null,err='';
 try{X=calc(KEY);if(X)S=svg(X)}catch(e){console.error('AFFHOJA',e);err=e&&e.message||'error'}
 if(!S){el.innerHTML='<div class="hj-top"><button type="button" class="hj-b" data-hj="close">‹ Pacing</button></div><p class="hj-n">No se puede preparar la hoja'+(err?': '+esc(err):': falta el GPX')+'.</p>';return}
 const{h,c,r}=X,min=h.T,sales=r.sales;
 let n='';
 if(c.src==='nut'){n+='<p class="hj-n">CH/h: intra de Nutrición de ese día, '+nf(c.chh,1)+' g/h ('+nf(Math.round(c.chh*min/60))+' g para la etapa).'+(c.nutMin&&Math.abs(c.nutMin-min)>=1?' La etapa del GPX dura '+hm(min)+' y Nutrición cuenta '+hm(c.nutMin)+'.':'')+'</p>'}
 else if(c.src==='manual')n+='<p class="hj-n">Hoy has cambiado la pauta a mano: la hoja usa tu CH/h ('+nf(c.chh,1)+' g/h), bidones y calor de Avituallamiento.</p>';
 else n+='<div class="hj-step"><span>CH por hora<small>'+(c.src==='avit'?'El mismo que en Avituallamiento':'Sin intra de Nutrición ese día')+'</small></span><button type="button" data-hj="ch-" aria-label="Menos CH por hora">−</button><b>'+nf(c.chh)+' g</b><button type="button" data-hj="ch+" aria-label="Más CH por hora">+</button></div>';
 if(sales&&sales.doses.length)n+='<button type="button" class="hj-sw" role="switch" aria-checked="'+sales.on+'" data-hj="sales"><span>Añadir sales de Evolytes<small>+'+nf(sales.na)+' mg de sodio. El objetivo es una estimación.</small></span><i></i></button>';
 if(!h.srcs.length)n+='<p class="hj-n">No hay fuentes marcadas: los rellenos salen cada '+nf(X.q.rf)+' min, sin lugar. Añádelas en Pacing.</p>';
 el.innerHTML='<div class="hj-top"><button type="button" class="hj-b" data-hj="close">‹ Pacing</button><button type="button" class="hj-b p" data-hj="img" disabled>Preparando imagen…</button></div>'+n
  +'<div class="hj-doc" role="img" aria-label="Hoja de ruta de '+esc(h.name)+'">'+S.s.replace(/ width="\d+" height="\d+" viewBox/,' width="100%" viewBox')+'</div>';
 file(S)}
function changed(){const h=hoy();if(h&&h.key===KEY&&window.AFFAUTO&&AFFAUTO.reset){try{AFFAUTO.reset()}catch(e){console.error('AFFHOJA',e)}}render()}
function close(){if(!el)return;el.remove();el=null;FILE=null;SEQ++;document.documentElement.classList.remove('hj-on');if(BACK)window.scrollTo(0,BACK)}
function open(key){
 if(!data(key))return;close();KEY=key;BACK=window.scrollY;
 el=document.createElement('div');el.id='hoja';el.setAttribute('role','dialog');el.setAttribute('aria-label','Hoja de ruta');document.body.appendChild(el);document.documentElement.classList.add('hj-on');
 el.addEventListener('click',e=>{const b=e.target.closest('[data-hj]');if(!b)return;const a=b.dataset.hj;
  if(a==='close')close();else if(a==='img')save();
  else if(a==='sales'){setOpt(KEY,{sales:!opt(KEY).sales});if(enAvit({key:KEY}))AFA.regen();changed()}
  else if(a==='ch-'||a==='ch+'){const c=ch(data(KEY)),v=Math.max(20,Math.min(params().mx||90,Math.round(c.chh)+(a==='ch+'?1:-1)));setOpt(KEY,{ch:v});if(c.src==='avit'){AFA.setCh(v);AFA.regen()}changed()}});
 render()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
document.addEventListener('aff-view',close);
window.AFFHOJA={plan,version:'v221',ruta,chEnvio,open,close,calc,para,sesion,need,sig,hoy,svg};
}catch(e){console.error('AFFHOJA (aff-hoja.js)',e)}})();
