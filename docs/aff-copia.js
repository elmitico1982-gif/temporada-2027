/* AFF · aff-copia.js (v264, M17) · Copia de seguridad completa: qué lleva, comparar, restaurar y sumar
   Sustituye al bloque de copia de aff-extras.js. El formato del archivo no cambia ({aff_backup:1, app, fecha, claves}): valen las copias de cualquier versión.
   Las claves salen de aff-claves.js. Va después de aff-claves.js y antes de aff-extras.js y aff-cierre.js. También lo carga configurar.html (sin tarjeta) para arrancar un móvil con una copia.
   - Restaurar: comprueba todos los apartados, descarga antes una copia de lo actual y escribe todo o nada. Lo que la copia no lleva se queda como está.
     Si aquí un registro con fecha propia (sector, ruta, chequeo…) es más reciente o está borrado, el restaurado se marca como nuevo: así la sincronización no lo deshace.
     Si la copia es anterior a un cierre de temporada, se quita la marca de cierre pendiente.
   - Sumar: añade los sectores, pasos y rutas que faltan. No cambia ni borra nada de lo que hay.
   - «affcopia-v1» = {ts, n:{recuentos}} de la última copia descargada aquí. No empieza por «aff-»: no viaja en la copia ni en la sincronización.
   API: window.AFFCOPIA {crear, bajar, recuento, filas, lee, aplicar, sumar, huella, cambios, temporadas, tempDe, marcas, version}. Marcha atrás: la de la v263. */
