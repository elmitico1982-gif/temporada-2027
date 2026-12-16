/* AFF · aff-calendario.js (v117, fase 1.14d) — Calendario: vistas Mensual · Diaria · Turnos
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
function actsOf(iso){
 const by=typeof CLN!=='undefined'&&CLN.by&&CLN.by[iso];if(Array.isArray(by))return by;
 const c=UP.cal||{};return[].concat((c.act||[]).filter(a=>a&&a.d===iso).map(a=>Object.assign({k:'a'},a)),(c.plan||[]).filter(a=>a&&a.d===iso).map(a=>Object.assign({k:'p'},a)))}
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

/* ---------- vista Diaria ---------- */
function rowHtml(r,ed){
 const sel=V.edit&&V.edit.iso===r.iso&&V.edit.id===r.id;
 let t;
 if(sel)t='<span class="dy-ed"><input type="time" step="60" id="dyIn" value="'+E(hhmm(r.hora))+'" aria-label="Hora de '+E(r.name)+'"><button type="button" class="dy-b ok" data-dy="ok">OK</button><button type="button" class="dy-b" data-dy="auto">Auto</button><button type="button" class="dy-b" data-dy="x" aria-label="Cancelar">'+svg('<path d="M6 6l12 12M18 6 6 18"/>',16)+'</button></span>';
 else if(r.hora||r.edit)t=ed&&r.edit?'<button type="button" class="dy-t" data-dy-t="'+r.id+'" aria-label="Editar hora '+E(r.hora||'(sin hora)')+' de '+E(r.name)+'"><span>'+E(r.hora||'Sin hora')+'</span>'+svg(IC.edit,14)+'</button>':'<span class="dy-t ro">'+E(r.hora||'Sin hora')+'</span>';
 else t='<span class="dy-t ro">Sin hora</span>';
 return'<div class="dy-r'+(r.cls?' '+r.cls:'')+(sel?' edit':'')+'"><span class="dy-i">'+svg(IC[r.ic]||IC.meal,20)+'</span><div class="dy-m"><div class="dy-n"><b>'+E(r.name)+'</b>'+(r.pills||'')+'</div>'+(r.meta?'<small>'+r.meta+'</small>':'')+'</div>'+t+'</div>'}
function horario(iso){
 const ed=canEdit(iso),s=nutS(),pl=s&&s.plan&&s.plan[iso],tod=todayISO(),rows=[];
 const ov=(s&&s.ov&&s.ov[iso])||{},reg=comidasReg()[iso]||{};
 let snap=null;try{snap=window.NUT&&NUT.day?NUT.day(iso):null}catch(e){}
 const nut=!!(window.NUT&&pl);
 if(nut)MEALS.forEach(([id,name])=>{
  const m=snap&&snap.m&&snap.m[id];if(!m&&!(pl.comidas&&pl.comidas[id]))return;
  const c=(pl.comidas&&pl.comidas[id])||{},hora=NUT.hora(iso,id),took=(Array.isArray(reg[id])&&reg[id].length)||(snap&&snap.hec&&snap.hec[id]===1);
  const rol=c.rol==='pre'?'<span class="dy-p pre">Previa</span>':c.rol==='post'?'<span class="dy-p post">Posterior</span>':'';
  rows.push({id,iso,name,hora,edit:true,ic:'meal',pills:rol,meta:'<span class="dy-st'+(took?' ok':'')+'"><i></i>'+(took?'Registrada':'Sin registrar')+'</span>'+(ov.hm&&ov.hm[id]?' · hora fijada':''),min:toMin(hora)});
 });
 /* sesiones del día: la de bici lleva la hora (UP.cal.ev[].h); si Nutrición tiene hora de sesión propia, manda la suya */
 const acts=actsOf(iso),ev=evOf(iso,'bici');let sch=null;try{sch=window.NUT&&pl&&NUT.sch?NUT.sch(iso):null}catch(e){}
 let first=true;
 acts.forEach(a=>{
  const p=a.k==='p',doneA=!p,miss=p&&iso<tod,bici=(a.ty==='bici'||(p&&!/fuerza/i.test(a.n||''))),
   pill=doneA?'<span class="dy-p done">Realizado</span>':miss?'<span class="dy-p miss">No hecha</span>':'<span class="dy-p plan">Planificada</span>';
  let hora='',isMain=bici&&first;
  if(isMain){first=false;hora=hhmm(ov.hs)||hhmm(ev&&ev.h)||hhmm(sch&&sch.hs)||''}
  else if(!bici){const e2=evOf(iso,'fuerza');hora=hhmm(e2&&e2.h)}
  const dur=a.s>0?(typeof hm==='function'?hm(a.s/3600):Math.round(a.s/60)+' min'):'';
  rows.push({id:isMain?'hS':'x'+rows.length,iso,name:a.n||'Sesión',hora,edit:isMain&&!!pl,ic:bici?'bike':'dumb',cls:'ses',pills:pill,meta:E(dur)+(isMain&&ov.hs?' · hora fijada':''),min:toMin(hora)});
 });
 if(!rows.length)return'<p class="dy-empty">'+(window.NUT?'No hay pauta de Nutrición ni sesiones para este día.':'Nutrición no está disponible.')+'</p>';
 rows.sort((a,b)=>(a.min==null)-(b.min==null)||(a.min||0)-(b.min||0));
 return rows.map(r=>rowHtml(r,ed)).join('')+(V.err?'<p class="dy-err" role="alert">'+E(V.err)+'</p>':'')
  +'<p class="dy-note">'+(ed?'Al cambiar la hora del entreno, las comidas que aún no has tomado se recolocan solas. Las horas que fijes a mano se respetan.'
   :(iso<tod?'Día pasado: las horas son de consulta.':pl&&!pl.auto?'Pauta manual: las horas se cambian en Nutrición.':!pl?'Sin pauta automática de Nutrición para este día: solo se ve lo planificado.':'Pauta manual: las horas se cambian en Nutrición.'))+'</p>'}
