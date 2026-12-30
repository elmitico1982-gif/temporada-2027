/* AFF · Avituallamiento (v221)
   v221: reglas de plan(): bidones de salida con todo el CH que admiten; sin geles en la primera hora; geles al acabarse el CH
   de los bidones o antes en esfuerzos ≥ Sweet Spot; bolsas solo en salidas de más de 4 h; cada hora compensa lo que sobró o
   faltó antes. Una ruta enviada desde Pacing conserva sus fuentes (ST.ruta).
   v211: plan() admite las fuentes de una etapa (paradas, mezcla en bidones, bolsas y sales). Sin ellas calcula como la v107.
   Un único apartado con dos modos:
   - «Por duración»: pauta por duración y CH/h (motor en aff-core.js).
   - «Según el entrenamiento»: importa la estructura de la salida y reparte las tomas por bloques (este archivo).
   Reglas compartidas: las del modo por duración (ratio maltodextrina:fructosa según CH/h, líquido por nivel de calor,
   Evolytes ≤ 0,6 g/100 ml en bebidas con CH). El checklist pre-salida se genera en ambos modos.
   v107: nuevo aspecto (aff-avit-ui.css + aff-avit-ui.js). El motor de cálculo (plan, parsers, sodio, extras, cronología) no cambia. */
/* ---------- v82 · sodio por calor y alarma de sodio (compartido por los dos modos) ---------- */
window.AVNAR=[[300,500,400],[400,700,550],[600,1000,800]]; /* [mín, máx, por defecto] mg de sodio/h: fresco, templado, caluroso (estimaciones, sin test de sudor) */
window.AVNA=(function(){const TH=150,fm=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',','),hmm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0');
 /* ev: eventos {t (min), na (mg)}; naH: objetivo mg/h; T: duración en min. Compara el sodio acumulado con el objetivo lineal en tramos de 20 min. */
 /* pastillas de sales (extras de tipo «sal»): unitarias e indivisibles; solo se colocan donde el sodio acumulado queda por debajo del objetivo lineal */
 function addPills(ev,naH,T,bf){for(let i=ev.length-1;i>=0;i--)if(ev[i].pill)ev.splice(i,1);
  const P=window.AVEX&&window.AVEX.pills?window.AVEX.pills():[];if(!P.length||!(naH>0)||!(T>0))return 0;
  const left=P.map(x=>({id:x.id,n:x.n,na:x.na,u:x.u}));let n=0;const cum=t=>ev.reduce((a,e)=>a+(e.t<=t+1e-9?(e.na||0):0),0);
  for(let t=5;t<=T-5+1e-9;t+=5)for(;;){const d=naH*Math.min(T,t+10)/60-cum(t),c=left.filter(x=>x.u>0&&d>=.75*x.na).sort((a,b)=>b.na-a.na)[0];if(!c)break;c.u--;ev.push({t,b:bf?bf(t):undefined,p:c.n,q:'1 ud.',ch:0,ml:0,na:c.na,pill:1,pid:c.id});n++}
  ev.sort((a,b)=>a.t-b.t);return n}
 function pillTxt(ev){const g={};ev.filter(e=>e.pill).forEach(e=>{(g[e.p]=g[e.p]||[]).push(Math.round(e.t))});const k=Object.keys(g);
  return k.length?k.map(n=>g[n].length+' × '+n+' (min '+g[n].join(', ')+')').join(' · '):''}
 function alarm(ev,naH,T){if(!(naH>0)||!(T>0))return null;
  const tgt=naH*T/60,sup=ev.reduce((a,e)=>a+(e.na||0),0),miss=Math.max(0,tgt-sup);let from=null,cum=0;
  for(let b=20;b<T+19.99;b+=20){const te=Math.min(b,T);cum=ev.reduce((a,e)=>a+(e.t<te-1e-9?(e.na||0):0),0);if(naH*te/60-cum>=TH){from=te-20<0?0:te-20;break}}
  const hrs=[];for(let h=0;h*60<T-1e-9;h++){const a=h*60,b=Math.min(T,a+60),sp=ev.reduce((x,e)=>x+(e.t>=a&&e.t<b?(e.na||0):0),0),tg=naH*(b-a)/60;hrs.push({h:h+1,sup:sp,tg,d:tg-sp})}
  const bad=miss>=TH,r10=x=>Math.round(x/10)*10,hl=hrs.filter(x=>x.d>=50).map(x=>'h'+x.h+' −'+r10(x.d)+' mg').join(' · ');
  let txt=bad?'⚠ Sodio insuficiente: faltan ≈'+r10(miss)+' mg de '+Math.round(tgt)+' mg (la pauta aporta '+Math.round(sup)+' mg ≈ '+Math.round(sup/(T/60))+' mg/h de '+Math.round(naH)+' mg/h). El déficit supera '+TH+' mg desde el min '+Math.round(from)+' ('+hmm(from)+' h).'+(hl?' Por horas: '+hl+'.':'')+' Compénsalo con sales/pastillas según su sodio en mg.':'Sodio cubierto: la pauta aporta '+Math.round(sup)+' mg de '+Math.round(tgt)+' mg de objetivo'+(miss>=1?' (faltan ≈'+r10(miss)+' mg, dentro del margen)':'');
  const pt=pillTxt(ev);if(pt)txt+=(bad?' Ya incluye ':' Incluye ')+'pastillas de sales: '+pt+'.';
  return{bad,miss,tgt,sup,from,hrs,txt,hl,pt}}
 function html(a){if(!a)return'';if(!a.bad)return'<p class="note">✓ '+a.txt+'</p>';
  return'<div class="warnbox">⚠️ <b>Sodio insuficiente con los productos disponibles</b><br>Faltan <b>≈'+(Math.round(a.miss/10)*10)+' mg</b> de '+Math.round(a.tgt)+' mg · aporta '+Math.round(a.sup)+' mg.<br>El déficit supera '+TH+' mg <b>desde el min '+Math.round(a.from)+' ('+hmm(a.from)+' h)</b>.'+(a.hl?'<br>Por horas: '+a.hl+'.':'')+(a.pt?'<br>Ya incluye pastillas de sales: '+a.pt+'.':'')+'<br><small>Compénsalo con sales o pastillas (calcula tú los mg de sodio de cada una). No se fuerza más Evolytes: se respetan los máximos por bebida.</small></div>'}
 return{alarm,html,addPills,TH}})();
(function(){try{
const $=id=>document.getElementById(id),KEY='aa-avit-v1',root=$('avAutoRoot'),CAT=window.AVCAT,U=window.AVUI||{};
if(!root)return;if(!CAT){root.innerHTML='<div class="card"><p class="note">Catálogo de productos no disponible.</p></div>';return}
const ic=U.ic||(()=>''),acc=U.acc||((k,d,h,b)=>h+b);
const MDc=.95,FRc=1,NAg=142.4,EVc=.006,r5=x=>Math.round(x*2)/2,fl5=x=>Math.floor(x*2)/2,f=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',','),hm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0'),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ZN=[[56,'Z1 Recuperación'],[75,'Z2 Resistencia'],[88,'Ritmo paso'],[95,'Sweet Spot'],[106,'Threshold'],[121,'VO2max'],[9999,'Anaeróbico']],zn=p=>(p==null||p===''||isNaN(p))?'—':(ZN.find(z=>p<=z[0])||ZN[6])[1];
const ZC=['#8E8E8A','#6E9BEA','#6DBE7A','#F2DC4B','#F08A5D','#D8453A','#9A7BD8'],zi=p=>(p==null||p===''||isNaN(p))?-1:(ZN.findIndex(z=>p<=z[0])<0?6:ZN.findIndex(z=>p<=z[0])),zcol=p=>zi(p)<0?'#8E8E8A':ZC[zi(p)];
const HT=['Fresco · 500 ml/h','Templado · 650 ml/h','Caluroso · 800 ml/h'],LHT=[500,650,800],cal0=t=>t<=18?0:t<=24?1:2,CALN=['fresco','templado','caluroso'];
let ST={mode:'imp',name:'',B:[],tot:'',desc:'',txt:'',p:{ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false}},RES=null,LAST=null,MSG='',NOTES=[];
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');Object.assign(ST,s);const o=s.p||{};ST.p=Object.assign({ch:70,calor:1,rf:60,combo:'550+750',na:550,ftp:297,mx:90,bx:false},o);if((o.calor===undefined||o.calor===null||o.calor==='')&&+o.temp>0)ST.p.calor=cal0(+o.temp);delete ST.p.temp;if(!ST.rfm){if(!(+ST.p.rf>0))ST.p.rf=60;ST.rfm=1}ST.p.na=window.AVNAR[Math.min(2,Math.max(0,+ST.p.calor||0))][2]}catch(e){}
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify({mode:ST.mode,name:ST.name,B:ST.B,tot:ST.tot,desc:ST.desc,txt:ST.txt,p:ST.p,rfm:ST.rfm,ruta:ST.ruta||'',chPrev:ST.chPrev==null?null:ST.chPrev}))}catch(e){}};
const rf=()=>{try{if(typeof window.chk==='function')window.chk()}catch(e){}};
/* ---------- importadores ---------- */
const nb=(o={})=>Object.assign({n:'Bloque',min:null,pct:null,km:'',sl:'',obs:''},o);
const pd=s=>{let m=0,ok=0;s.replace(/(\d+(?:[.,]\d+)?)\s*(h|min|m|s)(?![a-z])/gi,(a,n,u)=>{n=parseFloat(n.replace(',','.'));u=u.toLowerCase();m+=u==='h'?n*60:u==='s'?n/60:n;ok=1});return ok?m:null};
const RE=/((?:\d+(?:[.,]\d+)?\s*(?:h|min|m|s)(?![a-z])\s*)+)\s*(?:ramp\s*)?(\d+(?:[.,]\d+)?)(?:\s*-\s*(\d+(?:[.,]\d+)?))?\s*(%|w)/gi;
function pText(t,ftp){const B=[];let grp=null,hdr='';const fl=()=>{if(grp){for(let i=0;i<grp.n;i++)grp.b.forEach(b=>B.push({...b,n:b.n+(grp.n>1?' ('+(i+1)+'/'+grp.n+')':'')}));grp=null}};
 t.split(/\r?\n/).forEach(l=>{const s=l.trim();if(!s){fl();return}
  const h=s.match(/^(?!-)(.*?)(\d+)\s*x\s*$/i);if(h){fl();hdr=h[1].trim();grp={n:+h[2],b:[]};return}
  if(!s.startsWith('-')){fl();hdr=s;return}
  let body=s.replace(/^-\s*/,''),rp=1;const rm=body.match(/^(\d+)\s*x\s*(.*)$/i);if(rm){rp=+rm[1];body=rm[2]}
  const nm=(body.replace(/\d.*$/,'').trim()||hdr||'Bloque'),bl=[];
  body.replace(RE,(a,d,p1,p2,u)=>{let p=p2?(parseFloat(p1.replace(',','.'))+parseFloat(p2.replace(',','.')))/2:parseFloat(p1.replace(',','.'));if(u.toLowerCase()==='w')p=p/ftp*100;bl.push(nb({n:nm,min:pd(d),pct:Math.round(p)}))});
  if(grp)bl.forEach(b=>grp.b.push(b));else for(let i=0;i<rp;i++)bl.forEach(b=>B.push({...b,n:b.n+(rp>1?' ('+(i+1)+'/'+rp+')':'')}))});
 fl();if(!B.length)throw Error('no se han encontrado bloques con duración e intensidad (formato esperado: "- 10m 55%")');return B}
