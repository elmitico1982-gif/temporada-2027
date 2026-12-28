/* AFF · aff-objetivos.js (v196) — Temporada › Objetivos: camino, ficha de la prueba, Pacing, Calor, añadir/editar y pruebas pasadas.
   No guarda nada propio. Los formularios de crear, editar y borrar y la lista «Realizadas» son los de siempre (#season, aff-core.js): aquí solo se colocan.
   Pruebas: eventCompetitionBlocks(). Ciclo y test: AFFRES (aff-resumen.js). Perfil: el GPX cargado en Pacing (UP.pacing).
   Marcha atrás: index.html, sw.js, aff-nav.js, aff-temporada.js y aff-resumen.js de v195. */
(function(){try{
if(window.AFFOBJ)return;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(x,d)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d||0,useGrouping:'always'});
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const dd=(d,y)=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',y?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'}).replace('.','');
const largo=d=>{const s=new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1)};
const rango=(a,b)=>a===b?dd(a):a.slice(0,7)===b.slice(0,7)?(+a.slice(8))+'–'+dd(b):dd(a)+' – '+dd(b);
const dias=n=>n===1?'1 día':n+' días';
const COL={A:'#B5432B',B:'#1F7A5C',C:'#62626E',T:'#5B5BD6'};
let SEL=null,EDIT=null,PAST=false,LAST='',LASTP='';

/* ---------- datos ---------- */
function bloques(){try{return(eventCompetitionBlocks()||[]).filter(b=>b&&/^\d{4}-/.test(b.start)&&/^\d{4}-/.test(b.end))}catch(e){return[]}}
const futuras=t=>bloques().filter(b=>b.end>=t).sort((a,b)=>a.start<b.start?-1:1);
const det=e=>{try{return(UP.eventDetails||{})[competitionEventKey(e)]||{}}catch(x){return{}}};
const num=(s,re)=>{const m=String(s||'').match(re);if(!m)return null;const v=Number(m[1].replace(/\./g,'').replace(',','.'));return isFinite(v)?v:null};
const km=e=>num(e[2],/([\d.,]+)\s*km/i),ele=e=>num(e[2],/([\d.,]+)\s*m(?:\s|$)/i);
const horas=(e,b)=>Number(det(e).durationHours||(b.stages.length===1?b.meta.durationHours:0))||0;
const ruta=e=>{try{const r=UP.pacing&&UP.pacing.rt&&UP.pacing.rt[competitionEventKey(e)];return r&&Array.isArray(r.h)&&r.h.length>1?r:null}catch(x){return null}};
const etapas=b=>b.stages.length>1;
function total(b,f){const v=b.stages.map(f),h=v.filter(x=>x!=null&&x>0);return h.length?{v:h.reduce((a,x)=>a+x,0),parcial:h.length<v.length}:null}
const porDefecto=fu=>fu.find(b=>b.priority==='A')||fu[0]||null;
const RES=()=>window.AFFRES||{};

/* ---------- camino ---------- */
function puntos(t,fu){
 const p=fu.map(b=>{const et=etapas(b)?b.stages.length+' etapas':'',cabe=et&&(b.name+', '+et).length<=28;
  return{id:b.id,l:b.priority,n:cabe?b.name+', '+et:b.name,d:b.start,
   s:(et&&!cabe?et+' · ':'')+rango(b.start,b.end)+' · '+(t>=b.start?'en curso':dias(diff(t,b.start)))}});
 let ts=null,c=null;try{ts=RES().test(t);c=RES().ciclo(t)}catch(e){}
 const fin=c&&c.g.end;
 if(ts)p.push({l:'T',n:fin&&!fu.length&&Math.abs(diff(ts,fin))<=7?'Test y fin de ciclo':'Test de FTP',d:ts,s:dd(ts)+' · '+(ts===t?'hoy':dias(diff(t,ts)))});
 else if(!fu.length&&fin)p.push({l:'T',n:'Fin de ciclo',d:fin,s:dd(fin)+' · '+dias(diff(t,fin))});
 return p.sort((a,b)=>a.d<b.d?-1:1)}
