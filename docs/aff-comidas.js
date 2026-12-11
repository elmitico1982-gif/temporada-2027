/* AFF · Comidas, panel único (v91, ajuste 1.10)
   Sustituye la interfaz antigua de la pestaña Comidas (anillos + una tarjeta por comida) por un solo panel con el aspecto de «Tu día».
   - aff-alimentos.js, aff-nutricion.js y aff-dia.js NO se tocan.
   - Datos: el plan (comidas recalculadas) sale de AFFDIA.nutDay (aff-dia.js); la base de alimentos, de ALIM (aff-alimentos.js).
   - Registro: las mismas claves que ya usaba Comidas: localStorage «comidas» (log por día y comida), «comidasts» y «cmpf» (recientes y favoritos),
     y el mismo documento remoto «comidas» cuando existe window.claude. Se lee de localStorage en cada pintado, nunca de una copia en memoria.
   - La interfaz antigua queda oculta (no se elimina) y la tira de días se conserva: es la que cambia el día en Nutrición.
   - window.CMX.ing se sustituye por una versión que lee el log actual, porque la copia en memoria de aff-alimentos.js ya no se actualiza.
   - Si falta algo (AFFDIA, ALIM, Nutrición…) el módulo no hace nada y la interfaz antigua sigue visible.
   Se carga después de aff-dia.js. */
