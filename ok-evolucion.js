/* OLD KRAFT · ok-evolucion.js — EVOLUCIÓN DEPORTIVA (seguimiento semanal, comparaciones, gráficos, historial, informe y PDF)
   - Todos los datos viven en Supabase (tablas evo_pruebas, evo_registros, evo_periodos; ver MIGRACION_EVOLUCION_DEPORTIVA_NO_EJECUTADA.sql).
     Usa el cliente ya autenticado del INDEX (window.__sb). NO usa localStorage para datos. Sin tablas o sin conexión: mensaje claro, jamás datos falsos.
   - Perfil, edad y objetivos se leen del perfil existente (S.name, S.perfil). Se ofrece solo a alumnos "Deportista" (tipoAl()).
   - No modifica el INDEX: envuelve perfilView/perfilStu para agregar una tarjeta y abre su propia pantalla.
   - Errores: se muestran al usuario y se informan al Sentry ya existente vía okCapture() SIN datos del alumno (solo operación y código). */
(function(root){
'use strict';
var E=root.OKEVO={},doc=root.document;
var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
var CATS=[['fuerza','Fuerza'],['potencia','Potencia'],['velocidad','Velocidad'],['agilidad','Agilidad'],['coordinacion','Coordinación'],['resistencia','Resistencia'],['equilibrio','Equilibrio'],['movilidad','Movilidad'],['tecnica','Técnica deportiva'],['especifica','Evaluaciones específicas del deporte']];
var PRESETS=[['Salto vertical','potencia','cm','mayor',0],['Salto horizontal','potencia','cm','mayor',0],['Sprint 10 m','velocidad','s','menor',2],['Sprint 30 m','velocidad','s','menor',2],['Test de agilidad (T-test)','agilidad','s','menor',2],['Fondos','fuerza','rep','mayor',0],['Dominadas','fuerza','rep','mayor',0],['Plancha isométrica','resistencia','s','mayor',0]];
var EST=2;                       /* "estable": variación menor a 2 % del valor inicial (se informa en pantalla y PDF) */
var SENT={mayor:'Más es mejor',menor:'Menos es mejor',neutral:'Sin sentido definido (solo variación)'};
var ST={tab:'resumen',anio:0,mes:0,pruebas:[],regs:[],pers:[],loaded:false,loading:false,err:null,busy:false,ed:null,pf:null,gp:'',flt:{mes:'cur',cat:'',prueba:''},msg:'',okmsg:''},el=null,KEY=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(id){return doc.getElementById(id)}
function gv(id){var e=$(id);return e?String(e.value||'').trim():''}
function rnd(x,n){var f=Math.pow(10,n);return Math.round(x*f)/f}
function nf(v,d){if(v==null||!isFinite(v))return'—';return(Math.round(v*Math.pow(10,d))/Math.pow(10,d)).toFixed(d).replace('.',',')}
function pf(v){var r=Math.round(v*10)/10;return(r===Math.round(r)?String(Math.round(r)):r.toFixed(1)).replace('.',',')}
function sg(v,d){return(v>0?'+':v<0?'-':'')+nf(Math.abs(v),d)}
function pad(n){return(n<10?'0':'')+n}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function daysIn(y,m){return new Date(y,m,0).getDate()}
function weeksIn(y,m){return daysIn(y,m)>=29?5:4}
function weekOf(f){return Math.min(5,Math.ceil(+f.slice(8,10)/7))}
function fd(s){var p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:esc(s)}
function catName(id){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===id)return CATS[i][1];return id}
function mesTxt(y,m){return MESES[m-1]+' '+y}
function deportista(){try{return typeof root.tipoAl==='function'&&root.tipoAl()==='deportista'}catch(e){return false}}
function canEdit(){try{return root.MODE==='coach'&&!root.U.prev&&!!root.U.sel}catch(e){return false}}
function aid(){try{if(root.MODE==='student')return root.CUID||null;return root.MODE==='coach'?root.U.sel:null}catch(e){return null}}
function toast(m,err){var t=$('okevo-toast');if(!t){t=doc.createElement('div');t.id='okevo-toast';t.setAttribute('role','status');doc.body.appendChild(t)}t.textContent=m;t.className='on'+(err?' er':'');clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},5200)}

/* ---------- Errores: clasificación, mensaje al usuario y reporte a Sentry (sin datos personales) ---------- */
function classify(e){var code=String(e&&e.code||''),m=String(e&&e.message||e||'');
 if(code==='PGRST205'||code==='42P01'||/Could not find the table|relation .* does not exist/i.test(m))return'schema';
 if(code==='42501'||/row-level security|permission denied/i.test(m))return'perm';
 if(code==='PGRST301'||/JWT|expired|not authenticated|no session/i.test(m))return'sesion';
 if(code==='23505'||/duplicate key/i.test(m))return'dup';
 if(code==='23514'||code==='23502'||code==='22P02')return'valida';
 if(code==='P0001')return'regla';
 if(/Failed to fetch|NetworkError|Load failed|network/i.test(m))return'red';return'db'}
var MSG={schema:'Evolución Deportiva aún no está activada en la base de datos (faltan tablas). Pide al administrador que aplique la migración de Supabase. No se muestran datos de ejemplo.',perm:'No tienes permiso para esta operación (el alumno no está asignado a tu cuenta o no es tu información).',sesion:'Tu sesión expiró. Cierra sesión y vuelve a ingresar.',dup:'Ya existe un registro igual (misma prueba y semana, o mismo nombre de prueba). No se guardó nada nuevo.',valida:'Los datos no son válidos. Revisa los campos e inténtalo de nuevo.',regla:'La base de datos rechazó el cambio por una regla de integridad (los resultados guardados no se sobrescriben).',red:'No hay conexión con el servidor. No se guardó ni se cargó nada; inténtalo de nuevo.',db:'No se pudo completar la operación en el servidor. Inténtalo de nuevo.'};
function fail(op,e){var k=classify(e),code=String(e&&e.code||'');
 try{if(typeof root.okCapture==='function')root.okCapture(new Error('evo:'+op+':'+k+':'+code),'evo:'+op)}catch(x){}   /* solo operación y código: sin valores, nombres ni IDs */
 return{kind:k,text:MSG[k]||MSG.db,op:op}}
function sb(){return root.__sb||null}
function run(op,p){return Promise.resolve(p).then(function(r){if(r&&r.error)throw r.error;return r},function(e){throw e}).catch(function(e){throw fail(op,e)})}

/* ---------- Capa de datos (Supabase) ---------- */
function loadAll(){var a=aid();if(!sb())return Promise.reject(fail('load',{message:'Failed to fetch'}));if(!a)return Promise.reject(fail('load',{message:'no session'}));
 return Promise.all([
  run('load:pruebas',sb().from('evo_pruebas').select('*').eq('alumno_id',a).is('archivada_en',null)),
  run('load:registros',sb().from('evo_registros').select('*').eq('alumno_id',a).is('eliminado_en',null).is('reemplazado_en',null)),
  run('load:periodos',sb().from('evo_periodos').select('*').eq('alumno_id',a))
 ]).then(function(r){ST.pruebas=r[0].data||[];ST.regs=r[1].data||[];ST.pers=r[2].data||[];ST.loaded=true;ST.err=null})}
function reload(){ST.loading=true;render();return loadAll().then(function(){ST.loading=false;render()},function(e){ST.loading=false;ST.err=e;render()})}
function mutate(op,p,okText){if(ST.busy)return Promise.resolve(false);ST.busy=true;ST.msg='';ST.okmsg='';render();
 return run(op,p).then(function(){return loadAll()}).then(function(){ST.busy=false;ST.okmsg=okText||'';render();return true},function(e){ST.busy=false;ST.msg=e.text||MSG.db;if(e.kind==='schema')ST.err=e;render();return false})}

/* ---------- Cálculos (sentido de mejora por prueba) ---------- */
function pruebaById(id){for(var i=0;i<ST.pruebas.length;i++)if(ST.pruebas[i].id===id)return ST.pruebas[i];return null}
function cmpR(a,b){return a.fecha<b.fecha?-1:a.fecha>b.fecha?1:(a.creado_en||'')<(b.creado_en||'')?-1:1}
function recsOf(pid,y,m){return ST.regs.filter(function(r){return r.prueba_id===pid&&(y==null||(r.anio===y&&r.mes===m))}).sort(cmpR)}
function weekVal(pid,y,m,w){var r=ST.regs.filter(function(x){return x.prueba_id===pid&&x.anio===y&&x.mes===m&&x.semana===w})[0];return r||null}
/* describe(a→b): diferencia absoluta, variación % y estado según el sentido de la prueba */
function describe(p,a,b){var d=p.decimales,abs=rnd(b-a,d+2),o={abs:abs,absTxt:sg(abs,d)+' '+p.unidad,pct:null,estado:'sin',txt:'',estTxt:''};
 if(p.sentido==='neutral'){o.pct=a>0?rnd((b-a)/a*100,1):null;o.txt=o.pct==null?'Variación n/d':'Variación '+(o.pct>0?'+':o.pct<0?'-':'')+pf(Math.abs(o.pct))+'%';o.estTxt='Solo variación';return o}
 var mej=p.sentido==='menor'?a-b:b-a,mag=a>0?rnd(Math.abs(mej)/a*100,1):null;
 if(Math.abs(mej)<1e-9)o.estado='estable';else if(mag!=null&&mag<EST)o.estado='estable';else o.estado=mej>0?'favorable':'desfavorable';
 o.pct=mag;
 if(p.sentido==='mayor'){var sp=a>0?rnd((b-a)/a*100,1):null;o.txt=sp==null?'Variación n/d':'Variación '+(sp>0?'+':sp<0?'-':'')+pf(Math.abs(sp))+'%'}
 else{o.txt=mag==null?'Variación n/d':(mej>0?'Variación favorable ':mej<0?'Variación desfavorable ':'Variación ')+pf(mag)+'%'}
 o.estTxt=o.estado==='favorable'?'Favorable':o.estado==='desfavorable'?'Desfavorable':'Estable';return o}
