/* AFF · aff-nut-hist.js (v252) — Nutrición › Historial (M13, entrega 2). Sustituye al plegable «Semana» de Hoy.
   - 7 días, 28 días y Temporada, siempre con días terminados: medias, comido y gasto, peso (media de 7 días), día a día y ficha de cada día.
   - Gasto, ingesta y déficit: los del seguimiento del motor (S.log). El resto de cada día sale de NUT.informe(), que es la misma fila del informe
     para Claude (que se descarga en Ajustes; v254): aquí no se recalcula ninguna regla.
   - Un día cuenta en las medias si está completo (misma definición que aff-ingesta.js) o si lo confirmas («No comí más: contar el día», AFFUSO.contar).
   - Resumen diario: Comidas solo guarda 60 días, así que lo que sale de ella se copia aquí y dura toda la temporada.
   Clave «aff-nuthist-v1» = {v:1, d:{fecha:{t, k,ch,p,g, ci, ih, ok, och,op,og, io,ioh, m:{comida:kcal}, e:comidas estimadas, f:motivo si está incompleto, gs:gasto estimado}
     | {t,del:1} si se borraron sus comidas}}. Entra en copia y sincronización (unión por día, gana lo más reciente).
   No escribe en Intervals ni toca el motor. Marcha atrás: claude/v252/LEEME_v252.md.
   API: AFFNHIST {version, key, capturar(), abrir(días|'t'), datos(), render()} */
(function(){try{
if(window.AFFNHIST)return;
const $=id=>document.getElementById(id),p10=$('p10'),host=$('nutri');
if(!p10||!host||!host.shadowRoot||!window.NUT||typeof NUT._s!=='function'||typeof NUT.informe!=='function'||!window.AFFING||typeof AFFING.dia!=='function')return;
const sr=host.shadowRoot,q=id=>sr.getElementById(id),S=()=>NUT._s();
const KEY='aff-nuthist-v1',DAY=864e5,VENT=60,MINP=3;
const uOf=k=>Date.parse(k+'T00:00:00Z'),add=(k,n)=>new Date(uOf(k)+n*DAY).toISOString().slice(0,10),nd=(a,b)=>Math.round((uOf(b)-uOf(a))/DAY)+1;
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const lun=k=>add(k,-((new Date(uOf(k)).getUTCDay()+6)%7));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=x=>String(Math.abs(Math.round(x))).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const f1=x=>x.toFixed(1).replace('.',','),pc=x=>String(Math.round(x*10)/10).replace('.',',').replace('-','−');
const lj=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const DS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const DL=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const wd=k=>new Date(uOf(k)).getUTCDay(),dia=k=>DS[wd(k)]+' '+(+k.slice(8)),fecha=k=>(+k.slice(8))+' '+MS[+k.slice(5,7)-1];
const NM=[['des','Desayuno'],['int','Intraentreno'],['com','Comida'],['mer','Merienda'],['sna','Snack'],['cen','Cena']];
const dur=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+('0'+m%60).slice(-2):'')};
const corto=n=>String(n||'').replace(/^\s*\[[^\]]*\]\s*/,'');
const inicio=()=>{try{if(typeof SEASON0==='string')return SEASON0}catch(e){}return'2026-11-09'};
const cal=()=>{try{const c=window.UP&&UP.cal;return c&&Array.isArray(c.act)&&c.act.length?c:null}catch(e){return null}};

