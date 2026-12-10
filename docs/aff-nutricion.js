(function(){var host=document.getElementById('nutri'),root=host.attachShadow({mode:'open'});
var CSS=":host{display:block;font:15px/1.4 Outfit,system-ui,sans-serif;color:var(--ink);font-variant-numeric:tabular-nums;--mono:\"Space Mono\",ui-monospace,Menlo,monospace;--card:rgba(255,255,255,.62);--ink:#1a1a1a;--mut:#6b6b66;--line:rgba(0,0,0,.1);--inp:rgba(5,150,105,.07);--acc:#059669;--accbg:rgba(5,150,105,.12);--pos:#047857;--neg:#c2502e;--warn:rgba(224,122,95,.16);--warnink:#9a4a35;--sel:#059669;--selink:#fff;--lime:#34d399;--sh:0 8px 32px rgba(0,0,0,.08);color-scheme:light;}\n:host([data-theme=\"dark\"]){--card:rgba(255,255,255,.05);--ink:#f5f5f4;--mut:rgba(245,245,244,.6);--line:rgba(255,255,255,.1);--inp:rgba(255,255,255,.06);--acc:#34d399;--accbg:rgba(52,211,153,.16);--pos:#6ee7b7;--neg:#f0a07a;--warn:rgba(224,122,95,.2);--warnink:#f0b49a;--sel:#34d399;--selink:#0a0f0d;--lime:#34d399;--sh:none;color-scheme:dark;}\n.nu{max-width:620px;margin:0 auto;padding-bottom:20px}\n.card{background:var(--card);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:24px;padding:20px 18px;margin-bottom:12px;box-shadow:var(--sh)}\n.hero{background:var(--inp);border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}\n.tabw{position:sticky;top:8px;z-index:20;display:flex;justify-content:center;pointer-events:none;margin-bottom:14px}\n.tabs{box-shadow:0 8px 24px rgba(0,0,0,.14);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}\n.dl,h1{display:none!important}\n\n\n\n\n*{box-sizing:border-box}\n\n\n\n\n\n\n\n.cap,.mh,.rh,.wh{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}\n.cap{margin:0 6px 10px;font-size:12px}\nh1{font-size:clamp(2.1rem,9vw,3.2rem);line-height:1.04;letter-spacing:-.045em;font-weight:300;margin:0 6px 20px}h1 #ps{color:#A6A6A1}\n.dl{display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:12px;color:var(--mut);letter-spacing:.02em;margin:4px 6px 10px}.dl i{width:6px;height:6px;border-radius:50%;background:#A8DC3A}\n.sub{font-size:34px;line-height:1.05;letter-spacing:-.035em;font-weight:500;color:var(--mut);margin:0 6px 20px}\n\nh2{font-size:20px;font-weight:500;letter-spacing:-.01em;margin:0 0 14px}\nlabel{display:block;font-size:12px;color:var(--mut)}\ninput[type=text],input[type=date]{width:100%;margin-top:4px;padding:11px 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--inp);border:1px solid transparent;border-radius:14px;text-align:right}\ninput[type=text]:focus,input[type=date]:focus,button:focus-visible,input[type=range]:focus-visible{outline:2px solid var(--acc);outline-offset:1px}\ninput:disabled{opacity:.4}\n.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.meta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;font-size:13px;color:var(--mut)}\n.meta b{color:var(--ink);font-weight:500}\n.meta label{display:flex;align-items:center;gap:6px}\n.meta input{width:76px;margin:0;padding:7px}\n.mh,.mr,.rh,.rr{display:grid;gap:6px;align-items:center}\n.mh,.mr{grid-template-columns:minmax(0,1fr) 56px 56px 56px 36px}\n.mh,.rh{text-align:right;margin-bottom:6px}\n.mh span:first-child,.rh span:first-child{text-align:left}\n.mr{margin-bottom:6px}\n.mr input[type=text]{margin:0;padding:10px 4px}\n.nm{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--ink)}\n.nm input{width:18px;height:18px;accent-color:var(--acc)}\n.lk{border:0;background:var(--inp);border-radius:12px;height:40px;font-size:15px;cursor:pointer}\n.lk.on{background:var(--accbg)}\n.fix{text-align:center;color:var(--mut)}\n.hint{font-size:12px;color:var(--mut);margin:10px 0 0}\n.link{background:none;border:0;color:var(--acc);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;padding:4px 0}\n.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--inp);border-radius:999px;padding:4px;margin-top:4px}\n.seg button{padding:10px;border:0;border-radius:999px;background:transparent;color:var(--ink);font:inherit;font-size:14px;cursor:pointer}\n.seg button.on{background:var(--sel);color:var(--selink);font-weight:500}\n.tog{width:100%;margin-top:12px;padding:12px;border-radius:999px;border:0;background:var(--inp);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}\n.tog.on{background:var(--warn);color:var(--warnink);font-weight:500}\n.sp{margin-top:12px}\ninput[type=range]{width:100%;accent-color:var(--acc);margin:8px 0 0}\n.stats{margin:18px 0 16px}\n.st{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--line)}\n.st small{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}\n.st b{font-size:20px;font-weight:500;letter-spacing:-.02em}\n.st em{font-style:normal;font-size:12px;color:var(--mut);min-width:64px;text-align:right}\n.rh,.rr{grid-template-columns:minmax(0,1fr) repeat(4,54px)}\n.rr{padding:9px 0;border-top:1px solid var(--line)}\n.rr.fixed .nm{color:var(--mut)}\n.rr.tot{border-top:1px solid var(--ink);font-weight:500}\n.c{text-align:right;display:flex;flex-direction:column;line-height:1.15}\n.c b{font-size:15px;font-weight:500}\n.c em{font-style:normal;font-size:11px;color:var(--mut)}\n.up{color:var(--pos)!important}.dn{color:var(--neg)!important}\n.alert{background:var(--warn);color:var(--warnink);border-radius:16px;padding:10px 13px;font-size:13px;margin-top:10px}\n.note{background:var(--accbg);color:var(--ink);border-radius:16px;padding:10px 13px;font-size:13px;margin-top:10px}\n.btns{display:flex;gap:8px;margin-top:14px}\n.btns button{flex:1;padding:13px;border-radius:999px;border:0;background:var(--inp);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}\n.btns button.p{background:var(--sel);color:var(--selink);font-weight:500}\n.chk{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink);padding-top:18px}\n.chk input{width:20px;height:20px;accent-color:var(--acc)}\n\n.days{background:var(--card);border-radius:24px;padding:6px;box-shadow:var(--sh);display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:12px}\n.days:empty{display:none}\n.dc{border:0;background:transparent;color:var(--ink);border-radius:18px;padding:8px 0;font:inherit;display:flex;flex-direction:column;align-items:center;cursor:pointer;line-height:1.25}\n.dc span{font-family:var(--mono);font-size:11px;text-transform:uppercase;color:var(--mut)}.dc b{font-size:17px;font-weight:500}.dc small{font-size:10px;color:var(--mut)}\n.dc.on{background:var(--sel);color:var(--selink)}\n.dc.on span,.dc.on small{color:inherit;opacity:.75}\n.rw{display:flex;gap:10px;align-items:center;margin-top:16px}\n#ring{flex:0 0 118px}\n#wsum{flex:1;min-width:0}\n.wsum{font-size:13px;line-height:1.55}\n.wsum b{font-weight:500}\n.wh,.wr{display:grid;grid-template-columns:minmax(0,1fr) 50px 54px 50px 54px 22px;gap:6px;align-items:center}\n.wh{text-align:right;margin-bottom:6px;margin-top:14px}\n.wh span:first-child,.wr span:first-child{text-align:left}\n.wr{padding:8px 0;border-top:1px solid var(--line);font-size:13px;text-align:right}\n.wr.now{font-weight:500}\n.wr.empty{color:var(--mut)}\n.x{border:0;background:none;color:var(--mut);cursor:pointer;font-size:15px;padding:0}\n\n.tabs{pointer-events:auto;display:flex;gap:2px;background:var(--card);border-radius:999px;padding:5px;box-shadow:0 8px 30px rgba(0,0,0,.18)}\n.tabs button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:0;background:transparent;color:var(--ink);font:inherit;font-size:14px;padding:10px 16px;border-radius:999px;cursor:pointer}\n.tabs button.on{background:var(--sel);color:var(--selink)}\n.gauge{max-width:310px;margin:0 auto}.gauge svg{width:100%;height:auto;display:block}\n.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:4px 0 22px}\n.chip{background:var(--inp);color:var(--ink);border-radius:999px;padding:7px 13px;font-size:13px}\n.chip.lime{background:var(--lime);color:#111;font-weight:500}\n.mcap{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin-bottom:12px}\n.mb{margin-bottom:15px}.mt{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;margin-bottom:7px}\n.mt b{font-weight:500;font-size:17px}.mt em{font-style:normal;font-size:12px;color:var(--mut);margin-left:8px}\n.bar{height:9px;border-radius:99px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;border-radius:99px}\n.resbox{background:rgba(255,255,255,.06);border-radius:22px;padding:14px 14px 6px}\n#res .rr:first-child{border-top:0}\n.b1{text-align:center;margin:4px 0 16px}.num1{font-size:64px;font-weight:500;letter-spacing:-.04em;line-height:1.05;margin-top:6px}.u1{color:var(--mut);font-size:13px}\n.rings{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 6px}\n.rg{display:flex;flex-direction:column;align-items:center}.rg svg{width:100%;max-width:104px;height:auto}\n.rg b{font-size:18px;font-weight:500;margin-top:8px}.rg span{font-family:var(--mono);font-size:11px;color:var(--mut);margin-top:2px}\n.st b.sm{grid-column:2/4;text-align:right;font-size:14px;line-height:1.3}\n.rg b.rl{margin:0 0 6px}.rg span{margin-top:8px}\n.b1 svg{width:100%;max-width:210px;height:auto;display:block;margin:0 auto}\n",HTML="<div class=\"nu\"><div class=\"dl\"><i><\/i><span id=\"dd\"><\/span><\/div>\n<h1><span id=\"pt\"><\/span> <span id=\"ps\"><\/span><\/h1>\n<div class=\"days\" id=\"days\"><\/div>\n\n<section class=\"card hero\" id=\"s1\"><h2>1. Totales del plan<\/h2>\n<div id=\"big1\"><\/div><div class=\"stats\" id=\"rows1\"><\/div>\n<div class=\"mcap\">Editar totales<\/div>\n<div class=\"g3\">\n<label>CH (g)<input type=\"text\" id=\"tch\" inputmode=\"decimal\"><\/label>\n<label>Proteína (g)<input type=\"text\" id=\"tp\" inputmode=\"decimal\"><\/label>\n<label>Grasas (g)<input type=\"text\" id=\"tg\" inputmode=\"decimal\"><\/label>\n<\/div>\n<div class=\"meta\"><span>Los g/kg usan este peso<\/span><label>kg<input type=\"text\" id=\"peso\" inputmode=\"decimal\"><\/label><\/div>\n<div id=\"mismatch\"><\/div>\n<div id=\"fcheck\"><\/div>\n<\/section>\n\n<section class=\"card\" id=\"s2\"><h2>2. Comidas del plan<\/h2>\n<div class=\"mh\"><span>Comida<\/span><span>CH<\/span><span>P<\/span><span>G<\/span><span><\/span><\/div>\n<div id=\"meals\"><\/div>\n<div class=\"meta\"><span>Suma de comidas: <b id=\"ms\"><\/b> kcal<\/span><button class=\"link\" id=\"sumBtn\" type=\"button\">Copiar suma a totales<\/button><\/div>\n<p class=\"hint\">🔒 comida ya tomada: no se modifica. Activa Intraentreno y Snack solo si tu plan los incluye.<\/p>\n<\/section>\n\n<section class=\"card\" id=\"s3\"><h2>3. Entrenamiento y déficit<\/h2>\n<div class=\"g2\">\n<label>kJ previstos<input type=\"text\" id=\"kjP\" inputmode=\"decimal\"><\/label>\n<label>kJ reales<input type=\"text\" id=\"kjR\" inputmode=\"decimal\" placeholder=\"= previstos\"><\/label>\n<\/div>\n<button class=\"tog\" id=\"susp\" type=\"button\">Entreno suspendido<\/button>\n\n<div class=\"sp\"><label>Momento del entreno<\/label>\n<div class=\"seg\"><button type=\"button\" id=\"wm\">Mañana<\/button><button type=\"button\" id=\"wt\">Tarde<\/button><\/div><\/div>\n<div class=\"g2 sp\">\n<label>Déficit planificado (kcal)<input type=\"text\" id=\"dP\" inputmode=\"decimal\"><\/label>\n<label>Déficit de hoy (kcal)<input type=\"text\" id=\"dH\" inputmode=\"decimal\" placeholder=\"= planificado\"><\/label>\n<\/div>\n<div class=\"sp\"><label>Si hay que subir kcal: <b id=\"pctUL\"><\/b><\/label>\n<input type=\"range\" aria-label=\"Porcentaje al subir kcal\" id=\"pctUp\" min=\"0\" max=\"100\" step=\"5\"><\/div>\n<div class=\"sp\"><label>Si hay que bajar kcal: <b id=\"pctDL\"><\/b><\/label>\n<input type=\"range\" aria-label=\"Porcentaje al bajar kcal\" id=\"pctDn\" min=\"0\" max=\"100\" step=\"5\"><\/div>\n<div class=\"g2 sp\"><label>Ignorar ajustes menores de (kcal)<input type=\"text\" id=\"thr\" inputmode=\"decimal\"><\/label><label class=\"chk\"><input type=\"checkbox\" id=\"rnd\">Redondear a 5 g<\/label><\/div>\n<p class=\"hint\">1 kJ ≈ 1 kcal. La proteína no se toca. Entreno de mañana: se ajustan comida, merienda y cena. De tarde: merienda y cena.<\/p>\n<\/section>\n\n<section class=\"card hero\" id=\"s4\"><h2>4. Plan recalculado<\/h2>\n<div id=\"big\"><\/div><div id=\"macros\"><\/div><div class=\"stats\" id=\"stats\"><\/div>\n<div class=\"resbox\"><div class=\"rh\"><span>Comida<\/span><span>CH<\/span><span>P<\/span><span>G<\/span><span>kcal<\/span><\/div><div id=\"res\"><\/div><\/div>\n<div id=\"warns\"><\/div>\n<div class=\"btns\"><button type=\"button\" id=\"reset\">Restablecer día<\/button><button type=\"button\" class=\"p\" id=\"copy\">Copiar resultado<\/button><\/div>\n<\/section>\n<section class=\"card\" id=\"s5\"><h2>5. Seguimiento semanal del déficit<\/h2>\n<div class=\"g3\">\n<label>Día<input type=\"date\" id=\"date\"><\/label>\n<label>Base sin entreno (kcal)<input type=\"text\" id=\"base\" inputmode=\"decimal\"><\/label>\n<label>Objetivo semanal (%)<input type=\"text\" id=\"wk\" inputmode=\"decimal\"><\/label>\n<\/div>\n<div class=\"btns\"><button type=\"button\" class=\"p\" id=\"saveDay\">Guardar este día<\/button><button type=\"button\" class=\"p\" id=\"weekSum\">Resumen Semana<\/button><\/div>\n<div id=\"wsMsg\"><\/div>\n<div style=\"margin-top:12px\">\n<div class=\"rw\"><div id=\"ring\"><\/div><div id=\"wsum\"><\/div><\/div>\n<div class=\"wh\"><span>Día<\/span><span>Plan<\/span><span>Real<\/span><span>Gasto<\/span><span>Ingesta<\/span><span><\/span><\/div>\n<div id=\"week\"><\/div><\/div>\n<p class=\"hint\">Plan y Real: déficit en kcal (Real = gasto − ingesta). Gasto estimado: base + kJ reales. Ingesta: kcal consumidas registradas en Comidas para ese día. El día en edición cuenta con los valores actuales (●); pulsa Guardar para conservarlo. Los días sin datos no cuentan. «Resumen Semana» descarga un archivo con instrucciones para Claude y los días guardados de la semana mostrada.<\/p>\n<\/section><\/div>";root.innerHTML='<style>'+CSS+'</style>'+HTML;
var th=function(){host.setAttribute('data-theme',document.documentElement.getAttribute('data-theme')||'light')};th();new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

var KEY="recalc-nutri-v1";
var MEALS=[{id:"des",n:"Desayuno"},{id:"com",n:"Comida"},{id:"mer",n:"Merienda"},{id:"cen",n:"Cena"},{id:"int",n:"Intraentreno",opt:1},{id:"sna",n:"Snack",opt:1}];
var DEF={tot:{ch:600,p:145,g:70},peso:69.5,m:{des:{ch:110,p:30,g:15,on:1},com:{ch:170,p:45,g:20,on:1},mer:{ch:60,p:25,g:10,on:1},cen:{ch:120,p:45,g:25,on:1},int:{ch:140,p:0,g:0,on:1},sna:{ch:0,p:0,g:0,on:0}},kjP:1500,kjR:"",base:2400,wk:10,pctUp:85,pctDn:90,thr:100,rnd:1,susp:0,when:"m",dP:300,dH:"",lock:null,log:{}};
function lockDef(w){return w==="t"?{des:1,com:1,mer:0,cen:0,sna:0}:{des:1,com:0,mer:0,cen:0,sna:0};}
var S=null;
try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}
if(!S||!S.m){S=JSON.parse(JSON.stringify(DEF));}
if(!S.lock)S.lock=lockDef(S.when);
["base","wk","pctUp","pctDn","thr","rnd"].forEach(function(k){if(S[k]===undefined)S[k]=DEF[k];});
if(!S.log)S.log={};
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
if(!S.plan)S.plan={};if(!S.days)S.days={};if(!S.notas)S.notas={};
function snap(){return JSON.parse(JSON.stringify({tot:S.tot,m:S.m,kjP:S.kjP,kjR:S.kjR,susp:S.susp,when:S.when,dP:S.dP,dH:S.dH,lock:S.lock}));}
function applySnap(sn){sn=JSON.parse(JSON.stringify(sn));["tot","m","kjP","kjR","susp","when","dP","dH"].forEach(function(k){S[k]=sn[k];});S.lock=sn.lock||lockDef(sn.when);}
function planToSnap(d){
  var m={},c=d.comidas||{},t={ch:0,p:0,g:0};
  MEALS.forEach(function(x){var s=c[x.id],on=x.opt?(s&&s.on!==0?1:0):1;s=s||{};m[x.id]={ch:+s.ch||0,p:+s.p||0,g:+s.g||0,on:on};if(on){t.ch+=m[x.id].ch;t.p+=m[x.id].p;t.g+=m[x.id].g;}});
  var w=d.momento==="t"?"t":"m";
  return {tot:d.totales?{ch:+d.totales.ch||0,p:+d.totales.p||0,g:+d.totales.g||0}:t,m:m,kjP:+d.kjPrev||0,kjR:"",susp:0,when:w,dP:+d.deficit||0,dH:"",lock:lockDef(w)};
}
function enterDay(k){var sn=S.days[k]||(S.plan[k]?planToSnap(S.plan[k]):null);if(sn)applySnap(sn);S.date=k;}
function loadPlan(o){
  if(!o||!Array.isArray(o.dias)||!o.dias.length)throw new Error("formato no válido (falta la lista dias)");
  var plan={};
  o.dias.forEach(function(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha||""))throw new Error("fecha no válida: "+d.fecha);plan[d.fecha]=d;});
  S.plan=plan;S.days={};
  if(o.peso)S.peso=+o.peso;if(o.base)S.base=+o.base;if(o.objetivoSemanalPct)S.wk=+o.objetivoSemanalPct;
  var td=iso(new Date()),ks=Object.keys(plan).sort();
  enterDay(plan[td]?td:ks[0]);setInputs();calc();
}
function renderDays(){
  var p0=S.date.split("-"),d0=new Date(+p0[0],+p0[1]-1,+p0[2]),ks=Object.keys(S.plan).sort(),cu=S.plan[S.date];
  $("dd").textContent=d0.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
  var hr=new Date().getHours();$("pt").textContent=(hr<6?"Buenas noches":hr<13?"Buenos días":hr<21?"Buenas tardes":"Buenas noches")+", Alfredo.";
  $("ps").textContent=TT[(d0.getDay()+6)%7];
  if(!ks.length){$("days").innerHTML="";return;}
  $("days").innerHTML=ks.map(function(k){var p=k.split("-"),dt=new Date(+p[0],+p[1]-1,+p[2]),sn=S.days[k]||planToSnap(S.plan[k]);
    return '<button type="button" class="dc'+(k===S.date?" on":"")+'" data-k="'+k+'"><span>'+DN[(dt.getDay()+6)%7]+"</span><b>"+dt.getDate()+"</b><small>"+(sn.kjP?fmt(sn.kjP):"Desc.")+"</small></button>";}).join("");

}
(function(){var td=iso(new Date()),ks=Object.keys(S.plan).sort();
  if(ks.length){enterDay(S.plan[td]?td:(S.plan[S.date]?S.date:ks[0]));}else S.date=td;})();
