/* AFF · aff-avit-ruta.js (v199) · Avituallamiento, «La ruta» (diseño aprobado el 25-12-2026)
   Solo presentación: los cálculos siguen en aff-core.js (por duración) y aff-avit.js (según el entrenamiento).
   - Recoge el resultado de cada modo sustituyendo AVUI.result y dibuja: perfil de la salida, detalle por hora,
     un único aviso de sodio y «Antes de salir» (mismos data-ck / data-cf / data-cs que aff-core.js).
   - Mueve los mandos existentes (sin recrearlos) a «Ajustes».
   Se carga el último. Para desactivarlo, quitar sus líneas de index.html. */
(function(){try{
if(window.AVRUTA)return;
const $=id=>document.getElementById(id),p1=$('p1'),U=window.AVUI,A=window.AFFAUTO,AF=window.AFA;
if(!p1||!U||!AF||!window.AVMODE||typeof window.chkItems!=='function'||typeof CHK==='undefined')return;
const esc=U.esc,nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:d,useGrouping:'always'}),hm=U.hm,r10=x=>Math.round(x/10)*10;
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const VM={};let SEL=0,SELK='',ALLOPEN=false,W0=0;const OPEN={aj:false,no:false,co:false};

/* ---------- iconos ---------- */
const G={gel:'<path d="M-6,-11H6V-7L8,-4V11H-8V-4L-6,-7Z" fill="#F4B860"/><path d="M-6,-8H6" stroke="#9A6412" stroke-width="1.6"/><path d="M1.5,-3L-3,3H0L-1.5,8L3.5,1.5H.5Z" fill="#6B430A"/>',
gua:'<path d="M-10,-4L0,-9L10,-4V5L0,10L-10,5Z" fill="#F08CA0"/><path d="M-10,-4L0,1L10,-4L0,-9Z" fill="#FBC3CD"/><path d="M0,1V10" stroke="#A83E56" stroke-width="1.4"/>',
bag:'<path d="M-9,-10H9V9Q9,11 7,11H-7Q-9,11 -9,9Z" fill="#B7A6F2"/><path d="M-9,-6H9" stroke="#fff" stroke-width="2"/><path d="M-9,2Q-4,-1 0,2T9,2V9Q9,11 7,11H-7Q-9,11 -9,9Z" fill="#6F58C9"/>',
drop:'<path d="M0,-10C4,-5 7,-1.5 7,3A7,7 0 0 1 -7,3C-7,-1.5 -4,-5 0,-10Z" fill="#8CC9EA" stroke="#17322F" stroke-width="1.5"/>',
pill:'<g transform="rotate(-40)"><rect x="-11" y="-5.5" width="22" height="11" rx="5.5" fill="#fff" stroke="#62626E" stroke-width="1.6"/><path d="M0,-5.5V5.5" stroke="#62626E" stroke-width="1.6"/></g>',
bar:'<rect x="-11" y="-7" width="22" height="14" rx="5" fill="#C9A06B"/><path d="M-4,-7V7M3,-7V7" stroke="#6B430A" stroke-width="1.4"/>'};
const icon=(k,s)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="-13 -13 26 26">'+G[k]+'</svg>';
let uid=0;
const bottle=(fr,w,h)=>{const id='avb'+(++uid),top=h*.2,y=top+(h-2-top)*(1-Math.max(0,Math.min(1,fr)));
 return'<svg aria-hidden="true" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><clipPath id="'+id+'"><rect x="2" y="'+top+'" width="'+(w-4)+'" height="'+(h-2-top)+'" rx="'+w*.2+'"/></clipPath></defs><rect x="'+w*.36+'" y="1" width="'+w*.28+'" height="'+h*.1+'" rx="3" fill="#4A4A55"/><rect x="'+w*.16+'" y="'+h*.09+'" width="'+w*.68+'" height="'+h*.12+'" rx="4" fill="#4A4A55"/><g clip-path="url(#'+id+')"><rect x="0" y="'+top+'" width="'+w+'" height="'+h*.8+'" fill="#E6E3F0"/><rect x="0" y="'+y.toFixed(1)+'" width="'+w+'" height="'+h+'" fill="#5DBE96"/></g></svg>'};
const CHEV='<svg class="avr-chev" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6L8 10L12 6"/></svg>';

/* ---------- estructura: la pauta arriba, los mandos de siempre dentro de «Ajustes» ---------- */
const root=document.createElement('div');root.id='avRuta';
const mk=(k,t,sub)=>{const d=document.createElement('div');d.className='avr-fold';d.dataset.f=k;d.innerHTML='<button type="button" class="avr-fh" data-r="fold" data-k="'+k+'" aria-expanded="false"><span><b>'+t+'</b><small>'+sub+'</small></span><em></em>'+CHEV+'</button><div class="avr-fb" hidden></div>';return d};
const top=document.createElement('div');top.id='avTop';
const aj=mk('aj','Ajustes','Tus dos modos y productos extra'),no=mk('no','Notas y guardadas','Temperatura, notas y pautas'),co=mk('co','Comprobaciones','Máximos, concentración y reparto');
const old=$('chk');if(old)old.remove();
root.append(top,aj,no,co);
p1.insertBefore(root,p1.firstChild);
const ajB=aj.querySelector('.avr-fb');ajB.id='avAj';
ajB.insertAdjacentHTML('afterbegin','<p class="avr-note">Lo que calcules aquí sustituye a la pauta de arriba.</p>');
['avMode','avExtra','avDur','avAuto'].forEach(id=>{const e=$(id);if(e)ajB.appendChild(e)});
const setFold=(k,o)=>{OPEN[k]=o;const f=root.querySelector('.avr-fold[data-f="'+k+'"]');f.querySelector('.avr-fb').hidden=!o;f.querySelector('.avr-fh').setAttribute('aria-expanded',o)};

/* ---------- datos del modo activo ---------- */
U.result=vm=>{VM[vm.auto?'auto':'dur']=vm;later();return''};
const manual=()=>!!(A&&A.manual&&A.manual());
const targets=()=>A?A.targets():[];
function sess(){try{return window.AFFINI?AFFINI.sessions(today()):[]}catch(e){return[]}}
function current(){
 const mode=AVMODE.get();
 if(mode==='dur'){if(!manual())return null;const vm=VM.dur;if(!vm||typeof LASTC==='undefined'||!LASTC)return null;return{mode,vm}}
 const r=AF.res(),vm=VM.auto;if(!r||!vm)return null;return{mode,vm,r}}
function info(c){
 const T=targets(),own=!!(c.r&&A&&A.own&&A.own(c.r)),o={name:'Por duración',pide:'Objetivo '+nf(c.vm.Ctot)+' g',B:null,own,t:null};
 if(c.mode==='auto'){
  o.B=c.r.tl.map(b=>({min:b.min,pct:b.pct}));
  const k=o.B.map(b=>(+(+b.min).toFixed(2))+'|'+b.pct).join(';');
  o.t=T.find(x=>x.k===k)||null;
  const nm=(jget('aa-avit-v1',{})||{}).name;
  o.name=o.t&&o.t.name?o.t.name:AF.ruta&&AF.ruta()?nm||'Ruta de Pacing':nm==='ruta'?'Ruta manual':!nm||nm==='texto'?'Entrenamiento cargado':nm;
  if(own&&o.t)o.pide=(o.t.src==='hoja'?'Objetivo ':'Nutrición pide ')+nf(o.t.g)+' g'}
 return o}

/* ---------- perfil ---------- */
const who=e=>/gel\s*45/i.test(e.p)||/gel\s*30/i.test(e.p)?'gel':/guayaba/i.test(e.p)?'gua':e.pill?'pill':'bar';
const isStart=e=>e.t===0&&/^Salida/.test(e.p),isRef=e=>!!e.ref,isSol=e=>!!(e.sol||e.pill||/^1 ud\./.test(e.q||''));
const bagNo=e=>{const m=/bolsa\s*(\d+)/i.exec(e.p||'');return m?+m[1]:0};
function segments(ev,T){
 const dr=ev.filter(e=>!isStart(e)&&!isRef(e)&&!isSol(e)),cuts=ev.filter(e=>isRef(e)&&e.t>0&&e.t<T).map(e=>({t:e.t,b:bagNo(e)})).sort((a,b)=>a.t-b.t);
 const pts=[{t:0,b:0,first:true}].concat(cuts),S=[];
 pts.forEach((p,i)=>{const a=p.t,b=i+1<pts.length?pts[i+1].t:T;if(b<=a)return;
  const ch=dr.filter(e=>e.t>=a-1e-9&&e.t<b&&e.ch>.5);
  if(p.b)S.push({a,b,l:'Bolsa '+p.b,c:'#B7A6F2'});
  else if(ch.length){const end=Math.min(b,ch[ch.length-1].t+10),later=b-end>10;S.push({a,b:later?end:b,l:p.first?'Bidones con CH':'Bebida con CH',c:'#5DBE96'});if(later)S.push({a:end,b,l:'Agua',c:'#8CC9EA'})}
  else S.push({a,b,l:'Agua',c:'#8CC9EA'})});
 const M=[];S.forEach(s=>{const l=M[M.length-1];if(l&&l.l===s.l)l.b=s.b;else M.push({...s})});return M}
function profile(ev,B,T,W){
 const x0=18,x1=W-20,X=t=>x0+(x1-x0)*t/T,Y=p=>164-Math.max(10,Math.min(120,27.3+(p-66)*1.05));
 const a=SEL*60,b=Math.min(T,a+60);let s='<rect x="'+X(a).toFixed(1)+'" y="12" width="'+Math.max(0,X(b)-X(a)).toFixed(1)+'" height="152" rx="10" fill="#fff" opacity=".1"/>';
 const BL=B&&B.length?B:[{min:T,pct:66}];
 let d='M'+x0+',164',t=0;BL.forEach(q=>{const l=X(t),r=X(t+q.min),g=Math.min(2,(r-l)/3);d+='L'+(l+g).toFixed(1)+','+Y(q.pct).toFixed(1)+'L'+(r-g).toFixed(1)+','+Y(q.pct).toFixed(1);t+=q.min});
 s+='<path d="'+d+'L'+x1+',164Z" fill="#4B8F83" stroke="#4B8F83" stroke-width="4" stroke-linejoin="round"/>';
 const ptop=tm=>{let c=0;for(const q of BL){if(tm>=c&&tm<c+q.min)return Y(q.pct);c+=q.min}return 164};
 const lastX=[-99,-99,-99];
 ev.forEach(e=>{if(isStart(e)||!isSol(e))return;const x=X(e.t);let lv=lastX.findIndex(v=>x-v>=24);if(lv<0)lv=lastX.indexOf(Math.min(...lastX));lastX[lv]=x;const iy=44+lv*36;
  s+='<path d="M'+x.toFixed(1)+','+(iy+12)+'V'+Math.max(iy+12,ptop(e.t)).toFixed(1)+'" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 3"/><g transform="translate('+x.toFixed(1)+','+iy+')">'+G[who(e)]+'</g>'+(e.ch?'<text x="'+x.toFixed(1)+'" y="'+(iy-17)+'" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">'+nf(e.ch)+'</text>':'')});
 segments(ev,T).forEach(g=>{const w=X(g.b)-X(g.a);s+='<rect x="'+X(g.a).toFixed(1)+'" y="164" width="'+Math.max(0,w-2).toFixed(1)+'" height="24" rx="6" fill="'+g.c+'"/>';
  const lab=w>g.l.length*7+6?g.l:/CH/.test(g.l)&&w>24?'CH':/^Bolsa/.test(g.l)&&w>20?'B'+g.l.slice(6):'';
  if(lab)s+='<text x="'+(X(g.a)+w/2).toFixed(1)+'" y="180.5" text-anchor="middle" font-size="12" font-weight="600" fill="#17322F">'+lab+'</text>'});
 ev.forEach(e=>{if(!isRef(e)||e.t>T)return;s+='<g transform="translate('+X(e.t).toFixed(1)+',153)">'+G.drop+'</g>';if(bagNo(e))s+='<g transform="translate('+X(e.t).toFixed(1)+',128) scale(.9)">'+G.bag+'</g>'});
 const H=Math.floor(T/60+1e-9),step=(x1-x0)/(T/60)<34?2:1;for(let h=0;h<=H;h+=step)s+='<text x="'+X(h*60).toFixed(1)+'" y="206" text-anchor="middle" font-size="12" fill="#fff">'+h+' h</text>';
 const kinds=[...new Set(ev.filter(e=>!isStart(e)&&isSol(e)).map(who))],names={gel:'Gel',gua:'Guayaba',pill:'Sales',bar:'Extra'};
 const L=kinds.map(k=>[k,k==='gel'?[...new Set(ev.filter(e=>isSol(e)&&who(e)==='gel').map(e=>e.p))].join(' · '):names[k]]);
 if(ev.some(e=>bagNo(e)))L.push(['bag','Bolsa']);if(ev.some(isRef))L.push(['drop','Rellenar']);
 return'<svg role="img" aria-label="Perfil de la salida con tomas, rellenos y bebida" width="'+W+'" height="214" viewBox="0 0 '+W+' 214">'+s+'</svg><div class="avr-leg">'+L.map(l=>'<span>'+icon(l[0],18)+esc(l[1])+'</span>').join('')+'</div>'}
const dur=m=>{const h=Math.floor(m/60),r=Math.round(m%60);return h?h+' h'+(r?' '+String(r).padStart(2,'0'):''):r+' min'};
function rideCard(c,i){const v=c.vm,W=Math.max(260,W0||Math.min(440,document.documentElement.clientWidth-32));
 return'<div class="avr-ride"><div class="avr-rt"><div><span>'+esc(i.name)+'</span><b>'+dur(v.T)+'</b></div><div><b>'+nf(v.CH)+' g CH</b><span>'+i.pide+'</span></div></div>'+
  profile(v.ev,i.B,v.T,W)+'<div class="avr-st"><div><b>'+nf(v.CH/(v.T/60))+' g/h</b><span>CH por hora</span></div><div><b>'+nf(v.ML/1000,1)+' L</b><span>líquido</span></div><div><b>'+nf(v.NA)+' mg</b><span>sodio</span></div></div></div>'}

/* ---------- detalle por hora ---------- */
function hours(c){const v=c.vm,T=v.T,ev=v.ev,H=Math.max(1,Math.ceil(T/60-1e-9));SEL=Math.min(SEL,H-1);
 const inH=(e,h)=>Math.min(H-1,Math.floor(e.t/60+1e-9))===h;
 let tabs='';for(let h=0;h<H;h++){const g=ev.reduce((a,e)=>a+(inH(e,h)?e.ch||0:0),0);tabs+='<button type="button" data-r="hour" data-h="'+h+'" aria-pressed="'+(h===SEL)+'"><small>'+(H<=3?'Hora ':'H')+(h+1)+'</small><b>'+nf(g)+' g</b></button>'}
 const list=ev.filter(e=>inH(e,SEL)&&!isStart(e)),rows=[],done={};
 const row=(t,ic,title,sub,g)=>'<div class="avr-row"><time>'+hm(t)+'</time><i>'+ic+'</i><div><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(g?'<em>'+g+'</em>':'')+'</div>';
 list.forEach(e=>{
  if(isRef(e)){const b=bagNo(e),rb=c.r&&c.r.bag;rows.push([e.t,0,row(e.t,b?icon('bag',28):icon('drop',26),(b?'Rellena y disuelve la bolsa '+b:'Rellena agua')+(e.km!=null?' · km '+nf(e.km,1)+(e.lug?' · '+esc(e.lug):''):''),e.how?esc(e.q):b&&rb?nf(rb.w,1)+' g de polvo en el bidón':'','')])}
  else if(isSol(e)){const k=who(e);rows.push([e.t,2,row(e.t,icon(k,28),esc(e.p),'1 unidad entera'+(e.na?' · '+nf(e.na)+' mg de sodio':''),e.ch?nf(e.ch)+' g':'')])}
  else{if(done[e.p])return;done[e.p]=1;const g=list.filter(x=>x.p===e.p&&!isRef(x)&&!isSol(x)),ml=x=>Math.round(c.mode==='auto'?parseFloat(x.q):x.ml),mls=[...new Set(g.map(ml))],water=!g.some(x=>x.ch>.5),what=c.mode==='dur'&&e.p.includes(' · ')?e.p.split(' · ').slice(1).join(' · '):'';
   let title,sub;const times=g.map(x=>hm(x.t)).join(' · ');
   if(g.length===1){title='Bebe '+ml(g[0])+' ml'+(water?' de agua':'');sub=''}
   else if(mls.length===1){title='Bebe '+mls[0]+' ml '+(water?'de agua ':'')+'cada '+Math.round((g[g.length-1].t-g[0].t)/(g.length-1))+' min';sub=times}
   else{title='Bebe '+(water?'agua ':'')+'en '+g.length+' tomas';sub=g.map(x=>hm(x.t)+' '+ml(x)+' ml').join(' · ')}
   if(what)sub=(sub?sub+' · ':'')+esc(what);
   const tg=g.reduce((a,x)=>a+(x.ch||0),0);rows.push([e.t,1,row(e.t,bottle(water?.5:.75,17,28),title,sub,tg>.5?nf(tg)+' g':'')])}});
 rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 return'<div class="avr-card"><div class="avr-tabs'+(H>5?' many':'')+'">'+tabs+'</div><div>'+(rows.map(r=>r[2]).join('')||'<p class="avr-note">Sin tomas en esta hora.</p>')+'</div></div>'}

/* ---------- un solo aviso de sodio ---------- */
function sodium(c){const v=c.vm,al=v.al;if(!al)return'';
 const foot=nf(al.sup)+' de '+nf(al.tgt)+' mg. Objetivo estimado, sin test de sudor.'+(al.pt?' Incluye pastillas de sales: '+esc(al.pt)+'.':'');
 if(!al.bad)return'<div class="avr-ok"><b>✓ Sodio cubierto</b><span>'+foot+'</span></div>';
 return'<div class="avr-na"><div><b>Faltan unos '+nf(r10(al.miss))+' mg de sodio</b><span>La pauta se queda corta desde '+hm(al.from)+'. Compénsalo con sales según sus mg.</span></div><div class="avr-hrs'+(al.hrs.length>5?' many':'')+'">'+
  al.hrs.map(h=>'<div'+(h.d>=50?' class="lo"':'')+'><small>H'+h.h+'</small><b>'+(h.d>=50?'−'+nf(r10(h.d)):'✓')+'</b></div>').join('')+'</div><span>'+foot+'</span></div>'}

/* ---------- «Antes de salir» ---------- */
function prepData(c){
 try{if(c&&c.mode==='auto'&&c.r)return{bots:c.r.bots.map(b=>({ch:b.ch,na:b.na,fr:b.ml/b.cap,ml:b.ml})),bag:c.r.bag?{ch:c.r.bag.ch,na:c.r.bag.na,w:c.r.bag.w}:null,bags:null,ev:c.r.ev};
  if(c&&c.mode==='dur'&&typeof pautaData==='function'){const d=pautaData();return{bots:d.bidones.map(b=>({ch:b.ch_g,na:b.sodio_mg,fr:1,ml:b.tamano_ml})),bag:null,bags:d.bolsas,ev:c.vm.ev}}}catch(e){console.error('prep',e)}
 return{bots:[],bag:null,ev:[]}}
const PART=/([\d]+(?:[.,]\d+)?) g (maltodextrina|fructosa|Evolytes[^+()·]*)/g;
function item(line,D,on){
 const i=line.indexOf(': '),head=i>0&&i<48?line.slice(0,i):line,rest=i>0&&i<48?line.slice(i+2):'';
 const parts=[];rest.replace(PART,(a,g,n)=>{parts.push([g.replace('.',','),/^malto/.test(n)?'Maltod.':/^fruc/.test(n)?'Fructosa':'Evolytes']);return a});
 let ic='',title=head,sub=rest,m;
 if((m=/^Bidón (\d+) \((\d+) ml\)/.exec(head))){const b=D.bots[+m[1]-1],agua=/([\d.,]+) ml de agua/.exec(rest);ic=bottle(b?b.fr*.94:.9,26,46);title='Bidón '+m[1]+' · '+(agua?nf(parseFloat(agua[1]))+' ml de agua':m[2]+' ml');sub=b&&parts.length?nf(b.ch,1)+' g CH · '+nf(b.na)+' mg de sodio':rest||''}
 else if((m=/^Bolsa (\d+)/.exec(head))){const n=+m[1],bg=D.bags?D.bags[n-1]:null,w=bg?bg.peso_g:D.bag?D.bag.w:0,ch=bg?null:D.bag&&D.bag.ch,na=D.bag&&D.bag.na,e=D.ev.find(x=>bagNo(x)===n&&x.ref);ic=icon('bag',34);title='Bolsa '+n+(w?' · '+nf(w,1)+' g de polvo':'');sub=(ch?nf(ch,1)+' g CH · '+nf(na)+' mg':'Polvo preparado')+(e?' · disolver en '+hm(e.t):'')}
 else if((m=/^(.*) × (\d+)( .*)?$/.exec(line))){const k=/gel\s*(30|45)/i.test(m[1])?'gel':/guayaba/i.test(m[1])?'gua':/pastillas/.test(line)?'pill':'bar';ic=icon(k,34);title=m[2]+' × '+m[1];sub=/gel\s*30/i.test(m[1])?'30 g CH cada uno, enteros':/gel\s*45/i.test(m[1])?'45 g CH cada uno, enteros':/guayaba/i.test(m[1])?'23 g CH cada una, enteras':m[3]?m[3].trim():'Unidades enteras'}
 else{ic=icon('drop',28)}
 return'<label class="avr-it"><input type="checkbox" data-ck="'+esc(line)+'"'+(on?' checked':'')+'><span class="avr-ck"></span><i>'+ic+'</i><span class="avr-tx"><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+(parts.length?'<span class="avr-pt">'+parts.map(p=>'<span><b>'+p[0]+' g</b><small>'+p[1]+'</small></span>').join('')+'</span>':'')+'</span></label>'}
let CK={all:false,html:''};
function checklist(c,i){
 let D=null;try{D=window.chkItems()}catch(e){console.error('chkItems',e)}
 if(!D){CK={all:false,html:''};return}
 const st=CHK.cur||(CHK.cur={ck:{},t:'',s:'',n:''}),P=prepData(c),L=D.L.filter(t=>!/^(Rellenos de agua|Hacia el min)/.test(t)),n=L.filter(t=>st.ck[t]).length,all=L.length>0&&n===L.length;
 const card='<div class="avr-card avr-chk"><div class="avr-h"><div><b>Antes de salir</b><small>'+esc(i.name)+' · '+dur(c.vm.T)+' · '+nf(c.vm.CH)+' g CH</small></div><em id="chkCnt">'+n+' de '+L.length+'</em></div><div class="avr-list">'+L.map(t=>item(t,P,!!st.ck[t])).join('')+'</div>'+
  '<div class="avr-btns"><button type="button" class="avr-b p" data-cs="save">Guardar</button><button type="button" class="avr-b" data-copy="'+(c.mode==='auto'?'auto':'dur')+'">Copiar pauta</button></div><button type="button" class="avr-b" data-cs="clear">Desmarcar todo</button><button type="button" class="avr-b del" data-r="quitar">Quitar esta pauta</button></div>';
 const done='<div class="avr-done"><button type="button" data-r="all" aria-expanded="'+ALLOPEN+'"><span><b>✓ Antes de salir</b><small>Todo listo · '+n+' de '+L.length+'. Guardar y copiar, dentro.</small></span>'+CHEV+'</button><button type="button" class="avr-b" data-cs="clear">Desmarcar todo</button></div>';
 CK={all,html:!all?card:ALLOPEN?'<button type="button" class="avr-b" data-r="all">Plegar «Antes de salir»</button>'+card:done}}

/* ---------- días sin pauta ---------- */
function empty(){
 const S=sess(),bici=S.filter(s=>s.kind==='bici'),fz=S.find(s=>s.kind!=='bici');let t,b,sub;
 if(targets().length&&A.quitada&&A.quitada()){t='Has quitado la pauta de hoy';b='Puedes recuperar la automática o calcular otra en Ajustes.';sub=targets()[0].name||'Salida de hoy'}
 else if(targets().length){t='Sin pauta cargada';b='Puedes recuperar la automática o calcularla en Ajustes.';sub=targets()[0].name||'Salida de hoy'}
 else if(!bici.length){t='Hoy no hay salida en bici';b='No se genera pauta. Si sales igualmente, calcúlala en Ajustes.';sub=fz?(fz.name||'Fuerza'):'Sin sesión prevista'}
 else if(bici.every(s=>s.done)){t='La salida de hoy ya está hecha';b='No hay más pautas automáticas hoy.';sub=bici[0].name||'Bici'}
 else{const s=bici.find(x=>!x.done);let need=null;try{need=AFFINI.needIntra(s,window.NUT&&NUT.intra?NUT.intra(today()):null)}catch(e){}
  if(need&&!need.need){t='Hoy no lleva intra';b='Nutrición no prevé carbohidratos durante esta salida, así que no se genera pauta.'}else{t='Sin pauta automática';b='Falta la cifra de Nutrición o los pasos de la sesión. Puedes calcularla en Ajustes.'}
  sub=(s.name||'Salida')+(s.s?' · '+dur(s.s/60):'')}
 return'<div class="avr-card avr-empty"><small>'+esc(sub)+'</small><b>'+t+'</b><p>'+b+'</p>'+(targets().length?'<button type="button" class="avr-b p" data-r="back">Volver a la automática</button>':'')+'<button type="button" class="avr-b" data-r="manual">Calcular a mano</button></div>'}

/* ---------- v235 · quitar la pauta cargada ---------- */
/* la ruta enviada desde Pacing cuyo GPX ya no existe */
function sinGpx(){try{const k=AF.ruta&&AF.ruta();return!!k&&!!window.AFFPACE&&!AFFPACE.state().rt[k]}catch(e){return false}}
/* gpx: la llama Pacing al quitar el recorrido. Devuelve 'auto' (vuelve la automática de hoy), 'hoy' (automática quitada por hoy) o 'nada' */
function quitar(gpx){
 const c=current(),own=!gpx&&!!(c&&c.r&&A&&A.own&&A.own(c.r))&&!manual();
 AF.quitar();if(A&&A.olvida)A.olvida();
 if(window.AFFAVP&&AFFAVP.olvida)AFFAVP.olvida();
 if(CHK.cur)CHK.cur.ck={};if(typeof chkS==='function')chkS();
 AVMODE.set('auto');let r='nada';
 if(own){A.setQuitada();r='hoy'}
 else if(A){A.setManual(false);if(targets().length){A.back();r='auto'}}
 if(typeof window.ini==='function')window.ini();
 SEL=0;ALLOPEN=false;setFold('aj',false);later();return r}

/* ---------- avisos propios de la pauta ---------- */
function banners(c,i){
 let h='';const T=targets();
 if(T.length&&(manual()||(c.mode==='auto'&&!i.own)))h+='<div class="avr-am"><b>'+(manual()?'Cambiada a mano':'No es la automática de hoy')+'</b><span>'+(manual()?'Hoy no se sobrescribe. Volver recupera':'Has cargado otra pauta. La de hoy lleva')+' los '+nf(T[0].g)+' g de CH'+(T[0].src==='hoja'?' de la etapa.':' de Nutrición.')+'</span><button type="button" class="avr-b p" data-r="back">Volver a la automática</button></div>';
 if(i.t&&i.t.miss>=1)h+='<div class="avr-am"><b>Faltan '+nf(i.t.miss)+' min en la pauta</b><span>La sesión dura '+nf(i.t.min)+' min y los bloques con potencia suman '+nf(i.t.min-i.t.miss)+'. La pauta solo cubre esos; el resto no tiene intensidad y no se inventa.</span></div>';
 if(c.r&&sinGpx())h+='<div class="avr-am"><b>El GPX de esta pauta ya no está</b><span>Sigue cargada, pero sin tus fuentes. Puedes quitarla.</span><button type="button" class="avr-b p" data-r="quitar">Quitar esta pauta</button></div>';
 else if(c.r&&AF.ruta&&AF.ruta()&&window.AFFHOJA&&!AFFHOJA.ruta(AF.ruta(),c.r.tl))h+='<div class="avr-am"><b>La ruta ha cambiado en Pacing</b><span>Esta pauta ya no coincide con sus tramos. Pulsa otra vez «Enviar a Avituallamiento».</span></div>';
 if(c.r&&window.AFFSUD&&AFFSUD.linea)h+=AFFSUD.linea(c.r); /* v233 */
 (c.vm.warns||[]).forEach(w=>h+='<div class="avr-am"><span>'+w+'</span></div>');
 (c.vm.chips||[]).filter(x=>/u-chip w/.test(x)).forEach(x=>h+='<div class="avr-am">'+x+'</div>');
 return h}
function deviation(c,i){if(c.mode!=='auto')return'';const goal=i.own&&i.t?i.t.g:c.vm.Ctot,d=c.vm.CH-goal;if(Math.abs(d)<15)return'';
 return'<div class="avr-am"><b>'+(d<0?'Faltan ':'Sobran ')+nf(Math.abs(d))+' g de CH</b><span>La pauta lleva '+nf(c.vm.CH)+' g y '+(i.own&&!(i.t&&i.t.src==='hoja')?'Nutrición prevé ':'el objetivo es ')+nf(goal)+' g. Geles y guayaba van enteros.</span></div>'}

/* ---------- dibujo ---------- */
function notes(){const st=CHK.cur||(CHK.cur={ck:{},t:'',s:'',n:''}),sv=CHK.saved||[];
 return'<div class="avr-card"><label class="avr-f"><span>Temperatura prevista</span><input data-cf="t" placeholder="p. ej. 24 °C" value="'+esc(st.t||'')+'"></label><label class="avr-f"><span>Notas</span><input data-cf="n" placeholder="Notas" value="'+esc(st.n||'')+'"></label>'+
  (sv.length?sv.map((x,i)=>'<div class="avr-sv"><b>'+esc(x.n)+'</b> <small>'+esc(x.d)+'</small><p>'+esc(x.i.join('\n')+(x.t?'\nTemperatura: '+x.t:'')+(x.s?'\nSodio: '+x.s:'')+(x.nt?'\nNotas: '+x.nt:''))+'</p><button type="button" class="avr-b" data-cs="del'+i+'">Borrar</button></div>').join(''):'<p class="avr-note">Todavía no has guardado ninguna pauta.</p>')+'</div>'}
let last='';
function draw(){
 const c=current();uid=0;let h='';
 if(!c)h=empty();
 else{const i=info(c),k=c.mode+'|'+c.vm.T+'|'+Math.round(c.vm.CH);if(k!==SELK){SELK=k;SEL=0;ALLOPEN=false}
  checklist(c,i);h=banners(c,i)+(CK.all?'':CK.html)+rideCard(c,i)+deviation(c,i)+hours(c)+sodium(c)+(CK.all?CK.html:'')}
 if(h!==last){const y=window.scrollY;top.innerHTML=h;last=h;window.scrollTo(0,y)}
 const nb=no.querySelector('.avr-fb');if(!nb.contains(document.activeElement))nb.innerHTML=notes();
 no.querySelector('em').textContent=(CHK.saved||[]).length?(CHK.saved.length+(CHK.saved.length===1?' guardada':' guardadas')):'Opcional';
 aj.querySelector('em').textContent=!c?'Sin pauta':targets().length&&!manual()&&c.r&&A.own(c.r)?'Automática':'A mano';
 co.hidden=!c;
 if(c){const v=c.vm,na=v.al&&v.al.bad,bad=v.checks.some(q=>!q.ok&&!q.soft);co.querySelector('em').textContent=bad?'Desviaciones':na?'Sodio corto':'Correctas';co.querySelector('em').className=bad||na?'w':'';
  co.querySelector('.avr-fb').innerHTML='<div class="avr-card">'+v.checks.map(q=>'<div class="avr-ch '+(q.ok?'ok':q.soft?'av':'no')+'"><i>'+(q.ok?'✓':q.soft?'!':'✕')+'</i><span>'+esc(q.t)+'</span></div>').join('')+'</div>'}}
let pend=false;function later(){if(pend)return;pend=true;setTimeout(()=>{pend=false;try{const w=top.clientWidth;if(w)W0=w;draw()}catch(e){console.error('Avituallamiento (ruta)',e)}},0)}
window.chk=later;

root.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;const a=b.dataset.r;
 if(a==='fold')setFold(b.dataset.k,!OPEN[b.dataset.k]);
 else if(a==='hour'){SEL=+b.dataset.h;later()}
 else if(a==='all'){ALLOPEN=!ALLOPEN;later()}
 else if(a==='back'){if(A&&A.back)A.back();setFold('aj',false);later()}
 else if(a==='quitar'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca otra vez para quitarla';return}
  const r=quitar();if(window.affToast)affToast(r==='auto'?'Pauta quitada. Vuelve la automática de hoy.':r==='hoy'?'Pauta quitada por hoy.':'Pauta quitada.');window.scrollTo(0,0)}
 else if(a==='manual'){if(A&&A.setManual)A.setManual(true);setFold('aj',true);later();setTimeout(()=>aj.scrollIntoView({behavior:'smooth',block:'start'}),30)}});
