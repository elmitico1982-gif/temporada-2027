/* AFF · aff-prevcuenta.js (v275, M23 · recuento, PROVISIONAL) — ¿acierta la previsión de esfuerzo? SOLO LECTURA: no guarda nada,
   no escribe en Intervals y no toca Inicio, el plan ni M3. Tarjeta en Temporada › Análisis › Rendimiento.
   Para desactivarlo: quitar su línea de index.html.
   Cada salida con sesión prevista y RPE se predice solo con las anteriores (mediana del RPE de las parecidas; umbrales de AFFESF.cfg):
   A = previsto con previsto · B = IF real de las anteriores dividido por la relación real/previsto propia (desde 5 emparejadas)
   Simple = mediana del RPE de todas las anteriores de su grupo. */
(function(){'use strict';try{
if(window.AFFPREVC)return;
const ABAND=.7,MINREL=5;
const num=v=>typeof v==='number'&&isFinite(v);
const med=a=>{const v=a.filter(num).sort((x,y)=>x-y),n=v.length;return n?(n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2):null};
const media=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const F=(x,d)=>num(x)?x.toLocaleString('es-ES',{maximumFractionDigits:d==null?1:d}):'—';
const ifPlan=(tss,s)=>tss>0&&s>0?Math.sqrt(tss/100/(s/3600)):null;
const qZonas=(a,z)=>Array.isArray(a.zonas_pot)&&a.zonas_pot.length>=7&&a.segundos>0?a.zonas_pot.slice(3,7).reduce((s,x)=>s+(+x||0),0)/a.segundos>=z:null;
const qBloques=(B,z)=>{const t=B.reduce((s,b)=>s+b.segundos,0);return t>0?B.filter(b=>b.zona>=4).reduce((s,b)=>s+b.segundos,0)/t>=z:null};

/* acts = calendario.actividades; plan = {id de actividad: {nombre, bloques}} leído de Intervals (puede ir vacío) */
function contar(acts,plan,desde,cfg){
 const B=(acts||[]).filter(a=>a&&a.tipo==='bici'&&a.fecha&&(!desde||a.fecha>=desde)).map((a,i)=>({a,i}))
  .sort((x,y)=>x.a.fecha.localeCompare(y.a.fecha)||String(x.a.hora||'').localeCompare(String(y.a.hora||''))||x.i-y.i).map(x=>x.a);
 const prev=[],filas=[],n={bici:B.length,sinRpe:0,sinPlan:0,excluidas:0,abandonadas:0,sinDatos:0};
 const cerca=(i,s,i0,s0)=>Math.round(Math.abs(i-i0)*1000)<=Math.round(cfg.IF*1000)&&Math.abs(s/s0-1)<=cfg.DUR+1e-9;
 const mediana=P=>P.length>=cfg.MIN?med(P.map(x=>x.rpe)):null;
 B.forEach(a=>{
  const p=plan[String(a.id)]||null,rpe=num(a.rpe)&&a.rpe>0?a.rpe:null,qr=qZonas(a,cfg.ZMIN);
  const ip=ifPlan(a.tss_plan,a.segundos_plan),ir=num(a.if)&&a.if>0?a.if:null;
  const fuera=/test|rampa|prueba|etapa/i.test((a.nombre||'')+' '+((p&&p.nombre)||''))||/race|carrera/i.test(String(a.subtipo||''));
  const aband=a.segundos_plan>0&&a.segundos<ABAND*a.segundos_plan;
  if(rpe==null){n.sinRpe++;return}
  if(fuera){n.excluidas++;return}
  if(ir==null||!(a.segundos>0)||qr==null){n.sinDatos++;return}
  const rel=prev.filter(x=>x.ip!=null).map(x=>x.ir/x.ip),k=rel.length>=MINREL?med(rel):null;
  if(ip==null)n.sinPlan++;
  else{
   const qb=p&&p.bloques&&p.bloques.length?qBloques(p.bloques,cfg.ZMIN):null,q=qb!=null?qb:qr,s=a.segundos_plan,G=prev.filter(x=>x.q===q);
   const PA=G.filter(x=>x.ip!=null&&cerca(x.ip,x.sp,ip,s)),PB=k?G.filter(x=>cerca(x.ir/k,x.s,ip,s)):[];
   filas.push({fecha:a.fecha,rod:a.rodillo?1:0,q,qb,qr,ip,ir,sp:s,s:a.segundos,ftp:num(a.ftp)?a.ftp:null,rpe,
    A:mediana(PA),nA:PA.length,B:mediana(PB),nB:PB.length,S:mediana(G),Am:mediana(PA.filter(x=>x.rod===(a.rodillo?1:0)))})}
  if(aband)n.abandonadas++;else prev.push({q:qr,ip,ir,sp:a.segundos_plan,s:a.segundos,rpe,rod:a.rodillo?1:0})});
 const rel=filas.map(x=>x.ir/x.ip);
 return{n,filas,rel:med(rel)}}

function medir(filas,c){
 const P=filas.filter(f=>f[c]!=null),e=P.map(f=>Math.abs(f.rpe-f[c]));
 return{total:filas.length,con:P.length,cob:filas.length?P.length/filas.length:0,err:media(e),graves:e.filter(x=>x>=2).length,
  simple:media(P.filter(f=>f.S!=null).map(f=>Math.abs(f.rpe-f.S)))}}
function resumen(R){
 const g=c=>({todo:medir(R.filas,c),calidad:medir(R.filas.filter(f=>f.q),c),resto:medir(R.filas.filter(f=>!f.q),c),ult:medir(R.filas.slice(-10),c)});
 const V={A:g('A'),B:g('B')};
 const pasa=m=>m.con>0&&m.cob>=.5&&m.err<=1&&m.simple!=null&&m.err<m.simple;
 const cand=['A','B'].filter(c=>V[c].todo.con).sort((a,b)=>V[a].todo.err-V[b].todo.err||V[b].todo.con-V[a].todo.con);
 const via=cand.find(c=>pasa(V[c].todo))||cand[0]||null;
 const rpe={};R.filas.forEach(f=>{rpe[f.rpe]=(rpe[f.rpe]||0)+1});
 return{V,via,pasa:!!via&&pasa(V[via].todo),rpe}}

const VIA={A:'A · previsto con previsto',B:'B · real corregido'};
const linea=m=>m.con+' de '+m.total+(m.con?' · error '+F(m.err,2)+' (simple '+F(m.simple,2)+') · '+m.graves+' por 2 o más':'');
function texto(R,M,info){
 const n=R.n,L=['M23 · recuento v275',info,
  'Bici '+n.bici+' · evaluables '+R.filas.length+' · sin RPE '+n.sinRpe+' · sin plan '+n.sinPlan+' · test o prueba '+n.excluidas+' · sin datos '+n.sinDatos+' · abandonadas '+n.abandonadas,
  'IF real/previsto (mediana) '+F(R.rel,3),
  'Grupo previsto distinto del real: '+R.filas.filter(f=>f.qb!=null&&f.qb!==f.qr).length+' de '+R.filas.filter(f=>f.qb!=null).length,
  'Rodillo '+R.filas.filter(f=>f.rod).length+' · carretera '+R.filas.filter(f=>!f.rod).length+' · A solo mismo entorno: '+linea(medir(R.filas,'Am')),
  'FTP '+[...new Set(R.filas.map(f=>f.ftp).filter(Boolean))].join(', '),
  'RPE '+Object.keys(M.rpe).sort((a,b)=>a-b).map(k=>k+':'+M.rpe[k]).join(' ')];
 ['A','B'].forEach(c=>{const v=M.V[c];L.push(VIA[c],' todo '+linea(v.todo),' calidad '+linea(v.calidad),' resto '+linea(v.resto),' últimas 10 '+linea(v.ult))});
 L.push('Resultado: '+(M.pasa?'PASA con '+M.via:'NO pasa'),'fecha;calidad;rodillo;IFprev;IFreal;minPrev;minReal;RPE;A;nA;B;nB;simple');
 const c=x=>x==null?'':String(Math.round(x*100)/100);
 R.filas.forEach(f=>L.push([f.fecha,f.q?1:0,f.rod,c(f.ip),c(f.ir),Math.round(f.sp/60),Math.round(f.s/60),f.rpe,c(f.A),f.nA,c(f.B),f.nB,c(f.S)].join(';')));
 return L.join('\n')}

/* ---------- lectura ---------- */
const mas=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const hoy=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
/* pasos de las sesiones previstas pasadas (no vienen en calendario.json): solo GET, con la clave de este dispositivo */
async function leerPlan(desde){
 const out={};if(!window.AFFENVIAR||!AFFENVIAR.leer||!window.AFFDIRECTO||!desde)return out;
 for(let a=desde;a<=hoy();a=mas(a,60)){
  const b=mas(a,59)<hoy()?mas(a,59):hoy(),E=await AFFENVIAR.leer('/events?oldest='+a+'&newest='+b);
  if(!Array.isArray(E))throw new Error('respuesta');
  /* convertir() descarta las emparejadas: se le pasan sin el emparejamiento */
  const pl=AFFDIRECTO.conv.convertir([],E.map(e=>Object.assign({},e,{paired_activity_id:null})),[],'0000-00-00').plan;
  const por={};pl.forEach(x=>{por[x.id]=x});
  E.forEach(e=>{if(!e.paired_activity_id)return;const x=por[String(e.id)];
   out[String(e.paired_activity_id)]={nombre:String(e.name||''),bloques:x?x.bloques:[]}})}
 return out}

/* ---------- tarjeta ---------- */
const $=i=>document.getElementById(i);
let TXT='',HTML='',OCU=false,MSG='';
async function calcular(){
 if(OCU)return;OCU=true;MSG='';HTML='<p class="an-n">Calculando…</p>';TXT='';pinta();
 try{
  if(!window.AFFESF)throw new Error('Falta aff-esfuerzo.js.');
  const r=await fetch('datos/calendario.json',{cache:'no-store'}),j=r.ok?await r.json():null;
  if(!j||!Array.isArray(j.actividades))throw new Error('No se ha podido leer datos/calendario.json.');
  let desde='';try{desde=typeof SEASON0==='string'?SEASON0:''}catch(e){}
  let plan={},info='Pasos previstos: leídos de Intervals';
  try{plan=await leerPlan(desde||j.desde);if(!Object.keys(plan).length)info='Pasos previstos: ninguno (grupo por zonas reales)'}
  catch(e){plan={};info='Pasos previstos: no leídos (grupo por zonas reales)'}
  const R=contar(j.actividades,plan,desde,AFFESF.cfg),M=resumen(R);TXT=texto(R,M,info);
  const m=M.via?M.V[M.via].todo:null;
  HTML=!m?'<p class="pv-k">Sin ninguna previsión posible todavía</p><p class="an-n">'+R.filas.length+' salidas evaluables.</p>'
   :'<p class="pv-k">'+(M.pasa?'Acierta lo suficiente':'Todavía no')+'</p><dl>'
    +'<div><dt>Con previsión</dt><dd>'+m.con+' de '+m.total+' (mínimo, la mitad)</dd></div>'
    +'<div><dt>Error medio</dt><dd>'+F(m.err,2)+' puntos (máximo 1)</dd></div>'
    +'<div><dt>Regla simple</dt><dd>'+F(m.simple,2)+' puntos (hay que mejorarla)</dd></div>'
    +'<div><dt>Fallan por 2 o más</dt><dd>'+m.graves+'</dd></div>'
    +'<div><dt>Mejor cálculo</dt><dd>'+VIA[M.via]+'</dd></div></dl>';
  HTML+='<p class="an-n">'+info+'.</p>'}
 catch(e){HTML='<p class="an-n">'+((e&&e.message)||'No se ha podido calcular.')+'</p>'}
 OCU=false;pinta()}
function copiar(){
 const mal=()=>{const e=$('pvT');if(e){e.hidden=false;e.value=TXT;e.focus();e.select()}MSG='Cópialo del recuadro.';const m=$('pvM');if(m)m.textContent=MSG};
 const bien=()=>{MSG='Copiado. Pégalo en el chat.';const m=$('pvM');if(m)m.textContent=MSG};
 try{navigator.clipboard.writeText(TXT).then(bien,mal)}catch(e){mal()}}
function pinta(){
 const p=$('p6');if(!p)return;
 let e=$('anPrevC');
 if(!e){e=document.createElement('div');e.id='anPrevC';e.className='an-r card an-card';p.appendChild(e);
  const s=document.createElement('style');s.textContent='#p6.an-on #anPrevC{order:8}#anPrevC p{margin:0}#anPrevC .pv-k{font-size:15px;font-weight:600}#anPrevC dl{margin:0;font-size:13px}#anPrevC dl>div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid #E8E6EF}#anPrevC dt{color:var(--mute);flex:none}#anPrevC dd{margin:0;text-align:right;min-width:0}#anPrevC button{min-height:44px;width:100%;border:0;border-radius:22px;background:#EEECF5;color:#1D1B24;font:inherit;font-size:15px;font-weight:600;cursor:pointer}#anPrevC textarea{width:100%;box-sizing:border-box;height:140px;font-size:12px}';
  document.head.appendChild(s);
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-pv]');if(!b)return;if(b.dataset.pv==='calc')calcular();else copiar()})}
 e.innerHTML='<div class="an-h"><h2>¿Acierta la previsión?</h2></div><p class="an-n">Prueba con tus salidas: cada una se predice solo con las anteriores. No cambia nada.</p>'+HTML
  +'<button type="button" data-pv="calc">'+(TXT?'Volver a calcular':'Calcular')+'</button>'+(TXT?'<button type="button" data-pv="copia">Copiar resultado</button>':'')
  +'<p class="an-n" id="pvM" role="status">'+MSG+'</p><textarea id="pvT" hidden readonly aria-label="Resultado del recuento"></textarea>'}
window.AFFPREVC={version:'v275',contar,resumen,texto,calcular};
pinta();
}catch(e){try{console.error('Recuento (aff-prevcuenta.js)',e)}catch(x){}}})();
