/* aff-paron.js · v226 · «Vuelta tras un parón o enfermedad».
   Qué hace: detecta un parón de bici con sesiones no hechas, propone una vuelta por escalones y, solo si se acepta, la aplica como una capa sobre el ciclo ya generado.
   Qué NO hace: no toca makeCycle ni ENGINE, no escribe en Intervals, no recupera la carga perdida y no sube nunca una sesión ni una semana por encima de lo previsto.
   Techo de cada tramo de 7 días = el MENOR entre lo previsto y el % de la referencia previa al parón (la referencia queda fijada al aceptar: no se recorta dos veces).
   Los escalones son criterio propio, sin estudio que los respalde. No es un diagnóstico.
   Datos: vive dentro del estado del Planificador (state.paron), así que viaja con la copia y la sincronización. API: window.AFFPARON. */
(function(){
'use strict';
const A=window.AFFP,P=A&&A.paronApi;if(!P)return;
const MIN_RODAR=45*60,DIAS_AVISO=4;
const PAUTA={1:[{n:2,f:.75}],2:[{pct:.65,q:0},{pct:.85,q:1}],3:[{pct:.5,q:0},{pct:.7,q:0},{pct:.85,q:1}],4:[{pct:.5,q:0},{pct:.7,q:0},{pct:.85,q:1}]};
const CAUSA={enf:'Enfermedad',viaje:'Viaje',otra:'Otra'};

/* ---------- utilidades ---------- */
const pD=d=>{const p=String(d).split('-').map(Number);return Date.UTC(p[0],p[1]-1,p[2])};
const add=(d,n)=>new Date(pD(d)+n*864e5).toISOString().slice(0,10);
const diff=(a,b)=>Math.round((pD(b)-pD(a))/864e5);
const hoy=()=>{const n=new Date();return new Date(n.getTime()-n.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fd=d=>Number(d.slice(8))+' '+MES[Number(d.slice(5,7))-1];
const rango=(a,b)=>a===b?fd(a):(a.slice(0,7)===b.slice(0,7)?Number(a.slice(8))+'–'+fd(b):fd(a)+' – '+fd(b));
const num=(n,d)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d==null?1:d});
const hm=h=>{const m=Math.round(Number(h)*60),a=Math.floor(m/60),r=m%60;return a?a+' h'+(r?' '+r:''):r+' min'};
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clon=o=>JSON.parse(JSON.stringify(o));
const U=()=>(typeof UP!=='undefined'&&UP)?UP:{};
const acts=()=>(U().cal&&Array.isArray(U().cal.act))?U().cal.act:[];
const esBici=a=>/bici|bike|ride|cicl/i.test(String(a.ty||''));
const esFza=a=>/fuerza|gym|strength/i.test(String(a.ty||''));
const rodadas=()=>acts().filter(a=>a&&a.d&&esBici(a)&&Number(a.s)>=MIN_RODAR);
const sintomas=d=>{try{return window.AFFCHK?AFFCHK.sintomas(d):null}catch(e){return null}};
const ST=()=>A.getState();
function caja(){const s=ST();if(!s.paron||typeof s.paron!=='object')s.paron={v:1,eps:[],causa:{}};if(!Array.isArray(s.paron.eps))s.paron.eps=[];if(!s.paron.causa)s.paron.causa={};return s.paron}
const ciclo=()=>{const c=ST().generated;return c&&Array.isArray(c.weeks)?c:null};
const lista=d=>[d.session,d.secondarySession].filter(x=>x);
const esRodaje=s=>s&&!['fuerza','event','descanso'].includes(s.priority)&&Number(s.hours)>0;
const esCalidad=s=>['calidad','calidad2','test'].includes(s.priority);
const esTest=s=>s.priority==='test'||!!s.dur5;
const fase=w=>String(w&&w.phase||'');

/* ---------- días planificados (ciclo vigente y, antes de él, el anterior) ---------- */
function dias(desde,hasta){
 const s=ST(),g=s.generated,p=s.previousCycle,out=new Map();
 [p,g].forEach(c=>{if(!c||!Array.isArray(c.weeks))return;c.weeks.forEach(w=>(w.days||[]).forEach(d=>{
  if(d.date<desde||d.date>hasta)return;if(c===p&&g&&d.date>=g.start)return;out.set(d.date,{d,w,c})}))});
 return[...out.values()].sort((a,b)=>a.d.date<b.d.date?-1:1)}
/* sesiones de bici previstas que no se hicieron (las descartadas a mano también cuentan) */
function noHechas(desde,hasta){
 let n=0;const semanas=new Set();
 dias(desde,hasta).forEach(({d,w})=>{if(['recovery','transition'].includes(fase(w)))return;semanas.add(w);n+=lista(d).filter(esRodaje).length});
 semanas.forEach(w=>(w.hyDisc||[]).forEach(e=>{if(e.why==='descartada'&&e.from>=desde&&e.from<=hasta&&esRodaje(e.s))n++}));
 return n}
function trasA(desde,td){
 try{return A.planningCompetitionBlocks().some(b=>String(b.priority).toUpperCase()==='A'&&b.end<td&&diff(b.end,desde)<=14&&b.end>=add(desde,-14)&&A.postStage(b,desde>b.end?desde:add(b.end,1)).stage!=='done')}catch(e){return false}}
function entreTemporadas(td){try{const c=A.getSeasonCfg();return !!(c&&c.end&&td>c.end)||!!(c&&c.start&&td<c.start)}catch(e){return false}}

/* ---------- referencia previa: media de las 3 semanas con más horas de bici de las 4 anteriores ---------- */
function referencia(desde){
 const eps=caja().eps.filter(e=>!e.noParon&&e.ref&&finDe(e)>=add(desde,-28)&&e.desde<desde);
 if(eps.length)return Object.assign({},eps[0].ref,{heredada:true}); // sin reducciones encadenadas
 const L=acts(),W=[];
 for(let k=1;k<=4;k++){const a=add(desde,-7*k),b=add(a,6),x=L.filter(q=>q&&q.d>=a&&q.d<=b);
  W.push({h:x.filter(esBici).reduce((t,q)=>t+(Number(q.s)||0),0)/3600,tot:x.reduce((t,q)=>t+(Number(q.s)||0),0)/3600,tss:x.reduce((t,q)=>t+(Number(q.tss)||0),0),a,b})}
 const top=W.filter(w=>w.h>0).sort((x,y)=>y.h-x.h).slice(0,3);if(top.length<3)return null;
 const m=k=>top.reduce((t,w)=>t+w[k],0)/3;
 return{h:Math.round(m('h')*10)/10,tot:Math.round(m('tot')*2)/2,tss:Math.round(m('tss')),desde:W[3].a,hasta:W[0].b}}

/* ---------- detección ---------- */
function ultimoDato(td){const u=U().upd&&U().upd.cal;if(!u)return null;return u>=td?add(td,-1):add(u,-1)}
/* v281: todos los huecos recientes con sesiones no hechas, con su causa. s = hay síntomas anotados desde que empezó */
function huecos(td){
 const R=[...new Set(rodadas().map(a=>a.d).filter(d=>d<=td))].sort();if(!R.length)return[];
 const cand=[],last=R[R.length-1],lk=ultimoDato(td);
 if(last<td&&lk&&lk>last)cand.push({desde:add(last,1),hasta:lk<td?lk:add(td,-1),vuelve:null});
 for(let i=R.length-1;i>0&&R[i]>=add(td,-3);i--)if(diff(R[i-1],R[i])>1)cand.push({desde:add(R[i-1],1),hasta:add(R[i],-1),vuelve:R[i]});
 return cand.filter(h=>{h.dias=diff(h.desde,h.hasta)+1;h.perdidas=noHechas(h.desde,h.hasta);if(!h.perdidas)return false;
  let sint=false;for(let d=h.desde;d<=td;d=add(d,1))if(sintomas(d)>=1){sint=true;break}
  h.causa=caja().causa[h.desde]||(sint?'enf':null);return true})}
const hueco=td=>huecos(td).find(h=>h.dias>=DIAS_AVISO||h.causa==='enf')||null;
const escalon=(n,enf)=>Math.min(4,(n>=28?4:n>=14?3:n>=7?2:n>=4?1:0)+(enf?1:0));
function pasosDe(nivel,v){return PAUTA[nivel].map((p,i)=>Object.assign({desde:add(v,7*i),hasta:add(v,7*i+6)},p))}
const nivelDe=e=>e.nivel!=null?e.nivel:escalon(e.dias||0,e.causa==='enf');
function propuesta(td){
 td=td||hoy();
 if(entreTemporadas(td))return null;
 const h=hueco(td);if(!h||trasA(h.desde,td))return null;
 const eps=caja().eps,ya=eps.find(e=>e.desde===h.desde);
 /* aceptada y sin volver a rodar 4 días o más: se vuelve a proponer con los días reales */
 const enf=h.causa==='enf';
 /* v281: ignorada, pero el parón ha subido de escalón: vuelve a salir */
 const masLargo=ya&&ya.estado==='ignorada'&&!ya.noParon&&escalon(h.dias,enf)>nivelDe(ya);
 if(ya&&!masLargo&&!(ya.estado==='aceptada'&&!h.vuelve&&diff(ya.vuelta,td)>=DIAS_AVISO&&escalon(h.dias,ya.causa==='enf')>ya.nivel))return null;
 const nivel=escalon(h.dias,enf);if(!nivel)return null;
 const espera=enf&&!h.vuelve&&(sintomas(td)===2||(sintomas(td)==null&&sintomas(add(td,-1))===2));
 const v=h.vuelve||td;
 return{id:h.desde,desde:h.desde,hasta:h.hasta,dias:h.dias,perdidas:h.perdidas,causa:h.causa,nivel,vuelta:v,espera,
  fuerza:acts().filter(a=>a&&a.d>=h.desde&&a.d<=h.hasta&&esFza(a)).length,ref:ya?ya.ref:referencia(h.desde),pasos:pasosDe(nivel,v),previa:ya?ya.id:null}}
/* ---------- v281: el aviso no desaparece sin explicación (solo pantalla; no cambia ninguna pauta) ---------- */
/* causa elegida a mano (viaje u otra) con menos de 4 días: no hay nada que recortar, pero la tarjeta sigue */
function breve(td){
 if(entreTemporadas(td))return null;
 const h=huecos(td).find(x=>!x.vuelve&&x.causa&&x.causa!=='enf'&&x.dias<DIAS_AVISO&&caja().causa[x.desde]);
 if(!h||trasA(h.desde,td)||caja().eps.some(e=>e.desde===h.desde))return null;
 return Object.assign({id:h.desde,nivel:0,ref:null,pasos:pasosDe(1,td),vuelta:td,fuerza:0},h)}
function ignorado(td){
 if(entreTemporadas(td))return null;
 for(const h of huecos(td)){const e=caja().eps.find(x=>x.desde===h.desde&&x.estado==='ignorada'&&!x.noParon);if(e)return{e,h}}return null}
/* último aviso enseñado. Solo en este dispositivo: sin «aff-» delante no entra en la copia ni en la sincronización */
const KU='paronult-v1';
const ult=()=>{try{return JSON.parse(localStorage.getItem(KU))}catch(e){return null}};
const ponUlt=o=>{try{o?localStorage.setItem(KU,JSON.stringify(o)):localStorage.removeItem(KU)}catch(e){}};
function porque(td){
 const u=ult();if(!u||!u.desde)return'';
 if(diff(u.td,td)>3||caja().eps.some(e=>e.desde===u.desde)){ponUlt(null);return''}
 const r=rodadas().map(a=>a.d).filter(d=>d>=u.desde&&d<=td).sort()[0];
 if(r)return'Ya consta una salida de bici el '+fd(r)+'.';
 const lk=ultimoDato(td),fin=lk&&lk<td?lk:add(td,-1);
 if(fin<u.desde||!noHechas(u.desde,fin))return'Ya no consta ninguna sesión de bici sin hacer desde el '+fd(u.desde)+': la has restaurado, movido o deshecho.';
 if(diff(u.desde,fin)+1<DIAS_AVISO)return'El chequeo ya no marca síntomas y llevas menos de '+DIAS_AVISO+' días sin bici.';
 return'Han cambiado los datos con los que se calculó.'}
function extra(td){
 const br=breve(td);
 if(br)return card('<span class="par-chip">Parón corto</span><h3>'+titulo(br)+'</h3><p>'+resumen(br)+'</p>'+causaSel(br)+'<p>Sin enfermedad, con menos de '+DIAS_AVISO+' días no se recorta nada. Si llegas a '+DIAS_AVISO+', aquí saldrá la propuesta.</p><div class="par-row">'+bt('ignora','Ignorar')+'</div>');
 const g=ignorado(td);
 if(g)return card('<p><b>Aviso de parón ignorado</b> · '+pl(g.h.dias,'día','días')+' sin bici. El plan no ha cambiado. Volverá a salir si el parón se alarga lo bastante.</p><div class="par-row">'+bt('recupera','Recuperar aviso',false,' data-id="'+g.e.id+'"')+'</div>');
 const t=porque(td);
 return t?card('<p><b>Se ha retirado el aviso de parón.</b> '+esc(t)+' El plan no ha cambiado.</p><div class="par-row">'+bt('visto','Entendido')+'</div>'):''}
function sinDato(td){
 const lk=ultimoDato(td);if(!lk||diff(lk,td)<3||rodadas().some(a=>a.d>lk))return null;
 return noHechas(add(lk,1),add(td,-1))?lk:null}

/* ---------- episodio vigente ---------- */
const rodadasDesde=(v,td)=>rodadas().filter(a=>a.d>=v&&a.d<=td).length;
function finDe(e){const p=e.pasos[e.pasos.length-1];return p.n?add(e.vuelta,13):p.hasta}
function vigente(td){td=td||hoy();const L=caja().eps.filter(e=>e.estado==='aceptada'&&finDe(e)>=td&&!(e.pasos[0].n&&rodadasDesde(e.vuelta,add(td,-1))>=e.pasos[0].n));return L.length?L[L.length-1]:null}

/* ---------- aplicar y deshacer (sobre el ciclo que se le pase) ---------- */
const PROPIOS=['hyId','hora','horaMan','hyFrom'];
function restaura(s){const o=s.paron&&s.paron.orig,keep={};if(!o)return;PROPIOS.forEach(k=>{if(s[k]!==undefined)keep[k]=s[k]});Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,clon(o),keep)}
function quita(c,td){
 c.weeks.forEach(w=>{let toca=false;
  (w.days||[]).forEach(d=>{if(d.date<td)return;lista(d).forEach(s=>{if(s.paron){restaura(s);toca=true}})});
  (w.hyDisc||[]).forEach(e=>{if(e.s.paron&&(e.from>=td||e.at>=td))restaura(e.s)});
  if(toca&&w.paronTot){const queda=(w.days||[]).some(d=>lista(d).some(s=>s.paron));
   if(queda)P.recalc(w);else{Object.assign(w,w.paronTot);delete w.paronTot}}});
 delete c.paronAp}
function marca(s,ep,pct){if(!s.paron){const o=clon(s);delete o.paron;s.paron={ep,orig:o}}if(pct)s.paron.pct=pct}
function aZ2(s,w){
 const era=s.type;
 s.type='Resistencia Z2 (vuelta)';s.zone='Z2';s.priority='volumen';s.ifac=.65;s.intervalSpec=null;
 ['sweetPrime','profilePrime','dur5','durBase','durFtp','longRideSpec'].forEach(k=>delete s[k]);
 s.objective='Vuelta tras el parón: rodaje aeróbico cómodo, sin intervalos, en lugar de «'+era+'».';}
function rehace(s,w){
 const o=s.paron.orig,ot=Number(o.estimatedTss)||0;
 try{s.steps=P.steps(s,w.phase||'general');s.estimatedTss=P.itemTss(s,w.phase||'general')}catch(e){console.error('Vuelta · sesión',e);s.steps=[];s.estimatedTss=Math.round(s.hours*42)}
 if(ot>0)s.estimatedTss=Math.min(ot,Math.round(s.estimatedTss*10)/10)}
function ajusta(s,w,h,q){
 const o=s.paron.orig,antes=Number(o.hours);let z2=false,menos=false;
 h=Math.min(antes,Math.floor(h*4+1e-6)/4);
 if(h<.5&&antes>=.5){s.type='Descanso (vuelta)';s.hours=0;s.priority='descanso';s.zone='—';s.intervalSpec=null;s.steps=[];s.estimatedTss=0;
  ['sweetPrime','profilePrime','dur5','durBase','durFtp','longRideSpec'].forEach(k=>delete s[k]);s.objective='Vuelta tras el parón: el tope de la semana ya está cubierto.';return}
 if(esTest(o)){aZ2(s,w);z2=true}
 else if(esCalidad(o)){
  if(q){const sp=s.intervalSpec;if(sp&&Number(sp.sets)>=2){s.intervalSpec=Object.assign({},sp,{sets:Number(sp.sets)-1});s.objective=String(s.objective||'')+' Vuelta tras el parón: un bloque menos.';menos=true}}
  else{aZ2(s,w);z2=true}}
 else if(s.sweetPrime||s.profilePrime){delete s.sweetPrime;delete s.profilePrime;if(!q){aZ2(s,w);z2=true}}
 s.hours=h;
 if(z2||menos||h!==antes)rehace(s,w)}
/* v282: tests aún sin cambiar desde «de» hasta 14 días después de la vuelta v */
function testsPend(c,v,de){const o=[];c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date<de||d.date<v||d.date>add(v,13))return;lista(d).forEach(s=>{if(esRodaje(s)&&esTest(s)&&!s.paron)o.push({s,d,w})})}));return o}
/* v = vuelta. Solo cambia sesiones de «from» en adelante; lo ya rodado cuenta como gastado en su tramo. */
function aplica(c,ep,td){
 quita(c,td);
 const v=ep.vuelta,rodoHoy=rodadas().some(a=>a.d===td),from=[v,rodoHoy?add(td,1):td].sort()[1];
 const todos=[];c.weeks.forEach(w=>{(w.days||[]).forEach(d=>lista(d).forEach(s=>todos.push({s,d,w})))});
 todos.sort((a,b)=>a.d.date<b.d.date?-1:a.d.date>b.d.date?1:0);
 const bici=todos.filter(x=>esRodaje(x.s)&&x.d.date>=from);
 const hechas=rodadas().filter(a=>a.d>=v&&a.d<from).length;
 const ant=ST().previousCycle,antes=[];if(ant&&Array.isArray(ant.weeks))ant.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date>=from&&d.date<c.start)lista(d).filter(x=>x.paron&&(esRodaje(x))).forEach(s=>antes.push({s,d}))}));
 const tocadas=new Set();const toca=(x,pct)=>{if(!x.w.paronTot){const w=x.w;w.paronTot={estimatedTss:w.estimatedTss,plannedHours:w.plannedHours,plannedSessions:w.plannedSessions,gapTss:w.gapTss,gapHours:w.gapHours}}marca(x.s,ep.id,pct);tocadas.add(x.w)};
 let primera=hechas+antes.length===0;
 const corta1=h=>{if(!primera)return h;primera=false;return ep.causa==='enf'?Math.min(h,1):h};
 ep.pasos.forEach(p=>{
  if(p.n){const quedan=Math.max(0,p.n-hechas-antes.length);
   bici.filter(x=>x.d.date>=p.desde&&x.d.date<=add(v,13)).slice(0,quedan).forEach(x=>{toca(x,p.f);ajusta(x.s,x.w,corta1(Number(x.s.paron.orig.hours)*p.f),0)});
   /* v282: los tests que queden en los 14 días pasan a Z2 con su misma duración, como ya decía el aviso */
   testsPend(c,v,from).forEach(x=>{toca(x,1);ajusta(x.s,x.w,Number(x.s.paron.orig.hours),0)});return}
  const L=bici.filter(x=>x.d.date>=p.desde&&x.d.date<=p.hasta);if(!L.length)return;
  const gastado=acts().filter(a=>a&&esBici(a)&&a.d>=p.desde&&a.d<=p.hasta&&a.d<from).reduce((t,a)=>t+(Number(a.s)||0)/3600,0)
   +antes.filter(x=>x.d.date>=p.desde&&x.d.date<=p.hasta).reduce((t,x)=>t+Number(x.s.hours),0);
  L.forEach(x=>toca(x,p.pct));
  const prev=L.reduce((t,x)=>t+Number(x.s.paron.orig.hours),0);
  /* la parte del tramo que cae fuera de este ciclo se reparte por días: la recibirá el ciclo siguiente */
  const cubre=Math.min(7,diff(p.desde,p.hasta<c.end?p.hasta:c.end)+1);
  const f=ep.ref?Math.min(1,Math.max(0,ep.ref.h*p.pct*cubre/7-gastado)/prev):p.pct;
  let q=p.q&&!acts().some(a=>a&&esBici(a)&&a.d>=p.desde&&a.d<from&&Number(a.iff)>=.78)&&!antes.some(x=>x.d.date>=p.desde&&x.d.date<=p.hasta&&esCalidad(x.s))?1:0;
  L.forEach(x=>{const o=x.s.paron.orig,cal=esCalidad(o)&&!esTest(o),usa=q&&cal?1:0;if(usa)q=0;ajusta(x.s,x.w,corta1(Number(o.hours)*f),usa)})});
 /* fuerza: la primera sesión de la vuelta va con una serie menos y +1 RIR */
 if(!acts().some(a=>a&&esFza(a)&&a.d>=v&&a.d<from)){const z=todos.find(x=>x.s.priority==='fuerza'&&Number(x.s.hours)>0&&x.d.date>=from&&x.d.date<=add(v,13));
  if(z){toca(z);z.s.paron.fz=true}}
 tocadas.forEach(w=>P.recalc(w));
 c.paronAp=ep.id;
 return c}
