/* AFF · aff-veredicto.js (v156) — Preparación diaria, entrega 4: «Veredicto del ciclo» en Temporada › Planificador. SOLO LECTURA.
   Qué hace: valora el ciclo vigente del Planificador (4 semanas de 7 días consecutivos desde su fecha de inicio, no lunes–domingo) con datos que la web ya tiene y lo clasifica como
   FLOJO, ADECUADO o EXCESIVO (o «no concluyente»). Pinta UNA tarjeta encima del Planificador. NO cambia sesiones, planes ni datos, NO toca el motor (ENGINE sigue en 53), NO modifica el ciclo siguiente
   y no escribe nada. Para desactivarlo basta quitar su línea de index.html (y la de aff-veredicto.css).
   Qué mira (todo se calcula con funciones que ya existen; no se duplica ninguna regla):
   1. Cumplimiento: TSS real / TSS previsto por semana y del ciclo (AFFP.weeklyReview: mismo emparejamiento sesión–actividad que la revisión semanal). Escala Intervals. El TSS real incluye
      las actividades extra de bici y fuerza de esa semana. Sesiones clave = calidad, test y fondo: hechas / previstas.
   2. Carga frente a tu base: media del TSS real de las semanas de carga (sin descarga) frente a tu CTL de inicio × 7 (la carga semanal que ya sostenías). Por debajo no hay sobrecarga.
   3. Respuesta: rampa de CTL del ciclo (pts/semana), ATL/CTL y TSB mínimo (Intervals) y el veredicto de «Progresión» (AFFPROG: EF, desacople, curva, eFTP; tendencia de los últimos 28 días).
   4. Tolerancia: días del ciclo con estado de recuperación ≠ normal (AFFPREP.readiness, mismo criterio que Inicio) y señales de recuperación del ciclo (AFFP.cycleEvaluation).
   Regla (constantes VC.*, TODAS provisionales):
   - Sin ciclo, ciclo sin empezar o menos de VC.SEM_MIN semanas cerradas: sin veredicto (se muestra el cumplimiento hasta hoy). Con ≥ VC.SEM_MIN semanas cerradas: veredicto PROVISIONAL; con las 4 cerradas: ciclo completo.
   - Cumplimiento bajo (TSS < 80 % o claves < 65 %): el plan no se valora («no concluyente»), salvo que haya a la vez señales claras de fatiga: entonces «excesivo» con confianza baja.
   - EXCESIVO: señales de recuperación ≥ 2 adversas (con ≥ 2 evaluables), o al menos dos de: ≥ 30 % de días con aviso o ≥ 2 días comprometidos · rampa de CTL ≥ +7 pts/sem · carga > 120 % de tu base con aviso/fatiga ·
     forma en retroceso con ≥ 15 % de días con aviso · TSB mínimo ≤ −30.
   - FLOJO (solo en fases general, desarrollo o específica; sin exceso; cumplimiento en rango): carga media < 92 % de tu base Y al menos dos de: CTL cae ≥ 1 pt/sem · la forma no mejora · sin fatiga (TSB mínimo ≥ −10 y < 5 % de días con aviso).
   - ADECUADO: el resto (cumplimiento en rango, sin evidencias de exceso ni de flojedad).
   - «Sin calibrar»: hasta que haya VC.CAL_CICLOS ciclos completos evaluables, los umbrales no están contrastados con tus datos. El veredicto es informativo.
   Usar el veredicto para generar el ciclo siguiente exige tu confirmación expresa y toca el motor: NO está hecho. El ajuste que el motor ya aplica por su cuenta (cycleEvaluation) es independiente y solo se muestra.
   API: window.AFFVER = { version, cfg, calcular(E), gather(hoy), html(R), mount, revisarSemanas, estadoDias, evaluable }. */
