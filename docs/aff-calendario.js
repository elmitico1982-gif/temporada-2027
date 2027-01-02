/* AFF · aff-calendario.js (v117; v204: vista Diaria «La línea») — Calendario: vistas Mensual · Diaria · Turnos
   - Las tres vistas viven en la página #p7. Mensual es la de siempre (#cal, la dibuja aff-core.js y la decora aff-turnos.js); Diaria (#caldia) la dibuja este módulo;
     Turnos (#calturnos) contiene el registro #turnos que dibuja aff-turnos.js (antes estaba en Settings).
   - La vista vigente la fija aff-nav.js con el evento «aff-view» (detail {n,v}). Si aff-nav.js no estuviera, este módulo funciona solo con AFFCAL.show().
   - Diaria: tira de la semana, turno del día, sueño/HRV/FC en reposo de la noche anterior y «Horario del día» (comidas y sesión con su hora).
     Lee la pauta de Nutrición con window.NUT (day, hora, sch, _s) y la hora de la sesión de UP.cal.ev[].h. Solo VE y EDITA lo planificado:
     las horas se guardan como ajustes de Nutrición (ov[fecha].hm / .hs), igual que su propia pantalla, y solo en días de hoy en adelante con pauta automática.
   - No toca aff-core.js, la sincronización ni el cierre. Los turnos siguen en UP.turnos (AFFTURN).
   API: AFFCAL {show(vista[,fecha]), vista(), dia(), render(), version} */
