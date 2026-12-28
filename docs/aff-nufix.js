/* AFF · aff-nufix.js (v128) — ajustes de Nutrición desde fuera (no edita aff-nutri.js, aff-nutricion.js ni aff-alimentos.js)
   1) «Nutrición de hoy» (#nuhoy, que dibuja aff-nutri.js): el anillo de un solo color pasa a ser el mismo anillo tricolor de Inicio.
      Cada macro ocupa un arco proporcional a su aporte a las kcal del plan (CH y P × 4, G × 9) y se rellena según lo registrado de ese macro.
      Los datos se leen del propio HTML que ya dibujó aff-nutri.js (kcal y g registrados / plan), así no se duplica el cálculo.
   2) Alimentos (#flist): la lista enseña como máximo 20 alimentos y, a partir de ahí, desplaza dentro de su caja (la altura se mide con las filas visibles,
      de modo que el filtro y el buscador de aff-nutri.js siguen funcionando).
   Si algo falta (no hay #nuhoy o #flist) esa parte no hace nada. API: AFFNUFIX {version, ring(), cap()} */
(function(){try{
if(window.AFFNUFIX)return;
const $=id=>document.getElementById(id);
const LIM=20;
const COL={ch:'#4DBF8C',p:'#F08CB4',g:'#F2C94C'};
const MUL={ch:4,p:4,g:9};
const NAME={ch:'CH',p:'Proteína',g:'Grasa'};
const num=s=>{const v=parseFloat(String(s==null?'':s).replace(/\./g,'').replace(',','.'));return isNaN(v)?0:v};
const nf=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

/* ---------- 1 · anillo tricolor en «Nutrición de hoy» ---------- */
const hoy=$('nuhoy');
function read(){
 const lis=hoy.querySelectorAll('.nh-m li'),big=hoy.querySelector('.u-big');
 if(lis.length<3||!big)return null;
 const bb=big.querySelector('b'),sp=big.querySelector('span');if(!bb||!sp)return null;
 const m=(sp.textContent.match(/de\s+([\d.,]+)/)||[])[1];
 const d={k:{x:num(bb.textContent),t:num(m)},m:{}};
 const ks=['ch','p','g'];
 for(let i=0;i<3;i++){
  const b=lis[i].querySelector('b'),sm=b&&b.querySelector('small');if(!b||!sm)return null;
  const xt=b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:'';
  d.m[ks[i]]={x:num(xt),t:num(sm.textContent.replace('/','').replace(/g\s*$/,''))}}
 return d}
/* porcentajes enteros que suman 100 (mayor resto) */
function shares(d){
 const ks=['ch','p','g'],kc=ks.map(k=>d.m[k].t*MUL[k]),T=kc.reduce((a,b)=>a+b,0);
 if(T<=0)return{kc,T:0,pc:[0,0,0]};
 const raw=kc.map(v=>v/T*100),pc=raw.map(Math.floor);let left=100-pc.reduce((a,b)=>a+b,0);
 raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0){pc[i]++;left--}});
 return{kc,T,pc}}
function svg(d,sh){
 const R=42,C=2*Math.PI*R,SW=10,GAP=4,ks=['ch','p','g'];
 const arc=(len,start,col,op)=>'<circle cx="48" cy="48" r="'+R+'" fill="none" stroke="'+col+'" stroke-width="'+SW+'" stroke-linecap="round" stroke-dasharray="'+Math.max(.01,len).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-start).toFixed(2)+'"'+(op<1?' opacity="'+op+'"':'')+' transform="rotate(-90 48 48)"/>';
 let s='';
 if(sh.T>0){let pos=0;ks.forEach((k,i)=>{
  const seg=sh.kc[i]/sh.T*C;if(seg<=0)return;
  const vis=seg-GAP-SW,st=pos+GAP/2+SW/2,t=d.m[k].t,f=t>0?Math.min(1,d.m[k].x/t):0;
  if(vis>0){s+=arc(vis,st,COL[k],.28);if(f>0)s+=arc(vis*f,st,COL[k],1)}
  pos+=seg})}
 else s='<circle cx="48" cy="48" r="'+R+'" fill="none" stroke="#EEECF4" stroke-width="'+SW+'"/>';
 return '<svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">'+s+'</svg>'}
function html(d){
 const sh=shares(d),ks=['ch','p','g'];
 const lab='Registrado '+nf(d.k.x)+' de '+nf(d.k.t)+' kcal. Aporte al plan: CH '+sh.pc[0]+' %, proteína '+sh.pc[1]+' %, grasa '+sh.pc[2]+' %.';
 return '<div class="ng-b"><div class="ng-ring" role="img" aria-label="'+lab+'">'+svg(d,sh)
  +'<div class="ng-c"><b>'+nf(d.k.x)+'</b><small>de '+nf(d.k.t)+' kcal</small></div></div>'
  +'<ul class="ng-m">'+ks.map((k,i)=>'<li class="ng-'+k+'"><i style="background:'+COL[k]+'" aria-hidden="true"></i><span class="ng-n">'+NAME[k]+'</span><em>'+sh.pc[i]+' %</em><b>'+nf(d.m[k].x)+'<small>/'+nf(d.m[k].t)+' g</small></b></li>').join('')+'</ul></div>'}
function ring(){
 if(!hoy)return false;
 const b=hoy.querySelector('.nh-b');if(!b)return false;   /* ya cambiado, o aún sin pintar */
 const d=read();if(!d)return false;
 b.outerHTML=html(d);return true}
if(hoy){
 if(window.MutationObserver)new MutationObserver(()=>{try{ring()}catch(e){console.error('AFFNUFIX anillo',e)}}).observe(hoy,{childList:true});
 try{ring()}catch(e){console.error('AFFNUFIX anillo',e)}}

/* ---------- 2 · Alimentos: tope de 20 filas visibles y scroll ---------- */
const fods=$('fods');let raf=0;
function cap(){
 const L=$('flist');if(!L)return;
 const rows=[].filter.call(L.children,r=>r.classList&&r.classList.contains('fr')&&r.offsetParent!==null);
 if(rows.length<=LIM){L.style.removeProperty('--ng-mh');return}
 const h=rows[LIM].offsetTop-rows[0].offsetTop;
 if(h>0)L.style.setProperty('--ng-mh',Math.round(h)+'px')}
/* «Por 100 g · CH … · P … · G …» pasa a «100 g · CH …» (sin «Por»): la fila cabe en dos líneas; la unidad (100 g o ud.) sigue visible */
function deco(){
 [].forEach.call(fods.querySelectorAll('.fr .fs'),s=>{
  if(s.dataset.ng)return;const t=s.firstChild;if(!t||t.nodeType!==3)return;
  const m=/^\s*Por\s+(unidad|100\s*g)\s*\u00b7\s*/.exec(t.nodeValue);if(!m)return;
  t.nodeValue=t.nodeValue.slice(m[0].length);s.dataset.u=m[1]==='unidad'?'ud.':'100 g';s.dataset.ng='1'})}
function schedCap(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{deco();cap()}catch(e){console.error('AFFNUFIX lista',e)}})}
if(fods){
 if(window.MutationObserver)new MutationObserver(schedCap).observe(fods,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 if(window.ResizeObserver)new ResizeObserver(schedCap).observe(fods);
 document.addEventListener('aff-view',()=>setTimeout(schedCap,60));
 window.addEventListener('resize',schedCap);
 schedCap()}

window.AFFNUFIX={version:'v128',ring:ring,cap:cap};
}catch(e){console.error('AFFNUFIX (aff-nufix.js)',e)}})();
