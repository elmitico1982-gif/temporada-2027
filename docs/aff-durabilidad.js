/* v236 (M1) · CH/h de cada salida junto a las marcas tras kJ, y aviso si se comparan ingestas distintas.
   CH/h = CH del intra registrado en Comidas / horas en movimiento de la salida. Solo Comidas: sin registro, «sin dato».
   Comidas guarda 60 días como máximo, así que lo leído se copia por salida en aff-dura-ch-v1 (entra en copia y sincronización).
   Los vatios no se corrigen. En DUR5 cada B se compara con el B anterior. Umbral DU.DIF_CH (criterio, provisional). */
/* AFF · aff-durabilidad.js (v163) — E1: histórico de durabilidad en Temporada › Rendimiento. SOLO LECTURA.
   Lee datos/durabilidad.json (scripts/sync_durabilidad.py): por salida, mejor potencia de 5 y 20 min fresca y tras 1000/1500/2000/2500 kJ.
   Agrupa por mes natural (12 últimos). Una marca «tras kJ» solo cuenta si llega al mínimo de DU.PUERTA (% del FTP de esa salida);
   por debajo se da por «sin esfuerzo», no por pérdida. La pérdida es una cota: «como máximo», porque el esfuerzo tras los kJ puede no haber sido al límite.
   No escribe datos ni toca otros módulos. Guarda en el dispositivo aff-dura-v1 (copia del archivo) y aff-dura-ui-v1 (botones).
   Para desactivarlo: quitar su <script> y su <link> de index.html. Constantes DU.* provisionales. */
