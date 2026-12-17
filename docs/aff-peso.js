/* AFF · aff-peso.js (v142) · N6 · Seguimiento del peso (Bienestar) + aviso del peso de cálculo (Nutrición)
   Criterio acordado el 17-12-2026 (Mejoras_Web_2.0 · A4): cuando la media de 7 días del peso (Bienestar) se aleja ≥ 1 kg del peso de cálculo de Nutrición,
   se actualiza este a esa media (redondeada a 0,1 kg). Es una revisión MANUAL: este módulo solo avisa, nunca cambia el peso de cálculo.
   1) Bienestar › Tendencias: tarjeta «Seguimiento del peso» (solo descriptiva, sin veredicto): media de 7 días (con ≥ 3 pesos), distancia al objetivo 65–66 kg,
      peso de cálculo de Nutrición y diferencia, medias de las últimas 4 semanas (de 7 días, hasta hoy), cambio frente a la semana anterior, ritmo (kg/semana, con ≥ 3 semanas)
      y rendimiento al lado: FTP vigente, W/kg del registro y W/kg estimado con la media actual, mejor 20′ de 45 días.
   2) Aviso (si |media 7 días − peso de cálculo| ≥ 1,0 kg, comparando a 0,1 kg): en la campana, en la propia tarjeta, en Nutrición › Hoy y en Nutrición › Parámetros (bajo el campo del peso de cálculo,
      que además muestra siempre la media y la diferencia). El aviso desaparece solo al cambiar el peso de cálculo en Nutrición.
   No toca aff-core.js ni aff-nutricion.js: lee BI, B0, PC, FREG y SEASON0 del core, NUT._s() (con la clave recalc-nutri-v1 como alternativa) y envuelve window.alerts como hace el Planificador.
   Solo lectura de datos; no escribe nada en localStorage. Se carga DESPUÉS de aff-bienestar.js, aff-nutri.js y aff-rotulos.js.
   Marcha atrás: quitar la línea de aff-peso.js de index.html (desaparecen la tarjeta y los avisos; no queda nada guardado).
   API: window.AFFPESO { modelo(), estado(), update(), ir(), version }. */
(function(){try{
if(window.AFFPESO)return;
const $=id=>document.getElementById(id);
const DAY=864e5,OBJ=[65,66],UMB=1,MINN=3,KEY='recalc-nutri-v1';
const p2=n=>String(n).padStart(2,'0');
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const uOf=s=>Date.parse(s+'T00:00:00Z');
const addD=(s,n)=>new Date(uOf(s)+n*DAY).toISOString().slice(0,10);
const dm=iso=>(+iso.slice(8))+'/'+(+iso.slice(5,7));
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
const fx=(x,d)=>(x==null||!isFinite(x))?'—':Number(x).toFixed(d).replace('.',',');
const f1=x=>fx(x,1),f2=x=>fx(x,2);
const sg=(x,d)=>{if(x==null||!isFinite(x))return'—';const a=Math.abs(x).toFixed(d).replace('.',',');return(x>0?'+':x<0?'−':'')+a};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(36)};

/* ---------- datos ---------- */
function b0(){try{if(typeof B0==='number'&&isFinite(B0))return B0}catch(e){}return Date.UTC(2026,6,1)}
function wDay(k){try{
 if(typeof BI==='undefined'||!BI||!Array.isArray(BI.w))return null;
 const i=Math.round((uOf(k)-b0())/DAY),v=BI.w[i];
 return(i>=0&&v!=null&&v!==''&&isFinite(v)&&+v>0)?+v:null}catch(e){return null}}
function wMean(end){const v=[];for(let i=0;i<7;i++){const x=wDay(addD(end,-i));if(x!=null)v.push(x)}
 return{n:v.length,m:v.length>=MINN?v.reduce((a,b)=>a+b,0)/v.length:null}}
function lastW(){try{
 if(typeof BI==='undefined'||!BI||!Array.isArray(BI.w))return null;
 for(let i=BI.w.length-1;i>=0;i--){const v=BI.w[i];if(v!=null&&v!==''&&isFinite(v)&&+v>0)return{kg:+v,d:new Date(b0()+i*DAY).toISOString().slice(0,10)}}
}catch(e){}return null}
function pesoCalc(){
 try{if(window.NUT&&typeof NUT._s==='function'){const s=NUT._s();if(s&&+s.peso>0)return+s.peso}}catch(e){}
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&+s.peso>0)return+s.peso}catch(e){}
 return null}