/* v227: en un ciclo generado tras el parón, los topes de subida semanal se mantienen también al aplicar la vuelta después */
function aplicaLim(c,ep,td){aplica(c,ep,td);try{P.limita&&P.limita(c)}catch(e){console.error('Vuelta · límites',e)}return c}
/* diferencias entre lo previsto y la vuelta */
function cambios(c,td){
 const out=[];c.weeks.forEach(w=>(w.days||[]).forEach(d=>{if(d.date<td)return;lista(d).forEach(s=>{const p=s.paron;if(!p)return;
  const o=p.orig,igual=!p.fz&&s.type===o.type&&Number(s.hours)===Number(o.hours)&&JSON.stringify(s.intervalSpec||null)===JSON.stringify(o.intervalSpec||null);if(igual)return;
  out.push({d:d.date,s,antes:p.fz?'Fuerza · sesión completa':o.type+' · '+hm(o.hours),ahora:p.fz?'Fuerza con una serie menos y +1 RIR':s.hours?s.type+' · '+hm(s.hours)+(s.type===o.type&&s.intervalSpec&&o.intervalSpec&&s.intervalSpec.sets<o.intervalSpec.sets?' · '+pl(s.intervalSpec.sets,'serie','series'):''):'Descanso'})})}));
 return out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}

