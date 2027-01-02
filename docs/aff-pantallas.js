/* AFF · aff-pantallas.js (v106) · Inicio, Temporada, Rendimiento y Settings con el aspecto común (prototipo «Inicio» aprobado).
   Sustituye el dibujado de ini(), cycles(), rend(), dur(), sett() y adhT() de aff-core.js SIN tocar aff-core.js.
   - Se carga justo después de aff-core.js y antes del resto de módulos, para que aff-evt, aff-proyeccion, aff-dia, aff-sync, aff-cierre y aff-turnos
     envuelvan estas versiones como envolvían las antiguas (aff-dia sigue añadiendo «Tu día» al principio de Inicio; aff-proyeccion, su tarjeta tras la gráfica de forma).
   - Los datos, cálculos, identificadores (#ch, #ro, #pcc, #pcro, #fadd, #fd, #fk, #f20, #ff, #ftpreg, #durR, #adhT, #sst) y atributos (data-ik, data-z, data-ad, data-del) no cambian:
     los manejadores de aff-core.js siguen funcionando igual.
   - Todo el CSS va aquí (prefijo pn-, acotado a #p3, #p6, #p8 y #p9) con las variables de tema existentes. Las tarjetas de otros módulos que viven en estas pantallas
     (proyección de aff-proyeccion en Temporada; Turnos, Copia, Sincronización, Cierre e Importar en Settings) conservan su contenido y solo reciben el aspecto de tarjeta y de título.
   - Inicio: «Próximas sesiones» muestra como máximo las 5 siguientes. */
