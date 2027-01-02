/* AFF · aff-nut-hoy.js (v251) — Nutrición › Hoy: solo comer y registrar. Solo presentación.
   - Cabecera del día (lo que queda), «¿Por qué estas cifras?» (base + entreno − déficit, avisos y «Volver al automático»), sesión con «No lo hago»,
     avisos, y digestión. La lista de comidas la dibuja aff-comidas.js.
   - No calcula pautas: lee AFFDIA.nutDay, el calendario (UP.cal) y lo que ya pinta aff-nutricion.js. No crea claves de almacenamiento.
   - v251: «Plan del día», «Ajustes del día» y «Notas» dejan de verse (v252: también «Semana», que pasa a Nutrición › Historial). Sus nodos siguen en el shadow, porque el motor lee y escribe en ellos.
     Todo cambio se hace en el control de siempre del motor (#susp, #dH, #kjR, #h_*, #kjP, #dP, #intraG, #dg, #du, #dp), con su evento.
   Marcha atrás: ver claude/v251/LEEME_v251.md. API: AFFNH {version, render()} */
(function(){try{
if(window.AFFNH)return;
const $=id=>document.getElementById(id);
const host=$('nutri'),panel=$('cpanel');
if(!host||!host.shadowRoot||!panel||!window.NUT||typeof NUT._s!=='function'||!window.AFFDIA||typeof AFFDIA.nutDay!=='function'||!window.AFFCOM)return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id);
const NEED=['days','sa','s3','s4','s5','nuTg','nuMan','autoInfo','warns','autoWarn','week','wsum','digBox','digRows','regen','susp'];
if(NEED.some(id=>!q(id))){console.warn('AFFNH: falta algo en Nutrición; se queda la pantalla anterior.');return}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=x=>String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const p2=n=>('0'+n).slice(-2);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const kc=m=>m.ch*4+m.p*4+m.g*9;
const S=()=>NUT._s();
const cerrada=id=>{try{return!!(window.AFFCERRAR&&AFFCERRAR.cerrada(id))}catch(e){return false}};
const bloqueada=id=>{try{return id!=='int'&&!!(S().lock&&S().lock[id])}catch(e){return false}};
const dayName=k=>{const t=new Date(k+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long'});return t.charAt(0).toUpperCase()+t.slice(1)+' '+(+k.slice(8))};
const cal=()=>{try{return(window.AFFPREV?AFFPREV.cal():window.UP&&UP.cal)||{}}catch(e){return{}}};
const tyOf=x=>String(x.ty||'bici').toLowerCase();
const corto=n=>String(n||'').replace(/^\s*\[[^\]]*\]\s*/,'');
const dur=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+p2(m%60):'')};
const mins=h=>+h.slice(0,2)*60+ +h.slice(3,5);

/* ---------- sesiones del día, con la hora del Planificador (si no la tiene, la del evento de Intervals), como las comidas ---------- */
function sesiones(k){
 const C=cal(),out=[];let ph=null;
 try{ph=window.AFFP&&AFFP.horaDia?AFFP.horaDia(k):null}catch(e){}
 (C.ev||[]).filter(e=>e&&e.d===k&&(tyOf(e)==='bici'||tyOf(e)==='fuerza')).forEach(e=>{
  const ty=tyOf(e),p=ph&&ph[ty];
  out.push({ty,n:corto(e.n),h:(p&&p.h)||e.h||'',s:+e.s||0,pa:e.ac||null,pl:1})});
 (C.act||[]).filter(a=>a&&a.d===k&&tyOf(a)==='bici').forEach(a=>{
  const hay=out.some(o=>o.ty==='bici'&&o.pa&&o.pa.n===a.n&&Math.abs((+o.pa.s||0)-(+a.s||0))<60);
  if(!hay&&!out.some(o=>o.ty==='bici'&&o.n===corto(a.n)))out.push({ty:'bici',n:corto(a.n),h:'',s:+a.s||0,pa:a})});
 /* v255: día de prueba sin sesión equivalente en Intervals: la salida de bici es la prueba, con su duración prevista */
 try{const p=S().plan[k],e=p&&p.auto&&p.eng&&p.eng.et;if(e&&e.stage&&e.est&&e.h>0&&!out.some(o=>o.ty==='bici'&&o.pa)){
  const r=out.filter(o=>o.ty!=='bici');out.length=0;out.push({ty:'bici',n:corto(e.name),h:'',s:Math.round(e.h*3600),pa:null,pl:1},...r)}}catch(x){}
 return out.sort((a,b)=>String(a.h||'99').localeCompare(String(b.h||'99')))}
/* salidas realizadas, en el mismo orden que usa la digestión del motor */
function salidas(k){const A=(cal().act||[]).filter(a=>a&&a.d===k&&tyOf(a)==='bici'),ok=a=>a.s!=null&&a.s!==''&&isFinite(+a.s)&&+a.s>0;
 return A.filter(ok).concat(A.filter(a=>!ok(a)))}

/* ---------- estructura ---------- */
const top=document.createElement('div');top.id='nhTop';top.setAttribute('slot','nv-hoy');
const dig=document.createElement('div');dig.id='nhDig';dig.setAttribute('slot','nv-hoy');
host.insertBefore(top,panel);host.insertBefore(dig,panel.nextSibling);

const CSS=[
 '.nh-wk,.nh-fold{display:none}',
 ':host([data-nv="hoy"]) #nuTg,:host([data-nv="hoy"]) #sa{display:none!important}',
 ':host([data-nv="hoy"]) .nh-wk,:host([data-nv="param"]) .nh-wk{display:grid;grid-template-columns:28px minmax(0,1fr) 28px;align-items:center;margin:0 0 12px;padding:5px;background:#fff;border-radius:22px}',
 ':host([data-nv="param"]) .nh-wk{display:none}',
 ':host([data-nv]) #nhPlan,:host([data-nv]) #nhAj,:host([data-nv]) #nhNot,:host([data-nv]) #nhSem{display:none!important}',
 '.nh-wk .days .dc small{display:none!important}',
 '.nh-wk .wnav{display:contents}',
 '.nh-wk .wnav button{width:28px;min-height:58px;margin:0;padding:0;font-size:0;text-decoration:none;color:var(--ink,#14141A);background:none;border:0;cursor:pointer}',
 '.nh-wk .wnav button::before{font-size:22px;line-height:1}',
 '.nh-wk #wprev{grid-column:1;grid-row:1}.nh-wk #wnext{grid-column:3;grid-row:1}',
 '.nh-wk #wprev::before{content:"\\2039"}.nh-wk #wnext::before{content:"\\203A"}',
 '.nh-wk .days{grid-column:2;grid-row:1;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;margin:0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}',
 '.nh-wk .days .dc{min-width:0;min-height:58px;margin:0;padding:4px 0;border:0;border-radius:17px;background:none;box-shadow:none;color:var(--ink,#14141A);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:inherit}',
 '.nh-wk .days .dc span{font-size:12px;font-weight:500;color:#62626E;font-family:inherit}.nh-wk .days .dc b{font-size:16px;font-weight:600}.nh-wk .days .dc small{font-size:11px;color:#62626E;font-family:inherit}',
 '.nh-wk .days .dc.on{background:#14141A;color:#fff}.nh-wk .days .dc.on span,.nh-wk .days .dc.on small{color:#D9D7E3}',
 ':host([data-nv="hoy"]) .nh-fold{display:block;margin:0 0 12px;background:#fff;border-radius:20px;box-shadow:0 10px 30px rgba(60,50,100,.08)}',
 '.nh-fold>summary{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 16px;cursor:pointer;list-style:none}',
 '.nh-fold>summary::-webkit-details-marker{display:none}',
 '.nh-fold>summary:focus-visible{outline:2px solid #14141A;outline-offset:2px;border-radius:20px}',
 '.nh-fold>summary .t{flex:1;min-width:0;display:block}.nh-fold>summary .t b{display:block;font-size:15px;font-weight:600}.nh-fold>summary .t small{display:block;font-size:12.5px;color:#62626E}',
 '.nh-bg{flex:none;font-size:12px;font-weight:600;padding:5px 10px;border-radius:999px;background:#F6F5FA;color:#62626E;white-space:nowrap}',
 '.nh-bg:empty{display:none}.nh-bg.am{background:#FCE9C8;color:#6B4300}.nh-bg.ok{background:#DDF3E8;color:#145440}',
 '.nh-fold>summary::after{content:"";flex:none;width:8px;height:8px;margin:0 4px 4px 0;border:solid #14141A;border-width:0 2px 2px 0;transform:rotate(45deg)}',
 '.nh-fold[open]>summary::after{transform:rotate(225deg);margin-bottom:-4px}',
 '.nh-fb{padding:0 14px 14px;min-width:0}',
 '.nh-fb>.card,.nh-fb>#nuMan.card{margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}',
 '.nh-fb>.card>h2{display:none}',
 '.nh-fb>#nuMan.card{margin-top:12px!important;padding-top:6px!important;border-top:1px solid #E9E7F1!important}',
 '.nh-fb .alert,.nh-fb .note{font-size:12.5px;line-height:1.45}',
 '.nh-fold:not([data-x]) .hint{font-size:12px}',
 ':host([data-nv="hoy"]:not([data-help="1"])) .nh-fb .hint{display:none}',
 '.nh-fb .btns button,.nh-fb .seg button,.nh-fb .tog{min-height:44px}',
 '.nh-fb input[type=text],.nh-fb input[type=date],.nh-fb select{min-height:44px}',
 '.nh-fb #intraRow{align-items:end}',
 '.nh-intra{margin:8px 0 0;font-size:12.5px;line-height:1.45;padding:10px 12px;border-radius:14px;background:#FCE9C8;color:#6B4300}',
 /* Edición manual: los tres estados de cada comida, con su nombre */
 '#nuMan .mr{grid-template-columns:repeat(3,minmax(0,1fr))!important}',
 '#nuMan .mh{grid-template-columns:repeat(3,minmax(0,1fr))!important}#nuMan .mh span:last-child{display:none}',
 '#nuMan .lk{grid-column:1/-1;display:flex!important;flex-direction:row!important;align-items:center;justify-content:center;gap:8px;width:100%!important;height:44px;font-size:0;border:1px solid #D9D7E3;background:#fff;color:#14141A}',
 '#nuMan .lk>*{display:none}','#nuMan .lk::before,#nuMan .lk::after{position:static!important;inset:auto!important;transform:none!important}','#nuMan .lk::before{font-size:14px;line-height:1}#nuMan .lk::after{font-size:13px;font-weight:600;line-height:1}',
 '#nuMan .lk[data-st="free"]::before{content:"\\25CB"}#nuMan .lk[data-st="free"]::after{content:"Abierta"}',
 '#nuMan .lk[data-st="done"]{background:#1F7A5C;border-color:#1F7A5C;color:#fff}#nuMan .lk[data-st="done"]::before{content:"\\2714\\FE0E"}#nuMan .lk[data-st="done"]::after{content:"Tomada"}',
 '#nuMan .lk[data-st="pin"]{background:#E7E4F2;border-color:#E7E4F2}#nuMan .lk[data-st="pin"]::before{content:"";width:16px;height:16px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%271.8%27%3E%3Cpath d=%27M3.5 7.5h9V14h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%271.8%27%3E%3Cpath d=%27M3.5 7.5h9V14h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5%27/%3E%3C/svg%3E") center/contain no-repeat}#nuMan .lk[data-st="pin"]::after{content:"Bloqueada"}',
 '#nuMan .fix{display:none!important}'
].join('\n');
const st=document.createElement('style');st.id='nhCss';st.textContent=CSS;sr.appendChild(st);

/* semana: tira y flechas en una sola tarjeta */
const days=q('days'),wnav=sr.querySelector('.wnav');
if(wnav){const wk=document.createElement('div');wk.className='nh-wk';days.parentNode.insertBefore(wk,days);wk.appendChild(days);wk.appendChild(wnav);
 wnav.querySelector('#wprev').setAttribute('aria-label','Semana anterior');wnav.querySelector('#wnext').setAttribute('aria-label','Semana siguiente')}

/* plegables */
const par=q('sa').parentNode;
function fold(id,t,sub){const d=document.createElement('details');d.className='nh-fold';d.id=id;
 d.innerHTML='<summary><span class="t"><b>'+t+'</b><small>'+sub+'</small></span><span class="nh-bg"></span></summary><div class="nh-fb"></div>';par.appendChild(d);return d.lastChild}
const fPlan=fold('nhPlan','Plan del día','Reparto, motivo y resultado'),fAj=fold('nhAj','Ajustes del día','kJ, déficit, horas, intra y suspender'),
 fSem=fold('nhSem','Semana','Déficit plan, real, gasto e ingesta'),fNot=fold('nhNot','Notas','Sensaciones, saciedad');
const mvId=(id,to)=>{const n=q(id);if(n)to.appendChild(n)};
['autoInfo','intraBox','autoWarn','s4','fcheck','mismatch'].forEach(id=>mvId(id,fPlan));
const ir=q('intraRow'),irHint=ir&&ir.nextElementSibling&&ir.nextElementSibling.classList.contains('hint')?ir.nextElementSibling:null;
mvId('s3',fAj);mvId('intraRow',fAj);if(irHint)fAj.appendChild(irHint);mvId('hrBox',fAj);mvId('nuHelp',fAj);mvId('nuMan',fAj);
mvId('s5',fSem);
const intraNote=document.createElement('p');intraNote.className='nh-intra';intraNote.hidden=true;
q('wsum').parentNode.parentNode.insertBefore(intraNote,q('wsum').parentNode.nextSibling);
const slotN=document.createElement('slot');slotN.name='nv-notas';fNot.appendChild(slotN);
const cn=$('cnotas');if(cn){if(cn.parentNode!==host)host.appendChild(cn);cn.setAttribute('slot','nv-notas')}
/* «Plan del día y ajustes» queda siempre abierto: ahora lo pliega cada tarjeta */
const tg=q('nuTg');if(tg.getAttribute('aria-expanded')!=='true')tg.click();

/* ---------- cabecera del día ---------- */
function modelo(){
 const k=S().date,nd=AFFDIA.nutDay(k),td=today();
 const M={k,nd,past:k<td,fut:k>td,hoy:k===td};
 if(!nd||!nd.meals||!nd.meals.length)return M;
 const sum=f=>nd.meals.reduce((a,m)=>{const x=f(m);if(x){a.ch+=x.ch;a.p+=x.p;a.g+=x.g;a.k+=kc(x)}return a},{ch:0,p:0,g:0,k:0});
 M.T=sum(m=>m);M.X=sum(m=>m.real);M.B=sum(m=>m.base||m);
 M.allClosed=nd.meals.every(m=>cerrada(m.id));
 return M}

/* v253 · día sin déficit (mantenimiento o final automático) */
const sinDef=k=>{const p=S().plan[k],f=p&&p.auto&&p.eng&&p.eng.fin;return f||''};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
function heroHtml(M){
 const nd=M.nd,T=M.T,X=M.X;
 let label,big,rt,rs,yellow=false,mm,note='',bar=true;
 const rem=()=>['ch','p','g'].map(c=>{const d=Math.round(T[c]-X[c]);return(d<0?'+':'')+nf(d)+' g'});
 const reg=()=>['ch','p','g'].map(c=>nf(X[c])+' g');
 if(M.fut){label=dayName(M.k)+' · previsto';big=T.k;rt=nf(nd.susp?0:nd.kjP);rs='kJ previstos';mm=['ch','p','g'].map(c=>nf(T[c])+' g');bar=false}
 else if(M.past){label=dayName(M.k)+' · registraste';big=X.k;rt=nf(T.k);rs='kcal del plan';mm=reg();note='Registrado ese día'}
 else if(M.allClosed){label='Día cerrado';big=X.k;rt=nd.meals.length+' de '+nd.meals.length;rs='comidas cerradas';mm=reg();note='Registrado hoy'}
 else if(Math.round(X.k)>Math.round(T.k)){label='Te has pasado';big=X.k-T.k;yellow=true;rt=nf(X.k);rs='de '+nf(T.k)+' registradas';mm=['ch','p','g'].map(c=>{const d=Math.round(X[c]-T[c]);return(d>0?'+':d<0?'−':'')+nf(d)+' g'});note='Sobre el objetivo'}
 else{label='Te quedan';big=T.k-X.k;rt=nf(X.k);rs='de '+nf(T.k)+' registradas';mm=rem()}
 if(!note&&!sesiones(M.k).length)note='Sin entreno';
 const sd=sinDef(M.k);if(sd)note=(note?note+' · ':'')+(/^mantenimiento/.test(sd)?cap(sd):'Mantenimiento');
 const pc=T.k>0?Math.max(0,Math.min(100,X.k/T.k*100)):0,n=avisos(M).length;
 return'<div class="nh-hero"><div class="h1"><div><span>'+esc(label)+'</span><b class="big'+(yellow?' y':'')+'">'+nf(big)+' kcal</b></div><div class="r"><b>'+rt+'</b><span>'+rs+'</span></div></div>'+
  (bar?'<div class="nh-bar" role="img" aria-label="Registrado el '+Math.round(pc)+' % del objetivo"><i style="width:'+pc.toFixed(1)+'%"'+(yellow?' class="y"':'')+'></i></div>':'')+
  '<div class="h2">'+(note?'<p>'+esc(note)+'</p>':'')+'<div class="m">'+['hidratos','proteína','grasa'].map((t,i)=>'<div><b>'+mm[i]+'</b><span><i class="c'+i+'"></i>'+t+'</span></div>').join('')+'</div>'+
  '<button type="button" class="nh-why" data-nh="why" aria-expanded="'+WHY+'"><u>¿Por qué estas cifras?</u>'+(n?'<em>'+n+(n===1?' aviso':' avisos')+'</em>':'')+'</button></div></div>'}

/* ---------- ¿Por qué estas cifras? ---------- */
let WHY=false,EDIT='',whyK=''; /* EDIT: '' | 'dH' | 'kjR' */
const vac=v=>String(v==null?'':v).trim()==='';
const num=v=>{const x=parseFloat(String(v==null?'':v).trim().replace(',','.'));return isFinite(x)?x:0};
const prm=(k,d)=>{const p=S().par,v=p&&p[k];return v==null||v===''||!isFinite(+v)?d:+v};
/* kJ reales puestos por la web (Inicio, Mi día o el guardado automático) y no a mano */
const kjAuto=k=>{try{const D=JSON.parse(localStorage.getItem('aff-dia-v1')||'{}');return!!(D.auto&&String(D.auto[k])===String(S().kjR).trim())}catch(e){return false}};
const conPot=k=>{const A=salidas(k);return A.length>0&&A.every(a=>+a.pm>0&&+a.s>0)};
const sinPot=k=>salidas(k).length>0&&!conPot(k);
const TIPO={descanso:'Día de descanso',suave:'Día suave',moderado:'Día moderado',intenso:'Día intenso',fondo:'Día de fondo'};
const limpia=t=>t.replace(/\s*\(apartado 6\)/g,' (Ajustes)').replace(/del apartado 6/g,'de Ajustes').replace(/«Regenerar día»/g,'«Volver al automático»');
function avisos(M){
 const out=[],arriba=(!M.allClosed&&!M.past&&!M.fut)?calcWarns().map(w=>w.t):[];
 ['autoWarn','warns','mismatch','fcheck'].forEach(id=>[].forEach.call(q(id).querySelectorAll('.alert'),e=>{const t=txt(e);if(t&&!/^(Sin déficit|Déficit terminado): /.test(t)&&arriba.indexOf(t)<0&&out.indexOf(t)<0&&id!=='mismatch')out.push(t)}));
 return out.map(limpia)}
/* algo del día cambiado a mano (se deshace con «Volver al automático») */
function tocado(M){
 const s=S(),k=M.k,p=s.plan[k];if(!p)return false;
 return!p.auto||!!(s.man&&s.man[k])||!!(s.ov&&s.ov[k]&&['kj','def','intra','hm'].some(c=>s.ov[k][c]!=null))||!vac(s.dH)||(!vac(s.kjR)&&!kjAuto(k)&&conPot(k))||['des','com','mer','cen','sna'].some(bloqueada)}
function whyHtml(M){
 if(!WHY)return'';
 const s=S(),k=M.k,p=s.plan[k]||{},e=p.eng||{},base=+s.base||0,susp=!!s.susp,kP=+s.kjP||0,kR=susp?0:vac(s.kjR)?kP:num(s.kjR),fz=p.auto?+p.fzKcal||0:0,
  dP=+s.dP||0,dH=vac(s.dH)?dP:num(s.dH),T=Math.round(M.T.k),man=!p.auto||!!(s.man&&s.man[k]),real=!susp&&!vac(s.kjR),dKj=kR-kP;
 const row=(t,sub,v,btn)=>'<div class="nh-wr"><div class="t"><span>'+t+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div><b>'+v+'</b>'+(btn||'')+'</div>';
 const pill=(id,t)=>EDIT===id?'':'<button type="button" class="nh-pill" data-nh="ed" data-e="'+id+'">'+t+'</button>';
 const ed=(id,lbl,ph,v)=>EDIT!==id?'':'<div class="nh-ed"><label>'+lbl+'<input type="text" inputmode="numeric" maxlength="5" id="nhEd" data-e="'+id+'" placeholder="'+ph+'" value="'+esc(v)+'"></label><button type="button" class="nh-btn p" data-nh="sv">Guardar</button><button type="button" class="nh-btn s" data-nh="ce">Cancelar</button></div>';
 const ses=sesiones(k),bic=ses.filter(o=>o.ty==='bici'),hay=bic.length>0||kP>0||kR>0;
 /* los kJ solo se piden cuando la web no puede saberlos: salida sin potencia, o sesión que ya debería estar hecha y no ha llegado */
 const hoyMin=(d=>d.getHours()*60+d.getMinutes())(new Date()),toca=M.past||(M.hoy&&bic.some(o=>!o.h||mins(o.h)+o.s/60<=hoyMin));
 const editKj=!M.fut&&!susp&&hay&&!conPot(k)&&(toca||sinPot(k)||real)||(real&&!kjAuto(k)&&!M.fut);
 let h='<div class="nh-card nh-wy" id="nhWhy"><b class="nh-wt">Objetivo '+(M.hoy?'de hoy':'del día')+'</b>'+row('Base sin entreno','',nf(base));
 h+=row('Entreno',susp?'No lo haces':!hay?'Sin bici':real?'previsto '+nf(kP)+' → real '+nf(kR)+' kJ'+(kjAuto(k)?'':' (escritos por ti)'):nf(kP)+' kJ previstos','+ '+nf(kR),editKj?pill('kjR',real?'Cambiar':'Escribir kJ'):'');
 h+=ed('kjR','kJ reales de la salida',String(Math.round(kP)),vac(s.kjR)?'':String(s.kjR));
 if(fz)h+=row('Fuerza','Estimación','+ '+nf(fz));
 h+=row(dH<0?'Superávit':'Déficit',vac(s.dH)?(sinDef(k)?esc(/^mantenimiento/.test(sinDef(k))?cap(sinDef(k)):'Terminado: '+sinDef(k)):TIPO[e.tipo]||''):'Cambiado por ti; el previsto era '+(dP<0?'+':'')+nf(dP),(dH<0?'+ ':'− ')+nf(dH),M.past?'':pill('dH','Cambiar'));
 h+=ed('dH','Déficit de hoy (kcal)',String(Math.round(dP)),vac(s.dH)?'':String(s.dH));
 /* lo que separa la cuenta simple del objetivo: el motivo, sin repetir el cálculo del motor */
 const aj=T-Math.round(base+kR+fz-dH);
 if(Math.abs(aj)>15){const w=[],prot=dP<=prm('protDef',150),rep=prot?prm('repoProt',100):prm('repoDef',50);
  if(man)w.push('Pauta que no es automática');
  if(!susp&&dKj&&Math.abs(dKj)<=(+s.thr||0))w.push('Diferencia de kJ pequeña: no se ajusta');
  else if(!susp&&dKj&&rep<100)w.push('De la diferencia de kJ se ajusta el '+rep+' %');
  if(M.nd.meals.some(m=>cerrada(m.id)&&m.real))w.push('Comidas ya cerradas');
  const red=Math.abs(aj)<=60&&!w.some(t=>/^(Pauta|Dif|De la)/.test(t)); /* cada comida se redondea a gramos (o a 5 g) */
  h+=row(red?'Redondeo':'Ajuste',red?'Gramos de cada comida':w.join('. ')||'Límites del reparto',(aj>0?'+ ':'− ')+nf(aj))}
 h+='<div class="nh-wr tt"><div class="t"><span>Objetivo</span>'+(aj&&Math.abs(aj)<=15?'<small>Redondeado a gramos</small>':'')+'</div><b>'+nf(T)+' kcal</b></div>';
 const mas=[].map.call(q('autoInfo').querySelectorAll('.chip'),txt).filter(t=>/^(Víspera|Intra|Cena|Prueba|Cerca de una prueba|Superávit)/.test(t));
 if(mas.length&&!susp)h+='<p class="nh-note">'+mas.map(esc).join(' · ')+'</p>';
 const A=avisos(M);if(A.length)h+='<div class="nh-av">'+A.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
 if(tocado(M))h+='<button type="button" class="nh-btn s" data-nh="auto">Volver al automático</button>';
 return h+'</div>'}

/* ---------- sesión del día ---------- */
function sesHtml(M){
 const k=M.k,nd=M.nd,ses=sesiones(k),A=salidas(k),bic=ses.filter(o=>o.ty==='bici');
 /* v284: la fuerza también tiene «No lo hago»; lo cancelado en el Planificador llega ya marcado */
 const ov=(S().ov||{})[k]||{},pl=ov.pl||{},p0=S().plan[k],auto=!!(p0&&p0.auto&&!(S().man&&S().man[k]));
 const fzH=(cal().act||[]).some(a=>a&&a.d===k&&tyOf(a)==='fuerza'),fzNo=!!ov.fzNo&&!fzH;
 const bt=(a,t)=>'<button type="button" class="nh-btn s" data-nh="'+a+'">'+t+'</button>';
 const filaF=o=>{const kc=+((p0||{}).fzKcal)||0;
  return'<div class="nh-sr"><div class="t"><b>'+esc(o.n||'Fuerza')+'</b><small>'+esc(fzNo?(pl.f===1?'Cancelada en el Planificador: no cuenta':M.past?'No la hiciste: no cuenta':'No la haces: no cuenta'):[o.h,o.s>0?dur(o.s):'',kc?nf(kc)+' kcal':''].filter(Boolean).join(' · '))+'</small></div>'
   +(fzH?'<span class="nh-badge ok">Hecha</span>':!auto?'':fzNo?bt('fzsi','Deshacer'):bt('fzno',M.past?'No lo hice':'No lo hago'))+'</div>'};
 const fuer=ses.filter(o=>o.ty!=='bici'),cardF=fuer.length?'<div class="nh-card nh-ses">'+fuer.map(filaF).join('')+'</div>':'';
 if(nd.susp)return(A.length?banner('am','Hay una salida registrada','El día está marcado como «No lo hago» y esa salida no cuenta.','susp','Contar la salida')
  :banner('am',M.hoy?'Hoy no haces la bici':'Ese día no '+(M.past?'hiciste':'haces')+' la bici',(pl.b===1?'Sesión de bici cancelada en el Planificador. Nutrición no cuenta la salida ni el intra.':'Nutrición no cuenta la salida ni el intra. El Planificador e Intervals no cambian.'),'susp','Deshacer'))+cardF;
 if(!ses.length)return'';
 const s=S(),hecho=A.length>0,kj=vac(s.kjR)?+s.kjP||0:num(s.kjR),kt=kj>0?nf(kj)+(hecho&&!vac(s.kjR)?' kJ reales':' kJ previstos'):'',fz=+((s.plan[k]||{}).fzKcal)||0;
 const puede=!hecho&&bic.some(o=>o.pl)&&(+s.kjP||0)>0;
 return'<div class="nh-card nh-ses">'+ses.map((o,i)=>{if(o.ty!=='bici')return filaF(o);const b=true,x=o.pa||null,sx=b&&x&&+x.s>0?+x.s:o.s;
   const d=[o.h,sx>0?dur(sx):'',b?(bic.length===1?kt:''):(fz?nf(fz)+' kcal':'')].filter(Boolean).join(' · ');
   return'<div class="nh-sr"><div class="t"><b>'+esc(o.n||(b?'Bici':'Fuerza'))+'</b><small>'+esc(d)+'</small></div>'+(b&&x?'<span class="nh-badge ok">Hecha</span>':puede&&o===bic[0]&&bic.length===1?'<button type="button" class="nh-btn s" data-nh="susp">'+(M.past?'No lo hice':'No lo hago')+'</button>':'')+'</div>'}).join('')+
  (bic.length>1&&(kt||puede)?'<div class="nh-sr"><div class="t"><small>En total, '+kt+'</small></div>'+(puede?'<button type="button" class="nh-btn s" data-nh="susp">'+(M.past?'No las hice':'No las hago')+'</button>':'')+'</div>':'')+
  (sinPot(k)&&vac(s.kjR)?'<div class="nh-sp"><p>La salida no trae potencia: se usan los kJ previstos.</p><button type="button" class="nh-btn s" data-nh="kj">Escribir kJ</button></div>':'')+'</div>'}

const txt=e=>e.textContent.replace(/\s+/g,' ').trim();
const calcWarns=()=>[].slice.call(q('warns').querySelectorAll('.alert,.note')).map(e=>({t:txt(e),a:e.classList.contains('alert')})).filter(w=>/^Se asumen|^No (hay comidas ajustables|se pueden repartir)|\((posterior|previa) al entreno\)/.test(w.t));
function banner(cls,t,p,act,lbl){return'<div class="nh-bn '+cls+'">'+(t?'<b>'+esc(t)+'</b>':'')+(p?'<p>'+esc(p)+'</p>':'')+(act?'<button type="button" class="nh-btn s" data-nh="'+act+'">'+lbl+'</button>':'')+'</div>'}
const esManual=()=>/Editada a mano/i.test(q('autoInfo').textContent||'');
function topHtml(M){
 let h='';
 if(!M.nd||!M.T)return h;
 if(esManual())h+=banner('nu','Pauta editada a mano','El motor no la toca.','regen','Volver al automático');
 h+=heroHtml(M)+whyHtml(M)+sesHtml(M);
 const mm=q('mismatch').querySelector('.alert');if(mm)h+=banner('am','Las comidas no suman los totales',txt(mm));
 /* con todo cerrado ya no hay nada que hacer: los avisos quedan en «¿Por qué estas cifras?» */
 if(!M.allClosed&&!M.past&&!M.fut)calcWarns().forEach(w=>{
  const i=w.t.indexOf(': ');
  h+=/^Se asumen/.test(w.t)&&i>0?banner('am',w.t.slice(0,i),w.t.slice(i+2).replace(/^./,c=>c.toUpperCase())):banner('am','',w.t)});
 return h}

/* ---------- digestión ---------- */
let digK='',digOpen=false,digUser=null,digSig='';
const NIV=['Sin','Leves','Medias','Fuertes'];
function digHtml(M){
 const k=M.k;if(M.fut||!M.nd)return'';
 const A=salidas(k),D=(S().dig&&S().dig[k])||[],ses=sesiones(k);
 const tiene=a=>a&&(a.d!=null||a.p||a.u);
 if(digK!==k){digK=k;digUser=null;digOpen=A.length>0&&A.some((x,i)=>!(D[i]&&D[i].d!=null))}
 else if(!digOpen&&digUser===null&&A.length&&A.some((x,i)=>!(D[i]&&D[i].d!=null)))digOpen=true;
 const open=A.length>0&&(digUser===null?digOpen:digUser);
 const notas=D.map((a,i)=>({a,i})).filter(o=>tiene(o.a));
 if(!A.length){
  if(!notas.length)return''; /* v251: solo sale tras una salida (o si ya había nota) */
  const sub='Nota guardada';
  return'<div class="nh-card nh-dg closed"><div class="nh-dh"><div class="t"><b>Digestión</b><small>'+sub+'</small></div></div>'+
   notas.map(o=>'<p class="nh-note">Nota guardada: '+(o.a.d!=null?NIV[o.a.d]||o.a.d:'sin nivel')+(o.a.u?' · última comida '+esc(o.a.u):'')+(o.a.p?' · paré o reduje':'')+'</p>').join('')+'</div>'}
 const todas=A.every((x,i)=>D[i]&&D[i].d!=null);
 const head='<div class="nh-dh" role="button" tabindex="0" data-nh="dg" aria-expanded="'+open+'"><div class="t"><b>'+(open?'¿Qué tal la digestión?':'Digestión')+'</b>'+(open?'':'<small>'+esc(corto(A[0].n)||'Bici')+(A[0].s>0?', '+dur(+A[0].s):'')+'</small>')+'</div><span class="nh-badge'+(todas?' ok':' am')+'">'+(todas?'Anotada':'Sin nota')+'</span></div>';
 if(!open)return'<div class="nh-card nh-dg closed">'+head+'</div>';
 let pre='';const p=S().plan[k];if(p&&p.comidas)['des','com','mer','cen'].forEach(id=>{const c=p.comidas[id];if(c&&c.rol==='pre'&&c.hora)pre=c.hora});
 return'<div class="nh-card nh-dg">'+head+A.map((x,i)=>{const a=D[i]||{};
  return'<div class="nh-ds"><p>'+esc(corto(x.n)||'Bici')+(x.s>0?', '+dur(+x.s):'')+'. Molestias:</p><div class="nh-lv" role="group" aria-label="Molestias">'+NIV.map((t,j)=>'<button type="button" data-nh="lv" data-i="'+i+'" data-v="'+j+'" aria-pressed="'+(a.d===j)+'"><b>'+j+'</b><span>'+t+'</span></button>').join('')+
   '</div><div class="nh-du"><label>Última comida<input type="text" inputmode="numeric" maxlength="5" data-du="'+i+'" placeholder="'+(pre||'HH:MM')+'" value="'+esc(a.u||'')+'"></label><label class="ck"><input type="checkbox" data-dp="'+i+'"'+(a.p?' checked':'')+'><span>Paré o reduje la ingesta por molestias</span></label></div></div>'}).join('')+
  (todas?'':'<p class="nh-note">Sin esta nota, el escalón de CH por hora no puede subir.</p>')+'</div>'}
/* escribe en el control de siempre del motor, con su mismo evento */
function escribe(id,v){const e=q(id);if(!e)return;if(e.type==='checkbox')e.checked=!!v;else e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));render()}
dig.addEventListener('click',ev=>{const t=ev.target.closest('[data-nh]');if(!t)return;
 if(t.dataset.nh==='dg'){digUser=!(t.getAttribute('aria-expanded')==='true');render()}
 else if(t.dataset.nh==='lv'){digOpen=true;escribe('dg'+t.dataset.i,t.getAttribute('aria-pressed')==='true'?'':t.dataset.v)}});