function pGkg(){try{if(window.NUT&&typeof NUT.par==='function'){const v=+NUT.par().pGkg;if(v>0)return v}}catch(e){}return null}
/* estado del aviso: la media se redondea a 0,1 kg (el peso de cálculo se fija a 0,1 kg) y se compara con el umbral */
function estado(){
 const tod=todayISO(),w=wMean(tod),c=pesoCalc(),lw=lastW(),m=w.m==null?null:r1(w.m);
 const diff=(m!=null&&c!=null)?r1(m-c):null;
 return{tod:tod,n:w.n,m:m,c:c,diff:diff,av:diff!=null&&Math.abs(diff)>=UMB-1e-9,last:lw}}
function semanas(){const tod=todayISO(),a=[];
 for(let k=0;k<4;k++){const end=addD(tod,-7*k),w=wMean(end);a.push({k:k,end:end,n:w.n,m:w.m==null?null:r2(w.m)})}
 return a}
function rend(m){
 const o={ftp:null,fd:null,fkg:null,ft:'',wkgReg:null,wkgNow:null,p20:null,p20kg:null,rec:[]};
 try{if(typeof FREG!=='undefined'&&Array.isArray(FREG)&&FREG.length){
  const R=FREG.filter(x=>x&&x.d&&+x.ftp>0).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  if(R.length){const c=R[R.length-1];o.ftp=+c.ftp;o.fd=c.d;o.fkg=+c.kg>0?+c.kg:null;o.ft=c.t||'';
   o.wkgReg=o.fkg?o.ftp/o.fkg:null;o.wkgNow=m?o.ftp/m:null;
   const s0=(typeof SEASON0==='string')?SEASON0:'',T=R.filter(x=>x.d>=s0);
   o.rec=(T.length?T:R.slice(-1)).slice(-4).reverse()}}}catch(e){}
 try{if(typeof PC!=='undefined'&&PC&&PC.u&&+PC.u[1200]>0){o.p20=+PC.u[1200];o.p20kg=m?o.p20/m:null}}catch(e){}
 return o}
function modelo(){
 const E=estado(),S=semanas(),run=[];
 for(const s of S){if(s.m==null)break;run.push(s)}
 return{E:E,S:S,run:run,
  delta:run.length>=2?r2(run[0].m-run[1].m):null,
  ritmo:run.length>=3?r2((run[0].m-run[run.length-1].m)/(run.length-1)):null,
  R:rend(E.m)}}

/* ---------- textos ---------- */
const fc=c=>c==null?'—':String(r2(c)).replace('.',',');
function objTxt(m){
 if(m==null)return{b:'—',s:'sin media de 7 días'};
 if(m>OBJ[1])return{b:f1(m-OBJ[1])+'–'+f1(m-OBJ[0])+' kg',s:'hasta el rango '+OBJ[0]+'–'+OBJ[1]+' kg'};
 if(m>=OBJ[0])return{b:'En rango',s:'objetivo '+OBJ[0]+'–'+OBJ[1]+' kg'};
 return{b:f1(OBJ[0]-m)+' kg',s:'por debajo de '+OBJ[0]+' kg'}}
function bellText(E){
 return'Peso de cálculo: la media de 7 días es '+f1(E.m)+' kg y Nutrición calcula los g/kg con '+fc(E.c)+' kg ('+sg(E.diff,1)+' kg). Actualízalo en Nutrición › Parámetros.'}
