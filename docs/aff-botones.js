/* AFF · aff-botones.js (v271, M24 entrega 1) — botones tipo icono. Solo aspecto.
   Cuatro tipos: A redondo (ib-red), B principal (ib-p), C menor (ib-c) y D, que no se toca.
   No cambia id, data-…, clases ni el texto de ningún botón (salvo los nombres acortados de CORTOS): añade un icono y envuelve el nombre en <span data-ib>.
   Si un módulo reescribe el texto («Toca otra vez», «Guardar cambios»), se vuelve a poner el icono solo (MutationObserver).
   Alcance de esta entrega: Nutrición. Para desactivarlo, quitar esta línea y la de aff-botones.css en index.html.
   API: AFFIB {version, ico(n), red(attrs,icono,texto,color,clase), poner(raiz)} */
(function(){try{
if(window.AFFIB)return;
const ICO={mas:'<path d="M12 5v14M5 12h14"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M6 6l12 12M18 6 6 18"/>',
 fuera:'<path d="M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21V3c-2.2 1-3.5 3.5-3.5 7v3H17"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 ed:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5"/>',
 baja:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',sube:'<path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
 undo:'<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',ciclo:'<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5"/>',
 save:'<path d="M6 4h12v16l-6-4-6 4z"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7.5h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
 txt:'<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>',play:'<path d="M8 5l11 7-11 7z"/>',ajus:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 ver:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'};
const NS='http://www.w3.org/2000/svg';
const ico=n=>'<svg class="ib-s" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+ICO[n]+'</svg>';
const red=(attrs,i,t,c,cl)=>'<button type="button" class="ib-red ib-'+c+(cl?' '+cl:'')+'" '+attrs+'><i class="ib-i">'+ico(i)+'</i><span data-ib>'+t+'</span></button>';

/* nombres acortados (se listan en el LEEME) */
const CORTOS={'Exportar alimentos':'Exportar','Importar alimentos':'Importar','Añadir alimento|#fok':'Añadir'};

/* reglas: [selector, tipo, icono o función(texto), color, extra]. Icono null = se conserva el que ya tiene. La primera que encaja manda. */
const por=(L,def)=>t=>{for(const[r,i]of L)if(r.test(t))return i;return def};
const DOC=[
 /* comidas: tarjetas de Nutrición › Hoy */
 ['#p10 .u-ib[data-act="ed"]','c','ed','','Editar'],['#p10 .u-ib[data-act="fuera"]','c','ed','','Editar'],['#p10 .u-ib[data-act="rm"]','c','bin','r','Borrar'],
 ['#p10 .u-ib[data-act="sv"]','c','ok','','Guardar'],['#p10 .u-ib[data-act="ce"]','c','no','','Cancelar'],
 ['#p10 .nh-btn[data-cz="c"]','p','ok'],['#p10 .nh-btn[data-cz="a"]','p','undo'],['#p10 .nh-btn[data-nh="sv"]','p','ok'],
 ['#p10 .nh-btn[data-nh="ce"]','c','no'],['#p10 .nh-btn[data-nh="auto"],#p10 .nh-btn[data-nh="regen"]','c','undo'],
 ['#p10 .nh-btn[data-nh="susp"]','c','no'],['#p10 .nh-btn[data-nh="kj"],#p10 .nh-pill','c','ed'],['#p10 .nh-bn .nh-btn','c','ajus'],
 /* hoja de añadir */
 ['#cpSheet .cps-done','p','ok'],['#cpSheet .cps-ok','p','mas'],['#cpSheet .u-ib[data-act="ss"]','c','ok','','Guardar'],
 ['#cpSheet .cps-se .u-ib:not([data-act="ss"])','c','bin','r','Borrar'],
 /* comida fuera */
 ['#afFuera .fu-hd .fu-b','c','no'],['#afFuera .fu-b[data-f="save"]','p','ok'],['#afFuera .fu-b[data-f="ok"]','c','ok'],['#afFuera .fu-b[data-f="oil"]','p','mas'],
 ['#afFuera .fu-lk','c','undo'],
 /* avisos de Hoy */
 ['#afDef .af-b.p,#afIng .ai-b.p','p','ok'],['#afIng .ai-b[data-ai="no"]','c','no'],
 ['#afDef .af-b','c',por([[/deshacer/i,'undo'],[/cambiar/i,'ed']],'no')],
 /* historial */
 ['#nuHist .hs-bt[data-hs="hoy"]','p','ed'],['#nuHist .hs-bt[data-hs="si"]','p','ok'],['#nuHist .hs-bt[data-hs="no"],#nuHist .hs-lk','c','no'],
 /* avituallamiento */
 ['#p1 .u-b[data-a="lt"],#p1 .u-b[data-a="nl"]','p','txt'],['#p1 .u-add[data-a="go"]','p','calc'],['#p1 .u-b[data-a="ad"]','p',null],
 ['#p1 .u-b[data-ap="go"]','p','sube'],['#p1 .u-b[data-copy]','p',null],['#p1 .u-b[data-cs="save"]','p','save'],['#p1 .u-b[data-cs="clear"]','c','undo'],
 ['#p1 .u-add[data-xa="add"]','p','mas'],['#p1 label.u-b','p',null],
 ['#p1 .u-xrow button','c',por([[/borrar|eliminar|quitar|^×|^✕/i,'bin']],'ed')],
 ['#p1 .avr-sv .avr-b[data-cs^="del"]','c','bin','r'],
 ['#p1 .avr-b[data-sr="top"]','c','ciclo'],['#p1 .avr-b[data-r="all"]','d'],
 ['#p1 .u-ib[data-a="rm"],#p1 .u-ib[data-xa="rm"]','c',null,'r','Borrar'],['#pesoHoy .pe-go','c','ajus'],
 /* sudoración */
 ['#p1 .sud-b[data-sud="guardar"],#p10 .sud-b[data-sud="guardar"]','p','save'],['#p1 .sud-b.p,#p10 .sud-b.p','p','ok'],
 ['#p1 .sud-b,#p10 .sud-b','c',por([[/volver/i,'undo'],[/borrar/i,'bin'],[/ver/i,'ver'],[/correct/i,'ok'],[/tope|subir/i,'mas']],'ok')],
 /* Alimentos */
 ['#fok','p',por([[/guardar/i,'ok']],'mas')],['#fcx','c','no'],['#fods [data-a="export"]','red','baja','a'],['#fods [data-a="import"]','red','sube','a'],
 ['#fods .nu-star','c',null,'','Favorito'],['#fods button.x[data-a="ed"]','c','ed','','Editar'],['#fods button.x[data-a="dl"]','c','bin','r','Borrar']
];
const SOMBRA=[
 ['#ajx .aj-b[data-aj="hasta"]','p','ok'],['#ajx .aj-b[data-aj="sinf"]','c','no'],
 ['.gs-b.p','p',por([[/empezar/i,'play']],'ok')],['.gs-b','c',por([[/dejar/i,'no'],[/volver/i,'undo'],[/cancel/i,'no'],[/excluir|quitar/i,'no'],[/incluir/i,'mas']],'ok')],
 ['#regen','c','ciclo'],['#reset,#parReset,#finAuto,#finRe,[data-etr]','c','undo'],['#copy,#sumBtn','c','copy'],['#saveDay','p','save'],['#weekSum','c','txt'],
 ['#rpGo','p','baja'],['#imRev','c','ver'],['#imCl','c','no'],['#imGo','p','ok'],['label.fb','c','sube'],['#progUp','p','ok'],['[data-eto]','c','ver']
];

const CSS_ID='ibCss';
function poner(b,r){
 const[, tipo,icono,color,nombre]=r;
 if(tipo==='d')return;
 if(b.querySelector(':scope>[data-ib]'))return;
 const inp=b.querySelector(':scope>input'),viejo=b.querySelector(':scope>svg:not(.ib-s),:scope>i svg,:scope>span>svg');
 const crudo=b.textContent.replace(/\s+/g,' ').trim();
 let t=nombre&&(tipo==='c')?(/toca|confirm|pulsa/i.test(crudo)?crudo:nombre):crudo;
 t=CORTOS[t+'|#'+b.id]||CORTOS[t]||t;
 t=t.replace(/^[+‹]\s*/,'');
 const n=typeof icono==='function'?icono(crudo):icono;
 let s;
 if(n){const d=document.createElement('div');d.innerHTML=ico(n);s=d.firstChild}
 else if(viejo){s=viejo;s.classList.add('ib-s')}
 const sp=document.createElement('span');sp.setAttribute('data-ib','');sp.textContent=t;
 if(!b.getAttribute('aria-label')&&!t)return;
 while(b.firstChild)b.removeChild(b.firstChild);
 if(tipo==='red'){const i=document.createElement('i');i.className='ib-i';if(s)i.appendChild(s);b.appendChild(i);b.classList.add('ib-red','ib-'+color)}
 else{if(s)b.appendChild(s);b.classList.add(tipo==='p'?'ib-p':'ib-c');if(color)b.classList.add('ib-'+color)}
 b.appendChild(sp);if(inp)b.appendChild(inp);
}
function pasa(root,reglas){
 for(const r of reglas){const L=root.querySelectorAll(r[0]);for(let i=0;i<L.length;i++){const b=L[i];if(b.__ib&&b.__ib!==r[0])continue;b.__ib=r[0];try{poner(b,r)}catch(e){console.error('AFFIB',r[0],e)}}}
 /* desplegables de Nutrición: la misma flecha en todos (si ya dibujan la suya, se deja) */
 const S=root===document?'#p1 summary,#p10 summary,#fods summary,#nuHist summary,#cpSheet summary,#afFuera summary':'summary';
 const P=root.querySelectorAll(S);for(let i=0;i<P.length;i++){const m=P[i];if(!m.classList.contains('ib-sm')&&!m.querySelector('svg'))m.classList.add('ib-sm')}
 /* Exportar e Importar de Alimentos: su contenedor pasa a fila de redondos */
 const x=root.querySelector('#fods [data-a="export"]');if(x&&!x.parentNode.classList.contains('ib-bot'))x.parentNode.classList.add('ib-bot');
}
function vigila(root,reglas){
 pasa(root,reglas);
 new MutationObserver(()=>pasa(root,reglas)).observe(root===document?document.body:root,{childList:true,subtree:true,characterData:true});
}
window.AFFIB={version:'v271',ico:ico,red:red,poner:()=>pasa(document,DOC)};
/* se carga pronto (los módulos usan AFFIB.red al pintar); la vigilancia empieza cuando la página está montada */
function arranca(){try{
 vigila(document,DOC);
 const h=document.getElementById('nutri');
 if(h&&h.shadowRoot){const sr=h.shadowRoot,l=document.createElement('link');l.rel='stylesheet';l.href='aff-botones.css?v=271';l.id=CSS_ID;sr.appendChild(l);vigila(sr,SOMBRA)}
}catch(e){console.error('AFFIB (aff-botones.js)',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arranca);else arranca();
}catch(e){console.error('AFFIB (aff-botones.js)',e)}})();
