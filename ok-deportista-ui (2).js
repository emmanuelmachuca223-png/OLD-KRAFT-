/* OLD KRAFT · Módulo DEPORTISTA · interfaz. Pantalla propia (overlay): no modifica el DOM ni las funciones del INDEX. */
(function(root){
'use strict';
var D=root.OKDEP,doc=root.document;if(!D||!doc)return;
var U=D.util,TABS=[['perfil','Perfil'],['eval','Evaluaciones'],['plan','Planificación'],['reg','Registros'],['graf','Gráficos'],['inf','Informes'],['hist','Historial']];
var ST={sport:null,tab:'perfil',form:null,open:{},cmpA:'',cmpB:'',g:{cap:'',test:'',from:'',to:''},rep:{tipo:'individual',a:'',b:''},msg:'',plan:null,regf:null};
var el=null,DATA=null,CTX=null,tt=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(id){return doc.getElementById(id)}
function gv(id){var e=$(id);return e?String(e.value||'').trim():''}
function fd(s){var p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:esc(s)}
function fn(v){return U.fmt(v)}
function sd(){return D.sport(DATA,ST.sport)}
function SP(){return D.SPORTS[ST.sport]}
function edadAny(){var e=sd().perfil.edad;if(e)return e;for(var i=0;i<D.SPORT_ORDER.length;i++){var o=DATA.sports[D.SPORT_ORDER[i]];if(o&&o.perfil&&o.perfil.edad)return o.perfil.edad}return''}
function band(){return D.ageBand(edadAny())}
function toast(m){var t=$('okdep-toast');if(!t){t=doc.createElement('div');t.id='okdep-toast';t.setAttribute('role','status');doc.body.appendChild(t)}t.textContent=m;t.className='on';clearTimeout(tt);tt=setTimeout(function(){t.className=''},4200)}
function toTrash(kind,it){if(it)sd().trash.push({id:U.uid(),kind:kind,item:it,ts:Date.now()})}
function persist(){if(!D.save(CTX,DATA)){toast('No se pudo guardar: el dispositivo no tiene espacio. Exporta un respaldo en Historial.');return false}return true}
function badge(c,t){return'<span class="db '+c+'">'+esc(t)+'</span>'}

/* ---------- Apertura ---------- */
function ensure(){if(el)return;el=doc.createElement('div');el.id='okdep';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Módulo Deportista');el.hidden=true;doc.body.appendChild(el);
 el.addEventListener('click',function(e){e.stopPropagation();onClick(e)});el.addEventListener('change',function(e){e.stopPropagation();onChange(e)});['input','keydown','keyup','keypress','submit','focusin','focusout','pointerdown','touchstart'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation();if(n==='keydown'&&e.key==='Escape')close()})})}
function catOk(){return typeof root.tipoAl!=='function'||root.tipoAl()==='deportista'}
function open(){var c=D.ctx();if(!c.alumno){toast('Abre primero un alumno para trabajar con DEPORTISTA.');return}
 if(!catOk()){toast('Este alumno está en «Salud y bienestar». Cambia su tipo a «Deportista» en Perfil para usar este módulo. Sus datos deportivos se conservan.');return}
 CTX=c;DATA=D.load(c);ensure();ST.sport=null;ST.form=null;ST.msg='';el.hidden=false;doc.body.style.overflow='hidden';render()}
function close(){if(el)el.hidden=true;doc.body.style.overflow='';DATA=null}

/* ---------- Render ---------- */
function render(){if(!el||!DATA)return;var h='<div class="dw"><div class="dh"><b>OLD KRAFT</b><span>DEPORTISTA'+(CTX.nombre?' · '+esc(CTX.nombre):'')+'</span><button class="dx" data-dka="close" aria-label="Cerrar">✕</button></div>';
 if(ST.msg){h+='<div class="dm" role="alert">'+esc(ST.msg)+'</div>'}
 h+=ST.sport?sportView():homeView();h+='</div>';el.innerHTML=h;ST.msg=''}
function homeView(){var h='<h2 class="dk-t">Elige la disciplina</h2><div class="dg">';
 D.SPORT_ORDER.forEach(function(id){var s=D.SPORTS[id],n=D.sport(DATA,id).evals.length;
  h+='<button class="dc" data-dka="sport" data-dks="'+id+'"><span class="de" aria-hidden="true">'+s.emoji+'</span><b>'+esc(s.nombre.toUpperCase())+'</b><small>'+n+(n===1?' evaluación':' evaluaciones')+'</small></button>'});
 h+='</div><div class="dp"><label for="d_prep">Nombre del preparador físico (aparece en los informes)</label><input id="d_prep" type="text" maxlength="80" value="'+esc(D.getPrep(CTX))+'" autocomplete="off"><button class="dbtn" data-dka="prep">Guardar nombre</button></div>'+
 '<p class="dk-n">Los datos de DEPORTISTA se guardan solo en este dispositivo y por separado para cada alumno y cada deporte. Usa Historial → Respaldo para exportarlos.</p>';return h}
function sportView(){var s=SP(),h='<div class="dtop"><button class="dback" data-dka="home">← Deportes</button><h2 class="dk-t">'+s.emoji+' '+esc(s.nombre)+'</h2></div><nav class="dtabs" role="tablist">';
 TABS.forEach(function(t){h+='<button role="tab" aria-selected="'+(ST.tab===t[0])+'" class="'+(ST.tab===t[0]?'on':'')+'" data-dka="tab" data-dkt="'+t[0]+'">'+t[1]+'</button>'});
 h+='</nav><div class="dbody">';
 h+=ST.tab==='perfil'?perfilView():ST.tab==='eval'?evalView():ST.tab==='plan'?planView():ST.tab==='reg'?regView():ST.tab==='graf'?grafView():ST.tab==='inf'?infView():histView();
 return h+'</div>'}

