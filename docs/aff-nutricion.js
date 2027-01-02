(function(){var host=document.getElementById('nutri'),root=host.attachShadow({mode:'open'});
var CSS=`:host{display:block;font:15px/1.4 Outfit,system-ui,sans-serif;color:var(--ink);font-variant-numeric:tabular-nums;--mono:"Space Mono",ui-monospace,Menlo,monospace;--card:rgba(255,255,255,.62);--ink:#1a1a1a;--mut:#6b6b66;--line:rgba(0,0,0,.1);--inp:rgba(5,150,105,.07);--acc:#059669;--accbg:rgba(5,150,105,.12);--pos:#047857;--neg:#c2502e;--warn:rgba(224,122,95,.16);--warnink:#9a4a35;--sel:#059669;--selink:#fff;--lime:#34d399;--sh:0 8px 32px rgba(0,0,0,.08);color-scheme:light;}
:host([data-theme="dark"]){--card:rgba(255,255,255,.05);--ink:#f5f5f4;--mut:rgba(245,245,244,.6);--line:rgba(255,255,255,.1);--inp:rgba(255,255,255,.06);--acc:#34d399;--accbg:rgba(52,211,153,.16);--pos:#6ee7b7;--neg:#f0a07a;--warn:rgba(224,122,95,.2);--warnink:#f0b49a;--sel:#34d399;--selink:#0a0f0d;--lime:#34d399;--sh:none;color-scheme:dark;}
.nu{max-width:620px;margin:0 auto;padding-bottom:20px}
.card{background:var(--card);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-radius:24px;padding:20px 18px;margin-bottom:12px;box-shadow:var(--sh)}
.hero{background:var(--inp);border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
.tabw{position:sticky;top:8px;z-index:20;display:flex;justify-content:center;pointer-events:none;margin-bottom:14px}
.tabs{box-shadow:0 8px 24px rgba(0,0,0,.14);border:1px solid var(--line);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.dl,h1{display:none!important}
*{box-sizing:border-box}
.cap,.mh,.rh,.wh{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.cap{margin:0 6px 10px;font-size:12px}
h1{font-size:clamp(2.1rem,9vw,3.2rem);line-height:1.04;letter-spacing:-.045em;font-weight:300;margin:0 6px 20px}h1 #ps{color:#A6A6A1}
.dl{display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:12px;color:var(--mut);letter-spacing:.02em;margin:4px 6px 10px}.dl i{width:6px;height:6px;border-radius:50%;background:#A8DC3A}
.sub{font-size:34px;line-height:1.05;letter-spacing:-.035em;font-weight:500;color:var(--mut);margin:0 6px 20px}
h2{font-size:20px;font-weight:500;letter-spacing:-.01em;margin:0 0 14px}
label{display:block;font-size:12px;color:var(--mut)}
input[type=text],input[type=date],textarea{width:100%;margin-top:4px;padding:11px 10px;font:inherit;font-size:16px;color:var(--ink);background:var(--inp);border:1px solid transparent;border-radius:14px;text-align:right}
textarea{text-align:left;resize:vertical;font-size:14px;line-height:1.4}
input[type=text]:focus,input[type=date]:focus,textarea:focus,select:focus,button:focus-visible,input[type=range]:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
select{width:100%;margin-top:4px;padding:11px 10px;font:inherit;font-size:15px;color:var(--ink);background:var(--inp);border:1px solid transparent;border-radius:14px}
input:disabled{opacity:.4}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.g4 input{padding:10px 4px;text-align:center;font-size:15px}
.g4 input.ed{background:var(--accbg)}
.meta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;font-size:13px;color:var(--mut)}
.meta b{color:var(--ink);font-weight:500}
.meta label{display:flex;align-items:center;gap:6px}
.meta input{width:76px;margin:0;padding:7px}
.mh,.mr,.rh,.rr{display:grid;gap:6px;align-items:center}
.mh,.mr{grid-template-columns:minmax(0,1fr) 56px 56px 56px 36px}
.mh,.rh{text-align:right;margin-bottom:6px}
.mh span:first-child,.rh span:first-child{text-align:left}
.mr{margin-bottom:6px}
.mr input[type=text]{margin:0;padding:10px 4px}
.nm{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--ink)}
.nm small{font-size:11px;color:var(--mut)}
.rr .nm{display:block;line-height:1.25;min-width:0}
.rr .nm small{display:block;white-space:normal}
.nm input{width:18px;height:18px;accent-color:var(--acc)}
.lk{border:0;background:var(--inp);border-radius:12px;height:40px;font-size:15px;cursor:pointer}
.lk.on{background:var(--accbg)}
.fix{text-align:center;color:var(--mut)}
.hint{font-size:12px;color:var(--mut);margin:10px 0 0}
.link{background:none;border:0;color:var(--acc);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;padding:4px 0}
.seg{display:grid;grid-template-columns:1fr 1fr;background:var(--inp);border-radius:999px;padding:4px;margin-top:4px}
.seg button{padding:10px;border:0;border-radius:999px;background:transparent;color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
.seg button.on{background:var(--sel);color:var(--selink);font-weight:500}
.tog{width:100%;margin-top:12px;padding:12px;border-radius:999px;border:0;background:var(--inp);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
.tog.on{background:var(--warn);color:var(--warnink);font-weight:500}
.sp{margin-top:12px}
input[type=range]{width:100%;accent-color:var(--acc);margin:8px 0 0}
.stats{margin:18px 0 16px}
.st{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--line)}
.st small{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut)}
.st b{font-size:20px;font-weight:500;letter-spacing:-.02em}
.st em{font-style:normal;font-size:12px;color:var(--mut);min-width:64px;text-align:right}
.rh,.rr{grid-template-columns:minmax(0,1fr) repeat(4,54px)}
.rr{padding:9px 0;border-top:1px solid var(--line)}
.rr.fixed .nm{color:var(--mut)}
.rr.tot{border-top:1px solid var(--ink);font-weight:500}
.c{text-align:right;display:flex;flex-direction:column;line-height:1.15}
.c b{font-size:15px;font-weight:500}
.c em{font-style:normal;font-size:11px;color:var(--mut)}
.up{color:var(--pos)!important}.dn{color:var(--neg)!important}
.alert{background:var(--warn);color:var(--warnink);border-radius:16px;padding:10px 13px;font-size:13px;margin-top:10px}
.note{background:var(--accbg);color:var(--ink);border-radius:16px;padding:10px 13px;font-size:13px;margin-top:10px}
.btns{display:flex;gap:8px;margin-top:14px}
.btns button{flex:1;padding:13px;border-radius:999px;border:0;background:var(--inp);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
.btns button.p{background:var(--sel);color:var(--selink);font-weight:500}
.chk{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink);padding-top:18px}
.chk input{width:20px;height:20px;accent-color:var(--acc)}
.days{background:var(--card);border-radius:24px;padding:6px;box-shadow:var(--sh);display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:12px}
.days:empty{display:none}
.wnav{display:flex;justify-content:space-between;margin:-6px 8px 10px}
.dc{border:0;background:transparent;color:var(--ink);border-radius:18px;padding:8px 0;font:inherit;display:flex;flex-direction:column;align-items:center;cursor:pointer;line-height:1.25}
.dc span{font-family:var(--mono);font-size:11px;text-transform:uppercase;color:var(--mut)}.dc b{font-size:17px;font-weight:500}.dc small{font-size:10px;color:var(--mut)}
.dc.on{background:var(--sel);color:var(--selink)}
.dc.on span,.dc.on small{color:inherit;opacity:.75}
.rw{display:flex;gap:10px;align-items:center;margin-top:16px}
#ring{flex:0 0 118px}
#wsum{flex:1;min-width:0}
.wsum{font-size:13px;line-height:1.55}
.wsum b{font-weight:500}
.wh,.wr{display:grid;grid-template-columns:minmax(0,1fr) 50px 54px 50px 54px 22px;gap:6px;align-items:center}
.wh{text-align:right;margin-bottom:6px;margin-top:14px}
.wh span:first-child,.wr span:first-child{text-align:left}
.wr{padding:8px 0;border-top:1px solid var(--line);font-size:13px;text-align:right}
.wr.now{font-weight:500}
.wr.empty{color:var(--mut)}
.x{border:0;background:none;color:var(--mut);cursor:pointer;font-size:15px;padding:0}
.tabs{pointer-events:auto;display:flex;gap:2px;background:var(--card);border-radius:999px;padding:5px;box-shadow:0 8px 30px rgba(0,0,0,.18)}
.tabs button{touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:0;background:transparent;color:var(--ink);font:inherit;font-size:14px;padding:10px 16px;border-radius:999px;cursor:pointer}
.tabs button.on{background:var(--sel);color:var(--selink)}
.gauge{max-width:310px;margin:0 auto}.gauge svg{width:100%;height:auto;display:block}
.chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:4px 0 22px}
.chip{background:var(--inp);color:var(--ink);border-radius:999px;padding:7px 13px;font-size:13px}
.chip.lime{background:var(--lime);color:#111;font-weight:500}
.mcap{font-family:var(--mono);font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin-bottom:12px}
.mb{margin-bottom:15px}.mt{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;margin-bottom:7px}
.mt b{font-weight:500;font-size:17px}.mt em{font-style:normal;font-size:12px;color:var(--mut);margin-left:8px}
.bar{height:9px;border-radius:99px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;border-radius:99px}
.resbox{background:rgba(255,255,255,.06);border-radius:22px;padding:14px 14px 6px}
#res .rr:first-child{border-top:0}
.b1{text-align:center;margin:4px 0 16px}.num1{font-size:64px;font-weight:500;letter-spacing:-.04em;line-height:1.05;margin-top:6px}.u1{color:var(--mut);font-size:13px}
.rings{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 6px}
.rg{display:flex;flex-direction:column;align-items:center}.rg svg{width:100%;max-width:104px;height:auto}
.rg b{font-size:18px;font-weight:500;margin-top:8px}.rg span{font-family:var(--mono);font-size:11px;color:var(--mut);margin-top:2px}
.st b.sm{grid-column:2/4;text-align:right;font-size:14px;line-height:1.3}
.rg b.rl{margin:0 0 6px}.rg span{margin-top:8px}
.b1 svg{width:100%;max-width:210px;height:auto;display:block;margin:0 auto}
.chips.l{justify-content:flex-start;margin:0 0 10px}
.pg{border-top:1px solid var(--line);padding:4px 0}
.pg summary{cursor:pointer;font-size:15px;font-weight:500;padding:10px 0;list-style:none}
.pg summary::-webkit-details-marker{display:none}
.pg summary::after{content:"+";float:right;color:var(--mut)}
.pg[open] summary::after{content:"−"}
.pr{display:grid;grid-template-columns:minmax(0,1fr) 84px 44px;gap:8px;align-items:center;padding:6px 0}
.pr label span{font-size:14px;color:var(--ink);display:block;line-height:1.25}
.pr label small{display:block;font-size:11px;color:var(--mut);margin-top:2px}
.pr input{margin:0;padding:9px 8px}
.pr em{font-style:normal;font-size:11px;color:var(--mut)}
.pf{padding:6px 0}
.lg{font-size:12px;color:var(--mut);line-height:1.6}
.lg b{color:var(--ink);font-weight:500}
.dgr{border-top:1px solid var(--line);padding:10px 0}
.dgr:first-child{border-top:0}
.dgr .t{font-size:14px;margin-bottom:6px}
.dgr .t small{display:block;font-size:11px;color:var(--mut)}
.dgr .g3{grid-template-columns:1fr 1fr;align-items:start}
.dgr .chk{grid-column:1/-1;padding-top:4px;font-size:13px;line-height:1.2}
.dgr input[type=text]{text-align:center}
.cr{display:grid;grid-template-columns:22px minmax(0,1fr);gap:8px;font-size:13px;padding:8px 0;border-top:1px solid var(--line)}
.cr:first-child{border-top:0}
.cr i{font-style:normal;text-align:center;font-weight:500}
.cr.ok i{color:var(--pos)}.cr.no i{color:var(--neg)}
.cr small{display:block;color:var(--mut);font-size:12px}
.pw{display:flex;align-items:center;gap:8px;font-size:13px;margin-top:12px}
.pw input{width:20px;height:20px;accent-color:var(--acc);flex:0 0 auto}
.btns button:disabled{opacity:.45;cursor:default}
.btns.w{flex-wrap:wrap}
.btns.w button,.btns.w .fb{flex:1 1 42%}
.fb{display:block;flex:1;padding:13px;border-radius:999px;background:var(--inp);color:var(--ink);font-size:14px;text-align:center;cursor:pointer}
.fb input{display:none}
.fmt{font-family:var(--mono);font-size:11px;line-height:1.5;white-space:pre-wrap;word-break:break-word;color:var(--ink);background:var(--inp);border-radius:14px;padding:10px 12px;margin:6px 0 10px}
.g2>label{min-width:0}input[type=date]{min-width:0;font-size:15px;padding:11px 8px}
`,HTML=`<div class="nu"><div class="dl"><i></i><span id="dd"></span></div>
<h1><span id="pt"></span> <span id="ps"></span></h1>
<div class="days" id="days"></div>
<div class="wnav"><button class="link" id="wprev" type="button">‹ Semana anterior</button><button class="link" id="wnext" type="button">Semana siguiente ›</button></div>

<section class="card" id="sa"><h2>Pauta del día</h2>
<div id="autoInfo"></div>
<div id="intraBox"></div>
<div class="g2 sp" id="intraRow" hidden>
<label>Intra (g de CH del día)<input type="text" id="intraG" inputmode="decimal" placeholder="0"></label>
<div class="btns" style="margin:0;align-self:end"><button type="button" id="regen">Regenerar día</button></div>
</div>
<p class="hint" style="margin-top:6px">Intra vacío = automático (tabla 6.1 con el escalón de Ajustes › Intra). Un número lo fija a mano para ese día; 0 = sin intra.</p>
<div id="digBox" hidden>
<div class="mcap" style="margin-top:16px;margin-bottom:6px">Digestión de la sesión</div>
<div id="digRows"></div>
<p class="hint">0 sin molestias · 1 leves · 2 moderadas · 3 fuertes. Sin esta nota el escalón de CH/h no puede subir. Una digestión de 2 o más en una sesión del tramo largo o en una salida real de más de 2 h 30 baja el escalón.</p>
</div>
<div id="hrBox" hidden>
<div class="mcap" style="margin-top:16px;margin-bottom:6px">Horario del día</div>
<div class="g2"><label>Hora del entreno<input type="text" id="hS" inputmode="numeric" placeholder="HH:MM"></label><p class="hint" id="hSrc" style="align-self:end;margin:0"></p></div>
<div class="g4 sp" id="hM"></div>
<div id="rolInfo"></div>
<p class="hint">Las horas de las comidas salen de Ajustes y se mueven solas para dejar una comida previa y otra posterior al entreno. Si editas una hora, esa comida queda fija (casilla en verde). Vacía el campo para volver a la hora automática.</p>
</div>
<div id="autoWarn"></div>
</section>

<section class="card hero" id="s1"><h2>1. Totales del plan</h2>
<div id="big1"></div><div class="stats" id="rows1"></div>
<div class="mcap">Editar totales</div>
<div class="g3">
<label>CH (g)<input type="text" id="tch" inputmode="decimal"></label>
<label>Proteína (g)<input type="text" id="tp" inputmode="decimal"></label>
<label>Grasas (g)<input type="text" id="tg" inputmode="decimal"></label>
</div>
<div class="meta"><span>Los g/kg usan este peso</span><label>kg<input type="text" id="peso" inputmode="decimal"></label></div>
<div id="mismatch"></div>
<div id="fcheck"></div>
</section>

<section class="card" id="s2"><h2>2. Comidas del plan</h2>
<div class="mh"><span>Comida</span><span>CH</span><span>P</span><span>G</span><span></span></div>
<div id="meals"></div>
<div class="meta"><span>Suma de comidas: <b id="ms"></b> kcal</span><button class="link" id="sumBtn" type="button">Copiar suma a totales</button></div>
<p class="hint">Botón de cada comida (se pulsa para cambiar): 🔓 abierta, el reajuste puede modificarla · ✔ tomada, queda fija con lo registrado en Comidas (o con lo planificado si no hay nada registrado) y el resto compensa · 🔒 fijada con lo planificado. Activa Intraentreno y Snack solo si tu plan los incluye.</p>
</section>

<section class="card" id="s3"><h2>3. Entrenamiento y déficit</h2>
<div class="g2">
<label>kJ previstos<input type="text" id="kjP" inputmode="decimal"></label>
<label>kJ reales<input type="text" id="kjR" inputmode="decimal" placeholder="= previstos"></label>
</div>
<button class="tog" id="susp" type="button">Entreno suspendido</button>

<div class="sp"><label>Momento del entreno <small>(en un día automático fija la hora por defecto de mañana o de tarde)</small></label>
<div class="seg"><button type="button" id="wm">Mañana</button><button type="button" id="wt">Tarde</button></div></div>
<div class="g2 sp">
<label>Déficit planificado (kcal)<input type="text" id="dP" inputmode="decimal"></label>
<label>Déficit de hoy (kcal)<input type="text" id="dH" inputmode="decimal" placeholder="= planificado"></label>
</div>
<div class="sp"><label>Si hay que subir kcal: <b id="pctUL"></b></label>
<input type="range" aria-label="Porcentaje al subir kcal" id="pctUp" min="0" max="100" step="5"></div>
<div class="sp"><label>Si hay que bajar kcal: <b id="pctDL"></b></label>
<input type="range" aria-label="Porcentaje al bajar kcal" id="pctDn" min="0" max="100" step="5"></div>
<div class="sp"><label class="chk" style="padding-top:0"><input type="checkbox" id="rnd">Redondear a 5 g</label></div>
<p class="hint">1 kJ ≈ 1 kcal. Al reajustar, si hay kcal de más van sobre todo a la comida posterior al entreno; si faltan, se recortan primero las comidas alejadas del entreno y se protege la posterior. La proteína solo se mueve para compensar una comida tomada. El umbral de reajuste y cuánto se repone están en Ajustes › Motor avanzado.</p>
</section>

<section class="card hero" id="s4"><h2>4. Plan recalculado</h2>
<div id="big"></div><div id="macros"></div><div class="stats" id="stats"></div>
<div class="resbox"><div class="rh"><span>Comida</span><span>CH</span><span>P</span><span>G</span><span>kcal</span></div><div id="res"></div></div>
<div id="warns"></div>
<div class="btns"><button type="button" id="reset">Restablecer día</button><button type="button" class="p" id="copy">Copiar resultado</button></div>
</section>
<section class="card" id="s5"><h2>5. Seguimiento semanal del déficit</h2>
<div class="g3">
<label>Día<input type="date" id="date"></label>
<label>Base sin entreno (kcal)<input type="text" id="base" inputmode="decimal"></label>
<label>Objetivo semanal (%)<input type="text" id="wk" inputmode="decimal"></label>
</div>
<div class="btns"><button type="button" class="p" id="saveDay">Guardar este día</button><button type="button" class="p" id="weekSum">Resumen Semana</button></div>
<div id="wsMsg"></div>
<div style="margin-top:12px">
<div class="rw"><div id="ring"></div><div id="wsum"></div></div>
<div class="wh"><span>Día</span><span>Plan</span><span>Real</span><span>Gasto</span><span>Ingesta</span><span></span></div>
<div id="week"></div></div>
<p class="hint">Plan y Real: déficit en kcal (Real = gasto − ingesta). Gasto estimado: base + kJ reales. Ingesta: kcal consumidas registradas en Comidas para ese día. El día en edición cuenta con los valores actuales (●); pulsa Guardar para conservarlo. Los días sin datos no cuentan. «Resumen Semana» descarga un archivo con instrucciones para Claude y los días guardados de la semana mostrada; para varias semanas usa el informe de periodo.</p>
</section>

<section class="card" id="s6"><h2>6. Parámetros del motor automático</h2>
<p class="hint" style="margin-top:0">La web genera sola la pauta de cada día a partir del calendario de Intervals con estos parámetros. Los valores iniciales son provisionales (salen de las reglas del proyecto de Nutrición y de lo observado). Todo se puede editar; cada cambio queda registrado con su fecha y va en el Resumen Semana y en el informe de periodo. Los cambios que te devuelva Claude se importan en Ajustes › Informe y cambios de Claude. Los suelos de seguridad (proteína ≥ 2,0 g/kg, grasa ≥ 0,8 g/kg) no se pueden bajar.</p>
<div id="parBox"></div>
<div id="parMsg"></div>
<div class="mcap" style="margin-top:16px">Últimos cambios</div>
<div class="lg" id="parLog"></div>
<div class="btns"><button type="button" id="parReset">Restablecer parámetros iniciales</button></div>
</section>

<section class="card" id="s7"><h2>7. Intra: escalón de CH/h</h2>
<div id="progBox"></div>
</section>

<section class="card" id="s8"><h2>8. Informe de periodo para Claude</h2>
<p class="hint" style="margin-top:0">Reúne varias semanas en un solo archivo: parámetros vigentes con la fecha de su último cambio, plan frente a lo registrado por día, sesiones con su intra y su digestión, peso medio de 7 días, sueño, HRV, FC en reposo, turno y notas. Solo usa lo que ya tienes en la web; lo que falta sale como «sin dato».</p>
<div class="g2 sp"><label>Desde<input type="date" id="rpA"></label><label>Hasta<input type="date" id="rpB"></label></div>
<div class="btns w"><button type="button" id="rpW">Semana mostrada</button><button type="button" id="rp14">Últimos 14 días</button><button type="button" id="rp28">Últimos 28 días</button><button type="button" id="rpL">Desde el último informe</button></div>
<div class="btns"><button type="button" class="p" id="rpGo">Generar informe de periodo</button></div>
<div id="rpMsg"></div>
<p class="hint">Máximo 70 días. Entran los días con algo registrado (comidas, notas, digestión o día guardado); el déficit real solo se calcula en los días guardados en el seguimiento. Claude evalúa el informe y, si hace falta, te devuelve un archivo de parámetros para importarlo aquí.</p>
</section>

<section class="card" id="s9"><h2>9. Importar parámetros de Claude</h2>
<p class="hint" style="margin-top:0">Pega el JSON que te devuelva Claude o abre el archivo. Antes de aplicar nada ves cada cambio (valor actual → nuevo). Lo que no encaja (clave desconocida, valor fuera de rango o por debajo de un suelo de seguridad) se rechaza y no se toca. Cada cambio queda en «Últimos cambios» con su fecha y la marca de Claude.</p>
<textarea id="imTx" rows="6" placeholder='{"tipo":"nutricion","contenido":"parametros","fecha":"2026-12-20","motivo":"…","parametros":{"esc":65}}' aria-label="JSON de parámetros"></textarea>
<div class="btns w"><label class="fb">Abrir archivo<input type="file" id="imFile" accept=".json,.txt,application/json"></label><button type="button" id="imRev">Revisar</button></div>
<div id="imBox"></div>
<div class="btns"><button type="button" id="imCl">Descartar</button><button type="button" class="p" id="imGo" disabled>Aplicar cambios</button></div>
<details class="pg"><summary>Formato del archivo</summary><div class="fmt" id="imFmt"></div></details>
</section></div>`;root.innerHTML='<style>'+CSS+'</style>'+HTML;
var th=function(){host.setAttribute('data-theme',document.documentElement.getAttribute('data-theme')||'light')};th();new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

var $=function(i){return root.getElementById(i);};
var KEY="recalc-nutri-v1";
var MEALS=[{id:"des",n:"Desayuno"},{id:"com",n:"Comida"},{id:"mer",n:"Merienda"},{id:"cen",n:"Cena"},{id:"int",n:"Intraentreno",opt:1},{id:"sna",n:"Snack",opt:1}];
var M4=["des","com","mer","cen"];
var FLOOR={p:2.0,g:0.8,ch:3.0}; /* suelos de seguridad: fijos en el código */
var ZM={1:51,2:66,3:82,4:92,5:101,6:114,7:136};
var TL={descanso:"Descanso",suave:"Suave",moderado:"Moderado",intenso:"Intenso",fondo:"Fondo"};
var RK={suave:1,moderado:2,intenso:3,fondo:4};
var ROLT={pre:"previa",post:"posterior"};
/* ---- Parámetros del motor (todos editables en el apartado 6; valores iniciales provisionales) ---- */
var PD=[
 {t:"Energía y macronutrientes",o:1,it:[
  {k:"pGkg",l:"Proteína",h:"Suelo fijo 2,0 g/kg",u:"g/kg",d:2.15,min:2,max:3},
  {k:"chBase",l:"CH base (día sin entreno)",h:"CH g/kg = base + extra × kJ/1000",u:"g/kg",d:3.5,min:3,max:8},
  {k:"chKj",l:"CH extra por cada 1000 kJ",h:"Se aplica a los kJ de bici (+ fuerza)",u:"g/kg",d:3,min:0,max:6},
  {k:"chMarg",l:"Margen de CH aceptado (±)",h:"Solo informativo: se muestra el rango",u:"g/kg",d:1,min:0,max:3},
  {k:"fzK",l:"Fuerza: energía que añade",h:"Se suma a kcal y cuenta como kJ para el CH",u:"kcal",d:150,min:0,max:600},
  {k:"gCapKcal",l:"Día de alta energía desde",h:"Por encima se limita la grasa y el resto va a CH",u:"kcal",d:4500,min:3000,max:9000},
  {k:"gCap",l:"Grasa máxima en esos días",h:"Suelo fijo 0,8 g/kg",u:"g/kg",d:2,min:0.8,max:3}
 ]},
 {t:"Déficit por tipo de día (kcal)",it:[
  {k:"dfDesc",l:"Descanso",u:"kcal",d:300,min:0,max:800},
  {k:"dfSuave",l:"Suave",u:"kcal",d:250,min:0,max:800},
  {k:"dfMod",l:"Moderado",u:"kcal",d:150,min:0,max:800},
  {k:"dfInt",l:"Intenso",u:"kcal",d:100,min:0,max:800},
  {k:"dfFondo",l:"Fondo",u:"kcal",d:150,min:0,max:800},
  {k:"dfVisp",l:"Máximo en víspera de fondo y doble sesión",h:"Se aplica el menor entre este y el del tipo",u:"kcal",d:150,min:0,max:800},
  {k:"pesoFin",l:"Fin anticipado del déficit: media de 7 días del peso",h:"Con esta media o menos (Bienestar, 3 pesos como mínimo) el déficit termina y no vuelve solo. 0 = no usar",u:"kg",d:65.5,min:0,max:90}
 ]},
 {t:"Reajuste con kJ reales",it:[
  {k:"thrPct",l:"Umbral de reajuste (%)",h:"Sobre los kJ previstos. Se usa el mayor entre % y kJ",u:"%",d:10,min:0,max:50},
  {k:"thrKj",l:"Umbral de reajuste (kJ)",u:"kJ",d:150,min:0,max:1000},
  {k:"protDef",l:"Día protegido si el déficit es de hasta",h:"Por encima es un día con déficit",u:"kcal",d:150,min:0,max:800},
  {k:"repoProt",l:"Reposición en día protegido",h:"% de la diferencia de kJ que se repone",u:"%",d:100,min:0,max:100},
  {k:"repoDef",l:"Reposición en día con déficit",h:"% de la diferencia de kJ que se repone",u:"%",d:50,min:0,max:100}
 ]},
 {t:"Pruebas y etapas",it:[
  {k:"etPre",l:"Prueba A: sin déficit desde estos días antes",h:"B y C: solo la víspera",u:"días",d:3,min:0,max:14},
  {k:"etPost",l:"Prueba A: sin déficit hasta estos días después",h:"B: 1 día. C: ninguno",u:"días",d:2,min:0,max:14},
  {k:"etCargaD",l:"Prueba A: días previos con CH de carga",h:"B: 1 día. C: ninguno, solo el extra de cena",u:"días",d:2,min:0,max:7},
  {k:"etCarga",l:"CH de los días previos",h:"Se aplica aunque supere el gasto del día",u:"g/kg",d:8,min:3,max:14},
  {k:"etH1",l:"Tramo 1: etapa de hasta",u:"h",d:3,min:1,max:12},
  {k:"etC1",l:"Tramo 1: CH mínimo del día",h:"Intra incluido. También el día del bloque sin etapa",u:"g/kg",d:8,min:3,max:16},
  {k:"etH2",l:"Tramo 2: etapa de hasta",u:"h",d:5,min:1,max:14},
  {k:"etC2",l:"Tramo 2: CH mínimo del día",u:"g/kg",d:10,min:3,max:16},
  {k:"etH3",l:"Tramo 3: etapa de hasta",u:"h",d:7,min:1,max:16},
  {k:"etC3",l:"Tramo 3: CH mínimo del día",u:"g/kg",d:12,min:3,max:16},
  {k:"etC4",l:"Por encima del tramo 3: CH mínimo del día",u:"g/kg",d:14,min:3,max:16},
  {k:"etAdj",l:"Víspera y día siguiente de una etapa por encima del tramo 3: CH mínimo",u:"g/kg",d:10,min:3,max:16},
  {k:"etPost1",l:"Prueba A: CH mínimo del primer día después",u:"g/kg",d:6,min:0,max:16},
  {k:"etKjH",l:"kJ por hora de prueba (reserva)",h:"Solo si no se puede calcular con el FTP y el IF estimado",u:"kJ/h",d:650,min:300,max:1100},
  {k:"etAviso",l:"Avisar de una prueba sin duración escrita desde",u:"días antes",d:14,min:0,max:60}
 ]},
 {t:"Clasificación del día",it:[
  {k:"fondoMin",l:"Fondo si la duración llega a",u:"min",d:210,min:60,max:600},
  {k:"intIF",l:"Intenso si IF ≥",h:"Solo si el nombre no lo decide",u:"IF",d:0.8,min:0.5,max:1.2},
  {k:"modIF",l:"Moderado si IF ≥",h:"Por debajo es suave",u:"IF",d:0.65,min:0.3,max:1.2},
  {k:"intraAvisoMin",l:"Avisar si falta intra desde",h:"Solo con el intra automático desactivado o indicado a 0 a mano: salida de al menos estos minutos sin CH",u:"min",d:90,min:30,max:600},
  {k:"momDef",l:"Momento del entreno por defecto",h:"Solo si la sesión no trae hora en Intervals. Se cambia día a día",sel:[["m","Mañana"],["t","Tarde"]],d:"m"},
  {k:"hor",l:"Días que se generan por adelantado",h:"Desde hoy",u:"días",d:7,min:1,max:14},
  {k:"nS",l:"Nombres de sesión → suave",h:"Palabras separadas por comas; sin tildes ni mayúsculas. Se mira en este orden: suave, fondo, intenso, moderado",tx:1,d:"tras la salida, regenerativ, recuperacion, activacion, rodaje suave, z2 suave, z1"},
  {k:"nF",l:"Nombres de sesión → fondo",tx:1,d:"dia largo, salida larga, fondo"},
  {k:"nI",l:"Nombres de sesión → intenso",tx:1,d:"sweet spot, threshold, umbral, vo2, test, series, subidas"},
  {k:"nM",l:"Nombres de sesión → moderado",tx:1,d:"paso, resistencia, rodaje, z2"}
 ]},
 {t:"Horario de comidas y entreno (HH:MM)",it:[
  {k:"hDes",l:"Hora habitual · desayuno",h:"Observado: 07:15–08:30",hm:1,d:"07:45"},
  {k:"hCom",l:"Hora habitual · comida",h:"Observado: 11:15–13:45",hm:1,d:"13:30"},
  {k:"hMer",l:"Hora habitual · merienda",h:"Observado: 16:30–18:45",hm:1,d:"17:30"},
  {k:"hCen",l:"Hora habitual · cena",h:"Observado: 20:30–21:15",hm:1,d:"21:00"},
  {k:"hEntM",l:"Hora del entreno de mañana",h:"Solo si la sesión no trae hora en Intervals",hm:1,d:"09:30"},
  {k:"hEntT",l:"Hora del entreno de tarde",h:"Solo si la sesión no trae hora en Intervals",hm:1,d:"15:30"},
  {k:"hCorte",l:"Es «mañana» si empieza antes de",hm:1,d:"13:00"},
  {k:"preMin",l:"Comida previa: mínimo antes de la salida",u:"min",d:90,min:30,max:240},
  {k:"preMax",l:"Comida previa: máximo antes de la salida",u:"min",d:180,min:60,max:360},
  {k:"preObj",l:"Comida previa: a cuánto de la salida se coloca si hay que moverla",u:"min",d:120,min:30,max:240},
  {k:"postMax",l:"Comida posterior: máximo tras acabar",u:"min",d:75,min:15,max:180},
  {k:"postObj",l:"Comida posterior: a cuánto del final se coloca si hay que moverla",u:"min",d:45,min:10,max:120},
  {k:"sepMin",l:"Separación mínima entre comidas",u:"min",d:120,min:60,max:300}
 ]},
 {t:"Reparto por hora: comidas previa y posterior",it:[
  {k:"preGMin",l:"Comida previa: grasa mínima",u:"g",d:14,min:0,max:60},
  {k:"preGMax",l:"Comida previa: grasa máxima",u:"g",d:30,min:5,max:80},
  {k:"postCHMin",l:"Comida posterior: CH mínimo",h:"Solo con sesión de bici",u:"g",d:45,min:0,max:150},
  {k:"postCHMax",l:"Comida posterior: CH máximo",u:"g",d:210,min:20,max:250},
  {k:"postPMin",l:"Comida posterior: proteína mínima",u:"g",d:25,min:0,max:60},
  {k:"postPMax",l:"Comida posterior: proteína máxima",u:"g",d:45,min:10,max:80},
  {k:"mPostCH",l:"Peso extra del CH en la comida posterior",h:"Multiplica su % base de CH (1 = igual que en el reparto base)",u:"×",d:1.4,min:0.5,max:3},
  {k:"repoPost",l:"Al subir kcal: % del CH que va a la comida posterior",h:"El resto se reparte entre las demás comidas abiertas",u:"%",d:70,min:0,max:100},
  {k:"hechaMin",l:"Comida «tomada» si lo registrado llega al",h:"% de sus kcal planificadas; 0 = basta con registrar algo",u:"%",d:0,min:0,max:100},
  {k:"compMin",l:"Al compensar una comida: mínimo de las demás",h:"% de su plan. Si te pasas en una comida, ninguna otra baja de aquí; lo que sobra se asume",u:"%",d:65,min:0,max:100},
  {k:"snaKcal",l:"Snack al acabar la bici: en días de más de",h:"Sale de las comidas de después; el total del día no cambia. 9000 = nunca",u:"kcal",d:4500,min:2500,max:9000},
  {k:"snaCH",l:"Snack: CH",h:"Como mucho, el 35 % de los CH de las comidas de las que sale",u:"g",d:80,min:20,max:150},
  {k:"snaP",l:"Snack: proteína",u:"g",d:25,min:0,max:50},
  {k:"snaG",l:"Snack: grasa",u:"g",d:5,min:0,max:30}
 ]},
 {t:"Intra automático (tabla 6.1)",it:[
  {k:"intraOn",l:"Calcular el intra automáticamente",h:"No: el intra solo se indica a mano en «Intra»",sel:[["1","Sí"],["0","No"]],d:"1"},
  {k:"esc",l:"Escalón de CH/h tolerado",h:"Tope de CH/h de toda sesión. Lo mueve la progresión; aquí también se puede editar",u:"g/h",d:60,min:30,max:90},
  {k:"escStep",l:"Paso del escalón al subir o bajar",u:"g/h",d:10,min:1,max:15},
  {k:"iD0",l:"Sin aporte hasta",h:"Duración de la salida",u:"min",d:60,min:15,max:180},
  {k:"iD1",l:"Salida corta hasta",u:"min",d:90,min:30,max:240},
  {k:"iD2",l:"Salida media hasta",u:"min",d:150,min:60,max:360},
  {k:"iD3",l:"Salida larga hasta",h:"Por encima: tramo muy largo",u:"min",d:210,min:90,max:480},
  {k:"iCorta",l:"Salida corta, intensa",h:"Tabla 6.1: 60–90 min intensa = 30",u:"g/h",d:30,min:0,max:90},
  {k:"iCortaS",l:"Salida corta, no intensa",h:"La tabla solo dice «suave: sin aporte»; para moderada es una interpretación",u:"g/h",d:0,min:0,max:90},
  {k:"iPasoMin",l:"Paso previsto: intra de salida corta desde",h:"Paso como calidad, de esta duración hasta «Salida corta hasta»: mismo CH/h que la corta intensa",u:"min",d:75,min:30,max:240},
  {k:"iRampIni",l:"Salida media moderada: subir el CH/h a partir de",h:"Desde «mínimo» a esta duración hasta el valor de abajo al final del tramo",u:"min",d:120,min:60,max:360},
  {k:"iRampFin",l:"Salida media moderada: CH/h al final del tramo",h:"Al llegar a «Salida media hasta»; nunca por encima del escalón",u:"g/h",d:50,min:0,max:90},
  {k:"iMdMlo",l:"Salida media, moderada · mínimo",u:"g/h",d:30,min:0,max:90},
  {k:"iMdMhi",l:"Salida media, moderada · máximo",u:"g/h",d:45,min:0,max:90},
  {k:"iMdIlo",l:"Salida media, intensa · mínimo",u:"g/h",d:45,min:0,max:90},
  {k:"iMdIhi",l:"Salida media, intensa · máximo",u:"g/h",d:60,min:0,max:90},
  {k:"iLaLo",l:"Salida larga · mínimo",h:"Su valor base es el escalón, dentro de este rango",u:"g/h",d:50,min:0,max:120},
  {k:"iLaHi",l:"Salida larga · máximo",u:"g/h",d:70,min:0,max:120},
  {k:"iMlLo",l:"Tramo muy largo o muy exigente · mínimo",h:"Solo con tolerancia entrenada: nunca por encima del escalón",u:"g/h",d:70,min:0,max:120},
  {k:"iMlHi",l:"Tramo muy largo o muy exigente · máximo",u:"g/h",d:90,min:0,max:120},
  {k:"exigIF",l:"Salida larga «muy exigente» si IF ≥",h:"Pasa al tramo muy largo",u:"IF",d:0.85,min:0.6,max:1.2},
  {k:"z4min",l:"Sesión intensa si pasa en Z4–Z7 al menos",h:"O si su nombre o IF la marcan como intensa (clasificación del día)",u:"min",d:20,min:5,max:120},
  {k:"iMod",l:"Ajuste por modificadores (±)",h:"Dentro del rango del tramo y sin pasar del escalón",u:"g/h",d:10,min:0,max:20},
  {k:"iGap",l:"Subir si pasan más de esto desde la última comida",u:"min",d:180,min:60,max:480},
  {k:"iChPre",l:"Subir si el CH de la comida previa es menor de",h:"Estimado con el reparto base. Umbral provisional (la regla no da cifra)",u:"g/kg",d:1,min:0,max:4},
  {k:"decPct",l:"Desacoplamiento que obliga a subir (por encima de)",u:"%",d:5,min:1,max:20},
  {k:"decVI",l:"Sesión estable si VI ≤",u:"VI",d:1.05,min:1,max:1.4},
  {k:"decCHh",l:"Aporte bajo si lo registrado fue menor de",h:"Umbral provisional (la regla no da cifra)",u:"g/h",d:60,min:0,max:120},
  {k:"decDias",l:"Buscar esa sesión en los últimos",h:"Última sesión del mismo tramo",u:"días",d:14,min:3,max:60}
 ]},
 {t:"Escalón de CH/h: progresión",it:[
  {k:"progN",l:"Salidas seguidas que han de cumplir",h:"Salidas realizadas más largas que «Salida media hasta» (o que la duración de abajo), después del último cambio de escalón",u:"salidas",d:2,min:1,max:5},
  {k:"progLargoDesde",l:"Desde este escalón, para subir hacen falta salidas más largas",u:"g/h",d:70,min:30,max:90},
  {k:"progLargoMin",l:"Duración que han de superar esas salidas",u:"min",d:210,min:90,max:600},
  {k:"progCons",l:"Consumo mínimo del escalón",h:"CH/h registrados en Comidas ÷ duración real",u:"%",d:90,min:50,max:100},
  {k:"progDig",l:"Digestión máxima para subir",h:"0 sin molestias, 1 leves",u:"0–3",d:1,min:0,max:3},
  {k:"regDig",l:"Digestión que baja el escalón (desde)",u:"0–3",d:2,min:1,max:3},
  {k:"escHold",l:"Reintento tras bajar el escalón",u:"días",d:14,min:1,max:60}
 ]},
 {t:"Mirada a los días siguientes (cena)",it:[
  {k:"cenaKj",l:"Cena con CH extra si la sesión de mañana supera",u:"kJ",d:1800,min:0,max:6000},
  {k:"cenaKjAlto",l:"Extra máximo si supera (o es fondo)",u:"kJ",d:2500,min:0,max:8000},
  {k:"cenaMin",l:"CH extra de la cena · sesión que supera el primer umbral",h:"0 y 0 desactivan el extra",u:"g/kg",d:0.5,min:0,max:3},
  {k:"cenaMax",l:"CH extra de la cena · fondo o sesión muy larga",u:"g/kg",d:1,min:0,max:3},
  {k:"cenaInt",l:"CH extra de la cena · mañana hay sesión intensa",h:"Intensa por nombre, IF o minutos en Z4–Z7. No se suma al extra por kJ: vale el mayor. 0 = no usar",u:"g/kg",d:0.5,min:0,max:2},
  {k:"cenaD2",l:"Peso de la sesión de pasado mañana",h:"% del extra. 0 = no se mira",u:"%",d:0,min:0,max:100}
 ]},
 {t:"Reparto base por comida (%)",it:[
  {k:"sh.ch.des",l:"CH · desayuno",u:"%",d:22,min:0,max:100},{k:"sh.ch.com",l:"CH · comida",u:"%",d:31,min:0,max:100},{k:"sh.ch.mer",l:"CH · merienda",u:"%",d:19,min:0,max:100},{k:"sh.ch.cen",l:"CH · cena",u:"%",d:28,min:0,max:100},
  {k:"sh.p.des",l:"Proteína · desayuno",u:"%",d:24,min:0,max:100},{k:"sh.p.com",l:"Proteína · comida",u:"%",d:26,min:0,max:100},{k:"sh.p.mer",l:"Proteína · merienda",u:"%",d:22,min:0,max:100},{k:"sh.p.cen",l:"Proteína · cena",u:"%",d:28,min:0,max:100},
  {k:"sh.g.des",l:"Grasa · desayuno",u:"%",d:20,min:0,max:100},{k:"sh.g.com",l:"Grasa · comida",u:"%",d:31,min:0,max:100},{k:"sh.g.mer",l:"Grasa · merienda",u:"%",d:15,min:0,max:100},{k:"sh.g.cen",l:"Grasa · cena",u:"%",d:34,min:0,max:100}
 ]}
];
var PDX={},PDEF={};
PD.forEach(function(g){g.it.forEach(function(x){PDX[x.k]=x;PDEF[x.k]=x.d;});});
var MAINL={peso:"Peso de referencia (kg)",base:"Base sin entreno (kcal)",wk:"Objetivo semanal (%)",pctUp:"Al subir kcal: % a CH",pctDn:"Al bajar kcal: % a CH",rnd:"Redondear a 5 g"};
var MAINK=["peso","base","wk","pctUp","pctDn","rnd"];

var DEF={tot:{ch:600,p:145,g:70},peso:68.5,m:{des:{ch:110,p:30,g:15,on:1},com:{ch:170,p:45,g:20,on:1},mer:{ch:60,p:25,g:10,on:1},cen:{ch:120,p:45,g:25,on:1},int:{ch:140,p:0,g:0,on:1},sna:{ch:0,p:0,g:0,on:0}},kjP:1500,kjR:"",base:2400,wk:10,pctUp:85,pctDn:90,thr:150,rnd:1,susp:0,when:"m",dP:300,dH:"",lock:null,hec:{},log:{}};
/* v111: sin candados por defecto. Una comida queda fija porque está tomada (✔, con lo registrado) o porque tú la fijas (🔒) */
function lockDef(w){return {des:0,com:0,mer:0,cen:0,sna:0};}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function addDays(k,n){var p=k.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]+n);return iso(d);}
var S=null;
try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}
if(!S||!S.m){S=JSON.parse(JSON.stringify(DEF));}
if(!S.lock)S.lock=lockDef(S.when);
if(!S.hec||typeof S.hec!=="object")S.hec={};
["base","wk","pctUp","pctDn","rnd"].forEach(function(k){if(S[k]===undefined)S[k]=DEF[k];});
if(!S.log)S.log={};
if(!S.plan)S.plan={};if(!S.days)S.days={};if(!S.notas)S.notas={};
if(!S.ov)S.ov={};if(!S.man)S.man={};if(!S.par)S.par={};if(!Array.isArray(S.parLog))S.parLog=[];
if(!S.dig||typeof S.dig!=="object"||Array.isArray(S.dig))S.dig={}; /* v112: digestión por sesión: dig[fecha]=[{d:0-3|null,p:1 si paró o redujo la ingesta,u:"HH:MM" última comida}] */
if(!S.prog||typeof S.prog!=="object"||Array.isArray(S.prog))S.prog={}; /* v112: progresión del escalón: escF (fecha del último cambio), hold (no subir hasta), lastReg (última digestión que bajó el escalón), msg */
if(!S.rep||typeof S.rep!=="object"||Array.isArray(S.rep))S.rep={}; /* v113: último informe de periodo: rep.last={desde,hasta,gen} */
if(!Array.isArray(S.imp))S.imp=[]; /* v113: importaciones de parámetros de Claude: {f,m (motivo),n (cambios),k (claves)} */
Object.keys(PDEF).forEach(function(k){if(S.par[k]===undefined)S.par[k]=PDEF[k];});
var PREV={};
function P(k){var v=S.par[k];return v===undefined?PDEF[k]:v;}
/* registro de cambios de parámetros: v113 admite un motivo (cambio importado de Claude: v=1, m=motivo) */
function logPar(k,de,a,mot){
  var f=iso(new Date()),L=S.parLog,last=null,i;
  /* v186: subida, bajada, edicion, importacion y restablecer pasan por aqui. escAct = salidas de hoy ya cargadas al cambiar (se hicieron con el escalon anterior) */
  if(k==="esc"){S.prog.escF=f;S.prog.escAct=actBici(f).length;S.prog.escAF=f;}
  for(i=L.length-1;i>=0;i--){if(L[i].k===k&&L[i].f===f){last=L[i];break;}}
  if(last){last.a=a;if(mot!=null){last.v=1;last.m=mot;}if(JSON.stringify(last.de)===JSON.stringify(a))L.splice(L.indexOf(last),1);}
  else{var e={f:f,k:k,de:de,a:a};if(mot!=null){e.v=1;e.m=mot;}L.push(e);}
  if(L.length>300)L.splice(0,L.length-300);
}
/* migración v110: peso de referencia fijo 68,5 kg; el umbral antiguo de 100 kcal pasa a ser un espejo informativo; días libres antiguos sin pauta quedan como manuales */
if(!S.v110){
  if(S.peso!==68.5){logPar("peso",S.peso==null?null:S.peso,68.5);S.peso=68.5;}
  Object.keys(S.days).forEach(function(k){var e=S.days[k];if(e&&e.m&&!S.plan[k])S.man[k]=1;});
  S.thr=DEF.thr;S.v110=1;
}
if(!S.peso)S.peso=68.5;
MAINK.forEach(function(k){PREV[k]=S[k];});
/* v253: revisión de valores aprobada el 29-12-2026. Solo cambia lo que siga en su valor inicial anterior; queda en «Últimos cambios» */
if(!S.v253){
  var REV={gCap:[1.6,2],cenaMin:[1,0.5],cenaMax:[1.5,1],cenaD2:[50,0],escStep:[5,10],postCHMax:[90,210]},SHP={"sh.p.des":[19,24],"sh.p.com":[28,26],"sh.p.mer":[21,22],"sh.p.cen":[32,28]},rv=function(o){Object.keys(o).forEach(function(k){if(+S.par[k]===o[k][0]){logPar(k,S.par[k],o[k][1],"revisión del 29-12-2026");S.par[k]=o[k][1];}});};
  rv(REV);if(Object.keys(SHP).every(function(k){return +S.par[k]===SHP[k][0];}))rv(SHP);
  S.v253=1;
}

