/* AFF · Sincronización entre dispositivos (v96, ajuste 2.1)
   Settings → «Sincronización entre dispositivos». Mantiene al día los datos del móvil y del ordenador a través de un gist SECRETO de GitHub.
   - Los datos se cifran en el dispositivo (AES-256-GCM, clave derivada de una frase con PBKDF2) y se comprimen (gzip) antes de subirse:
     GitHub solo guarda texto ilegible. Un gist secreto NO es privado (cualquiera con su URL lo lee); el cifrado es lo que protege los datos.
   - El token de GitHub y la frase se guardan solo en este dispositivo (localStorage «aff-sync-v1»). No van en la copia de seguridad ni en el gist.
   - Cada clave de datos se compara por separado con su estado en la última sincronización (hash): si solo cambió aquí, se sube; si solo cambió
     en la nube, se baja; si cambió en los dos sitios, es un conflicto y decide el usuario. «upl» (temporada, calendario, bienestar…) se fusiona
     campo a campo: los datos que llegan de la Action de GitHub (cal, tem, bie, ren) se resuelven por la fecha de su última carga.
   - Aplicar datos de la nube SIEMPRE recarga la página (los módulos guardan estado en memoria y lo reescribirían). Solo se hace al abrir la web,
     al pulsar «Sincronizar ahora» o al elegir en un conflicto; en segundo plano solo se suben cambios locales.
   - No se toca aff-core.js ni aff-extras.js. La copia manual de Settings («Copia de seguridad completa») sigue funcionando igual.
   v140: la copia de seguridad que se descarga antes de usar los datos de la nube toma sus claves de aff-claves.js (window.AFFKEYS), igual que la copia completa de Settings
   (antes llevaba una lista propia de 18 claves que «Restaurar copia» no aceptaba entera). Las claves que se SINCRONIZAN no cambian. Sin aff-claves.js, la lista de 18 de siempre.
   Se carga la última (después de aff-extras.js). */
