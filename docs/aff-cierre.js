/* AFF · v136 · Cierre de temporada (ajuste 2.7, paso 3; v136: niveles de progresión de la mejora 1.8)
   Tarjeta «Cierre de temporada» en Settings (#cierre). No toca aff-core.js salvo dos enganches (alerta de la campana y
   no revertir el inicio de temporada mientras config.json no se haya cambiado).
   Flujo: 1) archivo JSON (mismo formato que «Copia de seguridad completa», se puede restaurar con «Restaurar copia»),
   2) resumen imprimible (Guardar como PDF) y en .md para Claude / 03_Historial, 3) «Cerrar temporada»: guarda la foto de
   arranque, borra lo que ya no hace falta y fija el inicio de la nueva temporada. El cierre nunca es automático.
   v136: si existe window.AFFNIV (aff-niveles.js), el archivo lleva aff_archivo.niveles, el resumen (.md y PDF) una sección «Niveles de progresión»
   y la tabla de borrado una fila con sus salidas. Los niveles de la temporada que se cierra pasan solos a UP.niv.hist cuando la web arranca con el inicio nuevo
   y la temporada nueva empieza de cero (lo hace aff-niveles.js). Sin AFFNIV este módulo funciona exactamente como en la v100.
   v216: al cerrar se guarda en seasonConfig.cerradas el objetivo A de la temporada, y la tarjeta da el contenido completo de
   datos/anteriores.json (lo que lee «Comparar temporadas»). Sin temporadas cerradas no pide ni muestra nada nuevo.
   v140: las claves del archivo (aff_backup.claves) salen de aff-claves.js (window.AFFKEYS), igual que la copia completa de Settings: así el archivo lleva también
   los ajustes de Niveles, los pasos, el inicio de temporada, etc. Sin aff-claves.js, la lista de 15 claves de siempre. Lo demás, igual que la v136. */
/* v264: la guarda del cierre compara por apartados todo lo que registras (AFFCOPIA.huella), no solo tres tamaños; «Se queda para la temporada nueva»; sectores en el
   archivo, el PDF y el .md; al cerrar se guardan las potencias en seasonConfig.cerradas y la última carga, la máxima y el 1RM de cada ejercicio en UP.arranque. */