/* ---------- acciones ---------- */
function acepta(pr,td){
 const b=caja();td=td||hoy();
 if(pr.previa){const i=b.eps.findIndex(e=>e.id===pr.previa);if(i>=0)b.eps.splice(i,1)}
 const ep={id:pr.id,desde:pr.desde,dias:pr.dias,causa:pr.causa||'otra',nivel:pr.nivel,vuelta:pr.vuelta,ref:pr.ref,pasos:pr.pasos,estado:'aceptada',el:td};
 b.eps.push(ep);b.eps=b.eps.slice(-6);ST().paron=b;
 const c=ciclo();if(c)aplicaLim(c,ep,td);P.save();return ep}
function ignora(pr){const b=caja();b.eps=b.eps.filter(e=>e.id!==pr.id);b.eps.push({id:pr.id,desde:pr.desde,dias:pr.dias,causa:pr.causa||'otra',vuelta:pr.vuelta,ref:pr.ref,pasos:pr.pasos,nivel:pr.nivel,estado:'ignorada'});b.eps=b.eps.slice(-6);P.save()}
/* ---------- v227: datos del parón para la carga de partida del ciclo nuevo (solo lectura) ---------- */
const FILA=(n,enf)=>Math.min(3,(n>=28?3:n>=14?2:n>=7?1:0)+(enf?1:0));
const RETIENE=[1,1,.9,.8];
/* parones ya pasados que no llegaron a guardarse (no se respondió a la propuesta) */
function pasados(start,td){
 const R=[...new Set(rodadas().map(a=>a.d).filter(d=>d>=add(start,-112)&&d<=td))].sort(),out=[],b=caja();
 for(let i=1;i<R.length;i++){if(diff(R[i-1],R[i])<2)continue;
  const desde=add(R[i-1],1),hasta=add(R[i],-1),dias=diff(desde,hasta)+1,causa=b.causa[desde]||null;
  if((dias>=DIAS_AVISO||causa==='enf')&&noHechas(desde,hasta))out.push({desde,hasta,dias,causa,vuelta:R[i]})}
 return out}