/* ---------- PERFIL ---------- */
function perfilView(){var s=sd(),p=s.perfil,h='<div class="dcard"><h3>Perfil del deportista</h3>';
 if(!p.nombre&&CTX.nombre)p=Object.assign({},p,{nombre:CTX.nombre});if(!p.edad&&edadAny())p=Object.assign({},p,{edad:edadAny()});
 SP().perfil.forEach(function(f){var v=p[f.k]==null?'':p[f.k];h+='<label for="pf_'+f.k+'">'+esc(f.l)+(f.u?' ('+f.u+')':'')+'</label>';
  if(f.t==='sel'){h+='<select id="pf_'+f.k+'"><option value="">Sin indicar</option>'+f.opts.map(function(o){return'<option'+(v===o?' selected':'')+'>'+esc(o)+'</option>'}).join('')+'</select>'}
  else h+='<input id="pf_'+f.k+'" type="'+(f.t==='num'?'text" inputmode="decimal':'text')+'" maxlength="80" value="'+esc(v)+'">'});
 var b=D.ageBand(p.edad||edadAny());h+='<p class="dk-n">Grupo: <b>'+esc(D.bandName(b))+'</b>.'+(b==='nino'?' Se ocultan las pruebas máximas y las fases de carga pesada y choque; los resultados se comparan solo con su propia evolución.':b==='adolescente'?' Prefiere cargas submáximas y progresiones graduales.':'')+'</p>';
 return h+'<button class="dbtn" data-dka="pfsave">Guardar perfil</button></div>'}
function savePerfil(){var p={},errs=[];SP().perfil.forEach(function(f){var v=gv('pf_'+f.k);if(v===''){return}
  if(f.t==='num'){var n=+v.replace(',','.');if(!/^\d+([.,]\d+)?$/.test(v)||n<f.min||n>f.max){errs.push(f.l+': valor entre '+f.min+' y '+f.max+'.');return}p[f.k]=String(n)}else p[f.k]=v});
 if(errs.length){ST.msg=errs.join(' ');render();return}
 sd().perfil=p;if(persist())ST.msg='Perfil guardado.';render()}

/* ---------- EVALUACIONES ---------- */
function newForm(){return{id:null,fecha:U.today(),tipo:sd().evals.length?'seguimiento':'inicial',obs:'',r:{},m:{},dev:false}}
function evalView(){var s=sd(),h='';
 if(ST.form)return formView();
 h+='<div class="dcard"><h3>Evaluaciones</h3><button class="dbtn" data-dka="evnew">+ Nueva evaluación</button>';
 var evs=D.sortEvals(s.evals).reverse();
 if(!evs.length)h+='<p class="dk-n">Aún no hay evaluaciones de '+esc(SP().nombre)+'. Crea la evaluación inicial para poder comparar.</p>';
 evs.forEach(function(e){var n=Object.keys(e.r).length,op=ST.open[e.id];
  h+='<div class="dev"><div class="dr"><b>'+fd(e.fecha)+'</b>'+badge('o',e.tipo)+'<span>'+n+' resultados</span></div><div class="dr2"><button data-dka="evview" data-dkid="'+e.id+'">'+(op?'Ocultar':'Ver')+'</button><button data-dka="evedit" data-dkid="'+e.id+'">Editar</button><button class="dk-z" data-dka="evdel" data-dkid="'+e.id+'">Eliminar</button></div>';
  if(op)h+=evDetail(e);h+='</div>'});
 h+='</div>';
 if(evs.length>=2){var asc=D.sortEvals(s.evals),a=ST.cmpA||asc[0].id,b=ST.cmpB||asc[asc.length-1].id;
  h+='<div class="dcard"><h3>Comparar evaluaciones</h3><div class="dg2"><div><label for="c_a">Anterior</label><select id="c_a" data-dkc="a">'+asc.map(function(e){return'<option value="'+e.id+'"'+(e.id===a?' selected':'')+'>'+fd(e.fecha)+' · '+esc(e.tipo)+'</option>'}).join('')+'</select></div><div><label for="c_b">Reciente</label><select id="c_b" data-dkc="b">'+asc.map(function(e){return'<option value="'+e.id+'"'+(e.id===b?' selected':'')+'>'+fd(e.fecha)+' · '+esc(e.tipo)+'</option>'}).join('')+'</select></div></div>'+cmpTable(a,b)+'</div>'}
 return h}
function evDetail(e){var rows='';SP().tests.forEach(function(t){D.keysOf(t).forEach(function(k){if(!U.isNum(e.r[k.k]))return;
  rows+='<tr><td>'+esc(t.nombre+(k.l?' ('+k.l+')':''))+'</td><td class="n">'+fn(e.r[k.k])+' '+esc(D.unitLabel(t))+'</td><td>'+esc([D.proto(e,t)?'Prot.: '+D.proto(e,t):'',D.obsOf(e,t)].filter(Boolean).join(' · '))+'</td></tr>'})});
 return'<div class="dscroll"><table class="dtb"><tr><th>Prueba</th><th>Resultado</th><th>Notas</th></tr>'+rows+'</table></div>'+(e.obs?'<p class="dk-n">Observaciones: '+esc(e.obs)+'</p>':'')}
function cmpTable(ida,idb){var s=sd(),a=find(s.evals,ida),b=find(s.evals,idb);if(!a||!b||a.id===b.id)return'<p class="dk-n">Elige dos evaluaciones distintas.</p>';
 if(a.fecha>b.fecha){var t=a;a=b;b=t}var rows=D.pairRows(ST.sport,a,b);if(!rows.length)return'<p class="dk-n">No hay pruebas en común entre las dos evaluaciones.</p>';
 var h='<div class="dscroll"><table class="dtb"><tr><th>Prueba</th><th>'+fd(a.fecha)+'</th><th>'+fd(b.fecha)+'</th><th>Dif.</th><th>Estado</th></tr>',warn=false;
 rows.forEach(function(r){if(r.c.warn)warn=true;h+='<tr><td>'+esc(r.label)+' ('+esc(D.unitLabel(r.t))+')'+(r.c.warn?' *':'')+'</td><td class="n">'+fn(r.a)+'</td><td class="n">'+fn(r.b)+'</td><td class="n">'+(r.c.abs>0?'+':'')+fn(r.c.abs)+'</td><td class="e '+r.c.estado+'">'+esc(D.estadoTxt(r.c))+'</td></tr>'});
 return h+'</table></div>'+(warn?'<p class="dw2">* Protocolos distintos entre las dos evaluaciones: comparar con cautela.</p>':'')+'<p class="dk-n">Mejora/retroceso según la prueba: en tiempos bajar es mejorar; en alturas, distancias y repeticiones subir es mejorar.</p>'}
function find(a,id){for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}