function pZwo(x){const d=new DOMParser().parseFromString(x,'application/xml');if(d.querySelector('parsererror'))throw Error('XML no válido');const w=d.querySelector('workout');if(!w)throw Error('el archivo no contiene <workout>');const B=[];
 const g=(e,a)=>{const v=parseFloat(e.getAttribute(a));return isNaN(v)?null:v},pw=(e,o,l,h)=>{const a=g(e,o),lo=g(e,l),hi=g(e,h);return a!=null?a:lo!=null&&hi!=null?(lo+hi)/2:lo!=null?lo:hi!=null?hi:null},pc=v=>v==null?null:Math.round(v*100),rg=(e,l,h)=>{const lo=g(e,l),hi=g(e,h);return lo!=null&&hi!=null&&lo!==hi?Math.round(lo*100)+'–'+Math.round(hi*100)+' % FTP (se usa la media)':''};
 const ev=e=>{const t=e.querySelector('textevent');return t?' '+t.getAttribute('message'):''},sec=a=>a==null?null:a/60;
 [...w.children].forEach(e=>{const t=e.tagName;
  if(/^(Warmup|Cooldown|Ramp|SteadyState)$/i.test(t)){const p=pc(pw(e,'Power','PowerLow','PowerHigh'));B.push(nb({n:(/cool/i.test(t)?'Enfriamiento':/warm/i.test(t)?'Calentamiento':zn(p).replace(/^—$/,'Bloque'))+ev(e),min:sec(g(e,'Duration')),pct:p,obs:rg(e,'PowerLow','PowerHigh')}))}
  else if(/^IntervalsT$/i.test(t)){const r=g(e,'Repeat')||1,on=pc(pw(e,'OnPower','PowerOnLow','PowerOnHigh')),off=pc(pw(e,'OffPower','PowerOffLow','PowerOffHigh'));for(let i=0;i<r;i++){B.push(nb({n:'Intervalo '+(i+1)+'/'+r,min:sec(g(e,'OnDuration')),pct:on}));B.push(nb({n:'Recuperación',min:sec(g(e,'OffDuration')),pct:off}))}}
  else if(/^FreeRide$/i.test(t))B.push(nb({n:'Libre',min:sec(g(e,'Duration'))}))});
 if(!B.length)throw Error('sin bloques reconocibles');return B}
function pMrc(x){const i=x.search(/\[COURSE DATA\]/i);if(i<0)throw Error('falta [COURSE DATA]');const R=x.slice(i).split(/\r?\n/).slice(1).map(l=>l.trim().split(/\s+/).map(Number)).filter(r=>r.length>=2&&!r.some(isNaN)),B=[];
 for(let k=1;k<R.length;k++){const dm=R[k][0]-R[k-1][0];if(dm<=0)continue;const p=Math.round((R[k][1]+R[k-1][1])/2),l=B[B.length-1];if(l&&l.pct===p&&R[k][1]===R[k-1][1])l.min+=dm;else B.push(nb({min:dm,pct:p}))}
 if(!B.length)throw Error('sin bloques');return B}
const IW=[[/vo2|z6/i,114],[/umbral|threshold|z5/i,100],[/sweet|\bss\b|z4/i,92],[/paso|tempo|z3/i,82],[/z2|resisten|endurance/i,66],[/z1|recup/i,50]];
function pNL(t){const B=[],N=[],num=s=>parseFloat(String(s).replace(',','.')),tk=(t.match(/(\d+(?:[.,]\d+)?)\s*km(?!\s*(?:al?|de)\s*\d)/i)||[])[1],th=(t.match(/(\d+(?:[.,]\d+)?)\s*(?:h|horas?)(?![a-z])/i)||[])[1];
 const re=/(\d+(?:[.,]\d+)?)\s*km\s*(?:al?|de)\s*(\d+(?:[.,]\d+)?)\s*%\s*(?:a ritmo de|a ritmo|en|a)?\s*([^;.\n]*)/gi;let m,km=0,i=0;
 while((m=re.exec(t))){i++;const tx=m[3],w=IW.find(z=>z[0].test(tx)),mn=(tx.match(/(\d+)\s*min/i)||[])[1];km+=num(m[1]);B.push(nb({n:'Puerto '+i,km:num(m[1]),sl:num(m[2]),pct:w?w[1]:null,min:mn?+mn:null,obs:tx.trim()}));if(!w)N.push('Puerto '+i+': intensidad no reconocida')}
 if(tk&&num(tk)>km+.5)B.push(nb({n:'Resto de la ruta',km:Math.round((num(tk)-km)*10)/10}));
 if(!B.length)throw Error('no se han identificado segmentos (ej.: "10 km al 6 % a ritmo de paso")');
 N.push('Faltan duración e intensidad de algunos bloques: introdúcelas tú, no se estiman.');return{B,N,tot:th?Math.round(num(th)*60):''}}
/* ---------- v211 · paradas en las fuentes de la etapa (solo si llegan «srcs»; sin ellas, el cálculo es el de la v210) ----------
   srcs: [{km, tm (min en movimiento), tipo (fuente|pueblo|bar), n, rev, mid (nº de puerto si cae a mitad)}] */
const RES_MIN=15,LIM_CH=.1,q05=x=>Math.round(x*2)/2;
/* mínimas paradas; a igualdad, menos paradas a mitad de puerto; a igualdad, la fuente más lejana */
function paradas(srcs,T,Lh,V){
 const S=srcs.filter(s=>s.tm>0&&s.tm<T).slice().sort((a,b)=>a.tm-b.tm),N=S.length,cap=V/Lh*60,best=new Array(N+1);
 const edge=(t0,j)=>{const leg=(j<N?S[j].tm:T)-t0;return{short:Math.max(0,leg-cap),low:Math.max(0,leg+RES_MIN-cap)}};
 const less=(a,b)=>{for(const k of['short','low','n','mid'])if(Math.abs(a[k]-b[k])>1e-9)return a[k]<b[k];return false};
 const from=(t0,i0)=>{let b=null;for(let j=N;j>=i0;j--){const e=edge(t0,j),nx=j<N?best[j]:null,c={short:e.short+(nx?nx.short:0),low:e.low+(nx?nx.low:0),n:nx?nx.n+1:0,mid:nx?nx.mid+(S[j].mid?1:0):0,next:j};
   if(!b||less(c,b))b=c}return b};
 for(let i=N-1;i>=0;i--)best[i]=from(S[i].tm,i+1);
 const out=[];let c=from(0,0);while(c&&c.next<N){out.push(Object.assign({t:S[c.next].tm},S[c.next]));c=best[c.next]}
 return out}
/* reparto de agua y mezcla en cada bidón a lo largo de la etapa; bags: {índice de parada: nº de bolsa} */
function bidones(Z,bots,caps,Lh,T,bags,bag,tbEnd){
 const big=caps[1]>=caps[0]?1:0,sm=1-big,B=caps.map((c,i)=>({cap:c,ml:bots[i]?bots[i].ml:0,ch:bots[i]?bots[i].ch:0,e:bots[i]?bots[i].e||0:0}));
 let order=[0,1],t=0,ok=true,bagEnd=tbEnd;
 const drink=ml=>order.forEach(i=>{const b=B[i],x=Math.min(ml,b.ml);if(x>0){const k=(b.ml-x)/b.ml;b.ml-=x;b.ch*=k;b.e*=k;ml-=x}});
 const lvl=(b,need)=>need>b.ml+1?Math.max(b.ml,Math.min(b.cap,Math.ceil(need/b.cap*4-1e-6)/4*b.cap)):b.ml;
 const out=Z.map((z,k)=>{
  drink(Lh*(z.t-t)/60);t=z.t;
  const need=Lh*((k+1<Z.length?Z[k+1].t:T)-z.t+RES_MIN)/60,left=B.map(b=>b.ml),n=bags[k]||0,L=left.slice();let j=-1,fill=big;
  if(n&&bag){const fit=i=>(B[i].ch+bag.ch)/B[i].cap<=LIM_CH+1e-9&&(B[i].e+bag.e)/B[i].cap<=EVc+1e-9;
   const c=[0,1].sort((a,b)=>B[a].ml-B[b].ml||B[a].cap-B[b].cap).filter(fit);
   if(!c.length)ok=false;else j=c[0]}
  if(j>=0){const o=1-j;L[j]=B[j].cap;L[o]=lvl(B[o],need-L[j])}
  else{const cc=i=>B[i].ml>1?B[i].ch/B[i].ml:0;fill=cc(big)>cc(sm)+.001?sm:big;const o=1-fill; /* v221: el agua, primero al bidón sin CH */
   L[fill]=lvl(B[fill],Math.min(B[fill].cap,need-B[o].ml));L[o]=lvl(B[o],need-L[fill])}
  const add=L[0]+L[1]-left[0]-left[1];B.forEach((b,i)=>b.ml=L[i]);
  if(j>=0){const o=1-j,start=Math.max(z.t,bagEnd);B[j].ch+=bag.ch;B[j].e+=bag.e;
   order=B[o].ml>0&&B[o].ch/B[o].ml>.02&&z.t<bagEnd-1?[o,j]:[j,o];bagEnd=start+caps[j]/Lh*60}
  else{const cc=i=>B[i].ml?B[i].ch/B[i].ml:0;order=cc(sm)>cc(big)+.001?[sm,big]:[big,sm]}
  return{left,level:L,add,bagAt:j,fill,first:order[0],conc:B.map(b=>({ch:b.ml?b.ch/b.ml*100:0,e:b.ml?b.e/b.ml*100:0})),eIn:B.map(b=>b.e)}});
 return{ok,out}}