dig.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('[role="button"]')){ev.preventDefault();ev.target.click()}});
dig.addEventListener('change',ev=>{const t=ev.target;digOpen=true;
 if(t.dataset.du!=null)escribe('du'+t.dataset.du,t.value);else if(t.dataset.dp!=null)escribe('dp'+t.dataset.dp,t.checked)});

/* escribe en un control del motor y lanza su evento */
const pon=(id,v)=>{const e=q(id);if(!e)return;e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};
function alAuto(){
 const s=S(),k=s.date,p=s.plan[k];if(!p)return;
 if(!p.auto||(s.man&&s.man[k])){q('regen').click();return}
 const o=Object.assign({},(s.ov&&s.ov[k])||{}),hm=Object.assign({},o.hm||{});
 /* solo se quita lo cambiado a mano: las comidas cerradas, los kJ de la salida y «No lo hago» se quedan */
 if(o.kj!=null)pon('kjP','');if(o.def!=null)pon('dP','');if(o.intra!=null)pon('intraG','');
 /* ov.hs no se toca: es la hora del Planificador, que la escribe aff-horasesion.js */
 Object.keys(hm).forEach(m=>pon('h_'+m,''));
 if(!vac(S().dH))pon('dH','');
 if(!vac(S().kjR)&&!kjAuto(k)&&conPot(k)){pon('kjR','');try{if(window.AFFINI&&AFFINI.render)AFFINI.render();if(window.AFFUSO)AFFUSO.guardar()}catch(e){}}
 const l=S().lock||{};if(['des','com','mer','cen','sna'].some(m=>l[m])){['des','com','mer','cen','sna'].forEach(m=>{l[m]=0});NUT.refresh()}}