var $=function(i){return root.getElementById(i);};
function num(v){var x=parseFloat(String(v).replace(",","."));return isNaN(x)?0:x;}
function blank(i){return $(i).value.trim()==="";}
function fmt(x){return Math.round(x).toLocaleString("es-ES");}
function dfmt(d){var r=Math.round(d);return r===0?"·":(r>0?"+":"−")+Math.abs(r);}
function cls(d){var r=Math.round(d);return r>0?"up":r<0?"dn":"";}
function kc(m){return m.ch*4+m.p*4+m.g*9;}

MEALS.forEach(function(m){
  var d=document.createElement("div");d.className="mr";
  d.innerHTML='<label class="nm">'+(m.opt?'<input type="checkbox" id="on_'+m.id+'">':"")+"<span>"+m.n+"</span></label>"+
  ["ch","p","g"].map(function(k){return '<input type="text" inputmode="decimal" id="'+m.id+"_"+k+'" aria-label="'+m.n+" "+k+'">';}).join("")+
  (m.id==="int"?'<span class="fix">·</span>':'<button type="button" class="lk" id="lk_'+m.id+'" aria-label="Fijar '+m.n+'"></button>');
  $("meals").appendChild(d);
});

function setInputs(){
  $("tch").value=S.tot.ch;$("tp").value=S.tot.p;$("tg").value=S.tot.g;$("peso").value=S.peso;
  MEALS.forEach(function(m){var s=S.m[m.id];$(m.id+"_ch").value=s.ch;$(m.id+"_p").value=s.p;$(m.id+"_g").value=s.g;if(m.opt)$("on_"+m.id).checked=!!s.on;});
  $("kjP").value=S.kjP;$("kjR").value=S.kjR;$("dP").value=S.dP;$("dH").value=S.dH;$("pctUp").value=S.pctUp;$("pctDn").value=S.pctDn;$("thr").value=S.thr;$("rnd").checked=!!S.rnd;
  $("base").value=S.base;$("wk").value=S.wk;$("date").value=S.date;
}
function readInputs(){
  S.tot={ch:num($("tch").value),p:num($("tp").value),g:num($("tg").value)};
  S.peso=num($("peso").value)||69.5;
  MEALS.forEach(function(m){var s=S.m[m.id];s.ch=num($(m.id+"_ch").value);s.p=num($(m.id+"_p").value);s.g=num($(m.id+"_g").value);if(m.opt)s.on=$("on_"+m.id).checked?1:0;});
  S.kjP=num($("kjP").value);S.kjR=$("kjR").value;S.dP=num($("dP").value);S.dH=$("dH").value;S.pctUp=num($("pctUp").value);S.pctDn=num($("pctDn").value);S.thr=num($("thr").value);S.rnd=$("rnd").checked?1:0;
  S.base=num($("base").value);S.wk=num($("wk").value);
}