/* ---- Horas ---- */
function normHM(s){var m=String(s==null?"":s).trim().match(/^(\d{1,2})[:.hH]?(\d{2})$/);if(!m)return "";var h=+m[1],n=+m[2];if(h>23||n>59)return "";return (h<10?"0":"")+h+":"+(n<10?"0":"")+n;}
function hm2m(s){var t=normHM(s);return t?(+t.slice(0,2))*60+(+t.slice(3)):null;}
function m2hm(m){m=Math.round(m);var h=Math.floor(m/60)%24,n=((m%60)+60)%60;return (h<10?"0":"")+h+":"+(n<10?"0":"")+n;}

/* ---- Motor del día ---- */
function nrm(s){return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");}
function hash(s){var h=5381,i;for(i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0;}return (h>>>0).toString(36);}
function ftpV(){try{if(typeof ftpN==="function"){var v=ftpN();if(v>0)return v;}}catch(e){}return 297;}
function calOk(){try{var c=window.UP&&UP.cal;return !!(c&&((c.act&&c.act.length)||(c.plan&&c.plan.length)||(c.ev&&c.ev.length)));}catch(e){return false;}}
function zn(z){var n=Math.round(+z);return Math.min(7,Math.max(1,n||1));}
function kjBl(x){
  var ftp=ftpV(),k=0,i;
  if(x.kjFix>0)return x.kjFix;
  if(x.bl&&x.bl.length){
    for(i=0;i<x.bl.length;i++){var b=x.bl[i];
      if(b.libre){var q=window.AFFLIBRE&&AFFLIBRE.w(+b.s);if(q)k+=b.s*q.w/1000;continue;} /* v239: tramo libre de un test (aff-libre.js) */
      var z=zn(b.z),z2=b.z2!=null?(Math.min(7,Math.max(1,Math.round(+b.z2)||z))):z,s=+b.s;if(s>0)k+=s*(Math.round((ZM[z]+ZM[z2])/2)/100)*ftp/1000;}
    return k;
  }
  var f=+x.iff>0?+x.iff:((+x.tss>0&&x.s>0)?Math.sqrt(x.tss*36/x.s):0);
  return f>0?x.s*f*ftp/1000:null;
}
/* v288: lo previsto, según el Planificador (aff-previsto.js); lo hecho, de Intervals */
function calV(){try{return window.AFFPREV?AFFPREV.cal():(window.UP&&UP.cal);}catch(e){return window.UP&&UP.cal;}}
function esFzN(k,n,U){var e=(U.ev||[]).filter(function(x){return x&&x.d===k&&(x.n===n||x.n===String(n||"").slice(0,60));})[0];return e?e.ty==="fuerza":/fuerza|gimnasio|strength|gym/i.test(n||"");}
/* hora de inicio (HH:MM) de una sesión planificada: la guardan los eventos de Intervals (UP.cal.ev, aff-evt.js) */
function evH(k,n,s){
  try{var U=calV(),ev=(U&&U.ev)||[],i,x,nn=String(n||"");
    for(i=0;i<ev.length;i++){x=ev[i];
      if(x&&x.d===k&&x.ty==="bici"&&x.h&&(x.n===nn||x.n===nn.slice(0,60))&&Math.abs((+x.s||0)-(+s||0))<60)return x.h;}
  }catch(e){}
  return null;
}
/* sesiones de bici del día k (calendario de Intervals) */
function sess(k,inclPaired){
  var out=[],U=calV();
  if(!U)return out;
  (U.plan||[]).forEach(function(x){if(x&&x.d===k&&+x.s>0&&!esFzN(k,x.n,U))out.push({n:x.n||"",s:+x.s,iff:+x.iff||0,tss:+x.tss||0,bl:x.bl,h:evH(k,x.n,x.s)});});
  (U.ev||[]).forEach(function(x){
    if(!x||x.d!==k||x.ty!=="bici"||!(+x.s>0))return;
    if(x.pa&&!inclPaired)return;
    var o2=null;out.forEach(function(o){if(!o2&&o.n===(x.n||"")&&Math.abs(o.s-(+x.s))<60)o2=o;});
    if(o2){if(!o2.h&&x.h)o2.h=x.h;return;}
    out.push({n:x.n||"",s:+x.s,iff:+x.iff||0,tss:+x.tss||0,bl:null,h:x.h||null});
  });
  if(!out.length&&inclPaired){ /* sin sesión planificada: se usa la actividad realizada (potencia media × tiempo) */
    (U.act||[]).forEach(function(x){if(x&&x.d===k&&String(x.ty||"").toLowerCase()==="bici"&&+x.s>0&&+x.pm>0)out.push({n:x.n||"",s:+x.s,iff:+x.iff||0,tss:+x.tss||0,bl:null,h:null,kjFix:+x.pm*(+x.s)/1000});});
  }
  return out;
}
function hasFz(k){
  try{var U=calV();if(!U)return false;
    return (U.ev||[]).some(function(x){return x&&x.d===k&&x.ty==="fuerza";})||(U.act||[]).some(function(x){return x&&x.d===k&&String(x.ty||"").toLowerCase()==="fuerza";});}
  catch(e){return false;}
}
/* v284: fuerza del día marcada como «No lo hago» (ov.fzNo). Si consta hecha, cuenta */
function fzHecha(k){try{var U=window.UP&&UP.cal;return !!U&&(U.act||[]).some(function(x){return x&&x.d===k&&String(x.ty||"").toLowerCase()==="fuerza";});}catch(e){return false;}}
function sinFz(k){return !!(S.ov[k]&&S.ov[k].fzNo)&&!fzHecha(k);}
/* hora y duración (min) de la sesión de fuerza del día, si Intervals las trae */
function fzInfo(k){
  try{var U=calV(),ev=(U&&U.ev)||[],i,x;
    for(i=0;i<ev.length;i++){x=ev[i];if(x&&x.d===k&&x.ty==="fuerza"&&x.h)return {h:x.h,min:(+x.s>0?Math.round(x.s/60):60)};}
  }catch(e){}
  return null;
}
function dayLoad(k){
  var td=iso(new Date()),ss=sess(k,k<=td),kj=0,sec=0,nm=[],unk=0,ftp=ftpV(),lib=[];
  ss.forEach(function(x){
    (x.bl||[]).forEach(function(b){if(!b.libre)return;var q=window.AFFLIBRE&&AFFLIBRE.w(+b.s);lib.push({s:+b.s,w:q?q.w:0,src:q?q.src:"",kj:q?b.s*q.w/1000:0});});
    var e=kjBl(x);if(e==null){unk++;e=0;}
    x.kj=e;x.f=+x.iff>0?+x.iff:(e>0&&x.s>0?e*1000/(x.s*ftp):0);
    kj+=e;sec+=x.s;nm.push(x.n);
  });
  var nf=sinFz(k),fi=nf?null:fzInfo(k);
  return {ss:ss,kj:Math.round(kj),sec:sec,min:Math.round(sec/60),names:nm,unk:unk,lib:lib,fz:!nf&&hasFz(k),fh:fi?fi.h:null,fmin:fi?fi.min:0};
}
function listOf(key){return String(P(key)).split(",").map(function(w){return nrm(w).trim();}).filter(Boolean);}
function tipoSess(x){
  var n=nrm(x.n),ord=["nS","nF","nI","nM"],tp=["suave","fondo","intenso","moderado"],i;
  for(i=0;i<4;i++){if(listOf(ord[i]).some(function(w){return n.indexOf(w)>-1;}))return tp[i];}
  if(x.f>=P("intIF"))return "intenso";
  if(x.f>=P("modIF"))return "moderado";
  return "suave";
}
function tipoOf(L){
  if(!L.ss.length)return L.fz?"suave":"descanso";
  if(L.min>=P("fondoMin"))return "fondo";
  var best="suave";
  L.ss.forEach(function(x){var t=tipoSess(x);if(RK[t]>RK[best])best=t;});
  return best;
}
var DFK={descanso:"dfDesc",suave:"dfSuave",moderado:"dfMod",intenso:"dfInt",fondo:"dfFondo"};
function durTx(min){var h=Math.floor(min/60),m=min%60;return ((h?h+" h":"")+(h&&m?" ":"")+(m?m+" min":""))||"0 min";}
function r1(x){return Math.round(x*10)/10;}
function gk(x){return String(r1(x)).replace(".",",");}

/* ---- Intra automático (04_REGLAS §15, tabla 6.1) y mirada a los días siguientes (§16) ----
   Todo con parámetros del apartado 6. El escalón (param «esc») es el tope de CH/h tolerado: ninguna sesión pasa de él.
   Tramos por duración y dureza: 0 sin aporte · a corta (60–90) · b media moderada · c media intensa · d larga (150–210, base = escalón) · e muy larga o muy exigente. */
var CLX=null; /* copia de lo registrado en Comidas mientras se rehace la semana (evita leerlo ocho veces) */
function r5(x){return Math.round(x/5)*5;}
function effZ(b){var z=zn(b.z),z2=b.z2!=null?zn(b.z2):z;return Math.round((z+z2)/2);}
function z4m(x){if(!(x.bl&&x.bl.length))return null;var s=0;x.bl.forEach(function(b){if(effZ(b)>=4)s+=(+b.s||0);});return Math.round(s/60);}
function z2p(x){if(x.bl&&x.bl.length)return x.bl.every(function(b){return effZ(b)<=2;});return tipoSess(x)==="suave";}
function esIntensa(x){var z=z4m(x);return tipoSess(x)==="intenso"||(z!=null&&z>=+P("z4min"));}
function actIntensa(a){
  var z=null;if(Array.isArray(a.zp)&&a.zp.length>=7)z=Math.round((+a.zp[3]+(+a.zp[4])+(+a.zp[5])+(+a.zp[6]))/60);
  return tipoSess({n:a.n||"",f:+a.iff||0})==="intenso"||(z!=null&&z>=+P("z4min"));
}
/* v239 (M7): Paso previsto como calidad (por nombre) y no suave */
function esPaso(x){return /\bpaso\b/.test(nrm(x.n||""))&&tipoSess(x)!=="suave";}
function tierOf(m,I,f,paso){
  var d0=+P("iD0"),d1=+P("iD1"),d2=+P("iD2"),d3=+P("iD3");
  if(!(m>d0))return {id:"0",lo:0,hi:0};
  if(m<=d1){var v=I||(paso&&m>=+P("iPasoMin"))?+P("iCorta"):+P("iCortaS");return v>0?{id:"a",lo:v,hi:v}:{id:"0",lo:0,hi:0};}
  if(m<=d2)return I?{id:"c",lo:+P("iMdIlo"),hi:+P("iMdIhi")}:{id:"b",lo:+P("iMdMlo"),hi:+P("iMdMhi")};
  if(m<=d3&&!(f>=+P("exigIF")))return {id:"d",lo:+P("iLaLo"),hi:+P("iLaHi")};
  return {id:"e",lo:+P("iMlLo"),hi:+P("iMlHi")};
}
function chhBase(t,ec){
  if(t.id==="0")return 0;
  if(t.id==="a")return t.lo;
  if(t.id==="d")return Math.max(t.lo,Math.min(t.hi,ec));  /* la salida larga va al escalón, dentro de su rango */
  if(t.id==="e")return Math.min(t.hi,ec);                 /* tramo muy largo: solo lo que ya se tolera */
  return r5((t.lo+t.hi)/2);
}
/* v187: minutos que ha de superar una salida para contar para subir el escalón ec */
function durSubir(ec){var d2=+P("iD2");return ec>=+P("progLargoDesde")?Math.max(d2,+P("progLargoMin")):d2;}
var TRN={"0":"sin aporte",et:"etapa",a:"salida corta",b:"salida media",c:"salida media intensa",d:"salida larga",e:"salida muy larga o muy exigente"};
/* minutos desde la última comida anterior a la salida t0 (min del día); sin ninguna, desde la cena de ayer */
function gapPrev(t0,sc){
  var best=null;
  M4.forEach(function(id){var t=sc.hr[id];if(t!=null&&t<t0&&(best==null||t>best))best=t;});
  if(best==null)best=(hm2m(P("hCen"))||1260)-1440;
  return t0-best;
}
/* última salida del mismo tramo, estable (VI ≤ decVI), con desacoplamiento > decPct y aporte registrado bajo */
function decLook(k,tid){
  var U=null;try{U=window.UP&&UP.cal;}catch(e){}
  if(!U||!Array.isArray(U.act))return null;
  var n=+P("decDias")||14,d0=addDays(k,-n),L=CLX||comLog(),best=null;
  U.act.forEach(function(a){
    if(!a||a.d<d0||a.d>=k||String(a.ty||"").toLowerCase()!=="bici"||!(+a.s>0))return;
    if(tierOf(a.s/60,actIntensa(a),+a.iff||0,esPaso({n:a.n||"",f:+a.iff||0})).id!==tid)return;
    var dc=+a.dc,vi=(+a.np>0&&+a.pm>0)?a.np/a.pm:null;
    if(!(dc>+P("decPct"))||vi==null||vi>+P("decVI"))return;
    var c=comDia(L,a.d);if(!c||!(c.ci>0))return; /* sin intra registrado ese día: no evaluable */
    var h=c.ci/(a.s/3600);
    if(!(h<+P("decCHh")))return;
    if(!best||a.d>best.d)best={d:a.d,dc:dc,h:Math.round(h)};
  });
  return best;
}
/* v178: día con el entreno suspendido (ov.susp): la carga del día sin la bici; la fuerza se mantiene */
function sinBici(L){return {ss:[],kj:0,sec:0,min:0,names:[],unk:0,fz:L.fz,fh:L.fh,fmin:L.fmin};}
/* día siguiente (n=1) o pasado mañana (n=2) respecto de k: kJ de bici, tipo y si hay algo planificado */
function nxInfo(k,n){
  var d=addDays(k,n),L=dayLoad(d),o=S.ov[d],sp=!!(o&&o.susp),kj,et;if(sp)L=sinBici(L);
  else if((et=etInfo(d))&&et.stage)L=etLoad(L,et); /* v255: la prueba de mañana también cuenta (extra de cena, víspera) */
  kj=(!sp&&o&&o.kj!=null)?+o.kj:L.kj;
  return {d:d,kj:Math.round(kj),tipo:tipoOf(L),plan:(L.ss.length>0||kj>0)?1:0,int:L.ss.some(esIntensa)?1:0};
}
/* CH extra de la cena (g/kg) por la sesión de mañana o, con menos peso, la de pasado mañana */
function cenaX(d1,d2){
  var lo=+P("cenaMin")||0,hi=Math.max(lo,+P("cenaMax")||0),k1=+P("cenaKj"),k2=+P("cenaKjAlto"),w=(+P("cenaD2")||0)/100;
  var f=function(d){return d.plan&&d.kj>k1?((d.tipo==="fondo"||d.kj>=k2)?hi:lo):0;};
  var a=f(d1),b=f(d2)*w,q=d1.int?(+P("cenaInt")||0):0,it=0;
  if(q>a){a=q;it=1;} /* v181: mañana es intensa aunque no llegue a los kJ; no se suma, vale el mayor */
  if(a<=0&&b<=0)return {gk:0,src:""};
  return a>=b?{gk:r1(a),src:"d1",it:it}:{gk:r1(b),src:"d2"};
}
/* intra de una sesión: x = sesión del día (dayLoad), cx = contexto del día */
function intraSes(x,cx){
  var m=x.s/60,I=esIntensa(x),t=tierOf(m,I,+x.f||0,esPaso(x)),ec=cx.ec,why=[],note=[],
  o={tr:t.id,min:Math.round(m),i:I?1:0,chh:0,g:0,base:0,mod:0,why:why,note:note,n:x.n||"Bici"};
  if(t.id==="0")return o;
  /* v187: en una salida cuya duración permite subir, el intra previsto es el escalón vigente (sin resta por Z2 con déficit ni tope del tramo) */
  if(m>durSubir(ec)){
    o.base=o.chh=Math.round(ec);o.g=r5(ec*m/60);
    why.push("la duración permite subir de escalón (más de "+durTx(durSubir(ec))+"): intra previsto = escalón vigente");
    return o;
  }
  var lo=Math.min(t.lo,t.hi),hi=Math.max(t.lo,t.hi),mod=+P("iMod")||0,up=[],dn=[],base=chhBase({id:t.id,lo:lo,hi:hi},ec);
  if(cx.gap!=null&&cx.gap>+P("iGap"))up.push("más de "+durTx(+P("iGap"))+" desde la última comida ("+durTx(Math.round(cx.gap))+")");
  if(cx.chPre!=null&&cx.chPre<+P("iChPre")*cx.kg)up.push("CH de la comida previa bajo (≈"+Math.round(cx.chPre)+" g)");
  if(cx.ex)up.push("sesión exigente en las 24 h siguientes ("+cx.ex+")");
  if(cx.dec)up.push("desacoplamiento "+gk(cx.dec.dc)+" % el "+dlab(cx.dec.d)+" con "+cx.dec.h+" g/h");
  if(z2p(x)&&cx.def>0&&!cx.ex)dn.push("Z2 pura con déficit y sin sesión exigente posterior");
  var dd=up.length?mod:dn.length?-mod:0,top=Math.min(hi,ec),bot=Math.min(lo,top),v=Math.max(bot,Math.min(top,base+dd));
  if(dd!==0)why.push((dd>0?"+":"−")+Math.abs(dd)+" g/h: "+(dd>0?up:dn).join("; "));
  if(dd>0&&v<base+dd)note.push("la subida queda limitada por el escalón ("+ec+" g/h)");
  if(t.id==="e"&&ec<lo)note.push("tramo de "+lo+"–"+hi+" g/h sin tolerancia entrenada: se limita al escalón");
  /* v239 (M7): transición de la salida media moderada a la larga (2 h 15 = 40, 2 h 30 = 50); así alargar no salta de golpe */
  var r0=+P("iRampIni"),d2=+P("iD2");
  if(t.id==="b"&&m>r0&&d2>r0){
    var rp=Math.min(lo+(+P("iRampFin")-lo)*Math.min(1,(m-r0)/(d2-r0)),ec);
    if(rp>v){v=rp;why.push("transición hacia la salida larga: mínimo "+gk(rp)+" g/h con esta duración");}
  }
  o.base=Math.round(base);o.chh=Math.round(v);o.mod=Math.round(v-base);o.g=r5(v*m/60);
  return o;
}
function intraDay(k,L,sc,c0){
  var ec=+P("esc"),d1=c0.d1,res={on:1,esc:ec,ss:[],g:0,min:0,chh:0,man:0},mi=0,
  ex=(d1&&d1.plan&&(d1.tipo==="intenso"||d1.tipo==="fondo"||d1.kj>+P("cenaKj")))?(TL[d1.tipo]+", "+fmt(d1.kj)+" kJ"):null;
  L.ss.forEach(function(x,i){
    var t0=i===0?sc.hsm:(x.h?hm2m(x.h):null),tt=tierOf(x.s/60,esIntensa(x),+x.f||0,esPaso(x)),
    cx={ec:ec,kg:c0.kg,def:c0.def,ex:ex,chPre:c0.pre,gap:t0!=null?gapPrev(t0,sc):null,dec:tt.id==="0"?null:decLook(k,tt.id)},
    o=intraSes(x,cx);
    res.ss.push(o);res.g+=o.g;res.min+=o.min;if(o.g>0)mi+=o.min;
  });
  res.chh=mi>0?Math.round(res.g/(mi/60)):0;
  return res;
}
function hasEscSes(I){return !!(I&&Array.isArray(I.ss)&&I.ss.some(function(s){return (s.tr==="d"||s.tr==="e"||s.tr==="et")&&s.g>0;}));}

/* Reparto de un total entre comidas: proporcional a los pesos w y dentro de [lo, hi] por comida
   (las que se salen de su límite se fijan en él y el resto se reparte entre las demás).
   Devuelve enteros que suman el total. ok=false si los mínimos no caben en el total (se reparte entonces sin límites)
   o si los máximos no llegan al total. */
function alloc(T,w,lo,hi){
  var n=w.length,i,tv=Math.max(0,Math.round(T)),ok=true,L=lo.map(function(x){return Math.max(0,+x||0);}),H=hi.slice(),ws=w.slice(),
  sum=function(a){return a.reduce(function(s,x){return s+x;},0);};
  if(sum(ws)<=0)ws=ws.map(function(){return 1;});
  if(sum(L)>tv+1e-9){ok=false;L=L.map(function(){return 0;});H=H.map(function(){return Infinity;});}
  var v=[],fixed=[],rem=tv,guard;
  for(i=0;i<n;i++){v.push(0);fixed.push(false);}
  for(guard=0;guard<n+3;guard++){
    var fr=[];for(i=0;i<n;i++){if(!fixed[i])fr.push(i);}
    if(!fr.length)break;
    var sw=0,exc=0,lv=[],hv=[];fr.forEach(function(j){sw+=ws[j];});
    if(!(sw>0)){fr.forEach(function(j){ws[j]=1;});sw=fr.length;}
    fr.forEach(function(j){var x=rem*ws[j]/sw;if(x<L[j]-1e-9){lv.push(j);exc+=L[j]-x;}else if(x>H[j]+1e-9){hv.push(j);exc+=H[j]-x;}});
    if(!lv.length&&!hv.length){fr.forEach(function(j){v[j]=rem*ws[j]/sw;fixed[j]=true;});rem=0;break;}
    var fs=exc>0?lv:exc<0?hv:lv.concat(hv);
    fs.forEach(function(j){v[j]=lv.indexOf(j)>-1?L[j]:H[j];fixed[j]=true;rem-=v[j];});
  }
  if(!(Math.abs(rem)<=1e-6))ok=false;
  var f=v.map(Math.floor),dif=tv-sum(f);
  var ord=v.map(function(x,j){return j;}).sort(function(a,b){return (v[b]-f[b])-(v[a]-f[a]);});
  for(i=0;i<ord.length&&dif>0;i++){if(f[ord[i]]+1<=H[ord[i]]+1e-9){f[ord[i]]++;dif--;}}
  if(dif>0)ok=false;
  return {v:f,ok:ok};
}

/* Horario del día: ventanas de entreno, hora de cada comida y papel de cada una (previa / posterior / lejana).
   Reglas (todas editables en el apartado 6): la comida previa queda entre preMin y preMax minutos antes de la salida; la posterior,
   a menos de postMax minutos de acabar; ninguna comida cae dentro del entreno; entre comidas, al menos sepMin.
   Una hora editada a mano (ov.hm) no se mueve nunca. */
function schedule(k,L){
  var ov=S.ov[k]||{},mm=ov.hm||{},pk={des:"hDes",com:"hCom",mer:"hMer",cen:"hCen"},
  sep=+P("sepMin"),pMin=+P("preMin"),pMax=+P("preMax"),pObj=+P("preObj"),oMax=+P("postMax"),oObj=+P("postObj"),
  HMIN=360,HMAX=1380,t={},fx={},W=[],win=[],src="",ss=L.ss,i,ro={des:"lej",com:"lej",mer:"lej",cen:"lej"};
  var dm=hm2m(P("momDef")==="t"?P("hEntT"):P("hEntM"));
  if(ss.length){
    if(ss.every(function(x){return x.h;})){
      ss.forEach(function(x){var a=hm2m(x.h);win.push({a:a,b:a+Math.round(x.s/60),bike:1});});
      win.sort(function(a,b){return a.a-b.a;});
      for(i=win.length-1;i>0;i--){if(win[i].a-win[i-1].b<120){win[i-1].b=Math.max(win[i-1].b,win[i].b);win.splice(i,1);}}
      src="cal";
    }else{
      var f=ss.filter(function(x){return x.h;})[0],a0=f?hm2m(f.h):dm;
      win=[{a:a0,b:a0+L.min,bike:1}];src=f?"cal":"def";
    }
  }else if(L.fz&&L.fh){var a1=hm2m(L.fh);win=[{a:a1,b:a1+(L.fmin||60),bike:0}];src="cal";}
  if(ov.hs&&win.length){var h0=hm2m(ov.hs);if(h0!=null){var dl=h0-win[0].a;win.forEach(function(w){w.a+=dl;w.b+=dl;});src="ov";}}
  M4.forEach(function(id){var o=hm2m(mm[id]);if(o!=null){t[id]=o;fx[id]=1;}else t[id]=hm2m(P(pk[id]));});
  var cascade=function(){var o=M4.slice().sort(function(a,b){return t[a]-t[b];}),pv=null;o.forEach(function(id){if(pv!=null&&!fx[id]&&t[id]<pv+sep)t[id]=pv+sep;pv=t[id];});};
  if(win.length){
    var S0=win[0].a,E1=win[win.length-1].b;
    var ins=function(x){return win.some(function(w){return x>=w.a&&x<w.b;});};
    var live=function(){return M4.filter(function(id){return t[id]!=null;});};
    var prevOf=function(x){var m=-1e9;live().forEach(function(id){if(t[id]<x&&t[id]>m)m=t[id];});return m;};
    var nextOf=function(x){var m=1e9;live().forEach(function(id){if(t[id]>x&&t[id]<m)m=t[id];});return m;};
    var hasPre=function(){return live().some(function(id){var g=S0-t[id];return g>=pMin&&g<=pMax;});};
    var mv=[];
    M4.forEach(function(id){if(fx[id])return;var x=t[id];
      if(ins(x)){mv.push({id:id,x:x,k:"in"});t[id]=null;}
      else if(x>S0-pMin&&x<S0){mv.push({id:id,x:x,k:"pre"});t[id]=null;}});
    mv.sort(function(a,b){return a.x-b.x;});
    var post=[];
    mv.forEach(function(r){
      if(r.k==="pre"&&!hasPre()){
        var c=Math.max(HMIN,S0-pObj);
        if(prevOf(c)+sep<=c&&nextOf(c)-c>=sep){t[r.id]=c;return;}
      }
      post.push(r);
    });
    post.forEach(function(r){var c=E1+oObj;c=Math.max(c,prevOf(c)+sep);t[r.id]=c;});
    cascade();
    /* primera comida tras el entreno demasiado lejos: se acerca */
    var aft=M4.filter(function(id){return t[id]>=E1;}).sort(function(a,b){return t[a]-t[b];})[0];
    if(aft&&!fx[aft]&&t[aft]-E1>oMax){var tmp=t[aft];t[aft]=null;var c2=Math.max(E1+oObj,prevOf(E1+oObj)+sep);t[aft]=Math.min(tmp,c2);cascade();}
    /* sin comida previa en su ventana: se acerca la última anterior a la salida */
    if(!hasPre()){
      var bef=M4.filter(function(id){return t[id]<S0;}).sort(function(a,b){return t[b]-t[a];})[0];
      if(bef&&!fx[bef]&&S0-t[bef]>pMax){var tm2=t[bef];t[bef]=null;var c3=Math.max(HMIN,S0-pObj);if(prevOf(c3)+sep<=c3)t[bef]=c3;else t[bef]=tm2;cascade();}
    }
    var ord=M4.slice().sort(function(a,b){return t[a]-t[b];}),pre=null,po=null;
    ord.forEach(function(id){if(t[id]<S0)pre=id;});
    if(pre){var g=S0-t[pre];if(g<=pMax){ro[pre]="pre";if(g<pMin)W.push("La comida previa queda a "+g+" min de la salida (mínimo "+pMin+" min): hora fijada a mano.");}else pre=null;}
    if(!pre)W.push("Ninguna comida entre "+pMin+" y "+pMax+" min antes de la salida ("+m2hm(S0)+"): sin comida previa. Edita la hora de una comida en «Horario del día».");
    ord.forEach(function(id){if(po==null&&t[id]>=E1)po=id;});
    if(po!=null){var gp=t[po]-E1;if(gp<=oMax*2){ro[po]="post";if(gp>oMax)W.push("La comida posterior queda a "+gp+" min de acabar (máximo "+oMax+" min): hora fijada a mano.");}else{po=null;}}
    if(po==null)W.push("Ninguna comida a menos de "+oMax*2+" min de acabar el entreno ("+m2hm(E1)+"): sin comida posterior.");
  }
  if(M4.some(function(id){return t[id]>HMAX;}))W.push("Una comida queda después de las "+m2hm(HMAX)+": revisa las horas.");
  var hr={};M4.forEach(function(id){hr[id]=t[id];});
  return {win:win,hr:hr,rol:ro,src:src,w:W,bk:win.some(function(w){return w.bike;})?1:0,
    hs:win.length?m2hm(win[0].a):"",he:win.length?m2hm(win[win.length-1].b):"",hsm:win.length?win[0].a:null,hem:win.length?win[win.length-1].b:null};
}

/* genera la pauta automática del día k (no la guarda) */
/* ---- v187: fin del déficit ----
   S.defEnd: último día con déficit escrito a mano ("" = automático). S.defPeso: fin anticipado por peso {d,m,n}, fijado hasta que se reactive.
   S.defDesde: desde qué día se mira el peso. Un fin anterior al inicio de la temporada configurada ya no cuenta. */
var FASEC=null;
function esFecha(v){return /^\d{4}-\d{2}-\d{2}$/.test(String(v||""));}
function difD(a,b){return Math.round((Date.parse(b+"T00:00:00Z")-Date.parse(a+"T00:00:00Z"))/864e5);}
function temporada(){
  var U=window.UP||{},c=U.seasonConfig||{},A=window.AFFP;
  try{if(A&&A.getSeasonCfg)c=A.getSeasonCfg();}catch(e){}
  return {start:esFecha(c.start)?c.start:(typeof SEASON0!=="undefined"?SEASON0:""),end:esFecha(c.end)?c.end:"",main:String(c.mainGoalId||"")};
}
/* bloques de pruebas registradas: los del Planificador; si aún no ha cargado, los de aff-core */
function bloques(){
  try{if(window.AFFP&&AFFP.planningCompetitionBlocks)return AFFP.planningCompetitionBlocks();}catch(e){}
  try{if(typeof eventCompetitionBlocks==="function")return eventCompetitionBlocks();}catch(e){}
  return ((window.UP&&UP.ev)||[]).filter(function(e){return e&&esFecha(e[1]);}).map(function(e){return {id:"event-"+e[0]+e[1],name:e[0],start:e[1],end:e[1],priority:e[3]||"C"};});
}
/* inicio de la preparación específica del objetivo A (el principal; sin principal, el primero de la temporada). null = no hay A registrado */
function faseA(){
  try{
    var U=window.UP;if(!U)return null;
    var key=JSON.stringify([U.ev,U.competitions,U.eventCompetition,U.hiddenEventKeys,U.seasonConfig,!!window.AFFP]);
    if(FASEC&&FASEC.key===key)return FASEC.v;
    var T=temporada(),A=bloques().filter(function(b){return b&&String(b.priority||"C").toUpperCase()==="A"&&esFecha(b.start)&&(!T.start||b.start>=T.start)&&(!T.end||b.start<=T.end);}).sort(function(a,b){return a.start.localeCompare(b.start);}),
    t=A.filter(function(b){return b.id===T.main;})[0]||A[0],v=null;
    if(t){
      var base=T.start||t.start,ini=null,ws,P0=window.AFFP;
      try{
        if(P0&&P0.phaseForRange&&P0.phaseCtx&&T.start){
          var cx=P0.phaseCtx({lo:T.start,hi:T.end&&T.end>t.end?T.end:t.end});
          for(ws=T.start;ws<=t.start;ws=addDays(ws,7)){var ph=P0.phaseForRange(ws,addDays(ws,6),cx);if(ph.key==="specific"&&ph.focusBlock&&ph.focusBlock.id===t.id){ini=ws;break;}}
        }
      }catch(e){ini=null;}
      /* sin Planificador: primera semana de la temporada a 49 días o menos de la prueba (la misma regla que el Planificador) */
      if(!ini)ini=addDays(base,7*Math.ceil((difD(base,t.start)-49)/7));
      v={ini:ini,nombre:t.name||"objetivo A",fecha:t.start};
    }
    FASEC={key:key,v:v};return v;
  }catch(e){return null;}
}
/* último día con déficit: {f,auto,nombre} o null */
function defFecha(){
  var T=temporada();
  if(esFecha(S.defEnd)&&(!T.start||S.defEnd>=T.start))return {f:S.defEnd,auto:0};
  var F=faseA();return F?{f:addDays(F.ini,-1),auto:1,nombre:F.nombre,prueba:F.fecha,ini:F.ini}:null;
}
/* media de los pesos de los 7 días que acaban en k (mínimo 3 pesos) */
function media7(k){
  var s0=0,n=0,i,v;
  for(i=0;i<7;i++){v=bv("w",addDays(k,-i));if(v!=null&&v>0){s0+=v;n++;}}
  return n>=3?{m:s0/n,n:n}:null;
}
function pesoFijado(){var T=temporada(),p=S.defPeso;return p&&(!T.start||p.d>=T.start)?p:null;}
/* fija el fin anticipado la primera vez que la media de 7 días llega al umbral. true si acaba de fijarse */
function pesoCheck(){
  var thr=+P("pesoFin"),td=iso(new Date()),d,m;
  if(pesoFijado()||!(thr>0))return false;
  if(!esFecha(S.defDesde)){S.defDesde=td;defGuarda();}
  for(d=S.defDesde;d<=td;d=addDays(d,1)){
    m=media7(d);
    if(m&&m.m<=thr+1e-9){S.defPeso={d:d,m:Math.round(m.m*100)/100,n:m.n};defGuarda();return true;}
  }
  return false;
}
function defGuarda(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
/* v253: mantenimiento puesto a mano: S.mant={d:desde,h:hasta|""}. Va antes que los finales automáticos, que siguen igual */
function enMant(k){var m=S.mant;return !!(m&&esFecha(m.d)&&k>=m.d&&(!esFecha(m.h)||k<=m.h));}
/* motivo por el que el día k va sin déficit, o null */
function defOff(k){
  if(enMant(k))return "mantenimiento"+(esFecha(S.mant.h)?" hasta el "+dlab(S.mant.h):"");
  var p=pesoFijado();
  if(p&&k>=p.d)return "media de 7 días de "+gk(p.m)+" kg el "+dlab(p.d);
  var f=defFecha();
  if(f&&k>f.f)return f.auto?"desde el "+dlab(f.ini)+" empieza la preparación específica de "+f.nombre:"último día con déficit: "+dlab(f.f);
  return null;
}
function renderFin(){
  var b=$("finDef");if(!b)return;
  var f=defFecha(),p=pesoFijado(),thr=+P("pesoFin"),m=media7(iso(new Date())),ae=root.activeElement,h="";
  if(ae&&ae.id==="finF")return;
  h+='<div class="pr"><label for="finF"><span>Último día con déficit</span><small>'+(!f?"Sin objetivo A registrado: no hay fin automático":f.auto?"Automático: día antes de la preparación específica de "+esc(f.nombre)+" ("+dlab(f.prueba)+")":"Fecha escrita a mano")+'</small></label><input type="date" id="finF" value="'+(f?f.f:"")+'"></div>';
  if(f&&!f.auto)h+='<div class="btns"><button type="button" id="finAuto">Volver a la fecha automática</button></div>';
  h+='<p class="hint">'+(p?"Déficit terminado por peso: media de 7 días de "+gk(p.m)+" kg el "+dlab(p.d)+" (n = "+p.n+"). No vuelve solo aunque el peso suba.":thr>0?"Fin anticipado con media de 7 días ≤ "+pshow(thr)+" kg. "+(m?"Ahora: "+pshow(Math.round(m.m*100)/100)+" kg (n = "+m.n+").":"Ahora sin media (hacen falta 3 pesos en 7 días)."):"Fin anticipado por peso desactivado.")+"</p>";
  if(p)h+='<div class="btns"><button type="button" id="finRe">Reactivar el déficit</button></div>';
  b.innerHTML=h;
}
/* ---- v188: modo etapas · v255: pruebas ----
   Toda prueba registrada cuenta sola (antes había que activarla). S.et[id] = {on, pr, ini, fin, h:{fecha:horas}}: on 0 = apagada a mano;
   pr = preparación elegida a mano (A, B o C; sin ella, la prioridad global de la prueba). Las fechas, horas y kJ salen de aff-pruebas.js;
   lo escrito a mano manda sobre ellos y la salida realizada (actividad del día) manda sobre todo. */
var ETC=null;
function etBloques(){
  try{
    var U=window.UP;if(!U)return [];
    var key=JSON.stringify([U.ev,U.competitions,U.eventCompetition,U.eventDetails,U.hiddenEventKeys,!!window.AFFP,window.AFFPRU?AFFPRU.firma():""]);
    if(ETC&&ETC.key===key)return ETC.v;
    var v=bloques().filter(function(b){return b&&b.id&&esFecha(b.start)&&esFecha(b.end);}).map(function(b){
      var hs={},inf={},ne=(b.stages||[]).length;(b.stages||[]).forEach(function(e){
        var d,h,q=null;
        if(Array.isArray(e)){d=e[1];try{h=((U.eventDetails||{})[competitionEventKey(e)]||{}).durationHours;}catch(x){h=null;}}
        else if(e){d=e.date;h=e.durationHours;}
        if(!esFecha(d))return;h=parseFloat(String(h==null?"":h).replace(",","."));
        try{q=window.AFFPRU?AFFPRU.etapa(e,ne,ne===1?(b.durationHours||(b.meta||{}).durationHours):0):null;}catch(x){q=null;}
        if(q)h=q.h;
        hs[d]=(hs[d]||0)+(h>0?h:0);
        var I=inf[d]||(inf[d]={n:ne,kj:0,tss:0,src:"",gpx:null,m:0});I.m++;
        if(q){I.kj+=q.kj;I.tss+=q.tss;I["if"]=q["if"];I.gpx=q.gpx;if(I.src!=="estimada")I.src=q.src;}else I.src="falta";
      });
      return {id:b.id,nombre:b.name||"Prueba",start:b.start,end:b.end,hs:hs,inf:inf,n:ne,pr:/^[ABC]$/.test(String(b.priority||"").toUpperCase())?String(b.priority).toUpperCase():"C"};
    }).sort(function(a,b){return a.start.localeCompare(b.start);});
    ETC={key:key,v:v};return v;
  }catch(e){return [];}
}
function etCfg(b){
  var c=(S.et&&S.et[b.id])||{},ini=esFecha(c.ini)?c.ini:b.start,fin=esFecha(c.fin)?c.fin:b.end;
  if(fin<ini)fin=ini;
  var pr=/^[ABC]$/.test(c.pr||"")?c.pr:b.pr||"C",A=pr==="A";
  return {on:c.on==null||!!c.on,pr:pr,prMan:/^[ABC]$/.test(c.pr||""),ini:ini,fin:fin,h:c.h||{},edit:!!(c.ini||c.fin||c.pr),
    pre:A?Math.round(+P("etPre")||0):1,post:A?Math.round(+P("etPost")||0):pr==="B"?1:0,cd:A?Math.round(+P("etCargaD")||0):pr==="B"?1:0};
}
/* días que frenan la progresión del intra: los de una prueba A o por etapas (los de una B o C de un día cuentan como cualquier salida) */
function etFrena(k){return etActivos().some(function(x){return (x.c.pr==="A"||x.b.n>1)&&k>=addDays(x.c.ini,-Math.max(x.c.pre,x.c.cd))&&k<=addDays(x.c.fin,x.c.post);});}
function etActivos(){return etBloques().map(function(b){return {b:b,c:etCfg(b)};}).filter(function(x){return x.c.on&&!(x.b.n===1&&x.c.ini===x.c.fin&&etSusp(x.c.ini));});} /* v255: una prueba de un día suspendida no cuenta, ni su víspera */
/* horas de la etapa del día k: realizada, escrita, registrada o planificada en el calendario. h null = no se sabe */
function etHoras(x,k){
  var A=k<=iso(new Date())?actBici(k):[];
  if(A.length)return {h:A.reduce(function(a,q){return a+(+q.s);},0)/3600,src:"real"};
  var m=parseFloat(String(x.c.h[k]==null?"":x.c.h[k]).replace(",","."));
  if(isFinite(m)&&m>=0)return {h:m,src:"mano"};
  if(x.b.hs[k]>0)return {h:x.b.hs[k],src:(x.b.inf&&x.b.inf[k]&&x.b.inf[k].src)||"prueba"};
  var L=dayLoad(k);if(L.min>0)return {h:L.min/60,src:"calendario"};
  return {h:null,src:""};
}
function etChTabla(h){
  return h<=+P("etH1")+1e-9?+P("etC1"):h<=+P("etH2")+1e-9?+P("etC2"):h<=+P("etH3")+1e-9?+P("etC3"):+P("etC4");
}
var SRT={prevista:"duración de su ficha",pacing:"tiempo de Pacing",estimada:"duración estimada por km y desnivel",mano:"horas escritas en Ajustes",calendario:"duración del calendario",real:"realizada"};
function hTx(h){return durTx(Math.round(h*60));}
function gi(f){return (Math.round(f*1000)/1000).toFixed(3).replace(/0$/,"").replace(".",",");}
function etSusp(k){return !!((S.ov[k]&&S.ov[k].susp)||(S.days[k]&&S.days[k].susp));}
/* qué pide el modo etapas el día k: null = día fuera de todo bloque activo */
function etInfo(k){
  var on=etActivos();if(!on.length)return null;
  var r=null,stage=null,load=false,adj=false,post1=false;
  on.forEach(function(x){
    var c=x.c,ini=c.ini,fin=c.fin,pre=c.pre,post=c.post,cd=c.cd;
    [-1,1].forEach(function(n){var j=addDays(k,n);if(j>=ini&&j<=fin&&!etSusp(j)){var q=etHoras(x,j);if(q.h!=null&&q.h>+P("etH3")+1e-9)adj=true;}});
    if(k>=addDays(ini,-Math.max(pre,cd))&&k<=addDays(fin,post)){r=r||x;}
    if(k>=ini&&k<=fin){stage=x;}
    if(k>=addDays(ini,-cd)&&k<ini)load=true;
    if(c.pr==="A"&&k===addDays(fin,1))post1=true;
  });
  if(!r&&!adj)return null;
  var x=stage||r||on[0],o={id:x.b.id,name:x.b.nombre,pr:x.c.pr,stage:stage?1:0,h:null,src:"",chgk:null,min:null};
  if(stage&&etSusp(k)){o.stage=0;o.susp=1;o.chgk=+P("etC1");} /* v189: etapa suspendida = día del bloque sin etapa */
  else if(stage){var q=etHoras(stage,k);o.h=q.h;o.src=q.src;o.car=etCarga(stage,k,q);o.chgk=etChTabla(q.h||0);}
  if(load)o.chgk=Math.max(o.chgk||0,+P("etCarga"));
  if(adj){if(o.chgk!=null)o.chgk=Math.max(o.chgk,+P("etAdj"));else o.min=+P("etAdj");}
  if(post1&&o.chgk!=null)o.chgk=Math.max(o.chgk,+P("etPost1"));
  else if(post1&&o.min!=null)o.min=Math.max(o.min,+P("etPost1"));
  else if(post1)o.post1=+P("etPost1"); /* sin etapa > 7 h: solo sube el CH de la pauta normal */
  return o;
}
/* v255: IF, kJ y TSS estimados de la prueba del día k con las horas q. Con las horas de la ficha, lo ya calculado */
function etCarga(x,k,q){
  var I=(x.b.inf&&x.b.inf[k])||null;if(!(q.h>0)||!window.AFFPRU)return null;
  if(I&&I.kj>0&&Math.abs(q.h-x.b.hs[k])<0.01)return {f:I["if"],kj:I.kj,tss:I.tss};
  var c=AFFPRU.carga(q.h,I?I.n:x.b.n,I&&I.gpx);return c?{f:c["if"],kj:c.kj,tss:c.tss}:null;
}
/* carga del día de etapa: la del calendario si cuadra con las horas (±25 %); si no, una sesión estimada */
function etLoad(L,et){
  var h=et.h;if(!(h>0))return L;
  if(L.kj>0&&Math.abs(L.min/60-h)<=0.25*h+1e-9)return L;
  var ca=et.car,kj=ca?ca.kj:Math.round(h*(+P("etKjH")||650)),n="Etapa",f=ca?ca.f:0;
  return {ss:[{n:n,s:Math.round(h*3600),kj:kj,f:f,iff:f,h:L.ss[0]&&L.ss[0].h?L.ss[0].h:null}],kj:kj,sec:Math.round(h*3600),min:Math.round(h*60),names:[et.name],unk:0,fz:L.fz,fh:L.fh,fmin:L.fmin,est:1};
}
/* pauta que cuenta el día k: la guardada si es pasado, hoy o editado a mano; si no, la que saldría ahora */
function etPauta(k){var p=S.plan[k];return p&&(k<=iso(new Date())||S.man[k]||!p.auto)?p:genDay(k);}
var ETO={}; /* tablas abiertas del panel */
function renderEt(){
  var b=$("etBox");if(!b)return;
  var ae=root.activeElement;if(ae&&ae.getAttribute&&ae.getAttribute("data-eta"))return;
  var td=iso(new Date()),h="";
  var L=etBloques().filter(function(x){var c=etCfg(x);return addDays(c.fin,c.post)>=td;});
  h='<p class="hint">Cada prueba cuenta sola según su prioridad. A: '+Math.round(+P("etPre")||0)+' días sin déficit antes y '+Math.round(+P("etPost")||0)+' después, con carga de CH. B: víspera con carga y un día después. C: solo la víspera, sin carga.</p>';
  if(!L.length)h+='<p class="hint">No hay pruebas registradas por delante.</p>';
  L.forEach(function(x){
    var c=etCfg(x),id=esc(x.id),ds=Object.keys(x.hs).sort(),sh=0,st=0,sk=0,ok=true,srcs={};
    ds.forEach(function(d){var q=etHoras({b:x,c:c},d),ca=etCarga({b:x,c:c},d,q);if(q.h>0&&ca){sh+=q.h;st+=ca.tss;sk+=ca.kj;srcs[q.src]=1;}else ok=false;});
    h+='<div style="border-top:1px solid var(--line);padding:8px 0"><label class="pw"><input type="checkbox" data-eta="on" data-id="'+id+'"'+(c.on?" checked":"")+"> <b>"+esc(x.nombre)+"</b> · "+x.pr+" · "+dlab(c.ini)+(c.fin>c.ini?" – "+dlab(c.fin):"")+"</label>"+
      '<p class="hint" style="margin:4px 0">'+(sh>0?hTx(sh)+" · ≈"+fmt(st)+" TSS · ≈"+fmt(sk)+" kJ ("+Object.keys(srcs).map(function(q){return SRT[q]||q;}).join(", ")+")":"")+(ok?"":(sh>0?" · ":"")+"Falta la duración o la distancia"+(x.n>1?" de alguna etapa":"")+".")+"</p>";
    if(c.on){
      h+='<div class="pr"><label><span>Preparación</span><small>Por defecto, la prioridad de la prueba</small></label><select data-eta="pr" aria-label="Preparación" style="width:100%;min-width:118px" data-id="'+id+'"><option value="">'+x.pr+'</option>'+["A","B","C"].filter(function(q){return q!==x.pr;}).map(function(q){return '<option value="'+q+'"'+(c.prMan&&c.pr===q?" selected":"")+">"+q+"</option>";}).join("")+"</select></div>";
      h+='<div class="btns"><button type="button" data-eto="'+id+'" aria-expanded="'+(!!ETO[x.id])+'">'+(ETO[x.id]?"Ocultar los días":"Ver y ajustar los días")+"</button></div>";
    }
    if(c.on&&ETO[x.id]){
      h+='<div class="pr"><label><span>Primer día</span></label><input type="date" data-eta="ini" data-id="'+id+'" value="'+c.ini+'"></div><div class="pr"><label><span>Último día</span></label><input type="date" data-eta="fin" data-id="'+id+'" value="'+c.fin+'"></div>';
      var k=addDays(c.ini,-Math.max(c.pre,c.cd)),f=addDays(c.fin,c.post),rows="",guard=0;
      for(;k<=f&&guard<60;k=addDays(k,1),guard++){
        var g=etPauta(k),e=g.eng||{},E=e.et||{},P_=0,G_=0;
        M4.concat(["sna"]).forEach(function(m){var q=g.comidas[m];if(q){P_+=+q.p||0;G_+=+q.g||0;}});
        var sg=k>=c.ini&&k<=c.fin,man=S.man[k]||(S.plan[k]&&!S.plan[k].auto);
        rows+="<tr><td>"+dlab(k)+(man?" *":"")+"</td><td>"+(sg&&etSusp(k)?"susp.":sg?'<input type="text" inputmode="decimal" aria-label="Horas del '+dlab(k)+'" style="width:52px;padding:4px;text-align:right" data-eta="h" data-id="'+id+'" data-d="'+k+'" value="'+(E.h!=null?pshow(Math.round(E.h*100)/100):"")+'"'+(E.src==="real"?" disabled":"")+">":"–")+"</td><td>"+fmt(g.totales.ch*4+g.totales.p*4+g.totales.g*9)+"</td><td>"+Math.round(g.totales.ch)+"</td><td>"+Math.round(P_)+"</td><td>"+Math.round(G_)+"</td><td>"+Math.round(g.comidas.int.ch||0)+"</td></tr>";
      }
      h+='<div style="overflow-x:auto"><table style="width:100%;font-size:12px;border-collapse:collapse;text-align:right"><thead><tr><th>Día</th><th>Horas</th><th>kcal</th><th>CH</th><th>P</th><th>G</th><th>Intra</th></tr></thead><tbody>'+rows+"</tbody></table></div>"+
        '<p class="hint">Cada día cubre todo el gasto, con los kJ previstos y luego con los reales. CH, P, G e intra en gramos; el intra va dentro del CH. * día editado a mano: manda lo guardado.</p>'+
        (c.edit||Object.keys(c.h).length?'<div class="btns"><button type="button" data-etr="'+id+'">Volver a lo propuesto</button></div>':"");
    }
    h+="</div>";
  });
  b.innerHTML=h;
}
function etSet(id,fn){
  if(!S.et)S.et={};var c=S.et[id]||(S.et[id]={});fn(c);defGuarda();renderEt();afterGlobal();renderEt();
}
function genDay(k,L){
  L=L||dayLoad(k);
  var ov=S.ov[k]||{},kg=S.peso||68.5,base=S.base,W=[],sp=!!ov.susp;
  if(sp)L=sinBici(L);
  var et=etInfo(k),chMin=et?Math.max(et.chgk||0,et.min||0,et.post1||0):0,etEst=0;
  if(et&&et.stage&&!sp){L=etLoad(L,et);etEst=L.est?1:0;}
  var kj=!sp&&ov.kj!=null?ov.kj:L.kj;
  var d1=nxInfo(k,1),d2=nxInfo(k,2);
  var tipo=tipoOf(L),nxF=d1.tipo==="fondo",fin=defOff(k),def0=fin?0:+P(DFK[tipo]),vis=false;
  if(tipo!=="fondo"&&(nxF||L.ss.length>1)){vis=true;def0=Math.min(def0,+P("dfVisp"));}
  if(fin||et)def0=0;
  var def=ov.def!=null?ov.def:def0;
  var fzK=L.fz?+P("fzK"):0,kjE=kj+fzK,gasto=base+kjE,kcal=gasto-def;
  var chK0=Math.max(FLOOR.ch,+P("chBase")+(+P("chKj"))*kjE/1000),ce=cenaX(d1,d2),chK=Math.max(chK0+ce.gk,chMin); /* v256: pruebas = cualquier salida; la tabla de CH solo es un mínimo */
  var CH=chK*kg,PR=Math.max(FLOOR.p,+P("pGkg"))*kg,G=(kcal-CH*4-PR*4)/9,gcap=Math.max(FLOOR.g,+P("gCap"))*kg;
  if(et&&et.stage&&et.h==null&&!sp)W.push("Prueba sin duración ni distancia: escribe la «Duración prevista» en su ficha (Temporada › Objetivos). De momento, CH del primer tramo y 0 kJ.");
  if(kcal>+P("gCapKcal")&&G>gcap){CH+=(G-gcap)*9/4;G=gcap;}
  if(G<FLOOR.g*kg){
    var need=CH*4+PR*4+FLOOR.g*kg*9,old=def;
    G=FLOOR.g*kg;kcal=need;def=gasto-kcal;
    if(chMin>chK0+ce.gk)W.push((et.post1&&chMin===et.post1?"Primer día después de la prueba":et.stage?"Día de prueba":"Cerca de una prueba")+": el CH mínimo ("+gk(chMin)+" g/kg) y el suelo de grasa dejan "+fmt(-def)+" kcal de superávit.");
    else W.push("El déficit baja de "+Math.round(old)+" a "+Math.round(def)+" kcal para respetar el suelo de grasa ("+String(FLOOR.g).replace(".",",")+" g/kg)."+(ce.gk>0?" Influye el CH extra de la cena por la sesión de "+(ce.src==="d1"?"mañana":"pasado mañana")+" (+"+gk(ce.gk)+" g/kg).":""));
  }
  var chT=Math.round(CH),intra=0,IN=null;
  var sc=schedule(k,L),ro=sc.rol,bk=sc.bk;
  var sw=function(key,id,f){return Math.max(0,+P("sh."+key+"."+id)||0)*f;};
  var pc=function(id,v0,v1){return ro[id]==="post"?v0:v1;};
  /* intra: el indicado a mano (ov.intra) manda; si no, el automático por tramo, dureza, modificadores y escalón */
  if(!sp&&ov.intra!=null){intra=Math.max(0,Math.min(chT,Math.round(ov.intra)));IN={man:1,g:intra};}
  else if(!sp&&et&&et.stage&&et.h>0&&P("intraOn")!=="0"){
    /* etapa: intra al escalón vigente, sea cual sea la duración */
    var ec=+P("esc"),gi=r5(ec*et.h),mi=Math.round(et.h*60);
    IN={on:1,esc:ec,ss:[{tr:"et",min:mi,i:0,chh:ec,g:gi,base:ec,mod:0,why:["etapa: intra previsto = escalón vigente"],note:[],n:"Etapa"}],g:gi,min:mi,chh:ec,man:0};
    intra=Math.max(0,Math.min(chT,gi));
  }
  else if(P("intraOn")!=="0"&&L.ss.length){
    var wts=M4.map(function(id){return sw("ch",id,ro[id]==="post"&&bk?+P("mPostCH"):1);}),wsum=wts.reduce(function(a,x){return a+x;},0),pre=null;
    M4.forEach(function(id,i){if(ro[id]==="pre"&&wsum>0)pre=chT*wts[i]/wsum;});
    IN=intraDay(k,L,sc,{kg:kg,def:def,pre:pre,d1:d1});
    intra=Math.max(0,Math.min(chT,IN.g));
  }
  /* CH extra de la cena por la sesión de mañana o pasado mañana: se reparte aparte, todo en la cena */
  var exG=Math.max(0,Math.min(Math.round(ce.gk*kg),chT-intra));
  var rc=alloc(chT-intra-exG,M4.map(function(id){return sw("ch",id,ro[id]==="post"&&bk?+P("mPostCH"):1);}),M4.map(function(id){return ro[id]==="post"&&bk?+P("postCHMin"):0;}),M4.map(function(id){return ro[id]==="post"&&bk?+P("postCHMax"):Infinity;}));
  rc.v[M4.indexOf("cen")]+=exG;
  var rp=alloc(PR,M4.map(function(id){return sw("p",id,1);}),M4.map(function(id){return pc(id,+P("postPMin"),0);}),M4.map(function(id){return pc(id,+P("postPMax"),Infinity);}));
  var rg=alloc(G,M4.map(function(id){return sw("g",id,1);}),M4.map(function(id){return ro[id]==="pre"?+P("preGMin"):0;}),M4.map(function(id){return ro[id]==="pre"?+P("preGMax"):Infinity;}));
  if(!rc.ok)W.push("El CH del día no alcanza para el mínimo de la comida posterior ("+P("postCHMin")+" g): se reparte sin esos límites.");
  if(!rp.ok)W.push("La proteína del día no alcanza para el mínimo de la comida posterior ("+P("postPMin")+" g): se reparte sin esos límites.");
  if(!rg.ok)W.push("La grasa del día no alcanza para el mínimo de la comida previa ("+P("preGMin")+" g): se reparte sin esos límites.");
  var com={},tot={ch:chT,p:0,g:0};
  M4.forEach(function(id,i){com[id]={ch:rc.v[i],p:rp.v[i],g:rg.v[i],on:1,hora:m2hm(sc.hr[id]),rol:ro[id]};tot.p+=rp.v[i];tot.g+=rg.v[i];});
  com.int={ch:intra,p:0,g:0,on:intra>0?1:0,hora:""};com.sna={ch:0,p:0,g:0,on:0,hora:""};
  /* v179: snack al acabar la bici en días grandes. CH y grasa de las comidas lejanas posteriores; proteína de todas las posteriores. No mueve horas ni cambia el total */
  if(bk&&kcal>+P("snaKcal")){
    var dsp=M4.filter(function(id){return sc.hr[id]>=sc.hem;}),ljs=dsp.filter(function(id){return ro[id]==="lej";}),
    /* g que puede ceder cada comida: hasta el 35 %, y la posterior sin bajar de su proteína mínima */
    cede=function(id,q){var v=com[id][q];return Math.max(0,Math.floor(q==="p"&&ro[id]==="post"?Math.min(v*0.35,v-(+P("postPMin"))):v*0.35));},
    sumD=function(ids,q){return ids.reduce(function(a,id){return a+cede(id,q);},0);},
    quita=function(ids,q,n){ /* n g, en proporción a lo que cede cada una; devuelve lo quitado (exacto) */
      var c=ids.map(function(id){return cede(id,q);}),T=c.reduce(function(a,x){return a+x;},0),left=n;if(!(T>0)||n<=0)return 0;
      ids.forEach(function(id,i){var x=Math.min(left,c[i],Math.floor(n*c[i]/T));com[id][q]-=x;c[i]-=x;left-=x;});
      ids.forEach(function(id,i){var x=Math.min(left,c[i]);com[id][q]-=x;left-=x;});return n;},
    sCH=Math.min(Math.round(+P("snaCH")),sumD(ljs,"ch"));
    if(sCH>=20){
      com.sna={ch:quita(ljs,"ch",sCH),p:quita(dsp,"p",Math.min(Math.round(+P("snaP")),sumD(dsp,"p"))),g:quita(ljs,"g",Math.min(Math.round(+P("snaG")),sumD(ljs,"g"))),on:1,hora:m2hm(sc.hem)};
    }
  }
  if(!calOk())W.push("Calendario sin cargar: el día se genera sin entreno. Se corrige solo al cargarlo.");
  if(L.unk)W.push(L.unk+" sesión(es) sin pasos ni IF: sus kJ no se pueden estimar (cuentan 0).");
  if(L.min>=+P("intraAvisoMin")&&intra===0&&(ov.intra!=null||P("intraOn")==="0"))W.push("Salida de "+durTx(L.min)+" sin CH de intraentreno: indícalo en «Intra» (tabla 6.1).");
  W.push.apply(W,sc.w);
  /* v239: kJ del test, marcados como estimación; con kJ escritos a mano no se muestran */
  var lib=(!sp&&ov.kj==null&&L.lib)||[],libKj=Math.round(lib.reduce(function(a,q){return a+q.kj;},0));
  lib.forEach(function(q){W.push(q.w?"Test: "+durTx(Math.round(q.s/60))+" sin vatios en el plan. Estimación: "+q.w+" W ("+q.src+") = "+Math.round(q.kj)+" kJ. Al hacer la salida mandan los kJ reales.":"Test: "+durTx(Math.round(q.s/60))+" sin vatios en el plan ni marca de referencia: cuenta 0 kJ.");});
  var ent=L.ss.length?(L.names.filter(Boolean).join(" + ")||"Bici")+" · "+durTx(L.min)+" · "+Math.round(kj)+" kJ"+(libKj?" (≈"+libKj+" del test, estimados)":""):(L.fz?"Fuerza":sp||sinFz(k)?"Entreno suspendido":"Descanso");
  var mom=sc.win.length?(sc.hsm<(hm2m(P("hCorte"))||780)?"m":"t"):(P("momDef")==="t"?"t":"m");
  var d={auto:1,fecha:k,comidas:com,totales:tot,kjPrev:Math.round(kj),deficit:Math.round(def),momento:mom,entreno:ent,fzKcal:fzK,
    eng:{tipo:tipo,vis:vis,kj:L.kj,fz:L.fz?1:0,min:L.min,chk:r1(chMin>chK0?chK:chK0),hs:sc.hs,he:sc.he,src:sc.src,bk:bk,w:W,fin:fin,et:et?{id:et.id,name:et.name,pr:et.pr,car:et.car||null,stage:et.stage,h:et.h,src:et.src,susp:et.susp?1:0,post1:et.post1||0,est:etEst,chMin:chMin}:null,
      in:IN,ce:{gk:ce.gk,g:exG,src:ce.src,it:ce.it||0},d1:{kj:d1.kj,tipo:d1.tipo,plan:d1.plan},d2:{kj:d2.kj,tipo:d2.tipo,plan:d2.plan}}};
  d.eng.sig=hash(JSON.stringify([k,L.ss.map(function(x){return [x.n,x.s,Math.round(x.kj),x.h||""];}),L.fz,L.fh||"",nxF,ov,S.par,kg,base,calOk(),d1.kj,d1.tipo,d1.plan,d2.kj,d2.tipo,d2.plan,ce.gk,IN?[IN.g,IN.chh,IN.esc,(IN.ss||[]).map(function(q){return q.chh;})]:0].concat(fin?["fin"]:[]).concat(et?["et",et.h,et.pr,et.src,chMin,kj,et.susp?1:0,et.post1||0]:[])));
  return d;
}
function ensureDay(k,force){
  var p=S.plan[k],td=iso(new Date());
  if(S.man[k])return false;
  if(p&&!p.auto)return false;
  if(p&&k<td&&!force)return false;
  var L=dayLoad(k),g=genDay(k,L);
  if(p&&!force){
    if(!calOk())return false; /* calendario vacío o sin cargar: no se pisa una pauta ya generada */
    if(p.eng&&p.eng.sig===g.eng.sig)return false;
    if(k===td&&L.kj===0&&p.eng&&p.eng.kj>0&&!p.eng.et&&!(S.ov[k]&&S.ov[k].kj!=null)&&!(window.AFFDIRECTO&&AFFDIRECTO.sinBici&&AFFDIRECTO.sinBici(k))&&!(window.AFFPREV&&AFFPREV.manda(k)))return false; /* sesión ya hecha y emparejada: no se pierde. v250: salvo que Intervals, leído hoy, no tenga bici: se ha quitado o movido */
  }
  S.plan[k]=g;return true;
}
function ensureWeek(){pesoCheck();var td=iso(new Date()),n=Math.max(1,Math.round(+P("hor")||7)),ch=false,i;CLX=comLog();try{for(i=0;i<n;i++){if(ensureDay(addDays(td,i)))ch=true;}}finally{CLX=null;}return ch;}
function regenDay(k){delete S.man[k];delete S.ov[k];delete S.days[k];S.plan[k]=genDay(k);}
function fzOf(k){var p=S.plan[k];return p&&p.auto?(+p.fzKcal||0):0;}
function isAuto(k){var p=S.plan[k];return !!(p&&p.auto&&!S.man[k]);}

/* ---- Instantáneas del día ---- */
function snap(){return JSON.parse(JSON.stringify({tot:S.tot,m:S.m,kjP:S.kjP,kjR:S.kjR,susp:S.susp,when:S.when,dP:S.dP,dH:S.dH,lock:S.lock,hec:S.hec}));}
function applySnap(sn){sn=JSON.parse(JSON.stringify(sn));["tot","m","kjP","kjR","susp","when","dP","dH"].forEach(function(k){S[k]=sn[k];});S.lock=sn.lock||lockDef(sn.when);S.hec=sn.hec||{};}
function planToSnap(d){
  var m={},c=d.comidas||{},t={ch:0,p:0,g:0};
  MEALS.forEach(function(x){var s=c[x.id],on=x.opt?(s&&s.on!==0?1:0):1;s=s||{};m[x.id]={ch:+s.ch||0,p:+s.p||0,g:+s.g||0,on:on};if(on){t.ch+=m[x.id].ch;t.p+=m[x.id].p;t.g+=m[x.id].g;}});
  var w=d.momento==="t"?"t":"m";
  return {tot:d.totales?{ch:+d.totales.ch||0,p:+d.totales.p||0,g:+d.totales.g||0}:t,m:m,kjP:+d.kjPrev||0,kjR:"",susp:0,when:w,dP:+d.deficit||0,dH:"",lock:lockDef(w),hec:{}};
}
/* instantánea completa del día: pauta + lo que el usuario ha tocado (kJ reales, déficit de hoy, suspendido, momento, candados, comidas tomadas) */
function fullSnap(k){
  var p=S.plan[k],e=S.days[k];
  if(S.man[k]||!p||!p.auto){return e&&e.m?e:(p?planToSnap(p):(e||null));}
  var b=planToSnap(p);
  if(e){
    if(e.kjR!=null)b.kjR=e.kjR;if(e.dH!=null)b.dH=e.dH;if(e.susp)b.susp=1;
    if(e.when){b.when=e.when;b.lock=lockDef(e.when);}
    if(e.lock)b.lock=e.lock;
    if(e.hec)b.hec=e.hec;
  }
  return b;
}
function enterDay(k){ensureDay(k);var sn=fullSnap(k);if(sn)applySnap(sn);S.date=k;}
function loadPlan(o){
  if(!o||!Array.isArray(o.dias)||!o.dias.length)throw new Error("formato no válido (falta la lista dias)");
  var plan={};
  o.dias.forEach(function(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha||""))throw new Error("fecha no válida: "+d.fecha);plan[d.fecha]=d;});
  Object.keys(plan).forEach(function(k){S.plan[k]=plan[k];delete S.days[k];delete S.man[k];delete S.ov[k];});
  if(o.peso)S.peso=+o.peso;if(o.base)S.base=+o.base;if(o.objetivoSemanalPct)S.wk=+o.objetivoSemanalPct;
  var td=iso(new Date()),ks=Object.keys(plan).sort();
  enterDay(plan[td]?td:ks[0]);setInputs();calc();
}
var DN=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"],TT=["Come para rendir.","Cada gramo con sentido.","Ajusta sin miedo.","Combustible para la salida.","Recupera como entrenas.","Hoy se llena el depósito.","Come, descansa, repite."];
var LASTDAYS="";
function renderDays(){
  var p0=S.date.split("-"),d0=new Date(+p0[0],+p0[1]-1,+p0[2]),off=(d0.getDay()+6)%7,i,h="";
  $("dd").textContent=d0.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
  var hr=new Date().getHours();$("pt").textContent=(hr<6?"Buenas noches":hr<13?"Buenos días":hr<21?"Buenas tardes":"Buenas noches")+", Alfredo.";
  $("ps").textContent=TT[(d0.getDay()+6)%7];
  for(i=0;i<7;i++){
    var dt=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+i),k=iso(dt),sn=S.plan[k]?fullSnap(k):null;
    h+='<button type="button" class="dc'+(k===S.date?" on":"")+'" data-k="'+k+'"><span>'+DN[i]+"</span><b>"+dt.getDate()+"</b><small>"+(sn?(sn.kjP?fmt(sn.kjP):"Desc."):"—")+"</small></button>";
  }
  if(h!==LASTDAYS){$("days").innerHTML=h;LASTDAYS=h;} /* sin rehacer los botones si no cambian: así un toque justo tras editar un campo no se pierde */
}
function num(v){var x=parseFloat(String(v).replace(",","."));return isNaN(x)?0:x;}
function blank(i){return $(i).value.trim()==="";}
function fmt(x){return Math.round(x).toLocaleString("es-ES");}
function dfmt(d){var r=Math.round(d);return r===0?"·":(r>0?"+":"−")+Math.abs(r);}
function cls(d){var r=Math.round(d);return r>0?"up":r<0?"dn":"";}
function kc(m){return m.ch*4+m.p*4+m.g*9;}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

