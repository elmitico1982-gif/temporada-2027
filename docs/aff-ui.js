/* AFF · UI común (v96, ajuste 1.11; v96 = fase 1.14a)
   Iconos SVG de trazo y piezas de HTML compartidas por todos los paneles. Los estilos están en aff-ui.css y, desde v96, en aff-skin-b.css (piel del diseño B).
   - v96 (1.14a): css() e inject() enlazan también aff-skin-b.css. Un shadow DOM no hereda las hojas de la página, así que Nutrición necesita las dos.
     Único cambio de JS de la fase; aff-ui.css sigue en v95 y no se toca.
   - AFFUI.ic(nombre,tamaño,relleno)  icono SVG (hereda el color del texto).
   - AFFUI.css()                      asegura que aff-ui.css y aff-skin-b.css estén enlazados en el documento.
   - AFFUI.inject(shadowRoot)         añade aff-ui.css y aff-skin-b.css dentro de un shadow DOM (Nutrición).
   - AFFUI.glyph(nombre)              icono SVG en línea para sustituir un emoji (ok, warn, no, trash, lock, unlock).
   - AFFUI.skin(raíz)                 sustituye emojis por iconos y abrevia «Intraentreno» a «Intra» solo a la vista (el texto real no cambia). Raíz: elemento o shadowRoot.
   - AFFUI.watch(raíz[,{text:false}])  aplica skin ahora (con text:false solo cambia botones ✕ × ↑ ↓ ‹ ›, sin recorrer el texto) y cada vez que cambie el contenido de la raíz.
   - AFFUI.mac(clase,etiqueta,consumido,plan,hayRegistro)   barra de un macro. Consumido en el color del macro; plan siempre en gris.
   - AFFUI.mac3(plan,efectivo,registrada,hora)               línea «CH · P · G» de una comida. Cada macro es un bloque que no se parte: la línea salta de renglón, nunca se recorta.
   Se carga antes que el resto de módulos (después de aff-base.js). Si falta, los módulos que lo usan no hacen nada. */
