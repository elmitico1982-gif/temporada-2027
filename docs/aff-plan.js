/* AFF · aff-plan.js (v223) — Temporada › Plan: selector Ciclo | Temporada, vista «Preparar» y panel «Acciones del ciclo».
   Solo presentación: aff-planificador.js calcula y gestiona todo y llama aquí para componer la pantalla. Este módulo no escribe datos,
   no toca el motor ni Intervals. Los botones conservan data-hy / id para que funcionen los manejadores de siempre. API: window.AFFPLAN. */
(function(){'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DIA=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const D=iso=>new Date(iso+'T12:00:00'),num=iso=>Math.round(D(iso).getTime()/864e5);
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dm=iso=>Number(iso.slice(8))+' '+MES[Number(iso.slice(5,7))-1];
const dmy=iso=>dm(iso)+(iso.slice(0,4)!==hoy().slice(0,4)?' '+iso.slice(0,4):'');
const dow=iso=>DIA[D(iso).getDay()],cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const RANK={clave:'Clave',secundaria:'Secundaria',comodin:'Complemento'};
const OPEN={};let VIEW='ciclo',pedirPrep=false;
const btn=(attrs,txt,cls)=>'<button type="button" class="hp-btn'+(cls?' '+cls:'')+'" '+attrs+'>'+txt+'</button>';
/* desplegable: recuerda si estaba abierto; flags = líneas que se ven sin abrirlo */
const fold=(key,title,body,flags,open)=>'<details class="hp-card hp-fold" data-plf="'+key+'"'+((OPEN[key]!==undefined?OPEN[key]:open)?' open':'')+'><summary><span class="hp-st">'+title+'</span>'+(flags||[]).map(f=>'<span class="hp-flag">'+esc(f)+'</span>').join('')+'</summary><div class="hp-fb">'+body+'</div></details>';
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.plf)OPEN[d.dataset.plf]=d.open},true);
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-plv]');if(b){ver(b.dataset.plv);try{$('p13').scrollIntoView({block:'start'})}catch(x){}}});

/* v223 · panel «Acciones del ciclo»: la apertura se recuerda aunque el ciclo se vuelva a pintar */
const ACC={open:false,v:'main'};
const SVG=d=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"></path></svg>';
const IC={replan:'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',undo:'M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6',back:'M4 4v6h6M4 10a8 8 0 1 1 2 7',up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',copy:'M9 9h10v10H9zM5 15V5h10',eval:'M5 12.5L10 17.5L19 7',hist:'M12 7v5l3 2M12 3a9 9 0 1 0 .1 0',trash:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',right:'M9 6l6 6-6 6'};
const fila=(ico,t,sub,attrs,dis,cls)=>'<button type="button" class="hp-fila'+(cls?' '+cls:'')+'" '+attrs+(dis?' disabled':'')+'><span class="hp-ico">'+SVG(IC[ico])+'</span><span class="hp-ft"><b>'+t+'</b><span>'+sub+'</span></span>'+(dis?'':SVG(IC.right))+'</button>';
function diasTxt(u){if(!u||!u.length)return'';const d=u.filter(x=>/^\d/.test(x)).map(x=>dow(x).slice(0,3)+' '+dm(x)),o=d.length>3?d.slice(0,3).join(', ')+' y '+(d.length-3)+' más':d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0]||'';
 return [o,u.includes('semana')?'la revisión de la semana':''].filter(Boolean).join(' y ')||'el ciclo'}