(function(){try{
if(window.AFFVER)return;

/* ---------- constantes ajustables (todas provisionales) ---------- */
const VC={
 SEM_MIN:2,               /* semanas cerradas mínimas para emitir un veredicto provisional */
 NSEM:4,                  /* semanas de un ciclo */
 CUMPL_MIN:.80,CUMPL_MAX:1.15, /* TSS real/previsto: por debajo = baja; por encima = superada (límites de la revisión semanal) */
 CLAVE_MIN:.65,CLAVE_OK:.80,   /* fracción de sesiones clave hechas: < .65 baja · ≥ .80 cumple */
 AVISO_ATENC:.15,AVISO_EXC:.30,/* fracción de días con aviso: atención / exceso */
 AVISO_MIN_DIAS:7,        /* días con dato de recuperación mínimos para valorar la tolerancia */
 COMPROM_EXC:2,           /* días «comprometida» a partir de los cuales cuenta como exceso */
 RAMPA_ALTA:7,RAMPA_BAJA:-1,/* pts de CTL por semana */
 RAMPA_MIN_DIAS:14,       /* días mínimos entre el CTL de inicio y el último para calcular la rampa */
 AGUDA_ALTA:1.30,         /* ATL/CTL */
 TSB_ALTO_RIESGO:-30,TSB_SIN_FATIGA:-10,
 CARGA_FLOJA:.92,CARGA_ALTA:1.20, /* carga media de las semanas de carga / (CTL de inicio × 7) */
 FASES_CARGA:['general','development','specific'],
 CAL_CICLOS:2,            /* ciclos completos evaluables para dejar de decir «sin calibrar» */
 CTL_EDAD_MAX:3           /* días máximos sin CTL nuevo */
};

/* ---------- utilidades ---------- */
const DAY=864e5;
const uOf=s=>Date.parse(s+'T00:00:00Z'),isoOf=u=>new Date(u).toISOString().slice(0,10);
const addD=(s,n)=>isoOf(uOf(s)+n*DAY),diffD=(a,b)=>Math.round((uOf(a)-uOf(b))/DAY);
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const nn=v=>v==null||v===''||!isFinite(+v)?null:+v;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d==null?0:d,maximumFractionDigits:d==null?0:d});
const SG=(x,d)=>x==null||!isFinite(x)?'—':(x>0?'+':x<0?'−':'')+F(Math.abs(x),d);
const PC=x=>x==null||!isFinite(x)?'—':F(x*100,0)+' %';
const DL=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const CLAVE=['calidad','calidad2','test','fondo'];

/* ---------- datos de la web ---------- */
const AF=()=>{try{return window.AFFP&&typeof AFFP.getState==='function'?AFFP:null}catch(e){return null}};
function fitDatos(){try{if(typeof FIT!=='undefined'&&FIT&&Array.isArray(FIT.ctl)&&Array.isArray(FIT.atl)&&typeof FD0!=='undefined')return{ctl:FIT.ctl.slice(),atl:FIT.atl.slice(),d0:isoOf(FD0)}}catch(e){}return null}
/* revisión de cada semana del ciclo con la función del Planificador (nada se recalcula aquí) */
function compactar(rv){
 const sess=Array.isArray(rv.sess)?rv.sess:[],k=sess.filter(x=>CLAVE.indexOf(x.pr)>=0);
 return{pT:+rv.planned.tss||0,rT:+rv.done.tss||0,xT:+(rv.extra&&rv.extra.tss)||0,pN:rv.planned.n||0,dN:rv.done.n||0,kP:k.length+(rv.canc||[]).filter(x=>CLAVE.indexOf(x.pr)>=0).length,kD:k.filter(x=>x.done).length,sinEv:sess.filter(x=>x.noEv).length}}
function revisarSemanas(c,hoy){
 const out=[],A=AF();
 (c&&c.weeks||[]).forEach((w,i)=>{
  const dd=w.days||[];if(!dd.length)return;
  const first=dd[0].date,last=dd[dd.length-1].date;
  const o={i,n:i+1,nombre:w.name||('Semana '+(i+1)),first,last,deload:!!w.deload,fase:w.phase||null,faseEt:w.phaseLabel||null,estado:last<hoy?'cerrada':first<hoy?'curso':'futura',rv:null};
  if(o.estado!=='futura'&&A&&typeof A.weeklyReview==='function'){
   try{const rv=o.estado==='cerrada'?A.weeklyReview(c,hoy,i):A.weeklyReview(c,hoy);if(rv&&rv.wi===i&&rv.planned&&rv.done)o.rv=compactar(rv)}catch(e){}}
  out.push(o)});
 return out}
/* estado de recuperación de cada día ya pasado del ciclo (AFFPREP, el mismo que la línea de Inicio) */
function estadoDias(c,hoy){
 const out=[],fin=addD(hoy,-1)<c.end?addD(hoy,-1):c.end;
 for(let d=c.start;d<=fin;d=addD(d,1)){let e='sin_datos';try{if(window.AFFPREP&&typeof AFFPREP.readiness==='function')e=AFFPREP.readiness(d).estado||'sin_datos'}catch(x){}out.push({d,estado:e})}
 return out}
function adaptadas(c){let n=0;try{
 /* v279: la sesión sustituida y su rodaje suave son una sola */
 const sus=new Set((c.weeks||[]).flatMap(w=>(w.hyDisc||[]).map(e=>e.subId).filter(Boolean)));
 (c.weeks||[]).forEach(w=>{n+=(w.hyDisc||[]).filter(e=>!sus.has(e.s&&e.s.hyId)).length;(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&(s.hyAdj||s.nlAntes)&&!sus.has(s.hyId))n++}))})}catch(e){}return n}
