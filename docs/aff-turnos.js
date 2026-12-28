/* AFF · v117 · Registro de turnos (ajuste 1.6, pasos A–C) · fase 1.14d del diseño B
   - Registro único de turnos M/T/N/L en Calendario › Turnos (antes «Registro de turnos» en Settings). Se guarda dentro de «upl» (UP.turnos), así que entra solo en
     la sincronización entre dispositivos (2.1), en la copia de seguridad y en el archivo de cierre de temporada (2.7), sin tocar esos módulos.
     Formato: UP.turnos={v:1,d:{'AAAA-MM-DD':'M'|'T'|'N'|'D'}}. El dato interno de «libre» sigue siendo 'D'; en pantalla se ve «L». Al pegar semanas se acepta L o D.
     Mayúscula = escrito a mano; minúscula = copiado del Planificador (se puede pisar).
   - Calendario › Mensual: insignia de turno en cada día (anillo el día tras la última noche), una barra por sesión (hecha, desvío, planificada, no hecha),
     botón «Hoy», interruptor «Turnos» y ficha del día con turno + HRV, FC reposo y sueño + todas las sesiones con todos sus datos y «Ver el día ›» (→ Diaria).
     Envuelve cal() y calDet() de aff-core.js desde fuera.
   - Calendario › Turnos: el registro (host #turnos, que ahora está dentro de #p7; lo muestra aff-calendario.js). La navegación entre vistas la hace aff-nav.js/aff-calendario.js.
   - Bienestar (v102): franja de turnos bajo las gráficas y tarjeta «Bienestar por tipo de día», envolviendo bien() de aff-core.js desde fuera.
   Regla del sueño: el dato del día D (sueño, HRV, FC en reposo) es el de la noche entre D-1 y D y se muestra en D.
   API: window.AFFTURN {openSettings (= openTurnos),get,origin,set,setMany,remove,post,cat,range,missing,all,pasteWeeks,parseWeeks,seed,text,onChange,render,NAME,LBL}
   + evento «aff-turnos» en document. openSettings se llama así por compatibilidad con el Planificador; desde v117 abre Calendario › Turnos. */
(function(){try{
if(typeof UP==='undefined'||typeof CLN==='undefined'||typeof cal!=='function')return;
const ISO=/^\d{4}-\d{2}-\d{2}$/,DAY=864e5,PK='aff-cycle-planner-v1',UK='aff-turnos-ui-v1',CODES='MTND',NAME={M:'Mañana',T:'Tarde',N:'Noche',D:'Libre'};
const LBL={M:'M',T:'T',N:'N',D:'L'};            /* letra que se ve; el dato interno de «libre» es 'D' */
const LT=c=>LBL[c]||c;
const $q=id=>document.getElementById(id);
const u=iso=>Date.parse(iso+'T00:00:00Z');
const addD=(iso,n)=>new Date(u(iso)+n*DAY).toISOString().slice(0,10);
const todayISO=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const dow=iso=>(new Date(u(iso)).getUTCDay()+6)%7;
const mon=iso=>addD(iso,-dow(iso));
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const longD=iso=>cap(new Date(u(iso)).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}));
const shortD=iso=>new Date(u(iso)).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const dmy=iso=>iso.slice(8)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4);
const nn=v=>v!=null&&v!==''&&isFinite(v);

/* ---------- registro ---------- */
const raw=()=>{const t=UP&&UP.turnos;return t&&typeof t==='object'&&t.d&&typeof t.d==='object'&&!Array.isArray(t.d)?t.d:null};
const get=iso=>{const d=raw(),v=d&&d[iso];return typeof v==='string'&&v&&CODES.includes(v.toUpperCase())?v.toUpperCase():null};
const origin=iso=>{const d=raw(),v=d&&d[iso];return get(iso)?(v===v.toUpperCase()?'m':'p'):null};
function store(){if(!UP.turnos||typeof UP.turnos!=='object'||!UP.turnos.d||typeof UP.turnos.d!=='object'||Array.isArray(UP.turnos.d))UP.turnos={v:1,d:{}};return UP.turnos.d}
const subs=[];
function fire(){subs.forEach(f=>{try{f()}catch(e){console.error('aff-turnos',e)}});try{document.dispatchEvent(new Event('aff-turnos'))}catch(e){}}
function persist(){try{if(typeof saveUP==='function')saveUP()}catch(e){console.error('aff-turnos',e)}fire()}
/* setMany({iso:code|null},org) · org 'm' (a mano) o 'p' (Planificador). Devuelve cuántos días cambian. */
function setMany(map,org){
 const d=store();let n=0;
 Object.keys(map).forEach(iso=>{
  if(!ISO.test(iso))return;const c=map[iso];
  if(c==null||c===''){if(d[iso]!==undefined){delete d[iso];n++}return}
  const k=String(c).toUpperCase();if(!CODES.includes(k))return;
  const v=org==='p'?k.toLowerCase():k;if(d[iso]!==v){d[iso]=v;n++}});
 if(n)persist();return n}
const set=(iso,code,org)=>setMany({[iso]:code},org||'m');
const remove=iso=>setMany({[iso]:null},'m');
const post=iso=>get(addD(iso,-1))==='N'&&!!get(iso)&&get(iso)!=='N';
/* categoría para Bienestar (paso B): P tras noche · S noche seguida · N1 primera noche · M · T · D */
function cat(iso){const c=get(iso);if(!c)return null;if(c==='N')return get(addD(iso,-1))==='N'?'S':'N1';return post(iso)?'P':c}
const all=()=>{const d=raw()||{};return Object.keys(d).filter(k=>ISO.test(k)&&get(k)).sort()};
const range=(a,b)=>{const o=[];for(let i=a;i<=b;i=addD(i,1))o.push({d:i,c:get(i)});return o};
const missing=(from,n)=>{const o=[];for(let i=0;i<n;i++){const d=addD(from,i);if(!get(d))o.push(d)}return o};
const onChange=f=>{if(typeof f==='function')subs.push(f)};

/* ---------- copia de los turnos de los ciclos del Planificador (transitorio hasta el paso C) ---------- */
/* Solo ciclos generados (el actual y el anterior). Las casillas de «Disponibilidad y turnos» sin generar no se copian:
   pueden ser un ejemplo o un borrador. Nunca pisa un día escrito a mano. */
function seed(){
 let s=null;try{s=JSON.parse(localStorage.getItem(PK)||'null')}catch(e){return 0}
 if(!s||typeof s!=='object')return 0;
 const found={},cyc=c=>{if(c&&Array.isArray(c.weeks))c.weeks.forEach(w=>((w&&w.days)||[]).forEach(d=>{const k=String((d&&(d.code||d.shift))||'').toUpperCase();if(d&&ISO.test(String(d.date||''))&&k.length===1&&CODES.includes(k))found[d.date]=k}))};
 cyc(s.previousCycle);cyc(s.generated);
 const cur=raw()||{},map={};
 Object.keys(found).forEach(iso=>{const v=cur[iso];if(typeof v==='string'&&v&&v===v.toUpperCase()&&CODES.includes(v))return;if(v===found[iso].toLowerCase())return;map[iso]=found[iso]});
 return Object.keys(map).length?setMany(map,'p'):0}
/* Desde v103 el Planificador lee el registro. La copia automática desde sus ciclos solo ocurre si el registro está vacío (primer uso);
   después, solo con «Importar del Planificador» (si no, un día quitado del registro volvería a aparecer). */
const seedAuto=()=>{if(!all().length)return seed();return 0};
let seedT=0;const seedSoon=()=>{clearTimeout(seedT);seedT=setTimeout(()=>{seedT=0;try{seedAuto()}catch(e){console.error('aff-turnos',e)}},400)};
{const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k){const r=si.apply(this,arguments);try{if(k===PK&&this===window.localStorage)seedSoon()}catch(e){}return r}}

