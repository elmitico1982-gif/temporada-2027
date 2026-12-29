/* AFF · aff-uso.js (v177) — Nutrición más sencilla de usar. No edita aff-nutricion.js, aff-nutri.js ni aff-inicio.js.
   1) PARÁMETROS: a la vista, 10 (peso de cálculo, objetivo semanal, base, proteína, CH por 1000 kJ y los 5 déficits por tipo de día). El resto, en «Avanzado».
      Solo se mueven las filas dentro de su mismo bloque: mismos campos, mismos valores.
   2) GUARDADO AUTOMÁTICO del seguimiento semanal: cada día PASADO (últimos 14) con desayuno, comida, merienda y cena registrados se guarda solo, con la misma
      cuenta que «Guardar este día». Hoy no se guarda (está a medias; la semana ya lo cuenta mientras está abierto). Si falta una comida, o había bici prevista y no
      hay actividad cargada, no se guarda y se dice cuál falta. Un día guardado a mano no se toca nunca. Uno borrado con ✕ no se vuelve a guardar solo.
      Si «kJ reales» de un día pasado está vacío y su salida está en el calendario, se rellena (potencia media × tiempo, como hace Inicio con el día de hoy).
      Las entradas automáticas llevan «a» (huella): solo se rehacen si cambian sus comidas, kJ o déficit, no si cambias la base más adelante.
   3) INICIO: el objetivo de «Nutrición de hoy» pasa a ser el recalculado, el mismo que en Nutrición › Hoy (NUT.day(hoy).tot). Si no se conoce, el de la pauta.
   Estado: «recalc-nutri-v1» (S.log, S.days, S.autoNo). Se carga el ÚLTIMO. Marcha atrás: quitar su línea de index.html. API: AFFUSO {version, guardar(), pendientes()} */
