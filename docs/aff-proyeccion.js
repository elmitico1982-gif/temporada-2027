/* v183 (P7): sin fechas fijas. El cambio de horas es el inicio del desarrollo de la prueba A (105 días antes); la banda de CTL es un campo opcional por prueba A (49–19 días antes); el ciclo de referencia sale del Planificador.
   v175 · W2 · Proyección de CTL hasta la primera prueba A con dos líneas: «intensidad del plan» y «ritmo real». Sustituye a la v89 (ajuste 1.1).
   Módulo independiente: no modifica aff-core.js ni el Planificador (solo lee AFFP.getState). Envuelve cycles() (pestaña Temporada) y pone la tarjeta bajo «Evolución de la forma».
   Sin avisos ni veredicto: la banda de CTL es solo una referencia.

   Modelo (mismas constantes que Intervals.icu):
     CTL(t) = CTL(t-1) + (carga(t) − CTL(t-1)) · (1 − e^(−1/42))      ATL igual con 7 días      TSB = CTL − ATL del mismo día.
   Carga de cada día:
     realizado    días pasados: TSS de las actividades.
     planificado  días con sesión en Intervals. Línea «plan»: su TSS. Línea «ritmo real»: las de bici, horas × TSS/h real. La fuerza, igual en las dos.
     descanso     día sin sesión con nota de descanso o recuperación en Intervals: 0.
     supuesto     cualquier otro día sin sesión: (horas de bici × TSS/h de la línea + otras TSS/sem) / 7; semana 4 del ciclo al % de descarga;
                  7 días previos a la A al % de puesta a punto. Es una HIPÓTESIS, no una medición. Así, en un ciclo a medio crear los días vacíos no cuentan como cero.
     Las pruebas B/C no añaden carga: cuentan dentro de las horas de su semana.
   TSS/h real: media de las salidas de bici de los últimos 56 días, salvo valor manual. Tras un cambio de FTP solo cuentan las posteriores («provisional» con menos de 6).
   Lee datos/calendario.json (sesiones de toda la temporada y FTP de cada salida, que aff-core.js no conserva); sin él usa UP.cal.
   Los valores editables se guardan en UP.proj (junto a las pruebas). Las fotos de la proyección (UP.proj.snaps, máx. 12) se conservan. */