function acciones(o){
 const S=o.semana,des=diasTxt(o.deshacer);
 const cab=(t,v)=>'<div class="hp-ach"><h2>'+t+'</h2><button type="button" class="hp-btn" data-acc="'+(v?'main':'close')+'">'+(v?'Volver':'Cerrar')+'</button></div>';
 const vista=(k,body)=>'<div data-accv="'+k+'"'+(ACC.v===k?'':' hidden')+'>'+body+'</div>';
 const main=cab('Acciones del ciclo')+'<h3>Ajustar</h3>'+fila('replan','Replanificar','Desde una fecha, solo si hace falta','data-acc="replan"')+
  fila('undo','Deshacer',des?'Último cambio: '+esc(des):'No hay cambios a mano','data-hy="undo"',!des)+
  fila('back',S.armed?'Pulsa otra vez: se pierden tus cambios':'Volver a la propuesta','Semana '+S.n+' ('+dm(S.a)+' – '+dm(S.b)+')'+(S.conf?' · confirmada':S.cambios?'':' · sin cambios'),'data-hy="resetwk" data-wi="'+o.wi+'"',S.conf||!S.cambios,S.armed?'armed':'')+
  '<h3>Llevar fuera</h3>'+fila('up','Enviar a Intervals','Va a la tarjeta de envío, debajo del ciclo','data-acc="envio"')+
  fila('down','Descargar PDF','Sesiones, bloques y fuerza','id="cpPdf"')+fila('copy','Copiar planificación','Como texto','id="cpCopy"')+
  '<p class="hp-note" id="cpMsg" role="status"></p><textarea id="cpCopyFallback" readonly aria-label="Planificación completa para copiar manualmente" style="display:none"></textarea>'+
  '<h3>Consultar</h3>'+fila('eval','Evaluar ciclo','Cumplimiento, carga y recuperación','data-acc="eval"')+fila('hist','Historial y plan original',o.hist?'Incluye restaurar el plan original':'Todavía no hay versiones','data-acc="hist"',!o.hist)+
  fila('trash','Borrar ciclo guardado','Pide confirmación','data-acc="borrar"',false,'dan');
 const replan=cab('Replanificar',1)+'<label class="hp-lab">Replanificar desde<input type="date" id="cpReplanDate" min="'+o.replan.min+'" max="'+o.replan.max+'" value="'+o.replan.v+'"></label><p class="hp-note">Solo cambia sesiones desde esa fecha y solo si hay señales de recuperación o carga. Guarda el plan original.</p><button type="button" id="cpReplan" class="hp-btn pri">Revisar y replanificar</button><div id="cpReplanResult"></div>';
 const ev=cab('Evaluar ciclo',1)+'<p class="hp-note">Actualiza antes actividades y bienestar. Con el ciclo terminado, la evaluación se guarda y ajusta las semanas de carga del siguiente (−7, −3, −2, 0 o +2 %). Con el ciclo sin terminar queda como provisional.</p><button type="button" id="cpEvaluate" class="hp-btn pri">Evaluar ciclo</button><div id="cpEvalResult"></div>';
 const bor=cab('¿Borrar el ciclo guardado?',1)+'<p class="hp-note">Se borra el ciclo guardado en la web. No toca nada en Intervals.</p><button type="button" id="cpClear" class="hp-btn dan">Borrar</button><button type="button" class="hp-btn" data-acc="main">Cancelar</button>';
 return '<button type="button" class="hp-card hp-accbtn" data-acc="open" aria-haspopup="dialog"><b>Acciones del ciclo</b>'+(des?'<span class="hp-note">Puedes deshacer el último cambio</span>':'')+'</button>'+
  '<div id="cpActions" class="hp-ov"'+(ACC.open?'':' hidden')+'><div class="hp-sheet" role="dialog" aria-modal="true" aria-label="Acciones del ciclo">'+vista('main',main)+vista('replan',replan)+vista('eval',ev)+vista('hist',cab('Historial',1)+o.hist)+vista('borrar',bor)+'</div></div>'}
function pintaAcc(){const ov=$('cpActions');if(!ov)return;ov.hidden=!ACC.open;ov.querySelectorAll('[data-accv]').forEach(x=>x.hidden=x.dataset.accv!==ACC.v);document.documentElement.classList.toggle('hp-noscroll',ACC.open)}
function cerrarAcciones(){ACC.open=false;ACC.v='main';pintaAcc();document.documentElement.classList.remove('hp-noscroll')}
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.id==='cpActions'){cerrarAcciones();return}
 if(ACC.open&&e.isTrusted&&!t.closest('#cpActions'))cerrarAcciones();
 const b=t.closest('[data-acc]');if(!b)return;const a=b.dataset.acc;
 if(a==='close'){cerrarAcciones();return}
 if(a==='envio'){cerrarAcciones();const el=$('evCard')||$('cpOutput');if(el)el.scrollIntoView({block:'start',behavior:'smooth'});return}
 ACC.open=true;ACC.v=a==='open'?'main':a;pintaAcc()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ACC.open)cerrarAcciones()});