(function(){try{
if(window.AFFDURA)return;
const DU={MESES:12,UMBRAL:2000,DUR:1200,PUERTA:{300:.90,1200:.80},TEND_MESES:3,TEND_MIN:2,RUIDO_PP:3,EDAD_MAX:3,DIF_CH:20};
const UMB=[1000,1500,2000,2500],DURS=[300,1200],DN={300:'5 min',1200:'20 min'};
const LS='aff-dura-v1',LSU='aff-dura-ui-v1',LSC='aff-dura-ch-v1';
const med=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const mesAdd=(m,n)=>{const t=+m.slice(0,4)*12+ +m.slice(5,7)-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const mesTxt=m=>new Date(m+'-15T12:00:00Z').toLocaleDateString('es-ES',{month:'short',year:'2-digit',timeZone:'UTC'});
const diaTxt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});

/* ---------- cálculo (puro) ---------- */
function meses(salidas,hoy,kj,dur){
 const fin=hoy.slice(0,7),out=[];
 for(let i=DU.MESES-1;i>=0;i--)out.push({mes:mesAdd(fin,-i),n:0,fresca:null,tras:null,perdida:null,estado:'sin_salidas'});
 const ix={};out.forEach(o=>ix[o.mes]=o);
 (salidas||[]).forEach(s=>{
  if(!s||!s.f||!s.fecha||s.fecha>hoy)return;const o=ix[s.fecha.slice(0,7)];if(!o)return;
  const marca=w=>({w,id:s.id,d:s.fecha,ok:!(s.ftp>0)?false:w>=DU.PUERTA[dur]*s.ftp,rodillo:!!s.rodillo});
  /* manda la mejor marca válida; si no hay ninguna, la mejor a secas (se muestra como «sin esfuerzo») */
  const mejor=(a,b)=>!a||(b.ok&&!a.ok)||(b.ok===a.ok&&b.w>a.w)?b:a;
  const f=s.f[dur];if(f!=null)o.fresca=mejor(o.fresca,marca(f));
  const t=s.k&&s.k[kj]&&s.k[kj][dur];if(t!=null){o.n++;o.tras=mejor(o.tras,marca(t))}});
 out.forEach(o=>{
  if(!o.n)return;
  if(!o.tras.ok||!o.fresca||!o.fresca.ok){o.estado='sin_esfuerzo';return}
  o.estado='ok';o.perdida=Math.max(0,(1-o.tras.w/o.fresca.w)*100)});
 return out}
function tendencia(M){
 const n=DU.TEND_MESES,v=a=>a.filter(o=>o.estado==='ok'),rec=v(M.slice(-n)),ref=v(M.slice(-2*n,-n));
 if(rec.length<DU.TEND_MIN||ref.length<DU.TEND_MIN)return{estado:'nd',nRec:rec.length,nRef:ref.length};
 const a=med(rec.map(o=>o.perdida)),b=med(ref.map(o=>o.perdida)),d=a-b;
 return{estado:d<-DU.RUIDO_PP?'menos':d>DU.RUIDO_PP?'mas':'igual',rec:a,ref:b,delta:d,wRec:med(rec.map(o=>o.tras.w)),wRef:med(ref.map(o=>o.tras.w)),nRec:rec.length,nRef:ref.length}}

/* ---------- v236: CH de cada salida ---------- */
const lee=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function leeCH(){const j=lee(LSC);return j&&j.v===1&&j.d&&typeof j.d==='object'?j:{v:1,d:{}}}
/* misma cuenta que la ficha de prueba y sudoración */
const gramos=it=>Math.round(it.reduce((a,x)=>a+(+(x&&x.ch)||0)*(x&&x.m==='u'?(+x.q||0):(+(x&&x.q)||0)/100),0));
/* B de DUR5 planificado y hecho ese día (≥ 85 % de la duración), por si la actividad no lleva el nombre */
function bPlan(s){
 try{return(((typeof UP!=='undefined'&&UP.cal)||{}).ev||[]).some(e=>e&&e.d===s.fecha&&e.ty==='bici'&&/DUR5 B/i.test(e.n||'')&&e.s>0&&s.mv>=.85*e.s)}catch(x){return false}}
function capturar(){
 const S=leeCH();
 try{
  if(!D)return S;
  let L={};const raw=localStorage.getItem('comidas');
  if(raw){L=JSON.parse(raw);if(!L||typeof L!=='object')return S}
  let ch=false;
  D.salidas.forEach(s=>{
   if(!s||!s.id||!(s.mv>0))return;
   const prev=S.d[s.id],dia=L[s.fecha],b=s.dur5==='B'||bPlan(s)||!!(prev&&prev.b);
   let g=null;
   if(s.nd>1)g=null;                                   /* dos salidas el mismo día: no se puede separar */
   else if(dia){const it=dia.int;g=Array.isArray(it)&&it.length?gramos(it):null}
   else if(prev)g=prev.g;                              /* Comidas ya no guarda ese día: se conserva */
   if(g==null&&!b&&!prev)return;
   if(prev&&prev.g===g&&!!prev.b===b)return;
   S.d[s.id]={f:s.fecha,g,t:Date.now()};if(b)S.d[s.id].b=1;ch=true});
  if(ch)localStorage.setItem(LSC,JSON.stringify(S));
 }catch(e){console.error('Durabilidad CH (aff-durabilidad.js)',e)}
 return S}
/* g/h de una salida, o null = sin dato (nunca 0 por falta de registro) */
function chh(id,S,salidas){
 const e=S.d[id],s=(salidas||[]).find(x=>x&&x.id===id);
 return e&&e.g!=null&&s&&s.mv>0?e.g/(s.mv/3600):null}
function ingesta(M,T,val){
 if(T.estado==='nd')return null;
 const n=DU.TEND_MESES,p=a=>{const ok=a.filter(o=>o.estado==='ok'),v=ok.map(o=>val(o.tras.id)).filter(x=>x!=null);return{n:v.length,N:ok.length,m:v.length?Math.round(med(v)):null}};
 const a=p(M.slice(-n)),b=p(M.slice(-2*n,-n));
 const t=x=>(x.n?F(x.m)+' g/h':'sin dato')+' ('+x.n+' de '+x.N+(x.N===1?' mes':' meses')+' con dato)';
 if(!a.n||!b.n)return{tipo:'nd',texto:'No se puede comprobar la ingesta: ahora '+t(a)+', antes '+t(b)+'.'};
 const d=a.m-b.m;if(Math.abs(d)<DU.DIF_CH)return null;
 return{tipo:'aviso',texto:'Ojo: ingesta distinta. Ahora '+t(a)+', antes '+t(b)+'.'
  +(T.estado==='menos'&&d>0?' Parte de la mejora puede venir de comer más.':T.estado==='mas'&&d<0?' Parte de la caída puede venir de comer menos.':'')}}
/* tests DUR5 B en orden; cada uno se compara con el anterior */
function testsB(salidas,S,hoy){
 const L=(salidas||[]).filter(s=>s&&s.fecha<=hoy&&(s.dur5==='B'||(S.d[s.id]&&S.d[s.id].b))).sort((a,b)=>a.fecha<b.fecha?-1:1);
 return L.map((s,i)=>{const v=chh(s.id,S,salidas),r=v==null?null:Math.round(v),o={d:s.fecha,chh:r,nota:'',aviso:false};
  if(i){const q=chh(L[i-1].id,S,salidas);
   if(r==null||q==null)o.nota='No se puede comprobar con el B anterior';
   else if(Math.abs(r-Math.round(q))>=DU.DIF_CH){o.aviso=true;o.nota='Ingesta distinta: en el B anterior, '+F(Math.round(q))+' g/h'}}
  return o})}

/* ---------- datos ---------- */
const valida=j=>j&&j.tipo==='durabilidad'&&Array.isArray(j.salidas)?j:null;
let D=null,UI={kj:DU.UMBRAL,dur:DU.DUR},ST={at:0,pidiendo:false,err:null};
try{D=valida(JSON.parse(localStorage.getItem(LS)||'null'))}catch(e){}
try{const u=JSON.parse(localStorage.getItem(LSU)||'null');if(u&&UMB.indexOf(u.kj)>=0&&DURS.indexOf(u.dur)>=0)UI=u}catch(e){}

/* ---------- pintado ---------- */
function grafica(M){
 const W=360,H=150,L=34,R=8,v=[];M.forEach(o=>{if(o.fresca&&o.fresca.ok)v.push(o.fresca.w);if(o.estado==='ok')v.push(o.tras.w)});
 if(!v.length)return'';
 const lo=Math.floor((Math.min(...v)-10)/25)*25,hi=Math.ceil((Math.max(...v)+10)/25)*25,x=i=>L+(W-L-R)*(i+.5)/M.length,y=q=>8+(H-26)*(1-(q-lo)/(hi-lo||1));
 let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Potencia fresca y tras kJ por mes">';
 [lo,(lo+hi)/2,hi].forEach(q=>s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(q)+'" y2="'+y(q)+'" style="stroke:var(--line)"/><text x="'+(L-4)+'" y="'+(y(q)+3)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+F(q)+'</text>');
 M.forEach((o,i)=>{if((M.length-1-i)%2===0)s+='<text x="'+x(i)+'" y="'+(H-4)+'" text-anchor="middle" font-size="8.5" style="fill:var(--mute)">'+esc(mesTxt(o.mes))+'</text>'});
 const linea=(get,col,dash)=>{let d='',up=false,c='';M.forEach((o,i)=>{const w=get(o);if(w==null){up=false;return}d+=(up?'L':'M')+x(i).toFixed(1)+' '+y(w).toFixed(1);up=true;c+='<circle cx="'+x(i).toFixed(1)+'" cy="'+y(w).toFixed(1)+'" r="3" style="fill:'+col+'"/>'});
  s+='<path d="'+d+'" fill="none" stroke-width="2"'+(dash?' stroke-dasharray="4 3"':'')+' style="stroke:'+col+'"/>'+c};
 linea(o=>o.fresca&&o.fresca.ok?o.fresca.w:null,'var(--mute)',true);
 linea(o=>o.estado==='ok'?o.tras.w:null,'var(--acc)');
 return s+'</svg><p class="note">Línea discontinua: fresca. Línea continua: tras los kJ elegidos. Un hueco es un mes sin dato.</p>'}
function html(hoy){
 let h='<div class="du-h"><h2>Histórico de durabilidad</h2><p class="note">Mejor potencia fresca y tras acumular trabajo en la misma salida, por mes</p></div>';
 if(!D)return h+'<p class="note">Sin datos: falta datos/durabilidad.json. Lo genera la Action de GitHub (scripts/sync_durabilidad.py).</p>';
 const seg=(k,vals,txt,lab)=>'<div class="du-seg" role="group" aria-label="'+lab+'">'+vals.map(v=>'<button type="button" data-du="'+k+'" data-v="'+v+'" aria-pressed="'+(UI[k]===v)+'">'+txt(v)+'</button>').join('')+'</div>';
 h+=seg('kj',UMB,v=>F(v)+' kJ','Trabajo acumulado')+seg('dur',DURS,v=>DN[v],'Duración');
 const M=meses(D.salidas,hoy,UI.kj,UI.dur),T=tendencia(M);
 let t;
 if(T.estado==='nd')t='Sin tendencia todavía: hacen falta '+DU.TEND_MIN+' meses con dato en los últimos '+DU.TEND_MESES+' y en los '+DU.TEND_MESES+' anteriores (hay '+T.nRec+' y '+T.nRef+').';
 else t=({menos:'▲ Pierdes menos',mas:'▼ Pierdes más',igual:'▬ Sin cambio relevante'})[T.estado]+': pérdida mediana '+F(T.rec,1)+' % en los últimos '+DU.TEND_MESES+' meses frente a '+F(T.ref,1)+' % en los anteriores · tras '+F(UI.kj)+' kJ, '+F(T.wRec)+' W frente a '+F(T.wRef)+' W.';
 const S=leeCH(),val=id=>chh(id,S,D.salidas),I=ingesta(M,T,val),txtCH=id=>{const v=val(id);return v==null?'sin dato':F(v)+' g/h'};
 h+='<p class="du-k">'+esc(t)+'</p>'+(I?'<p class="du-av'+(I.tipo==='nd'?' du-avnd':'')+'">'+esc(I.texto)+'</p>':'')+grafica(M);
 h+='<div class="du-tw"><table><thead><tr><th>Mes</th><th class="n">Fresca</th><th class="n">Tras kJ</th><th class="n">Pérdida</th><th class="n">Salidas</th></tr></thead><tbody>'+
  M.slice().reverse().map(o=>{const w=m=>m?F(m.w)+' W<small>'+esc(diaTxt(m.d))+(m.rodillo?' · rodillo':'')+'</small>':'—';
   const ct=m=>m?'<small class="du-ch">'+esc(txtCH(m.id))+'</small>':'';
   return'<tr class="'+(o.estado==='ok'?'':'du-nd')+'"><td>'+esc(mesTxt(o.mes))+'</td><td class="n">'+w(o.fresca)+'</td><td class="n">'+w(o.tras)+ct(o.tras)+'</td><td class="n">'+(o.estado==='ok'?'≤ '+F(o.perdida,1)+' %':'<small>'+(o.estado==='sin_esfuerzo'?'sin esfuerzo':'sin salidas')+'</small>')+'</td><td class="n">'+o.n+'</td></tr>'}).join('')+'</tbody></table></div>';
 const B=testsB(D.salidas,S,hoy);
 if(B.length)h+='<h3 class="du-b">Test DUR5 B · ingesta</h3><ul class="du-bl">'+B.slice().reverse().map(o=>'<li><span>'+esc(diaTxt(o.d)+' '+o.d.slice(0,4))+'</span><b>'+(o.chh==null?'sin dato':F(o.chh)+' g/h')+'</b>'+(o.nota?'<small class="'+(o.aviso?'du-bav':'')+'">'+esc(o.nota)+'</small>':'')+'</li>').join('')+'</ul>';
 h+='<p class="note">g/h: CH del intra de Comidas entre las horas en movimiento de toda la salida. Sin registro, o con dos salidas ese día, «sin dato». Los vatios no se corrigen.</p>';
 const nt=[];
 if(D.salidas.length&&!D.salidas.some(s=>s.mv>0))nt.push('Falta la duración de las salidas: ejecuta la Action de GitHub para ver los g/h.');
 if(D.pendientes>0)nt.push('Histórico incompleto: faltan '+D.pendientes+' salidas por leer; se completa en las próximas ejecuciones de la Action.');
 if(D.descuadres_kj>0)nt.push('En '+D.descuadres_kj+' salidas los kJ calculados difieren de los de Intervals en más de un 3 %.');
 const edad=D.actualizado?Math.round((Date.parse(hoy)-Date.parse(D.actualizado))/864e5):0;
 if(edad>DU.EDAD_MAX)nt.push('El archivo es del '+diaTxt(D.actualizado)+' (hace '+edad+' días): revisa la Action.');
 if(ST.err)nt.push('No se pudo actualizar ahora; se muestra la última copia.');
 (D.avisos||[]).length&&nt.push('La última sincronización dejó '+D.avisos.length+' aviso(s).');
 if(nt.length)h+='<ul class="note du-n">'+nt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 h+='<p class="note">«Salidas»: las del mes que llegaron a esos kJ y siguieron lo suficiente. «Sin esfuerzo»: la mejor marca no llega al '+F(DU.PUERTA[UI.dur]*100)+' % del FTP de esa salida, así que no dice nada de tu durabilidad. «≤»: si el esfuerzo tras los kJ no fue al límite, la pérdida real es menor. Calor, terreno y sueño también influyen; es una tendencia, no un veredicto.</p>';
 return h}

/* ---------- montaje ---------- */
let obs=null,sig='';
function mount(force){
 try{
  const CH=capturar();
  const root=document.getElementById('rend');if(!root||!root.children.length)return;
  let el=document.getElementById('duRoot');
  const hoy=isoToday(),s=[hoy,UI.kj,UI.dur,D?D.actualizado+'/'+D.salidas.length+'/'+D.pendientes:'-',ST.err?1:0,JSON.stringify(CH.d)].join('|');
  if(!force&&el&&el.parentNode===root&&sig===s)return;
  if(!el||el.parentNode!==root){el=document.createElement('div');el.id='duRoot';el.className='card du';root.appendChild(el)}
  el.innerHTML=html(hoy);sig=s;
 }catch(e){console.error('Durabilidad (aff-durabilidad.js)',e)}}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#duRoot [data-du]');if(!b)return;
 UI[b.dataset.du]=+b.dataset.v;try{localStorage.setItem(LSU,JSON.stringify(UI))}catch(x){}mount()});