function formView(){var f=ST.form,b=band(),tests=D.visibleTests(ST.sport,b),h='<div class="dcard"><h3>'+(f.id?'Editar evaluación':'Nueva evaluación')+'</h3>';
 if(f.err)h+='<div class="dm" role="alert">'+esc(f.err)+'</div>';
 h+='<div class="dg2"><div><label for="e_f">Fecha</label><input id="e_f" type="date" value="'+esc(f.fecha)+'"></div><div><label for="e_t">Tipo</label><select id="e_t">'+['inicial','intermedia','final','seguimiento'].map(function(t){return'<option'+(f.tipo===t?' selected':'')+'>'+t+'</option>'}).join('')+'</select></div></div>';
 if(b==='nino')h+='<p class="dk-n">Deportista infantil: se ocultan las pruebas máximas. Usa pruebas seguras y adaptadas.</p>';
 if(!b)h+='<p class="dk-n">Indica la edad en Perfil para adaptar las pruebas al grupo de edad.</p>';
 [['fis','Evaluaciones físicas'],['hab','Habilidades específicas']].forEach(function(g){h+='<h4>'+g[1]+'</h4>';
  tests.filter(function(t){return t.grupo===g[0]}).forEach(function(t){
   var ks=D.keysOf(t),unit=esc(D.unitLabel(t));
   h+='<div class="dt1"><div class="dk-l"><b>'+esc(t.nombre)+'</b> <small>('+unit+' · '+(t.dir==='menor'?'menos es mejor':'más es mejor')+')</small></div>';
   if(t.dev){h+='<label class="dck"><input type="checkbox" id="e_dev_'+t.id+'"'+(f.devOk&&f.devOk[t.id]?' checked':'')+'> Medido con dispositivo válido</label>'}
   h+='<div class="dg2">'+ks.map(function(k){return'<div>'+(k.l?'<label for="e_'+k.k+'">'+esc(k.l)+'</label>':'')+'<input id="e_'+k.k+'" inputmode="decimal" aria-label="'+esc(t.nombre+(k.l?' '+k.l:''))+'" value="'+esc(f.r[k.k]==null?'':f.r[k.k])+'"></div>'}).join('')+'</div>';
   if(t.nota)h+='<small class="dk-n">'+esc(t.nota)+'</small>';
   var m=f.m[t.id]||{};h+='<details><summary>Protocolo y observaciones</summary><label for="e_p_'+t.id+'">Protocolo (ej. superficie, tramo, intentos)</label><input id="e_p_'+t.id+'" maxlength="80" value="'+esc(m.p||'')+'"><label for="e_o_'+t.id+'">Observaciones</label><input id="e_o_'+t.id+'" maxlength="200" value="'+esc(m.o||'')+'"></details></div>'})});
 h+='<label for="e_obs">Observaciones generales</label><textarea id="e_obs" rows="3" maxlength="800">'+esc(f.obs)+'</textarea><div class="dr2"><button class="dbtn" data-dka="evsave">Guardar evaluación</button><button data-dka="evcancel">Cancelar</button></div></div>';return h}
function readForm(){var f=ST.form,errs=[],r={},m={},b=band();
 f.fecha=gv('e_f');f.tipo=gv('e_t');f.obs=gv('e_obs');f.devOk={};
 if(!U.ISO.test(f.fecha))errs.push('Indica una fecha válida.');
 D.visibleTests(ST.sport,b).forEach(function(t){var any=false;
  if(t.dev){var c=$('e_dev_'+t.id);f.devOk[t.id]=!!(c&&c.checked)}
  D.keysOf(t).forEach(function(k){var raw=gv('e_'+k.k);f.r[k.k]=raw;var pv=D.parseVal(t,raw);if(pv.err)errs.push(pv.err);else if(!pv.empty){if(t.dev&&!f.devOk[t.id])errs.push('«'+t.nombre+'»: marca "Medido con dispositivo válido" o deja el campo vacío.');else{r[k.k]=pv.v;any=true}}});
  f.m[t.id]={p:gv('e_p_'+t.id),o:gv('e_o_'+t.id)};if(any){m[t.id]={p:f.m[t.id].p,o:f.m[t.id].o}}});
 if(!errs.length&&!Object.keys(r).length)errs.push('Ingresa al menos un resultado.');
 return{errs:errs,r:r,m:m}}
function saveEval(){var f=ST.form,x=readForm(),s=sd();
 if(x.errs.length){f.err=x.errs.slice(0,4).join(' ');render();return}
 f.err='';
 if(f.id){var old=find(s.evals,f.id);if(old){var vis={};D.visibleTests(ST.sport,band()).forEach(function(t){D.keysOf(t).forEach(function(k){vis[k.k]=1});});Object.keys(old.r).forEach(function(k){if(!vis[k]&&x.r[k]===undefined)x.r[k]=old.r[k]});Object.keys(old.m||{}).forEach(function(k){if(!x.m[k])x.m[k]=old.m[k]});(old.hist=old.hist||[]).push({ts:Date.now(),fecha:old.fecha,tipo:old.tipo,obs:old.obs,r:U.clone(old.r),m:U.clone(old.m||{})});old.fecha=f.fecha;old.tipo=f.tipo;old.obs=f.obs;old.r=x.r;old.m=x.m;old.editado=Date.now()}}
 else{var dup=s.evals.some(function(e){return e.fecha===f.fecha&&e.tipo===f.tipo});if(dup&&!root.confirm('Ya existe una evaluación '+f.tipo+' con esa fecha en '+SP().nombre+'. ¿Guardar otra igualmente?'))return;s.evals.push({id:U.uid(),creado:Date.now(),fecha:f.fecha,tipo:f.tipo,obs:f.obs,r:x.r,m:x.m})}
 if(persist()){ST.form=null;ST.msg='Evaluación guardada.'}render()}

