/* AFF · aff-chequeo.js (v207) · A2 «Chequeo al levantarse»
   Tres respuestas en Inicio: piernas, molestias (con zona) y síntomas de enfermedad.
   - Piernas y molestias SOLO se guardan. Los síntomas cambian el título, el subtítulo y el color del estado de Inicio y enseñan un aviso.
     No cambia el plan, ni el cálculo de Preparación diaria (AFFPREP), ni se escribe nada en Intervals. No es un diagnóstico.
   - Datos: localStorage «aff-chequeo-v1» = {v:1, desde?, d:{'AAAA-MM-DD':{p:'f'|'n'|'p', mo:'no'|'si', z:[{z,l:'I'|'D'|'',g:1|2}], s:0|1|2, h:'HH:MM', t:ms}}}
     Un campo que falta = sin dato. Entra en la copia completa (aff-claves.js, por el prefijo «aff-»), en la sincronización (aff-sync.js, unión por fecha),
     en Exportar/Importar .md (aff-extras.js) y en el cierre de temporada (aff-cierre.js, 56 días).
   - Se pregunta desde las 4:00; si ayer fue turno de noche, desde las 11:00. Antes se puede abrir a mano.
   - Historial: Bienestar › Hoy › «Chequeos» (lo pliega aff-bien-hoy.js).
   API: window.AFFCHK = { version, key, get(fecha), sintomas(fecha) → 0|1|2|null, rango(desde,hasta), ajusta(E,S,td), arriba(S,td), debajo(S,td,hecho), historial() }
   Marcha atrás: quitar sus líneas (js y css) de index.html y sw.js; Inicio funciona sin él. */
