/* AFF · aff-bien-hoy.js (v209; v207; v200) · Bienestar «Hoy»: estado con franjas, sueño y turnos, sueño tras las noches y peso.
   Envuelve la pantalla desde fuera: no cambia aff-core.js ni el Planificador, ni el estado, las bases o los avisos.
   El estado se calcula igual que en bien() del core (7 días frente a los 28 anteriores, AFFSIG.evalSignal).
   No mueve las tarjetas que dibujan otros módulos: las ordena con CSS y las pliega con una clase.
   Marcha atrás: quitar sus dos líneas (js y css) de index.html. */
(function(){try{
if(window.AFFHOY)return;
const $=id=>document.getElementById(id),root=$('bien');
if(!root||typeof BI==='undefined'||typeof B0==='undefined'||!window.AFFSIG)return;
const DAY=864e5,p2=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const u=s=>Date.parse(s+'T00:00:00Z'),add=(s,n)=>new Date(u(s)+n*DAY).toISOString().slice(0,10);
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dm=s=>(+s.slice(8))+' '+MES[+s.slice(5,7)-1];
const rango=(a,b)=>a.slice(0,7)===b.slice(0,7)?(+a.slice(8))+' – '+dm(b):dm(a)+' – '+dm(b);
const nf=(v,d)=>v==null||!isFinite(v)?'—':Number(v).toFixed(d==null?1:d).replace('.',',');
const mean=a=>{const v=a.filter(x=>x!=null&&isFinite(x));return v.length?v.reduce((s,x)=>s+x,0)/v.length:null};
const idx=s=>Math.round((u(s)-B0)/DAY);
const val=(k,s)=>{const i=idx(s),a=BI[k];if(!a||i<0||i>=a.length)return null;const v=a[i];return v==null||v===''||!isFinite(v)||+v<=0?null:+v};
const T=()=>window.AFFTURN||null;
const turno=s=>{try{return T()?T().get(s):null}catch(e){return null}};
const cat=s=>{try{return T()?T().cat(s):null}catch(e){return null}};
const hayTurnos=()=>{try{return!!T()&&T().all().length>0}catch(e){return false}};
const svg=(d,w)=>'<svg aria-hidden="true" width="'+(w||16)+'" height="'+(w||16)+'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const UI={wk:0,sel:null,open:{}};

/* ---------- recuperación ---------- */
const ROWS=[['sl','sleep','Sueño',' h',1,1],['hrv','hrv','HRV',' ms',0,1],['rhr','rhr','FC en reposo',' lpm',0,-1]];
function datos(){
 const n=BI.hrv.length,tod=today(),o={rows:[],flags:[],base:0,last:null};
 ROWS.forEach(([k,key,name,unit,dec,sense])=>{
  const a=BI[k],rec=a.slice(n-7),base=a.slice(n-35,n-7),e=AFFSIG.evalSignal(key,rec,base);
  const thr=key==='hrv'?(e?e.b*e.thr:0):e?e.thr:0;
  o.rows.push({k,key,name,unit,dec,sense,e,thr,hoy:val(k,tod)});
  if(e&&e.adverse)o.flags.push(key);
  o.base=Math.max(o.base,base.filter(x=>x!=null&&isFinite(x)).length)});
 for(let i=n-1;i>=0;i--)if([BI.hrv[i],BI.rhr[i],BI.sl[i]].some(x=>x!=null)){o.last=new Date(B0+i*DAY).toISOString().slice(0,10);break}
 o.sinHoy=o.rows.every(r=>r.hoy==null);
 return o}
function barra(r){
 const W=184,c=W/2,e=r.e,dec=r.dec;
 if(!e||!r.thr)return'<span class="bh-nb">sin base</span>';
 const X=v=>Math.max(9,Math.min(W-9,c+r.sense*(v-e.b)/r.thr*38)),lim=e.b-r.sense*r.thr;
 let s='<rect y="12" width="'+W+'" height="16" rx="8" fill="#35605A"/><path d="M8 12H'+(c-38)+'V28H8A8 8 0 0 1 8 12Z" fill="#C9694F"/><rect x="'+(c-38)+'" y="8" width="76" height="24" rx="5" fill="#5DBE96"/><path d="M'+c+' 8V32" stroke="#17322F" stroke-width="1.5" stroke-dasharray="3 3"/>'
  +'<circle cx="'+X(e.a).toFixed(1)+'" cy="20" r="9" fill="#fff" stroke="#17322F" stroke-width="3"/>';
 if(r.hoy!=null)s+='<circle cx="'+X(r.hoy).toFixed(1)+'" cy="20" r="4.5" fill="#17322F" stroke="#F7D98A" stroke-width="2.5"/>';
 return'<svg role="img" aria-label="'+r.name+': media '+nf(e.a,dec)+r.unit+', base '+nf(e.b,dec)+', aviso '+(r.sense>0?'en o por debajo de ':'en o por encima de ')+nf(lim,dec)+'" width="'+W+'" height="52" viewBox="0 0 '+W+' 52">'+s+'<text x="'+c+'" y="47" text-anchor="middle" font-size="12" fill="#CFE6DF">base '+nf(e.b,dec)+'</text></svg>'}
const SHORT={sleep:'Sueño',hrv:'HRV',rhr:'FC en reposo'};
function recHtml(D){
 const f=D.flags,nof=D.rows.every(r=>!r.e);
 const est=nof?'Sin datos':f.length===0?'Normal':f.length===1?'Precaución':'Recuperación comprometida';
 let sub;
 if(nof)sub='No hay datos para comparar';
 else if(f.length===1)sub='1 señal: '+({hrv:'HRV por debajo de tu rango',rhr:'FC en reposo elevada',sleep:'sueño 1 h o más bajo tu media'})[f[0]];
 else if(f.length>1)sub=f.length+' señales: '+f.map(k=>SHORT[k]).join(' y ');
 else if(D.base<14)sub='Provisional: base de '+D.base+' días';
 else sub=D.sinHoy&&D.last?'Con datos hasta el '+dm(D.last):'Sin señales de aviso';
 const ic=nof?['#CFE6DF','M4 8h8']:f.length===0?['#BFF0DA','M4 8.3l2.7 2.7L12 5.5']:[f.length===1?'#F7D98A':'#F3B3A2','M8 4v5M8 12v.1'];
 let h='<section class="bh-rec"><div class="bh-rh"><div><small>Recuperación</small><h2'+(est.length>13?' class="l"':'')+'>'+est+'</h2><p>'+sub+'</p></div><span class="bh-ic" style="background:'+ic[0]+'">'+svg(ic[1],26)+'</span></div>'
  +'<div class="bh-rows"><div class="bh-axis"><div><span>Peor</span><span>Tu rango</span><span>Mejor</span></div></div>';
 D.rows.forEach(r=>{h+='<div class="bh-row"><div><small>'+r.name+'</small><b>'+(r.e?nf(r.e.a,r.dec)+r.unit:'—')+'</b><em>hoy '+nf(r.hoy,r.dec)+'</em></div>'+barra(r)+'</div>'});
 return h+'</div><div class="bh-lg"><span><i class="m"></i>Media 7 días</span><span><i class="h"></i>Hoy</span><span><i class="z"></i>Zona de aviso</span></div></section>'}
function porque(D){
 if(!D.flags.length)return'';
 const t={hrv:'HRV baja',rhr:'FC alta',sleep:'poco sueño'};
 const tx=D.rows.filter(r=>r.e&&r.e.adverse).map(r=>{const lim=r.e.b-r.sense*r.thr,d=r.key==='rhr'?0:1;
  return SHORT[r.key]+': media de 7 días '+nf(r.e.a,d||r.dec)+r.unit+'; el aviso salta en '+nf(lim,d)+' o '+(r.sense>0?'menos':'más')+' (base '+nf(r.e.b,d)+').'}).join(' ');
 return'<div class="bh-note '+(D.flags.length>1?'al':'av')+'"><b>Por qué: '+D.flags.map(k=>t[k]).join(' y ')+'</b><p>'+tx+'</p></div>'}

/* ---------- sueño y turnos ---------- */
const CN={M:'Mañana',T:'Tarde',D:'Libre',N1:'Primera noche',S:'Noche seguida',P:'Tras noche'};
const badge=c=>'<i class="bh-bd '+(c||'x')+'">'+(c==='D'?'L':c||'?')+'</i>';
function weekHtml(){
 const tod=today(),end=add(tod,-7*UI.wk),days=[];for(let i=6;i>=0;i--)days.push(add(end,-i));
 const tn=hayTurnos();
 let sel=UI.sel&&days.indexOf(UI.sel)>=0?UI.sel:null;
 if(!sel)sel=days.slice().reverse().find(d=>val('sl',d)!=null||val('hrv',d)!=null)||days[6];
 let h='<section class="bh-card"><div class="bh-h"><div><h3>'+(tn?'Sueño y turnos':'Sueño')+'</h3><p>'+rango(days[0],days[6])+'</p></div><button type="button" class="bh-ar" data-bh="prev" aria-label="Semana anterior">'+svg('M10 4L6 8l4 4')+'</button><button type="button" class="bh-ar" data-bh="next" aria-label="Semana siguiente"'+(UI.wk?'':' disabled')+'>'+svg('M6 4l4 4-4 4')+'</button></div><div class="bh-wk">';
 days.forEach(d=>{const v=val('sl',d),dt=new Date(u(d));
  h+='<button type="button" data-bh-d="'+d+'" aria-pressed="'+(tn&&d===sel)+'" aria-label="'+dm(d)+(v!=null?', '+nf(v)+' horas':', sin dato')+'"><span class="bh-col">'+(v!=null?'<b>'+nf(v)+'</b><span class="bh-bar'+(v<7?' lo':'')+'" style="height:'+Math.round(Math.max(8,Math.min(92,(v-3)*15)))+'px"></span>':'<b class="na">—</b><span class="bh-bar na"></span>')+'</span>'+(tn?badge(turno(d)):'')+'<small>'+'DLMXJVS'[dt.getUTCDay()]+' '+dt.getUTCDate()+'</small></button>'});
 h+='</div>';
 if(tn){const c=cat(sel),hv=val('hrv',sel),rh=val('rhr',sel);
  h+='<div class="bh-det"><div><b>'+(c?CN[c]:'Sin turno')+' · '+dm(sel)+'</b><small>Sueño de la noche anterior o del día, si vienes de noche</small></div><span>HRV '+nf(hv,0)+'</span><span>FC '+nf(rh,0)+'</span></div>'}
 else h+='<div class="bh-det col"><b>Sin turnos registrados: se ve solo el sueño.</b><button type="button" class="bh-b" data-bh="turnos">Añadir turnos en Calendario</button></div>';
 return h+'<div class="bh-k"><span><i style="background:#4DAE88"></i>7 h o más</span><span><i style="background:#F0A58E"></i>Menos de 7 h</span></div></section>'}

/* ---------- sueño tras las noches ---------- */
function rachas(){
 if(!hayTurnos())return[];
 const tod=today(),all=T().all(),out=[];
 all.forEach(d=>{if(d>tod||turno(d)!=='N'||turno(add(d,-1))==='N')return;
  let e=d;while(turno(add(e,1))==='N')e=add(e,1);
  out.push({s:d,e})});
 return out.slice(-2).map(r=>{const tod2=today(),get=d=>d<=tod2?val('sl',d):null,seg=[];
  for(let d=add(r.s,1);d<=r.e;d=add(d,1))seg.push(get(d));
  const post=k=>{const d=add(r.e,k);return turno(d)==='N'?null:get(d)};
  return{s:r.s,fin:add(r.e,3),v:[get(r.s),mean(seg),post(1),post(2),post(3)]}})}
function nochesHtml(){
 const R=rachas();if(!R.length)return'';
 const tod=today(),open=R[R.length-1].fin>tod,L=['1.ª noche','Noche seguida','Tras noche','1 día después','2 días después'];
 let h='<section class="bh-card"><div class="bh-h"><div><h3>Sueño tras las noches</h3><p>Horas, en tus rachas de noches</p></div><span class="bh-chip">'+R.length+(R.length>1?' rachas':' racha')+'</span></div><div class="bh-nt">';
 L.forEach((l,i)=>{h+='<div><div class="bh-nc">'+[0,1].slice(0,R.length).map(g=>{const v=R[g].v[i];return v!=null?'<span><b>'+nf(v)+'</b><i class="g'+(R.length>1?g:1)+'" style="height:'+Math.round(Math.min(92,v*9))+'px"></i></span>':'<span><b class="na">·</b></span>'}).join('')+'</div><small>'+l+'</small></div>'});
 h+='</div><div class="bh-k">'+R.map((r,g)=>'<span><i style="background:'+((R.length>1?g:1)?'#5B5BD6':'#B9B7F0')+'"></i>'+(r.fin>tod?'desde el '+dm(r.s):rango(r.s,r.fin))+'</span>').join('')+'</div>';
 return h+'<p class="bh-p">'+(open?'La última racha aún no ha terminado.':'Con tan pocas rachas no se sacan conclusiones.')+'</p></section>'}

/* ---------- peso ---------- */
function pesoHtml(){
 let M;try{M=window.AFFPESO&&AFFPESO.modelo()}catch(e){M=null}
 if(!M)return'';
 const a=M.E.m,open=UI.open.peso;
 let h='<section class="bh-card"><div class="bh-h"><div><h3>Peso</h3></div><p>Media 7 días</p></div>';
 if(a==null)h+='<p class="bh-p">Sin media de 7 días: hacen falta 3 pesos (hay '+M.E.n+').</p>';
 else{
  const prev=M.S.slice(1).map(s=>s.m).filter(x=>x!=null),all=prev.concat(a,65,66),lo=Math.floor(Math.min(...all,65)),hi=Math.ceil(Math.max(...all,70));
  const W=280,S=(W-28)/(hi-lo),X=k=>14+(k-lo)*S,step=Math.ceil((hi-lo)/6);
  let s='<rect y="34" width="'+W+'" height="12" rx="6" fill="#EEECF4"/><rect x="'+X(65).toFixed(1)+'" y="30" width="'+S.toFixed(1)+'" height="20" rx="7" fill="#A5DDC4"/><text x="'+X(65.5).toFixed(1)+'" y="20" text-anchor="middle" font-size="13" font-weight="600" fill="#145440">65–66</text>'
   +prev.map(v=>'<circle cx="'+X(v).toFixed(1)+'" cy="40" r="5" fill="#B9B5C9"/>').join('')+'<circle cx="'+X(a).toFixed(1)+'" cy="40" r="10" fill="#14141A" stroke="#fff" stroke-width="3"/>';
  for(let k=lo;k<=hi;k+=step)s+='<text x="'+X(k).toFixed(1)+'" y="68" text-anchor="middle" font-size="13" fill="#62626E">'+k+'</text>';
  h+='<div class="bh-wt"><b>'+nf(a)+' kg</b><div>'+(M.ritmo!=null&&M.run.length>=4?'<strong>'+(M.ritmo>=0?'+':'−')+nf(Math.abs(M.ritmo),2)+' kg por semana</strong><small>ritmo de las 3 últimas</small>':'<strong>Ritmo: aún no</strong><small>faltan semanas de peso</small>')+'</div></div>'
   +'<svg class="bh-sc" role="img" aria-label="Peso medio '+nf(a)+' kg; objetivo 65 a 66" viewBox="0 0 '+W+' 74">'+s+'</svg>'}
 h+='<p class="bh-p">'+(prev_(M)?'Puntos grises: las semanas previas. ':'')+'Peso de cálculo: '+(M.E.c!=null?String(M.E.c).replace('.',',')+' kg':'sin definir')+', se cambia a mano.</p>';
 if(M.E.av)h+='<div class="bh-note av in"><b>Revisar el peso de cálculo</b><p>La media y el peso de cálculo difieren 1 kg o más.</p><button type="button" class="bh-b" data-bh="pesoir">Ir al campo en Nutrición</button></div>';
 return h+'<button type="button" class="bh-b" data-bh-f="peso" aria-expanded="'+!!open+'">'+(open?'Ocultar el seguimiento':'Ver el seguimiento detallado')+'</button></section>'}
const prev_=M=>M.S.slice(1).some(s=>s.m!=null);

/* ---------- montaje ---------- */
const mk=(id,bw,cls)=>{let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.dataset.bw=bw;if(cls)e.className=cls;root.insertBefore(e,root.querySelector(':scope>.bw-done'))}return e};
function head(key,bw,t,sub,tag,order){
 const e=mk('bhF-'+key,bw,'bh-fold'),open=!!UI.open[key];
 const h='<button type="button" data-bh-f="'+key+'" aria-expanded="'+open+'"><span><b>'+t+'</b><small>'+sub+'</small></span>'+(tag?'<em>'+tag+'</em>':'')+svg(open?'M4 10l4-4 4 4':'M4 6l4 4 4-4')+'</button>';
 if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}e.style.order=order;return open}
const put=(e,order,shut)=>{if(!e)return;e.style.order=order;e.classList.toggle('bh-x',!!shut)};
const setH=(e,h)=>{if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}};
function top(){
 const e=mk('bhTop','tend'),D=datos();let h=recHtml(D)+porque(D);
 if(D.sinHoy)h+='<div class="bh-note n"><b>Aún no hay dato de hoy</b><p>Se ve la media de los últimos datos, sin el punto de hoy. Aparece al sincronizar Intervals.icu.</p></div>';
 if(D.base<14)h+='<div class="bh-note av"><b>Tu base aún es corta</b><p>Con menos de 14 días de base, el aviso de HRV usa un 8 % fijo en vez de tu umbral. Con menos de 7, la comparación es poco fiable.</p></div>';
 /* v209: plan de sueño de las noches (aff-sueno.js) */
 if(window.AFFSUE)h+=AFFSUE.html();
 setH(e,h+weekHtml()+nochesHtml()+pesoHtml());e.style.order=10}