function dist(v,d){
  var r=v.slice(),rem=d,used=0;
  for(var it=0;it<12&&Math.abs(rem)>0.01;it++){
    var idx=[];r.forEach(function(x,i){if(rem>0||x>0.001)idx.push(i);});
    if(!idx.length)break;
    var w=idx.map(function(i){return rem>0?r[i]+5:r[i];});
    var sw=w.reduce(function(a,b){return a+b;},0),u=0;
    idx.forEach(function(i,j){var a=rem*w[j]/sw;if(r[i]+a<0){u-=r[i];r[i]=0;}else{u+=a;r[i]+=a;}});
    used+=u;rem-=u;
  }
  return {v:r,used:used};
}

var HL={t:0,d:0},TT=["Come para rendir.","Cada gramo con sentido.","Ajusta sin miedo.","Combustible para la salida.","Recupera como entrenas.","Hoy se llena el depósito.","Come, descansa, repite."],LAST="",LIVE=null,DN=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
function nameOf(t){var n=String(t).split(/\s*(?:[·•|,(]|\s[-–—]\s|\d{1,2}:\d{2}|\d[\d.,]*\s*kJ|\d+\s*h\b|\d+\s*min)/i)[0].trim();return n||String(t);}
function durOf(c,t){
  if(c){var v=c.duracion!=null?c.duracion:c.duracionMin!=null?c.duracionMin:c.minutos;if(v!=null&&v!=="")return v;}
  var segs=String(t).split(/[,·|]/),k,sm;
  for(k=0;k<segs.length;k++){sm=segs[k].trim().match(/^(\d+)\s*h(?:\s*(\d{1,2})\s*(?:min|['′’])?)?$|^(\d+)\s*(?:min|['′’])$/i);if(sm)return sm[3]?+sm[3]:(+sm[1])*60+(+(sm[2]||0));}
  var m=String(t).match(/(\d+)\s*h(?:\s*(\d{1,2})(?![\d:])(?:\s*min)?)?\b/i);if(m)return(+m[1])*60+(+(m[2]||0));
  m=String(t).match(/(\d+)\s*min/i);return m?+m[1]:null;
}
function durTxt(v){if(v==null||v==="")return "—";if(typeof v==="number"||/^\d+$/.test(String(v))){var m=+v,hh=Math.floor(m/60),mm=m%60;return ((hh?hh+" h":"")+(hh&&mm?" ":"")+(mm?mm+" min":""))||"—";}return String(v);}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ringBig(val){var C=(2*Math.PI*66).toFixed(1);
  return '<svg viewBox="0 0 160 160" role="img" aria-label="Kcal del plan"><circle cx="80" cy="80" r="66" fill="none" stroke-width="22" style="stroke:var(--line)"/><circle cx="80" cy="80" r="66" fill="none" stroke-width="22" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 80 80)" style="stroke:#ff9b6a"/><text x="80" y="88" text-anchor="middle" style="fill:var(--ink);font-size:34px;font-weight:700;letter-spacing:-.04em;font-family:var(--mono)">'+val+'</text><text x="80" y="108" text-anchor="middle" style="fill:var(--mut);font-size:11px;font-family:inherit">kcal</text></svg>';
}
function ring3(col,lab,val){var C=(2*Math.PI*39).toFixed(1);
  return '<svg viewBox="0 0 100 100" role="img" aria-label="'+lab+'"><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" style="stroke:var(--line)"/><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 50 50)" style="stroke:'+col+'"/><text x="50" y="51" text-anchor="middle" style="fill:var(--ink);font-size:18px;font-weight:700;letter-spacing:-.04em;font-family:var(--mono)">'+val+'</text><text x="50" y="64" text-anchor="middle" style="fill:var(--mut);font-size:9px;font-family:inherit">g</text></svg>';
}
function hero1(planK){
  var kg=S.peso||69.5,cu=S.plan[S.date],tx=cu&&cu.entreno?cu.entreno:(S.kjP?"Entreno previsto":"Descanso"),
  hm=(tx.match(/\b\d{1,2}:\d{2}\b/)||["—"])[0],gas=S.base+S.kjP,pc=gas>0?S.dP/gas*100:0;
  var R=[["ch","CH","#e07a5f"],["p","P","#34d399"],["g","G","#d4a574"]].map(function(x){var v=S.tot[x[0]];
    return '<div class="rg"><b class="rl">'+x[1]+'</b>'+ring3(x[2],x[1],fmt(v))+'<span>'+(v/kg).toFixed(1).replace(".",",")+' g/kg</span></div>';}).join("");
  $("big1").innerHTML='<div class="b1">'+ringBig(fmt(planK))+'</div><div class="rings">'+R+'</div>';
  $("rows1").innerHTML=
   '<div class="st"><small>Entreno del día</small><b class="sm">'+esc(nameOf(tx))+'</b></div>'+
   '<div class="st"><small>Duración prevista</small><b>'+esc(durTxt(durOf(cu,tx)))+'</b></div>'+
   '<div class="st"><small>kJ previstos</small><b>'+(S.kjP?fmt(S.kjP)+" kJ":"—")+'</b></div>'+

   '<div class="st"><small>Déficit planificado</small><b>'+fmt(S.dP)+' kcal</b><em>'+pc.toFixed(1).replace(".",",")+' % del gasto</em></div>';
}
function hero4(tgt,eff,planK,fin,plan,kg){
  var r=planK>0?tgt/planK:1,n=45,mid=22,m=Math.round((Math.max(.5,Math.min(1.5,r))-.5)*(n-1)),lo=Math.min(mid,m),hi=Math.max(mid,m),s="";
  for(var i=0;i<n;i++){var a=Math.PI+i/(n-1)*Math.PI,c=Math.cos(a),d=Math.sin(a),on=i===m,pm=i===mid,bt=i>=lo&&i<=hi;
    var r2=(on||pm)?114:106,col=on?"var(--acc)":pm?"var(--ink)":bt?"var(--acc)":"var(--line)";
    s+='<line x1="'+(120+c*88).toFixed(1)+'" y1="'+(122+d*88).toFixed(1)+'" x2="'+(120+c*r2).toFixed(1)+'" y2="'+(122+d*r2).toFixed(1)+'" style="stroke:'+col+(bt&&!on&&!pm?";opacity:.55":"")+'" stroke-width="'+(on?4:2.6)+'" stroke-linecap="round"/>';}
  $("big").innerHTML='<div class="gauge"><svg viewBox="0 0 240 150" role="img" aria-label="Objetivo de hoy frente al plan">'+s+
   '<text x="120" y="84" text-anchor="middle" style="fill:var(--mut);font-size:9.5px;font-family:var(--mono);letter-spacing:.06em">OBJETIVO DE HOY</text>'+
   '<text x="120" y="122" text-anchor="middle" style="fill:var(--ink);font-size:44px;font-weight:500;letter-spacing:-.03em;font-family:inherit">'+fmt(tgt)+'</text>'+
   '<text x="120" y="141" text-anchor="middle" style="fill:var(--mut);font-size:11px;font-family:inherit">kcal</text></svg></div>'+
   '<div class="chips"><span class="chip">Plan '+fmt(planK)+' kcal</span><span class="chip lime">'+(eff?dfmt(eff)+" vs plan":"Plan sin cambios")+'</span></div>';
  var K=[["ch","Carbohidratos",4,"#e07a5f"],["p","Proteína",4,"#34d399"],["g","Grasas",9,"#d4a574"]],o='<div class="mcap">Reparto de energía</div>';
  K.forEach(function(x){var v=fin[x[0]],sh=fin.k>0?v*x[2]/fin.k*100:0,dd=v-plan[x[0]];
    o+='<div class="mb"><div class="mt"><span>'+x[1]+'</span><span><b>'+fmt(v)+' g</b><em class="'+cls(dd)+'">'+dfmt(dd)+'</em><em>'+(v/kg).toFixed(1).replace(".",",")+' g/kg</em></span></div><div class="bar"><i style="width:'+sh.toFixed(0)+'%;background:'+x[3]+'"></i></div></div>';});
  $("macros").innerHTML=o;
}
function ring(pa){
  var r=S.wk>0?pa/S.wk:0,n=60,f=Math.round(Math.min(r,1)*n),s="";
  for(var i=0;i<n;i++){var a=i/n*2*Math.PI-Math.PI/2,c=Math.cos(a),d=Math.sin(a);
    s+='<line x1="'+(60+c*46).toFixed(1)+'" y1="'+(60+d*46).toFixed(1)+'" x2="'+(60+c*56).toFixed(1)+'" y2="'+(60+d*56).toFixed(1)+'" style="stroke:'+(i<f?(r>1?"var(--neg)":"var(--ink)"):"var(--line)")+'" stroke-width="2.4" stroke-linecap="round"/>';}
  $("ring").innerHTML='<svg viewBox="0 0 120 120" width="118" height="118" role="img" aria-label="Déficit semanal">'+s+'<text x="60" y="60" text-anchor="middle" style="fill:var(--ink);font-size:22px;font-weight:500;font-family:inherit">'+pa.toFixed(1).replace(".",",")+'</text><text x="60" y="76" text-anchor="middle" style="fill:var(--mut);font-size:9px;font-family:inherit">% de '+S.wk+' %</text></svg>';
}
function loadLbl(x){return x<3?"Muy baja":x<5?"Baja":x<7?"Moderada":x<10?"Elevada":x<=12?"Muy elevada":"Excepcional";}
function renderWeek(dH,kjR,ink){
  LIVE={dP:S.dP,dH:dH,g:S.base+kjR,k:ink==null?null:Math.round(ink)};
  var p=S.date.split("-"),d0=new Date(+p[0],+p[1]-1,+p[2]),off=(d0.getDay()+6)%7;
  var sP=0,sA=0,sG=0,sK=0,gK=0,rows="";
  for(var i=0;i<7;i++){
    var d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+i),k=iso(d),now=k===S.date;
    var r=now?LIVE:S.log[k];
    if(r){sP+=r.dP;sA+=r.dH;sG+=r.g;if(r.k!=null){sK+=r.k;gK+=r.g;}}
    rows+='<div class="wr'+(now?" now":"")+(r?"":" empty")+'"><span>'+DN[i]+" "+d.getDate()+(now?" ●":"")+"</span>"+(r?"<span>"+fmt(r.dP)+"</span><span>"+(r.k!=null?fmt(r.g-r.k):"—")+"</span><span>"+fmt(r.g)+"</span><span>"+(r.k!=null?fmt(r.k):"—")+"</span>":"<span>—</span><span>—</span><span>—</span><span>—</span>")+"<span>"+(S.log[k]?'<button class="x" data-k="'+k+'" aria-label="Borrar día">✕</button>':"")+"</span></div>";
  }
  $("week").innerHTML=rows;
  var dR=gK-sK,pr=gK>0?dR/gK*100:0,sPk=0;for(var j=0;j<7;j++){var dd=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+j),kk=iso(dd),rq=kk===S.date?LIVE:S.log[kk];if(rq&&rq.k!=null)sPk+=rq.dP;}
  ring(pr);$("wsum").innerHTML=gK>0?'<div class="wsum">Déficit real (gasto − ingesta): <b>'+fmt(dR)+' kcal</b> ('+pr.toFixed(1).replace(".",",")+' % del gasto, objetivo '+S.wk+' %)<br>Planificado (días con ingesta): '+fmt(sPk)+' kcal · diferencia con el plan: '+dfmt(dR-sPk)+' kcal<br>Margen hasta el objetivo: <b class="'+(S.wk/100*gK-dR<0?"dn":"up")+'">'+dfmt(S.wk/100*gK-dR)+' kcal</b><br>Ingesta real: <b>'+fmt(sK)+' kcal</b></div>'+(pr>S.wk*1.5?'<div class="alert">El déficit real supera claramente el objetivo semanal. Valora pasar algún día a mantenimiento.</div>':""):'<div class="wsum">Sin ingesta real registrada esta semana: el déficit real es gasto − ingesta.</div>';
}
function calc(){
  readInputs();
  var planK=S.tot.ch*4+S.tot.p*4+S.tot.g*9;
  hero1(planK);
  var act=MEALS.filter(function(m){return !m.opt||S.m[m.id].on;}).map(function(m){var s=S.m[m.id];return {id:m.id,n:m.n,ch:s.ch,p:s.p,g:s.g,lock:m.id==="int"||!!S.lock[m.id]};});
  var sumK=act.reduce(function(a,m){return a+kc(m);},0);
  $("ms").textContent=fmt(sumK);
  $("mismatch").innerHTML=Math.abs(sumK-planK)>15?'<div class="alert">Las comidas suman '+fmt(sumK)+' kcal y los totales '+fmt(planK)+' kcal ('+dfmt(sumK-planK)+'). El recálculo usa las comidas como base.</div>':"";

  var kjR=S.susp?0:(blank("kjR")?S.kjP:num(S.kjR));
  var dH=blank("dH")?S.dP:num(S.dH);

  var dKj=kjR-S.kjP,dDef=-(dH-S.dP),dTot=dKj+dDef,small=!S.susp&&Math.abs(dTot)<S.thr,eff=small?0:dTot;
  var fk=S.base+S.kjP-S.dP;
  $("fcheck").innerHTML=Math.abs(planK-fk)>100?'<div class="alert">El plan ('+fmt(planK)+' kcal) no coincide con base + kJ − déficit = '+fmt(fk)+' kcal ('+fmt(S.base)+' + '+fmt(S.kjP)+' − '+fmt(S.dP)+'). Diferencia: '+dfmt(planK-fk)+' kcal.</div>':'<div class="note">El plan cuadra con base + kJ − déficit ('+fmt(fk)+' kcal).</div>';
  $("kjR").disabled=!!S.susp;
  $("kjR").placeholder=S.susp?"0 (suspendido)":"= previstos";
  var adj=act.map(function(m){return {id:m.id,n:m.n,ch:m.ch,p:m.p,g:m.g,lock:m.lock,o:m,removed:false};});
  var resid=eff;
  adj.forEach(function(m){if(m.id==="int"&&S.susp){resid+=kc(m.o);m.ch=0;m.p=0;m.g=0;m.removed=true;}});
  var open=adj.filter(function(m){return !m.lock;});
  var pct=(resid>=0?S.pctUp:S.pctDn)/100;
  var chk=resid*pct,gk=resid*(1-pct);
  var c1=dist(open.map(function(m){return m.ch;}),chk/4);
  var lo=(chk/4-c1.used)*4;
  var g1=dist(open.map(function(m){return m.g;}),(gk+lo)/9);
  var lo2=((gk+lo)/9-g1.used)*9,cv=c1.v,unc=0;
  if(Math.abs(lo2)>1){var c2=dist(cv,lo2/4);cv=c2.v;unc=(lo2/4-c2.used)*4;}
  var rr=function(x){return S.rnd?Math.round(x/5)*5:Math.round(x);};
  open.forEach(function(m,i){m.ch=Math.max(0,m.o.ch+rr(cv[i]-m.o.ch));m.g=Math.max(0,m.o.g+rr(g1.v[i]-m.o.g));});

  var tgt=planK+eff,fin={ch:0,p:0,g:0,k:0};
  adj.forEach(function(m){fin.ch+=m.ch;fin.p+=m.p;fin.g+=m.g;});
  fin.k=fin.ch*4+fin.p*4+fin.g*9;
  var plan={ch:0,p:0,g:0};act.forEach(function(m){plan.ch+=m.ch;plan.p+=m.p;plan.g+=m.g;});

  $("pctUL").textContent="CH "+S.pctUp+"% · G "+(100-S.pctUp)+"%";$("pctDL").textContent="CH "+S.pctDn+"% · G "+(100-S.pctDn)+"%";
  hero4(tgt,eff,planK,fin,plan,S.peso);$("stats").innerHTML=
   '<div class="st"><small>Δ entreno</small><b class="'+cls(dKj)+'">'+dfmt(dKj)+'</b><em>kJ reales '+fmt(kjR)+'</em></div>'+

   '<div class="st"><small>Δ déficit</small><b class="'+cls(dDef)+'">'+dfmt(dDef)+'</b><em>hoy '+fmt(dH)+' kcal</em></div>'+
   '<div class="st"><small>Carga de CH</small><b>'+loadLbl(fin.ch/S.peso)+'</b><em>'+(fin.ch/S.peso).toFixed(1).replace(".",",")+' g/kg'+(loadLbl(plan.ch/S.peso)!==loadLbl(fin.ch/S.peso)?' · plan '+loadLbl(plan.ch/S.peso):'')+'</em></div>';

  function cell(v,d){return '<span class="c"><b>'+fmt(v)+'</b><em class="'+cls(d)+'">'+dfmt(d)+'</em></span>';}
  var html=adj.map(function(m){
    return '<div class="rr'+(m.lock?" fixed":"")+'"><span class="nm">'+m.n+(m.removed?" (suprimido)":m.lock?" 🔒":"")+"</span>"+
    cell(m.ch,m.ch-m.o.ch)+cell(m.p,m.p-m.o.p)+cell(m.g,m.g-m.o.g)+cell(kc(m),kc(m)-kc(m.o))+"</div>";
  }).join("");
  html+='<div class="rr tot"><span class="nm">Total día</span>'+cell(fin.ch,fin.ch-plan.ch)+cell(fin.p,fin.p-plan.p)+cell(fin.g,fin.g-plan.g)+cell(fin.k,fin.k-sumK)+"</div>";
  $("res").innerHTML=html;

  var w=[],kg=S.peso,info=small&&Math.abs(dTot)>=1?'<div class="note">Diferencia de '+dfmt(dTot)+' kcal, por debajo del umbral ('+fmt(S.thr)+'): mantén el plan.</div>':"";
  if(!open.length&&Math.abs(resid)>1)w.push("No hay comidas ajustables: quedan "+dfmt(resid)+" kcal sin cubrir. Desbloquea alguna comida o activa Snack.");
  if(Math.abs(unc)>1)w.push("No se pueden repartir "+dfmt(unc)+" kcal con las comidas abiertas.");
  if(Math.abs(fin.k-tgt)>(S.rnd?70:25)&&!w.length)w.push("La suma final ("+fmt(fin.k)+" kcal) difiere del objetivo ("+fmt(tgt)+" kcal) por los totales del plan.");
  if(fin.p/kg<2)w.push("Proteína por debajo de 2,0 g/kg ("+(fin.p/kg).toFixed(1).replace(".",",")+").");
  if(fin.g/kg<0.8)w.push("Grasas por debajo de 0,8 g/kg ("+(fin.g/kg).toFixed(2).replace(".",",")+"). Considera reducir el déficit.");
  if(fin.ch/kg<3)w.push("CH por debajo de 3 g/kg ("+(fin.ch/kg).toFixed(1).replace(".",",")+").");
  $("warns").innerHTML=info+w.map(function(t){return '<div class="alert">'+t+"</div>";}).join("")+
   '<p class="hint">Resultado: CH '+(fin.ch/kg).toFixed(1).replace(".",",")+" · P "+(fin.p/kg).toFixed(1).replace(".",",")+" · G "+(fin.g/kg).toFixed(1).replace(".",",")+" g/kg</p>";

  LAST="Plan recalculado ("+(S.when==="m"?"entreno por la mañana":"entreno por la tarde")+(S.susp?", suspendido":"")+")\n"+
   "kJ: "+fmt(S.kjP)+" → "+fmt(kjR)+" | Déficit: "+fmt(S.dP)+" → "+fmt(dH)+" kcal\n"+
   "Objetivo: "+fmt(tgt)+" kcal ("+dfmt(eff)+")\n"+
   adj.map(function(m){return m.n+": CH "+m.ch+" / P "+m.p+" / G "+m.g+" ("+fmt(kc(m))+" kcal)"+(m.lock&&!m.removed?" [fija]":"");}).join("\n")+
   "\nTotal: CH "+fin.ch+" / P "+fin.p+" / G "+fin.g+" ("+fmt(fin.k)+" kcal)";

  MEALS.forEach(function(m){
    if(m.opt)["ch","p","g"].forEach(function(k){$(m.id+"_"+k).disabled=!S.m[m.id].on;});
    var b=$("lk_"+m.id);if(b){b.textContent=S.lock[m.id]?"🔒":"🔓";b.className="lk"+(S.lock[m.id]?" on":"");b.disabled=m.opt&&!S.m[m.id].on;}
  });
  $("wm").className=S.when==="m"?"on":"";$("wt").className=S.when==="t"?"on":"";
  $("susp").className="tog"+(S.susp?" on":"");
  $("susp").textContent=S.susp?"Entreno suspendido (toca para reactivar)":"Entreno suspendido";
  HL={t:tgt,d:eff};renderWeek(dH,kjR,(window.CMX&&CMX.ing)?CMX.ing(S.date):null);S.days[S.date]=snap();renderDays();
  renderNotas();
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
}