/* v282: fin real del parón = víspera de la primera salida; si no la hay, el último día con datos. Nunca acorta lo guardado */
function real(e,start,td){
 const dias=e.dias||diff(e.desde,e.vuelta),hasta=e.hasta||add(e.desde,dias-1);
 const r=rodadas().map(a=>a.d).filter(d=>d>=e.desde&&d<=td).sort()[0],lk=ultimoDato(td);
 let h=r?add(r,-1):lk?(lk<td?lk:add(td,-1)):hasta;if(h>=start)h=add(start,-1);
 if(h<hasta)h=hasta;const n=diff(e.desde,h)+1;
 return n>dias?{dias:n,hasta:h,vuelta:e.vuelta&&e.vuelta>add(h,1)?e.vuelta:add(h,1),mas:true}:{dias,hasta,vuelta:e.vuelta||add(hasta,1),mas:false}}
function carga(start,td){
 td=td||hoy();if(entreTemporadas(td))return null;
 const b=caja(),s=ST(),no=new Set(b.eps.filter(e=>e.noParon).map(e=>e.desde)),M=new Map();
 pasados(start,td).forEach(e=>M.set(e.desde,e));
 const pr=propuesta(td);if(pr)M.set(pr.desde,pr);
 b.eps.forEach(e=>M.set(e.desde,Object.assign({},M.get(e.desde),e)));
 const prev=[s.previousCycle,s.generated].filter(x=>x&&x.start&&x.start<start).sort((x,y)=>String(y.end).localeCompare(String(x.end)))[0]||null;
 const L=[...M.values()].filter(e=>!no.has(e.desde)&&e.desde<start&&!trasA(e.desde,td)).sort((x,y)=>x.desde<y.desde?-1:1).map(e=>{
  const R=real(e,start,td),dias=R.dias,causa=e.causa||b.causa[e.desde]||'otra',nivel=escalon(dias,causa==='enf');
  const hasta=R.hasta,vuelta=R.vuelta,pasos=(!R.mas&&e.pasos)||pasosDe(nivel||1,vuelta);
  return{desde:e.desde,hasta,dias,causa,vuelta,pasos,ref:e.ref||referencia(e.desde),estado:e.estado||null,fila:FILA(dias,causa==='enf')}});
 /* actúa si el parón o su vuelta tocan los datos usados: los últimos 28 días o las semanas 1–3 del ciclo anterior */
 const toca=e=>finDe(e)>=add(td,-27)||(!!prev&&e.vuelta>prev.start&&e.desde<=add(prev.start,20));
 let i=L.length-1;while(i>=0&&!toca(L[i]))i--;if(i<0)return null;
 let j=i;while(j>0&&diff(L[j-1].vuelta,L[j].desde)<21)j--; // dos parones sin 3 semanas normales entre medias
 const cad=L.slice(j,i+1),ult=L[i],fila=Math.max(...cad.map(e=>e.fila)),diasParon=new Set();
 L.forEach(e=>{for(let d=e.desde;d<=e.hasta;d=add(d,1))diasParon.add(d)});
 return{id:ult.desde,desde:cad[0].desde,ultimo:ult.desde,hasta:ult.hasta,dias:ult.dias,causa:ult.causa,f:RETIENE[fila],sinSubida:fila>0,ref:cad[0].ref,
  asOf:add(cad[0].desde,-1),diasParon,rangos:L.slice(j).map(e=>[e.desde,e.hasta]),ep:vigente(td)}}