(function(){try{
if(typeof window.ini!=='function'||typeof window.cycles!=='function'||typeof FIT==='undefined'||!document.getElementById('ini'))return;
const $=id=>document.getElementById(id);
const ES=s=>esc(s==null?'':s);
const PFX=':is(#p3,#p6,#p8,#p9)';

/* ---------- CSS ---------- */
const CSS=`
§ .pn-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 16px;margin:0 0 14px;box-shadow:none}
§ .pn-card>.pn-note:last-child{margin-bottom:0}
§ .pn-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 14px}
§ .pn-h h2{margin:0;font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--ink)}
§ .pn-h span{font:.7rem 'Space Mono',ui-monospace,monospace;color:var(--mute);text-align:right}
§ .pn-eb{font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
§ .pn-note{font-size:.8rem;color:var(--mute);margin:12px 0 0;line-height:1.5}
§ .pn-ro{font:.72rem/1.5 'Space Mono',ui-monospace,monospace;color:var(--mute);min-height:1.5em;margin:0 0 8px;background:none;padding:0}
§ .pn-ro b{color:var(--ink);font-weight:700}
§ .pn-k3,§ .pn-k2{display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
§ .pn-k2{grid-template-columns:repeat(2,minmax(0,1fr))}
§ .pn-k{background:var(--soft);border-radius:18px;padding:10px 12px;min-width:0;text-align:left}
§ .pn-k small{display:block;font:.62rem/1.3 'Space Mono',ui-monospace,monospace;color:var(--mute);text-transform:uppercase;letter-spacing:.03em}
§ .pn-k b{display:block;font-size:1.3rem;font-weight:400;letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1.2;margin-top:4px;color:var(--ink)}
§ .pn-k i{font-style:normal;color:var(--mute);font-size:.72rem;line-height:1.3;display:block}
§ .pn-fm b{font-size:1.6rem}
§ .pn-kb{border:0;font:inherit;color:inherit;cursor:pointer;width:100%}
§ .pn-kb[aria-pressed=true]{outline:1.5px solid var(--acc);outline-offset:-1.5px}
§ .pn-dt{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:1px}
§ .pn-dt.c1{background:var(--acc)}§ .pn-dt.c2{background:var(--coral)}§ .pn-dt.c3{background:var(--gold)}
§ .pn-sk{height:26px;margin-top:6px}§ .pn-sk svg{display:block;width:100%;height:26px;max-width:none;margin:0}§ .pn-sk path{stroke:currentColor}§ .pn-sk circle{fill:currentColor}
§ .pn-sk.c1{color:var(--acc)}§ .pn-sk.c2{color:var(--coral)}§ .pn-sk.c3{color:var(--gold)}
§ .pn-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
§ .pn-chip{display:inline-flex;align-items:center;gap:4px;font-size:.8rem;padding:5px 12px;border-radius:999px;background:var(--lime);color:#0F110F;font-weight:500;white-space:nowrap}
§ .pn-chip.s{background:var(--soft);color:var(--ink);border:1px solid var(--line)}
§ .pn-chip.w{background:var(--warns);color:var(--warnt)}
§ .pn-chip.b{background:#D8453A;color:#fff}
§ .pn-chip svg{margin:0}
§ .pn-b{border:0;border-radius:999px;padding:10px 16px;min-height:44px;font:500 .82rem Outfit,system-ui,sans-serif;background:var(--soft);color:var(--ink);display:inline-flex;align-items:center;gap:8px;cursor:pointer;width:auto;margin:0}
§ .pn-b.p{background:var(--btn);color:var(--onbtn)}
§ .pn-b svg{width:16px;height:16px;margin:0}
§ .pn-sg{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;padding:4px;background:var(--soft);border-radius:999px;margin:0 0 12px}
§ .pn-sg button{border:0;border-radius:999px;background:transparent;color:var(--ink);padding:8px 10px;min-height:36px;font:500 .78rem Outfit,system-ui,sans-serif;cursor:pointer}
§ .pn-sg button[aria-pressed=true]{background:var(--btn);color:var(--onbtn)}
§ .pn-pb{height:8px;border-radius:99px;background:var(--bar);overflow:hidden;margin-top:5px}
§ .pn-pb i{display:block;height:100%;border-radius:99px;background:var(--acc)}
§ .pn-lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font:500 .68rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
§ .pn-lg span{display:inline-flex;align-items:center;gap:5px}§ .pn-lg i{width:8px;height:8px;border-radius:50%;display:inline-block}
§ .pn-tw{overflow-x:auto;margin:0 -2px;padding:0 2px}
§ .pn-tb{width:100%;border-collapse:collapse;font-size:.84rem}
§ .pn-tb th{font:400 .6rem 'Space Mono',ui-monospace,monospace;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);text-align:left;padding:2px 10px 8px 0;white-space:nowrap;border:0}
§ .pn-tb td{padding:9px 10px 9px 0;border:0;border-top:1px solid var(--line);white-space:nowrap;vertical-align:middle}
§ .pn-tb th.n,§ .pn-tb td.n{text-align:right;padding-right:0;padding-left:10px;font-variant-numeric:tabular-nums}
§ .pn-tb td small{display:block;color:var(--mute);font-size:.68rem;line-height:1.2}
§ .pn-tb.sm{font-size:.78rem}
§ .pn-tb td b{font-weight:500}
§ .pn-pc{font-weight:700}§ .pn-pc.w{color:var(--warnt)}§ .pn-pc.b{color:#D8453A}
§ .pn-ml{display:flex;flex-direction:column}
§ .pn-sw+.pn-sw{border-top:1px solid var(--line)}
§ .pn-sr{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 0;background:none;border:0;text-align:left;color:inherit;font:inherit;cursor:pointer}
§ .pn-ri{width:36px;height:36px;border-radius:50%;background:var(--soft);display:grid;place-items:center;flex:none;color:var(--ink)}
§ .pn-ri svg{width:18px;height:18px;margin:0}
§ .pn-sr .pn-t{flex:1;min-width:0}§ .pn-sr .pn-t b{display:block;font-weight:500;line-height:1.3}
§ .pn-sr .pn-t small{display:block;font:.68rem/1.5 'Space Mono',ui-monospace,monospace;color:var(--mute)}
§ .pn-cum{font-size:.78rem;font-weight:500;padding:2px 10px;border-radius:99px;flex:none}
§ .pn-cum.ok{background:var(--accs);color:var(--ok)}§ .pn-cum.w{background:var(--warn);color:#0F110F}§ .pn-cum.b{background:#D8453A;color:#fff}
§ .pn-chev{flex:none;color:var(--mute);display:grid;place-items:center;width:20px;height:22px;transition:transform .2s}
§ .pn-chev.o{transform:rotate(180deg)}§ .pn-chev svg{width:16px;height:16px;margin:0}
§ .pn-sd{display:flex;flex-direction:column;gap:10px;padding:2px 0 14px}
§ .pn-sd .pn-chips{margin-top:0}
§ .pn-sd .pn-k b{font-size:1.1rem}§ .pn-sd .pn-k small{letter-spacing:0}
§ .pn-sd ol,§ .pn-sd ul{margin:0;padding-left:20px;font-size:.84rem;display:grid;gap:4px}
§ .pn-sd svg.pn-blk{display:block;max-width:none;margin:8px 0 0}
§ .pn-zp{display:flex;flex-direction:column;gap:10px}
§ .pn-zh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:.84rem}
§ .pn-zh small{display:block;font:.66rem 'Space Mono',ui-monospace,monospace;color:var(--mute)}
§ .pn-zh .v{font:.72rem 'Space Mono',ui-monospace,monospace;color:var(--mute);white-space:nowrap}
§ .pn-ev{display:flex;gap:12px;align-items:center}
§ .pn-pr{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:600;background:var(--soft);color:var(--mute);border:1px solid var(--line)}
§ .pn-pr.A{background:var(--coral);color:#0F110F;border-color:transparent}§ .pn-pr.B{background:var(--gold);color:#0F110F;border-color:transparent}
§ .pn-ev .pn-tt{flex:1;min-width:0}§ .pn-ev .pn-tt b{display:block;font-weight:500;line-height:1.3}§ .pn-ev .pn-tt small{display:block;color:var(--mute);font-size:.8rem;line-height:1.4}
§ .pn-dd{flex:none;text-align:right;font-weight:300;font-size:1.5rem;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums}
§ .pn-dd small{display:block;font-weight:400;font-size:.76rem;letter-spacing:0;color:var(--mute);margin-top:2px}
§ .pn-sl{display:flex;flex-direction:column}
§ .pn-sl .pn-st{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid var(--line)}
§ .pn-sl .pn-st:first-child{border-top:0;padding-top:0}§ .pn-sl .pn-st:last-child{padding-bottom:0}
§ .pn-st .pn-t{flex:1;min-width:0}§ .pn-st .pn-t b{display:block;font-weight:500;line-height:1.3}
§ .pn-st .pn-t small{display:block;font:.68rem/1.55 'Space Mono',ui-monospace,monospace;color:var(--mute)}
§ .pn-fld{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
§ .pn-fld label{display:flex;flex-direction:column;gap:5px;font:500 .62rem 'Space Mono',ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}
§ .pn-fld input{width:100%;border:0;background:var(--soft);border-radius:14px;padding:10px 12px;font:400 1rem Outfit,system-ui,sans-serif;color:var(--ink);min-height:44px;text-transform:none;letter-spacing:0}
§ .pn-fld+.pn-b{margin-top:14px}
§ .pn-wn{background:var(--warns);color:var(--warnt)}
§ .pn-wn .pn-note{color:var(--warnt);margin:0}
#p8>h2,#p8 #ftpreg>h2{margin:22px 4px 8px;font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
#p8>h2:first-child{margin-top:0}
#p8>.card{border-radius:20px;padding:18px 16px;box-shadow:none}
#p8 .pn-up{position:relative}
#p8 .upm{font:.74rem/1.5 'Space Mono',ui-monospace,monospace;color:var(--warnt);margin:8px 0 0;padding:8px 12px;background:var(--soft);border-radius:14px;font-weight:400}
#p8 .upm.ok{color:var(--ok)}#p8 .upm:empty{display:none}
#p8 #fmsg{margin-top:10px}
#pjRoot>.card{border-radius:20px;padding:18px 16px;margin:0 0 14px!important;box-shadow:none}
#pjRoot h2{margin:0;font:500 .66rem 'Space Mono',ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--ink)}
#pjRoot .kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
#pjRoot .kpi{background:var(--soft);border-radius:18px;padding:10px 12px}
#pjRoot .kpi small{font:.62rem 'Space Mono',ui-monospace,monospace;text-transform:uppercase;letter-spacing:.03em}
#pjRoot .kpi b{font-size:1.3rem;font-weight:400;letter-spacing:-.04em}
#pjRoot .kpi i{font-size:.72rem}
#pjRoot .chip{font-size:.76rem;padding:4px 10px}
#pjRoot .btn{min-height:44px;padding:10px 16px;font-size:.82rem}
#pjRoot .ro{font:.72rem/1.5 'Space Mono',ui-monospace,monospace;background:none;padding:0}
#pjRoot .note{font-size:.8rem;line-height:1.5}
#pjRoot input{background:var(--soft);border-radius:14px}
#adhT .pn-card{margin-top:0}
@media (prefers-reduced-motion:reduce){§ .pn-chev{transition:none}}
`.split('§').join(PFX);
{const st=document.createElement('style');st.id='aff-pantallas-css';st.textContent=CSS;document.head.appendChild(st)}

/* ---------- piezas comunes ---------- */
const svgI=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const IC={
 bike:svgI('<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9l3 8M13 6h3"/>'),
 gym:svgI('<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>'),
 act:svgI('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
 chev:svgI('<path d="M6 9l6 6 6-6"/>').replace('1.7','2'),
 up:svgI('<path d="M12 15V4M7 9l5-5 5 5M4 16v4h16v-4"/>')
};
const H=(t,m)=>'<div class="pn-h"><h2>'+t+'</h2>'+(m?'<span>'+m+'</span>':'')+'</div>';
const C=(t,m,body,cls)=>'<section class="card pn-card'+(cls?' '+cls:'')+'">'+H(t,m)+body+'</section>';
const NOTE=t=>'<p class="pn-note">'+t+'</p>';
const WRAP=h=>'<div class="pn-tw">'+h+'</div>';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const K=(l,v,s,cl)=>'<div class="pn-k'+(cl?' '+cl:'')+'"><small>'+l+'</small><b>'+v+'</b>'+(s?'<i>'+s+'</i>':'')+'</div>';

function spark(a,cl){
 const v=a.slice(-28),mn=Math.min(...v),mx=Math.max(...v),r=mx-mn||1,y=q=>(24-(q-mn)/r*22).toFixed(1),x=i=>(4+i/Math.max(1,v.length-1)*92).toFixed(1);
 return '<div class="pn-sk '+cl+'"><svg viewBox="0 0 100 26" aria-hidden="true"><path d="'+v.map((q,i)=>(i?'L':'M')+x(i)+' '+y(q)).join('')+'" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="96" cy="'+y(v[v.length-1])+'" r="2.4"/></svg></div>'}

function forma(title,meta,foot){
 const n=FIT.ctl.length;
 if(n<2)return C(title,'',NOTE('Aún no hay CTL/ATL cargados. Carga el archivo de Temporada en Settings.'));
 const j=Math.max(0,n-8),tsb=FIT.ctl.map((c,i)=>c-FIT.atl[i]);
 const t=(lab,k,arr,val)=>{const d=arr[n-1]-arr[j],up=Math.round(d*10)/10>=0;
  return '<div class="pn-k pn-fm"><small><span class="pn-dt c'+k+'"></span>'+lab+'</small><b>'+val+'</b><i>'+(up?'▲ ':'▼ ')+f(Math.abs(d))+' vs 7 d</i>'+spark(arr,'c'+k)+'</div>'};
 return C(title,meta,'<div class="pn-k3">'+t('CTL',1,FIT.ctl,f(FIT.ctl[n-1]))+t('ATL',2,FIT.atl,f(FIT.atl[n-1]))+t('TSB',3,tsb,sg(tsb[n-1]))+'</div>'+(foot?NOTE(foot):''))}

/* ---------- Inicio ---------- */
const isF=it=>/fuerza/i.test(it.ty||'')||/fuerza/i.test(it.n||'');
const dayL=d=>new Date(d+'T00:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
function blkN(a){
 if(a.k!=='p'||!a.bl||!a.bl.length)return'';
 const T=a.bl.reduce((s,b)=>s+b.s,0),W=320,Hh=84,hh=z=>10+z*10.5;let x=0,sv='';
 a.bl.forEach(b=>{const w=b.s/T*W,y1=hh(b.z),y2=hh(b.z2||b.z),c=ZCP[b.z-1];
  sv+='<polygon points="'+x.toFixed(1)+','+Hh+' '+x.toFixed(1)+','+(Hh-y1).toFixed(1)+' '+(x+w).toFixed(1)+','+(Hh-y2).toFixed(1)+' '+(x+w).toFixed(1)+','+Hh+'" fill="'+c+'" stroke="#0F110F" stroke-opacity=".25" stroke-width=".5"/>';
  if(w>=26)sv+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(Hh-3)+'" font-size="7.5" text-anchor="middle" fill="#0F110F" font-family="Space Mono,monospace">'+(b.s>=90?Math.round(b.s/60)+'′':b.s+'″')+'</text>';x+=w});
 return '<div><div class="pn-eb">Estructura del entrenamiento</div><svg class="pn-blk" viewBox="0 0 '+W+' '+Hh+'" width="100%" role="img" aria-label="Estructura del entrenamiento por zonas">'+sv+'</svg><div class="pn-lg" style="justify-content:space-between;flex-wrap:nowrap"><span>0</span><span>'+tz(T)+'</span></div><div class="pn-lg">'+ZCP.map((c,i)=>'<span><i style="background:'+c+'"></i>Z'+(i+1)+'</span>').join('')+'</div></div>'}
function znew(a){
 if(!CLN.z||a.k!=='a')return'';
 const P=CLN.z==='p',Z=P?a.zp:a.zf;
 if(!Z)return NOTE('Sin datos de zonas en el archivo.');
 const tot=Z.reduce((s,x)=>s+x,0)||1,mx=Math.max(...Z)||1,F=ftpN();let lo=0,rg;
 if(P)rg=ZPN.map(z=>{const hi=z[2]?Math.round(z[2]*F/100):null,r=hi==null?'> '+(lo-1)+' W':lo+' – '+hi+' W';if(hi!=null)lo=hi+1;return r});
 else rg=['0 – 122','123 – 140','141 – 154','155 – 170','171 – 176'].map(x=>x+' ppm');
 return '<div class="pn-zp"><div class="pn-eb">'+(P?'Tiempo por zonas de potencia · FTP '+F+' W':'Tiempo por zonas de pulso')+'</div>'+Z.map((s,i)=>{const c=(P?ZCP:ZCH)[i],pc=s/tot*100;
  return '<div><div class="pn-zh"><span><b style="font-weight:500">'+(P?ZPN[i][0]+' · '+ZPN[i][1]:'Z'+(i+1))+'</b><small>'+rg[i]+'</small></span><span class="v">'+tz(s)+' · '+f(pc,0)+' %</span></div><div class="pn-pb"><i style="width:'+(s?Math.max(2,s/mx*100):0)+'%;background:'+c+'"></i></div></div>'}).join('')+'</div>'}
function detN(a){
 const p=a.k==='p',n=(v,u,dd)=>v==null?'—':f(v,dd||0)+(u||''),T=a.s?hm(a.s/3600):'—',
  tl=(l,v,z)=>z?'<button type="button" class="pn-k pn-kb" data-z="'+z+'" aria-pressed="'+(CLN.z===z)+'"><small>'+l+' ▾</small><b>'+v+'</b></button>':K(l,v);
 if(p){
  const st=a.ps&&a.ps.length?'<ol>'+a.ps.map(x=>'<li>'+ES(x)+'</li>').join('')+'</ol>':NOTE('Sin pasos detallados.').replace('class="pn-note"','class="pn-note" style="margin:0"');
  return '<div class="pn-k3">'+K('Tiempo',T)+K('IF',n(a.iff,'',2))+K('TSS',n(a.tss))+'</div>'+blkN(a)+st}
 const chips=[];
 if(a.dc!=null){const v=a.dc;chips.push('<span class="pn-chip s"><i style="width:9px;height:9px;border-radius:50%;display:inline-block;background:'+(v<3?'#6DBE7A':v<5?'#F2DC4B':v<=8?'#F08A5D':'#D8453A')+'"></i>Pw:Hr '+f(v,1)+' %</span>')}
 if(a.fe)chips.push('<span class="pn-chip s">'+face(a.fe,14)+FEL[a.fe-1][0]+'</span>');
 return '<div class="pn-k3">'+tl('Tiempo',T)+tl('Km',n(a.km,' km',1))+tl('Pot. media',n(a.pm,' W'),'p')+tl('Pot. norm.',n(a.np,' W'))+tl('Pulso medio',n(a.fc,' ppm'),'h')+tl('Desnivel',n(a.de,' m'))+tl('IF',n(a.iff,'',2))+tl('TSS',n(a.tss))+tl('EF',n(a.ef,'',2))+'</div>'+(chips.length?'<div class="pn-chips">'+chips.join('')+'</div>':'')+znew(a)}
function rowN(it,key){
 const p=it.k==='p',open=INI.sel===key,cu=it.cu==null?null:Math.round(it.cu),
  meta=[dayL(it.d),it.s?tz(it.s):null,(!p&&it.km!=null)?f(it.km,0)+' km':null,it.tss!=null?f(it.tss,0)+' TSS':null].filter(Boolean).join(' · '),
  ico=isF(it)?IC.gym:(it.ty&&it.ty!=='bici'?IC.act:IC.bike);
 return '<div class="pn-sw"><button type="button" class="pn-sr" data-ik="'+key+'" aria-expanded="'+open+'"><span class="pn-ri">'+ico+'</span><span class="pn-t"><b>'+ES(it.n)+'</b><small>'+meta+'</small></span>'+(!p&&cu!=null?'<span class="pn-cum '+(cu<80||cu>120?'b':cu<90||cu>110?'w':'ok')+'">'+cu+' %</span>':'')+'<span class="pn-chev'+(open?' o':'')+'">'+IC.chev+'</span></button>'+(open?'<div class="pn-sd">'+detN(it)+'</div>':'')+'</div>'}
window.ini=function(){
 const e=$('ini');if(!e)return;
 const td=today(),d5=new Date(Date.parse(td)-5*864e5).toISOString().slice(0,10),cl=UP.cal||{act:[],plan:[]},mk=k=>a=>Object.assign({k:k},a),
  U=cl.act.filter(a=>a.d<td&&a.d>=d5).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,5).map(mk('a')),
  P=cl.plan.filter(a=>a.d>td).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).slice(0,5).map(mk('p')),
  em=UP.cal?'':' Carga un archivo de calendario en Settings.',
  list=(t,arr,pre,empty,meta)=>arr.length?C(t,meta,'<div class="pn-ml">'+arr.map((it,i)=>rowN(it,pre+i)).join('')+'</div>'):C(t,'',NOTE(empty).replace('class="pn-note"','class="pn-note" style="margin:0"'));
 const n=FIT.ctl.length,t0=new Date();t0.setHours(0,0,0,0);
 const nx=EV.map(x=>({n:x[0],i:x[2],p:x[3],d:new Date(x[1]+'T00:00:00')})).map(x=>Object.assign(x,{days:Math.round((x.d-t0)/864e5)})).filter(x=>x.days>=0)[0],
  R=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),cur=R[R.length-1];
 e.innerHTML=forma('Forma · CTL, ATL y TSB',n>1?fmtD(FD0+(n-1)*864e5):'')+
  list('Últimas sesiones',U,'u','Sin sesiones realizadas en los 5 días anteriores.'+em,U.length+(U.length===1?' sesión':' sesiones'))+
  list('Próximas sesiones',P,'p','No hay sesiones pendientes en el calendario.'+em,P.length+(P.length===1?' planificada':' planificadas'))+
  (nx?C('Siguiente prueba',nx.d.toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}),'<div class="pn-ev"><span class="pn-pr '+ES(nx.p)+'" aria-label="Prioridad '+ES(nx.p)+'">'+ES(nx.p)+'</span><div class="pn-tt"><b>'+ES(nx.n)+'</b><small>'+(/pendiente/i.test(nx.i)?'Distancia y desnivel pendientes':ES(nx.i))+'</small></div><span class="pn-dd">'+nx.days+'<small>'+(nx.days===1?'día':'días')+'</small></span></div>'):C('Siguiente prueba','',NOTE('No hay pruebas pendientes.')))+
  (cur?C('FTP actual',dtS(cur.d)+' · '+ES((cur.t||'Test').toLowerCase()),'<div class="pn-k2">'+K('FTP',cur.ftp+' W',FMTL(cur.d))+K('W/kg',f(cur.ftp/cur.kg,2),'con '+f(cur.kg)+' kg')+'</div>'):C('FTP actual','',NOTE('Sin registros de FTP.')));gSoon()};