(function(){try{
if(window.AFFUI)return;
const V='95',VB='114';
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const IC={
 plus:'<path d="M12 5v14M5 12h14"/>',
 pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
 trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
 check:'<path d="M5 12l5 5L20 7"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',
 left:'<path d="M15 6l-6 6 6 6"/>',
 right:'<path d="M9 6l6 6-6 6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
 up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
 down:'<path d="M12 5v14M5 12l7 7 7-7"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 unlock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
 warn:'<path d="M12 3l10 18H2Z"/><path d="M12 10v5M12 18v.01"/>',
 ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
 no:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'};
const ic=(n,s,fill)=>'<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const HREF='aff-ui.css?v='+V,HREFB='aff-skin-b.css?v='+VB;
function css(){
 if(!document.querySelector('link[href^="aff-ui.css"]')){
  const l=document.createElement('link');l.rel='stylesheet';l.href=HREF;document.head.appendChild(l)}
 if(!document.querySelector('link[href^="aff-skin-b.css"]')){
  const b=document.createElement('link');b.rel='stylesheet';b.href=HREFB;document.head.appendChild(b)}}
function inject(root){
 try{if(!root||root.querySelector('link[data-aff-ui]'))return;
  const l=document.createElement('link');l.rel='stylesheet';l.href=HREF;l.setAttribute('data-aff-ui','1');root.appendChild(l);
  const b=document.createElement('link');b.rel='stylesheet';b.href=HREFB;b.setAttribute('data-aff-ui','1');root.appendChild(b)}catch(e){}}
function mac(cl,lab,v,o,has){
 if(!has)return'<div class="u-mc"><div class="mh"><span class="'+cl+'">'+lab+'</span><span class="mono">'+nf(o)+' g</span><em>plan</em></div><div class="u-pb thin '+cl+'"><i style="width:0"></i></div></div>';
 const p=o>0?Math.round(v/o*100):0;
 return'<div class="u-mc"><div class="mh"><span class="'+cl+'">'+lab+'</span><span class="mono"><b class="'+cl+'">'+nf(v)+'</b> / '+nf(o)+' g</span><em>'+p+' %</em></div><div class="u-pb thin '+cl+'"><i style="width:'+Math.min(100,p)+'%"></i></div></div>'}
function mac3(m,e,on,hora){
 const h=hora?'<span class="nw">'+esc(hora)+'</span> · ':'';
 const part=(k,l,c)=>on
  ?'<span class="nw">'+l+' <b class="'+c+'">'+e[k]+'</b><i>/'+m[k]+'</i></span>'
  :'<span class="nw">'+l+' '+m[k]+'</span>';
 return h+(on?'':'<span class="nw">plan</span> · ')+part('ch','CH','u-ch')+' · '+part('p','P','u-p')+' · '+part('g','G','u-g')}

/* ---------- emojis → iconos y nombres cortos (solo a la vista) ---------- */
const GL={'🗑':['trash',''],'✅':['ok','ok'],'⚠':['warn','warn'],'❌':['no','no'],'🔒':['lock',''],'🔓':['unlock',''],'🖊':['pen',''],'✏':['pen','']};
const EMO=/(🗑️?|✅|⚠️?|❌|🔒|🔓|🖊️?|✏️?)/g,QUICK=/[🗑✅⚠❌🔒🔓🖊✏]|Intraentreno/;
function glyph(n,c){return '<svg class="u-gl'+(c?' '+c:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>'}
const BTN={'↑':'up','↓':'down','✕':'x','×':'x','‹':'left','›':'right'};
function skin(root,o){
 if(!root)return;
 const doc=root.ownerDocument||document,T=[],W=o&&o.text===false?null:doc.createTreeWalker(root,4,null);
 let n;while(W&&(n=W.nextNode())){if(QUICK.test(n.nodeValue)){const p=n.parentNode;if(p&&!/^(TEXTAREA|OPTION|SCRIPT|STYLE|SELECT)$/.test(p.nodeName)&&!(p.classList&&p.classList.contains('u-abbr')))T.push(n)}}
 T.forEach(t=>{
  const p=t.parentNode;if(!p)return;let v=t.nodeValue;
  /* «Intraentreno» → «Intra» solo a la vista: el texto sigue siendo el mismo (otros módulos lo leen) */
  if(/Intraentreno/.test(v)&&p.closest&&p.closest('.nm,.hint')){
   const i=v.indexOf('Intraentreno'),f=doc.createDocumentFragment(),sp=doc.createElement('span');
   if(i>0)f.appendChild(doc.createTextNode(v.slice(0,i)));
   sp.className='u-abbr';sp.setAttribute('data-s','Intra');sp.textContent='Intraentreno';f.appendChild(sp);
   const r=v.slice(i+12);if(r)f.appendChild(doc.createTextNode(r));
   p.replaceChild(f,t);return}
  if(!EMO.test(v)){EMO.lastIndex=0;return}EMO.lastIndex=0;
  const f=doc.createDocumentFragment();let last=0,m;
  while((m=EMO.exec(v))){if(m.index>last)f.appendChild(doc.createTextNode(v.slice(last,m.index)));
   const g=GL[m[1].replace(/️/g,'')];
   const w=doc.createElement('span');w.innerHTML=glyph(g[0],g[1]);f.appendChild(w.firstChild);last=m.index+m[0].length}
  EMO.lastIndex=0;
  if(last<v.length)f.appendChild(doc.createTextNode(v.slice(last)));
  p.replaceChild(f,t)});
 let nb=0;[].forEach.call(root.querySelectorAll('button'),b=>{const k=BTN[b.textContent.trim()];if(k&&!b.querySelector('svg')){b.innerHTML=ic(k,16);nb++}});return T.length+nb}
function pass(root,o){let k=0;while(skin(root,o)&&k++<4);}
function watch(root,o){
 if(!root)return;let q=0;const O={childList:true,subtree:true,characterData:true},mo=new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;mo.disconnect();try{pass(root,o)}catch(e){console.error('AFFUI.skin',e)}mo.observe(root,O)})});
 try{pass(root,o)}catch(e){console.error('AFFUI.skin',e)}mo.observe(root,O)}
window.AFFUI={version:'v96',IC,ic,glyph,css,inject,skin,watch,mac,mac3,esc,nf};
css();
}catch(e){console.error('AFFUI (aff-ui.js)',e)}})();
