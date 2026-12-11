/* AFF · Avituallamiento, interfaz (v107)
   Pone a Avituallamiento el aspecto de Tu día y Comidas (diseño aprobado) SIN tocar el motor de cálculo:
   - AFFUI-like: iconos, acordeones, tarjetas de resultado compartidas por los dos modos (AVUI.result).
   - Modo «Por duración»: enlaza con los mandos de index.html (los mismos IDs que usa aff-core.js), el interruptor de
     bolsa extra, el resumen y los mosaicos automáticos de líquido y sodio.
   - Checklist «Antes de salir»: sustituye a chk() de aff-core.js con los mismos datos (chkItems, CHK) y los mismos
     atributos data-ck / data-cf / data-cs, de modo que sus manejadores siguen funcionando.
   Se carga después de aff-core.js y antes de aff-avit.js. */
(function(){try{
const $=id=>document.getElementById(id);
const IC={plus:'<path d="M12 5v14M5 12h14"/>',trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',check:'<path d="M5 12l5 5L20 7"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',chev:'<path d="M6 9l6 6 6-6"/>',up:'<path d="M12 19V5M5 12l7-7 7 7"/>',down:'<path d="M12 5v14M5 12l7 7 7-7"/>',warn:'<path d="M12 3l10 18H2Z"/><path d="M12 10v5M12 18v.01"/>',ok:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',no:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 zap:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',flask:'<path d="M10 2v7.5L4.7 20a1 1 0 0 0 .9 1.5h12.8a1 1 0 0 0 .9-1.5L14 9.5V2"/><path d="M8.5 2h7M7 16h10"/>',
 droplet:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>',thermo:'<path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 pill:'<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',bar:'<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M9 7v10M15 7v10"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'};
const ic=(n,s=18)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const gl=(n,c)=>'<svg class="u-gl'+(c?' '+c:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const hm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0');
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const OPEN={};const isO=(k,d)=>OPEN[k]===undefined?!!d:OPEN[k];
const r10=x=>Math.round(x/10)*10;
const kp=(l,v,i,c)=>'<div class="u-k '+(c||'')+'"><small>'+l+'</small><b>'+v+'</b>'+(i?'<i>'+i+'</i>':'')+'</div>';
/* acordeón: cabecera (fila) + cuerpo; el estado abierto se recuerda por clave aunque la pantalla se redibuje */
function acc(key,def,head,body,att){const o=isO(key,def);
 return'<div class="u-m'+(o?' o':'')+'" data-k="'+key+'"'+(att||'')+'><div class="u-r" role="button" tabindex="0" aria-expanded="'+o+'">'+head+'<span class="u-chev">'+ic('chev',16)+'</span></div><div class="u-fd">'+body+'</div></div>'}
const isSol=e=>!!(e.sol||e.pill||/^1 ud\./.test(e.q||''));
const kindOf=e=>e.t===0&&/^Salida/.test(e.p)?'start':e.ref?'ref':isSol(e)?'sol':'';
function alarmHtml(al){
 if(!al)return'';
 if(!al.bad)return'<p class="u-okline">'+gl('ok','ok')+'<span>'+esc(al.txt)+'</span></p>';
 const TH=(window.AVNA&&window.AVNA.TH)||150;
 return'<div class="u-w" style="margin-bottom:14px">'+gl('warn','warn')+' <b>Sodio insuficiente con los productos disponibles</b><br>Faltan <b>≈'+r10(al.miss)+' mg</b> de '+Math.round(al.tgt)+' mg · la pauta aporta '+Math.round(al.sup)+' mg.<br>El déficit supera '+TH+' mg <b>desde el min '+Math.round(al.from)+' ('+hm(al.from)+' h)</b>.'+(al.hl?'<br>Por horas: '+esc(al.hl)+'.':'')+(al.pt?'<br>Ya incluye pastillas de sales: '+esc(al.pt)+'.':'')+'<small>Compénsalo con sales o pastillas (calcula tú los mg de sodio de cada una). No se fuerza más Evolytes: se respetan los máximos por bebida.</small></div>'}
/* ---------- resultado común a los dos modos ----------
   vm: {auto,T (min),right,CH,avg,Ctot,tgt (g/h),NA,naH,ML (ml),Lh,nUnits,chips[],ev[],mx,ok,checks[{ok,soft,t}],warns[],al,note} */
function result(vm){
 const T=vm.T,P=vm.auto?'a':'d',nH=Math.max(1,Math.ceil(T/60-1e-9)),hrs=[];
 for(let h=0;h<nH;h++){const a=h*60,b=Math.min(T,a+60);hrs.push({h:h+1,a,b,len:b-a,L:[],ch:0,na:0,ml:0})}
 vm.ev.forEach(e=>{const H=hrs[Math.min(nH-1,Math.max(0,Math.floor(e.t/60+1e-9)))];H.L.push(e);H.ch+=e.ch||0;H.na+=e.na||0;H.ml+=e.ml||0});
 const pct=vm.Ctot>0?Math.round(vm.CH/vm.Ctot*100):0,bad=!!(vm.al&&vm.al.bad);
 const warns=(vm.warns||[]).map(w=>'<div class="u-w" style="margin-bottom:14px">'+gl('warn','warn')+' '+w+'</div>').join('');
 const hoursBars=hrs.map(H=>{const cap=vm.mx*Math.min(1,H.len/60),p=cap>0?Math.round(H.ch/cap*100):0,low=vm.naH>0&&(vm.naH*H.len/60-H.na)>=50;
  return'<div class="u-mc"><div class="mh"><span>Hora '+H.h+'</span><span class="mono"><b class="u-ch">'+nf(H.ch,1)+'</b> g CH · <b'+(low?' class="u-wt"':'')+'>'+Math.round(H.na)+'</b> mg Na</span><em>'+p+' %</em></div><div class="u-pb thin u-ch"><i style="width:'+Math.min(100,p)+'%"></i></div></div>'}).join('');
 const pauta='<div class="glass-card u-card gap"><div class="u-h"><h2>Pauta</h2><span>'+esc(vm.right)+'</span></div>'+
  '<div class="u-s"><div class="u-sh"><span class="u-eb">Resumen</span><span class="u-chip'+(vm.ok?'':' w')+'">'+(vm.ok?'Plan válido':'Con desviaciones')+'</span></div>'+
  '<div><div class="u-big"><b class="u-ch">'+nf(vm.CH)+'</b><span>g CH · '+nf(vm.avg,1)+' g/h</span></div><div class="u-pb" style="margin-top:6px"><i style="width:'+Math.min(100,pct)+'%"></i></div><div class="u-pl"><span>Sobre el objetivo de '+nf(vm.Ctot)+' g ('+nf(vm.tgt,0)+' g/h)</span><b>'+pct+' %</b></div></div>'+
  '<div class="u-k3">'+kp('Sodio',nf(vm.NA),'mg · '+nf(vm.NA/(T/60))+' mg/h'+(bad&&vm.naH?' (obj. '+nf(vm.naH)+')':''),bad?'w':'')+kp('Líquido',nf(vm.ML/1000,1),'L · '+nf(vm.Lh)+' ml/h')+kp('Productos',vm.nUnits,'unidades')+'</div>'+
  '<div class="u-chips">'+vm.chips.join('')+'</div></div>'+
  '<div class="u-s"><span class="u-eb">Por hora</span><div class="u-macs">'+hoursBars+'</div><p class="u-note">Barra: CH de la hora sobre el máximo de '+nf(vm.mx)+' g/h. El sodio se resalta en las horas que quedan 50 mg o más por debajo del objetivo'+(vm.naH?' de '+nf(vm.naH)+' mg/h':'')+'.'+(vm.note?' '+esc(vm.note):'')+'</p></div></div>';
 const crono='<div class="glass-card u-card gap"><div class="u-h"><h2>Cronología</h2><span>h:mm desde la salida</span></div><div class="u-s"><div class="u-ml">'+
  hrs.map((H,i)=>acc(P+'h'+i,i===0,'<div class="t"><b>Hora '+H.h+' <span style="font:.7rem \'Space Mono\',ui-monospace,monospace;color:var(--mute);font-weight:400">'+hm(H.a)+'–'+hm(H.b)+'</span></b><small>'+nf(H.ch,1)+' g CH · '+Math.round(H.na)+' mg Na · '+Math.round(H.ml)+' ml</small></div><span class="kc">'+Math.round(H.ch)+' g</span>',
   H.L.map(e=>{const det=[];if(e.q)det.push(esc(e.q));if(e.na)det.push(Math.round(e.na)+' mg Na');
    return'<div class="u-f '+kindOf(e)+'"><span class="tm">'+hm(e.t)+'</span><div class="t"><b>'+esc(e.p)+'</b><small>'+det.join(' · ')+(vm.auto&&e.b?'<span class="bl"> · '+esc(e.b)+'</span>':'')+'</small></div>'+(e.ch?'<span class="v u-ch">'+nf(e.ch,1)+' g</span>':'')+'</div>'}).join('')||'<p>Sin tomas en esta hora.</p>')).join('')+'</div>'+
  '<p class="u-after">Total · <b>'+Math.round(vm.ML)+' ml</b> · <b>'+nf(vm.CH,1)+' g CH</b> · <b>'+Math.round(vm.NA)+' mg Na</b></p>'+
  '<div class="u-a"><button class="u-b p" type="button" data-copy="'+(vm.auto?'auto':'dur')+'">'+ic('copy',15)+' Copiar pauta</button></div></div></div>';
 const nOk=vm.checks.filter(c=>c.ok||c.soft).length;
 const chks='<div class="glass-card u-card gap">'+acc(P+'chk',false,'<div class="t"><b style="font-size:1.3rem;font-weight:400;letter-spacing:-.02em">Comprobaciones</b><small>'+nOk+' de '+vm.checks.length+' correctas</small></div><span class="u-chip'+(vm.ok?'':' w')+'">'+(vm.ok?'Plan válido':'Con desviaciones')+'</span>',
  vm.checks.map(c=>'<div class="u-f" style="justify-content:flex-start;align-items:flex-start"><span style="padding-top:1px">'+(c.ok?gl('ok','ok'):c.soft?gl('warn','warn'):gl('no','no'))+'</span><div class="t"><small style="font:.8rem Outfit,sans-serif;color:var(--ink)">'+esc(c.t)+'</small></div></div>').join(''))+'</div>';
 return warns+alarmHtml(vm.al)+pauta+'<div data-chk-slot></div>'+crono+chks}
/* ---------- acordeones, interruptores y teclado dentro de #p1 ---------- */
document.addEventListener('click',e=>{
 const h=e.target.closest('#p1 .u-m>.u-r[role=button]');
 if(h&&!e.target.closest('input,select,textarea,a,label')){const m=h.parentNode,o=m.classList.toggle('o');h.setAttribute('aria-expanded',o);if(m.dataset.k)OPEN[m.dataset.k]=o;return}
 const sw=e.target.closest('#p1 .u-switch[data-sw]');
 if(sw&&sw.id==='bagSw'&&typeof S!=='undefined'){S.bags=+S.bags?0:1;window.sync();window.render()}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('#p1 .u-r[role=button]')){e.preventDefault();e.target.click()}});
/* ---------- checklist «Antes de salir» (sustituye a chk() de aff-core.js) ---------- */
const split=t=>{const i=t.indexOf(': ');return i>0&&i<48?[t.slice(0,i),t.slice(i+2)]:[t,'']};
function slot(){const auto=window.AVMODE&&window.AVMODE.get()==='auto';return document.querySelector(auto?'#aaOut [data-chk-slot]':'#out [data-chk-slot]')}
function chkCount(){const c=$('chkCnt');if(!c)return;const L=[].slice.call(document.querySelectorAll('#chk [data-ck]'));c.textContent=L.filter(x=>x.checked).length+' de '+L.length}
function chk(){
 let e=$('chk');if(!e){e=document.createElement('div');e.id='chk'}
 const s=slot();
 if(s){if(e.parentNode!==s)s.appendChild(e)}else if(!e.parentNode){const p=$('p1');if(p)p.appendChild(e)}
 let D=null;try{D=typeof window.chkItems==='function'?window.chkItems():null}catch(er){console.error('chkItems',er)}
 if(!D||typeof CHK==='undefined'){e.innerHTML='';return}
 const st=CHK.cur||(CHK.cur={ck:{},t:'',s:'',n:''}),sv=CHK.saved||[],n=D.L.filter(t=>st.ck[t]).length;
 e.innerHTML='<div class="glass-card u-card gap"><div class="u-h"><h2>Antes de salir</h2><span id="chkCnt">'+n+' de '+D.L.length+'</span></div><div class="u-s">'+
  '<p class="u-ck-info">'+esc(D.info)+'</p>'+
  '<div class="u-ml">'+D.L.map(t=>{const p=split(t),on=!!st.ck[t];return'<label class="u-r chk'+(on?' done':'')+'"><input type="checkbox" class="u-sr" data-ck="'+esc(t)+'"'+(on?' checked':'')+'><span class="u-ck">'+ic('check',11)+'</span><div class="t"><b>'+esc(p[0])+'</b>'+(p[1]?'<small>'+esc(p[1])+'</small>':'')+'</div></label>'}).join('')+'</div>'+
  '<div class="u-fixed'+(/^(Faltan|Sodio insuficiente|⚠)/.test(D.sal||'')?' w':'')+'"><span class="u-eb">Sales extra (automático)</span><p>'+esc(D.sal)+'</p></div>'+
  '<div class="u-g2"><label class="u-fld"><span class="u-eb">Temperatura prevista</span><input class="u-in" data-cf="t" placeholder="p. ej. 24 °C" value="'+esc(st.t||'')+'"></label><label class="u-fld"><span class="u-eb">Notas</span><input class="u-in" data-cf="n" placeholder="Notas" value="'+esc(st.n||'')+'"></label></div>'+
  '<div class="u-a"><button class="u-b p" type="button" data-cs="save">Guardar</button><button class="u-b" type="button" data-cs="clear">Desmarcar todo</button></div>'+
  (sv.length?acc('chksv',false,'<div class="t"><b>Guardadas</b><small>'+sv.length+(sv.length===1?' pauta':' pautas')+'</small></div>',sv.map((x,i)=>'<div class="u-xrow"><b>'+esc(x.n)+'</b> <span class="u-ck-info">'+esc(x.d)+'</span><div style="white-space:pre-line;font-size:.8rem;margin-top:4px;color:var(--mute)">'+esc(x.i.join('\n')+(x.t?'\nTemperatura: '+x.t:'')+(x.s?'\nSales: '+x.s:'')+(x.nt?'\nNotas: '+x.nt:''))+'</div><button class="u-b" type="button" data-cs="del'+i+'" style="margin-top:6px">Borrar</button></div>').join('')):'')+
  '</div></div>'}
window.chk=chk;
document.addEventListener('change',e=>{const c=e.target.closest&&e.target.closest('#chk [data-ck]');if(!c)return;const r=c.closest('.u-r.chk');if(r)r.classList.toggle('done',c.checked);chkCount()});
/* ---------- modo «Por duración»: mandos de index.html (IDs de aff-core.js) ---------- */
function uiDur(){
 if(typeof S==='undefined')return;
 const sw=$('bagSw');if(sw)sw.setAttribute('aria-checked',String(!!+S.bags));
 const m=Math.round((+S.h||0)*60),L=[500,650,800][+S.temp]||650;
 const ps=$('pSum');if(ps)ps.textContent=Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h · '+S.r+' g/h · '+['fresco','templado','caluroso'][+S.temp];
 const rn=$('ratioNote');if(rn)rn.textContent='Ratio maltodextrina:fructosa '+(+S.r>60?'1:0,8 (más de 60 g/h)':'2:1 (hasta 60 g/h)');
 const lq=$('avLiq');if(lq)lq.textContent=L+' ml/h'}
if(typeof window.sync==='function'){const s0=window.sync;window.sync=function(){const r=s0.apply(this,arguments);uiDur();return r}}
if(typeof window.render==='function'){const r0=window.render;window.render=function(){const r=r0.apply(this,arguments);uiDur();return r}}
[].slice.call(document.querySelectorAll('#p1 i[data-i]')).forEach(el=>{el.outerHTML=ic(el.dataset.i,+el.dataset.s||18)});
uiDur();
window.AVUI={ic,gl,nf,hm,esc,acc,kp,result,open:OPEN,uiDur,chkCount,r10};
}catch(e){console.error('Avituallamiento (interfaz)',e)}})();