/* ---------- resumen diario ---------- */
function lee(){const o=lj(KEY,null);return o&&o.v===1&&o.d&&typeof o.d==='object'?o:{v:1,d:{}}}
const firma=r=>{const o=Object.assign({},r);delete o.t;return JSON.stringify(o)};
const kcDe=a=>Math.round(a.reduce((t,x)=>{const f=x.m==='u'?(+x.q||0):(+x.q||0)/100;return t+((+x.ch||0)*4+(+x.p||0)*4+(+x.g||0)*9)*f},0));
/* copia al resumen los días terminados que aún están en Comidas. Devuelve cuántos cambian. */
function capturar(){
 const com=lj('comidas',{}),td=today(),ks=Object.keys(com).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
 if(!cal()||!ks.length)return 0;
 const b=add(td,-1),a=[add(td,-VENT),ks[0]].sort()[1];if(a>b)return 0;
 const I=NUT.informe(a,b);if(!I||!I.ok)return 0;
 const F={};I.out.dias.forEach(r=>{F[r.fecha]=r});
 const o=lee(),s=S(),t=Date.now();let n=0;
 for(let k=a;k<=b;k=add(k,1)){
  const r=F[k],d=com[k]||{},ant=o.d[k];let w;
  if(!r||r.kcal_comidas==null){if(!ant||ant.del)continue;w={del:1}} /* tenía comidas y se han borrado */
  else{
   const g=x=>typeof x==='number'&&isFinite(x)?x:null;
   w={k:r.kcal_comidas,ch:r.ch_g,p:r.p_g,g:r.g_g,ci:g(r.ch_intraentreno_g),ih:g(r['CH/h'])};
   if(r.kcal_objetivo_recalculado!=null&&r.kcal_objetivo!=null){
    /* macros del objetivo ajustado a los kJ reales: el mismo reparto CH/grasa del motor; la proteína no cambia */
    const x=r.kcal_objetivo_recalculado-r.kcal_objetivo,f=(x>=0?+s.pctUp:+s.pctDn)/100;
    w.ok=r.kcal_objetivo_recalculado;w.och=Math.round(r.ch_objetivo_g+x*f/4);w.op=Math.round(r.p_objetivo_g);w.og=Math.round(r.g_objetivo_g+x*(1-f)/9)}
   if(r.intra_objetivo_g>0){w.io=r.intra_objetivo_g;if(g(r.intra_objetivo_g_h)!=null)w.ioh=r.intra_objetivo_g_h}
   w.m={};NM.forEach(m=>{const A=d[m[0]];if(Array.isArray(A)&&A.length)w.m[m[0]]=kcDe(A)});
   const e=Object.keys(d).filter(m=>Array.isArray(d[m])&&d[m].some(x=>x&&x.est)).length;if(e)w.e=e;
   if(g(r.gasto_estimado_kcal)!=null)w.gs=r.gasto_estimado_kcal;
   const c=AFFING.dia(k);if(!c.ok)w.f=c.falta;
   /* el objetivo de un día ya copiado no se rehace si solo han cambiado los parámetros */
   if(ant&&!ant.del&&ant.ok!=null&&ant.k===w.k&&ant.gs===w.gs)['ok','och','op','og'].forEach(c=>{w[c]=ant[c]})}
  if(ant&&firma(ant)===firma(w))continue;
  /* primera copia: marca fija, para que dos dispositivos con lo mismo no se vean distintos al sincronizar */
  o.d[k]=Object.assign({t:ant?t:uOf(k)+DAY},w);n++}
 if(n)try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){console.error('AFFNHIST: no se pudo guardar el resumen',e);return 0}
 return n}

/* ---------- un día y un periodo ---------- */
const pesoK=k=>AFFING.peso(k);
function media7(k){const v=[];for(let i=0;i<7;i++){const x=pesoK(add(k,-i));if(x!=null)v.push(x)}return v.length>=MINP?v.reduce((a,b)=>a+b,0)/v.length:null}
function sesion(k){const c=cal();if(!c)return'';
 const A=c.act.filter(a=>a&&a.d===k),L=A.map(a=>corto(a.n)+(+a.s>0?' '+dur(+a.s):''));
 return L.length?L.join(' + '):'Sin entreno'}
function unDia(k,H){
 const e=(S().log||{})[k],h=H[k]&&!H[k].del?H[k]:null,D={f:k,h,g:null,k:null,dP:null,ok:false,falta:''};
 if(e&&e.g>0){D.g=+e.g;D.dP=+e.dP||0;if(e.k!=null)D.k=+e.k}
 else if(h){if(h.gs!=null)D.g=h.gs;D.k=h.k}
 D.conf=!!(e&&e.x);
 const pl=(S().plan||{})[k];D.mt=!!(pl&&pl.auto&&pl.eng&&pl.eng.fin); /* v253: día sin déficit previsto (mantenimiento) */
 if(D.conf)D.ok=D.k!=null;
 else if(!h){D.falta='sin comidas';if(D.k==null)D.k=null}
 else if(h.f)D.falta=h.f;
 else if(!e||e.k==null)D.falta=(S().autoNo||{})[k]?'día borrado':'sin guardar';
 else D.ok=true;
 return D}
