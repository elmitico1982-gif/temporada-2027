/* AFF · aff-sudor.js (v233; v232) · Sudoración real: registrar, consultar y proponer agua (reglas aprobadas el 27-12-2026).
   v233, fase 2: ml/h = mediana de sudor − (2 % del peso ÷ horas), nunca por encima del sudor ni del tope; no baja de la pauta general salvo que supere lo que sudas.
   Con 3 mediciones del nivel y salidas de 90 min o más. Se acepta una vez por nivel. Tope 800 ml/h, ampliable de 100 en 100 hasta 1.000 con confirmación.
   Lo aplica aff-avit.js (AFFSUD.agua). No cambia CH ni sodio en mg/h, ni el modo «Por duración».
   - Inicio: «Peso antes» en salidas de bici previstas de 90 min o más; al volver, lo que falta.
   - Nutrición › Hoy, bajo Digestión: la medición (salidas reales de 90 min o más, hechas en tiempo en movimiento).
   - Avituallamiento › «Tu sudoración»: interruptor, ml por parada, propuestas activas, tope e historial.
   Sudor (ml) = (peso antes − después) × 1000 + bebido + g de CH − paradas × ml por parada. Tasa = sudor / horas en movimiento.
   Datos: localStorage «aff-sudor-v1» = {v:1, on, ori, tc, d:{fecha:{pre,pl,tp, m:{idActividad:medición}}}}. Los pesos no entran en Bienestar.
   Se sincroniza (aff-sync.js), entra en la copia completa (prefijo «aff-») y el cierre de temporada no lo borra.
   Marcha atrás: quitar sus líneas (js y css) de index.html y sw.js. API: window.AFFSUD */
(function(){try{
if(window.AFFSUD)return;
const KEY='aff-sudor-v1',MIN=5400,$=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const isNm=v=>typeof v==='number'&&isFinite(v);
const nf=(x,d)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
const kg=x=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:2});
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dm=s=>(+s.slice(8))+' '+MES[+s.slice(5,7)-1]+' '+s.slice(0,4);
const durS=s=>{const m=Math.round(s/60);return Math.floor(m/60)+' h '+p2(m%60)};
const NIV={f:'Fresco',t:'Templado',c:'Caluroso'},RANGO={f:'≤ 18 °C',t:'18–24 °C',c:'> 24 °C'};

/* ---------- datos ---------- */
function data(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!o||typeof o!=='object'||!o.d||typeof o.d!=='object')o={v:1,d:{}};return o}
let err='';
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o));err=''}catch(e){err='No se ha podido guardar (almacenamiento lleno o bloqueado).'}}
const activo=()=>data().on!==false;
const oriDef=o=>isNm((o||data()).ori)?(o||data()).ori:300;
const dia=(o,f)=>o.d[f]||(o.d[f]={});