let lastTb=null,busy=false;
function hoy(){
 top();
 const kids=[...root.children],by=s=>root.querySelector(':scope>'+s);
 put($('pesoSeg'),11,!UI.open.peso);
 /* v207: historial del chequeo al levantarse (aff-chequeo.js) */
 if(window.AFFCHK){const o=head('chk','tend','Chequeos','Piernas, molestias y síntomas','',15),x=mk('ckCard','tend','card');x.style.order=16;x.classList.toggle('bh-x',!o);
  if(o){let w=$('ckHist');if(!w){w=document.createElement('div');w.id='ckHist';x.appendChild(w)}setH(w,AFFCHK.historial())}}
 const ctl=$('tnctl'),charts=kids.filter(c=>c.querySelector(':scope>.tn-ch2'));
 if(ctl||charts.length){const o=head('graf','tend','Gráficas','HRV, FC, sueño y peso con turnos',typeof BR!=='undefined'?(BR?BR+' días':'Temporada'):'',20);[ctl].concat(charts).forEach(c=>put(c,21,!o))}
 const fa=by('[data-bw-fa]');
 if(fa){const k=fa.querySelector('.bw-k b');const o=head('fat','tend','Fatiga','Dato de Intervals.icu, escala sin confirmar',k?k.textContent:'',30);put(fa,31,!o)}
 const oc=head('calc','tend','Cómo se calcula','Señales, límites y periodo','',40);
 const x=mk('bhCalc','tend','card');setH(x,'<ul class="bh-ul"><li><b>Señales:</b> media de los últimos 7 días frente a la de los 28 anteriores.</li><li><b>HRV:</b> aviso si cae tu umbral individual (entre 5 y 15 %; 8 % con menos de 14 datos).</li><li><b>FC en reposo:</b> aviso con 3 lpm o más por encima.</li><li><b>Sueño:</b> aviso con 1 h o más por debajo.</li><li><b>Estado:</b> sin avisos, Normal; uno, Precaución; dos o más, Recuperación comprometida.</li></ul>');
 put(x,41,!oc);put(by('.sg'),42,!oc);put(by('.kpis'),43,!oc);
 const notes=kids.filter(c=>c.tagName==='P'&&c.classList.contains('note')&&c.dataset.bw==='tend'),n=notes[notes.length-1];
 if(n){const t='Compara tus últimos 7 días con las 4 semanas anteriores. Es orientativo: no es un diagnóstico ni decide la sesión.';if(n.textContent!==t)n.textContent=t;n.style.order=90}}
