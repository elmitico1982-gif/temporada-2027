/* AFF · aff-ruta90.js (v234) · Ruta a 90 g/h (cola nº 6; maqueta y reglas aprobadas el 27-12-2026).
   Solo lectura: no cambia pautas, plan, escalón ni reglas. La evaluación de cada salida es la de la progresión (NUT.ruta).
   - Nutrición › Avituallamiento: tarjeta plegada junto a «Tu sudoración».
   - Nutrición › Hoy: una línea bajo Digestión en cada salida de más de 2 h 30.
   Ritmo: días con una sola salida de bici de las últimas 8 semanas de la temporada, sin pruebas por etapas
   (esos días se quitan de las salidas y de las semanas). Menos de 4 semanas o ninguna salida del tramo que falta: sin fecha.
   Marcha atrás: quitar sus líneas (js y css) de index.html y sw.js. API: window.AFFR90 */
(function(){try{
if(window.AFFR90)return;
const MAX=90,VENT=56,MIN_D=28,JUSTO=28,MESW=30.44/7;
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MC=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dt=k=>new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10),12);
const add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return iso(d)};
const dif=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const dm=k=>(+k.slice(8,10))+' '+MC[+k.slice(5,7)-1];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=x=>String(Math.round(x*10)/10).replace('.',',');
const hm=min=>{const m=Math.round(min),h=Math.floor(m/60),r=m%60;return h?(h+' h'+(r?' '+p2(r):'')):r+' min'};
const N_=(n,a,b)=>n+' '+(n===1?a:b);
const gramos=(esch,cons,seg)=>Math.ceil(esch*cons/100*seg/3600-1e-6);
const aprox=k=>{const d=+k.slice(8,10);return(d<=10?'Principios':d<=20?'Mediados':'Finales')+' de '+MES[+k.slice(5,7)-1]+' '+k.slice(0,4)};
const api=()=>window.NUT&&NUT.ruta;

/* salidas válidas que faltan hasta 90, por tramo */
function faltan(B){
 let e=B.ec,corto=0,largo=0,primero=true;
 while(e<MAX){const n=Math.max(0,B.N-(primero?Math.min(B.racha,B.N):0));if(e>=B.desde)largo+=n;else corto+=n;e=Math.min(MAX,e+B.paso);primero=false}
 return{corto,largo,total:corto+largo}}

function ritmo(B,hoy){
 const A=api();let ini=add(hoy,1-VENT);if(B.temporada&&B.temporada>ini)ini=B.temporada;
 let dias=0,n1=0,n2=0;
 for(let k=ini;k<=hoy;k=add(k,1)){
  if(A.etapas(k))continue;dias++;
  const s=A.salidas(k);if(s.length!==1)continue; /* dos salidas en un día no pueden sumar (intra por día) */
  if(s[0]>B.d2*60)n1++;if(s[0]>B.dLargo*60)n2++}
 return{dias,sem:dias/7,n1,n2}}

/* próximas salidas previstas que pueden contar, con el escalón que tendrían si las anteriores cumplen */
function proximas(B,hoy){
 const A=api(),out=[];let e=B.ec,r=Math.min(B.racha,B.N);
 if(r>=B.N){e=Math.min(MAX,e+B.paso);r=0}
 for(let i=0;i<42&&out.length<2&&e<MAX;i++){
  const k=add(hoy,i);if(A.etapas(k)||(i===0&&A.salidas(k).length))continue;
  const s=A.previstas(k);if(s.length!==1)continue;
  const min=e>=B.desde?B.dLargo:B.d2;if(!(s[0]>min*60))continue;
  out.push({k,s:s[0],e,g:gramos(e,B.cons,s[0]),sube:e>B.ec});
  if(++r>=B.N){e=Math.min(MAX,e+B.paso);r=0}}
 return out}

