/* AFF · aff-analisis.js (v198) — Temporada › Análisis: nueva presentación de Forma, Rendimiento y Niveles (v198). SOLO LECTURA.
   No calcula indicadores: usa FIT, AFFPROG, AFFADH (aff-pantallas), AFFZ2, PC, AFFDATA, AFFCAPA, AFFDURA, FREG, EFT y AFFRES.
   Pone tarjetas nuevas como hijas de #p3 y #p6 y ordena las que ya existían por CSS (sin moverlas): sus gráficas y botones siguen respondiendo.
   Se repinta sola cuando cambia algo en esas dos páginas (datos cargados, FTP registrado, lecturas de datos/*.json).
   Marcha atrás: quitar aff-analisis.js y .css de index.html y volver a los archivos de la v196. */
(function(){try{
if(window.AFFANA)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY=864e5;
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
const SG=(x,d)=>x==null||!isFinite(x)?'—':(Math.round(x*10**(d||0))>0?'+':Math.round(x*10**(d||0))<0?'−':'')+F(Math.abs(x),d);
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const isoU=u=>new Date(u).toISOString().slice(0,10);
const dia=d=>{const s=new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});return d.slice(0,4)===hoy().slice(0,4)?s:s+' '+d.slice(0,4)};
const mes=m=>new Date(m+'-15T12:00:00Z').toLocaleDateString('es-ES',{month:'short',timeZone:'UTC'}).replace('.','');
const safe=(f,def)=>{try{const v=f();return v===undefined?def:v}catch(e){console.error('aff-analisis',e);return def}};
const OPEN={forma:false,prog:false,adh:false,z2:false,curva:false,ftp:false,dur:false};
let SEL=1200,DIA=null;

const chev='<i class="an-ch" aria-hidden="true">›</i>';
const abre=(k,t,p)=>'<button type="button" class="an-mas" data-an="abre" data-k="'+k+'" aria-expanded="'+OPEN[k]+'"><span>'+t+'</span>'+chev+'</button>';
const card=(tit,der,body)=>'<div class="an-h"><h2>'+tit+'</h2>'+(der||'')+'</div>'+body;
const nota=t=>'<p class="an-n">'+t+'</p>';
const EST={mejora:['▲','Mejora'],estable:['▬','Estancamiento'],retroceso:['▼','Retroceso'],nd:['○','Sin datos']};
const pill=(cl,t)=>'<span class="an-pill an-'+cl+'">'+t+'</span>';

/* ---------- Forma: relieve de CTL y ATL ---------- */
function serie(){
 return safe(()=>{if(typeof FIT==='undefined'||typeof FD0==='undefined')return null;
  const s0=typeof SEASON0==='string'?SEASON0:'';
  return FIT.ctl.map((c,i)=>({d:isoU(FD0+i*DAY),c:+c,a:+FIT.atl[i]})).filter(x=>x.d>=s0&&isFinite(x.c)&&isFinite(x.a))},null)}
function valores(S,i){const q=S[i];return{f:dia(q.d),c:F(q.c,1),a:F(q.a,1),t:SG(q.c-q.a,1)}}
function relieve(P){
 const S=serie();
 if(!S||S.length<2)return'<div class="an-sinfo"><small>Carga acumulada</small><b>Aún no hay CTL suficiente</b><span>Hacen falta al menos 2 días de datos en la temporada.</span></div>';
 const n=S.length,i=DIA!=null&&DIA<n?DIA:n-1,v=valores(S,i),r=P&&P.rampa;
 const cambio=r&&r.estado!=='nd'?SG(r.rec-r.ref,1)+' en 28 días':'Cambio en 28 días: sin datos';
 const W=358,H=172,all=S.flatMap(q=>[q.c,q.a]),lo=Math.max(0,Math.min(...all)-12),hi=Math.max(...all),x=k=>W*k/(n-1),y=q=>48+(H-78)*(1-(q-lo)/((hi-lo)||1));
 const line=k=>S.map((q,j)=>(j?'L':'M')+x(j).toFixed(1)+' '+y(q[k]).toFixed(1)).join('');
 const area=k=>'M0,'+H+'L'+line(k).slice(1)+'L'+W+','+H+'Z';
 const ult=S[n-1].d,lab=(k,a)=>'<text x="'+(a==='start'?8:a==='end'?W-8:W/2)+'" y="'+(H-9)+'" text-anchor="'+a+'">'+esc(dia(S[k].d))+'</text>';
 return'<div class="an-hd"><div><small>Carga acumulada · <span data-an-f>'+esc(v.f)+'</span></small><b>CTL <span data-an-c>'+v.c+'</span></b><span>'+esc(cambio)+'</span></div>'
  +'<div class="an-der"><b data-an-t>'+v.t+'</b><span>TSB · frescura</span></div></div>'
  +'<svg class="an-rel" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="CTL y ATL desde el '+esc(dia(S[0].d))+' hasta el '+esc(dia(ult))+'">'
  +'<path d="'+area('c')+'" fill="#2F5B57"/><path d="'+area('a')+'" fill="#4B8F83"/>'
  +'<path d="'+line('c')+'" fill="none" stroke="#BFF0DA" stroke-width="3" stroke-linejoin="round"/><path d="'+line('a')+'" fill="none" stroke="#F7D98A" stroke-width="2" stroke-dasharray="4 4"/>'
  +'<path data-an-l d="M'+x(i).toFixed(1)+',40V'+H+'" stroke="#fff" stroke-dasharray="3 4" opacity="'+(DIA==null?0:1)+'"/>'
  +'<circle data-an-p cx="'+Math.min(W-8,Math.max(8,x(i))).toFixed(1)+'" cy="'+y(S[i].c).toFixed(1)+'" r="7" fill="#fff" stroke="#17322F" stroke-width="3"/>'
  +lab(0,'start')+(n>8?lab(Math.round((n-1)/2),'middle'):'')+lab(n-1,'end')+'</svg>'
  +'<div class="an-ley"><span><i class="an-l1"></i>CTL <span data-an-c>'+v.c+'</span></span><span><i class="an-l2"></i>ATL <span data-an-a>'+v.a+'</span></span><span class="an-tip">Toca un día</span></div>'
  +(ult<hoy()?'<div class="an-viejo">Datos hasta el '+esc(dia(ult))+'</div>':'')}
function toca(ev){
 const svg=ev.target.closest&&ev.target.closest('svg.an-rel');if(!svg)return;
 const S=serie(),r=svg.getBoundingClientRect();if(!S||S.length<2||!r.width)return;
 const n=S.length,i=Math.max(0,Math.min(n-1,Math.round((ev.clientX-r.left)/r.width*(n-1)))),v=valores(S,i),root=$('anRel');DIA=i;
 const set=(a,t)=>root.querySelectorAll('['+a+']').forEach(e=>{e.textContent=t});
 set('data-an-f',v.f);set('data-an-c',v.c);set('data-an-a',v.a);set('data-an-t',v.t);
 const W=358,H=172,all=S.flatMap(q=>[q.c,q.a]),lo=Math.max(0,Math.min(...all)-12),hi=Math.max(...all),x=W*i/(n-1),y=48+(H-78)*(1-(S[i].c-lo)/((hi-lo)||1));
 const l=svg.querySelector('[data-an-l]'),p=svg.querySelector('[data-an-p]');
 l.setAttribute('d','M'+x.toFixed(1)+',40V'+H);l.setAttribute('opacity','1');p.setAttribute('cx',Math.min(W-8,Math.max(8,x)).toFixed(1));p.setAttribute('cy',y.toFixed(1))}

/* ---------- Forma: ¿Estás mejorando? ---------- */
const TOPE=3.5;
function barra(i,nombre,corto,margen,signo){
 if(!i||i.estado==='nd')return'<div class="an-pr"><div class="an-pn"><b>'+nombre+'</b><small>Sin datos</small></div><div class="an-esc" aria-hidden="true"></div></div>';
 const u=i.delta/margen*signo,k=Math.max(-TOPE,Math.min(TOPE,u)),W=196,C=98,U=28,x=C+k*(U*(C-7)/(TOPE*U)),band=(C-7)/TOPE,
  col=i.estado==='mejora'?'#1F7A5C':i.estado==='retroceso'?'#B5432B':'#6E6A80',fuera=Math.abs(u)>TOPE;
 const txt=corto+SG(i.delta,1)+(i.unidad==='pp'?' pp':' %');
 return'<div class="an-pr"><div class="an-pn"><b>'+nombre+'</b><small>'+EST[i.estado][0]+' '+esc(txt)+(fuera?' · fuera de escala':'')+'</small>'+(i.aviso?'<small class="an-av">⚠ Intensidad distinta: menos fiable</small>':'')+'</div>'
  +'<svg class="an-esc" viewBox="0 0 '+W+' 26" role="img" aria-label="'+esc(nombre+': '+txt+', '+EST[i.estado][1])+'"><rect y="9" width="'+W+'" height="8" rx="4" fill="#EEECF4"/>'
  +'<rect x="'+(C-band)+'" y="4" width="'+(2*band)+'" height="18" rx="6" fill="#DAD6E6"/><rect x="'+Math.min(C,x).toFixed(1)+'" y="9" width="'+Math.abs(x-C).toFixed(1)+'" height="8" fill="'+col+'"/>'
  +'<path d="M'+C+',2V24" stroke="#14141A" stroke-width="2"/><circle cx="'+x.toFixed(1)+'" cy="13" r="7" fill="'+col+'" stroke="#fff" stroke-width="2.5"/></svg></div>'}
function mejorando(P){
 if(!P)return card('¿Estás mejorando?',pill('nd','○ Sin datos'),nota('Progresión no está disponible.'));
 const V=P.veredicto,c=P.cfg,e=V.estado;
 let h=barra(P.ef,'Eficiencia en Z2','EF ',c.RUIDO_EF*100,1)+barra(P.dc,'Desacople','',c.RUIDO_DC,-1)+barra(P.curva,'Curva','',c.RUIDO_CURVA*100,1)+barra(P.eftp,'eFTP','',c.RUIDO_EFTP*100,1);
 h='<div class="an-cab" aria-hidden="true"><span></span><span class="an-esc"><em>Peor</em><em>Sin cambio</em><em>Mejor</em></span></div>'+h;
 if(P.curva.estado==='retroceso')h+='<p class="an-caja">La curva solo sube con esfuerzos máximos. Si no los has hecho, que baje no implica pérdida de forma.</p>';
 if(P.curva.viejo)h+='<p class="an-caja">La curva termina el '+esc(dia(P.curva.recHasta))+': el archivo de progresión está desactualizado.</p>';
 return card('¿Estás mejorando?',pill(e,EST[e][0]+' '+EST[e][1]),h+abre('prog','Ver detalle'))}

/* ---------- Forma: plan y realizado ---------- */
function plan(){
 const P=safe(()=>window.AFFADH&&AFFADH.periodos('w'),null),t=hoy();
 if(!P)return card('Plan y realizado','',nota('Importa un archivo de calendario en Settings para ver el cumplimiento.'));
 const by={};P.forEach(r=>{if(r.ini<=t)by[+r.key]=r});
 const ks=Object.keys(by).map(Number);
 if(!ks.length)return card('Plan y realizado','',nota('Todavía no hay semanas empezadas en la temporada.')+abre('adh','Semanas y meses'));
 const fin=Math.floor((Date.parse(t)-S0U)/(7*DAY)),ini=Math.max(Math.min(...ks),fin-6),L=[];
 for(let k=ini;k<=fin;k++)L.push({k,r:by[k]||null,d:isoU(S0U+k*7*DAY),curso:k===fin});
 const top=Math.max(1,...L.flatMap(w=>w.r?[w.r.tn?w.r.t:0,w.r.tpn?w.r.tp:0]:[0])),H=108;
 let ant='';
 const cols=L.map(w=>{const r=w.r,re=r&&r.tn?Math.round(r.t):null,pr=r&&r.tpn?Math.round(r.tp):null,
   m=w.d.slice(5,7),lab=m!==ant?dia(w.d):String(+w.d.slice(8));ant=m;
  return'<div class="an-col'+(w.curso?' an-curso':'')+'" role="img" aria-label="Semana del '+esc(dia(w.d))+': '+(re==null?'sin TSS':re+' TSS')+', '+(pr==null?'sin previsto':'previsto '+pr)+(w.curso?', en curso, hasta hoy':'')+'"><b>'+(re==null?'—':re)+'</b><div class="an-bz">'
   +'<i class="an-bar" style="height:'+(re==null?0:Math.round(re/top*H))+'px"></i>'+(pr==null?'':'<i class="an-mk" style="bottom:'+Math.round(pr/top*H)+'px"></i>')+'</div><small>'+esc(lab)+'</small></div>'}).join('');
 const u=L[L.length-1].r;
 return card('Plan y realizado','<span class="an-u">TSS por semana</span>','<div class="an-cols">'+cols+'</div>'
  +'<div class="an-lg"><span><i class="an-sw"></i>Realizado</span><span><i class="an-sm"></i>Previsto</span></div>'
  +nota('Semana en curso: hasta hoy'+(u&&u.tpn?' (previsto para la semana entera: '+Math.round(u.tp)+' TSS)':'')+'.')+abre('adh','Semanas y meses'))}

/* ---------- Forma: control Z2 ---------- */
function z2(){
 const R=safe(()=>window.AFFZ2&&AFFZ2.resultado(),null),cab='Control de la Z2';
 const sub='<p class="an-sub">Tiempo por encima del 75 % del FTP en tus rodajes</p>';
 let h='';
 if(!R)h=nota('Sin datos todavía.');
 else if(!R.inc.length)h=nota('Sin rodajes que cuenten todavía.');
 else{let prev=null;
  h=R.per.map((q,i)=>{const ult=i===R.per.length-1,ok=q.n>=3&&q.p!=null;let c='';
   if(q.sig){if(prev&&prev!==q.sig)c='<p class="an-n an-mkc">Cambio de FTP o de límites de zona: ver rodajes</p>';prev=q.sig}
   const lab=dia(q.a).slice(0,dia(q.a).length)+' – '+dia(q.b);
   return c+'<div class="an-z2'+(ult?' an-ult':'')+'"><span>'+esc(lab)+'</span>'+(ok?'<span class="an-tr"><i style="width:'+Math.min(100,q.p).toFixed(1)+'%"></i></span><b>'+F(q.p)+' %</b>':'<em>pocos datos ('+q.n+(q.n===1?' rodaje':' rodajes')+')</em>')+'</div>'}).join('')}
 return card(cab,'',sub+h+abre('z2','Tabla de rodajes'))}

/* ---------- Rendimiento: curva ---------- */
const DUR=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']];
const marca=(b,s,v)=>safe(()=>{const m=window.AFFDATA&&AFFDATA.marca(b,s);return m&&m.v===v?m:null},null);
const pesoEn=d=>safe(()=>{const D=window.AFFCAPA&&AFFCAPA.datos();return D?AFFCAPA.kgEn(D.pesos,d):null},null);
function curva(){
 const P=safe(()=>PC,null),U=P&&P.u||{},H=P&&P.h||{};
 const ku=Object.keys(U).map(Number).filter(k=>k>=5&&k<=3600&&U[k]!=null).sort((a,b)=>a-b),kh=Object.keys(H).map(Number).filter(k=>k>=5&&k<=3600&&H[k]!=null).sort((a,b)=>a-b);
 if(!ku.length&&!kh.length)return'<div class="an-sinfo"><small>Curva de potencia</small><b>Sin datos todavía</b></div>';
 const lab=DUR.find(d=>d[0]===SEL)[1],u=U[SEL],h=H[SEL],mu=u!=null?marca('u',SEL,u):null,mh=h!=null?marca('h',SEL,h):null;
 let sub='Sin marca en 45 días';
 if(u!=null){const kg=mu&&mu.f?pesoEn(mu.f):null;sub=(mu&&mu.f?(kg?F(u/kg,2)+' W/kg':'Sin peso en esa fecha')+' · '+dia(mu.f):'Marca sin fecha')}
 const der=h==null?'<b>—</b><span>sin mejor marca</span>':'<b>'+(u==null?'—':Math.round(u/h*100)+' %')+'</b><span>de tu marca: '+F(h)+' W</span><span>'+(mh&&mh.f?dia(mh.f):'perfil, sin fecha')+'</span>';
 const W=358,Hh=196,all=ku.map(k=>U[k]).concat(kh.map(k=>H[k])),lo=Math.min(...all)*.75,hi=Math.max(...all);
 const x=k=>20+(W-40)*(Math.log(k)-Math.log(5))/(Math.log(3600)-Math.log(5)),y=q=>16+(Hh-48)*(1-(q-lo)/((hi-lo)||1));
 const line=(K,V)=>K.map((k,i)=>(i?'L':'M')+x(k).toFixed(1)+' '+y(V[k]).toFixed(1)).join('');
 const area=(K,V)=>K.length?'M0,'+Hh+'L0,'+y(V[K[0]]).toFixed(1)+'L'+line(K,V).slice(1)+'L'+W+','+y(V[K[K.length-1]]).toFixed(1)+'L'+W+','+Hh+'Z':'';
 return'<div class="an-hd"><div><small>Tu mejor '+lab+' · 45 días</small><b>'+(u==null?'—':F(u)+' W')+'</b><span>'+esc(sub)+'</span></div><div class="an-der">'+der+'</div></div>'
  +'<svg viewBox="0 0 '+W+' '+Hh+'" width="100%" role="img" aria-label="Curva de potencia: últimos 45 días y mejores marcas">'
  +(kh.length?'<path d="'+area(kh,H)+'" fill="#2B4F4B"/>':'')+(ku.length?'<path d="'+area(ku,U)+'" fill="#4B8F83"/>':'')
  +(kh.length?'<path d="'+line(kh,H)+'" fill="none" stroke="#8FB8AE" stroke-width="2" stroke-dasharray="4 4"/>':'')+(ku.length?'<path d="'+line(ku,U)+'" fill="none" stroke="#BFF0DA" stroke-width="3" stroke-linejoin="round"/>':'')
  +'<path d="M'+x(SEL).toFixed(1)+','+(Math.min(...[u,h].filter(v=>v!=null).map(y),Hh)).toFixed(1)+'V'+Hh+'" stroke="#fff" stroke-dasharray="3 4"/>'
  +(h!=null?'<circle cx="'+x(SEL).toFixed(1)+'" cy="'+y(h).toFixed(1)+'" r="5" fill="#17322F" stroke="#CFE6DF" stroke-width="2.5"/>':'')
  +(u!=null?'<circle cx="'+x(SEL).toFixed(1)+'" cy="'+y(u).toFixed(1)+'" r="7" fill="#fff" stroke="#17322F" stroke-width="3"/>':'')+'</svg>'
  +'<div class="an-ley"><span><i class="an-l1"></i>45 días</span><span><i class="an-l3"></i>Mejores marcas</span></div>'
  +'<div class="an-durs" role="group" aria-label="Duración">'+DUR.map(d=>'<button type="button" data-an="dur" data-v="'+d[0]+'" aria-pressed="'+(SEL===d[0])+'">'+d[1]+'</button>').join('')+'</div>'}

/* ---------- Rendimiento: FTP y eFTP ---------- */
function ftp(){
 const cur=safe(()=>FREG.slice().sort((a,b)=>a.d<b.d?-1:1).pop(),null),
  ef=safe(()=>EFT&&EFT.valor?EFT:null,null),kg=safe(()=>BI.w.reduce((a,v)=>v!=null?v:a,null),null);
 const t=hoy(),ts=safe(()=>window.AFFRES&&AFFRES.test(t),null),n=ts?Math.round((Date.parse(ts)-Date.parse(t))/DAY):null;
 let h='<div class="an-2"><div><small>FTP vigente</small><b>'+(cur?cur.ftp+' W':'—')+'</b><span>'+(cur?(cur.kg>0?F(cur.ftp/cur.kg,2)+' W/kg con '+F(cur.kg,1)+' kg':'sin peso en el registro')+'<br>'+esc(dia(cur.d)+' · '+String(cur.t||'Test').toLowerCase()):'sin registros')+'</span></div>'
  +'<div><small>eFTP de Intervals</small><b>'+(ef?ef.valor+' W':'—')+'</b><span>'+(ef?(kg>0?F(ef.valor/kg,2)+' W/kg con '+F(kg,1)+' kg':'sin peso')+'<br>'+(ef.fecha?esc(dia(String(ef.fecha).slice(0,10)))+' · ':'')+'estimación':'sin dato')+'</span></div></div>';
 h+='<div class="an-test"><div><b>'+(ts?'Próximo test: '+esc(dia(ts)):'Sin test previsto')+'</b><small>'+(ts?(n===0?'Es hoy':n===1?'Falta 1 día':'Faltan '+n+' días'):'No hay ninguno en el ciclo generado')+'</small></div><button type="button" class="an-b2" data-tp-go="ftp">Registrar</button></div>';
 return h+abre('ftp','Evolución del FTP')}

/* ---------- Rendimiento: durabilidad ---------- */
function bateria(lab,w,frac,cl,pie){return'<div><small>'+lab+'</small><b>'+(w==null?'—':F(w)+' W')+'</b><div class="an-bat" aria-hidden="true"><span><i class="'+cl+'" style="width:'+Math.max(0,Math.min(100,frac*100)).toFixed(0)+'%"></i></span><u></u></div><small>'+pie+'</small></div>'}
function dura(){
 const A=window.AFFDURA,D=safe(()=>A&&A.datos(),null),t=hoy();
 if(!D)return card('Durabilidad','',nota('Sin datos: falta datos/durabilidad.json. Lo genera la Action de GitHub.')+abre('dur','Más detalle'));
 const ui=A.ui(),M=A.meses(D.salidas,t,ui.kj,ui.dur),T=A.tendencia(M),DN=ui.dur===300?'5 min':'20 min';
 const PIL={menos:['mejora','▲ Pierdes menos'],mas:['retroceso','▼ Pierdes más'],igual:['estable','▬ Sin cambio'],nd:['nd','○ Sin tendencia']}[T.estado];
 const seg=(k,vals,f,lab)=>'<div class="an-seg" role="group" aria-label="'+lab+'">'+vals.map(v=>'<button type="button" data-an="du" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(ui[k]===v)+'">'+f(v)+'</button>').join('')+'</div>';
 let h=seg('kj',A.umbrales,v=>F(v)+' kJ','Trabajo acumulado')+seg('dur',A.duraciones,v=>v===300?'5 min':'20 min','Duración');
 const o=M.slice().reverse().find(m=>m.estado==='ok');
 if(o){const pie=m=>DN+' · '+esc(dia(m.d))+(m.rodillo?' · rodillo':'');
  h+='<div class="an-2">'+bateria('Fresco',o.fresca.w,1,'an-fr',pie(o.fresca))+bateria('Tras '+F(ui.kj)+' kJ',o.tras.w,o.tras.w/o.fresca.w,'an-tk',pie(o.tras))+'</div>'
   +nota('Último mes con dato válido ('+mes(o.mes)+' '+o.mes.slice(0,4)+'): pérdida ≤ '+F(o.perdida,1)+' %.')}
 else h+=nota('Sin ningún mes con dato válido en los últimos 12.');
 const U=M.slice(-6),top=Math.max(1,...U.map(m=>m.estado==='ok'?m.perdida:0));
 h+='<h3>Pérdida por mes (%)</h3><div class="an-cols an-meses">'+U.map(m=>{const ok=m.estado==='ok',mot=m.estado==='sin_esfuerzo'?'sin esfuerzo':'sin salidas';
  return'<div class="an-col" role="img" aria-label="'+esc(mes(m.mes)+': '+(ok?'como máximo '+F(m.perdida,1)+' %':mot))+'">'+(ok?'<b>≤ '+F(m.perdida,1)+'</b><i class="an-per" style="height:'+Math.max(3,Math.round(m.perdida/top*55))+'px"></i>':'<b class="an-mot">'+mot+'</b><i class="an-hue"></i>')+'<small>'+esc(mes(m.mes))+'</small></div>'}).join('')+'</div>';
 h+=nota((T.estado==='nd'?'Sin tendencia todavía: hacen falta 2 meses con dato en los últimos 3 y en los 3 anteriores.':'Mediana: '+F(T.rec,1)+' % en 3 meses, antes '+F(T.ref,1)+' %.')+' «≤»: si el esfuerzo tras los kJ no fue al límite, la pérdida real es menor.');
 const edad=D.actualizado?Math.round((Date.parse(t)-Date.parse(D.actualizado))/DAY):0;
 if(edad>3)h+='<p class="an-caja">El archivo de durabilidad es del '+esc(dia(D.actualizado))+' (hace '+edad+' días).</p>';
 return card('Durabilidad',pill(PIL[0],PIL[1]),h+abre('dur','Tabla y gráfica por mes'))}

/* ---------- Niveles (v198): lee AFFNIV.analizar() y AFFNIV.params(); no calcula niveles ni criterios ---------- */
const ZN=[3,4,5,6],ZNOM={3:'Paso',4:'Sweet Spot',5:'Threshold',6:'VO₂máx'};
let ZSEL=null,HOW=false;
const nf=(x,d)=>{const m=10**d;return String(Math.round(x*m)/m).replace('.',',').replace('-','−')};
const vl=(v,t,d)=>nf(v,d)===nf(t,d)&&v!==t?nf(v,d+1):nf(v,d);   /* si al redondear coincide con el límite, un decimal más */
const datosN=()=>safe(()=>{const A=window.AFFNIV;return A?{R:A.analizar(),P:A.params()}:null},null);
const intento=h=>!h?['nd','○ Sin datos']:h.s.ok===true?['mejora','✓ Último intento: sí']:h.s.ok===false?['retroceso','✗ Último intento: no']:['nd','– No evaluable'];
function escalera(z,r,P,grande){
 const e=P.esc[z],max=e[9]||1,hMin=grande?30:18,hMax=grande?128:60;
 return'<div class="an-lad'+(grande?' an-big':'')+'" style="--zc:var(--z'+z+')" role="img" aria-label="Z'+z+': nivel '+r.L+' de 10'+(r.L<10?', siguiente '+e[r.L]+' minutos':'')+(grande?'. Peldaños en minutos: '+e.join(', '):'')+'">'
  +e.map((m,i)=>'<span class="'+(i<r.L?'an-si':i===r.L?'an-prox':'an-no')+'">'+(grande?'<b>'+nf(m,1)+'</b>':'')+'<i style="height:'+Math.round(hMin+(hMax-hMin)*(m-e[0])/((max-e[0])||1))+'px"></i>'+(grande?'<small>'+(i+1)+(i===r.L?'▲':i<r.L?'✓':'')+'</small>':'')+'</span>').join('')+'</div>'}
const validado=r=>r.last?'Validado: '+Math.round(r.last.s.dose)+' min · '+dia(r.last.d):r.hist.length?'Ninguna sesión validada todavía':'Sin sesiones todavía';
function nivLista(D){
 const{R,P}=D;
 return(R.conInt?'':'<div class="card an-card">'+nota('Sin datos: todavía no hay salidas con intervalos en la temporada.')+'</div>')
  +ZN.map(z=>{const r=R.zonas[z],h=r.hist[r.hist.length-1],it=intento(h),nx=r.next;
   return'<button type="button" class="card an-card an-zc" data-an="zona" data-v="'+z+'"><span class="an-zt"><span><b>Z'+z+' · '+ZNOM[z]+'</b><small>'+esc(validado(r))+'</small></span><span class="an-nv">'+(r.L?r.L+'<small>/10</small>':'–<small>/10</small>')+'</span></span>'
    +escalera(z,r,P,false)+'<span class="an-zp"><b>'+(nx==null?'Nivel máximo':(r.L?'Siguiente peldaño: ':'Primer peldaño: ')+nf(nx,1)+' min')+'</b>'+pill(it[0],it[1])+'<i class="an-ch" aria-hidden="true">›</i></span>'
    +(r.fl?'<span class="an-wr">⚠ Una sesión seguida sin cumplir: otra más y baja un escalón.</span>':'')+'</button>'}).join('')}
function criterios(z,s,P){
 const c=s.c,fila=(ok,nom,lim,val)=>'<div class="an-cr an-'+(ok==null?'nm':ok?'si':'ko')+'"><i aria-hidden="true">'+(ok==null?'–':ok?'✓':'✗')+'</i><span><b>'+nom+'</b><small>'+lim+'</small></span><em>'+val+'<small>'+(ok==null?'sin medir':ok?'cumple':'no cumple')+'</small></em></div>';
 const f=(k,nom,lim,val)=>fila(c[k]?c[k].ok:null,nom,lim,c[k]?val(c[k].v):'—');
 let h=f('cum','Cumplimiento del TSS','Límite: al menos '+nf(P.cumMin,1)+' %'+(P.cumMax?' y como máximo '+nf(P.cumMax,1)+' %':''),v=>vl(v,P.cumMin,0)+' %')
  +f('fade','Potencia, primer a último bloque','Límite: caída de '+nf(P.caida[z],2)+' % como máximo',v=>(v>0?'+':'')+vl(v,-P.caida[z],1)+' %');
 if(z<5)h+=f('drift','Deriva potencia:FC','Límite: '+nf(P.deriva,2)+' % como máximo',v=>(v>0?'+':'')+vl(v,P.deriva,1)+' %')
  +f('dec','Desacople','Límite: menos del '+nf(P.dec,2)+' %',v=>vl(v,P.dec,2)+' %');
 return h+f('rpe','Esfuerzo percibido (RPE)','Límite: '+nf(P.rpe[z],1),v=>nf(v,1))}
function ejemploDe(z){const c=$('niveles')&&$('niveles').querySelector('.nl-z[data-z="'+z+'"] .nl-nx'),m=c&&/\((p\. ej\. [^)]+)\)/.exec(c.textContent);return m?m[1]:''}
const RESP={sube:'▲ Subió',consolida:'✓ Consolida',mantiene:'✗ No valida',falla:'✗ No valida',baja:'▼ Baja',inferior:'▬ Sin efecto',noeval:'– No evaluable'};
function nivDetalle(D,z){
 const{R,P}=D,r=R.zonas[z],l=P.lim[z],h=r.hist[r.hist.length-1],nx=r.next,ex=ejemploDe(z);
 let o='<button type="button" class="an-mas an-volver" data-an="zona" data-v="0"><span>‹ Todas las zonas</span></button>'
  +'<div class="an-zs" role="group" aria-label="Zona">'+ZN.map(k=>'<button type="button" data-an="zona" data-v="'+k+'" aria-pressed="'+(k===z)+'">Z'+k+'</button>').join('')+'</div>'
  +'<div class="card an-card"><div class="an-zt"><span><b>Z'+z+' · '+ZNOM[z]+'</b><small>'+l[0]+'–'+l[1]+' % del FTP</small></span><span class="an-der2"><b>'+(r.L?'Nivel '+r.L:'Sin nivel')+'</b><small>'+(nx==null?'Máximo':(r.L?'Siguiente: ':'Primero: ')+nf(nx,1)+' min')+'</small></span></div>'
  +escalera(z,r,P,true)+nota('Arriba, minutos de trabajo. Abajo, el nivel (✓ conseguido, ▲ siguiente).'+(ex&&nx!=null?' Para el siguiente, '+esc(ex)+'.':''))
  +(r.last?nota(esc(validado(r)+' · '+(r.last.n||'Salida')+' · '+Math.round(r.last.s.avg)+' % FTP')):'')
  +(r.fl?'<p class="an-wr">⚠ Una sesión seguida sin cumplir en este nivel; otra más y baja un escalón.</p>':'')+'</div>';
 if(!h)return o+'<div class="card an-card">'+card('Último intento',pill('nd','○ Sin datos'),nota('Ninguna salida de la temporada tiene bloques de esta zona que lleguen al nivel 1.'))+'</div>';
 const tit=h.s.ok===false?'Por qué no validó el '+dia(h.d):h.s.ok===true?'Cómo validó el '+dia(h.d):'Por qué no se pudo evaluar el '+dia(h.d);
 o+='<div class="card an-card">'+card(tit,'',nota(esc((h.n||'Salida')+' · '+Math.round(h.s.dose)+' min a '+Math.round(h.s.avg)+' % FTP · nivel de la sesión '+h.s.level))+criterios(z,h.s,P)
  +(h.s.ok===null?nota('Hacen falta al menos 2 criterios medidos.'):h.acc==='inferior'?nota('Por debajo de tu nivel actual: no cambia nada.'):''))+'</div>';
 return o+'<div class="card an-card">'+card('Tus intentos','',r.hist.slice(-3).reverse().map(x=>'<div class="an-in"><span class="an-f">'+esc(dia(x.d))+'</span><span class="an-nm">'+esc(x.n||'Salida')+'</span><span>'+Math.round(x.s.dose)+' min</span>'+pill(x.acc==='sube'||x.acc==='consolida'?'mejora':x.acc==='noeval'||x.acc==='inferior'?'nd':'retroceso',RESP[x.acc])+'</div>').join(''))+'</div>'}
function niveles(p6){
 const box=$('niveles');if(!box)return;
 const D=datosN();if(!D)return;
 p6.classList.toggle('an-nz',!!ZSEL);
 pon(p6,'anNiv','an-nv-box',ZSEL?nivDetalle(D,ZSEL):nivLista(D));
 pon(p6,'anNivC','an-nv-box','<button type="button" class="an-mas" data-an="como" aria-expanded="'+HOW+'"><span>Cómo se calcula y ajustes</span>'+chev+'</button>');
 p6.classList.toggle('an-o-how',HOW);
 [...box.querySelectorAll('.nl-z')].forEach(s=>s.classList.toggle('an-sel',+s.dataset.z===ZSEL))}

/* ---------- montaje ---------- */
const CACHE={};
function caja(p,id,cl){let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.className=cl;p.appendChild(e)}return e}
function pon(p,id,cl,html){const e=caja(p,id,cl);if(CACHE[id]!==html){CACHE[id]=html;e.innerHTML=html}}
const titulo=c=>{const h=c.querySelector('h2');return h?h.textContent.trim():''};
function marcar(host,mapa){if(!host)return;[...host.children].forEach(c=>{const t=titulo(c),m=mapa.find(x=>x[0].test(t));if(m&&!c.classList.contains(m[1]))c.classList.add(m[1])})}
function render(){
 const p3=$('p3'),p6=$('p6');
 if(p3){
  const P=safe(()=>window.AFFPROG&&AFFPROG.calcular(AFFPROG.gather(hoy())),null);
  p3.classList.add('an-on');
  marcar($('cyc'),[[/^Forma ·/,'an-kpi'],[/^Evolución de la forma/,'an-evo']]);
  pon(p3,'anRel','an-r an-hero',safe(()=>relieve(P),''));
  pon(p3,'anMas','an-r',abre('forma','CTL, ATL, TSB y gráfica de evolución'));
  pon(p3,'anProg','an-r card an-card',safe(()=>mejorando(P),''));
  pon(p3,'anPlan','an-r card an-card',safe(plan,''));
  pon(p3,'anZ2','an-r card an-card',safe(z2,''));
  Object.keys(OPEN).forEach(k=>p3.classList.toggle('an-o-'+k,OPEN[k]))}
 if(p6){
  p6.classList.add('an-on');
  marcar($('rend'),[[/^FTP vigente/,'an-old'],[/^Evolución del FTP/,'an-evftp'],[/^Curva de potencia/,'an-pc'],[/^Mejores potencias/,'an-mp'],[/^Sobre el 20/,'an-20'],[/^Mapa de capacidades/,'an-ca'],[/^Respuesta individual/,'an-resp']]);
  const du=$('duRoot');if(du)du.classList.add('an-dtab');
  marcar($('durR'),[[/^Durabilidad$/,'an-dfile'],[/^Factor de eficiencia/,'an-ef']]);
  pon(p6,'anCurva','an-r an-hero',safe(curva,''));
  pon(p6,'anCurvaB','an-r',abre('curva','Curva completa y temporada'));
  pon(p6,'anFtp','an-r card an-card',safe(ftp,''));
  pon(p6,'anDura','an-r card an-card',safe(dura,''));
  Object.keys(OPEN).forEach(k=>p6.classList.toggle('an-o-'+k,OPEN[k]));
  safe(()=>niveles(p6))}}
let pend=0;
function sched(){if(pend)return;pend=setTimeout(()=>{pend=0;safe(render)},60)}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-an]');if(!b)return;
 const a=b.dataset.an;
 if(a==='abre'){const k=b.dataset.k;OPEN[k]=!OPEN[k]}
 else if(a==='dur')SEL=+b.dataset.v;
 else if(a==='zona'){ZSEL=+b.dataset.v||null;render();safe(()=>$('p6').scrollIntoView({block:'start'}));return}
 else if(a==='como')HOW=!HOW;
 else if(a==='du')safe(()=>AFFDURA.elegir(b.dataset.k,+b.dataset.v));
 render()});
['pointerdown','pointermove'].forEach(n=>document.addEventListener(n,e=>safe(()=>toca(e))));
['p3','p6'].forEach(id=>{const p=$(id);if(p)new MutationObserver(sched).observe(p,{childList:true,subtree:true,characterData:true})});
['aff-view','aff-datos','aff-horas','aff-turnos','aff-niveles'].forEach(n=>document.addEventListener(n,sched));
window.addEventListener('load',sched);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sched()});
window.AFFANA={version:'v198',render};
render();
}catch(e){try{console.error('aff-analisis',e)}catch(x){}}})();