(function(){try{
if(window.AFFUSO)return;
const $=id=>document.getElementById(id),host=$('nutri'),N=window.NUT;
if(!host||!host.shadowRoot||!N||typeof N._s!=='function'||typeof N.day!=='function'||typeof N.refresh!=='function')return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id),S=()=>N._s(),day0=N.day,ref0=N.refresh;
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const hoy=()=>iso(new Date()),add=(k,n)=>{const p=k.split('-');return iso(new Date(+p[0],+p[1]-1,+p[2]+n))};
const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isNaN(x)?0:x},vac=v=>String(v==null?'':v).trim()==='';
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const M4=[['des','desayuno'],['com','comida'],['mer','merienda'],['cen','cena']];

/* ---------- 1 · parámetros ---------- */
const TOP=['pGkg','chKj','dfDesc','dfSuave','dfMod','dfInt','dfFondo'];
function simplifica(){
 const pb=q('parBox');if(!pb||q('usoAdv'))return;
 const rows=TOP.map(k=>{const e=pb.querySelector('[data-k="'+k+'"]');return e&&e.closest('.pr')});
 const gr=[].slice.call(pb.querySelectorAll('details.pg'));
 if(rows.some(r=>!r)||!gr.length)return;
 const top=document.createElement('div');top.id='usoTop';
 rows.forEach((r,i)=>{const g=r.closest('details.pg'),c=g&&g.querySelector('.nu-cnt');if(c)c.textContent=String(Math.max(0,(+c.textContent||0)-1));
  if(TOP[i].indexOf('df')===0){const s=r.querySelector('label span');if(s&&!/^Déficit/.test(s.textContent))s.textContent='Déficit · '+s.textContent.toLowerCase()}
  top.appendChild(r)});
 const adv=document.createElement('details');adv.id='usoAdv';adv.className='pg';adv.innerHTML='<summary>Avanzado</summary><div class="uso-in"></div>';
 pb.insertBefore(top,gr[0]);pb.insertBefore(adv,gr[0]);
 const box=adv.querySelector('.uso-in');gr.forEach(g=>{g.open=false;box.appendChild(g)});
 /* en «Ajustes principales» quedan peso, objetivo semanal y base; reparto al ajustar y redondeo, plegados */
 const mg=sr.querySelector('#nuMain .nu-mg');
 if(mg){const kid=id=>{let e=q(id);while(e&&e.parentNode!==mg)e=e.parentNode;return e};
  const L=['pctUp','pctDn','rnd'].map(kid).filter((e,i,a)=>e&&a.indexOf(e)===i&&!['peso','wk','base'].some(x=>e.contains(q(x))));
  if(L.length){const d=document.createElement('details');d.className='pg';d.id='usoAdv2';d.innerHTML='<summary>Avanzado</summary>';L.forEach(e=>d.appendChild(e));mg.appendChild(d)}}
 const st=document.createElement('style');st.textContent='.uso-in{padding-left:12px}#usoAdv>summary{min-height:44px}.uso-st{margin:10px 0 0;font-size:12.5px;line-height:1.45;color:var(--mut,#62626E)}';sr.appendChild(st)}

/* ---------- 2 · guardado automático ---------- */
const cal=()=>{try{const c=typeof UP!=='undefined'&&UP&&UP.cal;return c&&Array.isArray(c.act)&&c.act.length?c:null}catch(e){return null}};
/* bici del día: null = ninguna; kj = 0 si alguna no trae potencia */
function bici(c,k){const L=c.act.filter(a=>a&&a.d===k&&String(a.ty||'bici').toLowerCase()==='bici'&&+a.s>0);
 if(!L.length)return null;return{kj:L.every(a=>+a.pm>0)?Math.round(L.reduce((t,a)=>t+a.pm*a.s/1000,0)):0}}
function comido(d,sn){let t=0;
 ['des','com','mer','cen','int','sna'].forEach(id=>{if((id==='int'||id==='sna')&&sn.m&&sn.m[id]&&!sn.m[id].on)return;
  (Array.isArray(d[id])?d[id]:[]).forEach(x=>{const f=x.m==='u'?num(x.q):num(x.q)/100;t+=(num(x.ch)*4+num(x.p)*4+num(x.g)*9)*f})});
 return Math.round(t)}
/* estado de un día pasado: {ok} listo para guardar · {falta} motivo · null = nada que hacer */
function mira(k,L,c,todo){ /* todo (v252): la persona confirma que no comió más */
 const d=L[k],sn=day0(k);if(!d||!sn||!sn.tot)return null;
 const n=M4.filter(m=>Array.isArray(d[m[0]])&&d[m[0]].length);if(!n.length)return null;
 const f=M4.filter(m=>n.indexOf(m)<0).map(m=>m[1]);
 if(f.length&&!todo)return{falta:'falta '+f.join(' y ')};
 const b=bici(c,k);let fill=null;
 if(!sn.susp&&vac(sn.kjR)){
  if(b&&b.kj>0)fill=b.kj;
  else if(b)return{falta:'la salida no trae potencia: escribe los kJ reales'};
  else if(num(sn.kjP)>0)return{falta:'bici prevista sin actividad: marca «No lo hice» en ese día o escribe los kJ'}}
 return{ok:1,sn:sn,fill:fill,ing:comido(d,sn)}}
function ponKj(k,kj){
 const s=S(),v=String(kj);
 if(s.date===k){const i=q('kjR');if(!i||i.disabled||sr.activeElement===i)return false;i.value=v;s.kjR=v}
 else if(s.plan[k]&&s.plan[k].auto&&!s.man[k])s.days[k]=Object.assign({},s.days[k],{kjR:v});
 else s.days[k]=Object.assign(JSON.parse(JSON.stringify(day0(k))),{kjR:v});
 try{const D=jget('aff-dia-v1',{});D.auto=D.auto||{};D.auto[k]=v;localStorage.setItem('aff-dia-v1',JSON.stringify(D))}catch(e){}
 return true}
function guardar(){
 const c=cal(),s=S();if(!c||!s||!s.log)return 0;
 const L=jget('comidas',{}),t=hoy();let ch=0;
 for(let i=1;i<=14;i++){
  const k=add(t,-i),e=s.log[k];
  if((e&&!e.a)||(s.autoNo&&s.autoNo[k]))continue;
  const r=mira(k,L,c,e&&e.x);if(!r||!r.ok)continue;
  if(r.fill!=null&&!ponKj(k,r.fill))continue;
  const sn=r.sn,kjP=num(sn.kjP),kjR=sn.susp?0:r.fill!=null?r.fill:num(sn.kjR),dP=num(sn.dP),dH=vac(sn.dH)?dP:num(sn.dH),pl=s.plan[k],fz=pl&&pl.auto?num(pl.fzKcal):0;
  const a=[r.ing,kjR,dP,dH,fz].join('|');
  if(e&&e.a===a)continue;
  s.log[k]={dP:dP,dH:dH,g:s.base+kjR+fz,k:r.ing,a:a};if(e&&e.x)s.log[k].x=1;ch++}
 if(ch)ref0();
 return ch}
/* v252 · Historial: contar un día aunque falte una comida (x:1 = confirmado) o quitarlo del seguimiento (igual que la ✕ de «Semana») */
function contar(k){
 const c=cal(),s=S();if(!c||!s||!s.log||k>=hoy())return{ok:0,m:'Todavía no se puede contar ese día.'};
 const r=mira(k,jget('comidas',{}),c,true);
 if(!r||!r.ok)return{ok:0,m:r&&r.falta?r.falta.charAt(0).toUpperCase()+r.falta.slice(1)+'.':'Ese día no tiene comidas registradas.'};
 if(r.fill!=null&&!ponKj(k,r.fill))return{ok:0,m:'No se pudieron poner los kJ de la salida.'};
 const sn=r.sn,kjP=num(sn.kjP),kjR=sn.susp?0:r.fill!=null?r.fill:vac(sn.kjR)?kjP:num(sn.kjR),dP=num(sn.dP),dH=vac(sn.dH)?dP:num(sn.dH),pl=s.plan[k],fz=pl&&pl.auto?num(pl.fzKcal):0;
 if(s.autoNo)delete s.autoNo[k];
 s.log[k]={dP:dP,dH:dH,g:s.base+kjR+fz,k:r.ing,a:[r.ing,kjR,dP,dH,fz].join('|'),x:1};ref0();return{ok:1}}
function descontar(k){const s=S();if(!s||!s.log)return;delete s.log[k];(s.autoNo=s.autoNo||{})[k]=1;ref0()}
function pendientes(){
 const c=cal(),s=S(),out=[];if(!c||!s||!s.date)return out;
 const p=s.date.split('-'),d0=new Date(+p[0],+p[1]-1,+p[2]),mon=add(s.date,-((d0.getDay()+6)%7)),L=jget('comidas',{}),t=hoy();
 for(let i=0;i<7;i++){const k=add(mon,i);if(k>=t||s.log[k])continue;
  const r=mira(k,L,c);if(!r)continue;
  const n=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'][i]+' '+(+k.slice(8));
  out.push(n+': '+(r.falta||(s.autoNo&&s.autoNo[k]?'lo borraste; usa «Guardar este día»':k<add(t,-14)?'tiene más de 14 días; usa «Guardar este día»':'pendiente')))}
 return out}
function linea(){
 const b=q('saveDay');if(!b)return;const box=b.closest('.btns');let e=q('usoSt');
 if(!e){e=document.createElement('p');e.id='usoSt';e.className='uso-st';box.insertAdjacentElement('afterend',e)}
 const P=pendientes(),t='Los días pasados se guardan solos cuando tienen las cuatro comidas registradas.'+(P.length?' Sin guardar: '+P.join(' · ')+'.':'');
 if(e.textContent!==t)e.textContent=t}
let tm=0;
function cola(ms){clearTimeout(tm);tm=setTimeout(()=>{try{guardar();linea()}catch(e){console.error('AFFUSO',e)}},ms||0)}
N.refresh=function(){const r=ref0.apply(this,arguments);cola(50);return r};
/* ✕: se recuerda para no volver a guardarlo solo. «Guardar este día» lo olvida */
sr.addEventListener('click',e=>{const t=e.target,s=S();if(!t||!t.closest)return;
 if(t.closest('#days,.wnav')){try{totHoy(hoy())}catch(x){}} /* antes de cambiar de día: último objetivo recalculado de hoy */
 const x=t.closest('#week .x');
 if(x){(s.autoNo=s.autoNo||{})[x.dataset.k]=1}
 else if(t.closest('#saveDay')){if(s.autoNo)delete s.autoNo[s.date]}
 cola(80)},true);
['aff-datos','fz-log','aff-view'].forEach(n=>document.addEventListener(n,()=>cola(500)));
sr.addEventListener('change',e=>{if(e.target&&e.target.id==='date'){try{totHoy(hoy())}catch(x){}cola(80)}},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cola(500)});