function guardaEd(){
 const e=$('nhEd');if(!e)return;const id=e.dataset.e,raw=e.value.trim(),v=raw.replace(/\s/g,'').replace(/\.(?=\d{3}$)/,'').replace(',','.'),max=id==='dH'?1500:9999;
 if(raw!==''&&(!/^\d+(\.\d+)?$/.test(v)||+v>max)){e.setAttribute('aria-invalid','true');e.focus();return}
 EDIT='';e.blur();pon(id,raw===''?'':String(Math.round(+v)));AFFCOM.render()}
const foco=()=>setTimeout(()=>{const e=$('nhEd');if(e){e.focus();try{e.select()}catch(x){}if(e.scrollIntoView)e.scrollIntoView({block:'center',behavior:'smooth'})}},0);
top.addEventListener('click',ev=>{const t=ev.target.closest('[data-nh]');if(!t)return;const a=t.dataset.nh;
 if(a==='why'){WHY=!WHY;EDIT=''}
 else if(a==='ed'){EDIT=t.dataset.e;foco()}
 else if(a==='kj'){WHY=true;EDIT='kjR';foco()}
 else if(a==='ce')EDIT='';
 else if(a==='sv')guardaEd();
 else if(a==='auto'){EDIT='';alAuto();AFFCOM.render()}
 else if(a==='fzno'||a==='fzsi'){const s=S();NUT.noHago(s.date,{f:a==='fzno'?1:0});AFFCOM.render()}
 else if(a==='susp'||a==='regen'){const b=q(a);if(b)b.click();AFFCOM.render()}
 try{render(true)}catch(e){console.error('AFFNH',e)}
 if(a==='why'){const b=top.querySelector('[data-nh="why"]');if(b)b.focus({preventScroll:true})}});
