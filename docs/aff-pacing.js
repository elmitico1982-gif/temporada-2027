/* AFF · aff-pacing.js (v165, mejora E3) — Temporada › Pacing
   Carga el GPX de una etapa, detecta los puertos y estima vatios, tiempo, kJ, IF y TSS; resume la prueba por etapas
   y envía los tramos a Avituallamiento › «Según el entrenamiento».
   TODO SON ESTIMACIONES DE MODELO (sin viento; rodadura y aerodinámica supuestas), no mediciones.
   No toca aff-core.js, aff-nav.js, aff-avit.js, aff-sync.js ni el Planificador:
   - pestaña: añade la vista «pacing» a la página #p2 (Pruebas) cambiando AFFNAV.groups en ejecución (como aff-niveles.js);
   - datos: dentro de UP.pacing («upl»): van en la copia de seguridad y en la sincronización. Del GPX solo se guarda la altitud cada 100 m;
   - avituallamiento: usa «Cargar texto» y rellena después las casillas Nombre, Km y Pend. %.
   Marcha atrás: quitar sus dos líneas de index.html. */
(function(){try{
if(window.AFFPACE)return;
const STEP=100,G=9.81,EFF=.975,LIBRE='libre';
/* detección de puertos: valores de partida (hipótesis) */
const CL={drop:40,flat:2500,trim:.02,len:1000,avg:.03,gain:100};
const DEF={kg:'',bike:9,ftp:'',climb:80,rest:65,cda:.32,crr:.005,vmax:45};
const LIM={kg:[40,120],bike:[5,25],ftp:[100,500],climb:[50,105],rest:[40,90],cda:[.2,.6],crr:[.002,.015],vmax:[25,90]};
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const hm=s=>{const m=Math.round(s/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dl=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});

/* ---------- estado (UP puede ser sustituido por una carga: se lee cada vez) ---------- */
let MSG='',ARM=false;
function db(){
 let q=UP.pacing;
 if(!q||q.v!==1)q=UP.pacing={v:1,par:{},rt:{},sel:''};
 q.par=q.par||{};q.rt=q.rt||{};return q}
function save(){
 try{const t=JSON.stringify(UP);localStorage.setItem('upl',t);if(typeof saveUP==='function')saveUP();return true}
 catch(e){MSG='⚠ No se ha podido guardar (almacenamiento lleno o bloqueado).';return false}}

/* ---------- datos de la web ---------- */
function ftpWeb(){try{const R=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),l=R[R.length-1];if(l)return{v:+l.ftp,d:l.d,kg:+l.kg}}catch(e){}return{v:297,d:null,kg:69.5}}
function kgWeb(){
 try{const t=today(),from=new Date(Date.parse(t)-7*864e5).toISOString().slice(0,10),w=(UP.bie||[]).filter(x=>x.w!=null&&x.d>from&&x.d<=t).map(x=>+x.w);
  if(w.length)return{v:Math.round(w.reduce((a,b)=>a+b,0)/w.length*10)/10,src:'media de '+w.length+' peso(s) de los últimos 7 días'}}catch(e){}
 return{v:ftpWeb().kg||69.5,src:'peso del último registro de FTP'}}
function par(){
 const p=Object.assign({},DEF,db().par);
 if(p.kg===''||p.kg==null)p.kg=kgWeb().v;
 if(p.ftp===''||p.ftp==null)p.ftp=ftpWeb().v;
 return p}
function blocks(){
 try{const t=today();return eventCompetitionBlocks().filter(b=>b.end>=t)}catch(e){return[]}}
function stages(){
 const o=[];blocks().forEach(b=>b.stages.forEach((e,i)=>o.push({k:competitionEventKey(e),e,b,i,multi:b.stages.length>1})));return o}
const durOf=k=>{try{return Number(((UP.eventDetails||{})[k]||{}).durationHours)||0}catch(e){return 0}};

/* ---------- GPX → perfil cada 100 m ---------- */
function dist(a,b){const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2),y=Math.sin((b[1]-a[1])*r/2);
 return 12742000*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*r)*Math.cos(b[0]*r)*y*y))}