const FAL={'sin comidas':'Sin comidas','sin guardar':'Sin contar','día borrado':'No cuenta','intra sin registrar':'Falta el intra','salida sin kJ':'Faltan los kJ','bici prevista sin actividad':'Salida sin confirmar','calendario sin cargar':'Sin calendario'};
const ART={desayuno:'el desayuno',comida:'la comida',merienda:'la merienda',cena:'la cena'};
function falta(t){if(FAL[t])return FAL[t];
 const m=/^falta (.+)$/.exec(t);if(!m)return t;const L=m[1].split(' y ');
 return L.length>1?'Faltan '+L.length+' comidas':'Falta '+(ART[L[0]]||L[0])}
function rango(){const b=add(today(),-1),s0=inicio();let a=PER==='t'?s0:add(b,-(PER-1));if(a<s0)a=s0;return[a,b]}
function periodo(){
 const[a,b]=rango(),H=lee().d,L=[];if(a>b)return{a,b,L,n:0,ok:[]};
 for(let k=b;k>=a;k=add(k,-1))L.push(unDia(k,H));
 const ok=L.filter(d=>d.ok),n=ok.length,sm=f=>ok.reduce((t,d)=>t+d[f],0),P={a,b,L,ok,n};
 if(n){P.g=sm('g')/n;P.k=sm('k')/n;P.dP=sm('dP')/n;P.pct=(sm('g')-sm('k'))/sm('g')*100;
  const D=ok.filter(d=>!d.mt),g=D.reduce((t,d)=>t+d.g,0);P.nm=n-D.length;P.pcd=g>0?D.reduce((t,d)=>t+d.g-d.k,0)/g*100:null}
 return P}
function semanas(P){const W=[],M={};P.L.forEach(d=>{const w=lun(d.f);if(!M[w]){M[w]={ini:w,L:[]};W.push(M[w])}M[w].L.push(d)});
 W.forEach(w=>{const ok=w.L.filter(d=>d.ok);w.n=ok.length;w.a=w.L[w.L.length-1].f;w.b=w.L[0].f;if(w.n){w.g=ok.reduce((t,d)=>t+d.g,0)/w.n;w.k=ok.reduce((t,d)=>t+d.k,0)/w.n}});return W}

/* ---------- gráficos ---------- */
const W0=326;
function barras(P){
 const sem=PER==='t',X=(sem?semanas(P).map(w=>({g:w.g,k:w.k,ok:w.n>0,l:fecha(w.a),t:'Semana del '+fecha(w.a)})):P.L.map(d=>({g:d.g,k:d.k,ok:d.ok,l:String(+d.f.slice(8)),t:dia(d.f)}))).reverse();
 const mx=Math.max(1,...X.map(d=>Math.max(d.g||0,d.ok?d.k||0:0))),st=W0/X.length,bw=Math.min(28,st*.68),y=v=>120-v/mx*110,cada=Math.ceil(X.length/(sem?6:7));
 let s='';X.forEach((d,i)=>{const x=i*st+(st-bw)/2;
  s+=d.ok?'<rect x="'+x.toFixed(1)+'" y="'+y(d.k).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(120-y(d.k)).toFixed(1)+'" rx="'+Math.min(6,bw/3).toFixed(1)+'" fill="#2F8F68"/>'
   :'<rect x="'+(x+.7).toFixed(1)+'" y="62" width="'+(bw-1.4).toFixed(1)+'" height="57" rx="'+Math.min(6,bw/3).toFixed(1)+'" fill="none" stroke="#8A8798" stroke-width="1.2" stroke-dasharray="3 3"/>';
  if(d.g)s+='<path d="M'+(x-bw*.12).toFixed(1)+' '+y(d.g).toFixed(1)+'h'+(bw*1.24).toFixed(1)+'" stroke="#14141A" stroke-width="'+(bw>14?3:2)+'" stroke-linecap="round"/>';
  if((X.length-1-i)%cada===0)s+='<text x="'+Math.min(W0-(sem?18:8),Math.max(sem?18:8,x+bw/2)).toFixed(1)+'" y="138" text-anchor="middle" font-size="12" fill="#62626E">'+d.l+'</text>'});
 const al=(sem?'Media diaria por semana. ':'')+X.map(d=>d.t+': '+(d.ok?'comido '+nf(d.k)+', gasto '+nf(d.g):'incompleto')).join('; ');
 return'<svg role="img" aria-label="'+esc(al)+'" viewBox="0 0 '+W0+' 144" width="100%">'+s+'</svg>'}