const nivel=(ml,cap)=>{const r=ml/cap;return r<=.02?'vacío':r<=.26?'un cuarto':r<=.51?'hasta la mitad':r<=.76?'tres cuartos':'lleno'};
const legFalta=(Z,T,Lh,V)=>{let t=0,m=0;Z.concat([{t:T}]).forEach(z=>{m+=Math.max(0,Lh*(z.t-t)/60-V);t=z.t});return m};
/* ---------- motor ---------- */
function plan(B,p){
 /* v211: el día de una etapa con GPX, sus tramos se calculan con sus fuentes en todos los apartados (aff-hoja.js) */
 if(!p.srcs&&window.AFFHOJA&&window.AFFHOJA.para){const h=window.AFFHOJA.para(B);if(h)p=Object.assign({},p,h)}
 if(window.AVEX)window.AVEX.sync();
 const T=B.reduce((a,b)=>a+b.min,0),tl=[];let t0=0;B.forEach(b=>{tl.push({...b,s:t0,e:t0+b.min});t0+=b.min});
 const blk=t=>tl.find(b=>t>=b.s&&t<b.e)||tl[tl.length-1],nxt=t=>tl.find(b=>b.s>t),caps=p.combo.split('+').map(Number),V=caps[0]+caps[1],cMin=Math.min(...caps);
 /* Reglas del modo por duración: líquido por nivel de calor y ratio maltodextrina:fructosa según CH/h */
 /* v233: agua aceptada según tu sudoración (aff-sudor.js); sin ella, la de siempre por nivel de calor */
 const Lg=LHT[+p.calor]||LHT[1],SU=window.AFFSUD&&AFFSUD.agua?AFFSUD.agua(+p.calor,T,Lg):null,Lh=SU?SU.lh:Lg,RT=p.ch>60?.8:.5,NMX=EVc*NAg,W=Lh*T/60,R=+p.rf||0,Z=p.srcs&&p.srcs.length?paradas(p.srcs,T,Lh,V):null,nRef=Z?Z.length:R>0?Math.floor((T-1)/R):0,Wp=Z?Math.min(W,Math.max(V,W-legFalta(Z,T,Lh,V))):Math.min(W,V*(1+nRef)),Ctot=Math.round(p.ch*T/60),NaT=(+p.na||0)*T/60;
 const hardAny=tl.some(b=>b.pct>=89),wt=b=>b.pct>=89?1.15:b.pct>=76?1:.9,cw=tl.reduce((a,b)=>a+wt(b)*b.min,0),target=t=>Ctot*tl.reduce((a,b)=>a+wt(b)*Math.max(0,Math.min(t,b.e)-b.s),0)/cw;
 /* bidones iniciales */
 const vi=Math.min(V,Wp),tb=vi/Lh*60,b1=Math.min(caps[0],vi),bots=[{cap:caps[0],ml:b1},{cap:caps[1],ml:vi-b1}].filter(b=>b.ml>0);
 const mx=+p.mx>0?+p.mx:90;let Dc0=Math.min(.09*vi,Math.min(p.ch,mx)*tb/60),m0=fl5(Dc0/(MDc+RT*FRc)),f0=fl5(RT*m0);
 let Dc=0;const setB=m=>{const ff=fl5(RT*m);bots.forEach(b=>{const sh=b.ml/vi;b.m=r5(m*sh);b.f=r5(ff*sh);b.ch=b.m*MDc+b.f*FRc});Dc=bots.reduce((a,b)=>a+b.ch,0)};setB(m0);
 /* bolsas */
 const bt=cMin/Lh*60,bagT=[],bagOn=!!p.bx&&T>240&&(Z?true:R>0)&&nRef>=1;let bag=null,nbag=0;const bagS={};
 if(bagOn){const mk=e=>{const mm=fl5(Math.min((60-e)/(1+RT),.095*cMin/(MDc+RT*FRc))),ff=fl5(RT*mm);return{m:mm,f:ff,e,w:mm+ff+e,ch:mm*MDc+ff*FRc,na:e*NAg}};bag=mk(2.5);nbag=Math.min(4,nRef,Math.ceil(Math.max(0,Ctot*.4-Dc)/bag.ch));if(Z){let t0=tb;const n0=nbag;nbag=0;const worst=Object.assign({},bag,{e:fl5(EVc*cMin)});
  for(let k=0;k<n0;k++){const free=Z.map((z,i)=>i).filter(i=>!bagS[i]),cand=free.filter(i=>Z[i].t<=t0).reverse().concat(free.filter(i=>Z[i].t>t0));
   const at=cand.find(i=>Math.max(Z[i].t,t0)<T-bt*.5&&(bagS[i]=nbag+1,bidones(Z,bots,caps,Lh,T,bagS,worst,tb).ok||(delete bagS[i],false)));
   if(at==null)break;const q=Math.max(Z[at].t,t0);bagT.push(q);nbag++;t0=q+bt}}
 else{let t0=tb;const n0=nbag;nbag=0;for(let k=0;k<n0;k++){const rp=Math.ceil(t0/R-1e-9)*R;if(rp>=T-bt*.5)break;bagT.push(rp);nbag++;t0=rp+bt}}if(nbag&&NaT>0){const eb=Math.max(2.5,Math.min(10,fl5(EVc*cMin),r5(Math.max(0,NaT-NMX*vi)/nbag/NAg)));bag=mk(eb)}}
 const ov=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c)),dd=(a,b)=>{let x=Dc*ov(a,b,0,tb)/tb;bagT.forEach(q=>x+=bag.ch*ov(a,b,q,q+bt)/bt);return x};
 /* tomas */
 const sl=[];for(let t=10;t<T-4;t+=20)sl.push({t,a:t-10,b:Math.min(T,t+10)});
 sl.forEach(s=>{s.dr=dd(s.a,s.b);const n=nxt(s.t),c=blk(s.t);s.c=c;s.hard=c.pct>=89||!!(n&&n.s-s.t<=10&&n.pct>=89);s.late=s.a>=tb-1e-9;s.gel=s.t>=60&&(s.hard||s.late);s.sol=!s.hard||(s.t<60&&c.pct<89);s.u=null});
 const XK=Object.keys(CAT).filter(k=>CAT[k].x),used={g30:0,g45:0,gua:0},nH=Math.ceil(T/60),hh=[];XK.forEach(k=>used[k]=0);
 for(let h=0;h<nH;h++){const a=h*60,b=Math.min(T,a+60),hd=tl.reduce((x,k)=>x+(k.pct>=89?ov(a,b,k.s,k.e):0),0);hh.push({a,len:b-a,hf:hd/(b-a)})}
 const mhf=hh.reduce((x,h)=>x+h.hf*h.len,0)/T;hh.forEach(h=>{h.tg=Math.min(mx*h.len/60,p.ch*h.len/60*Math.max(.92,Math.min(1.08,1+.16*(h.hf-mhf))))});
 /* v221: sólidos en bloques suaves y geles donde se permiten; una vez vacíos los bidones, el gel va por delante de sumar guayabas */
 const SPR=Math.max(25,.2*p.ch),isGel=k=>k==='g30'||k==='g45'||(CAT[k].x&&CAT[k].t==='gel'),opts=s=>[null].concat(s.sol?['gua']:[],s.gel?['g30','g45']:[],XK.filter(k=>isGel(k)?s.gel:s.sol));
 const cost=(k,s)=>(isGel(k)?(s.hard?.75:.4):s.late?1.5:.75)-(CAT[k].x?.1:0);
 const run=()=>{let carry=0;const xl={},pk=[],tot=[];XK.forEach(k=>xl[k]=CAT[k].u);sl.forEach(s=>{s.dr=dd(s.a,s.b)});
  hh.forEach((H,hi)=>{const S=sl.filter(s=>Math.floor(s.a/60)===hi);if(!S.length)return;
   const dh=S.reduce((x,s)=>x+s.dr,0),need=H.tg-dh+Math.max(-15,Math.min(15,carry)),room=mx*H.len/60-dh,nab=+p.na>0?p.na*H.len/60:1e9,cur=[],xc={};let b={d:1e9,c:null,sum:0};
   const rec=(i,sum,n,na)=>{if(i===S.length){const d=Math.abs(need-sum)+n+Math.max(0,na-nab)*.02;if(d<b.d)b={d,c:cur.slice(),sum};return}
    opts(S[i]).forEach(k=>{const c=k?CAT[k].ch:0,xk=k&&CAT[k].x;if(k&&sum+c>room+.01)return;if(xk&&(xc[k]||0)>=xl[k])return;cur[i]=k;if(xk)xc[k]=(xc[k]||0)+1;rec(i+1,sum+c,n+(k?cost(k,S[i]):0),na+(k?CAT[k].na:0));if(xk)xc[k]--})};
   rec(0,0,0,0);carry+=H.tg-dh-b.sum;if(H.len===60)tot.push(dh+b.sum);
   if(b.c)b.c.forEach((k,i)=>{if(!k)return;pk.push([S[i],k]);if(CAT[k].x)xl[k]--})});
  return{pk,dev:Math.abs(carry)+(tot.length>1?Math.max(0,Math.max(...tot)-Math.min(...tot)-SPR)*.5:0)}};
 /* bidones al máximo; se recortan como mucho un 10 % y solo si así cuadra mejor el total o el máximo por hora */
 {let bm=m0,bs=1e9;for(let m=m0;m>=.9*m0-1e-9;m-=.5){setB(m);const d=run().dev+(m0?(m0-m)/m0*30:0);if(d<bs-1e-6){bs=d;bm=m}}
  setB(bm);run().pk.forEach(([s,k])=>{s.u=k;used[k]++})}
 /* sodio y evolytes (máx. 0,6 g/100 ml en bebidas con CH) */
 const gelNa=Object.keys(used).reduce((a,k)=>a+used[k]*(CAT[k].na||0),0),bagNa=nbag*(bag?bag.na:0),eNeed=Math.max(0,(NaT-gelNa-bagNa)/NAg);
 bots.forEach(b=>{b.mx=fl5(EVc*b.ml)});const eMax=bots.reduce((a,b)=>a+b.mx,0);let eTot=r5(Math.min(eNeed,eMax));
 bots.forEach(b=>{b.e=Math.min(r5(eTot*b.ml/vi),b.mx);b.na=b.e*NAg});eTot=bots.reduce((a,b)=>a+b.e,0);const NaIni=eTot*NAg;
 /* cronología */
 const ev=[],ml0=sl.map(s=>Lh*(s.b-s.a)/60);let fu=0;
 ev.push({t:0,b:tl[0].n,p:'Salida con '+bots.length+' bidón(es) preparado(s)',q:'',ch:0,ml:0,na:0});
 let FL=null;
 if(Z){FL=bidones(Z,bots,caps,Lh,T,bagS,bag,tb).out;
  Z.forEach((z,k)=>{const x=FL[k],bn=bagS[k]&&x.bagAt>=0?bagS[k]:0,nb_=i=>'bidón '+caps[i]+': '+(x.level[i]>x.left[i]+1?nivel(x.level[i],caps[i]):'sin añadir')+(x.bagAt===i?' con la bolsa '+bn:'');
   const txt=[1,0].map(nb_);
   ev.push({t:z.t,b:blk(z.t).n,p:'Rellenar agua · km '+f(z.km,1)+(z.n?' ('+z.n+')':'')+(bn?' + disolver bolsa '+bn:''),km:z.km,lug:z.n||'',q:'añade '+f(Math.ceil(x.add/100-1e-6)/10,1)+' L · '+txt.join(' · '),ch:0,ml:0,na:0,ref:1,how:txt.join(' · '),stop:k})})}
 else for(let k=1;k<=nRef;k++)if(k*R<T&&fu<Wp)ev.push({t:k*R,b:blk(k*R).n,p:'Rellenar agua'+(bagT.indexOf(k*R)>-1?' + disolver bolsa '+(bagT.indexOf(k*R)+1):''),q:bagT.indexOf(k*R)>-1?'1 bolsa':'',ch:0,ml:0,na:0,ref:1});
 sl.forEach((s,i)=>{const ml=Math.max(0,Math.min(ml0[i],Wp-fu));fu+=ml;const na=NaIni*(ov(s.a,s.b,0,tb)/tb)+(()=>{let x=0;bagT.forEach(q=>x+=bag.na*ov(s.a,s.b,q,q+bt)/bt);return x})();
  ev.push({t:s.t,b:s.c.n,p:s.dr>0.5?'Bebida con CH':'Agua',q:Math.round(ml)+' ml',ch:s.dr,ml,na});
  if(s.u)ev.push({t:s.t,b:s.c.n,p:CAT[s.u].n,q:'1 ud.',ch:CAT[s.u].ch,ml:0,na:CAT[s.u].na,sol:s.u})});
 ev.sort((a,b)=>a.t-b.t);if(window.AVNA)window.AVNA.addPills(ev,+p.na||0,T,t=>blk(t).n);
 /* v260: con ruta en la sesión, las tomas sólidas salen de las bajadas (mismas cantidades; t0 guarda el minuto original) */
 if(typeof p.mueve==='function'){p.mueve(ev);ev.sort((a,b)=>a.t-b.t)}
 /* v211: sales de Evolytes en los rellenos sin bolsa (opcionales: solo suman si se activan); cuentan para el máximo de 4 bolsas */
 let sales=null;
 if(Z){const miss=NaT-ev.reduce((a,e)=>a+e.na,0),doses=[];
  if(miss>=(window.AVNA?window.AVNA.TH:150)){const free=Z.map((z,k)=>k).filter(k=>!(bagS[k]&&FL[k].bagAt>=0)&&FL[k].level[FL[k].fill]>FL[k].left[FL[k].fill]+1&&Z[k].t<T-15).slice(0,Math.max(0,4-nbag));let rem=miss/NAg,left=free.length;
   free.forEach(k=>{const x=FL[k],big=x.fill,mx=fl5(EVc*x.level[big]-x.eIn[big]),g=Math.min(mx,Math.max(.5,q05(rem/left)));left--;
    if(g>=.5&&rem>.25){/* el bidón con sales se bebe primero; en la última parada solo cuenta lo que da tiempo a beber antes de meta */
     const fr_=k===Z.length-1?Math.min(1,Lh*(T-Z[k].t)/60/x.level[big]):1;
     doses.push({stop:k,g,na:g*NAg*fr_,full:g*NAg,cap:caps[big],conc:(x.eIn[big]+g)/x.level[big]*100});rem-=g*fr_}})}
  const tot_=doses.reduce((a,d)=>a+d.na,0);sales={on:!!p.sales,doses,na:tot_,miss,rest:Math.max(0,miss-tot_)};
  if(p.sales)doses.forEach((d,i)=>{const a=Z[d.stop].t,b=d.stop+1<Z.length?Z[d.stop+1].t:T;let L_=ev.filter(e=>!e.ref&&e.ml>0&&e.t>=a&&e.t<b);if(!L_.length)L_=ev.filter(e=>!e.ref&&e.ml>0).slice(-1);
   L_.forEach(e=>e.na+=d.na/L_.length);const r_=ev.find(e=>e.ref&&e.stop===d.stop);r_.q+=' · sales '+(i+1)+' ('+f(d.g,1)+' g Evolytes) en el '+d.cap;r_.how+=' · sales: '+f(d.g,1)+' g de Evolytes en el '+d.cap})}const CH=ev.reduce((a,e)=>a+e.ch,0),NA=ev.reduce((a,e)=>a+e.na,0),LQ=ev.reduce((a,e)=>a+e.ml,0),avg=CH/(T/60);
 const byH={},byB={};ev.forEach(e=>{if(!e.ch)return;const h=Math.floor(e.t/60)+1;byH[h]=(byH[h]||0)+e.ch;byB[e.b]=(byB[e.b]||0)+e.ch});
 const V_=[],ck=(ok,t,soft)=>V_.push({ok,t,soft});
 ck(Math.abs(avg-p.ch)<=Math.max(.05*p.ch,4),'CH/h: objetivo '+f(p.ch,1)+', obtenido '+f(avg,1)+' ('+(avg>=p.ch?'+':'')+f(avg-p.ch,1)+' g/h)');
 const hv=Object.keys(byH).map(h=>[+h,byH[h],(+h)*60<=T]),hmax=Math.max(...hv.map(x=>x[1])),fv=hv.filter(x=>x[2]&&(x[0]-1)*60+60<=T).map(x=>x[1]),spread=fv.length>1?Math.max(...fv)-Math.min(...fv):0;
 ck(p.ch<=mx,'Objetivo '+f(p.ch,1)+' g/h '+(p.ch<=mx?'dentro del máximo ordinario ('+mx+' g/h)':'supera el máximo ordinario ('+mx+' g/h): se planifica con tope de '+mx+' g/h (no se compensa en otras horas)'));
 ck(hmax<=mx+.5,'Máximo por hora: '+f(hmax,1)+' g (límite '+mx+' g) · reparto: '+hv.map(x=>f(x[1],1)).join(' / ')+' g');
 ck(spread<=SPR,'Diferencia entre horas completas: '+f(spread,1)+' g (máx. admitida '+f(SPR)+' g: una guayaba o un gel enteros)');
 ck(!ev.some(e=>e.sol==='gua'&&blk(e.t0??e.t).pct>=89),'Coherencia con la intensidad: sin sólidos en bloques ≥ Sweet Spot');
 ck(!ev.some(e=>e.sol&&isGel(e.sol)&&!sl.some(s=>s.t===(e.t0??e.t)&&s.gel)),'Geles: ninguno en la primera hora; después, al acabarse el CH de los bidones (≈ '+hm(tb)+' h) o en esfuerzos ≥ Sweet Spot');
 ck(true,'Tomas viables: máx. 1 producto sólido por toma (cada 20 min)');
 ck(Math.abs(CH-Ctot)<=Math.max(.05*Ctot,4*T/60),'CH totales: objetivo '+Ctot+' g, planificado '+Math.round(CH)+' g ('+(CH>=Ctot?'+':'')+Math.round(CH-Ctot)+' g)');
 ck(Dc>=.88*(m0*MDc+f0*FRc),'Bidones de salida: '+f(Dc,0)+' g de CH de '+f(m0*MDc+f0*FRc,0)+' posibles');
 ck(bots.every(b=>b.ml<=b.cap),'Capacidad de bidones: '+bots.map(b=>b.ml.toFixed(0)+'/'+b.cap+' ml').join(' · '));
 const cc=vi?Dc/vi*100:0,cb=bag?bag.ch/cMin*100:0;ck(cc<=10&&cb<=10,'Concentración: bidones '+f(cc,1)+' g/100 ml'+(bag?', bolsa disuelta '+f(cb,1)+' g/100 ml':'')+' (máx. 10)');
 ck(bots.every(b=>!b.e||b.e/b.ml*100<=EVc*100+1e-9)&&(!bag||bag.e/cMin*100<=EVc*100+1e-9),'Evolytes ≤ 0,6 g/100 ml (bebidas con CH): bidones '+bots.map(b=>f(b.e/b.ml*100,2)).join(' / ')+(bag?', bolsa disuelta '+f(bag.e/cMin*100,2):'')+' g/100 ml');
 ck(true,'Ratio maltodextrina:fructosa '+(RT>.5?'1:0,8 (más de 60 g/h)':'2:1 (hasta 60 g/h)'));
 ck(!bag||bag.w<=60,'Polvo por bolsa: '+(bag?f(bag.w,1)+' g (máx. 60)':'sin bolsas'));ck(nbag<=4,'Bolsas: '+nbag+' (máx. 4)');ck(nbag===0||!!p.bx,'Bolsa extra: '+(p.bx?(nbag?nbag+' bolsa(s) en el plan (máx. 4)':T>240?'activada, pero no hacen falta o no hay recarga de agua tras vaciar los bidones':'activada, pero solo se usa en salidas de más de 4 h'):'desactivada, sin bolsas'));
 ck(Object.values(used).every(Number.isInteger),'Productos comerciales en unidades completas: '+used.g30+' Gel30, '+used.g45+' Gel45, '+used.gua+' guayaba'+XK.filter(k=>used[k]).map(k=>', '+used[k]+' '+CAT[k].n).join(''));
 if(XK.some(k=>used[k]))ck(XK.every(k=>used[k]<=CAT[k].u),'Productos extra dentro de las unidades disponibles: '+XK.filter(k=>used[k]).map(k=>used[k]+'/'+CAT[k].u+' '+CAT[k].n+(CAT[k].nac?'':' (sin sodio indicado: no se atribuye)')).join(' · '));
 ck(NaT===0||NA>=.8*NaT,NaT?'Sodio ≥ 80 % del objetivo: objetivo '+Math.round(NaT)+' mg, planificado '+Math.round(NA)+' mg ('+(NA>=NaT?'+':'')+Math.round(NA-NaT)+' mg)'+(NA<NaT?'; el resto va en sales extra (checklist)':''):'Sodio: sin objetivo definido ('+Math.round(NA)+' mg planificados)',1);
 if(Z){let t_=0,k_=0;Z.concat([{t:T,km:null}]).forEach(z=>{const m=Lh*(z.t-t_)/60-V;if(m>1)ck(false,'Agua: entre '+(k_?'el km '+f(k_,1):'la salida')+' y '+(z.km!=null?'el km '+f(z.km,1):'meta')+' faltan ≈'+Math.round(m)+' ml: no hay fuente marcada antes');else if(m+Lh*RES_MIN/60>1)ck(false,'Agua: llegas '+(z.km!=null?'al km '+f(z.km,1):'a meta')+' con menos de '+RES_MIN+' min de reserva',1);t_=z.t;k_=z.km})}
 if(sales&&sales.on&&sales.doses.length)ck(nbag+sales.doses.length<=4,'Bolsas contando las de sales: '+(nbag+sales.doses.length)+' (máx. 4)');
 ck(Wp>=W-1,'Agua: necesitas '+Math.round(W)+' ml, disponibles '+Math.round(Wp)+' ml'+(Wp<W-1?' → faltan '+Math.round(W-Wp)+' ml (sin puntos de recarga suficientes)':''));
 ck(ev.every((e,i)=>e.t>=0&&e.t<=T&&(i===0||e.t>=ev[i-1].t)),'Cronología coherente: '+ev.length+' eventos entre 0 y '+f(T)+' min');
 const OUT={agua:{calor:+p.calor,T,base:Lg},T,tl,Ctot,CH,NA,NaT,LQ,avg,bots,bag,nbag,used,XK,naH:+p.na||0,eTot,vi,Lh,W,Wp,ev,byH,byB,val:V_,nRef,R,Dc,m0:bots.reduce((a,b)=>a+b.m,0),f0:bots.reduce((a,b)=>a+b.f,0)};
 if(Z){OUT.sales=sales;OUT.caps=caps;OUT.stops=Z.map((z,k)=>{const x=FL[k],d=sales.doses.findIndex(d=>d.stop===k);return Object.assign({},z,x,{bag:x.bagAt>=0?bagS[k]||0:0,dose:d<0?null:Object.assign({n:d+1},sales.doses[d])})})}
 return OUT}