/* ---------- 3 · objetivo de Inicio = el recalculado ---------- */
let HOY=null; /* {k, sig, tot}: último objetivo recalculado conocido de hoy */
const sigDe=k=>{const s=S(),p=s.plan&&s.plan[k];return p?(p.eng&&p.eng.sig)||JSON.stringify(p.totales||0):''};
function totHoy(k){
 const s=S();
 if(s.date===k&&window.AFFDIA&&typeof AFFDIA.nutDay==='function'){
  const nd=AFFDIA.nutDay(k);
  if(nd&&nd.recalc&&nd.meals.length)HOY={k:k,sig:sigDe(k),tot:nd.meals.reduce((a,m)=>({ch:a.ch+m.ch,p:a.p+m.p,g:a.g+m.g}),{ch:0,p:0,g:0})}}
 return HOY&&HOY.k===k&&HOY.sig===sigDe(k)?HOY.tot:null}
N.day=function(k){
 const sn=day0.apply(this,arguments);
 try{const d=k||S().date;if(sn&&sn.tot&&d===hoy()){const t=totHoy(d);if(t)return Object.assign({},sn,{tot:Object.assign({},t)})}}catch(e){}
 return sn};

simplifica();
window.AFFUSO={version:'v252',guardar:guardar,contar:contar,descontar:descontar,pendientes:pendientes};
cola(300);setTimeout(()=>cola(),4000);
try{N.day(hoy());const p=$('p9');if(window.AFFINI&&AFFINI.render&&p&&!p.classList.contains('hidden'))AFFINI.render()}catch(e){console.error('AFFUSO',e)}
}catch(e){console.error('AFFUSO (aff-uso.js)',e)}})();