(function(){try{
const host=document.getElementById('sync');
if(!host||!window.localStorage)return;
const LS=window.localStorage,CK='aff-sync-v1',FILE='aff-sync.json',PFX='AFF sync v1',API='https://api.github.com',IT=150000,NOW=()=>Date.now();
/* claves que se sincronizan. No: theme, avmode y chk (preferencias de cada dispositivo), aa-avit-plan-v1 y aff-dia-v1 (estados que la web regenera sola) ni las marcas de tiempo lts/foodsts/comidasts */
const SYNC=['upl','fz2','ftpreg','avit','aa-avit-v1','cmpf','foods','comidas','recalc-nutri-v1','aff-cycle-planner-v1','aff-chequeo-v1','aff-deficit-rec-v1','aff-ingesta-v1','aff-ficha-v1','aff-turnorend-v1','aff-sudor-v1','aff-dura-ch-v1','aff-gasto-v1','aff-sectores-v1','aff-nuthist-v1','aff-rutas-v1','aff-sesruta-v1','aff-calor-dia-v1'],SET=new Set(SYNC);
/* copia de seguridad de seguridad antes de sustituir datos locales: mismo formato que «Descargar copia completa» (v140: mismas claves, las de aff-claves.js) */
const COPY0=['upl','fz2','lts','ftpreg','chk','avit','cmpf','theme','foods','foodsts','comidas','comidasts','recalc-nutri-v1','aa-avit-v1','aa-avit-plan-v1','aff-dia-v1','aff-cycle-planner-v1','aff-deficit-rec-v1','aff-ingesta-v1','aff-ficha-v1','aff-turnorend-v1','aff-sudor-v1','aff-dura-ch-v1','aff-gasto-v1','aff-sectores-v1','aff-nuthist-v1','aff-rutas-v1','avmode','aff-sesruta-v1','aff-calor-dia-v1'];
const copyKeys=()=>{try{if(window.AFFKEYS&&typeof AFFKEYS.list==='function')return AFFKEYS.list()}catch(e){}return COPY0};
const NAMES={'aff-calor-dia-v1':'Nivel de calor por día',upl:'Temporada, calendario, bienestar y pruebas',fz2:'Registro de fuerza',ftpreg:'Registro de FTP',avit:'Avituallamiento por duración','aa-avit-v1':'Avituallamiento según el entrenamiento',cmpf:'Comidas recientes y favoritas',foods:'Base de alimentos',comidas:'Comidas registradas','recalc-nutri-v1':'Nutrición','aff-cycle-planner-v1':'Planificador','aff-chequeo-v1':'Chequeo al levantarse','aff-deficit-rec-v1':'Déficit según recuperación','aff-ingesta-v1':'Aviso de ingesta baja','aff-ficha-v1':'Fichas de prueba','aff-turnorend-v1':'Rendimiento según el turno','aff-sudor-v1':'Sudoración','aff-dura-ch-v1':'CH por salida (durabilidad)','aff-gasto-v1':'Gasto real estimado','aff-sectores-v1':'Sectores','aff-nuthist-v1':'Historial de Nutrición','aff-rutas-v1':'Rutas','aff-sesruta-v1':'Ruta de la sesión'};
/* marca de tiempo que las demás partes de la web comparan con su copia remota de Claude: se refresca al bajar datos */
const TSK={upl:'lts',fz2:'lts',ftpreg:'lts',foods:'foodsts',comidas:'comidasts',cmpf:'comidasts'};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=k=>{try{return LS.getItem(k)}catch(e){return null}};
const cfg=()=>{try{return JSON.parse(get(CK)||'{}')||{}}catch(e){return{}}};
const setCfg=p=>{const c=Object.assign(cfg(),p);try{LS.setItem(CK,JSON.stringify(c))}catch(e){}return c};
const linked=c=>!!(c&&c.token&&c.gist&&c.pass);
const rid=()=>Math.random().toString(36).slice(2,8);
const toast=(t,k)=>{try{if(typeof window.affToast==='function')window.affToast(t,k)}catch(e){}};
const td=()=>new Date(NOW()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const ago=t=>{if(!t)return'nunca';const m=Math.round((NOW()-t)/6e4);return m<1?'hace un momento':m<60?'hace '+m+' min':m<1440?'hace '+Math.round(m/60)+' h':'hace '+Math.round(m/1440)+' d'};

/* ---------- huellas estables (claves de objeto ordenadas) ---------- */
const canon=v=>v!==null&&typeof v==='object'?(Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}'):JSON.stringify(v);
const H=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const hv=s=>{if(s==null)return'-';let o;try{o=JSON.parse(s)}catch(e){return H(String(s))}return H(canon(o))};
const hf=v=>v===undefined?'-':H(canon(v));
const fieldH=s=>{try{const o=JSON.parse(s);if(o&&typeof o==='object'&&!Array.isArray(o)){const r={};Object.keys(o).forEach(f=>{r[f]=hf(o[f])});return r}}catch(e){}return null};
const localVals=()=>{const o={};SYNC.forEach(k=>{o[k]=get(k)});return o};
const hashes=o=>{const h={};SYNC.forEach(k=>{h[k]=hv(o[k])});return h};

/* ---------- cifrado y compresión ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const pipe=async(u,S)=>{const s=new S('gzip'),w=s.writable.getWriter();w.write(u);w.close();return new Uint8Array(await new Response(s.readable).arrayBuffer())};
const can=()=>!!(window.crypto&&crypto.subtle&&window.isSecureContext!==false);
async function dk(pass,salt,it){const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function pack(obj,pass){
 if(!can())throw new Error('Este navegador no permite cifrar (abre la web por https).');
 let u=new TextEncoder().encode(JSON.stringify(obj));const z=typeof CompressionStream==='function';if(z)u=await pipe(u,CompressionStream);
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await dk(pass,salt,IT);
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,u));
 return JSON.stringify({aff_sync:2,z:z?1:0,it:IT,salt:b64(salt),iv:b64(iv),data:b64(ct)})}
async function unpack(text,pass){
 let j;try{j=JSON.parse(text)}catch(e){throw new Error('El gist no tiene el formato esperado.')}
 if(!j||j.aff_sync!==2||!j.data)throw new Error('El gist no tiene el formato esperado (¿lo escribió una versión más reciente de la web?).');
 if(!can())throw new Error('Este navegador no permite descifrar (abre la web por https).');
 let u;
 try{const k=await dk(pass,unb64(j.salt),j.it||IT);u=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.iv)},k,unb64(j.data)))}
 catch(e){const x=new Error('La frase de cifrado no coincide con la de los datos de la nube.');x.code='pass';throw x}
 if(j.z){if(typeof DecompressionStream!=='function')throw new Error('Este navegador no puede descomprimir los datos.');u=await pipe(u,DecompressionStream)}
 return JSON.parse(new TextDecoder().decode(u))}
async function mkText(vals,c,t){const claves={};SYNC.forEach(k=>{if(vals[k]!=null)claves[k]=vals[k]});return pack({app:'AFF Temporada 2027',updated:t,device:c.device,claves},c.pass)}

/* ---------- API de GitHub ---------- */
async function gh(c,path,opt){
 let r;
 try{r=await fetch(API+path,Object.assign({},opt,{headers:Object.assign({'Accept':'application/vnd.github+json','Authorization':'Bearer '+c.token},opt&&opt.body?{'Content-Type':'application/json'}:{})}))}
 catch(e){const x=new Error('Sin conexión con GitHub.');x.offline=true;throw x}
 if(!r.ok){const m=r.status===401?'El token no es válido o ha caducado.':r.status===403||r.status===429?'GitHub ha rechazado la petición (el token necesita el permiso «gist», o se ha superado el límite de uso).':r.status===404?'No se encuentra el gist. Si lo borraste, desconecta y vuelve a conectar.':'GitHub ha respondido con el error '+r.status+'.';const x=new Error(m);x.status=r.status;throw x}
 return r.json()}
const parseVer=d=>{const m=/^AFF sync v1 · (\d+) · /.exec(d||'');return m?+m[1]:0};
async function remoteGet(c){
 const g=await gh(c,'/gists/'+c.gist),f=g.files&&g.files[FILE];
 if(!f)throw new Error('El gist no contiene el archivo de sincronización.');
 return{ver:parseVer(g.description),text:async()=>{let t=f.content;if(f.truncated||typeof t!=='string'){const r=await fetch(f.raw_url);if(!r.ok)throw new Error('No se ha podido leer el contenido del gist.');t=await r.text()}return t}}}

/* ---------- fusión de «upl» campo a campo ---------- */
/* bf = huellas por campo de la última sincronización. Devuelve el JSON fusionado o null si hay un campo que no se puede resolver solo. */
function mergeUpl(ls,rs,bf){
 let l,r;try{l=JSON.parse(ls);r=JSON.parse(rs)}catch(e){return null}
 if(!l||!r||typeof l!=='object'||typeof r!=='object'||Array.isArray(l)||Array.isArray(r))return null;
 bf=bf||{};const out={},DATA=['cal','tem','bie','ren'];
 const fs=Object.keys(l).concat(Object.keys(r).filter(k=>!(k in l)));
 for(const f of fs){
  const a=hf(l[f]),b=hf(r[f]);
  if(a===b){if(l[f]!==undefined)out[f]=l[f];continue}
  if(f==='upd'){const u=Object.assign({},l.upd,r.upd);Object.keys(u).forEach(k=>{const x=(l.upd||{})[k],y=(r.upd||{})[k];u[k]=x&&y?(x>y?x:y):(x||y)});out.upd=u;continue}
  const c=bf[f];let t;
  if(c!==undefined&&a===c)t='r';else if(c!==undefined&&b===c)t='l';
  /* v209: ajustes del plan de sueño (UP.sueno): gana el guardado más reciente */
  else if(f==='sueno'){const x=l[f],y=r[f];t=!x?'r':!y?'l':(+x.t||0)>=(+y.t||0)?'l':'r'}
  else if(DATA.includes(f)){const x=(l.upd||{})[f],y=(r.upd||{})[f];if(x&&y)t=x<y?'r':'l';else return null} /* v249: misma fecha, lo de este dispositivo (se vuelve a descargar al abrir); antes, conflicto */
  else return null;
  const v=t==='l'?l[f]:r[f];if(v!==undefined)out[f]=v}
 return JSON.stringify(out)}

/* v207 · chequeo al levantarse: unión por fecha; en una misma fecha gana la respuesta más reciente. «desde» = corte del cierre de temporada. */
function mergeChk(ls,rs){
 let l,r;try{l=JSON.parse(ls);r=JSON.parse(rs)}catch(e){return null}
 if(!l||!r||!l.d||!r.d)return null;
 const desde=[l.desde||'',r.desde||''].sort()[1],d={};
 [l.d,r.d].forEach(o=>Object.keys(o).forEach(k=>{if(k>=desde&&(!d[k]||(+o[k].t||0)>(+d[k].t||0)))d[k]=o[k]}));
 return JSON.stringify(desde?{v:1,desde,d}:{v:1,d})}

/* v232 · sudoración: unión por fecha y por salida; gana lo más reciente (lo borrado queda como marca). */
function mergeSud(ls,rs){
 try{const a=JSON.parse(ls),b=JSON.parse(rs);if(!a||!b||!a.d||!b.d)return null;
  const o=Object.assign({},(b.tc||0)>(a.tc||0)?b:a,{v:1,d:{}});
  Object.keys(Object.assign({},a.d,b.d)).forEach(f=>{const x=a.d[f]||{},y=b.d[f]||{},p=(y.tp||0)>(x.tp||0)?y:x,r=Object.assign({},y,x),M=Object.assign({},y.m,x.m);
   Object.keys(M).forEach(id=>{const u=x.m&&x.m[id],w=y.m&&y.m[id];if(u&&w)M[id]=(w.t||0)>(u.t||0)?w:u});
   if(Object.keys(M).length)r.m=M;
   if(p.tp){r.tp=p.tp;if(p.pre==null)delete r.pre;else r.pre=p.pre}
   o.d[f]=r});
  return JSON.stringify(o)}catch(e){return null}}
/* v236 · CH por salida: unión por actividad; gana lo más reciente (lo borrado queda como g:null). */
function mergeDura(ls,rs){
 try{const a=JSON.parse(ls),b=JSON.parse(rs);if(!a||!b||!a.d||!b.d)return null;
  const d=Object.assign({},a.d);Object.keys(b.d).forEach(k=>{if(!d[k]||(+b.d[k].t||0)>(+d[k].t||0))d[k]=b.d[k]});
  return JSON.stringify({v:1,d})}catch(e){return null}}
/* v248 · sectores (s) y pasos (p): unión por id; gana lo más reciente (lo borrado queda como del:1).
   v263: la altitud del sector (al, ao) se rellena sin subir t; el registro que gana la toma del otro si la suya falta
   o es peor (salida «s» por delante de mapa «m»). A igual t y origen se elige siempre la misma, venga de donde venga. */
function mergeSect(ls,rs){
 try{const a=JSON.parse(ls),b=JSON.parse(rs);if(!a||!b||!a.s||!b.s||!a.p||!b.p)return null;
  const u=(x,y)=>{const d=Object.assign({},x);Object.keys(y).forEach(k=>{if(!d[k]){d[k]=y[k];return}
    const n=(+y[k].t||0)>(+d[k].t||0),w=n?y[k]:d[k],o=n?d[k]:y[k],r=q=>q.al?q.ao==='s'?2:1:0;
    d[k]=!w.del&&!o.del&&(r(o)>r(w)||(r(o)&&r(o)===r(w)&&(+o.t||0)===(+w.t||0)&&String(o.al)<String(w.al)))?Object.assign({},w,{al:o.al,ao:o.ao}):w});return d};
  return JSON.stringify({v:1,s:u(a.s,b.s),p:u(a.p,b.p)})}catch(e){return null}}
/* v259 · rutas: unión por id; gana lo más reciente (lo borrado queda como del:1). */
function mergeRutas(ls,rs){
 try{const a=JSON.parse(ls),b=JSON.parse(rs);if(!a||!b||!a.r||!b.r)return null;
  const d=Object.assign({},a.r);Object.keys(b.r).forEach(k=>{if(!d[k]||(+b.r[k].t||0)>(+d[k].t||0))d[k]=b.r[k]});
  return JSON.stringify({v:1,r:d})}catch(e){return null}}
/* v260 · ruta de la sesión: unión por fecha; gana lo más reciente (quitar queda como none:1). */
function mergeSesR(ls,rs){
 try{const a=JSON.parse(ls),b=JSON.parse(rs);if(!a||!b||!a.d||!b.d)return null;
  const d=Object.assign({},a.d);Object.keys(b.d).forEach(k=>{if(!d[k]||(+b.d[k].t||0)>(+d[k].t||0))d[k]=b.d[k]});
  return JSON.stringify({v:1,d,o:(+((b.o||{}).t)||0)>(+((a.o||{}).t)||0)?b.o:a.o||{}})}catch(e){return null}}
/* v215 · fichas de prueba: unión por etapa y por partes (previsión, real, cada nota, borrada, eliminada): gana lo más reciente.
   Una previsión guardada antes de la salida gana a una calculada después. */
function mergeFicha(ls,rs){
 let l,r;try{l=JSON.parse(ls);r=JSON.parse(rs)}catch(e){return null}
 if(!l||!r||!l.d||!r.d)return null;
 const P=['f','r','rp','cm','bor','del'],d={},ult=o=>Math.max(0,...P.map(p=>o[p]?+o[p].t||0:0));
 Object.keys(l.d).concat(Object.keys(r.d).filter(k=>!(k in l.d))).sort().forEach(k=>{
  const a=l.d[k],b=r.d[k];if(!a||!b){d[k]=a||b;return}
  const n=Object.assign({},...(ult(a)>=ult(b)?[b,a]:[a,b]));
  P.forEach(p=>{const x=a[p],y=b[p];if(!x||!y){if(x||y)n[p]=x||y;return}
   if(p==='f'&&!x.late!==!y.late){n[p]=x.late?y:x;return}
   n[p]=(+x.t||0)>=(+y.t||0)?x:y});
  d[k]=n});
 return JSON.stringify({v:1,d})}

/* v217 · rendimiento según el turno: unión por salida y por día previsto (misma regla que AFFTREND.unir) */
function mergeRend(ls,rs){
 try{const m=window.AFFTREND&&AFFTREND.unir(JSON.parse(ls),JSON.parse(rs));return m?JSON.stringify(m):null}catch(e){return null}}

/* ---------- estado ---------- */
let busy=false,QUIET=false,timer=0,PEND=null,ST={kind:'idle',txt:'',code:''},MSG='',NT='';
const FORM={t:'',p:''};
function setST(kind,txt,code){ST={kind,txt:txt||'',code:code||''};if(kind==='err')MSG=txt;else if(kind==='ok')MSG='';render()}
function notify(){const k=PEND?PEND.conf.join()+'|'+PEND.pull.join():'';if(!k||k===NT)return;NT=k;
 toast(PEND.conf.length?'Sincronización: hay datos distintos en este dispositivo y en la nube. Ve a Settings → Sincronización.':'Sincronización: hay cambios de otro dispositivo. Ve a Settings → Sincronización para aplicarlos.')}

/* ---------- sincronización ---------- */
/* mode: 'startup' (al abrir), 'manual' (botón) o 'bg' (segundo plano: no baja datos). resolve: 'local' | 'remote' para los conflictos. */
async function run(mode,resolve){
 const C=cfg();if(!linked(C))return'off';
 if(busy)return'busy';
 busy=true;setST('busy');let res='ok';
 try{
  const rg=await remoteGet(C),Bh=C.base||{},L=localVals(),Lh=hashes(L);
  const rch=rg.ver!==(C.remoteTs||0),lch=SYNC.some(k=>Lh[k]!==Bh[k]);
  if(!rch&&!lch){setCfg({last:NOW()});PEND=null;NT='';busy=false;setST('ok');return'ok'}
  let R={};if(rch){const p=await unpack(await rg.text(),C.pass);R=p.claves||{}}
  const act={},rv={};
  SYNC.forEach(k=>{
   const l=L[k],r=rch?(R[k]==null?null:R[k]):undefined,lh=Lh[k],bh=Bh[k],rh=rch?hv(r):(bh===undefined?'-':bh);
   rv[k]=r;
   if(lh===rh)act[k]='same';
   else if(bh===undefined)act[k]=l==null?'pull':(rh==='-'?'push':'conflict');
   else act[k]=lh===bh?'pull':rh===bh?'push':'conflict'});
  const FM={};
  if(rch){const k='aff-sudor-v1',l=L[k],r=rv[k]; /* v232 */
   if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeSud(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v213: lo aceptado o descartado del déficit según recuperación se une igual que el chequeo (por fecha, gana lo más reciente) */
  if(rch)['aff-chequeo-v1','aff-deficit-rec-v1','aff-ingesta-v1'].forEach(k=>{const l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push'; /* un dispositivo sin esa versión no sube el apartado: no es un borrado */
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeChk(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}});
  /* v236: CH por salida · v252: resumen diario de Nutrición (misma unión: por día, gana lo más reciente) */
  if(rch)['aff-dura-ch-v1','aff-nuthist-v1'].forEach(k=>{const l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeDura(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}});
  /* v248: sectores */
  if(rch){const k='aff-sectores-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeSect(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v259: rutas */
  if(rch){const k='aff-rutas-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeRutas(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v260: ruta de la sesión */
  if(rch){const k='aff-sesruta-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeSesR(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v270: nivel de calor por día (por fecha, gana lo más reciente) */
  if(rch){const k='aff-calor-dia-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){let m=null;try{const a=JSON.parse(l),b=JSON.parse(r),d=Object.assign({},b.d);Object.keys(a.d).forEach(f=>{if(!d[f]||(+a.d[f].t||0)>=(+d[f].t||0))d[f]=a.d[f]});m=JSON.stringify({v:1,d})}catch(e){}
    if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v243: gasto real estimado, gana el guardado más reciente */
  if(rch){const k='aff-gasto-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){try{if((+JSON.parse(l).t||0)>(+JSON.parse(r).t||0))act[k]='push';else act[k]='pull'}catch(e){}}}
  /* v215: fichas de prueba */
  if(rch){const k='aff-ficha-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeFicha(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  /* v217: rendimiento según el turno */
  if(rch){const k='aff-turnorend-v1',l=L[k],r=rv[k];
   if(l!=null&&r==null)act[k]='push';
   else if(l!=null&&r!=null&&act[k]!=='same'){const m=mergeRend(l,r);if(m){act[k]=hv(m)===hv(r)?'pull':hv(m)===Lh[k]?'push':'merge';if(act[k]!=='push')FM[k]=m}}}
  if(resolve)SYNC.forEach(k=>{if(act[k]==='conflict')act[k]=resolve==='local'?'push':'pull'});
  const FV={};SYNC.forEach(k=>{FV[k]=k in FM?FM[k]:act[k]==='pull'?rv[k]:L[k]});
  if(act.upl==='conflict'&&rch){const m=mergeUpl(L.upl,rv.upl,C.baseUpl);if(m){act.upl='merge';FV.upl=m}}
  const conf=SYNC.filter(k=>act[k]==='conflict'),pulls=SYNC.filter(k=>act[k]==='pull'||act[k]==='merge');
  if(conf.length){PEND={conf,pull:pulls};setCfg({last:NOW()});notify();busy=false;setST('ok');return'conflict'}
  let recent=false;try{recent=NOW()-(+sessionStorage.getItem('aff-sync-rl')||0)<20000}catch(e){}
  const apply=pulls.length>0&&mode!=='bg'&&!(mode==='startup'&&recent);
  /* lo que queda en la nube: las claves pendientes de bajar conservan el valor remoto */
  const PV={};SYNC.forEach(k=>{PV[k]=((act[k]==='pull'||act[k]==='merge')&&!apply)?rv[k]:FV[k]});
  const needPush=SYNC.some(k=>act[k]==='push'||(act[k]==='merge'&&apply));
  let ver=rch?rg.ver:(C.remoteTs||0);
  if(needPush){const t=NOW(),text=await mkText(PV,C,t);await gh(C,'/gists/'+C.gist,{method:'PATCH',body:JSON.stringify({description:PFX+' · '+t+' · '+C.device,files:{[FILE]:{content:text}}})});ver=t}
  const settled=k=>act[k]==='same'||act[k]==='push'||((act[k]==='pull'||act[k]==='merge')&&apply);
  const nb=Object.assign({},Bh);SYNC.forEach(k=>{if(settled(k))nb[k]=hv(FV[k])});
  const pending=pulls.length>0&&!apply;
  /* con claves pendientes de bajar no se da por vista la versión de la nube: la próxima vez se vuelve a leer entera */
  const patch={base:nb,last:NOW(),remoteTs:pending?(C.remoteTs||0):ver};
  if(settled('upl'))patch.baseUpl=fieldH(FV.upl);
  if(apply){
   const prev={};QUIET=true;
   try{
    pulls.forEach(k=>{prev[k]=get(k);const v=FV[k];if(v==null)LS.removeItem(k);else LS.setItem(k,v)});
    const ts=String(NOW());new Set(pulls.map(k=>TSK[k]).filter(Boolean)).forEach(t=>{prev[t]=get(t);LS.setItem(t,ts)})
   }catch(e){
    Object.keys(prev).forEach(k=>{try{if(prev[k]==null)LS.removeItem(k);else LS.setItem(k,prev[k])}catch(x){}});
    throw new Error('No se han podido guardar los datos de la nube en este dispositivo (almacenamiento lleno o bloqueado). No se ha modificado nada.')
   }finally{QUIET=false}
   setCfg(patch);PEND=null;NT='';
   try{sessionStorage.setItem('aff-sync-rl',String(NOW()))}catch(e){}
   toast('Datos actualizados desde otro dispositivo. Recargando…');busy=false;setST('ok');
   setTimeout(()=>{try{location.reload()}catch(e){}},700);return'applied'}
  setCfg(patch);PEND=pending?{conf:[],pull:pulls}:null;
  if(pending){notify();res='pending'}else{NT='';res=needPush?'pushed':'ok'}
  busy=false;setST('ok');return res
 }catch(e){busy=false;setST('err',e&&e.message?e.message:'Error de sincronización.',e&&e.code);return'err'}}

/* ---------- conexión ---------- */
async function connect(){
 const t=FORM.t.trim(),p=FORM.p;
 if(!/^[\w-]{20,}$/.test(t)){MSG='El token no parece válido.';return render()}
 if(p.length<6){MSG='La frase de cifrado debe tener al menos 6 caracteres.';return render()}
 busy=true;MSG='Conectando…';render();let done=false;
 try{
  const c0={token:t,pass:p};let list=[];
  for(let pg=1;pg<=3;pg++){const a=await gh(c0,'/gists?per_page=100&page='+pg);list=list.concat(a);if(a.length<100)break}
  const mine=list.filter(g=>g.description&&g.description.indexOf(PFX)===0&&g.files&&g.files[FILE]).sort((a,b)=>a.updated_at<b.updated_at?1:-1),dev=cfg().device||rid();
  if(mine.length){
   setCfg({token:t,pass:p,gist:mine[0].id,device:dev,base:null,baseUpl:null,remoteTs:0,last:0,auto:true});
   busy=false;await run('manual');done=true;
   if(ST.kind==='err'&&ST.code==='pass')setCfg({token:'',pass:'',gist:''});
   else if(ST.kind!=='err'&&!PEND)MSG='Conectado a la sincronización existente.'}
  else{
   const now=NOW(),L=localVals(),text=await mkText(L,{pass:p,device:dev},now);
   const g=await gh(c0,'/gists',{method:'POST',body:JSON.stringify({description:PFX+' · '+now+' · '+dev,public:false,files:{[FILE]:{content:text}}})});
   setCfg({token:t,pass:p,gist:g.id,device:dev,base:hashes(L),baseUpl:fieldH(L.upl),remoteTs:now,last:now,auto:true});done=true;
   MSG='Sincronización creada. Conecta tus otros dispositivos con el mismo token y la misma frase.'}
  if(linked(cfg())){FORM.t='';FORM.p=''}
 }catch(e){MSG=e&&e.message?e.message:'No se ha podido conectar.'}
 busy=false;render();return done}
function disconnect(){setCfg({token:'',pass:'',gist:'',base:null,baseUpl:null,remoteTs:0,last:0});PEND=null;NT='';ST={kind:'idle',txt:'',code:''};clearTimeout(timer);timer=0;
 MSG='Sincronización desconectada. Los datos de este dispositivo no se han tocado. El gist sigue en tu cuenta de GitHub: bórralo allí si ya no lo quieres.';render()}
function downloadCopy(tag){
 const claves={};copyKeys().forEach(k=>{const v=get(k);if(v!=null)claves[k]=v});
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({aff_backup:1,app:'AFF Temporada 2027',fecha:new Date().toISOString(),claves})],{type:'application/json'}));
 a.download='AFF_copia_'+tag+'_'+td()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},1500)}

/* ---------- interfaz ---------- */
function stateInfo(c){
 if(busy||ST.kind==='busy')return{t:'Sincronizando…'};
 if(ST.kind==='err')return{t:'Error de sincronización',w:1};
 if(PEND&&PEND.conf.length)return{t:'Conflicto en '+PEND.conf.length+(PEND.conf.length===1?' apartado':' apartados'),w:1};
 if(PEND&&PEND.pull.length)return{t:'Hay cambios de otro dispositivo',w:1};
 const Bh=c.base||{},Lh=hashes(localVals());
 return SYNC.some(k=>Lh[k]!==Bh[k])?{t:'Cambios sin subir',w:1}:{t:'Al día'}}
function render(){
 const c=cfg(),on=linked(c);
 let h='<p class="note" style="margin-top:0">Mantiene al día los datos entre tus dispositivos a través de un gist de GitHub. Los datos se <b>cifran en este dispositivo</b> con tu frase antes de subirse, así que GitHub solo guarda texto ilegible. El token y la frase se guardan solo aquí y no van en ninguna copia de seguridad.</p>';
 if(!on){
  h+='<div class="exg" style="grid-template-columns:1fr"><label>Token de GitHub<input class="addn" type="password" id="syT" autocomplete="off" spellcheck="false" placeholder="ghp_…" value="'+esc(FORM.t)+'"></label><label>Frase de cifrado<input class="addn" type="password" id="syP" autocomplete="off" placeholder="igual en todos los dispositivos" value="'+esc(FORM.p)+'"></label></div>'
   +'<div class="fa" style="margin-top:10px"><button type="button" class="btn upb" data-sy="conn"'+(busy?' disabled':'')+'>Conectar</button></div>'
   +'<p class="note">Crea el token en GitHub: Settings → Developer settings → Personal access tokens → Tokens (classic), marcando solo «gist». Ese token puede leer y escribir todos tus gists, así que no lo compartas. En cada dispositivo pon el mismo token (o uno propio) y <b>la misma frase</b>. Si la pierdes, los datos de la nube no se pueden recuperar (los de cada dispositivo siguen intactos).</p>'
 }else{
  const s=stateInfo(c),cf=PEND&&PEND.conf.length?PEND.conf:null;
  h+='<div class="chips"><span class="chip'+(s.w?' w':'')+'">'+esc(s.t)+'</span></div><p class="note">Última sincronización: '+ago(c.last)+'. Dispositivo '+esc(c.device||'—')+' · gist '+esc(String(c.gist).slice(0,7))+'…</p>';
  if(cf)h+='<div class="warnbox"><b>Hay datos distintos aquí y en la nube</b><br>'+cf.map(k=>esc(NAMES[k]||k)).join(' · ')+'.<br><small>Elige cuáles se quedan en estos apartados; el resto se sincroniza solo. Si eliges la nube, antes se descarga una copia de los datos de este dispositivo.</small></div>'
   +'<div class="fa" style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><button type="button" class="btn upb" data-sy="keep"'+(busy?' disabled':'')+'>Quedarme con este dispositivo</button><button type="button" class="btn upb" data-sy="take"'+(busy?' disabled':'')+'>Usar los de la nube</button></div>';
  else h+='<div class="fa" style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0"><button type="button" class="btn upb" data-sy="now"'+(busy?' disabled':'')+'>'+(PEND&&PEND.pull.length?'Aplicar cambios de la nube':'Sincronizar ahora')+'</button></div>'
   +(PEND&&PEND.pull.length?'<p class="note">Aplicar los cambios de la nube recarga la página.</p>':'');
  h+='<label style="display:flex;gap:10px;align-items:flex-start;margin:8px 0;font-size:.84rem;color:var(--mute);line-height:1.4"><input type="checkbox" id="syA" style="width:18px;height:18px;flex:none;margin:1px 0 0"'+(c.auto!==false?' checked':'')+'> Sincronizar automáticamente (sube los cambios a los 25 s y baja los de otros dispositivos al abrir la web)</label>'
   +'<div class="fa" style="margin-top:6px"><button type="button" class="btn upb" data-sy="off" style="background:var(--soft);color:var(--ink)">Desconectar</button></div>'}
 h+='<p class="note" id="syM"'+(ST.kind==='err'?' style="color:var(--coral);font-weight:600"':'')+'>'+esc(MSG)+'</p>';
 host.innerHTML=h}
host.addEventListener('input',e=>{if(e.target.id==='syT')FORM.t=e.target.value;else if(e.target.id==='syP')FORM.p=e.target.value});
host.addEventListener('change',e=>{if(e.target.id==='syA'){setCfg({auto:e.target.checked});if(e.target.checked)touch()}});
host.addEventListener('click',e=>{
 const b=e.target.closest('[data-sy]');if(!b||busy)return;const a=b.dataset.sy;
 if(a==='conn')connect();
 else if(a==='now')run('manual');
 else if(a==='keep')run('manual','local');
 else if(a==='take'){downloadCopy('antes_de_sincronizar');run('manual','remote')}
 else if(a==='off'){if(typeof window.twice==='function'&&!window.twice(b,'desconectar'))return;disconnect()}});

/* ---------- disparadores ---------- */
function touch(){const c=cfg();if(!linked(c)||c.auto===false)return;clearTimeout(timer);timer=setTimeout(()=>{timer=0;run('bg')},25000)}
{const si=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k){const r=si.apply(this,arguments);try{if(!QUIET&&this===LS&&SET.has(k))touch()}catch(e){}return r}}
document.addEventListener('visibilitychange',()=>{const c=cfg();if(!linked(c)||c.auto===false)return;
 if(document.hidden){if(timer){clearTimeout(timer);timer=0;run('bg')}}else if(NOW()-(c.last||0)>9e4)run('bg')});
window.addEventListener('online',()=>{const c=cfg();if(linked(c)&&c.auto!==false)run('bg')});
{const t0=window.tab;if(typeof t0==='function')window.tab=function(n){const r=t0.apply(this,arguments);if(n===8)setTimeout(()=>{if(!busy)render()},0);return r}}
function waitLoad(n){if(!/^https?:$/.test(location.protocol)||!window.AFFLOAD||AFFLOAD.done||n>24)run('startup');else setTimeout(()=>waitLoad(n+1),500)}
window.AFFSYNC={SYNC,run,mergeUpl,mergeChk,mergeFicha,mergeSud,mergeDura,mergeRutas,hv,render,copyKeys,downloadCopy,state:()=>({cfg:cfg(),PEND,ST,busy})};
render();
{const c=cfg();if(linked(c)&&c.auto!==false&&navigator.onLine!==false)waitLoad(0)}
}catch(e){console.error('Sincronización',e)}})();