/* ---------- PLANIFICACIÓN ---------- */
function planView(){var s=sd(),b=band(),p=s.perfil,o=s.obj,h='<div class="dcard"><h3>Contexto para planificar</h3>'+ctxPlan()+'</div>';
 h+='<div class="dcard"><h3>Objetivos individuales</h3><label for="o_p">Objetivo principal</label><input id="o_p" maxlength="200" value="'+esc(o.principal||'')+'"><label for="o_s">Objetivos secundarios (uno por línea)</label><textarea id="o_s" rows="3" maxlength="600">'+esc(o.secundarios||'')+'</textarea><label>Capacidades prioritarias</label><div class="dchips">'+D.PLAN_CAPS.map(function(c,i){var on=(o.prioritarias||[]).indexOf(c)>=0;return'<label class="dck"><input type="checkbox" id="o_c'+i+'"'+(on?' checked':'')+'> '+esc(c)+'</label>'}).join('')+'</div><label for="o_r">Recomendaciones de entrenamiento</label><textarea id="o_r" rows="3" maxlength="800">'+esc(o.recomendaciones||'')+'</textarea><label for="o_x">Próxima evaluación</label><input id="o_x" type="date" value="'+esc(o.proxima||'')+'"><button class="dbtn" data-dka="objsave">Guardar objetivos</button></div>';
 var fases=D.fasesFor(b);
 h+='<div class="dcard"><h3>Nuevo ciclo de planificación</h3>'+(b==='nino'?'<p class="dk-n">Deportista infantil: se ofrecen solo fases adaptadas (sin carga pesada ni choque).</p>':'')+'<label for="pl_n">Nombre</label><input id="pl_n" maxlength="80"><div class="dg2"><div><label for="pl_c">Ciclo</label><select id="pl_c">'+D.CICLOS.map(function(c){return'<option>'+c+'</option>'}).join('')+'</select></div><div><label for="pl_f">Fase</label><select id="pl_f">'+fases.map(function(c){return'<option>'+c+'</option>'}).join('')+'</select></div><div><label for="pl_i">Inicio</label><input id="pl_i" type="date" value="'+U.today()+'"></div><div><label for="pl_e">Fin</label><input id="pl_e" type="date"></div></div><label>Capacidades a trabajar</label><div class="dchips">'+D.PLAN_CAPS.map(function(c,i){return'<label class="dck"><input type="checkbox" id="pl_k'+i+'"> '+esc(c)+'</label>'}).join('')+'</div><label for="pl_o">Objetivo / notas</label><textarea id="pl_o" rows="2" maxlength="400"></textarea><button class="dbtn" data-dka="plsave">Agregar ciclo</button></div>';
 var pl=s.plan.slice().sort(function(a,b2){return a.inicio<b2.inicio?1:-1});
 h+='<div class="dcard"><h3>Ciclos planificados</h3>'+(pl.length?'':'<p class="dk-n">Aún no hay ciclos.</p>');
 pl.forEach(function(c){h+='<div class="dev"><div class="dr"><b>'+esc(c.nombre||c.ciclo)+'</b>'+badge('o',c.ciclo)+badge('b',c.fase)+'</div><p class="dk-n">'+fd(c.inicio)+(c.fin?' a '+fd(c.fin):'')+(c.caps&&c.caps.length?' · '+esc(c.caps.join(', ')):'')+'</p>'+(c.obj?'<p class="dk-n">'+esc(c.obj)+'</p>':'')+'<button class="dk-z" data-dka="pldel" data-dkid="'+c.id+'">Eliminar</button></div>'});
 return h+'</div>'}
function ctxPlan(){var s=sd(),p=s.perfil,b=band(),ev=D.sortEvals(s.evals),h='<ul class="dul"><li>Deporte: <b>'+esc(SP().nombre)+'</b></li>';
 h+='<li>Edad: <b>'+(edadAny()?esc(edadAny())+' años':'sin indicar')+'</b> ('+esc(D.bandName(b))+')</li>';
 if(p.nivel)h+='<li>Nivel: <b>'+esc(p.nivel)+'</b></li>';if(p.experiencia)h+='<li>Experiencia: <b>'+esc(p.experiencia)+'</b></li>';
 if(s.obj.principal)h+='<li>Objetivo: <b>'+esc(s.obj.principal)+'</b></li>';
 if(!ev.length)h+='<li>Sin evaluaciones: la planificación no puede apoyarse en resultados todavía.</li>';
 else{var l=ev[ev.length-1];h+='<li>Última evaluación: <b>'+fd(l.fecha)+'</b></li>';
  if(ev.length>=2){var dn=D.pairRows(ST.sport,ev[0],l).filter(function(r){return r.c.estado==='retroceso'}).map(function(r){return r.label});if(dn.length)h+='<li>Pruebas con retroceso (inicial vs última): '+esc(dn.slice(0,6).join('; '))+'</li>'}
  var cs=D.capsOf(ST.sport,l),no=D.CAP_ORDER.filter(function(c){return c!=='habilidad'&&!cs[c]}).map(function(c){return D.CAPS[c]});if(no.length)h+='<li>Capacidades sin evaluar: '+esc(no.join(', '))+'</li>'}
 var nr=s.reg.length;h+='<li>Historial de entrenamiento registrado: <b>'+nr+'</b> sesiones</li></ul>';return h}
function saveObj(){var o=sd().obj;o.principal=gv('o_p');o.secundarios=gv('o_s');o.recomendaciones=gv('o_r');o.proxima=gv('o_x');o.prioritarias=D.PLAN_CAPS.filter(function(c,i){var e=$('o_c'+i);return e&&e.checked});if(persist())ST.msg='Objetivos guardados.';render()}
function savePlan(){var n=gv('pl_n'),i=gv('pl_i'),e=gv('pl_e');if(!n){ST.msg='Escribe un nombre para el ciclo.';render();return}
 if(!U.ISO.test(i)||(e&&!U.ISO.test(e))||(e&&e<i)){ST.msg='Revisa las fechas: el fin no puede ser anterior al inicio.';render();return}
 var caps=D.PLAN_CAPS.filter(function(c,k){var x=$('pl_k'+k);return x&&x.checked});
 sd().plan.push({id:U.uid(),nombre:n,ciclo:gv('pl_c'),fase:gv('pl_f'),inicio:i,fin:e,caps:caps,obj:gv('pl_o')});if(persist())ST.msg='Ciclo agregado.';render()}