function calcula(){
 const A=api();if(!A)return null;
 const B=A.base(),hoy=iso(new Date()),F=faltan(B),R=ritmo(B,hoy);
 const o={B,hoy,F,R,fin:B.ec>=MAX,llega:null,motivo:'',estado:'',fase:B.fase&&B.fase.fecha>=hoy?B.fase:null,desde:B.hold||hoy};
 if(o.fin){o.estado='fin';return o}
 if(!F.total){o.estado='confirmar';return o}
 if(R.dias<MIN_D)o.motivo='Hay menos de 4 semanas de datos de esta temporada.';
 else{const sin=[];if(F.corto&&!R.n1)sin.push(hm(B.d2));if(F.largo&&!R.n2)sin.push(hm(B.dLargo));
  if(sin.length)o.motivo='Ninguna salida de más de '+sin.join(' ni de ')+' en las últimas '+nf(R.sem)+' semanas.'}
 if(o.motivo){o.estado='sin';return o}
 o.w1=F.corto?F.corto*R.sem/R.n1:0;o.w2=F.largo?F.largo*R.sem/R.n2:0;
 o.llega=add(o.desde,Math.ceil((o.w1+o.w2)*7-1e-6));
 if(!o.fase){o.estado='libre';return o}
 o.margen=dif(o.llega,o.fase.ini);
 o.estado=o.margen<=0?'tarde':o.margen<JUSTO?'justo':'bien';
 if(o.estado!=='bien'){
  /* el tramo que más semanas pide es el que frena */
  const largo=o.w2>=o.w1,n=largo?F.largo:F.corto,hay=dif(o.desde,o.fase.ini)/7-(largo?o.w1:o.w2);
  o.freno={min:largo?B.dLargo:B.d2,haces:(largo?R.n2:R.n1)/R.sem*MESW,faltan:hay>0?n/hay*MESW:null}}
 return o}

/* ---------- Avituallamiento ---------- */
const av=document.createElement('div');av.id='r90Av';av.className='avr-fold';
av.innerHTML='<button type="button" class="avr-fh" data-r90="fold" aria-expanded="false"><span><b>Ruta a 90 g/h</b><small></small></span><em></em><svg class="avr-chev" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6L8 10L12 6"/></svg></button><div class="avr-fb" hidden></div>';

function barras(B){
 const ini=Math.min(60,B.ec),seg=[],n=Math.ceil((MAX-ini)/B.paso);
 for(let i=0;i<n;i++){const a=ini+i*B.paso,cls=a<B.desde?'c':'';
  if(a+B.paso<=B.ec)seg.push('<i class="h"></i>');
  else if(a===B.ec&&B.racha>0){const p=Math.round(Math.min(B.racha,B.N)/B.N*100),base=cls?'#C9BFF2':'#E4E2EC';seg.push('<i style="background:linear-gradient(90deg,#14141A '+p+'%,'+base+' '+p+'%)"></i>')}
  else seg.push('<i class="'+cls+'"></i>')}
 const marcas=[ini].concat(B.desde>ini&&B.desde<MAX?[B.desde]:[],[MAX]);
 return'<div class="r90-bar">'+seg.join('')+'</div><div class="r90-esc">'+marcas.map(v=>'<span style="left:'+((v-ini)/(MAX-ini)*100).toFixed(1)+'%">'+v+'</span>').join('')+'</div>'}

function subir(o){
 const B=o.B,nx=Math.min(MAX,B.ec+B.paso),gh=nf(B.ec*B.cons/100);
 let h='<div class="r90-sec"><div class="r90-row"><b>Para subir a '+nx+'</b><b>'+Math.min(B.racha,B.N)+' de '+B.N+'</b></div>'
  +'<small>Salidas de más de '+hm(B.ec>=B.desde?B.dLargo:B.d2)+' · mínimo '+gh+' g/h por hora real</small>';
 if(B.racha>=B.N)h+='<div class="r90-w am">'+(B.hold?'No se propone subir hasta el '+dm(B.hold)+'.':'Confirma la subida en la progresión del escalón.')+'</div>';
 const P=proximas(B,o.hoy);
 h+=P.map(x=>'<div class="r90-row"><span>'+DS[dt(x.k).getDay()]+' '+dm(x.k)+' · '+hm(x.s/60)+(x.sube?'<small>si ya has subido a '+x.e+'</small>':'')+'</span><span>mín. <b>'+x.g+' g</b><small>'+nf(x.e*B.cons/100)+' g/h</small></span></div>').join('');
 if(!P.length)h+='<small>No hay salidas previstas que puedan contar en el calendario cargado.</small>';
 return h+'</div>'}

