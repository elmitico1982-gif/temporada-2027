/* AFF · Comidas, panel único (v92 → v132, ajuste 1.15: «Añadir alimento» más ágil)
   Sustituye la interfaz antigua de la pestaña Comidas (anillos + una tarjeta por comida) por un solo panel con el aspecto de «Tu día».
   - v132: «Añadir alimento» ya no se despliega dentro del panel (quedaba debajo de la lista de comidas, con poco sitio): ahora es una HOJA INFERIOR
     a casi toda la pantalla (#cpSheet, cuelga de body, como la del Planificador). Se mantiene el buscador (mismas reglas: todas las palabras, sin tildes ni mayúsculas).
     1) Hoja inferior: arriba, fijos, la comida elegida, lo que llevas y el buscador; el resto de la altura es la lista (sin el tope de 244 px). Ajusta su alto al teclado (visualViewport).
     2) Comida en una línea: «Registrando en · Comida», con su hora. Un toque abre las demás comidas. Se preselecciona la primera pendiente (o la del botón «Añadir a …» desde la comida abierta).
     3) Se queda abierta tras añadir: el buscador se vacía (y recupera el foco si venías de teclear la cantidad) y una franja con lo ya registrado en esa comida
        («Avena 60 g») se actualiza al momento, con CH/P/G sobre el plan. Tocar un elemento de la franja lo edita (cantidad), lo guarda o lo quita. «Listo» cierra y deja abierta esa comida en el panel.
     4) Cantidad dentro de la fila: al tocar un alimento se despliega ahí mismo (campo, −10/+10 g o −1/+1 ud., vista previa «tras añadir» y botón Añadir); la lista sigue a la vista.
        Intro en el buscador abre el primer resultado; Intro en la cantidad añade.
     5) Última cantidad recordada: se deduce del propio registro (clave «comidas», sin clave nueva): primero la última vez que se tomó en ESA comida, si no, la última en cualquiera.
        Cada fila con historial lleva un botón «+ 60 g» que añade de un toque; al tocar la fila, el campo ya viene con esa cantidad.
     Además: sin búsqueda se abre en «Recientes» (o en «Todos» si no hay); con texto, la búsqueda recorre TODOS los alimentos, no solo la pestaña activa.
   - v92: los estilos y los iconos salen de aff-ui.css y aff-ui.js (AFFUI), compartidos con el resto de la web. Los de la hoja, en aff-comidas.css (v132).
   - aff-alimentos.js, aff-nutricion.js y aff-dia.js NO se tocan.
   - Datos: el plan (comidas recalculadas) sale de AFFDIA.nutDay (aff-dia.js); la base de alimentos, de ALIM (aff-alimentos.js).
   - Registro: las mismas claves de siempre: localStorage «comidas» (log por día y comida), «comidasts» y «cmpf» (recientes y favoritos),
     y el mismo documento remoto «comidas» cuando existe window.claude. Mismo formato de cada alimento registrado {fid,n,m,ch,p,g,q}.
   - La interfaz antigua queda oculta (no se elimina) y la tira de días se conserva: es la que cambia el día en Nutrición.
   - window.CMX.ing se sustituye por una versión que lee el log actual, porque la copia en memoria de aff-alimentos.js ya no se actualiza.
   - Si falta algo (AFFUI, AFFDIA, ALIM, Nutrición…) el módulo no hace nada y la interfaz antigua sigue visible.
   Se carga después de aff-dia.js. API: window.AFFCOM {version, render(), ing(), open(idComida?), close()} */