function avisoTxt(E){
 return'La media de 7 días es <b style="display:inline;margin:0">'+f1(E.m)+' kg</b> (n = '+E.n+') y Nutrición calcula los g/kg con '+fc(E.c)+' kg: diferencia de '+sg(E.diff,1)+' kg (aviso desde '+f1(UMB)+' kg). Ponlo en '+f1(E.m)+' kg en Nutrición › Parámetros › Peso de cálculo.'}
function kpi(b,s,sm){return'<div class="bw-k"><b>'+b+'</b><span>'+s+'</span>'+(sm?'<small>'+sm+'</small>':'')+'</div>'}
function cardHtml(M){
 const E=M.E,R=M.R,o=objTxt(E.m);
 let h='<div class="card bw-card" id="pesoSeg" data-bw="tend"><div class="bw-h"><h2>Seguimiento del peso</h2><span>'+(E.last?'último peso: '+dm(E.last.d)+' · dato de Intervals.icu':'sin pesos en la web')+'</span></div>';
 if(E.av)h+='<div class="pe-av" role="status"><b>Revisar el peso de cálculo</b>'+avisoTxt(E)+'<br><button type="button" class="pe-go" data-pe-go>Ir al campo en Nutrición</button></div>';
 h+='<div class="bw-k3">'
  +kpi(E.m!=null?f1(E.m)+' kg':'—','Media 7 días','n = '+E.n+' de 7 días'+(E.m==null?' · hacen falta '+MINN:''))
  +kpi(o.b,'Hasta el objetivo',o.s)
  +kpi(M.delta!=null?sg(M.delta,2)+' kg':'—','Cambio semanal',M.delta!=null?'frente a la semana anterior':'faltan semanas con ≥ '+MINN+' pesos')+'</div>';
 h+='<div class="bw-k3">'
  +kpi(E.c!=null?fc(E.c)+' kg':'—','Peso de cálculo','los g/kg de Nutrición')
  +kpi(E.diff!=null?sg(E.diff,1)+' kg':'—','Diferencia',E.diff==null?'sin media o sin peso de cálculo':(E.av?'revisar (≥ '+f1(UMB)+' kg)':'dentro de '+f1(UMB)+' kg'))
  +kpi(M.ritmo!=null?sg(M.ritmo,2)+' kg':'—','Ritmo semanal',M.ritmo!=null?'media de '+(M.run.length-1)+' cambios':'hacen falta 3 semanas')+'</div>';
 h+='<div class="pe-sec">Medias semanales (7 días)</div><div class="bw-rows">'
  +M.S.map(s=>'<div class="bw-r'+(s.m==null?' low':'')+'"><span class="pe-sh" aria-hidden="true">'+(s.k?'−'+s.k:'0')+'</span><span class="bw-n">'+(s.k?'Hace '+s.k+(s.k===1?' semana':' semanas'):'Últimos 7 días')+'<small>hasta el '+dm(s.end)+' · n = '+s.n+(s.m==null?' · sin media':'')+'</small></span><b>'+(s.m!=null?f2(s.m)+' kg':'—')+'</b></div>').join('')+'</div>';
 h+='<div class="pe-sec">Rendimiento al lado</div><div class="bw-k3">'
  +kpi(R.ftp!=null?R.ftp+' W':'—','FTP vigente',R.fd?dm(R.fd)+(R.ft?' · '+esc(String(R.ft).toLowerCase()):''):'sin registro')
  +kpi(R.wkgReg!=null?f2(R.wkgReg):'—','W/kg del registro',R.fkg?'con '+f1(R.fkg)+' kg del test':'sin peso del test')
  +kpi(R.wkgNow!=null?f2(R.wkgNow):'—','W/kg estimado','FTP ÷ media 7 días')+'</div>';
 h+='<div class="bw-k3 two">'
  +kpi(R.p20!=null?R.p20+' W':'—','Mejor 20′ · 45 días','no es un test')
  +kpi(R.p20kg!=null?f2(R.p20kg):'—','W/kg estimado','20′ ÷ media 7 días')+'</div>';
 if(R.rec.length>1)h+='<div class="pe-sec">Registros de FTP de la temporada</div><table class="pe-tb"><thead><tr><th>Fecha</th><th class="n">FTP</th><th class="n">Peso</th><th class="n">W/kg</th></tr></thead><tbody>'
  +R.rec.map(r=>'<tr><td>'+dm(r.d)+'</td><td class="n">'+r.ftp+' W</td><td class="n">'+(+r.kg>0?f1(+r.kg)+' kg':'—')+'</td><td class="n">'+(+r.kg>0?f2(r.ftp/r.kg):'—')+'</td></tr>').join('')+'</tbody></table>';
 h+='<p class="note" style="margin:12px 0 0">Solo descriptivo: la web no valora si bajar o no. El peso diario es ruidoso (agua, glucógeno, noche): la tendencia se lee con 2–3 semanas. Referencia de las reglas de Nutrición: se espera ≈ −0,2 kg/semana; si la media cae más de 0,5 kg/semana de forma sostenida, se revisa el déficit. Las ventanas son de 7 días hasta hoy y no cambian con el selector de periodo. El W/kg «estimado» usa la media de 7 días; el del registro, el peso del test. El peso de cálculo de Nutrición solo se cambia a mano.</p></div>';
 return h}
