/* AFF · aff-turnobase.js (v157) — Preparación diaria, entrega 5: bases de HRV, FC en reposo y sueño por tipo de turno (Bienestar › Por turno) y respuesta individual a la carga (Rendimiento). SOLO LECTURA.
   Qué hace:
   1. «Bases por turno» (Bienestar › Por turno): mediana de HRV, FC en reposo y sueño de los últimos TB.DIAS días en cada tipo de día del registro de turnos
      (mañana, tarde, libre, noche 1.ª, noche seguida, tras noche; las mismas categorías que AFFTURN.cat) frente a una referencia = mañana + tarde + libre. Una diferencia es «relevante» con
      los mismos umbrales que el resto de la web (AFFSIG: HRV = umbral individual, FC reposo +3 lpm, sueño ±1 h). Pocos días por tipo = base provisional o sin base.
   2. Efecto en el estado de recuperación (solo informativo): cada dato diario se corrige por el desvío de su tipo de día (con peso n/(n+TB.SHRINK): con pocos días casi no corrige) y se vuelve a calcular
      el estado EXACTAMENTE con AFFPREP.readiness (la función de Inicio y del Planificador), cambiando durante la llamada las series de BI por las corregidas y restaurándolas siempre después.
      Se cuenta cuántos días habrían cambiado de estado. NO cambia lo que ven Inicio, el Planificador ni el veredicto: siguen usando la base general.
   3. «Respuesta individual» (Rendimiento): tras cada sesión de bici clasificada por zonas (umbral, VO2max/anaeróbico, salida larga, tempo/sweet spot y, como control, rodaje Z1–Z2), cuántos días tardan
      el HRV y la FC en reposo en volver a tu base de los 14 días previos (con las series corregidas por turno si hay registro). El seguimiento termina el día de la siguiente sesión exigente (umbral, VO2max/anaeróbico o salida larga): después ya no se sabe de cuál es el efecto. Se estima con Kaplan–Meier (cuenta las sesiones cuyo seguimiento se corta).
      «Vuelve» = HRV no por debajo de base − TB.RUIDO × desviación diaria (en escala log) / FC no por encima de base + TB.RUIDO × desviación diaria (mínimo 1 lpm). Máximo TB.RESP_MAX días de seguimiento.
   NO escribe nada (sin claves nuevas en localStorage), NO toca aff-core.js, aff-bienestar.js, aff-turnos.js, aff-preparacion.js ni el Planificador. Para desactivarlo basta quitar su línea de index.html (y la del CSS).
   Dato del día D = noche D−1 → D (regla de aff-turnos.js): el efecto de una sesión del día s se mide desde s+1.
   Todas las constantes TB.* son provisionales. API: window.AFFTBASE = { version, cfg, bases, offsets, ajustadas, estadoConBase, comparar, respuesta, tipoAct, calcular, mount }. */
