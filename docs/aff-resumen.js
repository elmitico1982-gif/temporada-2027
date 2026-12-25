/* AFF · aff-resumen.js (v195) — Temporada › Resumen: cuenta atrás, forma de hoy, 6 capacidades con su detalle y «A vigilar».
   SOLO LECTURA. No calcula capacidades: usa AFFCAPA (mapa, mensual, datos), AFFPROG (calcular, gather) y AFFDURA (meses, tendencia).
   Pruebas: eventCompetitionBlocks(). Ciclo y test de FTP: AFFP.getState().generated. Forma: FIT (la misma de Análisis › Forma).
   Vive en la página #p3, vista «res» (aff-nav.js). Marcha atrás: aff-nav.js de v194 y quitar sus dos líneas de index.html. */
(function(){try{
if(window.AFFRES)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=x=>x!=null&&isFinite(x);
const F=(x,d)=>ok(x)?Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}):'—';
const SG=(x,d)=>{if(!ok(x))return'—';const m=Math.pow(10,d||0),r=Math.round(Math.abs(x)*m)/m;return(r===0?'':x>0?'+':'−')+F(r,d)};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
const dd=(d,y)=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',y?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'}).replace('.','');
const rango=(a,b)=>{if(a===b)return dd(a);return a.slice(0,7)===b.slice(0,7)?(+a.slice(8))+'–'+dd(b):dd(a)+' – '+dd(b)};
const dias=n=>n===1?'día':'días';

/* ---------- pruebas y ciclo ---------- */
function futuras(t){try{return(eventCompetitionBlocks()||[]).filter(b=>b&&isDate(b.start)&&isDate(b.end)&&b.end>=t).sort((a,b)=>a.start<b.start?-1:1)}catch(e){return[]}}
function plan(){try{const g=window.AFFP&&AFFP.getState().generated;return g&&Array.isArray(g.weeks)&&g.weeks.length?g:null}catch(e){return null}}
function ciclo(t){
 const g=plan();if(!g||!isDate(g.start)||!isDate(g.end)||t<g.start||t>g.end)return null;
 let w=0;g.weeks.forEach((s,i)=>{const d=s.days&&s.days[0]&&s.days[0].date;if(d&&d<=t)w=i});
 return{g,w,n:g.weeks.length,dias:diff(t,g.end)}}
function test(t){
 const g=plan();if(!g)return null;let f=null;
 g.weeks.forEach(s=>(s.days||[]).forEach(d=>{[d.session,d.secondarySession].forEach(x=>{if(x&&/^Test de FTP/i.test(x.type||'')&&isDate(d.date)&&d.date>=t&&(!f||d.date<f))f=d.date})}));
 return f}
const cuenta=(t,b)=>t>=b.start?{n:'Hoy',u:'en curso'}:{n:diff(t,b.start),u:dias(diff(t,b.start))};
function sub(b){
 const p=[rango(b.start,b.end)];
 if(b.stages.length>1)p.push(b.stages.length+' etapas');else{const x=b.stages[0][2];if(x&&!/pendiente/i.test(x))p.push(x)}
 return p.join(' · ')}
