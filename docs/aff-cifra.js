/* AFF · aff-cifra.js (v238) · Lectura de los datos cifrados
   La Action publica docs/datos cifrado (AES-256-GCM, clave PBKDF2-SHA-256, gzip). Este módulo se carga ANTES que todos y envuelve window.fetch: las peticiones
   a «datos/…» de esta web se descifran con la frase de este dispositivo y los demás módulos reciben el JSON de siempre, sin cambios en ellos.
   - Los archivos sin cifrar (config.json, anteriores.json, estado.json) pasan tal cual.
   - La frase se guarda solo aquí, en «affcifra-v1». No empieza por «aff-» a propósito: así no entra en la copia de seguridad ni en la sincronización.
   - Sin frase o con una que no coincide: respuesta 423, los módulos conservan lo guardado y sale un aviso arriba.
   - Primer uso en un dispositivo (sin «aff-base-v1»): abre configurar.html antes de arrancar la web, para no trabajar sin pruebas ni datos de partida.
   API: window.AFFCIFRA { estado(), leer(texto,frase), norm(frase), crear(), version }. */
(function(){
var LS=null;try{LS=window.localStorage}catch(e){}
var KEY='affcifra-v1',BASE='aff-base-v1',SKIP='affcifra-sinbase',ST={k:'espera'},K={};
function get(k){try{return LS&&LS.getItem(k)}catch(e){return null}}
function norm(s){return String(s==null?'':s).normalize('NFKC').toLowerCase().replace(/[\s\-\u2010-\u2015]/g,'')}
function frase(){try{return norm((JSON.parse(get(KEY)||'{}')||{}).frase)}catch(e){return''}}
function un(b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function err(m,c){var e=new Error(m);e.code=c;return e}
function clave(f,salt,it){
 var id=f+'|'+salt+'|'+it;
 if(!K[id])K[id]=crypto.subtle.importKey('raw',new TextEncoder().encode(f),'PBKDF2',false,['deriveKey']).then(function(m){
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:un(salt),iterations:it,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['decrypt'])});
 return K[id]}
/* Devuelve el texto en claro. Si el texto no está cifrado, lo devuelve igual. */
async function leer(t,f){
 var j=null;if(t.slice(0,40).indexOf('"aff_cif"')<0)return t;
 try{j=JSON.parse(t)}catch(e){throw err('Archivo cifrado incompleto.','roto')}
 if(j.aff_cif!==1||!j.data)throw err('Formato cifrado desconocido: actualiza la web.','roto');
 f=norm(f);if(!f)throw err('Falta la frase en este dispositivo.','falta');
 if(!(window.crypto&&crypto.subtle)||typeof DecompressionStream!=='function')throw err('Este navegador no puede descifrar: actualízalo.','nav');
 var k=await clave(f,j.salt,j.it),b;
 try{b=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(j.iv)},k,un(j.data))}catch(e){throw err('La frase de este dispositivo no coincide con la de GitHub.','mal')}
 return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
function crear(){var A='abcdefghjkmnpqrstuvwxyz23456789',o='',u=new Uint8Array(1);while(o.length<30){crypto.getRandomValues(u);if(u[0]<248)o+=A[u[0]%31]}return o.match(/.{5}/g).join('-')}
window.AFFCIFRA={estado:function(){return ST},leer:leer,norm:norm,crear:crear,version:238};
if(window.AFFCIFRA_SOLO)return;

/* ---------- primer uso ---------- */
if(/^https?:$/.test(location.protocol)&&LS&&!get(BASE)&&!get(SKIP)){try{window.stop()}catch(e){}location.replace('configurar.html');return}

/* ---------- lecturas de datos/ ---------- */
var dir=new URL('datos/',document.baseURI).href,f0=window.fetch;
if(typeof f0==='function')window.fetch=function(q,o){
 var u='';try{u=new URL(typeof q==='string'?q:(q&&q.url)||String(q),document.baseURI).href}catch(e){}
 var p=f0.apply(window,arguments);
 if(u.indexOf(dir)!==0)return p;
 return p.then(function(r){
  if(!r.ok)return r;
  return r.text().then(function(t){
   return leer(t,frase()).then(function(x){if(x!==t)poner({k:'ok'});return new Response(x,{status:200,headers:{'Content-Type':'application/json'}})},
    function(e){poner({k:e.code||'roto',m:e.message});return new Response('',{status:423,statusText:'Datos cifrados'})})})})};
var malo={falta:1,mal:1,nav:1,roto:1};
function poner(s){if(s.k==='ok'&&malo[ST.k])return;if(ST.k===s.k)return;ST=s;pintar()}

/* ---------- aviso y tarjeta de Settings ---------- */
var B='display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:99px;background:#1B1833;color:#fff;font:inherit;font-weight:600;font-size:.86rem;text-decoration:none';
function pintar(){
 var a=document.getElementById('cifAv');
 if(malo[ST.k]){
  if(!a){a=document.createElement('div');a.id='cifAv';a.setAttribute('role','alert');a.style.cssText='margin:10px 12px;padding:14px 16px;border-radius:18px;background:#FFE9DF;color:#1B1833;font-size:.88rem;line-height:1.45;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center';
   var m=document.querySelector('main')||document.body;m.insertBefore(a,m.firstChild)}
  a.innerHTML='<span style="flex:1 1 200px"><b>Los datos no se están actualizando.</b> '+ST.m+' Ves lo último guardado.</span>'+(ST.k==='falta'||ST.k==='mal'?'<a href="configurar.html" style="'+B+'">Poner la frase</a>':'')}
 else if(a)a.remove();
 var h=document.getElementById('cifra');
 if(h)h.innerHTML='<p class="note" style="margin-top:0">'+(ST.k==='ok'?'<b>Funcionando.</b> Los datos publicados solo se leen con tu frase.':malo[ST.k]?'<b>Revisar.</b> '+ST.m:'Comprobando…')+' La frase no va en la copia de seguridad.</p><p style="margin:10px 0 0"><a href="configurar.html" style="'+B+'">Frase y datos de partida</a></p>'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pintar);pintar();
})();