function parseGpx(txt){
 const x=new DOMParser().parseFromString(txt,'application/xml');
 if(x.getElementsByTagName('parsererror').length)throw Error('el archivo no es un GPX válido.');
 let pts=[...x.getElementsByTagName('trkpt')];if(!pts.length)pts=[...x.getElementsByTagName('rtept')];
 if(pts.length<2)throw Error('no contiene recorrido (trkpt o rtept).');
 const P=[];let noEle=0;
 pts.forEach(p=>{const la=parseFloat(p.getAttribute('lat')),lo=parseFloat(p.getAttribute('lon')),e=p.getElementsByTagName('ele')[0],h=e?parseFloat(e.textContent):NaN;
  if(!isFinite(la)||!isFinite(lo))return;if(!isFinite(h)){noEle++;return}P.push([la,lo,h])});
 if(P.length<2||noEle>pts.length*.1)throw Error('no trae altitud: sin ella no se pueden calcular los puertos.');
 const X=[0];for(let i=1;i<P.length;i++)X.push(X[i-1]+dist(P[i-1],P[i]));
 const len=X[X.length-1];
 if(len<2000)throw Error('el recorrido mide menos de 2 km.');
 if(len>500000)throw Error('el recorrido mide más de 500 km.');
 const h=[];let j=0;
 for(let d=0;;d+=STEP){
  const q=Math.min(d,len);while(j<X.length-2&&X[j+1]<q)j++;
  const span=X[j+1]-X[j],f=span>0?(q-X[j])/span:0;
  h.push(Math.round((P[j][2]+(P[j+1][2]-P[j][2])*f)*10));
  if(d>=len)break}
 const nm=x.getElementsByTagName('name')[0];
 return{name:nm?nm.textContent.trim().slice(0,80):'',len:Math.round(len),h}}

/* ---------- perfil, desnivel y puertos ---------- */
function profile(rt){
 const raw=rt.h.map(v=>v/10),n=raw.length;
 const s=raw.map((v,i)=>i===0||i===n-1?v:(raw[i-1]+v+raw[i+1])/3);
 const x=raw.map((_,i)=>Math.min(i*STEP,rt.len));
 let up=0,ref=s[0];for(let i=1;i<n;i++){if(s[i]-ref>=3){up+=s[i]-ref;ref=s[i]}else if(ref-s[i]>=3)ref=s[i]}
 return{s,x,n,up}}
function climbs(pr){
 const{s,x,n}=pr,out=[];
 const gr=(a,b)=>x[b]>x[a]?(s[b]-s[a])/(x[b]-x[a]):0;
 let a=0,p=0;
 const close=()=>{
  let i=a,j=p;
  while(j-i>5&&gr(i,i+5)<CL.trim)i++;
  while(j-i>5&&gr(j-5,j)<CL.trim)j--;
  const L=x[j]-x[i],g=s[j]-s[i];
  if(L>=CL.len&&g>=CL.gain&&g/L>=CL.avg)out.push({i,j,len:L,gain:g,avg:g/L,km0:x[i]/1000,top:s[j]})};
 for(let k=1;k<n;k++){
  if(s[k]>s[p])p=k;
  if(p===a&&s[k]<=s[a]){a=p=k;continue}
  const lost=s[p]-s[k]>CL.drop||x[k]-x[p]>CL.flat;
  if(lost){close();
   let m=p;for(let q=p;q<=k;q++)if(s[q]<=s[m])m=q;
   a=p=m;for(let q=m;q<=k;q++)if(s[q]>s[p])p=q}}
 close();
 return out}

/* ---------- modelo físico ---------- */
function speed(P,g,alt,m,p){
 const th=Math.atan(g),F=m*G*(Math.sin(th)+p.crr*Math.cos(th)),k=.5*1.225*Math.exp(-alt/8434)*p.cda,vm=p.vmax/3.6;
 if(P<=0)return Math.max(3,Math.min(vm,F<0?Math.sqrt(-F/k):3));
 let lo=.3,hi=30;const w=P*EFF;
 for(let i=0;i<40;i++){const v=(lo+hi)/2;if(F*v+k*v*v*v>w)hi=v;else lo=v}
 return Math.max(1.1,Math.min(vm,lo))}