function renderDia(){
 if(!dia)return;
 const iso=ISO.test(V.day)?V.day:todayISO(),tod=todayISO(),w0=mon(iso),t=T(),code=t?t.get(iso):null,post=t&&t.post?t.post(iso):false;
 let h='<div class="dy-nav"><button type="button" class="dy-nb" data-dy="prev" aria-label="Semana anterior">'+svg(IC.left,20)+'</button><span>'+(+w0.slice(8))+' – '+shortD(addD(w0,6))+'</span><button type="button" class="dy-nb" data-dy="next" aria-label="Semana siguiente">'+svg(IC.right,20)+'</button></div>'
  +'<div class="dy-strip" role="group" aria-label="Días de la semana">';
 for(let i=0;i<7;i++){const d=addD(w0,i),c=t?t.get(d):null;
  h+='<button type="button" class="dy-d'+(d===iso?' sel':'')+(d===tod?' tod':'')+'" data-dy-d="'+d+'" aria-pressed="'+(d===iso)+'" aria-label="'+E(longD(d))+(c?', turno '+NAME[c].toLowerCase():', sin turno')+(d===tod?', hoy':'')+'"><small>'+'LMXJVSD'[i]+'</small><b>'+(+d.slice(8))+'</b>'+(c?chip(c,t.post(d)):'<i class="tn-sh none" aria-hidden="true">·</i>')+'</button>'}
 h+='</div>';
 let sv=wellVal(BI&&BI.sl,iso);if(sv!=null&&sv>24)sv=sv/3600;
 const hv=iso>tod?null:wellVal(BI&&BI.hrv,iso),rv=iso>tod?null:wellVal(BI&&BI.rhr,iso);if(iso>tod)sv=null;
 h+='<div class="card dy-c"><h2>Turno del día</h2><div class="dy-tn">'+(code?chip(code,post,1)+'<span>'+NAME[code]+(post?' <em>día tras noche</em>':'')+'</span>':'<span class="dy-sin">Sin turno registrado</span><button type="button" class="tn-go dy-go" data-dy="turno">Añadir en Turnos</button>')+'</div>'
  +'<div class="dy-tiles"><div>'+svg(IC.moon,16)+'<small>Sueño</small><b>'+(sv!=null?fmt(sv,1)+' <i>h</i>':'—')+'</b></div><div>'+svg(IC.pulse,16)+'<small>HRV</small><b>'+(hv!=null?fmt(hv,0):'—')+'</b></div><div>'+svg(IC.heart,16)+'<small>FC reposo</small><b>'+(rv!=null?fmt(rv,0)+' <i>lpm</i>':'—')+'</b></div></div>'
  +'<p class="dy-note">Datos de la noche anterior, mostrados en la fecha del día.'+(iso>tod?' Aún no hay datos.':'')+'</p></div>'
  +'<div class="card dy-c"><div class="dy-ch"><h2>Horario del día</h2>'+(canEdit(iso)?'<span>Toca una hora para editarla</span>':'')+'</div>'+horario(iso)+'</div>';
 const act=document.activeElement,keep=act&&dia.contains(act)&&act.id==='dyIn';
 dia.innerHTML='<div class="dy">'+h+'</div>';
 if(V.edit){const i=$('dyIn');if(i&&(keep||V.edit.focus)){try{i.focus()}catch(e){}V.edit.focus=false}}
 header(V.v&&p7&&!p7.classList.contains('hidden'))}

dia.addEventListener('click',e=>{
 const d=e.target.closest('[data-dy-d]');if(d){V.day=d.dataset.dyD;V.edit=null;V.err='';renderDia();return}
 const b=e.target.closest('[data-dy]');
 if(b){const a=b.dataset.dy;
  if(a==='prev'||a==='next'){V.day=addD(V.day,a==='prev'?-7:7);V.edit=null;V.err='';renderDia();return}
  if(a==='turno'){if(window.AFFTURN&&AFFTURN.openSettings)AFFTURN.openSettings(V.day);return}
  if(a==='x'){V.edit=null;V.err='';renderDia();return}
  if(a==='ok'||a==='auto'){if(!V.edit)return;const i=$('dyIn'),val=a==='auto'?'':String(i&&i.value||'').trim();
   if(a==='ok'&&val===''){V.err='Escribe una hora o pulsa «Auto» para quitar la que fijaste.';renderDia();return}
   V.err=setHour(V.edit.iso,V.edit.id,val);if(!V.err)V.edit=null;renderDia();return}}
 const t=e.target.closest('[data-dy-t]');
 if(t){V.edit={iso:V.day,id:t.dataset.dyT,focus:true};V.err='';renderDia()}});
dia.addEventListener('keydown',e=>{
 if(!V.edit)return;
 if(e.key==='Escape'){e.preventDefault();V.edit=null;V.err='';renderDia()}
 else if(e.key==='Enter'&&e.target&&e.target.id==='dyIn'){e.preventDefault();const b=dia.querySelector('[data-dy="ok"]');if(b)b.click()}});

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
window.AFFCAL={show,vista:()=>V.v,dia:()=>V.day,render:()=>{if(V.v==='dia')renderDia()},version:'v117'};
}catch(e){console.error('AFFCAL (aff-calendario.js)',e)}})();