const dtS=d=>new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});

/* ---------- Temporada ---------- */
function volN(){
 const sum=a=>a.reduce((s,r)=>({km:s.km+r[1],h:s.h+r[2]/3600,d:s.d+r[3],c:s.c+1}),{km:0,h:0,d:0,c:0});
 const U=Date.parse(DU),S0=S0U,days=(U-S0)/864e5+1,wks=days/7,T=sum(RD);
 const hOf=t=>OT.filter(r=>r[1]===t).reduce((s,r)=>s+r[2]/3600,0),hF=hOf('F'),hC=hOf('C'),hO=hOf('O'),hT=T.h+hF+hC+hO;
 const mi=d=>{const x=new Date(d+'T00:00:00');return (x.getFullYear()-SY)*12+x.getMonth()-SM};
 const lastRD=RD.reduce((m,r)=>r[0]>m?r[0]:m,''),NM=Math.max(9,lastRD?mi(lastRD)+1:0),MN=Array.from({length:NM},(_,i)=>MES3[(SM+i)%12]),M=MN.map((nm,i)=>({n:nm,i,...sum(RD.filter(r=>mi(r[0])===i))})),A=M.filter(m=>m.c>0);
 const mk=A.reduce((s,m)=>s+m.km,0)/(A.length||1),mh=A.reduce((s,m)=>s+m.h,0)/(A.length||1);
 const W=360,Hh=150,L=34,top=Math.max(100,Math.ceil(Math.max(...M.map(m=>m.km))*1.25/50)*50),bx=i=>L+(W-L-8)*(i+.5)/NM,y=v=>10+(Hh-30)*(1-v/top),lastI=M.map(q=>q.c>0).lastIndexOf(true);
 let s='<svg viewBox="0 0 '+W+' '+Hh+'" width="100%" role="img" aria-label="Km de bici por mes">';
 for(let i=0;i<=3;i++){const v=top*i/3;s+='<line x1="'+L+'" x2="'+(W-8)+'" y1="'+y(v)+'" y2="'+y(v)+'" style="stroke:var(--line)"/><text x="'+(L-4)+'" y="'+(y(v)+3)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+f(v,0)+'</text>'}
 M.forEach((m,i)=>{s+='<text x="'+bx(i)+'" y="'+(Hh-6)+'" text-anchor="middle" font-size="9.5" style="fill:var(--mute)">'+m.n+'</text>';if(m.c)s+='<rect x="'+(bx(i)-12)+'" y="'+y(m.km)+'" width="24" height="'+(y(0)-y(m.km))+'" rx="3" style="fill:'+(i===lastI?'var(--hl)':'var(--bar)')+'"/><text x="'+bx(i)+'" y="'+(y(m.km)-4)+'" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">'+f(m.km,0)+'</text>'});
 s+='<line x1="'+L+'" x2="'+(W-8)+'" y1="'+y(mk)+'" y2="'+y(mk)+'" stroke-dasharray="4 3" style="stroke:var(--warn)"/></svg>';
 const wr=[];for(let k=0;k<=Math.floor((U-S0)/(7*864e5));k++){const a=S0+k*7*864e5,b=a+6*864e5,r=sum(RD.filter(x=>{const t=Date.parse(x[0]);return t>=a&&t<=b}));wr.push('<tr><td>S'+(k+1)+' · '+fmtD(a)+'</td><td class="n">'+f(r.km,0)+'</td><td class="n">'+f(r.h)+'</td><td class="n">'+f(r.d,0)+'</td><td class="n">'+r.c+'</td></tr>')}
 const TH='<thead><tr><th>PER</th><th class="n">Km</th><th class="n">Horas</th><th class="n">Desnivel</th><th class="n">Sesiones</th></tr></thead>';
 const tot=C('Totales de la temporada',fmtD(S0)+' – '+fmtD(U),'<div class="pn-k3">'+K('Km totales',f(T.km,0),'km · solo bici')+K('Horas totales',f(hT),'h · bici, fuerza y caminatas')+K('Sesiones de bici',T.c)+K('Km por semana',f(T.km/wks,0),'km')+K('Bici por semana',f(T.h/wks),'h')+K('Desnivel semanal',f(T.d/wks,0),'m de media')+'</div>'+
  NOTE(days+' días, '+f(wks)+' semanas. Horas totales: bici '+f(T.h)+' h, fuerza '+f(hF)+' h y caminatas '+f(hC)+' h'+(hO>0?' y otras '+f(hO)+' h':'')+'. Medias semanales: total dividido entre los días transcurridos.'));
 const mon=C('Media mensual','km de bici por mes','<div class="pn-k2">'+K('Km medios al mes',f(mk,0),'km')+K('Horas de bici al mes',f(mh),'h')+'</div><div style="margin-top:14px">'+s+'</div>'+
  WRAP('<table class="pn-tb">'+TH.replace('PER','Mes')+'<tbody>'+M.filter(m=>m.c).reverse().map(m=>'<tr><td>'+m.n+(m.i===0&&S0D.getUTCDate()>1?' (desde el '+S0D.getUTCDate()+')':'')+'</td><td class="n">'+f(m.km,0)+'</td><td class="n">'+f(m.h)+'</td><td class="n">'+f(m.d,0)+' m</td><td class="n">'+m.c+'</td></tr>').join('')+'</tbody></table>')+
  NOTE('Línea discontinua: media mensual ('+f(mk,0)+' km). '+(S0D.getUTCDate()>1?MESL[SM]+' cuenta desde el '+S0D.getUTCDate()+' hasta el '+new Date(Date.UTC(SY,SM+1,0)).getUTCDate()+' como un mes completo.':'')));
 const wk=C('Por semanas','solo bici',WRAP('<table class="pn-tb">'+TH.replace('PER','Semana')+'<tbody>'+wr.reverse().join('')+'</tbody></table>')+NOTE('La última semana incluye lo realizado hasta el '+fmtD(U)+'.'));
 return[tot,mon+wk]}