function monthStats(y,m){var out=[];ST.pruebas.forEach(function(p){var rs=recsOf(p.id,y,m);if(!rs.length)return;
 var st={p:p,rs:rs,w:{},n:rs.length,ini:rs[0],fin:rs[rs.length-1],mejor:null,cmp:null};
 rs.forEach(function(r){st.w[r.semana]=r});
 if(p.sentido!=='neutral'){rs.forEach(function(r){if(!st.mejor||(p.sentido==='menor'?r.resultado<st.mejor.resultado:r.resultado>st.mejor.resultado))st.mejor=r})}
 if(rs.length>=2)st.cmp=describe(p,rs[0].resultado,rs[rs.length-1].resultado);out.push(st)});return out}
function pairs(st,y,m){var W=weeksIn(y,m),pr=[[1,2],[2,3],[3,4]];if(W===5)pr.push([4,5]);pr.push([1,4]);
 return pr.map(function(q){var a=st.w[q[0]],b=st.w[q[1]];return{a:q[0],b:q[1],d:a&&b?describe(st.p,a.resultado,b.resultado):null}})}

/* ---------- Texto del informe: solo con datos reales ---------- */
function resumenTexto(y,m,stats,nombre){var comp=stats.filter(function(s){return s.cmp});
 if(!stats.length)return'Aún no hay resultados registrados en '+mesTxt(y,m)+'.';
 if(!comp.length)return'En '+mesTxt(y,m)+' hay '+stats.reduce(function(a,s){return a+s.n},0)+' resultado(s) registrado(s), pero todavía no hay pruebas con al menos dos registros para calcular una evolución.';
 var fav=[],est=[],des=[],neu=[];
 comp.forEach(function(s){var a=s.ini.resultado,b=s.fin.resultado,p=s.p,n=p.nombre.toLowerCase(),d=p.decimales,u=p.unidad;
  var rango=nf(a,d)+' '+u+' a '+nf(b,d)+' '+u;
  if(s.cmp.estado==='favorable')fav.push(p.sentido==='menor'?(u==='s'?'en '+n+' redujo su tiempo de '+nf(a,d)+' a '+nf(b,d)+' '+u:'en '+n+' redujo su resultado de '+rango):'en '+n+', aumentando de '+rango);
  else if(s.cmp.estado==='estable')est.push(n);else if(s.cmp.estado==='desfavorable')des.push(n+' ('+rango+')');else neu.push(n+' ('+rango+')')});
 var t='Durante '+mesTxt(y,m)+', '+nombre+' ';
 if(fav.length)t+='presentó una evolución favorable '+fav.join('; ')+'. ';else t+='no presentó mejoras claras en las pruebas con criterio de mejora definido. ';
 if(est.length)t+='Se mantuvo estable (variación menor al '+EST+'%) en '+est.join(', ')+'. ';
 if(des.length)t+='Presentó una variación desfavorable en '+des.join(', ')+'. ';
 if(neu.length)t+='En '+neu.join(', ')+' hubo variación sin criterio de mejora definido. ';
 var work=des.concat(est).map(function(x){return x.replace(/ \(.*$/,'')});
 if(work.length)t+='Se recomienda continuar trabajando: '+work.join(', ')+'.';
 return t.trim()}

/* ---------- Gráficos SVG (valores, unidades y leyendas visibles) ---------- */
var C={or:'#ff7a1a',gr:'#2fbf71',rd:'#ff5d5d',mu:'#8e98a4',ln:'#2a323b',tx:'#f7f4ed'};
function lineChart(p,y,m,st){var W=weeksIn(y,m),w=340,h=190,L=44,R=14,T=22,B=30,pts=[];for(var i=1;i<=W;i++){var r=st.w[i];if(r)pts.push({x:i,v:r.resultado})}
 var vs=pts.map(function(q){return q.v}),mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs);if(mn===mx){mn-=1;mx+=1}var pd=(mx-mn)*.18;mn-=pd;mx+=pd;
 function X(i){return L+(w-L-R)*(W===1?.5:(i-1)/(W-1))}function Y(v){return T+(h-T-B)*(1-(v-mn)/(mx-mn))}
 var s='<svg class="ev-svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Evolución semanal de '+esc(p.nombre)+' en '+esc(p.unidad)+'"><text x="'+L+'" y="13" class="ev-t1">'+esc(p.nombre)+' ('+esc(p.unidad)+')</text>';
 s+='<line x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(h-B)+'" class="ev-ax"/><line x1="'+L+'" y1="'+(h-B)+'" x2="'+(w-R)+'" y2="'+(h-B)+'" class="ev-ax"/>';
 for(i=1;i<=W;i++)s+='<text x="'+X(i).toFixed(1)+'" y="'+(h-10)+'" class="ev-tk" text-anchor="middle">Sem '+i+'</text>';
 var dmax=Math.max.apply(null,vs),dmin=Math.min.apply(null,vs);s+='<text x="'+(L-5)+'" y="'+(Y(dmax)+3).toFixed(1)+'" class="ev-tk" text-anchor="end">'+nf(dmax,p.decimales)+'</text>'+(dmin!==dmax?'<text x="'+(L-5)+'" y="'+(Y(dmin)+3).toFixed(1)+'" class="ev-tk" text-anchor="end">'+nf(dmin,p.decimales)+'</text>':'');
 if(pts.length>1)s+='<polyline class="ev-line" fill="none" stroke="'+C.or+'" stroke-width="2.6" stroke-linejoin="round" points="'+pts.map(function(q){return X(q.x).toFixed(1)+','+Y(q.v).toFixed(1)}).join(' ')+'"/>';
 pts.forEach(function(q){s+='<circle cx="'+X(q.x).toFixed(1)+'" cy="'+Y(q.v).toFixed(1)+'" r="4" fill="'+C.or+'"><title>Semana '+q.x+': '+nf(q.v,p.decimales)+' '+esc(p.unidad)+'</title></circle><text x="'+X(q.x).toFixed(1)+'" y="'+(Y(q.v)-9).toFixed(1)+'" class="ev-tv" text-anchor="middle">'+nf(q.v,p.decimales)+'</text>'});
 return s+'</svg>'}
function barsIF(st){var p=st.p,a=st.ini.resultado,b=st.fin.resultado,mx=Math.max(a,b,1e-9),w=300,h=120,bw=70;
 function H(v){return Math.max(2,(v/mx)*70)}
 var cls=st.cmp?(st.cmp.estado==='favorable'?C.gr:st.cmp.estado==='desfavorable'?C.rd:C.mu):C.or;
 return'<svg class="ev-svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Inicial y final de '+esc(p.nombre)+'"><text x="8" y="13" class="ev-t1">'+esc(p.nombre)+' ('+esc(p.unidad)+')</text>'
  +'<rect class="ev-bar" x="60" y="'+(95-H(a))+'" width="'+bw+'" height="'+H(a)+'" rx="6" fill="#4a5360"/><text x="'+(60+bw/2)+'" y="'+(90-H(a))+'" class="ev-tv" text-anchor="middle">'+nf(a,p.decimales)+'</text><text x="'+(60+bw/2)+'" y="112" class="ev-tk" text-anchor="middle">Inicial</text>'
  +'<rect class="ev-bar" x="170" y="'+(95-H(b))+'" width="'+bw+'" height="'+H(b)+'" rx="6" fill="'+cls+'"/><text x="'+(170+bw/2)+'" y="'+(90-H(b))+'" class="ev-tv" text-anchor="middle">'+nf(b,p.decimales)+'</text><text x="'+(170+bw/2)+'" y="112" class="ev-tk" text-anchor="middle">Final</text></svg>'}