const monte='<svg aria-hidden="true" viewBox="0 0 358 92" preserveAspectRatio="none"><path d="M0,92L0,70L46,44L78,60L128,26L166,54L214,12L262,50L300,30L358,62L358,92Z" fill="#2F5B57"/><path d="M0,92L0,82L60,64L110,78L176,52L236,76L290,58L358,80L358,92Z" fill="#3E7A70"/></svg>';
function heroe(t){
 const fu=futuras(t),ts=test(t),c=ciclo(t);
 if(fu.length){
  const a=fu.find(b=>b.priority==='A'),m=a||fu[0],k=cuenta(t,m);
  const pre=fu[0]!==m&&fu[0].start<m.start?fu[0]:null;
  let pie='';
  if(pre)pie='Antes: '+pre.name+', '+dd(pre.start)+(t<pre.start?' · '+diff(t,pre.start)+' '+dias(diff(t,pre.start)):' · en curso');
  else if(ts&&ts<m.start)pie='Antes: test de FTP, '+dd(ts)+(ts>t?' · '+diff(t,ts)+' '+dias(diff(t,ts)):' · hoy');
  return'<button type="button" class="rs-hero" data-rs="obj">'+monte+'<span class="rs-h1"><span class="rs-ht"><small>'+(a?'Objetivo principal':'Tu objetivo · prioridad '+esc(m.priority))+'</small><b>'+esc(m.name)+'</b><span>'+esc(sub(m))+'</span></span><span class="rs-n"><b>'+k.n+'</b><small>'+k.u+'</small></span></span>'+(pie?'<span class="rs-h2">'+esc(pie)+'</span>':'')+'</button>'}
 let h='';
 if(c){
  h='<div class="rs-hero">'+monte+'<span class="rs-h1"><span class="rs-ht"><small>Ciclo actual</small><b>Semana '+(c.w+1)+' de '+c.n+'</b><span>'+esc(rango(c.g.start,c.g.end))+'</span></span><span class="rs-n"><b>'+c.dias+'</b><small>'+dias(c.dias)+'</small></span></span>'
   +'<span class="rs-sg" aria-hidden="true">'+c.g.weeks.map((x,i)=>'<i'+(i<=c.w?' class="on"':'')+'></i>').join('')+'</span>'+(ts?'<span class="rs-h2">Próximo test de FTP: '+esc(dd(ts))+'</span>':'')+'</div>'}
 else h='<div class="card rs-vacio"><h2>Sin pruebas ni ciclo en curso</h2><p class="note">Añade una prueba para tener cuenta atrás, o genera un ciclo en Plan.'+(ts?' Próximo test de FTP: '+esc(dd(ts))+'.':'')+'</p></div>';
 return h+'<button type="button" class="rs-btn" data-rs="add">Añadir prueba</button>'}

/* ---------- forma ---------- */
function prog(t){try{return window.AFFPROG?AFFPROG.calcular(AFFPROG.gather(t)):null}catch(e){console.error('Resumen (progresión)',e);return null}}
const EST={mejora:['▲','Mejora'],estable:['▬','Sin cambio'],retroceso:['▼','Retrocede'],nd:['○','Sin datos']};
const pill=(e,txt)=>'<span class="rs-pill rs-'+e+'">'+EST[e][0]+' '+esc(txt||EST[e][1])+'</span>';
function forma(P){
 let n=0,c,a,f='';
 try{n=Math.min(FIT.ctl.length,FIT.atl.length);c=FIT.ctl[n-1];a=FIT.atl[n-1];f=new Date(FD0+(n-1)*864e5).toISOString().slice(0,10)}catch(e){}
 const v=P&&P.veredicto&&P.veredicto.estado,hay=n&&ok(c)&&ok(a);
 const k=(x,l)=>'<span><b>'+x+'</b><small>'+l+'</small></span>';
 return'<button type="button" class="card rs-forma" data-rs="forma"><span class="rs-tt"><b>Tu forma hoy</b>'+(v&&EST[v]&&v!=='nd'?pill(v,'Progresión: '+(v==='retroceso'?'retrocede':v==='mejora'?'mejora':'sin cambio')):'')+'</span>'
  +(hay?'<span class="rs-k">'+k(F(c),'CTL · forma')+k(F(a),'ATL · fatiga')+k(SG(c-a),'TSB · frescura')+'<i aria-hidden="true">›</i></span>'+(f&&diff(f,today())>1?'<span class="rs-nota">Datos hasta el '+esc(dd(f))+'</span>':''):'<span class="rs-nota">Sin datos</span>')+'</button>'}