/* lo previsto durante el parón, como si se hubiera hecho (para saber qué daría el ciclo sin parón) */
function previstas(rangos){
 const out=[];rangos.forEach(([a,b])=>dias(a,b).forEach(({d,w})=>{if(rodadas().some(q=>q.d===d.date))return;
  lista(d).map(x=>x.paron?x.paron.orig:x).filter(x=>Number(x.hours)>0&&x.priority!=='event').forEach(x=>out.push({d:d.date,n:x.type,ty:x.priority==='fuerza'?'fuerza':'bici',s:x.hours*3600,tss:Number(x.estimatedTss)||0,iff:['calidad','calidad2'].includes(x.priority)?.8:.66,st:''}))}));
 return out}
function noFue(desde){const b=caja(),i=b.eps.findIndex(e=>e.desde===desde),c=ciclo();if(c&&i>=0)quita(c,hoy());if(i>=0)b.eps.splice(i,1);
 b.eps.push({id:desde,desde,vuelta:desde,pasos:[{desde,hasta:desde,pct:1,q:1}],estado:'ignorada',noParon:true});b.eps=b.eps.slice(-6);P.save()}
function deshace(ep,td){td=td||hoy();const b=caja(),c=ciclo();if(c)quita(c,td);b.eps=b.eps.filter(e=>e.id!==ep.id);P.save()}
const pasoDe=(ep,td)=>{const i=ep.pasos.findIndex(p=>!p.n&&td>=p.desde&&td<=p.hasta);return i<0?0:i};
function reordena(ep,L,i,d){ep.pasos=L.map((p,k)=>k<i?p:Object.assign({},p,{desde:add(d,7*(k-i)),hasta:add(d,7*(k-i)+6)}))}
function acorta(ep,td){if(ep.pasos.length<2)return;td=td||hoy();const i=pasoDe(ep,td),L=ep.pasos.slice(),d=L[i].desde;if(i>=L.length-1)L[i-1].hasta=add(td,-1),L.splice(i,1);else L.splice(i,1),reordena(ep,L,i,d);if(i>=L.length)ep.pasos=L;rehacer(ep,td)}
function repite(ep,td){td=td||hoy();if(ep.pasos[0].n)return;const i=pasoDe(ep,td),L=ep.pasos.slice();L.splice(i,0,Object.assign({},L[i]));reordena(ep,L,i+1,add(L[i].hasta,1));rehacer(ep,td)}
/* síntomas que vuelven: se para; 24 h sin ellos, se repite el escalón anterior */
function recae(ep,td){ep.pausa=td||hoy();P.save()}
function retoma(ep,td){td=td||hoy();delete ep.pausa;
 if(ep.pasos[0].n){ep.vuelta=td;ep.pasos=pasosDe(1,td)}
 else{const i=pasoDe(ep,td),j=Math.max(0,i-1),L=ep.pasos.slice(0,i).concat(ep.pasos.slice(j));reordena(ep,L,i,td);if(!i)ep.vuelta=td}
 rehacer(ep,td)}