function simulate(rt,p){
 const pr=profile(rt),C=climbs(pr),{s,x,n}=pr,m=+p.kg+ +p.bike,ov=rt.cl||{};
 C.forEach((c,i)=>{c.key=String(Math.round(c.km0));const o=ov[c.key]||{};c.pct=+o.pct||+p.climb;c.name=o.name||'Puerto '+(i+1);c.W=Math.round(c.pct/100*p.ftp);c.t=0;c.J=0});
 const inC=new Array(n).fill(null);C.forEach(c=>{for(let i=c.i;i<c.j;i++)inC[i]=c});
 const seg=[];let T=0,J=0;
 for(let i=0;i<n-1;i++){
  const L=x[i+1]-x[i];if(!(L>0))continue;
  const g=Math.max(-.2,Math.min(.2,(s[i+1]-s[i])/L)),c=inC[i],pct=g<-.02?0:c?c.pct:+p.rest,W=pct/100*p.ftp,v=speed(W,g,(s[i]+s[i+1])/2,m,p),t=L/v;
  seg.push({i,L,t,W,pct,g,c});T+=t;J+=W*t;if(c){c.t+=t;c.J+=W*t}}
 /* potencia normalizada del modelo: media móvil de 30 s elevada a la cuarta */
 const sec=[];let acc=0;seg.forEach(q=>{acc+=q.t;while(sec.length<acc-.5)sec.push(q.W)});
 let sum=0,s4=0,c4=0;for(let i=0;i<sec.length;i++){sum+=sec[i];if(i>=30)sum-=sec[i-30];if(i>=29){const a=sum/30;s4+=a*a*a*a;c4++}}
 const np=c4?Math.pow(s4/c4,.25):J/T,IF=np/p.ftp;
 C.forEach(c=>{c.vam=c.t?c.gain/c.t*3600:0;c.kmh=c.t?c.len/c.t*3.6:0;c.wkg=c.W/p.kg});
 return{pr,C,seg,T,kJ:J/1000,np,IF,tss:T/3600*IF*IF*100,len:rt.len,up:pr.up}}

/* ---------- tramos para Avituallamiento ---------- */
function blocksFor(R){
 const raw=[];
 R.seg.forEach(q=>{
  const k=q.c?'c'+q.c.i:q.g<-.02?'d':'e',l=raw[raw.length-1];
  if(l&&l.k===k){l.t+=q.t;l.J+=q.W*q.t;l.L+=q.L;l.i1=q.i+1}else raw.push({k,c:q.c,t:q.t,J:q.W*q.t,L:q.L,i0:q.i,i1:q.i+1})});
 /* los tramos cortos (< 5 min) que no son puerto se unen al vecino */
 const join=(a,b)=>{a.t+=b.t;a.J+=b.J;a.L+=b.L;a.i0=Math.min(a.i0,b.i0);a.i1=Math.max(a.i1,b.i1)};
 for(;;){
  let at=-1,best=300;raw.forEach((b,i)=>{if(!b.c&&b.t<best&&((raw[i-1]&&!raw[i-1].c)||(raw[i+1]&&!raw[i+1].c))){best=b.t;at=i}});
  if(at<0)break;
  const b=raw[at],L=raw[at-1],N=raw[at+1],to=L&&!L.c&&(!N||N.c||L.t>=N.t)?L:N;
  if(b.t>to.t)to.k=b.k;join(to,b);raw.splice(at,1)}
 for(let i=raw.length-1;i>0;i--){const a=raw[i-1],b=raw[i];if(!a.c&&!b.c&&(a.k===b.k||a.t<120||b.t<120)){if(b.t>a.t)a.k=b.k;join(a,b);raw.splice(i,1)}}
 if(raw.length>1&&!raw[0].c&&raw[0].t<120){join(raw[1],raw[0]);raw.shift()}
 return raw.map(b=>{const h=R.pr.s,sl=b.L?(h[b.i1]-h[b.i0])/b.L*100:0;
  return{n:b.c?b.c.name:b.k==='d'?'Bajada':'Enlace',min:Math.round(b.t/6)/10,pct:Math.round(b.J/b.t/R.ftp*100),km:Math.round(b.L/100)/10,sl:Math.round(sl*10)/10}}).filter(b=>b.min>0)}
