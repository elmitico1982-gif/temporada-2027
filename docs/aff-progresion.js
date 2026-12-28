/* AFF · aff-progresion.js (v155) — Preparación diaria, entrega 3: panel «Progresión» en Temporada › Forma. SOLO LECTURA.
   Qué hace: cuantifica con los datos que ya carga la web si la forma mejora, se estanca o retrocede. Pinta UNA tarjeta nueva en Forma (debajo de «Proyección»):
   un veredicto de una línea y cinco filas. No cambia sesiones, planes ni datos; no toca aff-core.js ni ningún otro módulo (envuelve cycles() como aff-proyeccion y aff-temporada).
   Para desactivarlo basta quitar su línea de index.html (y la de aff-progresion.css).
   Indicadores (ventana reciente = últimos 28 días; referencia = los 28 anteriores; constantes PG.*):
   1. EF en rodajes Z2 comparables: factor de eficiencia (potencia normalizada / FC media, de Intervals), mediana de la ventana. Rodaje comparable: bici, no carrera, ≥ 75 min,
      IF 0,64–0,76 y ≤ 5 % del tiempo en zonas Z4–Z7 de Intervals. Margen de ruido ±3 %. Con la intensidad de las dos ventanas distinta (≥ 0,03 de IF) se avisa: el EF sube con el IF.
   2. Desacople Pw:Hr de esos mismos rodajes (mediana). Menor es mejor; margen ±2 puntos porcentuales.
   3. Curva de potencia: mejor potencia de los últimos 45 días frente a los 45 anteriores (5 s, 1, 5, 10, 20 y 60 min). Margen por duración (5 s ±5 %, 1 min ±4 %, resto ±3 %).
      Para el veredicto cuenta la mediana de 1–60 min (el 5 s no: depende de esfuerzos de sprint que no se entrenan a diario). Una curva solo sube con esfuerzos máximos.
   4. eFTP de Intervals: último valor frente al de hace 28 días. Margen ±2 %. Es una estimación del modelo de Intervals, NO el FTP del registro ni un umbral fisiológico (LT2, VT2, MLSS).
   5. Rampa de CTL: puntos de CTL por semana en los últimos 28 días (CTL = indicador de modelo). Es CONTEXTO de carga: no entra en el veredicto.
   Veredicto = (indicadores que mejoran) − (que retroceden) entre EF, desacople, curva y eFTP; ≥ +2 mejora, ≤ −2 retroceso, resto estancamiento; con menos de 2 indicadores evaluables, «sin datos suficientes».
   Un indicador sin datos suficientes (< 3 rodajes por ventana, curva o serie sin cargar…) se marca «sin datos» y NO cuenta; nunca se rellena con estimaciones.
   Datos: UP.cal.act (rodajes de la temporada), FIT (CTL), FREG (FTP vigente) y, de datos/progresion.json (lo genera scripts/sync_progresion.py, v155): curva de 45 + 45 días, serie de eFTP
   y los rodajes de las 8 semanas anteriores al inicio de temporada (la web solo carga actividades desde el inicio de temporada). Sin ese archivo, EF y desacople usan solo la temporada
   y curva y eFTP quedan «sin datos». El archivo se guarda en este dispositivo (aff-prog-v1) para verlo sin conexión.
   API: window.AFFPROG = { version, cfg, comparable, ventanasZ2, indEF, indDesacople, indCurva, indEftp, indRampa, veredicto, calcular(entrada), gather(hoy), html(R), mount, cargar, datos }. */