function porTurno(){
 const by=s=>root.querySelector(':scope>'+s),h2=t=>[...root.querySelectorAll(':scope>h2')].find(e=>e.textContent.indexOf(t)>=0);
 const note=by('.bw-note');if(note){const l=note.querySelector('[data-bw-go]');if(l&&l.textContent!=='Hoy')l.textContent='Hoy';const tx=[...note.querySelectorAll('p')][0];if(tx)tx.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.indexOf('Tendencias')>=0)n.textContent=n.textContent.replace('de Tendencias','de «Hoy»')});note.style.order=10}
 const a=h2('por tipo de día');if(a){a.style.order=11;if(a.nextElementSibling&&!a.nextElementSibling.dataset.bhK)a.nextElementSibling.dataset.bhK='tabla'}
 put(by('[data-bh-k="tabla"]'),12);
 const tb=$('tbBase');
 if(tb){
  if(tb!==lastTb){['bhEf','bhLim'].forEach(i=>{const e=$(i);if(e)e.remove()});lastTb=tb}
  const sec=tb.querySelector('.tb-sec'),det=tb.querySelector('.tb-det');
  if(sec){const e=mk('bhEf','turno','card bw-card tb');e.appendChild(sec)}
  if(det){const e=mk('bhLim','turno','card bw-card tb');det.open=true;e.appendChild(det)}
  const o=head('bases','turno','Bases por turno','Mediana por tipo de día','',20);put(tb,21,!o)}
 if($('bhEf')){const o=head('ef','turno','Efecto en tu recuperación','Con tu base general y con la de turno','',30);put($('bhEf'),31,!o)}
 const c=h2('clasifica');
 if(c){if(c.nextElementSibling&&!c.nextElementSibling.dataset.bhK)c.nextElementSibling.dataset.bhK='clasifica';c.classList.add('bh-x')}
 const cc=by('[data-bh-k="clasifica"]');
 if(cc){const o=head('cla','turno','Cómo se clasifica cada dato','Ejemplo con una racha de noches','',40);put(cc,41,!o)}
 if($('bhLim')){const o=head('lim','turno','Cómo se calcula y límites','Medias descriptivas, no causales','',50);put($('bhLim'),51,!o)}}