function sendAvit(R,p){
 try{
  R.ftp=+p.ftp;const B=blocksFor(R);
  if(typeof window.tab!=='function'||!$('avAutoRoot'))throw Error('no se encuentra Avituallamiento.');
  window.tab(12);
  const root=$('avAutoRoot');let ta=$('aaT');
  if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');if(!ta||!bt)throw Error('no se encuentra «Cargar texto».');
  /* el importador corta el nombre en la primera cifra: se envía sin cifras y se restaura después */
  ta.value='Ruta\n'+B.map(b=>'- Tramo '+b.min+'m '+b.pct+'%').join('\n');
  ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  let miss=0;
  B.forEach((b,i)=>['n','km','sl'].forEach(f=>{
   const el=root.querySelector('input[data-i="'+i+'"][data-f="'+f+'"]');
   if(!el){miss++;return}el.value=String(b[f]);el.dispatchEvent(new Event('input',{bubbles:true}))}));
  return{n:B.length,miss}
 }catch(e){MSG='⚠ No se ha podido enviar: '+e.message;render();return null}}

/* ---------- vista ---------- */
let CUR=null;
const kpi=(l,v,s)=>'<div class="kpi"><small>'+l+'</small><b>'+v+'</b>'+(s?'<br><i>'+s+'</i>':'')+'</div>';
function chart(R){
 const{s,x,n}=R.pr,W=360,H=110,lo=Math.min(...s),hi=Math.max(...s,lo+100),X=i=>x[i]/R.len*W,Y=v=>6+(H-22)*(1-(v-lo)/(hi-lo));
 let d='M0 '+(H-16);for(let i=0;i<n;i+=2)d+='L'+X(i).toFixed(1)+' '+Y(s[i]).toFixed(1);d+='L'+W+' '+Y(s[n-1]).toFixed(1)+'L'+W+' '+(H-16)+'Z';
 let o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Perfil de altitud con los puertos marcados"><path d="'+d+'" style="fill:var(--bar)"/>';
 R.C.forEach((c,k)=>{let q='';for(let i=c.i;i<=c.j;i++)q+=(i===c.i?'M':'L')+X(i).toFixed(1)+' '+Y(s[i]).toFixed(1);
  o+='<path d="'+q+'" fill="none" stroke-width="2.4" style="stroke:var(--acc)"/><text x="'+X(c.j).toFixed(1)+'" y="'+Math.max(9,Y(s[c.j])-3).toFixed(1)+'" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--ink)">'+(k+1)+'</text>'});
 const km=R.len/1000,st=km>120?30:km>60?20:10;
 for(let k=0;k<km;k+=st)o+='<text x="'+(k/km*W).toFixed(1)+'" y="'+(H-4)+'" font-size="9" style="fill:var(--mute)">'+k+(k?'':' km')+'</text>';
 return o+'</svg><p class="note">Altitud '+nf(lo)+'–'+nf(Math.max(...s))+' m.</p>'}