function ver(v){cerrarAcciones();VIEW=v;const ids={ciclo:'plCiclo',temp:'plTemp',prep:'plPrep'};
 Object.keys(ids).forEach(k=>{const el=$(ids[k]);if(el)el.hidden=k!==v});
 document.querySelectorAll('#plSeg [data-plv]').forEach(b=>{const on=b.dataset.plv===(v==='temp'?'temp':'ciclo');b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})}
function abrir(){pedirPrep=true;ver('ciclo')}
function shell(o){VIEW='ciclo';
 return '<div class="hyRoot hp-plan" id="plRoot"><div class="hp-seg" id="plSeg" role="tablist"><button type="button" role="tab" class="hp-segb on" aria-selected="true" data-plv="ciclo">Ciclo</button><button type="button" role="tab" class="hp-segb" aria-selected="false" data-plv="temp">Temporada</button></div>'+
  '<div id="plCiclo" class="hp-view"><div id="cpOutput"></div></div>'+
  '<div id="plTemp" class="hp-view" hidden><div id="cpSeasonOutput"></div>'+fold('aj','Ajustes de temporada<small>Fechas, objetivo principal y transición</small>',o.ajustes)+'</div>'+
  '<div id="plPrep" class="hp-view" hidden>'+btn('data-plv="ciclo"','‹ Volver al ciclo','hp-back')+o.form+'</div></div>'}

function sinCiclo(out,cur,start,prep){
 if(!out)return;
 out.innerHTML='<div class="hp-card hp-empty"><h2>No hay un ciclo activo</h2><p class="hp-note">'+(cur?'Hay un ciclo guardado que empieza el '+dmy(cur.start)+', pero la fecha de inicio guardada es el '+dmy(start)+' (se cambió en el formulario sin generar). Para verlo, pulsa «Preparar ciclo» y vuelve a poner el '+dmy(cur.start)+' como fecha de inicio.':'Genera un ciclo de 28 días para verlo aquí.')+'</p><div class="hp-row">'+
  btn('id="plPre"','Preparar ciclo','pri')+'</div></div>';
 $('plPre').addEventListener('click',prep)}

/* nombre corto de una sesión para la tira de la semana */
function corto(x){if(x.kind==='fuerza')return'Fza';if(x.priority==='test')return'Test';if(x.priority==='fondo')return'Larga';const t=x.type||'';
 if(x.kind==='calidad')return/paso/i.test(t)?'Paso':/vo2/i.test(t)?'VO2':/umbral/i.test(t)?'Umbr':/sweet|sst/i.test(t)?'SST':/tempo/i.test(t)?'Tempo':'Cal';
 return/regener|recuper|Z1\b/i.test(t)?'Z1':'Z2'}
const color=x=>x.kind==='fuerza'?'var(--r-fz)':'var(--r-'+x.rank+')';

function hero(c,P){
 const cur=P.weeks.find(w=>w.first<=P.t&&P.t<=w.last)||P.weeks[P.wk],max=Math.max(1,...P.weeks.map(w=>w.tss+(w.race||0)));
 const done=P.weeks.reduce((a,w)=>a+w.done,0),n=P.weeks.reduce((a,w)=>a+w.n,0),over=P.t>c.end,pre=P.t<c.start;
 return '<div class="hp-hero"><div class="hp-hk">'+esc(cur.phase||'Ciclo de 28 días')+(over?' · ciclo terminado':pre?' · empieza el '+dm(c.start):'')+'</div><h2>'+dm(c.start)+' – '+dmy(c.end)+'</h2><div class="hp-hs">'+done+' de '+n+' sesiones hechas</div>'+
  '<div class="hp-wbars" style="grid-template-columns:repeat('+P.weeks.length+',minmax(0,1fr))">'+P.weeks.map(w=>'<button type="button" class="hp-wbar'+(w.i===P.wk?' on':'')+'" data-plwk="'+w.i+'" aria-pressed="'+(w.i===P.wk)+'" aria-label="Semana '+(w.i+1)+': '+w.tss+' TSS de bici previsto'+(w.race?' y unos '+w.race+' de prueba estimados':'')+', '+w.done+' de '+w.n+' sesiones hechas"><span class="hp-wt">'+w.tss+(w.race?'<small style="display:block;font-size:11px;white-space:nowrap">+'+w.race+' ★</small>':'')+'</span><span class="hp-wc"><span class="hp-wh" style="height:'+Math.max(8,Math.round(100*(w.tss+(w.race||0))/max))+'%"><i style="height:'+(w.n?Math.round(100*w.done/w.n):0)+'%"></i></span></span><span class="hp-wl">S'+(w.i+1)+(w.deload?' · desc.':'')+'</span><span class="hp-wn">'+w.done+'/'+w.n+(w.conf?' ✓':'')+'</span></button>').join('')+'</div>'+
  '<div class="hp-cap">Altura: TSS de bici previsto'+(P.weeks.some(w=>w.race)?', más el estimado de la prueba (★)':'')+'. Relleno: sesiones hechas.</div></div>'}