function gather(hoy,cicloArg){
 hoy=hoy||isoToday();
 const A=AF(),E={hoy,ciclo:null,previo:null,dias:[],fit:fitDatos(),evalu:null,prog:null,adaptadas:0,aviso:[]};
 if(!A){E.aviso.push('El Planificador no está disponible.');return E}
 let st=null;try{st=A.getState()}catch(e){}
 const c=cicloArg||(st&&st.generated);
 if(!c||!c.start||!c.end||!Array.isArray(c.weeks)||!c.weeks.length)return E;
 const w0=c.weeks.find(w=>!w.deload)||c.weeks[0];
 E.ciclo={start:c.start,end:c.end,fase:w0.phase||null,faseEt:w0.phaseLabel||null,semanas:revisarSemanas(c,hoy)};
 if(c.start<=hoy){
  E.dias=estadoDias(c,hoy);E.adaptadas=adaptadas(c);
  try{if(typeof A.cycleEvaluation==='function'){const ev=A.cycleEvaluation(c);if(ev&&ev.status)E.evalu={status:ev.status,adverse:ev.adverse,available:ev.available,nextLabel:ev.nextLabel,nextFactor:ev.nextFactor,signals:(ev.signals||[]).map(s=>({label:s.label,available:!!s.available,adverse:!!s.adverse,corrobora:!!s.corroborating}))}}}catch(e){}
  try{if(window.AFFPROG&&typeof AFFPROG.calcular==='function'){const P=AFFPROG.calcular(AFFPROG.gather(hoy));if(P&&P.veredicto)E.prog={estado:P.veredicto.estado,m:P.veredicto.m,r:P.veredicto.r,n:P.veredicto.n,inds:[P.ef,P.dc,P.curva,P.eftp].filter(Boolean).map(i=>({id:i.id,nombre:i.nombre,estado:i.estado}))}}}catch(e){}
 }
 /* ciclo anterior (solo para saber si hay ciclos completos con los que calibrar) */
 try{const p=st&&st.previousCycle;if(!cicloArg&&p&&p.start&&p.end&&p.end<hoy&&p.start!==c.start&&Array.isArray(p.weeks)&&p.weeks.length)E.previo={start:p.start,end:p.end,semanas:revisarSemanas(p,hoy)}}catch(e){}
 return E}

/* ---------- cálculo (puro: solo usa E) ---------- */
const fitAt=(fit,d)=>{if(!fit||!ISO.test(d||''))return null;const i=diffD(d,fit.d0);return i>=0&&i<fit.ctl.length&&isFinite(fit.ctl[i])&&isFinite(fit.atl[i])?{ctl:+fit.ctl[i],atl:+fit.atl[i],d}:null};
function evaluable(Y){ /* ciclo completo y con TSS previsto y real en ≥ 3 semanas */
 if(!Y||!Y.semanas||!Y.semanas.length)return false;
 const cer=Y.semanas.filter(s=>s.estado==='cerrada');
 return cer.length===Y.semanas.length&&cer.filter(s=>s.rv&&s.rv.pT>0&&s.rv.rT>0).length>=3}