(function(){try{
const $=id=>document.getElementById(id);
const host=$('comidas'),oldOut=$('cmeals'),nut=$('nutri');
if(!window.AFFUI||!host||!oldOut||!nut||!host.shadowRoot||!nut.shadowRoot||!window.AFFDIA||typeof AFFDIA.nutDay!=='function'||!window.ALIM||typeof ALIM.list!=='function')return;
const nsr=nut.shadowRoot,hsr=host.shadowRoot;
const K='comidas',T='comidasts',PK='cmpf';
const {esc,nf,ic}=AFFUI;
const sg=x=>(x>0?'+':x<0?'−':'')+nf(Math.abs(x));
const rd=x=>Math.round(x);
const fm=x=>String(Math.round(x*10)/10).replace('.',',');
const fq=x=>String(Math.round(x*100)/100).replace('.',',');
const kc3=m=>m.ch*4+m.p*4+m.g*9,effm=m=>m.real?Object.assign({},m,m.real):m;
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const clone=o=>JSON.parse(JSON.stringify(o));
const pq=v=>{const n=parseFloat(String(v).replace(',','.'));return n>0&&n<=99999?n:0};
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const kf=f=>Math.round(f.ch*4+f.p*4+f.g*9);
const dlab=k=>{const t=new Date(k+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric'}).replace(',','');return t.charAt(0).toUpperCase()+t.slice(1)};
const go=n=>{if(typeof window.tab==='function')window.tab(n)};
const toast=t=>{try{if(typeof window.affToast==='function')window.affToast(t)}catch(e){}};

/* ---------- almacenamiento (mismas claves y formato que aff-alimentos.js) ---------- */
function getLog(){const L=jget(K,{});return L&&typeof L==='object'&&!Array.isArray(L)?L:{}}
function getPrefs(){const p=jget(PK,{});return{rec:Array.isArray(p.rec)?p.rec:[],fav:Array.isArray(p.fav)?p.fav:[]}}
let DOCP=null;
function docRef(){if(DOCP)return DOCP;
 DOCP=(async()=>{try{if(!window.claude||!claude.use)return null;const db=await claude.use('db'),us=await claude.use('user'),id=db&&us?await us.id():null;return id?db.collection('data/users/'+id).doc('comidas'):null}catch(e){return null}})();return DOCP}
function refreshNut(){try{if(window.NUT&&NUT.refresh)NUT.refresh()}catch(e){}}
/* guarda el log y las preferencias; devuelve false si el almacenamiento falla */
function persist(L,P){
 const ks=Object.keys(L).sort();while(ks.length>60)delete L[ks.shift()];
 const ts=Date.now();
 try{localStorage.setItem(K,JSON.stringify(L));localStorage.setItem(T,String(ts));localStorage.setItem(PK,JSON.stringify({rec:P.rec,fav:P.fav}))}
 catch(e){toast('No se pudo guardar en este dispositivo.');return false}
 docRef().then(d=>{if(d)d.set({json:JSON.stringify(L),prefs:JSON.stringify({rec:P.rec,fav:P.fav}),updated:ts}).catch(()=>{})}).catch(()=>{});
 refreshNut();return true}
function savePrefs(P){try{localStorage.setItem(PK,JSON.stringify({rec:P.rec,fav:P.fav}))}catch(e){}}

/* ---------- día abierto (el mismo que usa Nutrición) ---------- */
function cur(){let v='';
 try{const di=nsr.getElementById('date');if(di&&di.value)v=di.value;
  if(!v){const on=nsr.querySelector('#days .dc.on');if(on)v=on.dataset.k||''}}catch(e){}
 return v||isoToday()}
const wdays=k=>[].map.call(nsr.querySelectorAll('#days .dc'),b=>b.dataset.k).filter(x=>x&&x!==k);

/* ---------- cálculo ---------- */
const macrosOf=(f,q)=>{const k=f.m==='u'?q:q/100;return{ch:f.ch*k,p:f.p*k,g:f.g*k,k:(f.ch*4+f.p*4+f.g*9)*k}};
/* kcal ingeridas de un día, para el seguimiento semanal de Nutrición (mismo criterio que aff-alimentos.js: intraentreno y snack solo si están activos) */
function ing(date){const d=getLog()[date];if(!d)return null;
 const ks=['des','com','mer','cen'];['int','sna'].forEach(k=>{const c=nsr.getElementById('on_'+k);if(c&&c.checked)ks.push(k)});
 let t=0,n=0;ks.forEach(k=>(Array.isArray(d[k])?d[k]:[]).forEach(it=>{t+=macrosOf(it,+it.q||0).k;n++}));return n?t:null}
/* última cantidad de cada alimento, deducida del registro (más reciente primero). «fid|comida» = la última vez en esa comida; «fid» = la última en cualquiera */
function buildLQ(){
 const L=getLog(),o={},ks=Object.keys(L).sort().reverse();
 ks.forEach(d=>{const day=L[d];if(!day||typeof day!=='object')return;
  Object.keys(day).forEach(mid=>{const arr=day[mid];if(!Array.isArray(arr))return;
   for(let i=arr.length-1;i>=0;i--){const x=arr[i];if(!x||!x.fid)continue;const q=+x.q;if(!(q>0))continue;
    const a=x.fid+'|'+mid;if(o[a]==null)o[a]=q;if(o[x.fid]==null)o[x.fid]=q}})});
 return o}

/* ---------- estado de la interfaz ---------- */
/* CQ (hoja «Añadir alimento», null = cerrada): {m comida, q búsqueda, tab 'rec'|'fav'|'all', sel id del alimento desplegado, qty texto del campo,
   pick comidas desplegadas, se índice del elemento de la franja en edición, n añadidos en esta apertura, flash índice recién añadido, last 'comida:índice'} */
let CUR='',OPEN=null,CQ=null,ED=null,CPY=null,FLASH=null,SIG='',MD=null,FOCUS=null,LQ={},INERT=false;
const panel=document.createElement('div');panel.id='cpanel';
host.insertAdjacentElement('afterend',panel);
const sheet=document.createElement('div');sheet.id='cpSheet';sheet.hidden=true;
document.body.appendChild(sheet);

function model(){const k=cur(),L=getLog(),d=L[k];return{k,nd:AFFDIA.nutDay(k),items:d&&typeof d==='object'?d:{}}}
const itemsOf=(M,id)=>Array.isArray(M.items[id])?M.items[id]:[];

/* ---------- piezas del panel ---------- */
/* v218 · «Comida fuera»: un elemento con marca «est»; como mucho uno por comida */
const estIx=(M,id)=>itemsOf(M,id).findIndex(x=>x&&x.est);
const fuera=(M,id,cls)=>id!=='int'&&window.AFFFUERA?'<button class="nh-btn '+cls+'" type="button" data-act="fuera" data-m="'+id+'">'+(estIx(M,id)>-1?'Editar estimación':'Comida fuera')+'</button>':'';
function foodRow(M,mid,i){
 const x=itemsOf(M,mid)[i];if(!x)return'';
 if(x.est)return'<div class="u-f'+(FLASH===mid+':'+i?' flash':'')+'"><div class="t"><b>≈ Comida estimada</b><small><span class="u-ch nw">CH '+fm(x.ch)+'</span> · <span class="u-p nw">P '+fm(x.p)+'</span> · <span class="u-g nw">G '+fm(x.g)+'</span> · <span class="nw">'+gf(x.ch*4+x.p*4+x.g*9)+' kcal</span></small></div><div class="u-ia"><button class="u-ib" type="button" data-act="fuera" data-m="'+mid+'" aria-label="Editar estimación">'+ic('pen',16)+'</button><button class="u-ib d" type="button" data-act="rm" data-m="'+mid+'" data-i="'+i+'" aria-label="Eliminar estimación">'+ic('trash',16)+'</button></div></div>';const v=macrosOf(x,+x.q||0),u=x.m==='u'?'ud.':'g';
 if(ED&&ED.m===mid&&ED.i===i)return'<div class="u-f"><div class="t"><b>'+esc(x.n)+'</b><div class="u-q"><input class="u-in" id="cpEd" inputmode="decimal" maxlength="6" value="'+esc(String(x.q).replace('.',','))+'" aria-label="'+(x.m==='u'?'Unidades':'Gramos')+'"><span class="u">'+u+'</span><button class="u-ib p" type="button" data-act="sv" aria-label="Guardar">'+ic('check')+'</button><button class="u-ib" type="button" data-act="ce" aria-label="Cancelar">'+ic('x')+'</button></div><div class="u-vr" id="cpEdPv"></div></div></div>';
 return'<div class="u-f'+(FLASH===mid+':'+i?' flash':'')+'"><div class="t"><b>'+esc(x.n)+'</b><small><span class="q">'+fm(x.q)+' '+u+'</span> · <span class="u-ch nw">CH '+fm(v.ch)+'</span> · <span class="u-p nw">P '+fm(v.p)+'</span> · <span class="u-g nw">G '+fm(v.g)+'</span> · <span class="nw">'+Math.round(v.k)+' kcal</span></small></div><div class="u-ia"><button class="u-ib" type="button" data-act="ed" data-m="'+mid+'" data-i="'+i+'" aria-label="Editar cantidad">'+ic('pen',16)+'</button><button class="u-ib d" type="button" data-act="rm" data-m="'+mid+'" data-i="'+i+'" aria-label="Eliminar alimento">'+ic('trash',16)+'</button></div></div>'}
/* v202 · solo presentación: estados de cada comida (mismos datos que antes) */
const gf=x=>String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); /* miles también con 4 cifras */
const closed=id=>{try{return!!(window.AFFCERRAR&&AFFCERRAR.cerrada(id))}catch(e){return false}};
const locked=id=>{try{const s=NUT._s();return id!=='int'&&!!(s.lock&&s.lock[id])}catch(e){return false}};
const hm=()=>{const d=new Date();return('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)};
const byHour=a=>a.slice().sort((x,y)=>String(x.hora||'99').localeCompare(String(y.hora||'99')));
/* comida de la tarjeta de arriba: la abierta a mano; si no, hoy, la primera sin registrar por hora (con snack) o, si no queda, la registrada sin cerrar */
function topMeal(M){
 const L=M.nd.meals,o=OPEN&&L.find(x=>x.id===OPEN);if(o)return{m:o,open:true};
 if(M.k!==isoToday())return null;
 const n=byHour(L).find(x=>x.id!=='int'&&!x.real&&!closed(x.id)&&!locked(x.id));if(n)return{m:n,open:false};
 const r=byHour(L).find(x=>x.id!=='int'&&x.real&&!closed(x.id)&&!locked(x.id));return r?{m:r,open:true}:null}
const boxes=(e,plan)=>'<div class="nh-bx">'+[['ch','Hidratos'],['p','Proteína'],['g','Grasa']].map(a=>'<div class="nh-b'+a[0]+'"><span><i></i>'+a[1]+'</span><b>'+gf(e[a[0]])+' g</b>'+(plan?'<small>de '+gf(plan[a[0]])+'</small>':'')+'</div>').join('')+'</div>';
/* v271 (M24) · acciones de la comida en botones redondos (aff-botones.js); los data-act son los de siempre */
const R=()=>window.AFFIB;
const dm=id=>id?' data-m="'+id+'"':'';
const rAdd=(id,t)=>R().red('data-act="add"'+dm(id),'mas',t,'y');
const rFuera=(M,id)=>id!=='int'&&window.AFFFUERA?R().red('data-act="fuera"'+dm(id),'fuera',estIx(M,id)>-1?'Estimación':'Comida fuera','y'):'';
const rBot=L=>{const B=L.filter(Boolean);return B.length?'<div class="ib-bot">'+B.join('')+'</div>':''};
const addBtn=(id,cls,txt)=>'<button class="nh-btn '+cls+'" type="button" data-act="add"'+(id?' data-m="'+id+'"':'')+'>'+txt+'</button>';
function nextHtml(M,m){
 const late=m.hora&&m.hora<hm();
 return'<div class="nh-card nh-next" data-next="'+m.id+'"><div class="nh-hd" role="button" tabindex="0" data-act="tg" data-m="'+m.id+'" aria-label="Abrir '+esc(m.n)+'"><div class="t"><small>'+(late?'Pendiente':'Siguiente')+(m.hora?' · '+m.hora:'')+'</small><b>'+esc(m.n)+'</b></div><span class="kc">'+gf(kc3(m))+' kcal</span><span class="chv">'+ic('chev',16)+'</span></div>'+
  boxes(m)+(m.id==='sna'?'<p class="nh-note">Sale de las comidas de después: el total del día no cambia.</p>':'')+(R()?rBot([rAdd(m.id,'Añadir alimento'),rFuera(M,m.id)]):addBtn(m.id,'p','Añadir alimento')+fuera(M,m.id,'s'))+'</div>'}
/* v251 · hora de la comida, solo para ese día: escribe en el campo de siempre del motor (#h_des, #h_com, #h_mer, #h_cen) */
const H4=['des','com','mer','cen'];let HT=0;
const horaOk=(M,id)=>{try{const e=nsr.getElementById('h_'+id),s=NUT._s(),p=s.plan[M.k];return H4.indexOf(id)>-1&&!!e&&M.k>=isoToday()&&!!p&&!!p.auto&&!(s.man&&s.man[M.k])&&!closed(id)}catch(e){return false}};
function horaHtml(M,m){
 if(!horaOk(M,m.id))return'';
 let ed=false;try{const o=NUT._s().ov[M.k];ed=!!(o&&o.hm&&o.hm[m.id])}catch(e){}
 return'<label class="nh-hr"><span>Hora<small>'+(ed?'Cambiada, solo este día':'Solo este día')+'</small></span><input type="time" id="cpHr" data-m="'+m.id+'" value="'+esc(m.hora||'')+'"></label>'}
function ponHora(){
 clearTimeout(HT);HT=0;const i=$('cpHr');if(!i||!MD)return;const id=i.dataset.m,m=MD.nd.meals.find(x=>x.id===id),v=i.value;
 if(!m||!v||v===m.hora||!horaOk(MD,id))return;
 const e=nsr.getElementById('h_'+id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));
 redraw();toast(m.n+' a las '+v+', solo este día.')}
function openHtml(M,m){
 const L=itemsOf(M,m.id),on=closed(m.id),lk=locked(m.id),e=effm(m);
 const st=on?'cerrada':lk?'bloqueada':m.real?'abierta':'sin registrar';
 const es=estIx(M,m.id)>-1,ap=es?'≈ ':'';
 const sub=(m.id==='int'?'en la salida':m.hora||'')+(m.id==='int'||m.hora?' · ':'')+st+(es?' · ≈ estimada':'');
 let foot;
 if(L.length||m.real)foot='<div class="u-fa">'+(on||R()?'':addBtn(m.id,'s','Añadir'))+'</div>';
 else foot='<div class="u-fa">'+(R()?'':addBtn(m.id,'p','Añadir alimento'))+'</div>';
 const cpA='data-act="cp" data-m="'+m.id+'" aria-expanded="'+(CPY===m.id)+'"';
 const cp=!L.length?'':R()?R().red(cpA,'copy','Copiar','g'):'<button class="nh-lnk" type="button" '+cpA+'>'+ic('copy',15)+' Copiar esta comida a otro día</button>';
 const acc=R()?rBot([!on&&rAdd(m.id,L.length||m.real?'Añadir':'Añadir alimento'),rFuera(M,m.id),cp]):fuera(M,m.id,'s')+cp;
 const days=CPY===m.id?'<div class="u-days">'+(wdays(M.k).length?wdays(M.k).map(d=>'<button class="u-chip s" type="button" data-act="cpt" data-m="'+m.id+'" data-d="'+d+'">'+esc(dlab(d))+'</button>').join(''):'<p>Carga una pauta en Settings para elegir otro día.</p>')+'</div>':'';
 return'<div class="nh-card nh-open'+(on?' on':'')+'" data-open="'+m.id+'"><div class="nh-hd" role="button" tabindex="0" data-act="tg" data-m="'+m.id+'" aria-expanded="true" aria-label="Plegar '+esc(m.n)+'"><div class="t"><b>'+esc(m.n)+'</b><small>'+sub+'</small></div><div class="kc"><b>'+ap+gf(kc3(e))+' kcal</b>'+(m.real&&!on?'<small>de '+gf(kc3(m))+'</small>':'')+'</div></div>'+
  boxes(e,m.real&&!on?m:null)+horaHtml(M,m)+'<div class="u-fd">'+(L.length?L.map((_,k)=>foodRow(M,m.id,k)).join(''):'<p class="nh-note">Sin alimentos registrados. Se muestra el plan.</p>')+foot+acc+days+'</div></div>'}
function rowHtml(M,m){
 const on=closed(m.id),lk=locked(m.id),reg=!!m.real,past=M.k<isoToday(),e=effm(m);
 const dot=on?'<span class="nh-dot done" aria-label="Cerrada">'+ic('check',15)+'</span>':lk?'<span class="nh-dot lock" aria-label="Bloqueada">'+ic('lock',15)+'</span>':'<span class="nh-dot'+(reg?' reg':'')+'" aria-label="'+(reg?'Registrada y abierta':'Sin registrar')+'"></span>';
 const hr=m.id==='int'?'en la salida':m.hora||'',mc='CH '+gf(m.ch)+' · P '+gf(m.p)+' · G '+gf(m.g);
 let t;
 if(on)t='cerrada';else if(lk)t='bloqueada · '+mc;else if(reg)t=past?'plan '+gf(kc3(m)):'registrada · abierta';else t=past?'sin registrar':mc;
 return'<div class="nh-r'+(reg||on?' reg':'')+'" role="button" tabindex="0" data-act="tg" data-m="'+m.id+'">'+dot+'<div class="t"><b>'+esc(m.n)+'</b><small>'+(hr?hr+' · ':'')+t+(estIx(M,m.id)>-1?' · ≈ estimada':'')+'</small></div><span class="kc">'+(estIx(M,m.id)>-1?'≈ ':'')+gf(kc3(e))+'</span><span class="chv">'+ic('chev',16)+'</span></div>'}
const foodById=id=>ALIM.list().filter(x=>x.id===id)[0];
const defMeal=nd=>{const m=nd&&nd.meals.find(x=>!x.real&&x.id!=='int');return m?m.id:(nd&&nd.meals[0]?nd.meals[0].id:'')};

function html(M){
 const nd=M.nd;
 if(!nd||!nd.meals||!nd.meals.length)return'<div class="nh-card nh-none"><b>No hay pauta para este día</b><p>La web puede crearla con los parámetros actuales, o puedes cargarla en Settings › Datos.</p>'+(R()?rBot([R().red('data-act="gen"','ciclo','Generar','y'),R().red('data-act="set"','ajus','Settings','g')]):'<button class="nh-btn p" type="button" data-act="gen">Generar automática</button><button class="nh-btn s" type="button" data-act="set">Ir a Settings</button>')+'</div>';
 const meals=nd.meals,top=topMeal(M),td=isoToday(),fut=M.k>td,past=M.k<td;
 const rest=byHour(meals.filter(m=>m.id!=='int'&&(!top||m.id!==top.m.id)));
 const it=meals.find(m=>m.id==='int');
 if(it&&(!top||top.m.id!=='int')){let hs='';try{const p=NUT._s().plan[M.k];hs=p&&p.eng&&p.eng.hs||''}catch(e){}const i0=hs?rest.findIndex(m=>m.hora&&m.hora>hs):-1;rest.splice(i0<0?Math.min(1,rest.length):i0,0,it)}
 const nReg=meals.filter(m=>m.real||closed(m.id)).length,nCl=meals.filter(m=>closed(m.id)).length;
 const allOthers=rest.length&&rest.every(m=>closed(m.id));
 const badge=allOthers&&!past&&!fut?nCl+(nCl===1?' cerrada':' cerradas'):nReg+' de '+meals.length;
 const title=fut?'Comidas del plan':(top&&!top.open&&!past?'El resto del día':'Comidas');
 return(top?(top.open?openHtml(M,top.m):nextHtml(M,top.m)):'')+
  (rest.length?'<div class="nh-card nh-list"><div class="nh-lh"><b>'+title+'</b>'+(fut?'':'<span class="nh-badge'+(nReg?' ok':'')+'">'+badge+'</span>')+'</div>'+rest.map(m=>rowHtml(M,m)).join('')+(top?'':addBtn('','s','Añadir alimento'))+'</div>':'')}

/* ---------- hoja «Añadir alimento» ---------- */
const curMeal=()=>MD&&MD.nd&&CQ?MD.nd.meals.find(x=>x.id===CQ.m)||null:null;
/* cantidad que se propone para un alimento: la última en esta comida; si no, la última en cualquiera; 0 = sin historial */
const qOf=f=>{const a=LQ[f.id+'|'+(CQ?CQ.m:'')],b=a!=null?a:LQ[f.id];return b>0?b:0};

/* lo que lleva la comida (registrado sobre plan); con un alimento desplegado y cantidad válida, «tras añadir» */
function totHtml(){
 const m=curMeal();if(!m)return'';
 const c=m.real||{ch:0,p:0,g:0},f=CQ.sel?foodById(CQ.sel):null,n=f?pq(CQ.qty):0;
 let a={ch:c.ch,p:c.p,g:c.g},pre='';
 if(f&&n){const v=macrosOf(f,n);a={ch:c.ch+rd(v.ch),p:c.p+rd(v.p),g:c.g+rd(v.g)};pre='<i>tras añadir</i> '}
 const k=a.ch*4+a.p*4+a.g*9;
 return pre+'<span class="u-ch nw">CH <b>'+a.ch+'</b>/'+m.ch+'</span> · <span class="u-p nw">P <b>'+a.p+'</b>/'+m.p+'</span> · <span class="u-g nw">G <b>'+a.g+'</b>/'+m.g+'</span> · <span class="nw"><b>'+nf(Math.round(k))+'</b> kcal</span>'}

function edHtml(f){
 const st=f.m==='u'?1:10,m=curMeal();
 return'<div class="cps-ed"><div class="cps-qr"><button class="cps-stp" type="button" data-act="st" data-d="-1" aria-label="Quitar '+st+'">−'+st+'</button><input class="u-in" id="cpG" inputmode="decimal" maxlength="6" value="'+esc(CQ.qty)+'" aria-label="'+(f.m==='u'?'Unidades':'Gramos')+'"><span class="u">'+(f.m==='u'?'ud.':'g')+'</span><button class="cps-stp" type="button" data-act="st" data-d="1" aria-label="Sumar '+st+'">+'+st+'</button></div>'+
  '<div class="cps-tl" id="cpTl"></div><button class="u-b p cps-ok" type="button" data-act="ok" id="cpOk">'+ic('plus',15)+' Añadir a '+esc(m?m.n:'la comida')+'</button></div>'}
function fiHtml(f,P){
 const id=esc(f.id),fv=P.fav.indexOf(f.id)>-1,open=CQ.sel===f.id,q=qOf(f),u=f.m==='u'?'ud.':'g';
 return'<div class="cps-fi'+(open?' o':'')+'"><div class="cps-fr" role="button" tabindex="0" aria-expanded="'+open+'" data-act="fx" data-i="'+id+'"><div class="t"><b>'+esc(f.n)+'</b><small>'+(f.m==='u'?'por unidad':'por 100 g')+' · '+kf(f)+' kcal · <span class="u-p">P '+fm(f.p)+'</span> · <span class="u-ch">CH '+fm(f.ch)+'</span> · <span class="u-g">G '+fm(f.g)+'</span></small></div>'+
  (q&&!open?'<button class="cps-qa" type="button" data-act="qa" data-i="'+id+'" aria-label="Añadir '+fm(q)+' '+u+' de '+esc(f.n)+'">'+ic('plus',13)+'<span>'+fm(q)+' '+u+'</span></button>':'')+
  '<button class="u-ib'+(fv?' on':'')+'" type="button" data-act="fv" data-i="'+id+'" aria-label="Favorito" aria-pressed="'+fv+'">'+ic('star',16,fv)+'</button></div>'+(open?edHtml(f):'')+'</div>'}
function foodItems(){
 const A=ALIM.list().slice().sort((a,b)=>a.n.localeCompare(b.n,'es')),P=getPrefs(),qs=nrm(CQ.q).split(/\s+/).filter(Boolean);
 if(!A.length)return'<p class="cps-em">Primero añade alimentos en Nutrición › Alimentos.</p>';
 let L,cut=0;
 if(qs.length)L=A.filter(x=>{const n=nrm(x.n);return qs.every(t=>n.indexOf(t)>-1)});
 else if(CQ.tab==='rec')L=P.rec.map(i=>A.find(x=>x.id===i)).filter(Boolean);
 else if(CQ.tab==='fav')L=A.filter(x=>P.fav.indexOf(x.id)>-1);
 else L=A;
 if(!L.length)return'<p class="cps-em">'+(qs.length?'Sin coincidencias.':CQ.tab==='rec'?'Aún no hay recientes. Busca un alimento y quedará aquí.':'Aún no hay favoritos. Marca la estrella en un alimento.')+'</p>';
 if(L.length>80){cut=L.length;L=L.slice(0,80)}
 return L.map(f=>fiHtml(f,P)).join('')+(cut?'<p class="cps-em">Se muestran 80 de '+cut+'. Afina la búsqueda.</p>':'')}

function shell(){
 sheet.innerHTML='<div class="cps-bg" data-act="cx"></div><div class="cps-box" role="dialog" aria-modal="true" aria-label="Añadir alimento"><span class="cps-grip" aria-hidden="true"></span><div class="cps-top" id="cpsTop"></div>'+
  '<div class="cps-sr"><label class="cps-search">'+ic('search',16)+'<input id="cpQ" type="text" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="Buscar alimento…" aria-label="Buscar alimento"><button class="cps-qc" type="button" data-act="qc" aria-label="Borrar búsqueda" hidden>'+ic('x',16)+'</button></label><div class="cps-tabs" id="cpTabs" role="group" aria-label="Lista"></div></div>'+
  '<div class="cps-list" id="cpList"></div></div>'}
/* franja superior: comida elegida, lo que lleva y lo ya registrado (se rehace entera; conserva el foco y el texto si se estaba editando ahí) */
function paintTop(){
 const el=$('cpsTop');if(!el||!CQ||!MD||!MD.nd)return;
 let m=curMeal();if(!m){CQ.m=defMeal(MD.nd);m=curMeal();if(!m)return}
 const a=document.activeElement,fid=a&&el.contains(a)&&a.id?a.id:null,val=fid&&a.value!=null?a.value:null,s0=fid&&a.selectionStart!=null?a.selectionStart:null,s1=fid&&a.selectionEnd!=null?a.selectionEnd:null;
 const items=itemsOf(MD,m.id);
 if(CQ.se!=null&&!items[CQ.se])CQ.se=null;
 let h='<div class="cps-r1"><button class="cps-mp" type="button" data-act="mp" aria-expanded="'+!!CQ.pick+'"><span class="tx"><span class="l">Registrando en</span><b>'+esc(m.n)+(m.hora?' <i>'+esc(m.hora)+'</i>':'')+'</b></span><span class="chv">'+ic('chev',16)+'</span></button><button class="u-b p cps-done" type="button" data-act="cx">Listo</button></div>';
 if(CQ.pick)h+='<div class="u-chips cps-pk" role="group" aria-label="Comida">'+MD.nd.meals.map(x=>'<button class="u-chip s'+(x.id===m.id?' on':'')+(x.real?' reg':'')+'" type="button" data-act="pm" data-m="'+x.id+'">'+esc(x.n)+'</button>').join('')+'</div>';
 h+='<p class="cps-tot" id="cpsTot">'+totHtml()+'</p>';
 if(items.length){
  h+='<div class="cps-st" id="cpsSt">'+items.map((x,i)=>'<button class="cps-it'+(CQ.se===i?' on':'')+(CQ.flash===i?' fl':'')+'" type="button" data-act="so" data-i="'+i+'" aria-expanded="'+(CQ.se===i)+'"><span class="n">'+(x.est?'≈ ':'')+esc(x.n)+'</span> <b>'+(x.est?Math.round(x.ch*4+x.p*4+x.g*9)+' kcal':fm(x.q)+' '+(x.m==='u'?'ud.':'g'))+'</b></button>').join('')+'</div>';
  if(CQ.se!=null){const x=items[CQ.se];
   h+='<div class="cps-se"><b>'+esc(x.n)+'</b><div class="cps-qr"><input class="u-in" id="cpSe" inputmode="decimal" maxlength="6" value="'+esc(fq(+x.q||0))+'" aria-label="'+(x.m==='u'?'Unidades':'Gramos')+'"><span class="u">'+(x.m==='u'?'ud.':'g')+'</span><button class="u-ib p" type="button" data-act="ss" aria-label="Guardar">'+ic('check')+'</button><button class="u-ib d" type="button" data-act="sx" aria-label="Quitar de la comida">'+ic('trash',16)+'</button><button class="u-ib" type="button" data-act="sc" aria-label="Cancelar">'+ic('x')+'</button></div></div>'}}
 el.innerHTML=h;
 const flashed=CQ.flash!=null;CQ.flash=null;
 if(flashed){const st=$('cpsSt');if(st)st.scrollTop=st.scrollHeight}
 if(fid){const e=$(fid);if(e){if(val!=null&&e.value!==val)e.value=val;e.focus();try{if(s0!=null)e.setSelectionRange(s0,s1)}catch(x){}}}}
function paintTabs(){
 const el=$('cpTabs');if(!el||!CQ)return;
 el.classList.toggle('dim',!!CQ.q.trim());
 el.innerHTML=[['rec','Recientes'],['fav','Favoritos'],['all','Todos']].map(a=>'<button class="u-chip s'+(CQ.tab===a[0]?' on':'')+'" type="button" data-act="tab" data-t="'+a[0]+'" aria-pressed="'+(CQ.tab===a[0])+'">'+a[1]+'</button>').join('')}
function paintList(){
 const el=$('cpList');if(!el||!CQ)return;
 const st=el.scrollTop;el.innerHTML=foodItems();el.scrollTop=st;
 const qc=sheet.querySelector('.cps-qc');if(qc)qc.hidden=!CQ.q;
 cmpPrev()}
/* vista previa «tras añadir» y mosaico de la cantidad (no reconstruye nada: así no se pierde el foco al escribir) */
function cmpPrev(){
 const tot=$('cpsTot');if(tot)tot.innerHTML=totHtml();
 if(!CQ||!CQ.sel)return;
 const f=foodById(CQ.sel),n=pq(CQ.qty),tl=$('cpTl'),ok=$('cpOk');if(!f||!tl)return;
 const v=n?macrosOf(f,n):null;
 tl.innerHTML=[['kcal',v?Math.round(v.k):'—',''],['CH',v?fm(v.ch):'—','u-ch'],['Prot.',v?fm(v.p):'—','u-p'],['Grasas',v?fm(v.g):'—','u-g']].map(a=>'<div><b class="'+a[2]+'">'+a[1]+'</b><small>'+a[0]+'</small></div>').join('');
 if(ok)ok.disabled=!n}
/* alto de la hoja según el teclado (visualViewport); sin él, el CSS usa el 88 % de la pantalla */
function vv(){
 if(!CQ)return;const v=window.visualViewport;if(!v)return;
 const h=Math.max(300,Math.min(Math.round(v.height*.94),760)),b=Math.max(0,Math.round(window.innerHeight-v.height-v.offsetTop));
 sheet.style.setProperty('--cps-h',h+'px');sheet.style.setProperty('--cps-b',b+'px');
 const g=document.activeElement;if(g&&g.id==='cpG'&&g.scrollIntoView)requestAnimationFrame(()=>{try{g.scrollIntoView({block:'nearest'})}catch(e){}})}
if(window.visualViewport){visualViewport.addEventListener('resize',vv);visualViewport.addEventListener('scroll',vv)}

function openSheet(mid,openMeal){
 if(CQ||!MD||!MD.nd)return;
 const P=getPrefs();
 CQ={m:mid,q:'',tab:P.rec.length?'rec':'all',sel:null,qty:'',pick:false,se:null,n:0,flash:null,last:null};
 LQ=buildLQ();
 if(openMeal)OPEN=openMeal;
 shell();paintTop();paintTabs();paintList();
 sheet.hidden=false;document.documentElement.classList.add('cps-lock');
 try{const r=document.querySelector('.dashboard');if(r){r.setAttribute('inert','');INERT=true}}catch(e){}
 vv();
 /* en pantalla táctil con recientes no se abre el teclado de golpe: se puede añadir con un toque sin teclear */
 const touch=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
 requestAnimationFrame(()=>{sheet.classList.add('on');const q=$('cpQ');if(q&&!(touch&&P.rec.length))q.focus()})}
/* oculta la hoja sin tocar el panel (cambio de día o cierre) */
function hideSheetUI(){
 sheet.classList.remove('on');sheet.hidden=true;sheet.innerHTML='';
 document.documentElement.classList.remove('cps-lock');
 if(INERT){try{const r=document.querySelector('.dashboard');if(r)r.removeAttribute('inert')}catch(e){}INERT=false}}
function closeSheet(){
 if(!CQ)return;
 const mid=CQ.m,n=CQ.n,last=CQ.last;CQ=null;hideSheetUI();
 if(n){OPEN=mid;FLASH=last}
 redraw();
 if(n){const fl=panel.querySelector('.u-f.flash')||panel.querySelector('.u-m.o');if(fl&&fl.scrollIntoView)fl.scrollIntoView({block:'nearest',behavior:'smooth'})}}

/* añade un alimento a la comida elegida y deja la hoja abierta */
function addFood(f,n,fromEditor){
 if(!CQ||!f||!(n>0))return;
 const mid=CQ.m,k=CUR;let idx=0;
 const ok=mutate((L,P)=>{const d=L[k]||(L[k]={}),arr=Array.isArray(d[mid])?d[mid]:(d[mid]=[]);
  arr.push({fid:f.id,n:f.n,m:f.m,ch:f.ch,p:f.p,g:f.g,q:n});idx=arr.length-1;
  P.rec=[f.id].concat(P.rec.filter(x=>x!==f.id)).slice(0,12)});
 if(!ok)return;
 LQ[f.id+'|'+mid]=n;LQ[f.id]=n;
 CQ.n++;CQ.flash=idx;CQ.last=mid+':'+idx;CQ.q='';CQ.sel=null;CQ.qty='';CQ.se=null;CQ.pick=false;
 const qi=$('cpQ');if(qi)qi.value='';
 redraw();paintTabs();
 const l=$('cpList');if(l)l.scrollTop=0;
 if(fromEditor&&qi)qi.focus()}

/* ---------- pintado ---------- */
/* oculta los anillos de la interfaz antigua y deja solo la tira de días (la rehace aff-alimentos.js en cada pintado) */
function trim(){try{const box=[].slice.call(hsr.children).filter(e=>e.tagName==='DIV').pop();if(!box)return;[].forEach.call(box.children,c=>{if(!c.classList.contains('days'))c.style.display='none'})}catch(e){}}
const stSig=()=>{try{const s=NUT._s();return[s.hec,s.lock,hm()]}catch(e){return 0}};
function render(force){
 trim();
 const M=model();
 if(M.k!==CUR){CUR=M.k;OPEN=null;ED=null;CPY=null;FLASH=null;if(CQ){CQ=null;hideSheetUI()}force=true}
 const nd=M.nd,sig=JSON.stringify([M.k,nd?[nd.hasPlan,nd.kjP,nd.recalc,nd.eff,nd.susp,nd.meals.map(m=>[m.id,m.n,m.hora,m.ch,m.p,m.g,m.real])]:null,M.items,stSig()]);
 if(!force&&sig===SIG)return;
 if(!force&&HT)return; /* v251: hora a medio escribir */
 SIG=sig;MD=M;
 const a=document.activeElement,fid=a&&panel.contains(a)&&a.id?a.id:null,s0=fid&&a.selectionStart!=null?a.selectionStart:null,s1=fid&&a.selectionEnd!=null?a.selectionEnd:null;
 panel.innerHTML=html(M);
 edPrev();FLASH=null;
 const f=FOCUS||(fid?{id:fid,a:s0,b:s1}:null);FOCUS=null;
 if(f){const e=$(f.id);if(e&&panel.contains(e)){e.focus();try{if(f.sel)e.select();else if(f.a!=null)e.setSelectionRange(f.a,f.b)}catch(x){}}}
 /* la hoja, si está abierta, sigue el dato nuevo; con un alimento desplegado no se rehace la lista (se perdería lo que se escribe) */
 if(CQ){paintTop();if(!CQ.sel)paintList();else cmpPrev()}}
const redraw=()=>{SIG='';render(true)};

/* vista previa de la edición en el panel */
function edPrev(){
 const i=$('cpEd');if(!i||!ED||!MD)return;const x=itemsOf(MD,ED.m)[ED.i],pv=$('cpEdPv'),sv=panel.querySelector('[data-act="sv"]');if(!x||!pv)return;
 const n=pq(i.value);if(sv)sv.disabled=!n;
 if(!n){pv.textContent='';return}
 const a=macrosOf(x,+x.q||0),b=macrosOf(x,n),s=v=>{const r=Math.round(v*10)/10;return(r>0?'+':r<0?'−':'')+fm(Math.abs(r))};
 pv.innerHTML='Variación: '+sg(Math.round(b.k)-Math.round(a.k))+' kcal · <span class="u-ch">CH '+s(b.ch-a.ch)+'</span> · <span class="u-p">P '+s(b.p-a.p)+'</span> · <span class="u-g">G '+s(b.g-a.g)+'</span>'}

/* ---------- acciones del panel ---------- */
function mutate(fn){const L=getLog(),P=getPrefs();const r=fn(L,P);if(r===false)return false;return persist(L,P)}
panel.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');if(!t||!panel.contains(t))return;
 const a=t.dataset.act,m=t.dataset.m,i=t.dataset.i,k=CUR,nd=MD&&MD.nd;
 if(a==='set'){go(8);return}
 if(!nd)return;
 if(a==='tg'){const was=!!panel.querySelector('.nh-open[data-open="'+m+'"]');OPEN=was?null:m;ED=null;CPY=null;redraw();if(!was)setTimeout(()=>{const x=panel.querySelector('.nh-open');if(x&&x.scrollIntoView)x.scrollIntoView({block:'nearest',behavior:'smooth'})},30)}
 else if(a==='gen'){const b=nsr.getElementById('regen');if(b){b.click();setTimeout(redraw,60)}}
 else if(a==='add')openSheet(m||defMeal(nd),m);
 else if(a==='fuera'){if(window.AFFFUERA)AFFFUERA.open(m)}
 else if(a==='ed'){ED={m:m,i:+i};FOCUS={id:'cpEd',sel:1};redraw()}
 else if(a==='ce'){ED=null;redraw()}
 else if(a==='sv'){const inp=$('cpEd'),n=inp?pq(inp.value):0;if(!n){if(inp)inp.focus();return}const mid=ED.m,ix=ED.i;
  if(!mutate(L=>{const it=L[k]&&L[k][mid]&&L[k][mid][ix];if(!it)return false;it.q=n}))return;
  ED=null;FLASH=mid+':'+ix;redraw()}
 else if(a==='rm'){mutate(L=>{const arr=L[k]&&L[k][m];if(!Array.isArray(arr)||!arr[+i])return false;arr.splice(+i,1);if(!arr.length)delete L[k][m]});ED=null;redraw()}
 else if(a==='cp'){CPY=CPY===m?null:m;redraw()}
 else if(a==='cpt'){const to=t.dataset.d;let n=0;
  if(!mutate(L=>{const src=L[k]&&L[k][m];if(!Array.isArray(src)||!src.length)return false;const d=L[to]||(L[to]={}),arr=Array.isArray(d[m])?d[m]:(d[m]=[]);if(src.some(it=>it&&it.est))for(let j=arr.length-1;j>=0;j--)if(arr[j]&&arr[j].est)arr.splice(j,1);src.forEach(it=>arr.push(clone(it)));n=src.length}))return;
  CPY=null;redraw();toast(n+' alimento(s) copiado(s) a '+dlab(to))}
});
panel.addEventListener('input',e=>{if(e.target.id==='cpEd')edPrev();else if(e.target.id==='cpHr'){clearTimeout(HT);HT=setTimeout(ponHora,1500)}});
panel.addEventListener('focusout',e=>{if(e.target.id==='cpHr'&&HT)ponHora()});
panel.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role="button"]')){e.preventDefault();e.target.click()}
 else if(e.key==='Enter'&&e.target.id==='cpHr'){e.preventDefault();ponHora()}
 else if(e.key==='Enter'&&e.target.id==='cpEd'){e.preventDefault();const b=panel.querySelector('[data-act="sv"]');if(b)b.click()}
 else if(e.key==='Escape'&&ED){ED=null;redraw()}});