/* ---------- REGISTROS ---------- */
function regView(){var s=sd(),h='<div class="dcard"><h3>Registrar sesión</h3><div class="dg2"><div><label for="r_f">Fecha</label><input id="r_f" type="date" value="'+U.today()+'"></div><div><label for="r_k">Capacidad</label><select id="r_k">'+D.PLAN_CAPS.map(function(c){return'<option>'+c+'</option>'}).join('')+'</select></div></div><label for="r_x">Ejercicio</label><input id="r_x" maxlength="80"><div class="dg2"><div><label for="r_s">Series</label><input id="r_s" inputmode="numeric"></div><div><label for="r_r">Repeticiones</label><input id="r_r" inputmode="numeric"></div><div><label for="r_c">Carga (kg, opcional)</label><input id="r_c" inputmode="decimal"></div><div><label for="r_p">RPE (1-10)</label><input id="r_p" inputmode="decimal"></div><div><label for="r_i">RIR (0-10)</label><input id="r_i" inputmode="numeric"></div></div><label for="r_o">Observaciones</label><input id="r_o" maxlength="200"><button class="dbtn" data-dka="regsave">Guardar registro</button></div>';
 var rg=s.reg.slice().sort(function(a,b){return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:(b.creado||0)-(a.creado||0)}),kg=0,rp=0;
 rg.forEach(function(r){var v=D.vol(r.series,r.reps,r.carga);if(v){if(v.u==='kg')kg+=v.v;else rp+=v.v}});
 h+='<div class="dcard"><h3>Registros de entrenamiento</h3><p class="dk-n">'+rg.length+' sesiones · volumen con carga: <b>'+fn(kg)+' kg</b> · repeticiones sin carga: <b>'+rp+'</b> (no se suman entre sí).</p>';
 rg.slice(0,60).forEach(function(r){var v=D.vol(r.series,r.reps,r.carga);h+='<div class="dev"><div class="dr"><b>'+fd(r.fecha)+'</b>'+badge('o',r.cap)+'</div><p class="dk-n">'+esc(r.ejercicio)+' · '+r.series+'×'+r.reps+(r.carga>0?' · '+fn(r.carga)+' kg':'')+(U.isNum(r.rpe)?' · RPE '+fn(r.rpe):'')+(U.isNum(r.rir)?' · RIR '+r.rir:'')+(v?' · volumen '+fn(v.v)+' '+v.u:'')+(r.obs?' · '+esc(r.obs):'')+'</p><button class="dk-z" data-dka="regdel" data-dkid="'+r.id+'">Eliminar</button></div>'});
 return h+'</div>'}
function saveReg(){var ex=gv('r_x'),f=gv('r_f'),errs=[];function nv(id,lo,hi,int,req){var v=gv(id).replace(',','.');if(v==='')return req?(errs.push('Falta '+id),null):null;if(!/^\d+(\.\d+)?$/.test(v)||+v<lo||+v>hi||(int&&!Number.isInteger(+v))){errs.push('Valor inválido ('+lo+' a '+hi+').');return null}return+v}
 if(!ex)errs.push('Escribe el ejercicio.');if(!U.ISO.test(f))errs.push('Fecha inválida.');
 var se=nv('r_s',1,30,true,true),re=nv('r_r',1,500,true,true),ca=nv('r_c',0,600,false),rpe=nv('r_p',1,10,false),rir=nv('r_i',0,10,true);
 if(errs.length){ST.msg=errs.slice(0,3).join(' ');render();return}
 sd().reg.push({id:U.uid(),creado:Date.now(),fecha:f,cap:gv('r_k'),ejercicio:ex,series:se,reps:re,carga:ca||0,rpe:rpe,rir:rir,obs:gv('r_o')});if(persist())ST.msg='Registro guardado.';render()}

/* ---------- GRÁFICOS ---------- */
function grafView(){var s=sd(),h='',evs=s.evals;
 if(!evs.length)return'<div class="dcard"><h3>Gráficos</h3><p class="dk-n">Aún no hay evaluaciones para graficar. Los gráficos solo usan datos reales registrados.</p></div>';
 var tests=SP().tests.filter(function(t){return D.keysOf(t).some(function(k){return D.series(ST.sport,evs,t,k.k).length})});
 var caps=D.CAP_ORDER.filter(function(c){return tests.some(function(t){return t.cap===c})}),g=ST.g;if(!g.cap||caps.indexOf(g.cap)<0)g.cap=caps[0];
 var ts=tests.filter(function(t){return t.cap===g.cap});if(!g.test||!ts.some(function(t){return t.id===g.test}))g.test=ts[0].id;
 var t=D.testOf(ST.sport,g.test),all=D.sortEvals(evs);
 h+='<div class="dcard"><h3>Evolución</h3><div class="dg2"><div><label for="g_c">Capacidad física</label><select id="g_c" data-dkg="cap">'+caps.map(function(c){return'<option value="'+c+'"'+(c===g.cap?' selected':'')+'>'+esc(D.CAPS[c])+'</option>'}).join('')+'</select></div><div><label for="g_t">Prueba</label><select id="g_t" data-dkg="test">'+ts.map(function(x){return'<option value="'+x.id+'"'+(x.id===g.test?' selected':'')+'>'+esc(x.nombre)+'</option>'}).join('')+'</select></div><div><label for="g_f">Fecha inicial</label><input id="g_f" type="date" data-dkg="from" value="'+esc(g.from)+'"></div><div><label for="g_e">Fecha final</label><input id="g_e" type="date" data-dkg="to" value="'+esc(g.to)+'"></div></div>';
 var ranged=all.filter(function(e){return(!g.from||e.fecha>=g.from)&&(!g.to||e.fecha<=g.to)}),colors=['#ff7a1a','#8cd2ff'],ser=[],tb='';
 D.keysOf(t).forEach(function(k,i){var sr=D.series(ST.sport,ranged,t,k.k);if(sr.length)ser.push({n:k.l||t.nombre,c:colors[i],p:sr})});
 if(!ser.length)h+='<p class="dk-n">No hay datos de esta prueba en el rango elegido.</p>';
 else{h+=svgChart(ser,D.unitLabel(t));
  ser.forEach(function(sr){var p=sr.p;tb+='<h4>'+esc(sr.n)+'</h4>';
   if(p.length<2){tb+='<p class="dk-n">Un solo dato ('+fn(p[0].v)+' '+esc(D.unitLabel(t))+', '+fd(p[0].f)+'). Se necesitan dos para calcular diferencias.</p>';return}
   var c=D.cmp(t,p[0].v,p[p.length-1].v,p[0].p,p[p.length-1].p);
   tb+='<p class="dk-n">Primer dato '+fn(p[0].v)+' → último '+fn(p[p.length-1].v)+' '+esc(D.unitLabel(t))+': diferencia <b>'+(c.abs>0?'+':'')+fn(c.abs)+' '+esc(D.unitLabel(t))+'</b>'+(c.estado==='igual'?' · sin cambio':' · <b class="e '+c.estado+'">'+esc(D.estadoTxt(c))+'</b>'+(c.pct==null?' (porcentaje no calculable: valor base 0)':''))+'.'+(c.warn?' <span class="dw2">'+esc(c.warn)+'</span>':'')+'</p>'});h+=tb}
 h+='</div>'+indic(all);return h}
