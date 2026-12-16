/* AFF · aff-bienestar.js (v124, fase 1.14g) — Bienestar con tres vistas: Tendencias · Por turno · Pasos (maqueta «Bienestar-…»)
   No toca aff-core.js ni aff-turnos.js. Se carga DESPUÉS de aff-turnos.js y de aff-datos.js.
   - La página sigue siendo #p5 y su contenido #bien (lo dibuja el core y lo reorganiza aff-turnos.js). Aquí se etiqueta cada bloque con data-bw="tend|turno|pasos"
     y se muestra solo el de la vista vigente (la fija aff-nav.js con el evento «aff-view», detail {n:5, v}). Ids y manejadores del core no cambian (#br conserva su onclick).
   - Periodo: el mismo para las tres vistas (BR del core). Selector 7 días · 28 días · Temporada: se reutilizan los botones #br del core (data-r 7 / 28 / 0).
   - Pasos (nuevo): lee los pasos que conserva aff-datos.js (UP.bie[].st). Hoy es parcial: no entra en las medias. Barras con el color del turno del día (AFFTURN.cat).
   - v130: ya no se muestra «Interpretación de carga, fatiga y adaptación» y las tarjetas de las gráficas llevan separación entre sí.
   - Fatiga: tarjeta informativa con el último valor y la media de 7 días tal cual la guarda Intervals.icu. Sin «/5» y sin veredicto: la escala no está confirmada.
   Si algo falla, #bien queda como lo dejó aff-turnos.js. API: AFFBIEN {vista(), set(v), refresh()}. */
