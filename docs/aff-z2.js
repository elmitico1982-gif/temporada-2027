/* AFF · aff-z2.js (v174, W1) — «Control Z2» en Temporada › Forma. SOLO LECTURA, sin veredicto ni avisos.
   Lee datos/calendario.json, datos/z2.json (scripts/sync_z2.py) y datos/bienestar.json. No toca plan, sesiones, FTP ni zonas.
   Cuenta: bici con evento emparejado y < 10 min planificados por encima del 75 % del FTP.
   Fuera: carreras, regenerativos, calidad y «Paso». Aparte: sin plan o sin dato de z2.json.
   Para desactivarlo: quitar sus dos líneas de index.html. */
(function(){try{
if(window.AFFZ2)return;
const CFG={DIAS:14,PERIODOS:4,MIN_N:3,MAX_PLAN_S:600,POT:75,FC:140};
const DAY=864e5,uOf=s=>Date.parse(s+'T00:00:00Z'),addD=(s,n)=>new Date(uOf(s)+n*DAY).toISOString().slice(0,10);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const nn=v=>v==null||v===''||!isFinite(+v)?null:+v;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(x,d)=>x==null?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
const P=x=>x==null?'—':F(x)+' %';
const DL=s=>s.slice(8)+'/'+s.slice(5,7);

/* Segundos por encima del límite `v`: null si `v` no es un límite de zona de esa actividad. */
function sobre(z,lim,v){
 if(!Array.isArray(z)||!Array.isArray(lim))return null;
 const i=lim.indexOf(v);if(i<0)return null;
 const s=z.map(x=>+x||0),tot=s.reduce((a,b)=>a+b,0);
 return tot>0?{a:s.slice(i+1).reduce((a,b)=>a+b,0),t:tot}:null;
}
function calcular(cal,z2,bie,hoy){
 const info=(z2&&z2.actividades)||{},sl={},inc=[],sinPlan=[],sinDato=[],fuera={calidad:0,regen:0,carrera:0};
 ((bie&&bie.datos)||[]).forEach(x=>{if(x&&x.fecha)sl[x.fecha]=nn(x.sueno_h)});
 ((cal&&cal.actividades)||[]).forEach(a=>{
  if(!a||a.tipo!=='bici'||!a.fecha||a.fecha>hoy||!(nn(a.segundos)>0))return;
  const k=info[String(a.id)],np=nn(a.pot_norm),ftp=nn(a.ftp);
  const r={d:a.fecha,s:+a.segundos,np,fc:nn(a.fc_media),ftp,npp:np!=null&&ftp>0?np/ftp*100:null,de:nn(a.desnivel),sl:sl[a.fecha]==null?null:sl[a.fecha],p:null,h:null,sig:null,lp:null,lh:null};
  if(/carrera|race/i.test(a.subtipo||'')){fuera.carrera++;return}
  if(/regenerativ/i.test((a.nombre||'')+' '+((k&&k.plan)||''))){fuera.regen++;return}
  if(!k){sinDato.push(r);return}
  r.lp=Array.isArray(k.lim_pot)?k.lim_pot:null;r.lh=Array.isArray(k.lim_fc)?k.lim_fc:null;
  r.sig=[ftp,(r.lp||[]).join('/'),(r.lh||[]).join('/')].join('|');
  r.p=sobre(a.zonas_pot,r.lp,CFG.POT);r.h=sobre(a.zonas_fc,r.lh,CFG.FC);
  if(k.plan_s==null){sinPlan.push(r);return}
  if(k.plan_s>=CFG.MAX_PLAN_S){fuera.calidad++;return}
  inc.push(r);
 });
 const ord=(x,y)=>x.d<y.d?-1:x.d>y.d?1:0;[inc,sinPlan,sinDato].forEach(l=>l.sort(ord));
 /* periodos de 14 días hacia atrás desde hoy; dentro de cada uno, un grupo por combinación de FTP y límites */
 const per=[];
 for(let i=CFG.PERIODOS-1;i>=0;i--){
  const b=addD(hoy,-i*CFG.DIAS),a=addD(b,-(CFG.DIAS-1)),g=[];
  inc.filter(r=>r.d>=a&&r.d<=b).forEach(r=>{let q=g[g.length-1];if(!q||q.sig!==r.sig)g.push(q={sig:r.sig,r:[]});q.r.push(r)});
  if(!g.length){if(cal&&cal.desde&&b>=cal.desde)per.push({a,b,n:0,sig:null});continue}
  g.forEach(q=>per.push(Object.assign({a,b,n:q.r.length,sig:q.sig,ej:q.r[0]},q.r.length>=CFG.MIN_N?medias(q.r):{})));
 }
 return{inc,sinPlan,sinDato,fuera,per};
}
/* medias ponderadas por tiempo; cada métrica exige MIN_N rodajes con dato */
function medias(l){
 const m=k=>{const v=l.filter(r=>r[k]!=null);return v.length<CFG.MIN_N?null:v.reduce((a,r)=>a+r[k]*r.s,0)/v.reduce((a,r)=>a+r.s,0)};
 const pc=k=>{const v=l.filter(r=>r[k]);return v.length<CFG.MIN_N?null:v.reduce((a,r)=>a+r[k].a,0)/v.reduce((a,r)=>a+r[k].t,0)*100};
 return{np:m('np'),npp:m('npp'),fc:m('fc'),p:pc('p'),h:pc('h')};
}
/* texto del cambio entre dos rodajes o periodos */
function cambio(a,b){
 const t=[];
 if(a.ftp!==b.ftp)t.push('FTP '+F(a.ftp)+' → '+F(b.ftp)+' W');
 if(String(a.lp)!==String(b.lp))t.push('límites de potencia '+(a.lp||['—']).join('/')+' → '+(b.lp||['—']).join('/')+' %');
 if(String(a.lh)!==String(b.lh))t.push('límites de pulso '+(a.lh||['—']).join('/')+' → '+(b.lh||['—']).join('/')+' ppm');
 return t.join(' · ');
}
const mk=(n,t)=>'<tr class="z2-mk"><td colspan="'+n+'">Cambio: '+esc(t)+'</td></tr>';
const pct=x=>x?x.a/x.t*100:null;
function tablaRodajes(l){
 let prev=null,h='';
 l.forEach(r=>{
  const c=prev&&r.sig&&prev.sig!==r.sig?mk(8,cambio(prev,r)):'';if(r.sig)prev=r;
  h=('<tr><td>'+DL(r.d)+'</td><td>'+F(r.np)+'</td><td>'+P(r.npp)+'</td><td>'+F(r.fc)+'</td><td>'+P(pct(r.p))+'</td><td>'+P(pct(r.h))+'</td><td>'+(r.de==null?'—':F(r.de)+' m')+'</td><td>'+(r.sl==null?'—':F(r.sl,1)+' h')+'</td></tr>')+c+h; /* lo más reciente arriba */
 });
 return'<div class="z2-tw"><table><thead><tr><th>Fecha</th><th>NP W</th><th>NP/FTP</th><th>FC</th><th>&gt;75 %</th><th>&gt;140</th><th>Desnivel</th><th>Sueño</th></tr></thead><tbody>'+h+'</tbody></table></div>';
}
function tablaPeriodos(per){
 let prev=null,h='';
 per.forEach(q=>{
  if(q.sig){if(prev&&prev.sig!==q.sig)h+=mk(7,cambio(prev.ej,q.ej));prev=q}
  h+='<tr><td>'+DL(q.a)+'–'+DL(q.b)+'</td><td>'+q.n+'</td>'+(q.n<CFG.MIN_N?'<td colspan="5" class="z2-pd">pocos datos</td>':'<td>'+F(q.np)+'</td><td>'+P(q.npp)+'</td><td>'+F(q.fc)+'</td><td>'+P(q.p)+'</td><td>'+P(q.h)+'</td>')+'</tr>';
 });
 return'<div class="z2-tw"><table><thead><tr><th>Periodo</th><th>n</th><th>NP W</th><th>NP/FTP</th><th>FC</th><th>&gt;75 %</th><th>&gt;140</th></tr></thead><tbody>'+h+'</tbody></table></div>';
}
const OPEN={};
const det=(k,t,body)=>'<details data-z2="'+k+'"'+(OPEN[k]?' open':'')+'><summary>'+t+'</summary>'+body+'</details>';
function html(R,hayZ2){
 let h='<div class="card"><h2>Control Z2</h2><p class="note">Solo lectura. En estas cifras influyen el terreno, el calor y el sueño.</p>';
 if(!hayZ2)h+='<p class="note">Sin datos/z2.json: no se puede saber qué salidas son rodajes Z2 ni sus límites de zona.</p>';
 h+='<h3>Tendencia (14 días, ponderada por tiempo)</h3>'+(R.inc.length?tablaPeriodos(R.per):'<p class="note">Sin rodajes.</p>');
 if(R.inc.length)h+='<h3>Rodajes</h3>'+tablaRodajes(R.inc);
 if(R.sinPlan.length)h+=det('sp','Sin plan: no cuentan ('+R.sinPlan.length+')',tablaRodajes(R.sinPlan));
 if(R.sinDato.length)h+=det('sd','Sin dato de zonas: no cuentan ('+R.sinDato.length+')',tablaRodajes(R.sinDato));
 h+=det('como','Cómo se calcula','<ul class="note"><li>Cuentan las salidas con sesión emparejada y menos de '+CFG.MAX_PLAN_S/60+' min planificados por encima del 75 % del FTP.</li><li>Fuera: calidad o «Paso» ('+R.fuera.calidad+'), regenerativos ('+R.fuera.regen+') y carreras ('+R.fuera.carrera+').</li><li>NP/FTP usa el FTP de ese día. «&gt;75 %» y «&gt;140» son porcentajes del tiempo en zonas de Intervals; salen «—» si 75 % o 140 ppm no eran un límite de zona.</li><li>Mínimo '+CFG.MIN_N+' rodajes por periodo. Si cambian el FTP o los límites, el periodo se separa.</li><li>Sueño: la noche anterior a la salida.</li></ul>');
 return h+'</div>';
}
/* ---------- datos y pintado ---------- */
const LS='aff-z2-v1';let D=null,at=0,busy=false;
try{D=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
function mount(){try{
 const host=document.getElementById('cyc');if(!host)return;
 const old=document.getElementById('z2Root');if(old)old.remove();
 const root=document.createElement('div');root.id='z2Root';
 const pg=document.getElementById('pgRoot'),more=host.querySelector(':scope>.tp-more');
 if(pg&&pg.parentNode===host)pg.insertAdjacentElement('afterend',root);else if(more)host.insertBefore(root,more);else host.appendChild(root);
 root.innerHTML=D&&D.cal?html(calcular(D.cal,D.z2,D.bie,today()),!!D.z2):'<div class="card"><h2>Control Z2</h2><p class="note">Sin datos todavía.</p></div>';
 root.addEventListener('toggle',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.z2)OPEN[t.dataset.z2]=t.open},true);
}catch(e){console.error('Control Z2',e)}}
const leer=n=>fetch('datos/'+n+'.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).catch(()=>null);
function cargar(){
 if(!/^https?:$/.test(location.protocol)||busy)return Promise.resolve();busy=true;
 return Promise.all([leer('calendario'),leer('z2'),leer('bienestar')]).then(([cal,z2,bie])=>{
  at=Date.now();
  if(cal){D={cal:{desde:cal.desde,actividades:(cal.actividades||[]).filter(a=>a&&a.tipo==='bici').map(a=>Object.assign({},a,{intervalos:undefined}))},z2:z2||(D&&D.z2)||null,bie:bie||(D&&D.bie)||null};
   try{localStorage.setItem(LS,JSON.stringify(D))}catch(e){}}
 }).catch(e=>console.error('Control Z2',e)).then(()=>{busy=false;mount()});
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-at>12e4)cargar()});
const orig=window.cycles;
if(typeof orig==='function')window.cycles=function(){const r=orig.apply(this,arguments);mount();return r};
window.AFFZ2={version:'v197',cfg:CFG,calcular,html,mount,cargar,resultado:()=>D&&D.cal?calcular(D.cal,D.z2,D.bie,today()):null};
mount();setTimeout(mount,0);cargar();
}catch(e){try{console.error('Control Z2',e)}catch(x){}}})();