const corta=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s;
function camino(t,P,sel){
 if(!P.length)return'';
 const W=358,PASO=82,H=108+P.length*PASO,y0=H-40,X=[262,84,250,116];
 const q=[{x:66,y:y0}].concat(P.map((p,i)=>({x:X[i%4],y:y0-(i+1)*PASO})));
 let d='M'+q[0].x+','+q[0].y;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],m=(a.y+b.y)/2;d+='C'+a.x+','+m+' '+b.x+','+m+' '+b.x+','+b.y}
 const k=v=>Math.round(v*H);
 let s='<svg role="group" aria-label="Camino de la temporada, de hoy en adelante" viewBox="0 0 358 '+H+'">'
  +'<path d="M0,'+k(.3)+'L52,'+k(.2)+'L88,'+k(.25)+'L163,'+k(.07)+'L232,'+k(.23)+'L276,'+k(.17)+'L358,'+k(.3)+'V'+H+'H0Z" fill="#CFE3DD"/>'
  +'<path d="M0,'+k(.56)+'L70,'+k(.45)+'L150,'+k(.53)+'L236,'+k(.41)+'L358,'+k(.54)+'V'+H+'H0Z" fill="#DCEDE7"/>'
  +'<path d="M0,'+k(.8)+'L110,'+k(.69)+'L220,'+k(.78)+'L358,'+k(.67)+'V'+H+'H0Z" fill="#E9F4F0"/>'
  +'<path d="'+d+'" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#8D88A3" stroke-width="3" stroke-dasharray="7 8" stroke-linecap="round"/>'
  +'<circle cx="66" cy="'+y0+'" r="12" fill="#14141A" stroke="#fff" stroke-width="3"/><text x="90" y="'+(y0+4)+'" font-size="14" font-weight="600" fill="#14141A">Hoy</text><text x="90" y="'+(y0+20)+'" font-size="12" fill="#4A4A55">'+dd(t)+'</text>';
 P.forEach((p,i)=>{const c=q[i+1],izq=c.x>179,tx=izq?c.x-27:c.x+27,an=izq?'end':'start',on=p.id&&p.id===sel;
  s+='<g'+(p.id?' class="ob-pt" role="button" tabindex="0" data-ob="sel" data-id="'+esc(p.id)+'" aria-pressed="'+on+'" aria-label="'+esc(p.n+', prioridad '+p.l+', '+p.s)+'"':'')+'>'
   +(p.id?'<rect x="'+(izq?8:c.x-28)+'" y="'+(c.y-28)+'" width="'+(izq?c.x+20:350-c.x+28)+'" height="56" fill="transparent"/>':'')
   +(on?'<circle cx="'+c.x+'" cy="'+c.y+'" r="23" fill="none" stroke="#14141A" stroke-width="2.5"/>':'')
   +'<circle cx="'+c.x+'" cy="'+c.y+'" r="17" fill="'+(COL[p.l]||COL.C)+'" stroke="#fff" stroke-width="3"/><text x="'+c.x+'" y="'+(c.y+4.5)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">'+p.l+'</text>'
   +'<text x="'+tx+'" y="'+(c.y-3)+'" text-anchor="'+an+'" font-size="14" font-weight="600" fill="#14141A">'+esc(corta(p.n,28))+'</text>'
   +'<text x="'+tx+'" y="'+(c.y+14)+'" text-anchor="'+an+'" font-size="12" fill="#4A4A55">'+esc(p.s)+'</text></g>'});
 return'<div class="ob-road">'+s+'</svg></div>'}

/* ---------- ficha ---------- */
function perfil(r){
 const h=r.h.map(v=>v/10),lo=Math.min(...h)  ,hi=Math.max(...h),W=326,H=84,x=i=>(W*i/(h.length-1)).toFixed(1),y=v=>(H-4-(H-14)*(v-lo)/(hi-lo||1)).toFixed(1);
 const d=h.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join('');
 return'<svg class="ob-perfil" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Perfil del recorrido cargado en Pacing, de '+F(lo)+' a '+F(hi)+' metros de altitud"><path d="'+d+'L'+W+','+H+'L0,'+H+'Z" fill="#DDF3E8"/><path d="'+d+'" fill="none" stroke="#1F7A5C" stroke-width="2"/></svg><small class="ob-mute">GPX de Pacing'+(r.len?' · '+F(r.len/1000,1)+' km':'')+' · altitud '+F(lo)+'–'+F(hi)+' m</small>'}