/* dos cifras de salidas al mes; con dos decimales si con uno se leerían iguales */
const par=(a,b)=>b!=null&&nf(a)===nf(b)?[a,b].map(x=>x.toFixed(2).replace('.',',')):[nf(a),b!=null?nf(b):''];
function llegada(o){
 const B=o.B;
 if(o.estado==='confirmar')return'';
 let h='<div class="r90-sec">';
 if(o.estado==='sin')h+='<small>Llegada estimada</small><div class="r90-date">Sin fecha</div><div class="r90-w">'+o.motivo+' '+(o.F.total===1?'Falta':'Faltan')+': '+[o.F.corto?N_(o.F.corto,'salida','salidas')+' de más de '+hm(B.d2):'',o.F.largo?N_(o.F.largo,'salida','salidas')+' de más de '+hm(B.dLargo):''].filter(Boolean).join(' y ')+'.</div>';
 else{
  h+='<small>Llegada estimada, si todas cuentan</small><div class="r90-date">'+aprox(o.llega)+'</div>';
  if(B.hold)h+='<small>Empieza a contar el '+dm(B.hold)+', al acabar la espera por digestión.</small>';
  if(o.fase){
   const ya=o.fase.ini<=o.hoy;
   h+='<div>'+(ya?'La específica empezó el '+dm(o.fase.ini):'Inicio de la específica: '+dm(o.fase.ini))+' · '+esc(o.fase.nombre)+': '+dm(o.fase.fecha)+'</div>';
   const f=o.freno,sem=Math.floor(o.margen/7),m=f?par(f.haces,f.faltan):null;
   if(o.estado==='justo')h+='<div class="r90-w am"><b>Margen justo: '+(sem<1?'menos de 1 semana':N_(sem,'semana','semanas'))+'.</b> Haces '+m[0]+' salidas de más de '+hm(f.min)+' al mes'+(f.faltan!=null?'; con menos de '+m[1]+' no llegas al '+dm(o.fase.ini):'')+'.</div>';
   else if(o.estado==='tarde')h+='<div class="r90-w ro"><b>No llegas antes de la específica ('+dm(o.fase.ini)+').</b>'+(ya?'':' Frena el tramo de más de '+hm(f.min)+': haces '+m[0]+' al mes'+(f.faltan!=null?' y harían falta más de '+m[1]:'')+'.')+'</div>';
  }else h+='<small>Sin objetivo A próximo: no hay comparación.</small>'}
 h+='<small>Ritmo de las últimas '+nf(o.R.sem)+' semanas: '+N_(o.R.n1,'salida','salidas')+' de más de '+hm(B.d2)+', '+o.R.n2+' de ellas de más de '+hm(B.dLargo)+'.</small>';
 return h+'</div>'}

let ultA='';
function avit(){
 const p1=document.getElementById('p1');if(!p1)return;
 const o=calcula();if(!o)return;
 const sud=document.getElementById('sudAv');
 if(sud&&sud.parentNode===p1){if(sud.nextElementSibling!==av)sud.after(av)}else if(av.parentNode!==p1)p1.appendChild(av);
 const B=o.B,F=o.F,falt=o.fin?'completada':F.total?(F.total===1?'falta 1 salida válida':'faltan '+F.total+' salidas válidas'):'falta confirmar la subida';
 const sm=av.querySelector('.avr-fh small'),em=av.querySelector('.avr-fh em'),chip={fin:['ok','Completada'],bien:['ok','En plazo'],justo:['am','Justo'],tarde:['ro','No llega'],sin:['','Sin fecha'],libre:['',o.llega?MC[+o.llega.slice(5,7)-1]+' '+o.llega.slice(0,4):''],confirmar:['am','Confirmar']}[o.estado];
 const t=B.ec+' g/h · '+falt;if(sm.textContent!==t)sm.textContent=t;
 if(em.textContent!==chip[1])em.textContent=chip[1];if(em.className!==chip[0])em.className=chip[0];
 let h='<div class="avr-card">';
 if(o.fin)h+='<div class="r90-date">Ruta completada · 90 g/h</div>';
 else{
  h+='<div class="r90-big"><b>'+B.ec+'</b><span>g/h · escalón actual · '+falt+'</span></div>'+barras(B)
   +'<div class="r90-tr"><span>'+(F.corto?F.corto+' de &gt; '+hm(B.d2):'')+'</span><span>'+(F.largo?F.largo+' de &gt; '+hm(B.dLargo):'')+'</span></div>';
  if(/^Digestión /.test(B.msg))h+='<div class="r90-w am">'+esc(B.msg)+'</div>';
  h+=subir(o)+llegada(o)}
 h+='</div>';
 if(h!==ultA){av.querySelector('.avr-fb').innerHTML=h;ultA=h}}

