/* v89 · Ajuste 1.1 · Proyección de CTL/ATL/TSB hasta la primera prueba A, con CTL objetivo por prueba.
   Módulo independiente: no modifica aff-core.js. Envuelve cycles() (pestaña Temporada) y añade una tarjeta debajo de «Evolución de la forma».
   Se recalcula sola cada vez que la web se refresca (cargas de Temporada y Calendario, cambios en Pruebas).

   Modelo (el mismo que Intervals.icu, verificado contra 71 días de tus CTL/ATL diarios):
     CTL(t) = CTL(t-1) + (carga(t) − CTL(t-1)) · (1 − e^(−1/42))      ATL igual con 7 días      TSB = CTL − ATL del mismo día.
   Carga de cada día futuro, por capas:
     real     días cerrados sin CTL/ATL en el archivo: TSS de las actividades realizadas.
     plan     sesiones planificadas del archivo de Calendario (TSS de Intervals; si falta, IF²·horas·100; fuerza sin TSS: ritmo medio de tus sesiones de fuerza).
     supuesto desde el día siguiente al último planificado: TSS semanal medio editable, patrón 3:1 (semana 4 = descarga), crecimiento por ciclo
              y puesta a punto en los 7 días previos a la prueba A. Es una HIPÓTESIS, no una medición.
   Pruebas B/C con duración prevista: TSS = horas · IF² · 100 (IF editable). Sin duración no se suma nada.
   Los valores editables se guardan en UP.proj (junto a las pruebas).
   Fase 2 · Fotos de la proyección: al cerrarse un ciclo del Planificador (o con el botón «Guardar foto ahora») se guarda la proyección completa
   (CTL, ATL y carga previstos día a día) en UP.proj.snaps (máx. 12). Cuando hay días reales posteriores se compara lo previsto con lo real:
   desviación del CTL/ATL y carga prevista frente a carga real, para comprobar si los supuestos se cumplen. */