(function(){try{
if(window.AFFPROG)return;

/* ---------- constantes ajustables ---------- */
const PG={
 VENT:28,REF:28,        /* días de la ventana reciente y de la de referencia (justo antes) */
 MIN_N:3,               /* rodajes mínimos por ventana */
 DUR_MIN:75,            /* minutos mínimos de un rodaje comparable */
 IF_MIN:.64,IF_MAX:.76, /* intensidad (IF) de un rodaje Z2 comparable */
 Z4P_MAX:.05,           /* máximo de tiempo en Z4–Z7 (zonas de Intervals) */
 DIF_IF:.03,            /* diferencia de IF medio entre ventanas que hace dudosa la comparación del EF */
 RUIDO_EF:.03,          /* margen de ruido del EF (fracción) */
 RUIDO_DC:2,            /* margen de ruido del desacople (puntos porcentuales) */
 CURVA_SEG:[5,60,300,600,1200,3600],
 CURVA_VERD:[60,300,600,1200,3600],
 RUIDO_POT:{5:.05,60:.04,300:.03,600:.03,1200:.03,3600:.03},
 RUIDO_CURVA:.03,       /* margen de la mediana de la curva en el veredicto */
 CURVA_EDAD_MAX:3,      /* días máximos desde el fin de la ventana reciente de la curva */
 EFTP_DIAS:28,EFTP_TOL:4,EFTP_EDAD_MAX:7,RUIDO_EFTP:.02,
 RAMPA_DIAS:28,RAMPA_UMBRAL:1,RAMPA_ALTA:7, /* pts CTL/semana: ≥ +1 sube, ≤ −1 baja; ≥ 7 rampa alta */
 CTL_EDAD_MAX:3,        /* días máximos sin CTL nuevo */
 VERD_UMBRAL:2,VERD_MIN_IND:2,
 PROG_EDAD_MAX:3        /* días máximos del archivo de progresión antes de avisar */
};

/* ---------- utilidades ---------- */
const DAY=864e5;
const uOf=s=>Date.parse(s+'T00:00:00Z'),isoOf=u=>new Date(u).toISOString().slice(0,10);
const addD=(s,n)=>isoOf(uOf(s)+n*DAY),diffD=(a,b)=>Math.round((uOf(a)-uOf(b))/DAY);
const isoToday=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const nn=v=>v==null||v===''||!isFinite(+v)?null:+v;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const med=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const F=(x,d)=>x==null||!isFinite(x)?'—':Number(x).toLocaleString('es-ES',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d});
const SG=(x,d)=>x==null||!isFinite(x)?'—':(x>0?'+':x<0?'−':'')+F(Math.abs(x),d);
const DL=s=>new Date(s+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const DUR={5:'5 s',60:'1 min',300:'5 min',600:'10 min',1200:'20 min',3600:'60 min'};
const nd=(id,nombre,motivo,extra)=>Object.assign({id,nombre,estado:'nd',motivo},extra||{});

/* ---------- 1 y 2: rodajes Z2 comparables ---------- */
/* x = {d, s (segundos), iff, ef, dc, zp[7] (segundos por zona de potencia de Intervals), carrera}. Devuelve el rodaje normalizado o null si no es comparable. */
function comparable(x,cfg){
 const c=cfg||PG;
 if(!x||!ISO.test(x.d||''))return null;
 const ef=nn(x.ef),sec=nn(x.s),iff=nn(x.iff);
 if(ef==null||ef<=0||sec==null||iff==null||x.carrera)return null;
 if(sec/60<c.DUR_MIN||iff<c.IF_MIN-1e-9||iff>c.IF_MAX+1e-9)return null;
 const zp=Array.isArray(x.zp)&&x.zp.length>=7?x.zp.slice(0,7).map(v=>+v||0):null;
 if(!zp)return null;
 const tot=zp.reduce((a,b)=>a+b,0);if(tot<=0)return null;
 const z4p=(zp[3]+zp[4]+zp[5]+zp[6])/tot;
 if(z4p>c.Z4P_MAX+1e-9)return null;
 return{d:x.d,min:sec/60,iff,ef,dc:nn(x.dc),z4p};
}
function ventanasZ2(sesiones,hoy,cfg){
 const c=cfg||PG,rec0=addD(hoy,-(c.VENT-1)),ref1=addD(hoy,-c.VENT),ref0=addD(hoy,-(c.VENT+c.REF-1)),seen={},list=[];
 (sesiones||[]).forEach(x=>{const q=comparable(x,c);if(!q)return;const k=q.d+'|'+Math.round(q.min);if(seen[k])return;seen[k]=1;list.push(q)});
 list.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
 return{rec:list.filter(q=>q.d>=rec0&&q.d<=hoy),ref:list.filter(q=>q.d>=ref0&&q.d<=ref1),rec0,ref0,ref1,hoy,total:list.length};
}
function faltan(v,c){const a=Math.max(0,c.MIN_N-v.rec.length),b=Math.max(0,c.MIN_N-v.ref.length);
 const t=[];if(b)t.push('referencia ('+DL(v.ref0)+' – '+DL(v.ref1)+'): '+v.ref.length+' de '+c.MIN_N);if(a)t.push('reciente ('+DL(v.rec0)+' – '+DL(v.hoy)+'): '+v.rec.length+' de '+c.MIN_N);
 return'Rodajes Z2 comparables insuficientes · '+t.join(' · ')}
function indEF(v,cfg){
 const c=cfg||PG,N='EF · rodajes Z2';
 if(v.rec.length<c.MIN_N||v.ref.length<c.MIN_N)return nd('ef',N,faltan(v,c),{nRec:v.rec.length,nRef:v.ref.length});
 const a=med(v.rec.map(q=>q.ef)),b=med(v.ref.map(q=>q.ef)),p=(a-b)/b,difIF=mean(v.rec.map(q=>q.iff))-mean(v.ref.map(q=>q.iff));
 return{id:'ef',nombre:N,estado:p>c.RUIDO_EF?'mejora':p<-c.RUIDO_EF?'retroceso':'estable',rec:a,ref:b,delta:p*100,unidad:'%',nRec:v.rec.length,nRef:v.ref.length,difIF,aviso:Math.abs(difIF)>=c.DIF_IF-1e-9};
}
function indDesacople(v,cfg){
 const c=cfg||PG,N='Desacople Pw:Hr · rodajes Z2',r=v.rec.filter(q=>q.dc!=null),f=v.ref.filter(q=>q.dc!=null);
 if(v.rec.length<c.MIN_N||v.ref.length<c.MIN_N)return nd('dc',N,faltan(v,c),{nRec:r.length,nRef:f.length});
 if(r.length<c.MIN_N||f.length<c.MIN_N)return nd('dc',N,'Rodajes con desacople insuficientes ('+r.length+' recientes, '+f.length+' de referencia; mínimo '+c.MIN_N+')',{nRec:r.length,nRef:f.length});
 const a=med(r.map(q=>q.dc)),b=med(f.map(q=>q.dc)),d=a-b;
 return{id:'dc',nombre:N,estado:d<-c.RUIDO_DC?'mejora':d>c.RUIDO_DC?'retroceso':'estable',rec:a,ref:b,delta:d,unidad:'pp',nRec:r.length,nRef:f.length};
}

/* ---------- 3: curva de potencia ---------- */
/* cur = {rec:{seg:W}, prev:{seg:W}, recDesde, recHasta, prevDesde, prevHasta} */
function indCurva(cur,hoy,cfg){
 const c=cfg||PG,N='Curva de potencia';
 if(!cur||!cur.rec||!cur.prev)return nd('curva',N,'Sin curva de los 45 días anteriores: falta datos/progresion.json (scripts/sync_progresion.py, v155)');
 const filas=c.CURVA_SEG.map(seg=>{const a=nn(cur.rec[seg]),b=nn(cur.prev[seg]);if(a==null||b==null||b<=0)return{seg,a,b,pct:null,estado:'nd'};
  const p=(a-b)/b,m=c.RUIDO_POT[seg]!=null?c.RUIDO_POT[seg]:c.RUIDO_CURVA;return{seg,a,b,pct:p*100,margen:m*100,estado:p>m?'mejora':p<-m?'retroceso':'estable'}});
 const base=filas.filter(f=>c.CURVA_VERD.indexOf(f.seg)>=0&&f.pct!=null);
 if(base.length<2)return nd('curva',N,'Curva incompleta: menos de 2 duraciones comparables entre 1 y 60 min',{filas});
 const m=med(base.map(f=>f.pct));
 const edad=cur.recHasta&&ISO.test(cur.recHasta)?diffD(hoy,cur.recHasta):null;
 return{id:'curva',nombre:N,estado:m>c.RUIDO_CURVA*100?'mejora':m<-c.RUIDO_CURVA*100?'retroceso':'estable',delta:m,unidad:'%',filas,nBase:base.length,
  recDesde:cur.recDesde,recHasta:cur.recHasta,prevDesde:cur.prevDesde,prevHasta:cur.prevHasta,viejo:edad!=null&&edad>c.CURVA_EDAD_MAX,edad};
}

/* ---------- 4: eFTP de Intervals ---------- */
function indEftp(serie,hoy,cfg){
 const c=cfg||PG,N='eFTP (modelo de Intervals)';
 const S=(Array.isArray(serie)?serie:[]).filter(x=>x&&ISO.test(x.fecha||'')&&nn(x.valor)!=null&&x.fecha<=hoy).map(x=>({fecha:x.fecha,valor:+x.valor})).sort((a,b)=>a.fecha<b.fecha?-1:1);
 if(!S.length)return nd('eftp',N,'Sin serie de eFTP: falta datos/progresion.json (scripts/sync_progresion.py, v155)');
 const last=S[S.length-1];
 if(diffD(hoy,last.fecha)>c.EFTP_EDAD_MAX)return nd('eftp',N,'Último eFTP del '+DL(last.fecha)+' (hace '+diffD(hoy,last.fecha)+' días): demasiado antiguo');
 const t=addD(last.fecha,-c.EFTP_DIAS);let ref=null,dm=1e9;
 S.forEach(x=>{const dd=Math.abs(diffD(x.fecha,t));if(dd<=c.EFTP_TOL&&dd<dm){dm=dd;ref=x}});
 if(!ref)return nd('eftp',N,'Sin eFTP de hace '+c.EFTP_DIAS+' días para comparar (serie desde el '+DL(S[0].fecha)+')');
 const p=(last.valor-ref.valor)/ref.valor;
 return{id:'eftp',nombre:N,estado:p>c.RUIDO_EFTP?'mejora':p<-c.RUIDO_EFTP?'retroceso':'estable',rec:last.valor,ref:ref.valor,delta:p*100,unidad:'%',fRec:last.fecha,fRef:ref.fecha};
}

/* ---------- 5: rampa de CTL (contexto, no entra en el veredicto) ---------- */
/* ctl = {arr:[CTL diario], d0:'AAAA-MM-DD' del primer valor} */
function indRampa(ctl,hoy,cfg){
 const c=cfg||PG,N='Rampa de CTL';
 if(!ctl||!Array.isArray(ctl.arr)||!ISO.test(ctl.d0||''))return nd('rampa',N,'Sin CTL cargado',{contexto:true});
 const last=ctl.arr.length-1,fl=addD(ctl.d0,last);
 if(last<0||!isFinite(ctl.arr[last]))return nd('rampa',N,'Sin CTL cargado',{contexto:true});
 if(diffD(hoy,fl)>c.CTL_EDAD_MAX)return nd('rampa',N,'CTL desactualizado: último dato del '+DL(fl),{contexto:true});
 const i0=last-c.RAMPA_DIAS;
 if(i0<0||!isFinite(ctl.arr[i0]))return nd('rampa',N,'Faltan datos de CTL de hace '+c.RAMPA_DIAS+' días',{contexto:true});
 const rr=(ctl.arr[last]-ctl.arr[i0])/(c.RAMPA_DIAS/7);
 return{id:'rampa',nombre:N,contexto:true,estado:rr>=c.RAMPA_UMBRAL?'sube':rr<=-c.RAMPA_UMBRAL?'baja':'estable',alta:rr>=c.RAMPA_ALTA,delta:rr,unidad:'pts/sem',rec:+ctl.arr[last],ref:+ctl.arr[i0],fRec:fl,fRef:addD(ctl.d0,i0)};
}

/* ---------- veredicto ---------- */
function veredicto(inds,cfg){
 const c=cfg||PG,ev=inds.filter(i=>i&&!i.contexto&&i.estado!=='nd');
 if(ev.length<c.VERD_MIN_IND)return{estado:'nd',n:ev.length,m:0,e:0,r:0,score:0};
 const m=ev.filter(i=>i.estado==='mejora').length,r=ev.filter(i=>i.estado==='retroceso').length,e=ev.length-m-r,score=m-r;
 return{estado:score>=c.VERD_UMBRAL?'mejora':score<=-c.VERD_UMBRAL?'retroceso':'estable',n:ev.length,m,e,r,score};
}

/* ---------- cálculo completo (puro) ---------- */
/* E = {hoy, sesiones, curva, eftp, ctl, ftp:{ftp,fecha,tipo}|null, ready:{estado,motivos}|null, aviso:[], progFecha} */
function calcular(E,cfg){
 const c=cfg||PG,hoy=E.hoy,v=ventanasZ2(E.sesiones||[],hoy,c);
 const ef=indEF(v,c),dc=indDesacople(v,c),cu=indCurva(E.curva,hoy,c),ft=indEftp(E.eftp,hoy,c),ra=indRampa(E.ctl,hoy,c);
 const ver=veredicto([ef,dc,cu,ft],c),notas=[];
 if(ra.estado==='baja'&&ver.estado==='retroceso')notas.push('La carga ha bajado (CTL '+SG(ra.delta,1)+' pts/semana en 28 días): con menos carga es esperable perder rendimiento. No indica por sí solo que el plan falle.');
 if(ra.alta)notas.push('La rampa de CTL es alta ('+SG(ra.delta,1)+' pts/semana): si el rendimiento no sube, vigila la fatiga acumulada.');
 if(E.ready&&(E.ready.estado==='precaucion'||E.ready.estado==='comprometida')&&ver.estado!=='mejora')notas.push('Hoy tu estado de recuperación no es normal'+(E.ready.motivos&&E.ready.motivos.length?' ('+E.ready.motivos.join(', ')+')':'')+': las cifras recientes pueden estar penalizadas por fatiga.');
 if(ef.aviso)notas.push('El IF medio de los rodajes difiere '+F(Math.abs(ef.difIF),2)+' entre las dos ventanas: el EF sube con la intensidad, así que esta comparación es menos fiable.');
 if(cu.estado==='retroceso')notas.push('La curva de potencia solo sube con esfuerzos máximos: si en el periodo reciente no los has hecho, el descenso no es necesariamente pérdida de forma.');
 if(cu.viejo)notas.push('La curva de potencia termina el '+DL(cu.recHasta)+' (hace '+cu.edad+' días): el archivo de progresión está desactualizado.');
 (E.aviso||[]).forEach(x=>notas.push(x));
 return{hoy,ventana:v,ef,dc,curva:cu,eftp:ft,rampa:ra,veredicto:ver,notas,ftp:E.ftp||null,cfg:c};
}

/* ---------- datos de la web ---------- */
const LS='aff-prog-v1';
let D=null,ST={http:null,err:null,at:0,pidiendo:false};
function valida(j){return j&&typeof j==='object'&&j.tipo==='progresion'?j:null}
try{D=valida(JSON.parse(localStorage.getItem(LS)||'null'))}catch(e){D=null}
const UPo=()=>{try{return typeof UP!=='undefined'&&UP?UP:null}catch(e){return null}};
function gather(hoy){
 hoy=hoy||isoToday();
 const ses=[],aviso=[],U=UPo();
 if(U&&U.cal&&Array.isArray(U.cal.act))U.cal.act.forEach(a=>{if(a&&String(a.ty||'').toLowerCase()==='bici')ses.push({d:a.d,s:a.s,iff:a.iff,ef:a.ef,dc:a.dc,zp:a.zp,carrera:a.st==='carrera'})});
 if(D&&D.z2_previo&&Array.isArray(D.z2_previo.sesiones))D.z2_previo.sesiones.forEach(a=>{if(a)ses.push({d:a.fecha,s:a.seg,iff:a.if,ef:a.ef,dc:a.pw_hr,zp:a.zp,carrera:!!a.carrera})});
 let curva=null;
 if(D&&D.reciente45&&D.previo45&&D.reciente45.potencias&&D.previo45.potencias)curva={rec:D.reciente45.potencias,prev:D.previo45.potencias,recDesde:D.reciente45.desde,recHasta:D.reciente45.hasta,prevDesde:D.previo45.desde,prevHasta:D.previo45.hasta};
 let ctl=null;try{if(typeof FIT!=='undefined'&&FIT&&Array.isArray(FIT.ctl)&&typeof FD0!=='undefined')ctl={arr:FIT.ctl.slice(),d0:isoOf(FD0)}}catch(e){}
 let ftp=null;try{if(typeof FREG!=='undefined'&&Array.isArray(FREG)&&FREG.length){const r=FREG.slice().sort((a,b)=>a.d<b.d?-1:1).pop();if(r&&r.ftp)ftp={ftp:+r.ftp,fecha:r.d,tipo:r.t||''}}}catch(e){}
 let ready=null;try{if(window.AFFPREP&&typeof AFFPREP.readiness==='function'){const r=AFFPREP.readiness(hoy);if(r)ready={estado:r.estado,motivos:r.motivos||[]}}}catch(e){}
 if(!D)aviso.push('Falta datos/progresion.json: el EF y el desacople usan solo los rodajes de la temporada; curva de 45 + 45 días y eFTP quedan sin datos. Lo genera scripts/sync_progresion.py (v155).');
 else if(D.actualizado&&ISO.test(D.actualizado)&&diffD(hoy,D.actualizado)>PG.PROG_EDAD_MAX)aviso.push('El archivo de progresión es del '+DL(D.actualizado)+' (hace '+diffD(hoy,D.actualizado)+' días): revisa la Action de GitHub.');
 if(D&&Array.isArray(D.avisos))D.avisos.forEach(x=>aviso.push('Sincronización: '+x));
 return{hoy,sesiones:ses,curva,eftp:D&&Array.isArray(D.eftp_serie)?D.eftp_serie:null,ctl,ftp,ready,aviso};
}

/* ---------- pintado ---------- */
const OPEN={curva:false,rod:false,como:false};
const ETQ={mejora:['▲','Mejora'],estable:['▬','Estancamiento'],retroceso:['▼','Retroceso'],nd:['○','Sin datos'],sube:['▲','Sube'],baja:['▼','Baja']};
const pill=e=>'<span class="pg-st pg-'+e+'"><i aria-hidden="true">'+ETQ[e][0]+'</i>'+ETQ[e][1]+'</span>';
function fila(i,txt,dv){
 return'<div class="pg-r pg-'+i.estado+(i.contexto?' pg-ctx':'')+'"><div class="pg-l"><b>'+esc(i.nombre)+'</b><small>'+txt+'</small></div><div class="pg-rt">'+(dv?'<span class="pg-dv">'+esc(dv)+'</span>':'')+pill(i.estado)+'</div></div>'}
function html(R){
 const V=R.veredicto,ind=[R.ef,R.dc,R.curva,R.eftp];
 let top;
 if(V.estado==='nd')top='Sin datos suficientes: hacen falta al menos '+R.cfg.VERD_MIN_IND+' indicadores evaluables y hay '+V.n+'.';
 else top=V.m+' mejoran · '+V.e+' sin cambio relevante · '+V.r+' retroceden (de '+V.n+' evaluables).';
 const f=[];
 const ef=R.ef;f.push(ef.estado==='nd'?fila(ef,esc(ef.motivo)):fila(ef,F(ef.rec,2)+' frente a '+F(ef.ref,2)+' · '+ef.nRec+' y '+ef.nRef+' rodajes',SG(ef.delta,1)+' %'));
 const dc=R.dc;f.push(dc.estado==='nd'?fila(dc,esc(dc.motivo)):fila(dc,F(dc.rec,1)+' % frente a '+F(dc.ref,1)+' % · '+dc.nRec+' y '+dc.nRef+' rodajes · menor es mejor',SG(dc.delta,1)+' pp'));
 const cu=R.curva;f.push(cu.estado==='nd'?fila(cu,esc(cu.motivo)):fila(cu,'Mediana de 1–60 min · '+DL(cu.recDesde)+' – '+DL(cu.recHasta)+' frente a los 45 días anteriores',SG(cu.delta,1)+' %'));
 const ft=R.eftp;f.push(ft.estado==='nd'?fila(ft,esc(ft.motivo)):fila(ft,F(ft.rec,0)+' W ('+DL(ft.fRec)+') frente a '+F(ft.ref,0)+' W ('+DL(ft.fRef)+')',SG(ft.delta,1)+' %'));
 const ra=R.rampa;f.push(ra.estado==='nd'?fila(ra,esc(ra.motivo)):fila(ra,'CTL '+F(ra.rec,1)+' frente a '+F(ra.ref,1)+' hace 28 días · contexto de carga, no puntúa'+(ra.alta?' · rampa alta':''),SG(ra.delta,1)+' pts/sem'));
 /* curva por duración */
 let cd='';
 if(cu.filas)cd='<details class="pg-det" data-pg="curva"'+(OPEN.curva?' open':'')+'><summary>Curva de potencia por duración</summary><div class="pg-tw"><table><thead><tr><th>Duración</th><th class="n">Reciente</th><th class="n">Anterior</th><th class="n">Cambio</th><th>Estado</th></tr></thead><tbody>'+
  cu.filas.map(x=>'<tr><td>'+DUR[x.seg]+(R.cfg.CURVA_VERD.indexOf(x.seg)<0?' <small>(no puntúa)</small>':'')+'</td><td class="n">'+(x.a==null?'—':F(x.a,0)+' W')+'</td><td class="n">'+(x.b==null?'—':F(x.b,0)+' W')+'</td><td class="n">'+(x.pct==null?'—':SG(x.pct,1)+' %')+'</td><td>'+pill(x.estado)+'</td></tr>').join('')+
  '</tbody></table></div><p class="note">Reciente: '+DL(cu.recDesde)+' – '+DL(cu.recHasta)+'. Anterior: '+DL(cu.prevDesde)+' – '+DL(cu.prevHasta)+'. Mejor potencia de cada ventana. Márgenes de ruido: 5 s ±5 %, 1 min ±4 %, resto ±3 %.</p></details>';
 /* rodajes */
 const V2=R.ventana,all=V2.ref.concat(V2.rec);
 let rd='<details class="pg-det" data-pg="rod"'+(OPEN.rod?' open':'')+'><summary>Rodajes Z2 comparables ('+V2.rec.length+' recientes · '+V2.ref.length+' de referencia)</summary>'+
  (all.length?'<div class="pg-tw"><table><thead><tr><th>Fecha</th><th class="n">Min</th><th class="n">IF</th><th class="n">EF</th><th class="n">Pw:Hr</th></tr></thead><tbody>'+
   all.slice().reverse().map(q=>'<tr class="'+(q.d>=V2.rec0?'':'pg-old')+'"><td>'+DL(q.d)+(q.d>=V2.rec0?'':' <small>ref.</small>')+'</td><td class="n">'+F(q.min,0)+'</td><td class="n">'+F(q.iff,2)+'</td><td class="n">'+F(q.ef,2)+'</td><td class="n">'+(q.dc==null?'—':F(q.dc,1)+' %')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="note">Ningún rodaje cumple los criterios en estas dos ventanas.</p>')+
  '<p class="note">Reciente: '+DL(V2.rec0)+' – '+DL(V2.hoy)+'. Referencia: '+DL(V2.ref0)+' – '+DL(V2.ref1)+'. Se comparan medianas.</p></details>';
 const c=R.cfg;
 const como='<details class="pg-det" data-pg="como"'+(OPEN.como?' open':'')+'><summary>Cómo se calcula</summary><ul class="note">'+
  '<li><b>Rodaje Z2 comparable:</b> bici, no carrera, ≥ '+c.DUR_MIN+' min, IF '+F(c.IF_MIN,2)+'–'+F(c.IF_MAX,2)+' y ≤ '+F(c.Z4P_MAX*100,0)+' % del tiempo en Z4–Z7 de Intervals. Mínimo '+c.MIN_N+' rodajes por ventana.</li>'+
  '<li><b>Ventanas:</b> últimos '+c.VENT+' días frente a los '+c.REF+' anteriores (medianas). Márgenes de ruido: EF ±'+F(c.RUIDO_EF*100,0)+' %, desacople ±'+c.RUIDO_DC+' pp, eFTP ±'+F(c.RUIDO_EFTP*100,0)+' %, curva ±'+F(c.RUIDO_CURVA*100,0)+' % (mediana de 1–60 min). Dentro del margen = estancamiento.</li>'+
  '<li><b>Veredicto:</b> indicadores que mejoran − indicadores que retroceden (EF, desacople, curva, eFTP): ≥ +'+c.VERD_UMBRAL+' mejora, ≤ −'+c.VERD_UMBRAL+' retroceso, resto estancamiento. Un indicador sin datos no cuenta.</li>'+
  '<li><b>Qué no es:</b> el eFTP es una estimación del modelo de Intervals, no tu FTP del registro ni un umbral fisiológico (LT2, VT2, MLSS). CTL y su rampa son indicadores de modelo, no mediciones. El EF depende del calor, la hidratación, la fatiga y el terreno.</li></ul>'+
  (R.ftp?'<p class="note">FTP vigente en el registro: <b>'+F(R.ftp.ftp,0)+' W</b> ('+DL(R.ftp.fecha)+(R.ftp.tipo?' · '+esc(String(R.ftp.tipo).toLowerCase()):'')+'). Este panel no lo recalcula.</p>':'')+'</details>';
 return'<div class="card pg" data-pg-root><div class="pg-h"><div><h2>Progresión</h2><p class="note">Últimos '+c.VENT+' días frente a los '+c.REF+' anteriores · solo lectura</p></div>'+
  '<span class="pg-v pg-'+V.estado+'" role="status">'+(V.estado==='nd'?'○ Sin datos':ETQ[V.estado][0]+' '+ETQ[V.estado][1])+'</span></div>'+
  '<p class="pg-top">'+esc(top)+'</p><div class="pg-rows">'+f.join('')+'</div>'+cd+rd+como+
  (R.notas.length?'<ul class="note pg-n">'+R.notas.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
  '<p class="note">Una mejora o un retroceso son tendencias del periodo, no el veredicto del plan (eso llega con el «Veredicto del ciclo»).</p></div>';
}
let LASTR=null;
function mount(){
 try{
  const host=document.getElementById('cyc');if(!host)return;
  const old=document.getElementById('pgRoot');if(old)old.remove();
  const root=document.createElement('div');root.id='pgRoot';
  const pj=document.getElementById('pjRoot'),more=host.querySelector(':scope>.tp-more');
  if(pj&&pj.parentNode===host)pj.insertAdjacentElement('afterend',root);else if(more)host.insertBefore(root,more);else host.appendChild(root);
  LASTR=calcular(gather());root.innerHTML=html(LASTR);
  root.addEventListener('toggle',e=>{const t=e.target;if(t&&t.matches&&t.matches('details[data-pg]'))OPEN[t.dataset.pg]=t.open},true);
 }catch(e){console.error('Progresión (aff-progresion.js)',e)}
}

/* ---------- carga de datos/progresion.json ---------- */
function cargar(){
 if(!/^https?:$/.test(location.protocol)||ST.pidiendo)return Promise.resolve();
 ST.pidiendo=true;
 return fetch('datos/progresion.json',{cache:'no-store'}).then(x=>{ST.http=x.status;return x.ok?x.text():null}).then(t=>{
  ST.at=Date.now();
  if(!t){ST.err='no se pudo leer el archivo';return}
  let j=null;try{j=JSON.parse(t)}catch(e){}
  if(!valida(j)){ST.err='el archivo no es de progresión';return}
  ST.err=null;D=j;try{localStorage.setItem(LS,JSON.stringify(j))}catch(e){}
 }).catch(e=>{ST.err=String((e&&e.message)||e||'error')}).then(()=>{ST.pidiendo=false;mount()});
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-ST.at>12e4)cargar()});

/* ---------- enganche: cycles() como aff-proyeccion y aff-temporada ---------- */
try{
 const orig=window.cycles;
 if(typeof orig==='function')window.cycles=function(){const r=orig.apply(this,arguments);try{mount()}catch(e){console.error('Progresión',e)}return r};
}catch(e){console.error('Progresión (cycles)',e)}

window.AFFPROG={version:'v155',cfg:PG,comparable,ventanasZ2,indEF,indDesacople,indCurva,indEftp,indRampa,veredicto,calcular,gather,html,mount,cargar,datos:()=>D,estado:()=>({http:ST.http,error:ST.err,ultimo:LASTR})};
mount();
setTimeout(mount,0); /* una vez cargados todos los scripts (AFFPREP, FREG…) */
cargar();
}catch(e){try{console.error('Progresión (aff-progresion.js)',e)}catch(x){}}})();
