(function(){try{
var $=function(i){return document.getElementById(i)},K='foods',T='foodsts',F=[],ed=null,dl=null,DOC=null;
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nm(v){v=String(v).trim();if(v==='')return 0;var x=parseFloat(v.replace(',','.'));return isFinite(x)&&x>=0&&x<=9999?x:null}
function fm(x){return String(Math.round(x*10)/10).replace('.',',')}
function kc(c,p,g){return Math.round(c*4+p*4+g*9)}
function msg(t,er){var e=$('fmsg2');if(e){e.textContent=t||'';e.style.color=er?'var(--coral)':'';e.style.fontWeight=er?'600':''}}
function okf(x){return x&&typeof x.n==='string'&&isFinite(x.ch)&&isFinite(x.p)&&isFinite(x.g)}
try{F=JSON.parse(localStorage.getItem(K)||'[]');if(!Array.isArray(F))F=[]}catch(e){F=[]}
F=F.filter(okf);
function save(){var ts=Date.now();try{localStorage.setItem(K,JSON.stringify(F));localStorage.setItem(T,String(ts))}catch(e){}
 if(DOC){var d;try{d=JSON.parse(JSON.stringify({items:F,updated:ts}))}catch(e){return}
  try{DOC.set(d).then(function(){msg('Guardado en tu cuenta')}).catch(function(){msg('No se pudo guardar en la cuenta; queda en este dispositivo')})}catch(e){}}}
function shell(){$('fods').innerHTML='<div class="card"><div class="exg" style="grid-template-columns:repeat(3,1fr)"><label style="grid-column:1/-1">Nombre<input class="addn" id="fn" maxlength="60" placeholder="Ej.: Arroz cocido"></label><label style="grid-column:1/-1">Los macros se indican<select id="fmo"><option value="100">Por 100 g</option><option value="u">Por unidad</option></select></label><label><span class="vch">CH</span> (g)<input class="addn" id="fc" inputmode="decimal" placeholder="0"></label><label><span class="vpr">P</span> (g)<input class="addn" id="fp" inputmode="decimal" placeholder="0"></label><label><span class="vgr">G</span> (g)<input class="addn" id="fg" inputmode="decimal" placeholder="0"></label></div><div class="fkc" id="fkc"></div><div class="fa"><button class="fb p" data-a="ok" id="fok">Añadir alimento</button><button class="fb" data-a="cx" id="fcx" style="display:none">Cancelar</button></div><p class="note" id="fmsg2">Kcal = CH × 4 + P × 4 + G × 9.</p></div><div class="card"><div class="fa" style="justify-content:space-between;align-items:center;flex-wrap:wrap"><b>Respaldo de la base de alimentos</b><span style="display:flex;gap:8px;flex-wrap:wrap"><button class="fb" type="button" data-a="export">Exportar alimentos</button><button class="fb" type="button" data-a="import">Importar alimentos</button></span></div><input id="foodImportFile" aria-label="Archivo de alimentos a importar" type="file" accept=".json,application/json" style="display:none"><p class="note" style="margin:8px 0 0">Exporta una copia o combina un archivo JSON con los alimentos existentes. Los registros con el mismo identificador se actualizarán.</p></div><div class="card kp"><div id="flist"></div></div>';kcal()}
function rd(){return{c:nm($('fc').value),p:nm($('fp').value),g:nm($('fg').value)}}
function kcal(){var v=rd(),m=$('fmo').value==='u'?'unidad':'100 g';$('fkc').textContent=(v.c===null||v.p===null||v.g===null)?'Kcal: revisa los números':'Kcal por '+m+': '+kc(v.c,v.p,v.g)}
function draw(){var L=$('flist');if(!L)return;if(!F.length){L.innerHTML='<p class="note" style="margin:0">Aún no hay alimentos. Añade el primero arriba.</p>';return}
 L.innerHTML=F.slice().sort(function(a,b){return a.n.localeCompare(b.n,'es')}).map(function(x){var u=x.m==='u';
  return '<div class="fr"><div class="ft"><b>'+esc(x.n)+'</b><span style="display:flex;gap:6px;align-items:center"><button class="x" data-a="ed" data-i="'+x.id+'" aria-label="Editar" style="font-size:.95rem">🖊️</button><button class="x" data-a="dl" data-i="'+x.id+'" aria-label="Eliminar" style="font-size:.95rem;background:transparent">🗑️</button></span></div><div class="ft"><div class="fs">'+(u?'Por unidad':'Por 100 g')+' \u00b7 <span class="vch">CH '+fm(x.ch)+'</span> \u00b7 <span class="vpr">P '+fm(x.p)+'</span> \u00b7 <span class="vgr">G '+fm(x.g)+'</span></div><div class="fk">'+kc(x.ch,x.p,x.g)+'<small>kcal'+(u?' / ud.':' / 100 g')+'</small></div></div>'+(dl===x.id?'<div class="fa"><span class="note" style="margin:0">\u00bfEliminar \u00ab'+esc(x.n)+'\u00bb?</span><button class="fb d" data-a="ys" data-i="'+x.id+'">S\u00ed</button><button class="fb" data-a="no">No</button></div>':'')+'</div>'}).join('');fit()}
function fit(){var L=$('flist');if(!L)return;L.style.maxHeight='';L.style.overflowY='';var rs=L.children;if(rs.length<=5||!rs[5].offsetParent)return;var h=rs[5].offsetTop-rs[0].offsetTop;if(h>0){L.style.maxHeight=h+'px';L.style.overflowY='auto'}}
function reset(){ed=null;['fn','fc','fp','fg'].forEach(function(i){$(i).value=''});$('fmo').value='100';$('fok').textContent='Añadir alimento';$('fcx').style.display='none';kcal()}
function find(i){return F.filter(function(x){return x.id===i})[0]}
async function exportFoods(){
 var localItems=[],localTs=0,remoteItems=null,remoteTs=0,source='almacenamiento local de este dispositivo';
 try{var raw=localStorage.getItem(K);localItems=raw?JSON.parse(raw):[];if(!Array.isArray(localItems))localItems=[];localTs=+(localStorage.getItem(T)||0)}catch(e){localItems=[];localTs=0}
 try{
  var remoteDoc=DOC;
  if(!remoteDoc&&window.claude&&claude.use){var db=await claude.use('db'),us=await claude.use('user'),uid=db&&us?await us.id():null;if(uid)remoteDoc=db.collection('data/users/'+uid).doc('alimentos')}
  if(remoteDoc){var snap=await remoteDoc.get(),data=snap&&snap.exists?snap.data():null;if(data&&Array.isArray(data.items)){remoteItems=data.items;remoteTs=+(data.updated||0)}}
 }catch(e){remoteItems=null}
 var chosen=localItems;
 if(remoteItems!==null&&remoteTs>=localTs){chosen=remoteItems;source='base de datos remota de tu cuenta (data/users/{id}/alimentos)'}
 else if(remoteItems!==null&&localTs>remoteTs){source='almacenamiento local de este dispositivo (más reciente que la copia remota)'}
 // Deduplicar únicamente por identificador, sin alterar los objetos ni sus valores.
 var seen=Object.create(null),items=[];
 chosen.forEach(function(item){if(!item||typeof item!=='object')return;var id=item.id;if(id!==undefined&&id!==null&&id!==''){var key=String(id);if(seen[key])return;seen[key]=1}items.push(item)});
 var count=items.length;
 
 var now=new Date(),date=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 var payload={tipo:'AFF_alimentos_backup',fechaExportacion:now.toISOString(),totalAlimentos:count,alimentos:items};
 var json=JSON.stringify(payload,null,2),check=JSON.parse(json);
 if(!Array.isArray(check.alimentos)||check.alimentos.length!==count)throw new Error('La comprobación del JSON no coincide con el número de registros.');
 var blob=new Blob([json],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='AFF_alimentos_backup_'+date+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000);
 msg('Exportación preparada: '+count+' alimentos. Fuente: '+source+'. JSON comprobado.');
}
async function readImportFile(file){
 if(file&&typeof file.text==='function')return await file.text();
 return await new Promise(function(resolve,reject){var r=new FileReader();r.onload=function(){resolve(String(r.result||''))};r.onerror=function(){reject(new Error('No se pudo leer el archivo seleccionado.'))};r.readAsText(file,'UTF-8')});
}
async function importFoods(file){
 if(!file)return;
 var parsed;try{parsed=JSON.parse(await readImportFile(file))}catch(e){throw new Error('El archivo no contiene un JSON válido.')}
 var incoming=Array.isArray(parsed)?parsed:(parsed&&parsed.tipo==='AFF_alimentos_backup'&&Array.isArray(parsed.alimentos)?parsed.alimentos:null);
 if(!incoming)throw new Error('El archivo no tiene el formato de una copia AFF de alimentos.');
 if(!incoming.length)throw new Error('El archivo no contiene alimentos.');
 // Validación estricta: no convertir ni recalcular campos y conservar cada objeto íntegro.
 var importedById=Object.create(null),imported=[],duplicateInput=0;
 incoming.forEach(function(item,index){
  if(!item||typeof item!=='object'||Array.isArray(item)||item.id===undefined||item.id===null||String(item.id)===''||!okf(item))throw new Error('El registro '+(index+1)+' no es válido. Se requieren identificador, nombre y valores numéricos CH, P y G. No se ha importado ningún alimento.');
  var key=String(item.id);if(Object.prototype.hasOwnProperty.call(importedById,key)){duplicateInput++;imported[importedById[key]]=item}else{importedById[key]=imported.length;imported.push(item)}
 });
 // Recuperar la copia persistente más reciente (remota o local), no solo F en memoria.
 var localItems=[],localTs=0,remoteItems=null,remoteTs=0,source='almacenamiento local de este dispositivo';
 try{var raw=localStorage.getItem(K);localItems=raw?JSON.parse(raw):[];if(!Array.isArray(localItems))localItems=[];localTs=+(localStorage.getItem(T)||0)}catch(e){throw new Error('No se pudo leer el almacenamiento local actual; se cancela para evitar perder datos.')}
 try{
  var remoteDoc=DOC;
  if(!remoteDoc&&window.claude&&claude.use){var db=await claude.use('db'),us=await claude.use('user'),uid=db&&us?await us.id():null;if(uid){remoteDoc=db.collection('data/users/'+uid).doc('alimentos');DOC=remoteDoc}}
  if(remoteDoc){var snap=await remoteDoc.get(),data=snap&&snap.exists?snap.data():null;if(data&&Array.isArray(data.items)){remoteItems=data.items;remoteTs=+(data.updated||0)}}
 }catch(e){remoteItems=null}
 var base=localItems;
 if(remoteItems!==null&&remoteTs>=localTs){base=remoteItems;source='base de datos remota de tu cuenta'}
 else if(remoteItems!==null&&localTs>remoteTs){source='almacenamiento local (más reciente que la copia remota)'}
 // Fusionar por ID: los IDs coincidentes se actualizan con el objeto importado completo;
 // los demás registros existentes se conservan y los nuevos se añaden sin transformar campos.
 var merged=[],positions=Object.create(null),invalidExisting=0,updated=0,added=0;
 base.forEach(function(item){if(!item||typeof item!=='object'||Array.isArray(item)){invalidExisting++;return}var id=item.id;if(id===undefined||id===null||String(id)===''){merged.push(item);return}var key=String(id);if(Object.prototype.hasOwnProperty.call(positions,key)){merged[positions[key]]=item}else{positions[key]=merged.length;merged.push(item)}});
 imported.forEach(function(item){var key=String(item.id);if(Object.prototype.hasOwnProperty.call(positions,key)){merged[positions[key]]=item;updated++}else{positions[key]=merged.length;merged.push(item);added++}});
 var retained=merged.length-added;
 var prompt='Archivo: '+file.name+'\nBase persistente utilizada: '+source+'\nAlimentos del archivo: '+imported.length+'\nNuevos: '+added+'\nActualizados por identificador: '+updated+'\nYa existentes conservados: '+(retained-updated)+'\n\nSe combinarán los datos. No se eliminarán alimentos existentes. ¿Continuar?';
 
 var ts=Date.now();
 try{localStorage.setItem(K,JSON.stringify(merged));localStorage.setItem(T,String(ts))}catch(e){throw new Error('No se pudo guardar la combinación en este dispositivo: '+(e.message||e))}
 F=merged;ed=null;dl=null;draw();
 var remoteStatus='';
 if(DOC){try{await DOC.set({items:merged,updated:ts});remoteStatus=' y sincronizada con tu cuenta'}catch(e){remoteStatus='; guardada localmente, pero no se pudo sincronizar con la cuenta'}}else{remoteStatus='; guardada en este dispositivo (sin conexión remota disponible)'}
 msg('Importación completada: '+added+' nuevos y '+updated+' actualizados. Se conservaron los alimentos existentes'+remoteStatus+'.');
}
function ok(){try{ok2()}catch(e){msg('Error al a\\u00f1adir: '+e.message,1)}}
function ok2(){var n=$('fn').value.trim(),v=rd();if(!n){msg('Falta el nombre.',1);$('fn').focus();return}
 if(v.c===null||v.p===null||v.g===null){msg('Revisa CH, P y G: solo números positivos.',1);return}
 if(F.some(function(x){return x.id!==ed&&x.n.toLowerCase()===n.toLowerCase()})){msg('Ya existe un alimento con ese nombre.',1);$('fn').focus();return}
 var o={id:ed||Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:n,m:$('fmo').value==='u'?'u':'100',ch:v.c,p:v.p,g:v.g,k:kc(v.c,v.p,v.g)},was=!!ed;
 if(was)F=F.map(function(x){return x.id===ed?o:x});else F.push(o);
 save();reset();draw();if(!DOC)msg(was?'Alimento modificado.':'Alimento añadido.')}
function ui(){shell();draw();var r=$('fods');
 r.addEventListener('input',kcal);r.addEventListener('change',kcal);r.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();ok()}});var lw=0;if(window.ResizeObserver)new ResizeObserver(function(){var w=r.offsetWidth;if(w!==lw){lw=w;fit()}}).observe(r);
 r.addEventListener('click',function(e){var t=e.target.closest('[data-a]');if(!t)return;var a=t.dataset.a,x=find(t.dataset.i);
  if(a==='ok')ok();else if(a==='export'){exportFoods().catch(function(er){msg('No se pudo exportar la base de alimentos: '+((er&&er.message)||'error'),1)})}else if(a==='import'){$('foodImportFile').click()}else if(a==='cx'){reset();msg('')}
  else if(a==='ed'&&x){ed=x.id;$('fn').value=x.n;$('fmo').value=x.m;$('fc').value=String(x.ch).replace('.',',');$('fp').value=String(x.p).replace('.',',');$('fg').value=String(x.g).replace('.',',');$('fok').textContent='Guardar cambios';$('fcx').style.display='';kcal();msg('Editando «'+x.n+'».');$('fn').scrollIntoView({behavior:'smooth',block:'center'})}
  else if(a==='dl'){dl=t.dataset.i;draw()}
  else if(a==='no'){dl=null;draw()}
  else if(a==='ys'&&x){F=F.filter(function(y){return y.id!==x.id});dl=null;if(ed===x.id){reset();msg('')}save();draw();if(!DOC)msg('Alimento eliminado.')}});var importInput=$('foodImportFile');importInput.addEventListener('change',function(e){var file=e.target.files&&e.target.files[0];if(file){importFoods(file).catch(function(er){msg('No se pudo importar: '+((er&&er.message)||'error'),1)}).finally(function(){importInput.value=''})}})}
