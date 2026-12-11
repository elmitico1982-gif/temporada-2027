const $=id=>document.getElementById(id);
/* Inicio de temporada (v98). Sale de datos/config.json (el mismo que usa la Action de GitHub); se guarda en este dispositivo
   (aff-season-v1) y, si no hay nada guardado, se usa el 9 nov 2026. Todas las anclas de la web (curva CTL/ATL, semanas de
   fuerza, totales, filtros de carga) derivan de aquí. Si cambia, la web se recarga una vez al abrirse. */
const SEASON_DEF='2026-11-09';
let SEASON_SRC='default';
const SEASON0=(()=>{try{const v=JSON.parse(localStorage.getItem('aff-season-v1')||'null');if(v&&/^\d{4}-\d{2}-\d{2}$/.test(String(v.start))&&Number.isFinite(Date.parse(v.start))){SEASON_SRC='config';return v.start}}catch(e){}return SEASON_DEF})();
const S0U=Date.parse(SEASON0+'T00:00:00Z'),S0D=new Date(S0U),SY=S0D.getUTCFullYear(),SM=S0D.getUTCMonth();
const MES3=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],MESL=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const STN=SY+(SM>=6?1:0),TEMP_L='Temporada '+STN,TEMP_S='Temporada '+String(STN).slice(2);
window.AFFSEASON={def:SEASON_DEF,start:SEASON0};
// Helper global para los resúmenes: el adaptador de Intervals vive en otro IIFE.
function firstNum(o,keys){for(const k of keys){const raw=o&&o[k];if(raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(Number(raw)))return Number(raw)}return null}

var SI={bounce:['purple','var(--coral)','<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'],clock:['success','var(--success)','<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'],eye:['cyan','var(--emerald-light)','<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'],user:['magenta','var(--gold)','<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>']};
function stc(h,v,pill,pos,ic,extra){const q=SI[ic];return '<div class="glass-card stat-card'+''+'"><div class="stat-card-inner"><div class="stat-info"><h3>'+h+'</h3><div class="stat-value"'+(String(v).length>12?' style="font-size:22px"':'')+'>'+v+'</div>'+(extra||'')+(pill?'<span class="stat-change '+(pos===false?'negative':'positive')+'">'+pill+'</span>':'')+'</div><div class="stat-icon '+q[0]+'"><svg viewBox="0 0 24 24" fill="none" stroke="'+q[1]+'" stroke-width="2">'+q[2]+'</svg></div></div></div>'}
function ctlCards(){const n=FIT.ctl.length,j=Math.max(0,n-8),tsb=FIT.ctl.map((x,i)=>x-FIT.atl[i]),C=(2*Math.PI*39).toFixed(1),
 rg=(lab,val,col,arr)=>{const d=arr[n-1]-arr[j],up=Math.round(d*10)/10>=0;
  return '<div class="rgx"><b class="rl">'+lab+'</b><div class="donut-chart"><svg viewBox="0 0 100 100" role="img" aria-label="'+lab+'"><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" style="stroke:var(--bar)"/><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 50 50)" style="stroke:'+col+'"/><text x="50" y="51" text-anchor="middle" style="fill:var(--ink);font-size:18px;font-weight:700;letter-spacing:-.04em;font-family:\'Space Mono\',ui-monospace,monospace">'+val+'</text><text x="50" y="64" text-anchor="middle" style="fill:var(--mute);font-size:9px;font-family:inherit">pts</text></svg></div><span class="rc">'+(up?'▲ ':'▼ ')+f(Math.abs(d))+' vs 7 d</span></div>'};
 return '<div class="cta glass-card">'+rg('CTL',f(FIT.ctl[n-1]),'var(--emerald-light)',FIT.ctl)+rg('ATL',f(FIT.atl[n-1]),'var(--coral)',FIT.atl)+rg('TSB',sg(tsb[n-1]),'var(--gold)',tsb)+'</div>'}
function nextCard(x,ic){return stc('Siguiente prueba',x.days+' días','Prioridad '+x.p,true,ic,'<div style="font-weight:600;margin:0 0 2px">'+esc(x.n)+'</div><div class="mono" style="color:var(--mute);font-size:.72rem;margin-bottom:8px">'+x.d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})+' · '+(/pendiente/i.test(x.i)?'distancia y desnivel pendientes':esc(x.i))+'</div>')}

const f=(x,d=1)=>(Math.round(x*10**d)/10**d).toString().replace('.',',');
const hm=h=>{const m=Math.round(h*60);return Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
const r5=x=>Math.round(x*2)/2;
const S={h:3,r:60,temp:1,combo:'550+750',n:600,gels:'a',c1:'ch',c2:'ch',bags:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('avit')||'{}'))}catch(e){}
if(S.gels===1||S.gels===true)S.gels='a';if(S.gels===0||S.gels===false)S.gels='n';
const U={g30:{n:'Gel30',ch:30,na:100},g45:{n:'Gel45',ch:45,na:460},gua:{n:'Guayaba',ch:23,na:0}};window.AVCAT=U;

let DLS=null,LASTC=null,LASTCHK=null;
function pautaData(){
 const s=S,c=LASTC,gl={n:'Sin geles','30':'Solo Gel30','45':'Solo Gel45',a:'Gel30 y Gel45'},ct={ch:'Con CH y Evolytes',na:'Solo Evolytes',w:'Solo agua'},r1=x=>Math.round(x*10)/10,hoy=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 return{generada:hoy,
  parametros:{duracion_h:s.h,ch_objetivo_g_h:s.r,calor:['Fresco','Templado','Caluroso'][s.temp],liquido_ml_h:c.Lh,bidones_ml:s.combo,bidon_1:ct[s.c1],bidon_2:ct[s.c2],geles:gl[s.gels],bolsas:s.bags?'Con bolsas':'Sin bolsas',sodio_objetivo_mg_h:s.n,ratio_maltodextrina_fructosa:s.r>60?'1:0,8':'2:1',concentracion_maxima_g_100ml:10},
  resumen:{ch_total_g:r1(c.total),ch_objetivo_total_g:r1(c.T),ch_medio_g_h:r1(c.total/c.h),sodio_total_mg:Math.round(c.na),sodio_medio_mg_h:Math.round(c.na/c.h),liquido_total_ml:Math.round(c.liq),gel30:c.cnt.g30,gel45:c.cnt.g45,guayabas:c.cnt.gua,bolsas:c.nb,rellenos_de_agua:c.refills},
  horas:c.H.map((x,k)=>({hora:k+1,duracion_min:Math.round(x.len*60),solidos:{gel30:x.sol.g30,gel45:x.sol.g45,guayaba:x.sol.gua},bebida:x.ps.map(p=>({recipiente:cn(p.c),fraccion:fr(p.ml/p.c.vol),ml:Math.round(p.ml),preparar:p.st?(p.c.bag?'rellenar el bidón de '+p.c.cap+' ml con agua y disolver la bolsa '+p.c.bag:'rellenar con agua'):null})),ch_g:r1(x.ch),sodio_mg:Math.round(x.na),liquido_ml:Math.round(c.Lh*x.len)})),
  bidones:c.I.map(b=>({bidon:b.i+1,tamano_ml:b.cap,volumen_ml:Math.round(b.vol),contenido:ct[b.ty],maltodextrina_g:b.m,fructosa_g:b.f,evolytes_g:b.e,ch_g:r1(b.ch),sodio_mg:Math.round(b.na),ch_g_100ml:r1(b.ch/b.vol*100),evolytes_g_100ml:Math.round(b.e/b.vol*1000)/10})),
  bolsas:c.C.filter(x=>x.bag).map(x=>({bolsa:x.bag,maltodextrina_g:x.m,fructosa_g:x.f,evolytes_g:x.e,peso_g:r1(x.m+x.f+x.e),ch_g:r1(x.ch),sodio_mg:Math.round(x.na),disolver_a_las_h:r1(x.start),bidon_ml:x.cap,llenar_ml:Math.round(x.vol)})),
  comprobaciones:LASTCHK.map(q=>({comprobacion:q[0],correcto:!!q[1]}))}}
const nf=x=>typeof x==='number'?String(Math.round(x*100)/100).replace('.',','):x==null?'':String(x);
const solT=o=>[o.gel30&&o.gel30+'× Gel30',o.gel45&&o.gel45+'× Gel45',o.guayaba&&o.guayaba+'× Guayaba'].filter(Boolean).join(' + ')||'Ninguno';
const bebT=h=>h.bebida.map(p=>p.fraccion+' '+p.recipiente+' · '+p.ml+' ml'+(p.preparar?' (antes: '+p.preparar+')':'')).join(' + ');
function pautaMd(d){const P=d.parametros,R=d.resumen;let m=`# Pauta de avituallamiento\nGenerada el ${d.generada}\n\n## Parámetros\n- Duración: ${nf(P.duracion_h)} h\n- CH objetivo: ${P.ch_objetivo_g_h} g/h (${nf(R.ch_objetivo_total_g)} g en total)\n- Calor: ${P.calor} (${P.liquido_ml_h} ml/h)\n- Bidones: ${P.bidones_ml.replace('+',' + ')} ml · bidón 1: ${P.bidon_1} · bidón 2: ${P.bidon_2}\n- Geles: ${P.geles} · Bolsas: ${P.bolsas}\n- Sodio objetivo: ${P.sodio_objetivo_mg_h} mg/h\n- Ratio maltodextrina:fructosa ${P.ratio_maltodextrina_fructosa} · concentración máxima ${P.concentracion_maxima_g_100ml} g/100 ml\n\n## Resumen\n- CH total: ${nf(R.ch_total_g)} g (${nf(R.ch_medio_g_h)} g/h)\n- Sodio total: ${R.sodio_total_mg} mg (${R.sodio_medio_mg_h} mg/h)\n- Líquido total: ${R.liquido_total_ml} ml (${R.rellenos_de_agua} rellenos de agua)\n- Gel30: ${R.gel30} · Gel45: ${R.gel45} · Guayabas: ${R.guayabas} · Bolsas: ${R.bolsas}\n\n## Qué tomar cada hora\n`;
 d.horas.forEach(h=>{m+=`\n### Hora ${h.hora}${h.duracion_min<60?' ('+h.duracion_min+' min)':''}\n- Sólidos: ${solT(h.solidos)}\n- Bebida: ${bebT(h)}\n- CH: ${nf(h.ch_g)} g · Sodio: ${h.sodio_mg} mg · Líquido: ${h.liquido_ml} ml\n`});
 m+='\n## Bidones de salida\n';d.bidones.forEach(b=>{m+=`\n### Bidón ${b.bidon} · ${b.volumen_ml} ml (${b.contenido})\n`+(b.contenido==='Solo agua'?'- Solo agua\n':(b.contenido==='Con CH y Evolytes'?`- Maltodextrina: ${nf(b.maltodextrina_g)} g\n- Fructosa: ${nf(b.fructosa_g)} g\n`:'')+`- Evolytes HSN: ${nf(b.evolytes_g)} g (${nf(b.evolytes_g_100ml)} g/100 ml)\n`+(b.contenido==='Con CH y Evolytes'?`- Carbohidratos: ${nf(b.ch_g)} g (${nf(b.ch_g_100ml)} g/100 ml)\n`:'')+`- Sodio: ${b.sodio_mg} mg\n`)});
 if(d.bolsas.length){m+='\n## Bolsas de reserva\n\n| Bolsa | Maltodextrina (g) | Fructosa (g) | Evolytes (g) | Peso (g) | CH (g) | Sodio (mg) | Disolver |\n|---|---|---|---|---|---|---|---|\n';d.bolsas.forEach(b=>{m+=`| ${b.bolsa} | ${nf(b.maltodextrina_g)} | ${nf(b.fructosa_g)} | ${nf(b.evolytes_g)} | ${nf(b.peso_g)} | ${nf(b.ch_g)} | ${b.sodio_mg} | ≈ ${nf(b.disolver_a_las_h)} h, bidón de ${b.bidon_ml} ml (llenar ${b.llenar_ml} ml) |\n`})}
 m+='\n## Comprobaciones\n';d.comprobaciones.forEach(q=>{m+=`- ${q.correcto?'✓':'✗'} ${q.comprobacion}\n`});return m}
function pautaCsv(d){const q=x=>{const s=nf(x);return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},R=[],a=(...r)=>R.push(r.map(q).join(';')),P=d.parametros,S2=d.resumen;
 a('Pauta de avituallamiento','Generada el '+d.generada);a();a('PARÁMETROS');
 [['Duración (h)',P.duracion_h],['CH objetivo (g/h)',P.ch_objetivo_g_h],['Calor',P.calor],['Líquido (ml/h)',P.liquido_ml_h],['Bidones (ml)',P.bidones_ml],['Bidón 1',P.bidon_1],['Bidón 2',P.bidon_2],['Geles',P.geles],['Bolsas',P.bolsas],['Sodio objetivo (mg/h)',P.sodio_objetivo_mg_h],['Ratio maltodextrina:fructosa',P.ratio_maltodextrina_fructosa],['Concentración máxima CH (g/100 ml)',P.concentracion_maxima_g_100ml]].forEach(r=>a(...r));
 a();a('RESUMEN');[['CH total (g)',S2.ch_total_g],['CH objetivo total (g)',S2.ch_objetivo_total_g],['CH medio (g/h)',S2.ch_medio_g_h],['Sodio total (mg)',S2.sodio_total_mg],['Sodio medio (mg/h)',S2.sodio_medio_mg_h],['Líquido total (ml)',S2.liquido_total_ml],['Gel30',S2.gel30],['Gel45',S2.gel45],['Guayabas',S2.guayabas],['Bolsas',S2.bolsas],['Rellenos de agua',S2.rellenos_de_agua]].forEach(r=>a(...r));
 a();a('HORA A HORA');a('Hora','Duración (min)','Sólidos','Bebida','CH (g)','Sodio (mg)','Líquido (ml)');d.horas.forEach(h=>a(h.hora,h.duracion_min,solT(h.solidos),bebT(h),h.ch_g,h.sodio_mg,h.liquido_ml));
 a();a('BIDONES DE SALIDA');a('Bidón','Tamaño (ml)','Volumen (ml)','Contenido','Maltodextrina (g)','Fructosa (g)','Evolytes (g)','CH (g)','Sodio (mg)','CH (g/100 ml)','Evolytes (g/100 ml)');d.bidones.forEach(b=>a(b.bidon,b.tamano_ml,b.volumen_ml,b.contenido,b.maltodextrina_g,b.fructosa_g,b.evolytes_g,b.ch_g,b.sodio_mg,b.ch_g_100ml,b.evolytes_g_100ml));
 if(d.bolsas.length){a();a('BOLSAS DE RESERVA');a('Bolsa','Maltodextrina (g)','Fructosa (g)','Evolytes (g)','Peso (g)','CH (g)','Sodio (mg)','Disolver a las (h)','Bidón (ml)','Llenar (ml)');d.bolsas.forEach(b=>a(b.bolsa,b.maltodextrina_g,b.fructosa_g,b.evolytes_g,b.peso_g,b.ch_g,b.sodio_mg,b.disolver_a_las_h,b.bidon_ml,b.llenar_ml))}
 a();a('COMPROBACIONES');d.comprobaciones.forEach(c=>a(c.comprobacion,c.correcto?'Correcto':'Revisar'));return '\ufeff'+R.join('\r\n')}
async function exportar(fmt){
 const m=$('expm');if(!DLS||!LASTC)return;
 const d=pautaData(),nm=`pauta_${String(S.h).replace('.','_')}h_${S.r}gh_${d.generada}`,data=fmt==='md'?pautaMd(d):fmt==='csv'?pautaCsv(d):JSON.stringify(d,null,2);
 try{await DLS.save({filename:nm+'.'+fmt,data});if(m)m.textContent='Archivo preparado: '+nm+'.'+fmt}
 catch(e){if(m)m.textContent=e&&e.code==='declined'?'Descarga cancelada.':e&&e.code==='host_unavailable'?'Este dispositivo no puede guardar archivos: ábrelo en un navegador.':'No se ha podido guardar el archivo.'}}
function calc(s){
 const h=s.h,T=s.r*h,caps=s.combo.split('+').map(Number),minCap=Math.min(...caps),ty=[s.c1||'ch',s.c2||'ch'],GN=s.gels!=='n',MAXC=10;
 const ratio=s.r>60?0.8:0.5,Lh=[500,650,800][s.temp],liq=Lh*h,share=GN?0.5:0.7;
 const C=[];let rem=liq,i=0;
 while(rem>0.5){const cap=caps[i%2],vol=Math.min(cap,rem);C.push({i,cap,vol,ty:i<2?ty[i]:'w',start:(liq-rem)/Lh,ch:0,na:0,bag:0,e:0,m:0,f:0});rem-=vol;i++}
 const I=C.slice(0,2),R=C.slice(2),VC=I.filter(c=>c.ty==='ch').reduce((a,c)=>a+c.vol,0),VN=I.filter(c=>c.ty!=='w').reduce((a,c)=>a+c.vol,0);
 const bT=Math.min(VC*MAXC/100-(VC?1:0),(GN?0.55:0.7)*T);
 I.forEach(c=>{if(c.ty!=='ch')return;const ch=bT*c.vol/VC;c.m=r5(ch/(0.95+ratio));c.f=r5(c.m*ratio);c.ch=c.m*.95+c.f});
 const B=I.reduce((a,c)=>a+c.ch,0);let nb=0,bag=null;
 if(s.bags&&R.length){
  const bc=Math.min(55,MAXC/100*minCap-1);let m=r5(bc/(0.95+ratio)),fr=r5(m*ratio);
  while(m+fr+2.5>60)m-=0.5;
  bag={m,f:fr,e:2.5,w:m+fr+2.5,ch:m*.95+fr,na:356};
  const el=R.filter(c=>bag.ch/c.vol*100<=MAXC);
  nb=Math.min(4,el.length,Math.max(el.length?1:0,Math.round(Math.max(0,share*T-B)/bag.ch)));
  for(let j=0;j<nb;j++){const c=el[Math.floor(j*el.length/nb)];Object.assign(c,{bag:j+1,m:bag.m,f:bag.f,e:0,ch:bag.ch,na:0})}
 }
 const nbk=Math.ceil(h-1e-9),H=[];let ci=0,used=0;
 for(let k=0;k<nbk;k++){const len=Math.min(1,h-k);let need=Lh*len;const ps=[];
  while(need>0.5&&ci<C.length){const c=C[ci],take=Math.min(c.vol-used,need);ps.push({c,ml:take,st:used===0&&c.i>=2});used+=take;need-=take;if(c.vol-used<0.5){ci++;used=0}}
  H.push({len,ps})}
 let cum=0,tgt=0;
 H.forEach(x=>{x.dch=x.ps.reduce((a,p)=>a+p.ml/p.c.vol*p.c.ch,0);tgt+=Math.max(0,s.r*x.len-x.dch);let best=null;
  for(let a=0;a<=(s.gels==='a'||s.gels==='30'?3:0);a++)for(let b=0;b<=(s.gels==='a'||s.gels==='45'?2:0);b++)for(let g=0;g<=(GN?3:4);g++){
   const it=a+b+g;if(it>4)continue;const ch=a*30+b*45+g*23,sc=Math.abs(cum+ch-tgt)+1.5*it;
   if(!best||sc<best.sc)best={sc,g30:a,g45:b,gua:g,ch}}
  x.sol=best;cum+=best.ch;x.gna=best.g30*100+best.g45*460});
 const gelNa=H.reduce((a,x)=>a+x.gna,0);let need=Math.max(0,(s.n*h-gelNa)/142.4);
 const cand=C.filter(c=>c.bag||(c.i<2&&c.ty!=='w'));
 cand.forEach(c=>{const lim=(c.ty==='na'&&!c.bag?1:0.6)*c.vol/100;c.mx=Math.floor(Math.min(lim,c.bag?60-c.m-c.f:99)*2)/2;c.e=0});
 let act=cand.filter(c=>c.mx>0);
 for(let it=0;it<8&&need>0.05&&act.length;it++){const V=act.reduce((a,c)=>a+c.vol,0);let used=0;act.forEach(c=>{const g=Math.min(need*c.vol/V,c.mx-c.e);c.e+=g;used+=g});need-=used;act=act.filter(c=>c.mx-c.e>0.01)}
 cand.forEach(c=>{c.e=Math.min(r5(c.e),c.mx);c.na=c.e*142.4});
 H.forEach(x=>{x.dna=x.ps.reduce((a,p)=>a+p.ml/p.c.vol*p.c.na,0);x.ch=x.sol.ch+x.dch;x.na=x.gna+x.dna});
 return{h,T,caps,C,I,bag,nb,H,Lh,liq,total:H.reduce((a,x)=>a+x.ch,0),na:H.reduce((a,x)=>a+x.na,0),refills:R.length,
  cnt:{g30:H.reduce((a,x)=>a+x.sol.g30,0),g45:H.reduce((a,x)=>a+x.sol.g45,0),gua:H.reduce((a,x)=>a+x.sol.gua,0)}};
}
const fr=x=>{for(const[v,t]of[[1,'Todo el'],[.75,'¾ del'],[.667,'⅔ del'],[.5,'½'],[.333,'⅓ del'],[.25,'¼ del']])if(Math.abs(x-v)<.06)return t;return Math.round(x*100)+' % del'};
const cn=c=>c.bag?'bidón nuevo de '+c.cap+' ml (bolsa '+c.bag+')':c.i<2?'bidón '+(c.i+1)+(c.ty==='w'?' (agua)':c.ty==='na'?' (solo Evolytes)':''):'bidón de agua';