/* v254 · peso con referencias y sin objetivo: 7 días, escala, pesaje de cada día y media de 7 días; 28 días y Temporada, media de cada semana */
const r1=x=>Math.round(x*10)/10;
const camb=d=>Math.abs(d)<.05?'=':(d>0?'+':'−')+f1(Math.abs(d));
const caja=(t,v,sub,g)=>'<div class="hs-c"><div class="hs-h"><h3>'+t+'</h3>'+(v!=null?'<b>'+f1(v)+' kg</b>':'')+'</div><p class="hs-s">'+sub+'</p>'+(g||'')+'</div>';
function escala(v,H0,H1){ /* líneas de referencia: cada 0,5 kg o, si el margen es grande, cada 1 o 2 */
 let mn=Math.min(...v),mx=Math.max(...v);const st=mx-mn<=1.6?.5:mx-mn<=4?1:2;
 let lo=Math.floor(mn/st+1e-9)*st,hi=Math.ceil(mx/st-1e-9)*st;if(hi-lo<st*2){if(mn-lo<hi-mx)lo-=st;else hi+=st}if(hi-lo<st*2)hi+=st;
 const y=k=>H1-(k-lo)/(hi-lo)*(H1-H0);let s='';for(let k=lo;k<=hi+1e-9;k+=st)s+='<path d="M34 '+y(k).toFixed(1)+'H'+W0+'" stroke="#E4E1EE"/><text x="0" y="'+(y(k)+4).toFixed(1)+'" font-size="12" fill="#62626E">'+f1(k)+'</text>';
 return{y,s}}
function peso7(P){
 const D=[];for(let k=P.a;k<=P.b;k=add(k,1))D.push({k,d:pesoK(k),m:media7(k)});
 const v=[];D.forEach(x=>{if(x.d!=null)v.push(x.d);if(x.m!=null)v.push(x.m)});
 const u=media7(P.b),a=media7(add(P.b,-7));
 if(!v.length)return caja('Peso',null,'Sin pesajes estos días.');
 const E=escala(v,12,122),st=(W0-40)/D.length;let s=E.s;
 D.forEach((x,i)=>{const c=(40+st*(i+.5)).toFixed(1);
  if(x.m!=null)s+='<rect x="'+(c-13).toFixed(1)+'" y="'+(E.y(x.m)-3).toFixed(1)+'" width="26" height="6" rx="3" fill="#6B5BD6"/>';
  if(x.d!=null)s+='<circle cx="'+c+'" cy="'+E.y(x.d).toFixed(1)+'" r="4.5" fill="#fff" stroke="#A79FE0" stroke-width="2"/>';
  s+='<text x="'+c+'" y="144" text-anchor="middle" font-size="12" fill="#62626E">'+(+x.k.slice(8))+'</text>'});
 const t=u==null?'La media sale con '+MINP+' pesajes en 7 días.':a==null?'Media de 7 días. Falta la de la semana anterior para comparar.':(camb(r1(u)-r1(a))==='='?'Igual que la semana anterior':'<strong>'+camb(r1(u)-r1(a))+' kg</strong> frente a la semana anterior')+' ('+f1(a)+').';
 const al=D.map(x=>dia(x.k)+': '+(x.d!=null?'pesaje '+f1(x.d):'sin pesaje')+(x.m!=null?', media '+f1(x.m):'')).join('; ');
 return caja('Peso',u,t,'<svg role="img" aria-label="'+esc(al)+'" viewBox="0 0 '+W0+' 150" width="100%">'+s+'</svg><p class="hs-l"><span><i class="pm"></i>Media de 7 días</span><span><i class="pd"></i>Pesaje del día</span></p>')}
