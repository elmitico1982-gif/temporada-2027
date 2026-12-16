/* AFF · aff-fuerza.js (v124, fase 1.14g) — Fuerza con tres vistas: Sesión · Evolución · Historial (maqueta «Fuerza», «Fuerza-evolucion», «Fuerza-historial»)
   No toca aff-core.js. Se carga DESPUÉS de aff-nutri.js y ANTES de aff-nav.js. Todo sale del registro de Fuerza (localStorage «fz2», FZAPI.log()):
   claves w{semana}{A|B} = {d: fecha, ex:[{n,s,r,k,i}], note}. No se inventa ningún dato.
   - Sesión: es el fz() del core (semana ‹ ›, prescripción, Sesión A y B, campos y notas, ids y data-* intactos). Aquí solo se reorganiza: selector Sesión A | Sesión B,
     «Fecha en que la haces» (es el campo d de siempre: la progresión sigue usando esa fecha), etiqueta «Sin registro»/«Registrado» por ejercicio y estado de la sesión.
     La evolución del core (#exs, #mt, #evo, #res) sigue en el DOM pero oculta: la sustituye la vista Evolución.
   - Evolución: ejercicio · periodo (8 semanas / Temporada / Todo) · métrica (Carga = kg máximo, Volumen = series×reps×kg, Reps = series×reps) · gráfica con lo registrado y,
     en Carga, la carga prevista del plan (línea discontinua, AFFP.strengthRxForWeek) · tabla de sesiones del ejercicio. El balance por patrón (#fzbal) se muestra aquí.
   - Historial: por semanas, filtro Todas/A/B, sesión desplegable con tabla, nota y «Editar sesión» (abre la sesión en la vista Sesión).
   La vista vigente la fija aff-nav.js con el evento «aff-view» (detail {n:4, v}). API: AFFFZ {vista(), set(v), refresh()}. */