function semana(P,o){
 const w=P.weeks[P.wk],sev=P.nAl?'<span class="hp-pill sev-'+P.sevMax+'">'+P.nAl+(P.nAl===1?' alerta':' alertas')+'</span>':'<span class="hp-pill sev-ok">✓ Sin alertas</span>';
 const chip=x=>{const hole=x.corta&&!x.corta.cuenta,short=x.corta;
  return '<span class="hp-chip'+(hole?' hole':'')+(short?' cut':'')+'" style="--k:'+color(x)+'">'+corto(x)+'</span>'+(x.done?'<span class="hp-ok" aria-label="hecha">✓</span>':'')+(short?'<span class="hp-cutl">✂ '+(short.min%60?short.min+'′':short.min/60+' h')+'</span>':'')};
 const cells=P.days.map(x=>'<button type="button" class="hp-dc'+(x.date===P.sel?' sel':'')+(x.date===P.t?' today':'')+(x.date<P.t?' past':'')+'" data-hy="day" data-date="'+x.date+'" aria-label="'+esc(cap(dow(x.date))+' '+dm(x.date))+'"><span class="hp-dw">'+dow(x.date).slice(0,1).toUpperCase()+(x.date.slice(8)==='01'?'':'')+'</span><span class="hp-dn">'+Number(x.date.slice(8))+'</span><span class="hp-sh">'+esc(x.code||'—')+(x.post?'*':'')+(x.hol?' F':'')+'</span>'+
  (x.event?'<span class="hp-chip ev">★</span>':x.items.length?x.items.map(chip).join(''):'<span class="hp-chip free">libre</span>')+(x.items.some(i=>i.moved)?'<span class="hp-cutl">↔</span>':'')+(x.sev?'<span class="hp-mk sev-'+x.sev+'">'+x.mark+'</span>':'')+'</button>').join('');
 return '<div class="hp-card hp-week"><div class="hp-row hp-sp"><h2>Semana '+(P.wk+1)+' <span class="hp-note">'+dm(w.first)+' – '+dm(w.last)+(w.deload?' · descarga':'')+'</span></h2>'+sev+'</div>'+
  '<div class="hp-days" style="grid-template-columns:repeat('+P.days.length+',minmax(0,1fr))">'+cells+'</div>'+
  '<div class="hp-legend"><span><i style="background:var(--r-clave)"></i>Clave</span><span><i style="background:var(--r-secundaria)"></i>Secundaria</span><span><i style="background:var(--r-comodin)"></i>Complemento</span><span><i style="background:var(--r-fz)"></i>Fuerza</span></div>'+
  fold('det','Detalles de la semana','<p class="hp-note"><b>'+P.sum.hours+' h · '+P.sum.tss+' TSS de entrenamiento'+esc(P.sum.race||'')+' · '+P.sum.n+' sesiones</b></p>'+o.wkDet[P.wk]+'<p class="hp-note">M mañana · T tarde · N noche · D libre · * día tras noche · F festivo · ✂ versión corta (hueco: no cuenta) · ↔ movida · ★ prueba fija</p>'+
   '<div class="hp-row">'+btn('data-hy="resetwk" data-wi="'+P.wk+'"'+(P.conf?' disabled':''),P.armedReset?'Pulsa otra vez: se pierden tus cambios':'Volver a la propuesta de esta semana',(P.armedReset?'armed':''))+'</div>')+'</div>'}