function render(){
 const s=S,c=calc(s);
 $('vh').textContent=hm(s.h);$('vr').textContent=s.r+' g/h';$('vn').textContent=s.n+' mg/h';
 const items=r=>[['g30',r.g30],['g45',r.g45],['gua',r.gua]].filter(x=>x[1]).map(x=>x[1]+'× '+U[x[0]].n).join(' + ');
 const hours=c.H.map((x,k)=>{
  const sol=items(x.sol),pre=p=>p.st?`<dd class="nt">Antes: ${p.c.bag?'rellena el bidón de '+p.c.cap+' ml con agua y disuelve la bolsa '+p.c.bag:'rellena con agua'}</dd>`:'';
  return `<div class="card"><b>Hora ${k+1}${x.len<1?' ('+Math.round(x.len*60)+' min)':''}</b><dl><dt>Sólidos</dt><dd>${sol||'Ninguno'}</dd>${x.ps.map(p=>`<dt>Bebida</dt><dd>${fr(p.ml/p.c.vol)} ${cn(p.c)} · ${f(p.ml,0)} ml</dd>${pre(p)}`).join('')}<dt>Carbohidratos</dt><dd>${f(x.ch,0)} g</dd><dt>Sodio</dt><dd>${f(x.na,0)} mg</dd><dt>Líquido</dt><dd>${f(c.Lh*x.len,0)} ml</dd></dl></div>`}).join('');
 const diff=c.total-c.T,pct=Math.abs(diff)/c.T*100;
 const bots=c.I.map(b=>`<div class="card"><b>Bidón ${b.i+1} · ${f(b.vol,0)} ml${b.ty==='w'?' · agua':b.ty==='na'?' · solo Evolytes':''}</b><dl>${b.ty==='w'?'<dt>Contenido</dt><dd>Solo agua</dd>':(b.ty==='ch'?`<dt>Maltodextrina</dt><dd>${f(b.m)} g</dd><dt>Fructosa</dt><dd>${f(b.f)} g</dd>`:'')+`<dt>Evolytes HSN</dt><dd>${f(b.e)} g · ${f(b.e/b.vol*100,2)} g/100 ml</dd>`+(b.ty==='ch'?`<dt>Carbohidratos</dt><dd>${f(b.ch,0)} g</dd>`:'')+`<dt>Sodio</dt><dd>${f(b.na,0)} mg</dd>`+(b.ty==='ch'?`<dt>Concentración</dt><dd>${f(b.ch/b.vol*100)} g/100 ml</dd>`:'')}</dl></div>`).join('');
 const bc=c.C.filter(x=>x.bag);let bagH='';
 if(s.bags){
  if(c.nb){
   bagH=`<h2>Bolsas de reserva</h2><div class="card scroll"><table><thead><tr><th>Bolsa</th><th class="n">Malto</th><th class="n">Fructosa</th><th class="n">Evolytes</th><th class="n">Peso</th><th class="n">CH</th><th class="n">Sodio</th><th>Disolver</th></tr></thead><tbody>`+
   bc.map(x=>`<tr><td>${x.bag}</td><td class="n">${f(x.m)} g</td><td class="n">${f(x.f)} g</td><td class="n">${f(x.e)} g</td><td class="n">${f(x.m+x.f+x.e)} g</td><td class="n">${f(x.ch,0)} g</td><td class="n">${f(x.na,0)} mg</td><td>≈ ${hm(x.start)} · bidón de ${x.cap} ml${x.vol<x.cap-1?' (llenar '+f(x.vol,0)+' ml)':''}</td></tr>`).join('')+
   `</tbody></table><p class="note">Cada bolsa va en un bidón rellenado con agua; en «Qué tomar cada hora» ves cuánto beber de cada uno.</p></div>`;
  }else bagH=`<div class="warnbox">En esta salida no hay rellenos de agua, así que no se pueden usar bolsas.</div>`;
 }
 const chk=[
  ['CH totales = suma de productos',true],
  ['Geles y guayaba en unidades completas',true],
  ['Bolsas ≤ 60 g y máximo 4',c.nb<=4&&c.C.filter(x=>x.bag).every(x=>x.m+x.f+x.e<=60)],
  ['Sodio ≥ 80 % del objetivo',c.na>=0.8*s.n*s.h],
  ['Evolytes ≤ 1 g/100 ml (solo) y ≤ 0,6 (con CH)',c.C.every(x=>!x.e||x.e/x.vol*100<=(x.ty==='na'&&!x.bag?1:0.6)+1e-9)],
  ['Bidones dentro de su capacidad',c.C.every(x=>x.vol<=x.cap+.01)],
  ['Concentración ≤ 10 g/100 ml',c.C.every(x=>!x.ch||x.ch/x.vol*100<=10)],
  ['CH real a ±5 % del objetivo',pct<=5]];
 LASTC=c;LASTCHK=chk;
 let warn='';
 if(s.r>60&&s.h<1.5)warn=`<div class="warnbox">Para sesiones cortas, ${s.r} g/h suele ser innecesario.</div>`;
 $('out').innerHTML=`
 <div class="hero"><div class="big">${f(c.total/c.h,0)}<span>g CH/h</span></div><div class="hint">${f(c.total,0)} g en total<br>objetivo ${f(c.T,0)} g (${diff>=0?'+':''}${f(diff,0)} g)</div></div>
 <div class="kpis">
  <div class="kpi"><small>Sodio total</small><b>${f(c.na,0)} mg</b><br><i>${f(c.na/c.h,0)} mg/h</i></div>
  <div class="kpi"><small>Líquido</small><b>${f(c.liq/1000)} L</b><br><i>${f(c.Lh,0)} ml/h · ${c.refills} relleno${c.refills===1?'':'s'}</i></div>
  <div class="kpi"><small>Geles</small><b>${s.gels==='n'?'Sin geles':[c.cnt.g30?c.cnt.g30+' Gel30':'',c.cnt.g45?c.cnt.g45+' Gel45':''].filter(Boolean).join(' · ')||'0 geles'}</b></div>
  <div class="kpi"><small>Guayaba</small><b>${c.cnt.gua} porción${c.cnt.gua===1?'':'es'}</b><br><i>${c.nb} bolsa${c.nb===1?'':'s'}</i></div>
 </div>${warn}
 <h2>Qué tomar cada hora</h2><div class="bt">${hours}<div class="card"><b>Total</b><dl><dt>Carbohidratos</dt><dd>${f(c.total,0)} g</dd><dt>Sodio</dt><dd>${f(c.na,0)} mg</dd><dt>Líquido</dt><dd>${f(c.liq,0)} ml</dd></dl></div></div>
 <p class="note">${s.gels==='n'?'Sin geles: la bebida aporta más carbohidratos y la guayaba completa el resto. ':''}Los sólidos de cada hora se ajustan a lo que aporta la bebida de esa hora.</p>
 <h2>Bidones de salida</h2><div class="bt">${bots}</div>
 <p class="note">Relleno posterior solo con agua${c.nb?', más las bolsas':''}. Ratio maltodextrina:fructosa ${s.r>60?'1:0,8':'2:1'}. Máximos: CH 10 g/100 ml; Evolytes 1 g/100 ml en un bidón solo con Evolytes y 0,6 g/100 ml si lleva CH.</p>
 ${bagH}
 <h2>Comprobaciones</h2><div class="chips">${chk.map(x=>`<span class="chip${x[1]?'':' w'}">${x[1]?'✓':'!'} ${x[0]}</span>`).join('')}</div>
 ${pct>5?'<div class="warnbox">Con los productos disponibles no se alcanza el objetivo exacto; es la alternativa más cercana.</div>':''}
 <p class="note">El sodio objetivo es una estimación ajustable: no hay medición de sudor.</p>
 `;
 try{localStorage.setItem('avit',JSON.stringify(S))}catch(e){}
}

function sync(){
 $('h').value=S.h;$('r').value=S.r;$('n').value=S.n;
 document.querySelectorAll('#temp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==S.temp));
 document.querySelectorAll('#gels button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.gels));['c1','c2'].forEach(k=>document.querySelectorAll('#'+k+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S[k])));document.querySelectorAll('#bags button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===+S.bags));
 document.querySelectorAll('#combo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==S.combo));
}
['h','r','n'].forEach(k=>$(k).addEventListener('input',e=>{S[k]=+e.target.value;render()}));
$('temp').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.temp=+b.dataset.v;sync();render()}});
[['gels',0],['c1',0],['c2',0],['bags',1]].forEach(([k,nm])=>$(k).addEventListener('click',e=>{const b=e.target.closest('button');if(b){S[k]=nm?+b.dataset.v:b.dataset.v;sync();render()}}));
$('combo').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.combo=b.dataset.v;sync();render()}});

let EV=[['Asturias Challenge Pravia','2027-05-15','112 km · 2.400 m','C'],['Asturias Challenge Ayer, etapa 1','2027-06-19','44 km · 990 m','B'],['Asturias Challenge Ayer, etapa 2','2027-06-20','106 km · 2.275 m','B'],['Asturias Challenge Somiedo','2027-07-10','93 km · 3.300 m','C'],
['Pirineos, etapa 1','2027-07-19','Pendiente','B'],['Pirineos, etapa 2','2027-07-20','Pendiente','A'],['Pirineos, etapa 3','2027-07-21','Pendiente','A'],['Pirineos, etapa 4','2027-07-22','Pendiente','B'],['Pirineos, etapa 5','2027-07-23','Pendiente','A'],['Pirineos, etapa 6','2027-07-24','Pendiente','A'],['Pirineos, etapa 7','2027-07-25','Pendiente','C']];

// MODELO DE COMPETICIONES · FASE 1
// Las etapas originales se mantienen como registros independientes.
// La agrupación y los datos globales se guardan por separado en UP.
const COMPETITIONS_DEFAULT = {
 'ayer-2027': {id:'ayer-2027',name:'Asturias Challenge Ayer',priority:'B',format:'multi',profile:'montana',durationHours:'',demands:[],notes:''},
 'pirineos-2027': {id:'pirineos-2027',name:'Pirineos',priority:'A',format:'multi',profile:'alta-montana',durationHours:'',demands:[],notes:''}
};
const COMPETITION_EVENT_LINKS_DEFAULT = {
 '2027-06-19|asturiaschallengeayeretapa1':'ayer-2027','2027-06-20|asturiaschallengeayeretapa2':'ayer-2027',
 '2027-07-19|pirineosetapa1':'pirineos-2027','2027-07-20|pirineosetapa2':'pirineos-2027','2027-07-21|pirineosetapa3':'pirineos-2027',
 '2027-07-22|pirineosetapa4':'pirineos-2027','2027-07-23|pirineosetapa5':'pirineos-2027','2027-07-24|pirineosetapa6':'pirineos-2027','2027-07-25|pirineosetapa7':'pirineos-2027'
};
/* Demandas por perfil, de MÁS a MENOS importancia. Se asignan automáticamente: ya no se introducen a mano. */
const PROFILE_DEMANDS={
 llano:[['resistencia-aerobica','Resistencia aeróbica'],['umbral-potencia','Threshold (Z5) y potencia'],['resistencia-muscular','Resistencia muscular']],
 rompepiernas:[['esfuerzos-repetidos','Esfuerzos repetidos'],['recuperacion','Recuperación'],['resistencia-fatiga','Resistencia a la fatiga']],
 montana:[['umbral-ftp','Zona Threshold (Z5)'],['w-kg','W/kg'],['resistencia-aerobica','Resistencia aeróbica']],
 'alta-montana':[['resistencia-prolongada','Resistencia prolongada'],['durabilidad','Durabilidad'],['umbral-eficiencia','Threshold (Z5) y eficiencia energética']]
};
const PROFILE_NAMES={llano:'Llano',rompepiernas:'Rompepiernas',montana:'Montaña','alta-montana':'Alta montaña','sin-definir':'Sin definir'};
function profileDemands(p){return PROFILE_DEMANDS[p]||[]}
function cleanProfile(p){p=String(p||'sin-definir');return PROFILE_NAMES[p]?p:'sin-definir'}
function competitionEventKey(e){return String(e[1])+'|'+String(e[0]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function initCompetitionModel(){
 const deleted=new Set(UP.deletedCompetitionIds||[]),defaults=Object.fromEntries(Object.entries(COMPETITIONS_DEFAULT).filter(([id])=>!deleted.has(id))),links=Object.fromEntries(Object.entries(COMPETITION_EVENT_LINKS_DEFAULT).filter(([,id])=>!deleted.has(id)));
 UP.competitions=Object.assign({},defaults,UP.competitions||{});
 UP.eventCompetition=Object.assign({},links,UP.eventCompetition||{});
 Object.keys(UP.competitions).forEach(id=>{const c=UP.competitions[id]||{};c.id=id;c.name=String(c.name||id);c.priority='ABC'.includes(c.priority)?c.priority:'C';c.format=c.format||'single';c.profile=cleanProfile(c.profile);c.durationHours=c.durationHours==null?'':String(c.durationHours);c.demands=profileDemands(c.profile).map(x=>x[0]);c.notes='';UP.competitions[id]=c;});
 // Mantener una segunda referencia estable a la competición dentro de los detalles de cada etapa.
 UP.eventDetails=UP.eventDetails||{};
 Object.entries(UP.eventCompetition).forEach(([key,id])=>{if(UP.competitions[id]){const d=UP.eventDetails[key]||{};UP.eventDetails[key]={...d,competitionId:id};if(UP.competitions[id].format!=='multi')UP.competitions[id].format='multi';}});
}
function eventCompetitionId(e){const key=competitionEventKey(e),detail=(UP.eventDetails||{})[key]||{};return (UP.eventCompetition&&UP.eventCompetition[key])||detail.competitionId||null;}
function eventCompetitionBlocks(){
 // Esta función vive en el primer script; getEvents() pertenece a un IIFE posterior y no es accesible aquí.
 // Leer directamente la fuente compartida de pruebas evita el ReferenceError durante el arranque.
 const source=Array.isArray(UP.ev)?UP.ev:(Array.isArray(EV)?EV:[]),hidden=new Set(UP.hiddenEventKeys||[]);
 const events=source.filter(e=>Array.isArray(e)&&e[0]&&/^\d{4}-\d{2}-\d{2}$/.test(e[1])&&!hidden.has(competitionEventKey(e))).sort((a,b)=>a[1].localeCompare(b[1])),groups={},out=[];
 events.forEach(e=>{const key=competitionEventKey(e),id=eventCompetitionId(e),meta=id&&UP.competitions&&UP.competitions[id];if(meta)(groups[id]=groups[id]||{meta,stages:[]}).stages.push(e);else{const singleId='event-'+key,detail=(UP.eventDetails||{})[key]||{},saved=(UP.competitions||{})[singleId]||{};out.push({id:singleId,meta:Object.assign({name:e[0],priority:e[3]||'C',format:'single',profile:cleanProfile(detail.profile),durationHours:detail.durationHours||'',demands:[],notes:''},saved),stages:[e]});}});
 Object.keys(groups).forEach(id=>out.push({id,meta:groups[id].meta,stages:groups[id].stages}));
 return out.map(b=>{b.stages.sort((a,c)=>a[1].localeCompare(c[1]));b.start=b.stages[0][1];b.end=b.stages[b.stages.length-1][1];b.priority=b.meta.priority||'C';b.name=b.meta.name||b.stages[0][0];return b;}).sort((a,b)=>a.start.localeCompare(b.start));
}
function competitionDateLabel(a,b){const f=d=>new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});return a===b?f(a):f(a)+' – '+f(b)}
function saveCompetitionMeta(id,patch){if(!UP.competitions)UP.competitions={};const old=UP.competitions[id]||{id,name:id,priority:'C',format:'single',profile:'sin-definir',durationHours:'',demands:[],notes:''};const linked=allEventRows().filter(e=>eventCompetitionId(e)===id),isCompetition=!String(id).startsWith('event-');const format=isCompetition&&(old.format==='multi'||linked.length>1)?'multi':(patch.format||old.format||'single');UP.competitions[id]=Object.assign({},old,patch,{id,format});UP.eventCompetition=UP.eventCompetition||{};UP.eventDetails=UP.eventDetails||{};linked.forEach(e=>{const key=competitionEventKey(e);UP.eventCompetition[key]=id;UP.eventDetails[key]={...(UP.eventDetails[key]||{}),competitionId:id};});saveUP();season();}
function allEventRows(){return (Array.isArray(UP.ev)?UP.ev:(Array.isArray(EV)?EV:EV0)).map(e=>e.slice());}
function saveEventRows(rows){UP.ev=rows;EV=rows;saveUP();}
function markManualEvent(e){UP.manualEventKeys=Array.isArray(UP.manualEventKeys)?UP.manualEventKeys:[];UP.hiddenEventKeys=(UP.hiddenEventKeys||[]).filter(k=>k!==competitionEventKey(e));const k=competitionEventKey(e);if(!UP.manualEventKeys.includes(k))UP.manualEventKeys.push(k);}
function mergeManualEvents(incoming){const rows=Array.isArray(incoming)?incoming.map(e=>e.slice()):[],keys=new Set(UP.manualEventKeys||[]),hidden=new Set(UP.hiddenEventKeys||[]),current=Array.isArray(UP.ev)?UP.ev:EV0;current.forEach(e=>{if(keys.has(competitionEventKey(e))&&!hidden.has(competitionEventKey(e))&&!rows.some(x=>competitionEventKey(x)===competitionEventKey(e)))rows.push(e.slice())});return rows.filter(e=>!hidden.has(competitionEventKey(e))).sort((a,b)=>a[1].localeCompare(b[1]));}
function eventDistance(km,ele){const a=km!==''&&Number.isFinite(Number(km))?Number(km).toLocaleString('es-ES',{maximumFractionDigits:1})+' km':null,b=ele!==''&&Number.isFinite(Number(ele))?Math.round(Number(ele)).toLocaleString('es-ES')+' m':null;return [a,b].filter(Boolean).join(' · ')||'Pendiente';}
function addSingleEvent(data){const rows=allEventRows(),e=[data.name,data.date,eventDistance(data.km,data.ele),data.priority];if(rows.some(x=>x[0]===e[0]&&x[1]===e[1]))throw new Error('Ya existe una prueba con ese nombre y fecha.');rows.push(e);rows.sort((a,b)=>a[1].localeCompare(b[1]));markManualEvent(e);saveEventRows(rows);UP.eventDetails=UP.eventDetails||{};UP.eventDetails[competitionEventKey(e)]={profile:data.profile,demands:data.demands, durationHours:data.durationHours,notes:data.notes};saveUP();season();}
function createCompetitionWithStages(data){
 const st=data.stages||[];if(!st.length)throw new Error('Añade al menos una etapa.');
 const id='comp-'+st.map(x=>x.date).sort()[0]+'-'+String(data.name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)+'-'+Math.random().toString(36).slice(2,6);
 const rows=allEventRows(),seen=new Set(),made=[];
 st.forEach((x,i)=>{const e=[x.name||data.name+' · etapa '+(i+1),x.date,eventDistance(x.km,x.ele),data.priority],k=competitionEventKey(e);
  if(seen.has(k)||rows.some(r=>r[0]===e[0]&&r[1]===e[1]))throw new Error('Ya existe una etapa con ese nombre y fecha: '+e[0]);seen.add(k);made.push({e,x})});
 UP.competitions=UP.competitions||{};UP.eventCompetition=UP.eventCompetition||{};UP.eventDetails=UP.eventDetails||{};
 UP.competitions[id]={id,name:data.name,priority:data.priority,format:'multi',profile:cleanProfile(data.profile),durationHours:'',demands:profileDemands(cleanProfile(data.profile)).map(x=>x[0]),notes:''};
 made.forEach(({e,x})=>{rows.push(e);markManualEvent(e);UP.eventCompetition[competitionEventKey(e)]=id;UP.eventDetails[competitionEventKey(e)]={durationHours:x.durationHours||'',competitionId:id}});
 rows.sort((a,b)=>a[1].localeCompare(b[1]));saveEventRows(rows);saveUP();season();
}
function stageRowHtml(){return '<div data-stage-row style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;border-top:1px solid var(--line);padding-top:8px;margin-top:8px"><label class="st-name">Nombre<input data-s="name"></label><label>Fecha<input type="date" data-s="date"></label><label>Duración prevista (h)<input type="number" min="0" step="0.25" data-s="dur"></label><label>Distancia (km)<input type="number" min="0" step="0.1" data-s="km"></label><label>Desnivel (m)<input type="number" min="0" step="1" data-s="ele"></label><button type="button" class="btn" data-del-row style="background:var(--coral);align-self:end">Quitar etapa</button></div>'}
function addCompetitionStage(id,data){const meta=UP.competitions&&UP.competitions[id];if(!meta)throw new Error('No se encuentra la competición.');const e=[data.name,data.date,eventDistance(data.km,data.ele),data.priority],rows=allEventRows();if(rows.some(x=>x[0]===e[0]&&x[1]===e[1]))throw new Error('Ya existe una prueba con ese nombre y fecha.');rows.push(e);rows.sort((a,b)=>a[1].localeCompare(b[1]));markManualEvent(e);saveEventRows(rows);UP.eventCompetition=UP.eventCompetition||{};UP.eventCompetition[competitionEventKey(e)]=id;UP.eventDetails=UP.eventDetails||{};UP.eventDetails[competitionEventKey(e)]={durationHours:data.durationHours||'',competitionId:id};saveUP();season();}
function updateEventRecord(oldKey,data){const rows=allEventRows(),i=rows.findIndex(e=>competitionEventKey(e)===oldKey);if(i<0)throw new Error('No se encuentra la etapa que quieres editar.');const old=rows[i],next=[data.name,data.date,eventDistance(data.km,data.ele),data.priority];if(rows.some((e,j)=>j!==i&&e[0]===next[0]&&e[1]===next[1]))throw new Error('Ya existe una prueba con ese nombre y fecha.');rows[i]=next;rows.sort((a,b)=>a[1].localeCompare(b[1]));const newKey=competitionEventKey(next);UP.eventCompetition=UP.eventCompetition||{};if(UP.eventCompetition[oldKey]){const linkedId=UP.eventCompetition[oldKey];UP.eventCompetition[newKey]=linkedId;if(newKey!==oldKey)delete UP.eventCompetition[oldKey];}else if(UP.competitions&&UP.competitions['event-'+oldKey]){UP.competitions['event-'+newKey]=Object.assign({},UP.competitions['event-'+oldKey],{id:'event-'+newKey});delete UP.competitions['event-'+oldKey];}UP.manualEventKeys=(UP.manualEventKeys||[]).map(k=>k===oldKey?newKey:k);UP.eventDetails=UP.eventDetails||{};const detail=UP.eventDetails[oldKey]||{},linkedCompetition=(UP.eventCompetition[newKey]||UP.eventCompetition[oldKey]||detail.competitionId||null);UP.eventDetails[newKey]={...detail,durationHours:data.durationHours,...(linkedCompetition?{competitionId:linkedCompetition}:{})};if(linkedCompetition){UP.eventCompetition[newKey]=linkedCompetition;if(newKey!==oldKey)delete UP.eventCompetition[oldKey];}if(newKey!==oldKey)delete UP.eventDetails[oldKey];markManualEvent(next);if(!UP.eventCompetition[newKey]&&UP.competitions&&UP.competitions['event-'+newKey])UP.competitions['event-'+newKey].priority=data.priority;saveEventRows(rows);saveUP();season();}
function deleteEventRecord(key){const rows=allEventRows(),e=rows.find(x=>competitionEventKey(x)===key);if(!e)return;const id=UP.eventCompetition&&UP.eventCompetition[key];saveEventRows(rows.filter(x=>competitionEventKey(x)!==key));if(UP.eventCompetition)delete UP.eventCompetition[key];if(UP.eventDetails)delete UP.eventDetails[key];if(UP.competitions)delete UP.competitions['event-'+key];UP.manualEventKeys=(UP.manualEventKeys||[]).filter(k=>k!==key);UP.hiddenEventKeys=UP.hiddenEventKeys||[];if(!UP.hiddenEventKeys.includes(key))UP.hiddenEventKeys.push(key);if(id&&!allEventRows().some(x=>UP.eventCompetition&&UP.eventCompetition[competitionEventKey(x)]===id)){delete UP.competitions[id];UP.deletedCompetitionIds=UP.deletedCompetitionIds||[];if(!UP.deletedCompetitionIds.includes(id))UP.deletedCompetitionIds.push(id);}saveUP();season();}
function deleteCompetition(id){const removed=allEventRows().filter(e=>UP.eventCompetition&&UP.eventCompetition[competitionEventKey(e)]===id),rows=allEventRows().filter(e=>!(UP.eventCompetition&&UP.eventCompetition[competitionEventKey(e)]===id));UP.hiddenEventKeys=UP.hiddenEventKeys||[];removed.forEach(e=>{const k=competitionEventKey(e);if(!UP.hiddenEventKeys.includes(k))UP.hiddenEventKeys.push(k);if(UP.eventDetails)delete UP.eventDetails[k];if(UP.manualEventKeys)UP.manualEventKeys=UP.manualEventKeys.filter(x=>x!==k)});Object.keys(UP.eventCompetition||{}).forEach(k=>{if(UP.eventCompetition[k]===id)delete UP.eventCompetition[k];});delete UP.competitions[id];UP.deletedCompetitionIds=UP.deletedCompetitionIds||[];if(!UP.deletedCompetitionIds.includes(id))UP.deletedCompetitionIds.push(id);saveEventRows(rows);saveUP();season();}
function formValue(root,key){return root.querySelector('[data-field="'+key+'"]')?.value??''}
function readEventForm(root){return{name:formValue(root,'stageName').trim(),date:formValue(root,'stageDate'),km:formValue(root,'stageKm'),ele:formValue(root,'stageEle'),priority:root.dataset.prio||'C',durationHours:formValue(root,'stageDuration')};}

