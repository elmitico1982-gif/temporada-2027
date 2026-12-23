/* AFF · aff-calor.js (v171, mejora E8) — Temporada › Calor
   Registro y recordatorio de calor pasivo (sauna o baño caliente) tras rodajes, antes de la prueba por etapas de julio.
   PROPUESTA OPCIONAL, no prescripción. Las reglas de abajo son hipótesis, no validadas.
   Solo LEE plan, calendario, pruebas y recuperación (AFFINI, AFFPREP, eventCompetitionBlocks). No escribe en el plan, no cuenta carga.
   - pestaña: añade la vista «calor» a la página #p2 cambiando AFFNAV.groups en ejecución (como aff-pacing.js);
   - datos: UP.calor («upl»): van en la copia de seguridad y en la sincronización.
   Marcha atrás: quitar sus dos líneas de index.html. */
(function(){try{
if(window.AFFCALOR)return;
const CFG={
 iniAntes:35, finAntes:15, mantAntes:3,     /* días antes de la 1.ª etapa: 14/06 · 04/07 · 16/07 para 19/07 */
 bloque:[3,4], mant:[1,2],                  /* sesiones por periodo de 7 días */
 min:30, lejos:2,                           /* minutos de referencia · días libres de sauna antes de una prueba */
 respaldo:{name:'Prueba de julio',start:'2027-07-19',end:'2027-07-25'}
};
const TIPO={sauna:'Sauna',bano:'Baño caliente'},TOL={bien:'Bien',regular:'Regular',mal:'Mal'};
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const add=(iso,n)=>new Date(Date.parse(iso+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&isFinite(Date.parse(s));
const dl=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const dw=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});

/* ---------- estado (UP puede ser sustituido por una carga: se lee cada vez) ---------- */
let MSG='';
function db(){let q=UP.calor;if(!q||q.v!==1)q=UP.calor={v:1,cfg:{},reg:[]};q.cfg=q.cfg||{};q.reg=Array.isArray(q.reg)?q.reg:[];return q}
function save(){
 try{localStorage.setItem('upl',JSON.stringify(UP));if(typeof saveUP==='function')saveUP();return true}
 catch(e){MSG='⚠ No se ha podido guardar (almacenamiento lleno o bloqueado).';return false}}

/* ---------- pruebas y fechas ---------- */
function blocks(){try{return eventCompetitionBlocks()||[]}catch(e){return[]}}
function objetivo(){
 const t=today(),B=blocks().filter(b=>b&&isDate(b.start)&&isDate(b.end));
 const f=B.filter(b=>b.end>=t).sort((a,b)=>a.start<b.start?-1:1);
 const b=f.find(x=>/pirin/i.test(x.name||''))||f.find(x=>(x.stages||[]).length>=5);
 return b?{name:b.name,start:b.start,end:b.end}:Object.assign({fb:true},CFG.respaldo)}
/* días con prueba (todas las etapas de todas las pruebas) */
function diasPrueba(){
 const s=new Set();blocks().forEach(b=>(b.stages||[]).forEach(e=>{if(e&&isDate(e[1]))s.add(e[1])}));
 const o=objetivo();for(let d=o.start;d<=o.end;d=add(d,1))s.add(d);
 return s}
function fechas(){
 const o=objetivo(),c=db().cfg;
 const def={ini:add(o.start,-CFG.iniAntes),fin:add(o.start,-CFG.finAntes),mfin:add(o.start,-CFG.mantAntes)};
 const f={ini:c.ini||def.ini,fin:c.fin||def.fin,mfin:c.mfin||def.mfin};
 const ok=f.ini<=f.fin&&f.fin<f.mfin&&f.mfin<o.start;
 return Object.assign({o,def,ok},ok?f:def)}
function fase(d,F){
 if(d>=F.o.start)return d<=F.o.end?'prueba':'despues';
 if(d<F.ini)return'antes';
 if(d<=F.fin)return'bloque';
 if(d<=F.mfin)return'mant';
 return'previo'}
const NOMF={antes:'Aún no toca',bloque:'Bloque de aclimatación',mant:'Mantenimiento',previo:'Últimos días: sin sauna',prueba:'En carrera: sin sauna',despues:'Prueba terminada'};
/* periodo de 7 días consecutivos que contiene d (contado desde el inicio de su fase) */
function periodo(d,F){
 const f=fase(d,F);if(f!=='bloque'&&f!=='mant')return null;
 const a=f==='bloque'?F.ini:add(F.fin,1),z=f==='bloque'?F.fin:F.mfin,k=Math.floor(diff(a,d)/7),i=add(a,k*7);
 return{ini:i,fin:add(i,6)<z?add(i,6):z,meta:f==='bloque'?CFG.bloque:CFG.mant}}
const entre=(a,b)=>db().reg.filter(r=>r.d>=a&&r.d<=b);

/* ---------- ¿encaja un día? {n:'si'|'duda'|'no'|'hecho'|'nd', t} ---------- */
function evaluar(d,F,P){
 F=F||fechas();P=P||diasPrueba();
 const r=(n,t)=>({n,t}),f=fase(d,F);
 if(db().reg.some(x=>x.d===d))return r('hecho','Ya registrada');
 if(f!=='bloque'&&f!=='mant')return r('no',NOMF[f]);
 for(let i=0;i<=CFG.lejos;i++)if(P.has(add(d,i)))return r('no',i===0?'Día de prueba':'Prueba en '+i+(i===1?' día':' días'));
 if(db().reg.some(x=>x.tol==='mal'&&x.d<d&&diff(x.d,d)<=3))return r('no','La última te sentó mal: espera');
 const p=periodo(d,F);
 if(p&&entre(p.ini,p.fin).length>=p.meta[1])return r('no','Ya llevas '+p.meta[1]+' en este periodo');
 if(!window.AFFINI||typeof AFFINI.sessions!=='function')return r('nd','No se puede leer el plan');
 let S;try{S=AFFINI.sessions(d)||[]}catch(e){return r('nd','No se puede leer el plan')}
 const B=S.filter(s=>s.kind==='bici');
 if(!B.length)return r('no','Sin rodaje en el plan');
 const tipos=B.map(s=>{try{return window.AFFPREP?AFFPREP.tipoSesion(s):null}catch(e){return null}});
 if(tipos.includes('calidad')||tipos.includes('tempo'))return r('no','Día de calidad o tempo: va tras rodajes');
 const dudas=[];
 if(tipos.includes('fondo'))dudas.push('salida larga: llegarás deshidratado');
 if(tipos.includes(null))dudas.push('tipo de sesión sin identificar');
 if(P.has(add(d,-1)))dudas.push('ayer hubo prueba');
 let extra='';
 if(d===today()&&window.AFFPREP){
  try{const R=AFFPREP.readiness(d);
   if(R.estado==='comprometida')return r('no','Recuperación comprometida');
   if(R.estado==='precaucion')dudas.push('recuperación en precaución');
   if(R.estado==='sin_dato_hoy'||R.estado==='sin_datos')extra=' (sin datos de recuperación de hoy)'}catch(e){}}
 if(dudas.length)return r('duda','Valora saltarla: '+dudas.join(' · ')+extra);
 return r('si','Encaja tras el rodaje'+extra)}

/* ---------- vista ---------- */
const fila=(a,b,c,cls)=>'<div class="cal8-r"><span>'+a+(b?'<small>'+b+'</small>':'')+'</span><b'+(cls?' class="'+cls+'"':'')+'>'+c+'</b></div>';
const SIG={si:'Sí',duda:'Con dudas',no:'No',hecho:'Hecha',nd:'—'};
function hoyCard(F,P){
 const t=today(),f=fase(t,F),p=periodo(t,F),dentro=f==='bloque'||f==='mant';
 let h='<section class="card cal8"><h2>Aclimatación al calor</h2><p class="note">'+esc(F.o.name)+' · '+dl(F.o.start)+'–'+dl(F.o.end)+(F.o.fb?' (fecha del perfil: no la encuentro en Pruebas)':'')+'. Opcional, no cuenta carga ni cambia el plan.</p>'
  +'<p class="cal8-v">'+NOMF[f]+'</p>';
 if(f==='antes')h+='<p class="note">Faltan '+diff(t,F.ini)+' días para empezar ('+dl(F.ini)+').</p>';
 if(dentro){const e=evaluar(t,F,P),n=entre(p.ini,p.fin).length;
  h+='<p class="cal8-v'+(e.n==='no'?' cal8-no':'')+'">Hoy: '+esc(e.t)+'</p><p class="note">Periodo '+dl(p.ini)+'–'+dl(p.fin)+': <b>'+n+'</b> de '+p.meta[0]+'–'+p.meta[1]+' sesiones de ~'+CFG.min+' min.</p>'}
 return h+'</section>'}
function proxCard(F,P){
 const t=today(),a=t<F.ini?F.ini:t;
 if(a>F.mfin||diff(t,a)>14)return'';
 let h='<section class="card cal8"><h3>Próximos 7 días</h3>';
 for(let i=0;i<7;i++){const d=add(a,i),e=evaluar(d,F,P);h+=fila(dw(d),esc(e.t),SIG[e.n],e.n==='no'?'cal8-no':'')}
 return h+'<p class="note">Según el plan que hay hoy. La recuperación solo se valora para hoy.</p></section>'}
function formCard(){
 const t=today();
 return'<section class="card cal8"><h3>Registrar sesión</h3><div class="cal8-g">'
  +'<label class="cal8-f"><span>Fecha</span><input type="date" id="cal8D" value="'+t+'" max="'+t+'"></label>'
  +'<label class="cal8-f"><span>Tipo</span><select id="cal8T"><option value="sauna">Sauna</option><option value="bano">Baño caliente</option></select></label>'
  +'<label class="cal8-f"><span>Minutos</span><input id="cal8M" inputmode="numeric" value="'+CFG.min+'"></label>'
  +'<label class="cal8-f"><span>Cómo te sentó</span><select id="cal8S"><option value="bien">Bien</option><option value="regular">Regular</option><option value="mal">Mal</option></select></label>'
  +'<label class="cal8-f cal8-wide"><span>Nota (opcional)</span><input id="cal8N" maxlength="120"></label></div>'
  +'<div class="cal8-bt"><button type="button" class="btn" data-cal8="add">Guardar</button></div>'
  +(MSG?'<p class="note'+(MSG[0]==='⚠'?' cal8-w':'')+'" role="status">'+esc(MSG)+'</p>':'')+'</section>'}
function progCard(F){
 const per=[];
 [[F.ini,F.fin],[add(F.fin,1),F.mfin]].forEach(x=>{for(let d=x[0];d<=x[1];d=add(d,7))per.push(periodo(d,F))});
 const tot=entre(F.ini,F.mfin);
 let h='<section class="card cal8"><h3>Cumplimiento</h3><p class="note">'+tot.length+(tot.length===1?' sesión':' sesiones')+' · '+tot.reduce((a,r)=>a+r.min,0)+' min entre '+dl(F.ini)+' y '+dl(F.mfin)+'.</p>';
 per.forEach(p=>{const n=entre(p.ini,p.fin).length;h+=fila(dl(p.ini)+'–'+dl(p.fin),fase(p.ini,F)==='bloque'?'Bloque':'Mantenimiento',n+' / '+p.meta[0]+'–'+p.meta[1])});
 return h+'</section>'}
function regCard(){
 const R=db().reg.slice().sort((a,b)=>a.d<b.d?1:-1);
 let h='<details class="card cal8" id="cal8H"><summary>Registro ('+R.length+')</summary>';
 if(!R.length)h+='<p class="note">Sin sesiones.</p>';
 R.forEach(r=>{h+='<div class="cal8-r"><span>'+dw(r.d)+' '+r.d.slice(0,4)+' · '+(TIPO[r.tipo]||'')+' · '+r.min+' min<small>'+(TOL[r.tol]||'')+(r.nota?' · '+esc(r.nota):'')+'</small></span><button type="button" class="cal8-b2" data-cal8="del" data-id="'+esc(r.id)+'">Borrar</button></div>'});
 return h+'</details>'}
function guiaCard(){
 return'<details class="card cal8" id="cal8G"><summary>Cómo hacerlo y cuándo no</summary><ul>'
  +'<li>Tras un rodaje suave: sauna o baño a unos 40 °C, hasta ~'+CFG.min+' min. Empieza con 15–20 min y sube según tolerancia.</li>'
  +'<li>Sal antes si hay mareo, dolor de cabeza, náuseas, palpitaciones, confusión o calambres.</li>'
  +'<li>No con fiebre o enfermedad, tras beber alcohol, deshidratado, muy fatigado ni en días de prueba.</li>'
  +'<li>Con problemas de corazón o tensión, o si tomas medicación, consulta antes a un médico.</li>'
  +'<li>Al terminar, repón líquido y sodio.</li></ul>'
  +'<p class="note">Evidencia: hay adaptaciones al calor (frecuencia cardiaca, temperatura, sudoración), pero la mejora de rendimiento es incierta (metaanálisis de 2025, certeza baja o muy baja). Pauta orientativa, sin datos tuyos.</p></details>'}
function cfgCard(F){
 const c=db().cfg,f=(k,l)=>'<label class="cal8-f"><span>'+l+'</span><input type="date" data-cfg="'+k+'" value="'+(c[k]||F.def[k])+'"></label>';
 return'<details class="card cal8" id="cal8C"><summary>Fechas · '+dl(F.ini)+' a '+dl(F.mfin)+'</summary><div class="cal8-g">'+f('ini','Inicio del bloque')+f('fin','Fin del bloque')+f('mfin','Fin del mantenimiento')+'</div>'
  +(F.ok?'':'<p class="note cal8-w">Fechas en mal orden o posteriores a la salida: se usan las de partida.</p>')
  +'<div class="cal8-bt"><button type="button" class="cal8-b2" data-cal8="reset">Fechas de partida</button></div></details>'}
function render(){
 const el=$('calor');if(!el||el.classList.contains('cal8-off'))return;
 const open=['cal8H','cal8G','cal8C'].filter(i=>$(i)&&$(i).open);
 const F=fechas(),P=diasPrueba();
 el.innerHTML=hoyCard(F,P)+formCard()+proxCard(F,P)+progCard(F)+regCard()+guiaCard()+cfgCard(F);
 open.forEach(i=>{if($(i))$(i).open=true})}

/* ---------- acciones ---------- */
function registrar(x){
 const min=Math.round(+x.min);
 if(!isDate(x.d)||x.d>today()){MSG='⚠ Fecha no válida (no puede ser futura).';return false}
 if(!(min>=5&&min<=60)){MSG='⚠ Minutos entre 5 y 60.';return false}
 if(db().reg.some(r=>r.d===x.d)){MSG='⚠ Ya hay una sesión ese día: bórrala antes si quieres cambiarla.';return false}
 const r={id:x.d+'-'+Date.now().toString(36),d:x.d,tipo:TIPO[x.tipo]?x.tipo:'sauna',min,tol:TOL[x.tol]?x.tol:'bien',nota:String(x.nota||'').trim().slice(0,120)};
 db().reg.push(r);
 if(!save()){db().reg.pop();return false}
 MSG='Guardada: '+dl(r.d)+'.'+(r.tol==='mal'?' No repitas hasta encontrarte bien.':'');return true}
function wire(el){
 el.addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.cfg;if(!k)return;
  if(isDate(t.value))db().cfg[k]=t.value;else delete db().cfg[k];MSG='';save();render()});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-cal8]');if(!b)return;const a=b.dataset.cal8;
  if(a==='add'){registrar({d:$('cal8D').value,tipo:$('cal8T').value,min:$('cal8M').value,tol:$('cal8S').value,nota:$('cal8N').value});render()}
  else if(a==='del'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca otra vez';return}
   db().reg=db().reg.filter(r=>r.id!==b.dataset.id);MSG='Sesión borrada.';save();render()}
  else if(a==='reset'){db().cfg={};MSG='';save();render()}})}