function calcular(E,cfg){
 const c=cfg||VC,hoy=E.hoy,Y=E.ciclo;
 if(!Y)return{estado:'sin_ciclo',cfg:c,hoy,notas:E.aviso||[]};
 if(Y.start>hoy)return{estado:'no_iniciado',ciclo:Y,cfg:c,hoy,notas:E.aviso||[]};
 const S=Y.semanas,cer=S.filter(s=>s.estado==='cerrada'),cur=S.find(s=>s.estado==='curso')||null,completo=S.length>0&&cer.length===S.length;
 const R={hoy,ciclo:Y,cfg:c,notas:(E.aviso||[]).slice(),evidencias:[],clase:null,confianza:null};
 R.estado=completo?'completo':cer.length>=c.SEM_MIN?'provisional':'sin_veredicto';
 R.nCerradas=cer.length;R.nSemanas=S.length;
 /* calibración */
 const cal=[E.previo,Y].filter(x=>x&&evaluable(x)).length;R.calibracion={n:cal,necesarios:c.CAL_CICLOS,ok:cal>=c.CAL_CICLOS};
 /* 1 · cumplimiento (semanas cerradas; la semana en curso se muestra aparte) */
 const rv=cer.filter(s=>s.rv&&s.rv.pT>0),sP=rv.reduce((a,s)=>a+s.rv.pT,0),sR=rv.reduce((a,s)=>a+s.rv.rT,0);
 const sem=S.filter(s=>s.rv).map(s=>({n:s.n,nombre:s.nombre,first:s.first,last:s.last,estado:s.estado,deload:s.deload,pT:s.rv.pT,rT:s.rv.rT,xT:s.rv.xT,ratio:s.rv.pT>0?s.rv.rT/s.rv.pT:null,kP:s.rv.kP,kD:s.rv.kD,sinEv:s.rv.sinEv}));
 R.semanas=sem;
 const ratio=sP>0?sR/sP:null;
 R.cumpl={ratio,pT:sP,rT:sR,n:rv.length,estado:ratio==null?'nd':ratio<c.CUMPL_MIN?'baja':ratio>c.CUMPL_MAX?'superada':'cumple'};
 const kP=cer.reduce((a,s)=>a+(s.rv?s.rv.kP:0),0),kD=cer.reduce((a,s)=>a+(s.rv?s.rv.kD:0),0),kf=kP>0?kD/kP:null;
 R.clave={p:kP,h:kD,frac:kf,estado:kf==null?'nd':kf<c.CLAVE_MIN?'baja':kf<c.CLAVE_OK?'parcial':'cumple'};
 /* 2 · carga frente a tu base */
 const fit=E.fit,fIni=fitAt(fit,addD(Y.start,-1))||fitAt(fit,Y.start);
 const carga=cer.filter(s=>!s.deload&&s.rv&&s.rv.rT>0);
 const media=carga.length?carga.reduce((a,s)=>a+s.rv.rT,0)/carga.length:null,cron=fIni?fIni.ctl*7:null;
 const rel=media!=null&&cron?media/cron:null;
 R.carga={rel,media,cron,ctlIni:fIni?fIni.ctl:null,n:carga.length,estado:rel==null?'nd':rel<c.CARGA_FLOJA?'baja':rel>c.CARGA_ALTA?'alta':'rango'};
 /* 3 · respuesta */
 let fFin=null;if(fit){for(let d=hoy;diffD(hoy,d)<=c.CTL_EDAD_MAX&&!fFin;d=addD(d,-1))fFin=fitAt(fit,d)}
 let rampa=null,aguda=null,tsbMin=null,ctlStale=false;
 if(fit&&!fFin)ctlStale=true;
 if(fIni&&fFin){const dd=diffD(fFin.d,fIni.d);if(dd>=c.RAMPA_MIN_DIAS)rampa=(fFin.ctl-fIni.ctl)/(dd/7);aguda=fFin.ctl>0?fFin.atl/fFin.ctl:null;
  for(let d=Y.start;d<=fFin.d;d=addD(d,1)){const q=fitAt(fit,d);if(q){const t=q.ctl-q.atl;if(tsbMin==null||t<tsbMin)tsbMin=t}}}
 R.resp={ctlIni:fIni?fIni.ctl:null,ctlFin:fFin?fFin.ctl:null,fFin:fFin?fFin.d:null,rampa,aguda,tsbMin,ctlStale,prog:E.prog?E.prog.estado:null,progInds:E.prog?E.prog.inds:null};
 /* 4 · tolerancia */
 const dd=E.dias||[],con=dd.filter(x=>x.estado==='normal'||x.estado==='precaucion'||x.estado==='comprometida'),prec=con.filter(x=>x.estado==='precaucion').length,comp=con.filter(x=>x.estado==='comprometida').length;
 let racha=0,r=0;dd.forEach(x=>{if(x.estado==='precaucion'||x.estado==='comprometida'){r++;if(r>racha)racha=r}else r=0});
 const prop=con.length>=c.AVISO_MIN_DIAS?(prec+comp)/con.length:null,ev=E.evalu,adv=ev&&ev.available>=2?ev.adverse:null;
 R.tol={dias:dd.length,conDato:con.length,prec,comp,racha,prop,adverse:ev?ev.adverse:null,available:ev?ev.available:null,signals:ev?ev.signals:null,adaptadas:E.adaptadas||0,
  estado:prop==null&&adv==null?'nd':(adv!=null&&adv>=2)||(prop!=null&&prop>=c.AVISO_EXC)||comp>=c.COMPROM_EXC?'mala':(adv!=null&&adv>=1)||(prop!=null&&prop>=c.AVISO_ATENC)?'atencion':'buena'};
 if(ev&&ev.status==='complete'&&ev.nextLabel)R.motor={label:ev.nextLabel,factor:ev.nextFactor};
 /* ---- clasificación ---- */
 const T=R.tol,P=R.resp,fase=Y.fase,faseCarga=c.FASES_CARGA.indexOf(fase)>=0;
 R.fase={clave:fase,etiqueta:Y.faseEt,carga:faseCarga};
 if(R.estado==='sin_veredicto'){R.motivo='Hay '+cer.length+' de '+c.SEM_MIN+' semanas cerradas necesarias para emitir un veredicto.';return finalizar(R,c)}
 if(R.cumpl.estado==='nd'){R.motivo='No hay TSS previsto y real comparable en las semanas cerradas.';R.clase='inconcluso';return finalizar(R,c)}
 /* evidencias de exceso */
 const ex=[],fuerte=adv!=null&&adv>=2;
 if(fuerte)ex.push('Señales de recuperación: '+ev.adverse+' de '+ev.available+' adversas entre el inicio y el final del ciclo.');
 const exSueltas=[];
 if((prop!=null&&prop>=c.AVISO_EXC)||T.comp>=c.COMPROM_EXC)exSueltas.push('Recuperación no normal en '+(T.prec+T.comp)+' de '+T.conDato+' días ('+PC(prop)+')'+(T.comp?', '+T.comp+' comprometidos':'')+'.');
 if(P.rampa!=null&&P.rampa>=c.RAMPA_ALTA)exSueltas.push('Rampa de CTL alta: '+SG(P.rampa,1)+' pts/semana.');
 if(R.carga.rel!=null&&R.carga.rel>c.CARGA_ALTA&&(fuerte||(prop!=null&&prop>=c.AVISO_ATENC)||(P.aguda!=null&&P.aguda>c.AGUDA_ALTA)))exSueltas.push('Carga media del '+PC(R.carga.rel)+' de tu base, con señales de fatiga.');
 if(P.prog==='retroceso'&&prop!=null&&prop>=c.AVISO_ATENC)exSueltas.push('La forma retrocede (Progresión) y hay días con aviso de recuperación.');
 if(P.tsbMin!=null&&P.tsbMin<=c.TSB_ALTO_RIESGO)exSueltas.push('TSB mínimo del ciclo '+SG(P.tsbMin,0)+' (zona de alto riesgo).');
 const nEx=ex.length+exSueltas.length,excesivo=fuerte||exSueltas.length>=2;
 ex.concat(exSueltas).forEach(t=>R.evidencias.push({tipo:'exceso',txt:t}));
 const cumple=R.cumpl.estado!=='baja'&&R.clave.estado!=='baja';
 if(!cumple){
  if(excesivo){R.clase='excesivo';R.confianza='baja';R.motivo='No se completó lo previsto ('+PC(R.cumpl.ratio)+' del TSS, '+(R.clave.frac!=null?PC(R.clave.frac)+' de las sesiones clave':'sesiones clave sin datos')+') y coincide con señales de fatiga.'}
  else{R.clase='inconcluso';R.confianza='baja';R.motivo='Se ejecutó '+PC(R.cumpl.ratio)+' del TSS previsto'+(R.clave.frac!=null?' y '+PC(R.clave.frac)+' de las sesiones clave':'')+': con tan poca ejecución no se puede valorar el plan.'}
  return finalizar(R,c)}
 if(excesivo){R.clase='excesivo';R.confianza=R.estado==='completo'?'media':'baja';return finalizar(R,c)}
 /* evidencias de flojedad */
 const fl=[];
 if(faseCarga&&R.carga.rel!=null&&R.carga.rel<c.CARGA_FLOJA){
  const aux=[];
  if(P.rampa!=null&&P.rampa<=c.RAMPA_BAJA)aux.push('Tu CTL baja '+SG(P.rampa,1)+' pts/semana a lo largo del ciclo.');
  if(P.prog==='estable'||P.prog==='retroceso')aux.push('La forma no mejora (Progresión: '+(P.prog==='estable'?'estancamiento':'retroceso')+').');
  if(prop!=null&&prop<.05&&P.tsbMin!=null&&P.tsbMin>=c.TSB_SIN_FATIGA&&T.comp===0)aux.push('Sin fatiga acumulada: TSB mínimo '+SG(P.tsbMin,0)+' y ningún día con aviso.');
  if(aux.length>=2){fl.push('La carga media de las semanas de carga ('+F(R.carga.media,0)+' TSS/sem) es el '+PC(R.carga.rel)+' de tu base (CTL de inicio × 7 = '+F(R.carga.cron,0)+'): no la supera.');aux.forEach(t=>fl.push(t))}}
 if(fl.length){R.clase='flojo';fl.forEach(t=>R.evidencias.push({tipo:'flojo',txt:t}));R.confianza=R.estado==='completo'?'media':'baja';return finalizar(R,c)}
 /* adecuado */
 R.clase='adecuado';R.confianza=R.estado==='completo'?'media':'baja';
 R.evidencias.push({tipo:'ok',txt:'Ejecución en rango: '+PC(R.cumpl.ratio)+' del TSS previsto'+(R.clave.frac!=null?' y '+PC(R.clave.frac)+' de las sesiones clave':'')+'.'});
 if(R.carga.rel!=null)R.evidencias.push({tipo:'ok',txt:'Carga media del '+PC(R.carga.rel)+' de tu base'+(R.carga.estado==='baja'?' (algo por debajo)':'')+'.'});
 if(T.estado==='buena')R.evidencias.push({tipo:'ok',txt:'Buena tolerancia: '+(T.prop==null?'sin señales adversas':'recuperación no normal en '+PC(T.prop)+' de los días')+'.'});
 if(P.prog==='mejora')R.evidencias.push({tipo:'ok',txt:'La forma mejora (Progresión).'});
 if(!faseCarga&&R.fase.etiqueta)R.evidencias.push({tipo:'info',txt:'Ciclo de «'+R.fase.etiqueta+'»: su objetivo no es subir carga, por eso no se valora como flojo.'});
 return finalizar(R,c)}