const PN=['Avituallamiento','Pruebas','Temporada','Fuerza','Bienestar','Rendimiento','Calendario','Settings','Inicio','Nutrición','Comidas','Avituallamiento automático','Planificador'];
const TT=['Planifica cada salida.','Tu calendario de marchas.','Tu forma, semana a semana.','Cada serie cuenta.','Tu recuperación de un vistazo.','Tus mejores potencias.','Lo hecho y lo que viene.','FTP, archivos y estado de los datos.','Tu día de un vistazo.','Recalculador nutricional del día.','Tus comidas del día.','Plan según la estructura de tu salida.','Planifica la temporada y genera ciclos de 28 días adaptados a tus objetivos, disponibilidad y evolución.'];
function tab(n){[1,2,3,4,5,6,7,8,9,10,11,12,13].forEach(i=>{const p=$('p'+i),t=$('t'+i);if(p)p.classList.toggle('hidden',i!==n);if(t){t.setAttribute('aria-selected',i===n);t.classList.toggle('active',i===n)}});$('ps').textContent=TT[n-1];$('av').textContent=PN[n-1];$('sidebar').classList.remove('open');try{window.scrollTo(0,0)}catch(e){}if(n===3&&!$('ch'))cycles();if(n===7)cal();if(n===8)sett();if(n===9)ini();if(n===4)fz();if(n===11&&window.CMD)CMD.sync();if(n===13)cyclePlanner()}
for(let i=1;i<=13;i++)$('t'+i).onclick=()=>tab(i);
let FIT={ctl:[121.5,119.3,118.0,115.9,113.9,111.2,110.2,110.3,108.6,107.0,105.1,104.8,102.4,99.9,99.6,98.0,95.7,96.8,95.8],atl:[101.9,92.3,88.6,80.5,73.9,64.1,64.2,71.1,66.6,63.0,58.4,63.0,54.6,47.3,52.2,49.8,43.2,56.0,55.8]};
const FD0=S0U,di=s=>Math.round((Date.parse(s)-FD0)/864e5);
let FC=[['2026-11-27',95.8,55.8],['2026-11-29',95.1,61.6],['2026-12-06',92.2,74.8],['2026-12-13',92.1,84.2],['2026-12-20',85.3,60.1]].map(p=>({i:di(p[0]),c:p[1],a:p[2]}));
const sg=x=>(x>0?'+':'')+f(x);
const dd=(s,o)=>new Date(s+'T00:00:00').toLocaleDateString('es-ES',o);
function chart(){
 const W=360,L=30,R=8,n=FIT.ctl.length,N=Math.max(n,2);
 const x=i=>L+(W-L-R)*i/(N-1);
 const fcI=FC.map(p=>p.i);
 const pa=(vals,y,i0)=>vals.map((v,k)=>(k?'L':'M')+x(i0+k).toFixed(1)+' '+y(v).toFixed(1)).join('');
 const T=FIT.ctl.map((c,i)=>c-FIT.atl[i]);
 const mk=(H,series,zero,lab,step)=>{
  const all=series.flatMap(o=>o.v.concat(o.fc)),ymin=Math.floor(Math.min(...all,zero?0:1e9)/step)*step,ymax0=Math.ceil(Math.max(...all)/step)*step,ymax=ymax0>ymin?ymax0:ymin+step;
  const y=v=>8+(H-8-(lab?16:6))*(1-(v-ymin)/(ymax-ymin));
  let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" style="display:block;touch-action:pan-y">`;
  for(let t=ymin;t<=ymax;t+=step)s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(t)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${t}</text>`;
  if(zero)s+=`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke-dasharray="3 3" style="stroke:var(--mute)"/>`;
  if(lab)for(let d=0;d<N;d+=7)s+=`<text x="${x(d)+2}" y="${H-3}" font-size="9" style="fill:var(--mute)">${new Date(FD0+d*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})}</text>`;
  series.forEach(o=>{s+=`<path d="${pa(o.v,y,0)}" fill="none" stroke-width="1.8" stroke-linejoin="round" style="stroke:${o.c}"/><path d="${pa(o.fc,y,fcI[0])}" fill="none" stroke-width="1.8" stroke-dasharray="4 3" style="stroke:${o.c}"/>`});
  s+=`<line x1="${x(n-1)}" x2="${x(n-1)}" y1="0" y2="${H-(lab?16:6)}" stroke-dasharray="2 3" style="stroke:var(--mute)"/><line class="cur" x1="0" x2="0" y1="0" y2="${H}" style="stroke:var(--ink);opacity:0"/></svg>`;
  return s};
 $('ch').innerHTML=mk(160,[{c:'var(--acc)',v:FIT.ctl,fc:[]},{c:'var(--warn)',v:FIT.atl,fc:[]}],0,0,20)+mk(130,[{c:'var(--ink)',v:T,fc:[]}],1,1,20);
 const at=i=>{if(i<n||FC.length<2)return{c:FIT.ctl[Math.min(i,n-1)],a:FIT.atl[Math.min(i,n-1)],p:0};
  let k=0;while(k<FC.length-2&&i>FC[k+1].i)k++;const A=FC[k],B=FC[k+1],r=(i-A.i)/(B.i-A.i);return{c:A.c+(B.c-A.c)*r,a:A.a+(B.a-A.a)*r,p:1}};
 const mv=e=>{const s=e.currentTarget,r=s.getBoundingClientRect();let i=Math.round(((e.clientX-r.left)/r.width*W-L)/(W-L-R)*(N-1));i=Math.max(0,Math.min(N-1,i));
  document.querySelectorAll('#ch .cur').forEach(l=>{l.setAttribute('x1',x(i));l.setAttribute('x2',x(i));l.style.opacity=1});
  const v=at(i);$('ro').innerHTML=`<b>${new Date(FD0+i*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})}${v.p?' (previsto)':''}</b> · CTL ${f(v.c)} · ATL ${f(v.a)} · TSB ${sg(v.c-v.a)}`};
 document.querySelectorAll('#ch svg').forEach(s=>{s.addEventListener('pointermove',mv);s.addEventListener('pointerdown',mv)});
}
let RD=[['2026-11-11',40.40,5580,502,64],['2026-11-15',39.97,5288,457,65],['2026-11-16',67.09,9085,879,116],['2026-11-20',47.21,6072,649,93],['2026-11-23',51.51,6351,423,84],['2026-11-26',76.69,9795,916,140],['2026-11-27',39.34,5018,453,67]];
let OT=[['2026-11-10','F',3546],['2026-11-12','F',3046],['2026-11-13','C',8110],['2026-11-17','F',4140],['2026-11-18','C',4613],['2026-11-19','F',3063],['2026-11-24','F',3892],['2026-11-27','F',3147]];
function vol(){
 const sum=a=>a.reduce((s,r)=>({km:s.km+r[1],h:s.h+r[2]/3600,d:s.d+r[3],c:s.c+1}),{km:0,h:0,d:0,c:0});
 const U=Date.parse(DU),S0=S0U,days=(U-S0)/864e5+1,wks=days/7,T=sum(RD);
 const hOf=t=>OT.filter(r=>r[1]===t).reduce((s,r)=>s+r[2]/3600,0),hF=hOf('F'),hC=hOf('C'),hO=hOf('O'),hT=T.h+hF+hC+hO;
 const mi=d=>{const x=new Date(d+'T00:00:00');return (x.getFullYear()-SY)*12+x.getMonth()-SM};
 const lastRD=RD.reduce((m,r)=>r[0]>m?r[0]:m,''),NM=Math.max(9,lastRD?mi(lastRD)+1:0),MN=Array.from({length:NM},(_,i)=>MES3[(SM+i)%12]),M=MN.map((n,i)=>({n,i,...sum(RD.filter(r=>mi(r[0])===i))})),A=M.filter(m=>m.c>0);
 const mk=A.reduce((s,m)=>s+m.km,0)/(A.length||1),mh=A.reduce((s,m)=>s+m.h,0)/(A.length||1);
 const W=360,H=150,L=34,top=Math.max(100,Math.ceil(Math.max(...M.map(m=>m.km))*1.25/50)*50),bx=i=>L+(W-L-8)*(i+.5)/NM,y=v=>10+(H-30)*(1-v/top);
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">`;
 for(let i=0;i<=3;i++){const v=top*i/3;s+=`<line x1="${L}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(v)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${f(v,0)}</text>`}
 M.forEach((m,i)=>{s+=`<text x="${bx(i)}" y="${H-6}" text-anchor="middle" font-size="9.5" style="fill:var(--mute)">${m.n}</text>`;if(m.c)s+=`<rect x="${bx(i)-12}" y="${y(m.km)}" width="24" height="${y(0)-y(m.km)}" rx="3" style="fill:${i===M.map(q=>q.c>0).lastIndexOf(true)?'var(--hl)':'var(--bar)'}"/><text x="${bx(i)}" y="${y(m.km)-4}" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">${f(m.km,0)}</text>`});
 s+=`<line x1="${L}" x2="${W-8}" y1="${y(mk)}" y2="${y(mk)}" stroke-dasharray="4 3" style="stroke:var(--warn)"/></svg>`;
 const wr=[];for(let k=0;k<=Math.floor((U-S0)/(7*864e5));k++){const a=S0+k*7*864e5,b=a+6*864e5,r=sum(RD.filter(x=>{const t=Date.parse(x[0]);return t>=a&&t<=b}));wr.push(`<tr><td>S${k+1} · ${fmtD(a)}</td><td class="n">${f(r.km,0)}</td><td class="n">${f(r.h)}</td><td class="n">${f(r.d,0)}</td><td class="n">${r.c}</td></tr>`)}
 const kp=(l,v,i)=>`<div class="kpi"><small>${l}</small><b>${v}</b>${i?`<br><i>${i}</i>`:''}</div>`;
 const tot=`<h2>Totales de la temporada</h2><div class="kpis">${kp('Km totales',f(T.km,0)+' km','solo bici')}${kp('Horas totales',f(hT)+' h','bici, fuerza y caminatas')}${kp('Sesiones de bici',T.c)}${kp('Km por semana',f(T.km/wks,0)+' km')}${kp('Horas de bici por semana',f(T.h/wks)+' h')}${kp('Desnivel medio semanal',f(T.d/wks,0)+' m')}</div>
 <p class="note">Del ${fmtD(S0)} al ${fmtD(U)} (${days} días, ${f(wks)} semanas). Horas totales: bici ${f(T.h)} h, fuerza ${f(hF)} h y caminatas ${f(hC)} h${hO>0?' y otras '+f(hO)+' h':''}. Medias semanales: total dividido entre los días transcurridos.</p>`;
 const mid=`<h2>Media mensual</h2><div class="kpis">${kp('Km medios al mes',f(mk,0)+' km')}${kp('Horas de bici al mes',f(mh)+' h')}</div>
 <div class="card" style="margin-top:10px">${s}<p class="note">Km de bici por mes. Línea discontinua: media mensual (${f(mk,0)} km). ${S0D.getUTCDate()>1?MESL[SM]+' cuenta desde el '+S0D.getUTCDate()+' hasta el '+new Date(Date.UTC(SY,SM+1,0)).getUTCDate()+' como un mes completo.':''}</p>
 <div class="scroll"><table><thead><tr><th>Mes</th><th class="n">Km</th><th class="n">Horas</th><th class="n">Desnivel</th><th class="n">Sesiones</th></tr></thead><tbody>${M.filter(m=>m.c).reverse().map(m=>`<tr><td>${m.n}${m.i===0&&S0D.getUTCDate()>1?' (desde el '+S0D.getUTCDate()+')':''}</td><td class="n">${f(m.km,0)}</td><td class="n">${f(m.h)}</td><td class="n">${f(m.d,0)} m</td><td class="n">${m.c}</td></tr>`).join('')}</tbody></table></div></div>
 <h2>Por semanas</h2><div class="card scroll kp"><table><thead><tr><th>Semana</th><th class="n">Km</th><th class="n">Horas</th><th class="n">Desnivel</th><th class="n">Sesiones</th></tr></thead><tbody>${wr.reverse().join('')}</tbody></table><p class="note">Solo bici. La última semana incluye lo realizado hasta el ${fmtD(U)}.</p></div>`;return[tot,mid]}
function tssw(){
 const S0=S0U,U=Date.parse(DU),D7=7*864e5,K=Math.max(1,Math.floor((U-S0)/D7)+1),W=360,H=150,L=34;
 const V=Array.from({length:K},(_,k)=>Math.round(RD.filter(r=>{const q=Date.parse(r[0]);return q>=S0+k*D7&&q<S0+(k+1)*D7}).reduce((s,r)=>s+(r[4]||0),0)));
 const mx=Math.max(100,Math.ceil(Math.max(...V)*1.2/100)*100),st=(W-L-12)/K,x=i=>L+6+st*(i+.5),y=v=>10+(H-30)*(1-v/mx),bw=Math.min(34,st*.6),fs=K>12?8:10;
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">`;
 [0,1,2,3].forEach(i=>{const q=Math.round(mx*i/3);s+=`<line x1="${L}" x2="${W-6}" y1="${y(q)}" y2="${y(q)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(q)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${q}</text>`});
 V.forEach((v,i)=>{s+=`<rect x="${x(i)-bw/2}" y="${y(v)}" width="${bw}" height="${Math.max(0,y(0)-y(v))}" rx="4" style="fill:${i===K-1?'var(--hl)':'var(--bar)'}"/><text x="${x(i)}" y="${y(v)-5}" text-anchor="middle" font-size="${fs}" font-weight="700" style="fill:var(--ink)">${v}</text><text x="${x(i)}" y="${H-6}" text-anchor="middle" font-size="9.5" style="fill:var(--mute)">S${i+1}</text>`});
 return s+'</svg>'}
function cycles(){
 const n=FIT.ctl.length,c=FIT.ctl[n-1],a=FIT.atl[n-1],V=vol(),dl=fmtD(FD0+(n-1)*864e5),hh=(v,l,h)=>`<div class="hero"><div class="big">${v}<span>${l}</span></div><div class="hint">${h}</div></div>`;
 $('cyc').innerHTML=`<h2 style="margin-top:0">CTL, ATL y TSB · ${dl}</h2>${ctlCards()}
 <p class="note">Datos hasta el ${dl}. Última carga de archivo: ${FMTL(UP.upd.tem)}.</p>
 <h2>Evolución de la forma</h2><div class="card"><div id="ro" class="ro">Toca la gráfica para ver los valores de un día</div><div id="ch"></div>
 <div class="chips" style="margin-top:8px"><span class="chip">CTL</span><span class="chip w">ATL</span><span class="chip" style="background:var(--line);color:var(--ink)">TSB</span></div>
 <p class="note">Desde el ${fmtD(FD0)}.</p></div>
 <h2>TSS por semana</h2><div class="card">${tssw()}<p class="note">TSS de ciclismo realizado, por semanas de 7 días desde el ${fmtD(FD0)}. La última semana es parcial: incluye lo realizado hasta el ${fmtD(Date.parse(DU))}.</p></div>
 ${V[1]}${V[0]}`;
 chart()}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WS=S0U,DAY=864e5,fmtD=u=>new Date(u).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
function s0txt(){return fmtD(S0U)+' '+SY}
const TPL={A:['Sentadilla','Peso muerto rumano','Gemelo de pie','Press banca','Remo en máquina','Face pulls'],B:['Sentadilla búlgara','Hip thrust','Curl femoral','Gemelo sentado (sóleo)','Remo en máquina','Face pulls']};
const PRE=['Reactivación: movilidad, técnica y core, sin cargas','Reactivación reducida: 2×12-15 a RIR 4-5','2×8-10 a RIR 4','3×8-10 a RIR 3','3×6-8 a RIR 3','Sesión reducida: 2×8 a RIR 3-4'];
const X=(n,s,r,k,i)=>({n,s,r,k,i});
const BASE0={
w0A:{d:'2026-11-10',ex:[],note:'Sin cargas: movilidad, técnica y core.'},
w0B:{d:'2026-11-12',ex:[],note:'Primera prueba de peso muerto rumano con cargas bajas, sensación cómoda. Técnica, movilidad y core.'},
w1A:{d:'2026-11-17',ex:[X('Sentadilla',2,15,40,4),X('Peso muerto rumano',2,15,35,5),X('Gemelo de pie',2,12,30,4),X('Remo en máquina',2,12,35,5),X('Face pulls',2,15,15,3)],note:'Sin press banca.'},
w1B:{d:'2026-11-19',ex:[X('Sentadilla búlgara',2,10,20,4),X('Hip thrust',2,15,30,5),X('Curl femoral',2,12,30,5),X('Gemelo sentado (sóleo)',2,12,60,5),X('Remo en máquina',2,12,35,5),X('Face pulls',2,15,15,4)],note:'Búlgara: kg por pierna.'},
w2A:{d:'2026-11-24',ex:[X('Sentadilla',2,10,45,4),X('Peso muerto rumano',2,10,35,4),X('Gemelo de pie',2,10,40,4),X('Press banca',2,8,35,1),X('Remo en máquina',2,10,40,3),X('Face pulls',2,10,16,4)],note:''},
w2B:{d:'2026-11-27',ex:[X('Sentadilla búlgara',2,10,24,4),X('Hip thrust',2,10,34,4),X('Curl femoral',2,10,38,4),X('Gemelo sentado (sóleo)',2,10,65,4),X('Remo en máquina',2,10,40,4),X('Face pulls',2,10,16,4)],note:'Búlgara: kg por pierna.'}};
const BASE=SEASON0===SEASON_DEF?BASE0:{};
let LG=JSON.parse(JSON.stringify(BASE)),DOC=null,tmr=null,FZ={k:0,m:'k',x:''};
const tdy=new Date(),CUR=Math.max(0,Math.floor((Date.UTC(tdy.getFullYear(),tdy.getMonth(),tdy.getDate())-WS)/(7*DAY)));FZ.k=CUR;
let hadLocal=false;
try{const s=JSON.parse(localStorage.getItem('fz2')||'null');if(s){LG=Object.assign({},BASE,s);hadLocal=true}}catch(e){}
const num=v=>typeof v==='number'&&isFinite(v);
const getS=(k,l)=>LG['w'+k+l]||{d:'',ex:TPL[l].map(n=>X(n,'','','','')),note:''};
const ens=(k,l)=>{const key='w'+k+l;if(!LG[key])LG[key]=getS(k,l);return LG[key]};
const ss=t=>{['sv','svs'].forEach(i=>{const e=$(i);if(e)e.textContent=t})};
window.FZAPI={log:()=>LG,ws:WS,tpl:TPL};
let RXW=null;
const tIso=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
function save(){
 try{localStorage.setItem('fz2',JSON.stringify(LG));localStorage.setItem('lts',String(Date.now()))}catch(e){}
 try{document.dispatchEvent(new Event('fz-log'))}catch(e){}
 clearTimeout(tmr);tmr=setTimeout(()=>{if(DOC){let doc;try{doc=JSON.parse(JSON.stringify({log:LG,ftp:FREG,upl:UP,updated:Date.now()}))}catch(e){ss('No se pudo preparar el guardado en la cuenta');return}DOC.set(doc).then(()=>ss('Guardado en tu cuenta')).catch(er=>ss('No se pudo guardar en la cuenta ('+((er&&er.message)||'error')+'); queda en este dispositivo'))}},700)}
function perWeek(nm){
 const o={};
 Object.keys(LG).forEach(key=>{const m=/^w(\d+)[AB]$/.exec(key);if(!m)return;const k=+m[1];
  LG[key].ex.forEach(e=>{if(e.n!==nm||!num(e.k)||!num(e.s)||!num(e.r))return;const w=o[k]||(o[k]={kg:0,vol:0,t:[]});
   w.kg=Math.max(w.kg,e.k);w.vol+=e.s*e.r*e.k;w.t.push(`${e.s}×${e.r} @${f(e.k)}${num(e.i)?' · RIR '+e.i:''}`)})});
 return o}
function names(){const s=new Set();Object.values(LG).forEach(x=>x.ex.forEach(e=>{if(e.n&&[e.s,e.r,e.k].every(num))s.add(e.n)}));
 const all=[...TPL.A,...TPL.B],u=[...new Set(all)].filter(n=>s.has(n));[...s].forEach(n=>{if(!u.includes(n))u.push(n)});return u}
function evo(){
 const ns=names(),sel=$('exs');
 if(!ns.length){$('evo').innerHTML='<p class="note">Aún no hay series con peso registradas.</p>';return}
 if(!ns.includes(FZ.x))FZ.x=ns[0];
 sel.innerHTML=ns.map(n=>`<option${n===FZ.x?' selected':''}>${esc(n)}</option>`).join('');
 const o=perWeek(FZ.x),ks=Object.keys(o).map(Number).sort((a,b)=>a-b),mx=Math.max(CUR,ks[ks.length-1]||0,3);
 const val=k=>FZ.m==='k'?o[k].kg:o[k].vol,top=Math.max(...ks.map(val),1)*1.18;
 const W=360,H=150,L=34,Rr=10,x=k=>L+(W-L-Rr)*k/mx,y=v=>10+(H-30)*(1-v/top);
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">`;
 for(let i=0;i<=3;i++){const v=top*i/3;s+=`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(v)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${f(v,0)}</text>`}
 for(let k=0;k<=mx;k++)s+=`<text x="${x(k)}" y="${H-6}" text-anchor="middle" font-size="9" style="fill:${k===CUR?'var(--acc)':'var(--mute)'}">S${k+1}</text>`;
 s+=`<path d="${ks.map((k,i)=>(i?'L':'M')+x(k).toFixed(1)+' '+y(val(k)).toFixed(1)).join('')}" fill="none" stroke-width="2" style="stroke:var(--acc)"/>`;
 ks.forEach(k=>s+=`<circle cx="${x(k)}" cy="${y(val(k))}" r="3.5" style="fill:var(--acc)"/><text x="${x(k)}" y="${y(val(k))-8}" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">${f(val(k),0)}</text>`);
 $('evo').innerHTML=s+'</svg><div class="scroll"><table><tbody>'+ks.slice().reverse().map(k=>`<tr><td>S${k+1} · ${fmtD(WS+k*7*DAY)}</td><td>${o[k].t.join(' / ')}</td></tr>`).join('')+'</tbody></table></div>';
 // resumen semanal
 const rs={};Object.keys(LG).forEach(key=>{const m=/^w(\d+)[AB]$/.exec(key);if(!m)return;const k=+m[1];LG[key].ex.forEach(e=>{if(![e.s,e.r,e.k].every(num))return;const w=rs[k]||(rs[k]={s:0,v:0,ri:0,rn:0});w.s+=e.s;w.v+=e.s*e.r*e.k;if(num(e.i)){w.ri+=e.i*e.s;w.rn+=e.s}})});
 $('res').innerHTML=Object.keys(rs).map(Number).sort((a,b)=>b-a).map(k=>`<tr><td>S${k+1}</td><td class="n">${rs[k].s}</td><td class="n">${f(rs[k].v,0)}</td><td class="n">${rs[k].rn?f(rs[k].ri/rs[k].rn):'—'}</td></tr>`).join('')
}
function card(k,l){
 const s=getS(k,l),a=`data-k="${k}" data-l="${l}"`,plan=RXW&&RXW[l];
 return `<div class="card sc${l==='B'?' kp':''}"><div class="hh"><b>Sesión ${l}</b><input type="date" class="dt" aria-label="Fecha de la sesión ${l}" ${a} data-f="d" value="${esc(s.d||'')}"></div>
 ${plan?'':(RXW?'<p class="note" style="margin:0 0 6px">Esta sesión no está prevista en el plan de esta semana.</p>':'')}${s.ex.map((e,i)=>{const pr=plan&&plan.rows.find(r=>r.n===e.n),ph={s:pr?pr.s:'',r:pr?pr.rr:'',k:pr&&pr.k!=null?pr.k:'',i:pr?pr.rir:''};return `<div class="exr"><div class="exn"><b>${esc(e.n)}</b><button class="x" data-act="del" ${a} data-i="${i}" aria-label="Quitar ejercicio">×</button></div>${pr?`<div class="note" style="margin:4px 0 0"><b>Plan:</b> ${pr.s} × ${esc(pr.rr)} · ${esc(pr.kTxt)} · RIR ${esc(pr.rir)}<br><small>${pr.last?'Última: '+esc(pr.last)+'. ':''}${esc(pr.why.charAt(0).toUpperCase()+pr.why.slice(1))}</small></div>`:''}<div class="exg">${[['s','Series'],['r','Reps'],['k','Kg'],['i','RIR']].map(([fl,lb])=>`<label>${lb}<input type="number" inputmode="decimal" step="any" min="0" ${a} data-i="${i}" data-f="${fl}" value="${num(e[fl])?e[fl]:''}" placeholder="${esc(ph[fl])}"></label>`).join('')}</div></div>`}).join('')}
 <div class="add"><input list="exl" class="addn" aria-label="Añadir ejercicio" placeholder="Añadir ejercicio" ${a}><button data-act="add" ${a}>Añadir</button></div>
 <textarea rows="2" aria-label="Notas de la sesión" placeholder="Notas de la sesión" ${a} data-f="note">${esc(s.note||'')}</textarea></div>`}