(function(){try{
const $=id=>document.getElementById(id);
if(!$('fz')||typeof LG==='undefined'||typeof FZ==='undefined'||typeof fz!=='function')return;
const DAY=864e5,isN=v=>typeof v==='number'&&isFinite(v);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(v,d)=>{if(v==null||!isFinite(v))return'—';const t=Number(v).toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:d==null?1:d,useGrouping:false}).split(',');t[0]=t[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return t.join(',')};
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dLab=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?(+iso.slice(8))+' '+MES[+iso.slice(5,7)-1]:'';
const wkLab=k=>{const a=new Date(WS+k*7*DAY).toISOString().slice(0,10),b=new Date(WS+(k*7+6)*DAY).toISOString().slice(0,10);return(+a.slice(8))+' '+MES[+a.slice(5,7)-1]+' – '+(+b.slice(8))+' '+MES[+b.slice(5,7)-1]};
const VIEWS=['sesion','evolucion','historial'];
let V=null,AB=null,busy=false;
const ST={ex:null,per:'8',met:'k'},HS={l:'all',n:4};
const viewNow=()=>V||(window.AFFNAV&&AFFNAV.viewOf&&AFFNAV.viewOf(4))||'sesion';
const reg=e=>e&&e.n&&(isN(e.s)||isN(e.r)||isN(e.k));            /* ejercicio con algún dato */
const full=e=>e&&e.n&&isN(e.s)&&isN(e.r)&&isN(e.k);             /* serie completa: cuenta para volumen */
const sessions=()=>{const o=[];Object.keys(LG).forEach(key=>{const m=/^w(\d+)([AB])$/.exec(key);if(!m)return;const s=LG[key],ex=(s.ex||[]).filter(reg);
  if(ex.length||(s.note&&String(s.note).trim()))o.push({key,k:+m[1],l:m[2],d:s.d||'',ex,note:s.note||''})});
  return o.sort((a,b)=>b.k-a.k||(b.l>a.l?1:-1))};
const vol=ex=>ex.reduce((t,e)=>t+(full(e)?e.s*e.r*e.k:0),0);

/* ---------- Sesión ---------- */
function sessionState(k,l){const s=LG['w'+k+l];return s&&((s.ex||[]).some(reg)||(s.note&&String(s.note).trim()))?'Registrada':'Pendiente'}
function chip(card,k,l){const c=card.querySelector('.fz-st');if(c){const t=sessionState(k,l);c.textContent=t;c.dataset.on=t==='Registrada'?'1':'0'}}
function tagRow(row){const t=row.querySelector('.fz-tag');if(!t)return;
 const has=[...row.querySelectorAll('.exg input')].some(i=>i.value!=='');t.textContent=has?'Registrado':'Sin registro';t.dataset.on=has?'1':'0'}
function dateHint(card,k){const inp=card.querySelector('.dt'),h=card.querySelector('.fz-hint');if(!inp||!h)return;
 const iso=inp.value,a=new Date(WS+k*7*DAY).toISOString().slice(0,10),b=new Date(WS+(k*7+6)*DAY).toISOString().slice(0,10);
 h.textContent=!iso?'Si la dejas vacía, se guarda la de hoy al anotar la primera serie. La progresión usa esta fecha.':(iso<a||iso>b)?'Esta fecha cae fuera de la semana '+(k+1)+' ('+wkLab(k)+'); la sesión sigue contando en esa semana.':'La progresión usa esta fecha.'}
function buildSesion(root){
 const cards=[...root.querySelectorAll(':scope>.card.sc')];if(!cards.length)return;
 const k=FZ.k;
 const letters=cards.map((c,i)=>{const inp=c.querySelector('.dt');return inp&&inp.dataset.l||['A','B'][i]});
 cards.forEach((c,i)=>{const l=letters[i];c.dataset.fzl=l;c.dataset.fzv='sesion';
  const hh=c.querySelector('.hh'),inp=c.querySelector('.dt');
  if(hh&&inp){hh.insertAdjacentHTML('beforeend','<span class="fz-st" data-on="0">Pendiente</span>');
   const lab=document.createElement('label');lab.className='fz-date';lab.innerHTML='<span>Fecha en que la haces</span>';lab.appendChild(inp);
   hh.insertAdjacentElement('afterend',lab);lab.insertAdjacentHTML('afterend','<p class="fz-hint note"></p>');
   inp.removeAttribute('aria-label');inp.setAttribute('aria-label','Fecha en que haces la sesión '+l)}
  c.querySelectorAll('.exr .exn').forEach(n=>{const x=n.querySelector('.x');n.insertAdjacentHTML('beforeend','<span class="fz-tag" data-on="0">Sin registro</span>');if(x)n.appendChild(x)});
  c.querySelectorAll('.exr').forEach(tagRow);chip(c,k,l);dateHint(c,k)});
 /* selector A | B */
 if(!AB||!letters.includes(AB))AB=letters.find(l=>sessionState(k,l)==='Pendiente')||letters[0];
 const seg=document.createElement('div');seg.className='fz-seg';seg.dataset.fzv='sesion';seg.setAttribute('role','group');seg.setAttribute('aria-label','Sesión de la semana');
 seg.innerHTML=letters.map(l=>'<button type="button" data-fz-ab="'+l+'" aria-pressed="'+(AB===l)+'">Sesión '+l+'</button>').join('');
 cards[0].insertAdjacentElement('beforebegin',seg)}
function showAB(){const root=$('fz');root.querySelectorAll(':scope>.card.sc').forEach(c=>{c.classList.toggle('fz-off',c.dataset.fzl!==AB)});
 root.querySelectorAll('[data-fz-ab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fzAb===AB)))}

/* ---------- Evolución ---------- */
const MET={k:{l:'Carga',u:' kg'},v:{l:'Volumen',u:' kg'},r:{l:'Reps',u:''}};
function exNames(){const s=new Set();Object.values(LG).forEach(x=>(x.ex||[]).forEach(e=>{if(full(e))s.add(e.n)}));
 const all=[...TPL.A,...TPL.B],u=[...new Set(all)].filter(n=>s.has(n));[...s].forEach(n=>{if(!u.includes(n))u.push(n)});return u}
function perWeekEx(nm){const o={};Object.keys(LG).forEach(key=>{const m=/^w(\d+)[AB]$/.exec(key);if(!m)return;const k=+m[1];
 ((LG[key].ex)||[]).forEach(e=>{if(e.n!==nm||!full(e))return;const w=o[k]||(o[k]={k:0,v:0,r:0,d:LG[key].d||''});w.k=Math.max(w.k,e.k);w.v+=e.s*e.r*e.k;w.r+=e.s*e.r;if(LG[key].d&&(!w.d||LG[key].d<w.d))w.d=LG[key].d})});return o}
function planK(k,nm){try{const p=window.AFFP&&AFFP.strengthRxForWeek&&AFFP.strengthRxForWeek(k);if(!p)return null;
 for(const l of ['A','B']){const r=p[l]&&p[l].rows&&p[l].rows.find(x=>x.n===nm);if(r&&isN(r.k))return r.k}}catch(e){}return null}
function evoHtml(){
 const ns=exNames();
 if(!ns.length)return'<div class="card fz-c"><p class="note" style="margin:0">Aún no hay series con peso registradas. Anótalas en la vista Sesión y aquí verás cómo evolucionan.</p></div>';
 if(!ST.ex||!ns.includes(ST.ex))ST.ex=ns[0];
 const o=perWeekEx(ST.ex),ks=Object.keys(o).map(Number).sort((a,b)=>a-b),last=ks[ks.length-1],first=ks[0];
 let a,b;
 if(ST.per==='8'){b=Math.max(CUR,last);a=Math.max(0,b-7)}else if(ST.per==='t'){a=0;b=Math.max(CUR,last)}else{a=first;b=last}
 const rng=[];for(let k=a;k<=b;k++)rng.push(k);
 const val=k=>o[k]?o[k][ST.met]:null;
 const pts=rng.filter(k=>o[k]);
 /* previsto: solo Carga, desde la última semana registrada hasta CUR+2 */
 const pred=[];if(ST.met==='k'&&ks.length){for(let k=Math.max(last,CUR>last?last:0);k<=Math.max(CUR,last)+2;k++){const v=planK(k,ST.ex);if(v!=null&&k>=a)pred.push({k,v})}}
 const predOut=pred.filter(p=>p.k>b);const bb=Math.max(b,...pred.map(p=>p.k)),rr=[];for(let k=a;k<=bb;k++)rr.push(k);
 const allv=pts.map(k=>val(k)).concat(pred.map(p=>p.v)),top=Math.max(...allv,1)*1.15,lo=ST.met==='k'?Math.max(0,Math.min(...allv)*.8):0;
 const W=340,H=170,L=38,R=10,T=14,B=26,n=Math.max(rr.length-1,1),X=k=>L+(W-L-R)*(rr.length>1?(k-a)/n:.5),Y=v=>T+(H-T-B)*(1-(v-lo)/(top-lo||1));
 let s='<svg class="fz-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(ST.ex)+': '+MET[ST.met].l.toLowerCase()+' por semana">';
 for(let i=0;i<=3;i++){const v=lo+(top-lo)*i/3,y=Y(v);s+='<line class="fz-gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'"/><text class="fz-ax" x="'+(L-5)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end">'+F(v,0)+'</text>'}
 const step=Math.ceil(rr.length/8);rr.forEach((k,i)=>{if(i%step&&k!==bb)return;s+='<text class="fz-ax" x="'+X(k).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle"'+(k===CUR?' style="font-weight:600;fill:var(--ink)"':'')+'>S'+(k+1)+'</text>'});
 if(pred.length&&pts.length){const lp=pts[pts.length-1],seq=[{k:lp,v:val(lp)}].concat(pred.filter(p=>p.k>lp));
  if(seq.length>1)s+='<path d="'+seq.map((p,i)=>(i?'L':'M')+X(p.k).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')+'" fill="none" stroke-width="2" stroke-dasharray="5 4" style="stroke:var(--mute)"/>';
  pred.filter(p=>p.k>lp).forEach(p=>{s+='<circle cx="'+X(p.k).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3.5" style="fill:var(--card,#fff);stroke:var(--mute);stroke-width:1.6"><title>S'+(p.k+1)+' · prevista '+F(p.v)+' kg</title></circle>'})}
 if(pts.length)s+='<path d="'+pts.map((k,i)=>(i?'L':'M')+X(k).toFixed(1)+' '+Y(val(k)).toFixed(1)).join('')+'" fill="none" stroke-width="2.2" stroke-linejoin="round" style="stroke:var(--ink)"/>';
 pts.forEach(k=>{s+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(val(k)).toFixed(1)+'" r="3.8" style="fill:var(--ink)"><title>S'+(k+1)+' · '+F(val(k))+MET[ST.met].u+'</title></circle>'});
 if(pts.length<=8)pts.forEach(k=>{s+='<text class="fz-vl" x="'+X(k).toFixed(1)+'" y="'+(Y(val(k))-8).toFixed(1)+'" text-anchor="middle">'+F(val(k),0)+'</text>'});
 s+='</svg>';
 const lastV=val(last),best=Math.max(...ks.map(k=>o[k][ST.met])),f0=o[first][ST.met];
 const since=o[first].d?dLab(o[first].d):'S'+(first+1);
 const U=MET[ST.met].u,dif=lastV-f0;
 let h='<div class="card fz-c"><label class="fz-lb" for="fzEx">Ejercicio</label><select id="fzEx" class="fz-sel" aria-label="Ejercicio">'+ns.map(n=>'<option'+(n===ST.ex?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
  +'<div class="fz-seg" role="group" aria-label="Periodo">'+[['8','8 semanas'],['t','Temporada'],['a','Todo']].map(r=>'<button type="button" data-fz-per="'+r[0]+'" aria-pressed="'+(ST.per===r[0])+'">'+r[1]+'</button>').join('')+'</div>'
  +'<div class="fz-seg" role="group" aria-label="Métrica">'+['k','v','r'].map(m=>'<button type="button" data-fz-met="'+m+'" aria-pressed="'+(ST.met===m)+'">'+MET[m].l+'</button>').join('')+'</div>'
  +'<div class="fz-k3"><div class="fz-k"><b>'+F(lastV,0)+'</b><span>Última</span><small>S'+(last+1)+U+'</small></div><div class="fz-k"><b>'+F(best,0)+'</b><span>Mejor</span><small>'+MET[ST.met].l.toLowerCase()+U+'</small></div><div class="fz-k"><b>'+(ks.length>1?(dif>0?'+':dif<0?'−':'±')+F(Math.abs(dif),0):'—')+'</b><span>Desde '+esc(since)+'</span><small>'+(ks.length>1?(ks.length)+' semanas':'una semana')+'</small></div></div>'
  +s+'<div class="fz-lg"><span><i style="background:var(--ink)"></i>Registrado</span>'+(pred.length?'<span><i class="d"></i>Prevista (plan)</span>':'')+'</div>'
  +'<p class="note" style="margin:8px 0 0">'+(ST.met==='k'?'Carga = kg máximo de la semana en este ejercicio.':ST.met==='v'?'Volumen = series × repeticiones × kg, sumado en la semana.':'Reps = series × repeticiones, sumadas en la semana.')+(ST.met==='k'&&!pred.length?' Sin carga prevista: genera el ciclo en el Planificador.':'')+(ST.ex==='Sentadilla búlgara'?' En la sentadilla búlgara el peso es por pierna.':'')+'</p></div>';
 /* tabla de sesiones del ejercicio */
 const rows=[];sessions().forEach(se=>se.ex.filter(e=>e.n===ST.ex&&full(e)).forEach(e=>rows.push({se,e})));
 h+='<div class="card fz-c"><h2 class="fz-h">Sesiones de '+esc(ST.ex)+'</h2><div class="fz-tw"><table class="fz-tb"><thead><tr><th>Fecha</th><th>S×R</th><th>Carga</th><th>RIR</th></tr></thead><tbody>'
  +rows.map(({se,e})=>'<tr><td>'+(se.d?dLab(se.d):'S'+(se.k+1))+'<small>S'+(se.k+1)+' · '+se.l+'</small></td><td>'+e.s+'×'+e.r+'</td><td>'+F(e.k)+' kg</td><td>'+(isN(e.i)?F(e.i):'—')+'</td></tr>').join('')+'</tbody></table></div></div>';
 return h}

/* ---------- Historial ---------- */
function histHtml(){
 const all=sessions().filter(s=>s.ex.length||s.note),ses=all.filter(s=>HS.l==='all'||s.l===HS.l);
 const wks=[...new Set(ses.map(s=>s.k))].sort((a,b)=>b-a);
 const names=new Set();all.forEach(s=>s.ex.forEach(e=>names.add(e.n)));
 const nWeeks=Math.max(1,CUR+1);
 let h='<div class="card fz-c"><div class="fz-seg" role="group" aria-label="Filtro de sesión">'+[['all','Todas'],['A','Sesión A'],['B','Sesión B']].map(r=>'<button type="button" data-fz-hl="'+r[0]+'" aria-pressed="'+(HS.l===r[0])+'">'+r[1]+'</button>').join('')+'</div>'
  +'<div class="fz-k3"><div class="fz-k"><b>'+ses.length+'</b><span>Sesiones</span><small>registradas</small></div><div class="fz-k"><b>'+F(ses.length/nWeeks,1)+'</b><span>Por semana</span><small>en '+nWeeks+' semanas</small></div><div class="fz-k"><b>'+names.size+'</b><span>Ejercicios</span><small>distintos</small></div></div></div>';
 if(!ses.length)return h+'<div class="card fz-c"><p class="note" style="margin:0">Aún no hay sesiones registradas'+(HS.l!=='all'?' de la sesión '+HS.l:'')+'.</p></div>';
 const shown=wks.slice(0,HS.n);
 shown.forEach(k=>{const w=ses.filter(s=>s.k===k).sort((a,b)=>a.l>b.l?1:-1);
  h+='<div class="card fz-c fz-wk"><div class="fz-wh"><b>Semana '+(k+1)+(k===CUR?' · actual':'')+'</b><span>'+wkLab(k)+'</span></div>'
   +w.map(s=>{const v=vol(s.ex);
    return'<details class="fz-ses"><summary><span class="fz-ab">'+s.l+'</span><span class="fz-sm"><b>'+(s.d?dLab(s.d):'Sin fecha')+'</b><small>'+(s.ex.length?s.ex.length+' ejerc.'+(v?' · '+F(v,0)+' kg de volumen':''):'Sin cargas registradas')+'</small></span></summary>'
     +(s.ex.length?'<div class="fz-tw"><table class="fz-tb"><thead><tr><th>Ejercicio</th><th>S×R</th><th>Carga</th><th>RIR</th></tr></thead><tbody>'+s.ex.map(e=>'<tr><td>'+esc(e.n)+'</td><td>'+(isN(e.s)&&isN(e.r)?e.s+'×'+e.r:'—')+'</td><td>'+(isN(e.k)?F(e.k)+' kg':'—')+'</td><td>'+(isN(e.i)?F(e.i):'—')+'</td></tr>').join('')+'</tbody></table></div>':'')
     +(s.note?'<p class="note fz-nt">'+esc(s.note)+'</p>':'')
     +'<button type="button" class="fz-ed" data-fz-edit="'+k+s.l+'">Editar sesión</button></details>'}).join('')+'</div>'});
 if(wks.length>shown.length)h+='<button type="button" class="fz-more" data-fz-more="1">Ver semanas anteriores</button>';
 return h}

/* ---------- montaje ---------- */
function mount(){
 const root=$('fz');if(!root||busy||!root.children.length||root.querySelector('[data-fzm]'))return;
 busy=true;
 try{
  const kids=[...root.children];
  const h2=kids.find(e=>e.tagName==='H2'),idx=h2?kids.indexOf(h2):-1;
  if(idx>=0)kids.slice(idx).forEach(e=>{if(e.id!=='fzEvoBox')e.classList.add('fz-off','fz-core-evo')});   /* evolución del core: sigue en el DOM, oculta */
  buildSesion(root);
  const box=document.createElement('div');box.id='fzViews';box.dataset.fzm='1';
  box.innerHTML='<div id="fzEvoV" data-fzv="evolucion"></div><div id="fzHisV" data-fzv="historial"></div>';
  root.appendChild(box);
  showAB();render()}
 catch(e){console.error('aff-fuerza',e)}
 finally{busy=false}}
function render(){
 const root=$('fz');if(!root)return;const v=viewNow();
 root.querySelectorAll('[data-fzv]').forEach(e=>{e.classList.toggle('fz-vh',e.dataset.fzv!==v)});
 root.querySelectorAll(':scope>.wn,:scope>p.note,:scope>#sv,:scope>datalist').forEach(e=>e.classList.toggle('fz-vh',v!=='sesion'));
 const bal=$('fzbal');if(bal)bal.classList.toggle('fz-vh',v!=='evolucion');
 if(v==='evolucion'){const e=$('fzEvoV');if(e)e.innerHTML=evoHtml()}
 if(v==='historial'){const e=$('fzHisV');if(e)e.innerHTML=histHtml()}
 root.dataset.fzview=v}
function setView(v){if(!VIEWS.includes(v))v='sesion';V=v;render()}

const fz0=fz;
fz=function(){const r=fz0.apply(this,arguments);try{mount()}catch(e){console.error('aff-fuerza',e)}return r};
window.fz=fz;
const root=$('fz');
root.addEventListener('input',e=>{const t=e.target;if(!t||!t.closest)return;const c=t.closest('.card.sc');if(!c)return;
 const row=t.closest('.exr');if(row)tagRow(row);chip(c,+t.dataset.k,t.dataset.l);if(t.matches('.dt'))dateHint(c,+t.dataset.k);
 if(t.matches('.exg input')&&!c.querySelector('.dt').value){}
});
root.addEventListener('click',e=>{
 const ab=e.target.closest('[data-fz-ab]');if(ab){AB=ab.dataset.fzAb;showAB();return}
 const p=e.target.closest('[data-fz-per]');if(p){ST.per=p.dataset.fzPer;render();return}
 const m=e.target.closest('[data-fz-met]');if(m){ST.met=m.dataset.fzMet;render();return}
 const hl=e.target.closest('[data-fz-hl]');if(hl){HS.l=hl.dataset.fzHl;HS.n=4;render();return}
 if(e.target.closest('[data-fz-more]')){HS.n+=4;render();return}
 const ed=e.target.closest('[data-fz-edit]');if(ed){const s=ed.dataset.fzEdit,k=+s.slice(0,-1),l=s.slice(-1);FZ.k=k;AB=l;V='sesion';fz();if(window.AFFNAV)AFFNAV.view(4,'sesion');else render();window.scrollTo(0,0)}});
root.addEventListener('change',e=>{if(e.target&&e.target.id==='fzEx'){ST.ex=e.target.value;render()}});
document.addEventListener('fz-log',()=>{const v=viewNow();if(v==='evolucion'||v==='historial'){if(!root.contains(document.activeElement))render()}});
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===4){setView(d.v||'sesion')}});
window.AFFFZ={vista:viewNow,set:setView,refresh:()=>render(),version:'v124'};
mount();
}catch(e){try{console.error('aff-fuerza (aff-fuerza.js)',e)}catch(x){}}})();
