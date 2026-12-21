/* OLD KRAFT · ok-categoria.js — la categoría del alumno (Deportista / Salud y bienestar) gobierna el comportamiento.
   FUENTE ÚNICA: S.perfil.tipo (ya guardada por el INDEX en Supabase: alumnos.data.perfil.tipo). Este módulo NO guarda la
   categoría en otro sitio, no toca Supabase, tablas ni autenticación: solo la LEE (vía tipoAl()) y adapta módulos.
   Cada adaptación está protegida: si algo falla, se muestra la vista original del INDEX. */
(function(root){
'use strict';
var K=root.OKCAT=root.OKCAT||{};
var CFG={
 deportista:{nombre:'Deportista',
  orden:['fuerza','potencia','resistencia','rom','equilibrio','funcional','antropometria'],
  alcance:['fuerza','potencia','resistencia','rom','equilibrio'],
  prior:['fuerza','potencia','resistencia','rom'],
  titulo:'Rendimiento deportivo',
  foco:'fuerza, potencia, velocidad, resistencia y movilidad',
  pdf:'Informe de Rendimiento Deportivo',
  pdfSec:'Evaluaciones de rendimiento · fuerza, potencia, velocidad, resistencia y movilidad',
  foot:'Rendimiento deportivo',
  graf:['sprint','salto','horizontal','dominadas','flexiones','sentadilla_reps','cooper','plancha']},
 salud:{nombre:'Salud y bienestar',
  orden:['antropometria','funcional','fuerza','resistencia','rom','equilibrio','potencia'],
  alcance:['antropometria','funcional','fuerza','resistencia','rom','equilibrio'],
  prior:['antropometria','funcional','fuerza','resistencia','rom'],
  titulo:'Condición física y bienestar',
  foco:'condición física general, fuerza funcional, resistencia, movilidad articular, composición corporal y medidas',
  pdf:'Informe de Condición Física y Bienestar',
  pdfSec:'Evaluaciones de condición física general, movilidad y composición corporal',
  foot:'Condición física y bienestar',
  graf:['peso','cintura','fms_total','plancha','caminata6','cooper','flexiones','sentadilla_reps']}
};
var MENOR={sprint:1};                       // en estas pruebas bajar el valor = mejorar (tiempo)
var NEUTRAL_KEYS={control_motor:1,fuerza_isometrica:1}; // sin unidad/sentido definido: solo se muestra la variación
function ready(){return typeof root.tipoAl==='function'&&Array.isArray(root.EVGROUPS)&&typeof root.S!=='undefined'}
function cat(){try{return root.tipoAl()==='deportista'?'deportista':'salud'}catch(e){return'salud'}}
function esc(s){return typeof root.esc==='function'?root.esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function isCoachSel(){try{return root.MODE==='coach'&&!root.U.prev&&!!root.U.sel}catch(e){return false}}
function fd(d){try{return typeof root.fmt==='function'?root.fmt(d):d}catch(e){return d}}
function num(x){return x!=null&&x!==''&&isFinite(Number(x))}
function rnd(x,n){var f=Math.pow(10,n);return Math.round(x*f)/f}
function pf(v){var r=Math.round(v*10)/10;return(r===Math.round(r)?String(Math.round(r)):r.toFixed(1)).replace('.',',')}
function nf(v,dec){return(Math.round(v*Math.pow(10,dec))/Math.pow(10,dec)).toFixed(dec).replace('.',',')}

/* ---- Catálogo derivado de EVGROUPS (no se duplica: lo que el INDEX defina es lo que se usa) ---- */
function specOf(key){var a=root.EVIDX&&root.EVIDX[key];return a?{k:a[0],l:a[1],step:a[2]}:null}
function groupOf(key){var r=null;root.EVGROUPS.forEach(function(g){g[2].forEach(function(sp){if(sp.split('|')[0]===key)r=g[0]})});return r}
function decOf(step){return String(step).indexOf('.')>-1?String(step).split('.')[1].length:0}
function isNeutral(key){return groupOf(key)==='antropometria'||!!NEUTRAL_KEYS[key]}
var FMS=['fms_squat','fms_hurdle','fms_lunge','fms_shoulder','fms_aslr','fms_pushup','fms_rotary'];
function val(q,key){if(key==='fms_total'){var ok=FMS.every(function(k){return num(q[k])});return ok?FMS.reduce(function(a,k){return a+Number(q[k])},0):null}
 return num(q[key])?Number(q[key]):null}
function labelOf(key){if(key==='fms_total')return'FMS total (máx. 21)';var s=specOf(key);return s?s.l:key}
function decKey(key){if(key==='fms_total')return 0;var s=specOf(key);return s?decOf(s.step):1}
function evsSorted(src){return(src||root.S.evaluaciones||[]).filter(function(q){return q&&q.fecha}).slice().sort(function(a,b){return a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0})}

/* ---- Comparación válida (sentido correcto por prueba; sin porcentajes engañosos) ---- */
function compare(key,a,b){
 var dec=decKey(key),abs=rnd(b-a,dec+1);
 if(isNeutral(key)){return{neutral:1,abs:abs,pct:a>0?rnd((b-a)/a*100,1):null,estado:'variacion'}}
 var mej=MENOR[key]?a-b:b-a,eps=1e-9,estado=mej>eps?'mejora':mej<-eps?'retroceso':'igual';
 return{abs:abs,pct:estado==='igual'?0:(a>0?rnd(Math.abs(mej)/a*100,1):null),estado:estado}}
function estadoHtml(c){
 if(c.neutral)return c.pct==null?'—':'Variación '+(c.pct>0?'+':'')+pf(c.pct)+'%';
 if(c.estado==='igual')return'Sin cambio';
 var p=c.pct==null?'':' '+pf(c.pct)+'%';
 return'<span class="dl'+(c.estado==='retroceso'?' neg':'')+'">'+(c.estado==='mejora'?'Mejora':'Retroceso')+p+'</span>'}
function estadoTxt(c){if(c.neutral)return c.pct==null?'-':'Variacion '+(c.pct>0?'+':'')+pf(c.pct)+'%';if(c.estado==='igual')return'Sin cambio';return(c.estado==='mejora'?'Mejora':'Retroceso')+(c.pct==null?'':' '+pf(c.pct)+'%')}

/* ---- Filas de análisis: primera vs última evaluación (y cambio vs la anterior) ---- */
function keysInScope(c){var out=[];CFG[c].alcance.forEach(function(gid){root.EVGROUPS.forEach(function(g){if(g[0]!==gid)return;g[2].forEach(function(sp){out.push(sp.split('|')[0])});if(gid==='funcional')out.push('fms_total')})});return out}
function rows(c,evs){var out=[];
 keysInScope(c).forEach(function(k){var pts=[];evs.forEach(function(q){var v=val(q,k);if(v!=null)pts.push({f:q.fecha,v:v})});
  if(pts.length<2)return;var a=pts[0],b=pts[pts.length-1],p=pts.length>2?pts[pts.length-2]:null;
  out.push({k:k,label:labelOf(k),dec:decKey(k),a:a,b:b,c:compare(k,a.v,b.v),p:p,cp:p?compare(k,p.v,b.v):null,n:pts.length,neutral:isNeutral(k)})});
 return out}
/* ---- PR: mejor valor registrado por prueba (solo pruebas con sentido definido) ---- */
function prs(c,evs){var out=[];
 keysInScope(c).forEach(function(k){if(isNeutral(k))return;var best=null,n=0;evs.forEach(function(q){var v=val(q,k);if(v==null)return;n++;if(!best||(MENOR[k]?v<best.v:v>best.v))best={v:v,f:q.fecha}});
  if(best){var lastQ=evs[evs.length-1],lv=val(lastQ,k);out.push({k:k,label:labelOf(k),dec:decKey(k),best:best,n:n,nuevo:n>1&&lv!=null&&lv===best.v&&best.f===lastQ.fecha})}});
 return out}

/* ---- Panel de la pestaña Progreso (vista del coach) ---- */
function panel(c,evs){var C=CFG[c],h='<div class="card" id="okcat-panel"><div class="top"><h3>'+esc(C.titulo)+'</h3></div>';
 h+='<small>Categoría del alumno: <b>'+esc(C.nombre)+'</b>. Foco: '+esc(C.foco)+'.</small>';
 if(!evs.length)return h+'<p class="vacio">Aún no hay evaluaciones guardadas. Registra una en la pestaña Perfil → «Evaluación física modular» para ver aquí el análisis.</p></div>';
 var R=rows(c,evs);
 if(!R.length)h+='<p class="vacio">Hay '+evs.length+' evaluación'+(evs.length>1?'es':'')+', pero se necesitan al menos dos con la misma prueba para comparar inicial y final.</p>';
 else{h+='<div class="wrap"><table><tr><th>Prueba</th><th>Inicial</th><th>Última</th><th>Dif.</th><th>Mejora / cambio</th><th>vs anterior</th></tr>';
  R.forEach(function(r){h+='<tr><td>'+esc(r.label)+'</td><td class="nw">'+nf(r.a.v,r.dec)+'<span class="un">'+esc(fd(r.a.f))+'</span></td><td class="nw">'+nf(r.b.v,r.dec)+'<span class="un">'+esc(fd(r.b.f))+'</span></td><td class="nw">'+(r.c.abs>0?'+':'')+nf(r.c.abs,r.dec)+'</td><td class="nw">'+estadoHtml(r.c)+'</td><td class="nw">'+(r.cp?(r.cp.neutral?((r.cp.abs>0?'+':'')+nf(r.cp.abs,r.dec)):estadoHtml(r.cp)):'—')+'</td></tr>'});
  h+='</table></div><p class="legend"><b>Cómo leerlo:</b> compara la primera y la última evaluación. En tiempos (sprint) bajar es mejorar; en repeticiones, distancias, saltos y rango articular subir es mejorar. Medidas corporales (peso, perímetros, pliegues) solo muestran su variación, sin juzgarla.</p>'}
 if(c==='deportista'){var P=prs(c,evs);if(P.length){h+='<h3 style="margin-top:14px">Marcas personales (PR) en evaluaciones</h3><div class="wrap"><table><tr><th>Prueba</th><th>Mejor marca</th><th>Fecha</th><th></th></tr>';
  P.slice(0,14).forEach(function(p){h+='<tr><td>'+esc(p.label)+'</td><td class="nw"><b>'+nf(p.best.v,p.dec)+'</b></td><td class="nw">'+esc(fd(p.best.f))+'</td><td>'+(p.nuevo?'<span class="dl">Nuevo PR</span>':'')+'</td></tr>'});h+='</table></div>'}}
 var G=graphs(c,evs);if(G)h+=G;
 return h+'</div>'}
function graphs(c,evs){if(typeof root.chart!=='function')return'';var out='',n=0,labels=evs.map(function(q){return fd(q.fecha)});
 CFG[c].graf.forEach(function(k){if(n>=4)return;var pts=evs.map(function(q){return val(q,k)});if(pts.filter(function(v){return v!=null}).length<2)return;
  var lb=labelOf(k);try{out+='<h3 style="margin-top:14px">'+esc(lb)+'</h3>'+root.chart(pts,labels,{unit:lb,dec:decKey(k),nostar:true,dotTx:lb+' en cada evaluación',label:'Gráfico de '+lb});n++}catch(e){console.error(e)}});return out}

/* ---- Reordenar EVGROUPS según categoría (es una permutación: no se pierde ningún dato) ---- */
function reorder(c){var o=CFG[c].orden;root.EVGROUPS.sort(function(a,b){var i=o.indexOf(a[0]),j=o.indexOf(b[0]);return(i<0?99:i)-(j<0?99:j)})}

/* ---- Envoltorios seguros ---- */
function wrap(name,fn){var orig=root[name];if(typeof orig!=='function'||orig.__okcat)return false;
 var w=function(){var base;try{base=orig.apply(this,arguments)}catch(e){throw e}
  try{return fn.call(this,base,arguments)}catch(e){console.error('[OKCAT] '+name,e);return base}};
 w.__okcat=1;w.__orig=orig;root[name]=w;return true}

function install(){if(!ready())return false;
 /* Evaluación del coach: orden y apertura según categoría */
 var oE=root.evaluationCard;if(typeof oE==='function'&&!oE.__okcat){
  var wE=function(){var c=cat();try{reorder(c)}catch(e){console.error(e)}var h=oE.apply(this,arguments);
   try{if(!h)return h;var C=CFG[c];
    h=h.replace('<h3>Evaluación física modular</h3>','<h3>Evaluación física modular</h3><div class="cn" id="okcat-banner"><b>Categoría: '+esc(C.nombre)+'</b> · prioridad: '+esc(C.foco)+'. Los grupos prioritarios aparecen primero y abiertos; los demás siguen disponibles.</div>');
    C.prior.forEach(function(g){h=h.replace('id="evmod_'+g+'"','id="evmod_'+g+'" open')})}catch(e){console.error('[OKCAT] evaluationCard',e)}
   return h};wE.__okcat=1;wE.__orig=oE;root.evaluationCard=wE}
 /* Progreso del coach: panel de la categoría arriba y tarjetas reordenadas */
 wrap('progView',function(h){if(!isCoachSel())return h;var c=cat(),evs=evsSorted(),p=panel(c,evs),pr='',pc='',wc='';
  try{pr=typeof root.prCard==='function'?root.prCard():'';pc=typeof root.photoCompare==='function'?root.photoCompare():'';wc=typeof root.wCard==='function'?root.wCard():''}catch(e){}
  function cut(s){if(s&&h.indexOf(s)>-1){h=h.split(s).join('');return true}return false}
  var tail='',head='';
  if(c==='deportista'){var a=cut(pr),b=cut(pc);head=(a?pr:'')+(b?pc:'')}      /* PR y comparación de cargas suben */
  else{var d=cut(wc);head=d?wc:'';var e=cut(pr),f=cut(pc);tail=(e?pr:'')+(f?pc:'')}  /* peso corporal sube; PR/cargas bajan */
  var at=h.indexOf('<div class="kpi">');var ins=p+head;
  h=at>-1?h.slice(0,at)+ins+h.slice(at):ins+h;return h+tail});
 /* PDF de evaluación: título, secciones y páginas de análisis según categoría */
 var oPdf=root.pdfEvalBuild;if(typeof oPdf==='function'&&!oPdf.__okcat&&root.PDFX&&typeof root.PDFX.Doc==='function'){
  var w=function(m){var c=cat(),C=CFG[c],O=root.PDFX.Doc,evs=evsSorted(m&&m.evAll);
   function mp(s){s=String(s);if(s==='Informe de Evaluación Física')return C.pdf;if(s==='Evaluaciones físicas · antropometría, FMS y más')return C.pdfSec;
    if(/ · Evaluación física$/.test(s))return s.replace(/Evaluación física$/,C.foot);return s}
   root.PDFX.Doc=function(){var d=new O(),t=d.text,f=d.footer;
    d.text=function(x,y,s,sz,o){return t.call(d,x,y,mp(s),sz,o)};
    d.footer=function(cb){try{extra(d,c,evs)}catch(e){console.error('[OKCAT] pdf',e)}return f.call(d,cb)};return d};
   try{return oPdf.apply(this,arguments)}finally{root.PDFX.Doc=O}};
  w.__okcat=1;w.__orig=oPdf;root.pdfEvalBuild=w}
 return true}

/* ---- Páginas extra del PDF (mismo estilo negro y naranja del INDEX) ---- */
function extra(d,c,evs){var C=CFG[c],W=d.W,H=d.H,mx=36,cw=W-2*mx,y=0,ORG='#ff8a1f',INK='#f2f4ef',MU='#9aa1ad',LN='#2a2f38',BG='#0b0d10',GR='#2fbf71',RD='#ff6b6b';
 function np(){d.page();d.rect(0,0,W,H,BG);d.rect(mx,22,cw,2,ORG);y=44}
 function need(h){if(y+h>H-50){np();return true}return false}
 function txt(s,x,yy,sz,o){d.text(x,yy,s,sz,o)}
 np();d.rect(mx,y,4,24,ORG);txt('Análisis · '+C.titulo,mx+12,y+17,13,{b:1});y+=34;
 txt('Categoría del alumno: '+C.nombre+' · '+evs.length+' evaluación'+(evs.length===1?'':'es')+' registrada'+(evs.length===1?'':'s'),mx,y+8,8,{c:MU});y+=20;
 var R=rows(c,evs);
 if(!R.length){txt('Se necesitan al menos dos evaluaciones con la misma prueba para comparar inicial y final.',mx,y+10,9,{c:MU});return}
 var x1=mx+cw*0.40,x2=mx+cw*0.52,x3=mx+cw*0.64,x4=mx+cw*0.74,x5=mx+cw-4;
 d.rect(mx,y,cw,16,'#1f242c');d.rect(mx,y,3,16,ORG);
 txt('PRUEBA',mx+9,y+11,7.5,{b:1,c:ORG});txt('INICIAL',x1,y+11,7.5,{b:1,c:MU,al:'r'});txt('ÚLTIMA',x2,y+11,7.5,{b:1,c:MU,al:'r'});txt('DIF.',x3,y+11,7.5,{b:1,c:MU,al:'r'});txt('MEJORA / CAMBIO',x5,y+11,7.5,{b:1,c:MU,al:'r'});y+=16;
 R.forEach(function(r,i){if(need(15)){}
  if(i%2)d.rect(mx,y,cw,15,'#101318');d.line(mx,y+15,mx+cw,y+15,LN,.3);
  var s=r.label;while(s.length>8&&d.W&&s.length>34)s=s.slice(0,-1);
  txt(s,mx+9,y+10.5,8,{c:INK});txt(nf(r.a.v,r.dec),x1,y+10.5,8.5,{al:'r'});txt(nf(r.b.v,r.dec),x2,y+10.5,8.5,{b:1,c:ORG,al:'r'});
  txt((r.c.abs>0?'+':'')+nf(r.c.abs,r.dec),x3,y+10.5,8.5,{al:'r'});
  txt(estadoTxt(r.c),x5,y+10.5,8,{b:1,al:'r',c:r.c.neutral||r.c.estado==='igual'?MU:r.c.estado==='mejora'?GR:RD});y+=15});
 y+=8;need(30);
 txt('Compara la primera y la última evaluación. En tiempos bajar es mejorar; en repeticiones, distancias, saltos y rango articular subir es mejorar. Medidas corporales solo muestran variación. Mediciones de seguimiento, no diagnóstico.',mx,y+8,6.8,{c:MU});y+=18;
 if(c==='deportista'){var P=prs(c,evs);if(P.length){need(40);y+=6;d.rect(mx,y,3,13,ORG);txt('Marcas personales (PR) registradas en evaluaciones',mx+10,y+11,10,{b:1});y+=22;
  P.slice(0,16).forEach(function(p){need(15);txt(p.label,mx+9,y+10.5,8,{c:INK});txt(nf(p.best.v,p.dec),x2,y+10.5,8.5,{b:1,c:ORG,al:'r'});txt(String(fd(p.best.f)),x3+30,y+10.5,8,{c:MU,al:'r'});if(p.nuevo)txt('Nuevo PR',x5,y+10.5,8,{b:1,c:GR,al:'r'});d.line(mx,y+15,mx+cw,y+15,LN,.3);y+=15})}}}

/* ---- Cambio de categoría: queda registrado y todo se actualiza solo ---- */
var pending=null;
root.document&&root.document.addEventListener('change',function(e){if(e.target&&e.target.id==='pf_tipo'&&ready())pending=cat()},true);   /* captura: aún es la categoría anterior */
root.document&&root.document.addEventListener('change',function(e){if(!(e.target&&e.target.id==='pf_tipo'))return;var from=pending;pending=null;
 setTimeout(function(){if(!ready())return;var to=cat();if(from==null||from===to)return;
  try{var p=root.S.perfil;p.tipoHist=(Array.isArray(p.tipoHist)?p.tipoHist:[]).concat([{de:from,a:to,f:(typeof root.today==='function'?root.today():'')}]).slice(-20);
   if(typeof root.save==='function')root.save()}catch(x){console.error(x)}
  try{if(typeof root.draw==='function')root.draw()}catch(x){console.error(x)}
  try{root.document.dispatchEvent(new root.CustomEvent('okcat:change',{detail:{de:from,a:to}}))}catch(x){}},0)});

K.cat=cat;K.config=CFG;K.rows=function(src){return rows(cat(),evsSorted(src))};K.prs=function(src){return prs(cat(),evsSorted(src))};K.compare=compare;K.isDeportista=function(){return cat()==='deportista'};
K.install=install;
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>40)clearInterval(iv)},250)}
})(window);