/* ---------- salidas reales (datos/calendario.json: id, segundos en movimiento, rodillo y temperatura) ---------- */
let CAL=null,leido=0,pidiendo=false;
function leer(){
 if(pidiendo||Date.now()-leido<3e5||!/^https?:$/.test(location.protocol))return;pidiendo=true;
 fetch('datos/calendario.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.actividades)){CAL=j.actividades;leido=Date.now()}})
  .catch(()=>{}).then(()=>{pidiendo=false;if(CAL)todo()})}
const biciDe=f=>(CAL||[]).filter(a=>a&&a.fecha===f&&a.tipo==='bici'&&a.id!=null).sort((a,b)=>String(a.hora||'').localeCompare(String(b.hora||'')));
const medibles=f=>biciDe(f).filter(a=>+a.segundos>=MIN);

/* ---------- CH del intra registrado en Comidas (g). null = sin dato, no es 0 ---------- */
function intraReg(f){
 let it=null;try{it=(JSON.parse(localStorage.getItem('comidas'))||{})[f].int}catch(e){}
 if(!Array.isArray(it)||!it.length)return null;
 return Math.round(it.reduce((a,x)=>a+(+x.ch||0)*(x.m==='u'?(+x.q||0):(+x.q||0)/100),0))}

/* ---------- cálculo ---------- */
const nivelDe=t=>!isNm(t)?'':t<=18?'f':t<=24?'t':'c';
/* medición completa: lo guardado más lo que manda la actividad y el intra de hoy */
function vista(f,id,o){
 o=o||data();const D=o.d[f]||{},m=D.m&&D.m[id],a=biciDe(f).find(x=>String(x.id)===String(id));
 if(m&&m.x)return vista0(f,id,o,{},a,D,false);
 return vista0(f,id,o,m||{},a,D,!!m)}
function vista0(f,id,o,m,a,D,hay){
 const v={f,id:String(id),hay,g:!!m.g,conf:!!m.conf};
 v.s=a?+a.segundos:+m.s||0;v.temp=a&&isNm(a.temp)?a.temp:isNm(m.temp)?m.temp:null;v.rod=a?!!a.rodillo:!!m.rod;v.n=String((a&&a.nombre)||m.nom||'Bici').replace(/^\s*\[[^\]]*\]\s*/,'');
 const primera=!hay&&medibles(f).find(x=>{const q=D.m&&D.m[x.id];return !q||q.x});
 const libre=primera&&String(primera.id)===v.id;
 v.pre=isNm(m.pre)?m.pre:!hay&&libre&&isNm(D.pre)?D.pre:null;
 v.post=isNm(m.post)?m.post:null;
 v.pauta=!hay&&libre&&isNm(D.pl)?D.pl:isNm(m.pl)?m.pl:null;
 v.ml=isNm(m.ml)?m.ml:v.pauta;
 v.par=isNm(m.par)?m.par:0;v.ori=isNm(m.ori)?m.ori:oriDef(o);
 const unica=biciDe(f).length<=1,reg=a&&unica?intraReg(f):null;
 v.chAuto=reg!=null;v.ch=reg!=null?reg:isNm(m.ch)?m.ch:null;
 v.niv=m.niv||nivelDe(v.temp);v.nivMan=!!m.niv;
 v.falta=[];
 if(v.pre==null)v.falta.push('el peso antes');
 if(v.post==null)v.falta.push('el peso después');
 if(v.ml==null)v.falta.push('lo bebido');
 if(v.ch==null)v.falta.push('los g de CH');
 if(!v.niv)v.falta.push('el nivel de calor');
 v.ok=!v.falta.length&&v.s>0;
 if(v.ok){v.sudor=(v.pre-v.post)*1000+v.ml+v.ch-v.par*v.ori;v.tasa=v.sudor/1000/(v.s/3600);v.perd=v.pre-v.post;v.raro=v.tasa<0.2||v.tasa>3}
 v.cuenta=v.ok&&v.g&&(!v.raro||v.conf);
 return v}
const todas=o=>{o=o||data();const L=[];Object.keys(o.d).forEach(f=>{const M=o.d[f].m||{};Object.keys(M).forEach(id=>{if(!M[id].x&&M[id].g)L.push(vista(f,id,o))})});
 return L.sort((a,b)=>b.f.localeCompare(a.f)||b.id.localeCompare(a.id))};
/* mediana de las 5 últimas de cada nivel; el rodillo va aparte */
function resumen(o){
 const L=todas(o).filter(v=>v.cuenta),med=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2:null};
 const g=q=>{const x=L.filter(q);return{n:x.length,med:med(x.slice(0,5).map(v=>v.tasa))}};
 return{f:g(v=>!v.rod&&v.niv==='f'),t:g(v=>!v.rod&&v.niv==='t'),c:g(v=>!v.rod&&v.niv==='c'),rod:g(v=>v.rod)}}