function svgChart(ser,unit){var W=320,H=190,L=40,R=12,T=16,B=30,xs=[],vs=[];ser.forEach(function(s){s.p.forEach(function(p){xs.push(Date.parse(p.f));vs.push(p.v)})});
 var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs);if(mx===mn){mx+=1;mn-=1}var pad=(mx-mn)*.12;mn-=pad;mx+=pad;
 function X(p){return x1===x0?L+(W-L-R)/2:L+(Date.parse(p.f)-x0)/(x1-x0)*(W-L-R)}function Y(v){return T+(H-T-B)*(1-(v-mn)/(mx-mn))}
 var o='<svg class="dsvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico de evolución en '+esc(unit)+'"><line x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(H-B)+'" class="ax"/><line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" class="ax"/>';
 var dmx=Math.max.apply(null,vs),dmn=Math.min.apply(null,vs);o+='<text x="'+(L-4)+'" y="'+(Y(dmx)+3).toFixed(1)+'" class="dk-tk" text-anchor="end">'+fn(dmx)+'</text>'+(dmn!==dmx?'<text x="'+(L-4)+'" y="'+(Y(dmn)+3).toFixed(1)+'" class="dk-tk" text-anchor="end">'+fn(dmn)+'</text>':'')+'<text x="'+L+'" y="'+(H-8)+'" class="dk-tk">'+fd(new Date(x0).toISOString().slice(0,10))+'</text><text x="'+(W-R)+'" y="'+(H-8)+'" class="dk-tk" text-anchor="end">'+fd(new Date(x1).toISOString().slice(0,10))+'</text><text x="'+(W/2)+'" y="10" class="dk-tk" text-anchor="middle">'+esc(unit)+'</text>';
 ser.forEach(function(s){o+='<polyline fill="none" stroke="'+s.c+'" stroke-width="2.2" points="'+s.p.map(function(p){return X(p).toFixed(1)+','+Y(p.v).toFixed(1)}).join(' ')+'"/>';
  s.p.forEach(function(p){o+='<circle cx="'+X(p).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="3.5" fill="'+s.c+'"><title>'+fd(p.f)+': '+fn(p.v)+' '+esc(unit)+'</title></circle><text x="'+X(p).toFixed(1)+'" y="'+(Y(p.v)-7).toFixed(1)+'" class="tv" text-anchor="middle">'+fn(p.v)+'</text>'})});
 o+='</svg>';if(ser.length>1)o+='<p class="dk-n">'+ser.map(function(s){return'<span style="color:'+s.c+'">●</span> '+esc(s.n)}).join('  ')+'</p>';return o}
function indic(all){var h='',sp=ST.sport,last=all[all.length-1],rows='';
 SP().tests.forEach(function(t){var a=D.asim(t,last);if(a)rows+='<tr><td>'+esc(t.nombre)+'</td><td class="n">'+fn(a.a)+' / '+fn(a.b)+' '+esc(D.unitLabel(t))+'</td><td class="n">'+fn(a.diff)+' ('+fn(a.pct)+'%)</td></tr>'});
 if(rows)h+='<div class="dcard"><h3>Diferencia entre lados</h3><p class="dk-n">Última evaluación ('+fd(last.fecha)+'). Porcentaje relativo al valor mayor.</p><div class="dscroll"><table class="dtb"><tr><th>Prueba</th><th>'+esc('Valores')+'</th><th>Dif. abs. (%)</th></tr>'+rows+'</table></div></div>';
 var pr='';SP().pares.forEach(function(p){var r=D.parVal(sp,p,last);if(r)pr+='<li><b>'+esc(p.n)+'</b>: '+fn(r.a)+' ('+esc(p.ua)+') / '+fn(r.b)+' ('+esc(p.ub)+') '+esc(r.u)+' → '+(r.tipo==='ret'?'retención '+fn(r.pct)+'%':'dif. '+fn(r.diff)+' '+esc(r.u)+' ('+fn(r.pct)+'%)')+(r.warn?' <span class="dw2">'+esc(r.warn)+'</span>':'')+'</li>'});
 if(pr)h+='<div class="dcard"><h3>Indicadores comparativos</h3><ul class="dul">'+pr+'</ul><p class="dk-n">Valores descriptivos: no se califican como mejora o retroceso.</p></div>';return h}

/* ---------- INFORMES ---------- */
function infView(){var s=sd(),evs=D.sortEvals(s.evals),r=ST.rep,h='<div class="dcard"><h3>Generar informe PDF</h3>';
 if(!evs.length)return h+'<p class="dk-n">Registra al menos una evaluación de '+esc(SP().nombre)+' para generar informes.</p></div>';
 h+='<label for="i_t">Tipo de informe</label><select id="i_t" data-dki="tipo">'+Object.keys(D.pdf.TIPOS).map(function(k){return'<option value="'+k+'"'+(r.tipo===k?' selected':'')+'>'+D.pdf.TIPOS[k]+'</option>'}).join('')+'</select>';
 if(r.tipo==='comparativo'){var a=r.a||evs[0].id,b=r.b||evs[evs.length-1].id;h+='<div class="dg2"><div><label for="i_a">Evaluación A</label><select id="i_a" data-dki="a">'+evs.map(function(e){return'<option value="'+e.id+'"'+(e.id===a?' selected':'')+'>'+fd(e.fecha)+' · '+esc(e.tipo)+'</option>'}).join('')+'</select></div><div><label for="i_b">Evaluación B</label><select id="i_b" data-dki="b">'+evs.map(function(e){return'<option value="'+e.id+'"'+(e.id===b?' selected':'')+'>'+fd(e.fecha)+' · '+esc(e.tipo)+'</option>'}).join('')+'</select></div></div>'}
 if(!D.getPrep(CTX))h+='<p class="dw2">Escribe el nombre del preparador físico en la pantalla principal para que aparezca en el informe.</p>';
 h+='<label for="i_c">Conclusión profesional (se imprime en la última página; vacía = espacio para escribir a mano)</label><textarea id="i_c" rows="5" maxlength="2500">'+esc(s.concl)+'</textarea><button class="dbtn" data-dka="infgen">Generar y descargar PDF</button><p class="dk-n">El informe usa solo los resultados registrados y no modifica ningún registro.</p></div>';
 var inf=s.informes.slice().sort(function(a,b){return(b.creado||0)-(a.creado||0)});
 h+='<div class="dcard"><h3>Informes anteriores</h3>'+(inf.length?'':'<p class="dk-n">Todavía no generaste informes de '+esc(SP().nombre)+'.</p>');
 inf.forEach(function(i){h+='<div class="dev"><div class="dr"><b>'+fd(i.fecha)+'</b>'+badge('o',D.pdf.TIPOS[i.tipo]||i.tipo)+'</div><p class="dk-n">'+i.paginas+' páginas · '+esc(i.resumen||'')+'</p><div class="dr2"><button data-dka="infre" data-dkid="'+i.id+'">Regenerar igual al original</button><button class="dk-z" data-dka="infdel" data-dkid="'+i.id+'">Quitar del historial</button></div></div>'});
 return h+'</div>'}
function download(res,name){var url=URL.createObjectURL(res.blob()),a=doc.createElement('a');a.href=url;a.download=name;doc.body.appendChild(a);a.click();doc.body.removeChild(a);
 var t=$('okdep-toast');toast('PDF generado. Si no se descargó, ábrelo desde el enlace de la pantalla.');
 var l=doc.createElement('a');l.href=url;l.target='_blank';l.rel='noopener';l.textContent=' Abrir PDF';l.className='dlk';if($('okdep-toast'))$('okdep-toast').appendChild(l);setTimeout(function(){URL.revokeObjectURL(url)},120000)}
function safeName(s){return String(s||'deportista').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'deportista'}
function genReport(snap,store){var res;try{res=D.pdf.build(snap)}catch(e){ST.msg=e.message||'No se pudo generar el PDF.';render();return}
 if(store){var s=sd();s.informes.push({id:U.uid(),creado:Date.now(),fecha:snap.fecha,tipo:snap.tipo,paginas:res.pages,resumen:snap.evals.length+' evaluaciones',snap:snap});persist()}
 download(res,'OLD-KRAFT-'+safeName(snap.perfil.nombre||snap.nombre)+'-'+snap.sport+'-'+snap.tipo+'-'+snap.fecha+'.pdf');render()}
function infGen(){var now=Date.now(),r=ST.rep,sig=ST.sport+'|'+r.tipo+'|'+r.a+'|'+r.b;if(ST.busy&&ST.busy.sig===sig&&now-ST.busy.t<2500)return;ST.busy={sig:sig,t:now};var s=sd();s.concl=gv('i_c');var p=Object.assign({},s.perfil);if(!p.nombre)p.nombre=CTX.nombre;if(!p.edad&&edadAny())p.edad=edadAny();
 genReport({sport:ST.sport,nombre:CTX.nombre,prep:D.getPrep(CTX),tipo:r.tipo,fecha:U.today(),perfil:p,evals:U.clone(s.evals),sel:{a:r.a||D.sortEvals(s.evals)[0].id,b:r.b||D.sortEvals(s.evals).slice(-1)[0].id},obj:U.clone(s.obj),concl:s.concl},true)}

/* ---------- HISTORIAL + RESPALDO ---------- */
function histView(){var s=sd(),ev=[];
 s.evals.forEach(function(e){ev.push({f:e.fecha,t:'Evaluación '+e.tipo+' · '+Object.keys(e.r).length+' resultados'})});
 s.reg.forEach(function(r){ev.push({f:r.fecha,t:'Sesión: '+r.ejercicio})});s.plan.forEach(function(c){ev.push({f:c.inicio,t:c.ciclo+': '+(c.nombre||c.fase)})});s.informes.forEach(function(i){ev.push({f:i.fecha,t:(D.pdf.TIPOS[i.tipo]||'Informe')+' generado'})});
 ev.sort(function(a,b){return a.f<b.f?1:a.f>b.f?-1:0});
 var h='<div class="dcard"><h3>Historial de '+esc(SP().nombre)+'</h3>'+(ev.length?'':'<p class="dk-n">Sin actividad registrada.</p>')+'<ul class="dul">'+ev.slice(0,80).map(function(x){return'<li><b>'+fd(x.f)+'</b> · '+esc(x.t)+'</li>'}).join('')+'</ul></div>';
 var tr=s.trash.slice().sort(function(a,b){return b.ts-a.ts}).slice(0,20);if(tr.length){h+='<div class="dcard"><h3>Papelera</h3><p class="dk-n">Los elementos eliminados se conservan aquí y se pueden restaurar.</p>'+tr.map(function(t){var it=t.item||{};return'<div class="dev"><div class="dr"><b>'+esc(t.kind==='evals'?'Evaluación '+(it.tipo||''):t.kind==='plan'?'Ciclo '+(it.nombre||''):'Sesión '+(it.ejercicio||''))+'</b><span>'+fd(it.fecha||it.inicio||'')+'</span></div><button data-dka="restore" data-dkid="'+t.id+'">Restaurar</button></div>'}).join('')+'</div>'}
 h+='<div class="dcard"><h3>Respaldo de este alumno</h3><p class="dk-n">Los datos están solo en este dispositivo. Exporta un respaldo para guardarlo o moverlo. Al importar solo se agrega lo que falta; nunca se sobrescribe ni se mezcla con otro alumno.</p><div class="dr2"><button class="dbtn" data-dka="bkexp">Exportar respaldo (todos los deportes)</button><label class="dbtn dfile">Importar respaldo<input type="file" id="bk_f" accept="application/json,.json"></label></div></div>';return h}
function exportBk(){var blob=new Blob([D.exportData(CTX,DATA)],{type:'application/json'}),u=URL.createObjectURL(blob),a=doc.createElement('a');a.href=u;a.download='OLD-KRAFT-deportista-'+safeName(CTX.nombre)+'-'+U.today()+'.json';doc.body.appendChild(a);a.click();doc.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u)},60000)}