function ficha(P){
 const d=P.day,isT=P.sel===P.t,head=(isT?'Hoy, ':'')+(isT?dow(P.sel):cap(dow(P.sel)))+' '+dm(P.sel);
 let h='<div class="hp-card hyPanel hp-day-card" data-pd="'+P.sel+'"><div class="hp-row hp-sp"><h2>'+head+'</h2><span class="hp-note">'+P.turno+' · '+P.hours+' h disponibles</span></div>'+P.dayAlerts;
 const tile=(v,l)=>'<div><b>'+v+'</b><span>'+l+'</span></div>';
 if(P.event)h+='<div class="hp-ev"><div class="hp-row hp-sp"><b>★ '+esc(P.event.name)+'</b><span class="hp-pill">Prueba '+esc(P.event.prio)+' · fija</span></div>'+(P.event.est?'<div class="hp-kv">'+tile(P.event.est.h,{prevista:'duración prevista',pacing:'según Pacing',estimada:'duración estimada'}[P.event.est.src]||'duración')+tile('≈ '+P.event.est.tss,'TSS estimado')+'</div>':'<p class="hp-note">Escribe la duración en su ficha para estimar la carga.</p>')+'<p class="hp-note">'+esc(P.event.obj)+'</p></div>';
 else if(!P.sessions.length)h+='<div class="hp-sess hp-rest"><h3>'+esc(P.rest)+'</h3><p class="hp-note">'+esc(P.restObj)+'</p></div>';
 else h+=P.sessions.map(s=>{
  const past=P.sel<P.t,state=s.done?'<span class="hp-pill sev-ok">✓ Hecha</span>':past?'<span class="hp-pill sev-amarillo">No hecha</span>':'';
  const act=(a,txt,ico,dis)=>'<button type="button" class="hp-act" data-hy="'+a+'" data-id="'+s.id+'"'+(dis?' disabled':'')+'><i aria-hidden="true">'+ico+'</i>'+txt+'</button>';
  return '<div class="hp-sess" style="--k:'+color(s)+'"><div class="hp-row hp-sp"><h3>'+esc(s.type)+'</h3><span class="hp-row"><span class="hp-rk">'+(s.kind==='fuerza'?'Fuerza':RANK[s.rank])+'</span>'+state+'</span></div>'+
   '<div class="hp-kv">'+tile(s.dur,'duración')+tile(s.tss,s.est?'TSS estimado':'TSS previsto')+tile(s.h||'—',s.man?'hora fijada':'hora')+(s.done&&s.done.actH?tile(String(Math.round(s.done.actH*100)/100).replace('.',',')+' h','hechas'):'')+'</div>'+
   (s.aviso||'')+s.corta+s.chart+s.blocks+(s.objective?'<p class="hp-obj">'+esc(s.objective)+'</p>':'')+(s.notes?'<p class="hp-note">'+s.notes+'</p>':'')+s.hora+
   '<div class="hp-acts">'+act('move','Mover','↪',P.locked)+act('swap','Cambiar','⇄',P.locked)+act('unf','Imprevisto','!',P.locked)+act('avit','Avituallar','◍',!s.avit)+'</div>'+
   (s.copy?'<button type="button" class="hp-btn pri cpWoCopy" data-wo="'+s.copy+'">Copiar para Intervals</button>':'')+s.wo+'</div>'}).join('');
 if(!P.event)h+='<div class="hp-row">'+btn('data-hy="bring" data-date="'+P.sel+'"'+(P.locked?' disabled':''),'Traer '+(P.sessions.length?'otra':'una')+' sesión aquí…')+(P.undoHere&&!P.sessions.some(s=>s.corta)?btn('data-hy="undo"','↶ Deshacer'):'')+'</div>';
 if(P.lockMsg)h+='<p class="hp-note">'+P.lockMsg+'</p>';
 return h+'</div>'}

/* test próximo (7 días) y test de FTP sin resultado apuntado (21 días) */
function tests(c){
 const t=hoy(),n=num(t),out=[];let reg=[];try{reg=typeof FREG!=='undefined'&&Array.isArray(FREG)?FREG:[]}catch(e){}
 const acts=(()=>{try{return UP.cal.act||[]}catch(e){return[]}})();
 (c.weeks||[]).forEach(w=>(w.days||[]).forEach(d=>[d.session,d.secondarySession].forEach(s=>{if(!s||s.priority!=='test')return;const k=num(d.date)-n;
  if(k>=0&&k<=7)out.push('Test próximo: '+dow(d.date)+' '+dm(d.date)+' · '+s.type);
  else if(k<0&&k>=-21){if(s.dur5){if(!acts.some(a=>a&&a.d===d.date))out.push('Test del '+dm(d.date)+' sin actividad registrada')}
   else if(!reg.some(r=>r&&r.d>=d.date))out.push('Resultado pendiente: apunta el test del '+dm(d.date)+' en Settings › Registro de FTP')}})));
 return out}