const obs=new MutationObserver(()=>mount());
function mount(){
 if(busy||!root.querySelector(':scope>.bw-done'))return;
 busy=true;obs.disconnect();
 try{root.classList.add('bh');hoy();porTurno();
  const v=window.AFFBIEN?AFFBIEN.vista():'tend';
  root.querySelectorAll(':scope>[data-bw]').forEach(e=>e.classList.toggle('bw-off',e.dataset.bw!==v))}
 catch(e){console.error('Bienestar › Hoy (aff-bien-hoy.js)',e);root.classList.remove('bh');root.querySelectorAll('.bh-x').forEach(x=>x.classList.remove('bh-x'))}
 finally{busy=false;obs.observe(root,{childList:true})}}
root.addEventListener('click',e=>{
 const f=e.target.closest('[data-bh-f]');
 if(f){const k=f.dataset.bhF;UI.open[k]=!UI.open[k];mount();const n=root.querySelector('[data-bh-f="'+k+'"]');if(n)n.focus({preventScroll:true});return}
 const d=e.target.closest('[data-bh-d]');if(d){UI.sel=d.dataset.bhD;mount();return}
 const b=e.target.closest('[data-bh]');if(!b)return;const a=b.dataset.bh;
 if(a==='prev'){UI.wk++;UI.sel=null;mount()}
 else if(a==='next'){if(UI.wk)UI.wk--;UI.sel=null;mount()}
 else if(a==='turnos'){if(T())T().openTurnos()}
 else if(a==='pesoir'){if(window.AFFPESO)AFFPESO.ir()}});
document.addEventListener('aff-datos',()=>setTimeout(mount,0));
document.addEventListener('aff-chequeo',()=>mount());
window.AFFHOY={version:'v200',mount,datos};
obs.observe(root,{childList:true});
mount();
}catch(e){try{console.error('aff-bien-hoy',e)}catch(x){}}})();