/* ---------- Eventos ---------- */
function onChange(e){var t=e.target;if(t.id==='bk_f'){var f=t.files&&t.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var r=D.mergeImport(CTX,DATA,String(rd.result));if(r.err){ST.msg=r.err}else{ST.msg=r.add?'Respaldo importado: '+r.add+' elementos nuevos agregados.':'El respaldo no tenía elementos nuevos.';persist()}render()};rd.readAsText(f);return}
 if(t.dataset.dkg){ST.g[t.dataset.dkg]=t.value;if(t.dataset.dkg==='cap')ST.g.test='';render()}
 else if(t.dataset.dki){ST.rep[t.dataset.dki]=t.value;ST.rep.keep=gv('i_c');var c=ST.rep.keep;render();var ta=$('i_c');if(ta)ta.value=c}
 else if(t.dataset.dkc){ST['cmp'+t.dataset.dkc.toUpperCase()]=t.value;render()}}
function onClick(e){var b=e.target.closest('[data-dka]');if(!b)return;var a=b.dataset.dka,id=b.dataset.dkid;
 if(a==='close'){close()}
 else if(a==='home'){ST.sport=null;ST.form=null;render()}
 else if(a==='sport'){ST.sport=b.dataset.dks;ST.tab='perfil';ST.form=null;ST.rep={tipo:'individual',a:'',b:''};ST.g={cap:'',test:'',from:'',to:''};ST.cmpA=ST.cmpB='';ST.open={};render()}
 else if(a==='prep'){D.setPrep(CTX,gv('d_prep'));ST.msg='Nombre guardado.';render()}
 else if(a==='tab'){ST.tab=b.dataset.dkt;ST.form=null;render()}
 else if(a==='pfsave')savePerfil();
 else if(a==='evnew'){ST.form=newForm();render()}
 else if(a==='evcancel'){ST.form=null;render()}
 else if(a==='evsave')saveEval();
 else if(a==='evview'){ST.open[id]=!ST.open[id];render()}
 else if(a==='evedit'){var ev=find(sd().evals,id);if(ev){var f={id:ev.id,fecha:ev.fecha,tipo:ev.tipo,obs:ev.obs||'',r:{},m:U.clone(ev.m||{}),devOk:{}};Object.keys(ev.r).forEach(function(k){f.r[k]=String(ev.r[k]).replace('.',',')});
   D.SPORTS[ST.sport].tests.forEach(function(t){if(t.dev&&U.isNum(ev.r[t.id]))f.devOk[t.id]=true});ST.form=f;render()}}
 else if(a==='evdel'){if(root.confirm('¿Eliminar esta evaluación de '+SP().nombre+'? Podrás restaurarla desde Historial.')){var s=sd();toTrash('evals',find(s.evals,id));s.evals=s.evals.filter(function(x){return x.id!==id});if(persist())ST.msg='Evaluación enviada a la papelera (se puede restaurar en Historial).';render()}}
 else if(a==='objsave')saveObj();else if(a==='plsave')savePlan();
 else if(a==='pldel'){if(root.confirm('¿Enviar este ciclo a la papelera?')){var s2=sd();toTrash('plan',find(s2.plan,id));s2.plan=s2.plan.filter(function(x){return x.id!==id});persist();render()}}
 else if(a==='regsave')saveReg();
 else if(a==='regdel'){if(root.confirm('¿Enviar este registro a la papelera?')){var s3=sd();toTrash('reg',find(s3.reg,id));s3.reg=s3.reg.filter(function(x){return x.id!==id});persist();render()}}
 else if(a==='infgen')infGen();
 else if(a==='infre'){var it=find(sd().informes,id);if(it&&it.snap)genReport(it.snap,false)}
 else if(a==='infdel'){var s4=sd();s4.informes=s4.informes.filter(function(x){return x.id!==id});persist();render()}
 else if(a==='restore'){var s5=sd(),ti=find(s5.trash,id);if(ti){var arr=s5[ti.kind];if(arr&&ti.item&&!find(arr,ti.item.id))arr.push(ti.item);s5.trash=s5.trash.filter(function(x){return x.id!==id});if(persist())ST.msg='Elemento restaurado.';render()}}
 else if(a==='bkexp')exportBk()}

