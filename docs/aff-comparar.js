/* AFF · aff-comparar.js (v216, cola nº 11, primera parte) — Comparar la temporada en curso con una anterior. SOLO LECTURA.
   Tarjeta plegada al final de Temporada › Análisis › Forma. No descarga nada hasta que se abre.
   Lee: datos/anteriores.json (fechas y objetivo de las temporadas anteriores), datos/temporadas/<inicio>.json (scripts/sync_temporadas.py),
   datos/calendario.json, temporada.json y durabilidad.json. No guarda nada en el dispositivo ni escribe en Intervals.
   Reglas: solo días terminados (hasta ayer como mucho) y solo días que existen en las dos temporadas. Sin dato, «sin dato», nunca 0.
   Para desactivarlo: quitar su <script> y su <link> de index.html. */
(function(){try{
if(window.AFFCOMP)return;
const DAY=864e5,ISO=/^\d{4}-\d{2}-\d{2}$/;
const CP={VENT:45,KJ:2000,PUERTA:{300:.90,1200:.80},PESO_DIAS:7,PESO_MIN:3};
const u=d=>Date.parse(d+'T00:00:00Z'),add=(d,n)=>new Date(u(d)+n*DAY).toISOString().slice(0,10),dif=(a,b)=>Math.round((u(a)-u(b))/DAY);
const esFecha=d=>typeof d==='string'&&ISO.test(d)&&isFinite(u(d))&&new Date(u(d)).toISOString().slice(0,10)===d;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(x,d)=>x==null||!isFinite(x)?'sin dato':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
const dm=d=>new Date(u(d)).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','');
const dma=d=>dm(d)+' '+d.slice(0,4);
const HM=s=>{const m=Math.round(s/60);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
const etq=ini=>{const y=+ini.slice(2,4);return String(y).padStart(2,'0')+'/'+String((y+1)%100).padStart(2,'0')};
const num=v=>typeof v==='number'&&isFinite(v);

/* ---------- cálculo (puro) ---------- */
/* datos/anteriores.json: null si está mal escrito */
function lista(j){
 if(!j||j.version!==1||!Array.isArray(j.temporadas))return null;
 const out=[];
 for(const t of j.temporadas){
  if(!t||!esFecha(t.inicio)||!esFecha(t.fin)||!(t.inicio<t.fin))return null;
  let o=null;
  if(t.objetivo!=null){const g=t.objetivo;if(!g||!esFecha(g.inicio)||g.inicio<=t.inicio||g.inicio>t.fin)return null;o={nombre:String(g.nombre||'Objetivo'),inicio:g.inicio}}
  out.push({inicio:t.inicio,fin:t.fin,objetivo:o})}
 return out.sort((a,b)=>a.inicio<b.inicio?1:-1)}
/* mismo día del año, `n` años antes; null si no existe (29 de febrero) */
function mismaFecha(d,n){const r=String(+d.slice(0,4)-n).padStart(4,'0')+d.slice(4);return esFecha(r)?r:null}
/* Parejas de días comparados [actual, anterior]. modo 'f' misma fecha, 'o' mismos días hasta el objetivo. */
function parejas(modo,A,P,corte){
 const L=[],o={L,motivo:'',desigual:null};
 if(modo==='o'){
  if(!A.objetivo){o.motivo='La temporada en curso no tiene objetivo A.';return o}
  if(!P.objetivo){o.motivo='La temporada '+etq(P.inicio)+' no tiene objetivo registrado.';return o}
  const la=dif(A.objetivo.inicio,A.inicio),lp=dif(P.objetivo.inicio,P.inicio),kmax=Math.min(la,lp),kmin=Math.max(1,dif(A.objetivo.inicio,corte));
  if(la!==lp)o.desigual={la,lp};
  for(let k=kmax;k>=kmin;k--)L.push([add(A.objetivo.inicio,-k),add(P.objetivo.inicio,-k)]);
 }else{
  const n=Math.round(dif(A.inicio,P.inicio)/365.25);o.n=n;
  for(let d=A.inicio;d<=corte;d=add(d,1)){const p=mismaFecha(d,n);if(p&&p>=P.inicio&&p<=P.fin)L.push([d,p])}
 }
 if(!L.length)o.motivo='Todavía no hay días terminados que existan en las dos temporadas.';
 return o}
/* carga de bici en un conjunto de días. `dur`: Map id → salida de durabilidad.json (de ahí salen los kJ) */
function carga(salidas,ctl,dias,dur,durAl){
 const S=new Set(dias),L=salidas.filter(s=>S.has(s.fecha)),n=dias.length;
 const o={n,salidas:L.length,s:0,tss:0,nTss:0,kj:0,nKj:0,sinPot:{n:0,s:0},cortas:{n:0,s:0},sinLeer:{n:0,s:0},larga:null,ftp:[],
  ctlIni:ctl[dias[0]]!=null?ctl[dias[0]]:null,ctlFin:ctl[dias[n-1]]!=null?ctl[dias[n-1]]:null,ctlMax:null};
 const ftp=new Set();
 L.forEach(x=>{
  const seg=+x.s||0;o.s+=seg;
  if(x.tss!=null){o.tss+=x.tss;o.nTss++}
  if(x.ftp>0)ftp.add(x.ftp);
  if(!o.larga||seg>o.larga.s)o.larga={s:seg,km:x.km,fecha:x.fecha};
  const d=dur?dur.get(x.id):null;
  if(d&&num(d.kj)){o.kj+=d.kj;o.nKj++}
  else{const g=!x.pot?o.sinPot:seg<1800?o.cortas:(!dur||x.fecha>=durAl)?o.sinLeer:o.sinPot;g.n++;g.s+=seg}});
 o.ftp=[...ftp].sort((a,b)=>a-b);
 dias.forEach(d=>{const c=ctl[d];if(c!=null&&(!o.ctlMax||c>o.ctlMax.v))o.ctlMax={v:c,d}});
 return o}
function kgEn(pesos,d){let s=0,n=0;for(let i=0;i<CP.PESO_DIAS;i++){const v=pesos&&+pesos[add(d,-i)];if(v>0){s+=v;n++}}return n>=CP.PESO_MIN?s/n:null}
/* mejores marcas de los 45 días que acaban en `fin` */
function marcas(D,fin){
 if(!D)return null;const a=add(fin,1-CP.VENT),L=D.salidas.filter(s=>s&&s.f&&s.fecha>=a&&s.fecha<=fin),o={};
 [60,300,1200,3600].forEach(d=>{let m=null;L.forEach(s=>{const w=s.f[d];if(w>0&&(!m||w>m.w||(w===m.w&&s.fecha>m.d)))m={w,d:s.fecha}});if(m){const k=kgEn(D.pesos,m.d);m.wkg=k?m.w/k:null}o[d]=m});
 return o}
/* pérdida tras 2.000 kJ con las reglas de aff-durabilidad.js: esfuerzo válido si llega al % del FTP de esa salida */
function durab(D,fin){
 if(!D)return null;const a=add(fin,1-CP.VENT),L=D.salidas.filter(s=>s&&s.f&&s.fecha>=a&&s.fecha<=fin),o={};
 [300,1200].forEach(d=>{let fr=null,tr=null,llegan=0;
  L.forEach(s=>{const ok=w=>s.ftp>0&&w>=CP.PUERTA[d]*s.ftp,f=s.f[d],t=s.k&&s.k[CP.KJ]&&s.k[CP.KJ][d];
   if(f!=null&&ok(f)&&(fr==null||f>fr))fr=f;if(t!=null){llegan++;if(ok(t)&&(tr==null||t>tr))tr=t}});
  o[d]=fr!=null&&tr!=null?{perdida:Math.max(0,(1-tr/fr)*100),fresca:fr,tras:tr}:{perdida:null,motivo:!llegan?'ninguna salida llegó':tr==null?'ningún esfuerzo válido':'sin esfuerzo fresco válido'}});
 return o}

/* ---------- datos ---------- */
let abierto=false,pidiendo=false,at=0,D=null,MODO='f',SEL=null;
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
async function pide(f){
 try{const r=await fetch('datos/'+f,{cache:'no-store'});
  if(r.status===404)return{e:'falta'};if(!r.ok)return{e:'red'};
  try{return{j:await r.json()}}catch(x){return{e:'mal'}}
 }catch(x){return{e:'red'}}}
async function cargar(){
 if(pidiendo)return;pidiendo=true;pinta();
 const d={ant:null,antE:'',prev:{},cur:null};
 try{
  const a=await pide('anteriores.json');
  if(a.j){d.ant=lista(a.j);if(!d.ant)d.antE='mal'}else d.antE=a.e;
  if(d.ant&&d.ant.length){
   const vis=d.ant.filter(t=>t.inicio<SEASON0);
   d.ant=vis;
   const [cal,tem,dur,...pv]=await Promise.all([pide('calendario.json'),pide('temporada.json'),pide('durabilidad.json'),...vis.map(t=>pide('temporadas/'+t.inicio+'.json'))]);
   d.cur={cal:cal.j,tem:tem.j,dur:dur.j&&dur.j.tipo==='durabilidad'&&Array.isArray(dur.j.salidas)?dur.j:null,e:cal.e||tem.e||''};
   vis.forEach((t,i)=>{const r=pv[i],j=r.j;
    d.prev[t.inicio]=j&&j.tipo==='temporada_anterior'&&j.version===1&&j.inicio===t.inicio&&j.fin===t.fin&&Array.isArray(j.salidas)&&j.ctl?{j}:{e:j?'viejo':r.e}})}
  D=d;at=Date.now();
 }catch(x){console.error('aff-comparar',x);D=Object.assign(d,{antE:'red'})}
 pidiendo=false;pinta()}

/* objetivo de la temporada en curso: el principal elegido; si no, el próximo A (o el último A) */
function objetivo(){
 try{
  const c=(typeof UP!=='undefined'&&UP.seasonConfig)||{},fin=esFecha(c.end)?c.end:add(SEASON0,400),h=hoy();
  const A=eventCompetitionBlocks().filter(b=>b&&b.priority==='A'&&esFecha(b.start)&&b.start>SEASON0&&b.start<=fin);
  const b=A.find(x=>x.id===c.mainGoalId)||A.find(x=>x.end>=h)||A[A.length-1];
  return b?{nombre:b.name,inicio:b.start}:null}catch(e){return null}}

/* ---------- pintado ---------- */
const fila=(a,b,c,cl)=>'<div class="cp-g'+(cl?' '+cl:'')+'" role="row"><span role="cell">'+a+'</span><span role="cell">'+b+'</span><span role="cell">'+c+'</span></div>';
const sm=t=>'<small>'+t+'</small>';
const av=t=>'<p class="cp-av">'+t+'</p>';
const nota=t=>'<p class="cp-n">'+t+'</p>';
const h3=t=>'<h3>'+t+'</h3>';
const seg=(lab,items,attr,sel)=>'<div class="an-seg" role="group" aria-label="'+lab+'">'+items.map(i=>'<button type="button" data-cp="'+attr+'" data-v="'+i[0]+'" aria-pressed="'+(sel===i[0])+'"'+(i[2]?' disabled':'')+'>'+i[1]+'</button>').join('')+'</div>';
const porSem=(x,n,d)=>F(x/n*7,d);
function cuerpo(){
 if(!D)return nota(pidiendo?'Cargando…':'Sin datos.');
 const E={falta:'Falta datos/anteriores.json: súbelo a GitHub.',mal:'datos/anteriores.json está mal escrito: no se puede comparar. El resto de la web no depende de él.',red:'Sin conexión y sin copia guardada de la comparación.'};
 if(D.antE)return av(E[D.antE]||E.red)+'<button type="button" class="an-b2" data-cp="retry">Reintentar</button>';
 if(!D.ant.length)return av('datos/anteriores.json no tiene ninguna temporada anterior a la actual.');
 const P=D.ant.find(t=>t.inicio===SEL)||D.ant[0];
 let h=D.ant.length>1?seg('Temporada anterior',D.ant.slice(0,4).map(t=>[t.inicio,etq(t.inicio)]),'temp',P.inicio):'';
 const rp=D.prev[P.inicio]||{e:'red'},pv=rp.j,cur=D.cur||{};
 const again='<button type="button" class="an-b2" data-cp="retry">Reintentar</button>';
 if(!pv)return h+av(rp.e==='falta'?'Aún no hay datos de '+etq(P.inicio)+': ejecuta la Action en GitHub (la temporada tiene que haber terminado).':rp.e==='viejo'||rp.e==='mal'?'El resumen de '+etq(P.inicio)+' no coincide con anteriores.json: ejecuta la Action.':'Sin conexión y sin copia guardada de '+etq(P.inicio)+'.')+again;
 const cal=cur.cal,tem=cur.tem;
 if(!cal||!tem||!Array.isArray(cal.actividades)||!Array.isArray(tem.ctl_atl))return h+av('No se pueden leer los datos de la temporada en curso.')+again;
 if(tem.desde!==SEASON0||cal.desde!==SEASON0)return h+av('Los datos publicados son todavía de otra temporada (desde el '+esc(dma(String(tem.desde)))+'): espera a la siguiente actualización.')+again;
 const A={inicio:SEASON0,objetivo:objetivo()},ayer=add(hoy(),-1);
 let corte=ayer;[cal.actualizado,tem.actualizado].forEach(x=>{if(esFecha(x)&&add(x,-1)<corte)corte=add(x,-1)});
 const fin=(typeof UP!=='undefined'&&UP.seasonConfig||{}).end;if(esFecha(fin)&&fin>=A.inicio&&fin<corte)corte=fin;
 const hayObj=!!(A.objetivo&&P.objetivo),modo=hayObj?MODO:'f';
 h+=seg('Forma de alinear',[['f','Misma fecha'],['o','Mismos días al objetivo',!hayObj]],'modo',modo);
 if(!hayObj)h+=nota(!A.objetivo?'«Días al objetivo» no está disponible: la temporada en curso no tiene objetivo A.':'«Días al objetivo» no está disponible: '+etq(P.inicio)+' no tiene objetivo registrado.');
 const R=parejas(modo,A,P,corte);
 if(!R.L.length)return h+av(esc(R.motivo));
 const da=R.L.map(x=>x[0]),dp=R.L.map(x=>x[1]),n=da.length,fa=da[n-1],fp=dp[n-1];
 const ea=etq(A.inicio),ep=etq(P.inicio);
 h+='<p class="cp-r" aria-live="polite"><b>Hasta el '+esc(dma(fa))+'</b> ('+ep+': hasta el '+esc(dma(fp))+') · '+n+(n===1?' día':' días')+'<br>'+sm(ep+': '+esc(dm(dp[0]))+' – '+esc(dm(fp))+' · '+ea+': '+esc(dm(da[0]))+' – '+esc(dm(fa)))+'</p>';
 if(modo==='o'){h+=nota('Objetivos: '+ep+', '+esc(P.objetivo.nombre)+' ('+esc(dma(P.objetivo.inicio))+'); '+ea+', '+esc(A.objetivo.nombre)+' ('+esc(dma(A.objetivo.inicio))+').');
  if(R.desigual)h+=av('Las temporadas no tienen los mismos días desde el inicio hasta el objetivo ('+ep+': '+R.desigual.lp+'; '+ea+': '+R.desigual.la+'). Se comparan solo los días que existen en las dos.')}
 else if(mismaFecha(A.inicio,R.n)!==P.inicio)h+=nota('Las dos temporadas empiezan en fechas distintas: se compara solo el tramo que existe en ambas.');
 const dur=cur.dur,mapa=dur?new Map(dur.salidas.map(s=>[String(s.id),s])):null,durAl=dur?dur.actualizado||'':'';
 const actual=cal.actividades.filter(x=>x&&x.tipo==='bici').map(x=>({id:String(x.id),fecha:x.fecha,s:x.segundos,km:x.km,tss:x.tss,pot:x.pot_media,ftp:x.ftp}));
 const ctlA={};tem.ctl_atl.forEach(x=>{if(x&&num(x.ctl))ctlA[x.fecha]=x.ctl});
 const CA=carga(actual,ctlA,da,mapa,durAl),CB=carga(pv.salidas,pv.ctl,dp,mapa,durAl);
 h+=fila('',ep,ea,'cp-cab')+h3('Carga');
 const ctl=c=>F(c.ctlFin,1)+sm(F(c.ctlIni,1)),sem=(c,v,d)=>c.salidas?F(v,d)+sm(porSem(v,c.n,d)):'sin dato';
 h+=fila('CTL al final'+sm('al empezar'),ctl(CB),ctl(CA));
 h+=fila('Horas bici'+sm('por semana'),sem(CB,CB.s/3600,1),sem(CA,CA.s/3600,1));
 h+=fila('TSS bici'+sm('por semana'),CB.nTss?F(CB.tss)+sm(porSem(CB.tss,CB.n)):'sin dato',CA.nTss?F(CA.tss)+sm(porSem(CA.tss,CA.n)):'sin dato');
 h+=fila('kJ'+sm('por semana'),CB.nKj?F(CB.kj)+sm(porSem(CB.kj,CB.n)):'sin dato',CA.nKj?F(CA.kj)+sm(porSem(CA.kj,CA.n)):'sin dato');
 const larga=c=>c.larga?HM(c.larga.s)+sm(esc(dm(c.larga.fecha))+(c.larga.km?' · '+F(c.larga.km)+' km':'')):'sin dato';
 h+=fila('Salida más larga',larga(CB),larga(CA));
 const sp=c=>c.sinPot.n+(c.sinPot.n===1?' salida':' salidas')+' ('+F(c.sinPot.s/3600,1)+' h)';
 h+=nota('Sin potencia, no suman kJ: '+ep+', '+sp(CB)+'; '+ea+', '+sp(CA)+'.');
 const otras=[['cortas','de menos de 30 min'],['sinLeer','aún sin leer']].map(([k,t])=>{const x=CB[k].n+CA[k].n;return x?(k==='cortas'?'Tampoco suman kJ las salidas ':'Pendientes de kJ, salidas ')+t+': '+ep+', '+CB[k].n+' ('+F(CB[k].s/3600,1)+' h); '+ea+', '+CA[k].n+' ('+F(CA[k].s/3600,1)+' h).':''}).filter(Boolean);
 if(otras.length)h+=nota(otras.join(' '));
 const ft=c=>!c.ftp.length?'sin dato':c.ftp.length===1?c.ftp[0]+' W':c.ftp.length===2?c.ftp[0]+' y '+c.ftp[1]+' W':'de '+c.ftp[0]+' a '+c.ftp[c.ftp.length-1]+' W';
 h+=nota('FTP usado (el TSS depende de él): '+ep+', '+ft(CB)+'; '+ea+', '+ft(CA)+'.');
 h+=nota('El CTL incluye fuerza y caminatas; horas, TSS y kJ son solo bici.');
 if(!dur)h+=h3('Potencia y durabilidad')+av('Sin dato: no se puede leer datos/durabilidad.json.');
 else{
  const MB=marcas(dur,fp),MA=marcas(dur,fa),mk=m=>m?F(m.w)+' W'+sm(esc(dm(m.d))+' · '+(m.wkg?F(m.wkg,2)+' W/kg':'sin peso')):'sin dato';
  h+=h3('Potencia, mejores en 45 días');
  [[60,'1 min'],[300,'5 min'],[1200,'20 min'],[3600,'60 min']].forEach(([d,t])=>{h+=fila(t,mk(MB[d]),mk(MA[d]))});
  const UB=durab(dur,fp),UA=durab(dur,fa),du=x=>x.perdida==null?'sin dato'+sm(x.motivo):'≤ '+F(x.perdida,1)+' %'+sm(F(x.fresca)+' → '+F(x.tras)+' W');
  h+=h3('Durabilidad tras 2.000 kJ (45 días)');
  [[300,'5 min'],[1200,'20 min']].forEach(([d,t])=>{h+=fila(t,du(UB[d]),du(UA[d]))});
  h+=nota('Pérdida frente al mejor esfuerzo fresco. «≤»: si el esfuerzo tras los kJ no fue al límite, la pérdida real es menor.');
  const ni=[];if(dur.pendientes>0)ni.push('faltan '+dur.pendientes+' salidas por leer');if(dur.desde>add(dp[0],1-CP.VENT))ni.push('empieza el '+dma(dur.desde));
  if(ni.length)h+=nota('Histórico de potencia incompleto: '+esc(ni.join('; '))+'.')}
 /* lo que hizo después la anterior: hasta la víspera de su objetivo o, sin él, hasta su fin */
 const tope=P.objetivo?add(P.objetivo.inicio,-1):P.fin,resto=[];for(let d=add(fp,1);d<=tope;d=add(d,1))resto.push(d);
 h+=h3('CTL día a día')+grafica(modo,A,P,R,ctlA,pv.ctl,tope);
 h+=nota('Verde, '+ea+'. Gris discontinuo, '+ep+' en los días comparados'+(resto.length?'; gris fino, lo que vino después':'')+'.');
 if(resto.length){
  const C=carga(pv.salidas,pv.ctl,resto,mapa,durAl);
  h+=h3('Lo que hizo después '+ep)+nota(esc(dm(resto[0]))+' '+resto[0].slice(0,4)+' – '+esc(dma(tope))+': '+F(C.s/3600,1)+' h · '+F(C.tss)+' TSS · '+(C.nKj?F(C.kj):'sin dato de')+' kJ'
   +(C.larga?'<br>Salida más larga '+HM(C.larga.s)+' ('+esc(dm(C.larga.fecha))+').':'')+(C.ctlMax?' CTL máximo '+F(C.ctlMax.v,1)+' ('+esc(dm(C.ctlMax.d))+').':''))}
 h+=nota('Datos actuales del '+esc(dma(String(tem.actualizado)))+'; resumen de '+ep+' del '+esc(dma(String(pv.generado)))+'.'+(typeof navigator!=='undefined'&&navigator.onLine===false?' Sin conexión: copia guardada.':''));
 return h}
function grafica(modo,A,P,R,ctlA,ctlB,tope){
 const L=R.L,x0=L[0][0],ult=L[L.length-1];
 /* posición en el eje de la temporada actual de un día de la anterior */
 const pos=p=>{if(modo==='o')return dif(add(A.objetivo.inicio,-dif(P.objetivo.inicio,p)),x0);const q=mismaFecha(p,-R.n);return q?dif(q,x0):null};
 const cur=L.map(([a])=>[dif(a,x0),ctlA[a]]),pre=L.map(([a,p])=>[dif(a,x0),ctlB[p]]),post=[pre[pre.length-1]];
 for(let d=add(ult[1],1);d<=tope;d=add(d,1)){const i=pos(d);if(i!=null)post.push([i,ctlB[d]])}
 const todo=cur.concat(pre,post).filter(q=>q[1]!=null);
 if(todo.length<2)return nota('Sin datos de CTL suficientes para la gráfica.');
 const W=274,H=150,xm=Math.max(1,...todo.map(q=>q[0])),lo=Math.floor(Math.min(...todo.map(q=>q[1]))/20)*20,hi=Math.max(lo+20,Math.ceil(Math.max(...todo.map(q=>q[1]))/20)*20);
 const x=i=>30+(W-36)*i/xm,y=v=>8+(H-30)*(1-(v-lo)/(hi-lo));
 const line=(Q,col,w,dash)=>{let d='',up=false;Q.forEach(q=>{if(q[1]==null){up=false;return}d+=(up?'L':'M')+x(q[0]).toFixed(1)+' '+y(q[1]).toFixed(1);up=true});return'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="4 3"':'')+' stroke-linejoin="round"/>'};
 let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="CTL día a día de '+etq(A.inicio)+' y '+etq(P.inicio)+'">';
 [lo,(lo+hi)/2,hi].forEach(v=>{s+='<line x1="30" x2="'+W+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#ECEAF3"/><text x="0" y="'+(y(v)+4)+'">'+F(v)+'</text>'});
 s+=line(post,'#B9B7C4',1.5)+line(pre,'#77747F',2,1)+line(cur,'#1F7A5C',3);
 const xc=x(cur[cur.length-1][0]),der=post.length>1;
 s+='<text x="30" y="'+(H-4)+'">'+esc(dm(x0))+'</text>';
 if(der){if(xc>90&&xc<W-90)s+='<text x="'+xc.toFixed(1)+'" y="'+(H-4)+'" text-anchor="middle">'+esc(dm(ult[0]))+'</text>';
  s+='<text x="'+W+'" y="'+(H-4)+'" text-anchor="end">'+(P.objetivo?'objetivo':'fin '+etq(P.inicio))+'</text>'}
 else s+='<text x="'+W+'" y="'+(H-4)+'" text-anchor="end">'+esc(dm(ult[0]))+'</text>';
 return s+'</svg>'}

/* ---------- montaje ---------- */
let el=null;
function pinta(){
 if(!el)return;
 let b='';if(abierto){try{b=cuerpo()}catch(e){console.error('aff-comparar',e);b=av('No se pudo preparar la comparación con estos datos.')}}
 el.innerHTML='<h2 style="margin:0!important"><button type="button" class="cp-tit" data-cp="abre" aria-expanded="'+abierto+'"><span>Comparar temporadas</span><i aria-hidden="true">›</i></button></h2>'+b}
function montar(){
 const p=document.getElementById('p3');if(!p)return;
 el=document.createElement('div');el.id='cmpT';el.className='card an-card an-r';p.appendChild(el);
 el.addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(!b||b.disabled)return;const a=b.dataset.cp,v=b.dataset.v;
  if(a==='abre'){abierto=!abierto;if(abierto&&(!D||D.antE||Date.now()-at>6e5)){cargar();return}}
  else if(a==='modo')MODO=v;else if(a==='temp')SEL=v;else if(a==='retry'){cargar();return}
  pinta()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&abierto&&Date.now()-at>6e5)cargar()});
 document.addEventListener('aff-view',()=>{if(abierto)pinta()});
 pinta()}
window.AFFCOMP={version:'v216',cfg:CP,lista,parejas,carga,marcas,durab,mismaFecha,objetivo};
montar();
}catch(e){try{console.error('aff-comparar',e)}catch(x){}}})();