function ciclo(root,c,wi,o){
 const P=o.parts,open=pedirPrep;pedirPrep=false;
 const vc=$('vcRoot'),pending=/data-hy="ppApply"/.test(o.prep),nProp=(o.prep.match(/data-hy="ppNo"/g)||[]).length;
 const ready=P.weeks.filter(w=>w.ready),rf=[];
 ready.forEach(w=>rf.push('Semana '+(w.i+1)+' por confirmar'));if(o.pend)rf.push(o.pend+(o.pend===1?' sugerencia':' sugerencias')+' por decidir');if(o.adelanto)rf.push('Aviso: valora adelantar la descarga');
 const goto=ready.filter(w=>w.i!==P.wk).map(w=>btn('data-plwk="'+w.i+'"','Ir a la semana '+(w.i+1))).join('');
  const next=num(c.start)+28,nextIso=new Date(next*864e5).toISOString().slice(0,10);
 if(open&&pending)OPEN.prep=true;
 root.innerHTML=o.banners+hero(c,P)+P.msg+semana(P,o)+(P.linea48||'')+
  (P.nAl?fold('al','Alertas de la semana',P.alerts,[],P.sevMax==='negro'||P.sevMax==='rojo'):'')+
  ficha(P)+
  fold('horas','Horas y festivo<small>'+P.turno+' · '+P.hours+' h</small>',P.avail)+P.disc+
  fold('prep','Preparación de hoy',o.prep||'<p class="hp-note">Hoy no hay propuestas.</p>',pending?[nProp+(nProp===1?' propuesta':' propuestas')+' por decidir']:[])+
  fold('rev','Revisión de la semana',(goto?'<div class="hp-row">'+goto+'</div>':'')+o.review+P.confirm,rf)+
  fold('vc','Veredicto del ciclo','<div id="plVc"></div>')+
  fold('sobre','Sobre este ciclo<small>Resumen, transición y tests</small>',o.about,tests(c))+
  (o.borrador?'<div class="hp-card hp-next"><div><b>Borrador sin generar</b><span class="hp-note">'+dm(o.borrador)+' – '+dmy(new Date((num(o.borrador)+27)*864e5).toISOString().slice(0,10))+' · se conserva mientras la app siga abierta.</span></div>'+btn('data-pl="next"','Seguir','pri')+'</div>'
   :'<div class="hp-card hp-next"><div><b>Próximo ciclo: '+dmy(nextIso)+'</b><span class="hp-note">'+(P.t>c.end?'El ciclo actual ya ha terminado.':'El ciclo actual no cambia hasta que generes el nuevo.')+'</span></div>'+btn('data-pl="next"','Preparar','pri')+'</div>')+
  o.acciones(P);
 pintaAcc();
 const slot=$('plVc');if(vc&&slot)slot.appendChild(vc)}

