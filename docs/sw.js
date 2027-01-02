/* AFF · Temporada 2027 — service worker
   - Aplicación y datos (misma web): primero red, y si no hay conexión, la última copia guardada.
   - Fuentes de Google: primero caché (se guardan la primera vez que se abren con conexión).
   - datos/estado.json (v143): solo red, sin caché. Es el parte de la última descarga (aff-salud.js): sin conexión no debe enseñarse uno antiguo como si fuera de ahora.
   Para forzar una actualización de la caché, cambia el número de VERSION.
   v225: VERSION aff-v225; aff-planificador.js y aff-asistente.js ?v=225 (carga después de una prueba A). El resto, igual.
   v165: VERSION aff-v167; aff-pacing.js y aff-pacing.css nuevos (VPC, ?v=165): «Pacing» con GPX en Temporada (mejora E3). El resto, igual que v164.
   Historial anterior: ver sw.js de claude/v164/, claude/v163/ y claude/v161/. SHELL = lo que carga index.html, ni más ni menos.
   v193: VERSION aff-v193; Fuerza remodelada (aff-fuerza.js y .css), aff-planificador.js, aff-inicio.js y aff-nav.js con ?v=193. El resto, igual.
   v199: VERSION aff-v199; Avituallamiento «La ruta» (aff-avit-ruta.js y .css) y aff-autopauta.js ?v=199.
   v200: VERSION aff-v200; Bienestar «Hoy» (aff-bien-hoy.js y .css) y aff-nav.js ?v=200.
   v201: VERSION aff-v201; interruptores de Avituallamiento a su tamaño (aff-avit-ruta.css ?v=201).
   v202: VERSION aff-v202; Nutrición › Hoy «El día» (aff-nut-hoy.js y .css), aff-comidas.js y aff-cerrar.js ?v=202.
   v203: VERSION aff-v203; Calendario › Mensual «El perfil del mes» (aff-mensual.js y .css). El resto, igual.
   v222: VERSION aff-v222; aff-planificador.js ?v=222 (progresión de horas entre ciclos, 48 h tras una prueba y víspera de una C). El resto, igual.
   v217: VERSION aff-v217; rendimiento según el turno (aff-turnorend.js y .css nuevos; aff-sync ?v=217).
   v216: VERSION aff-v216; comparar temporadas (aff-comparar.js y .css nuevos; aff-cierre.js ?v=216).
   v215: VERSION aff-v215; ficha de prueba (aff-ficha.js y .css nuevos; aff-objetivos y aff-sync ?v=215). datos/series/ no se guarda en la caché.
   v214: VERSION aff-v214; aviso de ingesta baja (aff-ingesta.js y .css nuevos; aff-nutricion, aff-sync y aff-cierre ?v=214).
   v213: VERSION aff-v213; déficit según recuperación (aff-defrec.js y .css nuevos; aff-dia, aff-sync y aff-cierre ?v=213).
   v212: VERSION aff-v212; días libres seguidos (aff-huecos.js y .css nuevos; aff-planificador.js ?v=212, una línea de solo lectura).
   v211: VERSION aff-v211; hoja de ruta (aff-hoja.js y .css nuevos; aff-avit, aff-pacing, aff-inicio, aff-autopauta, aff-dia y aff-avit-ruta ?v=211).
   v210: VERSION aff-v210; Pacing nuevo con fuentes sobre el perfil (aff-pacing.js y .css ?v=210).
   v209: VERSION aff-v209; plan de sueño de las noches (aff-sueno.js y .css nuevos; aff-bien-hoy.js y aff-sync.js ?v=209).
   v208: VERSION aff-v208; Temporada › Plan, parte 1 (aff-plan.js y .css nuevos; aff-planificador.js y aff-veredicto.js ?v=208).
   v207: VERSION aff-v207; chequeo al levantarse (aff-chequeo.js y .css nuevos; aff-inicio, aff-bien-hoy, aff-sync, aff-cierre y aff-extras ?v=207).
   v206: VERSION aff-v206; «Hoy tengo menos tiempo» (aff-planificador.js y aff-envio.js ?v=206). El resto, igual.
   v205: VERSION aff-v205; Inicio «El panel» (aff-inicio.js y .css), aff-preparacion.js y aff-autopauta.js ?v=205.
   v204: VERSION aff-v204; Calendario › Diaria «La línea» (aff-calendario.js ?v=204 y aff-diaria.css). El resto, igual.
   v198: VERSION aff-v198; Temporada › Análisis › Niveles con nueva presentación.
   v197: VERSION aff-v197; Temporada › Análisis con nueva presentación (aff-analisis.js y .css).
   v196: VERSION aff-v196; nuevo Temporada › Objetivos (aff-objetivos.js y .css).
   v195: VERSION aff-v195; Temporada › Resumen (aff-resumen.js y .css).
   v194: VERSION aff-v194; Temporada en Análisis · Plan · Objetivos. SHELL pasa a una línea por recurso, igual que index.html (faltaban nueve y aff-nutricion.js iba con ?v=124).
 */