function barras(b){
 const v=b.stages.map(ele),max=Math.max(1,...v.map(x=>x||0));
 if(!total(b,ele))return'<p class="ob-mute">Desnivel de cada etapa: Pendiente</p>';
 return'<b class="ob-sub">Desnivel de cada etapa (m)</b><div class="ob-bars">'+b.stages.map((e,i)=>'<span><small class="ob-v">'+(v[i]==null?'—':F(v[i]))+'</small><i style="height:'+(v[i]==null?4:Math.max(8,Math.round(96*v[i]/max)))+'px"'+(v[i]==null?' class="nd"':'')+'></i><b>E'+(i+1)+'</b><small>'+(km(e)==null?'—':F(km(e))+' km')+'</small></span>').join('')+'</div>'}
function ficha(t,b){
 const multi=etapas(b)||b.meta.format==='multi',K=total(b,km),E=total(b,ele),H=total(b,e=>horas(e,b)||null);
 const tx=(o,u,d)=>o?F(o.v,d)+' '+u+(o.parcial?' (parcial)':''):'Pendiente';
 const n=t>=b.start?0:diff(t,b.start);
 let h='<div class="card ob-ficha"><div class="ob-tt"><div><h2>'+esc(b.name)+'</h2><span class="ob-mute">'+esc(multi?rango(b.start,b.end)+' · '+b.stages.length+(b.stages.length===1?' etapa':' etapas'):largo(b.start))+'</span></div><span class="ob-prio" style="background:'+COL[b.priority]+'">Prioridad '+esc(b.priority)+'</span></div>'
  +'<p class="ob-cta">'+(n?'Faltan <b>'+dias(n)+'</b> · '+F(n/7,1)+' semanas':'<b>En curso</b>')+'</p>';
 if(etapas(b))h+='<div class="ob-3">'+[[tx(K,'km',0),'Distancia total'],[tx(E,'m'),'Desnivel total'],[tx(H,'h',2),'Duración total']].map(c=>'<span><b>'+c[0]+'</b><small>'+c[1]+'</small></span>').join('')+'</div>'+barras(b);
 else h+='<div class="ob-3">'+[[tx(K,'km',1),'Distancia'],[tx(E,'m'),'Desnivel'],[tx(H,'h',2),'Duración']].map(c=>'<span><b>'+c[0]+'</b><small>'+c[1]+'</small></span>').join('')+'</div>';
 if(multi){h+='<details class="ob-det"><summary>Ver las etapas</summary>'+b.stages.map((e,i)=>{const r=ruta(e),d=horas(e,b);return'<div class="ob-et"><b>Etapa '+(i+1)+': '+esc(e[0])+'</b><small>'+dd(e[1],1)+' · '+esc(e[2]||'Pendiente')+' · '+(d?F(d,2)+' h':'duración pendiente')+'</small>'+(r?perfil(r):'')+'</div>'}).join('')+'</details>'}
 else{const r=ruta(b.stages[0]);h+=r?perfil(r):'<div class="ob-hueco"><b>Perfil del recorrido</b><small>Aparece al cargar el GPX en Pacing</small></div>'}
 let pn='Sin definir',dem=[];try{pn=PROFILE_NAMES[b.meta.profile]||pn;dem=profileDemands(b.meta.profile)}catch(e){}
 h+='<p class="ob-mute">Perfil: '+esc(pn)+(dem.length?'<br>Demandas, de más a menos: '+esc(dem.map(x=>x[1]).join(' › ')):'')+'</p>';
 return h+'<button type="button" class="ob-btn ob-2" data-ob="edit" data-id="'+esc(b.id)+'">Editar '+(multi?'prueba y etapas':'prueba')+'</button></div>'}
function accesos(b){
 let h='';const n=b.stages.filter(ruta).length;
 h+='<button type="button" data-ob="pacing"><b>Pacing</b><small>'+(n?(b.stages.length>1?'GPX en '+n+' de '+b.stages.length+' etapas':'GPX cargado'):'Cargar el GPX del recorrido')+'</small></button>';
 let o=null,f=null;try{o=window.AFFCALOR&&AFFCALOR.objetivo();f=o&&AFFCALOR.fechas()}catch(e){}
 if(o)h+='<button type="button" data-ob="calor"><b>Calor</b><small>'+(f?'Del '+dd(f.ini)+' al '+dd(f.fin):'Aclimatación')+(o.name!==b.name?' · '+esc(o.name):'')+'</small></button>';
 return'<div class="ob-acc">'+h+'</div>'}