function finalizar(R,c){
 const n=R.notas;
 if(R.cumpl&&R.cumpl.estado==='superada')n.push('Has ejecutado más de lo previsto ('+PC(R.cumpl.ratio)+'): el TSS real incluye las actividades extra de bici y fuerza.');
 if(R.semanas&&R.semanas.some(s=>s.sinEv>0))n.push('Hay sesiones sin evento en Intervals: cuentan como no hechas (como en la revisión semanal). Si las hiciste, el cumplimiento sale más bajo de lo real.');
 if(R.resp&&R.resp.ctlStale)n.push('El CTL/ATL de Intervals tiene más de '+c.CTL_EDAD_MAX+' días: la rampa, el TSB y la carga frente a tu base no se calculan.');
 if(R.resp&&R.resp.ctlIni==null&&R.estado!=='sin_veredicto')n.push('Sin CTL de inicio de ciclo: no se compara la carga con tu base.');
 if(R.tol&&R.tol.estado==='nd'&&R.estado!=='sin_veredicto')n.push('Pocos días con dato de recuperación (HRV, FC reposo o sueño): la tolerancia no se valora.');
 if(R.tol&&R.tol.adaptadas>0)n.push(R.tol.adaptadas+' sesión(es) adaptada(s) con «Aplicar» en el Planificador: el cumplimiento se mide contra el plan ya adaptado.');
 if(R.carga&&R.carga.rel!=null)n.push('La base (CTL × 7) incluye todas las actividades de Intervals y el TSS real solo bici y fuerza: la carga frente a la base sale algo más baja de lo real.');
 return R}