/* v218: VERSION aff-v218; «Comida fuera» (aff-fuera.js y .css nuevos); aff-nutricion.js, aff-comidas.js, aff-cerrar.js y aff-ingesta.js ?v=218. */
/* v219: VERSION aff-v219; aff-ingesta.js ?v=219 (línea de «Semana» fuera de la fila del anillo). */
/* v220: VERSION aff-v220; enlaces de la campana (aff-campana.js nuevo). */
/* v221: VERSION aff-v221; pauta única con bidones cargados y fuentes de Pacing (aff-avit, aff-hoja, aff-pacing y aff-avit-ruta ?v=221). */
/* v230: VERSION aff-v230; aviso de 48 h tras una prueba B o C y víspera de una C (aff-planificador.js y aff-plan.js ?v=230). */
/* v223: VERSION aff-v223; «Preparar ciclo» en 4 pasos (aff-asistente.js nuevo) y panel «Acciones del ciclo» (aff-plan.js y .css, aff-planificador.js ?v=223). */
/* v224: VERSION aff-v224; fuera el formulario anterior y la tarjeta de simulación de envío. */
/* v226: VERSION aff-v226; vuelta tras un parón (aff-paron.js nuevo); aff-planificador.js, aff-asistente.js y aff-inicio.js ?v=226. */
/* v227: VERSION aff-v227; carga de partida del ciclo nuevo tras un parón; aff-planificador.js, aff-asistente.js y aff-paron.js ?v=227. */
/* v232: VERSION aff-v232; sudoración real, fase 1 (aff-sudor.js y .css nuevos; aff-inicio y aff-sync ?v=232). */
/* v233: VERSION aff-v233; sudoración fase 2 (agua en la pauta) y separación de «Tu sudoración». */
/* v234: VERSION aff-v234; Ruta a 90 g/h (aff-ruta90.js y .css nuevos; aff-nutricion.js ?v=234). */
/* v236: VERSION aff-v236; CH/h en Durabilidad (M1): aff-durabilidad.js y .css, aff-sync.js y aff-cierre.js ?v=236. */
/* v235: VERSION aff-v235; «Quitar esta pauta» en Avituallamiento y al quitar el GPX en Pacing. */
/* v237: VERSION aff-v237; RPE esperado frente a real (M3): aff-esfuerzo.js y .css nuevos; aff-inicio.js ?v=237. */
/* v238: VERSION aff-v238; datos cifrados (aff-cifra.js y configurar.html nuevos; aff-core.js ?v=238 sin datos personales). La caché guarda los datos cifrados. */
/* v239: VERSION aff-v239; kJ de los tests (aff-libre.js nuevo) e intra del Paso y de 2-2 h 30 (aff-nutricion, datos, dia e inicio ?v=239). */
/* v240: VERSION aff-v240; noches, víspera del ciclo y cambio de semana en el planificador (M5: aff-planificador.js ?v=240). */
/* v241: VERSION aff-v241; la calidad sale aunque no haya día limpio, con aviso, aceptar, reducir o Z2 (aff-planificador.js y aff-plan.js ?v=241). */
/* v242: VERSION aff-v242; aceptar vale solo para los motivos vistos, replanificar con mala recuperación, test de FTP en día limpio y segunda calidad solo en día limpio (aff-planificador.js y aff-veredicto.js ?v=242). */
/* v243: VERSION aff-v243; gasto real estimado, fase 1 (aff-gasto.js nuevo; aff-ingesta.js y aff-sync.js ?v=243). */
/* v244: VERSION aff-v244; excluir días sueltos en el gasto real (aff-gasto.js ?v=244). */
/* v245: VERSION aff-v245; gasto real, fase 2: «Aplicar» y «Dejar» (aff-gasto.js ?v=245). */
/* v246: VERSION aff-v246; «Press lap» antes de cada serie en el texto para Intervals (aff-planificador.js ?v=246). */
/* v247: VERSION aff-v247; la descarga de fuerza no cuenta en la progresión y pide parar en el RIR (aff-planificador.js y aff-fuerza.js ?v=247). */
/* v248: VERSION aff-v248; sectores propios (aff-sectores.js y .css nuevos; aff-enviar.js, aff-mensual.js y aff-sync.js ?v=248). */
/* v249: VERSION aff-v249; lectura directa de Intervals (aff-directo.js y .css nuevos; aff-sync, aff-esfuerzo, aff-sudor, aff-turnorend y aff-ficha ?v=249). */
/* v250: VERSION aff-v250; la lectura directa incluye las sesiones previstas del ciclo y se lanza al aplicar en Intervals (aff-directo.js, aff-enviar.js y aff-nutricion.js ?v=250). */
/* v251: VERSION aff-v251; Nutrición › Hoy simplificada (aff-nut-hoy.js y .css, aff-comidas.js, aff-uso.js y aff-dia.js ?v=251). */
/* v252: VERSION aff-v252; Nutrición › Historial (aff-nut-hist.js y .css nuevos); aff-nav, aff-nutri, aff-nut-hoy, aff-ingesta, aff-uso, aff-sync y aff-cierre ?v=252. */
/* v253: VERSION aff-v253; Nutrición › Ajustes y mantenimiento (aff-ajustes.js y .css nuevos); aff-nutricion, aff-nav, aff-nutri, aff-peso, aff-nut-hoy y aff-nut-hist ?v=253. */
/* v254: VERSION aff-v254; peso con referencias en Historial e informe solo en Ajustes (aff-nut-hist.js y .css, aff-ajustes.js y aff-nutricion.js ?v=254). */
/* v255: VERSION aff-v255; las pruebas cuentan solas en Nutrición (aff-pruebas.js nuevo; aff-nutricion.js, aff-nut-hoy.js y aff-inicio.js ?v=255). */
/* v256: VERSION aff-v256; las pruebas se ajustan como cualquier salida, sin techos (aff-nutricion.js y aff-nut-hoy.js ?v=256). */
/* v257: VERSION aff-v257; TSS estimado de las pruebas en el Planificador y carrera prevista en la revisión semanal (aff-planificador, aff-plan y aff-veredicto ?v=257). */
/* v258: VERSION aff-v258; la evaluación del ciclo deja fuera las pruebas B y C, como las A (aff-planificador.js ?v=258). */
/* v259: VERSION aff-v259; Rutas (M15, fase 1): aff-rutas.js y .css nuevos; aff-objetivos, aff-pacing, aff-sectores y aff-sync ?v=259. */
/* v260: VERSION aff-v260; ruta de la sesión con avisos por km (aff-sesruta.js y .css nuevos; aff-rutas, aff-pacing, aff-hoja, aff-avit, aff-autopauta y aff-sync ?v=260). */
/* v261: VERSION aff-v261; Salud de los datos con una descarga al día (aff-salud.js ?v=261). */
/* v262: VERSION aff-v262; sector tramo a tramo y recortado de una ruta, avisos por km con el tiempo «aprox.» (aff-rutas y aff-sesruta ?v=262). */
/* v263: VERSION aff-v263; Sectores: lista con buscador y favoritos, perfil y gráficas de cada paso (aff-sectores.js y .css, aff-rutas.js y aff-sync.js ?v=263). */
/* v264: VERSION aff-v264; copia de seguridad y cierre (aff-copia.js y .css nuevos; aff-extras, aff-cierre, aff-sectores y aff-fuerza ?v=264; configurar.html). */
/* v265: VERSION aff-v265; Rutas: lista con buscador y favoritas, ficha con perfil y mapa unidos, reparto y subidas (aff-rutas.js y .css, aff-sectores.js ?v=265). */
/* v266: VERSION aff-v266; tiempo estimado al crear una ruta y creador con iconos (aff-rutas.js y .css ?v=266). */
/* v267: VERSION aff-v267; puertos tras un sube y baja y recuento de las rutas guardadas (aff-pacing.js y aff-rutas.js ?v=267). */
/* v268: VERSION aff-v268; subidas de una salida tras un sube y baja (aff-sectores.js ?v=268). */
/* v271: VERSION aff-v271; botones tipo icono en Nutrición (M24, entrega 1): aff-botones.js y .css nuevos; aff-comidas, aff-calordia, aff-avit-ruta y aff-sesruta ?v=271. */
/* v272: VERSION aff-v272; botones tipo icono en Temporada sin Plan (M24, entrega 2): aff-botones.js y .css, aff-rutas, aff-sectores y aff-pacing ?v=272. */
/* v273: VERSION aff-v274; botones tipo icono en Inicio, Calendario, Fuerza, Bienestar y Settings (M24, entrega 3): aff-botones.js y .css ?v=273. */
/* v275: VERSION aff-v275; recuento provisional de M23 (aff-prevcuenta.js ?v=275). */
/* v276: VERSION aff-v276; Inicio espera al sueño de anoche y «Restaurar» quita la sustituta aunque se haya movido (aff-planificador.js, aff-preparacion.js, aff-inicio.js y aff-directo.js ?v=276). */
/* v277: VERSION aff-v277; «Enviar a Intervals» puede borrar la sesión de hoy descartada y sin hacer (aff-enviar.js ?v=277). */
/* v278: VERSION aff-v278; reúne v276 y v277 en un ZIP instalable (aff-planificador, aff-preparacion, aff-inicio, aff-directo y aff-enviar ?v=278). */
/* v279: VERSION aff-v279; una sesión sustituida y su Z2 cuentan como una en la revisión semanal (aff-planificador.js y aff-veredicto.js ?v=279). */
/* v280: VERSION aff-v280; «Restaurar» una sesión movida desde un día ya pasado la devuelve al día en que estaba (aff-planificador.js y aff-paron.js ?v=280). */
/* v281: VERSION aff-v281; el aviso de parón no desaparece sin explicación y «Deshacer» incluye la vuelta aceptada (aff-paron.js y aff-planificador.js ?v=281). */
/* v282: VERSION aff-v282; tests a Z2 durante la vuelta y días reales de parón en la carga de partida (aff-paron.js ?v=282). */
/* v283: VERSION aff-v283; las 8 semanas del test de FTP se cuentan hasta la semana de descarga (aff-planificador.js ?v=283). */
/* v284: VERSION aff-v284; Nutrición descuenta lo cancelado en el Planificador y la fuerza tiene «No lo hago» (aff-planificador, aff-nutricion, aff-nut-hoy, aff-horasesion y aff-botones ?v=284). */
/* v285: VERSION aff-v285; la evaluación del ciclo cuenta lo cancelado como no hecho (aff-planificador.js ?v=285). */
/* v286: VERSION aff-v286; Inicio no muestra lo cancelado en el Planificador (aff-inicio.js ?v=286). */
/* v287: VERSION aff-v287; lo cancelado en el Planificador, también en Calendario, proyección, meteo, ruta de la sesión y avisos del día (aff-planificador, aff-calendario, aff-mensual .js y .css, aff-proyeccion, aff-meteo, aff-sesruta y aff-dia ?v=287). */
/* v288: VERSION aff-v288; lo previsto sale del Planificador en toda la app (aff-previsto.js nuevo; aff-envio, aff-planificador, aff-nutricion, aff-nut-hoy, aff-inicio, aff-calendario, aff-mensual, aff-pantallas, aff-proyeccion, aff-sesruta y aff-dia ?v=288). */
/* v289: VERSION aff-v289; revisión del Planificador, primera parte (aff-planificador.js y aff-veredicto.js ?v=289). */
/* v290: VERSION aff-v290; revisión del Planificador, segunda parte: cumplimiento por sesiones, último día y replanificar (aff-planificador.js y aff-asistente.js ?v=290). */
const VERSION='aff-v290',SHELL=['aff-prevcuenta.js?v=275','aff-botones.js?v=284','aff-botones.css?v=274','aff-calordia.js?v=271','aff-calordia.css?v=271',
 './',
 'index.html',
 'manifest.webmanifest',
 'icon-192.png',
 'icon-512.png',
 'aff.css?v=125',
 'aff-ui.css?v=95',
 'aff-avit-ui.css?v=107',
 'aff-skin-b.css?v=114',
 'aff-nav.css?v=115',
 'aff-inicio.css?v=205',
 'aff-calendario.css?v=117',
 'aff-nutri.css?v=123',
 'aff-nufix.css?v=128',
 'aff-comidas.css?v=132',
 'aff-bienestar.css?v=130',
 'aff-fuerza.css?v=228',
 'aff-temporada.css?v=194',
 'aff-niveles.css?v=136',
 'aff-planificador.css?v=129',
 'aff-settings.css?v=125',
 'aff-tactil.css?v=147',
 'aff-preparacion.css?v=153',
 'aff-progresion.css?v=155',
 'aff-z2.css?v=174',
 'aff-veredicto.css?v=156',
 'aff-plan.css?v=224',
 'aff-plan.js?v=257',
 'aff-asistente.js?v=290',
 'aff-turnobase.css?v=157',
 'aff-durabilidad.css?v=236',
 'aff-capacidades.css?v=164',
 'aff-pacing.css?v=210',
 'aff-hoja.css?v=211',
 'aff-calor.css?v=194',
 'aff-resumen.css?v=195',
 'aff-objetivos.css?v=196',
 'aff-analisis.css?v=198',
 'aff-avit-ruta.css?v=235',
 'aff-log.js?v=143',
 'aff-base.js?v=69',
 'aff-ui.js?v=96',
 'aff-core.js?v=238',
 'aff-cifra.js?v=238','configurar.html',
 'aff-upfix.js?v=119',
 'aff-pantallas.js?v=288',
 'aff-evt.js?v=111',
 'aff-datos.js?v=239',
 'aff-libre.js?v=239',
 'aff-calfix.js?v=83',
 'aff-proyeccion.js?v=288',
 'aff-pruebas.js?v=255',
 'aff-nutricion.js?v=288',
 'aff-hecfix.js?v=122',
 'aff-alimentos.js?v=69',
 'aff-avit-ui.js?v=107',
 'aff-avit.js?v=270',
 'aff-planificador.js?v=290',
 'aff-paron.js?v=282',
 'aff-avit-plan.js?v=235',
 'aff-skin.js?v=95',
 'aff-dia.js?v=288',
 'aff-comidas.js?v=271',
 'aff-claves.js?v=140',
 'aff-copia.js?v=270','aff-copia.css?v=264',
 'aff-extras.js?v=264',
 'aff-sync.js?v=270',
 'aff-cierre.js?v=264',
 'aff-turnos.js?v=231',
 'aff-bienestar.js?v=130',
 'aff-calendario.js?v=288',
 'aff-nutri.js?v=253',
 'aff-nufix.js?v=128',
 'aff-rotulos.js?v=141',
 'aff-peso.js?v=253',
 'aff-salud.js?v=261',
 'aff-fuerza.js?v=264',
 'aff-temporada.js?v=198',
 'aff-progresion.js?v=155',
 'aff-z2.js?v=197',
 'aff-settings.js?v=125',
 'aff-nav.js?v=253',
 'aff-niveles.js?v=194',
 'aff-nivplan.js?v=137',
 'aff-niveles-motivo.js?v=144',
 'aff-inicio.js?v=288',
 'aff-preparacion.js?v=278',
 'aff-veredicto.js?v=289',
 'aff-turnobase.js?v=157',
 'aff-horasesion.js?v=284',
 'aff-cambiodia.js?v=161',
 'aff-durabilidad.js?v=236',
 'aff-capacidades.js?v=164',
 'aff-pacing.js?v=272',
 'aff-hoja.js?v=270',
 'aff-envio.js?v=288','aff-previsto.js?v=288',
 'aff-enviar.js?v=278',
 'aff-calor.js?v=194',
 'aff-cerrar.js?v=218',
 'aff-uso.js?v=252',
 'aff-autopauta.js?v=270',
 'aff-resumen.js?v=196',
 'aff-objetivos.js?v=259',
 'aff-analisis.js?v=198',
 'aff-avit-ruta.js?v=271',
 'aff-bien-hoy.js?v=209','aff-bien-hoy.css?v=231',
 'aff-nut-hoy.js?v=288','aff-nut-hoy.css?v=251','aff-nut-hist.js?v=254','aff-nut-hist.css?v=254','aff-ajustes.js?v=254','aff-ajustes.css?v=253',
 'aff-mensual.js?v=288','aff-mensual.css?v=287',
 'aff-diaria.css?v=204',
 'aff-chequeo.js?v=207','aff-chequeo.css?v=207',
 'aff-sueno.js?v=209','aff-sueno.css?v=209',
 'aff-huecos.js?v=212','aff-huecos.css?v=212',
 'aff-defrec.js?v=213','aff-defrec.css?v=213',
 'aff-ingesta.js?v=252','aff-ingesta.css?v=214',
 'aff-ficha.js?v=249',
 'aff-comparar.js?v=216','aff-ficha.css?v=215',
 'aff-comparar.css?v=216',
 'aff-turnorend.js?v=249',
 'aff-gasto.js?v=245',
 'aff-campana.js?v=220','aff-turnorend.css?v=217','aff-sudor.js?v=249','aff-sudor.css?v=233',
 'aff-ruta90.js?v=234','aff-ruta90.css?v=234',
 'aff-fuera.js?v=218','aff-fuera.css?v=218',
 'aff-esfuerzo.js?v=249','aff-esfuerzo.css?v=237',
 'aff-sectores.js?v=272','aff-sectores.css?v=264',
 'aff-directo.js?v=278','aff-directo.css?v=249',
 'aff-rutas.js?v=272','aff-rutas.css?v=266','aff-sesruta.js?v=288','aff-sesruta.css?v=262','aff-meteo.js?v=287','aff-meteo.css?v=269'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>h))));return}
 if(u.origin!==self.location.origin)return;
 if(/\/datos\/estado\.json$/.test(u.pathname)){e.respondWith(fetch(r));return}
 /* v215: las series de las salidas no se guardan para usar sin conexión (lo necesario queda en la ficha) */
 if(/\/datos\/series\//.test(u.pathname)){e.respondWith(fetch(r));return}
 e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const cp=x.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return x})
  .catch(()=>caches.match(r).then(h=>h||(r.mode==='navigate'?(caches.match('index.html').then(i=>i||caches.match('./'))):undefined)||new Response('Sin conexión',{status:503,statusText:'Sin conexión'}))))});
