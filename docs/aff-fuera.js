/* AFF · aff-fuera.js (v218) — «Comida fuera»: registrar una comida aproximada por raciones o con los macros a mano.
   - Se guarda como UN elemento en la comida: {n:'Comida estimada', m:'u', q:1, ch, p, g, est:{v:1, man:0|1, r?:{ración:veces}}}. Sin «fid»:
     no entra en Recientes ni Favoritos. Una sola estimación por comida (AFFCOM.setEst la sustituye).
   - Al corregir: si se escribió a mano se abren los macros; si salió de raciones, las raciones.
   - Guardar no cierra la comida ni reajusta nada: eso lo hace «Cerrar comida» (aff-cerrar.js) y lo calcula aff-nutricion.js.
   - Las cifras de las raciones son estimaciones redondeadas, no mediciones. Kcal = 4·CH + 4·P + 9·G.
   No toca aff-core.js ni el Planificador. Marcha atrás: claude/v218/LEEME_v218.md. API: AFFFUERA {version, open(idComida), close(), raciones} */
(function(){try{
if(window.AFFFUERA||!window.AFFCOM||typeof AFFCOM.setEst!=='function')return;
/* [id, nombre, referencia, CH, P, G] */
const R=[['mag','Carne magra o pescado blanco','1 palma',0,35,5],['gra','Carne grasa, pescado azul o huevos','1 palma o 3 huevos',0,30,20],['arr','Arroz, pasta o patata','1 puño, ya cocido',40,4,1],
 ['leg','Legumbres','1 puño, ya cocidas',25,12,3],['pan','Pan','1 trozo (50 g)',25,4,1],['ver','Verdura o ensalada','1 plato, sin aliño',5,2,0],['ace','Aceite, salsa o frito','1 cucharada',0,0,10],
 ['fru','Fruta','1 pieza',20,1,0],['pos','Postre','1 porción',35,4,12],['ref','Refresco con azúcar','1 lata',35,0,0]];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm=x=>String(x).replace('.',',');
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return n>0&&n<=2000?Math.round(n):0};
const suma=q=>{const s={ch:0,p:0,g:0};R.forEach(r=>{const n=q[r[0]]||0;s.ch+=r[3]*n;s.p+=r[4]*n;s.g+=r[5]*n});return{ch:Math.round(s.ch),p:Math.round(s.p),g:Math.round(s.g)}};
const box=document.createElement('div');box.id='afFuera';box.hidden=true;document.body.appendChild(box);
let E=null; /* {m, k, q, man, v:{ch,p,g}, ask, nuevo} */
const vals=()=>E.man?{ch:num(E.v.ch),p:num(E.v.p),g:num(E.v.g)}:suma(E.q);
const $=s=>box.querySelector(s);

function titulo(mid){let n='Comida',h='';try{const m=AFFDIA.nutDay(E.k).meals.find(x=>x.id===mid);if(m){n=m.n;h=m.hora||''}}catch(e){}return{n,h}}
function pinta(){
 const T=titulo(E.m),sc=$('.fu-sc'),top=sc?sc.scrollTop:0,filas=!(E.man&&!E.nuevo);
 box.innerHTML='<div class="fu-bg" data-f="x"></div><div class="fu-box" role="dialog" aria-modal="true" aria-label="Comida fuera">'+
  '<div class="fu-hd"><div><small>Comida fuera</small><b>'+esc(T.n)+(T.h?' · '+T.h:'')+'</b></div><button type="button" class="fu-b s" data-f="x">Cancelar</button></div>'+
  '<div class="fu-sc">'+(filas?R.map(r=>{const n=E.q[r[0]]||0;return'<div class="fu-r'+(n?' on':'')+'" data-r="'+r[0]+'"><div class="t"><b>'+r[1]+'</b><small>'+r[2]+'</small></div><button type="button" class="fu-st" data-f="-" aria-label="Quitar media ración de '+r[1]+'"'+(n?'':' disabled')+'>−</button><span class="n">'+fm(n)+'</span><button type="button" class="fu-st p" data-f="+" aria-label="Sumar media ración de '+r[1]+'">+</button></div>'}).join(''):'<p class="fu-nt">Esta comida se escribió a mano: corrige sus macros.</p>')+
  '</div><div class="fu-ft"><div class="fu-tot"><div class="fu-l"><span id="fuOr"></span><b id="fuK"></b></div><div class="fu-in">'+
  [['ch','Hidratos (g)'],['p','Proteína (g)'],['g','Grasa (g)']].map(a=>'<label>'+a[1]+'<input data-k="'+a[0]+'" inputmode="decimal" maxlength="5" autocomplete="off"></label>').join('')+'</div>'+
  (filas?'<button type="button" class="fu-lk" data-f="auto" hidden>Volver a la suma de raciones</button>':'<button type="button" class="fu-lk" data-f="rac">Rehacer con raciones</button>')+'</div>'+
  (E.ask?'<div class="fu-ask" role="alert"><b>¿Sin aceite ni grasa?</b><p>Fuera de casa casi siempre hay algo. Has dejado la grasa en 0 g.</p><div><button type="button" class="fu-b s" data-f="ok">Sí, es correcto</button><button type="button" class="fu-b p" data-f="oil">Sumar 1 cucharada</button></div></div>':'<button type="button" class="fu-b p w" data-f="save">Guardar en '+esc(T.n)+'</button>')+'</div></div>';
 cifras(null);$('.fu-sc').scrollTop=top}
/* actualiza las cifras sin rehacer los campos (para no perder el teclado) */
function cifras(salvo){
 const v=vals();
 [].forEach.call(box.querySelectorAll('input[data-k]'),i=>{if(i!==salvo)i.value=E.man?fm(E.v[i.dataset.k]):v[i.dataset.k]});
 $('#fuK').textContent='≈ '+Math.round(v.ch*4+v.p*4+v.g*9)+' kcal';
 $('#fuOr').textContent=E.man?'Escritos a mano':'Suma de raciones';
 const a=$('[data-f="auto"]');if(a)a.hidden=!E.man;
 const s=$('[data-f="save"]');if(s)s.disabled=!(v.ch||v.p||v.g)}
function guarda(){
 const v=vals(),r={};R.forEach(x=>{if(E.q[x[0]])r[x[0]]=E.q[x[0]]});
 if(AFFCOM.day()!==E.k){close();return}
 if(AFFCOM.setEst(E.m,v,E.man?{v:1,man:1}:{v:1,man:0,r:r}))close()}
function open(mid){
 if(!mid||mid==='int')return false;
 const k=AFFCOM.day(),x=AFFCOM.estOf(mid),est=x&&x.est,man=!!(est&&est.man);
 E={m:mid,k:k,q:Object.assign({},est&&est.r||{}),man:man,v:man?{ch:x.ch,p:x.p,g:x.g}:{ch:0,p:0,g:0},ask:false,nuevo:!man};
 box.innerHTML='';box.hidden=false;document.documentElement.classList.add('fu-lock');pinta();return true}
function close(){if(!E)return;E=null;box.hidden=true;box.innerHTML='';document.documentElement.classList.remove('fu-lock')}
box.addEventListener('click',e=>{
 const b=e.target.closest('[data-f]');if(!b||!E)return;const f=b.dataset.f;
 if(f==='x')close();
 else if(f==='+'||f==='-'){const id=b.closest('[data-r]').dataset.r;E.q[id]=Math.max(0,(E.q[id]||0)+(f==='+'?.5:-.5));E.man=false;E.ask=false;pinta()}
 else if(f==='auto'){E.man=false;E.ask=false;pinta()}
 else if(f==='rac'){E.man=false;E.nuevo=true;E.ask=false;E.q={};pinta()}
 else if(f==='save'){const v=vals();if(!(v.ch||v.p||v.g))return;if(!v.g){E.ask=true;pinta()}else guarda()}
 else if(f==='ok')guarda();
 else if(f==='oil'){if(E.man)E.v.g=10;else E.q.ace=(E.q.ace||0)+1;E.ask=false;pinta()}});
box.addEventListener('input',e=>{
 const t=e.target;if(!E||!t.dataset||!t.dataset.k)return;
 if(!E.man){E.v=suma(E.q);E.man=true}
 E.v[t.dataset.k]=t.value;
 if(E.ask){E.ask=false;const p=t.dataset.k;pinta();const n=$('input[data-k="'+p+'"]');n.focus();return}
 cifras(t)});
box.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input'))try{e.target.select()}catch(x){}});
box.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
/* si cambia el día o la pantalla, la hoja se cierra */
document.addEventListener('aff-view',close);
window.AFFFUERA={version:'v218',open,close,raciones:R};
try{AFFCOM.render(true)}catch(e){}
}catch(e){console.error('AFFFUERA (aff-fuera.js)',e)}})();