/* ---------- Botón de entrada: compacto, arrastrable y que no tapa la app ---------- */
var FABK='okdep-v1-fabpos',drag=null;
function fabPos(b,x,y){var w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight,bw=b.offsetWidth||48,bh=b.offsetHeight||48;
 x=Math.max(4,Math.min(w-bw-4,x));y=Math.max(4,Math.min(h-bh-4,y));b.style.left=x+'px';b.style.top=y+'px';b.style.right='auto';b.style.bottom='auto';return{x:x,y:y}}
function fabLoad(b){try{var p=JSON.parse(D._store.get(FABK)||'null');if(p&&isFinite(p.fx)&&isFinite(p.fy)){var w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight;fabPos(b,p.fx*w,p.fy*h)}}catch(e){}}
function fabMake(){var b=doc.createElement('button');b.id='okdep-fab';b.type='button';b.title='DEPORTISTA';b.setAttribute('aria-label','Abrir DEPORTISTA (arrastra para mover)');b.innerHTML='<span aria-hidden="true">🏅</span>';
 b.addEventListener('pointerdown',function(e){var r=b.getBoundingClientRect();drag={sx:e.clientX,sy:e.clientY,ox:r.left,oy:r.top,moved:false};try{b.setPointerCapture(e.pointerId)}catch(x){}});
 b.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<8)return;drag.moved=true;b.classList.add('mov');fabPos(b,drag.ox+dx,drag.oy+dy)});
 b.addEventListener('pointerup',function(){if(!drag)return;var mv=drag.moved;drag=null;b.classList.remove('mov');if(mv){var r=b.getBoundingClientRect(),w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight;D._store.set(FABK,JSON.stringify({fx:r.left/w,fy:r.top/h}));b.dataset.moved='1';setTimeout(function(){delete b.dataset.moved},400)}});
 b.addEventListener('pointercancel',function(){drag=null;b.classList.remove('mov')});
 b.addEventListener('click',function(){if(b.dataset.moved)return;open()});
 doc.body.appendChild(b);fabLoad(b);return b}
function fab(){var c=D.ctx(),b=$('okdep-fab')||fabMake();
 if(el&&!el.hidden&&CTX&&c.alumno!==CTX.alumno){close()}
 var modal=doc.querySelector('.mdl'),modalOn=!!(modal&&modal.getClientRects().length);
 if(el&&!el.hidden&&!catOk()){close()}
 b.style.display=(!!c.alumno&&catOk()&&!(el&&!el.hidden)&&!modalOn)?'':'none'}
doc.addEventListener('okcat:change',function(){fab()});
root.addEventListener('resize',function(){var b=$('okdep-fab');if(b&&b.style.left)fabLoad(b)});
setInterval(fab,1200);if(doc.readyState!=='loading')fab();else doc.addEventListener('DOMContentLoaded',fab);
D.ui={open:open,close:close};
})(typeof window!=='undefined'?window:globalThis);