(function(){
 'use strict';
 const DAY=864e5,KC=1-Math.exp(-1/42),KA=1-Math.exp(-1/7),QC=Math.exp(-1/42),SIN_A=182,WIN=56;
 const DESARROLLO=105,BANDA_DE=49,BANDA_A=19,BANDA_DEF={'2027-07-19':[90,95]},MIN_FTP=6,TPH_PLAN_REF=44.7,LS='aff-proy-cal';
 const DEF={h1:12,h2:12,deload:65,taper:60};
 const p2=n=>String(n).padStart(2,'0');
 const isoOf=u=>new Date(u).toISOString().slice(0,10);
 const uOf=s=>Date.parse(s+'T00:00:00Z');
 const addD=(s,n)=>isoOf(uOf(s)+n*DAY);
 const diffD=(a,b)=>Math.round((uOf(a)-uOf(b))/DAY);
 const localISO=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
 const isISO=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
 const numOrNull=v=>(v===null||v===undefined||v==='')?null:(isFinite(+v)?+v:null);
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});
 const SG=(x,d)=>x==null||!isFinite(x)?'—':(x>0?'+':'')+F(x,d);
 const DL=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
 const DLY=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const maxISO=(a,b)=>!a?b:!b?a:(a>b?a:b);
 const isBici=t=>String(t||'').toLowerCase()==='bici';

 /* ---------- calendario.json: solo lo que hace falta ---------- */
 let RAW=null,pidiendo=false,pedidoAt=0,intentado=false;
 function compacta(j){
  if(!j||j.tipo!=='calendario'||!Array.isArray(j.eventos)||!Array.isArray(j.actividades))return null;
  return{no:(Array.isArray(j.notas)?j.notas:[]).filter(n=>n&&isISO(n.fecha)&&!n.en_eventos&&/descanso|recuperaci/i.test(n.nombre||'')).map(n=>n.fecha),
   ev:j.eventos.filter(e=>e&&isISO(e.fecha)).map(e=>[e.fecha,e.tipo,numOrNull(e.segundos),numOrNull(e.tss),numOrNull(e.if)]),
   ri:j.actividades.filter(a=>a&&isISO(a.fecha)&&isBici(a.tipo)).map(a=>[a.fecha,numOrNull(a.segundos),numOrNull(a.tss),numOrNull(a.ftp)])};
 }
 try{const q=JSON.parse(localStorage.getItem(LS)||'null');if(q&&Array.isArray(q.ev)&&Array.isArray(q.ri))RAW=q}catch(e){}
 function cargar(){
  if(!/^https?:$/.test(location.protocol)){intentado=true;return Promise.resolve()}
  if(pidiendo)return Promise.resolve();
  pidiendo=true;
  return fetch('datos/calendario.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(j=>{
   const c=compacta(j);if(c){RAW=c;try{localStorage.setItem(LS,JSON.stringify(c))}catch(e){}}
  }).catch(()=>{}).then(()=>{pidiendo=false;intentado=true;pedidoAt=Date.now();const r=document.getElementById('pjRoot');if(r)later(r)});
 }

 /* ---------- motor (funciones puras; se exponen para pruebas) ---------- */
 const semanaCiclo=(anchor,d)=>{const k=diffD(d,anchor),n=Math.floor(k/28);return{n,w:Math.floor((k-n*28)/7),start:addD(anchor,n*28)}};
 /* I: baseDate, ctl0, atl0 (cierre de baseDate), today, last, anchor, endGoal, actual{fecha:tss}, sessions{fecha:{plan,real}}, rest{fecha:1},
       corte (último día con h1), h1, h2, tphPlan, tphReal, otras, deload, taper, taperWin:{from,to}|null */
 function project(I){
  const out=[],dl=Math.max(0,I.deload)/100,tp=Math.max(0,I.taper)/100;
  let P={ctl:I.ctl0,atl:I.atl0},R={ctl:I.ctl0,atl:I.atl0};
  const step=(s,l)=>({ctl:s.ctl+(l-s.ctl)*KC,atl:s.atl+(l-s.atl)*KA});
  for(let d=addD(I.baseDate,1);d<=I.last;d=addD(d,1)){
   let lp,lr,src;
   const a=I.actual[d]||0;
   if(d<I.today){lp=lr=a;src='real'}
   else{
    const c=semanaCiclo(I.anchor,d),s=I.sessions[d];
    if(s){lp=s.plan;lr=s.real;src='plan'}
    else if(I.rest[d]){lp=lr=0;src='plan'}
    else{
     const h=!I.corte||d<=I.corte?I.h1:I.h2;
     let f=c.w===3?dl:1;if(I.taperWin&&d>=I.taperWin.from&&d<=I.taperWin.to)f*=tp;
     lp=(h*I.tphPlan+I.otras)*f/7;lr=(h*I.tphReal+I.otras)*f/7;src='sup';
    }
    if(d===I.today){if(a>=Math.max(lp,lr))src='real';lp=Math.max(a,lp);lr=Math.max(a,lr)}
   }
   P=step(P,lp);R=step(R,lr);
   out.push({d,src,loadPlan:lp,load:lr,ctlPlan:P.ctl,ctl:R.ctl,atl:R.atl,tsb:R.ctl-R.atl});
  }
  return out;
 }
 /* TSS/h real. rides: [{d,s,tss,ftp}] ordenadas; reg: [{d,ftp}] registro de FTP de la web. */
 function ritmoReal(rides,reg,today){
  const R=rides.filter(r=>r.s>0&&r.tss!=null&&r.d<=today).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),from=addD(today,-WIN);
  const media=l=>{let s=0,t=0;l.forEach(r=>{s+=r.s;t+=r.tss});return s>0?t/(s/3600):null};
  /* cambio visto en las salidas (el FTP con el que Intervals calculó el TSS) */
  const con=R.filter(r=>r.ftp>0);let desdeSalida=null;
  if(con.length){const act=con[con.length-1].ftp;let i=con.length-1;while(i>0&&con[i-1].ftp===act)i--;if(i>0)desdeSalida={d:con[i].d,ftp:act}}
  /* cambio anotado en el registro de la web */
  const G=(reg||[]).filter(r=>r&&isISO(r.d)&&r.ftp>0&&r.d<=today).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);let desdeReg=null;
  for(let i=1;i<G.length;i++)if(G[i].ftp!==G[i-1].ftp)desdeReg={d:G[i].d,ftp:G[i].ftp};
  const cambio=desdeReg&&(!desdeSalida||desdeReg.d>=desdeSalida.d)?Object.assign({origen:'reg'},desdeReg):desdeSalida?Object.assign({origen:'act'},desdeSalida):null;
  const win=R.filter(r=>r.d>=from);
  if(!cambio||cambio.d<from)return{v:media(win),n:win.length,cambio:null,prov:false,previa:false};
  const post=win.filter(r=>cambio.origen==='reg'?r.d>cambio.d:(r.d>=cambio.d&&r.ftp===cambio.ftp));
  if(post.length)return{v:media(post),n:post.length,cambio,prov:post.length<MIN_FTP,previa:false};
  return{v:media(win),n:0,cambio,prov:true,previa:true};
 }

 /* ---------- estado editable ---------- */
 const OPEN={sup:false,snaps:false};let ARMED=null;
 const getP=()=>{const q=(UP&&UP.proj&&UP.proj.p)||{},v=(k,d)=>numOrNull(q[k])==null?d:Math.max(0,+q[k]);
  return{h1:v('h1',DEF.h1),h2:v('h2',DEF.h2),deload:v('deload',DEF.deload),taper:v('taper',DEF.taper),tphPlan:numOrNull(q.tphPlan),tphReal:numOrNull(q.tphReal),otras:numOrNull(q.otras)}};
 const getObj=id=>{const o=UP&&UP.proj&&UP.proj.obj;return o?numOrNull(o[id]):null};
 /* banda de CTL de la prueba A: lo guardado manda (también vacío); sin guardar, el valor inicial de esa prueba si lo tiene */
 function getBanda(goal){
  if(!goal)return null;
  const s=UP&&UP.proj&&UP.proj.banda&&UP.proj.banda[goal.id],d=BANDA_DEF[goal.start];
  const lo=s?numOrNull(s.lo):d?d[0]:null,hi=s?numOrNull(s.hi):d?d[1]:null;
  return{lo,hi,a:addD(goal.start,-BANDA_DE),b:addD(goal.start,-BANDA_A),ok:lo!=null&&hi!=null&&hi>lo};
 }
 function ensureProj(){UP.proj=UP.proj||{};UP.proj.obj=UP.proj.obj||{};UP.proj.p=UP.proj.p||{};return UP.proj}
 const persist=()=>{try{if(typeof saveUP==='function')saveUP()}catch(e){console.error('aff-proyeccion',e)}};

 /* ---------- lectura de los datos de la web ---------- */
 function blocksNow(){
  try{if(typeof eventCompetitionBlocks==='function')return eventCompetitionBlocks()}catch(e){console.error('aff-proyeccion',e)}
  try{return (Array.isArray(EV)?EV:[]).filter(e=>Array.isArray(e)&&isISO(e[1])).map(e=>({id:'ev-'+e[1]+e[0],name:e[0],priority:e[3]||'C',start:e[1],end:e[1],stages:[e]}))}catch(e){return[]}
 }
 function anclaCiclo(){
  try{const P=window.AFFP,st=P&&P.getState?P.getState():null,c=st&&st.generated;if(c&&isISO(c.start))return c.start}catch(e){}
  try{const P=window.AFFP,st=P&&P.getState?P.getState():null;if(st&&isISO(st.start))return st.start}catch(e){}
  return localISO();
 }
 /* primer ciclo de la preparación de la prueba A: se recuerda por prueba para que C1, C2… no cambien al crear ciclos nuevos */
 function origenCiclos(goal,anchor){
  const l=[anchor];try{const st=window.AFFP.getState()||{};[st.previousCycle,st.generated].forEach(c=>{if(c&&isISO(c.start))l.push(c.start)})}catch(e){}
  const key=goal?goal.id:'sin-a',saved=UP.proj&&UP.proj.c0&&UP.proj.c0[key];if(isISO(saved))l.push(saved);
  let o=l.sort()[0];const desde=goal?addD(goal.start,-365):null;if(desde&&o<desde)o=anchor;
  if(goal&&o!==saved){const pr=ensureProj();pr.c0=pr.c0||{};pr.c0[key]=o;persist()}
  return o;
 }
 function gather(){
  if(typeof UP==='undefined'||typeof FIT==='undefined'||typeof FD0==='undefined')return{err:'Faltan los datos de la web (UP/FIT).'};
  const today=localISO(),n=FIT&&FIT.ctl?FIT.ctl.length:0;
  if(!n)return{err:'Todavía no hay CTL/ATL cargados. Carga el archivo de Temporada.'};
  const idxToday=Math.round((uOf(today)-FD0)/DAY),bi=Math.min(n-1,idxToday-1);
  if(bi<0)return{err:'Los datos de CTL/ATL empiezan después de ayer.'};
  const ctl0=+FIT.ctl[bi],atl0=+FIT.atl[bi];
  if(!isFinite(ctl0)||!isFinite(atl0))return{err:'CTL/ATL no válidos en el último día cerrado.'};
  const baseDate=isoOf(FD0+bi*DAY),lastFit=isoOf(FD0+(n-1)*DAY),gap=idxToday-1-bi,season0=isoOf(FD0);
  const cal=UP.cal||null,actual={},fr={s:0,t:0,n:0},from=maxISO(addD(today,-WIN),season0),days=Math.max(0,diffD(today,from));
  let otrasSum=0;const uriRides=[];
  if(cal&&Array.isArray(cal.act)){
   cal.act.forEach(a=>{if(!a||!a.d)return;const bici=isBici(a.ty);
    if(bici){uriRides.push({d:a.d,s:numOrNull(a.s),tss:numOrNull(a.tss),ftp:null})}
    const t=numOrNull(a.tss);if(t==null)return;actual[a.d]=(actual[a.d]||0)+t;
    if(!bici&&a.d>=from&&a.d<today)otrasSum+=t;
    if(String(a.ty||'').toLowerCase()==='fuerza'&&+a.s>0&&t>0){fr.s+=+a.s/3600;fr.t+=t;fr.n++}})
  }else if(typeof RD!=='undefined'&&Array.isArray(RD)){RD.forEach(r=>{if(r&&r[0]&&isFinite(+r[4])){actual[r[0]]=(actual[r[0]]||0)+ +r[4];uriRides.push({d:r[0],s:+r[2],tss:+r[4],ftp:null})}})}
  const rate=fr.n>=2&&fr.s>0?fr.t/fr.s:null;
  /* sesiones: calendario.json (pasadas y futuras) o, sin él, las futuras de UP.cal */
  const ev=RAW?RAW.ev.map(e=>({d:e[0],ty:e[1],s:e[2],tss:e[3],iff:e[4]}))
   :(cal&&Array.isArray(cal.plan)?cal.plan:[]).filter(a=>a&&a.d).map(a=>({d:a.d,ty:(a.iff!=null||(a.bl&&a.bl.length))?'bici':'fuerza',s:numOrNull(a.s),tss:numOrNull(a.tss),iff:numOrNull(a.iff)}));
  /* v288: de hoy al final del ciclo, lo previsto según el Planificador */
  if(RAW&&window.AFFPREV){const V=AFFPREV.cal();if(V&&Array.isArray(V.ev)){const m={};for(let i=ev.length-1;i>=0;i--){const d=ev[i].d;if(d>=today&&(m[d]==null?(m[d]=AFFPREV.manda(d)):m[d]))ev.splice(i,1)}
   V.ev.forEach(e=>{if(e&&e.d>=today&&(m[e.d]==null?(m[e.d]=AFFPREV.manda(e.d)):m[e.d]))ev.push({d:e.d,ty:e.ty,s:numOrNull(e.s),tss:numOrNull(e.tss),iff:numOrNull(e.iff)})})}}
  /* v287: lo cancelado en el Planificador no suma carga futura */
  if(window.AFFP&&AFFP.noHago){const nh={};for(let i=ev.length-1;i>=0;i--){const e=ev[i];if(e.d<today)continue;const x=nh[e.d]||(nh[e.d]=AFFP.noHago(e.d)||{});if(x[isBici(e.ty)?'bici':'fuerza'])ev.splice(i,1)}}
  const rest={};((RAW&&RAW.no)||[]).forEach(d=>{rest[d]=1});
  ev.forEach(e=>{if(e.tss==null){if(e.iff!=null&&e.s>0)e.tss=e.s/3600*e.iff*e.iff*100;else if(!isBici(e.ty)&&e.s>0&&rate!=null)e.tss=e.s/3600*rate;else e.tss=0;e.est=true}});
  const anchor=anclaCiclo(),cicloHoy=semanaCiclo(anchor,today).start;
  /* TSS/h del plan: sesiones de bici del ciclo actual en adelante; si son pocas, las de los últimos 56 días */
  const tph=l=>{let s=0,t=0,c=0;l.forEach(e=>{if(isBici(e.ty)&&e.s>0&&e.tss>0&&!e.est){s+=e.s;t+=e.tss;c++}});return c>=4?{v:t/(s/3600),n:c}:null};
  const tPlan=tph(ev.filter(e=>e.d>=cicloHoy))||tph(ev.filter(e=>e.d>=from))||{v:TPH_PLAN_REF,n:0};
  const rides=RAW?RAW.ri.map(r=>({d:r[0],s:r[1],tss:r[2],ftp:r[3]})):uriRides;
  let reg=[];try{if(typeof FREG!=='undefined'&&Array.isArray(FREG))reg=FREG}catch(e){}
  const rr=ritmoReal(rides,reg,today);
  const otrasAuto=days>=7?otrasSum/(days/7):0;
  const blocks=blocksNow().filter(b=>b&&b.start),aBlocks=blocks.filter(b=>b.priority==='A'&&b.start>today).sort((x,y)=>x.start<y.start?-1:1),goal=aBlocks[0]||null;
  const endGoal=goal?goal.start:addD(today,SIN_A),last=addD(endGoal,-1);
  const hist=[];for(let i=0;i<=bi;i++)hist.push({d:isoOf(FD0+i*DAY),ctl:+FIT.ctl[i],atl:+FIT.atl[i]});
  const rows=blocks.filter(b=>b.start>today&&b.start<=endGoal).sort((x,y)=>x.start<y.start?-1:1);
  return{today,baseDate,lastFit,gap,ctl0,atl0,actual,ev,rest,anchor,rate,rr,tPlan,otrasAuto,endGoal,last,goal,hist,rows,corte:goal?addD(goal.start,-DESARROLLO-1):null,banda:getBanda(goal),origen:origenCiclos(goal,anchor),P:getP(),hasCal:!!cal,raw:!!RAW,
   taperWin:goal?{from:addD(goal.start,-7),to:addD(goal.start,-1)}:null};
 }
 function run(G){
  const p=G.P;
  const P=Object.assign({},p,{tphPlan:p.tphPlan!=null?p.tphPlan:G.tPlan.v,tphReal:p.tphReal!=null?p.tphReal:(G.rr.v!=null?G.rr.v:G.tPlan.v),otras:p.otras!=null?p.otras:G.otrasAuto});
  const sessions={};
  G.ev.forEach(e=>{if(e.d<G.today)return;const s=sessions[e.d]||(sessions[e.d]={plan:0,real:0});s.plan+=e.tss;s.real+=isBici(e.ty)&&e.s>0?e.s/3600*P.tphReal:e.tss});
  const out=G.last>G.baseDate?project(Object.assign({baseDate:G.baseDate,ctl0:G.ctl0,atl0:G.atl0,today:G.today,last:G.last,anchor:G.anchor,actual:G.actual,sessions,rest:G.rest,taperWin:G.taperWin,corte:G.corte},P)):[];
  const at=d=>{if(d<=G.baseDate)return{ctl:G.ctl0,ctlPlan:G.ctl0,atl:G.atl0,tsb:G.ctl0-G.atl0};return out.find(o=>o.d===d)||null};
  const rows=G.rows.map(b=>({b,st:at(addD(b.start,-1)),obj:getObj(b.id)}));
  const sup=out.find(o=>o.src==='sup');
  return{out,rows,P,supStart:sup?sup.d:null};
 }
 /* ciclos de 28 días desde el primero de la preparación hasta la prueba A */
 function ciclos(G){
  const out=[],o0=G.origen||G.anchor;let s=semanaCiclo(G.anchor,o0).start;if(s<o0)s=addD(s,28);
  for(let i=1;s<G.endGoal;i++,s=addD(s,28)){const end=addD(s,27),con={};G.ev.forEach(e=>{con[e.d]=1});
   let dias=0,llenos=0;for(let d=maxISO(s,G.today);d<=end&&d<G.endGoal;d=addD(d,1)){dias++;if(con[d]||G.rest[d])llenos++}
   const estado=end<G.today?'cerrado':!llenos?'sin crear':llenos===dias?'creado':`a medias (${llenos} de ${dias} días)`;out.push({n:i,start:s,end,estado})}
  return out;
 }

 /* ---------- gráfica ---------- */
 const STY={real:'',plan:' stroke-dasharray="5 3"',sup:' stroke-dasharray="1.5 3.5" stroke-linecap="round"'};
 const SRC={real:'realizado',plan:'planificado',sup:'supuesto'};
 function segments(P,key,x,y){
  const segs=[];let cur=null;
  P.forEach((q,i)=>{if(!cur||cur.k!==q.src){cur={k:q.src,pts:[]};if(i>0)cur.pts.push(P[i-1]);segs.push(cur)}cur.pts.push(q)});
  return segs.map(sg=>({k:sg.k,d:sg.pts.map((q,j)=>(j?'L':'M')+x(q.i).toFixed(1)+' '+y(q[key]).toFixed(1)).join('')}));
 }
 function chartHtml(G,R){
  const P=[];G.hist.forEach((h,i)=>P.push({i,d:h.d,ctl:h.ctl,ctlPlan:h.ctl,tsb:h.ctl-h.atl,src:'real',load:G.actual[h.d]||0,loadPlan:G.actual[h.d]||0}));
  R.out.forEach(o=>P.push(Object.assign({i:P.length},o)));
  if(P.length<2)return{svg:'',P};
  const W=360,L=30,Rm=8,t0=P[0].d,Ntot=diffD(G.endGoal,t0)+1,x=i=>L+(W-L-Rm)*i/Math.max(1,Ntot-1),idxOf=d=>diffD(d,t0),xd=d=>x(Math.max(0,Math.min(Ntot-1,idxOf(d))));
  const nice=(vals,pad)=>{const lo=Math.min(...vals),hi=Math.max(...vals),r=hi-lo,st=r>120?40:20;let a=Math.floor((lo-pad)/st)*st,b=Math.ceil((hi+pad)/st)*st;if(b<=a)b=a+st;return{a,b,st}};
  const mkAxes=(H,sc,zero)=>{const y=v=>8+(H-26)*(1-(v-sc.a)/(sc.b-sc.a));let s='';
   for(let t=sc.a;t<=sc.b+1e-9;t+=sc.st)s+=`<line x1="${L}" x2="${W-Rm}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" style="stroke:var(--line)"/><text x="${L-4}" y="${(y(t)+3).toFixed(1)}" text-anchor="end" font-size="9" style="fill:var(--mute)">${t}</text>`;
   if(zero&&sc.a<0&&sc.b>0)s+=`<line x1="${L}" x2="${W-Rm}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke-dasharray="3 3" style="stroke:var(--mute)"/>`;
   for(let d=t0;d<=G.endGoal;d=addD(d,1)){if(d.slice(8)==='01')s+=`<text x="${x(idxOf(d)).toFixed(1)}" y="${H-4}" font-size="9" style="fill:var(--mute)">${new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{month:'short',timeZone:'UTC'})}</text>`}
   return{y,s}};
  const marcas=(H,lab)=>{let s='';
   ciclos(G).forEach(c=>{if(c.start<t0)return;const xx=xd(c.start);s+=`<line x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${H-22}" y2="${H-16}" style="stroke:var(--ink)"/>`;if(lab)s+=`<text x="${(xx+2).toFixed(1)}" y="${H-19}" font-size="8" style="fill:var(--mute)">C${c.n}</text>`});
   R.rows.forEach(r=>{const xx=xd(r.b.start).toFixed(1);s+=`<line x1="${xx}" x2="${xx}" y1="${lab?10:2}" y2="${H-16}" stroke-dasharray="1 3" style="stroke:var(--mute)"/>`;if(lab)s+=`<text x="${xx}" y="8" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--ink)">${esc(r.b.priority)}</text>`});
   const xh=xd(G.baseDate).toFixed(1);s+=`<line x1="${xh}" x2="${xh}" y1="2" y2="${H-16}" stroke-dasharray="2 2" style="stroke:var(--acc);opacity:.6"/>`;return s};
  const H1=190,H2=120,sc1=nice(P.flatMap(q=>[q.ctl,q.ctlPlan]).concat(G.banda&&G.banda.ok?[G.banda.lo,G.banda.hi]:[],R.rows.filter(r=>r.obj!=null).map(r=>r.obj)),4),sc2=nice(P.map(q=>q.tsb),4),a1=mkAxes(H1,sc1,false),a2=mkAxes(H2,sc2,true);
  const line=(key,y,col)=>segments(P,key,x,y).map(sg=>`<path d="${sg.d}" fill="none" stroke-width="${sg.k==='sup'?2.2:1.8}" stroke-linejoin="round"${STY[sg.k]} style="stroke:${col}"/>`).join('');
  let banda='';
  const B=G.banda;
  if(B&&B.ok&&B.b>=t0&&B.a<=G.endGoal){const xa=xd(B.a),xb=xd(B.b);banda=`<rect data-pj-banda x="${xa.toFixed(1)}" y="${a1.y(B.hi).toFixed(1)}" width="${(xb-xa).toFixed(1)}" height="${(a1.y(B.lo)-a1.y(B.hi)).toFixed(1)}" style="fill:var(--hl);opacity:.3"/>`}
  let s1=`<svg viewBox="0 0 ${W} ${H1}" width="100%" role="img" aria-label="CTL previsto: intensidad del plan y ritmo real" data-pj-svg style="display:block;touch-action:pan-y">${a1.s}${banda}${marcas(H1,true)}${line('ctlPlan',a1.y,'var(--warn)')}${line('ctl',a1.y,'var(--acc)')}`;
  R.rows.forEach(r=>{if(r.obj!=null)s1+=`<circle cx="${xd(addD(r.b.start,-1)).toFixed(1)}" cy="${a1.y(r.obj).toFixed(1)}" r="4.5" fill="none" stroke-width="2" style="stroke:var(--ink)"/>`});
  s1+=`<line class="pjcur" x1="0" x2="0" y1="0" y2="${H1}" style="stroke:var(--ink);opacity:0"/></svg>`;
  const s2=`<p class="note" style="margin:8px 0 0">TSB · ritmo real</p><svg viewBox="0 0 ${W} ${H2}" width="100%" role="img" aria-label="TSB previsto con el ritmo real" data-pj-svg style="display:block;touch-action:pan-y">${a2.s}${marcas(H2,false)}${line('tsb',a2.y,'var(--ink)')}<line class="pjcur" x1="0" x2="0" y1="0" y2="${H2}" style="stroke:var(--ink);opacity:0"/></svg>`;
  return{svg:s1+s2,P,x,Ntot,t0,W,L,Rm};
 }

 /* ---------- tarjeta ---------- */
 const IP='border:0;border-radius:12px;background:var(--soft);padding:8px 10px;font:inherit;color:inherit;width:100%;box-sizing:border-box';
 const CHIP='background:transparent;box-shadow:inset 0 0 0 1px var(--bar);color:inherit';
 const cel=(l,v)=>`<div><small class="mono" style="color:var(--mute);display:block">${l}</small><b>${v}</b></div>`;
 function rrTexto(G){
  const r=G.rr;
  if(G.P.tphReal!=null)return 'valor manual';
  if(r.v==null)return 'sin salidas con TSS: se usa la del plan';
  if(r.previa)return `provisional: FTP cambiado el ${DL(r.cambio.d)} y aún sin salidas posteriores; se mantiene la media anterior`;
  if(r.cambio)return `${r.prov?'provisional: ':''}${r.n} salida${r.n===1?'':'s'} desde el cambio de FTP del ${DL(r.cambio.d)}`;
  return `media de ${r.n} salidas de los últimos 56 días`;
 }
 const filaSalida=(G,R)=>R.rows.find(r=>G.goal&&r.b.id===G.goal.id)||R.rows[R.rows.length-1];
 function cardHtml(G,R,C){
  const goalTxt=G.goal?esc(G.goal.name)+' · '+DL(G.goal.start):DL(G.endGoal)+' (sin prueba A registrada)';
  const rowsHtml=R.rows.map(r=>{
   const b=r.b,st=r.st;
   return `<div style="border-top:1px solid var(--bar);padding:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b><span class="pr p${esc(b.priority)}" style="margin-right:6px">${esc(b.priority)}</span>${esc(b.name)}</b><small class="mono" style="color:var(--mute);white-space:nowrap">${DL(b.start)} · ${diffD(b.start,G.today)} d</small></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;font-size:.84rem">${cel('CTL · plan',st?F(st.ctlPlan):'—')}${cel('CTL · ritmo real',st?F(st.ctl):'—')}${cel('TSB · ritmo real',st?SG(st.tsb):'—')}<label style="display:block"><small class="mono" style="color:var(--mute);display:block">CTL objetivo</small><input type="number" inputmode="decimal" min="0" step="0.5" data-pj-obj="${esc(b.id)}" value="${r.obj!=null?r.obj:''}" placeholder="—" style="${IP}" aria-label="CTL objetivo de ${esc(b.name)}"></label></div></div>`}).join('');
  const goalRow=filaSalida(G,R);
  const kp=goalRow&&goalRow.st?`<div class="kpis"><div class="kpi"><small>CTL a la salida · plan</small><b>${F(goalRow.st.ctlPlan)}</b><br><i>${F(R.P.tphPlan)} TSS/h</i></div><div class="kpi"><small>CTL a la salida · ritmo real</small><b>${F(goalRow.st.ctl)}</b><br><i>${F(R.P.tphReal)} TSS/h${G.rr.prov&&G.P.tphReal==null?' · provisional':''}</i></div></div><p class="note" style="margin:6px 0 0">Hoy ${F(G.ctl0)} (dato del ${DL(G.baseDate)}).</p>`:'';
  const cs=ciclos(G),txtC=cs.map(c=>`C${c.n} ${DL(c.start)} · ${c.estado}`).join(' · ');
  const inp=(k,l,val,ph,step)=>`<label>${l}<input type="number" inputmode="decimal" min="0" step="${step}" data-pj-p="${k}" value="${val!=null?val:''}" placeholder="${ph}" style="${IP}"></label>`;
  const sup=`<details data-pj-det${OPEN.sup?' open':''} style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Supuestos (ciclos sin crear)</summary>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
   ${inp('h1','Horas/sem de carga '+(G.corte?'hasta el '+DL(G.corte):'en base'),G.P.h1,DEF.h1,'0.5')}${inp('h2','Horas/sem de carga '+(G.corte?'desde el '+DL(addD(G.corte,1)):'en desarrollo'),G.P.h2,DEF.h2,'0.5')}
   ${inp('tphPlan','TSS/h del plan',G.P.tphPlan,'auto: '+F(G.tPlan.v),'0.5')}${inp('tphReal','TSS/h real',G.P.tphReal,'auto: '+F(G.rr.v!=null?G.rr.v:G.tPlan.v),'0.5')}
   ${inp('otras','Fuerza y otras (TSS/sem)',G.P.otras!=null?Math.round(G.P.otras):null,'auto: '+F(G.otrasAuto,0),'5')}${inp('deload','Descarga (% de carga)',G.P.deload,DEF.deload,'5')}
   ${inp('taper','Puesta a punto (%)',G.P.taper,DEF.taper,'5')}</div>
   <p class="note">Un día sin sesión y sin nota de descanso usa el supuesto, también dentro de un ciclo a medias.</p>
   <p class="note">TSS/h del plan: ${G.P.tphPlan!=null?'valor manual':G.tPlan.n?'media de '+G.tPlan.n+' sesiones de bici de Intervals':'referencia por defecto'}. TSS/h real: ${rrTexto(G)}. Deja un campo vacío para volver al valor automático.</p>
   <button type="button" class="btn" data-pj-reset style="margin-top:8px">Restablecer supuestos</button></details>`;
  const B=G.banda,bInp=(k,l)=>`<label style="display:block"><small class="mono" style="color:var(--mute);display:block">${l}</small><input type="number" inputmode="decimal" min="0" step="0.5" data-pj-banda-v="${k}" data-pj-goal="${esc(G.goal?G.goal.id:'')}" value="${B&&B[k]!=null?B[k]:''}" placeholder="—" style="${IP}"></label>`;
  const bandaHtml=B?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${bInp('lo','Banda CTL · desde')}${bInp('hi','Banda CTL · hasta')}</div>`:'';
  const bandaTxt=B&&B.ok?`Banda: CTL ${F(B.lo,0)}–${F(B.hi,0)} del ${DL(B.a)} al ${DL(B.b)}, solo como referencia. `:'';
  return `<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap"><div><h2 style="margin:0">Proyección hasta ${esc(DL(G.endGoal))}</h2><p class="note" style="margin:4px 0 0">Hasta la salida de ${goalTxt}.</p></div><span class="chip">Hipótesis</span></div>
   ${kp}<div id="pjro" class="ro" style="margin-top:10px">Toca la gráfica para ver los valores de un día</div><div id="pjch">${C.svg}</div>
   <div class="chips" style="margin-top:8px"><span class="chip" style="background:var(--acc);color:var(--onacc)">Ritmo real</span><span class="chip" style="background:var(--warn);color:#fff">Intensidad del plan</span><span class="chip" style="${CHIP}">— realizado</span><span class="chip" style="${CHIP}">- - planificado</span><span class="chip" style="${CHIP}">··· supuesto</span></div>
   ${bandaHtml}<p class="note">${esc(bandaTxt)}Las pruebas cuentan dentro de las horas de su semana, sin carga aparte. ${txtC?'Ciclos: '+esc(txtC)+'.':''}</p>
   <h2 style="margin-top:14px">Por prueba · a la salida</h2>${rowsHtml||'<p class="note">No hay pruebas registradas entre hoy y la prueba A.</p>'}
   ${G.raw?'':'<p class="note">Sin datos/calendario.json: solo se ven las sesiones futuras ya cargadas y no se puede leer el FTP de cada salida.</p>'}${sup}${snapsHtml(G)}
   <p class="note">Modelo de 42 y 7 días, como Intervals.icu. El CTL mide carga, no forma.</p></div>`;
 }

 /* ---------- fotos de la proyección ---------- */
 const SNAP_MAX=12,SNAP_FRESH=7,r1=x=>Math.round(x*10)/10;
 const getSnaps=()=>((UP&&UP.proj&&Array.isArray(UP.proj.snaps))?UP.proj.snaps:[]);
 function makeSnap(G,R,why,cycle){
  const out=R.out,last=R.rows.length?R.rows[R.rows.length-1]:null;
  return{v:2,id:G.today+'|'+(cycle?cycle.end:'m'+Date.now()),taken:G.today,at:Date.now(),why,cycle:cycle?{start:cycle.start,end:cycle.end}:null,
   base:G.baseDate,ctl0:r1(G.ctl0),atl0:r1(G.atl0),sup:R.supStart,
   p:{h1:R.P.h1,h2:R.P.h2,tphPlan:r1(R.P.tphPlan),tphReal:r1(R.P.tphReal),otras:Math.round(R.P.otras),deload:R.P.deload,taper:R.P.taper},
   goal:G.goal?{id:G.goal.id,name:G.goal.name,date:G.goal.start}:null,d0:out.length?out[0].d:addD(G.baseDate,1),
   c:out.map(o=>r1(o.ctl)),c2:out.map(o=>r1(o.ctlPlan)),a:out.map(o=>r1(o.atl)),l:out.map(o=>Math.round(o.load)),
   rows:R.rows.filter(r=>r.st).map(r=>({n:r.b.name,pr:r.b.priority,d:r.b.start,c:r1(r.st.ctl),t:r1(r.st.tsb)})),exit:last&&last.st?{d:last.b.start,c:r1(last.st.ctl),p:r1(last.st.ctlPlan),t:r1(last.st.tsb)}:null};
 }
 function addSnap(snap){
  const pr=ensureProj();pr.snaps=Array.isArray(pr.snaps)?pr.snaps:[];
  pr.snaps.push(snap);pr.snaps.sort((x,y)=>(x.at||0)-(y.at||0));
  while(pr.snaps.length>SNAP_MAX)pr.snaps.shift();
  persist();
 }
 function closedCycles(G){
  const out=[];
  try{const P=window.AFFP;if(P&&typeof P.getState==='function'){const st=P.getState()||{};
   [st.previousCycle,st.generated].forEach(c=>{if(c&&isISO(c.start)&&isISO(c.end)&&c.end<G.today&&!out.some(x=>x.end===c.end))out.push({start:c.start,end:c.end})})}}catch(e){}
  return out;
 }
 /* Foto automática: solo del ciclo cerrado más reciente, si terminó hace ≤ 7 días y los datos están al día. */
 function maybeAuto(G,R){
  if(G.gap>1||!G.hasCal||(!G.raw&&!intentado))return null;
  const pr=ensureProj(),seen=Array.isArray(pr.snapSeen)?pr.snapSeen:[],have=new Set(seen.concat(getSnaps().map(s=>s.cycle&&s.cycle.end).filter(Boolean)));
  const c=closedCycles(G).sort((x,y)=>x.end<y.end?1:-1)[0];
  if(!c||have.has(c.end)||c.end<addD(G.today,-SNAP_FRESH))return null;
  const s=makeSnap(G,R,'ciclo',c);pr.snapSeen=seen.concat(c.end).slice(-24);addSnap(s);return s;
 }
 function compare(G,snap){
  if(!snap||!Array.isArray(snap.c)||!snap.c.length)return null;
  const yest=addD(G.today,-1),lim=G.lastFit<yest?G.lastFit:yest,from0=snap.taken>snap.d0?snap.taken:snap.d0;
  if(lim<from0)return null;
  let cnt=0,sumAbs=0,last=null,lp=0,lr=0,from=null;
  for(let i=0;i<snap.c.length;i++){
   const d=addD(snap.d0,i);if(d>lim)break;if(d<from0)continue;
   const idx=Math.round((uOf(d)-FD0)/DAY),rc=FIT.ctl[idx],ra=FIT.atl[idx];
   lp+=snap.l[i]||0;lr+=G.actual[d]||0;
   if(!isFinite(rc)||!isFinite(ra))continue;
   cnt++;sumAbs+=Math.abs(rc-snap.c[i]);if(!from)from=d;last={d,cp:snap.c[i],c2:snap.c2?snap.c2[i]:null,cr:+rc};
  }
  if(!cnt)return null;
  return{n:cnt,from,to:last.d,last,mae:sumAbs/cnt,loadPred:lp,loadReal:lr};
 }
 function snapsHtml(G){
  const S=getSnaps().slice().sort((x,y)=>(y.at||0)-(x.at||0));
  const body=S.map(s=>{
   const c=compare(G,s),why=s.why==='ciclo'&&s.cycle?'cierre de ciclo '+DL(s.cycle.start)+' – '+DL(s.cycle.end):'guardada a mano';
   const armed=ARMED===s.id,v2=s.v===2;
   const sup=v2?`${F(s.p.h1)} / ${F(s.p.h2)} h · ${F(s.p.tphPlan)} y ${F(s.p.tphReal)} TSS/h`:`media supuesta ${F(s.p&&s.p.avg,0)} TSS/sem`;
   const ex=s.exit?` · salida ${DL(s.exit.d)}: CTL ${v2?F(s.exit.p)+' (plan) y '+F(s.exit.c)+' (ritmo real)':F(s.exit.c)}`:'';
   const cm=c?`Hasta el ${esc(DL(c.to))} (${c.n} d): CTL previsto <b>${F(c.last.cp)}</b>${c.last.c2!=null?' (plan '+F(c.last.c2)+')':''} · real <b>${F(c.last.cr)}</b>. Carga prevista ${F(c.loadPred,0)} TSS · real ${F(c.loadReal,0)} TSS.`:'Aún no hay días reales posteriores para comparar.';
   return `<div style="border-top:1px solid var(--bar);padding:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>Foto del ${esc(DLY(s.taken))}</b><button type="button" data-pj-del="${esc(s.id)}" style="border:0;background:none;color:var(--mute);font:inherit;font-size:.78rem;cursor:pointer;padding:2px 0">${armed?'¿Seguro? Toca otra vez':'Borrar'}</button></div>
    <div class="note" style="margin:2px 0 0">${esc(why)} · ${esc(sup)}${esc(ex)}.</div><div class="note" style="margin:4px 0 0">${cm}</div></div>`}).join('');
  return `<details data-pj-det2${OPEN.snaps?' open':''} style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Fotos de la proyección (${S.length})</summary>
   <p class="note">Una foto guarda las dos líneas tal y como estaban ese día. Se guarda sola al cerrarse un ciclo del Planificador o a mano. Se conservan las ${SNAP_MAX} últimas.</p>
   <button type="button" class="btn" data-pj-snap style="margin:4px 0 6px">Guardar foto ahora</button>${body||'<p class="note">Todavía no hay fotos.</p>'}</details>`;
 }

 /* ---------- montaje ---------- */
 let LAST=null;
 function render(root){
  let html;
  try{
   const G=gather();
   if(G.err){html=`<div class="card" style="margin-top:12px"><h2 style="margin:0">Proyección de CTL</h2><p class="note">${esc(G.err)}</p></div>`;LAST=null}
   else if(G.last<=G.baseDate){html=`<div class="card" style="margin-top:12px"><h2 style="margin:0">Proyección de CTL</h2><p class="note">La prueba A (${esc(DL(G.endGoal))}) ya está encima: no queda tramo que proyectar.</p></div>`;LAST=null}
   else{const R=run(G);try{maybeAuto(G,R)}catch(e){console.error('aff-proyeccion',e)}const C=chartHtml(G,R);html=cardHtml(G,R,C);LAST={G,R,C}}
  }catch(e){console.error('aff-proyeccion',e);html='';LAST=null}
  root.innerHTML=html;
  root.querySelectorAll('[data-pj-svg]').forEach(sv=>{const mv=e=>{if(!LAST||!LAST.C||!LAST.C.P)return;const C=LAST.C,r=sv.getBoundingClientRect();if(!r.width)return;
   const i=Math.round(((e.clientX-r.left)/r.width*C.W-C.L)/(C.W-C.L-C.Rm)*(C.Ntot-1)),q=C.P.find(z=>z.i===i);if(!q)return;
   root.querySelectorAll('.pjcur').forEach(l=>{const xx=C.x(i);l.setAttribute('x1',xx);l.setAttribute('x2',xx);l.style.opacity=1});
   const ro=root.querySelector('#pjro');if(ro)ro.innerHTML=`<b>${esc(DL(q.d))}</b> · ${SRC[q.src]} · CTL plan ${F(q.ctlPlan)} · ritmo real ${F(q.ctl)} · TSB ${SG(q.tsb)} · carga ${F(q.loadPlan,0)} / ${F(q.load,0)}`};
   sv.addEventListener('pointermove',mv);sv.addEventListener('pointerdown',mv)});
 }
 /* El re-render se aplaza: 'change' se dispara durante el blur del campo y sustituir el DOM en ese momento da error en Chrome. */
 function later(root){if(root._pjT)return;root._pjT=setTimeout(()=>{root._pjT=0;render(root)},0)}
 function wire(root){
  root.addEventListener('change',e=>{
   const o=e.target.closest('[data-pj-obj]'),q=e.target.closest('[data-pj-p]'),bv=e.target.closest('[data-pj-banda-v]');
   if(bv){const pr=ensureProj(),id=bv.dataset.pjGoal,cur=LAST&&LAST.G.banda||{};pr.banda=pr.banda||{};const s=pr.banda[id]||{lo:cur.lo,hi:cur.hi};s[bv.dataset.pjBandaV]=numOrNull(bv.value);pr.banda[id]=s;persist();later(root);return}
   if(o){const pr=ensureProj(),v=numOrNull(o.value);if(v==null||v<0)delete pr.obj[o.dataset.pjObj];else pr.obj[o.dataset.pjObj]=v;persist();later(root)}
   else if(q){const pr=ensureProj(),v=numOrNull(q.value),k=q.dataset.pjP;if(v==null||v<0||(v===0&&(k==='tphPlan'||k==='tphReal')))delete pr.p[k];else pr.p[k]=v;persist();later(root)}
  });
  root.addEventListener('click',e=>{
   if(e.target.closest('[data-pj-reset]')){const pr=ensureProj();pr.p={};persist();later(root);return}
   if(e.target.closest('[data-pj-snap]')){if(LAST){addSnap(makeSnap(LAST.G,LAST.R,'manual',null));OPEN.snaps=true;later(root)}return}
   const d=e.target.closest('[data-pj-del]');
   if(d){const id=d.dataset.pjDel;
    if(ARMED===id){const pr=ensureProj();pr.snaps=(pr.snaps||[]).filter(x=>x.id!==id);ARMED=null;persist()}
    else{ARMED=id;setTimeout(()=>{if(ARMED===id){ARMED=null;later(root)}},4000)}
    later(root)}
  });
  root.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches){if(t.matches('[data-pj-det]'))OPEN.sup=t.open;else if(t.matches('[data-pj-det2]'))OPEN.snaps=t.open}},true);
 }
 function mount(){
  const host=document.getElementById('cyc');if(!host)return;
  const old=document.getElementById('pjRoot');if(old)old.remove();
  const root=document.createElement('div');root.id='pjRoot';
  const ch=document.getElementById('ch'),card=ch&&ch.closest?ch.closest('.card'):null;
  if(card&&card.parentNode)card.insertAdjacentElement('afterend',root);else host.appendChild(root);
  wire(root);render(root);
 }
 try{
  const orig=window.cycles;
  if(typeof orig!=='function')return;
  window.cycles=function(){const r=orig.apply(this,arguments);try{mount()}catch(e){console.error('aff-proyeccion',e)}return r};
  const needWeekly=(ctl0,target,T)=>{if(!(T>0))return null;const q=Math.pow(QC,T);return 7*(target-ctl0*q)/(1-q)};
  window.AFFPROY={version:'v197',salida:()=>{if(!LAST)return null;const r=filaSalida(LAST.G,LAST.R);return r&&r.st?{nombre:r.b.name,fecha:r.b.start,plan:r.st.ctlPlan,real:r.st.ctl}:null},getBanda,project,ritmoReal,semanaCiclo,ciclos,needWeekly,gather,run,makeSnap,addSnap,compare,maybeAuto,closedCycles,cargar,constants:{KC,KA},addD,diffD,localISO,mount};
  mount();
  cargar();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-pedidoAt>12e4)cargar()});
 }catch(e){console.error('aff-proyeccion',e)}
})();