/* ---------- acciones de la hoja ---------- */
function expand(f,focus){
 CQ.sel=f.id;CQ.qty=fq(qOf(f)||(f.m==='u'?1:100));
 paintList();paintTop();
 const g=$('cpG');
 if(g&&focus!==false){g.focus();try{g.select()}catch(x){}}
 const row=g&&g.closest('.cps-fi');if(row&&row.scrollIntoView)row.scrollIntoView({block:'nearest'})}
sheet.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');if(!t||!sheet.contains(t)||!CQ)return;
 const a=t.dataset.act,i=t.dataset.i,nd=MD&&MD.nd,k=CUR;if(!nd)return;
 if(a==='cx')closeSheet();
 else if(a==='mp'){CQ.pick=!CQ.pick;paintTop()}
 else if(a==='pm'){CQ.m=t.dataset.m;CQ.pick=false;CQ.se=null;paintTop();paintList()}
 else if(a==='tab'){CQ.tab=t.dataset.t;CQ.sel=null;paintTabs();paintList();paintTop();const l=$('cpList');if(l)l.scrollTop=0}
 else if(a==='qc'){CQ.q='';CQ.sel=null;const q=$('cpQ');if(q){q.value='';q.focus()}paintTabs();paintList();paintTop()}
 else if(a==='fx'){const f=foodById(i);if(!f)return;
  if(CQ.sel===i){CQ.sel=null;paintList();paintTop()}else expand(f)}
 else if(a==='fv'){const P=getPrefs(),x=P.fav.indexOf(i);if(x>-1)P.fav.splice(x,1);else P.fav.push(i);savePrefs(P);
  const on=P.fav.indexOf(i)>-1;t.classList.toggle('on',on);t.setAttribute('aria-pressed',String(on));t.innerHTML=ic('star',16,on)}
 else if(a==='st'){const f=foodById(CQ.sel);if(!f)return;const st=f.m==='u'?1:10,n=pq(CQ.qty)||0,v=Math.max(st,Math.round((n+(+t.dataset.d)*st)*100)/100);
  CQ.qty=fq(v);const g=$('cpG');if(g)g.value=CQ.qty;cmpPrev()}
 else if(a==='ok'){const f=foodById(CQ.sel),n=pq(CQ.qty);if(!f||!n)return;addFood(f,n,true)}
 else if(a==='qa'){const f=foodById(i),n=f?qOf(f):0;if(!f||!n)return;addFood(f,n,false)}
 else if(a==='so'&&(itemsOf(MD,CQ.m)[+i]||{}).est){const mid=CQ.m;closeSheet();if(window.AFFFUERA)AFFFUERA.open(mid)}
 else if(a==='so'){CQ.se=CQ.se===+i?null:+i;paintTop();const s=$('cpSe');if(s){s.focus();try{s.select()}catch(x){}}}
 else if(a==='sc'){CQ.se=null;paintTop()}
 else if(a==='ss'){const inp=$('cpSe'),n=inp?pq(inp.value):0;if(!n){if(inp)inp.focus();return}const mid=CQ.m,ix=CQ.se;let fid='';
  if(ix==null||!mutate(L=>{const it=L[k]&&L[k][mid]&&L[k][mid][ix];if(!it)return false;it.q=n;fid=it.fid}))return;
  if(fid){LQ[fid+'|'+mid]=n;LQ[fid]=n}
  CQ.se=null;CQ.flash=ix;redraw()}
 else if(a==='sx'){const mid=CQ.m,ix=CQ.se;
  if(ix==null||!mutate(L=>{const arr=L[k]&&L[k][mid];if(!Array.isArray(arr)||!arr[ix])return false;arr.splice(ix,1);if(!arr.length)delete L[k][mid]}))return;
  CQ.se=null;redraw()}
});
sheet.addEventListener('input',e=>{
 const t=e.target;if(!CQ)return;
 if(t.id==='cpQ'){CQ.q=t.value;CQ.sel=null;paintTabs();paintList();const l=$('cpList');if(l)l.scrollTop=0}
 else if(t.id==='cpG'){CQ.qty=t.value;cmpPrev()}
 else if(t.id==='cpSe'){const b=sheet.querySelector('[data-act="ss"]');if(b)b.disabled=!pq(t.value)}});