MEALS.forEach(function(m){
  var d=document.createElement("div");d.className="mr";
  d.innerHTML='<label class="nm">'+(m.opt?'<input type="checkbox" id="on_'+m.id+'">':"")+"<span>"+m.n+"</span></label>"+
  ["ch","p","g"].map(function(k){return '<input type="text" inputmode="decimal" id="'+m.id+"_"+k+'" aria-label="'+m.n+" "+k+'">';}).join("")+
  (m.id==="int"?'<span class="fix">·</span>':'<button type="button" class="lk" id="lk_'+m.id+'" aria-label="Estado de '+m.n+'"></button>');
  $("meals").appendChild(d);
});
M4.forEach(function(id){
  var nm=MEALS.filter(function(m){return m.id===id;})[0].n,d=document.createElement("label");
  d.innerHTML=nm+'<input type="text" id="h_'+id+'" inputmode="numeric" placeholder="HH:MM" aria-label="Hora de '+nm.toLowerCase()+'">';
  $("hM").appendChild(d);
});

/* no se pisa el campo que se está escribiendo */
function setV(id,v){var e=$(id);if(e&&root.activeElement!==e)e.value=v;}
function setInputs(){
  setV("tch",S.tot.ch);setV("tp",S.tot.p);setV("tg",S.tot.g);setV("peso",S.peso);
  MEALS.forEach(function(m){var s=S.m[m.id];setV(m.id+"_ch",s.ch);setV(m.id+"_p",s.p);setV(m.id+"_g",s.g);if(m.opt)$("on_"+m.id).checked=!!s.on;});
  setV("kjP",S.kjP);setV("kjR",S.kjR);setV("dP",S.dP);setV("dH",S.dH);$("pctUp").value=S.pctUp;$("pctDn").value=S.pctDn;$("rnd").checked=!!S.rnd;
  setV("base",S.base);setV("wk",S.wk);setV("date",S.date);
}
/* full: lee también totales, comidas, kJ previstos y déficit planificado (días manuales o de archivo). En los automáticos esos datos los fija el motor. */
function readInputs(full){
  if(full===undefined)full=!isAuto(S.date);
  if(full){
    S.tot={ch:num($("tch").value),p:num($("tp").value),g:num($("tg").value)};
    MEALS.forEach(function(m){var s=S.m[m.id];s.ch=num($(m.id+"_ch").value);s.p=num($(m.id+"_p").value);s.g=num($(m.id+"_g").value);if(m.opt)s.on=$("on_"+m.id).checked?1:0;});
    S.kjP=num($("kjP").value);S.dP=num($("dP").value);
  }
  S.peso=num($("peso").value)||68.5;
  S.kjR=$("kjR").value;S.dH=$("dH").value;S.pctUp=num($("pctUp").value);S.pctDn=num($("pctDn").value);S.rnd=$("rnd").checked?1:0;
  S.base=num($("base").value);S.wk=num($("wk").value);
}