/* ---------- pegar semanas ---------- */
/* Una línea por semana: 7 letras M, T, N o L («-» = dejar el día como está; D se acepta como L). Opcional, al principio de la línea, la fecha de su primer día. */
function parseWeeks(text,start){
 const L=String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!L.length)return{err:'Escribe al menos una semana.'};
 let at=start,first=true;const map={};
 for(let i=0;i<L.length;i++){
  let t=L[i];const m=t.match(/^(\d{4}-\d{2}-\d{2})\s*[:|]?\s*(.*)$/);
  if(m){at=m[1];t=m[2]}else if(!first)at=addD(at,7);
  first=false;
  if(!ISO.test(String(at||''))||isNaN(u(at)))return{err:'Indica la fecha de inicio.'};
  let tk=t.toUpperCase().split(/[\s,;/|]+/).filter(Boolean);
  if(tk.length===1&&tk[0].length===7)tk=tk[0].split('');
  tk=tk.map(x=>x==='L'?'D':x);
  const ok=tk.length===7&&tk.every(x=>x.length===1&&('MTND'.includes(x)||'-–—.'.includes(x)));
  if(!ok)return{err:'Línea '+(i+1)+': necesita 7 letras M, T, N o L («-» para dejar el día como está).'};
  tk.forEach((x,j)=>{if(CODES.includes(x))map[addD(at,j)]=x})}
 return{map}}
function pasteWeeks(start,text){const r=parseWeeks(text,start);if(r.err)return r;return{n:setMany(r.map,'m'),total:Object.keys(r.map).length}}
function text(){
 const A=all();if(!A.length)return'';
 const a=mon(A[0]),b=mon(A[A.length-1]),o=[];
 for(let w=a;w<=b;w=addD(w,7)){o.push(w+': '+[0,1,2,3,4,5,6].map(i=>{const c=get(addD(w,i));return c?LT(c):'-'}).join(' '))}
 return o.join('\n')}

/* ---------- preferencia de este dispositivo ---------- */
const UI={show:true,bm:'bands',wk:null,ed:null,z:{}};
try{const v=JSON.parse(localStorage.getItem(UK)||'null');if(v&&v.show===false)UI.show=false;if(v&&['strip','bands','off'].includes(v.bm))UI.bm=v.bm}catch(e){}
const saveUI=()=>{try{localStorage.setItem(UK,JSON.stringify({show:UI.show,bm:UI.bm}))}catch(e){}};

/* ---------- estilos ---------- */
/* v117: las reglas del registro (antes «Settings») y el aspecto nuevo de Mensual están en aff-calendario.css; aquí quedan las de la ficha y de Bienestar. */
const css=document.createElement('style');css.id='aff-turnos-css';
css.textContent=`
#p7,#turnos,#bien{--tn-red:#D8453A;--tn-plan:#6b92d8;--tn-M:#c8963e;--tn-T:#d9694a;--tn-N:#5b5bd6;--tn-D:#059669;--tn-on:#fff;--tn-bg:var(--card)}
.tn-sh{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font:700 .68rem 'Space Mono',ui-monospace,monospace;color:var(--tn-on);font-style:normal;flex:none;line-height:1}
.tn-sh.M{background:var(--tn-M)}.tn-sh.T{background:var(--tn-T)}.tn-sh.N{background:var(--tn-N)}.tn-sh.D{background:var(--tn-D)}
.tn-sh.ring{box-shadow:0 0 0 2px var(--tn-bg),0 0 0 3.5px var(--tn-N)}
.tn-sh.big{width:30px;height:30px;font-size:.9rem}
.tn-sh.none{background:transparent;border:1.5px dashed var(--mute);color:transparent}
#p7 .cg .cd.tn{min-height:62px;padding:5px 4px;gap:4px;justify-content:space-between;border:1.5px solid transparent;cursor:pointer;overflow:visible;--tn-bg:var(--soft)}
#p7 .cg .cd.tn.sel{border-color:var(--ink)}
#p7 .cg .cd.tn:focus-visible{outline:2px solid var(--ink);outline-offset:1px}
#p7 .tn-hd{display:flex;justify-content:space-between;align-items:center;gap:2px;min-height:20px}
#p7 .tn-bars{display:grid;gap:3px}
.tn-bar{display:block;height:6px;border-radius:3px;background:var(--acc)}
.tn-bar.w{background:var(--warn)}.tn-bar.r{background:var(--tn-red)}
.tn-bar.x{background:var(--mute);opacity:.55}
.tn-bar.pl{background:transparent;border:1.5px dashed var(--mute)}
.tn-bar.ms{background:transparent;border:1.5px dashed var(--tn-red)}
.tn-lg{display:flex;gap:6px 12px;flex-wrap:wrap;align-items:center;font-size:.72rem;color:var(--mute);margin-top:10px}
.tn-lg span{display:inline-flex;align-items:center;gap:5px}.tn-lg .tn-bar{width:18px}
.tn-btn{border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:99px;padding:8px 14px;font:500 .8rem inherit;font-family:inherit;cursor:pointer}
.tn-eb{font:500 .62rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
.tn-ic{flex:none;vertical-align:middle}
.tn-dh{display:flex;justify-content:space-between;align-items:center;gap:10px}
.tn-dh h3{font-size:1.1rem;font-weight:500;letter-spacing:-.01em;margin:2px 0 0}
.tn-dh .tn-r{display:flex;align-items:center;gap:8px}
.tn-x{border:0;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;background:var(--soft);color:var(--ink);cursor:pointer;padding:0}
.tn-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-top:1px solid var(--line);font-size:.92rem}
.tn-row:first-child{border-top:0}
.tn-row .l{display:flex;align-items:center;gap:9px;color:var(--mute)}
.tn-row .v{font-weight:500;text-align:right}
.tn-row .v small{font-weight:400;color:var(--mute);font-size:.78rem}
button.tn-row{width:100%;background:none;border:0;border-top:1px solid var(--line);border-radius:0;cursor:pointer;text-align:left;color:inherit;font:inherit;font-size:.92rem}
button.tn-row .chev{transition:transform .2s}button.tn-row[aria-expanded=true] .chev{transform:rotate(180deg)}
.tn-pill{font-size:.74rem;font-weight:500;padding:4px 11px;border-radius:99px;white-space:nowrap;display:inline-block}
.tn-pill.done{background:var(--accs);color:var(--acc)}
.tn-pill.plan{background:rgba(107,146,216,.16);color:var(--tn-plan)}
.tn-pill.miss{background:rgba(216,69,58,.14);color:var(--tn-red)}
.tn-pill.s{background:var(--soft);color:var(--ink);border:1px solid var(--line)}
.tn-ses .tn-h{display:flex;align-items:center;gap:12px}
.tn-ses .tn-ico{width:40px;height:40px;border-radius:50%;background:var(--soft);display:grid;place-items:center;flex:none}
.tn-ses .tn-nm{font-size:1.1rem;font-weight:500;letter-spacing:-.01em;line-height:1.25;overflow-wrap:anywhere}
.tn-ses .tn-mt{font:.74rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.tn-ses .tn-h>.tn-pill{margin-left:auto}
.tn-hero{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:14px 0 4px}
.tn-hero>div{background:var(--soft);border-radius:16px;padding:10px 12px}
.tn-hero .tn-eb{display:flex;align-items:center;gap:5px;font-size:.56rem}
.tn-hero b{display:block;font-size:1.25rem;font-weight:500;letter-spacing:-.02em;margin-top:2px;white-space:nowrap}
.tn-hero b small{font-size:.68rem;font-weight:400;color:var(--mute);letter-spacing:0}
.tn-grp{margin-top:14px}.tn-grp>.tn-eb{margin-bottom:2px}
.tn-dot{width:9px;height:9px;border-radius:50%;display:inline-block;margin-right:6px}
.tn-cum{display:inline-block;padding:2px 11px;border-radius:99px;font-weight:500}
.tn-cum.ok{background:var(--accs);color:var(--acc)}.tn-cum.w{background:var(--warn);color:#0F110F}.tn-cum.r{background:var(--tn-red);color:#fff}
.tn-zp{display:grid;gap:10px;padding:6px 0 12px}
.tn-zl{display:flex;justify-content:space-between;gap:8px;font-size:.84rem}
.tn-zl small{display:block;font:.66rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
.tn-zk{height:8px;border-radius:99px;background:var(--line);margin-top:5px;overflow:hidden}.tn-zk i{display:block;height:100%;border-radius:99px}
.tn-stp{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:10px}
.tn-stp li{display:flex;gap:11px;align-items:flex-start;font-size:.9rem}
.tn-stp li i{flex:none;width:22px;height:22px;border-radius:50%;background:var(--soft);display:grid;place-items:center;font:700 .66rem 'Space Mono',ui-monospace,monospace;font-style:normal;color:var(--mute);margin-top:1px}
.tn-note{font-size:.78rem;color:var(--mute);margin:8px 0 0}
.tn-go{border:0;background:none;color:var(--acc);font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;padding:0}
/* Bienestar */
.tn-sh.seg{outline:1.5px dashed var(--tn-on);outline-offset:-4px}
.tn-st{fill:var(--tn-on);font:700 7.5px 'Space Mono',ui-monospace,monospace}
#p5 #bien .tn-lgw{margin:0}
#p5 #bien .tn-ctl{margin-top:12px;padding:16px}
#p5 #bien .tn-g+.tn-g{border-top:1px solid var(--line);margin-top:14px;padding-top:14px}
#p5 #bien .tn-gh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
#p5 #bien .tn-ceb{font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
#p5 #bien .tn-meta{font:.7rem 'Space Mono',ui-monospace,monospace;color:var(--mute);white-space:nowrap}
#p5 #bien .tn-sg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:3px;margin:0}
#p5 #bien .tn-sg button{border:0;background:transparent;color:var(--ink);border-radius:999px;padding:9px 4px;font:inherit;font-size:.82rem;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:0;white-space:nowrap;transition:background .2s,color .2s}
#p5 #bien .tn-sg button[aria-pressed=true]{background:var(--btn);color:var(--onbtn)}
#p5 #bien .tn-sg button:not([aria-pressed=true]):hover{background:var(--soft)}
#p5 #bien .tn-sg svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#p5 #bien .tn-help{margin:10px 2px 0;font-size:.8rem;color:var(--mute);line-height:1.45}
@media (max-width:359px){#p5 #bien .tn-sg svg{display:none}}
#p5 #bien .tn-ch2{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 10px}
#p5 #bien .tn-ch2 h2{margin:0;padding:0;font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--ink)}
#p5 #bien .tn-ch2 b{font:400 .7rem 'Space Mono',ui-monospace,monospace;color:var(--mute);letter-spacing:0;white-space:nowrap}
#p5 #bien .tn-svg{width:100%;height:auto;display:block;overflow:visible}
#p5 #bien .tn-ax{fill:var(--mute);font:9.5px 'Space Mono',ui-monospace,monospace}
#p5 #bien .tn-gl{stroke:var(--line);stroke-width:1}
#p5 #bien .tn-st{fill:var(--tn-on);font:700 8.5px 'Space Mono',ui-monospace,monospace}
#p5 #bien .tn-lg2{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px;font:.68rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
#p5 #bien .tn-lg2+.tn-lg2{margin-top:8px;padding-top:10px;border-top:1px solid var(--line)}
#p5 #bien .tn-lg2 span{display:inline-flex;align-items:center;gap:6px;white-space:normal}
#p5 #bien .tn-lg2 i:not(.tn-sh){display:inline-block;flex:none}
#p5 #bien .tn-lg2 .tn-sh{display:inline-grid;flex:none}
#p5 #bien .tn-lg2 .d{width:7px;height:7px;border-radius:50%}
#p5 #bien .tn-lg2 .l{width:14px;height:2.5px;border-radius:2px}
#p5 #bien .tn-lg2 .b{width:14px;height:9px;border-radius:3px}
#p5 #bien .tn-lg2 .ds{width:14px;height:0;border-top:2px dashed var(--mute)}
#p5 #bien .tn-lg2 .tn-sh{width:15px;height:15px;border-radius:5px;font-size:.56rem}
#p5 #bien .tn-lg2 .tn-go{font:inherit;font-size:.68rem}
#p5 #bien .tn-sw{display:inline-block;width:14px;height:9px;border-radius:3px;background:var(--tn-N)}
#p5 #bien .tn-sh{width:22px;height:22px;border-radius:7px;font-size:.66rem}
#p5 #bien .tn-sh.seg{outline:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}
#p5 #bien .tn-sh.ring{background:transparent;color:var(--tn-D);box-shadow:inset 0 0 0 2px var(--tn-N)}
#p5 #bien .tn-tb{width:100%;border-collapse:collapse;table-layout:fixed;font-size:.88rem;margin-top:0}
#p5 #bien .tn-tb th{font:500 .6rem 'Space Mono',ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--mute);text-align:right;padding:0 2px 8px;white-space:nowrap}
#p5 #bien .tn-tb th:first-child{text-align:left}
#p5 #bien .tn-tb td{padding:10px 2px;border-top:1px solid var(--line);text-align:right;font-variant-numeric:tabular-nums;vertical-align:middle}
#p5 #bien .tn-tb td:first-child{text-align:left}
#p5 #bien .tn-tb td small{display:block;font:.62rem 'Space Mono',ui-monospace,monospace;color:var(--mute);margin-top:1px}
#p5 #bien .tn-tb tr.low td{opacity:.55}
#p5 #bien .tn-tb tr.all td{border-top:1px solid var(--bar);font-weight:600}
#p5 #bien .tn-who{display:flex;gap:7px;align-items:center;min-width:0}
#p5 #bien .tn-who>span{min-width:0;line-height:1.25;font-weight:500;font-size:.8rem;white-space:nowrap}
#p5 #bien .tn-who small{margin:0;font-weight:400}
#p5 #bien .tn-low{display:inline-block;margin-top:3px;font:500 .56rem 'Space Mono',ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;padding:1px 7px;border-radius:999px;background:var(--soft);color:var(--mute);border:0}
#p5 #bien .tn-sq{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0 0;text-align:center}
#p5 #bien .tn-sq div{background:var(--soft);border-radius:14px;padding:8px 0 7px;display:flex;flex-direction:column;align-items:center;gap:5px}
#p5 #bien .tn-sq .d{font:500 .54rem 'Space Mono',ui-monospace,monospace;color:var(--mute);text-transform:uppercase}
#p5 #bien .tn-sq small{font:.58rem/1.15 'Outfit',system-ui,sans-serif;color:var(--mute)}
`;
document.head.appendChild(css);