function rehacer(ep,td){const c=ciclo();if(c)aplicaLim(c,ep,td||hoy());P.save()}
/* ciclo nuevo generado durante la vuelta: se le aplica la misma regla ya aceptada */
function auto(c,td){
 td=td||hoy();if(!c||!c.weeks||c!==ciclo())return false;
 const ep=vigente(td);if(!ep||c.end<td)return false;
 /* v282: una vuelta aceptada con una versión anterior dejaba el test en el plan: se corrige al abrir */
 if(c.paronAp===ep.id&&!(ep.pasos[0].n&&testsPend(c,ep.vuelta,rodadas().some(a=>a.d===td)?add(td,1):td).length))return false;
 aplicaLim(c,ep,td);P.save();return true}
/* aviso para «Carga de partida»: la referencia previa en las unidades de los campos manuales (con fuerza) */
function aviso(td){
 td=td||hoy();const e=vigente(td)||caja().eps.filter(x=>x.estado==='aceptada'&&diff(finDe(x),td)<=28).pop()||propuesta(td);
 return e&&e.ref?{desde:e.desde,h:e.ref.h,tot:e.ref.tot,tss:e.ref.tss,de:e.ref.desde,a:e.ref.hasta}:null}

/* ---------- textos ---------- */
function carreras(a,b){const ev=Array.isArray(U().ev)?U().ev:[],lim=add(a,56);
 return ev.filter(e=>Array.isArray(e)&&e[1]>=a&&(e[1]<=b||(String(e[3]).toUpperCase()==='A'&&e[1]<=lim)))}
const notaCarreras=(a,b,td)=>carreras(a,b).map(e=>{const p=String(e[3]||'C').toUpperCase();return p==='A'?'Tu objetivo A «'+e[0]+'» es el '+fd(e[1])+': quedan '+pl(diff(td,e[1]),'día','días')+'.':'«'+e[0]+'» ('+p+', '+fd(e[1])+') cae dentro de la vuelta: no se quita, decide tú cómo correrla.'});
const ROJAS='Dolor en el pecho, falta de aire, desmayo, palpitaciones o síntomas que pasan de 7 días: consulta a un médico antes de volver. Si es grave o repentino, llama al 112. Esto no es un diagnóstico.';
function titulo(x){return x.causa==='enf'?'Vuelta tras enfermedad':'Vuelta tras un parón'}
const resumen=x=>pl(x.dias,'día','días')+' sin bici · '+pl(x.perdidas,'sesión no hecha','sesiones no hechas')+(x.fuerza?' · la fuerza ('+x.fuerza+') no corta el parón':'');
function textoPaso(p){return p.n?{a:'2 primeras salidas',b:Math.round(p.f*100)+' %',c:'Z2 suave'}:{a:rango(p.desde,p.hasta),b:Math.round(p.pct*100)+' %',c:p.q?'1 calidad reducida':'solo Z2'}}
const cajas=L=>'<div class="par-steps">'+L.map(p=>{const t=textoPaso(p);return'<div><span>'+esc(t.a)+'</span><b>'+t.b+'</b><span>'+t.c+'</span></div>'}).join('')+'<div><span>Después</span><b>Plan</b><span>sin recorte</span></div></div>';
const textoRef=r=>r?'Referencia previa al parón: <b>'+num(r.h)+' h de bici/semana</b> (las 3 semanas más altas entre '+rango(r.desde,r.hasta)+'). Techo de cada semana: el menor entre lo previsto y ese %.':'No hay 3 semanas con datos antes del parón: el % se aplica a lo previsto en cada sesión.';
const bt=(a,t,pri,extra)=>'<button type="button" class="par-b'+(pri?' p':'')+'" data-par="'+a+'"'+(extra||'')+'>'+t+'</button>';
const causaSel=x=>'<div class="par-lab">¿Por qué has parado?</div><div class="par-row">'+Object.keys(CAUSA).map(k=>bt('causa',CAUSA[k],x.causa===k,' data-v="'+k+'" data-id="'+x.id+'" aria-pressed="'+(x.causa===k)+'"')).join('')+'</div>';
function css(){if(document.getElementById('parCss'))return;const s=document.createElement('style');s.id='parCss';s.textContent=
 '.par{--pl:#d8d8e0;--ps:#F3F1F8;--pi:#14141A;--pp:#fff;background:var(--pp);color:var(--pi);border:1px solid var(--pl);border-radius:18px;padding:14px;margin:0 0 12px;display:flex;flex-direction:column;gap:10px;font-size:.94rem;line-height:1.4;overflow-wrap:anywhere}'+
 'html[data-theme="dark"] .par{--pl:#33333f;--ps:#262630;--pi:#F1F1F5;--pp:#1b1b22}'+
 '.par h3{margin:0;font-size:1.15rem;color:var(--pi)}.par p{margin:0}.par-lab{font-weight:700;font-size:.85rem}'+
 '.par-row{display:flex;gap:8px;flex-wrap:wrap}.par-b{font:inherit;font-weight:700;min-height:44px;min-width:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--pl);background:var(--ps);color:var(--pi);cursor:pointer}'+
 '.par button.par-b.p:not(#x):not(#y):not(#z),.par button.par-b[aria-pressed="true"]:not(#x):not(#y):not(#z){background:var(--pi)!important;color:var(--pp)!important;border-color:var(--pi)!important}'+
 '.par-chip{align-self:flex-start;border-radius:999px;padding:3px 10px;font-size:.8rem;font-weight:700;background:#FCE9C8;color:#5F3B00}.par-chip.ok{background:#DDF3E8;color:#145440}'+
 '.par-am,.par-al{border-radius:12px;padding:10px;font-size:.86rem}.par-am{background:#FCE9C8;color:#5F3B00}.par-al{background:#FBDDD7;color:#6E2418}'+
 '.par-steps{display:flex;gap:6px;flex-wrap:wrap}.par-steps>div{flex:1 1 68px;background:var(--ps);border-radius:12px;padding:8px 4px;text-align:center;display:flex;flex-direction:column;font-size:.75rem}.par-steps b{font-size:1.2rem}'+
 '.par-ch{border-top:1px solid var(--pl);padding-top:8px;display:flex;flex-direction:column;gap:3px}.par-ch s{opacity:.65;font-size:.85rem}.par-ch .par-b{align-self:flex-start}';
 document.head.appendChild(s)}