(function(){try{
if(window.AFFCHK)return;
const KEY='aff-chequeo-v1',DESDE=4,DESDE_NOCHE=11,DAY=864e5;
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const add=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dm=s=>(+s.slice(8))+' '+MES[+s.slice(5,7)-1];

/* ---------- datos ---------- */
function data(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.d&&typeof o.d==='object')return o}catch(e){}return{v:1,d:{}}}
const get=f=>data().d[f]||null;
const sintomas=f=>{const r=get(f);return r&&r.s!=null?r.s:null};
const rango=(a,b)=>{const d=data().d;return Object.keys(d).filter(k=>k>=a&&k<=b).sort().map(k=>Object.assign({fecha:k},d[k]))};
const UI={open:null,vista:'F',err:'',pag:0};
function guardar(f,cambio){
 const o=data(),r=Object.assign({},o.d[f]);cambio(r);
 const n=new Date();r.h=n.getHours()+':'+p2(n.getMinutes());r.t=Date.now();o.d[f]=r;
 try{localStorage.setItem(KEY,JSON.stringify(o));UI.err=''}catch(e){UI.err='No se ha podido guardar (almacenamiento lleno o bloqueado).'}
 return r}
const completo=r=>!!(r&&r.p&&r.s!=null&&(r.mo==='no'||(r.mo==='si'&&r.z&&r.z.length&&r.z.every(x=>x.g))));
const algo=r=>!!(r&&(r.p||r.mo||r.s!=null));

/* ---------- zonas ---------- [id, nombre, género (m,f,mp) para el lado, x desde el centro, y] en el dibujo de Fuerza (458 de alto) */
const Z={cuello:['Cuello',''],hombro:['Hombro','m'],codo:['Codo','m'],muneca:['Muñeca o mano','f'],cadera:['Cadera o ingle','f'],sillin:['Zona de sillín',''],
 cuadriceps:['Cuádriceps','m'],rodilla:['Rodilla','f'],tobillo:['Tobillo o pie','m'],espalda:['Espalda alta',''],lumbar:['Lumbar',''],gluteo:['Glúteo','m'],
 isquios:['Isquios','mp'],gemelo:['Gemelo','m'],aquiles:['Aquiles','m'],otra:['Otra zona','']};
const MAPA={F:[['cuello',0,58],['hombro',46,90],['codo',57,165],['muneca',72,228],['cadera',28,204],['sillin',0,240],['cuadriceps',26,284],['rodilla',26,332],['tobillo',27,430]],
 B:[['cuello',0,56],['espalda',0,108],['hombro',48,90],['codo',57,165],['lumbar',0,180],['gluteo',27,232],['isquios',26,286],['gemelo',26,350],['aquiles',26,418]]};
const LADO={m:{I:'izquierdo',D:'derecho'},f:{I:'izquierda',D:'derecha'},mp:{I:'izquierdos',D:'derechos'}};
function nombre(x,corto){const d=Z[x.z]||[x.z,''];if(!x.l||!d[1])return d[0];return d[0]+' '+(corto?(x.l==='I'?'izq.':'dcha.'):LADO[d[1]][x.l])}
const GR={1:'leve',2:'me limita'},PI={f:'frescas',n:'normales',p:'pesadas'},SI={0:'sin síntomas',1:'síntomas leves',2:'síntomas importantes'};
const molTxt=(r,corto)=>r.mo==='no'?'sin molestias':r.mo==='si'?(r.z&&r.z.length?r.z.map((x,i)=>{const n=nombre(x,corto);return(i?n.toLowerCase():n)+(x.g?' ('+GR[x.g]+')':'')}).join(', '):'molestias sin zona'):'';

/* ---------- cuándo se pregunta ---------- */
function umbral(td){let n=false;try{n=!!window.AFFTURN&&AFFTURN.get(add(td,-1))==='N'}catch(e){}return n?DESDE_NOCHE:DESDE}
let tm=0;
function programar(h){clearTimeout(tm);const n=new Date(),x=new Date(n);x.setHours(h,0,5,0);if(x>n)tm=setTimeout(redibuja,x-n)}

/* ---------- estado de Inicio con síntomas ---------- */
const tipo=s=>{try{return window.AFFPREP?AFFPREP.tipoSesion(s):null}catch(e){return null}};
const esTest=s=>/\btest\b/i.test(s.name||'');
const pendientes=S=>(S||[]).filter(x=>!x.done);
function ajusta(E,S,td){
 if(!E)return E;const s=sintomas(td);if(!s)return E;
 const P=pendientes(S),bici=P.some(x=>x.kind==='bici'),fz=P.some(x=>x.kind==='fuerza'),o=Object.assign({},E,{sint:s,rev0:E.tit==='Revisa la sesión'||E.cls==='al'});
 if(s===2){o.tit='No entrenes: tienes síntomas';o.cls='al';o.falta='';o.sub=bici&&fz?'Descansa hoy: ni bici ni fuerza':'Descansa hoy';return o}
 const guia=bici&&fz?'Bici suave; fuerza, descartar o mover':fz?'Fuerza: descartar o mover':bici?'Si entrenas: corto, suave y sin series':'Hoy, sin intensidad';
 const fijo=E.tit==='Revisa la sesión'||E.tit==='Recuperación comprometida';
 if(!fijo)o.tit='Síntomas leves: hoy, suave';
 o.cls=E.cls==='al'?'al':'av';
 o.sub=fijo?(/compatible/i.test(E.sub)?'':E.sub+' · ')+'Además, síntomas leves: '+guia.charAt(0).toLowerCase()+guia.slice(1):guia;
 return o}

/* ---------- avisos ---------- */
const CONSULTA='Consulta a un médico si duran más de 7 días, empeoran o vuelven.';
const boton=P=>P.length?'<button type="button" class="pi-b p" data-ck="ver">Ver opciones</button>':'';
/* importantes: encima del estado */
function arriba(S,td){
 if(sintomas(td)!==2)return'';const P=pendientes(S);
 return'<section class="pi-ckw al" role="alert" aria-label="Aviso por síntomas importantes"><h3>Hoy no entrenes</h3><p>Has marcado síntomas importantes.'+(P.length>1?' Vale para las dos sesiones de hoy.':'')+'</p>'
  +'<p><b>Dolor en el pecho, ahogo, desmayo o palpitaciones:</b> consulta a un médico. Si es intenso o repentino, llama al <b>112</b>.</p><p>'+CONSULTA+'</p>'+boton(P)+'</section>'}
/* leves: junto al estado */
function leves(S,td){
 if(sintomas(td)!==1)return'';const P=pendientes(S),L=[];
 P.forEach(s=>{const t=tipo(s);
  if(s.kind==='fuerza')L.push('<b>Fuerza:</b> descártala o muévela a otro día.');
  else if(esTest(s))L.push('<b>Test:</b> no lo hagas hoy; muévelo.');
  else if(t==='calidad'||t==='tempo')L.push('<b>Bici:</b> sin series. Usa «Sustituir por Z2 suave» o descártala; «Menos tiempo» conserva las series.');
  else L.push('<b>Bici:</b> corta y suave. Puedes usar «Menos tiempo» o descartarla.')});
 if(!P.length)L.push('Hoy, sin intensidad.');
 const u=L.filter((x,i)=>L.indexOf(x)===i);
 return'<section class="pi-ckw av" role="status" aria-label="Aviso por síntomas leves">'+(P.length>1?'<p>Vale para las dos sesiones de hoy.</p>':'')+u.map(x=>'<p>'+x+'</p>').join('')+(P.length?'<p>Para si vas a más.</p>':'')+'<p>'+CONSULTA+'</p>'+boton(P)+'</section>'}

/* ---------- tarjeta ---------- */
const CHEV='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4L10 8L6 12"/></svg>';
const seg=(campo,ops,val,cls)=>'<div class="pi-ckseg'+(cls?' '+cls:'')+'" role="group" aria-labelledby="ck-'+campo+'">'+ops.map(o=>'<button type="button" data-ck="'+campo+'" data-v="'+o[0]+'" aria-pressed="'+(String(val)===String(o[0]))+'">'+o[1]+'</button>').join('')+'</div>';
function mapa(r){
 const v=UI.vista,H=420,k=H/458,W=Math.round(190*k),sel=r.z||[];
 let svg='';try{svg=window.AFFCUERPO?AFFCUERPO.svg('-',W):''}catch(e){}
 svg=svg.replace('viewBox="0 0 380 458"','viewBox="'+(v==='F'?0:190)+' 0 190 458"').replace(/width="\d+" height="\d+"/,'width="'+W+'" height="'+H+'"').replace(/role="img" aria-label="[^"]*"/,'aria-hidden="true"');
 let pts='';
 MAPA[v].forEach(([z,x,y])=>{(x?[-1,1]:[0]).forEach(sg=>{
  const l=!sg||!Z[z][1]?'':(v==='F'?(sg<0?'D':'I'):(sg<0?'I':'D')),on=sel.some(q=>q.z===z&&q.l===l);
  pts+='<button type="button" class="pi-ckz" style="left:'+Math.round((95+sg*x)*k-22)+'px;top:'+Math.round(y*k-22)+'px" data-ck="zona" data-z="'+z+'" data-l="'+l+'" aria-pressed="'+on+'" aria-label="'+esc(nombre({z,l}))+'"><i></i></button>'})});
 return seg('vista',[['F','Delante'],['B','Detrás']],v)
  +'<div class="pi-ckmap"><span>'+(v==='F'?'Dcha.':'Izq.')+'</span><div style="width:'+W+'px;height:'+H+'px">'+svg+pts+'</div><span>'+(v==='F'?'Izq.':'Dcha.')+'</span></div>'
  +'<p class="pi-note">Toca la zona. El lado se anota solo.</p>'
  +sel.map(q=>'<div class="pi-ckpk"><div><b>'+esc(nombre(q))+'</b><button type="button" class="pi-ckx" data-ck="quitar" data-z="'+q.z+'" data-l="'+q.l+'">Quitar</button></div><div class="pi-ckseg" role="group" aria-label="'+esc(nombre(q))+'">'
   +[1,2].map(g=>'<button type="button" data-ck="grado" data-z="'+q.z+'" data-l="'+q.l+'" data-v="'+g+'" aria-pressed="'+(q.g===g)+'">'+(g===1?'Leve':'Me limita')+'</button>').join('')+'</div></div>').join('')
  +'<button type="button" class="pi-b" data-ck="otra" aria-pressed="'+sel.some(q=>q.z==='otra')+'">Otra zona</button>'}
function tarjeta(td,r,ayer){
 r=r||{};
 return'<article class="pi-card pi-ck" aria-label="Chequeo al levantarte"><div class="pi-ckh"><h4>¿Cómo te levantas?</h4>'+(algo(r)?'<button type="button" class="pi-ckx" data-ck="cerrar">Cerrar</button>':'<small>Opcional</small>')+'</div>'
  +(ayer?'<p class="pi-note"><b>Ayer marcaste síntomas importantes.</b></p>':'')
  +'<button type="button" class="pi-b p" data-ck="bien">Todo bien</button><p class="pi-note pi-ckc">Guarda: piernas normales · sin molestias · sin síntomas</p>'
  +'<div><h5 id="ck-p">Piernas</h5>'+seg('p',[['f','Frescas'],['n','Normales'],['p','Pesadas']],r.p)+'</div>'
  +'<div><h5 id="ck-mo">Molestias</h5>'+seg('mo',[['no','No'],['si','Sí']],r.mo)+'</div>'
  +(r.mo==='si'?mapa(r):'')
  +'<div><h5 id="ck-s">Síntomas de enfermedad</h5>'+seg('s',[[0,'Ninguno'],[1,'Leves'],[2,'Importantes']],r.s==null?'':r.s)
   +'<p class="pi-note pi-ckex"><b>Leves:</b> solo del cuello hacia arriba y sin fiebre: mocos, nariz tapada, estornudos, dolor leve de garganta (o de cabeza con ellos).<br><b>Importantes:</b> fiebre o escalofríos, dolor muscular general, agotamiento o malestar, tos fuerte o pecho cargado, vómitos, diarrea o dolor de estómago, dolor en el pecho, ahogo, palpitaciones, mareo o desmayo.<br>Si dudas, marca el más alto.</p></div>'
  +(UI.err?'<p class="pi-w">'+esc(UI.err)+'</p>':'')
  +(r.mo==='si'||completo(r)?'<button type="button" class="pi-b" data-ck="cerrar">Listo</button>'+(r.mo==='si'&&!completo(r)?'<p class="pi-note pi-ckc">'+(!(r.z&&r.z.length)?'Falta la zona.':r.z.some(q=>!q.g)?'Falta marcar leve o me limita.':'Faltan respuestas.')+'</p>':''):'')
  +'</article>'}
function linea(r,sub,cls){
 let t='Chequeo sin contestar';
 if(algo(r)){const a=[r.p?'Piernas '+PI[r.p]:'',molTxt(r,true)].filter(Boolean);t=a.length?a.join(' · '):SI[r.s].charAt(0).toUpperCase()+SI[r.s].slice(1);
  sub=(completo(r)?'Chequeo ':'Chequeo incompleto ')+r.h+(r.s!=null&&a.length?' · '+SI[r.s]:'')+' · tocar para corregir';
  t=t.charAt(0).toUpperCase()+t.slice(1);cls=r.s===2?'al':r.s===1?'av':''}
 return'<button type="button" class="pi-line pi-ckl '+(cls||'')+'" data-ck="abrir"><span><b>'+esc(t)+'</b><small>'+esc(sub)+'</small></span>'+CHEV+'</button>'}
/* debajo del estado: aviso de leves y el chequeo (tarjeta o una línea). hecho = ya has entrenado todo lo de hoy */
function debajo(S,td,hecho){
 const r=get(td),h=new Date().getHours(),u=umbral(td),ayer=sintomas(add(td,-1))===2&&!(r&&r.s!=null);
 if(UI.dia!==td){UI.dia=td;UI.open=null}
 if(h<u)programar(u);
 const abrir=UI.open!=null?UI.open:(!completo(r)&&!hecho&&h>=u);
 if(abrir){return leves(S,td)+tarjeta(td,r,ayer)}
 const sub=(ayer?'Ayer marcaste síntomas importantes · ':'')+(h<u&&u===DESDE_NOCHE?'Vienes de noche: se pregunta desde las 11:00 · tocar para abrir':'Tocar para contestar');
 return leves(S,td)+linea(r,sub,'')}

/* ---------- acciones ---------- */
function redibuja(){try{if(window.AFFINI)AFFINI.render()}catch(e){console.error('Chequeo',e)}try{document.dispatchEvent(new CustomEvent('aff-chequeo'))}catch(e){}}
function verOpciones(){
 const td=hoy();let ok=false;
 try{ok=!!(window.AFFP&&AFFP.abrirPropuesta&&AFFP.abrirPropuesta(td))}catch(e){}
 if(window.AFFNAV&&AFFNAV.go)AFFNAV.go(13);else if(typeof window.tab==='function')window.tab(13);
 if(!ok)return;
 /* con una sola sesión de bici se abre su «Imprevisto…»; con fuerza o día doble se deja a la vista el día (ahí están «Mover a…» y «Descartar») */
 setTimeout(()=>{try{
  const sel='.hyPanel[data-pd="'+td+'"]',ses=document.querySelectorAll(sel+' .hp-sess');
  if(!ses.length)return;ses[0].scrollIntoView({block:'start'});
  const P=pendientes(window.AFFINI?AFFINI.sessions(td):[]),b=document.querySelectorAll(sel+' [data-hy="unf"]:not([disabled])');
  if(P.length===1&&P[0].kind==='bici'&&!esTest(P[0])&&b.length===1&&ses.length===1)b[0].click()}catch(e){console.error('Chequeo · ver opciones',e)}},350)}
function accion(b){
 const a=b.dataset.ck,td=hoy(),v=b.dataset.v,z=b.dataset.z,l=b.dataset.l||'';
 if(a==='ver')return verOpciones();
 if(a==='abrir')UI.open=true;
 else if(a==='cerrar')UI.open=false;
 else if(a==='vista')UI.vista=v;
 else if(a==='mas')UI.pag++;
 else if(a==='menos')UI.pag=Math.max(0,UI.pag-1);
 else{
  const antes=completo(get(td));
  const r=guardar(td,r=>{
   const zs=(r.z||[]).map(q=>Object.assign({},q)),i=zs.findIndex(q=>q.z===z&&q.l===l);
   if(a==='bien'){r.p='n';r.mo='no';r.z=[];r.s=0}
   else if(a==='p')r.p=v;
   else if(a==='s')r.s=+v;
   else if(a==='mo'){r.mo=v;r.z=v==='si'?zs:[]}
   else if(a==='zona'){if(i<0)zs.push({z,l});else zs.splice(i,1);r.z=zs}
   else if(a==='otra'){const j=zs.findIndex(q=>q.z==='otra');if(j<0)zs.push({z:'otra',l:''});else zs.splice(j,1);r.z=zs}
   else if(a==='quitar'){if(i>=0)zs.splice(i,1);r.z=zs}
   else if(a==='grado'){if(i>=0)zs[i].g=+v;r.z=zs}});
  /* se recoge sola al completarse; con molestias se queda abierta para añadir zonas («Listo») */
  if(a==='bien'||(!antes&&completo(r)&&r.mo==='no'))UI.open=false;else UI.open=true}
 const q='[data-ck="'+a+'"]'+(v!=null?'[data-v="'+v+'"]':'')+(z?'[data-z="'+z+'"][data-l="'+l+'"]':'');
 redibuja();
 try{const el=document.querySelector(q);if(el)el.focus({preventScroll:true})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target&&e.target.closest&&e.target.closest('[data-ck]');if(b)accion(b)}catch(x){console.error('Chequeo',x)}});