(function(){try{
if(window.AFFCOPIA||!window.AFFKEYS)return;
const S='aff-sectores-v1',RU='aff-rutas-v1',ULT='affcopia-v1',CIE='aff-cierre-v1',TS=['lts','foodsts','comidasts'];
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const js=t=>{try{return JSON.parse(t)}catch(e){return null}};
const esO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),nk=o=>esO(o)?Object.keys(o).length:0,len=a=>Array.isArray(a)?a.length:0;
const vivos=o=>esO(o)?Object.keys(o).filter(k=>o[k]&&!o[k].del):[];
const iso=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10),hoy=()=>iso(Date.now());
const lleno=v=>v!==''&&v!=null&&isFinite(v);

/* ---------- qué hay: claves = {clave: texto} o nada (este dispositivo) ---------- */
function recuento(claves){
 const T=k=>claves?(typeof claves[k]==='string'?claves[k]:null):get(k),J=k=>js(T(k)),hay=k=>T(k)!=null;
 const u=J('upl')||{},b=J('aff-base-v1')||{},s=J(S),r=J(RU),f=J('aff-ficha-v1'),z=J('fz2'),pl=J('aff-cycle-planner-v1'),q=J('aff-chequeo-v1'),nh=J('aff-nuthist-v1');
 const vs=s?vivos(s.s):[],c={};
 if(hay(S)){c.sect=vs.length;c.pasos=s?vivos(s.p).filter(k=>vs.includes(s.p[k].s)).length:0}
 if(hay(RU))c.rutas=r?vivos(r.r).length:0;
 if(hay('upl')||hay('aff-base-v1'))c.pruebas=len(u.ev)||len(b.EV);
 if(hay('aff-ficha-v1'))c.fichas=f&&esO(f.d)?Object.values(f.d).filter(x=>x&&!x.del&&(x.f||x.r||x.rp||x.cm)).length:0;
 if(hay('aff-cycle-planner-v1'))c.ciclo=pl&&pl.generated?1:0;
 if(hay('upl')){c.turnos=nk(u.turnos&&u.turnos.d);c.bien=len(u.bie)}
 if(hay('fz2'))c.fuerza=esO(z)?Object.values(z).filter(x=>x&&Array.isArray(x.ex)&&x.ex.some(e=>e&&(lleno(e.s)||(e.sets||[]).some(y=>y&&y.ok)))).length:0;
 if(hay('ftpreg'))c.ftp=len(J('ftpreg'));
 if(hay('comidas'))c.comidas=nk(J('comidas'));
 if(hay('aff-nuthist-v1'))c.nhist=nh?nk(nh.d):0;
 if(hay('foods'))c.foods=len(J('foods'));
 if(hay('aff-chequeo-v1'))c.cheq=q?nk(q.d):0;
 c.ajustes=['aff-niveles-act','aff-niveles-par','aff-sudor-v1','aff-gasto-v1','recalc-nutri-v1','avit'].some(hay)?1:0;
 return c}
/* filas de «Ahora / En la copia» */
const ROT=[['sect','Sectores','sector','sectores'],['pasos','Pasos por sectores','paso','pasos'],['rutas','Rutas','ruta','rutas'],['pruebas','Pruebas','prueba','pruebas'],['fichas','Fichas de prueba','ficha','fichas'],['fuerza','Sesiones de fuerza','sesión de fuerza','sesiones de fuerza'],['ftp','Registros de FTP','registro de FTP','registros de FTP'],['turnos','Días con turno','día con turno','días con turno'],['comidas','Días de comidas','día de comidas','días de comidas'],['nhist','Historial de Nutrición','día de historial','días de historial'],['foods','Alimentos propios','alimento','alimentos'],['bien','Días de bienestar','día de bienestar','días de bienestar'],['cheq','Días de chequeo','día de chequeo','días de chequeo']];
const nd=(n,a,b)=>n+' '+(n===1?a:b),une=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' y '+L[L.length-1];
const v0=x=>x==null?0:x;
function filas(c){return[['Sectores',v0(c.sect)+(c.pasos?', con '+nd(c.pasos,'paso','pasos'):'')],['Rutas',v0(c.rutas)],['Pruebas y fichas',v0(c.pruebas)+' y '+v0(c.fichas)],['Planificador y turnos',(c.ciclo?'1 ciclo':'Sin ciclo')+', '+nd(v0(c.turnos),'día','días')],
  ['Fuerza',nd(v0(c.fuerza),'sesión','sesiones')],['FTP',nd(v0(c.ftp),'registro','registros')],['Comidas e historial',v0(c.comidas)+' y '+nd(v0(c.nhist),'día','días')],['Alimentos propios',v0(c.foods)],['Bienestar y chequeo',v0(c.bien)+' y '+nd(v0(c.cheq),'día','días')],['Niveles, sudoración y ajustes',c.ajustes?'Sí':'Sin datos']]}
/* lo añadido desde la última copia, solo en lo que registras tú */
function anadido(c,n){return ROT.filter(r=>['sect','pasos','rutas','pruebas','fuerza','ftp','comidas'].includes(r[0])&&n[r[0]]!=null&&v0(c[r[0]])>n[r[0]]).map(r=>nd(c[r[0]]-n[r[0]],r[2],r[3]))}

/* ---------- archivo ---------- */
function crear(){const claves={};AFFKEYS.list().forEach(k=>{const v=get(k);if(v!=null)claves[k]=v});return{aff_backup:1,app:'AFF Temporada 2027',fecha:new Date().toISOString(),claves}}
function bajar(nombre,o){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},4000)}
const JSN=['upl','fz2','ftpreg','chk','avit','cmpf','foods','comidas','recalc-nutri-v1','aa-avit-v1','aff-cycle-planner-v1',S,RU,'aff-ficha-v1','aff-chequeo-v1','aff-nuthist-v1','aff-base-v1','aff-calor-dia-v1'];
/* devuelve {claves, ks, fecha} o lanza un error con el motivo */
function lee(txt){
 const j=js(txt);if(!j)throw Error('El archivo no es una copia válida (no se puede leer).');
 if(j.aff_backup!==1||!esO(j.claves))throw Error('Este archivo no es una copia completa de AFF.');
 const ks=Object.keys(j.claves).filter(k=>AFFKEYS.ok(k)&&typeof j.claves[k]==='string');
 if(!ks.length)throw Error('La copia no contiene datos reconocibles.');
 ks.forEach(k=>{const t=j.claves[k],o=js(t),mal=JSN.includes(k)||/^\s*[\[{]/.test(t)?o==null&&t.trim()!=='null':false,
   forma=(k===S&&!(o&&esO(o.s)&&esO(o.p)))||(k===RU&&!(o&&esO(o.r)))||(k==='upl'&&!esO(o));
  if(mal||forma)throw Error('La copia está dañada en el apartado «'+k+'». No se ha modificado nada.')});
 return{claves:j.claves,ks,fecha:j.fecha||null}}

/* el registro restaurado que aquí es más reciente (o está borrado) pasa a tener la fecha de ahora */
const num=v=>typeof v==='number'&&isFinite(v);
function refecha(n,a,t){
 if(!esO(n)||!esO(a))return;
 if(num(n.t)&&num(a.t)&&a.t>=n.t&&JSON.stringify(n)!==JSON.stringify(a))n.t=t;
 Object.keys(n).forEach(k=>refecha(n[k],a[k],t))}
const FECHA=[S,RU,'aff-sesruta-v1','aff-chequeo-v1','aff-deficit-rec-v1','aff-ingesta-v1','aff-dura-ch-v1','aff-nuthist-v1','aff-sudor-v1','aff-ficha-v1','aff-gasto-v1','aff-calor-dia-v1'];
/* escribe todo o nada; w = {clave: texto, o null para quitarla} */
function escribe(w){const prev={};
 const pon=(k,v)=>{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)};
 try{Object.keys(w).forEach(k=>{prev[k]=get(k);pon(k,w[k])})}
 catch(e){const P=Object.keys(prev);P.forEach(k=>{try{localStorage.removeItem(k)}catch(x){}});P.forEach(k=>{try{if(prev[k]!=null)pon(k,prev[k])}catch(x){}});
  throw Error('No se pudo guardar (almacenamiento lleno o bloqueado). No se ha modificado nada.')}}
function aplicar(c){const w={},t=Date.now();
 c.ks.forEach(k=>{let v=c.claves[k];if(FECHA.includes(k)&&get(k)!=null){const n=js(v),a=js(get(k));if(n&&a){refecha(n,a,t);v=JSON.stringify(n)}}w[k]=v});
 TS.forEach(k=>{if(k in w)w[k]=String(t)});
 if(!c.ks.includes(CIE)&&get(CIE)!=null&&c.ks.includes('upl'))w[CIE]=null;
 escribe(w);return c.ks.length}
/* une sectores, pasos y rutas de la copia; solo = true no guarda, solo cuenta */
function sumar(c,solo){
 const t=Date.now(),n={sect:0,pasos:0,rutas:0},w={},cs=js(c.claves[S]),cr=js(c.claves[RU]);
 const entra=(o,k,x)=>{const y=o[k];if(y&&!y.del)return false;o[k]=y?Object.assign({},x,{t}):x;return true};
 if(cs&&esO(cs.s)&&esO(cs.p)){const a=js(get(S)),o=a&&esO(a.s)&&esO(a.p)?a:{v:1,s:{},p:{}};
  vivos(cs.s).forEach(k=>{if(entra(o.s,k,cs.s[k]))n.sect++});
  vivos(cs.p).forEach(k=>{const p=cs.p[k];if(!o.s[p.s]||o.s[p.s].del)return;
   if(vivos(o.p).some(q=>q!==k&&o.p[q].s===p.s&&Math.abs(o.p[q].a-p.a)<120))return; /* el mismo paso, con otro origen */
   if(entra(o.p,k,p))n.pasos++});
  if(n.sect||n.pasos)w[S]=JSON.stringify(o)}
 if(cr&&esO(cr.r)){const a=js(get(RU)),o=a&&esO(a.r)?a:{v:1,r:{}};vivos(cr.r).forEach(k=>{if(entra(o.r,k,cr.r[k]))n.rutas++});if(n.rutas)w[RU]=JSON.stringify(o)}
 if(!solo&&Object.keys(w).length)escribe(w);
 return n}
const txtSuma=n=>une([['sect',2,3],['pasos',2,3],['rutas',2,3]].filter(x=>n[x[0]]).map(x=>{const r=ROT.find(q=>q[0]===x[0]);return nd(n[x[0]],r[2],r[3])}));

/* ---------- huella del archivo de cierre: por apartados, sin lo que la web rellena sola ---------- */
const H=s=>{let a=5381;for(let i=0;i<s.length;i++)a=(a*33^s.charCodeAt(i))|0;return(a>>>0).toString(36)};
function huella(){
 const marc=o=>esO(o)?Object.keys(o).sort().map(k=>k+':'+((o[k]&&o[k].t)||0)).join():'',u=js(get('upl'))||{},s=js(get(S))||{},r=js(get(RU))||{},o={};
 o['Sectores y pasos']=marc(s.s)+'|'+marc(s.p);o['Rutas']=marc(r.r);o['Fuerza']=get('fz2')||'';o['Comidas']=get('comidas')||'';o['Registro de FTP']=get('ftpreg')||'';o['Alimentos']=get('foods')||'';
 o['Pruebas']=JSON.stringify([u.ev||null,u.eventDetails||null]);o['Turnos']=JSON.stringify(u.turnos&&u.turnos.d||null);
 o['Actividades']=((u.cal&&u.cal.act)||[]).length+'/'+((u.tem&&u.tem.act&&u.tem.act.rd)||[]).length;o['Bienestar']=String(((u.bie)||[]).length);
 const q=js(get('aff-chequeo-v1'));o['Chequeo']=marc(q&&q.d);
 Object.keys(o).forEach(k=>{o[k]=H(o[k])});return o}
/* apartados que han cambiado desde fp; null = no se puede saber (archivo de otra versión) */
function cambios(fp){if(!esO(fp))return null;const a=huella();return Object.keys(a).filter(k=>a[k]!==fp[k])}

/* ---------- temporadas y marcas de los sectores ---------- */
const RI=/^\d{4}-\d{2}-\d{2}$/,anyo=i=>+i.slice(0,4)+(+i.slice(5,7)>=7?1:0);
/* de la más nueva a la más antigua: la actual y las cerradas en la web */
function temporadas(){
 const s0=typeof SEASON0==='string'?SEASON0:'',c=typeof UP!=='undefined'&&UP&&UP.seasonConfig&&UP.seasonConfig.cerradas,L=[];
 if(RI.test(s0))L.push({ini:s0,fin:'9999',n:'Temporada '+anyo(s0),act:1});
 (Array.isArray(c)?c:[]).forEach(x=>{if(x&&RI.test(String(x.inicio))&&x.inicio<s0)L.push({ini:x.inicio,fin:RI.test(String(x.hasta))?x.hasta:s0,n:'Temporada '+anyo(x.inicio)})});
 return L.sort((a,b)=>a.ini<b.ini?1:-1)}
const tempDe=(d,T)=>(T||temporadas()).find(x=>d>=x.ini&&d<=x.fin)||{ini:'',n:'Anteriores'};
const dPaso=p=>new Date(p.a*1000).toISOString().slice(0,10);
/* mejor paso de cada sector entre dos fechas */
function marcas(desde,hasta){const o=js(get(S));if(!o||!esO(o.s)||!esO(o.p))return[];
 return vivos(o.s).map(k=>{const P=vivos(o.p).map(q=>o.p[q]).filter(p=>p.s===k&&dPaso(p)>=desde&&dPaso(p)<=hasta).sort((a,b)=>a.T-b.T),s=o.s[k];
  return P.length?{sector:s.n,km:Math.round(s.len/100)/10,pasos:P.length,fecha:dPaso(P[0]),segundos:P[0].T,vatios:P[0].w,ppm:P[0].hr}:null}).filter(Boolean).sort((a,b)=>a.sector.localeCompare(b.sector,'es'))}

window.AFFCOPIA={crear,bajar,recuento,filas,lee,aplicar,sumar,huella,cambios,temporadas,tempDe,marcas,version:264};

/* ===================== tarjeta de Settings ===================== */
const host=document.getElementById('bkp');if(!host)return;
const E=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fd=t=>{const d=new Date(t);return d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'})};
let C=null,MSG='',KM='';
function msg(t,k){MSG=t||'';KM=k||'';const e=document.getElementById('bkpm');if(e){e.textContent=MSG;e.className='cs-m '+KM}}
function ultima(c){
 const t=+get('aff-backup-ts')||0;if(!t)return'<p class="cs-av">Aún no has descargado ninguna copia en este dispositivo.</p>';
 const u=js(get(ULT)),n=u&&u.ts===t?anadido(c,u.n||{}):[];
 return'<p class="'+(n.length?'cs-av':'cs-ok')+'"><b>Última copia: '+E(fd(t))+'.</b>'+(n.length?' Desde entonces has añadido '+E(une(n))+'.':'')+'</p>'}
const boton=(a,t,p,x)=>'<button type="button" class="cs-b'+(p?' cs-p':'')+'" data-a="'+a+'"'+(x||'')+'>'+t+'</button>';
function draw(){
 const c=recuento();
 if(C){host.innerHTML=comparar(c);return}
 host.innerHTML='<div class="cs">'+ultima(c)+'<h3>Qué lleva</h3><dl>'+filas(c).map(f=>'<div><dt>'+E(f[0])+'</dt><dd>'+E(f[1])+'</dd></div>').join('')+'</dl>'
  +'<h3>Qué no lleva</h3><p class="cs-n">La frase de los datos, el token de GitHub y la clave de Intervals. Guárdalos aparte: en un móvil nuevo te los pedirá.</p>'
  +'<p class="cs-av">El archivo no va cifrado e incluye el trazado de tus rutas y sectores. No lo compartas.</p>'
  +'<p id="bkpm" class="cs-m '+KM+'" role="status">'+E(MSG)+'</p><div class="cs-f">'+boton('exp','Descargar copia completa',1)+'<label class="cs-b">Restaurar copia<input type="file" id="bkpf" accept=".json,application/json"></label></div></div>'}
function comparar(a){
 const b=recuento(C.claves),F=ROT.filter(r=>a[r[0]]!=null||b[r[0]]!=null),menos=F.some(r=>b[r[0]]!=null&&b[r[0]]<v0(a[r[0]])),falta=F.some(r=>b[r[0]]==null),s=txtSuma(sumar(C,true));
 return'<div class="cs"><h3>'+(C.fecha?'Copia del '+E(fd(C.fecha)):'Copia sin fecha')+'</h3><p class="cs-n">Compara antes de restaurar. Aún no ha cambiado nada.</p>'
  +'<table><thead><tr><th><span class="cs-o">Apartado</span></th><th>Ahora</th><th>En la copia</th></tr></thead><tbody>'+F.map(r=>'<tr><td>'+E(r[1])+'</td><td>'+(a[r[0]]==null?'—':a[r[0]])+'</td><td'+(b[r[0]]!=null&&b[r[0]]<v0(a[r[0]])?' class="cs-me"':'')+'>'+(b[r[0]]==null?'—':b[r[0]])+'</td></tr>').join('')+'</tbody></table>'
  +(menos?'<p class="cs-av">En rojo, lo que tiene menos que ahora.</p>':'')+(falta?'<p class="cs-n">«—»: la copia no lleva ese apartado y se queda lo de ahora.</p>':'')
  +'<p class="cs-n">«Restaurar todo» sustituye lo de ahora y también los ajustes. Antes se descarga una copia de lo actual, por si quieres volver.</p>'
  +'<p class="cs-n">'+(s?'Sumar añadiría '+E(s)+', sin tocar lo demás.':'No hay sectores ni rutas que sumar: ya los tienes todos o la copia no los lleva.')+'</p>'
  +'<p id="bkpm" class="cs-m '+KM+'" role="status">'+E(MSG)+'</p><div class="cs-f cs-col">'+boton('yes','Restaurar todo',1)+(s?boton('sum','Sumar solo sectores y rutas'):'')+boton('no','Cancelar')+'</div></div>'}
function apunta(){const t=Date.now();try{localStorage.setItem('aff-backup-ts',String(t));localStorage.setItem(ULT,JSON.stringify({ts:t,n:recuento()}))}catch(e){}}
function recarga(t){try{sessionStorage.setItem('affcopia-ok',t)}catch(e){}location.reload()}
let ocupado=false;
const HAZ={
 exp(){const o=crear(),n=Object.keys(o.claves).length;if(!n)return msg('No hay datos guardados que exportar.','mal');bajar('AFF_copia_completa_'+hoy()+'.json',o);apunta();MSG='Copia descargada.';KM='bien';draw();try{bell()}catch(e){}},
 yes(){if(ocupado)return;ocupado=true;host.querySelectorAll('button').forEach(b=>{b.disabled=true});
  const o=crear();if(Object.keys(o.claves).length)bajar('AFF_antes_de_restaurar_'+hoy()+'.json',o);
  msg('Descargando lo actual y restaurando…');
  /* pausa para que el navegador reciba la descarga; se escribe y se recarga sin espera, para que ningún módulo pise lo restaurado */
  setTimeout(()=>{try{aplicar(C);recarga('Copia restaurada')}catch(e){ocupado=false;MSG=e.message;KM='mal';draw()}},1200)},
 sum(){if(ocupado)return;try{const t=txtSuma(sumar(C));ocupado=true;recarga('Añadido: '+t)}catch(e){msg(e.message,'mal')}},
 no(){C=null;MSG='Restauración cancelada. No ha cambiado nada.';KM='';draw()}};
host.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)HAZ[b.dataset.a]()});
host.addEventListener('change',e=>{const i=e.target;if(i.id!=='bkpf'||!i.files[0])return;const f=i.files[0];i.value='';msg('Leyendo la copia…');
 f.text().then(t=>{C=lee(t);MSG='';KM='';draw();host.closest('.card').scrollIntoView({block:'start'})}).catch(x=>{C=null;MSG=x&&x.message||'No se pudo leer el archivo.';KM='mal';draw()})});
/* los recuentos cambian mientras se usa la web */
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===8&&d.v==='copia'&&!ocupado)draw()});
draw();
try{const t=sessionStorage.getItem('affcopia-ok');if(t){sessionStorage.removeItem('affcopia-ok');setTimeout(()=>{try{affToast(t)}catch(e){}},400)}}catch(e){}
}catch(e){console.error('aff-copia',e)}})();