/* ---------- checklist pre-salida (lo consume aff-core.js a través de chkItems) ---------- */
function items(){if(!RES)return null;const r=RES,L=[];
 r.bots.forEach((b,i)=>{const pr=[b.m?f(b.m,1)+' g maltodextrina':'',b.f?f(b.f,1)+' g fructosa':'',b.e?f(b.e,1)+' g Evolytes':''].filter(Boolean).join(' + ');L.push('Bidón '+(i+1)+' ('+b.cap+' ml): '+Math.round(b.ml)+' ml de agua'+(pr?' · '+pr:''))});
 if(r.used.g30)L.push('Gel30 × '+r.used.g30);if(r.used.g45)L.push('Gel45 × '+r.used.g45);if(r.used.gua)L.push('Guayaba × '+r.used.gua);r.XK.forEach(k=>{if(r.used[k])L.push(CAT[k].n+' × '+r.used[k])});{const pg={};r.ev.filter(e=>e.pill).forEach(e=>pg[e.p]=(pg[e.p]||0)+1);Object.keys(pg).forEach(n=>L.push(n+' × '+pg[n]+' (pastillas de sales)'))}
 if(r.bag)for(let k=0;k<r.nbag;k++)L.push('Bolsa '+(k+1)+': '+f(r.bag.m,1)+' g maltodextrina + '+f(r.bag.f,1)+' g fructosa + '+f(r.bag.e,1)+' g Evolytes ('+f(r.bag.w,1)+' g)');
 if(r.sales&&r.sales.on)r.sales.doses.forEach((d,i)=>L.push('Sales '+(i+1)+': '+f(d.g,1)+' g Evolytes (bidón '+d.cap+', en la parada '+(d.stop+1)+')'));
 const rl=r.ev.filter(e=>e.ref);if(rl.length)L.push('Rellenos de agua previstos: '+rl.length);
 rl.forEach(e=>L.push('Hacia el min '+Math.round(e.t)+' ('+hm(e.t)+' h): '+e.p));
 const al=window.AVNA?window.AVNA.alarm(r.ev,r.naH,r.T):null,sal=al?al.txt:'Sin objetivo de sodio definido (la pauta aporta '+Math.round(r.NA)+' mg)';
 return{L,sal,info:'Según entrenamiento · '+f(r.T/60,1)+' h · '+f(r.avg,0)+' g CH/h · sodio '+Math.round(r.NA)+' mg · líquido '+Math.round(r.LQ)+' ml'}}
function ptext(){if(!RES)return'';const r=RES,L=[],ln=e=>hm(e.t)+' · '+e.p+(e.q?' · '+e.q:'')+(e.ch?' · '+f(e.ch,1)+' g CH':'')+(e.na?' · '+Math.round(e.na)+' mg Na':'');
 L.push('PAUTA SEGÚN ENTRENAMIENTO · '+f(r.T/60,1)+' h · '+f(r.avg,0)+' g CH/h · sodio '+Math.round(r.NA)+' mg · líquido '+Math.round(r.LQ)+' ml','','PREPARACIÓN');
 r.bots.forEach((b,i)=>L.push('- Bidón '+(i+1)+' ('+b.cap+' ml): '+Math.round(b.ml)+' ml · '+f(b.m,1)+' g maltodextrina + '+f(b.f,1)+' g fructosa + '+f(b.e,1)+' g Evolytes ('+f(b.ch,1)+' g CH · '+Math.round(b.na)+' mg Na)'));
 if(r.bag)for(let k=0;k<r.nbag;k++)L.push('- Bolsa '+(k+1)+': '+f(r.bag.m,1)+' g maltodextrina + '+f(r.bag.f,1)+' g fructosa + '+f(r.bag.e,1)+' g Evolytes ('+f(r.bag.w,1)+' g)');
 if(r.sales&&r.sales.on)r.sales.doses.forEach((d,i)=>L.push('- Sales '+(i+1)+': '+f(d.g,1)+' g Evolytes'));
 const pr=[];Object.keys(r.used).forEach(k=>{if(r.used[k])pr.push(r.used[k]+' × '+CAT[k].n)});if(pr.length)L.push('- '+pr.join(' · '));
 L.push('','CRONOLOGÍA (h:mm)');r.ev.forEach(e=>L.push(ln(e)));
 const al=window.AVNA?window.AVNA.alarm(r.ev,r.naH,r.T):null;if(al)L.push('','SODIO: '+al.txt);return L.join('\n')}