(function(){
 'use strict';
 const DAY=864e5,KC=1-Math.exp(-1/42),KA=1-Math.exp(-1/7),QC=Math.exp(-1/42),FALLBACK_END='2027-07-19',WIN=28;
 const DEF={avg:null,growth:0,deload:65,taper:60,ifEv:0.75};
 const p2=n=>String(n).padStart(2,'0');
 const isoOf=u=>new Date(u).toISOString().slice(0,10);
 const uOf=s=>Date.parse(s+'T00:00:00Z');
 const addD=(s,n)=>isoOf(uOf(s)+n*DAY);
 const diffD=(a,b)=>Math.round((uOf(a)-uOf(b))/DAY);
 const localISO=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
 const isNum=v=>typeof v==='number'&&isFinite(v);
 const numOrNull=v=>(v===null||v===undefined||v==='')?null:(isFinite(+v)?+v:null);
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});
 const SG=(x,d)=>x==null||!isFinite(x)?'—':(x>0?'+':'')+F(x,d);
 const DL=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
 const DLY=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const maxISO=(a,b)=>!a?b:!b?a:(a>b?a:b);

 /* ---------- motor (funciones puras; se exponen para pruebas) ---------- */
 function step(s,load){return{ctl:s.ctl+(load-s.ctl)*KC,atl:s.atl+(load-s.atl)*KA}}
 /* I: baseDate, ctl0, atl0 (cierre de baseDate), today, last (último día simulado), actual{}, planned{}, planEnd|null,
       events{fecha:tss}, p{avg,growth,deload,taper,ifEv}, taper:{from,to}|null */
 function project(I){
  const out=[],p=I.p,dl=Math.max(0,p.deload)/100,tp=Math.max(0,p.taper)/100,g=(+p.growth||0)/100,avg=+p.avg||0;
  const supStart=addD(maxISO(I.today,I.planEnd||null),1);
  let s={ctl:I.ctl0,atl:I.atl0};
  for(let d=addD(I.baseDate,1);d<=I.last;d=addD(d,1)){
   let load,src;
   if(d<I.today){load=I.actual[d]||0;src='real'}
   else if(d===I.today){const a=I.actual[d]||0,q=I.planned[d]||0;load=Math.max(a,q);src=q>a?'plan':'real'}
   else if(I.planEnd&&d<=I.planEnd){load=I.planned[d]||0;src='plan'}
   else{
    const k=diffD(d,supStart),b=Math.floor(k/WIN),w=Math.floor((k%WIN)/7),lvl=avg*4/(3+dl)*Math.pow(1+g,b),weekly=w<3?lvl:lvl*dl;
    load=weekly/7;src='sup';
    if(I.taper&&d>=I.taper.from&&d<=I.taper.to)load*=tp;
   }
   const ev=I.events&&I.events[d]!=null;
   if(ev)load=src==='sup'?I.events[d]:load+I.events[d];
   s=step(s,load);
   out.push({d,load,src,ev,ctl:s.ctl,atl:s.atl,tsb:s.ctl-s.atl});
  }
  return out;
 }
 /* TSS semanal constante que lleva el CTL de ctl0 a target tras T días (T días de carga). Puede ser ≤ 0. */
 function needWeekly(ctl0,target,T){if(!(T>0))return null;const q=Math.pow(QC,T);return 7*(target-ctl0*q)/(1-q)}

 /* ---------- estado editable ---------- */
 const OPEN={sup:false,snaps:false};let ARMED=null;
 const getP=()=>{const q=(UP&&UP.proj&&UP.proj.p)||{};return{avg:numOrNull(q.avg),growth:numOrNull(q.growth)==null?DEF.growth:+q.growth,deload:numOrNull(q.deload)==null?DEF.deload:+q.deload,taper:numOrNull(q.taper)==null?DEF.taper:+q.taper,ifEv:numOrNull(q.ifEv)==null?DEF.ifEv:+q.ifEv}};
 const getObj=id=>{const o=UP&&UP.proj&&UP.proj.obj;return o?numOrNull(o[id]):null};
 function ensureProj(){UP.proj=UP.proj||{};UP.proj.obj=UP.proj.obj||{};UP.proj.p=UP.proj.p||{};return UP.proj}
 const persist=()=>{try{if(typeof saveUP==='function')saveUP()}catch(e){console.error('aff-proyeccion',e)}};

 /* ---------- lectura de los datos de la web ---------- */
 function blocksNow(){
  try{if(typeof eventCompetitionBlocks==='function')return eventCompetitionBlocks()}catch(e){console.error('aff-proyeccion',e)}
  try{return (Array.isArray(EV)?EV:[]).filter(e=>Array.isArray(e)&&/^\d{4}-\d{2}-\d{2}$/.test(e[1])).map(e=>({id:'ev-'+e[1]+e[0],name:e[0],priority:e[3]||'C',start:e[1],end:e[1],stages:[e]}))}catch(e){return[]}
 }
 function gather(){
  if(typeof UP==='undefined'||typeof FIT==='undefined'||typeof FD0==='undefined')return{err:'Faltan los datos de la web (UP/FIT).'};
  const today=localISO(),n=FIT&&FIT.ctl?FIT.ctl.length:0;
  if(!n)return{err:'Todavía no hay CTL/ATL cargados. Carga el archivo de Temporada.'};
  const idxToday=Math.round((uOf(today)-FD0)/DAY),bi=Math.min(n-1,idxToday-1);
  if(bi<0)return{err:'Los datos de CTL/ATL empiezan después de ayer.'};
  const ctl0=+FIT.ctl[bi],atl0=+FIT.atl[bi];
  if(!isFinite(ctl0)||!isFinite(atl0))return{err:'CTL/ATL no válidos en el último día cerrado.'};
  const baseDate=isoOf(FD0+bi*DAY),lastFit=isoOf(FD0+(n-1)*DAY),gap=idxToday-1-bi;
  const cal=UP.cal||null,actual={},fr={s:0,t:0,n:0};
  if(cal&&Array.isArray(cal.act)){
   cal.act.forEach(a=>{if(!a||!a.d||a.tss==null||!isFinite(+a.tss))return;actual[a.d]=(actual[a.d]||0)+ +a.tss;
    if(String(a.ty||'').toLowerCase()==='fuerza'&&isNum(+a.s)&&+a.s>0&&+a.tss>0){fr.s+=+a.s/3600;fr.t+=+a.tss;fr.n++}})
  }else if(typeof RD!=='undefined'&&Array.isArray(RD)){RD.forEach(r=>{if(r&&r[0]&&isFinite(+r[4]))actual[r[0]]=(actual[r[0]]||0)+ +r[4]})}
  const rate=fr.n>=2&&fr.s>0?fr.t/fr.s:null;
  const planned={},plan=cal&&Array.isArray(cal.plan)?cal.plan:[];let planEnd=null,nEst=0,nNo=0,planTss=0,planFrom=null;
  plan.forEach(a=>{if(!a||!a.d)return;if(!planEnd||a.d>planEnd)planEnd=a.d;
   let t=numOrNull(a.tss);const s=numOrNull(a.s),iff=numOrNull(a.iff);
   if(t==null){if(iff!=null&&s!=null&&s>0){t=s/3600*iff*iff*100;nEst++}else if(s!=null&&s>0&&rate!=null){t=s/3600*rate;nEst++}else{t=0;nNo++}}
   planned[a.d]=(planned[a.d]||0)+t;if(a.d>=today){planTss+=t;if(!planFrom||a.d<planFrom)planFrom=a.d}});
  /* media real de los últimos 28 días cerrados */
  const s0=typeof SEASON0!=='undefined'?SEASON0:'2026-11-09',from=maxISO(addD(today,-WIN),s0),days=Math.max(0,diffD(today,from));
  let avgReal=null,avgSrc='';
  if(days>=7&&(cal||typeof RD!=='undefined')){let sum=0;for(let d=from;d<today;d=addD(d,1))sum+=actual[d]||0;if(sum>0){avgReal=sum/(days/7);avgSrc='real'}}
  const avgFallback=ctl0*7;
  /* pruebas */
  const blocks=blocksNow().filter(b=>b&&b.start),aBlocks=blocks.filter(b=>b.priority==='A'&&b.start>today).sort((x,y)=>x.start<y.start?-1:1),goal=aBlocks[0]||null;
  const endGoal=goal?goal.start:FALLBACK_END,last=addD(endGoal,-1);
  const P=getP(),events={},noDur=[];
  blocks.forEach(b=>{if(b.priority==='A')return;(b.stages||[]).forEach(e=>{const dt=e[1];if(!dt||dt<=today||dt>=endGoal)return;
   let h=0;try{const k=typeof competitionEventKey==='function'?competitionEventKey(e):null;h=+(((UP.eventDetails||{})[k]||{}).durationHours)||0}catch(x){}
   if(h>0)events[dt]=(events[dt]||0)+h*P.ifEv*P.ifEv*100;else noDur.push({d:dt,n:e[0]})})});
  /* fila de histórico para la gráfica */
  const hist=[];for(let i=Math.max(0,bi-(WIN-1));i<=bi;i++)hist.push({d:isoOf(FD0+i*DAY),ctl:+FIT.ctl[i],atl:+FIT.atl[i]});
  const rows=blocks.filter(b=>b.start>today&&b.start<=endGoal).sort((x,y)=>x.start<y.start?-1:1);
  return{today,baseDate,lastFit,gap,ctl0,atl0,actual,planned,planEnd,planFrom,planTss,nEst,nNo,rate,avgReal,avgFallback,avgSrc,endGoal,last,goal,events,noDur,hist,rows,P,hasCal:!!cal,
   taper:goal?{from:addD(goal.start,-7),to:addD(goal.start,-1)}:null,nPlan:plan.filter(a=>a&&a.d>=today).length};
 }
 function run(G){
  const P=Object.assign({},G.P),avg=P.avg!=null?P.avg:(G.avgReal!=null?G.avgReal:G.avgFallback);
  P.avg=avg;
  const out=G.last>G.baseDate?project({baseDate:G.baseDate,ctl0:G.ctl0,atl0:G.atl0,today:G.today,last:G.last,actual:G.actual,planned:G.planned,planEnd:G.planEnd,events:G.events,p:P,taper:G.taper}):[];
  const at=d=>{if(d<=G.baseDate)return{ctl:G.ctl0,atl:G.atl0,tsb:G.ctl0-G.atl0};const q=out.find(o=>o.d===d);return q?{ctl:q.ctl,atl:q.atl,tsb:q.tsb}:null};
  const rows=G.rows.map(b=>{const st=at(addD(b.start,-1)),T=diffD(addD(b.start,-1),G.baseDate),obj=getObj(b.id);
   let prevW=null;if(T>0){let sum=0;out.forEach(o=>{if(o.d<b.start)sum+=o.load});prevW=sum/(T/7)}
   const need=obj!=null?needWeekly(G.ctl0,obj,T):null;
   return{b,st,T,obj,need,prevW,rise:obj!=null&&T>0?(obj-G.ctl0)/(T/7):null}});
  return{out,rows,avgUsed:avg,P,supStart:addD(maxISO(G.today,G.planEnd||null),1)};
 }

 /* ---------- gráfica ---------- */
 const STY={hist:'',real:'',plan:' stroke-dasharray="5 3"',sup:' stroke-dasharray="1.5 3.5" stroke-linecap="round"'};
 const SRC={hist:'real',real:'real',plan:'plan de Intervals',sup:'supuesto'};
 function segments(P,key,x,y){
  const segs=[];let cur=null;
  P.forEach((q,i)=>{const k=q.src==='real'?'hist':q.src;if(!cur||cur.k!==k){cur={k,pts:[]};if(i>0)cur.pts.push(P[i-1]);segs.push(cur)}cur.pts.push(q)});
  return segs.map(sg=>({k:sg.k,d:sg.pts.map((q,j)=>(j?'L':'M')+x(q.i).toFixed(1)+' '+y(q[key]).toFixed(1)).join('')}));
 }
 function chartHtml(G,R){
  const P=[];G.hist.forEach((h,i)=>P.push({i,d:h.d,ctl:h.ctl,atl:h.atl,tsb:h.ctl-h.atl,src:'hist',load:G.actual[h.d]}));
  R.out.forEach(o=>P.push({i:P.length,d:o.d,ctl:o.ctl,atl:o.atl,tsb:o.tsb,src:o.src,load:o.load,ev:o.ev}));
  if(P.length<2)return{svg:'',P};
  const W=360,L=30,Rm=8,t0=P[0].d,Ntot=diffD(G.endGoal,t0)+1,x=i=>L+(W-L-Rm)*i/Math.max(1,Ntot-1),idxOf=d=>diffD(d,t0);
  const nice=(vals,pad)=>{const lo=Math.min(...vals),hi=Math.max(...vals),r=hi-lo,st=r>120?40:20;let a=Math.floor((lo-pad)/st)*st,b=Math.ceil((hi+pad)/st)*st;if(b<=a)b=a+st;return{a,b,st}};
  const mkAxes=(H,sc,zero)=>{const y=v=>8+(H-26)*(1-(v-sc.a)/(sc.b-sc.a));let s='';
   for(let t=sc.a;t<=sc.b+1e-9;t+=sc.st)s+=`<line x1="${L}" x2="${W-Rm}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" style="stroke:var(--line)"/><text x="${L-4}" y="${(y(t)+3).toFixed(1)}" text-anchor="end" font-size="9" style="fill:var(--mute)">${t}</text>`;
   if(zero&&sc.a<0&&sc.b>0)s+=`<line x1="${L}" x2="${W-Rm}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke-dasharray="3 3" style="stroke:var(--mute)"/>`;
   /* etiquetas de mes */
   for(let d=addD(t0,0);d<=G.endGoal;d=addD(d,1)){if(d.slice(8)==='01'){const xx=x(idxOf(d));s+=`<text x="${xx.toFixed(1)}" y="${H-4}" font-size="9" style="fill:var(--mute)">${new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{month:'short',timeZone:'UTC'})}</text>`}}
   return{y,s}};
  const ev=(H,lab)=>{let s='';R.rows.forEach(r=>{const xx=x(Math.min(Ntot-1,idxOf(r.b.start))).toFixed(1);s+=`<line x1="${xx}" x2="${xx}" y1="${lab?10:2}" y2="${H-16}" stroke-dasharray="1 3" style="stroke:var(--mute)"/>`;if(lab)s+=`<text x="${xx}" y="8" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--ink)">${esc(r.b.priority)}</text>`});
   const xh=x(idxOf(G.baseDate)).toFixed(1);s+=`<line x1="${xh}" x2="${xh}" y1="2" y2="${H-16}" stroke-dasharray="2 2" style="stroke:var(--acc);opacity:.6"/>`;return s};
  const H1=170,H2=120,sc1=nice(P.flatMap(q=>[q.ctl,q.atl]).concat(R.rows.filter(r=>r.obj!=null).map(r=>r.obj)),4),sc2=nice(P.map(q=>q.tsb),4),a1=mkAxes(H1,sc1,false),a2=mkAxes(H2,sc2,true);
  const line=(P,key,y,col)=>segments(P,key,x,y).map(sg=>`<path d="${sg.d}" fill="none" stroke-width="${sg.k==='sup'?2.2:1.8}" stroke-linejoin="round"${STY[sg.k]} style="stroke:${col}${sg.k==='sup'?';opacity:.85':''}"/>`).join('');
  let s1=`<svg viewBox="0 0 ${W} ${H1}" width="100%" role="img" aria-label="Proyección de CTL y ATL" data-pj-svg style="display:block;touch-action:pan-y">${a1.s}${ev(H1,true)}${line(P,'ctl',a1.y,'var(--acc)')}${line(P,'atl',a1.y,'var(--warn)')}`;
  R.rows.forEach(r=>{if(r.obj!=null){const xx=x(Math.min(Ntot-1,idxOf(addD(r.b.start,-1)))).toFixed(1);s1+=`<circle cx="${xx}" cy="${a1.y(r.obj).toFixed(1)}" r="4.5" fill="none" stroke-width="2" style="stroke:var(--hl)"/>`}});
  s1+=`<line class="pjcur" x1="0" x2="0" y1="0" y2="${H1}" style="stroke:var(--ink);opacity:0"/></svg>`;
  const s2=`<svg viewBox="0 0 ${W} ${H2}" width="100%" role="img" aria-label="Proyección de TSB" data-pj-svg style="display:block;touch-action:pan-y">${a2.s}${ev(H2,false)}${line(P,'tsb',a2.y,'var(--ink)')}<line class="pjcur" x1="0" x2="0" y1="0" y2="${H2}" style="stroke:var(--ink);opacity:0"/></svg>`;
  return{svg:s1+s2,P,x,Ntot,t0,W,L,Rm};
 }

 /* ---------- tarjeta ---------- */
 const IP='border:0;border-radius:12px;background:var(--soft);padding:8px 10px;font:inherit;color:inherit;width:100%;box-sizing:border-box';
 function cardHtml(G,R,C){
  const goalTxt=G.goal?esc(G.goal.name)+' · '+DL(G.goal.start):'19 jul (sin prueba A registrada)';
  const rowsHtml=R.rows.map(r=>{
   const b=r.b,st=r.st,diff=r.obj!=null&&st?st.ctl-r.obj:null,days=diffD(b.start,G.today);
   const needTxt=r.obj==null?'Fija un CTL objetivo para ver la carga necesaria.':
    (r.need!=null&&r.need<=0?'Con descanso el CTL ya baja hasta el objetivo.':`Necesario: <b>${F(r.need,0)}</b> TSS/sem de media${r.prevW!=null?` · previsto: <b>${F(r.prevW,0)}</b>`:''}${r.rise!=null?` · subida media ${SG(r.rise,1)} CTL/sem`:''}`);
   return `<div style="border-top:1px solid var(--bar);padding:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b><span class="pr p${esc(b.priority)}" style="margin-right:6px">${esc(b.priority)}</span>${esc(b.name)}</b><small class="mono" style="color:var(--mute);white-space:nowrap">${DL(b.start)} · ${days} d</small></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px;font-size:.84rem"><div><small class="mono" style="color:var(--mute);display:block">CTL previsto</small><b>${st?F(st.ctl,1):'—'}</b></div><div><small class="mono" style="color:var(--mute);display:block">TSB previsto</small><b>${st?SG(st.tsb,1):'—'}</b></div><label style="display:block"><small class="mono" style="color:var(--mute);display:block">CTL objetivo</small><input type="number" inputmode="decimal" min="0" step="0.5" data-pj-obj="${esc(b.id)}" value="${r.obj!=null?r.obj:''}" placeholder="—" style="${IP}" aria-label="CTL objetivo de ${esc(b.name)}"></label></div>
    <div class="note" style="margin:6px 0 0">${diff!=null?`Diferencia con el objetivo: <b style="color:${diff<0?'var(--coral)':'inherit'}">${SG(diff,1)}</b> (${diff<0?'por debajo':'por encima'}). `:''}${needTxt}</div></div>`}).join('');
  const goalRow=R.rows.find(r=>G.goal&&r.b.id===G.goal.id)||R.rows[R.rows.length-1];
  const kp=goalRow&&goalRow.st?`<div class="kpis"><div class="kpi"><small>CTL a la salida · ${esc(DL(goalRow.b.start))}</small><b>${F(goalRow.st.ctl,1)}</b><br><i>hoy ${F(G.ctl0,1)} (${DL(G.baseDate)})</i></div><div class="kpi"><small>TSB previsto</small><b>${SG(goalRow.st.tsb,1)}</b><br><i>ATL ${F(goalRow.st.atl,1)}</i></div></div>`:'';
  const lines=[];
  if(G.planEnd&&G.planEnd>=G.today)lines.push(`Plan de Intervals: ${G.nPlan} sesión${G.nPlan===1?'':'es'} hasta el ${DLY(G.planEnd)} (${F(G.planTss,0)} TSS). <b>Supuesto desde el ${DLY(R.supStart)}.</b>`);
  else lines.push(`No hay sesiones planificadas desde hoy en el archivo de Calendario: <b>todo lo que sigue es supuesto</b> desde el ${DLY(R.supStart)}.`);
  if(G.gap>0)lines.push(`Los datos de CTL/ATL llegan al ${DLY(G.baseDate)}; los ${G.gap} día${G.gap===1?'':'s'} posterior${G.gap===1?'':'es'} se completan con las actividades realizadas.`);
  if(G.nEst)lines.push(`${G.nEst} sesión${G.nEst===1?'':'es'} planificada${G.nEst===1?'':'s'} sin TSS en Intervals: se estiman (IF²·horas·100, o el ritmo medio de tus sesiones de fuerza${G.rate!=null?' ('+F(G.rate,0)+' TSS/h)':''}).`);
  if(G.nNo)lines.push(`${G.nNo} sesión${G.nNo===1?'':'es'} planificada${G.nEst===1?'':'s'} sin TSS ni duración: cuentan 0.`);
  if(G.noDur.length)lines.push(`Pruebas B/C sin duración prevista (no suman TSS): ${G.noDur.map(x=>esc(x.n)+' · '+DL(x.d)).join('; ')}. Añade la duración en Pruebas.`);
  if(!G.hasCal)lines.push('Sin archivo de Calendario: solo se conocen las salidas de bici; la media real puede quedar baja.');
  const P=R.P,ref=G.avgReal!=null?F(G.avgReal,0)+' TSS/sem (real, últimos 28 días cerrados)':F(G.avgFallback,0)+' TSS/sem (≈ CTL × 7; sin actividades suficientes)';
  const sup=`<details data-pj-det${OPEN.sup?' open':''} style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Supuestos de carga (tramo «supuesto»)</summary>
   <p class="note">Referencia: ${ref}. Con un TSS semanal constante X el CTL tiende a X/7. Todo esto es una hipótesis tuya, no una medición.</p>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
   <label>TSS semanal medio del ciclo (4 sem.)<input type="number" inputmode="decimal" min="0" step="10" data-pj-p="avg" value="${getP().avg!=null?getP().avg:''}" placeholder="auto: ${F(R.avgUsed,0)}" style="${IP}"></label>
   <label>Crecimiento por ciclo (%)<input type="number" inputmode="decimal" step="0.5" data-pj-p="growth" value="${P.growth}" style="${IP}"></label>
   <label>Semana de descarga (% de una semana de carga)<input type="number" inputmode="decimal" min="0" max="100" step="5" data-pj-p="deload" value="${P.deload}" style="${IP}"></label>
   <label>Puesta a punto: % de carga 7 días antes de la A<input type="number" inputmode="decimal" min="0" max="100" step="5" data-pj-p="taper" value="${P.taper}" style="${IP}"></label>
   <label>IF supuesto en pruebas B/C<input type="number" inputmode="decimal" min="0.4" max="1.1" step="0.01" data-pj-p="ifEv" value="${P.ifEv}" style="${IP}"></label></div>
   <p class="note">Patrón 3:1 a partir del primer día supuesto: tres semanas de carga y una de descarga; el reparto diario es uniforme (el ATL real será más irregular). El crecimiento se aplica de ciclo a ciclo (28 días). Valores por defecto: descarga 65 %, puesta a punto 60 %, IF 0,75, sin crecimiento.</p>
   <button type="button" class="btn" data-pj-reset style="margin-top:8px">Restablecer supuestos</button></details>`;
  return `<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap"><div><h2 style="margin:0">Proyección hasta ${esc(DL(G.endGoal))}</h2><p class="note" style="margin:4px 0 0">Hasta la salida de ${goalTxt}. Se recalcula con cada carga de archivos.</p></div><span class="chip">Hipótesis</span></div>
   ${kp}<div id="pjro" class="ro" style="margin-top:10px">Toca la gráfica para ver los valores de un día</div><div id="pjch">${C.svg}</div>
   <div class="chips" style="margin-top:8px"><span class="chip">CTL</span><span class="chip w">ATL</span><span class="chip" style="background:var(--line);color:var(--ink)">TSB</span><span class="chip" style="background:transparent;box-shadow:inset 0 0 0 1px var(--bar);color:inherit">— real</span><span class="chip" style="background:transparent;box-shadow:inset 0 0 0 1px var(--bar);color:inherit">- - plan</span><span class="chip" style="background:transparent;box-shadow:inset 0 0 0 1px var(--bar);color:inherit">··· supuesto</span></div>
   <p class="note">Línea continua: datos reales. Discontinua: sesiones planificadas en Intervals. Punteada: supuesto de carga. Círculo: CTL objetivo. Líneas verticales: pruebas (letra = prioridad); la marcada con «hoy» separa lo real de lo proyectado.</p>
   <h2 style="margin-top:14px">Por prueba · valores a la salida</h2>${rowsHtml||'<p class="note">No hay pruebas registradas entre hoy y la prueba A.</p>'}
   <p class="note">«A la salida» = cierre del día anterior a la prueba. El TSS necesario es la carga semanal constante que llevaría el CTL desde el último dato real hasta tu objetivo; es orientativo y no valida si es asumible.</p>
   ${lines.length?'<ul class="note" style="padding-left:18px;margin:6px 0">'+lines.map(x=>'<li>'+x+'</li>').join('')+'</ul>':''}${sup}${snapsHtml(G,R)}
   <p class="note">Modelo: mismas constantes que Intervals.icu (42 y 7 días, decaimiento exponencial). TSB = CTL − ATL del mismo día, como en el resto de la web.</p></div>`;
 }

 /* ---------- fotos de la proyección (fase 2) ---------- */
 const SNAP_MAX=12,SNAP_FRESH=7,r1=x=>Math.round(x*10)/10;
 const getSnaps=()=>((UP&&UP.proj&&Array.isArray(UP.proj.snaps))?UP.proj.snaps:[]);
 function makeSnap(G,R,why,cycle){
  const out=R.out,last=R.rows.length?R.rows[R.rows.length-1]:null;
  return{v:1,id:G.today+'|'+(cycle?cycle.end:'m'+Date.now()),taken:G.today,at:Date.now(),why,cycle:cycle?{start:cycle.start,end:cycle.end}:null,
   base:G.baseDate,ctl0:r1(G.ctl0),atl0:r1(G.atl0),planEnd:G.planEnd&&G.planEnd>=G.today?G.planEnd:null,sup:R.supStart,
   p:{avg:Math.round(R.avgUsed),growth:R.P.growth,deload:R.P.deload,taper:R.P.taper,ifEv:R.P.ifEv},
   goal:G.goal?{id:G.goal.id,name:G.goal.name,date:G.goal.start}:null,d0:out.length?out[0].d:addD(G.baseDate,1),
   c:out.map(o=>r1(o.ctl)),a:out.map(o=>r1(o.atl)),l:out.map(o=>Math.round(o.load)),
   rows:R.rows.filter(r=>r.st).map(r=>({n:r.b.name,pr:r.b.priority,d:r.b.start,c:r1(r.st.ctl),t:r1(r.st.tsb)})),exit:last&&last.st?{d:last.b.start,c:r1(last.st.ctl),t:r1(last.st.tsb)}:null};
 }
 function addSnap(snap){
  const pr=ensureProj();pr.snaps=Array.isArray(pr.snaps)?pr.snaps:[];
  pr.snaps.push(snap);pr.snaps.sort((x,y)=>(x.at||0)-(y.at||0));
  while(pr.snaps.length>SNAP_MAX)pr.snaps.shift();
  persist();
 }
 /* ciclos del Planificador ya cerrados (fin anterior a hoy) */
 function closedCycles(G){
  const out=[];
  try{const P=window.AFFP;if(P&&typeof P.getState==='function'){const st=P.getState()||{},iso=/^\d{4}-\d{2}-\d{2}$/;
   [st.previousCycle,st.generated].forEach(c=>{if(c&&iso.test(c.start||'')&&iso.test(c.end||'')&&c.end<G.today&&!out.some(x=>x.end===c.end))out.push({start:c.start,end:c.end})})}}catch(e){}
  return out;
 }
 /* Foto automática: solo del ciclo cerrado más reciente, si terminó hace ≤ 7 días y los datos están al día (si no, no sería «la proyección al cerrar el ciclo»). */
 function maybeAuto(G,R){
  if(G.gap>1||!G.hasCal)return null;
  const pr=ensureProj(),seen=Array.isArray(pr.snapSeen)?pr.snapSeen:[],have=new Set(seen.concat(getSnaps().map(s=>s.cycle&&s.cycle.end).filter(Boolean)));
  const c=closedCycles(G).sort((x,y)=>x.end<y.end?1:-1)[0];
  if(!c||have.has(c.end)||c.end<addD(G.today,-SNAP_FRESH))return null;
  const s=makeSnap(G,R,'ciclo',c);pr.snapSeen=seen.concat(c.end).slice(-24);addSnap(s);return s;
 }
 /* previsto frente a real en los días ya cerrados posteriores a la foto */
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
   cnt++;sumAbs+=Math.abs(rc-snap.c[i]);if(!from)from=d;last={d,cp:snap.c[i],cr:+rc,ap:snap.a[i],ar:+ra};
  }
  if(!cnt)return null;
  return{n:cnt,from,to:last.d,last,mae:sumAbs/cnt,loadPred:lp,loadReal:lr};
 }
 function snapsHtml(G,R){
  const S=getSnaps().slice().sort((x,y)=>(y.at||0)-(x.at||0)),cmp=S.map(s=>compare(G,s)),ok=cmp.filter(c=>c&&c.n>=7);
  const body=S.map((s,i)=>{
   const c=cmp[i],why=s.why==='ciclo'&&s.cycle?'cierre de ciclo '+DL(s.cycle.start)+' – '+DL(s.cycle.end):'guardada a mano';
   const armed=ARMED===s.id;
   let cm;
   if(!c)cm='<div class="note" style="margin:4px 0 0">Aún no hay días reales posteriores para comparar.</div>';
   else{const dc=c.last.cr-c.last.cp,da=c.last.ar-c.last.ap,dl=c.loadPred>0?(c.loadReal-c.loadPred)/c.loadPred*100:null;
    cm=`<div class="note" style="margin:4px 0 0">Comparado hasta el ${esc(DL(c.to))} (${c.n} día${c.n===1?'':'s'}): CTL previsto <b>${F(c.last.cp)}</b> · real <b>${F(c.last.cr)}</b> (${SG(dc)}) · ATL previsto ${F(c.last.ap)} · real ${F(c.last.ar)} (${SG(da)}). Desviación media del CTL: ±${F(c.mae)}.<br>Carga en ese periodo: prevista ${F(c.loadPred,0)} TSS · real ${F(c.loadReal,0)} TSS${dl!=null?' ('+SG(dl,0)+' %)':''}.</div>`}
   return `<div style="border-top:1px solid var(--bar);padding:10px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>Foto del ${esc(DLY(s.taken))}</b><button type="button" data-pj-del="${esc(s.id)}" style="border:0;background:none;color:${armed?'var(--coral)':'var(--mute)'};font:inherit;font-size:.78rem;cursor:pointer;padding:2px 0">${armed?'¿Seguro? Toca otra vez':'Borrar'}</button></div>
    <div class="note" style="margin:2px 0 0">${esc(why)} · datos reales hasta el ${esc(DL(s.base))}. ${s.planEnd?'Plan de Intervals hasta el '+esc(DL(s.planEnd))+'; supuesto desde el '+esc(DL(s.sup))+'.':'Todo supuesto desde el '+esc(DL(s.sup))+'.'} Media supuesta ${F(s.p.avg,0)} TSS/sem${s.exit?' · salida '+esc(DL(s.exit.d))+': CTL '+F(s.exit.c)+', TSB '+SG(s.exit.t):''}.</div>${cm}</div>`}).join('');
  const sum=ok.length?`<p class="note"><b>Desviación media del CTL en las fotos comparables (≥ 7 días): ±${F(ok.reduce((a,c)=>a+c.mae,0)/ok.length)} puntos</b> (${ok.length} foto${ok.length===1?'':'s'}).</p>`:'';
  return `<details data-pj-det2${OPEN.snaps?' open':''} style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Fotos de la proyección (${S.length})</summary>
   <p class="note">Una foto guarda la proyección completa tal y como estaba ese día. Se guarda sola cuando se cierra un ciclo del Planificador (si los datos están al día y el ciclo terminó hace menos de ${SNAP_FRESH} días) y puedes hacerla a mano. Cuando hay días reales después, se compara lo previsto con lo real para ver si los supuestos se cumplen. Se conservan las ${SNAP_MAX} últimas.</p>
   <button type="button" class="btn" data-pj-snap style="margin:4px 0 6px">Guardar foto ahora</button>${sum}${body||'<p class="note">Todavía no hay fotos.</p>'}</details>`;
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
   let i=Math.round(((e.clientX-r.left)/r.width*C.W-C.L)/(C.W-C.L-C.Rm)*(C.Ntot-1));const q=C.P.find(z=>z.i===i);if(!q)return;
   root.querySelectorAll('.pjcur').forEach(l=>{const xx=C.x(i);l.setAttribute('x1',xx);l.setAttribute('x2',xx);l.style.opacity=1});
   const ro=root.querySelector('#pjro');if(ro)ro.innerHTML=`<b>${esc(DL(q.d))}</b> · ${esc(SRC[q.src]||q.src)} · CTL ${F(q.ctl)} · ATL ${F(q.atl)} · TSB ${SG(q.tsb)}${q.load!=null?' · carga '+F(q.load,0):''}${q.ev?' · prueba':''}`};
   sv.addEventListener('pointermove',mv);sv.addEventListener('pointerdown',mv)});
 }
 /* El re-render se aplaza: 'change' se dispara durante el blur del campo y sustituir el DOM en ese momento da error en Chrome. */
 function later(root){if(root._pjT)return;root._pjT=setTimeout(()=>{root._pjT=0;render(root)},0)}
 function wire(root){
  root.addEventListener('change',e=>{
   const o=e.target.closest('[data-pj-obj]'),q=e.target.closest('[data-pj-p]');
   if(o){const pr=ensureProj(),v=numOrNull(o.value);if(v==null||v<0)delete pr.obj[o.dataset.pjObj];else pr.obj[o.dataset.pjObj]=v;persist();later(root)}
   else if(q){const pr=ensureProj(),v=numOrNull(q.value);if(v==null)delete pr.p[q.dataset.pjP];else pr.p[q.dataset.pjP]=v;persist();later(root)}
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
  window.AFFPROY={version:'v89',project,needWeekly,step,gather,run,makeSnap,addSnap,compare,maybeAuto,closedCycles,constants:{KC,KA},addD,diffD,localISO,mount};
  mount();
 }catch(e){console.error('aff-proyeccion',e)}
})();