top.addEventListener('keydown',ev=>{if(ev.target.id!=='nhEd')return;
 if(ev.key==='Enter'){ev.preventDefault();guardaEd();render(true)}else if(ev.key==='Escape'){EDIT='';render(true)}});

/* ---------- avisos, estados y aviso del intra ---------- */
function badge(d,t,c){const e=q(d).querySelector('summary .nh-bg');if(e.textContent!==t)e.textContent=t;const n='nh-bg'+(c?' '+c:'');if(e.className!==n)e.className=n}
function retoca(){
 /* «sesión sin pasos ni IF» es información (sale en días de fuerza), no un aviso */
 [].forEach.call(q('autoWarn').querySelectorAll('.alert'),e=>{if(/sin pasos ni IF/.test(e.textContent))e.className='note'});
 [].forEach.call(sr.querySelectorAll('#meals .lk'),b=>{/* por el estado guardado: aff-ui.js cambia los emojis del botón por iconos */
  const id=b.id.slice(3),x=S(),s=x.lock&&x.lock[id]?'pin':x.hec&&x.hec[id]===1?'done':'free';
  if(b.dataset.st!==s){b.dataset.st=s;b.setAttribute('aria-label',{done:'Tomada',pin:'Bloqueada',free:'Abierta'}[s])}})}