const ACTIVA=[['1','Cuenta atrás','En Resumen y en el camino'],['2','Pacing','Al cargar el GPX del recorrido'],['3','Calor','Solo si le corresponde un bloque']];
function arriba(t){
 const fu=futuras(t),P=puntos(t,fu),b=fu.find(x=>x.id===SEL)||porDefecto(fu);
 let h='';
 if(fu.length)h+='<div class="ob-cab"><span>'+(fu.length===1?'1 prueba':fu.length+' pruebas')+'</span></div>';
 h+=camino(t,P,b&&b.id);
 if(b)h+=ficha(t,b)+accesos(b)+fichas(b);
 else h+='<div class="card"><h2 class="ob-t">Aún no tienes pruebas</h2><p class="ob-mute">'+(P.length?'Tu plan sigue por ciclos. Cuando añadas una prueba, aparecerá en el camino con su cuenta atrás.':'No hay pruebas ni ciclo en curso. Añade una prueba para ver el camino y su cuenta atrás.')+'</p></div>'
  +'<div class="card ob-act"><b>Qué se activa con una prueba</b>'+ACTIVA.map(a=>'<p><i>'+a[0]+'</i><span><b>'+a[1]+'</b><small>'+a[2]+'</small></span></p>').join('')+'</div>';
 return h}
/* v215: entradas a las fichas de prueba (aff-ficha.js). Sin fichas, todo queda como en la v214. */
function fichas(b){try{return window.AFFFICHA&&b.end>=today()?AFFFICHA.botones(b.id):''}catch(e){console.error('Objetivos fichas',e);return''}}
function abajo(t){
 const old=bloques().filter(b=>b.end<t).sort((a,b)=>a.start<b.start?1:-1);
 let real=0;try{real=(UP.cal?UP.cal.act:[]).filter(a=>a.st==='carrera').length}catch(e){}
 let FI=null;try{if(window.AFFFICHA)FI=AFFFICHA.lista(new Set(bloques().filter(b=>b.end>=t).map(b=>String(b.id))))}catch(e){console.error('Objetivos fichas',e)}
 /* fichas de pruebas que ya no están en la lista (borradas o de temporadas cerradas) */
 const otras=FI?FI.ids.filter(id=>!old.some(b=>String(b.id)===id)):[];
 const s=[old.length?old.length+(old.length===1?' registrada terminada':' registradas terminadas'):'',otras.length?otras.length+(otras.length===1?' ficha guardada':' fichas guardadas'):'',real?real+(real===1?' carrera realizada':' carreras realizadas'):''].filter(Boolean).join(' · ');
 let h='<button type="button" class="ob-past-t" data-ob="past" aria-expanded="'+PAST+'"><span><b>Pruebas pasadas</b><small>'+(s||'Las terminadas se guardan aquí')+'</small></span><i aria-hidden="true">'+(PAST?'▴':'▾')+'</i></button>';
 if(PAST&&old.length)h+='<div class="card">'+old.map(b=>'<div class="ob-et"><b>'+esc(b.priority)+' · '+esc(b.name)+'</b><small>'+dd(b.start,1)+(b.end!==b.start?' – '+dd(b.end,1):'')+(b.stages.length>1?' · '+b.stages.length+' etapas':'')+'</small>'+b.stages.map(e=>'<small>'+(b.stages.length>1?esc(e[0])+' · ':'')+esc(e[2]||'Pendiente')+(horas(e,b)?' · '+F(horas(e,b),2)+' h':'')+'</small>').join('')+(FI?FI.de(String(b.id)):'')+'</div>').join('')+'</div>';
 if(PAST&&otras.length)h+='<div class="card">'+otras.map(id=>'<div class="ob-et">'+FI.de(id)+'</div>').join('')+'</div>';
 return h}