(function(){try{
if(window.AFFTBASE)return;

/* ---------- constantes ajustables (todas provisionales) ---------- */
const TB={
 DIAS:84,           /* días (hasta hoy) de las bases por turno: 12 semanas, para seguir tu forma actual */
 MIN_BASE:14,       /* días con dato por tipo para considerar una base «firme» */
 MIN_PROV:7,        /* días mínimos para mostrar una base (provisional); por debajo, «sin base» */
 MIN_ADJ:3,         /* días mínimos de un tipo para corregir sus datos */
 SHRINK:7,          /* peso de la corrección = n / (n + SHRINK) (con n = 7 se aplica la mitad) */
 RESP_BASE:14,RESP_BASE_MIN:7, /* base de la respuesta: mediana de los 14 días previos a la sesión, ≥ 7 datos */
 RESP_MAX:4,        /* días de seguimiento tras la sesión */
 RUIDO:.5,          /* «ha vuelto» = dentro de 0,5 desviaciones diarias de tu base */
 HRV_SD_MIN:.04,RHR_SD_MIN:1, /* suelo del ruido diario: 4 % (log) y 1 lpm */
 PREVIA_LIBRE:1,   /* 1 = solo sesiones sin otra exigente el día anterior (si no, el efecto de las dos se mezcla) */
 MIN_SES:3,         /* sesiones mínimas de un tipo para mostrar su mediana */
 UMBRAL_MIN:8,      /* min en Z5 (umbral) para «umbral» */
 VO2_MIN:3,         /* min en Z6–Z7 para «VO2max / anaeróbico» (como AFFPREP.cfg.CALIDAD_MIN) */
 FONDO_MIN:180,TEMPO_MIN:15,Z2_MIN:45, /* min de salida larga · min en Z3–Z4 de tempo/SS · min mínimos de un rodaje de control */
 CAMBIOS_VER:6      /* días con cambio de estado que se enumeran */
};

/* ---------- utilidades ---------- */
const DAY=864e5,rd=Math.round,ISO=/^\d{4}-\d{2}-\d{2}$/;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uOf=s=>Date.parse(s+'T00:00:00Z'),isoOf=u=>new Date(u).toISOString().slice(0,10);
const addD=(s,n)=>isoOf(uOf(s)+n*DAY);
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const B0u=()=>{try{return typeof B0!=='undefined'&&isFinite(B0)?+B0:Date.UTC(2026,6,1)}catch(e){return Date.UTC(2026,6,1)}};
const idx=iso=>rd((uOf(iso)-B0u())/DAY);
const isoI=i=>isoOf(B0u()+i*DAY);
const BIo=()=>{try{return typeof BI!=='undefined'&&BI&&Array.isArray(BI.hrv)?BI:null}catch(e){return null}};
const UPo=()=>{try{return typeof UP!=='undefined'&&UP?UP:null}catch(e){return null}};
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const SG=(x,d)=>{if(x==null||!isFinite(x))return'—';const r=Number(Number(x).toFixed(d||0));return(r>0?'+':r<0?'−':'±')+F(Math.abs(r),d)};
const val=(a,i,sleep)=>{if(!a||i<0||i>=a.length)return null;let v=a[i];if(v==null||v===''||!isFinite(v))return null;v=+v;if(sleep&&v>24)v/=3600;return v>0?v:null};
const med=a=>{if(!a||!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const qnt=(a,p)=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),k=(s.length-1)*p,f=Math.floor(k),c=Math.ceil(k);return s[f]+(s[c]-s[f])*(k-f)};
const sdv=a=>{if(a.length<3)return null;const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/(a.length-1))};
const sdLn=a=>sdv(a.map(Math.log));

/* ---------- turnos ---------- */
const catOf=iso=>{try{return window.AFFTURN&&typeof AFFTURN.cat==='function'?AFFTURN.cat(iso):null}catch(e){return null}};
const ORD=['M','T','D','N1','S','P'],REFC=['M','T','D'];
const LAB={M:'Mañana',T:'Tarde',D:'Libre',N1:'Noche 1.ª',S:'Noche seguida',P:'Tras noche'};
const SUB={N1:'previa',S:'diurno',P:'diurno'};
const FLD={hrv:['hrv',false],rhr:['rhr',false],sleep:['sl',true]};
const KEYS=['hrv','rhr','sleep'];

/* ---------- 1 · bases por turno ---------- */
function umbralHrv(vals){try{if(window.AFFSIG&&typeof AFFSIG.hrvThreshold==='function')return AFFSIG.hrvThreshold(vals).thr}catch(e){}return .08}
function umbralFijo(k){try{if(window.AFFSIG&&AFFSIG.T)return k==='rhr'?AFFSIG.T.rhr:AFFSIG.T.sleep}catch(e){}return k==='rhr'?3:1}
const stat=a=>({n:a.length,med:med(a),p25:qnt(a,.25),p75:qnt(a,.75)});
function bases(hoy,dias){
 hoy=hoy||isoToday();dias=dias||TB.DIAS;
 const B=BIo(),R={hoy,dias,cats:{},ref:null,registrados:0,estado:'ok',umbral:null};
 if(!B){R.estado='sin_datos';return R}
 const i1=idx(hoy),i0=i1-dias+1,acc={},ref={hrv:[],rhr:[],sleep:[],dias:0};
 ORD.forEach(c=>acc[c]={hrv:[],rhr:[],sleep:[],dias:0});
 for(let i=i0;i<=i1;i++){
  const c=catOf(isoI(i));if(!c||!acc[c])continue;R.registrados++;
  let any=false;
  KEYS.forEach(k=>{const v=val(B[FLD[k][0]],i,FLD[k][1]);if(v!=null){acc[c][k].push(v);if(REFC.indexOf(c)>=0)ref[k].push(v);any=true}});
  if(any){acc[c].dias++;if(REFC.indexOf(c)>=0)ref.dias++}}
 if(!R.registrados){R.estado='sin_turnos';return R}
 R.ref={dias:ref.dias,hrv:stat(ref.hrv),rhr:stat(ref.rhr),sleep:stat(ref.sleep)};
 R.umbral={hrv:umbralHrv(ref.hrv),rhr:umbralFijo('rhr'),sleep:umbralFijo('sleep')};
 ORD.forEach(c=>{
  const t=acc[c],o={cat:c,dias:t.dias,hrv:stat(t.hrv),rhr:stat(t.rhr),sleep:stat(t.sleep),d:{},rel:{}};
  o.conf=t.dias>=TB.MIN_BASE?'base':t.dias>=TB.MIN_PROV?'provisional':'sin_base';
  KEYS.forEach(k=>{
   const m=o[k].med,r=R.ref[k].med;
   if(m==null||r==null||!(R.ref[k].n>=TB.MIN_PROV)){o.d[k]=null;o.rel[k]=0;return}
   const d=k==='hrv'?m/r-1:m-r;o.d[k]=d;
   const thr=R.umbral[k];
   o.rel[k]=o.conf==='sin_base'?0:Math.abs(d)>=thr?(k==='sleep'?(d<0?-1:1):k==='rhr'?(d>0?-1:1):(d<0?-1:1)):0; /* -1 = peor, 1 = mejor */
  });
  R.cats[c]=o});
 return R}

/* corrección por tipo de día: relativa a la mediana de la referencia, atenuada por n/(n+SHRINK) */
function offsets(hoy,dias){
 const R=bases(hoy,dias),off={hrv:{},rhr:{},sleep:{},ok:false,base:R};
 if(R.estado!=='ok'||!R.ref)return off;
 ORD.forEach(c=>{
  const o=R.cats[c];KEYS.forEach(k=>{
   const n=o[k].n,m=o[k].med,r=R.ref[k].med;
   if(n<TB.MIN_ADJ||m==null||r==null||R.ref[k].n<TB.MIN_PROV){off[k][c]=0;return}
   const w=n/(n+TB.SHRINK);
   off[k][c]=k==='hrv'?w*(Math.log(m)-Math.log(r)):w*(m-r);
   if(off[k][c]!==0)off.ok=true})});
 return off}
function ajustadas(off){
 const B=BIo(),out={hrv:[],rhr:[],sleep:[]};
 if(!B)return out;
 KEYS.forEach(k=>{
  const a=B[FLD[k][0]]||[],sl=FLD[k][1];
  for(let i=0;i<a.length;i++){
   const v=val(a,i,sl);if(v==null){out[k].push(null);continue}
   const c=catOf(isoI(i)),o=c&&off&&off[k]?off[k][c]||0:0;
   let x=k==='hrv'?v*Math.exp(-o):v-o;
   out[k].push(x>0&&isFinite(x)?x:null)}});
 return out}

/* estado de recuperación con las series corregidas: AFFPREP.readiness real con BI sustituido solo durante la llamada */
function estadoConBase(fecha,adj){
 const B=BIo();
 if(!B||!window.AFFPREP||typeof AFFPREP.readiness!=='function'||!adj)return null;
 const o={hrv:B.hrv,rhr:B.rhr,sl:B.sl};
 try{B.hrv=adj.hrv;B.rhr=adj.rhr;B.sl=adj.sleep;return AFFPREP.readiness(fecha)}
 catch(e){return null}
 finally{B.hrv=o.hrv;B.rhr=o.rhr;B.sl=o.sl}}
const EST=['normal','precaucion','comprometida'];
function comparar(hoy,adj,dias){
 hoy=hoy||isoToday();dias=dias||TB.DIAS;
 const C={hoy,dias,n:0,nCat:0,cambios:[],de:{},hoyEst:null};
 if(!window.AFFPREP||typeof AFFPREP.readiness!=='function'||!adj)return C;
 const i1=idx(hoy);
 for(let i=i1-dias+1;i<=i1;i++){
  const d=isoI(i),a=AFFPREP.readiness(d);
  if(EST.indexOf(a.estado)<0){ if(d===hoy)C.hoyEst={d,cat:catOf(d),gen:a.estado,tur:null,motG:a.motivos||[],motT:[]}; continue}
  const b=estadoConBase(d,adj);
  if(!b||EST.indexOf(b.estado)<0){ if(d===hoy)C.hoyEst={d,cat:catOf(d),gen:a.estado,tur:b?b.estado:null,motG:a.motivos||[],motT:b?b.motivos||[]:[]}; continue}
  C.n++;const c=catOf(d);if(c)C.nCat++;
  const k=a.estado+'>'+b.estado;C.de[k]=(C.de[k]||0)+1;
  if(a.estado!==b.estado)C.cambios.push({d,cat:c,de:a.estado,a:b.estado});
  if(d===hoy)C.hoyEst={d,cat:c,gen:a.estado,tur:b.estado,motG:a.motivos||[],motT:b.motivos||[]}}
 return C}

/* ---------- 2 · respuesta individual ---------- */
const SEV=['vo2','umbral','fondo','tempo','z2'];
const TLAB={vo2:'VO2max / anaeróbico',umbral:'Umbral',fondo:'Salida larga',tempo:'Tempo / Sweet Spot',z2:'Control: rodaje Z1–Z2'};
const TSUB={vo2:'≥ '+TB.VO2_MIN+' min en Z6–Z7',umbral:'≥ '+TB.UMBRAL_MIN+' min en Z5',fondo:'≥ '+TB.FONDO_MIN/60+' h',tempo:'≥ '+TB.TEMPO_MIN+' min en Z3–Z4',z2:'sin lo anterior, ≥ '+TB.Z2_MIN+' min'};
function tipoAct(a){
 const zp=a&&Array.isArray(a.zp)&&a.zp.length>=7?a.zp.map(x=>+x||0):null;
 if(!zp)return null; /* sin zonas no se clasifica (no se adivina por el nombre) */
 const mins=(+a.s||0)/60,vo=zp[5]+zp[6],um=zp[4],mid=zp[2]+zp[3];
 if(vo>=TB.VO2_MIN*60)return'vo2';
 if(um>=TB.UMBRAL_MIN*60)return'umbral';
 if(mins>=TB.FONDO_MIN)return'fondo';
 if(mid>=TB.TEMPO_MIN*60)return'tempo';
 return mins>=TB.Z2_MIN?'z2':null}
function actsBici(){const U=UPo();return U&&U.cal&&Array.isArray(U.cal.act)?U.cal.act.filter(a=>a&&ISO.test(String(a.d||''))&&a.k!=='p'&&a.ty==='bici'&&+a.s>0):[]}
const EXIG=['vo2','umbral','fondo'];
function seguir(ser,is,L,key,base,sd){
 /* primer día k (1..L) en que el dato vuelve a la base; {t,ev}: t = día del evento o de censura, ev = ¿volvió? */
 let obs=0;
 for(let k=1;k<=L;k++){
  const v=val(ser[key],is+k);if(v==null)continue;obs++;
  const ok=key==='hrv'?Math.log(v)>=Math.log(base)-TB.RUIDO*sd:v<=base+Math.max(TB.RUIDO*sd,TB.RHR_SD_MIN);
  if(ok)return{t:k,ev:true,obs}}
 return{t:L,ev:false,obs,nd:obs===0}}
/* Kaplan–Meier discreto sobre los días 1..RESP_MAX */
function km(L){
 const out={n:L.length,S:[],med:null,p1:null,p2:null,cens:0,eventos:0};
 if(!L.length)return out;
 let S=1;
 for(let k=1;k<=TB.RESP_MAX;k++){
  const riesgo=L.filter(x=>x.t>=k).length,d=L.filter(x=>x.ev&&x.t===k).length;
  if(riesgo>0)S*=1-d/riesgo;
  out.S.push(S);if(out.med==null&&S<=.5)out.med=k}
 out.eventos=L.filter(x=>x.ev).length;out.cens=L.length-out.eventos;
 out.p1=1-out.S[0];out.p2=TB.RESP_MAX>=2?1-out.S[1]:null;
 return out}
function respuesta(hoy,ser){
 hoy=hoy||isoToday();
 const B=BIo(),R={hoy,sesiones:[],tipos:{},nTot:0,nUsadas:0,ajustada:false};
 if(!B)return R;
 ser=ser||{hrv:B.hrv,rhr:B.rhr};
 const iH=idx(hoy),dias={};
 actsBici().forEach(a=>{const t=tipoAct(a);if(!t)return;const p=dias[a.d];if(!p||SEV.indexOf(t)<SEV.indexOf(p))dias[a.d]=t});
 const exig=d=>EXIG.indexOf(dias[d])>=0;
 Object.keys(dias).sort().forEach(d=>{
  const t=dias[d],is=idx(d);if(is>=iH)return;
  R.nTot++;
  const s={d,tipo:t,usada:false,motivo:null,hrv:null,rhr:null};
  if(TB.PREVIA_LIBRE&&exig(isoI(is-1))){s.motivo='previa';R.sesiones.push(s);return}
  /* el seguimiento llega hasta el día de la siguiente sesión exigente (inclusive: su dato es el de la noche anterior) */
  let L=Math.min(TB.RESP_MAX,iH-is);
  for(let k=1;k<=L;k++)if(exig(isoI(is+k))){L=k;break}
  if(L<1){s.motivo='reciente';R.sesiones.push(s);return}
  const bh=[],br=[];
  for(let i=is-TB.RESP_BASE;i<is;i++){const h=val(ser.hrv,i),r=val(ser.rhr,i);if(h!=null)bh.push(h);if(r!=null)br.push(r)}
  if(bh.length>=TB.RESP_BASE_MIN){
   const base=med(bh),sd=Math.max(sdLn(bh)||0,TB.HRV_SD_MIN),x=seguir(ser,is,L,'hrv',base,sd),v1=val(ser.hrv,is+1);
   s.hrv=Object.assign(x,{base,sd,L,delta1:v1!=null?v1/base-1:null})}
  if(br.length>=TB.RESP_BASE_MIN){
   const base=med(br),sd=sdv(br)||0,x=seguir(ser,is,L,'rhr',base,sd),v1=val(ser.rhr,is+1);
   s.rhr=Object.assign(x,{base,sd,L,delta1:v1!=null?v1-base:null})}
  if(!s.hrv&&!s.rhr){s.motivo='base';R.sesiones.push(s);return}
  s.usada=true;R.nUsadas++;R.sesiones.push(s)});
 SEV.forEach(t=>{
  const L=R.sesiones.filter(s=>s.tipo===t),A=L.filter(s=>s.usada);
  const ag=key=>{
   const ok=A.filter(s=>s[key]&&!s[key].nd),K=km(ok.map(s=>s[key])),d1=ok.map(s=>s[key].delta1).filter(x=>x!=null);
   return Object.assign(K,{delta1:med(d1),nd1:d1.length})};
  R.tipos[t]={tipo:t,n:L.length,nUsadas:A.length,hrv:ag('hrv'),rhr:ag('rhr')}});
 return R}

/* ---------- cálculo conjunto ---------- */
function calcular(hoy){
 hoy=hoy||isoToday();
 const off=offsets(hoy),B=BIo(),adj=B&&off.ok?ajustadas(off):null;
 const C={hoy,off,base:off.base,cmp:null,resp:null,respAdj:false};
 if(adj){try{C.cmp=comparar(hoy,adj)}catch(e){console.error('Bases por turno',e)}}
 let ser=null;if(adj)ser={hrv:adj.hrv,rhr:adj.rhr};
 C.resp=respuesta(hoy,ser);C.respAdj=!!ser;
 return C}

/* ---------- pintado ---------- */
const ESTN={normal:'Normal',precaucion:'Precaución',comprometida:'Recuperación comprometida',sin_datos:'Sin datos suficientes',sin_dato_hoy:'Sin dato de hoy'};
const kchip=c=>{const m={M:['M',''],T:['T',''],D:['D',''],N1:['N',''],S:['N',' seg'],P:['D',' ring']}[c];return'<i class="tn-sh '+m[0]+m[1]+'" aria-hidden="true">'+(m[0]==='D'?'L':m[0])+'</i>'};
const MARK={'-1':'▼','1':'▲'};
function celda(o,k){
 const s=o[k];if(!s||s.med==null)return'<td>—</td>';
 const d=o.d[k],dec=k==='sleep'?1:0;
 let sub='';
 if(d!=null)sub=k==='hrv'?SG(d*100,0)+' %':SG(d,k==='sleep'?1:0)+(k==='rhr'?' lpm':' h');
 const rel=o.rel[k];
 return'<td'+(rel?' class="tb-rel tb-r'+(rel<0?'w':'g')+'"':'')+'>'+F(s.med,dec)+(sub?'<small>'+(rel?MARK[rel]+' ':'')+sub+'</small>':'')+'</td>'}
function htmlBases(C){
 const R=C.base;
 let h='<div class="bw-h"><h2>Bases por turno</h2><span>últimos '+(R?R.dias:TB.DIAS)+' días · mediana</span></div>';
 const pie='<p class="note tb-pie">Solo informativo: Inicio, el Planificador y el veredicto siguen usando tu base general de 28 días.</p>';
 if(!R||R.estado==='sin_datos')return h+'<p class="note" style="margin:10px 0 0">No hay datos de bienestar.</p>'+pie;
 if(R.estado==='sin_turnos')return h+'<p class="note" style="margin:10px 0 0">No hay turnos registrados en los últimos '+R.dias+' días. Añádelos en Calendario › Turnos para calcular tus bases por tipo de día.</p><div style="margin-top:10px"><button type="button" class="tn-btn" data-tn-go="'+isoToday()+'">Ir al registro de turnos</button></div>'+pie;
 h+='<table class="tn-tb tb-tb"><colgroup><col style="width:34%"><col style="width:22%"><col style="width:22%"><col style="width:22%"></colgroup><thead><tr><th>Tipo de día</th><th>HRV</th><th>FC</th><th>Sueño</th></tr></thead><tbody>';
 h+='<tr class="tb-ref"><td><span class="tn-who"><span>Referencia<small>M + T + L · n = '+R.ref.dias+'</small></span></span></td>'+KEYS.map(k=>'<td>'+(R.ref[k].med!=null?F(R.ref[k].med,k==='sleep'?1:0):'—')+'</td>').join('')+'</tr>';
 ORD.forEach(c=>{
  const o=R.cats[c],low=o.conf!=='base';
  h+='<tr class="'+(low?'low':'')+'"><td><span class="tn-who">'+kchip(c)+'<span>'+LAB[c]+'<small>n = '+o.dias+(SUB[c]?' · '+SUB[c]:'')+'</small></span></span>'+(o.conf==='sin_base'?'<span class="tn-low">sin base</span>':o.conf==='provisional'?'<span class="tn-low">provisional</span>':'')+'</td>'
   +KEYS.map(k=>o.conf==='sin_base'?'<td>—</td>':celda(o,k)).join('')+'</tr>'});
 h+='</tbody></table><p class="note">HRV en ms, FC en lpm, sueño en h; debajo, la diferencia con la referencia. ▼ / ▲ = diferencia relevante (peor / mejor): HRV ≥ '+F(R.umbral.hrv*100,0)+' % (tu umbral individual), FC ±'+R.umbral.rhr+' lpm, sueño ±'+R.umbral.sleep+' h. «Provisional»: de '+TB.MIN_PROV+' a '+(TB.MIN_BASE-1)+' días; «sin base»: menos de '+TB.MIN_PROV+'.</p>';
 /* efecto en el estado */
 const X=C.cmp;
 h+='<div class="tb-sec"><b>Efecto en tu estado de recuperación</b>';
 if(!C.off.ok||!X){h+='<p class="note">Todavía no hay diferencias entre tipos de día con datos suficientes para corregir tu estado.</p>'}
 else{
  const he=X.hoyEst;
  if(he){
   const g=ESTN[he.gen]||he.gen,t=he.tur?ESTN[he.tur]||he.tur:null;
   h+='<p class="tb-hoy">'+(he.cat?'Hoy es un día de tipo «'+LAB[he.cat]+'»':'Hoy no tiene turno registrado')+': estado con tu base general <b>'+esc(g)+'</b>'+(t?'; con la base por turno <b>'+esc(t)+'</b>'+(he.tur!==he.gen?' <span class="tb-dif">(cambia)</span>':''):'')+'.</p>'}
  const nc=X.cambios.length;
  h+='<p class="tb-k">'+(nc?'Con la base por turno <b>'+nc+' de '+X.n+'</b> días con dato habrían tenido otro estado.':'Con la base por turno <b>ninguno</b> de los '+X.n+' días con dato habría cambiado de estado.')+'</p>';
  if(nc){
   h+='<ul class="tb-ul">'+X.cambios.slice(-TB.CAMBIOS_VER).reverse().map(x=>'<li><span>'+esc(DLs(x.d))+(x.cat?' · '+esc(LAB[x.cat].toLowerCase()):'')+'</span><b>'+esc(ESTN[x.de]||x.de)+' → '+esc(ESTN[x.a]||x.a)+'</b></li>').join('')+'</ul>'+(nc>TB.CAMBIOS_VER?'<p class="note">Se muestran los '+TB.CAMBIOS_VER+' más recientes.</p>':'')}
  h+='<p class="note">Simulación sobre los mismos '+R.dias+' días con los que se calculan las bases (los datos se corrigen con ellas: no es una prueba independiente). Si un cambio habría sido a «normal», la base general estaba avisando por el turno, no por fatiga.</p>'}
 h+='</div>';
 /* notas */
 const nt=[];
 if(R.registrados<R.dias)nt.push('Hay turno registrado en '+R.registrados+' de los últimos '+R.dias+' días; el resto no cuenta.');
 const bajos=ORD.filter(c=>R.cats[c].conf!=='base').map(c=>LAB[c].toLowerCase());
 if(bajos.length)nt.push('Pocos días (< '+TB.MIN_BASE+') en: '+bajos.join(', ')+'. Las bases se afinarán con el tiempo: Bienestar solo existe desde el 1-7-2026.');
 if(nt.length)h+='<ul class="note tb-n">'+nt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 h+='<details class="tb-det"><summary>Cómo se calcula y límites</summary><ul class="note">'
  +'<li><b>Tipo de día:</b> el de Calendario › Turnos (mañana, tarde, libre, noche 1.ª, noche seguida y día tras noche). El dato del día D es el de la noche D−1 → D.</li>'
  +'<li><b>Base:</b> mediana de los últimos '+R.dias+' días de cada tipo, frente a la mediana de mañana + tarde + libre. Con 1–2 noches seguidas por mes las filas de noche siempre serán provisionales.</li>'
  +'<li><b>Corrección del estado:</b> cada dato se desplaza la diferencia de su tipo de día, multiplicada por n / (n + '+TB.SHRINK+'), y el estado se recalcula con la misma función que Inicio (7 días frente a 28 previos). Aún no se usa en ninguna otra pantalla: decidirlo requiere tu confirmación.</li>'
  +'<li><b>Qué no es:</b> medianas descriptivas; el turno se mezcla con la carga y el día de la semana. Un HRV bajo tras noche puede ser el efecto del sueño diurno y no fatiga de entrenamiento, pero no se puede separar con tan pocos datos.</li></ul></details>';
 return h+pie}
const DLs=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});

