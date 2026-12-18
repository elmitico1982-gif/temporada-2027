/* AFF · Temporada 2027 — service worker
   - Aplicación y datos (misma web): primero red, y si no hay conexión, la última copia guardada.
   - Fuentes de Google: primero caché (se guardan la primera vez que se abren con conexión).
   - datos/estado.json (v143): solo red, sin caché. Es el parte de la última descarga (aff-salud.js): sin conexión no debe enseñarse uno antiguo como si fuera de ahora.
   Para forzar una actualización de la caché, cambia el número de VERSION.
   v161: VERSION aff-v164; aff-cambiodia.js nuevo (VCD, ?v=161): el panel de Comidas y «Nutrición de hoy» siguen al día que abres en Nutrición (antes se quedaban con el día anterior). No toca ningún otro archivo. El resto, igual que v159.
   v159: VERSION aff-v163; aff-planificador.js sube a ?v=159 (VP; Preparación diaria, entrega 6: latestReadiness() alineado con AFFPREP, el mismo estado de recuperación que Inicio). ENGINE sigue en 53. El resto, igual que v158.
   v158: VERSION aff-v162; aff-planificador.js sube a ?v=158 (VP; hora por sesión, Fase 1 de DISEÑO_Escritura_Intervals) y aff-horasesion.js es nuevo (VHS, ?v=158): Nutrición y Calendario › Diaria leen la hora del Planificador. La web sigue sin escribir en Intervals. El resto, igual que v157.
   v157: VERSION aff-v161; aff-turnobase.js y aff-turnobase.css nuevos (VTB, ?v=157): bases de HRV, FC en reposo y sueño por tipo de turno en Bienestar › Por turno y respuesta individual a la carga en Rendimiento (Preparación diaria, entrega 5; solo lectura). El resto, igual que v156.
   v156: VERSION aff-v160; aff-veredicto.js y aff-veredicto.css nuevos (VVE, ?v=156): tarjeta «Veredicto del ciclo» en Temporada › Planificador (Preparación diaria, entrega 4; solo lectura). El resto, igual que v155.
   v155: VERSION aff-v159; aff-progresion.js y aff-progresion.css nuevos (VPG, ?v=155): panel «Progresión» en Temporada › Forma (Preparación diaria, entrega 3; solo lectura). datos/progresion.json lo pide la web con fetch (no va en SHELL). El resto, igual que v154.
   v154: VERSION aff-v158; aff-planificador.js sube a ?v=154 (VP; Preparación diaria, entrega 2: propuestas Aplicar/Descartar en el Planificador). aff-preparacion.js y aff-preparacion.css siguen en ?v=153. El resto, igual que v153.
   v153: VERSION aff-v157; aff-preparacion.js y aff-preparacion.css nuevos (VPP, ?v=153): línea de encaje de la sesión de hoy en Inicio (Preparación diaria, entrega 1; solo lectura). El resto, igual que v152.
   v152: VERSION aff-v156; aff-planificador.js sube a ?v=152 (VP; base de carga desde el ciclo anterior: media real de las semanas 1–3 cuando la ventana de 14+28 días arrastra la descarga). El resto, igual que v151.
   v151: VERSION aff-v155; aff-planificador.js sube a ?v=151 (VP; aviso «valora adelantar la descarga» en la campana y en la revisión semanal; solo aviso). El resto, igual que v150.
   v150: VERSION aff-v154; aff-planificador.js sube a ?v=150 (VP; datos de carga caducados: TSB nulo, progresión ampliada desactivada y aviso). El resto, igual que v147.
   v147: VERSION aff-v153; aff-tactil.css nuevo (VTC, ?v=147): zonas táctiles ≥ 44 px. El resto, igual que v146.
   v146: VERSION aff-v152; aff-core.js sube a ?v=146 (VC; sin bloque de tema, sin #mtog/#sidebar). El resto, igual que v145.
   v145: VERSION aff-v151; aff-core.js sube a ?v=145 (VC; alerts() con ad() y sin interpCard()). El resto, igual que v144.
   v144: VERSION aff-v150; aff-niveles-motivo.js nuevo (VNM, ?v=144). El resto, igual que v143.
   v143: VERSION aff-v149; aff-log.js (VLG) y aff-salud.js (VSA) nuevos, ?v=143; datos/estado.json va siempre a la red. El resto, igual que v142.
   v142: VERSION aff-v148; aff-peso.js nuevo (VPE, ?v=142). El resto, igual que v141.
   v141: VERSION aff-v147; aff-rotulos.js nuevo (VRO, ?v=141). El resto, igual que v140.
   v140: VERSION aff-v146; aff-claves.js nuevo (VKY, ?v=140); aff-extras.js (VXE), aff-sync.js (VS) y aff-cierre.js (VZ) suben a ?v=140 (copia completa con todas las claves). El resto, igual que v139.
   v139: VERSION aff-v145; aff-planificador.js sube a ?v=139 (VP; corrige el formulario Disponibilidad y turnos). El resto, igual que v138.
   v138: VERSION aff-v144; aff-planificador.js sube a ?v=138 (VP; dosis de calidad por nivel de zona, mejora 1.8 b1). El resto, igual que v137.
   v137: VERSION aff-v143; aff-nivplan.js nuevo (VNP, ?v=137). El resto, igual que v136.
   v136: VERSION aff-v142; aff-niveles.js/.css (VNV) y aff-cierre.js (VZ) suben a ?v=136. El resto, igual que v135.
   v135: VERSION aff-v141; aff-niveles.css y aff-niveles.js nuevos (VNV, ?v=135). El resto, igual que v132.
   v132: VERSION aff-v140; aff-comidas.js sube a ?v=132 y aff-comidas.css es nuevo (los dos con VM, ?v=132). El resto, igual que v131.
   v131: VERSION aff-v139; aff-datos.js nuevo a ?v=131 (V31). El resto, igual que v130.
   v129: VERSION aff-v137; aff-planificador.js y aff-planificador.css nuevos a ?v=129 (VP y VR). El resto, igual que v128.
   v128 (1.14j): VERSION aff-v136 (aff-v135 la usó la v127); aff-nufix.css y aff-nufix.js nuevos (VN, ?v=128); aff-planificador.js a ?v=127 (VP, de la v127).
   v126 (1.14i): VERSION aff-v134; aff-inicio.css y aff-inicio.js suben a ?v=126 (VL, constante solo de Inicio). El resto, igual que v125. SHELL = lo que carga index.html, ni más ni menos. */