/* ---------- historial (Bienestar › Hoy › Chequeos) ---------- */
function historial(){
 const D=data().d,td=hoy(),fin=add(td,-14*UI.pag),dias=[];for(let i=13;i>=0;i--)dias.push(add(fin,-i));
 const primero=Object.keys(D).sort()[0]||null;
 const celda=(f,campo)=>{const r=D[f]||{};let t='',c='nd',a='sin dato';
  if(campo==='p'&&r.p){t=r.p.toUpperCase();if(t==='P')c='av';else c=r.p==='f'?'ok':'';a=PI[r.p]}
  if(campo==='m'&&r.mo){t=r.mo==='si'?'●':'–';c=r.mo==='si'?'av':'';a=molTxt(r)}
  if(campo==='s'&&r.s!=null){t=['–','L','I'][r.s];c=['','av','al'][r.s];a=SI[r.s]}
  return'<i class="'+c+'" role="img" aria-label="'+esc(dm(f)+': '+a)+'">'+t+'</i>'};
 const tira=L=>'<div class="ck-g"><small></small>'+L.map(f=>'<small>'+(+f.slice(8))+'</small>').join('')+[['p','Piernas'],['m','Molestias'],['s','Síntomas']].map(x=>'<small>'+x[1]+'</small>'+L.map(f=>celda(f,x[0])).join('')).join('')+'</div>';
 const lista=dias.slice().reverse().map(f=>{const r=D[f];if(!r)return'';const t=[r.mo==='si'?molTxt(r):'',r.s?SI[r.s]:''].filter(Boolean).join(' · ');return t?'<p><b>'+dm(f)+'</b><span>'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span></p>':''}).join('');
 return'<div class="ck-h"><h3>'+dm(dias[0])+' – '+dm(dias[13])+'</h3><small>'+dias.filter(f=>D[f]).length+' de 14 días</small></div>'+tira(dias.slice(0,7))+tira(dias.slice(7))
  +'<p class="ck-k">Piernas: F frescas · N normales · P pesadas<br>Molestias: ● sí · – no<br>Síntomas: L leves · I importantes · – ninguno<br>Hueco rayado: sin dato</p>'
  +(lista?'<div class="ck-l">'+lista+'</div>':'')
  +'<div class="ck-n">'+(primero&&primero<dias[0]?'<button type="button" data-ck="mas">Ver anteriores</button>':'')+(UI.pag?'<button type="button" data-ck="menos">Ver más recientes</button>':'')+'</div>'}

window.AFFCHK={version:'v207',key:KEY,get,sintomas,rango,ajusta,arriba,debajo,historial,data};
document.addEventListener('aff-turnos',redibuja);
if(window.AFFINI)AFFINI.render();
}catch(e){console.error('Chequeo (aff-chequeo.js)',e)}})();