/* ---- Reparto de un ajuste (±g) entre las comidas abiertas según su papel ----
   Subir: parte (repoPost %) a la comida posterior y el resto, proporcional, a las demás; lo que no quepa vuelve a la posterior.
   Bajar: primero las comidas lejanas, luego la previa y, solo si hace falta, la posterior. Cada comida respeta sus límites [lo, hi]. */
function room(it,up){return up?Math.max(0,it.hi-it.v):Math.max(0,it.v-it.lo);}
function spread(a,amt,up){
  var rem=amt,q;
  for(q=0;q<12&&rem>0.01;q++){
    var z=a.filter(function(it){return room(it,up)>0.01;});if(!z.length)break;
    var w=z.map(function(it){return up?it.v+5:Math.max(it.v,0.01);}),sw=w.reduce(function(s,x){return s+x;},0),used=0;
    z.forEach(function(it,i){var d=Math.min(room(it,up),rem*w[i]/sw);it.v+=up?d:-d;used+=d;});
    rem-=used;
  }
  return rem;
}
function moveD(items,D,ps){
  if(Math.abs(D)<0.01)return 0;
  var up=D>0,rem=Math.abs(D),po=items.filter(function(i){return i.role==="post";}),pr=items.filter(function(i){return i.role==="pre";}),
  lj=items.filter(function(i){return i.role!=="post"&&i.role!=="pre";}),ot=items.filter(function(i){return i.role!=="post";});
  if(up){
    if(ps>0&&po.length){var gv=rem*ps,lf=spread(po,gv,true);rem=rem-gv+lf;}
    rem=spread(ot,rem,true);rem=spread(po,rem,true);
  }else{rem=spread(lj,rem,false);rem=spread(pr,rem,false);rem=spread(po,rem,false);}
  var ap=Math.abs(D)-rem;
  return up?ap:-ap;
}