function catChart(stats){var rows=[];CATS.forEach(function(c){var it=stats.filter(function(s){return s.p.categoria===c[0]&&s.cmp});if(it.length)rows.push({c:c,it:it})});
 if(!rows.length)return'<p class="ev-n">Se necesitan al menos dos registros de una prueba en el mes.</p>';
 var h='<div class="ev-cc">';rows.forEach(function(r){h+='<h4>'+esc(r.c[1])+'</h4>';r.it.forEach(function(s){var d=s.cmp,neu=s.p.sentido==='neutral',v=neu?(d.pct||0):(d.estado==='desfavorable'?-1:1)*(d.pct||0),col=neu?C.mu:d.estado==='favorable'?C.gr:d.estado==='desfavorable'?C.rd:C.mu,wd=Math.min(100,Math.abs(v)*2);
  h+='<div class="ev-cr"><span class="ev-cl">'+esc(s.p.nombre)+'</span><span class="ev-cb"><span class="ev-cz"></span><i class="ev-fill" style="'+(v<0?'right:50%':'left:50%')+';width:'+(wd/2)+'%;background:'+col+'"></i></span><b class="ev-cv">'+(neu?d.txt:(d.estado==='estable'?'Estable':(v>0?'+':'-')+pf(Math.abs(v))+'% '+(d.estado==='favorable'?'favorable':'desfavorable')))+'</b></div>'})});
 return h+'<p class="ev-n">Barras = variación favorable (derecha) o desfavorable (izquierda) respecto del valor inicial, por prueba. Las unidades distintas no se suman ni se promedian.</p></div>'}
function spark(st,y,m){var W=weeksIn(y,m),w=110,h=28,v=[];for(var i=1;i<=W;i++)if(st.w[i])v.push({x:i,v:st.w[i].resultado});if(v.length<2)return'';
 var mn=Math.min.apply(null,v.map(function(q){return q.v})),mx=Math.max.apply(null,v.map(function(q){return q.v}));if(mn===mx){mn-=1;mx+=1}
 return'<svg viewBox="0 0 '+w+' '+h+'" class="ev-sp" aria-hidden="true"><polyline fill="none" stroke="'+C.or+'" stroke-width="2" points="'+v.map(function(q){return(4+(w-8)*(q.x-1)/(W-1)).toFixed(1)+','+(h-4-(h-8)*(q.v-mn)/(mx-mn)).toFixed(1)}).join(' ')+'"/></svg>'}

/* ---------- Pantalla ---------- */
function ensureCss(){if($('okevo-css'))return;var s=doc.createElement('style');s.id='okevo-css';s.textContent=CSS;doc.head.appendChild(s)}
function open(){if(!deportista()){toast('Evolución Deportiva está disponible para alumnos de categoría «Deportista».',true);return}
 if(!aid()){toast('Abre primero un alumno.',true);return}
 ensureCss();var n=new Date();ST.anio=n.getFullYear();ST.mes=n.getMonth()+1;ST.tab=canEdit()?'resumen':'resumen';ST.msg='';ST.okmsg='';ST.ed=null;ST.pf=null;ST.loaded=false;ST.err=null;KEY=aid();
 if(!el){el=doc.createElement('div');el.id='okevo';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Evolución Deportiva');doc.body.appendChild(el);
  el.addEventListener('click',function(e){e.stopPropagation();onClick(e)});el.addEventListener('change',function(e){e.stopPropagation();onChange(e)});
  ['input','keydown','keyup','keypress','submit'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation();if(n==='keydown'&&e.key==='Escape')close()})})}
 el.hidden=false;el.style.display='';doc.body.style.overflow='hidden';reload()}