(function(){
 const host=document.getElementById('cierre');
 if(!host||typeof UP==='undefined'||typeof SEASON0==='undefined')return;
 const KEYS=['upl','fz2','lts','ftpreg','chk','avit','cmpf','theme','foods','foodsts','comidas','comidasts','recalc-nutri-v1','aa-avit-v1','aff-cycle-planner-v1'];
 /* v140: lista de claves del archivo (la de aff-claves.js; si no está, la de siempre) */
 const KEYS_NOW=()=>{try{if(window.AFFKEYS&&typeof AFFKEYS.list==='function')return AFFKEYS.list()}catch(e){}return KEYS};
 const ISO=/^\d{4}-\d{2}-\d{2}$/,DAY=864e5,MK='aff-cierre-v1',AK='aff-arch-v1',KEEP_DAYS=56,MEAL_DAYS=14;
 const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const lj=(k,d)=>{try{const v=JSON.parse(ls(k)||'null');return v==null?d:v}catch(e){return d}};
 const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const u=iso=>Date.parse(iso+'T00:00:00Z');
 const addD=(iso,n)=>new Date(u(iso)+n*DAY).toISOString().slice(0,10);
 const diffD=(a,b)=>Math.round((u(a)-u(b))/DAY);
 const fl=iso=>new Date(iso+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'});
 const fs=iso=>new Date(iso+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
 const nf=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});
 const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const num=v=>typeof v==='number'&&isFinite(v);
 const avg=a=>{const v=a.filter(num);return v.length?v.reduce((p,c)=>p+c,0)/v.length:null};
 const sumI=(r,i)=>r.reduce((s,x)=>s+(+x[i]||0),0);
 const rr=(x,d)=>x==null||!isFinite(x)?null:Math.round(x*10**(d||0))/10**(d||0);
 const seasonEnd=()=>{const c=UP.seasonConfig;return c&&ISO.test(String(c.end||''))?c.end:null};
 const idxB=iso=>Math.round((u(iso)-B0)/DAY);
 const biAt=(arr,i)=>(arr&&i>=0&&i<arr.length)?arr[i]:null;
 /* v136: niveles de progresión (aff-niveles.js). Si no está o falla, devuelve el valor por defecto y todo sigue igual que antes. */
 const NIV=(f,d)=>{try{return window.AFFNIV&&typeof AFFNIV[f]==='function'?AFFNIV[f]():d}catch(e){return d}};

 /* ---------- fecha del último dato ---------- */
 function lastDate(){
  let m='';
  ((UP.cal&&UP.cal.act)||[]).forEach(a=>{if(a&&a.d&&a.d>m&&a.d<=today())m=a.d});
  RD.forEach(r=>{if(r[0]>m&&r[0]<=today())m=r[0]});OT.forEach(r=>{if(r[0]>m&&r[0]<=today())m=r[0]});
  if(typeof DU==='string'&&ISO.test(DU)&&DU>m&&DU<=today())m=DU;
  return m||today()}

 /* ---------- resumen de la temporada (con lo cargado en este dispositivo) ---------- */
 function fuerza(){
  const L=(typeof LG==='object'&&LG)||{},ses=[];
  Object.keys(L).forEach(key=>{const m=/^w(\d+)([AB])$/.exec(key);if(!m)return;const s=L[key],ex=((s&&s.ex)||[]).filter(e=>[e.s,e.r,e.k].every(num));if(ex.length)ses.push({o:+m[1]*2+(m[2]==='B'?1:0),d:(s&&s.d)||'',ex})});
  ses.sort((a,b)=>a.o-b.o);
  const por={};let series=0;
  ses.forEach(s=>s.ex.forEach(e=>{series+=e.s;(por[e.n]=por[e.n]||[]).push({d:s.d,k:e.k,s:e.s,r:e.r,i:num(e.i)?e.i:null})}));
  const ej=Object.keys(por).map(n=>{const l=por[n],mx=l.reduce((a,b)=>b.k>a.k?b:a,l[0]);return{n,primera:l[0],maxima:mx,ultima:l[l.length-1],sesiones:l.length}});
  return{sesiones:ses.length,series,ejercicios:ej}}
 function resumen(){
  const s0=SEASON0,ref=lastDate(),hasta=ref<s0?s0:ref,rd=RD.filter(r=>r[0]>=s0&&r[0]<=hasta),ot=OT.filter(r=>r[0]>=s0&&r[0]<=hasta);
  const dias=Math.max(1,diffD(hasta,s0)+1),sem=dias/7;
  const hOf=t=>ot.filter(r=>r[1]===t).reduce((s,r)=>s+r[2]/3600,0),hB=sumI(rd,2)/3600,hF=hOf('F'),hC=hOf('C'),hO=hOf('O');
  const semanas=[];for(let k=0;k<Math.max(1,Math.floor(diffD(hasta,s0)/7)+1);k++){const a=addD(s0,k*7),b=addD(a,6),r=rd.filter(x=>x[0]>=a&&x[0]<=b);semanas.push({n:k+1,desde:a,km:rr(sumI(r,1)),h:rr(sumI(r,2)/3600,1),desnivel:rr(sumI(r,3)),tss:rr(sumI(r,4)),salidas:r.length})}
  const meses={};rd.forEach(r=>{const k=r[0].slice(0,7),m=meses[k]||(meses[k]={mes:k,km:0,h:0,desnivel:0,salidas:0});m.km+=r[1];m.h+=r[2]/3600;m.desnivel+=r[3];m.salidas++});
  const nC=FIT.ctl.length;let pk=0;for(let i=1;i<nC;i++)if(FIT.ctl[i]>FIT.ctl[pk])pk=i;
  const iso=i=>new Date(FD0+i*DAY).toISOString().slice(0,10);
  const ctl=nC&&FIT.ctl[0]>0?{pico:rr(FIT.ctl[pk],1),fecha_pico:iso(pk),inicial:rr(FIT.ctl[0],1),final:rr(FIT.ctl[nC-1],1),atl_final:rr(FIT.atl[nC-1],1),fecha_final:iso(nC-1)}:null;
  const reg=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),antes=reg.filter(x=>x.d<s0).pop(),ftp=reg.filter(x=>x.d>=s0);
  if(antes)ftp.unshift(Object.assign({},antes,{previo:true}));
  const ev=(typeof EV!=='undefined'&&Array.isArray(EV))?EV:[];
  const carreras=((UP.cal&&UP.cal.act)||[]).filter(a=>a.st==='carrera'&&a.d>=s0&&a.d<=hasta).map(a=>{const e=ev.find(x=>x[1]===a.d);return{fecha:a.d,nombre:a.n,prioridad:e?e[3]:null,km:a.km,desnivel:a.de,segundos:a.s,tss:a.tss,pot_media:a.pm,pot_norm:a.np}});
  const pruebasPend=ev.filter(x=>x[1]>hasta).map(x=>({fecha:x[1],nombre:x[0],prioridad:x[3]}));
  const bi0=Math.max(0,idxB(s0)),bi1=Math.min(BI.hrv.length-1,idxB(hasta));
  const sl=(a)=>a.slice(bi0,bi1+1),vals=a=>sl(a).filter(num);
  const w=vals(BI.w);
  const bienestar={dias:Math.max(0,bi1-bi0+1),hrv:rr(avg(sl(BI.hrv)),1),fc_reposo:rr(avg(sl(BI.rhr)),1),sueno_h:rr(avg(sl(BI.sl)),2),peso_inicio:w.length?w[0]:null,peso_fin:w.length?w[w.length-1]:null};
  const conPlan=((UP.cal&&UP.cal.act)||[]).filter(a=>a.d>=s0&&a.d<=hasta&&num(a.tp)&&a.tp>0&&num(a.tss));
  const cumpl=conPlan.length?rr(sumI(conPlan.map(a=>[a.tss]),0)/sumI(conPlan.map(a=>[a.tp]),0)*100,0):null;
  return{temporada:TEMP_L,inicio:s0,fin_planificada:seasonEnd(),datos_hasta:hasta,dias,semanas_n:rr(sem,1),
   totales:{km:rr(sumI(rd,1)),horas_bici:rr(hB,1),horas_fuerza:rr(hF,1),horas_caminatas:rr(hC,1),horas_otras:rr(hO,1),horas_total:rr(hB+hF+hC+hO,1),salidas_bici:rd.length,desnivel_m:rr(sumI(rd,3)),tss:rr(sumI(rd,4)),
    km_semana:rr(sumI(rd,1)/sem),horas_bici_semana:rr(hB/sem,1),tss_semana:rr(sumI(rd,4)/sem),desnivel_semana:rr(sumI(rd,3)/sem),cumplimiento_tss_pct:cumpl},
   carga_ctl:ctl,semanas,meses:Object.keys(meses).sort().map(k=>{const m=meses[k];return{mes:k,km:rr(m.km),h:rr(m.h,1),desnivel:rr(m.desnivel),salidas:m.salidas}}),
   ftp:ftp.map(x=>({fecha:x.d,ftp:x.ftp,kg:x.kg,w_kg:rr(x.ftp/x.kg,2),tipo:x.t||'Test',previo:!!x.previo})),
   potencias:{temporada:PC.t,u45:PC.u,historico:PC.h,eftp:EFT},
   carreras,pruebas_pendientes:pruebasPend,fuerza:fuerza(),bienestar,sectores:marcasSect()}}
 const marcasSect=()=>{try{return AFFCOPIA.marcas(SEASON0,today())}catch(e){return[]}};
 const tms=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};

 /* ---------- foto de arranque (lo que se conserva para la temporada siguiente) ---------- */
 function foto(){
  const ref=lastDate(),w0=addD(ref,-(KEEP_DAYS-1)),rd=RD.filter(r=>r[0]>=w0&&r[0]<=ref),semanas=[];
  /* las semanas anteriores al inicio de temporada no tienen datos en la web: se marcan sin datos y no entran en las medias */
  for(let j=0;j<8;j++){const a=addD(w0,j*7),b=addD(a,6),r=rd.filter(x=>x[0]>=a&&x[0]<=b),sd=a<SEASON0;semanas.push(sd?{desde:a,hasta:b,tss:null,h:null,km:null,salidas:null,sin_datos:true}:{desde:a,hasta:b,tss:rr(sumI(r,4)),h:rr(sumI(r,2)/3600,1),km:rr(sumI(r,1)),salidas:r.length})}
  const last4=semanas.slice(4).filter(x=>!x.sin_datos),conDatos=semanas.filter(x=>!x.sin_datos),lg=rd.slice().sort((a,b)=>b[2]-a[2])[0];
  const n=FIT.ctl.length,iso=i=>new Date(FD0+i*DAY).toISOString().slice(0,10);
  const reg=FREG.slice().sort((a,b)=>a.d<b.d?-1:1),f=reg[reg.length-1];
  const b0=idxB(addD(ref,-27)),b1=idxB(ref),sl=a=>a.slice(Math.max(0,b0),b1+1);
  /* v264: con la máxima y el 1RM; lo de temporadas anteriores se conserva en los ejercicios que no has vuelto a registrar */
  const rm=n=>{try{const r=AFFSETS.rmNames.includes(n)?AFFSETS.rm(LG,n):null;return r&&r.last?{rm:r.last.v,rm_fecha:r.last.date||null}:{}}catch(e){return{}}};
  const fz=fuerza().ejercicios.map(e=>Object.assign({ejercicio:e.n,kg:e.ultima.k,series:e.ultima.s,reps:e.ultima.r,rir:e.ultima.i,fecha:e.ultima.d||null,max_kg:e.maxima.k,max_fecha:e.maxima.d||null,temporada:TEMP_L.replace('Temporada','Temp.')},rm(e.n)));
  const fzA=UP.arranque&&UP.arranque.fuerza_ultimas_cargas;if(Array.isArray(fzA))fzA.forEach(x=>{if(x&&x.ejercicio&&!fz.some(y=>y.ejercicio===x.ejercicio))fz.push(x)});
  return{referencia:ref,temporada_anterior:{inicio:SEASON0,fin:seasonEnd()},
   ctl_atl_ultimo_dia:n&&FIT.ctl[0]>0?{fecha:iso(n-1),ctl:rr(FIT.ctl[n-1],1),atl:rr(FIT.atl[n-1],1),nota:'Solo referencia: el CTL real sale de Intervals en la fecha de inicio'}:null,
   carga_8_semanas:semanas,media_tss_semana_4:rr(avg(last4.map(s=>s.tss))),media_tss_semana_8:rr(avg(conDatos.map(s=>s.tss))),semanas_con_datos_8:conDatos.length,media_horas_bici_semana_4:rr(avg(last4.map(s=>s.h)),1),
   salida_mas_larga_8_semanas:lg?{fecha:lg[0],km:rr(lg[1],1),horas:rr(lg[2]/3600,1),desnivel_m:rr(lg[3])}:null,
   ftp:f?{ftp:f.ftp,kg:f.kg,w_kg:rr(f.ftp/f.kg,2),fecha:f.d,tipo:f.t||'Test'}:null,eftp:EFT&&EFT.valor?{valor:EFT.valor,fecha:EFT.fecha}:null,
   bienestar_28_dias:{hrv:rr(avg(sl(BI.hrv)),1),fc_reposo:rr(avg(sl(BI.rhr)),1),sueno_h:rr(avg(sl(BI.sl)),2),peso:rr(avg(sl(BI.w)),1)},
   fuerza_ultimas_cargas:fz,planificador:'El estado del Planificador (disponibilidad, aprendizaje, objetivos) se conserva sin cambios'}}

 /* ---------- archivo ---------- */
 function archivo(){
  const claves={};KEYS_NOW().forEach(k=>{const v=ls(k);if(v!=null)claves[k]=v});
  return{aff_backup:1,app:'AFF Temporada 2027',fecha:new Date().toISOString(),claves,
   aff_archivo:{tipo:'cierre_temporada',version:1,temporada:TEMP_L,inicio:SEASON0,fin_planificada:seasonEnd(),datos_hasta:lastDate(),resumen:resumen(),foto_arranque:foto(),niveles:NIV('cierre',null)}}}
 const fp=()=>window.AFFCOPIA?AFFCOPIA.huella():null;
 /* v264: qué ha cambiado desde el archivo. [] = al día; null = no hay archivo que valga */
 const viejo=()=>{const a=lj(AK,null);return a&&window.AFFCOPIA?AFFCOPIA.cambios(a.fp):null};
 function bajar(nombre,texto,mime){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:mime}));a.download=nombre;document.body.appendChild(a);a.click();
  setTimeout(()=>{try{URL.revokeObjectURL(a.href)}catch(e){}a.remove()},1500)}
 const nomBase=()=>'AFF_'+TEMP_L.replace(/\s+/g,'_')+'_'+today();

 /* ---------- documentos de resumen ---------- */
 function mdTabla(h,rows){return '| '+h.join(' | ')+' |\n|'+h.map(()=>'---').join('|')+'|\n'+rows.map(r=>'| '+r.map(x=>x==null||x===''?'—':String(x)).join(' | ')+' |').join('\n')+'\n'}
 function resumenMd(R,F){
  const T=R.totales,B=R.bienestar;let m='# '+R.temporada+' · resumen de cierre\n\n';
  m+='Inicio: '+R.inicio+' · Fin planificado: '+(R.fin_planificada||'sin definir')+' · Datos hasta: '+R.datos_hasta+' ('+R.dias+' días, '+nf(R.semanas_n,1)+' semanas).\nGenerado con los datos cargados en la web; no incluye lo que no se haya importado de Intervals.\n\n';
  m+='## Totales\n'+mdTabla(['Concepto','Valor'],[['Km bici',nf(T.km)],['Horas de bici',nf(T.horas_bici,1)],['Horas totales (bici, fuerza, caminatas)',nf(T.horas_total,1)],['Salidas de bici',T.salidas_bici],['Desnivel (m)',nf(T.desnivel_m)],['TSS de bici',nf(T.tss)],['Km / semana',nf(T.km_semana)],['Horas bici / semana',nf(T.horas_bici_semana,1)],['TSS / semana',nf(T.tss_semana)],['Cumplimiento TSS (sesiones con plan)',T.cumplimiento_tss_pct==null?'—':T.cumplimiento_tss_pct+' %']]);
  if(R.carga_ctl)m+='\n## Forma (Intervals)\nCTL inicial '+R.carga_ctl.inicial+' · pico '+R.carga_ctl.pico+' ('+R.carga_ctl.fecha_pico+') · final '+R.carga_ctl.final+' / ATL '+R.carga_ctl.atl_final+' ('+R.carga_ctl.fecha_final+').\n';
  m+='\n## Por meses\n'+mdTabla(['Mes','Km','Horas','Desnivel','Salidas'],R.meses.map(x=>[x.mes,nf(x.km),nf(x.h,1),nf(x.desnivel),x.salidas]));
  m+='\n## Por semanas\n'+mdTabla(['Sem','Desde','Km','Horas','TSS','Salidas'],R.semanas.map(x=>[x.n,x.desde,nf(x.km),nf(x.h,1),nf(x.tss),x.salidas]));
  m+='\n## FTP\n'+(R.ftp.length?mdTabla(['Fecha','FTP (W)','Peso (kg)','W/kg','Tipo'],R.ftp.map(x=>[x.fecha+(x.previo?' (previo)':''),x.ftp,x.kg,nf(x.w_kg,2),x.tipo])):'Sin registros.\n');
  const P=R.potencias,dur=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']];
  m+='\n## Mejores potencias (W)\n'+mdTabla(['Duración','Temporada','Últ. 45 días','Histórico'],dur.map(d=>[d[1],P.temporada[d[0]],P.u45[d[0]],P.historico[d[0]]]));
  if(P.eftp&&P.eftp.valor)m+='\neFTP de Intervals: '+P.eftp.valor+' W ('+P.eftp.fecha+'), estimación del modelo.\n';
  m+='\n## Competiciones realizadas\n'+(R.carreras.length?mdTabla(['Fecha','Prueba','Prio.','Km','Desnivel','Tiempo','TSS'],R.carreras.map(c=>[c.fecha,c.nombre,c.prioridad,nf(c.km,1),nf(c.desnivel),c.segundos?nf(c.segundos/3600,1)+' h':null,nf(c.tss)])):'Ninguna marcada como carrera en el calendario.\n');
  if(R.pruebas_pendientes.length)m+='\nPruebas pendientes: '+R.pruebas_pendientes.map(p=>p.fecha+' '+p.nombre+' ('+p.prioridad+')').join('; ')+'.\n';
  m+='\n## Fuerza\n'+(R.fuerza.sesiones?R.fuerza.sesiones+' sesiones, '+R.fuerza.series+' series.\n\n'+mdTabla(['Ejercicio','Primera (kg)','Máxima (kg)','Última (kg)','Sesiones'],R.fuerza.ejercicios.map(e=>[e.n,e.primera.k+' (' +e.primera.s+'×'+e.primera.r+')',e.maxima.k,e.ultima.k+' ('+e.ultima.s+'×'+e.ultima.r+')',e.sesiones])):'Sin registros.\n');
  m+='\n## Bienestar (medias de la temporada)\nHRV '+nf(B.hrv,1)+' ms · FC reposo '+nf(B.fc_reposo,1)+' lpm · sueño '+nf(B.sueno_h,2)+' h · peso '+(B.peso_inicio==null?'—':nf(B.peso_inicio,1)+' → '+nf(B.peso_fin,1)+' kg')+' ('+B.dias+' días en el periodo).\n';
  m+='\n## Foto de arranque (para la temporada siguiente)\n';
  m+='Referencia: '+F.referencia+'. '+(F.ctl_atl_ultimo_dia?'CTL '+F.ctl_atl_ultimo_dia.ctl+' / ATL '+F.ctl_atl_ultimo_dia.atl+' ('+F.ctl_atl_ultimo_dia.fecha+'; solo referencia).':'')+'\n';
  m+='Carga media últimas 4 semanas: '+nf(F.media_tss_semana_4)+' TSS/sem, '+nf(F.media_horas_bici_semana_4,1)+' h bici/sem; últimas 8 semanas: '+nf(F.media_tss_semana_8)+' TSS/sem ('+F.semanas_con_datos_8+' con datos).\n';
  if(F.salida_mas_larga_8_semanas)m+='Salida más larga (8 semanas): '+F.salida_mas_larga_8_semanas.fecha+', '+nf(F.salida_mas_larga_8_semanas.km,1)+' km, '+nf(F.salida_mas_larga_8_semanas.horas,1)+' h.\n';
  if(F.ftp)m+='FTP vigente: '+F.ftp.ftp+' W ('+nf(F.ftp.w_kg,2)+' W/kg, '+F.ftp.fecha+', '+F.ftp.tipo+').\n';
  const b=F.bienestar_28_dias;m+='Bienestar (28 días): HRV '+nf(b.hrv,1)+', FC reposo '+nf(b.fc_reposo,1)+', sueño '+nf(b.sueno_h,2)+' h, peso '+nf(b.peso,1)+' kg.\n';
  if(F.fuerza_ultimas_cargas.length)m+='\nÚltimas cargas de fuerza:\n'+mdTabla(['Ejercicio','Kg','Series×reps','RIR'],F.fuerza_ultimas_cargas.map(e=>[e.ejercicio,e.kg,e.series+'×'+e.reps,e.rir]));
  if(R.sectores.length)m+='\n## Sectores: mejor paso de la temporada\n'+mdTabla(['Sector','Km','Tiempo','Vatios','Pulso','Fecha','Pasos'],R.sectores.map(x=>[x.sector.replace(/\|/g,'/'),nf(x.km,1),tms(x.segundos),x.vatios,x.ppm,x.fecha,x.pasos]));
  m+=NIV('md','');
  return m}
 function resumenHtml(R,F){
  const T=R.totales,B=R.bienestar,P=R.potencias,dur=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']];
  const tb=(h,rows,cl)=>'<table'+(cl?' class="'+cl+'"':'')+'><thead><tr>'+h.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+E(x==null||x===''?'—':x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const kp=(l,v)=>'<div class="k"><small>'+E(l)+'</small><b>'+E(v)+'</b></div>';
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(R.temporada)+' · resumen de cierre</title><style>'
   +'@page{size:A4;margin:14mm}body{font:13px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b1f1d;margin:0 auto;max-width:820px;padding:16px}h1{font-size:22px;margin:0 0 2px}h2{font-size:15px;margin:20px 0 6px;border-bottom:2px solid #1f9d6c;padding-bottom:3px;break-after:avoid}'
   +'.sub{color:#5b6660;margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.k{border:1px solid #d6dcd8;border-radius:8px;padding:7px 9px}.k small{display:block;color:#5b6660;font-size:11px}.k b{font-size:16px}'
   +'table{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}th,td{text-align:left;padding:3px 6px;border-bottom:1px solid #e4e8e5}th{background:#f1f5f3;font-weight:600}tr{break-inside:avoid}.nota{color:#5b6660;font-size:11px}.bar{margin:10px 0}.bar button{font:inherit;padding:8px 14px;border:0;border-radius:99px;background:#1f9d6c;color:#fff;cursor:pointer}'
   +'@media print{.bar{display:none}body{padding:0}}</style></head><body>'
   +'<div class="bar"><button onclick="window.print()">Imprimir / Guardar como PDF</button></div>'
   +'<h1>'+E(R.temporada)+' · resumen de cierre</h1><p class="sub">Inicio '+E(fl(R.inicio))+' · fin planificado '+E(R.fin_planificada?fl(R.fin_planificada):'sin definir')+' · datos hasta '+E(fl(R.datos_hasta))+' ('+R.dias+' días, '+nf(R.semanas_n,1)+' semanas)</p>'
   +'<p class="nota">Calculado con los datos cargados en la web (Intervals y registros propios). No incluye lo que no se haya importado.</p>'
   +'<h2>Totales</h2><div class="g">'+kp('Km de bici',nf(T.km)+' km')+kp('Horas de bici',nf(T.horas_bici,1)+' h')+kp('Horas totales',nf(T.horas_total,1)+' h')+kp('Salidas de bici',T.salidas_bici)+kp('Desnivel',nf(T.desnivel_m)+' m')+kp('TSS de bici',nf(T.tss))+kp('Km / semana',nf(T.km_semana))+kp('Horas bici / semana',nf(T.horas_bici_semana,1))+kp('TSS / semana',nf(T.tss_semana))+kp('Cumplimiento TSS',T.cumplimiento_tss_pct==null?'—':T.cumplimiento_tss_pct+' %')+'</div>'
   +(R.carga_ctl?'<h2>Forma (Intervals)</h2><div class="g">'+kp('CTL inicial',nf(R.carga_ctl.inicial,1))+kp('CTL pico',nf(R.carga_ctl.pico,1)+' · '+fs(R.carga_ctl.fecha_pico))+kp('CTL final',nf(R.carga_ctl.final,1))+kp('ATL final',nf(R.carga_ctl.atl_final,1))+'</div>':'')
   +'<h2>Por meses</h2>'+tb(['Mes','Km','Horas','Desnivel (m)','Salidas'],R.meses.map(x=>[x.mes,nf(x.km),nf(x.h,1),nf(x.desnivel),x.salidas]))
   +'<h2>Por semanas</h2>'+tb(['Sem.','Desde','Km','Horas','TSS','Salidas'],R.semanas.map(x=>[x.n,fs(x.desde),nf(x.km),nf(x.h,1),nf(x.tss),x.salidas]))
   +'<h2>FTP</h2>'+(R.ftp.length?tb(['Fecha','FTP (W)','Peso (kg)','W/kg','Tipo'],R.ftp.map(x=>[fl(x.fecha)+(x.previo?' (previo)':''),x.ftp,nf(x.kg,1),nf(x.w_kg,2),x.tipo])):'<p>Sin registros.</p>')
   +'<h2>Mejores potencias (W)</h2>'+tb(['Duración','Temporada','Últimos 45 días','Histórico'],dur.map(d=>[d[1],P.temporada[d[0]],P.u45[d[0]],P.historico[d[0]]]))
   +(P.eftp&&P.eftp.valor?'<p class="nota">eFTP de Intervals: '+P.eftp.valor+' W ('+E(P.eftp.fecha)+'), estimación del modelo, no un test.</p>':'')
   +'<h2>Competiciones realizadas</h2>'+(R.carreras.length?tb(['Fecha','Prueba','Prio.','Km','Desnivel','Tiempo','TSS'],R.carreras.map(c=>[fl(c.fecha),c.nombre,c.prioridad,nf(c.km,1),nf(c.desnivel),c.segundos?nf(c.segundos/3600,1)+' h':null,nf(c.tss)])):'<p>Ninguna marcada como carrera en el calendario.</p>')
   +(R.pruebas_pendientes.length?'<p class="nota">Pruebas pendientes: '+R.pruebas_pendientes.map(p=>E(fs(p.fecha)+' '+p.nombre+' ('+p.prioridad+')')).join('; ')+'.</p>':'')
   +'<h2>Fuerza</h2>'+(R.fuerza.sesiones?'<p>'+R.fuerza.sesiones+' sesiones, '+R.fuerza.series+' series.</p>'+tb(['Ejercicio','Primera (kg)','Máxima (kg)','Última (kg)','Sesiones'],R.fuerza.ejercicios.map(e=>[e.n,e.primera.k+' ('+e.primera.s+'×'+e.primera.r+')',e.maxima.k,e.ultima.k+' ('+e.ultima.s+'×'+e.ultima.r+')',e.sesiones])):'<p>Sin registros.</p>')
   +'<h2>Bienestar (medias de la temporada)</h2><div class="g">'+kp('HRV',nf(B.hrv,1)+' ms')+kp('FC en reposo',nf(B.fc_reposo,1)+' lpm')+kp('Sueño',nf(B.sueno_h,2)+' h')+kp('Peso',B.peso_inicio==null?'—':nf(B.peso_inicio,1)+' → '+nf(B.peso_fin,1)+' kg')+'</div>'
   +(R.sectores.length?'<h2>Sectores: mejor paso de la temporada</h2>'+tb(['Sector','Km','Tiempo','Vatios','Pulso','Fecha','Pasos'],R.sectores.map(x=>[x.sector,nf(x.km,1),tms(x.segundos),x.vatios,x.ppm,fl(x.fecha),x.pasos])):'')
   +NIV('html','')
   +'<h2>Foto de arranque para la temporada siguiente</h2><p>Referencia: '+E(fl(F.referencia))+'. '+(F.ctl_atl_ultimo_dia?'CTL '+F.ctl_atl_ultimo_dia.ctl+' / ATL '+F.ctl_atl_ultimo_dia.atl+' (solo referencia).':'')+'</p>'
   +'<div class="g">'+kp('TSS/sem · 4 semanas',nf(F.media_tss_semana_4))+kp('TSS/sem · '+F.semanas_con_datos_8+' sem. con datos',nf(F.media_tss_semana_8))+kp('Horas bici/sem · 4 sem.',nf(F.media_horas_bici_semana_4,1))+kp('Salida más larga',F.salida_mas_larga_8_semanas?nf(F.salida_mas_larga_8_semanas.horas,1)+' h · '+nf(F.salida_mas_larga_8_semanas.km,1)+' km':'—')+kp('FTP vigente',F.ftp?F.ftp.ftp+' W':'—')+'</div>'
   +'</body></html>'}

 /* ---------- qué se conserva y qué se borra ---------- */
 function plan(){
  const ref=lastDate(),corte=addD(ref,-(KEEP_DAYS-1)),corteC=addD(ref,-(MEAL_DAYS-1)),up=lj('upl',{}),cnt=(a,f)=>Array.isArray(a)?{antes:a.length,quedan:a.filter(f).length}:{antes:0,quedan:0};
  const fz=lj('fz2',{}),com=lj('comidas',{}),A=up.cal&&up.cal.act,P=up.cal&&up.cal.plan,Ev=up.cal&&up.cal.ev,rd=up.tem&&up.tem.act&&up.tem.act.rd,ot=up.tem&&up.tem.act&&up.tem.act.ot,cl=up.tem&&up.tem.ctl,bi=up.bie;
  const dk=Object.keys(com);
  const filas={'Actividades del calendario':cnt(A,a=>a.d>=corte),'Sesiones planificadas':cnt(P,a=>a.d>=corte),'Eventos de Intervals':cnt(Ev,a=>a.d>=corte),'Salidas de bici':cnt(rd,r=>r[0]>=corte),'Otras actividades':cnt(ot,r=>r[0]>=corte),'Días de CTL/ATL':cnt(cl,r=>r.d>=corte),'Días de bienestar':cnt(bi,r=>r.d>=corte),
    'Días de chequeo':(c=>({antes:c.length,quedan:c.filter(k=>k>=corte).length}))(Object.keys((lj('aff-chequeo-v1',null)||{}).d||{})),
    'Días de déficit según recuperación':(c=>({antes:c.length,quedan:c.filter(k=>k>=corte).length}))(Object.keys((lj('aff-deficit-rec-v1',null)||{}).d||{})),
    'Avisos de ingesta descartados':(c=>({antes:c.length,quedan:c.filter(k=>k>=corte).length}))(Object.keys((lj('aff-ingesta-v1',null)||{}).d||{})),
    'Sesiones de fuerza':{antes:Object.keys(fz).length,quedan:0},'Días de comidas':{antes:dk.length,quedan:dk.filter(k=>k>=corteC).length}};
  /* v136: los niveles de progresión se guardan en el archivo y la temporada nueva empieza de cero */
  try{if(window.AFFNIV&&typeof AFFNIV.estado==='function')filas['Niveles de progresión (salidas)']={antes:AFFNIV.estado().salidas,quedan:0}}catch(e){}
  return{ref,corte,corteComidas:corteC,filas}}

 /* ---------- v216 · temporadas anteriores (datos/anteriores.json) ---------- */
 function objetivoTemporada(mainId,hasta){
  try{const A=eventCompetitionBlocks().filter(b=>b&&b.priority==='A'&&b.start>SEASON0&&b.start<=hasta),b=A.find(x=>x.id===mainId)||A[A.length-1];
   return b?{nombre:b.name,inicio:b.start,fin:b.end}:null}catch(e){return null}}
 let ANT=null,pidiendoAnt=false;
 const cerradas=()=>{const c=UP.seasonConfig;return(c&&Array.isArray(c.cerradas)?c.cerradas:[]).filter(x=>x&&ISO.test(String(x.inicio))&&ISO.test(String(x.hasta)))};
 function leerAnt(){
  if(pidiendoAnt||!/^https?:$/.test(location.protocol))return;pidiendoAnt=true;
  fetch('datos/anteriores.json',{cache:'no-store'}).then(r=>r.status===404?{e:'falta'}:!r.ok?{e:'red'}:r.text().then(t=>{try{const j=JSON.parse(t),l=j.temporadas;
    return j.version===1&&Array.isArray(l)&&l.every(x=>x&&ISO.test(x.inicio)&&ISO.test(x.fin))?{l}:{e:'mal'}}catch(x){return{e:'mal'}}}))
   .catch(()=>({e:'red'})).then(x=>{ANT=x;pidiendoAnt=false;render()})}
 /* contenido completo del fichero: lo que ya había más las temporadas cerradas en la web que falten */
 function ficheroAnt(actual){
  const m={};(actual||[]).forEach(t=>{m[t.inicio]=t});
  cerradas().forEach(c=>{if(!m[c.inicio])m[c.inicio]=Object.assign({inicio:c.inicio,fin:c.hasta},c.objetivo?{objetivo:c.objetivo}:{})});
  return JSON.stringify({version:1,temporadas:Object.keys(m).sort().map(k=>m[k])},null,1)}
 function bloqueAnt(){
  if(!cerradas().length)return'';
  if(!ANT){leerAnt();return''}
  const tit='<h3 style="margin:16px 0 6px;font-size:.95rem">Temporadas anteriores, para compararlas</h3>';
  if(ANT.e==='red')return tit+'<p class="note">No se ha podido leer datos/anteriores.json, así que no puedo darte su contenido completo.</p>'+btn('antre','Reintentar',sec);
  if(!ANT.e&&cerradas().every(c=>ANT.l.some(t=>t.inicio===c.inicio)))return'';
  const sin=cerradas().filter(c=>!c.objetivo).map(c=>fl(c.inicio));
  return tit+(ANT.e?'<div class="warnbox">datos/anteriores.json '+(ANT.e==='falta'?'no existe':'está mal escrito')+': el texto de abajo solo lleva las temporadas cerradas en la web. Las anteriores (25/26 venía en el ZIP de la v216) tendrás que añadirlas.</div>':'')
   +(sin.length?'<p class="note">Sin objetivo A registrado: temporada que empezó el '+E(sin.join(', '))+'.</p>':'')
   +'<p class="note">En GitHub, abre <b>docs/datos/anteriores.json</b>, lápiz, borra todo, pega esto y guarda. Después: Actions › Run workflow.</p>'
   +'<pre id="cierreAnt" style="white-space:pre-wrap;word-break:break-word;font-size:12px;margin:8px 0">'+E(ficheroAnt(ANT.l))+'</pre>'+btn('copyant','Copiar el fichero')}

 /* ---------- cierre ---------- */
 function cerrar(ns,ne){
  const P=plan(),corte=P.corte,prev={};
  const up=lj('upl',null);if(!up||typeof up!=='object')return{ok:0,m:'No hay datos de temporada guardados en este dispositivo.'};
  const vj=viejo();if(!vj||vj.length)return{ok:0,m:'Descarga el archivo de la temporada antes de cerrar'+(vj?': ha cambiado '+vj.join(', '):'')+'.'};
  if(!ISO.test(ns)||!ISO.test(ne)||ns<=SEASON0||ne<=ns)return{ok:0,m:'Revisa las fechas: el inicio nuevo debe ser posterior al actual y el fin posterior al inicio.'};
  const foto0=foto(),hoy=today();
  const keep=(arr,f)=>Array.isArray(arr)?arr.filter(f):arr;
  if(up.cal){up.cal.act=keep(up.cal.act,x=>x.d>=corte);up.cal.plan=keep(up.cal.plan,x=>x.d>=corte);if(Array.isArray(up.cal.ev))up.cal.ev=keep(up.cal.ev,x=>x.d>=corte)}
  if(up.tem){if(up.tem.act){up.tem.act.rd=keep(up.tem.act.rd,r=>r[0]>=corte);up.tem.act.ot=keep(up.tem.act.ot,r=>r[0]>=corte)}if(Array.isArray(up.tem.ctl))up.tem.ctl=keep(up.tem.ctl,r=>r.d>=corte)}
  if(Array.isArray(up.bie))up.bie=keep(up.bie,r=>r.d>=corte);
  if(up.ren)up.ren=Object.assign({},up.ren,{t:{}});
  const sc=Object.assign({},up.seasonConfig||{}),hist=Array.isArray(sc.cerradas)?sc.cerradas.slice():[];
  /* v216: el objetivo se lee antes de vaciar mainGoalId */
  hist.push({inicio:SEASON0,fin:seasonEnd(),cerrada:hoy,datos_hasta:P.ref,hasta:addD(ns,-1),objetivo:objetivoTemporada(sc.mainGoalId,addD(ns,-1)),potencias:Object.assign({},PC.t)});
  Object.assign(sc,{start:ns,end:ne,mainGoalId:'',cerradas:hist,updated:new Date().toISOString()});up.seasonConfig=sc;
  up.arranque=Object.assign({cerrada:hoy},foto0);
  /* v236: copiar los CH por salida antes de recortar Comidas */
  try{if(window.AFFDURA&&AFFDURA.capturar)AFFDURA.capturar()}catch(e){console.error('AFF cierre · CH',e)}
  try{if(window.AFFNHIST)AFFNHIST.capturar()}catch(e){console.error('AFF cierre · Historial',e)} /* v252 */
  const com=lj('comidas',{});Object.keys(com).forEach(k=>{if(k<P.corteComidas)delete com[k]});
  const w={upl:JSON.stringify(up),fz2:'{}',comidas:JSON.stringify(com),lts:String(Date.now()),comidasts:String(Date.now()),'aff-season-v1':JSON.stringify({start:ns,ts:Date.now(),src:'cierre'}),
   [MK]:JSON.stringify({nuevo:ns,nuevoFin:ne,cerrada:hoy,anterior:{inicio:SEASON0,fin:seasonEnd()}})};
  /* v207: el chequeo conserva las mismas 8 semanas; «desde» evita que la sincronización traiga de vuelta lo anterior */
  const ck=lj('aff-chequeo-v1',null);if(ck&&ck.d){const d={};Object.keys(ck.d).forEach(k=>{if(k>=corte)d[k]=ck.d[k]});w['aff-chequeo-v1']=JSON.stringify({v:1,desde:corte,d})}
  /* v213: déficit según recuperación, mismas 8 semanas y mismo «desde» */
  const dr=lj('aff-deficit-rec-v1',null);if(dr&&dr.d){const d={};Object.keys(dr.d).forEach(k=>{if(k>=corte)d[k]=dr.d[k]});w['aff-deficit-rec-v1']=JSON.stringify({v:1,desde:corte,d})}
  /* v214: avisos de ingesta descartados, mismas 8 semanas y mismo «desde» */
  const ig=lj('aff-ingesta-v1',null);if(ig&&ig.d){const d={};Object.keys(ig.d).forEach(k=>{if(k>=corte)d[k]=ig.d[k]});w['aff-ingesta-v1']=JSON.stringify({v:1,desde:corte,d})}
  try{Object.keys(w).forEach(k=>{prev[k]=ls(k);localStorage.setItem(k,w[k])});localStorage.removeItem(AK)}
  catch(e){Object.keys(prev).forEach(k=>{try{if(prev[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,prev[k])}catch(x){}});return{ok:0,m:'No se pudo guardar (almacenamiento lleno o bloqueado). No se ha modificado nada.'}}
  return{ok:1}}

 /* ---------- interfaz ---------- */
 let abierto=false,msgT='',msgK='',FN={};
 /* v264: lo que pasa entero a la temporada nueva */
 function queda(){
  const c=window.AFFCOPIA?AFFCOPIA.recuento():{},n=x=>x||0,pl=(k,a,b)=>n(k)+' '+(n(k)===1?a:b),mc=marcasSect().length,fz=foto().fuerza_ultimas_cargas.length;
  const ds=[[5,'5 s'],[60,'1 min'],[300,'5 min'],[600,'10 min'],[1200,'20 min'],[3600,'60 min']].filter(d=>num(PC.t[d[0]]));
  let nv='';try{const z=AFFNIV.cierre().zonas;nv=[['Z3','Paso'],['Z4','SS'],['Z5','Thr'],['Z6','VO2']].filter(x=>z[x[0]]&&z[x[0]].nivel).map(x=>x[1]+' '+z[x[0]].nivel).join(' · ')}catch(e){}
  const L=[['Sectores y rutas',n(c.sect)+' y '+n(c.rutas)+', enteros'],['Pasos por sectores',n(c.pasos)?n(c.pasos)+', no se borra ninguno':'Ninguno guardado'],['Mejor paso de cada sector',mc?pl(mc,'marca','marcas')+' de esta temporada':'Sin pasos esta temporada'],
   ['Fuerza',fz?'Última y máxima de '+pl(fz,'ejercicio','ejercicios'):'Sin registros'],['Potencias de la temporada',ds.length?ds[0][1]+(ds.length>1?' a '+ds[ds.length-1][1]:''):'Sin datos'],['Registro de FTP',pl(c.ftp,'registro','registros')],['Pruebas y fichas',n(c.pruebas)+' y '+n(c.fichas)],['Sudoración y CH por salida','Enteros'],['Alimentos, turnos y Planificador','Enteros']];
  if(nv)L.push(['Niveles finales',nv]);
  return'<h3>Se queda para la temporada nueva</h3><dl>'+L.map(x=>'<div><dt>'+E(x[0])+'</dt><dd>'+E(x[1])+'</dd></div>').join('')+'</dl>'}
 const btn=(a,t,cl)=>'<button type="button" class="btn upb" data-c="'+a+'"'+(cl?' style="'+cl+'"':'')+'>'+t+'</button>';
 const sec='background:var(--soft);color:var(--ink)';
 function render(){
  const mk=lj(MK,null),end=seasonEnd(),t=today(),arch=lj(AK,null),ft=UP.arranque,vj=viejo();
  let h='';
  if(mk){
   const cfg=window.AFFSEASON&&AFFSEASON.cfgPend;
   h+='<p style="margin-top:0"><b>Temporada cerrada el '+E(fl(mk.cerrada))+'.</b> Nueva temporada: del '+E(fl(mk.nuevo))+' al '+E(fl(mk.nuevoFin))+'.</p>'
    +'<div class="warnbox">Falta un paso en GitHub'+(cfg?' (config.json todavía dice '+E(cfg)+')':'')+': abre <b>docs/datos/config.json</b>, pulsa el lápiz y deja la línea así:<br><code id="cierreLn" style="display:block;margin:8px 0;word-break:break-all">"inicio_temporada": "'+E(mk.nuevo)+'",</code>'+btn('copy','Copiar la línea')
    +'<br><small>Mientras no lo cambies, la Action sigue exportando la temporada anterior. Esta tarjeta desaparece sola cuando el cambio esté hecho.</small></div>'}
  else{
   const R=resumen(),dd=end?diffD(end,t):null;
   h+='<p style="margin-top:0"><b>'+E(R.temporada)+'</b> · inicio '+E(fl(R.inicio))+' · fin '+(end?E(fl(end)):'sin definir (Planificador)')+'</p>';
   if(dd!=null)h+='<p class="note">'+(dd<0?'La temporada terminó hace '+(-dd)+' días: ya puedes cerrarla.':dd===0?'La temporada termina hoy.':'Faltan '+dd+' días para el fin de temporada.')+'</p>';
   const old=diffD(t,R.datos_hasta);if(old>=3)h+='<div class="warnbox">Los datos llegan hasta el '+E(fl(R.datos_hasta))+' (hace '+old+' días). Antes de cerrar, actualiza los archivos para que el archivo y el resumen estén completos.</div>';
   h+='<h3 style="margin:14px 0 6px;font-size:.95rem">1. Archivar</h3><p class="note" style="margin-top:0">El archivo es una copia completa que puedes restaurar con «Restaurar copia». El resumen se imprime o se guarda como PDF; la versión .md sirve para dárselo a Claude y apuntarlo en el historial.</p>'
    +'<div style="display:flex;flex-wrap:wrap;gap:8px">'+btn('arch','Descargar archivo (.json)')+btn('pdf','Ver resumen (PDF)',sec)+btn('md','Descargar resumen (.md)',sec)+'</div>'
    +'<p class="note" id="cierreA">'+(arch?'Archivo descargado el '+E(new Date(arch.ts).toLocaleString('es-ES'))+(vj&&!vj.length?'.':'; '+(vj?'desde entonces ha cambiado: '+E(vj.join(', ')):'es de una versión anterior de la web')+'. Vuelve a descargarlo para poder cerrar.'):'Aún no has descargado el archivo de esta temporada.')+'</p>';
   h+='<h3 style="margin:14px 0 6px;font-size:.95rem">2. Cerrar y abrir la siguiente</h3>';
   if(!abierto)h+='<p class="note" style="margin-top:0">Borra del dispositivo lo que ya no hace falta y deja guardada la foto de arranque. No se puede deshacer; el archivo es tu copia.</p>'+btn('open','Preparar el cierre',sec);
   else{
    const P=plan(),ns0=FN.ns||addD(end&&end>t?end:t,1),ne0=FN.ne||addD(ns0,364);
    h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><label>Inicio de la nueva temporada<input type="date" id="cierreNs" value="'+ns0+'"></label><label>Fin de la nueva temporada<input type="date" id="cierreNe" value="'+ne0+'"></label></div>'
     +'<p class="note">Puede haber un parón entre el fin y el inicio. El fin se puede cambiar luego en el Planificador.</p>'
     +'<div class="cs" style="margin-top:8px">'+queda()+'<h3>Empieza de cero o se recorta</h3></div>'
     +'<div class="card scroll kp" style="margin-top:8px"><table><thead><tr><th>Se borra</th><th class="n">Antes</th><th class="n">Quedan</th></tr></thead><tbody>'+Object.keys(P.filas).map(k=>'<tr><td>'+E(k)+'</td><td class="n">'+P.filas[k].antes+'</td><td class="n">'+P.filas[k].quedan+'</td></tr>').join('')+'</tbody></table></div>'
     +(vj&&!vj.length?'':'<p class="warnbox">'+(vj?'Has cambiado '+E(vj.join(', '))+' después de descargar el archivo. Vuelve a descargarlo':'Descarga el archivo de la temporada')+' para poder cerrar.</p>')
     +'<p class="note">Se conservan las últimas 8 semanas de datos en el dispositivo (desde el '+E(fl(P.corte))+'; la temporada nueva solo muestra datos desde su inicio) y la foto de arranque (carga reciente, salida más larga, FTP y bienestar). Las comidas se conservan 14 días.'+(window.AFFNIV?' Los niveles de progresión (Temporada › Niveles) quedan en el archivo y en el resumen; sus niveles finales se guardan como referencia y la temporada nueva empieza de cero.':'')+'</p>'
     +'<div style="display:flex;flex-wrap:wrap;gap:8px">'+btn(vj&&!vj.length?'close':'arch',vj&&!vj.length?'Cerrar temporada':'Descargar archivo (.json)',vj&&!vj.length?'background:var(--coral)':'')+btn('cancel','Cancelar',sec)+'</div>'}}
  if(ft){const F=ft;h+='<h3 style="margin:16px 0 6px;font-size:.95rem">Foto de arranque (temporada anterior)</h3><div class="kpis">'
   +'<div class="kpi"><small>TSS/sem · 4 semanas</small><b>'+nf(F.media_tss_semana_4)+'</b></div><div class="kpi"><small>TSS/sem · '+F.semanas_con_datos_8+' sem. con datos</small><b>'+nf(F.media_tss_semana_8)+'</b></div>'
   +'<div class="kpi"><small>CTL (referencia)</small><b>'+(F.ctl_atl_ultimo_dia?nf(F.ctl_atl_ultimo_dia.ctl,1):'—')+'</b></div><div class="kpi"><small>FTP</small><b>'+(F.ftp?F.ftp.ftp+' W':'—')+'</b></div></div>'
   +'<p class="note">Referencia '+E(fl(F.referencia))+'. El CTL real sale de Intervals en la fecha de inicio.</p>'+btn('foto','Descargar foto de arranque (.md)',sec)}
  h+=bloqueAnt();
  h+='<p class="note" id="cierreM" style="'+(msgK==='err'?'color:var(--coral);font-weight:600':msgK==='ok'?'color:var(--btn);font-weight:600':'')+'">'+E(msgT)+'</p>';
  host.innerHTML=h}
 function msg(t,k){msgT=t||'';msgK=k||'';const e=document.getElementById('cierreM');if(e){e.textContent=msgT;e.style.color=k==='err'?'var(--coral)':k==='ok'?'var(--btn)':'';e.style.fontWeight=k?'600':''}}
 host.addEventListener('click',e=>{
  const b=e.target.closest('[data-c]');if(!b)return;const a=b.dataset.c;
  try{
   if(a==='arch'){bajar(nomBase()+'_archivo.json',JSON.stringify(archivo()),'application/json');localStorage.setItem(AK,JSON.stringify({ts:Date.now(),fp:fp()}));render();msg('Archivo descargado.','ok')}
   else if(a==='pdf'){const R=resumen(),html=resumenHtml(R,foto()),url=URL.createObjectURL(new Blob([html],{type:'text/html'})),w=window.open(url,'_blank');if(!w){bajar(nomBase()+'_resumen.html',html,'text/html');msg('Tu navegador bloqueó la ventana: se ha descargado el resumen como .html. Ábrelo e imprímelo como PDF.','ok')}else msg('Resumen abierto. Usa «Imprimir / Guardar como PDF».','ok')}
   else if(a==='md'){bajar(nomBase()+'_resumen.md',resumenMd(resumen(),foto()),'text/markdown');msg('Resumen descargado.','ok')}
   else if(a==='foto'){const F=UP.arranque||foto();bajar(nomBase()+'_foto_arranque.md','# Foto de arranque\n\n```json\n'+JSON.stringify(F,null,1)+'\n```\n','text/markdown')}
   else if(a==='open'){abierto=true;render()}
   else if(a==='cancel'){abierto=false;render()}
   else if(a==='copy'){const t=document.getElementById('cierreLn').textContent;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(()=>msg('Línea copiada.','ok')).catch(()=>{try{const r=document.createRange();r.selectNodeContents(document.getElementById('cierreLn'));const s=getSelection();s.removeAllRanges();s.addRange(r);msg('Selecciónala y cópiala.')}catch(x){}})}
   else if(a==='antre'){ANT=null;render()}
   else if(a==='copyant'){const t=document.getElementById('cierreAnt').textContent;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(()=>msg('Fichero copiado.','ok')).catch(()=>{try{const r=document.createRange();r.selectNodeContents(document.getElementById('cierreAnt'));const s=getSelection();s.removeAllRanges();s.addRange(r);msg('Selecciónalo y cópialo.')}catch(x){}})}
   else if(a==='close'){
    const ns=document.getElementById('cierreNs').value,ne=document.getElementById('cierreNe').value;
    if(window.twice&&!twice(b,'cerrar temporada'))return;
    const r=cerrar(ns,ne);if(!r.ok){msg(r.m,'err');return}
    msg('Temporada cerrada. Recargando…','ok');try{affToast('Temporada cerrada')}catch(x){}setTimeout(()=>location.reload(),600)}
  }catch(er){msg('No se pudo completar la acción ('+(er&&er.message||'error')+').','err')}});
 host.addEventListener('input',e=>{if(e.target.id==='cierreNs')FN.ns=e.target.value;else if(e.target.id==='cierreNe')FN.ne=e.target.value});
 /* v264: al volver a Settings › Temporada, los recuentos y la guarda se ponen al día */
 document.addEventListener('aff-view',e=>{const d=e.detail||{};if(d.n===8&&d.v==='temporada'&&!host.contains(document.activeElement))render()});
 /* alerta de la campana */
 function alerta(){
  const mk=lj(MK,null),t=today();
  if(mk)return 'Temporada cerrada: falta cambiar inicio_temporada a '+mk.nuevo+' en docs/datos/config.json (GitHub).';
  const end=seasonEnd();if(!end)return null;const d=diffD(end,t);
  if(d<0)return 'La temporada terminó el '+fl(end)+'. Ciérrala en Settings › Cierre de temporada (archivo y PDF antes de borrar).';
  if(d<=7)return 'La temporada termina el '+fl(end)+' (en '+d+' días). Prepara el cierre en Settings › Cierre de temporada.';
  return null}
 window.AFFCIERRE={alerta,resumen,foto,archivo,plan,cerrar,resumenMd,resumenHtml,refresh:render,lastDate};
 render();
})();
