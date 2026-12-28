/* AFF · aff-capacidades.js (v164) — E4: mapa de capacidades y W/kg en Temporada › Rendimiento. SOLO LECTURA.
   Lee datos/durabilidad.json (sync_durabilidad.py v164: marcas de 1, 5, 20 y 60 min por salida y pesos diarios).
   Base aeróbica y eFTP salen de AFFPROG (v155); durabilidad, de AFFDURA (v163). Sin esos módulos, esas filas quedan «sin datos».
   Potencias: mejor marca válida de los últimos 90 días frente a los 90 anteriores. W/kg: peso = media de 7 días (≥ 3 pesos) hasta la fecha de cada marca.
   No cambia sesiones, FTP ni zonas. Guarda en el dispositivo aff-capa-v1 (copia del archivo) y aff-capa-ui-v1 (botón).
   Para desactivarlo: quitar su <script> y su <link> de index.html. Constantes CA.* provisionales. */
(function(){try{
if(window.AFFCAPA)return;
const CA={VENT:90,RUIDO:{60:.04,300:.03,1200:.03,3600:.03},PUERTA:{60:1.10,300:.90,1200:.80,3600:.70},PESO_DIAS:7,PESO_MIN:3,MESES:12,DURA_KJ:2000,DURA_S:1200,EDAD_MAX:3};
const DN={60:'1 min',300:'5 min',1200:'20 min',3600:'60 min'},WKG=[300,1200,3600];
const LS='aff-capa-v1',LSU='aff-capa-ui-v1',DAY=864e5;
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const SG=(x,d)=>x==null||!isFinite(x)?'—':(x>0?'+':x<0?'−':'')+F(Math.abs(x),d);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addD=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const mesAdd=(m,n)=>{const t=+m.slice(0,4)*12+ +m.slice(5,7)-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const mesTxt=m=>new Date(m+'-15T12:00:00Z').toLocaleDateString('es-ES',{month:'short',year:'2-digit',timeZone:'UTC'});
const diaTxt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});

/* ---------- cálculo (puro) ---------- */
function kgEn(pesos,d){
 let s=0,n=0;for(let i=0;i<CA.PESO_DIAS;i++){const v=pesos&&+pesos[addD(d,-i)];if(v>0){s+=v;n++}}
 return n>=CA.PESO_MIN?s/n:null}
/* mejor marca válida de la duración en [a,b]; hubo = había salidas con esa duración aunque ninguna fuera un esfuerzo fuerte */
function mejor(salidas,pesos,a,b,dur){
 let m=null,hubo=false;
 (salidas||[]).forEach(s=>{
  if(!s||!s.f||s.fecha<a||s.fecha>b)return;const w=s.f[dur];if(w==null)return;hubo=true;
  if(!(s.ftp>0)||w<CA.PUERTA[dur]*s.ftp)return;
  if(!m||w>m.w)m={w,d:s.fecha}});
 if(m){m.kg=kgEn(pesos,m.d);m.wkg=m.kg?m.w/m.kg:null}
 return{m,hubo}}
const estadoDe=(p,margen)=>p>margen?'mejora':p<-margen?'retroceso':'estable';
function comparar(salidas,pesos,hoy,dur){
 const a0=addD(hoy,-(CA.VENT-1)),b1=addD(hoy,-CA.VENT),b0=addD(hoy,-(2*CA.VENT-1));
 const R=mejor(salidas,pesos,a0,hoy,dur),P=mejor(salidas,pesos,b0,b1,dur),o={dur,rec:R.m,ref:P.m,estado:'nd',estadoKg:'nd',pW:null,dKg:null,pWkg:null,motivo:''};
 if(!R.m||!P.m){
  const t=(x,n)=>x.m?null:(x.hubo?'sin esfuerzo fuerte':'sin marcas')+' en los '+n;
  o.motivo=[t(R,'últimos '+CA.VENT+' días'),t(P,CA.VENT+' días anteriores')].filter(Boolean).join(' · ');return o}
 const p=(R.m.w-P.m.w)/P.m.w;o.pW=p*100;o.estado=estadoDe(p,CA.RUIDO[dur]);
 if(R.m.kg&&P.m.kg){o.dKg=R.m.kg-P.m.kg;const q=(R.m.wkg-P.m.wkg)/P.m.wkg;o.pWkg=q*100;o.estadoKg=estadoDe(q,CA.RUIDO[dur])}
 return o}
/* combina varios estados: manda el signo de (mejoras − retrocesos) */
function combinar(es){
 const v=es.filter(e=>e&&e!=='nd');if(!v.length)return'nd';
 const s=v.reduce((n,e)=>n+(e==='mejora'?1:e==='retroceso'?-1:0),0);
 return s>0?'mejora':s<0?'retroceso':'estable'}
function mensual(salidas,pesos,hoy,dur){
 const fin=hoy.slice(0,7),out=[];
 for(let i=CA.MESES-1;i>=0;i--){const mes=mesAdd(fin,-i),r=mejor(salidas,pesos,mes+'-01',mes+'-31',dur);
  out.push({mes,m:r.m,hubo:r.hubo})}
 return out}
/* prog = resultado de AFFPROG.calcular (o null); dura = resultado de AFFDURA.tendencia (o null) */
function mapa(salidas,pesos,hoy,prog,dura){
 const C={};[60,300,1200,3600].forEach(d=>C[d]=comparar(salidas,pesos,hoy,d));
 const pot=c=>c.estado==='nd'?DN[c.dur]+': '+c.motivo:DN[c.dur]+': '+F(c.rec.w)+' W frente a '+F(c.ref.w)+' W ('+SG(c.pW,1)+' %)';
 const wkg=c=>c.estadoKg==='nd'?DN[c.dur]+': '+(c.estado==='nd'?c.motivo:'falta el peso en torno a alguna de las dos marcas'):DN[c.dur]+': '+F(c.rec.wkg,2)+' frente a '+F(c.ref.wkg,2)+' W/kg ('+SG(c.pWkg,1)+' %)';
 const filas=[];
 const ef=prog&&prog.ef,dc=prog&&prog.dc,base=[];
 if(ef&&ef.estado!=='nd')base.push('EF '+SG(ef.delta,1)+' %');
 if(dc&&dc.estado!=='nd')base.push('desacople '+SG(dc.delta,1)+' pp');
 filas.push({id:'base',n:'Base aeróbica',estado:combinar([ef&&ef.estado,dc&&dc.estado]),txt:base.length?base.join(' · ')+' · rodajes Z2, 28 + 28 días':'Sin rodajes Z2 comparables suficientes (ver Progresión, en Forma)'});
 const ft=prog&&prog.eftp,um=[pot(C[1200]),pot(C[3600])];
 if(ft&&ft.estado!=='nd')um.push('eFTP '+F(ft.rec)+' W ('+SG(ft.delta,1)+' % en 28 días)');
 filas.push({id:'umbral',n:'Potencia en umbral',estado:combinar([C[1200].estado,C[3600].estado,ft&&ft.estado]),txt:um.join(' · ')});
 filas.push({id:'vo2',n:'VO2max',estado:C[300].estado,txt:pot(C[300])});
 filas.push({id:'ana',n:'Capacidad anaeróbica',estado:C[60].estado,txt:pot(C[60])});
 let de='nd',dt='Sin histórico de durabilidad suficiente (hacen falta 2 meses con dato en cada bloque de 3)';
 if(dura&&dura.estado!=='nd'){de=dura.estado==='menos'?'mejora':dura.estado==='mas'?'retroceso':'estable';dt='Pérdida de 20 min tras '+F(CA.DURA_KJ)+' kJ: '+F(dura.rec,1)+' % frente a '+F(dura.ref,1)+' % (3 + 3 meses)'}
 filas.push({id:'dura',n:'Durabilidad',estado:de,txt:dt});
 filas.push({id:'subida',n:'Ascensiones (W/kg)',estado:combinar([C[1200].estadoKg,C[3600].estadoKg]),txt:wkg(C[1200])+' · '+wkg(C[3600])});
 filas.push({id:'rep',n:'Repetibilidad de esfuerzos',estado:'sm',txt:'Sin métrica definida'});
 filas.push({id:'fz',n:'Fuerza y resistencia muscular',estado:'sm',txt:'Sin métrica definida (el 1RM no mide potencia)'});
 return{filas,C}}

/* ---------- datos ---------- */
const valida=j=>j&&j.tipo==='durabilidad'&&Array.isArray(j.salidas)?j:null;
let D=null,UI={dur:1200},OPEN={tabla:false,como:false},ST={at:0,pidiendo:false,err:null};
try{D=valida(JSON.parse(localStorage.getItem(LS)||'null'))}catch(e){}
try{const u=JSON.parse(localStorage.getItem(LSU)||'null');if(u&&WKG.indexOf(u.dur)>=0)UI=u}catch(e){}

/* ---------- pintado ---------- */
const ETQ={mejora:['▲','Mejora'],estable:['▬','Sin cambio'],retroceso:['▼','Retroceso'],nd:['○','Sin datos'],sm:['—','Sin métrica']};
function grafica(M){
 const P=M.map(o=>o.m&&o.m.wkg?o.m.wkg:null),v=P.filter(x=>x!=null);
 if(!v.length)return'<p class="note">Sin meses con marca y peso para esta duración.</p>';
 const W=360,H=140,L=34,R=8,lo=Math.floor((Math.min(...v)-.1)*4)/4,hi=Math.ceil((Math.max(...v)+.1)*4)/4;
 const x=i=>L+(W-L-R)*(i+.5)/M.length,y=q=>8+(H-26)*(1-(q-lo)/(hi-lo||1));
 let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="W/kg por mes">';
 [lo,(lo+hi)/2,hi].forEach(q=>s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(q)+'" y2="'+y(q)+'" style="stroke:var(--line,#E4E1EC)"/><text x="'+(L-4)+'" y="'+(y(q)+3)+'" text-anchor="end" font-size="9" style="fill:var(--mute,#6A6A76)">'+F(q,2)+'</text>');
 let d='',up=false,c='';
 M.forEach((o,i)=>{
  if((M.length-1-i)%2===0)s+='<text x="'+x(i)+'" y="'+(H-4)+'" text-anchor="middle" font-size="8.5" style="fill:var(--mute,#6A6A76)">'+esc(mesTxt(o.mes))+'</text>';
  if(P[i]==null){up=false;return}
  d+=(up?'L':'M')+x(i).toFixed(1)+' '+y(P[i]).toFixed(1);up=true;c+='<circle cx="'+x(i).toFixed(1)+'" cy="'+y(P[i]).toFixed(1)+'" r="3" style="fill:var(--acc,#6C5CE7)"/>'});
 return s+'<path d="'+d+'" fill="none" stroke-width="2" style="stroke:var(--acc,#6C5CE7)"/>'+c+'</svg>'}
function html(hoy,prog,dura){
 const h0='<div class="ca-h"><h2>Mapa de capacidades</h2><p class="note">Últimos '+CA.VENT+' días frente a los '+CA.VENT+' anteriores · solo lectura</p></div>';
 if(!D)return h0+'<p class="note">Sin datos: falta datos/durabilidad.json. Lo genera la Action de GitHub.</p>';
 const R=mapa(D.salidas,D.pesos,hoy,prog,dura);
 let h=h0+'<div class="ca-rows">'+R.filas.map(f=>'<div class="ca-r ca-'+f.estado+'"><div class="ca-l"><b>'+esc(f.n)+'</b><small>'+esc(f.txt)+'</small></div><span class="ca-st"><i aria-hidden="true">'+ETQ[f.estado][0]+'</i> '+ETQ[f.estado][1]+'</span></div>').join('')+'</div>';
 h+='<h3>W/kg: ¿vatios o peso?</h3><div class="ca-tw"><table><thead><tr><th>Duración</th><th class="n">Vatios</th><th class="n">Peso</th><th class="n">W/kg</th></tr></thead><tbody>'+
  WKG.map(d=>{const c=R.C[d];return'<tr><td>'+DN[d]+(c.rec&&c.rec.wkg?'<small>'+F(c.rec.wkg,2)+' W/kg · '+esc(diaTxt(c.rec.d))+'</small>':'')+'</td><td class="n">'+(c.pW==null?'—':SG(c.pW,1)+' %')+'</td><td class="n">'+(c.dKg==null?'—':SG(c.dKg,1)+' kg')+'</td><td class="n">'+(c.pWkg==null?'—':SG(c.pWkg,1)+' %')+'</td></tr>'}).join('')+
  '</tbody></table></div><p class="note">Cambio entre la mejor marca de cada ventana; el peso es la media de 7 días en la fecha de la marca. Que coincidan no demuestra que el peso sea la causa.</p>';
 const M=mensual(D.salidas,D.pesos,hoy,UI.dur);
 h+='<div class="ca-seg" role="group" aria-label="Duración">'+WKG.map(d=>'<button type="button" data-ca="'+d+'" aria-pressed="'+(UI.dur===d)+'">'+DN[d]+'</button>').join('')+'</div>'+grafica(M);
 h+='<details data-cad="tabla"'+(OPEN.tabla?' open':'')+'><summary>W/kg por mes · '+DN[UI.dur]+'</summary><div class="ca-tw"><table><thead><tr><th>Mes</th><th class="n">W</th><th class="n">kg</th><th class="n">W/kg</th></tr></thead><tbody>'+
  M.slice().reverse().map(o=>'<tr><td>'+esc(mesTxt(o.mes))+'</td>'+(o.m?'<td class="n">'+F(o.m.w)+'</td><td class="n">'+(o.m.kg?F(o.m.kg,1):'—')+'</td><td class="n">'+F(o.m.wkg,2)+'</td>':'<td class="n" colspan="3"><small>'+(o.hubo?'sin esfuerzo fuerte':'sin marcas')+'</small></td>')+'</tr>').join('')+'</tbody></table></div></details>';
 h+='<details data-cad="como"'+(OPEN.como?' open':'')+'><summary>Cómo se calcula</summary><ul class="note">'+
  '<li>Una marca solo cuenta si llega a este % del FTP de su salida: '+[60,300,1200,3600].map(d=>DN[d]+' '+F(CA.PUERTA[d]*100)+' %').join(', ')+'.</li>'+
  '<li>Margen de ruido: 1 min ±4 %, resto ±3 %. La curva solo sube con esfuerzos máximos: un retroceso sin haberlos hecho no es pérdida de forma.</li>'+
  '<li>Las pausas cuentan como 0 W; la marca de 60 min puede quedar por debajo de la de Intervals.</li>'+
  '<li>No hay referencia para comparar capacidades entre sí: cada una se compara solo consigo misma.</li></ul></details>';
 const nt=[];
 if(!D.pesos||!Object.keys(D.pesos).length)nt.push('El archivo aún no trae pesos: ejecuta la Action con el script v164.');
 if(D.pendientes>0)nt.push('Histórico incompleto: faltan '+D.pendientes+' salidas por leer. Las marcas de 1 y 60 min se van completando.');
 const edad=D.actualizado?Math.round((Date.parse(hoy)-Date.parse(D.actualizado))/DAY):0;
 if(edad>CA.EDAD_MAX)nt.push('El archivo es del '+diaTxt(D.actualizado)+' (hace '+edad+' días): revisa la Action.');
 if(ST.err)nt.push('No se pudo actualizar ahora; se muestra la última copia.');
 if(nt.length)h+='<ul class="note ca-n">'+nt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 return h}

/* ---------- montaje ---------- */
let last='';
function fuentes(hoy){
 let prog=null,dura=null;
 try{if(window.AFFPROG)prog=AFFPROG.calcular(AFFPROG.gather(hoy))}catch(e){console.error('Capacidades (progresión)',e)}
 try{if(window.AFFDURA&&D)dura=AFFDURA.tendencia(AFFDURA.meses(D.salidas,hoy,CA.DURA_KJ,CA.DURA_S))}catch(e){console.error('Capacidades (durabilidad)',e)}
 return[prog,dura]}
function mount(){
 try{
  const root=document.getElementById('rend');if(!root||!root.children.length)return;
  let el=document.getElementById('caRoot');
  const nuevo=!el||el.parentNode!==root;
  if(nuevo){el=document.createElement('div');el.id='caRoot';el.className='card capa';last=''}
  const hoy=isoToday(),f=fuentes(hoy),h=html(hoy,f[0],f[1]);
  if(h!==last){el.innerHTML=h;last=h}
  if(nuevo)root.appendChild(el);
 }catch(e){console.error('Capacidades (aff-capacidades.js)',e)}}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#caRoot [data-ca]');if(!b)return;
 UI.dur=+b.dataset.ca;try{localStorage.setItem(LSU,JSON.stringify(UI))}catch(x){}mount()});
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('#caRoot details[data-cad]'))OPEN[t.dataset.cad]=t.open},true);
function cargar(){
 if(!/^https?:$/.test(location.protocol)||ST.pidiendo)return Promise.resolve();ST.pidiendo=true;
 return fetch('datos/durabilidad.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(j=>{
  ST.at=Date.now();if(!valida(j)){ST.err=1;return}ST.err=null;D=j;try{localStorage.setItem(LS,JSON.stringify(j))}catch(e){}
 }).catch(()=>{ST.err=1}).then(()=>{ST.pidiendo=false;mount()})}
try{const r=document.getElementById('rend');if(r)new MutationObserver(()=>mount()).observe(r,{childList:true})}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ST.at>12e4)cargar()});
['aff-view','aff-datos'].forEach(n=>document.addEventListener(n,()=>setTimeout(mount,80)));
window.AFFCAPA={version:'v164',cfg:CA,kgEn,mejor,comparar,combinar,mensual,mapa,html,mount,cargar,datos:()=>D};
mount();setTimeout(mount,1500);cargar();
}catch(e){try{console.error('Capacidades (aff-capacidades.js)',e)}catch(x){}}})();