function close(){if(el){el.hidden=true;el.style.display='none'}doc.body.style.overflow=''}
function periodo(y,m){for(var i=0;i<ST.pers.length;i++)if(ST.pers[i].anio===y&&ST.pers[i].mes===m)return ST.pers[i];return null}
function render(){if(!el||el.hidden)return;var ro=!canEdit(),y=ST.anio,m=ST.mes,h='<div class="ev-w"><div class="ev-hd"><b class="ev-logo">OLD KRAFT</b><span>Evolución Deportiva</span><button class="ev-x" data-ev="close" aria-label="Cerrar">✕</button></div>';
 if(ST.err&&ST.err.kind==='schema')return el.innerHTML=h+'<div class="ev-c ev-er" role="alert"><h3>Módulo no activado</h3><p>'+esc(ST.err.text)+'</p></div></div>';
 if(ST.err&&!ST.loaded)return el.innerHTML=h+'<div class="ev-c ev-er" role="alert"><h3>No se pudo cargar</h3><p>'+esc(ST.err.text)+'</p><button class="ev-b" data-ev="retry">Reintentar</button></div></div>';
 if(!ST.loaded)return el.innerHTML=h+'<div class="ev-c ev-skel" aria-busy="true">Cargando tu evolución…</div></div>';
 var per=periodo(y,m)||{},p=root.S&&root.S.perfil||{};
 h+='<div class="ev-prof"><div class="ev-pn">'+esc(root.S.name||'')+'</div><div class="ev-pm">'+[per.deporte,per.categoria,p.edad?p.edad+' años':''].filter(Boolean).map(esc).join(' · ')+'</div>'+(p.objetivo?'<div class="ev-po"><b>Objetivos:</b> '+esc(p.objetivo)+'</div>':'')+(per.entrenador_nombre?'<div class="ev-pm">Entrenador: '+esc(per.entrenador_nombre)+'</div>':'')+'</div>';
 h+='<div class="ev-mes"><button class="ev-s" data-ev="mprev" aria-label="Mes anterior">‹</button><b>'+esc(mesTxt(y,m))+'</b><button class="ev-s" data-ev="mnext" aria-label="Mes siguiente">›</button></div>';
 if(ST.msg)h+='<div class="ev-m ev-bad" role="alert">'+esc(ST.msg)+'</div>';if(ST.okmsg)h+='<div class="ev-m ev-ok" role="status">'+esc(ST.okmsg)+'</div>';
 var tabs=[['resumen','Resumen'],['registro','Registro semanal'],['graficos','Gráficos'],['historial','Historial'],['informe','Informe']];if(!ro)tabs.push(['pruebas','Pruebas']);
 h+='<nav class="ev-tabs" role="tablist">'+tabs.map(function(t){return'<button role="tab" aria-selected="'+(ST.tab===t[0])+'" class="'+(ST.tab===t[0]?'on':'')+'" data-ev="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</nav>';
 var stats=monthStats(y,m);
 h+=ST.tab==='resumen'?vResumen(stats,y,m):ST.tab==='registro'?vRegistro(y,m,ro):ST.tab==='graficos'?vGraficos(stats,y,m):ST.tab==='historial'?vHistorial(ro):ST.tab==='informe'?vInforme(stats,y,m,per,ro):vPruebas();
 if(ST.loading)h+='<div class="ev-ld" aria-live="polite">Actualizando…</div>';
 el.innerHTML=h+'</div>'}
function vResumen(stats,y,m){var comp=stats.filter(function(s){return s.cmp}),cnt=function(e){return comp.filter(function(s){return s.cmp.estado===e}).length},neu=comp.filter(function(s){return s.cmp.estado==='sin'}).length,tot=stats.reduce(function(a,s){return a+s.n},0);
 var best=null;comp.forEach(function(s){if(s.cmp.estado==='favorable'&&s.cmp.pct!=null&&(!best||s.cmp.pct>best.cmp.pct))best=s});
 var h='<div class="ev-kpis">'+kpi('Evaluaciones realizadas',tot,'resultados del mes')+kpi('Pruebas mejoradas',cnt('favorable'),'')+kpi('Pruebas estables',cnt('estable'),'variación < '+EST+'%')+kpi('Variación desfavorable',cnt('desfavorable'),'')+kpi('Solo variación',neu,'sin sentido definido')+kpi('Mayor mejora relativa',best?'+'+pf(best.cmp.pct)+'%':'—',best?esc(best.p.nombre):'sin mejoras aún')+'</div>';
 if(!stats.length)return h+'<div class="ev-c"><p class="ev-n">No hay resultados en '+esc(mesTxt(y,m))+'. '+(canEdit()?'Registra el primero en «Registro semanal».':'Tu entrenador aún no registra resultados este mes.')+'</p></div>';
 h+='<div class="ev-c"><h3>Evolución general</h3><p>'+(comp.length?esc(cnt('favorable')+' de '+comp.filter(function(s){return s.cmp.estado!=='sin'}).length+' pruebas con criterio de mejora definido mejoraron este mes.'):'Aún no hay pruebas con dos registros para comparar.')+'</p><p class="ev-n">No se calcula un porcentaje global: las pruebas tienen unidades distintas.</p></div>';
 h+='<div class="ev-c"><h3>Resultados por prueba</h3><div class="ev-sc"><table class="ev-tb"><tr><th>Prueba</th><th>Inicial</th><th>Final</th><th>Mejor</th><th>Dif.</th><th>Variación</th><th>Estado</th></tr>';
 stats.forEach(function(s){var p=s.p,d=p.decimales;h+='<tr><td>'+esc(p.nombre)+'<small>'+esc(catName(p.categoria))+'</small></td><td class="n">'+nf(s.ini.resultado,d)+' '+esc(p.unidad)+'</td><td class="n">'+(s.cmp?nf(s.fin.resultado,d)+' '+esc(p.unidad):'—')+'</td><td class="n">'+(s.mejor?nf(s.mejor.resultado,d):'—')+'</td><td class="n">'+(s.cmp?esc(s.cmp.absTxt):'—')+'</td><td class="n">'+(s.cmp?esc(s.cmp.txt):'—')+'</td><td>'+(s.cmp?pill(s.cmp.estado,s.cmp.estTxt):'<span class="ev-n">1 registro</span>')+'</td></tr>'});
 h+='</table></div></div><div class="ev-c"><h3>Comparaciones semanales</h3><div class="ev-sc"><table class="ev-tb"><tr><th>Prueba</th>';
 var W=weeksIn(y,m),pl=[[1,2],[2,3],[3,4]];if(W===5)pl.push([4,5]);pl.push([1,4]);pl.forEach(function(q){h+='<th>S'+q[0]+' → S'+q[1]+'</th>'});h+='</tr>';
 stats.forEach(function(s){h+='<tr><td>'+esc(s.p.nombre)+'</td>'+pairs(s,y,m).map(function(q){return'<td class="n">'+(q.d?esc(q.d.absTxt)+'<small>'+esc(q.d.txt)+'</small>':'—')+'</td>'}).join('')+'</tr>'});
 return h+'</table></div><p class="ev-n">Estable = variación menor al '+EST+'% del valor inicial. Cuando no se define el sentido de mejora de una prueba solo se muestra la variación.</p></div>'}
function kpi(t,v,s){return'<div class="ev-k"><span>'+t+'</span><b>'+v+'</b><small>'+s+'</small></div>'}
function pill(e,t){return'<span class="ev-pl ev-'+e+'">'+esc(t)+'</span>'}
function vRegistro(y,m,ro){var W=weeksIn(y,m),pr=ST.pruebas.slice().sort(function(a,b){return a.nombre<b.nombre?-1:1});
 if(!pr.length)return'<div class="ev-c"><p class="ev-n">'+(ro?'Tu entrenador aún no definió pruebas.':'Primero crea las pruebas en la pestaña «Pruebas».')+'</p></div>';
 var h='<div class="ev-c"><h3>Registro semanal · '+esc(mesTxt(y,m))+'</h3><div class="ev-sc"><table class="ev-tb ev-grid"><tr><th>Prueba</th>';for(var w=1;w<=W;w++)h+='<th>Semana '+w+'</th>';h+='</tr>';
 pr.forEach(function(p){h+='<tr><td>'+esc(p.nombre)+'<small>'+esc(p.unidad)+'</small></td>';for(var w=1;w<=W;w++){var r=weekVal(p.id,y,m,w);h+='<td>'+(r?'<button class="ev-cell" data-ev="cell" data-p="'+p.id+'" data-w="'+w+'"'+(ro?' disabled':'')+'>'+nf(r.resultado,p.decimales)+'</button>':(ro?'<span class="ev-n">—</span>':'<button class="ev-cell ev-add" data-ev="cell" data-p="'+p.id+'" data-w="'+w+'" aria-label="Agregar resultado semana '+w+'">+</button>'))+'</td>'}h+='</tr>'});
 h+='</table></div></div>';
 if(ST.ed&&!ro){var p=pruebaById(ST.ed.p),r=weekVal(p.id,y,m,ST.ed.w),lo=7*(ST.ed.w-1)+1,hi=Math.min(7*ST.ed.w,daysIn(y,m)),def=r?r.fecha:(function(){var t=today();return(+t.slice(0,4)===y&&+t.slice(5,7)===m&&weekOf(t)===ST.ed.w)?t:y+'-'+pad(m)+'-'+pad(lo)})();
  h+='<div class="ev-c ev-ed"><h3>'+(r?'Corregir':'Nuevo')+' resultado · '+esc(p.nombre)+' · Semana '+ST.ed.w+'</h3><label for="ev_res">Resultado ('+esc(p.unidad)+')</label><input id="ev_res" inputmode="decimal" value="'+(r?esc(String(r.resultado).replace('.',',')):'')+'"><label for="ev_fec">Fecha (entre el '+lo+' y el '+hi+' de '+MESES[m-1]+')</label><input id="ev_fec" type="date" min="'+y+'-'+pad(m)+'-'+pad(lo)+'" max="'+y+'-'+pad(m)+'-'+pad(hi)+'" value="'+def+'"><label for="ev_obs">Observaciones técnicas</label><textarea id="ev_obs" rows="2" maxlength="1000">'+(r?esc(r.observaciones):'')+'</textarea>'
   +(r?'<p class="ev-n">Al corregir, el resultado anterior ('+nf(r.resultado,p.decimales)+' '+esc(p.unidad)+') se conserva en el historial de la base de datos.</p>':'')
   +'<div class="ev-row"><button class="ev-b" data-ev="saverec"'+(ST.busy?' disabled':'')+'>'+(ST.busy?'Guardando…':'Guardar')+'</button>'+(r?'<button class="ev-z" data-ev="delrec" data-id="'+r.id+'"'+(ST.busy?' disabled':'')+'>Eliminar</button>':'')+'<button class="ev-x2" data-ev="cancel">Cancelar</button></div></div>'}
 return h}
function vGraficos(stats,y,m){var comp=stats.filter(function(s){return s.cmp});if(!stats.length)return'<div class="ev-c"><p class="ev-n">No hay resultados en '+esc(mesTxt(y,m))+' para graficar.</p></div>';
 var sel=stats.filter(function(s){return s.p.id===ST.gp})[0]||stats[0],h='<div class="ev-c"><h3>A · Evolución semanal</h3><label for="ev_gp">Prueba</label><select id="ev_gp" data-ev="gp">'+stats.map(function(s){return'<option value="'+s.p.id+'"'+(s.p.id===sel.p.id?' selected':'')+'>'+esc(s.p.nombre)+'</option>'}).join('')+'</select>'+lineChart(sel.p,y,m,sel)+(sel.n<2?'<p class="ev-n">Solo hay un registro: se necesita otro para ver la evolución.</p>':'')+'</div>';
 h+='<div class="ev-c"><h3>B · Inicial vs. final del mes</h3>'+(comp.length?'<div class="ev-g2">'+comp.map(function(s){return'<div>'+barsIF(s)+'<div class="ev-gl">'+pill(s.cmp.estado,s.cmp.estTxt)+' '+esc(s.cmp.txt)+'</div></div>'}).join('')+'</div>':'<p class="ev-n">Cada prueba necesita al menos dos registros en el mes.</p>')+'</div>';
 h+='<div class="ev-c"><h3>C · Rendimiento por categoría</h3>'+catChart(stats)+'</div>';
 h+='<div class="ev-c"><h3>D · Tendencia</h3>'+(comp.length?comp.map(function(s){return'<div class="ev-tr"><span class="ev-trn">'+esc(s.p.nombre)+'</span>'+spark(s,y,m)+pill(s.cmp.estado,s.cmp.estTxt)+'</div>'}).join('')+'<p class="ev-n">Tendencia según el sentido de mejora de cada prueba (primer vs. último registro del mes).</p>':'<p class="ev-n">Sin pruebas con dos registros en el mes.</p>')+'</div>';return h}
function vHistorial(ro){var f=ST.flt,h='<div class="ev-c"><h3>Historial de evaluaciones</h3><div class="ev-g2"><div><label for="ev_fm">Mes</label><select id="ev_fm" data-ev="flt" data-k="mes"><option value="cur"'+(f.mes==='cur'?' selected':'')+'>'+esc(mesTxt(ST.anio,ST.mes))+'</option><option value="all"'+(f.mes==='all'?' selected':'')+'>Todos los meses</option>'+monthsWithData().map(function(k){return'<option value="'+k+'"'+(f.mes===k?' selected':'')+'>'+esc(mesTxt(+k.slice(0,4),+k.slice(5)))+'</option>'}).join('')+'</select></div><div><label for="ev_fc">Categoría</label><select id="ev_fc" data-ev="flt" data-k="cat"><option value="">Todas</option>'+CATS.map(function(c){return'<option value="'+c[0]+'"'+(f.cat===c[0]?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select></div></div><label for="ev_fp">Ejercicio</label><select id="ev_fp" data-ev="flt" data-k="prueba"><option value="">Todos</option>'+ST.pruebas.map(function(p){return'<option value="'+p.id+'"'+(f.prueba===p.id?' selected':'')+'>'+esc(p.nombre)+'</option>'}).join('')+'</select>';
 var rows=ST.regs.filter(function(r){var p=pruebaById(r.prueba_id);if(!p)return false;if(f.cat&&p.categoria!==f.cat)return false;if(f.prueba&&p.id!==f.prueba)return false;if(f.mes==='cur')return r.anio===ST.anio&&r.mes===ST.mes;if(f.mes!=='all')return r.anio===+f.mes.slice(0,4)&&r.mes===+f.mes.slice(5);return true}).sort(function(a,b){return cmpR(b,a)});
 if(!rows.length)return h+'<p class="ev-n">Sin registros con esos filtros.</p></div>';
 h+='<div class="ev-sc"><table class="ev-tb"><tr><th>Fecha</th><th>Semana</th><th>Ejercicio</th><th>Resultado</th><th>Unidad</th><th>Variación</th><th>Observaciones</th>'+(ro?'':'<th></th>')+'</tr>';
 rows.forEach(function(r){var p=pruebaById(r.prueba_id),all=recsOf(p.id,null),ix=all.indexOf(r),prev=ix>0?all[ix-1]:null,d=prev?describe(p,prev.resultado,r.resultado):null;
  h+='<tr><td class="nw">'+fd(r.fecha)+'</td><td>S'+r.semana+'</td><td>'+esc(p.nombre)+'</td><td class="n"><b>'+nf(r.resultado,p.decimales)+'</b></td><td>'+esc(r.unidad)+'</td><td class="n">'+(d?esc(d.absTxt)+'<small>'+esc(d.txt)+'</small>':'—')+'</td><td>'+esc(r.observaciones)+'</td>'+(ro?'':'<td><button class="ev-s" data-ev="editrec" data-p="'+p.id+'" data-w="'+r.semana+'" data-y="'+r.anio+'" data-m="'+r.mes+'" aria-label="Editar">✎</button></td>')+'</tr>'});
 return h+'</table></div><p class="ev-n">La variación compara con el registro anterior de la misma prueba (incluye meses anteriores). Los resultados corregidos conservan sus versiones anteriores en la base de datos.</p><div class="ev-row"><button class="ev-b" data-ev="pdf">Generar informe de evolución deportiva</button></div></div>'}
function monthsWithData(){var o={};ST.regs.forEach(function(r){o[r.anio+'-'+pad(r.mes)]=1});return Object.keys(o).sort().reverse()}
function vInforme(stats,y,m,per,ro){var nombre=(root.S.name||'el deportista').split(' ')[0],txt=resumenTexto(y,m,stats,nombre),comp=stats.filter(function(s){return s.cmp});
 var by=function(e){return comp.filter(function(s){return s.cmp.estado===e})},list=function(a,f){return a.length?'<ul>'+a.map(function(s){return'<li>'+f(s)+'</li>'}).join('')+'</ul>':'<p class="ev-n">Ninguna.</p>'};
 var rg=function(s){return nf(s.ini.resultado,s.p.decimales)+' → '+nf(s.fin.resultado,s.p.decimales)+' '+esc(s.p.unidad)};
 var h='<div class="ev-c"><h3>Resumen del mes</h3><p>'+esc(txt)+'</p><p class="ev-n">Generado automáticamente a partir de los resultados registrados.</p></div>';
 h+='<div class="ev-c"><h3>Pruebas en las que mejoró</h3>'+list(by('favorable'),function(s){return esc(s.p.nombre)+': '+rg(s)+' · '+esc(s.cmp.txt)})+'<h3>Pruebas que se mantienen estables</h3>'+list(by('estable'),function(s){return esc(s.p.nombre)+': '+rg(s)})+'<h3>Pruebas que requieren mayor trabajo</h3>'+list(by('desfavorable'),function(s){return esc(s.p.nombre)+': '+rg(s)+' · '+esc(s.cmp.txt)})+(by('sin').length?'<h3>Solo variación (sin criterio de mejora)</h3>'+list(by('sin'),function(s){return esc(s.p.nombre)+': '+rg(s)+' · '+esc(s.cmp.txt)}):'')+'</div>';
 if(ro)h+='<div class="ev-c"><h3>Observaciones del preparador físico</h3><p>'+(per.observaciones?esc(per.observaciones):'<span class="ev-n">Sin observaciones.</span>')+'</p><h3>Objetivos para el siguiente mes</h3><p>'+(per.objetivos_siguiente?esc(per.objetivos_siguiente):'<span class="ev-n">Sin objetivos definidos.</span>')+'</p></div>';
 else h+='<div class="ev-c"><h3>Datos del informe de '+esc(mesTxt(y,m))+'</h3><div class="ev-g2"><div><label for="ev_dep">Deporte practicado</label><input id="ev_dep" maxlength="60" value="'+esc(per.deporte||lastPer('deporte'))+'"></div><div><label for="ev_cat">Categoría</label><input id="ev_cat" maxlength="60" value="'+esc(per.categoria||lastPer('categoria'))+'"></div><div><label for="ev_ini">Inicio del seguimiento</label><input id="ev_ini" type="date" value="'+esc(per.inicio||y+'-'+pad(m)+'-01')+'"></div><div><label for="ev_fin">Fin del seguimiento</label><input id="ev_fin" type="date" value="'+esc(per.fin||y+'-'+pad(m)+'-'+pad(daysIn(y,m)))+'"></div></div><label for="ev_ent">Entrenador responsable</label><input id="ev_ent" maxlength="80" value="'+esc(per.entrenador_nombre||lastPer('entrenador_nombre'))+'"><label for="ev_pobs">Observaciones del preparador físico</label><textarea id="ev_pobs" rows="3" maxlength="2000">'+esc(per.observaciones||'')+'</textarea><label for="ev_pobj">Objetivos para el siguiente mes</label><textarea id="ev_pobj" rows="3" maxlength="2000">'+esc(per.objetivos_siguiente||'')+'</textarea><div class="ev-row"><button class="ev-b" data-ev="saveper"'+(ST.busy?' disabled':'')+'>'+(ST.busy?'Guardando…':'Guardar datos del informe')+'</button></div></div>';
 return h+'<div class="ev-row"><button class="ev-b" data-ev="pdf"'+(stats.length?'':' disabled')+'>Generar informe de evolución deportiva</button></div>'}
function lastPer(k){var a=ST.pers.slice().sort(function(x,y){return(y.anio*13+y.mes)-(x.anio*13+x.mes)});for(var i=0;i<a.length;i++)if(a[i][k])return a[i][k];return''}
function vPruebas(){var h='<div class="ev-c"><h3>'+(ST.pf&&ST.pf.id?'Modificar prueba':'Nueva prueba')+'</h3>';var f=ST.pf||{};
 h+='<p class="ev-n">Sugerencias (solo definen la prueba; los resultados los ingresas tú): '+PRESETS.map(function(q,i){return'<button class="ev-chip" data-ev="preset" data-i="'+i+'">+ '+esc(q[0])+'</button>'}).join(' ')+'</p>';
 var locked=f.id&&ST.regs.some(function(r){return r.prueba_id===f.id});
 h+='<label for="ev_pn">Nombre del ejercicio o prueba</label><input id="ev_pn" maxlength="80" value="'+esc(f.nombre||'')+'"><label for="ev_pc">Categoría de evaluación</label><select id="ev_pc">'+CATS.map(function(c){return'<option value="'+c[0]+'"'+((f.categoria||'fuerza')===c[0]?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select><div class="ev-g2"><div><label for="ev_pu">Unidad de medida</label><input id="ev_pu" maxlength="16" placeholder="cm, s, rep, kg…" value="'+esc(f.unidad||'')+'"'+(locked?' disabled':'')+'></div><div><label for="ev_pd">Decimales</label><select id="ev_pd">'+[0,1,2,3].map(function(d){return'<option'+((f.decimales==null?1:f.decimales)===d?' selected':'')+'>'+d+'</option>'}).join('')+'</select></div></div><label for="ev_ps">Cómo se interpreta el progreso</label><select id="ev_ps"'+(locked?' disabled':'')+'>'+Object.keys(SENT).map(function(k){return'<option value="'+k+'"'+((f.sentido||'neutral')===k?' selected':'')+'>'+SENT[k]+'</option>'}).join('')+'</select>'+(locked?'<p class="ev-n">La unidad y el sentido no se pueden cambiar porque la prueba ya tiene resultados.</p>':'<p class="ev-n">En pruebas de tiempo, un resultado menor es una mejora. Si no eliges el sentido, solo se mostrará la variación.</p>')
  +'<label for="ev_po">Objetivo de la evaluación</label><input id="ev_po" maxlength="300" value="'+esc(f.objetivo||'')+'"><div class="ev-row"><button class="ev-b" data-ev="savep"'+(ST.busy?' disabled':'')+'>'+(ST.busy?'Guardando…':(f.id?'Guardar cambios':'Agregar prueba'))+'</button>'+(f.id?'<button class="ev-x2" data-ev="cancelp">Cancelar</button>':'')+'</div></div>';
 h+='<div class="ev-c"><h3>Pruebas del deportista</h3>'+(ST.pruebas.length?ST.pruebas.map(function(p){var n=ST.regs.filter(function(r){return r.prueba_id===p.id}).length;return'<div class="ev-pr"><div><b>'+esc(p.nombre)+'</b><small>'+esc(catName(p.categoria))+' · '+esc(p.unidad)+' · '+esc(SENT[p.sentido])+' · '+n+' resultado(s)</small>'+(p.objetivo?'<small>Objetivo: '+esc(p.objetivo)+'</small>':'')+'</div><span><button class="ev-s" data-ev="editp" data-id="'+p.id+'" aria-label="Modificar">✎</button><button class="ev-s ev-d" data-ev="delp" data-id="'+p.id+'" aria-label="Eliminar"'+(ST.busy?' disabled':'')+'>✕</button></span></div>'}).join(''):'<p class="ev-n">Aún no hay pruebas.</p>')+'</div>';return h}

/* ---------- Eventos ---------- */
function numIn(s){s=String(s||'').trim().replace(',','.');if(!/^\d+(\.\d+)?$/.test(s))return null;return +s}
function onChange(e){var t=e.target,a=t.getAttribute('data-ev');if(a==='gp'){ST.gp=t.value;render()}else if(a==='flt'){ST.flt[t.getAttribute('data-k')]=t.value;render()}}
function onClick(e){var b=e.target.closest('[data-ev]');if(!b||b.disabled)return;var a=b.getAttribute('data-ev'),y=ST.anio,m=ST.mes;
 if(a==='close')return close();if(a==='retry'){ST.err=null;return reload()}
 if(a==='tab'){ST.tab=b.getAttribute('data-v');ST.ed=null;ST.msg='';ST.okmsg='';return render()}
 if(a==='mprev'||a==='mnext'){m+=a==='mnext'?1:-1;if(m<1){m=12;y--}if(m>12){m=1;y++}ST.anio=y;ST.mes=m;ST.ed=null;ST.msg='';ST.okmsg='';return render()}
 if(a==='cell'){ST.ed={p:b.getAttribute('data-p'),w:+b.getAttribute('data-w')};ST.msg='';ST.okmsg='';return render()}
 if(a==='cancel'){ST.ed=null;return render()}
 if(a==='editrec'){ST.anio=+b.getAttribute('data-y');ST.mes=+b.getAttribute('data-m');ST.ed={p:b.getAttribute('data-p'),w:+b.getAttribute('data-w')};ST.tab='registro';return render()}
 if(a==='saverec')return saveRec();
 if(a==='delrec'){var rid=b.getAttribute('data-id');if(!root.confirm('¿Eliminar este resultado? Se oculta del seguimiento pero la base de datos conserva el registro.'))return;
  return mutate('delrec',sb().from('evo_registros').update({eliminado_en:new Date().toISOString()}).eq('id',rid).select('id'),'Resultado eliminado.').then(function(ok){if(ok)ST.ed=null;render()})}
 if(a==='preset'){var q=PRESETS[+b.getAttribute('data-i')];ST.pf={nombre:q[0],categoria:q[1],unidad:q[2],sentido:q[3],decimales:q[4],objetivo:''};return render()}
 if(a==='editp'){ST.pf=pruebaById(b.getAttribute('data-id'));return render()}
 if(a==='cancelp'){ST.pf=null;return render()}
 if(a==='savep')return saveP();
 if(a==='delp'){var p=pruebaById(b.getAttribute('data-id')),n=ST.regs.filter(function(r){return r.prueba_id===p.id}).length;
  if(!root.confirm('¿Eliminar «'+p.nombre+'»? Dejará de mostrarse'+(n?'; sus '+n+' resultado(s) se conservan en el historial de la base de datos':'')+'.'))return;
  return mutate('delp',sb().from('evo_pruebas').update({archivada_en:new Date().toISOString()}).eq('id',p.id).select('id'),'Prueba eliminada.')}
 if(a==='saveper')return savePer();
 if(a==='pdf')return makePdf()}
function saveRec(){var p=pruebaById(ST.ed.p),w=ST.ed.w,y=ST.anio,m=ST.mes,v=numIn($('ev_res')&&$('ev_res').value),f=gv('ev_fec'),lo=7*(w-1)+1,hi=Math.min(7*w,daysIn(y,m));
 if(v==null||v>=1000000){ST.msg='Escribe un resultado numérico igual o mayor que cero.';return render()}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(f)||+f.slice(0,4)!==y||+f.slice(5,7)!==m||+f.slice(8)<lo||+f.slice(8)>hi){ST.msg='La fecha debe estar entre el '+lo+' y el '+hi+' de '+MESES[m-1]+' (semana '+w+').';return render()}
 var obs=gv('ev_obs'),r=weekVal(p.id,y,m,w);
 var op=r?sb().rpc('evo_reemplazar_registro',{p_id:r.id,p_resultado:v,p_obs:obs,p_fecha:f}):sb().from('evo_registros').insert({alumno_id:aid(),prueba_id:p.id,fecha:f,anio:y,mes:m,semana:w,resultado:v,unidad:p.unidad,observaciones:obs}).select('id');
 return mutate(r?'corregir':'guardar',op,r?'Resultado corregido. La versión anterior quedó en el historial.':'Resultado guardado.').then(function(ok){if(ok)ST.ed=null;render()})}
function saveP(){var f=ST.pf||{},n=gv('ev_pn'),u=gv('ev_pu'),s=$('ev_ps')?$('ev_ps').value:f.sentido||'neutral';
 if(!n){ST.msg='Escribe el nombre de la prueba.';return render()}if(!f.id&&!u){ST.msg='Indica la unidad de medida.';return render()}
 var row={nombre:n,categoria:$('ev_pc').value,decimales:+$('ev_pd').value,objetivo:gv('ev_po')};
 if(f.id){if(!ST.regs.some(function(r){return r.prueba_id===f.id})){row.unidad=u||f.unidad;row.sentido=s}
  return mutate('editp',sb().from('evo_pruebas').update(row).eq('id',f.id).select('id'),'Prueba modificada.').then(function(ok){if(ok)ST.pf=null;render()})}
 row.alumno_id=aid();row.unidad=u;row.sentido=s;
 return mutate('addp',sb().from('evo_pruebas').insert(row).select('id'),'Prueba agregada.').then(function(ok){if(ok)ST.pf=null;render()})}
function savePer(){var y=ST.anio,m=ST.mes,ini=gv('ev_ini'),fin=gv('ev_fin');
 if(ini&&fin&&fin<ini){ST.msg='La fecha de fin no puede ser anterior a la de inicio.';return render()}
 var row={alumno_id:aid(),anio:y,mes:m,deporte:gv('ev_dep'),categoria:gv('ev_cat'),entrenador_nombre:gv('ev_ent'),observaciones:gv('ev_pobs'),objetivos_siguiente:gv('ev_pobj')};if(ini)row.inicio=ini;if(fin)row.fin=fin;
 return mutate('saveper',sb().from('evo_periodos').upsert(row).select('anio'),'Datos del informe guardados.')}

/* ---------- PDF (mismo estilo negro y naranja del INDEX; usa PDFX del INDEX) ---------- */
function makePdf(){var y=ST.anio,m=ST.mes,stats=monthStats(y,m);if(!stats.length){ST.msg='No hay resultados en este mes para generar el informe.';return render()}
 if(typeof root.PDFX==='undefined'){ST.msg='No se pudo generar el PDF: falta el generador del INDEX.';return render()}
 try{var per=periodo(y,m)||{},blob=buildPdf(y,m,stats,per),nm='OLD-KRAFT-Evolucion-'+String(root.S.name||'deportista').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').slice(0,30)+'-'+y+'-'+pad(m)+'.pdf';
  if(typeof root.dl==='function')root.dl(blob,nm);else{var u=URL.createObjectURL(blob),a=doc.createElement('a');a.href=u;a.download=nm;doc.body.appendChild(a);a.click();doc.body.removeChild(a)}
  ST.okmsg='Informe generado.';ST.msg='';render()}catch(e){var f=fail('pdf',{message:String(e&&e.message||e)});ST.msg='No se pudo generar el PDF. '+f.text;render()}}
function buildPdf(y,m,stats,per){var P=new root.PDFX.Doc(),W=P.W,H=P.H,mx=36,cw=W-2*mx,ORG='#ff8a1f',INK='#f2f4ef',MU='#9aa1ad',LN='#2a2f38',BG='#0b0d10',GR='#2fbf71',RD='#ff6b6b',yy=0;
 function pt(s){return String(s==null?'':s).replace(/\u2212|\u2013|\u2014|\u2022/g,'-').replace(/\u2192/g,'->').replace(/\u2026/g,'...')}
 var _t=P.text;P.text=function(x,y,s,z,o){return _t.call(P,x,y,pt(s),z,o)};
 var tw=function(s,z,b){return root.PDFX.tw(pt(s),z,b)};
 function np(){P.page();P.rect(0,0,W,H,BG);P.rect(mx,22,cw,2,ORG);yy=40}function need(h){if(yy+h>H-50){np();return true}return false}
 function fit(t,w,z,b){t=String(t==null?'':t);if(tw(t,z,b)<=w)return t;while(t.length>1&&tw(t+'...',z,b)>w)t=t.slice(0,-1);return t+'...'}
 function para(t,z,col,x0,w0){var w=w0||cw,words=String(t).split(/\s+/),cur='';words.forEach(function(wd){var t2=cur?cur+' '+wd:wd;if(tw(t2,z,0)<=w)cur=t2;else{need(z+5);P.text(x0||mx,yy+z,cur,z,{c:col||INK});yy+=z+4;cur=wd}});if(cur){need(z+5);P.text(x0||mx,yy+z,cur,z,{c:col||INK});yy+=z+4}}
 function sec(t){need(30);yy+=6;P.rect(mx,yy,3,13,ORG);P.text(mx+9,yy+11,t,11,{b:1,c:INK});yy+=22}
 var p0=root.S.perfil||{},nombre=root.S.name||'Deportista',W5=weeksIn(y,m);
 np();P.text(mx,yy+16,'OLD KRAFT',18,{b:1,c:ORG});P.text(W-mx,yy+14,'Informe de evolución deportiva',9,{c:MU,al:'r'});yy+=34;P.line(mx,yy,W-mx,yy,LN,.8);yy+=16;
 P.text(mx,yy+22,fit(nombre,cw,24,1),24,{b:1});yy+=34;
 [['Periodo evaluado',mesTxt(y,m)+(per.inicio?' · '+fd(per.inicio)+' al '+fd(per.fin||''):'')],['Deporte',per.deporte],['Categoría',per.categoria],['Edad',p0.edad?p0.edad+' años':''],['Objetivos',p0.objetivo],['Preparador físico',per.entrenador_nombre]].forEach(function(r){if(!r[1])return;need(14);P.text(mx,yy+10,r[0],8.5,{c:MU});var lines=[],cur='';String(r[1]).split(/\s+/).forEach(function(wd){var t=cur?cur+' '+wd:wd;if(tw(t,9.5,1)<=cw-120)cur=t;else{lines.push(cur);cur=wd}});lines.push(cur);lines.forEach(function(l,i){P.text(mx+120,yy+10+i*12,l,9.5,{b:1})});yy+=Math.max(15,lines.length*12+3)});
 var nombreP=String(nombre).split(' ')[0];sec('Resumen del progreso');para(resumenTexto(y,m,stats,nombreP),9.5,INK);
 sec('Resultados del mes');need(20);var x0=mx,cols=[['Prueba',0.27],['S1',.08],['S2',.08],['S3',.08],['S4',.08]];if(W5===5)cols.push(['S5',.08]);cols.push(['Variación',.2],['Estado',.13]);
 var tot=cols.reduce(function(a,c){return a+c[1]},0),xs=[],ax=mx;cols.forEach(function(c){xs.push(ax);ax+=cw*c[1]/tot});
 P.rect(mx,yy,cw,15,'#1f242c');P.rect(mx,yy,3,15,ORG);cols.forEach(function(c,i){P.text(xs[i]+(i?2:8),yy+10.5,c[0].toUpperCase(),7,{b:1,c:i?MU:ORG})});yy+=15;
 stats.forEach(function(s,ix){need(26);if(ix%2)P.rect(mx,yy,cw,24,'#101318');P.line(mx,yy+24,W-mx,yy+24,LN,.3);var d=s.p.decimales;
  P.text(xs[0]+8,yy+10,fit(s.p.nombre,cw*cols[0][1]/tot-10,8.5,1),8.5,{b:1});P.text(xs[0]+8,yy+20,fit(catName(s.p.categoria)+' · '+s.p.unidad,cw*cols[0][1]/tot-10,6.5,0),6.5,{c:MU});
  for(var w=1;w<=W5;w++){var r=s.w[w];P.text(xs[w]+2,yy+14,r?nf(r.resultado,d):'—',8.5,{c:r?INK:MU})}
  var vi=cols.length-2;P.text(xs[vi]+2,yy+10,s.cmp?fit(s.cmp.absTxt,cw*cols[vi][1]/tot-4,7.5,1):'—',7.5,{b:1});P.text(xs[vi]+2,yy+20,s.cmp?fit(s.cmp.txt,cw*cols[vi][1]/tot-4,6.3,0):'',6.3,{c:MU});
  P.text(xs[vi+1]+2,yy+14,s.cmp?s.cmp.estTxt:'1 registro',7.5,{b:1,c:s.cmp?(s.cmp.estado==='favorable'?GR:s.cmp.estado==='desfavorable'?RD:MU):MU});yy+=24});
 yy+=4;para('Estable = variación menor al '+EST+'% del valor inicial. Cuando la prueba no tiene sentido de mejora definido solo se muestra la variación. No se calcula un porcentaje global porque las unidades son distintas.',7.5,MU);
 sec('Comparaciones');need(20);var pl=[[1,2],[2,3],[3,4]];if(W5===5)pl.push([4,5]);pl.push([1,4]);var cx=[mx+8],cwid=(cw-130)/pl.length;pl.forEach(function(q,i){cx.push(mx+130+i*cwid)});
 P.rect(mx,yy,cw,15,'#1f242c');P.rect(mx,yy,3,15,ORG);P.text(cx[0],yy+10.5,'PRUEBA',7,{b:1,c:ORG});pl.forEach(function(q,i){P.text(cx[i+1],yy+10.5,'S'+q[0]+' -> S'+q[1],7,{b:1,c:MU})});P.text(0,0,'',1);yy+=15;
 stats.forEach(function(s,ix){need(22);if(ix%2)P.rect(mx,yy,cw,21,'#101318');P.line(mx,yy+21,W-mx,yy+21,LN,.3);P.text(cx[0],yy+13,fit(s.p.nombre,115,8,1),8,{b:1});pairs(s,y,m).forEach(function(q,i){if(q.d){P.text(cx[i+1],yy+9,fit(q.d.absTxt,cwid-4,7.5,1),7.5,{b:1,c:q.d.estado==='favorable'?GR:q.d.estado==='desfavorable'?RD:INK});P.text(cx[i+1],yy+18,fit(q.d.txt,cwid-4,6,0),6,{c:MU})}else P.text(cx[i+1],yy+13,'—',8,{c:MU})});yy+=21});
 var chs=stats.filter(function(s){return s.n>=2}).slice(0,8);
 if(chs.length){sec('Gráficos de evolución semanal');var gw=(cw-12)/2,gh=104,col=0;
  chs.forEach(function(s){if(col===0)need(gh+8);var gx=mx+col*(gw+12);P.rect(gx,yy,gw,gh,'#141820',LN,.6);P.text(gx+7,yy+12,fit(s.p.nombre+' ('+s.p.unidad+')',gw-14,8,1),8,{b:1,c:ORG});
   var px=gx+30,pw=gw-44,py=yy+24,ph=gh-46,vs=[],ws=[];for(var w=1;w<=W5;w++)if(s.w[w]){vs.push(s.w[w].resultado);ws.push(w)}var mn=Math.min.apply(null,vs),mxv=Math.max.apply(null,vs);if(mn===mxv){mn-=1;mxv+=1}var pdv=(mxv-mn)*.15;mn-=pdv;mxv+=pdv;
   function X(w){return px+pw*(W5===1?.5:(w-1)/(W5-1))}function Y(v){return py+ph-(v-mn)/(mxv-mn)*ph}
   P.line(px,py,px,py+ph,LN,.6);P.line(px,py+ph,px+pw,py+ph,LN,.6);for(var k=1;k<=W5;k++)P.text(X(k),yy+gh-6,'S'+k,6.5,{c:MU,al:'c'});
   P.poly(ws.map(function(w,i){return[X(w),Y(vs[i])]}),ORG,1.6);ws.forEach(function(w,i){P.rect(X(w)-2,Y(vs[i])-2,4,4,ORG);P.text(X(w),Y(vs[i])-6,nf(vs[i],s.p.decimales),6.8,{c:INK,al:'c'})});col++;if(col===2){col=0;yy+=gh+8}});if(col===1)yy+=gh+8}
 var comp=stats.filter(function(s){return s.cmp}),L=function(e){return comp.filter(function(s){return s.cmp.estado===e})};
 [['Pruebas en las que mejoró','favorable',GR],['Pruebas que se mantienen estables','estable',MU],['Pruebas que requieren mayor trabajo','desfavorable',RD]].forEach(function(g){var a=L(g[1]);sec(g[0]);if(!a.length){para('Ninguna.',8.5,MU);return}a.forEach(function(s){para('- '+s.p.nombre+': '+nf(s.ini.resultado,s.p.decimales)+' → '+nf(s.fin.resultado,s.p.decimales)+' '+s.p.unidad+' ('+s.cmp.txt+')',8.5,INK)})});
 if(per.observaciones){sec('Observaciones del preparador físico');para(per.observaciones,9,INK)}
 if(per.objetivos_siguiente){sec('Objetivos para el siguiente mes');para(per.objetivos_siguiente,9,INK)}
 P.footer(function(pn,t,d){d.line(mx,H-38,W-mx,H-38,LN,.6);d.text(mx,H-26,'Old Kraft · Evolución deportiva · '+fit(nombre,200,7.5,0)+' · '+mesTxt(y,m),7.5,{c:MU});d.text(W-mx,H-26,'Página '+pn+' de '+t,7.5,{c:MU,al:'r'})});
 return P.build('Old Kraft - Evolución deportiva - '+nombre+' - '+mesTxt(y,m))}

/* ---------- Integración con el perfil (sin tocar el INDEX) ---------- */
function card(){if(!deportista()||!aid())return'';return'<div class="card" id="okevo-card"><h3>Evolución Deportiva</h3><small>Seguimiento semanal del mes, comparación de rendimiento, gráficos e informe para el deportista y su apoderado.</small><button class="ok" data-ev-open="1" style="width:100%;margin-top:10px">Abrir Evolución Deportiva</button></div>'}
function install(){if(E.installed)return true;if(typeof root.perfilView!=='function'||typeof root.perfilStu!=='function')return false;E.installed=true;
 var oV=root.perfilView,oS=root.perfilStu;
 root.perfilView=function(){var h=oV.apply(this,arguments);try{return typeof h==='string'?card()+h:h}catch(e){return h}};
 root.perfilStu=function(){var h=oS.apply(this,arguments);try{return typeof h==='string'?card()+h:h}catch(e){return h}};
 doc.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-ev-open]');if(b){e.stopImmediatePropagation();e.preventDefault();open()}},true);
 doc.addEventListener('okcat:change',function(){if(el&&!el.hidden&&!deportista())close()});return true}
var CSS='#okevo{position:fixed;inset:0;z-index:2100;overflow-y:auto;background:radial-gradient(120% 45% at 50% -6%,#2a1507 0,#0b0d10 60%) fixed,#0b0d10;color:#f7f4ed;font:15px/1.5 Inter,system-ui,sans-serif;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}#okevo[hidden]{display:none}.ev-w{max-width:900px;margin:0 auto;padding:14px 14px 80px}.ev-hd{display:flex;align-items:center;gap:10px;margin-bottom:12px}.ev-logo{letter-spacing:.2em;color:#ff7a1a;font-size:18px}.ev-hd span{flex:1;color:#aab4bd;font-size:13px;font-weight:700}.ev-x,.ev-x2,.ev-s,.ev-z,.ev-b,.ev-chip{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #36424d;background:#212932;color:#f7f4ed;font:600 14px Inter,sans-serif;cursor:pointer}.ev-b{background:#ff7a1a;border-color:#ff7a1a;color:#150800;font-weight:800}.ev-z,.ev-d{border-color:#5a2a2a;background:#2a1717;color:#ff9a9a}.ev-s{min-width:44px;padding:0 10px}.ev-chip{min-height:44px;margin:3px 2px;font-size:13px}button:disabled{opacity:.5;cursor:not-allowed}.ev-prof{background:linear-gradient(135deg,#1c222a,#141a21);border:1px solid #2a323b;border-radius:18px;padding:14px 16px;margin-bottom:10px;animation:evUp .4s both}.ev-pn{font:800 22px/1.2 Inter,sans-serif}.ev-pm{color:#aab4bd;font-size:13px;margin-top:2px}.ev-po{font-size:13px;margin-top:6px;color:#d9dee3}.ev-mes{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 10px}.ev-mes b{font-size:17px;text-transform:capitalize;min-width:150px;text-align:center}.ev-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:10px}.ev-tabs button{flex:0 0 auto;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #36424d;background:#1a2027;color:#aab4bd;font:600 14px Inter,sans-serif;cursor:pointer}.ev-tabs button.on{background:#ff7a1a;border-color:#ff7a1a;color:#150800}.ev-c{background:#1a2027;border:1px solid #2a323b;border-radius:16px;padding:14px;margin-bottom:12px;animation:evUp .45s both}.ev-c h3{margin:0 0 8px;color:#ff7a1a;font-size:16px}.ev-c h4{margin:12px 0 4px;font-size:13px;color:#aab4bd}.ev-n{color:#aab4bd;font-size:13px;margin:6px 0}.ev-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px}.ev-k{background:#1a2027;border:1px solid #2a323b;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px;animation:evUp .4s both}.ev-k span{font-size:12px;color:#aab4bd}.ev-k b{font-size:26px;color:#ff7a1a}.ev-k small{font-size:11px;color:#8e98a4}.ev-sc{overflow-x:auto}.ev-tb{border-collapse:collapse;width:100%;font-size:13px}.ev-tb th{text-align:left;color:#ff7a1a;border-bottom:1px solid #36424d;padding:6px 8px;white-space:nowrap;font-size:12px}.ev-tb td{border-bottom:1px solid #2a323b;padding:7px 8px;vertical-align:top}.ev-tb td small{display:block;color:#8e98a4;font-size:11px}.ev-tb .n,.nw{white-space:nowrap}.ev-pl{display:inline-block;padding:2px 10px;border-radius:999px;font:700 12px Inter,sans-serif;border:1px solid}.ev-favorable{color:#2fbf71;border-color:#2fbf71;background:rgba(47,191,113,.1)}.ev-desfavorable{color:#ff6b6b;border-color:#ff6b6b;background:rgba(255,107,107,.1)}.ev-estable{color:#c9d1d9;border-color:#6b7683;background:rgba(150,160,170,.1)}.ev-sin{color:#8cd2ff;border-color:#3bb4ff;background:rgba(59,180,255,.1)}.ev-grid td{text-align:center}.ev-grid td:first-child{text-align:left}.ev-cell{min-width:56px;min-height:44px;border-radius:10px;border:1px solid #36424d;background:#11151a;color:#f7f4ed;font:700 14px Inter,sans-serif;cursor:pointer}.ev-add{color:#ff7a1a;border-style:dashed;font-size:20px}.ev-ed{border-color:#ff7a1a}#okevo label{display:block;margin:10px 0 4px;color:#aab4bd;font-size:13px}#okevo input:not([type=checkbox]),#okevo select,#okevo textarea{width:100%;min-height:44px;padding:9px 12px;border-radius:10px;border:1px solid #36424d;background:#11151a;color:#f7f4ed;font:16px Inter,sans-serif}.ev-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ev-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ev-gl{font-size:12px;margin-top:2px;color:#aab4bd}.ev-svg{width:100%;height:auto;background:#11151a;border:1px solid #2a323b;border-radius:12px}.ev-ax{stroke:#36424d;stroke-width:1}.ev-tk{fill:#8e98a4;font:10px Inter,sans-serif}.ev-tv{fill:#f7f4ed;font:700 11px Inter,sans-serif}.ev-t1{fill:#ffb066;font:700 11px Inter,sans-serif}.ev-line{stroke-dasharray:1200;stroke-dashoffset:1200;animation:evDraw 1s .1s forwards}.ev-bar{transform-origin:bottom;animation:evGrow .6s both}.ev-tr{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #2a323b}.ev-trn{flex:1;font-size:14px}.ev-sp{width:110px;height:28px}.ev-cr{display:grid;grid-template-columns:minmax(90px,1fr) 2fr minmax(90px,auto);gap:8px;align-items:center;padding:5px 0;font-size:13px}.ev-cb{position:relative;height:12px;background:#11151a;border-radius:6px;overflow:hidden}.ev-cz{position:absolute;left:50%;top:0;bottom:0;width:1px;background:#4a5360}.ev-fill{position:absolute;top:0;bottom:0;border-radius:6px;animation:evFade .6s both}.ev-cv{font-size:12px;text-align:right}.ev-pr{display:flex;justify-content:space-between;gap:8px;align-items:center;border-top:1px solid #2a323b;padding:8px 0}.ev-pr small{display:block;color:#8e98a4;font-size:12px}.ev-m{border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:14px}.ev-bad{background:rgba(255,93,93,.12);border:1px solid #ff5d5d}.ev-ok{background:rgba(47,191,113,.12);border:1px solid #2fbf71}.ev-er{border-color:#ff5d5d}.ev-skel,.ev-ld{color:#aab4bd;text-align:center;padding:30px}.ev-ld{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#212932;border:1px solid #36424d;border-radius:999px;padding:8px 16px}#okevo ul{margin:6px 0 10px;padding-left:20px}#okevo-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);opacity:0;pointer-events:none;z-index:2300;max-width:92vw;background:#212932;color:#f7f4ed;border:1px solid #ff7a1a;border-radius:12px;padding:12px 16px;font:14px Inter,sans-serif;transition:opacity .2s}#okevo-toast.on{opacity:1}#okevo-toast.er{border-color:#ff5d5d}@keyframes evUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes evDraw{to{stroke-dashoffset:0}}@keyframes evGrow{from{transform:scaleY(.05)}to{transform:none}}@keyframes evFade{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){#okevo *{animation:none!important}.ev-line{stroke-dashoffset:0}}@media (max-width:520px){.ev-cr{grid-template-columns:1fr}.ev-cv{text-align:left}}';
E.describe=describe;E.resumenTexto=resumenTexto;E.weeksIn=weeksIn;E.weekOf=weekOf;E.open=open;E.state=ST;E.install=install;E.classify=classify;
if(!install()){var n=0,iv=setInterval(function(){if(install()||++n>40)clearInterval(iv)},250)}
})(window);