/* v221: ruta de Pacing cargada aquí: se calcula con sus fuentes mientras los tramos sean los suyos */
function setRuta(k,name,ch){ST.ruta=k||'';if(name)ST.name=name;if(+ch>0){if(ST.chPrev==null)ST.chPrev=ST.p.ch;setCh(ch)}sv()} /* el CH/h guardado vuelve al cargar otra cosa */
function setCh(v){ST.p.ch=v;sv();const e=root.querySelector('input[data-p="ch"]');if(e)e.value=v;sumT()}
let RSIG='';
const rutaDe=B=>ST.ruta&&window.AFFHOJA&&AFFHOJA.ruta?AFFHOJA.ruta(ST.ruta,B):null;
/* al volver a Avituallamiento, si han cambiado las fuentes en Pacing se recalcula */
document.addEventListener('aff-view',e=>{try{if(!e.detail||e.detail.n!==1||!ST.ruta||!RES)return;const x=rutaDe(ST.B);if(x&&JSON.stringify(x)!==RSIG)regen();else{info();if(window.AVRUTA)AVRUTA.draw()}}catch(x){console.error('Ruta de Pacing',x)}});
/* v233: la misma pauta con los mismos datos (solo cambia el agua aceptada) */
/* v235: quita la pauta cargada (tramos, nombre, ruta y su CH/h); se conservan bidones, calor y demás parámetros */
function quitar(){ST.txt='';ST.desc='';ST.tot='';MSG='';LAST=null;load([],'')}
function agua(){if(RES&&LAST){RES=plan(...LAST);out()}}
function regen(){const g=root.querySelector('[data-a="go"]');if(g)g.click()}
window.AFA={quitar,setRuta,setCh,regen,agua,ruta:()=>ST.ruta||'',ch:()=>+ST.p.ch||0,nivel,plan,pText,pZwo,pMrc,pNL,items,text:ptext,res:()=>RES,stale:()=>{if(RES){RES=null;out()}}};
/* ---------- interfaz ---------- */
const tot=()=>ST.B.reduce((a,b)=>a+(+b.min||0),0);
function validate(){const e=[];if(!ST.B.length)e.push('Añade al menos un bloque.');ST.B.forEach((b,i)=>{if(!(+b.min>0))e.push('Bloque '+(i+1)+': falta la duración.');if(b.pct===null||b.pct===''||isNaN(+b.pct))e.push('Bloque '+(i+1)+': falta la intensidad (%FTP).')});
 if(ST.mode==='man'&&ST.B.length){if(!(+ST.tot>0))e.push('Indica la duración total estimada.');else if(Math.abs(tot()-ST.tot)>5)e.push('La suma de bloques ('+f(tot())+' min) difiere '+f(Math.abs(tot()-ST.tot))+' min de la duración total (máx. ±5).')}
 if(!(+ST.p.ch>0))e.push('Indica el objetivo de CH/h.');return e}
const mm1=x=>f(+x,(+x%1)?1:0);
const bsmall=(b,t0)=>{const d=+b.min||0;return(d>0?hm(t0)+'–'+hm(t0+d)+' · ':'')+(b.pct===null||b.pct===''||isNaN(+b.pct)?'sin intensidad':f(+b.pct)+' % FTP · '+zn(+b.pct))};
function barHtml(){const Bk=ST.B.filter(b=>+b.min>0);if(!Bk.length)return'';const Tm=Bk.reduce((a,b)=>a+(+b.min),0),W=320,H=64,seen={};let x=0,sv='';
 Bk.forEach(b=>{const w=(+b.min)/Tm*W,ok=!(b.pct===null||b.pct===''||isNaN(+b.pct)),p=ok?+b.pct:null,h=ok?Math.round(6+Math.min(150,p)*.38):10,z=zi(p);seen[z]=1;
  sv+='<rect x="'+x.toFixed(1)+'" y="'+(H-h)+'" width="'+Math.max(.5,w-1).toFixed(1)+'" height="'+h+'" rx="2" fill="'+zcol(p)+'"/>';
  if(w>=22)sv+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-3)+'" font-size="8" text-anchor="middle" fill="#0F110F" font-family="Space Mono,monospace">'+f(+b.min)+'′</text>';x+=w});
 const Z=Object.keys(seen).map(Number).sort((a,b)=>a-b);
 return'<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Estructura de la salida por zonas" style="display:block">'+sv+'</svg><div class="u-leg" style="margin-top:10px">'+Z.map(z=>'<span><i style="background:'+(z<0?'#8E8E8A':ZC[z])+'"></i>'+(z<0?'Sin intensidad':ZN[z][1])+'</span>').join('')+'</div>'}
function hdrs(){let t0=0;ST.B.forEach((b,i)=>{const m=root.querySelector('.u-m[data-bi="'+i+'"]');if(m){const a=m.querySelector('.u-r .t b'),s=m.querySelector('.u-r .t small'),k=m.querySelector('.u-r .kc'),z=m.querySelector('.u-zd');
  if(a)a.textContent=b.n;if(s)s.textContent=bsmall(b,t0);if(k)k.textContent=(+b.min>0?mm1(b.min):'—')+'′';if(z)z.style.background=zcol(b.pct)}t0+=(+b.min||0)});
 const bar=$('aaBar');if(bar)bar.innerHTML=barHtml();const c=$('aaCnt');if(c)c.textContent=ST.B.length+(ST.B.length===1?' bloque · ':' bloques · ')+hm(tot())+' h'}
function info(){const e=$('aaInfo');if(e)e.innerHTML='Duración de los bloques: <b>'+f(tot())+' min</b> ('+hm(tot())+' h)'+(ST.mode==='man'&&+ST.tot?' · declarada '+f(+ST.tot)+' min':'')+' · distancia: '+f(ST.B.reduce((a,b)=>a+(+b.km||0),0),1)+' km'+rutaTxt()}
function rutaTxt(){if(!ST.ruta||!window.AFFHOJA||!AFFHOJA.ruta)return'';const x=AFFHOJA.ruta(ST.ruta,ST.B);
 return'<br>'+(!x?'⚠ Los tramos ya no son los de Pacing: sin fuentes, rellena cada '+esc(ST.p.rf)+' min. Envía la ruta otra vez.':x.srcs?'Ruta de Pacing: los rellenos van en tus fuentes (km '+x.srcs.map(s=>f(s.km,1)).join(' · ')+').':'Ruta de Pacing sin fuentes marcadas: rellena cada '+esc(ST.p.rf)+' min.')}
const clearOpen=()=>{if(U.open)Object.keys(U.open).forEach(k=>{if(/^b\d+$/.test(k))delete U.open[k]})};
const naOf=()=>window.AVNAR[Math.min(2,Math.max(0,+ST.p.calor||0))][2];
function R(){const p=ST.p,imp=ST.mode==='imp',I=(k,l,ph)=>`<label class="u-fld"><span class="u-eb">${l}</span><input class="u-in" data-p="${k}" inputmode="decimal"${ph?' placeholder="'+ph+'"':''} value="${esc(p[k]??'')}"></label>`;
 const ci=Math.min(2,Math.max(0,+p.calor||0)),sw=(on)=>`aria-checked="${on?'true':'false'}"`;
 let t0=0;
 root.innerHTML=`<div class="glass-card u-card gap"><div class="u-h"><h2>Entrenamiento</h2><span>.zwo · .mrc · texto</span></div><div class="u-s">
 <div class="u-seg" role="group" aria-label="Origen del entrenamiento"><button type="button" data-a="mi" aria-pressed="${imp}">${ic('download',15)}Desde Intervals.icu</button><button type="button" data-a="mm" aria-pressed="${!imp}">${ic('pen',15)}Ruta manual</button></div>`+
 (imp?`<div class="u-drop"><span style="color:var(--acc);display:grid">${ic('upload',22)}</span><div class="t">Archivo del entrenamiento<small>.zwo, .mrc/.erg o texto</small></div><label class="u-b">${ic('upload',15)}Elegir<input type="file" id="aaF" accept=".zwo,.xml,.mrc,.erg,.txt" hidden></label></div><label class="u-fld"><span class="u-eb">o pega el texto del entrenamiento</span><textarea id="aaT" class="u-in" rows="12" spellcheck="false" placeholder="- 10m 55%&#10;- 4x 8m 105% 4m 55%">${esc(ST.txt)}</textarea></label><div class="u-a"><button class="u-b p" type="button" data-a="lt">${ic('file',15)}Cargar texto</button></div><p class="u-note">Se leen las duraciones y la intensidad (%FTP o vatios, con tu FTP de abajo) tal como vienen en el archivo.</p>`
 :`<label class="u-fld"><span class="u-eb">Describe la ruta</span><textarea id="aaD" class="u-in" rows="6" spellcheck="false" placeholder="Salida de 130 km, con tres puertos. Primero de 10 km al 6 % a ritmo de paso; ...">${esc(ST.desc)}</textarea></label><div class="u-a"><button class="u-b p" type="button" data-a="nl">Interpretar</button><button class="u-b" type="button" data-a="ad">${ic('plus',15)} Bloque</button></div>`)+
 `<p class="u-note" id="aaMsg" ${MSG.startsWith('⚠')?'style="color:var(--coral);font-weight:600"':''}>${esc(MSG)}</p></div></div>
 <div class="glass-card u-card gap"><div class="u-h"><h2>Parámetros</h2><span id="aaSum">CH ${esc(p.ch)} g/h · ${CALN[ci]}</span></div><div class="u-s">
 <div class="u-g2">${I('ch','CH objetivo (g/h)')}<div class="u-fld"><span class="u-eb">Sodio objetivo (auto)</span><div class="u-fixed"><b id="naAuto">${naOf()} mg/h</b></div></div>${I('rf','Recarga de agua cada (min)','0 = sin')}${I('mx','Máx. CH por hora (g)')}${I('ftp','FTP (W)')}</div>
 <div class="u-ctl"><span class="u-lb">Bidones</span><div class="u-seg" role="group" aria-label="Tamaño de los bidones">${['550+750','550+550','750+750'].map(c=>`<button type="button" data-pk="combo" data-v="${c}" aria-pressed="${p.combo===c}">${c.replace('+',' + ')}</button>`).join('')}</div></div>
 <div class="u-ctl"><div class="u-sh"><span class="u-lb">Calor <small>fija el líquido y el sodio</small></span><span id="liqAuto" class="u-hint" style="font-family:'Space Mono',ui-monospace,monospace">${LHT[ci]} ml/h</span></div><div class="u-opts" role="group" aria-label="Calor">${['snow','thermo','sun'].map((n,i)=>`<button type="button" class="u-opt" data-pk="calor" data-v="${i}" aria-pressed="${ci===i}">${ic(n)}<b>${['Fresco','Templado','Caluroso'][i]}</b></button>`).join('')}</div></div>
 <div class="u-sw"><div class="t"><b>Bolsa extra de CH</b><small>hasta 4 bolsas; requiere recarga de agua</small></div><button class="u-switch" type="button" role="switch" data-pk="bx" ${sw(p.bx)} aria-label="Bolsa extra de CH"></button></div>
 </div></div>
 <div class="glass-card u-card gap"><div class="u-h"><h2>Estructura</h2><span id="aaCnt">${ST.B.length}${ST.B.length===1?' bloque':' bloques'} · ${hm(tot())} h</span></div><div class="u-s">
 ${ST.B.length?'<div id="aaBar">'+barHtml()+'</div>':''}${NOTES.length?'<p class="u-note">'+NOTES.map(esc).join('<br>')+'</p>':''}
 ${ST.mode==='man'?`<label class="u-fld"><span class="u-eb">Duración total estimada (min)</span><input class="u-in" data-t="1" inputmode="decimal" value="${esc(ST.tot)}"></label>`:''}
 ${ST.B.length?'<div class="u-ml">'+ST.B.map((b,i)=>{const s=t0;t0+=(+b.min||0);return acc('b'+i,false,`<span class="u-zd" style="background:${zcol(b.pct)}"></span><div class="t"><b>${esc(b.n)}</b><small>${esc(bsmall(b,s))}</small></div><span class="kc">${+b.min>0?mm1(b.min):'—'}′</span>`,
  `<label class="u-fld"><span class="u-eb">Nombre</span><input class="u-in" data-i="${i}" data-f="n" value="${esc(b.n)}"></label><div class="u-g4" style="margin-top:8px">${[['min','Min'],['pct','%FTP'],['km','Km'],['sl','Pend. %']].map(([k,l])=>`<label class="u-fld"><span class="u-eb">${l}</span><input class="u-in" data-i="${i}" data-f="${k}" inputmode="decimal" value="${esc(b[k]??'')}"></label>`).join('')}</div><div class="u-fa"><button class="u-ib" type="button" data-a="up" data-i="${i}" aria-label="Subir">${ic('up',16)}</button><button class="u-ib" type="button" data-a="dn" data-i="${i}" aria-label="Bajar">${ic('down',16)}</button><span class="sp"></span><button class="u-ib d" type="button" data-a="rm" data-i="${i}" aria-label="Eliminar">${ic('trash',16)}</button></div>`,` data-bi="${i}"`)}).join('')+'</div>':'<p class="u-note">Sin bloques todavía.</p>'}
 <p class="u-note" id="aaInfo"></p><div class="u-a"><button class="u-b" type="button" data-a="ad">${ic('plus',15)} Bloque</button></div><button class="u-add" type="button" data-a="go"><span>${ic('check',13)}</span>Generar plan</button></div></div><div id="aaOut"></div>`;info();out()}