/* ---------- fase 2: agua por hora ---------- */
const TOPE=800,TOPE_MAX=1000,NV=['f','t','c'];
const mediana=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const tope=o=>Math.min(TOPE_MAX,Math.max(TOPE,+(o||data()).cap||TOPE));
/* cuentas de un nivel para una duración (min). null: menos de 3 mediciones o salida de menos de 90 min */
function cuenta(calor,T,base,o){
 o=o||data();const n=NV[calor];if(!n||!(T>=90))return null;
 const L=todas(o).filter(v=>v.cuenta&&!v.rod&&v.niv===n&&v.tasa>0).slice(0,5);if(L.length<3)return null;
 const sudor=mediana(L.map(v=>v.tasa))*1000,peso=mediana(L.map(v=>v.pre)),h=T/60,need=sudor-peso*20/h,cap=tope(o);
 const lh=Math.min(Math.max(base,Math.ceil(need/10-1e-9)*10),Math.floor(sudor/10+1e-9)*10,cap);
 const def=Math.max(0,(sudor-lh)*h);
 return{n,base,lh,sudor,peso,need,cap,def,pct:def/(peso*10),corto:need>cap+5,activo:!!(o.acc&&o.acc[n])}}
/* lo que usa aff-avit.js: solo si has aceptado ese nivel */
function agua(calor,T,base){try{const c=cuenta(calor,T,base);return c&&c.activo?c:null}catch(e){console.error('Sudoración · agua',e);return null}}
const sig=()=>{try{const o=data();return JSON.stringify([o.acc||0,tope(o),o.acc?todas(o).filter(v=>v.cuenta&&!v.rod).map(v=>[v.niv,Math.round(v.tasa*1000),v.pre]):0])}catch(e){return''}};
/* subir el tope: las dos últimas salidas en las que bebiste al menos el tope vigente, con digestión 0–1 ese día y sin parar la ingesta */
function puedeSubir(o){
 o=o||data();const cap=tope(o);if(cap>=TOPE_MAX)return false;
 const L=todas(o).filter(v=>v.cuenta&&!v.rod&&v.ml/(v.s/3600)>=cap-.5&&v.f>(o.capF||'')).slice(0,2);
 return L.length===2&&L.every(v=>{let A=[];try{A=(NUT._s().dig[v.f]||[]).filter(x=>x&&(x.d!=null||x.p))}catch(e){}return A.some(x=>x.d!=null)&&A.every(x=>!x.p&&(x.d==null||+x.d<=1))})}
/* línea de la pauta (Inicio y Avituallamiento) */
function linea(r){
 try{const a=r&&r.agua;if(!a)return'';const o=data(),c=cuenta(a.calor,a.T,a.base,o);if(!c)return'';
  const niv=NIV[c.n].toLowerCase(),usado=Math.round(r.Lh);let h='';
  if(c.activo){if(c.lh!==c.base||usado!==c.base)h+='<p><b>Agua según tu sudoración: '+nf(c.lh)+' ml/h</b> en '+niv+(usado!==c.lh?' (esta pauta lleva '+nf(usado)+')':'')+'.</p><button type="button" class="sud-b" data-sud="general" data-n="'+c.n+'">Volver a la pauta general</button>'}
  else if(c.lh!==c.base)h+='<p><b>'+nf(c.lh)+' ml/h según tus mediciones en '+niv+'</b>. Ahora: '+nf(usado)+' ml/h.</p><button type="button" class="sud-b p" data-sud="aceptar" data-n="'+c.n+'">Usar '+nf(c.lh)+' ml/h</button>';
  if(c.corto){const sube=puedeSubir(o);h+='<p>Con '+nf(c.lh)+' ml/h perderías ≈ '+nf(c.def/1000,1)+' L ('+nf(c.pct,1)+' % del peso): más del 2 %. '+(sube?'Has bebido '+nf(c.cap)+' ml/h o más en tus dos últimas salidas así, con buena digestión.':c.cap<TOPE_MAX?'El tope es '+nf(c.cap)+' ml/h; se podrá subir tras dos salidas bebiendo al menos eso con digestión 0–1.':'')+'</p>'+(sube?'<button type="button" class="sud-b" data-sud="tope">Subir el tope a '+nf(c.cap+100)+' ml/h</button>':'')}
  return h?'<div class="sud-prop">'+h+'</div>':''}catch(e){console.error('Sudoración · línea',e);return''}}