/* ---------- Nutrición › Hoy ---------- */
const ln=document.createElement('div');ln.id='r90Ln';ln.className='r90-ln';
/* racha tal como quedó tras la salida del día k; rota = una salida posterior la puso a cero */
function rachaEn(k){
 const A=api(),dias=Array.from(new Set(((window.UP&&UP.cal&&UP.cal.act)||[]).map(a=>a&&a.d).filter(d=>d&&d<=iso(new Date())))).sort();
 let r=0,en=0,rota=false;
 for(const d of dias){const q=A.dia(d);if(!q)continue;if(q.st==='ok')r++;else if(q.st==='fail'){r=0;if(d>k)rota=true}if(d===k)en=r}
 return{n:en,rota}}
function linea(k){
 const A=api();if(!A||!k||k>iso(new Date()))return'';
 const B=A.base();if(B.ec>=MAX)return'';
 const s=A.salidas(k),tot=s.reduce((a,x)=>a+x,0);if(!(tot>B.d2*60))return'';
 const q=A.dia(k);if(!q)return'';
 const nx=Math.min(MAX,B.ec+B.paso);let t,d='',cls='',sub=q.why.join(' · ');
 if(q.st==='ok'){const R=rachaEn(k);
  if(R.rota){t='Cumplió';sub='Una salida posterior puso la racha a 0'}
  else{t='Cuenta para '+nx+' g/h';d='✓ '+Math.min(R.n,B.N)+' de '+B.N;cls='ok';sub=R.n>=B.N?'Confirma la subida en la progresión del escalón':''}}
 else if(q.st==='pend'){t='Pendiente';cls='am'}
 else if(q.st==='fail'){t='No cuenta: la racha vuelve a 0';cls='ro'}
 else if(q.st==='neu'){t='No suma ni rompe'}
 else t='No cuenta';
 let num='';
 /* el mínimo es el del escalón vigente: no se enseña en salidas anteriores al último cambio */
 if(q.n===1&&q.s>0&&q.st!=='ant')num='Mínimo '+gramos(B.ec,B.cons,q.s)+' g ('+nf(B.ec*B.cons/100)+' g/h reales)'+(q.chh!=null?' · registrado '+nf(Math.floor(q.chh*10+1e-6)/10)+' g/h':'');
 const may=x=>x?x.charAt(0).toUpperCase()+x.slice(1):'';
 return'<div class="r90-row"><b class="'+cls+'">'+t+'</b>'+(d?'<b class="'+cls+'">'+d+'</b>':'')+'</div>'+(sub?'<small>'+esc(may(sub))+'</small>':'')+(num?'<small>'+num+'</small>':'')}
function hoyLn(){
 const dig=document.getElementById('nhDig');if(!dig)return;
 const A=api(),h=A?linea(A.base().fecha):'';
 if(!h){if(ln.parentNode)ln.remove();return}
 if(ln.innerHTML!==h)ln.innerHTML=h;
 const card=dig.querySelector('.nh-dg'),host=card||dig;
 ln.classList.toggle('r90-solo',!card);
 if(ln.parentNode!==host||host.lastElementChild!==ln)host.appendChild(ln)}

/* ---------- eventos ---------- */
function pintar(){try{hoyLn()}catch(e){console.error('Ruta 90 · hoy',e)}try{avit()}catch(e){console.error('Ruta 90 · avituallamiento',e)}}
let tm=0;const luego=()=>{clearTimeout(tm);tm=setTimeout(pintar,120)};
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-r90="fold"]');
 if(b){const x=av.querySelector('.avr-fb');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden)}luego()});
document.addEventListener('change',luego);
document.addEventListener('aff-view',luego);
document.addEventListener('fz-log',()=>setTimeout(luego,500));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)luego()});
const host=document.getElementById('nutri');
if(host){new MutationObserver(m=>{if(m.some(x=>!ln.contains(x.target)&&x.target!==ln))luego()}).observe(host,{childList:true,subtree:true});
 if(host.shadowRoot){['click','change'].forEach(n=>host.shadowRoot.addEventListener(n,luego));const d=host.shadowRoot.getElementById('days');if(d)new MutationObserver(luego).observe(d,{childList:true,subtree:true,attributes:true})}}
window.AFFR90={version:'v234',calcula,linea,render:pintar};
[300,1500,4000].forEach(t=>setTimeout(pintar,t));
}catch(e){console.error('Ruta 90',e)}})();