(function(){try{
const $=id=>document.getElementById(id);
if(!$('bien')||typeof BI==='undefined'||typeof B0==='undefined')return;
const DAY=864e5,ISO=/^\d{4}-\d{2}-\d{2}$/;
const p2=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const uOf=s=>Date.parse(s+'T00:00:00Z');
const addD=(s,n)=>new Date(uOf(s)+n*DAY).toISOString().slice(0,10);
const shortD=iso=>(+iso.slice(8))+' '+['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][+iso.slice(5,7)-1];
const dmS=iso=>(+iso.slice(8))+'/'+(+iso.slice(5,7));
const num=(v,d)=>{if(v==null||!isFinite(v))return'—';const t=Number(v).toFixed(d||0).split('.');t[0]=t[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return t.join(',')};
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let V=null,busy=false;
const viewNow=()=>V||(window.AFFNAV&&AFFNAV.viewOf&&AFFNAV.viewOf(5))||'tend';
const VIEWS=['tend','turno','pasos'];

/* ---------- periodo ---------- */
function period(){
 const end=todayISO();
 let start;
 if(typeof BR!=='undefined'&&BR>0)start=addD(end,-(BR-1));
 else{const i=Math.max(0,Math.round((S0U-B0)/DAY));start=new Date(B0+i*DAY).toISOString().slice(0,10)}
 return{start,end,n:Math.round((uOf(end)-uOf(start))/DAY)+1}}
const catOf=iso=>{try{return window.AFFTURN&&AFFTURN.cat?AFFTURN.cat(iso):null}catch(e){return null}};
const grp=c=>c==='M'?'M':c==='T'?'T':c==='D'?'L':(c==='N1'||c==='S'||c==='P')?'N':null;
const COL={M:'var(--tn-M)',T:'var(--tn-T)',L:'var(--tn-D)',N:'var(--tn-N)'};
const LET={M:'M',T:'T',L:'L',N:'N'};
const NM={M:'Mañana',T:'Tarde',L:'Libre',N:'Noche (todas)'};

/* ---------- Pasos ---------- */
function stepsMap(){const m={};(Array.isArray(UP.bie)?UP.bie:[]).forEach(r=>{if(r&&r.d&&r.st!=null&&isFinite(+r.st))m[r.d]=+r.st});return m}
function pasosHtml(){
 const P=period(),M=stepsMap(),tod=todayISO(),any=Object.keys(M).length>0;
 const per='<div class="tn-sg bw-per" id="bwPer" role="group" aria-label="Periodo">'+[[7,'7 días'],[28,'28 días'],[0,'Temporada']].map(r=>'<button type="button" data-bw-r="'+r[0]+'" aria-pressed="'+(BR===r[0])+'">'+r[1]+'</button>').join('')+'</div>';
 if(!any)return'<div class="card bw-card"><div class="bw-h"><h2>Pasos diarios</h2></div>'+per+'<p class="note" style="margin:12px 0 0">Todavía no hay pasos en la web. Llegan con la consulta de Intervals.icu (campo «steps» del wellness): actualiza los datos en Settings › Datos y vuelve a abrir esta vista.</p></div>';
 const closed=d=>d<tod,vals=(a,b)=>{const o=[];for(let d=a;d<=b;d=addD(d,1))if(M[d]!=null)o.push(M[d]);return o};
 const m7=vals(addD(tod,-7),addD(tod,-1)),m28=vals(addD(tod,-28),addD(tod,-1));
 const hoy=M[tod]!=null?M[tod]:null;
 let h='<div class="card bw-card"><div class="bw-h"><h2>Pasos diarios</h2><span>Últimos '+(BR?BR+' días':'días de la temporada')+' · dato de Intervals.icu</span></div>'+per
  +'<div class="bw-k3"><div class="bw-k"><b>'+num(hoy)+'</b><span>Hoy</span><small>parcial</small></div><div class="bw-k"><b>'+num(mean(m7)!=null?Math.round(mean(m7)):null)+'</b><span>Media 7 días</span><small>n = '+m7.length+'</small></div><div class="bw-k"><b>'+num(mean(m28)!=null?Math.round(mean(m28)):null)+'</b><span>Media 28 días</span><small>n = '+m28.length+'</small></div></div>';
 /* barras */
 const W=320,L=30,R=4,T=8,PH=104,N=P.n,pw=W-L-R,sw=pw/N,days=[];
 for(let k=0;k<N;k++){const d=addD(P.start,k);days.push({d,v:M[d]!=null?M[d]:null,g:grp(catOf(d))})}
 const mx=Math.max(0,...days.map(x=>x.v||0)),top=Math.max(12000,Math.ceil(mx/4000)*4000),Y=v=>T+PH-v/top*PH,H=T+PH+22;
 let s='<svg class="bw-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Pasos diarios del periodo">';
 for(let t=0;t<=top;t+=4000){const y=Y(t);s+='<line class="bw-gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'"/><text class="bw-ax" x="'+(L-5)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end">'+(t?t/1000+'k':'0')+'</text>'}
 days.forEach((x,k)=>{if(x.v==null)return;const y=Y(x.v),isT=x.d===tod,c=x.g?COL[x.g]:'var(--mute)';
  s+='<rect x="'+(L+k*sw+sw*.16).toFixed(2)+'" y="'+y.toFixed(1)+'" width="'+Math.max(1,sw*.68).toFixed(2)+'" height="'+Math.max(0,T+PH-y).toFixed(1)+'" rx="'+Math.min(3,sw*.3).toFixed(1)+'" style="fill:'+c+';opacity:'+(isT?.35:x.g?1:.45)+'"><title>'+shortD(x.d)+' · '+num(x.v)+' pasos'+(isT?' (incompleto)':'')+(x.g?' · '+NM[x.g].toLowerCase():'')+'</title></rect>'});
 [0,Math.floor((N-1)/2),N-1].forEach((k,j)=>{if(N<2&&j)return;s+='<text class="bw-ax" x="'+(j===0?L:j===2?W-R:(L+(k+.5)*sw).toFixed(1))+'" y="'+(T+PH+15)+'" text-anchor="'+(j===0?'start':j===2?'end':'middle')+'">'+dmS(addD(P.start,k))+'</text>'});
 h+=s+'</svg><div class="bw-lg">'+['M','T','N','L'].map(g=>'<span><i style="background:'+COL[g]+'"></i>'+(g==='N'?'Noche':NM[g])+'</span>').join('')+'<span><i style="background:var(--mute);opacity:.45"></i>Sin turno</span></div>'
  +'<p class="note" style="margin:10px 0 0">Cada barra toma el color del turno de ese día. El día de hoy está incompleto y no entra en las medias.</p></div>';
 /* medias por turno (mismo periodo, sin hoy) */
 const G={M:[],T:[],L:[],N:[]};days.forEach(x=>{if(x.v!=null&&closed(x.d)&&x.g)G[x.g].push(x.v)});
 h+='<div class="card bw-card"><div class="bw-h"><h2>Pasos medios por turno</h2></div><div class="bw-rows">'+['L','M','T','N'].map(g=>{const a=G[g],low=a.length<7;
  return'<div class="bw-r'+(low?' low':'')+'"><span class="bw-sh" style="background:'+COL[g]+'" aria-hidden="true">'+LET[g]+'</span><span class="bw-n">'+NM[g]+'<small>n = '+a.length+(low&&a.length?' · pocos datos':'')+'</small></span><b>'+(a.length?num(Math.round(mean(a))):'—')+'</b></div>'}).join('')+'</div>'
  +'<p class="note" style="margin:10px 0 0">Medias descriptivas del periodo elegido. Con menos de 7 días, no sacar conclusiones. «Noche (todas)» junta noche 1.ª, noche seguida y día tras noche. No hay objetivo de pasos: la web no lo inventa.</p></div>';
 return h}

/* ---------- Fatiga (informativa) ---------- */
function fatigaHtml(){
 const rows=(Array.isArray(UP.bie)?UP.bie:[]).filter(r=>r&&r.d&&r.fa!=null&&isFinite(+r.fa)).sort((a,b)=>a.d.localeCompare(b.d));
 if(!rows.length)return'';
 const last=rows[rows.length-1],tod=todayISO(),w=rows.filter(r=>r.d>addD(tod,-8)&&r.d<=tod).map(r=>+r.fa);
 return'<div class="card bw-card" data-bw="tend" data-bw-fa="1"><div class="bw-h"><h2>Sensación · Fatiga</h2><span>dato de Intervals.icu</span></div>'
  +'<div class="bw-k3 two"><div class="bw-k"><b>'+num(+last.fa,+last.fa%1?1:0)+'</b><span>Último registro</span><small>'+shortD(last.d)+'</small></div><div class="bw-k"><b>'+(w.length?num(mean(w),1):'—')+'</b><span>Media 7 días</span><small>n = '+w.length+'</small></div></div>'
  +'<p class="note" style="margin:10px 0 0">Valor tal cual lo escribes en Intervals.icu. La escala todavía no está confirmada, por eso se muestra sin «/5» y sin interpretarla.</p></div>'}

/* ---------- etiquetado y visibilidad ---------- */
function relabel(){
 const br=document.querySelector('#bien #br');if(!br)return;
 const b84=br.querySelector('button[data-r="84"]'),b28=br.querySelector('button[data-r="28"]'),b0=br.querySelector('button[data-r="0"]');
 if(b84){b84.dataset.r='7';b84.textContent='7 días';br.insertBefore(b84,br.firstChild)}
 if(b28)b28.textContent='28 días';
 if(b0)b0.textContent='Temporada';
 br.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(BR===+b.dataset.r)));
 br.classList.add('bw-sg')}
function tagAll(root){
 let cur='tend';
 [...root.children].forEach(c=>{
  if(c.classList.contains('bw-done')||c.classList.contains('tn-done')||c.hasAttribute('data-bw'))return;
  if(c.tagName==='H2'){const t=c.textContent.trim();cur=(t==='Bienestar por tipo de día'||t==='Cómo se clasifica cada dato')?'turno':'tend';c.dataset.bw=cur;return}
  if(c.tagName==='P'&&c.classList.contains('note')&&c===[...root.children].filter(x=>x.tagName==='P'&&x.classList.contains('note')).pop()){c.dataset.bw='tend';cur='tend';return}
  c.dataset.bw=cur;
  })
 /* tras el último bloque de turno (la tarjeta «Cómo se clasifica…») el resto vuelve a Tendencias: lo decide el H2 siguiente; las notas finales ya son de tend */}
/* la tarjeta de fatiga va tras las gráficas, antes de la nota final */
function placeFa(root,html){const notes=[...root.children].filter(x=>x.tagName==='P'&&x.classList.contains('note')&&x.dataset.bw==='tend'),n=notes[notes.length-1];if(n)n.insertAdjacentHTML('beforebegin',html);else root.insertAdjacentHTML('beforeend',html)}
function show(){
 const root=$('bien');if(!root)return;const v=viewNow();
 root.querySelectorAll(':scope>[data-bw]').forEach(e=>e.classList.toggle('bw-off',e.dataset.bw!==v));
 root.dataset.bwv=v}
function apply(){
 const root=$('bien');if(!root||busy||!root.children.length)return;
 if(!root.querySelector('.tn-done')&&!root.querySelector('.tn-err'))return;
 busy=true;
 try{
  if(!root.querySelector('.bw-done')){
   relabel();
   tagAll(root);
   /* v130: se quita la tarjeta «Interpretación de carga, fatiga y adaptación» (la dibuja el core; aquí no se muestra) */
   [...root.querySelectorAll(':scope>.card.kp')].filter(x=>/Interpretaci/.test(x.textContent)).forEach(x=>x.remove());
   const fa=fatigaHtml();
   if(fa)placeFa(root,fa)
   const pa=document.createElement('div');pa.id='bwPasos';pa.dataset.bw='pasos';pa.innerHTML=pasosHtml();
   const hdr=document.createElement('div');hdr.className='card bw-card bw-note';hdr.dataset.bw='turno';
   const P=period();
   hdr.innerHTML='<p class="note" style="margin:0">Mismo periodo que las gráficas de Tendencias: '+shortD(P.start)+' – '+shortD(P.end)+' · '+P.n+' días. Para cambiarlo, vuelve a <button type="button" class="bw-lk" data-bw-go="tend">Tendencias</button>.</p>';
   const first=root.querySelector(':scope>h2[data-bw="turno"]');
   if(first)root.insertBefore(hdr,first);else root.appendChild(hdr);
   root.appendChild(pa);
   root.insertAdjacentHTML('beforeend','<i class="bw-done" hidden></i>')}
  show()}
 catch(e){console.error('aff-bienestar',e)}
 finally{busy=false}}
function refreshPasos(){
 const pa=$('bwPasos');if(!pa)return;
 const fa=document.querySelector('#bien [data-bw-fa]');
 busy=true;try{pa.innerHTML=pasosHtml();
  const nf=fatigaHtml();if(fa&&nf){fa.outerHTML=nf}
  else if(!fa&&nf){placeFa($('bien'),nf)}
  show()}catch(e){console.error('aff-bienestar',e)}finally{busy=false}}
function setView(v){if(!VIEWS.includes(v))v='tend';V=v;show()}

/* ---------- eventos ---------- */
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===5){setView(d.v||'tend');apply()}});
/* al cambiar los turnos (Calendario › Turnos) se vuelve a dibujar Bienestar: los colores de Pasos y la tabla «Por turno» dependen de ellos */
let tt=0;document.addEventListener('aff-turnos',()=>{clearTimeout(tt);tt=setTimeout(()=>{try{if(typeof bien==='function')bien()}catch(x){console.error('aff-bienestar',x)}},60)});
document.addEventListener('aff-datos',e=>{if(e.detail&&e.detail.tipo==='bienestar'){try{refreshPasos()}catch(x){console.error('aff-bienestar',x)}}});
document.addEventListener('click',e=>{
 const r=e.target.closest&&e.target.closest('#bien [data-bw-r]');
 if(r){BR=+r.dataset.bwR;if(typeof bien==='function')bien();return}
 const g=e.target.closest&&e.target.closest('#bien [data-bw-go]');
 if(g){if(window.AFFNAV)AFFNAV.view(5,g.dataset.bwGo);else setView(g.dataset.bwGo)}});
{const rb=$('bien');try{new MutationObserver(()=>apply()).observe(rb,{childList:true})}catch(e){console.error('aff-bienestar',e)}}
{const t1=window.tab;if(typeof t1==='function')window.tab=function(n){const r=t1.apply(this,arguments);try{if(n===5)apply()}catch(e){console.error('aff-bienestar',e)}return r}}
window.AFFBIEN={vista:viewNow,set:v=>{setView(v);apply()},refresh:()=>{const rb=$('bien');if(rb){const d=rb.querySelector('.bw-done');if(d)d.remove();apply()}},version:'v124'};
apply();
}catch(e){try{console.error('aff-bienestar (aff-bienestar.js)',e)}catch(x){}}})();