/* la pauta se recalcula: la automática se vuelve a cargar; una hecha a mano se regenera con sus mismos datos */
function repauta(){
 try{const A=window.AFFAUTO,mano=A&&A.manual()&&window.AFA&&AFA.res();
  if(mano){AFA.agua();inicioR()}else if(A)A.reset();else inicioR()}catch(e){console.error('Sudoración · pauta',e)}
 setTimeout(()=>{try{if(window.AVRUTA)AVRUTA.draw();pintar()}catch(e){console.error('Sudoración',e)}},60)}
function ajuste(cambio){const o=data();cambio(o);o.tc=Date.now();save(o);repauta()}

/* ---------- escritura ---------- */
const LIM={pre:[40,120],post:[40,120],ml:[0,15000],ch:[0,1000]};
function num(txt,campo){const s=String(txt).trim().replace(',','.');if(s==='')return null;const n=Number(s),l=LIM[campo];if(!isFinite(n)||n<l[0]||n>l[1])return undefined;return campo==='pre'||campo==='post'?Math.round(n*100)/100:Math.round(n)}
/* la primera escritura de una salida recoge el «Peso antes» de Inicio y la pauta con la que se salió */
function tocar(f,id,cambio){
 const o=data(),D=dia(o,f),M=D.m||(D.m={});let m=M[id];
 if(!m||m.x){const v=vista(f,id,o);m=M[id]={};if(v.pre!=null){m.pre=v.pre;delete D.pre;delete D.tp}if(v.pauta!=null){m.pl=v.pauta;delete D.pl}}
 cambio(m);
 const a=biciDe(f).find(x=>String(x.id)===String(id));
 if(a){m.s=+a.segundos;m.temp=isNm(a.temp)?a.temp:null;m.rod=a.rodillo?1:0;m.nom=String(a.nombre||'Bici')}
 m.t=Date.now();save(o)}
function ponerPre(f,val){const o=data(),D=dia(o,f);if(val==null)delete D.pre;else D.pre=val;D.tp=Date.now();save(o)}
/* líquido de la pauta que enseña Inicio antes de salir; con el peso ya anotado no se cambia */
function pauta(f,ml){
 if(!activo()||f!==hoy()||!(ml>0))return;
 const o=data(),D=o.d[f]||{},v=Math.round(ml);if(D.pl===v||(isNm(D.pre)&&isNm(D.pl)))return;
 dia(o,f).pl=v;save(o)}

/* ---------- Inicio ---------- */
function inicio(f,s){
 if(!activo()||!s||s.kind!=='bici')return'';const D=data().d[f]||{};
 if(!s.done){if(!(+s.s>=MIN))return'';
  return'<div class="sud-ini"><label for="sudPre"><b>Peso antes</b><small>Opcional · orina antes de pesarte</small></label><span><input id="sudPre" type="text" inputmode="decimal" autocomplete="off" data-sud="pre" data-f="'+f+'" value="'+(isNm(D.pre)?kg(D.pre):'')+'" placeholder="—"><i>kg</i></span><p class="sud-e" role="alert"></p></div>'}
 if(!(s.a&&+s.a.s>=MIN))return'';
 const M=D.m||{},L=medibles(f);let pre=isNm(D.pre)?D.pre:null,falta=pre!=null?'Falta el peso después':'';
 const b=L.map(a=>M[a.id]).find(m=>m&&!m.x&&!m.g&&isNm(m.pre));
 if(b){pre=b.pre;falta=isNm(b.post)?'Falta guardar':'Falta el peso después'}
 if(!falta)return'';
 return'<div class="sud-ini done"><p><b>Sudoración</b><small>Peso antes: '+kg(pre)+' kg</small></p><em>'+falta+'</em><button type="button" class="pi-b" data-sud="ir" data-f="'+f+'">Completar en Nutrición</button></div>'}