/* modelo de resultado para la tarjeta común (aff-avit-ui.js) */
function vmAuto(r){const al=window.AVNA?window.AVNA.alarm(r.ev,r.naH,r.T):null,ok=r.val.every(v=>v.ok||v.soft),pr=[];
 if(r.used.gua)pr.push(r.used.gua+' guayaba');if(r.used.g30)pr.push(r.used.g30+' Gel30');if(r.used.g45)pr.push(r.used.g45+' Gel45');r.XK.forEach(k=>{if(r.used[k])pr.push(r.used[k]+' '+esc(CAT[k].n))});
 const nU=Object.values(r.used).reduce((a,x)=>a+x,0),pills=r.ev.filter(e=>e.pill).length,nrf=r.ev.filter(e=>e.ref).length,ch=s=>'<span class="u-chip s">'+s+'</span>';
 const chips=[ch(r.bots.length+(r.bots.length===1?' bidón':' bidones'))];if(r.nbag)chips.push(ch(r.nbag+(r.nbag===1?' bolsa':' bolsas')));chips.push(ch(nrf+(nrf===1?' relleno de agua':' rellenos de agua')));chips.push(ch(pr.join(' + ')||'Sin productos'));if(pills)chips.push(ch(pills+(pills===1?' pastilla':' pastillas')));chips.push(ch('Ratio '+(+ST.p.ch>60?'1:0,8':'2:1')));
 return{auto:true,T:r.T,right:hm(r.T)+' h · según entrenamiento',CH:r.CH,avg:r.avg,Ctot:r.Ctot,tgt:+ST.p.ch,NA:r.NA,naH:r.naH,ML:r.LQ,Lh:r.Lh,nUnits:nU,chips,ev:r.ev,mx:+ST.p.mx>0?+ST.p.mx:90,ok,checks:r.val,warns:[],al,note:''}}
function out(){const o=$('aaOut');if(!o)return;if(!RES){o.innerHTML='';rf();return}
 o.innerHTML=U.result?U.result(vmAuto(RES)):'';rf()}
function load(B,n,N){ST.B=B;ST.ruta='';if(ST.chPrev!=null){ST.p.ch=ST.chPrev;ST.chPrev=null}ST.name=n||'';NOTES=N||[];RES=null;clearOpen();if(ST.mode==='imp')ST.tot=Math.round(tot());sv();R()}
const sumT=()=>{const s=$('aaSum');if(s)s.textContent='CH '+(ST.p.ch||'—')+' g/h · '+CALN[Math.min(2,Math.max(0,+ST.p.calor||0))]};
root.addEventListener('input',e=>{const t=e.target;if(t.dataset.p){ST.p[t.dataset.p]=t.value;sv();if(t.dataset.p==='ch')sumT();return}if(t.dataset.t){ST.tot=t.value;sv();info();return}if(t.id==='aaT'){ST.txt=t.value;sv();return}if(t.id==='aaD'){ST.desc=t.value;sv();return}
 if(t.dataset.f){const b=ST.B[+t.dataset.i];if(!b)return;const k=t.dataset.f;b[k]=k==='n'?t.value:t.value.trim()===''?(k==='min'||k==='pct'?null:''):parseFloat(t.value.replace(',','.'));sv();hdrs();info()}});
root.addEventListener('change',e=>{const t=e.target;
 if(t.id==='aaF'&&t.files[0]){const fl=t.files[0],rd=new FileReader();rd.onload=()=>{try{const x=String(rd.result),ex=fl.name.split('.').pop().toLowerCase(),B=ex==='zwo'||ex==='xml'?pZwo(x):ex==='mrc'||ex==='erg'?pMrc(x):pText(x,+ST.p.ftp||297);MSG=B.length+' bloques leídos de '+fl.name;load(B,fl.name,B.some(b=>b.pct==null)?['Hay bloques sin intensidad en el archivo: indica el %FTP.']:[])}catch(er){MSG='⚠ '+er.message;R()}};rd.readAsText(fl);t.value=''}});
root.addEventListener('click',e=>{
 const pk=e.target.closest('[data-pk]');
 if(pk){const k=pk.dataset.pk;
  if(k==='bx'){ST.p.bx=!ST.p.bx;pk.setAttribute('aria-checked',String(!!ST.p.bx))}
  else{ST.p[k]=pk.dataset.v;[].forEach.call(pk.parentNode.children,b=>b.setAttribute('aria-pressed',String(b===pk)));
   if(k==='calor'){ST.p.na=window.AVNAR[+pk.dataset.v][2];const a=$('naAuto'),l=$('liqAuto');if(a)a.textContent=ST.p.na+' mg/h';if(l)l.textContent=LHT[+pk.dataset.v]+' ml/h';sumT()}}
  sv();return}
 const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,i=+t.dataset.i;
 if(a==='mi'||a==='mm'){ST.mode=a==='mi'?'imp':'man';MSG='';sv();R()}
 else if(a==='lt'){try{const B=pText($('aaT').value,+ST.p.ftp||297);MSG=B.length+' bloques leídos del texto';load(B,'texto',[])}catch(er){MSG='⚠ '+er.message;R()}}
 else if(a==='nl'){try{const r=pNL($('aaD').value);ST.tot=r.tot;MSG=r.B.length+' segmentos interpretados. Revísalos y completa los datos que faltan.';load(r.B,'ruta',r.N)}catch(er){MSG='⚠ '+er.message;R()}}
 else if(a==='ad'){ST.B.push(nb({n:'Bloque '+(ST.B.length+1)}));if(U.open)U.open['b'+(ST.B.length-1)]=true;sv();R()}
 else if(a==='rm'){ST.B.splice(i,1);RES=null;clearOpen();sv();R()}
 else if(a==='up'&&i>0||a==='dn'&&i<ST.B.length-1){const j=a==='up'?i-1:i+1;[ST.B[i],ST.B[j]]=[ST.B[j],ST.B[i]];clearOpen();sv();R()}
 else if(a==='go'){const er=validate();if(er.length){MSG='⚠ '+er.join(' ');RES=null;R();return}MSG='';try{const BB=ST.B.map(b=>({...b,min:+b.min,pct:+b.pct})),rx=rutaDe(BB);RSIG=JSON.stringify(rx);LAST=[BB,{...ST.p,...(rx||{}),ch:+ST.p.ch,calor:+ST.p.calor,rf:+ST.p.rf||0,na:+ST.p.na||0}];if(window.AFFCD)AFFCD.para(LAST[1],AFFCD.fechaDe(ST.ruta));RES=plan(...LAST);R();$('aaOut').scrollIntoView({behavior:'smooth'})}catch(x){MSG='⚠ Error de cálculo: '+x.message;R()}}});
R();
}catch(e){console.error('AvitAuto',e);const r=document.getElementById('avAutoRoot');if(r)r.innerHTML='<div class="card"><p class="note" style="color:var(--coral)">Error al iniciar: '+e.message+'</p></div>'}})();
;
/* ---------- selector de modo y enlaces con aff-core.js ---------- */
(function(){try{
const $=id=>document.getElementById(id),KM='avmode',sw=$('avMode'),d=$('avDur'),a=$('avAuto');
if(!sw||!d||!a)return;
let M='dur';try{if(localStorage.getItem(KM)==='auto')M='auto'}catch(e){}
const rf=()=>{try{if(typeof window.chk==='function')window.chk()}catch(e){}};
function ap(){d.hidden=M!=='dur';a.hidden=M!=='auto';[].forEach.call(sw.querySelectorAll('button'),b=>b.setAttribute('aria-pressed',b.dataset.m===M));rf()}
function set(m){M=m==='auto'?'auto':'dur';try{localStorage.setItem(KM,M)}catch(e){}ap()}
/* El checklist (aff-core.js) pide sus datos a chkItems: según el modo, los da el motor por duración o el automático */
const o=window.chkItems;
if(typeof o==='function')window.chkItems=function(){return M==='auto'?(window.AFA&&window.AFA.items?window.AFA.items():null):o.apply(this,arguments)};
/* La antigua pestaña «Avituallamiento automático» (id 12) ya no existe: cualquier llamada a tab(12) abre este apartado en modo automático */
const t0=window.tab;
if(typeof t0==='function')window.tab=function(n){if(n===12){set('auto');n=1}return t0.call(this,n)};
sw.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)set(b.dataset.m)});
window.AVMODE={get:()=>M,set};
ap();
}catch(e){console.error('Avituallamiento',e)}})();