var HL={t:0,d:0},LAST="",LIVE=null,ST={};
function nameOf(t){var n=String(t).split(/\s*(?:[·•|,(]|\s[-–—]\s|\d{1,2}:\d{2}|\d[\d.,]*\s*kJ|\d+\s*h\b|\d+\s*min)/i)[0].trim();return n||String(t);}
function durOf(c,t){
  if(c){var v=c.duracion!=null?c.duracion:c.duracionMin!=null?c.duracionMin:c.minutos;if(v!=null&&v!=="")return v;}
  var segs=String(t).split(/[,·|]/),k,sm;
  for(k=0;k<segs.length;k++){sm=segs[k].trim().match(/^(\d+)\s*h(?:\s*(\d{1,2})\s*(?:min|['′’])?)?$|^(\d+)\s*(?:min|['′’])$/i);if(sm)return sm[3]?+sm[3]:(+sm[1])*60+(+(sm[2]||0));}
  var m=String(t).match(/(\d+)\s*h(?:\s*(\d{1,2})(?![\d:])(?:\s*min)?)?\b/i);if(m)return(+m[1])*60+(+(m[2]||0));
  m=String(t).match(/(\d+)\s*min/i);return m?+m[1]:null;
}
function durTxt(v){if(v==null||v==="")return "—";if(typeof v==="number"||/^\d+$/.test(String(v))){var m=+v,hh=Math.floor(m/60),mm=m%60;return ((hh?hh+" h":"")+(hh&&mm?" ":"")+(mm?mm+" min":""))||"—";}return String(v);}
function ringBig(val){var C=(2*Math.PI*66).toFixed(1);
  return '<svg viewBox="0 0 160 160" role="img" aria-label="Kcal del plan"><circle cx="80" cy="80" r="66" fill="none" stroke-width="22" style="stroke:var(--line)"/><circle cx="80" cy="80" r="66" fill="none" stroke-width="22" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 80 80)" style="stroke:#ff9b6a"/><text x="80" y="88" text-anchor="middle" style="fill:var(--ink);font-size:34px;font-weight:700;letter-spacing:-.04em;font-family:var(--mono)">'+val+'</text><text x="80" y="108" text-anchor="middle" style="fill:var(--mut);font-size:11px;font-family:inherit">kcal</text></svg>';
}
function ring3(col,lab,val){var C=(2*Math.PI*39).toFixed(1);
  return '<svg viewBox="0 0 100 100" role="img" aria-label="'+lab+'"><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" style="stroke:var(--line)"/><circle cx="50" cy="50" r="39" fill="none" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+C+' '+C+'" transform="rotate(-90 50 50)" style="stroke:'+col+'"/><text x="50" y="51" text-anchor="middle" style="fill:var(--ink);font-size:18px;font-weight:700;letter-spacing:-.04em;font-family:var(--mono)">'+val+'</text><text x="50" y="64" text-anchor="middle" style="fill:var(--mut);font-size:9px;font-family:inherit">g</text></svg>';
}
function hero1(planK){
  var kg=S.peso||68.5,cu=S.plan[S.date],tx=cu&&cu.entreno?cu.entreno:(S.kjP?"Entreno previsto":"Descanso"),
  gas=S.base+S.kjP+fzOf(S.date),pc=gas>0?S.dP/gas*100:0;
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
  LIVE={dP:S.dP,dH:dH,g:S.base+kjR+fzOf(S.date),k:ink==null?null:Math.round(ink)};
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
  ring(pr);$("wsum").innerHTML=gK>0?'<div class="wsum">Déficit real (gasto − ingesta): <b>'+fmt(dR)+' kcal</b> ('+pr.toFixed(1).replace(".",",")+' % del gasto, objetivo '+S.wk+' %)<br>Planificado (días con ingesta): '+fmt(sPk)+' kcal · diferencia con el plan: '+dfmt(dR-sPk)+' kcal<br>Margen hasta el objetivo: <b class="'+(S.wk/100*gK-dR<0?"dn":"up")+'">'+dfmt(S.wk/100*gK-dR)+' kcal</b><br>Ingesta real: <b>'+fmt(sK)+' kcal</b></div>':'<div class="wsum">Sin ingesta real registrada esta semana: el déficit real es gasto − ingesta.</div>';
}

/* ---- Cálculo del día (reajuste) ---- */
function persistDay(){
  var k=S.date,p=S.plan[k];
  if(p&&p.auto&&!S.man[k]){
    var o={};
    if(String(S.kjR).trim()!=="")o.kjR=S.kjR;
    if(String(S.dH).trim()!=="")o.dH=S.dH;
    if(S.susp)o.susp=1;
    if(S.when!==p.momento)o.when=S.when;
    if(JSON.stringify(S.lock)!==JSON.stringify(lockDef(S.when)))o.lock=S.lock;
    if(S.hec&&Object.keys(S.hec).length)o.hec=S.hec;
    if(Object.keys(o).length)S.days[k]=o;else delete S.days[k];
  }else S.days[k]=snap();
}
function weekCheck(){
  var p=S.date.split("-"),d0=new Date(+p[0],+p[1]-1,+p[2]),off=(d0.getDay()+6)%7,sd=0,sg=0,n=0,au=0,i;
  for(i=0;i<7;i++){var k=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+i)),pl=S.plan[k];if(!pl)continue;var sn=fullSnap(k);if(!sn)continue;
    sd+=sn.dP;sg+=S.base+sn.kjP+fzOf(k);n++;if(pl.auto)au++;}
  if(n<2||!au||sg<=0)return "";
  var pc=sd/sg*100;
  return '<div class="'+(pc>S.wk*1.1?"alert":"note")+'">Déficit planificado de la semana ('+n+' días con pauta): '+fmt(sd)+' kcal = '+pc.toFixed(1).replace(".",",")+' % del gasto previsto · objetivo '+S.wk+' %.'+(pc>S.wk*1.1?" Supera el objetivo: revisa los déficits por tipo de día en Ajustes.":"")+"</div>";
}
function renderHr(p,man){
  var hb=$("hrBox");
  if(!p||!p.auto){hb.hidden=true;return;}
  hb.hidden=false;
  var e=p.eng||{},ov=S.ov[S.date]||{},has=!!e.hs,mn=MEALS.slice(0,4);
  $("hS").disabled=man||!has;setV("hS",e.hs||"");
  var sr={cal:"Hora de la sesión en Intervals.",def:"La sesión no trae hora en Intervals: se usa la hora por defecto.",ov:"Hora editada a mano."};
  $("hSrc").textContent=has?(sr[e.src]||""):(e.bk===undefined&&(e.min||0)>0?"Pauta anterior a la v111: pulsa «Regenerar día» para añadir el horario.":e.fz?"La sesión de fuerza no trae hora: sin reparto por hora.":"Día sin entreno: horas habituales.");
  M4.forEach(function(id){var c=p.comidas&&p.comidas[id],el=$("h_"+id);el.disabled=man;setV("h_"+id,(c&&c.hora)||"");el.className=(ov.hm&&ov.hm[id])?"ed":"";});
  var rl=[],S0=hm2m(e.hs),E1=hm2m(e.he);
  if(has&&E1!=null&&E1<S0)E1+=1440;
  mn.forEach(function(m){var c=p.comidas&&p.comidas[m.id],t=c&&hm2m(c.hora);if(!c||!c.rol||c.rol==="lej"||t==null)return;
    if(c.rol==="pre")rl.push("Previa: "+m.n+" "+c.hora+" ("+(S0-t)+" min antes)");
    else{var d2=t-E1;if(d2<0)d2+=1440;rl.push("Posterior: "+m.n+" "+c.hora+" ("+d2+" min después)");}});
  $("rolInfo").innerHTML=rl.length?'<div class="note">'+rl.map(esc).join(" · ")+(has?" · Entreno "+esc(e.hs)+"–"+esc(e.he):"")+"</div>":"";
}
function renderAuto(){
  var k=S.date,p=S.plan[k],A=$("autoInfo"),R=$("intraRow"),W=$("autoWarn"),h="",w=[],man=!!S.man[k],al=function(t){return '<div class="alert">'+t+"</div>";};
  R.hidden=false;
  renderHr(p,man);
  if(!p||!p.auto){
    A.innerHTML='<p class="hint" style="margin-top:0">'+(p?"Pauta cargada desde un archivo: no se regenera sola.":"Día sin pauta automática (editado a mano).")+" Con «Generar automática» la crea la web con los parámetros de Ajustes.</p>";
    $("intraG").disabled=true;setV("intraG","");$("intraG").placeholder="0";$("intraBox").innerHTML="";$("regen").textContent="Generar automática";
    W.innerHTML=weekCheck();return;
  }
  var e=p.eng||{},ov=S.ov[k]||{};
  if(e.fin)w.push(e.fin.indexOf("mantenimiento")===0?"Sin déficit: "+e.fin+".":"Déficit terminado: "+e.fin+".");
  if(e.et&&e.et.est&&!man&&e.et.src!=="real")w.push("Prueba de "+hTx(e.et.h)+" ("+(SRT[e.et.src]||"duración estimada")+"): "+fmt(p.kjPrev)+" kJ estimados"+(e.et.car?" con IF "+gi(e.et.car.f):"")+". Al terminar mandan los reales.");
  etActivos().forEach(function(x){var n=difD(iso(new Date()),x.c.ini);if(n<0||n>+P("etAviso")||k<iso(new Date()))return;
    var m=Object.keys(x.b.inf||{}).filter(function(d){var q=x.b.inf[d].src;return (q==="estimada"||q==="falta")&&x.c.h[d]==null;}).length;
    if(m)w.push(x.b.nombre+" ("+dlab(x.c.ini)+"): "+(x.b.n>1?m+(m===1?" etapa":" etapas")+" sin duración escrita. ":"sin duración escrita. ")+"Ponla en su ficha para afinar los kJ.");});
  var finN=w.splice(0);
  h='<div class="chips l"><span class="chip lime">'+(TL[e.tipo]||"Día")+"</span>"+(e.vis?'<span class="chip">Víspera de fondo / doble sesión</span>':"")+'<span class="chip">'+(e.et&&Math.abs(p.deficit)<20?"Cubre el gasto":e.et&&p.deficit<=-20?"Superávit "+fmt(-p.deficit)+" kcal":"Déficit "+fmt(p.deficit)+" kcal")+"</span>"+(e.et?'<span class="chip">'+(e.et.stage?"Prueba":"Cerca de una prueba")+" "+(e.et.pr||"")+"</span>":"")+(e.in&&!e.in.man&&e.in.g>0?'<span class="chip">Intra '+e.in.g+" g · "+e.in.chh+" g/h</span>":"")+(e.ce&&e.ce.gk>0?'<span class="chip">Cena +'+gk(e.ce.gk)+" g/kg CH</span>":"")+'<span class="chip">CH '+gk(e.chk||0)+" g/kg ±"+gk(+P("chMarg"))+"</span>"+(e.fz?'<span class="chip">Fuerza</span>':"")+((ov.kj!=null||ov.def!=null)?'<span class="chip">kJ o déficit editados</span>':"")+(man?'<span class="chip">Editada a mano</span>':"")+"</div>";
  h+='<p class="hint" style="margin-top:0">'+(man?"Editada a mano: el motor no la toca. «Volver a automático» la regenera con los parámetros actuales.":"La genera la web con los parámetros de Ajustes y la rehace sola si cambian el calendario o los parámetros. Si tocas totales o comidas pasa a manual; kJ previstos, déficit planificado, intra y horas se pueden editar sin perder el modo automático.")+"</p>";
  A.innerHTML=h;
  $("intraBox").innerHTML=intraNotes(p,man);
  $("intraG").disabled=man;setV("intraG",ov.intra!=null?ov.intra:"");
  $("intraG").placeholder=man?"0":(e.in&&!e.in.man&&e.in.g>0?e.in.g+" (auto)":(P("intraOn")==="0"?"0":"0 (auto)"));
  $("regen").textContent=man?"Volver a automático":"Regenerar día";
  if(!man)w=finN.map(esc).concat((e.w||[]));
  else{
    w=(e.w||[]).filter(function(x){return x.indexOf("Salida de")!==0;});
    if((e.min||0)>=+P("intraAvisoMin")&&!(S.m.int.on&&S.m.int.ch>0))w.push("Salida de "+durTx(e.min)+" sin CH de intraentreno: actívalo en Intraentreno (tabla 6.1).");
  }
  W.innerHTML=w.map(al).join("")+weekCheck();
}
/* explicación del intra y de la cena (día automático) */
function nxTxt(d,lab){return d.plan?lab+": "+(TL[d.tipo]||"")+" · "+fmt(d.kj)+" kJ":lab+": sin sesión planificada";}
function intraNotes(p,man){
  var e=p.eng||{},I=e.in,o="";
  if(man)return "";
  if(I&&I.man)o+='<div class="note">Intra indicado a mano: '+I.g+' g. Vacía el campo «Intra» para volver al automático.</div>';
  else if(P("intraOn")==="0")o+='<div class="note">Intra automático desactivado (Ajustes › Motor avanzado): se indica a mano en «Intra».</div>';
  else if(I&&Array.isArray(I.ss))I.ss.forEach(function(q){
    if(q.tr==="0"){o+='<div class="note">'+esc(q.n)+" · "+durTx(q.min)+": sin aporte de CH en el intra (tabla 6.1).</div>";return;}
    o+='<div class="note"><b>Intra '+q.g+" g</b> · "+q.chh+" g/h × "+durTx(q.min)+" ("+TRN[q.tr]+(q.i&&q.tr!=="c"?", intensa":"")+"). Base "+q.base+" g/h, escalón "+I.esc+" g/h."+
      (q.why&&q.why.length?" "+q.why.map(esc).join(" · ")+".":"")+(q.note&&q.note.length?" "+q.note.map(function(t){return esc(t.charAt(0).toUpperCase()+t.slice(1));}).join(". ")+".":"")+"</div>";
  });
  var sk=p.comidas&&p.comidas.sna;
  if(sk&&sk.on)o+='<div class="note"><b>Snack al acabar</b> · '+sk.ch+" g de CH, "+sk.p+" g de proteína y "+sk.g+" g de grasa. Sale de las comidas de después: el total del día no cambia.</div>";
  if(calOk()&&e.d1&&e.d2){
    var ce=e.ce||{};
    o+='<div class="note">'+esc(nxTxt(e.d1,"Mañana"))+" · "+esc(nxTxt(e.d2,"pasado mañana"))+". "+
      (ce.gk>0?"Cena con +"+gk(ce.gk)+" g/kg de CH ("+ce.g+" g)"+(ce.src==="d2"?" por pasado mañana, con un peso del "+Math.round(+P("cenaD2"))+" %":ce.it?" porque mañana es intensa":"")+".":(e.d1.plan||e.d2.plan?"Cena sin CH extra.":"Cena neutra."))+"</div>";
  }
  return o;
}
/* ---- Digestión por sesión y escalón de CH/h ---- */
var LASTDIG="",WELL=false,DGL=["0 · Ninguna","1 · Leves","2 · Moderadas","3 · Fuertes"];
function digDay(k){var A=S.dig[k]||[],d=null,pp=0,u=null;A.forEach(function(a){if(!a)return;if(a.d!=null&&(d==null||a.d>d))d=a.d;if(a.p)pp=1;if(!u&&a.u)u=a.u;});return {d:d,p:pp,u:u,n:A.length};}
/* v186: actividades de bici realizadas del día (todas, en el orden del calendario) y las que traen duración válida */
function actAll(k){try{var U=window.UP&&UP.cal;return ((U&&U.act)||[]).filter(function(a){return a&&a.d===k&&String(a.ty||"bici").toLowerCase()==="bici";});}catch(e){return [];}}
function durOk(a){return a.s!=null&&a.s!==""&&isFinite(+a.s)&&+a.s>0;}
function actBici(k){return actAll(k).filter(durOk);}
/* filas de digestión: una por salida realizada (misma numeración que Inicio), haya plan y potencia o no; sin actividad, las planificadas */
function digSes(k){
  var A=actAll(k),ss;
  if(A.length){
    ss=A.filter(durOk).concat(A.filter(function(a){return !durOk(a);})).map(function(a){return {n:a.n||"",s:durOk(a)?+a.s:0,h:null,real:1};});
  }else ss=dayLoad(k).ss.filter(function(x){return x.s>0;});
  var D=S.dig[k]||[];
  for(var i=D.length-1;i>=ss.length;i--){var q=D[i];if(q&&(q.d!=null||q.p||q.u)){while(ss.length<=i)ss.push({n:"Sesión "+(ss.length+1),s:0,h:null});break;}}
  return ss;
}
function renderDig(){
  var k=S.date,td=iso(new Date()),box=$("digBox"),ss=k>td?[]:digSes(k);
  if(!ss.length){box.hidden=true;return;}
  box.hidden=false;
  var A=S.dig[k]||[],h="",p=S.plan[k],pre="";
  if(p&&p.comidas)M4.forEach(function(id){var c=p.comidas[id];if(c&&c.rol==="pre"&&c.hora)pre=c.hora;});
  ss.forEach(function(x,i){
    h+='<div class="dgr"><div class="t">'+esc(x.n||"Bici")+"<small>"+(x.s>0?durTx(Math.round(x.s/60)):"sin duración")+(x.real?" · realizada":"")+(x.h?" · salida "+x.h:"")+'</small></div><div class="g3">'+
     '<label>Digestión<select id="dg'+i+'" aria-label="Digestión de la sesión '+(i+1)+'"><option value="">Sin nota</option>'+DGL.map(function(t,j){return '<option value="'+j+'">'+t+"</option>";}).join("")+"</select></label>"+
     '<label>Última comida<input type="text" id="du'+i+'" inputmode="numeric" placeholder="HH:MM" aria-label="Hora de la última comida antes de la sesión '+(i+1)+'"></label>'+
     '<label class="chk"><input type="checkbox" id="dp'+i+'">Paré o reduje la ingesta por molestias</label></div></div>';
  });
  if(h!==LASTDIG){$("digRows").innerHTML=h;LASTDIG=h;}
  ss.forEach(function(x,i){
    var a=A[i]||{},sl=$("dg"+i),c=$("dp"+i);
    if(sl&&root.activeElement!==sl)sl.value=a.d==null?"":String(a.d);
    setV("du"+i,a.u||"");$("du"+i).placeholder=pre||"HH:MM";
    if(c)c.checked=!!a.p;
  });
}
function applyDig(id){
  var m=id.match(/^d([gpu])(\d+)$/),e=$(id);if(!m||!e)return;
  var i=+m[2],k=S.date,A=S.dig[k]||(S.dig[k]=[]);
  while(A.length<=i)A.push({});
  var a=A[i]||(A[i]={});
  if(m[1]==="g"){a.d=e.value===""?null:Math.max(0,Math.min(3,+e.value));}
  else if(m[1]==="p"){a.p=e.checked?1:0;}
  else{var raw=e.value.trim(),v=normHM(raw);if(raw==="")delete a.u;else if(v)a.u=v;}
  A.forEach(function(q,j){if(q&&q.d==null&&!q.p&&!q.u)A[j]={};});
  if(A.every(function(q){return !q||(q.d==null&&!q.p&&!q.u);}))delete S.dig[k];
}
/* ---- v186: qué salidas valen ---- */
/* fecha del último cambio del escalón (la guardada o la del registro de parámetros, la más reciente) */
function escFecha(){
  var f=(S.prog&&S.prog.escF)||"",i;
  for(i=0;i<S.parLog.length;i++){var x=S.parLog[i];if(x.k==="esc"&&x.f>f)f=x.f;}
  return f||null;
}
/* escalón con el que se calculó la pauta guardada del día (null: sin pauta automática o intra a mano) */
function pautaEsc(k){var p=S.plan[k],I=p&&p.eng&&p.eng.in;return I&&!I.man&&I.esc!=null?I.esc:null;}
/* ¿la salida del día k se hizo con el escalón vigente? El mismo día del cambio: solo si no estaba ya cargada al cambiar y la pauta usa el nuevo */
function escOk(k){
  var f=escFecha(),pr=S.prog;
  if(!f||k>f)return true;
  if(k<f)return false;
  return !(pr.escAF===k&&pr.escAct>0)&&pautaEsc(k)===+P("esc");
}
/* intra registrado en Comidas, lo incluyera o no el plan. null = sin dato (no es 0) */
function intraReg(L,k){
  var it=L&&L[k]&&L[k].int;
  if(!Array.isArray(it)||!it.length)return null;
  return it.reduce(function(s,x){return s+(+x.ch||0)*(x.m==="u"?(+x.q||0):(+x.q||0)/100);},0);
}
function huboPlan(k){
  try{var U=window.UP&&UP.cal;if(!U)return false;
    return (U.ev||[]).some(function(x){return x&&x.d===k&&x.ty==="bici";})||(U.plan||[]).some(function(x){return x&&x.d===k&&!/fuerza|gimnasio/i.test(x.n||"");});}
  catch(e){return false;}
}
/* CH/h que pedía el plan; null = no había plan de intra para esa salida. hr = horas reales */
function planChh(k,hr){
  var p=S.plan[k];if(!p)return null;
  var c=p.comidas&&p.comidas.int,e=p.eng||{},hp=e.min>0?e.min/60:hr,I=e.in,o=S.ov[k];
  if(S.man[k]){var sn=S.days[k],m=sn&&sn.m&&sn.m.int;if(m)return (m.on?(+m.ch||0):0)/hp;return c&&c.on!==0?(+c.ch||0)/hp:0;}
  if(!p.auto)return c&&c.on!==0?(+c.ch||0)/hr:0;
  if(I&&I.man)return (+I.g||0)/hp;
  if(o&&o.intra!=null)return (+o.intra||0)/hp;
  if(!huboPlan(k))return null; /* la pauta salió de la propia actividad: no es un plan previo */
  if(!I||!(I.g>0))return 0;
  var best=null;(I.ss||[]).forEach(function(q){if(q.g>0&&(!best||q.min>best.min))best=q;});
  return best?best.chh:I.chh;
}
var STT={ok:"Cumple",fail:"Falla",neu:"Neutra",pend:"Pendiente",ne:"No evaluable",no:"No cuenta",ant:"No cuenta"};
function fl1(x){return String(Math.floor(x*10+1e-6)/10).replace(".",",");} /* sin redondear hacia arriba: 53,96 no se lee como 54 */
/* una fila por día con salida relevante para el escalón; null si no interesa */
function dayEval(k,CLg){
  var all=actAll(k);if(!all.length)return null;
  var val=all.filter(durOk),d2=+P("iD2"),ec=+P("esc"),min=ec*(+P("progCons")||90)/100,p=S.plan[k],I=p&&p.eng&&p.eng.in,
  planL=hasEscSes(I),tot=val.reduce(function(s,a){return s+(+a.s);},0),
  R={k:k,n:all.length,s:tot,chh:null,min:min,g:I&&I.g!=null?I.g:null,st:"",why:[],ok:false};
  var end=function(st,why){if(st==="ok"&&etFrena(k)){st="neu";why="cerca de una prueba A o por etapas: no suma para subir";}R.st=st;R.ok=st==="ok";if(why)R.why=[].concat(why);return R;};
  if(all.length>1)return (tot/60>d2||planL||val.length<all.length)?end("ne","dos o más salidas de bici ese día: el intra se guarda por día y no se puede asignar a una"):null;
  if(!val.length)return end("no","actividad sin duración válida");
  if(!(tot/60>d2))return planL?end("no","planificada larga, pero hecha en "+durTx(Math.floor(tot/60))+" (hace falta más de "+durTx(d2)+")"):null;
  var hr=tot/3600,ci=intraReg(CLg,k),dd=digDay(k),dmax=+P("progDig"),chh=ci==null?null:ci/hr;
  R.chh=chh;
  if(!escOk(k))return end("ant",k===(S.prog&&S.prog.lastReg)?"su digestión bajó el escalón":k===escFecha()?"mismo día del último cambio y hecha con el escalón anterior (o sin pauta que lo confirme)":"anterior al último cambio del escalón");
  var mal=[],falta=[],bajo=chh!=null&&chh<min-1e-6,pl=bajo?planChh(k,hr):null;
  if(dd.d!=null&&dd.d>dmax)mal.push("digestión "+dd.d);
  if(dd.p)mal.push("paró o redujo la ingesta");
  if(bajo&&pl!=null&&pl>=min-1e-6)mal.push("el plan pedía "+fl1(pl)+" g/h y no se llegó al mínimo");
  if(mal.length)return end("fail",mal);
  if(bajo)return end("neu",pl==null?"no había plan de intra y se tomó menos del mínimo":"el plan pedía "+fl1(pl)+" g/h, menos del mínimo, y se tomó menos");
  if(chh==null)falta.push("falta el intra en Comidas");
  if(dd.d==null)falta.push("falta la nota de digestión");
  if(falta.length)return end("pend",falta);
  if(!(tot/60>durSubir(ec)))return end("neu","cumple, pero desde "+(+P("progLargoDesde"))+" g/h solo suman las salidas de más de "+durTx(durSubir(ec)));
  return end("ok","digestión "+dd.d+" sin parar la ingesta");
}
/* días con actividad de bici hasta hoy, del más reciente al más antiguo */
function diasBici(){
  var td=iso(new Date()),o={};
  try{((window.UP&&UP.cal&&UP.cal.act)||[]).forEach(function(a){if(a&&a.d&&a.d<=td)o[a.d]=1;});}catch(e){}
  return Object.keys(o).sort().reverse();
}
/* Escalón: la web baja sola un escalón tras una digestión ≥ regDig (sesión larga de la pauta o salida real de más de iD2),
   hecha con el escalón vigente y una sola vez por salida; la subida la propone y la confirma la persona. */