/* ---------- Nutrición › Hoy ---------- */
const host=$('nutri'),card=document.createElement('div');card.id='sudNut';card.setAttribute('slot','nv-hoy');
const ABIERTA={},ERR={};
const fecha=()=>{try{return NUT._s().date}catch(e){return null}};
const campo=(v,c,etq,sub,val,uni)=>'<div class="sud-r"><label for="sud-'+c+v.id+'"><b>'+etq+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</label><span><input id="sud-'+c+v.id+'" type="text" inputmode="'+(c==='ml'||c==='ch'?'numeric':'decimal')+'" autocomplete="off" data-sud="'+c+'" data-f="'+v.f+'" data-id="'+esc(v.id)+'" value="'+val+'" placeholder="—"><i>'+uni+'</i></span></div>';
function medicion(v,varias){
 const k=v.f+'|'+v.id,open=ABIERTA[k]!=null?ABIERTA[k]:!v.g&&(v.f===hoy()||v.hay||v.pre!=null);
 const estado=v.cuenta?['ok',nf(v.tasa,1)+' l/h']:v.g&&v.raro?['am','Revisar']:v.g?['am','Incompleta']:v.hay||v.pre!=null?['am','Sin guardar']:['','Sin medición'];
 const head='<button type="button" class="sud-h" data-sud="abrir" data-k="'+esc(k)+'" aria-expanded="'+open+'"><span><b>Sudoración</b><small>'+esc(varias?v.n+' · '+durS(v.s):'Salida de '+durS(v.s)+(v.rod?' · rodillo':''))+'</small></span><em class="'+estado[0]+'">'+estado[1]+'</em></button>';
 if(!open)return'<div class="sud-card">'+head+'</div>';
 const d=' data-f="'+v.f+'" data-id="'+esc(v.id)+'"';
 let h=head+'<p class="sud-n">Pésate sin ropa y seco, antes de orinar.</p>'
  +campo(v,'pre','Peso antes','',v.pre!=null?kg(v.pre):'','kg')
  +campo(v,'post','Peso después','',v.post!=null?kg(v.post):'','kg')
  +campo(v,'ml','Líquido bebido',v.ml!=null&&v.ml===v.pauta?'El de tu pauta: ajústalo si fue distinto':'Incluye fuentes y bares',v.ml!=null?v.ml:'','ml')
  +(v.chAuto?'<div class="sud-r"><label><b>CH tomados</b><small>Del intra registrado</small></label><span class="sud-fix">'+nf(v.ch)+' g</span></div>':campo(v,'ch','CH tomados',biciDe(v.f).length>1?'Hay varias salidas: solo los de esta':'Sin intra registrado · pon 0 si no tomaste',v.ch!=null?v.ch:'','g'))
  +'<div class="sud-r"><label><b>Paradas a orinar</b><small>Resta '+nf(v.ori)+' ml por parada, estimado</small></label><span class="sud-st"><button type="button" data-sud="par" data-v="-1"'+d+' aria-label="Una parada menos">−</button><b>'+v.par+'</b><button type="button" data-sud="par" data-v="1"'+d+' aria-label="Una parada más">+</button></span></div>'
  +'<div class="sud-t"><b>Calor</b><small>'+(v.temp!=null?nf(v.temp,0)+' °C de media en la salida'+(v.nivMan?' · corregido a mano':''):'Sin temperatura: elige el nivel')+'</small></div><div class="sud-seg" role="group" aria-label="Nivel de calor">'+Object.keys(NIV).map(n=>'<button type="button" data-sud="niv" data-v="'+n+'"'+d+' aria-pressed="'+(v.niv===n)+'">'+NIV[n]+'<small>'+RANGO[n]+'</small></button>').join('')+'</div>';
 h+='<div class="sud-tail">';
 if(v.ok)h+='<div class="sud-res'+(v.raro&&!v.conf?' am':'')+'"><div><b>'+nf(v.tasa,1)+' l/h</b><small>tasa de sudor</small></div><div><b>'+nf(v.sudor/1000,1)+' L</b><small>sudor total</small></div><div><b>'+(v.perd<0?'+':'−')+kg(Math.abs(Math.round(v.perd*100)/100))+' kg</b><small>peso ('+nf(Math.abs(v.perd)/v.pre*100,1)+' %)</small></div></div>';
 else h+='<p class="sud-n">Falta '+v.falta.join(', ')+'.</p>';
 if(v.ok&&v.raro)h+='<div class="sud-w"><p>'+(v.conf?'Dato fuera de lo habitual, confirmado por ti.':'Dato raro (menos de 0,2 o más de 3 l/h). Revisa pesos y bebida: no cuenta hasta que lo confirmes.')+'</p>'+(v.conf||!v.g?'':'<button type="button" class="sud-b" data-sud="conf"'+d+'>Los datos son correctos</button>')+'</div>';
 if(ERR[k]||err)h+='<p class="sud-e" role="alert">'+esc(ERR[k]||err)+'</p>';
 h+=v.g?'<p class="sud-n">Guardada. Los cambios se guardan solos.</p>':'<button type="button" class="sud-b p" data-sud="guardar"'+d+(v.ok?'':' disabled')+'>Guardar medición</button>';
 return'<div class="sud-card">'+h+'</div></div>'}