function htmlResp(C){
 const R=C.resp;
 let h='<div class="tbr-h"><h2>Respuesta individual a la carga</h2><p class="note">Días que tardan el HRV y la FC en reposo en volver a tu base tras cada tipo de sesión</p></div>';
 const pie='<p class="note tb-pie">Solo informativo: no cambia sesiones ni planes. Con más sesiones de cada tipo la mediana será más fiable.</p>';
 if(!R||!R.nTot)return h+'<p class="note">Todavía no hay sesiones de bici con zonas de potencia para evaluar.</p>'+pie;
 const dias=m=>m==null?'> '+TB.RESP_MAX+' d':F(m,0)+' d';
 const celda=(a,u)=>{
  if(!a||a.n<TB.MIN_SES)return'<td class="tb-na">—<small>n = '+(a?a.n:0)+'</small></td>';
  const d1=a.nd1>=TB.MIN_SES&&a.delta1!=null?'<br>día +1: '+(u==='%'?SG(a.delta1*100,0)+' %':SG(a.delta1,1)+' lpm'):'';
  return'<td class="'+(a.med==null||a.med>=3?'tb-slow':'')+'">'+dias(a.med)+'<small>n = '+a.n+' · '+F(a.p1*100,0)+' % a +1 d'+d1+'</small></td>'};
 h+='<div class="tbr-tw"><table class="tbr-tb"><thead><tr><th>Sesión</th><th>HRV vuelve</th><th>FC vuelve</th></tr></thead><tbody>';
 SEV.forEach(t=>{
  const o=R.tipos[t];
  h+='<tr class="'+(t==='z2'?'tb-ctl':'')+'"><td><b>'+esc(TLAB[t])+'</b><small>'+esc(TSUB[t])+' · '+o.nUsadas+' de '+o.n+' usadas</small></td>'+celda(o.hrv,'%')+celda(o.rhr,'b')+'</tr>'});
 h+='</tbody></table></div>';
 /* lectura */
 const z2=R.tipos.z2.hrv,okz=z2&&z2.n>=TB.MIN_SES,cz=okz?z2.med:undefined;
 const lentos=['vo2','umbral','fondo','tempo'].map(t=>R.tipos[t]).filter(o=>o.hrv.n>=TB.MIN_SES).sort((a,b)=>(b.hrv.med==null?TB.RESP_MAX+1:b.hrv.med)-(a.hrv.med==null?TB.RESP_MAX+1:a.hrv.med));
 if(lentos.length){
  const t=lentos[0],mt=t.hrv.med==null?TB.RESP_MAX+1:t.hrv.med,mc=cz===undefined?null:cz==null?TB.RESP_MAX+1:cz;
  h+='<p class="tb-k">'+(mc!=null&&mt-mc>=1?'El HRV tarda más tras <b>'+esc(TLAB[t.tipo].toLowerCase())+'</b> (mediana '+dias(t.hrv.med)+') que tras un rodaje de control ('+dias(cz)+').':'Entre los tipos con datos suficientes, el HRV no tarda claramente más en volver que tras un rodaje de control'+(mc!=null?' ('+dias(cz)+')':'')+'.')+'</p>'}
 else h+='<p class="tb-k">Aún no hay '+TB.MIN_SES+' sesiones usables de ningún tipo: no se muestra lectura.</p>';
 const nt=[];
 nt.push('Sesiones de bici clasificadas con tus zonas de potencia: '+R.nTot+'; usadas: '+R.nUsadas+'. No se usan las que tienen otra sesión exigente el día anterior ni las de los últimos días sin seguimiento.');
 if(C.respAdj)nt.push('Series corregidas por tipo de día (turno), para que una noche no parezca fatiga.');
 else nt.push('Sin turnos registrados con diferencias medibles: se usan los datos sin corregir (las noches de turno pueden distorsionar).');
 h+='<ul class="note tb-n">'+nt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 h+='<details class="tb-det"><summary>Cómo se calcula y límites</summary><ul class="note">'
  +'<li><b>Base:</b> mediana de los '+TB.RESP_BASE+' días previos a la sesión (mínimo '+TB.RESP_BASE_MIN+' datos). El dato del día D es el de la noche D−1 → D, por eso el efecto se mide desde el día siguiente a la sesión.</li>'
  +'<li><b>«Vuelve» y «a +1 d»:</b> primer día (hasta '+TB.RESP_MAX+') con el HRV no por debajo de la base − '+F(TB.RUIDO,1)+' × tu desviación diaria, o la FC no por encima de la base + '+F(TB.RUIDO,1)+' × tu desviación diaria (mínimo '+TB.RHR_SD_MIN+' lpm). «> '+TB.RESP_MAX+' d»: la mitad o más no ha vuelto en ese plazo. «% a +1 d»: sesiones que ya han vuelto a la mañana siguiente; «día +1»: diferencia mediana de ese día con tu base.</li>'
  +'<li><b>Seguimiento:</b> acaba el día de la siguiente sesión exigente (umbral, VO2max/anaeróbico o salida larga). Las sesiones cortadas así no se descartan: la mediana se estima con Kaplan–Meier, que las cuenta hasta donde se las pudo seguir.</li>'
  +'<li><b>Control:</b> un día normal también queda por debajo de ese límite alguna vez por puro ruido; el rodaje Z1–Z2 muestra cuánto tarda en «volver» sin una carga real. Compara cada tipo con él.</li>'
  +'<li><b>Límites:</b> pocas sesiones por tipo (la temporada empieza el 1-7-2026) y casi a diario seguidas de otra sesión; el HRV diario varía mucho; la sesión se mezcla con sueño, comida, turno y la carga de días previos. Es una descripción de tus datos, no un tiempo de recuperación prescrito. Umbrales provisionales.</li></ul></details>';
 return h+pie}