;
/* ---------- v82 · modo «Por duración»: sodio por calor, productos extra y copiar pauta ---------- */
(function(){try{
if(typeof S==='undefined'||typeof window.calc!=='function')return;
const $=id=>document.getElementById(id),NAR=window.AVNAR,fm=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',','),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),U=window.AVUI||{},ic=U.ic||(()=>'');
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
/* --- sodio según calor: sin selector; el objetivo (mg/h) lo fija el calor elegido (estimación, sin test de sudor) --- */
const tp=$('temp'),nCtl=$('n')&&$('n').closest('.ctl'),tc=tp&&tp.closest('.ctl'),tLab=tc&&tc.querySelector('.lab');
if(nCtl)nCtl.style.display='none';
let naB=null;if(tLab){naB=document.createElement('b');naB.id='avNaB';tLab.appendChild(naB)}
function setRange(t){const R=NAR[t]||NAR[1];S.n=R[2];const n=$('n');if(n){n.min=R[0];n.max=R[1];n.value=R[2]}if(naB)naB.innerHTML='<small style="font-weight:400">Na</small> '+R[2]+' mg/h'}
if(tp)tp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setRange(+b.dataset.v)},true);
{setRange(+S.temp||0);try{sync()}catch(e){}}
/* --- productos extra (se guardan en S.extras, dentro de la clave «avit») --- */
const exAll=()=>Array.isArray(S.extras)?S.extras:(S.extras=[]);
function exAct(gelsOn){const t=today();return exAll().filter(x=>x&&x.t!=='sal'&&x.on!==false&&+x.ch>0&&Math.floor(+x.u)>0&&(!x.hasta||x.hasta>=t)&&(gelsOn===undefined||gelsOn||x.t!=='gel')).map(x=>({id:x.id,n:x.n,t:x.t,ch:+x.ch,na:x.na===''||x.na==null?null:+x.na,r:x.r||'',u:Math.floor(+x.u)}))}
function exPills(){const t=today();return exAll().filter(x=>x&&x.t==='sal'&&x.on!==false&&+x.na>0&&Math.floor(+x.u)>0&&(!x.hasta||x.hasta>=t)).map(x=>({id:x.id,n:x.n,na:+x.na,u:Math.floor(+x.u)}))}
function syncCat(){const C=window.AVCAT;Object.keys(C).forEach(k=>{if(C[k]&&C[k].x)delete C[k]});exAct().forEach(x=>{C[x.id]={n:x.n,ch:x.ch,na:x.na||0,nac:x.na!=null,x:1,t:x.t,r:x.r,u:x.u}})}
/* búsqueda de sólidos por hora: la misma que la del motor original (mismo orden y puntuación) ampliada con los extras */
function pick(c,s,XS){const GN=s.gels!=='n',P=[];
 if(s.gels==='a'||s.gels==='30')P.push({k:'g30',ch:30,na:100,mx:3,p:1.5});if(s.gels==='a'||s.gels==='45')P.push({k:'g45',ch:45,na:460,mx:2,p:1.5});P.push({k:'gua',ch:23,na:0,mx:GN?3:4,p:1.5});
 XS.forEach(x=>P.push({k:x.id,ch:x.ch,na:x.na||0,mx:4,p:1.3,x:1}));
 const left={};XS.forEach(x=>left[x.id]=x.u);let cum=0,tgt=0;
 c.H.forEach(x=>{tgt+=Math.max(0,s.r*x.len-x.dch);let best=null;const cnt={};
  const rec=(i,n,ch)=>{if(i===P.length){const sc=Math.abs(cum+ch-tgt)+P.reduce((a,q)=>a+(cnt[q.k]||0)*q.p,0);if(!best||sc<best.sc)best={sc,ch,cnt:Object.assign({},cnt)};return}
   const q=P[i],mx=q.x?Math.min(q.mx,left[q.k]):q.mx;for(let a=0;a<=mx&&n+a<=4;a++){cnt[q.k]=a;rec(i+1,n+a,ch+a*q.ch)}cnt[q.k]=0};
  rec(0,0,0);const ex={};let exNa=0;XS.forEach(q=>{const n=best.cnt[q.id]||0;if(n){ex[q.id]=n;left[q.id]-=n;exNa+=n*(q.na||0)}});
  x.sol={sc:best.sc,g30:best.cnt.g30||0,g45:best.cnt.g45||0,gua:best.cnt.gua||0,ch:best.ch,ex};cum+=best.ch;x.gna=x.sol.g30*100+x.sol.g45*460+exNa})}
const calc0=window.calc;
window.calc=function(s){const c=calc0.apply(this,arguments);syncCat();const XS=exAct(s.gels!=='n');if(!XS.length)return c;
 pick(c,s,XS);
 /* sodio: se recalcula el reparto de Evolytes con los mismos máximos que el motor original (sin forzar más aportes) */
 const H=c.H,gelNa=H.reduce((a,x)=>a+x.gna,0);let need=Math.max(0,(s.n*c.h-gelNa)/142.4);
 const cand=c.C.filter(q=>q.bag||(q.i<2&&q.ty!=='w'));
 cand.forEach(q=>{const lim=(q.ty==='na'&&!q.bag?1:0.6)*q.vol/100;q.mx=Math.floor(Math.min(lim,q.bag?60-q.m-q.f:99)*2)/2;q.e=0});
 let act=cand.filter(q=>q.mx>0);
 for(let it=0;it<8&&need>0.05&&act.length;it++){const V=act.reduce((a,q)=>a+q.vol,0);let used=0;act.forEach(q=>{const g=Math.min(need*q.vol/V,q.mx-q.e);q.e+=g;used+=g});need-=used;act=act.filter(q=>q.mx-q.e>0.01)}
 cand.forEach(q=>{q.e=Math.min(r5(q.e),q.mx);q.na=q.e*142.4});
 H.forEach(x=>{x.dna=x.ps.reduce((a,p)=>a+p.ml/p.c.vol*p.c.na,0);x.ch=x.sol.ch+x.dch;x.na=x.gna+x.dna});
 c.total=H.reduce((a,x)=>a+x.ch,0);c.na=H.reduce((a,x)=>a+x.na,0);
 c.cnt={g30:H.reduce((a,x)=>a+x.sol.g30,0),g45:H.reduce((a,x)=>a+x.sol.g45,0),gua:H.reduce((a,x)=>a+x.sol.gua,0),ex:{}};
 H.forEach(x=>Object.keys(x.sol.ex).forEach(id=>c.cnt.ex[id]=(c.cnt.ex[id]||0)+x.sol.ex[id]));return c};
/* --- interfaz de productos extra --- */
let XT='gel';
const det=document.createElement('div');det.id='avExtra';det.className='glass-card u-card';
const XBODY='<p class="u-note">Para productos temporales que no están en el catálogo fijo. Solo hace falta el tipo y los g de CH por unidad; ratio y sodio son opcionales (si no los indicas, no se atribuye sodio). Las pastillas de sales no llevan CH: indica su sodio por unidad; son indivisibles y solo se colocan donde falte sodio. El plan los usa cuando encajan igual o mejor que los habituales, hasta las unidades indicadas y siempre en unidades completas. Se aplican a los dos modos.</p>'+
 '<div id="xList"></div><div class="u-ctl" style="margin:10px 0"><span class="u-eb">Tipo</span><div class="u-opts" id="xT" role="group" aria-label="Tipo de producto"><button type="button" class="u-opt" data-xt="gel" aria-pressed="true">'+ic('droplet')+'<b>Gel / masticable</b></button><button type="button" class="u-opt" data-xt="sol" aria-pressed="false">'+ic('bar')+'<b>Sólido blando</b></button><button type="button" class="u-opt" data-xt="sal" aria-pressed="false">'+ic('pill')+'<b>Pastilla de sales</b></button></div></div>'+
 '<div class="u-g2"><label class="u-fld" style="grid-column:1/-1"><span class="u-eb">Nombre</span><input class="u-in" id="xN" placeholder="p. ej. Gel prueba"></label><label class="u-fld"><span class="u-eb">CH por unidad (g)</span><input class="u-in" id="xC" inputmode="decimal"></label><label class="u-fld"><span class="u-eb">Unidades</span><input class="u-in" id="xU" inputmode="numeric" value="2"></label><label class="u-fld"><span class="u-eb">Sodio por unidad (mg)</span><input class="u-in" id="xS" inputmode="decimal" placeholder="vacío = no indicado"></label><label class="u-fld"><span class="u-eb">Ratio</span><select class="u-in" id="xR"><option value="">No indicado</option><option>2:1</option><option>1:0,8</option><option>1:1</option></select></label><label class="u-fld" style="grid-column:1/-1"><span class="u-eb">Disponible hasta</span><input class="u-in" id="xH" type="date"></label></div>'+
 '<button class="u-add" data-xa="add" type="button" style="margin-top:14px"><span>'+ic('plus',13)+'</span>Añadir producto</button><p class="u-note" id="xM" style="margin-top:8px"></p>';
det.innerHTML=U.acc?U.acc('ex',false,'<div class="t"><b class="u-eb">Productos extra</b><small id="xCnt" class="u-hint"></small></div>',XBODY):'<b>Productos extra</b> <small id="xCnt"></small>'+XBODY;
const mode=$('avMode');if(mode)mode.insertAdjacentElement('afterend',det);
function exList(){const t=today(),L=exAll();$('xCnt').textContent=L.length?(exAct().length+exPills().length)+' activo(s) de '+L.length:'ninguno';
 $('xList').innerHTML=L.length?L.map(x=>{const cad=x.hasta&&x.hasta<t,on=x.on!==false;return '<div class="u-xrow"><div class="u-sw"><div class="t"><b>'+esc(x.n)+'</b><small>'+(x.t==='sal'?'Pastilla de sales · '+fm(+x.na)+' mg Na por unidad · indivisible':(x.t==='gel'?'Gel / masticable':'Sólido blando')+' · '+fm(+x.ch,1)+' g CH · '+(x.r||'ratio no indicado')+' · '+(x.na===''||x.na==null?'sodio no indicado':fm(+x.na)+' mg Na'))+(x.hasta?' · hasta '+x.hasta.split('-').reverse().join('/')+(cad?' (caducado)':''):'')+'</small></div><button class="u-switch" type="button" role="switch" data-xa="on" data-id="'+x.id+'" aria-checked="'+on+'" aria-label="Activo"></button></div><div class="u-fa"><label class="u-fld" style="flex-direction:row;align-items:center;gap:8px"><span class="u-eb">Unidades</span><input class="u-in" data-xa="u" data-id="'+x.id+'" inputmode="numeric" value="'+esc(x.u)+'"></label><span class="sp"></span><button class="u-ib d" type="button" data-xa="rm" data-id="'+x.id+'" aria-label="Eliminar">'+ic('trash',16)+'</button></div></div>'}).join(''):'<p class="u-note" style="margin-bottom:6px">Sin productos extra.</p>'}
function exChanged(){syncCat();exList();try{render()}catch(e){}if(window.AFA&&window.AFA.stale)window.AFA.stale()}
det.addEventListener('click',e=>{
 const xt=e.target.closest('[data-xt]');
 if(xt){XT=xt.dataset.xt;[].forEach.call(xt.parentNode.children,b=>b.setAttribute('aria-pressed',String(b===xt)));const sal=XT==='sal';$('xC').disabled=sal;$('xR').disabled=sal;if(sal){$('xC').value='';$('xR').value=''}$('xS').placeholder=sal?'obligatorio (mg)':'vacío = no indicado';return}
 const b=e.target.closest('[data-xa]');if(!b)return;const a=b.dataset.xa,id=b.dataset.id;
 if(a==='rm'){S.extras=exAll().filter(x=>x.id!==id);exChanged()}
 else if(a==='on'){const x=exAll().find(q=>q.id===id);if(x){x.on=x.on===false;exChanged()}}
 else if(a==='add'){const n=$('xN').value.trim(),ch=parseFloat($('xC').value.replace(',','.')),u=parseInt($('xU').value,10),na=$('xS').value.trim()===''?'':parseFloat($('xS').value.replace(',','.')),m=$('xM'),er=[];
  if(!n)er.push('falta el nombre');const sal=XT==='sal';if(sal){if(!(na>0&&na<=2000))er.push('indica el sodio por pastilla (1–2000 mg)')}else{if(!(ch>0&&ch<=120))er.push('indica los g de CH por unidad (0–120)');if(na!==''&&!(na>=0&&na<=2000))er.push('sodio entre 0 y 2000 mg')}if(!(u>0&&u<=(sal?40:20)))er.push('indica las unidades (1–'+(sal?40:20)+')');
  if(er.length){m.textContent='⚠ '+er.join('; ')+'.';return}
  exAll().push({id:'x'+Date.now().toString(36)+Math.floor(Math.random()*36).toString(36),n:n.slice(0,40),t:XT,ch:sal?0:ch,u,na,r:sal?'':$('xR').value,hasta:$('xH').value||'',on:true});
  ['xN','xC','xS','xH'].forEach(i=>$(i).value='');$('xU').value='2';$('xR').value='';m.textContent='Añadido: '+n+'.';exChanged()}});
det.addEventListener('change',e=>{const t=e.target,id=t.dataset.id;if(t.dataset.xa==='u'){const x=exAll().find(q=>q.id===id),v=parseInt(t.value,10);if(x&&v>=0&&v<=(x.t==='sal'?40:20)){x.u=v;exChanged()}}});
syncCat();exList();
/* --- chkItems del modo por duración: extras y alarma de sodio (mg y momento, sin sugerir más Evolytes) --- */
const o2=window.chkItems;
if(typeof o2==='function')window.chkItems=function(){const D=o2.apply(this,arguments);if(!D||(window.AVMODE&&window.AVMODE.get()==='auto'))return D;
 if(typeof LASTC!=='undefined'&&LASTC){const c=LASTC,ex=c.cnt&&c.cnt.ex?Object.keys(c.cnt.ex):[];
  if(ex.length){const i=D.L.findIndex(l=>/^(Bolsa |Rellenos|Hacia)/.test(l));const add=ex.map(id=>((window.AVCAT[id]||{}).n||id)+' × '+c.cnt.ex[id]);if(i<0)D.L.push.apply(D.L,add);else D.L.splice.apply(D.L,[i,0].concat(add))}
  const ev=window.AVCRONO?window.AVCRONO.build(c):null,al=ev&&window.AVNA?window.AVNA.alarm(ev,+S.n,c.h*60):null;if(al)D.sal=al.txt;if(ev){const pg={};ev.filter(e=>e.pill).forEach(e=>pg[e.p]=(pg[e.p]||0)+1);const ad=Object.keys(pg).map(n=>n+' × '+pg[n]+' (pastillas de sales)');if(ad.length){const i=D.L.findIndex(l=>/^(Bolsa |Rellenos|Hacia)/.test(l));if(i<0)D.L.push.apply(D.L,ad);else D.L.splice.apply(D.L,[i,0].concat(ad))}}}
 return D};
/* --- copiar pauta (los dos modos) --- */
function copy(txt,b){const e=b.querySelector('em')||b,lab=e.innerHTML,done=()=>{e.textContent='Copiado ✓';setTimeout(()=>{e.innerHTML=lab},1600)},fb=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){b.textContent='No se pudo copiar';setTimeout(()=>{b.innerHTML=lab},1600)}document.body.removeChild(ta)};
 try{navigator.clipboard.writeText(txt).then(done,fb)}catch(e){fb()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.dataset.copy==='auto'?(window.AFA&&window.AFA.text?window.AFA.text():''):(window.AVEX&&window.AVEX.textDur?window.AVEX.textDur():'');if(t)copy(t,b)});
