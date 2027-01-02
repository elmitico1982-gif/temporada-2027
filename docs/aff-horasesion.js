/* AFF · aff-horasesion.js (v158, Fase 1 de DISEÑO_Escritura_Intervals) — la hora de cada sesión se fija SOLO en el Planificador.
   Qué hace (adaptador: no se toca aff-nutricion.js ni aff-calendario.js, igual que aff-upfix.js en la v119):
   1. Nutrición. Lee la hora del Planificador (AFFP.horaDia) y se la pasa al motor por su ajuste ov[fecha].hs (el que ya desplaza la ventana del entreno),
      de modo que las comidas previa y posterior se colocan con ella. Fuente única, por este orden: hora del Planificador → hora del evento de Intervals
      → sin hora (se usan las horas por defecto del apartado 6, ahora solo para días sin sesión en el Planificador y sin hora en Intervals).
      Solo días de hoy en adelante; los días pasados no se tocan. Las horas de las COMIDAS (ov[fecha].hm) siguen en Nutrición.
      Los ov[fecha].hs que hubiera guardados a mano en días futuros dejan de valer: la hora la manda el Planificador (decisión del DISEÑO §8).
      El campo «Hora del entreno» y los botones Mañana/Tarde de un día automático pasan a solo lectura.
   2. Calendario › Diaria. La hora de las sesiones deja de ser editable: se ve la del Planificador (también la de fuerza) y un botón abre el Planificador.
   3. No escribe en Intervals ni toca el ciclo del Planificador. Si algo falla, no hace nada (la web queda como antes).
   Dispara «fz-log» (el evento que Nutrición ya escucha para rehacer los días automáticos) solo cuando cambia alguna hora. API: AFFHORA {sync, destino, version} */