function pesoSem(P){
 const S=[];for(let w=lun(P.a);w<=P.b;w=add(w,7)){const v=[];for(let i=0;i<7;i++){const k=add(w,i),x=k<=P.b?pesoK(k):null;if(x!=null)v.push(x)}S.push({w,m:v.length>=MINP?v.reduce((a,b)=>a+b,0)/v.length:null})}
 const C=S.filter(x=>x.m!=null);
 if(!C.length)return caja('Peso medio por semana',null,'Hacen falta '+MINP+' pesajes en una semana.');
 const u=C[C.length-1],p=C[0],n=S.length,poco=n<=8,v=C.map(x=>x.m),E=poco?null:escala(v,12,122),mn=Math.min(...v),mx=Math.max(...v),rg=Math.max(mx-mn,.8);
 const x0=poco?0:40,st=(W0-x0)/n,bw=Math.min(38,st*.78),y=poco?k=>24+(mx-k)/rg*62:E.y,cada=Math.ceil(n/6);let s=poco?'<path d="M0 124H'+W0+'" stroke="#D9D7E3"/>':E.s,pre=null;
 S.forEach((x,i)=>{const c=x0+st*(i+.5),X=c.toFixed(1),ult=x===u;
  if(x.m!=null)s+='<rect x="'+(c-bw/2).toFixed(1)+'" y="'+y(x.m).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(poco?124-y(x.m):Math.max(2,122-y(x.m))).toFixed(1)+'" rx="'+Math.min(7,bw/3).toFixed(1)+'" fill="'+(ult?'#6B5BD6':'#C9C3EE')+'"/>';
  if(poco){s+='<text x="'+X+'" y="'+(x.m!=null?y(x.m)-6:116).toFixed(1)+'" text-anchor="middle" font-size="12.5" font-weight="600" fill="'+(x.m!=null?'#14141A':'#62626E')+'">'+(x.m!=null?f1(x.m):'—')+'</text>';
   if(x.m!=null&&pre!=null)s+='<text x="'+X+'" y="158" text-anchor="middle" font-size="12" font-weight="600" fill="#14141A">'+camb(r1(x.m)-r1(pre))+'</text>'}
  if(poco||(n-1-i)%cada===0)s+='<text x="'+Math.min(W0-17,c).toFixed(1)+'" y="'+(poco?141:142)+'" text-anchor="middle" font-size="'+(poco?11.5:12)+'" fill="#62626E">'+fecha(x.w)+'</text>';
  if(x.m!=null)pre=x.m});
 const d=r1(u.m)-r1(p.m),t=C.length<2?'Primera semana con '+MINP+' pesajes o más.':(camb(d)==='='?'Igual que':'<strong>'+camb(d)+' kg</strong> desde')+' la semana del '+fecha(p.w)+' ('+f1(p.m)+').';
 const al=S.map(x=>'Semana del '+fecha(x.w)+': '+(x.m!=null?f1(x.m)+' kg':'sin media')).join('; ');
 return caja('Peso medio por semana',u.m,t,'<svg role="img" aria-label="'+esc(al)+'" viewBox="0 0 '+W0+' '+(poco?164:148)+'" width="100%">'+s+'</svg><p class="hs-s">'+(poco?'Debajo, el cambio de cada semana. ':'')+'Las columnas no empiezan en 0, para que se vea la diferencia.</p>')}
const peso=P=>PER===7?peso7(P):pesoSem(P);

