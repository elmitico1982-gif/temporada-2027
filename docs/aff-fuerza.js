/* AFF · aff-fuerza.js (v229: bloque pesado y A más uno de la B; v228: aviso de víspera, 1RM estimado, movilidad y core; v193) — Fuerza › Hoy (registro serie a serie) · Músculos (mapa de la semana) · Progreso (gráfica, serie a serie, balance e historial) (mezcla de las maquetas «lista rápida» y «mapa muscular»).
   No toca aff-core.js: el fz() del core sigue pintando debajo, oculto, y este módulo pinta encima. Se carga donde la v124.
   Registro «fz2»: cada ejercicio conserva {n,s,r,k,i} como resumen y añade sets:[{r,k,i,ok}], ps (series previstas) y pr ([reps mín, reps máx]).
   El resumen lo calcula AFFSETS (aff-planificador.js). Las sesiones antiguas se editan con su resumen: no se inventan series.
   API: AFFFZ {vista(), set(v), refresh()}; AFFCUERPO {svg(nombre,ancho), musculos(nombre)}. */
(function(){try{
const $=id=>document.getElementById(id);
if(!$('fz')||typeof LG==='undefined'||typeof FZ==='undefined'||typeof fz!=='function'||!window.AFFSETS)return;
const DAY=864e5,isN=v=>typeof v==='number'&&isFinite(v);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=v=>isN(v)?String(Math.round(v*100)/100).replace('.',','):'';
const num=t=>{const s=String(t).trim().replace(',','.');if(!/^\d+(\.\d+)?$/.test(s))return'';return +s};
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dLab=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?(+iso.slice(8))+' '+MES[+iso.slice(5,7)-1]:'';
const isoW=n=>new Date(WS+n*DAY).toISOString().slice(0,10);
const wkLab=k=>dLab(isoW(k*7))+' – '+dLab(isoW(k*7+6));

/* ---------- cuerpo y músculos ---------- */
const P={"F0":["M0,60L12,60L38,82L46,118L32,186L42,215L41,256L30,262L0,232Z","M68,231L77,228C83,240 83,254 77,262C70,262 67,250 68,231Z","M18,424L31,424C34,434 39,443 37,449L20,449C17,442 17,432 18,424Z","M14,322L38,322L34,344L16,344Z","M10,65C14,72 25,77 35,80C27,83 14,82 4,84Z","M37,81C50,79 61,90 61,107C61,115 58,121 55,124C50,116 44,106 39,99C36,92 35,85 37,81Z","M2,87C14,82 28,82 35,85C37,95 42,104 48,112C44,122 30,128 18,126C8,125 2,121 2,114Z","M49,117C52,124 57,126 61,120C65,132 67,147 64,162C59,167 54,165 51,159C47,146 46,130 49,117Z","M52,168C57,171 62,169 65,165C71,178 76,200 76,226L68,229C63,212 53,192 52,168Z","M2,129L16,130C18,134 18,139 17,143L2,143Z","M2,146L17,146C18,151 18,157 17,161L2,161Z","M2,164L17,164C18,170 18,176 17,181L2,181Z","M2,184L17,184C17,200 12,214 2,226Z","M20,130C30,131 38,127 43,121C42,145 34,166 34,184C35,196 38,206 40,213C32,212 24,206 20,198Z","M42,222C50,245 50,287 42,319C37,321 34,312 33,300C32,275 34,245 42,222Z","M39,221C32,245 31,285 31,306C28,314 24,314 22,306C18,280 18,252 24,234C28,228 33,223 39,221Z","M19,278C20,296 23,310 28,318C27,328 18,331 14,323C11,308 13,290 19,278Z","M3,232C10,228 16,228 21,231C16,250 16,268 17,276C13,286 12,298 11,306C6,286 3,256 3,232Z","M31,343C41,354 42,380 35,402L31,420L27,420C27,395 28,370 28,344Z","M17,342C11,358 13,384 19,404L23,420C25,395 25,365 25,344Z"],"F":["M10,65C14,72 25,77 35,80C27,83 14,82 4,84Z","M37,81C50,79 61,90 61,107C61,115 58,121 55,124C50,116 44,106 39,99C36,92 35,85 37,81Z","M2,87C14,82 28,82 35,85C37,95 42,104 48,112C44,122 30,128 18,126C8,125 2,121 2,114Z","M49,117C52,124 57,126 61,120C65,132 67,147 64,162C59,167 54,165 51,159C47,146 46,130 49,117Z","M52,168C57,171 62,169 65,165C71,178 76,200 76,226L68,229C63,212 53,192 52,168Z","M2,129L16,130C18,134 18,139 17,143L2,143Z","M2,146L17,146C18,151 18,157 17,161L2,161Z","M2,164L17,164C18,170 18,176 17,181L2,181Z","M2,184L17,184C17,200 12,214 2,226Z","M20,130C30,131 38,127 43,121C42,145 34,166 34,184C35,196 38,206 40,213C32,212 24,206 20,198Z","M42,222C50,245 50,287 42,319C37,321 34,312 33,300C32,275 34,245 42,222Z","M39,221C32,245 31,285 31,306C28,314 24,314 22,306C18,280 18,252 24,234C28,228 33,223 39,221Z","M19,278C20,296 23,310 28,318C27,328 18,331 14,323C11,308 13,290 19,278Z","M3,232C10,228 16,228 21,231C16,250 16,268 17,276C13,286 12,298 11,306C6,286 3,256 3,232Z","M31,343C41,354 42,380 35,402L31,420L27,420C27,395 28,370 28,344Z","M17,342C11,358 13,384 19,404L23,420C25,395 25,365 25,344Z"],"B0":["M0,60L12,60L38,82L46,118L32,186L42,215L41,256L30,262L0,232Z","M68,231L77,228C83,240 83,254 77,262C70,262 67,250 68,231Z","M18,424L31,424C34,434 39,443 37,449L20,449C17,442 17,432 18,424Z","M14,322L38,322L34,344L16,344Z","M1,62L10,65C13,74 26,78 36,81C28,90 18,100 11,120L1,150Z","M37,81C50,79 61,90 61,107C61,115 58,121 55,124C50,116 44,106 39,99C36,92 35,85 37,81Z","M34,87C40,98 44,105 47,112C38,120 26,122 15,117C19,104 26,94 34,87Z","M13,122C26,127 40,124 48,116C47,140 39,165 31,187C22,182 10,172 4,154Z","M2,159C8,174 18,185 29,190L31,205C20,204 10,208 2,216Z","M49,117C52,124 57,126 61,120C65,132 67,147 64,162C59,167 54,165 51,159C47,146 46,130 49,117Z","M52,168C57,171 62,169 65,165C71,178 76,200 76,226L68,229C63,212 53,192 52,168Z","M2,221C12,209 28,207 39,212C48,226 48,246 39,256C26,262 10,262 2,252Z","M43,257C48,280 44,305 38,326C32,326 29,318 28,306C26,288 26,274 28,265C34,264 39,261 43,257Z","M4,260C12,265 20,266 25,265C23,285 25,305 25,318C22,328 16,328 14,322C9,302 4,282 4,260Z","M28,334C37,336 43,350 41,368C39,378 33,382 28,380C26,366 26,350 28,334Z","M25,334C16,336 10,350 12,368C14,380 21,386 26,382C24,366 24,350 25,334Z","M14,385C19,391 33,389 39,383C37,398 32,410 30,422L21,422C19,408 15,398 14,385Z"],"B":["M1,62L10,65C13,74 26,78 36,81C28,90 18,100 11,120L1,150Z","M37,81C50,79 61,90 61,107C61,115 58,121 55,124C50,116 44,106 39,99C36,92 35,85 37,81Z","M34,87C40,98 44,105 47,112C38,120 26,122 15,117C19,104 26,94 34,87Z","M13,122C26,127 40,124 48,116C47,140 39,165 31,187C22,182 10,172 4,154Z","M2,159C8,174 18,185 29,190L31,205C20,204 10,208 2,216Z","M49,117C52,124 57,126 61,120C65,132 67,147 64,162C59,167 54,165 51,159C47,146 46,130 49,117Z","M52,168C57,171 62,169 65,165C71,178 76,200 76,226L68,229C63,212 53,192 52,168Z","M2,221C12,209 28,207 39,212C48,226 48,246 39,256C26,262 10,262 2,252Z","M43,257C48,280 44,305 38,326C32,326 29,318 28,306C26,288 26,274 28,265C34,264 39,261 43,257Z","M4,260C12,265 20,266 25,265C23,285 25,305 25,318C22,328 16,328 14,322C9,302 4,282 4,260Z","M28,334C37,336 43,350 41,368C39,378 33,382 28,380C26,366 26,350 28,334Z","M25,334C16,336 10,350 12,368C14,380 21,386 26,382C24,366 24,350 25,334Z","M14,385C19,391 33,389 39,383C37,398 32,410 30,422L21,422C19,408 15,398 14,385Z"]};
/* grupo → trazados (F = frente, B = espalda) */
const M={cuad:['F',[10,11,12]],gluteo:['B',[7]],isq:['B',[8,9]],gemelo:['B',[10,11]],soleo:['B',[12]],pecho:['F',[2]],espalda:['B',[0,2,3]],
 hombroA:['F',[1]],hombroP:['B',[1]],triceps:['B',[5]],biceps:['F',[3]]};
/* ejercicio → [principales, apoyo] (estimación) */
const EXM={'Sentadilla':[['cuad'],['gluteo']],'Sentadilla búlgara':[['cuad'],['gluteo']],'Peso muerto rumano':[['isq'],['gluteo']],'Hip thrust':[['gluteo'],['isq']],
 'Curl femoral':[['isq'],[]],'Gemelo de pie':[['gemelo','soleo'],[]],'Gemelo sentado (sóleo)':[['soleo'],['gemelo']],'Press banca':[['pecho'],['hombroA','triceps']],
 'Remo en máquina':[['espalda'],['hombroP','biceps']],'Face pulls':[['hombroP'],['espalda']]};
const COL={p:'#2E9E73',s:'#A5DDC4',o:'#C3BED4',b:'#DAD6E6'};
function body(w,label,path){
 const half=(side,x)=>{const base='<g fill="'+COL.b+'" stroke="'+COL.b+'" stroke-width="5" stroke-linejoin="round">'+P[side+'0'].map(d=>'<path d="'+d+'"/>').join('')+'</g>';
  const mus=P[side].map((d,i)=>path(side+i,d)).join('');
  return'<g transform="translate('+x+' 0)"><g fill="'+COL.b+'"><ellipse cx="0" cy="30" rx="19" ry="25"/><rect x="-11" y="46" width="22" height="24"/></g>'+base+'<g transform="scale(-1 1)">'+base+'</g><g>'+mus+'</g><g transform="scale(-1 1)">'+mus+'</g></g>'};
 return'<svg class="fzx-body" viewBox="0 0 380 458" width="'+w+'" height="'+Math.round(w*458/380)+'" role="img" aria-label="'+esc(label)+'">'+half('F',95)+half('B',285)+'</svg>'}
function svg(n,w){
 const m=EXM[n],tone={};
 if(m){m[1].forEach(g=>M[g][1].forEach(i=>tone[M[g][0]+i]='s'));m[0].forEach(g=>M[g][1].forEach(i=>tone[M[g][0]+i]='p'))}
 return body(w,m?'Músculos de '+n:n+': sin músculo asignado',(id,d)=>'<path d="'+d+'" fill="'+COL[tone[id]||'o']+'"/>')}
window.AFFCUERPO={svg,musculos:n=>EXM[n]?{principal:EXM[n][0].slice(),apoyo:EXM[n][1].slice()}:null};

/* ---------- datos ---------- */
let AB=null,RX=null,MSG='',ARM='';
const OPEN={};
/* v229: el ejercicio de la B que acompaña a la A entra en la lista. s.ax recuerda que ya se añadió (si lo quitas, no vuelve). */
const extraOf=l=>{const r=RX&&RX[l]&&RX[l].rows.find(r=>r.extra);return r?r.n:''};
function conExtra(s,l){const n=extraOf(l);
 if(s.ax&&s.ax!==n){const j=s.ex.findIndex(e=>e.n===s.ax),e=s.ex[j];if(e&&!hasSum(e)&&!(e.sets||[]).some(hasData))s.ex.splice(j,1);delete s.ax}
 if(n&&!s.ax&&!s.ex.some(e=>e.n===n)){const i=s.ex.findIndex(e=>e.n==='Peso muerto rumano');s.ex.splice(i<0?s.ex.length:i+1,0,X(n,'','','',''));s.ax=n}
 return s}
const ses=l=>{l=l||AB;const s=getS(FZ.k,l);return conExtra(Object.assign({},s,{ex:s.ex.slice()}),l)}; /* lectura: no crea el registro */
const sesW=()=>conExtra(ens(FZ.k,AB),AB);                      /* escritura */
const plan=(n,l)=>{const p=RX&&RX[l||AB];return(p&&p.rows&&p.rows.find(r=>r.n===n))||null};
const rirT=pr=>{const v=pr?parseInt(pr.rir,10):NaN;return isN(v)?v:null};
const hasSum=e=>isN(e.s)||isN(e.r)||isN(e.k)||isN(e.i);
const useSets=e=>Array.isArray(e.sets)&&(!hasSum(e)||!!AFFSETS.detail(e));
const blank=()=>({r:'',k:'',i:'',ok:false});
/* v228 (E7) */
const kg=v=>F(v)+' kg';
/* v264: referencia de la temporada anterior (UP.arranque, la guarda el cierre) mientras no haya registro nuevo */
const refDe=n=>{try{const a=UP.arranque&&UP.arranque.fuerza_ultimas_cargas,e=Array.isArray(a)?a.find(x=>x&&x.ejercicio===n):null;return e&&isN(e.kg)&&isN(e.series)&&isN(e.reps)?e:null}catch(x){return null}};
const tRef=e=>e.temporada?' ('+e.temporada+')':' (temp. anterior)';
const refTxt=n=>{const e=refDe(n);return e?F(e.kg)+' kg · '+e.series+'×'+e.reps+tRef(e)+(isN(e.max_kg)&&e.max_kg>e.kg?'. Máxima: '+F(e.max_kg)+' kg':''):''};
function rmLine(n){if(!AFFSETS.rmNames.includes(n))return'';const r=AFFSETS.rm(LG,n);if(!r.last){const e=refDe(n);return e&&isN(e.rm)?'1RM '+esc(e.temporada||'temp. anterior')+': '+kg(e.rm):'1RM: sin estimación'}return'1RM estimado '+kg(r.last.v)+(r.last.date?' ('+dLab(r.last.date)+')':'')}
function rmCard(){
 const cards=AFFSETS.rmNames.map(n=>{const r=AFFSETS.rm(LG,n);if(!r.last)return'';
  return'<div class="fzx-rm"><div class="fzx-mt"><b>'+esc(n)+(n==='Sentadilla búlgara'?' · por pierna':'')+'</b><strong>'+kg(r.last.v)+'</strong></div><p class="fzx-rms '+r.status+'">'+r.text+(r.restart?' · cuenta reiniciada por un salto de más del 10 %':'')+'</p><ol>'+r.seg.slice(-4).map(p=>'<li><b>'+F(p.v)+'</b><small>'+(p.date?dLab(p.date):'s/f')+'</small></li>').join('')+'</ol></div>'}).join('');
 return'<div class="card"><b class="fzx-tt">1RM estimado</b><p class="fzx-note">Estimado con Epley y RIR. No es un test ni fija cargas.</p>'+(cards||'<p class="fzx-note">Aún no hay series que cuenten.</p>')+'<p class="fzx-note">Cuentan las series hechas con repeticiones + RIR de 13 o menos, salvo pierna reducida. Tendencia desde 4 sesiones.</p></div>'}
/* movilidad y core: se marcan, no cuentan como series */
function extraCard(rx,f,title){const st=rx&&rx.extra&&rx.extra[f];if(!st)return'';
 if(f==='core'&&rx.sum.includes('versión corta'))return'';
 const on=!!ses()[f];return'<button type="button" class="card fzx-xt'+(on?' on':'')+'" data-za="xt" data-zv="'+f+'" aria-pressed="'+on+'"><i aria-hidden="true">'+(on?CK:'')+'</i><span><b>'+title+(st.min?' · '+st.min+' min':'')+'</b><small>'+esc(st.detail||'')+' No cuenta como serie.</small></span></button>'}
/* v229 · bloque pesado */
let BQ=null;
function bloqueCard(){
 BQ=null;try{BQ=window.AFFP&&AFFP.bloque&&AFFP.bloque(FZ.k)}catch(e){}
 const v=BQ;if(!v)return'';
 const b=(act,txt,pri)=>'<button type="button" data-za="blq" data-zv="'+act+'"'+(pri?' class="pri"':'')+'>'+txt+'</button>';
 const cargas=v.loads.map(x=>x.n.toLowerCase()+' '+x.k).join(' · ');
 if(!v.r)return'<div class="card fzx-vis leve"><b>Bloque pesado</b><p>Sentadilla, peso muerto rumano y press banca a '+v.reps+' reps, RIR '+v.rir+': '+esc(cargas)+'. El resto, como en base.</p><p>Solo con técnica estable y sin molestias.'+(v.why.length?' Ahora hay '+v.why.join(' y ')+': mejor esperar.':'')+'</p>'+b('si','Empezar bloque',!v.why.length)+b('no','Seguir en base',!!v.why.length)+'</div>';
 if(v.r==='no')return'<div class="card fzx-vis leve"><p>Sigues en base.</p>'+b('preguntar','Cambiar')+'</div>';
 if(v.base)return'<div class="card fzx-vis leve"><p>Esta semana, en base.</p>'+b('pesado','Volver al bloque pesado')+'</div>';
 if(v.why.length)return'<div class="card fzx-vis"><b>Valora volver a base</b><p>Hay '+esc(v.why.join(' y '))+'.</p>'+b('base','Esta semana en base',true)+'</div>';
 return'<div class="card fzx-vis leve"><p>Bloque pesado en marcha ('+v.reps+' reps).</p>'+b('base','Esta semana en base')+b('preguntar','Salir del bloque')+'</div>'}
/* aviso de víspera */
let VI=null;
function visCard(){
 VI=null;try{VI=window.AFFP&&AFFP.vispera&&AFFP.vispera(FZ.k,AB)}catch(e){}
 const v=VI;if(!v)return'';
 const b=(act,txt,arg,pri)=>'<button type="button" data-za="vis" data-zv="'+act+'"'+(arg?' data-zd="'+arg+'"':'')+(pri?' class="pri"':'')+'>'+txt+'</button>';
 if(!v.key)return v.red&&!v.locked?'<div class="card fzx-vis"><p><b>Pierna reducida</b>: 2 series, misma carga, parando a RIR 4.</p>'+b('completa','Volver a la sesión completa')+'</div>':'';
 const when=v.key.gap===1?'El día siguiente ('+v.key.dateTxt+')':'Dos días después ('+v.key.dateTxt+')';
 let h='<div class="card fzx-vis'+(v.key.gap===2?' leve':'')+'"><b>'+(v.key.gap===1?'Víspera de una sesión clave':'Aviso leve')+'</b><p>'+when+' toca «'+esc(v.key.name)+'»'+(v.key.paso?', con bloque en Paso':'')+'. La pierna puede llegar cargada.</p>';
 if(v.locked)return h+(v.red?'<p>Sesión en pierna reducida.</p>':'')+'</div>';
 if(v.kept)return h+'<p>Elegiste dejarla igual.</p>'+b('reabrir','Cambiar')+'</div>';
 if(v.red)return h+'<p><b>Pierna reducida</b>: 2 series, misma carga, parando a RIR 4 aunque salgan menos repeticiones.</p>'+b('completa','Volver a la sesión completa')+'</div>';
 v.moves.forEach(m=>{h+=b('mover','Mover al '+esc(m.label),m.date)});
 if(!v.moves.length)h+='<p>No queda hueco para moverla esta semana'+(v.paron?'.':': se recomienda pierna reducida.')+'</p>';
 if(!v.paron)h+=b('reducir','Pierna reducida: 2 series, RIR 4','',!v.moves.length);
 return h+b('igual','Dejar igual',v.key.date)+'</div>'}
const rowsOf=(e,l)=>useSets(e)?e.sets:Array.from({length:(plan(e.n,l)||{}).s||3},blank);
const doneN=e=>useSets(e)?AFFSETS.done(e.sets).length:isN(e.s)?e.s:0;
const hasData=x=>x&&(x.ok||x.r!==''||x.i!=='');
const anyData=s=>(s.ex||[]).some(e=>hasSum(e)||(e.sets||[]).some(x=>x.ok));
function ensureSets(e){if(!useSets(e)){e.sets=rowsOf(e)}return e.sets}
function stamp(e){ /* series previstas y rango del momento en que se marca la primera serie */
 if(AFFSETS.done(e.sets).length>1)return;const p=plan(e.n);
 if(p&&p.red)e.red=true;else delete e.red; /* v228 */
 if(p&&p.desc)e.desc=true;else delete e.desc; /* v247: la descarga no cuenta en la progresión */
 if(p){e.ps=p.s;if(Array.isArray(p.rng))e.pr=p.rng.slice()}else{delete e.ps;delete e.pr}}
function commit(e){Object.assign(e,AFFSETS.summary(e.sets));save()}
function dateNow(){const s=sesW();if(!s.d){s.d=tIso();if(viewNow()==='sesion'){const d=$('fzxDate');if(d)d.value=s.d;hint()}}}
/* última sesión de ese ejercicio antes de la que se está viendo */
function lastOf(n){
 const cur='w'+FZ.k+AB,s0=ses(),lim=s0.d||tIso();let best=null;
 Object.keys(LG).forEach(key=>{const m=/^w(\d+)([AB])$/.exec(key);if(!m||key===cur)return;const s=LG[key],d=s.d||isoW(+m[1]*7+6);if(d>lim||(best&&d<=best.d))return;
  const e=(s.ex||[]).find(x=>x.n===n&&isN(x.s)&&isN(x.r));if(e)best={d,e}});
 if(!best)return'';const e=best.e,d=AFFSETS.detail(e);
 if(d){const eq=d.every(x=>x.k===d[0].k);return(eq?F(d[0].k):d.map(x=>F(x.k)).join('/'))+' kg · '+d.map(x=>x.r).join(', ')}
 return(isN(e.k)?F(e.k)+' kg · ':'')+e.s+'×'+e.r}

/* ---------- pintado ---------- */
const planTxt=pr=>pr?pr.s+' × '+pr.rr+' · '+pr.kTxt+' · RIR '+pr.rir:'';
const rirCls=(v,pr)=>{const t=rirT(pr);return!isN(v)||t==null?'':v>=t?' ok':' low'};
const CK='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
function chips(e){
 if(!useSets(e)&&hasSum(e))return'<span class="fzx-old">'+(isN(e.s)?e.s+' s.':'•')+'</span>';
 return'<span class="fzx-chips" aria-label="'+doneN(e)+' series hechas">'+rowsOf(e).map((x,i)=>'<i'+(x.ok?' class="on"':'')+'>'+(i+1)+'</i>').join('')+'</span>'}
const inp=(i,j,f,v,ph,label,cls)=>'<input type="text" inputmode="decimal" autocomplete="off" class="fzx-in'+(cls||'')+'" data-zx="'+i+'" data-zs="'+j+'" data-zf="'+f+'" value="'+F(v)+'" placeholder="'+esc(ph)+'" aria-label="'+esc(label)+'">';
function bodyHtml(e,i){
 const pr=plan(e.n),m=EXM[e.n];
 let h='<div class="fzx-top">'+svg(e.n,84)+'<div class="fzx-info">'+(pr?'<p><b>Plan:</b> '+esc(planTxt(pr))+'</p>':'<p>Sin plan para esta semana.</p>')
  +((lastOf(e.n)||refTxt(e.n))?'<p>Última: '+esc(lastOf(e.n)||refTxt(e.n))+'</p>':'')+(pr&&pr.why?'<p class="fzx-why">'+esc(pr.why.charAt(0).toUpperCase()+pr.why.slice(1))+'</p>':'')+(m?'':'<p class="fzx-why">Sin músculo asignado.</p>')+'</div></div>';
 if(!useSets(e)&&hasSum(e)){
  h+=sumInputs(e,i,pr);
 }else{
  h+=headRow;
  rowsOf(e).forEach((x,j)=>{h+=setRow(x,i,j,pr)});
  const n=rowsOf(e).length;
  h+='<div class="fzx-acts"><button type="button" data-za="fill" data-zx="'+i+'"'+(pr?'':' disabled')+'>Rellenar con el plan</button><button type="button" data-za="less" data-zx="'+i+'"'+(n<2?' disabled':'')+' aria-label="Quitar la última serie">'+(ARM==='less'+i?'¿Quitar S'+n+'?':'− Serie')+'</button><button type="button" data-za="more" data-zx="'+i+'">+ Serie</button></div>';
 }
 h+=(MSG&&MSG.i===i?'<p class="fzx-msg" role="alert">'+esc(MSG.t)+'</p>':'')+'<button type="button" class="fzx-del" data-za="del" data-zx="'+i+'">'+(ARM==='del'+i?'Pulsa otra vez para quitar el ejercicio':'Quitar ejercicio')+'</button>';
 return h}
function exHtml(e,i){
 const open=OPEN[AB]===e.n,pr=plan(e.n);
 return'<div class="card fzx-ex'+(open?' open':'')+'" data-ze="'+i+'"><button type="button" class="fzx-h" data-za="open" data-zx="'+i+'" aria-expanded="'+open+'">'+svg(e.n,44)
  +'<span class="fzx-t"><b>'+esc(e.n)+'</b><small>'+esc(pr?(pr.k!=null?pr.kTxt+' · ':'')+pr.rr+' · RIR '+pr.rir:lastOf(e.n)||(refDe(e.n)?'sin registro esta temporada':'sin registro'))+'</small>'+(pr&&pr.est?'<em class="fzx-est">Estimada</em>':'')+(rmLine(e.n)?'<small class="fzx-rml">'+rmLine(e.n)+'</small>':'')+'</span>'+chips(e)+'<span class="fzx-chev" aria-hidden="true">›</span></button>'
  +(open?'<div class="fzx-b">'+bodyHtml(e,i)+'</div>':'')+'</div>'}
function hint(){const h=$('fzxHint'),d=ses().d,k=FZ.k;if(!h)return;
 h.textContent=!d?'Si la dejas vacía, se guarda la de hoy al marcar la primera serie. La progresión usa esta fecha.':(d<isoW(k*7)||d>isoW(k*7+6))?'Esta fecha cae fuera de la semana '+(k+1)+'; la sesión sigue contando en esa semana. La progresión usa esta fecha.':'La progresión usa esta fecha.'}
function render(){
 const box=$('fzxHoy');if(!box)return;
 const k=FZ.k,s=ses(),ex=s.ex||[];
 if(OPEN[AB]===undefined){const e=ex.find(e=>!(hasSum(e)&&!useSets(e))&&doneN(e)<rowsOf(e).length);OPEN[AB]=e?e.n:''}
 const rx=RX&&(RX[AB]||RX.A||RX.B);
 box.innerHTML='<div class="fzx-wk"><button type="button" data-za="prev" aria-label="Semana anterior"'+(k<1?' disabled':'')+'>‹</button><div><b>Semana '+(k+1)+'</b><small>'+wkLab(k)+(k===CUR?' · actual':'')+'</small></div><button type="button" data-za="next" aria-label="Semana siguiente">›</button></div>'
  +(k!==CUR?'<button type="button" class="fzx-today" data-za="today">Ir a la semana actual</button>':'')
  +'<div class="fzx-seg" role="group" aria-label="Sesión">'+['A','B'].map(l=>'<button type="button" data-za="ab" data-zl="'+l+'" aria-pressed="'+(AB===l)+'">Sesión '+l+(anyData(getS(k,l))?' ✓':'')+'</button>').join('')+'</div>'
  +visCard()+bloqueCard()
  +'<div class="card fzx-head">'+(rx&&RX[AB]?'<p class="fzx-tags"><span>'+esc(rx.label.charAt(0).toUpperCase()+rx.label.slice(1))+'</span>'+(rx.bloque?'<span>'+rx.bloque+'</span>':'')+(rx.deload?'<span>Descarga</span>':'')+(rx.red?'<span>Pierna reducida</span>':'')+'</p>':'')+'<p class="fzx-note">'+esc(rx?rx.sum:PRE[k]||'Pendiente de planificar: genera el ciclo en el Planificador.')+(RX&&!RX[AB]?' · Esta sesión no está prevista en el plan de esta semana.':'')+'</p>'
  +'<label class="fzx-date">Fecha en que la haces<input type="date" id="fzxDate" value="'+esc(s.d||'')+'"></label><p class="fzx-note" id="fzxHint"></p></div>'
  +extraCard(rx,'mov','Movilidad y activación')+ex.map(exHtml).join('')+extraCard(rx,'core','Core, al final')
  +'<div class="card fzx-foot"><div class="fzx-add"><input list="fzxList" id="fzxNew" aria-label="Añadir ejercicio" placeholder="Añadir ejercicio"><button type="button" data-za="add">Añadir</button></div>'
  +'<datalist id="fzxList">'+[...new Set([...TPL.A,...TPL.B])].map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>'
  +'<textarea rows="3" id="fzxNote" aria-label="Notas de la sesión" placeholder="Notas de la sesión">'+esc(s.note||'')+'</textarea></div>'
  +'<p class="fzx-note">Se guarda solo. En la sentadilla búlgara, el peso es por pierna. Los músculos marcados son una estimación (principal y de apoyo).</p>';
 hint()}
/* repinta solo un ejercicio (conserva el resto de la pantalla) */
function paint(i){const c=$('fzxHoy').querySelector('[data-ze="'+i+'"]'),e=ses().ex[i];if(c&&e){const t=document.createElement('div');t.innerHTML=exHtml(e,i);c.replaceWith(t.firstChild)}
 const b=$('fzxHoy').querySelector('[data-za="ab"][data-zl="'+AB+'"]');if(b)b.textContent='Sesión '+AB+(anyData(ses())?' ✓':'')}

function load(){try{RX=(window.AFFP&&AFFP.strengthRxForWeek)?AFFP.strengthRxForWeek(FZ.k):null}catch(e){RX=null}
 if(!AB)AB=['A','B'].find(l=>!anyData(getS(FZ.k,l)))||'A'}
function mount(){
 const root=$('fz');if(!root||!root.children.length)return;
 let box=$('fzx');
 if(!box){[...root.children].forEach(e=>e.classList.add('fz-off'));box=document.createElement('div');box.id='fzx';box.innerHTML='<div id="fzxHoy" data-fzv="sesion"></div><div id="fzxMus" data-fzv="musculos"></div><div id="fzxPro" data-fzv="progreso"></div>';root.appendChild(box)}
 load();render();view()}

/* ---------- Músculos ---------- */
const GR=[['gl','Glúteo',['gluteo']],['cu','Cuádriceps',['cuad']],['is','Isquios',['isq']],['gs','Gemelo y sóleo',['gemelo','soleo']],['es','Espalda',['espalda']],
 ['pe','Pecho',['pecho']],['ha','Hombro anterior',['hombroA']],['hp','Hombro posterior',['hombroP']],['bi','Bíceps',['biceps']],['tr','Tríceps',['triceps']]];
const ST={full:['Completo','#14694C'],part:['A medias','#5DBE96'],pend:['Pendiente','#FFFFFF'],none:['Sin trabajo directo','#C3BED4']};
let SEL='',EDIT='';
/* peso de una serie de ese ejercicio para una lista de músculos: 1 principal, 0,5 apoyo */
const wOf=(n,keys)=>{const m=EXM[n];return!m?0:keys.some(x=>m[0].includes(x))?1:keys.some(x=>m[1].includes(x))?.5:0};
const planned=l=>(RX&&RX[l]&&RX[l].rows)||[];
const recorded=l=>(LG['w'+FZ.k+l]&&LG['w'+FZ.k+l].ex)||[];
function count(keys){
 const t={plan:0,done:0,dp:false};
 ['A','B'].forEach(l=>{planned(l).forEach(r=>{const w=wOf(r.n,keys);t.plan+=w*r.s;if(w===1)t.dp=true});
  recorded(l).forEach(e=>{const w=wOf(e.n,keys),n=doneN(e,l);t.done+=w*n;if(w===1&&n)t.dp=true})});
 return t}
const stateOf=(t,hasPlan)=>!t.dp?'none':!t.done?'pend':hasPlan&&t.done>=t.plan?'full':'part';
function mapSvg(w,hasPlan){
 const reg={};Object.keys(M).forEach(k=>{const st=stateOf(count([k]),hasPlan),g=GR.find(g=>g[2].includes(k));M[k][1].forEach(i=>reg[M[k][0]+i]={k,st,g})});
 return body(w,'Mapa muscular de la semana, frente y espalda',(id,d)=>{const r=reg[id];if(!r)return'<path d="'+d+'" fill="'+COL.o+'"/>';
  return'<path d="'+d+'" fill="'+ST[r.st][1]+'"'+(r.st==='pend'?' stroke="#2E9E73" stroke-width="2.5"':'')+' data-za="mus" data-zm="'+r.g[0]+'" class="fzx-tap"><title>'+r.g[1]+': '+ST[r.st][0]+'</title></path>'})}
const weekNav=()=>{const k=FZ.k;return'<div class="fzx-wk"><button type="button" data-za="prev" aria-label="Semana anterior"'+(k<1?' disabled':'')+'>‹</button><div><b>Semana '+(k+1)+'</b><small>'+wkLab(k)+(k===CUR?' · actual':'')+'</small></div><button type="button" data-za="next" aria-label="Semana siguiente">›</button></div>'
 +(k!==CUR?'<button type="button" class="fzx-today" data-za="today">Ir a la semana actual</button>':'')};
const sesState=l=>{const ex=recorded(l);if(!anyData({ex}))return planned(l).length||!RX?l+' pendiente':l+' sin plan';return l+' hecha'};
function circles(e,i,l){
 const pr=plan(e.n,l);
 return'<div class="fzx-circ">'+rowsOf(e,l).map((x,j)=>{const id=l+i+'.'+j,has=x.r!==''&&x.r!=null,cls=x.ok?(rirCls(x.i,pr).trim()||'ok'):has?'draft':'empty';
  return'<button type="button" class="fzx-c '+cls+(EDIT===id?' sel':'')+'" data-za="edit" data-zsl="'+l+'" data-zx="'+i+'" data-zs="'+j+'" aria-expanded="'+(EDIT===id)+'" aria-label="Serie '+(j+1)+(has?': '+x.r+' reps'+(isN(x.i)?', RIR '+F(x.i):'')+(x.ok?'':', sin marcar'):', sin anotar')+'">'+circleTxt(x,j)+'</button>'}).join('')+'</div>'}
const circleTxt=(x,j)=>x.r!==''&&x.r!=null?'<b>'+x.r+'</b><small>'+(isN(x.i)?'RIR '+F(x.i):'sin RIR')+'</small>':'<small>Serie '+(j+1)+'</small>';
const headRow='<div class="fzx-row fzx-hd"><span>Serie</span><span>Kg</span><span>Reps</span><span>RIR</span><span>Hecha</span></div>';
function setRow(x,i,j,pr){return'<div class="fzx-row'+(x.ok?' done':'')+'"><b>S'+(j+1)+'</b>'+inp(i,j,'k',x.k,pr&&pr.k!=null?F(pr.k):'','Kg serie '+(j+1))+inp(i,j,'r',x.r,pr?pr.rr:'','Reps serie '+(j+1))+inp(i,j,'i',x.i,pr?pr.rir:'','RIR serie '+(j+1),rirCls(x.i,pr))
 +'<button type="button" class="fzx-ck" data-za="ok" data-zx="'+i+'" data-zs="'+j+'" aria-pressed="'+!!x.ok+'" aria-label="Serie '+(j+1)+' hecha">'+CK+'</button></div>'}
const sumInputs=(e,i,pr)=>'<p class="fzx-note">Sin detalle por serie: se edita el resumen.</p><div class="fzx-sum">'+[['s','Series'],['r','Reps'],['k','Kg'],['i','RIR']].map(([f,l])=>'<label>'+l+inp(i,-1,f,e[f],'',l+' de '+e.n,f==='i'?rirCls(e.i,pr):'')+'</label>').join('')+'</div>';
function musEx(e,i,l,keys){
 const pr=plan(e.n,l),sup=wOf(e.n,keys)<1;
 let h='<div class="card fzx-mx" data-zsl="'+l+'"><div class="fzx-mh"><div><b>'+esc(e.n)+'</b><small>Sesión '+l+(pr?' · plan '+pr.s+' × '+esc(pr.rr)+' · RIR '+esc(pr.rir):'')+(sup?' · apoyo (0,5)':'')+(e.n==='Sentadilla búlgara'?' · por pierna':'')+'</small></div>'+(pr&&pr.k!=null?'<span class="fzx-kg">'+esc(pr.kTxt.replace(' por pierna',''))+'</span>':'')+'</div>';
 if(!useSets(e)&&hasSum(e))h+=sumInputs(e,i,pr);
 else{h+=circles(e,i,l);const m=EDIT.match(/^([AB])(\d+)\.(\d+)$/);
  if(m&&m[1]===l&&+m[2]===i){const x=rowsOf(e,l)[+m[3]];if(x)h+='<div class="fzx-ed">'+headRow+setRow(x,i,+m[3],pr)+'</div>'}}
 return h+(MSG&&MSG.i===l+i?'<p class="fzx-msg" role="alert">'+esc(MSG.t)+'</p>':'')+'</div>'}
function renderM(){
 const box=$('fzxMus');if(!box)return;
 const hasPlan=!!RX;
 if(SEL){const g=GR.find(g=>g[0]===SEL),t=count(g[2]),list=[];let prim=new Set();
  ['A','B'].forEach(l=>{if(RX&&!RX[l]&&!LG['w'+FZ.k+l])return;ses(l).ex.forEach((e,i)=>{const w=wOf(e.n,g[2]);if(w){list.push({w,h:musEx(e,i,l,g[2])});if(w===1)prim.add(e.n)}})});
  const tone={};g[2].forEach(k=>M[k][1].forEach(i=>tone[M[k][0]+i]=1));
  box.innerHTML=weekNav()+'<button type="button" class="fzx-back" data-za="back">‹ Cuerpo</button><div class="card fzx-mhead">'+body(96,g[1],(id,d)=>'<path d="'+d+'" fill="'+(tone[id]?COL.p:COL.o)+'"/>')
   +'<div><h3>'+g[1]+'</h3><p id="fzxCount">'+countTxt(t,hasPlan)+'</p><p class="fzx-note">'+(prim.size===1?'1 ejercicio lo trabaja':prim.size+' ejercicios lo trabajan')+' como músculo principal</p></div></div>'
   +(list.sort((a,b)=>b.w-a.w).map(x=>x.h).join('')||'<div class="card"><p class="fzx-note">Ningún ejercicio de esta semana lo trabaja.</p></div>')
   +'<p class="fzx-leg"><span class="ok">En objetivo</span><span class="low">RIR por debajo del plan</span></p><p class="fzx-note">Toca un círculo para anotar kg, reps y RIR de esa serie. Músculos: estimación (principal 1, apoyo 0,5).</p>';
  return}
 const rows=GR.map(g=>({g,t:count(g[2])})),mx=Math.max(1,...rows.map(r=>Math.max(r.t.plan,r.t.done)));
 const keys=hasPlan?['full','part','pend','none']:['part','pend','none'];
 const un={};['A','B'].forEach(l=>recorded(l).forEach(e=>{const n=doneN(e,l);if(n&&!EXM[e.n])un[e.n]=(un[e.n]||0)+n}));
 box.innerHTML=weekNav()+'<div class="card fzx-map"><div class="fzx-mt"><b>Toca un músculo</b><span>'+sesState('A')+' · '+sesState('B')+'</span></div>'+mapSvg(300,hasPlan)
  +'<div class="fzx-legend">'+keys.map(k=>'<span><i class="'+k+'" style="background:'+ST[k][1]+'"></i>'+(!hasPlan&&k==='part'?'Con series hechas':ST[k][0])+'</span>').join('')+'</div>'
  +(hasPlan?'':'<p class="fzx-note">Sin ciclo generado: solo series hechas.</p>')+'</div>'
  +'<div class="card fzx-bars"><b>'+(hasPlan?'Series hechas / previstas':'Series hechas')+'</b>'+rows.map(({g,t})=>{const st=stateOf(t,hasPlan),pc=Math.min(100,t.done/(hasPlan?t.plan||t.done||1:mx)*100);
   return'<button type="button" data-za="mus" data-zm="'+g[0]+'"><span>'+g[1]+'</span><i><em style="width:'+pc+'%;background:'+(st==='pend'?'transparent':ST[st][1])+'"></em></i><strong>'+F(t.done)+(hasPlan?' / '+F(t.plan):'')+'</strong></button>'}).join('')+'</div>'
  +(Object.keys(un).length?'<div class="card"><p class="fzx-note">Sin músculo asignado: '+Object.keys(un).map(n=>esc(n)+' ('+un[n]+(un[n]===1?' serie':' series')+')').join(', ')+'.</p></div>':'')
  +'<p class="fzx-note">Estimación: cada serie cuenta 1 para el músculo principal y 0,5 para el de apoyo.</p>'}
const countTxt=(t,hasPlan)=>hasPlan?F(t.done)+' de '+F(t.plan)+' series esta semana':F(t.done)+' series esta semana';
/* al escribir en el editor de un círculo: actualiza el círculo y el total sin mover el foco */
function liveM(l,i,j){const c=$('fzxMus').querySelector('.fzx-c[data-zsl="'+l+'"][data-zx="'+i+'"][data-zs="'+j+'"]'),e=ses(l).ex[i];if(c&&e){const x=rowsOf(e,l)[j],pr=plan(e.n,l);c.innerHTML=circleTxt(x,j);c.className='fzx-c sel '+(x.ok?(rirCls(x.i,pr).trim()||'ok'):x.r!==''?'draft':'empty')}
 const g=GR.find(g=>g[0]===SEL),t=$('fzxCount');if(g&&t)t.textContent=countTxt(count(g[2]),!!RX)}

/* ---------- Progreso e historial ---------- */
const MET={k:{l:'Carga',u:' kg'},v:{l:'Volumen',u:' kg'},r:{l:'Reps',u:''}};
const PR={ex:null,per:'8',met:'k',hl:'all',hn:4};
const fN=v=>v==null||!isFinite(v)?'—':Math.round(v*10)%10?String(Math.round(v*10)/10).replace('.',','):String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const full=e=>!!(e&&e.n&&(AFFSETS.detail(e)||isN(e.s)&&isN(e.r)&&isN(e.k)));
const reg=e=>!!(e&&e.n&&hasSum(e));
const kMax=e=>{const d=AFFSETS.detail(e);return d?Math.max(...d.map(x=>x.k)):e.k};
const reps=e=>{const d=AFFSETS.detail(e);return d?d.reduce((a,x)=>a+x.r,0):e.s*e.r};
const sessions=()=>{const o=[];Object.keys(LG).forEach(key=>{const m=/^w(\d+)([AB])$/.exec(key);if(!m)return;const s=LG[key],ex=(s.ex||[]).filter(reg);
  if(ex.length||(s.note&&String(s.note).trim()))o.push({key,k:+m[1],l:m[2],d:s.d||'',ex,note:s.note||''})});return o.sort((a,b)=>b.k-a.k||(b.l>a.l?1:-1))};
function exNames(){const s=new Set();Object.values(LG).forEach(x=>(x.ex||[]).forEach(e=>{if(full(e))s.add(e.n)}));
 const u=[...new Set([...TPL.A,...TPL.B])].filter(n=>s.has(n));s.forEach(n=>{if(!u.includes(n))u.push(n)});return u}
function byWeek(nm){const o={};sessions().forEach(se=>se.ex.forEach(e=>{if(e.n!==nm||!full(e))return;const w=o[se.k]||(o[se.k]={k:0,v:0,r:0,d:''});
  w.k=Math.max(w.k,kMax(e));w.v+=AFFSETS.volume(e);w.r+=reps(e);if(se.d&&(!w.d||se.d<w.d))w.d=se.d}));return o}
const rxWeek=k=>{try{return window.AFFP&&AFFP.strengthRxForWeek&&AFFP.strengthRxForWeek(k)}catch(e){return null}};
function planRow(k,nm,l){const p=rxWeek(k);if(!p)return null;for(const x of l?[l]:['A','B']){const r=p[x]&&p[x].rows&&p[x].rows.find(y=>y.n===nm);if(r)return r}return null}
const seg=(label,attr,opts,cur)=>'<div class="fzx-seg soft" role="group" aria-label="'+label+'">'+opts.map(o=>'<button type="button" data-za="'+attr+'" data-zv="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>').join('')+'</div>';
function chart(o,ks){
 const last=ks[ks.length-1],first=ks[0];let a,b;
 if(PR.per==='8'){b=Math.max(CUR,last);a=Math.max(0,b-7)}else if(PR.per==='t'){a=0;b=Math.max(CUR,last)}else{a=first;b=last}
 const val=k=>o[k][PR.met],pts=ks.filter(k=>k>=a&&k<=b);
 const pred=[];if(PR.met==='k'){for(let k=Math.max(last,CUR>last?last:0);k<=Math.max(CUR,last)+2;k++){const r=planRow(k,PR.ex);if(r&&isN(r.k)&&k>=a)pred.push({k,v:r.k})}}
 const bb=Math.max(b,...pred.map(p=>p.k)),rr=[];for(let k=a;k<=bb;k++)rr.push(k);
 const all=pts.map(val).concat(pred.map(p=>p.v)),top=Math.max(...all,1)*1.15,lo=PR.met==='k'&&all.length?Math.max(0,Math.min(...all)*.8):0;
 const W=340,H=170,L=38,R=10,T=14,B=26,n=Math.max(rr.length-1,1),px=k=>L+(W-L-R)*(rr.length>1?(k-a)/n:.5),py=v=>T+(H-T-B)*(1-(v-lo)/(top-lo||1));
 let s='<svg class="fzx-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(PR.ex)+': '+MET[PR.met].l.toLowerCase()+' por semana">';
 for(let i=0;i<=3;i++){const v=lo+(top-lo)*i/3,y=py(v).toFixed(1);s+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'"/><text class="ax" x="'+(L-5)+'" y="'+(+y+3)+'" text-anchor="end">'+fN(Math.round(v))+'</text>'}
 const step=Math.ceil(rr.length/8);rr.forEach((k,i)=>{if(i%step&&k!==bb)return;s+='<text class="ax" x="'+px(k).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">S'+(k+1)+'</text>'});
 const path=seq=>seq.map((p,i)=>(i?'L':'M')+px(p.k).toFixed(1)+' '+py(p.v).toFixed(1)).join('');
 if(pred.length&&pts.length){const lp=pts[pts.length-1],seq=[{k:lp,v:val(lp)}].concat(pred.filter(p=>p.k>lp));
  if(seq.length>1)s+='<path class="pred" d="'+path(seq)+'"/>';seq.slice(1).forEach(p=>{s+='<circle class="pd" cx="'+px(p.k).toFixed(1)+'" cy="'+py(p.v).toFixed(1)+'" r="3.5"><title>S'+(p.k+1)+' · prevista '+fN(p.v)+' kg</title></circle>'})}
 if(pts.length)s+='<path class="ln" d="'+path(pts.map(k=>({k,v:val(k)})))+'"/>';
 pts.forEach(k=>{s+='<circle class="pt" cx="'+px(k).toFixed(1)+'" cy="'+py(val(k)).toFixed(1)+'" r="3.8"><title>S'+(k+1)+' · '+fN(val(k))+MET[PR.met].u+'</title></circle>';if(pts.length<=8)s+='<text class="vl" x="'+px(k).toFixed(1)+'" y="'+(py(val(k))-8).toFixed(1)+'" text-anchor="middle">'+fN(val(k))+'</text>'});
 return{svg:s+'</svg>',pred:pred.length,a,b}}
/* columnas = sesiones del ejercicio en el periodo; filas = series. Sin detalle: se dice, no se inventan series. */
function grid(a,b){
 const cols=[];sessions().forEach(se=>{if(se.k<a||se.k>b)return;se.ex.forEach(e=>{if(e.n===PR.ex&&full(e))cols.push({se,e,d:AFFSETS.detail(e)})})});
 cols.sort((x,y)=>x.se.k-y.se.k||(x.se.l>y.se.l?1:-1));if(!cols.length)return'';
 const n=Math.max(1,...cols.map(c=>c.d?c.d.length:0));
 let h='<div class="card"><b class="fzx-tt">Serie a serie</b><p class="fzx-note">Reps y RIR de cada sesión del periodo.</p><div class="fzx-grid"><table><thead><tr><th></th>'+cols.map(c=>'<th>'+(c.se.d?dLab(c.se.d):'S'+(c.se.k+1))+'<small>'+fN(kMax(c.e))+' kg</small></th>').join('')+'</tr></thead><tbody>';
 for(let j=0;j<n;j++){h+='<tr><th>S'+(j+1)+'</th>';cols.forEach(c=>{
   if(!c.d){if(!j)h+='<td rowspan="'+n+'"><span class="old">'+c.e.s+'×'+c.e.r+(isN(c.e.i)?'<small>RIR '+F(c.e.i)+'</small>':'')+'<small>sin detalle</small></span></td>';return}
   const x=c.d[j];if(!x){h+='<td><span class="none">—</span></td>';return}
   h+='<td><span class="'+rirCls(x.i,planRow(c.se.k,PR.ex,c.se.l)).trim()+'">'+x.r+'<small>'+(isN(x.i)?'RIR '+F(x.i):'sin RIR')+'</small></span></td>'});h+='</tr>'}
 return h+'</tbody></table></div><p class="fzx-leg"><span class="ok">En objetivo</span><span class="low">RIR por debajo del plan</span></p></div>'}
const GRP=[['Pierna · cuádriceps, cadera, isquio',/sentadilla|b[uú]lgara|peso muerto|hip thrust|curl femoral|prensa|zancada/i],['Gemelo · sóleo',/gemelo|s[oó]leo/i],['Tren superior · escapular',/banca|remo|face pull|dominada|press|jal[oó]n/i]];
function balance(){
 const W=GRP.map(()=>({s:0,v:0})),T=GRP.map(()=>({s:0,v:0}));
 sessions().forEach(se=>se.ex.forEach(e=>{const i=GRP.findIndex(g=>g[1].test(e.n)),n=doneN(e);if(i<0||!n)return;const v=AFFSETS.volume(e);T[i].s+=n;T[i].v+=v;if(se.k===FZ.k){W[i].s+=n;W[i].v+=v}}));
 const bk=(t,A)=>{const S=A.reduce((a,r)=>a+r.s,0);return'<p class="fzx-sub">'+t+'</p>'+GRP.map((g,i)=>{const p=S?A[i].s/S*100:0;return'<div class="fzx-bal"><div><span>'+g[0]+'</span><span>'+A[i].s+' ser · '+fN(Math.round(A[i].v))+' kg · '+Math.round(p)+' %</span></div><i><em style="width:'+p+'%"></em></i></div>'}).join('')};
 return'<div class="card"><b class="fzx-tt">Balance por patrón de movimiento</b>'+bk('Semana '+(FZ.k+1),W)+bk('Temporada',T)+'</div>'}
function history(){
 const all=sessions(),list=all.filter(s=>PR.hl==='all'||s.l===PR.hl),wks=[...new Set(list.map(s=>s.k))].sort((a,b)=>b-a),names=new Set();all.forEach(s=>s.ex.forEach(e=>names.add(e.n)));
 const nW=Math.max(1,CUR+1),kp=(v,l,x)=>'<div><b>'+v+'</b><span>'+l+'</span><small>'+x+'</small></div>';
 let h='<div class="card"><b class="fzx-tt">Historial de sesiones</b>'+seg('Filtro de sesión','hl',[['all','Todas'],['A','Sesión A'],['B','Sesión B']],PR.hl)
  +'<div class="fzx-k3">'+kp(list.length,'Sesiones','registradas')+kp(fN(Math.round(list.length/nW*10)/10),'Por semana','en '+nW+' semanas')+kp(names.size,'Ejercicios','distintos')+'</div></div>';
 if(!list.length)return h+'<div class="card"><p class="fzx-note">Aún no hay sesiones registradas.</p></div>';
 const cell=(e)=>{const d=AFFSETS.detail(e);if(d){const eq=d.every(x=>x.k===d[0].k);return[d.map(x=>x.r).join('/'),eq?F(d[0].k):d.map(x=>F(x.k)).join('/'),d.some(x=>isN(x.i))?d.map(x=>isN(x.i)?F(x.i):'–').join('/'):'—']}
  return[isN(e.s)&&isN(e.r)?e.s+'×'+e.r:'—',isN(e.k)?F(e.k):'—',isN(e.i)?F(e.i):'—']};
 const shown=wks.slice(0,PR.hn);
 shown.forEach(k=>{h+='<div class="card fzx-hw"><div class="fzx-mt"><b>Semana '+(k+1)+(k===CUR?' · actual':'')+'</b><span>'+wkLab(k)+'</span></div>'
  +list.filter(s=>s.k===k).sort((a,b)=>a.l>b.l?1:-1).map(s=>{const v=s.ex.reduce((t,e)=>t+AFFSETS.volume(e),0);
   return'<details class="fzx-ses"><summary><span class="ab">'+s.l+'</span><span><b>'+(s.d?dLab(s.d):'Sin fecha')+'</b><small>'+(s.ex.length?s.ex.length+' ejerc.'+(v?' · '+fN(Math.round(v))+' kg de volumen':''):'Sin cargas registradas')+'</small></span></summary>'
    +(s.ex.length?'<table><thead><tr><th>Ejercicio</th><th>Reps</th><th>Kg</th><th>RIR</th></tr></thead><tbody>'+s.ex.map(e=>{const c=cell(e);return'<tr><td>'+esc(e.n)+'</td><td>'+c[0]+'</td><td>'+c[1]+'</td><td>'+c[2]+'</td></tr>'}).join('')+'</tbody></table>':'')
    +(s.note?'<p class="fzx-note">'+esc(s.note)+'</p>':'')+'<button type="button" class="fzx-edit" data-za="goedit" data-zv="'+k+s.l+'">Editar sesión</button></details>'}).join('')+'</div>'});
 if(wks.length>shown.length)h+='<button type="button" class="fzx-more" data-za="more-h">Ver semanas anteriores</button>';
 return h}
function renderP(){
 const box=$('fzxPro');if(!box)return;
 const open=[...box.querySelectorAll('details[open] .fzx-edit')].map(b=>b.dataset.zv);
 const ns=exNames();let h='';
 if(!ns.length)h='<div class="card"><p class="fzx-note">Aún no hay series con peso registradas. Anótalas en Hoy.</p></div>';
 else{if(!ns.includes(PR.ex))PR.ex=ns[0];
  const o=byWeek(PR.ex),ks=Object.keys(o).map(Number).sort((a,b)=>a-b),last=ks[ks.length-1],first=ks[0],c=chart(o,ks),lv=o[last][PR.met],best=Math.max(...ks.map(k=>o[k][PR.met])),dif=lv-o[first][PR.met];
  const kp=(v,l,x)=>'<div><b>'+v+'</b><span>'+l+'</span><small>'+x+'</small></div>';
  h='<div class="card"><label class="fzx-lb" for="fzxSel">Ejercicio</label><select id="fzxSel">'+ns.map(n=>'<option'+(n===PR.ex?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
   +seg('Periodo','per',[['8','8 semanas'],['t','Temporada'],['a','Todo']],PR.per)+seg('Métrica','met',[['k','Carga'],['v','Volumen'],['r','Reps']],PR.met)
   +'<div class="fzx-k3">'+kp(fN(lv),'Última',(MET[PR.met].u?MET[PR.met].u.trim()+' · ':'')+'S'+(last+1))+kp(fN(best),'Mejor',MET[PR.met].l.toLowerCase()+(MET[PR.met].u?' · '+MET[PR.met].u.trim():''))+kp(ks.length>1?(dif>0?'+':dif<0?'−':'±')+fN(Math.abs(dif)):'—','Desde '+(o[first].d?dLab(o[first].d):'S'+(first+1)),ks.length>1?ks.length+' semanas':'una semana')+'</div>'
   +c.svg+'<p class="fzx-note">'+(PR.met==='k'?'Carga = kg máximo de la semana.'+(c.pred?' Línea discontinua: carga prevista del plan.':' Sin carga prevista: genera el ciclo en el Planificador.'):PR.met==='v'?'Volumen = reps × kg, sumado serie a serie (series × reps × kg en sesiones sin detalle).':'Reps totales de la semana.')+(PR.ex==='Sentadilla búlgara'?' Peso por pierna.':'')+'</p></div>'
   +grid(c.a,c.b)}
 box.innerHTML=rmCard()+h+balance()+history();
 open.forEach(v=>{const b=box.querySelector('.fzx-edit[data-zv="'+v+'"]');if(b)b.parentNode.open=true});
 const g=box.querySelector('.fzx-grid');if(g)g.scrollLeft=g.scrollWidth}

/* ---------- acciones ---------- */
/* ejecuta una acción sobre la sesión A o B sin cambiar la elegida en Hoy */
function withL(l,fn){const o=AB;AB=l;try{fn()}finally{AB=o}}
function onInput(t){const c=t.closest('[data-zsl]');if(c){withL(c.dataset.zsl,()=>input(t));if(t.dataset.zf&&+t.dataset.zs>=0)liveM(c.dataset.zsl,+t.dataset.zx,+t.dataset.zs)}else input(t)}
function input(t){
 if(t.id==='fzxDate'){sesW().d=t.value;save();hint();return}
 if(t.id==='fzxNote'){sesW().note=t.value;save();return}
 if(!t.dataset.zf)return;
 const i=+t.dataset.zx,j=+t.dataset.zs,f=t.dataset.zf,e=sesW().ex[i],v=num(t.value),pr=plan(e.n);
 if(j<0){e[f]=v;dateNow();save()}
 else{const x=ensureSets(e)[j];x[f]=v;
  if(x.ok&&(x.k===''||!(x.r>0))){x.ok=false;const row=t.closest('.fzx-row');row.classList.remove('done');row.querySelector('.fzx-ck').setAttribute('aria-pressed','false')}
  commit(e)}
 if(f==='i'){t.classList.remove('ok','low');const c=rirCls(v,pr).trim();if(c)t.classList.add(c)}}
function onClick(b){
 const a=b.dataset.za,i=+b.dataset.zx;MSG='';const arm=ARM;ARM='';
 if(a==='per'||a==='met'||a==='hl'){PR[a]=b.dataset.zv;if(a==='hl')PR.hn=4;renderP();return}
 if(a==='more-h'){PR.hn+=4;renderP();return}
 if(a==='goedit'){goEdit(b.dataset.zv);return}
 if(a==='mus'){SEL=b.dataset.zm;EDIT='';renderM();window.scrollTo(0,0);return}
 if(a==='back'){SEL='';EDIT='';renderM();return}
 if(a==='edit'){const id=b.dataset.zsl+i+'.'+b.dataset.zs;EDIT=EDIT===id?'':id;renderM();return}
 const c=b.closest('[data-zsl]');
 if(c&&a==='ok'){const l=c.dataset.zsl;withL(l,()=>{const e=sesW().ex[i],x=ensureSets(e)[+b.dataset.zs];
   if(!x.ok&&(x.k===''||!(x.r>0)))MSG={i:l+i,t:'Anota kg y reps antes de marcar la serie (0 kg si es sin carga).'};
   else{x.ok=!x.ok;if(x.ok){stamp(e);dateNow()}commit(e)}});renderM();return}
 if(a==='prev'||a==='next'||a==='today'){FZ.k=a==='today'?CUR:Math.max(0,FZ.k+(a==='next'?1:-1));AB=null;EDIT='';delete OPEN.A;delete OPEN.B;load();render();renderM();return}
 if(a==='ab'){AB=b.dataset.zl;render();return}
 if(a==='blq'){if(BQ&&AFFP.bloqueAct(b.dataset.zv,BQ.id,BQ.ws)){load();render()}return}
 if(a==='xt'){const s=sesW(),f=b.dataset.zv;s[f]=!s[f];save();render();return}
 if(a==='vis'){let act=b.dataset.zv,arg=b.dataset.zd;if(!VI)return;if(act==='reabrir'){act='igual';arg=''}if(AFFP.visperaAct(act,VI.id,arg)){load();render()}return}
 if(a==='open'){const n=ses().ex[i].n;OPEN[AB]=OPEN[AB]===n?'':n;render();return}
 if(a==='add'){const n=$('fzxNew').value.trim();if(!n)return;sesW().ex.push(X(n.slice(0,60),'','','',''));OPEN[AB]=n.slice(0,60);save();render();return}
 if(a==='del'){if(arm!=='del'+i){ARM='del'+i;paint(i);return}sesW().ex.splice(i,1);save();render();return}
 const s=sesW(),e=s.ex[i],pr=plan(e.n),sets=ensureSets(e);
 if(a==='ok'){const x=sets[+b.dataset.zs];
  if(!x.ok&&(x.k===''||!(x.r>0))){MSG={i,t:'Anota kg y reps antes de marcar la serie (0 kg si es sin carga).'}}
  else{x.ok=!x.ok;if(x.ok){stamp(e);dateNow()}commit(e)}}
 else if(a==='fill'&&pr){const t=rirT(pr),lo=Array.isArray(pr.rng)?pr.rng[0]:parseInt(pr.rr,10);
  sets.forEach(x=>{if(x.ok)return;if(x.k===''&&isN(pr.k))x.k=pr.k;if(x.r===''&&isN(lo))x.r=lo;if(x.i===''&&t!=null)x.i=t});commit(e)}
 else if(a==='more'){const l=sets[sets.length-1];sets.push({r:'',k:l?l.k:'',i:'',ok:false});commit(e)}
 else if(a==='less'&&sets.length>1){if(hasData(sets[sets.length-1])&&arm!=='less'+i)ARM='less'+i;else{sets.pop();commit(e)}}
 paint(i)}

/* ---------- montaje ---------- */
const VIEWS=['sesion','musculos','progreso'];let V=null;
const norm=v=>v==='evolucion'||v==='historial'?'progreso':VIEWS.includes(v)?v:'sesion';
const viewNow=()=>norm(V||(window.AFFNAV&&AFFNAV.viewOf&&AFFNAV.viewOf(4)));
function goEdit(s){FZ.k=+s.slice(0,-1);AB=s.slice(-1);V='sesion';delete OPEN.A;delete OPEN.B;fz();if(window.AFFNAV)AFFNAV.view(4,'sesion');window.scrollTo(0,0)}
function view(){const v=viewNow();if(v==='sesion')render();if(v==='musculos')renderM();if(v==='progreso')renderP();$('fz').querySelectorAll('[data-fzv]').forEach(e=>e.classList.toggle('fz-off',e.dataset.fzv!==v));const bl=$('fzbal');if(bl)bl.classList.add('fz-off')}
const root=$('fz');
const fz0=fz;fz=function(){const r=fz0.apply(this,arguments);try{mount()}catch(e){console.error('aff-fuerza',e)}return r};window.fz=fz;
const save0=save;save=function(){save0.apply(this,arguments);const bl=$('fzbal');if(bl)bl.classList.add('fz-off')};
root.addEventListener('input',e=>{if(e.target.closest('#fzx'))onInput(e.target)});
root.addEventListener('click',e=>{
 const ed=e.target.closest('[data-fz-edit]');   /* «Editar en Fuerza» desde Inicio */
 if(ed){goEdit(ed.dataset.fzEdit);return}
 const b=e.target.closest('#fzx [data-za]');if(b&&!b.disabled)onClick(b)});
root.addEventListener('change',e=>{if(e.target.id==='fzxSel'){PR.ex=e.target.value;renderP()}});
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===4){V=norm(d.v);if($('fzx'))view()}});
window.AFFFZ={vista:viewNow,set:v=>{V=norm(v);if($('fzx'))view()},refresh:()=>{if($('fzx')){render();renderM();renderP()}},version:'v229'};
mount();
}catch(e){try{console.error('aff-fuerza (aff-fuerza.js)',e)}catch(x){}}})();