/* ---------- Temporada ---------- */
const FASE={general:['#4E7FA8',48],development:['#1F7A5C',66],specific:['#B58A0F',82],taper:['#D9822B',56],competition:['#B5432B',96],recovery:['#8A86A0',30],transition:['#A8A5B8',26],maintenance:['#6BA58F',44]};
function temporada(target,plan,o){
 const t=hoy(),all=(plan.before||[]).concat(plan.cycles.reduce((a,c)=>a.concat(c.weeks),[]));
 const F=[];all.forEach(w=>{const l=F[F.length-1];if(l&&l.label===w.label){l.end=w.end;l.n++}else F.push({label:w.label,key:w.key,start:w.start,end:w.end,n:1})});
 if(!F.length){target.innerHTML='<p class="hp-note">Sin fases en el periodo elegido.</p>';return}
 const now=F.find(f=>f.start<=t&&t<=f.end),i=F.indexOf(now),nx=now?F[i+1]:F[0];
 const lo=num(F[0].start),hi=num(F[F.length-1].end)+1,pc=x=>Math.max(0,Math.min(100,100*(num(x)-lo)/(hi-lo)));
 const ky=f=>/transici/i.test(f.label)?'transition':f.key,color=f=>(FASE[ky(f)]||FASE.general)[0],alt=f=>(FASE[ky(f)]||FASE.general)[1];
 const left=now&&nx?Math.max(1,Math.floor((num(nx.start)-num(t))/7)):0;
 const marks=plan.blocks.map(b=>({p:o.prio(b),x:pc(b.start),n:b.name,d:b.start})).filter(m=>m.d>=F[0].start&&m.d<=F[F.length-1].end);
 let h='<div class="hp-hero"><div class="hp-hk">Fase actual</div><h2>'+esc(now?now.label:t<F[0].start?'La temporada empieza el '+dm(F[0].start):'Temporada terminada')+'</h2>'+(left?'<div class="hp-hs">'+left+' sem. para '+esc(nx.label.toLowerCase())+'</div>':'')+
  '<div class="hp-sil"><div class="hp-marks">'+marks.map(m=>'<span style="left:'+m.x.toFixed(1)+'%" class="p'+esc(m.p)+'" title="'+esc(m.n)+'">'+esc(m.p)+'</span>').join('')+'</div><div class="hp-silb">'+F.map(f=>'<i style="flex:'+f.n+' 1 0;height:'+alt(f)+'%;background:'+color(f)+'"></i>').join('')+'</div>'+(t>=F[0].start&&t<=F[F.length-1].end?'<div class="hp-now" style="left:'+pc(t).toFixed(1)+'%"><span>Hoy</span></div>':'')+'</div>'+
  '<div class="hp-cap">La altura es orientativa para distinguir las fases: no representa la carga de entrenamiento.</div></div>';
 if(o.ask)h+='<div class="hp-ask"><p class="hp-flag">Hay objetivos que necesitan tu confirmación</p>'+o.lifecycle+'</div>';
 h+='<div class="hp-card"><h2>Fases</h2>'+F.map(f=>'<div class="hp-fase'+(f===now?' on':'')+'"><i style="background:'+color(f)+'"></i><div><b>'+esc(f.label)+(f===now?' <span class="hp-pill sev-ok">Ahora</span>':'')+'</b><span class="hp-note">'+dmy(f.start)+' – '+dmy(f.end)+'</span></div><em>'+f.n+' sem.</em></div>').join('')+
  '<p class="hp-note">Objetivo principal: <b>'+(o.main?esc(o.main.name)+' · '+dmy(o.main.start):'sin seleccionar')+'</b>'+(o.main?'':' · elígelo en «Ajustes de temporada».')+'</p>'+(plan.noAnchors?'<p class="hp-note">No hay competiciones A en el periodo: la temporada continúa con desarrollo y base aeróbica.</p>':'')+'</div>';
 if(plan.warnings.length)h+=fold('av','Avisos ('+plan.warnings.length+')',plan.warnings.map(x=>'<p class="hp-note">'+esc(x)+'</p>').join(''));
 if(!o.ask&&o.lifecycle)h+=fold('obj','Objetivos de la temporada',o.lifecycle);
 h+=fold('pru','Pruebas',o.evTable);
 if(o.learn)h+=fold('apr','Aprendizaje de ciclos anteriores',o.learn);
 /* secuencia: desde el ciclo guardado; lo anterior, solo por fechas */
 const wk=w=>'<li><span>'+dm(w.start)+'</span> '+esc(w.label)+'</li>';
 const item=(title,a,b,weeks,on)=>'<div class="hp-seqc'+(on?' on':'')+'"><b>'+title+'</b><span class="hp-note">'+dmy(a)+' – '+dmy(b)+'</span><ul>'+weeks.map(wk).join('')+'</ul></div>';
 let seq='';const B=plan.before||[];
 if(B.length)seq+=item('Antes del ciclo actual',B[0].start,B[B.length-1].end,B);
 plan.cycles.forEach((c,k)=>{const cur=c.start<=t&&t<=c.end;seq+=item(plan.anchored?(k===0?(cur?'Ciclo actual':'Último ciclo generado'):'Ciclo que empieza el '+dm(c.start)):'Ciclo '+(k+1),c.start,c.end,c.weeks,cur)});
 h+=fold('seq','Secuencia de ciclos',seq);
 target.innerHTML=h}

window.AFFPLAN={version:'v223',acciones,cerrarAcciones,shell,ciclo,sinCiclo,temporada,ver,abrir,vista:()=>VIEW};
})();
