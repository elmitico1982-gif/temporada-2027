/* AFF · aff-asistente.js (v224) — Temporada › Plan › «Preparar ciclo»: Cierre · Objetivo · Turnos · Generar.
   Solo presentación. Lee y escribe a través de la «api» que le pasa aff-planificador.js; no calcula la carga ni guarda por su cuenta.
   Los campos conservan los identificadores del formulario que sustituyó en la v223 (cpStart, cpPhase, cpGoal, cpBaseTss, cpBaseHours, cpDur5, cpGenerate, cpError).
   Desde la v224 es la única forma de preparar un ciclo. */
(function(){'use strict';
if(window.AFFASIS)return;
const PASOS=['Cierre','Objetivo','Turnos','Generar'];
let paso=0,sel=0,verEval=false,porTurno=null,tolVista=false,API=null,BOX=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=(n,d)=>Number(n||0).toLocaleString('es-ES',{maximumFractionDigits:d==null?1:d});
const F_=iso=>new Date(iso+'T12:00:00');
const mas=(iso,n)=>{const d=F_(iso);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};
const dm=iso=>F_(iso).toLocaleDateString('es-ES',{day:'numeric',month:'short'}).replace('.','');
const largo=iso=>F_(iso).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'');
const svg=(d,z)=>'<svg aria-hidden="true" width="'+(z||16)+'" height="'+(z||16)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"></path></svg>';
const OK='M5 12.5L10 17.5L19 7',CRUZ='M6 6L18 18M18 6L6 18',RAYA='M6 12H18',OJO='M12 6V13M12 17.5V18',ATRAS='M15 6l-6 6 6 6',MENOS='M6 12H18',MASS='M6 12H18M12 6V18';

const card=(x,cls)=>'<div class="hp-card'+(cls?' '+cls:'')+'">'+x+'</div>';
const nota=x=>'<p class="hp-note">'+x+'</p>';
const caja=(t,x,warn)=>'<div class="hw-soft'+(warn?' warn':'')+'"><b>'+t+'</b>'+(x?'<span>'+x+'</span>':'')+'</div>';
const pill=(t,k)=>'<span class="hw-pill '+(k||'n')+'">'+t+'</span>';
const titulo=(t,p)=>'<div class="hw-row"><h2>'+t+'</h2>'+(p||'')+'</div>';
const boton=(t,attrs,cls)=>'<button type="button" class="hp-btn'+(cls?' '+cls:'')+'" '+attrs+'>'+t+'</button>';
const pie=(atras,sig)=>'<div class="hw-pie">'+atras+sig+'</div>';

const TURNOS={M:'Mañana',T:'Tarde',N:'Noche',D:'Libre'};
const dias=()=>Array.from({length:28},(_,i)=>API.dia(i));

/* ---------- 1 · Cierre ---------- */
function estadoPrevio(){
 const c=API.cur,ini=API.F().start;
 if(!c)return{k:'no'};
 if(c.start>API.hoy)return{k:'futuro',c};
 const ev=API.eval(),vivo=c.end>=API.hoy;
 if(ev&&ev.status==='complete')return{k:'ev',c,ev,cuenta:ini>c.end&&(F_(ini)-F_(c.end))/864e5<=56};
 return{k:vivo?'vivo':'pend',c,ev};
}
const factorTxt=f=>f===1?'Factor ×1: no cambia la carga':(f<1?'−':'+')+num(Math.abs(f-1)*100,0)+' % en las semanas 1–3';
function paso0(){
 const E=estadoPrevio(),ft=API.ftp();let h='';
 if(E.k==='no')h+=card('<h2>No hay ciclo anterior</h2>'+nota('La carga de partida sale de tus actividades recientes. No hay nada que evaluar.'));
 else{const c=E.c,fechas=dm(c.start)+' – '+dm(c.end);
  if(E.k==='ev'){const ev=E.ev;
   h+=card(titulo('Ciclo anterior',pill('Evaluado','ok'))+nota(fechas+' · '+(ev.sesPrev!=null?ev.sesHechas+' de '+ev.sesPrev+' sesiones previstas hechas':ev.completedDays+' de '+ev.plannedDays+' días previstos con actividad'))+
    caja(esc(ev.nextLabel),!E.cuenta?'No se aplica: el inicio elegido no es posterior al final de ese ciclo (o han pasado más de 8 semanas).':ev.nextFactor===1?'La evaluación no justifica cambiar la carga. Factor ×1.':'Ajuste en las semanas 1–3 del ciclo nuevo: '+(ev.nextFactor<1?'−':'+')+num(Math.abs(ev.nextFactor-1)*100,0)+' %. La evaluación queda guardada para el aprendizaje.')+
    boton(verEval?'Ocultar la evaluación':'Ver la evaluación','data-hw="vereval"')+(verEval?'<div id="hwEval"></div>':''));
  }else if(E.k==='futuro')h+=card(titulo('Ciclo anterior',pill('Sin empezar','warn'))+nota(fechas+' · todavía no hay nada que evaluar.'));
  else{const vivo=E.k==='vivo';
   h+=card(titulo('Ciclo anterior',vivo?pill('Termina el '+dm(c.end),'warn'):pill('Sin evaluar'))+nota(fechas+(vivo?' · en curso':' · terminado'))+
    (vivo?nota('Se puede evaluar, pero queda como provisional y no ajusta el ciclo nuevo.'):
     '<p class="hw-p">Evaluar es opcional y cambia el ciclo nuevo: ajusta las semanas de carga en −7, −3, −2, 0 o +2 %.</p><p class="hw-p">La evaluación se guarda. Con 3 o más, un patrón repetido en las 4 últimas puede limitar ciclos posteriores (−3 o −5 %). No se suma al ajuste anterior: manda el más restrictivo.</p>')+
    nota('Antes, actualiza actividades y bienestar.')+boton(vivo?'Evaluación provisional':'Evaluar ciclo','data-hw="evaluar"')+(E.ev?'<div id="hwEval"></div>':''));
  }
 }
 const u=ft.ultimo,sinTest=!u||/sin test/i.test(u.t||''),tipo=sinTest?pill('Sin test','warn'):pill(u.p20?'Test':'Registrado','ok');
 h+=card(titulo('FTP vigente',tipo)+'<div class="hw-row base"><span class="hw-big">'+num(ft.w,0)+' W</span><span class="hp-note">'+(u?(sinTest?esc(u.t||'Sin test'):(u.p20?'Test del ':'Registro del '))+(sinTest?' · ':'')+dm(u.d)+(ft.antes&&ft.antes.ftp!==u.ftp?' · antes '+num(ft.antes.ftp,0)+' W':''):'Sin registros')+'</span></div>'+
  nota('Con este FTP se calculan las potencias del ciclo nuevo.')+(ft.aviso?nota('Toca comprobarlo: '+esc(ft.aviso)+'.'):'')+boton('Registrar FTP o test','data-hw="ftp"'));
 if(ft.testSin)h+=caja('Hay un test del '+dm(ft.testSin)+' sin registrar','Se seguirían usando '+num(ft.w,0)+' W. Regístralo antes de generar o sigue con el FTP actual.',true);
 return h+pie(boton('Salir','data-hw="salir"'),boton(E.k==='pend'?'Seguir sin evaluar':'Siguiente','data-hw="paso" data-p="1"','pri'));
}

/* ---------- 2 · Objetivo ---------- */
const FASES=[['auto','Automática según objetivo y fechas'],['general','Preparación general'],['development','Desarrollo'],['specific','Preparación específica'],['taper','Puesta a punto'],['recovery','Recuperación']];
const mismoInicio=()=>!!(API.cur&&API.cur.start===API.F().start);
const avisoInicio=()=>caja('Empieza el mismo día que el ciclo actual','Lo sustituye y el actual no se guarda como anterior.',true);
const manual=()=>{const m=API.F().manualBase||{};return{tss:m.tss??'',hours:m.hours??''}};
const hayManual=()=>Number(manual().tss)>0||Number(manual().hours)>0;
const AVISO_MANO=()=>caja('Referencia escrita a mano','No actúa el freno que impide subir horas con la recuperación en precaución o comprometida. Puedes seguir.',true);
function paso1(){
 const F=API.F(),O=API.objetivos(),g=API.goal(),fase=F.phase||'auto',m=manual();
 let h='<label class="hp-lab">Fecha de inicio<input type="date" id="cpStart" value="'+esc(F.start)+'"></label>'+(mismoInicio()?avisoInicio():'');
 h+='<label class="hp-lab">Fase de temporada<select id="cpPhase">'+FASES.map(x=>'<option value="'+x[0]+'"'+(fase===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label>';
 if(fase!=='auto')h+=nota('Elegida a mano.'+(API.faseAuto()?' La automática sería: '+esc(API.faseAuto().toLowerCase())+'.':''))+boton('Volver a automática','data-hw="faseauto"');
 h+='<label class="hp-lab">Objetivo A de este ciclo<select id="cpGoal"><option value="">Automático · siguiente A</option>'+O.map(o=>'<option value="'+esc(o.v)+'"'+(g===o.v?' selected':'')+'>'+esc(o.t)+'</option>').join('')+'</select></label>';
 if(g)h+=nota('El ciclo se orienta a esta prueba, no a la siguiente A.');
 else if(!O.length)h+=nota('No hay ninguna A a partir de esta fecha: el ciclo será de base o desarrollo, y las horas dejan de subir al llegar al 80 % del volumen tolerado.')+boton('Abrir Objetivos','data-hw="objetivos"');
 h+='<h3>Referencia semanal (opcional)</h3><div class="hw-2"><label class="hp-lab">TSS reales<input type="number" id="cpBaseTss" min="0" max="1500" step="10" inputmode="numeric" placeholder="Automática" value="'+esc(m.tss)+'"></label><label class="hp-lab">Horas<input type="number" id="cpBaseHours" min="0" max="30" step="0.5" inputmode="decimal" placeholder="Automática" value="'+esc(m.hours)+'"></label></div>';
 h+=hayManual()?AVISO_MANO()+boton('Dejar en automática','data-hw="refauto"'):nota('En blanco, parte del ciclo anterior o de tus últimas semanas. Lo verás en «Generar».');
 h+='<label class="hw-chk"><input type="checkbox" id="cpDur5"'+(F.dur5?' checked':'')+'><span><b>Incluir test de durabilidad</b><small>Solo en la descarga, cada 8 semanas como mínimo</small></span></label>';
 return card(h)+pie(boton('Atrás','data-hw="paso" data-p="0"'),boton('Siguiente','data-hw="paso" data-p="2"','pri'));
}

/* ---------- 3 · Turnos y horas ---------- */
function modaHoras(t){const n={};dias().filter(x=>x.shift===t).forEach(x=>{const h=Number(x.hours)||0;n[h]=(n[h]||0)+1});const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return k==null?3:Number(k)}
const semanas=v=>'<div class="hw-sem n'+v.length+'">'+v.map((x,i)=>'<div><span>'+(v.length>3?'S':'Semana ')+(i+1)+'</span><b>'+num(x)+' h</b></div>').join('')+'</div>';
function paso2(){
 const F=API.F(),D=dias(),m=API.faltan(),ini=F.start,vieja=API.cargaVieja(),x=D[sel];
 let h='';
 if(vieja)h+=caja('Datos de carga desactualizados',esc(vieja)+' Puedes generar igualmente; conviene sincronizar Intervals antes.',true);
 if(API.borrador&&API.cur)h+=caja('Horas y festivos del ciclo anterior','Se copian por posición (día 1 al día 1), no por turno ni fecha. Revisa los festivos.',true);
 let cal='';
 for(let w=0;w<4;w++){cal+='<p class="hw-semt">Semana '+(w+1)+' · '+dm(mas(ini,w*7))+' – '+dm(mas(ini,w*7+6))+'</p><div class="hw-cal">';
  for(let i=w*7;i<w*7+7;i++){const d=D[i],iso=mas(ini,i);
   cal+='<button type="button" class="hw-dia'+(i===sel?' sel':'')+(d.shift?'':' falta')+'" data-hw="dia" data-i="'+i+'" aria-pressed="'+(i===sel)+'" aria-label="'+esc(largo(iso))+', '+(d.shift?TURNOS[d.shift]:'sin turno')+', '+num(d.hours,2)+' horas'+(d.holiday?', festivo':'')+'"><span class="hw-dw">'+esc(largo(iso).slice(0,1).toUpperCase())+'</span><span class="hw-dn">'+Number(iso.slice(8))+'</span><span class="hw-t t'+(d.shift||'X')+'">'+(d.shift||'?')+'</span><span class="hw-h">'+num(d.hours,2)+'</span>'+(d.holiday?'<span class="hw-f">F</span>':'')+'</button>'}
  cal+='</div>'}
 const dIso=mas(ini,sel);
 const panel='<div class="hw-panel"><div class="hw-row"><b>'+esc(largo(dIso))+'</b><span class="hp-note">'+(x.shift?'Turno: '+TURNOS[x.shift]:'Sin turno en el registro')+'</span></div><div class="hw-step"><span>Horas disponibles</span><button type="button" data-hw="h" data-d="-0.25" aria-label="Menos 15 minutos">'+svg(MENOS,18)+'</button><input id="avHrs" type="number" min="0" max="24" step="0.25" inputmode="decimal" value="'+(Number(x.hours)||0)+'" aria-label="Horas disponibles"><button type="button" data-hw="h" data-d="0.25" aria-label="Más 15 minutos">'+svg(MASS,18)+'</button></div><label class="hw-chk"><input type="checkbox" id="avHol"'+(x.holiday?' checked':'')+'><span><b>Festivo</b><small>No admite fuerza</small></span></label></div>';
 let falta='';
 if(m===28)falta=nota('No hay turnos entre el '+dm(ini)+' y el '+dm(mas(ini,27))+'. Regístralos en Calendario › Turnos y vuelve: el borrador te espera.');
 else if(m)falta=nota('Faltan '+m+' turnos en el registro. Sin los 28 no se genera.');
 const abrir=boton(m?'Completar en Turnos':'Abrir Turnos','data-hw="turnos"',m?'pri':'');
 h+=card(titulo('Turnos y horas',pill((28-m)+' de 28',m?'warn':'ok'))+falta+nota('El turno viene de Calendario › Turnos. Aquí cambias las horas y los festivos.')+cal+panel+
  '<p class="hw-semt">Horas disponibles por semana</p>'+semanas([0,1,2,3].map(w=>D.slice(w*7,w*7+7).reduce((t,d)=>t+(Number(d.hours)||0),0)))+abrir+boton('Restablecer horas (3 h)','data-hw="reset"'));
 if(!porTurno){porTurno={};Object.keys(TURNOS).forEach(k=>porTurno[k]=modaHoras(k))}
 h+=card('<h2>Aplicar horas por turno</h2>'+Object.keys(TURNOS).map(k=>'<div class="hw-step caja"><span>'+TURNOS[k]+' ('+k+')</span><button type="button" data-hw="pt" data-t="'+k+'" data-d="-0.25" aria-label="Menos horas, turno '+TURNOS[k]+'">'+svg(MENOS,18)+'</button><b>'+num(porTurno[k],2)+'</b><button type="button" data-hw="pt" data-t="'+k+'" data-d="0.25" aria-label="Más horas, turno '+TURNOS[k]+'">'+svg(MASS,18)+'</button></div>').join('')+nota('Sustituye las horas de los 28 días. Los festivos no cambian. Después puedes editar cada día.')+boton('Aplicar a los 28 días','data-hw="aplicar"'));
 return h+pie(boton('Atrás','data-hw="paso" data-p="1"'),boton('Siguiente','data-hw="paso" data-p="3"','pri'));
}

/* ---------- 4 · Generar ---------- */
const MOTIVOS={'la referencia está fijada a mano':'la referencia está escrita a mano'};
/* v227 · parón: carga anterior, cálculo actual, carga que se usa y motivo */
const dia=d=>Number(d.slice(8))+'/'+Number(d.slice(5,7));
const CAUSAS={enf:'enfermedad',viaje:'viaje',otra:'otra causa'};
const cifras=x=>x&&x.h>0?num(x.h)+' h · '+num(x.tss,0)+' TSS':'sin datos';
function avisoParon(P){const q=P&&P.paron;if(!q)return '';
 if(q.sinDatos)return caja('Parón desde el '+dia(q.desde),'No hay datos suficientes anteriores al parón: se usa el cálculo actual.',true);
 return caja('Parón desde el '+dia(q.desde)+' · '+q.dias+(q.dias===1?' día':' días')+' · '+(CAUSAS[q.causa]||'otra causa'),
  'Antes del parón: <b>'+cifras(q.antes)+'</b><br>Cálculo actual: <b>'+cifras(q.actual)+'</b><br>Referencia que se usa: <b>'+cifras({h:P.horas,tss:P.tss})+'</b> por semana, con fuerza.<br>Motivo: '+Math.round(q.f*100)+' % de lo anterior'+(q.sinSubida?', sin subir':'')+'. Cada semana respeta además el +30 % y la descarga del 70 %.',true)+boton('No fue un parón','data-hw="noparon" data-id="'+q.desde+'"')}
function origen(V){
 const bloque=(big,sub,extra)=>card('<span class="hw-k">Carga de partida</span><b class="hw-or">'+big+'</b>'+(sub?nota(sub):'')+(extra||'')+avisoParon(V.partida)+boton('Cambiar referencia','data-hw="paso" data-p="1"'),'hw-origen');
 if(V.falta)return bloque('Sin vista previa','Faltan '+V.falta+' turnos en el registro.');
 if(V.error)return bloque('Sin vista previa','No se ha podido calcular. Tus datos guardados no han cambiado.');
 const P=V.partida,pr=P.prog;let big,sub='',extra='';
 if(P.manual){const m=manual();big='Parte de tu referencia: '+[Number(m.hours)>0?num(m.hours)+' h':'',Number(m.tss)>0?num(m.tss,0)+' TSS':''].filter(Boolean).join(' y ')+' por semana';sub='Escrita por ti en «Objetivo».';extra+=AVISO_MANO()}
 else if(P.paron&&!P.paron.sinDatos){big='Tras el parón, parte de '+num(P.horas)+' h por semana';if(P.noSube){sub='La recuperación no permite subir horas.';extra+=pill('Recuperación en precaución o comprometida','warn')}}
 else if(P.noSube){const h=num(P.noSube.h);big=pr?'El ciclo anterior hiciste '+num(pr.previa)+' h de bici; las semanas de carga no pasan de '+(Math.abs(pr.previa-P.noSube.h)<.05?'ahí':h+' h'):'Las semanas de carga no pasan de '+h+' h de bici';sub='La recuperación no permite subir horas.';extra+=pill('Recuperación en precaución o comprometida','warn')}
 else if(pr){
  big='El ciclo anterior hiciste '+num(pr.previa)+' h de bici; este parte de '+num(pr.horas)+' h';
  const pc='+'+num((pr.g-1)*100,0)+' %',r=pr.tol?num(pr.tol*pr.rec,0):'',R=num(pr.rec*100,0),T=pr.tol?num(pr.tol):'';
  sub=pr.caso==='precaucion'?'La recuperación no permite subir horas.':
   pr.caso==='recupera'?pc+' por ciclo hasta unas '+r+' h ('+R+' % de tus '+T+' h).':
   pr.caso==='sobre'?pc+' por ciclo: ya estás por encima del '+R+' % de tus '+T+' h.':
   pr.caso==='techo'?'Limitada por el techo de '+num(pr.max)+' h de bici.':
   pr.caso==='sinA'?pc+' sin objetivo A, hasta el '+R+' % de tus '+T+' h.':
   pr.caso==='sinAtope'?'Sin objetivo A: se mantiene en el '+R+' % de tus '+T+' h.':
   pc+', porque no hay datos de la temporada anterior.';
 }else if(P.fuente==='previaA'&&P.previaA){big='Parte de tu carga antes de '+esc(P.previaA.nombre)+': '+num(P.horas)+' h de bici';
  sub='Recuperación, transición y mantenimiento salen de esa cifra'+(P.previaA.capado?', limitada por el techo de tu volumen tolerado':'')+'.';
 }else if(P.fuente==='cicloPrevio'){big='Parte de tu ciclo anterior: '+num(P.horas)+' h por semana';}
 else{big=P.fuente==='28d'?'Parte de tus últimos 28 días':'Parte de tus últimos 14 y 28 días';
  sub=P.motivo?'No se usa el ciclo anterior porque '+esc(MOTIVOS[P.motivo]||P.motivo)+'.':P.enlazado?'':'No hay ciclo anterior con el que comparar.';}
 if(V.vivo||V.stale)extra+=pill('Provisional','warn')+nota((V.vivo?'El ciclo actual no ha terminado':'Faltan datos recientes de Intervals')+': la cifra puede cambiar.');
 if(P.posA){extra+=(P.posA.pregunta?pill('Han pasado 4 semanas','warn')+nota('La recuperación sigue comprometida. ¿Necesitas otra semana tras '+esc(P.posA.nombre)+'?'):nota('Tras '+esc(P.posA.nombre)+': '+({recovery:'recuperación',transition:'transición',done:'transición completada'})[P.posA.etapa]+'.'))+boton('Transición completada','data-hw="trdone" data-id="'+esc(P.posA.id)+'"')+boton('Necesito más','data-hw="trmore" data-id="'+esc(P.posA.id)+'"')}
 extra+='<p class="hw-semt">Bici prevista</p>'+semanas(V.semanas)+nota('La fuerza va aparte.');
 return bloque(big,sub,extra);
}
function linea(k,tit,sub,p){
 const ic={ok:OK,off:RAYA,warn:OJO,bad:CRUZ}[k];
 return '<div class="hw-linea"><span class="hw-ic '+k+'">'+svg(ic)+'</span><span class="hw-lt"><b>'+tit+'</b><small>'+sub+'</small></span><button type="button" class="hw-cambiar" data-hw="paso" data-p="'+p+'" aria-label="Cambiar '+tit+'">Cambiar</button></div>';
}
function paso3(){
 const F=API.F(),V=API.vista(),E=estadoPrevio(),ft=API.ftp(),u=ft.ultimo,m=API.faltan(),g=API.goal(),vieja=API.cargaVieja();
 let h='';
 if(vieja)h+=caja('Datos de carga desactualizados',esc(vieja),true);
 if(mismoInicio())h+=avisoInicio();
 h+=origen(V);
 const prev=E.k==='no'?['off','No hay']:E.k==='ev'?['ok',E.cuenta?'Evaluado: '+factorTxt(E.ev.nextFactor):'Evaluado: no ajusta este ciclo']:E.k==='vivo'?['off','Sin terminar: no ajusta la carga']:E.k==='futuro'?['off','Sin empezar: no ajusta la carga']:['ok','Sin evaluar: no ajusta la carga'];
 const sinTest=!u||/sin test/i.test(u.t||''),fase=F.phase||'auto',O=API.objetivos().find(o=>o.v===g);
 h+=card('<h2>Revisa antes de generar</h2>'+linea(prev[0],'Ciclo anterior',prev[1],0)+
  linea(sinTest||ft.testSin||ft.aviso?'warn':'ok','FTP',num(ft.w,0)+' W'+(ft.testSin?', hay un test sin registrar':sinTest?' del perfil, sin test':' · '+dm(u.d)),0)+
  linea('ok','Fase',fase==='auto'?'Automática'+(API.faseAuto()?': '+esc(API.faseAuto().toLowerCase()):''):'A mano: '+FASES.find(x=>x[0]===fase)[1].toLowerCase(),1)+
  linea('ok','Objetivo',O?esc(O.t):'Automático: siguiente A',1)+
  linea(m?'bad':'ok','Turnos y horas',m?'Faltan '+m+' turnos · '+(28-m)+' de 28':'28 de 28 días',2)+
  linea(F.dur5?'ok':'off','Test de durabilidad',F.dur5?'Incluido':'No incluido',1));
 h+=caja('Se crea un borrador','No se envía nada a Intervals. Podrás revisarlo y mover sesiones antes de enviarlo.')+
  (API.cur&&!mismoInicio()?caja('Tu ciclo actual no se borra','Queda guardado como ciclo anterior.'):'');
 h+='<p id="cpError" class="hw-error" role="alert"></p><p class="hp-note hw-errnota">Tu ciclo actual está como estaba y el borrador se conserva.</p>';
 return h+pie(boton('Atrás','data-hw="paso" data-p="2"'),boton('Generar ciclo','id="cpGenerate"'+(m?' disabled':''),'pri'));
}

/* ---------- pintado y gestos ---------- */
function pintar(box,api){
 API=api;BOX=box;const F=api.F(),ini=F.start;
 const barra='<div class="hw-pasos">'+PASOS.map((n,i)=>'<button type="button" class="'+(i<paso?'hecho':i===paso?'on':'')+'" data-hw="paso" data-p="'+i+'"'+(i===paso?' aria-current="step"':'')+'><i></i><span>'+(i<paso?svg(OK,12):'')+n+'</span></button>').join('')+'</div>';
 const cuerpo=[paso0,paso1,paso2,paso3][paso]();
 box.innerHTML='<div class="hw" data-paso="'+paso+'"><div class="hw-cab"><button type="button" class="hw-volver" data-hw="salir" aria-label="Volver al ciclo">'+svg(ATRAS,20)+'</button><div><h2>Preparar ciclo</h2><span class="hp-note">'+dm(ini)+' – '+dm(mas(ini,27))+'</span></div></div>'+barra+cuerpo+'</div>';
 const ev=box.querySelector('#hwEval');if(ev)api.verEval(api.eval(),ev);
 enlazar(box,api);
 /* el volumen tolerado se carga aparte: al llegar, la vista previa se repinta una vez */
 if(paso===3&&!tolVista&&window.AFFP&&AFFP.tolCargar){tolVista=true;Promise.resolve(AFFP.tolCargar()).then(()=>{if(box.querySelector('.hw[data-paso="3"]'))api.redraw()}).catch(()=>{})}
}
function ir(p){paso=p;verEval=false;API.redraw();try{const el=BOX.querySelector('.hw');if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'})}catch(e){}}
function horas(i,v){const d=API.dia(i);d.hours=Math.max(0,Math.min(24,Math.round((Number(v)||0)*4)/4));API.guardaDias()}
function enlazar(box,api){
 const on=(id,f)=>{const el=box.querySelector('#'+id);if(el)el.addEventListener('change',()=>f(el))};
 on('cpStart',el=>{api.set('start',el.value);sel=0;api.redraw()});
 on('cpPhase',el=>{api.set('phase',el.value);api.redraw()});
 on('cpGoal',el=>{api.set('goal',el.value);api.redraw()});
 on('cpBaseTss',el=>{api.set('tss',el.value);api.redraw()});
 on('cpBaseHours',el=>{api.set('hours',el.value);api.redraw()});
 on('cpDur5',el=>api.set('dur5',el.checked));
 on('avHrs',el=>{horas(sel,el.value);api.redraw()});
 on('avHol',el=>{api.dia(sel).holiday=el.checked;api.guardaDias();api.redraw()});
 const g=box.querySelector('#cpGenerate');if(g)g.addEventListener('click',api.generar);
 box.querySelectorAll('[data-hw]').forEach(b=>b.addEventListener('click',()=>{
  const a=b.dataset.hw;
  if(a==='paso')ir(Number(b.dataset.p));
  else if(a==='salir')api.salir();
  else if(a==='evaluar'){api.evaluar();verEval=true;api.redraw()}
  else if(a==='vereval'){verEval=!verEval;api.redraw()}
  else if(a==='ftp'){try{AFFNAV.go(8,'temporada');setTimeout(()=>{const el=document.getElementById('ftpreg');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},160)}catch(e){console.error('Asistente (FTP)',e)}}
  else if(a==='objetivos'){try{AFFNAV.go(2,'pruebas')}catch(e){console.error('Asistente (Objetivos)',e)}}
  else if(a==='faseauto'){api.set('phase','auto');api.redraw()}
  else if(a==='trdone'||a==='trmore'){const x=new Date(),t=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');AFFP.setGoalConfirm(b.dataset.id,{transition:{v:a==='trdone'?'done':'more',at:t},recovery:null});api.redraw()}
  else if(a==='noparon'){if(window.confirm('El ciclo se calculará como si no hubiera habido parón. ¿Continuar?')){AFFPARON.noFue(b.dataset.id);api.redraw()}}
  else if(a==='refauto'){api.set('tss','');api.set('hours','');api.redraw()}
  else if(a==='dia'){sel=Number(b.dataset.i);api.redraw()}
  else if(a==='h'){horas(sel,Number(api.dia(sel).hours)+Number(b.dataset.d));api.redraw()}
  else if(a==='turnos'){let i=0;for(let k=0;k<28;k++)if(!api.dia(k).shift){i=k;break}api.abrirTurnos(i)}
  else if(a==='reset'){for(let i=0;i<28;i++)api.dia(i).hours=3;api.guardaDias();api.redraw()}
  else if(a==='pt'){const t=b.dataset.t;porTurno[t]=Math.max(0,Math.min(24,porTurno[t]+Number(b.dataset.d)));api.redraw()}
  else if(a==='aplicar'){for(let i=0;i<28;i++){const d=api.dia(i);if(porTurno[d.shift]!=null)d.hours=porTurno[d.shift]}api.guardaDias();api.redraw()}
 }));
}
window.AFFASIS={version:'v227',pintar,reinicia(){paso=0;sel=0;verEval=false;porTurno=null;tolVista=false}};
})();