function badges(M){
 const row=sr.querySelector('#week .wr.now');let t='';
 if(row){const c=row.children,plan=c[1]&&c[1].textContent.trim(),real=c[2]&&c[2].textContent.trim();
  if((M.past||M.allClosed)&&real&&real!=='—')t='Real '+real+' kcal';else if(plan&&plan!=='—')t=plan+' kcal'+(M.hoy?' hoy':M.past?' ese día':'')}
 badge('nhSem',t,'')}
/* intra planificado y sin registrar en un día que ya cuenta para el déficit real */
function intra(M){
 const td=today(),k0=new Date(M.k+'T12:00:00'),off=(k0.getDay()+6)%7,out=[];
 for(let i=0;i<7;i++){const d=new Date(k0.getFullYear(),k0.getMonth(),k0.getDate()-off+i,12),k=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
  if(k>td||(k===td&&!salidas(k).length))continue;
  const s=S(),cuenta=k===s.date?window.CMX&&CMX.ing(k)!=null:!!(s.log&&s.log[k]&&s.log[k].k!=null);
  if(!cuenta)continue;
  let nd=null;try{nd=AFFDIA.nutDay(k)}catch(e){}
  const it=nd&&!nd.susp&&nd.meals.find(m=>m.id==='int');
  if(it&&it.ch>0&&!it.real)out.push(dayName(k).toLowerCase())}
 const t=out.length?'Falta registrar el intra ('+out.join(', ')+'): el déficit real sale más alto de lo que fue.':'';
 if(intraNote.textContent!==t)intraNote.textContent=t;intraNote.hidden=!t}