const card=h=>'<section class="par">'+h+'</section>';

let AJ=false;
function inicio(td){
 td=td||hoy();css();
 const c=ciclo();if(c)auto(c,td);
 const e=vigente(td);
 const pr=propuesta(td);
 if(pr)ponUlt({desde:pr.desde,td});
 if(pr){const chk=pr.causa==='enf'&&sintomas(td)==null;
  return card('<span class="par-chip">'+(pr.espera?'En espera':'Propuesta')+'</span><h3>'+titulo(pr)+'</h3><p>'+resumen(pr)+'</p>'+causaSel(pr)+
   (pr.espera?'<p class="par-am">Con síntomas importantes no se entrena. La vuelta empieza tras 24 h sin ellos.</p>':'')+
   (chk&&!pr.espera?'<p class="par-am">Falta el chequeo de hoy: contéstalo antes de aceptar la vuelta.</p>':'')+
   '<div class="par-row">'+bt('ver','Ver la vuelta',true)+'</div>')}
 if(e)return card('<span class="par-chip ok">En vuelta · día '+Math.max(1,diff(e.vuelta,td)+1)+(e.pasos[0].n?'':' de '+(diff(e.vuelta,finDe(e))+1))+'</span><h3>'+titulo(e)+'</h3>'+(e.pausa?'<p class="par-al">En pausa por síntomas: no entrenes.</p>':'<p>'+esc(hoyDe(e,td))+'</p>')+'<div class="par-row">'+bt('ver','Ver la vuelta')+'</div>');
 const ex=extra(td);if(ex)return ex;
 const sd=sinDato(td);
 return sd?card('<span class="par-chip">Sin dato</span><p>Intervals no llega más allá del '+fd(sd)+': no se puede saber si ha habido un parón. No se propone nada.</p>'):''}
function hoyDe(e,td){if(e.pasos[0].n)return'Las 2 primeras salidas, en Z2 y al '+Math.round(e.pasos[0].f*100)+' % de su duración. Después, el plan.';const p=e.pasos[pasoDe(e,td)];return'Este tramo ('+rango(p.desde,p.hasta)+'): '+Math.round(p.pct*100)+' %, '+textoPaso(p).c+'.'}
function listaCambios(L,copiar){
 if(!L.length)return'<p>No cambia ninguna sesión pendiente de este ciclo: lo previsto ya queda por debajo del tope.</p>';
 return'<div class="par-lab">Sesiones que cambian ('+L.length+')</div>'+L.map((x,i)=>'<div class="par-ch"><b>'+fd(x.d)+'</b><s>'+esc(x.antes)+'</s><span>'+esc(x.ahora)+'</span>'+
  (copiar&&x.s.hours&&x.s.priority!=='fuerza'?bt('copia','Copiar para Intervals',false,' data-i="'+i+'"'):'')+'</div>').join('')}