root.addEventListener("input",calc);
root.addEventListener("change",calc);
$("meals").addEventListener("click",function(e){
  var b=e.target.closest(".lk");if(!b)return;
  var id=b.id.slice(3);S.lock[id]=S.lock[id]?0:1;calc();
});
function setWhen(w){S.when=w;S.lock=lockDef(w);calc();}
$("wm").onclick=function(){setWhen("m");};
$("wt").onclick=function(){setWhen("t");};
$("susp").onclick=function(){S.susp=S.susp?0:1;calc();};
$("sumBtn").onclick=function(){
  var t={ch:0,p:0,g:0};
  MEALS.forEach(function(m){var s=S.m[m.id];if(!m.opt||s.on){t.ch+=s.ch;t.p+=s.p;t.g+=s.g;}});
  $("tch").value=t.ch;$("tp").value=t.p;$("tg").value=t.g;calc();
};
$("reset").onclick=function(){var d=S.plan[S.date];applySnap(d?planToSnap(d):DEF);setInputs();calc();};
$("copy").onclick=function(){
  var b=$("copy");
  function ok(){b.textContent="Copiado";setTimeout(function(){b.textContent="Copiar resultado";},1500);}
  try{navigator.clipboard.writeText(LAST).then(ok,function(){fb();});}catch(e){fb();}
  function fb(){var t=document.createElement("textarea");t.value=LAST;document.body.appendChild(t);t.select();try{document.execCommand("copy");ok();}catch(e){}document.body.removeChild(t);}
};
setInputs();calc();
$("saveDay").onclick=function(){if(!LIVE)return;S.log[S.date]={dP:LIVE.dP,dH:LIVE.dH,g:LIVE.g,k:LIVE.k};var b=$("saveDay");b.textContent="Guardado";setTimeout(function(){b.textContent="Guardar este día";},1500);calc();};