async function init(){try{if(!window.claude||!claude.use)return;var db=await claude.use('db'),us=await claude.use('user'),id=db&&us?await us.id():null;if(!id)return;
 DOC=db.collection('data/users/'+id).doc('alimentos');var s=await DOC.get(),d=s.exists?s.data():null,lts=0;try{lts=+(localStorage.getItem(T)||0)}catch(e){}
 if(d&&Array.isArray(d.items)&&(d.updated||0)>=lts){F=d.items.filter(okf);try{localStorage.setItem(K,JSON.stringify(F));localStorage.setItem(T,String(d.updated||0))}catch(e){}draw()}else if(F.length)save()}catch(e){}}
ui();init();window.ALIM={list:function(){return F.slice()}};
}catch(e){console.error('Alimentos',e)}})();
;
(function(){try{
var $=function(i){return document.getElementById(i)},src=$('nutri'),host=$('comidas'),out=$('cmeals');
if(!src||!host||!out||!src.shadowRoot)return;
var sr=src.shadowRoot,root=host.attachShadow({mode:'open'}),box=document.createElement('div'),q=0,OBJ=null,M=[],openM=null,editK=null,cpK=null,cpMsg=null,K='comidas',T='comidasts',LOG={},DOC=null,MN={Desayuno:'des',Comida:'com',Merienda:'mer',Cena:'cen',Intraentreno:'int',Snack:'sna'};
var th=function(){host.setAttribute('data-theme',document.documentElement.getAttribute('data-theme')||'light')};th();
new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
root.innerHTML=Array.prototype.map.call(sr.querySelectorAll('style'),function(s){return s.outerHTML}).join('');
try{root.adoptedStyleSheets=sr.adoptedStyleSheets}catch(e){}
root.appendChild(box);
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fm(x){return String(Math.round(x*10)/10).replace('.',',')}
function today(){return new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function cur(){var di=sr.getElementById('date');if(di&&di.value)return di.value;var on=sr.querySelector('#days .dc.on');return on?on.dataset.k:today()}
function dayL(k){var d=LOG[cur()];return d&&d[k]||[]}
function kcOf(it){var f=it.m==='u'?it.q:it.q/100;return{ch:it.ch*f,p:it.p*f,g:it.g*f,k:(it.ch*4+it.p*4+it.g*9)*f}}
function total(){var t=0;M.forEach(function(m){dayL(m.key).forEach(function(it){t+=kcOf(it).k})});return t}
try{LOG=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){LOG={}}
function save(){var ts=Date.now(),ks=Object.keys(LOG).sort();while(ks.length>60)delete LOG[ks.shift()];
 try{localStorage.setItem(K,JSON.stringify(LOG));localStorage.setItem(T,String(ts));localStorage.setItem('cmpf',JSON.stringify({rec:REC,fav:FAV}))}catch(e){}
 if(DOC){try{DOC.set({json:JSON.stringify(LOG),prefs:JSON.stringify({rec:REC,fav:FAV}),updated:ts}).catch(function(){})}catch(e){}}rf()}
function read(){var s4=sr.getElementById('s4');if(!s4)return false;
 var g=s4.querySelectorAll('#big svg text');
 OBJ={k:g[1]?parseFloat(g[1].textContent.replace(',','.'))||0:0,mb:[].map.call(s4.querySelectorAll('#macros .mb'),function(e){var b=e.querySelector('b'),em=e.querySelectorAll('em');return{v:b?b.textContent.replace(/\s*g$/,''):'0',kg:em.length?em[em.length-1].textContent:''}})};
 M=[];[].forEach.call(s4.querySelectorAll('#res .rr'),function(r){var n=r.querySelector('.nm');if(!n)return;var nm=n.textContent.replace('🔒','').trim(),key=MN[nm];if(!key)return;
  var c=[].map.call(r.querySelectorAll('.c b'),function(b){return parseFloat(b.textContent.replace(',','.'))||0}),ch=c[0]||0,p=c[1]||0,gg=c[2]||0;
  if((key==='int'||key==='sna')&&ch+p+gg<=0)return;
  M.push({key:key,n:nm,lock:n.textContent.indexOf('🔒')>-1||r.classList.contains('fixed'),ch:ch,p:p,g:gg})});
 return true}
function sums(){var r={ch:0,p:0,g:0};M.forEach(function(m){dayL(m.key).forEach(function(it){var v=kcOf(it);r.ch+=v.ch;r.p+=v.p;r.g+=v.g})});return r}
function hero(){var s1=sr.getElementById('s1');if(!s1||!OBJ)return;var c=s1.cloneNode(true),h=c.querySelector('h2'),p=s1.parentNode,w=document.createElement('div');
 [].slice.call(c.children).forEach(function(e){if(e.tagName!=='H2'&&e.id!=='big1')e.remove()});
 if(h)h.textContent='Objetivo Nutricional Diario';
 var t=total(),C=2*Math.PI*66,pc=OBJ.k>0?Math.min(1,t/OBJ.k):0,svg=c.querySelector('.b1 svg');
 if(svg){var ci=svg.querySelectorAll('circle'),tx=svg.querySelectorAll('text');
  if(ci[1]){ci[1].setAttribute('stroke-dasharray',(C*pc).toFixed(1)+' '+C.toFixed(1));ci[1].style.display=pc>0?'':'none'}
  if(tx[0])tx[0].textContent=Math.round(t);if(tx[1])tx[1].textContent='de '+Math.round(OBJ.k)+' kcal'}
 var R=sums(),pe=parseFloat(String((sr.getElementById('peso')||{}).value||'').replace(',','.')),RK=['ch','p','g'],C2=2*Math.PI*39;
 [].forEach.call(c.querySelectorAll('.rg'),function(r,i){var m=OBJ.mb[i];if(!m)return;var o=parseFloat(String(m.v).replace(',','.'))||0,v=R[RK[i]],p2=o>0?Math.min(1,v/o):0,ci2=r.querySelectorAll('svg circle'),t2=r.querySelectorAll('svg text'),sp=r.querySelector('span'),tt=fm(v)+'/'+m.v;
  if(ci2[1]){ci2[1].setAttribute('stroke-dasharray',(C2*p2).toFixed(1)+' '+C2.toFixed(1));ci2[1].style.display=p2>0?'':'none'}
  if(t2[0]){t2[0].textContent=tt;t2[0].style.fontSize=Math.min(14,Math.floor(60/(tt.length*.6)))+'px'}
  if(sp)sp.textContent=pe>0?fm(v/pe)+' g/kg':''});
 if(p&&p.nodeType===1)w.className=p.className;w.appendChild(c);var dv=sr.getElementById('days'),dd=document.createElement('div');dd.className='days';dd.id='days';dd.innerHTML=dv?dv.innerHTML:'';box.innerHTML='';if(dd.innerHTML)box.appendChild(dd);box.appendChild(w)}
var IL='<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',IU='<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>';
function foods(){return window.ALIM?ALIM.list().sort(function(a,b){return a.n.localeCompare(b.n,'es')}):[]}
function meals(){var A=foods(),s0=out.querySelector('.cms'),i0=out.querySelector('.cmq'),e0=out.querySelector('.cme'),sv=s0?s0.value:null,iv=i0?i0.value:'',ev=e0?e0.value:null;
 out.innerHTML=M.map(function(m){var L=dayL(m.key),sub=0,rc=0,rp=0,rg=0,rows=L.map(function(it,i){var v=kcOf(it);sub+=v.k;rc+=v.ch;rp+=v.p;rg+=v.g;
   var ed=editK&&editK.m===m.key&&editK.i===i;return '<div class="exr"><div class="exn"><span><b>'+esc(it.n)+'</b></span><span style="display:flex;gap:6px;align-items:center">'+(ed?'':'<button class="x" data-a="ed" data-m="'+m.key+'" data-i="'+i+'" aria-label="Editar" style="font-size:.95rem">🖊️</button>')+'<button class="x" data-a="rm" data-m="'+m.key+'" data-i="'+i+'" aria-label="Eliminar alimento" style="font-size:.95rem;background:transparent">🗑️</button></span></div>'+(ed?'<div class="qr"><label class="fl">'+(it.m==='u'?'Unidades':'Gramos')+'<input class="addn cme" inputmode="decimal" maxlength="6" value="'+String(it.q).replace('.',',')+'"></label><div class="qb"><button class="fb ic" data-a="sv" data-m="'+m.key+'" data-i="'+i+'" aria-label="Guardar">✅</button><button class="fb ic" data-a="ce" aria-label="Cancelar">❌</button></div></div><div class="sbt"><div><b data-e="k">0</b><small>kcal</small></div><div><b data-e="p" class="vpr">0</b><small style="color:var(--emerald-light)">Prot.</small></div><div><b data-e="c" class="vch">0</b><small style="color:var(--coral)">CH</small></div><div><b data-e="g" class="vgr">0</b><small style="color:var(--gold)">Grasas</small></div></div><div class="fs cmd"></div>':'')+'<div class="fs"><b style="color:var(--btn)">'+fm(it.q)+(it.m==='u'?' ud.':' g')+'</b> \u00b7 <span class="vch">CH '+fm(v.ch)+'</span> \u00b7 <span class="vpr">P '+fm(v.p)+'</span> \u00b7 <span class="vgr">G '+fm(v.g)+'</span> \u00b7 '+Math.round(v.k)+' kcal</div></div>'}).join('');
  var form=openM!==m.key?'':sbForm();
  var hh='';try{hh=window.NUT&&NUT.hora?NUT.hora(cur(),m.key):''}catch(e){}
  return '<div class="card sc"><div class="hh mh"><b>'+m.n+(hh?' \u00b7 '+esc(hh):'')+'</b><span class="mv">'+mv('CH','vch',rc,m.ch)+mv('P','vpr',rp,m.p)+mv('G','vgr',rg,m.g)+'</span><button class="fb p" data-a="op" data-m="'+m.key+'" aria-label="A\u00f1adir alimento" style="margin-left:auto;padding:3px 11px;font-size:1.2rem;line-height:1.2">+</button></div>'+rows+(L.length?'<div class="fs" style="padding-top:10px;display:flex;justify-content:space-between;align-items:center"><span>Total: '+Math.round(sub)+' kcal</span><button class="x" data-a="cp" data-m="'+m.key+'" aria-label="Copiar comida a otro d\u00eda" style="font-size:.95rem;background:transparent">🔄</button></div>'+cpBox(m.key):'')+form+'</div>'}).join('');var e1=out.querySelector('.cme');if(e1&&ev!==null)e1.value=ev;sbList();edPrev();fitH()}
function draw(){hero();meals()}
function rf(){try{if(window.NUT&&NUT.refresh)NUT.refresh()}catch(e){}}
function ing(date){var d=LOG[date];if(!d)return null;var ks=['des','com','mer','cen'];['int','sna'].forEach(function(k){var c=sr.getElementById('on_'+k);if(c&&c.checked)ks.push(k)});var t=0,n=0;ks.forEach(function(k){(d[k]||[]).forEach(function(it){t+=kcOf(it).k;n++})});return n?t:null}
function sync(){q=0;if(read())draw()}
function later(){if(!q)q=requestAnimationFrame(sync)}
var SB={q:'',tab:'',sel:null,qty:''},REC=[],FAV=[];
try{var pf0=JSON.parse(localStorage.getItem('cmpf')||'{}');REC=Array.isArray(pf0.rec)?pf0.rec:[];FAV=Array.isArray(pf0.fav)?pf0.fav:[]}catch(e){}
function nrm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function kf(f){return Math.round(f.ch*4+f.p*4+f.g*9)}
function byId(i){return foods().filter(function(x){return x.id===i})[0]}
function pq(v){var n=parseFloat(String(v).replace(',','.'));return n>0&&n<=99999?n:0}
function same(x,f){return x.ch===f.ch&&x.p===f.p&&x.g===f.g&&x.m===f.m&&(x.fid?x.fid===f.id:x.n===f.n)}
function line(f){return (f.m==='u'?'por unidad':'por 100 g')+' \u00b7 '+kf(f)+' kcal \u00b7 <span class="vpr">P '+fm(f.p)+'</span> \u00b7 <span class="vch">CH '+fm(f.ch)+'</span> \u00b7 <span class="vgr">G '+fm(f.g)+'</span>'}
function star(f){return '<button class="fb sbs" data-a="fv" data-i="'+f.id+'" aria-label="Favorito">'+(FAV.indexOf(f.id)>-1?'\u2605':'\u2606')+'</button>'}
function fitH(){[].forEach.call(out.querySelectorAll('.mh'),function(h){var v=h.querySelector('.mv'),b=h.querySelector('b'),p=h.querySelector('[data-a=op]');if(!v||!b||!p||!b.offsetParent)return;v.style.fontSize='';var fs=16,g=0;while(g++<12&&p.getBoundingClientRect().top-b.getBoundingClientRect().top>10&&fs>11){fs-=.5;v.style.fontSize=fs+'px'}})}
window.addEventListener('resize',fitH);
function mv(l,c,r,o){return '<span class="mx"><span class="'+c+'" style="margin-right:2px">'+l+'</span><b class="'+c+'">'+fm(r)+'</b><span class="ml">/</span><span class="'+c+' d">'+fm(o)+'</span></span>'}
function wdays(){return [].map.call(sr.querySelectorAll('#days .dc'),function(b){return b.dataset.k}).filter(function(k){return k&&k!==cur()})}
function dlab(k){var t=new Date(k+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric'}).replace(',','');return t.charAt(0).toUpperCase()+t.slice(1)}
function cpBox(k){var h='';if(cpMsg&&cpMsg.k===k&&cpMsg.d===cur())h+='<div class="fs" style="padding-top:6px;color:var(--btn)">\u2713 '+esc(cpMsg.t)+'</div>';
 if(cpK===k){var ds=wdays();h+=ds.length?'<div class="fa" style="margin-top:8px">'+ds.map(function(x){return '<button class="fb" data-a="cpt" data-m="'+k+'" data-k="'+x+'">'+dlab(x)+'</button>'}).join('')+'</div>':'<div class="fs" style="padding-top:6px">Carga una pauta en Settings para elegir otro d\u00eda.</div>'}return h}
function copyMeal(k,to){var from=dayL(k);if(!from.length)return 0;var d=LOG[to]||(LOG[to]={}),L=d[k]||(d[k]=[]);from.forEach(function(it){L.push(JSON.parse(JSON.stringify(it)))});save();return from.length}
function sbForm(){return '<div class="exr sb"><input class="addn sbq" autocomplete="off" placeholder="Buscar alimento\u2026" value="'+esc(SB.q)+'"><div class="fa" style="margin:8px 0"><button class="fb'+(SB.tab==='rec'?' p':'')+'" data-a="tr">Recientes</button><button class="fb'+(SB.tab==='fav'?' p':'')+'" data-a="tf">Favoritos</button></div><div class="sbr"></div></div>'}
function sbTabs(){[['tr','rec'],['tf','fav']].forEach(function(p){var b=out.querySelector('.sb [data-a='+p[0]+']');if(b)b.className='fb'+(SB.tab===p[1]?' p':'')})}
function sbList(){var r=out.querySelector('.sbr');if(!r)return;if(SB.sel&&byId(SB.sel)){sbSel(r);return}SB.sel=null;
 var A=foods(),qs=nrm(SB.q).split(/\s+/).filter(Boolean),L;
 if(!A.length){r.innerHTML='<p class="note" style="margin:0">Primero a\u00f1ade alimentos en Settings \u2192 Alimentos.</p>';return}
 if(SB.tab==='rec')L=REC.map(function(i){return byId(i)}).filter(Boolean);else if(SB.tab==='fav')L=A.filter(function(x){return FAV.indexOf(x.id)>-1});else L=A;
 if(qs.length){L=L.filter(function(x){var n=nrm(x.n);return qs.every(function(t){return n.indexOf(t)>-1})});
  if(SB.tab!=='rec')L=L.slice().sort(function(a,b){var na=nrm(a.n),nb=nrm(b.n),pa=na.indexOf(qs[0])===0?0:1,pb=nb.indexOf(qs[0])===0?0:1;return pa-pb||na.localeCompare(nb,'es')})}
 if(!L.length){r.innerHTML='<p class="note" style="margin:0">'+(qs.length?'Sin coincidencias.':SB.tab==='rec'?'A\u00fan no hay recientes.':'A\u00fan no hay favoritos. Marca \u2605 en un alimento.')+'</p>';return}
 r.innerHTML='<div class="sbl">'+L.slice(0,80).map(function(f){return '<div class="sbi" data-a="pk" data-i="'+f.id+'"><div><b>'+esc(f.n)+'</b><div class="fs">'+line(f)+'</div></div>'+star(f)+'</div>'}).join('')+'</div>'}
function sbSel(r){var f=byId(SB.sel);
 r.innerHTML='<div class="sbp"><div class="exn"><b>'+esc(f.n)+'</b>'+star(f)+'</div><div class="fs">'+line(f)+'</div><div class="qr"><label class="fl">'+(f.m==='u'?'Unidades':'Gramos')+'<input class="addn sbg" inputmode="decimal" maxlength="6" value="'+esc(SB.qty)+'"></label><div class="qb"><button class="fb ic" data-a="ad" data-m="'+openM+'" aria-label="A\u00f1adir a la comida">✅</button><button class="fb ic" data-a="cx" aria-label="Cancelar">❌</button></div></div><div class="sbt"><div><b data-v="k">0</b><small>kcal</small></div><div><b data-v="p" class="vpr">0</b><small style="color:var(--emerald-light)">Prot.</small></div><div><b data-v="c" class="vch">0</b><small style="color:var(--coral)">CH</small></div><div><b data-v="g" class="vgr">0</b><small style="color:var(--gold)">Grasas</small></div></div><div class="fs sbw"></div><div class="fa"><button class="fb" data-a="bk">Cambiar alimento</button></div></div>';sbPrev()}
function sbPrev(){var r=out.querySelector('.sbr'),f=SB.sel&&byId(SB.sel);if(!r||!f||!r.querySelector('.sbt'))return;var n=pq(SB.qty),k=f.m==='u'?n:n/100,t=function(s){return r.querySelector('[data-v='+s+']')};
 t('k').textContent=n?Math.round((f.ch*4+f.p*4+f.g*9)*k):'\u2014';t('p').textContent=n?fm(f.p*k):'\u2014';t('c').textContent=n?fm(f.ch*k):'\u2014';t('g').textContent=n?fm(f.g*k):'\u2014';
 r.querySelector('.sbw').textContent='';r.querySelector('[data-a=ad]').disabled=!n}
function edPrev(){var i=out.querySelector('.cme');if(!i||!editK)return;var it=dayL(editK.m)[editK.i],row=i.closest('.exr');if(!it||!row)return;
 var n=pq(i.value),o=kcOf(it),k=it.m==='u'?n:n/100,N=n?{k:(it.ch*4+it.p*4+it.g*9)*k,p:it.p*k,c:it.ch*k,g:it.g*k}:null,t=function(x){return row.querySelector('[data-e='+x+']')};
 t('k').textContent=N?Math.round(N.k):'\u2014';t('p').textContent=N?fm(N.p):'\u2014';t('c').textContent=N?fm(N.c):'\u2014';t('g').textContent=N?fm(N.g):'\u2014';
 var sg=function(x){var r=Math.round(x*10)/10;return (r>0?'+':r<0?'\u2212':'')+fm(Math.abs(r))};
 if(N){var d=Math.round(N.k)-Math.round(o.k);row.querySelector('.cmd').innerHTML='Variaci\u00f3n: '+(d>0?'+':d<0?'\u2212':'')+Math.abs(d)+' kcal \u00b7 <span class="vpr">P '+sg(N.p-o.p)+'</span> \u00b7 <span class="vch">CH '+sg(N.c-o.ch)+'</span> \u00b7 <span class="vgr">G '+sg(N.g-o.g)+'</span>'}else row.querySelector('.cmd').textContent='';
 var b=row.querySelector('[data-a=sv]');if(b)b.disabled=!n}
function addSel(k){var f=byId(SB.sel),n=pq(SB.qty);if(!f||!n||!k)return;var dk=cur(),d=LOG[dk]||(LOG[dk]={}),L=d[k]||(d[k]=[]);
 L.push({fid:f.id,n:f.n,m:f.m,ch:f.ch,p:f.p,g:f.g,q:n});
 REC=[f.id].concat(REC.filter(function(x){return x!==f.id})).slice(0,12);openM=null;SB={q:'',tab:'',sel:null,qty:''};draw();save()}
out.addEventListener('input',function(e){var t=e.target;if(t.classList.contains('sbq')){SB.q=t.value;SB.sel=null;sbList()}else if(t.classList.contains('sbg')){SB.qty=t.value;sbPrev()}else if(t.classList.contains('cme'))edPrev()});
out.addEventListener('click',function(e){var t=e.target.closest('[data-a]');if(!t)return;var a=t.dataset.a,k=t.dataset.m;
 if(a==='op'){openM=openM===k?null:k;editK=null;SB={q:'',tab:'',sel:null,qty:''};meals();var sq=out.querySelector('.sbq');if(sq)sq.focus()}
 else if(a==='cx'){openM=null;meals()}
 else if(a==='ed'){editK={m:k,i:+t.dataset.i};openM=null;meals();var ee=out.querySelector('.cme');if(ee)ee.focus()}
 else if(a==='ce'){editK=null;meals()}
 else if(a==='sv'){var ei=out.querySelector('.cme'),nn=ei?parseFloat(String(ei.value).replace(',','.')):NaN,dd=LOG[cur()],ii=dd&&dd[k]&&dd[k][+t.dataset.i];if(!ii||!(nn>0)||nn>99999){if(ei)ei.focus();return}ii.q=nn;editK=null;draw();save()}
 else if(a==='rm'){var d=LOG[cur()];if(d&&d[k]){d[k].splice(+t.dataset.i,1);editK=null;draw();save()}}
 else if(a==='cp'){cpK=cpK===k?null:k;meals()}
 else if(a==='cpt'){var n=copyMeal(k,t.dataset.k);cpMsg={k:k,d:cur(),t:n+' alimento(s) copiado(s) a '+dlab(t.dataset.k)};cpK=null;meals()}
 else if(a==='tr'||a==='tf'){var w=a==='tr'?'rec':'fav';SB.tab=SB.tab===w?'':w;SB.sel=null;sbTabs();sbList()}
 else if(a==='pk'){SB.sel=t.dataset.i;var f0=byId(SB.sel);SB.qty=f0&&f0.m==='u'?'1':'100';sbList();var gi=out.querySelector('.sbg');if(gi){gi.focus();gi.select()}}
 else if(a==='fv'){var id=t.dataset.i,ix=FAV.indexOf(id);if(ix>-1)FAV.splice(ix,1);else FAV.push(id);save();sbList()}
 else if(a==='bk'){SB.sel=null;sbList()}
 else if(a==='ad'){addSel(k)}});
var s4=sr.getElementById('s4');if(s4)new MutationObserver(later).observe(s4,{childList:true,subtree:true,characterData:true,attributes:true});
var dv0=sr.getElementById('days');if(dv0)new MutationObserver(later).observe(dv0,{childList:true,subtree:true,attributes:true});
root.addEventListener('click',function(e){var bt=e.target.closest&&e.target.closest('.dc');if(!bt)return;var o=sr.querySelector('#days .dc[data-k="'+bt.dataset.k+'"]');if(o){openM=null;editK=null;o.click();later()}});
if(window.NUT&&NUT.load){var L0=NUT.load;NUT.load=function(o,n){var r=L0.call(NUT,o,n);if(r&&r.ok){LOG={};openM=null;editK=null;save();sync()}return r}}
async function init(){try{if(!window.claude||!claude.use)return;var db=await claude.use('db'),us=await claude.use('user'),id=db&&us?await us.id():null;if(!id)return;
 DOC=db.collection('data/users/'+id).doc('comidas');var s=await DOC.get(),d=s.exists?s.data():null,lts=0;try{lts=+(localStorage.getItem(T)||0)}catch(e){}
 var dl=null;if(d){try{dl=d.json?JSON.parse(d.json):(d.log||null)}catch(e){dl=null}}if(dl&&(d.updated||0)>=lts){LOG=dl;try{var pf=d.prefs?JSON.parse(d.prefs):null;if(pf){REC=Array.isArray(pf.rec)?pf.rec:[];FAV=Array.isArray(pf.fav)?pf.fav:[];localStorage.setItem('cmpf',JSON.stringify({rec:REC,fav:FAV}))}}catch(e){}try{localStorage.setItem(K,JSON.stringify(LOG));localStorage.setItem(T,String(d.updated||0))}catch(e){}draw();rf()}else if(Object.keys(LOG).length)save()}catch(e){}}
window.CMX={ing:ing};sync();init();window.CMD={sync:sync};rf();
}catch(e){console.error('Comidas',e)}})();
;
(function(){try{
const $=id=>document.getElementById(id),KEY='aa-avit-v1',root=$('aaRoot'),CAT=window.AVCAT;
if(!root)return;if(!CAT){root.innerHTML='<div class="card"><p class="note">Cat\u00e1logo de productos no disponible.</p></div>';return}
const MDc=.95,FRc=1,NAg=142.4,r5=x=>Math.round(x*2)/2,fl5=x=>Math.floor(x*2)/2,f=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',','),hm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0'),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ZN=[[56,'Z1 Recuperaci\u00f3n'],[75,'Z2 Resistencia'],[88,'Ritmo paso'],[95,'Sweet Spot'],[106,'Threshold'],[121,'VO2max'],[9999,'Anaer\u00f3bico']],zn=p=>(p==null||p===''||isNaN(p))?'\u2014':(ZN.find(z=>p<=z[0])||ZN[6])[1];
let ST={mode:'imp',name:'',B:[],tot:'',desc:'',txt:'',p:{ch:70,temp:20,rf:0,combo:'550+750',na:'',ftp:297,mx:90,bx:false}},RES=null,MSG='',NOTES=[];
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');Object.assign(ST,s);ST.p=Object.assign({ch:70,temp:20,rf:0,combo:'550+750',na:'',ftp:297,mx:90,bx:false},s.p||{})}catch(e){}
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify({mode:ST.mode,name:ST.name,B:ST.B,tot:ST.tot,desc:ST.desc,txt:ST.txt,p:ST.p}))}catch(e){}};
/* ---------- importadores ---------- */
const nb=(o={})=>Object.assign({n:'Bloque',min:null,pct:null,km:'',sl:'',obs:''},o);
const pd=s=>{let m=0,ok=0;s.replace(/(\d+(?:[.,]\d+)?)\s*(h|min|m|s)(?![a-z])/gi,(a,n,u)=>{n=parseFloat(n.replace(',','.'));u=u.toLowerCase();m+=u==='h'?n*60:u==='s'?n/60:n;ok=1});return ok?m:null};
const RE=/((?:\d+(?:[.,]\d+)?\s*(?:h|min|m|s)(?![a-z])\s*)+)\s*(?:ramp\s*)?(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+(?:[.,]\d+)?))?\s*(%|w)/gi;
function pText(t,ftp){const B=[];let grp=null,hdr='';const fl=()=>{if(grp){for(let i=0;i<grp.n;i++)grp.b.forEach(b=>B.push({...b,n:b.n+(grp.n>1?' ('+(i+1)+'/'+grp.n+')':'')}));grp=null}};
 t.split(/\r?\n/).forEach(l=>{const s=l.trim();if(!s){fl();return}
  const h=s.match(/^(?!-)(.*?)(\d+)\s*x\s*$/i);if(h){fl();hdr=h[1].trim();grp={n:+h[2],b:[]};return}
  if(!s.startsWith('-')){fl();hdr=s;return}
  let body=s.replace(/^-\s*/,''),rp=1;const rm=body.match(/^(\d+)\s*x\s*(.*)$/i);if(rm){rp=+rm[1];body=rm[2]}
  const nm=(body.replace(/\d.*$/,'').trim()||hdr||'Bloque'),bl=[];
  body.replace(RE,(a,d,p1,p2,u)=>{let p=p2?(parseFloat(p1.replace(',','.'))+parseFloat(p2.replace(',','.')))/2:parseFloat(p1.replace(',','.'));if(u.toLowerCase()==='w')p=p/ftp*100;bl.push(nb({n:nm,min:pd(d),pct:Math.round(p)}))});
  if(grp)bl.forEach(b=>grp.b.push(b));else for(let i=0;i<rp;i++)bl.forEach(b=>B.push({...b,n:b.n+(rp>1?' ('+(i+1)+'/'+rp+')':'')}))});
 fl();if(!B.length)throw Error('no se han encontrado bloques con duraci\u00f3n e intensidad (formato esperado: "- 10m 55%")');return B}
function pZwo(x){const d=new DOMParser().parseFromString(x,'application/xml');if(d.querySelector('parsererror'))throw Error('XML no v\u00e1lido');const w=d.querySelector('workout');if(!w)throw Error('el archivo no contiene <workout>');const B=[];
 const g=(e,a)=>{const v=parseFloat(e.getAttribute(a));return isNaN(v)?null:v},pw=(e,o,l,h)=>{const a=g(e,o),lo=g(e,l),hi=g(e,h);return a!=null?a:lo!=null&&hi!=null?(lo+hi)/2:lo!=null?lo:hi!=null?hi:null},pc=v=>v==null?null:Math.round(v*100),rg=(e,l,h)=>{const lo=g(e,l),hi=g(e,h);return lo!=null&&hi!=null&&lo!==hi?Math.round(lo*100)+'\u2013'+Math.round(hi*100)+' % FTP (se usa la media)':''};
 const ev=e=>{const t=e.querySelector('textevent');return t?' '+t.getAttribute('message'):''},sec=a=>a==null?null:a/60;
 [...w.children].forEach(e=>{const t=e.tagName;
  if(/^(Warmup|Cooldown|Ramp|SteadyState)$/i.test(t)){const p=pc(pw(e,'Power','PowerLow','PowerHigh'));B.push(nb({n:(/cool/i.test(t)?'Enfriamiento':/warm/i.test(t)?'Calentamiento':zn(p).replace(/^\u2014$/,'Bloque'))+ev(e),min:sec(g(e,'Duration')),pct:p,obs:rg(e,'PowerLow','PowerHigh')}))}
  else if(/^IntervalsT$/i.test(t)){const r=g(e,'Repeat')||1,on=pc(pw(e,'OnPower','PowerOnLow','PowerOnHigh')),off=pc(pw(e,'OffPower','PowerOffLow','PowerOffHigh'));for(let i=0;i<r;i++){B.push(nb({n:'Intervalo '+(i+1)+'/'+r,min:sec(g(e,'OnDuration')),pct:on}));B.push(nb({n:'Recuperaci\u00f3n',min:sec(g(e,'OffDuration')),pct:off}))}}
  else if(/^FreeRide$/i.test(t))B.push(nb({n:'Libre',min:sec(g(e,'Duration'))}))});
 if(!B.length)throw Error('sin bloques reconocibles');return B}
function pMrc(x){const i=x.search(/\[COURSE DATA\]/i);if(i<0)throw Error('falta [COURSE DATA]');const R=x.slice(i).split(/\r?\n/).slice(1).map(l=>l.trim().split(/\s+/).map(Number)).filter(r=>r.length>=2&&!r.some(isNaN)),B=[];
 for(let k=1;k<R.length;k++){const dm=R[k][0]-R[k-1][0];if(dm<=0)continue;const p=Math.round((R[k][1]+R[k-1][1])/2),l=B[B.length-1];if(l&&l.pct===p&&R[k][1]===R[k-1][1])l.min+=dm;else B.push(nb({min:dm,pct:p}))}
 if(!B.length)throw Error('sin bloques');return B}
const IW=[[/vo2|z6/i,114],[/umbral|threshold|z5/i,100],[/sweet|\bss\b|z4/i,92],[/paso|tempo|z3/i,82],[/z2|resisten|endurance/i,66],[/z1|recup/i,50]];
function pNL(t){const B=[],N=[],num=s=>parseFloat(String(s).replace(',','.')),tk=(t.match(/(\d+(?:[.,]\d+)?)\s*km(?!\s*(?:al?|de)\s*\d)/i)||[])[1],th=(t.match(/(\d+(?:[.,]\d+)?)\s*(?:h|horas?)(?![a-z])/i)||[])[1];
 const re=/(\d+(?:[.,]\d+)?)\s*km\s*(?:al?|de)\s*(\d+(?:[.,]\d+)?)\s*%\s*(?:a ritmo de|a ritmo|en|a)?\s*([^;.\n]*)/gi;let m,km=0,i=0;
 while((m=re.exec(t))){i++;const tx=m[3],w=IW.find(z=>z[0].test(tx)),mn=(tx.match(/(\d+)\s*min/i)||[])[1];km+=num(m[1]);B.push(nb({n:'Puerto '+i,km:num(m[1]),sl:num(m[2]),pct:w?w[1]:null,min:mn?+mn:null,obs:tx.trim()}));if(!w)N.push('Puerto '+i+': intensidad no reconocida')}
 if(tk&&num(tk)>km+.5)B.push(nb({n:'Resto de la ruta',km:Math.round((num(tk)-km)*10)/10}));
 if(!B.length)throw Error('no se han identificado segmentos (ej.: "10 km al 6 % a ritmo de paso")');
 N.push('Faltan duraci\u00f3n e intensidad de algunos bloques: introd\u00facelas t\u00fa, no se estiman.');return{B,N,tot:th?Math.round(num(th)*60):''}}
/* ---------- motor ---------- */
function plan(B,p){
 const T=B.reduce((a,b)=>a+b.min,0),tl=[];let t0=0;B.forEach(b=>{tl.push({...b,s:t0,e:t0+b.min});t0+=b.min});
 const blk=t=>tl.find(b=>t>=b.s&&t<b.e)||tl[tl.length-1],nxt=t=>tl.find(b=>b.s>t),caps=p.combo.split('+').map(Number),V=caps[0]+caps[1],cMin=Math.min(...caps);
 const Lh=p.temp<=12?450:p.temp<=18?550:p.temp<=24?650:p.temp<=29?800:950,W=Lh*T/60,R=+p.rf||0,nRef=R>0?Math.floor((T-1)/R):0,Wp=Math.min(W,V*(1+nRef)),Ctot=Math.round(p.ch*T/60),NaT=(+p.na||0)*T/60;
 const hardAny=tl.some(b=>b.pct>=89),wt=b=>b.pct>=89?1.15:b.pct>=76?1:.9,cw=tl.reduce((a,b)=>a+wt(b)*b.min,0),target=t=>Ctot*tl.reduce((a,b)=>a+wt(b)*Math.max(0,Math.min(t,b.e)-b.s),0)/cw;
 /* bidones iniciales */
 const vi=Math.min(V,Wp),tb=vi/Lh*60,b1=Math.min(caps[0],vi),bots=[{cap:caps[0],ml:b1},{cap:caps[1],ml:vi-b1}].filter(b=>b.ml>0);
 const mx=+p.mx>0?+p.mx:90;let Dc0=Math.min(.09*vi,.7*Math.min(p.ch,mx)*tb/60),m0=fl5(Dc0/(MDc+.8*FRc)),f0=fl5(.8*m0);
 let Dc=0;const setB=m=>{const ff=fl5(.8*m);bots.forEach(b=>{const sh=b.ml/vi;b.m=r5(m*sh);b.f=r5(ff*sh);b.ch=b.m*MDc+b.f*FRc});Dc=bots.reduce((a,b)=>a+b.ch,0)};setB(m0);const mMax=m0;
 /* bolsas */
 const bt=cMin/Lh*60,bagT=[],bagOn=!!p.bx&&R>0&&nRef>=1;let bag=null,nbag=0;
 if(bagOn){const mk=e=>{const mm=fl5(Math.min((60-e)/(MDc+.8*FRc),.095*cMin/(MDc+.8*FRc))),ff=fl5(.8*mm);return{m:mm,f:ff,e,w:mm+ff+e,ch:mm*MDc+ff*FRc,na:e*NAg}};bag=mk(2.5);nbag=Math.min(4,nRef,Math.ceil(Math.max(0,Ctot*.4-Dc)/bag.ch));{let t0=tb;const n0=nbag;nbag=0;for(let k=0;k<n0;k++){const rp=Math.ceil(t0/R-1e-9)*R;if(rp>=T-bt*.5)break;bagT.push(rp);nbag++;t0=rp+bt}}if(nbag&&NaT>0){const eb=Math.max(2.5,Math.min(10,fl5(1.5*cMin/NAg),r5(Math.max(0,NaT-1.5*vi)/nbag/NAg)));bag=mk(eb)}}
 const ov=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c)),dd=(a,b)=>{let x=Dc*ov(a,b,0,tb)/tb;bagT.forEach(q=>x+=bag.ch*ov(a,b,q,q+bt)/bt);return x};
 /* tomas */
 const sl=[];for(let t=10;t<T-4;t+=20)sl.push({t,a:t-10,b:Math.min(T,t+10)});
 sl.forEach(s=>{s.dr=dd(s.a,s.b);const n=nxt(s.t),c=blk(s.t);s.c=c;s.hard=c.pct>=89||!!(n&&n.s-s.t<=10&&n.pct>=89);s.u=null});
 const used={g30:0,g45:0,gua:0},nH=Math.ceil(T/60),hh=[];
 for(let h=0;h<nH;h++){const a=h*60,b=Math.min(T,a+60),hd=tl.reduce((x,k)=>x+(k.pct>=89?ov(a,b,k.s,k.e):0),0);hh.push({a,len:b-a,hf:hd/(b-a)})}
 const mhf=hh.reduce((x,h)=>x+h.hf*h.len,0)/T;hh.forEach(h=>{h.tg=Math.min(mx*h.len/60,p.ch*h.len/60*Math.max(.92,Math.min(1.08,1+.16*(h.hf-mhf))))});
 const setDr=()=>sl.forEach(s=>{s.dr=dd(s.a,s.b)});
 const run=()=>{let dev=0;const pk=[];hh.forEach((H,hi)=>{const S=sl.filter(s=>Math.floor(s.a/60)===hi);if(!S.length)return;const dh=S.reduce((x,s)=>x+s.dr,0),need=H.tg-dh,room=mx*H.len/60-dh;
  const opts=(s,g)=>[null].concat(s.hard?['g30','g45']:g?['gua','g30','g45']:['gua']);
  const best=g=>{let b={d:1e9,c:null};const nab=+p.na>0?p.na*H.len/60:1e9,cur=[],rec=(i,sum,n,na)=>{if(i===S.length){const d=Math.abs(need-sum)+n+Math.max(0,na-nab)*.02;if(d<b.d)b={d,c:cur.slice()};return}opts(S[i],g).forEach(k=>{const c=k?CAT[k].ch:0;if(k&&sum+c>room+.01)return;cur[i]=k;rec(i+1,sum+c,n+(k?.75+((k!=='gua'&&!S[i].hard)?.5:0):0),na+(k?CAT[k].na:0))})};rec(0,0,0,0);return b};
  let b=best(false);if(b.d>4){const b2=best(true);if(b2.d<b.d-2)b=b2}dev+=b.d;pk.push([S,b.c])});return{dev,pk}};
 let bm=mMax,bdv=1e9;for(let m=mMax;m>=0;m-=.5){setB(m);setDr();const r=run();if(r.dev<bdv-.05){bdv=r.dev;bm=m}}
 setB(bm);setDr();run().pk.forEach(([S,c])=>{if(c)c.forEach((k,i)=>{if(k){S[i].u=k;used[k]++}})});
 /* sodio y evolytes */
 const gelNa=used.g30*CAT.g30.na+used.g45*CAT.g45.na,bagNa=nbag*(bag?bag.na:0),eNeed=Math.max(0,(NaT-gelNa-bagNa)/NAg),eMax=1.5*vi/NAg;let eTot=r5(Math.min(eNeed,eMax));
 bots.forEach(b=>{b.e=r5(eTot*b.ml/vi);b.na=b.e*NAg});eTot=bots.reduce((a,b)=>a+b.e,0);const NaIni=eTot*NAg;
 /* cronolog\u00eda */
 const ev=[],ml0=sl.map(s=>Lh*(s.b-s.a)/60);let fu=0;
 ev.push({t:0,b:tl[0].n,p:'Salida con '+bots.length+' bid\u00f3n(es) preparado(s)',q:'',ch:0,ml:0,na:0});
 for(let k=1;k<=nRef;k++)if(k*R<T&&fu<Wp)ev.push({t:k*R,b:blk(k*R).n,p:'Rellenar agua'+(bagT.indexOf(k*R)>-1?' + disolver bolsa '+(bagT.indexOf(k*R)+1):''),q:bagT.indexOf(k*R)>-1?'1 bolsa':'',ch:0,ml:0,na:0,ref:1});
 sl.forEach((s,i)=>{const ml=Math.max(0,Math.min(ml0[i],Wp-fu));fu+=ml;const na=NaIni*(ov(s.a,s.b,0,tb)/tb)+(()=>{let x=0;bagT.forEach(q=>x+=bag.na*ov(s.a,s.b,q,q+bt)/bt);return x})();
  ev.push({t:s.t,b:s.c.n,p:s.dr>0.5?'Bebida con CH':'Agua',q:Math.round(ml)+' ml',ch:s.dr,ml,na});
  if(s.u)ev.push({t:s.t,b:s.c.n,p:CAT[s.u].n,q:'1 ud.',ch:CAT[s.u].ch,ml:0,na:CAT[s.u].na,sol:s.u})});
 ev.sort((a,b)=>a.t-b.t);const CH=ev.reduce((a,e)=>a+e.ch,0),NA=ev.reduce((a,e)=>a+e.na,0),LQ=ev.reduce((a,e)=>a+e.ml,0),avg=CH/(T/60);
 const byH={},byB={};ev.forEach(e=>{if(!e.ch)return;const h=Math.floor(e.t/60)+1;byH[h]=(byH[h]||0)+e.ch;byB[e.b]=(byB[e.b]||0)+e.ch});
 const V_=[],ck=(ok,t)=>V_.push({ok,t});
 ck(Math.abs(avg-p.ch)<=Math.max(.05*p.ch,4),'CH/h: objetivo '+f(p.ch,1)+', obtenido '+f(avg,1)+' ('+(avg>=p.ch?'+':'')+f(avg-p.ch,1)+' g/h)');
 const hv=Object.keys(byH).map(h=>[+h,byH[h],(+h)*60<=T]),hmax=Math.max(...hv.map(x=>x[1])),fv=hv.filter(x=>x[2]&&(x[0]-1)*60+60<=T).map(x=>x[1]),spread=fv.length>1?Math.max(...fv)-Math.min(...fv):0;
 ck(p.ch<=mx,'Objetivo '+f(p.ch,1)+' g/h '+(p.ch<=mx?'dentro del m\u00e1ximo ordinario ('+mx+' g/h)':'supera el m\u00e1ximo ordinario ('+mx+' g/h): se planifica con tope de '+mx+' g/h (no se compensa en otras horas)'));
 ck(hmax<=mx+.5,'M\u00e1ximo por hora: '+f(hmax,1)+' g (l\u00edmite '+mx+' g) \u00b7 reparto: '+hv.map(x=>f(x[1],1)).join(' / ')+' g');
 ck(spread<=Math.max(15,.2*p.ch),'Diferencia entre horas completas: '+f(spread,1)+' g (m\u00e1x. admitida '+f(Math.max(15,.2*p.ch))+' g)');
 ck(!ev.some(e=>e.sol==='gua'&&blk(e.t).pct>=89),'Coherencia con la intensidad: sin s\u00f3lidos en bloques \u2265 Sweet Spot; geles solo en esfuerzos o cuando la guayaba no basta');
 ck(true,'Tomas viables: m\u00e1x. 1 producto s\u00f3lido por toma (cada 20 min)');
 ck(Math.abs(CH-Ctot)<=Math.max(.05*Ctot,4*T/60),'CH totales: objetivo '+Ctot+' g, planificado '+Math.round(CH)+' g ('+(CH>=Ctot?'+':'')+Math.round(CH-Ctot)+' g)');
 ck(bots.every(b=>b.ml<=b.cap),'Capacidad de bidones: '+bots.map(b=>b.ml.toFixed(0)+'/'+b.cap+' ml').join(' \u00b7 '));
 const cc=vi?Dc/vi*100:0,cb=bag?bag.ch/cMin*100:0;ck(cc<=10&&cb<=10,'Concentraci\u00f3n: bidones '+f(cc,1)+' g/100 ml'+(bag?', bolsa disuelta '+f(cb,1)+' g/100 ml':'')+' (m\u00e1x. 10)');
 ck(!bag||bag.w<=60,'Polvo por bolsa: '+(bag?f(bag.w,1)+' g (m\u00e1x. 60)':'sin bolsas'));ck(nbag<=4,'Bolsas: '+nbag+' (m\u00e1x. 4)');ck(nbag===0||!!p.bx,'Bolsa extra: '+(p.bx?(nbag?nbag+' bolsa(s) en el plan (m\u00e1x. 4)':'activada, pero no hacen falta o no hay recarga de agua tras vaciar los bidones'):'desactivada, sin bolsas'));
 ck(Object.values(used).every(Number.isInteger),'Productos comerciales en unidades completas: '+used.g30+' Gel30, '+used.g45+' Gel45, '+used.gua+' guayaba');
 ck(NaT===0||Math.abs(NA-NaT)/NaT<=.1,NaT?'Sodio: objetivo '+Math.round(NaT)+' mg, planificado '+Math.round(NA)+' mg ('+(NA>=NaT?'+':'')+Math.round(NA-NaT)+' mg)':'Sodio: sin objetivo definido ('+Math.round(NA)+' mg planificados)');
 ck(Wp>=W-1,'Agua: necesitas '+Math.round(W)+' ml, disponibles '+Math.round(Wp)+' ml'+(Wp<W-1?' \u2192 faltan '+Math.round(W-Wp)+' ml (sin puntos de recarga suficientes)':''));
 ck(ev.every((e,i)=>e.t>=0&&e.t<=T&&(i===0||e.t>=ev[i-1].t)),'Cronolog\u00eda coherente: '+ev.length+' eventos entre 0 y '+f(T)+' min');
 return{T,tl,Ctot,CH,NA,LQ,avg,bots,bag,nbag,used,eTot,vi,Lh,W,Wp,ev,byH,byB,val:V_,nRef,R,Dc,m0:bots.reduce((a,b)=>a+b.m,0),f0:bots.reduce((a,b)=>a+b.f,0)}}