/* «Generar plan» a mano: se cierra Ajustes y se enseña la pauta */
ajB.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('[data-a="go"]'))setTimeout(()=>{if(AF.res()){setFold('aj',false);later();setTimeout(()=>window.scrollTo(0,0),40)}},0);else later()});
ajB.addEventListener('input',later);ajB.addEventListener('change',later);
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#chk [data-ck],#avTop [data-ck]'))later()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-cs],[data-copy],#t1,#t12,.nv-tab,[data-ia]'))setTimeout(later,30)});
/* productos extra: el motor anula la pauta calculada; se vuelve a generar con el mismo criterio */
function regen(){setTimeout(()=>{if(!AF.res()){if(A&&!manual()&&targets().length)A.back();else{const g=ajB.querySelector('[data-a="go"]');if(g&&(jget('aa-avit-v1',{}).B||[]).length&&AVMODE.get()==='auto')g.click()}}later()},30)}
const ex=$('avExtra');if(ex){ex.addEventListener('click',e=>{if(e.target.closest('[data-xa]'))regen()});ex.addEventListener('change',regen)}
/* mismos atributos que antes: el contenedor de la lista es #chk (aff-core.js y aff-avit-ui.js lo usan) */
top.addEventListener('change',()=>later());
if(window.ResizeObserver)new ResizeObserver(()=>{const w=top.clientWidth;if(w&&w!==W0){W0=w;later()}}).observe(top);

window.AVRUTA={version:'v235',draw:later,quitar};
/* primer dibujo con lo que ya haya calculado cada modo */
if(typeof window.render==='function')window.render();
if(AF.res()){const g=ajB.querySelector('[data-a="go"]');if(g)g.click()}
else if(manual()&&AVMODE.get()==='auto'){const g=ajB.querySelector('[data-a="go"]');if(g&&(jget('aa-avit-v1',{}).B||[]).length)g.click()}
later();
}catch(e){console.error('Avituallamiento (aff-avit-ruta.js)',e)}})();
