/* AFF · aff-mensual.js (v203) — Calendario › Mensual, diseño «El perfil del mes». Solo presentación.
   - Envuelve cal() y calDet() desde fuera: deja que aff-core.js y aff-turnos.js hagan lo de siempre (datos, límites de meses, CLN.by)
     y después sustituye el contenido de #cal. No toca aff-core.js, aff-turnos.js (ni Calendario › Turnos) ni el Planificador.
   - Los botones usan los atributos que ya escuchan aff-core.js y aff-turnos.js: #cp/#cn (mes), data-cm="hoy", data-tn-tg (interruptor),
     data-td (tocar un día), data-cc (cerrar), data-tn-day («Ver el día»), data-tn-go («Añadir en Turnos») y data-ad (Semanas/Meses).
   - Semanas y meses: los mismos agregados que Análisis (AFFADH, igual cálculo que «Plan vs realizado»). No guarda nada nuevo.
   Marcha atrás: quitar de index.html su <link> y su <script>. */
(function(){try{
if(typeof cal!=='function'||typeof CLN==='undefined'||typeof UP==='undefined')return;
const p7=document.getElementById('p7'),host=document.getElementById('cal');
if(!p7||!host)return;
const $=id=>document.getElementById(id);
const ISO=/^\d{4}-\d{2}-\d{2}$/,DAY=864e5,UK='aff-turnos-ui-v1';
const u=iso=>Date.parse(iso+'T00:00:00Z');
const addD=(iso,n)=>new Date(u(iso)+n*DAY).toISOString().slice(0,10);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dow=iso=>(new Date(u(iso)).getUTCDay()+6)%7;
const mon=iso=>addD(iso,-dow(iso));
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const dt=(iso,o)=>new Date(u(iso)).toLocaleDateString('es-ES',Object.assign({timeZone:'UTC'},o));
const longD=iso=>cap(dt(iso,{weekday:'long',day:'numeric',month:'long'}));
const nn=v=>v!=null&&v!==''&&isFinite(v);
const dec=(v,d)=>(+v).toFixed(d||0).replace('.',',');
const mil=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const hdec=s=>dec(Math.round(s/360)/10,1).replace(',0','');
const dur=s=>{const m=Math.round(s/60);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+String(r).padStart(2,'0'):'')};
const NAME={M:'Mañana',T:'Tarde',N:'Noche',D:'Libre'},LET={M:'M',T:'T',N:'N',D:'L'};
const T=()=>window.AFFTURN&&typeof AFFTURN.get==='function'?AFFTURN:null;
const showT=()=>{try{const v=JSON.parse(localStorage.getItem(UK)||'null');return!(v&&v.show===false)}catch(e){return true}};
const turno=iso=>{const t=T();return t?t.get(iso):null};
const trasN=iso=>{const t=T();return!!(t&&t.post&&t.post(iso))};
const selIso=()=>{const s=String(CLN.sel||'').slice(0,10);return ISO.test(s)?s:null};

const P={left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',x:'M6 6l12 12M18 6 6 18'};
const IC={bike:'<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9l3 8M13 6h3"/>',
 dumb:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>'};
const svg=(d,s)=>'<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
const pa=(k,s)=>svg('<path d="'+P[k]+'"/>',s);

/* ---------- clasificación ---------- */
const evFz=(d,n)=>((UP.cal&&UP.cal.ev)||[]).find(x=>x&&x.d===d&&x.n===n)||null;
/* Lo hecho se clasifica por el TIPO de la actividad; el rango sale de la etiqueta del nombre. Lo planificado no trae tipo: se mira el evento y, si no, el nombre. */
function kind(a){
 if(a.k!=='p')return a.ty==='bici'?'b':a.ty==='fuerza'?'f':'o';
 if(a.synt||a.pv)return a.ty==='fuerza'?'f':'b';
 const e=evFz(a.d,a.n);if(e)return e.ty==='fuerza'?'f':'b';
 return /fuerza/i.test(a.n||'')?'f':'b'}
function rank(a){
 const k=kind(a);if(k==='f')return'fz';if(k==='o')return'sr';
 const m=/^\s*\[(CLAVE|SEC|COM)\]/i.exec(a.n||'');return m?{CLAVE:'cl',SEC:'se',COM:'co'}[m[1].toUpperCase()]:'sr'}
const COL={cl:'#B5432B',se:'#B58A0F',co:'#1F7A5C',fz:'#5B5BD6',sr:'#74717F'};
const name=n=>String(n||'Sesión').replace(/^\s*\[(CLAVE|SEC|COM)\]\s*/i,'');

/* ---------- semanas y meses (mismo cálculo que Análisis) ---------- */
const periods=m=>{try{return(window.AFFADH&&AFFADH.periodos(m))||null}catch(e){console.error('AFFMES',e);return null}};

/* ---------- rejilla ---------- */
function block(a,iso,tod,k){
 const c=COL[rank(a)],h=nn(a.tss)&&+a.tss>0?Math.max(11,Math.round(+a.tss*k)):11;
 if(a.canc)return'<i class="mn-b canc" style="height:'+Math.max(16,h)+'px">–</i>';
 if(a.k!=='p')return'<i class="mn-b" style="height:'+h+'px;background:'+c+'"></i>';
 if(iso<tod)return'<i class="mn-b miss" style="height:'+Math.max(16,h)+'px">✕</i>';
 return'<i class="mn-b pl" style="height:'+h+'px;border-color:'+c+'"></i>'}
function sesTxt(acts,iso,tod){
 if(!acts.length)return'';
 const nc=acts.filter(a=>a.canc).length;acts=acts.filter(a=>!a.canc);if(!acts.length)return', '+nc+(nc===1?' sesión cancelada':' sesiones canceladas');
 const d=acts.filter(a=>a.k!=='p').length,p=acts.length-d;
 return (nc?', '+nc+(nc===1?' sesión cancelada':' sesiones canceladas'):'')+', '+(d?d+(d===1?' sesión hecha':' sesiones hechas'):'')+(d&&p?', ':'')+(p?p+(iso<tod?(p===1?' sesión no hecha':' sesiones no hechas'):(p===1?' sesión planificada':' sesiones planificadas')):'')}
function cell(iso,mm,tod,sw,k){
 const acts=(CLN.by[iso]||[]).slice(0,4),c=sw?turno(iso):null,post=sw&&trasN(iso);
 return'<button type="button" class="mn-d'+(iso.slice(0,7)!==mm?' out':'')+(iso===tod?' tod':'')+(selIso()===iso?' sel':'')+'" data-td="'+iso+'" aria-pressed="'+(selIso()===iso)+'" aria-label="'
  +E(longD(iso)+(iso===tod?', hoy':'')+(c?', turno '+NAME[c].toLowerCase():'')+(post?' (día tras noche)':'')+sesTxt(CLN.by[iso]||[],iso,tod))+'">'
  +acts.map(a=>block(a,iso,tod,k)).join('')
  +'<span class="mn-n'+(sw?' '+(c||'none'):'')+(post?' post':'')+'">'+(+iso.slice(8))+(sw?'<small>'+(c?LET[c]:'–')+'</small>':'')+'</span></button>'}
function grid(y,m,tod,sw){
 const mm=y+'-'+String(m+1).padStart(2,'0'),first=mm+'-01',last=new Date(Date.UTC(y,m+1,0)).toISOString().slice(0,10),W=periods('w')||[];
 const days=[];for(let d=mon(first);d<=addD(mon(last),6);d=addD(d,1))days.push(d);
 /* altura: la misma escala para todo el mes; el día con más TSS no pasa de 58 px */
 const max=Math.max(0,...days.map(d=>(CLN.by[d]||[]).reduce((s,a)=>s+(nn(a.tss)?+a.tss:0),0))),k=max>0?Math.min(.311,58/max):.311;
 let h='<div class="mn-card mn-grid"><div class="mn-swr"><span id="mnSwL">Turnos</span><button type="button" role="switch" class="mn-sw" data-tn-tg="1" aria-checked="'+sw+'" aria-labelledby="mnSwL"><i></i></button></div>'
  +'<div class="mn-wk head" aria-hidden="true"><div class="mn-days">'+'LMXJVSD'.split('').map(x=>'<span>'+x+'</span>').join('')+'</div><div class="mn-tot"><b>TSS</b></div></div>';
 for(let i=0;i<days.length;i+=7){
  const w=days[i],r=W.find(x=>x.ini===w),done=r&&r.tn?Math.round(r.t):null,plan=r&&r.tpn?Math.round(r.tp):null,pc=done!=null&&plan?Math.min(100,Math.round(done/plan*100)):0;
  h+='<div class="mn-wk"><div class="mn-days">'+days.slice(i,i+7).map(d=>cell(d,mm,tod,sw,k)).join('')+'</div>'
   +'<div class="mn-tot" aria-label="Semana: '+(done!=null?done:'sin')+' TSS realizado de '+(plan!=null?plan:'—')+'"><b>'+(done!=null?mil(done):'—')+'</b><span>de '+(plan!=null?mil(plan):'—')+'</span><em><i style="width:'+pc+'%"></i></em></div></div>'}
 const lg=(c,t)=>'<span><i style="background:'+c+'"></i>'+t+'</span>';
 h+='<div class="mn-lg">'+lg(COL.cl,'Clave')+lg(COL.se,'Secundaria')+lg(COL.co,'Complemento')+lg(COL.fz,'Fuerza')+lg(COL.sr,'Sin rango')
  +'<span><i class="pl"></i>Planificada</span><span><b>✕</b>No hecha</span><span><b>–</b>Cancelada</span>'
  +(sw?['M','T','N','D'].map(c=>'<span><u class="mn-tn '+c+'">'+LET[c]+'</u>'+NAME[c]+'</span>').join('')+'<span><i class="post"></i>Tras noche</span>':'')
  +'</div><p class="mn-note">Altura: TSS. La fuerza prevista no trae TSS: altura fija.</p></div>';
 return h}
function headHtml(y,m,tod,lo,hi){
 const mm=y+'-'+String(m+1).padStart(2,'0'),now=tod.slice(0,7),r=(periods('m')||[]).find(x=>x.key===mm),fut=mm>now;
 const st=fut?[['—','sesiones hechas'],[r&&r.spn?hdec(r.sp)+' h':'—','previstas'],[r&&r.tpn?mil(r.tp):'—','TSS previsto']]
  :[[r&&r.ac?String(r.ac):'—','sesiones hechas'],[r&&r.sn?hdec(r.s)+' h':'—','bici y fuerza'],[r&&r.tn?mil(r.t):'—','TSS']];
 return'<div class="mn-hero"><div class="mn-h1"><div class="mn-t"><b>'+cap(dt(mm+'-01',{month:'long'}))+'</b><span>'+y+(mm===now?' · hasta hoy':fut?' · previsto':'')+'</span></div>'
  +'<button type="button" class="mn-hb hoy" data-cm="hoy">Hoy</button>'
  +'<button type="button" class="mn-hb" id="cp" aria-label="Mes anterior"'+(CLN.m<=lo?' disabled':'')+'>'+pa('left')+'</button>'
  +'<button type="button" class="mn-hb" id="cn" aria-label="Mes siguiente"'+(CLN.m>=hi?' disabled':'')+'>'+pa('right')+'</button></div>'
  +'<div class="mn-h2">'+st.map(s=>'<div><b>'+s[0]+'</b><span>'+s[1]+'</span></div>').join('')+'</div></div>'}

/* ---------- ficha del día ---------- */
const OPEN={};                                     /* zonas abiertas: fecha|sesión:p|h */
const tri=L=>'<div class="mn-tri">'+L.map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'</div>';
const row=(l,v)=>'<div class="mn-row"><span>'+l+'</span><b>'+v+'</b></div>';
const dot=c=>'<i class="mn-dot" style="background:'+c+'"></i>';
const unit=(v,un,d)=>nn(v)?(d?dec(v,d):mil(v))+' '+un:'—';
function zones(a,kd){
 const Pw=kd==='p',Z=Pw?a.zp:a.zf;
 if(!Z)return'<p class="mn-note">Sin datos de zonas en el archivo.</p>';
 const tot=Z.reduce((s,x)=>s+x,0)||1,mx=Math.max(...Z)||1,F=ftpN();let lo=0;
 const rg=Pw?ZPN.map(z=>{const hi=z[2]?Math.round(z[2]*F/100):null,r=hi==null?'> '+(lo-1)+' W':lo+' – '+hi+' W';if(hi!=null)lo=hi+1;return r}):['0 – 122','123 – 140','141 – 154','155 – 170','171 – 176'].map(x=>x+' ppm');
 const nm=Pw?ZPN.map(z=>z[0]+' · '+z[1]):Z.map((_,i)=>'Z'+(i+1)),col=Pw?ZCP:ZCH;
 return'<div class="mn-zp">'+(Pw?'<p class="mn-note">Rangos con FTP '+F+' W</p>':'')+Z.map((s,i)=>'<div><div class="mn-zl"><span><b>'+E(nm[i])+'</b> <small>'+rg[i]+'</small></span><span>'+tz(s)+' · '+dec(s/tot*100)+' %</span></div><div class="mn-zk"><i style="width:'+(s?Math.max(3,Math.round(s/mx*100)):0)+'%;background:'+col[i]+'"></i></div></div>').join('')+'</div>'}
function zbtn(iso,i,kd,l,v,has){
 if(!has)return row(l,v);
 const key=iso+'|'+i+':'+kd,on=!!OPEN[key];
 return'<button type="button" class="mn-row btn" data-mn-z="'+key+'" aria-expanded="'+on+'"><span>'+l+'</span><b>'+v+' '+pa(on?'up':'down',16)+'</b></button>'+(on?zones(CLN.by[iso][i],kd):'')}
function chart(a){
 if(!a.bl||!a.bl.length)return'';
 const tot=a.bl.reduce((s,b)=>s+b.s,0),H=84,hh=z=>10+z*10.5;let x=0,sv='';const used={};
 a.bl.forEach(b=>{const w=b.s/tot*320,y1=hh(b.z),y2=hh(b.z2||b.z);used[b.z]=1;
  sv+='<polygon points="'+x.toFixed(1)+','+H+' '+x.toFixed(1)+','+(H-y1).toFixed(1)+' '+(x+w).toFixed(1)+','+(H-y2).toFixed(1)+' '+(x+w).toFixed(1)+','+H+'" fill="'+ZCP[b.z-1]+'" stroke="#fff" stroke-width=".8"/>';x+=w});
 return'<div class="mn-st"><h3>Estructura del entrenamiento</h3><svg viewBox="0 0 320 '+H+'" width="100%" role="img" aria-label="Estructura del entrenamiento por zonas">'+sv+'</svg>'
  +'<div class="mn-ax"><span>0</span><span>'+dur(tot)+'</span></div><div class="mn-zlg">'+Object.keys(used).sort().map(z=>'<span>'+dot(ZCP[z-1])+'Z'+z+'</span>').join('')+'</div></div>'}
function session(a,i,iso,tod){
 const p=a.k==='p',canc=!!a.canc,miss=!canc&&p&&iso<tod,k=kind(a),c=COL[rank(a)],bike=k==='b';
 const line=[a.s>0?dur(a.s)+(!p&&a.sp>0?' de '+dur(a.sp):''):null,nn(a.tss)?mil(a.tss)+' TSS'+(!p&&a.tp>0?' de '+mil(a.tp):''):(p?'sin TSS previsto':null)].filter(Boolean).join(' · ');
 const pill=!p?'<span class="mn-pill done">✓ Hecha</span>':canc?'<span class="mn-pill miss">Cancelada</span>':miss?'<span class="mn-pill miss">✕ No hecha</span>':'<span class="mn-pill">Planificada</span>';
 let h='<div class="mn-card"><div class="mn-sh"><span class="mn-ico'+(p?' pl':'')+'" style="'+(p?'color:'+c+';border-color:'+c:'background:'+c)+'">'+svg(IC[k==='f'?'dumb':k==='b'?'bike':'pulse'],22)+'</span><div><b>'+E(name(a.n))+'</b><span>'+line+'</span></div>'+pill+'</div>'
  +tri([['Tiempo',a.s>0?dur(a.s):'—'],['TSS',nn(a.tss)?mil(a.tss):'—'],['IF',nn(a.iff)?dec(a.iff,2):'—']]);
 if(!p){
  const dc=a.dc,cu=nn(a.cu)?Math.round(a.cu):null;
  const cuv=cu==null?'—':cu<80||cu>120?'<span class="mn-pill miss">'+cu+' % · desvío &gt; 20 %</span>':cu<90||cu>110?'<span class="mn-pill warn">'+cu+' % · desvío 10–20 %</span>':'<span class="mn-pill done">'+cu+' %</span>';
  const G=[
   ['Potencia',[[nn(a.pm),zbtn(iso,i,'p','Potencia media',unit(a.pm,'W'),nn(a.pm))],[nn(a.np),row('Potencia normalizada',unit(a.np,'W'))],[nn(a.ef),row('EF',nn(a.ef)?dec(a.ef,2):'—')]]],
   ['Pulso',[[nn(a.fc),zbtn(iso,i,'h','Pulso medio',unit(a.fc,'ppm'),nn(a.fc))],[nn(dc),row('Pw:Hr',nn(dc)?dot(dc<3?'#6DBE7A':dc<5?'#F2DC4B':dc<=8?'#F08A5D':'#D8453A')+dec(dc,1)+' %':'—')]]],
   ['Recorrido',[[nn(a.km),row('Distancia',unit(a.km,'km',1))],[nn(a.de),row('Desnivel',unit(a.de,'m'))]]],
   ['Valoración',[[cu!=null,row('Cumplimiento',cuv)],[!!a.fe,row('Sensaciones',a.fe?face(a.fe,18)+FEL[a.fe-1][0]:'—')]]]];
  /* en bici salen todas las filas (con «—» si falta el dato); en otras actividades solo las que tienen dato */
  G.forEach(g=>{const rs=g[1].filter(r=>bike||r[0]).map(r=>r[1]);if(rs.length)h+='<div class="mn-g"><h3>'+g[0]+'</h3>'+rs.join('')+'</div>'})}
 /* v248: sectores (aff-sectores.js) */
 if(!p&&bike&&window.AFFSEC)h+='<button type="button" class="mn-btn alt" data-sc-cal="'+iso+'|'+i+'">Sectores</button>';
 if(p){
  if(canc)h+='<p class="mn-note">Cancelada en el Planificador. Cuenta como no hecha en la revisión semanal y en la evaluación del ciclo.</p>';
  else h+=chart(a)+'<div class="mn-g"><h3>Pasos</h3>'+(a.ps&&a.ps.length?'<ol class="mn-stp">'+a.ps.map((x,j)=>'<li><i>'+(j+1)+'</i><span>'+E(x)+'</span></li>').join('')+'</ol>':'<p class="mn-note">Sin pasos detallados.</p>')+'</div>'
   +(miss?'<p class="mn-note">Sesión prevista que no se hizo.</p>':'')}
 return h+'</div>'}
function wellVal(arr,iso){try{const i=Math.round((u(iso)-B0)/DAY);if(!arr||i<0||i>=arr.length)return null;const v=arr[i];return nn(v)?+v:null}catch(e){return null}}
function ficha(iso,tod){
 const sw=showT(),c=sw?turno(iso):null,post=sw&&trasN(iso),acts=CLN.by[iso]||[],hoy=iso===tod,when=hoy?'hoy':iso<tod?'pasado':'previsto';
 const title=hoy?'Hoy, '+dt(iso,{weekday:'long'})+' '+(+iso.slice(8)):cap(dt(iso,{weekday:'long'}))+' '+(+iso.slice(8));
 const sub=!sw?cap(when):(c?'Turno '+NAME[c].toLowerCase()+(post?' · día tras noche':''):'Sin turno registrado')+' · '+when;
 let h='<div class="mn-card"><div class="mn-fh">'+(sw?'<span class="mn-tn big '+(c||'none')+(post?' post':'')+'" aria-hidden="true">'+(c?LET[c]:'–')+'</span>':'')
  +'<div><b>'+E(title)+'</b>'+(!sw&&hoy?'':'<span>'+E(sub)+'</span>')+'</div><button type="button" class="mn-x" data-cc="1" aria-label="Cerrar la ficha">'+pa('x')+'</button></div>';
 if(sw&&!c)h+='<button type="button" class="mn-btn alt" data-tn-go="'+iso+'">Añadir en Turnos</button>';
 if(iso>tod)h+='<p class="mn-note">Sueño, HRV y FC en reposo: aún sin datos.</p>';
 else{let sv=wellVal(BI&&BI.sl,iso);if(sv!=null&&sv>24)sv=sv/3600;const hv=wellVal(BI&&BI.hrv,iso),rv=wellVal(BI&&BI.rhr,iso);
  h+=tri([['Sueño (noche previa)',sv!=null?dec(sv,1)+' h':'—'],['HRV',hv!=null?mil(hv)+' ms':'—'],['FC reposo',rv!=null?mil(rv)+' lpm':'—']])}
 const bici=hoy&&acts.some(a=>kind(a)==='b'&&!a.canc);
 h+='<div class="mn-acts"><button type="button" class="mn-btn" data-tn-day="'+iso+'">Ver el día</button>'+(bici?'<button type="button" class="mn-btn alt" data-mn-av="1">Avituallamiento</button>':'')+'</div></div>';
 h+=acts.length?acts.map((a,i)=>session(a,i,iso,tod)).join(''):'<div class="mn-card"><p class="mn-note">Sin sesiones este día.</p></div>';
 return h}

/* ---------- Plan vs realizado ---------- */
let openPv=false;
function pvr(){
 let h='<div class="mn-card mn-pv"><button type="button" class="mn-pvh" data-mn-pv="1" aria-expanded="'+openPv+'"><span><b>Plan vs realizado</b>'+(openPv?'':'<span>TSS, horas y % por semanas y meses</span>')+'</span>'+pa(openPv?'up':'down')+'</button>';
 if(openPv){
  const Wk=(CLN.ad||'w')==='w',R=periods(Wk?'w':'m'),o={day:'numeric',month:'short'};
  if(!UP.cal||!R)h+='<p class="mn-note">Importa un archivo de calendario en Settings para ver el cumplimiento.</p>';
  else h+='<div class="mn-seg" role="group" aria-label="Periodo">'+[['w','Semanas'],['m','Meses']].map(x=>'<button type="button" data-ad="'+x[0]+'" aria-pressed="'+((CLN.ad||'w')===x[0])+'">'+x[1]+'</button>').join('')+'</div>'
   +'<p class="mn-note">Realizado / planificado · bici y fuerza. El TSS planificado solo incluye sesiones con TSS previsto. El % compara las sesiones con plan con su TSS realizado; las no planificadas suman al TSS realizado pero no al %. Los datos no disponibles se muestran como —.</p>'
   +'<div class="mn-tr th"><span>Periodo</span><span>TSS</span><span>Horas</span><span>%</span></div><div class="mn-tb">'
   +R.map(r=>{const lb=Wk?dt(r.ini,o)+' – '+dt(r.fin,o):cap(dt(r.ini,{month:'long'}))+' '+r.ini.slice(0,4),p=r.pct,cl=p==null||(p>=90&&p<=110)?'':p>=80&&p<=120?' w':' b';
     return'<div class="mn-tr"><span>'+lb+'</span><span>'+(r.tn?mil(r.t):'—')+' / '+(r.tpn?mil(r.tp):'—')+'</span><span>'+(r.sn?hdec(r.s):'—')+' / '+(r.spn?hdec(r.sp):'—')+'</span><b class="'+cl.trim()+'">'+(p==null?'—':p+' %')+'</b></div>'}).join('')+'</div>'}
 return h+'</div>'}

/* ---------- dibujo ---------- */
function paint(){
 if(CLN.m==null)return;
 /* v287: canceladas en el Planificador. Se marcan los días del mes a la vista; las añadidas van al final, así no cambian los índices de las hechas */
 if(UP.cal&&window.AFFCANC){const by=CLN.by||(CLN.by={}),a=new Date(Date.UTC(Math.floor(CLN.m/12),CLN.m%12,1)).toISOString().slice(0,10);
  for(let i=-7;i<45;i++){const d=addD(a,i),L=AFFCANC.marca(d,(by[d]||[]).filter(x=>x.k!=='p').concat(AFFCANC.plan(d)));if(L.length)by[d]=L;else delete by[d]}}
 const y=Math.floor(CLN.m/12),m=CLN.m%12,tod=today(),sw=showT(),mi=x=>+x.slice(0,4)*12+ +x.slice(5,7)-1,ds=Object.keys(CLN.by||{}).sort();
 const lo=SY*12+SM,hi=Math.max(lo,mi(tod),ds.length?mi(ds[ds.length-1]):0),mm=y+'-'+String(m+1).padStart(2,'0'),sel=selIso();
 const tb=host.querySelector('.mn-tb'),top=tb?tb.scrollTop:0;
 let extra='';
 if(!UP.cal)extra='<div class="mn-card"><h3>Sin archivo de calendario</h3><p class="mn-note">Mostrando solo las salidas de bici de la temporada. Carga un archivo de actividades y calendario en Settings para ver nombres, potencias y entrenamientos planificados.</p></div>';
 else if(!ds.some(d=>d.slice(0,7)===mm))extra='<div class="mn-card"><h3>Sin sesiones este mes</h3><p class="mn-note">No hay actividades ni entrenamientos planificados en el archivo cargado.</p></div>';
 host.innerHTML='<div class="mn">'+headHtml(y,m,tod,lo,hi)+grid(y,m,tod,sw)+extra+'<div id="cdet">'+(sel?ficha(sel,tod):'')+'</div>'+pvr()+'</div>';
 const nt=host.querySelector('.mn-tb');if(nt)nt.scrollTop=top}

const cal0=cal,calDet0=typeof calDet==='function'?calDet:null;
let drawing=false;
cal=function(){drawing=true;let r;try{r=cal0.apply(this,arguments)}finally{drawing=false}
 try{paint()}catch(e){console.error('AFFMES',e)}return r};
/* dentro de cal() la ficha antigua no hace falta; fuera (al cambiar turnos u otros datos) se repinta entero */
calDet=function(){if(drawing){if(calDet0)calDet0.apply(this,arguments);return}try{paint()}catch(e){console.error('AFFMES',e);if(calDet0)calDet0.apply(this,arguments)}};

p7.addEventListener('click',e=>{
 if(!e.target.closest)return;
 const z=e.target.closest('[data-mn-z]');if(z){OPEN[z.dataset.mnZ]=!OPEN[z.dataset.mnZ];paint();return}
 if(e.target.closest('[data-mn-pv]')){openPv=!openPv;paint();return}
 if(e.target.closest('[data-mn-av]')){try{if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(12);else if(typeof tab==='function')tab(12)}catch(x){console.error('AFFMES',x)}}});

if(host.firstChild)cal();
window.AFFMES={version:'v203',render:()=>cal()};
}catch(e){console.error('AFFMES (aff-mensual.js)',e)}})();