/* ---------- pintado ---------- */
const OPEN={sem:false,por:false,como:false};
const ET={cumple:['✓','Cumple'],baja:['▼','Baja'],superada:['▲','Superada'],parcial:['▬','Parcial'],rango:['✓','En el rango'],alta:['▲','Muy alta'],buena:['✓','Buena'],atencion:['▬','Atención'],mala:['▼','Mala'],nd:['○','Sin datos']};
const pill=(k,txt)=>{const e=ET[k]||ET.nd;return'<span class="vc-st vc-'+k+'"><i aria-hidden="true">'+e[0]+'</i>'+esc(txt||e[1])+'</span>'};
const fila=(t,sub,val,k,txt)=>'<div class="vc-r vc-'+k+'"><div class="vc-l"><b>'+esc(t)+'</b><small>'+sub+'</small></div><div class="vc-rt">'+(val?'<span class="vc-dv">'+esc(val)+'</span>':'')+pill(k,txt)+'</div></div>';
const CL={flojo:['▼','Flojo'],adecuado:['✓','Adecuado'],excesivo:['▲','Excesivo'],inconcluso:['○','No concluyente'],nd:['○','Sin veredicto']};
function html(R){
 const c=R.cfg;let h='<div class="card vc" data-vc-root>';
 const cab=(sub,pillK,pillT)=>'<div class="vc-h"><div><h2>Veredicto del ciclo</h2><p class="note">'+sub+'</p></div>'+(pillK?'<span class="vc-v vc-'+pillK+'" role="status"><i aria-hidden="true">'+CL[pillK][0]+'</i> '+esc(pillT||CL[pillK][1])+'</span>':'')+'</div>';
 const pie='<p class="note vc-pie">Solo informativo: no cambia sesiones ni el ciclo, y no se usa para generar el siguiente. Hacerlo toca el motor y requiere tu confirmación expresa.</p>';
 if(R.estado==='sin_ciclo')return h+cab('Planificador · solo lectura','nd','Sin ciclo')+'<p class="vc-top">Genera un ciclo en el Planificador para ver su veredicto.</p>'+pie+'</div>';
 const Y=R.ciclo,rango=DL(Y.start)+' – '+DL(Y.end);
 if(R.estado==='no_iniciado')return h+cab('Ciclo del '+rango+' · solo lectura','nd','Sin empezar')+'<p class="vc-top">El ciclo empieza el '+DL(Y.start)+'. El veredicto aparece cuando haya semanas cerradas.</p>'+pie+'</div>';
 const etapa=R.estado==='completo'?'Ciclo completo':R.estado==='provisional'?'Provisional · '+R.nCerradas+' de '+R.nSemanas+' semanas cerradas':R.nCerradas+' de '+R.nSemanas+' semanas cerradas';
 const hoySem=(Y.semanas.find(s=>s.estado==='curso')||{}).n;
 h+=cab('Ciclo del '+rango+' · '+etapa+(R.estado!=='completo'&&hoySem?' · semana '+hoySem+' en curso':'')+(R.calibracion.ok?'':' · sin calibrar'),R.clase||'nd',R.clase?null:'Sin veredicto');
 let top;
 if(!R.clase)top=R.motivo||'Sin veredicto todavía.';
 else if(R.clase==='excesivo')top='Plan exigente en exceso para tu estado: '+(R.motivo?esc(R.motivo):'la carga ejecutada coincide con señales de fatiga.');
 else if(R.clase==='flojo')top='Plan flojo: se ejecutó lo previsto, pero no superó tu carga habitual y la forma no mejora.';
 else if(R.clase==='adecuado')top='Plan adecuado: ejecución en rango, carga sin pasarse y sin señales de fatiga relevantes.';
 else top=R.motivo?esc(R.motivo):'No concluyente.';
 if(R.clase&&R.estado==='provisional')top+=' <span class="vc-prov">Provisional: puede cambiar al cerrar el ciclo.</span>';
 if(!R.clase&&R.motivo)top=esc(top);
 h+='<p class="vc-top">'+top+'</p>';
 if(R.evidencias.length)h+='<ul class="vc-ev">'+R.evidencias.map(e=>'<li class="vc-e-'+e.tipo+'"><i aria-hidden="true">'+(e.tipo==='exceso'?'!':e.tipo==='flojo'?'↓':e.tipo==='ok'?'✓':'i')+'</i><span>'+esc(e.txt)+'</span></li>').join('')+'</ul>';
 /* filas */
 const f=[],K=R.cumpl,Q=R.clave,G=R.carga,P=R.resp,T=R.tol;
 f.push(K.estado==='nd'?fila('Cumplimiento del TSS','Sin TSS previsto y real en semanas cerradas','','nd'):fila('Cumplimiento del TSS',F(K.rT,0)+' real frente a '+F(K.pT,0)+' previstos · '+K.n+' semana(s) cerrada(s)',PC(K.ratio),K.estado));
 f.push(Q.estado==='nd'?fila('Sesiones clave','Sin sesiones clave en semanas cerradas','','nd'):fila('Sesiones clave (calidad, test y fondo)',Q.h+' de '+Q.p+' hechas',PC(Q.frac),Q.estado));
 f.push(G.estado==='nd'?fila('Carga frente a tu base','Hace falta una semana de carga cerrada y el CTL de inicio','','nd'):fila('Carga frente a tu base',F(G.media,0)+' TSS/sem de media en '+G.n+' semana(s) de carga · base: CTL '+F(G.ctlIni,0)+' × 7 = '+F(G.cron,0),PC(G.rel),G.estado,G.estado==='baja'?'Bajo la base':G.estado==='alta'?'Muy alta':'En el rango'));
 const progTxt=P.prog==='mejora'?'mejora':P.prog==='estable'?'estancamiento':P.prog==='retroceso'?'retroceso':'sin datos';
 const respSub=(P.ctlIni!=null&&P.ctlFin!=null?'CTL '+F(P.ctlIni,1)+' → '+F(P.ctlFin,1)+' ('+DL(P.fFin)+')':'Sin CTL comparable')+(P.aguda!=null?' · ATL/CTL '+F(P.aguda,2):'')+(P.tsbMin!=null?' · TSB mínimo '+SG(P.tsbMin,0):'')+' · forma (Progresión): '+progTxt;
 f.push('<div class="vc-r vc-ctx"><div class="vc-l"><b>Respuesta</b><small>'+esc(respSub)+'</small></div><div class="vc-rt">'+(P.rampa!=null?'<span class="vc-dv">'+SG(P.rampa,1)+' pts/sem</span>':'')+pill(P.prog==='mejora'?'cumple':P.prog==='retroceso'?'baja':P.prog?'parcial':'nd',P.prog?'Forma: '+progTxt:null)+'</div></div>');
 f.push(T.estado==='nd'?fila('Tolerancia','Pocos días con dato de recuperación','','nd'):fila('Tolerancia',(T.conDato?'Precaución '+T.prec+' · comprometida '+T.comp+' · racha máx. '+T.racha+' d':'')+(T.available!=null?' · señales del ciclo: '+T.adverse+' de '+T.available+' adversas':''),T.prop!=null?(T.prec+T.comp)+' de '+T.conDato+' días':'',T.estado));
 h+='<div class="vc-rows">'+f.join('')+'</div>';
 /* semanas */
 if(R.semanas&&R.semanas.length)h+='<details class="vc-det" data-vc="sem"'+(OPEN.sem?' open':'')+'><summary>Semana a semana</summary><div class="vc-tw"><table><thead><tr><th>Semana</th><th class="n">Previsto</th><th class="n">Real</th><th class="n">%</th><th class="n">Clave</th></tr></thead><tbody>'+
  R.semanas.map(s=>'<tr><td>S'+s.n+' · '+DL(s.first)+(s.deload?' <small>descarga</small>':'')+(s.estado==='curso'?' <small>en curso, hasta ayer</small>':'')+'</td><td class="n">'+F(s.pT,0)+'</td><td class="n">'+F(s.rT,0)+'</td><td class="n">'+(s.ratio==null?'—':PC(s.ratio))+'</td><td class="n">'+(s.kP?s.kD+'/'+s.kP:'—')+'</td></tr>').join('')+
  '</tbody></table></div><p class="note">TSS en escala Intervals. Previsto = sesiones del ciclo ya transcurridas y pruebas con carga estimada; real = bici y fuerza de esos días, extras incluidos. Las semanas de 7 días consecutivos desde el inicio del ciclo.</p></details>';
 /* notas */
 if(R.notas.length)h+='<ul class="note vc-n">'+R.notas.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
 if(R.motor)h+='<p class="note">Ajuste que el motor ya aplica por su cuenta al siguiente ciclo (evaluación existente, independiente de este veredicto): <b>'+esc(R.motor.label)+'</b>.</p>';
 /* cómo se calcula */
 h+='<details class="vc-det" data-vc="como"'+(OPEN.como?' open':'')+'><summary>Cómo se calcula y límites</summary><ul class="note">'+
  '<li><b>Ciclo:</b> semanas de 7 días consecutivos desde la fecha de inicio. Veredicto provisional desde '+c.SEM_MIN+' semanas cerradas; completo con las '+R.nSemanas+'.</li>'+
  '<li><b>No concluyente:</b> TSS real &lt; '+PC(c.CUMPL_MIN)+' de lo previsto o sesiones clave &lt; '+PC(c.CLAVE_MIN)+'. Sin ejecución no se juzga el plan.</li>'+
  '<li><b>Excesivo:</b> ≥ 2 señales de recuperación adversas, o al menos dos de: ≥ '+PC(c.AVISO_EXC)+' de días con aviso o ≥ '+c.COMPROM_EXC+' comprometidos · rampa de CTL ≥ +'+c.RAMPA_ALTA+' pts/sem · carga &gt; '+PC(c.CARGA_ALTA)+' de tu base con fatiga · forma en retroceso con avisos · TSB mínimo ≤ '+SG(c.TSB_ALTO_RIESGO,0)+'.</li>'+
  '<li><b>Flojo:</b> solo en fases general, desarrollo o específica. Carga media &lt; '+PC(c.CARGA_FLOJA)+' de tu base y, además, al menos dos de: CTL cae ≥ '+Math.abs(c.RAMPA_BAJA)+' pt/sem · la forma no mejora · sin fatiga.</li>'+
  '<li><b>Adecuado:</b> el resto con ejecución en rango.</li>'+
  '<li><b>Qué no es:</b> CTL, ATL y TSB son indicadores de modelo, no mediciones. La «forma» es la tendencia de los últimos 28 días (Progresión), no solo de este ciclo. Todos los umbrales son provisionales'+(R.calibracion.ok?'':' y aún no se han contrastado con ciclos completos tuyos ('+R.calibracion.n+' de '+R.calibracion.necesarios+')')+'. Un ciclo se valora con pocos datos: tómalo como orientación, no como sentencia.</li></ul></details>';
 return h+pie+'</div>'}