function nutHtml(M){
 const E=M.E;if(E.c==null)return'';
 if(E.m==null)return'<p class="hint">Sin media de 7 días fiable en Bienestar (n = '+E.n+'; hacen falta '+MINN+' pesos): el aviso del peso de cálculo no se evalúa.</p>';
 if(!E.av)return'<p class="hint">Media de 7 días (Bienestar): '+f1(E.m)+' kg (n = '+E.n+') · diferencia con el peso de cálculo: '+sg(E.diff,1)+' kg (aviso desde '+f1(UMB)+' kg).</p>';
 const pg=pGkg();let pr='';
 if(pg){const q=Math.max(2,pg);pr=' Con '+String(pg).replace('.',',')+' g/kg, la proteína del día pasa de '+Math.round(q*E.c)+' a '+Math.round(q*E.m)+' g; el CH y la grasa mínima se mueven igual.'}
 return'<div class="alert"><b>Revisar el peso de cálculo.</b> Media de 7 días (Bienestar): '+f1(E.m)+' kg (n = '+E.n+'). Peso de cálculo: '+fc(E.c)+' kg. Diferencia: '+sg(E.diff,1)+' kg (aviso desde '+f1(UMB)+' kg). Escribe '+f1(E.m)+' en el campo «kg» de arriba para que los g/kg sigan al peso real; los días automáticos se rehacen con el nuevo valor.'+pr+'</div>'}
function hoyHtml(M){
 const E=M.E;if(!E.av)return'';
 return'<b>Revisar el peso de cálculo</b><span>La media de 7 días es '+f1(E.m)+' kg y los g/kg de hoy usan '+fc(E.c)+' kg ('+sg(E.diff,1)+' kg).</span><button type="button" class="pe-go" data-pe-go>Ir a Parámetros</button>'}