window.AVEX={sync:syncCat,post:function(){},pick,active:exAct,pills:exPills,setRange,calc0};
}catch(e){console.error('Avituallamiento v82',e)}})();
;
/* ---------- Cronología de ingesta del modo «Por duración» (v81) ----------
   Se construye con el resultado de calc() (LASTC) sin tocar aff-core.js: cada hora se reparte en tomas de ~20 min
   y la cronología suma exactamente lo mismo que «Qué tomar cada hora» (CH, sodio y líquido).
   v107: el resultado se pinta con la tarjeta común de aff-avit-ui.js (AVUI.result). */
(function(){try{
const $=id=>document.getElementById(id),fm=(x,d=0)=>(Math.round(x*10**d)/10**d).toString().replace('.',','),hmm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0'),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NAME={g30:'Gel30',g45:'Gel45',gua:'Guayaba'},CA=()=>window.AVCAT||{};
function crono(c){
 const ev=[],bd=p=>p.c.bag?'bidón nuevo de '+p.c.cap+' ml (bolsa '+p.c.bag+')':p.c.i<2?'bidón '+(p.c.i+1)+(p.c.ty==='w'?' (agua)':p.c.ty==='na'?' (solo Evolytes)':''):'bidón de agua';
 ev.push({t:0,p:'Salida con bidones preparados',q:c.I.map(b=>b.cap).join('+')+' ml',ch:0,ml:0,na:0});
 c.H.forEach((H,k)=>{
  const a=k*60,len=H.len*60,nS=Math.max(1,Math.round(H.len*3)),sl=len/nS,tot=H.ps.reduce((s,p)=>s+p.ml,0),per=tot/nS,Q=H.ps.map(p=>({p,rem:p.ml,st:p.st}));
  const sol=[];['g30','g45','gua'].forEach(x=>{for(let i=0;i<H.sol[x];i++)sol.push(x)});Object.keys(H.sol.ex||{}).forEach(id=>{for(let i=0;i<H.sol.ex[id];i++)sol.push(id)});
  for(let j=0;j<nS;j++){
   const t0=a+j*sl;
   sol.forEach((x,i)=>{if(Math.floor(i*nS/sol.length)===j)ev.push({t:Math.round(t0),p:NAME[x]||(CA()[x]||{}).n||x,q:'1 ud.',ch:CA()[x].ch,ml:0,na:CA()[x].na||0})});
   let need=per;
   while(need>1e-6&&Q.length){
    const q=Q[0],take=Math.min(q.rem,need),tt=Math.round(t0+(per-need)/per*sl);
    if(q.st){ev.push({t:tt,p:q.p.c.bag?'Rellenar con agua y disolver bolsa '+q.p.c.bag:'Rellenar con agua',q:q.p.c.bag?'1 bolsa · '+q.p.c.cap+' ml':q.p.c.cap+' ml',ch:0,ml:0,na:0,ref:1});q.st=false}
    ev.push({t:tt,p:(q.p.c.ch>0?'Bebida CH':q.p.c.e>0?'Bebida Evolytes':'Agua')+' · '+bd(q.p),q:fm(take)+' ml',ch:take/q.p.c.vol*q.p.c.ch,ml:take,na:take/q.p.c.vol*q.p.c.na});
    q.rem-=take;need-=take;if(q.rem<1e-6)Q.shift()}
  }
  Q.forEach(q=>{if(q.st)ev.push({t:Math.round(a+len),p:'Rellenar con agua',q:'',ch:0,ml:0,na:0,ref:1})});
 });
 ev.sort((x,y)=>x.t-y.t);if(window.AVNA)window.AVNA.addPills(ev,+S.n,c.h*60);return ev}
function vmDur(c,ev){
 const CH=ev.reduce((s,e)=>s+e.ch,0),NA=ev.reduce((s,e)=>s+e.na,0),NP=ev.reduce((s,e)=>s+(e.pill?e.na:0),0),ok=Math.abs(CH-c.total)<0.6&&Math.abs(NA-NP-c.na)<1.5;
 const C=CA(),nm=id=>(C[id]||{}).n||id,ex=c.cnt&&c.cnt.ex?Object.keys(c.cnt.ex):[],T=c.h*60,al=window.AVNA?window.AVNA.alarm(ev,+S.n,T):null,diff=c.total-c.T,pct=c.T>0?Math.abs(diff)/c.T*100:0;
 const pr=[];if(c.cnt.gua)pr.push(c.cnt.gua+' guayaba');if(c.cnt.g30)pr.push(c.cnt.g30+' Gel30');if(c.cnt.g45)pr.push(c.cnt.g45+' Gel45');ex.forEach(id=>pr.push(c.cnt.ex[id]+' '+esc(nm(id))));
 const pills=ev.filter(e=>e.pill).length,ch=s=>'<span class="u-chip s">'+s+'</span>',chips=[ch(c.I.length+(c.I.length===1?' bidón':' bidones'))];
 if(c.nb)chips.push(ch(c.nb+(c.nb===1?' bolsa':' bolsas')));chips.push(ch(c.refills+(c.refills===1?' relleno de agua':' rellenos de agua')));chips.push(ch(pr.join(' + ')||'Sin productos'));if(pills)chips.push(ch(pills+(pills===1?' pastilla':' pastillas')));chips.push(ch('Ratio '+(S.r>60?'1:0,8':'2:1')));
 const unk=ex.filter(id=>!C[id]||!C[id].nac||!C[id].r);if(unk.length)chips.push('<span class="u-chip w">Extras sin sodio o ratio indicado: no se atribuye ('+unk.map(id=>esc(nm(id))).join(', ')+')</span>');
 const warns=[];if(S.r>60&&S.h<1.5)warns.push('Para sesiones cortas, '+S.r+' g/h suele ser innecesario.');if(S.bags&&!c.nb)warns.push('En esta salida no hay rellenos de agua, así que no se pueden usar bolsas.');if(pct>5)warns.push('Con los productos disponibles no se alcanza el objetivo exacto; es la alternativa más cercana.');if(!ok)warns.push('La cronología no cuadra con el total de la pauta: revisa.');
 const checks=(typeof LASTCHK!=='undefined'&&LASTCHK?LASTCHK:[]).map(q=>({ok:!!q[1],t:q[0]})),all=checks.every(q=>q.ok)&&ok;
 return{auto:false,T,right:hmm(T)+' h · '+S.r+' g CH/h objetivo',CH:c.total,avg:c.total/c.h,Ctot:c.T,tgt:S.r,NA,naH:+S.n,ML:c.liq,Lh:c.Lh,nUnits:c.cnt.g30+c.cnt.g45+c.cnt.gua+ex.reduce((a,id)=>a+c.cnt.ex[id],0),chips,ev,mx:90,ok:all,checks,warns,al,
  note:(S.gels==='n'?'Sin geles: la bebida aporta más carbohidratos y la guayaba completa el resto. ':'')+'El sodio objetivo es una estimación ajustable: no hay medición de sudor.'}}
function put(){
 const out=$('out');if(!out||typeof LASTC==='undefined'||!LASTC||!window.AVUI)return;
 const c=LASTC,ev=crono(c);
 out.innerHTML=window.AVUI.result(vmDur(c,ev));
 try{if(typeof window.chk==='function')window.chk()}catch(e){}}
const r0=window.render;
if(typeof r0==='function'){window.render=function(){const r=r0.apply(this,arguments);try{put()}catch(e){console.error('Cronología',e)}return r};window.render()}
function textDur(){if(typeof LASTC==='undefined'||!LASTC)return'';const c=LASTC,d=typeof pautaData==='function'?pautaData():null,ev=crono(c),L=[],ln=e=>hmm(e.t)+' · '+e.p+(e.q?' · '+e.q:'')+(e.ch?' · '+fm(e.ch,1)+' g CH':'')+(e.na?' · '+Math.round(e.na)+' mg Na':'');
 L.push('PAUTA POR DURACIÓN · '+fm(c.h,2)+' h · '+fm(c.total/c.h,0)+' g CH/h · sodio '+Math.round(c.na)+' mg ('+Math.round(c.na/c.h)+' mg/h; objetivo '+S.n+') · líquido '+Math.round(c.liq)+' ml','','PREPARACIÓN');
 if(d){d.bidones.forEach(b=>L.push('- Bidón '+b.bidon+' ('+b.tamano_ml+' ml): '+b.contenido+(b.maltodextrina_g?' · '+fm(b.maltodextrina_g,1)+' g maltodextrina':'')+(b.fructosa_g?' + '+fm(b.fructosa_g,1)+' g fructosa':'')+(b.evolytes_g?' + '+fm(b.evolytes_g,1)+' g Evolytes':'')+' ('+fm(b.ch_g,1)+' g CH · '+b.sodio_mg+' mg Na)'));d.bolsas.forEach(b=>L.push('- Bolsa '+b.bolsa+': '+fm(b.maltodextrina_g,1)+' g maltodextrina + '+fm(b.fructosa_g,1)+' g fructosa + '+fm(b.evolytes_g,1)+' g Evolytes ('+fm(b.peso_g,1)+' g)'))}
 const pr=[];if(c.cnt.g30)pr.push(c.cnt.g30+' × Gel30');if(c.cnt.g45)pr.push(c.cnt.g45+' × Gel45');if(c.cnt.gua)pr.push(c.cnt.gua+' × Guayaba');Object.keys(c.cnt.ex||{}).forEach(id=>pr.push(c.cnt.ex[id]+' × '+((CA()[id]||{}).n||id)));{const pg={};ev.filter(e=>e.pill).forEach(e=>pg[e.p]=(pg[e.p]||0)+1);Object.keys(pg).forEach(n=>pr.push(pg[n]+' × '+n+' (pastillas)'))}if(pr.length)L.push('- '+pr.join(' · '));
 L.push('','CRONOLOGÍA (h:mm)');ev.forEach(e=>L.push(ln(e)));const al=window.AVNA?window.AVNA.alarm(ev,+S.n,c.h*60):null;if(al)L.push('','SODIO: '+al.txt);return L.join('\n')}
window.AVCRONO={build:crono};if(window.AVEX)window.AVEX.textDur=textDur;
}catch(e){console.error('Cronología por duración',e)}})();