function digMala(k,rd){
  var p=S.plan[k],I=p&&p.eng&&p.eng.in,dd=digDay(k),ec=+P("esc"),d2=+P("iD2");
  if(hasEscSes(I)&&I.esc>=ec&&dd.d!=null&&dd.d>=rd)return dd.d;
  var A=actAll(k),V=A.filter(durOk),D=S.dig[k]||[],r=null;
  V.forEach(function(a,i){
    if(!(a.s/60>d2))return;
    var d=A.length>1?(D[i]&&D[i].d!=null?D[i].d:null):dd.d;
    if(d!=null&&d>=rd&&(r==null||d>r))r=d;
  });
  return r;
}
function progCheck(){
  var td=iso(new Date()),pr=S.prog,rd=+P("regDig")||2,
  ks=Object.keys(S.dig).filter(function(k){return k<=td&&k>(pr.lastReg||"");}).sort().reverse(),i;
  for(i=0;i<ks.length;i++){
    var k=ks[i],d=digMala(k,rd),ec=+P("esc");
    if(d==null||!escOk(k))continue;
    var ne=Math.max(30,ec-(+P("escStep")||5)),hold=addDays(k,Math.round(+P("escHold")||14));
    pr.lastReg=k;if(!pr.hold||hold>pr.hold)pr.hold=hold;
    if(ne<ec){S.par.esc=ne;logPar("esc",ec,ne);
      pr.msg="Digestión "+d+" el "+dlab(k)+": el escalón baja de "+ec+" a "+ne+" g/h. No se propone subir hasta el "+dlab(pr.hold)+".";return true;}
    return false;
  }
  return false;
}
function progEval(CLg){
  var td=iso(new Date()),ec=+P("esc"),N=Math.max(1,Math.round(+P("progN")||2)),pr=S.prog||{},
  R={ec:ec,nx:Math.min(90,ec+(+P("escStep")||5)),N:N,min:ec*(+P("progCons")||90)/100,ses:[],racha:0,ok:false,hold:(pr.hold&&td<pr.hold)?pr.hold:null,state:""},
  L=CLg||comLog(),roto=false,old=0;
  diasBici().forEach(function(k){
    var q=dayEval(k,L);if(!q)return;
    if(!roto&&R.racha<N){if(q.st==="ok")R.racha++;else if(q.st==="fail")roto=true;}
    if(q.st==="ant"){if(old++<3&&R.ses.length<8)R.ses.push(q);}else if(R.ses.length<8)R.ses.push(q);
  });
  if(etFrena(td)){R.state="etapas";R.ok=false;}else if(R.hold)R.state="hold";else if(R.racha>=N){R.state="ok";R.ok=R.nx>R.ec;}else R.state=roto?"no":"falta";
  return R;
}
function renderProg(CLg){
  var b=$("progBox");if(!b)return;
  var R=progEval(CLg||comLog()),pr=S.prog||{},h="",uf=escFecha(),d2=+P("iD2");
  h+='<div class="chips l"><span class="chip lime">Escalón actual '+R.ec+' g/h</span><span class="chip">Siguiente '+R.nx+' g/h</span><span class="chip">Racha '+R.racha+" de "+R.N+"</span>"+(R.hold?'<span class="chip">Sin subir hasta el '+dlab(R.hold)+"</span>":"")+(uf?'<span class="chip">Último cambio '+dlab(uf)+"</span>":"")+"</div>";
  if(pr.msg)h+='<div class="alert">'+esc(pr.msg)+"</div>";
  h+='<p class="hint" style="margin-top:0">El escalón es el tope de CH/h de las sesiones largas (tabla 6.1). Sube '+(+P("escStep")||5)+" g/h cuando "+R.N+" salidas seguidas cumplen: realizadas de más de "+durTx(durSubir(R.ec))+", después del último cambio, con al menos "+fl1(R.min)+" g/h registrados en Comidas ("+(+P("progCons")||90)+" % del escalón), digestión 0–"+P("progDig")+" y sin parar la ingesta; además, una semana sin alertas de sueño, HRV o fatiga. Las neutras, pendientes y no evaluables ni suman ni rompen la racha. Con digestión ≥ "+(+P("regDig")||2)+" baja un escalón y reintenta a los "+Math.round(+P("escHold")||14)+" días.</p>";
  h+=R.ses.map(function(q){
    var cl=q.st==="ok"?"ok":q.st==="fail"?"no":"",ic={ok:"✓",fail:"✗",pend:"…"}[q.st]||"–",dur=q.s>0?durTx(q.s/60>d2?Math.ceil(q.s/60-1e-9):Math.floor(q.s/60)):"sin duración";
    return '<div class="cr '+cl+'"><i>'+ic+"</i><span>"+dlab(q.k)+" · "+STT[q.st]+"<small>Duración real "+dur+(q.n>1?" ("+q.n+" salidas)":"")+" · "+(q.chh!=null?fl1(q.chh)+" g/h":"CH/h sin dato")+" · mínimo "+fl1(q.min)+" g/h</small><small>"+q.why.map(esc).join(" · ")+"</small></span></div>";
  }).join("");
  if(!R.ses.length)h+='<div class="note">Todavía no hay salidas realizadas de más de '+durTx(d2)+" en el calendario cargado.</div>";
  if(R.state==="falta")h+='<div class="note">Llevas '+R.racha+" de "+R.N+" salidas que cumplen a "+R.ec+" g/h.</div>";
  else if(R.state==="etapas")h+='<div class="note">Cerca de una prueba A o por etapas: el escalón no se sube estos días. La bajada por digestión sigue activa.</div>';
  else if(R.state==="hold")h+='<div class="note">Reintento a partir del '+dlab(R.hold)+".</div>";
  else if(R.state==="no")h+='<div class="note">La última salida evaluable que cuenta no cumplió y rompe la racha ('+R.racha+" de "+R.N+"): el escalón se mantiene.</div>";
  else if(R.state==="ok"){
    h+='<div class="note">'+R.N+" salidas seguidas cumplen los criterios medibles. Falta confirmar lo que la web no puede medir.</div>"+
      '<label class="pw"><input type="checkbox" id="progWell"'+(WELL?" checked":"")+">Esta semana no ha habido alertas de sueño, HRV o fatiga</label>"+
      '<div class="btns"><button type="button" class="p" id="progUp"'+(WELL&&R.ok?"":" disabled")+">Subir el escalón a "+R.nx+" g/h</button></div>";
  }
  b.innerHTML=h;
}
/* lo registrado en Comidas para una comida: {ch,p,g} en g (misma regla que Comidas), o null si no hay nada */
/* v218: comida con parte estimada («Comida fuera»): se trata entera como estimada */
var EST={k:"",meals:{}};
function esEstimada(it){return Array.isArray(it)&&it.some(function(x){return !!(x&&x.est);});}
function regMeal(it){
  if(!Array.isArray(it)||!it.length)return null;
  var c=0,p=0,g=0;
  it.forEach(function(x){var f=x.m==="u"?(+x.q||0):(+x.q||0)/100;c+=(+x.ch||0)*f;p+=(+x.p||0)*f;g+=(+x.g||0)*f;});
  return {ch:Math.round(c),p:Math.round(p),g:Math.round(g)};
}
function calc(){
  readInputs();
  var planK=S.tot.ch*4+S.tot.p*4+S.tot.g*9,fz=fzOf(S.date);
  hero1(planK);
  var act=MEALS.filter(function(m){return !m.opt||S.m[m.id].on;}).map(function(m){var s=S.m[m.id];return {id:m.id,n:m.n,ch:s.ch,p:s.p,g:s.g,lock:m.id==="int"||!!S.lock[m.id],main:M4.indexOf(m.id)>-1};});
  var sumK=act.reduce(function(a,m){return a+kc(m);},0);
  $("ms").textContent=fmt(sumK);
  $("mismatch").innerHTML=Math.abs(sumK-planK)>15?'<div class="alert">Las comidas suman '+fmt(sumK)+' kcal y los totales '+fmt(planK)+' kcal ('+dfmt(sumK-planK)+'). El recálculo usa las comidas como base.</div>':"";

  var kjR=S.susp?0:(blank("kjR")?S.kjP:num(S.kjR));
  var dH=blank("dH")?S.dP:num(S.dH);
  /* umbral: el mayor entre % y kJ; un día protegido repone más que uno con déficit */
  var kjThr=Math.max(+P("thrKj"),+P("thrPct")/100*S.kjP),prot=S.dP<=+P("protDef"),frac=(prot?+P("repoProt"):+P("repoDef"))/100;
  var dKj=kjR-S.kjP,dDef=-(dH-S.dP),effKj=S.susp?dKj:(Math.abs(dKj)>kjThr?dKj*frac:0),dTot=dKj+dDef,eff=effKj+dDef;
  S.thr=Math.round(kjThr);
  var fk=S.base+S.kjP+fz-S.dP;
  $("fcheck").innerHTML=Math.abs(planK-fk)>100?'<div class="alert">El plan ('+fmt(planK)+' kcal) no coincide con base + kJ'+(fz?" + fuerza":"")+' − déficit = '+fmt(fk)+' kcal ('+fmt(S.base)+' + '+fmt(S.kjP)+(fz?" + "+fmt(fz):"")+' − '+fmt(S.dP)+'). Diferencia: '+dfmt(planK-fk)+' kcal.</div>':'<div class="note">El plan cuadra con base + kJ'+(fz?" + fuerza":"")+' − déficit ('+fmt(fk)+' kcal).</div>';
  $("kjR").disabled=!!S.susp;
  $("kjR").placeholder=S.susp?"0 (suspendido)":"= previstos";

  /* papeles por hora (previa / posterior) de la pauta del día y comidas tomadas */
  var pl=S.plan[S.date],RO={},BK=0,HR={};
  if(pl&&pl.comidas){M4.forEach(function(id){var c=pl.comidas[id];if(c){if(c.rol)RO[id]=c.rol;if(c.hora&&hm2m(c.hora)!=null)HR[id]=c.hora;}});BK=pl.eng&&pl.eng.bk?1:0;}
  var CLg=comLog(),dl=CLg[S.date]||{},thH=+P("hechaMin")||0;
  /* v218: el reparto va en reparte() para poder calcularlo también «como si» una comida estimada estuviera cerrada o abierta.
     force = {id:comida, done:true|false} o null. No toca la pantalla ni lo guardado. */
  var reparte=function(force){
  var adj=act.map(function(m){
    var r={id:m.id,n:m.n,ch:m.ch,p:m.p,g:m.g,lock:m.lock,o:m,removed:false,done:false,real:null,st:"free"};
    if(m.lock&&m.id!=="int")r.st="pin";
    else if(m.main||(force&&force.id===m.id)||(S.hec[m.id]===1&&!(m.id==="int"&&S.susp))){
      var rg=regMeal(dl[m.id]),hv=S.hec[m.id],dn=hv===1?true:hv===0?false:(!!rg&&(thH<=0||kc(rg)>=thH/100*kc(m)));
      if(force&&force.id===m.id)dn=force.done;
      if(dn){r.done=true;r.lock=true;r.st="done";if(rg){r.real=rg;r.ch=rg.ch;r.p=rg.p;r.g=rg.g;}}
    }
    r.est=r.done&&!!r.real&&esEstimada(dl[m.id]);
    return r;});
  /* lo que las comidas tomadas se han desviado de lo planificado lo compensan las abiertas, macro a macro */
  var dv={ch:0,p:0,g:0},dvE={ch:0,p:0,g:0},nE=0,difE=0; /* v218: de una comida estimada solo se compensa la mitad, y aparte */
  adj.forEach(function(m){if(m.est){nE++;dvE.ch+=(m.o.ch-m.real.ch)/2;dvE.p+=(m.o.p-m.real.p)/2;dvE.g+=(m.o.g-m.real.g)/2;difE+=kc(m.real)-kc(m.o);}
    else if(m.done&&m.real){dv.ch+=m.o.ch-m.real.ch;dv.p+=m.o.p-m.real.p;dv.g+=m.o.g-m.real.g;}});
  var resid=eff;
  adj.forEach(function(m){if(m.id==="int"&&S.susp){resid+=kc(m.o);m.ch=0;m.p=0;m.g=0;m.removed=true;}});
  var open=adj.filter(function(m){return !m.lock;});
  var pct=(resid>=0?S.pctUp:S.pctDn)/100;
  var chk=resid*pct,gk2=resid*(1-pct),cMin=Math.max(0,Math.min(100,+P("compMin")))/100,pst=BK?(+P("repoPost")/100):0;
  var bnd=function(key,m){
    var r=RO[m.id],lo=0,hi=Infinity;
    if(r==="post"){if(key==="ch"&&BK){lo=+P("postCHMin");hi=+P("postCHMax");}if(key==="p"){lo=+P("postPMin");hi=+P("postPMax");}}
    else if(r==="pre"&&key==="g"){lo=+P("preGMin");hi=+P("preGMax");}
    return {lo:lo,hi:hi};};
  var mk=function(key){return open.map(function(m){var b=bnd(key,m);return {v:m[key],role:RO[m.id]||"lej",lo:b.lo,hi:b.hi};});};
  var iC=mk("ch"),iG=mk("g"),iP=mk("p");
  /* reparte dC y dG (g): lo que no cabe en CH pasa a grasa y al revés. Devuelve las kcal que no caben */
  var rep=function(dC,dG){
    var lo=(dC-moveD(iC,dC,pst))*4;dG+=lo/9;
    var lo2=(dG-moveD(iG,dG,0))*9;
    return Math.abs(lo2)>1?(lo2/4-moveD(iC,lo2/4,pst))*4:0;};
  /* 1) kJ y déficit de hoy, con los límites de siempre */
  var unc=rep(chk/4,gk2/9),asum=0;
  /* 2) v178: lo comido de más o de menos en las comidas tomadas. Al recortar, ninguna baja del compMin % de lo que le tocaba; el resto se asume */
  [iC,iG,iP].forEach(function(A){A.forEach(function(it){it.lo=Math.max(it.lo,it.v*cMin);});});
  var u2=rep(dv.ch,dv.g),uncP=dv.p-moveD(iP,dv.p,0);
  if(u2<0)asum-=u2;else unc+=u2;
  if(uncP<0){asum-=uncP*4;uncP=0;}
  var rr=function(x){return S.rnd?Math.round(x/5)*5:Math.round(x);};
  var valor=function(o,v){return Math.max(0,o+rr(v-o));};
  var base=open.map(function(m,i){return {ch:valor(m.o.ch,iC[i].v),p:valor(m.o.p,iP[i].v),g:valor(m.o.g,iG[i].v)};});
  open.forEach(function(m,i){m.ch=base[i].ch;m.p=base[i].p;m.g=base[i].g;});
  /* 3) v218: la mitad de lo estimado. No recorta CH de previa ni posterior, no baja la grasa del día de FLOOR.g g/kg
        y ningún redondeo deja una comida por debajo de compMin. Sin comidas estimadas no se ejecuta nada de esto. */
  var est=null;
  if(nE){
    var why={},gSuelo=FLOOR.g*(S.peso||68.5),gDia=0;
    adj.forEach(function(m){gDia+=m.g;});
    var gMin=Math.min(gSuelo,gDia),gCabe=Math.max(0,gDia-gSuelo);
    var piso=[iC,iG,iP].map(function(A){return A.map(function(it){return it.lo;});});
    /* los CH de previa y posterior no bajan ni siquiera al convertir grasa en CH */
    iC.forEach(function(it){if(it.role==="pre"||it.role==="post"){it.lo=Math.max(it.lo,it.v);if(dvE.ch<0||dvE.g<0)why.ent=1;}});
    var lo=(dvE.ch-moveD(iC,dvE.ch,pst))*4,dG=dvE.g+lo/9,dGx=dG<0?Math.max(dG,-gCabe):dG;
    if(dG<-gCabe-0.5)why.gra=1;
    var mG=moveD(iG,dGx,0),lo2=(dG-mG)*9;
    if(Math.abs(lo2)>1)moveD(iC,lo2/4,pst);
    moveD(iP,dvE.p,0);
    var paso=S.rnd?5:1;
    [["ch",iC,0],["g",iG,1],["p",iP,2]].forEach(function(q){var k=q[0];open.forEach(function(m,i){
      var v=valor(m.o[k],q[1][i].v),min=piso[q[2]][i],b=base[i][k];
      if(v<b&&v<min-0.001){v=Math.min(b,m.o[k]+Math.ceil((min-m.o[k])/paso-1e-9)*paso);why.min=1;}
      if(q[1][i].v<b&&q[1][i].v<=min+0.001&&(k!=="ch"||!why.ent))why.min=1;
      m[k]=v;});});
    /* el redondeo tampoco puede llevar la grasa del día por debajo del suelo */
    var gNow=function(){return adj.reduce(function(a,m){return a+m.g;},0);};
    for(var n=0;n<200&&gNow()<gMin-0.001;n++){
      var c=-1,dmax=0;open.forEach(function(m,i){var d=base[i].g-m.g;if(d>dmax){dmax=d;c=i;}});
      if(c<0)break;open[c].g=Math.min(base[c].g,open[c].g+paso);why.gra=1;}
    var comp=0,cambios=[];
    open.forEach(function(m,i){var d={id:m.id,n:m.n,ch:m.ch-base[i].ch,p:m.p-base[i].p,g:m.g-base[i].g};
      comp-=d.ch*4+d.p*4+d.g*9;if(d.ch||d.p||d.g)cambios.push(d);});
    if(!open.length)why.sin=1;
    est={n:nE,dif:difE,comp:comp,asum:difE-comp,cambios:cambios,why:why,gMin:Math.round(gSuelo)};
  }
  return {adj:adj,dv:dv,open:open,resid:resid,unc:unc,uncP:uncP,asum:asum,cMin:cMin,est:est};
  };
  var R=reparte(null),adj=R.adj,dv=R.dv,open=R.open,resid=R.resid,unc=R.unc,uncP=R.uncP,asum=R.asum,cMin=R.cMin;
  ST={};adj.forEach(function(m){ST[m.id]=m.st;});
  /* v218: lo que supone cada comida estimada, esté cerrada o no (con ella y sin ella) */
  EST={k:S.date,meals:{}};
  adj.forEach(function(m){
    if((m.id==="int")||(m.lock&&!m.done)||!esEstimada(dl[m.id]))return;
    var A=reparte({id:m.id,done:true}),B=reparte({id:m.id,done:false}),x=A.adj.filter(function(y){return y.id===m.id;})[0];
    if(!A.est||!x||!x.real)return;
    var dif=kc(x.real)-kc(x.o),comp=A.est.comp-(B.est?B.est.comp:0);
    EST.meals[m.id]={done:m.done,dif:dif,comp:comp,asum:dif-comp,cambios:A.est.cambios,why:A.est.why,gMin:A.est.gMin,cMin:Math.round(A.cMin*100),plan:{ch:x.o.ch,p:x.o.p,g:x.o.g}};
  });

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
    /* el nombre empieza siempre por el de la comida: Día y Comidas lo usan para reconocer la fila */
    var sub=(HR[m.id]?HR[m.id]:"")+(RO[m.id]&&ROLT[RO[m.id]]?(HR[m.id]?" · ":"")+ROLT[RO[m.id]]:"");
    return '<div class="rr'+(m.lock?" fixed":"")+'"><span class="nm">'+m.n+(m.removed?" (suprimido)":m.done?" ✔":m.lock?" 🔒":"")+(sub&&!m.removed?" <small>"+sub+"</small>":"")+"</span>"+
    cell(m.ch,m.ch-m.o.ch)+cell(m.p,m.p-m.o.p)+cell(m.g,m.g-m.o.g)+cell(kc(m),kc(m)-kc(m.o))+"</div>";
  }).join("");
  html+='<div class="rr tot"><span class="nm">Total día</span>'+cell(fin.ch,fin.ch-plan.ch)+cell(fin.p,fin.p-plan.p)+cell(fin.g,fin.g-plan.g)+cell(fin.k,fin.k-sumK)+"</div>";
  $("res").innerHTML=html;

  var w=[],kg=S.peso,info="",pend=resid+dv.ch*4+dv.p*4+dv.g*9;
  if(!S.susp&&Math.abs(dKj)>=1){
    if(Math.abs(dKj)<=kjThr&&Math.abs(dDef)<1)info='<div class="note">Diferencia de '+dfmt(dKj)+' kJ, por debajo del umbral ('+fmt(kjThr)+' kJ): mantén el plan.</div>';
    else if(Math.abs(dKj)>kjThr)info='<div class="note">Diferencia de '+dfmt(dKj)+' kJ, sobre el umbral ('+fmt(kjThr)+' kJ): se repone el '+Math.round(frac*100)+' % ('+(prot?"día protegido":"día con déficit")+").</div>";
  }
  var dn=adj.filter(function(m){return m.done&&!m.est;});
  if(dn.length)info+='<div class="note">Comida tomada: '+dn.map(function(m){return m.n.toLowerCase()+(m.real?" (registrado "+m.real.ch+" CH · "+m.real.p+" P · "+m.real.g+" G)":" (marcada, con lo planificado)");}).join("; ")+". Queda fija y el resto compensa la diferencia"+(Math.abs(dv.ch)+Math.abs(dv.p)+Math.abs(dv.g)>=1?" ("+dfmt(dv.ch)+" CH · "+dfmt(dv.p)+" P · "+dfmt(dv.g)+" G sobre lo planificado, a repartir en las abiertas)":"")+".</div>";
  if(!open.length&&pend<-1)asum=-pend;
  if(open.length&&asum>=25)info+='<div class="note">Se asumen '+fmt(asum)+' kcal de más: al compensar, ninguna comida baja del '+Math.round(cMin*100)+' % de su plan.</div>';
  else if(!open.length&&asum>=25)info+='<div class="note">Se asumen '+fmt(asum)+' kcal de más: no quedan comidas por ajustar.</div>';
  if(!open.length&&pend>1)w.push("No hay comidas ajustables: quedan "+dfmt(pend)+" kcal sin cubrir. Desbloquea alguna comida o activa Snack.");
  if(Math.abs(unc)>1)w.push("No se pueden repartir "+dfmt(unc)+" kcal con las comidas abiertas.");
  if(open.length&&Math.abs(uncP)>0.5)w.push("No se pueden repartir "+dfmt(uncP)+" g de proteína con las comidas abiertas.");
  adj.forEach(function(m){
    if(m.lock||m.removed)return;var r=RO[m.id];
    if(r==="post"){
      if(BK&&m.ch<+P("postCHMin")-1)w.push(m.n+" (posterior al entreno): CH "+m.ch+" g, por debajo del mínimo de "+P("postCHMin")+" g; no cabe con el objetivo de hoy.");
      if(m.p<+P("postPMin")-1)w.push(m.n+" (posterior al entreno): proteína "+m.p+" g, por debajo del mínimo de "+P("postPMin")+" g.");
    }else if(r==="pre"&&m.g>+P("preGMax")+1)w.push(m.n+" (previa al entreno): grasa "+m.g+" g, por encima del máximo de "+P("preGMax")+" g.");
  });
  if(R.est)info+='<div class="note">Comida estimada: '+dfmt(R.est.dif)+" kcal sobre su plan; se compensan "+fmt(Math.abs(R.est.comp))+" y se asumen "+fmt(Math.abs(R.est.asum))+" kcal.</div>";
  if(Math.abs(fin.k-tgt-asum-(R.est?R.est.asum:0))>(S.rnd?70:25)&&!w.length)w.push("La suma final ("+fmt(fin.k)+" kcal) difiere del objetivo ("+fmt(tgt)+" kcal) por los totales del plan.");
  if(fin.p/kg<FLOOR.p)w.push("Proteína por debajo de 2,0 g/kg ("+(fin.p/kg).toFixed(1).replace(".",",")+").");
  if(fin.g/kg<FLOOR.g)w.push("Grasas por debajo de 0,8 g/kg ("+(fin.g/kg).toFixed(2).replace(".",",")+"). Considera reducir el déficit.");
  if(fin.ch/kg<FLOOR.ch)w.push("CH por debajo de 3 g/kg ("+(fin.ch/kg).toFixed(1).replace(".",",")+").");
  $("warns").innerHTML=info+w.map(function(t){return '<div class="alert">'+t+"</div>";}).join("")+
   '<p class="hint">Resultado: CH '+(fin.ch/kg).toFixed(1).replace(".",",")+" · P "+(fin.p/kg).toFixed(1).replace(".",",")+" · G "+(fin.g/kg).toFixed(1).replace(".",",")+" g/kg</p>";

  LAST="Plan recalculado ("+(S.when==="m"?"entreno por la mañana":"entreno por la tarde")+(S.susp?", suspendido":"")+")\n"+
   "kJ: "+fmt(S.kjP)+" → "+fmt(kjR)+" | Déficit: "+fmt(S.dP)+" → "+fmt(dH)+" kcal\n"+
   "Objetivo: "+fmt(tgt)+" kcal ("+dfmt(eff)+")\n"+
   adj.map(function(m){return m.n+(HR[m.id]?" "+HR[m.id]:"")+": CH "+m.ch+" / P "+m.p+" / G "+m.g+" ("+fmt(kc(m))+" kcal)"+(m.done?" [tomada]":(m.lock&&!m.removed?" [fija]":""));}).join("\n")+
   "\nTotal: CH "+fin.ch+" / P "+fin.p+" / G "+fin.g+" ("+fmt(fin.k)+" kcal)";

  MEALS.forEach(function(m){
    if(m.opt)["ch","p","g"].forEach(function(k){$(m.id+"_"+k).disabled=!S.m[m.id].on;});
    var b=$("lk_"+m.id);if(b){var st=ST[m.id]||"free";b.textContent=st==="done"?"✔":st==="pin"?"🔒":"🔓";b.className="lk"+(st!=="free"?" on":"");b.disabled=m.opt&&!S.m[m.id].on;}
  });
  $("wm").className=S.when==="m"?"on":"";$("wt").className=S.when==="t"?"on":"";
  $("susp").className="tog"+(S.susp?" on":"");
  $("susp").textContent=S.susp?"Entreno suspendido (toca para reactivar)":"Entreno suspendido";
  HL={t:tgt,d:eff};renderWeek(dH,kjR,(window.CMX&&CMX.ing)?CMX.ing(S.date):null);persistDay();renderDays();
  renderAuto();renderNotas();renderDig();renderProg(CLg);
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
}

/* ---- Edición: qué cambia el motor y qué congela el día ---- */
var MANRE=/^(tch|tp|tg|(des|com|mer|cen|int|sna)_(ch|p|g)|on_int|on_sna)$/,MAINRE=/^(peso|base|wk|pctUp|pctDn|rnd)$/;
function reloadAuto(){if(isAuto(S.date)){applySnap(fullSnap(S.date));}setInputs();}
function freeze(){var k=S.date;if(isAuto(k)){readInputs(true);S.man[k]=1;}}
function applyOv(id){
  var k=S.date,key=id==="kjP"?"kj":id==="dP"?"def":"intra",o=S.ov[k]||(S.ov[k]={}),v=$(id).value;
  if(String(v).trim()==="")delete o[key];else o[key]=Math.max(0,num(v));
  if(!Object.keys(o).length)delete S.ov[k];
  S.plan[k]=genDay(k);reloadAuto();
}
/* hora del entreno (hS) o de una comida (h_des…): se guarda como edición del día y se rehace la pauta */
function applyHr(id){
  var k=S.date,o=S.ov[k]||(S.ov[k]={}),raw=$(id).value.trim(),v=normHM(raw);
  if(id==="hS"){if(raw==="")delete o.hs;else if(v)o.hs=v;}
  else{var m=id.slice(2);if(!o.hm)o.hm={};if(raw==="")delete o.hm[m];else if(v)o.hm[m]=v;if(!Object.keys(o.hm).length)delete o.hm;}
  if(!Object.keys(o).length)delete S.ov[k];
  S.plan[k]=genDay(k);reloadAuto();
}
function afterGlobal(){
  ensureWeek();ensureDay(S.date);
  reloadAuto();calc();
}
function showHr(){
  var p=S.plan[S.date],e=p&&p.eng;if(!p||!p.auto)return;
  $("hS").value=e&&e.hs||"";M4.forEach(function(id){var c=p.comidas&&p.comidas[id];$("h_"+id).value=(c&&c.hora)||"";});
}
function onEdit(e){
  var t=e.target,id=t.id||"",ch=e.type==="change";
  if(!id||id==="date")return;
  if(t.closest&&t.closest("#s8,#s9,.ajx-own"))return;
  if(id==="finF"||(t.dataset&&PDX[t.dataset.k])||(t.getAttribute&&t.getAttribute("data-eta")))return; /* v253: los parámetros ya no están todos dentro de #parBox */ /* v113: informe de periodo e importación tienen sus propios controles */
  if(/^d[gpu]\d+$/.test(id)){if(ch){applyDig(id);if(progCheck()){syncPar();renderParLog();afterGlobal();}else calc();}return;}
  if(id==="progWell"){WELL=t.checked;renderProg();return;}
  var k=S.date,au=isAuto(k);
  if(au&&MANRE.test(id))freeze();
  else if(au&&(id==="hS"||id.indexOf("h_")===0)){if(!ch)return;applyHr(id);calc();showHr();return;}
  else if(au&&(id==="kjP"||id==="dP"||id==="intraG")){if(!ch)return;applyOv(id);calc();return;}
  if(ch&&MAINRE.test(id)){
    readInputs();
    MAINK.forEach(function(q){if(S[q]!==PREV[q]){logPar(q,PREV[q],S[q]);PREV[q]=S[q];}});
    afterGlobal();return;
  }
  calc();
}
root.addEventListener("input",onEdit);
root.addEventListener("change",onEdit);
$("progBox").addEventListener("click",function(e){
  var b=e.target.closest("#progUp");if(!b||b.disabled)return;
  var R=progEval(comLog()),td=iso(new Date());
  if(!R.ok||!WELL||!(R.nx>R.ec))return;
  S.par.esc=R.nx;logPar("esc",R.ec,R.nx);
  S.prog.hold=null;S.prog.msg="Escalón subido de "+R.ec+" a "+R.nx+" g/h el "+dlab(td)+" tras "+R.N+" salidas que cumplen los criterios.";
  WELL=false;syncPar();renderParLog();afterGlobal();
});
/* botón de cada comida: 🔓 abierta → ✔ tomada → 🔒 fijada con lo planificado → 🔓 */
$("meals").addEventListener("click",function(e){
  var b=e.target.closest(".lk");if(!b)return;
  var id=b.id.slice(3),st=ST[id]||"free";
  if(st==="pin"){S.lock[id]=0;S.hec[id]=0;}
  else if(st==="free"){S.hec[id]=1;S.lock[id]=0;}
  else{S.hec[id]=0;S.lock[id]=1;}
  calc();
});
function setWhen(w){
  var k=S.date;
  if(isAuto(k)){ /* con la pauta automática, el momento fija la hora por defecto del entreno de ese día */
    var o=S.ov[k]||(S.ov[k]={});o.hs=P(w==="m"?"hEntM":"hEntT");
    if(S.days[k])delete S.days[k].when;
    S.plan[k]=genDay(k);reloadAuto();calc();return;
  }
  S.when=w;S.lock=lockDef(w);calc();
}
$("wm").onclick=function(){setWhen("m");};
$("wt").onclick=function(){setWhen("t");};
/* v178: en un día automático, suspender rehace la pauta como día sin bici (antes recortaba el plan del entreno); reactivar la devuelve */
$("susp").onclick=function(){
  var k=S.date,on=!S.susp,etB=etInfo(k)||etInfo(addDays(k,1))||etInfo(addDays(k,-1)),etPas=etB&&etInfo(k)&&k<iso(new Date());
  readInputs();S.susp=on?1:0;
  if(isAuto(k)){
    persistDay();
    var o=S.ov[k]||(S.ov[k]={});if(on)o.susp=1;else delete o.susp;
    if(!Object.keys(o).length)delete S.ov[k];
    if(!etPas){S.plan[k]=genDay(k);reloadAuto();}
  }
  etB=etB||etInfo(k)||etInfo(addDays(k,-1));
  if(etB){ensureDay(addDays(k,-1));ensureDay(addDays(k,1));renderEt();}
  calc();
};
/* v284: «No lo hago» por tipo de sesión en un día automático. b (bici) y f (fuerza): 1 marcar, 0 quitar, undefined sin cambio. pl: lo que ha marcado el Planificador */
function noHago(k,q){
  var p=S.plan[k],td=iso(new Date());if(S.man[k]||(p&&!p.auto))return false;
  if(k===S.date)readInputs();
  var o=S.ov[k]||(S.ov[k]={});
  if(q.b!=null){
    if(q.b)o.susp=1;else delete o.susp;
    if(k===S.date){S.susp=q.b?1:0;persistDay();}
    else{var e=S.days[k]||{};if(q.b)e.susp=1;else delete e.susp;if(Object.keys(e).length)S.days[k]=e;else delete S.days[k];}
  }
  if(q.f!=null){if(q.f)o.fzNo=1;else delete o.fzNo;}
  if(q.pl!==undefined){if(q.pl&&Object.keys(q.pl).length)o.pl=q.pl;else delete o.pl;}
  if(!Object.keys(o).length)delete S.ov[k];
  if(p)S.plan[k]=genDay(k);
  [-2,-1].forEach(function(n){var a=addDays(k,n);if(a>=td&&S.plan[a])ensureDay(a);});
  reloadAuto();calc();return true;
}
$("sumBtn").onclick=function(){
  freeze();
  var t={ch:0,p:0,g:0};
  MEALS.forEach(function(m){var s=S.m[m.id];if(!m.opt||s.on){t.ch+=s.ch;t.p+=s.p;t.g+=s.g;}});
  $("tch").value=t.ch;$("tp").value=t.p;$("tg").value=t.g;calc();
};
$("reset").onclick=function(){
  var k=S.date,p=S.plan[k];
  if(p&&p.auto){regenDay(k);applySnap(fullSnap(k));}
  else applySnap(p?planToSnap(p):DEF);
  setInputs();calc();
};
$("regen").onclick=function(){var k=S.date;regenDay(k);applySnap(fullSnap(k));setInputs();calc();};
$("copy").onclick=function(){
  var b=$("copy");
  function ok(){b.textContent="Copiado";setTimeout(function(){b.textContent="Copiar resultado";},1500);}
  try{navigator.clipboard.writeText(LAST).then(ok,function(){fb();});}catch(e){fb();}
  function fb(){var t=document.createElement("textarea");t.value=LAST;document.body.appendChild(t);t.select();try{document.execCommand("copy");ok();}catch(e){}document.body.removeChild(t);}
};
$("saveDay").onclick=function(){if(!LIVE)return;S.log[S.date]={dP:LIVE.dP,dH:LIVE.dH,g:LIVE.g,k:LIVE.k};var b=$("saveDay");b.textContent="Guardado";setTimeout(function(){b.textContent="Guardar este día";},1500);calc();};
function goDay(k){
  if(!k||k===S.date)return;
  readInputs();persistDay();enterDay(k);setInputs();calc();
}
$("days").addEventListener("click",function(e){var b=e.target.closest(".dc");if(!b)return;goDay(b.dataset.k);});
$("wprev").onclick=function(){goDay(addDays(S.date,-7));};
$("wnext").onclick=function(){goDay(addDays(S.date,7));};
$("date").addEventListener("change",function(){goDay(this.value);});
$("week").addEventListener("click",function(e){var b=e.target.closest(".x");if(!b)return;delete S.log[b.dataset.k];calc();});

