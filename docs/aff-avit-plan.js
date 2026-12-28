/* AFF · Avituallamiento desde la sesión planificada (v88, ajuste 1.2; v107: nuevo aspecto)
   Añade a «Avituallamiento → Según el entrenamiento» la fuente «Desde el Planificador»:
   - Lee las sesiones de bici del ciclo activo (AFFP.getState().generated) a partir de hoy.
   - Convierte cada paso (minutos + zona) en un bloque con %FTP = punto medio de la zona
     (las mismas zonas que usa el Planificador para exportar a Intervals).
   - Carga los bloques por el camino que ya existe («Cargar texto» de aff-avit.js): el motor, las validaciones,
     el checklist y «Copiar pauta» no cambian. aff-core.js no se toca.
   - Si la sesión cambia en el Planificador (pasos o fecha), avisa de que la pauta cargada está desactualizada.
   Se carga después de aff-planificador.js. */
(function(){try{
const $=id=>document.getElementById(id),KEY='aa-avit-plan-v1';
const host=$('avAuto'),root=$('avAutoRoot');
if(!host||!root)return;
const ZM={Z1:[45,56],Z2:[57,75],Z3:[76,88],Z4:[89,95],Z5:[96,106],Z6:[107,121],Z7:[122,150]};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fm=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',',');
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const dl=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.','')}catch(e){return d}};
/* %FTP de un paso: punto medio del rango de su zona (si el paso abarca varias zonas, de la más baja a la más alta) */
const pctOf=z=>{const k=String(z||'').match(/Z[1-7]/g);if(!k)return null;const lo=Math.min(...k.map(q=>ZM[q][0])),hi=Math.max(...k.map(q=>ZM[q][1]));return Math.round((lo+hi)/2)};
/* sesión convertible: bici con pasos de potencia (sin fuerza, descanso ni competición, cuyos pasos van vacíos) */
const conv=s=>!!s&&Number(s.hours)>0&&s.priority!=='event'&&s.priority!=='descanso'&&s.priority!=='fuerza'&&Array.isArray(s.steps)&&s.steps.length>0&&s.steps.every(x=>pctOf(x.zone)!=null&&+x.min>0);
const sig=s=>s.steps.map(x=>(+x.min)+'|'+pctOf(x.zone)).join(';');
const cyc=()=>{try{const P=window.AFFP,st=P&&P.getState&&P.getState();return st&&st.generated&&Array.isArray(st.generated.weeks)?st.generated:null}catch(e){return null}};
function each(fn){const c=cyc();if(!c)return;c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(!d||!d.date)return;[d.session,d.secondarySession].forEach((s,i)=>{if(s)fn(s,d.date,i)})}))}
function list(){const o=[],t=today();each((s,date,i)=>{if(date>=t&&conv(s))o.push({s,date,i,k:date+'|'+i})});o.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.i-b.i);return o}
/* texto en el formato del importador de aff-avit.js: «- nombre 15m 60%». El nombre va sin cifras (el importador corta en la primera);
   después se restauran los nombres completos en las casillas. */
function convert(s){const names=s.steps.map(x=>String(x.name||'Bloque').trim()||'Bloque');
 const lines=s.steps.map((x,i)=>'- '+(names[i].replace(/[0-9].*$/,'').trim()||'Bloque')+' '+(+x.min)+'m '+pctOf(x.zone)+'%');
 return{text:'Sesión del Planificador\n'+lines.join('\n'),names}}
const getL=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const setL=v=>{try{if(v)localStorage.setItem(KEY,JSON.stringify(v));else localStorage.removeItem(KEY)}catch(e){}};
let busy=false,sel=null,MSG='';
const card=document.createElement('div');card.className='glass-card u-card gap';card.id='avPlan';host.insertBefore(card,root);
/* referencia de CH por duración (02_Avituallamiento.md): solo informativa, no cambia los parámetros */
function chRef(min){return min<45?'Menos de 45 min: generalmente no hacen falta carbohidratos.':min<60?'45–60 min: cantidades pequeñas o según la intensidad.':min<=150?'1–2,5 h: orientativo 30–60 g/h.':'Más de 2,5 h: orientativo 60–90 g/h (tu tolerancia declarada llega hasta 90 g/h).'}
function stale(){const L=getL();if(!L)return null;let f=null;each((s,date)=>{if(f)return;if(L.id?s.hyId===L.id:(date===L.date&&s.type===L.type))f={s,date}});
 if(!f)return'La sesión del '+dl(L.date)+' ('+esc(L.type||'sesión')+') ya no está en el ciclo del Planificador.';
 if(!conv(f.s))return'La sesión del '+dl(L.date)+' ya no tiene pasos de potencia en el Planificador.';
 if(f.date!==L.date)return'La sesión se movió en el Planificador: del '+dl(L.date)+' al '+dl(f.date)+'.';
 if(sig(f.s)!==L.sig)return'Los pasos de la sesión del '+dl(L.date)+' han cambiado en el Planificador.';return null}