(function(){try{
const $=id=>document.getElementById(id);
const host=$('comidas'),oldOut=$('cmeals'),nut=$('nutri');
if(!host||!oldOut||!nut||!host.shadowRoot||!nut.shadowRoot||!window.AFFDIA||typeof AFFDIA.nutDay!=='function'||!window.ALIM||typeof ALIM.list!=='function')return;
const nsr=nut.shadowRoot,hsr=host.shadowRoot;
const K='comidas',T='comidasts',PK='cmpf';
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=x=>(x>0?'+':x<0?'−':'')+nf(Math.abs(x));
const rd=x=>Math.round(x);
const fm=x=>String(Math.round(x*10)/10).replace('.',',');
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

/* ---------- estilos (todo bajo #cpanel: no afecta al resto de la web) ---------- */
const CSS=`#cpanel{--tdch:#b5573f;--tdp:#1f9a6e;--tdg:#a77a4a;margin-bottom:14px}
[data-theme="dark"] #cpanel{--tdch:#e07a5f;--tdp:#34d399;--tdg:#d4a574}
#cpanel button,#cpanel input{font:inherit}
#cpanel .glass-card{padding:18px 16px}
#cpanel .td-s{display:flex;flex-direction:column;gap:12px}
#cpanel .td-sh{display:flex;justify-content:space-between;align-items:center;gap:8px}
#cpanel .td-eb{font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
#cpanel .td-v{font-size:.86rem;color:var(--mute);margin:0}
#cpanel .td-a{display:flex;gap:8px;flex-wrap:wrap}
#cpanel .td-chip{font-size:.8rem;padding:5px 12px;border-radius:999px;background:var(--lime);color:#0F110F;font-weight:500;border:0;cursor:default}
#cpanel .td-chip.s{background:var(--soft);color:var(--ink);border:1px solid var(--line)}
#cpanel button.td-chip{cursor:pointer}
#cpanel button.td-chip.on{background:var(--btn);color:var(--onbtn);border-color:transparent}
#cpanel .td-big{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}#cpanel .td-big b{font:700 1.9rem 'Space Mono',ui-monospace,monospace;letter-spacing:-.04em}#cpanel .td-big span{color:var(--mute);font-size:.9rem}
#cpanel .td-ch{color:var(--tdch)}#cpanel .td-p{color:var(--tdp)}#cpanel .td-g{color:var(--tdg)}
#cpanel .td-pb{height:8px;border-radius:99px;background:var(--bar);overflow:hidden}#cpanel .td-pb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--emerald),var(--emerald-light))}#cpanel .td-pb.thin{height:6px;margin-top:4px}#cpanel .td-pb.thin i{background:currentColor}
#cpanel .td-pl{display:flex;justify-content:space-between;font-size:.78rem;color:var(--mute);margin:5px 0 0}#cpanel .td-pl b{color:var(--ink);font-weight:500;white-space:nowrap}
#cpanel .td-macs{display:flex;flex-direction:column;gap:10px}
#cpanel .td-mc .mh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.88rem}#cpanel .td-mc .mh>span:first-child{font-weight:500}#cpanel .td-mc .mh .mono{font:.8rem 'Space Mono',ui-monospace,monospace;color:var(--ink)}#cpanel .td-mc .mh em{font-style:normal;font-size:.74rem;color:var(--mute);min-width:38px;text-align:right}
#cpanel .td-ml{display:flex;flex-direction:column}
#cpanel .td-r{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line);cursor:pointer;-webkit-tap-highlight-color:transparent}
#cpanel .td-m:first-child>.td-r{border-top:0}
#cpanel .td-ck{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--bar);flex:none;margin-top:3px;display:grid;place-items:center;font-size:.62rem;font-weight:700}#cpanel .td-ck.on{background:var(--acc);border-color:var(--acc);color:var(--onacc)}
#cpanel .td-r .t{flex:1;min-width:0}#cpanel .td-r .t>b{font-weight:500;display:block;line-height:1.3}#cpanel .td-r .t small{display:block;font:.68rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
#cpanel .td-r .mx3{white-space:nowrap}#cpanel .td-r .hr{margin-right:8px}#cpanel small .nw{white-space:nowrap}
#cpanel .td-r small i{font-style:normal;opacity:.65}
#cpanel .td-r:not(.reg) .t small,#cpanel .td-r:not(.reg) .kc{opacity:.7}#cpanel .td-r:not(.reg) .kc{font-weight:400}#cpanel .td-r.reg .t small b{font-weight:700}#cpanel .td-r .kc{font:700 .88rem 'Space Mono',ui-monospace,monospace;white-space:nowrap}
#cpanel .td-r.next{background:var(--soft);border-radius:14px;padding:9px 10px;margin:2px -10px;border-top:0}
#cpanel .td-chev{flex:none;margin-top:1px;color:var(--mute);transition:transform .2s;display:grid;place-items:center;width:20px;height:22px}
#cpanel .td-m.o .td-chev{transform:rotate(180deg)}
#cpanel .td-ib{width:36px;height:36px;border-radius:50%;border:0;background:var(--soft);color:var(--ink);display:grid;place-items:center;cursor:pointer;flex:none;padding:0}
#cpanel .td-ib.d{color:var(--coral)}#cpanel .td-ib.p{background:var(--btn);color:var(--onbtn)}#cpanel .td-ib.on{color:var(--gold)}
#cpanel .td-b{border:0;border-radius:999px;padding:9px 16px;font-size:.82rem;font-weight:500;cursor:pointer;background:var(--soft);color:var(--ink);display:inline-flex;align-items:center;gap:6px}#cpanel .td-b.p{background:var(--btn);color:var(--onbtn)}#cpanel .td-b:disabled{opacity:.45;cursor:default}
#cpanel .td-add{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;border:0;border-radius:999px;padding:11px 16px;background:var(--btn);color:var(--onbtn);font-weight:500;font-size:.92rem;cursor:pointer}
#cpanel .td-add span{width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center}
[data-theme="dark"] #cpanel .td-add span{background:rgba(10,15,13,.2)}
#cpanel .td-fd{padding:0 0 10px 28px;display:flex;flex-direction:column;gap:2px}
#cpanel .td-fd>p{margin:2px 0 4px;font-size:.8rem;color:var(--mute)}
#cpanel .td-f{display:flex;gap:8px;align-items:flex-start;justify-content:space-between;padding:8px 0;border-top:1px dashed var(--line)}#cpanel .td-fd>.td-f:first-child{border-top:0}
#cpanel .td-f .t{min-width:0;flex:1}#cpanel .td-f .t>b{font-weight:500;display:block;line-height:1.3;font-size:.92rem}
#cpanel .td-f small{display:block;font:.66rem 'Space Mono',ui-monospace,monospace;color:var(--mute);line-height:1.55}
#cpanel .td-f small .q{color:var(--ink);font-weight:700}
#cpanel .td-ia{display:flex;gap:6px;flex:none}
#cpanel .td-f.flash{animation:aff-cm-fl 1.4s ease-out;border-radius:12px}
@keyframes aff-cm-fl{0%,100%{background:transparent}25%{background:var(--soft)}}
#cpanel .td-fa{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-top:8px;border-top:1px dashed var(--line)}
#cpanel .td-fa .sp{flex:1}
#cpanel .td-days{display:flex;gap:6px;flex-wrap:wrap;padding:8px 0 0}
#cpanel .td-in{font-weight:500;font-size:.95rem;padding:9px 12px;border:1px solid var(--line);border-radius:14px;background:var(--soft);color:var(--ink);width:96px;min-width:0}
#cpanel .td-q{display:flex;align-items:center;gap:8px;padding-top:6px}#cpanel .td-q .u{color:var(--mute);font-size:.84rem}
#cpanel .td-vr{font:.66rem 'Space Mono',monospace;color:var(--mute);padding-top:6px;min-height:1.4em}
#cpanel .td-cmp{display:flex;flex-direction:column;gap:10px;background:var(--soft);border-radius:20px;padding:14px}
#cpanel .td-cmp .td-sh .td-eb{color:var(--ink)}
#cpanel .td-chips{display:flex;flex-wrap:wrap;gap:6px}
#cpanel .td-search{display:flex;align-items:center;gap:8px;background:var(--glass-bg);border:1px solid var(--line);border-radius:999px;padding:0 14px;color:var(--mute)}
#cpanel .td-search input{flex:1;min-width:0;border:0;background:none;color:var(--ink);font-size:.95rem;padding:10px 0;outline:none;width:auto}
#cpanel .td-search:focus-within{border-color:var(--acc)}
#cpanel .td-fl{max-height:244px;overflow-y:auto;display:flex;flex-direction:column;margin:0 -4px}
#cpanel .td-fi{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 4px;border-top:1px solid var(--line);cursor:pointer}#cpanel .td-fl>.td-fi:first-child{border-top:0}
#cpanel .td-fi .t{min-width:0}#cpanel .td-fi .t>b{font-weight:500;display:block;line-height:1.3;font-size:.92rem}#cpanel .td-fi small{display:block;font:.64rem 'Space Mono',monospace;color:var(--mute)}
#cpanel .td-fl>p{margin:6px 4px;font-size:.84rem;color:var(--mute)}
#cpanel .td-sel{display:flex;flex-direction:column;gap:10px}
#cpanel .td-sel .hd{display:flex;justify-content:space-between;align-items:center;gap:8px}#cpanel .td-sel .hd b{font-weight:500;font-size:1rem}
#cpanel .td-tl{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#cpanel .td-tl div{background:var(--glass-bg);border:1px solid var(--line);border-radius:14px;padding:8px 2px;text-align:center}
#cpanel .td-tl b{display:block;font:700 1rem 'Space Mono',monospace}#cpanel .td-tl small{font:.58rem 'Space Mono',monospace;color:var(--mute);text-transform:uppercase}
#cpanel .td-after{font:.68rem 'Space Mono',monospace;color:var(--mute);line-height:1.6;margin:0}#cpanel .td-after b{font-weight:700}`;
function css(){if($('aff-comidas-css'))return;const s=document.createElement('style');s.id='aff-comidas-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- iconos ---------- */
const IC={plus:'<path d="M12 5v14M5 12h14"/>',pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',check:'<path d="M5 12l5 5L20 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',chev:'<path d="M6 9l6 6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>'};
const ic=(n,s,fill)=>'<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';

/* ---------- estado de la interfaz ---------- */
let CUR='',OPEN=null,CQ=null,ED=null,CPY=null,FLASH=null,SIG='',MD=null,FOCUS=null;
const panel=document.createElement('div');panel.id='cpanel';
host.insertAdjacentElement('afterend',panel);

function model(){const k=cur(),L=getLog(),d=L[k];return{k,nd:AFFDIA.nutDay(k),items:d&&typeof d==='object'?d:{}}}
const itemsOf=(M,id)=>Array.isArray(M.items[id])?M.items[id]:[];

/* ---------- piezas ---------- */
function mac(cl,lab,v,o,has){
 if(!has)return'<div class="td-mc"><div class="mh"><span class="'+cl+'">'+lab+'</span><span class="mono"><b>'+nf(o)+' g</b></span><em>plan</em></div><div class="td-pb thin '+cl+'"><i style="width:0"></i></div></div>';
 const p=o>0?Math.round(v/o*100):0;
 return'<div class="td-mc"><div class="mh"><span class="'+cl+'">'+lab+'</span><span class="mono"><b>'+nf(v)+'</b> / '+nf(o)+' g</span><em>'+p+' %</em></div><div class="td-pb thin '+cl+'"><i style="width:'+Math.min(100,p)+'%"></i></div></div>'}
function foodRow(M,mid,i){
 const x=itemsOf(M,mid)[i];if(!x)return'';const v=macrosOf(x,+x.q||0),u=x.m==='u'?'ud.':'g';
 if(ED&&ED.m===mid&&ED.i===i)return'<div class="td-f"><div class="t"><b>'+esc(x.n)+'</b><div class="td-q"><input class="td-in" id="cpEd" inputmode="decimal" maxlength="6" value="'+esc(String(x.q).replace('.',','))+'" aria-label="'+(x.m==='u'?'Unidades':'Gramos')+'"><span class="u">'+u+'</span><button class="td-ib p" type="button" data-act="sv" aria-label="Guardar">'+ic('check')+'</button><button class="td-ib" type="button" data-act="ce" aria-label="Cancelar">'+ic('x')+'</button></div><div class="td-vr" id="cpEdPv"></div></div></div>';
 return'<div class="td-f'+(FLASH===mid+':'+i?' flash':'')+'"><div class="t"><b>'+esc(x.n)+'</b><small><span class="q">'+fm(x.q)+' '+u+'</span> · <span class="td-ch nw">CH '+fm(v.ch)+'</span> · <span class="td-p nw">P '+fm(v.p)+'</span> · <span class="td-g nw">G '+fm(v.g)+'</span> · <span class="nw">'+Math.round(v.k)+' kcal</span></small></div><div class="td-ia"><button class="td-ib" type="button" data-act="ed" data-m="'+mid+'" data-i="'+i+'" aria-label="Editar cantidad">'+ic('pen',16)+'</button><button class="td-ib d" type="button" data-act="rm" data-m="'+mid+'" data-i="'+i+'" aria-label="Eliminar alimento">'+ic('trash',16)+'</button></div></div>'}
function mealHtml(M,m,i,nx){
 const on=!!m.real,e=effm(m),o=OPEN===m.id,L=itemsOf(M,m.id);
 const mac3=on?'CH <b class="td-ch">'+e.ch+'</b><i>/'+m.ch+'</i> · P <b class="td-p">'+e.p+'</b><i>/'+m.p+'</i> · G <b class="td-g">'+e.g+'</b><i>/'+m.g+'</i>':'plan · CH '+m.ch+' · P '+m.p+' · G '+m.g;
 let fd='';
 if(o){
  fd='<div class="td-fd">'+(L.length?L.map((_,k)=>foodRow(M,m.id,k)).join(''):'<p>Sin alimentos registrados. Se muestra el plan.</p>')+
   '<div class="td-fa"><button class="td-b p" type="button" data-act="add" data-m="'+m.id+'">'+ic('plus',15)+' Añadir a '+esc(m.n)+'</button><span class="sp"></span>'+(L.length?'<button class="td-ib" type="button" data-act="cp" data-m="'+m.id+'" aria-label="Copiar comida a otro día" aria-expanded="'+(CPY===m.id)+'">'+ic('copy',16)+'</button>':'')+'</div>'+
   (CPY===m.id?'<div class="td-days">'+(wdays(M.k).length?wdays(M.k).map(d=>'<button class="td-chip s" type="button" data-act="cpt" data-m="'+m.id+'" data-d="'+d+'">'+esc(dlab(d))+'</button>').join(''):'<p>Carga una pauta en Settings para elegir otro día.</p>')+'</div>':'')+'</div>';
 }
 return'<div class="td-m'+(o?' o':'')+'"><div class="td-r'+(i===nx?' next':'')+(on?' reg':'')+'" role="button" tabindex="0" aria-expanded="'+o+'" data-act="tg" data-m="'+m.id+'"><span class="td-ck'+(on?' on':'')+'" aria-label="'+(on?'Registrada':'Pendiente')+'">'+(on?'✓':'')+'</span><div class="t"><b>'+esc(m.n)+'</b><small>'+(m.hora?'<span class="hr">'+esc(m.hora)+'</span> ':'')+'<span class="mx3">'+mac3+'</span></small></div><span class="kc">'+nf(kc3(e))+'</span><span class="td-chev">'+ic('chev',16)+'</span></div>'+fd+'</div>'}
function foodItems(){
 const A=ALIM.list().sort((a,b)=>a.n.localeCompare(b.n,'es')),P=getPrefs(),qs=nrm(CQ.q).split(/\s+/).filter(Boolean);
 let L=CQ.tab==='rec'?P.rec.map(i=>A.find(x=>x.id===i)).filter(Boolean):CQ.tab==='fav'?A.filter(x=>P.fav.indexOf(x.id)>-1):A;
 if(qs.length)L=L.filter(x=>{const n=nrm(x.n);return qs.every(t=>n.indexOf(t)>-1)});
 if(!A.length)return'<p>Primero añade alimentos en Settings → Alimentos.</p>';
 if(!L.length)return'<p>'+(qs.length?'Sin coincidencias.':CQ.tab==='rec'?'Aún no hay recientes.':'Aún no hay favoritos. Marca la estrella en un alimento.')+'</p>';
 return L.slice(0,80).map(f=>{const fv=P.fav.indexOf(f.id)>-1;return'<div class="td-fi" role="button" tabindex="0" data-act="pk" data-i="'+esc(f.id)+'"><div class="t"><b>'+esc(f.n)+'</b><small>'+(f.m==='u'?'por unidad':'por 100 g')+' · '+kf(f)+' kcal · <span class="td-p">P '+fm(f.p)+'</span> · <span class="td-ch">CH '+fm(f.ch)+'</span> · <span class="td-g">G '+fm(f.g)+'</span></small></div><button class="td-ib'+(fv?' on':'')+'" type="button" data-act="fv" data-i="'+esc(f.id)+'" aria-label="Favorito" aria-pressed="'+fv+'">'+ic('star',16,fv)+'</button></div>'}).join('')}
const foodById=id=>ALIM.list().filter(x=>x.id===id)[0];
function composerHtml(nd){
 const chips=nd.meals.map(m=>'<button class="td-chip s'+(CQ.m===m.id?' on':'')+'" type="button" data-act="cm" data-m="'+m.id+'">'+esc(m.n)+'</button>').join('');
 let body;
 if(!CQ.sel)body='<label class="td-search">'+ic('search',16)+'<input id="cpQ" autocomplete="off" placeholder="Buscar alimento…" value="'+esc(CQ.q)+'" aria-label="Buscar alimento"></label><div class="td-chips"><button class="td-chip s'+(CQ.tab==='rec'?' on':'')+'" type="button" data-act="tab" data-t="rec">Recientes</button><button class="td-chip s'+(CQ.tab==='fav'?' on':'')+'" type="button" data-act="tab" data-t="fav">Favoritos</button></div><div class="td-fl" id="cpList">'+foodItems()+'</div>';
 else{const f=foodById(CQ.sel);
  if(!f){CQ.sel=null;return composerHtml(nd)}
  const fv=getPrefs().fav.indexOf(CQ.sel)>-1;
  body='<div class="td-sel"><div class="hd"><b>'+esc(f.n)+'</b><button class="td-ib'+(fv?' on':'')+'" type="button" data-act="fv" data-i="'+esc(CQ.sel)+'" aria-label="Favorito" aria-pressed="'+fv+'">'+ic('star',16,fv)+'</button></div><small style="font:.66rem \'Space Mono\',monospace;color:var(--mute)">'+(f.m==='u'?'por unidad':'por 100 g')+' · '+kf(f)+' kcal</small>'+
  '<div class="td-q" style="padding-top:0"><input class="td-in" id="cpG" inputmode="decimal" maxlength="6" value="'+esc(CQ.qty)+'" aria-label="'+(f.m==='u'?'Unidades':'Gramos')+'"><span class="u">'+(f.m==='u'?'unidades':'gramos')+'</span></div>'+
  '<div class="td-tl" id="cpTl"></div><p class="td-after" id="cpAf"></p>'+
  '<div class="td-fa" style="border:0;padding:0"><button class="td-b p" type="button" data-act="ok" id="cpOk">'+ic('plus',15)+' Añadir</button><button class="td-b" type="button" data-act="bk">Cambiar alimento</button></div></div>'}
 return'<div class="td-cmp"><div class="td-sh"><span class="td-eb">Añadir alimento</span><button class="td-ib" type="button" data-act="cx" aria-label="Cerrar">'+ic('x',16)+'</button></div><div class="td-chips" role="group" aria-label="Comida">'+chips+'</div>'+body+'</div>'}

function html(M){
 const nd=M.nd;
 if(!nd||!nd.meals||!nd.meals.length)return'<div class="glass-card"><div class="td-s"><div class="td-sh"><span class="td-eb">Comidas</span></div><p class="td-v">No hay pauta nutricional para este día. Carga la pauta en Settings.</p><div class="td-a"><button class="td-b" type="button" data-act="set">Ir a Settings</button></div></div></div>';
 const meals=nd.meals,has=meals.some(m=>m.real),
  Tt=meals.reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),
  X=meals.filter(m=>m.real).map(effm).reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g,k:a.k+kc3(m)}),{ch:0,p:0,g:0,k:0}),
  pct=Tt.k>0?rd(X.k/Tt.k*100):0,nx=meals.findIndex(m=>!m.real&&m.id!=='int');
 let chip;
 if(nd.susp)chip='Entreno suspendido';
 else if(!nd.kjP)chip='Sin entreno de bici';
 else if(!nd.recalc)chip='Plan de la pauta';
 else if(Math.abs(nd.eff)<1)chip='Plan sin cambios';
 else chip='Recalculado '+sg(nd.eff)+' kcal';
 const kcal=has
  ?'<div class="td-big"><b>'+nf(X.k)+'</b><span>/ '+nf(Tt.k)+' kcal</span></div><div class="td-pb" style="margin-top:6px"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="td-pl"><span>Registrado sobre el objetivo</span><b>'+pct+' %</b></div>'
  :'<div class="td-big"><b>'+nf(Tt.k)+'</b><span>kcal · plan del día</span></div><div class="td-pb" style="margin-top:6px"><i style="width:0"></i></div><div class="td-pl"><span>Aún sin alimentos registrados</span><b>0 %</b></div>';
 const act=CQ?composerHtml(nd):'<button class="td-add" type="button" data-act="add"><span>'+ic('plus',14)+'</span>Añadir alimento</button>';
 return'<div class="glass-card"><div class="td-s"><div class="td-sh"><span class="td-eb">Comidas</span><span class="td-chip s">'+esc(chip)+'</span></div><div>'+kcal+'</div>'+act+
  '<div class="td-macs">'+mac('td-ch','Carbohidratos',X.ch,Tt.ch,has)+mac('td-p','Proteína',X.p,Tt.p,has)+mac('td-g','Grasas',X.g,Tt.g,has)+'</div>'+
  '<div class="td-ml">'+meals.map((m,i)=>mealHtml(M,m,i,nx)).join('')+'</div></div></div>'}

/* ---------- vistas previas (no reconstruyen el panel: así no se pierde el foco al escribir) ---------- */
function cmpPrev(){
 if(!CQ||!CQ.sel||!MD||!MD.nd)return;const f=foodById(CQ.sel),n=pq(CQ.qty),tl=$('cpTl'),af=$('cpAf'),ok=$('cpOk');if(!f||!tl)return;
 const v=n?macrosOf(f,n):null;
 tl.innerHTML=[['kcal',v?Math.round(v.k):'—',''],['CH',v?fm(v.ch):'—','td-ch'],['Prot.',v?fm(v.p):'—','td-p'],['Grasas',v?fm(v.g):'—','td-g']].map(a=>'<div><b class="'+a[2]+'">'+a[1]+'</b><small>'+a[0]+'</small></div>').join('');
 ok.disabled=!n;
 if(!v){af.innerHTML='';return}
 const m=MD.nd.meals.find(x=>x.id===CQ.m);if(!m){af.innerHTML='';return}
 const c=m.real||{ch:0,p:0,g:0},nx={ch:c.ch+rd(v.ch),p:c.p+rd(v.p),g:c.g+rd(v.g)};
 af.innerHTML='Tras añadir · '+esc(m.n)+': <span class="td-ch">CH <b>'+nx.ch+'</b>/'+m.ch+'</span> · <span class="td-p">P <b>'+nx.p+'</b>/'+m.p+'</span> · <span class="td-g">G <b>'+nx.g+'</b>/'+m.g+'</span>'}
function edPrev(){
 const i=$('cpEd');if(!i||!ED||!MD)return;const x=itemsOf(MD,ED.m)[ED.i],pv=$('cpEdPv'),sv=panel.querySelector('[data-act="sv"]');if(!x||!pv)return;
 const n=pq(i.value);if(sv)sv.disabled=!n;
 if(!n){pv.textContent='';return}
 const a=macrosOf(x,+x.q||0),b=macrosOf(x,n),s=v=>{const r=Math.round(v*10)/10;return(r>0?'+':r<0?'−':'')+fm(Math.abs(r))};
 pv.innerHTML='Variación: '+sg(Math.round(b.k)-Math.round(a.k))+' kcal · <span class="td-ch">CH '+s(b.ch-a.ch)+'</span> · <span class="td-p">P '+s(b.p-a.p)+'</span> · <span class="td-g">G '+s(b.g-a.g)+'</span>'}
const defMeal=nd=>{const m=nd&&nd.meals.find(x=>!x.real&&x.id!=='int');return m?m.id:(nd&&nd.meals[0]?nd.meals[0].id:'')};

/* ---------- pintado ---------- */
/* oculta los anillos de la interfaz antigua y deja solo la tira de días (la rehace aff-alimentos.js en cada pintado) */
function trim(){try{const box=[].slice.call(hsr.children).filter(e=>e.tagName==='DIV').pop();if(!box)return;[].forEach.call(box.children,c=>{if(!c.classList.contains('days'))c.style.display='none'})}catch(e){}}
function render(force){
 trim();
 const M=model();
 if(M.k!==CUR){CUR=M.k;OPEN=null;CQ=null;ED=null;CPY=null;FLASH=null;force=true}
 const nd=M.nd,sig=JSON.stringify([M.k,nd?[nd.hasPlan,nd.kjP,nd.recalc,nd.eff,nd.susp,nd.meals.map(m=>[m.id,m.n,m.hora,m.ch,m.p,m.g,m.real])]:null,M.items]);
 if(!force&&sig===SIG)return;
 SIG=sig;MD=M;
 const a=document.activeElement,fid=a&&panel.contains(a)&&a.id?a.id:null,s0=fid&&a.selectionStart!=null?a.selectionStart:null,s1=fid&&a.selectionEnd!=null?a.selectionEnd:null;
 panel.innerHTML=html(M);
 cmpPrev();edPrev();FLASH=null;
 const f=FOCUS||(fid?{id:fid,a:s0,b:s1}:null);FOCUS=null;
 if(f){const e=$(f.id);if(e&&panel.contains(e)){e.focus();try{if(f.sel)e.select();else if(f.a!=null)e.setSelectionRange(f.a,f.b)}catch(x){}}}}
const redraw=()=>{SIG='';render(true)};

/* ---------- acciones ---------- */
function mutate(fn){const L=getLog(),P=getPrefs();const r=fn(L,P);if(r===false)return false;return persist(L,P)}
panel.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');if(!t||!panel.contains(t))return;
 const a=t.dataset.act,m=t.dataset.m,i=t.dataset.i,k=CUR,nd=MD&&MD.nd;
 if(a==='set'){go(8);return}
 if(!nd)return;
 if(a==='tg'){OPEN=OPEN===m?null:m;ED=null;CPY=null;redraw()}
 else if(a==='add'){CQ={m:m||defMeal(nd),q:'',tab:'',sel:null,qty:''};if(m)OPEN=m;FOCUS={id:'cpQ'};redraw()}
 else if(a==='cx'){CQ=null;redraw()}
 else if(a==='cm'){CQ.m=m;redraw()}
 else if(a==='tab'){CQ.tab=CQ.tab===t.dataset.t?'':t.dataset.t;FOCUS={id:'cpQ'};redraw()}
 else if(a==='pk'){const f=foodById(i);if(!f)return;CQ.sel=i;CQ.qty=f.m==='u'?'1':'100';FOCUS={id:'cpG',sel:1};redraw()}
 else if(a==='bk'){CQ.sel=null;FOCUS={id:'cpQ'};redraw()}
 else if(a==='fv'){const P=getPrefs(),x=P.fav.indexOf(i);if(x>-1)P.fav.splice(x,1);else P.fav.push(i);savePrefs(P);
  if(CQ&&CQ.sel)redraw();else{const l=$('cpList');if(l)l.innerHTML=foodItems()}}
 else if(a==='ok'){const f=foodById(CQ.sel),n=pq(CQ.qty);if(!f||!n)return;const mid=CQ.m;let idx=0;
  const ok=mutate((L,P)=>{const d=L[k]||(L[k]={}),arr=Array.isArray(d[mid])?d[mid]:(d[mid]=[]);
   arr.push({fid:f.id,n:f.n,m:f.m,ch:f.ch,p:f.p,g:f.g,q:n});idx=arr.length-1;
   P.rec=[f.id].concat(P.rec.filter(x=>x!==f.id)).slice(0,12)});
  if(!ok)return;
  const nm=(nd.meals.find(x=>x.id===mid)||{}).n||'';OPEN=mid;FLASH=mid+':'+idx;CQ=null;redraw();toast(f.n+' añadido a «'+nm+'»');
  const fl=panel.querySelector('.td-f.flash');if(fl&&fl.scrollIntoView)fl.scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if(a==='ed'){ED={m:m,i:+i};FOCUS={id:'cpEd',sel:1};redraw()}
 else if(a==='ce'){ED=null;redraw()}
 else if(a==='sv'){const inp=$('cpEd'),n=inp?pq(inp.value):0;if(!n){if(inp)inp.focus();return}const mid=ED.m,ix=ED.i;
  if(!mutate(L=>{const it=L[k]&&L[k][mid]&&L[k][mid][ix];if(!it)return false;it.q=n}))return;
  ED=null;FLASH=mid+':'+ix;redraw()}
 else if(a==='rm'){mutate(L=>{const arr=L[k]&&L[k][m];if(!Array.isArray(arr)||!arr[+i])return false;arr.splice(+i,1);if(!arr.length)delete L[k][m]});ED=null;redraw()}
 else if(a==='cp'){CPY=CPY===m?null:m;redraw()}
 else if(a==='cpt'){const to=t.dataset.d;let n=0;
  if(!mutate(L=>{const src=L[k]&&L[k][m];if(!Array.isArray(src)||!src.length)return false;const d=L[to]||(L[to]={}),arr=Array.isArray(d[m])?d[m]:(d[m]=[]);src.forEach(it=>arr.push(clone(it)));n=src.length}))return;
  CPY=null;redraw();toast(n+' alimento(s) copiado(s) a '+dlab(to))}
});
panel.addEventListener('input',e=>{const t=e.target;
 if(t.id==='cpQ'&&CQ){CQ.q=t.value;const l=$('cpList');if(l)l.innerHTML=foodItems()}
 else if(t.id==='cpG'&&CQ){CQ.qty=t.value;cmpPrev()}
 else if(t.id==='cpEd')edPrev()});
