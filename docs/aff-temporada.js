/* AFF · aff-temporada.js (v124, fase 1.14g) — pestañas de Temporada: Forma · Rendimiento · Planificador · Pruebas (maquetas «Temporada-…»)
   No toca aff-core.js, aff-pantallas.js, aff-proyeccion.js, aff-planificador.js ni la pantalla de Pruebas: reorganiza lo que ya han dibujado.
   - Forma (#p3): «Evolución de la forma», «Proyección» y «Plan vs realizado» quedan arriba; TSS por semana, Totales, Media mensual y Por semanas pasan a un desplegable
     «Más datos de la temporada» (cerrado por defecto: siguen ahí, nada se ha quitado).
   - Rendimiento (#p6): SOLO CONSULTA. Añade «Evolución del FTP» (gráfica y registros, copiados en solo lectura del registro de Settings) y un botón que lleva a Settings,
     donde se añaden y se corrigen los tests (#ftpreg, #fd, #fk, #f20, #ff, #fadd siguen allí, sin tocar). «Mejores potencias»: cada valor cuya actividad conoce la web
     (AFFDATA.marca, de aff-datos.js) lleva su fecha y un enlace a la actividad en Intervals.icu; los valores de perfil sin actividad se marcan «perfil», sin enlace.
   - Planificador (#p13): solo piel (aff-temporada.css). Los enlaces a Calendario › Turnos ya los trae el propio Planificador desde la v117.
   - Pruebas (#p2): solo piel y presentación: bloque de fecha, prioridad a la derecha y etapas en fichas. Crear, editar y borrar pruebas no cambia.
   API: AFFTEMP {version}. Si algo falla, cada pantalla queda como la dejó la v123. */
(function(){try{
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dLab=iso=>/^\d{4}-\d{2}-\d{2}$/.test(iso||'')?(+iso.slice(8))+' '+MES[+iso.slice(5,7)-1]+(iso.slice(0,4)!==String(new Date().getFullYear())?' '+iso.slice(0,4):''):'';
const title=c=>{const h=c&&c.querySelector&&c.querySelector('h2');return h?h.textContent.trim():''};
const OPEN={more:false};

/* ---------- Forma ---------- */
const MOVE=['TSS por semana','Totales de la temporada','Media mensual','Por semanas'];
function groupForma(){
 const el=$('cyc');if(!el||el.querySelector('.tp-more'))return;
 const mv=[...el.children].filter(c=>c.tagName==='SECTION'&&MOVE.includes(title(c)));
 if(!mv.length)return;
 const d=document.createElement('details');d.className='card tp-more';d.open=OPEN.more;
 d.innerHTML='<summary><span>Más datos de la temporada<small>TSS por semana · totales · media mensual · por semanas</small></span></summary><div class="tp-mb"></div>';
 const b=d.querySelector('.tp-mb');mv.forEach(s=>b.appendChild(s));
 el.appendChild(d);
 d.addEventListener('toggle',()=>{OPEN.more=d.open})}
{const c0=window.cycles;if(typeof c0==='function')window.cycles=function(){const r=c0.apply(this,arguments);try{groupForma()}catch(e){console.error('aff-temporada (Forma)',e)}return r}}

/* ---------- Rendimiento (solo consulta) ---------- */
const SEG={'5 s':5,'1 min':60,'5 min':300,'10 min':600,'20 min':1200,'60 min':3600};
function postRend(){
 const r=$('rend');if(!r||!r.children.length||r.querySelector('[data-tp-r]'))return;
 const cards=[...r.querySelectorAll(':scope>section.pn-card')];
 const by=t=>cards.find(c=>title(c)===t);
 const vig=by('FTP vigente');
 /* Evolución del FTP: copia de solo lectura de lo que dibuja rend() en Settings (#ftpreg) */
 const src=document.querySelector('#ftpreg .pn-card');
 if(src&&vig){
  const cp=src.cloneNode(true);
  cp.querySelectorAll('button,[data-del],input,select,textarea,[id]').forEach(x=>{if(x.tagName==='BUTTON'||x.hasAttribute('data-del'))x.remove();else x.removeAttribute('id')});
  const sec=document.createElement('section');sec.className='card pn-card';sec.dataset.tpR='ftp';
  sec.innerHTML='<div class="pn-h"><h2>Evolución del FTP</h2><span>un punto por registro</span></div>';
  [...cp.children].forEach(x=>sec.appendChild(x));
  sec.insertAdjacentHTML('beforeend','<p class="pn-note">Test: FTP = 95 % del mejor 20′. Los registros se añaden y se corrigen en Settings; aquí solo se consultan.</p><button type="button" class="tp-btn" data-tp-go="ftp">Registrar un test en Settings</button>');
  vig.insertAdjacentElement('afterend',sec)}
 else r.insertAdjacentHTML('afterbegin','<i data-tp-r="x" hidden></i>');
 /* Mejores potencias: fecha y enlace a la actividad */
 const mp=by('Mejores potencias');
 if(mp){
  const act=window.AFFDATA&&UP.ren&&UP.ren.act;
  mp.querySelectorAll('tbody tr').forEach(tr=>{
   const seg=SEG[tr.cells[0]&&tr.cells[0].textContent.trim()];if(!seg)return;
   [[1,'h'],[2,'t'],[3,'u']].forEach(([i,b])=>{
    const td=tr.cells[i];if(!td)return;const v=parseInt(td.textContent,10);if(!isFinite(v))return;
    const m=act?AFFDATA.marca(b,seg):null;
    if(m&&m.v===v&&m.id){
     const lab=m.f?dLab(m.f):'actividad';
     td.innerHTML=v+'<a class="tp-lk" href="https://intervals.icu/activities/'+encodeURIComponent(m.id)+'" target="_blank" rel="noopener" aria-label="Abrir en Intervals.icu la actividad de '+v+' W'+(m.f?' del '+esc(lab):'')+'">'+esc(lab)+' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>'}
    else if(b==='h'&&act)td.insertAdjacentHTML('beforeend','<small class="tp-pf">perfil</small>')})});
  if(act)mp.insertAdjacentHTML('beforeend','<p class="pn-note" style="margin-top:0">Cada valor con fecha enlaza con su actividad en Intervals.icu. «perfil»: marca de tu perfil sin actividad asociada.</p>')}
 r.insertAdjacentHTML('beforeend','<i data-tp-r="done" hidden></i>')}
{const r0=window.rend;if(typeof r0==='function')window.rend=function(){const x=r0.apply(this,arguments);try{postRend()}catch(e){console.error('aff-temporada (Rendimiento)',e)}return x}}
document.addEventListener('aff-datos',e=>{if(e.detail&&e.detail.tipo==='rendimiento'){try{if(typeof window.rend==='function')window.rend()}catch(x){console.error('aff-temporada',x)}}});
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-tp-go="ftp"]');if(!g)return;
 if(window.AFFNAV)AFFNAV.go(8);else if(typeof tab==='function')tab(8);
 setTimeout(()=>{const t=$('ftpreg');if(t)t.scrollIntoView({block:'start'})},120)});