window.cycles=function(){
 const el=$('cyc');if(!el)return;
 const n=FIT.ctl.length,dl=fmtD(FD0+(n-1)*864e5),V=volN(),up=UP.upd&&UP.upd.tem?FMTL(UP.upd.tem):'—';
 el.innerHTML=forma('Forma · CTL, ATL y TSB',dl,'Datos hasta el '+dl+'. Última carga de archivo: '+up+'.')+
  C('Evolución de la forma','desde el '+fmtD(FD0),'<div id="ro" class="ro pn-ro">Toca la gráfica para ver los valores de un día</div><div id="ch"></div><div class="pn-lg"><span><i style="background:var(--acc)"></i>CTL</span><span><i style="background:var(--warn)"></i>ATL</span><span><i style="background:var(--ink)"></i>TSB</span></div>')+
  C('TSS por semana','desde el '+fmtD(FD0),tssw()+NOTE('TSS de ciclismo realizado, por semanas de 7 días. La última semana es parcial: incluye lo realizado hasta el '+fmtD(Date.parse(DU))+'.'))+
  V[0]+V[1];
 chart()};
/* v197: agregación por semanas o meses (mismo cálculo de siempre), de solo lectura. La usan la tabla y las barras de Análisis › Forma. */
function adhAgg(Wk){
 if(!UP.cal)return null;
 const c=UP.cal,B0=S0U,k=d=>Wk?Math.floor((Date.parse(d)-B0)/6048e5):d.slice(0,7),R={},tod=today(),
  g=d=>R[k(d)]=R[k(d)]||{d,t:0,tp:0,s:0,sp:0,tn:0,tpn:0,sn:0,spn:0,ac:0,pc:0,tm:0,tpm:0};
 c.act.forEach(a=>{if(a.d<SEASON0||(a.ty!=='bici'&&a.ty!=='fuerza'))return;const r=g(a.d),at=firstNum(a,['tss','icu_training_load']),as=firstNum(a,['s','moving_time','duration']);r.ac++;if(at!=null){r.t+=at;r.tn++}if(as!=null){r.s+=as;r.sn++}const tpa=firstNum(a,['tp','tss_plan']),spa=firstNum(a,['sp','segundos_plan']);if(tpa!=null&&tpa>0){r.tp+=tpa;r.tpn++;r.tpm+=tpa;if(at!=null)r.tm+=at}if(spa!=null&&spa>0){r.sp+=spa;r.spn++}});
 (window.AFFPREV?AFFPREV.cal().plan:c.plan).forEach(a=>{if(a.d<SEASON0)return;const r=g(a.d),pt=firstNum(a,['tss','tp','planned_tss','icu_training_load']),ps=firstNum(a,['s','sp','moving_time','duration']);r.pc++;if(pt!=null){r.tp+=pt;r.tpn++;r.tpm+=pt}if(ps!=null){r.sp+=ps;r.spn++}});
 const ks=Object.keys(R).sort((a,b)=>Wk?a-b:a<b?-1:1).reverse(),o={day:'numeric',month:'short'};
 const hoy=today();
 return ks.map(i=>{const r=R[i],s0=Wk?new Date(B0+(+i)*6048e5):new Date(i+'-01T00:00:00'),end=Wk?new Date(+s0+6*864e5):new Date(Date.UTC(s0.getUTCFullYear(),s0.getUTCMonth()+1,0)),en=end.toISOString().slice(0,10),
   ini=Wk?s0.toISOString().slice(0,10):i+'-01',pct=r.tpm>0&&en<=tod?Math.round(r.tm/r.tpm*100):null;
  return Object.assign({},r,{key:i,s0,ini,fin:en,pct,curso:ini<=hoy&&hoy<=en})})}