let lastTop=null,tm=0;
function render(force){
 retoca();
 const M=modelo();if(M.k!==whyK){whyK=M.k;WHY=false;EDIT='';force=true}
 const h=topHtml(M),act=document.activeElement;if(h!==lastTop&&(force===true||!(act&&act.id==='nhEd'))){top.innerHTML=h;lastTop=h}
 const g=digHtml(M),ae=document.activeElement;
 if(g!==digSig&&!(ae&&dig.contains(ae)&&ae.matches('input[type="text"]'))){dig.innerHTML=g;digSig=g}
 /* en un día pasado con la nota pendiente, la digestión va antes de las comidas */
 const antes=M.past&&!!dig.querySelector('.nh-dg:not(.closed)');
 if(antes&&dig.nextElementSibling!==panel)host.insertBefore(dig,panel);
 else if(!antes&&panel.nextElementSibling!==dig)host.insertBefore(dig,panel.nextSibling);
 badges(M);intra(M)}
function sched(){clearTimeout(tm);tm=setTimeout(()=>{try{render()}catch(e){console.error('AFFNH',e)}},40)}
const mo=new MutationObserver(sched);
mo.observe(panel,{childList:true});
['autoInfo','warns','autoWarn','week','wsum','digRows','days','meals','mismatch','fcheck'].forEach(id=>{const e=q(id);if(e)mo.observe(e,{childList:true,subtree:true,characterData:true})});
sr.addEventListener('input',sched);sr.addEventListener('change',sched);sr.addEventListener('click',sched);
if(cn)cn.addEventListener('input',sched);
document.addEventListener('aff-view',sched);document.addEventListener('visibilitychange',sched);
setInterval(()=>{if(!document.hidden)sched()},60000);
if(!document.querySelector('link[href^="aff-nut-hoy.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='aff-nut-hoy.css?v=251';document.head.appendChild(l)}
window.AFFNH={version:'v253',render};
AFFCOM.render();render();
}catch(e){console.error('AFFNH (aff-nut-hoy.js)',e)}})();