function numF(k,l,v,auto){return'<label class="pac-f"><span>'+l+'</span><input data-p="'+k+'" inputmode="decimal" value="'+esc(db().par[k]??(auto?'':DEF[k]))+'"'+(auto?' placeholder="'+esc(String(v).replace('.',','))+'"':'')+'></label>'}
function stageCard(S,st,rt,R,p){
 const gpxName=rt&&rt.name;
 let h='<section class="card pac"><h2>Pacing con GPX</h2><p class="note">Vatios y tiempos estimados por puerto. Es un modelo (sin viento), no una medición.</p>'
  +'<label class="pac-f"><span>Etapa o ruta</span><select id="pacSel">'+S.map(s=>'<option value="'+esc(s.k)+'"'+(s.k===db().sel?' selected':'')+'>'+(db().rt[s.k]?'● ':'')+esc(s.e[0])+' · '+dl(s.e[1])+'</option>').join('')
  +'<option value="'+LIBRE+'"'+(db().sel===LIBRE?' selected':'')+'>'+(db().rt[LIBRE]?'● ':'')+'Ruta libre (fuera de las pruebas)</option></select></label>'
  +'<div class="pac-bt"><label class="btn">'+(rt?'Cambiar GPX':'Cargar GPX')+'<input type="file" id="pacFile" accept=".gpx,application/gpx+xml" hidden></label>'
  +(rt?'<button type="button" class="pac-b2" data-pac="del">Quitar GPX</button>':'')+'</div>'
  +(MSG?'<p class="note'+(MSG[0]==='⚠'?' pac-w':'')+'" role="status">'+esc(MSG)+'</p>':'')
  +(gpxName?'<p class="note">Archivo: '+esc(gpxName)+'</p>':'')+'</section>';
 if(!R)return h;
 const over=R.IF>.755;
 h+='<section class="card pac"><h3>Resumen de la etapa</h3><div class="kpis">'+kpi('Distancia',nf(R.len/1000,1)+' km')+kpi('Desnivel +',nf(R.up)+' m')+kpi('Tiempo en movimiento',hm(R.T)+' h',nf(R.len/R.T*3.6,1)+' km/h')
  +kpi('Trabajo',nf(R.kJ)+' kJ')+kpi('IF estimado',nf(R.IF,2),'NP '+nf(R.np)+' W')+kpi('TSS estimado',nf(R.tss))+'</div>'+chart(R)
  +'<p class="note">Con esta duración: <b>IF 0,70 → '+nf(R.T/3600*49)+' TSS</b> · <b>IF 0,75 → '+nf(R.T/3600*56.25)+' TSS</b>.</p>'
  +(over?'<p class="note pac-w">Con estos vatios la etapa sale a IF '+nf(R.IF,2)+', por encima de 0,75. Baja el % de los puertos o del resto si es una etapa a encadenar.</p>':'')
  +'<div class="pac-bt"><button type="button" class="btn" data-pac="avit">Enviar a Avituallamiento</button>'
  +(st?'<button type="button" class="pac-b2" data-pac="ev">Poner km y desnivel en Pruebas</button>':'')+'</div></section>';
 h+='<section class="card pac"><h3>Puertos ('+R.C.length+')</h3>';
 if(!R.C.length)h+='<p class="note">No hay subidas de al menos 1 km, 100 m y 3 % de media.</p>';
 R.C.forEach((c,i)=>{const z=c.pct<76||c.pct>88;
  h+='<div class="pac-c"><div class="pac-ch"><b>'+(i+1)+'</b><input class="pac-n" data-cn="'+c.key+'" value="'+esc(c.name)+'" aria-label="Nombre del puerto '+(i+1)+'"></div>'
   +'<p class="note">km '+nf(c.km0,1)+' · '+nf(c.len/1000,1)+' km · '+nf(c.gain)+' m · '+nf(c.avg*100,1)+' % · cima '+nf(c.top)+' m</p>'
   +'<div class="pac-r"><label class="pac-f"><span>% FTP</span><input data-cp="'+c.key+'" inputmode="numeric" value="'+c.pct+'"></label>'
   +'<div><small>Vatios</small><b>'+c.W+' W</b><i>'+nf(c.wkg,2)+' W/kg</i></div><div><small>Tiempo</small><b>'+hm(c.t)+' h</b><i>'+nf(c.kmh,1)+' km/h</i></div><div><small>VAM</small><b>'+nf(c.vam)+'</b><i>m/h</i></div></div>'
   +(z?'<p class="note pac-w">Fuera de «Paso» (76–88 %).</p>':'')+'</div>'});
 return h+'</section>'}
function parCard(p){
 const fw=ftpWeb(),kw=kgWeb();
 return'<details class="card pac" id="pacPar"><summary>Parámetros · '+nf(+p.kg,1)+' + '+nf(+p.bike,1)+' kg · FTP '+p.ftp+' W</summary><div class="pac-g">'
  +numF('kg','Tu peso (kg)',kw.v,1)+numF('bike','Bici y equipo (kg)')+numF('ftp','FTP (W)',fw.v,1)+numF('climb','% FTP en puertos')+numF('rest','% FTP resto')+numF('vmax','Máx. en bajada (km/h)')+numF('cda','CdA (m²)')+numF('crr','Rodadura (Crr)')
  +'</div><p class="note">Peso vacío: '+esc(kw.src)+'. FTP vacío: último registro'+(fw.d?' ('+dl(fw.d)+')':'')+'. CdA, rodadura y velocidad de bajada son supuestos; en llano y bajada influyen mucho. En bajadas de más del 2 % se cuenta 0 W. No se corrige la potencia por altitud ni calor.</p>'
  +'<button type="button" class="pac-b2" data-pac="reset">Valores de partida</button></details>'}