/* ---- Notas del día (panel al final de Comidas) ---- */
function renderNotas(){
  var h=document.getElementById("cnotas");if(!h)return;
  var ta=h.querySelector("textarea");
  if(!ta){
    h.innerHTML='<div class="card sc"><div class="hh mh"><b>Notas</b></div><textarea rows="4" aria-label="Notas del día" placeholder="RPE, sensaciones, digestión, saciedad…"></textarea></div>';
    ta=h.querySelector("textarea");
    ta.addEventListener("input",function(){
      if(!S.notas)S.notas={};
      var v=ta.value;if(v.trim()==="")delete S.notas[ta.dataset.d];else S.notas[ta.dataset.d]=v;
      try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
    });
  }
  if(ta.dataset.d!==S.date){ta.dataset.d=S.date;ta.value=S.notas[S.date]||"";}
}
/* ---- Resumen Semana: JSON con los días guardados de la semana mostrada ---- */
function r1(x){return Math.round(x*10)/10;}
function comLog(){try{var o=JSON.parse(localStorage.getItem("comidas")||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function comDia(L,k){
  var d=L[k];if(!d)return null;
  var sn=S.days[k],t={ch:0,p:0,g:0},n=0,ci=0;
  ["des","com","mer","cen","int","sna"].forEach(function(id){
    if((id==="int"||id==="sna")&&sn&&sn.m&&sn.m[id]&&!sn.m[id].on)return;
    (d[id]||[]).forEach(function(it){var f=it.m==="u"?it.q:it.q/100;t.ch+=it.ch*f;t.p+=it.p*f;t.g+=it.g*f;n++;if(id==="int")ci+=it.ch*f;});
  });
  return n?{ch:r1(t.ch),p:r1(t.p),g:r1(t.g),kcal:Math.round(t.ch*4+t.p*4+t.g*9),ci:r1(ci)}:null;
}
function pesoBie(k){
  try{
    if(typeof BI==="undefined"||!BI||!Array.isArray(BI.w))return null;
    var w=BI.w,B0=Date.UTC(2026,6,1),p=k.split("-"),i=Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-B0)/864e5);
    if(i>=w.length)i=w.length-1;
    for(;i>=0;i--){if(w[i]!=null&&isFinite(w[i]))return {kg:Math.round(w[i]*100)/100,fecha:new Date(B0+i*864e5).toISOString().slice(0,10)};}
  }catch(e){}
  return null;
}
var INSTR="INSTRUCCIONES PARA CLAUDE (proyecto NUTRICIÓN Y RENDIMIENTO)\n\nEste archivo es el reporte semanal. Realiza la EVALUACIÓN Y AJUSTE NUTRICIONAL SEMANAL de la semana indicada en \"semana\" (desde–hasta).\n\nDATOS\n- Única fuente de evaluación: los datos de este archivo. No consultes Intervals.icu para evaluar ni para decidir.\n- Un campo ausente o vacío es \"sin dato\", no 0. No estimes datos ausentes.\n- \"notas\" es un texto libre por día. Vacío = todo OK (RPE, sensaciones, digestión y saciedad). Solo se considera incidencia lo que el texto describa.\n- Un día de la semana sin fila, o un último día incompleto (según \"generado\"), no es evaluable: indícalo.\n- ch_g incluye ch_intraentreno_g (no sumarlos). El déficit ya incluye la estimación de fuerza: no añadir nada. Si kj_reales es igual a kj_previstos, comprueba que no sea una copia del previsto.\n- Sin TSS, HRV, sueño ni desacoplamiento: las conclusiones que dependan de ellos son no evaluables.\n\nEVALUACIÓN\n1. Qué ha funcionado y qué debe mejorar.\n2. Calorías y macronutrientes frente a la carga real (kJ reales frente a previstos) y frente a lo planificado.\n3. Déficit y evolución corporal: media semanal de peso frente a la anterior, sin perjudicar rendimiento ni recuperación.\n4. CH intraentrenamiento: CH/h consumidos frente a recomendados; actualizar la tabla de progresión 6.1.\n5. Ajustes necesarios en energía, CH, proteínas, grasas o distribución de comidas.\n6. Qué se mantiene y qué se modifica.\n\nREGLAS\n- Cambia parámetros solo si los datos lo respaldan. No cambies nada por fluctuaciones aisladas.\n- Distingue observaciones, hipótesis y conclusiones respaldadas.\n- Consulta 00, 01 y 02 del proyecto antes de evaluar.\n- Actualiza 02_Seguimiento_nutricional.md (evolución, conclusiones, ajustes, aprendizajes, hipótesis, formato del reporte). Si puedes modificarlo directamente, hazlo; si no, entrega la versión actualizada. No afirmes haber modificado nada si no lo has hecho.\n\nCIERRE (breve)\n- Valoración general de la semana.\n- Cambios que se aplicarán.\n- Criterios que se mantienen.\n- Qué comprobar en la próxima evaluación.\n\nDATOS DE LA SEMANA A CONTINUACIÓN:";
function chHora(k,ci){
  if(!(ci>0))return {v:0};
  try{
    if(typeof UP==="undefined"||!UP||!UP.cal||!Array.isArray(UP.cal.act))return {v:"#error#",e:"calendario sin cargar"};
    var s=0,n=0,bad=0;
    UP.cal.act.forEach(function(x){if(x&&x.d===k&&String(x.ty||"").toLowerCase()==="bici"){n++;var t=Number(x.s);if(x.s!=null&&x.s!==""&&isFinite(t)&&t>0)s+=t;else bad++;}});
    if(!n)return {v:0};
    if(bad||!(s>0))return {v:"#error#",e:"actividad de bici sin duración válida en el calendario"};
    var h=ci/(s/3600);
    if(!isFinite(h))return {v:"#error#",e:"resultado no válido"};
    return {v:r1(h)};
  }catch(er){return {v:"#error#",e:String(er&&er.message||er)};}
}
function objDia(k){
  var d=S.plan&&S.plan[k];if(!d)return null;
  var t=planToSnap(d).tot;
  return {ch:r1(t.ch),p:r1(t.p),g:r1(t.g),kcal:Math.round(t.ch*4+t.p*4+t.g*9)};
}
function durTxtH(s){var m=Math.round(s/60),h=Math.floor(m/60),mm=m%60;return h?h+" h "+(mm<10?"0":"")+mm+" min":mm+" min";}
function durDia(k){
  try{
    if(typeof UP==="undefined"||!UP||!UP.cal||!Array.isArray(UP.cal.act))return {v:"#error#",e:"calendario sin cargar"};
    var s=0,nb=0,bad=0,fz=0;
    UP.cal.act.forEach(function(x){if(!x||x.d!==k)return;var ty=String(x.ty||"").toLowerCase();
      if(ty==="bici"){nb++;var t=Number(x.s);if(x.s!=null&&x.s!==""&&isFinite(t)&&t>0)s+=t;else bad++;}
      else if(ty==="fuerza")fz++;});
    if(nb&&(bad||!(s>0)))return {v:"#error#",e:"actividad de bici sin duración válida en el calendario"};
    if(nb)return {v:durTxtH(s)+(fz?" y Fuerza":"")};
    return {v:fz?"Fuerza":"Descanso"};
  }catch(er){return {v:"#error#",e:String(er&&er.message||er)};}
}
function resumenSemana(){
  var p=S.date.split("-"),d0=new Date(+p[0],+p[1]-1,+p[2]),off=(d0.getDay()+6)%7,L=comLog(),rows=[],errs=[],sG=0,sK=0;
  var mon=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off)),sun=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+6));
  for(var i=0;i<7;i++){
    var k=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+i)),r=S.log[k];if(!r)continue;
    var sn=S.days[k],kjP=null,kjR;
    if(sn){kjP=num(sn.kjP);kjR=sn.susp?0:((sn.kjR==null||String(sn.kjR).trim()==="")?kjP:num(sn.kjR));}
    else kjR=r.g-S.base;
    var c=comDia(L,k),pw=pesoBie(k),real=r.k!=null?Math.round(r.g-r.k):null,chh=chHora(k,c?c.ci:0);
    var du=durDia(k),ob=objDia(k);
    if(chh.e&&r.k!=null&&c)errs.push({fecha:k,e:chh.e,c:"CH/h"});
    if(du.e)errs.push({fecha:k,e:du.e,c:"duracion_entrenamiento"});
    if(r.k!=null){sG+=r.g;sK+=r.k;}
    var si=(r.k!=null),sc=si&&c;/* sin ingesta o sin comidas = sin dato (null) */
    rows.push({fecha:k,duracion_entrenamiento:du.v,kcal_objetivo:ob?ob.kcal:null,ch_objetivo_g:ob?ob.ch:null,p_objetivo_g:ob?ob.p:null,g_objetivo_g:ob?ob.g:null,ch_g:sc?c.ch:null,p_g:sc?c.p:null,g_g:sc?c.g:null,kcal_comidas:sc?c.kcal:null,ch_intraentreno_g:sc?c.ci:0,"CH/h":sc?chh.v:0,
      deficit_real_kcal:real,kj_reales:Math.round(kjR),kj_previstos:kjP==null?null:Math.round(kjP),
      deficit_diario_real_pct:(si&&r.g>0)?r1((r.g-r.k)/r.g*100):null,
      peso_kg:pw?pw.kg:null,peso_fecha_dato:pw?pw.fecha:null,
      notas:String(S.notas[k]||"").trim()||"Todo OK"});
  }
  return {mon:mon,sun:sun,rows:rows,errs:errs,pct:sG>0?r1((sG-sK)/sG*100):null};
}
$("weekSum").onclick=function(){
  var b=$("weekSum"),m=$("wsMsg"),R=resumenSemana(),lb=function(k){var q=k.split("-");return new Date(+q[0],+q[1]-1,+q[2]).toLocaleDateString("es-ES",{day:"numeric",month:"short"});};
  if(!R.rows.length){m.innerHTML='<div class="alert">No hay días guardados en la semana '+lb(R.mon)+' – '+lb(R.sun)+'. Pulsa «Guardar este día» y vuelve a intentarlo.</div>';return;}
  var out={tipo:"AFF_resumen_semana",generado:new Date().toISOString(),semana:{desde:R.mon,hasta:R.sun},
    deficit_semanal_real_pct:R.pct,base_sin_entreno_kcal:S.base,dias:R.rows};
  var json=INSTR+"\n"+JSON.stringify(out,null,2),blob=new Blob([json],{type:"application/json;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="AFF_resumen_semana_"+R.mon+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);
  var sv=S.log[S.date],pend=!!LIVE&&(sv?(sv.dP!==LIVE.dP||sv.dH!==LIVE.dH||sv.g!==LIVE.g||sv.k!==LIVE.k):LIVE.k!=null);
  m.innerHTML='<div class="note">Resumen de '+lb(R.mon)+' – '+lb(R.sun)+': '+R.rows.length+(R.rows.length===1?' día guardado':' días guardados')+(R.pct==null?'. Sin ingesta registrada: no hay % semanal.':' · déficit semanal real '+String(R.pct).replace(".",",")+' %.')+'</div>'+
    (R.errs.length?'<div class="alert">Campos con #error# ('+R.errs.map(function(x){return lb(x.fecha)+' · '+x.c+': '+esc(x.e);}).join('; ')+'). El archivo se ha generado igualmente.</div>':'')+
    (pend?'<div class="alert">El día en edición ('+lb(S.date)+') no está guardado o ha cambiado desde que lo guardaste: el archivo usa solo lo guardado. Pulsa «Guardar este día» y genera el resumen de nuevo si quieres incluirlo.</div>':'');
  b.textContent="Resumen generado";setTimeout(function(){b.textContent="Resumen Semana";},1500);
};
$("week").addEventListener("click",function(e){var b=e.target.closest(".x");if(!b)return;delete S.log[b.dataset.k];calc();});
$("days").addEventListener("click",function(e){
  var b=e.target.closest(".dc");if(!b)return;
  readInputs();S.days[S.date]=snap();enterDay(b.dataset.k);setInputs();calc();
});
$("date").addEventListener("change",function(){
  var v=this.value;if(!v||v===S.date)return;
  readInputs();S.days[S.date]=snap();enterDay(v);setInputs();calc();
});

window.NUT={refresh:function(){try{calc()}catch(e){}},load:function(o,name){try{loadPlan(o);var k=Object.keys(S.plan).sort();return{ok:1,m:'pauta cargada ('+k.length+' días, '+k[0]+' – '+k[k.length-1]+')'}}catch(e){return{ok:0,m:'no se pudo leer la pauta: '+e.message}}},info:function(){var k=Object.keys(S.plan).sort();return{n:k.length,desde:k[0]||null,hasta:k[k.length-1]||null}},hora:function(d,k){var p=S.plan&&S.plan[d],c=p&&p.comidas&&p.comidas[k],h=c&&typeof c.hora==='string'?c.hora.trim():'';return /^([01]?\d|2[0-3]):[0-5]\d$/.test(h)?h:''}};
})();