/* ---------- montaje ---------- */
const SIG={b:'',r:''};
let tmr=0,obsB=null,obsR=null,LAST=null;
function sigDatos(){
 const B=BIo(),U=UPo(),n=window.AFFTURN&&AFFTURN.all?AFFTURN.all():[];
 return[isoToday(),B?B.hrv.length+'/'+B.rhr.length+'/'+(B.sl||[]).length:0,n.length,n.length?n[n.length-1]:'',U&&U.cal&&U.cal.act?U.cal.act.length:0].join('|')}
function vistaBien(){try{return window.AFFBIEN&&typeof AFFBIEN.vista==='function'?AFFBIEN.vista():'tend'}catch(e){return'tend'}}
function aplicaVista(){const el=document.getElementById('tbBase');if(el)el.classList.toggle('bw-off',vistaBien()!=='turno')}
function mountBase(C){
 const root=document.getElementById('bien');if(!root||!root.children.length)return;
 if(!root.querySelector('.tn-done'))return;
 if(window.AFFBIEN&&!root.querySelector('.bw-done'))return;
 let el=document.getElementById('tbBase');
 const s=sigDatos();
 if(el&&el.parentNode===root&&SIG.b===s){aplicaVista();return}
 if(obsB)obsB.disconnect();
 try{
  if(el)el.remove();
  el=document.createElement('div');el.id='tbBase';el.className='card bw-card tb';el.dataset.bw='turno';
  el.innerHTML=htmlBases(C);
   const h2=[].slice.call(root.children).find(x=>x.tagName==='H2'&&/Cómo se clasifica/.test(x.textContent)),dn=root.querySelector('.bw-done');
  if(h2)root.insertBefore(el,h2);else if(dn)root.insertBefore(el,dn);else root.appendChild(el);
  SIG.b=s;aplicaVista()}
 finally{if(obsB)obsB.observe(root,{childList:true})}}