function weekCard(st,p){
 if(!st||!st.multi)return'';
 const L=st.b.stages;let T=0,kJ=0,tss=0,t70=0,n=0,nd=0;
 const rows=L.map((e,i)=>{const k=competitionEventKey(e),rt=db().rt[k];
  if(rt){const R=simulate(rt,p);n++;nd++;T+=R.T/3600;kJ+=R.kJ;tss+=R.tss;
   return'<tr><td>'+(i+1)+' · '+esc(e[3]||'')+'</td><td class="n">'+hm(R.T)+'</td><td class="n">'+nf(R.up)+'</td><td class="n">'+nf(R.IF,2)+'</td><td class="n">'+nf(R.tss)+'</td></tr>'}
  const d=durOf(k);if(d){nd++;t70+=d}
  return'<tr><td>'+(i+1)+' · '+esc(e[3]||'')+'</td><td class="n">'+(d?hm(d*3600):'—')+'</td><td class="n">—</td><td class="n">—</td><td class="n">sin GPX</td></tr>'}).join('');
 const H=T+t70,a=H*49,b=H*56.25,days=Math.round((Date.parse(st.b.end)-Date.parse(st.b.start))/864e5)+1;
 let ctl=null;try{const P=window.AFFPROY;if(P){const g=P.gather();if(!g.err&&g.last>g.baseDate){const o=P.run(g).out.find(q=>q.d===P.addD(st.b.start,-1));if(o)ctl=o.ctl}}}catch(e){}
 const full=nd===L.length;
 return'<section class="card pac"><h3>'+esc(st.b.name)+' · '+L.length+' etapas</h3><div class="scroll"><table><thead><tr><th>Etapa</th><th class="n">Tiempo</th><th class="n">D+</th><th class="n">IF</th><th class="n">TSS</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
  +(nd?'<div class="kpis">'+kpi('Total '+(full?'prueba':nd+' de '+L.length+' etapas'),nf(H,1)+' h',n?nf(kJ)+' kJ ('+n+' con GPX)':'')
    +kpi('TSS a IF 0,70',nf(a),full?nf(a/days)+' al día':'')+kpi('TSS a IF 0,75',nf(b),full?nf(b/days)+' al día':'')+(n===L.length?kpi('TSS del modelo',nf(tss),nf(tss/days)+' al día'):'')+'</div>':'')
  +'<p class="note">'+(full?'':'Total parcial: faltan etapas sin GPX ni duración prevista. ')+(ctl!=null?'CTL proyectado a la salida: <b>'+nf(ctl,1)+'</b> (hipótesis de Temporada › Forma). Compáralo con el TSS al día solo como referencia: no hay un CTL mínimo validado.':'Sin CTL proyectado a la salida de esta prueba.')+'</p></section>'}
function render(){
 const el=$('pacing');if(!el||el.classList.contains('pac-off'))return;
 const open=$('pacPar')&&$('pacPar').open;
 ARM=false;
 const S=stages(),DB=db();
 if(db().sel!==LIBRE&&!S.some(s=>s.k===db().sel))db().sel=S.length?S[0].k:LIBRE;
 const st=S.find(s=>s.k===db().sel)||null,p=par(),rt=db().rt[db().sel]||null;
 let R=null;if(rt)try{R=simulate(rt,p)}catch(e){MSG='⚠ No se ha podido calcular la ruta: '+e.message;console.error('AFFPACE',e)}
 CUR={st,rt,R,p};
 el.innerHTML=stageCard(S,st,rt,R,p)+parCard(p)+weekCard(st,p);
 if(open)$('pacPar').open=true}

/* ---------- acciones ---------- */
function importText(txt,file){
 const g=parseGpx(txt);if(!g.name)g.name=file||'';
 const prev=db().rt[db().sel];db().rt[db().sel]=g;
 if(!save()){if(prev)db().rt[db().sel]=prev;else delete db().rt[db().sel];return false}
 MSG='GPX cargado: '+nf(g.len/1000,1)+' km.';return true}
function toEvent(){
 const{st,R}=CUR;if(!st||!R)return;
 try{updateEventRecord(st.k,{name:st.e[0],date:st.e[1],km:String(Math.round(R.len/100)/10),ele:String(Math.round(R.up)),priority:st.e[3]||st.b.priority,durationHours:((UP.eventDetails||{})[st.k]||{}).durationHours||''});
  MSG='Guardado en Pruebas: '+nf(R.len/1000,1)+' km · '+nf(R.up)+' m.'}
 catch(e){MSG='⚠ No se ha podido guardar en Pruebas: '+e.message}
 render()}