let COPIAS=[];
function plan(c,td){
 td=td||hoy();css();if(!c)return'';
 const pr=propuesta(td),e=pr?null:vigente(td);
 if(pr)ponUlt({desde:pr.desde,td});
 if(pr){
  const sim=clon(c),ep={id:pr.id,causa:pr.causa,vuelta:pr.vuelta,ref:pr.ref,pasos:pr.pasos};aplica(sim,ep,td);const L=cambios(sim,td);
  const chk=pr.causa==='enf'&&sintomas(td)==null,largo=pr.nivel>=4;
  return card('<span class="par-chip">'+(pr.espera?'En espera':'Propuesta')+'</span><h3>'+titulo(pr)+'</h3><p>'+resumen(pr)+'</p>'+causaSel(pr)+cajas(pr.pasos)+'<p>'+textoRef(pr.ref)+'</p>'+
   (largo?'<p class="par-am">Con un parón así conviene preparar un ciclo nuevo («Preparar ciclo»). La misma vuelta se aplicará encima.</p>':'')+
   (pr.causa==='enf'?'<p>Primera salida: 45–60 min en Z2 suave, nunca más de lo previsto.</p>':'')+
   listaCambios(L)+
   (todosTest(c,pr)?'<p class="par-am">Sin tests de FTP ni de durabilidad durante la vuelta: se aplazan a la siguiente descarga.</p>':'')+
   notaCarreras(pr.vuelta,finDe(ep),td).map(t=>'<p class="par-am">'+esc(t)+'</p>').join('')+
   '<p class="par-al">'+ROJAS+'</p>'+
   (pr.espera?'<p class="par-am">Con síntomas importantes no se puede aceptar todavía.</p>':chk?'<p class="par-am">Contesta el chequeo de hoy (Inicio) para poder aceptar.</p>':'<div class="par-row">'+bt('acepta',pr.causa==='enf'?'Llevo 24 h sin síntomas: aceptar':'Aceptar y cambiar el plan',true)+'</div>')+
   '<div class="par-row">'+bt('ignora','Ignorar')+'</div>')}
 if(!e)return extra(td);
 const L=cambios(c,td);COPIAS=L;const lv=(()=>{try{return A.latestReadiness().level}catch(x){return''}})();
 const mal=sintomas(td)===2&&e.causa==='enf'&&!e.pausa;
 return card('<span class="par-chip ok">En vuelta · día '+Math.max(1,diff(e.vuelta,td)+1)+(e.pasos[0].n?'':' de '+(diff(e.vuelta,finDe(e))+1))+'</span><h3>'+titulo(e)+'</h3>'+cajas(e.pasos)+'<p>'+textoRef(e.ref)+'</p>'+
  (e.pausa?'<p class="par-al">En pausa por síntomas desde el '+fd(e.pausa)+'. No entrenes. '+ROJAS+'</p><div class="par-row">'+bt('retoma','Llevo 24 h sin síntomas: retomar',true)+'</div>':'')+
  (mal?'<p class="par-al">El chequeo de hoy marca síntomas importantes. Para la vuelta.</p>':'')+
  (lv==='caution'&&!e.pasos[0].n?'<p class="par-am">Recuperación en precaución o comprometida: no conviene avanzar de escalón. Puedes repetirlo en «Ajustar».</p>':'')+
  notaCarreras(e.vuelta,finDe(e),td).map(t=>'<p class="par-am">'+esc(t)+'</p>').join('')+
  '<p class="par-am">Intervals no cambia solo: copia cada sesión modificada. La fuerza, no el mismo día que la primera salida.</p>'+
  listaCambios(L,true)+
  '<div class="par-row">'+(AJ&&e.pasos.length>1?bt('acorta','Acortar un escalón'):'')+(AJ&&!e.pasos[0].n?bt('repite','Repetir este escalón'):'')+(e.pasos[0].n?'':bt('aj',AJ?'Cerrar ajustes':'Ajustar'))+
  (e.causa==='enf'&&!e.pausa?bt('recae','He vuelto a tener síntomas',mal):'')+bt('deshace','Deshacer la vuelta')+'</div>')}
function todosTest(c,pr){const fin=finDe({vuelta:pr.vuelta,pasos:pr.pasos});return c.weeks.some(w=>(w.days||[]).some(d=>d.date>=pr.vuelta&&d.date<=fin&&lista(d).some(esTest)))}

/* ---------- clics ---------- */
const foto=()=>{try{P.foto&&P.foto()}catch(e){console.error('Vuelta · Deshacer',e)}}; /* v281: «Deshacer» del Plan también deshace la vuelta */
function pinta(){try{P.render()}catch(e){console.error('Vuelta · Plan',e)}try{window.AFFINI&&AFFINI.render()}catch(e){console.error('Vuelta · Inicio',e)}}
document.addEventListener('click',ev=>{
 const b=ev.target.closest&&ev.target.closest('[data-par]');if(!b)return;
 const a=b.dataset.par,td=hoy(),pr=propuesta(td),e=vigente(td);
 if(a==='ver'){if(window.AFFNAV&&AFFNAV.go)AFFNAV.go(13);else if(typeof window.tab==='function')window.tab(13);try{window.AFFPLAN&&AFFPLAN.ver('ciclo');P.render();setTimeout(()=>{const el=document.querySelector('#cpOutput .par');el&&el.scrollIntoView({block:'start'})},60)}catch(x){}return}
 if(a==='copia'){const x=COPIAS[+b.dataset.i];if(!x)return;const r=A.intervalsText(x.s);const t=r&&r.text;if(!t)return;
  const fin=ok=>{b.textContent=ok?'Copiado':'No se pudo copiar: usa la ficha del día'};
  try{navigator.clipboard.writeText(t).then(()=>fin(true),()=>fin(false))}catch(x){fin(false)}return}
 if(a==='causa'){caja().causa[b.dataset.id]=b.dataset.v;P.save()}
 else if(a==='acepta'&&pr&&!pr.espera){foto();acepta(pr,td)}
 else if(a==='ignora'&&(pr||breve(td)))ignora(pr||breve(td));
 else if(a==='recupera'){const B=caja();B.eps=B.eps.filter(x=>x.id!==b.dataset.id||x.estado!=='ignorada');P.save()}
 else if(a==='visto')ponUlt(null);
 else if(a==='aj')AJ=!AJ;
 else if(e&&a==='deshace'){if(!window.confirm('¿Deshacer la vuelta? Las sesiones pendientes recuperan lo que estaba previsto.'))return;foto();deshace(e,td)}
 else if(e&&a==='acorta'){AJ=false;foto();acorta(e,td)}
 else if(e&&a==='repite'){AJ=false;foto();repite(e,td)}
 else if(e&&a==='recae'){foto();recae(e,td)}
 else if(e&&a==='retoma'){foto();retoma(e,td)}
 pinta()});

window.AFFPARON={carga,previstas,noFue,finDe,version:'v282',breve,ignorado,porque,propuesta,vigente,inicio,plan,auto,aviso,acepta,ignora,deshace,acorta,repite,recae,retoma,cambios,referencia,aplica,quita,escalon,finDe};
pinta();
})();