function draw(){const O=list(),L=getL(),sg=stale();
 if(!sel||!O.some(o=>o.k===sel))sel=(L&&O.some(o=>o.k===L.k)?L.k:O[0]&&O[0].k)||null;
 const cur=O.find(o=>o.k===sel);
 const ban=sg?'<div class="u-w">⚠️ <b>Pauta desactualizada</b><br>'+sg+' Si la pauta de abajo viene de esa sesión, vuelve a cargarla.</div>':'';
 card.innerHTML='<div class="u-h"><h2>Desde el Planificador</h2></div><div class="u-s">'+ban+(O.length?
  '<label class="u-fld"><span class="u-eb">Sesión planificada</span><select id="apS" class="u-in">'+O.map(o=>'<option value="'+esc(o.k)+'"'+(o.k===sel?' selected':'')+'>'+esc(dl(o.date)+' · '+(o.s.type||'Sesión')+' · '+fm(o.s.steps.reduce((a,x)=>a+(+x.min),0)/60,1)+' h'+(o.i?' (2.ª sesión)':''))+'</option>').join('')+'</select></label>'+
  '<div class="u-a"><button class="u-b p" type="button" data-ap="go">Cargar sesión</button></div>'+
  (cur?'<p class="u-note">'+cur.s.steps.length+' bloques · %FTP = punto medio de la zona de cada paso (estimación, no el rango exacto). '+chRef(cur.s.steps.reduce((a,x)=>a+(+x.min),0))+' El CH objetivo no cambia solo: ajústalo en Parámetros.</p>':'')
  :'<p class="u-note">No hay sesiones de bici con pasos de potencia desde hoy en el ciclo del Planificador. Las salidas de competición no llevan pasos: usa «Importar» o «Ruta manual».</p>')+
  (MSG?'<p class="u-note" id="apM"'+(MSG.startsWith('⚠')?' style="color:var(--coral);font-weight:600"':'')+'>'+esc(MSG)+'</p>':'')+'</div>'}
/* carga: rellena el texto, pulsa «Cargar texto» y restaura los nombres completos de los bloques */
function open(s,date,i){
 if(!conv(s)){MSG='⚠ Esa sesión no tiene pasos de potencia convertibles.';draw();return false}
 busy=true;let ok=false;
 try{const c=convert(s);
  if(typeof window.tab==='function')window.tab(12);
  let ta=$('aaT');if(!ta){const b=root.querySelector('[data-a="mi"]');if(b)b.click();ta=$('aaT')}
  const bt=root.querySelector('[data-a="lt"]');
  if(!ta||!bt)throw Error('no se encuentra el cuadro de texto de Avituallamiento');
  ta.value=c.text;ta.dispatchEvent(new Event('input',{bubbles:true}));bt.click();
  const m=$('aaMsg');if(m&&m.textContent.indexOf('⚠')===0)throw Error(m.textContent.replace(/^⚠\s*/,''));
  const ins=[].slice.call(root.querySelectorAll('input[data-f="n"]'));
  if(ins.length===c.names.length){ins.forEach((el,k)=>{el.value=c.names[k];el.dispatchEvent(new Event('input',{bubbles:true}))})}
  const m2=$('aaMsg');if(m2)m2.textContent=c.names.length+' bloques cargados del Planificador ('+dl(date)+' · '+(s.type||'sesión')+')';
  setL({k:date+'|'+(i||0),date,id:s.hyId||null,type:s.type||'',sig:sig(s)});
  MSG='Cargada: '+dl(date)+' · '+(s.type||'sesión')+'.'+(ins.length===c.names.length?'':' Algún bloque no se leyó igual: revísalos.');ok=true;
  try{host.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}
 }catch(er){MSG='⚠ No se pudo cargar: '+er.message}
 busy=false;draw();return ok}
card.addEventListener('click',e=>{const b=e.target.closest('[data-ap]');if(!b)return;const o=list().find(x=>x.k===sel);if(o)open(o.s,o.date,o.i)});
card.addEventListener('change',e=>{if(e.target.id==='apS'){sel=e.target.value;MSG='';draw()}});
/* si el usuario carga otra fuente a mano, la sesión del Planificador deja de ser la origen de la pauta */
root.addEventListener('click',e=>{if(busy)return;const a=e.target.closest('[data-a]');if(a&&(a.dataset.a==='lt'||a.dataset.a==='nl')){setL(null);draw()}},true);
root.addEventListener('change',e=>{if(!busy&&e.target.id==='aaF'){setL(null);draw()}},true);
/* refrescar la lista al volver a Avituallamiento o a la pestaña de la app */
const t0=window.tab;if(typeof t0==='function')window.tab=function(n){const r=t0.apply(this,arguments);if(n===1||n===12)setTimeout(draw,0);return r};
const t1=$('t1');if(t1)t1.addEventListener('click',()=>setTimeout(draw,0));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
window.AFFAVP={olvida:()=>{setL(null);MSG='';draw()},open,list,convert,pctOf,conv,stale};
draw();
}catch(e){console.error('Avituallamiento desde Planificador',e)}})();