/* ---------- aviso: una vez al día, solo si hoy encaja ---------- */
function aviso(){
 try{const t=today();if(localStorage.getItem('aff-calor-aviso')===t||typeof window.affToast!=='function')return;
  if(evaluar(t).n!=='si')return;
  window.affToast('Hoy encaja calor pasivo tras el rodaje (~'+CFG.min+' min). Temporada › Calor.');
  localStorage.setItem('aff-calor-aviso',t)}catch(e){}}

/* ---------- pestaña ---------- */
function box(){
 let n=$('calor');if(n)return n;const p=$('p2');if(!p)return null;
 n=document.createElement('div');n.id='calor';n.className='cal8-off';p.appendChild(n);wire(n);return n}
function show(on){
 const el=box();if(!el)return;
 $('p2').classList.toggle('cal8-on',on);el.classList.toggle('cal8-off',!on);
 if(on){MSG='';render()}}
function navPatch(){
 const N=window.AFFNAV;if(!N||!Array.isArray(N.groups))return false;
 const g=N.groups.find(x=>x.id==='temporada'),t=g&&g.tabs.find(x=>x.n===2);if(!t)return false;
 if(!t.v)t.v='pruebas';
 if(!g.tabs.some(x=>x.v==='calor')){const last=g.tabs.map(x=>x.n).lastIndexOf(2);g.tabs.splice(last+1,0,{n:2,v:'calor',l:'Calor'})}
 const el=$('nvTabs'),all=el?el.querySelectorAll('.nv-tab[data-n="2"]'):[];
 if(all.length&&!el.querySelector('.nv-tab[data-v="calor"]')){
  if(!all[0].dataset.v)all[0].dataset.v='pruebas';
  const b=all[all.length-1],c=b.cloneNode(false);c.dataset.v='calor';c.id='nvt2calor';c.textContent='Calor';c.setAttribute('aria-selected','false');c.tabIndex=-1;b.after(c)}
 try{N.sync()}catch(e){console.error('AFFCALOR',e)}
 return true}
document.addEventListener('aff-view',e=>{try{const d=e.detail||{};if(d.n===2)show(d.v==='calor')}catch(x){console.error('AFFCALOR',x)}});

box();
if(!navPatch())window.addEventListener('load',()=>{try{navPatch()}catch(e){console.error('AFFCALOR',e)}});
setTimeout(aviso,4000);
window.AFFCALOR={version:'v171',cfg:CFG,objetivo,fechas,fase,periodo,evaluar,registrar,render,state:db};
}catch(e){console.error('AFFCALOR (aff-calor.js)',e)}})();