window.AFA={plan,pText,pZwo,pMrc,pNL};
/* ---------- interfaz ---------- */
const tot=()=>ST.B.reduce((a,b)=>a+(+b.min||0),0);
function chk(){const e=[];if(!ST.B.length)e.push('A\u00f1ade al menos un bloque.');ST.B.forEach((b,i)=>{if(!(+b.min>0))e.push('Bloque '+(i+1)+': falta la duraci\u00f3n.');if(b.pct===null||b.pct===''||isNaN(+b.pct))e.push('Bloque '+(i+1)+': falta la intensidad (%FTP).')});
 if(ST.mode==='man'&&ST.B.length){if(!(+ST.tot>0))e.push('Indica la duraci\u00f3n total estimada.');else if(Math.abs(tot()-ST.tot)>5)e.push('La suma de bloques ('+f(tot())+' min) difiere '+f(Math.abs(tot()-ST.tot))+' min de la duraci\u00f3n total (m\u00e1x. \u00b15).')}
 if(!(+ST.p.ch>0))e.push('Indica el objetivo de CH/h.');return e}
function info(){const e=$('aaInfo');if(e)e.innerHTML='Duraci\u00f3n de los bloques: <b>'+f(tot())+' min</b> ('+hm(tot())+' h)'+(ST.mode==='man'&&+ST.tot?' \u00b7 declarada '+f(+ST.tot)+' min':'')+' \u00b7 distancia: '+f(ST.B.reduce((a,b)=>a+(+b.km||0),0),1)+' km'}
function R(){const p=ST.p,I=(k,l,ex='')=>`<label class="fl">${l}<input class="addn" data-p="${k}" inputmode="decimal" value="${esc(p[k]??'')}" ${ex}></label>`;
 root.innerHTML=`<div class="card"><h2>Avituallamiento autom\u00e1tico</h2><div class="fa" style="margin-bottom:10px"><button class="fb${ST.mode==='imp'?' p':''}" data-a="mi">Importar de Intervals.icu</button><button class="fb${ST.mode==='man'?' p':''}" data-a="mm">Ruta manual</button></div>`+
 (ST.mode==='imp'?`<label class="fl">Archivo del entrenamiento (.zwo, .mrc/.erg o texto)<input type="file" id="aaF" class="addn" accept=".zwo,.xml,.mrc,.erg,.txt"></label><label class="fl" style="margin-top:8px">o pega el texto del entrenamiento<textarea id="aaT" class="addn" rows="4" placeholder="- 10m 55%&#10;- 4x 8m 105% 4m 55%">${esc(ST.txt)}</textarea></label><div class="fa" style="margin-top:8px"><button class="fb p" data-a="lt">Cargar texto</button></div><p class="note">Se leen las duraciones y la intensidad (%FTP o vatios, con tu FTP de abajo) tal como vienen en el archivo.</p>`
 :`<label class="fl">Describe la ruta<textarea id="aaD" class="addn" rows="4" placeholder="Salida de 130 km, con tres puertos. Primero de 10 km al 6 % a ritmo de paso; ...">${esc(ST.desc)}</textarea></label><div class="fa" style="margin-top:8px"><button class="fb p" data-a="nl">Interpretar</button><button class="fb" data-a="ad">+ Bloque</button></div>`)+
 `<p class="note" id="aaMsg" ${MSG.startsWith('\u26a0')?'style="color:var(--coral);font-weight:600"':''}>${esc(MSG)}</p></div>
 <div class="card"><h2>Par\u00e1metros</h2><div class="exg" style="grid-template-columns:1fr 1fr">${I('ch','CH objetivo (g/h)')}${I('temp','Temperatura (\u00b0C)')}${I('na','Sodio objetivo (mg/h)','placeholder="sin objetivo"')}${I('rf','Recarga de agua cada (min, 0 = sin)')}${I('mx','M\u00e1x. CH por hora (g)')}${I('ftp','FTP (W)')}<label class="fl">Bidones<select data-p="combo">${['550+750','550+550','750+750'].map(c=>`<option${p.combo===c?' selected':''}>${c}</option>`).join('')}</select></label></div><label class="fl" style="flex-direction:row;align-items:center;gap:10px;margin-top:12px;font-size:.9rem;color:var(--ink)"><input type="checkbox" data-p="bx" style="width:20px;height:20px;flex:none"${p.bx?' checked':''}>Bolsa extra de CH (hasta 4 bolsas; requiere recarga de agua)</label></div>
 <div class="card"><h2>Estructura</h2>${NOTES.length?'<p class="note">'+NOTES.map(esc).join('<br>')+'</p>':''}${ST.mode==='man'?`<label class="fl" style="margin-bottom:8px">Duraci\u00f3n total estimada (min)<input class="addn" data-t="1" inputmode="decimal" value="${esc(ST.tot)}"></label>`:''}
 ${ST.B.length?ST.B.map((b,i)=>`<div class="exr"><div class="exn"><input class="addn" data-i="${i}" data-f="n" value="${esc(b.n)}" style="margin-right:6px"><span style="display:flex;gap:2px"><button class="x" data-a="up" data-i="${i}" aria-label="Subir">\u2191</button><button class="x" data-a="dn" data-i="${i}" aria-label="Bajar">\u2193</button><button class="x" data-a="rm" data-i="${i}" aria-label="Eliminar" style="font-size:.95rem;background:transparent">\ud83d\uddd1\ufe0f</button></span></div><div class="exg" style="grid-template-columns:repeat(4,1fr)">${[['min','Min'],['pct','%FTP'],['km','Km'],['sl','Pend.%']].map(([k,l])=>`<label class="fl">${l}<input class="addn" data-i="${i}" data-f="${k}" inputmode="decimal" value="${esc(b[k]??'')}"></label>`).join('')}</div><div class="fs" data-z="${i}" style="font-family:'Space Mono',monospace;font-size:.72rem;color:var(--mute);margin-top:4px">${zn(b.pct)}</div></div>`).join(''):'<p class="note">Sin bloques todav\u00eda.</p>'}
 <p class="note" id="aaInfo"></p><div class="fa">${ST.mode==='man'?'<button class="fb" data-a="ad">+ Bloque</button>':''}<button class="fb p" data-a="go">Generar plan</button></div></div><div id="aaOut"></div>`;info();out()}