function fz(){
 const k=FZ.k;try{RXW=(window.AFFP&&AFFP.strengthRxForWeek)?AFFP.strengthRxForWeek(k):null}catch(e){RXW=null}
 const a=fmtD(WS+k*7*DAY),b=fmtD(WS+(k*7+6)*DAY);
 $('fz').innerHTML=`<div class="wn"><button data-act="prev" aria-label="Semana anterior"${k<1?' disabled':''}>‹</button><div style="text-align:center"><b>Semana ${k+1}</b><br><small style="color:var(--mute)">${a} – ${b}${k===CUR?' · actual':''}</small></div><button data-act="next" aria-label="Semana siguiente">›</button></div>
 ${k!==CUR?'<p class="note" style="text-align:center;margin:-4px 0 10px"><a href="#" data-act="today">Ir a la semana actual</a></p>':''}
 <p class="note" style="margin:0 0 10px">Prescripción: ${RXW?esc((RXW.A||RXW.B).sum):PRE[k]?esc(PRE[k]):'pendiente de planificar (genera el ciclo en el Planificador)'}</p>
 ${card(k,'A')}${card(k,'B')}
 <datalist id="exl">${[...new Set([...TPL.A,...TPL.B])].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
 <p class="note" id="sv">${DOC?'Guardado en tu cuenta':'Se guarda en este dispositivo'}. En la sentadilla búlgara, el peso es por pierna.</p>
 <h2>Evolución por ejercicio</h2><div class="card"><select id="exs" aria-label="Ejercicio"></select>
 <div class="seg" id="mt" style="margin:10px 0"><button data-m="k" aria-pressed="${FZ.m==='k'}">Peso máximo (kg)</button><button data-m="v" aria-pressed="${FZ.m==='v'}">Volumen (kg)</button></div><div id="evo"></div></div>
 <div class="card scroll" style="display:none"><table><thead><tr><th>Semana</th><th class="n">Series</th><th class="n">Volumen kg</th><th class="n">RIR medio</th></tr></thead><tbody id="res"></tbody></table>
 <p class="note">Volumen = series × repeticiones × kg, sumado de todos los ejercicios.</p></div>`;
 $('exs').onchange=e=>{FZ.x=e.target.value;evo()};
 evo()}
$('fz').addEventListener('input',e=>{const t=e.target,fl=t.dataset.f;if(!fl)return;
 const s=ens(+t.dataset.k,t.dataset.l);
 if(t.dataset.i!==undefined){s.ex[+t.dataset.i][fl]=t.value===''?'':+t.value;if(!s.d){s.d=tIso();const di=$('fz').querySelector('.dt[data-k="'+t.dataset.k+'"][data-l="'+t.dataset.l+'"]');if(di)di.value=s.d}evo()}else s[fl]=t.value;
 save()});