let ultN='';
function nutricion(){
 const f=fecha();if(!host)return;let h='';
 if(f&&activo()&&f<=hoy()){const L=medibles(f);h=L.map(a=>medicion(vista(f,a.id),L.length>1)).join('')}
 const dig=$('nhDig');
 if(!card.parentNode)host.appendChild(card);
 if(dig&&dig.parentNode===host&&dig.nextElementSibling!==card)host.insertBefore(card,dig.nextSibling);
 const ae=document.activeElement;
 if(h===ultN)return;
 if(!(ae&&card.contains(ae)&&ae.tagName==='INPUT')){card.innerHTML=h;ultN=h;return}
 /* mientras se escribe solo se refrescan la cabecera y el resultado: los campos no se tocan (el teclado no se cierra) */
 const n=document.createElement('div');n.innerHTML=h;
 ['.sud-h','.sud-tail'].forEach(q=>{const A=card.querySelectorAll(q),B=n.querySelectorAll(q);if(A.length===B.length)A.forEach((x,i)=>{if(x.innerHTML!==B[i].innerHTML)x.innerHTML=B[i].innerHTML})})}

/* ---------- Avituallamiento › «Tu sudoración» ---------- */
const p1=$('p1'),fold=document.createElement('div');fold.id='sudAv';fold.className='avr-fold';
fold.innerHTML='<button type="button" class="avr-fh" data-sud="fold" aria-expanded="false"><span><b>Tu sudoración</b><small>Mediciones y tasa por nivel de calor</small></span><em></em><svg class="avr-chev" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6L8 10L12 6"/></svg></button><div class="avr-fb" hidden></div>';
let borrar='',ultA='';
function avit(){
 if(!p1)return;if(!fold.parentNode)p1.appendChild(fold);
 const o=data(),R=resumen(o),L=todas(o),on=o.on!==false;
 const caja=(t,sub,g)=>'<div><small>'+t+'</small><b>'+(g.n?nf(g.med,1)+' l/h':'—')+'</b><small>'+(g.n?g.n+(g.n===1?' medición':' mediciones'):sub)+'</small></div>';
 let h='<div class="avr-card"><label class="sud-sw"><span><b>Medir sudoración</b><small>Peso en Inicio y registro en Nutrición</small></span><input type="checkbox" role="switch" data-sud="on"'+(on?' checked':'')+'></label>'
  +'<div class="sud-res n3">'+['f','t','c'].map(n=>caja(NIV[n],RANGO[n],R[n])).join('')+'</div>'
  +(R.rod.n?'<div class="sud-res n1">'+caja('Rodillo','',R.rod)+'</div>':'')
  +'<p class="sud-n">Mediana de las 5 últimas de cada nivel. Con 3 en un nivel, la pauta de las salidas de 90 min o más te propone el agua. No mide el sodio del sudor.</p>'
  +['f','t','c'].filter(n=>o.acc&&o.acc[n]).map(n=>'<div class="sud-r"><label><b>'+NIV[n]+': agua según tu sudoración</b><small>'+(R[n].n<3?'En pausa: faltan mediciones':'Activa')+'</small></label><button type="button" class="sud-b" data-sud="general" data-n="'+n+'">Volver a la general</button></div>').join('')
  +(tope(o)>TOPE?'<div class="sud-r"><label><b>Tope de agua: '+nf(tope(o))+' ml/h</b><small>Subido por ti</small></label><button type="button" class="sud-b" data-sud="tope800">Volver a 800</button></div>':'')
  +(L.length?'<ul class="sud-l">'+L.map(v=>{const k=v.f+'|'+v.id;return'<li><p><b>'+dm(v.f)+' · '+(v.ok?nf(v.tasa,1)+' l/h':'incompleta')+'</b><small>'+durS(v.s)+' · '+(v.rod?'rodillo':(NIV[v.niv]||'sin nivel').toLowerCase())+(v.temp!=null?' · '+nf(v.temp,0)+' °C':'')+(v.raro&&!v.conf?' · por revisar, no cuenta':'')+'</small></p><span><button type="button" class="sud-b" data-sud="editar" data-f="'+v.f+'" data-id="'+esc(v.id)+'">Ver</button><button type="button" class="sud-b" data-sud="borrar" data-f="'+v.f+'" data-id="'+esc(v.id)+'">'+(borrar===k?'¿Borrar?':'Borrar')+'</button></span></li>'}).join('')+'</ul>':'<p class="sud-n">Todavía no hay mediciones.</p>')
  +'<div class="sud-r"><label for="sudOri"><b>ml por parada a orinar</b><small>Estimación: compruébala pesándote antes y después de orinar</small></label><span><input id="sudOri" type="text" inputmode="numeric" data-sud="ori" value="'+oriDef(o)+'"><i>ml</i></span></div></div>';
 const b=fold.querySelector('.avr-fb'),ae=document.activeElement;
 if(h!==ultA&&!(ae&&b.contains(ae)&&ae.type==='text')){b.innerHTML=h;ultA=h}
 fold.querySelector('em').textContent=!on?'Apagada':L.length?L.length+(L.length===1?' medición':' mediciones'):'Opcional'}