function mountResp(C){
 const root=document.getElementById('rend');if(!root||!root.children.length)return;
 let el=document.getElementById('tbResp');
 const s=sigDatos();
 if(el&&el.parentNode===root&&SIG.r===s)return;
 if(obsR)obsR.disconnect();
 try{
  if(el)el.remove();
  el=document.createElement('div');el.id='tbResp';el.className='card tbr';
  el.innerHTML=htmlResp(C);root.appendChild(el);SIG.r=s}
 finally{if(obsR)obsR.observe(root,{childList:true})}}
function mount(){
 try{
  const rb=document.getElementById('bien'),rr=document.getElementById('rend');
  const needB=rb&&rb.children.length&&!(document.getElementById('tbBase')&&SIG.b===sigDatos()&&document.getElementById('tbBase').parentNode===rb);
  const needR=rr&&rr.children.length&&!(document.getElementById('tbResp')&&SIG.r===sigDatos()&&document.getElementById('tbResp').parentNode===rr);
  if(!needB&&!needR){aplicaVista();return}
  const C=calcular(isoToday());LAST=C;
  if(needB)mountBase(C);
  if(needR)mountResp(C)}
 catch(e){console.error('Bases por turno (aff-turnobase.js)',e)}}
const sched=()=>{clearTimeout(tmr);tmr=setTimeout(mount,200)};
try{const rb=document.getElementById('bien');if(rb){obsB=new MutationObserver(sched);obsB.observe(rb,{childList:true})}}catch(e){console.error('Bases por turno: sin MutationObserver',e)}
try{const rr=document.getElementById('rend');if(rr){obsR=new MutationObserver(sched);obsR.observe(rr,{childList:true})}}catch(e){}
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===5||d.n===6){sched();setTimeout(aplicaVista,0)}});
document.addEventListener('aff-turnos',sched);
document.addEventListener('aff-datos',sched);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sched()});
try{const t1=window.tab;if(typeof t1==='function')window.tab=function(n){const r=t1.apply(this,arguments);try{if(n===5||n===6)sched()}catch(e){}return r}}catch(e){}

window.AFFTBASE={version:'v157',cfg:TB,bases,offsets,ajustadas,estadoConBase,comparar,respuesta,tipoAct,calcular,mount,ultimo:()=>LAST};
setTimeout(sched,0);
}catch(e){try{console.error('Bases por turno (aff-turnobase.js)',e)}catch(x){}}})();