$('fz').addEventListener('click',e=>{const t=e.target.closest('[data-act],[data-m]');if(!t)return;
 if(t.dataset.m){FZ.m=t.dataset.m;document.querySelectorAll('#mt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===FZ.m));evo();return}
 const act=t.dataset.act;e.preventDefault();
 if(act==='prev'){FZ.k=Math.max(0,FZ.k-1);fz()}else if(act==='next'){FZ.k++;fz()}else if(act==='today'){FZ.k=CUR;fz()}
 else if(act==='del'){const s=ens(+t.dataset.k,t.dataset.l);s.ex.splice(+t.dataset.i,1);save();fz()}
 else if(act==='add'){const inp=t.parentNode.querySelector('.addn'),n=inp.value.trim();if(!n)return;ens(+t.dataset.k,t.dataset.l).ex.push(X(n.slice(0,60),'','','',''));save();fz()}});
async function initStore(){
 try{
  if(!window.claude||!claude.use)return;
  const db=await claude.use('db'),user=await claude.use('user'),id=db&&user?await user.id():null;
  if(!id)return;
  DOC=db.collection('data/users/'+id).doc('fuerza');
  const s=await DOC.get(),d=s.exists?s.data():null;
  let lts=0;try{lts=+(localStorage.getItem('lts')||0)}catch(e){}
  const nw=!!d&&(d.updated||0)>=lts;
  if(d&&d.log&&nw){LG=Object.assign({},BASE,d.log);try{localStorage.setItem('fz2',JSON.stringify(LG))}catch(e){}try{document.dispatchEvent(new Event('fz-log'))}catch(e){}}
  else if(hadLocal||(d&&!nw))save();
  if(nw&&d&&Array.isArray(d.ftp)){FREG=d.ftp;try{localStorage.setItem('ftpreg',JSON.stringify(FREG))}catch(e){}rend()}
  if(nw&&d&&d.upl&&d.upl.upd){UP=d.upl;try{localStorage.setItem('upl',JSON.stringify(UP))}catch(e){}applyUP();refreshAll();updBars()}
  fz();
 }catch(e){DOC=null}
}

let BI={hrv:[50,56,42,43,56,57,41,43,45,37,47,39,57,61,65,70,35,58,46,35,37,51,40,48,34,37,62,57,54,40,42,54,44,48,60,52,41,44,58,35,57,46,52,47,44,39,39,54,42,52,null,59,51,62,49,55,34,58,56,51,60,41,59,53,62,65,71,41,56,49,null,51,54,null,null,48,52,null,59,48,null,52,null,50,null,43,58,65,49,null,54,58,45,49,null,null,42,51,54,32,40,43,45,41,41,null,46,52,null,null,47,52,null,null,48,51,54,35,null,46,48,48,null,43,46,56,60,57,32,49,47,41,62,43,null,null,51,67,44,null,null,null,57,52,67,63,52,48,55,53],rhr:[40,40,41,40,41,42,43,43,43,44,41,42,42,41,37,40,42,39,41,44,44,42,45,42,44,46,39,38,40,45,42,38,40,41,41,40,40,42,39,44,41,39,40,39,40,44,41,41,43,39,40,37,40,38,38,39,41,41,40,40,37,44,38,42,40,36,38,44,40,42,44,43,43,41,45,43,39,43,39,39,45,39,45,39,44,41,39,39,42,45,41,40,38,40,45,43,44,43,43,44,46,43,39,43,42,42,43,45,43,46,42,39,45,43,44,39,43,43,40,44,42,41,45,43,39,39,39,41,43,44,43,40,39,44,42,42,42,38,44,44,40,44,43,39,38,39,42,41,40,43],sl:[4.2,9.3,5.1,4.8,6.8,6.1,7.0,6.9,6.7,6.1,6.6,7.3,7.7,7.7,3.5,2.3,5.9,7.2,7.7,5.4,6.6,5.3,6.2,7.8,6.7,6.5,7.9,7.7,7.6,6.8,7.9,8.0,7.5,7.3,7.8,7.8,7.0,6.9,8.6,5.9,8.6,6.7,6.2,7.6,7.0,8.2,3.6,2.6,6.4,7.0,null,7.2,5.7,8.2,6.7,7.0,3.5,4.5,11.7,6.3,8.6,6.2,6.7,5.8,8.9,7.2,6.7,7.8,3.0,4.7,7.5,6.0,5.2,6.1,5.7,7.8,7.5,9.8,4.0,3.6,7.8,6.0,7.0,6.7,7.1,6.1,7.9,5.9,5.6,8.8,4.5,3.0,9.5,8.1,7.7,7.5,8.0,6.2,6.0,8.0,6.5,6.9,4.6,4.0,8.2,7.7,7.2,6.9,8.3,5.8,6.3,8.7,8.0,7.9,7.2,8.6,3.4,3.0,null,8.2,6.0,6.6,8.7,6.3,7.3,8.3,4.0,3.8,7.5,9.2,7.9,6.1,7.1,7.8,8.1,8.3,3.6,2.6,7.6,8.7,7.7,5.4,8.4,7.6,6.7,7.9,6.2,7.3,9.7,9.2],w:[null,67.9,null,null,null,null,null,null,null,null,null,null,null,null,null,70.099,null,null,null,null,null,null,null,null,null,null,null,69.62,68.879,null,68.19,68.239,68.459,68.48,68.169,67.98,68.23,67.98,null,null,null,null,null,67.18,67.589,null,null,null,null,null,null,null,null,null,68.3,67.94,null,null,null,null,67.12,null,null,null,null,68.11,null,null,null,67.33,null,null,null,null,null,67.129,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,65.61,null,null,null,null,null,null,69.16,null,68.989,68.489,null,null,null,null,null,null,null,null,69.51,null,null,null,null,null,null,null,69.5,null,null,null,69.2,null,null,null,null,null,null,69,68.5,68.5,68,68.6,68.5],ef:[300.0,300.0,300.0,299.0,299.0,299.0,298.0,298.0,298.0,298.0,298.0,298.0,298.0,298.0,297.0,297.0,297.0,296.0,296.0,296.0,296.0,296.0,296.0,296.0,296.0,296.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,295.0,294.0,294.0,294.0,294.0,294.0,294.0,293.0,293.0,293.0,293.0,293.0,292.0,292.0,292.0,291.0,291.0,291.0,290.0,290.0,290.0,290.0,289.0,289.0,289.0,288.0,288.0,288.0,291,291.0,290.0,290.0,290.0,290.0,290.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,289.0,288.0,288.0,288.0,288.0,287.0,287.0,287.0,286.0,286.0,286.0,286.0,285.0,285.0,285.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,284.0,283.0,283.0,283.0,283.0,283.0,283.0,282.0,282.0,282.0,282.0,282.0,282.0,281.0,281.0,281.0,280.0,280.0,280.0,280.0,279.0,279.0,279.0,278.0,278.0,278.0,278.0,277,277,277,277,276,276,276,275]};
const B0=Date.UTC(2026,6,1),bdl=i=>new Date(B0+i*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const avg=a=>{const v=a.filter(x=>x!=null);return v.length?v.reduce((p,c)=>p+c,0)/v.length:null};
const sd=a=>{const v=a.filter(x=>x!=null),m=avg(v);return v.length>2?Math.sqrt(v.reduce((p,c)=>p+(c-m)**2,0)/v.length):null};
const ma=(a,i,k)=>avg(a.slice(Math.max(0,i-k+1),i+1));
function lc(o){
 const W=360,L=32,R=8,n=o.vals.length,i0=o.i0,N=n-i0,H=o.H||130,x=i=>L+(W-L-R)*(i-i0)/Math.max(N-1,1),y=v=>8+(H-26)*(1-(v-o.ymin)/(o.ymax-o.ymin));
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">`;
 for(let t=o.ymin;t<=o.ymax+1e-9;t+=o.step)s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(t)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${f(t,0)}</text>`;
 if(o.band)s+=`<rect x="${L}" y="${y(o.band[1])}" width="${W-L-R}" height="${Math.max(0,y(o.band[0])-y(o.band[1]))}" style="fill:var(--accs)"/>`;
 if(o.ref)s+=`<line x1="${L}" x2="${W-R}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke-dasharray="4 3" style="stroke:var(--warn)"/>`;
 const st=Math.max(7,Math.round(N/6/7)*7);for(let i=i0;i<n;i+=st)s+=`<text x="${x(i)}" y="${H-4}" font-size="9" style="fill:var(--mute)">${bdl(i)}</text>`;
 const pth=a=>{let d='',up=0;for(let i=i0;i<n;i++){if(a[i]==null){up=0;continue}d+=(up?'L':'M')+x(i).toFixed(1)+' '+y(a[i]).toFixed(1);up=1}return d};
 if(o.bars){const bw=Math.max(1.5,(W-L-R)/N*.7);for(let i=i0;i<n;i++)if(o.vals[i]!=null)s+=`<rect x="${x(i)-bw/2}" y="${y(o.vals[i])}" width="${bw}" height="${Math.max(0,y(o.ymin)-y(o.vals[i]))}" style="fill:${o.vals[i]<o.ref?'var(--warn)':(i===n-1?'var(--hl)':'var(--bar)')};opacity:1"/>`}
 else{for(let i=i0;i<n;i++)if(o.vals[i]!=null)s+=`<circle cx="${x(i)}" cy="${y(o.vals[i])}" r="${o.line?0:1.8}" style="fill:${o.col};opacity:.45"/>`;if(o.line)s+=`<path d="${pth(o.vals)}" fill="none" stroke-width="2" style="stroke:${o.col}"/>`}
 if(o.ma)s+=`<path d="${pth(o.ma)}" fill="none" stroke-width="2" style="stroke:${o.col}"/>`;
 return s+'</svg>'}
const rng=(a,i0,p=0)=>{const v=a.slice(i0).filter(x=>x!=null);if(!v.length)return[0,1];return[Math.floor(Math.min(...v)-p),Math.ceil(Math.max(...v)+p)]};
let BR=28;
function interpCard(){try{
 const U=UP||{},today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const isoDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(String(d||''))?String(d):null;
 const shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
 const valid=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
 const num=v=>valid(v)?Number(v):null;
 const fmt=(v,dec=0)=>v==null?'—':Number(v).toLocaleString('es-ES',{minimumFractionDigits:dec,maximumFractionDigits:dec});
 const escA=v=>typeof esc==='function'?esc(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const diff=(a,b)=>a==null||b==null?null:a-b;
 const deltaLabel=(v,unit='',dec=1)=>v==null?'Sin comparación':(v>0?'+':'')+fmt(v,dec)+unit;
 const records=(Array.isArray(U.cal?.act)?U.cal.act:[]).filter(a=>isoDate(a.d));
 const actual=records.filter(a=>['bici','fuerza'].includes(String(a.ty||'').toLowerCase()));
 const ctlRows=(Array.isArray(U.tem?.ctl)?U.tem.ctl:[]).filter(r=>isoDate(r.d)).sort((a,b)=>a.d.localeCompare(b.d));
 const welRows=(Array.isArray(U.bie)?U.bie:[]).filter(r=>isoDate(r.d)).sort((a,b)=>a.d.localeCompare(b.d));
 const latestCtl=ctlRows.slice().reverse().find(r=>num(r.ctl)!=null||num(r.atl)!=null)||null;
 const ctlVal=latestCtl?num(latestCtl.ctl):null,atlVal=latestCtl?num(latestCtl.atl):null,tsb=ctlVal!=null&&atlVal!=null?ctlVal-atlVal:null;
 const ctlTrend=(days,key)=>{if(!latestCtl)return null;const from=shift(latestCtl.d,-(days-1));const arr=ctlRows.filter(r=>r.d>=from&&r.d<=latestCtl.d&&num(r[key])!=null);return arr.length>=2?{first:num(arr[0][key]),last:num(arr[arr.length-1][key]),change:num(arr[arr.length-1][key])-num(arr[0][key]),n:arr.length}:null};
 const recovery=(key)=>{let a=welRows.filter(r=>r.d>=shift(today,-6)&&r.d<=today).map(r=>num(r[key])).filter(v=>v!=null&&v>0),b=welRows.filter(r=>r.d>=shift(today,-34)&&r.d<=shift(today,-7)).map(r=>num(r[key])).filter(v=>v!=null&&v>0);if(key==='sl'){a=a.map(v=>v>24?v/3600:v);b=b.map(v=>v>24?v/3600:v)}return{a:avg(a),b:avg(b),na:a.length,nb:b.length,delta:diff(avg(a),avg(b)),av:a,bv:b}};
 const hrv=recovery('hrv'),rhr=recovery('rhr'),sleep=recovery('sl');
 const previous=(days)=>{const from=shift(today,-(days+6)),to=shift(today,-7);return actual.filter(a=>a.d>=from&&a.d<=to)};
 const prev28=previous(28),prev56=previous(56);
 const discipline=(arr,ty)=>arr.filter(a=>String(a.ty||'').toLowerCase()===ty);
 const loadStats=(arr)=>{const t=arr.filter(a=>num(a.tss)!=null),h=arr.filter(a=>num(a.s)!=null);return{tss:t.reduce((v,a)=>v+num(a.tss),0),tn:t.length,secs:h.reduce((v,a)=>v+num(a.s),0),hn:h.length,n:arr.length}};
 const recentBy=(ty)=>loadStats(discipline(actual.filter(a=>a.d>=shift(today,-6)&&a.d<=today),ty));
 const prevBy=(ty,days)=>{const a=discipline(days===28?prev28:prev56,ty),x=loadStats(a);return Object.assign(x,{weekly:x.tss/(days/7)})};
 const rel=(a,b)=>a==null||b==null||b===0?null:(a-b)/b*100;
 const bike7=recentBy('bici'),strength7=recentBy('fuerza'),bike28=prevBy('bici',28),bike56=prevBy('bici',56),strength28=prevBy('fuerza',28),strength56=prevBy('fuerza',56);
 const feelVals=(from,to)=>actual.filter(a=>a.d>=from&&a.d<=to&&num(a.fe)!=null).map(a=>num(a.fe));
 const feelNow=feelVals(shift(today,-6),today),feelBase=feelVals(shift(today,-34),shift(today,-7));
 const feelNowAvg=avg(feelNow),feelBaseAvg=avg(feelBase);
 const signals=[];
 const addSignal=(label,x,key,unit,dec)=>{if(x.na<3||x.nb<7||x.a==null||x.b==null)return;const e=AFFSIG.evalSignal(key,x.av,x.bv);if(!e)return;signals.push({label,adverse:e.adverse,favourable:e.favourable,delta:deltaLabel(e.delta,' '+unit,dec)})};
 addSignal('HRV',hrv,'hrv','ms',1);addSignal('FC reposo',rhr,'rhr','lpm',1);addSignal('Sueño',sleep,'sleep','h',1);
 if(feelNow.length>=3&&feelBase.length>=7&&feelNowAvg!=null&&feelBaseAvg!=null){const e=AFFSIG.evalSignal('feel',feelNow,feelBase);if(e)signals.push({label:'Sensación subjetiva',adverse:e.adverse,favourable:e.favourable,delta:deltaLabel(feelNowAvg-feelBaseAvg,' puntos',1)})}
 const adverseN=signals.filter(x=>x.adverse).length,favourableN=signals.filter(x=>x.favourable).length;
 const recoveryRead=signals.length<2?'Datos de recuperación insuficientes para una lectura conjunta.':adverseN>=2?'Varios indicadores personales de recuperación se han desplazado en dirección desfavorable frente a tu referencia reciente.':favourableN>=2?'La mayoría de los indicadores personales comparables se mantienen o evolucionan favorablemente.':adverseN===0&&favourableN===0?'Los indicadores comparables no muestran cambios relevantes frente a tu referencia reciente (dentro de tu variabilidad habitual).':'Las señales de recuperación son mixtas; no hay una dirección conjunta clara.';
 const ctl28=ctlTrend(28,'ctl'),atl7x=ctlTrend(7,'atl');
 const bikeLoadPct=rel(bike7.tn?bike7.tss:null,bike28.tn?bike28.weekly:null);
 const loadRead=bikeLoadPct==null?'No hay cobertura suficiente para comparar la carga ciclista reciente con las cuatro semanas previas.':`La carga ciclista de los últimos 7 días (${fmt(bike7.tss)} TSS) está ${bikeLoadPct>0?'por encima':bikeLoadPct<0?'por debajo':'al nivel de'} la media semanal de las 4 semanas anteriores (${fmt(bike28.weekly,1)} TSS/sem; ${bikeLoadPct>0?'+':''}${fmt(bikeLoadPct,0)}%).`;
 let integrated='La información disponible no permite establecer una tendencia conjunta clara; conviene interpretar por separado carga, forma y bienestar.';
 if(signals.length>=2&&adverseN>=2&&((bikeLoadPct!=null&&bikeLoadPct>0)||(tsb!=null&&tsb<0)))integrated='Hay una combinación de carga reciente relativamente alta y varias señales personales de recuperación desfavorables. Es un indicio para revisar la recuperación y la respuesta a las sesiones, no una orden automática de reducir o cancelar entrenamientos.';
 else if(ctl28&&ctl28.change>0&&signals.length>=2&&adverseN===0)integrated='El CTL muestra una tendencia ascendente y los indicadores personales disponibles no muestran un deterioro conjunto. Es compatible con una fase de desarrollo de la carga con recuperación aparentemente estable, aunque no demuestra por sí solo una adaptación positiva.';
 else if(ctl28&&ctl28.change<0&&signals.length>=2&&favourableN>=2)integrated='El CTL desciende mientras los indicadores personales comparables evolucionan favorablemente. Puede corresponder a una fase de menor carga o recuperación; no debe interpretarse automáticamente como pérdida de forma.';
 else if(signals.length>=2&&adverseN>=2)integrated='Se observan varias señales personales de recuperación desfavorables. La lectura debe contrastarse con la carga reciente, la sensación subjetiva y el contexto de sueño/turnos antes de extraer conclusiones.';
 const signalRows=signals.length?signals.map(x=>`<tr><td style="padding:8px 4px;overflow-wrap:anywhere">${x.label}</td><td style="padding:8px 4px;overflow-wrap:anywhere">${x.delta}</td><td style="padding:8px 4px;overflow-wrap:anywhere">${x.adverse?'Desfavorable':x.favourable?'Favorable':'Sin cambio relevante'}</td></tr>`).join(''):'<tr><td colspan="3">Sin suficientes registros comparables para generar señales conjuntas (mínimo 3 días recientes y 7 de referencia por métrica).</td></tr>';
 const trendText=ctl28?`CTL ${ctl28.change>0?'aumenta':ctl28.change<0?'desciende':'se mantiene'} ${fmt(Math.abs(ctl28.change),1)} puntos en los 28 días disponibles.`:'No hay suficientes registros de CTL para calcular una tendencia de 28 días.';
 const C=(2*Math.PI*39).toFixed(1),rg=(lab,val,unit,col,cap)=>'<div class="rgx"><b class="rl">'+lab+'</b><div class="donut-chart"><svg viewBox="0 0 100 100" role="img" aria-label="'+lab+'"><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" style="stroke:var(--bar)"/><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 50 50)" style="stroke:'+col+'"/><text x="50" y="51" text-anchor="middle" style="fill:var(--ink);font-size:18px;font-weight:700;letter-spacing:-.04em;font-family:\'Space Mono\',ui-monospace,monospace">'+val+'</text><text x="50" y="64" text-anchor="middle" style="fill:var(--mute);font-size:9px;font-family:inherit">'+unit+'</text></svg></div><span class="rc">'+cap+'</span></div>';
 const sgn=v=>v==null?'—':(v>0?'+':'')+fmt(v,1);
 const kpiRow='<div class="cta glass-card">'+rg('CTL 28 d',sgn(ctl28&&ctl28.change),'pts','var(--emerald-light)',ctl28?ctl28.n+' reg.':'Sin datos')+rg('ATL 7 d',sgn(atl7x&&atl7x.change),'pts','var(--coral)',atl7x?atl7x.n+' reg.':'Sin datos')+rg('Señales',signals.length?adverseN+'/'+signals.length:'—','desfav.','var(--gold)',signals.length?signals.length+' métricas':'Sin datos')+'</div>';
 return `<div class="card kp" style="margin-top:12px"><h2>Interpretación de carga, fatiga y adaptación</h2><p style="line-height:1.55">${escA(integrated)}</p>${kpiRow}<p class="note">${escA(trendText)} TSB actual: ${tsb==null?'sin datos':fmt(tsb,1)} (CTL − ATL). Un TSB positivo indica ATL inferior a CTL; uno negativo, ATL superior a CTL. No se aplica una zona universal de TSB ni se utiliza como criterio único.</p><p style="line-height:1.55">${escA(loadRead)}</p><p style="line-height:1.55">${escA(recoveryRead)}</p><table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:.82rem"><colgroup><col style="width:34%"><col style="width:30%"><col style="width:36%"></colgroup><thead><tr><th style="text-align:left;padding:8px 4px;white-space:normal;letter-spacing:0">Indicador</th><th style="text-align:left;padding:8px 4px;white-space:normal;letter-spacing:0">Cambio</th><th style="text-align:left;padding:8px 4px;white-space:normal;letter-spacing:0">Lectura</th></tr></thead><tbody>${signalRows}</tbody></table><p class="note">Cambio = media de los últimos 7 días frente a los 28 días inmediatamente anteriores (HRV, FC en reposo y sueño). Favorable/desfavorable se valora frente a tu propia referencia; «sin cambio relevante» indica variación dentro de tu variabilidad habitual. Para sensación subjetiva se usa la escala registrada en las actividades (1 = fuerte, 5 = débil). Solo se genera señal cuando hay al menos 3 registros recientes y 7 de referencia. Los resultados son tendencias, no diagnósticos.</p></div>`;
}catch(e){console.error('Interpretación',e);return''}}
function bien(){
 const n=BI.hrv.length,i0=BR?Math.max(0,n-BR):Math.max(0,Math.round((S0U-B0)/864e5)),hm=BI.hrv.map((_,i)=>ma(BI.hrv,i,7)),rm=BI.rhr.map((_,i)=>ma(BI.rhr,i,7)),sm=BI.sl.map((_,i)=>ma(BI.sl,i,7));
 const h7=avg(BI.hrv.slice(n-7)),hb=BI.hrv.slice(n-35,n-7),hB=avg(hb),hS=sd(hb),r7=avg(BI.rhr.slice(n-7)),rB=avg(BI.rhr.slice(n-35,n-7)),s7=avg(BI.sl.slice(n-7)),w=BI.w.filter(x=>x!=null),wl=w[w.length-1];
 const fl=[];{const eH=AFFSIG.evalSignal('hrv',BI.hrv.slice(n-7),hb),eR=AFFSIG.evalSignal('rhr',BI.rhr.slice(n-7),BI.rhr.slice(n-35,n-7)),eS=AFFSIG.evalSignal('sleep',BI.sl.slice(n-7),BI.sl.slice(n-35,n-7));if(eH&&eH.adverse)fl.push('HRV por debajo de tu rango habitual');if(eR&&eR.adverse)fl.push('FC en reposo elevada');if(eS&&eS.adverse)fl.push('sueño medio 1 h o más por debajo de tu media');}
 const est=fl.length===0?['Normal','']:fl.length===1?['Precaución',' w']:['Recuperación comprometida',' w'];
 const d=(v,b,u,inv)=>`<i>${v>b?'▲':'▼'} ${f(Math.abs(v-b))} ${u} vs. 4 sem. previas</i>`;
 $('bien').innerHTML=`<div class="sg">${stc('Estado',est[0],fl.length?fl.length+(fl.length>1?' alertas':' alerta'):'Sin alertas',fl.length===0,'user','<div class="mono" style="color:var(--mute);font-size:.72rem;margin-bottom:8px;line-height:1.5">'+(fl.length?fl.join('<br>'):'Sin señales de alerta en las métricas')+'</div>')}</div>
 <div class="kpis"><div class="kpi"><small>HRV (media 7 días)</small><b>${f(h7,0)} ms</b><br>${d(h7,hB,'ms')}</div><div class="kpi"><small>FC en reposo (7 días)</small><b>${f(r7,0)} lpm</b><br>${d(r7,rB,'lpm')}</div><div class="kpi"><small>Sueño (media 7 días)</small><b>${f(s7)} h</b><br><i>objetivo orientativo ≥ 7 h</i></div><div class="kpi"><small>Peso (último dato)</small><b>${f(wl)} kg</b><br><i>peso de referencia 65 kg</i></div></div>
 <div class="seg" id="br" style="margin:16px 0 4px">${[[28,'4 semanas'],[84,'12 semanas'],[0,TEMP_L]].map(r=>`<button data-r="${r[0]}" aria-pressed="${BR===r[0]}">${r[1]}</button>`).join('')}</div>
 <h2>HRV</h2><div class="card">${lc({vals:BI.hrv,ma:hm,col:'var(--acc)',i0,...(()=>{const r=rng(BI.hrv,i0,2);return{ymin:Math.floor(r[0]/10)*10,ymax:Math.ceil(r[1]/10)*10,step:10}})(),band:[hB-hS,hB+hS]})}<p class="note">Puntos: cada día. Línea: media de 7 días. Banda: rango habitual de las 4 semanas previas.</p></div>
 <h2>FC en reposo</h2><div class="card">${lc({vals:BI.rhr,ma:rm,col:'var(--warn)',i0,...(()=>{const r=rng(BI.rhr,i0,1);return{ymin:r[0],ymax:r[1],step:Math.max(1,Math.round((r[1]-r[0])/4))}})()})}</div>
 <h2>Sueño</h2><div class="card kp">${lc({vals:BI.sl,bars:1,ref:7,col:'var(--acc)',i0,ymin:4,ymax:11,step:1})}<p class="note">Línea discontinua: 7 h. En naranja, las noches por debajo.</p></div>
 <h2>Peso</h2><div class="card">${lc({vals:BI.w,line:1,col:'var(--ink)',i0,...(()=>{const r=rng(BI.w,i0,.5);return{ymin:r[0],ymax:r[1],step:1}})()})}<p class="note">Solo hay registros de peso en parte del periodo.</p></div>
 ${interpCard()}
 <p class="note">Indicador orientativo: compara tus últimos 7 días con las 4 semanas anteriores. No sustituye a las sensaciones ni decide por sí solo la sesión.</p>`;
 document.querySelectorAll('#br button').forEach(b=>b.onclick=()=>{BR=+b.dataset.r;bien()})}
let FREG=[{d:'2026-11-09',ftp:297,kg:69.5,t:'Perfil (sin test)'}];try{const q=localStorage.getItem('ftpreg');if(q!==null)FREG=JSON.parse(q)}catch(e){}
function fsave(){try{localStorage.setItem('ftpreg',JSON.stringify(FREG))}catch(e){}if(typeof save==='function')save()}
let PCV=null;
const durl=k=>k<60?k+' s':k===3600?'60 min':(k%60===0?k/60:Math.round(k/6)/10)+' min';
function pcurve(){
 const ks=[...new Set([...Object.keys(PC.t),...Object.keys(PC.u)].map(Number))].sort((a,b)=>a-b);if(!ks.length){PCV=null;return''}
 const W=360,H=200,L=36,R=20,v=[...ks.map(k=>PC.t[k]),...ks.map(k=>PC.u[k])].filter(q=>q!=null),st=Math.max(...v)-Math.min(...v)>450?200:100,y0=Math.max(0,Math.floor(Math.min(...v)/st)*st-st),y1=Math.ceil(Math.max(...v)/st)*st;
 const xs=k=>L+(W-L-R)*(Math.log(Math.min(3600,Math.max(5,k)))-Math.log(5))/(Math.log(3600)-Math.log(5)),y=q=>10+(H-34)*(1-(q-y0)/(y1-y0));PCV={ks,xs};
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" style="touch-action:pan-y">`;
 for(let q=y0;q<=y1;q+=st)s+=`<line x1="${L}" x2="${W-R}" y1="${y(q)}" y2="${y(q)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(q)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${q}</text>`;
 [[5,'5 s'],[15,'15 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']].forEach(([k,l])=>s+=`<text x="${xs(k)}" y="${H-8}" text-anchor="middle" font-size="9" style="fill:var(--mute)">${l}</text>`);
 [['u','var(--acc)'],['t','var(--ok)']].forEach(([q,c])=>{const P=ks.filter(k=>PC[q][k]!=null);if(!P.length)return;s+=`<path d="${P.map((k,i)=>(i?'L':'M')+xs(k).toFixed(1)+' '+y(PC[q][k]).toFixed(1)).join('')}" fill="none" stroke-width="2.4" stroke-linejoin="round" style="stroke:${c}"/>`+P.map(k=>`<circle cx="${xs(k)}" cy="${y(PC[q][k])}" r="3" style="fill:var(--card);stroke:${c};stroke-width:2"/>`).join('')});
 s+=`<line id="pcl" x1="0" x2="0" y1="6" y2="${H-24}" style="stroke:var(--mute);opacity:0"/></svg>`;
 return `<h2>Curva de potencia</h2><div class="card" id="pcc"><div id="pcro" class="ro">Toca la gráfica para comparar una duración</div>${s}<div class="chips" style="margin-top:8px"><span class="chip" style="background:var(--acc);color:var(--onacc)">U45 días</span><span class="chip" style="background:var(--ok);color:var(--card)">${TEMP_L}</span></div><p class="note">Mejor potencia (W) para cada duración, con el tiempo en escala logarítmica.</p></div>`}
function pcWire(){
 const s=document.querySelector('#pcc svg');if(!s||!PCV)return;
 const mv=e=>{const r=s.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*360;let b=PCV.ks[0],d=1e9;PCV.ks.forEach(k=>{const q=Math.abs(PCV.xs(k)-px);if(q<d){d=q;b=k}});
  const l=document.getElementById('pcl');l.setAttribute('x1',PCV.xs(b));l.setAttribute('x2',PCV.xs(b));l.style.opacity=1;
  $('pcro').innerHTML=`<b>${durl(b)}</b> · U45 días ${PC.u[b]??'—'} W · ${TEMP_L} ${PC.t[b]??'—'} W`};
 s.addEventListener('pointermove',mv);s.addEventListener('pointerdown',mv)}
function rend(){
 const lwI=BI.w.reduce((a,v,i)=>v!=null?i:a,-1),kg=BI.w[lwI],dt=d=>new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
 const pc=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']].map(([s,l])=>[l,PC.h[s]??null,PC.t[s]??null,PC.u[s]??null]);
 const R=FREG.map((x,i)=>({...x,t:x.t||'Test',u:i})).sort((a,b)=>a.d<b.d?-1:1),cur=R[R.length-1];
 const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const t0=S0U,dn=d=>Math.max(0,Math.round((Date.parse(d)-t0)/864e5)),W=360,H=150,L=34,Rr=12,RC=R.filter(r=>r.d>=SEASON0).length?R.filter(r=>r.d>=SEASON0):R.slice(-1),N=Math.max(14,dn(today),...RC.map(r=>dn(r.d)))+2,wk=RC.map(r=>r.ftp/r.kg);
 const y0=wk.length?Math.floor(Math.min(...wk)*2-1)/2:3,y1=wk.length?Math.ceil(Math.max(...wk)*2+1)/2:5,x=i=>L+(W-L-Rr)*i/N,y=v=>10+(H-30)*(1-(v-y0)/(y1-y0));
 let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">`;
 for(let v=y0;v<=y1+1e-9;v+=.5)s+=`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L-4}" y="${y(v)+3}" text-anchor="end" font-size="9" style="fill:var(--mute)">${f(v,1)}</text>`;
 for(let d=0;d<=N;d+=7)s+=`<text x="${x(d)}" y="${H-6}" font-size="9" text-anchor="middle" style="fill:var(--mute)">${new Date(t0+d*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})}</text>`;
 s+=`<path d="${RC.map((r,i)=>(i?'L':'M')+x(dn(r.d)).toFixed(1)+' '+y(r.ftp/r.kg).toFixed(1)).join('')}" fill="none" stroke-width="2" style="stroke:var(--acc)"/>`;
 RC.forEach(r=>{const est=r.t.startsWith('Estimado');s+=`<circle cx="${x(dn(r.d))}" cy="${y(r.ftp/r.kg)}" r="4.5" style="fill:${est?'var(--card)':'var(--acc)'};stroke:var(--acc);stroke-width:2"/><text x="${x(dn(r.d))}" y="${y(r.ftp/r.kg)-9}" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">${f(r.ftp/r.kg,2)}</text>`});
 s+='</svg>';
 $('rend').innerHTML=`<div class="sg">${stc('FTP vigente',cur?cur.ftp+' W':'—',cur?f(cur.ftp/cur.kg,2)+' W/kg':'Sin registros',true,'bounce','<div class="mono" style="color:var(--mute);font-size:.72rem;margin-bottom:8px">'+(cur?dt(cur.d)+' · '+cur.t.toLowerCase():'')+'</div>')}</div>
 ${pcurve()}
 <h2>Mejores potencias</h2><div class="card scroll kp"><table><thead><tr><th>Duración</th><th class="n">Histórico</th><th class="n">${TEMP_S}</th><th class="n">U45 días</th></tr></thead><tbody>${pc.map(r=>`<tr><td>${r[0]}</td><td class="n">${r[1]??'—'}</td><td class="n">${r[2]??'—'}</td><td class="n">${r[3]??'—'}</td></tr>`).join('')}</tbody></table>
 <p class="note">Histórico: valores de tu perfil y marcas anteriores, sin fecha de origen. ${TEMP_S}: mejor potencia desde el ${fmtD(S0U)}. U45 días: mejor potencia de los últimos 45 días. W/kg: potencia de U45 días con ${f(kg)} kg, el último peso disponible (${bdl(lwI)}).</p></div>`;
 $('ftpreg').innerHTML=`<h2>Registro de FTP</h2><div class="card">${s} <div class="scroll"><table><thead><tr><th>Fecha</th><th class="n">20′ (W)</th><th class="n">FTP (W)</th><th class="n">W/kg</th><th>Tipo</th></tr></thead><tbody>${R.map(r=>`<tr><td>${dt(r.d)}</td><td class="n">${r.p20??'—'}</td><td class="n">${r.ftp}</td><td class="n">${f(r.ftp/r.kg,2)}</td><td>${r.t}${r.u!==undefined?` <button class="x" data-del="${r.u}" aria-label="Quitar registro">×</button>`:''}</td></tr>`).join('')}</tbody></table></div></div>
 <h2>Añadir un test</h2><div class="card"><div class="exg" style="grid-template-columns:1fr 1fr"><label>Fecha<input type="date" id="fd" value="${today}"></label><label>Peso (kg)<input type="number" id="fk" step="0.1" value="${kg}"></label><label>Mejor 20′ (W)<input type="number" id="f20" inputmode="numeric"></label><label>FTP (W)<input type="number" id="ff" inputmode="numeric" placeholder="95 % del 20′"></label></div>
 <button class="btn" id="fadd" style="margin-top:10px">Añadir registro</button><p class="note">Si dejas el FTP vacío, se calcula como el 95 % del 20′. El peso por defecto es el último disponible.</p></div>`;
 $('rend').insertAdjacentHTML('beforeend',`<div class="warnbox">Mejor 20′: ${PC.t[1200]??'—'} W desde el ${fmtD(S0U)}, ${PC.u[1200]??'—'} W en los últimos 45 días y ${PC.h[1200]??'—'} W en el histórico. Un 20′ no equivale a un test: el próximo se hará cuando la planificación lo estime necesario. eFTP de Intervals (${fmtD(Date.parse(EFT.fecha))}): ${EFT.valor} W (${f(EFT.valor/kg,2)} W/kg), estimación del modelo.</div>`);
 document.querySelectorAll('#ftpreg [data-del]').forEach(b=>b.onclick=()=>{FREG.splice(+b.dataset.del,1);fsave();refreshAll()});
 $('fadd').onclick=()=>{const fm=t=>{let m=$('fmsg');if(!m){m=document.createElement('p');m.id='fmsg';m.className='note';$('fadd').insertAdjacentElement('afterend',m)}m.textContent=t};const d=$('fd').value,k=+$('fk').value,p=+$('f20').value||null;let ft=+$('ff').value||(p?Math.round(p*.95):0);if(!d)return fm('Indica la fecha.');if(!k)return fm('Indica el peso.');if(!ft)return fm('Indica el FTP o la mejor potencia de 20 min.');FREG.push({d,p20:p,ftp:ft,kg:k});fsave();refreshAll();fm('Registrado: '+ft+' W ('+f(ft/k,2)+' W/kg).')};pcWire()}
function season(){
 const safe=v=>String(v??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
 const t=new Date();t.setHours(0,0,0,0);
 const blocks=eventCompetitionBlocks().map(b=>{const d=new Date(b.start+'T00:00:00');return Object.assign({},b,{date:d,days:Math.round((d-t)/864e5)});});
 const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),L=blocks.filter(b=>b.end>=today);
 const PA=(UP.cal?UP.cal.act:[]).filter(a=>a.st==='carrera').sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:0).slice(0,5),nxt=L[0],a=L.find(e=>e.priority==='A');
 const fd=d=>new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'});
 const profiles=PROFILE_NAMES;
 const profileOptions=(v)=>['sin-definir','llano','rompepiernas','montana','alta-montana'].map(x=>`<option value="${x}" ${v===x?'selected':''}>${profiles[x]}</option>`).join('');
 const demandText=p=>{const d=profileDemands(p);return d.length?'Demandas del perfil, de más a menos importancia: '+d.map((x,i)=>(i+1)+'. '+x[1]).join(' · '):'Sin perfil definido: no se asumen demandas.'};
 const hh=x=>String(Math.round(x*100)/100).replace('.',','),num0=v=>String(v||'').replace(/\./g,'').replace(',','.');
 const stageEditor=(e,b)=>{const key=competitionEventKey(e),d=(UP.eventDetails||{})[key]||{},dist=String(e[2]||''),km=(dist.match(/([\d.,]+)\s*km/i)||[])[1]||'',ele=(dist.match(/([\d.,]+)\s*m(?:\s|$)/i)||[])[1]||'',multi=!b.id.startsWith('event-');return `<details style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;font-size:.82rem">Editar ${multi?'etapa':'prueba'}: ${safe(e[0])}</summary><div data-event-editor="${safe(key)}" data-prio="${safe(b.priority)}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:9px"><label>Nombre<input data-field="stageName" value="${safe(e[0])}"></label><label>Fecha<input type="date" data-field="stageDate" value="${e[1]}"></label><label>Duración prevista (h)<input type="number" min="0" step="0.25" data-field="stageDuration" value="${safe(d.durationHours||'')}"></label><label>Distancia (km)<input type="number" min="0" step="0.1" data-field="stageKm" value="${safe(num0(km))}"></label><label>Desnivel (m)<input type="number" min="0" step="1" data-field="stageEle" value="${safe(num0(ele))}"></label><div style="grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-save-stage="${safe(key)}">Guardar ${multi?'etapa':'prueba'}</button><button type="button" class="btn" data-delete-stage="${safe(key)}" style="background:var(--coral)">Eliminar ${multi?'etapa':'prueba'}</button></div></div></details>`;};
 const card=b=>{const dm=profileDemands(b.meta.profile),durOf=e=>Number(((UP.eventDetails||{})[competitionEventKey(e)]||{}).durationHours)||0,tot=b.stages.reduce((a,e)=>a+durOf(e),0),multi=b.stages.length>1||b.meta.format==='multi';return `<div class="ev" style="align-items:flex-start"><span class="pr p${b.priority}">${b.priority}</span><div style="flex:1;min-width:0"><b>${safe(b.name)}</b><small>${competitionDateLabel(b.start,b.end)} · ${b.stages.length} ${multi?(b.stages.length===1?'etapa':'etapas'):'jornada'}</small>${b.stages.map((e,i)=>`<small style="display:block;margin-top:3px">${multi?'Etapa '+(i+1)+': '+safe(e[0])+' · ':''}${fd(e[1])} · ${safe(e[2]||'Pendiente')}${durOf(e)?' · '+hh(durOf(e))+' h':''}</small>`).join('')}<small style="display:block;margin-top:5px">Perfil: ${profiles[b.meta.profile]||'Sin definir'}${tot?` · Duración total prevista: ${hh(tot)} h`:''}</small>${dm.length?`<small style="display:block">Demandas (de más a menos): ${dm.map(x=>x[1]).join(' › ')}</small>`:''}</div><span class="d">${b.days}<small>días</small></span></div>`;};
 const editCards=blocks.filter(b=>b.end>=today).map(b=>{const m=b.meta,isComp=!b.id.startsWith('event-');return `<details class="card" style="margin-top:9px"><summary style="cursor:pointer;font-weight:700">${safe(b.name)} · Editar ${isComp?'prueba por etapas':'prueba'}</summary><div data-comp-editor="${safe(b.id)}" style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px">${isComp?`<label>Nombre<input data-field="name" value="${safe(m.name)}"></label>`:''}<label>Prioridad global<select data-field="priority"><option ${m.priority==='A'?'selected':''}>A</option><option ${m.priority==='B'?'selected':''}>B</option><option ${m.priority==='C'?'selected':''}>C</option></select></label><label>Perfil<select data-field="profile">${profileOptions(m.profile)}</select></label><p class="note" style="grid-column:1/-1;margin:0">${safe(demandText(m.profile))}. ${isComp?'Las etapas heredan la prioridad y el perfil.':''}</p><button type="button" class="btn" data-save-comp="${safe(b.id)}" style="grid-column:1/-1">Guardar prioridad y perfil</button></div>${b.stages.map(e=>stageEditor(e,b)).join('')}${isComp?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn" data-add-stage="${safe(b.id)}">+ Añadir etapa</button><button type="button" class="btn" data-delete-comp="${safe(b.id)}" style="background:var(--coral)">Eliminar prueba completa</button></div><div data-add-stage-form="${safe(b.id)}" hidden style="margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:9px"><b>Nueva etapa</b><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px"><label>Nombre<input data-field="newStageName" placeholder="Etapa ${b.stages.length+1}"></label><label>Fecha<input type="date" data-field="newStageDate"></label><label>Duración prevista (h)<input type="number" min="0" step="0.25" data-field="newStageDuration"></label><label>Distancia (km)<input type="number" min="0" step="0.1" data-field="newStageKm"></label><label>Desnivel (m)<input type="number" min="0" step="1" data-field="newStageEle"></label></div><button type="button" class="btn" data-confirm-add-stage="${safe(b.id)}" style="margin-top:8px">Guardar nueva etapa</button></div>`:''}</details>`;}).join('');
 const createCard=`<div class="card" style="margin-bottom:10px"><details><summary style="cursor:pointer;font-weight:700">+ Añadir prueba</summary><div data-create-prueba style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;margin-top:12px"><label>Tipo de prueba<select data-field="kind"><option value="single">Individual</option><option value="multi">Por etapas</option></select></label><label>Nombre<input data-field="name" placeholder="Nombre de la prueba"></label><label>Prioridad<select data-field="priority"><option>A</option><option selected>B</option><option>C</option></select></label><label>Perfil<select data-field="profile">${profileOptions('sin-definir')}</select></label><p class="note" data-demands style="grid-column:1/-1;margin:0">${safe(demandText('sin-definir'))}</p><div data-stages style="grid-column:1/-1">${stageRowHtml()}</div><button type="button" class="btn" data-add-row hidden style="grid-column:1/-1">+ Añadir otra etapa</button><button type="button" class="btn" data-create-btn style="grid-column:1/-1">Guardar prueba</button></div></details></div>`;
 $('season').innerHTML=(nxt?`<div class="sg"><div class="card"><div class="note">Siguiente prueba · ${nxt.days} días · Prioridad ${safe(nxt.priority)}</div><b>${safe(nxt.name)}</b><div class="note">${competitionDateLabel(nxt.start,nxt.end)}</div></div></div>`:'<p class="note">No hay pruebas próximas.</p>')+(a?`<div class="kpis"><div class="kpi"><small>Primer objetivo A</small><b>${fd(a.start)}</b><br><i>${a.days} días · ${f(a.days/7)} semanas</i></div><div class="kpi"><small>Competiciones pendientes</small><b>${L.length}</b></div></div>`:'')+`<h2>Pruebas y competiciones</h2><p class="note">Crea una prueba individual o por etapas. Prioridad y perfil se definen una vez para toda la prueba; cada etapa solo lleva nombre, fecha, duración, kilómetros y desnivel.</p>${createCard}<div class="card kp">${L.map(card).join('')||'<p class="note">No hay pruebas pendientes.</p>'}</div><h2>Editar pruebas y competiciones</h2>${editCards||'<p class="note">No hay registros próximos que editar.</p>'}`+(PA.length?`<h2>Realizadas</h2><div class="card">`+PA.map(e=>`<div class="ev" data-pr="${e.d}" role="button" tabindex="0" style="cursor:pointer"><span class="pr" style="background:var(--lime);color:#0F110F">✓</span><div><b>${safe(e.n)}</b><small>${fd(e.d)} · ${e.km!=null?f(e.km,0)+' km':'—'} · ${e.de!=null?f(e.de,0)+' m':'—'}</small></div><span class="d">›</span></div>`).join('')+`</div><div id="prDet"></div>`:`<h2>Realizadas</h2><p class="note">Aún no hay carreras en el archivo de calendario (subtipo «carrera» de Intervals).</p>`)+`<p class="note">A: objetivo de preparación (ancla de temporada) · B: competición adicional, sin preparación específica · C: entrenamiento competitivo. Las etapas heredan la prioridad y el perfil de la prueba y no generan fases propias. Los datos se guardan en este navegador.</p>`;
 document.querySelectorAll('#season [data-save-comp]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.saveComp,root=btn.closest('[data-comp-editor]'),get=k=>root.querySelector('[data-field="'+k+'"]')?.value??'';const key=id.startsWith('event-')?id.slice(6):null,ev=key&&allEventRows().find(x=>competitionEventKey(x)===key),patch={name:get('name').trim()||(ev?ev[0]:id),priority:get('priority'),format:(UP.competitions&&UP.competitions[id]&&UP.competitions[id].format)||'single',profile:cleanProfile(get('profile')),demands:profileDemands(cleanProfile(get('profile'))).map(x=>x[0]),notes:''};if(ev){ev[3]=patch.priority;markManualEvent(ev);saveEventRows(allEventRows().map(x=>competitionEventKey(x)===key?ev:x));}else{const rows=allEventRows();rows.forEach(x=>{if(eventCompetitionId(x)===id)x[3]=patch.priority});saveEventRows(rows)}saveCompetitionMeta(id,patch);});
 document.querySelectorAll('#season [data-save-stage]').forEach(btn=>btn.onclick=()=>{const root=btn.closest('[data-event-editor]'),data=readEventForm(root);if(!data.name||!data.date)return affAlert('Completa el nombre y la fecha.');try{updateEventRecord(btn.dataset.saveStage,data)}catch(e){affAlert(e.message)}});
 document.querySelectorAll('#season [data-delete-stage]').forEach(btn=>btn.onclick=()=>{if(twice(btn,'eliminar etapa'))deleteEventRecord(btn.dataset.deleteStage)});
 document.querySelectorAll('#season [data-delete-comp]').forEach(btn=>btn.onclick=()=>{if(twice(btn,'eliminar todo'))deleteCompetition(btn.dataset.deleteComp)});
 document.querySelectorAll('#season [data-add-stage]').forEach(btn=>btn.onclick=()=>{const box=document.querySelector('[data-add-stage-form="'+btn.dataset.addStage+'"]');box.hidden=!box.hidden});
 document.querySelectorAll('#season [data-confirm-add-stage]').forEach(btn=>btn.onclick=()=>{const root=btn.closest('[data-add-stage-form]'),v=k=>root.querySelector('[data-field="'+k+'"]')?.value??'',data={name:v('newStageName').trim()||('Etapa '+(allEventRows().filter(x=>eventCompetitionId(x)===btn.dataset.confirmAddStage).length+1)),date:v('newStageDate'),km:v('newStageKm'),ele:v('newStageEle'),durationHours:v('newStageDuration'),priority:(UP.competitions[btn.dataset.confirmAddStage]||{}).priority||'B'};if(!data.date)return affAlert('Indica la fecha de la etapa.');try{addCompetitionStage(btn.dataset.confirmAddStage,data)}catch(e){affAlert(e.message)}});
document.querySelectorAll('#season [data-create-prueba]').forEach(root=>{
 const q=x=>root.querySelector(x),kind=q('[data-field="kind"]'),prof=q('[data-field="profile"]'),box=q('[data-stages]'),addRow=q('[data-add-row]'),val=k=>q('[data-field="'+k+'"]').value;
 const refresh=()=>{const multi=kind.value==='multi';root.querySelectorAll('.st-name').forEach(l=>{l.hidden=!multi});addRow.hidden=!multi;let rows=[...box.querySelectorAll('[data-stage-row]')];if(!multi)rows.slice(1).forEach(r=>r.remove());rows=[...box.querySelectorAll('[data-stage-row]')];rows.forEach((r,i)=>{r.querySelector('[data-s="name"]').placeholder='Etapa '+(i+1);r.querySelector('[data-del-row]').hidden=!multi||rows.length===1})};
 kind.onchange=refresh;prof.onchange=()=>{q('[data-demands]').textContent=demandText(prof.value)};
 addRow.onclick=()=>{box.insertAdjacentHTML('beforeend',stageRowHtml());refresh()};
 box.addEventListener('click',ev=>{const b=ev.target.closest('[data-del-row]');if(b){b.closest('[data-stage-row]').remove();refresh()}});
 q('[data-create-btn]').onclick=()=>{const multi=kind.value==='multi',name=val('name').trim(),rows=[...box.querySelectorAll('[data-stage-row]')].map(r=>{const g=k=>r.querySelector('[data-s="'+k+'"]').value;return{name:g('name').trim(),date:g('date'),durationHours:g('dur'),km:g('km'),ele:g('ele')}});
  if(!name)return affAlert('Indica el nombre de la prueba.');
  if(rows.some(r=>!r.date))return affAlert(multi?'Indica la fecha de todas las etapas.':'Indica la fecha de la prueba.');
  try{if(multi)createCompetitionWithStages({name,priority:val('priority'),profile:val('profile'),stages:rows.map((r,i)=>({...r,name:r.name||(name+' · etapa '+(i+1))}))});
   else{const r=rows[0],p=cleanProfile(val('profile'));addSingleEvent({name,date:r.date,km:r.km,ele:r.ele,priority:val('priority')||'B',profile:p,durationHours:r.durationHours,demands:profileDemands(p).map(x=>x[0]),notes:''})}}catch(e){affAlert(e.message)}};
 refresh();
});
 prDet();
}

// ---- Carga de archivos
let DU='2026-11-27',EFT={fecha:'2026-11-27',valor:275};
const PCD={t:{5:547,60:323,300:264,600:248,1200:237,3600:227},u:{5:694,60:347,300:301,600:297,1200:273,3600:254},h:{5:824,60:456,300:344,600:336,1200:309,3600:270}};
let PC=JSON.parse(JSON.stringify(PCD));
const BI0=JSON.parse(JSON.stringify(BI)),FIT0=JSON.parse(JSON.stringify(FIT)),EV0=EV;
let UP={upd:{cyc:'2026-11-27',ev:'2026-11-27',tem:'2026-11-27',bie:'2026-11-27',ren:'2026-11-27'},ev:null,tem:null,bie:null,ren:null,cyc:null};
try{const q=JSON.parse(localStorage.getItem('upl')||'null');if(q&&q.upd)UP=Object.assign(UP,q,{upd:Object.assign(UP.upd,q.upd)})}catch(e){}
initCompetitionModel();
const nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const ci=(H,ks)=>{for(const k of ks){const i=H.findIndex(h=>h===k);if(i>=0)return i}for(const k of ks){const i=H.findIndex(h=>h.includes(k));if(i>=0)return i}return -1};
const pn=v=>{if(v==null||v==='')return null;if(typeof v==='number')return v;let s=String(v).replace(/[^\d,.\-]/g,'');if(!s)return null;if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');else if(s.includes(',')&&s.includes('.'))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(','))s=s.replace(',','.');const n=parseFloat(s);return isFinite(n)?n:null};
const pd=v=>{if(v==null)return null;const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):null};
const pt=v=>{if(v==null||v==='')return null;const s=String(v).trim();if(/^\d+:\d{2}(:\d{2})?$/.test(s)){const p=s.split(':').map(Number);return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1]}return pn(s)};
const splitL=(l,d)=>{if(d==='|')return l.replace(/^\s*\|/,'').replace(/\|\s*$/,'').split('|').map(x=>x.trim());const o=[];let c='',q=0;for(const ch of l){if(ch==='"')q=!q;else if(ch===d&&!q){o.push(c.trim());c=''}else c+=ch}o.push(c.trim());return o};
function parseTable(txt){
 txt=txt.replace(/^\uFEFF/,'');
 if(/^\s*[\[{]/.test(txt)){try{let j=JSON.parse(txt);if(!Array.isArray(j))j=Object.values(j).find(Array.isArray)||[j];const k=[...new Set(j.flatMap(o=>Object.keys(o)))];return{h:k.map(nz),r:j.map(o=>k.map(x=>o[x]??''))}}catch(e){}}
 let L=txt.split(/\r?\n/);const e0=L.findIndex(l=>/^\s*\|?\s*evento\s*\|/i.test(l));
 if(e0>=0){let e=e0;while(e<L.length&&L[e].trim()!=='')e++;L=L.slice(e0,e)}
 L=L.filter(l=>l.trim()&&!/^[\s|:\-]+$/.test(l));if(!L.length)return{h:[],r:[]};
 const d=['|',';','\t',','].map(x=>[x,L[0].split(x).length-1]).sort((a,b)=>b[1]-a[1])[0][0],rows=L.map(l=>splitL(l,d));
 return{h:rows[0].map(nz),r:rows.slice(1)}}
function detect(T){const H=T.h;
 if(ci(H,['evento','prueba'])>=0&&ci(H,['fecha','date'])>=0)return'ev';
 if(ci(H,['distance','distancia'])>=0&&ci(H,['type','tipo','sport'])>=0&&ci(H,['startdate','date','fecha'])>=0)return'act';
 if(ci(H,['hrv','restinghr','sleepsecs','ctl','atl'])>=0&&ci(H,['id','date','fecha'])>=0)return'wel';
 if(ci(H,['secs','seconds','segundos'])>=0&&ci(H,['watts','power','vatios','potencia'])>=0)return'pc';
 return null}
function parseEv(T){const H=T.h,n=ci(H,['evento','prueba','nombre']),d=ci(H,['fecha','date']),k=ci(H,['distancia','km']),e=ci(H,['desnivel']),p=ci(H,['prioridad','prio']);
 const g=x=>x.toLocaleString('en').replace(/,/g,'.');
 return T.r.map(r=>{const iso=pd(r[d]),km=k>=0?pn(r[k]):null,de=e>=0?pn(r[e]):null,pr=(p>=0?String(r[p]).trim().charAt(0).toUpperCase():'C');
  return iso&&r[n]?[r[n],iso,km!=null?(f(km,0)+' km'+(de!=null?' · '+g(de)+' m':'')):'Pendiente','ABC'.includes(pr)&&pr?pr:'C']:null}).filter(Boolean).sort((a,b)=>a[1]<b[1]?-1:1)}
function mergeWel(rows){
 const m={};rows.forEach(r=>{const o=m[r.d]=m[r.d]||{};Object.entries(r).forEach(([k,v])=>{if(v!=null)o[k]=v})});const lb=rows.filter(r=>r.hrv!=null||r.rhr!=null||r.sl!=null||r.w!=null).map(r=>r.d).sort().pop()||'2000-01-01',lf=rows.filter(r=>r.ctl!=null||r.atl!=null).map(r=>r.d).sort().pop()||'2000-01-01',B0u=Date.UTC(2026,6,1),S0u=S0U,F0=SEASON0===SEASON_DEF,iso=u=>new Date(u).toISOString().slice(0,10);
 const nB=Math.max(BI0.hrv.length,(Date.parse(lb)-B0u)/864e5+1),nF=Math.max(F0?FIT0.ctl.length:0,(Date.parse(lf)-S0u)/864e5+1),B={hrv:[],rhr:[],sl:[],w:[],ef:[]};
 for(let i=0;i<nB;i++){const r=m[iso(B0u+i*864e5)]||{};[['hrv','hrv'],['rhr','rhr'],['sl','sl'],['w','w']].forEach(([k,q])=>B[k].push(r[q]!=null?r[q]:(i<BI0[k].length?BI0[k][i]:null)));B.ef.push(i<BI0.ef.length?BI0.ef[i]:BI0.ef[BI0.ef.length-1])}
 BI=B;const C=[],A=[];
 for(let i=0;i<nF;i++){const r=m[iso(S0u+i*864e5)]||{};C.push(r.ctl!=null?Math.round(r.ctl*10)/10:(F0&&i<FIT0.ctl.length?FIT0.ctl[i]:(C[i-1]??0)));A.push(r.atl!=null?Math.round(r.atl*10)/10:(F0&&i<FIT0.atl.length?FIT0.atl[i]:(A[i-1]??0)))}
 if(C.length)FIT={ctl:C,atl:A}}
function applyUP(){
 EV=UP.ev&&UP.ev.length?UP.ev:EV0;
 if(UP.tem&&UP.tem.act){RD=UP.tem.act.rd.filter(r=>r[0]>=SEASON0);OT=UP.tem.act.ot.filter(r=>r[0]>=SEASON0);DU=UP.tem.act.du||DU;if(DU<SEASON0)DU=SEASON0}
 {const rows=[...((UP.tem&&UP.tem.ctl)||[]),...(UP.bie||[])];if(rows.length)mergeWel(rows)}
 {const R=UP.ren||{};PC={t:R.t||PCD.t,u:R.u||PCD.u,h:R.h||PCD.h};EFT=R.ef||{fecha:'2026-11-27',valor:275}}
 FC=[]}
function saveUP(){try{localStorage.setItem('upl',JSON.stringify(UP))}catch(e){}if(typeof save==='function')save()}
const FMTL=iso=>new Date(iso+'T00:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
function updBars(){document.querySelectorAll('[data-d]').forEach(e=>{const v=UP.upd[e.dataset.d];e.textContent=v?FMTL(v.slice(0,10)):'—'})}
function refreshAll(){season();cycles();bien();rend();cal();dur();chk();sett();ini();bell()}
const CLN={m:null,sel:null,z:null,by:{}};
const ZPN=[['Z1','Active Recovery',56],['Z2','Endurance',75],['Z3','«Paso»',88],['Z4','Sweet Spot',95],['Z5','Threshold',106],['Z6','VO2 Max',121],['Z7','Anaerobic',null]];
const ZCP=['#8E8E8A','#6E9BEA','#6DBE7A','#F2DC4B','#F08A5D','#D8453A','#9A7BD8'],ZCH=['#8E8E8A','#6E9BEA','#6DBE7A','#F08A5D','#D8453A'];
const zz=(v,n)=>Array.isArray(v)&&v.length>=n?v.slice(0,n).map(x=>+x||0):null;
const tz=s=>s<=0?'0 min':s<60?Math.round(s)+' s':s<3600?Math.round(s/60)+' min':hm(s/3600);
const ftpN=()=>(FREG.slice().sort((a,b)=>a.d<b.d?-1:1).pop()||{ftp:297}).ftp;
function zpan(a){if(!CLN.z||a.k!=='a')return'';const P=CLN.z==='p',Z=P?a.zp:a.zf;
 if(!Z)return '<p class="mono" style="color:var(--mute);font-size:.78rem;margin:12px 0 0">Sin datos de zonas en el archivo.</p>';
 const tot=Z.reduce((s,x)=>s+x,0)||1,mx=Math.max(...Z)||1,F=ftpN();let lo=0,rg;
 if(P)rg=ZPN.map(z=>{const hi=z[2]?Math.round(z[2]*F/100):null,r=hi==null?'> '+(lo-1)+' W':lo+' – '+hi+' W';if(hi!=null)lo=hi+1;return r});else rg=['0 – 122','123 – 140','141 – 154','155 – 170','171 – 176'].map(x=>x+' ppm');
 return '<div class="zp"><div><b style="font-size:.92rem;font-weight:600">'+(P?'Tiempo por zonas de potencia':'Tiempo por zonas de pulso')+'</b>'+(P?'<div class="mono" style="color:var(--mute);font-size:.68rem">Rangos con FTP '+F+' W</div>':'')+'</div>'+Z.map((s,i)=>{const c=(P?ZCP:ZCH)[i],pc=s/tot*100;return '<div class="progress-item"><div class="progress-header"><span class="progress-label">'+(P?ZPN[i][0]+' · '+ZPN[i][1]:'Z'+(i+1))+'<small class="mono" style="display:block;font-weight:400;font-size:.7rem;color:var(--mute)">'+rg[i]+'</small></span><span class="progress-value">'+tz(s)+' · '+f(pc,0)+' %</span></div><div class="progress-bar"><div class="progress-fill" style="width:'+(s?Math.max(2,s/mx*100):0)+'%;background:linear-gradient(90deg,'+c+'cc,'+c+');box-shadow:0 0 14px '+c+'66"></div></div></div>'}).join('')+'</div>'}
const FEL=[['Fuerte','#6E9BEA'],['Bien','#6DBE7A'],['Normal','#E39B3A'],['Pobre','#F2DC4B'],['Débil','#E5604D']];
const fel=v=>{if(v==null||v==='')return null;let n=+v;if(!isFinite(n)){const s=nz(v);n=/fuerte|strong/.test(s)?1:/bien|good/.test(s)?2:/normal/.test(s)?3:/pobre|poor/.test(s)?4:/debil|weak/.test(s)?5:0}return n>=1&&n<=5?Math.round(n):null};
const face=(v,s)=>{if(!v)return'';const M=['M3.3 7Q6 10 8.7 7','M3.8 7.3Q6 9 8.2 7.3','M4 8H8','M3.8 8.7Q6 7.2 8.2 8.7','M3.3 9Q6 6 8.7 9'][v-1],z=s||11;return '<svg viewBox="0 0 12 12" width="'+z+'" height="'+z+'" style="vertical-align:-1px;margin-right:3px" role="img" aria-label="'+FEL[v-1][0]+'"><circle cx="6" cy="6" r="5.5" fill="'+FEL[v-1][1]+'" stroke="#0F110F" stroke-opacity=".55" stroke-width=".8"/><circle cx="4.2" cy="4.8" r=".8" fill="#0F110F"/><circle cx="7.8" cy="4.8" r=".8" fill="#0F110F"/><path d="'+M+'" fill="none" stroke="#0F110F" stroke-width=".9" stroke-linecap="round"/></svg>'};
const ccls=a=>{if(a.cu==null)return'';const c=Math.round(a.cu);return c<80||c>120?' r':c<90||c>110?' w':''};
function cal(){const el=$('cal');if(!el)return;
 const D=UP.cal?{a:UP.cal.act,p:UP.cal.plan}:{a:RD.map(r=>({d:r[0],n:'Bici',ty:'bici',s:r[2],km:r[1],de:r[3],tss:r[4]})),p:[]},by={};
 D.a.forEach(a=>(by[a.d]=by[a.d]||[]).push(Object.assign({k:'a'},a)));D.p.forEach(a=>(by[a.d]=by[a.d]||[]).push(Object.assign({k:'p'},a)));CLN.by=by;
 const ds=Object.keys(by).sort(),tod=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),mi=x=>+x.slice(0,4)*12+ +x.slice(5,7)-1,lo=SY*12+SM,hi=Math.max(lo,mi(tod),ds.length?mi(ds[ds.length-1]):0);
 if(CLN.m==null)CLN.m=mi(tod);CLN.m=Math.min(Math.max(CLN.m,lo),hi);
 const y=Math.floor(CLN.m/12),mo=CLN.m%12,first=new Date(Date.UTC(y,mo,1)),off=(first.getUTCDay()+6)%7,nd=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
 let h='<div class="card"><div class="cl-h"><button id="cp" aria-label="Mes anterior"'+(CLN.m<=lo?' disabled':'')+'>‹</button><b>'+first.toLocaleDateString('es-ES',{month:'long',year:'numeric',timeZone:'UTC'})+'</b><button id="cn" aria-label="Mes siguiente"'+(CLN.m>=hi?' disabled':'')+'>›</button></div><div class="cg">';
 'LMXJVSD'.split('').forEach(w=>h+='<div class="dw">'+w+'</div>');for(let i=0;i<off;i++)h+='<div></div>';
 for(let d=1;d<=nd;d++){const iso=y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');h+='<div class="cd'+(iso===tod?' t':'')+(iso<SEASON0?' o':'')+'"><small>'+d+'</small>';
  (by[iso]||[]).forEach((a,i)=>h+='<button class="ca'+(a.k==='p'?' p':(a.ty!=='bici'?' x':'')+ccls(a))+'" data-k="'+iso+'|'+i+'" aria-pressed="'+(CLN.sel===iso+'|'+i)+'">'+face(a.fe)+esc(a.n)+'</button>');h+='</div>'}
 h+='</div></div><div id="cdet"></div>'+(UP.cal?'':'<p class="mono" style="color:var(--mute);font-size:.78rem;margin:12px 4px 0">Mostrando solo las salidas de bici de la temporada. Carga un archivo de actividades y calendario en Settings para ver nombres, potencias y entrenamientos planificados.</p>');
 el.innerHTML=h+adh(1);calDet();adhT()}
function adh(dk){const c=UP.cal,card=x=>'<div class="card'+(dk?' kp':'')+'" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>Plan vs realizado</b><span>'+['w','m'].map(m=>'<button data-ad="'+m+'" style="border:0;border-radius:99px;padding:6px 12px;margin-left:4px;font:inherit;font-size:.78rem;cursor:pointer;background:var(--btn);color:var(--onbtn);opacity:'+((CLN.ad||'w')===m?1:.45)+'">'+(m==='w'?'Semanas':'Meses')+'</button>').join('')+'</span></div>'+x+'</div>';
 if(!c)return card('<p class="mono" style="color:var(--mute);font-size:.78rem">Importa un archivo de calendario en Settings para ver el cumplimiento.</p>');
 const Wk=(CLN.ad||'w')==='w',B0=S0U,k=d=>Wk?Math.floor((Date.parse(d)-B0)/6048e5):d.slice(0,7),R={},tod=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),g=d=>R[k(d)]=R[k(d)]||{d,t:0,tp:0,s:0,sp:0,tn:0,tpn:0,sn:0,spn:0,ac:0,pc:0,tm:0,tpm:0};
 c.act.forEach(a=>{if(a.d<SEASON0||(a.ty!=='bici'&&a.ty!=='fuerza'))return;const r=g(a.d),at=firstNum(a,['tss','icu_training_load']),as=firstNum(a,['s','moving_time','duration']);r.ac++;if(at!=null){r.t+=at;r.tn++}if(as!=null){r.s+=as;r.sn++}const tpa=firstNum(a,['tp','tss_plan']),spa=firstNum(a,['sp','segundos_plan']);if(tpa!=null&&tpa>0){r.tp+=tpa;r.tpn++;r.tpm+=tpa;if(at!=null)r.tm+=at}if(spa!=null&&spa>0){r.sp+=spa;r.spn++}});c.plan.forEach(a=>{if(a.d<SEASON0)return;const r=g(a.d),pt=firstNum(a,['tss','tp','planned_tss','icu_training_load']),ps=firstNum(a,['s','sp','moving_time','duration']);r.pc++;if(pt!=null){r.tp+=pt;r.tpn++;r.tpm+=pt}if(ps!=null){r.sp+=ps;r.spn++}});
 const ks=Object.keys(R).sort((a,b)=>Wk?a-b:a<b?-1:1).reverse(),o={day:'numeric',month:'short'},gr='grid-template-columns:1.25fr 1fr 1fr .6fr;display:grid;gap:6px;font-size:.78rem;padding:6px 0';
 const rows=ks.map(i=>{const r=R[i],s0=Wk?new Date(B0+(+i)*6048e5):new Date(i+'-01T00:00:00'),end=Wk?new Date(+s0+6*864e5):new Date(Date.UTC(s0.getUTCFullYear(),s0.getUTCMonth()+1,0)),st=s0.toISOString().slice(0,10),en=end.toISOString().slice(0,10),p=r.tpm>0&&en<=tod?Math.round(r.tm/r.tpm*100):null,col=p==null||(p>=90&&p<=110)?'inherit':p>=80&&p<=120?'var(--warn)':'#D8453A',lb=Wk?s0.toLocaleDateString('es-ES',o)+' – '+new Date(+s0+6*864e5).toLocaleDateString('es-ES',o):s0.toLocaleDateString('es-ES',{month:'long',year:'numeric'}),tss=(r.tn?Math.round(r.t):'—')+' / '+(r.tpn?Math.round(r.tp):'—'),hrs=(r.sn?f(r.s/3600,1):'—')+' / '+(r.spn?f(r.sp/3600,1):'—');
  return '<div style="'+gr+';border-top:1px solid var(--bar)"><span style="text-transform:capitalize">'+lb+'</span><span class="mono">'+tss+'</span><span class="mono">'+hrs+'</span><b class="mono" style="color:'+col+'">'+(p==null?'—':p+' %')+'</b></div>'}).join('');
 return card('<div class="mono" style="color:var(--mute);font-size:.66rem;margin:6px 0 4px">Realizado / planificado · bici y fuerza. El TSS planificado solo incluye sesiones con TSS previsto. El % compara las sesiones con plan con su TSS realizado; las no planificadas suman al TSS realizado pero no al %. Los datos no disponibles se muestran como —.</div><div class="mono" style="'+gr+';color:var(--mute);font-size:.66rem"><span>Periodo</span><span>TSS</span><span>Horas</span><span>%</span></div><div style="max-height:340px;overflow:auto">'+rows+'</div>')}

function adhT(){let e=$('adhT');if(!e){e=document.createElement('div');e.id='adhT';const up=document.querySelector('#p3 .up');up?up.before(e):$('p3').appendChild(e)}e.innerHTML=adh()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(b){CLN.ad=b.dataset.ad;cal()}});
const GRP=[['Pierna · cuádriceps, cadera, isquio',/sentadilla|b[uú]lgara|peso muerto|hip thrust|curl femoral|prensa|zancada/i],['Gemelo · sóleo',/gemelo|s[oó]leo/i],['Tren superior · escapular',/banca|remo|face pull|dominada|press|jal[oó]n/i]];
function bal(){let e=$('fzbal');if(!e){e=document.createElement('div');e.id='fzbal';$('p4').appendChild(e)}
 const W=GRP.map(()=>({s:0,v:0})),T=GRP.map(()=>({s:0,v:0}));
 Object.keys(LG).forEach(key=>{const m=/^w(\d+)[AB]$/.exec(key);if(!m)return;LG[key].ex.forEach(x=>{const i=GRP.findIndex(g=>g[1].test(x.n||''));if(i<0||!num(x.s))return;const v=num(x.r)&&num(x.k)?x.s*x.r*x.k:0;T[i].s+=x.s;T[i].v+=v;if(+m[1]===FZ.k){W[i].s+=x.s;W[i].v+=v}})});
 const bk=(t,A)=>{const S=A.reduce((s,r)=>s+r.s,0);return '<div style="margin-top:12px"><b style="font-size:.88rem">'+t+'</b>'+GRP.map((g,i)=>{const p=S?A[i].s/S*100:0;return '<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;gap:8px;font-size:.82rem"><span>'+g[0]+'</span><span class="mono" style="white-space:nowrap">'+A[i].s+' ser · '+f(A[i].v,0)+' kg · '+f(p,0)+' %</span></div><div style="height:8px;border-radius:99px;background:var(--bar);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:'+p+'%;background:var(--acc);border-radius:99px"></i></div></div>'}).join('')+'</div>'};
 e.innerHTML='<div class="card kp" style="margin-top:12px"><b>Balance por patrón de movimiento</b>'+bk('Semana '+(FZ.k+1),W)+bk('Temporada',T)+'</div>'}
{const f0=fz;fz=function(){f0.apply(this,arguments);bal()};const s0=save;save=function(){s0.apply(this,arguments);bal()}}
const pk=o=>{const r={};['1min','5min','20min'].forEach(k=>{const v=o&&o[k];if(v!=null&&isFinite(+v))r[k]=Math.round(+v)});return r};
function dur(){let e=$('durR');if(!e){e=document.createElement('div');e.id='durR';const up=document.querySelector('#p6 .up');up?up.before(e):$('p6').appendChild(e)}
 const R=UP.ren||{},D=R.du,M=R.mk,K=['1min','5min','20min'],hd='<div style="display:grid;grid-template-columns:1.2fr repeat(3,1fr);gap:6px 8px;margin-top:10px;font-size:.84rem"><span></span>'+['1 min','5 min','20 min'].map(x=>'<small class="mono" style="color:var(--mute)">'+x+'</small>').join(''),
  cel=(v,v0)=>v==null?'<span>—</span>':'<span><b style="font-weight:600">'+v+' W</b>'+(v0?'<small class="mono" style="color:var(--mute);display:block">'+Math.round(v/v0*100)+' %</small>':'')+'</span>',
  row=(l,o,o0)=>'<span class="mono" style="font-size:.74rem">'+l+'</span>'+K.map(k=>cel(o[k],o0&&o0[k])).join(''),nt=t=>'<div class="mono" style="color:var(--mute);font-size:.68rem;margin-top:2px">'+t+'</div>';
 if(!D&&!efd().length){e.innerHTML='<div class="card" style="margin-top:12px"><b>Durabilidad y EF</b>'+nt('Carga el archivo de rendimiento (durabilidad) y el de calendario (EF) para verlo aquí.')+'</div>';return}
 let h='';
 if(D)h+='<div class="card" style="margin-top:12px"><b>Durabilidad</b>'+nt('Mejor potencia tras acumular trabajo (kJ) en la misma salida · % respecto a fresco')+hd+row('Fresco (0 kJ)',D.f)+Object.keys(D.kj).sort((a,b)=>a-b).map(k=>row('≥ '+k+' kJ',D.kj[k],D.f)).join('')+'</div></div>';
 h+=efc();
 e.innerHTML=h}
function fsrc(){const mx=a=>a.length?a.slice().sort().pop():null,cl=UP.cal,bd=UP.bie&&UP.bie.length?mx(UP.bie.filter(x=>x.hrv!=null||x.rhr!=null||x.sl!=null||x.w!=null).map(x=>x.d)):(UP.upd.bie||null);
 return[['Pruebas',2,null,'ev',UP.upd.ev,EV.length+' pruebas'],['Temporada',3,DU,'t3',UP.upd.tem,''],['Bienestar',5,bd,'wel',UP.upd.bie,''],['Rendimiento',6,UP.upd.rend||UP.upd.ren,'ren',UP.upd.ren,''],['Calendario',7,cl&&cl.act.length?mx(cl.act.map(a=>a.d)):null,'cal',UP.upd.cal,cl&&cl.plan.length?'plan hasta '+FMTL(mx(cl.plan.map(a=>a.d))):''],['Nutrición',10,null,'nut',UP.upd.nut,(window.NUT&&NUT.info().n)?NUT.info().n+' días de pauta · hasta '+FMTL(NUT.info().hasta):'']]}
const fst=d=>{const td=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),n=d?Math.round((Date.parse(td)-Date.parse(String(d).slice(0,10)))/864e5):null;return{n,c:n==null||n>7?'#D8453A':n>2?'var(--warn)':'#6DBE7A',t:n==null?'sin datos':n<=0?'hoy':n===1?'ayer':'hace '+n+' d'}};
function fresh(){let e=$('fresh');if(!e){e=document.createElement('div');e.id='fresh';const m=document.querySelector('main');m.insertBefore(e,m.firstChild);e.style.cssText='display:flex;gap:6px;overflow-x:auto;padding:2px 2px 12px'}
 e.innerHTML=fsrc().filter(x=>x[3]!=='ev').map(x=>{const d=x[2]?String(x[2]).slice(0,10):null,k=fst(d);
  return '<button data-fr="'+x[1]+'" title="'+(d?'Último dato: '+FMTL(d):'Sin datos')+(x[5]?' · '+x[5]:'')+'" style="border:0;border-radius:99px;padding:6px 11px;background:transparent;box-shadow:inset 0 0 0 1px var(--bar);color:inherit;font:500 .7rem \'Space Mono\',monospace;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:'+k.c+';display:inline-block"></i>'+x[0]+' · '+k.t+'</button>'}).join('')}
function sett(){const e=$('sst');if(!e)return;e.innerHTML=fsrc().map((x,i)=>{const d=x[2]?String(x[2]).slice(0,10):null,k=fst(d),ev=x[3]==='ev'||x[3]==='nut',c=ev?(x[3]==='nut'?(x[4]?'#6DBE7A':'#D8453A'):(EV.length?'#6DBE7A':'#D8453A')):k.c;
  return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0'+(i?';border-top:1px solid var(--bar)':'')+'"><i style="width:9px;height:9px;border-radius:50%;background:'+c+';display:inline-block;margin-top:5px"></i><div style="flex:1"><b>'+x[0]+'</b><div class="mono" style="color:var(--mute);font-size:.7rem;line-height:1.5">'+(ev?x[5]:d?'Último dato: '+FMTL(d)+' · '+k.t+(x[5]?' · '+x[5]:''):'Sin datos')+'<br>'+(x[4]?'Última carga: '+FMTL(String(x[4]).slice(0,10)):'Sin cargas')+'</div></div></div>'}).join('')+seasonRow()}
function seasonRow(){return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--bar)"><i style="width:9px;height:9px;border-radius:50%;background:#6DBE7A;display:inline-block;margin-top:5px"></i><div style="flex:1"><b>'+TEMP_L+'</b><div class="mono" style="color:var(--mute);font-size:.7rem;line-height:1.5">Inicio de temporada: '+FMTL(SEASON0)+' · '+(SEASON_SRC==='config'?'según datos/config.json':'valor por defecto')+'</div></div></div>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fr]');if(b)tab(+b.dataset.fr)});
let CHK=(()=>{try{return JSON.parse(localStorage.getItem('chk'))||{}}catch(x){return{}}})();const chkS=()=>{try{localStorage.setItem('chk',JSON.stringify(CHK))}catch(x){}};
function chkItems(){if(typeof LASTC==='undefined'||!LASTC)return null;const d=pautaData(),r=d.resumen,L=[];
 d.bidones.forEach(b=>{const p=[b.maltodextrina_g?b.maltodextrina_g+' g maltodextrina':'',b.fructosa_g?b.fructosa_g+' g fructosa':'',b.evolytes_g?b.evolytes_g+' g Evolytes':''].filter(Boolean).join(' + ');L.push('Bidón '+b.bidon+' ('+b.tamano_ml+' ml): '+b.contenido+(p?' · '+p:''))});
 if(r.gel30)L.push('Gel30 × '+r.gel30);if(r.gel45)L.push('Gel45 × '+r.gel45);if(r.guayabas)L.push('Guayaba × '+r.guayabas);
 d.bolsas.forEach(b=>L.push('Bolsa '+b.bolsa+': '+b.maltodextrina_g+' g maltodextrina + '+b.fructosa_g+' g fructosa + '+b.evolytes_g+' g Evolytes ('+b.peso_g+' g)'));
 const rf=r.rellenos_de_agua,n=Array.isArray(rf)?rf.length:+rf;if(n>0)L.push('Rellenos de agua previstos: '+n);
 let t0=0;d.horas.forEach(h=>{const tot=h.bebida.reduce((s,p)=>s+p.ml,0)||1;let c=0;h.bebida.forEach(p=>{if(p.preparar){const m=Math.round(t0+c/tot*h.duracion_min);L.push('Hacia el min '+m+' ('+Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h): '+p.recipiente+' → '+p.preparar)}c+=p.ml});t0+=h.duracion_min});
 const tg=d.parametros.sodio_objetivo_mg_h*d.parametros.duracion_h,fl=Math.round(tg-r.sodio_total_mg),sal=fl>0?'Faltan '+fl+' mg de sodio ≈ '+String(Math.ceil(fl/142.4*2)/2).replace('.',',')+' g de Evolytes HSN (objetivo '+Math.round(tg)+' mg, pauta '+r.sodio_total_mg+' mg)':'Cubierto: la pauta aporta '+r.sodio_total_mg+' mg de '+Math.round(tg)+' mg de objetivo';
 return{L,sal,info:'Pauta '+d.parametros.duracion_h+' h · '+d.parametros.ch_objetivo_g_h+' g CH/h · sodio '+r.sodio_total_mg+' mg · líquido '+r.liquido_total_ml+' ml'}}
function chk(){let e=$('chk');if(!e){e=document.createElement('div');e.id='chk';$('p1').appendChild(e)}
 const D=chkItems();if(!D){e.innerHTML='';return}const st=CHK.cur||(CHK.cur={ck:{},t:'',s:'',n:''}),sv=CHK.saved||[],ip='width:100%;box-sizing:border-box;border:0;border-radius:14px;background:var(--soft);padding:9px 12px;font:inherit;color:inherit;margin-top:6px',
  bt=(a,t)=>'<button data-cs="'+a+'" style="border:0;border-radius:99px;padding:8px 14px;background:var(--btn);color:var(--onbtn);font:inherit;font-size:.8rem;cursor:pointer">'+t+'</button>';
 e.innerHTML='<div class="card kp" style="margin-top:12px"><b>Checklist pre-salida</b><div class="mono" style="color:var(--mute);font-size:.68rem;margin:2px 0 6px">'+esc(D.info)+'</div>'+D.L.map(t=>'<label style="display:flex;gap:8px;align-items:flex-start;font-size:.86rem;padding:5px 0"><input type="checkbox" data-ck="'+esc(t)+'"'+(st.ck[t]?' checked':'')+' style="margin-top:3px"><span>'+esc(t)+'</span></label>').join('')+
  '<input data-cf="t" aria-label="Temperatura prevista" placeholder="Temperatura prevista" value="'+esc(st.t||'')+'" style="'+ip+'"><div style="'+ip+';font-size:.84rem"><small class="mono" style="color:var(--mute);display:block">SALES EXTRA (AUTOMÁTICO)</small>'+esc(D.sal)+'</div><input data-cf="n" aria-label="Notas" placeholder="Notas" value="'+esc(st.n||'')+'" style="'+ip+'"><div style="display:flex;gap:8px;margin-top:10px">'+bt('save','Guardar')+bt('clear','Desmarcar todo')+'</div>'+
  (sv.length?'<details style="margin-top:12px"><summary>Guardadas ('+sv.length+')</summary>'+sv.map((s,i)=>'<div style="margin-top:10px;font-size:.82rem"><b>'+esc(s.n)+'</b> <span class="mono" style="color:var(--mute)">'+esc(s.d)+'</span><div style="white-space:pre-line;margin-top:4px">'+esc(s.i.join('\n')+(s.t?'\nTemperatura: '+s.t:'')+(s.s?'\nSales: '+s.s:'')+(s.nt?'\nNotas: '+s.nt:''))+'</div><button data-cs="del'+i+'" style="border:0;background:none;color:var(--mute);cursor:pointer;padding:4px 0;font:inherit;font-size:.78rem">Borrar</button></div>').join('')+'</details>':'')+'</div>'}
document.addEventListener('change',e=>{const c=e.target.closest('[data-ck]');if(c){CHK.cur.ck[c.dataset.ck]=c.checked;chkS()}});
document.addEventListener('input',e=>{const c=e.target.closest('[data-cf]');if(c&&CHK.cur){CHK.cur[c.dataset.cf]=c.value;chkS()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b||!CHK.cur)return;const a=b.dataset.cs,D=chkItems();
 if(a==='clear')CHK.cur.ck={};else if(a==='save'&&D){CHK.saved=[{n:D.info,d:new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),i:D.L.map(t=>(CHK.cur.ck[t]?'✓ ':'○ ')+t),t:CHK.cur.t,s:D.sal,nt:CHK.cur.n}].concat(CHK.saved||[]).slice(0,10)}else if(a.slice(0,3)==='del'){(CHK.saved||[]).splice(+a.slice(3),1)}
 chkS();chk()});
{const r0=render;render=function(){r0.apply(this,arguments);chk()}}
const efd=()=>UP.cal?UP.cal.act.filter(a=>a.ty==='bici'&&a.ef!=null).sort((a,b)=>a.d<b.d?-1:1):[];
function efc(){const A=efd();if(!A.length)return'';const W=340,H=130,L=36,B=22,v=A.map(a=>a.ef),lo=Math.floor(Math.min(...v)*20)/20,hi=Math.max(Math.ceil(Math.max(...v)*20)/20,lo+.05),t0=Date.parse(A[0].d),t1=Date.parse(A[A.length-1].d),x=d=>L+(W-L-10)*(t1>t0?(Date.parse(d)-t0)/(t1-t0):.5),y=q=>8+(H-B-8)*(1-(q-lo)/(hi-lo)),dm=d=>d.slice(8)+'/'+d.slice(5,7);
 let s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Factor de eficiencia" style="margin-top:8px">';
 [lo,(lo+hi)/2,hi].forEach(q=>s+='<line x1="'+L+'" x2="'+(W-6)+'" y1="'+y(q).toFixed(1)+'" y2="'+y(q).toFixed(1)+'" style="stroke:var(--bar)"/><text x="'+(L-4)+'" y="'+(y(q)+3).toFixed(1)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+f(q,2)+'</text>');
 s+='<polyline fill="none" stroke-width="2" style="stroke:var(--acc)" points="'+A.map(a=>x(a.d).toFixed(1)+','+y(a.ef).toFixed(1)).join(' ')+'"/>'+A.map(a=>'<circle cx="'+x(a.d).toFixed(1)+'" cy="'+y(a.ef).toFixed(1)+'" r="3" style="fill:var(--lime);stroke:var(--acc)"/>').join('')+'<text x="'+L+'" y="'+(H-6)+'" font-size="9" style="fill:var(--mute)">'+dm(A[0].d)+'</text><text x="'+(W-6)+'" y="'+(H-6)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+dm(A[A.length-1].d)+'</text></svg>';
 return '<div class="card" style="margin-top:12px"><b>Factor de eficiencia (EF)</b><div class="mono" style="color:var(--mute);font-size:.68rem;margin-top:2px">Potencia normalizada / pulso medio · salidas de bici</div>'+s+'</div>'}
var PRS={sel:null};
function prDet(){const el=$('prDet');if(!el)return;if(!PRS||!PRS.sel){el.innerHTML='';return}
 const A=(UP.cal?UP.cal.act:[]).filter(a=>a.d===PRS.sel&&a.st==='carrera').sort((a,b)=>(b.tss||0)-(a.tss||0))[0];
 el.innerHTML=A?detCard(Object.assign({k:'a'},A),A.d,'pc'):'<div class="card" style="margin-top:12px"><p class="note">No hay actividad registrada ese día en el calendario. Carga el archivo de Calendario con esa fecha.</p><button data-pc="1" style="border:0;border-radius:99px;padding:8px 14px;background:var(--btn);color:var(--onbtn);cursor:pointer">Cerrar</button></div>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pr],[data-pc]');if(b){PRS.sel=b.dataset.pc?null:(PRS.sel===b.dataset.pr?null:b.dataset.pr);season();return}const z=e.target.closest('#p2 [data-z]');if(z){CLN.z=CLN.z===z.dataset.z?null:z.dataset.z;season()}});
var INI={sel:null,h:null};
function ini(){const e=$('ini');if(!e)return;
 const td=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),d5=new Date(Date.parse(td)-5*864e5).toISOString().slice(0,10),cl=UP.cal||{act:[],plan:[]},mk=k=>a=>Object.assign({k:k},a),
  H=cl.act.filter(a=>a.d===td).map(mk('a')).concat(cl.plan.filter(a=>a.d===td).map(mk('p'))),
  U=cl.act.filter(a=>a.d<td&&a.d>=d5).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,5).map(mk('a')),
  P=cl.plan.filter(a=>a.d>td).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).slice(0,5).map(mk('p')),
  n=FIT.ctl.length,c=FIT.ctl[n-1],a=FIT.atl[n-1],hh=(v,l,h)=>'<div class="hero"><div class="big">'+v+'<span>'+l+'</span></div><div class="hint">'+h+'</div></div>',
  row=(it,key)=>{const p=it.k==='p',G=['var(--emerald-light), var(--emerald)','var(--gold), var(--amber)','var(--coral), var(--gold)','var(--success), var(--emerald)'],n=+key.slice(1);return '<div class="activity-item" data-ik="'+key+'" role="button" tabindex="0"><div class="activity-avatar" style="background:linear-gradient(135deg,'+G[n%4]+')">'+(n+1)+'</div><div class="activity-content"><p class="activity-text"><strong>'+esc(it.n)+'</strong></p><span class="activity-time">'+new Date(it.d+'T00:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})+' · '+(it.s?tz(it.s):'—')+(p?'':(it.km!=null?' · '+f(it.km,0)+' km':''))+(it.tss!=null?' · '+f(it.tss,0)+' TSS':'')+(p?' · planificada':'')+'</span></div></div>'},
  det=(arr,pre)=>{const sl=pre==='h'?(INI.h==null?null:'h'+INI.h):INI.sel;if(sl&&sl[0]===pre){const it=arr[+sl.slice(1)];if(it)return detCard(it,it.d,pre==='h'?'ih':'ic')}return''},
  sec=(t,arr,pre,empty)=>'<h2>'+t+'</h2>'+(arr.length?'<div class="glass-card activity-card'+(pre==='p'?' kp':'')+'"><div class="activity-list">'+arr.map((it,i)=>row(it,pre+i)).join('')+'</div></div>'+det(arr,pre):'<p class="note">'+empty+'</p>'),
  t0=new Date();t0.setHours(0,0,0,0);
 const nx=EV.map(x=>({n:x[0],i:x[2],p:x[3],d:new Date(x[1]+'T00:00:00')})).map(x=>Object.assign(x,{days:Math.round((x.d-t0)/864e5)})).filter(x=>x.days>=0)[0],
  R=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),cur=R[R.length-1],em=UP.cal?'':' Carga un archivo de calendario en Settings.';
 e.innerHTML='<h2 style="margin-top:0">CTL, ATL y TSB · '+fmtD(FD0+(n-1)*864e5)+'</h2>'+ctlCards()+
  sec('Sesión del día',H,'h','No hay sesión en el calendario para hoy.'+em)+sec('Últimas 5 sesiones',U,'u','Sin sesiones realizadas en los 5 días anteriores.'+em)+sec('Próximas 5 sesiones',P,'p','No hay sesiones pendientes en el calendario.'+em)+
  '<h2>Siguiente prueba</h2>'+(nx?'<div class="sg">'+nextCard(nx,'eye')+'</div>':'<p class="note">No hay pruebas pendientes.</p>')+
  '<h2>FTP actual</h2>'+(cur?'<div class="kpis"><div class="kpi"><small>FTP</small><b>'+cur.ftp+' W</b><br><i>'+FMTL(cur.d)+'</i></div><div class="kpi"><small>W/kg</small><b>'+f(cur.ftp/cur.kg,2)+'</b><br><i>con '+f(cur.kg)+' kg</i></div></div>':'<p class="note">Sin registros de FTP.</p>')}
document.addEventListener('click',e=>{const k=e.target.closest('[data-ik]');if(k){const key=k.dataset.ik;if(key[0]==='h'){const i=+key.slice(1);INI.h=INI.h===i?null:i}else INI.sel=INI.sel===key?null:key;ini();return}if(e.target.closest('[data-ih]')){INI.h=null;ini();return}if(e.target.closest('[data-ic]')){INI.sel=null;ini();return}const z=e.target.closest('#p9 [data-z]');if(z){CLN.z=CLN.z===z.dataset.z?null:z.dataset.z;ini()}});
function alerts(){const td=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),age=d=>Math.round((Date.parse(td)-Date.parse(String(d).slice(0,10)))/864e5),A=[],G=[],STALE=3,ad=(t,tb,id)=>{A.push(t);G.push([tb,id])};
 const mx=a=>(Array.isArray(a)?a:[]).reduce((m,x)=>x&&x.d&&(!m||x.d>m)?x.d:m,null),fd=d=>new Date(String(d).slice(0,10)+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
 if(window.AFFERR&&AFFERR.save)A.push('No se pudo guardar en este dispositivo (almacenamiento lleno o bloqueado). Descarga una copia en Settings → Copia de seguridad completa.',8,'bkp');
 if(window.AFFLOAD&&AFFLOAD.fail.length)A.push('No se pudieron cargar: '+AFFLOAD.fail.map(n=>n+'.json').join(', ')+'. Los datos pueden estar desactualizados; revisa la Action de GitHub.',8,'sst');
 const upd=UP.upd||{},lastBie=mx((UP.bie||[]).filter(r=>r&&['hrv','rhr','sl','w'].some(k=>r[k]!=null))),lastCtl=mx(UP.tem&&UP.tem.ctl);
 [['Bienestar',upd.bie,lastBie],['Temporada (CTL/ATL)',upd.tem,lastCtl],['Calendario',upd.cal,null]].forEach(([n,u,l])=>{
  if(!u&&!l){ad(n+': archivo sin cargar.',8,'fall');return}
  const ku=u?age(u):0,kl=l?age(l):0;
  if(u&&ku>=STALE)ad(n+': desactualizado. El archivo es del '+fd(u)+' (hace '+ku+' días).',8,'fall');
  else if(l&&kl>=STALE)ad(n+': desactualizado. El último dato es del '+fd(l)+' (hace '+kl+' días).',8,'fall')});
 if(!upd.ren)ad('Rendimiento: archivo sin cargar.',8,'fall');else{const k=age(upd.ren);if(k>15)ad('Rendimiento: '+k+' días sin actualizar el archivo.',8,'fall')}
 const R=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),l=R[R.length-1];if(!l)ad('FTP: sin registros.',8,'ftpreg');else{const m=new Date(l.d+'T00:00:00');m.setMonth(m.getMonth()+3);if(m<new Date())ad('FTP: sin registros desde hace '+Math.floor(age(l.d)/30)+' meses.',8,'ftpreg')}
 let bk=0;try{bk=+localStorage.getItem('aff-backup-ts')||0}catch(e){}
 if(!bk)ad('Copia de seguridad: aún no has descargado ninguna (Settings → Copia de seguridad completa).',8,'bkp');else{const k=Math.floor((Date.now()-bk)/864e5);if(k>=14)ad('Copia de seguridad: la última fue hace '+k+' días.',8,'bkp')}
 try{const t=window.AFFCIERRE&&AFFCIERRE.alerta();if(t)ad(t,8,'cierre')}catch(e){}
 ALERT_GO=G;return A}
var BELL={open:null},ALERT_GO=[];
const ALERT_LBL={bkp:'Settings › Copia de seguridad',sst:'Settings › Estado de los archivos',fall:'Settings › Cargar archivos',ftpreg:'Settings › Registro de FTP',cierre:'Settings › Cierre de temporada'};
function goAlert(i){const g=(ALERT_GO||[])[i];if(!g)return;BELL.open=false;bell();tab(g[0]);setTimeout(()=>{let el=$(g[1]);if(el&&g[1]==='fall')el=el.closest('.card')||el;if(!el)return;el.style.scrollMarginTop='84px';try{el.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}const o=el.style.boxShadow,tr=el.style.transition;el.style.transition='box-shadow .3s';el.style.boxShadow='0 0 0 3px var(--coral)';setTimeout(()=>{el.style.boxShadow=o;el.style.transition=tr},2400)},80)}
function bell(){const A=alerts(),p=$('alerts');if(!p)return;if(BELL.open===null)BELL.open=A.length>0;$('bdot').style.display=A.length?'block':'none';
 p.hidden=!BELL.open;p.innerHTML=A.length?'<b>Alertas</b>'+A.map((x,i)=>{const g=ALERT_GO[i];return g?'<button type="button" data-ai="'+i+'" style="display:block;width:100%;text-align:left;border:0;border-top:1px solid var(--bar);background:transparent;color:inherit;font:inherit;padding:9px 0;cursor:pointer">'+esc(x)+'<span class="mono" style="display:block;color:var(--acc);font-size:.7rem;margin-top:3px">Ir a '+esc(ALERT_LBL[g[1]]||'Settings')+' ›</span></button>':'<p>'+esc(x)+'</p>'}).join('')+'<p class="mono" style="color:var(--mute);font-size:.7rem">Toca una alerta para ir a donde resolverla. Pulsa la campana para cerrar.</p>':'<b>Todo al día</b><p>No hay alertas.</p>';
 p.querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>goAlert(+b.dataset.ai))}
$('bell').onclick=()=>{BELL.open=!BELL.open;bell()};
{const root=document.documentElement,tb=$('theme-toggle'),ap=t=>{root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}tb.querySelector('.icon-sun').style.display=t==='light'?'none':'block';tb.querySelector('.icon-moon').style.display=t==='light'?'block':'none'};let th='light';try{th=localStorage.getItem('theme')||'light'}catch(e){}ap(th);tb.onclick=()=>ap(root.getAttribute('data-theme')==='light'?'dark':'light')}
$('mtog').onclick=()=>$('sidebar').classList.toggle('open');document.addEventListener('click',e=>{const sb=$('sidebar');if(sb.classList.contains('open')&&!sb.contains(e.target)&&!$('mtog').contains(e.target))sb.classList.remove('open')});
function blk(a){if(a.k!=='p'||!a.bl||!a.bl.length)return'';
 const T=a.bl.reduce((s,b)=>s+b.s,0),W=320,H=84,hh=z=>10+z*10.5;let x=0,sv='';
 a.bl.forEach(b=>{const w=b.s/T*W,y1=hh(b.z),y2=hh(b.z2||b.z),c=ZCP[b.z-1];
  sv+='<polygon points="'+x.toFixed(1)+','+H+' '+x.toFixed(1)+','+(H-y1).toFixed(1)+' '+(x+w).toFixed(1)+','+(H-y2).toFixed(1)+' '+(x+w).toFixed(1)+','+H+'" fill="'+c+'" stroke="#0F110F" stroke-opacity=".25" stroke-width=".5"/>';
  if(w>=26)sv+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-3)+'" font-size="7.5" text-anchor="middle" fill="#0F110F" font-family="Space Mono,monospace">'+(b.s>=90?Math.round(b.s/60)+'′':b.s+'″')+'</text>';x+=w});
 return '<div style="margin-top:14px"><b style="font-size:.92rem;font-weight:600">Estructura del entrenamiento</b><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Estructura del entrenamiento por zonas" style="display:block;margin-top:8px">'+sv+'</svg><div class="mono" style="display:flex;justify-content:space-between;color:var(--mute);font-size:.68rem;margin-top:2px"><span>0</span><span>'+tz(T)+'</span></div><div style="display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:6px;font:500 .66rem \'Space Mono\',monospace;color:var(--mute)">'+ZCP.map((c,i)=>'<span style="display:inline-flex;align-items:center;gap:3px"><i style="width:8px;height:8px;border-radius:50%;background:'+c+';display:inline-block"></i>Z'+(i+1)+'</span>').join('')+'</div></div>'}
function calDet(){const el=$('cdet');if(!el)return;const [d,i]=(CLN.sel||'|').split('|'),a=(CLN.by[d]||[])[+i];if(!a)return;el.innerHTML=detCard(a,d,'cc')}
const cuCell=a=>{const c=a.cu==null?null:Math.round(a.cu),k=c==null||(c>=90&&c<=110)?['var(--lime)','#0F110F']:c>=80&&c<=120?['var(--warn)','#0F110F']:['#D8453A','#fff'];return '<div><small>Cumplimiento</small>'+(c==null?'<b>—</b>':'<b style="background:'+k[0]+';color:'+k[1]+';padding:2px 10px;border-radius:99px;display:inline-block">'+c+' %</b>')+'</div>'};
const dcCell=a=>{const v=a.dc;return '<div><small>Pw:Hr</small><b>'+(v==null?'—':'<i style="width:9px;height:9px;border-radius:50%;display:inline-block;margin-right:6px;background:'+(v<3?'#6DBE7A':v<5?'#F2DC4B':v<=8?'#F08A5D':'#D8453A')+'"></i>'+f(v,1)+' %')+'</b></div>'};
function detCard(a,d,cl){
 const R=(k,v)=>'<div><small>'+k+'</small><b>'+v+'</b></div>',RZ=(z,k,v)=>'<button data-z="'+z+'" aria-pressed="'+(CLN.z===z)+'"><small>'+k+' ▾</small><b>'+v+'</b></button>',n=(v,u,dd)=>v==null?'—':f(v,dd||0)+(u||''),T=a.s?hm(a.s/3600):'—',p=a.k==='p';
 const g=p?R('Tiempo',T)+R('IF',n(a.iff,'',2))+R('TSS',n(a.tss)):R('Tiempo',T)+R('Km',n(a.km,' km',1))+RZ('p','Potencia media',n(a.pm,' W'))+R('Potencia normalizada',n(a.np,' W'))+RZ('h','Pulso medio',n(a.fc,' ppm'))+R('Desnivel',n(a.de,' m'))+R('IF',n(a.iff,'',2))+R('TSS',n(a.tss))+R('EF',n(a.ef,'',2))+dcCell(a)+cuCell(a)+R('Sensaciones',a.fe?face(a.fe,16)+FEL[a.fe-1][0]:'—');
 const st=p?(a.ps&&a.ps.length?'<ol class="cpl">'+a.ps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'<p class="mono" style="color:var(--mute);font-size:.78rem">Sin pasos detallados.</p>'):'';
 return '<div class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><b style="font-size:1.1rem;font-weight:600">'+esc(a.n)+'</b><div class="mono" style="color:var(--mute);font-size:.78rem">'+FMTL(d)+'</div></div><span style="display:flex;gap:8px;align-items:center"><span class="tag'+(p?' d':'')+'">'+(p?'Planificada':'Realizada')+'</span><button data-'+cl+'="1" aria-label="Cerrar" style="border:0;border-radius:50%;width:30px;height:30px;background:var(--btn);color:var(--onbtn);cursor:pointer">✕</button></span></div><div class="cs">'+g+'</div>'+zpan(a)+blk(a)+st+'</div>'}
$('p7').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='cp'||b.id==='cn'){CLN.m+=b.id==='cp'?-1:1;CLN.sel=null;cal();return}if(b.dataset.z){CLN.z=CLN.z===b.dataset.z?null:b.dataset.z;calDet();return}if(b.dataset.cc){CLN.sel=null;CLN.z=null;cal();return}if(b.dataset.k){CLN.sel=CLN.sel===b.dataset.k?null:b.dataset.k;CLN.z=null;cal();try{$('cdet').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(x){}}});
const NJ={temporada:TEMP_L,bienestar:'Bienestar',rendimiento:'Rendimiento',calendario:'Calendario'},SLOT={t3:['temporada'],wel:['bienestar'],ren:['rendimiento'],cal:['calendario']};
const D5={'5s':5,'1min':60,'5min':300,'10min':600,'20min':1200,'60min':3600};
const pw=o=>{const r={};Object.entries(o||{}).forEach(([k,v])=>{const s=D5[String(k).toLowerCase().replace(/\s/g,'')]||(+k>0?+k:0);if(s&&v!=null&&isFinite(+v))r[s]=Math.round(+v)});return r};
function loadFile(slot,txt){
 const msg=(m,ok)=>{const e=document.querySelector('[data-m="'+slot+'"]');if(e){e.textContent=({ev:'Pruebas',t3:'Temporada',wel:'Bienestar',ren:'Rendimiento',cal:'Calendario'})[slot]+': '+m;e.className='upm'+(ok?' ok':'')}};
 try{
  const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);let j=null;try{j=JSON.parse(txt)}catch(e){}
  if(slot==='ev'){
   if(j&&j.tipo&&!Array.isArray(j))return msg('Tipo de archivo no reconocido.');
   const T=parseTable(txt);if(detect(T)!=='ev')return msg('No se reconoce el formato del archivo. Revisa las columnas esperadas.');
   const r=parseEv(T);if(!r.length)return msg('No se han encontrado pruebas válidas.');UP.ev=mergeManualEvents(r);EV=UP.ev;UP.upd.ev=today;msg(r.length+' pruebas cargadas; se conservan también las pruebas creadas manualmente.',1)}
  else{
   if(!j||!j.tipo)return msg('Este apartado se actualiza con el archivo .json que te preparo cuando me lo pides.');
   if(!NJ[j.tipo])return msg('No se reconoce el tipo de archivo.');
   if(!SLOT[slot].includes(j.tipo))return msg('Este archivo es de '+NJ[j.tipo]+'. Cárgalo en esa pestaña.');
   const upd=pd(j.actualizado)||today;
   if(j.tipo==='temporada'){
    const act=(j.actividades||[]).filter(a=>pd(a.fecha)&&pd(a.fecha)>=SEASON0),ca=(j.ctl_atl||[]).filter(x=>pd(x.fecha)&&pd(x.fecha)>=SEASON0&&x.ctl!=null&&x.atl!=null);
    if(!act.length&&!ca.length)return msg('El archivo no tiene datos desde el '+s0txt()+'.');
    const rd=[],ot=[];act.forEach(a=>{const s=+a.segundos||0;if(s<=0)return;const tp=String(a.tipo).toLowerCase(),d=pd(a.fecha);if(tp==='bici')rd.push([d,+a.km||0,s,+a.desnivel||0,+a.tss||0]);else ot.push([d,tp==='fuerza'?'F':tp==='caminata'?'C':'O',s])});
    const dts=[...act.map(a=>pd(a.fecha)),...ca.map(x=>pd(x.fecha))].sort(),d0=j.desde?pd(j.desde):dts[0],d1=j.hasta?pd(j.hasta):dts[dts.length-1],ins=d=>d>=d0&&d<=d1,cm=(a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0,rd2=rd.filter(r=>ins(r[0])),ot2=ot.filter(r=>ins(r[0])),ca2=ca.filter(x=>ins(pd(x.fecha)));
    UP.tem={act:{rd:RD.filter(r=>!ins(r[0])).concat(rd2).sort(cm),ot:OT.filter(r=>!ins(r[0])).concat(ot2).sort(cm),du:(DU>d1?DU:d1)},ctl:((UP.tem&&UP.tem.ctl)||[]).filter(x=>!ins(x.d)).concat(ca2.map(x=>({d:pd(x.fecha),ctl:+x.ctl,atl:+x.atl}))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)};UP.upd.tem=upd;
    msg(rd2.length+' salidas de bici y '+ca2.length+' días de CTL/ATL cargados ('+FMTL(d0)+' – '+FMTL(d1)+'); lo anterior a ese rango se conserva.',1)}
   else if(j.tipo==='bienestar'){
    const d=(j.datos||[]).map(x=>({d:pd(x.fecha),hrv:x.hrv==null?null:+x.hrv,rhr:x.fc_reposo==null?null:+x.fc_reposo,sl:x.sueno_h==null?null:+x.sueno_h,w:x.peso==null?null:+x.peso})).filter(x=>x.d&&x.d>=SEASON0);
    if(!d.length)return msg('El archivo no tiene datos desde el '+s0txt()+'.');const ds=d.map(x=>x.d).sort(),d0=j.desde?pd(j.desde):ds[0],d1=j.hasta?pd(j.hasta):ds[ds.length-1],ins=x=>x.d>=d0&&x.d<=d1,N=d.filter(ins);
    UP.bie=(UP.bie||[]).filter(x=>!ins(x)).concat(N).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);UP.upd.bie=upd;msg(N.length+' días cargados ('+FMTL(d0)+' – '+FMTL(d1)+'); lo anterior a ese rango se conserva.',1)}
   else if(j.tipo==='calendario'){
    const nn=v=>v==null||v===''?null:+v;
    const act=(j.actividades||[]).map(a=>({d:pd(a.fecha),n:String(a.nombre||'Actividad'),ty:String(a.tipo||'bici').toLowerCase(),s:nn(a.segundos),km:nn(a.km),pm:nn(a.pot_media),np:nn(a.pot_norm),fc:nn(a.fc_media),de:nn(a.desnivel),iff:nn(a.if),tss:nn(a.tss),tp:nn(a.tss_plan),st:/carrera|race/i.test(String(a.subtipo||''))?'carrera':'',ef:nn(a.ef),dc:nn(a.pw_hr),sp:nn(a.segundos_plan),fe:fel(a.sensaciones),zp:zz(a.zonas_pot,7),zf:zz(a.zonas_fc,5),cu:a.cumplimiento!=null?nn(a.cumplimiento):(a.tss_plan>0&&a.tss!=null?Math.round(a.tss/a.tss_plan*100):null)})).filter(a=>a.d&&a.d>=SEASON0);
    const plan=(j.planificadas||[]).map(a=>({d:pd(a.fecha),n:String(a.nombre||'Entrenamiento'),s:nn(a.segundos),iff:nn(a.if),tss:nn(a.tss),bl:(Array.isArray(a.bloques)?a.bloques:[]).map(b=>({s:+b.segundos,z:Math.round(+b.zona),z2:b.zona_fin!=null&&+b.zona_fin>=1&&+b.zona_fin<=7?Math.round(+b.zona_fin):null})).filter(b=>b.s>0&&b.z>=1&&b.z<=7),ps:(Array.isArray(a.pasos)?a.pasos:String(a.pasos||'').split('\n')).map(x=>String(x.texto||x)).filter(x=>x.trim())})).filter(a=>a.d&&a.d>=SEASON0);
    if(!act.length&&!plan.length)return msg('El archivo no tiene actividades desde el '+s0txt()+'.');
    const ds=act.concat(plan).map(a=>a.d).sort(),d0=j.desde?pd(j.desde):ds[0],d1=j.hasta?pd(j.hasta):ds[ds.length-1],ins=a=>a.d>=d0&&a.d<=d1,o=UP.cal||{act:[],plan:[]},cmp=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0,A=act.filter(ins),P=plan.filter(ins);
    UP.cal={act:o.act.filter(a=>!ins(a)).concat(A).sort(cmp),plan:o.plan.filter(a=>!ins(a)).concat(P).sort(cmp)};UP.upd.cal=upd;msg(A.length+' actividades y '+P.length+' planificadas cargadas ('+FMTL(d0)+' – '+FMTL(d1)+'); lo anterior a ese rango se conserva.',1)}
   else{
    const t=pw((j.temporada27||{}).potencias),u=pw((j.u45||{}).potencias),h0=pw((j.historico||{}).potencias);
    if(![t,u,h0].some(o=>Object.keys(o).length))return msg('El archivo no contiene potencias.');
    const dj=j.durabilidad,mj=j.marcas,du=dj?{f:pk(dj.fresco),kj:Object.fromEntries(Object.entries(dj.kj||{}).filter(([k])=>+k>0).map(([k,v])=>[k,pk(v)]))}:(UP.ren&&UP.ren.du)||null,mk=mj?{test:pk(mj.test),competicion:pk(mj.competicion),rodaje:pk(mj.rodaje)}:(UP.ren&&UP.ren.mk)||null;
    const prev=(UP.ren&&UP.ren.h)||PCD.h,h={};[5,60,300,600,1200,3600].forEach(s=>{const m=Math.max(prev[s]||0,h0[s]||0,t[s]||0,u[s]||0);if(m)h[s]=m});
    UP.ren={t,u,h,ef:j.eftp&&j.eftp.valor?{fecha:pd(j.eftp.fecha)||upd,valor:Math.round(+j.eftp.valor)}:(UP.ren&&UP.ren.ef)||null,du:du,mk:mk};UP.upd.ren=upd;msg('Potencias cargadas. El histórico conserva la mejor marca de cada duración.',1)}
  }
  applyUP();saveUP();refreshAll();updBars();fz()
 }catch(e){msg('No se ha podido leer el archivo.')}}
