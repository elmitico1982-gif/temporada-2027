/* AFF · FASE 3 — Generador de borradores de ciclos */
/* v242: ajustes de la v241 aprobados el 28-12-2026. 1) Aceptar vale solo para los motivos vistos (session.nlMot): un motivo nuevo vuelve a avisar. 2) Al replanificar con mala recuperación solo se respeta lo decidido para hoy y mañana; el resto se suaviza y se puede volver a la original (session.nlRep).
   3) El test de FTP usa antes un día limpio vacío o con un rodaje corto que un día no limpio. 4) La segunda calidad solo sale en día limpio y se puede reducir. Lo reducido por el usuario ya no lleva hyAdj: recibe las propuestas de la mañana. ENGINE sigue en 53. Marcha atrás: restaurar aff-planificador.js, aff-veredicto.js, index.html y sw.js de la v241. */
/* v241 (M5b, reglas aprobadas el 28-12-2026): la calidad que toca sale aunque no haya día limpio, con aviso y decisión del usuario (aceptar, reducir o Z2).
   Orden: día limpio; si no, se mueve la salida larga; libre tras la última noche; día con trabajo tras la noche; 48 h o junto a la larga. Nunca entre dos noches, pegada a una prueba, dentro de un bloque ni sin horas.
   Campos nuevos, opcionales: session.nlOk (aceptada en esa fecha) y session.nlAntes (original antes de reducir). ENGINE sigue en 53. Marcha atrás: restaurar aff-planificador.js, aff-plan.js, index.html y sw.js de la v239. */
/* v240 (M5): noches, víspera del ciclo y cambio de semana. Entre dos noches solo Z2 y fuerza; el primer día del ciclo mira el turno anterior; las reglas de 48 h, salida larga y dos salidas de 3,5 h seguidas valen también entre semanas y ciclos. Si no hay día limpio, Paso o Sweet Spot un escalón menos en el día libre tras la última noche. Mismas reglas al generar, mover, replanificar y auditar. ENGINE sigue en 53: el ciclo guardado no se descarta. Marcha atrás: restaurar aff-planificador.js, index.html y sw.js de la v239. */
/* v229 (E7, parte 2): bloque pesado a propuesta del usuario y, con una sesión semanal, A más un ejercicio de la B a 2 series. Solo prescripción: generación sin cambios, ENGINE 53. */
/* v226 (E6): vuelta tras un parón, como capa en aff-paron.js. Aquí solo ganchos (paronApi, tarjeta, replanificación, revisión, propuestas y fuerza): la generación de ciclos no cambia. ENGINE sigue en 53. */
/* v225 (nº 17): carga después de una prueba A. La referencia es la bici de las 3 semanas más altas de las 4 anteriores a la puesta a punto (B y C cuentan; la A no), con el techo del volumen tolerado × 1,05, y se usa en recuperación, transición, mantenimiento, final y en la preparación de otra A hasta completar un ciclo normal de carga. Recuperación 1 semana y transición 1: solo las alarga la recuperación comprometida o «Necesito más», y a las 4 semanas pregunta. Primera semana de carga tras la A, escalón al 71 % sin calidad; la calidad vuelve tras la primera descarga. En precaución la carga se queda en el escalón alcanzado. La puesta a punto completa su objetivo con Z2 sin tocar los dos días previos. Solo al generar un ciclo nuevo: ENGINE sigue en 53. Marcha atrás: restaurar aff-planificador.js, aff-asistente.js, index.html y sw.js de la v224. */
/* v222 (nº 16): progresión de horas de bici entre ciclos hasta el volumen tolerado, fuerza/relleno/descanso en base, desarrollo y específica, Z2 ≤ 4 h y 48 h limpias tras una prueba (tests siempre; calidad flexible en base y desarrollo), sin calidad ni tests la víspera de una prueba C y, con recuperación en precaución o comprometida, sin más horas de bici que en el ciclo anterior. Solo se aplica al generar un ciclo nuevo: ENGINE sigue en 53. Marcha atrás: restaurar aff-planificador.js de la v212. */
/* v228 (E7): 1RM estimado, aviso de fuerza de pierna la víspera de una clave y pierna reducida. La generación no cambia; ENGINE sigue en 53. */
/* v193 (Fuerza): progresión con detalle por serie (rxSummary, rxDetail, rxHistory, rxLoad). Sin detalle, igual que la v185. ENGINE sigue en 53. */
/* v185 (W3): test de durabilidad opcional en la descarga (casilla «Incluir test de durabilidad», apagada por defecto). Apagada, el ciclo sale igual que la v184. ENGINE sigue en 53. */
/* v184 (P2): alta montaña, fase de desarrollo: segunda calidad en semanas elegidas por días hasta el objetivo A (98–104: VO2 4×3; 91–97: VO2 5×3; 63–69: Threshold 3×10). Se coloca al final, en lugar de un rodaje Z2.
   La calidad realizada se reconoce por IF, tiempo en zona o nombre. El resto de fases y perfiles, igual que la v183. ENGINE sigue en 53. */
/* v183 (P7): el bloque sirve para cualquier temporada. Longitud según las etapas seguidas (1 etapa: sin bloque, solo horas de la salida larga), horas según la etapa más larga registrada, y si la descarga ocupa una ventana
   el bloque se mueve ≤ 7 días. Sin textos ni fechas fijas de una temporada. Con 7 etapas y ≥ 6 h sale igual que la v182. ENGINE sigue en 53. */
/* v182 (P3 + E2 + P5): solo «alta montaña». Bloques de 2–4 días libres seguidos, salida larga de hasta 6 h dentro de ellos, techo de TSS semanal +15 % y tabla de medición (solo lectura).
   Las fechas salen de la disponibilidad introducida. Solo sesiones con marca blk: los ciclos guardados no cambian. ENGINE sigue en 53. */
/* v172 (P1): en preparación específica de un objetivo «alta montaña» la dosis en Paso no baja respecto a desarrollo. Sesión principal 2×35 / 2×40 (2×25 o 2×20 en semana con prueba B/C),
   bloques finales de la salida larga (2×15 / 2×20) tras ≥ 2 h previas, sin calidad las 48 h posteriores a una B/C. Solo sesiones con marca p1: los ciclos guardados no cambian. ENGINE sigue en 53. */
/* v159 (Preparación diaria, entrega 6): latestReadiness() toma el estado de recuperación de AFFPREP.readiness (el mismo que ve Inicio: cuenta TSB < −20) y conserva la forma de su salida; el cálculo anterior queda como readinessLegacy() y de respaldo (sin AFFPREP, sin dato de bienestar reciente o error). Cambia ENTRADAS del motor (makeCycle, replan, aviso de adelantar la descarga, revisión semanal), no su estructura: ENGINE sigue en 53. Marcha atrás: restaurar aff-planificador.js de la v158. */
/* v154 (Preparación diaria, entrega 2): propuestas con Aplicar / Descartar en el Planificador a partir del estado de recuperación de AFFPREP (v153). Tarjeta «Preparación de hoy» sobre la revisión semanal; actos nuevos drop (quitar el último bloque de calidad), cut (recortar fondo), soft (Z2 suave / Z1 corto), rest (descanso) y deload (descarga parcial con doble confirmación); reutiliza ease, move y trim. Nada se cambia solo, no escribe en Intervals, no toca semanas confirmadas ni días pasados. latestReadiness, makeCycle y el motor NO cambian (ENGINE sigue en 53). Marcha atrás: restaurar aff-planificador.js de la v152. */
/* v152 (revisión del Planificador, punto 1): base de carga contaminada por la descarga. Si el ciclo nuevo enlaza con el anterior (≤ 56 días) y este se cumplió (≥ 80 % de los días), la referencia de partida pasa a ser la media REAL (TSS y horas de Intervals) de las semanas 1–3 del ciclo anterior, nunca por encima de su semana 3 real, del CTL×7×1,05 ni de +25 % sobre la referencia de 14+28 días; solo puede SUBIR la referencia, nunca bajarla. Sin ciclo enlazado o sin cumplir las condiciones, igual que la v151. ENGINE sigue en 53 (solo se aplica al generar un ciclo nuevo). */
/* v151 (revisión del Planificador, punto 8): aviso «valora adelantar la descarga». SOLO AVISO: no cambia sesiones ni el motor (ENGINE sigue en 53). Aparece en la campana y en la revisión semanal cuando, estando en las semanas 1–3 de un ciclo vigente, la recuperación está comprometida (nivel «caution», ≥ 2 señales) hoy y ayer, y además el TSB < −15 (con CTL/ATL al día) o la carga de los últimos 7 días supera el 130 % de la media de 28 días. Se puede descartar por hoy. latestReadiness(asOf) admite ahora una fecha para valorar ayer sin guardar nada. */
/* v150 (revisión del Planificador, punto 7): datos de carga caducados. Si el último CTL/ATL de Intervals tiene más de 3 días (o no hay), el TSB deja de calcularse (queda null), la «progresión ampliada» se desactiva (antes, con TSB null se cumplía su condición y el motor soltaba el freno) y se avisa en el formulario, en el KPI «Recuperación actual» y en los controles adaptativos del ciclo. ENGINE no cambia (53): el ciclo vigente no se descarta. */
/* v139: corrige el formulario «Disponibilidad y turnos» (ciclo nuevo): sobraba un </div> tras la tarjeta de cabecera y el bloque de días, semanas y horas quedaba fuera de #avForm, por lo que sus botones no respondían (error heredado de la v129). */
/* v138 (1.8, paso b1): la dosis de calidad de la fase general sale del NIVEL de la zona (AFFNIV) con tres reglas: tope de rampa, equilibrio Z3/Z4 y bloque de Paso en la salida larga de base aeróbica.
   Sin AFFNIV, sin nivel de Z4 o con el último nivel válido de más de 35 días, el comportamiento es el de la v129 (ancla por nombre y rejilla). ENGINE no cambia. */
(function(){
'use strict';
const $p=id=>document.getElementById(id);
const STORE='aff-cycle-planner-v1';
const escP=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localISO=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const plus=(iso,n)=>{const d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const dateLabel=iso=>new Date(iso+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
const numP=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
const fmtP=(v,d=0)=>v==null?'—':Number(v).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const ENGINE=53;
/* v150 · antigüedad máxima (días) del último CTL/ATL para fiarse del TSB */
const CTL_STALE_DAYS=3;
/* v151 · umbrales del aviso de adelantar la descarga (ajustables) y fases en las que no se avisa */
const ADEL_TSB=-15,ADEL_AGUDA=1.30,ADEL_FASES=['recovery','transition','final','competition','taper'];
/* v152 · base desde el ciclo anterior: fases que cuentan como «semana de carga», cumplimiento mínimo (fracción de días), tope de subida sobre la referencia de 14+28 días y mínimo de la semana 4 real respecto a la 3 (por debajo es un parón, no una descarga) */
const CP_FASES_CARGA=['general','development','specific','maintenance'],CP_MIN_CUMPL=.80,CP_TOPE_SUBIDA=1.25,CP_MIN_S4=.50;
function staleText(rd){return(rd&&rd.last?'El último CTL/ATL de Intervals es del '+rd.last+' (hace '+rd.ageDays+' días)':'No hay registros de CTL/ATL de Intervals')+'. Sin datos al día no se calcula el TSB y la progresión ampliada queda desactivada.'}
/* v127 · Escala Intervals. true = el TSS estimado, el objetivo semanal y el recorte de volumen usan el punto medio de cada rango (como un Workout de Intervals.icu), sin factor de corrección (TSS_CAL = 1).
   false = comportamiento anterior (factor calibrado con tus salidas Z2, ≈ 0,85). Al planificar así, el plan ya no da por hecho que ruedas en la parte alta del rango. */
const TSS_INTERVALS_SCALE=true;
const defaults={start:localISO(),focus:'base',phase:'auto',goal:'',manualBase:{tss:'',hours:''},weeks:['','','',''],generated:null,originalCycle:null,replanHistory:[],previousCycle:null,lastEvaluation:null,lastPreview:null,evaluationHistory:[],seasonStart:'',seasonEnd:'',seasonContext:null,adelantoDescartado:''};
let state;
/* v48 · paginación de la interfaz del Planificador (solo vista; no afecta a datos ni al motor) */
let cpCycIdx=null,cpWeekIdx=0;
/* v208 · «Preparar»: con un ciclo guardado, el formulario trabaja sobre un borrador en memoria (cpDraft) y no toca el estado hasta que «Generar» termina bien.
   Sin ciclo, escribe en el estado como hasta ahora. */
let cpDraft=null;
const cpF=()=>cpDraft||state;
const navBtn='background:var(--soft);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px 12px;font-size:1rem';
try{state=Object.assign({},defaults,JSON.parse(localStorage.getItem(STORE)||'{}'))}catch(e){state={...defaults}}
// Configuración individual por día. La disponibilidad comienza en 3 h y se conserva entre sesiones.
state.daySettings=Array.from({length:4},(_,w)=>Array.from({length:7},(_,d)=>{const old=state.daySettings?.[w]?.[d]||{};const codes=String(state.weeks?.[w]||'').trim().toUpperCase().split(/[\s,;/|]+/).filter(Boolean);return{shift:old.shift||(['M','T','N','D'].includes(codes[d])?codes[d]:''),hours:Number.isFinite(Number(old.hours))&&old.hours!==''?Math.max(0,Math.min(24,Number(old.hours))):3,holiday:!!old.holiday}}));
// FASE 18: conservar el último borrador anterior como contexto de continuidad, pero no mostrarlo
// como si ya hubiese sido generado por el nuevo motor. El usuario podrá regenerarlo explícitamente.
if(state.seasonContext&&state.seasonContext.engine!==ENGINE)state.seasonContext=null;
if(state.generated&&state.generated.engineVersion!==ENGINE){
 const prior=[state.previousCycle,state.generated].filter(x=>x&&x.end).sort((a,b)=>String(b.end).localeCompare(String(a.end)))[0]||state.generated;
 state.previousCycle=prior;state.generated=null;
 try{localStorage.setItem(STORE,JSON.stringify(state))}catch(e){}
}
if(!Array.isArray(state.evaluationHistory))state.evaluationHistory=[];if(!Array.isArray(state.replanHistory))state.replanHistory=[];
function saveState(){try{window.AFFPREV&&AFFPREV.olvida()}catch(e){}try{localStorage.setItem(STORE,JSON.stringify(state))}catch(e){}}
function getEvents(){
 const U=(typeof UP!=='undefined'?UP:{}),ev=Array.isArray(U.ev)?U.ev:(Array.isArray(EV)?EV:[]),hidden=new Set(U.hiddenEventKeys||[]);
 return ev.filter(e=>Array.isArray(e)&&e[0]&&/^\d{4}-\d{2}-\d{2}$/.test(e[1])&&!hidden.has(competitionEventKey(e))).sort((a,b)=>a[1].localeCompare(b[1]));
}
/* v223 · el desplegable «Objetivo A» solo ofrece las A que acaban en la fecha de inicio o después; fuera de esa lista vale «automático» */
function goalValido(F){const g=F.goal||'';return g&&planningCompetitionBlocks().filter(isA).some(b=>b.start===g&&b.end>=F.start)?g:''}
function getForm(){
 const start=$p('cpStart')?.value||cpF().start;
 const focus=$p('cpFocus')?.value||cpF().focus;
 const phase=$p('cpPhase')?.value||cpF().phase||'auto';
 const goal=$p('cpGoal')?($p('cpGoal').value||''):goalValido(cpF());
 const daySettings=[0,1,2,3].map(w=>[0,1,2,3,4,5,6].map(d=>{const x=(cpF().daySettings&&cpF().daySettings[w]&&cpF().daySettings[w][d])||{};return{shift:x.shift||'',hours:Number.isFinite(Number(x.hours))&&x.hours!==''?Number(x.hours):3,holiday:!!x.holiday}}));
 const weeks=daySettings.map(row=>row.map(x=>x.shift||'-').join(' '));
 const manualBase={tss:$p('cpBaseTss')?$p('cpBaseTss').value:(cpF().manualBase?.tss??''),hours:$p('cpBaseHours')?$p('cpBaseHours').value:(cpF().manualBase?.hours??'')};
 const dur5=$p('cpDur5')?$p('cpDur5').checked:!!cpF().dur5;
 return {start,focus,phase,goal,manualBase,weeks,daySettings,seasonContext:cpF().seasonContext?.start===start?cpF().seasonContext:null,...(dur5?{dur5:true}:{})};
}
function parseWeek(s){
 const vals=String(s||'').trim().toUpperCase().split(/[\s,;/|]+/).filter(Boolean);
 if(vals.length!==7||vals.some(v=>!['M','T','N','D'].includes(v)))return null;
 return vals;
}
// Sensación subjetiva por actividad (a.fe: 1 = muy bien … 5 = muy mal; más alto = peor). Señal CORROBORANTE: nunca decide por sí sola.
// Umbral +0,5 puntos (reciente vs referencia): con datos reales la variación entre ventanas es mínima (la mayoría de valores es 3) y
// una regla sin umbral saltaba en ~45 % de las ventanas; con +0,5 salta en ~3 %.
const FEEL_DELTA=.5;
function feelSignal(acts,rf,rt,bf,bt,minR,minB){
 const vals=(f,t)=>acts.filter(a=>a&&a.d&&a.d>=f&&a.d<=t&&!/carrera|race/i.test(String(a.st||''))&&numP(a.fe)!=null&&numP(a.fe)>=1&&numP(a.fe)<=5).map(a=>numP(a.fe));
 const mean=v=>v.reduce((x,y)=>x+y,0)/v.length,r=vals(rf,rt),b=vals(bf,bt);
 if(r.length<minR||b.length<minB)return{available:false,delta:null,adverse:false,nr:r.length,nb:b.length};
 const delta=mean(r)-mean(b);
 return{available:true,delta,adverse:delta>=FEEL_DELTA,nr:r.length,nb:b.length};
}
function feelEntry(f,phys){
 const counted=!!(f.available&&f.adverse&&phys>=1);
 const txt=f.available?'Sensación subjetiva '+(f.delta>=0?'+':'')+f.delta.toFixed(1).replace('.',',')+' puntos (más alto = peor)':null;
 return{key:'feel',label:'Sensación subjetiva',available:f.available,corroborating:true,adverse:counted,observedAdverse:f.available&&f.adverse,detail:counted?txt:null,info:txt};
}
function readinessLegacy(asOf){ // v159: cálculo anterior (v158), ahora de respaldo. v151: asOf (opcional, 'AAAA-MM-DD') valora la recuperación como estaba ese día; sin argumento, igual que la v150
 const U=(typeof UP!=='undefined'?UP:{}),ctl=(Array.isArray(U.tem?.ctl)?U.tem.ctl:[]).filter(x=>x&&x.d&&(!asOf||x.d<=asOf)).sort((a,b)=>a.d.localeCompare(b.d));
 const last=ctl[ctl.length-1],ctlv=numP(last?.ctl),atl=numP(last?.atl),tsb=ctlv!=null&&atl!=null?ctlv-atl:null;
 const wel=(Array.isArray(U.bie)?U.bie:[]).filter(x=>x&&x.d).sort((a,b)=>a.d.localeCompare(b.d));
 const today=asOf||localISO(),from7=plus(today,-6),from35=plus(today,-34),toPrev=plus(today,-7);
 const avg=(arr,k)=>{const a=arr.map(x=>numP(x[k])).filter(x=>x!=null&&x>0);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null};
 const recent=wel.filter(x=>x.d>=from7&&x.d<=today),prev=wel.filter(x=>x.d>=from35&&x.d<=toPrev);
 const col=(arr,k)=>arr.map(x=>numP(x[k])).filter(x=>x!=null&&x>0);
 const eH=AFFSIG.evalSignal('hrv',col(recent,'hrv'),col(prev,'hrv')),eR=AFFSIG.evalSignal('rhr',col(recent,'rhr'),col(prev,'rhr')),eS=AFFSIG.evalSignal('sleep',col(recent,'sl'),col(prev,'sl'));
 const signals=[
  {key:'hrv',label:'HRV',available:!!eH,adverse:!!eH&&eH.adverse,detail:eH&&eH.adverse?`HRV ${Math.round(eH.drop*100)}% por debajo de la referencia (umbral ${eH.individual?'personal ':''}${Math.round(eH.thr*100)}%)`:null},
  {key:'rhr',label:'FC reposo',available:!!eR,adverse:!!eR&&eR.adverse,detail:eR&&eR.adverse?`FC reposo +${eR.delta.toFixed(1)} lpm`:null},
  {key:'sleep',label:'Sueño',available:!!eS,adverse:!!eS&&eS.adverse,detail:eS&&eS.adverse?`Sueño ${eS.delta.toFixed(1)} h respecto a tu media`:null}
 ];
 const U2=(Array.isArray(U.cal?.act)?U.cal.act:[]);
 const phys=signals.filter(x=>x.adverse).length,feel=feelSignal(U2,from7,today,from35,toPrev,3,7);
 const fe=feelEntry(feel,phys);signals.push(fe);
 const adverse=phys+(fe.adverse?1:0),availableSignals=signals.filter(x=>x.available&&!x.corroborating).length;
 let level='normal',label='Normal',detail='Los indicadores disponibles no muestran un deterioro conjunto que justifique reducir automáticamente la carga.';
 if(adverse>=2){level='caution';label='Recuperación comprometida';detail='Se detectan al menos dos señales personales desfavorables'+(fe.adverse?' (incluida la sensación subjetiva, que solo corrobora)':'')+'. Se limita la progresión y se reduce la carga propuesta.'}
 else if(adverse===1){level='watch';label='Precaución';detail='Hay una señal personal desfavorable. Se evita una progresión agresiva y conviene revisar sensaciones antes de las sesiones exigentes.'}
 if(availableSignals===0){level='unknown';label='Datos de recuperación insuficientes';detail='No hay datos personales suficientes para valorar HRV, FC en reposo o sueño. La planificación se mantiene conservadora y no interpreta los datos ausentes como valores normales.'}
 const ctlRecent=ctl.filter(x=>x.d>=plus(today,-27)&&x.d<=today&&numP(x.ctl)!=null),ctlChange28=ctlRecent.length>=2?numP(ctlRecent[ctlRecent.length-1].ctl)-numP(ctlRecent[0].ctl):null;
 const ageDays=last&&last.d?daysBetween(last.d,today):null,stale=ageDays==null||ageDays>CTL_STALE_DAYS; // v150
 return {last:last?.d||null,ctl:ctlv,atl:atl,tsb:stale?null:tsb,stale,ageDays,adverse,availableSignals,signals,level,label,detail,ctlChange28,coverage:{hrv:!!eH,rhr:!!eR,sleep:!!eS}};
}
/* ---------- v159 · latestReadiness = AFFPREP.readiness con la forma de siempre ----------
   Correspondencia: normal→normal · precaución→watch · comprometida→caution · sin datos suficientes→unknown.
   Se conservan del cálculo anterior: tsb, stale, ctl, atl, last, ageDays, ctlChange28, coverage (los consumidores que miran el TSB lo hacen por su cuenta).
   adverse = señales desfavorables SIN el TSB (HRV, FC reposo, sueño y sensación tal como las cuenta AFFPREP): evita contar dos veces el TSB en las reglas que ya lo evalúan aparte
   (replan: TSB < −25 con adverse ≥ 1; makeCycle: carga aguda con adverse). El nivel sí incluye el TSB < −20 (adverseTotal).
   Con fecha (asOf) se evalúa ESE día y, si AFFPREP no tiene dato de bienestar ese día, se usa el cálculo anterior (así «dos días seguidos» no puede contar dos veces el mismo día).
   Sin fecha (hoy), si hoy aún no hay dato se usa el último día con dato de los PREP_MAX_EDAD anteriores (el bienestar suele llegar con la sincronización). Sin AFFPREP o ante cualquier error: cálculo anterior. */
const PREP_NIVEL={normal:'normal',precaucion:'watch',comprometida:'caution',sin_datos:'unknown'};
const PREP_MAX_EDAD=CTL_STALE_DAYS;
function prepEstado(dia){
 try{
  if(!(window.AFFPREP&&typeof window.AFFPREP.readiness==='function'))return null;
  const R=window.AFFPREP.readiness(dia);
  return R&&PREP_NIVEL[R.estado]?R:null; // sin_dato_hoy (u otro) → null
 }catch(e){return null}
}
function latestReadiness(asOf){
 const base=readinessLegacy(asOf);
 try{
  const today=asOf||localISO();
  let R=prepEstado(today),dia=today;
  if(!R&&!asOf){for(let k=1;k<=PREP_MAX_EDAD&&!R;k++){dia=plus(today,-k);R=prepEstado(dia)}}
  if(!R)return base;
  const level=PREP_NIVEL[R.estado],sg=Array.isArray(R.senales)?R.senales:[],mot=(R.motivos||[]).join(', ');
  const fis=sg.filter(x=>x.key==='hrv'||x.key==='rhr'||x.key==='sleep');
  const tsbAdv=!!sg.find(x=>x.key==='tsb'&&x.adversa);
  const adverseTotal=Number(R.adversas)||0,adverse=Math.max(0,adverseTotal-(tsbAdv?1:0));
  const availableSignals=fis.filter(x=>x.disponible).length;
  const signals=(base.signals||[]).map(x=>{const q=sg.find(y=>y.key===x.key);return q?Object.assign({},x,{available:!!q.disponible,adverse:!!q.adversa}):x});
  let label=base.label,detail=base.detail;
  if(level==='normal'){label='Normal';detail='Los indicadores disponibles no muestran un deterioro conjunto que justifique reducir automáticamente la carga.'}
  else if(level==='watch'){label='Precaución';detail='Hay una señal desfavorable'+(mot?' ('+mot+')':'')+'. Se evita una progresión agresiva y conviene revisar sensaciones antes de las sesiones exigentes.'}
  else if(level==='caution'){label='Recuperación comprometida';detail='Se detectan al menos dos señales desfavorables'+(mot?' ('+mot+')':'')+'. Se limita la progresión y se reduce la carga propuesta.'}
  else{label='Datos de recuperación insuficientes';detail='No hay datos personales suficientes para valorar HRV, FC en reposo o sueño. La planificación se mantiene conservadora y no interpreta los datos ausentes como valores normales.'}
  return Object.assign({},base,{adverse,availableSignals,signals,level,label,detail,source:'AFFPREP',adverseTotal,tsbAdverse:tsbAdv,prep:{estado:R.estado,fecha:dia,motivos:(R.motivos||[]).slice()},legacyLevel:base.level});
 }catch(e){console.error('latestReadiness (AFFPREP)',e);return base}
}
/* v240 (M5) · noches. Turno de un día: registro de turnos y, si falta, el respaldo. */
const TRAS_NOTA='Día tras noche: por la tarde y según cómo estés. Puedes aceptarla, reducirla o pasarla a Z2.';
const NL_CAMPOS=['type','hours','zone','objective','priority','estimatedTss','steps','intervalSpec','longRideSpec','ifac','hyAdj','dur5','durBase','durFtp'];
const nlFoto=x=>{const o={};NL_CAMPOS.forEach(k=>{if(x[k]!==undefined)o[k]=JSON.parse(JSON.stringify(x[k]))});return o};
/* v242 · ¿está aceptado ese motivo, en esa fecha? Claves: 'noche', 'cal:fecha' y 'larga:fecha' */
const nlVale=(s,date,k)=>!!s&&s.nlOk===date+'|'+s.type&&Array.isArray(s.nlMot)&&s.nlMot.includes(k);
/* v241 · reducciones que se ofrecen para cada calidad que no cae en un día limpio */
function nlDosis(x){const sp=x.intervalSpec||{},z=String(sp.zone||x.zone||''),n=Number(sp.sets)||0,m=Number(sp.workMin)||0;return{sp,z,n,m,pat:sp.pattern||'steady'}}
function nlOpciones(x){const {sp,z,n,m,pat}=nlDosis(x),o=[];
 if(x.priority==='test')return[['z2','Dejar para otra descarga']];
 if(['calidad','calidad2'].includes(x.priority)&&pat!=='activation'&&n&&m){
  if(pat==='lowcad'||(pat==='steady'&&z==='Z6')){if(n>1)o.push(['serie','Una serie menos: '+(n-1)+' × '+m+' min'])}
  else if(pat==='surges'){if(n>2)o.push(['reps2','2 repeticiones menos: '+Math.max(2,n-2)+' × '+m+' min']);o.push(['paso','Paso continuo: 2 × '+Math.max(5,Math.round(n*m/10)*5)+' min'])}
  else if(pat==='micro'){if(n>1)o.push(['serie','Una serie menos: '+(n-1)]);o.push(['ss','Sweet Spot: '+n+' × '+m+' min'])}
  else if(z==='Z5'){if(n>1)o.push(['serie','Una serie menos: '+(n-1)+' × '+m+' min']);else if(m>5)o.push(['menos5','5 min menos: '+n+' × '+(m-5)+' min']);o.push(['ss','Sweet Spot: '+n+' × '+m+' min'])}
  else if(z==='Z4'){const [a,b]=escalonMenos(n,m);o.push(['escalon','Un escalón menos: '+a+' × '+b+' min']);o.push(['paso','En Paso: '+n+' × '+m+' min'])}
  else if(pat!=='steady'&&m>=15)o.push(['menos5','5 min menos por bloque: '+n+' × '+(m-5)+' min']);
  else{const [a,b]=escalonMenos(n,m);o.push(['escalon','Un escalón menos: '+a+' × '+b+' min'])}
 }
 o.push(['z2','Pasar a Z2']);return o}
function nlCambia(x,op,phase){
 if(!nlOpciones(x).some(o=>o[0]===op))return false;
 const antes=nlFoto(x);
 const {sp,n,m}=nlDosis(x);
 if(op==='z2'){x.type='Resistencia Z2';x.zone='Z2';x.priority='volumen';x.ifac=.68;x.intervalSpec=null;delete x.dur5;delete x.durBase;delete x.durFtp;x.objective=(antes.priority==='test'?'Test aplazado a otra descarga.':'Cambiada por ti a Z2.')+' Rodaje aeróbico cómodo, sin intensidad.'}
 else{let q={...sp},zona=String(sp.zone||x.zone);
  if(op==='escalon'){const [a,b]=escalonMenos(n,m);q.sets=a;q.workMin=b}
  if(op==='menos5')q.workMin=m-5;
  if(op==='serie')q.sets=n-1;
  if(op==='reps2')q.sets=Math.max(2,n-2);
  if(op==='ss'){zona='Z4';q={pattern:'steady',sets:n,workMin:m,recoveryMin:5,zone:zona,label:'Intervalo Sweet Spot'};x.type='Sweet Spot';x.ifac=.90}
  if(op==='paso'){zona='Z3';q={pattern:'steady',sets:sp.pattern==='surges'?2:n,workMin:sp.pattern==='surges'?Math.max(5,Math.round(n*m/10)*5):m,recoveryMin:5,zone:zona,label:'Intervalo en Paso (Z3)'};x.type='Paso controlado (Z3)';x.ifac=.80}
  if(op==='serie'&&sp.pattern==='micro')q.workMin=m;
  if(sp.secondary)q.secondary=true;
  x.type=String(x.type).replace(/\d+ × \d+ min/,q.sets+' × '+q.workMin+' min');
  x.intervalSpec=q;x.zone=zona;x.objective='Reducida por ti: '+q.sets+(q.pattern==='surges'?' cambios de ritmo de '+q.workMin+' min':q.pattern==='micro'?' series':' × '+q.workMin+' min')+' en '+zona+'.'}
 x.steps=buildSessionSteps(x,phase);fixTssFromSteps(x);if(!x.nlAntes)x.nlAntes=antes;delete x.nlRep;return true}
function turnoDe(date,respaldo){let r=null;try{r=window.AFFTURN&&window.AFFTURN.get?window.AFFTURN.get(date):null}catch(e){}return['M','T','N','D'].includes(r)?r:respaldo||''}
/* Víspera de un ciclo: registro de turnos y, si falta, el ciclo anterior. */
function visperaDe(start,cycles){const f=plus(start,-1),d=(cycles||[]).filter(c=>c&&c.weeks).flatMap(c=>c.weeks.flatMap(w=>w.days||[])).filter(x=>x.date===f).pop();return turnoDe(f,d&&d.code)}
/* Por fecha: entre = noche que sigue a otra noche; post = primer día que no es noche tras una. */
function nochesDe(c){const m=new Map(),L=(c&&c.weeks||[]).flatMap(w=>w.days||[]);let prev=L.length?turnoDe(plus(L[0].date,-1),c.vispera):'';
 L.forEach((d,i)=>{m.set(d.date,{entre:d.code==='N'&&prev==='N',post:i===0&&!prev?!!d.postNight:prev==='N'&&d.code!=='N'});prev=d.code});return m}
/* Calidad que admite el día tras noche: Paso o Sweet Spot. Nunca Threshold, VO2máx, series ni tests. */
function pasoSS(x){if(!x||!['calidad','calidad2'].includes(x.priority))return false;const sp=x.intervalSpec||{};
 if(['surges','micro','lowcad','activation'].includes(sp.pattern))return false;
 if(!/^Z[34]$/.test(String(sp.zone||x.zone||'').replace(/^Z2–/,'')))return false;
 return !/threshold|umbral|vo₂|vo2|test/i.test(String(x.type||''))&&!(x.steps||[]).some(y=>/Z[5-7]/.test(String(y.zone||'')))}
/* Un escalón menos en la escalera de dosis; fuera de ella, una serie menos. */
function escalonMenos(sets,work){const i=DOSE_LADDER.findIndex(d=>d[0]===sets&&d[1]===work);if(i>0)return DOSE_LADDER[i-1];return sets>1?[sets-1,work]:[1,Math.max(5,work-5)]}
function durationCap(code,hours){return Math.max(0,Math.min(24,Number(hours)||0))}
function isWeekend(iso){const n=new Date(iso+'T12:00:00').getDay();return n===0||n===6}
/* v184 (P2) · ¿esta salida realizada fue de calidad? IF ≥ 0,80 cuenta siempre. Los criterios de zona y nombre no miran salidas de 3 h o más, ni Z2/larga/fondo… sin series en el nombre, ni torque/cadencia. */
function q2Calidad(a){
 const iff=numP(a&&a.iff);if(iff!=null&&iff>=.8)return true;
 if((Number(a.s)||0)>=3*3600)return false;
 const n=String(a.n||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[×*]/g,'x');
 if(/torque|cadencia/.test(n))return false;
 const serie=/(^|[^a-z])ss([^a-z]|$)|sweet ?spot|(^|[^a-z])paso([^a-z]|$)|threshold|umbral|vo2/.test(n);
 if(!serie&&/(^|[^a-z0-9])z2([^0-9]|$)|larga|durabilidad|fondo|regenerativo|recuperacion/.test(n))return false;
 const zp=Array.isArray(a.zp)?a.zp:[],sum=(i,j)=>zp.slice(i,j).reduce((x,v)=>x+(Number(v)||0),0);
 if(sum(3,7)>=1200||sum(4,7)>=600)return true;
 return (serie||/series|\d\s*['’]?\s*x\s*\d/.test(n))&&sum(2,4)>=1200;
}
function trainingLoadProfile(asOf){
 const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[],today=asOf||localISO();
 const from28=plus(today,-27),fromPrev=plus(today,-83),toPrev=plus(today,-28),from7=plus(today,-6);
 const aDates=new Set(planningCompetitionBlocks().filter(isA).flatMap(b=>b.stages.map(s=>s.date)));
 const isRace=a=>/carrera|race/i.test(String(a.st||''));
 const valid=acts.filter(a=>a&&a.d&&a.d>=fromPrev&&a.d<=today&&!(isRace(a)&&aDates.has(a.d)));
 const races7=valid.filter(a=>isRace(a)&&a.d>=from7&&numP(a.tss)>0);
 const stats=(from,to)=>{
  const a=valid.filter(x=>x.d>=from&&x.d<=to),
   bike=a.filter(x=>/bici|bike|ride|cicl/i.test(String(x.ty||''))),
   strength=a.filter(x=>/fuerza|strength|gym|weight/i.test(String(x.ty||''))),
   quality=bike.filter(x=>numP(x.iff)!=null&&numP(x.iff)>=.8),
   q2rec=bike.filter(q2Calidad),
   known=a.filter(x=>numP(x.tss)!=null&&numP(x.tss)>=0),
   secs=a.map(x=>numP(x.s)).filter(x=>x!=null&&x>0).reduce((s,v)=>s+v,0),
   bikeDurations=bike.map(x=>numP(x.s)).filter(x=>x!=null&&x>0),
   tss=known.reduce((s,x)=>s+numP(x.tss),0),
   days=new Set(a.map(x=>x.d)),
   span=(new Date(to+'T12:00:00')-new Date(from+'T12:00:00'))/86400000+1;
  return{q2rec:q2rec.length,activities:a.length,bike:bike.length,strength:strength.length,quality:quality.length,known:known.length,coverage:a.length?known.length/a.length:0,tss,weeklyTss:tss/span*7,hours:secs/3600,weeklyHours:secs/3600/span*7,days:days.size,weeklySessions:a.length/span*7,weeklyBike:bike.length/span*7,weeklyQuality:quality.length/span*7,weeklyStrength:strength.length/span*7,longestRideHours:bikeDurations.length?Math.max(...bikeDurations)/3600:null,hasTss:known.length>0,from,to}
 };
 const recent=stats(from28,today),previous=stats(fromPrev,toPrev),last7=stats(from7,today);
 const ctl=latestReadiness(asOf);
 /* v48 · Referencia efectiva: la media de 28 días llega con retraso (arrastra parones y semanas de reentrada). Si hay datos suficientes
    se pondera hacia los últimos 14 días (0,85 si las dos semanas son parecidas; 0,60 si no). Solo se omite con recuperación comprometida. Tope: CTL × 7 × 1,05. */
 const last14=stats(plus(today,-13),today),hA=stats(plus(today,-6),today),hB=stats(plus(today,-13),plus(today,-7));
 const effective=(()=>{
  const okd=last14.activities>=6&&last14.coverage>=.8&&last14.weeklyTss>0&&hA.weeklyTss>0&&hB.weeklyTss>0;
  const out={tss:null,hours:null,source:'28d',weight:0,stable:false,ok:okd};
  if(!okd||ctl.level==='caution')return out;
  const stable=Math.min(hA.weeklyTss,hB.weeklyTss)/Math.max(hA.weeklyTss,hB.weeklyTss)>=.85,wgt=stable?.85:.6;
  const cap=ctl.ctl!=null?ctl.ctl*7*1.05:Infinity;
  return{tss:Math.min(wgt*last14.weeklyTss+(1-wgt)*recent.weeklyTss,cap),hours:wgt*last14.weeklyHours+(1-wgt)*recent.weeklyHours,source:'14d',weight:wgt,stable,ok:okd};
 })();
 const trendBase=effective.tss!=null?effective.tss:recent.weeklyTss;
 const trend=trendBase>0&&previous.weeklyTss>0&&previous.activities>=8?(trendBase/previous.weeklyTss-1):null;
 const trustworthy=recent.activities>=5&&recent.coverage>=.8&&recent.weeklyTss>0;
 const baseline=trustworthy?recent.weeklyTss:null;
 const hoursTrustworthy=recent.activities>=3&&recent.weeklyHours>0;
 return{recent,previous,last7,last14,effective,trend,trustworthy,hoursTrustworthy,baseline,ctl,validCount:valid.length,races7};
}
/* v152 · TSS y horas REALES (Intervals) de un tramo de fechas, con el mismo filtro que trainingLoadProfile (sin las carreras A de fechas reservadas) */
function realWeekStats(from,to){
 const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[];
 const aDates=new Set(planningCompetitionBlocks().filter(isA).flatMap(b=>b.stages.map(s=>s.date)));
 const a=acts.filter(x=>x&&x.d&&x.d>=from&&x.d<=to&&!(/carrera|race/i.test(String(x.st||''))&&aDates.has(x.d)));
 const known=a.filter(x=>numP(x.tss)!=null&&numP(x.tss)>=0);
 return{activities:a.length,coverage:a.length?known.length/a.length:0,tss:known.reduce((v,x)=>v+numP(x.tss),0),hours:a.map(x=>numP(x.s)).filter(x=>x!=null&&x>0).reduce((v,x)=>v+x,0)/3600};
}
/* v152 (punto 1) · Referencia de partida a partir del ciclo anterior. pc = ciclo anterior enlazado; o = {ready, baseTss, baseHours (referencia actual de 14+28 días), effOk, acuteHigh, manual}.
   Devuelve siempre un objeto con los datos reales por semana; applied=true solo si se cumplen TODAS las condiciones. Solo puede SUBIR la referencia actual. */
function cicloPrevioRef(pc,o){
 const out={applied:false,motivo:'',previousStart:pc.start,previousEnd:pc.end,weeks:null,meanTss:null,w3Tss:null,meanHours:null,w3Hours:null,ctlCap:null,adherence:null,tssRef:null,hoursRef:null};
 const ws=Array.isArray(pc.weeks)?pc.weeks:[];
 if(ws.length===4&&pc.end===plus(pc.start,27)){
  const real=[0,1,2,3].map(i=>realWeekStats(plus(pc.start,7*i),plus(pc.start,7*i+6)));
  out.weeks=real.map(x=>({tss:Math.round(x.tss),hours:Math.round(x.hours*10)/10,coverage:Math.round(x.coverage*100)/100}));
  const l=real.slice(0,3);
  out.meanTss=l.reduce((v,x)=>v+x.tss,0)/3;out.meanHours=l.reduce((v,x)=>v+x.hours,0)/3;out.w3Tss=real[2].tss;out.w3Hours=real[2].hours;
 }
 // v173: las semanas 1–3 cuyas pruebas son solo B/C no cuentan (ni para la media ni como «semana 3»); las demás condiciones no cambian. Mínimo 2 semanas válidas.
 const soloBC=w=>{const e=w&&w.eventTssPending?(w.days||[]).filter(d=>d.eventInfo):[];return e.length>0&&e.every(d=>['B','C'].includes(d.eventInfo.competitionPriority))};
 let idx=[0,1,2],ult=2;
 if(out.weeks&&ws.slice(0,3).some(soloBC)){
  const v=idx.filter(i=>!soloBC(ws[i]));
  if(v.length>=2){
   idx=v;ult=v[v.length-1];out.usedWeeks=v.map(i=>i+1);
   const real=v.map(i=>realWeekStats(plus(pc.start,7*i),plus(pc.start,7*i+6)));
   out.meanTss=real.reduce((a,x)=>a+x.tss,0)/v.length;out.meanHours=real.reduce((a,x)=>a+x.hours,0)/v.length;out.w3Tss=real[v.length-1].tss;out.w3Hours=real[v.length-1].hours;
  }
 }
 const no=m=>{out.motivo=m;return out};
 if(o.manual)return no('la referencia está fijada a mano');
 if(ws.length!==4||pc.end!==plus(pc.start,27))return no('el ciclo anterior no tiene cuatro semanas de 28 días');
 if(idx.map(i=>ws[i]).some(w=>!w||!CP_FASES_CARGA.includes(w.phase)||w.targetMode==='external'||w.targetMode==='ceiling'||w.eventTssPending))return no('las semanas 1–3 del ciclo anterior no eran de carga normal (recuperación, transición, puesta a punto o competición)');
 if(idx.map(i=>out.weeks[i]).some(x=>!(x.tss>0)||x.coverage<.8))return no('faltan actividades o TSS reales en las semanas de carga del ciclo anterior');
 if(out.weeks[3].tss<CP_MIN_S4*out.weeks[ult].tss)return no('la semana 4 del ciclo anterior fue menos de la mitad de la 3: parece un parón, no una descarga');
 let ev=null;try{ev=cycleEvaluation(pc)}catch(e){}
 out.adherence=ev&&ev.adherence!=null?ev.adherence:null;
 if(!ev||ev.status!=='complete')return no('el ciclo anterior aún no ha terminado');
 if(ev.adherence==null)return no('no hay datos para calcular el cumplimiento del ciclo anterior');
 if(ev.adherence<CP_MIN_CUMPL)return no('el ciclo anterior se cumplió menos del '+Math.round(CP_MIN_CUMPL*100)+' % ('+Math.round(ev.adherence*100)+' %)');
 const r=o.ready||{};
 if(r.level!=='normal'&&r.level!=='watch')return no('la recuperación no es normal ni de precaución ('+(r.label||'sin datos')+')');
 if(r.stale||!(r.ctl>0))return no('los datos de CTL no están al día');
 if(o.acuteHigh)return no('la carga de los últimos 7 días es elevada');
 if(!o.effOk)return no('no hay actividades suficientes en los últimos 14 días');
 out.ctlCap=r.ctl*7*1.05;
 const t=Math.min(out.meanTss,out.w3Tss,out.ctlCap,o.baseTss*CP_TOPE_SUBIDA),h=Math.min(out.meanHours,out.w3Hours,o.baseHours*CP_TOPE_SUBIDA);
 if(!(t>o.baseTss*1.005)&&!(h>o.baseHours*1.005))return no('la referencia de 14+28 días ya es igual o mayor');
 out.applied=true;out.tssRef=Math.max(t,o.baseTss);out.hoursRef=Math.max(h,o.baseHours);
 return out;
}
/* ===== v222 (nº 16) · progresión de horas entre ciclos ===== */
const PROG={sube:1.12,subeRec:1.07,rec:.80,techo:1.05,semanas:13,fuerzaUnaDesde:15,dobleHasta:14,z2Max:4,limpios:2,fases:['general','development','specific']};
const TOL_KEY='aff_tol_v222';
let _tolLista=null;
/* mejor media de 13 semanas (horas de bici) de una temporada; no cuentan las ventanas que incluyen su objetivo A */
function tolMedia(t,obj){
 const sal=Array.isArray(t&&t.salidas)?t.salidas:[];if(!sal.length||!t.inicio||!t.fin)return null;
 const dia={};sal.forEach(x=>{if(x&&x.fecha&&Number(x.s)>0)dia[x.fecha]=(dia[x.fecha]||0)+Number(x.s)/3600});
 const n=PROG.semanas*7,total=daysBetween(t.inicio,t.fin)+1;let best=null;
 for(let i=0;i+n<=total;i+=7){
  const a=plus(t.inicio,i),b=plus(t.inicio,i+n-1);
  if(obj&&obj.inicio&&obj.inicio<=b&&(obj.fin||obj.inicio)>=a)continue;
  let h=0;for(let k=0;k<n;k++)h+=dia[plus(a,k)]||0;
  h/=PROG.semanas;if(!best||h>best.h)best={h,desde:a,hasta:b};
 }
 return best&&best.h>0?best:null;
}
function tolCargar(){
 try{if(!/^https?:$/.test(location.protocol))return Promise.resolve(null)}catch(e){return Promise.resolve(null)}
 const lee=f=>fetch('datos/'+f,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
 return lee('anteriores.json').then(a=>{
  const L=a&&Array.isArray(a.temporadas)?a.temporadas.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.inicio||'')):[];if(!L.length)return null;
  return Promise.all(L.map(x=>lee('temporadas/'+x.inicio+'.json').then(t=>{const m=tolMedia(t,x.objetivo);return m?{inicio:t.inicio,fin:t.fin,h:m.h,desde:m.desde,hasta:m.hasta}:null}))).then(r=>{
   const l=r.filter(Boolean);if(!l.length)return null;_tolLista=l;try{localStorage.setItem(TOL_KEY,JSON.stringify(l))}catch(e){}return l});
 }).catch(()=>null);
}
/* la temporada terminada más reciente antes de la fecha de inicio del ciclo */
function tolerado(start){
 let l=_tolLista;if(!l){try{l=JSON.parse(localStorage.getItem(TOL_KEY)||'null')}catch(e){}}
 return(Array.isArray(l)?l:[]).filter(x=>x&&x.fin<start&&x.h>0).sort((a,b)=>String(b.fin).localeCompare(String(a.fin)))[0]||null;
}
/* horas y TSS de BICI reales de las semanas de carga válidas del ciclo anterior; null si no eran de carga */
function biciPrevia(pc,bc){
 const ws=Array.isArray(pc.weeks)?pc.weeks:[],idx=((bc&&bc.usedWeeks)||[1,2,3]).map(n=>n-1);
 if(ws.length!==4||idx.some(i=>!ws[i]||!CP_FASES_CARGA.includes(ws[i].phase)))return null;
 const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[];
 const aDates=new Set(planningCompetitionBlocks().filter(isA).flatMap(b=>b.stages.map(s=>s.date)));
 let h=0,t=0;
 idx.forEach(i=>{const a=plus(pc.start,7*i),b=plus(pc.start,7*i+6);
  acts.filter(x=>x&&x.d>=a&&x.d<=b&&/bici|bike|ride|cicl/i.test(String(x.ty||''))&&!(/carrera|race/i.test(String(x.st||''))&&aDates.has(x.d))).forEach(x=>{h+=(numP(x.s)||0)/3600;t+=numP(x.tss)||0})});
 return h>0?{h:h/idx.length,tss:t/idx.length,semanas:idx.map(i=>i+1)}:null;
}
/* horas y TSS de BICI reales de las semanas de carga válidas del ciclo anterior */
function progRef(pc,bc,o){
 if(!bc||o.manual||!(bc.applied||bc.motivo==='la referencia de 14+28 días ya es igual o mayor'))return null;
 const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[];
 const aDates=new Set(planningCompetitionBlocks().filter(isA).flatMap(b=>b.stages.map(s=>s.date)));
 const idx=(bc.usedWeeks||[1,2,3]).map(n=>n-1);let h=0,t=0;
 idx.forEach(i=>{const a=plus(pc.start,7*i),b=plus(pc.start,7*i+6);
  acts.filter(x=>x&&x.d>=a&&x.d<=b&&/bici|bike|ride|cicl/i.test(String(x.ty||''))&&!(/carrera|race/i.test(String(x.st||''))&&aDates.has(x.d))).forEach(x=>{h+=(numP(x.s)||0)/3600;t+=numP(x.tss)||0})});
 h/=idx.length;t/=idx.length;if(!(h>0&&t>0))return null;
 const tol=tolerado(o.start),sinA=!planningCompetitionBlocks().some(isA),rec=tol?tol.h*PROG.rec:null;
 let g,dest,caso;
 if(o.level==='watch'){g=1;dest=h;caso='precaucion'}
 else if(sinA){
  if(!tol){g=PROG.subeRec;caso='sinDatos';dest=h*g}else if(h*PROG.subeRec<rec){g=PROG.subeRec;caso='sinA';dest=h*g}else{g=1;caso='sinAtope';dest=rec}
 }else{
  g=!tol?PROG.subeRec:h<rec?PROG.sube:PROG.subeRec;caso=!tol?'sinDatos':h<rec?'recupera':'sobre';dest=h*g;
 }
 const max=!tol?null:sinA?rec:tol.h*PROG.techo;if(max!=null&&dest>max){dest=max;caso='techo'}
 return{previa:h,horas:dest,tssH:t/h,g,caso,max,tol:tol?tol.h:null,tolDesde:tol?tol.desde:null,tolHasta:tol?tol.hasta:null,semanas:idx.map(i=>i+1)};
}
/* v225 (nº 17) · vuelta tras una A */
const POSTA={escalon:.71,mant:.85,escalonHasta:21,calidadHasta:49,tope:28,preguntaHasta:56,transLarga:3.5,botonesHasta:56};
/* bici real de las semanas anteriores a la puesta a punto de la A: las 3 más altas de 4 (así queda fuera la descarga) */
function refPrevia(b){
 if(!b||!b.start)return null;
 const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[],hoy=localISO();
 const aDates=new Set(planningCompetitionBlocks().filter(isA).flatMap(x=>x.stages.map(s=>s.date)));
 let fin=plus(b.start,-7);if(hoy<fin)fin=hoy;
 const W=[1,2,3,4].map(k=>{const desde=plus(fin,-7*k),hasta=plus(fin,-7*k+6);let h=0,tss=0,larga=0;
  acts.filter(x=>x&&x.d>=desde&&x.d<=hasta&&/bici|bike|ride|cicl/i.test(String(x.ty||''))&&!aDates.has(x.d)).forEach(x=>{const n=(numP(x.s)||0)/3600;h+=n;tss+=numP(x.tss)||0;if(!isRaceAct(x))larga=Math.max(larga,n)});
  return{desde,hasta,h,tss,larga}});
 const v=W.filter(x=>x.h>0).sort((a,c)=>c.h-a.h).slice(0,3);if(v.length<3)return null;
 let h=v.reduce((n,x)=>n+x.h,0)/3,tss=v.reduce((n,x)=>n+x.tss,0)/3,capado=false;
 const tol=tolerado(fin),techo=tol?tol.h*PROG.techo:null,media=h;
 if(techo!=null&&h>techo){tss*=techo/h;h=techo;capado=true}
 return{h,tss,media,capado,techo,larga:Math.min(5,Math.max(...v.map(x=>x.larga))),semanas:v.map(x=>x.desde).sort(),id:b.id,nombre:b.name,inicio:b.start,fin:b.end};
}
function progTexto(p){
 const c={precaucion:'sin subir por la recuperación en precaución',recupera:'+'+Math.round((PROG.sube-1)*100)+' % hasta recuperar el '+Math.round(PROG.rec*100)+' % del volumen tolerado',sobre:'+'+Math.round((PROG.subeRec-1)*100)+' % (ya por encima del '+Math.round(PROG.rec*100)+' % del volumen tolerado)',
  techo:'limitada por el techo de '+fmtP(p.max,1)+' h',sinA:'+'+Math.round((PROG.subeRec-1)*100)+' % sin objetivo A, hasta el '+Math.round(PROG.rec*100)+' % del volumen tolerado',sinAtope:'sin objetivo A: se mantiene en el '+Math.round(PROG.rec*100)+' % del volumen tolerado',sinDatos:'+'+Math.round((PROG.subeRec-1)*100)+' %, porque no hay datos de la temporada anterior'}[p.caso];
 return 'Referencia de partida: '+fmtP(p.horas,1)+' h/sem de bici, más la fuerza. Parte de '+fmtP(p.previa,1)+' h de bici (media real de las semanas '+p.semanas.join(', ')+' del ciclo anterior); '+c+'.'+(p.tol?' Volumen tolerado: '+fmtP(p.tol,1)+' h (mejor media de 13 semanas de la temporada anterior, '+dateLabel(p.tolDesde)+' – '+dateLabel(p.tolHasta)+'); techo '+fmtP(p.max,1)+' h de bici.':'');
}
tolCargar();
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000)}
function eventDistanceMetrics(detail){
 const text=String(detail||'');
 const kmMatch=text.match(/([\d.,]+)\s*km/i),mMatch=text.match(/([\d.,]+)\s*m(?:\s|$)/i);
 const parse=v=>v==null?null:Number(String(v).replace(/\./g,'').replace(',','.'));
 return{km:kmMatch?parse(kmMatch[1]):null,elevation:mMatch?parse(mMatch[1]):null};
}
function competitionDemandProfile(block){
 const b=block||{},stages=Array.isArray(b.stages)?b.stages:[],gp0=cleanProfile(String(b.profile||'').toLowerCase()),demands=profileDemands(gp0).length?profileDemands(gp0).map(x=>x[0]):(Array.isArray(b.demands)?b.demands:[]);
 const profiles=[b.profile,...stages.map(x=>x.profile)].map(x=>String(x||'').toLowerCase());
 const has=(...keys)=>demands.some(x=>keys.includes(String(x).toLowerCase()));
 const mountain=profiles.some(x=>/montana|montaña|alta-montana|alta montaña/.test(x))||has('subidas','puertos-largos');
 const repeated=profiles.some(x=>/rompepiernas|repetidos/.test(x))||has('esfuerzos-repetidos','rompepiernas');
 const flat=profiles.some(x=>/llano|plano/.test(x));
 const enduranceExplicit=has('resistencia-prolongada')||profiles.some(x=>/resistencia-prolongada|gran-fondo/.test(x));
 const metrics=stages.map(x=>eventDistanceMetrics(x.detail));
 const allKm=metrics.length&&metrics.every(x=>x.km!=null),allEle=metrics.length&&metrics.every(x=>x.elevation!=null);
 const distanceKm=allKm?metrics.reduce((a,x)=>a+x.km,0):null;
 const elevationM=allEle?metrics.reduce((a,x)=>a+x.elevation,0):null;
 const durations=stages.map(x=>Number(x.durationHours)).filter(x=>Number.isFinite(x)&&x>0);
 const stageHours=durations.length===stages.length&&stages.length?durations.reduce((a,x)=>a+x,0):null;
 const totalHours=stageHours!=null?stageHours:(Number(b.durationHours)>0?Number(b.durationHours):null);
 const endurance=enduranceExplicit||distanceKm>=160||totalHours>=6;
 const globalProfile=String(b.profile||'').toLowerCase();
 let profile='generic';
 if(globalProfile&&globalProfile!=='sin-definir'&&globalProfile!=='generic')profile=globalProfile;
 else if(repeated)profile='rompepiernas';else if(mountain)profile=profiles.some(x=>/alta-montana|alta montaña/.test(x))?'alta-montana':'montana';else if(flat)profile='llano';else if(endurance)profile='resistencia-prolongada';
 const avgStageHours=stageHours?stageHours/stages.length:(totalHours&&stages.length?totalHours/stages.length:null),climbRatio=distanceKm>0&&elevationM!=null?elevationM/distanceKm:null;
 if(profile==='generic'&&climbRatio!=null)profile=climbRatio>=24?'alta-montana':climbRatio>=15?'montana':climbRatio<8?'llano':'generic';
 const sd=stages.map(x=>String((x&&x.date)||(Array.isArray(x)?x[1]:'')||'')).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
 let maxRun=sd.length?1:0,run=1;for(let i=1;i<sd.length;i++){run=daysBetween(sd[i-1],sd[i])<=1?run+1:1;if(run>maxRun)maxRun=run}
 return{profile,avgStageHours,climbRatio,demands,distanceKm,elevationM,totalHours,stageCount:stages.length,maxRun,chained:maxRun>=2,spanDays:sd.length>1?daysBetween(sd[0],sd[sd.length-1])+1:(sd.length?1:0),multi:stages.length>1||b.format==='multi',mountain,repeated,flat,endurance,demandOrder:profileDemands(profile).map(x=>x[1])};
}
function competitionStageLabel(block,stage,index){
 const raw=String(stage?.name||'').trim(),base=String(block?.name||'').trim();
 let label=raw;
 if(base&&label.toLowerCase().startsWith(base.toLowerCase()))label=label.slice(base.length).replace(/^\s*[,·–—:-]+\s*/,'').trim();
 label=label.replace(/^etapa\s*\d+\s*[,·–—:-]*\s*/i,'').trim();if(/^(?:(?:prueba|etapa)\s*)?\d+(?:\s*[·–—:-]\s*\d+)*$/i.test(label))label='';
 const suffix=label&&label.toLowerCase()!==raw.toLowerCase()&&label.length?` · ${label}`:'';
 return `Etapa ${index+1}${suffix}`;
}
function competitionProfileLabel(profile){return({'alta-montana':'Alta montaña','montana':'Montaña','rompepiernas':'Rompepiernas','llano':'Llano','resistencia-prolongada':'Resistencia prolongada','generic':'Sin definir'})[String(profile||'generic')]||String(profile);}
function splitRuns(b){
 const st=(b.stages||[]).slice().sort((x,y)=>String(x.date).localeCompare(String(y.date)));
 if(st.length<2)return [b];
 const runs=[[st[0]]];
 for(let i=1;i<st.length;i++){if(daysBetween(st[i-1].date,st[i].date)>3)runs.push([st[i]]);else runs[runs.length-1].push(st[i])}
 if(runs.length===1)return [b];
 // Una serie con etapas separadas por semanas o meses no es una sola competición continua: cada tanda de días consecutivos es su propio objetivo.
 return runs.map((r,k)=>({...b,id:k?b.id+'#'+(k+1):b.id,parentId:b.id,name:r.length>1?b.name:(r[0].name||b.name),start:r[0].date,end:r[r.length-1].date,stages:r,format:r.length>1?'multi':'single'}));
}
function planningCompetitionBlocks(){
 const raw=typeof eventCompetitionBlocks==='function'?eventCompetitionBlocks():getEvents().map(e=>({id:'event-'+competitionEventKey(e),name:e[0],start:e[1],end:e[1],priority:e[3]||'C',meta:{name:e[0],priority:e[3]||'C',format:'single',profile:'sin-definir',demands:[]},stages:[e]}));
 const U=typeof UP!=='undefined'?UP:{};
 return raw.flatMap(b=>{const stages=(b.stages||[]).map(e=>{const key=competitionEventKey(e),d=(U.eventDetails||{})[key]||{},metrics=eventDistanceMetrics(e[2]||'');return{name:e[0],date:e[1],detail:e[2]||'',priority:e[3]||'C',profile:d.profile||'sin-definir',demands:Array.isArray(d.demands)?d.demands:[],durationHours:d.durationHours||'',notes:d.notes||'',distanceKm:metrics.km,elevationM:metrics.elevation}}),globalDemands=Array.isArray(b.meta?.demands)?b.meta.demands:[];const out={id:b.id,name:b.name||b.meta?.name||stages[0]?.name||'Prueba',start:b.start,end:b.end,priority:b.priority||b.meta?.priority||'C',format:b.meta?.format||((stages.length>1)?'multi':'single'),profile:cleanProfile(b.meta?.profile&&b.meta.profile!=='sin-definir'?b.meta.profile:(stages.find(x=>x.profile&&x.profile!=='sin-definir')?.profile||'sin-definir')),demands:[],durationHours:b.meta?.durationHours||'',notes:b.meta?.notes||'',stages};return splitRuns(out).map(o=>({...o,...competitionDemandProfile(o)}))}).sort((a,b)=>a.start.localeCompare(b.start));
}
/* ===== v45 · MOTOR ÚNICO DE FASES · jerarquía A/B/C =====
   A: únicas anclas de planificación. B: competición adicional (sin preparación, sin taper, sin recuperación fija).
   C: entrenamiento competitivo (sin nada programado). En competiciones de varias etapas manda la prioridad GLOBAL. */
const prio=b=>String(b&&b.priority||'C').toUpperCase();
const isA=b=>prio(b)==='A';
function anchorBlocks(blocks){return (blocks||[]).filter(isA);}
const PHASE_LABELS={general:'Preparación general',development:'Desarrollo',specific:'Preparación específica',taper:'Puesta a punto',competition:'Competición',recovery:'Recuperación',transition:'Transición posterior al objetivo',maintenance:'Mantenimiento',final:'Transición final'};
/* Clave que usa la lógica de sesiones del generador para las fases nuevas (la clave real se conserva en etiquetas, hoja de ruta y ciclo guardado). */
const GK={transition:'recovery',final:'recovery',maintenance:'general'};
const gkOf=k=>GK[k]||k;
/* v183 · fin por defecto de una temporada y año que se muestra en los rótulos (sin fechas fijas) */
const seasonEndDef=start=>(Number(start.slice(0,4))+(Number(start.slice(5,7))>=10?1:0))+'-12-31';
function seasonStartDef(){const t=localISO(),s0=typeof SEASON0!=='undefined'?SEASON0:'';return s0&&t<=seasonEndDef(s0)?s0:plus(t,-((new Date(t+'T12:00:00').getDay()+6)%7))}
function seasonYear(c){const s=getSeasonCfg();return String(c.start>=s.start&&c.end<=s.end?s.end:c.end).slice(0,4)}
function getSeasonCfg(){
 const U=(typeof UP!=='undefined'?UP:{}),c=U.seasonConfig||{};
 let legacyStart='',legacyEnd='';try{const raw=JSON.parse(localStorage.getItem(STORE)||'{}');legacyStart=raw.seasonStart||'';legacyEnd=raw.seasonEnd||''}catch(e){}
 const ok=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v||''));
 const start=ok(c.start)?c.start:ok(state.seasonStart)?state.seasonStart:ok(legacyStart)?legacyStart:seasonStartDef();
 const end=ok(c.end)?c.end:ok(state.seasonEnd)?state.seasonEnd:ok(legacyEnd)?legacyEnd:seasonEndDef(start);
 const fw=Number(c.finalWeeks),finalWeeks=Number.isFinite(fw)&&fw>=1&&fw<=8?Math.round(fw):4;
 return{start,end,mainGoalId:String(c.mainGoalId||''),finalWeeks,goalConfirm:c.goalConfirm&&typeof c.goalConfirm==='object'?c.goalConfirm:{},goalHistory:c.goalHistory&&typeof c.goalHistory==='object'?c.goalHistory:{},recoveryLog:c.recoveryLog&&typeof c.recoveryLog==='object'?c.recoveryLog:{}};
}
function setSeasonCfg(patch){
 if(typeof UP==='undefined')return;
 const cur=getSeasonCfg();UP.seasonConfig=Object.assign({},UP.seasonConfig||{},cur,patch,{updated:new Date().toISOString()});
 state.seasonStart=UP.seasonConfig.start;state.seasonEnd=UP.seasonConfig.end;state.seasonContext=null;
 try{saveUP()}catch(e){}saveState();
}
function effectiveMainId(){const id=getSeasonCfg().mainGoalId;if(!id)return'';const b=planningCompetitionBlocks().find(x=>x.id===id);return b&&isA(b)?id:''}
function phaseCtx(o){
 o=o||{};const cfg=getSeasonCfg(),lo=o.lo||cfg.start,hi=o.hi||cfg.end;
 const all=planningCompetitionBlocks().filter(b=>b.end>=lo&&b.start<=hi);
 return{blocks:all,anchors:anchorBlocks(all),mainId:effectiveMainId(),focus:o.focus||state.focus||'base',goalBlock:o.goalBlock||null,seasonStart:cfg.start,seasonEnd:cfg.end,cfg};
}
function taperDaysFor(b){return (b.stages||[]).length>1||b.format==='multi'?10:7}
/* ===== v46 · Ciclo de vida del objetivo y recuperación adaptativa =====
   Datos reales: Activities (UP.cal.act), Wellness (UP.bie: HRV, FC reposo, sueño) y CTL/ATL (UP.tem.ctl).
   La sensación subjetiva por actividad (a.fe, ya usada en Análisis) se incorpora solo como señal corroborante: cuenta únicamente si al menos una señal fisiológica (HRV, FC reposo, sueño) ya es desfavorable, y no sustituye a datos ausentes.
   Los umbrales de señales son los de v44 (HRV -8 %, FC reposo +3 lpm, sueño -1 h) y TSB < -20; son indicadores, no diagnóstico. */
function dataSets(){const U=typeof UP!=='undefined'?UP:{};return{act:Array.isArray(U.cal?.act)?U.cal.act:[],wel:(Array.isArray(U.bie)?U.bie:[]).filter(x=>x&&x.d),ctl:(Array.isArray(U.tem?.ctl)?U.tem.ctl:[]).filter(x=>x&&x.d).sort((a,b)=>a.d.localeCompare(b.d))}}
const isRaceAct=a=>/carrera|race/i.test(String(a&&a.st||''));
function raceActsFor(b){return dataSets().act.filter(a=>a&&a.d&&isRaceAct(a)&&b.stages.some(s=>s.date===a.d))}
function setGoalConfirm(id,patch){const cur=getSeasonCfg().goalConfirm,next={...cur,[id]:{...(cur[id]||{}),...patch}};setSeasonCfg({goalConfirm:next})}
function goalLifecycle(b,today){
 today=today||localISO();const cfg=getSeasonCfg(),gc=cfg.goalConfirm[b.id]||{},acts=raceActsFor(b),raced=acts.length>0||gc.raced===true;
 const raceTss=acts.reduce((s,a)=>s+(numP(a.tss)||0),0);let key,label;
 if(today<b.start){const nearest=anchorBlocks(planningCompetitionBlocks()).filter(x=>x.end>=today).sort((a,c)=>a.start.localeCompare(c.start))[0];
  if(today>=cfg.start&&nearest&&nearest.id===b.id){key='preparing';label='En preparación'}else{key='pending';label='Pendiente'}}
 else if(today<=b.end){key='competing';label='En competición'}
 else if(raced){key='completed';label='Completado'}
 else if(gc.raced===false){key='notraced';label='No disputada'}
 else{key='awaiting';label='Fecha pasada · pendiente de confirmar'}
 return{key,label,raced,raceTss,raceSessions:acts.length,daysTo:daysBetween(today,b.start)};
}
/* Registra en el historial los objetivos completados o no disputados. No sobrescribe ni elimina entradas. */
function syncGoalHistory(){
 const cfg=getSeasonCfg(),h={...cfg.goalHistory};let ch=false;
 anchorBlocks(planningCompetitionBlocks()).forEach(b=>{const lc=goalLifecycle(b);if((lc.key==='completed'||lc.key==='notraced')&&!h[b.id]){h[b.id]={name:b.name,start:b.start,end:b.end,status:lc.key,confirmedOn:localISO(),raceTss:lc.raceTss,raceSessions:lc.raceSessions,main:b.id===cfg.mainGoalId};ch=true}});
 if(ch)setSeasonCfg({goalHistory:h});
}
function wellnessState(D,b,d){
 const avg=(arr,k)=>{const a=arr.map(x=>numP(x[k])).filter(x=>x!=null&&x>0);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null};
 const rec=D.wel.filter(x=>x.d>=plus(d,-6)&&x.d<=d),ref=D.wel.filter(x=>x.d>=plus(b.start,-28)&&x.d<b.start);
 const col=(arr,k)=>arr.map(x=>numP(x[k])).filter(x=>x!=null&&x>0);
 const eH=AFFSIG.evalSignal('hrv',col(rec,'hrv'),col(ref,'hrv')),eR=AFFSIG.evalSignal('rhr',col(rec,'rhr'),col(ref,'rhr')),eS=AFFSIG.evalSignal('sleep',col(rec,'sl'),col(ref,'sl'));
 const sig=[
  {label:'HRV',available:!!eH,adverse:!!eH&&eH.adverse,detail:eH?'HRV '+(eH.drop>=0?'-':'+')+Math.abs(Math.round(eH.drop*100))+'% frente a tu referencia previa (umbral '+(eH.individual?'personal ':'')+Math.round(eH.thr*100)+'%)':null},
  {label:'FC reposo',available:!!eR,adverse:!!eR&&eR.adverse,detail:eR?'FC reposo '+(eR.delta>=0?'+':'')+eR.delta.toFixed(1)+' lpm':null},
  {label:'Sueño',available:!!eS,adverse:!!eS&&eS.adverse,detail:eS?'Sueño '+(eS.delta>=0?'+':'')+eS.delta.toFixed(1)+' h':null}];
 const phys=sig.filter(x=>x.adverse).length,actsFe=D.act.filter(x=>!(x.d>=b.start&&x.d<=b.end)),fe2=feelEntry(feelSignal(actsFe,plus(d,-6),d,plus(b.start,-28),plus(b.start,-1),3,7),phys);
 sig.push(fe2);
 return{signals:sig,available:sig.filter(x=>x.available&&!x.corroborating).length,adverse:phys+(fe2.adverse?1:0)};
}
function preWeeklyTss(D,b){const a=D.act.filter(x=>x.d>=plus(b.start,-28)&&x.d<b.start&&!isRaceAct(x));return a.reduce((s,x)=>s+(numP(x.tss)||0),0)/4}
function sufficientAt(b,d,D){
 // Criterio: la recuperación NO se considera suficiente cuando hay al menos DOS señales desfavorables entre
 // HRV, FC reposo, sueño, sensación (esta última solo corrobora), TSB < −20 y esfuerzo exigente reciente. Una señal aislada no alarga la recuperación.
 // Se mantienen como condiciones independientes: mínimo de un día completo de descanso y la falta total de datos de wellness.
 const reasons=[],missing=[],flags=[];let ok=true;const days=daysBetween(b.end,d);
 if(days<2){ok=false;reasons.push('mínimo de un día completo de descanso tras la última jornada')}
 const w=wellnessState(D,b,d);
 if(w.available===0){ok=false;missing.push('Wellness (HRV, FC reposo, sueño) sin referencia previa o sin datos recientes')}
 else if(w.adverse>0)flags.push({n:w.adverse,text:'señales desfavorables: '+w.signals.filter(x=>x.adverse).map(x=>x.detail).join(', ')});
 const row=[...D.ctl].reverse().find(x=>x.d<=d&&x.d>=plus(d,-7)),tsb=row&&numP(row.ctl)!=null&&numP(row.atl)!=null?numP(row.ctl)-numP(row.atl):null;
 if(tsb==null)missing.push('CTL/ATL recientes');else if(tsb<-20)flags.push({n:1,text:'TSB '+Math.round(tsb)+' (por debajo de -20)'});
 const pre=preWeeklyTss(D,b);
 // Esfuerzo exigente justo después de la prueba (heurística limitada a las dos primeras semanas; no define la duración de la recuperación).
 const hardRecent=D.act.filter(x=>x.d>b.end&&x.d>=plus(d,-2)&&x.d<=d&&((numP(x.iff)!=null&&numP(x.iff)>=.8)||(numP(x.tss)||0)>=100));
 if(days<=14&&hardRecent.length)flags.push({n:1,text:'esfuerzo exigente reciente tras la competición ('+hardRecent.length+' sesión/es con IF ≥ 0,80 o TSS ≥ 100 en los últimos 3 días)'});
 const nAdv=flags.reduce((q,f)=>q+f.n,0);
 if(nAdv>=2){ok=false;reasons.push(...flags.map(f=>f.text))}
 else if(nAdv===1)reasons.push('Observación (no alarga la recuperación por sí sola): '+flags[0].text);
 return{ok,reasons,missing,tsb,w,pre};
}
const _postMemo=new Map();
/* v225 · etapa de la semana (o día) que empieza en ws. Calendario: 1 semana de recuperación y 1 de transición.
   Solo la alargan la recuperación comprometida o «Necesito más»; a partir de las 4 semanas no se alarga sola: se pregunta. */
function postEtapa(b,ws,nivel){
 const gc=getSeasonCfg().goalConfirm[b.id]||{},d=daysBetween(b.end,ws);
 const tc=gc.transition&&gc.transition.at>b.end?gc.transition:null,rc=gc.recovery&&gc.recovery.at>b.end?gc.recovery:null;
 const hecha=(tc&&tc.v==='done'&&ws>=plus(tc.at,-6))||(rc&&rc.v==='recovered'&&ws>=plus(rc.at,-6));
 const cerca=x=>x&&Math.abs(daysBetween(x.at,ws))<=3,mas=(cerca(tc)&&tc.v==='more')||(cerca(rc)&&rc.v==='extend');
 const cal=d<=7?'recovery':d<=14?'transition':'done';
 let stage=cal,alargada=null,pregunta=false;
 if(hecha)stage='done';
 else{
  const causa=mas?'mas':(nivel==='caution'&&d<=POSTA.tope)?'comprometida':null;
  if(causa){stage=d<=14?'recovery':'transition';if(stage!==cal)alargada=causa}
  else if(nivel==='caution'&&d>POSTA.tope&&d<=POSTA.preguntaHasta)pregunta=true;
 }
 return{stage,alargada,pregunta,hecha:!!hecha,dias:d};
}
function postStage(b,asOf){
 const D=dataSets(),gc=getSeasonCfg().goalConfirm[b.id]||{},nivel=latestReadiness(asOf).level,chk=D.act.reduce((q,a)=>q+(numP(a.tss)||0)+(numP(a.iff)||0)*100+(numP(a.s)||0)/60+(numP(a.fe)||0)*7,0)+D.wel.reduce((q,x)=>q+(numP(x.hrv)||0)+(numP(x.rhr)||0)+(numP(x.sl)||0),0)+D.ctl.reduce((q,x)=>q+(numP(x.ctl)||0)+(numP(x.atl)||0),0),memoKey=[b.id,b.end,asOf,nivel,D.act.length,D.wel.length,D.ctl.length,Math.round(chk*100),JSON.stringify(gc)].join('|');
 if(_postMemo.has(memoKey))return _postMemo.get(memoKey);
 const out={blockId:b.id,stage:'recovery',provisional:false,reasons:[],missing:[],info:[],needsConfirm:null,recoveryEnd:null,uncertain:false,alargada:null,pregunta:false};
 const days=daysBetween(b.end,asOf),race=raceActsFor(b);
 if(gc.raced===false){out.stage='done';out.reasons.push('Marcada como no disputada: no hay recuperación postcompetición.');_postMemo.set(memoKey,out);return out}
 if(race.length)out.info.push('Competición registrada: '+race.length+' actividad(es), '+Math.round(race.reduce((s,a)=>s+(numP(a.tss)||0),0))+' TSS reales de Intervals.icu');
 else{out.missing.push('actividad de competición registrada');out.uncertain=true;if(gc.raced!==true&&days>=1)out.needsConfirm='raced'}
 const e=postEtapa(b,asOf,nivel);
 out.stage=e.stage;out.alargada=e.alargada;out.pregunta=e.pregunta;
 if(e.hecha)out.info.push('Transición completada por tu confirmación');
 else if(e.alargada==='mas')out.reasons.push('Alargada porque has pulsado «Necesito más»');
 else if(e.alargada==='comprometida')out.reasons.push('Alargada: recuperación comprometida');
 else if(e.stage==='recovery')out.reasons.push('Primera semana tras la prueba');
 else if(e.stage==='transition')out.reasons.push('Segunda semana tras la prueba');
 if(e.pregunta&&!out.needsConfirm)out.needsConfirm='more';
 if(e.stage!=='recovery'&&!e.hecha){
  // fecha de la primera recuperación suficiente según los datos (informativa, para el aprendizaje)
  for(let k=2;k<=Math.min(days,120);k++){const d=plus(b.end,k);if(sufficientAt(b,d,D).ok){out.recoveryEnd=d;out.recoveryFromData=true;break}}
 }
 if(_postMemo.size>400)_postMemo.clear();_postMemo.set(memoKey,out);return out;
}
/* Etapa posterior a una A para una semana. En curso y pasadas: con tu recuperación; futuras: calendario y lo que hayas confirmado. */
function postStageForWeek(b,ws,today){
 today=today||localISO();
 const futura=ws>today||b.end>=today,gc=getSeasonCfg().goalConfirm[b.id]||{};
 if(gc.raced===false)return{blockId:b.id,stage:'done',provisional:false,reasons:[],missing:[],info:[],needsConfirm:null,uncertain:false};
 const e=postEtapa(b,ws,futura?null:latestReadiness(ws).level),base=futura?null:postStage(b,ws);
 const reasons=e.alargada==='mas'?['Alargada porque has pulsado «Necesito más»']:e.alargada==='comprometida'?['Alargada: recuperación comprometida']:futura&&e.stage!=='done'?['Estimación de la hoja de ruta: solo se alarga con recuperación comprometida o si pulsas «Necesito más».']:base?base.reasons:[];
 return{blockId:b.id,stage:e.stage,alargada:e.alargada,pregunta:e.pregunta,provisional:futura,reasons,missing:base?base.missing:[],info:base?base.info:[],needsConfirm:e.pregunta?'more':base?base.needsConfirm:null,uncertain:futura};
}
/* Única implementación de la regla de fases (hoja de ruta y generador). Granularidad semanal. */
function phaseForRange(ws,we,ctx){
 const A=ctx.anchors,warnings=[],cfg=ctx.cfg||getSeasonCfg();
 const overl=A.filter(b=>b.start<=we&&b.end>=ws).sort((a,b)=>(b.id===ctx.mainId)-(a.id===ctx.mainId)||a.start.localeCompare(b.start));
 const prev=A.filter(b=>b.end<ws).sort((a,b)=>b.end.localeCompare(a.end))[0]||null;
 const target=(ctx.goalBlock&&ctx.goalBlock.end>=ws&&isA(ctx.goalBlock)?ctx.goalBlock:null)||A.filter(b=>b.start>=ws).sort((a,b)=>a.start.localeCompare(b.start))[0]||null;
 const finalDays=cfg.finalWeeks*7,finalStart=plus(cfg.end,-(finalDays-1)),inFinal=daysBetween(finalStart,plus(ws,3))>=0;
 let post=null;if(prev&&!overl.length){post=postStageForWeek(prev,ws);if(post.stage==='done')post=null}
 let key,reason,focus=null,taperLight=false,meta=null;
 const postText=p=>(p.provisional?'estimación provisional (se confirma con tus datos): ':'')+(p.reasons.length?p.reasons.join(' · '):'indicadores disponibles compatibles con este estado');
 if(overl.length){const b=overl[0];focus=b;
  if(b.start>ws&&b.start<=we){key='taper';reason='Puesta a punto para '+b.name+' (A); las jornadas de prueba quedan reservadas como competición.'}
  else{key='competition';reason='Competición A: '+b.name+' ('+competitionDateLabel(b.start,b.end)+').'}
 }else{
  const td=target?daysBetween(ws,target.start):null,tw=target?taperDaysFor(target):0,inTaper=target&&td>=0&&td<=tw;
  if(post&&post.stage==='recovery'&&inTaper){
   const recWins=prev.id===ctx.mainId&&target.id!==ctx.mainId;
   warnings.push('Margen insuficiente entre '+prev.name+' y '+target.name+': la recuperación y la puesta a punto se solapan. '+(recWins?'Se prioriza el objetivo principal ('+prev.name+').':'Se prioriza la puesta a punto de '+target.name+'.'));
   if(recWins){key='recovery';focus=prev;meta=post;reason='Recuperación posterior a '+prev.name+' (objetivo principal): '+postText(post)}
   else{key='taper';focus=target;taperLight=td>7;reason='Puesta a punto: '+td+' días antes de '+target.name+' ('+target.start+').'}
  }else if(post&&inTaper){
   key='taper';focus=target;taperLight=td>7;reason='Puesta a punto: '+td+' días antes de '+target.name+' ('+target.start+').';
   warnings.push('La transición posterior a '+prev.name+' se solapa con la puesta a punto de '+target.name+': se prioriza la puesta a punto.');
  }else if(post){
   key=post.stage;focus=prev;meta=post;
   reason=(key==='recovery'?'Recuperación posterior a ':'Transición posterior a ')+prev.name+' (A): '+postText(post);
   if(target&&td<=49)warnings.push((key==='recovery'?'La recuperación':'La transición')+' posterior a '+prev.name+' se solapa con la ventana de preparación específica de '+target.name+': no se inicia la preparación específica hasta que haya recuperación suficiente.');
  }else if(target){focus=target;
   if(inTaper){key='taper';taperLight=td>7;reason='Puesta a punto: ventana final de '+td+' días antes de '+target.name+' ('+target.start+').'}
   else if(td<=49){key='specific';reason='Preparación específica para '+target.name+' (A); se utilizan sus demandas registradas.'}
   else if(td<=105){key='development';reason='Desarrollo de capacidades antes de '+target.name+' (A).'}
   else{key='general';reason='Preparación general con margen amplio antes de '+target.name+' (A).'}
  }else if(inFinal){key='final';reason='Transición final de temporada: últimas '+cfg.finalWeeks+' semanas antes del fin configurado ('+cfg.end+'). Reducción progresiva de la exigencia; no es una descarga 3:1.'}
  else if(A.some(b=>b.end<ws)){
   const remaining=daysBetween(ws,finalStart);
   key='maintenance';reason='Competición A completada y sin otra A posterior: mantener la forma (≈ 85 % de tu carga, calidad cada 2 semanas y sin progresión) en vez de seguir desarrollando sin objetivo. Si quieres seguir progresando, elige la fase manualmente.';

  }
  else if(ctx.focus==='event'){key='development';reason='Sin competición A posterior: desarrollo de capacidades. Las B y C no se preparan.'}
  else{key='general';reason='Sin competición A posterior: base y desarrollo aeróbico. Las B y C no se preparan.'}
 }
 return{key,label:PHASE_LABELS[key],reason,focusBlock:focus,goal:focus,taperLight,warnings,meta};
}
/* ===== v47 · Aprendizaje de ciclos anteriores (mínimo y prudente) =====
   Solo usa evaluaciones COMPLETAS ya guardadas (state.evaluationHistory) y recuperaciones observadas con datos (recoveryLog).
   No modifica ni sobrescribe ninguna evaluación ni ciclo anterior. Sin muestra suficiente no ajusta nada.
   Requisitos: al menos 3 evaluaciones completas con entrenamientos reales; un patrón debe repetirse en la mayoría de las últimas 4.
   La sensación subjetiva solo interviene de forma corroborante en la evaluación de cada ciclo; el aprendizaje sigue basándose en las señales fisiológicas. */
const LEARN_MIN=3;
function learningProfile(beforeStart){
 const all=(state.evaluationHistory||[]).filter(e=>e&&e.status==='complete'&&e.actualSessions>0&&(!beforeStart||e.end<beforeStart)).sort((a,b)=>a.start.localeCompare(b.start));
 const used=all.slice(-4),n=all.length,k=used.length,need=Math.ceil(k*.66);
 const out={n,used:k,min:LEARN_MIN,enough:n>=LEARN_MIN,cap:1,findings:[],notes:[],transitionFactor:.75,shift:null};
 const cfg=getSeasonCfg(),rl=Object.values(cfg.recoveryLog||{}).filter(x=>x&&Number.isFinite(Number(x.days)));
 // Recuperación posterior a una A: requiere al menos 2 recuperaciones observadas con datos.
 if(rl.length>=2){const d=rl.map(x=>Number(x.days)).sort((a,b)=>a-b),med=d[Math.floor(d.length/2)];
  out.recovery={count:rl.length,median:med};
  if(med>=10){out.transitionFactor=.65;out.findings.push({type:'recovery',text:'Tus últimas '+rl.length+' recuperaciones tras una A necesitaron una mediana de '+med+' días según tus datos: la transición posterior reduce más la carga (65 % en lugar de 75 %).'})}
  else out.notes.push('Recuperaciones observadas tras una A: mediana de '+med+' días; sin ajuste.')}
 else if(rl.length===1)out.notes.push('Recuperación observada tras una A: '+rl[0].days+' días. Con una sola no se aprende nada (mínimo 2).');
 if(!out.enough){out.notes.push('Evaluaciones completas con entrenamientos reales: '+n+' de '+LEARN_MIN+' necesarias. Sin evidencia suficiente: no se ajusta la progresión por aprendizaje.');return out}
 const adv=used.filter(e=>(e.signals||[]).filter(s=>s.available&&!s.corroborating).length>=2&&(e.signals||[]).filter(s=>s.adverse&&!s.corroborating).length>=1).length;
 const lowAd=used.filter(e=>e.adherence!=null&&e.adherence<.65).length;
 const over=used.filter(e=>e.tssComparable&&e.tssRatio!=null&&e.tssRatio>1.15).length;
 if(adv>=need){out.cap=Math.min(out.cap,.95);out.findings.push({type:'adverse',text:'Señales de recuperación desfavorables en '+adv+' de tus últimos '+k+' ciclos evaluados: la carga propuesta ha sido repetidamente demasiado alta para tu recuperación. Se limita la progresión (−5 %).'})}
 if(lowAd>=need){out.cap=Math.min(out.cap,.97);out.findings.push({type:'adherence',text:'Cumplimiento inferior al 65 % en '+lowAd+' de tus últimos '+k+' ciclos: no se progresa y conviene revisar disponibilidad y distribución (−3 %). No se interpreta como fatiga.'})}
 if(over>=need){out.cap=Math.min(out.cap,.97);out.findings.push({type:'overshoot',text:'Superaste la carga prevista en más de un 15 % en '+over+' de tus últimos '+k+' ciclos: se modera la progresión (−3 %).'})}
 // Turnos: solo informativo. Se necesita al menos 6 días previstos por turno y que el turno destaque.
 const agg={};used.forEach(e=>Object.entries(e.shiftStats||{}).forEach(([c,s])=>{const a=agg[c]||(agg[c]={planned:0,missed:0});a.planned+=s.planned;a.missed+=s.missed}));
 const tot=Object.values(agg).reduce((q,s)=>({p:q.p+s.planned,m:q.m+s.missed}),{p:0,m:0}),overall=tot.p?tot.m/tot.p:0,names={M:'mañana',T:'tarde',N:'noche',D:'descanso'};
 const bad=Object.entries(agg).filter(([c,s])=>s.planned>=6&&s.missed/s.planned>=.5&&s.missed/s.planned>=overall+.2);
 if(bad.length){out.shift=bad.map(([c,s])=>({code:c,planned:s.planned,missed:s.missed}));out.findings.push({type:'shift',text:'Las sesiones previstas en días de '+bad.map(([c,s])=>names[c]+' ('+s.missed+' de '+s.planned+' sin actividad)').join(' y ')+' se omiten mucho más que en el resto. Revisa las horas de disponibilidad de esos días; no se cambia la distribución automáticamente.'})}
 else if(!used.some(e=>e.shiftStats))out.notes.push('Las evaluaciones guardadas son anteriores a v47 y no incluyen el desglose por turno: no se puede analizar.');
 if(!out.findings.length)out.notes.push('Con '+n+' evaluaciones completas no hay un patrón repetido: no se ajusta nada.');
 return out;
}
/* Registra la duración observada de la recuperación (solo si salió de datos reales). No toca el historial de objetivos. */
function recordRecoveryOutcome(){
 const cfg=getSeasonCfg(),log={...cfg.recoveryLog};let ch=false;
 anchorBlocks(planningCompetitionBlocks()).forEach(b=>{if(log[b.id]||b.end>=localISO())return;
  const p=postStage(b,localISO());if(p.recoveryFromData&&p.stage!=='recovery'&&p.recoveryEnd){log[b.id]={name:b.name,end:b.end,recoveredOn:p.recoveryEnd,days:daysBetween(b.end,p.recoveryEnd),recordedOn:localISO()};ch=true}});
 if(ch)setSeasonCfg({recoveryLog:log});
}
/* Avisos de coincidencia: B/C dentro de la ventana de puesta a punto de una A (solo aviso, calendario intacto). */
function eventWarnings(blocks,lo,hi){
 const out=[];const A=anchorBlocks(blocks);
 (blocks||[]).filter(b=>!isA(b)).forEach(b=>A.forEach(a=>{const d=daysBetween(b.end,a.start),tw=taperDaysFor(a);
  if(d>=1&&d<=tw&&b.end>=lo&&b.start<=hi)out.push(b.name+' ('+prio(b)+', '+b.start+') coincide con la ventana de puesta a punto de '+a.name+' (A). Se mantiene en el calendario sin modificarlo; su carga real se contabilizará al cargar las actividades.');
 }));
 return out;
}
function phaseForWeek(form,goal,w){
 const ws=plus(form.start,w*7),we=plus(ws,6),selected=form.phase||'auto';
 const descriptions={
  general:'Construir resistencia aeróbica, regularidad y fuerza; calidad controlada según recuperación.',
  development:'Desarrollar la zona Threshold (Z5) y la capacidad de repetir esfuerzos, respetando recuperación y disponibilidad.',
  specific:'Preparar las demandas registradas del objetivo: perfil, duración, esfuerzos y formato de competición.',
  taper:'Reducir volumen y fatiga antes de la prueba; mantener solo activaciones breves si la recuperación lo permite.',
  competition:'La competición A ocupa esta semana. Sus jornadas se registran como eventos externos; no se programan entrenamientos encima ni se inventan sus TSS o duración.',
  recovery:'Asimilar la competición o la carga acumulada; predominan descanso y actividad muy suave. Dura mientras tus indicadores indiquen que lo necesitas.',
  transition:'Reanudar el entrenamiento de forma progresiva tras la recuperación: regularidad y actividad aeróbica suave, sin intensidad hasta recuperar tu carga habitual. La carga sube por escalones según lo exigente que fue la prueba. No es una semana de descarga 3:1.',
  maintenance:'Mantener la forma sin objetivo cercano: ≈ 85 % de la carga, una sesión de calidad cada dos semanas (dosis fija), salida larga sin progresión y fuerza de mantenimiento. No es desarrollo.',
  final:'Cierre de temporada: la carga baja de ≈ 60 % a ≈ 35 % de tu referencia, con 2–3 días libres por semana, actividad suave y libre en vez de bloques estructurados, y fuerza opcional. No es una descarga 3:1.'
 };
 const ctx=form.seasonContext&&Array.isArray(form.seasonContext.blocks)&&form.seasonContext.engine===ENGINE?{blocks:form.seasonContext.blocks,anchors:anchorBlocks(form.seasonContext.blocks),mainId:form.seasonContext.mainId||'',focus:form.seasonContext.focus||form.focus||'base',goalBlock:null}:phaseCtx({lo:form.start<getSeasonCfg().start?form.start:undefined,hi:plus(form.start,27)>getSeasonCfg().end?plus(form.start,27):undefined,focus:form.focus});
 const gb=goal&&goal.blockId?ctx.blocks.find(b=>b.id===goal.blockId&&isA(b))||null:null;ctx.goalBlock=gb;
 let core=phaseForRange(ws,we,ctx);
 if(selected!=='auto'){
  const nextA=gb||ctx.anchors.filter(b=>b.start>=ws).sort((a,b)=>a.start.localeCompare(b.start))[0]||null;
  core={key:selected,label:PHASE_LABELS[selected]||PHASE_LABELS.general,reason:'Fase seleccionada manualmente.',focusBlock:nextA,goal:nextA,taperLight:false,warnings:core.warnings};
 }
 const phase=core.key,focusBlock=core.focusBlock,taperLight=core.taperLight;
 const _lrn=learningProfile(form.start).transitionFactor;
 let _heavy=false,_dAfter=null;
 {const pb=(phase==='recovery'||phase==='transition')&&core.meta?core.focusBlock:null;
  if(pb&&pb.start&&pb.end){const span=daysBetween(pb.start,pb.end)+1;let rt=0;try{rt=raceActsFor(pb).reduce((s,a)=>s+(numP(a.tss)||0),0)}catch(e){}_heavy=span>=3||rt>=450;_dAfter=daysBetween(pb.end,plus(ws,3))}}
 // v73: la reducción tras una A depende de lo exigente que fue (≥ 3 días de prueba o ≥ 450 TSS reales): recuperación 50 % / 58 %;
 // transición por escalones (prueba exigente 60 › 70 › 75 %; prueba corta 70 › 75 %). El perfil aprendido (recuperaciones lentas) resta hasta 10 puntos.
 const recFactor=_heavy?.50:.58;
 const trFactor=phase==='transition'?Math.max(.45,(_dAfter==null?.75:_heavy?(_dAfter<=14?.60:_dAfter<=28?.70:.75):(_dAfter<=14?.70:.75))-(.75-_lrn)):.75;
 const cfgS=getSeasonCfg(),fDays=cfgS.finalWeeks*7,finalFrac=phase==='final'?Math.max(0,Math.min(1,(daysBetween(plus(cfgS.end,-(fDays-1)),plus(ws,3))-3)/Math.max(1,fDays-7))):0,finalFactor=.60-.25*finalFrac; // v73: 60 % › 35 %
 const demands=focusBlock?.demands||[],profile=focusBlock?.profile||'sin-definir',demandProfile=competitionDemandProfile(focusBlock);
 const demandLabels={'alta-montana':'alta montaña',montana:'montaña',rompepiernas:'rompepiernas',llano:'llano','resistencia-prolongada':'resistencia prolongada',generic:'sin perfil definido'};
 const _gs=(focusBlock&&focusBlock.start)||(goal&&goal[1])||null,_sub=(phase==='general'&&_gs)?(daysBetween(plus(ws,3),_gs)>147?'base1':'base2'):null;
 const SUB_LABEL={base1:'base aeróbica',base2:'base tempo'},SUB_DESC={base1:'Base aeróbica: prioridad al volumen Z2 y a la salida larga; una sola sesión de Sweet Spot por semana, con un escalón de dosis cada 2 semanas (techo 2 × 30 min) y sin bloques en Paso (Z3) en la salida larga.',base2:'Base tempo: se mantiene el volumen; el Sweet Spot sube hasta 2 × 35 / 3 × 25 min y, en las semanas 2 y 3, la salida larga (≥ 3 h) termina con un bloque de 20–25 min en Paso (Z3).'};
 return{key:phase,sub:_sub,label:_sub?(PHASE_LABELS.general+' · '+SUB_LABEL[_sub]):(PHASE_LABELS[phase]||PHASE_LABELS.general),description:phase==='specific'?'Preparación adaptada al perfil '+(demandLabels[demandProfile.profile]||demandProfile.profile)+': '+descriptions.specific+(demandProfile.demandOrder&&demandProfile.demandOrder.length?' Prioridades del perfil, de más a menos: '+demandProfile.demandOrder.join(' › ')+'.':''):(_sub?SUB_DESC[_sub]:(descriptions[phase]||descriptions.general)),reason:core.reason+(_heavy?' Prueba exigente (≥ 3 días o ≥ 450 TSS): la carga se reduce más y vuelve por escalones.':''),focusBlock,demands,profile,demandProfile,taperLight:!!taperLight,warnings:core.warnings||[],heavyPost:_heavy,multiStageDemand:!!demandProfile.chained,
  gk:gkOf(phase),meta:core.meta||null,
  tssFactor:phase==='competition'?0:phase==='taper'?(taperLight?TAPER_LIGHT:TAPER_FINAL):phase==='recovery'?recFactor:phase==='transition'?trFactor:phase==='final'?finalFactor:phase==='maintenance'?.85:phase==='specific'?.98:phase==='development'?1:1,
  hourFactor:phase==='competition'?0:phase==='taper'?(taperLight?TAPER_LIGHT:TAPER_FINAL):phase==='recovery'?recFactor:phase==='transition'?trFactor:phase==='final'?finalFactor:phase==='maintenance'?.85:phase==='specific'?.98:phase==='development'?1:1};
}
// Puesta a punto: reducción progresiva del volumen total entre un 41 y un 60 % durante ~2 semanas (hasta 21 días), manteniendo intensidad y frecuencia
// (Bosquet et al. 2007, Med Sci Sports Exerc, meta-análisis; Pubmed 17762369; revisión sistemática y meta-análisis en deportistas de resistencia 2023, Pubmed 37163550).
// Reducción de la semana previa a la última: −35 % (.65); última semana: −50 % (.50); promedio ≈ −42 %, dentro del rango.
const TAPER_LIGHT=.65,TAPER_FINAL=.50;
function qLvl(k,date,b){if(!b)return 0;const d=daysBetween(date,b.start);if(k==='general')return Math.max(0,Math.min(3,4-Math.floor((d-105)/28)));if(k==='development')return d>77?0:1;if(k==='specific')return d>=28?0:1;return 0}
function eventSession(event){
 const p=event.competitionPriority||'C',nm=(event.competitionName||'Competición')+(event.stageCount>1?' · '+(event.stageLabel||'Etapa '+(event.stageNumber||1)):''),hrs=Number(event.durationHours)||0;
 const dur=event.durationHours?'Duración prevista registrada;':'Duración no indicada.',tail=' Los TSS reales se incorporarán al cargar las actividades de Intervals.';
 const base={type:nm,hours:hrs,priority:'event',estimatedTss:0,unknownLoad:true,steps:[]};
 if(p==='B')return{...base,zone:'Competición (B)',objective:'Competición adicional (B): reservada en el calendario, sin preparación específica, puesta a punto ni recuperación programada. '+(event.detail||'')+' '+dur+tail+' Si el esfuerzo real es elevado, los entrenamientos posteriores se adaptarán a la recuperación observada.'};
 if(p==='C')return{...base,zone:'Entrenamiento competitivo (C)',objective:'Entrenamiento competitivo (C): jornada de entrenamiento con esfuerzo competitivo, sin preparación, puesta a punto ni recuperación programada. '+(event.detail||'')+' '+dur+tail+' Su carga real se contabilizará como cualquier otra actividad.'};
 return{...base,zone:'Competición',objective:'Jornada de competición A. '+(event.detail||'')+' '+dur+tail};
}
/* ===== v48 · Ajustes de realidad =====
   1) Referencia de carga efectiva (14 + 28 días, o fijada a mano).  2) Calidad anclada en lo ejecutado.
   3) Salida larga con progresión propia.  6) Una sola escala de TSS, calibrada con tus salidas Z2. */
let _doseAnchor=null;
const DOSE_GRID=[[['Z3',3,8],['Z3',3,10],['Z4',3,10]],[['Z3',3,12],['Z4',3,10],['Z4',3,12]],[['Z4',3,12],['Z4',2,20],['Z4',3,15]],[['Z4',2,20],['Z4',3,15],['Z4',2,25]]];
const DOSE_LADDER=[[3,8],[3,10],[3,12],[3,15],[3,18],[2,30],[2,35],[3,25]];
/* v283: ref = primer día de la semana de descarga del ciclo que se genera. Las 8 semanas se cuentan hasta ese día; el desvío del eFTP, con los datos de hoy */
function ftpCheckNeed(ref){
 try{
  const U=(typeof UP!=='undefined'?UP:{}),ftp=plannerFtp(),today=localISO();
  let reg=[];try{if(typeof FREG!=='undefined'&&Array.isArray(FREG))reg=FREG.filter(x=>x&&x.d)}catch(e){}
  const dates=reg.map(x=>x.d);
  (Array.isArray(U.cal?.act)?U.cal.act:[]).forEach(a=>{if(a&&a.d&&/bici|bike|ride|cicl/i.test(String(a.ty||''))&&/\b(test|ftp|rampa|ramp)\b|20\s*(?:min|['’′])\s*(?:max|all)/i.test(String(a.n||'')))dates.push(a.d)});
  const last=dates.sort().at(-1)||null,age=last?daysBetween(last,today):null,ageRef=last&&ref&&ref>today?daysBetween(last,ref):age;
  const ef=Number(U.ren?.ef?.valor)||null,drift=ef?ef/ftp-1:null;
  let need=false,reason='';
  if(last==null){need=true;reason='no hay ningún test ni registro de FTP'}
  else if(age>=56){need=true;reason='el último test o registro de FTP es de hace '+age+' días (más de 8 semanas)'}
  else if(ageRef>=56){need=true;reason='al empezar la semana de descarga habrán pasado '+ageRef+' días desde el último test o registro de FTP (más de 8 semanas)'}
  else if(drift!=null&&Math.abs(drift)>=.05&&age>=28){need=true;reason='el eFTP de Intervals ('+ef+' W) se aleja un '+Math.round(Math.abs(drift)*100)+' % del FTP vigente ('+ftp+' W)'}
  return{need,reason,last,age,ageRef,ef,drift,ftp};
 }catch(e){return{need:false,reason:''}}
}
function lastQualityDose(){
 try{
  const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[],today=localISO(),from=plus(today,-35);
  const re=/(\d+)\s*[x×*]\s*(\d+)\s*(?:['’′]|min\b|m\b)?\s+(?:(SS|sweet\s*spot|paso|tempo)\b|(\d{2,3})\s*%)/i,found=[];
  acts.forEach(a=>{
   if(!a||!a.d||a.d<from||a.d>today||!/bici|bike|ride|cicl/i.test(String(a.ty||'')))return;
   const m=String(a.n||'').match(re);if(!m)return;
   const sets=Number(m[1]),work=Number(m[2]);if(!(sets>=2&&sets<=6&&work>=8&&work<=40))return;
   let zone=null;
   if(m[3])zone=/^(ss|sweet)/i.test(m[3])?'Z4':'Z3';
   else{const p=Number(m[4]);zone=p>=89&&p<=95?'Z4':(p>=76&&p<=88?'Z3':null)}
   if(!zone)return;
   found.push({d:a.d,date:a.d,name:String(a.n).slice(0,40),zone,sets,work,total:sets*work});
  });
  found.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.total-a.total);
  return found[0]||null;
 }catch(e){return null}
}
function _generalDoseV129(w,lvl,sub){
 _doseAnchor=null;
 const grid=DOSE_GRID[Math.max(0,Math.min(3,lvl))][Math.min(w,2)],a=lastQualityDose();
 if(!a)return grid;
 let idx=0;DOSE_LADDER.forEach((d,i)=>{if(d[0]*d[1]<=a.total+2)idx=i});
 _doseAnchor=a;
 const step=sub==='base1'?Math.floor(Math.min(w,2)/2):Math.min(w,2); // v73: en base aeróbica la dosis sube un escalón cada 2 semanas
 if(a.zone==='Z3'&&Math.min(w,2)===2){const d=DOSE_LADDER[idx];return['Z4',d[0],d[1]]}
 const capIdx=Math.max(idx,sub==='base1'?5:DOSE_LADDER.length-1),d=DOSE_LADDER[Math.min(DOSE_LADDER.length-1,capIdx,idx+step)];
 return[a.zone,d[0],d[1]];
}
/* ===== v138 (1.8 b1) · Dosis de calidad por nivel de la zona =====
   Cadena: nivel de la zona (AFFNIV) → ancla por nombre → rejilla. La zona de la sesión la sigue eligiendo el Planificador, con la excepción de la regla 2.
   Lee solo la API pública de AFFNIV (analizar y params); si falta o falla, devuelve null y se usa la v129.
   Reglas (constantes editables aquí):
   1) Tope de rampa: con la temporada de menos de RAMP_DAYS días, o con una sesión seguida sin cumplir en el nivel actual, la dosis no sube dentro del ciclo (semanas 1–3 = nivel L).
   2) Equilibrio: la semana 2 del ciclo (w = 1) es de Paso (Z3) si el nivel vigente de Z4 supera en EQ_GAP o más al de Z3 (nivel de Z3 + 1; si ese nivel está caducado o con un fallo, se consolida).
   3) Durabilidad: ver el bloque final de Paso en la salida larga de w = 2 en base aeróbica (más abajo, junto al de base tempo). */
const RAMP_DAYS=56,NIV_STALE_DAYS=35,EQ_GAP=2;
let _doseLog=[],_doseSrc=null,_nivCache={};
function _niv(z){
 try{
  if(Object.prototype.hasOwnProperty.call(_nivCache,z))return _nivCache[z];
  let out=null;const A=window.AFFNIV;
  if(A&&typeof A.analizar==='function'&&typeof A.params==='function'){
   const r=A.analizar().zonas[z];
   if(r&&r.L>0){const last=r.last,dias=last?daysBetween(last.d,localISO()):null;
    out={z,L:r.L,fl:r.fl||0,ultima:last?{d:last.d,dias,min:Math.round(last.s.dose)}:null,caduca:!last||dias>NIV_STALE_DAYS,P:A.params()}}}
  _nivCache[z]=out;return out;
 }catch(e){return null}
}
function _nivVivo(z){const r=_niv(z);return r&&!r.caduca?r:null}
function _nivelDe(z,min){const P=_niv(z).P,e=P.esc[z];let n=0;for(let l=0;l<10;l++)if(min>=e[l]*(1-P.tol/100))n=l+1;return n}
function _ladderIdx(z,Lt){for(let i=0;i<DOSE_LADDER.length;i++){if(_nivelDe(z,DOSE_LADDER[i][0]*DOSE_LADDER[i][1])>=Lt)return i}return DOSE_LADDER.length-1}
function _eqSemana(w){if(w!==1)return null;const n4=_nivVivo(4),n3=_niv(3);return n4&&n3&&n4.L-n3.L>=EQ_GAP?{n4,n3}:null}
function _doseByLevel(w,sub,date){
 const n4=_nivVivo(4);if(!n4)return null;
 const ww=Math.min(w,2),eq=_eqSemana(w),age=date?daysBetween(getSeasonCfg().start,date):null,rampa=age!=null&&age<RAMP_DAYS,fallo=n4.fl>0,congela=rampa||fallo;
 let z,L;
 if(eq){z=3;const n3=eq.n3;L=(n3.caduca||n3.fl>0)?n3.L:n3.L+1}
 else{z=4;L=n4.L+(congela?0:(sub==='base1'?Math.floor(ww/2):ww))}
 let k=_ladderIdx(z,L);
 if(sub==='base1'){const base=_ladderIdx(z,eq?eq.n3.L:n4.L);k=Math.min(k,Math.max(base,5))} // techo 2 × 30 min en base aeróbica (como la v129)
 const d=DOSE_LADDER[k],n3=_niv(3);
 _doseSrc={w,src:'nivel',z:'Z'+z,L,L4:n4.L,L3:n3?n3.L:null,ult:n4.ultima,rampa,fallo,eq:!!eq};
 _doseLog.push(_doseSrc);
 return['Z'+z,d[0],d[1]];
}
function _srcNote(s){
 if(!s||s.src!=='nivel')return '';
 if(s.eq)return ' Semana de Paso por equilibrio de niveles (Z3 nivel '+s.L3+' frente a Z4 nivel '+s.L4+').';
 return ' Dosis del nivel Z4 '+s.L4+(s.rampa?' (sin subir: temporada de menos de 8 semanas)':s.fallo?' (sin subir: una sesión seguida sin cumplir en este nivel)':'')+'.';
}
function generalDose(w,lvl,sub,date){
 _doseAnchor=null;_doseSrc=null;
 let r=null;try{r=_doseByLevel(w,sub,date)}catch(e){r=null;_doseSrc=null} // cualquier fallo → comportamiento de la v129
 return r||_generalDoseV129(w,lvl,sub);
}
function calibrateTss(){
 try{
  const U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[],today=localISO(),from=plus(today,-56);
  const rates=acts.filter(a=>a&&a.d>=from&&a.d<=today&&/bici|bike|ride|cicl/i.test(String(a.ty||''))&&!/carrera|race/i.test(String(a.st||''))&&numP(a.s)>=5400&&numP(a.tss)>0).map(a=>{let f=numP(a.iff);if(f==null)return null;if(f>3)f/=100;return f>=.58&&f<=.76?numP(a.tss)/(numP(a.s)/3600):null}).filter(x=>x!=null).sort((a,b)=>a-b);
  if(rates.length>=6){const med=rates[Math.floor(rates.length/2)],mid=tssFromSteps(buildSessionSteps({hours:2.5,priority:'volumen',type:'Resistencia aeróbica',zone:'Z2',objective:''},'general'))/2.5;
   if(!(mid>0))throw new Error('sin referencia');
   TSS_CAL=TSS_INTERVALS_SCALE?1:Math.max(.70,Math.min(1,mid/med));TSS_CAL_INFO={n:rates.length,source:'salidas Z2 largas de los últimos 56 días',real:med,mid};return}
 }catch(e){}
 TSS_CAL=TSS_INTERVALS_SCALE?1:0.85;TSS_CAL_INFO={n:0,source:'valor por defecto'};
}
function sessionReal(x,w){if(!x||x.priority==='event')return 0;const t=Number(x.estimatedTss)||0;return (x.priority==='fuerza'||x.priority==='test')?t:t/(Number(w&&w.tssCal)||TSS_CAL)}
/* v257 · carga estimada de una prueba (aff-pruebas.js). Solo para enseñarla y para la revisión semanal: el generador no la usa.
   Se calcula al pintar, así que vale también para ciclos ya guardados. null = sin duración ni distancia, o marcada como no disputada. */
function pruebaDia(d){
 if(!d||!d.eventInfo)return null;
 const e=d.eventInfo,out={date:d.date,name:(e.competitionName||'Prueba')+(e.stageCount>1?' · '+(e.stageLabel||'Etapa '+(e.stageNumber||1)):''),prio:e.competitionPriority||'C',h:0,tss:0,src:'',no:false,ok:false};
 try{
  const b=planningCompetitionBlocks().find(x=>x.stages.some(s=>s.date===d.date)),st=b?b.stages.filter(s=>s.date===d.date):[{name:e.name,date:d.date,detail:e.detail||'',priority:e.stagePriority||'C',durationHours:e.durationHours||''}];
  if(b&&(getSeasonCfg().goalConfirm[b.id]||{}).raced===false)out.no=true;
  const q=window.AFFPRU?st.map(s=>window.AFFPRU.etapa(s,b?b.stages.length:(e.stageCount||1),b&&b.stages.length===1?(b.totalHours||b.durationHours):0)):[];
  if(q.length&&q.every(Boolean)){out.h=q.reduce((a,x)=>a+x.h,0);out.tss=q.reduce((a,x)=>a+x.tss,0);out.src=q.some(x=>x.src==='estimada')?'estimada':q[0].src;out.ok=true}
 }catch(x){console.error('pruebaDia',x)}
 return out}
function weekPruebas(w){const l=((w&&w.days)||[]).map(pruebaDia).filter(x=>x&&!x.no);return{l,n:l.length,tss:l.reduce((a,x)=>a+x.tss,0),h:l.reduce((a,x)=>a+x.h,0),falta:l.filter(x=>!x.ok).length}}
/* «+ 264 de la prueba (estimados)» o vacío */
function pruebasTxt(w){const q=weekPruebas(w);if(!q.n)return'';const s=q.n>1?'las pruebas':'la prueba';return q.tss?' + ≈ '+fmtP(q.tss,0)+' de '+s+(q.falta?' (falta la duración de '+q.falta+')':''):' + '+s+', sin duración para estimar'}
function weekRealTss(w){return(w.days||[]).reduce((a,d)=>a+sessionReal(d.session,w)+sessionReal(d.secondarySession,w),0)}
/* v184 (P2) · segunda calidad en alta montaña (desarrollo). Ventanas = días entre el inicio de la semana y el objetivo A; el orden de cada lista es el de preferencia. */
const Q2_NOTA='Solo si ese día tu recuperación es normal; si no, cámbiala por Z2';
const Q2_VO2=(sets)=>({nom:'VO₂ máx. '+sets+' × 3 min',type:'Intervalos VO₂ máx. '+sets+' × 3 min',zone:'Z6',ifac:.92,min:sets===5?1.25:1,spec:{sets,workMin:3,recoveryMin:3,zone:'Z6',label:'Intervalo VO₂ máx.'}});
const Q2_TH=(sets)=>({nom:'Threshold (Z5) '+sets+' × 10 min',type:'Threshold (Z5) '+sets+' × 10 min',zone:'Z5',ifac:.90,min:sets===3?1.25:1,spec:{pattern:'steady',sets,workMin:10,recoveryMin:5,zone:'Z5',label:'Threshold (Z5)'}});
const Q2_DOSIS=[
 {id:'vo2a',v:[Q2_VO2(4)],win:[98,91,84,77]},
 {id:'vo2b',v:[Q2_VO2(5),Q2_VO2(4)],win:[91,84,77]},
 {id:'th',v:[Q2_TH(3),Q2_TH(2)],win:[63,70,56]}
];
function q2Apply(cycle,o){
 const{form,goal,ready,eventByDate,bp,priorCycle,recent}=o;
 const info=[0,1,2,3].map(w=>phaseForWeek(form,goal,w));
 const alta=i=>i.demandProfile?.profile==='alta-montana'&&!!i.focusBlock;
 const ref=info.find(i=>alta(i)&&(i.gk==='development'||i.gk==='specific'));
 if(!ref)return[];
 const a=ref.focusBlock.start,avisos=[],usadas=new Set(),cyEnd=plus(form.start,27);
 const semana=lo=>{let ws=plus(form.start,Math.floor((daysBetween(form.start,a)-lo)/7)*7);return ws};
 const ev=d=>eventByDate[d],bc=ws=>[0,1,2,3,4,5,6].some(k=>{const e=ev(plus(ws,k));return e&&e.competitionPriority!=='A'});
 const carga=ws=>((Math.round(daysBetween(form.start,ws)/7)%4)+4)%4!==3;
 const antes=[priorCycle,state.previousCycle,state.generated].filter(c=>c&&c.weeks).flatMap(c=>c.weeks.flatMap(w=>w.days||[])).filter(d=>d.date<form.start);
 const ses=d=>[d.session,d.secondarySession].filter(Boolean);
 const hecha=id=>antes.some(d=>ses(d).some(x=>x.intervalSpec&&x.intervalSpec.q2===id&&x.intervalSpec.q2goal===a));
 const todos=()=>antes.concat(cycle.flatMap(w=>w.days));
 const duras=['calidad','calidad2','test'];
 const rec=Number(recent&&recent.q2rec)||0,freq=Number(recent&&recent.weeklyBike)||0;
 const freno=ready.level!=='normal'?'la recuperación no es normal':freq<4?'menos de 4 salidas por semana en los últimos 28 días':rec<2?'menos de 2 salidas de calidad en los últimos 28 días ('+rec+')':'';
 const intentar=(w,dose,v)=>{
  const wk=cycle[w],gk=info[w].gk,days=wk.days;
  if(wk.postA&&wk.postA.sinQ)return'vuelta tras una prueba A';
  if(days.filter(d=>d.cap>0&&!d.eventInfo).length<5)return'menos de 5 días disponibles';
  const tssDe=x=>Number(x&&x.estimatedTss)||0,total=()=>days.reduce((s,d)=>s+ses(d).filter(x=>x.priority!=='event').reduce((t,x)=>t+tssDe(x),0),0);
  const montar=x=>{x.steps=buildSessionSteps(x,gk);fixTssFromSteps(x)};
  const dist=(d,pred)=>Math.min(99,...todos().filter(y=>y!==d&&ses(y).some(pred)).map(y=>Math.abs(daysBetween(y.date,d.date))));
  const cands=[];
  days.forEach(d=>{
   const s=d.session,s2=d.secondarySession;
   // v241: nunca junto a la fuerza; un día vacío vale si queda otro libre en la semana
   const libreY=z=>!z||(z.priority==='descanso'&&!Number(z.hours)),vacio=libreY(s)&&!s2&&d.cap>0&&days.some(y=>y!==d&&!y.eventInfo&&!ses(y).some(z=>Number(z.hours)>0));
   const slot=(s&&s.priority==='volumen')||vacio?'session':null;
   if(!slot)return;const x=vacio?{type:'',hours:0}:d[slot];
   if(x.blk||x.longRideSpec||/encadenado|víspera/i.test(x.type))return;
   if(d.entre||d.eventInfo||bp.map.has(d.date)||bp.noQ(d.date)||d.date===bp.eve)return;
   if([-2,-1].some(k=>ev(plus(d.date,k)))||[1,2].some(k=>{const e=ev(plus(d.date,k));return e&&(e.competitionPriority==='A'||(k===1&&(e.competitionPriority==='B'||e.competitionPriority==='C')))}))return;
   const sucio=d.postNight||dist(d,y=>duras.includes(y.priority))<2||dist(d,y=>y.priority==='fondo')<2;if(sucio)return; // v242: solo en día limpio
   const otra=ses(d).filter(y=>y!==x).reduce((t,y)=>t+(Number(y.hours)||0),0),libre=d.cap-otra;
   if(libre<v.min)return;
   cands.push({d,slot,x,libre,vacio,gap:dist(d,y=>duras.includes(y.priority))});
  });
  if(!cands.length)return'no hay ningún día limpio con '+String(v.min).replace('.',',')+' h';
  cands.sort((p,q)=>q.gap-p.gap||q.libre-p.libre||p.d.index-q.d.index);
  const techo=Math.max((Number(wk.targetTss)||0)*1.05,total());
  for(const c of cands){
   const foto=days.map(d=>[d,d.session&&{...d.session},d.secondarySession&&{...d.secondarySession}]);
   const n={type:v.type,hours:Math.floor(Math.min(c.libre,Math.max(v.min,Math.min(Number(c.x.hours)||0,1.5)))*4)/4,zone:v.zone,ifac:v.ifac,priority:'calidad2',
    objective:(dose.id==='th'?'Segunda calidad de la semana: trabajo Threshold (Z5) para sostener esfuerzos largos en puerto. ':'Segunda calidad de la semana: potencia aeróbica máxima con series cortas. ')+Q2_NOTA+'.',
    intervalSpec:{...v.spec,q2:dose.id,q2goal:a,secondary:true}};
   montar(n);c.d[c.slot]=n;
   const otros=days.flatMap(d=>ses(d)).filter(x=>x!==n&&x.priority==='volumen'&&!x.blk&&String(x.zone||'').includes('Z2'));
   while(total()>techo+.5){const y=otros.filter(x=>x.hours-.25>=.75).sort((p,q)=>q.hours-p.hours)[0];if(!y)break;y.hours=Math.round((y.hours-.25)*4)/4;montar(y)}
   while(total()>techo+.5&&n.hours-.25>=v.min){n.hours=Math.round((n.hours-.25)*4)/4;montar(n)}
   // v241: en un día que estaba libre, para no subir la carga se cambia un rodaje entero por ese descanso
   if(c.vacio)while(total()>techo+.5){const y=days.filter(z=>z!==c.d&&z.session&&z.session.priority==='volumen'&&!z.session.blk&&!z.secondarySession).sort((p,q)=>p.session.hours-q.session.hours)[0];if(!y)break;y.session={type:'Descanso',hours:0,zone:'Descanso',objective:'Descanso: la segunda calidad se ha colocado en un día limpio.',priority:'descanso',estimatedTss:0}}
   if(total()<=techo+.5&&n.intervalSpec)return'';
   foto.forEach(([d,s,s2])=>{d.session=s;d.secondarySession=s2});
  }
  return'la carga pasaría del límite semanal';
 };
 const corta=d=>dateLabel(d);
 Q2_DOSIS.forEach(dose=>{
  if(hecha(dose.id))return;
  const base=dose.v[0].nom,primera=semana(dose.win[0]);
  // solo se informa en el ciclo que contiene alguna de sus semanas
  if(!dose.win.some(lo=>{const ws=semana(lo);return ws>=form.start&&ws<=cyEnd}))return;
  if(freno){if(primera>=form.start&&primera<=cyEnd)avisos.push(base+' (semana del '+corta(primera)+') no se programa: '+freno+'.');return}
  let motivo='';
  for(const lo of dose.win){
   const ws=semana(lo);
   if(ws<form.start)continue;
   const porque=!carga(ws)?'es de descarga':bc(ws)?'tiene prueba B/C':usadas.has(ws)?'ya tiene segunda calidad':'';
   if(ws>cyEnd){if(porque){continue}if(motivo)avisos.push(base+': '+motivo+'. Queda pendiente para la semana del '+corta(ws)+'.');return}
   const w=Math.round(daysBetween(form.start,ws)/7),i=info[w];
   let r=porque?'la semana del '+corta(ws)+' '+porque:'';
   if(!r&&!(alta(i)&&(i.gk==='development'||(lo===56&&i.gk==='specific'))))r='la semana del '+corta(ws)+' no es de desarrollo';
   if(!r&&cycle[w].days.some(d=>ses(d).some(x=>x.priority==='calidad2')))r='la semana del '+corta(ws)+' ya tiene segunda calidad';
   if(!r){
    for(const v of dose.v){const f=intentar(w,dose,v);if(!f){usadas.add(ws);if(ws!==primera||v!==dose.v[0])avisos.push(base+' (semana del '+corta(primera)+'): '+(v!==dose.v[0]?'pasa a '+v.nom+(ws!==primera?' en la semana del '+corta(ws):''):'pasa a la semana del '+corta(ws))+(motivo?' porque '+motivo:'')+'.');return}r='en la semana del '+corta(ws)+', '+f}
   }
   if(!motivo)motivo=r;
  }
  avisos.push(base+' (semana del '+corta(primera)+') se pierde'+(motivo?': '+motivo:'')+'.');
 });
 return avisos;
}
function q2CardHtml(c){
 const av=(c.weeks||[]).flatMap(w=>w.q2Avisos||[]);
 return av.length?'<div class="card" style="margin-top:12px"><h2>Segunda calidad</h2>'+av.map(t=>'<p class="note">⚠ '+escP(t)+'</p>').join('')+'</div>':'';
}
/* ===== v185 · test de durabilidad (5 min en fresco y 5 min tras 2.000 kJ). Solo actúa con la casilla marcada. ===== */
const DUR5={kj:2050,z2:.66,gapDias:56,tssMax:1.05,nomA:'DUR5 A · VO2 5 min fresco',nomB:'DUR5 B · VO2 5 min tras 2000kJ'};
function dur5Tiempo(ftp){const w=DUR5.z2*ftp,z=Math.ceil(DUR5.kj*1000/w/60);return{w:Math.round(w),z2Min:z,h:Math.ceil((z+15)/15)/4}}
function dur5Hm(min){return Math.floor(min/60)+' h '+String(Math.round(min%60)).padStart(2,'0')}
function dur5Sesiones(cyc){const o=[];((cyc&&cyc.weeks)||[]).forEach(w=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(x&&x.dur5)o.push({date:d.date,s:x})})));return o}
/* Último test B: actividad con «DUR5 B» en el nombre, o B planificado con una salida ese día de duración suficiente (o aún pendiente). */
function dur5Ultimo(cycles,acts,before,today){
 let last=null;const bici=a=>a&&/bici|bike|ride|cicl/i.test(String(a.ty||'')),up=d=>{if(d<before&&(!last||d>last))last=d};
 (acts||[]).forEach(a=>{if(bici(a)&&/DUR5\s*B/i.test(String(a.n||a.name||'')))up(a.d)});
 cycles.forEach(c=>dur5Sesiones(c).forEach(({date,s})=>{if(s.dur5!=='B')return;
  if(date>=today||(acts||[]).some(a=>bici(a)&&a.d===date&&Number(a.s)>=Number(s.hours)*3600*.85))up(date)}));
 return last;
}
function dur5Place(o){
 const{days,prev,form,phaseInfo,ready,ftpNeed,noQ,noTest,bp,eventByDate,cycles,acts}=o;
 const no=m=>({ok:false,motivo:m});
 if(!['general','development','specific'].includes(phaseInfo.gk))return no('fase');
 if(ready.level!=='normal')return no('recuperacion');
 if(days.some(d=>d.eventInfo))return no('prueba');
 if(phaseInfo.focusBlock&&daysBetween(days[0].date,phaseInfo.focusBlock.start)<=28)return no('objetivo');
 if(ftpNeed.need)return no('ftp');
 const last=dur5Ultimo(cycles,acts,form.start,localISO());
 const ftp=plannerFtp(),T=dur5Tiempo(ftp);
 const largas=prev.flatMap(d=>[d.session,d.secondarySession]).filter(x=>x&&x.priority==='fondo').map(x=>Number(x.hours)||0),maxLarga=largas.length?Math.max(...largas):0;
 const extra={ftp,T,maxLarga,last};
 const fail=m=>({ok:false,motivo:m,...extra});
 if(T.h>maxLarga+1e-9)return fail('larga');
 const gap=(a,b)=>Math.abs(daysBetween(a,b));
 const evCerca=d=>[1,2].some(k=>{const e=eventByDate[plus(d.date,k)];return e&&['A','B'].includes(e.competitionPriority)});
 const libre=d=>!d.eventInfo&&!d.postNight&&!d.entre&&!noQ(d)&&!(noTest&&noTest(d))&&!bp.noQ(d.date)&&!bp.noPrime(d.date)&&!bp.map.has(d.date)&&!evCerca(d);
 if(last&&days.every(d=>daysBetween(last,d.date)<DUR5.gapDias))return fail('8sem');
 const As=days.filter(d=>libre(d)&&d.cap>=1.25),Bs=days.filter(d=>libre(d)&&d.code!=='N'&&d.cap>=T.h&&(!last||daysBetween(last,d.date)>=DUR5.gapDias));
 if((!Bs.length||!As.length)&&noTest&&days.some(d=>!d.eventInfo&&noTest(d)))return fail('tras');
 if(!Bs.length)return fail(last&&days.some(d=>libre(d)&&d.code!=='N'&&d.cap>=T.h)?'8sem':'horasB');
 if(!As.length)return fail('diaA');
 const isPrime=x=>x&&(x.sweetPrime||x.profilePrime),isQ=x=>x&&(['calidad','calidad2','test'].includes(x.priority)||(x.blk&&x.blk.paso>0));
 const ses=d=>[d.session,d.secondarySession].filter(x=>x&&Number(x.hours)>0);
 const tssDe=L=>L.reduce((a,d)=>a+blkTss(d.session,phaseInfo.gk)+blkTss(d.secondarySession,phaseInfo.gk),0);
 const base=tssDe(days),techo=base*DUR5.tssMax;
 let best=null,why={};
 for(const a of As)for(const b of Bs){
  if(b.index-a.index<3){why.sep=(why.sep||0)+1;continue}
  const cerca=date=>gap(date,a.date)<2||gap(date,b.date)<2;
  const W=days.map(d=>({...d,session:d.session?{...d.session}:null,secondarySession:d.secondarySession?{...d.secondarySession}:null}));
  const A=W[a.index],B=W[b.index];
  const durA=W.flatMap(ses).find(isPrime),longS=W.flatMap(ses).filter(x=>x.priority==='fondo');
  const baseB=longS.length?Math.max(...longS.map(x=>x.hours)):Math.min(2,T.h),baseA=durA?durA.hours:1.25,primeDia=W.find(d=>ses(d).some(isPrime)),largaDia=W.find(d=>ses(d).some(x=>x.priority==='fondo'));
  W.forEach(d=>{['session','secondarySession'].forEach(k=>{const x=d[k];if(!x)return;
   if(x.priority==='fondo')d[k]=null;
   else if(isPrime(x)){x.sweetPrime=false;x.profilePrime=null;x.intervalSpec=null;x.type='Resistencia aeróbica';x.zone='Z2';x.priority='volumen';x.objective='Rodaje aeróbico cómodo en la descarga, sin intensidad: la activación la cubre el test de durabilidad.'}})});
  // fuerza de pierna a menos de 48 h de un test: se saca para recolocarla
  const fuera=[];
  W.forEach(d=>{['session','secondarySession'].forEach(k=>{if(d[k]&&d[k].priority==='fuerza'&&cerca(d.date)){fuera.push({s:d[k],de:d.date});d[k]=null}});if(!d.session&&d.secondarySession){d.session=d.secondarySession;d.secondarySession=null}});
  if(W.some(d=>cerca(d.date)&&ses(d).some(x=>isQ(x)&&d!==A&&d!==B))||[A,B].some(d=>ses(d).some(isQ))){why.calidad=(why.calidad||0)+1;continue}
  if([A,B].some(t=>prev.some(d=>gap(d.date,t.date)<2&&ses(d).some(x=>isQ(x)||x.priority==='fuerza'||(x.priority==='fondo'||x.priority==='volumen')&&x.hours>2)))){why.previo=(why.previo||0)+1;continue}
  A.session={type:DUR5.nomA,hours:1.25,zone:'Z6',priority:'test',dur5:'A',durBase:baseA,estimatedTss:0,
   objective:'Durabilidad, sesión A: 5 min a tope en fresco. Sin calidad ni fuerza de pierna 48 h antes ni 48 h después. Repite siempre la misma subida y anota la potencia media de los 5 min.'};
  A.secondarySession=null;
  B.session={type:DUR5.nomB,hours:T.h,zone:'Z2–Z6',priority:'test',dur5:'B',durBase:baseB,durFtp:ftp,estimatedTss:0,
   objective:'Durabilidad, sesión B: Z2 (≈ '+T.w+' W) hasta que el contador marque 2.050 kJ (≈ '+dur5Hm(T.z2Min)+') y entonces 5 min a tope, en la misma subida que en A. Manda el contador de kJ, no el reloj. Come y bebe igual en cada repetición. Anota la potencia media y los kJ al empezar. Si no llegas a 2.050 kJ, no cuenta.'};
  B.secondarySession=null;
  // recolocar la fuerza
  let ok=true;const movida=[];
  for(const f of fuera){
   const hayF=(date)=>W.concat(prev).some(d=>gap(d.date,date)<2&&ses(d).some(x=>x.priority==='fuerza'));
   const t=W.filter(d=>!cerca(d.date)&&!d.weekend&&!d.holiday&&!d.eventInfo&&d.cap>=1&&!bp.noSt(d.date)&&!hayF(d.date)&&!d.secondarySession&&(!d.session||d.session.priority==='volumen'&&d.session.hours+f.s.hours<=d.cap+1e-9))
    .sort((x,y)=>(x.session?1:0)-(y.session?1:0)||Number(x.postNight)-Number(y.postNight)||gap(x.date,f.de)-gap(y.date,f.de))[0];
   if(!t){ok=false;break}
   if(t.session)t.secondarySession=f.s;else t.session=f.s;
   movida.push({de:f.de,a:t.date});
  }
  if(!ok){why.fuerza=(why.fuerza||0)+1;continue}
  // Z2 de más de 2 h el día anterior a un test
  W.forEach(d=>{if([A,B].some(t=>daysBetween(d.date,t.date)===1))ses(d).forEach(x=>{if(x.priority==='volumen'&&x.hours>2)x.hours=2})});
  [A.session,B.session].forEach(x=>{x.steps=buildSessionSteps(x,phaseInfo.gk);fixTssFromSteps(x)});
  // TSS: solo se recorta Z2 suelto, de mayor a menor
  const sueltos=()=>W.filter(d=>d!==A&&d!==B).flatMap(d=>['session','secondarySession'].map(k=>({d,k,x:d[k]}))).filter(z=>z.x&&z.x.priority==='volumen'&&z.x.hours>0).sort((p,q)=>q.x.hours-p.x.hours);
  let cut=0;
  while(tssDe(W)>techo){
   const L=sueltos();if(!L.length)break;
   const z=L.find(z=>z.x.hours-.25>=.75-1e-9);
   if(z){z.x.hours=Math.round((z.x.hours-.25)*4)/4;cut+=.25}else{cut+=L[0].x.hours;L[0].d[L[0].k]=null}
   W.forEach(d=>{if(!d.session&&d.secondarySession){d.session=d.secondarySession;d.secondarySession=null}});
  }
  if(tssDe(W)>techo+.5){why.tss=(why.tss||0)+1;continue}
  const score=(largaDia&&b.date===largaDia.date?100:0)+(primeDia&&a.date===primeDia.date?30:0)-40*movida.length-cut*10-(b.index-a.index)-(a.date===days[0].date?5:0);
  if(!best||score>best.score)best={score,W,a:a.date,b:b.date,movida,tss:tssDe(W),base,cut};
 }
 if(!best){const k=Object.keys(why).filter(x=>x!=='sep').sort((x,y)=>why[y]-why[x])[0];return fail(k||'sep')}
 best.W.forEach((w,i)=>{days[i].session=w.session;days[i].secondarySession=w.secondarySession});
 return{ok:true,a:best.a,b:best.b,movida:best.movida,tss:Math.round(best.tss),base:Math.round(best.base),...extra};
}
function dur5Texto(r){
 const m={fase:'la fase de esta descarga no admite tests (puesta a punto, competición, recuperación o transición)',recuperacion:'la recuperación no está en nivel normal',prueba:'hay una prueba en la semana de descarga',tras:'no hay días válidos con 48 h limpias tras la última prueba',objetivo:'faltan 28 días o menos para el objetivo A',ftp:'esta descarga lleva el test de FTP, que manda','8sem':'no han pasado 8 semanas desde el último test',
  larga:r.T?'B dura ≈ '+dur5Hm(r.T.h*60)+' (2.050 kJ a '+r.T.w+' W) y la salida más larga de las 3 semanas de carga es de '+dur5Hm(r.maxLarga*60):'',
  horasB:r.T?'ningún día válido de la descarga tiene '+dur5Hm(r.T.h*60)+' libres para B (no vale tras noche ni en turno de noche)':'',
  diaA:'no hay ningún día válido de 1 h 15 para A',sep:'no hay dos días válidos separados al menos 72 h',calidad:'no queda un hueco a 48 h de las sesiones de calidad',previo:'no hay 48 h limpias antes de los tests (calidad, fuerza o salida larga al final de la semana 3)',fuerza:'la fuerza no se puede recolocar a 48 h de los dos tests',tss:'no se puede mantener el TSS de la descarga ni quitando el Z2 suelto'};
 if(r.ok)return 'Test de durabilidad: A el '+dateLabel(r.a)+' y B el '+dateLabel(r.b)+' ('+dur5Hm(r.T.h*60)+', FTP '+r.ftp+' W). TSS de la descarga '+r.base+' → '+r.tss+'.'+(r.movida.length?' Fuerza movida: '+r.movida.map(x=>dateLabel(x.de)+' → '+dateLabel(x.a)).join(', ')+'.':'')+' Regístralos en Intervals con su nombre.';
 return 'Durabilidad: sin test en este ciclo; '+(m[r.motivo]||r.motivo)+'. Se intentará en la siguiente descarga.';
}
function nocheCardHtml(c){const av=(c.weeks||[]).flatMap(w=>w.nocheAvisos||[]);return av.length?'<div class="card" style="margin-top:12px"><h2>Semanas sin calidad</h2>'+av.map(t=>'<p class="note">⚠ '+escP(t)+'</p>').join('')+'</div>':''}
function dur5CardHtml(c){const av=(c.weeks||[]).flatMap(w=>w.dur5Avisos||[]);return av.length?'<div class="card" style="margin-top:12px"><h2>Test de durabilidad</h2>'+av.map(t=>'<p class="note">'+escP(t)+'</p>').join('')+'</div>':''}
/* v222: al menos un día libre cada semana, también con prueba B/C. Las horas que salen pasan al resto del Z2. */
function diaLibre(days,phase){
 const activo=d=>!!d.eventInfo||[d.session,d.secondarySession].some(x=>x&&Number(x.hours)>0);
 if(days.some(d=>!activo(d)))return;
 const suave=x=>x&&['volumen','recuperacion'].includes(x.priority)&&!x.blk;
 const trasPrueba=d=>days.some(e=>e.eventInfo&&e.index===d.index-1);
 const c=days.filter(d=>!d.eventInfo&&!d.secondarySession&&suave(d.session)).sort((a,b)=>(trasPrueba(b)-trasPrueba(a))||a.session.hours-b.session.hours)[0];
 if(!c)return;
 let h=Number(c.session.hours)||0;c.session=null;
 const q=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&['calidad','calidad2','test'].includes(x.priority))).map(d=>d.index);
 days.filter(d=>d.session&&d.session.priority==='volumen'&&!d.session.blk&&!d.eventInfo&&!q.some(i=>Math.abs(i-d.index)<=1)&&!days.some(e=>e.eventInfo&&e.index===d.index+1))
  .sort((a,b)=>a.session.hours-b.session.hours).forEach(d=>{
   const otra=Number(d.secondarySession?.hours)||0,add=Math.floor(Math.max(0,Math.min(h,Math.min(d.cap-otra,PROG.z2Max)-d.session.hours))*4)/4;
   if(add<.25)return;d.session.hours+=add;d.session.estimatedTss=blkTss(d.session,phase);h-=add});
}
/* v222: recuperación en precaución o comprometida: la bici de la semana no pasa de la del ciclo anterior. Sale primero del Z2 y después de la salida larga; la calidad y los tests no se tocan. */
function recorta(days,max,phase){
 const L=()=>days.flatMap(d=>['session','secondarySession'].map(k=>({d,k,x:d[k]}))).filter(z=>z.x&&Number(z.x.hours)>0&&!['fuerza','event'].includes(z.x.priority));
 const total=()=>L().reduce((a,z)=>a+Number(z.x.hours),0);
 let guard=0;
 while(total()>max+1e-9&&guard++<400){
  const v=L().filter(z=>z.x.priority==='volumen'&&!z.x.blk).sort((a,b)=>b.x.hours-a.x.hours)[0];
  const f=L().filter(z=>z.x.priority==='fondo'&&!z.x.blk&&z.x.hours>2).sort((a,b)=>b.x.hours-a.x.hours)[0];
  const t=v&&v.x.hours>1?v:f||v;if(!t)break;
  if(t.x.priority==='volumen'&&t.x.hours-.25<.75){t.d[t.k]=null;if(!t.d.session&&t.d.secondarySession){t.d.session=t.d.secondarySession;t.d.secondarySession=null}continue}
  t.x.hours=Math.round((t.x.hours-.25)*4)/4;t.x.estimatedTss=blkTss(t.x,phase);
 }
}
function vispCAplicar(cycle,o){
 const{eventByDate,bp,planningBlocks,prev}=o,out=[];
 const Q=x=>!!x&&['calidad','calidad2'].includes(x.priority);
 const ses=d=>[d.session,d.secondarySession].filter(x=>x&&Number(x.hours)>0);
 const todos=prev.concat(cycle.flatMap(w=>w.days));
 const tras=date=>Math.min(99,...planningBlocks.map(b=>daysBetween(b.end,date)).filter(x=>x>0));
 const vis=date=>{const e=eventByDate[plus(date,1)];return e&&e.competitionPriority==='C'?e:null};
 const rehacer=(x,gk)=>{x.steps=buildSessionSteps(x,gk);fixTssFromSteps(x)};
 cycle.forEach(w=>{const gk=gkOf(w.phase);w.days.forEach(d=>{
  const ev=vis(d.date);if(!ev||d.eventInfo)return;
  ['session','secondarySession'].forEach(slot=>{
   const x=d[slot];if(!x)return;
   if(x.blk&&x.blk.paso){x.blk.paso=0;x.zone='Z2';rehacer(x,gk);return}
   if(!Q(x)||!(Number(x.hours)>0))return;
   const nombre=ev.competitionName||'prueba C',era=x.type;
   const buscar=(limpios,tn)=>{
    const c=[];
    w.days.forEach(t=>{
     if(t.date>=d.date||t.eventInfo||(tn?!(t.postNight&&t.code==='D'):t.postNight)||t.entre||bp.noQ(t.date)||eventByDate[plus(t.date,1)]||tras(t.date)<=limpios)return;
     const a2=eventByDate[plus(t.date,2)];if(a2&&a2.competitionPriority==='A')return;
     if(todos.some(y=>y!==d&&ses(y).some(Q)&&Math.abs(daysBetween(y.date,t.date))<2))return;
     if(todos.some(y=>ses(y).some(s=>s.priority==='fondo')&&Math.abs(daysBetween(y.date,t.date))<2))return;
     if(ses(t).some(s=>Q(s)||s.priority==='test'))return;
     const k=['session','secondarySession'].find(k=>t[k]&&t[k].priority==='volumen'&&!t[k].blk&&!/encadenado/i.test(String(t[k].type||'')));
     const otra=ses(t).filter(s=>!k||s!==t[k]).reduce((a,s)=>a+Number(s.hours),0);
     if(t.cap-otra<Number(x.hours))return;
     if(k)c.push({t,k,libre:false});else if(!ses(t).length)c.push({t,k:'session',libre:true});
    });
    // primero un día con Z2 (el más corto); después, uno libre
    return c.sort((a,b)=>a.libre-b.libre||(Number(a.t[a.k]?.hours)||0)-(Number(b.t[b.k]?.hours)||0)||b.t.date.localeCompare(a.t.date))[0]||null;
   };
   let m=buscar(PROG.limpios);if(!m&&PROG.fases.includes(w.phase)&&w.phase!=='specific')m=buscar(1);
   if(!m){m=buscar(PROG.limpios,true)}
   if(m){const z=m.libre?null:m.t[m.k];m.t[m.k]=x;d[slot]=z;out.push('Prueba C «'+nombre+'»: «'+era+'» se adelanta del '+dateLabel(d.date)+' al '+dateLabel(m.t.date)+'; la víspera queda '+(z?'en Z2':'libre')+'.')}
   else{const h=Number(x.hours),n={type:'Resistencia aeróbica',hours:h,zone:'Z2',priority:'volumen',objective:'Víspera de una prueba C: la calidad no cabe antes, así que este día es Z2 cómodo, sin intensidad.',estimatedTss:h*.66*.66*100};rehacer(n,gk);d[slot]=n;out.push('Prueba C «'+nombre+'»: «'+era+'» del '+dateLabel(d.date)+' cambia a Z2 (no cabe antes).')}
  });
  if(!d.session&&d.secondarySession){d.session=d.secondarySession;d.secondarySession=null}
  if(!d.session)d.session={type:d.postNight?'Recuperación post-nocturna opcional':d.code==='D'?'Descanso deportivo programado':'Descanso',hours:0,zone:'—',objective:'Descanso para asimilar la carga',priority:d.postNight?'recuperacion':'descanso',estimatedTss:0};
  w.days.forEach(t=>{if(t.session&&!Number(t.session.hours)&&Number(t.secondarySession?.hours)>0){t.session=t.secondarySession;t.secondarySession=null}});
 })});
 return out;
}
/* ===== v227 (E6, parte 2) · carga de partida del ciclo nuevo tras un parón. Sin parón no interviene. ===== */
const PARON_SEM={sube:1.30,desc:.70,prop:.82};
function paronPrepara(form){
 const P=window.AFFPARON;if(!P||!P.carga)return null;
 const man=form.manualBase||{};if(numP(man.tss)>0||numP(man.hours)>0)return null;
 let X=null;try{X=P.carga(form.start)}catch(e){console.error('Carga de partida · parón',e)}
 if(!X)return null;
 const pre=trainingLoadProfile(X.asOf),e=pre.effective||{};
 if(e.tss==null&&pre.baseline==null)return{sinDatos:true,desde:X.desde};
 /* lo que daría el motor sin parón: con lo previsto en esos días dado por hecho */
 let sin=null;const faltan=P.previstas(X.rangos);
 if(faltan.length&&typeof UP!=='undefined'&&UP.cal){const real=UP.cal.act;
  try{UP.cal.act=real.concat(faltan);sin=makeCycle(form,{sinParon:true}).weeks.map(paronCargaSem)}catch(err){console.error('Carga de partida · sin parón',err)}finally{UP.cal.act=real}}
 return Object.assign(X,{pre,sin})}
function paronPerfil(cur,X){
 const q=X.pre,f=X.f;let e=q.effective||{};
 /* con la recuperación comprometida no se pondera hacia los últimos 14 días si eso sube la referencia */
 if(cur.ctl&&cur.ctl.level==='caution'&&q.baseline!=null&&e.tss!=null&&q.baseline<e.tss)e=Object.assign({},e,{tss:null,hours:null});
 const ef=e.tss!=null?Object.assign({},e,{tss:e.tss*f,hours:e.hours*f}):Object.assign({},e,{tss:null,hours:null});
 return Object.assign({},cur,{recent:Object.assign({},q.recent,{weeklyHours:q.recent.weeklyHours*f,weeklyTss:q.recent.weeklyTss*f}),previous:q.previous,trend:q.trend,trustworthy:q.trustworthy,hoursTrustworthy:q.hoursTrustworthy,baseline:q.baseline!=null?q.baseline*f:null,effective:ef})}
function paronCargaSem(w){
 let t=0,h=0;(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(!x||x.priority==='event')return;t+=Number(x.estimatedTss)||0;if(x.priority!=='fuerza')h+=Number(x.hours)||0}));
 return{t,h}}
/* recorta Z2 primero, luego la tirada y por último la calidad, hasta no pasar de los topes */
function paronRecorta(w,maxT,maxH){
 const ph=w.phase||'general';
 const L=()=>(w.days||[]).flatMap(d=>['session','secondarySession'].map(k=>({d,k,x:d[k]}))).filter(z=>z.x&&Number(z.x.hours)>0&&!['fuerza','event','descanso'].includes(z.x.priority));
 const mayor=a=>a.sort((p,q)=>q.x.hours-p.x.hours)[0];let tocado=false;
 for(let g=0;g<400;g++){
  const c=paronCargaSem(w);if(c.t<=maxT+.5&&c.h<=maxH+.01)break;
  const S=L(),de=(p,min)=>mayor(S.filter(z=>z.x.priority===p&&z.x.hours>min));
  const z=de('volumen',1)||de('fondo',2)||de('volumen',0)||de('fondo',1.5)||de('calidad2',1)||de('calidad',1)||de('fondo',.75)||mayor(S.filter(q=>q.x.hours>.5));
  if(!z)break;tocado=true;
  const x=z.x,h=Math.round((x.hours-.25)*4)/4;
  if(x.priority==='volumen'&&h<.75){z.d[z.k]={type:'Descanso (vuelta)',hours:0,zone:'—',priority:'descanso',estimatedTss:0,steps:[],objective:'Tras el parón: el tope de carga de la semana ya está cubierto.',...(x.paron?{paron:x.paron}:{})};continue}
  const t=(Number(x.estimatedTss)||0)*h/x.hours;x.hours=h;x.estimatedTss=t;
  try{x.steps=buildSessionSteps(x,ph);fixTssFromSteps(x)}catch(e){console.error('Carga de partida · sesión',e)}
  x.estimatedTss=Math.round(Math.min(t,Number(x.estimatedTss)||t)*10)/10}
 if(tocado){HY.recalc(w);w.targetTss=w.estimatedTss;w.targetHours=w.plannedHours;w.gapTss=0;w.gapHours=0}
 return tocado}
/* semana 1 en su proporción respecto a la 3, +30 % como máximo, descarga ≤ 70 % de la 3 y nunca por encima de «sin parón» */
function paronLimites(cycle,X,start){
 const U=(typeof UP!=='undefined'?UP:{}),de=plus(start,-7),ha=plus(start,-1);
 let sucia=false;for(let i=0;i<7;i++)if(X.diasParon.has(plus(de,i)))sucia=true;
 const hecho=(Array.isArray(U.cal?.act)?U.cal.act:[]).filter(a=>a&&a.d>=de&&a.d<=ha);
 const plan=[state.previousCycle,state.generated].filter(c=>c&&c.start<start&&Array.isArray(c.weeks)).flatMap(c=>c.weeks).flatMap(w=>w.days||[]).filter(d=>d.date>=de&&d.date<=ha&&d.date>=localISO()&&!hecho.some(a=>a.d===d.date));
 let pt=hecho.reduce((a,q)=>a+(numP(q.tss)||0),0),ph=hecho.reduce((a,q)=>a+(/bici|bike|ride|cicl/i.test(String(q.ty||''))?(numP(q.s)||0)/3600:0),0);
 plan.forEach(d=>{const c=paronCargaSem({days:[d]});pt+=c.t;ph+=c.h});
 const prev=!sucia&&pt>0?{t:pt,h:ph}:null,sin=X.sin,S=PARON_SEM;
 const prop=k=>sin&&sin[2]&&sin[2][k]>0?Math.min(1,sin[0][k]/sin[2][k]):S.prop;
 let algo=false;
 for(let vuelta=0;vuelta<4;vuelta++){let cambia=false;
  cycle.forEach((w,i)=>{
   let mt=sin&&sin[i]?sin[i].t:Infinity,mh=sin&&sin[i]?sin[i].h:Infinity;
   const a=i?paronCargaSem(cycle[i-1]):prev;
   if(a&&!w.deload){mt=Math.min(mt,a.t*S.sube);mh=Math.min(mh,a.h*S.sube)}
   if(cycle[2]&&!cycle[2].deload){const c=paronCargaSem(cycle[2]);
    if(i===0){mt=Math.min(mt,c.t*prop('t'));mh=Math.min(mh,c.h*prop('h'))}
    if(w.deload){mt=Math.min(mt,c.t*S.desc);mh=Math.min(mh,c.h*S.desc)}}
   if(paronRecorta(w,mt,mh))cambia=algo=true});
  if(!cambia)break}
 return algo}
function makeCycle(form,opt){
 const PV0=opt&&opt.sinParon?null:paronPrepara(form),PV=PV0&&!PV0.sinDatos?PV0:null;
 _doseLog=[];_doseSrc=null;_nivCache={};
 const weeks=form.weeks.map(parseWeek);
 if(weeks.some(x=>!x))throw new Error('Completa las cuatro semanas con siete códigos cada una: M, T, N o D.');
 calibrateTss();
 const curProfile=trainingLoadProfile(),postMetas=[],phaseWarn=[],profile=PV?paronPerfil(curProfile,PV):curProfile,ready=profile.ctl,planningBlocks=planningCompetitionBlocks(),goalBlk=form.goal?planningBlocks.find(b=>b.start===form.goal&&isA(b)):null,goal=goalBlk?{blockId:goalBlk.id,0:goalBlk.name,1:goalBlk.start,2:goalBlk.stages[0]?.detail||'',3:goalBlk.priority}:null,eventByDate=Object.fromEntries(planningBlocks.flatMap(b=>b.stages.map((st,i)=>[st.date,{...st,durationHours:st.durationHours||(b.stages.length===1?(b.totalHours||b.durationHours):''),competitionName:b.name,stageLabel:competitionStageLabel(b,st,i),stageNumber:i+1,stageCount:b.stages.length,stagePriority:st.priority,priority:b.priority,competitionPriority:prio(b),competitionId:b.id,format:b.format,globalProfile:b.profile,globalDemands:b.demands,globalDistanceKm:b.distanceKm,globalElevationM:b.elevationM,globalDurationHours:b.totalHours}])));
 const r=profile.recent,p=profile.previous;
 const sessionTarget=Math.max(3,Math.min(6,Math.round(r.weeklySessions||4)));
 const secondQuality=(r.weeklyBike>=4.5&&r.weeklyQuality>=1.0&&ready.level==='normal');
 const manT=numP(form.manualBase&&form.manualBase.tss),manH=numP(form.manualBase&&form.manualBase.hours),useManT=manT!=null&&manT>0,useManH=manH!=null&&manH>0,eff=profile.effective||{};
 const tph=(eff.tss>0&&eff.hours>0)?eff.tss/eff.hours:(r.weeklyTss>0&&r.weeklyHours>0?r.weeklyTss/r.weeklyHours:48);
 let baseSource=useManT||useManH?'manual':PV?'paron':(eff.tss!=null?'14d':(profile.baseline!=null?'28d':'horas'));
 let baseTss=useManT?manT:(useManH?manH*tph:(eff.tss!=null?eff.tss:profile.baseline));
 if(baseTss==null){const hours=r.weeklyHours||6.5;baseTss=hours*48}
 let baseHours=useManH?manH:(useManT?manT/tph:(eff.tss!=null&&eff.hours>0?eff.hours:(r.weeklyHours>0?r.weeklyHours:baseTss/48)));
 // v152 (punto 1): ciclo anterior enlazado (movido aquí desde la FASE 13) y referencia real de sus semanas de carga.
 const priorCycle=[state.previousCycle,state.generated].filter(x=>x&&x.end).sort((a,b)=>String(b.end).localeCompare(String(a.end)))[0]||null;
 const priorLinked=!!(priorCycle&&priorCycle.start&&priorCycle.end&&form.start>priorCycle.end&&daysBetween(priorCycle.end,form.start)<=56);
 let baseCiclo=null;
 if(priorLinked&&!PV){
  const acute0=profile.trustworthy&&profile.last7.coverage>=.8&&profile.last7.tss>0&&baseTss>0?profile.last7.tss/baseTss:null;
  baseCiclo=cicloPrevioRef(priorCycle,{ready,baseTss,baseHours,effOk:eff.tss!=null,acuteHigh:acute0!=null&&acute0>1.30,manual:useManT||useManH});
  if(baseCiclo.applied){baseTss=baseCiclo.tssRef;baseHours=baseCiclo.hoursRef;baseSource='cicloPrevio'}
 }
 // v222: progresión sobre las horas de bici del ciclo anterior; solo en las semanas de base, desarrollo y específica
 /* v227: tras un parón de menos de 7 días se progresa como siempre, con las semanas sin parón; con 7 o más, no */
 const limpias=PV&&!PV.sinSubida&&priorLinked?[1,2,3].filter(n=>![0,1,2,3,4,5,6].some(i=>PV.diasParon.has(plus(priorCycle.start,7*(n-1)+i)))):null;
 const prog=PV?(limpias&&limpias.length>=2?progRef(priorCycle,{motivo:'la referencia de 14+28 días ya es igual o mayor',usedWeeks:limpias},{start:form.start,level:ready.level,manual:false}):null):priorLinked?progRef(priorCycle,baseCiclo,{start:form.start,level:ready.level,manual:useManT||useManH}):null;
 const prog0=!!(prog&&PROG.fases.includes(phaseForWeek(form,goal,0).key));
 let progBase=null;
 const noSube=PV&&(ready.level==='watch'||ready.level==='caution')&&PV.ref?{h:PV.ref.h*PV.f}:priorLinked&&(ready.level==='watch'||ready.level==='caution')&&!(useManT||useManH)?biciPrevia(priorCycle,baseCiclo):null;
 const trend=profile.trend;
 const trendLabel=trend==null?'Sin comparación suficiente':trend>.10?'Carga reciente creciente':trend<-.10?'Carga reciente descendente':'Carga reciente estable';
 // La comparación aguda solo se activa cuando la referencia de 28 días y la semana reciente tienen cobertura TSS suficiente.
 const acuteRatio=profile.trustworthy&&profile.last7.coverage>=.8&&profile.last7.tss>0&&baseTss>0?profile.last7.tss/baseTss:null;
 const acuteHigh=acuteRatio!=null&&acuteRatio>1.30;
 let factors=[1,1.02,1.05,.70],hourFactors=[1,1.03,1.08,.70],progression='Progresión moderada';
 if(trend!=null&&trend<-.15){factors=[.96,.99,1.02,.68];hourFactors=[.96,.99,1.05,.68];progression='Reentrada progresiva tras descenso de carga'}
 if(trend!=null&&trend>.15){factors=[.98,1,1.03,.70];hourFactors=[.98,1,1.05,.70];progression='Consolidación: ya vienes aumentando la carga'}
 if(!profile.trustworthy){factors=[.96,.98,1,.68];progression='Conservadora: cobertura TSS insuficiente'}
 if(!profile.hoursTrustworthy){hourFactors=[.95,.98,1,.68]}
 if(ready.level==='watch'){factors=[.97,.99,1.02,.68];hourFactors=[.97,.99,1.03,.68];progression='Progresión limitada por una señal de recuperación'}
 if(ready.level==='caution'){factors=[.90,.92,.95,.65];hourFactors=[.90,.92,.95,.65];progression='Carga reducida por varias señales de recuperación'}
 if(ready.level==='unknown'){factors=[.98,1,1.03,factors[3]];hourFactors=[.98,1,1.05,hourFactors[3]];progression='Progresión interna prudente: faltan datos personales de recuperación; inicio conservador y aumento gradual dentro del bloque 3:1'}
 // Si la última semana supera >30% la media semanal reciente, primero se consolida: no se permite aumentar TSS ni horas.
 // Si además hay señales adversas, se reduce la propuesta en lugar de limitarse a bloquear el incremento.
 if(acuteHigh&&ready.adverse>=2){
  factors=[.90,.92,.95,factors[3]];hourFactors=[.90,.92,.95,hourFactors[3]];
  progression='Carga reducida: carga aguda elevada y varias señales de recuperación desfavorables';
 }else if(acuteHigh&&ready.adverse===1){
  factors=[.92,.95,.98,factors[3]];hourFactors=[.92,.95,.98,hourFactors[3]];
  progression='Carga reducida: carga aguda elevada y una señal de recuperación desfavorable';
 }else if(acuteHigh){
  // La carga aguda limita el techo del bloque, pero no aplana su progresión interna:
  // semana 1 conservadora, semana 2 intermedia y semana 3 hasta la referencia reciente.
  factors=[.96,.98,1,factors[3]];
  hourFactors=[.95,.98,1,hourFactors[3]];
  progression=ready.level==='unknown'?'Consolidación progresiva: carga aguda elevada y recuperación sin datos suficientes; el bloque no supera la referencia':'Consolidación progresiva: carga aguda elevada; se construye hasta la referencia sin sobrepasarla';
 }
 // FASE 8: la evaluación del ciclo anterior puede moderar el siguiente, nunca aumentar la carga por sí sola.
 const previousEvaluation=state.lastEvaluation;
 const evaluationApplicable=!!(previousEvaluation&&previousEvaluation.status==='complete'&&form.start>previousEvaluation.end&&daysBetween(previousEvaluation.end,form.start)<=56&&Number.isFinite(Number(previousEvaluation.nextFactor))&&Number(previousEvaluation.nextFactor)!==1&&(!previousEvaluation.appliedToStart||previousEvaluation.appliedToStart===form.start));
 const porParon=!!PV&&Number(previousEvaluation&&previousEvaluation.nextFactor)===.98; // v227: poco cumplimiento explicado por el parón; las señales de recuperación (.93/.97) sí cuentan
 const evaluationFactor=evaluationApplicable&&!porParon?Math.max(.90,Math.min(1.02,Number(previousEvaluation.nextFactor))):1;
 if(evaluationApplicable&&!porParon){factors=factors.map((x,i)=>i===3?x:x*evaluationFactor);hourFactors=hourFactors.map((x,i)=>i===3?x:x*evaluationFactor);progression=(evaluationFactor>1?'Progresión moderada autorizada por evaluación real: ':'Ajuste prudente por evaluación del ciclo anterior: ')+(previousEvaluation.nextLabel||'consolidación')}
 // v47: aprendizaje de ciclos anteriores. Se toma el más restrictivo entre la evaluación del ciclo previo y el patrón repetido; no se acumulan.
 const learn=learningProfile(form.start);
 if(PV)learn.cap=learn.findings.reduce((c,f)=>Math.min(c,f.type==='adverse'?.95:f.type==='overshoot'?.97:1),1);
 if(learn.cap<evaluationFactor){factors=factors.map((x,i)=>i===3?x:x*learn.cap/evaluationFactor);hourFactors=hourFactors.map((x,i)=>i===3?x:x*learn.cap/evaluationFactor);progression='Ajuste por patrón repetido en ciclos anteriores ('+Math.round((learn.cap-1)*100)+' %): '+learn.findings.filter(f=>f.type!=='shift'&&f.type!=='recovery').map(f=>f.type==='adverse'?'recuperación':f.type==='adherence'?'cumplimiento':'carga superada').join(', ')}
 // Absolute cycle guardrails: the build weeks cannot exceed these percentages of the recent 28-day reference.
 factors=factors.map((x,i)=>i===3?x:Math.min(x,1.06));
 hourFactors=hourFactors.map((x,i)=>i===3?x:Math.min(x,1.08));
 // v49: los frenos también pueden soltarse. Con recuperación favorable y carga reciente sostenida se permite una progresión algo mayor,
 // siempre bajo un techo de CTL×7×1,08 y sin superar +8 % de TSS ni +10 % de horas sobre la referencia.
 let releaseNote=null;
 {
  const nSig=Array.isArray(ready.availableSignals)?ready.availableSignals.length:Number(ready.availableSignals)||0;
  if(!PV&&!prog0&&ready.level==='normal'&&ready.adverse===0&&!acuteHigh&&profile.trustworthy&&profile.hoursTrustworthy&&baseSource==='14d'&&nSig>=2&&!ready.stale&&(ready.tsb==null||ready.tsb>=-10)&&(trend==null||trend>=-.10)&&evaluationFactor>=1&&learn.cap>=1){
   const ceil=Number(ready.ctl)>0?Number(ready.ctl)*7*1.08:Infinity;
   const fT=[1,1.03,1.06].map(x=>Math.min(x,Math.max(1,ceil/baseTss))),fH=[1,1.03,1.07].map(x=>Math.min(x,1.10));
   if(fT.some((x,i)=>x>factors[i]+1e-9)||fH.some((x,i)=>x>hourFactors[i]+1e-9)){
    factors=[Math.max(fT[0],factors[0]),Math.max(fT[1],factors[1]),Math.max(fT[2],factors[2]),factors[3]];
    hourFactors=[Math.max(fH[0],hourFactors[0]),Math.max(fH[1],hourFactors[1]),Math.max(fH[2],hourFactors[2]),hourFactors[3]];
    progression='Progresión ampliada: recuperación favorable, carga reciente sostenida y TSB sin fatiga';
    releaseNote={tsb:ready.tsb,ctl:ready.ctl,tssMax:factors[2],hMax:hourFactors[2]};
   }
  }
 }
 // FASE 13: transición entre ciclos basada en datos reales recientes, sin asumir que el borrador anterior se ejecutó.
 // Sin evaluación completa no se permite que el nuevo ciclo arranque por encima de la referencia real reciente.
 if(priorLinked&&!evaluationApplicable){factors[0]=Math.min(factors[0],1);hourFactors[0]=Math.min(hourFactors[0],1)}
 let transitionDecision='Referencia recalculada con actividades reales y recuperación reciente';
 let transitionReason='El plan anterior se conserva como contexto, pero no se contabiliza como carga realizada. La primera semana parte de la referencia real reciente y de los controles de recuperación.';
 if(priorLinked&&ready.level==='caution'){transitionDecision='Transición con reducción por recuperación';transitionReason='La recuperación presenta varias señales desfavorables. Se aplican los límites conservadores de recuperación al inicio del nuevo ciclo.'}
 else if(priorLinked&&acuteHigh&&ready.adverse>=1){transitionDecision='Transición reducida por carga aguda y recuperación';transitionReason='La carga de los últimos 7 días supera el umbral de consolidación y coincide con señales desfavorables; se reduce el comienzo del ciclo.'}
 else if(priorLinked&&acuteHigh){transitionDecision='Transición de consolidación';transitionReason='La carga de los últimos 7 días supera en más de un 30% la media semanal reciente. El nuevo ciclo no aumenta la referencia al inicio.'}
 else if(priorLinked&&ready.level==='watch'){transitionDecision='Transición prudente: recuperación en observación';transitionReason='Hay una señal personal desfavorable. Se limita la progresión inicial y se revisan las sensaciones antes de sesiones exigentes.'}
 else if(priorLinked&&ready.level==='unknown'){transitionDecision='Transición conservadora por falta de datos';transitionReason='No hay datos personales suficientes para valorar la recuperación. No se interpreta la ausencia de datos como recuperación favorable ni se autoriza progresión inicial.'}
 else if(priorLinked&&evaluationApplicable){transitionDecision='Transición ajustada por evaluación completa';transitionReason='La evaluación real del ciclo anterior se combina con la carga y la recuperación actuales; prevalecen los límites más prudentes.'}
 else if(priorLinked){transitionDecision='Transición estable';transitionReason='Los datos reales recientes no muestran señales que exijan una reducción adicional. Sin evaluación completa, el inicio se mantiene como máximo en la referencia actual.'}
 const transitionContext={linked:priorLinked,previousStart:priorLinked?priorCycle.start:null,previousEnd:priorLinked?priorCycle.end:null,daysBetween:priorLinked?daysBetween(priorCycle.end,form.start):null,decision:priorLinked?transitionDecision:'Sin ciclo anterior enlazado',reason:priorLinked?transitionReason:'La planificación utiliza igualmente la carga real reciente y la recuperación actual; no se inventa una continuidad si no hay un ciclo previo guardado.',acuteRatio,readinessLevel:ready.level,adverse:ready.adverse,availableSignals:ready.availableSignals,tssStartFactor:factors[0],hoursStartFactor:hourFactors[0],evaluationApplied:evaluationApplicable};
 const largaPre=r.longestRideHours||p.longestRideHours||null,longestObserved=PV&&largaPre?Math.max(1,Math.round(largaPre*PV.f*4)/4):largaPre;
 const ftpNeed=ftpCheckNeed(plus(form.start,21));let ftpCheckPlaced=null,ftpNoSlot=false;
 const focusDemand=phaseForWeek(form,goal,0).demandProfile||competitionDemandProfile(null);
 const enduranceDemand=focusDemand.profile==='resistencia-prolongada'||focusDemand.endurance||focusDemand.distanceKm>=160||focusDemand.totalHours>=6;
 const longRideCap=longestObserved!=null?Math.min(longestObserved*(ready.level==='caution'?.9:1.25),longestObserved+1,5):Math.min(2.5,Math.max(1.5,baseHours*.40));
 const longRideSource=r.longestRideHours!=null?'salida más larga de los últimos 28 días':p.longestRideHours!=null?'salida más larga de los 56 días anteriores':'límite provisional por falta de historial de salidas';
 const weeklyLongRideCap=w=>{if(longestObserved==null)return longRideCap;if(w===3)return Math.min(longRideCap,Math.max(.75,longestObserved*.85));const dp=phaseForWeek(form,goal,w).demandProfile||focusDemand;let step=(dp.profile==='resistencia-prolongada'||dp.endurance)?.25:(dp.profile==='alta-montana'||dp.profile==='montana')?.20:.15;const avgH=dp.avgStageHours,phk=phaseForWeek(form,goal,w).key;let cap=longestObserved+step*(w+1);if(avgH&&['development','specific'].includes(phk)){const lo=.6*avgH,hi=.8*avgH;if(longestObserved<lo)step=Math.min(.5,Math.max(step,(lo-longestObserved)/6));cap=Math.min(longestObserved+step*(w+1),Math.max(longestObserved,hi))}return Math.min(longRideCap,cap);};
 const longStep=ready.level==='normal'?.25:ready.level==='watch'?.15:ready.level==='caution'?0:.10;
 const weeklyLongRideTarget=w=>{if(longestObserved==null)return null;if(w===3)return Math.max(1.5,Math.round(longestObserved*.75*4)/4);return Math.min(Math.round((longestObserved+longStep*(w+1))*4)/4,longRideCap)};
 const weekNames=['Semana 1','Semana 2','Semana 3','Semana 4 · descarga'];
 const cycle=[];
 const vispera=visperaDe(form.start,[state.previousCycle,state.generated].filter(x=>x&&x.start&&x.start<form.start).sort((a,b)=>String(a.start).localeCompare(String(b.start))));
 const bp=blkPlan({vispera,form,weeks,goal,ready,eventByDate,longest:longestObserved,acts:(typeof UP!=='undefined'&&Array.isArray(UP.cal?.act))?UP.cal.act:[]});
 // v185: 48 h sin calidad ni fuerza de pierna tras un test de durabilidad del ciclo anterior
 {const t=[state.previousCycle,state.generated].filter(x=>x&&x.end&&x.end<form.start).flatMap(x=>dur5Sesiones(x).map(z=>z.date));
  if(t.length){const tras=date=>t.some(d=>daysBetween(d,date)===1),q0=bp.noQ,s0=bp.noSt;bp.noQ=date=>tras(date)||q0(date);bp.noSt=date=>tras(date)||s0(date)}}
 // v225 (nº 17): ciclos ya guardados anteriores a este (semanas previas a su inicio) y ajustes a mano
 const manual=useManT||useManH,guardados=[state.previousCycle,state.generated].filter(x=>x&&x.start&&x.start<form.start&&Array.isArray(x.weeks)),semPrev=guardados.flatMap(x=>x.weeks).filter(x=>x.days&&x.days[0]&&x.days[0].date<form.start),cacheRef=new Map();
 // otra A sin un ciclo normal de carga entre medias (y a 16 semanas como mucho): se conserva la referencia de la anterior si la propia es menor
 const refDe=b=>{if(!cacheRef.has(b.id)){let r=refPrevia(b);const p=planningBlocks.filter(x=>isA(x)&&x.end<b.start&&x.end>=getSeasonCfg().start&&(getSeasonCfg().goalConfirm[x.id]||{}).raced!==false).sort((x,y)=>y.end.localeCompare(x.end))[0];
  if(p&&daysBetween(p.end,b.start)<=112&&!guardados.some(c=>c.start>p.end&&c.end<b.start&&c.weeks.slice(0,3).every(x=>PROG.fases.includes(x.phase)))){const h=refDe(p);if(h&&(!r||r.h<h.h))r={...h,heredada:true,nombre:h.nombre}}
  cacheRef.set(b.id,r)}return cacheRef.get(b.id)};
 let posA=null;
 for(let w=0;w<4;w++){
  const codes=weeks[w],days=codes.map((code,i)=>{const cfg=form.daySettings?.[w]?.[i]||{hours:3,holiday:false};const date=plus(form.start,w*7+i);return{date,code,shift:code,availability:Math.max(0,Math.min(24,Number(cfg.hours)||0)),holiday:!!cfg.holiday,weekend:isWeekend(date),cap:durationCap(code,cfg.hours),index:i,week:w}});
  days.forEach(d=>{const prev=d.index>0?codes[d.index-1]:(w>0?weeks[w-1][6]:vispera);
   if(prev==='N'&&d.code!=='N'){d.postNight=true; if(d.code==='D') d.cap=d.availability;}
   if(prev==='N'&&d.code==='N')d.entre=true});
  // El día posterior a noche puede ser entrenable aunque su código de turno sea D.
  // Se respeta exactamente la disponibilidad horaria introducida; si es 0, sigue siendo descanso.
  days.forEach(d=>{if(eventByDate[d.date])d.eventInfo=eventByDate[d.date]});
  const phaseInfo=phaseForWeek(form,goal,w),longT=['general','development'].includes(phaseInfo.gk)&&phaseInfo.key!=='maintenance'?weeklyLongRideTarget(w):null,weekLongRideCapM=longT!=null?Math.max(weeklyLongRideCap(w),longT):weeklyLongRideCap(w);
  // v225: última A terminada antes de la semana; «pendiente» mientras no haya un ciclo completo de carga normal después
  const lunes=days[0].date,aPrev=phaseInfo.gk==='competition'?null:planningBlocks.filter(b=>isA(b)&&b.end<lunes&&b.end>=getSeasonCfg().start).sort((a,b)=>b.end.localeCompare(a.end))[0]||null;
  const normal=!!aPrev&&guardados.some(c=>c.start>aPrev.end&&c.end<form.start&&c.weeks.slice(0,3).every(x=>PROG.fases.includes(x.phase)));
  const corrida=aPrev?(getSeasonCfg().goalConfirm[aPrev.id]||{}).raced!==false:false;
  const faseCarga=['maintenance','general','development','specific'].includes(phaseInfo.key),faseVuelta=['recovery','transition','maintenance','final'].includes(phaseInfo.key);
  const enVuelta=!!aPrev&&!normal&&(faseVuelta||faseCarga);
  const refA=enVuelta&&!manual?refDe(aPrev):null;
  const refT=!manual&&phaseInfo.key==='taper'&&phaseInfo.focusBlock&&isA(phaseInfo.focusBlock)?((aPrev&&!normal&&refDe(aPrev))||refDe(phaseInfo.focusBlock)):null;
  let pA=null;
  if(enVuelta){
   const dias=daysBetween(aPrev.end,lunes),mias=semPrev.concat(cycle).filter(x=>x.postA&&x.postA.id===aPrev.id),ant=cycle[w-1]||semPrev.filter(x=>x.days[0].date>=plus(lunes,-7))[0]||null;
   const trasPost=!!ant&&['recovery','transition'].includes(ant.phase)&&ant.days[0].date>aPrev.end;
   const escalon=corrida&&faseCarga&&!mias.some(x=>x.postA.escalon)&&(dias<=POSTA.escalonHasta||trasPost);
   const sinDescarga=corrida&&phaseInfo.key==='maintenance'&&dias<=POSTA.calidadHasta&&!mias.some(x=>x.postA.deload);
   // en precaución o comprometida la carga no pasa del escalón ya alcanzado antes de este ciclo
   const alcanzado=Math.max(POSTA.escalon,...semPrev.filter(x=>x.postA&&x.postA.id===aPrev.id&&x.days[0].date<localISO()).map(x=>x.postA.f||0));
   pA={id:aPrev.id,nombre:aPrev.name,dias,escalon,sinQ:escalon||sinDescarga,deload:phaseInfo.key==='maintenance'&&w===3,alcanzado,f:0};
  }
  const vuelta=!!(pA&&refA&&(faseVuelta||faseCarga));
  if(phaseInfo.meta)postMetas.push(phaseInfo.meta);(phaseInfo.warnings||[]).forEach(x=>{if(!phaseWarn.includes(x))phaseWarn.push(x)});
  // v225: salida larga sin progresar en mantenimiento, con tope en transición y sin encogerse al preparar otra A
  let weekLongRideCap=weekLongRideCapM;
  if(vuelta){const L=Math.floor(refA.larga*(w===3?.75:1)*4)/4;
   if(phaseInfo.key==='maintenance')weekLongRideCap=Math.max(1.5,L);else if(faseCarga&&!pA.escalon)weekLongRideCap=Math.max(weekLongRideCap,L)}
  if(pA&&phaseInfo.key==='transition')weekLongRideCap=Math.min(weekLongRideCap,POSTA.transLarga);
  const resv=days.filter(d=>bp.map.has(d.date));
  const available=(phaseInfo.gk==='competition'?[]:days.filter(d=>d.cap>0&&!d.eventInfo&&!bp.map.has(d.date))).sort((a,b)=>b.cap-a.cap||a.index-b.index);
  const _noDl=w===3&&['recovery','transition','final'].includes(phaseInfo.key);
  // v222: semanas a las que se aplican las reglas nuevas (el resto, igual que antes)
  const nueva=PROG.fases.includes(phaseInfo.key)||(!!pA&&phaseInfo.key==='maintenance');
  let wkTss=baseTss,wkH=baseHours,techoH=null,unaFuerza=false;
  if(nueva&&!vuelta&&PROG.fases.includes(phaseInfo.key)){
   const bici=(prog?prog.horas:baseHours-2)*(prog?hourFactors[w]*phaseInfo.hourFactor:1);
   unaFuerza=phaseInfo.key!=='general'||w===3||bici>PROG.fuerzaUnaDesde+.25;
   if(prog){const nf=unaFuerza?1:2;
    if(prog.horas+nf>wkH){wkH=prog.horas+nf;wkTss=Math.max(baseTss,prog.tssH*prog.horas+30*nf)}
    if(prog.max!=null)techoH=prog.max+nf;
    if(w===0)progBase=techoH!=null&&wkH>techoH?{tss:wkTss*techoH/wkH,hours:techoH}:{tss:wkTss,hours:wkH};
   }
  }
  let targetTss=wkTss*TSS_CAL*(_noDl?1:factors[w])*phaseInfo.tssFactor,targetHours=wkH*(_noDl?1:hourFactors[w])*phaseInfo.hourFactor;
  if(techoH!=null&&targetHours>techoH){targetTss*=techoH/targetHours;targetHours=techoH}
  // v225: vuelta tras la A. Un solo factor sobre la referencia previa.
  if(vuelta){
   const comp=ready.level==='caution',freno=comp||ready.level==='watch';
   let f=phaseInfo.hourFactor;
   if(phaseInfo.key==='recovery'||phaseInfo.key==='transition'){
    if(phaseInfo.meta&&phaseInfo.meta.alargada&&phaseInfo.key==='transition')f=Math.min(f,phaseInfo.heavyPost?.60:.70);
    unaFuerza=true;
   }else if(phaseInfo.key==='final'){f*=comp?.90:1;unaFuerza=true}
   else{
    const desc=w===3&&phaseInfo.key==='maintenance';
    f=phaseInfo.key==='maintenance'?POSTA.mant:[1,1.02,1.05,.70][w]*phaseInfo.hourFactor;
    if(desc)f*=.70;
    if(pA.escalon)f=Math.min(f,POSTA.escalon);
    else if(freno&&w!==3)f=Math.min(f,pA.alcanzado);
    if(comp)f*=.90;
    unaFuerza=true;pA.f=w===3||comp?0:f;
   }
   const nf=phaseInfo.key==='recovery'?0:1;
   targetHours=refA.h*f+nf;targetTss=(refA.tss*f+30*nf)*TSS_CAL;
  }else if(pA&&pA.escalon&&phaseInfo.key==='maintenance'){targetHours*=POSTA.escalon/POSTA.mant;targetTss*=POSTA.escalon/POSTA.mant}
  if(pA&&phaseInfo.key==='maintenance')unaFuerza=true;
  if(refT){const c=ready.level==='caution'?.90:1;targetHours=refT.h*phaseInfo.hourFactor*c;targetTss=refT.tss*phaseInfo.tssFactor*c*TSS_CAL}
  // v45: las B y C se cuentan en el plan semanal sin preparación: su duración registrada se descuenta del objetivo y cuentan como una sesión. No se inventa su TSS.
  const bcDays=days.filter(d=>d.eventInfo&&d.eventInfo.competitionPriority!=='A');
  const bcHours=bcDays.reduce((s,d)=>s+(Number(d.eventInfo.durationHours)||0),0);
  const bcCut=bcHours>0&&targetHours>0?Math.min(bcHours,targetHours*.45):0,bcFr=bcCut>0?bcCut/targetHours:0;
  if(bcCut>0){targetHours-=bcCut;targetTss*=(1-bcFr)}
  // v182: el motor solo reparte lo que no ocupa el bloque; el objetivo de la semana no cambia
  const blkT0=targetTss,blkH0=targetHours;if(resv.length)targetHours=Math.max(3,targetHours-resv.reduce((a,d)=>{const m=bp.map.get(d.date);return a+m.b.hours[m.n]},0));
  // FASE 29: la progresión se calcula sobre lo realmente programado la semana anterior,
  // no solo sobre su objetivo teórico. Se progresa mediante volumen aeróbico, sin subir zonas.
  if(w>0&&w<3&&ready.level==='normal'&&phaseInfo.key==='general'&&cycle[w-1]?.phase==='general'){
   targetTss=Math.min(targetTss*1.02,Math.max(targetTss,Number(cycle[w-1].estimatedTss||cycle[w-1].targetTss||0)*1.02*(1-bcFr))); // v71: la progresión sobre lo programado no supera +2 % del objetivo de la semana
   targetHours=Math.min(targetHours*1.02,Math.max(targetHours,Number(cycle[w-1].plannedHours||cycle[w-1].targetHours||0)*1.02-bcCut));
   if(techoH!=null)targetHours=Math.min(targetHours,techoH);
  }
  const sinQ=!!(pA&&pA.sinQ); // v225: escalón y semanas anteriores a la primera descarga tras la A
  const allowQuality=phaseInfo.gk!=='recovery'&&phaseInfo.gk!=='competition'&&ready.level!=='caution'&&!sinQ; // v72: con recuperación comprometida no hay calidad
  // En semanas con cinco o menos días realmente entrenables, se protege la recuperación:
  // no se añade un segundo estímulo de calidad y se prioriza una sola sesión de fuerza.
  const allowSecondQuality=(phaseInfo.gk==='development'||phaseInfo.gk==='specific')&&secondQuality&&w>=1&&w!==3&&available.length>=6&&!resv.length;
  let strengthTarget=((phaseInfo.gk==='recovery'&&phaseInfo.key!=='transition'&&phaseInfo.key!=='final')||phaseInfo.gk==='competition'||(phaseInfo.gk==='taper'&&!(phaseInfo.taperLight&&phaseInfo.focusBlock?.priority==='A')))?0:(phaseInfo.gk==='taper'||phaseInfo.key==='transition'||phaseInfo.key==='final'||w===3||phaseInfo.gk==='specific'?1:2);
  if(unaFuerza&&strengthTarget>1)strengthTarget=1;
  const compressedWeek=available.length<=4;
  const strengthAdjusted=compressedWeek&&strengthTarget>=2;
  if(strengthAdjusted)strengthTarget=1;
  if(!available.length&&!resv.length){days.forEach(d=>{d.session=d.eventInfo?eventSession(d.eventInfo): {type:d.postNight?'Recuperación post-nocturna':'Descanso / sin disponibilidad',hours:0,zone:'Descanso',objective:d.postNight?'Recuperación tras turno nocturno':'No hay horas disponibles para entrenar',priority:'descanso',estimatedTss:0}});cycle.push({week:w+1,name:(w===3&&['recovery','transition','final','competition','taper'].includes(phaseInfo.key)?'Semana 4':weekNames[w]),phase:phaseInfo.key,phaseLabel:phaseInfo.label,phaseSub:phaseInfo.sub||null,phaseReason:phaseInfo.reason,phaseDescription:phaseInfo.description,days,targetMode:phaseInfo.gk==='competition'?'external':phaseInfo.gk==='recovery'?'ceiling':'target',targetTss,targetHours,estimatedTss:0,gapTss:targetTss,targetHours,plannedHours:0,gapHours:targetHours,plannedSessions:0,strengthTarget,strengthPlanned:0,strengthShortfall:strengthTarget,strengthAdjusted,longRideCap:weekLongRideCap,demandProfile:phaseInfo.demandProfile?.profile||'generic'});continue}
  // v172 (P1): solo alta montaña (específica; el veto de 48 h también alcanza la puesta a punto)
  const p1Goal=phaseInfo.focusBlock&&(phaseInfo.demandProfile?.profile==='alta-montana')&&(phaseInfo.gk==='specific'||phaseInfo.gk==='taper')?phaseInfo.focusBlock:null;
  const p1X=p1Goal?p1Events(planningBlocks,p1Goal.start):{ev:[],noQ:new Set()};
  const p1WeekEv=p1X.ev.find(b=>b.end>=days[0].date&&b.start<=days[6].date)||null;
  const p1=p1Goal&&phaseInfo.gk==='specific'&&w!==3&&!(pA&&pA.sinQ)?p1Dose(daysBetween(days[0].date,p1Goal.start),!!p1WeekEv,ready.level==='watch'):null;
  // v222: días limpios tras cualquier prueba (también de la semana o el ciclo anterior). Calidad: 2; en base y desarrollo puede bajar a 1. Tests: siempre 2.
  const tras=d=>Math.min(99,...planningBlocks.map(b=>daysBetween(b.end,d.date)).filter(x=>x>0));
  let limpios=nueva?PROG.limpios:0;
  const noQ=d=>p1X.noQ.has(d.date)||tras(d)<=limpios;
  // v222: sin calidad ni tests la víspera de una prueba C (la calidad se adelanta o pasa a Z2 más abajo)
  const vispC=date=>{const e=eventByDate[plus(date,1)];return !!e&&e.competitionPriority==='C'};
  const noTest=d=>tras(d)<=PROG.limpios||vispC(d.date);
  const chosen=[];const add=(d,type,zone,ifac,weight,objective,priority)=>{if(!d||chosen.some(x=>x.day===d))return;chosen.push({day:d,type,zone,ifac,weight,objective,priority})};
  const dayGap=(a,b)=>a&&b?Math.abs(a.index-b.index):7;
  /* v240: el cambio de semana (y de ciclo) mira las sesiones vecinas, como dentro de la semana */
  const hechos=semPrev.concat(cycle).flatMap(x=>x.days||[]),vecino=date=>hechos.filter(x=>x.date===date).pop();
  const tiene=(d,pr)=>!!d&&[d.session,d.secondarySession].some(x=>x&&pr.includes(x.priority)&&Number(x.hours)>0);
  const DURAS=['calidad','calidad2','test'],trasCalidad=d=>tiene(vecino(plus(d.date,-1)),DURAS),trasLarga=d=>tiene(vecino(plus(d.date,-1)),['fondo']);
  const okLarga=d=>!d.entre&&!trasCalidad(d);
  const oneDay=resv.length?null:bp.singleDay(w);let long=resv.length?resv[0]:(oneDay&&available.find(d=>d.date===oneDay&&okLarga(d)))||available.find(d=>!d.postNight&&okLarga(d))||available.find(okLarga)||null;
  /* v241: qBase = lo que nunca se fuerza (entre noches, pruebas, bloques, horas); limpia = además, día limpio */
  const priorQualityDays=hechos.filter(d=>tiene(d,DURAS)).map(d=>d.date);
  const lejos=d=>priorQualityDays.every(date=>Math.abs(daysBetween(date,d.date))>=2);
  const qBase=(d,L)=>d!==L&&d.cap>=1&&!d.entre&&!noQ(d)&&!bp.noQ(d.date)&&(!resv.length||resv[0].index===0||d.date<resv[0].date)&&(!p1WeekEv||phaseInfo.gk!=='specific'||daysBetween(d.date,p1WeekEv.start)>=2);
  const conRelajo=fn=>{let r=fn();if(!r.length&&nueva&&phaseInfo.key!=='specific'){limpios=1;r=fn()}limpios=nueva?PROG.limpios:0;return r};
  const qLimpios=L=>conRelajo(()=>available.filter(d=>qBase(d,L)&&dayGap(d,L)>=2&&!d.postNight&&!trasLarga(d)&&lejos(d)));
  const quiereQ=allowQuality&&phaseInfo.gk!=='recovery'&&phaseInfo.gk!=='taper'&&phaseInfo.gk!=='competition'&&w!==3&&!(phaseInfo.key==='maintenance'&&w===1);
  if(quiereQ&&long&&!resv.length&&!oneDay&&!qLimpios(long).length){
   const alt=available.filter(x=>x!==long&&okLarga(x)&&x.cap>=Math.min(long.cap,3.5)).sort((a,b)=>Number(a.postNight)-Number(b.postNight)).find(x=>qLimpios(x).length);
   if(alt)long=alt}
  const dp=phaseInfo.demandProfile||competitionDemandProfile(null);
  const longObjective=phaseInfo.gk==='recovery'?'Recuperación activa opcional, muy cómoda y sin fatiga':phaseInfo.gk==='taper'?'Mantener sensaciones con volumen reducido y sin fatiga residual':w===3?'Mantener resistencia con menos volumen y sin fatiga residual':phaseInfo.gk!=='specific'&&(dp.profile==='alta-montana'||dp.profile==='montana'||dp.profile==='rompepiernas')?'Resistencia aeróbica base: tiempo en Z2 a ritmo estable y conversacional. Los bloques específicos del perfil (subidas o cambios de ritmo) se trabajan en la fase específica.':dp.profile==='alta-montana'||dp.profile==='montana'?'Resistencia específica para subidas: acumular tiempo aeróbico y solo añadir bloques de subida controlados en la parte final si la recuperación lo permite.':dp.profile==='rompepiernas'?'Resistencia con cambios de ritmo breves y espaciados, sin convertir toda la salida larga en trabajo intenso.':dp.profile==='llano'?'Resistencia continua y uniforme en Z2; no se añaden bloques de subida ni trabajo en Paso genérico.':dp.profile==='resistencia-prolongada'?'Desarrollar resistencia prolongada y tolerancia a más tiempo continuo, progresando desde la salida más larga realmente observada y sin saltos bruscos.':'Sesión principal de resistencia aeróbica, a ritmo estable y conversacional';
  if(!resv.length)add(long,phaseInfo.gk==='recovery'?'Rodaje regenerativo':phaseInfo.gk==='taper'?'Fondo corto de puesta a punto':w===3?'Fondo suave de descarga':'Salida larga Z2','Z1–Z2',phaseInfo.gk==='recovery'?.58:.66,w===3?.34:(dp.profile==='resistencia-prolongada'?.46:.40),longObjective,'fondo');
  const longItem=long?chosen.find(x=>x.day===long&&x.priority==='fondo'):null;if(longItem&&!long.postNight){longItem.longRideSpec={profile:dp.profile,week:w,phase:phaseInfo.gk};if(p1)longItem.longRideSpec.p1={sets:(p1.long&&ready.level!=='caution'&&!noQ(long)&&!vispC(long.date))?2:0,work:p1.long};else if(p1Goal&&noQ(long))longItem.longRideSpec.p1={sets:0,work:0}}
  const candidates=available.filter(d=>d!==long&&dayGap(d,long)>=2).sort((a,b)=>b.cap-a.cap||a.index-b.index);
  let qualityCandidates=qLimpios(long).sort((a,b)=>b.cap-a.cap||a.index-b.index);
  // FASE 18: elegir calidad dejando el mayor número posible de huecos útiles para fuerza y recuperación.
  const qualityLimpio=qualityCandidates.slice().sort((a,b)=>{
   const slots=d=>available.filter(x=>x!==d&&!x.weekend&&!x.holiday&&x.cap>=1&&dayGap(x,long)>=2&&dayGap(x,d)>=2).length;
   const fits=d=>p1?Number(d.cap*60>=28+2*p1.work+p1.rec):0;
   return fits(b)-fits(a)||slots(b)-slots(a)||(Number(a.postNight)-Number(b.postNight))*1000||b.cap-a.cap||a.index-b.index;
  })[0]||null;
  /* v241: sin día limpio, la calidad sale igual y la decide el usuario: libre tras noche, con trabajo tras noche, y por último sin 48 h o junto a la larga */
  const forzados=()=>{const r=conRelajo(()=>available.filter(d=>qBase(d,long)&&!chosen.some(x=>x.day===d))),
   nivel=d=>d.postNight?(d.code==='D'?0:1):2,pena=d=>(lejos(d)?0:2)+(dayGap(d,long)>=2?0:1)+chosen.filter(x=>['calidad','calidad2'].includes(x.priority)&&dayGap(x.day,d)<2).length*2;
   return r.sort((a,b)=>nivel(a)-nivel(b)||pena(a)-pena(b)||b.cap-a.cap||a.index-b.index)};
  const qualityDay=qualityCandidates.length?qualityLimpio:(quiereQ?forzados()[0]||null:null);
  limpios=nueva?PROG.limpios:0;
  let intervalSpec=null;
  let q2Sin='';const debeQ=quiereQ; // si al final no queda ninguna, se avisa con el motivo
  if(allowQuality&&phaseInfo.gk!=='recovery'&&phaseInfo.gk!=='taper'&&w!==3&&!(phaseInfo.key==='maintenance'&&w===1)&&qualityDay){
   let qName,qZone,qIf,objective,sets,work,rec,stepZone,label;
   if(phaseInfo.gk==='development'){
    const dl=qLvl(phaseInfo.gk,days[0].date,phaseInfo.focusBlock)===1;sets=dl?(w===0?3:2):(w===2?2:3);work=dl?(w===0?10:w===1?20:25):(w===0?8:w===1?12:20);rec=(w===2||(dl&&w===1))?6:4;stepZone='Z5';qName='Threshold controlado (Z5)';qZone='Z5';qIf=w===0?.86:w===1?.88:.90;label='Intervalo Threshold (Z5)';objective='Desarrollar la zona Threshold (Z5) con intervalos; mantener potencia estable y recuperación completa.';
    {const dpv=dp.profile;
     if(dpv==='rompepiernas'){
      const reps=8,onS=w===0?30:w===1?45:60,offS=w===0?60:w===1?45:30,ser=dl?3:2,serMin=Math.round(reps*(onS+offS)/60);
      sets=ser;work=serMin;rec=5;stepZone='Z6';qZone='Z6';qName='Series de esfuerzos repetidos';label='Series de micro-intervalos';qIf=w===0?.80:w===1?.83:.86;
      intervalSpec={pattern:'micro',sets:ser,reps,onSec:onS,offSec:offS,workMin:serMin,recoveryMin:5,zone:'Z6',label};
      objective='Perfil rompepiernas: primera prioridad, esfuerzos repetidos. '+ser+' series de '+reps+' × '+onS+' s en Z6 con '+offS+' s de recuperación suave y 5 min de recuperación entre series. La recuperación entre esfuerzos baja cada semana (60 › 45 › 30 s) mientras sube la duración del esfuerzo.';
     }else if(dpv==='llano'){
      intervalSpec={pattern:'steady',sets,workMin:work,recoveryMin:rec,zone:'Z5',label:'Threshold continuo (Z5)'};qName='Threshold continuo (Z5)';label='Threshold continuo (Z5)';
      objective='Perfil llano: la segunda prioridad, Threshold (Z5) y potencia, se desarrolla con intervalos continuos en Z5 (Threshold) y recuperación completa, sin subidas ni cambios de ritmo. La resistencia aeróbica sigue siendo la base (rodaje y salida larga).';
     }else if(dpv==='montana'){
      intervalSpec={pattern:'climb',sets,workMin:work,recoveryMin:rec,zone:'Z5',label:'Subidas en Threshold (Z5)'};qName='Subidas en Threshold (Z5)';label='Subidas en Threshold (Z5)';
      objective='Perfil montaña: primera prioridad, zona Threshold (Z5). Intervalos sostenidos en Z5 (Threshold), preferiblemente en subida, con recuperación completa. El W/kg depende de FTP y peso: se controla como seguimiento, no se prescribe como sesión.';
     }else if(dpv==='alta-montana'){
      sets=2;work=dl?(w===0?30:w===1?35:40):(w===0?20:w===1?25:30);rec=6;stepZone='Z3';qZone='Z3';qName='Subidas largas en Z3';label='Subidas largas en Z3';qIf=w===0?.78:w===1?.80:.82;
      intervalSpec={pattern:'climb',sets,workMin:work,recoveryMin:rec,zone:'Z3',label};
      objective='Perfil alta montaña: la resistencia prolongada es la primera prioridad (salida larga) y esta sesión añade tiempo sostenido en Z3 (Paso), preferiblemente en subida y sin convertirlo en trabajo Threshold (Z5). La durabilidad se trabaja al final de la salida larga.';
     }}
   }else if(phaseInfo.gk==='specific'){
    const dp=phaseInfo.demandProfile||competitionDemandProfile(null);
    const climbing=['montana','alta-montana'].includes(dp.profile)||(dp.profile==='generic'&&phaseInfo.demands.some(x=>['subidas','puertos-largos'].includes(x)));
    const repeated=dp.profile==='rompepiernas'||phaseInfo.demands.includes('esfuerzos-repetidos');
    const flat=dp.profile==='llano';
    if(repeated){sets=w===0?4:w===1?5:6;work=5;rec=w===0?4:w===1?3:2;stepZone='Z3–Z4';label='Cambios de ritmo repetidos';intervalSpec={pattern:'surges',sets,workMin:5,recoveryMin:rec,zone:'Z3–Z4',label};objective='Alternar tramos controlados en Z3 con aceleraciones breves en Z4 y recuperaciones parciales. La progresión aumenta repeticiones y densidad, no solo minutos continuos: la recuperación entre esfuerzos baja cada semana (4 › 3 › 2 min).';}
    else if(dp.profile==='llano'){sets=w===2?2:3;work=w===0?8:w===1?10:15;rec=5;stepZone='Z5';label='Intervalos Threshold (Z5) en llano';intervalSpec={pattern:'steady',sets,workMin:work,recoveryMin:rec,zone:'Z5',label};objective='Perfil llano: la resistencia aeróbica sigue siendo la base (rodaje y salida larga) y esta sesión desarrolla la segunda prioridad, Threshold (Z5) y potencia, con intervalos continuos en Z5 (Threshold) y recuperación completa. Sin bloques de subida ni cambios de ritmo.';}
    else if(climbing){const eS=dp.elevationM&&dp.stageCount?dp.elevationM/dp.stageCount:null,cm0=eS>=3000?30:eS>=2000?25:20,cm=qLvl(phaseInfo.gk,days[0].date,phaseInfo.focusBlock)===0?Math.min(20,cm0):cm0,r5=v=>Math.max(5,Math.round(v/5)*5);const thr=dp.profile==='montana';if(thr){sets=w===2?2:3;work=w===0?8:w===1?10:15;rec=5;stepZone='Z5';label='Subidas en Threshold (Z5)';intervalSpec={pattern:'climb',sets,workMin:work,recoveryMin:rec,zone:'Z5',label}}else{sets=w===0?3:2;work=w===0?r5(cm*.4):w===1?r5(cm*.75):cm;rec=5;stepZone='Z3';label='Subidas largas en Z3';intervalSpec={pattern:'climb',sets,workMin:work,recoveryMin:rec,zone:'Z3',label}}objective=thr?'Perfil montaña: primera prioridad, zona Threshold (Z5). Intervalos sostenidos en Z5 (Threshold), preferiblemente en subida, con recuperación completa. El W/kg depende de FTP y peso: no se prescribe como sesión.':'Desarrollar tolerancia a esfuerzos prolongados de subida. La progresión combina número de repeticiones y duración de cada ascensión, respetando la disponibilidad.';}
    else if(dp.profile==='resistencia-prolongada'||dp.endurance){sets=2;work=w===0?10:w===1?12:15;rec=6;stepZone='Z3';label='Ritmo de resistencia prolongada';intervalSpec={pattern:'endurance',sets,workMin:work,recoveryMin:rec,zone:'Z3',label};objective='Mejorar la capacidad de sostener un ritmo aeróbico alto sin convertir la preparación de fondo en una sesión Threshold (Z5); el volumen largo se desarrolla progresivamente.';}
    else{sets=2;work=w===0?12:w===1?15:18;rec=5;stepZone='Z3';label='Esfuerzo sostenido específico';intervalSpec={pattern:'steady',sets,workMin:work,recoveryMin:rec,zone:'Z3',label};objective='Progresar el tiempo de trabajo específico de forma gradual, sin asumir características del recorrido no registradas.';}
    qName=dp.profile==='rompepiernas'?'Cambios de ritmo específicos':dp.profile==='llano'?'Threshold (Z5) y potencia controlados':dp.profile==='montana'?'Subidas en Threshold (Z5)':climbing?'Ritmo de subida controlado':'Ritmo específico controlado';qZone=stepZone;qIf=dp.profile==='rompepiernas'?.84:(dp.profile==='llano'||(dp.profile==='montana'&&climbing))?.88:climbing?.82:.80;
   }else{
    const g=generalDose(phaseInfo.key==='maintenance'?0:w,qLvl(phaseInfo.gk,days[0].date,phaseInfo.focusBlock),phaseInfo.sub,days[0].date),ss=g[0]==='Z4';stepZone=g[0];sets=g[1];work=g[2];rec=work>=20?6:4;qName=ss?'Sweet Spot progresivo':'Paso controlado (Z3)';qZone=stepZone;qIf=ss?.90:w===0?.78:.80;label=ss?'Intervalo Sweet Spot':'Intervalo en Paso (Z3)';objective=w===2?'Tercer estímulo del bloque: progresar a 3 × 10 min en Sweet Spot, manteniendo el control y sin convertirlo en trabajo Threshold (Z5).':w===1?'Progresar el tiempo total en Paso (Z3) respecto a la primera semana, manteniendo Z3.':'Estímulo inicial en Paso (Z3), sin convertirlo en trabajo Threshold (Z5).';
   }
   if(p1){sets=p1.sets;work=p1.work;rec=p1.rec;stepZone='Z3';qZone='Z3';label='Subidas largas en Z3';qName='Ritmo de subida controlado';intervalSpec={pattern:'climb',sets,workMin:work,recoveryMin:rec,zone:'Z3',label,p1:true};
    objective='Alta montaña, fase específica: '+sets+' × '+work+' min en Paso (Z3), preferiblemente en subida, con '+rec+' min suaves entre bloques.'+(p1WeekEv?' Semana con '+p1WeekEv.name+': dosis reducida.':'')+' Si el día no da para completarla, se baja un escalón.'}
   if(!intervalSpec)intervalSpec={sets,workMin:work,recoveryMin:rec,zone:stepZone,label};
   add(qualityDay,qName,qZone,qIf,.22,(phaseInfo.gk==='general'?(phaseInfo.key==='maintenance'?'Mantenimiento (dosis fija) de ':'Progresión de ')+sets+' × '+work+' min en '+(stepZone==='Z4'?'Sweet Spot':'Paso')+', manteniendo el control y sin convertirlo en trabajo Threshold (Z5).'+(_doseAnchor?' Parte de tu última sesión equivalente ('+_doseAnchor.name+', '+_doseAnchor.date+').':_srcNote(_doseSrc)):objective),'calidad');
  }
  else if(phaseInfo.gk==='taper'&&qualityDay&&ready.level!=='caution'&&ready.level!=='unknown'){
   intervalSpec={pattern:'activation',sets:2,workMin:3,recoveryMin:4,zone:'Z3',label:'Activación aeróbica breve'};
   add(qualityDay,'Activación breve controlada','Z3',.76,.08,'Mantener sensaciones con dos esfuerzos cortos en Z3, sin generar fatiga residual.','calidad');
  }
  
  if(intervalSpec&&qualityDay){const q=chosen.find(x=>x.day===qualityDay);if(q){q.intervalSpec=intervalSpec;const needMin=28+(Number(intervalSpec.sets)||1)*(Number(intervalSpec.workMin)||0)+((Number(intervalSpec.sets)||1)-1)*(Number(intervalSpec.recoveryMin)||0);if(intervalSpec.pattern!=='surges'&&needMin>0)q.minHours=Math.ceil(needMin/15)/4}}
  if(allowSecondQuality&&!sinQ&&!(phaseInfo.gk==='development'&&dp.profile==='alta-montana')&&!(p1&&p1WeekEv)&&phaseInfo.gk!=='taper'&&phaseInfo.gk!=='recovery'&&chosen.some(x=>x.priority==='calidad')){const q2=candidates.find(d=>!d.postNight&&!d.entre&&!trasLarga(d)&&lejos(d)&&!noQ(d)&&!bp.noQ(d.date)&&!chosen.some(x=>(x.day===d)||(x.priority==='calidad'||x.priority==='calidad2')&&dayGap(x.day,d)<2)&&dayGap(d,long)>=2);if(!q2)q2Sin='Segunda calidad (semana del '+dateLabel(days[0].date)+') no se programa: no hay ningún día limpio.';if(q2){const vo2=phaseInfo.gk==='development',lowCad=vo2&&dp.profile==='llano';if(lowCad){const lcSets=w===1?3:w===2?4:3;add(q2,'Fuerza-resistencia a baja cadencia','Z3',.80,.12,'Perfil llano, tercera prioridad: resistencia muscular. '+lcSets+' × 8 min en Z3 (Paso) a 50–60 rpm, sentado y con la técnica controlada, con 4 min de recuperación a cadencia libre. Separada al menos 48 h del trabajo Threshold (Z5).','calidad2');const q2i=chosen.find(x=>x.day===q2);if(q2i)q2i.intervalSpec={pattern:'lowcad',sets:lcSets,workMin:8,recoveryMin:4,zone:'Z3',label:'Baja cadencia 50–60 rpm',lowCadence:true}}else if(vo2)add(q2,'Intervalos VO₂ máx. breves','Z6',.92,.12,'Estímulo breve de alta intensidad, solo si se llega recuperado y separado al menos 48 h del trabajo Threshold (Z5)','calidad2');
   else{const m=intervalSpec;let sp;
    if(p1)sp={pattern:'climb',sets:1,workMin:15,recoveryMin:0,zone:'Z3',label:'Subida en Z3 (segundo estímulo)'};
    else if(m&&m.pattern==='surges')sp={...m,sets:Math.max(3,Math.round(m.sets/2))};
    else if(m&&m.pattern)sp={...m,sets:Math.max(1,Math.round(m.sets/2))};
    else sp={pattern:'steady',sets:2,workMin:8,recoveryMin:4,zone:'Z3',label:'Esfuerzo sostenido específico'};
    sp.secondary=true;
    add(q2,'Segundo estímulo específico breve',sp.zone||'Z3',.82,.12,p1?'Segundo estímulo breve: 1 × 15 min en Paso (Z3), separado al menos 48 h del trabajo principal.':'Segundo estímulo específico de bajo volumen: la misma sesión que la principal con la mitad de repeticiones ('+sp.sets+(sp.pattern==='surges'?' cambios de ritmo':' × '+sp.workMin+' min')+'), separado al menos 48 h del trabajo principal.','calidad2');
    const q2i=chosen.find(x=>x.day===q2);if(q2i)q2i.intervalSpec=sp}}}
  // FASE 18: optimizar las sesiones de fuerza como conjunto, priorizando recuperación respecto a fondo y calidad.
  const priorStrengthDays=cycle.flatMap(week=>(week.days||[]).filter(d=>[d.session,d.secondarySession].some(x=>x&&x.priority==='fuerza')).map(d=>d.date));
  const strengthPool=available.filter(d=>(!d.weekend&&!d.holiday)&&!bp.noSt(d.date)&&resv.length<3&&d.cap>=1&&!chosen.some(x=>x.day===d)&&priorStrengthDays.every(date=>Math.abs(daysBetween(date,d.date))>=2));
  // La fuerza puede ir el día anterior o posterior a una salida larga Z2.
  // Solo se optimiza su separación respecto a sesiones de calidad.
  const hardRefs=chosen.filter(x=>x.priority==='calidad'||x.priority==='calidad2');
  const strengthScore=d=>{
   const gaps=hardRefs.map(x=>dayGap(x.day,d));
   const minGap=gaps.length?Math.min(...gaps):7;
   const sumGap=gaps.reduce((a,b)=>a+b,0);
   let score=minGap*140+sumGap*12;
   // Priorizar separación respecto a calidad; la fuerza junto a fondo Z2 es admisible.
   hardRefs.forEach(x=>{const gap=dayGap(x.day,d);if(gap===1)score-=900;else if(gap===2)score-=120});
   // Favorecer días centrales que permitan repartir carga y dejar un día de recuperación al final.
   score+=Math.min(d.index,6-d.index)*8;
   return score;
  };
  let selectedStrength=[];
  if(strengthTarget>=2&&strengthPool.length>=2){
   const pairs=[];
   for(let i=0;i<strengthPool.length;i++)for(let j=i+1;j<strengthPool.length;j++){
    const a=strengthPool[i],b=strengthPool[j],gap=dayGap(a,b);
    const spacingOK=gap>=2;
    const score=(spacingOK?100000:0)+Math.min(strengthScore(a),strengthScore(b))*2+strengthScore(a)+strengthScore(b)+Math.min(a.cap,b.cap);
    pairs.push({a,b,gap,spacingOK,score});
   }
   pairs.sort((a,b)=>b.score-a.score||b.gap-a.gap||a.a.index-b.a.index);
   const spacedPairs=pairs.filter(pair=>pair.spacingOK);
   if(spacedPairs.length)selectedStrength=[spacedPairs[0].a,spacedPairs[0].b];
   else if(strengthPool.length)selectedStrength=[strengthPool.slice().sort((a,b)=>strengthScore(b)-strengthScore(a)||b.cap-a.cap||a.index-b.index)[0]];
  }else if(strengthTarget===1&&strengthPool.length){
   selectedStrength=[strengthPool.slice().sort((a,b)=>strengthScore(b)-strengthScore(a)||b.cap-a.cap||a.index-b.index)[0]];
  }else if(strengthTarget>=2&&strengthPool.length){
   selectedStrength=strengthPool.slice().sort((a,b)=>strengthScore(b)-strengthScore(a)||b.cap-a.cap||a.index-b.index).slice(0,strengthTarget);
  }
  selectedStrength.forEach(st=>add(st,phaseInfo.gk==='specific'?'Fuerza de mantenimiento':'Fuerza','Fuerza',null,.045,phaseInfo.gk==='specific'?'Mantener fuerza sin interferir con las sesiones específicas':'Sesión de fuerza de mantenimiento; procurar al menos 48 h entre sesiones de fuerza. Puede situarse antes o después de Paso, Sweet Spot o resistencia Z2 según disponibilidad y sensaciones.','fuerza'));
  // FASE 20: conservar sesiones útiles y progresar dentro de la disponibilidad real.
  // En carga se busca un mínimo de cinco sesiones totales cuando hay al menos seis días
  // entrenables; con disponibilidad más comprimida se aprovechan todos menos uno.
  // En descarga se reduce el número de sesiones, no se vacían artificialmente las semanas.
  const phaseSessionFloor=phaseInfo.gk==='recovery'?3:phaseInfo.gk==='taper'?4:phaseInfo.gk==='competition'?0:5;
  let desiredCount=phaseInfo.gk==='competition'?0:Math.max(chosen.length,Math.max(sessionTarget,phaseSessionFloor)-bcDays.length);
  // v73: en el cierre de temporada hay 2–3 días libres por semana; en la transición, como máximo 5 sesiones.
  if(phaseInfo.key==='final'){const bikeN=Math.max(2,Math.min(4,Math.ceil(targetHours/2)));desiredCount=Math.max(chosen.length,Math.min(desiredCount,bikeN+strengthTarget))}
  else if(phaseInfo.key==='transition')desiredCount=Math.max(chosen.length,Math.min(desiredCount,5));
  /* v81 · Día libre mínimo. Con 6 o más días disponibles se reserva un día libre, salvo que ya haya un día sin disponibilidad (cap 0) en la semana:
     ese día ya es el descanso y no se añade otro. Los días reservados por competición B/C no cuentan como descanso. */
  const offDays=days.filter(d=>!(d.cap>0)&&!d.eventInfo).length;
  const countGoal=Math.min(available.length>=6&&offDays===0?available.length-1:available.length,desiredCount);
  while(chosen.length<countGoal){
   const used=chosen.map(x=>x.day),pool=available.filter(x=>!used.includes(x));if(!pool.length)break;
   const d=pool.sort((a,b)=>{
    const score=x=>{
     const gaps=chosen.map(h=>dayGap(h.day,x));
     const minGap=gaps.length?Math.min(...gaps):7,sumGap=gaps.reduce((u,v)=>u+v,0);
     const adjacentHard=chosen.filter(h=>['fondo','calidad','calidad2','fuerza'].includes(h.priority)&&dayGap(h.day,x)===1).length;
     const left=chosen.filter(h=>h.day.index<x.index).length,right=chosen.filter(h=>h.day.index>x.index).length;
     return minGap*100+sumGap*12-adjacentHard*180+Math.min(left,right)*12+(x.postNight?80:0);
    };
    return score(b)-score(a)||b.cap-a.cap||a.index-b.index;
   })[0];
   add(d,'Resistencia aeróbica','Z2',.66,0,'Completar el volumen aeróbico con intensidad baja y dejando espacio para recuperar','volumen');
  }
  // FASE 20: distribución equilibrada con penalizaciones graduadas, no prohibiciones.
  // La recuperación orienta la ubicación; no elimina sesiones automáticamente.
  const hardPriority=x=>['fondo','calidad','calidad2'].includes(x.priority);
  const placementCost=(item,d)=>{
   let cost=0;
   chosen.filter(x=>x!==item).forEach(x=>{
    const gap=dayGap(x.day,d);
    if(gap===0)return;
    if(item.priority==='fuerza'&&x.priority==='fuerza')cost+=gap===1?1200:gap===2?180:0;
    else if(hardPriority(x)){
     // Fondo Z2 y volumen Z2 pueden quedar en días consecutivos; la cautela
     // de distribución se reserva para calidad y para fuerza cerca de calidad.
     if(x.priority==='fondo'&&(item.priority==='fuerza'||item.priority==='volumen'))return;
     cost+=gap===1?((x.priority==='calidad'||x.priority==='calidad2')?(item.priority==='fuerza'?100:520):90):gap===2?24:0;
    }
    else if(x.priority==='fuerza')cost+=gap===1?(item.priority==='fuerza'?1200:28):gap===2?8:0;
    else if(x.priority==='volumen'){
     // No se penalizan dos jornadas Z2 consecutivas: el deportista las tolera
     // y la distribución se decide por disponibilidad y protección de calidad.
     if(gap===1&&item.priority!=='volumen')cost+=12;
    }
   });
   // Evitar concentrar todas las sesiones en un extremo de la semana.
   cost+=Math.abs(d.index-3)*0.8;
   return cost;
  };
  // Si existe un hueco claramente mejor, recolocar fuerza o volumen.
  // Si no existe, conservar la sesión en vez de borrarla.
  for(let pass=0;pass<2;pass++){
   let moved=false;
   for(const item of chosen.filter(x=>x.priority==='volumen')){
    const currentCost=placementCost(item,item.day);
    const targets=available.filter(d=>d!==item.day&&!chosen.some(x=>x!==item&&x.day===d)&&(item.priority!=='fuerza'||(!d.weekend&&!d.holiday)))
      .sort((a,b)=>placementCost(item,a)-placementCost(item,b)||a.index-b.index);
    if(targets.length&&placementCost(item,targets[0])+4<currentCost){item.day=targets[0];moved=true;}
   }
   if(!moved)break;
  }
  const strengthItems=chosen.filter(x=>x.priority==='fuerza'),bikeItems=chosen.filter(x=>x.priority!=='fuerza');
  strengthItems.forEach(x=>{x.hours=Math.min(x.day.cap,1);x.estimatedTss=30;x.ifac=null});
  const strengthHours=strengthItems.reduce((a,x)=>a+x.hours,0),bikeBudget=Math.max(0,targetHours-strengthHours);
  const weights=x=>{if(x.priority==='fondo'){const p=phaseInfo.demandProfile?.profile||'generic';return p==='resistencia-prolongada'?.48:(p==='alta-montana'||p==='montana')?.44:p==='rompepiernas'?.38:.42;}return x.priority==='calidad'?.20:x.priority==='calidad2'?.12:.28;};
  bikeItems.forEach(x=>{x.weight=weights(x)});
  let pending=bikeItems.slice(),remaining=bikeBudget;
  while(pending.length&&remaining>.01){const sw=pending.reduce((a,x)=>a+(x.weight>0?x.weight:.35),0)||pending.length;let used=0,held=[];pending.forEach(x=>{const share=remaining*(x.weight>0?x.weight:.35)/sw,room=Math.max(0,x.day.cap-(x.hours||0)),give=Math.min(share,room);x.hours=(x.hours||0)+give;used+=give;if(room-give>.01)held.push(x)});if(used<.01)break;remaining-=used;pending=held}
  bikeItems.forEach(x=>{
   const normalMax=x.priority==='fondo'
    ?(phaseInfo.gk==='recovery'?Math.min(x.day.cap,Math.max(.75,targetHours*.38)):phaseInfo.gk==='taper'?Math.min(x.day.cap,Math.max(1,targetHours*.38)):w===3?Math.min(x.day.cap,Math.max(1.5,targetHours*.44)):Math.min(x.day.cap,Math.max(2,targetHours*.46)))
    :x.priority==='calidad'
     ?(phaseInfo.gk==='taper'?Math.min(x.day.cap,1):Math.min(x.day.cap,Math.max(1.25,x.minHours||0,Math.min(phaseInfo.gk==='development'?1.67:(w===2?1.75:1.5),targetHours*(w===2?.28:.25)))))
     :x.priority==='calidad2'?Math.min(x.day.cap,Math.max(1,targetHours*.18)):Math.min(x.day.cap,Math.max(1.25,targetHours*.34),nueva?PROG.z2Max:99);
   const maxSession=x.priority==='fondo'?Math.min(normalMax,weekLongRideCap):normalMax;
   x.maxSession=maxSession;{let h0=Math.floor((x.hours||0)*4)/4;if(x.priority==='fondo'&&longT!=null)h0=Math.max(h0,Math.min(longT,maxSession));if(x.priority==='calidad'&&x.minHours)h0=Math.max(h0,Math.min(x.minHours,maxSession));x.hours=Math.min(h0,maxSession)}x.estimatedTss=itemTss(x,phaseInfo.gk)
  });
  // Redistribuir el tiempo que haya quedado libre al limitar la sesión de calidad:
  // primero a rodajes aeróbicos, sin superar la disponibilidad diaria ni el límite del fondo.
  let residual=Math.max(0,bikeBudget-bikeItems.reduce((sum,x)=>sum+(x.hours||0),0));
  const flexible=bikeItems.filter(x=>x.priority==='volumen'||x.priority==='fondo').sort((a,b)=>a.day.index-b.day.index);
  for(const x of flexible){if(residual<.24)break;const cap=x.priority==='fondo'?Math.min(x.day.cap,weekLongRideCap):Math.min(x.day.cap,2.5);const room=Math.max(0,cap-(x.hours||0));const addHours=Math.min(room,Math.floor(residual*4)/4);if(addHours>0){x.hours=(x.hours||0)+addHours;residual-=addHours;x.estimatedTss=itemTss(x,phaseInfo.gk)}}
  strengthItems.forEach(x=>{x.estimatedTss=30});
  if(p1){const q=bikeItems.find(x=>x.priority==='calidad');
   if(q){let extra=Math.max(0,Math.ceil((q.hours-Math.min(q.hours,w===2?1.75:1.5))*4)/4),over=Math.floor((chosen.reduce((a,x)=>a+(x.hours||0),0)-targetHours)*4)/4;over=Math.min(extra,Math.max(0,over));
    for(const x of bikeItems.filter(x=>x.priority==='volumen').sort((a,b)=>b.hours-a.hours)){if(over<.25)break;const c=Math.floor(Math.min(over,x.hours-1)*4)/4;if(c<.25)continue;x.hours-=c;x.estimatedTss=itemTss(x,phaseInfo.gk);over-=c}}}
  chosen.forEach(x=>{x.day.session={type:x.type,hours:x.hours||0,zone:x.zone,objective:x.objective,priority:x.priority,estimatedTss:x.estimatedTss||0,...(x.intervalSpec?{intervalSpec:x.intervalSpec}:{}),...(x.longRideSpec?{longRideSpec:x.longRideSpec}:{})}});
  // FASE 27: combinar fuerza + Z2 sin recortar arbitrariamente el volumen.
  // Se conserva la fecha de fuerza y se traslada al día de fuerza el mayor tramo
  // de Z2 que permita la disponibilidad; el día original recibe Z1 regenerativo si cabe.
  let doubleSessionApplied=false;
  const activeIdx=()=>[...new Set(chosen.map(x=>x.day.index))].sort((a,b)=>a-b);
  const hasFiveRun=()=>{const a=activeIdx();let n=1;for(let i=1;i<a.length;i++){n=a[i]===a[i-1]+1?n+1:1;if(n>=5)return true}return false};
  if(phaseInfo.gk!=='recovery'&&phaseInfo.gk!=='taper'&&hasFiveRun()&&!(nueva&&targetHours>PROG.dobleHasta)){
   const pairs=[];
   const hardItems=chosen.filter(x=>['calidad','calidad2'].includes(x.priority));
   chosen.filter(x=>x.priority==='fuerza').forEach(st=>chosen.filter(x=>x.priority==='volumen'&&x.hours>=.5).forEach(v=>{
    // Se puede alojar el Z2 en el día de fuerza o trasladar la fuerza al día Z2.
    // Se elige el día anfitrión con capacidad suficiente y mejor separación de estímulos clave.
    const hosts=[
     {host:st,source:v,kind:'strength-host'},
     {host:v,source:st,kind:'volume-host'}
    ];
    hosts.forEach(({host,source,kind})=>{
     if(bp.noSt(host.day.date))return;
     if(kind==='volume-host'&&(host.day.weekend||host.day.holiday))return; // el gimnasio está cerrado en fin de semana y festivos
     const strengthHours=kind==='strength-host'?st.hours:Math.min(st.day.cap,1);
     const availableRoom=Math.max(0,host.day.cap-strengthHours);
     // No imponer un tope arbitrario de 1,25 h: se traslada todo el Z2
     // que quepa realmente junto a la fuerza, respetando la disponibilidad diaria.
     const z2Hours=Math.floor(Math.min(availableRoom,v.hours)*4)/4;
     if(z2Hours<.5)return;
     const minGap=hardItems.length?Math.min(...hardItems.map(x=>dayGap(host.day,x.day))):7;
     const hardAdj=hardItems.reduce((n,x)=>n+(dayGap(host.day,x.day)===1?1:0),0);
     // La fuerza junto al fondo Z2 es admisible; se penaliza la proximidad a calidad.
     const hostPenalty=hardItems.reduce((n,x)=>n+(dayGap(host.day,x.day)===1?180:dayGap(host.day,x.day)===2?24:0),0);
     // Se permiten jornadas largas Z2 consecutivas cuando la disponibilidad lo permite.
     const longVolumePenalty=0;
     const strengthAdj=chosen.filter(x=>x!==st&&x.priority==='fuerza').reduce((n,x)=>n+(dayGap(host.day,x.day)===1?80:dayGap(host.day,x.day)===2?12:0),0);
     // Se prioriza mantener la fuerza alejada de la calidad y separar las dos sesiones de fuerza.
     const remainingStrengthRisk=chosen.filter(x=>x!==st&&x.priority==='fuerza').reduce((n,x)=>n+hardItems.reduce((m,h)=>m+(dayGap(x.day,h.day)===1?150:dayGap(x.day,h.day)===2?18:0),0),0);
     // Priorizar conservar la fecha original de fuerza: así no se comprimen
     // las dos sesiones de fuerza al mover el rodaje al día de fuerza.
     const preserveStrengthDate=kind==='strength-host'?220:0;
     const score=minGap*25+z2Hours*12-hostPenalty-longVolumePenalty-strengthAdj-remainingStrengthRisk+(host.day.cap-strengthHours-z2Hours)*2+preserveStrengthDate;
     pairs.push({st,v,host,source,kind,z2Hours,strengthHours,score,hardAdj,longVolumePenalty});
    });
   }));
   pairs.sort((a,b)=>b.score-a.score||b.z2Hours-a.z2Hours||a.host.day.index-b.host.day.index);
   const best=pairs[0];
   if(best){
    const strengthSession={type:'Fuerza',hours:best.strengthHours,zone:'Fuerza',objective:'Sesión de fuerza de mantenimiento. Realizarla con control, sin llegar al fallo; si es posible, separar unas horas del rodaje Z2.',priority:'fuerza',estimatedTss:30};
    const z2Session={type:'Rodaje Z2 suave complementario',hours:best.z2Hours,zone:'Z2',objective:'Rodaje aeróbico breve y muy cómodo, sin añadir intensidad. Se combina con fuerza para liberar otra jornada de recuperación.',priority:'volumen',estimatedTss:best.z2Hours*.66*.66*100};
    if(best.kind==='strength-host'){
     best.host.day.secondarySession=z2Session;
     best.host.day.session={type:'Fuerza',hours:best.strengthHours,zone:'Fuerza',objective:strengthSession.objective,priority:'fuerza',estimatedTss:30};
    }else{
     best.host.day.secondarySession=strengthSession;
     best.host.day.session={type:best.v.type,hours:best.z2Hours,zone:'Z2',objective:'Rodaje aeróbico suave y breve, reducido para combinarlo con fuerza y liberar una jornada de recuperación.',priority:'volumen',estimatedTss:z2Session.estimatedTss};
    }
    // El volumen principal pasa a la doble sesión; el día liberado conserva
    // una sesión regenerativa Z1 breve si existe disponibilidad. No se fuerza TSS.
    const recoveryHours=Math.floor(Math.min(.75,best.source.day.cap)*4)/4;
    // No crear sesiones testimoniales: una salida regenerativa independiente debe durar al menos 45 min.
    best.source.day.session=null; // v71: el día liberado queda libre de verdad, sin Z1 testimonial
    best.source.day.secondarySession=null;
    chosen.splice(chosen.indexOf(best.source),1);
    // El elemento anfitrión permanece en chosen, pero sus horas/TSS reflejan la sesión principal.
    if(best.kind==='volume-host'){
     best.v.hours=best.z2Hours;best.v.estimatedTss=z2Session.estimatedTss;
    }
    doubleSessionApplied=true;
   }
  }
  // FASE 29: completar la progresión con volumen realmente colocado en el calendario.
  // Se prioriza Z2 en días separados de calidad/fondo; si solo queda un hueco cercano,
  // se utiliza Z1 regenerativo. Nunca se supera la disponibilidad diaria.
  {let sn=0;days.forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&s.priority==='fuerza'){s.template=strengthTarget>=2?(sn%2)+1:1;sn++}}))}
  const _hPre=days.reduce((a,d)=>a+(Number(d.session?.hours)||0)+(Number(d.secondarySession?.hours)||0),0);
  const devChain=phaseInfo.gk==='development'&&phaseInfo.focusBlock&&(w===2||(w===1&&daysBetween(days[0].date,phaseInfo.focusBlock.start)<=77));
  if((phaseInfo.gk==='specific'||devChain)&&phaseInfo.multiStageDemand&&(w===1||w===2)&&ready.level==='normal'){
   const lg=chosen.find(x=>x.priority==='fondo'),nd=lg?(()=>{const i0=lg.day.index,pv=days[i0-1],okd=x=>x&&(!x.session||['volumen','recuperacion'].includes(x.session.priority))&&x.cap>0&&!x.eventInfo&&!x.secondarySession&&!x.postNight&&!x.entre;if(phaseInfo.gk==='development')return okd(pv)?pv:((i0+1<6||w===2)?days[i0+1]:null);return days[i0+1]})():null,s=nd?nd.session:null,lh=Number(lg?.day.session?.hours)||0;
   const near=nd&&days.some(x=>Math.abs(x.index-nd.index)<=1&&x!==lg.day&&x.session&&['calidad','calidad2'].includes(x.session.priority));
   if(nd&&(!s||['volumen','recuperacion'].includes(s.priority))&&nd.cap>0&&!nd.eventInfo&&!nd.secondarySession&&!nd.postNight&&!nd.entre&&!near&&!trasCalidad(nd)&&nd.cap>=2&&lh>=2.5&&!(bp.blocks.length&&eventByDate[plus(nd.date,1)])){
    const h=Math.min(nd.cap,Math.max(Number(s&&s.hours)||0,Math.floor(lh*(phaseInfo.gk==='development'?.6:.75)*4)/4));
    const ql2=qLvl('specific',days[0].date,phaseInfo.focusBlock),pasoMin=(phaseInfo.gk==='specific'&&!vispC(nd.date)&&!(p1&&(p1WeekEv||noQ(nd)))&&(dp.profile==='alta-montana'||dp.profile==='montana'))?(ql2===1?45:30):0,usePaso=pasoMin>0&&h*60>=55+pasoMin+20;
    nd.session={type:'Segundo día largo encadenado',hours:h,zone:usePaso?'Z2–Z3':'Z2',objective:'Simulación de varios días: practicar resistencia en jornadas consecutivas porque el objetivo registrado incluye varias etapas/recuperación entre etapas. '+(usePaso?'Z2 estable con un bloque de '+pasoMin+' min en Paso (Z3), el ritmo previsto de etapa, preferiblemente en subida.':'Z2 estable.')+' No se presupone una ruta concreta.',priority:'fondo',estimatedTss:h*.66*.66*100,...(usePaso?{chainedPaso:pasoMin}:{})};
   }
  }
  if(phaseInfo.gk==='specific'&&phaseInfo.multiStageDemand&&w===2&&ready.level==='normal'&&qLvl('specific',days[0].date,phaseInfo.focusBlock)===1&&(phaseInfo.demandProfile?.maxRun||0)>=4){
   const lg2=chosen.find(x=>x.priority==='fondo'),d2=lg2?days[lg2.day.index+1]:null,t=lg2?days[lg2.day.index+2]:null,lh2=Number(lg2?.day.session?.hours)||0;
   if(d2?.session?.type==='Segundo día largo encadenado'&&t&&t.session&&['volumen','recuperacion'].includes(t.session.priority)&&!t.secondarySession&&!t.postNight&&!t.entre&&!trasCalidad(t)&&t.cap>=1.5&&lh2>=2.5&&!days.some(x=>Math.abs(x.index-t.index)<=1&&x.session&&['calidad','calidad2'].includes(x.session.priority))){
    const h=Math.min(t.cap,Math.max(Number(t.session.hours)||0,Math.floor(lh2*.6*4)/4));
    const pasoMin3=!vispC(t.date)&&!(p1&&(p1WeekEv||noQ(t)))&&(dp.profile==='alta-montana'||dp.profile==='montana')?30:0,usePaso3=pasoMin3>0&&h*60>=55+pasoMin3+20;
    t.session={type:'Tercer día largo encadenado',hours:h,zone:usePaso3?'Z2–Z3':'Z2',objective:'Tercer día seguido de rodaje largo: el objetivo registrado tiene '+phaseInfo.demandProfile.maxRun+' etapas en días consecutivos. '+(usePaso3?'Z2 estable con un bloque de '+pasoMin3+' min en Paso (Z3), el ritmo previsto de etapa, y alimentación como en carrera.':'Z2 estable y alimentación como en carrera.')+' No se presupone una ruta concreta.',priority:'fondo',estimatedTss:h*.66*.66*100,...(usePaso3?{chainedPaso:pasoMin3}:{})};
   }
  }
  // v172 (P1): si hay día encadenado con bloque en Paso, sustituye a los bloques de la salida larga
  if(p1&&days.some(d=>d.session&&d.session.chainedPaso))days.forEach(d=>{const s=d.session;if(s&&s.longRideSpec&&s.longRideSpec.p1)s.longRideSpec.p1={sets:0,work:0,chained:true}});
  if(phaseInfo.gk==='development'&&(w===2||(w===1&&dp.profile==='alta-montana'))&&qLvl('development',days[0].date,phaseInfo.focusBlock)===1&&ready.level==='normal'){const lgd=chosen.find(x=>x.priority==='fondo');if(lgd&&lgd.day.session&&!lgd.day.postNight&&tras(lgd.day)>1&&!vispC(lgd.day.date)&&Number(lgd.day.session.hours)>=3){const bk=dp.profile==='alta-montana'?(w===2?30:25):20;lgd.day.session.dur20=true;if(dp.profile==='alta-montana')lgd.day.session.durBlock=bk;lgd.day.session.objective='Salida larga Z2 con un esfuerzo final en Paso (Z3) de '+bk+' min tras horas de rodaje, para entrenar la durabilidad; el resto, resistencia aeróbica estable.'}}
  if(phaseInfo.key==='general'&&phaseInfo.sub==='base2'&&((w===1&&!_eqSemana(1))||w===2)&&ready.level==='normal'){const lgd=chosen.find(x=>x.priority==='fondo');if(lgd&&lgd.day.session&&!lgd.day.postNight&&tras(lgd.day)>1&&!vispC(lgd.day.date)&&Number(lgd.day.session.hours)>=3){const bk=w===1?20:25;lgd.day.session.dur20=true;lgd.day.session.durBlock=bk;lgd.day.session.objective='Base tempo: salida larga Z2 con un bloque final en Paso (Z3) de '+bk+' min tras horas de rodaje, para entrenar la durabilidad; el resto, resistencia aeróbica estable.'}}
  if(phaseInfo.key==='general'&&phaseInfo.sub==='base1'&&w===2&&ready.level==='normal'&&_nivVivo(4)){const lgd=chosen.find(x=>x.priority==='fondo');if(lgd&&lgd.day.session&&!lgd.day.postNight&&tras(lgd.day)>1&&!vispC(lgd.day.date)&&Number(lgd.day.session.hours)>=3){const n3=_niv(3),bk=(n3&&n3.L>=4&&!(n3.fl>0))?25:20;lgd.day.session.dur20=true;lgd.day.session.durBlock=bk;lgd.day.session.objective='Base aeróbica: salida larga Z2 con un bloque final en Paso (Z3) de '+bk+' min tras horas de rodaje, para entrenar la durabilidad; el resto, resistencia aeróbica estable.'}}
  const deloadPrime=(w===3&&!sinQ)?deloadPrimeFor(phaseInfo.gk,dp.profile):null;
  if(deloadPrime&&ready.level==='normal')placeDeloadPrime(days.filter(d=>!d.entre&&!noQ(d)&&!vispC(d.date)&&!bp.noPrime(d.date)),deloadPrime);
  if(phaseInfo.gk==='taper'&&ready.level==='normal'&&phaseInfo.focusBlock){const ev0=phaseInfo.focusBlock.start,kk=x=>daysBetween(x.date,ev0);const c=days.filter(x=>x.session&&['volumen','fondo'].includes(x.session.priority)&&Number(x.session.hours)>=.75&&!x.secondarySession&&!x.postNight&&!x.entre&&!noQ(x)&&!vispC(x.date)&&kk(x)>=1&&kk(x)<=3).sort((a,b)=>Math.abs(kk(a)-2)-Math.abs(kk(b)-2))[0];if(c){c.session.vo2Prime=true;c.session.type='Rodaje Z2 con aperturas Z6';c.session.objective='Aperturas cortas para llegar afilado: 3 × 1 min en Z6 con recuperación completa, sin generar fatiga residual.'}}
  {const ch=days.filter(d=>d.session&&/encadenado/.test(String(d.session.type||'')));
  if(ch.length&&['development','specific'].includes(phaseInfo.gk)){
   // v71: la jornada encadenada no suma horas netas: se descuenta del Z2 suelto de la semana (mínimo 1 h por sesión).
   const sumH=()=>days.reduce((a,d)=>a+(Number(d.session?.hours)||0)+(Number(d.secondarySession?.hours)||0),0);
   let over=Math.floor((sumH()-Math.max(_hPre,0))*4)/4;
   const vols=[];days.forEach(d=>['session','secondarySession'].forEach(k=>{const x=d[k];if(x&&x.priority==='volumen'&&!/encadenado/.test(String(x.type||''))&&Number(x.hours)>1)vols.push(x)}));
   vols.sort((a,b)=>b.hours-a.hours);
   for(const x of vols){if(over<.25)break;const q=Math.floor(Math.min(over,x.hours-1)*4)/4;if(q<.25)continue;x.hours=Math.round((x.hours-q)*4)/4;x.estimatedTss=x.hours*.66*.66*100;over-=q}
  }}
  const rellena=nueva&&w<3&&ready.level==='normal'&&!resv.length;
  const progressiveBuild=rellena||(w>0&&w<3&&(ready.level==='normal'||ready.level==='watch')&&phaseInfo.key==='general'&&cycle[w-1]?.phase==='general');
  if(progressiveBuild){
   const sumPlannedHours=()=>days.reduce((sum,d)=>sum+(Number(d.session?.hours)||0)+(Number(d.secondarySession?.hours)||0),0);
   let remainingHours=Math.max(0,Math.ceil((targetHours-sumPlannedHours()-0.001)*4)/4);
   const qualityDays=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&['calidad','calidad2'].includes(x.priority)));
   const longDays=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&x.priority==='fondo'&&Number(x.hours)>=2));
   const freeDays=available.filter(d=>!(Number(d.session?.hours)>0)&&!(Number(d.secondarySession?.hours)>0)).sort((a,b)=>{
    const score=d=>{
     const qGap=qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
     const lGap=longDays.length?Math.min(...longDays.map(q=>dayGap(d,q))):7;
     return qGap*100+lGap*24+(d.postNight?12:0)+d.cap*2;
    };
    return score(b)-score(a)||a.index-b.index;
   });
   const extendZ2=()=>{
    const flexible=days.filter(d=>d.session?.priority==='volumen'&&Number(d.session.hours)>0).sort((a,b)=>{
     const safe=d=>qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
     return safe(b)-safe(a)||a.index-b.index;
    });
    for(const d of flexible){
     if(remainingHours<.25)break;
     const qGap=qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
     if(qGap<=1)continue;
     const room=Math.max(0,Math.min(d.cap,nueva?PROG.z2Max:3)-Number(d.session.hours));
     const h=Math.floor(Math.min(room,remainingHours)*4)/4;
     if(h<.25)continue;
     d.session.hours+=h;d.session.estimatedTss=d.session.hours*.66*.66*100;
     remainingHours=Math.max(0,remainingHours-h);
    }
   };
   // v71: primero se amplía el Z2 que ya existe (menos sesiones sueltas); después, solo si hace falta,
   // se añade un Z2 de al menos 1 h. El Z1 solo aparece el día posterior a la salida larga y una vez por semana.
   extendZ2();
   let z1Used=0;
   for(const d of freeDays){
    if(remainingHours<.75)break;
    const qGap=qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
    const lGap=longDays.length?Math.min(...longDays.map(q=>dayGap(d,q))):7;
    const afterLong=longDays.some(q=>d.index===q.index+1);
    if(qGap===1||lGap===1){
     if(afterLong&&qGap>1){
      const h2=Math.floor(Math.min(remainingHours,d.cap,1.5)*4)/4;
      if(h2>=1){d.session={type:'Rodaje Z2 tras la salida larga',hours:h2,zone:'Z2',objective:'Z2 cómodo el día siguiente a la salida larga: practica pedalear con fatiga sin añadir intensidad.',priority:'volumen',estimatedTss:h2*.66*.66*100};remainingHours=Math.max(0,remainingHours-h2)}
      else if(z1Used===0&&d.cap>=.75){d.session={type:'Rodaje Z1 regenerativo',hours:.75,zone:'Z1',objective:'Recuperación activa muy suave tras la salida larga; opcional si hay fatiga.',priority:'recuperacion',estimatedTss:.75*25};remainingHours=Math.max(0,remainingHours-.75);z1Used++}
     }
     continue;
    }
    const h=Math.floor(Math.min(remainingHours,d.cap,2)*4)/4;
    if(h<1)continue;
    d.session={type:'Resistencia aeróbica complementaria',hours:h,zone:'Z2',objective:'Volumen aeróbico complementario para sostener la progresión semanal, a ritmo cómodo y sin convertirlo en Paso (Z3).',priority:'volumen',estimatedTss:h*.66*.66*100};
    remainingHours=Math.max(0,remainingHours-h);
   }
   extendZ2();
   // El objetivo se mantiene visible aunque la disponibilidad real impida completarlo.
   targetHours=Math.max(targetHours,sumPlannedHours());
  }
  // FASE 29: cierre global de volumen después de toda la distribución.
  // El relleno de días libres puede crear una racha de entrenamiento después
  // de la primera optimización de dobles sesiones. Por eso se revisa de nuevo
  // el calendario completo y se utiliza fuerza + sesión aeróbica cuando existe
  // capacidad real, en vez de dejar sin cubrir el objetivo semanal.
  if(progressiveBuild){
   const sumFinalHours=()=>days.reduce((sum,d)=>sum+(Number(d.session?.hours)||0)+(Number(d.secondarySession?.hours)||0),0);
   let finalGap=Math.max(0,Math.ceil((targetHours-sumFinalHours()-0.001)*4)/4);
   if(finalGap>=.75){
    const qualityDays=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&['calidad','calidad2'].includes(x.priority)));
    const longDays=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&x.priority==='fondo'&&Number(x.hours)>=2));
    const hosts=days.filter(d=>d.session?.priority==='fuerza'&&!d.secondarySession&&d.cap>(Number(d.session.hours)||0)+.24).map(d=>{
     const qGap=qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
     const lGap=longDays.length?Math.min(...longDays.map(q=>dayGap(d,q))):7;
     const room=Math.max(0,d.cap-(Number(d.session.hours)||0));
     return{day:d,qGap,lGap,room,score:qGap*100+lGap*55+Math.min(room,2)*10+(d.postNight?5:0)};
    }).sort((a,b)=>b.score-a.score||b.room-a.room||a.day.index-b.day.index);
    for(const host of hosts){
     if(finalGap<.75)break;
     const h=Math.floor(Math.min(finalGap,host.room,nueva?2.5:1.0)*4)/4;
     if(h<1)continue;
     // Si la fuerza queda pegada a calidad o a un fondo largo, el complemento
     // será regenerativo; en los demás casos se utiliza Z2 para progresar volumen.
     const easy=host.qGap<=1||(!nueva&&host.lGap<=1);
     if(easy)continue; // v71: sin Z1 complementario pegado a calidad o fondo
     const zone=easy?'Z1':'Z2';
     const estimatedTss=h*(easy?25:.66*.66*100);
     host.day.secondarySession={
      type:easy?'Rodaje Z1 regenerativo complementario':'Rodaje Z2 complementario',
      hours:h,zone,
      objective:easy?'Sesión muy suave junto a fuerza para completar tiempo sin añadir una segunda carga aeróbica relevante.':'Sesión aeróbica Z2 junto a fuerza para completar la progresión de volumen sin elevar la intensidad.',
      priority:easy?'recuperacion':'volumen',estimatedTss
     };
     finalGap=Math.max(0,Math.ceil((finalGap-h-.001)*4)/4);
    }
   }
  }
  // FASE 30: calibración del TSS sin tocar los estímulos principales.
  // Si la carga estimada supera en más de un 5% el objetivo semanal, se reduce
  // únicamente Z2 complementario (priority=volumen), nunca fondo, calidad ni fuerza.
  // La tolerancia evita perseguir una cifra exacta y no se añade intensidad para compensar.
  let tssCalibration=null;
  if((['general','development','specific'].includes(phaseInfo.gk)||ready.level==='caution')&&phaseInfo.gk!=='competition'&&(ready.level==='normal'||ready.level==='watch'||ready.level==='caution')&&targetTss>0){
   const sumDayTss=()=>days.reduce((sum,d)=>sum+(Number(d.session?.estimatedTss)||0)+(Number(d.secondarySession?.estimatedTss)||0),0);
   const before=sumDayTss(),ceiling=targetTss*(w===3?1.03:1.05); // v74: descarga ±3 %, resto +5 %
   let excess=Math.max(0,before-ceiling),reducedHours=0,reducedTss=0;
   const qualityDays=days.filter(d=>[d.session,d.secondarySession].some(x=>x&&['calidad','calidad2'].includes(x.priority)));
   const candidates=[];
   days.forEach(d=>['session','secondarySession'].forEach(slot=>{
    const x=d[slot];
    if(x&&x.priority==='volumen'&&String(x.zone||'').includes('Z2')&&Number(x.hours)>.25){
     const qGap=qualityDays.length?Math.min(...qualityDays.map(q=>dayGap(d,q))):7;
     candidates.push({day:d,slot,session:x,qGap});
    }
   }));
   // Primero se ajusta el volumen complementario más próximo a calidad; después,
   // las sesiones de mayor coste TSS/h. Los fondos largos quedan intactos.
   candidates.sort((a,b)=>a.qGap-b.qGap||
    ((Number(b.session.estimatedTss)||0)/(Number(b.session.hours)||1))-((Number(a.session.estimatedTss)||0)/(Number(a.session.hours)||1))||
    Number(b.session.hours)-Number(a.session.hours));
   for(const item of candidates){
    if(excess<=.5)break;
    const x=item.day[item.slot],hours=Number(x?.hours)||0,rate=hours>0?(Number(x.estimatedTss)||0)/hours:0;
    if(!x||rate<=0||hours<=.75)continue;
    const needed=Math.ceil((excess/rate)*4)/4;
    const cut=Math.min(hours-.75,needed);
    const hrsNow=days.reduce((a,d)=>a+(Number(d.session?.hours)||0)+(Number(d.secondarySession?.hours)||0),0),qCut=Math.min(Math.floor(cut*4)/4,Math.floor(Math.max(0,hrsNow-targetHours*(ready.level==='caution'?.80:w===3?.87:phaseInfo.gk==='specific'?.88:.92))*4)/4); // v74: suelo de horas 87 % en descarga y 88 % en específica; v71: no se recorta por debajo del 92 % de las horas objetivo (80 % con recuperación comprometida)
    if(qCut<.25)continue;
    x.hours=Math.round((hours-qCut)*4)/4;
    x.estimatedTss=x.hours*rate;
    reducedHours+=qCut;reducedTss+=qCut*rate;
    excess=Math.max(0,sumDayTss()-ceiling);
   }
   const after=sumDayTss();
   tssCalibration={target:targetTss,ceiling,before,after,reducedHours,reducedTss,withinTolerance:after<=ceiling+.5,
    note:reducedHours>0?'Se ha ajustado solo Z2 complementario para acercar la carga al objetivo; se mantienen fondo, calidad y fuerza.':after>ceiling+.5?'El exceso restante procede de estímulos principales o de volumen que no conviene recortar automáticamente.':'No ha sido necesario reducir volumen complementario.'};
  }
  // Evitar micro-sesiones Z2 de 15–30 min creadas por el reparto residual:
  // no aportan un estímulo útil y generan planes fragmentados. El tiempo queda
  // como margen de recuperación en vez de forzar una sesión testimonial.
  days.forEach(d=>{
   if(d.session?.priority==='volumen'&&Number(d.session.hours)<.75)d.session=null;
   if(d.secondarySession?.priority==='volumen'&&Number(d.secondarySession.hours)<.75)d.secondarySession=null;
  });
  // REGLAS DURAS: (1) fuerza separada al menos 48 h de la anterior, también respecto al ciclo previo; (2) ninguna sesión de bici independiente de menos de 45 min.
  {const hasS=d=>[d.session,d.secondarySession].some(s=>s&&s.priority==='fuerza'&&Number(s.hours)>0);
   let lastS=priorLinked?((priorCycle.weeks||[]).flatMap(x=>x.days||[]).filter(hasS).map(d=>d.date).sort().pop()||null):null;
   cycle.forEach(x=>x.days.forEach(d=>{if(hasS(d)&&(!lastS||d.date>lastS))lastS=d.date}));
   days.slice().sort((a,b)=>a.date.localeCompare(b.date)).forEach(d=>{
    if(!hasS(d))return;
    if(lastS&&daysBetween(lastS,d.date)<2){if(d.session?.priority==='fuerza'){d.session=d.secondarySession||null;d.secondarySession=null}else d.secondarySession=null}
    else lastS=d.date;
   });
   const bikeP=['fondo','calidad','calidad2','volumen','recuperacion'];
   days.forEach(d=>{
    if(d.session&&bikeP.includes(d.session.priority)&&d.session.hours>0&&d.session.hours<.75&&!d.secondarySession)d.session=null;
    if(d.secondarySession&&bikeP.includes(d.secondarySession.priority)&&d.secondarySession.hours>0&&d.secondarySession.hours<.75)d.secondarySession=null;
    if(!d.session&&d.secondarySession){d.session=d.secondarySession;d.secondarySession=null}
   });
  }
  if(w===3&&ftpNeed.need&&!ftpCheckPlaced&&!sinQ&&['general','development','specific'].includes(phaseInfo.gk)&&ready.level!=='caution'&&days.some(d=>d.eventInfo))ftpNoSlot=true;
  if(w===3&&ftpNeed.need&&!ftpCheckPlaced&&!sinQ&&['general','development','specific'].includes(phaseInfo.gk)&&ready.level!=='caution'&&!days.some(d=>d.eventInfo)){
   const dtgF=phaseInfo.focusBlock?daysBetween(days[0].date,phaseInfo.focusBlock.start):999;
   if(dtgF>28){
    const longIdx=days.filter(d=>d.session?.priority==='fondo').map(d=>d.index);
    const vacioT=d=>!d.eventInfo&&!d.secondarySession&&!(d.session&&Number(d.session.hours)>0); // v242: también un día vacío (si queda otro libre) o con un rodaje corto
    const cands=days.filter(d=>!noQ(d)&&!noTest(d)&&!bp.noPrime(d.date)&&!bp.map.has(d.date)&&!d.secondarySession&&!d.entre&&!d.eventInfo&&d.cap>=1.25&&(vacioT(d)?days.some(y=>y!==d&&vacioT(y)):d.session.priority==='volumen')).map(d=>{
     const gapL=longIdx.length?Math.min(...longIdx.map(i=>Math.abs(i-d.index))):7,prev=days[d.index-1],next=days[d.index+1];
     const prevHard=!!(prev&&prev.session&&['fondo','calidad','calidad2','fuerza'].includes(prev.session.priority)&&Number(prev.session.hours)>0),nextLong=!!(next&&next.session&&next.session.priority==='fondo');
     const junta=nextLong||tiene(d.index?prev:vecino(plus(d.date,-1)),['fondo'])||tiene(next,DURAS);
     const sucio=d.postNight||tiene(d.index?prev:vecino(plus(d.date,-1)),DURAS);
     const corto=!d.session||Number(d.session.hours||0)<1.25,trasAct=!!(prev&&prev.session&&(prev.session.sweetPrime||prev.session.profilePrime));
     return{d,sucio,junta,corto,oldTss:Number(d.session&&d.session.estimatedTss)||0,score:(trasAct?-8:0)+Math.min(gapL,3)*10-(prevHard?(prev.session.priority==='fuerza'?8:15):0)-(nextLong?25:0)-Math.abs(d.index-3)-(d.index>=6?20:d.index===0?20:d.index===1?10:0)};
    }).sort((a,b)=>a.sucio-b.sucio||a.junta-b.junta||a.corto-b.corto||b.score-a.score);
    if(cands.length){
     const d=cands[0].d,h=Math.min(1.5,Math.floor(Math.min(d.cap,Math.max(1.25,Number(d.session&&d.session.hours)||0))*4)/4);
     d.session={type:'Test de FTP 20 min',hours:h,zone:'Z5',objective:'Test de 20 min para actualizar el FTP ('+ftpNeed.reason+'). Se hace en la semana de descarga, con piernas frescas: sin calidad en las 48 h previas y, si el día anterior hay fuerza, ligera. FTP = potencia media de los 20 min × 0,95.',priority:'test',estimatedTss:60};
     ftpCheckPlaced={date:d.date,reason:ftpNeed.reason};
     {const need=Math.max(0,(60-(cands[0].oldTss||0))/43.6);let q0=Math.floor(need*4)/4;
      const vs=days.filter(x=>x!==d&&x.session&&x.session.priority==='volumen'&&Number(x.session.hours)>1).sort((a,b)=>b.session.hours-a.session.hours);
      for(const x of vs){if(q0<.25)break;const q=Math.floor(Math.min(q0,x.session.hours-1)*4)/4;if(q<.25)continue;x.session.hours=Math.round((x.session.hours-q)*4)/4;x.session.estimatedTss=x.session.hours*.66*.66*100;q0-=q}}
    }else ftpNoSlot=true;
   }
  }
  // v185: test de durabilidad (solo descarga y con la casilla marcada)
  let dur5Res=null;
  if(w===3&&form.dur5&&!sinQ){
   dur5Res=dur5Place({days,prev:cycle.flatMap(x=>x.days||[]),form,phaseInfo,ready,ftpNeed,noQ,noTest,bp,eventByDate,cycles:[state.previousCycle,state.generated].filter(Boolean),acts:(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act))?UP.cal.act:[]});
  }
  // víspera del ciclo que puede arrancar con un bloque: rodaje de 1,5 h como máximo
  days.forEach(d=>{const x=d.session;if(d.date===bp.eve&&x&&['fondo','volumen'].includes(x.priority)&&x.hours>1.5){x.hours=1.5;x.type='Rodaje Z2 suave (víspera de posible bloque)';x.objective='Rodaje cómodo y corto: el ciclo siguiente puede empezar con días encadenados.';x.estimatedTss=blkTss(x,phaseInfo.gk)}});
  if(!resv.length)blkOne(days,long,bp,blkT0,phaseInfo.gk); // v183: objetivo de una etapa
  const blkInfo=blkApply(days,resv,bp,blkT0,phaseInfo.gk);
  if(nueva)diaLibre(days,phaseInfo.gk);
  if(nueva&&noSube&&!vuelta)recorta(days,noSube.h-days.reduce((q,d)=>q+(d.eventInfo&&d.eventInfo.competitionPriority!=='A'?Number(d.eventInfo.durationHours)||0:0),0),phaseInfo.gk);
  // v225: la puesta a punto llega a su objetivo de horas solo con Z2 y sin usar los dos días previos
  if(refT&&ready.level!=='caution'&&ready.level!=='watch'){
   const ini=phaseInfo.focusBlock.start,vale=d=>!d.eventInfo&&d.cap>0&&daysBetween(d.date,ini)>=3;
   const bici=()=>days.filter(vale).reduce((n,d)=>n+[d.session,d.secondarySession].reduce((m,x)=>m+(x&&x.priority!=='fuerza'?Number(x.hours)||0:0),0),0);
   const meta=targetHours-(days.some(d=>daysBetween(d.date,ini)===1)?.5:0),z2=h=>({type:'Resistencia aeróbica',hours:h,zone:'Z2',objective:'Z2 suave para completar el volumen de la puesta a punto, sin intensidad.',priority:'volumen',estimatedTss:h*.66*.66*100});
   for(let g=0;g<80&&bici()<meta-.12;g++){
    const libre=days.find(d=>vale(d)&&!(Number(d.session?.hours)>0)&&!(Number(d.secondarySession?.hours)>0)&&d.cap>=1);
    if(libre&&days.filter(d=>vale(d)&&![d.session,d.secondarySession].some(x=>x&&x.hours>0)).length>1){libre.session=z2(1);continue}
    const s=days.filter(d=>vale(d)&&d.session&&['volumen','fondo'].includes(d.session.priority)&&d.session.hours+.25<=Math.min(d.cap,2.5)).sort((x,y)=>x.session.hours-y.session.hours)[0];
    if(!s)break;s.session.hours+=.25;s.session.estimatedTss=s.session.hours*.66*.66*100}
  }
  days.forEach(d=>{if(d.session&&d.session.hours>0&&d.session.priority!=='event')d.session.steps=buildSessionSteps(d.session,phaseInfo.gk);if(d.secondarySession&&d.secondarySession.hours>0&&d.secondarySession.priority!=='event')d.secondarySession.steps=buildSessionSteps(d.secondarySession,phaseInfo.gk)});
  days.forEach(d=>[d.session,d.secondarySession].forEach(fixTssFromSteps));
  days.forEach(d=>{if(d.eventInfo)d.session=eventSession(d.eventInfo);else if(!d.session)d.session={type:d.postNight?'Recuperación post-nocturna opcional':d.code==='D'?'Descanso deportivo programado':'Descanso',hours:0,zone:'—',objective:d.postNight?'Día posterior a turno nocturno: jornada entrenable hasta las horas disponibles; evitar Sweet Spot y cualquier intensidad superior.':d.code==='D'?'Día libre de trabajo; el descanso deportivo lo decide la planificación':'Descanso para asimilar la carga',priority:d.postNight?'recuperacion':'descanso',estimatedTss:0}});
  const estimatedTss=days.reduce((a,d)=>a+(d.session?.priority==='event'?0:(d.session?.estimatedTss||0))+(d.secondarySession?.priority==='event'?0:(d.secondarySession?.estimatedTss||0)),0),plannedHours=days.reduce((a,d)=>a+(d.session?.priority==='event'?0:(d.session?.hours||0))+(d.secondarySession?.priority==='event'?0:(d.secondarySession?.hours||0)),0);
  const strengthPlanned=days.filter(d=>d.session?.priority==='fuerza'||d.secondarySession?.priority==='fuerza').length;
  const plannedSessions=days.reduce((a,d)=>a+(d.session?.priority!=='event'&&d.session?.hours>0?1:0)+(d.secondarySession?.priority!=='event'&&d.secondarySession?.hours>0?1:0),0);
  targetHours=blkH0;
  if(vuelta&&w===0)posA={ref:refA};
  cycle.push({...(debeQ?{debeQ:true}:{}),...(q2Sin?{q2Avisos:[q2Sin]}:{}),...(pA?{postA:pA}:{}),...(blkInfo?{bloque:blkInfo}:{}),...(w===0&&bp.avisos.length?{blkAvisos:bp.avisos}:{}),week:w+1,name:(w===3&&['recovery','transition','final','competition','taper'].includes(phaseInfo.key)?'Semana 4':weekNames[w]),phase:phaseInfo.key,phaseLabel:phaseInfo.label,phaseSub:phaseInfo.sub||null,phaseReason:phaseInfo.reason+(pA&&pA.escalon?' Escalón de vuelta: primera semana de carga tras '+pA.nombre+', con menos horas y sin calidad.':pA&&pA.sinQ&&phaseInfo.key==='maintenance'?' Sin calidad hasta pasar la primera descarga tras '+pA.nombre+'.':''),phaseDescription:phaseInfo.description,days,targetMode:phaseInfo.gk==='competition'?'external':phaseInfo.gk==='recovery'?'ceiling':'target',targetTss,estimatedTss,gapTss:targetTss-estimatedTss,targetHours,plannedHours,gapHours:targetHours-plannedHours,plannedSessions,strengthTarget,strengthPlanned,strengthShortfall:Math.max(0,strengthTarget-strengthPlanned),strengthAdjusted,doubleSessionApplied,longRideCap:weekLongRideCap,demandProfile:phaseInfo.demandProfile?.profile||'generic',tssCalibration,deload:deloadPrime?{provisional:true,depth:hourFactors[3],prime:deloadPrime}:null,tssCal:TSS_CAL,targetTssReal:targetTss/TSS_CAL});
  if(dur5Res){const W=cycle[cycle.length-1];W.dur5Avisos=[dur5Texto(dur5Res)];W.dur5Res={ok:dur5Res.ok,motivo:dur5Res.motivo||null};if(dur5Res.ok&&W.deload)W.deload.prime=null}
 }
 // v222: la referencia que se muestra es la de la semana 1 con la progresión
 if(progBase){baseTss=progBase.tss;baseHours=progBase.hours;baseSource='progresion'}
 // v225: si el ciclo arranca en la vuelta tras una A, la referencia que se muestra es la previa a la puesta a punto
 if(posA){baseTss=posA.ref.tss;baseHours=posA.ref.h;baseSource='previaA';progression='Vuelta tras '+posA.ref.nombre}
 // v184 (P2): segunda calidad de alta montaña en desarrollo, en lugar de un rodaje Z2.
  {const q2av=q2Apply(cycle,{form,goal,ready,eventByDate,bp,priorCycle,recent:r});if(q2av.length&&cycle[0])cycle[0].q2Avisos=q2av.concat(cycle[0].q2Avisos||[])}
  // FASE 43: los eventos son metadatos externos, nunca entrenamientos estructurados.
 const bAdjust=[];
 const allDays=cycle.flatMap(w=>w.days||[]).sort((a,b)=>a.date.localeCompare(b.date));
 const dayAt=date=>allDays.find(d=>d.date===date);
 Object.entries(eventByDate).forEach(([date,event])=>{
  const d=dayAt(date);if(!d)return;
  d.secondarySession=null;
  d.session=eventSession(event);
  const previous=dayAt(plus(date,-1)),twoBefore=dayAt(plus(date,-2));
  // v45: C = entrenamiento competitivo (sin ajustes). B = solo regla suave el día anterior. Solo A recibe protección completa.
  if(event.competitionPriority==='C')return;
  if(event.competitionPriority==='B'){
   if(previous&&!previous.eventInfo){
    ['session','secondarySession'].forEach(k=>{const x=previous[k];
     if(x&&['calidad','calidad2','fondo'].includes(x.priority)&&Number(x.hours)>0){
      const h=Math.min(Number(x.hours),1),was=x.type;
      if(h>=.75){const ns={type:'Rodaje suave previo a competición B',hours:h,zone:'Z1–Z2',objective:'Día anterior a una competición B: no se programa calidad ni fondo largo. Rodaje cómodo y corto.',priority:'volumen',estimatedTss:h*.6*.6*100};ns.steps=buildSessionSteps(ns,'general');previous[k]=ns}else previous[k]=null;
      bAdjust.push('Día previo a '+(event.competitionName||'competición B')+' (B, '+date+'): «'+was+'» sustituida por un rodaje suave; regla de protección mínima, sin taper ni descarga.');
     }});
    if(!previous.session&&previous.secondarySession){previous.session=previous.secondarySession;previous.secondarySession=null}
   }
   return;
  }
  if(previous&&!previous.eventInfo){
   previous.secondarySession=null;
   if(ready.level==='normal'&&!previous.postNight&&!previous.entre&&Number(previous.cap)>=.5){const mu=!!event.format?.includes('multi');previous.session={type:'Activación precompetición',hours:Math.min(.5,Number(previous.cap)),zone:'Z1–Z2',objective:mu?'Víspera de la primera etapa: rodaje de 30 min muy suave con 3 aperturas de 20–30 s a ritmo de etapa (Z3), con recuperación completa entre ellas. Terminar fresco; si hay fatiga o poco tiempo, déjalo en descanso.':'Activación opcional muy breve antes de competir; terminar fresco. Sin intervalos ni objetivo de carga.',priority:'recuperacion',estimatedTss:mu?20:12,steps:[]}}
   else previous.session={type:'Descanso precompetición',hours:0,zone:'Descanso',objective:'Descanso para llegar recuperado a la competición.',priority:'descanso',estimatedTss:0,steps:[]};
  }
  if(twoBefore&&!twoBefore.eventInfo){
   [twoBefore.session,twoBefore.secondarySession].forEach(x=>{if(x&&['calidad','calidad2','fondo','fuerza'].includes(x.priority))twoBefore.session=null;});
   twoBefore.secondarySession=null;
   if(!twoBefore.session||Number(twoBefore.session.hours)>.75||['calidad','calidad2','fondo','fuerza'].includes(twoBefore.session.priority)){const easyCap=Math.min(.75,Math.max(0,Number(twoBefore.cap)||0));twoBefore.session=event.format?.includes('multi')?{type:'Descanso precompetición',hours:0,zone:'Descanso',objective:'Descanso previo al inicio de una competición por etapas.',priority:'descanso',estimatedTss:0,steps:[]}:easyCap>=.75&&!twoBefore.postNight?{type:'Rodaje suave precompetición',hours:easyCap,zone:'Z1–Z2',objective:'Rodaje corto y cómodo dos días antes de competir; sin intensidad ni fatiga residual.',priority:'recuperacion',estimatedTss:18,steps:[]}:{type:'Descanso precompetición',hours:0,zone:'Descanso',objective:'Descanso para llegar recuperado a la competición.',priority:'descanso',estimatedTss:0,steps:[]};}
  }
  const after=dayAt(plus(event.date,1));
  if(after&&!after.eventInfo){after.secondarySession=null;after.session={type:'Descanso postcompetición',hours:0,zone:'Descanso',objective:'Día de recuperación tras la competición. Valorar sensaciones antes de reanudar el entrenamiento.',priority:'descanso',estimatedTss:0,steps:[]};}
 });
 // Tras la última etapa: un día completo de descanso y, si la recuperación y disponibilidad lo permiten, una jornada regenerativa muy suave.
 const finalByCompetition=new Map();
 Object.entries(eventByDate).forEach(([date,event])=>{if(event.competitionPriority!=='A')return;const key=event.competitionId||date,old=finalByCompetition.get(key);if(!old||date>old.date)finalByCompetition.set(key,{date,event});});
 finalByCompetition.forEach(({date,event})=>{
  const gentle=dayAt(plus(date,2));
  if(gentle&&!gentle.eventInfo){
   gentle.secondarySession=null;const h=Math.min(.75,Math.max(0,Number(gentle.cap)||0));
   gentle.session=ready.level==='normal'&&!gentle.postNight&&h>=.75?{type:'Rodaje regenerativo postcompetición',hours:h,zone:'Z1',objective:'Recuperación muy suave 48 h después de la última etapa. Si persiste fatiga, sustituir por descanso.',priority:'recuperacion',estimatedTss:18,steps:[]}:{type:'Descanso postcompetición',hours:0,zone:'Descanso',objective:'Prolongar la recuperación tras la competición por fatiga, turno nocturno o falta de disponibilidad.',priority:'descanso',estimatedTss:0,steps:[]};
  }
  // A las 72 h no se vuelve automáticamente a Z2: se mantiene una tercera jornada
  // de recuperación ligera y opcional; la carga normal se retoma progresivamente después.
  const day72=dayAt(plus(date,3));
  if(day72&&!day72.eventInfo){
   day72.secondarySession=null;const h=Math.min(.75,Math.max(0,Number(day72.cap)||0));
   const easy=ready.level==='normal'&&!day72.postNight&&h>=.5;
   day72.session=easy?{type:'Recuperación postcompetición opcional',hours:h,zone:'Z1',objective:'Tercera jornada tras la última etapa: solo recuperación muy suave si las sensaciones son buenas. Si persiste fatiga, elegir descanso.',priority:'recuperacion',estimatedTss:12,steps:[]}:{type:'Descanso postcompetición',hours:0,zone:'Descanso',objective:'Mantener recuperación tras la competición; no reanudar todavía el volumen normal por calendario.',priority:'descanso',estimatedTss:0,steps:[]};
  }
 });
 // Continuidad entre ciclos: si el nuevo bloque comienza durante las 48 h posteriores
 // a una competición que terminó antes de su fecha inicial, la recuperación se reserva igualmente.
 const transitionRecovery=[];
 planningBlocks.filter(b=>isA(b)&&b.end<form.start&&daysBetween(b.end,form.start)<=2).forEach(b=>{
  const restDate=plus(b.end,1),recoveryDate=plus(b.end,2),restDay=dayAt(restDate),recoveryDay=dayAt(recoveryDate);
  if(restDay&&!restDay.eventInfo){restDay.secondarySession=null;restDay.session={type:'Descanso postcompetición',hours:0,zone:'Descanso',objective:'Día completo de descanso tras la última jornada de '+b.name+'. La recuperación tiene prioridad aunque el ciclo nuevo comience hoy.',priority:'descanso',estimatedTss:0,steps:[]};transitionRecovery.push({date:restDate,type:'rest',competition:b.name});}
  if(recoveryDay&&!recoveryDay.eventInfo){recoveryDay.secondarySession=null;const h=Math.min(.75,Math.max(0,Number(recoveryDay.cap)||0));const easy=ready.level==='normal'&&!recoveryDay.postNight&&h>=.75;recoveryDay.session=easy?{type:'Rodaje regenerativo postcompetición',hours:h,zone:'Z1',objective:'Recuperación muy suave 48 h después de la última jornada de '+b.name+'. Si persiste fatiga, sustituir por descanso.',priority:'recuperacion',estimatedTss:18,steps:[]}:{type:'Descanso postcompetición',hours:0,zone:'Descanso',objective:'Prolongar la recuperación tras '+b.name+' por fatiga, turno nocturno o falta de disponibilidad.',priority:'descanso',estimatedTss:0,steps:[]};transitionRecovery.push({date:recoveryDate,type:easy?'easy':'rest',competition:b.name});}
 });
 // v222: víspera de una prueba C sin calidad. Si cabe antes en la misma semana (48 h entre calidades), se adelanta intercambiándola; si no, Z2. Sin puesta a punto ni descarga.
 const cAdj=vispCAplicar(cycle,{normal:ready.level==='normal',form,eventByDate,bp,planningBlocks,prev:[state.previousCycle,state.generated].filter(x=>x&&x.end&&x.end<form.start).flatMap(c=>(c.weeks||[]).flatMap(w=>w.days||[]))});
 // Etiquetas semanales derivadas de las fases realmente presentes en cada fecha.
 cycle.forEach(w=>{
  const ev=(w.days||[]).filter(d=>d.eventInfo&&d.eventInfo.competitionPriority==='A'),post=(w.days||[]).some(d=>String(d.session?.type||'').includes('postcompetición')||String(d.session?.type||'').includes('postcompeticion'));
  const pre=ev.length&&(w.days||[]).some(d=>d.date<ev[0].date&&['recuperacion','fondo','calidad','calidad2'].includes(d.session?.priority));
  if(ev.length&&post)w.phaseLabel='Competición y recuperación';
  else if(ev.length&&pre)w.phaseLabel='Puesta a punto y competición';
  else if(ev.length)w.phaseLabel='Competición';
 });
 // v46: las semanas de transición no se presentan como «regenerativas» de una recuperación ordinaria.
 cycle.forEach(w=>{if(w.phase==='final')(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(x&&x.priority==='fuerza'&&!/opcional/i.test(x.objective||''))x.objective=(x.objective||'')+' Opcional en el cierre de temporada: sustitúyela por descanso si hay fatiga o poco tiempo.'}))});
 cycle.forEach(w=>{if(w.phase==='transition'||w.phase==='final')(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(x&&(x.type==='Rodaje regenerativo'||(w.phase==='final'&&['volumen','fondo'].includes(x.priority)&&/Resistencia aeróbica|Rodaje|Salida larga/.test(x.type)))){x.type=w.phase==='final'?'Actividad libre y suave':'Rodaje suave de transición';x.objective=w.phase==='final'?'Transición final: actividad cómoda y libre, sin objetivo de carga; asimilar la temporada.':'Transición posterior al objetivo: reanudar la regularidad con esfuerzo cómodo; sin intensidad hasta recuperar la carga habitual.'}}))});
 // v225: en la recuperación tras una A ningún rodaje pasa de 2 h.
 cycle.forEach(w=>{if(w.phase==='recovery'&&w.postA)(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(x&&x.priority!=='fuerza'&&x.priority!=='event'&&Number(x.hours)>2){const k=2/x.hours;x.hours=2;if(x.estimatedTss)x.estimatedTss=Math.round(x.estimatedTss*k)}}))});
 /* v240: nunca dos salidas de 3,5 h o más seguidas, también entre semanas y ciclos, salvo los bloques previstos. Cede el rodaje antes que la salida larga. */
 {const bici=d=>[d.session,d.secondarySession].filter(x=>x&&x.priority!=='fuerza'&&x.priority!=='event'&&Number(x.hours)>0);
  const horas=d=>bici(d).reduce((a,x)=>a+Number(x.hours),0),bloque=d=>!!d.eventInfo||bici(d).some(x=>x.blk||/encadenado/i.test(String(x.type||'')));
  const nuevos=cycle.flatMap(w=>w.days.map(d=>({d,w}))),ant=semPrev.flatMap(w=>w.days).filter(d=>d.date===plus(form.start,-1)).pop();
  for(let i=ant?0:1;i<nuevos.length;i++){const a=i?nuevos[i-1]:{d:ant},b=nuevos[i];
   if(horas(a.d)<3.5||horas(b.d)<3.5||bloque(a.d)||bloque(b.d))continue;
   const largo=n=>bici(n.d).some(x=>x.priority==='fondo'),t=a.w&&largo(b)&&!largo(a)?a:b;
   const x=bici(t.d).sort((p,q)=>q.hours-p.hours)[0],h=Math.max(.75,Math.floor((x.hours-(horas(t.d)-3.25))*4)/4);
   x.hours=h;const gk=gkOf(t.w.phase);x.steps=buildSessionSteps(x,gk);fixTssFromSteps(x)}}
 cycle.forEach(w=>{if(!w.debeQ)return;const q=w.days.some(d=>[d.session,d.secondarySession].some(x=>x&&['calidad','calidad2','test'].includes(x.priority)));
  if(!q)w.nocheAvisos=['Sin calidad la semana del '+dateLabel(w.days[0].date)+': ningún día posible (entre dos noches, pruebas, bloques o sin horas). No se compensa.']});
 cycle.forEach(w=>{delete w.debeQ});
 // Recalcular métricas semanales después de los ajustes de competición y taper.
 cycle.forEach(w=>{
  w.estimatedTss=(w.days||[]).reduce((a,d)=>a+(d.session?.priority==='event'?0:Number(d.session?.estimatedTss)||0)+(d.secondarySession?.priority==='event'?0:Number(d.secondarySession?.estimatedTss)||0),0);
  w.plannedHours=(w.days||[]).reduce((a,d)=>a+(d.session?.priority==='event'?0:Number(d.session?.hours)||0)+(d.secondarySession?.priority==='event'?0:Number(d.secondarySession?.hours)||0),0);
  w.plannedSessions=(w.days||[]).reduce((a,d)=>a+(d.session&&d.session.priority!=='event'&&Number(d.session.hours)>0?1:0)+(d.secondarySession&&d.secondarySession.priority!=='event'&&Number(d.secondarySession.hours)>0?1:0),0);
  if((w.phase==='transition'||w.phase==='final'||(w.phase==='recovery'&&w.postA))&&w.targetTss>0&&w.estimatedTss>0&&w.estimatedTss<w.targetTss){w.targetTssHabitual=w.targetTss;w.targetTss=w.estimatedTss;w.targetTssReal=w.targetTss/TSS_CAL} // v74
  w.gapTss=(Number(w.targetTss)||0)-w.estimatedTss;w.gapHours=(Number(w.targetHours)||0)-w.plannedHours;
  w.trainingTssEstimated=w.estimatedTss;
  w.eventDates=(w.days||[]).filter(d=>d.eventInfo).map(d=>d.date);
  w.eventTssPending=w.eventDates.length>0;
 });
 // v227: límites de la vuelta y, encima, los topes de la v226 si la rampa está aceptada (mandan los más bajos)
 let paronAp=null,paronInfo=null;
 if(PV){
  const limitado=paronLimites(cycle,PV,form.start);
  if(PV.ep&&window.AFFPARON.finDe(PV.ep)>=form.start){const c={start:form.start,end:plus(form.start,27),weeks:cycle};
   try{window.AFFPARON.aplica(c,PV.ep,localISO());paronAp=c.paronAp;paronLimites(cycle,PV,form.start)}catch(e){console.error('Carga de partida · vuelta',e)}}
  const e=curProfile.effective||{},hoy=e.tss!=null?{h:e.hours,tss:e.tss}:{h:curProfile.recent.weeklyHours,tss:curProfile.baseline};
  const pre=PV.pre.effective||{};
  paronInfo={rangos:PV.rangos,desde:PV.desde,ultimo:PV.ultimo,hasta:PV.hasta,dias:PV.dias,causa:PV.causa,f:PV.f,sinSubida:PV.sinSubida,previa:PV.ref,antes:{h:pre.tss!=null?pre.hours:PV.pre.recent.weeklyHours,tss:pre.tss!=null?pre.tss:PV.pre.baseline},actual:hoy,limitado};
 }else if(PV0&&PV0.sinDatos)paronInfo={desde:PV0.desde,sinDatos:true};

 const flags=[];
 if(PV)flags.push('Referencia de partida tras el parón: lo que habría calculado el día antes de parar ('+fmtP(paronInfo.antes.tss,0)+' TSS/sem y '+fmtP(paronInfo.antes.h,1)+' h/sem) al '+Math.round(PV.f*100)+' %'+(PV.sinSubida?', sin subir horas respecto a antes del parón':'')+'. La semana 1 mantiene su proporción con la 3, ninguna sube más de un 30 % sobre la anterior y la descarga no pasa del 70 % de la semana 3.');
 if(paronInfo&&paronInfo.sinDatos)flags.push('Ha habido un parón, pero no hay datos suficientes anteriores a él: la referencia de partida es la actual.');
 if(focusDemand.distanceKm!=null||focusDemand.elevationM!=null||focusDemand.totalHours!=null){
  const demandText=[focusDemand.distanceKm!=null?Math.round(focusDemand.distanceKm)+' km':null,focusDemand.elevationM!=null?Math.round(focusDemand.elevationM)+' m de desnivel':null,focusDemand.totalHours!=null?fmtP(focusDemand.totalHours,1)+' h registradas':null].filter(Boolean).join(' · ');
  if(focusDemand.demandOrder&&focusDemand.demandOrder.length)flags.push('Prioridades del perfil del objetivo (de más a menos): '+focusDemand.demandOrder.join(' › ')+'.');
  flags.push('Demandas registradas del objetivo: '+demandText+'. La progresión de fondo se limita por tu historial real; no se presupone que este ciclo complete por sí solo la preparación para la duración total de la prueba.');
 }
 {const fl={
  'montana':'Seguimiento del perfil montaña: W/kg (FTP y peso) como indicador; no se prescribe como sesión.',
  'alta-montana':'Seguimiento del perfil alta montaña: durabilidad (bloque final de la salida larga en desarrollo) y eficiencia (EF en salidas Z2) en el panel Durabilidad y EF; no hay sesión específica para la eficiencia energética.',
  'rompepiernas':'Perfil rompepiernas: la recuperación entre esfuerzos baja cada semana dentro del bloque (micro-intervalos en desarrollo, cambios de ritmo en específica).',
  'llano':'Perfil llano: en desarrollo, la segunda calidad es fuerza-resistencia a baja cadencia (resistencia muscular, tercera prioridad).'}[focusDemand.profile];if(fl)flags.push(fl)}
 if(focusDemand.totalHours>=6&&longestObserved!=null&&longestObserved<focusDemand.totalHours*.5)flags.push('La duración registrada de la competición supera ampliamente tu salida más larga reciente ('+fmtP(longestObserved,1)+' h). Se mantiene una progresión prudente; hará falta desarrollar la resistencia en ciclos sucesivos, sin saltos bruscos.');
 if(baseSource==='14d')flags.push('Referencia de partida: '+fmtP(baseTss,0)+' TSS/sem y '+fmtP(baseHours,1)+' h/sem, ponderando tus últimos 14 días ('+fmtP(profile.last14.weeklyTss,0)+' TSS/sem, '+(eff.stable?'semanas parecidas':'semanas dispares')+') con los 28 días ('+fmtP(r.weeklyTss,0)+'). Puedes fijar otra referencia a mano en la configuración del ciclo.');
 if(baseSource==='progresion')flags.push(progTexto(prog));
 if(noSube)flags.push('Recuperación en precaución o comprometida: la bici de cada semana no pasa de '+fmtP(noSube.h,1)+' h, la media real del ciclo anterior.');
 cAdj.forEach(t=>flags.push(t));
 if(baseSource==='previaA'){const R=posA.ref;flags.push('Referencia de partida: '+fmtP(R.h,1)+' h/sem de bici, más la fuerza: media de las 3 semanas más altas de las 4 anteriores a la puesta a punto de '+R.nombre+' ('+R.semanas.map(dateLabel).join(', ')+')'+(R.capado?', limitada por el techo del volumen tolerado (la media era '+fmtP(R.media,1)+' h)':'')+'.')}
 if(baseSource==='cicloPrevio'){const bc=baseCiclo;flags.push('Referencia de partida: '+fmtP(baseTss,0)+' TSS/sem y '+fmtP(baseHours,1)+' h/sem, media real de '+(bc.usedWeeks?'las semanas '+bc.usedWeeks.join(' y ')+' del ciclo anterior, sin la semana con prueba B/C (':'las semanas 1–3 del ciclo anterior (')+(bc.usedWeeks?bc.usedWeeks.map(n=>bc.weeks[n-1]):bc.weeks.slice(0,3)).map(x=>fmtP(x.tss,0)).join(' · ')+' TSS; semana 4: '+fmtP(bc.weeks[3].tss,0)+'), no la ventana de 14+28 días ('+fmtP(profile.effective.tss,0)+' TSS/sem), que arrastraba la semana de descarga. Tope: '+(bc.usedWeeks?'la última semana sin prueba':'la semana 3 real')+', CTL×7×1,05 y +25 % sobre la ventana. Cumplimiento del ciclo anterior: '+fmtP(bc.adherence*100,0)+' %.')}
 else if(baseSource!=='progresion'&&baseSource!=='previaA'&&baseCiclo&&baseCiclo.meanTss!=null&&!/ya es igual o mayor/.test(baseCiclo.motivo))flags.push('Referencia de partida: se mantiene la ventana de 14+28 días; no se usa la media real del ciclo anterior ('+fmtP(baseCiclo.meanTss,0)+' TSS/sem) porque '+baseCiclo.motivo+'.');
 if(baseSource==='manual')flags.push('Referencia de partida fijada a mano: '+fmtP(baseTss,0)+' TSS/sem y '+fmtP(baseHours,1)+' h/sem (TSS reales de Intervals.icu).');
 if(baseSource==='28d'&&profile.effective&&profile.effective.ok)flags.push('Referencia de partida: se mantiene la de 28 días ('+fmtP(baseTss,0)+' TSS/sem) porque la recuperación está comprometida.');
 if(cycle.some(x=>x.phase==='transition'||x.phase==='final'))flags.push('Transición y cierre de temporada: el TSS objetivo se calcula desde las horas de actividad suave en Z2 (más la fuerza), no desde tu semana habitual con calidad; por eso queda por debajo del porcentaje de tu referencia aplicado a las horas.');
 if(ready.level==='caution')flags.push('Recuperación comprometida: este ciclo no programa calidad, la salida larga no progresa (≤ 90 % de tu más larga reciente) y el Z2 se recorta hasta el techo de TSS. Cuando el sueño, el HRV y la FC en reposo vuelvan a la normalidad, regenera el ciclo para reintroducir la calidad.');
 if(releaseNote)flags.push('Progresión ampliada: recuperación favorable (TSB '+fmtP(releaseNote.tsb,0)+', sin señales adversas) y carga reciente sostenida. El objetivo de la semana 3 queda en +'+fmtP((Math.max(0,cycle[2]?.targetTssReal||0)/baseTss-1)*100,0)+' % de TSS y +'+fmtP(((cycle[2]?.targetHours||0)/baseHours-1)*100,0)+' % de horas sobre la referencia (techo de partida: CTL×7×1,08). Si el sueño o el HRV empeoran, se vuelve a frenar.');
 if(cycle.some(wk=>wk.phase==='development'&&(wk.days||[]).some(d=>[d.session,d.secondarySession].some(s=>s&&s.type==='Segundo día largo encadenado'))))flags.push('Jornadas encadenadas desde Desarrollo: segundo día de Z2 (≈ 60 % de la salida larga, sin Paso) para ir acostumbrando el cuerpo a días seguidos antes de la fase específica.');
 if(cycle.some(wk=>wk.phaseSub))flags.push('Fase base afinada: '+[...new Set(cycle.filter(wk=>wk.phaseSub).map(wk=>wk.phaseSub==='base1'?'base aeróbica (SS con techo 2 × 30 min)':'base tempo (SS hasta 2 × 35 / 3 × 25 min)'))].join(' → ')+'.');
 if(ftpCheckPlaced)flags.push('Test de FTP programado el '+ftpCheckPlaced.date+' (semana de descarga): '+ftpCheckPlaced.reason+'. Regístralo en Registro de FTP con la potencia media de los 20 min; el planificador usa el nuevo FTP en el ciclo siguiente.');
 else if(ftpNeed.need&&ftpNoSlot)flags.push('Conviene un test de FTP ('+ftpNeed.reason+'), pero la semana de descarga de este ciclo no tiene un hueco adecuado (una prueba en la semana o menos de 48 h después de ella, o ningún día válido). Pasa a la siguiente descarga.');
 if(longestObserved!=null){const longs=cycle.map(wk=>Math.max(0,...(wk.days||[]).flatMap(d=>[d.session,d.secondarySession].filter(x=>x&&x.priority==='fondo'&&Number(x.hours)>0).map(x=>Number(x.hours)||0))));if(longs.some(x=>x>0))flags.push('Salida larga: '+longs.map(x=>fmtP(x,1)).join(' → ')+' h por semana, partiendo de tu salida más larga de los últimos 28 días ('+fmtP(longestObserved,1)+' h). La semana de carga solo sube si la anterior se completó; la descarga la baja, no la elimina.')}
 if(_doseAnchor)flags.push('Calidad anclada en tu última sesión equivalente: «'+_doseAnchor.name+'» ('+_doseAnchor.date+', '+_doseAnchor.sets+' × '+_doseAnchor.work+' min). El bloque avanza desde ahí, no desde una rejilla fija.');
 if(_doseLog.length){const f=_doseLog[0],e=_doseLog.find(x=>x.eq);flags.push('Dosis de calidad por nivel de zona: Z4 nivel '+f.L4+(f.ult?' (última sesión válida: '+f.ult.d+', '+f.ult.min+' min)':'')+'.'+(_doseLog.some(x=>x.rampa)?' Tope de rampa: la temporada tiene menos de 8 semanas y la dosis no sube dentro del ciclo.':'')+(_doseLog.some(x=>x.fallo)?' Una sesión seguida sin cumplir en el nivel actual: la dosis no sube hasta que salga válida.':'')+(e?' Semana 2 en Paso (Z3) por equilibrio: Z3 nivel '+e.L3+' frente a Z4 nivel '+e.L4+'.':''))}
 flags.push(tssScaleNote());
 if(!profile.trustworthy)flags.push('La cobertura de TSS es insuficiente: no se permite una progresión amplia basada en TSS.');
 if(!profile.hoursTrustworthy)flags.push('Hay pocos datos de duración: el objetivo de horas es provisional.');
 if(ready.level==='watch'||ready.level==='caution'||ready.level==='unknown')flags.push(ready.detail);
 if(acuteHigh&&ready.adverse>=1)flags.push('La carga de los últimos 7 días supera en más de un 30% tu media semanal reciente y coincide con señales desfavorables de recuperación: se reduce la carga propuesta.');
 else if(acuteHigh)flags.push('La carga de los últimos 7 días supera en más de un 30% tu media semanal reciente: el siguiente ciclo no aumentará TSS ni horas; se mantiene la carga para consolidar.');
 else if(acuteRatio==null)flags.push('No se activa el control de carga aguda porque la cobertura de TSS reciente no permite una comparación fiable.');
 if(longestObserved==null)flags.push('No hay una salida larga reciente identificable; se aplica un límite provisional de '+fmtP(longRideCap,1)+' h.');
 cycle.forEach(wk=>{const ss=wk.days.filter(d=>d.session?.priority==='fuerza'&&d.session.hours>0).sort((a,b)=>a.date.localeCompare(b.date));for(let i=1;i<ss.length;i++)if(daysBetween(ss[i-1].date,ss[i].date)<2)flags.push(`${wk.name}: no hay dos días completos entre las sesiones de fuerza; se ha priorizado la disponibilidad real.`)});
 if(ready.stale)flags.push('Datos de carga desactualizados: '+staleText(ready)+' Sincroniza Intervals y regenera el ciclo si quieres que se usen datos al día.');
 if(ready.tsb!=null&&ready.tsb< -20)flags.push('TSB muy negativo: revisar sensaciones y recuperación antes de ejecutar sesiones intensas; no se interpreta de forma aislada.');
 eventWarnings(planningBlocks,form.start,plus(form.start,27)).forEach(x=>flags.push(x));
 phaseWarn.forEach(x=>flags.push(x));
 learn.findings.forEach(f=>flags.push('Aprendizaje de ciclos anteriores: '+f.text));
 if(!learn.enough)flags.push('Aprendizaje de ciclos anteriores: '+learn.n+' de '+LEARN_MIN+' evaluaciones completas; sin evidencia suficiente, no se ajusta nada.');
 {const seen=new Set();postMetas.forEach(m=>{const k=m.blockId+'|'+m.stage;if(seen.has(k))return;seen.add(k);const blk=planningBlocks.find(b=>b.id===m.blockId),nm=blk?blk.name:'la competición A';
  flags.push((m.stage==='recovery'?'Recuperación posterior a ':'Transición posterior a ')+nm+': '+(m.provisional?'estimación provisional para semanas futuras. ':'')+(m.reasons.length?m.reasons.join('; ')+'. ':'')+(m.info.length?m.info.join('; ')+'. ':'')+(m.missing.length?'Datos que faltan: '+m.missing.join('; ')+'; se actúa con prudencia. ':'')+(m.needsConfirm?'Necesita tu confirmación en la hoja de ruta. ':'')+'La duración no es fija: se revalúa con tus datos reales.')});}
 bAdjust.forEach(x=>flags.push(x));
 {const hr=(profile.races7||[]).find(a=>profile.recent.weeklyTss>0&&numP(a.tss)>=.5*profile.recent.weeklyTss);if(hr)flags.push('Carrera reciente de carga alta ('+(hr.n||'actividad')+', '+hr.d+'): '+fmtP(hr.tss,0)+' TSS reales, al menos el 50% de tu media semanal. Se contabiliza en la carga aguda como cualquier otra actividad y puede moderar la progresión; no se programa una recuperación fija.')}
 cycle.forEach(w=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>pasosVacios(x,w.phase)))); // v289
 /* v223 · datos de partida para «Preparar» (solo salida) */
 const enFase=PROG.fases.includes(phaseForWeek(form,goal,0).key);
 const ultA=planningBlocks.filter(b=>isA(b)&&b.end<localISO()&&b.end>=getSeasonCfg().start&&daysBetween(b.end,localISO())<=POSTA.botonesHasta&&(getSeasonCfg().goalConfirm[b.id]||{}).raced!==false).sort((a,b)=>b.end.localeCompare(a.end))[0]||null;
 const partida={...(paronInfo?{paron:paronInfo}:{}),...(ultA?{posA:{id:ultA.id,nombre:ultA.name,etapa:postStage(ultA,localISO()).stage,pregunta:postStage(ultA,localISO()).pregunta}}:{}),...(posA?{previaA:{nombre:posA.ref.nombre,capado:posA.ref.capado}}:{}),fuente:baseSource,horas:baseHours,tss:baseTss,nivel:ready.level,enlazado:priorLinked,manual:useManT||useManH,
  prog:baseSource==='progresion'&&prog?{previa:prog.previa,horas:prog.horas,caso:prog.caso,g:prog.g,max:prog.max,tol:prog.tol,rec:PROG.rec,techo:PROG.techo}:null,
  noSube:noSube&&enFase&&!posA?{h:noSube.h}:null,
  motivo:baseCiclo&&!baseCiclo.applied?baseCiclo.motivo:''};
 return {partida,...(paronAp?{paronAp}:{}),vispera,engineVersion:ENGINE,learning:{n:learn.n,enough:learn.enough,cap:learn.cap,transitionFactor:learn.transitionFactor,findings:learn.findings.map(f=>f.type)},mainGoalId:effectiveMainId(),postGoal:postMetas.filter((m,i,a)=>a.findIndex(x=>x.blockId===m.blockId&&x.stage===m.stage)===i),start:form.start,end:plus(form.start,27),postCompetitionRecovery:transitionRecovery,startTransition:transitionRecovery.length?{type:'post-competition-recovery',items:transitionRecovery}:null,focus:form.focus,phase:form.phase||'auto',goal:goal?{name:goal[0],date:goal[1],detail:goal[2],priority:goal[3],blockId:goal.blockId}:null,readiness:ready,profile,trendLabel,baseTss,baseHours,baseSource,...(baseCiclo?{baseCiclo}:{}),tssCalInfo:TSS_CAL_INFO,sessionTarget,evaluationContext:evaluationApplicable?{factor:evaluationFactor,label:previousEvaluation.nextLabel,reason:previousEvaluation.nextReason,cycleStart:previousEvaluation.start,cycleEnd:previousEvaluation.end}:null,transitionContext,seasonContext:form.seasonContext||null,competitionContext:planningBlocks.filter(b=>b.end>=form.start&&b.start<=plus(form.start,27)),limits:{tssMaxPct:Math.max(...factors.slice(0,3))*100-100,hoursMaxPct:Math.max(...hourFactors.slice(0,3))*100-100,longRideCap,longRideSource,acuteRatio,progression,flags},weeks:cycle,created:new Date().toISOString()};
}
/* v290 · actividad del tipo de la sesión (fuerza o bici) */
const actFz=a=>/fuerza|gym|strength/i.test(String(a&&a.ty||'')),actBici=a=>/bici|bike|ride|cicl/i.test(String(a&&a.ty||''));
/* v290 · ¿queda hoy algo por hacer entre esos días? Sesión o prueba de hoy sin actividad de su tipo en Intervals */
function pendHoy(days){
 const t=localISO(),d=(days||[]).find(x=>x.date===t);if(!d)return false;
 const A=(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act)?UP.cal.act:[]).filter(a=>a&&a.d===t&&Number(a.s)>0);
 if(d.eventInfo){const q=pruebaDia(d);return !(q&&q.no)&&!A.some(actBici)}
 return[d.session,d.secondarySession].some(s=>s&&Number(s.hours)>0&&!['event','descanso'].includes(s.priority)&&!A.some(s.priority==='fuerza'?actFz:actBici))}
function cycleEvaluation(c){
 const today=localISO();
 if(!c||!c.start||!c.end)return null;
 if(c.start>today)return{status:'upcoming',start:c.start,end:c.end,evalEnd:null,nextFactor:1,nextLabel:'Sin ajuste',nextReason:'El ciclo todavía no ha comenzado.'};
 const end=c.end<today?c.end:today;
 const U=(typeof UP!=='undefined'?UP:{}),cal=U.cal||{};
 const inRange=x=>x&&x.d&&x.d>=c.start&&x.d<=end;
 /* v258: las pruebas B y C quedan fuera de la comparación previsto–real, igual que las A (antes sumaban solo su TSS real) */
 const eventDates=new Set((c.weeks||[]).flatMap(w=>(w.days||[]).filter(d=>d.date>=c.start&&d.date<=end&&d.eventInfo&&[d.session,d.secondarySession].some(x=>x&&x.priority==='event')).map(d=>d.date)));
 const calendarPlans=(Array.isArray(cal.plan)?cal.plan:[]).filter(x=>inRange(x)&&!eventDates.has(x.d));
 /* v285: la lista de Intervals solo trae lo pendiente de hoy en adelante: sin días pasados no sirve para comparar y se usa el Planificador */
 if(!calendarPlans.some(x=>x.d<today))calendarPlans.length=0;
 let planned=calendarPlans,cancel=[],subVivas=[];const subIds=new Set();
 let source='Calendario planificado de Intervals.icu';
 if(!planned.length){
  source='Sesiones del Planificador, con las canceladas';
  planned=(c.weeks||[]).flatMap(w=>(w.days||[]).filter(d=>d.date>=c.start&&d.date<=end).flatMap(d=>[d.session,d.secondarySession].filter(x=>x&&x.priority!=='event'&&Number(x.hours)>0).map(x=>({d:d.date,n:x.type,s:Number(x.hours)*3600,tss:x.estimatedTss,ty:x.priority||'bike',nc:!!(x.corta&&!x.corta.cuenta),id:x.hyId||null}))));
  /* v285: lo cancelado en el Planificador cuenta como previsto y no hecho. La sesión cambiada por Z2 y su Z2 son una sola: cuenta la original */
  const disc=(c.weeks||[]).flatMap(w=>w.hyDisc||[]).filter(e=>e&&e.s);disc.forEach(e=>{if(e.subId)subIds.add(e.subId)});
  cancel=disc.filter(e=>!subIds.has(e.s.hyId)&&Number(e.s.hours)>0&&!['event','descanso'].includes(e.s.priority)).map(e=>({d:e.at||e.from,n:e.s.type,s:Number(e.s.hours)*3600,tss:e.s.estimatedTss,ty:e.s.priority||'bike'})).filter(x=>inRange(x)&&!eventDates.has(x.d));
  subVivas=planned.filter(x=>x.id&&subIds.has(x.id));
  planned=planned.filter(x=>!(x.id&&subIds.has(x.id)));
 }
 const actualAll=(Array.isArray(cal.act)?cal.act:[]).filter(inRange),competitionActual=actualAll.filter(x=>eventDates.has(x.d)),actual=actualAll.filter(x=>!eventDates.has(x.d));
 /* v290 · cada sesión cuenta por separado y solo la cumple una actividad de su tipo; cancelarla o saltársela es lo mismo.
    Lo de hoy sin hacer queda fuera hasta mañana. Una sesión sin actividad ese día se da por hecha con otra del mismo tipo, de la misma semana del ciclo,
    que no sirva ya para otra y dure al menos la mitad. Cada actividad se usa una vez. */
 const fz=x=>x.ty==='fuerza'||(!x.id&&/gimnasio|fuerza|strength|gym/i.test(String(x.n||''))),delTipo=(x,a)=>fz(x)?actFz(a):actBici(a),secs=x=>Number(x.s)>0?Number(x.s):0;
 const hayHoy=x=>actual.some(a=>a.d===today&&delTipo(x,a)),falta=pendHoy((c.weeks||[]).flatMap(w=>w.days||[]));
 planned=planned.filter(x=>x.d<today||hayHoy(x));
 const wkOf=d=>Math.floor(daysBetween(c.start,d)/7),usada=new Set(),U1=planned.map(x=>({x,ok:false,act:null}));
 const toma=(x,L)=>{const a=L.filter(a=>!usada.has(a)&&delTipo(x,a))[0]||null;if(a)usada.add(a);return a};
 const cerca=x=>actual.filter(a=>a.d===x.d).sort((a,b)=>Math.abs(secs(a)-secs(x))-Math.abs(secs(b)-secs(x)));
 U1.forEach(u=>{u.act=toma(u.x,cerca(u.x));u.ok=!!u.act&&!u.x.nc});
 subVivas.forEach(x=>toma(x,cerca(x)));
 const movedPairs=[];
 U1.filter(u=>!u.act&&!u.x.nc).forEach(u=>{const x=u.x,a=toma(x,actual.filter(a=>wkOf(a.d)===wkOf(x.d)&&(!secs(x)||!secs(a)||secs(a)>=.5*secs(x))).sort((p,q)=>Math.abs(daysBetween(p.d,x.d))-Math.abs(daysBetween(q.d,x.d))||(p.d<q.d?-1:1)));
  if(a){u.act=a;u.ok=true;movedPairs.push({from:x.d,to:a.d})}});
 const unid=U1.map(u=>({d:u.x.d,ok:u.ok})).concat(cancel.map(x=>({d:x.d,ok:false}))),sesHechas=unid.filter(u=>u.ok).length;
 const adherence=unid.length&&actual.length?sesHechas/unid.length:null;
 const dias=L=>[...new Set(L)].sort(),pDates=dias(unid.map(u=>u.d)),doneDates=dias(unid.filter(u=>u.ok).map(u=>u.d)),missedDates=dias(unid.filter(u=>!u.ok).map(u=>u.d));
 const sobran=actual.filter(a=>!usada.has(a)),extraDates=dias(sobran.map(a=>a.d));
 planned=planned.concat(cancel);
 const sumKnown=(arr,key)=>arr.reduce((v,x)=>v+(numP(x[key])!=null&&numP(x[key])>=0?numP(x[key]):0),0);
 const coverage=(arr,key)=>arr.length?arr.filter(x=>numP(x[key])!=null&&numP(x[key])>=0).length/arr.length:0;
 const pTssCov=coverage(planned,'tss'),aTssCov=coverage(actual,'tss');
 const pTss=sumKnown(planned,'tss'),aTss=sumKnown(actual,'tss');
 const pSecs=sumKnown(planned,'s'),aSecs=sumKnown(actual,'s');
 const tssComparable=planned.length>0&&pTss>0&&pTssCov>=.8&&aTssCov>=.8&&actual.length>0;
 const tssRatio=tssComparable?aTss/pTss:null;
 const hoursComparable=pSecs>0&&aSecs>0;
 const hoursRatio=hoursComparable?aSecs/pSecs:null;
 const wel=(Array.isArray(U.bie)?U.bie:[]).filter(x=>x&&x.d&&x.d>=c.start&&x.d<=end).sort((a,b)=>a.d.localeCompare(b.d));
 const evalStartEnd=end;
 const firstEnd=plus(c.start,Math.min(6,Math.max(0,daysBetween(c.start,end))));
 const lastStart=plus(evalStartEnd,-Math.min(6,Math.max(0,daysBetween(c.start,end))));
 const mean=(arr,k)=>{const vals=arr.map(x=>numP(x[k])).filter(x=>x!=null&&x>0);return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null};
 const first=wel.filter(x=>x.d>=c.start&&x.d<=firstEnd),last=wel.filter(x=>x.d>=lastStart&&x.d<=evalStartEnd);
 const h0=mean(first,'hrv'),h1=mean(last,'hrv'),r0=mean(first,'rhr'),r1=mean(last,'rhr'),s0=mean(first,'sl'),s1=mean(last,'sl');
 const hDrop=h0&&h1?(h0-h1)/h0:null,rRise=r0!=null&&r1!=null?r1-r0:null,sDrop=s0!=null&&s1!=null?s0-s1:null;
 const signals=[
  {key:'hrv',label:'HRV',available:hDrop!=null,adverse:hDrop!=null&&hDrop>=.08,detail:hDrop!=null&&hDrop>=.08?'HRV cae al menos un 8% entre el inicio y el final':null},
  {key:'rhr',label:'FC reposo',available:rRise!=null,adverse:rRise!=null&&rRise>=3,detail:rRise!=null&&rRise>=3?'FC en reposo aumenta al menos 3 lpm':null},
  {key:'sleep',label:'Sueño',available:s1!=null,adverse:sDrop!=null&&sDrop>=1,detail:sDrop!=null&&sDrop>=1?'El sueño medio cae al menos 1 h':null}
 ];
 const physN=signals.filter(x=>x.adverse).length,spanDays=daysBetween(c.start,end);
 const feelEv=feelEntry(spanDays>=13?feelSignal(actual,lastStart,end,c.start,firstEnd,3,3):{available:false,adverse:false,delta:null},physN);
 signals.push(feelEv);
 const adverse=physN+(feelEv.adverse?1:0),available=signals.filter(x=>x.available&&!x.corroborating).length;
 const ctlRows=(Array.isArray(U.tem?.ctl)?U.tem.ctl:[]).filter(x=>x&&x.d).sort((a,b)=>a.d.localeCompare(b.d));
 const ctlBefore=ctlRows.filter(x=>x.d<c.start).slice(-1)[0]||ctlRows.find(x=>x.d>=c.start&&x.d<=end);
 const ctlAfter=ctlRows.filter(x=>x.d<=end).slice(-1)[0];
 const ctlStart=numP(ctlBefore?.ctl),ctlEnd=numP(ctlAfter?.ctl),atlStart=numP(ctlBefore?.atl),atlEnd=numP(ctlAfter?.atl);
 const tsbStart=ctlStart!=null&&atlStart!=null?ctlStart-atlStart:null,tsbEnd=ctlEnd!=null&&atlEnd!=null?ctlEnd-atlEnd:null;
 const full=c.end<today||(c.end===today&&!falta); /* v290 */
 let nextFactor=1,nextLabel='Mantener los límites habituales',nextReason='La evaluación no justifica una reducción adicional. La progresión seguirá limitada por los controles de carga y recuperación de las FASES 6 y 7.';
 if(!full){nextReason=(c.end===today?'Evaluación provisional: falta por hacer lo de hoy, último día del ciclo. Evalúalo cuando conste en Intervals o a partir de mañana.':'Evaluación provisional: el ciclo aún no ha terminado.')+' No se aplica ningún ajuste automático al siguiente ciclo.'}
 else if(actual.length===0&&competitionActual.length>0){nextReason='Solo hay actividades en fechas reservadas para competición y no hay entrenamientos ordinarios comparables. La carga de carrera se conserva como dato externo y no autoriza progresión automática.'}
 else if(actual.length===0){nextReason='No hay actividades reales de entrenamiento registradas en el periodo. No se modifica la progresión por falta de datos.'}
 else if(available>=2&&adverse>=2){nextFactor=.93;nextLabel='Reducir un 7% para priorizar recuperación';nextReason='Dos o más indicadores de recuperación empeoran. El siguiente ciclo reduce moderadamente TSS y horas de las semanas de carga.'}
 else if(adverse>=1){nextFactor=.97;nextLabel='Reducir un 3% y vigilar recuperación';nextReason='Aparece una señal desfavorable'+(feelEv.adverse?' corroborada por la sensación subjetiva':'')+'. El siguiente ciclo aplica una pequeña reducción preventiva.'}
 else if(adherence!=null&&adherence<.65){nextFactor=.98;nextLabel='Consolidar sin progresar';nextReason='Se completó menos del 65% de las sesiones previstas. No se interpreta automáticamente como fatiga: se evita aumentar la carga y conviene revisar disponibilidad y distribución.'}
 else if(tssRatio!=null&&tssRatio>1.15){nextFactor=.97;nextLabel='Consolidar tras superar la carga prevista';nextReason='La carga real supera en más de un 15% el TSS planificado con cobertura suficiente. Se modera el siguiente ciclo.'}
 else if(available<2){nextLabel='Mantener prudencia por datos incompletos';nextReason='Hay menos de dos indicadores de recuperación disponibles. No se interpreta la ausencia de datos como buena recuperación ni se aplica un ajuste adicional; se mantienen los controles conservadores de carga.'}
 else if(adherence!=null&&adherence>=.8&&adverse===0&&available>=2&&tssComparable&&tssRatio!=null&&tssRatio>=.85&&tssRatio<=1.10){nextFactor=1.02;nextLabel='Progresión moderada autorizada · +2%';nextReason='Se completó al menos el 80% de las sesiones previstas, hay al menos dos indicadores de recuperación disponibles sin señales desfavorables y la carga real de TSS se mantiene dentro de un margen razonable respecto a la prevista. El siguiente ciclo podrá aumentar un 2% su referencia, siempre sujeto a los límites absolutos de carga y disponibilidad.'}
 else if(adherence!=null&&adherence>=.8&&adverse===0){nextLabel='Mantener carga: evidencia insuficiente para progresar';nextReason='La ejecución y los indicadores disponibles no muestran señales desfavorables, pero faltan datos comparables de TSS o cobertura de recuperación para autorizar un incremento. Se mantiene la referencia sin progresión automática.'}
 const codeOf={};(c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{codeOf[d.date]=d.code||''}));
 const shiftStats={};unid.forEach(u=>{const k=codeOf[u.d];if(!['M','T','N','D'].includes(k))return;const s=shiftStats[k]||(shiftStats[k]={planned:0,missed:0});s.planned++;if(!u.ok)s.missed++});
 const startDays=daysBetween(c.start,end)+1;
 return{status:full?'complete':'partial',shiftStats,start:c.start,end:c.end,evalEnd:end,daysEvaluated:startDays,source,sesPrev:unid.length,sesHechas,sobran:sobran.length,canceladas:cancel.length,plannedSessions:planned.length,plannedDays:pDates.length,completedDays:doneDates.length,movedDays:movedPairs.length,movedPairs,missedDays:missedDates.length,extraDays:extraDates.length,adherence,missedDates,extraDates,actualSessions:actual.length,competitionSessions:competitionActual.length,competitionTss:sumKnown(competitionActual,'tss'),plannedTss:pTss,actualTss:aTss,plannedTssCoverage:pTssCov,actualTssCoverage:aTssCov,tssComparable,tssRatio,plannedHours:pSecs/3600,actualHours:aSecs/3600,hoursComparable,hoursRatio,signals,adverse,available,hrvStart:h0,hrvEnd:h1,rhrStart:r0,rhrEnd:r1,sleepStart:s0,sleepEnd:s1,ctlStart,ctlEnd,ctlChange:ctlStart!=null&&ctlEnd!=null?ctlEnd-ctlStart:null,tsbStart,tsbEnd,nextFactor,nextLabel,nextReason,created:new Date().toISOString(),summary:full?'Ciclo completado':'Evaluación parcial'};
}
function renderEvaluation(ev,donde){
 const root=donde||$p('cpEvalResult');if(!root)return;
 if(!ev){root.innerHTML='<p class="note">No hay un ciclo generado que evaluar.</p>';return}
 if(ev.status==='upcoming'){root.innerHTML='<p class="note">El ciclo todavía no ha comenzado. La evaluación estará disponible cuando empiece el periodo.</p>';return}
 const pct=ev.adherence==null?'—':fmtP(ev.adherence*100,0)+'%';
 const tss=ev.tssComparable?`${fmtP(ev.actualTss,0)} / ${fmtP(ev.plannedTss,0)} TSS (${ev.tssRatio>=1?'+':''}${fmtP((ev.tssRatio-1)*100,0)}%)`:`Comparación no concluyente · cobertura TSS plan ${fmtP(ev.plannedTssCoverage*100,0)}%, real ${fmtP(ev.actualTssCoverage*100,0)}%`;
 const hrs=ev.hoursComparable?`${fmtP(ev.actualHours,1)} / ${fmtP(ev.plannedHours,1)} h (${ev.hoursRatio>=1?'+':''}${fmtP((ev.hoursRatio-1)*100,0)}%)`:'Sin datos suficientes para comparar duración';
 const signalRows=ev.signals.map(x=>`<li>${escP(x.label)}: ${x.available?(x.adverse?'<b>señal desfavorable</b>':(x.corroborating&&x.observedAdverse?'peor, pero sin otra señal que la corrobore (no se aplica ajuste)':'sin deterioro relevante')):'sin datos suficientes'}</li>`).join('');
 const adherenceNote=ev.adherence==null?'No hay suficientes registros para calcular cumplimiento.':ev.sesPrev!=null?`${ev.sesHechas} de ${ev.sesPrev} sesiones previstas, hechas con una actividad de su tipo (bici o fuerza).${ev.movedDays?` ${ev.movedDays===1?'1 se hizo otro día':ev.movedDays+' se hicieron otro día'} de la misma semana y ${ev.movedDays===1?'cuenta':'cuentan'}.`:''}${ev.canceladas?` ${ev.canceladas===1?'1 cancelada o cambiada por Z2 cuenta como no hecha':ev.canceladas+' canceladas o cambiadas por Z2 cuentan como no hechas'}.`:''}${ev.sobran?` ${ev.sobran===1?'1 actividad':ev.sobran+' actividades'} fuera del plan.`:''}`:`${ev.completedDays} de ${ev.plannedDays} días con entrenamiento previsto tuvieron actividad real; ${ev.missedDays} días previstos sin actividad y ${ev.extraDays} días con actividad fuera del plan.${ev.movedDays?` Incluye ${ev.movedDays} sesión(es) movida(s) a otro día de la misma semana, que no penalizan.`:''}${ev.canceladas?` ${ev.canceladas===1?'1 sesión cancelada o cambiada por Z2 cuenta':ev.canceladas+' sesiones canceladas o cambiadas por Z2 cuentan'} como no ${ev.canceladas===1?'hecha':'hechas'}.`:''}`;
 root.innerHTML=`<p><b>${ev.status==='complete'?'Ciclo completado':'Evaluación provisional'} · ${ev.daysEvaluated} días analizados</b></p><p class="note">Fuente de planificación: ${escP(ev.source)}</p><div class="kpis"><div class="kpi"><small>${ev.sesPrev!=null?'Cumplimiento por sesiones':'Cumplimiento por días'}</small><b>${pct}</b><i>${escP(adherenceNote)}</i></div><div class="kpi"><small>TSS real / previsto</small><b>${ev.tssComparable?fmtP(ev.actualTss,0)+' / '+fmtP(ev.plannedTss,0):'—'}</b><i>${escP(tss)}</i></div><div class="kpi"><small>Horas reales / previstas</small><b>${ev.hoursComparable?fmtP(ev.actualHours,1)+' / '+fmtP(ev.plannedHours,1)+' h':'—'}</b><i>${escP(hrs)}</i></div></div><p class="note">Actividades en días de prueba (A, B o C): ${ev.competitionSessions||0} · ${fmtP(ev.competitionTss||0,0)} TSS reales, mostradas aparte: no entran en el cumplimiento ni en la comparación de TSS y horas.</p><div style="margin-top:12px"><b>Respuesta y recuperación</b><ul class="note" style="padding-left:20px">${signalRows}</ul><p class="note">CTL: ${fmtP(ev.ctlStart,1)} → ${fmtP(ev.ctlEnd,1)}${ev.ctlChange!=null?' ('+(ev.ctlChange>=0?'+':'')+fmtP(ev.ctlChange,1)+')':''} · TSB: ${fmtP(ev.tsbStart,1)} → ${fmtP(ev.tsbEnd,1)}.</p></div><div style="margin-top:12px"><b>Adaptación propuesta para el siguiente ciclo</b><p>${escP(ev.nextLabel)}</p><p class="note">${escP(ev.nextReason)}</p>${ev.status==='complete'&&ev.nextFactor!==1?'<p class="note">El ajuste se aplicará automáticamente al generar el siguiente ciclo, si comienza dentro de los 56 días posteriores a este y seguirá sujeto a los límites de carga y recuperación.</p>':''}</div>`;
}
function cycleCoherence(c){
 const checks=[];
 const add=(level,title,detail)=>checks.push({level,title,detail});
 const all=(c.weeks||[]).flatMap(w=>(w.days||[]).flatMap(d=>[d.session,d.secondarySession].filter(x=>x&&x.priority!=='event'&&Number(x.hours)>0).map((session,i)=>({...d,session,sessionSlot:i,phase:w.phase,week:w.week||w.name}))));
 const noches=nochesDe(c);
 (c.weeks||[]).forEach(w=>(w.nocheAvisos||[]).forEach(t=>add('warning','Semana sin calidad',t)));
 // La disponibilidad se comprueba sumando ambas sesiones de una jornada.
 (c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{
  const h=(d.session?.priority==='event'?0:(Number(d.session?.hours)||0))+(d.secondarySession?.priority==='event'?0:(Number(d.secondarySession?.hours)||0)),cap=Number(d.cap)||0,avail=Number(d.availability)||0;
  if(h>cap+.01||h>avail+.01)
   add('block','Disponibilidad incompatible',`${d.date}: ${fmtP(h,2)} h totales propuestas frente a ${fmtP(Math.min(cap,avail),2)} h disponibles.`);
  {const n=noches.get(d.date)||{},S=[d.session,d.secondarySession].filter(x=>x&&x.priority!=='event'&&Number(x.hours)>0);
   const intensa=x=>x.priority!=='fuerza'&&/Z[3-7]|Sweet\s*Spot|Tempo|Paso|Threshold|Umbral|VO₂|VO2|calidad/i.test(String(x.intervalSpec?.zone||x.zone||'')+' '+String(x.type||''));
   if(n.entre)S.filter(x=>intensa(x)||['calidad','calidad2','test','fondo'].includes(x.priority)).forEach(x=>add('block','No permitido entre dos noches',`${d.date}: ${x.type}. Entre dos noches solo rodaje Z2 y fuerza.`));
   else if(n.post)S.filter(intensa).forEach(x=>{if(['calidad','calidad2','test'].includes(x.priority)){if(!nlVale(x,d.date,'noche'))add('warning','Calidad el día tras noche',`${d.date}: ${x.type}. ${TRAS_NOTA}`)}
    else add('block','Intensidad no permitida tras turno nocturno',`${d.date}: ${x.type} (${x.intervalSpec?.zone||x.zone||''}). Tras una noche, el rodaje y la salida larga van en Z2.`)})}
 }));
 // La competición es un evento externo: nunca puede contener estructura de entrenamiento.
 (c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{
  if(d.eventInfo){
   if(d.session?.priority!=='event'||(d.session?.steps||[]).length||d.secondarySession)
    add('block','Entrenamiento estructurado en día de competición',`${d.date}: una jornada de competición debe contener solo los datos del evento, sin bloques, zonas de entrenamiento ni segunda sesión.`);
   if(d.session?.priority==='event'&&Number(d.session.estimatedTss)>0)add('block','TSS estimado en competición',`${d.date}: no se debe estimar TSS de carrera antes de importar la actividad real.`);
  }
  [d.session,d.secondarySession].filter(x=>x&&x.substitution).forEach(x=>add('info','Sesión específica sustituida por Z2',`${d.date}: ${x.substitution.fromType||'Sesión específica'} no cabía íntegramente en el tiempo disponible. Se ha programado ${x.type} y el objetivo queda actualizado; el estímulo original no se considera completado.`));
  [d.session,d.secondarySession].filter(x=>x&&x.structureWarning).forEach(x=>add('warning','Estructura específica incompleta',`${d.date}: ${x.structureWarning}`));
 }));
 // Separación de los estímulos más exigentes. Las fechas se muestran siempre en orden cronológico.
 const pairLabel=(a,b)=>[String(a),String(b)].sort().join(' y ');
 const hard=all.filter(d=>d.session&&d.session.hours>0&&['calidad','calidad2'].includes(d.session.priority));
 const fondos=all.filter(d=>d.session&&d.session.hours>0&&d.session.priority==='fondo');
 const volume=all.filter(d=>d.session&&d.session.hours>0&&['fondo','volumen'].includes(d.session.priority));
 // Las jornadas largas Z2 consecutivas son admisibles para este deportista:
 // no generan advertencias ni penalizaciones automáticas.
 // Paso/Sweet Spot junto a fuerza breve o Z2 complementario se consideran combinaciones admisibles.
 // No se generan avisos por estas proximidades; se mantienen controles para calidad-calidad y calidad-fondo largo.
 for(let i=0;i<hard.length;i++)for(let j=i+1;j<hard.length;j++){
  const gap=Math.abs(daysBetween(hard[i].date,hard[j].date));
  if(gap<2)add('warning','Estímulos de calidad demasiado próximos',`${pairLabel(hard[i].date,hard[j].date)}: solo ${gap} día(s) de separación.`);
 }
 hard.forEach(q=>fondos.forEach(f=>{
  const gap=Math.abs(daysBetween(q.date,f.date));
  if(gap<2)add('warning','Calidad y salida larga próximas',`${pairLabel(q.date,f.date)} (${q.session.type} / ${f.session.type}) están separadas por ${gap} día(s).`);
 }));
 // Una sesión de fuerza breve no se marca automáticamente como problema por estar a un día de calidad.
 // Solo se eleva a recomendación si la carga prevista es alta o queda entre dos estímulos exigentes.
 const strength=all.filter(d=>d.session&&d.session.hours>0&&d.session.priority==='fuerza');
 for(let i=0;i<strength.length;i++)for(let j=i+1;j<strength.length;j++){
  const gap=Math.abs(daysBetween(strength[i].date,strength[j].date));
  if(gap<2)add('warning','Sesiones de fuerza con menos de 48 h',`${pairLabel(strength[i].date,strength[j].date)}: solo ${gap} día(s) de separación. Se recomienda reubicar una sesión si existe disponibilidad.`);
 }
 // La fuerza el día anterior o posterior a una salida larga Z2 es admisible
 // según el criterio del deportista; no genera aviso automático.

 strength.forEach(st=>{
  const nearby=hard.filter(q=>Math.abs(daysBetween(st.date,q.date))===1);
  if(!nearby.length)return;
  const strengthHours=Number(st.session.hours)||0;
  const strengthTss=Number(st.session.estimatedTss)||0;
  const highStrengthLoad=strengthHours>1.25||strengthTss>40||nearby.length>=2;
  const dates=[st.date,...nearby.map(q=>q.date)].sort().join(' y ');
  if(highStrengthLoad){
   add('warning','Fuerza de carga elevada junto a calidad',`${dates}: la fuerza prevista es de ${fmtP(strengthHours,1)} h y ${fmtP(strengthTss,0)} TSS estimados, próxima a ${nearby.length} sesión(es) exigente(s). Revisar únicamente si la carga real de fuerza supera la sesión breve habitual o aparecen señales de fatiga.`);
  }
 });
 // Coherencia entre la fase de recuperación y el contenido real de la semana.
 (c.weeks||[]).forEach(w=>{
  const sessions=(w.days||[]).filter(d=>d.session&&d.session.hours>0);
  if(w.week>1&&w.week<4&&w.phase==='general'&&Number(w.gapHours)>.25){
   const calibrated=Number(w.tssCalibration?.reducedHours)||0;
   if(calibrated>0&&Number(w.gapHours)<=calibrated+.26)
    add('info','Volumen Z2 ajustado para calibrar la carga',`${w.name}: se han reducido ${fmtP(calibrated,2)} h de Z2 complementario para mantener el TSS estimado dentro de un margen razonable. Se conservan las sesiones principales.`);
   else if(Number(w.gapHours)<=Math.max(.25,Number(w.targetHours)*.10)&&(w.days||[]).some(d=>!(Number(d.session?.hours)>0)&&!(Number(d.secondarySession?.hours)>0)))add('info','Volumen algo por debajo del objetivo',`${w.name}: faltan ${fmtP(w.gapHours,2)} h respecto al objetivo. Se prefiere mantener un día libre real antes que rellenarlo con sesiones testimoniales.`);
   else if((w.hyDisc||[]).length)add('info','Semana con sesiones canceladas o cambiadas',`${w.name}: ${fmtP(w.gapHours,2)} h menos que el objetivo semanal tras tus cambios. No se compensan en otros días.`);
   else add('warning','Progresión de volumen no completada',`${w.name}: faltan ${fmtP(w.gapHours,2)} h para alcanzar el objetivo semanal. La disponibilidad o los límites de distribución han impedido completar la progresión prevista.`);
  }
  if(Number(w.tssCalibration?.reducedHours)>0&&!((w.week>1&&w.week<4&&w.phase==='general'&&Number(w.gapHours)>.25&&Number(w.gapHours)<=Number(w.tssCalibration.reducedHours)+.26)))
   add('info','Ajuste de TSS mediante Z2 complementario',`${w.name}: se han reducido ${fmtP(w.tssCalibration.reducedHours,2)} h (${fmtP(w.tssCalibration.reducedTss,0)} TSS estimados) de volumen Z2 complementario. Fondo, calidad y fuerza permanecen intactos.`);
  if(Number(w.strengthShortfall)>0)
   add('warning','Fuerza reducida por falta de distribución segura',`${w.name}: se habían previsto ${w.strengthTarget} sesiones de fuerza y se han podido colocar ${w.strengthPlanned}. Se prioriza la recuperación frente a encajar fuerza junto a sesiones de calidad o a menos de 48 h de otra sesión de fuerza.`);
  if(['recovery','transition','final'].includes(w.phase)&&sessions.some(d=>d.session.priority==='calidad'||d.session.priority==='calidad2'||(Number(d.session.ifac)||0)>=.75))
   add('block','Contenido exigente en recuperación',`${w.name}: la fase de recuperación contiene un estímulo de intensidad que debería revisarse.`);
  if(w.phase==='taper'&&sessions.filter(d=>d.session.priority==='calidad'||d.session.priority==='calidad2').length>1)
   add('warning','Demasiadas activaciones en puesta a punto',`${w.name}: aparecen más de una sesión de calidad/activación.`);
  const weekEvents=(w.days||[]).filter(d=>d.eventInfo);
  if(weekEvents.length)
   add('info','TSS de competición pendiente de cargar',`${w.name}: ${fmtP(w.estimatedTss,0)} TSS corresponden solo al entrenamiento planificado. Hay ${weekEvents.length} jornada(s) de competición; sus TSS reales se incorporarán al cargar las actividades de Intervals y se contabilizarán aparte, sin estimarlos.`);
  if(!weekEvents.length&&w.targetMode!=='ceiling'&&w.targetTss>0&&Math.abs(w.estimatedTss-w.targetTss)>Math.max(30,w.targetTss*.10))
   if(w.estimatedTss>w.targetTss&&(w.days||[]).some(d=>[d.session,d.secondarySession].some(s=>s&&s.type==='Tercer día largo encadenado')))add('info','Semana de bloque encadenado',`${w.name}: ${fmtP(weekRealTss(w),0)} TSS esperados frente a ${fmtP(w.targetTssReal||w.targetTss,0)} de objetivo. Con tres días largos seguidos el exceso es el propio estímulo del bloque; el recorte ya se ha aplicado al Z2 complementario y la descarga siguiente lo compensa.`);
   else if((w.hyDisc||[]).length&&w.estimatedTss<w.targetTss)add('info','TSS por debajo del objetivo tras tus cambios',`${w.name}: ${fmtP(weekRealTss(w),0)} TSS esperados frente a ${fmtP(w.targetTssReal||w.targetTss,0)} de objetivo. No se compensa.`);
   else add('warning','TSS estimado alejado del objetivo',`${w.name}: ${fmtP(weekRealTss(w),0)} TSS esperados frente a ${fmtP(w.targetTssReal||w.targetTss,0)} TSS objetivo. No se debe forzar intensidad para cuadrar la cifra.`);
 });
 // Auditar la transición temporal: la puesta a punto no debe arrancar más de 7 días antes
 // de la primera etapa y debe mantenerse algún estímulo específico cerca de la prueba si hay disponibilidad.
 const allPlanDays=(c.weeks||[]).flatMap(w=>w.days||[]).sort((a,b)=>a.date.localeCompare(b.date));
 const allEvents=allPlanDays.filter(d=>d.eventInfo&&d.eventInfo.competitionPriority==='A');
 const firstByComp=new Map();
 allEvents.forEach(ev=>{const key=ev.eventInfo.competitionId||ev.date,old=firstByComp.get(key);if(!old||ev.date<old.date)firstByComp.set(key,ev);});
 firstByComp.forEach(ev=>{
  const first=ev.date,weekBefore=allPlanDays.find(d=>d.date<=first&&d.date>=plus(first,-13));
  (c.weeks||[]).filter(w=>w.phase==='taper').forEach(w=>{
   const start=(w.days||[])[0]?.date;
   const tw=(Number(ev.eventInfo.stageCount)>1||String(ev.eventInfo.format||'').includes('multi'))?10:7; // v75: misma ventana que taperDaysFor
   if(start&&start<plus(first,-tw)&&start<=first&& (w.days||[]).some(d=>d.date<first))
    add('warning','Puesta a punto demasiado temprana',`${w.name}: la semana comienza el ${start}, a más de ${tw} días de la primera etapa (${first}). La fase debe calcularse por fecha y no descargar una semana completa anticipadamente.`);
  });
  const lastSpecific=allPlanDays.filter(d=>d.date<first&&d.date>=plus(first,-14)&&[d.session,d.secondarySession].some(x=>x&&( ['calidad','calidad2'].includes(x.priority)&&x.intervalSpec || x.priority==='fondo'&&x.longRideSpec&&['alta-montana','montana'].includes(x.longRideSpec.profile)))).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const gap=lastSpecific?daysBetween(lastSpecific.date,first):null;
  const opportunity=allPlanDays.some(d=>d.date<first&&d.date>=plus(first,-8)&&d.date<=plus(first,-3)&&Number(d.cap)>=1&&!d.postNight&&!d.eventInfo);
  if(opportunity&&(!lastSpecific||gap>8))
   add('warning','Último estímulo específico demasiado alejado',`${first}: ${lastSpecific?`la última sesión específica fue el ${lastSpecific.date} (${gap} días antes)`:'no aparece ninguna sesión específica en los 14 días previos'}. Había disponibilidad para valorar un estímulo breve y controlado entre 3 y 8 días antes; no debe añadirse si la recuperación no lo permite.`);
 });
 // Comprobar la reincorporación hasta 72 h después de la última etapa.
 const finalByAudit=new Map();
 allEvents.forEach(ev=>{const key=ev.eventInfo.competitionId||ev.date,old=finalByAudit.get(key);if(!old||ev.date>old.date)finalByAudit.set(key,ev);});
 finalByAudit.forEach(ev=>{
  const d72=allPlanDays.find(d=>d.date===plus(ev.date,3));
  if(d72&&!d72.eventInfo){
   const sessions=[d72.session,d72.secondarySession].filter(x=>x&&x.priority!=='event'&&Number(x.hours)>0);
   if(sessions.some(x=>Number(x.hours)>.75||!['recuperacion','descanso'].includes(x.priority)||!/Z1|suave|descanso/i.test(String(x.zone||'')+' '+String(x.type||''))))
    add('warning','Reincorporación prematura tras competición',`${d72.date}: a 72 h de la última etapa debe mantenerse descanso o recuperación muy suave opcional; evitar volver automáticamente a Z2 o al volumen normal.`);
  }
 });
 // Comprobar las 48 h previas a cada jornada de competición.
 const eventDays=(c.weeks||[]).flatMap(w=>(w.days||[]).filter(d=>d.eventInfo&&d.eventInfo.competitionPriority==='A'));
 const allCycleDays=(c.weeks||[]).flatMap(w=>w.days||[]);
 allCycleDays.forEach(d=>{if((d.weekend||d.holiday)&&[d.session,d.secondarySession].some(x=>x&&x.priority==='fuerza'&&Number(x.hours)>0))add('block','Fuerza en día sin gimnasio',`${d.date}: ${d.weekend?'fin de semana':'festivo'}. El gimnasio no está disponible: la fuerza solo puede programarse de lunes a viernes no festivos.`)});
 allCycleDays.filter(d=>d.eventInfo&&d.eventInfo.competitionPriority==='B').forEach(ev=>{const pd0=allCycleDays.find(x=>x.date===plus(ev.date,-1));if(pd0&&!pd0.eventInfo&&[pd0.session,pd0.secondarySession].some(x=>x&&Number(x.hours)>0&&['calidad','calidad2','fondo'].includes(x.priority)))add('warning','Calidad o fondo largo el día anterior a una B',`${pd0.date}: la regla suave de protección de la competición B (${ev.date}) no se cumple.`)});
 HY.auditoria48(c).forEach(x=>add(x.level,x.title,x.detail));
 allCycleDays.filter(d=>d.eventInfo&&d.eventInfo.competitionPriority!=='A').forEach(ev=>add('info','Competición '+ev.eventInfo.competitionPriority+' reservada',`${ev.date}: ${ev.eventInfo.competitionName||'competición'} se mantiene en el calendario como ${ev.eventInfo.competitionPriority==='B'?'competición adicional':'entrenamiento competitivo'}. No genera preparación, puesta a punto ni recuperación programada; su carga real se contabilizará al cargar las actividades.`));
 eventDays.forEach(ev=>[-1,-2].forEach(offset=>{const date=plus(ev.date,offset),d=(c.weeks||[]).flatMap(w=>w.days||[]).find(x=>x.date===date);if(!d||d.eventInfo)return;const sessions=[d.session,d.secondarySession].filter(x=>x&&x.priority!=='event'&&Number(x.hours)>0);if(sessions.some(x=>['calidad','calidad2','fondo','fuerza'].includes(x.priority)||Number(x.hours)>(offset===-1?.5:.75)))add('block','Carga excesiva en las 48 h precompetición',`${date}: se mantiene una sesión exigente o demasiado larga a ${Math.abs(offset)} día(s) de la prueba (${ev.date}).`);}));
 const finalEventByComp=new Map();eventDays.forEach(ev=>{const key=ev.eventInfo.competitionId||ev.date,old=finalEventByComp.get(key);if(!old||ev.date>old.date)finalEventByComp.set(key,ev);});
 finalEventByComp.forEach(ev=>{const next=(c.weeks||[]).flatMap(w=>w.days||[]).find(x=>x.date===plus(ev.date,1)),later=(c.weeks||[]).flatMap(w=>w.days||[]).find(x=>x.date===plus(ev.date,2));if(next&&!next.eventInfo&&[next.session,next.secondarySession].some(x=>x&&Number(x.hours)>0))add('block','Falta descanso tras la competición',`${next.date}: debe quedar como descanso después de la última jornada (${ev.date}).`);if(later&&!later.eventInfo&&[later.session,later.secondarySession].some(x=>x&&Number(x.hours)>1||x&&['calidad','calidad2','fondo','fuerza'].includes(x.priority)))add('block','Carga excesiva en recuperación postcompetición',`${later.date}: a 48 h de la última etapa solo se admite recuperación muy suave o descanso.`);});
 // Progresión 3:1: valorar carga, horas, trabajo específico y salida larga en conjunto.
 const loadWeeks=(c.weeks||[]).filter(w=>Number(w.week||0)>=1&&Number(w.week||0)<=3&&!['recovery','taper','transition','final','competition'].includes(w.phase)&&w.targetMode!=='ceiling');
 const specificDose=wk=>(wk.days||[]).reduce((sum,d)=>sum+[d.session,d.secondarySession].filter(x=>x&&x.intervalSpec).reduce((v,x)=>v+(Number(x.intervalSpec.sets)||0)*(Number(x.intervalSpec.workMin)||0),0),0);
 const longRideHours=wk=>Math.max(0,...(wk.days||[]).flatMap(d=>[d.session,d.secondarySession].filter(x=>x&&x.priority==='fondo').map(x=>Number(x.hours)||0)));
 for(let i=1;i<loadWeeks.length;i++){
  const a=loadWeeks[i-1],b=loadWeeks[i];
  const tssJump=a.estimatedTss>0?b.estimatedTss/a.estimatedTss-1:null;
  const hourJump=a.plannedHours>0?b.plannedHours/a.plannedHours-1:null;
  const doseA=specificDose(a),doseB=specificDose(b),specificDoseUp=b.phase==='specific'&&a.phase==='specific'&&doseB>doseA;
  const longA=longRideHours(a),longB=longRideHours(b),longRideUp=longB>longA+.10;
  const sessionA=Number(a.plannedSessions)||0,sessionB=Number(b.plannedSessions)||0;
  const constrained=b.days.filter(d=>Number(d.cap)>0).length<=5;
  const meaningfulDecline=tssJump!=null&&tssJump<-.05&&hourJump!=null&&hourJump<-.05&&!specificDoseUp&&!longRideUp&&sessionB<=sessionA;
  if(meaningfulDecline){
   add('warning','Descenso conjunto de carga y volumen',`${a.name} → ${b.name}: TSS ${fmtP(Math.abs(tssJump)*100,1)}% y horas ${fmtP(Math.abs(hourJump)*100,1)}% inferiores, sin aumento del trabajo específico, la salida larga ni el número de sesiones. ${constrained?'La disponibilidad está comprimida; comprobar si la reducción es deliberada y suficiente para recuperar.':'Revisar si la reducción está prevista por recuperación o si se ha perdido carga útil del bloque.'}`);
  }else if(tssJump!=null&&tssJump<-.03){
   add('info','Consolidación de carga',`${a.name} → ${b.name}: los TSS estimados bajan ${fmtP(Math.abs(tssJump)*100,1)}%, pero no se interpreta de forma aislada. ${specificDoseUp?'Aumenta el trabajo específico':longRideUp?'Progresa la salida larga':hourJump!=null&&hourJump>=-.03?'se mantienen las horas':'la distribución y la disponibilidad explican parte de la variación'}. Revisar sensaciones y recuperación; no añadir intensidad para compensar.`);
  }else if(tssJump!=null&&tssJump<=.03){
   if(specificDoseUp)add('info','Carga global estable con progresión específica',`${a.name} → ${b.name}: los TSS varían ${tssJump>=0?'+':''}${fmtP(tssJump*100,1)}%, mientras el trabajo específico progresa de ${fmtP(doseA,0)} a ${fmtP(doseB,0)} min. Se conserva la carga global mientras aumenta el estímulo específico; revisar la respuesta y la recuperación.`);
   else if(longRideUp)add('info','Carga estable con progresión de resistencia',`${a.name} → ${b.name}: los TSS se mantienen (${tssJump>=0?'+':''}${fmtP(tssJump*100,1)}%), mientras la salida larga progresa de ${fmtP(longA,2)} a ${fmtP(longB,2)} h.`);
   else add('info','Carga consolidada',`${a.name} → ${b.name}: variación de TSS ${tssJump>=0?'+':''}${fmtP(tssJump*100,1)}%. No se considera un problema por sí sola; la carga puede consolidarse si la recuperación, la disponibilidad o el objetivo de la fase lo aconsejan.`);
  }
  if(hourJump!=null&&hourJump<-.08&&!meaningfulDecline)
   add('info','Redistribución o reducción de horas',`${a.name} → ${b.name}: las horas previstas bajan ${fmtP(Math.abs(hourJump)*100,1)}%. Se valora junto con TSS, trabajo específico y salida larga; no se recomienda compensar automáticamente.`);
  if((tssJump!=null&&tssJump>.25)||(hourJump!=null&&hourJump>.25))
   add('warning','Progresión semanal brusca',`${a.name} → ${b.name}: ${tssJump!=null&&tssJump>.25?'TSS +'+fmtP(tssJump*100,0)+'%':''}${tssJump!=null&&tssJump>.25&&hourJump!=null&&hourJump>.25?' · ':''}${hourJump!=null&&hourJump>.25?'horas +'+fmtP(hourJump*100,0)+'%':''}.`);
 }
 // Comprobar puesta a punto y recuperación respecto al objetivo prioritario seleccionado.
 if(c.goal?.date){
  (c.weeks||[]).forEach(w=>{
   const start=w.days?.[0]?.date,end=w.days?.[6]?.date;
   if(!start||!end)return;
   const d0=daysBetween(start,c.goal.date),d1=daysBetween(end,c.goal.date);
   if(d0>=0&&d0<=7&&!['taper','recovery'].includes(w.phase))
    add('warning','Objetivo próximo sin puesta a punto',`${w.name}: el objetivo (${c.goal.date}) está dentro de los próximos siete días, pero la fase es ${w.phaseLabel||w.phase}.`);
   if(start>c.goal.date&&w.phase!=='recovery')
    add('info','Revisar recuperación postobjetivo',`${w.name}: comienza después del objetivo (${c.goal.date}) y no está marcada como recuperación.`);
  });
 }
 const unique=[];const seen=new Set();checks.forEach(x=>{const k=x.level+'|'+x.title+'|'+x.detail;if(!seen.has(k)){seen.add(k);unique.push(x)}});
 return{checks:unique,blocks:unique.filter(x=>x.level==='block').length,warnings:unique.filter(x=>x.level==='warning').length,info:unique.filter(x=>x.level==='info').length};
}
/* TSS estimado desde los pasos de cada sesión. Intensidad de cada paso = punto medio del rango de su zona
   (modelo personalizado de 7 zonas del perfil), como calcula Intervals.icu. Sustituye al IF fijo por sesión.
   Fuerza y eventos no se calculan aquí. Son estimaciones: se validan con los Workouts creados en Intervals.icu. */
/* v60 · Escala del TSS. El objetivo semanal parte de la carga real (Intervals, con variabilidad de potencia). La estimación usa
   el punto medio de cada paso, como un Workout. Con tus 39 salidas fáciles de 90 días: 51 TSS/h reales frente a 44 TSS/h en escala Workout
   (Z2 al 66 %) → factor ≈ 0,85. El objetivo se convierte a escala Workout; la estimación no se infla.
   Los calentamientos Z1–Z2 se mantienen con el punto medio del rango (sin suelo artificial en Z1): subirlo duplicaría la corrección. */
let TSS_CAL=TSS_INTERVALS_SCALE?1:0.85,TSS_CAL_INFO={n:0,source:'valor por defecto'};
function tssScaleNote(){
 const i=TSS_CAL_INFO||{};
 if(TSS_CAL<.995)return 'TSS esperados calibrados con '+(i.n?i.n+' salidas Z2 de más de 1,5 h de tus últimos 56 días ('+fmtP(i.real,0)+' TSS/h reales frente a '+fmtP(i.mid,0)+' que da el Workout)':'el valor por defecto')+': un Workout creado en Intervals mostrará ≈ '+Math.round((1-TSS_CAL)*100)+' % menos porque usa el punto medio de cada rango.';
 const dif=(i.n&&i.mid>0&&i.real>0)?Math.round((i.real/i.mid-1)*100):null;
 return 'TSS en la escala de Intervals.icu: cada paso se calcula con el punto medio de su rango, igual que un Workout creado allí. El objetivo semanal y el ajuste de volumen usan esa misma escala, sin factor de corrección.'+(dif!=null&&dif>=3?' Tus salidas Z2 largas de los últimos 56 días dieron '+fmtP(i.real,0)+' TSS/h frente a '+fmtP(i.mid,0)+' del punto medio (+'+dif+' %): rodar en la parte alta del rango sube el TSS real, pero el plan no lo da por supuesto ni sube la intensidad para alcanzar la cifra.':'');
}
const ZB_TSS={Z1:[0,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,135]};
function zoneMidIF(zone){const k=String(zone||'').match(/Z[1-7]/g);if(!k)return null;return(ZB_TSS[k[0]][0]+ZB_TSS[k[k.length-1]][1])/200}
function tssFromSteps(steps){return Math.round((Array.isArray(steps)?steps:[]).reduce((a,st)=>{const f=zoneMidIF(st.zone);return f==null?a:a+(Number(st.min)||0)/60*f*f*100},0)*10)/10}
function fixTssFromSteps(x){if(!x||x.priority==='fuerza'||x.priority==='event'||!Array.isArray(x.steps)||!x.steps.length)return;const v=tssFromSteps(x.steps);if(v>0)x.estimatedTss=v}
function itemTss(x,phase){try{const tmp={hours:x.hours,priority:x.priority,type:x.type,zone:x.zone,objective:x.objective,intervalSpec:x.intervalSpec?JSON.parse(JSON.stringify(x.intervalSpec)):null,longRideSpec:x.longRideSpec?{...x.longRideSpec}:null};const v=tssFromSteps(buildSessionSteps(tmp,phase));if(v>0)return v}catch(e){}return x.hours*x.ifac*x.ifac*100}
/* ===== v59 · Descarga adaptativa =====
   La semana 4 se genera como PROVISIONAL (profundidad por defecto). Al terminar la semana 3 se actualizan los datos de Intervals y se
   replanifica desde esa fecha: la profundidad del volumen y la activación de intensidad se ajustan al estado de recuperación.
   Profundidades de partida (hipótesis a calibrar con las evaluaciones de cada ciclo): recuperación normal 75 %,
   precaución 65 %, recuperación comprometida 55 % del volumen habitual. Sin datos suficientes se mantiene la profundidad por defecto. */
function deloadPrimeFor(gk,pf){
 if(gk==='general')return{kind:'sweet'};
 if(gk!=='development'&&gk!=='specific')return null;
 const spec=(pf==='llano'||pf==='montana')?{pattern:'steady',sets:2,workMin:5,recoveryMin:5,zone:'Z5',label:'Activación en Threshold (Z5)'}:pf==='rompepiernas'?{pattern:'surges',sets:3,workMin:5,recoveryMin:2,zone:'Z3–Z4',label:'Activación con cambios de ritmo'}:pf==='alta-montana'?{pattern:'steady',sets:2,workMin:8,recoveryMin:5,zone:'Z3',label:'Activación en Paso (Z3)'}:null;
 return spec?{kind:'profile',spec}:{kind:'sweet'};
}
function pickPrimeDay(days,minMin,minDate){const fd=days.filter(x=>x.session&&x.session.priority==='fondo').map(x=>x.index),dist=x=>fd.length?Math.min(...fd.map(i=>Math.abs(i-x.index))):7;return days.filter(x=>x.session&&x.session.priority==='volumen'&&!x.secondarySession&&!x.postNight&&Number(x.session.hours)*60>=minMin&&(!minDate||x.date>=minDate)).sort((a,b)=>dist(b)-dist(a)||a.index-b.index)[0]}
function placeDeloadPrime(days,prime,minDate){
 if(!prime)return null;let hv;
 if(prime.kind==='profile'){const p=prime.spec,blk=p.pattern==='surges'?p.sets*5+(p.sets-1)*p.recoveryMin:p.sets*p.workMin+(p.sets-1)*p.recoveryMin;hv=pickPrimeDay(days,15+10+blk+25,minDate);
  if(hv){hv.session.profilePrime=p;hv.session.type='Rodaje Z2 con activación de perfil';hv.session.objective='Mantener un estímulo corto de intensidad en la descarga: '+(p.pattern==='surges'?p.sets+' cambios de ritmo (4 min en Z3 + 1 min en Z4)':p.sets+' × '+p.workMin+' min en '+p.zone)+' dentro de un rodaje Z2, sin fatiga residual.'}}
 else{hv=pickPrimeDay(days,60,minDate);if(hv){hv.session.sweetPrime=true;hv.session.type='Rodaje Z2 con activación Sweet Spot';hv.session.objective='Mantener un estímulo corto de intensidad en la descarga: 2 × 5 min en Sweet Spot dentro de un rodaje Z2, sin fatiga residual.'}}
 return hv||null}
function deloadNote(c,w){const d=w&&w.deload;if(!d)return '';const pct=x=>Math.round(x*100)+' %';
 if(d.provisional)return 'Descarga provisional: volumen por defecto ≈ '+pct(d.depth)+' del habitual. Al terminar la semana 3 (desde el '+plus(c.start,21)+') actualiza los datos de Intervals y replanifica desde esa fecha: la profundidad y la activación de intensidad se ajustarán a tu estado.';
 const lab={stable:'recuperación normal',moderate:'precaución',high:'recuperación comprometida',limited:'datos insuficientes'}[d.level]||'estado actual';
 return 'Descarga ajustada el '+d.adjustedOn+' ('+lab+'): volumen ≈ '+pct(d.appliedDepth)+' del habitual'+(d.level==='limited'?' (sin datos suficientes: se mantiene la profundidad por defecto)':'')+'.'}
function plannerFtp(){try{return typeof FREG!=='undefined'&&Array.isArray(FREG)&&FREG.length?Number(FREG.slice().sort((a,b)=>String(a.d).localeCompare(String(b.d))).at(-1).ftp)||297:297}catch(e){return 297}}
function plannerZone(zone){
 const map={Z1:[0,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,null]},NM={Z1:'Recuperación activa',Z2:'Endurance',Z3:'Paso',Z4:'Sweet Spot',Z5:'Threshold',Z6:'VO₂ máx.',Z7:'Anaeróbico'};
 const keys=String(zone||'').match(/Z[1-7]/g)||[];if(!keys.length)return zone||'Según sensaciones';
 const ftp=plannerFtp(),ranges=keys.map(k=>{const r=map[k];if(!r)return k;const lo=Math.round(ftp*r[0]/100),hi=r[1]==null?null:Math.round(ftp*r[1]/100);return `${k} ${NM[k]} (${r[0]}${r[1]!=null?'–'+r[1]:'+'}% FTP · ${lo}${hi!=null?'–'+hi:'+'} W)`});
 return ranges.join(' / ')
}
/* v61 · Prescripción de fuerza a partir del registro de la web (Fuerza) */
const RXP={
 general:{sets:3,main:[8,10],acc:[10,12],hi:[12,15],rir:3,rirTxt:'3',lab:'base',obj:'Construir fuerza-resistencia y técnica: carga con la que completes el rango a RIR 3. Sube cuando completes el techo del rango con RIR 3 o más.'},
 development:{sets:3,main:[6,8],acc:[8,10],hi:[10,12],rir:2,rirTxt:'2–3',lab:'desarrollo',obj:'Fuerza submáxima para escalada y esfuerzos prolongados: rangos más bajos y carga algo mayor, sin llegar al fallo (RIR 2–3).'},
 specific:{sets:2,main:[5,6],acc:[8,10],hi:[10,12],rir:2,rirTxt:'2–3',lab:'mantenimiento específico',hold:true,obj:'Mantener la fuerza con poco volumen: misma carga, 2 series y sin fatiga residual para las sesiones específicas.'},
 taper:{sets:2,main:[6,8],acc:[8,10],hi:[10,12],rir:4,rirTxt:'4 o más',lab:'activación ligera',hold:true,light:true,obj:'Activación muy ligera antes de la prueba: 2 series, sin llegar al fallo y con 4 o más repeticiones en reserva.'},
 recovery:{sets:2,main:[8,10],acc:[10,12],hi:[12,15],rir:4,rirTxt:'4',lab:'reactivación',hold:true,light:true,obj:'Reactivación progresiva tras competición o descarga prolongada: carga conservadora a RIR 4.'}
};
// [clase de rango, salto mínimo de carga en kg]. La búlgara se anota por pierna.
const RXE={'Sentadilla':['main',2.5],'Peso muerto rumano':['main',2.5],'Press banca':['main',2.5],'Sentadilla búlgara':['acc',2],'Hip thrust':['acc',2.5],'Curl femoral':['acc',2.5],'Remo en máquina':['acc',2.5],'Gemelo de pie':['hi',2.5],'Gemelo sentado (sóleo)':['hi',2.5],'Face pulls':['hi',1]};
const rxN=x=>typeof x==='number'&&isFinite(x);
const rxF=x=>String(Math.round(x*100)/100).replace('.',',');
/* v193 · detalle por serie: e.sets=[{r,k,i,ok}], e.ps = series previstas y e.pr = [reps mín, reps máx] al anotar.
   s, r, k, i siguen siendo el resumen (solo series hechas): series, reps más bajas, carga más repetida (empate: la menor) y RIR más bajo (vacío si falta alguno). */
const rxDone=sets=>(Array.isArray(sets)?sets:[]).filter(x=>x&&x.ok===true&&rxN(x.r)&&x.r>0&&rxN(x.k)&&x.k>=0);
function rxSummary(sets){
 const d=rxDone(sets);if(!d.length)return{s:'',r:'',k:'',i:''};
 const n={};d.forEach(x=>n[x.k]=(n[x.k]||0)+1);
 return{s:d.length,r:Math.min(...d.map(x=>x.r)),k:Object.keys(n).map(Number).sort((a,b)=>n[b]-n[a]||a-b)[0],i:d.every(x=>rxN(x.i))?Math.min(...d.map(x=>x.i)):''};
}
// Series hechas si el detalle cuadra con el resumen; si no hay detalle (o se editó solo el resumen), null.
function rxDetail(e){
 if(!e||!Array.isArray(e.sets))return null;
 const d=rxDone(e.sets),m=rxSummary(e.sets);
 return d.length&&m.s===e.s&&m.r===e.r&&m.k===e.k&&(rxN(m.i)?m.i===e.i:!rxN(e.i))?d:null;
}
function rxVolume(e){const d=rxDetail(e);return d?d.reduce((a,x)=>a+x.r*x.k,0):e&&rxN(e.s)&&rxN(e.r)&&rxN(e.k)?e.s*e.r*e.k:0}
/* v228 (E7) · 1RM estimado (Epley con RIR). Cuentan las series hechas con repeticiones + RIR ≤ 13. */
const RM={max:13,salto:.10,n:4,cambio:.03,ej:['Sentadilla','Peso muerto rumano','Press banca','Sentadilla búlgara']};
function rxRmEntry(e){
 if(!e||e.red)return null; // pierna reducida: no entra en la tendencia
 const det=rxDetail(e),sets=det||(rxN(e.r)&&rxN(e.k)?[{r:e.r,k:e.k,i:e.i}]:[]);let best=null;
 sets.forEach(x=>{if(!rxN(x.i)||!rxN(x.r)||!rxN(x.k)||x.k<=0||x.r<=0||x.r+x.i>RM.max)return;const v=x.k*(1+(x.r+x.i)/30);if(!best||v>best.raw)best={raw:v,k:x.k}});
 return best?{v:Math.round(best.raw*2)/2,raw:best.raw,k:best.k}:null;
}
function rxRm(log,name){
 const all=[];Object.keys(log||{}).forEach(key=>{const s=log[key];if(!/^w\d+[AB]$/.test(key)||!s||!Array.isArray(s.ex))return;
  s.ex.forEach(e=>{if(e&&e.n===name){const x=rxRmEntry(e);if(x)all.push(Object.assign({date:s.d||'',key},x))}})});
 const ord=k=>{const m=/^w(\d+)([AB])$/.exec(k);return+m[1]*2+(m[2]==='B'?1:0)};
 all.sort((a,b)=>a.date&&b.date&&a.date!==b.date?(a.date<b.date?-1:1):ord(a.key)-ord(b.key));
 if(!all.length)return{points:[],seg:[],status:'sin',text:'Sin estimación'};
 let from=0,restart=false;for(let i=1;i<all.length;i++)if(Math.abs(all[i].raw/all[i-1].raw-1)>RM.salto){from=i;restart=true}
 const seg=all.slice(from),last=seg[seg.length-1];let status,text;
 if(seg.length<RM.n){status='faltan';text='Faltan datos ('+seg.length+' de '+RM.n+')'}
 else{let jumps=0;for(let i=1;i<seg.length;i++)if(seg[i].k!==seg[i-1].k)jumps++;
  const d=last.raw/seg[0].raw-1;
  status=jumps<=1||Math.abs(d)<RM.cambio?'estable':d>0?'sube':'baja';text=status==='estable'?'Estable':status==='sube'?'Sube':'Baja'}
 return{points:all,seg,last,status,text,restart};
}
window.AFFSETS={summary:rxSummary,done:rxDone,detail:rxDetail,volume:rxVolume,rm:rxRm,rmEntry:rxRmEntry,rmNames:RM.ej.slice()};
function rxHistory(name,beforeISO){
 const api=window.FZAPI,out=[];if(!api)return out;
 const L=api.log();
 Object.keys(L).forEach(key=>{
  const m=/^w(\d+)([AB])$/.exec(key),ses=L[key];if(!m||!ses||!Array.isArray(ses.ex))return;
  // Sin fecha en la sesión: se supone el final de esa semana, para no contarla como historial de sí misma.
  const date=/^\d{4}-\d{2}-\d{2}$/.test(ses.d||'')?ses.d:new Date(api.ws+(+m[1]*7+6)*864e5).toISOString().slice(0,10);
  if(date>=beforeISO)return;
  ses.ex.forEach(e=>{if(!e||e.n!==name||!rxN(e.s)||!rxN(e.r)||!rxN(e.k)||e.s<=0||e.r<=0||e.k<=0)return;
   const det=rxDetail(e);
   out.push({date,red:!!e.red,desc:!!e.desc,s:e.s,r:e.r,k:e.k,i:rxN(e.i)?e.i:NaN,det,ps:det&&rxN(e.ps)&&e.ps>0?e.ps:det?e.sets.length:null,pr:det&&Array.isArray(e.pr)?e.pr:null})})});
 return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
}
// Carga prevista para un ejercicio: progresión doble con la última sesión registrada como ancla.
function rxLoad(h,rng,rirT,inc,P,deload,gap){
 const last=h[h.length-1],prev=h[h.length-2],lo=rng[0],hi=rng[1],mid=Math.round((lo+hi)/2),hasI=rxN(last.i);
 const fl=x=>Math.max(inc,Math.floor(x/inc+1e-9)*inc);
 const e1=last.k*(1+Math.min(last.r+(hasI?last.i:rirT),20)/30);   // Epley con las reps en reserva
 const conv=R=>fl(e1/(1+(R+rirT)/30));
 // v193: con detalle, el rango se reconoce por el guardado al anotar (o por la mejor serie), no por la peor.
 const near=r=>r>=lo-1&&r<=hi+1;
 const same=!last.det?near(last.r):last.pr?last.pr[0]===lo&&last.pr[1]===hi:near(Math.max(...last.det.map(x=>x.r)));
 const low=x=>x.r<lo||(rxN(x.i)&&x.i<rirT-1);
 // v193: con detalle, una sesión queda «por debajo» solo si lo están más de la mitad de las series hechas.
 const bad=x=>x.det?x.det.filter(low).length*2>x.det.length:low(x);
 if(gap>=21)return{k:Math.max(inc,last.k-inc),est:false,why:'pausa de '+gap+' días: retoma una unidad por debajo, sin progresar'};
 if(P.light||!same)return{k:conv(mid),est:true,why:P.light?'carga estimada para el RIR objetivo':'cambio de rango de repeticiones: carga estimada con tu última sesión'};
 if(P.hold||deload)return{k:last.k,est:false,why:deload?'descarga: misma carga, una serie menos y más RIR':'mantiene la carga'};
 if(last.det){
  const n=last.det.length,missing=n<last.ps,noI=last.det.some(x=>!rxN(x.i));
  if(!missing&&!noI&&last.det.every(x=>x.r>=hi&&x.i>=rirT&&x.k>=last.k))return{k:last.k+inc,est:false,why:'todas las series a '+hi+' reps o más con RIR '+rxF(rirT)+' o más: sube '+rxF(inc)+' kg'};
  if(bad(last)&&prev&&bad(prev))return{k:Math.max(inc,last.k-inc),est:false,why:'dos sesiones seguidas con más de la mitad de las series por debajo del objetivo: baja '+rxF(inc)+' kg'};
  return{k:last.k,est:false,why:bad(last)?'más de la mitad de las series por debajo del objetivo: repite la carga':missing?'hechas '+n+' de '+last.ps+' series previstas: repite la carga':noI?'falta el RIR en alguna serie: repite la carga':'repite la carga: sube cuando todas las series lleguen a '+hi+' reps con RIR '+rxF(rirT)+' o más'};
 }
 if(!hasI)return{k:last.k,est:false,why:'RIR no registrado en la última sesión: mantiene la carga'};
 if(last.r>=hi&&last.i>=rirT){return{k:last.k+inc,est:false,why:'completaste '+hi+' reps con RIR '+rxF(last.i)+': sube '+rxF(inc)+' kg'}}
 if(bad(last)&&prev&&bad(prev))return{k:Math.max(inc,last.k-inc),est:false,why:'dos sesiones seguidas por debajo del objetivo: baja '+rxF(inc)+' kg'};
 return{k:last.k,est:false,why:bad(last)?'por debajo del objetivo: repite la carga':'repite la carga y busca superar '+last.r+' reps'};
}
function rxLine(r){return r.n+' · '+r.s+' × '+r.rr+' · '+r.kTxt+' · RIR '+r.rir+(r.last?' — última: '+r.last+'. ':' — ')+r.why.charAt(0).toUpperCase()+r.why.slice(1)+'.'}
/* v229 (E7) · bloque pesado: 8 semanas antes de las 4 previas a desarrollo (6–8 y 5–6), y 6–8 hasta desarrollo. Solo principales. Todo se cuenta desde la prueba A. */
const HEAVY={1:{main:[6,8],rir:2,rirTxt:'2–3'},2:{main:[5,6],rir:2,rirTxt:'2'},3:{main:[6,8],rir:2,rirTxt:'2–3'}};
const EXTRA_B=['Hip thrust','Curl femoral'];
const lunesDe=iso=>plus(iso,-((new Date(iso+'T12:00:00').getDay()+6)%7));
function bloqueDe(ws){
 const A=anchorBlocks(planningCompetitionBlocks()).filter(b=>b.start>ws).sort((a,b)=>a.start.localeCompare(b.start))[0];if(!A)return null;
 const x=plus(A.start,-105),dev=lunesDe(x)===x?x:plus(lunesDe(x),7),d=daysBetween(ws,dev);
 return d>0&&d<=84?{id:dev,stage:d>56?1:d>28?2:3}:null;
}
const bloqueResp=id=>state.fzBloque&&state.fzBloque.id===id?state.fzBloque.r:'';
function strengthRxFor(session,date,gk,deloadWeek,today,opt){
 opt=opt||{};
 const api=window.FZAPI;if(!api||!api.tpl)return null;
 const tpl=session.template===2?'B':'A';let names=api.tpl[tpl];if(!Array.isArray(names)||!names.length)return null;
 const cfz=session.corta&&session.corta.fz||'';if(cfz==='pierna')names=names.filter(n=>!['Press banca','Remo en máquina','Face pulls'].includes(n)); // v206
 const P=RXP[gk]||RXP.general,deload=!!deloadWeek&&!P.light,single=!!opt.single&&!P.light,H=HEAVY[opt.stage]||null;
 if(single&&opt.extra&&tpl==='A'){const i=names.indexOf('Peso muerto rumano');names=names.slice();names.splice(i<0?names.length:i+1,0,opt.extra)} /* v229: A más uno de la B */
 const sets=single?2:Math.max(2,P.sets-(deload?1:0));
 const rirDe=R=>{let t=R.rir+(deload?1:0),x=deload?(R.rir+1)+'–'+(R.rir+2):R.rirTxt;if(single&&t<=3){t=3;x='3–4'}return{t,x}};
 const rows=names.map(n=>{
  const c=RXE[n]||['acc',2.5],R=H&&c[0]==='main'?H:P,rng=c[0]==='main'?R.main:c[0]==='hi'?P.hi:P.acc,{t:rirT,x:rirTxt}=rirDe(R),rr=rng[0]+'–'+rng[1];
  const todo=rxHistory(n,date),entera=todo.filter(x=>!x.red),sinDesc=entera.filter(x=>!x.desc),h=sinDesc.length?sinDesc:entera.length?entera:todo,row={n,s:sets,rr,rng:[rng[0],rng[1]],rir:rirTxt,extra:single&&n===opt.extra,desc:deload&&!opt.paron,k:null,kTxt:'carga de prueba',est:false,why:'sin registro previo: elige un peso con el que completes el rango a RIR '+(rirT+1)+' y anótalo',last:''};
  if(h.length){const l=todo[todo.length-1],r=rxLoad(h,rng,rirT,c[1],P,deload,Math.max(0,daysBetween(l.date,today&&today<date?today:date)));
   row.k=r.k;row.est=r.est;row.kTxt=(r.est?'≈':'')+rxF(r.k)+' kg'+(n==='Sentadilla búlgara'?' por pierna':'');row.why=r.why;
   const d=l.det;
   if(row.desc)row.why=(r.why.indexOf('descarga:')===0?'descarga: misma carga y una serie menos':r.why)+'; para en RIR '+rirTxt+' aunque salgan menos repeticiones';
   row.lastRed=l.red;row.last=d?d.map(x=>x.r).join('/')+' @ '+(d.every(x=>x.k===d[0].k)?rxF(d[0].k):d.map(x=>rxF(x.k)).join('/'))+' kg'+(d.some(x=>rxN(x.i))?' (RIR '+d.map(x=>rxN(x.i)?rxF(x.i):'–').join('/')+')':''):l.s+'×'+l.r+' @ '+rxF(l.k)+' kg'+(rxN(l.i)?' (RIR '+rxF(l.i)+')':'')}
  return row});
 const lines=rows.map(rxLine);
 const rm=H?rirDe(H).x:rirDe(P).x,ra=rirDe(P).x,rirTxt=rm===ra?rm:rm+' / '+ra;
 const rirLargo=rm===ra?'RIR '+rm:'RIR '+rm+' en los principales y '+ra+' en el resto';
 const tags=(H?' · bloque pesado':'')+(deload?' · descarga':'');
 const obj=H?'Bloque pesado: sentadilla, peso muerto rumano y press banca a '+H.main[0]+'–'+H.main[1]+' repeticiones, sin llegar al fallo y solo con técnica estable y sin molestias. El resto, como en base.':single?'Mantener la fuerza con poco volumen: 2 series, A más un ejercicio de la B, sin subir carga salvo que completes el techo del rango.':P.obj;
 return{tpl,label:P.lab,deload,sets,rirTxt,bloque:H?'Bloque pesado '+H.main[0]+'–'+H.main[1]:'',obj:obj+' Separar al menos 48 h de otra sesión de fuerza.',
  sum:P.lab+tags+': '+sets+' series por ejercicio, '+rirLargo,
  head:'Sesión '+tpl+' ('+P.lab+tags+'): '+sets+' series por ejercicio a '+rirLargo+'. Prescripción calculada con tu registro de fuerza; las cargas con ≈ son estimaciones.',
  rows,lines};
}
function applyStrengthRx(c){
 if(!c||!Array.isArray(c.weeks))return;
 const today=localISO(),seen=new Set();   // ejercicios ya previstos en sesiones próximas: las siguientes dependen de que anotes esas
 const virt={}; /* v229: alternancia de hip thrust y curl femoral */
 c.weeks.forEach((w,wi)=>{
  const gk=gkOf(w.phase||'general'),list=[];
  (w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&s.priority==='fuerza'&&Number(s.hours)>0)list.push({s,date:d.date})}));
  list.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  // Una sesión por semana = A; dos = A y B.
  list.forEach((x,i)=>{x.s.template=list.length===1?1:(i%2)+1});
  list.forEach(x=>{
   const par=!!(x.s.paron&&x.s.paron.fz),ws=lunesDe(x.date),opt={paron:par};
   const B=(w.phase||'general')==='general'&&!par?bloqueDe(ws):null;
   if(B&&bloqueResp(B.id)==='si'&&!(state.fzBase&&state.fzBase[ws]))opt.stage=B.stage;
   if(list.length===1&&!par){opt.single=true;
    if(!x.s.corta){const ult=n=>{const h=rxHistory(n,ws);return virt[n]||(h.length?h[h.length-1].date:'')};opt.extra=ult(EXTRA_B[0])<=ult(EXTRA_B[1])?EXTRA_B[0]:EXTRA_B[1]}}
   const rx=strengthRxFor(x.s,x.date,gk,wi===3||!!w.deload||par,today,opt);if(!rx)return;
   if(x.date>=today&&opt.extra&&rx.rows.some(r=>r.extra))virt[opt.extra]=x.date;
   if(x.s.paron&&x.s.paron.fz){const pz=t=>String(t).replace(/ · descarga/g,' · vuelta');rx.sum=pz(rx.sum);rx.head=pz(rx.head);rx.label=pz(rx.label)} /* v226 */
   if(x.date>=today){rx.rows.forEach(r=>{if(seen.has(r.n)){r.prov=true;r.why+=' (provisional: se recalcula al anotar la sesión anterior)'}seen.add(r.n)});rx.lines=rx.rows.map(rxLine)}
   if(x.s.piernaRed)rxReducir(rx); /* v228 */
   const sp=n=>(x.s.steps||[]).find(y=>y.name===n)||null;rx.extra={mov:sp('Movilidad y activación'),core:sp('Estabilidad del tronco')};
   if(x.s.corta){const t=x.s.corta.fz==='pierna'?'versión corta: solo pierna':'versión corta: sin core';rx.sum+=' · '+t;rx.head=(x.s.corta.fz==='pierna'?'SOLO PIERNA: mismas series, cargas y RIR. ':'Sin el bloque de tronco. ')+rx.head}
   x.s.strengthRx=rx;x.s.type='Fuerza · Sesión '+rx.tpl+' ('+rx.label+(rx.deload?' · descarga':'')+')';x.s.objective=rx.obj;
   const st=(x.s.steps||[]).find(y=>y.name==='Fuerza principal');if(st){st.detail=rx.head;st.rx=rx.lines}});
 });
}
/* v228 (E7) · pierna reducida: 2 series, misma carga, parando a RIR 4. */
const RX_PIERNA=['Sentadilla','Peso muerto rumano','Gemelo de pie','Sentadilla búlgara','Hip thrust','Curl femoral','Gemelo sentado (sóleo)'];
function rxReducir(rx){
 rx.red=true;rx.rows.forEach(r=>{if(!RX_PIERNA.includes(r.n))return;r.s=2;r.rir='4';r.red=true;r.why='pierna reducida: misma carga; para a RIR 4 aunque salgan menos repeticiones'});
 rx.lines=rx.rows.map(rxLine);rx.sum+=' · pierna reducida';rx.head='PIERNA REDUCIDA: 2 series en los ejercicios de pierna, misma carga, parando a RIR 4 aunque salgan menos repeticiones. '+rx.head;
}
/* v182 · huecos de bloque. d = días desde el inicio del bloque hasta el objetivo. */
const BLK_SLOTS=[
  {id:'A',lo:50,hi:75,len:[2,3,3],opts:[{h:[5,4,3],p:[0,30,0]}]},
  {id:'B',lo:36,hi:49,len:[2,3,4],opts:[{h:[5.5,4,4,3],p:[30,40,40,0]},{h:[5.5,4,4],p:[30,40,40]}]},
  {id:'C',lo:36,hi:42,len:[2,2,2],pair:true,normal:true,opts:[{h:[4,3],p:[0,40]}]},
  {id:'D',lo:15,hi:21,len:[2,3,3],pair:true,opts:[{h:[6,4,3],p:[0,40,0]},{h:[6,4],p:[0,40]}]}
 ];
const BLK_PASO_MAX=120,BLK_TSS_MAX=1.15;
/* v183 · orden de colocación cuando la descarga obliga a mover algún hueco */
const BLK_PRIO=['B','D','A','C'],BLK_DESPLAZA=7,BLK_MIN_DTG=15;
const blkNom=s=>(s.id==='C'?'par de ':'bloque de ')+s.lo+'–'+s.hi+' días antes';
/* Horas de la etapa más larga registrada (null si no hay ninguna) */
function blkStageHours(g){
 const st=Array.isArray(g&&g.stages)?g.stages:[];let v=st.map(x=>Number(x&&x.durationHours)).filter(x=>Number.isFinite(x)&&x>0);
 let faltan=st.length-v.length;
 if(!v.length&&st.length<=1){const t=Number(g&&(g.totalHours||g.durationHours))||0;if(t>0){v=[t];faltan=0}}
 return{h:v.length?Math.max(...v):null,faltan:Math.max(0,faltan)};
}
/* Opciones del hueco recortadas a la longitud que admite el objetivo */
function blkOpts(slot,maxRun,level){
 let len=slot.len[maxRun>=4?2:maxRun===3?1:0];if(slot.id==='B'&&level!=='normal')len=Math.min(len,3);
 const seen={};return slot.opts.map(o=>({h:o.h.slice(0,len),p:o.p.slice(0,len)})).filter(o=>!seen[o.h.length]&&(seen[o.h.length]=true));
}
/* Horas previstas. base = etapa más larga entre 3 y 6 h (6 si no hay horas registradas). byH = sin frenos (se usa para la disponibilidad exigida). */
function blkHours(id,tpl,H,longest,level){
 const base=H==null?6:Math.max(3,Math.min(6,H)),first=id==='D'?base:id==='C'?Math.min(4,base):Math.max(3,base-(id==='A'?1:.5));
 let f=first;
 if(id==='D')f=Math.min(first,(longest!=null&&longest>=5&&level==='normal')?6:5.5);
 else if(id==='A'||id==='B')f=Math.min(first,longest!=null?Math.floor((longest+1)*4)/4:5);
 const cap=H!=null?Infinity:longest!=null?Math.floor(Math.min(longest,6)*4)/4:3; // sin horas: nunca más que la salida más larga reciente
 return{byH:tpl.map((h,n)=>n?Math.min(h,first):first),final:tpl.map((h,n)=>Math.min(n?Math.min(h,f):f,cap))};
}
function blkPlan(o){
 const map=new Map(),blocks=[],days=[],avisos=[],form=o.form;let guard=null;
 for(let w=0;w<4;w++){
  const info=phaseForWeek(form,o.goal,w),codes=o.weeks[w];
  codes.forEach((code,i)=>{const cfg=form.daySettings?.[w]?.[i]||{hours:3,holiday:false},date=plus(form.start,w*7+i);
   const prev=i>0?codes[i-1]:(w>0?o.weeks[w-1][6]:o.vispera||'');
   days.push({date,w,i,code,hours:Math.max(0,Math.min(24,Number(cfg.hours)||0)),holiday:!!cfg.holiday,postNight:prev==='N'&&code!=='N',info})});
 }
 const goalOf=info=>info.focusBlock&&info.demandProfile?.profile==='alta-montana'?info.focusBlock:null;
 const runOf=g=>Number(g&&g.maxRun)||0;
 // descarga previa a un ciclo con bloques: sin test ni activación en sus dos últimos días
 {const g=goalOf(days[27].info);if(g&&runOf(g)>=2){const d=daysBetween(plus(form.start,28),g.start);if(d>=36&&d<=75)guard=plus(form.start,26)}}
 const ev=d=>o.eventByDate[d];
 const usable=x=>{const g=goalOf(x.info);return !!g&&x.w<3&&['development','specific'].includes(x.info.gk)&&(x.code==='D'||x.holiday)&&x.code!=='N'&&!x.postNight&&!map.has(x.date)&&!ev(x.date)
   &&![-1,-2].some(k=>ev(plus(x.date,k)))&&!(ev(plus(x.date,1))&&['A','B'].includes(ev(plus(x.date,1)).competitionPriority))};
 const level=o.ready.level;
 const longestBefore=date=>{const h=o.acts.filter(a=>a&&a.d>=plus(date,-35)&&a.d<date&&/bici|bike|ride|cicl/i.test(String(a.ty||''))).map(a=>(Number(a.s)||0)/3600);return h.length?Math.max(...h):null};
 const longAt=date=>longestBefore(date)??o.longest;
 // semanas de carga del modelo 3:1 (también en los ciclos anterior y siguiente)
 const carga=date=>((daysBetween(form.start,date)%28)+28)%28<21;
 const cabe=(s,n)=>Array.from({length:n},(_,k)=>k).every(k=>carga(plus(s,k)));
 const cycleEnd=plus(form.start,27);
 const goals=[];days.forEach(x=>{const g=goalOf(x.info);if(g&&!goals.some(y=>y.start===g.start))goals.push(g)});
 const note=t=>{if(!avisos.includes(t))avisos.push(t)};
 if(level!=='caution')goals.forEach(g=>{
  const maxRun=runOf(g),{h:H,faltan}=blkStageHours(g);
  if(H==null)note(g.name+': no hay horas registradas en '+(maxRun>=2?'sus etapas':'la prueba')+'. No se supera tu salida más larga de los últimos 35 días (máx. 6 h). Rellénalas en Pruebas.');
  else if(faltan)note(g.name+': faltan las horas de '+faltan+' etapa(s); se usa la más larga de las registradas.');
  if(maxRun<2)return;
  const mine=run=>{const x=goalOf(run[0].info);return !!x&&x.start===g.start};
  // huecos cuya ventana queda ocupada por la descarga: se admite empezar hasta 7 días antes o después (nunca a < 15 días)
  const plan=BLK_SLOTS.filter(s=>!(s.normal&&level!=='normal')).map(slot=>{
   const opts=blkOpts(slot,maxRun,level),min=Math.min(...opts.map(x=>x.h.length));
   const win=Array.from({length:slot.hi-slot.lo+1},(_,k)=>plus(g.start,-(slot.hi-k)));
   const moved=!win.some(s=>cabe(s,min));
   let starts=win;
   if(moved){starts=[];for(let k=1;k<=BLK_DESPLAZA;k++)[plus(win[0],-k),plus(win[win.length-1],k)].forEach(s=>{if(daysBetween(s,g.start)>=BLK_MIN_DTG&&cabe(s,min))starts.push(s)})}
   return{slot,opts,moved,starts,win,here:win.some(s=>s>=form.start&&s<=cycleEnd)||starts.some(s=>s>=form.start&&s<=cycleEnd)};
  });
  const anyMoved=plan.some(x=>x.moved&&x.here);
  if(anyMoved)plan.sort((a,b)=>BLK_PRIO.indexOf(a.slot.id)-BLK_PRIO.indexOf(b.slot.id));
  const gapOk=(run,slot)=>blocks.every(b=>{
   const a0=run[0].date,a1=run[run.length-1].date,b0=b.dates[0],b1=b.dates[b.dates.length-1];
   if(!anyMoved&&!(slot.id==='C'&&b===blocks[blocks.length-1]))return true;
   return daysBetween(b1,a0)>=5||daysBetween(a1,b0)>=5});
  plan.forEach(({slot,opts,moved,starts,here})=>{
   if(moved&&!starts.length){if(here)note(g.name+': sin '+blkNom(slot)+'. La descarga ocupa su ventana y no hay semana de carga a 7 días o menos.');return}
   let placed=false,corto=false;
   for(const opt of opts){
    const found=[];
    for(const s of starts){
     const k=daysBetween(form.start,s);if(k<0||k+opt.h.length>28)continue;
     const run=days.slice(k,k+opt.h.length);if(!mine(run))continue;
     const H0=blkHours(slot.id,opt.h,H,longAt(run[0].date),level);
     // disponibilidad exigida: las horas previstas, sin pedir más que el mínimo fijo de la v182 (5/4 h el día 1, 3 h el resto)
     if(!run.every((x,n)=>usable(x)&&x.hours>=Math.min(n===0?(slot.id==='C'?4:5):3,H0.byH[n])))continue;
     if(!gapOk(run,slot))continue;
     if(Math.min(run[0].hours,H0.final[0])<3){corto=true;continue}
     found.push(run);
    }
    if(!found.length)continue;
    // en una pareja se prefiere la que deja un día para la calidad ≥ 48 h antes, en la misma semana
    const last=blocks.length?blocks[blocks.length-1].dates.slice(-1)[0]:null;
    const fitsQ=run=>days.some(x=>x.w===run[0].w&&x.hours>=1.9&&!x.postNight&&x.code!=='N'&&!ev(x.date)&&daysBetween(x.date,run[0].date)>=2&&(!last||daysBetween(last,x.date)>=5));
    const dist=run=>{const s=run[0].date;return moved?Math.min(Math.abs(daysBetween(s,plus(g.start,-slot.hi))),Math.abs(daysBetween(s,plus(g.start,-slot.lo)))):0};
    if(moved)found.sort((a,b)=>dist(a)-dist(b)||a[0].date.localeCompare(b[0].date));
    const run=(slot.pair&&found.find(fitsQ))||found[0];
    const hours=blkHours(slot.id,opt.h,H,longAt(run[0].date),level).final.map((v,n)=>Math.min(run[n].hours,v));
    const b={id:slot.id+'-'+run[0].date,slot:slot.id,dates:run.map(x=>x.date),hours,paso:opt.p.slice()};
    blocks.push(b);run.forEach((x,n)=>map.set(x.date,{b,n}));placed=true;
    if(moved)note(g.name+': '+blkNom(slot)+' movido por la descarga; empieza el '+dateLabel(run[0].date)+'.');
    break;
   }
   if(!placed&&corto)note(g.name+': sin '+blkNom(slot)+'. Tus salidas recientes no permiten un primer día de 3 h.');
   else if(!placed&&moved&&starts.some(s=>s>=form.start&&s<=cycleEnd))note(g.name+': en este ciclo no cabe el '+blkNom(slot)+'. La descarga ocupa su ventana y no hay días libres válidos a 7 días o menos (o quedan a menos de 5 días de otro bloque).');
  });
  blocks.sort((a,b)=>a.dates[0].localeCompare(b.dates[0]));
 });
 /* v183 · objetivo de una etapa: sin bloque; solo cambian las horas de la salida larga (mismas ventanas, horas y frenos) */
 const oneWin=date=>{if(level==='caution')return null;const x=days.find(d=>d.date===date);if(!x||x.w===3||!['development','specific'].includes(x.info.gk))return null;
  const g=goalOf(x.info);if(!g||runOf(g)>=2)return null;const d=daysBetween(date,g.start),s=BLK_SLOTS.find(s=>s.id!=='C'&&d>=s.lo&&d<=s.hi);if(!s)return null;
  const H=blkStageHours(g).h,v=blkHours(s.id,[0],H,longAt(date),level);return{h:v.final[0],byH:v.byH[0]}};
 const singleDay=w=>{const x=days.find(d=>d.w===w&&usable(d)&&(()=>{const v=oneWin(d.date);return v&&d.hours>=Math.min(5,v.byH)})());return x?x.date:null};
 const singleHours=date=>{const v=oneWin(date);return v?v.h:null};
 const inR=(date,from,to)=>date>=from&&date<=to;
 return{map,blocks,avisos,singleDay,singleHours,
  noQ:date=>blocks.some(b=>inR(date,plus(b.dates[0],-1),plus(b.dates[b.dates.length-1],b.dates.length>=4?4:2))),
  noSt:date=>blocks.some(b=>inR(date,plus(b.dates[0],-2),plus(b.dates[b.dates.length-1],1))),
  eve:guard!=null?plus(guard,1):null,
  noPrime:date=>(guard!=null&&date>=guard)||blocks.some(b=>inR(date,plus(b.dates[0],-2),plus(b.dates[b.dates.length-1],2)))};
}
function blkSession(b,n,hours){
 const len=b.dates.length,paso=b.paso[n]||0;
 return{type:'Bloque encadenado · día '+(n+1)+'/'+len,hours,zone:paso?'Z2–Z3':'Z2',priority:'fondo',blk:{id:b.id,n:n+1,len,paso},
  objective:'Simulación de etapas encadenadas: día '+(n+1)+' de '+len+'. '+(paso?'Z2 estable con '+paso+' min en Paso (Z3), preferiblemente en subida.':'Solo Z2.')+' Comer y beber como en carrera desde el inicio. Si hay fatiga anormal o mal sueño, acorta o descansa.',estimatedTss:0};
}
function blkTss(x,phase){if(!x||x.priority==='event'||!(Number(x.hours)>0))return 0;if(x.priority==='fuerza')return 30;if(x.priority==='test')return Number(x.estimatedTss)||0;
 const c=JSON.parse(JSON.stringify(x));const v=tssFromSteps(buildSessionSteps(c,phase));return v>0?v:Number(x.estimatedTss)||0}
/* Coloca los días de bloque de una semana y aplica el techo de TSS: primero sale el Z2 suelto, luego el día 4 (mín. 2 h), el día 3 (mín. 3 h) y por último el día 4 entero. El Paso no se recorta. */
function blkApply(days,resv,plan,target,phase){
 if(!resv.length)return null;
 const b=plan.map.get(resv[0].date).b,limit=target*BLK_TSS_MAX,heavy=resv.length>=3;
 const total=()=>days.reduce((a,d)=>a+blkTss(d.session,phase)+blkTss(d.secondarySession,phase),0);
 const put=()=>resv.forEach(d=>{const n=plan.map.get(d.date).n;d.secondarySession=null;d.session=n<b.dates.length?blkSession(b,n,b.hours[n]):null});
 const first=resv[0].date,lastD=resv[resv.length-1].date;
 if(heavy)days.forEach(d=>{if(!plan.map.has(d.date)&&!d.eventInfo&&!(d.date<first&&d.session&&d.session.priority==='calidad')){d.session=null;d.secondarySession=null}});
 put();
 const before=total(),log=[];
 const loose=()=>days.filter(d=>!plan.map.has(d.date)&&d.session&&d.session.priority==='volumen').sort((x,y)=>y.session.hours-x.session.hours)[0];
 while(total()>limit){const v=loose();if(!v)break;if(v.session.hours>1)v.session.hours=Math.round((v.session.hours-.25)*4)/4;else{v.session=v.secondarySession;v.secondarySession=null}}
 const trim=(n,min)=>{const d=resv.find(x=>plan.map.get(x.date).n===n);if(!d||!d.session)return;const h0=d.session.hours;while(total()>limit&&d.session.hours-.25>=min-1e-9)d.session.hours=Math.round((d.session.hours-.25)*4)/4;if(d.session.hours<h0)log.push('día '+(n+1)+': '+h0+' → '+d.session.hours+' h')};
 trim(3,2);trim(2,3);if(b.dates.length===2)trim(1,3);
 if(total()>limit&&b.dates.length===4&&resv.some(d=>plan.map.get(d.date).n===3)){b.dates=b.dates.slice(0,3);log.length=0;log.push('no cabe en 4 días: bloque de 3');put();trim(2,3)}
 // hueco suave tras el bloque solo si queda por debajo del TSS previsto
 if(heavy){const free=days.filter(d=>!plan.map.has(d.date)&&!d.eventInfo&&!d.session&&d.cap>=1&&daysBetween(lastD,d.date)>=2)[0];
  if(free){const h=Math.min(1.5,Math.floor(free.cap*4)/4),x={type:'Rodaje Z2 suave complementario',hours:h,zone:'Z2',priority:'volumen',objective:'Rodaje muy cómodo tras el bloque. Si las piernas no responden, descansa.',estimatedTss:0};if(total()+blkTss(x,phase)<=target)free.session=x}}
 days.forEach(d=>{const x=d.session;if(x&&Number(x.hours)>0&&x.priority!=='fuerza'&&x.priority!=='test'&&x.priority!=='event')x.estimatedTss=blkTss(x,phase)});
 const tss=total();
 return{id:b.id,dias:b.dates.length,target:Math.round(target),limit:Math.round(limit),before:Math.round(before),tss:Math.round(tss),margin:Math.round(limit-tss),over:tss>limit+.5,log};
}
/* v183 · objetivo de una etapa: ajusta las horas de la salida larga a las de la prueba. El tiempo añadido sale del Z2 suelto y se respeta el techo de TSS semanal. */
function blkOne(days,long,plan,target,phase){
 const x=long&&long.session;if(!x||x.priority!=='fondo')return;
 const want=plan.singleHours(long.date);if(want==null)return;
 const h=Math.floor(Math.min(want,long.cap)*4)/4,h0=Number(x.hours)||0;if(h<1||Math.abs(h-h0)<.25)return;
 x.hours=h;x.estimatedTss=blkTss(x,phase);
 if(h<h0)return;
 let extra=h-h0;
 const loose=()=>days.filter(d=>d!==long&&d.session&&d.session.priority==='volumen'&&d.session.hours>1).sort((a,b)=>b.session.hours-a.session.hours)[0];
 const cut=()=>{const v=loose();if(!v)return false;v.session.hours=Math.round((v.session.hours-.25)*4)/4;v.session.estimatedTss=blkTss(v.session,phase);return true};
 while(extra>=.25&&cut())extra-=.25;
 const total=()=>days.reduce((a,d)=>a+blkTss(d.session,phase)+blkTss(d.secondarySession,phase),0);
 while(total()>target*BLK_TSS_MAX&&cut());
 while(total()>target*BLK_TSS_MAX&&x.hours-.25>=Math.max(3,h0)){x.hours=Math.round((x.hours-.25)*4)/4;x.estimatedTss=blkTss(x,phase)}
}
/* v182 (E2) · medición de la respuesta del día 1 al día N. Solo lectura. */
function blkCardHtml(c){
 const g={};(c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>(d.sessions||[d.session]).forEach(s=>{if(s&&s.blk)(g[s.blk.id]=g[s.blk.id]||[]).push({d,s})})));
 const ids=Object.keys(g),av=(c.weeks||[]).flatMap(w=>w.blkAvisos||[]),avHtml=av.map(t=>'<p class="note">⚠ '+escP(t)+'</p>').join('');
  if(!ids.length)return avHtml?'<div class="card" style="margin-top:12px"><h2>Días encadenados</h2>'+avHtml+'</div>':'';
 const acts=(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act))?UP.cal.act:[],today=localISO(),nf=(v,dd)=>v==null||!isFinite(v)?'—':fmtP(v,dd||0);
 const body=ids.map(id=>{let ef1=null;const L=g[id].sort((a,b)=>a.d.date.localeCompare(b.d.date));
  return '<div style="margin-top:10px"><b>Bloque del '+dateLabel(L[0].d.date)+' ('+L.length+' días)</b>'+L.map(({d,s},i)=>{
   const a=acts.filter(x=>x.d===d.date&&/bici|bike|ride|cicl/i.test(String(x.ty||''))).sort((x,y)=>(y.s||0)-(x.s||0))[0];
   let rec='—';if(d.date<=today){try{rec=latestReadiness(d.date).label||'—'}catch(e){}}
   if(!a)return '<p class="note">Día '+(i+1)+' · '+fmtP(s.hours,2)+' h · '+(d.date<today?'sin actividad registrada':'pendiente')+'</p>';
   const ef=a.ef!=null?Number(a.ef):null;if(i===0)ef1=ef;
   return '<p class="note">Día '+(i+1)+' · TSS '+nf(a.tss)+' de '+nf(s.estimatedTss)+' · EF '+nf(ef,2)+(i&&ef!=null&&ef1?' ('+(ef>=ef1?'+':'')+nf((ef/ef1-1)*100)+' % vs. día 1)':'')+' · '+nf(a.np)+' W NP / '+nf(a.fc)+' ppm · desacople '+nf(a.dc,1)+' % · RPE <span data-blkrpe="'+d.date+'">'+nf(a.rpe)+'</span> · recuperación: '+escP(rec)+'</p>'}).join('')+'</div>'}).join('');
 return (avHtml?'<div class="card" style="margin-top:12px"><h2>Días encadenados</h2>'+avHtml+'</div>':'')+cpDetails('cpDetBlk','Respuesta a los días encadenados','<p class="note">Día 1 frente a los siguientes. Calor, terreno y sueño influyen: con 1–2 bloques es orientativo.</p>',body);
}
function blkRpe(root){const el=root.querySelectorAll('[data-blkrpe]');if(!el.length||!/^https?:$/.test(location.protocol))return;
 fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;el.forEach(e=>{const a=(j.actividades||[]).filter(x=>String(x.fecha).slice(0,10)===e.dataset.blkrpe&&x.rpe!=null).sort((x,y)=>(y.segundos||0)-(x.segundos||0))[0];if(a)e.textContent=a.rpe})}).catch(()=>{})}
/* v172 (P1) · escalera de la sesión principal en Paso (series × minutos) */
const P1_LADDER_FIT=[[3,10],[2,15],[2,20],[2,25],[2,30],[2,35],[2,40]];
/* Dosis de la semana. dGoal = días desde el inicio de la semana hasta el objetivo; ev = hay una B/C esa semana; watch = recuperación en precaución (un escalón menos). */
function p1Dose(dGoal,ev,watch){
 let main=ev?(dGoal<=21?20:25):(dGoal>=43?35:40),long=ev?0:(dGoal>=43?15:20);
 if(watch){const i=P1_LADDER_FIT.findIndex(x=>x[0]===2&&x[1]===main);if(i>0)main=P1_LADDER_FIT[i-1][1];if(long)long-=5}
 return{sets:2,work:main,rec:6,long};
}
/* B/C de las 7 semanas previas al objetivo: inicio, fin y los dos días posteriores (sin calidad). */
function p1Events(blocks,goalStart){
 const ev=(blocks||[]).filter(b=>!isA(b)&&b.start<goalStart&&daysBetween(b.start,goalStart)<=49),noQ=new Set();
 ev.forEach(b=>{noQ.add(plus(b.end,1));noQ.add(plus(b.end,2))});
 return{ev,noQ};
}
function buildSessionSteps(session,phase){
 const total=Math.max(0,Math.round((Number(session.hours)||0)*60));if(!total)return [];
 const out=[],add=(name,min,zone,detail='')=>{min=Math.max(0,Math.round(min));if(min)out.push({name,min,zone,detail})};
 if(session.blk){
  const paso=session.blk.paso||0,n=paso>=30?2:paso?1:0,wk=n?paso/n:0,rec=8,blk=n?n*wk+(n-1)*rec:0,main=Math.max(0,total-25),fin=n?Math.max(0,Math.min(15,main-blk-60)):0;
  add('Calentamiento',15,'Z1–Z2','Progresivo y cómodo.');
  add(n?'Resistencia previa':'Resistencia continua',main-blk-fin,'Z2','Ritmo estable; comer y beber como en carrera.');
  for(let i=0;i<n;i++){add('Subida sostenida '+(i+1)+'/'+n,wk,'Z3','Ritmo de etapa en Z3 (Paso), constante; sin superar Z3.');if(i<n-1)add('Recuperación entre subidas',rec,'Z2','Recuperar parcialmente manteniendo el pedaleo.')}
  add('Rodaje final',fin,'Z2','Terminar sin forzar.');add('Vuelta a la calma',10,'Z1','Soltar las piernas.');return out;
 }
 const markAerobicSubstitution=(reason,preservePriority=false)=>{
  if(session.substitution)return;
  session.substitution={fromType:session.type,fromObjective:session.objective,plannedIntervalSpec:session.intervalSpec||null,plannedLongRideSpec:session.longRideSpec||null,reason};
  session.type=preservePriority?'Salida larga aeróbica Z2 (sustitución)':'Rodaje aeróbico Z2 (sustitución)';
  session.objective=`Sustitución por Z2: ${reason} El estímulo específico original (${session.substitution.fromType||'sesión prevista'}) no se considera completado.`;
  session.zone='Z2';
  if(!preservePriority)session.priority='volumen';
  session.intervalSpec=null;session.longRideSpec=null;
  session.estimatedTss=Math.round((total/60)*.65*.65*100);
 };
 const pr=session.priority||'',type=String(session.type||'').toLowerCase();
 if(pr==='event')return [];
 if(session.dur5==='A'){
  add('Calentamiento progresivo',20,'Z2','Z1 → Z2 progresivo, cadencia libre.');
  add('Activación 3 × 1 min',6,'Z5','3 × 1 min a ≈ 110–120 % del FTP vigente con 1 min fácil entre repeticiones.');
  add('Recuperación',8,'Z1','Muy suave; bebe.');
  add('Test 5 min',5,'Z6','5 min al máximo sostenible y uniforme. Misma subida siempre. Anota la potencia media.');
  add('Rodaje',total-49,'Z2','Cómodo.');
  add('Vuelta a la calma',10,'Z1','Rodaje suave.');
  session.estimatedTss=tssFromSteps(out);
  return out;
 }
 if(session.dur5==='B'){
  const T=dur5Tiempo(session.durFtp||plannerFtp());
  add('Calentamiento',10,'Z2','Progresivo hasta ≈ '+T.w+' W.');
  add('Resistencia por kilojulios',T.z2Min-10,'Z2','≈ '+T.w+' W estables. Acaba cuando el contador marque 2.050 kJ (el tiempo es orientativo). Come y bebe desde el inicio.');
  add('Test 5 min',5,'Z6','5 min al máximo sostenible, con 2.050 kJ o más en el contador. Anota la potencia media y los kJ.');
  add('Vuelta a la calma',total-T.z2Min-5,'Z1','Rodaje suave.');
  session.estimatedTss=tssFromSteps(out);
  return out;
 }
 if(pr==='test'){
  const warm=20,act=6,rec=10,tst=20,cool=Math.max(10,total-warm-act-rec-tst);
  add('Calentamiento progresivo',warm,'Z2','Z1 → Z2 progresivo, cadencia libre.');
  add('Activación 3 × 1 min',act,'Z5','3 × 1 min a ≈ 110–120 % del FTP vigente con 1 min fácil entre repeticiones.');
  add('Recuperación',rec,'Z1','Muy suave; bebe y toma algo ligero de hidratos.');
  add('Test 20 min',tst,'Z5','Esfuerzo máximo sostenido y uniforme durante 20 min, en llano o subida continua. No salgas por encima de lo que puedas sostener los 20 min. Anota la potencia media: FTP = potencia media × 0,95.');
  add('Vuelta a la calma',cool,'Z1','Rodaje suave.');
  session.estimatedTss=tssFromSteps(out);
  return out;
 }
 if(pr==='fuerza'){
  const a=Math.round(total*.15),b=Math.round(total*.58),c=Math.round(total*.17),d=total-a-b-c;
  add('Movilidad y activación',a,'Movilidad','Movilidad dinámica y activación general, sin fatigar.');
  const tpl=session.template===2?'Sesión B: Sentadilla búlgara, Hip Thrust, Curl femoral, Gemelo sentado + comunes (Press banca, Remo en máquina, Face pulls).':'Sesión A: Sentadilla, Peso muerto rumano, Gemelo de pie + comunes (Press banca, Remo en máquina, Face pulls).';
  add('Fuerza principal',b,'Fuerza',tpl+(phase==='taper'?' VERSIÓN MUY LIGERA: 2 series, sin llegar al fallo y con al menos 4 repeticiones en reserva.':'')+' Carga, series, repeticiones y RIR: ver la prescripción calculada con tu registro de fuerza.');
  add('Estabilidad del tronco',c,'Core','Trabajo de estabilidad abdominal y lumbar, sin llegar al fallo.');
  add('Vuelta a la calma',d,'Suave','Movilidad ligera y recuperación.');return out;
 }
 if((pr==='calidad2'&&!(session.intervalSpec&&session.intervalSpec.pattern))||/vo₂|vo2/i.test(type)){
  const warm=Math.min(18,Math.max(12,Math.round(total*.24))),cool= Math.min(10,Math.max(6,Math.round(total*.13)));
  add('Calentamiento progresivo',warm,'Z1–Z2','Comenzar suave y terminar en Z2; incluir 2–3 aceleraciones breves sin fatiga.');
  const work=total-warm-cool,sets=session.intervalSpec&&session.intervalSpec.q2?session.intervalSpec.sets:total>=75?5:total>=60?4:3,each=3,rec=3,core=sets*each+(sets-1)*rec;
  if(core<=work){for(let i=0;i<sets;i++){add(`Intervalo VO₂ máx. ${i+1}/${sets}`,each,'Z6','Fuerte y controlado; mantener potencia estable, sin esprintar.');if(i<sets-1)add('Recuperación entre intervalos',rec,'Z1–Z2','Pedaleo muy suave hasta recuperar el control respiratorio.')}const rem=total-out.reduce((a,x)=>a+x.min,0)-cool;if(rem>0)add('Rodaje suave complementario',rem,'Z2','Mantener resistencia sin añadir intensidad.')}else{markAerobicSubstitution('El tiempo disponible no permite completar el bloque de VO₂ máx. con calidad.');add('Rodaje aeróbico Z2',work,'Z2',session.objective);}
  add('Vuelta a la calma',cool,'Z1','Soltar progresivamente.');return out;
 }
 if(pr==='calidad'||pr==='calidad2'){
  const warm=Math.min(18,Math.max(12,Math.round(total*.22))),cool=Math.min(10,Math.max(6,Math.round(total*.13)));
  const spec=session.intervalSpec||null;
  if(spec&&['surges','mixed','climb','endurance','steady','activation','micro','lowcad'].includes(spec.pattern)){
   const warm=Math.min(18,Math.max(12,Math.round(total*.22))),cool=Math.min(10,Math.max(6,Math.round(total*.13)));
   add('Calentamiento progresivo',warm,'Z1–Z2','Aumentar gradualmente la intensidad.');
   let sets=Number(spec.sets)||1,work=Number(spec.workMin)||0;const rec=Number(spec.recoveryMin)||0;
   if(spec.p1){let i=P1_LADDER_FIT.findIndex(x=>x[0]===sets&&x[1]===work);while(i>0&&sets*work+(sets-1)*rec>total-warm-cool){i--;[sets,work]=P1_LADDER_FIT[i]}}
   let required=spec.pattern==='surges'?sets*5+(sets-1)*(rec||3):sets*work+(sets-1)*rec;
   const available=total-warm-cool;
   if(required>available){markAerobicSubstitution('El tiempo disponible no permite completar íntegramente el estímulo específico previsto; no se recortan repeticiones ni se da por realizado el trabajo de calidad.');add('Rodaje aeróbico Z2',available,'Z2',session.objective);}
   else{
    const pre=Math.max(0,Math.floor((available-required)*.45));if(pre)add('Resistencia previa',pre,'Z2','Preparar el bloque principal sin fatiga.');
    if(spec.pattern==='surges'){
     for(let i=0;i<sets;i++){add('Paso firme '+(i+1)+'/'+sets,4,'Z3','Mantener un ritmo sostenido.');add('Aceleración controlada',1,'Z4','Cambio breve de ritmo, no sprint máximo.');if(i<sets-1)add('Recuperación parcial',rec||3,'Z2','Recuperar parcialmente antes de repetir.');}
    }else if(spec.pattern==='mixed'){
     for(let i=0;i<sets;i++){add('Tramo sostenido '+(i+1)+'/'+sets,work,'Z3','Ritmo firme y controlado.');if(i<sets-1){add('Cambio de ritmo',2,'Z4','Aumentar brevemente la intensidad.');add('Recuperación aeróbica',Math.max(1,rec-2),'Z2','Recuperación parcial.');}}
    }else if(spec.pattern==='micro'){
     for(let i=0;i<sets;i++){add('Serie de micro-intervalos '+(i+1)+'/'+sets,work,'Z6',spec.reps+' × '+spec.onSec+' s en Z6 con '+spec.offSec+' s de recuperación en Z1–Z2. Esfuerzo firme y constante, no sprint máximo. Si la potencia cae de forma marcada, terminar la serie.');if(i<sets-1)add('Recuperación entre series',rec,'Z1–Z2','Pedaleo fácil y constante antes de la siguiente serie.');}
    }else if(spec.pattern==='lowcad'){
     for(let i=0;i<sets;i++){add('Baja cadencia '+(i+1)+'/'+sets,work,spec.zone||'Z3','50–60 rpm, sentado y estable, con la potencia dentro de Z3. Si aparece molestia en las rodillas, subir la cadencia y terminar el bloque.');if(i<sets-1)add('Recuperación entre bloques',rec,'Z1–Z2','Cadencia libre y pedaleo fácil.');}
    }else{
     for(let i=0;i<sets;i++){add((spec.pattern==='climb'?'Subida sostenida ':spec.pattern==='endurance'?'Ritmo prolongado ':'Ritmo específico ')+(i+1)+'/'+sets,work,spec.zone||'Z3','Esfuerzo constante y controlado.');if(i<sets-1)add('Recuperación entre bloques',rec,'Z1–Z2','Pedaleo fácil hasta recuperar el control.');}
    }
    const used=out.reduce((a,x)=>a+x.min,0),rem=total-cool-used;if(rem>0)add('Rodaje complementario',rem,'Z2','Completar el tiempo restante sin añadir intensidad.');
   }
   add('Vuelta a la calma',cool,'Z1','Reducir progresivamente.');return out;
  }
  add('Calentamiento progresivo',warm,'Z1–Z2','Subir gradualmente desde Z1 hasta Z2.');
  let sets=spec?.sets||3,work=spec?.workMin||8,rec=spec?.recoveryMin||4,z=spec?.zone||'Z4',label=spec?.label||'Intervalo Threshold (Z5)';
  if(!spec&&phase==='specific'){sets=3;work=8;rec=4;z='Z3';label='Esfuerzo sostenido específico'}
  else if(!spec&&/sweet/i.test(type)){sets=3;work=10;rec=5;z='Z4';label='Sweet Spot controlado'}
  else if(!spec&&/tempo|paso/i.test(type)){sets=2;work=15;rec=5;z='Z3';label='Paso (Z3)'}
  let block=sets*work+(sets-1)*rec,remaining=total-warm-cool;
  if(block<=remaining){for(let i=0;i<sets;i++){add(`${label} ${i+1}/${sets}`,work,z,'Esfuerzo constante y controlado; terminar exigido pero sin perder la técnica ni la potencia.');if(i<sets-1)add('Recuperación entre series',rec,'Z1–Z2','Pedaleo fácil; iniciar la siguiente serie cuando recuperes el control.')}const rem=total-out.reduce((a,x)=>a+x.min,0)-cool;if(rem>0)add('Rodaje complementario',rem,'Z2','Completar el tiempo restante en resistencia aeróbica.')}else{markAerobicSubstitution('La duración disponible no permite completar todas las repeticiones previstas; se prioriza resistencia aeróbica sin simular el estímulo pendiente.');add('Rodaje aeróbico Z2',remaining,'Z2',session.objective);}
  add('Vuelta a la calma',cool,'Z1','Reducir progresivamente la potencia.');return out;
 }
 if(pr==='fondo'&&session.longRideSpec&&phase==='specific'&&total>=120&&!/regenerativo|encadenado/.test(type)){
  const spec=session.longRideSpec,dp=spec.profile||'generic',warm=15,cool=10,main=total-warm-cool;
  add('Calentamiento',warm,'Z1–Z2','Progresivo y cómodo.');
  if(spec.p1){
   // v172: bloques en el tramo final, con ≥ 120 min previos tras el calentamiento; si no caben dos, uno solo
   const w1=Number(spec.p1.work)||0,rec=8;let n=Number(spec.p1.sets)||0,wk=w1;
   if(n>1&&120+n*wk+(n-1)*rec>main)n=1;
   while(n===1&&wk>10&&120+wk>main)wk-=5;
   if(n===1&&120+wk>main)n=0;
   if(n){const block=n*wk+(n-1)*rec,fin=Math.min(15,main-block-120);
    add('Resistencia previa',main-block-fin,'Z2','Ritmo estable; comer y beber como en carrera.');
    for(let i=0;i<n;i++){add('Subida sostenida '+(i+1)+'/'+n,wk,'Z3','Ritmo de etapa en Z3 (Paso), con la fatiga acumulada; sin superar Z3.');if(i<n-1)add('Recuperación entre subidas',rec,'Z2','Recuperar parcialmente manteniendo el pedaleo.')}
    add('Rodaje final',fin,'Z2','Terminar sin forzar.')}
   else add('Resistencia continua',main,'Z2','Trabajo uniforme y prolongado, sin bloques en Paso.');
  }else if(dp==='montana'||dp==='alta-montana'){
   const sets=spec.week===0?2:spec.week===1?2:3,work=spec.week===0?8:spec.week===1?12:12,rec=8,block=sets*work+(sets-1)*rec;
   if(block<=main){add('Resistencia previa',Math.max(30,Math.floor((main-block)*.55)),'Z2','Ritmo estable antes del trabajo de subida.');for(let i=0;i<sets;i++){add('Subida sostenida '+(i+1)+'/'+sets,work,'Z3','Esfuerzo continuo controlado, sin superar la intensidad objetivo.');if(i<sets-1)add('Recuperación entre subidas',rec,'Z2','Recuperar parcialmente manteniendo el pedaleo.')}const used=out.reduce((a,x)=>a+x.min,0);if(total-cool-used>0)add('Rodaje final',total-cool-used,'Z2','Terminar con control y sin forzar.');}
   else{markAerobicSubstitution('No hay margen para completar íntegramente los bloques de subida de la salida larga.',true);add('Resistencia aeróbica Z2',main,'Z2',session.objective);}
  }else if(dp==='rompepiernas'){
   const reps=spec.week===0?4:spec.week===1?5:6,block=reps*5+(reps-1)*4;
   if(block<=main){const pre=Math.max(30,Math.floor((main-block)*.55));add('Resistencia previa',pre,'Z2','Acumular tiempo aeróbico antes de los cambios de ritmo.');for(let i=0;i<reps;i++){add('Cambio de ritmo '+(i+1)+'/'+reps,1,'Z4','Aceleración breve, firme y controlada; no es un sprint máximo.');add('Paso sostenido',4,'Z3','Volver al ritmo de carrera sin detener el esfuerzo.');if(i<reps-1)add('Recuperación parcial',4,'Z2','Recuperación incompleta y controlada.')}const used=out.reduce((a,x)=>a+x.min,0);if(total-cool-used>0)add('Rodaje final',total-cool-used,'Z2','Mantener la resistencia y terminar sin fatiga excesiva.');}
   else{markAerobicSubstitution('No hay margen para completar íntegramente los cambios de ritmo de la salida larga.',true);add('Resistencia aeróbica Z2',main,'Z2',session.objective);}
  }else add('Resistencia continua',main,'Z2','Trabajo uniforme y prolongado. No se añaden bloques de intensidad que no correspondan a las demandas registradas.');
  add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
 }
 if(session.chainedPaso){
  const blk=session.chainedPaso,warm=15,cool=10;
  if(total>=warm+cool+blk+20){
   const rest=total-warm-cool-blk,pre=Math.round(rest*.55),post=rest-pre;
   add('Calentamiento',warm,'Z1–Z2','Progresivo y cómodo.');add('Resistencia previa',pre,'Z2','Ritmo estable; comer y beber como en carrera.');
   add('Bloque en Paso (ritmo de etapa)',blk,'Z3','Ritmo de etapa en Z3 (Paso), preferiblemente en subida; constante y controlado, sin superar Z3. Entrena sostener el ritmo previsto con la fatiga de los días anteriores.');
   add('Rodaje final',post,'Z2','Terminar sin forzar.');add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
  }
  markAerobicSubstitution('La duración disponible no permite completar el bloque en Paso del día encadenado.',true);session.chainedPaso=null;
 }
 if(session.profilePrime){
  const pp=session.profilePrime,warm=15,cool=10,blk=pp.pattern==='surges'?pp.sets*5+(pp.sets-1)*pp.recoveryMin:pp.sets*pp.workMin+(pp.sets-1)*pp.recoveryMin;
  if(blk+warm+cool+20<=total){
   const pre=Math.round((total-warm-cool-blk)*.6),post=total-warm-cool-blk-pre;
   add('Calentamiento',warm,'Z1–Z2','Progresivo.');add('Rodaje aeróbico',pre,'Z2','Cómodo y estable.');
   for(let i=0;i<pp.sets;i++){
    if(pp.pattern==='surges'){add('Paso firme '+(i+1)+'/'+pp.sets,4,'Z3','Ritmo sostenido y controlado.');add('Aceleración controlada',1,'Z4','Cambio breve de ritmo, no sprint máximo.');if(i<pp.sets-1)add('Recuperación parcial',pp.recoveryMin,'Z2','Suave.')}
    else{add(pp.label+' '+(i+1)+'/'+pp.sets,pp.workMin,pp.zone,'Controlado y estable, sin forzar: es una activación, no un entrenamiento.');if(i<pp.sets-1)add('Recuperación',pp.recoveryMin,'Z2','Suave.')}
   }
   add('Rodaje final',post,'Z2','Terminar sin fatiga.');add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
  }
  markAerobicSubstitution('La duración disponible no permite completar la activación prevista en la descarga.');session.profilePrime=null;
 }
 if(session.sweetPrime||session.vo2Prime){
  const sw=!!session.sweetPrime,warm=15,cool=10,blkm=sw?15:14,pre=Math.round((total-warm-cool-blkm)*.6),post=total-warm-cool-blkm-pre;
  add('Calentamiento',warm,'Z1–Z2','Progresivo.');add('Rodaje aeróbico',pre,'Z2','Cómodo y estable.');
  if(sw){add('Sweet Spot 1/2',5,'Z4','Controlado.');add('Recuperación',5,'Z2','Suave.');add('Sweet Spot 2/2',5,'Z4','Controlado, sin forzar.')}
  else{for(let i=0;i<3;i++){add(`Apertura ${i+1}/3`,1,'Z6','Esfuerzo corto y fluido, sin llegar al límite.');add('Recuperación',i<2?4:3,'Z2','Suave.')}}
  add('Rodaje final',post,'Z2','Terminar sin fatiga.');add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
 }
 if(pr==='fondo'&&(phase==='development'||phase==='general')&&session.dur20&&total>=175&&!/regenerativo|encadenado/.test(type)){
  const warm=15,cool=10,blk=Math.max(20,Number(session.durBlock)||20),pre=Math.max(120,Math.round((total-warm-cool-blk)*.65)),post=total-warm-cool-blk-pre,kj=Math.round(plannerFtp()*.66*pre*60/1000);
  add('Calentamiento',warm,'Z1–Z2','Progresivo.');add('Rodaje de resistencia previo',pre,'Z2','Estable; comer y beber desde el inicio.');add('Esfuerzo en Paso con fatiga',blk,'Z3','Ritmo constante y controlado; entrena mantener potencia tras horas de rodaje. Antes del bloque se acumulan ≈ '+kj+' kJ (estimación con IF 0,66, no medida).');add('Rodaje final',post,'Z2','Terminar sin forzar.');add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
 }
 if(pr==='fondo'&&phase==='specific'&&total>=150&&!/regenerativo|encadenado/.test(type)){
  add('Calentamiento',15,'Z1–Z2','Progresivo.');add('Resistencia aeróbica continua',total-25,'Z2','Ritmo estable. La especificidad de la salida larga se prescribe solo cuando las demandas del objetivo están registradas.');add('Vuelta a la calma',10,'Z1','Soltar las piernas.');return out;
 }
 if(pr==='fondo'||pr==='volumen'){
  const warm=Math.min(15,Math.max(8,Math.round(total*.12))),cool=Math.min(10,Math.max(5,Math.round(total*.08))),main=Math.max(0,total-warm-cool);
  add('Calentamiento',warm,'Z1–Z2','Progresivo, sin aceleraciones intensas.');
  add(type.includes('regenerativo')?'Rodaje regenerativo':pr==='fondo'?'Rodaje principal de resistencia':'Rodaje aeróbico continuo',main,type.includes('regenerativo')?'Z1–Z2':'Z2',type.includes('regenerativo')?'Muy cómodo, sin objetivo de carga; terminar con sensación de frescura.':pr==='fondo'?'Ritmo conversacional y estable; beber y comer según duración. Evitar convertirlo en Paso (Z3).':'Mantener una intensidad cómoda y uniforme.');
  add('Vuelta a la calma',cool,'Z1','Soltar las piernas.');return out;
 }
 add('Rodaje muy suave',Math.max(0,total-5),'Z1–Z2','Recuperación activa; mantener conversación fácil y no añadir intensidad.');add('Vuelta a la calma',Math.min(5,total),'Z1','Finalizar muy suave.');return out;
}
/* v289 · sesiones sin bloques (las de los dos días previos a una prueba): se les ponen para verlas y enviarlas. No cambia duración ni TSS */
function pasosVacios(x,phase){
 if(!x||!(Number(x.hours)>0)||['event','descanso'].includes(x.priority)||(Array.isArray(x.steps)&&x.steps.length))return;
 const t=Math.round(Number(x.hours)*60),st=(name,min,zone,detail)=>({name,min,zone,detail}),fin=st('Vuelta a la calma',5,'Z1','Soltar las piernas.');
 if(x.type==='Activación precompetición'&&/aperturas/.test(String(x.objective||''))&&t>=25){
  x.steps=[st('Calentamiento',t-17,'Z1–Z2','Muy suave.')];
  for(let i=1;i<=3;i++)x.steps.push(st('Apertura '+i+'/3',.5,'Z3','20–30 s a ritmo de etapa, sin forzar.'),st('Recuperación completa',3.5,'Z1–Z2','Muy suave.'));
  x.steps.push(fin)}
 else if(x.type==='Activación precompetición'&&t>10)x.steps=[st('Rodaje muy suave',t-5,'Z1–Z2','Muy suave, sin intervalos. Terminar fresco.'),fin];
 else if(x.type==='Rodaje suave precompetición'&&t>10)x.steps=[st('Rodaje suave',t-5,'Z1','Corto y cómodo, sin intensidad.'),fin];
 else{const tss=x.estimatedTss;x.steps=buildSessionSteps(x,phase||'general');x.estimatedTss=tss}
}
/* ---------- v158 · hora por sesión (Fase 1 de DISEÑO_Escritura_Intervals) ----------
   La hora de inicio de cada sesión se decide aquí; Nutrición y Calendario › Diaria la leen (fuente única).
   Solo se guarda en la sesión (hora + horaMan) cuando la fija el usuario; si no, se calcula al momento a partir del turno,
   así que sigue los cambios de turno y no hace falta tocar el ciclo guardado (ENGINE no cambia).
   Por defecto: tras noche o noche seguida 15:00 · Mañana 15:00 · Tarde 10:00 · primera noche 10:00 · Libre 10:00 · turno sin registrar 10:00 (con aviso).
   Doble sesión: fuerza = hora del día; bici = inicio de la fuerza + duración de la fuerza + 15 min. La web no escribe en Intervals. */
const HORA_GAP=15;
const hhmmN=v=>{const m=String(v==null?'':v).trim().match(/^(\d{1,2}):(\d{2})$/);if(!m)return null;const h=+m[1],n=+m[2];return h<24&&n<60?h*60+n:null};
const hhmmS=n=>{n=Math.max(0,Math.min(1439,Math.round(n)));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const horaReal=s=>!!s&&Number(s.hours)>0&&s.priority!=='event'&&s.priority!=='descanso';
function horaDef(c,date){
 const days=[];(c&&c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>days.push(d)));
 const i=days.findIndex(d=>d.date===date),d=i>=0?days[i]:null,p=i>0?days[i-1]:null;
 const tn=x=>{try{return window.AFFTURN&&window.AFFTURN.get?window.AFFTURN.get(x):null}catch(e){return null}};
 const ok=v=>['M','T','N','D'].includes(v)?v:'';
 const code=ok(d&&d.code)||ok(tn(date)),prev=ok(p&&p.code)||ok(tn(plus(date,-1)));
 if(!code)return{h:'10:00',code:'',warn:true,why:'turno sin registrar'};
 if(code==='N')return prev==='N'?{h:'15:00',code,why:'noche seguida'}:{h:'10:00',code,why:'primera noche'};
 if((d&&d.postNight)||prev==='N')return{h:'15:00',code,why:'día tras noche'};
 if(code==='M')return{h:'15:00',code,why:'turno de mañana'};
 if(code==='T')return{h:'10:00',code,why:'turno de tarde'};
 return{h:'10:00',code,why:'día libre'}}
function horasDia(c,date){
 let d=null;(c&&c.weeks||[]).forEach(w=>(w.days||[]).forEach(x=>{if(x.date===date)d=x}));if(!d)return[];
 const def=horaDef(c,date),L=[d.session,d.secondarySession].filter(horaReal),fz=L.find(x=>x.priority==='fuerza'),out=[];
 const man=x=>!!x.horaMan&&hhmmN(x.hora)!=null;
 const mk=(x,mins,m,why)=>({s:x,m:mins,h:hhmmS(mins),min:Math.round(Number(x.hours)*60),man:m,warn:!m&&!!def.warn,why,late:mins>1439});
 let fzO=null;
 if(fz){fzO=man(fz)?mk(fz,hhmmN(fz.hora),true,'manual'):mk(fz,hhmmN(def.h),false,def.why);out.push(fzO)}
 L.forEach(x=>{if(x===fz)return;
  if(man(x))out.push(mk(x,hhmmN(x.hora),true,'manual'));
  else if(fzO)out.push(mk(x,fzO.m+fzO.min+HORA_GAP,false,'15 min después de la fuerza'));
  else out.push(mk(x,hhmmN(def.h),false,def.why))});
 return L.map(x=>out.find(o=>o.s===x))}
/* hora que Intervals tiene para una sesión del Planificador (solo lectura): ayuda a pasar de las horas puestas a mano en Intervals a las del Planificador */
function horaIvSes(date,s){try{const U=typeof UP!=='undefined'?UP:null,ev=U&&U.cal&&Array.isArray(U.cal.ev)?U.cal.ev:[],fz=s.priority==='fuerza';
 const L=ev.filter(x=>x&&x.d===date&&x.ty===(fz?'fuerza':'bici')&&hhmmN(x.h)!=null);if(!L.length)return null;
 if(L.length===1)return hhmmS(hhmmN(L[0].h));
 const t=Number(s.hours)*3600,b=L.slice().sort((x,y)=>Math.abs((+x.s||0)-t)-Math.abs((+y.s||0)-t))[0];
 return Math.abs((+b.s||0)-t)<=600?hhmmS(hhmmN(b.h)):null}catch(e){return null}}
function sessionCopyText(c){
 const lines=[`AFF · TEMPORADA ${seasonYear(c)} — PLANIFICACIÓN ${c.start} a ${c.end}`,`FTP de referencia: ${plannerFtp()} W`,`Borrador orientativo. Revisar sensaciones y disponibilidad antes de ejecutar. Las potencias son rangos derivados del FTP vigente.`,`TSS: ${tssScaleNote()}`,''];
 (c.weeks||[]).forEach(w=>{lines.push(`${w.name} · ${w.phaseLabel||w.phase} · ${Math.round(weekRealTss(w))} TSS esperados${pruebasTxt(w)}${w.targetTss>0&&w.targetMode!=='external'?' (objetivo '+Math.round(w.targetTssReal||w.targetTss)+')':''} · ${Number(w.plannedHours||0).toFixed(1)} h`);if(w.deload)lines.push(deloadNote(c,w));(w.days||[]).forEach(d=>{const HD=horasDia(c,d.date);[d.session,d.secondarySession].filter(Boolean).forEach((s,si)=>{const ho=HD.find(o=>o.s===s);lines.push(`${d.date}${ho?' '+ho.h:''} · ${si?'SEGUNDA SESIÓN · ':''}${s.type||'Descanso'} · ${s.priority==='event'?(s.hours?Number(s.hours).toFixed(2)+' h previstas':'Duración pendiente'):s.hours?Number(s.hours).toFixed(2)+' h':'Descanso'} · ${s.zone||'—'}`);if(s.objective)lines.push(`Objetivo: ${s.objective}`);(s.steps||[]).forEach((x,i)=>lines.push(`  ${i+1}. ${x.name}: ${x.min} min · ${x.zone}${x.power?' · '+x.power:''}${x.detail?' · '+x.detail:''}`));});});lines.push('')});
 const audit=cycleCoherence(c);lines.push('AUDITORÍA · FASES DIARIAS, COMPETICIÓN Y RECUPERACIÓN');lines.push(`Incompatibilidades: ${audit.blocks} · Recomendaciones: ${audit.warnings} · Notas: ${audit.info}`);audit.checks.forEach(x=>lines.push(`${x.level==='block'?'REVISAR':x.level==='warning'?'AVISO':'NOTA'} · ${x.title}: ${x.detail}`));return lines.join('\n')
}
/* ---------- v151 · aviso «valora adelantar la descarga» (solo texto) ---------- */
function adelantoAviso(){
 try{
  const c=state.generated;if(!c||!Array.isArray(c.weeks)||!c.weeks.length)return null;
  const today=localISO();
  if(state.adelantoDescartado===today)return null;
  const wi=c.weeks.findIndex(w=>w&&w.days&&w.days.length&&w.days[0].date<=today&&today<=w.days[w.days.length-1].date);
  if(wi<0||wi>2)return null; // solo semanas 1–3: la 4 ya es la descarga
  const w=c.weeks[wi];
  if(w.hyConf||w.deload)return null;
  if(ADEL_FASES.includes(w.phase)||(w.days||[]).some(d=>d.eventInfo))return null;
  /* «Dos días seguidos» exige bienestar registrado en los dos días valorados: el último dato (hoy o ayer) y el día anterior. Sin ello, un solo día malo contaría dos veces. */
  const U=(typeof UP!=='undefined'?UP:{}),wl=(Array.isArray(U.bie)?U.bie:[]).filter(x=>x&&x.d&&x.d<=today&&[x.hrv,x.rhr,x.sl].some(v=>numP(v)!=null&&numP(v)>0)).map(x=>x.d).sort();
  const dato=wl[wl.length-1];
  if(!dato||daysBetween(dato,today)>1||!wl.includes(plus(dato,-1)))return null;
  const r0=latestReadiness(dato),r1=latestReadiness(plus(dato,-1));
  if(r0.level!=='caution'||r1.level!=='caution')return null;
  const rt=latestReadiness(); // TSB y antigüedad del CTL, a fecha de hoy
  const pf=trainingLoadProfile();
  const aguda=pf.trustworthy&&pf.last7.coverage>=.8&&pf.last7.tss>0&&pf.recent.weeklyTss>0?pf.last7.tss/pf.recent.weeklyTss:null;
  const tsbBajo=!rt.stale&&rt.tsb!=null&&rt.tsb<ADEL_TSB,agudaAlta=aguda!=null&&aguda>ADEL_AGUDA;
  if(!tsbBajo&&!agudaAlta)return null;
  const carga=[tsbBajo?'TSB '+fmtP(rt.tsb,0):null,agudaAlta?'carga de 7 días al '+fmtP(aguda*100,0)+' % de tu media de 28 días':null].filter(Boolean).join(' y ');
  const nw=c.weeks[wi+1],nx=nw&&nw.days&&nw.days.length?dateLabel(nw.days[0].date):null;
  const text='Recuperación comprometida dos días seguidos y '+carga+': valora adelantar la descarga'+(wi===2?'. Estás en la semana 3: recorta lo que queda de ella'+(nx?' (la descarga empieza el '+nx+')':''):' a esta semana'+(nx?' (la semana 4 sigue prevista)':''))+'. Es solo un aviso: el plan no se ha modificado.';
  return{wi,text,tsb:rt.tsb,aguda,tsbBajo,agudaAlta}
 }catch(e){console.error('adelantoAviso',e);return null}
}
function adelantoHtml(){
 const a=adelantoAviso();if(!a)return '';
 return '<div class="hp-cb" style="margin-top:10px"><h3>Valora adelantar la descarga</h3><div class="hp-msg">'+escP(a.text)+'<div class="hp-note" style="margin-top:6px">Si decides recortar, «Revisar y replanificar» reduce el volumen pendiente con estas señales. Nada se cambia solo.</div><div class="hp-row" style="margin-top:8px"><button type="button" class="hp-btn sm" data-hy="adelDescartar">Descartar por hoy</button></div></div></div>'
}
function weeklyReview(c,todayArg,forceIdx){
 try{
  if(!c||!Array.isArray(c.weeks)||!c.weeks.length)return null;
  const today=todayArg||localISO(),tdy=localISO(),U=(typeof UP!=='undefined'?UP:{}),acts=Array.isArray(U.cal?.act)?U.cal.act:[];
  const idx=c.weeks.findIndex(w=>w.days&&w.days.length&&w.days[0].date<=today&&today<=w.days[w.days.length-1].date);
  if(idx<0&&forceIdx==null)return null;
  let wk=c.weeks[idx],closed=false;
  if(forceIdx!=null&&c.weeks[forceIdx]){wk=c.weeks[forceIdx];closed=true}
  else if(wk.days[0].date===today&&idx>0){wk=c.weeks[idx-1];closed=true}
  const wi=c.weeks.indexOf(wk),nextW=closed?(c.weeks[wi+1]||null):null;
  const first=wk.days[0].date,last=wk.days[wk.days.length-1].date,limit=closed?plus(last,1):today;
  const elapsed=wk.days.filter(d=>d.date<limit),future=closed?[]:wk.days.filter(d=>d.date>=today);
  if(!elapsed.length)return null;
  const isBike=a=>/bici|bike|ride|cicl/i.test(String(a.ty||'')),isStr=a=>/fuerza|gym|strength/i.test(String(a.ty||''));
  /* v257 · las pruebas ya pasadas cuentan como previstas: su salida es la marcada como carrera (si hay varias, todas) o, si no, la bici más larga de ese día */
  const races=elapsed.map(pruebaDia).filter(x=>x&&!x.no);
  races.forEach(r=>{const A=acts.filter(a=>a&&a.d===r.date&&isBike(a)&&(Number(a.s)||0)>0),C=A.filter(isRaceAct),L=A.slice().sort((p,q)=>q.s-p.s)[0];
   r.acts=C.length?C:L&&(!r.h||L.s/3600>=.5*r.h)?[L]:[];r.real=r.acts.reduce((t,a)=>t+(Number(a.tss)||0),0);r.realH=r.acts.reduce((t,a)=>t+Number(a.s)/3600,0)});
  const re=/(\d+)\s*[x×*]\s*(\d+)|\b(ss|sweet|paso|tempo|umbral|vo2|test|ftp)\b/i;
  const inRange=acts.filter(a=>a&&a.d>=plus(first,-1)&&a.d<=plus(limit,0));
  const used=new Set(races.flatMap(r=>r.acts)),sessions=[];
  elapsed.forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&s.priority!=='event'&&Number(s.hours)>0)sessions.push({d,s})}));
  const near=(date,k)=>inRange.filter(a=>Math.abs(daysBetween(a.d,date))<=1&&a.d<limit&&!used.has(a)&&(k==='fuerza'?isStr(a):isBike(a)));
  const isQs=s=>['calidad','calidad2','test'].includes(s.priority);
  const fits=(a,s,k)=>{if(k==='fuerza'){const hs=(Number(a.s)||0)/3600;return !(hs>0)||hs>=.5*Number(s.hours)}const h=(Number(a.s)||0)/3600;if(!(h>=.5*Number(s.hours)))return false;if(isQs(s)&&!((Number(a.iff)||0)>=.78||re.test(String(a.n||''))))return false;if(s.priority==='fondo'&&!(h>=.5*Number(s.hours)))return false;return true};
  const rank=x=>isQs(x.s)?0:x.s.priority==='fondo'?1:2;
  const result=sessions.map(({d,s})=>({d,s,done:false,act:null,short:false,moved:false,noEv:false,ev:null,incomplete:false}));
  /* v99 · Emparejamiento exacto. Si Intervals tiene eventos planificados esa semana (UP.cal.ev, de calendario.json), cada sesión del plan
     se une al evento de su MISMA fecha y deporte (si hay varios, el de duración más parecida). Evento emparejado por Intervals con una
     actividad = sesión hecha (con el mismo filtro de duración ≥ 50 % y, en calidad, intensidad). Sin evento, o con el evento sin emparejar,
     la sesión cuenta como no hecha: no se busca otra actividad en días vecinos. Las notas de fuerza no se emparejan en Intervals: para ellas
     se sigue buscando la actividad de fuerza (±1 día). Sin eventos esa semana se usa el método anterior (fecha y duración). */
  const evWeek=(Array.isArray(U.cal?.ev)?U.cal.ev:[]).filter(e=>e&&e.d>=first&&e.d<limit);
  const exact=evWeek.length>0;
  if(exact){
   const usedEv=new Set();
   const actOf=e=>{const q=e.ac;
    if(!q)return acts.find(a=>a&&a.d===e.d&&!used.has(a)&&(e.ty==='fuerza'?isStr(a):isBike(a)))||null;
    return acts.find(a=>a&&a.d===q.d&&!used.has(a)&&Math.abs((Number(a.s)||0)-(Number(q.s)||0))<=1&&(q.tss==null||a.tss==null||Math.abs(Number(a.tss)-q.tss)<=1))||{d:q.d,n:q.n||e.n,s:q.s,iff:q.iff,tss:q.tss,ty:e.ty}};
   result.slice().sort((x,y)=>rank(x)-rank(y)||(x.d.date<y.d.date?-1:1)).forEach(x=>{
    const k=x.s.priority==='fuerza'?'fuerza':'bici',ref=Number(x.s.hours)*3600;
    const e=evWeek.filter(q=>!usedEv.has(q)&&q.d===x.d.date&&q.ty===k).sort((p,q)=>Math.abs((p.s||ref)-ref)-Math.abs((q.s||ref)-ref))[0];
    if(!e){x.noEv=true;return}
    usedEv.add(e);x.ev=e;
    let a=null;
    if(e.pa)a=actOf(e);
    else if(e.nt)a=near(x.d.date,k).filter(q=>fits(q,x.s,k)).sort((p,q)=>Math.abs(daysBetween(p.d,x.d.date))-Math.abs(daysBetween(q.d,x.d.date)))[0]||null;
    if(!a)return;
    used.add(a);x.act=a;
    const h=(Number(a.s)||0)/3600,refH=x.s.corta||x.s.paron?Number(x.s.hours):e.s>0?e.s/3600:Number(x.s.hours); /* v206: versión corta, contra su duración aunque el evento no se haya editado */
    const ok=k==='fuerza'?(!(h>0)||h>=.5*refH):(h>=.5*refH&&(!isQs(x.s)||(Number(a.iff)||0)>=.78||re.test(String(a.n||''))||re.test(String(e.n||''))));
    if(ok)x.done=true;else x.incomplete=true;
   });
  }else{
   /* v80 · Sesiones movidas. Paso 1: ±1 día, como antes. Paso 2: las sesiones que siguen sin actividad buscan en el resto de la semana
      (solo días ya transcurridos), primero calidad, luego salida larga y después el resto, con los mismos filtros de duración e intensidad.
      Cada actividad se usa una sola vez. No modifica datos ni calendario. */
   /* Se procesa por prioridad (calidad, salida larga, resto) para que un Z2 no consuma la actividad de una calidad cercana. */
   result.slice().sort((x,y)=>rank(x)-rank(y)||(x.d.date<y.d.date?-1:1)).forEach(x=>{
    const k=x.s.priority==='fuerza'?'fuerza':'bici';
    const cand=near(x.d.date,k).filter(a=>fits(a,x.s,k));
    cand.sort((p,q)=>Math.abs(daysBetween(p.d,x.d.date))-Math.abs(daysBetween(q.d,x.d.date)));
    const m=cand[0]||null;if(m){used.add(m);x.act=m;x.done=true}
   });
   const pool=inRange.filter(a=>a.d>=first&&a.d<limit);
   result.filter(x=>!x.done).sort((x,y)=>rank(x)-rank(y)||(x.d.date<y.d.date?-1:1)).forEach(x=>{
    const k=x.s.priority==='fuerza'?'fuerza':'bici';
    const cand=pool.filter(a=>!used.has(a)&&(k==='fuerza'?isStr(a):isBike(a))&&fits(a,x.s,k));
    cand.sort((p,q)=>Math.abs(daysBetween(p.d,x.d.date))-Math.abs(daysBetween(q.d,x.d.date))||(p.d<q.d?-1:1));
    const m=cand[0]||null;if(m){used.add(m);x.act=m;x.done=true;x.moved=true}
   });
  }
  result.forEach(x=>{if(x.s.corta&&!x.s.corta.cuenta){x.done=false;x.moved=false}}); /* v206: la versión que no cuenta sigue como no hecha aunque haya actividad */
  /* v289: lo cancelado en los días ya pasados cuenta como previsto y no hecho. La cambiada a Z2 y su Z2 son una: cuenta la original */
  const subs=new Set((c.weeks||[]).flatMap(w=>(w.hyDisc||[]).map(e=>e&&e.subId).filter(Boolean)));
  const canc=(wk.hyDisc||[]).filter(e=>e&&e.s&&!subs.has(e.s.hyId)&&Number(e.s.hours)>0&&!['event','descanso'].includes(e.s.priority)&&(e.at||e.from)>=first&&(e.at||e.from)<limit).map(e=>({s:e.s,date:e.at||e.from}));
  const esSub=x=>!!(x.s.hyId&&subs.has(x.s.hyId)),previstas=sessions.filter(x=>!esSub(x)).concat(canc),puntuan=result.filter(x=>!esSub(x));
  result.forEach(x=>{x.short=!!(x.done&&x.s.priority==='fondo'&&(Number(x.act.s)||0)/3600<.8*Number(x.s.hours))});
  const raceT=races.reduce((a,x)=>a+x.tss,0),plannedH=previstas.filter(x=>x.s.priority!=='fuerza').reduce((a,x)=>a+Number(x.s.hours),0)+races.reduce((a,x)=>a+x.h,0),plannedT=previstas.reduce((a,x)=>a+sessionReal(x.s,wk),0)+raceT;
  const bikeActs=inRange.filter(a=>isBike(a)&&a.d>=first&&a.d<limit),strActs=inRange.filter(a=>isStr(a)&&a.d>=first&&a.d<limit);
  const doneH=bikeActs.reduce((a,x)=>a+(Number(x.s)||0)/3600,0),doneT=bikeActs.reduce((a,x)=>a+(Number(x.tss)||0),0)+strActs.reduce((a,x)=>a+(Number(x.tss)||0),0);
  /* una prueba sin estimación no entra en la comparación: no hay previsto con el que medirla */
  const sinEst=races.filter(r=>!r.ok).reduce((a,r)=>a+r.real,0),ratio=plannedT>0?(doneT-sinEst)/plannedT:null,items=[];
  /* Actividades de bici o fuerza que no sirvieron para ninguna sesión: cargan la semana, pero no cuentan como sesión hecha. */
  const extras=bikeActs.concat(strActs).filter(a=>!used.has(a));
  const sid=s=>(s&&s.hyId)||null;
  const z2Of=d=>d&&d.session&&d.session.priority==='volumen'&&Number(d.session.hours)>0?sid(d.session):null;
  const noches=nochesDe(c),freeFuture=future.filter(d=>d.cap>0&&!d.eventInfo&&!(noches.get(d.date)||{}).post&&!(noches.get(d.date)||{}).entre);
  const longDates=wk.days.filter(d=>d.session?.priority==='fondo'&&Number(d.session.hours)>0).map(d=>d.date);
  const suggest=(hours,avoidDates,isLong,ses)=>freeFuture.find(d=>HY.nivel48(c,ses,d.date)!=='aviso'&&(!d.session||['volumen','recuperacion'].includes(d.session.priority)||!(Number(d.session.hours)>0))&&d.cap>=hours&&!avoidDates.includes(d.date)&&(isLong||longDates.every(L=>Math.abs(daysBetween(d.date,L))>=2)));
  const taken=[];
  races.forEach(r=>{const nm='Prueba «'+r.name+'» ('+r.prio+', '+dateLabel(r.date)+')';
   if(!r.acts.length){if(r.date<tdy)items.push({level:'info',text:nm+': sin actividad en Intervals'+(r.ok?' (≈ '+fmtP(r.tss,0)+' TSS estimados)':'')+'. Si no la hiciste, no se compensa.'});return}
   const df=r.ok&&r.tss>0?Math.round((r.real/r.tss-1)*100):null;
   items.push({level:'info',text:nm+': '+fmtP(r.realH,1)+' h y '+fmtP(r.real,0)+' TSS reales'+(r.ok?', frente a ≈ '+fmtP(r.tss,0)+' estimados ('+(df>0?'+':df<0?'−':'')+Math.abs(df)+' %)':'; sin duración en su ficha no hay estimación y no entra en la comparación')+'.'});
   const nx=(c.weeks||[]).flatMap(w=>(w.days||[]).flatMap(d=>[d.session,d.secondarySession].filter(s=>s&&s.priority!=='event'&&Number(s.hours)>0&&isQs(s)).map(s=>({d:d.date,s,w})))).filter(k=>k.d>r.date&&k.d<plus(r.date,2)&&k.d>=tdy&&!k.w.hyConf&&k.s.hyId)[0];
   if(nx)items.push({level:'warn',text:'«'+nx.s.type+'» ('+dateLabel(nx.d)+') queda a menos de 48 h de la prueba. Propuesta: sustituirla por Z2 suave.',act:{k:'ease',id:nx.s.hyId,ty:nx.s.type,date:nx.d},key:'ease|'+nx.s.hyId})});
  if(canc.length)items.push({level:'info',text:(canc.length===1?'1 sesión cancelada o cambiada a Z2 cuenta':canc.length+' sesiones canceladas o cambiadas a Z2 cuentan')+' como '+(canc.length===1?'prevista y no hecha':'previstas y no hechas')+' (≈ '+fmtP(canc.reduce((a,x)=>a+sessionReal(x.s,wk),0),0)+' TSS).'});
  const noEvL=result.filter(x=>x.noEv);
  if(exact&&noEvL.length)items.push({level:'warn',text:noEvL.length+' sesión(es) sin evento en Intervals ('+noEvL.map(x=>x.s.type+' · '+dateLabel(x.d.date)).join('; ')+'): cuentan como no hechas. Si las hiciste, crea o mueve el evento en Intervals a la fecha de la sesión.'});
  result.filter(x=>x.incomplete).forEach(x=>items.push({level:'info',text:'«'+x.s.type+'» ('+dateLabel(x.d.date)+'): la actividad emparejada es demasiado corta'+(isQs(x.s)?' o suave':'')+' ('+fmtP((Number(x.act.s)||0)/3600,1)+' h): no cuenta como hecha.'}));
  result.filter(x=>!x.done&&!x.s.corta&&isQs(x.s)).forEach(x=>{
   const alt=suggest(Number(x.s.hours),taken,false,x.s);
   if(alt){taken.push(alt.date);const it={level:'warn',text:'Calidad sin hacer ('+x.s.type+', '+dateLabel(x.d.date)+'). Puedes recolocarla el '+dateLabel(alt.date)+' (sustituye al Z2 de ese día) si llegas descansado, con ≥ 48 h de separación respecto a la salida larga y sin pegarla a otra calidad.'+HY.textoNota48(c,x.s,alt.date)};
    if(sid(x.s)){it.act={k:'move',id:sid(x.s),to:alt.date,z2:z2Of(alt),ty:x.s.type,from:x.d.date};it.key='mv|'+sid(x.s)+'|'+alt.date}
    items.push(it)}
   else items.push({level:'warn',text:'Calidad sin hacer ('+x.s.type+', '+dateLabel(x.d.date)+'). '+(closed?'Semana cerrada: no se recupera ni se compensa con más intensidad.':'No cabe sin pegarla a la salida larga: se descarta y no se compensa con más intensidad.')});
  });
  result.filter(x=>!x.done&&!x.s.corta&&x.s.priority==='fondo').forEach(x=>{
   const alt=suggest(Number(x.s.hours)*.75,taken,true,x.s);
   if(alt){taken.push(alt.date);const hrs=Math.floor(Math.min(Number(x.s.hours)*.8,Number(alt.cap)||Number(x.s.hours))*4)/4;
    const it={level:'warn',text:'Salida larga no hecha ('+dateLabel(x.d.date)+'). Hazla el '+dateLabel(alt.date)+' al 75–85 % de la duración prevista, sin intensidad; no la compenses con más volumen después.'+HY.textoNota48(c,x.s,alt.date)};
    if(sid(x.s)&&hrs>=.25){it.act={k:'move',id:sid(x.s),to:alt.date,z2:z2Of(alt),h:hrs,ty:x.s.type,from:x.d.date};it.key='mv|'+sid(x.s)+'|'+alt.date}
    items.push(it)}
   else items.push({level:'warn',text:'Salida larga no hecha ('+dateLabel(x.d.date)+')'+(closed?'. Semana cerrada: se descarta; la siguiente parte de su valor previsto, sin recuperar lo perdido.':' y no hay hueco razonable: se descarta esta semana; la siguiente parte de su valor previsto, sin recuperar lo perdido.')});
  });
  result.filter(x=>x.done&&x.short).forEach(x=>items.push({level:'info',text:'Salida larga acortada ('+dateLabel(x.d.date)+'): '+fmtP((Number(x.act.s)||0)/3600,1)+' de '+fmtP(Number(x.s.hours),1)+' h. No se recupera la diferencia; la siguiente semana de carga parte de su valor previsto.'}));
  const qAct=result.filter(x=>x.done&&isQs(x.s)).map(x=>x.act.d),fAct=result.filter(x=>x.done&&x.s.priority==='fondo').map(x=>x.act.d);
  result.filter(x=>x.moved&&(isQs(x.s)||x.s.priority==='fondo')).forEach(x=>{
   const ad=x.act.d,isQ=isQs(x.s),near48=(isQ?fAct:qAct).some(o=>o!==ad&&Math.abs(daysBetween(o,ad))<2),qq=isQ&&qAct.some(o=>o!==ad&&Math.abs(daysBetween(o,ad))<2);
   items.push({level:near48||qq?'warn':'info',text:(isQ?'Calidad':'Salida larga')+' ('+x.s.type+') prevista el '+dateLabel(x.d.date)+' y hecha el '+dateLabel(ad)+': cuenta como cumplida.'+(near48?(isQ?' Queda a menos de 48 h de la salida larga: prioriza descanso y sueño antes de la siguiente sesión exigente.':' Queda a menos de 48 h de una calidad: prioriza descanso y sueño antes de la siguiente sesión exigente.'):'')+(qq?' Queda pegada a otra calidad: no encadenes más intensidad.':'')})});
  const movedOther=result.filter(x=>x.moved&&!isQs(x.s)&&x.s.priority!=='fondo').length;
  if(movedOther)items.push({level:'info',text:movedOther+' sesión(es) hecha(s) en otro día de la semana (no cuenta(n) como faltas).'});
  const missedStr=result.filter(x=>!x.done&&x.s.priority==='fuerza').length;
  if(missedStr)items.push({level:'info',text:missedStr+' sesión(es) de fuerza sin hacer. Solo se retoma si cabe con ≥ 48 h entre sesiones y sin pegarla a calidad.'});
  /* Actividades extra: cargan la semana pero no sustituyen a ninguna sesión. Aviso si son intensas o caen pegadas a una sesión clave. */
  if(extras.length){
   const eH=extras.reduce((a,x)=>a+(Number(x.s)||0)/3600,0),eT=extras.reduce((a,x)=>a+(Number(x.tss)||0),0);
   items.push({level:'info',text:extras.length+' actividad(es) extra de bici o fuerza sin sesión planificada ('+fmtP(eH,1)+' h · '+fmtP(eT,0)+' TSS). Suman a la carga de la semana, pero no cuentan como sesión hecha.'});
   const keyS=(c.weeks||[]).flatMap(w=>(w.days||[]).flatMap(d=>[d.session,d.secondarySession].filter(s=>s&&s.priority!=='event'&&Number(s.hours)>0&&(isQs(s)||s.priority==='fondo')).map(s=>({d:d.date,s,w}))));
   extras.filter(a=>isBike(a)).forEach(a=>{
    const intense=(Number(a.iff)||0)>=.85&&(Number(a.tss)||0)>=30,nearK=keyS.filter(k=>Math.abs(daysBetween(k.d,a.d))<2);
    if(!(intense||((Number(a.tss)||0)>=50&&nearK.length)))return;
    const nxt=keyS.filter(k=>isQs(k.s)&&k.d>a.d&&k.d<=plus(a.d,2)&&k.d>=tdy&&!k.w.hyConf&&sid(k.s)).sort((p,q)=>p.d<q.d?-1:1)[0];
    const it={level:'warn',text:'Actividad extra intensa o pegada a una sesión clave ('+dateLabel(a.d)+' · '+(String(a.n||'bici').slice(0,24))+' · '+fmtP((Number(a.s)||0)/3600,1)+' h · '+fmtP(a.tss,0)+' TSS'+(a.iff?' · IF '+fmtP(a.iff,2):'')+')'+(nearK.length?': queda a menos de 48 h de «'+nearK[0].s.type+'» ('+dateLabel(nearK[0].d)+').':'.')+(nxt?' Propuesta: sustituir «'+nxt.s.type+'» del '+dateLabel(nxt.d)+' por Z2 suave.':' Prioriza descanso y sueño antes de la siguiente sesión exigente.')};
    if(nxt){it.act={k:'ease',id:sid(nxt.s),ty:nxt.s.type,date:nxt.d};it.key='ease|'+sid(nxt.s)}
    items.push(it)});
  }
  if(ratio!=null){
   if(ratio<.8)items.push({level:'warn',text:'Carga ejecutada baja ('+fmtP(ratio*100,0)+' % de lo previsto hasta hoy). No compenses: el resto de la semana y la siguiente mantienen su objetivo; la carga perdida no se recupera con más volumen.'});
   else if(ratio>1.15){
    const tw=closed?nextW:wk,twi=c.weeks.indexOf(tw),tdays=tw&&!tw.hyConf?tw.days.filter(d=>d.date>=tdy&&!d.eventInfo):[];
    const z2=tdays.reduce((a,d)=>a+[d.session,d.secondarySession].filter(s=>s&&s.priority==='volumen').reduce((b,s)=>b+Number(s.hours||0),0),0),cut=Math.min(z2*.5,Math.max(0,(doneT-sinEst-plannedT)/51)),cutR=Math.floor(cut*4)/4;
    const it={level:'warn',text:closed?'Has superado lo previsto ('+fmtP(ratio*100,0)+' %). Propuesta: recortar'+(cutR>=.25?' ≈ '+fmtP(cutR,2)+' h del':' el')+' Z2 de la semana siguiente y conservar la calidad y la salida larga solo si llegas bien.':'Has superado lo previsto ('+fmtP(ratio*100,0)+' %). Recorta el Z2 de los días que quedan'+(cut>=.25?' (≈ '+fmtP(cut,1)+' h)':'')+' y conserva la calidad y la salida larga solo si llegas bien.'};
    if(cutR>=.25&&twi>=0){it.act={k:'trim',wi:twi,cut:cutR};it.key='trim|'+wi+'|'+twi}
    items.push(it)}
   else items.push({level:'ok',text:'Ejecución en línea con lo previsto ('+fmtP(ratio*100,0)+' % del TSS hasta hoy).'});
  }
  /* Consolidar: semana cerrada con carga o sesiones por debajo de lo previsto. No se progresa: la siguiente se limita a la carga de esta. */
  if(closed&&nextW&&!nextW.hyConf&&!nextW.deload){
   const doneFrac=previstas.length?puntuan.filter(x=>x.done).length/previstas.length:1;
   if((ratio!=null&&ratio<.8)||doneFrac<.65){
    const nT=weekRealTss(nextW),days=nextW.days.filter(d=>d.date>=tdy&&!d.eventInfo);
    const scal=days.reduce((a,d)=>a+[d.session,d.secondarySession].filter(s=>s&&(s.priority==='volumen'||s.priority==='fondo')).reduce((b,s)=>b+sessionReal(s,nextW),0),0),need=nT-plannedT;
    if(need>10&&scal>0){const f=Math.round(Math.max(.7,1-need/scal)*100)/100;
     items.push({level:'info',text:'Consolidar: la semana siguiente prevé '+fmtP(nT,0)+' TSS y ésta tenía '+fmtP(plannedT,0)+'. Propuesta: no progresar y limitar la siguiente a la carga de ésta (Z2 y salida larga ×'+fmtP(f,2)+').',act:{k:'consol',wi:wi+1,f},key:'consol|'+wi+'|'+(wi+1)})}
   }
  }
  try{if(!closed&&c===state.generated){const av=adelantoAviso();if(av&&av.wi===wi)items.push({level:'warn',text:av.text})}}catch(e){} // v151
  try{const rd=latestReadiness();
   if(rd&&rd.level==='caution')items.push({level:'warn',text:'Recuperación comprometida: sustituye la próxima calidad por Z2 y revisa sueño y HRV antes de la salida larga.'});
   else if(rd&&rd.level==='watch')items.push({level:'info',text:'Recuperación en observación: mantén el plan, pero decide la calidad de la siguiente sesión por sensaciones.'});
  }catch(e){}
  const nextS=future.map(d=>({d,s:d.session})).find(x=>x.s&&Number(x.s.hours)>0&&x.s.priority!=='event');
  return{week:wk.week,wi,exact,name:wk.name,first,last,closed,races:races.map(r=>({date:r.date,name:r.name,prio:r.prio,ok:r.ok,h:r.h,tss:r.tss,done:r.acts.length>0,actH:r.realH,actT:r.real})),canc:canc.map(x=>({date:x.date,pr:x.s.priority})),planned:{n:previstas.length+races.length,h:plannedH,tss:plannedT},done:{n:puntuan.filter(x=>x.done).length+races.filter(r=>r.acts.length).length,moved:result.filter(x=>x.moved).length,h:doneH,tss:doneT},extra:{n:extras.length,h:extras.reduce((a,x)=>a+(Number(x.s)||0)/3600,0),tss:extras.reduce((a,x)=>a+(Number(x.tss)||0),0)},ratio,items,next:nextS?{date:nextS.d.date,type:nextS.s.type,hours:nextS.s.hours}:null,sess:result.map(x=>({id:x.s.hyId||null,date:x.d.date,type:x.s.type,pr:x.s.priority,hours:x.s.hours,corta:x.s.corta?{min:x.s.corta.min,de:x.s.corta.de,cuenta:x.s.corta.cuenta,pr:x.s.corta.orig.priority,hours:x.s.corta.orig.hours}:null,done:x.done,moved:x.moved,noEv:x.noEv,actH:x.act?(Number(x.act.s)||0)/3600:0}))};
 }catch(e){console.error('weeklyReview',e);return null}
}
function reviewCardHtml(rv,extra){
 if(!rv)return '';
 const lvl={ok:'var(--hl)',warn:'var(--coral)',info:'var(--mut)'};
 return `<div class="card" style="margin-bottom:12px;border:1px solid var(--hl)"><h2 style="margin-top:0">Revisión semanal · ${escP(rv.name)} (${dateLabel(rv.first)}–${dateLabel(rv.last)}) · ${rv.closed?'cerrada':'en curso'}</h2>${cpTile3([{lab:'Sesiones hechas',val:rv.done.n,col:'var(--emerald-light)',frac:rv.planned.n?rv.done.n/rv.planned.n:0,cap:'de '+rv.planned.n},{lab:'Horas',val:fmtP(rv.done.h,1),col:'var(--gold)',frac:rv.planned.h?rv.done.h/rv.planned.h:0,cap:'de '+fmtP(rv.planned.h,1)+' h'},{lab:'TSS real',val:fmtP(rv.done.tss,0),col:'var(--coral)',frac:rv.planned.tss?rv.done.tss/rv.planned.tss:0,cap:'de '+fmtP(rv.planned.tss,0)}],'8px 0 4px')}<ul style="margin:10px 0 0 18px;padding:0">${rv.items.filter(x=>!(x.act&&x.key)).map(x=>`<li style="margin:5px 0;color:${lvl[x.level]||'inherit'}">${escP(x.text)}</li>`).join('')}</ul>${rv.next?`<p class="note">Siguiente sesión: ${escP(rv.next.type)} · ${dateLabel(rv.next.date)} · ${fmtP(rv.next.hours,2)} h. Solo se modifican las sesiones afectadas; el resto del ciclo no se rehace.</p>`:''}${extra||''}</div>`;
}
function replanRemainingCycle(source,startDate){
 if(!source||!Array.isArray(source.weeks))throw new Error('No hay un ciclo activo que replanificar.');
 if(startDate<source.start||startDate>source.end)throw new Error('La fecha debe estar dentro del ciclo activo.');
 const c=JSON.parse(JSON.stringify(source)),profile=trainingLoadProfile(),ready=latestReadiness();
 /* v290: nunca días pasados, ni lo que ya consta hecho hoy */
 const hoyR=localISO();if(startDate<hoyR)startDate=hoyR;
 const actR=(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act)?UP.cal.act:[]).filter(a=>a&&a.d===hoyR&&(Number(a.s)||0)>=900);
 const hechaR=(d,x)=>!!x&&d.date===hoyR&&actR.some(x.priority==='fuerza'?actFz:actBici);let ftpOff=0;
 const acuteRatio=profile.trustworthy&&profile.last7.coverage>=.8&&profile.last7.tss>0&&profile.recent.weeklyTss>0?profile.last7.tss/profile.recent.weeklyTss:null;
 const acuteHigh=acuteRatio!=null&&acuteRatio>1.30,tsb=ready.tsb;
 let level='stable',label='Mantener la planificación',reason='La carga reciente y los indicadores disponibles no muestran señales suficientes para justificar una reducción automática.',factor=1;
 if(ready.level==='caution'||(acuteHigh&&ready.adverse>=1)||(tsb!=null&&tsb< -25&&ready.adverse>=1)){
  level='high';label='Reducir carga y retirar intensidad';reason='Se combinan señales desfavorables de recuperación y/o carga aguda elevada. Se conserva la estructura del ciclo, pero se reduce el volumen pendiente y las sesiones de calidad pasan a resistencia suave.';factor=.78;
 }else if(ready.level==='watch'||acuteHigh||(tsb!=null&&tsb< -20)){
  level='moderate';label='Reducir moderadamente la carga';reason='Hay una señal de recuperación desfavorable, carga aguda elevada o TSB muy negativo. Se reduce el volumen pendiente y se modera la intensidad de las sesiones exigentes.';factor=.90;
 }else if(ready.level==='unknown'||ready.availableSignals<2){
  level='limited';label='Consolidar por falta de datos de recuperación';reason='No hay datos personales suficientes para confirmar una buena recuperación. Se aplica una reducción pequeña y no se aumenta la intensidad.';factor=.95;
 }
 let changed=0,changedQuality=0,changedStrength=0;const dur5Off=[];
 const deloadTarget={stable:.75,moderate:.65,high:.55}[level]||null;
 c.weeks.forEach(w=>{
  const dl=w.deload;if(!dl||!(w.days||[]).some(d=>d.date>=startDate))return;
  const has=x=>x&&(x.sweetPrime||x.profilePrime),anyPrime=(w.days||[]).some(d=>has(d.session)||has(d.secondarySession));
  if(level==='stable'&&!anyPrime&&dl.prime)placeDeloadPrime(w.days,dl.prime,startDate===hoyR&&actR.some(actBici)?plus(hoyR,1):startDate);
  else if((level==='moderate'||level==='high')&&anyPrime)(w.days||[]).filter(d=>d.date>=startDate).forEach(d=>[d.session,d.secondarySession].forEach(x=>{if(has(x)&&!hechaR(d,x)){x.sweetPrime=false;x.profilePrime=null;x.type='Resistencia Z2';x.zone='Z2';x.objective='Rodaje aeróbico cómodo en la descarga, sin intensidad: el estado de recuperación no permite mantener la activación.';changedQuality++}}));
  const cur=dl.appliedDepth||dl.depth||.7;
  dl.rel=deloadTarget?Math.max(.6,Math.min(1.15,deloadTarget/cur)):1;
  dl.appliedDepth=deloadTarget||cur;dl.level=level;dl.provisional=false;dl.adjustedOn=startDate;
 });
 const noches=nochesDe(c);let trasNocheOff=0,entreOff=0;
 const manana=plus(localISO(),1),mala=level==='high'||level==='moderate',decis=[];let nlMant=0,nlCamb=0; // v242
 c.weeks.forEach(w=>{
  const dlw=w.deload&&w.deload.adjustedOn===startDate?w.deload:null;
  (w.days||[]).forEach(d=>{
   if(d.date<startDate)return;
   [d.session,d.secondarySession].forEach(x=>{
    if(!x||x.priority==='event'||!(Number(x.hours)>0)||x.corta||x.paron||hechaR(d,x))return; // v206: la versión corta la decide el usuario · v226: ni la vuelta tras un parón
    const calX=['calidad','calidad2','test'].includes(x.priority);
    if((x.nlAntes||x.nlOk===d.date+'|'+x.type)&&!(noches.get(d.date)||{}).entre){
     if(!mala||d.date<=manana){if(mala&&calX)nlMant++;return} // v242: con mala recuperación solo se respeta hoy y mañana
     if(calX)decis.push({x,antes:x.nlAntes||nlFoto(x),type:x.type})}
    /* v240: mismas reglas de noches que al generar */
    {const n=noches.get(d.date)||{},q=['calidad','calidad2','test'].includes(x.priority),z=x.priority!=='fuerza'&&/Z[3-7]|Tempo|Paso|Threshold|Sweet Spot|Umbral|VO₂|VO2/i.test(String(x.zone||''));
     const vale=n.post&&q&&((nlVale(x,d.date,'noche')&&!mala)||(level==='stable'&&ready.level!=='caution'));
     if((n.entre&&(q||z||x.priority==='fondo'))||(n.post&&(q||z)&&!vale)){
      delete x.nlOk;delete x.nlMot;delete x.nlAntes;delete x.nlRep;x.type='Resistencia Z2';x.zone='Z2';x.priority='volumen';x.ifac=.68;x.intervalSpec=null;x.longRideSpec=null;delete x.dur5;delete x.durBase;delete x.durFtp;delete x.dur20;delete x.durBlock;x.sweetPrime=false;x.profilePrime=null;x.vo2Prime=false;
      x.objective=n.entre?'Entre dos noches: solo rodaje Z2 cómodo, sin intensidad ni salida larga.':'Tras un turno nocturno se elimina la intensidad. Mantener solo resistencia cómoda o descansar según sensaciones.';
      x.steps=buildSessionSteps(x,w.phase||'general');fixTssFromSteps(x);if(n.entre)entreOff++;else trasNocheOff++}}
    if(x.dur5){
     if(level==='stable')return; // con recuperación normal el test no se toca
     const h=Math.max(.75,Math.round(Math.min(x.hours,x.durBase||x.hours)*((dlw&&dlw.rel)||factor)*4)/4);
     dur5Off.push({date:d.date,type:x.type});
     x.type='Resistencia Z2';x.zone='Z2';x.priority='volumen';x.ifac=.68;x.intervalSpec=null;x.hours=h;delete x.dur5;delete x.durBase;delete x.durFtp;
     x.objective='Durabilidad aplazada: la recuperación no permite el test. Rodaje aeróbico cómodo, sin intensidad.';
     x.steps=buildSessionSteps(x,w.phase||'general');fixTssFromSteps(x);changed++;return;
    }
    /* v290: con la recuperación comprometida el test de FTP pasa a Z2; si no, no se recorta (sus bloques no caben en menos) */
    if(x.priority==='test'){
     if(level!=='high')return;
     const h=Number(x.hours)||0,n=Math.max(.75,Math.round(h*((dlw&&dlw.rel)||factor)*4)/4);if(!x.nlAntes)x.nlAntes=nlFoto(x);x.nlRep=1;delete x.nlOk;delete x.nlMot;
     x.type='Resistencia Z2';x.zone='Z2';x.priority='volumen';x.ifac=.68;x.intervalSpec=null;x.hours=Math.min(h,n);if(!dlw)x.rpl={h};
     x.objective='Test de FTP aplazado: la recuperación no lo permite. Rodaje aeróbico cómodo, sin intensidad.';
     x.steps=buildSessionSteps(x,w.phase||'general');fixTssFromSteps(x);ftpOff++;changed++;changedQuality++;return;
    }
    const tipo0=x.type;
    const oldHours=Number(x.hours)||0,oldTss=Number(x.estimatedTss)||0,oldRate=oldHours>0?oldTss/oldHours:0;
    const priority=x.priority||'';
    if(level==='high'&&(priority==='calidad'||priority==='calidad2')){
     x.type='Resistencia Z1–Z2 de recuperación';x.zone='Z1–Z2';x.priority='volumen';x.ifac=.62;x.intervalSpec=null;
     x.objective='Sesión aeróbica suave para recuperar. Sin intervalos ni búsqueda de carga; terminar con sensación de frescura.';
     changedQuality++;
    }else if(level==='moderate'&&(priority==='calidad'||priority==='calidad2')&&!(x.rpl&&x.type==='Paso muy controlado (Z3)')){
     x.type='Paso muy controlado (Z3)';x.zone='Z2–Z3';x.priority='calidad';x.ifac=Math.min(Number(x.ifac)||.80,.80);
     x.intervalSpec={sets:2,workMin:8,recoveryMin:4,zone:'Z3',label:'Paso controlado reducido (Z3)'};
     x.objective='Estímulo moderado en Z3, sin Sweet Spot ni Threshold. Si las sensaciones no son buenas, completar todo en Z2.';
     changedQuality++;
    }else if(level==='limited'&&(priority==='calidad'||priority==='calidad2')){
     x.type='Resistencia Z2';x.zone='Z2';x.priority='volumen';x.ifac=.68;x.intervalSpec=null;
     x.objective='Rodaje aeróbico estable. No se progresa la intensidad mientras falten datos de recuperación.';
     changedQuality++;
    }
    let localFactor=(dlw&&priority!=='fuerza')?dlw.rel:factor;
    if(priority==='fuerza'&&level==='high'){localFactor=.75;}
    else if(priority==='fuerza'&&level==='moderate')localFactor=.90;
    /* v290: el recorte se calcula siempre sobre la duración previa a replanificar: repetirlo no vuelve a recortar; solo baja más si la recuperación empeora */
    const porDescarga=!!dlw&&priority!=='fuerza',base=!porDescarga&&x.rpl?Math.max(oldHours,Number(x.rpl.h)||0):oldHours;
    let newHours=Math.max(.25,Math.round(base*localFactor*4)/4);if(!porDescarga){newHours=Math.min(newHours,oldHours);if(localFactor<1&&!x.rpl)x.rpl={h:oldHours}}if(localFactor>1)newHours=Math.min(newHours,Math.max(oldHours,Number(d.cap)||oldHours));
    x.hours=newHours;
    const intensityChanged=(priority==='calidad'||priority==='calidad2')&&x.type!==tipo0;
    const ifFactor=intensityChanged?(level==='high'?.72:level==='moderate'?.88:.78):1;
    x.estimatedTss=oldRate>0?Math.round(oldRate*newHours*ifFactor*10)/10:oldTss*localFactor;
    if(x.blk&&level==='high'&&x.blk.paso){x.blk.paso=0;x.zone='Z2';x.objective='Recuperación comprometida: bloque sin Paso, solo Z2 cómodo. Si no mejora, descansa.';x.estimatedTss=blkTss(x,w.phase||'general')}
    x.steps=buildSessionSteps(x,w.phase||'general');fixTssFromSteps(x);
    if(newHours!==oldHours||intensityChanged)changed++;if(priority==='fuerza'&&newHours!==oldHours)changedStrength++;
   });
  });
  decis.splice(0).forEach(o=>{if(o.x.type===o.type)return;o.x.nlAntes=o.antes;o.x.nlRep=1;delete o.x.nlOk;delete o.x.nlMot;nlCamb++});
  w.estimatedTss=(w.days||[]).reduce((sum,d)=>sum+(Number(d.session?.estimatedTss)||0)+(Number(d.secondarySession?.estimatedTss)||0),0);
  w.plannedHours=(w.days||[]).reduce((sum,d)=>sum+(d.session?.priority==='event'?0:(Number(d.session?.hours)||0))+(d.secondarySession?.priority==='event'?0:(Number(d.secondarySession?.hours)||0)),0);
  w.plannedSessions=(w.days||[]).reduce((sum,d)=>sum+(d.session?.priority!=='event'&&Number(d.session?.hours)>0?1:0)+(d.secondarySession?.priority!=='event'&&Number(d.secondarySession?.hours)>0?1:0),0);
  if((w.phase==='transition'||w.phase==='final'||(w.phase==='recovery'&&w.postA))&&w.targetTss>0&&w.estimatedTss>0&&w.estimatedTss<w.targetTss){w.targetTssHabitual=w.targetTss;w.targetTss=w.estimatedTss;w.targetTssReal=w.targetTss/TSS_CAL} // v74
  w.gapTss=(Number(w.targetTss)||0)-w.estimatedTss;w.gapHours=(Number(w.targetHours)||0)-w.plannedHours;
 });
 changed+=trasNocheOff+entreOff;changedQuality+=trasNocheOff+entreOff;
 if(trasNocheOff+entreOff)reason+=' '+(trasNocheOff+entreOff)+(trasNocheOff+entreOff===1?' sesión pasa':' sesiones pasan')+' a Z2 por las reglas de noches.';
 if(nlMant)reason+=' '+nlMant+(nlMant===1?' calidad decidida por ti para hoy o mañana se mantiene.':' calidades decididas por ti para hoy o mañana se mantienen.');
 if(nlCamb)reason+=' '+nlCamb+(nlCamb===1?' calidad que habías decidido se suaviza':' calidades que habías decidido se suavizan')+': puedes volver a la original en su tarjeta.';
  if(ftpOff)reason+=' El test de FTP pasa a Z2: la recuperación no lo permite. Puedes volver al original en su tarjeta.';
 if(dur5Off.length){const t='Durabilidad aplazada ('+dur5Off.map(x=>dateLabel(x.date)).join(' y ')+'): el test pasa a Z2 por el estado de recuperación.';reason+=' '+t;c.weeks.forEach(w=>{if(w.dur5Avisos)w.dur5Avisos=[t]})}
 {const dw=c.weeks.find(w=>w.deload&&w.deload.adjustedOn===startDate);if(dw)reason+=' '+deloadNote(c,dw);}
 c.replannedFrom=startDate;c.replanRevision=(Number(c.replanRevision)||0)+1;
 c.replanContext={date:startDate,level,label,reason,factor,changed,changedQuality,changedStrength,acuteRatio,readinessLevel:ready.level,readinessLabel:ready.label,adverse:ready.adverse,availableSignals:ready.availableSignals,ctl:ready.ctl,atl:ready.atl,tsb:ready.tsb,actual7dTss:profile.last7.tss,baselineWeeklyTss:profile.recent.weeklyTss,created:new Date().toISOString()};
 return c;
}
/* ===== v76 · PDF del ciclo (escritor propio, sin librerías, funciona sin conexión) ===== */
const PDF_MAPCH={'–':'\x96','—':'\x97','‘':'\x91','’':'\x92','“':'\x93','”':'\x94','•':'\x95','…':'\x85','€':'\x80','≈':'~','≥':'>=','≤':'<=','→':'->','←':'<-','↳':'>','▲':'^','▼':'v','₂':'2','✓':'OK','‹':'<','›':'>','−':'-',' ':' ',' ':' ',' ':' '};
function pdfLatin(s){s=String(s==null?'':s).normalize('NFC');let o='';for(const ch of s){const cp=ch.codePointAt(0);if(PDF_MAPCH[ch]!==undefined)o+=PDF_MAPCH[ch];else if(cp>=32&&cp<=126)o+=ch;else if(cp>=160&&cp<=255)o+=ch;else if(ch==='\n'||ch==='\t'||ch==='\r')o+=' ';else o+='?'}return o}
const PDF_P={32:278,33:278,34:355,35:556,36:556,37:889,38:667,39:191,40:333,41:333,42:389,43:584,44:278,45:333,46:278,47:278,58:278,59:278,60:584,61:584,62:584,63:556,64:1015,91:278,92:278,93:278,94:469,95:556,96:333,123:334,124:260,125:334,126:584,0x96:556,0x97:1000,0x95:350,0x85:1000,0x91:222,0x92:222,0x93:333,0x94:333,0x80:556,0xB7:278,0xB0:400,0xBA:365,0xAA:370,0xD7:584,0xF7:584};
const PDF_PB={33:333,34:474,38:722,39:238,58:333,59:333,63:611,64:975,91:333,93:333,94:584,123:389,125:389,124:280,0x96:556,0x97:1000,0x95:350,0x85:1000,0x91:278,0x92:278,0x93:500,0x94:500};
const PDF_UP=[667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611],PDF_LO=[556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500];
const PDF_UPB=[722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611],PDF_LOB=[556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500];
const PDF_FOLD='AAAAAAACEEEEIIIIDNOOOOO*OUUUUYPBaaaaaaaceeeeiiiidnooooo/ouuuuypy';
function pdfWidth(t,size,bold){let w=0;for(let i=0;i<t.length;i++){let c=t.charCodeAt(i);if(c>=192&&c<=255){const b=PDF_FOLD[c-192];c=b==='*'||b==='/'?(b==='*'?0xD7:0xF7):b.charCodeAt(0)}
 let u;if(c>=65&&c<=90)u=(bold?PDF_UPB:PDF_UP)[c-65];else if(c>=97&&c<=122)u=(bold?PDF_LOB:PDF_LO)[c-97];else if(c>=48&&c<=57)u=556;else u=(bold&&PDF_PB[c]!=null?PDF_PB[c]:PDF_P[c]);
 w+=(u==null?556:u)}return w*size/1000}
function pdfDocNew(){
 const PW=595.28,PH=841.89,MX=34,MT=42,MB=42,pages=[];let page=null,y=0;
 const col=c=>c.map(v=>(v/255).toFixed(3)).join(' '),esc=s=>s.replace(/[\\()]/g,m=>'\\'+m);
 const api={PW,PH,MX,CW:PW-2*MX,pages,
  get y(){return y},set y(v){y=v},
  newPage(){page={ops:[]};pages.push(page);y=PH-MT;return page},
  need(h){if(!page||y-h<MB)api.newPage()},
  w(s,size,bold){return pdfWidth(pdfLatin(s),size,bold)},
  wrap(s,maxW,size,bold){const out=[];String(s==null?'':s).split(/\n/).forEach(par=>{const words=String(par).split(/\s+/).filter(Boolean);let line='';
    words.forEach(wd=>{const t=line?line+' '+wd:wd;if(pdfWidth(pdfLatin(t),size,bold)<=maxW||!line)line=t;else{out.push(line);line=wd}});out.push(line)});return out},
  text(s,x,yy,size,bold,color){page.ops.push('BT /F'+(bold?2:1)+' '+size+' Tf '+col(color||[20,20,20])+' rg '+x.toFixed(2)+' '+yy.toFixed(2)+' Td ('+esc(pdfLatin(s))+') Tj ET')},
  textR(s,xr,yy,size,bold,color){api.text(s,xr-pdfWidth(pdfLatin(s),size,bold),yy,size,bold,color)},
  rect(x,yy,w,h,color){page.ops.push(col(color)+' rg '+x.toFixed(2)+' '+yy.toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2)+' re f')},
  line(x1,y1,x2,y2,color,lw){page.ops.push((lw||.5)+' w '+col(color||[200,200,200])+' RG '+x1.toFixed(2)+' '+y1.toFixed(2)+' m '+x2.toFixed(2)+' '+y2.toFixed(2)+' l S')},
  // párrafo con salto automático de página; devuelve nº de líneas
  para(s,x,maxW,size,o){o=o||{};const lh=o.lh||size*1.3,lines=api.wrap(s,maxW,size,o.bold);lines.forEach(l=>{api.need(lh);y-=lh;api.text(l,x,y,size,o.bold,o.color)});if(o.gap)y-=o.gap;return lines.length},
  build(footerLeft){
   const N=pages.length;pages.forEach((p,i)=>{page=p;api.text(footerLeft,MX,22,7,false,[130,130,130]);api.textR('Página '+(i+1)+' de '+N,PW-MX,22,7,false,[130,130,130]);api.line(MX,32,PW-MX,32,[215,215,215],.5)});
   const objs=[];const add=s=>{objs.push(s);return objs.length};
   const cat=add('<< /Type /Catalog /Pages 2 0 R >>');add('PAGES');
   const f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
   const kids=[];pages.forEach(p=>{const body=p.ops.join('\n'),cs=add('<< /Length '+body.length+' >>\nstream\n'+body+'\nendstream'),pg=add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 '+f1+' 0 R /F2 '+f2+' 0 R >> >> /Contents '+cs+' 0 R >>');kids.push(pg+' 0 R')});
   objs[1]='<< /Type /Pages /Kids [ '+kids.join(' ')+' ] /Count '+pages.length+' >>';
   let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const offs=[];objs.forEach((o,i)=>{offs.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
   const xr=out.length;out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(objs.length+1)+' /Root '+cat+' 0 R >>\nstartxref\n'+xr+'\n%%EOF';
   const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;return u}
 };
 return api;
}
function cyclePdfBytes(c){
 const WD=['dom','lun','mar','mié','jue','vie','sáb'],MO=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
 const pd=iso=>{const d=new Date(iso+'T12:00:00');return{wd:WD[d.getDay()],d:d.getDate(),m:MO[d.getMonth()]}};
 const sd=iso=>{const p=pd(iso);return p.d+' '+p.m},ld=iso=>{const p=pd(iso);return p.wd+' '+p.d+' '+p.m};
 const f=(v,d)=>v==null||!isFinite(v)?'—':Number(v).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
 const INK=[20,20,20],MUT=[105,105,100],GRN=[5,120,86],BAR=[236,240,238],BARD=[28,74,60],WARN=[170,70,40],LINE=[205,210,208];
 const D=pdfDocNew(),L=D.MX,R=D.PW-D.MX,CW=D.CW,today=localISO();
 const shiftName=code=>code==='D'?'Descanso':code==='M'?'Mañana':code==='T'?'Tarde':code==='N'?'Noche':'Sin turno';
 const sessionsOf=d=>[d.session,d.secondarySession].filter(x=>x&&(Number(x.hours)>0||x.priority==='event'));
 D.newPage();
 // ---- Cabecera
 D.rect(L,D.y-46,CW,46,BARD);
 D.text('AFF · TEMPORADA '+seasonYear(c),L+12,D.y-16,8,true,[170,215,195]);
 D.text('Planificación del ciclo · '+sd(c.start)+' – '+sd(c.end)+' '+c.end.slice(0,4),L+12,D.y-34,15,true,[255,255,255]);
 D.y-=58;
 const ftp=plannerFtp(),srcName=({manual:'fijada por ti','14d':'14 + 28 días reales',cicloPrevio:'media real del ciclo anterior',progresion:'bici del ciclo anterior con progresión',previaA:'carga previa a la puesta a punto',paron:'anterior al parón, ajustada','28d':'últimos 28 días',horas:'estimada por horas'})[c.baseSource||'28d'];
 D.para('Generado el '+today+' · FTP de referencia '+ftp+' W · Referencia de partida: '+f(c.baseTss,0)+' TSS/sem y '+f(c.baseHours,1)+' h/sem ('+srcName+') · Recuperación: '+(c.readiness&&c.readiness.label||'—'),L,CW,8.5,{color:MUT,gap:4});
 if(c.goal)D.para('Objetivo A del ciclo: '+c.goal.name+' · '+sd(c.goal.date)+' · prioridad '+(c.goal.priority||'—'),L,CW,9.5,{bold:true,gap:6});
 // ---- Resumen semanal (tabla)
 D.para('Resumen del ciclo',L,CW,11,{bold:true,color:GRN,gap:3});
 const cols=[{h:'Semana',x:L+4},{h:'Fechas',x:L+52},{h:'Fase',x:L+132},{h:'Horas (plan/obj.)',x:R-208,r:true},{h:'TSS (est./obj.)',x:R-120,r:true},{h:'Ses.',x:R-80,r:true},{h:'Fuerza',x:R-34,r:true}];
 D.need(18);D.rect(L,D.y-15,CW,15,BAR);{const yy=D.y-11;cols.forEach(cl=>cl.r?D.textR(cl.h,cl.x,yy,7.5,true,INK):D.text(cl.h,cl.x,yy,7.5,true,INK))}D.y-=15;
 let totH=0,totT=0,totS=0,totSt=0;
 (c.weeks||[]).forEach(w=>{const real=weekRealTss(w),tgt=w.targetMode==='external'?null:(w.targetTssReal||w.targetTss),ses=w.plannedSessions||0;totH+=Number(w.plannedHours)||0;totT+=real;totS+=ses;totSt+=Number(w.strengthPlanned)||0;
  const lab=(w.phaseLabel||w.phase||'')+(w.deload?' · descarga':'');const ln=D.wrap(lab,R-210-(L+132)-4,8,false);const rh=Math.max(15,ln.length*10+5);D.need(rh);const yy=D.y-10;
  D.text(w.name.replace(' · descarga',''),L+4,yy,8.5,true,INK);D.text(sd(w.days[0].date)+' – '+sd(w.days[6].date),L+52,yy,8,false,INK);ln.forEach((t,i)=>D.text(t,L+132,yy-i*10,8,false,INK));
  D.textR(f(w.plannedHours,1)+' / '+(w.targetMode==='external'?'—':f(w.targetHours,1)),R-208,yy,8,false,INK);D.textR(f(real,0)+' / '+(tgt==null?'—':f(tgt,0)),R-120,yy,8,false,INK);D.textR(String(ses),R-80,yy,8,false,INK);D.textR(String(w.strengthPlanned||0),R-34,yy,8,false,INK);
  D.line(L,D.y-rh,R,D.y-rh,LINE,.4);D.y-=rh});
 D.need(16);D.rect(L,D.y-15,CW,15,BAR);{const yy=D.y-11;D.text('Total del ciclo',L+4,yy,8.5,true,INK);D.textR(f(totH,1)+' h',R-208,yy,8.5,true,INK);D.textR(f(totT,0)+' TSS',R-120,yy,8.5,true,INK);D.textR(String(totS),R-80,yy,8.5,true,INK);D.textR(String(totSt),R-34,yy,8.5,true,INK)}D.y-=22;
 // ---- Fases
 D.para('Fases y criterio de cada semana',L,CW,11,{bold:true,color:GRN,gap:3});
 (c.weeks||[]).forEach(w=>{D.para(w.name.replace(' · descarga','')+' · '+(w.phaseLabel||w.phase),L,CW,8.5,{bold:true});D.para((w.phaseReason||'')+(w.phaseDescription?' '+w.phaseDescription:''),L+8,CW-8,8,{color:MUT,gap:3})});
 // ---- Fuerza del ciclo
 const strength=[];(c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>sessionsOf(d).forEach(s=>{if(s.priority==='fuerza')strength.push({d,s})})));
 if(strength.length){D.y-=4;D.para('Sesiones de fuerza del ciclo',L,CW,11,{bold:true,color:GRN,gap:3});
  strength.forEach(({d,s})=>{const rx=s.strengthRx;D.para(ld(d.date)+' · '+(s.type||'Fuerza')+(rx&&rx.sum?' — '+rx.sum:''),L,CW,8.5,{bold:false,gap:1})})}
 // ---- Controles y notas
 const lim=c.limits||{flags:[]};
 D.y-=4;D.para('Controles adaptativos de carga',L,CW,11,{bold:true,color:GRN,gap:3});
 if(lim.progression)D.para(lim.progression,L,CW,8.5,{bold:true,gap:2});
 (lim.flags||[]).forEach(t=>{const n=D.wrap(t,CW-12,8,false);n.forEach((l,i)=>{D.need(10.5);D.y-=10.5;if(i===0)D.text('•',L+2,D.y,8,true,GRN);D.text(l,L+12,D.y,8,false,INK)})});
 const tc=c.transitionContext||{};if(tc.decision){D.y-=4;D.para('Transición entre ciclos: '+tc.decision,L,CW,9,{bold:true,gap:1});D.para(tc.reason||'',L,CW,8,{color:MUT,gap:2})}
 D.para('Borrador orientativo. Revisa sensaciones y disponibilidad antes de ejecutar; no crea ni modifica entrenamientos en Intervals.icu. Las potencias son rangos derivados del FTP vigente ('+ftp+' W). TSS: '+tssScaleNote(),L,CW,7.5,{color:MUT});
 // ---- Semanas
 (c.weeks||[]).forEach(w=>{
  D.newPage();
  D.rect(L,D.y-24,CW,24,BARD);D.text(w.name.replace(' · descarga',' · descarga')+' · '+(w.phaseLabel||w.phase),L+10,D.y-16,11,true,[255,255,255]);
  D.textR(sd(w.days[0].date)+' – '+sd(w.days[6].date),R-10,D.y-16,8.5,false,[190,225,210]);D.y-=32;
  const real=weekRealTss(w),tgt=w.targetMode==='external'?null:(w.targetTssReal||w.targetTss);
  const kp=[['Horas',f(w.plannedHours,1)+(w.targetMode==='external'?'':' / '+f(w.targetHours,1))],['TSS esperado',f(real,0)+(tgt==null?'':' / '+f(tgt,0))],['Sesiones',String(w.plannedSessions||0)],['Fuerza',(w.strengthPlanned||0)+(w.strengthTarget!=null?' de '+w.strengthTarget:'')]];
  const kw=CW/kp.length;kp.forEach((k,i)=>{D.text(k[0],L+i*kw+4,D.y-8,7,false,MUT);D.text(k[1],L+i*kw+4,D.y-21,11,true,INK)});D.y-=30;
  D.para((w.phaseReason||'')+(w.phaseDescription?' '+w.phaseDescription:''),L,CW,8,{color:MUT,gap:2});
  if(w.deload)D.para(deloadNote(c,w),L,CW,8,{bold:true,gap:2});
  if(w.eventTssPending)D.para('Semana con competición: '+(weekPruebas(w).tss?'≈ '+fmtP(weekPruebas(w).tss,0)+' TSS estimados de la prueba, aparte de los del entrenamiento.':'sin duración para estimar la carga de la prueba.'),L,CW,8,{color:WARN,gap:2});
  D.y-=2;
  (w.days||[]).forEach(d=>{
   const ss=sessionsOf(d),totH=ss.reduce((a,x)=>a+(Number(x.hours)||0),0),totT=ss.reduce((a,x)=>a+sessionReal(x,w),0);
   const tags=[shiftName(d.code),f(d.availability,1)+' h disp.'];if(d.holiday)tags.push('festivo');if(d.weekend)tags.push('fin de semana');if(d.postNight)tags.push('post-nocturna');if(d.eventInfo)tags.push('día de competición');
   D.need(26);D.rect(L,D.y-15,CW,15,BAR);D.text(ld(d.date),L+5,D.y-11,9,true,INK);D.text(tags.join(' · '),L+78,D.y-11,7.5,false,MUT);
   D.textR(totH?f(totH,2)+' h · '+f(totT,0)+' TSS':(ss.length?'':'Descanso'),R-5,D.y-11,8.5,true,INK);D.y-=17;
   ss.forEach((s,si)=>{
    const hrs=Number(s.hours)||0,head=(si?'2.ª sesión · ':'')+(s.type||'Sesión');
    const tl=D.wrap(head,CW-170,9,true);D.need(tl.length*11.5+4);
    tl.forEach((t,i)=>{D.y-=11.5;D.text(t,L+6,D.y,9,true,INK);if(i===0)D.textR((s.priority==='event'?(hrs?f(hrs,2)+' h previstas':'duración pendiente'):f(hrs,2)+' h')+' · '+(s.zone||'—')+(s.priority!=='event'&&s.priority!=='fuerza'?' · '+f(sessionReal(s,w),0)+' TSS':''),R-5,D.y,8,false,MUT)});
    if(s.strengthRx&&s.strengthRx.head)D.para(s.strengthRx.head,L+10,CW-16,7.8,{color:GRN,gap:1});
    if(s.objective)D.para(s.objective,L+10,CW-16,7.8,{color:MUT,gap:2});
    const steps=Array.isArray(s.steps)?s.steps:[];
    steps.forEach((x,i)=>{
     const nl=D.wrap(x.name,236,8,true),zt=plannerZone(x.zone),zl=D.wrap(zt,R-(L+318)-4,7.2,false),rows=Math.max(nl.length,zl.length);
     D.need(rows*9.5+3);const y0=D.y-9;D.text(String(i+1)+'.',L+10,y0,8,false,MUT);nl.forEach((t,k)=>D.text(t,L+24,y0-k*9.5,8,true,INK));D.textR(x.min+' min',L+300,y0,8,true,INK);zl.forEach((t,k)=>D.text(t,L+310,y0-k*9.5,7.2,false,MUT));D.y-=rows*9.5+2;
     if(x.detail)D.para(x.detail,L+24,CW-34,7.2,{color:MUT,lh:8.8});
     if(Array.isArray(x.rx)&&x.rx.length)x.rx.forEach(t=>{const n=D.wrap(t,CW-52,7.6,false);n.forEach((l,k)=>{D.need(9.5);D.y-=9.5;if(k===0)D.text('•',L+26,D.y,7.6,true,GRN);D.text(l,L+34,D.y,7.6,false,INK)})});
     D.y-=1});
    D.y-=3});
   if(!ss.length){D.y-=0}
   D.y-=3});
 });
 // ---- Auditoría
 {const audit=cycleCoherence(c);D.newPage();D.para('Auditoría del plan',L,CW,13,{bold:true,color:GRN,gap:2});
  D.para('Incompatibilidades: '+audit.blocks+' · Recomendaciones: '+audit.warnings+' · Notas: '+audit.info+'. Comprobación automática del borrador; no modifica sesiones.',L,CW,8.5,{color:MUT,gap:5});
  audit.checks.forEach(x=>{D.para((x.level==='block'?'REVISAR':x.level==='warning'?'AVISO':'NOTA')+' · '+x.title,L,CW,8.5,{bold:true});D.para(x.detail,L+8,CW-8,8,{color:MUT,gap:3})})}
 return D.build('AFF · Temporada '+seasonYear(c)+' · Ciclo '+c.start+' a '+c.end);
}
function downloadCyclePdf(c){
 const bytes=cyclePdfBytes(c),name='AFF Ciclo '+c.start+'.pdf',blob=new Blob([bytes],{type:'application/pdf'});
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||'');
 try{if(mobile&&typeof File==='function'&&navigator.canShare&&navigator.share){const file=new File([blob],name,{type:'application/pdf'});if(navigator.canShare({files:[file]})){navigator.share({files:[file],title:name}).catch(()=>{});return 'share'}}}catch(e){}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();
 setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},8000);return 'download';
}

/* ===== v76 · Ajuste a una línea, tiles de temporada y panel único de acciones ===== */
function cpFitAll(root){try{(root||document).querySelectorAll('.cpFit').forEach(el=>{const inn=el.firstElementChild;if(!inn)return;inn.style.transform='';inn.style.display='inline-block';inn.style.width='max-content';el.style.height='';el.style.overflow='hidden';
 const aw=el.clientWidth,iw=inn.scrollWidth;if(!aw||!iw)return;const k=Math.max(.5,Math.min(1,aw/iw));
 if(k<1){inn.style.transformOrigin='0 0';inn.style.transform='scale('+k.toFixed(3)+')';el.style.height=Math.ceil(inn.offsetHeight*k)+'px'}})}catch(e){}}
try{if(typeof window!=='undefined'&&typeof window.addEventListener==='function'&&!window.__cpFitBound){window.__cpFitBound=true;window.addEventListener('resize',()=>cpFitAll(document))}}catch(e){}
function cpRing(val,col,frac){const C=(2*Math.PI*39).toFixed(1),dash=(C*Math.max(0,Math.min(1,frac||0))).toFixed(1),L=String(val).length,fs=Math.max(10,Math.min(28,Math.floor(100/Math.max(1,L))));
 return `<div class="donut-chart"><svg viewBox="0 0 100 100" role="img" aria-label="${escP(val)}"><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" style="stroke:var(--bar)"/>${frac>0?`<circle cx="50" cy="50" r="39" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="${dash} ${C}" transform="rotate(-90 50 50)" style="stroke:${col}"/>`:''}<text x="50" y="${50+fs*.36}" text-anchor="middle" style="fill:var(--ink);font-size:${fs}px;font-weight:700;letter-spacing:-.04em;font-family:'Space Mono',ui-monospace,monospace">${escP(val)}</text></svg></div>`}
/* tres tiles con el diseño de CTL/ATL/TSB: misma línea y mismo tamaño. it = [{lab,val,col,frac,cap?}] */
function cpTile3(it,mt){
 const tile=x=>`<div class="rgx" style="min-width:0;width:100%"><div class="cpFit" data-align="center" style="width:100%;text-align:center;white-space:nowrap;margin-bottom:6px;min-height:20px;line-height:20px"><span style="display:inline-block;white-space:nowrap"><b class="rl" style="font-size:13px;font-weight:500;margin:0;white-space:nowrap">${escP(x.lab)}</b></span></div>${cpRing(String(x.val),x.col,x.frac)}${x.cap?`<div class="cpFit" data-align="center" style="width:100%;text-align:center;white-space:nowrap;margin-top:2px;min-height:14px;line-height:14px"><span style="display:inline-block;white-space:nowrap"><span class="rc" style="font-size:10px;margin:0">${escP(x.cap)}</span></span></div>`:''}</div>`;
 return `<div class="cta glass-card" style="margin:${mt==null?'10px 0 14px':mt};gap:6px">${it.map(tile).join('')}</div>`;
}
function cpTilesHtml(plan,main){
 const tot=plan.blocks.length;
 return cpTile3([{lab:'N° Ciclos',val:plan.cycles.length,col:'var(--emerald-light)',frac:1},{lab:'Competiciones',val:tot,col:'var(--coral)',frac:1},{lab:'Compt. A',val:plan.anchors.length,col:'var(--gold)',frac:tot?plan.anchors.length/tot:0}]);
}
let cpOutWk=0,cpOutKey='';
function actionsCardHtml(c,P,wi){
 const today=localISO(),rd=today<c.start?c.start:(today>c.end?c.end:today),w=c.weeks[wi];
 const orig=state.originalCycle?'<b>Plan original conservado</b><p class="hp-note">La primera versión permanece guardada y no se sobrescribe.</p><button type="button" id="cpRestoreOriginal" class="hp-btn">Restaurar plan original</button>':'';
 const lista=(t,a,f)=>(a||[]).length?'<b>'+t+'</b><ul class="hp-note">'+a.slice(-5).reverse().map(f).join('')+'</ul>':'';
 const hist=orig+lista('Replanificaciones',state.replanHistory,x=>`<li>${dateLabel(x.date)} · ${escP(x.label)} · ${x.changed} sesiones modificadas</li>`)+lista('Evaluaciones anteriores',state.evaluationHistory,e=>`<li>${dateLabel(e.start)}–${dateLabel(e.end)} · ${escP(e.nextLabel||'Evaluado')}</li>`);
 return AFFPLAN.acciones({wi,semana:{n:wi+1,a:w.days[0].date,b:w.days[w.days.length-1].date,conf:!!w.hyConf,cambios:HY.cambiosSemana(c,wi),armed:!!P.armedReset},deshacer:P.undoDays,
  replan:{min:today>c.start?today:c.start,max:c.end,v:rd},hist});
}

/* ===== v77 · Texto de sesión en formato Workout Builder de Intervals.icu ===== */
function wzRange(zone){const M={Z1:[45,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,150]};const k=String(zone||'').match(/Z[1-7]/g);if(!k)return null;
 const lo=Math.min(...k.map(z=>M[z][0])),hi=Math.max(...k.map(z=>M[z][1]));return lo+'-'+hi+'%'}
function wzCue(name){return String(name||'').replace(/\([^)]*\)/g,'').replace(/\b\d+\s*(?:×\s*\d+\s*)?(?:min|m|s)?\b/gi,'').replace(/[\d\/×^<>!:]/g,'').replace(/\s{2,}/g,' ').replace(/[\s.\-·]+$/,'').trim()}
/* v246 · «Press lap» en el paso suave justo anterior a cada serie: en el Edge queda abierto hasta pulsar Lap y la serie empieza donde toca. La duración se mantiene
   (Intervals la exige y con ella calcula tiempo y TSS). Serie = pasos seguidos en Z3 o más que suman 3 min o más. Una pulsación por serie.
   No se aplica a la activación previa a un test ni a las recuperaciones incompletas a propósito («parcial», «aeróbica»). Solo cambia el texto: ni pasos, ni horas, ni TSS. */
function lapSteps(steps){
 const top=x=>{const k=String(x&&x.zone||'').match(/Z[1-7]/g);return k?Math.max(...k.map(z=>+z[1])):0},out=new Set();
 for(let i=1;i<steps.length;i++){
  const p=steps[i-1];if(top(steps[i])<3||top(p)>=3||top(p)<1)continue;
  if(/^activaci/i.test(steps[i].name)||/^recuperaci[oó]n (parcial|aer[oó]bica)/i.test(p.name))continue;
  let m=0;for(let k=i;k<steps.length&&top(steps[k])>=3;k++)m+=Number(steps[k].min)||0;
  if(m>=3)out.add(i-1)}
 return out}
function intervalsText(session){
 const steps=Array.isArray(session&&session.steps)?session.steps:[];
 if(!steps.length)return{kind:'none',text:''};
 const title=String(session.type||'Sesión');
 if(session.priority==='fuerza'||steps.some(x=>!wzRange(x.zone))){
  const L=[title+' · texto libre (no es un Workout de potencia)',''];
  steps.forEach(x=>{L.push(x.name+' · '+x.min+' min');if(x.detail)L.push('  '+x.detail);(x.rx||[]).forEach(r=>L.push('  - '+r))});
  return{kind:'text',text:L.join('\n')};
 }
 const rpm=x=>{const m=String(x.detail||'').match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*rpm/i);return m?' '+m[1]+'-'+m[2]+'rpm':''};
 const lap=lapSteps(steps),pl=i=>lap.has(i)?'Press lap ':'';
 const mk=(x,i)=>{
  const rng=wzRange(x.zone),cue=wzCue(x.name),mm=String(x.detail||'').match(/(\d+)\s*×\s*(\d+)\s*s\s+en\s+Z[1-7]\s+con\s+(\d+)\s*s/);
  if(mm&&/micro/i.test(x.name))return{key:'micro'+i,micro:{reps:+mm[1],on:+mm[2],off:+mm[3],cue,rng}};
  const free=/^test$/i.test(cue);
  return{key:pl(i)+cue+'|'+x.min+'|'+rng,line:'- '+pl(i)+(cue?cue+' ':'')+(Number(x.min)<1?Math.round(x.min*60)+'s ':x.min+'m ')+(free?'freeride':rng)+rpm(x),min:x.min,rng,cue};
 };
 const it=steps.map(mk);let head=null,tail=null;
 if(/^calentamiento/i.test(steps[0].name)){const hi=(wzRange(steps[0].zone)||'75%').split('-')[1];head=lap.has(0)?'- Press lap Calentamiento '+steps[0].min+'m 50-'+hi:'- '+steps[0].min+'m ramp 50-'+hi;it.shift()}
 if(it.length&&/vuelta a la calma/i.test(steps[steps.length-1].name)){const x=steps[steps.length-1];tail='- '+x.min+'m ramp 56-45%';it.pop()}
 const L=[];if(head){L.push('Calentamiento',head,'')}
 L.push('Bloque principal');
 let i=0;
 const pushLines=(a)=>a.forEach(x=>L.push(x.line));
 while(i<it.length){
  const x=it[i];
  if(x.micro){const m=x.micro,sr=wzRange('Z1-Z2');L.push('',m.reps+'x','- '+m.on+'s '+m.rng,'- '+m.off+'s '+sr,'');i++;continue}
  let done=false;
  for(let n=1;n<=3&&!done;n++){
   if(i+n>it.length)break;let k=1;
   const unit=it.slice(i,i+n).map(z=>z.key);if(unit.some(z=>String(z).startsWith('micro')))continue;
   while(i+(k+1)*n<=it.length&&it.slice(i+k*n,i+(k+1)*n).every((z,j)=>z.key===unit[j]))k++;
   if(k>=2){L.push('',k+'x');pushLines(it.slice(i,i+n));L.push('');i+=k*n;done=true}
  }
  if(!done){L.push(x.line);i++}
 }
 if(tail){L.push('','Vuelta a la calma',tail)}
 let text=L.join('\n').replace(/\n{3,}/g,'\n\n').replace(/\n+$/,'');
 return{kind:'workout',text};
}
function cpCopyText(t,btn,pre){const ok=()=>{const o=btn.dataset.l||btn.textContent;btn.dataset.l=o;btn.textContent='Copiado';setTimeout(()=>{btn.textContent=o},1800)};
 const fb=()=>{try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();const r=document.execCommand('copy');ta.remove();if(r)return ok()}catch(e){}
  try{const rg=document.createRange();rg.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(rg)}catch(e){}btn.textContent='Selecciona y copia'};
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb()}catch(e){fb()}}
function woBlockHtml(session,id){
 const r=intervalsText(session);if(!r.text)return'';
 return `<div style="margin-top:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg);overflow:hidden"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;background:var(--soft)"><b style="font-size:.8rem">${r.kind==='workout'?'Para Intervals.icu · Workout Builder':'Texto de la sesión'}</b><button type="button" class="chip cpWoCopy" data-wo="${id}" style="cursor:pointer;border:0">Copiar</button></div><pre id="${id}" style="margin:0;padding:10px;white-space:pre-wrap;word-break:break-word;font:12px/1.5 'Space Mono',ui-monospace,monospace;color:var(--ink);user-select:all;-webkit-user-select:all">${escP(r.text)}</pre>${r.kind==='workout'?`<div class="note" style="padding:6px 10px 8px">Potencias en % del FTP (${plannerFtp()} W): comprueba que coincide con el FTP de Intervals.icu. En Intervals.icu: Workouts › nuevo workout › pega el texto en el editor.${/^- Press lap /m.test(r.text)?' En los pasos con «Press lap», el Garmin espera: pulsa Lap para empezar la serie y no lo pulses durante ella.':''}</div>`:''}</div>`;
}
function cpDetails(id,head,visible,hidden,open){return `<div class="card" style="margin-top:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h2 style="margin:0">${head}</h2><button type="button" class="chip cpDetBtn" data-det="${id}" style="cursor:pointer;border:0;flex:0 0 auto">${open?'Ocultar detalles':'Ver detalles'}</button></div>${visible}<div id="${id}" style="display:${open?'block':'none'}">${hidden}</div></div>`}

/* ===== AFF · Planificador híbrido · fase 1 =====
   Capa por encima del motor: no cambia makeCycle ni ENGINE. Trabaja sobre c.weeks[].days[].session/secondarySession.
   Campos nuevos (opcionales, no alteran ciclos guardados): session.hyId, session.hyFrom, day.hyRest, day.hyRestProg, week.hyDisc. */
const HY=(function(){
 const SEVN={negro:3,rojo:2,amarillo:1},GLY={negro:'■',rojo:'▲',amarillo:'●'},SEVL={negro:'Negro',rojo:'Rojo',amarillo:'Amarillo'},SEVC={negro:'#111',rojo:'#D8453A',amarillo:'#eab308'};
 const RANKL={clave:'Clave',secundaria:'Secundaria',comodin:'Complemento'},RANKC={clave:'var(--coral)',secundaria:'var(--gold)',comodin:'var(--emerald-light)'},RANKT={clave:'CLAVE',secundaria:'SEC',comodin:'COM'};
 const KIND={calidad:'Calidad',fondo:'Día largo',volumen:'Volumen Z2',fuerza:'Fuerza'};
 const diff=(a,b)=>daysBetween(a,b),dl=d=>dateLabel(d).replace(/\./g,''),fn=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2});
 const clone=o=>JSON.parse(JSON.stringify(o));
 const ui={sel:null,sheet:null,undo:[],msg:'',armed:null,view:'plan'};
 let CUR=null;
 const real=s=>!!s&&Number(s.hours)>0&&s.priority!=='event'&&s.priority!=='descanso';
 const kindOf=s=>{const p=s.priority;return p==='calidad'||p==='calidad2'||p==='test'?'calidad':p==='fondo'?'fondo':p==='fuerza'?'fuerza':'volumen'};
 const rankOf=(kind,h)=>kind==='calidad'||kind==='fondo'?'clave':kind==='fuerza'?'secundaria':(h>=2?'secundaria':'comodin');
 const nid=()=>'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const nameOf=s=>'['+RANKT[s.rank]+'] '+String(s.type||'Sesión');

 /* v241 · por qué una calidad no está en un día limpio (se calcula sobre el plan actual, también tras mover). v242: con clave, para saber qué motivos ya se aceptaron */
 const nlMal=date=>{const g=diff(localISO(),date);return g>=0&&g<=1&&latestReadiness().level!=='normal'};
 function nlMotivos(cy,d,s){if(s.kind!=='calidad'||d.entre||d.event)return[];const r=[];
  if(d.postNight)r.push({k:'noche',t:d.code==='D'?'es el día libre tras la última noche':'es el día tras la última noche, con trabajo'});
  const cerca=(cy.antes||[]).concat(cy.weeks.flatMap(w=>w.days)).filter(x=>x.date!==d.date&&!x.event&&Math.abs(diff(x.date,d.date))<2);
  cerca.filter(x=>x.sessions.some(y=>y.kind==='calidad')).forEach(x=>r.push({k:'cal:'+x.date,t:'quedan menos de 48 h con la calidad del '+dl(x.date)}));
  cerca.filter(x=>x.sessions.some(y=>y.kind==='fondo')).forEach(x=>r.push({k:'larga:'+x.date,t:'está junto a la salida larga del '+dl(x.date)}));return r}
 const nlClaves=(c,s)=>{const cy=build(c).cy,L=locate(cy,s.hyId);return L?nlMotivos(cy,L.d,L.s).map(x=>x.k):[]};
 const nlDos=o=>{const p=o.intervalSpec;return p&&p.sets&&p.workMin&&!/\d ×/.test(String(o.type))?' ('+p.sets+' × '+p.workMin+' min)':''};
 function nlHtml(mdl,d,s,locked){const md=mdl.weeks.flatMap(w=>w.days).find(x=>x.date===d.date),ms=md&&md.sessions.find(x=>x.id===s.hyId);if(!ms)return'';
  const bt=(a,t,cls,op)=>'<button type="button" class="hp-btn sm'+(cls?' '+cls:'')+'" data-hy="'+a+'" data-id="'+s.hyId+'"'+(op?' data-op="'+op+'"':'')+(locked?' disabled':'')+'>'+escP(t)+'</button>';
  const r=nlMotivos(mdl,md,ms),nuevos=r.filter(x=>!nlVale(ms,d.date,x.k)),txt=L=>escP(L.map(x=>x.t).join(' y ')),ya=r.length>nuevos.length;
  let h=s.nlAntes?'<div class="hp-nl"><p class="hp-note">'+(s.nlRep?'Suavizada al replanificar por la recuperación.':'Cambiada por ti.')+' Antes: '+escP(s.nlAntes.type+nlDos(s.nlAntes))+'.</p><div class="hp-row">'+bt('nlVolver','Volver a la original')+'</div></div>':'';
  if(!r.length)return h;
  if(!nuevos.length)return h||'<div class="hp-nl"><p class="hp-note">✓ Aceptada en este día ('+txt(r)+').</p><div class="hp-row">'+bt('nlRevisar','Volver a avisarme')+'</div></div>';
  return h+'<div class="hp-nl" style="border:2px solid #eab308;border-radius:12px;padding:10px;margin:8px 0"><p class="hp-note" style="color:var(--ink);margin-top:0"><b>⚠ '+(ya?'Motivo nuevo:':'No es un día limpio:')+'</b> '+txt(nuevos)+'.'+(nlMal(d.date)?' <b style="color:#D8453A">La recuperación no es normal.</b>':'')+'</p><div class="hp-row" style="flex-wrap:wrap">'+bt('nlOk','Aceptar','pri')+(s.corta?'':nlOpciones(s).map(o=>bt('nlRed',o[1],'',o[0])).join(''))+'</div></div>'}
 function nlAct(c,id,a,op){const L=findReal(c,id);if(!L)return false;const s=L.s,acepta=()=>{s.nlOk=L.d.date+'|'+s.type;s.nlMot=nlClaves(c,s)};
  if(a==='nlOk')acepta();
  else if(a==='nlRevisar'){delete s.nlOk;delete s.nlMot}
  else if(a==='nlRed'){if(!nlCambia(s,op,L.w.phase||'general'))return false;acepta()}
  else if(a==='nlVolver'){if(!s.nlAntes)return false;const o=s.nlAntes;NL_CAMPOS.forEach(k=>{if(o[k]===undefined)delete s[k];else s[k]=o[k]});delete s.nlAntes;delete s.nlOk;delete s.nlMot;delete s.nlRep}
  else return false;
  recalcWeek(L.w);return true}

 /* ---------- modelo ligero (para reglas y vistas previas) ---------- */
 function build(c){
  const map=new Map();let n=0;const noches=nochesDe(c);
  const previo=[state.previousCycle,state.generated].filter(x=>x&&x.weeks&&x.start<c.start).flatMap(x=>x.weeks.flatMap(w=>w.days||[])),antes=[2,1].map(k=>previo.filter(d=>d.date===plus(c.start,-k)).pop()).filter(Boolean)
   .map(d=>({date:d.date,sessions:[d.session,d.secondarySession].filter(real).map(s=>({id:'antes-'+d.date+s.type,kind:kindOf(s),type:s.type,hours:Number(s.hours),blk:!!s.blk||/encadenado/i.test(String(s.type||''))}))}));
  const weeks=c.weeks.map(w=>({name:w.name,phase:w.phase||'',conf:!!w.hyConf,deload:!!w.deload,hasEvent:w.days.some(d=>d.eventInfo),
   days:w.days.map(d=>{
    const L=[d.session,d.secondarySession].filter(real).map(s=>{if(!s.hyId)s.hyId=nid();const kind=kindOf(s),h=Number(s.hours);
     const m={id:s.hyId,kind,type:s.type,hours:h,test:s.priority==='test'||/durabilidad|test/i.test(String(s.type||'')),paso:kind==='fondo'&&(s.steps||[]).some(y=>y.zone==='Z3'||/\bpaso\b/i.test(String(y.name||''))),red:!!s.piernaRed,ok:s.visperaOk||'',prime:!!(s.sweetPrime||s.profilePrime),ok48:s.ok48||'',tpl:kind==='fuerza'?(s.template===2?'B':'A'):'',rank:rankS(s),nlOk:s.nlOk||'',nlMot:s.nlMot||[],blk:!!s.blk||/encadenado/i.test(String(s.type||'')),origDate:s.hyFrom||d.date,moved:!!s.hyFrom&&s.hyFrom!==d.date};map.set(m.id,s);n++;return m});
    const rs=!!(d.session&&d.session.priority==='descanso'&&/programado/i.test(d.session.type||''));
    return{date:d.date,conf:!!w.hyConf,code:d.code,postNight:!!(noches.get(d.date)||{}).post,entre:!!(noches.get(d.date)||{}).entre,avail:Number(d.availability)||0,hol:!!d.holiday,restProg:!!d.hyRestProg||rs,
     event:d.eventInfo?{name:d.eventInfo.competitionName||d.eventInfo.name||'Prueba',prio:d.eventInfo.competitionPriority||'C',id:d.eventInfo.competitionId||d.eventInfo.competitionName||'',nr:noCorrida(d.eventInfo.competitionId)}:null,sessions:L}})}));
  return{cy:{start:c.start,weeks,antes},map}}
 const dayOf=(cy,date)=>{for(const w of cy.weeks)for(const d of w.days)if(d.date===date)return d;return null};
 const weekIdx=(cy,date)=>cy.weeks.findIndex(w=>w.days.some(d=>d.date===date));
 function locate(cy,id){for(const w of cy.weeks)for(const d of w.days){const i=d.sessions.findIndex(s=>s.id===id);if(i>=0)return{w,d,i,s:d.sessions[i]}}return null}
 /* v289: un día admite dos sesiones; antes la tercera se perdía sin avisar */
 const lleno=d=>d.sessions.length>=2,LLENO='Ese día ya tiene dos sesiones. Intercámbiala por una de ellas o cancela una antes.';
 function doMove(cy,id,to){const L=locate(cy,id),t=dayOf(cy,to);if(!L||!t||L.d===t||lleno(t))return false;L.d.sessions.splice(L.i,1);t.sessions.push(L.s);L.s.moved=L.s.origDate!==to;return true}
 function doSwap(cy,a,b){const A=locate(cy,a),B=locate(cy,b);if(!A||!B||A.d===B.d)return false;
  const da=A.d,db=B.d,sa=A.s,sb=B.s;da.sessions.splice(da.sessions.indexOf(sa),1);db.sessions.splice(db.sessions.indexOf(sb),1);
  db.sessions.push(sa);da.sessions.push(sb);sa.moved=sa.origDate!==db.date;sb.moved=sb.origDate!==da.date;return true}
 const isLocked=(d,today)=>d.date<today||!!d.conf;
 const bikes=d=>d.sessions.filter(s=>s.kind!=='fuerza');
 const worst=al=>al.reduce((m,a)=>SEVN[a.sev]>(m?SEVN[m]:0)?a.sev:m,null);

 /* ---------- v230 · aviso de 48 h tras una prueba B o C y víspera de una C (solo avisa) ----------
    Calidad, test, salida larga con Paso o activación de descarga en los 2 días posteriores a la ÚLTIMA jornada, o la víspera de una C
    (la salida larga de la víspera ya la cubre «pre»). Nota, no aviso: calidad o Paso a 2 días en base o desarrollo. Las A no entran. */
 function noCorrida(id){try{return((getSeasonCfg().goalConfirm||{})[id]||{}).raced===false}catch(e){return false}}
 function bloques(cy){const B=[];cy.weeks.forEach(w=>w.days.forEach(d=>{if(!d.event)return;const l=B[B.length-1];
  if(l&&l.id===d.event.id&&sumar(l.last,1)===d.date)l.last=d.date;else B.push({id:d.event.id,name:d.event.name,prio:d.event.prio||'C',nr:!!d.event.nr,first:d.date,last:d.date})}));return B}
 const tipo48=s=>s.test?'test':s.kind==='calidad'?'cal':s.kind==='fondo'&&s.paso?'paso':s.prime?'act':'';
 const T48={test:'Test',cal:'Calidad',paso:'Salida larga con Paso',act:'Activación de descarga'};
 const dias=n=>n+(n===1?' día':' días');
 const token48=(s,date,x)=>[x.tipo,x.ev.id,x.ev.last,x.ev.prio,date,s.type,s.hours].join('|');
 function eval48(cy,s,date){
  const tipo=tipo48(s);if(!tipo)return null;let post=null,visp=null;
  bloques(cy).forEach(b=>{if(b.prio==='A')return;const g=diff(b.last,date);
   if(!b.nr&&g>=1&&g<=2&&(!post||g<post.gap))post={ev:b,gap:g,tipo,when:'post'};
   if(b.prio==='C'&&diff(date,b.first)===1)visp={ev:b,gap:1,tipo,when:'visp'}});
  const x=post||(tipo!=='paso'?visp:null);if(!x)return null;
  const fase=(cy.weeks[weekIdx(cy,date)]||{}).phase;
  x.nivel=x.when==='post'&&x.gap===2&&(tipo==='cal'||tipo==='paso')&&(fase==='general'||fase==='development')?'nota':'aviso';
  return x}
 const titulo48=x=>T48[x.tipo]+(x.when==='visp'?' la víspera de ':' a '+dias(x.gap)+' de ')+x.ev.name;
 function lista48(cy){const o=[];cy.weeks.forEach((w,wi)=>w.days.forEach(d=>d.sessions.forEach(s=>{const x=eval48(cy,s,d.date);
   if(!x||s.ok48===token48(s,d.date,x))return;o.push(Object.assign(x,{date:d.date,wi,sid:s.id,type:s.type,hours:s.hours}))})));return o}
 const frase48=x=>x.when==='visp'?'la víspera de '+x.ev.name+' (prueba '+x.ev.prio+', '+dl(x.ev.first)+')'
   :'a '+dias(x.gap)+' de '+x.ev.name+' (prueba '+x.ev.prio+', acabó el '+dl(x.ev.last)+')';
 const nota48=x=>'Nota: «'+x.type+'» queda '+frase48(x)+'. Encaja con la regla del plan.';

 /* ---------- reglas ---------- */
 /* v228 (E7): fuerza de pierna la víspera de una sesión clave (o 2 días antes de un test o una prueba). Solo avisa. */
 const esClave=s=>s.kind==='calidad'||s.test||(s.kind==='fondo'&&s.paso);
 const sumar=(iso,n)=>new Date(Date.parse(iso+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
 /* fuerza de pierna anotada en Fuerza (aunque sea en sábado); la reducida no cuenta */
 function hechas(){const api=window.FZAPI,o=[];if(!api)return o;const L=api.log()||{};
  Object.keys(L).forEach(k=>{const s=L[k],m=/^w(\d+)([AB])$/.exec(k);if(!m||!s||!/^\d{4}-\d{2}-\d{2}$/.test(s.d||''))return;
   const legs=(s.ex||[]).filter(e=>e&&RX_PIERNA.includes(e.n)&&((AFFSETS.done(e.sets).length)||Number(e.s)>0));
   if(legs.length)o.push({date:s.d,wk:sumar('1970-01-01',api.ws/864e5+(+m[1])*7),tpl:m[2],red:legs.every(e=>e.red)})});
  return o}
 function claveEn(cy,date){const d=dayOf(cy,date);if(!d)return null;
  if(d.event)return{date,name:d.event.name,event:true,test:false};
  const s=d.sessions.find(esClave);return s?{date,name:s.type,event:false,test:s.test,paso:s.kind==='fondo'}:null}
 function claveTras(cy,date){
  const a=claveEn(cy,sumar(date,1));if(a)return Object.assign(a,{gap:1});
  const b=claveEn(cy,sumar(date,2));if(b&&(b.test||b.event))return Object.assign(b,{gap:2});return null}

 function audit(cy){
  const A=[],add=(sev,id,title,detail,dates,wk)=>{dates=[...new Set(dates)].sort();wk=wk||[...new Set(dates.map(x=>weekIdx(cy,x)))];A.push({sev,id,title,detail,dates,wk,key:id+'|'+dates.join(',')+'|'+wk.join(',')})};
  const days=cy.weeks.flatMap(w=>w.days),all=[];
  days.forEach(d=>{
   d.sessions.forEach(s=>all.push({s,date:d.date}));
   if(d.event){if(d.sessions.length)add('negro','evento','Entrenamiento en día de competición',dl(d.date)+': una jornada de competición no admite sesiones de entrenamiento.',[d.date]);return}
   const h=d.sessions.reduce((a,s)=>a+s.hours,0);
   if(h>d.avail+.01)add('negro','disp','Disponibilidad superada',dl(d.date)+': '+fn(h)+' h previstas frente a '+fn(d.avail)+' h disponibles.',[d.date]);
   if(d.restProg&&d.sessions.length)add('amarillo','rest','Día de descanso programado',dl(d.date)+': el planificador reservó este día para recuperar.',[d.date]);
   if(d.hol&&d.sessions.some(x=>x.kind==='fuerza'))add('negro','fest','Fuerza en día festivo',dl(d.date)+': los festivos no admiten sesiones de fuerza.',[d.date]);
   const b=bikes(d),f=d.sessions.filter(s=>s.kind==='fuerza');
   if(d.sessions.length>2||b.length>1||f.length>1)add('negro','doble','Doble sesión no permitida',dl(d.date)+': solo se admite una sesión de bici y una de fuerza como máximo.',[d.date]);
   else if(b.length&&f.length&&['calidad','fondo'].includes(b[0].kind))add('negro','doble','Doble sesión no permitida',dl(d.date)+': la fuerza no puede ir con '+(b[0].kind==='calidad'?'una bici de calidad':'el día largo')+'.',[d.date]);
   /* v240: noches */
   if(d.entre&&b.some(s=>s.kind==='calidad'||s.kind==='fondo'||s.prime))add('negro','noche','No permitido entre dos noches',dl(d.date)+': entre dos noches solo rodaje Z2 y fuerza.',[d.date]);
   else if(d.postNight){const q=b.filter(s=>s.kind==='calidad'),otra=b.filter(s=>s.kind!=='calidad'&&(s.prime||s.paso));
    if(q.some(s=>!nlVale(s,d.date,'noche'))){const mal=nlMal(d.date);add(mal?'rojo':'amarillo','noche2','Calidad el día tras noche',dl(d.date)+': '+(mal?'la recuperación no es normal. ':'')+TRAS_NOTA,[d.date])}
    if(otra.length)add('negro','noche','Intensidad tras turno de noche',dl(d.date)+': tras una noche, el rodaje y la salida larga van en Z2.',[d.date])}
  });
  const q=all.filter(x=>x.s.kind==='calidad'),fo=all.filter(x=>x.s.kind==='fondo'),fu=all.filter(x=>x.s.kind==='fuerza');
  /* v240: también contra los dos últimos días del ciclo anterior, y sin dos salidas de 3,5 h o más seguidas */
  const nlK=x=>(x.s.kind==='fondo'?'larga:':'cal:')+x.date,vista=(x,y)=>nlVale(x.s,x.date,nlK(y))||nlVale(y.s,y.date,nlK(x)); // v242: solo calla el motivo aceptado
  const ant=(cy.antes||[]).flatMap(d=>d.sessions.map(s=>({s,date:d.date}))),borde=(x,y,id,t,txt)=>{const g=Math.abs(diff(x.date,y.date));if(g<2&&!vista(x,y))add('rojo',id,t,dl(x.date)+' (ciclo anterior) y '+dl(y.date)+': '+txt,[y.date],[weekIdx(cy,y.date)])};
  ant.filter(x=>x.s.kind==='calidad').forEach(x=>{q.forEach(y=>borde(x,y,'qq','Calidad demasiado próxima','mínimo 2 días.'));fo.forEach(y=>borde(x,y,'qf','Calidad y día largo próximos','mínimo 2 días.'))});
  ant.filter(x=>x.s.kind==='fondo').forEach(x=>q.forEach(y=>borde(x,y,'qf','Calidad y día largo próximos','mínimo 2 días.')));
  {const L=(cy.antes||[]).concat(days),h=d=>bikes(d).reduce((a,s)=>a+s.hours,0);
   for(let i=1;i<L.length;i++){const x=L[i-1],y=L[i];if(weekIdx(cy,y.date)<0||diff(x.date,y.date)!==1||y.event||x.event)continue;
    if(h(x)>=3.5&&h(y)>=3.5&&!bikes(x).concat(bikes(y)).some(s=>s.blk))add('amarillo','ll','Dos salidas de 3,5 h o más seguidas',dl(x.date)+' y '+dl(y.date)+': '+fn(h(x))+' h y '+fn(h(y))+' h.',[x.date,y.date],[weekIdx(cy,y.date)])}}
  const pairs=(a,b,same)=>{const o=[];a.forEach((x,i)=>b.forEach((y,j)=>{if(same&&j<=i)return;const g=Math.abs(diff(x.date,y.date));if(g<2)o.push([x,y,g])}));return o};
  pairs(q,q,true).forEach(([x,y,g])=>vista(x,y)||add('rojo','qq','Calidad demasiado próxima',dl(x.date)+' y '+dl(y.date)+': '+g+' día(s) de separación (mínimo 2).',[x.date,y.date]));
  pairs(q,fo,false).forEach(([x,y,g])=>vista(x,y)||add('rojo','qf','Calidad y día largo próximos',dl(x.date)+' ('+x.s.type+') y '+dl(y.date)+': '+g+' día(s) de separación (mínimo 2).',[x.date,y.date]));
  pairs(fu,fu,true).forEach(([x,y,g])=>add('amarillo','ff','Fuerza con menos de 48 h',dl(x.date)+' y '+dl(y.date)+': '+g+' día(s) de separación. Conviene separarlas al menos 2 días.',[x.date,y.date]));
  days.filter(d=>d.event&&d.event.prio==='A').forEach(ev=>{const nm='«'+ev.event.name+'» (prueba A)';
   all.forEach(x=>{const g=diff(x.date,ev.date);
    if(g>=1&&g<=2&&(x.s.kind==='calidad'||x.s.kind==='fondo'))add('rojo','pre','Carga alta antes de una prueba',dl(x.date)+': «'+x.s.type+'» a '+g+' día(s) de '+nm+'. Se recomienda ir descargando.',[x.date,ev.date]);
    else if(g>=1&&g<=2&&x.s.kind==='fuerza')add('amarillo','prefz','Fuerza justo antes de una prueba',dl(x.date)+': fuerza a '+g+' día(s) de '+nm+'.',[x.date,ev.date]);
    if(g<=-1&&g>=-2&&x.s.kind==='calidad')add('rojo','post','Calidad justo después de una prueba',dl(x.date)+': «'+x.s.type+'» a '+(-g)+' día(s) de '+nm+'. Prioriza la recuperación.',[x.date,ev.date])})});
  /* v230: B y C, contadas como un bloque. Antes: desde la primera jornada. Después y víspera de una C: lista48 */
  const BC=bloques(cy).filter(b=>b.prio!=='A');
  all.forEach(x=>{const b=BC.filter(b=>{const g=diff(x.date,b.first);return g>=1&&g<=2}).sort((p,r)=>diff(x.date,p.first)-diff(x.date,r.first))[0];if(!b)return;
   const g=diff(x.date,b.first),nm='«'+b.name+'» (prueba '+b.prio+')',v=eval48(cy,x.s,x.date);
   if(v&&v.when==='visp'&&v.ev.first===b.first)return;
   if(x.s.kind==='calidad'||x.s.kind==='fondo')add('amarillo','pre','Carga alta antes de una prueba',dl(x.date)+': «'+x.s.type+'» a '+g+' día(s) de '+nm+'. Se recomienda ir descargando.',[x.date,b.first]);
   else if(x.s.kind==='fuerza')add('amarillo','prefz','Fuerza justo antes de una prueba',dl(x.date)+': fuerza a '+g+' día(s) de '+nm+'.',[x.date,b.first])});
  lista48(cy).filter(x=>x.nivel==='aviso').forEach(x=>{const ref=x.when==='visp'?x.ev.first:x.ev.last;
   A.push({sev:'amarillo',id:'h48',sid:x.sid,tipo:x.tipo,date:x.date,title:titulo48(x),
    detail:dl(x.date)+': «'+x.type+'». '+(x.when==='visp'?'Prueba '+x.ev.prio+' el '+dl(x.ev.first)+'.':'Prueba '+x.ev.prio+', acabó el '+dl(x.ev.last)+'. Mejor desde el '+dl(sumar(x.ev.last,3))+'.'),
    dates:[ref,x.date].sort(),wk:[x.wi],key:'h48|'+x.sid+'|'+x.date})});
  cy.weeks.forEach((w,wi)=>{const qs=q.filter(x=>weekIdx(cy,x.date)===wi).length,fs=fo.filter(x=>weekIdx(cy,x.date)===wi).length;
   if(w.deload&&qs>1)add('amarillo','desc','Descarga con demasiada calidad',w.name+': la semana de descarga tiene '+qs+' sesiones de calidad. Se recomienda una como máximo.',[],[wi]);
   if(!w.deload&&!w.hasEvent&&!fs)add('amarillo','nofondo','Semana de carga sin día largo',w.name+': no queda ninguna salida larga.',[],[wi])});
  const vis=(date,k,hecha)=>add('amarillo','vispera',k.gap===1?'Pierna la víspera de una sesión clave':'Pierna 2 días antes de un '+(k.test?'test':'día de prueba')+' (aviso leve)',dl(date)+': fuerza de pierna'+(hecha?' ya anotada':'')+'; el '+dl(k.date)+' toca «'+k.name+'».',[date,k.date]);
  const reg=hechas();
  fu.forEach(x=>{if(x.s.red||reg.some(h=>h.date===x.date||(h.tpl===x.s.tpl&&x.date>=h.wk&&x.date<=sumar(h.wk,6))))return;const k=claveTras(cy,x.date);if(k&&!k.event&&x.s.ok!==k.date)vis(x.date,k,false)});
  reg.forEach(h=>{if(h.red)return;const k=claveTras(cy,h.date);if(k&&!k.event)vis(h.date,k,true)});
  return A.sort((a,b)=>SEVN[b.sev]-SEVN[a.sev]||(a.dates[0]||'').localeCompare(b.dates[0]||''));
 }
 function preview(cy,op){const before=new Set(audit(cy).map(a=>a.key));const c2=clone(cy);op(c2);const nw=audit(c2).filter(a=>!before.has(a.key));
  const nk=x=>x.sid+'|'+x.date,antes=new Set(lista48(cy).filter(x=>x.nivel==='nota').map(nk));
  return{sev:worst(nw),items:nw,notes:lista48(c2).filter(x=>x.nivel==='nota'&&!antes.has(nk(x)))}}
 /* v228: días a los que puede ir la fuerza sin crear otro aviso (misma semana del ciclo) */
 function huecos(cy,id,t){
  const L=locate(cy,id);if(!L)return[];const s=L.s,w=L.w,reg=hechas(),out=[];
  const otras=[];cy.weeks.forEach(x=>x.days.forEach(d=>d.sessions.forEach(o=>{if(o.kind==='fuerza'&&o.id!==id)otras.push(d.date)})));
  reg.forEach(h=>{if(h.date!==L.d.date&&h.date<t)otras.push(h.date)});
  const antes=new Set(audit(cy).map(a=>a.key));
  w.days.forEach(d=>{
   if(d.date===L.d.date||d.date<t||d.event||d.conf||d.hol||d.restProg)return;
   const dow=new Date(d.date+'T00:00:00Z').getUTCDay();if(dow===0||dow===6)return;
   if(d.code==='N')return;
   if(d.sessions.some(o=>esClave(o)||o.kind==='fondo'||o.kind==='fuerza'))return;
   if(d.sessions.reduce((a,o)=>a+o.hours,0)+s.hours>d.avail+.01)return;
   if(otras.some(x=>Math.abs(diff(x,d.date))<2))return;
   if(claveTras(cy,d.date))return;
   const lo=d.date<L.d.date?d.date:L.d.date,hi=d.date<L.d.date?L.d.date:d.date;
   if(w.days.some(x=>x.date>lo&&x.date<hi&&x.sessions.some(o=>o.kind==='fuerza')))return; // no cruzar la otra fuerza: cambiaría la letra A/B
   const c2=clone(cy);doMove(c2,id,d.date);if(audit(c2).some(a=>!antes.has(a.key)&&(a.sev==='rojo'||a.sev==='negro')))return;
   out.push(d.date)});
  return out.sort((a,b)=>Math.abs(diff(L.d.date,a))-Math.abs(diff(L.d.date,b)))}
 function propose(cy,al,t){
  if(al.id==='vispera'){const d=dayOf(cy,al.dates[0]),s=d&&!isLocked(d,t)&&d.sessions.find(x=>x.kind==='fuerza');if(!s)return[];
   return huecos(cy,s.id,t).slice(0,3).map(to=>({type:'move',sid:s.id,date:to,label:'Mover «'+s.type+'» al '+dl(to),sub:'Ahora el '+dl(d.date)+'.',sev:null,newAlerts:[]}))}
  const SC={negro:100,rojo:10,amarillo:1},RK={clave:3,secundaria:2,comodin:1},out=[];
  const before=new Set(audit(cy).map(a=>a.key)),seen=new Set(),cands=[];
  al.dates.forEach(dt=>{const d=dayOf(cy,dt);if(d&&!isLocked(d,t))d.sessions.forEach(s=>cands.push({s,d}))});
  const tryOp=(op,m)=>{const c2=clone(cy);op(c2);const after=audit(c2);if(after.some(a=>a.key===al.key))return;
   const nw=after.filter(a=>!before.has(a.key)),sev=worst(nw);if(sev&&SEVN[sev]>=SEVN[al.sev])return;
   out.push(Object.assign(m,{newAlerts:nw,sev,score:nw.reduce((a,x)=>a+SC[x.sev],0)}))};
  cands.forEach(({s,d})=>{const w=cy.weeks[weekIdx(cy,d.date)];
   w.days.forEach(td=>{if(td===d||td.event||isLocked(td,t))return;const dist=Math.abs(diff(d.date,td.date));
    const k='m'+s.id+td.date;if(!seen.has(k)){seen.add(k);tryOp(c=>doMove(c,s.id,td.date),{type:'move',sid:s.id,date:td.date,label:'Mover «'+s.type+'» al '+dl(td.date),sub:'Ahora el '+dl(d.date)+'. '+RANKL[s.rank]+'.',rk:RK[s.rank],dist,mv:0})}
    td.sessions.forEach(o=>{const k2='s'+[s.id,o.id].sort().join('');if(seen.has(k2))return;seen.add(k2);
     tryOp(c=>doSwap(c,s.id,o.id),{type:'swap',a:s.id,b:o.id,label:'Intercambiar «'+s.type+'» con «'+o.type+'»',sub:dl(d.date)+' ↔ '+dl(td.date)+'. '+RANKL[s.rank]+' y '+RANKL[o.rank]+'.',rk:RK[s.rank]+RK[o.rank],dist,mv:1})})})});
  return out.sort((a,b)=>a.score-b.score||a.rk-b.rk||a.dist-b.dist||a.mv-b.mv).slice(0,3);
 }

 /* ---------- escritura sobre el ciclo real ---------- */
 const restObj=()=>({type:'Descanso',hours:0,zone:'—',objective:'Sin entrenamiento previsto este día.',priority:'descanso',estimatedTss:0,steps:[]});
 function setDay(d,list){
  if(d.eventInfo)return;
  const cur=d.session;
  if(cur&&cur.priority==='descanso'&&list.length){d.hyRest=cur;if(/programado/i.test(cur.type||''))d.hyRestProg=true}
  if(!list.length){if(!(cur&&cur.priority==='descanso'))d.session=d.hyRest||restObj();d.secondarySession=null;return}
  const L=list.slice().sort((a,b)=>(b.priority==='fuerza')-(a.priority==='fuerza'));
  d.session=L[0];d.secondarySession=L[1]||null}
 const listOf=d=>[d.session,d.secondarySession].filter(real);
 function whereMap(c){const m=new Map();c.weeks.forEach(w=>w.days.forEach(d=>listOf(d).forEach(s=>{if(s.hyId)m.set(s.hyId,d.date)})));return m}
 function fixFrom(c,where){c.weeks.forEach(w=>w.days.forEach(d=>listOf(d).forEach(s=>{const b=where.get(s.hyId);if(!s.hyFrom&&b&&b!==d.date)s.hyFrom=b;if(s.hyFrom===d.date)delete s.hyFrom})))}
 function apply(c,mdl,map){
  const where=whereMap(c);
  c.weeks.forEach((w,wi)=>w.days.forEach((d,di)=>{const md=mdl.weeks[wi].days[di];if(md.event||md.conf)return;
   const ids=md.sessions.map(s=>s.id),cur=listOf(d).map(s=>s.hyId);if(ids.join()===cur.join())return;
   setDay(d,ids.map(id=>map.get(id)).filter(Boolean));
   ids.forEach(id=>{const x=map.get(id),b=where.get(id);if(x&&b&&b!==d.date){delete x.hora;delete x.horaMan}})})); // v158: al cambiar de día la hora vuelve a la del día de destino
  fixFrom(c,where)}
 function findReal(c,id){for(let wi=0;wi<c.weeks.length;wi++){const w=c.weeks[wi];for(const d of w.days){const s=listOf(d).find(x=>x.hyId===id);if(s)return{w,wi,d,s}}}return null}
 function discard(c,id){const L=findReal(c,id);if(!L)return false;setDay(L.d,listOf(L.d).filter(x=>x!==L.s));(L.w.hyDisc=L.w.hyDisc||[]).push({s:L.s,from:L.s.hyFrom||L.d.date,at:L.d.date,why:'descartada'});delete L.s.hyFrom;recalcWeek(L.w);return true}
 function subst(c,id){const L=findReal(c,id);if(!L||kindOf(L.s)!=='calidad')return false;
  const n={type:'Resistencia Z2 suave',hours:L.s.hours,zone:'Z2',objective:'Sesión aeróbica suave que sustituye a «'+L.s.type+'» por fatiga o imprevisto. Sin intervalos ni búsqueda de carga.',priority:'volumen',estimatedTss:0,hyId:nid(),hyAdj:1};
  try{n.steps=buildSessionSteps(n,L.w.phase);n.estimatedTss=itemTss(n,L.w.phase)}catch(e){n.steps=[];n.estimatedTss=Math.round(n.hours*.65*.65*100)}
  setDay(L.d,listOf(L.d).map(x=>x===L.s?n:x));(L.w.hyDisc=L.w.hyDisc||[]).push({s:L.s,from:L.s.hyFrom||L.d.date,at:L.d.date,why:'sustituida',subId:n.hyId});delete L.s.hyFrom;recalcWeek(L.w);return true}
 /* v280: a qué día vuelve una descartada. Primero su día original; si ya ha pasado (o no cabe), el día en que estaba al quitarla; si se sustituyó, el de su Z2.
    Nunca a un día pasado, de prueba, de una semana confirmada o con dos sesiones (la tercera se perdería). null = no se puede. */
 function destinoRest(c,e){const t=localISO(),fs=[e.from,e.at];
  if(e.subId){const L=findReal(c,e.subId),D=L?null:c.weeks.flatMap(w=>w.hyDisc||[]).find(x=>x.s.hyId===e.subId);if(L)fs.push(L.d.date);else if(D)fs.push(D.at)}
  for(const f of fs)for(const w of c.weeks){const d=f&&f>=t&&!w.hyConf&&w.days.find(x=>x.date===f);
   if(d&&!d.eventInfo&&listOf(d).filter(s=>s.hyId!==e.subId||!e.subId).length<2)return{w,d}}
  return null}
 function restore(c,id){for(const w of c.weeks){const i=(w.hyDisc||[]).findIndex(e=>e.s.hyId===id);if(i<0)continue;const e=w.hyDisc[i];
  const T=w.hyConf?null:destinoRest(c,e);if(!T)return false;const d=T.d;
  if(e.subId)quitaSustituta(c,e.subId); /* v276: la sustituta se quita esté donde esté */
  const list=listOf(d);if(list.length>1)return false;list.push(e.s);setDay(d,list);if(d.date!==e.from)e.s.hyFrom=e.from;
  w.hyDisc.splice(w.hyDisc.indexOf(e),1);recalcWeek(T.w);return true}return false}
 /* v276: al restaurar la original desaparece su sustituta, aunque se haya movido de día o descartado después. Si ya la has hecho, se queda. */
 function quitaSustituta(c,id){const hoy=localISO(),act=(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act))?UP.cal.act:[];
  c.weeks.forEach(w=>{w.days.forEach(d=>{const L=listOf(d);if(!L.some(s=>s.hyId===id))return;
    if(d.date<=hoy&&act.some(a=>a&&a.d===d.date&&String(a.ty||'bici').toLowerCase()==='bici'&&Number(a.s)>=900))return;
    setDay(d,L.filter(s=>s.hyId!==id));recalcWeek(w)});
   if(w.hyDisc)w.hyDisc=w.hyDisc.filter(x=>x.s.hyId!==id)})}
 /* v289: solo toca sesiones de hoy en adelante y solo si su día original no ha pasado. Si algún día fuera a quedar con tres, no cambia nada. Devuelve '' o el motivo */
 const vuelve=(d,s,t)=>d.date>=t&&(!!s.corta||(!!s.hyFrom&&s.hyFrom!==d.date&&s.hyFrom>=t));
 function resetWeek(c,wi){const w=c.weeks[wi],t=localISO(),target=new Map(),dest=(d,s)=>d.date>=t&&s.hyFrom&&s.hyFrom>=t&&w.days.some(x=>x.date===s.hyFrom&&!x.eventInfo)?s.hyFrom:d.date;
  if(!w.days.some(d=>listOf(d).some(s=>vuelve(d,s,t))))return'No hay nada que devolver: los días originales de las sesiones movidas ya han pasado.';
  w.days.forEach(d=>listOf(d).forEach(s=>{const k=dest(d,s);(target.get(k)||target.set(k,[]).get(k)).push(s)}));
  const mal=w.days.find(d=>(target.get(d.date)||[]).length>2);if(mal)return'No se puede volver a la propuesta: el '+dl(mal.date)+' quedaría con tres sesiones. Cancela o mueve antes una.';
  w.days.forEach(d=>{if(d.eventInfo||d.date<t)return;setDay(d,target.get(d.date)||[])});
  w.days.forEach(d=>{if(d.date<t)return;listOf(d).forEach(s=>{if(s.hyFrom===d.date)delete s.hyFrom;if(s.corta){CRF.forEach(f=>{if(s.corta.orig[f]!==undefined)s[f]=clone(s.corta.orig[f])});delete s.corta}})});recalcWeek(w);return''}
 const changes=c=>!!c&&(c.weeks||[]).some(w=>!!w.hyConf||(w.hyDisc||[]).length||(w.days||[]).some(d=>listOf(d).some(s=>s.hyFrom||s.corta)));

 /* ---------- interfaz (mismo diseño que el prototipo) ---------- */
 const mk=(sev,txt)=>'<span class="hp-pill sev-'+sev+'">'+GLY[sev]+' '+(txt||SEVL[sev])+'</span>';
 function css(){if(document.getElementById('hyCss'))return;const s=document.createElement('style');s.id='hyCss';s.textContent=
  '.hyRoot{--bg:#eef1f0;--panel:#fff;--soft:#e4eae7;--ink:#14201c;--mut:#566761;--line:#d3dcd8;--acc:#0f7a5c;--accink:#fff;--neg:#111;--negink:#fff;--red:#c93a3a;--yel:#e8b52e;--yelink:#2a2100;--ok:#0f7a5c;--r-clave:#e0603c;--r-secundaria:#c9971a;--r-comodin:#0f7a5c;--fd:"Barlow Condensed","Arial Narrow",sans-serif;--fb:"Source Sans 3","Segoe UI",system-ui,sans-serif;font:16px/1.4 var(--fb);color:var(--ink);display:flex;flex-direction:column;gap:12px;text-align:left}'+
  'html[data-theme="dark"] .hyRoot{--bg:#0d1412;--panel:#15201c;--soft:#1e2c27;--ink:#e6efeb;--mut:#93a59d;--line:#2a3a34;--acc:#3fcf9f;--accink:#06231a;--neg:#000;--red:#ef6b6b;--yel:#f2c14e;--ok:#3fcf9f;--r-clave:#f0805f;--r-secundaria:#e6b94a;--r-comodin:#3fcf9f}'+
  '#hySheet.hyRoot{display:block;position:static}'+
  '.hyRoot *{box-sizing:border-box}.hyRoot button{font:inherit;color:inherit;cursor:pointer}.hyRoot button[disabled]{cursor:default;opacity:.45}'+
  '.hyRoot button:focus-visible,.hyRoot summary:focus-visible{outline:3px solid var(--acc);outline-offset:2px}'+
  '.hyRoot h2,.hyRoot h3{font-family:var(--fd);font-weight:700;margin:0;letter-spacing:.01em;text-wrap:balance;color:var(--ink)}.hyRoot h2{font-size:1.3rem}.hyRoot h3{font-size:1.1rem}'+
  '.hp-note{color:var(--mut);font-size:.88rem;margin:0}'+
  '.hp-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}'+
  '.hp-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.hp-sp{justify-content:space-between}'+
  '.hp-pill{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 9px;font-size:.8rem;font-weight:700;border:1px solid var(--line);background:var(--soft);color:var(--ink);white-space:nowrap}'+
  '.hp-pill.sev-negro{background:var(--neg);color:var(--negink);border-color:#8a9a93}.hp-pill.sev-rojo{background:var(--red);color:#fff;border-color:transparent}.hp-pill.sev-amarillo{background:var(--yel);color:var(--yelink);border-color:transparent}.hp-pill.sev-ok{background:transparent;color:var(--ok);border-color:var(--ok)}'+
  '.hp-pill.rk-clave{background:var(--r-clave);color:#111;border-color:transparent}.hp-pill.rk-secundaria{background:var(--r-secundaria);color:#111;border-color:transparent}.hp-pill.rk-comodin{background:var(--r-comodin);color:var(--accink);border-color:transparent}'+
  '.hp-btn{border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:10px;padding:9px 12px;font-weight:600}.hp-btn.pri{background:var(--acc);color:var(--accink);border-color:transparent}.hp-btn.sm{padding:6px 10px;font-size:.88rem}.hp-btn.armed{background:var(--red);color:#fff}'+
  '.hp-nav{display:flex;align-items:center;gap:8px}.hp-nav .mid{flex:1;text-align:center;min-width:0}'+
  '.hp-arrow{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--panel);font-size:1.2rem;line-height:1;padding:0}'+
  '.hp-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.hp-tile{background:var(--soft);border-radius:10px;padding:8px 6px;text-align:center}.hp-tile b{display:block;font:700 1.45rem/1.05 var(--fd);font-variant-numeric:tabular-nums;color:var(--ink)}.hp-tile span{font-size:.75rem;color:var(--mut)}'+
  '.hp-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}'+
  '.hp-day{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 0 10px;border-radius:10px;border:1px solid var(--line);background:var(--panel);min-width:0}'+
  '.hp-day .dw{font-size:.7rem;color:var(--mut);text-transform:uppercase}.hp-day .dn{font:700 1.2rem/1 var(--fd);color:var(--ink)}.hp-day .sh{font-size:.7rem;font-weight:700;border-radius:4px;padding:0 5px;background:var(--soft);color:var(--ink)}'+
  '.hp-day .dots{display:flex;gap:2px;min-height:10px;font-size:.62rem;line-height:10px;margin-top:2px;color:var(--ink)}.hp-day .dots i{width:8px;height:8px;border-radius:50%;display:block;margin-top:1px}'+
  '.hp-day .mark{position:absolute;bottom:-6px;left:50%;transform:translateX(-50%);font-size:.62rem;border-radius:999px;padding:0 5px;line-height:14px;font-weight:700;border:2px solid var(--panel)}'+
  '.hp-day .mark.sev-negro{background:var(--neg);color:var(--negink)}.hp-day .mark.sev-rojo{background:var(--red);color:#fff}.hp-day .mark.sev-amarillo{background:var(--yel);color:var(--yelink)}'+
  '.hp-day.sel{outline:3px solid var(--acc);outline-offset:1px}.hp-day.past{opacity:.6;background:var(--soft)}.hp-day.today .dn::after{content:"";display:block;height:3px;border-radius:2px;background:var(--acc);margin-top:2px}'+
  '.hp-day.moved::before{content:"↔";position:absolute;top:1px;right:3px;font-size:.62rem;color:var(--mut)}.hp-day .hol{position:absolute;top:1px;left:3px;font-size:.6rem;font-weight:700;color:var(--mut)}'+
  '.hp-al{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border:0;border-top:1px solid var(--line);width:100%;text-align:left;background:none}.hp-al b{display:block}.hp-al .hp-pill{flex:0 0 auto;margin-top:1px}'+
  '.hp-48l{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}.hp-l48{min-height:44px;width:100%;text-align:left;font:inherit;font-size:13px;font-weight:600;padding:8px 12px;border-radius:10px;border:1px solid #eab308;background:rgba(234,179,8,.14);color:var(--ink)}.hp-l48.nota{border:1px dashed var(--line);background:none;font-weight:400}.hp-48{display:flex;flex-direction:column;gap:6px;align-self:stretch}.hp-48 .hp-btn{min-height:44px;width:100%}'+
  '.hp-alw{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:6px 0}.hp-alw+.hp-alw{border-top:1px solid var(--line)}.hp-alw .hp-al{border-top:0;padding:2px 0}'+
  '.hp-sess{border:1px solid var(--line);border-left:6px solid var(--k);border-radius:10px;padding:10px;background:var(--panel);display:flex;flex-direction:column;gap:8px}.hp-sess h3{font-size:1.25rem}'+
  '.hp-kv{display:flex;gap:6px;flex-wrap:wrap}'+
  '.hp-tw{overflow-x:auto}table.hp-st{width:100%;border-collapse:collapse;font-size:.88rem;font-variant-numeric:tabular-nums;color:var(--ink)}.hp-st th{text-align:left;font-weight:600;color:var(--mut);font-size:.75rem;padding:2px 4px}.hp-st td{padding:4px;border-top:1px solid var(--line);vertical-align:top}'+
  '.hp-lines{margin:0;padding-left:18px;font-size:.9rem;color:var(--ink)}'+
  '.hp-ev{border:1px solid var(--line);border-left:6px solid var(--acc);border-radius:10px;padding:10px;background:var(--soft);color:var(--ink)}'+
  '.hp-wo{margin:0;padding:10px;white-space:pre-wrap;word-break:break-word;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;background:var(--bg);border:1px solid var(--line);border-radius:8px;user-select:all;-webkit-user-select:all;color:var(--ink)}'+
  '.hp-cb{display:flex;flex-direction:column;gap:6px}.hp-msg{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:.92rem;color:var(--ink)}.hp-lg{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 4px 0 8px;vertical-align:baseline}'+
  '.hyRoot details>summary{cursor:pointer;font-weight:600;color:var(--ink)}'+
  '.hp-bg{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;z-index:9990}.hp-box{background:var(--panel);width:100%;max-width:720px;max-height:82%;overflow:auto;border-radius:16px 16px 0 0;padding:14px 16px 24px;display:flex;flex-direction:column;gap:8px;color:var(--ink)}'+
  '.hp-rvr{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.hp-rvr .l{min-width:0}.hp-rvr .hp-pill{flex:0 0 auto;white-space:nowrap}.hp-day.miss{border-style:dashed}.hp-day .hr{font-size:.66rem;color:var(--mut)}.hp-day.sh0 .sh{background:transparent;color:var(--mut)}.hyRoot input.hp-num{font:inherit;width:96px;max-width:100%;min-width:0;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-align:center;font-weight:600}.hyRoot input[type=checkbox]{width:20px;height:20px;padding:0;margin:0;accent-color:var(--acc);flex:0 0 auto}.hyRoot .hp-btn,.hyRoot .hp-arrow,.hyRoot .hp-day{margin:0;text-transform:none;letter-spacing:normal}.hp-chk{display:flex;gap:8px;align-items:center;font-size:.92rem;color:var(--ink)}'+
  '.hp-opt{display:flex;gap:10px;align-items:center;justify-content:space-between;text-align:left;width:100%;border:1px solid var(--line);background:var(--bg);border-radius:10px;padding:9px 10px;color:var(--ink)}.hp-opt small{display:block;color:var(--mut)}'+
  '.hyRoot{--cM:#c8963e;--cT:#d9694a;--cN:#5b5bd6;--cD:#0f7a5c;--onchip:#fff}html[data-theme="dark"] .hyRoot{--cM:#e0b070;--cT:#e8876b;--cN:#8b8cf0;--cD:#3fcf9f;--onchip:#0d1412}'+
  '.hp-day .lock{position:absolute;top:2px;right:3px;width:8px;height:8px;color:var(--mut)}.hp-day .lock svg{display:block;width:8px;height:8px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}'+
  '.hp-pbody{display:grid;grid-template-columns:minmax(0,1fr) 138px;gap:10px;align-items:stretch}.hp-pleft{display:flex;flex-direction:column;gap:8px;justify-content:space-between}.hp-pstep{display:flex;gap:6px;align-items:center}.hp-pstep .hp-btn{width:36px;height:40px;padding:0;font-size:1.1rem}.hyRoot .hp-pstep input.hp-num{width:100%;max-width:72px;height:40px;padding:0 6px}'+
  '.hp-psq{background:var(--soft);border-radius:10px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center}.hp-pchip{display:inline-flex;align-items:center;border-radius:10px;padding:6px 14px;font-weight:700;color:var(--onchip)}.hp-pchip.M{background:var(--cM)}.hp-pchip.T{background:var(--cT)}.hp-pchip.N{background:var(--cN)}.hp-pchip.D{background:var(--cD)}.hp-pchip.X{background:var(--panel);color:var(--mut);border:1px dashed var(--line)}'+
  '.hp-psq .hp-btn{display:inline-flex;gap:5px;align-items:center;justify-content:center;line-height:1.15;padding:7px 8px}.hp-psq .hp-btn.pri{background:var(--acc);color:var(--accink);border-color:transparent}'+'.cr-box{display:flex;flex-direction:column;gap:8px;border:2px solid var(--acc);border-radius:12px;padding:10px}.cr-box input.hp-num{height:44px;font-size:16px}.cr-box button,.cr-box .hp-btn.sm{min-height:44px!important;min-width:52px}.cr-box .hp-pill{font-size:12px}.cr-prev{display:flex;flex-direction:column;gap:8px}'+'svg.hp-i{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}';
  document.head.appendChild(s)}
 function prep(c){css();const b=build(c);CUR={c,mdl:b.cy,map:b.map,al:audit(b.cy)};return CUR}
 const selFor=(w,t)=>{if(w.days.some(d=>d.date===ui.sel))return ui.sel;const d=w.days.find(x=>x.date===t)||w.days[0];return d.date};
 const ZR={Z1:[0,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,null]};
 function powerOf(zone){const ks=String(zone||'').match(/Z[1-7]/g);if(!ks)return'—';const ftp=plannerFtp(),a=ZR[ks[0]],b=ZR[ks[ks.length-1]];if(!a||!b)return'—';const lo=Math.round(ftp*a[0]/100);return b[1]==null?'> '+lo+' W':a[0]===0?'< '+Math.round(ftp*b[1]/100)+' W':lo+'–'+Math.round(ftp*b[1]/100)+' W'}
 const zShort=z=>{const ks=String(z||'').match(/Z[1-7]/g);return ks?(ks.length>1&&ks[0]!==ks[ks.length-1]?ks[0]+'–'+ks[ks.length-1]:ks[0]):escP(z||'—')};
 function bodyHtml(s,kind){const st=Array.isArray(s.steps)?s.steps:[];if(!st.length)return'';
  if(kind==='fuerza'){const L=[];st.forEach(x=>{if(Array.isArray(x.rx))x.rx.forEach(l=>L.push(String(l).split(' — ')[0]))});
   if(L.length)return '<ul class="hp-lines">'+L.map(l=>'<li>'+escP(l)+'</li>').join('')+'</ul>';
   return '<ul class="hp-lines">'+st.map(x=>'<li>'+escP(x.name)+' · '+x.min+' min'+(x.detail?' — '+escP(x.detail):'')+'</li>').join('')+'</ul>'}
  return '<div class="hp-tw"><table class="hp-st"><tr><th>Min</th><th>Bloque</th><th>Zona</th><th>Potencia</th></tr>'+st.map(x=>'<tr><td>'+x.min+'</td><td>'+escP(x.name)+'</td><td>'+zShort(x.zone)+'</td><td>'+powerOf(x.zone)+'</td></tr>').join('')+'</table></div>'}
 function sessHtml(c,w,d,s,si,locked){
  if(!s.hyId)s.hyId=nid();const kind=kindOf(s),h=Number(s.hours),rk=rankS(s),id='cpWo_'+d.date+'_'+si,nm='hyN_'+d.date+'_'+si,mv=!!s.hyFrom&&s.hyFrom!==d.date;
  const btn=(a,t,dis,cls)=>'<button type="button" class="hp-btn sm'+(cls?' '+cls:'')+'" data-hy="'+a+'" data-id="'+s.hyId+'"'+(dis?' disabled':'')+'>'+t+'</button>';
  const r=intervalsText(s),hasWo=!!(r&&r.text),notes=[];
  const HD=horasDia(c,d.date).find(o=>o.s===s);
  if(HD&&!HD.man&&si&&d.session&&d.session.priority==='fuerza'&&kind!=='fuerza')notes.push('Doble sesión: la bici empieza 15 min después de acabar la fuerza; puedes cambiar la hora.');
  if(HD&&HD.warn)notes.push('Turno no registrado en Calendario › Turnos: hora por defecto 10:00.');
  if(HD&&HD.late)notes.push('La hora calculada pasa de medianoche: ajústala a mano.');
  const iv=HD&&!HD.man&&!locked?horaIvSes(d.date,s):null,ivBtn=iv&&iv!==HD.h?'<button type="button" class="hp-btn sm" data-hy="horaIv" data-id="'+s.hyId+'" data-h="'+iv+'">Usar '+iv+' (Intervals)</button>':'';
  if(ivBtn)notes.push('En Intervals esta sesión está a las '+iv+'.');
  const hora=!HD?'':locked?'<div class="hp-kv"><span class="hp-pill">Hora '+HD.h+(HD.man?' · fijada':'')+'</span></div>':
   '<div class="hp-row" style="align-items:center;gap:8px"><label class="hp-note" for="hyHr_'+s.hyId+'">Hora de inicio</label><input type="time" id="hyHr_'+s.hyId+'" class="hp-hr" data-id="'+s.hyId+'" value="'+HD.h+'" step="300" style="width:auto;min-width:104px" aria-label="Hora de inicio de la sesión"><span class="hp-note">'+(HD.man?'Fijada por ti':'Por defecto · '+escP(HD.why))+'</span>'+(HD.man?btn('horaAuto','Automática',false):'')+ivBtn+'</div>';
  if(mv)notes.push('Propuesta del motor: '+dl(s.hyFrom)+'. Movida por ti.');
  const wo=hasWo?'<details><summary>Código para Intervals</summary><div class="hp-cb" style="margin-top:6px"><div class="hp-row hp-sp"><span class="hp-note">Nombre sugerido</span><button type="button" class="hp-btn sm cpWoCopy" data-wo="'+nm+'">Copiar nombre</button></div><div class="hp-note" style="color:var(--ink)" id="'+nm+'">'+escP(nameOf({rank:rk,type:s.corta?s.corta.orig.type:s.type}))+'</div><pre class="hp-wo" id="'+id+'">'+escP(r.text)+'</pre><p class="hp-note">'+(r.kind==='workout'?'Potencias en % del FTP ('+plannerFtp()+' W): comprueba que coincide con el de Intervals. En Intervals.icu: Workouts › nuevo workout › pega el texto en el editor.':'Texto libre: la fuerza no es un Workout de potencia. Pégalo en la descripción del evento.')+'</p></div></details>':'';
  return '<div class="hp-sess" style="--k:var(--r-'+rk+')"><div class="hp-row hp-sp"><h3>'+escP(s.type)+'</h3><span class="hp-pill rk-'+rk+'">'+RANKL[rk]+'</span></div>'+
   '<div class="hp-kv"><span class="hp-pill">'+KIND[kind]+'</span><span class="hp-pill">'+(s.corta?s.corta.min+' min':fn(h)+' h')+'</span><span class="hp-pill">'+fn(Math.round(sessionReal(s,w)))+' TSS'+(kind==='fuerza'?' (est.)':'')+'</span>'+(kind!=='fuerza'&&s.zone?'<span class="hp-pill">'+escP(zShort(s.zone))+'</span>':'')+'</div>'+
   hora+(s.objective?'<p class="hp-note" style="color:var(--ink)">'+escP(s.objective)+'</p>':'')+bodyHtml(s,kind)+(notes.length?'<p class="hp-note">'+notes.map(escP).join(' ')+'</p>':'')+cortaHtml(c,w,d,s,locked)+wo+
   '<div class="hp-row">'+(hasWo?'<button type="button" class="hp-btn sm pri cpWoCopy" data-wo="'+id+'">Copiar para Intervals</button>':'')+btn('unf','Imprevisto…',locked)+btn('move','Mover a…',locked)+btn('swap','Intercambiar con…',locked)+(r&&r.kind==='workout'?btn('avit','Avituallamiento',false):'')+'</div></div>'}
 /* ---------- v206 · «Hoy tengo menos tiempo» (A1; reglas aprobadas el 26-12-2026) ----------
    La versión corta se guarda en la propia sesión con marca propia (session.corta, distinta de hyAdj); corta.orig permite restaurarla.
    No usa buildSessionSteps sobre los bloques: recorta los pasos ya generados. No sube intensidad ni toca otros días. ENGINE sin cambios. */
 const CR={min:30,paso:5,warm:12,cool:6,prevZ2:120,fzSinCore:50,fzPierna:40};
 const CRF=['type','hours','zone','objective','priority','estimatedTss','steps'];
 const rankS=s=>s.corta?rankOf(kindOf(s.corta.orig),Number(s.corta.orig.hours)):rankOf(kindOf(s),Number(s.hours));
 const origS=s=>s.corta?Object.assign({},s,s.corta.orig,{corta:null}):s;
 const sumM=a=>a.reduce((t,x)=>t+(Number(x.min)||0),0);
 const zMax=z=>{const k=String(z||'').match(/Z[1-7]/g);return k?Math.max(...k.map(q=>+q[1])):0};
 const stp=(name,min,zone,detail)=>({name,min,zone,detail:detail||''});
 function cortaTope(o){return Math.floor((Math.round(Number(o.hours)*60)-1)/CR.paso)*CR.paso}
 function cortaNo(s){const o=origS(s);
  if(o.priority==='test'||o.dur5)return'Los tests no se acortan: muévelo a otro día con «Mover a…».';
  if(o.priority==='event')return'Una prueba no se acorta.';
  const tope=cortaTope(o),min=o.priority==='fuerza'?CR.fzPierna:CR.min;
  if(tope<min)return o.priority==='fuerza'?'La fuerza no se acorta por debajo de '+CR.fzPierna+' min: muévela o descártala.':'Esta sesión ya es demasiado corta para acortarla.';
  if(!Array.isArray(o.steps)||!o.steps.length)return'Esta sesión no tiene bloques que recortar.';
  return''}
 /* calcula la versión corta de M minutos a partir SIEMPRE de la original. No modifica nada. */
 function cortaCalc(s,M){
  const no=cortaNo(s);if(no)return{err:no};
  const o=origS(s),O=Math.round(Number(o.hours)*60),fz=o.priority==='fuerza',lo=fz?CR.fzPierna:CR.min;
  M=Math.floor(Number(M)/CR.paso)*CR.paso;
  if(!(M>=lo))return{err:'El mínimo son '+lo+' min.'};
  if(!(M<O))return{err:'La sesión dura '+O+' min: indica menos.'};
  const st=clone(o.steps),half=M>=O*.5;
  if(fz){
   const find=re=>st.find(x=>re.test(x.name))||{};
   const mov=find(/movilidad|activaci/i),main=find(/fuerza principal/i),vc=find(/vuelta/i),pierna=M<CR.fzSinCore;
   const a=pierna?8:Math.min(9,Number(mov.min)||9),d=pierna?5:6;
   const L=[stp(mov.name||'Movilidad y activación',a,'Movilidad',mov.detail),stp('Fuerza principal',M-a-d,'Fuerza',(pierna?'SOLO PIERNA: mismas series, cargas y RIR; sin tren superior ni tronco. ':'Todos los ejercicios, sin el bloque de tronco. ')+(main.detail||'')),stp(vc.name||'Vuelta a la calma',d,'Suave',vc.detail)];
   return{M,O,steps:L,cuenta:true,fz:pierna?'pierna':'sincore',z2:false,resumen:pierna?'Solo pierna, mismas series y cargas':'Sin core',why:'Cuenta como hecha si haces la pierna.'}}
  const hasW=st.length>1&&/^calentamiento/i.test(st[0].name),hasC=st.length>1&&/vuelta a la calma/i.test(st[st.length-1].name);
  const W=hasW?st[0]:null,C=hasC?st[st.length-1]:null,w0=W?+W.min:0,c0=C?+C.min:0;
  const body=st.slice(W?1:0,C?st.length-1:st.length),work=body.map((x,i)=>zMax(x.zone)>=3?i:-1).filter(i=>i>=0);
  const q=kindOf(o)==='calidad',largo=o.priority==='fondo';
  const wrap=(w,mid,c)=>[].concat(w>0?[Object.assign({},W||stp('Calentamiento',0,'Z1–Z2','Progresivo.'),{min:w})]:[],mid.filter(x=>x.min>0),c>0?[Object.assign({},C||stp('Vuelta a la calma',0,'Z1','Soltar las piernas.'),{min:c})]:[]);
  const soloZ2=(cuenta,resumen,why,sust)=>{
   const w=Math.min(w0||15,Math.max(8,Math.min(15,Math.round(M*.12)))),c=Math.min(c0||10,Math.max(5,Math.min(10,Math.round(M*.08))));
   const z=body.find(x=>zMax(x.zone)<3&&!/recuperaci/i.test(x.name));
   return{M,O,steps:wrap(w,[stp(sust||!z?'Rodaje aeróbico continuo':z.name.replace(/ previo?a?$/i,''),M-w-c,'Z2','Cómodo y estable, sin intensidad.')],c),cuenta,z2:true,sust:!!sust,resumen,why}};
  if(!work.length){return soloZ2(half,'Z2 más corto',half?'Cuenta como hecha (al menos la mitad de la original).':'No cuenta: menos de la mitad de la original ('+Math.ceil(O*.5)+' min).')}
  const i0=work[0],i1=work[work.length-1],pre=body.slice(0,i0),post=body.slice(i1+1),core=body.slice(i0,i1+1);
  const units=[[]],recs=[];core.forEach(x=>{if(/^recuperaci/i.test(x.name)){recs.push(x);units.push([])}else units[units.length-1].push(x)});
  const N=units.length,pre0=sumM(pre),post0=sumM(post);
  const coreN=n=>{const L=[];for(let i=0;i<n;i++){units[i].forEach(x=>L.push(Object.assign({},x,{name:x.name.replace(/\d+\/\d+$/,(i+1)+'/'+n)})));if(i<n-1&&recs[i])L.push(Object.assign({},recs[i]))}return L};
  const z2=(list,min,def)=>min>0?[Object.assign({},list[0]||def,{min})]:[];
  const DPRE=stp('Resistencia previa',0,'Z2','Ritmo estable.'),DPOST=stp('Rodaje final',0,'Z2','Terminar sin forzar.');
  const nMin=(q||largo)?Math.min(q?2:1,N):N;
  for(let n=N;n>=nMin;n--){
   const L=coreN(n),B=sumM(L);let w=w0,c=c0,z=0;
   if(largo){ /* calentamiento y vuelta completos; se recorta primero el Z2 final y después el previo, hasta 120 min */
    if(M<w0+Math.min(CR.prevZ2,pre0)+B+c0)continue;z=M-w0-B-c0}
   else{const wm=Math.min(CR.warm,w0),cm=Math.min(CR.cool,c0),margin=M-B;if(margin<wm+cm)continue;
    if(margin>=w0+c0)z=margin-w0-c0;else{w=Math.max(wm,w0-(w0+c0-margin));c=margin-w}}
   const a=Math.min(pre0,z),b=z-a;
   const mid=z2(pre,a,DPRE).concat(L,z2(post,b,DPOST));
   const cuenta=(q||largo)?true:half;
   return{M,O,steps:wrap(w,mid,c),cuenta,z2:false,blq:n,blq0:N,resumen:n<N?n+' de '+N+' bloques':(N>1?'Los '+N+' bloques':'El bloque principal entero'),
    why:q?'Cuenta como hecha.':largo?'Cuenta como hecha: conserva el Paso.':(half?'Cuenta como hecha.':'No cuenta: menos de la mitad de la original.')}}
  if(q)return soloZ2(false,'No caben '+nMin+' bloques: Z2 suave','No cuenta: el trabajo principal no cabe.',true);
  if(largo)return soloZ2(false,'No cabe el Paso: solo Z2','No cuenta: la salida larga con Paso solo cuenta si lo conserva.',false);
  return soloZ2(half,'No cabe la activación: Z2',half?'Cuenta como hecha (al menos la mitad de la original).':'No cuenta: menos de la mitad de la original.',false)}
 const cortaTss=(o,P)=>{const t=Number(o.estimatedTss)||0;if(o.priority==='fuerza')return Math.round(t*P.M/P.O*10)/10;const a=tssFromSteps(o.steps),b=tssFromSteps(P.steps);return a>0&&b>0?Math.round(t*b/a*10)/10:b};
 const biciH=(c,date,s)=>{const x=horasDia(c,date).find(y=>y.s.priority!=='fuerza'&&y.s!==s);return x?x.h:''};
 function acortar(c,id,M){
  const L=findReal(c,id);if(!L||L.w.hyConf||L.d.date<localISO())return null;
  const s=L.s,P=cortaCalc(s,M);if(P.err)return null;
  const prev=s.corta,orig=prev?prev.orig:(()=>{const o={};CRF.forEach(k=>{if(s[k]!==undefined)o[k]=clone(s[k])});return o})();
  const fz=orig.priority==='fuerza',b0=fz?biciH(c,L.d.date,s):'';
  const tss=cortaTss(Object.assign({},s,orig),P);
  Object.assign(s,clone(orig));
  s.hours=P.M/60;s.steps=P.steps;s.estimatedTss=tss;
  if(P.sust){s.type='Resistencia Z2 suave';s.zone='Z2';s.priority='volumen';s.objective='Versión corta en Z2 suave de «'+orig.type+'»: no cabe el trabajo principal y cuenta como no hecha.'}
  else s.objective=String(orig.objective||'')+' Versión corta: '+P.M+' de '+P.O+' min.';
  s.corta={min:P.M,de:P.O,cuenta:P.cuenta,fz:P.fz||'',resumen:P.resumen,orig};
  if(fz){const b1=biciH(c,L.d.date,s),antes=prev&&prev.bici?prev.bici[0]:b0;if(antes&&b1&&antes!==b1)s.corta.bici=[antes,b1]}
  recalcWeek(L.w);return s}
 function completar(c,id){
  const L=findReal(c,id);if(!L||!L.s.corta||L.w.hyConf||L.d.date<localISO())return null;
  const s=L.s,k=s.corta;CRF.forEach(f=>{if(k.orig[f]!==undefined)s[f]=clone(k.orig[f])});delete s.corta;recalcWeek(L.w);return k}
 const ddmm=d=>d.slice(8,10)+'/'+d.slice(5,7);
 function cortaHtml(c,w,d,s,locked,done,undo){
  const k=s.corta;if(!k)return'';const fz=k.orig.priority==='fuerza',past=d.date<localISO();
  const o=Object.assign({},s,k.orig,{corta:null}),tss0=Math.round(sessionReal(o,w));
  const est=done?(k.cuenta?'✓ Contó como hecha':'No contó como hecha'):past?(k.cuenta?'Sin hacer':'No contó como hecha'):(k.cuenta?'✓ Contará como hecha':'No contará como hecha');
  let h='<div class="cr-box hp-crb'+(k.cuenta?'':' no')+'"><div class="hp-crh"><b>Versión corta · '+k.min+' de '+k.de+' min</b><span>'+escP(k.resumen)+'.</span></div>'+
   '<div class="hp-row hp-sp"><span class="hp-note">Completa: <s>'+hm(k.de)+' · '+tss0+' TSS</s></span><span class="hp-pill'+(k.cuenta?' sev-ok':' sev-amarillo')+'">'+est+'</span></div>';
  if(!locked&&!k.cuenta)h+='<p class="hp-note">Si al final haces la completa, pulsa «Restaurar completa» ese mismo día.</p>';
  if(!locked){
   h+='<div class="hp-msg"><b>Cambia el evento en Intervals</b><br>Evento del '+ddmm(d.date)+': duración '+k.min+' min (antes '+k.de+') y '+(fz?'el texto de la descripción':'el texto del workout')+', con «Copiar para Intervals». Mantén el nombre del evento.'+(d.date>=(window.AFFENVIAR&&window.AFFENVIAR.DESDE||'9999')?' También puedes usar «Enviar a Intervals».':'')+
    (k.bici?'<br>La bici pasa de las '+k.bici[0]+' a las '+k.bici[1]+': cambia también su hora.':'')+
    '<br>Hasta que lo cambies y actualices los datos, '+(fz?'la duración que se ve fuera del Planificador sigue siendo la completa.':'Inicio, Nutrición y los kJ muestran la sesión completa.')+
    (fz?'':'<br>Avituallamiento corto ya: Nutrición › Avituallamiento › «Desde el Planificador» › «Cargar sesión», el mismo día de la salida. Revisa allí el CH por hora.')+'</div>'+
    '<div class="hp-row">'+(undo?'<button type="button" class="hp-btn sm" data-hy="undo">↶ Deshacer</button>':'')+'<button type="button" class="hp-btn sm" data-hy="completa" data-id="'+s.hyId+'">Restaurar completa</button></div>'}
  return h+'</div>'}
 function cortaPrev(c,id){
  const L=findReal(c,id);if(!L)return'';const M=ui.sheet&&ui.sheet.min;
  if(!M)return'<p class="hp-note">Elige o escribe los minutos.</p>';
  const P=cortaCalc(L.s,M);if(P.err)return'<p class="hp-note">'+escP(P.err)+'</p>';
  const why=String(P.why||'').replace(/^Cuenta como hecha/,'Contará como hecha').replace(/^No cuenta( como hecha)?/,'No contará como hecha');
  return'<div class="hp-row hp-sp"><b>'+P.M+' de '+P.O+' min</b><span class="hp-pill'+(P.cuenta?' sev-ok':' sev-amarillo')+'">'+(P.cuenta?'✓ Contará como hecha':'No contará como hecha')+'</span></div><p class="hp-note" style="color:var(--ink)">'+escP(P.resumen)+'. '+escP(why)+'</p>'+chartHtml(P.steps,origS(L.s).steps)+
   '<div class="hp-tw"><table class="hp-st"><tr><th>Min</th><th>Bloque</th><th>Zona</th></tr>'+P.steps.map(x=>'<tr><td>'+x.min+'</td><td>'+escP(x.name)+'</td><td>'+escP(zShort(x.zone))+'</td></tr>').join('')+'</table></div>'+
   '<button type="button" class="hp-btn pri" data-hy="doCorta" data-id="'+id+'">Usar versión de '+P.M+' min</button>'}
 function cortaForm(c,id){
  const L=findReal(c,id);if(!L)return'';const s=L.s,no=cortaNo(s);
  let h='<div class="cr-box"><b>Hoy tengo menos tiempo</b>';
  if(no)return h+'<p class="hp-note">'+escP(no)+'</p></div>';
  const o=origS(s),O=Math.round(Number(o.hours)*60),lo=o.priority==='fuerza'?CR.fzPierna:CR.min,tope=cortaTope(o);
  let ops=(o.priority==='fuerza'?[40,45,50,55]:[30,45,60,75,90,120,150,165,180,210,240]).filter(x=>x>=lo&&x<=tope);
  if(ops.length>6){const all=ops;ops=[...new Set([0,1,2,3,4,5].map(i=>all[Math.round(i*(all.length-1)/5)]))];if(O>165&&!ops.includes(165))ops=ops.concat(165).sort((a,b)=>a-b)}
  const M=ui.sheet.min||'';
  return h+'<div class="hp-row">'+ops.map(x=>'<button type="button" class="hp-btn cr-chip'+(M===x?' pri':'')+'" data-hy="crMin" data-v="'+x+'">'+x+'</button>').join('')+'</div>'+
   '<label class="hp-note" for="crNum">Minutos para esta sesión</label><div class="hp-crstep"><button type="button" class="hp-btn" data-hy="crStep" data-d="-'+CR.paso+'" data-lo="'+lo+'" data-hi="'+tope+'" aria-label="Menos '+CR.paso+' minutos">−</button><input class="hp-num" id="crNum" type="number" inputmode="numeric" min="'+lo+'" max="'+tope+'" step="'+CR.paso+'" value="'+M+'"><button type="button" class="hp-btn" data-hy="crStep" data-d="'+CR.paso+'" data-lo="'+lo+'" data-hi="'+tope+'" aria-label="Más '+CR.paso+' minutos">+</button></div>'+
   '<div class="cr-prev" id="crPrev">'+cortaPrev(c,id)+'</div></div>'}

 /* ---------- piezas comunes (franja de días y panel de turno): las usan el ciclo nuevo y la edición del ciclo ---------- */
 const WD3=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short'}).replace('.','').slice(0,3);
 const LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',GEAR='<svg class="hp-i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
 function panelShared(o){const A=o.mode==='hy'?'data-hy':'data-av',D=o.mode==='hy'?' data-date="'+o.date+'"':'',lk=!!o.lk;
  if(o.reg)return regPanel(o,A,D,lk);
  return '<div class="hp-card hyPanel" data-pd="'+o.date+'"><div class="hp-row hp-sp"><h2>'+escP(dl(o.date))+'</h2><span class="hp-note">'+escP(o.sub||'')+'</span></div><span class="hp-note">Turno</span><div class="hp-row">'+[['M','Mañana'],['T','Tarde'],['N','Noche'],['D','Descanso']].map(([cc,nm])=>'<button type="button" class="hp-btn sm'+(o.code===cc?' pri':'')+'" '+A+'="shift" data-v="'+cc+'"'+D+(lk?' disabled':'')+'>'+nm+'</button>').join('')+'</div><span class="hp-note">Disponibilidad (horas)</span><div class="hp-row"><button type="button" class="hp-btn sm" '+A+'="hours" data-d="-0.25"'+D+' aria-label="Menos 15 minutos"'+(lk?' disabled':'')+'>−</button><input class="hp-num" id="'+(o.mode==='hy'?'hyHrs':'avHrs')+'"'+D+' type="number" min="0" max="24" step="0.25" value="'+(Number(o.hours)||0)+'" aria-label="Horas disponibles"'+(lk?' disabled':'')+'><button type="button" class="hp-btn sm" '+A+'="hours" data-d="0.25"'+D+' aria-label="Más 15 minutos"'+(lk?' disabled':'')+'>+</button></div><label class="hp-chk"><input type="checkbox" id="'+(o.mode==='hy'?'hyHol':'avHol')+'"'+D+(o.hol?' checked':'')+(lk?' disabled':'')+'> Festivo (no admite fuerza)</label>'+(o.foot?'<p class="hp-note">'+escP(o.foot)+'</p>':'')+'</div>'}
 /* Panel del día cuando el turno viene del registro de Settings (v103): horas y festivo a la izquierda, cuadro gris con el turno a la derecha. */
 function regPanel(o,A,D,lk){const hy=o.mode==='hy',c=o.code,idH=hy?'hyHrs':'avHrs',idF=hy?'hyHol':'avHol',dis=lk?' disabled':'';
  const sq=c?'<span class="hp-pchip '+c+'">'+escP(SHN[c]||c)+'</span>'+(o.post?'<span class="hp-note">Día tras noche</span>':'')+(lk?'':'<button type="button" class="hp-btn" '+A+'="set"'+D+'>'+GEAR+' Cambiar en Turnos</button>')
   :'<span class="hp-pchip X">Sin turno</span>'+(lk?'':'<button type="button" class="hp-btn pri" '+A+'="set"'+D+'>'+GEAR+' Añadir en Turnos</button>');
  return '<div class="hp-card hyPanel" data-pd="'+o.date+'"><h2>'+escP(dl(o.date))+'</h2><div class="hp-pbody"><div class="hp-pleft"><span class="hp-note">Disponibilidad (horas)</span><div class="hp-pstep"><button type="button" class="hp-btn" '+A+'="hours" data-d="-0.25"'+D+' aria-label="Menos 15 minutos"'+dis+'>−</button><input class="hp-num" id="'+idH+'"'+D+' type="number" min="0" max="24" step="0.25" value="'+(Number(o.hours)||0)+'" aria-label="Horas disponibles"'+dis+'><button type="button" class="hp-btn" '+A+'="hours" data-d="0.25"'+D+' aria-label="Más 15 minutos"'+dis+'>+</button></div><label class="hp-chk" title="Un día festivo no admite fuerza"><input type="checkbox" id="'+idF+'"'+D+(o.hol?' checked':'')+dis+'> Festivo</label></div><div class="hp-psq">'+sq+'</div></div>'+(o.foot?'<p class="hp-note">'+escP(o.foot)+'</p>':'')+'</div>'}
 const navShared=(title,sub,wk,n,attr)=>'<div class="hp-nav"><button type="button" class="hp-arrow" '+attr(-1)+' aria-label="Semana anterior"'+(wk===0?' disabled':'')+'>‹</button><div class="mid"><h2>'+escP(title)+'</h2><div class="hp-note">'+escP(sub)+'</div></div><button type="button" class="hp-arrow" '+attr(1)+' aria-label="Semana siguiente"'+(wk===n-1?' disabled':'')+'>›</button></div>';

 /* ---------- v208 · piezas de la semana para aff-plan.js (solo presentación; no calcula nada nuevo) ---------- */
 const hm=m=>{m=Math.round(Number(m)||0);const h=Math.floor(m/60),r=m%60;return h?h+' h'+(r?' '+r:''):r+' min'};
 const ZC={1:'#A9C6D9',2:'#5E9C86',3:'#C9A227',4:'#D9822B',5:'#C2503E',6:'#8E2F55',7:'#5B2A6E'},ZH={1:30,2:45,3:62,4:74,5:88,6:96,7:100};
 function chartHtml(steps,full){const st=Array.isArray(steps)?steps.filter(x=>Number(x.min)>0):[];if(!st.length)return'';
  const bars=(L,ghost)=>L.map(x=>{const z=zMax(x.zone)||1;return'<i style="flex:'+Number(x.min)+' 1 0;height:'+ZH[z]+'%'+(ghost?'':';background:'+ZC[z])+'"></i>'}).join('');
  const T=sumM(st),F=Array.isArray(full)&&full!==steps?sumM(full):0;
  return'<div class="hp-chart" aria-hidden="true">'+(F>T?'<div class="hp-ghost">'+bars(full,true)+'</div>':'')+'<div class="hp-bars" style="width:'+(F>T?(100*T/F).toFixed(1):100)+'%">'+bars(st)+'</div></div>'}
 function blocksHtml(s,kind){const st=Array.isArray(s.steps)?s.steps:[];if(!st.length)return'';
  if(kind==='fuerza')return bodyHtml(s,kind);
  return'<div class="hp-blocks">'+st.map(x=>{const z=zMax(x.zone)||1;return'<div class="hp-blk"><i style="background:'+ZC[z]+'"></i><b>'+x.min+'′</b><span>'+escP(x.name)+'</span><em>'+escP(zShort(x.zone))+' · '+powerOf(x.zone)+'</em></div>'}).join('')+'</div>'}
 function parts(c,w,wi){
  css();const cur=prep(c),t=localISO(),al=cur.al,wal=al.filter(a=>a.wk.includes(wi)),sel=selFor(w,t),mw=cur.mdl.weeks[wi];
  const d=w.days.find(x=>x.date===sel),dal=wal.filter(a=>a.dates.includes(sel)),locked=isLocked({date:d.date,conf:!!w.hyConf},t);
  const revs=c.weeks.map((x,i)=>reviewWeek(c,i)),rows=revs.map(R=>R?R.rows:[]);
  const doneRow=(date,s)=>((revs[wi]&&revs[wi].all)||[]).find(r=>r.date===date&&r.type===s.type&&r.done)||null;
  /* «Deshacer» va en la ficha solo si el último cambio tocó únicamente ese día; si tocó otros, va en «Acciones del ciclo» */
  let undoDays=null;limpiaUndo(c);if(ui.undo.length){try{const p=JSON.parse(ui.undo[ui.undo.length-1]),sig=x=>JSON.stringify([x.code,x.availability,x.holiday,[x.session,x.secondarySession].map(s=>s?[s.nlOk||'',(s.nlMot||[]).join(),s.type,s.hours,s.hora||'',!!s.horaMan,s.corta?s.corta.min:0,s.priority,s.ok48||'']:0)]);undoDays=[];
    c.weeks.forEach((x,i)=>x.days.forEach((y,k)=>{const o=p.weeks[i]&&p.weeks[i].days[k];if(!o||sig(o)!==sig(y))undoDays.push(y.date)}));
    c.weeks.forEach((x,i)=>{const o=p.weeks[i]||{};if(JSON.stringify([o.hyRv||{},o.hyPp||{}])!==JSON.stringify([x.hyRv||{},x.hyPp||{}]))undoDays.push('semana')});if(p._ent)undoDays.push('ciclo')}catch(e){undoDays=['?']}}
  const undoHere=!!undoDays&&undoDays.length>0&&undoDays.every(x=>x===sel);
  const sessions=d.eventInfo?[]:listOf(d).map((s,si)=>{
   if(!s.hyId)s.hyId=nid();const kind=kindOf(s),rk=rankS(s),o=origS(s),k=s.corta,done=doneRow(d.date,s),r=intervalsText(s),notes=[],id='cpWo_'+d.date+'_'+si,nm='hyN_'+d.date+'_'+si;
   const HD=horasDia(c,d.date).find(x=>x.s===s);
   if(HD&&!HD.man&&si&&d.session&&d.session.priority==='fuerza'&&kind!=='fuerza')notes.push('Doble sesión: la bici empieza 15 min después de acabar la fuerza; puedes cambiar la hora.');
   if(HD&&HD.warn)notes.push('Turno no registrado en Calendario › Turnos: hora por defecto 10:00.');
   if(HD&&HD.late)notes.push('La hora calculada pasa de medianoche: ajústala a mano.');
   const iv=HD&&!HD.man&&!locked?horaIvSes(d.date,s):null;
   const ivBtn=iv&&iv!==HD.h?'<button type="button" class="hp-btn sm" data-hy="horaIv" data-id="'+s.hyId+'" data-h="'+iv+'">Usar '+iv+' (Intervals)</button>':'';
   if(ivBtn)notes.push('En Intervals esta sesión está a las '+iv+'.');
   if(s.paron&&s.paron.orig&&(s.type!==s.paron.orig.type||Number(s.hours)!==Number(s.paron.orig.hours))&&kind!=='fuerza')notes.push('Vuelta tras el parón. Antes: '+s.paron.orig.type+' · '+hm(Number(s.paron.orig.hours)*60)+'.');
   if(s.hyFrom&&s.hyFrom!==d.date)notes.push('Propuesta del motor: '+dl(s.hyFrom)+'. Movida por ti.');
   const hora=!HD?'':locked?'':'<div class="hp-hora"><label for="hyHr_'+s.hyId+'">Hora de inicio</label><input type="time" id="hyHr_'+s.hyId+'" class="hp-hr" data-id="'+s.hyId+'" value="'+HD.h+'" step="300" aria-label="Hora de inicio de la sesión"><span class="hp-note">'+(HD.man?'Fijada por ti':'Por defecto · '+escP(HD.why))+'</span>'+(HD.man?'<button type="button" class="hp-btn sm" data-hy="horaAuto" data-id="'+s.hyId+'">Automática</button>':'')+ivBtn+'</div>';
   const wo=r&&r.text?'<details class="hp-fold hp-wod"><summary>Código para Intervals</summary><div class="hp-row hp-sp"><span class="hp-note">Nombre sugerido</span><button type="button" class="hp-btn sm cpWoCopy" data-wo="'+nm+'">Copiar nombre</button></div><div class="hp-note" style="color:var(--ink)" id="'+nm+'">'+escP(nameOf({rank:rk,type:k?k.orig.type:s.type}))+'</div><pre class="hp-wo" id="'+id+'">'+escP(r.text)+'</pre><p class="hp-note">'+(r.kind==='workout'?'Potencias en % del FTP ('+plannerFtp()+' W): comprueba que coincide con el de Intervals. En Intervals.icu: Workouts › nuevo workout › pega el texto en el editor.':'Texto libre: la fuerza no es un Workout de potencia. Pégalo en la descripción del evento.')+'</p></details>':'';
   return{s,si,id:s.hyId,type:s.type,rank:rk,kind,done,
    min:k?k.min:Math.round(Number(s.hours)*60),dur:hm(k?k.min:Number(s.hours)*60),tss:Math.round(sessionReal(s,w)),est:kind==='fuerza',zone:kind!=='fuerza'&&s.zone?zShort(s.zone):'',
    h:HD?HD.h:'',man:!!(HD&&HD.man),hora,notes:notes.map(escP).join(' '),
    objective:String(s.objective||'').replace('cuenta como no hecha',done?'contó como no hecha':'contará como no hecha'),
    aviso:done?'':nlHtml(cur.mdl,d,s,locked),
    chart:kind==='fuerza'?'':chartHtml(s.steps,k?o.steps:null),blocks:blocksHtml(s,kind),corta:cortaHtml(c,w,d,s,locked,!!done,undoHere),
    copy:r&&r.text?id:'',avit:!!(r&&r.kind==='workout'),wo}});
  /* etiquetas de la semana: nombre por la sesión original (una recortada que no cuenta sigue llamándose como era) */
  const days=w.days.map((x,k)=>{const md=mw.days[k],wd=wal.filter(a=>a.dates.includes(x.date)).reduce((m,a)=>SEVN[a.sev]>(m?SEVN[m]:0)?a.sev:m,null);
   return{date:x.date,code:x.code,post:x.postNight,hol:x.holiday,sev:wd,mark:wd?GLY[wd]:'',event:x.eventInfo?(x.eventInfo.competitionName||'Prueba'):'',
    items:x.eventInfo?[]:listOf(x).map(s=>{const o=origS(s);return{type:o.type,priority:o.priority,kind:kindOf(o),rank:rankS(s),corta:s.corta?{min:s.corta.min,cuenta:s.corta.cuenta}:null,done:!!doneRow(x.date,s),moved:!!s.hyFrom&&s.hyFrom!==x.date}})}});
  const weeks=c.weeks.map((x,i)=>{let bike=0;x.days.forEach(y=>listOf(y).forEach(s=>{if(kindOf(s)!=='fuerza')bike+=sessionReal(s,x)||0}));
   const R=rows[i],last=x.days[x.days.length-1].date;
   return{i,name:x.name,deload:!!x.deload,first:x.days[0].date,last,phase:x.phaseLabel||'',tss:Math.round(bike),race:Math.round(weekPruebas(x).tss),n:R.length,done:R.filter(r=>r.done).length,conf:!!x.hyConf,ready:!x.hyConf&&last<=t&&!pendHoy(x.days)}});
  let hh=0,tt=0,nn=0;w.days.forEach(x=>listOf(x).forEach(s=>{hh+=Number(s.hours)||0;tt+=sessionReal(s,w)||0;nn++}));
  const alerts=wal.map(a=>'<div class="hp-alw"><button type="button" class="hp-al" data-hy="goal" data-date="'+(a.dates.find(x=>w.days.some(y=>y.date===x))||'')+'">'+mk(a.sev)+'<span><b>'+escP(a.title)+'</b><span class="hp-note">'+escP(a.detail)+'</span></span></button>'+(a.id==='h48'?botones48(cur.mdl,a,t):'')+(a.id!=='h48'&&!(a.id==='vispera'&&(/ya anotada/.test(a.detail)||(dayOf(cur.mdl,a.dates[0])||{}).date<t))&&a.dates.some(x=>{const y=dayOf(cur.mdl,x);return y&&!isLocked(y,t)})?'<button type="button" class="hp-btn sm" data-hy="fix" data-key="'+escP(a.key)+'">Proponer solución</button>':'')+'</div>').join('');
  const linea48=lineas48(c,cur.mdl,wi,t);
  const pj=parejas(c),dis=(w.hyDisc||[]).filter(e=>!pj.has(e.s.hyId));
  const disc=dis.length?'<div class="hp-card"><h3>Descartadas esta semana</h3>'+dis.map(e=>{const rk=rankS(e.s),ds=w.hyConf?null:destinoRest(c,e);return '<div class="hp-row hp-sp"><span><b>'+escP(e.s.type)+'</b><br><span class="hp-note">'+RANKL[rk]+' · '+textoSust(c,e)+' · '+escP(dl(e.from))+(ds&&ds.d.date!==e.from?' · vuelve al '+escP(dl(ds.d.date)):!ds&&!w.hyConf?' · sin día libre al que volver':'')+'</span></span><button type="button" class="hp-btn sm" data-hy="restore" data-id="'+e.s.hyId+'"'+(ds?'':' disabled')+'>Restaurar</button></div>'}).join('')+'<span class="hp-note">Cuentan como no hechas en el cumplimiento, salvo los comodines.</span></div>':'';
  const tl=d.code==='D'?'Libre':d.code==='M'?'Mañana':d.code==='T'?'Tarde':d.code==='N'?'Noche':'Sin turno';
  const avail=panelShared({mode:'hy',reg:TURN(),post:!!d.postNight,date:sel,sub:d.postNight?'Día tras noche':'',code:d.code,hours:d.availability,hol:d.holiday,lk:locked,foot:(TURN()?'El turno se edita en Calendario › Turnos. Las horas son el límite real para entrenar.':'Las horas son el límite real para entrenar.')}).replace('hp-card hyPanel','hp-card hp-avp');
  return{t,sel,day:d,locked,linea48,turno:tl+(d.postNight?' · tras noche':''),hours:d.availability||0,sessions,days,weeks,alerts,nAl:wal.length,sevMax:wal.reduce((m,a)=>SEVN[a.sev]>(m?SEVN[m]:0)?a.sev:m,null),
   dayAlerts:dal.map(a=>'<div class="hp-row">'+mk(a.sev)+'<span class="hp-note" style="color:var(--ink)">'+escP(a.title)+'</span></div>').join(''),
   event:d.eventInfo?{name:d.eventInfo.competitionName||'Prueba',prio:d.eventInfo.competitionPriority||'C',est:(q=>q&&q.ok?{h:hm(q.h*60),tss:Math.round(q.tss),src:q.src}:null)(pruebaDia(d)),obj:String(d.session&&d.session.objective||'Jornada de competición. No admite otro entrenamiento.').replace('; no se estima carga de carrera','').replace(/ Duración (no indicada\.|prevista registrada;)/,'')}:null,
   rest:d.session&&d.session.type||'Descanso',restObj:d.session&&d.session.objective||'Sin entrenamiento previsto.',
   lockMsg:locked&&!d.eventInfo?(w.hyConf&&d.date>=t?'Semana confirmada: bloqueada. Reábrela en «Revisión de la semana» para modificar este día.':'Día pasado: no se puede modificar.'):'',
   msg:ui.msg?'<div class="hp-msg">'+ui.msg+'</div>':'',disc,avail,confirm:confirmCard(c,w,wi,wal,t),undoDays,undoHere,
   sum:{hours:fn(hh),tss:fn(Math.round(tt)),n:nn,race:pruebasTxt(w)},conf:!!w.hyConf,armedReset:ui.armed==='reset'+wi,wk:wi}}

 /* v230 · destino sin aviso ni alertas nuevas (misma semana). Primero hacia delante y sin nota. */
 function destino48(cy,id,t){
  const L=locate(cy,id);if(!L)return null;const antes=new Set(audit(cy).map(a=>a.key)),out=[];
  L.w.days.forEach(d=>{if(d.date===L.d.date||d.event||isLocked(d,t))return;const c2=clone(cy);if(!doMove(c2,id,d.date))return;
   if(audit(c2).some(a=>(a.id==='h48'&&a.sid===id)||!antes.has(a.key)))return;
   const x=eval48(c2,L.s,d.date);out.push({date:d.date,p:(x?2:0)+(d.date<L.d.date?1:0),g:Math.abs(diff(L.d.date,d.date))})});
  out.sort((a,b)=>a.p-b.p||a.g-b.g);return out[0]?out[0].date:null}
 function botones48(cy,a,t){
  const L=locate(cy,a.sid);if(!L||isLocked(L.d,t))return'';const to=destino48(cy,a.sid,t);
  return'<div class="hp-48">'+(to?'<button type="button" class="hp-btn pri" data-hy="doMove" data-id="'+a.sid+'" data-date="'+to+'">Mover al '+escP(dl(to))+'</button>'
    :'<span class="hp-note">No queda otro día de esta semana sin alertas.</span><button type="button" class="hp-btn" data-hy="move" data-id="'+a.sid+'">Mover a…</button>')+
   (a.tipo==='cal'?'<button type="button" class="hp-btn" data-hy="doSubst" data-id="'+a.sid+'">Pasar a Z2 (la calidad cuenta como no hecha)</button>':'')+
   '<button type="button" class="hp-btn" data-hy="ok48" data-id="'+a.sid+'">Dejar igual</button></div>'}
 function lineas48(c,cy,wi,t){
  const L=lista48(cy).filter(x=>x.date>=t),aqui=L.filter(x=>x.wi===wi);let h='';
  aqui.forEach(x=>{h+='<button type="button" class="hp-l48'+(x.nivel==='nota'?' nota':'')+'" data-hy="goal" data-date="'+x.date+'">'+(x.nivel==='nota'?'ⓘ Nota: ':'▲ 48 h: ')+escP(titulo48(x))+' · '+escP(dl(x.date))+'</button>'});
  [...new Set(L.filter(x=>x.wi!==wi&&x.nivel==='aviso').map(x=>x.wi))].forEach(i=>{h+='<button type="button" class="hp-l48" data-plwk="'+i+'">▲ Aviso de 48 h en la semana '+(i+1)+': verla</button>'});
  return h?'<div class="hp-48l">'+h+'</div>':''}
 function prueba48(c,s,date){try{const k=build(clone(c)),id=s&&s.hyId,L=id&&locate(k.cy,id);if(!L)return null;const x=eval48(k.cy,L.s,date);if(x)x.type=s.type;return x}catch(e){return null}}
 const nivel48=(c,s,date)=>{const x=prueba48(c,s,date);return x?x.nivel:''};
 const textoNota48=(c,s,date)=>{const x=prueba48(c,s,date);return x&&x.nivel==='nota'?' '+nota48(x):''};
 const claves48=c=>new Set(lista48(prep(c).mdl).map(x=>x.sid+'|'+x.date+'|'+x.nivel));
 /* texto de las sesiones que quedan con aviso o nota: las indicadas en ids, o las que no estaban en «antes» */
 function texto48(c,ids,antes){
  const t=localISO(),L=lista48(prep(c).mdl).filter(x=>x.date>=t&&(ids?ids.includes(x.sid):!antes.has(x.sid+'|'+x.date+'|'+x.nivel)));
  return L.map(x=>x.nivel==='nota'?escP(nota48(x)):'<b>▲ «'+escP(x.type)+'» queda '+escP(frase48(x))+'.</b>'+(x.when==='post'?' Mejor desde el '+escP(dl(sumar(x.ev.last,3)))+'.':'')).join(' ')}
 function trasMover(c,p,ids,base){
  const x=texto48(c,ids),resto=(p.items||[]).filter(a=>a.id!=='h48');
  return base+' '+(x?x+(resto.length?' Además, alerta nueva: '+escP(nombres(resto))+'.':''):sevTxt(p))}
 function resumen48(c){
  const t=localISO(),L=lista48(prep(c).mdl).filter(x=>x.date>=t),G=new Map();
  L.forEach(x=>{const k=x.nivel+'|'+x.when+'|'+x.ev.name+'|'+x.ev.first;(G.get(k)||G.set(k,[]).get(k)).push(x)});
  return[...G.values()].map(g=>{const x=g[0],cab=x.when==='visp'?'La víspera de '+x.ev.name+' queda: ':'Tras '+x.ev.name+' quedan: ';
   return'<p class="hp-msg">'+(x.nivel==='nota'?'ⓘ Nota. ':'▲ ')+escP(cab+g.map(y=>dl(y.date)+' «'+y.type+'»'+(y.when==='post'?' ('+dias(y.gap)+')':'')).join(' y ')+'.')+'</p>'}).join('')}
 /* auditoría del plan (pantalla, PDF y copiar): sobre una copia, no toca el ciclo */
 function auditoria48(c){try{const cy=build(clone(c)).cy;const real=new Map();c.weeks.forEach(w=>w.days.forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&s.ok48)real.set(d.date+'|'+s.type,s.ok48)})));
   cy.weeks.forEach(w=>w.days.forEach(d=>d.sessions.forEach(s=>{const k=real.get(d.date+'|'+s.type);if(k)s.ok48=k})));
   return lista48(cy).map(x=>({level:x.nivel==='nota'?'info':'warning',title:titulo48(x),detail:x.date+': '+x.type+'.'}))}catch(e){console.error(e);return[]}}

 /* ---------- hojas ---------- */
 function sheetHtml(c){
  const sh=ui.sheet;if(!sh)return'';const cur=prep(c),mdl=cur.mdl,t=localISO();let title='',opts='';
  const prv=p=>p.sev?mk(p.sev,'Nueva alerta: '+SEVL[p.sev].toLowerCase()):'<span class="hp-pill sev-ok">✓ Sin alertas nuevas</span>';
  const optBtn=(attrs,main,sub,p)=>'<button type="button" class="hp-opt" '+attrs+'><span>'+main+'<small>'+sub+'</small>'+(p.items.length?'<small>'+p.items.map(a=>escP(a.title)).join(' · ')+'</small>':'')+((p.notes||[]).length?'<small>ⓘ '+p.notes.map(x=>escP('Nota: '+titulo48(x))).join(' · ')+'</small>':'')+'</span>'+prv(p)+'</button>';
  const sumDay=d=>d.event?'Competición':d.sessions.length?d.sessions.map(s=>escP(s.type)).join(' + '):'Descanso';
  if(sh.mode==='move'){const L=locate(mdl,sh.id);if(!L)return'';title='Mover «'+escP(L.s.type)+'»';
   opts=L.w.days.filter(d=>d.date!==L.d.date&&!d.event&&!isLocked(d,t)).map(d=>lleno(d)?'<button type="button" class="hp-opt" disabled><span><b>'+escP(dl(d.date))+'</b> · '+d.code+(d.postNight?'*':'')+' · '+fn(d.avail)+' h<small>'+sumDay(d)+'</small><small>Ya tiene dos sesiones: usa «Intercambiar con…» o cancela una.</small></span></button>':optBtn('data-hy="doMove" data-id="'+sh.id+'" data-date="'+d.date+'"','<b>'+escP(dl(d.date))+'</b> · '+d.code+(d.postNight?'*':'')+' · '+fn(d.avail)+' h',sumDay(d),preview(mdl,x=>doMove(x,sh.id,d.date)))).join('')||'<p class="hp-note">No hay días disponibles en esta semana.</p>'}
  else if(sh.mode==='swap'){const L=locate(mdl,sh.id);if(!L)return'';title='Intercambiar «'+escP(L.s.type)+'»';
   opts=L.w.days.filter(d=>d.date!==L.d.date&&!d.event&&!isLocked(d,t)).flatMap(d=>d.sessions.map(s=>optBtn('data-hy="doSwap" data-a="'+sh.id+'" data-b="'+s.id+'"','<b>'+escP(dl(d.date))+'</b> · '+escP(s.type),fn(s.hours)+' h · '+KIND[s.kind],preview(mdl,x=>doSwap(x,sh.id,s.id))))).join('')||'<p class="hp-note">No hay sesiones con las que intercambiar.</p>'}
  else if(sh.mode==='unf'){const L=locate(mdl,sh.id);if(!L)return'';title='Imprevisto: «'+escP(L.s.type)+'»';
   const pen=L.s.rank==='clave'?'Contará como no hecha y penaliza el cumplimiento (peso 3).':L.s.rank==='secundaria'?'Contará como no hecha y penaliza poco (peso 1).':'Comodín: no penaliza ni avisa.';
   opts=cortaForm(c,sh.id)+'<p class="hp-note" style="color:var(--ink)">Si no puedes entrenar: '+pen.charAt(0).toLowerCase()+pen.slice(1)+' No se compensa en otros días.</p><button type="button" class="hp-opt" data-hy="doDisc" data-id="'+sh.id+'"><span><b>Descartar sesión</b><small>Sale del plan de la semana y queda en «Descartadas».</small></span></button>'+(L.s.kind==='calidad'&&!(L.s.test&&(eval48(mdl,L.s,L.d.date)||{}).nivel==='aviso')?'<button type="button" class="hp-opt" data-hy="doSubst" data-id="'+sh.id+'"><span><b>Sustituir por Z2 suave</b><small>Misma duración ('+fn(L.s.hours)+' h), sin intervalos. La calidad original cuenta como no hecha.</small></span></button>':'')}
  else if(sh.mode==='fix'){const A0=audit(mdl).find(a=>a.key===sh.key);
   if(!A0){title='Propuesta de solución';opts='<p class="hp-note">Esa alerta ya no existe.</p>'}
   else{title='Solución para «'+escP(A0.title)+'»';const ps=propose(mdl,A0,t);
    opts='<p class="hp-note" style="color:var(--ink)">'+escP(A0.detail)+'</p>'+(ps.length?ps.map(o=>optBtn(o.type==='move'?'data-hy="doMove" data-id="'+o.sid+'" data-date="'+o.date+'"':'data-hy="doSwap" data-a="'+o.a+'" data-b="'+o.b+'"','<b>'+escP(o.label)+'</b>',escP(o.sub),{sev:o.sev,items:o.newAlerts})).join(''):A0.id==='vispera'?'<p class="hp-note">No queda hueco para moverla esta semana. Se recomienda pierna reducida.</p>':'<p class="hp-note">Ningún cambio dentro de esta semana la resuelve sin crear otra alerta igual o peor. Puedes moverla a mano. Si es un complemento, descartarla no penaliza. No se recorta ninguna sesión sola.</p>')+(A0.id==='vispera'?visBotones(c,mdl,A0,t):'')}}
  else{const w=mdl.weeks[weekIdx(mdl,sh.date)];title='Traer una sesión a '+escP(dl(sh.date));
   opts=lleno(dayOf(mdl,sh.date))?'<p class="hp-note">'+LLENO+'</p>':w.days.filter(d=>d.date!==sh.date&&!d.event&&!isLocked(d,t)).flatMap(d=>d.sessions.map(s=>optBtn('data-hy="doMove" data-id="'+s.id+'" data-date="'+sh.date+'"','<b>'+escP(s.type)+'</b>','Ahora el '+escP(dl(d.date))+' · '+fn(s.hours)+' h',preview(mdl,x=>doMove(x,s.id,sh.date))))).join('')||'<p class="hp-note">No hay sesiones que traer.</p>'}
  return '<div class="hp-bg" data-hy="close"><div class="hp-box" role="dialog" aria-label="'+title+'"><div class="hp-row hp-sp"><h2>'+title+'</h2><button type="button" class="hp-btn sm" data-hy="close">Cerrar</button></div>'+(['move','swap','bring','fix'].includes(sh.mode)?'<p class="hp-note">La marca indica las alertas nuevas que aparecerían. Tú decides.</p>':'')+opts+'</div></div>'}
 function drawSheet(c){let el=document.getElementById('hySheet');if(!el){el=document.createElement('div');el.id='hySheet';el.className='hyRoot';document.body.appendChild(el)}el.innerHTML=ui.sheet?sheetHtml(c):''}

 /* ---------- disponibilidad y turnos de un ciclo ya generado ---------- */
 const dayOfRealC=(c,date)=>{for(const w of c.weeks)for(const d of w.days)if(d.date===date)return d;return null};
 function fixNight(c){const noches=nochesDe(c);c.weeks.forEach(w=>w.days.forEach(d=>{const n=noches.get(d.date);d.postNight=n.post;d.entre=n.entre;d.cap=durationCap(d.code,d.availability);d.shift=d.code}))}
 function syncSettings(c){try{if(!c||c.start!==state.start)return;c.weeks.forEach(w=>w.days.forEach(d=>{const i=daysBetween(c.start,d.date),a=Math.floor(i/7),b=i%7;if(state.daySettings&&state.daySettings[a]&&state.daySettings[a][b])state.daySettings[a][b]={shift:d.code,hours:Number(d.availability)||0,holiday:!!d.holiday}}));state.weeks=[0,1,2,3].map(a=>(state.daySettings[a]||[]).map(x=>x.shift||'-').join(' '))}catch(e){}}
 function setAvail(c,date,patch,msg){const d=dayOfRealC(c,date);if(!d||d.date<localISO())return false;{const wk=c.weeks.find(x=>x.days.includes(d));if(wk&&wk.hyConf)return false}
  foto(c);
  if(patch.code!=null){d.code=patch.code}
  if(patch.hours!=null)d.availability=Math.max(0,Math.min(24,Math.round(Number(patch.hours)*4)/4));
  if(patch.holiday!=null)d.holiday=!!patch.holiday;
  fixNight(c);syncSettings(c);ui.msg=msg||'';ui.armed=null;try{saveState()}catch(e){}return true}
 /* Registro de turnos (Settings) → ciclo generado. Solo días de hoy en adelante de semanas no confirmadas. Nunca mueve ni cambia sesiones:
    actualiza el turno, recalcula el día tras noche y el tope de horas, y avisa si aparecen alertas nuevas. */
 function syncCycle(c,notify){
  if(!TURN()||!c||!c.weeks)return 0;const t=localISO(),L=[];
  c.weeks.forEach(w=>{if(w.hyConf)return;(w.days||[]).forEach(d=>{if(d.date<t)return;const r=window.AFFTURN.get(d.date);if(r&&r!==d.code)L.push({d,r,from:d.code})})});
  if(!L.length)return 0;
  let before=null;if(notify){try{before=new Set(prep(c).al.map(a=>a.key))}catch(e){}}
  L.forEach(x=>{x.d.code=x.r});fixNight(c);syncSettings(c);
  if(notify){let nw=0;try{nw=prep(c).al.filter(a=>!before||!before.has(a.key)).length}catch(e){}
   ui.msg='Turnos actualizados desde Calendario › Turnos: '+L.length+(L.length===1?' día':' días')+' ('+L.slice(0,3).map(x=>escP(dl(x.d.date))+' '+(x.from||'—')+' → '+x.r).join(', ')+(L.length>3?'…':'')+'). Las sesiones no se han movido: '+(nw?nw+(nw===1?' alerta nueva':' alertas nuevas')+', revisa el plan.':'sin alertas nuevas.')}
  try{saveState()}catch(e){}return L.length}

 /* ---------- pantalla «Disponibilidad y turnos» (ciclo nuevo) ---------- */
 const SHN={M:'Mañana',T:'Tarde',N:'Noche',D:'Descanso'};
 function ensureDS(){if(!Array.isArray(cpF().daySettings)||cpF().daySettings.length!==4){const codes=(cpF().weeks||[]).map(x=>String(x||'').trim().toUpperCase().split(/[\s,;/|]+/));cpF().daySettings=Array.from({length:4},(_,w)=>Array.from({length:7},(_,d)=>({shift:['M','T','N','D'].includes((codes[w]||[])[d])?codes[w][d]:'',hours:3,holiday:false})))}
  cpF().daySettings=cpF().daySettings.map(r=>(Array.isArray(r)?r:[]).concat(Array(7).fill(null)).slice(0,7).map(x=>x||{shift:'',hours:3,holiday:false}));pullReg()}
 const dsAt=i=>cpF().daySettings[Math.floor(i/7)][i%7];
 const TURN=()=>!!(window.AFFTURN&&typeof window.AFFTURN.get==='function');
 const regAt=i=>TURN()?window.AFFTURN.get(plus(cpF().start,i)):null;
 /* con el registro de turnos, el turno de cada día del ciclo se lee de él (las horas y festivos siguen siendo del Planificador) */
 function pullReg(){if(!TURN())return;for(let i=0;i<28;i++)dsAt(i).shift=regAt(i)||'';cpF().weeks=[0,1,2,3].map(w=>cpF().daySettings[w].map(x=>x.shift||'-').join(' '))}
 const openSet=d=>{try{if(window.AFFTURN&&window.AFFTURN.openSettings)window.AFFTURN.openSettings(d)}catch(e){}};
 const missingN=()=>{let n=0;for(let i=0;i<28;i++)if(!dsAt(i).shift)n++;return n};
 function saveDS(){cpF().weeks=[0,1,2,3].map(w=>cpF().daySettings[w].map(x=>x.shift||'-').join(' '));if(!cpDraft){try{saveState()}catch(e){}}}
 /* ---------- Fase 3: revisión, confirmación y aviso ---------- */
 const WGT={clave:3,secundaria:1,comodin:0};
 /* v279: una sesión sustituida y su rodaje suave cuentan como UNA. Map: hyId de la sustituta → entrada de la original */
 function parejas(c){const m=new Map();(c.weeks||[]).forEach(w=>(w.hyDisc||[]).forEach(e=>{if(e.subId)m.set(e.subId,e)}));return m}
 /* qué ha sido de la sustituta: 'Sustituida por Z2', '… y cancelada' */
 function textoSust(c,e){if(!e.subId)return e.why;const L=findReal(c,e.subId),D=L?null:c.weeks.flatMap(w=>w.hyDisc||[]).find(x=>x.s.hyId===e.subId),s=L?L.s:D&&D.s;
  return s?'sustituida por '+(/regenerativo Z1/.test(s.type)?'Z1':'Z2')+(D?' y cancelada':''):e.why}
 function reviewWeek(c,wi){
  const w=c.weeks[wi];let rv=null;try{rv=weeklyReview(c,plus(w.days[w.days.length-1].date,1),wi)}catch(e){}
  if(!rv)return null;
  const all=(rv.sess||[]).map(x=>{const k=x.corta,rk=rankOf(kindOf({priority:k?k.pr:x.pr}),Number(k?k.hours:x.hours));return{id:x.id,date:x.date,type:x.type,rank:rk,hours:Number(x.hours),done:!!x.done,actH:Number(x.actH)||0,moved:!!x.moved,noEv:!!x.noEv,why:k?'versión corta '+k.min+' de '+k.de+' min'+(k.cuenta?'':(x.done||x.date<localISO()?', no contó':', no contará')):''}});
  (w.hyDisc||[]).forEach(e=>{const rk=rankS(e.s);const z=e.subId?all.find(r=>r.id===e.subId&&r.done):null;
   all.push({id:e.s.hyId,date:e.from,type:e.s.type,rank:rk,hours:Number(e.s.hours),done:false,actH:0,moved:false,why:textoSust(c,e)+(z?' ('+fn(z.actH)+' h hechas)':'')})});
  all.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  /* all: todas (marca de hecha y horas reales); rows: las que puntúan, sin las sustitutas */
  const pj=parejas(c),rows=all.filter(r=>!(r.id&&pj.has(r.id)));
  let num=0,den=0;rows.forEach(r=>{const g=WGT[r.rank];den+=g;if(r.done)num+=g});
  const comp=den>0?num/den:null,verdict=comp==null?'none':comp>=.8?'ok':comp<.65?'cons':'mid';
  let dataTo='';try{const acts=(typeof UP!=='undefined'&&UP.cal&&UP.cal.act)||[];dataTo=acts.reduce((m,x)=>x&&x.d>m?x.d:m,'')}catch(e){}
  return{rv,rows,all,comp,verdict,dataTo}}
 const VERD={ok:p=>'✓ Visto bueno. Cumplimiento ponderado '+p+' %: puedes continuar con la progresión prevista.',mid:p=>'Mantener. Cumplimiento ponderado '+p+' %: continúa con el plan sin añadir carga extra ni compensar lo no hecho.',cons:p=>'Sugerencia: consolidar. Cumplimiento ponderado '+p+' % (< 65 %): repite el nivel de carga antes de progresar. No se aplica nada automáticamente.',none:()=>'No hay sesiones clave ni secundarias que ponderar esta semana.'};
 function reviewHtml(c,w,wi){
  const R=reviewWeek(c,wi);if(!R)return '<p class="hp-note">No se ha podido calcular la revisión de esta semana.</p>';
  const last=w.days[w.days.length-1].date,pc=R.comp==null?null:Math.round(R.comp*100),nd=R.rows.filter(r=>r.done).length,hh=R.all.reduce((a,r)=>a+(r.done?r.actH:0),0);
  let h='<div class="hp-tiles"><div class="hp-tile"><b>'+(pc==null?'—':pc+' %')+'</b><span>cumplimiento ponderado</span></div><div class="hp-tile"><b>'+nd+'/'+R.rows.length+'</b><span>sesiones hechas</span></div><div class="hp-tile"><b>'+fn(hh)+' h</b><span>horas hechas</span></div></div>';
  h+='<div>'+R.rows.map(r=>'<div class="hp-rvr"><span class="l"><span class="hp-pill rk-'+r.rank+'">'+RANKL[r.rank]+'</span><br><b>'+escP(r.type)+'</b><br><span class="hp-note">'+escP(dl(r.date))+' · prevista '+fn(r.hours)+' h'+(r.done?' · hecha '+fn(r.actH)+' h'+(r.moved?' (otro día)':''):(r.noEv?' · sin evento en Intervals':''))+(r.why?' · '+r.why:'')+'</span></span><span class="hp-pill sev-'+(r.done?'ok':(r.rank==='comodin'?'amarillo':'rojo'))+'">'+(r.done?'✓ Hecha':'✗ No hecha')+'</span></div>').join('')+'</div>';
  h+=(R.rv.races||[]).map(r=>'<div class="hp-rvr"><span class="l"><span class="hp-pill">Prueba '+escP(r.prio)+'</span><br><b>'+escP(r.name)+'</b><br><span class="hp-note">'+escP(dl(r.date))+(r.ok?' · ≈ '+fn(r.h)+' h y '+Math.round(r.tss)+' TSS estimados':' · sin duración para estimar')+(r.done?' · real '+fn(r.actH)+' h y '+Math.round(r.actT)+' TSS':'')+'</span></span><span class="hp-pill'+(r.done?' sev-ok':'')+'">'+(r.done?'✓ Hecha':'Sin actividad')+'</span></div>').join('');
  h+='<p class="hp-note">Cumplido = actividad de Intervals con al menos el 50 % del tiempo previsto (calidad: intensidad acorde). Pesos: clave 3 · secundaria 1 · complemento 0 (no penaliza). Una sesión sustituida y su rodaje suave cuentan como una'+((R.rv.races||[]).length?'; las pruebas no puntúan':'')+'.'+(R.rv.exact?' Esta semana cada sesión se une a su evento de Intervals (misma fecha y deporte): sin evento emparejado no cuenta como hecha.':' Esta semana no hay eventos planificados en Intervals: se empareja por fecha y duración.')+'</p>';
  if(!R.dataTo)h+='<div class="hp-msg">No hay calendario de Intervals cargado: ninguna sesión puede darse por hecha. Carga el calendario antes de confirmar.</div>';
  else if(R.dataTo<last)h+='<div class="hp-msg">Tu calendario de Intervals llega hasta el '+escP(dl(R.dataTo))+'. Actualízalo antes de confirmar para que la revisión sea fiable.</div>';
  h+='<div class="hp-msg">'+escP((VERD[R.verdict]||VERD.none)(pc))+'</div>';
  return h+rvSugHtml(c,w,wi,R)}

 /* ---------- v99 · sugerencias de la revisión con Aplicar / Descartar ---------- */
 const RVL={move:'Recolocar sesión',trim:'Recortar Z2',consol:'Consolidar la semana siguiente',ease:'Sustituir la próxima calidad'};
 function rvSugHtml(c,w,wi,R,cur){
  if(!R||!R.rv)return '';
  const st=w.hyRv||{},keys=Object.keys(st),pend=(R.rv.items||[]).filter(x=>x.act&&x.key&&!st[x.key]);
  if(!keys.length&&!pend.length)return '';
  const bt=(a,t,key,cls)=>'<button type="button" class="hp-btn sm'+(cls?' '+cls:'')+'" data-hy="'+a+'" data-wi="'+wi+'" data-key="'+escP(key)+'">'+t+'</button>';
  let h='<div class="hp-cb" style="margin-top:10px"><h3>Sugerencias de la revisión</h3><p class="hp-note">Nada se cambia solo: cada sugerencia modifica el ciclo únicamente si la aplicas. Se puede deshacer. Después, refleja el cambio en Intervals para que el emparejamiento siga siendo exacto.</p>';
  keys.forEach(k=>{const v=st[k];
   h+='<div class="hp-msg"><span class="hp-pill'+(v.s==='ok'?' sev-ok':'')+'">'+(v.s==='ok'?'✓ Aplicada':'✗ Descartada')+'</span> '+escP(v.t||'')+(v.s==='ok'&&v.note?'<div class="hp-note" style="margin-top:6px">'+escP(v.note)+'</div>':'')+(v.s==='no'?'<div class="hp-row" style="margin-top:6px">'+bt('rvBack','Reconsiderar',k)+'</div>':'')+'</div>'});
  pend.forEach(x=>{
   h+='<div class="hp-msg"><b>'+escP(RVL[x.act.k]||'Sugerencia')+'</b><br>'+escP(x.text)+'<div class="hp-row" style="margin-top:8px">'+bt('rvApply','Aplicar',x.key,'pri')+bt('rvNo','Descartar',x.key)+'</div></div>'});
  return h+'</div>'}
 function recalcWeek(w){
  w.estimatedTss=(w.days||[]).reduce((a,d)=>a+(Number(d.session?.estimatedTss)||0)+(Number(d.secondarySession?.estimatedTss)||0),0);
  w.plannedHours=(w.days||[]).reduce((a,d)=>a+(d.session?.priority==='event'?0:(Number(d.session?.hours)||0))+(d.secondarySession?.priority==='event'?0:(Number(d.secondarySession?.hours)||0)),0);
  w.plannedSessions=(w.days||[]).reduce((a,d)=>a+(d.session?.priority!=='event'&&Number(d.session?.hours)>0?1:0)+(d.secondarySession?.priority!=='event'&&Number(d.secondarySession?.hours)>0?1:0),0);
  w.gapTss=(Number(w.targetTss)||0)-w.estimatedTss;w.gapHours=(Number(w.targetHours)||0)-w.plannedHours}
 function setHours(x,w,newH){
  const oldH=Number(x.hours)||0,oldT=Number(x.estimatedTss)||0,rate=oldH>0?oldT/oldH:0;
  newH=Math.max(.25,Math.round(newH*4)/4);x.hours=newH;x.estimatedTss=rate>0?Math.round(rate*newH*10)/10:oldT;
  try{x.steps=buildSessionSteps(x,w.phase||'general');fixTssFromSteps(x)}catch(e){}
  return newH}
 function sessionsOf(tw,from,pr){const o=[];tw.days.forEach(d=>{if(d.eventInfo||d.date<from)return;[d.session,d.secondarySession].forEach(s=>{if(s&&!s.corta&&!s.paron&&pr.includes(s.priority)&&Number(s.hours)>0)o.push({d,s})})});return o}
 /* Aplica una sugerencia sobre el ciclo real. Devuelve {ok,msg,note}. Valida antes de tocar nada. */
 function doReviewAct(c,wi,it){
  const act=it.act,t=localISO(),fail=m=>({ok:false,msg:m});
  const store=note=>{const w=c.weeks[wi];(w.hyRv=w.hyRv||{})[it.key]={s:'ok',t:it.text,note};return{ok:true,note}};
  if(act.k==='move'){
   const L=findReal(c,act.id);if(!L)return fail('La sesión ya no está en el ciclo: la sugerencia ya no aplica.');
   const to=c.weeks.flatMap(x=>x.days).find(d=>d.date===act.to);if(!to||to.eventInfo)return fail('El día de destino ya no está disponible.');
   const tw=c.weeks.find(x=>x.days.includes(to));if(!tw||tw.hyConf)return fail('La semana de destino está confirmada y bloqueada.');
   if(to.date<t)return fail('El día de destino ya ha pasado.');
      const z2=act.z2?findReal(c,act.z2):null,z2Txt=z2&&z2.d===to?z2.s.type:null;
   if(z2&&z2.d===to)discard(c,act.z2);
   const cur=prep(c),m2=clone(cur.mdl);if(!doMove(m2,act.id,act.to))return fail('No se puede mover la sesión a ese día.');
   apply(c,m2,cur.map);
   const L2=findReal(c,act.id);if(!L2||L2.d.date!==act.to)return fail('No se ha podido mover la sesión.');
   let hTxt='';if(act.h){const o=Number(L2.s.hours);setHours(L2.s,L2.w,act.h);hTxt=' Duración '+fn(o)+' → '+fn(Number(L2.s.hours))+' h.'}
   recalcWeek(L.w);recalcWeek(L2.w);
   return store('Intervals: mueve el evento «'+act.ty+'» del '+dl(act.from)+' al '+dl(act.to)+(z2Txt?' y borra el de «'+z2Txt+'» de ese día.':'.')+hTxt)}
  if(act.k==='trim'||act.k==='consol'){
   const tw=c.weeks[act.wi];if(!tw)return fail('La semana indicada no existe.');if(tw.hyConf)return fail('La semana de destino está confirmada y bloqueada.');
   const S=sessionsOf(tw,act.from||t,act.k==='trim'?['volumen']:['volumen','fondo']);if(!S.length)return fail('No quedan sesiones Z2'+(act.k==='consol'?' o salidas largas':'')+' por ajustar en esa semana.');
   const tot=S.reduce((a,x)=>a+Number(x.s.hours),0),cut=Math.min(act.cut||0,tot*.5),lines=[];
   S.forEach(x=>{const o=Number(x.s.hours),want=act.k==='trim'?o-cut*o/tot:o*act.f,n=Math.max(.25,Math.round(want*4)/4);
    if(n>=o)return;setHours(x.s,tw,n);lines.push(x.s.type+' '+dl(x.d.date)+': '+fn(o)+' → '+fn(Number(x.s.hours))+' h')});
   if(!lines.length)return fail('El ajuste sería inferior a 15 min por sesión: no se aplica.');
   recalcWeek(tw);
   return store('Intervals: edita la duración de estos eventos ('+tw.name+'): '+lines.join(' · ')+'.')}
  if(act.k==='ease'){
   const L=findReal(c,act.id);if(!L||kindOf(L.s)!=='calidad')return fail('La sesión ya no es una calidad prevista: la sugerencia ya no aplica.');
   if(L.w.hyConf)return fail('Esa semana está confirmada y bloqueada.');if(L.d.date<t)return fail('Esa sesión ya ha pasado.');
   const ty=L.s.type,dt=L.d.date;if(!subst(c,act.id))return fail('No se ha podido sustituir la sesión.');
   recalcWeek(L.w);
   return store('Intervals: cambia el evento «'+ty+'» del '+dl(dt)+' por una sesión de Z2 suave (misma duración).')}
  return fail('Tipo de sugerencia desconocido.')}
 const FALTA_HOY='Falta por hacer lo de hoy. Podrás confirmar la semana cuando conste en Intervals, si lo cancelas o a partir de mañana.';
 function confirmCard(c,w,wi,wal,t){
  const last=w.days[w.days.length-1].date,k=w.hyConf;
  if(k){const nb=(k.alerts||[]).filter(x=>x.sev==='negro').length;
   return '<div class="hp-card"><div class="hp-row hp-sp"><h3>Semana confirmada</h3><span class="hp-pill sev-ok">✓ Bloqueada</span></div><p class="hp-note">'+escP(new Date(k.at).toLocaleDateString('es-ES',{day:'numeric',month:'short'}))+' · '+(k.comp==null?'sin ponderación':'cumplimiento ponderado '+k.comp+' %')+' · '+k.done+'/'+k.planned+' sesiones hechas'+(k.alerts&&k.alerts.length?' · '+k.alerts.length+' alerta(s) en el momento de confirmar'+(nb?' ('+nb+' negra'+(nb>1?'s':'')+')':''):'')+'</p><p class="hp-note">'+escP((VERD[k.verdict]||VERD.none)(k.comp))+'</p><button type="button" class="hp-btn sm'+(ui.armed==='reopen'+wi?' armed':'')+'" data-hy="reopen" data-wi="'+wi+'">'+(ui.armed==='reopen'+wi?'Pulsa otra vez para reabrir':'Reabrir semana')+'</button>'+rvSugHtml(c,w,wi,reviewWeek(c,wi))+'</div>'}
  if(last>t)return '<div class="hp-card"><p class="hp-note">Podrás confirmar esta semana a partir del '+escP(dl(last))+'. Al confirmarla se bloquea y se hace la revisión con tus actividades de Intervals.</p></div>';
  if(pendHoy(w.days))return '<div class="hp-card"><p class="hp-note">'+FALTA_HOY+'</p></div>';
  const nb=wal.filter(a=>a.sev==='negro').length,arm=ui.armed==='conf'+wi;
  return '<div class="hp-card"><h3>Cerrar semana</h3>'+reviewHtml(c,w,wi)+'<div class="hp-row"><button type="button" class="hp-btn pri'+(arm?' armed':'')+'" data-hy="confirm" data-wi="'+wi+'">'+(arm?'Pulsa otra vez: hay '+nb+' alerta'+(nb>1?'s':'')+' negra'+(nb>1?'s':'')+' sin resolver':'Confirmar semana')+'</button></div></div>'}
 function bellNotes(){let a=[];try{const c=state.generated,av=c&&c.start===state.start?adelantoAviso():null;if(av)a=['Planificador: '+av.text]}catch(e){}return a.concat(bellNotesConf())} // v151: aviso de adelantar la descarga + nota de semana lista para confirmar
 function bellNotesConf(){const c=state.generated;if(!c||!Array.isArray(c.weeks)||c.start!==state.start)return[];const t=localISO();
  if(daysBetween(c.end||c.weeks[c.weeks.length-1].days[6].date,t)>14)return[];
  const i=c.weeks.findIndex(w=>!w.hyConf&&w.days[w.days.length-1].date<=t&&!pendHoy(w.days));if(i<0)return[];const w=c.weeks[i];
  return['Planificador: la '+String(w.name||'semana '+(i+1)).toLowerCase()+' ('+dl(w.days[0].date)+' – '+dl(w.days[w.days.length-1].date)+') está lista para confirmar. Abre Planificador para revisarla.']}
 function refreshBell(){try{if(typeof bell==='function')bell()}catch(e){}}
 function hookBell(){try{if(window.__hyBellHook||typeof window.alerts!=='function')return;window.__hyBellHook=true;const o=window.alerts;window.alerts=function(){const A=o.apply(this,arguments);try{bellNotes().forEach(x=>A.push(x))}catch(e){}return A}}catch(e){}}

 /* ---------- acciones ---------- */
 /* v281: cada paso de «Deshacer» guarda también la vuelta tras un parón aceptada (state.paron), para que plan y vuelta no se separen */
 function foto(c){ui.undo.push(JSON.stringify(Object.assign({},c,{_par:state.paron||null})));if(ui.undo.length>10)ui.undo.shift()}
 /* v289: replanificar y restaurar el plan original son pasos enteros de «Deshacer». Un paso de otro ciclo no vale */
 function fotoEnt(c,que,prev){foto(c);const i=ui.undo.length-1;ui.undo[i]=JSON.stringify(Object.assign(JSON.parse(ui.undo[i]),{_ent:{que,oc:prev.oc||null,rh:prev.rh||[]}}))}
 function limpiaUndo(c){if(ui.undo.length)try{if(!c||JSON.parse(ui.undo[ui.undo.length-1]).start!==c.start)ui.undo=[]}catch(e){ui.undo=[]}}
 function vueltaDe(c,o){if(!('_par' in o))return'';
  const ac=b=>((b&&b.eps)||[]).filter(e=>e.estado==='aceptada'),antes=ac(o._par),cur=ac(state.paron),igual=JSON.stringify(antes)===JSON.stringify(cur);
  if(o.paronAp)c.paronAp=o.paronAp;else delete c.paronAp;
  if(igual)return'';
  const b=state.paron=state.paron&&typeof state.paron==='object'?state.paron:{v:1,eps:[],causa:{}};
  b.eps=(b.eps||[]).filter(e=>e.estado!=='aceptada'&&!antes.some(x=>x.id===e.id)).concat(antes).sort((x,y)=>x.desde<y.desde?-1:1);
  return antes.length<cur.length?' La vuelta tras el parón también se ha deshecho.':' La vuelta tras el parón vuelve a estar como antes.'}
 function commit(c,fn2,msg){foto(c);const ok=fn2();if(!ok){ui.undo.pop();return false}ui.msg=msg||'';ui.armed=null;ui.sheet=null;try{saveState()}catch(e){}setTimeout(horaEvt,0);return true}
 function rerender(c){const y=window.scrollY;try{syncCycle(c,false)}catch(e){console.error(e)}renderCycle(c);drawSheet(c);try{window.scrollTo(0,y)}catch(e){}}
 function setHora(c,id,val){const L=findReal(c,id);if(!L)return false;if(L.w.hyConf||L.d.date<localISO())return false;
  const v=String(val==null?'':val).trim(),m=hhmmN(v);
  if(!v||v==='auto'){delete L.s.hora;delete L.s.horaMan;return true}
  if(m==null)return false;L.s.hora=hhmmS(m);L.s.horaMan=true;return true}
 function horaEvt(){try{document.dispatchEvent(new CustomEvent('aff-horas'))}catch(e){}}
/* v228 (E7) · aviso de víspera: datos y acciones */
 function visBotones(c,cy,al,t){const d=dayOf(cy,al.dates[0]),s=d&&!isLocked(d,t)&&d.sessions.find(x=>x.kind==='fuerza');if(!s)return'';
  const real=findReal(c,s.id);const par=real&&real.s.paron&&real.s.paron.fz;
  return(par?'':'<button type="button" class="hp-opt" data-hy="piernaRed" data-id="'+s.id+'"><span><b>Pierna reducida</b><small>2 series, misma carga, parando a RIR 4.</small></span></button>')+'<button type="button" class="hp-opt" data-hy="visOk" data-id="'+s.id+'" data-date="'+al.dates[al.dates.length-1]+'"><span><b>Dejar igual</b><small>Quita este aviso.</small></span></button>'}
 function visAct(c,act,id,arg){const t=localISO(),L=findReal(c,id);if(!L||L.d.date<t||L.w.hyConf)return false;
  if(act==='mover'){const cur=prep(c);if(!huecos(cur.mdl,id,t).includes(arg))return false;
   return commit(c,()=>{const m2=clone(cur.mdl);if(!doMove(m2,id,arg))return false;apply(c,m2,cur.map);const N=findReal(c,id);if(N){delete N.s.piernaRed;delete N.s.visperaOk}return true},'Fuerza movida al '+escP(dl(arg))+'.')}
  return commit(c,()=>{if(act==='reducir'){L.s.piernaRed=true;delete L.s.visperaOk}else if(act==='completa')delete L.s.piernaRed;else if(act==='igual'){delete L.s.piernaRed;L.s.visperaOk=arg}else return false;return true},act==='reducir'?'Pierna reducida.':act==='completa'?'Sesión completa.':'Sesión sin cambios.')}
 function visInfo(c,a,b,tpl){let f=null;c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date<a||d.date>b)return;listOf(d).forEach(s=>{if(!f&&s.priority==='fuerza'&&s.strengthRx&&s.strengthRx.tpl===tpl)f={s,d,w}})}));
  if(!f)return null;const cur=prep(c),t=localISO(),s=f.s,date=f.d.date;
  const reg=hechas().some(h=>h.date===date||(h.tpl===tpl&&date>=h.wk&&date<=sumar(h.wk,6)));
  const key=claveTras(cur.mdl,date),locked=date<t||!!f.w.hyConf||reg;
  if(!key&&!s.piernaRed)return null;
  return{id:s.hyId,date,dateTxt:dl(date),key:key&&{date:key.date,dateTxt:dl(key.date),name:key.name,gap:key.gap,test:key.test,event:key.event,paso:key.paso},red:!!s.piernaRed,kept:!!key&&s.visperaOk===key.date,locked,paron:!!(s.paron&&s.paron.fz),moves:key&&!locked?huecos(cur.mdl,s.hyId,t).slice(0,3).map(x=>({date:x,label:dl(x)})):[]}}
 const nombres=L=>[...new Set((L||[]).map(a=>'«'+a.title+'»'))].join(' y ');
 function sevTxt(p){return p.sev?'Alerta nueva: '+escP(nombres(p.items))+'.':'Sin alertas nuevas.'}
 function onClick(e){
  const el=e.target.closest('[data-hy]');if(!el||el.disabled)return;const a=el.dataset.hy,c=state.generated;if(!c)return;
  if(a==='close'){if(e.target.closest('.hp-box')&&el.classList.contains('hp-bg'))return;ui.sheet=null;drawSheet(c);return}
  const t=localISO();
  if(a==='adelDescartar'){state.adelantoDescartado=localISO();try{saveState()}catch(x){}rerender(c);refreshBell();return} // v151
  if(a==='set'){openSet(el.dataset.date||ui.sel);return}
  if(a==='day'){ui.sel=el.dataset.date;ui.msg='';rerender(c)}
  else if(a==='goal'){if(el.dataset.date)ui.sel=el.dataset.date;rerender(c);try{document.querySelector('.hyPanel[data-pd="'+ui.sel+'"]').scrollIntoView({behavior:'smooth',block:'start'})}catch(x){}}
  else if(a==='avit'){let fs=null,fd=null,fi=0;(c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach((x,k)=>{if(x&&x.hyId===el.dataset.id){fs=x;fd=d.date;fi=k}})));if(fs&&window.AFFAVP){if(window.AFFAVP.open(fs,fd,fi)&&fs.corta&&fd===t&&window.AFFAUTO)window.AFFAUTO.setManual(true)}}
  else if(a==='move'||a==='swap'||a==='unf'){ui.sheet={mode:a,id:el.dataset.id};drawSheet(c)}
  else if(a==='bring'){ui.sheet={mode:'bring',date:el.dataset.date};drawSheet(c)}
  else if(a==='fix'){ui.sheet={mode:'fix',key:el.dataset.key};drawSheet(c)}
  else if(a==='piernaRed'||a==='visOk'){if(visAct(c,a==='visOk'?'igual':'reducir',el.dataset.id,el.dataset.date)){rerender(c)}}
  else if(a==='doMove'){const cur=prep(c),L=locate(cur.mdl,el.dataset.id);if(!L)return;const p=preview(cur.mdl,x=>doMove(x,el.dataset.id,el.dataset.date)),ty=L.s.type;
   commit(c,()=>{const m2=clone(cur.mdl);if(!doMove(m2,el.dataset.id,el.dataset.date))return false;apply(c,m2,cur.map);return true},'«'+escP(ty)+'» movida al '+escP(dl(el.dataset.date))+'.')?(ui.msg=trasMover(c,p,[el.dataset.id],ui.msg)):(ui.sheet=null,ui.msg=lleno(dayOf(cur.mdl,el.dataset.date)||{sessions:[]})?LLENO:'No se ha podido mover la sesión.');ui.sel=el.dataset.date;rerender(c);horaEvt()}
  else if(a==='doSwap'){const cur=prep(c),A=locate(cur.mdl,el.dataset.a),B=locate(cur.mdl,el.dataset.b);if(!A||!B)return;const p=preview(cur.mdl,x=>doSwap(x,el.dataset.a,el.dataset.b)),da=B.d.date,ta=A.s.type,tb=B.s.type;
   commit(c,()=>{const m2=clone(cur.mdl);if(!doSwap(m2,el.dataset.a,el.dataset.b))return false;apply(c,m2,cur.map);return true},'Intercambiadas «'+escP(ta)+'» y «'+escP(tb)+'».')&&(ui.msg=trasMover(c,p,[el.dataset.a,el.dataset.b],ui.msg));ui.sel=da;rerender(c);horaEvt()}
  else if(a==='doDisc'){const cur=prep(c),L=locate(cur.mdl,el.dataset.id);if(!L)return;const ty=L.s.type,rk=L.s.rank;commit(c,()=>discard(c,el.dataset.id),'«'+escP(ty)+'» descartada. '+(rk==='comodin'?'No penaliza.':'Cuenta como no hecha.'));rerender(c)}
  else if(a==='nlOk'||a==='nlRed'||a==='nlVolver'||a==='nlRevisar'){const msg={nlOk:'Calidad aceptada en ese día.',nlRed:'Sesión cambiada. Puedes volver a la original.',nlVolver:'Sesión original recuperada.',nlRevisar:'Volverá a salir el aviso.'}[a];if(commit(c,()=>nlAct(c,el.dataset.id,a,el.dataset.op),msg)){rerender(c);horaEvt()}}
  else if(a==='doSubst'){const cur=prep(c),L=locate(cur.mdl,el.dataset.id);if(!L)return;const ty=L.s.type;commit(c,()=>subst(c,el.dataset.id),'«'+escP(ty)+'» sustituida por Z2 suave. La original cuenta como no hecha.');rerender(c)}
  else if(a==='restore'){const id=el.dataset.id;if(commit(c,()=>restore(c,id),'Sesión restaurada.')){const L=findReal(c,id);if(L)ui.msg='Sesión restaurada el '+escP(dl(L.d.date))+'.';ui.msg+=' '+texto48(c,[id])}else ui.msg='No se puede restaurar: su día ya ha pasado o ya tiene dos sesiones.';rerender(c)}
  else if(a==='ok48'){const id=el.dataset.id,x=lista48(prep(c).mdl).find(y=>y.sid===id),L=findReal(c,id);
   if(x&&L)commit(c,()=>{L.s.ok48=token48({type:x.type,hours:x.hours},x.date,x);return true},'«'+escP(x.type)+'» se queda como está. No se volverá a avisar mientras no cambien la sesión ni la prueba.');rerender(c)}
  else if(a==='crMin'){ui.sheet.min=Number(el.dataset.v);const i=document.getElementById('crNum');if(i)i.value=el.dataset.v;document.querySelectorAll('#hySheet .cr-chip').forEach(b=>b.classList.toggle('pri',b===el));const p=document.getElementById('crPrev');if(p)p.innerHTML=cortaPrev(c,ui.sheet.id)}
  else if(a==='crStep'){const lo=Number(el.dataset.lo),hi=Number(el.dataset.hi),v=Math.max(lo,Math.min(hi,(ui.sheet.min||hi+Number(CR.paso))+Number(el.dataset.d)));ui.sheet.min=v;const i=document.getElementById('crNum');if(i)i.value=v;document.querySelectorAll('#hySheet .cr-chip').forEach(b=>b.classList.toggle('pri',Number(b.dataset.v)===v));const p=document.getElementById('crPrev');if(p)p.innerHTML=cortaPrev(c,ui.sheet.id)}
  else if(a==='doCorta'){const id=el.dataset.id,M=ui.sheet&&ui.sheet.min;let s=null;if(commit(c,()=>!!(s=acortar(c,id,M)),'')){ui.msg='Versión corta aplicada: '+s.corta.min+' de '+s.corta.de+' min. '+(s.corta.cuenta?'':'No contará como hecha. ')+'Mira el aviso de Intervals en la sesión.';try{applyStrengthRx(c);saveState()}catch(x){}rerender(c);horaEvt()}}
  else if(a==='completa'){let k=null;if(commit(c,()=>!!(k=completar(c,el.dataset.id)),'')){ui.msg='Sesión completa restaurada. Si cambiaste el evento en Intervals, devuélvelo a '+k.de+' min'+(k.bici?' y la bici a las '+k.bici[0]:'')+'.';try{applyStrengthRx(c);saveState()}catch(x){}rerender(c);horaEvt()}}
  else if(a==='undo'){limpiaUndo(c);const antes=claves48(c),p=ui.undo.pop();if(p){const nc=()=>c.weeks.reduce((t,w)=>t+w.days.reduce((u,d)=>u+listOf(d).filter(s=>s.corta).length,0),0),n0=nc(),o=JSON.parse(p),ent=o._ent;c.weeks=o.weeks;setTimeout(horaEvt,0);const vp=vueltaDe(c,o);
   if(ent){delete o._ent;delete o._par;Object.keys(c).forEach(k=>{delete c[k]});Object.assign(c,o);state.originalCycle=ent.oc;state.replanHistory=ent.rh}
   syncSettings(c);ui.msg=(ent?ent.que+' deshecha.':'Cambio deshecho.')+vp+(nc()!==n0?' Revisa el evento en Intervals si lo habías cambiado.':'');ui.armed=null;try{saveState()}catch(x){}const x48=texto48(c,null,antes);if(x48)ui.msg+=' '+x48;rerender(c);horaEvt()}}
  else if(a==='confirm'){const wi=Number(el.dataset.wi),w=c.weeks[wi];if(!w||w.hyConf)return;if(pendHoy(w.days)){ui.armed=null;ui.msg='';rerender(c);return}const cur=prep(c),wal=cur.al.filter(x=>x.wk.includes(wi)),nb=wal.filter(x=>x.sev==='negro').length;
   if(nb&&ui.armed!=='conf'+wi){ui.armed='conf'+wi;rerender(c);return}
   const R=reviewWeek(c,wi);w.hyConf={at:new Date().toISOString(),comp:R&&R.comp!=null?Math.round(R.comp*100):null,verdict:R?R.verdict:'none',done:R?R.rows.filter(r=>r.done).length:0,planned:R?R.rows.length:0,rows:R?R.rows.map(r=>({d:r.date,t:r.type,k:r.rank,ok:r.done?1:0})):[],alerts:wal.map(x=>({sev:x.sev,title:x.title}))};
   ui.undo=[];ui.armed=null;ui.msg='Semana confirmada y bloqueada.';try{saveState()}catch(x){}rerender(c);refreshBell()}
  else if(a==='reopen'){const wi=Number(el.dataset.wi),w=c.weeks[wi];if(!w||!w.hyConf)return;if(ui.armed!=='reopen'+wi){ui.armed='reopen'+wi;rerender(c);return}
   delete w.hyConf;ui.undo=[];ui.armed=null;ui.msg='Semana reabierta. Vuelve a confirmarla cuando termines.';try{saveState()}catch(x){}rerender(c);refreshBell()}
  else if(a==='rvApply'||a==='rvNo'||a==='rvBack'){
   const wi=Number(el.dataset.wi),key=el.dataset.key,w=c.weeks[wi];if(!w||!key)return;
   if(a==='rvBack'){commit(c,()=>{if(w.hyRv)delete w.hyRv[key];return true},'Sugerencia reabierta.');rerender(c);return}
   const R=el.dataset.cur?{rv:weeklyReview(c)}:reviewWeek(c,wi),it=R&&R.rv&&R.rv.wi===wi&&R.rv.items.find(x=>x.key===key&&x.act);
   if(!it){ui.msg='Esa sugerencia ya no aplica: los datos han cambiado.';rerender(c);return}
   if(a==='rvNo'){commit(c,()=>{(w.hyRv=w.hyRv||{})[key]={s:'no',t:it.text};return true},'Sugerencia descartada.');rerender(c);return}
   let out=null;const snap=JSON.stringify(c);
   const ok=commit(c,()=>{try{out=doReviewAct(c,wi,it)}catch(x){console.error(x);out={ok:false,msg:'Error al aplicar la sugerencia.'}}return out.ok},'');
   if(!ok){const o=JSON.parse(snap);Object.keys(c).forEach(k=>{delete c[k]});Object.assign(c,o)}
   ui.msg=ok?'Sugerencia aplicada. '+escP(out.note||''):escP((out&&out.msg)||'No se ha podido aplicar la sugerencia.');rerender(c)}
  else if(a==='ppApply'||a==='ppNo'||a==='ppBack'){ppClick(c,el,a)}
  else if(a==='view'){ui.view=el.dataset.v==='avail'?'avail':'plan';ui.msg='';rerender(c)}
  else if(a==='shift'){const dt=el.dataset.date;if(setAvail(c,dt,{code:el.dataset.v},'Turno del '+dl(dt)+' cambiado. Las sesiones no se han movido: revisa las alertas.'))rerender(c)}
  else if(a==='hours'){const dt=el.dataset.date,d0=dayOfRealC(c,dt);if(d0&&setAvail(c,dt,{hours:(Number(d0.availability)||0)+Number(el.dataset.d)},''))rerender(c)}
  else if(a==='horaIv'){if(commit(c,()=>setHora(c,el.dataset.id,el.dataset.h),'Hora fijada a las '+escP(el.dataset.h)+' (la de Intervals).')){rerender(c);horaEvt()}}
  else if(a==='horaAuto'){if(commit(c,()=>setHora(c,el.dataset.id,''),'Hora automática: vuelve al valor por defecto del día.')){rerender(c);horaEvt()}}
  else if(a==='resetwk'){const wi=Number(el.dataset.wi);if(ui.armed!=='reset'+wi){ui.armed='reset'+wi;rerender(c);return}const antes=claves48(c);let mal='';if(!commit(c,()=>{mal=resetWeek(c,wi);return !mal},'Semana vuelta a la propuesta del motor.')){ui.msg=mal;ui.armed=null}else{const x48=texto48(c,null,antes);if(x48)ui.msg+=' '+x48}rerender(c)}
 }
 /* ---------- v154 · Preparación diaria, entrega 2: propuestas con Aplicar / Descartar ----------
    Convierte la línea de Inicio (v153, solo lectura) en una propuesta sobre la sesión afectada. El estado lo da AFFPREP.readiness (el mismo que ve el usuario en Inicio);
    Desde la v159 latestReadiness() (makeCycle, replan, adelantoAviso, revisión semanal) toma el mismo estado de AFFPREP. Nada se cambia solo: cada propuesta modifica únicamente el ciclo web y solo si se aplica; se puede deshacer.
    La web NUNCA escribe en Intervals: tras aplicar, se indica qué evento cambiar y se hace desde el chat si el usuario lo pide.
    Salvaguardas: nunca semanas confirmadas ni días pasados; solo la sesión afectada (o, en la propuesta semanal, lo que queda de la semana); una sesión ya ajustada (hyAdj) no se vuelve a ajustar;
    una sesión no hecha no se compensa después. Constantes PROVISIONALES (ajustables aquí). */
 const PPC={recFondo:.20,comprFondo:.60,z1Corto:.50,recZ2Sem:.25,descargaParcial:.60,semAviso:3,semSeguidos:2,agudaMax:1.30,minFondoH:.5};
 const PPZ={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
 const ppOn=()=>!!(window.AFFPREP&&typeof AFFPREP.readiness==='function'&&typeof AFFPREP.tipoSesion==='function'&&AFFPREP.encajeTabla);
 const ppQ=h=>Math.round(h*4)/4;
 function ppTipo(s){ // sesión del ciclo → tipo (el mismo clasificador que la línea de Inicio)
  if(!s)return null;if(s.priority==='fuerza')return AFFPREP.tipoSesion({kind:'fuerza'});
  const bl=(Array.isArray(s.steps)?s.steps:[]).map(x=>{const z=String(x.zone||'').match(/Z[1-7]/g);if(!z||!(Number(x.min)>0))return null;const p=(PPZ[+z[0][1]]+PPZ[+z[z.length-1][1]])/2;return{s:Number(x.min)*60,p1:p,p2:p}}).filter(Boolean);
  return AFFPREP.tipoSesion({kind:'bici',name:s.type,s:(Number(s.hours)||0)*3600,blocks:bl.length?bl:null,p:{iff:null}})}
 function ppToday(c,t){for(let wi=0;wi<c.weeks.length;wi++){const w=c.weeks[wi],d=w.days.find(x=>x.date===t);if(d)return{w,wi,d}}return null}
 function ppDone(t,s){try{const A=(typeof UP!=='undefined'&&UP.cal&&Array.isArray(UP.cal.act))?UP.cal.act:[],f=s.priority==='fuerza'?'fuerza':'bici';return A.some(a=>a&&a.d===t&&String(a.ty||'bici').toLowerCase()===f&&(Number(a.s)||0)>=900)}catch(e){return false}}
 function ppAguda(){try{const pf=trainingLoadProfile();return pf.trustworthy&&pf.last7.coverage>=.8&&pf.last7.tss>0&&pf.recent.weeklyTss>0?pf.last7.tss/pf.recent.weeklyTss:null}catch(e){return null}}
 function ppMoveAlt(c,loc,s,adv){ // aplazar un día: solo causa transitoria, día siguiente libre y no tras noche, una sola vez por sesión
  if(!adv.length||!adv.every(k=>k==='sleep'||k==='tsb'))return null;
  if(adv.includes('sleep')&&!loc.d.postNight)return null;
  if(s.hyFrom||loc.w.hyConf)return null;
  const nd=loc.w.days[loc.w.days.indexOf(loc.d)+1];if(!nd||nd.eventInfo||nd.postNight||(nochesDe(c).get(nd.date)||{}).entre||listOf(nd).length)return null;
  if(!(Number(nd.availability)>=Number(s.hours)))return null;
  let nota='';
  try{const cur=prep(c),m0=clone(cur.mdl);if(!doMove(m0,s.hyId,nd.date))return null;const p=preview(cur.mdl,x=>doMove(x,s.hyId,nd.date));if(p.sev==='rojo'||p.sev==='negro')return null;
    const v=eval48(cur.mdl,locate(cur.mdl,s.hyId).s,nd.date);if(v&&v.nivel==='aviso')return null;if(v)nota=' '+nota48(Object.assign(v,{type:s.type}))}catch(e){return null}
  return{key:null,label:'Aplazar a mañana',title:'Aplazar «'+s.type+'» al '+dl(nd.date),act:{k:'move',id:s.hyId,to:nd.date,from:loc.d.date,ty:s.type},text:'Aplazar «'+s.type+'» al '+dl(nd.date)+' (la causa es transitoria y mañana está libre).'+nota}}
 /* Construye las propuestas de hoy (diarias y de semana). No modifica nada. */
 function ppBuild(c,t){
  const B={t,R:null,items:[],loc:null};
  if(!ppOn()||!c||!Array.isArray(c.weeks))return B;
  const loc=ppToday(c,t);if(!loc)return B;B.loc=loc;
  try{prep(c)}catch(e){return B} // asigna los hyId que falten (como al pintar la semana)
  let R;try{R=AFFPREP.readiness(t)}catch(e){return B}
  B.R=R;const est=R.estado;if(est!=='precaucion'&&est!=='comprometida')return B;
  if(loc.w.hyConf||loc.d.eventInfo)return B;
  const adv=(R.senales||[]).filter(x=>x.adversa).map(x=>x.key),mot=(R.motivos||[]).join(' y ');
  const tab=AFFPREP.encajeTabla[est]||{};
  listOf(loc.d).forEach(s=>{
   if(s.hyAdj||s.paron||!s.hyId||ppDone(t,s))return;
   const tipo=ppTipo(s),ac=tab[tipo],kind=kindOf(s),h=Number(s.hours),key='pd|'+t+'|'+s.hyId,ty=s.type;
   let it=null;
   if(s.corta&&(ac==='reducir'||ac==='recortar'))return;
   if(ac==='reducir'){ // precaución + calidad: quitar el último bloque, misma intensidad
    const sp=s.intervalSpec,sets=sp?Number(sp.sets):0;
    if(kind==='calidad'&&sets>=2){const nh=Math.max(.25,ppQ(h-((Number(sp.workMin)||0)+(Number(sp.recoveryMin)||0))/60));
     it={key,title:'Quitar el último bloque de «'+ty+'»',text:'Mantén la intensidad con un bloque menos ('+sets+' → '+(sets-1)+' series; '+fn(h)+' → '+fn(nh)+' h).',act:{k:'drop',id:s.hyId}}}
    else it={key:null,title:'«'+ty+'»',text:'Esta calidad no tiene un bloque que quitar de forma limpia: decide por sensaciones y, si dudas, cámbiala por Z2 suave.'}}
   else if(ac==='recortar'){ // precaución + fondo: ≈20 %
    const nh=Math.max(PPC.minFondoH,ppQ(h*(1-PPC.recFondo)));
    if(nh<h)it={key,title:'Recortar «'+ty+'» ≈ '+Math.round(PPC.recFondo*100)+' %',text:'Duración '+fn(h)+' → '+fn(nh)+' h, misma intensidad (Z2).',act:{k:'cut',id:s.hyId,f:nh/h}}}
   else if(ac==='sustituir'){
    if(kind==='calidad')it={key,title:'Cambiar «'+ty+'» por Z2 suave',text:'Misma duración ('+fn(h)+' h), sin intervalos ni búsqueda de carga.',act:{k:'ease',id:s.hyId,ty,date:t}};
    else{const nh=Math.max(PPC.minFondoH,ppQ(h*(tipo==='fondo'?PPC.comprFondo:1)));
     it={key,title:'Cambiar «'+ty+'» por Z2 suave'+(tipo==='fondo'?' más corta':''),text:'Z2 suave de '+fn(Math.min(nh,h))+' h'+(tipo==='fondo'?' (de '+fn(h)+' h)':'')+', sin esfuerzos.',act:{k:'soft',id:s.hyId,zone:'Z2',f:Math.min(nh,h)/h}}}}
   else if(ac==='suave'){
    if(tipo==='fuerza')it={key,title:'Descanso en lugar de «'+ty+'»',text:'Hoy no hagas la fuerza; no se recupera después.',act:{k:'rest',id:s.hyId}};
    else{const nh=Math.max(.25,ppQ(h*PPC.z1Corto));
     it={key,title:'Rodaje Z1 corto en lugar de «'+ty+'»',text:'Rodaje regenerativo de '+fn(Math.min(nh,h))+' h (de '+fn(h)+' h).',act:{k:'soft',id:s.hyId,zone:'Z1',f:Math.min(nh,h)/h},alts:[{label:'Descanso',title:'Descanso en lugar de «'+ty+'»',act:{k:'rest',id:s.hyId},text:'Descanso en lugar de «'+ty+'».'}]}}}
   if(!it)return;
   if(it.act&&ac!=='vigilar'){const mv=ppMoveAlt(c,loc,s,adv);if(mv){it.alts=(it.alts||[]).concat([mv])}}
   if(it.act)it.alts=(it.alts||[]);
   it.scope='dia';it.mot=mot;B.items.push(it)});
  /* semana: 3 de los últimos 7 días con aviso, o 2 seguidos comprometidos (hoy debe seguir con aviso) */
  try{
   const hist=[];for(let k=6;k>=0;k--){const r=AFFPREP.readiness(plus(t,-k));hist.push(r.estado)}
   const con=hist.filter(x=>x==='precaucion'||x==='comprometida').length;let seg=false;for(let i=1;i<hist.length;i++)if(hist[i]==='comprometida'&&hist[i-1]==='comprometida')seg=true;
   if(con>=PPC.semAviso||seg){
    const mot2=con+' de los últimos 7 días con aviso'+(seg?' y dos seguidos con recuperación comprometida':'');
    const from=plus(t,1),tw=loc.w,sem=[];
    const S=sessionsOf(tw,from,['volumen']),tot=S.reduce((a,x)=>a+Number(x.s.hours),0);
    if(tot>=1)sem.push({key:'pw|'+t+'|trim',title:'Recortar el Z2 que queda de la semana ≈ '+Math.round(PPC.recZ2Sem*100)+' %',text:'Quedan '+fn(tot)+' h de Z2 sin hacer ('+S.length+' sesión'+(S.length>1?'es':'')+'); se recortan ≈ '+fn(tot*PPC.recZ2Sem)+' h repartidas (tope 50 %).',act:{k:'trim',wi:loc.wi,cut:tot*PPC.recZ2Sem,from}});
    let nx=null;for(const w2 of c.weeks){if(w2.hyConf)continue;for(const d2 of w2.days){if(d2.date<=t||d2.eventInfo)continue;const q=listOf(d2).find(x=>kindOf(x)==='calidad'&&!x.hyAdj&&!x.paron);if(q){nx={s:q,d:d2};break}}if(nx)break}
    if(nx)sem.push({key:'pw|'+t+'|ease',title:'Cambiar la próxima calidad por Z2 suave',text:'«'+nx.s.type+'» del '+dl(nx.d.date)+' pasa a Z2 suave de la misma duración.',act:{k:'ease',id:nx.s.hyId,ty:nx.s.type,date:nx.d.date}});
    const ag=ppAguda(),wi=loc.wi,w=loc.w;
    if(wi<=2&&!w.deload&&!w.hyConf&&!ADEL_FASES.includes(w.phase)&&!w.days.some(d=>d.eventInfo)&&ag!=null&&ag>PPC.agudaMax&&hist[6]==='comprometida'&&hist[5]==='comprometida'){
     const D=sessionsOf(w,from,['volumen','fondo','calidad','calidad2']);
     if(D.length)sem.push({key:'pw|'+t+'|deload',confirm:true,title:'Adelantar la descarga (parcial)',text:'Carga de 7 días al '+Math.round(ag*100)+' % de tu media de 28 días y dos días seguidos comprometido. Lo que queda de la semana: volumen y fondo al '+Math.round(PPC.descargaParcial*100)+' %, calidad a Z2 suave, fuerza igual. No reordena el ciclo: la semana 4 sigue prevista.',act:{k:'deload',wi,from,f:PPC.descargaParcial}})}
    sem.forEach(x=>{x.scope='sem';x.mot=mot2;B.items.push(x)})}
  }catch(e){console.error('Propuesta semanal',e)}
  return B}
 /* Aplica una propuesta sobre el ciclo. Reutiliza los actos de la revisión (ease, move, trim) y añade los nuevos. Devuelve {ok,msg,note}. */
 function doPpAct(c,wi,act,key){
  const t=localISO(),fail=m=>({ok:false,msg:m}),W=c.weeks[wi];if(!W)return fail('La semana ya no existe.');if(W.hyConf)return fail('La semana está confirmada y bloqueada.');
  const via=()=>{const out=doReviewAct(c,wi,{act,key,text:''});if(W.hyRv&&W.hyRv[key])delete W.hyRv[key];return out};
  if(act.k==='ease'||act.k==='move'||act.k==='trim'){
   if(act.k==='ease'){const L=findReal(c,act.id);if(L&&L.s.hyAdj)return fail('Esa sesión ya se ajustó: no se vuelve a ajustar.')}
   return via()}
  const L=act.id?findReal(c,act.id):null;
  if(act.k==='drop'){
   if(!L)return fail('La sesión ya no está en el ciclo.');if(L.d.date<t)return fail('Esa sesión ya ha pasado.');if(L.s.hyAdj)return fail('Esa sesión ya se ajustó.');
   const x=L.s,sp=x.intervalSpec;if(x.corta)return fail('Esa sesión ya es una versión corta.');if(kindOf(x)!=='calidad'||!sp||!(Number(sp.sets)>=2))return fail('La sesión ya no tiene un bloque que quitar.');
   const oh=Number(x.hours),ot=Number(x.estimatedTss)||0,t0=tssFromSteps(x.steps),old=sp.sets,nh=Math.max(.25,ppQ(oh-((Number(sp.workMin)||0)+(Number(sp.recoveryMin)||0))/60));
   x.intervalSpec=Object.assign({},sp,{sets:old-1});x.hours=nh;
   try{x.steps=buildSessionSteps(x,L.w.phase||'general');const t1=tssFromSteps(x.steps);x.estimatedTss=t0>0&&t1>0?Math.round(ot*t1/t0*10)/10:(t1>0?t1:ot)}catch(e){x.estimatedTss=oh>0?Math.round(ot*nh/oh*10)/10:ot}
   x.objective=String(x.objective||'')+' Ajustada por recuperación (preparación diaria): un bloque menos, misma intensidad.';x.hyAdj=1;recalcWeek(L.w);
   return{ok:true,note:'Intervals: edita el evento «'+x.type+'» del '+dl(L.d.date)+': '+old+' → '+(old-1)+' series y duración '+fn(oh)+' → '+fn(nh)+' h.'}}
  if(act.k==='cut'){
   if(!L)return fail('La sesión ya no está en el ciclo.');if(L.d.date<t)return fail('Esa sesión ya ha pasado.');if(L.s.hyAdj)return fail('Esa sesión ya se ajustó.');
   if(L.s.corta)return fail('Esa sesión ya es una versión corta.');const o=Number(L.s.hours),n=Math.max(PPC.minFondoH,ppQ(o*act.f));if(!(n<o))return fail('El recorte sería inferior a 15 min.');
   setHours(L.s,L.w,n);L.s.hyAdj=1;recalcWeek(L.w);
   return{ok:true,note:'Intervals: edita la duración del evento «'+L.s.type+'» del '+dl(L.d.date)+': '+fn(o)+' → '+fn(Number(L.s.hours))+' h.'}}
  if(act.k==='soft'){
   if(!L)return fail('La sesión ya no está en el ciclo.');if(L.d.date<t)return fail('Esa sesión ya ha pasado.');if(L.s.hyAdj)return fail('Esa sesión ya se ajustó.');
   const r=ppSoft(c,L,act.zone,act.f);if(!r)return fail('No se ha podido sustituir la sesión.');recalcWeek(L.w);
   return{ok:true,note:'Intervals: cambia el evento «'+r.ty+'» del '+dl(L.d.date)+' por «'+r.n.type+'» de '+fn(r.n.hours)+' h.'}}
  if(act.k==='rest'){
   if(!L)return fail('La sesión ya no está en el ciclo.');if(L.d.date<t)return fail('Esa sesión ya ha pasado.');
   const ty=L.s.type,dt=L.d.date;if(!discard(c,act.id))return fail('No se ha podido descartar la sesión.');recalcWeek(L.w);
   return{ok:true,note:'Intervals: borra el evento «'+ty+'» del '+dl(dt)+' (descanso). Cuenta como no hecha y no se compensa.'}}
  if(act.k==='deload'){
   const tw=W;if(act.wi!==wi)return fail('La semana indicada no coincide.');
   const S=sessionsOf(tw,act.from,['volumen','fondo','calidad','calidad2']);if(!S.length)return fail('No quedan sesiones por ajustar en esta semana.');
   const lines=[];
   S.forEach(x=>{const s=x.s,id=s.hyId,o=Number(s.hours),ty=s.type,dt=x.d.date;if(s.hyAdj)return;
    if(kindOf(s)==='calidad'){if(subst(c,id)){lines.push(ty+' '+dl(dt)+' → Z2 suave '+fn(o)+' h')}}
    else{const n=Math.max(.25,ppQ(o*act.f));if(n<o){setHours(s,tw,n);s.hyAdj=1;lines.push(ty+' '+dl(dt)+': '+fn(o)+' → '+fn(Number(s.hours))+' h')}}});
   if(!lines.length)return fail('El ajuste sería inferior a 15 min por sesión: no se aplica.');
   recalcWeek(tw);return{ok:true,note:'Intervals: edita estos eventos ('+tw.name+'): '+lines.join(' · ')+'.'}}
  return fail('Tipo de propuesta desconocido.')}
 function ppSoft(c,L,zone,f){ // sustituye por un rodaje suave (Z2) o regenerativo (Z1) de duración reducida; la original se guarda en «Descartadas» (restaurable)
  const o=Number(L.s.hours),h=Math.max(.25,ppQ(o*f)),z1=zone==='Z1',ty=L.s.type;
  const n={type:z1?'Rodaje regenerativo Z1':'Resistencia Z2 suave',hours:Math.min(h,o),zone:z1?'Z1–Z2':'Z2',objective:(z1?'Rodaje muy suave de recuperación':'Sesión aeróbica suave')+' que sustituye a «'+ty+'» por recuperación comprometida (preparación diaria). Sin intervalos ni búsqueda de carga.',priority:'volumen',estimatedTss:0,hyId:nid(),hyAdj:1};
  try{n.steps=buildSessionSteps(n,L.w.phase);n.estimatedTss=itemTss(n,L.w.phase)}catch(e){n.steps=[];n.estimatedTss=Math.round(n.hours*(z1?.5:.65)*(z1?.5:.65)*100)}
  setDay(L.d,listOf(L.d).map(x=>x===L.s?n:x));(L.w.hyDisc=L.w.hyDisc||[]).push({s:L.s,from:L.s.hyFrom||L.d.date,at:L.d.date,why:'sustituida',subId:n.hyId});delete L.s.hyFrom;return{n,ty}}
 const PPMOT={precaucion:'Precaución',comprometida:'Recuperación comprometida'};
 function ppCardHtml(c){
  try{
   if(!ppOn()||!c||!Array.isArray(c.weeks))return '';
   const t=localISO(),B=ppBuild(c,t);if(!B.loc)return '';
   const w=B.loc.w,st=w.hyPp||{},hec=Object.keys(st).filter(k=>k.split('|')[1]===t),pend=B.items.filter(x=>!x.key||!st[x.key]);
   if(!pend.some(x=>x.act||x.key===null)&&!hec.length)return '';
   const bt=(a,txt,key,cls,alt)=>'<button type="button" class="hp-btn sm'+(cls?' '+cls:'')+'" data-hy="'+a+'" data-key="'+escP(key)+'"'+(alt!=null?' data-alt="'+alt+'"':'')+'>'+txt+'</button>';
   const est=B.R&&PPMOT[B.R.estado];
   let h='<div class="card" id="hyPp" style="margin-bottom:12px;border:1px solid var(--coral)"><div class="hp-cb"><h3>Preparación de hoy'+(est?' · '+est:'')+'</h3>'+(B.R&&B.R.motivos&&B.R.motivos.length?'<p class="hp-note">'+escP(B.R.motivos.join(' · '))+'. Nada se cambia solo: cada propuesta modifica el ciclo únicamente si la aplicas, se puede deshacer y Intervals no se toca desde la web.</p>':'<p class="hp-note">Nada se cambia solo.</p>');
   hec.forEach(k=>{const v=st[k];h+='<div class="hp-msg"><span class="hp-pill'+(v.s==='ok'?' sev-ok':'')+'">'+(v.s==='ok'?'✓ Aplicada':'✗ Descartada')+'</span> '+escP(v.t||'')+(v.s==='ok'&&v.note?'<div class="hp-note" style="margin-top:6px">'+escP(v.note)+'</div>':'')+(v.s==='no'?'<div class="hp-row" style="margin-top:6px">'+bt('ppBack','Reconsiderar',k)+'</div>':'')+'</div>'});
   let ult=null;
   pend.forEach(x=>{
    if(x.scope==='sem'&&ult!=='sem')h+='<h3 style="margin-top:6px">Semana · '+escP(x.mot)+'</h3>';ult=x.scope;
    if(!x.key){h+='<div class="hp-msg"><b>'+escP(x.title)+'</b><br>'+escP(x.text)+'</div>';return}
    const arm=ui.armed==='pp'+x.key;
    h+='<div class="hp-msg"><b>'+escP(x.title)+'</b><br>'+escP(x.text)+(x.scope==='dia'&&x.mot?'<div class="hp-note" style="margin-top:4px">Motivo: '+escP(x.mot)+'.</div>':'')+'<div class="hp-row" style="margin-top:8px">'+bt('ppApply',arm?'Pulsa otra vez para confirmar':'Aplicar',x.key,'pri'+(arm?' armed':''))+(x.alts||[]).map((al,i)=>bt('ppApply',escP(al.label),x.key,'',i)).join('')+bt('ppNo','Descartar',x.key)+'</div></div>'});
   return h+'</div></div>'
  }catch(e){console.error('Preparación de hoy',e);return ''}}
 function ppClick(c,el,a){
  const t=localISO(),loc=ppToday(c,t);if(!loc)return;const w=loc.w,key=el.dataset.key;if(!key)return;
  if(a==='ppBack'){commit(c,()=>{if(w.hyPp)delete w.hyPp[key];return true},'Propuesta reabierta.');rerender(c);return}
  const B=ppBuild(c,t),it=B.items.find(x=>x.key===key&&x.act);
  if(!it){ui.msg='Esa propuesta ya no aplica: los datos han cambiado.';rerender(c);return}
  if(a==='ppNo'){commit(c,()=>{(w.hyPp=w.hyPp||{})[key]={s:'no',t:it.title};return true},'Propuesta descartada. El plan no se ha modificado.');rerender(c);return}
  const alt=el.dataset.alt!==undefined&&el.dataset.alt!==''?(it.alts||[])[Number(el.dataset.alt)]:null;
  if(el.dataset.alt!==undefined&&el.dataset.alt!==''&&!alt){ui.msg='Esa alternativa ya no aplica.';rerender(c);return}
  const ch=alt||it;
  if(it.confirm&&ui.armed!=='pp'+key){ui.armed='pp'+key;rerender(c);return} // doble confirmación (descarga adelantada)
  let out=null;const snap=JSON.stringify(c);
  const ok=commit(c,()=>{try{out=doPpAct(c,loc.wi,ch.act,key)}catch(x){console.error(x);out={ok:false,msg:'Error al aplicar la propuesta.'}}if(out.ok)(w.hyPp=w.hyPp||{})[key]={s:'ok',t:ch.title||it.title,note:out.note};return out.ok},'');
  if(!ok){const o=JSON.parse(snap);Object.keys(c).forEach(k=>{delete c[k]});Object.assign(c,o)}
  ui.msg=ok?'Propuesta aplicada. '+escP(out.note||''):escP((out&&out.msg)||'No se ha podido aplicar la propuesta.');rerender(c)}
 if(!window.__hyBound){window.__hyBound=true;document.addEventListener('click',onClick);
  document.addEventListener('input',e=>{const el=e.target,c=state.generated;if(!c||!el||el.id!=='crNum'||!ui.sheet)return;ui.sheet.min=Number(el.value)||0;document.querySelectorAll('#hySheet .cr-chip').forEach(b=>b.classList.toggle('pri',Number(b.dataset.v)===ui.sheet.min));const p=document.getElementById('crPrev');if(p)p.innerHTML=cortaPrev(c,ui.sheet.id)});
  document.addEventListener('change',e=>{const el=e.target,c=state.generated;if(!c||!el||!el.id)return;
   if(el.id==='hyHrs'){if(setAvail(c,el.dataset.date,{hours:Number(el.value)||0},''))rerender(c)}
   else if(el.id.indexOf('hyHr_')===0){const ok=commit(c,()=>setHora(c,el.dataset.id,el.value),'Hora de la sesión fijada a las '+escP(el.value)+'.');if(!ok)ui.msg='No se puede cambiar la hora: la sesión es de un día pasado, la semana está confirmada o el valor no es válido.';rerender(c);if(ok)horaEvt()}
   else if(el.id==='hyHol'){if(setAvail(c,el.dataset.date,{holiday:el.checked},el.checked?'Día marcado como festivo.':'Festivo quitado.'))rerender(c)}})}
 if(!window.__hyRegBound){window.__hyRegBound=true;let tm=0;document.addEventListener('aff-turnos',()=>{clearTimeout(tm);tm=setTimeout(()=>{try{const c=state.generated;if(c)syncCycle(c,true);const el=document.querySelector('#plForm .hw');if(el&&el.offsetParent!==null&&cpRedraw)cpRedraw()}catch(e){console.error(e)}},400)})}
 return{foto,fotoEnt,nivel48,textoNota48,resumen48,auditoria48,recalc:recalcWeek,parts,chartHtml,css,dia:i=>dsAt(i),saveDS,abrirTurnos:openSet,cambiosSemana:(c,wi)=>{const w=c.weeks[wi];return !!w&&((w.days||[]).some(d=>listOf(d).some(s=>vuelve(d,s,localISO()))))},pullReg:()=>ensureDS(),missing:()=>(ensureDS(),missingN()),syncCycle,hookBell,refreshBell,reviewWeek,rvSug:(c,rv)=>{try{return rv&&c.weeks[rv.wi]?rvSugHtml(c,c.weeks[rv.wi],rv.wi,{rv},!rv.closed):''}catch(e){console.error(e);return ''}},bellNotes,prep,changes,build,audit,preview,propose,doMove,doSwap,apply,discard,subst,restore,resetWeek,rankOf,kindOf,nameOf,ui,locate,dayOf,isLocked,ppCard:ppCardHtml,ppBuild,ppAct:doPpAct,ppTipo,cortaCalc,acortar,completar,ppCfg:PPC,focusDay:d=>{ui.sel=d},setHora,visAct,visInfo,rerender}
})();

HY.hookBell();setTimeout(HY.refreshBell,0);
function renderCycle(c){
 const root=$p('cpOutput');if(!root)return;
 let parHtml='';if(window.AFFPARON)try{if(AFFPARON.auto(c))try{HY.ui.msg='Se ha aplicado a este ciclo la vuelta que aceptaste.'}catch(e){}parHtml=AFFPARON.plan(c)}catch(e){console.error('Vuelta tras parón',e)} /* v226 */
 try{applyStrengthRx(c)}catch(e){console.error('Prescripción de fuerza',e)}
 // Migración transparente de borradores anteriores: añade el detalle de sesión sin borrar ni recalcular el plan.
 (c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>{if(d.session?.priority==='event'){d.session.steps=[];d.secondarySession=null;}else if(d.session&&Number(d.session.hours)>0&&!Array.isArray(d.session.steps))d.session.steps=buildSessionSteps(d.session,w.phase);if(d.secondarySession?.priority==='event')d.secondarySession=null;else if(d.secondarySession&&Number(d.secondarySession.hours)>0&&!Array.isArray(d.secondarySession.steps))d.secondarySession.steps=buildSessionSteps(d.secondarySession,w.phase)}));
 (c.weeks||[]).forEach(w=>{(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(x=>pasosVacios(x,w.phase)));if((w.hyDisc||[]).length)HY.recalc(w)}); /* v289 */
 const ready=c.readiness,p=c.profile,r=p.recent,prev=p.previous;
 const coherence=cycleCoherence(c);
 const coherenceRows=coherence.checks.map(x=>`<li style="margin:6px 0"><b>${x.level==='block'?'Revisar antes de aceptar':x.level==='warning'?'Recomendación':'Información'} · ${escP(x.title)}</b><div class="note">${escP(x.detail)}</div></li>`).join('');
 const coherenceCard=cpDetails('cpDetAud','Auditoría del plan',cpTile3([{lab:'Incompatibilidades',val:coherence.blocks,col:'var(--coral)',frac:coherence.blocks?1:0},{lab:'Recomendaciones',val:coherence.warnings,col:'var(--gold)',frac:coherence.warnings?1:0},{lab:'Notas',val:coherence.info,col:'var(--emerald-light)',frac:coherence.info?1:0}],'8px 0 4px'),`<p class="note">Comprobación automática del borrador. No modifica sesiones ni fuerza ajustes de carga.</p>${coherence.checks.length?`<ul style="padding-left:20px;margin-top:10px">${coherenceRows}</ul>`:'<p class="note">Sin conflictos detectados en competición, disponibilidad, separación de sesiones, progresión semanal y recuperación alrededor de los objetivos.</p>'}<p class="note">Las incompatibilidades indican que debes revisar el borrador antes de trasladarlo a Intervals.icu. Las recomendaciones señalan posibles interferencias relevantes. La proximidad entre Paso/Sweet Spot y fuerza breve o Z2 complementario se considera admisible y no genera avisos; interpreta siempre la carga junto con tus sensaciones.</p>`,coherence.blocks>0);
 const trend=p.trend==null?'Sin comparación':(p.trend>0?'+':'')+fmtP(p.trend*100,0)+'%';
 const coverage=p.trustworthy?'Cobertura TSS '+fmtP(r.coverage*100,0)+'%':'TSS parcial: '+fmtP(r.coverage*100,0)+'% de actividades';
 const kpis=`<div class="kpis"><div class="kpi"><small>Referencia de partida · ${({manual:'fijada por ti','14d':'14 + 28 días',cicloPrevio:'media real del ciclo anterior',progresion:'bici del ciclo anterior con progresión',previaA:'carga previa a la puesta a punto',paron:'anterior al parón, ajustada','28d':'últimos 28 días',horas:'estimada por horas'})[c.baseSource||'28d']}</small><b>${fmtP(c.baseTss,0)} TSS/sem</b><i>${fmtP(c.baseHours,1)} h/sem · 28 días: ${fmtP(r.weeklyTss,0)} TSS/sem · ${fmtP(r.weeklyHours,1)} h/sem</i></div><div class="kpi"><small>Comparación · 56 días previos</small><b>${fmtP(prev.weeklyTss,0)} TSS/sem</b><i>${escP(c.trendLabel)} · ${trend}</i></div><div class="kpi"><small>Recuperación actual</small><b style="font-size:1rem">${escP(ready.label)}</b><i>CTL ${fmtP(ready.ctl,1)} · ATL ${fmtP(ready.atl,1)} · TSB ${fmtP(ready.tsb,1)}${ready.stale?' · datos de hace '+(ready.ageDays==null?'—':ready.ageDays)+' d':''}</i></div></div>`;
 const warning=ready.detail;
 const _rv0=weeklyReview(c),reviewCard=reviewCardHtml(_rv0,_rv0?HY.rvSug(c,_rv0)+adelantoHtml():'');
 const lim=c.limits||{flags:[],longRideCap:null,longRideSource:'',progression:'Sin datos'};
 const flags=(lim.flags||[]).map(x=>`<li>${escP(x)}</li>`).join('');
 const blkCard=nocheCardHtml(c)+dur5CardHtml(c)+q2CardHtml(c)+blkCardHtml(c);
 const limitsCard=cpDetails('cpDetLim','Controles adaptativos de carga',`<p><b>${escP(lim.progression)}</b></p>`,`<p class="note">Ajuste máximo frente a la referencia reciente: TSS ${lim.tssMaxPct>=0?'+':''}${fmtP(lim.tssMaxPct,0)}% · tiempo ${lim.hoursMaxPct>=0?'+':''}${fmtP(lim.hoursMaxPct,0)}%. La semana de descarga queda fuera de estos máximos.</p><p class="note">Límite de salida larga: ${fmtP(lim.longRideCap,1)} h · ${escP(lim.longRideSource)}.</p>${flags?`<ul class="note" style="padding-left:20px">${flags}</ul>`:'<p class="note">No se han activado alertas adicionales de calidad de datos o recuperación.</p>'}<p class="note">Estos límites son barreras de prudencia para la propuesta, no objetivos que haya que alcanzar. Los TSS de las sesiones siguen siendo estimaciones; no sustituyen los valores calculados por Intervals.icu.</p>`);
 const tc=c.transitionContext||{};
 const transitionCard=`<div class="card cpLine"><span class="cpLineK">Transición</span><div><b>${escP(tc.decision||'Continuidad no disponible')}</b><span class="cpLineN">${escP(tc.reason||'La carga y recuperación actuales siguen siendo la referencia.')}${tc.linked?' Ciclo anterior: '+dateLabel(tc.previousStart)+'–'+dateLabel(tc.previousEnd)+'.':''}</span></div></div>`;
  const _srcLbl=({manual:'fijada por ti','14d':'14 + 28 días',cicloPrevio:'media real del ciclo anterior',progresion:'bici del ciclo anterior con progresión',previaA:'carga previa a la puesta a punto',paron:'anterior al parón, ajustada','28d':'últimos 28 días',horas:'estimada por horas'})[c.baseSource||'28d'];
  const _sc=tssScaleNote();
  const _warn=[];
  if(ready.level==='caution'||ready.level==='watch')_warn.push('Recuperación: '+ready.label);
  if(!p.trustworthy)_warn.push('Cobertura de TSS incompleta ('+fmtP(r.coverage*100,0)+' %): referencia provisional por horas.');
  (lim.flags||[]).forEach(x=>{if(x!==_sc&&/^(Conviene un test de FTP|Progresión ampliada)/.test(x))_warn.push(x)});
  coherence.checks.filter(x=>x.level==='block').forEach(x=>_warn.push(x.title+': '+x.detail));
  const _pct=v=>(v>=0?'+':'')+fmtP(v,0)+' %';
  const summaryCard=`<div class="card cpSum"><div class="cpSumH"><h2>Resumen del ciclo</h2>${c.goal?`<span class="cpChip">${escP(c.goal.name)} · ${dateLabel(c.goal.date)}</span>`:''}</div><dl class="cpKV"><div><dt>Partida</dt><dd><b>${fmtP(c.baseTss,0)} TSS/sem · ${fmtP(c.baseHours,1)} h/sem</b><small>${escP(_srcLbl)} · ${escP(coverage)}</small></dd></div><div><dt>Progresión</dt><dd><b>${escP(lim.progression)}</b><small>Máx. TSS ${_pct(lim.tssMaxPct)} · tiempo ${_pct(lim.hoursMaxPct)}; la descarga queda fuera.</small></dd></div><div><dt>Salida larga</dt><dd><b>hasta ${fmtP(lim.longRideCap,1)} h</b><small>${escP(lim.longRideSource||'')}</small></dd></div>${_warn.length?`<div class="cpWarn"><dt>Avisos</dt><dd>${_warn.map(x=>`<small>${escP(x)}</small>`).join('')}</dd></div>`:''}</dl></div>`;
 const seasonCard=c.seasonContext?`<div class="card" style="margin-top:12px"><h2>Continuidad de temporada</h2><p class="note">Este ciclo utiliza las fases de la hoja de ruta. La referencia de TSS y horas se recalcula con tus actividades reales recientes; una evaluación completa puede autorizar una progresión adicional pequeña (+2%) si el cumplimiento, la cobertura de datos y la recuperación lo respaldan, o reducirla si detecta señales desfavorables. Sin evidencia suficiente, no se aumenta la carga.</p><div class="note">${c.seasonContext.weeks.map((w,i)=>`Semana ${i+1}: <b>${escP(w.label)}</b>${w.goalName?' · '+escP(w.goalName):''}`).join(' · ')}</div><p class="note">Al terminar este bloque podrás preparar el siguiente manteniendo el orden de fases y objetivos. La evaluación FASE 8 seguirá aplicando sus ajustes prudentes cuando corresponda.</p><button type="button" id="cpNextCycle" style="background:var(--hl);color:#111;border:0;border-radius:10px;padding:10px 14px;font-weight:700">Preparar siguiente ciclo · ${dateLabel(plus(c.start,28))}</button></div>`:'';
 const _wk=c.start+'|'+c.weeks.length,_td=localISO();if(cpOutKey!==_wk){cpOutKey=_wk;const f=c.weeks.findIndex(w=>w.days[0].date<=_td&&_td<=w.days[w.days.length-1].date);cpOutWk=f<0?0:f}
 cpOutWk=Math.max(0,Math.min(c.weeks.length-1,cpOutWk));
 HY.prep(c);
 const banners=`${(c.mainGoalId||'')!==effectiveMainId()?`<div class="card" style="margin-bottom:12px;border:1px solid var(--coral)"><b>Objetivo principal modificado</b><p class="note">Este borrador se generó con otro objetivo principal de temporada. Vuelve a generar el ciclo para aplicar el nuevo.</p></div>`:''}${c.replanContext?`<div class="card" style="margin-bottom:12px;border:1px solid var(--hl)"><h2 style="margin-top:0">Replanificación ${Number(c.replanRevision)||1} · desde ${dateLabel(c.replanContext.date)}</h2><p><b>${escP(c.replanContext.label)}</b></p><p class="note">${escP(c.replanContext.reason)}</p><p class="note">Sesiones modificadas: ${c.replanContext.changed} · Calidad adaptada: ${c.replanContext.changedQuality} · Fuerza reducida: ${c.replanContext.changedStrength}. Se conserva el plan original y no se alteran los días anteriores a la fecha de revisión.</p></div>`:''}`;
 const evalCard=c.evaluationContext?`<div class="card" style="margin-top:12px"><h2>Ajuste aplicado por la evaluación del ciclo anterior</h2><p><b>${escP(c.evaluationContext.label||'Ajuste prudente')}</b></p><p class="note">${escP(c.evaluationContext.reason||'')} · Factor ${fmtP(c.evaluationContext.factor*100,0)}% sobre las semanas de carga. Procede de la evaluación ${dateLabel(c.evaluationContext.cycleStart)}–${dateLabel(c.evaluationContext.cycleEnd)}.</p></div>`:'';
 const wkDet=c.weeks.map(w=>`${w.deload?`<p class="note"><b>${escP(deloadNote(c,w))}</b></p>`:''}<p class="note">${w.eventTssPending?`Semana con competición: <b>${fmtP(weekRealTss(w),0)} TSS de entrenamiento esperados</b> y ${fmtP(w.plannedHours,1)} h de entrenamiento. ${w.eventDates.length} jornada(s) de carrera reservada(s); ${weekPruebas(w).tss?`carga estimada: <b>≈ ${fmtP(weekPruebas(w).tss,0)} TSS</b>${weekPruebas(w).falta?' (falta alguna duración)':''}. Total: ≈ ${fmtP(weekRealTss(w)+weekPruebas(w).tss,0)} TSS. Al terminar mandan los reales.`:'escribe su duración en la ficha para estimar la carga.'}`:w.targetMode==='external'?'Semana de competición: no se programan entrenamientos adicionales.':`${w.targetMode==='ceiling'?'Límite máximo orientativo':'Objetivo'}: <b>${fmtP(w.targetTssReal||w.targetTss,0)} TSS</b> y <b>${fmtP(w.targetHours,1)} h</b> · ${w.targetMode==='ceiling'?'Carga propuesta':'Estimación'}: <b>${fmtP(weekRealTss(w),0)} TSS</b> y <b>${fmtP(w.plannedHours,1)} h</b>${w.targetMode==='ceiling'?` · Margen bajo el límite: ${fmtP(Math.max(0,(w.targetTssReal||w.targetTss)-weekRealTss(w)),0)} TSS / ${fmtP(Math.max(0,w.gapHours),1)} h`:` · Diferencia: ${fmtP((w.targetTssReal||w.targetTss)-weekRealTss(w),0)} TSS / ${fmtP(w.gapHours,1)} h`}`}</p>${w.strengthShortfall?`<p class="note cpWarnTxt">Fuerza: ${w.strengthPlanned} de ${w.strengthTarget} sesiones; la semana no ofrece separación suficiente para otra.</p>`:''}${w.targetMode!=='ceiling'&&w.targetMode!=='external'&&Math.abs(w.gapTss)>Math.max(30,w.targetTss*.1)?'<p class="note">La estimación de TSS se separa más de un 10% del objetivo. No se fuerza la intensidad para cuadrar la cifra: revisa la distribución de sesiones y prioriza la respuesta de recuperación.</p>':''}`);
 AFFPLAN.ciclo(root,c,cpOutWk,{banners:parHtml+banners,prep:HY.ppCard(c),review:reviewCard,adelanto:!!adelantoAviso(),pend:_rv0?(_rv0.items||[]).filter(x=>x.act&&x.key&&!(c.weeks[_rv0.wi]?.hyRv||{})[x.key]).length:0,about:summaryCard+transitionCard+evalCard+blkCard,wkDet,borrador:cpDraft?cpDraft.start:'',acciones:P=>actionsCardHtml(c,P,cpOutWk),parts:HY.parts(c,c.weeks[cpOutWk],cpOutWk)});
 blkRpe(root);
 cpFitAll(root);
 root.querySelectorAll('[data-plwk]').forEach(b=>b.addEventListener('click',()=>{const k=Math.max(0,Math.min(c.weeks.length-1,Number(b.dataset.plwk)));cpOutWk=k;const t=localISO(),w=c.weeks[k];HY.ui.sel=(w.days.find(x=>x.date===t)||w.days[0]).date;HY.ui.msg='';renderCycle(c)}));
 root.querySelectorAll('.cpDetBtn').forEach(b=>b.addEventListener('click',()=>{const el=$p(b.dataset.det);if(!el)return;const open=el.style.display==='none';el.style.display=open?'block':'none';b.textContent=open?'Ocultar detalles':'Ver detalles'}));
 root.querySelectorAll('.cpWoCopy').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const pre=$p(b.dataset.wo);if(pre)cpCopyText(pre.textContent,b,pre)}));
 root.querySelectorAll('#cpNextCycle,[data-pl="next"]').forEach(b=>b.addEventListener('click',()=>cpPreparar()));
 $p('cpPdf')?.addEventListener('click',()=>{const m=$p('cpMsg');try{try{applyStrengthRx(c)}catch(e){}const how=downloadCyclePdf(c);if(m)m.textContent=how==='share'?'PDF listo: elige dónde guardarlo o compartirlo.':'PDF generado: revisa tus descargas.'}catch(e){console.error(e);if(m)m.textContent='No se pudo generar el PDF: '+e.message}});
 $p('cpReplan')?.addEventListener('click',()=>{if(HY.changes(c)&&!window.confirm('Has movido o descartado sesiones a mano. La replanificación puede reajustar sesiones futuras; las semanas confirmadas no se tocan. ¿Continuar?'))return;try{
  const from=$p('cpReplanDate')?.value||localISO();
  if(from>plus(localISO(),1))throw new Error('La replanificación debe comenzar hoy o, como máximo, mañana.');
  if(from<c.start||from>c.end)throw new Error('La fecha elegida debe estar dentro del ciclo activo.');
  const revised=replanRemainingCycle(c,from);
  HY.fotoEnt(c,'Replanificación',{oc:state.originalCycle,rh:state.replanHistory});
  if(!state.originalCycle)state.originalCycle=JSON.parse(JSON.stringify(c));
  revised.weeks.forEach((rw,i)=>{if(c.weeks[i]&&c.weeks[i].hyConf)revised.weeks[i]=JSON.parse(JSON.stringify(c.weeks[i]))});
  state.generated=revised;
  const entry={date:from,label:revised.replanContext.label,level:revised.replanContext.level,changed:revised.replanContext.changed,changedQuality:revised.replanContext.changedQuality,changedStrength:revised.replanContext.changedStrength,acuteRatio:revised.replanContext.acuteRatio,tsb:revised.replanContext.tsb};
  state.replanHistory=(state.replanHistory||[]).concat(entry).slice(-12);saveState();renderCycle(revised);
  const msg=$p('cpReplanResult');if(msg)msg.innerHTML=`<p><b>${escP(entry.label)}</b></p><p class="note">${escP(revised.replanContext.reason)} ${entry.changed} sesiones modificadas. El plan original sigue guardado como referencia.</p>${HY.resumen48(revised)}`;
 }catch(e){const msg=$p('cpReplanResult');if(msg)msg.innerHTML=`<p class="note" style="color:var(--coral)">${escP(e.message)}</p>`}});
 $p('cpRestoreOriginal')?.addEventListener('click',()=>{if(!state.originalCycle)return;
  if(!window.confirm('Se vuelve al plan de antes de la primera replanificación. Se pierden los cambios hechos desde entonces: sesiones movidas, acortadas o canceladas y semanas confirmadas. Podrás deshacerlo hasta que recargues la web. ¿Continuar?'))return;
  HY.fotoEnt(c,'Restauración del plan original',{oc:state.originalCycle,rh:state.replanHistory});
  state.generated=JSON.parse(JSON.stringify(state.originalCycle));state.originalCycle=null;HY.ui.msg='Plan original restaurado.';saveState();renderCycle(state.generated)});
 const savedEval=evalDe(c);
 if(savedEval)renderEvaluation(savedEval);
 $p('cpEvaluate')?.addEventListener('click',()=>{const ev=cpEvaluar(c);if(ev)renderEvaluation(ev)});
 $p('cpCopy')?.addEventListener('click',async()=>{const txt=sessionCopyText(c),m=$p('cpMsg'),ta=$p('cpCopyFallback');ta.value=txt;ta.style.display='block';try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(txt);m.textContent='Planificación completa copiada. También puedes seleccionar el texto de abajo si necesitas otra copia.';ta.focus();ta.select();}else{ta.focus();ta.select();const ok=document.execCommand&&document.execCommand('copy');m.textContent=ok?'Planificación copiada.':'La copia automática no está disponible en este archivo local. Mantén pulsado el texto seleccionado y elige Copiar.';}}catch(e){try{ta.focus();ta.select();}catch(_){}m.textContent='El navegador no ha permitido la copia automática. Mantén pulsado el texto seleccionado y elige Copiar.'}});
 $p('cpClear')?.addEventListener('click',()=>{state.generated=null;state.originalCycle=null;state.replanHistory=[];HY.ui.undo=[];cpDraft=null;AFFPLAN.cerrarAcciones();saveState();cyclePlanner()});
}
function seasonPhase(date,anchors,ctx){const c=ctx||phaseCtx();const cc={...c,anchors:anchors||c.anchors};return phaseForRange(date,plus(date,6),cc)}
function seasonRoadmap(start,end){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<start)throw new Error('Revisa las fechas de inicio y fin de temporada.');
 const ctx=phaseCtx({lo:start,hi:end}),blocks=ctx.blocks,anchors=ctx.anchors,ev=getEvents().filter(e=>e[1]>=start&&e[1]<=end);
 const weekAt=(ws,we)=>{const ph=phaseForRange(ws,we,ctx);return{start:ws,end:we>end?end:we,key:ph.key,label:ph.label,reason:ph.reason,goal:ph.focusBlock,taperLight:ph.taperLight,meta:ph.meta,warnings:ph.warnings||[],extra:blocks.filter(b=>!isA(b)&&b.start<=we&&b.end>=ws)}};
 /* v208 · con un ciclo guardado, la secuencia parte de su inicio real (cada 28 días). Lo anterior se da por fechas (before), sin ciclos numerados. Sin ciclo, como antes. */
 const g0=state.generated&&/^\d{4}-\d{2}-\d{2}$/.test(state.generated.start||'')&&state.generated.start<=end&&plus(state.generated.start,27)>=start?state.generated.start:'';
 const before=[];if(g0)for(let ws=start;ws<g0&&before.length<200;ws=plus(ws,7)){const we=plus(ws,6)<g0?plus(ws,6):plus(g0,-1);before.push(weekAt(ws,we))}
 const cycles=[];let cursor=g0||start,index=1;
 while(cursor<=end&&index<=40){const cycleEnd=plus(cursor,27)>end?end:plus(cursor,27),weeks=[];
  for(let w=0;w<4;w++){const ws=plus(cursor,w*7);if(ws>end)break;weeks.push(weekAt(ws,plus(ws,6)));}
  const next=anchors.find(e=>e.start>=cursor)||anchors.find(e=>e.end>=cursor)||null;
  cycles.push({index,start:cursor,end:cycleEnd,weeks,next,partial:daysBetween(cursor,cycleEnd)<27});cursor=plus(cursor,28);index++;}
 return{events:ev,blocks,anchors,cycles,before,anchored:!!g0,noAnchors:anchors.length===0,mainId:ctx.mainId,lifecycle:anchors.map(b=>({b,lc:goalLifecycle(b),post:b.end<localISO()?postStage(b,localISO()):null})),history:getSeasonCfg().goalHistory,warnings:eventWarnings(blocks,start,end).concat(before.concat(cycles.flatMap(c=>c.weeks)).flatMap(w=>w.warnings).filter((x,i,a)=>a.indexOf(x)===i))};
}
function seasonContextFor(start){
 const cfg=getSeasonCfg(),lo=cfg.start<start?cfg.start:start,hi=plus(start,27)>cfg.end?plus(start,27):cfg.end,ctx=phaseCtx({lo,hi});
 const weeks=Array.from({length:4},(_,i)=>{const ws=plus(start,i*7),ph=phaseForRange(ws,plus(ws,6),ctx),g=ph.focusBlock;return{key:ph.key,label:ph.label,reason:ph.reason,meta:ph.meta||null,goalDate:g?.start||'',goalEnd:g?.end||'',goalName:g?.name||'',goalPriority:g?prio(g):'',goalBlock:g||null,warnings:ph.warnings||[]}});
 const next=ctx.anchors.find(e=>e.start>=start)||ctx.anchors.find(e=>e.end>=start)||null;
 return{engine:ENGINE,start,seasonStart:cfg.start,seasonEnd:cfg.end,mainId:ctx.mainId,focus:ctx.focus,weeks,blocks:ctx.blocks,goalDate:next?.start||'',goalName:next?.name||'',goalPriority:next?prio(next):''};
}
function renderSeasonRoadmap(){
 const cfg=getSeasonCfg(),start=$p('cpSeasonStart')?.value||cfg.start,end=$p('cpSeasonEnd')?.value||cfg.end;
 const target=$p('cpSeasonOutput');if(!target)return;
 try{
  const plan=seasonRoadmap(start,end),main=plan.blocks.find(b=>b.id===plan.mainId)||null;
  const goalLine=g=>g?`<div class="note" style="margin-top:5px">Objetivo A: ${escP(g.name)}${g.id===plan.mainId?' · <b>objetivo principal</b>':''}</div>${g.profile&&g.profile!=='sin-definir'?`<div class="note">Perfil: ${escP(competitionProfileLabel(g.profile))}</div>`:''}${[g.distanceKm!=null?Math.round(g.distanceKm)+' km':null,g.elevationM!=null?Math.round(g.elevationM)+' m':null,g.totalHours!=null?fmtP(g.totalHours,1)+' h':null].filter(Boolean).length?`<div class="note">${[g.distanceKm!=null?Math.round(g.distanceKm)+' km':null,g.elevationM!=null?Math.round(g.elevationM)+' m':null,g.totalHours!=null?fmtP(g.totalHours,1)+' h':null].filter(Boolean).join(' · ')}</div>`:''}`:'';
  syncGoalHistory();recordRecoveryOutcome();
  const lp=learningProfile();
  const learnCard=(lp.n<lp.min&&!lp.findings.length)?'':`<div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">Aprendizaje de ciclos anteriores</h3><p class="note">Evaluaciones completas guardadas: <b>${lp.n}</b> (mínimo ${lp.min}). Se aprende solo de evaluaciones reales ya guardadas con el botón «Evaluar»; no se inventan datos ni se modifica el historial.</p>${lp.findings.length?lp.findings.map(f=>`<p class="note">• ${escP(f.text)}</p>`).join(''):''}${lp.notes.map(x=>`<p class="note">${escP(x)}</p>`).join('')}</div>`;
  const stageLbl={recovery:'Recuperación en curso',transition:'Transición en curso',done:'Recuperación y transición completadas'};
  const confBtn=(id,act,txt)=>`<button type="button" class="cpConf" data-id="${escP(id)}" data-act="${act}" style="background:var(--soft);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 10px;margin:6px 6px 0 0">${txt}</button>`;
  const hist=Object.entries(getSeasonCfg().goalHistory||{}).sort((a,b)=>a[1].start.localeCompare(b[1].start));
  const lifecycleCard=plan.lifecycle.length||hist.length?`<div class="card" style="margin-top:10px"><h3 style="margin:0 0 6px">Objetivos de la temporada</h3>${plan.lifecycle.map(({b,lc,post})=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="cpFit" style="overflow:hidden;white-space:nowrap"><span class="cpFitIn" style="display:inline-block"><b>${escP(b.name)}</b> · ${dateLabel(b.start)}${b.end!==b.start?' – '+dateLabel(b.end):''} <span class="chip">${escP(lc.label)}</span>${b.id===plan.mainId?' <span class="chip">Objetivo principal</span>':''}</span></div>${lc.key==='preparing'||lc.key==='pending'?`<div class="note">Faltan ${lc.daysTo} días.</div>`:''}${lc.raced?`<div class="note">Competición confirmada${lc.raceSessions?': '+lc.raceSessions+' actividad(es), '+fmtP(lc.raceTss,0)+' TSS reales (Intervals.icu)':' por ti'}.</div>`:''}${lc.key==='awaiting'?`<div class="note" style="color:var(--coral)">La fecha ya pasó y no hay actividad de carrera registrada. No se da por realizada solo por la fecha.</div>${confBtn(b.id,'raced-yes','Se disputó')}${confBtn(b.id,'raced-no','No se disputó')}`:''}${post?`<div class="note" style="margin-top:4px"><b>${stageLbl[post.stage]}</b>${post.reasons.length?' · '+escP(post.reasons.join(' · ')):''}</div>${post.info.filter(x=>!/^Competición registrada/.test(x)).length?`<div class="note">${escP(post.info.filter(x=>!/^Competición registrada/.test(x)).join(' · '))}</div>`:''}${post.missing.length?`<div class="note" style="color:var(--coral)">Faltan datos: ${escP(post.missing.join('; '))}. La propuesta es prudente.</div>`:''}${post.needsConfirm==='more'?`<div class="note" style="color:var(--coral)">Han pasado 4 semanas y la recuperación sigue comprometida. ¿Necesitas otra semana?</div>`:''}${lc.key!=='notraced'&&-lc.daysTo<=POSTA.botonesHasta+10?`${confBtn(b.id,'tr-done','Transición completada')}${confBtn(b.id,'tr-more','Necesito más')}<div class="note">Vale para la semana más cercana a hoy y se aplica al preparar el ciclo.</div>`:''}`:''}</div>`).join('')}${hist.length?`<div class="note" style="margin-top:6px"><b>Historial de objetivos:</b> ${hist.map(([id,h])=>escP(h.name)+' ('+h.start+', '+(h.status==='completed'?'completado':'no disputada')+(h.main?', principal':'')+')').join(' · ')}</div>`:''}</div>`:'';
  const blkOf={};plan.blocks.forEach(b=>b.stages.forEach(s=>{blkOf[s.date+'|'+s.name]=b}));
  const use=(b,e)=>{if(!b)return'—';const p=prio(b);return p==='A'?'<b>Ancla de planificación</b>'+(b.id===plan.mainId?' · objetivo principal':''):p==='B'?'Competición adicional · sin preparación específica':'Entrenamiento competitivo · integrado en el calendario'};
  const evRows=plan.events.length?plan.events.map(e=>{const b=blkOf[e[1]+'|'+e[0]],multi=b&&b.stages.length>1;return `<tr><td style="padding:7px">${dateLabel(e[1])}</td><td style="padding:7px">${escP(e[0])}</td><td style="padding:7px">${escP(b?prio(b):(e[3]||'C'))}${multi&&String(e[3]||'')!==prio(b)?`<div class="note">etapa ${escP(e[3]||'—')} (informativa)</div>`:''}</td><td style="padding:7px">${use(b,e)}</td></tr>`}).join(''):'<tr><td colspan="4" style="padding:8px">No hay pruebas registradas dentro del periodo elegido.</td></tr>';
  const evTable=`<div id="cpEvScroll" style="overflow:auto;max-height:260px;border:1px solid var(--line);border-radius:9px"><table id="cpEvTable" style="width:100%;border-collapse:collapse;font-size:.82rem"><thead style="position:sticky;top:0;background:var(--soft)"><tr><th style="text-align:left;padding:7px">Fecha</th><th style="text-align:left;padding:7px">Prueba</th><th style="text-align:left;padding:7px">Prioridad</th><th style="text-align:left;padding:7px">Uso</th></tr></thead><tbody>${evRows}</tbody></table></div><p class="note" style="margin-top:10px"><b>A</b>: objetivos que estructuran la preparación de temporada (preparación, puesta a punto, competición y recuperación). <b>B</b>: competiciones adicionales sin preparación específica, taper ni recuperación fija; el día anterior no se programa calidad ni fondo largo. <b>C</b>: entrenamientos competitivos integrados en el calendario, sin ajustes. En competiciones de varias etapas manda la prioridad global; la de cada etapa es informativa. La carga real de B y C se contabiliza al cargar las actividades y puede adaptar los entrenamientos posteriores. Tras una A, la recuperación y la transición no tienen duración fija: se mantienen mientras tus datos reales (carga, TSB, Wellness, actividades posteriores) indiquen que las necesitas. En semanas futuras se muestra una estimación provisional que se recalcula al actualizar los datos. La transición posterior es distinta de la descarga 3:1. La transición final se sitúa en las últimas semanas antes de la fecha de fin que configures.</p>`;
  const ask=plan.lifecycle.some(({lc,post})=>lc.key==='awaiting'||(post&&post.needsConfirm));
  AFFPLAN.temporada(target,plan,{main,lifecycle:lifecycleCard,learn:learnCard,evTable,ask,prio:b=>prio(b),isA:b=>isA(b)});
  cpFitAll(target);if(typeof ResizeObserver==='function'&&!target.__cpRO){try{target.__cpRO=new ResizeObserver(()=>cpFitAll(target));target.__cpRO.observe(target)}catch(e){}}
  {const tg=$p('cpEvToggle'),wr=$p('cpEvWrap');if(tg&&wr)tg.addEventListener('click',()=>{const open=wr.style.display==='none';wr.style.display=open?'':'none';tg.textContent=open?'Ocultar pruebas':'Ver pruebas';try{window.dispatchEvent(new Event('resize'))}catch(e){}})}
  {const sc=$p('cpEvScroll'),tb=$p('cpEvTable');
  if(sc&&tb){const fit=()=>{const rows=[...tb.querySelectorAll('tbody tr')];if(rows.length<=5){sc.style.maxHeight='none';return}
    const h=tb.querySelector('thead').offsetHeight+rows.slice(0,5).reduce((q,r)=>q+r.offsetHeight,0);
    if(h>0)sc.style.maxHeight=(h+2)+'px'};
   fit();if(typeof ResizeObserver==='function')try{new ResizeObserver(fit).observe(tb)}catch(e){}}
 }
 target.querySelectorAll('.cpConf').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.id,t=localISO(),a=btn.dataset.act;if(a==='raced-yes')setGoalConfirm(id,{raced:true});else if(a==='raced-no')setGoalConfirm(id,{raced:false});else if(a==='rec-ok')setGoalConfirm(id,{recovery:{v:'recovered',at:t}});else if(a==='rec-more')setGoalConfirm(id,{recovery:{v:'extend',at:t}});else if(a==='tr-done')setGoalConfirm(id,{transition:{v:'done',at:t},recovery:null});else if(a==='tr-more')setGoalConfirm(id,{transition:{v:'more',at:t},recovery:null});renderSeasonRoadmap()}));
 }catch(e){target.innerHTML=`<p class="note" style="color:var(--coral)">${escP(e.message)}</p>`}
}
function cyclePlanner(){
 const root=$p('plannerRoot');if(!root)return;
 try{if(state.generated)HY.syncCycle(state.generated,true)}catch(e){console.error(e)}
 const cfg=getSeasonCfg(),aBlocks=planningCompetitionBlocks().filter(isA);
 if(state.goal&&!aBlocks.some(b=>b.start===state.goal)){state.goal='';saveState()}
 const eventOpts='<option value="">Automático · siguiente A de la hoja de ruta</option>'+aBlocks.filter(b=>b.end>=state.start).map(b=>`<option value="${escP(b.start)}" ${state.goal===b.start?'selected':''}>${escP(b.name)} · ${dateLabel(b.start)} · A</option>`).join('');
 const mainOpts='<option value="">Sin objetivo principal</option>'+aBlocks.map(b=>`<option value="${escP(b.id)}" ${cfg.mainGoalId===b.id?'selected':''}>${escP(b.name)} · ${dateLabel(b.start)}</option>`).join('');
 const mainStale=cfg.mainGoalId&&!effectiveMainId();
 root.innerHTML=AFFPLAN.shell({
  ajustes:`<div class="card" id="plAjustes"><div class="g2"><label>Inicio de temporada<input type="date" id="cpSeasonStart" value="${escP(cfg.start)}"></label><label>Fin de temporada<input type="date" id="cpSeasonEnd" value="${escP(cfg.end)}"></label></div><label style="display:block;margin-top:10px">Semanas de transición final (antes del fin de temporada)<input type="number" id="cpFinalWeeks" min="1" max="8" step="1" value="${escP(cfg.finalWeeks)}"></label><label style="display:block;margin-top:10px">Objetivo principal de temporada (solo competiciones A)<select id="cpMainGoal">${mainOpts}</select></label>${mainStale?'<p class="note" style="color:var(--coral)">El objetivo principal guardado ya no es una competición A (cambió su prioridad o se eliminó). No se ha sustituido automáticamente: elige otro.</p>':''}<p class="note" id="cpSeasonMsg">El objetivo principal se elige manualmente y permanece fijo hasta que lo cambies. Se utilizan las pruebas registradas en la sección Pruebas; no se modifican pruebas, sesiones ni el calendario de Intervals.icu. La configuración se guarda con tus datos.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="cpSeasonBuild" style="background:var(--hl);color:#111;border:0;border-radius:10px;padding:10px 14px;font-weight:700">Actualizar planificación de temporada</button></div><p class="note">Modelo 3:1 ajustado a carga real, recuperación y disponibilidad. En preparación específica, el perfil, las demandas, la distancia, el desnivel, la duración y el formato de la competición adaptan los intervalos, las salidas largas y su progresión. El límite de fondo parte de tu historial y aumenta gradualmente; no se fuerza una preparación de varias horas por encima de lo que has realizado. Las jornadas de competición son eventos externos: no reciben bloques de entrenamiento ni TSS estimados. Solo las competiciones A estructuran la temporada (preparación, puesta a punto y recuperación). Las B se reservan en el calendario con una protección mínima el día anterior (sin calidad ni fondo largo) y las C son entrenamiento competitivo sin ajustes; la carga real de B y C se contabiliza al cargar las actividades. Tras un turno nocturno no se programa intensidad.</p></div>`,
  form:'<div id="plForm"></div>'});
 drawForm();
 const saveSeasonDates=()=>{const s=$p('cpSeasonStart').value,e=$p('cpSeasonEnd').value,m=$p('cpSeasonMsg');if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||!/^\d{4}-\d{2}-\d{2}$/.test(e)||e<s){if(m){m.style.color='var(--coral)';m.textContent='Revisa las fechas: el fin de temporada no puede ser anterior al inicio.'}return false}if(m)m.style.color='';setSeasonCfg({start:s,end:e});return true};
 $p('cpSeasonBuild').addEventListener('click',()=>{if(saveSeasonDates())renderSeasonRoadmap()});
 $p('cpSeasonStart').addEventListener('change',()=>{if(saveSeasonDates())renderSeasonRoadmap()});
 $p('cpSeasonEnd').addEventListener('change',()=>{if(saveSeasonDates())renderSeasonRoadmap()});
 $p('cpFinalWeeks').addEventListener('change',()=>{const v=Math.max(1,Math.min(8,Math.round(Number($p('cpFinalWeeks').value)||4)));$p('cpFinalWeeks').value=v;setSeasonCfg({finalWeeks:v});renderSeasonRoadmap()});
 $p('cpMainGoal').addEventListener('change',()=>{setSeasonCfg({mainGoalId:$p('cpMainGoal').value});const m=$p('cpSeasonMsg');if(m){m.style.color='';m.textContent=$p('cpMainGoal').value?'Objetivo principal guardado. Regenera el ciclo para aplicarlo al borrador.':'Sin objetivo principal. La planificación sigue las competiciones A del calendario.'}renderSeasonRoadmap()});
 renderSeasonRoadmap();
 /* v208 · vista «Preparar»: se pinta sobre el borrador (cpDraft) si hay un ciclo guardado */
 function drawForm(){
  const box=$p('plForm');if(!box)return;
  if(window.AFFASIS&&window.AFFTURN){try{AFFASIS.pintar(box,cpApi(drawForm,aBlocks));return}catch(e){console.error('Asistente',e)}}
  box.innerHTML='<div class="hp-card"><p class="hp-note" role="alert">No se ha podido abrir «Preparar ciclo». Recarga la web.</p></div>';
 }
 cpRedraw=drawForm;
 const cur=state.generated;
 if(cur&&cur.start===state.start)renderCycle(cur);
 else AFFPLAN.sinCiclo($p('cpOutput'),cur,state.start,()=>cpPreparar());
}
/* v208 · «Preparar (siguiente) ciclo»: abre el formulario sin modificar nada. Con ciclo guardado, propone inicio + 28 días en un borrador. */
let cpRedraw=null;
function cpApi(redraw,aBlocks){
 const save=()=>{if(!cpDraft)saveState()},cur=state.generated;
 HY.pullReg();
 return{
  F:cpF,cur,borrador:!!cpDraft,fin:c=>plus(c,27),hoy:localISO(),redraw,
  salir:()=>window.cyclePlanner(),
  set(k,v){const F=cpF();if(k==='start'){F.start=v||localISO();if(F.seasonContext?.start!==F.start)F.seasonContext=null}else if(k==='tss'||k==='hours'){F.manualBase=Object.assign({tss:'',hours:''},F.manualBase,{[k]:v})}else F[k]=v;save()},
  objetivos:()=>aBlocks.filter(b=>b.end>=cpF().start).map(b=>({v:b.start,t:b.name+' · '+dateLabel(b.start)})),
  goal:()=>goalValido(cpF()),
  faseAuto(){try{return seasonContextFor(cpF().start).weeks[0].label}catch(e){return''}},
  dia:i=>HY.dia(i),guardaDias(){HY.saveDS()},faltan:()=>HY.missing(),
  abrirTurnos:i=>HY.abrirTurnos(plus(cpF().start,i)),
  eval:()=>evalDe(state.generated),
  evaluar(){return state.generated?cpEvaluar(state.generated):null},
  verEval:(ev,el)=>renderEvaluation(ev,el),
  ftp(){const n=ftpCheckNeed();let reg=[];try{reg=FREG.filter(x=>x&&x.d).slice().sort((a,b)=>String(a.d).localeCompare(String(b.d)))}catch(e){}
   const u=reg.at(-1)||null;
   const test=(Array.isArray(UP.cal?.act)?UP.cal.act:[]).filter(a=>a&&a.d&&(!u||a.d>u.d)&&/bici|bike|ride|cicl/i.test(String(a.ty||''))&&/\b(test|ftp|rampa|ramp)\b|20\s*(?:min|['’′])\s*(?:max|all)/i.test(String(a.n||''))).map(a=>a.d).sort().at(-1)||'';
   return{w:plannerFtp(),ultimo:u,antes:reg.at(-2)||null,testSin:test,aviso:n.need?n.reason:''}},
  cargaVieja(){try{const r=latestReadiness();return r.stale?staleText(r):''}catch(e){return''}},
  vista:cpVista,generar:cpGenerar
 };
}
function cpPreparar(){
 const c=state.generated;
 if(c&&!cpDraft){const nextStart=plus(c.start,28),ctx=seasonContextFor(nextStart);
  const cp=x=>x==null?x:JSON.parse(JSON.stringify(x));
  cpDraft={start:nextStart,focus:state.focus,phase:'auto',goal:ctx.goalDate||'',seasonContext:ctx,weeks:cp(state.weeks),daySettings:cp(state.daySettings),manualBase:cp(state.manualBase),...(state.dur5!==undefined?{dur5:state.dur5}:{})};}
 if(cpRedraw)cpRedraw();AFFPLAN.ver('prep');
}
/* v223 · estado que recibe el motor al generar: el mismo para «Generar» y para la vista previa */
function cpEstado(f){const cur=state.generated;return cur&&cpDraft?Object.assign({},state,cpDraft,f.start!==cur.start?{previousCycle:cur,generated:null}:{}):state}
function biciSemanas(c){return (c.weeks||[]).slice(0,3).map(w=>(w.days||[]).reduce((t,d)=>t+[d.session,d.secondarySession].reduce((q,x)=>q+(x&&Number(x.hours)>0&&!['fuerza','event','descanso'].includes(x.priority)?Number(x.hours):0),0),0))}
/* Vista previa: el motor trabaja sobre COPIAS del estado y de la entrada; no se guarda nada y el estado se repone también si falla */
function cpVista(){
 const keep=state,cur=state.generated;
 try{
  HY.pullReg();
  if(window.AFFTURN&&HY.missing())return{falta:HY.missing()};
  const f=JSON.parse(JSON.stringify(getForm()));
  state=JSON.parse(JSON.stringify(cpEstado(f)));
  const c=makeCycle(f);
  let stale=false;try{stale=!!latestReadiness().stale}catch(e){}
  return{ok:true,partida:c.partida,semanas:biciSemanas(c),vivo:!!(cur&&cur.end>=localISO()),stale,mismoInicio:!!(cur&&cur.start===f.start)};
 }catch(e){console.error('Vista previa',e);return{error:e.message}}
 finally{state=keep}
}
function cpEvaluar(c){
 const ev=cycleEvaluation(c);if(!ev)return null;
 if(ev.status==='complete'){state.lastEvaluation=ev;state.lastPreview=null;state.evaluationHistory=(state.evaluationHistory||[]).filter(x=>x.start!==ev.start);state.evaluationHistory.push(ev);state.evaluationHistory=state.evaluationHistory.slice(-8)}else{state.lastPreview=ev}
 saveState();return ev;
}
const evalDe=c=>c?(state.lastPreview&&state.lastPreview.start===c.start?state.lastPreview:(state.lastEvaluation&&state.lastEvaluation.start===c.start?state.lastEvaluation:null)):null;
function cpGenerar(){
 try{HY.pullReg()}catch(e){}
 if(window.AFFTURN&&HY.missing()){$p('cpError').textContent='Faltan turnos en el registro de Calendario › Turnos.';return}
 const cur=state.generated,keep=state;
 try{
  const f=getForm();
  if(cur){const viva=cur.end>=localISO(),chg=HY.changes(cur);
   if((viva||chg)&&!window.confirm((viva?'El ciclo actual no ha terminado (acaba el '+dateLabel(cur.end)+'). ':'')+(chg?'Tiene cambios hechos a mano (sesiones movidas o descartadas, o semanas confirmadas). ':'')+'Al generar se sustituye'+(f.start!==cur.start?' y queda guardado en el historial como ciclo anterior':' y, al empezar el mismo día, no se guarda como ciclo anterior')+'. ¿Continuar?'))return;
   /* el motor recibe el mismo estado que en la v207 tras «Preparar siguiente ciclo» */
   state=cpEstado(f);}
  const prior=cur&&cur.start!==f.start?cur:keep.previousCycle,c=makeCycle(f);
  state={...state,...f,previousCycle:prior||keep.previousCycle,generated:c,originalCycle:null,replanHistory:[]};
  if(c.evaluationContext&&state.lastEvaluation)state.lastEvaluation=Object.assign({},state.lastEvaluation,{appliedToStart:c.start});
  HY.ui.undo=[];HY.ui.msg='';cpDraft=null;window.AFFASIS&&AFFASIS.reinicia();saveState();cyclePlanner();
 }catch(e){state=keep;const m=$p('cpError');if(m)m.textContent=e.message;console.error(e)}
}
window.cyclePlanner=cyclePlanner;
window.AFFP={pruebaDia,weekPruebas,paronCargaSem,tolCargar,tolerado,tolMedia,progRef,PROG,intervalsText,cyclePdfBytes,ENGINE,latestReadiness,readinessLegacy,wellnessState,sufficientAt,feelSignal,learningProfile,recordRecoveryOutcome,goalLifecycle,postStage,postStageForWeek,refPrevia,POSTA,setGoalConfirm,syncGoalHistory,makeCycle,phaseForWeek,phaseForRange,phaseCtx,seasonRoadmap,seasonContextFor,seasonPhase,anchorBlocks,planningCompetitionBlocks,cycleCoherence,cycleEvaluation,weeklyReview,adelantoAviso,adelantoHtml,cicloPrevioRef,bellNotes:()=>HY.bellNotes(),trainingLoadProfile,getSeasonCfg,setSeasonCfg,effectiveMainId,eventWarnings,eventSession,getState:()=>state,setState:s=>{state=Object.assign(state,s)}};
window.AFFP.huecos=()=>JSON.parse(JSON.stringify({slots:BLK_SLOTS,minDtg:BLK_MIN_DTG,desplaza:BLK_DESPLAZA,prio:BLK_PRIO})); // v212: solo lectura, para aff-huecos.js
/* v226 · piezas para aff-paron.js (capa sobre el ciclo; no interviene en la generación) */
window.AFFP.paronApi={limita:c=>{const q=c&&c.partida&&c.partida.paron;if(!q||q.sinDatos)return;const d=new Set();(q.rangos||[]).forEach(([a,b])=>{for(let x=a;x<=b;x=plus(x,1))d.add(x)});paronLimites(c.weeks,{diasParon:d,sin:null},c.start)},save:saveState,foto:()=>{const c=state.generated;if(c)HY.foto(c)},steps:buildSessionSteps,itemTss,recalc:w=>HY.recalc(w),render:()=>{const c=state.generated;if(c&&$p('cpOutput'))renderCycle(c)}};
window.AFFP.replaceState=function(s){
 if(!s||typeof s!=='object'||Array.isArray(s))throw new Error('Ciclo no válido');
 const n=Object.assign({},defaults,JSON.parse(JSON.stringify(s)));
 if(!Array.isArray(n.weeks))n.weeks=['','','',''];
 n.daySettings=Array.from({length:4},(_,w)=>Array.from({length:7},(_,d)=>{const old=n.daySettings?.[w]?.[d]||{};const codes=String(n.weeks?.[w]||'').trim().toUpperCase().split(/[\s,;/|]+/).filter(Boolean);return{shift:old.shift||(['M','T','N','D'].includes(codes[d])?codes[d]:''),hours:Number.isFinite(Number(old.hours))&&old.hours!==''?Math.max(0,Math.min(24,Number(old.hours))):3,holiday:!!old.holiday}}));
 let engineChanged=false;
 if(n.seasonContext&&n.seasonContext.engine!==ENGINE)n.seasonContext=null;
 if(n.generated&&n.generated.engineVersion!==ENGINE){const prior=[n.previousCycle,n.generated].filter(x=>x&&x.end).sort((a,b)=>String(b.end).localeCompare(String(a.end)))[0]||n.generated;n.previousCycle=prior;n.generated=null;engineChanged=true}
 if(!Array.isArray(n.evaluationHistory))n.evaluationHistory=[];if(!Array.isArray(n.replanHistory))n.replanHistory=[];
 state=n;cpDraft=null;HY.ui.undo=[];saveState();cpCycIdx=null;cpWeekIdx=0;
 try{cyclePlanner()}catch(e){console.error(e)}
 return{engineChanged};
};
/* v154 · Inicio → Planificador: deja la semana y el día de la fecha dada seleccionados para que, al abrir la pestaña, se vea la tarjeta «Preparación de hoy». No modifica datos. */
window.AFFP.abrirPropuesta=function(date){try{const c=state.generated;if(!c||!Array.isArray(c.weeks)||c.start!==state.start)return false;
 const wi=c.weeks.findIndex(w=>(w.days||[]).some(d=>d.date===date));if(wi<0)return false;
 cpOutKey=c.start+'|'+c.weeks.length;cpOutWk=wi;HY.focusDay(date);if(window.AFFPLAN)window.AFFPLAN.abrir(date);
 setTimeout(()=>{try{const el=document.getElementById('hyPp')||document.querySelector('.hyPanel[data-pd="'+date+'"]');if(el)el.scrollIntoView({block:'start'})}catch(e){}},150);return true}catch(e){return false}};
/* La línea de Inicio (aff-preparacion.js, v153) abre el Planificador con AFFNAV.go(13): este oyente, en fase de captura, deja antes la semana y el día de hoy seleccionados. aff-preparacion.js no cambia. */
if(!window.__ppGoBound){window.__ppGoBound=true;document.addEventListener('click',e=>{try{if(e.target&&e.target.closest&&e.target.closest('[data-pp="go"]'))window.AFFP.abrirPropuesta(localISO())}catch(x){}},true)}
/* v158 · hora por sesión: lectura para Nutrición y Calendario › Diaria, y gancho de pruebas para fijarla */
window.AFFP.horaDia=function(date){try{const c=state.generated;if(!c||!Array.isArray(c.weeks)||c.start!==state.start)return null;
 if(!c.weeks.some(w=>(w.days||[]).some(d=>d.date===date)))return null;
 const o={date,def:horaDef(c,date),fuerza:null,bici:null};
 horasDia(c,date).forEach(x=>{const r={id:x.s.hyId||null,type:x.s.type,h:x.h,min:x.min,man:x.man,warn:x.warn,late:x.late,why:x.why};if(x.s.priority==='fuerza')o.fuerza=r;else if(!o.bici)o.bici=r});
 return o}catch(e){return null}};
/* v284 · ¿se ha cancelado en el Planificador la bici o la fuerza de ese día? Solo si ese día no queda otra sesión del mismo tipo. Lo lee Nutrición */
window.AFFP.noHago=function(date){try{const c=state.generated;if(!c||!Array.isArray(c.weeks)||c.start!==state.start)return null;
 let dia=null;c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date===date)dia=d}));if(!dia||dia.eventInfo)return null;
 const ty=s=>s.priority==='fuerza'?'fuerza':['event','descanso'].includes(s.priority)?'':'bici',o={bici:false,fuerza:false};
 c.weeks.forEach(w=>(w.hyDisc||[]).forEach(e=>{const t=e.s&&ty(e.s);if(t&&(e.at===date||e.from===date))o[t]=true}));
 [dia.session,dia.secondarySession].forEach(s=>{if(s&&Number(s.hours)>0){const t=ty(s);if(t)o[t]=false}});
 return o}catch(e){return null}};
/* v287 · sesiones canceladas ese día en el Planificador (ciclo vigente y, antes de él, el anterior), para el Calendario. La cambiada a Z2 solo sale si también se canceló su Z2 */
window.AFFP.canceladas=function(date){try{const g=state.generated,p=state.previousCycle,out=[];
 const c=g&&Array.isArray(g.weeks)&&date>=g.start?g:p&&Array.isArray(p.weeks)&&date>=p.start&&date<=p.end?p:null;if(!c)return out;
 const ty=s=>s.priority==='fuerza'?'fuerza':['event','descanso'].includes(s.priority)?'':'bici',D=c.weeks.flatMap(w=>w.hyDisc||[]).filter(e=>e&&e.s),subs=new Set(D.map(e=>e.subId).filter(Boolean)),vivas=new Set(),hoyT=new Set();
 c.weeks.forEach(w=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(s&&Number(s.hours)>0){vivas.add(s.hyId);if(d.date===date)hoyT.add(ty(s))}})));
 D.forEach(e=>{if(subs.has(e.s.hyId)||(e.subId&&vivas.has(e.subId)))return;const z=e.subId&&D.find(x=>x.s.hyId===e.subId),at=(z&&(z.at||z.from))||e.at||e.from,t=ty(e.s);
  if(t&&at===date&&!hoyT.has(t))out.push({ty:t,de:e.from,n:e.s.type,s:Math.round(Number(e.s.hours)*3600),tss:t==='bici'?Number(e.s.estimatedTss)||null:null})});
 return out}catch(e){return[]}};
/* v288 · sesiones de un día pasado que no se hicieron ni se cancelaron, según la revisión semanal (tiene en cuenta las hechas otro día) */
{let M=null;window.AFFP.noHechas=function(date){try{if(date>=localISO())return[];const g=state.generated,p=state.previousCycle;
 const c=g&&Array.isArray(g.weeks)&&date>=g.start&&date<=g.end?g:p&&Array.isArray(p.weeks)&&date>=p.start&&date<=p.end?p:null;if(!c)return null;
 const wi=c.weeks.findIndex(w=>w.days&&w.days.length&&w.days[0].date<=date&&date<=w.days[w.days.length-1].date);if(wi<0)return[];
 if(!M){M=new Map();Promise.resolve().then(()=>{M=null})}
 const k=c.start+'|'+wi;if(!M.has(k))M.set(k,HY.reviewWeek(c,wi));const R=M.get(k);
 return(R&&R.all||[]).filter(r=>r.date===date&&!r.done&&!r.why).map(r=>{const s=c.weeks[wi].days.flatMap(d=>[d.session,d.secondarySession]).find(x=>x&&x.hyId&&x.hyId===r.id);
  const fz=s?s.priority==='fuerza':/^fuerza/i.test(r.type);return{ty:fz?'fuerza':'bici',de:date,n:r.type,s:Math.round(r.hours*3600),tss:!fz&&s?Number(s.estimatedTss)||null:null}})}catch(e){return[]}}}
window.AFFP.horaDefecto=function(date){try{const c=state.generated;return c?horaDef(c,date):null}catch(e){return null}};
window.AFFP.setHora=function(id,val){const c=state.generated;if(!c)return false;const ok=HY.setHora(c,id,val);if(ok){try{saveState()}catch(e){}try{HY.rerender&&HY.rerender(c)}catch(e){}try{document.dispatchEvent(new CustomEvent('aff-horas'))}catch(e){}}return ok};
window.AFFP.ppTipo=s=>HY.ppTipo(s);
window.AFFP.corta={calc:HY.cortaCalc,aplicar:(id,m)=>HY.acortar(state.generated,id,m),restaurar:id=>HY.completar(state.generated,id)}; // v206
window.AFFP.ppCardHtml=()=>HY.ppCard(state.generated);
window.AFFP.ppAct=function(wi,act,key){return HY.ppAct(state.generated,wi,act,key)}; // gancho de pruebas: aplica un acto sin pasar por la interfaz
window.AFFP.propuestasHoy=function(t){try{return HY.ppBuild(state.generated,t||localISO())}catch(e){return null}};
/* v228 (E7) · aviso de víspera para Fuerza › Hoy */
window.AFFP.vispera=function(k,tpl){try{const c=state.generated,api=window.FZAPI;if(!c||!api||!Array.isArray(c.weeks))return null;applyStrengthRx(c);const a=new Date(api.ws+k*7*864e5).toISOString().slice(0,10);return HY.visInfo(c,a,plus(a,6),tpl)}catch(e){console.error(e);return null}};
window.AFFP.visperaAct=function(act,id,arg){try{const c=state.generated;if(!c||!HY.visAct(c,act,id,arg))return false;try{if($p('cpOutput'))HY.rerender(c)}catch(e){console.error(e)}try{document.dispatchEvent(new CustomEvent('aff-horas'))}catch(e){}return true}catch(e){console.error(e);return false}};
/* v229 (E7) · tarjeta del bloque pesado en Fuerza › Hoy */
window.AFFP.bloque=function(k){try{const c=state.generated,api=window.FZAPI;if(!c||!api||!Array.isArray(c.weeks))return null;
 const ws=new Date(api.ws+k*7*864e5).toISOString().slice(0,10),we=plus(ws,6),t=localISO();if(we<t)return null;
 let f=null;c.weeks.forEach((w,wi)=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(!f&&d.date>=ws&&d.date<=we&&s&&s.priority==='fuerza'&&Number(s.hours)>0)f={s,w,wi,date:d.date}})));
 if(!f||(f.w.phase||'general')!=='general'||(f.s.paron&&f.s.paron.fz))return null;
 const B=bloqueDe(ws);if(!B)return null;
 const H=HEAVY[B.stage],r=bloqueResp(B.id),base=!!(state.fzBase&&state.fzBase[ws]),why=[];
 if(ws<=t){const lv=latestReadiness().level;if(lv==='caution')why.push('recuperación comprometida');else if(lv==='watch')why.push('recuperación en precaución');
  try{const ck=window.AFFCHK?AFFCHK.rango(plus(t,-6),t):[];if(ck.some(x=>x.mo==='si'))why.push('molestias en el chequeo');if(ck.some(x=>x.s>0))why.push('síntomas en el chequeo')}catch(e){}}
 const rx=strengthRxFor({},f.date,'general',false,t,{stage:B.stage});
 return{id:B.id,ws,stage:B.stage,reps:H.main[0]+'–'+H.main[1],rir:H.rirTxt,r,base,why,loads:rx?rx.rows.filter(x=>RXE[x.n]&&RXE[x.n][0]==='main').map(x=>({n:x.n,k:x.kTxt})):[]}}catch(e){console.error(e);return null}};
window.AFFP.bloqueAct=function(act,id,ws){try{
 if(act==='si'||act==='no')state.fzBloque={id,r:act};
 else if(act==='preguntar')delete state.fzBloque;
 else if(act==='base'||act==='pesado'){state.fzBase=state.fzBase||{};if(act==='base')state.fzBase[ws]=true;else delete state.fzBase[ws]}
 else return false;
 saveState();const c=state.generated;try{if(c&&$p('cpOutput'))HY.rerender(c)}catch(e){console.error(e)}return true}catch(e){console.error(e);return false}};
window.AFFP.strengthRxForWeek=function(k){try{const c=state.generated,api=window.FZAPI;if(!c||!api)return null;applyStrengthRx(c);
 const a=new Date(api.ws+k*7*864e5).toISOString().slice(0,10),b=plus(a,6),out={A:null,B:null};
 c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date<a||d.date>b)return;[d.session,d.secondarySession].forEach(x=>{if(x&&x.priority==='fuerza'&&x.strengthRx&&Number(x.hours)>0&&!out[x.strengthRx.tpl])out[x.strengthRx.tpl]=x.strengthRx})}));
 return(out.A||out.B)?out:null}catch(e){return null}};
{let rxT=null;document.addEventListener('fz-log',()=>{clearTimeout(rxT);rxT=setTimeout(()=>{try{if(state.generated&&state.generated.start===state.start&&$p('cpOutput'))renderCycle(state.generated)}catch(e){}},1500)})}
})();
