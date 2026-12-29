/* AFF · aff-ajustes.js (v253) — Nutrición › Ajustes (M13, entrega 3). Sustituye a la pestaña «Parámetros».
   - Se abre con el botón junto a la campana (solo en Nutrición). A la vista: perder peso o mantenimiento, peso de cálculo, base (con «Gasto real estimado»),
     déficit por tipo de día y, en pantallas aparte, horas habituales, intra, «Motor avanzado» e «Informes y cambios de Claude».
   - No duplica ningún campo ni regla: son los mismos nodos de aff-nutricion.js, cambiados de sitio dentro de su shadow. El mantenimiento es NUT.mant.
   - Motor avanzado: buscador y «Solo modificados» (distintos de NUT.defs()).
   La vista sigue llamándose 'param': los enlaces AFFNAV.go(10,'param') de peso, gasto e ingesta abren la pantalla principal de Ajustes.
   Marcha atrás: claude/v253/LEEME_v253.md. API: AFFAJ {version, abrir(pantalla), render()} */
(function(){try{
if(window.AFFAJ)return;
const $=id=>document.getElementById(id),host=$('nutri'),p10=$('p10');
if(!host||!host.shadowRoot||!p10||!window.NUT||!NUT.mant||!NUT.defs||!window.AFFNAV)return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id),S=()=>NUT._s();
const NEED=['parBox','parMsg','s6','s7','s8','s9','peso','base','wk','pctUp','pctDn','rnd','finDef','usoTop'];
const miss=NEED.filter(i=>!q(i));if(miss.length){console.warn('AFFAJ: falta '+miss.join(', ')+'. Se queda la pantalla de Parámetros.');return}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const p2=n=>String(n).padStart(2,'0'),today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const dl=k=>new Date(k+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'long'});
const toast=t=>{try{if(typeof window.affToast==='function')window.affToast(t)}catch(e){}};
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const fila=k=>{const e=q('parBox').querySelector('[data-k="'+k+'"]')||sr.querySelector('#ajx [data-k="'+k+'"]');return e&&e.closest('.pr,.pf')};

/* ---------- estilos ---------- */
const st=mk('style');st.id='ajCss';st.textContent=[
 '#ajx{display:none;font-size:14.5px;color:var(--ink,#14141A)}:host([data-nv="param"]) #ajx{display:block}',
 ':host([data-nv="param"]) :is(#nuMain,.nu-grp){display:none!important}',
 '#ajx .aj-p{display:none}#ajx .aj-p.on{display:block}',
 '#ajx .aj-c{box-sizing:border-box;margin:0 0 12px;padding:16px;background:#fff;border-radius:24px;box-shadow:0 10px 30px rgba(60,50,100,.08)}',
 '#ajx h3{margin:0 0 6px;font-size:16px;font-weight:600;letter-spacing:0;text-transform:none;color:#14141A}',
 '#ajx .aj-s{margin:6px 0 0;font-size:12.5px;line-height:1.45;color:#62626E}',
 '#ajx .aj-back{min-height:44px;margin:0 0 10px;padding:0 16px 0 12px;border:0;border-radius:99px;background:#fff;color:#14141A;font:inherit;font-size:14px;font-weight:600;cursor:pointer}',
 '#ajx .aj-t{margin:0 4px 12px;font-size:20px;font-weight:600;letter-spacing:-.01em;color:#14141A}',
 '#ajx .aj-seg{display:flex;padding:4px;background:#F3F1F8;border-radius:99px}',
 '#ajx .aj-seg button{flex:1;min-height:44px;border:0;border-radius:99px;background:none;color:#14141A;font:inherit;font-size:14px;font-weight:600;cursor:pointer}',
 '#ajx .aj-seg button[aria-pressed="true"]{background:#14141A;color:#fff}',
 '#ajx .aj-h{display:flex;align-items:center;gap:10px;min-height:50px;margin-top:8px}#ajx .aj-h span{flex:1;min-width:0}#ajx .aj-h small{display:block;font-size:12.5px;color:#62626E}',
 '#ajx .aj-b{min-height:44px;padding:0 16px;border:1px solid #D9D7E3;border-radius:99px;background:#fff;color:#14141A;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}#ajx .aj-b.p{background:#14141A;border-color:#14141A;color:#fff}',
 '#ajx .aj-w{margin-top:10px;padding:12px 14px;border-radius:16px;background:#FCE9C8;color:#6B4300;font-size:13px;line-height:1.45}#ajx .aj-w .aj-b{margin-top:8px}',
 '#ajx .aj-n{display:flex;align-items:center;gap:10px;width:100%;min-height:60px;padding:8px 0;border:0;border-top:1px solid #E9E7F1;background:none;color:#14141A;font:inherit;text-align:left;cursor:pointer}#ajx .aj-n:first-child{border-top:0}',
 '#ajx .aj-n span{flex:1;min-width:0}#ajx .aj-n b{display:block;font-size:15px;font-weight:600}#ajx .aj-n small{display:block;font-size:12.5px;line-height:1.35;color:#62626E}',
 '#ajx .aj-n u{flex:none;width:8px;height:8px;border:solid #14141A;border-width:2px 2px 0 0;transform:rotate(45deg);margin-right:3px}',
 '#ajx button:focus-visible,#ajx summary:focus-visible{outline:2px solid #14141A;outline-offset:2px}',
 /* campos: una fila por ajuste */
 '#ajx .aj-f>:is(label,.meta){display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;margin:0;padding:4px 0;font-size:14.5px;color:#14141A}',
 '#ajx .aj-f>.meta>span:first-child{flex:1;min-width:0}#ajx .aj-f>.meta label{display:flex;flex-direction:row-reverse;align-items:center;gap:8px;margin:0;font-size:12.5px;color:#62626E}',
 '#ajx .aj-f input[type=text]{width:96px;flex:none}',
 '#ajx .pr{grid-template-columns:minmax(0,1fr) 96px 40px;min-height:54px;padding:4px 0;border-top:1px solid #E9E7F1}#ajx .aj-c>.pr:first-of-type,#ajx h3+.pr{border-top:0}',
 '#ajx .pr label span{font-size:14.5px}#ajx .pr label small{font-size:12px;color:#62626E}#ajx .pr em{font-size:12px;color:#62626E}#ajx .pr:has(input[type=date]){grid-template-columns:minmax(0,1fr) 150px}',
 '#ajx :is(input[type=text],input[type=date],input[type=search],select,textarea){box-sizing:border-box;min-height:46px;margin:0;padding:0 12px;border:1px solid #D9D7E3;border-radius:14px;background:#F6F5FA;color:#14141A;font-family:inherit;font-size:16px;font-weight:600}',
 '#ajx :is(.pr,.aj-f) input[type=text]{text-align:right}#ajx textarea{padding:10px 12px;width:100%;font-weight:400;font-size:14px}#ajx input[type=search]{width:100%;font-weight:400}',
 '#ajx .aj-off .pr{opacity:.5}',
 '#ajx .card{margin:0 0 12px!important;padding:16px!important;border:0!important;border-radius:24px!important;background:#fff!important;box-shadow:0 10px 30px rgba(60,50,100,.08)!important;display:block!important}',
 '#ajx .card>h2{display:none}#ajx #usoTop:empty,#ajx #usoAdv>summary{display:none}#ajx #usoAdv .uso-in{padding:0}',
 '#ajx .btns button,#ajx .btns .fb{min-height:46px}#ajx .hint{font-size:12.5px;line-height:1.45}',
 '#ajx .pg>summary{min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0}#ajx .pg>summary::after{float:none;margin-left:auto}#ajx .nu-cnt{order:0}',
 '#ajx .aj-q{display:flex;flex-direction:column;gap:10px}#ajx .aj-m[aria-pressed="true"]{background:#14141A;color:#fff}',
 '#ajx .aj-h input{width:158px!important;flex:none}#ajx .pg:not([open])>summary::after{content:"+"}#ajx .pg[open]>summary::after{content:"\\2212"}#ajx [data-p="horas"] .pr{grid-template-columns:minmax(0,1fr) 96px}#ajx [data-p="horas"] .pr em{display:none}#ajx textarea{margin-top:10px}',
 '#ajx .aj-hide{display:none!important}',
 '#ajx .aj-ini{display:block;font-size:12px;color:#1F7A5C}'
].join('\n');sr.appendChild(st);

/* ---------- estructura ---------- */
const ax=mk('div');ax.id='ajx';q('s6').parentNode.insertBefore(ax,q('s6'));
const P={};['','horas','intra','motor','claude'].forEach(k=>{const d=mk('div','aj-p');d.dataset.p=k;P[k]=d;ax.appendChild(d)});
const T={horas:'Horas habituales',intra:'Intra',motor:'Motor avanzado',claude:'Informe y cambios de Claude'};
P[''].appendChild(mk('button','aj-back','‹ Nutrición')).dataset.aj='salir';
Object.keys(T).forEach(k=>{const b=mk('button','aj-back','‹ Ajustes');b.dataset.aj='ir';b.dataset.v='';P[k].append(b,mk('h2','aj-t',T[k]))});
/* objetivo */
const obj=mk('div','aj-c ajx-own');P[''].appendChild(obj);
/* energía: los mismos campos */
const en=mk('div','aj-c','<h3>Energía</h3>'),ef=mk('div','aj-f');en.appendChild(ef);P[''].appendChild(en);
const mg=q('nuMain')&&q('nuMain').querySelector('.nu-mg')||q('nuMain');
const wrap=id=>{const e=q(id);return id==='peso'?e.closest('.meta')||e.closest('label'):e.closest('.sp')||e.closest('label')};
const wp=wrap('peso'),wb=wrap('base');
ef.append(wp);if(q('pesoAviso'))ef.append(q('pesoAviso'));ef.append(wb);if(q('afGasto'))ef.append(q('afGasto'));
/* déficit */
const df=mk('div','aj-c','<h3>Déficit por tipo de día</h3>');P[''].appendChild(df);
[['dfDesc','Descanso'],['dfSuave','Suave'],['dfMod','Moderado'],['dfInt','Intenso'],['dfFondo','Fondo']].forEach(x=>{const r=fila(x[0]);if(!r)return;const s=r.querySelector('label span');if(s)s.textContent=x[1];df.appendChild(r)});
const dfs=mk('p','aj-s');df.appendChild(dfs);
const nav=mk('div','aj-c');nav.style.padding='4px 16px';P[''].appendChild(nav);
/* horas */
const hc=mk('div','aj-c');P.horas.appendChild(hc);
[['hDes','Desayuno'],['hCom','Comida'],['hMer','Merienda'],['hCen','Cena']].forEach(x=>{const r=fila(x[0]);if(!r)return;const s=r.querySelector('label span');if(s)s.textContent=x[1];const m=r.querySelector('small');if(m)m.remove();hc.appendChild(r)});
hc.appendChild(mk('p','aj-s','La web las mueve si hace falta para dejar bien colocadas la comida previa y la posterior al entreno. Para cambiar un solo día, toca la comida en Hoy.'));
/* intra */
const ic=mk('div','aj-c'),re=fila('esc');if(re)ic.appendChild(re);
P.intra.append(ic,q('s7'));
ic.appendChild(mk('p','aj-s','Por encima de 60 g/h, que lo que tomes combine glucosa (o maltodextrina) y fructosa.'));
/* motor */
const bq=mk('div','aj-c aj-q ajx-own','<input type="search" id="ajQ" placeholder="Buscar un parámetro" aria-label="Buscar un parámetro" autocomplete="off"><button type="button" class="aj-b aj-m" data-aj="mod" aria-pressed="false"></button><p class="aj-s" id="ajN" aria-live="polite" style="margin:0"></p>');
P.motor.append(mk('p','aj-s','Para revisiones. Cada cambio queda registrado con su fecha y la web rehace los días automáticos.'),bq,q('s6'));
P.motor.firstElementChild.nextElementSibling.nextElementSibling.style.margin='0 4px 12px';
const h6=q('s6').querySelector('.hint');if(h6)h6.remove();const h7=q('parBox').querySelector(':scope>.hint');if(h7)h7.remove();
const gen=mk('details','pg','<summary>General</summary>');gen.id='ajGen';q('parBox').insertBefore(gen,q('parBox').firstChild);
['pGkg','chKj'].forEach(k=>{const r=fila(k);if(r)gen.appendChild(r)});
const gf=mk('div','aj-f');gen.appendChild(gf);['wk','pctUp','pctDn','rnd'].forEach(k=>{const w=wrap(k);if(w&&!gf.contains(w)){w.dataset.main=k;gf.appendChild(w)}});
if(q('usoAdv'))q('usoAdv').open=true;
[].forEach.call(q('parBox').querySelectorAll('details.pg'),d=>{const c=d.querySelector(':scope>summary .nu-cnt');if(c)c.remove()});
/* Claude */
const c8=q('s8'),c9=q('s9');c8.insertBefore(mk('h3','','Informe para Claude'),c8.firstChild);c9.insertBefore(mk('h3','','Importar cambios'),c9.firstChild);P.claude.append(c8,c9);
/* v254: el informe solo sale de aquí. Explicación corta y rangos con su nombre */
{const h=c8.querySelectorAll('.hint');if(h[0])h[0].textContent='Elige un rango o escribe las fechas (máximo 70 días). Lleva comidas, déficit, entrenos, intra, digestión, peso y parámetros.';if(h[1])h[1].remove();
 const W={rpW:'Esta semana',rp14:'14 días',rp28:'28 días',rpL:'Desde el último'};Object.keys(W).forEach(i=>{const b=q(i);if(b)b.textContent=W[i]});
 const b=q('rpW');if(b)b.onclick=()=>{const d=new Date(),n=(d.getDay()+6)%7,l=new Date(d.getFullYear(),d.getMonth(),d.getDate()-n);q('rpA').value=l.getFullYear()+'-'+p2(l.getMonth()+1)+'-'+p2(l.getDate());q('rpB').value=today()};
 const g=q('rpGo');if(g)g.textContent='Descargar informe'}

/* ---------- objetivo: perder peso o mantenimiento ---------- */
let pide=false;
function pintaObj(){
 const E=NUT.mant.estado(),man=E.por==='mano',g=(v,t,on)=>'<button type="button" data-aj="'+v+'" aria-pressed="'+on+'">'+t+'</button>';
 let h='<h3>Objetivo</h3><div class="aj-seg" role="group" aria-label="Objetivo de peso">'+g('perder','Perder peso',!E.on)+g('mant','Mantenimiento',E.on)+'</div>';
 if(!E.on)h+='<p class="aj-s">Con el déficit de cada tipo de día'+(E.fin?', hasta el '+dl(E.fin.f)+(E.fin.auto?': después empieza la preparación específica de '+esc(E.fin.nombre):'')+'. Entonces pasa solo a mantenimiento':'')+'.</p>';
 else if(man)h+='<p class="aj-s">Comes lo que gastas: déficit 0 desde hoy'+(E.hasta?' hasta el '+dl(E.hasta)+'. Después vuelve tu déficit':', hasta que lo cambies')+'.</p><label class="aj-h"><span>Volver a perder peso después del<small>Opcional</small></span><input type="date" id="ajH" min="'+today()+'" value="'+E.hasta+'"></label>'+(E.hasta?'<button type="button" class="aj-b" data-aj="sinf">Quitar la fecha</button>':'');
 else h+='<div class="aj-w">'+(E.por==='peso'?'Has llegado al peso fijado: '+esc(E.txt)+'.':'El déficit ha terminado: '+esc(E.txt)+'.')+(pide?'<label class="aj-h"><span>Perder peso hasta el</span><input type="date" id="ajF" min="'+today()+'"></label><button type="button" class="aj-b p" data-aj="hasta">Guardar</button>':'')+'</div>';
 if(ax.contains(sr.activeElement)&&/^aj[HF]$/.test(sr.activeElement.id))return;
 if(obj.dataset.h!==h){obj.innerHTML=h;obj.dataset.h=h}
 df.classList.toggle('aj-off',E.on);
 const t=E.on?'En mantenimiento no se aplican. Se guardan para cuando vuelvas a perder peso.':'En víspera de fondo y con doble sesión, el máximo es '+S().par.dfVisp+' kcal.';if(dfs.textContent!==t)dfs.textContent=t}
function pintaNav(){
 const p=S().par,n=mods().length,it=[['horas',T.horas,[p.hDes,p.hCom,p.hMer,p.hCen].join(' · ')],['intra',T.intra,'Escalón '+p.esc+' g/h · sube de '+p.escStep+' en '+p.escStep],['motor',T.motor,'Resto de parámetros · '+(n?n+(n===1?' modificado':' modificados'):'sin modificar')],['claude',T.claude,'Elegir fechas y descargar, o aplicar cambios']];
 const h=it.map(x=>'<button type="button" class="aj-n" data-aj="ir" data-v="'+x[0]+'"><span><b>'+x[1]+'</b><small>'+esc(x[2])+'</small></span><u></u></button>').join('');
 if(nav.dataset.h!==h){nav.innerHTML=h;nav.dataset.h=h}}

/* ---------- motor avanzado: buscador y modificados ---------- */
let solo=false;const D0=NUT.defs(),MAIN=['peso','base','wk','pctUp','pctDn','rnd'];
const val=k=>MAIN.indexOf(k)>-1?S()[k]:S().par[k];
const dif=k=>k==='peso'||k==='base'?false:k==='rnd'?!!val(k)!==!!D0[k]:String(val(k))!==String(D0[k]);
const mods=()=>Object.keys(D0).filter(dif);
const ver=k=>k==='rnd'?(D0[k]?'sí':'no'):String(D0[k]).replace('.',',');
function filas(){return [].slice.call(q('parBox').querySelectorAll('.pr,.pf,[data-main]')).map(r=>{const e=r.querySelector('[data-k]');return{r,k:e?e.dataset.k:r.dataset.main||''}})}
function filtra(){
 const t=nrm(q('ajQ').value).split(/\s+/).filter(Boolean),act=t.length>0||solo,M=mods();let n=0;
 filas().forEach(x=>{const g=x.r.closest('details.pg'),gt=g?g.querySelector('summary').textContent:'',tx=nrm(x.r.textContent+' '+gt),on=t.every(w=>tx.indexOf(w)>-1)&&(!solo||M.indexOf(x.k)>-1);
  x.r.classList.toggle('aj-hide',act&&!on);if(on&&x.k)n++;
  const m=x.k&&dif(x.k);let i=x.r.querySelector('.aj-ini');
  if(m){if(!i){i=mk('small','aj-ini');(x.r.querySelector('label')||x.r).appendChild(i)}const s=ver(x.k);i.textContent='Modificado. Inicial: '+(s.length>40?s.slice(0,40)+'…':s)}else if(i)i.remove()});
 [].forEach.call(q('parBox').querySelectorAll('details.pg'),d=>{if(d.id==='usoAdv')return;const h=[].some.call(d.querySelectorAll('.pr,.pf,[data-main]'),r=>!r.classList.contains('aj-hide'));d.classList.toggle('aj-hide',act&&!h);if(act)d.open=h;else if(d.dataset.auto)d.open=false;d.dataset.auto=act?'1':''});
 ['finDef','etBox'].forEach(i=>{const e=q(i);if(e)e.classList.toggle('aj-hide',act)});
 const b=bq.querySelector('.aj-m'),c=M.length;b.textContent='Solo modificados ('+c+')';b.setAttribute('aria-pressed',String(solo));b.disabled=!c&&!solo;
 q('ajN').textContent=act?(n?n+(n===1?' parámetro':' parámetros'):solo&&!t.length?'Todo está en su valor inicial.':'Sin resultados. Las horas, el déficit y el escalón están en Ajustes.'):''}

/* ---------- pantallas ---------- */
let V='';
function pantalla(v){V=P[v]?v:'';Object.keys(P).forEach(k=>P[k].classList.toggle('on',k===V));render()}
function render(){pintaObj();pintaNav();if(V==='motor')filtra()}
const sube=()=>{try{window.scrollTo(0,0)}catch(e){}};
ax.addEventListener('click',ev=>{const b=ev.target.closest('[data-aj]');if(!b)return;const a=b.dataset.aj,E=NUT.mant.estado();
 if(a==='salir'){AFFNAV.go(10,PREV);return}
 if(a==='ir'){pantalla(b.dataset.v);sube();const f=P[V].querySelector('.aj-back');if(f)f.focus({preventScroll:true});return}
 if(a==='mod'){solo=!solo;filtra();return}
 if(a==='mant'&&!E.on){NUT.mant.poner('');pide=false;toast('Mantenimiento desde hoy: déficit 0.')}
 else if(a==='perder'&&E.on){if(E.por==='mano'){NUT.mant.quitar();const X=NUT.mant.estado();toast(X.on?'El déficit ya había terminado: '+X.txt+'.':'Vuelves a tu déficit desde hoy.')}
  else if(E.por==='peso'){NUT.mant.reanudar('');pide=NUT.mant.estado().on;if(!pide)toast('Vuelves a tu déficit desde hoy.')}else pide=true}
 else if(a==='sinf')NUT.mant.poner('');
 else if(a==='hasta'){const v=q('ajF')&&q('ajF').value;if(!v||!NUT.mant.reanudar(v)){toast('Elige una fecha de hoy en adelante.');return}pide=false;toast('Déficit activo hasta el '+dl(v)+'.')}
 else return;
 const y=a;render();const f=obj.querySelector('[data-aj="'+y+'"]')||obj.querySelector('[aria-pressed="true"]');if(f)f.focus({preventScroll:true})});
obj.addEventListener('change',ev=>{if(ev.target.id!=='ajH')return;const v=ev.target.value;
 if(v&&!NUT.mant.poner(v)){toast('Elige una fecha de hoy en adelante.');ev.target.value=NUT.mant.estado().hasta;return}
 if(!v)NUT.mant.poner('');ev.target.blur();render()});
bq.addEventListener('input',ev=>{if(ev.target.id==='ajQ')filtra()});
/* el aviso del motor (mínimos, guardado) está en Motor avanzado: en las demás pantallas se enseña como mensaje */
sr.addEventListener('change',ev=>{const t=ev.target;if(!t||!ax.contains(t)||!t.dataset||!t.dataset.k)return;
 setTimeout(()=>{const m=q('parMsg');if(V!=='motor'&&m){const a=m.querySelector('.alert')||m.querySelector('.note');if(a)toast(a.textContent.replace(/ Los días automáticos.*$/,''))}render()},30)});
sr.addEventListener('click',ev=>{const t=ev.target;if(t&&/^(parReset|imGo|finAuto|finRe|progUp)$/.test(t.id||''))setTimeout(render,60)});

/* ---------- botón de la cabecera ---------- */
let PREV='hoy';
const bell=$('bell'),btn=mk('button','nv-ib','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>');
btn.type='button';btn.id='nvAdj';btn.hidden=true;btn.setAttribute('aria-label','Ajustes de Nutrición');if(bell)bell.parentNode.insertBefore(btn,bell);
btn.addEventListener('click',()=>{const s=AFFNAV.state();if(s.n===10&&s.vista==='param')AFFNAV.go(10,PREV);else{AFFNAV.go(10,'param');sube()}});
document.addEventListener('aff-view',e=>{const d=e.detail||{},n=d.n,on=n===10&&d.v==='param';
 btn.hidden=!(n===10||n===1);btn.setAttribute('aria-pressed',String(on));
 if(n===10&&!on)PREV=d.v||'hoy';
 if(on){pide=false;pantalla('')}});
['aff-datos','fz-log'].forEach(n=>document.addEventListener(n,()=>setTimeout(()=>{if(host.getAttribute('data-nv')==='param')render()},600)));
pantalla('');
{const s=AFFNAV.state();btn.hidden=!(s.n===10||s.n===1)}
window.AFFAJ={version:'v254',render,abrir:v=>{AFFNAV.go(10,'param');pantalla(v||'')}};
}catch(e){console.error('AFFAJ (aff-ajustes.js)',e)}})();