function cargar(){
 if(!/^https?:$/.test(location.protocol)||ST.pidiendo)return Promise.resolve();ST.pidiendo=true;
 return fetch('datos/durabilidad.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(j=>{
  ST.at=Date.now();if(!valida(j)){ST.err=1;return}ST.err=null;D=j;try{localStorage.setItem(LS,JSON.stringify(j))}catch(e){}
 }).catch(()=>{ST.err=1}).then(()=>{ST.pidiendo=false;mount()})}
try{const r=document.getElementById('rend');if(r){obs=new MutationObserver(()=>mount());obs.observe(r,{childList:true})}}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ST.at>12e4)cargar()});
window.AFFDURA={version:'v236',capturar,ingesta,testsB,chh,cfg:DU,meses,tendencia,html,mount,cargar,datos:()=>D,umbrales:UMB.slice(),duraciones:DURS.slice(),ui:()=>({kj:UI.kj,dur:UI.dur}),
 elegir:(k,v)=>{if((k==='kj'&&UMB.indexOf(v)>=0)||(k==='dur'&&DURS.indexOf(v)>=0)){UI[k]=v;try{localStorage.setItem(LSU,JSON.stringify(UI))}catch(x){}mount()}}};
mount();cargar();
}catch(e){try{console.error('Durabilidad (aff-durabilidad.js)',e)}catch(x){}}})();