/* ---------- montaje ---------- */
let LAST=null,tmr=null;
function visible(){const p=document.getElementById('p13');return!!p&&!p.classList.contains('hidden')}
function mount(){
 try{
  const p13=document.getElementById('p13'),root=document.getElementById('plannerRoot');if(!p13||!root)return;
  if(!visible())return;
  let el=document.getElementById('vcRoot');
  if(!el){el=document.createElement('div');el.id='vcRoot';el.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('details[data-vc]'))OPEN[t.dataset.vc]=t.open},true)}
  /* v208 · con la pantalla nueva de Plan va plegado dentro de «Veredicto del ciclo» (#plVc); sin ciclo en pantalla no se muestra */
  if(window.AFFPLAN){const slot=document.getElementById('plVc');if(!slot){el.remove();return}if(el.parentNode!==slot)slot.appendChild(el)}
  else if(el.parentNode!==p13||el.nextSibling!==root)p13.insertBefore(el,root);
  LAST=calcular(gather());el.innerHTML=html(LAST);
 }catch(e){console.error('Veredicto del ciclo (aff-veredicto.js)',e)}}
const sched=()=>{clearTimeout(tmr);tmr=setTimeout(mount,250)};
try{const root=document.getElementById('plannerRoot');if(root)new MutationObserver(m=>{if(m.some(x=>!(x.target.closest&&x.target.closest('#plVc'))))sched()}).observe(root,{childList:true,subtree:true})}catch(e){console.error('Veredicto: sin MutationObserver',e)}
try{const p=document.getElementById('p13');if(p)new MutationObserver(sched).observe(p,{attributes:true,attributeFilter:['class','hidden']})}catch(e){}
try{const o=window.cyclePlanner;if(typeof o==='function')window.cyclePlanner=function(){const r=o.apply(this,arguments);sched();return r}}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sched()});

window.AFFVER={version:'v156',cfg:VC,calcular,gather,html,mount,revisarSemanas,estadoDias,evaluable,ultimo:()=>LAST};
setTimeout(sched,0);
}catch(e){try{console.error('Veredicto del ciclo (aff-veredicto.js)',e)}catch(x){}}})();