/* ---------- estilos ---------- */
const CSS=[
 '#p5 #bien #pesoSeg .pe-av{margin:0 0 14px;padding:12px 14px;border-radius:18px;background:var(--warn,#FDECE4);color:var(--warnink,#7A3B28);font-size:.86rem;line-height:1.4}',
 '#p5 #bien #pesoSeg .pe-av b{display:block;margin-bottom:2px;font-weight:600}',
 '#p5 #bien #pesoSeg .pe-sec{margin:14px 0 8px;font-size:.78rem;font-weight:600;color:var(--mute)}',
 '#p5 #bien #pesoSeg .pe-sh{width:30px;height:30px;border-radius:10px;display:inline-grid;place-items:center;background:var(--soft);color:var(--ink);font-size:.74rem;font-weight:600}',
 '#p5 #bien #pesoSeg .bw-r.low .pe-sh{opacity:.55}',
 '#p5 #bien #pesoSeg .bw-k3+.bw-k3{margin-top:-6px}',
 '#p5 #bien #pesoSeg .pe-tb{width:100%;border-collapse:collapse;font-size:.84rem}',
 '#p5 #bien #pesoSeg .pe-tb th{padding:4px 0 6px;text-align:left;font-size:.74rem;font-weight:500;color:var(--mute)}',
 '#p5 #bien #pesoSeg .pe-tb td{padding:7px 0;border-top:1px solid var(--sk-line,var(--line));font-variant-numeric:tabular-nums}',
 '#p5 #bien #pesoSeg .pe-tb .n,#p5 #bien #pesoSeg .pe-tb th.n{text-align:right}',
 '#p5 #bien #pesoSeg .pe-go,#p10 #pesoHoy .pe-go{min-height:44px;margin-top:8px;padding:0 16px;border:1px solid currentColor;border-radius:99px;background:none;color:inherit;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer}',
 '#p10 #pesoHoy{display:block;margin:0 0 14px;padding:14px 16px;border-radius:20px;background:var(--warn,#FDECE4);color:var(--warnink,#7A3B28);font-size:.88rem;line-height:1.4}',
 '#p10 #pesoHoy b{display:block;margin-bottom:2px;font-weight:600}',
 '#alerts [data-pe-go]{cursor:pointer}'
].join('\n');
function css(){if($('pesoCss'))return;const s=document.createElement('style');s.id='pesoCss';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- pintado ---------- */
function viewTend(){try{return(window.AFFBIEN&&AFFBIEN.vista&&AFFBIEN.vista())||'tend'}catch(e){return'tend'}}
function paintCard(M){
 const root=$('bien');if(!root||!root.querySelector('.bw-done'))return;
 const html=cardHtml(M),sig=hash(html);let c=root.querySelector(':scope>#pesoSeg');
 if(!c||c.dataset.sig!==sig){
  const t=document.createElement('div');t.innerHTML=html;const n=t.firstElementChild;if(!n)return;n.dataset.sig=sig;
  if(c)c.replaceWith(n);
  else{
   const fa=root.querySelector(':scope>[data-bw-fa]'),notes=[...root.children].filter(x=>x.tagName==='P'&&x.classList.contains('note')&&x.dataset.bw==='tend'),ref=fa||notes[notes.length-1];
   if(ref)ref.insertAdjacentElement('beforebegin',n);else root.appendChild(n)}
  c=n}
 c.classList.toggle('bw-off',viewTend()!=='tend')}
function shadow(){const h=$('nutri');return(h&&h.shadowRoot)||null}
function paintNut(M){
 const sr=shadow();if(!sr)return;
 let el=sr.getElementById('pesoAviso');
 if(!el){const pe=sr.getElementById('peso');if(!pe)return;const meta=pe.closest('.meta')||pe.parentNode;
  el=document.createElement('div');el.id='pesoAviso';meta.parentNode.insertBefore(el,meta.nextSibling)}
 const html=nutHtml(M);if(el.dataset.sig!==hash(html)){el.innerHTML=html;el.dataset.sig=hash(html)}}
function paintHoy(M){
 const host=$('nutri'),ref=$('nuhoy');if(!host||!ref||ref.parentNode!==host)return;
 let el=$('pesoHoy');const html=hoyHtml(M);
 if(!html){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='pesoHoy';el.setAttribute('slot','nv-hoy');el.setAttribute('role','status');host.insertBefore(el,ref.nextSibling)}
 if(el.dataset.sig!==hash(html)){el.innerHTML=html;el.dataset.sig=hash(html)}}

/* ---------- campana ---------- */
function hookBell(){try{
 if(window.__peBellHook||typeof window.alerts!=='function')return false;
 window.__peBellHook=true;const o=window.alerts;
 window.alerts=function(){const A=o.apply(this,arguments);try{const E=estado();if(E.av)A.push(bellText(E))}catch(e){console.error('aff-peso',e)}return A};
 return true}catch(e){return false}}
function refreshBell(){try{if(typeof window.bell==='function'&&window.BELL&&window.BELL.open!==null)window.bell()}catch(e){}}
function decoBell(){
 const p=$('alerts');if(!p)return;
 [].forEach.call(p.querySelectorAll('p'),q=>{
  if(q.hasAttribute('data-pe-go')||!/^Peso de cálculo:/.test(q.textContent))return;
  q.setAttribute('data-pe-go','1');q.setAttribute('role','button');q.tabIndex=0;
  q.insertAdjacentHTML('beforeend','<span class="mono" style="display:block;color:var(--acc);font-size:.7rem;margin-top:3px">Ir a Nutrición › Peso de cálculo ›</span>')})}

/* ---------- navegación ---------- */
function ir(){
 try{if(window.AFFNAV&&typeof AFFNAV.go==='function')AFFNAV.go(10,'param');else if(typeof window.tab==='function')window.tab(10)}catch(e){console.error('aff-peso',e)}
 setTimeout(()=>{try{
  const sr=shadow(),pe=sr&&sr.getElementById('peso');if(!pe)return;
  const w=pe.closest('.meta')||pe,o=w.style.boxShadow,t=w.style.transition;
  w.style.scrollMarginTop='96px';w.scrollIntoView({behavior:'smooth',block:'center'});
  w.style.transition='box-shadow .3s';w.style.boxShadow='0 0 0 3px var(--coral,#F08CB4)';
  setTimeout(()=>{w.style.boxShadow=o;w.style.transition=t},2400)}catch(e){}},260)}

/* ---------- ciclo ---------- */
let LAST=null,bellSig='',tm=0;
function update(){
 const M=modelo();LAST=M;
 try{paintCard(M)}catch(e){console.error('aff-peso (tarjeta)',e)}
 try{paintNut(M)}catch(e){console.error('aff-peso (Nutrición)',e)}
 try{paintHoy(M)}catch(e){console.error('aff-peso (Hoy)',e)}
 const sig=M.E.av?'1|'+M.E.m+'|'+M.E.c:'0';
 if(sig!==bellSig){bellSig=sig;refreshBell()}
 return M}
function sched(ms){clearTimeout(tm);tm=setTimeout(()=>{try{update()}catch(e){console.error('aff-peso',e)}},ms==null?60:ms)}
function init(){
 css();hookBell();
 const mo=!!window.MutationObserver,b=$('bien'),al=$('alerts'),sr=shadow();
 if(mo&&b)new MutationObserver(()=>sched(40)).observe(b,{childList:true});
 if(mo&&al)new MutationObserver(decoBell).observe(al,{childList:true});
 if(sr)sr.addEventListener('change',e=>{if(e.target&&e.target.id==='peso')sched(30)});
 document.addEventListener('aff-datos',()=>sched(80));
 document.addEventListener('aff-view',()=>sched(0));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sched(0)});
 document.addEventListener('click',e=>{const g=e.target&&e.target.closest&&e.target.closest('[data-pe-go]');if(g)ir()});
 document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target&&e.target.closest&&e.target.closest('[data-pe-go]');if(g&&g.tagName!=='BUTTON'){e.preventDefault();ir()}});
 decoBell();update()}
window.AFFPESO={modelo:modelo,estado:estado,update:update,ir:ir,version:142};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
}catch(e){try{console.error('aff-peso (aff-peso.js)',e)}catch(x){}}})();