sheet.addEventListener('keydown',e=>{
 if(!CQ)return;const t=e.target;
 if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches('[role="button"]')){e.preventDefault();t.click();return}
 if(e.key==='Enter'){
  if(t.id==='cpG'){e.preventDefault();const b=$('cpOk');if(b&&!b.disabled)b.click()}
  else if(t.id==='cpSe'){e.preventDefault();const b=sheet.querySelector('[data-act="ss"]');if(b&&!b.disabled)b.click()}
  else if(t.id==='cpQ'){e.preventDefault();if(CQ.q.trim()){const r=sheet.querySelector('.cps-fi .cps-fr');if(r)r.click()}}}
 });
/* Escape: primero repliega lo abierto (edición de la franja, alimento desplegado, selector de comida) y después cierra; vale con el foco dentro o fuera de la hoja */
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!CQ||e.defaultPrevented)return;
 e.preventDefault();
 if(CQ.se!=null){CQ.se=null;paintTop()}
 else if(CQ.sel){CQ.sel=null;paintList();paintTop()}
 else if(CQ.pick){CQ.pick=false;paintTop()}
 else closeSheet()});

/* ---------- arranque ---------- */
AFFUI.css();
if(!document.querySelector('link[href^="aff-comidas.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='aff-comidas.css?v=132';document.head.appendChild(l)}
try{render(true)}catch(er){console.error('Comidas (panel)',er);panel.remove();sheet.remove();return}
if(!panel.firstChild){panel.remove();sheet.remove();return}
oldOut.style.display='none';trim();
/* aff-alimentos.js repinta su interfaz (oculta) ante cualquier cambio de día o de Nutrición: se aprovecha como aviso para repintar el panel */
let tm=0;
new MutationObserver(()=>{trim();if(!tm)tm=setTimeout(()=>{tm=0;try{render()}catch(er){console.error('Comidas (panel)',er)}},0)}).observe(oldOut,{childList:true});
window.CMX=Object.assign(window.CMX||{},{ing});
/* v218 · guardar o sustituir la estimación de una comida del día abierto (lo usa aff-fuera.js) */
function setEst(mid,v,est){
 const k=cur();
 const ok=mutate(L=>{const d=L[k]||(L[k]={}),arr=Array.isArray(d[mid])?d[mid]:(d[mid]=[]),it={n:'Comida estimada',m:'u',ch:v.ch,p:v.p,g:v.g,q:1,est:est},j=arr.findIndex(x=>x&&x.est);if(j>-1)arr[j]=it;else arr.push(it)});
 if(ok){OPEN=mid;redraw()}return ok}
function estOf(mid){const d=getLog()[cur()],a=d&&d[mid];return Array.isArray(a)?a.find(x=>x&&x.est)||null:null}
window.AFFCOM={setEst:setEst,estOf:estOf,day:cur,version:'v251',render:()=>render(true),ing,open:m=>{try{if(!MD||!MD.nd)render(true);if(MD&&MD.nd)openSheet(m&&MD.nd.meals.some(x=>x.id===m)?m:defMeal(MD.nd))}catch(e){}},close:()=>closeSheet()};
}catch(e){console.error('Comidas (aff-comidas.js)',e)}})();