/* ---------- pantallas ---------- */
let PER=7,DIA='',ABI={},top0=0;
const bx=(t,v,c)=>'<div class="hs-b'+(c?' '+c:'')+'"><span>'+t+'</span><b>'+v+'</b></div>';
const defB=x=>bx(Math.round(x)<0?'Superávit':'Déficit',nf(x),Math.round(x)<0?'am':'ok');
const sgD=x=>(Math.round(x)>0?'−':Math.round(x)<0?'+':'')+nf(x);
function fila(d){
 const h=d.ok?'Comido '+nf(d.k)+' · Gasto '+nf(d.g):[d.k!=null&&d.falta!=='sin comidas'?'Comido '+nf(d.k):'',d.g?'Gasto '+nf(d.g):''].filter(Boolean).join(' · ');
 return'<button type="button" class="hs-r" data-hs="dia" data-k="'+d.f+'"><span class="t"><b>'+dia(d.f)+'</b><i> · '+esc(sesion(d.f)||'Sin datos')+'</i>'+(h?'<small>'+h+'</small>':'')+'</span>'+(d.ok?'<strong>'+sgD(d.g-d.k)+'</strong>':'<em>'+esc(falta(d.falta))+'</em>')+'<u aria-hidden="true"></u></button>'}
function lista(P){
 if(PER===7)return P.L.map(fila).join('');
 return semanas(P).map((w,i)=>{const ab=ABI[w.ini]!=null?ABI[w.ini]:i===0;
  return'<button type="button" class="hs-r sem" data-hs="sem" data-k="'+w.ini+'" aria-expanded="'+ab+'"><span class="t"><b>'+(w.a===w.b?fecha(w.a):fecha(w.a)+' – '+fecha(w.b))+'</b><small>'+(w.n?'Comido '+nf(w.k)+' · Gasto '+nf(w.g)+' · ':'')+w.n+' de '+w.L.length+(w.L.length===1?' día':' días')+'</small></span>'+(w.n?'<strong>'+sgD(Math.round(w.g)-Math.round(w.k))+'</strong>':'')+'<u aria-hidden="true"></u></button>'+(ab?'<div class="hs-in">'+w.L.map(fila).join('')+'</div>':'')}).join('')}
function general(){
 const P=periodo(),wk=+S().wk||0;
 let h='<div class="hs-seg" role="group" aria-label="Periodo">'+[[7,'7 días'],[28,'28 días'],['t','Temporada']].map(x=>'<button type="button" data-hs="per" data-v="'+x[0]+'" aria-pressed="'+(PER===x[0])+'">'+x[1]+'</button>').join('')+'</div>';
 if(!P.L.length)return h+'<div class="hs-c"><p class="hs-s">Aún no hay días terminados en esta temporada.</p></div>';
 h+='<div class="hs-c"><p class="hs-s">'+(P.a===P.b?fecha(P.a):fecha(P.a)+' – '+fecha(P.b))+' · '+P.n+' de '+P.L.length+(P.L.length===1?' día completo':' días completos')+'</p>';
 if(P.n){h+='<div class="hs-3">'+bx('Comido',nf(P.k))+bx('Gasto',nf(P.g))+defB(Math.round(P.g)-Math.round(P.k))+'</div><p class="hs-s">Media diaria, solo días completos. '+(P.pct<0?'Superávit real '+pc(-P.pct):'Déficit real '+pc(P.pct))+' % del gasto'+(wk>0&&!P.nm?' · objetivo '+pc(wk)+' %':'')+'. '+(P.dP<0?'Superávit':'Déficit')+' previsto: '+nf(P.dP)+' kcal al día.</p>'+(P.nm?'<p class="hs-s">'+(P.nm===P.n?'Todos los días en mantenimiento: el objetivo es no tener déficit.':P.nm+(P.nm===1?' día':' días')+' en mantenimiento. En los demás, '+(P.pcd<0?'superávit':'déficit')+' '+pc(Math.abs(P.pcd))+' %'+(wk>0?' · objetivo '+pc(wk)+' %':'')+'.')+'</p>':'');
  const e=P.ok.reduce((t,d)=>t+(d.h&&d.h.e||0),0);if(e)h+='<p class="hs-s">Incluye '+e+(e===1?' comida estimada.':' comidas estimadas.')+'</p>'}
 else h+='<p class="hs-s">Sin días completos no hay medias. Un día cuenta cuando tiene desayuno, comida, merienda y cena, y el intra si tocaba.</p>';
 h+='</div><div class="hs-c"><h3>Comido y gasto</h3><p class="hs-l"><span><i class="v"></i>Comido</span><span><i class="g"></i>Gasto</span><span><i class="n"></i>Incompleto</span></p>'+barras(P)+(PER==='t'?'<p class="hs-s">Media diaria de cada semana.</p>':'')+'</div>'+peso(P)+
  '<div class="hs-c li"><h3>'+(PER===7?'Día a día':'Semanas')+'</h3>'+lista(P)+'</div>';
 return h}