(function(){try{
const p7=document.getElementById('p7'),cal=document.getElementById('cal');
if(!p7||!cal||typeof UP==='undefined')return;
const $=id=>document.getElementById(id);
const ISO=/^\d{4}-\d{2}-\d{2}$/,DAY=864e5;
const u=iso=>Date.parse(iso+'T00:00:00Z');
const addD=(iso,n)=>new Date(u(iso)+n*DAY).toISOString().slice(0,10);
const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const mon=iso=>addD(iso,-((new Date(u(iso)).getUTCDay()+6)%7));
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const longD=iso=>cap(new Date(u(iso)).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}));
const shortD=iso=>new Date(u(iso)).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const nn=v=>v!=null&&v!==''&&isFinite(v);
const fmt=(v,d)=>{try{return typeof f==='function'?f(+v,d):(+v).toFixed(d).replace('.',',')}catch(e){return String(v)}};
const svg=(d,s)=>'<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
const IC={left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
 meal:'<path d="M7 3v8a2 2 0 0 0 2 2v8M7 3v6M11 3v6M9 3v6M17 3c-2 2-2.5 5-2.5 8h2.5v10"/>',bike:'<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9l3 8M13 6h3"/>',
 dumb:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'};

/* ---------- estado ---------- */
const VIEWS=['mes','dia','turnos'];
const V={v:'mes',day:todayISO(),edit:null,err:'',pin:false};
const NAME={M:'Mañana',T:'Tarde',N:'Noche',D:'Libre'},LET={M:'M',T:'T',N:'N',D:'L'};
const T=()=>window.AFFTURN&&typeof AFFTURN.get==='function'?AFFTURN:null;
const chip=(c,ring,big)=>'<i class="tn-sh '+c+(ring?' ring':'')+(big?' big':'')+'" aria-hidden="true">'+(LET[c]||c)+'</i>';

/* ---------- contenedores ---------- */
let dia=$('caldia'),tur=$('calturnos');
if(!dia){dia=document.createElement('div');dia.id='caldia';dia.className='cv-off';cal.insertAdjacentElement('afterend',dia)}
if(!tur){tur=document.createElement('div');tur.id='calturnos';tur.className='cv-off';dia.insertAdjacentElement('afterend',tur);
 const h=$('turnos');if(h)tur.appendChild(h)}
const PANES={mes:cal,dia:dia,turnos:tur};
function paint(){VIEWS.forEach(k=>{const e=PANES[k];if(!e)return;const on=k===V.v;e.classList.toggle('cv-off',!on);if(on)e.removeAttribute('inert');else e.setAttribute('inert','')});p7.setAttribute('data-cv',V.v)}

/* ---------- cabecera: subtítulo de la vista (mismo sitio que la fecha en las demás pantallas) ---------- */
function dateNow(){const d=new Date(),W=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],M=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
 return W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()}
let sub=false;
function header(onP7){
 const dd=$('dd');if(!dd)return;
 if(onP7){sub=true;dd.textContent=V.v==='mes'?'Vista mensual':V.v==='dia'?longD(V.day):'Registro de turnos'}
 else if(sub){sub=false;dd.textContent=dateNow()}}

/* ---------- datos de Nutrición (solo lectura salvo setHour) ---------- */
const nutS=()=>{try{return window.NUT&&typeof NUT._s==='function'?NUT._s():null}catch(e){return null}};
const MEALS=[['des','Desayuno'],['com','Comida'],['mer','Merienda'],['cen','Cena']];
const HHMM=/^([01]?\d|2[0-3]):[0-5]\d$/;
const toMin=x=>{if(typeof x==='string'&&HHMM.test(x.trim())){const p=x.trim().split(':');return +p[0]*60+ +p[1]}return typeof x==='number'&&isFinite(x)?x:null};
const pad=n=>String(n).padStart(2,'0');
const hhmm=x=>{const m=toMin(x);return m==null?'':pad(Math.floor(m/60)%24)+':'+pad(m%60)};
function comidasReg(){try{return JSON.parse(localStorage.getItem('comidas')||'{}')||{}}catch(e){return{}}}
/* v287: lo previsto que se ha cancelado en el Planificador sale como «Cancelada». Lo hecho (k:'a') viene siempre de Intervals y no se toca.
   Si su evento ya no está en la lista (día pasado, movida o borrada en Intervals), se añade desde el Planificador (synt). */
const calV=()=>{try{return(window.AFFPREV?AFFPREV.cal():UP.cal)||{}}catch(e){return UP.cal||{}}};
function marca(iso,L){try{
 if(!window.AFFP||!AFFP.noHago)return L;
 const no=AFFP.noHago(iso)||{},ty=a=>({b:'bici',f:'fuerza'})[kind(a)]||'',out=(L||[]).filter(a=>!a.synt);
 const hecha=t=>out.some(a=>a.k!=='p'&&ty(a)===t);
 out.forEach(a=>{if(a.k==='p')a.canc=no[ty(a)]?1:0});
 (AFFP.canceladas?AFFP.canceladas(iso):[]).forEach(x=>{
  if(hecha(x.ty)||out.some(a=>a.canc&&!a.synt&&ty(a)===x.ty))return;
  if(x.de!==iso&&(calV().plan||[]).some(p=>p&&p.d===x.de&&ty(Object.assign({k:'p'},p))===x.ty))return; /* ya sale en su día de Intervals */
  out.push({k:'p',synt:1,canc:1,d:iso,n:x.n,ty:x.ty,s:x.s,tss:x.tss})});
 /* v288: las pasadas sin hacer; dentro de un ciclo, según la revisión semanal; fuera, los eventos de Intervals sin emparejar */
 if(iso<todayISO()){const N=AFFP.noHechas?AFFP.noHechas(iso):[],E=N||((UP.cal&&UP.cal.ev)||[]).filter(e=>e&&e.d===iso&&!e.pa&&!hecha(e.ty));
  E.forEach(x=>{if(!out.some(a=>a.k==='p'&&!a.synt&&ty(a)===x.ty))out.push({k:'p',synt:1,d:iso,n:x.n,ty:x.ty,s:x.s,tss:x.tss})})}
 return out}catch(e){console.error('AFFCANC',e);return L}}
window.AFFCANC={marca,plan:iso=>(calV().plan||[]).filter(a=>a&&a.d===iso).map(a=>Object.assign({k:'p'},a))};
function actsOf(iso){
 const by=!UP.cal&&typeof CLN!=='undefined'&&CLN.by&&CLN.by[iso];if(Array.isArray(by))return by;
 const c=UP.cal?calV():{};return marca(iso,[].concat((c.act||[]).filter(a=>a&&a.d===iso).map(a=>Object.assign({k:'a'},a)),(c.plan||[]).filter(a=>a&&a.d===iso).map(a=>Object.assign({k:'p'},a))))}
const evOf=(iso,ty)=>((UP.cal&&UP.cal.ev)||[]).find(x=>x&&x.d===iso&&(!ty||x.ty===ty))||null;
function wellVal(arr,iso){try{const i=Math.round((u(iso)-B0)/DAY);if(!arr||i<0||i>=arr.length)return null;const v=arr[i];return nn(v)?+v:null}catch(e){return null}}
function canEdit(iso){const s=nutS(),pl=s&&s.plan&&s.plan[iso];return !!(pl&&pl.auto&&!(s.man&&s.man[iso])&&iso>=todayISO())}
/* Misma escritura que la pantalla de Nutrición (applyHr): ajuste en ov[fecha], se regenera el día y se guarda. Devuelve '' si va bien o el motivo. */
function setHour(iso,id,val){
 const s=nutS();if(!s||!window.NUT||typeof NUT.gen!=='function')return'Nutrición no está disponible.';
 if(!canEdit(iso))return'Solo se pueden cambiar las horas de hoy en adelante y con pauta automática.';
 if(val!==''&&!HHMM.test(val))return'Hora no válida.';
 s.ov=s.ov||{};const had=s.ov[iso]?JSON.parse(JSON.stringify(s.ov[iso])):null,o=s.ov[iso]||(s.ov[iso]={});
 if(id==='hS'){if(val==='')delete o.hs;else o.hs=val}
 else{o.hm=o.hm||{};if(val==='')delete o.hm[id];else o.hm[id]=val;if(!Object.keys(o.hm).length)delete o.hm}
 if(!Object.keys(o).length)delete s.ov[iso];
 try{const g=NUT.gen(iso);if(!g)throw new Error('sin pauta');s.plan[iso]=g;NUT.refresh()}
 catch(e){console.error('AFFCAL setHour',e);if(had)s.ov[iso]=had;else delete s.ov[iso];return'No se pudo recalcular el día; la hora no se ha cambiado.'}
 return''}

/* ---------- vista Diaria «La línea» (v204) ---------- */
const COL={cl:'#B5432B',se:'#B58A0F',co:'#1F7A5C',fz:'#5B5BD6',sr:'#74717F'};
const pa=(k,s)=>'<svg width="'+(s||16)+'" height="'+(s||16)+'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+({l:'M10 4L6 8L10 12',r:'M6 4L10 8L6 12',chk:'M3 8.5L6.5 12L13 4.5',x:'M4 4L12 12M12 4L4 12',pen:'M3 13H5.5L13 5.5L10.5 3L3 10.5Z'}[k])+'"/></svg>';
const ico=k=>'<svg width="22" height="22" viewBox="-11 -11 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+({bike:'<circle cx="-6" cy="3" r="4"/><circle cx="6.5" cy="3" r="4"/><path d="M-6,3L-2.5,-4H4L6.5,3M-2.5,-4L0,3L4,-4M3,-7H6"/>',dumb:'<path d="M-6,-5V5M-9,-3V3M6,-5V5M9,-3V3M-6,0H6"/>',pulse:'<path d="M-9,0h4l2,-6 4,12 2,-6h6"/>',meal:'<path d="M-5,-8V-2A3,3 0 0 0 1,-2V-8M-2,-8V8M6,8V-8C3,-6 3,-1 3,1H6"/>'}[k])+'</svg>';
const dur=s=>{const m=Math.round(s/60);if(m<60)return m+' min';return Math.floor(m/60)+' h'+(m%60?' '+pad(m%60):'')};
const mil=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const corto=iso=>cap(new Date(u(iso)).toLocaleDateString('es-ES',{weekday:'short',timeZone:'UTC'}).replace('.',''))+' '+(+iso.slice(8))+' '+new Date(u(iso)).toLocaleDateString('es-ES',{month:'short',timeZone:'UTC'}).replace('.','').slice(0,3);
const planDia=d=>{try{return window.AFFP&&AFFP.horaDia?AFFP.horaDia(d):null}catch(e){return null}};
const nowHM=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
/* tipo de sesión: lo hecho, por el tipo de la actividad; lo planificado, por su evento y, si no, por el nombre */
function kind(a){
 if(a.k!=='p')return a.ty==='bici'?'b':a.ty==='fuerza'?'f':'o';
 if(a.synt||a.pv)return a.ty==='fuerza'?'f':'b';
 const e=(calV().ev||[]).find(x=>x&&x.d===a.d&&x.n===a.n);if(e)return e.ty==='fuerza'?'f':'b';
 return /fuerza/i.test(a.n||'')?'f':'b'}
function rank(a){const k=kind(a);if(k==='f')return'fz';if(k==='o')return'sr';const m=/^\s*\[(CLAVE|SEC|COM)\]/i.exec(a.n||'');return m?{CLAVE:'cl',SEC:'se',COM:'co'}[m[1].toUpperCase()]:'sr'}
/* sesiones del día con su hora PREVISTA: la del Planificador y, si no la tiene, la del evento de Intervals (como Nutrición v202) */
function sesiones(iso){
 const acts=actsOf(iso),ph=planDia(iso),evs=(calV().ev||[]).filter(e=>e&&e.d===iso),used=[],usedP={};
 const ty=a=>({b:'bici',f:'fuerza'})[kind(a)]||null,ev=acts.map(()=>null);
 const take=(i,fn)=>{if(ev[i])return;const e=evs.find(x=>used.indexOf(x)<0&&(x.ty||'bici')===ty(acts[i])&&fn(x,acts[i]));if(e){ev[i]=e;used.push(e)}};
 acts.forEach((a,i)=>take(i,(x,a)=>a.k==='p'?x.n===a.n:!!(x.ac&&x.ac.n===a.n&&Math.abs((+x.ac.s||0)-(+a.s||0))<60)));
 acts.forEach((a,i)=>{if(a.k!=='p'&&a.tp!=null)take(i,()=>true)});
 return acts.map((a,i)=>{const t=ty(a),e=ev[i];let h='';
  if(t&&ph&&ph[t]&&!usedP[t]&&(e||a.k==='p')){h=hhmm(ph[t].h);usedP[t]=1}
  if(!h&&e)h=hhmm(e.h);
  const ps=a.k==='p'?+a.s||0:+a.sp||(e&&+e.s)||0;
  return{a,h,ps}})}
const fin=(h,s)=>h&&s>0?hhmm(Math.min(1439,toMin(h)+Math.round(s/60))):'';

function items(iso){
 const ed=canEdit(iso),s=nutS(),pl=s&&s.plan&&s.plan[iso],tod=todayISO(),out=[];
 const ov=(s&&s.ov&&s.ov[iso])||{},reg=comidasReg()[iso]||{};
 let snap=null;try{snap=window.NUT&&NUT.day?NUT.day(iso):null}catch(e){}
 /* «cerrada» = tomada (✔) y sin bloquear, como en Nutrición */
 const cerrada=id=>{if(s&&s.date===iso&&window.AFFCERRAR)try{return!!AFFCERRAR.cerrada(id)}catch(e){}return!!(snap&&snap.hec&&snap.hec[id]===1&&!(snap.lock&&snap.lock[id]))};
 if(window.NUT&&pl)MEALS.concat([['sna','Snack']]).forEach(([id,name])=>{
  const m=snap&&snap.m&&snap.m[id],c=(pl.comidas&&pl.comidas[id])||null,sna=id==='sna';
  if(sna?!(m?m.on:c&&c.on):!m&&!c)return;
  const hora=NUT.hora(iso,id),real=Array.isArray(reg[id])&&reg[id].length>0,on=cerrada(id);
  out.push({t:'m',id,name,hora,min:toMin(hora),ed:ed&&!sna,sna,
   st:on||(iso<tod&&real)?'done':real?'reg':'pend',
   sub:[c&&c.rol==='pre'?'Previa':c&&c.rol==='post'?'Posterior':'',on?'Cerrada':real?'Registrada':'Sin registrar',ov.hm&&ov.hm[id]?'hora fijada':''].filter(Boolean).join(' · ')})});
 sesiones(iso).forEach(x=>{const a=x.a,p=a.k==='p',canc=!!a.canc,miss=canc||(p&&iso<tod),k=kind(a);if(canc)x.h='';
  const line=[miss?'':p?'Planificada':'Hecha',a.s>0?dur(a.s):'',nn(a.tss)?mil(a.tss)+' TSS':''].filter(Boolean).join(' · ');
  const end=fin(x.h,x.ps),rango=x.h?x.h+(end?' – '+end:''):'';
  out.push({t:'s',a,k,p,miss,canc,line,min:toMin(x.h),time:canc?'':p?(rango||'Sin hora'):(rango?'Prevista '+rango:'')})});
 out.sort((a,b)=>(a.min==null)-(b.min==null)||(a.min||0)-(b.min||0));
 if(iso===tod&&out.some(o=>o.min!=null)){const n=toMin(nowHM());let i=out.findIndex(o=>o.min==null||o.min>n);if(i<0)i=out.length;out.splice(i,0,{t:'now',h:nowHM()})}
 return out}
const rail=(inner,first,last)=>'<span class="dr-rail'+(first?' first':'')+(last?' last':'')+'">'+inner+'</span>';
function itemHtml(o,iso,first,last){
 if(o.t==='now')return'<div class="dr-now">'+rail('<i></i>',first,last)+'<span class="ln"></span><span class="tx">Ahora, '+o.h+'</span></div>';
 if(o.t==='s'){
  const c=COL[rank(o.a)];
  return'<div class="dr-r ses">'+rail('<span class="dr-n'+(o.p?' pl':'')+'" style="'+(o.p?'color:'+c+';border-color:'+c:'background:'+c)+'">'+ico(o.k==='f'?'dumb':o.k==='b'?'bike':'pulse')+'</span>',first,last)
   +'<div class="dr-s '+(o.miss?'miss':o.p?'pl':'done')+'"'+(o.miss?'':o.p?' style="border-color:'+c+'"':' style="background:'+c+'"')+'><div class="hd"><div><b>'+E(String(o.a.n||'Sesión').replace(/^\s*\[(CLAVE|SEC|COM)\]\s*/i,''))+'</b><span>'+E(o.line)+'</span></div>'
   +(o.miss?'<span class="dr-miss">'+(o.canc?'Cancelada':'✕ No hecha')+'</span>':o.p?'':pa('chk'))+'</div>'+(o.time?'<strong>'+E(o.time)+'</strong>':'')+'</div></div>'}
 const sel=!!(V.edit&&V.edit.iso===iso&&V.edit.id===o.id),hora=o.hora||'Sin hora';
 const node=o.st==='done'?'<span class="dr-n done">'+pa('chk',18)+'</span>':'<span class="dr-n meal '+o.st+'">'+ico('meal')+'</span>';
 const t=sel?'':o.ed?'<button type="button" class="dr-t" data-dr-t="'+o.id+'" aria-label="Cambiar la hora de '+E(o.name)+', '+E(hora)+'">'+E(hora)+pa('pen')+'</button>':'<span class="dr-t ro">'+E(hora)+'</span>';
 const main='<div class="dr-r">'+rail(node,first,last)+'<div class="dr-m"><b>'+E(o.name)+'</b><span>'+E(o.sub)+'</span></div>'+t+'</div>';
 if(!sel)return main;
 return'<div class="dr-edit">'+main+'<div class="dr-ed"><input type="time" step="60" id="dyIn" value="'+E(hhmm(o.hora))+'" aria-label="Hora de '+E(o.name)+'"><button type="button" class="dr-b ok" data-dr="ok">OK</button><button type="button" class="dr-b" data-dr="auto">Auto</button><button type="button" class="dr-b x" data-dr="x" aria-label="Cancelar">'+pa('x')+'</button></div></div>'}
function linea(iso){
 const ed=canEdit(iso),s=nutS(),pl=s&&s.plan&&s.plan[iso],tod=todayISO(),L=items(iso),hasS=L.some(o=>o.t==='s');
 const note=t=>'<p class="dr-note">'+E(t)+'</p>';
 let h=L.length?'<div class="dr-card">'+L.map((o,i)=>itemHtml(o,iso,i===0,i===L.length-1)).join('')+'</div>'
  :'<div class="dr-card"><p class="dr-empty">'+(window.NUT?'No hay pauta de Nutrición ni sesiones para este día.':'Nutrición no está disponible.')+'</p></div>';
 if(V.err)h+='<p class="dr-err" role="alert">'+E(V.err)+'</p>';
 if(L.length&&!hasS)h+=note('Sin sesiones este día.');
 if(iso<tod)h+=note('Día pasado: las horas son de consulta.');
 else if(!pl)h+=note('Sin pauta de Nutrición para este día: solo se ve lo planificado. La pauta aparece al abrir el día en Nutrición.');
 else if(!ed)h+=note('Pauta manual: las horas se cambian en Nutrición.');
 else h+=note(planDia(iso)?'La hora de las sesiones se fija en el Planificador. Las comidas que aún no has tomado se recolocan solas y las horas de comida que fijes a mano se respetan.'
   :'Este día no tiene sesión en el Planificador: se usa la hora del evento de Intervals. Las horas de comida que fijes a mano se respetan.');
 /* lo escucha aff-horasesion.js (v158): abre el Planificador en este día */
 if(iso>=tod&&window.AFFP&&AFFP.abrirPropuesta)h+='<button type="button" class="dr-plan" data-hs="plan">Abrir en el Planificador</button>';
 return h}
function renderDia(){
 if(!dia)return;
 const iso=ISO.test(V.day)?V.day:todayISO(),tod=todayISO(),w0=mon(iso),t=T(),code=t?t.get(iso):null,post=!!(t&&t.post&&t.post(iso));
 const badge=(c,ring,big)=>c?'<i class="dr-tn '+c+(ring?' post':'')+(big?' big':'')+'" aria-hidden="true">'+LET[c]+'</i>':'<i class="dr-tn none'+(big?' big':'')+'" aria-hidden="true">'+(big?'–':'')+'</i>';
 let h='<div class="dr-week"><button type="button" class="dr-nb" data-dr="prev" aria-label="Semana anterior">'+pa('l')+'</button><div class="dr-strip" role="group" aria-label="Días de la semana">';
 for(let i=0;i<7;i++){const d=addD(w0,i),c=t?t.get(d):null,po=!!(c&&t.post&&t.post(d));
  h+='<button type="button" class="dr-d'+(d===iso?' sel':'')+(d===tod?' tod':'')+'" data-dr-d="'+d+'" aria-pressed="'+(d===iso)+'" aria-label="'+E(longD(d))+(c?', turno '+NAME[c].toLowerCase():', sin turno')+(po?' (día tras noche)':'')+(d===tod?', hoy':'')+'"><small>'+'LMXJVSD'[i]+'</small><b>'+(+d.slice(8))+'</b>'+badge(c,po)+'</button>'}
 h+='</div><button type="button" class="dr-nb" data-dr="next" aria-label="Semana siguiente">'+pa('r')+'</button></div>';
 let sv=wellVal(BI&&BI.sl,iso);if(sv!=null&&sv>24)sv=sv/3600;
 const hv=wellVal(BI&&BI.hrv,iso),rv=wellVal(BI&&BI.rhr,iso),title=code?(code==='D'?'Día libre':'Turno de '+NAME[code].toLowerCase()):'Sin turno';
 h+='<div class="dr-hero"><div class="h1">'+badge(code,post,1)+'<div class="tt"><b>'+title+'</b><span>'+E(corto(iso))+'</span>'+(post?'<span>Día tras noche</span>':'')+'</div><button type="button" data-dr="turno">'+(code?'Turnos':'Añadir en Turnos')+'</button></div><div class="h2">'
  +(iso>tod?'<p>Sueño, HRV y FC en reposo: aún sin datos.</p>':[[sv!=null?fmt(sv,1)+' h':'—','sueño'],[hv!=null?fmt(hv,0)+' ms':'—','HRV'],[rv!=null?fmt(rv,0)+' lpm':'—','FC en reposo']].map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join(''))+'</div></div>'
  +linea(iso);
 const act=document.activeElement,keep=act&&dia.contains(act)&&act.id==='dyIn';
 dia.innerHTML='<div class="dr">'+h+'</div>';
 if(V.edit){const i=$('dyIn');if(i&&(keep||V.edit.focus)){try{i.focus()}catch(e){}V.edit.focus=false}}
 header(V.v&&p7&&!p7.classList.contains('hidden'))}

dia.addEventListener('click',e=>{
 const d=e.target.closest('[data-dr-d]');if(d){V.day=d.dataset.drD;V.edit=null;V.err='';renderDia();return}
 const b=e.target.closest('[data-dr]');
 if(b){const a=b.dataset.dr;
  if(a==='prev'||a==='next'){V.day=addD(V.day,a==='prev'?-7:7);V.edit=null;V.err='';renderDia();return}
  if(a==='turno'){if(window.AFFTURN&&AFFTURN.openSettings)AFFTURN.openSettings(V.day);return}
  if(a==='x'){V.edit=null;V.err='';renderDia();return}
  if(a==='ok'||a==='auto'){if(!V.edit)return;const i=$('dyIn'),val=a==='auto'?'':String(i&&i.value||'').trim();
   if(a==='ok'&&val===''){V.err='Escribe una hora o pulsa «Auto» para quitar la que fijaste.';renderDia();return}
   V.err=setHour(V.edit.iso,V.edit.id,val);if(!V.err)V.edit=null;renderDia();return}}
 const t=e.target.closest('[data-dr-t]');
 if(t){V.edit={iso:V.day,id:t.dataset.drT,focus:true};V.err='';renderDia()}});
dia.addEventListener('keydown',e=>{
 if(!V.edit)return;
 if(e.key==='Escape'){e.preventDefault();V.edit=null;V.err='';renderDia()}
 else if(e.key==='Enter'&&e.target&&e.target.id==='dyIn'){e.preventDefault();const b=dia.querySelector('[data-dr="ok"]');if(b)b.click()}});

/* ---------- cambio de vista ---------- */
function setView(v){
 if(!VIEWS.includes(v))v='mes';
 const was=V.v;V.v=v;V.edit=null;V.err='';
 if(v==='dia'&&was!=='dia'&&!V.pin){const s=String((typeof CLN!=='undefined'&&CLN.sel)||'').slice(0,10);if(ISO.test(s))V.day=s}
 V.pin=false;paint();
 if(v==='dia')renderDia();
 else if(v==='turnos'){try{if(window.AFFTURN&&AFFTURN.render)AFFTURN.render()}catch(e){console.error('AFFCAL',e)}}
 else{try{if(typeof window.cal==='function')window.cal()}catch(e){console.error('AFFCAL',e)}}
 header(!p7.classList.contains('hidden'))}
document.addEventListener('aff-view',e=>{
 const d=e.detail||{};
 if(d.n===7){header(true);setView(d.v||V.v)}
 else header(false)});
/* abrir una vista desde fuera (p. ej. «Ver el día ›», «Añadir en Turnos» del Planificador o de Bienestar) */
function show(v,iso){
 if(!VIEWS.includes(v))v='mes';
 if(v==='dia'&&iso&&ISO.test(iso)){V.day=iso;V.pin=true}
 if(window.AFFNAV&&typeof AFFNAV.view==='function')AFFNAV.view(7,v);
 else{try{if(typeof tab==='function')tab(7)}catch(e){console.error('AFFCAL',e)}setView(v)}
}
document.addEventListener('aff-turnos',()=>{if(V.v==='dia')renderDia()});

paint();
window.AFFCAL={show,vista:()=>V.v,dia:()=>V.day,render:()=>{if(V.v==='dia')renderDia()},version:'v204'};
}catch(e){console.error('AFFCAL (aff-calendario.js)',e)}})();