window.AFFADH={periodos:m=>adhAgg((m||'w')==='w')};
function adhN(){
 const c=UP.cal,seg='<div class="pn-sg" role="group" aria-label="Periodo">'+[['w','Semanas'],['m','Meses']].map(m=>'<button type="button" data-ad="'+m[0]+'" aria-pressed="'+((CLN.ad||'w')===m[0])+'">'+m[1]+'</button>').join('')+'</div>';
 if(!c)return C('Plan vs realizado','bici y fuerza',seg+NOTE('Importa un archivo de calendario en Settings para ver el cumplimiento.'));
 const Wk=(CLN.ad||'w')==='w',P=adhAgg(Wk),o={day:'numeric',month:'short'};
 const rows=P.map(r=>{const cl=r.pct==null||(r.pct>=90&&r.pct<=110)?'':r.pct>=80&&r.pct<=120?' w':' b',
   lb=Wk?r.s0.toLocaleDateString('es-ES',o)+' – '+new Date(+r.s0+6*864e5).toLocaleDateString('es-ES',o):r.s0.toLocaleDateString('es-ES',{month:'long',year:'numeric'});
  return '<tr><td style="text-transform:capitalize">'+lb+'</td><td class="n">'+(r.tn?Math.round(r.t):'—')+' / '+(r.tpn?Math.round(r.tp):'—')+'</td><td class="n">'+(r.sn?f(r.s/3600,1):'—')+' / '+(r.spn?f(r.sp/3600,1):'—')+'</td><td class="n">'+(r.curso?'<small>hasta hoy</small>':r.pct==null?'—':'<b class="pn-pc'+cl+'">'+r.pct+' %</b>')+'</td></tr>'}).join('');
 return C('Plan vs realizado','realizado / planificado',seg+'<p class="pn-note">El % compara solo las sesiones con plan: no sale de dividir el TSS total entre el previsto.</p><div class="pn-tw" style="max-height:340px;overflow:auto"><table class="pn-tb sm"><thead><tr><th>Periodo</th><th class="n">TSS</th><th class="n">Horas</th><th class="n">%</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  NOTE('El TSS planificado solo incluye sesiones con TSS previsto. El % compara las sesiones con plan con su TSS realizado; las no planificadas suman al TSS realizado pero no al %. Los datos no disponibles se muestran como —.'))}
window.adhT=function(){let e=$('adhT');if(!e){e=document.createElement('div');e.id='adhT';const up=document.querySelector('#p3 .up');up?up.before(e):$('p3').appendChild(e)}e.innerHTML=adhN()};

/* ---------- Rendimiento ---------- */
function pcurveN(){
 const h=pcurve();if(!h)return'';
 const t=document.createElement('div');t.innerHTML=h;const svg=t.querySelector('svg');if(!svg)return'';
 return C('Curva de potencia','escala logarítmica','<div id="pcc"><div id="pcro" class="ro pn-ro">Toca la gráfica para comparar una duración</div>'+svg.outerHTML+'<div class="pn-lg"><span><i style="background:var(--acc)"></i>U45 días</span><span><i style="background:var(--ok)"></i>'+TEMP_L+'</span></div></div>'+NOTE('Mejor potencia (W) para cada duración, con el tiempo en escala logarítmica.'))}
window.rend=function(){
 const lwI=BI.w.reduce((a,v,i)=>v!=null?i:a,-1),kg=BI.w[lwI],dt=dtS;
 const pc=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']].map(([s,l])=>[l,PC.h[s]??null,PC.t[s]??null,PC.u[s]??null]);
 const R=FREG.map((x,i)=>({...x,t:x.t||'Test',u:i})).sort((a,b)=>a.d<b.d?-1:1),cur=R[R.length-1],tdy=today();
 const t0=S0U,dn=d=>Math.max(0,Math.round((Date.parse(d)-t0)/864e5)),W=360,Hh=150,L=34,Rr=12,RC=R.filter(r=>r.d>=SEASON0).length?R.filter(r=>r.d>=SEASON0):R.slice(-1),N=Math.max(14,dn(tdy),...RC.map(r=>dn(r.d)))+2,wk=RC.map(r=>r.ftp/r.kg);
 const y0=wk.length?Math.floor(Math.min(...wk)*2-1)/2:3,y1=wk.length?Math.ceil(Math.max(...wk)*2+1)/2:5,x=i=>L+(W-L-Rr)*i/N,y=v=>10+(Hh-30)*(1-(v-y0)/(y1-y0));
 let s='<svg viewBox="0 0 '+W+' '+Hh+'" width="100%" role="img" aria-label="Evolución de los W/kg">';
 for(let v=y0;v<=y1+1e-9;v+=.5)s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y(v)+'" y2="'+y(v)+'" style="stroke:var(--line)"/><text x="'+(L-4)+'" y="'+(y(v)+3)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+f(v,1)+'</text>';
 for(let d=0;d<=N;d+=7)s+='<text x="'+x(d)+'" y="'+(Hh-6)+'" font-size="9" text-anchor="middle" style="fill:var(--mute)">'+new Date(t0+d*864e5).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'})+'</text>';
 s+='<path d="'+RC.map((r,i)=>(i?'L':'M')+x(dn(r.d)).toFixed(1)+' '+y(r.ftp/r.kg).toFixed(1)).join('')+'" fill="none" stroke-width="2" style="stroke:var(--acc)"/>';
 RC.forEach(r=>{const est=r.t.startsWith('Estimado');s+='<circle cx="'+x(dn(r.d))+'" cy="'+y(r.ftp/r.kg)+'" r="4.5" style="fill:'+(est?'var(--card)':'var(--acc)')+';stroke:var(--acc);stroke-width:2"/><text x="'+x(dn(r.d))+'" y="'+(y(r.ftp/r.kg)-9)+'" text-anchor="middle" font-size="10" font-weight="700" style="fill:var(--ink)">'+f(r.ftp/r.kg,2)+'</text>'});
 s+='</svg>';
 const efv=EFT&&EFT.valor?K('eFTP',EFT.valor+' W',f(EFT.valor/kg,2)+' W/kg · Intervals'):'';
 $('rend').innerHTML=(cur?C('FTP vigente',dt(cur.d)+' · '+ES(cur.t.toLowerCase()),'<div class="pn-k3">'+K('FTP',cur.ftp+' W')+K('W/kg',f(cur.ftp/cur.kg,2),'con '+f(cur.kg)+' kg')+(efv||K('Registros',R.length))+'</div>'):C('FTP vigente','',NOTE('Sin registros de FTP.')))+
  pcurveN()+
  C('Mejores potencias','W por duración',WRAP('<table class="pn-tb"><thead><tr><th>Duración</th><th class="n">Histórico</th><th class="n">'+TEMP_S+'</th><th class="n">U45 días</th></tr></thead><tbody>'+pc.map(r=>'<tr><td>'+r[0]+'</td><td class="n">'+(r[1]??'—')+'</td><td class="n">'+(r[2]??'—')+'</td><td class="n">'+(r[3]??'—')+'</td></tr>').join('')+'</tbody></table>')+
   NOTE('Histórico: valores de tu perfil y marcas anteriores, sin fecha de origen. '+TEMP_S+': mejor potencia desde el '+fmtD(S0U)+'. U45 días: mejor potencia de los últimos 45 días. W/kg: potencia de U45 días con '+f(kg)+' kg, el último peso disponible ('+bdl(lwI)+').'))+
  C('Sobre el 20′ y el FTP','',NOTE('Mejor 20′: '+(PC.t[1200]??'—')+' W desde el '+fmtD(S0U)+', '+(PC.u[1200]??'—')+' W en los últimos 45 días y '+(PC.h[1200]??'—')+' W en el histórico. Un 20′ no equivale a un test: el próximo se hará cuando la planificación lo estime necesario.'+(EFT&&EFT.valor?' eFTP de Intervals ('+fmtD(Date.parse(EFT.fecha))+'): '+EFT.valor+' W ('+f(EFT.valor/kg,2)+' W/kg), estimación del modelo.':'')).replace('class="pn-note"','class="pn-note" style="margin:0"'),'pn-wn');
 const fe=$('ftpreg');
 if(fe){
  fe.innerHTML='<h2>Registro de FTP</h2><div class="card pn-card">'+s+WRAP('<table class="pn-tb" style="margin-top:8px"><thead><tr><th>Fecha</th><th class="n">20′</th><th class="n">FTP</th><th class="n">W/kg</th><th style="padding-left:14px">Tipo</th></tr></thead><tbody>'+R.map(r=>'<tr><td>'+dt(r.d)+'</td><td class="n">'+(r.p20??'—')+'</td><td class="n">'+r.ftp+'</td><td class="n">'+f(r.ftp/r.kg,2)+'</td><td style="padding-left:14px">'+ES(r.t)+(r.u!==undefined?' <button type="button" class="x" data-del="'+r.u+'" aria-label="Quitar registro">×</button>':'')+'</td></tr>').join('')+'</tbody></table>')+'</div>'+
   '<h2>Añadir un test</h2><div class="card pn-card"><div class="pn-fld"><label>Fecha<input type="date" id="fd" value="'+tdy+'"></label><label>Peso (kg)<input type="number" id="fk" step="0.1" value="'+kg+'"></label><label>Mejor 20′ (W)<input type="number" id="f20" inputmode="numeric"></label><label>FTP (W)<input type="number" id="ff" inputmode="numeric" placeholder="95 % del 20′"></label></div><button type="button" class="pn-b p" id="fadd">Añadir registro</button>'+NOTE('Si dejas el FTP vacío, se calcula como el 95 % del 20′. El peso por defecto es el último disponible.')+'</div>';
  fe.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{FREG.splice(+b.dataset.del,1);fsave();refreshAll()});
  $('fadd').onclick=()=>{const fm=t=>{let m=$('fmsg');if(!m){m=document.createElement('p');m.id='fmsg';m.className='pn-note';$('fadd').insertAdjacentElement('afterend',m)}m.textContent=t};const d=$('fd').value,k=+$('fk').value,p=+$('f20').value||null;let ft=+$('ff').value||(p?Math.round(p*.95):0);if(!d)return fm('Indica la fecha.');if(!k)return fm('Indica el peso.');if(!ft)return fm('Indica el FTP o la mejor potencia de 20 min.');FREG.push({d,p20:p,ftp:ft,kg:k});fsave();refreshAll();fm('Registrado: '+ft+' W ('+f(ft/k,2)+' W/kg).')}}
 pcWire()};
window.dur=function(){
 let e=$('durR');if(!e){e=document.createElement('div');e.id='durR';const up=document.querySelector('#p6 .up');up?up.before(e):$('p6').appendChild(e)}
 const R=UP.ren||{},D=R.du,KS=['1min','5min','20min'],A=efd();
 if(!D&&!A.length){e.innerHTML=C('Durabilidad y EF','',NOTE('Carga el archivo de rendimiento (durabilidad) y el de calendario (EF) para verlo aquí.'));return}
 const cel=(v,v0)=>v==null?'—':'<b>'+v+' W</b>'+(v0?'<small>'+Math.round(v/v0*100)+' %</small>':''),
  row=(l,o,o0)=>'<tr><td>'+l+'</td>'+KS.map(k=>'<td class="n">'+cel(o[k],o0&&o0[k])+'</td>').join('')+'</tr>';
 let h='';
 if(D)h+=C('Durabilidad','potencia tras acumular trabajo',WRAP('<table class="pn-tb"><thead><tr><th></th><th class="n">1 min</th><th class="n">5 min</th><th class="n">20 min</th></tr></thead><tbody>'+row('Fresco (0 kJ)',D.f)+Object.keys(D.kj).sort((a,b)=>a-b).map(k=>row('≥ '+k+' kJ',D.kj[k],D.f)).join('')+'</tbody></table>')+NOTE('Mejor potencia tras acumular trabajo (kJ) en la misma salida · % respecto a fresco.'));
 if(A.length){
  const W=340,Hh=130,L=36,B=22,v=A.map(a=>a.ef),lo=Math.floor(Math.min(...v)*20)/20,hi=Math.max(Math.ceil(Math.max(...v)*20)/20,lo+.05),t0=Date.parse(A[0].d),t1=Date.parse(A[A.length-1].d),x=d=>L+(W-L-10)*(t1>t0?(Date.parse(d)-t0)/(t1-t0):.5),y=q=>8+(Hh-B-8)*(1-(q-lo)/(hi-lo)),dm=d=>d.slice(8)+'/'+d.slice(5,7);
  let s='<svg viewBox="0 0 '+W+' '+Hh+'" width="100%" role="img" aria-label="Factor de eficiencia">';
  [lo,(lo+hi)/2,hi].forEach(q=>s+='<line x1="'+L+'" x2="'+(W-6)+'" y1="'+y(q).toFixed(1)+'" y2="'+y(q).toFixed(1)+'" style="stroke:var(--line)"/><text x="'+(L-4)+'" y="'+(y(q)+3).toFixed(1)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+f(q,2)+'</text>');
  s+='<polyline fill="none" stroke-width="2" style="stroke:var(--acc)" points="'+A.map(a=>x(a.d).toFixed(1)+','+y(a.ef).toFixed(1)).join(' ')+'"/>'+A.map(a=>'<circle cx="'+x(a.d).toFixed(1)+'" cy="'+y(a.ef).toFixed(1)+'" r="3" style="fill:var(--lime);stroke:var(--acc)"/>').join('')+'<text x="'+L+'" y="'+(Hh-6)+'" font-size="9" style="fill:var(--mute)">'+dm(A[0].d)+'</text><text x="'+(W-6)+'" y="'+(Hh-6)+'" text-anchor="end" font-size="9" style="fill:var(--mute)">'+dm(A[A.length-1].d)+'</text></svg>';
  h+=C('Factor de eficiencia (EF)','NP / pulso medio',s+NOTE('Potencia normalizada / pulso medio · salidas de bici.'))}
 e.innerHTML=h};

/* ---------- Settings ---------- */
window.sett=function(){
 const e=$('sst');if(!e)return;
 const rows=fsrc().map(x=>{
  const d=x[2]?String(x[2]).slice(0,10):null,k=fst(d),ev=x[3]==='ev'||x[3]==='nut';
  let cl,lb,l1;
  if(ev){const ok=x[3]==='nut'?!!x[4]:EV.length>0;cl=ok?'':' b';lb=ok?(x[3]==='nut'?'Cargada':'Cargadas'):'Sin datos';l1=x[5]||'Sin datos'}
  else{cl=k.n==null||k.n>7?' b':k.n>2?' w':'';lb=k.n==null?'Sin datos':k.t;l1=d?'Último dato: '+FMTL(d)+(x[5]?' · '+ES(x[5]):''):'Sin datos'}
  return '<div class="pn-st"><div class="pn-t"><b>'+x[0]+'</b><small>'+l1+'<br>'+(x[4]?'Última carga: '+FMTL(String(x[4]).slice(0,10)):'Sin cargas')+'</small></div><span class="pn-chip'+cl+'">'+lb+'</span></div>'}).join('');
 e.innerHTML='<div class="pn-sl">'+rows+'<div class="pn-st"><div class="pn-t"><b>'+TEMP_L+'</b><small>Inicio de temporada: '+FMTL(SEASON0)+'</small></div><span class="pn-chip s">'+(SEASON_SRC==='config'?'config.json':'por defecto')+'</span></div></div>'};
/* ---------- red de seguridad de «Tu día» (aff-dia.js) ----------
   aff-dia.js envuelve ini() y añade «Tu día» al principio. Si por cualquier motivo no lo añade, 350 ms después de dibujar Inicio
   se intenta preparar la tarjeta con AFFDIA.build(); si falla, se muestra el motivo en pantalla en lugar de desaparecer sin avisar. */
function guardDia(){
 try{
  const e=$('ini');if(!e||e.querySelector('.u-card,.pn-dia'))return;
  const note=t=>e.insertAdjacentHTML('afterbegin','<section class="card pn-card pn-wn pn-dia"><div class="pn-h"><h2>Tu día</h2></div><p class="pn-note">'+ES(t)+'</p></section>');
  if(!window.AFFDIA||typeof AFFDIA.build!=='function'){note('No se ha cargado aff-dia.js (no existe AFFDIA). Recarga la web dos veces; si sigue igual, comprueba que aff-dia.js esté subido.');return}
  let h='';try{if(window.AFFUI&&AFFUI.css)AFFUI.css();h=AFFDIA.build()}catch(er){console.error('Tu día (guardia)',er);note('No se ha podido preparar la tarjeta: '+((er&&er.message)||er));return}
  if(h)e.insertAdjacentHTML('afterbegin',h);else note('La tarjeta ha salido vacía.');
 }catch(er){console.error('AFF pantallas (guardia Tu día)',er)}}
let gT=0;
function gSoon(){clearTimeout(gT);const go=()=>{gT=setTimeout(guardDia,350)};if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true})}
window.AFFPANT={version:'v108'};

/* primer dibujado con las nuevas versiones (aff-core.js ya dibujó las antiguas al arrancar) */
cycles();rend();dur();sett();ini();try{cal()}catch(er){}
}catch(e){console.error('AFF pantallas (aff-pantallas.js)',e)}})();