/* ---------- ir a Nutrición en una fecha ---------- */
function ir(f,id){
 if(id){ABIERTA[f+'|'+id]=true}
 if(window.AFFNAV&&AFFNAV.go)AFFNAV.go(10);else if(typeof window.tab==='function')window.tab(10);
 setTimeout(()=>{try{
  const sr=host.shadowRoot;
  for(let i=0;i<160;i++){const b=sr.querySelector('.dc[data-k="'+f+'"]');if(b){b.click();break}
   const d=sr.querySelector('.dc[data-k]'),n=d&&sr.getElementById(f<d.dataset.k?'wprev':'wnext');if(!n)break;n.click()}
  nutricion();setTimeout(()=>{nutricion();if(card.firstChild)card.scrollIntoView({block:'start'})},200)}catch(e){console.error('Sudoración · ir',e)}},150)}

/* ---------- eventos ---------- */
function inicioR(){try{if(window.AFFINI)AFFINI.render()}catch(e){console.error('Sudoración',e)}}
function pintar(){nutricion();avit()}
let tm=0;const luego=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{leer();pintar()}catch(e){console.error('Sudoración',e)}},60)};
function todo(){inicioR();luego()}
document.addEventListener('click',e=>{try{
 const b=e.target&&e.target.closest&&e.target.closest('[data-sud]');if(!b||b.tagName==='INPUT')return;
 const a=b.dataset.sud,f=b.dataset.f,id=b.dataset.id;
 if(a==='aceptar')return ajuste(o=>{o.acc=Object.assign({},o.acc);o.acc[b.dataset.n]=1});
 if(a==='general')return ajuste(o=>{o.acc=Object.assign({},o.acc);delete o.acc[b.dataset.n]});
 if(a==='tope')return ajuste(o=>{if(puedeSubir(o)){o.cap=tope(o)+100;o.capF=hoy()}});
 if(a==='tope800')return ajuste(o=>{delete o.cap;o.capF=hoy()});
 if(a==='ir')return ir(f,(medibles(f)[0]||{}).id);
 if(a==='editar')return ir(f,id);
 if(a==='fold'){const x=fold.querySelector('.avr-fb');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden);borrar='';return avit()}
 if(a==='abrir'){ABIERTA[b.dataset.k]=b.getAttribute('aria-expanded')!=='true';return nutricion()}
 if(a==='borrar'){const k=f+'|'+id;if(borrar!==k){borrar=k;return avit()}borrar='';const o=data();o.d[f].m[id]={x:1,t:Date.now()};save(o);delete ABIERTA[k];pintar();if(o.acc)repauta();return}
 if(a==='par')tocar(f,id,m=>{m.par=Math.max(0,Math.min(20,(m.par||0)+ +b.dataset.v));if(m.ori==null)m.ori=oriDef();delete m.conf});
 else if(a==='niv')tocar(f,id,m=>{m.niv=b.dataset.v});
 else if(a==='conf')tocar(f,id,m=>{m.conf=1});
 else if(a==='guardar'){const v=vista(f,id);if(!v.ok)return;tocar(f,id,m=>{m.g=1;m.pre=v.pre;m.post=v.post;m.ml=v.ml;m.ch=v.ch;m.par=v.par;m.ori=v.ori;if(v.pauta!=null)m.pl=v.pauta});ABIERTA[f+'|'+id]=true}
 pintar();if((a==='guardar'||a==='conf')&&data().acc)repauta();
 const q=card.querySelector('[data-sud="'+a+'"]'+(b.dataset.v?'[data-v="'+b.dataset.v+'"]':''));if(q)q.focus({preventScroll:true})}catch(x){console.error('Sudoración',x)}});