/* ---------- capacidades ---------- */
const BIKE='<path d="M0,268L342,220V300H0Z" fill="#E4E0EE"></path><g transform="rotate(-8 170 238)"><circle cx="78" cy="186" r="50" fill="none" stroke="#4A4660" stroke-width="7"></circle><circle cx="78" cy="186" r="5" fill="#4A4660"></circle><circle cx="262" cy="186" r="50" fill="none" stroke="#4A4660" stroke-width="7"></circle><circle cx="262" cy="186" r="5" fill="#4A4660"></circle><path d="M146,92L194,112L140,158L150,166" fill="none" stroke="#D3CEE0" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"></path><path d="M78,186L160,188L230,118L144,112L78,186" fill="none" stroke="#4A4660" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M160,188L140,98" fill="none" stroke="#4A4660" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M226,100L234,124L262,186" fill="none" stroke="#4A4660" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M126,97L154,97" fill="none" stroke="#4A4660" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M226,100L252,98L258,110L248,120" fill="none" stroke="#4A4660" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="160" cy="188" r="13" fill="none" stroke="#4A4660" stroke-width="5"></circle><path d="M160,188L180,206" fill="none" stroke="#4A4660" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M128,88C140,62 176,36 212,34C226,36 230,52 220,62C204,76 176,86 160,102C146,110 128,104 128,88Z" fill="#A9A3BE"></path><path d="M148,92L196,128" fill="none" stroke="#A9A3BE" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"></path><path d="M196,128L172,190" fill="none" stroke="#A9A3BE" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"></path><path d="M172,194L190,201" fill="none" stroke="#4A4660" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"></path><path d="M212,50L222,88L250,98" fill="none" stroke="#B9B3CC" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="240" cy="26" r="14" fill="#B9B3CC"></circle><path d="M222,24C222,6 246,0 258,14C260,18 258,21 254,21L226,28Z" fill="#4A4660"></path></g>';
const PT=[['157.4','62.0'],['154.2','111.0'],['185.1','44.0'],['173.0','158.8'],['71.7','199.3'],['253.9','173.7']];
const CAP=[
 {id:'base',n:'Base aeróbica',q:'Vatios por pulsación y deriva del pulso en rodajes Z2',p:'Sostiene las horas de una salida larga y la recuperación entre esfuerzos.',
  como:'EF (potencia normalizada / pulso) y desacople de los rodajes Z2: últimos 28 días frente a los 28 anteriores.'},
 {id:'umbral',n:'Umbral',q:'Potencia que sostienes de 20 a 60 minutos',p:'Marca el ritmo en los puertos largos.',
  como:'Mejor marca de 20 y 60 min de los últimos 90 días frente a los 90 anteriores (margen ±3 %), más el eFTP de Intervals a 28 días. No es un test.'},
 {id:'vo2',n:'VO₂máx',q:'Mejor potencia de 5 minutos',p:'Da margen en rampas duras y sube el techo del umbral.',
  como:'Mejor marca de 5 min de los últimos 90 días frente a los 90 anteriores (margen ±3 %).'},
 {id:'ana',n:'Anaeróbica',q:'Mejor potencia de 1 minuto',p:'Cambios de ritmo, repechos y finales.',
  como:'Mejor marca de 1 min de los últimos 90 días frente a los 90 anteriores (margen ±4 %).'},
 {id:'dura',n:'Durabilidad',q:'Cuánta potencia conservas tras 2.000 kJ',p:'Decide cómo llegas al último puerto del día.',
  como:'Pérdida de la mejor potencia de 20 min tras 2.000 kJ frente a la fresca: mediana de 3 meses frente a los 3 anteriores.'},
 {id:'subida',n:'Ascensiones',q:'Vatios por kilo de 20 y 60 minutos',p:'Cuesta arriba manda la potencia por kilo.',
  como:'Mejor marca de 20 y 60 min dividida por el peso medio de 7 días en esa fecha: 90 días frente a los 90 anteriores.'}];