/* ---- Panel de parámetros ---- */
function buildPar(){
  var h='<p class="hint" style="margin-top:0">Peso de referencia, base sin entreno, objetivo semanal, reparto al ajustar y redondeo se editan en los apartados 1, 3 y 5; también quedan registrados.</p>',n=0;
  PD.forEach(function(g){
    h+='<details class="pg"'+(g.o?" open":"")+"><summary>"+g.t+"</summary>";
    g.it.forEach(function(x){
      var id="pp"+(n++);x.id=id;
      if(x.tx)h+='<div class="pf"><label for="'+id+'"><span style="display:block;font-size:14px;color:var(--ink)">'+x.l+"</span>"+(x.h?'<small style="display:block;font-size:11px;color:var(--mut);margin:2px 0 4px">'+x.h+"</small>":"")+'</label><textarea id="'+id+'" rows="2" data-k="'+x.k+'"></textarea></div>';
      else h+='<div class="pr"><label for="'+id+'"><span>'+x.l+"</span>"+(x.h?"<small>"+x.h+"</small>":"")+"</label>"+(x.sel?'<select id="'+id+'" data-k="'+x.k+'">'+x.sel.map(function(o){return '<option value="'+o[0]+'">'+o[1]+"</option>";}).join("")+"</select>":'<input type="text" id="'+id+'" inputmode="'+(x.hm?"numeric":"decimal")+'"'+(x.hm?' placeholder="HH:MM"':"")+' data-k="'+x.k+'">')+"<em>"+(x.hm?"h":(x.u||""))+"</em></div>";
    });
    if(g.it.some(function(x){return x.k==="pesoFin";}))h+='<div id="finDef"></div>';
    if(g.it.some(function(x){return x.k==="etPre";}))h+='<div id="etBox"></div>';
    h+="</details>";
  });
  $("parBox").innerHTML=h;
}
function pshow(v){return String(v).replace(".",",");}
function syncPar(){Object.keys(PDX).forEach(function(k){var x=PDX[k],el=$(x.id);if(!el||root.activeElement===el)return;el.value=(x.tx||x.sel||x.hm)?P(k):pshow(P(k));});renderFin();renderEt();}
function dlab(f){return new Date(f+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"});}
function renderParLog(){
  var L=S.parLog.slice(-12).reverse(),lbl=function(k){return MAINL[k]||(PDX[k]?PDX[k].l:k);},
  sv=function(k,v){if(v==null)return "—";if(k==="rnd")return v?"sí":"no";var s=pshow(v);return s.length>40?s.slice(0,40)+"…":s;};
  $("parLog").innerHTML=L.length?L.map(function(x){return "<div><b>"+dlab(x.f)+"</b> "+esc(lbl(x.k))+": "+esc(sv(x.k,x.de))+" → "+esc(sv(x.k,x.a))+(x.v?" · de Claude"+(x.m?": "+esc(String(x.m).slice(0,80)):""):"")+"</div>";}).join(""):"Sin cambios registrados.";
}
function shareMsg(){
  var o="";["ch","p","g"].forEach(function(q){var s=0;["des","com","mer","cen"].forEach(function(id){s+=+P("sh."+q+"."+id)||0;});if(Math.abs(s-100)>0.5)o+='<div class="note">El reparto base de '+(q==="ch"?"CH":q==="p"?"proteína":"grasa")+" suma "+pshow(r1(s))+" %: se normaliza a 100 %.</div>";});
  if(+P("preMin")>+P("preMax"))o+='<div class="alert">«Comida previa: mínimo» es mayor que el máximo: la comida previa no se podrá colocar.</div>';
  [["iMdMlo","iMdMhi"],["iMdIlo","iMdIhi"],["iLaLo","iLaHi"],["iMlLo","iMlHi"]].forEach(function(q){if(+P(q[0])>+P(q[1]))o+='<div class="alert">En el intra, «'+esc(PDX[q[0]].l)+'» es mayor que su máximo: se usan intercambiados.</div>';});
  if(!(+P("iD0")<+P("iD1")&&+P("iD1")<+P("iD2")&&+P("iD2")<+P("iD3")))o+='<div class="alert">Los tramos de duración del intra deben ir de menor a mayor.</div>';
  if(+P("postCHMin")>+P("postCHMax")||+P("postPMin")>+P("postPMax")||+P("preGMin")>+P("preGMax"))o+='<div class="alert">Algún mínimo de la comida previa o posterior es mayor que su máximo.</div>';
  return o;
}
/* v187: fecha de fin del déficit */
function finAplica(){renderFin();afterGlobal();}
root.addEventListener("change",function(e){
  if(e.target.id!=="finF")return;
  var v=String(e.target.value||"");S.defEnd=esFecha(v)?v:"";e.target.blur();defGuarda();finAplica();
});
root.addEventListener("change",function(e){
  var t=e.target,a=t.getAttribute&&t.getAttribute("data-eta");if(!a)return;
  var id=t.getAttribute("data-id"),d=t.getAttribute("data-d"),v=a==="on"?t.checked:String(t.value).trim();t.blur();
  etSet(id,function(c){
    if(a==="on")c.on=v?1:0;
    else if(a==="h"){if(!c.h)c.h={};var n=parseFloat(v.replace(",","."));if(isFinite(n)&&n>=0&&n<=24)c.h[d]=n;else delete c.h[d];}
    else if(a==="pr"){if(/^[ABC]$/.test(v))c.pr=v;else delete c.pr;}
    else if(esFecha(v))c[a]=v;else delete c[a];
  });
});
root.addEventListener("click",function(e){
  var r=e.target&&e.target.getAttribute&&e.target.getAttribute("data-etr"),o=e.target&&e.target.getAttribute&&e.target.getAttribute("data-eto");
  if(r)etSet(r,function(c){delete c.ini;delete c.fin;delete c.h;delete c.pr;});
  if(o){if(ETO[o])delete ETO[o];else ETO[o]=1;renderEt();}
});
root.addEventListener("click",function(e){
  var id=e.target&&e.target.id;
  if(id==="finAuto"){S.defEnd="";defGuarda();finAplica();}
  else if(id==="finRe"){S.defPeso=null;S.defDesde=addDays(iso(new Date()),1);defGuarda();finAplica();}
});
root.addEventListener("change",function(e){
  var t=e.target,k=t.dataset&&t.dataset.k;if(!k||!PDX[k])return;
  var x=PDX[k],old=P(k),nv,msg="";
  if(x.tx){nv=String(t.value).trim();if(!nv)nv=x.d;}
  else if(x.sel){nv=t.value;}
  else if(x.hm){
    nv=normHM(t.value);
    if(!nv){$("parMsg").innerHTML='<div class="alert">Hora no válida en «'+esc(x.l)+'»: escribe HH:MM (por ejemplo 13:30).</div>';syncPar();t.value=old;return;}
  }
  else{
    var n=parseFloat(String(t.value).replace(",","."));
    if(!isFinite(n)){$("parMsg").innerHTML='<div class="alert">Valor no válido en «'+esc(x.l)+'».</div>';syncPar();return;}
    nv=n;
    if(x.min!=null&&nv<x.min){nv=x.min;msg="«"+x.l+"»: el mínimo es "+pshow(x.min)+(x.u?" "+x.u:"")+(/proteína|grasa/i.test(x.l)||k==="pGkg"||k==="gCap"?" (suelo de seguridad)":"")+".";}
    if(x.max!=null&&nv>x.max){nv=x.max;msg="«"+x.l+"»: el máximo es "+pshow(x.max)+(x.u?" "+x.u:"")+".";}
  }
  if(nv===old){$("parMsg").innerHTML=msg?'<div class="alert">'+esc(msg)+"</div>":"";syncPar();t.value=(x.tx||x.sel||x.hm)?P(k):pshow(P(k));return;}
  S.par[k]=nv;logPar(k,old,nv);
  if(k==="esc"){S.prog.escF=iso(new Date());S.prog.hold=null;delete S.prog.msg;}
  $("parMsg").innerHTML=(msg?'<div class="alert">'+esc(msg)+"</div>":"")+'<div class="note">Guardado: '+esc(x.l)+" "+esc(String(old).slice(0,40))+" → "+esc(String(nv).slice(0,40))+". Los días automáticos se rehacen con el nuevo valor.</div>"+shareMsg();
  t.value=(x.tx||x.sel||x.hm)?nv:pshow(nv);
  syncPar();renderParLog();afterGlobal();
});
var RST=0;
$("parReset").onclick=function(){
  var b=$("parReset");
  if(!RST){RST=1;b.textContent="Pulsa otra vez para confirmar";setTimeout(function(){RST=0;b.textContent="Restablecer parámetros iniciales";},3500);return;}
  RST=0;b.textContent="Restablecer parámetros iniciales";
  Object.keys(PDEF).forEach(function(k){if(JSON.stringify(S.par[k])!==JSON.stringify(PDEF[k])){logPar(k,S.par[k],PDEF[k]);S.par[k]=PDEF[k];if(k==="esc")delete S.prog.msg;}});
  $("parMsg").innerHTML='<div class="note">Parámetros del motor restablecidos a los valores iniciales.</div>';
  syncPar();renderParLog();afterGlobal();
};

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
/* ---- Comidas registradas y peso ---- */
function comLog(){try{var o=JSON.parse(localStorage.getItem("comidas")||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function comDia(L,k){
  var d=L[k];if(!d)return null;
  var sn=fullSnap(k),t={ch:0,p:0,g:0},n=0,ci=0;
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
/* ---- Informes: textos para Claude ---- */
var INSTR=`INSTRUCCIONES PARA CLAUDE (proyecto NUTRICIÓN Y RENDIMIENTO)

Este archivo es el reporte semanal. Realiza la EVALUACIÓN Y AJUSTE NUTRICIONAL SEMANAL de la semana indicada en "semana" (desde–hasta).

DATOS
- Única fuente de evaluación: los datos de este archivo. No consultes Intervals.icu para evaluar ni para decidir.
- Un campo ausente o vacío es "sin dato", no 0. No estimes datos ausentes.
- "notas" es un texto libre por día. Vacío = todo OK (RPE, sensaciones, digestión y saciedad). Solo se considera incidencia lo que el texto describa.
- Un día de la semana sin fila, o un último día incompleto (según "generado"), no es evaluable: indícalo.
- Intra y digestión (v112): intra_objetivo_g e intra_objetivo_g_h son lo que calculó la web (tabla 6.1 con el escalón vigente, que está en parametros_motor.esc e intra_escalon). digestion_0_3 es la nota de la sesión (0 sin molestias, 1 leves, 2 moderadas, 3 fuertes; null = sin nota, no es 0) e ingesta_parada indica si paró o redujo la ingesta por molestias. ultima_comida_hora es la que anotó la persona; comida_previa_hora_plan es la del plan. cena_extra_g_kg es el CH extra de la cena por la sesión de mañana o pasado mañana. La web baja sola el escalón con digestión 2 o más en una sesión del tramo largo o en una salida real de más de 150 min, y propone subirlo cuando las dos últimas salidas evaluables de más de 150 min hechas con ese escalón registran al menos el 90 % de él en g/h, con digestión 0–1 y sin parar la ingesta; la subida la confirma la persona.
- Campos añadidos en la v113 (cada fila): guardado (true si el día se guardó en el seguimiento), turno y turno_categoria, duracion_bici_min, tss, min_z4_z7, desacoplamiento_pct y vi (de la sesión de bici más larga), sesiones_plan y sesiones_real, sueno_h, hrv_ms, fc_reposo_lpm, peso_dia_kg y peso_media_7d_kg (media de los 7 días hasta ese día, solo con 3 o más pesos), kcal_objetivo_recalculado (objetivo del día tras el reajuste por kJ y déficit reales, con los parámetros vigentes hoy), desv_kcal/ch/p/g (registrado − objetivo; los macros frente al plan, no frente al recalculado), gasto_estimado_kcal e ingesta_registrada_kcal, intra_cumplimiento_pct (CH intra registrado / intra_objetivo_g). null = sin dato. Los pasos diarios no están disponibles.
- ch_g incluye ch_intraentreno_g (no sumarlos). ch_intraentreno_g y "CH/h" son null si ese día no hay comidas registradas (no es 0); 0 significa comidas registradas sin intra. El déficit ya incluye la estimación de fuerza: no añadir nada. Si kj_reales es igual a kj_previstos, comprueba que no sea una copia del previsto.
- Los datos de sueño, HRV, FC en reposo, TSS, Z4–Z7, desacoplamiento y VI llegan cuando Intervals los tiene; si un campo es null, la conclusión que dependa de él es no evaluable.
- La pauta de cada día la genera la web con un motor automático. "tipo_dia" y "pauta_origen" (auto, auto_editada, archivo o manual) dicen cómo se generó cada día; "parametros_motor" son los parámetros vigentes y "cambios_parametros" los cambios hechos desde el lunes anterior.

EVALUACIÓN
1. Qué ha funcionado y qué debe mejorar.
2. Calorías y macronutrientes frente a la carga real (kJ reales frente a previstos) y frente a lo planificado.
3. Déficit y evolución corporal: media semanal de peso frente a la anterior, sin perjudicar rendimiento ni recuperación.
4. CH intraentrenamiento: CH/h consumidos frente a recomendados y frente a intra_objetivo; digestión por sesión; valorar el escalón (mantener, subir o bajar) y actualizar la tabla de progresión 6.1.
5. Ajustes necesarios en energía, CH, proteínas, grasas o distribución de comidas.
6. Qué se mantiene y qué se modifica.

REGLAS
- Cambia parámetros solo si los datos lo respaldan. No cambies nada por fluctuaciones aisladas.
- Los parámetros del motor no los modificas tú: propón en la evaluación qué parámetro cambiar, a qué valor y por qué. La persona lo aplica en la web (Nutrición, Ajustes › Motor avanzado) o importando el archivo de parámetros (Ajustes › Informe y cambios de Claude): para eso, entrega un JSON con el formato descrito ahí ("tipo":"nutricion","contenido":"parametros","version":1, "fecha", "motivo" y "parametros" con las claves de parametros_motor; solo las que cambian). La web valida cada valor y no aplica nada hasta que la persona lo revisa.
- Distingue observaciones, hipótesis y conclusiones respaldadas.
- Consulta 00, 01 y 02 del proyecto antes de evaluar.
- Actualiza 02_Seguimiento_nutricional.md (evolución, conclusiones, ajustes, aprendizajes, hipótesis, formato del reporte). Si puedes modificarlo directamente, hazlo; si no, entrega la versión actualizada. No afirmes haber modificado nada si no lo has hecho.

CIERRE (breve)
- Valoración general de la semana.
- Cambios que se aplicarán.
- Criterios que se mantienen.
- Qué comprobar en la próxima evaluación.

DATOS DE LA SEMANA A CONTINUACIÓN:`;
var INSTR_P=`INSTRUCCIONES PARA CLAUDE (proyecto NUTRICIÓN Y RENDIMIENTO)

Este archivo es un INFORME DE PERIODO (varias semanas) de la web de Nutrición. Úsalo para evaluar tendencias y proponer ajustes de los parámetros del motor automático. El periodo está en "periodo" (desde–hasta).

DATOS
- Única fuente de evaluación: los datos de este archivo. No consultes Intervals.icu para evaluar ni para decidir.
- null = sin dato (no es 0). No estimes datos ausentes. Un día sin fila no tiene ningún dato.
- "dias": una fila por día con datos. "guardado" indica si el día se guardó en el seguimiento semanal; sin guardar no hay déficit real (deficit_real_kcal, deficit_diario_real_pct = null), pero sí pueden estar las comidas registradas, la actividad y el bienestar.
- Energía: kcal_objetivo = plan del día; kcal_objetivo_recalculado = objetivo tras el reajuste por kJ y déficit reales (calculado ahora con los parámetros vigentes hoy, no con los de ese día); kcal_comidas = comidas registradas; desv_kcal = kcal_comidas − kcal_objetivo_recalculado; desv_ch/p/g = registrado − plan. gasto_estimado_kcal = base + kJ reales (+ fuerza). ingesta_registrada_kcal = ingesta guardada o, si no se guardó, la suma de comidas.
- Intra: intra_objetivo_g e intra_objetivo_g_h son los de la web (tabla 6.1 con el escalón vigente); ch_intraentreno_g y "CH/h", lo registrado (null si no hay comidas registradas; 0 = comidas sin intra); intra_cumplimiento_pct = registrado / objetivo. digestion_0_3 (null = sin nota) e ingesta_parada. sesiones_plan y sesiones_real detallan cada salida (tramo de la tabla 6.1, CH/h, TSS, IF, VI, desacoplamiento, min en Z4–Z7).
- Carga y recuperación: turno y turno_categoria, duracion_bici_min, tss, min_z4_z7, desacoplamiento_pct y vi (sesión de bici más larga), sueno_h, hrv_ms, fc_reposo_lpm. peso_dia_kg es el peso de ese día; peso_media_7d_kg, la media de los 7 días hasta ese día (solo con 3 o más pesos). pasos es el total del día en el wellness de Intervals (pasos_parcial = true: el día de hoy, aún incompleto); fatiga_intervals es el valor de fatiga tal cual lo guarda Intervals, con escala sin confirmar.
- "semanas": semanas lunes–domingo recortadas al periodo, con el peso medio, el cambio frente a la semana anterior completa (null si faltan datos), déficit real y planificado, kJ, TSS, horas, sueño, HRV, cumplimiento del intra y digestión. Un cambio de peso entre semanas con pocos datos no es concluyente.
- "parametros": todos los parámetros del motor con su valor vigente, unidad, rango admitido, valor inicial, último cambio y cambios dentro del periodo. "importaciones_claude": archivos de parámetros que se aplicaron. El registro de cambios guarda los últimos 300; un último_cambio null puede ser anterior a eso.
- "datos_no_disponibles": lo que falta en los datos cargados (por ejemplo los pasos si todavía no se han cargado de Intervals). No lo supongas.

EVALUACIÓN
1. Tendencia de peso (medias semanales), déficit real frente al objetivo semanal y efecto sobre rendimiento, sueño, HRV y fatiga.
2. Cumplimiento de energía y macros frente al objetivo recalculado, por tipo de día y por turno de trabajo.
3. Intra: CH/h registrados frente a objetivo, digestión, desacoplamiento y valoración del escalón (mantener, subir o bajar).
4. Qué parámetro del motor cambiar (clave, valor actual → propuesto, motivo, evidencia con fechas). Solo si los datos lo respaldan y no por fluctuaciones aisladas. Distingue observaciones, hipótesis y conclusiones.
5. Qué comprobar en el siguiente periodo.

ENTREGA DE PARÁMETROS (opcional)
Si propones cambios, entrégalos además como un JSON que la persona pueda importar en Nutrición, Ajustes › Informe y cambios de Claude:
{"tipo":"nutricion","contenido":"parametros","version":1,"fecha":"AAAA-MM-DD","motivo":"texto breve","parametros":{"clave":valor}}
- Usa las claves exactas de "parametros" (clave) y solo incluye las que cambian.
- Respeta min y max de cada parámetro; la web rechaza los valores fuera de rango, los desconocidos y los suelos de seguridad (proteína ≥ 2,0 g/kg, grasa ≥ 0,8 g/kg). La web no aplica nada hasta que la persona revisa los cambios.
- No cambies en bloque: prioriza pocos cambios con motivo claro.

Actualiza 02_Seguimiento_nutricional.md solo si puedes modificarlo; si no, entrega el texto. No afirmes haber modificado nada si no lo has hecho.

DATOS DEL PERIODO A CONTINUACIÓN:`;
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
function origenDia(k){var p=S.plan[k];return p?(p.auto?(S.man[k]?"auto_editada":"auto"):"archivo"):"manual";}

/* ---- v113: datos de contexto para los informes (bienestar, turnos, actividad) ---- */
function r2(x){return Math.round(x*100)/100;}
function dMon(k){var p=k.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]);return addDays(k,-((d.getDay()+6)%7));}
function bIdx(k){var p=k.split("-");return Math.round((Date.UTC(+p[0],+p[1]-1,+p[2])-Date.UTC(2026,6,1))/864e5);}
function bv(a,k){try{if(typeof BI==="undefined"||!BI||!Array.isArray(BI[a]))return null;var i=bIdx(k),v=BI[a][i];return (i>=0&&v!=null&&v!==""&&isFinite(v))?+v:null;}catch(e){return null;}}
function bieDia(k){
  var sl=bv("sl",k),hv=bv("hrv",k),rh=bv("rhr",k);
  if(sl!=null&&sl>24)sl=sl/3600; /* viene en segundos */
  return {sl:sl!=null?r2(sl):null,hrv:hv!=null?r1(hv):null,rhr:rh!=null?r1(rh):null,w:bv("w",k)};
}
function mean(v){return v.length?v.reduce(function(s,x){return s+x;},0)/v.length:null;}
function wRange(a,b){var v=[],k=a,n=0;while(k<=b&&n<400){var x=bv("w",k);if(x!=null)v.push(x);k=addDays(k,1);n++;}return v;}
function wMeanR(a,b){var v=wRange(a,b);return {m:v.length>=3?r2(mean(v)):null,n:v.length};}
function turnoDia(k){
  try{var T=window.AFFTURN;if(!T)return {t:null,c:null};
    var t=T.get?T.get(k):null,c=T.cat?T.cat(k):null;
    return {t:typeof t==="string"&&t?t:null,c:typeof c==="string"&&c?c:null};}
  catch(e){return {t:null,c:null};}
}
function actsDia(k){
  var U=null;try{U=window.UP&&UP.cal;}catch(e){}
  if(!U||!Array.isArray(U.act))return null;
  var o={bici:[],fz:0,tss:0,tssN:0,z:0,zN:0,min:0,main:null},big=null;
  U.act.forEach(function(a){
    if(!a||a.d!==k)return;
    var ty=String(a.ty||"").toLowerCase();
    if(+a.tss>0){o.tss+=+a.tss;o.tssN++;}
    if(ty==="fuerza"){o.fz++;return;}
    if(ty!=="bici"||!(+a.s>0))return;
    var z=null;if(Array.isArray(a.zp)&&a.zp.length>=7){z=Math.round((+a.zp[3]+(+a.zp[4])+(+a.zp[5])+(+a.zp[6]))/60);o.z+=z;o.zN++;}
    var e={nombre:a.n||"",min:Math.round(a.s/60),tss:+a.tss>0?Math.round(+a.tss):null,iff:+a.iff>0?r2(+a.iff):null,pm_w:+a.pm>0?Math.round(+a.pm):null,np_w:+a.np>0?Math.round(+a.np):null,
      vi:(+a.np>0&&+a.pm>0)?r2(a.np/a.pm):null,desacoplamiento_pct:(a.dc!=null&&a.dc!==""&&isFinite(+a.dc))?r1(+a.dc):null,min_z4_z7:z,kj:+a.pm>0?Math.round(+a.pm*a.s/1000):null};
    o.bici.push(e);o.min+=a.s/60;if(!big||a.s>big.s){big={s:a.s};o.main=e;}
  });
  o.min=Math.round(o.min);
  return o;
}
/* objetivo del día tras el reajuste por kJ y déficit reales (misma regla que calc, con los parámetros vigentes) */
function objRec(k){
  var sn=fullSnap(k);if(!sn||!sn.tot)return null;
  var planK=sn.tot.ch*4+sn.tot.p*4+sn.tot.g*9,kjP=num(sn.kjP),kjR=sn.susp?0:((sn.kjR==null||String(sn.kjR).trim()==="")?kjP:num(sn.kjR)),
  dP=num(sn.dP),dH=(sn.dH==null||String(sn.dH).trim()==="")?dP:num(sn.dH),
  thr=Math.max(+P("thrKj"),+P("thrPct")/100*kjP),frac=((dP<=+P("protDef"))?+P("repoProt"):+P("repoDef"))/100,
  dKj=kjR-kjP,dDef=-(dH-dP),effKj=sn.susp?dKj:(Math.abs(dKj)>thr?dKj*frac:0);
  return Math.round(planK+effKj+dDef);
}
/* fila de un día. Devuelve null si el día no tiene ningún dato. g = guardado en el seguimiento */
function rowDia(k,CL){
  var r=S.log[k]||null,sn=fullSnap(k),pl=S.plan[k],kjP=null,kjR=null,errs=[];
  if(sn){kjP=num(sn.kjP);kjR=sn.susp?0:((sn.kjR==null||String(sn.kjR).trim()==="")?kjP:num(sn.kjR));}
  else if(r)kjR=r.g-S.base;
  var c=comDia(CL,k),pw=pesoBie(k),A=actsDia(k),B=bieDia(k),T=turnoDia(k),L=dayLoad(k);
  var has=!!(pl||r||c||B.sl!=null||B.hrv!=null||B.rhr!=null||B.w!=null||(A&&(A.bici.length||A.fz)));
  if(!has)return null;
  var real=(r&&r.k!=null)?Math.round(r.g-r.k):null,chh=c?chHora(k,c.ci):null,du=durDia(k),ob=objDia(k),dd=digDay(k),
  pI=pl&&pl.comidas&&pl.comidas.int,pE=(pl&&pl.auto)?pl.eng:null,preH=null,kr=objRec(k);
  if(pl&&pl.comidas)M4.forEach(function(id){var cm=pl.comidas[id];if(cm&&cm.rol==="pre"&&cm.hora)preH=cm.hora;});
  if(chh&&chh.e)errs.push({fecha:k,e:chh.e,c:"CH/h"});
  if(du.e)errs.push({fecha:k,e:du.e,c:"duracion_entrenamiento"});
  var io=pl?((pI&&pI.on!==0)?Math.round(+pI.ch||0):0):null;
  var sp=null;
  if(pl||L.ss.length){
    var Iq=pE&&pE.in&&Array.isArray(pE.in.ss)?pE.in.ss:[],A2=S.dig[k]||[];
    sp=L.ss.map(function(x,i){var q=Iq[i],o={nombre:x.n||"",min:Math.round(x.s/60),hora:x.h||null,kj:Math.round(x.kj||0)};
      if(q){o.tramo=q.tr;o.intra_g=q.g;o.intra_g_h=q.chh;}
      if(A2[i]&&A2[i].d!=null)o.digestion_0_3=A2[i].d;return o;});
  }
  var gasto=r?Math.round(r.g):(kjR!=null?Math.round(S.base+kjR+fzOf(k)):null),ing=(r&&r.k!=null)?Math.round(r.k):(c?c.kcal:null),
  w7=wMeanR(addDays(k,-6),k),M=A&&A.main;
  var row={fecha:k,guardado:!!r,tipo_dia:(pl&&pl.auto&&pl.eng)?pl.eng.tipo:null,sin_deficit:(pl&&pl.auto&&pl.eng&&pl.eng.fin)||null,pauta_origen:origenDia(k),
    turno:T.t,turno_categoria:T.c,
    duracion_entrenamiento:du.v,duracion_bici_min:A?A.min:null,
    kcal_objetivo:ob?ob.kcal:null,kcal_objetivo_recalculado:kr,ch_objetivo_g:ob?ob.ch:null,p_objetivo_g:ob?ob.p:null,g_objetivo_g:ob?ob.g:null,
    ch_g:c?c.ch:null,p_g:c?c.p:null,g_g:c?c.g:null,kcal_comidas:c?c.kcal:null,
    desv_kcal:(c&&kr!=null)?Math.round(c.kcal-kr):null,desv_ch:(c&&ob)?r1(c.ch-ob.ch):null,desv_p:(c&&ob)?r1(c.p-ob.p):null,desv_g:(c&&ob)?r1(c.g-ob.g):null,
    ch_intraentreno_g:c?c.ci:null,"CH/h":c?((c.ci>0&&A&&!A.bici.length)?null:chh.v):null,
    intra_objetivo_g:io,intra_objetivo_g_h:(pE&&pE.in&&!pE.in.man&&pE.in.g>0)?pE.in.chh:null,
    intra_cumplimiento_pct:(c&&io>0&&c.ci>0)?r1(c.ci/io*100):null,
    digestion_0_3:dd.d,ingesta_parada:(dd.d!=null||dd.p||dd.n>0)?!!dd.p:null,ultima_comida_hora:dd.u||null,comida_previa_hora_plan:preH,
    cena_extra_g_kg:(pE&&pE.ce)?pE.ce.gk:null,
    deficit_real_kcal:real,kj_reales:kjR!=null?Math.round(kjR):null,kj_previstos:kjP==null?null:Math.round(kjP),
    deficit_diario_real_pct:(r&&r.k!=null&&r.g>0)?r1((r.g-r.k)/r.g*100):null,
    gasto_estimado_kcal:gasto,ingesta_registrada_kcal:ing,
    tss:A?(A.tssN?Math.round(A.tss):((A.bici.length||A.fz)?null:0)):null,min_z4_z7:(A&&A.zN)?A.z:null,
    desacoplamiento_pct:M?M.desacoplamiento_pct:null,vi:M?M.vi:null,
    sesiones_plan:sp,sesiones_real:A?A.bici:null,
    sueno_h:B.sl,hrv_ms:B.hrv,fc_reposo_lpm:B.rhr,
    pasos:(window.AFFDATA?AFFDATA.pasos(k):null),pasos_parcial:(window.AFFDATA&&AFFDATA.pasos(k)!=null&&k===iso(new Date()))?true:null,fatiga_intervals:(window.AFFDATA?AFFDATA.fatiga(k):null), /* v124: aff-datos.js conserva pasos y fatiga del wellness de Intervals */
    peso_kg:pw?pw.kg:null,peso_fecha_dato:pw?pw.fecha:null,peso_dia_kg:B.w!=null?r2(B.w):null,peso_media_7d_kg:w7.m,peso_media_7d_n:w7.n,
    notas:String(S.notas[k]||"").trim()||(r?"Todo OK":null)};
  return {row:row,errs:errs};
}
function resumenSemana(){
  var p=S.date.split("-"),d0=new Date(+p[0],+p[1]-1,+p[2]),off=(d0.getDay()+6)%7,L=comLog(),rows=[],errs=[],sG=0,sK=0;
  var mon=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off)),sun=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+6));
  for(var i=0;i<7;i++){
    var k=iso(new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-off+i)),r=S.log[k];if(!r)continue;
    var q=rowDia(k,L);if(!q)continue;
    q.errs.forEach(function(e){errs.push(e);});
    if(r.k!=null){sG+=r.g;sK+=r.k;}
    rows.push(q.row);
  }
  return {mon:mon,sun:sun,rows:rows,errs:errs,pct:sG>0?r1((sG-sK)/sG*100):null};
}
function dl(name,text){
  var blob=new Blob([text],{type:"application/json;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);
}
$("weekSum").onclick=function(){
  var b=$("weekSum"),m=$("wsMsg"),R=resumenSemana(),lb=function(k){var q=k.split("-");return new Date(+q[0],+q[1]-1,+q[2]).toLocaleDateString("es-ES",{day:"numeric",month:"short"});};
  if(!R.rows.length){m.innerHTML='<div class="alert">No hay días guardados en la semana '+lb(R.mon)+' – '+lb(R.sun)+'. Pulsa «Guardar este día» y vuelve a intentarlo.</div>';return;}
  var pm={peso_kg:S.peso,base_sin_entreno_kcal:S.base,objetivo_semanal_pct:S.wk,pct_ch_al_subir:S.pctUp,pct_ch_al_bajar:S.pctDn,redondeo_5g:!!S.rnd,umbral_reajuste_kj_efectivo:S.thr},cp=S.parLog.filter(function(x){return x.f>=addDays(R.mon,-7);}).map(function(x){return {fecha:x.f,parametro:x.k,antes:x.de,ahora:x.a};});
  Object.keys(S.par).forEach(function(q){pm[q]=S.par[q];});
  var out={tipo:"AFF_resumen_semana",generado:new Date().toISOString(),semana:{desde:R.mon,hasta:R.sun},
    deficit_semanal_real_pct:R.pct,base_sin_entreno_kcal:S.base,parametros_motor:pm,cambios_parametros:cp,
    pruebas:etActivos().filter(function(x){return Math.abs(difD(iso(new Date()),x.c.ini))<=35;}).map(function(x){return {prueba:x.b.nombre,preparacion:x.c.pr,desde:x.c.ini,hasta:x.c.fin};}),mantenimiento:S.mant||null,fin_deficit:{ultimo_dia:(defFecha()||{}).f||null,automatico:!!(defFecha()||{}).auto,por_peso:pesoFijado()},intra_escalon:{valor_g_h:+P("esc"),ultimo_cambio:S.prog.escF||null,sin_subir_hasta:S.prog.hold||null,mensaje:S.prog.msg||null},dias:R.rows};
  dl("AFF_resumen_semana_"+R.mon+".json",INSTR+"\n"+JSON.stringify(out,null,2));
  var sv=S.log[S.date],pend=!!LIVE&&(sv?(sv.dP!==LIVE.dP||sv.dH!==LIVE.dH||sv.g!==LIVE.g||sv.k!==LIVE.k):LIVE.k!=null);
  m.innerHTML='<div class="note">Resumen de '+lb(R.mon)+' – '+lb(R.sun)+': '+R.rows.length+(R.rows.length===1?" día guardado":" días guardados")+(R.pct==null?". Sin ingesta registrada: no hay % semanal.":" · déficit semanal real "+String(R.pct).replace(".",",")+" %.")+"</div>"+
    (R.errs.length?'<div class="alert">Campos con #error# ('+R.errs.map(function(x){return lb(x.fecha)+" · "+x.c+": "+esc(x.e);}).join("; ")+'). El archivo se ha generado igualmente.</div>':"")+
    (pend?'<div class="alert">El día en edición ('+lb(S.date)+') no está guardado o ha cambiado desde que lo guardaste: el archivo usa solo lo guardado. Pulsa «Guardar este día» y genera el resumen de nuevo si quieres incluirlo.</div>':"");
  b.textContent="Resumen generado";setTimeout(function(){b.textContent="Resumen Semana";},1500);
};

/* ---- v113: informe de periodo (apartado 8) ---- */
var MAINX={peso:"peso_kg",base:"base_sin_entreno_kcal",wk:"objetivo_semanal_pct",pctUp:"pct_ch_al_subir",pctDn:"pct_ch_al_bajar",rnd:"redondeo_5g"};
var MAINR={peso:[40,120],base:[1200,5000],wk:[0,30],pctUp:[0,100],pctDn:[0,100],rnd:[0,1]};
var MAINU={peso:"kg",base:"kcal",wk:"%",pctUp:"%",pctDn:"%",rnd:""};
function nz(v){return v==null?[]:[v];}
function avg1(rows,f,d){var v=[];rows.forEach(function(x){var q=x[f];if(q!=null&&isFinite(q))v.push(+q);});return v.length?(d===2?r2(mean(v)):r1(mean(v))):null;}
function sum1(rows,f){var s=0,n=0;rows.forEach(function(x){var q=x[f];if(q!=null&&isFinite(q)){s+=+q;n++;}});return n?Math.round(s):null;}
/* agregados de un tramo de días (da–db) a partir de las filas */
function agg(rows,da,db){
  var R=rows.filter(function(x){return x.fecha>=da&&x.fecha<=db;}),sG=0,sK=0,nI=0,dP=0,gP=0,nP=0,k,mn=bIdx(da);
  R.forEach(function(x){var r=S.log[x.fecha];if(r&&r.k!=null){sG+=r.g;sK+=r.k;nI++;}});
  for(k=da;k<=db;k=addDays(k,1)){var pl=S.plan[k],sn=pl?fullSnap(k):null;if(sn){dP+=num(sn.dP);gP+=S.base+num(sn.kjP)+fzOf(k);nP++;}}
  var hh=sum1(R,"duracion_bici_min");
  return {dias_con_datos:R.length,dias_con_ingesta_guardada:nI,
    deficit_real_pct:sG>0?r1((sG-sK)/sG*100):null,deficit_planificado_pct:gP>0?r1(dP/gP*100):null,
    kj_reales:sum1(R,"kj_reales"),kj_previstos:sum1(R,"kj_previstos"),tss:sum1(R,"tss"),horas_bici:hh!=null?r1(hh/60):null,
    ingesta_media_kcal:avg1(R,"ingesta_registrada_kcal"),kcal_objetivo_recalculado_medio:avg1(R,"kcal_objetivo_recalculado"),
    intra_cumplimiento_medio_pct:avg1(R,"intra_cumplimiento_pct"),digestion_media_0_3:avg1(R,"digestion_0_3"),
    sueno_medio_h:avg1(R,"sueno_h",2),hrv_medio_ms:avg1(R,"hrv_ms"),fc_reposo_media_lpm:avg1(R,"fc_reposo_lpm")};
}
function semanasRep(rows,a,b){
  var out=[],m=dMon(a),n=0;
  for(;m<=b&&n<20;m=addDays(m,7),n++){
    var s=addDays(m,6),da=m<a?a:m,db=s>b?b:s,w=wMeanR(da,db),wp=wMeanR(addDays(m,-7),addDays(m,-1)),o=agg(rows,da,db);
    var e={desde:da,hasta:db,peso_medio_kg:w.m,peso_n:w.n,peso_semana_anterior_kg:wp.m,cambio_peso_kg:(w.m!=null&&wp.m!=null)?r2(w.m-wp.m):null};
    Object.keys(o).forEach(function(q){e[q]=o[q];});
    out.push(e);
  }
  return out;
}
function parametrosRep(a,b){
  var last={},chg={},out=[];
  S.parLog.forEach(function(x){last[x.k]=x.f;if(x.f>=a&&x.f<=b)(chg[x.k]=chg[x.k]||[]).push({fecha:x.f,de:x.de,a:x.a,origen:x.v?"claude":"manual",motivo:x.m||null});});
  MAINK.forEach(function(k){
    out.push({clave:MAINX[k],nombre:MAINL[k],valor:k==="rnd"?!!S.rnd:S[k],unidad:MAINU[k],min:MAINR[k][0],max:MAINR[k][1],inicial:k==="rnd"?!!DEF.rnd:DEF[k],ultimo_cambio:last[k]||null,cambios_periodo:chg[k]||[]});
  });
  PD.forEach(function(g){g.it.forEach(function(x){
    var o={clave:x.k,nombre:x.l,valor:P(x.k),unidad:x.hm?"HH:MM":(x.u||(x.sel?"opción":(x.tx?"texto":""))),inicial:x.d,ultimo_cambio:last[x.k]||null,cambios_periodo:chg[x.k]||[]};
    if(x.min!=null){o.min=x.min;o.max=x.max;}
    if(x.sel)o.opciones=x.sel.map(function(q){return q[0]+"="+q[1];});
    o.grupo=g.t;
    out.push(o);
  });});
  return out;
}
function jsonL(o){
  return "{\n"+Object.keys(o).map(function(k){
    var v=o[k];
    if(Array.isArray(v)&&v.length&&v.every(function(x){return x&&typeof x==="object"&&!Array.isArray(x);}))
      return JSON.stringify(k)+":[\n"+v.map(function(x){return JSON.stringify(x);}).join(",\n")+"\n]";
    return JSON.stringify(k)+":"+JSON.stringify(v);
  }).join(",\n")+"\n}";
}
function informe(a,b){
  var re=/^\d{4}-\d{2}-\d{2}$/;
  if(!re.test(a||"")||!re.test(b||""))return {ok:0,m:"Indica las dos fechas (desde y hasta)."};
  if(a>b)return {ok:0,m:"La fecha «desde» es posterior a «hasta»."};
  var nd=Math.round((Date.UTC.apply(null,b.split("-").map(function(x,i){return i===1?+x-1:+x;}))-Date.UTC.apply(null,a.split("-").map(function(x,i){return i===1?+x-1:+x;})))/864e5)+1;
  if(nd>70)return {ok:0,m:"El periodo es de "+nd+" días; el máximo es 70."};
  var CL=comLog(),rows=[],errs=[],k;
  for(k=a;k<=b;k=addDays(k,1)){var q=rowDia(k,CL);if(!q)continue;rows.push(q.row);q.errs.forEach(function(e){errs.push(e);});}
  var res=agg(rows,a,b);res.dias_periodo=nd;
  var out={tipo:"AFF_informe_periodo",version:1,generado:new Date().toISOString(),periodo:{desde:a,hasta:b,dias:nd},
    resumen:res,semanas:semanasRep(rows,a,b),dias:rows,parametros:parametrosRep(a,b),
    importaciones_claude:S.imp.filter(function(x){return x.f>=a&&x.f<=b;}),
    pruebas:etActivos().filter(function(x){return Math.abs(difD(iso(new Date()),x.c.ini))<=35;}).map(function(x){return {prueba:x.b.nombre,preparacion:x.c.pr,desde:x.c.ini,hasta:x.c.fin};}),mantenimiento:S.mant||null,fin_deficit:{ultimo_dia:(defFecha()||{}).f||null,automatico:!!(defFecha()||{}).auto,por_peso:pesoFijado()},intra_escalon:{valor_g_h:+P("esc"),ultimo_cambio:S.prog.escF||null,sin_subir_hasta:S.prog.hold||null,mensaje:S.prog.msg||null},
    datos_no_disponibles:(rows.some(function(x){return x.pasos!=null;})?[]:[{campo:"pasos",motivo:"no hay pasos en los datos cargados de Intervals"}]),errores:errs};
  return {ok:1,n:rows.length,nd:nd,out:out,text:INSTR_P+"\n"+jsonL(out),name:"AFF_informe_periodo_"+a+"_"+b+".json",errs:errs};
}
function setRp(a,b){$("rpA").value=a;$("rpB").value=b;}
function rpLast(){
  var td=iso(new Date()),l=S.rep&&S.rep.last;
  if(l&&l.hasta&&addDays(l.hasta,1)<=td){var a=addDays(l.hasta,1);if(a<addDays(td,-69))a=addDays(td,-69);return [a,td];}
  return [addDays(td,-13),td];
}
function rpInfo(){
  var l=S.rep&&S.rep.last;
  $("rpMsg").innerHTML=l&&l.desde?'<div class="note">Último informe: '+dlab(l.desde)+' – '+dlab(l.hasta)+' (generado el '+dlab(l.gen)+").</div>":"";
}
$("rpW").onclick=function(){var m=dMon(S.date);setRp(m,addDays(m,6));};
$("rp14").onclick=function(){var td=iso(new Date());setRp(addDays(td,-13),td);};
$("rp28").onclick=function(){var td=iso(new Date());setRp(addDays(td,-27),td);};
$("rpL").onclick=function(){
  var l=S.rep&&S.rep.last,td=iso(new Date()),r=rpLast();
  if(!l||!l.hasta){setRp(r[0],r[1]);$("rpMsg").innerHTML='<div class="note">Todavía no hay un informe anterior: se propone el último periodo de 14 días.</div>';return;}
  if(addDays(l.hasta,1)>td){setRp(td,td);$("rpMsg").innerHTML='<div class="note">El último informe ya llega hasta hoy ('+dlab(l.hasta)+').</div>';return;}
  setRp(r[0],r[1]);rpInfo();
};
$("rpGo").onclick=function(){
  var a=$("rpA").value,b=$("rpB").value,m=$("rpMsg"),R=informe(a,b),btn=$("rpGo");
  if(!R.ok){m.innerHTML='<div class="alert">'+esc(R.m)+"</div>";return;}
  dl(R.name,R.text);
  S.rep.last={desde:a,hasta:b,gen:iso(new Date())};
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
  m.innerHTML='<div class="note">Informe de '+dlab(a)+' – '+dlab(b)+' ('+R.nd+' días): '+R.n+(R.n===1?" día con datos":" días con datos")+".</div>"+
    (R.n===0?'<div class="alert">No hay ningún dato en ese periodo: el archivo solo lleva los parámetros.</div>':"")+
    (R.errs.length?'<div class="alert">Campos con #error# ('+R.errs.map(function(x){return dlab(x.fecha)+" · "+x.c+": "+esc(x.e);}).join("; ")+'). El archivo se ha generado igualmente.</div>':"");
  btn.textContent="Informe generado";setTimeout(function(){btn.textContent="Descargar informe";},1500);
};

/* ---- v113: importación de parámetros desde Claude (apartado 9) ---- */
var IMPAL={peso_kg:"peso",base_sin_entreno_kcal:"base",objetivo_semanal_pct:"wk",pct_ch_al_subir:"pctUp",pct_ch_al_bajar:"pctDn",redondeo_5g:"rnd"};
var IMPIGN={umbral_reajuste_kj_efectivo:1};
var IMP=null,IMPMSG="";
function flatP(o,pre,out){
  Object.keys(o).forEach(function(k){var v=o[k],kk=pre?pre+"."+k:k;
    if(v&&typeof v==="object"&&!Array.isArray(v))flatP(v,kk,out);else out[kk]=v;});
  return out;
}
function toNum(v){
  if(typeof v==="number")return isFinite(v)?v:null;
  if(typeof v==="string"&&/^\s*-?\d+([.,]\d+)?\s*$/.test(v))return parseFloat(v.replace(",","."));
  return null;
}
function fv(k,v){if(v==null)return "—";if(k==="rnd")return v?"sí":"no";var s=pshow(v);return s.length>60?s.slice(0,60)+"…":s;}
/* valida todo el archivo contra los parámetros de la web: nunca recorta un valor, lo rechaza */
function impPlan(par){
  var F=flatP(par,"",{}),R={ch:[],ig:[],er:[],same:0},seen={};
  Object.keys(F).forEach(function(raw){
    var v=F[raw];
    if(IMPIGN[raw]){R.ig.push({l:raw,w:"se calcula solo"});return;}
    var k=IMPAL[raw]||raw,main=MAINK.indexOf(k)>-1,x=PDX[k];
    if(!main&&!x){R.er.push({l:raw,w:"parámetro desconocido"});return;}
    if(seen[k]){R.er.push({l:raw,w:"repetido ("+seen[k]+")"});return;}
    seen[k]=raw;
    var lab=main?MAINL[k]:x.l,old=main?S[k]:P(k),nv=null,w="",n,mn,mx,sv;
    if(k==="rnd"){
      sv=String(v).toLowerCase();
      nv=(v===true||v===1||sv==="1"||sv==="true"||sv==="sí"||sv==="si")?1:(v===false||v===0||sv==="0"||sv==="false"||sv==="no")?0:null;
      if(nv==null)w="debe ser sí o no (true o false)";
    }else if(main||(!x.tx&&!x.sel&&!x.hm)){
      n=toNum(v);mn=main?MAINR[k][0]:x.min;mx=main?MAINR[k][1]:x.max;
      if(n==null)w="debe ser un número";
      else if(n<mn||n>mx)w="fuera de rango ("+pshow(mn)+" a "+pshow(mx)+")"+((k==="pGkg"||k==="gCap")&&n<mn?": por debajo del suelo de seguridad":"");
      else nv=n;
    }else if(x.tx){
      if(typeof v!=="string"||!v.trim())w="debe ser un texto no vacío";else nv=v.trim().slice(0,400);
    }else if(x.sel){
      sv=String(v);
      if(!x.sel.some(function(o){return o[0]===sv;}))w="valor no válido (admitidos: "+x.sel.map(function(o){return o[0]+" = "+o[1];}).join(", ")+")";else nv=sv;
    }else{
      nv=normHM(v)||null;if(nv==null)w="debe ser una hora HH:MM";
    }
    if(w){R.er.push({l:lab+" ("+raw+")",w:w});return;}
    if(JSON.stringify(nv)===JSON.stringify(old)){R.same++;return;}
    R.ch.push({k:k,main:main,l:lab,u:main?MAINU[k]:(x.u||""),de:old,a:nv});
  });
  return R;
}
function parseImpObj(o){
  if(!o||typeof o!=="object"||Array.isArray(o))throw new Error("no es un objeto JSON");
  var t=o.tipo;
  if(t&&t!=="nutricion"&&t!=="AFF_parametros")throw new Error("el archivo es de tipo «"+t+"», no un archivo de parámetros");
  if(o.contenido&&o.contenido!=="parametros")throw new Error("el contenido «"+o.contenido+"» no es de parámetros");
  if(o.version!=null&&+o.version!==1)throw new Error("versión de formato no admitida ("+o.version+")");
  var par=o.parametros||o.parametros_motor;
  if(!par||typeof par!=="object"||Array.isArray(par)||!Object.keys(par).length)throw new Error("falta el objeto «parametros» con al menos un parámetro");
  return {par:par,mot:String(o.motivo==null?"":o.motivo).trim().slice(0,300),fe:/^\d{4}-\d{2}-\d{2}$/.test(o.fecha||"")?o.fecha:null};
}
function stageImp(o){
  var q=parseImpObj(o);
  IMP={par:q.par,plan:impPlan(q.par),mot:q.mot,fe:q.fe};IMPMSG="";renderImp();return IMP;
}
function renderImp(){
  var b=$("imBox"),h=IMPMSG;
  if(!IMP){
    if(S.imp.length)h+='<div class="lg" style="margin-top:12px"><b>Importaciones anteriores</b>'+S.imp.slice(-5).reverse().map(function(x){return "<div>"+dlab(x.f)+" · "+x.n+(x.n===1?" cambio":" cambios")+(x.m?" · "+esc(String(x.m).slice(0,80)):"")+"</div>";}).join("")+"</div>";
    b.innerHTML=h;$("imGo").disabled=true;return;
  }
  var R=IMP.plan;
  h+='<div class="note"><b>Importación pendiente</b>'+(IMP.fe?" · archivo del "+dlab(IMP.fe):"")+(IMP.mot?"<br>Motivo: "+esc(IMP.mot):"")+"</div>";
  if(R.er.length)h+='<div class="alert"><b>No se puede aplicar</b>: hay '+R.er.length+(R.er.length===1?" valor no válido":" valores no válidos")+". No se aplica nada hasta corregir el archivo.<br>"+R.er.map(function(x){return esc(x.l)+": "+esc(x.w);}).join("<br>")+"</div>";
  if(R.ch.length)h+='<div class="lg" style="margin-top:10px">'+R.ch.map(function(x){return "<div><b>"+esc(x.l)+"</b>: "+esc(fv(x.k,x.de))+" → <b>"+esc(fv(x.k,x.a))+"</b>"+(x.u?" "+esc(x.u):"")+"</div>";}).join("")+"</div>";
  else if(!R.er.length)h+='<div class="note">Sin cambios: todos los valores coinciden con los vigentes.</div>';
  if(R.same&&R.ch.length)h+='<p class="hint">'+R.same+(R.same===1?" valor ya coincide":" valores ya coinciden")+" con los vigentes.</p>";
  if(R.ig.length)h+='<p class="hint">Ignorado: '+R.ig.map(function(x){return esc(x.l)+" ("+esc(x.w)+")";}).join(", ")+".</p>";
  b.innerHTML=h;$("imGo").disabled=!(R.ch.length&&!R.er.length);
}
/* aplica la importación pendiente: se revalida contra los valores vigentes y cada cambio queda en el registro */
function impApply(){
  if(!IMP)return 0;
  var R=impPlan(IMP.par);IMP.plan=R;
  if(R.er.length||!R.ch.length){renderImp();return 0;}
  var td=iso(new Date()),mot=IMP.mot||"importado de Claude",keys=[];
  R.ch.forEach(function(x){
    if(x.main){S[x.k]=x.a;PREV[x.k]=x.a;}
    else{
      S.par[x.k]=x.a;
      if(x.k==="esc"){S.prog.escF=td;S.prog.hold=null;delete S.prog.msg;}
    }
    logPar(x.k,x.de,x.a,mot);keys.push(x.k);
  });
  S.imp.push({f:td,m:IMP.mot||null,n:R.ch.length,k:keys});if(S.imp.length>30)S.imp.splice(0,S.imp.length-30);
  var n=R.ch.length;
  IMP=null;$("imTx").value="";
  IMPMSG='<div class="note">Aplicados '+n+(n===1?" cambio":" cambios")+". Los días automáticos se han rehecho con los nuevos valores; quedan en «Últimos cambios».</div>"+shareMsg();
  syncPar();renderParLog();afterGlobal();renderImp();
  return n;
}
function extractJson(t){
  t=String(t||"").trim();
  if(!t)throw new Error("pega o carga un archivo JSON");
  try{return JSON.parse(t);}catch(e){}
  var a=t.indexOf("{"),b=t.lastIndexOf("}");
  if(a>-1&&b>a){try{return JSON.parse(t.slice(a,b+1));}catch(e2){throw new Error("JSON no válido: "+e2.message);}}
  throw new Error("no hay ningún JSON en el texto");
}
$("imRev").onclick=function(){
  try{stageImp(extractJson($("imTx").value));}
  catch(e){IMP=null;IMPMSG='<div class="alert">'+esc(e.message)+"</div>";renderImp();}
};
$("imFile").addEventListener("change",function(){
  var inp=this,f=inp.files&&inp.files[0];if(!f)return;
  var fr=new FileReader();
  fr.onload=function(){$("imTx").value=String(fr.result||"");inp.value="";$("imRev").onclick();};
  fr.onerror=function(){IMP=null;IMPMSG='<div class="alert">No se pudo leer el archivo.</div>';renderImp();};
  fr.readAsText(f);
});
$("imCl").onclick=function(){IMP=null;IMPMSG="";$("imTx").value="";renderImp();};
$("imGo").onclick=function(){if(!$("imGo").disabled)impApply();};
function fillFmt(){
  var EX='{\n "tipo": "nutricion",\n "contenido": "parametros",\n "version": 1,\n "fecha": "2026-12-20",\n "motivo": "Texto breve con la razón del cambio",\n "parametros": {\n  "esc": 65,\n  "dfDesc": 250,\n  "base_sin_entreno_kcal": 2450\n }\n}';
  $("imFmt").innerHTML='<div style="white-space:pre-wrap;font-family:var(--mono);font-size:11px;background:var(--inp);border-radius:12px;padding:10px;margin-top:8px">'+esc(EX)+'</div>'+
   '<p class="hint">Las claves son las de «parametros» del informe de periodo (las de Ajustes › Motor avanzado; los ajustes principales también con su nombre largo: peso_kg, base_sin_entreno_kcal, objetivo_semanal_pct, pct_ch_al_subir, pct_ch_al_bajar, redondeo_5g). Solo las que cambian. Cada valor se comprueba contra el rango del parámetro: uno fuera de rango, desconocido o por debajo de un suelo de seguridad (proteína 2,0 g/kg, grasa 0,8 g/kg) bloquea toda la importación. Se acepta también el objeto «parametros_motor» de un Resumen Semana. Nada se aplica hasta pulsar «Aplicar».</p>';
}

/* v186: si toca bajar el escalón, conserva lo editado en el día abierto y rehace las pautas automáticas */
function progRun(){
  if(!progCheck())return false;
  syncPar();renderParLog();afterGlobal();
  return true;
}

/* ---- Arranque ---- */
buildPar();syncPar();renderParLog();
if(progCheck()){syncPar();renderParLog();}
ensureWeek();enterDay(iso(new Date()));
setInputs();calc();
(function(){var r=rpLast();setRp(r[0],r[1]);rpInfo();fillFmt();renderImp();})();
var RT=0;
document.addEventListener("fz-log",function(){
  clearTimeout(RT);
  RT=setTimeout(function(){try{
    var ae=root.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
    var ch=progRun(),k=S.date;if(ensureWeek())ch=true;if(isAuto(k)&&ensureDay(k))ch=true;
    if(ch){reloadAuto();calc();}
  }catch(er){}},400);
});

function isParFile(o){return !!(o&&typeof o==="object"&&!Array.isArray(o)&&!Array.isArray(o.dias)&&(o.parametros||o.parametros_motor)&&(!o.tipo||o.tipo==="nutricion"||o.tipo==="AFF_parametros"));}
/* v187: el Planificador carga después: se repasa el fin del déficit cuando está todo */
function finRepaso(){
  try{
    var ae=root.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
    var ch=ensureWeek(),k=S.date;if(isAuto(k)&&ensureDay(k))ch=true;
    if(ch){reloadAuto();calc();}renderFin();
  }catch(e){}
}
if(document.readyState==="complete")setTimeout(finRepaso,0);else window.addEventListener("load",function(){setTimeout(finRepaso,0);});
function mantGuarda(){defGuarda();finAplica();}
window.NUT={
  noHago:noHago,
  /* v253: déficit o mantenimiento. estado(): {on, por:"mano"|"peso"|"fecha"|null, hasta, txt, fin} */
  mant:{
    estado:function(){var td=iso(new Date()),p=pesoFijado(),f=defFecha(),on=enMant(td),x=defOff(td);
      return {on:!!x,por:on?"mano":x?(p&&td>=p.d?"peso":"fecha"):null,hasta:on&&esFecha(S.mant.h)?S.mant.h:"",txt:x,fin:f?JSON.parse(JSON.stringify(f)):null,peso:p?JSON.parse(JSON.stringify(p)):null};},
    poner:function(h){var td=iso(new Date());if(h&&(!esFecha(h)||h<td))return false;S.mant={d:enMant(td)?S.mant.d:td,h:h||""};mantGuarda();return true;},
    quitar:function(){S.mant=null;mantGuarda();},
    /* tras un final automático: por peso, se reactiva; por fecha, hace falta un último día nuevo */
    reanudar:function(h){var td=iso(new Date()),p=pesoFijado();if(p&&td>=p.d){S.defPeso=null;S.defDesde=addDays(td,1);}
      if(h){if(!esFecha(h)||h<td)return false;S.defEnd=h;}S.mant=null;mantGuarda();return true;}},
  defs:function(){var o=JSON.parse(JSON.stringify(PDEF));MAINK.forEach(function(k){o[k]=DEF[k];});return o;},
  refresh:function(){try{progRun();finRepaso();calc()}catch(e){}},
  load:function(o,name){try{
    if(isParFile(o)){stageImp(o);return{ok:0,m:"parámetros recibidos: revísalos y pulsa «Aplicar» en Nutrición, Ajustes › Informe y cambios de Claude"};}
    loadPlan(o);var k=Object.keys(S.plan).sort();return{ok:1,m:"pauta cargada ("+k.length+" días, "+k[0]+" – "+k[k.length-1]+")"}}catch(e){return{ok:0,m:"no se pudo leer la pauta: "+e.message}}},
  info:function(){var k=Object.keys(S.plan).sort();return{n:k.length,desde:k[0]||null,hasta:k[k.length-1]||null,auto:k.filter(function(x){return S.plan[x].auto;}).length}},
  hora:function(d,k){var p=S.plan&&S.plan[d],c=p&&p.comidas&&p.comidas[k],h=c&&typeof c.hora==="string"?c.hora.trim():"";return /^([01]?\d|2[0-3]):[0-5]\d$/.test(h)?h:""},
  day:function(k){return fullSnap(k||S.date)},par:function(){return JSON.parse(JSON.stringify(S.par))},gen:function(k){return genDay(k)},sch:function(k){return schedule(k,dayLoad(k))},
  intra:function(k){var p=S.plan[k||S.date],I=p&&p.eng&&p.eng.in;return I?JSON.parse(JSON.stringify(I)):null},dig:function(k){return digDay(k||S.date)},prog:function(){return progEval(comLog())},
  imp:function(o,opt){try{
    var st=stageImp(o);
    if(opt&&opt.aplicar){var n=impApply();return n>0?{ok:1,n:n,m:"aplicados "+n+(n===1?" cambio":" cambios")}:{ok:0,n:0,m:st.plan.er.length?"hay valores no válidos":"no hay nada que aplicar",er:st.plan.er};}
    return {ok:1,n:st.plan.ch.length,same:st.plan.same,er:st.plan.er,ig:st.plan.ig,ch:JSON.parse(JSON.stringify(st.plan.ch)),mot:st.mot,m:"vista previa"};
  }catch(e){return {ok:0,m:e.message};}},
  informe:function(a,b){try{var R=informe(a,b);return R;}catch(e){return {ok:0,m:e.message};}},
  est:function(){return JSON.parse(JSON.stringify(EST))},
  /* v234: «Ruta a 90 g/h» (aff-ruta90.js). Solo lectura: la misma evaluación de la progresión, sin cambiar nada. */
  ruta:{
    base:function(){var R=progEval(comLog()),pr=S.prog||{},T=temporada();return {ec:R.ec,N:R.N,racha:R.racha,hold:R.hold,paso:+P("escStep")||5,cons:+P("progCons")||90,d2:+P("iD2"),dLargo:Math.max(+P("iD2"),+P("progLargoMin")),desde:+P("progLargoDesde"),msg:pr.msg||"",temporada:T.start||"",fase:faseA(),fecha:S.date};},
    dia:function(k){var q=dayEval(k,comLog());return q?JSON.parse(JSON.stringify(q)):null;},
    salidas:function(k){return actAll(k).map(function(a){return durOk(a)?+a.s:0;});},
    previstas:function(k){return sess(k,false).filter(function(x){return !/fuerza|gimnasio/i.test(x.n||"");}).map(function(x){return +x.s;});},
    /* día de una prueba por etapas (o dentro del modo etapas, que tampoco suma) */
    etapas:function(k){return etFrena(k)||bloques().some(function(b){return b&&b.stages&&b.stages.length>1&&k>=b.start&&k<=b.end;});}
  },
  _s:function(){return S}};
})();