const VERSION='aff-v164',V='?v=69',VC='?v=146',VP='?v=159',VR='?v=129',VA='?v=107',VF='?v=83',VV='?v=107',VY='?v=89',VD='?v=113',VM='?v=132',VU='?v=95',VJ='?v=96',VB='?v=114',VK='?v=95',VS='?v=140',VE='?v=111',VZ='?v=140',VT='?v=117',VQ='?v=108',VI='?v=107',VH='?v=115',VL='?v=126',VN='?v=128',VW='?v=117',VX='?v=119',VG='?v=123',VO='?v=122',V4='?v=124',V30='?v=130',V31='?v=131',V5='?v=125',VNV='?v=136',VNP='?v=137',VKY='?v=140',VXE='?v=140',VRO='?v=141',VPE='?v=142',VLG='?v=143',VSA='?v=143',VNM='?v=144',VTC='?v=147',VPP='?v=153',VPG='?v=155',VVE='?v=156',VTB='?v=157',VHS='?v=158',VCD='?v=161',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','aff.css'+V5,'aff-ui.css'+VU,'aff-avit-ui.css'+VI,'aff-skin-b.css'+VB,'aff-nav.css'+VH,'aff-inicio.css'+VL,'aff-calendario.css'+VW,'aff-nutri.css'+VG,'aff-nufix.css'+VN,'aff-comidas.css'+VM,'aff-bienestar.css'+V30,'aff-fuerza.css'+V4,'aff-temporada.css'+V4,'aff-niveles.css'+VNV,'aff-planificador.css'+VR,'aff-settings.css'+V5,'aff-tactil.css'+VTC,'aff-preparacion.css'+VPP,'aff-progresion.css'+VPG,'aff-veredicto.css'+VVE,'aff-turnobase.css'+VTB,'aff-log.js'+VLG,'aff-base.js'+V,'aff-ui.js'+VJ,'aff-skin.js'+VK,'aff-core.js'+VC,'aff-upfix.js'+VX,'aff-pantallas.js'+VQ,'aff-evt.js'+VE,'aff-datos.js'+V31,'aff-calfix.js'+VF,'aff-proyeccion.js'+VY,'aff-nutricion.js'+V4,'aff-hecfix.js'+VO,'aff-alimentos.js'+V,'aff-avit-ui.js'+VI,'aff-avit.js'+VA,'aff-planificador.js'+VP,'aff-avit-plan.js'+VV,'aff-dia.js'+VD,'aff-comidas.js'+VM,'aff-claves.js'+VKY,'aff-extras.js'+VXE,'aff-sync.js'+VS,'aff-cierre.js'+VZ,'aff-turnos.js'+VT,'aff-bienestar.js'+V30,'aff-calendario.js'+VW,'aff-nutri.js'+VG,'aff-nufix.js'+VN,'aff-rotulos.js'+VRO,'aff-peso.js'+VPE,'aff-salud.js'+VSA,'aff-fuerza.js'+V4,'aff-temporada.js'+V4,'aff-progresion.js'+VPG,'aff-settings.js'+V5,'aff-nav.js'+V5,'aff-niveles.js'+VNV,'aff-nivplan.js'+VNP,'aff-niveles-motivo.js'+VNM,'aff-inicio.js'+VL,'aff-preparacion.js'+VPP,'aff-veredicto.js'+VVE,'aff-turnobase.js'+VTB,'aff-horasesion.js'+VHS,'aff-cambiodia.js'+VCD];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>h))));return}
 if(u.origin!==self.location.origin)return;
 if(/\/datos\/estado\.json$/.test(u.pathname)){e.respondWith(fetch(r));return}
 e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return x})
  .catch(()=>caches.match(r).then(h=>h||(r.mode==='navigate'?(caches.match('index.html').then(i=>i||caches.match('./'))):undefined)||new Response('Sin conexión',{status:503,statusText:'Sin conexión'}))))});