/* indicadores de cada capacidad, en orden fijo: el primero es la cifra; si no tiene datos, el siguiente que los tenga */
function indicadores(id,M,P){
 const C=M.R.C,ef=P&&P.ef,dc=P&&P.dc,ft=P&&P.eftp;
 const pot=(d,l)=>{const c=C[d];return{l,e:c.estado,v:c.pW,u:' %',dec:1,a:c.rec?F(c.rec.w)+' W':'—',b:c.ref?F(c.ref.w)+' W':'—'}};
 const wkg=(d,l)=>{const c=C[d];return{l,e:c.estadoKg,v:c.pWkg,u:' %',dec:1,a:c.rec&&c.rec.wkg?F(c.rec.wkg,2)+' W/kg':'—',b:c.ref&&c.ref.wkg?F(c.ref.wkg,2)+' W/kg':'—'}};
 const pg=(x,l,d,u,post)=>x?{l,e:x.estado,v:x.delta,u,dec:1,a:x.estado==='nd'?'—':F(x.rec,d)+post,b:x.estado==='nd'?'—':F(x.ref,d)+post}:{l,e:'nd'};
 if(id==='base')return[pg(ef,'EF',2,' %',''),pg(dc,'Desacople',1,' pp',' %')];
 if(id==='umbral')return[pot(1200,'20 min'),pot(3600,'60 min'),pg(ft,'eFTP',0,' %',' W')];
 if(id==='vo2')return[pot(300,'5 min')];
 if(id==='ana')return[pot(60,'1 min')];
 if(id==='subida')return[wkg(1200,'20 min W/kg'),wkg(3600,'60 min W/kg')];
 const d=M.dura;
 if(!d||d.estado==='nd')return[{l:'Pérdida tras 2.000 kJ',e:'nd'}];
 return[{l:'Pérdida tras 2.000 kJ',e:d.estado==='menos'?'mejora':d.estado==='mas'?'retroceso':'estable',v:d.delta,u:' pp',dec:1,a:F(d.rec,1)+' %',b:F(d.ref,1)+' %'}]}
const durTxt=v=>Math.abs(v)<.05?'igual que antes':'pierdes '+F(Math.abs(v),1)+' pp '+(v>0?'más':'menos');
function modelo(){
 const t=today(),P=prog(t),A=window.AFFCAPA;
 let D=null,R=null,dura=null;
 try{D=A&&A.datos()}catch(e){}
 if(D){
  try{if(window.AFFDURA)dura=AFFDURA.tendencia(AFFDURA.meses(D.salidas,t,A.cfg.DURA_KJ,A.cfg.DURA_S))}catch(e){console.error('Resumen (durabilidad)',e)}
  try{R=A.mapa(D.salidas,D.pesos,t,P,dura)}catch(e){console.error('Resumen (capacidades)',e)}}
 const M={t,P,D,R,dura};
 M.caps=CAP.map((c,i)=>{
  const fila=R&&R.filas.find(f=>f.id===c.id),ind=R?indicadores(c.id,M,P):[],k=ind.findIndex(x=>x.e!=='nd'&&ok(x.v));
  const e=fila&&EST[fila.estado]?fila.estado:'nd',x=ind[k];
  const cifra=!x?'Sin datos':c.id==='dura'?durTxt(x.v):SG(x.v,x.dec)+x.u;
  return Object.assign({},c,{num:i+1,e:x?e:'nd',ind,x,cifra,otro:k>0?x.l:'',mixto:!!x&&e!=='nd'&&x.e!==e,txt:fila?fila.txt:''})});
 return M}