/* ---------- Pruebas (presentación) ---------- */
function postPruebas(){
 const s=$('season');if(!s)return;
 const list=s.querySelector(':scope>.card.kp');if(!list||list.dataset.tp)return;
 list.dataset.tp='1';
 list.querySelectorAll(':scope>.ev').forEach(ev=>{
  const pr=ev.querySelector('.pr'),body=ev.children[1],d=ev.querySelector('.d');if(!body)return;
  const sm=[...body.querySelectorAll(':scope>small')];
  const m=/^(\d{1,2})\s+([a-zñ]{3})/i.exec((sm[0]&&sm[0].textContent)||'');
  if(m)ev.insertAdjacentHTML('afterbegin','<span class="tp-db" aria-hidden="true"><b>'+m[1]+'</b><small>'+m[2].toLowerCase()+'</small></span>');
  /* etapas en fichas */
  const st=sm.filter(x=>/^Etapa\s+\d+/i.test(x.textContent));
  if(st.length){
   const g=document.createElement('div');g.className='tp-stg';st[0].before(g);
   st.forEach(x=>{const t=/^Etapa\s+(\d+):\s*(.*)$/i.exec(x.textContent.trim()),f=document.createElement('div');f.className='tp-stt';
    const parts=t?t[2].split(' · '):[x.textContent],pend=/pendiente/i.test(x.textContent);
    const dt=parts.find(p=>/^\d{1,2}\s+[a-zñ]{3}/i.test(p))||'',rest=parts.slice(1).filter(p=>p!==dt);
    f.innerHTML='<b>Etapa '+(t?t[1]:'')+'</b><span>'+(pend?'Pendiente':esc(rest.join(' · ')||'—'))+'</span><small>'+esc(dt.replace(/\s\d{4}$/,''))+'</small>';
    g.appendChild(f);x.remove()})}
  /* prioridad y días a la derecha */
  if(pr&&d){const rt=document.createElement('div');rt.className='tp-rt';rt.appendChild(pr);rt.appendChild(d);ev.appendChild(rt)}});
}
{const sn=$('season');if(sn){try{new MutationObserver(()=>{try{postPruebas()}catch(e){console.error('aff-temporada (Pruebas)',e)}}).observe(sn,{childList:true})}catch(e){}}
 try{postPruebas()}catch(e){console.error('aff-temporada (Pruebas)',e)}}

window.AFFTEMP={version:'v124'};
try{groupForma()}catch(e){console.error('aff-temporada',e)}
try{postRend()}catch(e){console.error('aff-temporada',e)}
}catch(e){try{console.error('aff-temporada (aff-temporada.js)',e)}catch(x){}}})();