function out(){const o=$('aaOut');if(!o)return;if(!RES){o.innerHTML='';return}const r=RES,ok=r.val.every(v=>v.ok),tb=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(x=>'<tr>'+x.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
 const bag=r.bag&&r.nbag?tb(['Bolsa','Malto (g)','Fruct. (g)','Evolytes (g)','Peso (g)','CH (g)','Na (mg)'],Array.from({length:r.nbag},(_,i)=>[i+1,f(r.bag.m,1),f(r.bag.f,1),f(r.bag.e,1),f(r.bag.w,1),f(r.bag.ch,1),Math.round(r.bag.na)])):'<p class="note">Sin bolsas de reserva.</p>';
 o.innerHTML=`<div class="card"><h2>${ok?'\u2705 Plan v\u00e1lido':'\u26a0\ufe0f Plan con desviaciones'}</h2><p class="note">${r.val.map(v=>(v.ok?'\u2705 ':'\u274c ')+esc(v.t)).join('<br>')}</p></div>
 <div class="card"><h2>A. Preparaci\u00f3n antes de salir</h2>${tb(['Bid\u00f3n','Agua (ml)','Malto (g)','Fruct. (g)','Evolytes (g)','CH (g)','Na (mg)','g/100 ml'],r.bots.map(b=>[b.cap+' ml',Math.round(b.ml),f(b.m,1),f(b.f,1),f(b.e,1),f(b.ch,1),Math.round(b.na),f(b.ch/b.ml*100,1)]))}
 <p class="note">Guayabas: <b>${r.used.gua}</b> \u00b7 Gel30: <b>${r.used.g30}</b> \u00b7 Gel45: <b>${r.used.g45}</b> \u00b7 Agua inicial: <b>${Math.round(r.vi)} ml</b><br>Rellenos de agua: ${r.nRef&&r.R?r.nRef+' (cada '+r.R+' min; minutos '+Array.from({length:r.nRef},(_,i)=>(i+1)*r.R).filter(x=>x<r.T).join(', ')+')':'ninguno'}</p>${bag}</div>
 <div class="card"><h2>B. Cronolog\u00eda de ingesta</h2>${tb(['Tiempo','Bloque','Producto','Cant.','CH (g)','L\u00edquido','Na (mg)'],r.ev.map(e=>[hm(e.t),esc(e.b),e.p,e.q,f(e.ch,1),e.ml?Math.round(e.ml)+' ml':'',Math.round(e.na)]))}</div>
 <div class="card"><h2>C. Resumen nutricional</h2><p class="note">CH totales: <b>${Math.round(r.CH)} g</b> \u00b7 objetivo medio ${f(+ST.p.ch,1)} g/h \u00b7 real <b>${f(r.avg,1)} g/h</b> (sobre ${f(r.T)} min)<br>Sodio: <b>${Math.round(r.NA)} mg</b> \u00b7 ${f(r.NA/(r.T/60))} mg/h \u00b7 L\u00edquido: <b>${Math.round(r.LQ)} ml</b><br>Productos: ${r.used.gua+r.used.g30+r.used.g45} ud. (${r.used.gua} guayaba, ${r.used.g30} Gel30, ${r.used.g45} Gel45) + ${r.bots.length} bid\u00f3n(es) con mezcla${r.nbag?' + '+r.nbag+' bolsa(s)':''}</p>
 ${tb(['Hora','CH (g)'],Object.keys(r.byH).map(h=>[h,f(r.byH[h],1)]))}${tb(['Bloque','CH (g)'],Object.keys(r.byB).map(k=>[esc(k),f(r.byB[k],1)]))}</div>`}
function load(B,n,N){ST.B=B;ST.name=n||'';NOTES=N||[];RES=null;if(ST.mode==='imp')ST.tot=Math.round(tot());sv();R()}
root.addEventListener('input',e=>{const t=e.target;if(t.dataset.p){ST.p[t.dataset.p]=t.type==='checkbox'?t.checked:t.value;sv();return}if(t.dataset.t){ST.tot=t.value;sv();info();return}if(t.id==='aaT'){ST.txt=t.value;sv();return}if(t.id==='aaD'){ST.desc=t.value;sv();return}
 if(t.dataset.f){const b=ST.B[+t.dataset.i];if(!b)return;const k=t.dataset.f;b[k]=k==='n'?t.value:t.value.trim()===''?(k==='min'||k==='pct'?null:''):parseFloat(t.value.replace(',','.'));if(k==='pct'){const z=root.querySelector('[data-z="'+t.dataset.i+'"]');if(z)z.textContent=zn(b.pct)}sv();info()}});
root.addEventListener('change',e=>{const t=e.target;if(t.dataset.p==='combo'){ST.p.combo=t.value;sv()}
 if(t.id==='aaF'&&t.files[0]){const fl=t.files[0],rd=new FileReader();rd.onload=()=>{try{const x=String(rd.result),ex=fl.name.split('.').pop().toLowerCase(),B=ex==='zwo'||ex==='xml'?pZwo(x):ex==='mrc'||ex==='erg'?pMrc(x):pText(x,+ST.p.ftp||297);MSG=B.length+' bloques le\u00eddos de '+fl.name;load(B,fl.name,B.some(b=>b.pct==null)?['Hay bloques sin intensidad en el archivo: indica el %FTP.']:[])}catch(er){MSG='\u26a0 '+er.message;R()}};rd.readAsText(fl);t.value=''}});
root.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,i=+t.dataset.i;
 if(a==='mi'||a==='mm'){ST.mode=a==='mi'?'imp':'man';MSG='';sv();R()}
 else if(a==='lt'){try{const B=pText($('aaT').value,+ST.p.ftp||297);MSG=B.length+' bloques le\u00eddos del texto';load(B,'texto',[])}catch(er){MSG='\u26a0 '+er.message;R()}}
 else if(a==='nl'){try{const r=pNL($('aaD').value);ST.tot=r.tot;MSG=r.B.length+' segmentos interpretados. Rev\u00edsalos y completa los datos que faltan.';load(r.B,'ruta',r.N)}catch(er){MSG='\u26a0 '+er.message;R()}}
 else if(a==='ad'){ST.B.push(nb({n:'Bloque '+(ST.B.length+1)}));sv();R()}
 else if(a==='rm'){ST.B.splice(i,1);RES=null;sv();R()}
 else if(a==='up'&&i>0||a==='dn'&&i<ST.B.length-1){const j=a==='up'?i-1:i+1;[ST.B[i],ST.B[j]]=[ST.B[j],ST.B[i]];sv();R()}
 else if(a==='go'){const er=chk();if(er.length){MSG='\u26a0 '+er.join(' ');RES=null;R();return}MSG='';try{RES=plan(ST.B.map(b=>({...b,min:+b.min,pct:+b.pct})),{...ST.p,ch:+ST.p.ch,temp:+ST.p.temp||20,rf:+ST.p.rf||0,na:+ST.p.na||0});R();$('aaOut').scrollIntoView({behavior:'smooth'})}catch(x){MSG='\u26a0 Error de c\u00e1lculo: '+x.message;R()}}});
R();
}catch(e){console.error('AvitAuto',e);const r=document.getElementById('aaRoot');if(r)r.innerHTML='<div class="card"><p class="note" style="color:var(--coral)">Error al iniciar: '+e.message+'</p></div>'}})();