/* ---------- iconos ---------- */
const IC={bike:'<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9l3 8M13 6h3"/>',
 dumb:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bolt:'<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',gauge:'<path d="M4 17a8 8 0 1 1 16 0M12 17l4-5"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
 mount:'<path d="M3 19 9 8l4 7 3-4 5 8z"/>',route:'<circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',pulse:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 14.5-4 16 0"/>',ef:'<path d="M4 18 10 10l4 4 6-8"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>'};
const ic=(n,s,c)=>'<svg class="tn-ic'+(c?' '+c:'')+'" viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';
const chip=(c,ring,big)=>'<i class="tn-sh '+c+(ring?' ring':'')+(big?' big':'')+'" aria-hidden="true">'+LT(c)+'</i>';

/* =====================  CALENDARIO › MENSUAL  ===================== */
const selIso=()=>{const s=String(CLN.sel||'').slice(0,10);return ISO.test(s)?s:null};
function bar(a,iso,tod){
 if(a.k==='p')return'<i class="tn-bar '+(iso<tod?'ms':'pl')+'"></i>';
 if(a.ty!=='bici')return'<i class="tn-bar x"></i>';
 const c=(typeof ccls==='function'?ccls(a):'').trim();return'<i class="tn-bar'+(c?' '+c:'')+'"></i>'}
function sesTxt(acts,iso,tod){
 if(!acts.length)return'';
 const d=acts.filter(a=>a.k!=='p').length,p=acts.length-d;
 return', '+(d?d+(d===1?' sesión hecha':' sesiones hechas'):'')+(d&&p?', ':'')+(p?p+(iso<tod?(p===1?' sesión no hecha':' sesiones no hechas'):(p===1?' sesión planificada':' sesiones planificadas')):'')}
function decorate(){
 const el=$q('cal');if(!el||!el.querySelector('.cg'))return;
 const tod=todayISO(),y=Math.floor(CLN.m/12),mo=CLN.m%12,by=CLN.by||{};
 el.querySelectorAll('.cg .cd').forEach(c=>{
  const sm=c.querySelector('small');if(!sm)return;const dn=+sm.textContent;if(!(dn>=1&&dn<=31))return;
  const iso=y+'-'+String(mo+1).padStart(2,'0')+'-'+String(dn).padStart(2,'0'),acts=by[iso]||[],code=UI.show?get(iso):null;
  c.classList.add('tn');if(selIso()===iso)c.classList.add('sel');
  c.dataset.td=iso;c.setAttribute('role','button');c.tabIndex=0;
  c.setAttribute('aria-label',longD(iso)+(code?', turno '+NAME[code].toLowerCase()+(post(iso)?' (día tras noche)':''):'')+sesTxt(acts,iso,tod));
  c.innerHTML='<div class="tn-hd"><small>'+dn+'</small>'+(code?chip(code,post(iso)):'')+'</div><div class="tn-bars">'+acts.slice(0,4).map(a=>bar(a,iso,tod)).join('')+'</div>'});
 const cg=el.querySelector('.cg'),oldBar=el.querySelector('.cm-bar');if(oldBar)oldBar.remove();
 if(cg)cg.insertAdjacentHTML('beforebegin','<div class="cm-bar"><button type="button" class="cm-hoy" data-cm="hoy">Hoy</button>'
  +'<span class="cm-sw"><span id="cmSwL">Turnos</span><button type="button" role="switch" class="cm-swb" data-tn-tg="1" aria-checked="'+UI.show+'" aria-labelledby="cmSwL"><i></i></button></span></div>');
 const card=el.querySelector('.card'),old=card&&card.querySelector('.tn-lgw');if(old)old.remove();
 if(card)card.insertAdjacentHTML('beforeend','<div class="tn-lgw">'+(UI.show?'<div class="tn-lg">'+['M','T','N','D'].map(c=>'<span>'+chip(c)+NAME[c]+'</span>').join('')+'<span>'+chip('D',1)+'Tras noche</span></div>':'')
  +'<div class="tn-lg"><span><i class="tn-bar"></i>hecha</span><span><i class="tn-bar w"></i>desvío 10–20 %</span><span><i class="tn-bar r"></i>desvío &gt; 20 %</span><span><i class="tn-bar pl"></i>planificada</span><span><i class="tn-bar ms"></i>no hecha</span></div></div>')}

/* ---------- ficha del día ---------- */
const row=(i,l,v)=>'<div class="tn-row"><span class="l">'+ic(i)+l+'</span><span class="v">'+v+'</span></div>';
const U1=(v,d,un)=>nn(v)?f(+v,d||0)+' <small>'+un+'</small>':'—';
function tHtml(s){if(!(s>0))return'—';const m=Math.round(s/60),h=Math.floor(m/60),mm=m%60;return h?h+'<small> h </small>'+String(mm).padStart(2,'0')+'<small> min</small>':m+'<small> min</small>'}
function zones(a,kind){
 const Pw=kind==='p',Z=Pw?a.zp:a.zf;
 if(!Z)return'<p class="tn-note">Sin datos de zonas en el archivo.</p>';
 const tot=Z.reduce((s,x)=>s+x,0)||1,mx=Math.max(...Z)||1,F=ftpN();let lo=0;
 const rg=Pw?ZPN.map(z=>{const hi=z[2]?Math.round(z[2]*F/100):null,r=hi==null?'> '+(lo-1)+' W':lo+' – '+hi+' W';if(hi!=null)lo=hi+1;return r}):['0 – 122','123 – 140','141 – 154','155 – 170','171 – 176'].map(x=>x+' ppm');
 const nm=Pw?ZPN.map(z=>z[0]+' · '+z[1]):Z.map((_,i)=>'Z'+(i+1)),col=Pw?ZCP:ZCH;
 return'<div class="tn-zp">'+(Pw?'<div class="tn-eb">Rangos con FTP '+F+' W</div>':'')+Z.map((s,i)=>'<div><div class="tn-zl"><span>'+E(nm[i])+'<small>'+rg[i]+'</small></span><span>'+tz(s)+' · '+f(s/tot*100,0)+' %</span></div><div class="tn-zk"><i style="width:'+(s?Math.max(3,s/mx*100):0)+'%;background:'+col[i]+'"></i></div></div>').join('')+'</div>'}
function sesCard(a,k,iso,tod){
 const p=a.k==='p',miss=p&&iso<tod,st=!p?'done':miss?'miss':'plan',pill={done:'Realizada',plan:'Planificada',miss:'No hecha'}[st];
 const kind=p?(/fuerza/i.test(a.n||'')?'f':'b'):(a.ty==='bici'?'b':a.ty==='fuerza'?'f':'o'),bike=kind==='b';
 const meta=[a.s>0?hm(a.s/3600):null,!p&&nn(a.km)?f(+a.km,1)+' km':null].filter(Boolean).join(' · ');
 let h='<div class="card tn-ses" style="margin-top:12px"><div class="tn-h"><span class="tn-ico">'+ic(kind==='f'?'dumb':kind==='b'?'bike':'pulse',20)+'</span><div style="min-width:0"><div class="tn-nm">'+E(a.n)+'</div>'+(meta?'<div class="tn-mt">'+meta+'</div>':'')+'</div><span class="tn-pill '+st+'">'+pill+'</span></div>';
 h+='<div class="tn-hero"><div><span class="tn-eb">'+ic('clock',12)+'Tiempo</span><b>'+tHtml(a.s)+'</b></div><div><span class="tn-eb">'+ic('bolt',12)+'TSS</span><b>'+(nn(a.tss)?f(+a.tss,0):'—')+'</b></div><div><span class="tn-eb">'+ic('gauge',12)+'IF</span><b>'+(nn(a.iff)?f(+a.iff,2):'—')+'</b></div></div>';
 if(!p){
  const zb=(kd,i,l,v,has)=>{const on=!!UI.z[iso+'|'+k+':'+kd];return[has,'<button type="button" class="tn-row" data-tz="'+k+':'+kd+'" aria-expanded="'+on+'"><span class="l">'+ic(i)+l+'</span><span class="v">'+v+' '+ic('chev',16,'chev')+'</span></button>'+(on?zones(a,kd):'')]};
  const dc=a.dc,dcv=nn(dc)?'<i class="tn-dot" style="background:'+(dc<3?'#6DBE7A':dc<5?'#F2DC4B':dc<=8?'#F08A5D':'#D8453A')+'"></i>'+f(+dc,1)+' <small>%</small>':'—';
  const cu=nn(a.cu)?Math.round(a.cu):null,cc=cu==null?'':(typeof ccls==='function'?ccls(a).trim():''),
   cuv=cu==null?'—':'<span class="tn-cum '+(cc||'ok')+'">'+cu+' %</span>',
   fev=a.fe?face(a.fe,18)+FEL[a.fe-1][0]:'—';
  const G=[
   ['Potencia',[zb('p','bolt','Potencia media',U1(a.pm,0,'W'),nn(a.pm)),[nn(a.np),row('bolt','Potencia normalizada',U1(a.np,0,'W'))],[nn(a.ef),row('ef','EF',nn(a.ef)?f(+a.ef,2):'—')]]],
   ['Pulso',[zb('h','heart','Pulso medio',U1(a.fc,0,'ppm'),nn(a.fc)),[nn(dc),row('pulse','Pw:Hr',dcv)]]],
   ['Recorrido',[[nn(a.km),row('route','Distancia',U1(a.km,1,'km'))],[nn(a.de),row('mount','Desnivel',U1(a.de,0,'m'))]]],
   ['Valoración',[[cu!=null,row('gauge','Cumplimiento',cuv)],[!!a.fe,row('user','Sensaciones',fev)]]]];
  /* en una salida de bici se muestran todas las filas (con «—» si falta el dato); en otras actividades solo las que tienen dato */
  G.forEach(g=>{const rs=g[1].filter(r=>bike||r[0]).map(r=>r[1]);if(rs.length)h+='<div class="tn-grp"><div class="tn-eb">'+g[0]+'</div>'+rs.join('')+'</div>'})}
 else{
  h+=(typeof blk==='function'?blk(a):'')+'<div class="tn-grp"><div class="tn-eb">Pasos</div>'+(a.ps&&a.ps.length?'<ol class="tn-stp">'+a.ps.map((x,i)=>'<li><i>'+(i+1)+'</i><span>'+E(x)+'</span></li>').join('')+'</ol>':'<p class="tn-note">Sin pasos detallados.</p>')+'</div>'
   +(miss?'<p class="tn-note">Sesión planificada sin actividad en ese día. Cuenta como no hecha en «Plan vs realizado».</p>':'')}
 return h+'</div>'}
function wellVal(arr,iso){const i=Math.round((u(iso)-B0)/DAY);if(!arr||i<0||i>=arr.length)return null;const v=arr[i];return nn(v)?+v:null}
function dayHtml(iso){
 const tod=todayISO(),code=get(iso),acts=(CLN.by||{})[iso]||[];
 let h='<div class="card" style="margin-top:12px"><div class="tn-dh"><div><div class="tn-eb">'+(iso===tod?'Hoy':iso<tod?'Pasado':'Previsto')+'</div><h3>'+longD(iso)+'</h3></div><div class="tn-r">'+(UI.show&&code?chip(code,post(iso),1):'')+'<button type="button" class="tn-x" data-cc="1" aria-label="Cerrar">'+ic('x',16)+'</button></div></div><div style="margin-top:6px">';
 if(UI.show)h+=row('cal','Turno',code?NAME[code]+(post(iso)?' <span class="tn-pill s">día tras noche</span>':''):'<span style="font-weight:400;color:var(--mute)">Sin turno registrado</span> <button type="button" class="tn-go" data-tn-go="'+iso+'">Añadir en Turnos</button>');
 if(iso>tod)h+=row('pulse','Bienestar','aún sin datos');
 else{
  const hv=wellVal(BI.hrv,iso),rv=wellVal(BI.rhr,iso);let sv=wellVal(BI.sl,iso);if(sv!=null&&sv>24)sv=sv/3600;
  h+=row('pulse','HRV',hv!=null?'<b>'+f(hv,0)+'</b> <small>ms</small>':'—')+row('heart','FC en reposo',rv!=null?f(rv,0)+' <small>lpm</small>':'—')+row('moon','Sueño <small>(noche previa)</small>',sv!=null?f(sv,1)+' <small>h</small>':'—')}
 h+='</div><button type="button" class="tn-ver" data-tn-day="'+iso+'">Ver el día <span aria-hidden="true">›</span></button></div>';
 h+=acts.length?acts.map((a,k)=>sesCard(a,k,iso,tod)).join(''):'<div class="card" style="margin-top:12px"><p class="tn-note" style="margin:0">Sin sesiones este día.</p></div>';
 return h}
function sheet(){const el=$q('cdet');if(!el)return;const iso=selIso();el.innerHTML=iso?dayHtml(iso):''}

/* envoltorios: se llaman igual que antes desde aff-core.js (cal(), calDet(), refreshAll(), tab()) */
const cal0=cal,calDet0=typeof calDet==='function'?calDet:null;
calDet=function(){try{sheet()}catch(e){console.error('aff-turnos',e);if(calDet0)calDet0.apply(this,arguments)}};
cal=function(){const r=cal0.apply(this,arguments);try{decorate()}catch(e){console.error('aff-turnos',e)}return r};

const p7=$q('p7');
if(p7){
 p7.addEventListener('click',e=>{
  const g=e.target.closest('[data-tn-go]');if(g){goSet(g.dataset.tnGo);return}
  const vd=e.target.closest('[data-tn-day]');if(vd){try{if(window.AFFCAL&&AFFCAL.show)AFFCAL.show('dia',vd.dataset.tnDay)}catch(x){console.error('aff-turnos',x)}return}
  const hy=e.target.closest('[data-cm="hoy"]');if(hy){const t=todayISO();CLN.m=+t.slice(0,4)*12+(+t.slice(5,7)-1);CLN.sel=t+'|0';CLN.z=null;cal();return}
  const t=e.target.closest('[data-tn-tg]');if(t){UI.show=!UI.show;saveUI();cal();return}
  const z=e.target.closest('[data-tz]');if(z){const iso=selIso();if(iso){const k=iso+'|'+z.dataset.tz;UI.z[k]=!UI.z[k];sheet()}return}
  const c=e.target.closest('[data-td]');if(c&&!e.target.closest('#cdet')){const iso=c.dataset.td;CLN.sel=selIso()===iso?null:iso+'|0';CLN.z=null;cal();try{if(CLN.sel)$q('cdet').scrollIntoView({behavior:'smooth',block:'nearest'})}catch(x){}}});
 p7.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.cd[data-td]')){e.preventDefault();e.target.click()}})}

/* =====================  CALENDARIO › TURNOS (el registro)  ===================== */
const host=$q('turnos');
const WKS=4;                                   /* semanas que se ven a la vez (un ciclo) */
const minWeek=()=>{const a=all(),s=typeof SEASON0==='string'&&ISO.test(SEASON0)?SEASON0:todayISO();return mon(a.length&&a[0]<s?a[0]:s)};
function initUI(){if(!UI.wk){const t=todayISO();UI.ed=UI.ed||t;UI.wk=mon(UI.ed)}}
function goSet(iso){
 if(ISO.test(String(iso||''))){UI.ed=iso;UI.wk=mon(iso)}
 renderSet();
 try{if(window.AFFCAL&&AFFCAL.show)AFFCAL.show('turnos');else if(typeof tab==='function')tab(7)}catch(e){console.error('aff-turnos',e)}
 setTimeout(()=>{try{const el=$q('turnos');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}},120)}
function renderSet(){
 if(!host)return;initUI();
 const A=all(),n=A.length,t=todayISO(),miss=missing(t,28).length,w0=UI.wk,mw=minWeek();
 let h='<div class="card tt"><div class="tt-h"><span class="tt-ico">'+ic('cal',22)+'</span><div><h2>Registro de turnos</h2><p>'+(n?'Registrados desde el '+dmy(A[0]):'Todavía no hay turnos registrados')+'</p></div></div>'
  +'<p class="tt-st '+(miss?'w':'ok')+'" role="status">'+(miss?'Faltan '+miss+' días con turno en los próximos 28 ('+(28-miss)+' de 28)':'✓ 28 de 28 días con turno para el próximo ciclo')+'</p>'
  +'<div class="tt-nav"><button type="button" class="tt-nb" data-tn="prev" aria-label="Semanas anteriores"'+(w0<=mw?' disabled':'')+'>'+ic('left',18)+'</button><span>Toca un día para cambiar su turno</span><button type="button" class="tt-nb" data-tn="next" aria-label="Semanas siguientes">'+ic('right',18)+'</button></div>'
  +'<div class="tt-dw" aria-hidden="true">'+[...'LMXJVSD'].map(x=>'<span>'+x+'</span>').join('')+'</div>';
 for(let w=0;w<WKS;w++){
  const a=addD(w0,w*7),b=addD(a,6),cur=t>=a&&t<=b;
  h+='<div class="tt-wk"><div class="tt-wl"><b>'+(+a.slice(8))+' – '+shortD(b)+'</b>'+(cur?'<span class="tt-cur">Esta semana</span>':'')+'</div><div class="tt-g">';
  for(let i=0;i<7;i++){const d=addD(a,i),c=get(d);
   h+='<button type="button" data-tn-d="'+d+'" class="tt-d '+(c||'none')+(post(d)?' post':'')+(d===UI.ed?' sel':'')+(d===t?' tod':'')+(origin(d)==='m'?' man':'')+'" aria-pressed="'+(d===UI.ed)+'" aria-label="'+longD(d)+(c?', turno '+NAME[c].toLowerCase()+(post(d)?' (día tras noche)':''):', sin turno')+'"><b>'+(c?LT(c):'·')+'</b><small>'+(+d.slice(8))+'</small></button>'}
  h+='</div></div>'}
 h+='<div class="tt-lg">'+CODES.split('').map(c=>'<span>'+chip(c)+NAME[c]+'</span>').join('')+'<span><i class="tt-pn"></i>Día tras noche</span></div>'
  +'<div class="tt-pk" role="group" aria-label="Turno de '+E(longD(UI.ed))+'"><div class="tn-eb">'+E(longD(UI.ed))+'</div><div class="tt-pb">'+CODES.split('').map(c=>'<button type="button" data-tn-c="'+c+'">'+chip(c)+NAME[c]+'</button>').join('')+'<button type="button" data-tn-c="">Sin turno</button></div></div>'
  +'<p class="tn-note">«Libre» (L) significa que no trabajas, no que debas descansar.</p></div>'
  +'<div class="card tt"><h2>Añadir semanas</h2><p class="tt-p">Pega los turnos de una semana, separados por espacios (M, T, N o L; «-» deja el día como está). Una línea por semana.</p>'
  +'<div class="tt-in"><label>Fecha del primer día<input type="date" id="tnFrom" value="'+w0+'"></label><label>Turnos<textarea id="tnTa" rows="2" placeholder="M M T T N N L"></textarea></label></div>'
  +'<div class="tt-acts"><button type="button" class="tt-btn pri" data-tn="paste">Añadir</button><button type="button" class="tt-btn" data-tn="imp">Importar del Planificador</button><button type="button" class="tt-btn" data-tn="copy">Copiar registro</button></div>'
  +'<p class="tt-msg" id="tnMsg" role="status"></p>'
  +'<p class="tn-note">El Planificador lee estos turnos. Un cambio en días futuros actualiza el ciclo sin mover sesiones y te avisa si aparece alguna alerta nueva. Los días que ya pasaron o de semanas confirmadas no cambian el ciclo.</p></div>';
 host.innerHTML=h}
const msg=(t,err)=>{const e=$q('tnMsg');if(e){e.textContent=t||'';e.className='tt-msg'+(err?' err':' ok')}};
if(host){
 host.addEventListener('click',e=>{
  const d=e.target.closest('[data-tn-d]');if(d){UI.ed=d.dataset.tnD;renderSet();const s=host.querySelector('.tt-pk');try{if(s)s.scrollIntoView({block:'nearest'})}catch(x){}return}
  const c=e.target.closest('[data-tn-c]');
  if(c){initUI();const code=c.dataset.tnC;set(UI.ed,code||null,'m');const nx=addD(UI.ed,1);UI.ed=nx;const last=addD(UI.wk,WKS*7-1);if(nx>last)UI.wk=addD(UI.wk,7);renderSet();return}
  const b=e.target.closest('[data-tn]');if(!b)return;const a=b.dataset.tn;
  if(a==='prev'){const mw=minWeek();if(UI.wk>mw){UI.wk=addD(UI.wk,-WKS*7);if(UI.wk<mw)UI.wk=mw;UI.ed=UI.wk;renderSet()}}
  else if(a==='next'){UI.wk=addD(UI.wk,WKS*7);UI.ed=UI.wk;renderSet()}
  else if(a==='imp'){const k=seed();renderSet();msg(k?'Copiados '+k+(k===1?' día':' días')+' de los ciclos del Planificador.':'No hay nada nuevo que copiar del Planificador.',0)}
  else if(a==='copy'){const t=text();if(!t){msg('Todavía no hay turnos registrados.',1);return}
   (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(()=>msg('Registro copiado.',0)).catch(()=>{const ta=$q('tnTa');if(ta){ta.value=t;ta.focus();ta.select()}msg('No se pudo copiar: el texto está en el cuadro de «Añadir semanas».',1)})}
  else if(a==='paste'){const from=($q('tnFrom')||{}).value,r=pasteWeeks(from,($q('tnTa')||{}).value);
   if(r.err){msg(r.err,1);return}
   const ta=$q('tnTa');if(ta)ta.value='';renderSet();msg(r.n?'Aplicadas '+r.total+' casillas ('+r.n+(r.n===1?' día cambiado':' días cambiados')+').':'Sin cambios: ya estaba así.',0)}});
 renderSet()}
onChange(()=>{if(host)renderSet();const p=$q('p7');if(p&&!p.classList.contains('hidden'))cal()});
/* aff-calendario.js llama a render() al mostrar la vista Turnos (vuelve a mirar el Planificador si el registro está vacío y redibuja) */
const render=()=>{try{seedAuto()}catch(e){console.error('aff-turnos',e)}renderSet()};

/* =====================  BIENESTAR (paso B)  ===================== */
/* bien() del core pinta Bienestar. Aquí se envuelve desde fuera: franja de turnos bajo HRV, FC en reposo y Sueño y tarjeta «Bienestar por tipo de día».
   Rango = el de las gráficas (BR: 4 semanas, 12 semanas o temporada). El dato del día D es el de la noche D-1→D y se agrupa por la categoría de D (cat()). */
const LAB={M:'Mañana',T:'Tarde',D:'Libre',N1:'Noche 1.ª',S:'Noche seguida',P:'Tras noche'},SUB={N1:'previa',S:'diurno',P:'diurno'},ORD=['M','T','D','N1','S','P'];
const kchip=k=>{const m={M:['M',''],T:['T',''],D:['D',''],N1:['N',''],S:['N',' seg'],P:['D',' ring']}[k];return'<i class="tn-sh '+m[0]+m[1]+'" aria-hidden="true">'+LT(m[0])+'</i>'};
const isoOf=i=>new Date(B0+i*DAY).toISOString().slice(0,10);
function wv(arr,i,sleep){let v=arr&&arr[i];if(!nn(v)||+v<=0)return null;v=+v;return sleep&&v>24?v/3600:v}
function bRange(){const n=BI.hrv.length;return[BR?Math.max(0,n-BR):Math.max(0,Math.round((S0U-B0)/DAY)),n]}
/* Gráficas de Bienestar con el diseño de la maqueta (v104, ajustado en v105): título dentro de la tarjeta, puntos y línea de 7 días, barras redondeadas,
   y una de las tres marcas de turno: franja bajo la gráfica, bandas de sueño diurno sobre ella, o ninguna. */
const BL=34,BRR=6,BT=8,BP=120;
/* v231: el dibujo se hace al ancho real de la tarjeta (1 unidad = 1 px) para que los rótulos no se amplíen en pantallas anchas */
let BW=320;
const anchoG=()=>{const rb=$q('bien'),w=(rb&&rb.clientWidth)||Math.min(window.innerWidth||360,1100)-24;return Math.max(280,Math.round(w)-34)};
const dmS=iso=>(+iso.slice(8))+'/'+(+iso.slice(5,7));
const cmo=v=>String(v).replace('.',',');
function bchart(o){
 const i0=o.i0,n=o.n,N=n-i0,strip=UI.bm==='strip',bands=UI.bm==='bands',vals=[];
 for(let i=i0;i<n;i++)vals.push(o.get(i));
 const fin=vals.filter(v=>v!=null);if(!fin.length)return'<p class="note" style="margin-top:0">Sin datos en este periodo.</p>';
 let lo,hi;
 if(o.lo!=null){lo=Math.min(o.lo,Math.floor(Math.min(...fin)));hi=Math.max(o.hi,Math.ceil(Math.max(...fin)))}
 else{lo=Math.min(...fin);hi=Math.max(...fin);const pd=(hi-lo)*.15||1;lo=Math.floor(lo-pd);hi=Math.ceil(hi+pd)}
 const pw=BW-BL-BRR,sw=pw/N,H=BT+BP+20+(strip?22:0)+2,Y=v=>BT+BP-(Math.min(hi,Math.max(lo,v))-lo)/(hi-lo)*BP,X=k=>BL+(k+.5)*sw;
 let s='<svg class="tn-svg" viewBox="0 0 '+BW+' '+H+'" role="img" aria-label="'+o.name+'">';
 for(let t=0;t<=4;t++){const v=lo+(hi-lo)*t/4,y=Y(v);s+='<line class="tn-gl" x1="'+BL+'" x2="'+(BW-BRR)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'"/><text class="tn-ax" x="'+(BL-5)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end">'+(hi-lo>8?Math.round(v):cmo(v.toFixed(1)))+'</text>'}
 if(o.band)s+='<rect x="'+BL+'" y="'+Y(o.band[1]).toFixed(1)+'" width="'+pw+'" height="'+Math.max(0,Y(o.band[0])-Y(o.band[1])).toFixed(1)+'" style="fill:var(--accs)"/>';
 let any=false;
 for(let k=0;k<N;k++){const iso=isoOf(i0+k),c=cat(iso);if(c)any=true;
  if(bands&&(c==='S'||c==='P'))s+='<rect x="'+(BL+k*sw).toFixed(2)+'" y="'+BT+'" width="'+sw.toFixed(2)+'" height="'+BP+'" style="fill:var(--tn-N);opacity:'+(c==='S'?.18:.1)+'"><title>'+shortD(iso)+' · '+(c==='S'?'noche seguida':'día tras noche')+'</title></rect>'}
 if(o.ref)s+='<line x1="'+BL+'" x2="'+(BW-BRR)+'" y1="'+Y(o.ref).toFixed(1)+'" y2="'+Y(o.ref).toFixed(1)+'" style="stroke:var(--mute);stroke-dasharray:4 3"/>';
 if(o.kind==='bars'){vals.forEach((v,k)=>{if(v==null)return;const y=Y(v);s+='<rect x="'+(X(k)-sw*.34).toFixed(2)+'" y="'+y.toFixed(1)+'" width="'+(sw*.68).toFixed(2)+'" height="'+Math.max(0,BT+BP-y).toFixed(1)+'" rx="2" style="fill:'+(v<o.ref?'var(--warn)':o.col)+'"><title>'+shortD(isoOf(i0+k))+' · '+cmo(v.toFixed(1))+' h</title></rect>'})}
 else{
  if(o.kind==='line'){let d='',pen=false;vals.forEach((v,k)=>{if(v==null)return;d+=(pen?'L':'M')+X(k).toFixed(1)+' '+Y(v).toFixed(1)+' ';pen=true});s+='<path d="'+d+'" fill="none" stroke-width="1.4" stroke-linejoin="round" style="stroke:'+o.col+';opacity:.6"/>'}
  vals.forEach((v,k)=>{if(v!=null)s+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="2.4" style="fill:'+o.col+';opacity:'+(o.kind==='line'?.85:.55)+'"><title>'+shortD(isoOf(i0+k))+' · '+cmo(+v.toFixed(1))+'</title></circle>'});
  if(o.kind==='dots'){let d='',pen=false;
   for(let k=0;k<N;k++){const i=i0+k,w=[];for(let j=Math.max(0,i-6);j<=i;j++){const v=o.get(j);if(v!=null)w.push(v)}
    if(w.length>=3){d+=(pen?'L':'M')+X(k).toFixed(1)+' '+Y(w.reduce((a,b)=>a+b,0)/w.length).toFixed(1)+' ';pen=true}else pen=false}
   s+='<path d="'+d+'" fill="none" stroke-width="2" stroke-linejoin="round" style="stroke:'+o.col+'"/>'}}
 [0,Math.floor((N-1)/2),N-1].forEach((k,j)=>{s+='<text class="tn-ax" x="'+(j===0?BL:j===2?BW-BRR:X(k).toFixed(1))+'" y="'+(BT+BP+15)+'" text-anchor="'+(j===0?'start':j===2?'end':'middle')+'">'+dmS(isoOf(i0+k))+'</text>'});
 if(strip)for(let k=0;k<N;k++){const iso=isoOf(i0+k),c=get(iso);if(!c)continue;const x=BL+k*sw,y=BT+BP+22,pn=post(iso);
  s+='<rect x="'+(x+.5).toFixed(2)+'" y="'+y+'" width="'+Math.max(.6,sw-1).toFixed(2)+'" height="14" rx="3" style="fill:var(--tn-'+c+')"><title>'+shortD(iso)+' · '+NAME[c].toLowerCase()+(pn?' (día tras noche)':'')+'</title></rect>'+(pn?'<rect x="'+(x+.5).toFixed(2)+'" y="'+(y+15)+'" width="'+Math.max(.6,sw-1).toFixed(2)+'" height="2" style="fill:var(--tn-N)"/>':'')+(N<=40&&sw>=7?'<text class="tn-st" x="'+(x+sw/2).toFixed(2)+'" y="'+(y+10.5)+'" text-anchor="middle">'+LT(c)+'</text>':'')}
 return{svg:s+'</svg>',any}}
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const fmt1=(v,d)=>v==null?'—':v.toFixed(d).replace('.',',');
const delta=(v,b,d)=>{if(v==null||b==null)return'';const x=v-b,r=Math.abs(x).toFixed(d);return'<small>'+(parseFloat(r)===0?'±0':(x>0?'+':'−')+r.replace('.',','))+'</small>'};
function bienHtml(i0,n){
 const tod=todayISO(),g={},pl={},all={h:[],r:[],s:[]};ORD.forEach(k=>{g[k]={n:0,h:[],r:[],s:[]};pl[k]=[0,0]});
 /* Cumplimiento: día con sesión planificada = tiene una actividad con TSS plan (tp) o un plan sin actividad en un día pasado (mismo criterio que «Plan vs realizado»);
    cumplido si no queda ninguna planificada sin actividad. */
 const done={},miss={};
 ((UP.cal&&UP.cal.act)||[]).forEach(a=>{if(!a||!a.d)return;const t=nn(a.tp)?+a.tp:nn(a.tss_plan)?+a.tss_plan:null;if(t>0)done[a.d]=(done[a.d]||0)+1});
 ((UP.cal&&UP.cal.plan)||[]).forEach(a=>{if(a&&a.d&&a.d<tod)miss[a.d]=(miss[a.d]||0)+1});
 let days=0;
 for(let i=i0;i<n;i++){const iso=isoOf(i),k=cat(iso);if(!k)continue;
  const h=wv(BI.hrv,i),r=wv(BI.rhr,i),s=wv(BI.sl,i,1);
  if(h!=null||r!=null||s!=null){days++;g[k].n++;if(h!=null){g[k].h.push(h);all.h.push(h)}if(r!=null){g[k].r.push(r);all.r.push(r)}if(s!=null){g[k].s.push(s);all.s.push(s)}}
  if(iso<tod&&(done[iso]||miss[iso])){pl[k][0]++;if(done[iso]&&!miss[iso])pl[k][1]++}}
 const reg=ORD.some(k=>g[k].n||pl[k][0]);
 if(!reg)return'<h2>Bienestar por tipo de día</h2><div class="card"><p class="note" style="margin-top:0">Aún no hay turnos registrados en este periodo. Añádelos en Calendario › Turnos para comparar tu bienestar por tipo de día.</p><div class="tn-acts" style="margin-top:10px"><button type="button" class="tn-btn" data-tn-go="'+tod+'">Ir al registro de turnos</button></div></div>';
 const G=[mean(all.h),mean(all.r),mean(all.s)];
 let h='<h2>Bienestar por tipo de día</h2><div class="card" style="margin-top:0"><p class="note" style="margin:0 0 12px">Media de cada grupo y diferencia con la media global. Siempre con el número de días.</p><table class="tn-tb"><colgroup><col style="width:39%"><col style="width:15%"><col style="width:14%"><col style="width:16%"><col style="width:16%"></colgroup><thead><tr><th>Tipo de día</th><th>HRV</th><th>FC</th><th>Sueño</th><th>Cumpl.</th></tr></thead><tbody>';
 ORD.forEach(k=>{const a=g[k],low=a.n<7,p=pl[k],mh=mean(a.h),mr=mean(a.r),ms=mean(a.s);
  h+='<tr class="'+(low?'low':'')+'"><td><span class="tn-who">'+kchip(k)+'<span>'+LAB[k]+'<small>n = '+a.n+(SUB[k]?' · '+SUB[k]:'')+'</small></span></span>'+(low?'<span class="tn-low">pocos datos</span>':'')+'</td>'
   +'<td>'+(mh!=null?fmt1(mh,0)+delta(mh,G[0],0):'—')+'</td><td>'+(mr!=null?fmt1(mr,0)+delta(mr,G[1],0):'—')+'</td><td>'+(ms!=null?fmt1(ms,1)+delta(ms,G[2],1):'—')+'</td><td>'+(p[0]?p[1]+'/'+p[0]+'<small>'+Math.round(p[1]/p[0]*100)+' %</small>':'—')+'</td></tr>'});
 h+='<tr class="all"><td><span class="tn-who"><span>Todos<small>n = '+days+' · media global</small></span></span></td><td>'+fmt1(G[0],0)+'</td><td>'+fmt1(G[1],0)+'</td><td>'+fmt1(G[2],1)+'</td><td>—</td></tr></tbody></table>'
  +'<p class="note">Mismo periodo que las gráficas. HRV en ms (media aritmética), FC en lpm, sueño en h. Cumplimiento: días con sesión planificada en los que se hizo toda la planificada. En gris, menos de 7 días: no sacar conclusiones. Medias descriptivas, no causales: el turno se mezcla con la carga y el día de la semana.</p></div>';
 const seq=['M','N1','S','S','P','D','M'],nm=['Mañana','Noche<br>1.ª','Noche<br>seguida','Noche<br>seguida','Tras<br>noche','Libre','Mañana'];
 h+='<h2>Cómo se clasifica cada dato</h2><div class="card" style="margin-top:0"><p class="note" style="margin:0">Ejemplo con una racha de tres noches. El dato de cada día es el de la noche anterior.</p><div class="tn-sq">'+seq.map((k,i)=>'<div><span class="d">día '+(i+1)+'</span>'+kchip(k)+'<small>'+nm[i]+'</small></div>').join('')+'</div><p class="note">La 1.ª noche recoge una noche normal; las siguientes y el día tras la última recogen sueño diurno. Así «Libre» y «Mañana» no cargan con los días malos de las noches.</p></div>';
 return h}
function bienTurnos(){
 const root=$q('bien');if(!root||!root.children.length)return;
 const[i0,n]=bRange();if(!(n>i0))return;
 BW=anchoG();
 const PER=BR?BR+' días':'Temporada';
 const hs=[...root.querySelectorAll('h2')],find=t=>{const h=hs.find(x=>x.textContent.trim()===t),c=h&&h.nextElementSibling;return c&&c.classList.contains('card')?{h,c}:null};
 const nz=a=>(a||[]).filter(x=>x!=null&&Number.isFinite(+x)),hb=nz(BI.hrv.slice(Math.max(0,BI.hrv.length-35),BI.hrv.length-7)).map(Number);
 const hB=mean(hb),hS=hb.length>2?Math.sqrt(hb.reduce((a,v)=>a+(v-hB)**2,0)/hb.length):null;
const SWD=(c,o)=>'<span><i class="d" style="background:'+c+(o?';opacity:'+o:'')+'"></i>';
 const G=[
  {t:'HRV',lab:PER,o:{kind:'dots',col:'var(--acc)',get:i=>wv(BI.hrv,i),band:hS!=null?[hB-hS,hB+hS]:null},lg:SWD('var(--acc)',.5)+'Día</span><span><i class="l" style="background:var(--acc)"></i>Media móvil 7 días</span><span><i class="b" style="background:var(--accs)"></i>Rango habitual</span>'},
  {t:'FC en reposo',lab:PER,o:{kind:'dots',col:'var(--warn)',get:i=>wv(BI.rhr,i)},lg:SWD('var(--warn)',.5)+'Día</span><span><i class="l" style="background:var(--warn)"></i>Media móvil 7 días</span>'},
  {t:'Sueño',lab:PER,o:{kind:'bars',col:'var(--acc)',ref:7,lo:4,hi:10,get:i=>wv(BI.sl,i,1)},lg:'<span><i class="b" style="background:var(--acc)"></i>≥ 7 h</span><span><i class="b" style="background:var(--warn)"></i>&lt; 7 h</span><span><i class="ds"></i>7 h</span>',leg:1},
  {t:'Peso',lab:PER+' · kg',o:{kind:'line',col:'var(--ink)',get:i=>wv(BI.w,i)},lg:SWD('var(--ink)',.85)+'Registro</span><span>Solo hay registros en parte del periodo</span>'}];
 let any=false;
 G.forEach(g=>{const f=find(g.t);if(!f)return;
  const r=bchart(Object.assign({i0,n,name:g.t},g.o));
  let html='<div class="card"><div class="tn-ch2"><h2>'+g.t+'</h2><b>'+g.lab+'</b></div>';
  if(typeof r==='string')html+=r;else{if(r.any)any=true;html+=r.svg}
  html+='<div class="tn-lg2">'+g.lg+'</div>';
  if(g.leg)html+='<div class="tn-lgw" data-tn-leg="1"></div>';
  html+='</div>';
  f.h.insertAdjacentHTML('beforebegin',html);f.h.remove();f.c.remove()});
 const lg=root.querySelector('[data-tn-leg]');
 if(lg){let h='';
  if(UI.bm!=='off'){
   if(!any)h='<div class="tn-lg2"><span>Sin turnos registrados en este periodo.</span><button type="button" class="tn-go" data-tn-go="'+todayISO()+'">Añadir en Turnos</button></div>';
   else if(UI.bm==='strip')h='<div class="tn-lg2">'+['M','T','N','D'].map(c=>'<span>'+chip(c)+NAME[c]+'</span>').join('')+'<span><i class="l" style="background:var(--tn-N)"></i>tras noche</span></div>';
   else h='<div class="tn-lg2"><span><i class="b" style="background:var(--tn-N);opacity:.18"></i>Noche seguida</span><span><i class="b" style="background:var(--tn-N);opacity:.1"></i>Tras noche</span></div>'}
  lg.innerHTML=h}
 /* Tarjeta de controles: el selector de periodo del core (conserva su manejador) y el de marcas de turno, juntos */
 const br=root.querySelector('#br');
 if(br){const old=root.querySelector('#tnctl');if(old)old.remove();
  const dl=i=>new Date(B0+i*DAY).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
  const IC={strip:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 16h18M3 20h18" opacity=".35"/><rect x="3" y="12" width="18" height="6" rx="2"/></svg>',bands:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5" opacity=".5"/></svg>',off:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/></svg>'};
  const HELP={strip:'El turno de cada día (M, T, N, L) en una franja bajo cada gráfica.',bands:'Sombrea sobre las gráficas los días con sueño diurno: noche seguida y día tras noche.',off:'Solo las gráficas, sin marcas de turno.'};
  const card=document.createElement('div');card.className='card tn-ctl';card.id='tnctl';
  card.innerHTML='<div class="tn-g"><div class="tn-gh"><span class="tn-ceb">Periodo</span><span class="tn-meta">'+dl(i0)+' – '+dl(n-1)+' · '+(n-i0)+' días</span></div><div data-tn-slot="1"></div></div>'
   +'<div class="tn-g"><div class="tn-gh"><span class="tn-ceb">Turnos en las gráficas</span></div><div class="tn-sg" id="tnmk" role="group" aria-label="Marca de turnos">'+[['strip','Franja'],['bands','Bandas'],['off','Ninguno']].map(r=>'<button type="button" data-tn-mk="'+r[0]+'" aria-pressed="'+(UI.bm===r[0])+'">'+IC[r[0]]+r[1]+'</button>').join('')+'</div><p class="tn-help">'+HELP[UI.bm]+'</p></div>';
  br.parentNode.insertBefore(card,br);
  br.removeAttribute('style');br.className='tn-sg';br.setAttribute('role','group');br.setAttribute('aria-label','Periodo de las gráficas');
  const last=br.querySelector('button[data-r="0"]');if(last)last.textContent='Temporada';
  card.querySelector('[data-tn-slot]').replaceWith(br)}
 const notes=[...root.children].filter(e=>e.tagName==='P'&&e.classList.contains('note')),last=notes[notes.length-1],html=bienHtml(i0,n);
 if(last)last.insertAdjacentHTML('beforebegin',html);else root.insertAdjacentHTML('beforeend',html)}
/* v109: el diseño de Bienestar se aplica a lo que haya en #bien, lo dibuje quien lo dibuje.
   El core dibuja Bienestar al arrancar, ANTES de que cargue este archivo, y tab() no vuelve a dibujarlo; hasta ahora solo se aplicaba si algo llamaba después a bien()
   (por ejemplo la carga automática de datos). Ahora se aplica al cargar, al abrir la pestaña y cada vez que #bien cambia, y si falla lo dice en pantalla. */
const bien0=typeof bien==='function'?bien:null;
let bienBusy=false;
function bienApply(){
 const rb=$q('bien');if(!rb||bienBusy||!rb.children.length||rb.querySelector('.tn-done')||rb.querySelector('.tn-err'))return;
 bienBusy=true;
 try{bienTurnos();rb.insertAdjacentHTML('beforeend','<i class="tn-done" hidden></i>')}
 catch(e){console.error('aff-turnos (Bienestar)',e);rb.insertAdjacentHTML('afterbegin','<p class="note tn-err" style="margin:0 0 12px">Turnos: no se ha podido aplicar el diseño de Bienestar ('+String((e&&e.message)||e).replace(/[<>&]/g,'')+'). Recarga la web dos veces; si sigue igual, dímelo con este mensaje.</p>')}
 finally{bienBusy=false}}
if(bien0&&typeof BI!=='undefined'&&typeof B0!=='undefined'&&typeof BR!=='undefined'&&typeof S0U!=='undefined'){
 bien=function(){const r=bien0.apply(this,arguments);bienApply();return r}}
{const rb=$q('bien');
 if(rb){
  rb.addEventListener('click',e=>{
   const g=e.target.closest('[data-tn-go]');if(g){goSet(g.dataset.tnGo);return}
   const m=e.target.closest('[data-tn-mk]');if(m){UI.bm=m.dataset.tnMk;saveUI();if(typeof bien==='function')bien()}});
  try{new MutationObserver(()=>bienApply()).observe(rb,{childList:true})}catch(e){console.error('aff-turnos',e)}}}
{const t1=window.tab;if(typeof t1==='function')window.tab=function(n){const r=t1.apply(this,arguments);try{if(n===5){bienApply();const rb=$q('bien');if(rb&&rb.clientWidth&&anchoG()!==BW&&typeof bien==='function')bien()}}catch(e){console.error('aff-turnos',e)}return r}}

/* v231: al girar el móvil o cambiar el ancho de la ventana, las gráficas se redibujan */
let rzT=0;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{const rb=$q('bien');if(rb&&rb.clientWidth&&anchoG()!==BW&&typeof bien==='function')bien()},200)});
window.AFFTURN={openSettings:goSet,openTurnos:goSet,render,get,origin,set,setMany,remove,post,cat,range,missing,all,pasteWeeks,parseWeeks,seed,text,onChange,NAME,LBL,version:'v117'};
try{seedAuto()}catch(e){console.error('aff-turnos',e)}
try{bienApply()}catch(e){console.error('aff-turnos',e)}
cal();
}catch(e){console.error('aff-turnos (aff-turnos.js)',e)}})();