document.addEventListener('change',e=>{try{
 const t=e.target;if(!t||!t.dataset||!t.dataset.sud||t.tagName!=='INPUT')return;
 const a=t.dataset.sud,f=t.dataset.f,id=t.dataset.id;
 if(a==='on'){const o=data();o.on=t.checked;o.tc=Date.now();save(o);inicioR();return pintar()}
 if(a==='ori'){const n=Math.round(+t.value.replace(',','.'));const o=data();if(n>=0&&n<=1000&&t.value.trim()!==''){o.ori=n;o.tc=Date.now();save(o)}t.value=oriDef();t.blur();return pintar()}
 const n=num(t.value,a),malo=n===undefined,msg=malo?'Valor no válido ('+LIM[a][0]+'–'+LIM[a][1]+').':'';
 if(t.id==='sudPre'){const p=t.closest('.sud-ini').querySelector('.sud-e');p.textContent=msg;if(!malo){ponerPre(f,n);t.value=n==null?'':kg(n);luego()}return}
 ERR[f+'|'+id]=msg;
 if(!malo)tocar(f,id,m=>{if(n==null){delete m[a];if(a==='pre'){const o=data(),D=o.d[f];if(D&&D.pre!=null){delete D.pre;save(o)}}}else m[a]=n;delete m.conf});
 setTimeout(pintar,0);
 }catch(x){console.error('Sudoración',x)}});
card.addEventListener('focusout',()=>setTimeout(luego,0));

if(host){new MutationObserver(m=>{if(m.some(x=>!card.contains(x.target)))luego()}).observe(host,{childList:true,subtree:true});
 if(host.shadowRoot){['click','change'].forEach(n=>host.shadowRoot.addEventListener(n,luego));const d=host.shadowRoot.getElementById('days');if(d)new MutationObserver(luego).observe(d,{childList:true,subtree:true,attributes:true})}}
document.addEventListener('aff-view',luego);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){leido=0;luego()}});
document.addEventListener('aff-directo',()=>{leido=0;luego()}); /* v249 */
window.AFFSUD={version:'v233',agua,cuenta,linea,sig,puedeSubir,key:KEY,activo,data,inicio,pauta,vista,resumen,todas,ir,render:pintar};
leer();pintar();if(data().acc)repauta();else{inicioR();if(window.AVRUTA)AVRUTA.draw()}
}catch(e){console.error('Sudoración (aff-sudor.js)',e)}})();
