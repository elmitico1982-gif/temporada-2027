/* v83 · Calendario: las sesiones planificadas borradas en Intervals.icu también se borran en la web.
   Problema: aff-core.js fusiona el archivo de calendario por rango de fechas (desde–hasta; si faltan, primera–última fecha del archivo)
   y conserva todo lo que queda fuera. Una sesión planificada borrada en Intervals ya no viene en el archivo; si su fecha caía
   después del rango, la web conservaba la copia antigua. Las modificadas sí se actualizaban porque estaban dentro del rango.
   Regla nueva (solo para «planificadas»): lo planificado desde la fecha inicial del archivo en adelante se sustituye por lo que traiga el archivo.
   Se aplica solo si el archivo trae la lista «planificadas» (aunque esté vacía). Actividades realizadas: sin cambios (se siguen fusionando por rango).
   No modifica aff-core.js: envuelve loadFile desde fuera, igual que aff-avit.js con chkItems y tab. */
(function(){
 try{
  const orig=window.loadFile;
  if(typeof orig!=='function')return;
  const iso=v=>{if(v==null)return null;const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):null};
  window.loadFile=function(slot,txt){
   let j=null,info=null,txt2=txt;
   try{
    j=JSON.parse(txt);
    if(slot==='cal'&&j&&!Array.isArray(j)&&j.tipo==='calendario'&&Array.isArray(j.planificadas)){
     const s0=(typeof SEASON0!=='undefined'?SEASON0:'2026-11-09'),
      A=(j.actividades||[]).map(a=>iso(a&&a.fecha)).filter(d=>d&&d>=s0),
      P=j.planificadas.map(a=>iso(a&&a.fecha)).filter(d=>d&&d>=s0),
      all=A.concat(P).sort();
     if(all.length){
      const maxP=P.length?P.slice().sort().pop():null,
       d0=j.desde?iso(j.desde):all[0];
      let d1=j.hasta?iso(j.hasta):all[all.length-1];
      /* si el archivo trae planificadas posteriores a «hasta», se amplía el rango para no descartarlas */
      if(maxP&&d1&&maxP>d1){d1=maxP;j.hasta=maxP;txt2=JSON.stringify(j)}
      if(d0&&d1)info={d0,d1};
     }
    }
   }catch(e){info=null;txt2=txt}
   const before=(typeof UP!=='undefined'&&UP)?UP.cal:null;
   const r=orig.call(this,slot,txt2);
   try{
    if(info&&typeof UP!=='undefined'&&UP&&UP.cal&&UP.cal!==before&&Array.isArray(UP.cal.plan)){
     /* lo que quede después de «hasta» no viene del archivo: son copias antiguas (sesiones borradas en Intervals) */
     const keep=UP.cal.plan.filter(x=>x&&x.d<=info.d1),gone=UP.cal.plan.length-keep.length;
     if(gone>0){
      UP.cal.plan=keep;
      if(typeof saveUP==='function')saveUP();
      if(typeof refreshAll==='function')refreshAll();
      const e=document.querySelector('[data-m="cal"]');
      if(e)e.textContent+=' '+gone+(gone===1?' planificada antigua posterior eliminada':' planificadas antiguas posteriores eliminadas')+' (ya no están en Intervals).';
     }
    }
   }catch(e){console.error('aff-calfix',e)}
   return r;
  };
 }catch(e){console.error('aff-calfix',e)}
})();