const COL={mejora:'#1F7A5C',estable:'#62626E',retroceso:'#B5432B',nd:'#A9A3BE'};
function ciclista(caps,solo){
 let s='<svg role="img" aria-label="Ciclista subiendo con las capacidades señaladas" viewBox="0 0 342 290">'+BIKE;
 caps.forEach((c,i)=>{if(solo&&solo!==c.id)return;s+='<g'+(solo?'':' data-rs="cap" data-id="'+c.id+'"')+'><circle cx="'+PT[i][0]+'" cy="'+PT[i][1]+'" r="14" fill="'+COL[c.e]+'" stroke="#fff" stroke-width="3"/><text x="'+PT[i][0]+'" y="'+(+PT[i][1]+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">'+c.num+'</text></g>'});
 return s+'</svg>'}
const notas=c=>(c.otro?'<small class="rs-x">Dato de '+esc(c.otro)+'</small>':'')+(c.mixto?'<small class="rs-x">Indicadores mixtos</small>':'');
function capacidades(M){
 let h='<div class="card rs-caps"><div class="rs-tt"><b>Tus capacidades</b><small>frente al periodo anterior</small></div>'+ciclista(M.caps)+'<div class="rs-g">';
 h+=M.caps.map(c=>'<button type="button" class="rs-c rs-'+c.e+'" data-rs="cap" data-id="'+c.id+'"><i>'+c.num+'</i><span><b>'+esc(c.n)+'</b><span>'+(c.e==='nd'&&!c.x?'○ Sin datos':EST[c.e][0]+' '+esc(c.cifra))+'</span>'+notas(c)+'</span></button>').join('');
 return h+'</div><p class="rs-ley">▲ Mejora · ▬ Sin cambio · ▼ Retrocede · ○ Sin datos</p></div>'}
function frase(c){
 if(c.id==='dura')return'Pierdes más potencia tras 2.000 kJ que hace 3 meses.';
 return c.n+': '+(c.x?c.x.l+' '+c.cifra:'retrocede')+(c.id==='base'?' frente a los 28 días anteriores.':' frente al periodo anterior.')}
function vigilar(M){
 const r=M.caps.filter(c=>c.e==='retroceso');if(!r.length)return'';
 return'<div class="card rs-vig"><h2>A vigilar</h2>'+r.map(c=>'<button type="button" data-rs="cap" data-id="'+c.id+'"><i>'+c.num+'</i><span>'+esc(frase(c))+(c.mixto?' Indicadores mixtos.':'')+'</span><em aria-hidden="true">›</em></button>').join('')+'</div>'}

/* ---------- detalle ---------- */
const mes=m=>new Date(m+'-15T12:00:00Z').toLocaleDateString('es-ES',{month:'short',timeZone:'UTC'}).replace('.','');
/* series = [{n,col,dash,v:[…12 meses]}] */
function grafica(meses,series,dec){
 const v=[];series.forEach(s=>s.v.forEach(x=>{if(ok(x))v.push(x)}));
 if(!v.length)return'<p class="note">Sin meses con dato.</p>';
 let lo=Math.min(...v),hi=Math.max(...v);const paso=dec?.25:25,mar=dec?.05:8;lo=Math.floor((lo-mar)/paso)*paso;hi=Math.ceil((hi+mar)/paso)*paso;
 const W=326,H=170,L=38,R=8,x=i=>L+(W-L-R)*(i+.5)/meses.length,y=q=>10+(H-34)*(1-(q-lo)/(hi-lo||1));
 let s='<svg class="rs-gr" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(series.map(a=>a.n).join(' y ')+', por mes')+'">';
 [lo,(lo+hi)/2,hi].forEach(q=>s+='<path d="M'+L+','+y(q)+'H'+(W-R)+'" stroke="#E3E0EE"/><text x="'+(L-5)+'" y="'+(y(q)+4)+'" text-anchor="end" font-size="11" fill="#62626E">'+F(q,dec)+'</text>');
 meses.forEach((m,i)=>{if((meses.length-1-i)%2===0)s+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="#62626E">'+mes(m)+'</text>'});
 series.forEach(a=>{let d='',up=false,c='';a.v.forEach((q,i)=>{if(!ok(q)){up=false;return}d+=(up?'L':'M')+x(i).toFixed(1)+','+y(q).toFixed(1);up=true;c+='<circle cx="'+x(i).toFixed(1)+'" cy="'+y(q).toFixed(1)+'" r="3" fill="'+a.col+'"/>'});
  s+='<path d="'+d+'" fill="none" stroke="'+a.col+'" stroke-width="2.5"'+(a.dash?' stroke-dasharray="5 4"':'')+'/>'+c});
 return s+'</svg>'+(series.length>1?'<p class="rs-ley">'+series.map(a=>'<span><i style="border-top:3px '+(a.dash?'dashed':'solid')+' '+a.col+'"></i>'+esc(a.n)+'</span>').join(' ')+'</p>':'')}
function evolucion(c,M){
 const D=M.D,A=window.AFFCAPA;if(!D||c.id==='base')return'';
 const card=(t,g)=>'<div class="card"><h2>'+t+'</h2>'+g+'</div>';
 try{
  if(c.id==='dura'){
   const m=AFFDURA.meses(D.salidas,M.t,A.cfg.DURA_KJ,A.cfg.DURA_S);
   return card('Potencia de 20 min (W)',grafica(m.map(o=>o.mes),[{n:'Fresca',col:'#A79BD0',dash:1,v:m.map(o=>o.fresca&&o.fresca.ok?o.fresca.w:null)},{n:'Tras 2.000 kJ',col:'#1F7A5C',v:m.map(o=>o.estado==='ok'?o.tras.w:null)}]))}
  const dur={umbral:1200,vo2:300,ana:60,subida:1200}[c.id],kg=c.id==='subida',m=A.mensual(D.salidas,D.pesos,M.t,dur);
  const l={60:'1 min',300:'5 min',1200:'20 min'}[dur];
  return card('Mejor '+l+' de cada mes ('+(kg?'W/kg':'W')+')',grafica(m.map(o=>o.mes),[{n:l,col:'#1F7A5C',v:m.map(o=>o.m?(kg?o.m.wkg:o.m.w):null)}],kg?2:0))
 }catch(e){console.error('Resumen (gráfica)',e);return''}}
function detalle(c,M){
 const per=c.id==='base'?['últimos 28 días','28 días anteriores']:c.id==='dura'?['pierdes ahora','hace 3 meses']:['últimos 90 días','90 días anteriores'];
 const x=c.x,mal=c.e==='retroceso';
 let h='<button type="button" class="rs-back" data-rs="back">‹ Resumen</button><div class="rs-num" role="group" aria-label="Capacidad">'+M.caps.map(y=>'<button type="button" data-rs="cap" data-id="'+y.id+'" aria-label="'+esc(y.n)+'" aria-pressed="'+(y.id===c.id)+'" style="color:'+(y.id===c.id?'#fff':COL[y.e])+'">'+y.num+'</button>').join('')+'</div>';
 h+='<div class="card rs-dh">'+ciclista(M.caps,c.id)+'<div><h2>'+esc(c.n)+'</h2>'+pill(c.e)+'<p class="note">'+esc(c.q)+'</p>'+notas(c)+'</div></div>';
 if(x){
  h+='<div class="card rs-big"><div class="rs-2"><span><b class="'+(mal?'rs-mal':'')+'">'+esc(x.a)+'</b><small>'+per[0]+'</small></span><span><b>'+esc(x.b)+'</b><small>'+per[1]+'</small></span></div><p class="note">'+esc(x.l)+': '+esc(c.cifra)+'</p></div>'}
 else h+='<div class="card"><p class="note">Sin datos suficientes. '+esc(c.txt)+'</p></div>';
 h+=evolucion(c,M);
 if(c.ind.length>1)h+='<div class="card"><h2>Todos los indicadores</h2>'+c.ind.map(i=>'<div class="rs-ind"><span><b>'+esc(i.l)+'</b>'+(i.e==='nd'?'':'<small>'+esc(i.a+' frente a '+i.b)+'</small>')+'</span><span class="rs-pill rs-'+i.e+'">'+EST[i.e][0]+' '+(i.e==='nd'?'Sin datos':SG(i.v,i.dec)+i.u)+'</span></div>').join('')+'</div>';
 h+='<div class="card"><h2>Por qué importa</h2><p class="note">'+esc(c.p)+'</p></div>';
 h+='<details class="card"><summary>Cómo se calcula</summary><p class="note">'+esc(c.como)+'</p>'+(c.txt?'<p class="note">'+esc(c.txt)+'</p>':'')+'</details>';
 h+='<button type="button" class="rs-btn rs-2b" data-rs="ana" data-id="'+c.id+'">Ver los datos en Análisis</button>';
 return h}

/* ---------- montaje ---------- */
let SEL=null,LAST='';
function box(){
 let n=$('tmRes');if(n)return n;const p=$('p3');if(!p)return null;
 n=document.createElement('div');n.id='tmRes';n.hidden=true;p.insertBefore(n,p.firstChild);return n}
const activo=()=>{const s=window.AFFNAV&&AFFNAV.state();return!!s&&s.n===3&&s.vista==='res'};
function render(){
 const el=box();if(!el)return;
 const on=activo();$('p3').classList.toggle('tm-res',on);el.hidden=!on;if(!on)return;
 const M=modelo();
 const c=SEL&&M.caps.find(x=>x.id===SEL);
 const h=c?detalle(c,M):heroe(M.t)+forma(M.P)+(M.D?capacidades(M)+vigilar(M):'<div class="card"><div class="rs-tt"><b>Tus capacidades</b></div><p class="note">Sin datos: falta datos/durabilidad.json.</p></div>');
 if(h!==LAST){const o=el.querySelector('details[open]');el.innerHTML=h;LAST=h;if(o&&c){const d=el.querySelector('details');if(d)d.open=true}}}
let pend=0;const sched=()=>{if(pend)return;pend=setTimeout(()=>{pend=0;try{render()}catch(e){console.error('Resumen (aff-resumen.js)',e)}},60)};
function addPrueba(){
 AFFNAV.go(2,'pruebas');
 setTimeout(()=>{const d=document.querySelector('#season [data-create-prueba]'),x=d&&(d.closest('details')||d);if(!x)return;x.open=true;x.scrollIntoView({block:'start'})},200)}
document.addEventListener('click',e=>{
 const b=e.target&&e.target.closest&&e.target.closest('#tmRes [data-rs]');
 if(!b){if(e.target.closest&&e.target.closest('#nvTabs .nv-tab[data-v="res"]')&&SEL){SEL=null;sched()}return}
 const a=b.dataset.rs;
 if(a==='cap'){SEL=b.dataset.id;render();window.scrollTo(0,0)}
 else if(a==='back'){SEL=null;render();window.scrollTo(0,0)}
 else if(a==='obj')AFFNAV.go(2,'pruebas');
 else if(a==='forma')AFFNAV.go(3,'forma');
 else if(a==='add')addPrueba();
 else if(a==='ana'){if(b.dataset.id==='base')AFFNAV.go(3,'forma');else AFFNAV.go(6,'rend')}},true);
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(!(d.n===3&&d.v==='res'))SEL=null;try{render()}catch(x){console.error('Resumen',x)}});
['aff-datos','aff-horas','aff-turnos'].forEach(n=>document.addEventListener(n,sched));
/* los datos de durabilidad y progresión llegan más tarde: sus tarjetas se redibujan al tenerlos */
['cyc','rend'].forEach(id=>{const e=$(id);if(e)new MutationObserver(sched).observe(e,{childList:true,subtree:true})});
box();sched();
window.AFFRES={version:'v196',render,modelo,test,ciclo,detalle:id=>{SEL=id;render()}};
}catch(e){console.error('Resumen (aff-resumen.js)',e)}})();