panel.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role="button"]')){e.preventDefault();e.target.click()}
 else if(e.key==='Enter'&&e.target.id==='cpEd'){e.preventDefault();const b=panel.querySelector('[data-act="sv"]');if(b)b.click()}
 else if(e.key==='Enter'&&e.target.id==='cpG'){e.preventDefault();const b=$('cpOk');if(b&&!b.disabled)b.click()}
 else if(e.key==='Escape'){if(CQ){CQ=null;redraw()}else if(ED){ED=null;redraw()}}});

/* ---------- arranque ---------- */
css();
try{render(true)}catch(er){console.error('Comidas (panel)',er);panel.remove();return}
if(!panel.firstChild){panel.remove();return}
oldOut.style.display='none';trim();
/* aff-alimentos.js repinta su interfaz (oculta) ante cualquier cambio de día o de Nutrición: se aprovecha como aviso para repintar el panel */
let tm=0;
new MutationObserver(()=>{trim();if(!tm)tm=setTimeout(()=>{tm=0;try{render()}catch(er){console.error('Comidas (panel)',er)}},0)}).observe(oldOut,{childList:true});
window.CMX=Object.assign(window.CMX||{},{ing});
window.AFFCOM={version:'v91',render:()=>render(true),ing};
}catch(e){console.error('Comidas (aff-comidas.js)',e)}})();