$('fall').addEventListener('change',e=>{const fs=[...e.target.files],res=[];Promise.all(fs.map(fl=>fl.text().then(t=>{let j=null;try{j=JSON.parse(t)}catch(x){}if(j&&!Array.isArray(j)&&(j.tipo==='nutricion'||(!j.tipo&&Array.isArray(j.dias)))){const r=window.NUT?NUT.load(j,fl.name):{ok:0,m:'módulo no disponible'};if(r.ok){UP.upd.nut=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);saveUP();refreshAll()}res.push(fl.name+' \u2192 Nutrición: '+r.m);return}const tp=j&&!Array.isArray(j)&&j.tipo,sl=tp?({temporada:'t3',bienestar:'wel',rendimiento:'ren',calendario:'cal'})[tp]||'ev':'ev';loadFile(sl,t);const m=document.querySelector('[data-m="'+sl+'"]');res.push(fl.name+' \u2192 '+(m?m.textContent:''))}).catch(er=>res.push(fl.name+' \u2192 no se pudo leer ('+((er&&er.message)||'error')+')')))).then(()=>{const r=$('fres');if(r)r.innerHTML=res.map(x=>'<div class="upm">'+esc(x)+'</div>').join('');e.target.value=''})});

$('dd').textContent=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}).toUpperCase();
{const h=new Date().getHours();$('pt').textContent=(h<6?'Buenas noches':h<13?'Buenos días':h<21?'Buenas tardes':'Buenas noches')+', Alfredo.'}
$('out').addEventListener('click',e=>{const b=e.target.closest('[data-exp]');if(b)exportar(b.dataset.exp)});
try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{if(d){DLS=d;render()}}).catch(()=>{})}catch(e){}
/* Autocarga de datos si la web se sirve por http(s), lee datos/*.json que genera la Action de GitHub.
   Usa el mismo cargador que los archivos manuales. Sin red o en local no hace nada. */
