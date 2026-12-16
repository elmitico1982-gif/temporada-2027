/* AFF · v111 · Eventos planificados de Intervals para la revisión semanal.
   calendario.json trae «eventos»: todos los entrenamientos planificados de la temporada (pasados y futuros),
   con el emparejamiento que hace Intervals con la actividad real. Este archivo los guarda en UP.cal.ev sin tocar aff-core.js:
   envuelve loadFile (carga manual y automática) y, tras la carga normal del calendario, añade los eventos.
   Cada evento: {d, n, s, tss, iff, h, ty:'bici'|'fuerza', nt:1 si es una nota de fuerza, pa:1 si Intervals lo emparejó,
   ac:{d,s,tss,iff,n}|null con los datos de la actividad emparejada}. Lo usa weeklyReview() en aff-planificador.js.
   v111: «h» = hora de inicio de la sesión planificada ("HH:MM"), o null si el archivo no la trae o es 00:00
   (Intervals usa 00:00 cuando la sesión no tiene hora). La usa Nutrición para repartir las comidas por hora. */
(function(){
 if(typeof loadFile!=='function'||typeof UP==='undefined')return;
 const orig=loadFile;
 const ISO=/^\d{4}-\d{2}-\d{2}$/;
 const nn=v=>v==null||v===''||!Number.isFinite(Number(v))?null:Number(v);
 const day=v=>{const s=String(v||'').slice(0,10);return ISO.test(s)?s:null};
 const hh=v=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(v==null?'':v).trim());if(!m)return null;const h=+m[1],n=+m[2];if(h>23||n>59||(h===0&&n===0))return null;return(h<10?'0':'')+h+':'+m[2]};
 function conv(e){
  if(!e||typeof e!=='object')return null;const d=day(e.fecha);if(!d)return null;
  const a=e.act&&typeof e.act==='object'?e.act:null,ad=a?day(a.fecha):null;
  return{d,n:String(e.nombre||'Entrenamiento'),s:nn(e.segundos),tss:nn(e.tss),iff:nn(e.if),h:hh(e.hora),
   ty:String(e.tipo||'bici').toLowerCase()==='fuerza'?'fuerza':'bici',nt:e.nota?1:0,pa:e.emparejada?1:0,
   ac:ad?{d:ad,s:nn(a.segundos),tss:nn(a.tss),iff:nn(a.if),n:String(a.nombre||'')}:null}}
 loadFile=function(slot,txt){
  /* la carga normal del calendario sustituye UP.cal sin «ev»: se guardan antes los eventos que ya había */
  const prev=slot==='cal'&&UP.cal&&Array.isArray(UP.cal.ev)?UP.cal.ev:[];
  const r=orig.apply(this,arguments);
  if(slot!=='cal')return r;
  try{
   let j=null;try{j=JSON.parse(txt)}catch(x){}
   if(!j||j.tipo!=='calendario'||!UP.cal)return r;
   if(!Array.isArray(j.eventos)){if(prev.length&&!UP.cal.ev){UP.cal.ev=prev;if(typeof saveUP==='function')saveUP()}return r}
   const season=(typeof SEASON0==='string'?SEASON0:'0000-00-00');
   const E=j.eventos.map(conv).filter(e=>e&&e.d>=season);
   const ds=E.map(e=>e.d).sort(),d0=day(j.desde)||ds[0]||season,d1=day(j.hasta)||ds[ds.length-1]||'9999-12-31';
   const keep=prev.filter(e=>e&&(e.d<d0||e.d>d1));
   UP.cal.ev=keep.concat(E.filter(e=>e.d>=d0&&e.d<=d1)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
   if(typeof saveUP==='function')saveUP();
  }catch(e){try{console.error('aff-evt',e)}catch(x){}}
  return r}
})();