function ficha(k){
 const d=unDia(k,lee().d),h=d.h,dg=NUT.dig(k),m7=media7(k),com=lj('comidas',{})[k],row=(t,s,v,m)=>'<div class="hs-f"><span>'+t+(s?'<small>'+s+'</small>':'')+'</span><b>'+v+(m?' <small>'+m+'</small>':'')+'</b></div>';
 let o='<button type="button" class="hs-back" data-hs="volver">‹ Historial</button><div class="hs-tt"><h2>'+DL[wd(k)]+', '+fecha(k)+'</h2><p>'+esc(sesion(k)||'Sin datos')+'</p></div>';
 if(d.g||d.k!=null)o+='<div class="hs-c"><div class="hs-3">'+bx('Comido',d.k!=null?nf(d.k):'—')+bx('Gasto',d.g?nf(d.g):'—')+(d.ok?defB(d.g-d.k):bx('Déficit','—'))+'</div>'+
  (h&&h.ok!=null?'<p class="hs-s">Previsto: comer '+nf(h.ok)+(d.dP!=null?' · '+(d.dP<0?'superávit ':'déficit ')+nf(d.dP):'')+(d.mt?' · mantenimiento':'')+'</p>':'')+'</div>';
 const hay=com&&Object.keys(com).some(x=>Array.isArray(com[x])&&com[x].length);
 if(!d.ok||d.conf)o+='<div class="hs-c av"><b>'+(d.conf?'Día confirmado por ti':esc(falta(d.falta)))+'</b><p class="hs-s">'+(d.conf?'Cuenta en las medias con lo registrado.':d.falta==='día borrado'?'Lo quitaste del seguimiento.':'No cuenta en las medias.')+'</p>'+
  (d.conf?'<button type="button" class="hs-bt" data-hs="no" data-k="'+k+'">No contar este día</button>':hay&&window.AFFUSO&&AFFUSO.contar&&!/kJ|sin actividad|calendario/.test(d.falta)?'<button type="button" class="hs-bt" data-hs="si" data-k="'+k+'">'+(/^falta|intra/.test(d.falta)?'No comí más: contar el día':'Contar este día')+'</button>':'')+'</div>';
 if(h){
  o+='<div class="hs-c"><h3>Frente al objetivo</h3>'+[['Hidratos','ch','och'],['Proteína','p','op'],['Grasa','g','og']].map(x=>row(x[0],'',nf(h[x[1]])+' g',h[x[2]]!=null?'de '+nf(h[x[2]]):'')).join('')+'</div>'}
 const c=cal(),bici=!!c&&c.act.some(a=>a&&a.d===k&&String(a.ty||'bici').toLowerCase()==='bici');
 let z='';
 if(bici||h&&(h.ci>0||h.io))z+=row('Intra',h&&h.io?'Objetivo '+nf(h.io)+' g'+(h.ioh?' · '+nf(h.ioh)+' g/h':''):'No tocaba',h&&h.ci>0?nf(h.ci)+' g':h&&h.io?'Sin registrar':'0 g',h&&h.ci>0&&h.ih?nf(h.ih)+' g/h':'');
 if(bici)z+=row('Digestión',dg&&dg.p?'Paraste o redujiste la ingesta':'',dg&&dg.d!=null?['Sin molestias','Molestias leves','Molestias medias','Molestias fuertes'][dg.d]:'Sin nota');
 z+=row('Peso, media de 7 días','',m7!=null?f1(m7)+' kg':'—');
 o+='<div class="hs-c"><h3>Entreno y cuerpo</h3>'+z+'</div>';
 if(h&&h.m){const L=NM.filter(m=>h.m[m[0]]!=null);
  o+='<div class="hs-c li"><h3>Comidas</h3>'+L.map(m=>hay?'<button type="button" class="hs-r" data-hs="com" data-k="'+k+'" data-m="'+m[0]+'"><span class="t"><b>'+m[1]+'</b></span><strong>'+nf(h.m[m[0]])+'</strong><u aria-hidden="true"></u></button>':row(m[1],'',nf(h.m[m[0]]))).join('')+(hay?'':'<p class="hs-s">Los alimentos de este día ya no se guardan (60 días). Queda el resumen.</p>')+'</div>'}
 if(hay||k>=add(today(),-VENT))o+='<button type="button" class="hs-bt" data-hs="hoy" data-k="'+k+'">Abrir o corregir el día</button>';
 if(d.ok&&!d.conf&&window.AFFUSO&&AFFUSO.descontar)o+='<button type="button" class="hs-lk" data-hs="no" data-k="'+k+'">No contar este día en las medias</button>';
 return o}