/* ---------- colocar los formularios de siempre ---------- */
const comp=id=>{const s=$('season');if(!s)return null;const n=[...s.querySelectorAll('[data-comp-editor]')].find(x=>x.dataset.compEditor===id);return n?n.closest('details'):null};
function coloca(){
 const s=$('season');if(!s)return;
 const k=[...s.children];
 k.forEach(n=>n.classList.remove('ob-show','ob-old','ob-foot'));
 const alta=s.querySelector('[data-create-prueba]');if(alta){const c=k.find(n=>n.contains(alta));if(c)c.classList.add('ob-show','ob-alta')}
 const ed=EDIT&&comp(EDIT);if(ed)ed.classList.add('ob-show');
 const h=k.find(n=>n.tagName==='H2'&&n.textContent.trim()==='Realizadas'),pie=k.filter(n=>n.tagName==='P'&&n.classList.contains('note')).pop();
 if(h&&PAST)for(let n=h.nextElementSibling;n&&n!==pie;n=n.nextElementSibling)n.classList.add('ob-old');
 if(pie&&h)pie.classList.add('ob-foot')}

/* ---------- montaje ---------- */
function box(){
 const p=$('p2');if(!p)return null;
 let a=$('obTop');if(a)return a;
 const back=document.createElement('button');back.type='button';back.className='ob-back';back.hidden=true;back.dataset.ob='back';back.textContent='‹ Objetivos';p.insertBefore(back,p.firstChild);
 a=document.createElement('div');a.id='obTop';a.hidden=true;p.insertBefore(a,back.nextSibling);
 const z=document.createElement('div');z.id='obPast';z.hidden=true;p.appendChild(z);
 return a}
function render(){
 const top=box();if(!top)return;
 const s=window.AFFNAV&&AFFNAV.state(),v=s&&s.n===2?s.vista:null,t=today(),p=$('p2');
 if(v==='pacing'&&!futuras(t).length){AFFNAV.view(2,'pruebas');return}
 const on=v==='pruebas';
 p.classList.toggle('ob-on',on);top.hidden=$('obPast').hidden=!on;p.querySelector(':scope>.ob-back').hidden=!(v==='pacing'||v==='calor');
 if(!on)return;
 if(!$('season').querySelector('[data-create-prueba]')&&typeof window.season==='function')window.season();
 const h=arriba(t),z=abajo(t);
 if(h!==LAST){const o=top.querySelector('details[open]');top.innerHTML=h;LAST=h;if(o){const d=top.querySelector('details');if(d)d.open=true}}
 if(z!==LASTP){$('obPast').innerHTML=z;LASTP=z}
 coloca()}
let pend=0;const sched=()=>{if(pend)return;pend=setTimeout(()=>{pend=0;try{render()}catch(e){console.error('Objetivos (aff-objetivos.js)',e)}},60)};
function accion(b){
 const a=b.dataset.ob,t=today();
 if(a==='sel'){SEL=b.dataset.id;EDIT=null;render();const f=document.querySelector('#obTop .ob-ficha');if(f)f.scrollIntoView({block:'start',behavior:'smooth'})}
 else if(a==='edit'){EDIT=b.dataset.id;coloca();const c=comp(EDIT);if(c){c.open=true;c.scrollIntoView({block:'start'})}}
 else if(a==='past'){PAST=!PAST;render()}
 else if(a==='pacing'){try{const fu=futuras(t),x=fu.find(q=>q.id===SEL)||porDefecto(fu);if(x&&window.AFFPACE)AFFPACE.state().sel=competitionEventKey(x.stages[0])}catch(e){}AFFNAV.view(2,'pacing');window.scrollTo(0,0)}
 else if(a==='calor'){AFFNAV.view(2,'calor');window.scrollTo(0,0)}
 else if(a==='back'){AFFNAV.view(2,'pruebas');window.scrollTo(0,0)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#p2 [data-ob]');if(b)accion(b)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#obTop .ob-pt')){e.preventDefault();accion(e.target)}});
document.addEventListener('aff-view',e=>{if(!e.detail||e.detail.n!==2){SEL=EDIT=null;PAST=false}try{render()}catch(x){console.error('Objetivos',x)}});
['aff-datos','aff-horas','aff-turnos'].forEach(n=>document.addEventListener(n,sched));
box();
if($('season'))new MutationObserver(sched).observe($('season'),{childList:true});
sched();
window.AFFOBJ={version:'v215',render};
}catch(e){console.error('Objetivos (aff-objetivos.js)',e)}})();