(function(){try{
'use strict';
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const hhmm=v=>{const m=String(v==null?'':v).trim().match(/^(\d{1,2}):(\d{2})/);return m&&+m[1]<24&&+m[2]<60?(m[1].length<2?'0':'')+m[1]+':'+m[2]:''};
const plan=d=>{try{return window.AFFP&&typeof window.AFFP.horaDia==='function'?window.AFFP.horaDia(d):null}catch(e){return null}};
const nutS=()=>{try{return window.NUT&&typeof window.NUT._s==='function'?window.NUT._s():null}catch(e){return null}};
const TXT_PLAN='Hora de la sesión en el Planificador. Se cambia allí.';
const TXT_NOTA='La hora de las sesiones se fija en el Planificador. Las comidas que aún no has tomado se recolocan solas y las horas de comida que fijes a mano se respetan.';
const TXT_SIN='Este día no tiene sesión en el Planificador: se usa la hora del evento de Intervals. Las horas de comida que fijes a mano se respetan.';
const TXT_PAR='Solo para días sin sesión en el Planificador y sin hora en Intervals. La hora de cada sesión se fija en el Planificador.';

/* hora que debe llevar ov[fecha].hs: la de la primera ventana de entreno que Nutrición dibuja (la de bici si hay bici en Intervals; si no, la de fuerza) */
function destino(d){
 const p=plan(d);if(!p)return '';
 let bk=false;try{const sc=window.NUT&&NUT.sch?NUT.sch(d):null;bk=!!(sc&&sc.bk)}catch(e){}
 if(bk)return p.bici?hhmm(p.bici.h):'';
 return p.fuerza?hhmm(p.fuerza.h):''}

function fechas(S){
 const set=new Set();
 try{const st=window.AFFP&&AFFP.getState?AFFP.getState():null,c=st&&st.generated;
  if(c&&Array.isArray(c.weeks))c.weeks.forEach(w=>(w.days||[]).forEach(x=>{if(x&&ISO.test(x.date))set.add(x.date)}))}catch(e){}
 Object.keys(S.ov||{}).forEach(k=>{if(ISO.test(k)&&S.ov[k]&&S.ov[k].hs!=null)set.add(k)});
 return Array.from(set)}

let busy=false;
function sync(){
 if(busy)return 0;busy=true;
 try{
  const S=nutS();if(!S||!window.AFFP||typeof AFFP.horaDia!=='function')return 0;
  if(!S.ov||typeof S.ov!=='object')S.ov={};
  const td=todayISO();let n=0;
  fechas(S).forEach(d=>{
   if(d<td)return;
   const want=destino(d),o=S.ov[d],cur=o&&o.hs!=null?hhmm(o.hs):'';
   if(want===cur)return;
   if(want){(S.ov[d]=o||{}).hs=want}
   else if(o){delete o.hs;if(!Object.keys(o).length)delete S.ov[d]}
   n++});
  if(n){
   try{document.dispatchEvent(new Event('fz-log'))}catch(e){}
   try{if(window.AFFCAL&&AFFCAL.render)AFFCAL.render()}catch(e){}}
  return n}
 catch(e){try{console.error('AFFHORA sync',e)}catch(x){}return 0}
 finally{busy=false}}

/* v284: lo cancelado en el Planificador (de hoy en adelante) se marca en Nutrición como «No lo hago», y se quita al restaurarlo.
   ov[fecha].pl guarda lo que ha marcado el Planificador: {b,f} = 1 marcado por él, 2 ya lo habías marcado tú. Si lo deshaces en Nutrición, se respeta. */
function hecho(d,ty){try{return((window.UP&&UP.cal&&UP.cal.act)||[]).some(a=>a&&a.d===d&&String(a.ty||'bici').toLowerCase()===ty)}catch(e){return false}}
function syncNo(){
 if(busy)return 0;busy=true;
 try{
  const S=nutS();if(!S||!window.NUT||!NUT.noHago||!window.AFFP||!AFFP.noHago)return 0;
  if(!S.ov||typeof S.ov!=='object')S.ov={};
  const td=todayISO();let n=0;
  const F=new Set(fechas(S));Object.keys(S.ov).forEach(k=>{if(ISO.test(k)&&S.ov[k]&&S.ov[k].pl)F.add(k)});
  F.forEach(d=>{
   if(d<td)return;
   const w=AFFP.noHago(d)||{},o=S.ov[d]||{},pl=Object.assign({},o.pl),q={};let ch=false;
   [['b','susp','bici'],['f','fzNo','fuerza']].forEach(([c,key,ty])=>{
    const on=!!o[key],want=!!w[ty]&&!hecho(d,ty);
    if(want&&!pl[c]){pl[c]=on?2:1;if(!on)q[c]=1;ch=true}
    else if(!want&&pl[c]){if(pl[c]===1&&on)q[c]=0;delete pl[c];ch=true}});
   if(ch){q.pl=pl;if(NUT.noHago(d,q))n++}});
  return n}
 catch(e){try{console.error('AFFHORA syncNo',e)}catch(x){}return 0}
 finally{busy=false}}

let tm=0;
function sched(ms){clearTimeout(tm);tm=setTimeout(()=>{sync();syncNo()},ms==null?250:ms)}

/* ---------- Nutrición: hora de la sesión en solo lectura ---------- */
let NR=null,NO=null;
function nutUI(){
 try{
  const r=NR,S=nutS();if(!r||!S)return;
  const q=id=>r.getElementById?r.getElementById(id):r.querySelector('#'+id);
  const hS=q('hS'),src=q('hSrc'),d=S.date;
  if(hS&&!hS.disabled)hS.disabled=true;
  if(src&&hS&&hS.value){
   const w=ISO.test(d)&&d>=todayISO()?destino(d):'',ov=(S.ov&&S.ov[d])||{};
   if(w&&hhmm(ov.hs)===w){if(src.textContent!==TXT_PLAN)src.textContent=TXT_PLAN}
   else if(src.textContent&&src.textContent.indexOf('Planificador')<0){src.textContent=src.textContent+' La hora de la sesión se fija en el Planificador.'}}
  ['hEntM','hEntT','momDef'].forEach(k=>{
   const el=r.querySelector('[data-k="'+k+'"]'),row=el&&el.closest?el.closest('.pr'):null,sm=row&&row.querySelector('label small');
   if(sm&&sm.textContent!==TXT_PAR)sm.textContent=TXT_PAR})
 }catch(e){}}
function mountNut(){
 const h=document.getElementById('nutri'),r=h&&h.shadowRoot;if(!r||NR===r)return !!NR;
 NR=r;
 /* el motor deja de recibir la hora desde estos controles: la manda el Planificador */
 r.addEventListener('click',e=>{try{
  const b=e.target&&e.target.closest?e.target.closest('#wm,#wt'):null;if(!b)return;
  const S=nutS(),p=S&&S.plan&&S.plan[S.date];
  if(p&&p.auto&&!(S.man&&S.man[S.date])){
   e.stopImmediatePropagation();e.preventDefault();
   const src=r.getElementById?r.getElementById('hSrc'):null;if(src)src.textContent='El momento del entreno sale de la hora de la sesión: cámbiala en el Planificador.'}}catch(x){}},true);
 ['input','change'].forEach(t=>r.addEventListener(t,e=>{try{if(e.target&&e.target.id==='hS')e.stopImmediatePropagation()}catch(x){}},true));
 NO=new MutationObserver(()=>{nutUI();try{NO.takeRecords()}catch(e){}});
 NO.observe(r,{childList:true,subtree:true,characterData:true});
 nutUI();return true}

/* ---------- Calendario › Diaria: sesiones con la hora del Planificador, sin edición ---------- */
let CD=null,CO=null;
const minOf=r=>{const t=r.querySelector('.dy-t');const m=t&&t.textContent.match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
function calUI(){
 try{
  const dia=CD;if(!dia||!dia.firstChild)return;
  let iso=null;try{iso=window.AFFCAL&&AFFCAL.dia?AFFCAL.dia():null}catch(e){}
  if(!iso||!ISO.test(iso))return;
  const rows=Array.prototype.slice.call(dia.querySelectorAll('.dy-r.ses'));if(!rows.length)return;
  const fut=iso>=todayISO(),p=fut?plan(iso):null;
  rows.forEach(r=>{
   const nm=((r.querySelector('.dy-n b')||{}).textContent||''),btn=r.querySelector('[data-dy-t="hS"]'),fz=!btn&&/fuerza/i.test(nm);
   let hh='';if(p){if(fz&&p.fuerza)hh=hhmm(p.fuerza.h);else if(btn&&p.bici)hh=hhmm(p.bici.h)}
   if(btn){ /* la hora de la sesión de bici ya no se edita aquí */
    const cur=(btn.firstElementChild&&btn.firstElementChild.textContent)||'',sp=document.createElement('span');
    sp.className='dy-t ro';sp.textContent=hh||cur;btn.parentNode.replaceChild(sp,btn)}
   else if(hh){const t=r.querySelector('.dy-t.ro');if(t&&t.textContent!==hh)t.textContent=hh}
   const sm=r.querySelector('small');
   if(sm&&sm.textContent.indexOf('hora fijada')>-1)sm.textContent=sm.textContent.replace(' · hora fijada',hh?' · hora del Planificador':'')});
  /* orden por hora (el módulo ordena con la hora que él conocía) */
  const par=rows[0].parentNode,all=Array.prototype.slice.call(par.children).filter(x=>x.classList&&x.classList.contains('dy-r'));
  const srt=all.map((x,i)=>({x,i,m:minOf(x)})).sort((a,b)=>((a.m==null)-(b.m==null))||((a.m||0)-(b.m||0))||(a.i-b.i)).map(o=>o.x);
  if(srt.some((x,i)=>x!==all[i])){const after=all[all.length-1].nextSibling;srt.forEach(x=>par.insertBefore(x,after))}
  /* nota inferior y acceso al Planificador */
  const notes=dia.querySelectorAll('.dy-note'),nt=notes.length?notes[notes.length-1]:null;
  if(nt&&/^Al cambiar la hora del entreno/.test(nt.textContent))nt.textContent=p?TXT_NOTA:TXT_SIN;
  if(nt&&fut&&p&&!dia.querySelector('[data-hs="plan"]')){
   const b=document.createElement('button');b.type='button';b.className='tn-go dy-go';b.setAttribute('data-hs','plan');b.textContent='Abrir en el Planificador';
   nt.parentNode.insertBefore(b,nt.nextSibling)}
 }catch(e){}}
function mountCal(){
 const dia=document.getElementById('caldia');if(!dia||CD===dia)return !!CD;
 CD=dia;
 dia.addEventListener('click',e=>{try{
  const b=e.target&&e.target.closest?e.target.closest('[data-hs="plan"]'):null;if(!b)return;
  const iso=window.AFFCAL&&AFFCAL.dia?AFFCAL.dia():null;
  if(iso&&window.AFFP&&AFFP.abrirPropuesta)AFFP.abrirPropuesta(iso);
  if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(13)}catch(x){}});
 CO=new MutationObserver(()=>{calUI();try{CO.takeRecords()}catch(e){}});
 CO.observe(dia,{childList:true,subtree:true,characterData:true});
 calUI();return true}

function mount(){mountNut();mountCal()}
['aff-horas','aff-turnos','fz-log','aff-datos','aff-view'].forEach(t=>document.addEventListener(t,()=>{mount();sched(t==='aff-horas'?60:300)}));
[0,800,2500,6000].forEach(ms=>setTimeout(()=>{mount();sync();syncNo()},ms));
window.AFFHORA={sync,syncNo,destino,version:'v284'};
}catch(e){try{console.error('AFFHORA (aff-horasesion.js)',e)}catch(x){}}})();