/* ---------- pintado y acciones ---------- */
const box=document.createElement('div');box.id='nuHist';p10.appendChild(box);
const ver=()=>p10.getAttribute('data-nv')==='hist';
let last='';
function render(){if(!ver())return;const h=DIA?ficha(DIA):general();if(h!==last){box.innerHTML=h;last=h}}
function todo(){try{capturar()}catch(e){console.error('AFFNHIST',e)}try{render()}catch(e){console.error('AFFNHIST',e)}}
const sube=y=>{try{window.scrollTo(0,y)}catch(e){}};
const irHoy=(k,m)=>{const d=q('date');if(S().date!==k&&d){d.value=k;d.dispatchEvent(new Event('change',{bubbles:true}))}
 AFFNAV.go(10,'hoy');sube(0);if(m)setTimeout(()=>{const r=document.querySelector('#cpanel .nh-r[data-m="'+m+'"]');if(r)r.click()},350)};
const toast=t=>{try{if(typeof window.affToast==='function')window.affToast(t)}catch(e){}};
box.addEventListener('click',ev=>{const b=ev.target.closest('[data-hs]');if(!b)return;const a=b.dataset.hs,k=b.dataset.k;
 if(a==='per'){PER=b.dataset.v==='t'?'t':+b.dataset.v;ABI={}}
 else if(a==='dia'){top0=window.scrollY;DIA=k;render();sube(0);return}
 else if(a==='volver'){const y=top0;DIA='';render();sube(y);return}
 else if(a==='sem')ABI[k]=b.getAttribute('aria-expanded')!=='true';
 else if(a==='si'){const r=AFFUSO.contar(k);toast(r.ok?dia(k)+' ya cuenta en las medias.':r.m);capturar()}
 else if(a==='no'){AFFUSO.descontar(k);toast(dia(k)+' ya no cuenta en las medias.');capturar()}
 else if(a==='hoy'){irHoy(k);return}
 else if(a==='com'){irHoy(k,b.dataset.m);return}
 render();
 const f=a==='per'?box.querySelector('[data-hs="per"][aria-pressed="true"]'):a==='sem'?box.querySelector('[data-hs="sem"][data-k="'+k+'"]'):null;if(f)f.focus({preventScroll:true})});
document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===10&&d.v==='hist'){last='';setTimeout(todo,0)}else DIA=''});
let tm=0;const cola=ms=>{clearTimeout(tm);tm=setTimeout(todo,ms)};
['aff-datos','fz-log'].forEach(n=>document.addEventListener(n,()=>cola(1200)));
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{capturar()}catch(e){}}else cola(800)});
cola(6000);
window.AFFNHIST={version:'v254',key:KEY,capturar,render,datos:()=>{const P=periodo();return P},abrir:p=>{PER=p==='t'?'t':+p===28?28:7;DIA='';AFFNAV.go(10,'hist');sube(0)}};
}catch(e){console.error('AFFNHIST (aff-nut-hist.js)',e)}})();