(function(){if(!/^https?:$/.test(location.protocol))return;
 const F=[['t3','temporada'],['wel','bienestar'],['ren','rendimiento'],['cal','calendario']];
 const go=()=>Promise.all(F.map(([sl,n])=>fetch('datos/'+n+'.json',{cache:'no-store'}).then(x=>x.ok?x.text():null).catch(()=>null).then(t=>({sl,n,t})))).then(rs=>{
  rs.forEach(({sl,n,t})=>{if(!t){AFFLOAD.fail.push(n);return}try{loadFile(sl,t)}catch(e){AFFLOAD.fail.push(n)}});
  AFFLOAD.done=true;try{bell()}catch(e){}});
 /* config.json es opcional: si falta o no se lee, se queda el inicio de temporada guardado (o el 9 nov 2026) */
 fetch('datos/config.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).catch(()=>null).then(c=>{
  const s=c&&c.inicio_temporada;
  if(typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))){
   /* Cierre de temporada pendiente (v100): mientras config.json no tenga el inicio nuevo, la web se queda con el inicio nuevo
      que se eligió al cerrar; cuando coincide, el cierre se da por completado. Si trae otra fecha, manda config.json. */
   let mk=null;try{mk=JSON.parse(localStorage.getItem('aff-cierre-v1')||'null')}catch(e){}
   if(mk&&mk.nuevo){
    if(s===mk.nuevo){try{localStorage.removeItem('aff-cierre-v1')}catch(e){}}
    else if(mk.anterior&&s===mk.anterior.inicio){window.AFFSEASON.cfgPend=s;try{if(window.AFFCIERRE)AFFCIERRE.refresh()}catch(e){}try{bell()}catch(e){}go();return}
    else{try{localStorage.removeItem('aff-cierre-v1')}catch(e){}}}
   if(s!==SEASON0){try{localStorage.setItem('aff-season-v1',JSON.stringify({start:s,ts:Date.now()}));if(JSON.parse(localStorage.getItem('aff-season-v1')).start===s){location.reload();return}}catch(e){}}
   else if(SEASON_SRC!=='config'){SEASON_SRC='config';try{sett()}catch(e){}}}
  go()});
})();
if(SEASON0!==SEASON_DEF){FIT={ctl:[0],atl:[0]};RD=[];OT=[];DU=SEASON0;PCD.t={};PC.t={}}
applyUP();updBars();sync();render();season();cycles();fz();bien();rend();cal();dur();chk();sett();ini();bell();tab(9);initStore();