function wire(el){
 el.addEventListener('change',e=>{const t=e.target;
  if(t.id==='pacSel'){db().sel=t.value;MSG='';save();render();return}
  if(t.id==='pacFile'){const f=t.files&&t.files[0];if(!f)return;
   if(f.size>15e6){MSG='⚠ El archivo pesa más de 15 MB.';render();return}
   f.text().then(x=>{importText(x,f.name)}).catch(er=>{MSG='⚠ No se ha cargado: '+er.message}).then(render);return}
  if(t.dataset.p){const k=t.dataset.p,v=t.value.trim().replace(',','.');
   if(v===''){delete db().par[k];MSG=''}
   else if(!(+v>=LIM[k][0]&&+v<=LIM[k][1]))MSG='⚠ Valor fuera de rango ('+LIM[k][0]+'–'+LIM[k][1]+').';
   else{db().par[k]=+v;MSG=''}
   save();render();return}
  const ck=t.dataset.cp??t.dataset.cn;if(ck==null)return;
  const rt=db().rt[db().sel];if(!rt)return;rt.cl=rt.cl||{};const o=rt.cl[ck]=rt.cl[ck]||{};
  if(t.dataset.cp!=null){const v=+t.value.replace(',','.');if(v>=LIM.climb[0]&&v<=LIM.climb[1])o.pct=v;else delete o.pct}
  else{const v=t.value.trim().slice(0,30);if(v)o.name=v;else delete o.name}
  MSG='';save();render()});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-pac]');if(!b||!CUR)return;const a=b.dataset.pac;
  if(a==='del'){if(b.dataset.ok){delete db().rt[db().sel];MSG='GPX quitado.';save();render()}else{b.dataset.ok=1;b.textContent='Toca otra vez para quitar'}}
  else if(a==='reset'){db().par={};MSG='';save();render()}
  else if(a==='ev')toEvent();
  else if(a==='avit'&&CUR.R){
   let has=0;try{has=(JSON.parse(localStorage.getItem('aa-avit-v1')||'{}').B||[]).length}catch(x){}
   if(has&&!ARM){ARM=true;b.textContent='Sustituirá la estructura actual: toca otra vez';return}ARM=false;const r=sendAvit(CUR.R,CUR.p);if(r){MSG=r.n+' tramos enviados'+(r.miss?' (sin km o pendiente en algunos)':'')+'.';
   try{if(window.affToast)window.affToast(r.n+' tramos cargados. Ajusta los parámetros y pulsa «Generar plan».')}catch(x){}}}})}

/* ---------- pestaña ---------- */
function box(){
 let n=$('pacing');if(n)return n;const p=$('p2');if(!p)return null;
 n=document.createElement('div');n.id='pacing';n.className='pac-off';p.appendChild(n);wire(n);return n}
function show(on){
 const el=box();if(!el)return;
 $('p2').classList.toggle('pac-on',on);el.classList.toggle('pac-off',!on);
 if(on)render()}
function navPatch(){
 const N=window.AFFNAV;if(!N||!Array.isArray(N.groups))return false;
 const g=N.groups.find(x=>x.id==='temporada'),t=g&&g.tabs.find(x=>x.n===2);if(!t)return false;
 if(!g.tabs.some(x=>x.v==='pacing')){t.v='pruebas';g.tabs.splice(g.tabs.indexOf(t)+1,0,{n:2,v:'pacing',l:'Pacing'})}
 const el=$('nvTabs'),b=el&&el.querySelector('.nv-tab[data-n="2"]');
 if(b&&!el.querySelector('.nv-tab[data-v="pacing"]')){
  b.dataset.v='pruebas';const c=b.cloneNode(false);c.dataset.v='pacing';c.id='nvt2pacing';c.textContent='Pacing';c.setAttribute('aria-selected','false');c.tabIndex=-1;b.after(c)}
 try{N.sync()}catch(e){console.error('AFFPACE',e)}
 return true}
document.addEventListener('aff-view',e=>{try{const d=e.detail||{};if(d.n===2)show(d.v==='pacing')}catch(x){console.error('AFFPACE',x)}});

box();
if(!navPatch())window.addEventListener('load',()=>{try{navPatch()}catch(e){console.error('AFFPACE',e)}});
window.AFFPACE={version:'v165',parseGpx,profile,climbs,speed,simulate,blocksFor,importText,sendAvit,render,state:db};
}catch(e){console.error('AFFPACE (aff-pacing.js)',e)}})();
