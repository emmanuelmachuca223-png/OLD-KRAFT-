/* Old Kraft · COMPARADOR DE FUERZA (módulo independiente)
   Se carga con una sola línea en index.html. Usa la sesión y el cliente de Supabase que ya existen (window.__sb),
   por lo que se aplican las mismas políticas RLS. Escribe solo en las tablas nuevas ok_*; lee los registros del alumno
   (S.logs) sin modificarlos. Regla: no se inventan coeficientes; sin dato fiable el valor es «no disponible». */
(function(){
'use strict';
if(window.__okFuerza)return;window.__okFuerza=1;
var NIV=[['ligero','Apoyo ligero'],['moderado','Apoyo moderado'],['elevado','Apoyo elevado'],['ambas','Apoyo con ambas manos'],['una','Apoyo con una mano'],['sin','Sin apoyo']];
var PAT={empuje_horizontal:'Empuje horizontal',empuje_vertical:'Empuje vertical',traccion_vertical:'Tracción vertical',traccion_horizontal:'Tracción horizontal',rodilla:'Piernas · dominante de rodilla',cadera_posterior:'Cadena posterior y cadera',brazos:'Brazos',pantorrillas:'Pantorrillas',core:'Core',otro:'Otros'};
var MOD={calistenia:'Calistenia',musculacion:'Musculación',mixta:'Mixta'};
var REC={peso_corporal:'Peso corporal',lastre:'Lastre',mancuernas:'Mancuernas',barra:'Barra',polea:'Polea',maquina:'Máquina',banda:'Banda elástica',asistido:'Asistido',isometria:'Isometría'};
var REL={mismo_patron:'mismo patrón',progresion:'progresión',regresion:'regresión',alternativa:'alternativa'};
var PRESETS=[['Flexiones vs press banca',['flexiones_convencionales','press_banca_con_mancuernas','press_banca_con_barra']],['Pike vs press militar',['pike_push_ups','press_militar_con_barra','press_militar_con_mancuernas']],['Dominadas vs jalón',['dominadas_pronas','jalon_al_pecho']],['Remo australiano vs mancuerna',['remo_australiano','remo_unilateral_con_mancuerna_a_una_mano','remo_bilateral_con_dos_mancuernas']],['Remo unilateral vs bilateral',['remo_unilateral_con_mancuerna_a_una_mano','remo_bilateral_con_dos_mancuernas']],['Pistol libre vs asistido',['pistol_squat_libre','pistol_squat_con_apoyo_en_silla','pistol_squat_asistido_con_banda']],['Pistol vs prensa',['pistol_squat_libre','prensa_unilateral']],['Fondos vs press cerrado',['fondos','press_cerrado']],['Nordic vs curl femoral',['nordic_curl','curl_femoral']]];
var COLS=['#ff8a1f','#3bb4ff','#4fe0b0','#ff7ab6','#f2c94c','#9b6bff'];
var st={tab:'comp',cat:[],eqs:[],coefs:[],evs:[],trs:[],ok:false,err:'',busy:false,msg:'',sel:[],pat:'',evEx:'',hmet:'ref',hsel:[],cat_ex:'',cat_pat:'',aid:null};
/* ---------- utilidades ---------- */
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function N(v){return v==null||v===''||isNaN(+v)?null:+v}
function fmt(v,d){if(v==null||isNaN(v))return '—';d=d==null?1:d;var k=Math.pow(10,d),s=String(Math.round(v*k)/k).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return s.join(',')}
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fd(d){if(!d)return '—';var p=String(d).slice(0,10).split('-');return p.length<3?d:(+p[2])+' '+MES[+p[1]-1]+' '+p[0]}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function sb(){return window.__sb}
function ctx(){var id=typeof xId==='function'?xId():null;if(!id||!window.S)return null;return{id:id,name:(S.name||'Alumno'),bw:(typeof bwNow==='function'?bwNow():0)||0,coach:typeof MODE!=='undefined'&&MODE==='coach'}}
function byId(id){return st.cat.filter(function(e){return e.id===id})[0]||null}
function byClave(c){return st.cat.filter(function(e){return e.clave===c})[0]||null}
function tag(t,k){return '<span class="tag '+k+'">'+esc(t)+'</span>'}
/* ---------- datos ---------- */
async function load(){var c=ctx();st.ok=false;st.err='';if(!c||!sb()){st.err='Abre un alumno para usar el comparador.';return}
 try{var r=await Promise.all([
   sb().from('ok_ejercicios').select('*').eq('activo',true).order('nombre'),
   sb().from('ok_equivalencias').select('*'),
   sb().from('ok_coeficientes').select('*').order('vigente_desde',{ascending:false}).order('created_at',{ascending:false}),
   sb().from('ok_evaluaciones').select('*').eq('alumno_id',c.id).order('fecha',{ascending:true}).order('created_at',{ascending:true}),
   sb().from('ok_transiciones').select('*').eq('alumno_id',c.id).order('fecha',{ascending:true})]);
  r.forEach(function(x){if(x.error)throw x.error});
  st.cat=r[0].data||[];st.eqs=r[1].data||[];st.coefs=r[2].data||[];st.evs=r[3].data||[];st.trs=r[4].data||[];st.ok=true;st.aid=c.id;st.ts=Date.now()
 }catch(e){st.err=(e&&e.message)||String(e)}}
function coefFor(exId,f){var c=st.coefs.filter(function(x){return x.ejercicio_id===exId&&(!f||x.vigente_desde<=f)});return c[0]||null}
function coefTxt(c){return c?fmt(c.coef*100)+' % del peso corporal':'sin coeficiente registrado'}
/* ---------- puntos de datos (evaluaciones + registros de entrenamiento) ---------- */
function evPt(e,ex){var rd=N(e.reps_der),ri=N(e.reps_izq),rp=N(e.reps),se=N(e.series),ex_=N(e.carga_externa),d=e.detalle||{},v=null;
 if(ex_>0){v=(rp!=null?rp*(se||1):((rd||0)+(ri||0))*(se||1))*ex_}
 return{f:e.fecha,src:'eval',ex:ex,bw:N(e.peso_corporal),ext:ex_,las:N(e.lastre),asi:N(e.asistencia),ef:N(e.carga_efectiva),orig:e.origen_valor,ser:se,reps:Math.max(rp||0,rd||0,ri||0)||null,rd:rd,ri:ri,vol:v,det:d,coef:N(e.coef_usado),cid:e.coef_id||null,nota:e.nota,id:e.id}}
function logPt(l,ex){var ss=typeof serOf==='function'?serOf(l):(l.ss||[]),kg=0,rp=0,v=0,seg=0;
 ss.forEach(function(a){var k=+a[0]||0,r=+a[1]||0;if(l.type==='tiempo'){if(r>seg)seg=r}else{if(k>kg)kg=k;if(r>rp)rp=r;v+=k*r}});
 var ext=(l.type==='peso'&&kg>0)?kg:null,las=(+l.ll>0)?+l.ll:(l.type==='lastre'&&kg>0?kg:null);
 return{f:l.d,src:'reg',ex:ex,bw:N(l.bw),ext:ext,las:las,asi:(+l.as>0?+l.as:null),ef:(N(l.ef)>0?N(l.ef):null),orig:(N(l.ef)>0?'estimado':null),ser:ss.length||l.sets||null,reps:l.type==='tiempo'?null:(rp||null),rd:null,ri:null,vol:(ext||las)?v:null,det:{},seg:seg||null}}
function pts(ex){var o=[];st.evs.forEach(function(e){if(e.ejercicio_id===ex.id)o.push(evPt(e,ex))});
 if(ex.nombre_app&&window.S&&S.logs)S.logs.forEach(function(l){if(l&&l.ex===ex.nombre_app)o.push(logPt(l,ex))});
 o.sort(function(a,b){return a.f<b.f?-1:a.f>b.f?1:(a.src==='eval'?1:-1)});return o}
function ref(p){return p.ef!=null?p.ef:(p.ext!=null?p.ext:null)}
function refK(p){return p.ef!=null?'efectiva':(p.ext!=null?'externa':null)}
function rel(p){var r=ref(p);return(r!=null&&p.bw>0)?r/p.bw:null}
function rm1(p){var r=p.ex&&p.ex.recurso,x=p.reps;if(!(p.ext>0)||!(x>=1))return null;
 if(r==='barra'||r==='mancuernas'){return x<=12?{v:p.ext*(1+x/30),f:'Epley'}:null}
 if(r==='polea'||r==='maquina'){return x<=10?{v:p.ext*36/(37-x),f:'Brzycki'}:null}return null}
function record(P){var b=null;P.forEach(function(p){var r=ref(p);if(r!=null&&(b==null||r>b.v))b={v:r,k:refK(p),f:p.f}});if(b)return b;
 P.forEach(function(p){if(p.reps!=null&&(b==null||p.reps>b.v))b={v:p.reps,k:'reps',f:p.f}});return b}
function ordenFlt(){return st.cat.slice().sort(function(a,b){return (PAT[a.patron]||'').localeCompare(PAT[b.patron]||'')||a.nombre.localeCompare(b.nombre)})}
function optsEx(sel,filtro){var h='',g='',L=ordenFlt();L.forEach(function(e){if(filtro&&!filtro(e))return;if(e.patron!==g){if(g)h+='</optgroup>';h+='<optgroup label="'+esc(PAT[e.patron]||e.patron)+'">';g=e.patron}h+='<option value="'+esc(e.id)+'"'+(e.id===sel?' selected':'')+'>'+esc(e.nombre)+' · '+esc(MOD[e.modalidad])+'</option>'});return h+(g?'</optgroup>':'')}
/* ---------- gráfico de líneas (SVG) ---------- */
function chartSvg(series,unit){var all=[];series.forEach(function(s){s.pts.forEach(function(p){all.push(p)})});
 if(!all.length)return '<p class="mu">Todavía no hay datos para graficar.</p>';
 var W=340,H=206,L=40,R=12,T=26,B=30,pw=W-L-R,ph=H-T-B,ts=all.map(function(p){return Date.parse(p.f)}),t0=Math.min.apply(null,ts),t1=Math.max.apply(null,ts),vs=all.map(function(p){return p.v}),v0=Math.min(0,Math.min.apply(null,vs)),v1=Math.max.apply(null,vs);
 if(v1<=v0)v1=v0+1;v1=v1*1.1;
 function X(t){return t1===t0?L+pw/2:L+(t-t0)/(t1-t0)*pw}function Y(v){return T+ph*(1-(v-v0)/(v1-v0))}
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico de evolución">',k,i;
 for(k=0;k<=4;k++){var gv=v0+(v1-v0)*k/4;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(gv).toFixed(1)+'" y2="'+Y(gv).toFixed(1)+'" stroke="#2a2f38"/><text x="'+(L-5)+'" y="'+(Y(gv)+3).toFixed(1)+'" text-anchor="end" font-size="9" fill="#9aa1ad">'+fmt(gv,gv<10?1:0)+'</text>'}
 s+='<text x="'+L+'" y="'+(H-8)+'" font-size="9" fill="#9aa1ad">'+esc(fd(new Date(t0).toISOString().slice(0,10)))+'</text><text x="'+(W-R)+'" y="'+(H-8)+'" text-anchor="end" font-size="9" fill="#9aa1ad">'+esc(fd(new Date(t1).toISOString().slice(0,10)))+'</text>';
 s+='<text x="4" y="11" font-size="9.5" fill="#c9ced6">'+esc(unit)+'</text>';
 series.forEach(function(se,si){var c=COLS[si%COLS.length],P=se.pts.map(function(p){return[X(Date.parse(p.f)),Y(p.v)]});
  if(P.length>1)s+='<polyline fill="none" stroke="'+c+'" stroke-width="2.2" points="'+P.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'"/>';
  P.forEach(function(q){s+='<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="3.6" fill="'+c+'"/>'})});
 s+='</svg><div class="lg">'+series.map(function(se,si){return '<span><i style="background:'+COLS[si%COLS.length]+'"></i>'+esc(se.name)+'</span>'}).join('')+'</div>';return s}
function metricOf(p,m){if(m==='ref')return ref(p);if(m==='rel')return rel(p);if(m==='reps')return p.reps;if(m==='vol')return p.vol;return null}
var MET=[['ref','Carga (efectiva o externa), kg'],['rel','Fuerza relativa (× peso corporal)'],['reps','Repeticiones (mejor serie)'],['vol','Volumen, kg']];
/* ---------- pestaña COMPARAR ---------- */
function cellEf(p){if(p.ef==null&&p.ext!=null&&['barra','mancuernas','polea','maquina'].indexOf(p.ex.recurso)>=0)return '<span class="mu">No aplica: la carga es externa</span>';if(p.ef!=null)return fmt(p.ef)+' kg'+(p.orig==='medido'?tag('medida','m'):tag('estimada','e'));return '<span class="mu">No disponible</span>'+(p.ex.recurso==='asistido'||p.ex.recurso==='banda'?'<br><span class="mu">falta la asistencia real</span>':(p.ex.recurso==='peso_corporal'||p.ex.recurso==='lastre')&&!coefFor(p.ex.id,p.f)?'<br><span class="mu">sin coeficiente registrado</span>':'')}
function cellReps(p){if(p.rd!=null||p.ri!=null)return 'D '+fmt(p.rd,0)+' / I '+fmt(p.ri,0);return p.reps!=null?fmt(p.reps,0):(p.seg!=null?fmt(p.seg,0)+' s':'—')}
function compRows(){return st.sel.map(byId).filter(Boolean).map(function(e){var P=pts(e),L=P[P.length-1]||null,best=null;P.forEach(function(p){var r=rm1(p);if(r&&(!best||r.v>best.v))best=r});return{e:e,P:P,L:L,rec:record(P),best:best}})}
function notasComp(R){var o=[],c=R.filter(function(r){return r.L});
 if(c.length<2){o.push('Se necesitan datos de al menos dos ejercicios para comparar.');return o}
 var conExt=c.filter(function(r){return r.L.ext!=null}),conEf=c.filter(function(r){return r.L.ef!=null}),sin=c.filter(function(r){return ref(r.L)==null});
 if(conExt.length>=2)o.push('<b>Comparables como cifras:</b> '+conExt.map(function(r){return esc(r.e.nombre)}).join(', ')+' tienen carga externa en kg. Son números comparables, pero no representan la misma demanda mecánica (palancas, estabilidad y recorrido cambian).');
 if(conEf.length&&conExt.length)o.push('<b>Solo referencia orientativa:</b> se contrasta una carga efectiva estimada con una carga externa. Úsalo para ubicar un orden de magnitud, no como equivalencia.');
 sin.forEach(function(r){o.push('<b>No comparable en kg:</b> '+esc(r.e.nombre)+' no tiene carga efectiva ni externa ('+(r.e.recurso==='asistido'||r.e.recurso==='banda'?'falta registrar la asistencia real':'falta un coeficiente registrado o una medición')+'). Solo se puede comparar repeticiones y evolución.')});
 var bws=c.map(function(r){return r.L.bw}).filter(function(v){return v>0}),f0=c.map(function(r){return r.L.f}).sort();
 if(bws.length>1&&Math.max.apply(null,bws)/Math.min.apply(null,bws)>1.03)o.push('<b>Peso corporal distinto entre registros:</b> la fuerza relativa se calcula con el peso de cada fecha.');
 if(f0.length>1&&(Date.parse(f0[f0.length-1])-Date.parse(f0[0]))>60*864e5)o.push('<b>Fechas distantes:</b> los últimos registros están separados por más de 2 meses.');
 if(c.some(function(r){return r.e.lateralidad==='unilateral'})&&c.some(function(r){return r.e.lateralidad==='bilateral'}))o.push('<b>Unilateral vs. bilateral:</b> las cargas de un lado no se duplican ni se suman al compararlas con un ejercicio bilateral.');
 o.push('Ninguna comparación de esta tabla implica que dos ejercicios exijan lo mismo. Las estimaciones se identifican como tales.');return o}
function vComp(){var c=ctx(),h='<h3>Comparador de fuerza Old Kraft</h3><p class="mu">Elige dos o más ejercicios relacionados. Se muestra lo registrado para <b>'+esc(c.name)+'</b>; ningún valor se inventa: si falta un dato aparece «No disponible».</p>';
 h+='<div class="chips">'+PRESETS.map(function(p,i){return '<button data-a="pre" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('')+'</div>';
 h+='<label for="okf-add">Agregar ejercicio</label><select id="okf-add"><option value="">Selecciona…</option>'+optsEx('')+'</select>';
 h+='<div class="chips">'+st.sel.map(function(id){var e=byId(id);return e?'<button class="on" data-a="rm" data-id="'+esc(id)+'">'+esc(e.nombre)+' ✕</button>':''}).join('')+'</div>';
 if(!st.sel.length)return h+'<div class="note">Selecciona un par frecuente (arriba) o agrega ejercicios para ver la tabla.</div>';
 var R=compRows();
 h+='<div class="okf-c wrap"><table><tr><th>Ejercicio</th><th>Peso corp.</th><th>Carga efectiva</th><th>Carga externa</th><th>Lastre</th><th>Asist.</th><th>Reps</th><th>Volumen</th><th>Intens. relativa</th><th>Fuerza relativa</th><th>Récord</th><th>Dato de</th></tr>';
 R.forEach(function(r){var p=r.L;if(!p){h+='<tr><td>'+esc(r.e.nombre)+'<br>'+tag(MOD[r.e.modalidad],'n')+'</td><td colspan="11" class="mu">Sin registros de este ejercicio para el alumno.</td></tr>';return}
  var ir=(r.best&&p.ext>0)?fmt(p.ext/r.best.v*100,0)+' %'+tag(r.best.f,'n'):'—',fr=rel(p);
  h+='<tr><td>'+esc(r.e.nombre)+'<br>'+tag(MOD[r.e.modalidad],'n')+tag(REC[r.e.recurso],'n')+'</td><td class="nw">'+fmt(p.bw)+' kg</td><td>'+cellEf(p)+'</td><td class="nw">'+(p.ext!=null?fmt(p.ext)+' kg'+(r.e.lateralidad==='unilateral'?'<br><span class="mu">por mancuerna/lado, sin duplicar</span>':''):'—')+'</td><td class="nw">'+(p.las!=null?fmt(p.las)+' kg':'—')+'</td><td class="nw">'+(p.asi!=null?fmt(p.asi)+' kg':'—')+'</td><td class="nw">'+cellReps(p)+(p.ser?'<br><span class="mu">'+p.ser+' series</span>':'')+'</td><td class="nw">'+(p.vol!=null?fmt(p.vol,0)+' kg':'—')+'</td><td class="nw">'+ir+'</td><td class="nw">'+(fr!=null?fmt(fr,2)+' × PC'+tag(refK(p),refK(p)==='efectiva'?'e':'n'):'—')+'</td><td class="nw">'+(r.rec?fmt(r.rec.v)+(r.rec.k==='reps'?' reps':' kg')+'<br><span class="mu">'+esc(fd(r.rec.f))+'</span>':'—')+'</td><td>'+(p.src==='eval'?'Evaluación<br><span class="mu">'+esc(fd(p.f))+'</span>':'Registro de entrenamiento<br><span class="mu">'+esc(fd(p.f))+'</span>')+'</td></tr>'});
 h+='</table></div>';
 var rmx=R.filter(function(r){return r.best});
 if(rmx.length)h+='<div class="note warn"><b>1RM estimado (no es una medición):</b> '+rmx.map(function(r){return esc(r.e.nombre)+' ≈ '+fmt(r.best.v)+' kg ('+r.best.f+')'}).join(' · ')+'. Solo se calcula en ejercicios con carga externa y pocas repeticiones; cada tipo de resistencia usa su propia fórmula.</div>';
 else h+='<div class="note">No se calcula 1RM para estos ejercicios: no hay carga externa con ≤ 12 repeticiones (o ≤ 10 en polea/máquina). En calistenia se evalúa por repeticiones y carga efectiva.</div>';
 h+='<h3>Qué se puede comparar</h3>'+notasComp(R).map(function(t){return '<div class="note">'+t+'</div>'}).join('');
 h+='<h3>Evolución</h3><p class="mu" style="margin-bottom:2px">Métrica a graficar</p><div class="chips" id="okf-met">'+MET.map(function(m){return '<button data-a="met" data-m="'+m[0]+'"'+(st.hmet===m[0]?' class="on"':'')+'>'+esc(m[1])+'</button>'}).join('')+'</div>';
 h+='<div class="okf-c">'+chartSvg(R.map(function(r){return{name:r.e.nombre,pts:r.P.map(function(p){return{f:p.f,v:metricOf(p,st.hmet)}}).filter(function(q){return q.v!=null})}}).filter(function(s){return s.pts.length}),(MET.filter(function(m){return m[0]===st.hmet})[0]||[])[1]||'')+'</div>';
 return h}
/* ---------- pestaña EVALUAR ---------- */
function kind(ex){if(/^pistol_squat/.test(ex.clave)&&ex.recurso==='asistido')return 'pistol';
 if(ex.recurso==='mancuernas')return ex.lateralidad==='unilateral'?'uni':'bi';
 if(['barra','polea','maquina'].indexOf(ex.recurso)>=0)return 'ext';return 'corp'}
function fld(id,l,o){o=o||{};return '<div><label for="okf-'+id+'">'+l+'</label><input id="okf-'+id+'" type="number" inputmode="decimal" step="'+(o.step||'0.5')+'" min="0" placeholder="'+esc(o.ph||'')+'"'+(o.v!=null?' value="'+esc(o.v)+'"':'')+'></div>'}
function sel(id,l,opts,o){return '<div><label for="okf-'+id+'">'+l+'</label><select id="okf-'+id+'">'+(o&&o.blank?'<option value="">—</option>':'')+opts.map(function(x){return '<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>'}).join('')+'</select></div>'}
var ROM=[['completo','Completo'],['parcial','Parcial'],['limitado','Limitado por movilidad']],TEC=[['1','1 · Baja'],['2','2'],['3','3 · Aceptable'],['4','4'],['5','5 · Muy buena']],VEL=[['controlada','Controlada'],['moderada','Moderada'],['explosiva','Explosiva']];
function calidad(){return '<h3>Calidad de ejecución (opcional)</h3><div class="g2">'+sel('rom','Rango de movimiento',ROM,{blank:1})+sel('tec','Técnica',TEC,{blank:1})+'</div><div class="g2">'+sel('vel','Velocidad de ejecución',VEL,{blank:1})+'<div></div></div>'}
function formEval(ex){var c=ctx(),k=kind(ex),h='',cf=coefFor(ex.id,today()),uni=ex.lateralidad==='unilateral';
 h+='<div class="note">'+esc(REC[ex.recurso])+' · '+esc(ex.lateralidad)+' · coeficiente: <b>'+esc(coefTxt(cf))+'</b>'+(cf?' ('+esc(cf.estado.replace('_',' '))+')':'')+(k==='corp'||k==='pistol'?'' :'')+'</div>';
 h+='<div class="g2"><div><label for="okf-fecha">Fecha</label><input id="okf-fecha" type="date" value="'+today()+'"></div>'+fld('bw','Peso corporal (kg)',{v:c.bw||'',ph:'Ej: 87'})+'</div>';
 if(k==='bi'){h+=sel('cfg','Configuración',[['dos','Dos mancuernas (derecha e izquierda)'],['una','Una mancuerna con ambas manos']])+'<div class="g2" id="okf-wd">'+fld('md','Mancuerna derecha (kg)',{ph:'22,5'})+fld('mi','Mancuerna izquierda (kg)',{ph:'22,5'})+'</div><div id="okf-ws" style="display:none">'+fld('ps','Peso de la mancuerna (kg)')+'</div><p class="mu" id="okf-tot">Carga externa total: —</p>';
  h+='<div class="g2">'+fld('ser','Series',{step:'1'})+fld('rep','Repeticiones por serie',{step:'1'})+'</div>'+sel('pos','Posición del torso',[['de pie','De pie'],['inclinado','Inclinado'],['apoyado en banco','Pecho apoyado en banco'],['sentado','Sentado'],['otra','Otra']],{blank:1})}
 else if(k==='uni'){h+=fld('pm','Peso de la mancuerna (kg) — un solo implemento, no se duplica',{ph:'22,5'})+'<div class="g2">'+fld('rd','Repeticiones brazo derecho',{step:'1'})+fld('ri','Repeticiones brazo izquierdo',{step:'1'})+'</div><div class="g2">'+fld('ser','Series por brazo',{step:'1'})+fld('inc','Inclinación del torso (°)',{step:'1',ph:'45'})+'</div>'+sel('tap','Tipo de apoyo',[['mano y rodilla en banco','Mano y rodilla en banco'],['mano en banco, pie en suelo','Mano en banco, pie en suelo'],['mano en rodilla','Mano en rodilla'],['sin apoyo','Sin apoyo'],['otro','Otro']],{blank:1})}
 else if(k==='pistol'){h+='<div class="note warn">Los niveles de apoyo son <b>cualitativos</b>: no se convierten en porcentajes de descarga. Para conocer la carga realmente soportada, mide la fuerza sobre el apoyo con una báscula.</div><div class="g2">'+fld('sil','Altura de la silla (cm)',{step:'1',ph:'45'})+sel('tap','Tipo de apoyo',[['sentarse en la silla','Sentarse en la silla'],['mano en el respaldo','Mano en el respaldo'],['mano en el asiento','Mano en el asiento'],['otro','Otro']])+'</div><div class="g2">'+sel('man','Mano utilizada',[['derecha','Derecha'],['izquierda','Izquierda'],['ambas','Ambas'],['ninguna','Ninguna']])+sel('niv','Nivel de asistencia',NIV)+'</div><div class="g2">'+fld('rd','Reps pierna derecha',{step:'1'})+fld('ri','Reps pierna izquierda',{step:'1'})+'</div><div class="g2">'+fld('ser','Series',{step:'1'})+fld('las','Lastre adicional (kg)')+'</div><div class="g2">'+sel('pro','Profundidad alcanzada',[['sobre paralelo','Sobre paralelo'],['paralelo','Paralelo'],['bajo paralelo','Bajo paralelo'],['completa','Completa']],{blank:1})+sel('con','Control y estabilidad',TEC,{blank:1})+'</div>'+fld('med','Fuerza aplicada sobre el apoyo (kg, solo si la mediste con báscula)',{ph:'opcional'})}
 else if(k==='ext'){h+=fld('ext','Carga externa total (kg): '+(ex.recurso==='barra'?'barra + discos':ex.recurso==='polea'?'carga seleccionada en la polea':'carga indicada o calibrada de la máquina'),{ph:'Ej: 60'})+(uni?'<div class="g2">'+fld('rd','Repeticiones lado derecho',{step:'1'})+fld('ri','Repeticiones lado izquierdo',{step:'1'})+'</div>'+fld('ser','Series por lado',{step:'1'}):'<div class="g2">'+fld('ser','Series',{step:'1'})+fld('rep','Repeticiones por serie',{step:'1'})+'</div>')}
 else{h+='<div class="g2">'+fld('las','Lastre (kg)')+(ex.recurso==='asistido'||ex.recurso==='banda'?fld('asi','Asistencia efectiva (kg)',{ph:'solo si la conoces'}):fld('asi','Asistencia (kg, opcional)'))+'</div>'+(uni?'<div class="g2">'+fld('rd','Repeticiones lado derecho',{step:'1'})+fld('ri','Repeticiones lado izquierdo',{step:'1'})+'</div>'+fld('ser','Series por lado',{step:'1'}):'<div class="g2">'+fld('ser','Series',{step:'1'})+fld('rep','Repeticiones por serie',{step:'1'})+'</div>');
  if(ex.recurso==='banda'||ex.recurso==='asistido')h+='<div class="g2"><div><label for="okf-bnd">Banda utilizada</label><input id="okf-bnd" placeholder="Color / marca"></div>'+fld('bre','Resistencia estimada de la banda (kg)',{ph:'opcional'})+'</div><div class="g2"><div><label for="okf-anc">Punto de anclaje</label><input id="okf-anc"></div>'+fld('elo','Elongación (cm)',{step:'1'})+'</div><p class="mu">La resistencia de una banda no es constante durante el recorrido: se guarda como referencia, no como asistencia fija.</p>'}
 h+=calidad()+'<label for="okf-nota">Observaciones técnicas</label><textarea id="okf-nota" maxlength="300"></textarea><div class="note" id="okf-err" style="display:none"></div><button class="okf-btn" data-a="save">Guardar evaluación</button><p class="mu">Se guarda una foto inmutable: no se modifica aunque cambien después los coeficientes o el peso corporal.</p>';
 return h}
function vEval(){var h='<h3>Nueva evaluación</h3>'+(st.msg?'<div class="note" id="okf-msg">'+st.msg+'</div>':'')+'<label for="okf-ex">Ejercicio</label><select id="okf-ex"><option value="">Selecciona…</option>'+optsEx(st.evEx)+'</select><div id="okf-form">';
 var ex=byId(st.evEx);return h+(ex?formEval(ex):'<p class="mu">Elige un ejercicio para ver los campos que corresponden.</p>')+'</div>'}
function g(id){var e=$('#okf-'+id);return e?String(e.value).replace(',','.').trim():''}
function fail(m){var e=$('#okf-err');if(e){e.style.display='block';e.className='note warn';e.innerHTML=esc(m)}return false}
function between(v,a,b,n){if(v==null)return true;if(v<a||v>b){fail(n+' debe estar entre '+a+' y '+b+'.');return false}return true}
async function saveEval(){var c=ctx(),ex=byId(st.evEx);if(!c||!ex||st.busy)return;var k=kind(ex),uni=ex.lateralidad==='unilateral';
 var fecha=g('fecha'),bw=N(g('bw')),las=N(g('las')),asi=N(g('asi')),ser=N(g('ser')),rep=N(g('rep')),rd=N(g('rd')),ri=N(g('ri')),ext=null,det={},med=N(g('med'));
 if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha))return fail('Indica una fecha válida.');
 if(!(bw>0)&&k!=='ext'&&k!=='bi'&&k!=='uni')return fail('Indica el peso corporal (kg): sin él no se puede calcular la carga efectiva.');
 if(!between(bw,20,400,'El peso corporal')||!between(las,0,600,'El lastre')||!between(asi,0,600,'La asistencia')||!between(rd,0,200,'Las repeticiones')||!between(ri,0,200,'Las repeticiones')||!between(rep,0,200,'Las repeticiones')||!between(ser,1,20,'Las series'))return false;
 if(k==='bi'){var cf=g('cfg');if(cf==='una'){ext=N(g('ps'));if(!(ext>0))return fail('Indica el peso de la mancuerna.');det={config:'una mancuerna con ambas manos',peso:ext}}else{var md=N(g('md')),mi=N(g('mi'));if(!(md>0)||!(mi>0))return fail('Indica el peso de ambas mancuernas.');ext=md+mi;det={config:'dos mancuernas',derecha:md,izquierda:mi,total:ext}}
  if(g('pos'))det.posicion_torso=g('pos');if(!(rep>=1)||!(ser>=1))return fail('Indica series y repeticiones.')}
 else if(k==='uni'){ext=N(g('pm'));if(!(ext>0))return fail('Indica el peso de la mancuerna.');if(rd==null&&ri==null)return fail('Indica las repeticiones de al menos un brazo.');if(!(ser>=1))return fail('Indica las series por brazo.');det={mancuerna:ext,nota_carga:'un solo implemento: no se duplica'};if(N(g('inc'))!=null){if(!between(N(g('inc')),0,90,'La inclinación'))return false;det.inclinacion_torso=N(g('inc'))}if(g('tap'))det.tipo_apoyo=g('tap')}
 else if(k==='ext'){ext=N(g('ext'));if(!(ext>0))return fail('Indica la carga externa total.');if(uni){if(rd==null&&ri==null)return fail('Indica las repeticiones de al menos un lado.')}else if(!(rep>=1))return fail('Indica las repeticiones.');if(!(ser>=1))return fail('Indica las series.')}
 else if(k==='pistol'){if(rd==null&&ri==null)return fail('Indica las repeticiones de al menos una pierna.');if(!(ser>=1))return fail('Indica las series.');
  det={altura_silla_cm:N(g('sil')),tipo_apoyo:g('tap'),mano:g('man'),nivel_asistencia:g('niv'),profundidad:g('pro')||null,control:g('con')||null};if(!between(det.altura_silla_cm,10,100,'La altura de la silla'))return false;if(med!=null&&!between(med,0,400,'La fuerza sobre el apoyo'))return false;if(med!=null)det.fuerza_apoyo_kg=med}
 else{if(uni){if(rd==null&&ri==null)return fail('Indica las repeticiones de al menos un lado.')}else if(!(rep>=1))return fail('Indica las repeticiones.');if(!(ser>=1))return fail('Indica las series.');if(g('bnd'))det.banda=g('bnd');if(N(g('bre'))!=null)det.banda_resistencia_estimada_kg=N(g('bre'));if(g('anc'))det.anclaje=g('anc');if(N(g('elo'))!=null)det.elongacion_cm=N(g('elo'))}
 if(g('rom'))det.rango=g('rom');if(g('tec'))det.tecnica=+g('tec');if(g('vel'))det.velocidad=g('vel');
 var efv=null,orig='no_disponible',coef=null;
 if(k==='ext'||k==='bi'||k==='uni'){orig='medido'}
 else if(k==='pistol'&&med!=null&&bw>0){efv=Math.max(0,bw+(las||0)-med);orig='medido'}
 else{coef=coefFor(ex.id,fecha);var needAsi=(ex.recurso==='asistido'||ex.recurso==='banda'||k==='pistol');
  if(coef&&bw>0&&!(needAsi&&asi==null)){efv=Math.max(0,bw*coef.coef+(las||0)-(asi||0));orig='estimado'}}
 var row={alumno_id:c.id,fecha:fecha,ejercicio_id:ex.id,ejercicio_nombre:ex.nombre,modalidad:ex.modalidad,peso_corporal:bw,carga_externa:ext,lastre:(k==='pistol'||k==='corp')?las:null,asistencia:(k==='corp')?asi:null,coef_id:coef?coef.id:null,coef_usado:coef?coef.coef:null,carga_efectiva:efv,origen_valor:orig,series:ser,reps:(uni||k==='uni'||k==='pistol')?null:rep,reps_der:(uni||k==='uni'||k==='pistol')?rd:null,reps_izq:(uni||k==='uni'||k==='pistol')?ri:null,detalle:det,nota:g('nota')||null};
 st.busy=true;var btn=$('[data-a="save"]');if(btn)btn.disabled=true;
 var r=await sb().from('ok_evaluaciones').insert(row);st.busy=false;
 if(r.error){if(btn)btn.disabled=false;return fail('No se pudo guardar: '+(r.error.message||'error'))}
 await load();st.msg='Evaluación guardada ('+esc(ex.nombre)+', '+esc(fd(fecha))+'). '+(efv!=null?'Carga efectiva '+(orig==='medido'?'medida':'estimada')+': <b>'+fmt(efv)+' kg</b>.':ext!=null?'Carga externa: <b>'+fmt(ext)+' kg</b>.':'Carga efectiva: <b>no disponible</b> (faltan datos o un coeficiente registrado).');
 st.evEx='';render()}
/* ---------- pestaña HISTORIAL ---------- */
function detTxt(p){var d=p.det||{},o=[];if(d.config)o.push(d.config);if(d.derecha!=null)o.push('D '+fmt(d.derecha)+' kg / I '+fmt(d.izquierda)+' kg');if(d.altura_silla_cm!=null)o.push('silla '+fmt(d.altura_silla_cm,0)+' cm');
 if(d.nivel_asistencia){var n=NIV.filter(function(x){return x[0]===d.nivel_asistencia})[0];o.push(n?n[1]:d.nivel_asistencia)}if(d.mano&&d.mano!=='ninguna')o.push('mano '+d.mano);if(d.fuerza_apoyo_kg!=null)o.push('fuerza en apoyo '+fmt(d.fuerza_apoyo_kg)+' kg (medida)');
 if(d.profundidad)o.push(d.profundidad);if(d.inclinacion_torso!=null)o.push('torso '+d.inclinacion_torso+'°');if(d.tipo_apoyo)o.push(d.tipo_apoyo);if(d.posicion_torso)o.push(d.posicion_torso);if(d.rango)o.push('rango '+d.rango);if(d.tecnica)o.push('técnica '+d.tecnica+'/5');if(d.velocidad)o.push(d.velocidad);if(d.banda)o.push('banda '+d.banda);return o.join(' · ')}
function vHist(){var h='<h3>Evolución e historial</h3><p class="mu">Cada evaluación es una foto inmutable. Los registros de entrenamiento se leen solo para consulta.</p><div class="chips">'+PRESETS.map(function(p,i){return '<button data-a="hpre" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('')+'</div>';
 h+='<div class="g2"><div><label for="okf-hp">Patrón de movimiento</label><select id="okf-hp"><option value="">Todos</option>'+Object.keys(PAT).map(function(k){return '<option value="'+k+'"'+(st.pat===k?' selected':'')+'>'+esc(PAT[k])+'</option>'}).join('')+'</select></div><div><label for="okf-hm">Modalidad</label><select id="okf-hm"><option value="">Todas</option>'+Object.keys(MOD).map(function(k){return '<option value="'+k+'"'+(st.mod===k?' selected':'')+'>'+esc(MOD[k])+'</option>'}).join('')+'</select></div></div>';
 h+='<label for="okf-hadd">Agregar ejercicio al gráfico</label><select id="okf-hadd"><option value="">Selecciona…</option>'+optsEx('',function(e){return(!st.pat||e.patron===st.pat)&&(!st.mod||e.modalidad===st.mod)})+'</select>';
 h+='<div class="chips">'+st.hsel.map(function(id){var e=byId(id);return e?'<button class="on" data-a="hrm" data-id="'+esc(id)+'">'+esc(e.nombre)+' ✕</button>':''}).join('')+'</div>';
 if(!st.hsel.length)return h+'<div class="note">Elige un par frecuente o agrega ejercicios para ver su evolución.</div>';
 var S_=st.hsel.map(byId).filter(Boolean),PP=S_.map(function(e){return{e:e,P:pts(e)}});
 h+='<p class="mu" style="margin-bottom:2px">Métrica a graficar</p><div class="chips">'+MET.map(function(m){return '<button data-a="met" data-m="'+m[0]+'"'+(st.hmet===m[0]?' class="on"':'')+'>'+esc(m[1])+'</button>'}).join('')+'</div>';
 h+='<div class="okf-c">'+chartSvg(PP.map(function(x){return{name:x.e.nombre,pts:x.P.map(function(p){return{f:p.f,v:metricOf(p,st.hmet)}}).filter(function(q){return q.v!=null})}}).filter(function(s){return s.pts.length}),(MET.filter(function(m){return m[0]===st.hmet})[0]||[])[1]||'')+'</div>';
 /* comparación de extremidades */
 PP.forEach(function(x){var A=x.P.filter(function(p){return p.rd!=null&&p.ri!=null});if(!A.length)return;
  h+='<h3>Comparación de lados · '+esc(x.e.nombre)+'</h3><div class="okf-c wrap"><table><tr><th>Fecha</th><th>Derecho</th><th>Izquierdo</th><th>Diferencia</th></tr>'+A.map(function(p){var mx=Math.max(p.rd,p.ri),df=mx>0?(Math.abs(p.rd-p.ri)/mx*100):0;return '<tr><td class="nw">'+esc(fd(p.f))+'</td><td>'+fmt(p.rd,0)+' reps</td><td>'+fmt(p.ri,0)+' reps</td><td>'+(p.rd===p.ri?'Sin diferencia':fmt(df,0)+' % menos en el lado '+(p.rd<p.ri?'derecho':'izquierdo'))+'</td></tr>'}).join('')+'</table></div><p class="mu">La diferencia se calcula con las repeticiones registradas; con una sola evaluación es solo una foto, no una tendencia.</p>'});
 /* evolución de la asistencia */
 PP.forEach(function(x){var A=x.P.filter(function(p){return p.det&&(p.det.nivel_asistencia||p.det.altura_silla_cm!=null)});if(!A.length)return;
  h+='<h3>Evolución de la asistencia · '+esc(x.e.nombre)+'</h3><div class="okf-c wrap"><table><tr><th>Fecha</th><th>Nivel</th><th>Silla</th><th>Mano</th><th>Fuerza en el apoyo</th><th>Reps D/I</th></tr>'+A.map(function(p){var d=p.det,n=NIV.filter(function(y){return y[0]===d.nivel_asistencia})[0];return '<tr><td class="nw">'+esc(fd(p.f))+'</td><td>'+esc(n?n[1]:'—')+'</td><td class="nw">'+(d.altura_silla_cm!=null?fmt(d.altura_silla_cm,0)+' cm':'—')+'</td><td>'+esc(d.mano||'—')+'</td><td class="nw">'+(d.fuerza_apoyo_kg!=null?fmt(d.fuerza_apoyo_kg)+' kg'+tag('medida','m'):'<span class="mu">sin medir</span>')+'</td><td class="nw">'+fmt(p.rd,0)+' / '+fmt(p.ri,0)+'</td></tr>'}).join('')+'</table></div><p class="mu">Los niveles son cualitativos: se muestra su cambio en el tiempo, sin convertirlos en porcentajes de descarga.</p>';
  var F=A.filter(function(p){return p.det.fuerza_apoyo_kg!=null}).map(function(p){return{f:p.f,v:p.det.fuerza_apoyo_kg}});if(F.length>1)h+='<div class="okf-c">'+chartSvg([{name:'Fuerza medida sobre el apoyo',pts:F}],'kg')+'</div>'});
 /* tabla */
 var rows=[];PP.forEach(function(x){x.P.forEach(function(p){rows.push(p)})});rows.sort(function(a,b){return a.f<b.f?1:a.f>b.f?-1:0});
 h+='<h3>Registros</h3><div class="okf-c wrap"><table><tr><th>Fecha</th><th>Ejercicio</th><th>Peso corp.</th><th>Carga efectiva</th><th>Externa</th><th>Reps</th><th>Series</th><th>Condiciones</th></tr>'+rows.slice(0,60).map(function(p){return '<tr><td class="nw">'+esc(fd(p.f))+'<br><span class="mu">'+(p.src==='eval'?'evaluación':'entrenamiento')+'</span></td><td>'+esc(p.ex.nombre)+'</td><td class="nw">'+fmt(p.bw)+'</td><td>'+cellEf(p)+'</td><td class="nw">'+(p.ext!=null?fmt(p.ext)+' kg':'—')+'</td><td class="nw">'+cellReps(p)+'</td><td>'+(p.ser||'—')+'</td><td class="mu">'+esc(detTxt(p))+(p.nota?'<br>'+esc(p.nota):'')+'</td></tr>'}).join('')+'</table></div>';
 return h}
/* ---------- pestaña MODALIDADES ---------- */
function allPts(){var o=[];st.cat.forEach(function(e){pts(e).forEach(function(p){o.push(p)})});return o}
function shareBy(P,from,to){var s={calistenia:0,musculacion:0,mixta:0},t=0;P.forEach(function(p){if(p.f>=from&&p.f<=to){var n=p.ser||1;s[p.ex.modalidad]+=n;t+=n}});return{s:s,t:t}}
function dom(sh){if(!sh.t)return null;var a=sh.s.calistenia,b=sh.s.musculacion;return a>b?'calistenia':b>a?'musculacion':'mixta'}
function addDays(d,n){var t=new Date(d+'T00:00:00');t.setDate(t.getDate()+n);return t.toISOString().slice(0,10)}
function sugerencia(P){var out=null,months=[];for(var i=5;i>=0;i--){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);var a=d.toISOString().slice(0,8)+'01',e=new Date(d.getFullYear(),d.getMonth()+1,0).toISOString().slice(0,10);months.push({a:a,sh:shareBy(P,a,e)})}
 for(var k=1;k<months.length;k++){var p=months[k-1],q=months[k];if(p.sh.t>=6&&q.sh.t>=6){var d1=dom(p.sh),d2=dom(q.sh);if(d1&&d2&&d1!==d2&&d1!=='mixta'&&d2!=='mixta')out={de:d1,a:d2,mes:q.a}}}return out}
function val(p){var r=ref(p);return r!=null?{v:r,u:'kg'}:(p.reps!=null?{v:p.reps,u:'reps'}:null)}
function chg(a,b){var x=val(a),y=val(b);if(!x||!y||x.u!==y.u)return null;var d=x.v>0?(y.v-x.v)/x.v*100:null;return fmt(x.v)+' → '+fmt(y.v)+' '+x.u+(d!=null?' ('+(d>=0?'+':'')+fmt(d,0)+' %)':'')}
function vMod(){var c=ctx(),P=allPts(),h='<h3>Historial entre modalidades</h3><p class="mu">El progreso pertenece al alumno, no al método. Cambiar de modalidad no reinicia nada: todo queda en un mismo historial.</p>',hoy=today(),sh=shareBy(P,addDays(hoy,-30),hoy),dm=dom(sh);
 h+='<div class="okf-c"><b>Modalidad actual (últimos 30 días):</b> '+(dm?esc(MOD[dm])+' · '+fmt(sh.s.calistenia,0)+' series de calistenia y '+fmt(sh.s.musculacion,0)+' de musculación':'<span class="mu">sin registros recientes</span>')+'</div>';
 var sg=sugerencia(P);if(sg)h+='<div class="note warn"><b>Posible transición detectada:</b> el predominio pasó de '+esc(MOD[sg.de])+' a '+esc(MOD[sg.a])+' hacia '+esc(fd(sg.mes))+'. Es solo una sugerencia: confírmala registrándola abajo.</div>';
 h+='<h3>Transiciones registradas</h3>'+(st.trs.length?'<div class="okf-c wrap"><table><tr><th>Fecha</th><th>De</th><th>A</th><th>Nota</th></tr>'+st.trs.map(function(t){return '<tr><td class="nw">'+esc(fd(t.fecha))+'</td><td>'+esc(MOD[t.modalidad_anterior])+'</td><td>'+esc(MOD[t.modalidad_nueva])+'</td><td>'+esc(t.nota||'')+'</td></tr>'}).join('')+'</table></div>':'<p class="mu">Aún no hay transiciones registradas.</p>');
 if(c.coach)h+='<div class="okf-c"><b>Registrar transición</b><div class="g2"><div><label for="okf-tf">Fecha</label><input id="okf-tf" type="date" value="'+hoy+'"></div><div></div></div><div class="g2">'+sel('ta','Modalidad anterior',Object.keys(MOD).map(function(k){return[k,MOD[k]]}))+sel('tn','Modalidad nueva',Object.keys(MOD).map(function(k,i){return[k,MOD[k]]}))+'</div><label for="okf-tnota">Nota</label><input id="okf-tnota" maxlength="300"><div class="note" id="okf-terr" style="display:none"></div><button class="okf-btn s" data-a="tsave">Guardar transición</button><p class="mu">Se guarda sin posibilidad de editarla después, igual que las evaluaciones.</p></div>';
 var T=st.trs[st.trs.length-1];if(!T)return h+'<div class="note">Registra una transición para ver el análisis de progreso y transferencia.</div>';
 h+='<h3>Análisis tras la transición del '+esc(fd(T.fecha))+'</h3><p class="mu">'+esc(MOD[T.modalidad_anterior])+' → '+esc(MOD[T.modalidad_nueva])+'. Los indicadores se muestran por separado; no se resumen en una sola puntuación.</p>';
 var by=st.cat.map(function(e){return{e:e,P:pts(e)}}).filter(function(x){return x.P.length});
 function list(t,items,vacio){return '<h3>'+t+'</h3>'+(items.length?'<div class="okf-c">'+items.join('')+'</div>':'<p class="mu">'+vacio+'</p>')}
 var i1=[],i2=[],i4=[],i5=[],i6=[];
 by.forEach(function(x){var P_=x.P,a=P_[0],b=P_[P_.length-1],after=P_.filter(function(p){return p.f>=T.fecha}),before=P_.filter(function(p){return p.f<T.fecha});
  if(P_.length>=2){var cg=chg(a,b);if(cg)i1.push('<p><b>'+esc(x.e.nombre)+'</b> ('+esc(MOD[x.e.modalidad])+'): '+cg+' · '+P_.length+' registros</p>')}
  if(x.e.modalidad===T.modalidad_nueva&&after.length>=1){var cg2=after.length>1?chg(after[0],after[after.length-1]):null;i2.push('<p><b>'+esc(x.e.nombre)+'</b>: '+after.length+' registro'+(after.length>1?'s':'')+' desde la transición'+(cg2?' · '+cg2:' · primer registro '+fmt(val(after[0])&&val(after[0]).v)+' '+(val(after[0])?val(after[0]).u:''))+'</p>')}
  if(x.e.modalidad===T.modalidad_nueva&&!before.length&&after.length>=1&&after.length<3)i4.push('<p><b>'+esc(x.e.nombre)+'</b>: solo '+after.length+' registro'+(after.length>1?'s':'')+'. Un rendimiento menor al inicio puede deberse a técnica, estabilidad o coordinación nuevas; <b>no implica pérdida de fuerza</b>.</p>');
  if(P_.length>=3){var rv=P_.slice(0,-1).map(val).filter(Boolean),lv=val(b);if(rv.length&&lv){var mx=Math.max.apply(null,rv.filter(function(q){return q.u===lv.u}).map(function(q){return q.v}).concat([0]));if(mx>0&&lv.v<mx*0.9)i5.push('<p><b>'+esc(x.e.nombre)+'</b>: el último registro ('+fmt(lv.v)+' '+lv.u+') está '+fmt((1-lv.v/mx)*100,0)+' % bajo su mejor marca previa. Revisa técnica, fatiga y peso corporal antes de concluir una pérdida de rendimiento.</p>')}}
  var d1=P_[0].det||{},d2=b.det||{};if(P_.length>=2&&(d1.rango!==d2.rango||d1.tecnica!==d2.tecnica)&&(d1.rango||d2.rango||d1.tecnica||d2.tecnica))i6.push('<p><b>'+esc(x.e.nombre)+'</b>: rango '+esc(d1.rango||'—')+' → '+esc(d2.rango||'—')+' · técnica '+(d1.tecnica||'—')+' → '+(d2.tecnica||'—')+'</p>')});
 var i3=[];st.eqs.forEach(function(q){var A=byId(q.ejercicio_a),B=byId(q.ejercicio_b);if(!A||!B||A.modalidad===B.modalidad)return;var o=A.modalidad===T.modalidad_anterior&&B.modalidad===T.modalidad_nueva?[A,B]:(B.modalidad===T.modalidad_anterior&&A.modalidad===T.modalidad_nueva?[B,A]:null);if(!o)return;
  var PA=pts(o[0]).filter(function(p){return p.f<T.fecha}),PB=pts(o[1]).filter(function(p){return p.f>=T.fecha});if(!PA.length||!PB.length)return;var pa=PA[PA.length-1],pb=PB[0],ra=rel(pa),rb=rel(pb),txt;
  if(ra!=null&&rb!=null)txt='Fuerza relativa '+fmt(ra,2)+' → '+fmt(rb,2)+' × PC ('+esc(refK(pa))+' → '+esc(refK(pb))+'). Es un cambio cuantificable entre registros, no un porcentaje de transferencia.';
  else txt='Sin carga comparable en kg en uno de los dos ejercicios: no se calcula una cifra de transferencia. Solo se pueden comparar repeticiones y técnica.';
  var dbw=(pa.bw>0&&pb.bw>0)?(pb.bw-pa.bw)/pa.bw*100:null;
  i3.push('<p><b>'+esc(o[0].nombre)+'</b> ('+esc(fd(pa.f))+') → <b>'+esc(o[1].nombre)+'</b> ('+esc(fd(pb.f))+')<br>'+txt+(dbw!=null&&Math.abs(dbw)>=2?'<br>Peso corporal: '+fmt(pa.bw)+' → '+fmt(pb.bw)+' kg ('+(dbw>=0?'+':'')+fmt(dbw,1)+' %): influye en la fuerza relativa.':'')+(PB.length<3?'<br><span class="mu">Pocos registros ('+PB.length+') del ejercicio nuevo: puede ser adaptación inicial.</span>':'')+'</p>')});
 h+=list('1 · Progreso dentro de la misma modalidad',i1.slice(0,12),'Se necesitan al menos 2 registros de un ejercicio.');
 h+=list('2 · Progreso después del cambio de modalidad',i2.slice(0,12),'Todavía no hay registros en la modalidad nueva.');
 h+=list('3 · Transferencia entre ejercicios relacionados',i3,'No hay pares relacionados con datos antes y después de la transición. Sin datos comparables no se interpreta una transferencia.');
 h+=list('4 · Adaptación inicial a ejercicios nuevos',i4,'Ningún ejercicio nuevo en etapa inicial.');
 h+=list('5 · Posible pérdida de rendimiento',i5,'No se detectan descensos relevantes con datos suficientes.');
 h+=list('6 · Cambios técnicos o de rango de movimiento',i6,'Sin cambios técnicos registrados.');
 h+='<div class="note warn">Una mejora o descenso entre dos ejercicios distintos puede estar explicado por técnica, coordinación, estabilidad o rango, y no solo por fuerza. Una correlación entre ejercicios no demuestra transferencia causal.</div>';return h}
async function saveTrans(){var c=ctx();if(!c||st.busy)return;var f=g('tf'),a=g('ta'),n=g('tn'),er=$('#okf-terr');function bad(m){er.style.display='block';er.className='note warn';er.textContent=m}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(f))return bad('Indica una fecha válida.');if(a===n)return bad('La modalidad anterior y la nueva deben ser distintas.');
 st.busy=true;var r=await sb().from('ok_transiciones').insert({alumno_id:c.id,fecha:f,modalidad_anterior:a,modalidad_nueva:n,nota:g('tnota')||null});st.busy=false;if(r.error)return bad('No se pudo guardar: '+(r.error.message||'error'));await load();render()}
/* ---------- pestaña CATÁLOGO ---------- */
function slug(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,70)}
function exCard(e){var cf=coefFor(e.id,today());return '<div class="okf-c" data-a="cex" data-id="'+esc(e.id)+'" style="cursor:pointer"><b>'+esc(e.nombre)+'</b><br>'+tag(MOD[e.modalidad],'n')+tag(REC[e.recurso],'n')+tag(e.lateralidad,'n')+'<br><span class="mu">Coeficiente: '+esc(coefTxt(cf))+(cf?' · '+esc(cf.estado.replace('_',' ')):'')+'</span></div>'}
function vCat(){var c=ctx(),h='<h3>Catálogo de ejercicios</h3><p class="mu">Ordenados por patrón de movimiento. Un coeficiente se registra con su fuente y método; sin coeficiente, la carga efectiva queda «no disponible».</p>';
 var e=byId(st.cat_ex);if(e)return h+vDet(e,c);
 h+='<label for="okf-cp">Patrón</label><select id="okf-cp"><option value="">Todos</option>'+Object.keys(PAT).map(function(k){return '<option value="'+k+'"'+(st.cat_pat===k?' selected':'')+'>'+esc(PAT[k])+'</option>'}).join('')+'</select>';
 if(c.coach)h+='<button class="okf-btn s" data-a="cnew">'+(st.cat_new?'Cerrar formulario':'Agregar ejercicio')+'</button>'+(st.cat_new?vNew():'');
 var g='';ordenFlt().forEach(function(x){if(st.cat_pat&&x.patron!==st.cat_pat)return;if(x.patron!==g){g=x.patron;h+='<h3>'+esc(PAT[g]||g)+'</h3>'}h+=exCard(x)});return h}
function vNew(){return '<div class="okf-c"><label for="okf-nn">Nombre</label><input id="okf-nn" maxlength="80"><div class="g2">'+sel('np','Patrón',Object.keys(PAT).map(function(k){return[k,PAT[k]]}))+sel('nm','Modalidad',Object.keys(MOD).map(function(k){return[k,MOD[k]]}))+'</div><div class="g2">'+sel('nr','Recurso',Object.keys(REC).map(function(k){return[k,REC[k]]}))+sel('nl','Lateralidad',[['bilateral','Bilateral'],['unilateral','Unilateral']])+'</div><label for="okf-ng">Grupo muscular</label><input id="okf-ng" maxlength="60"><div class="note" id="okf-cerr" style="display:none"></div><button class="okf-btn" data-a="nsave">Guardar ejercicio</button></div>'}
function vDet(e,c){var cs=st.coefs.filter(function(x){return x.ejercicio_id===e.id}),rl=st.eqs.filter(function(q){return q.ejercicio_a===e.id||q.ejercicio_b===e.id}),h='<button class="okf-btn s" data-a="cback">← Volver al catálogo</button><div class="okf-c"><b>'+esc(e.nombre)+'</b><br>'+tag(MOD[e.modalidad],'n')+tag(REC[e.recurso],'n')+tag(e.lateralidad,'n')+'<br><span class="mu">'+esc(PAT[e.patron]||'')+' · '+esc(e.grupo||'')+'</span><br><span class="mu">En la biblioteca de la app: '+esc(e.nombre_app||'sin vincular')+'</span></div>';
 h+='<h3>Ejercicios relacionados</h3>'+(rl.length?'<div class="okf-c">'+rl.map(function(q){var o=byId(q.ejercicio_a===e.id?q.ejercicio_b:q.ejercicio_a);return o?'<p>'+esc(o.nombre)+' '+tag(REL[q.relacion]||q.relacion,'n')+(q.nota?'<br><span class="mu">'+esc(q.nota)+'</span>':'')+'</p>':''}).join('')+'</div>':'<p class="mu">Sin relaciones registradas.</p>');
 h+='<p class="mu">Relacionar no significa que sean biomecánicamente idénticos: indica que comparten patrón o capacidad.</p>';
 h+='<h3>Coeficientes de carga (fracción del peso corporal)</h3>'+(cs.length?'<div class="okf-c wrap"><table><tr><th>Desde</th><th>Valor</th><th>Estado</th><th>Fuente</th><th>Método</th><th>Condiciones</th></tr>'+cs.map(function(x){return '<tr><td class="nw">'+esc(fd(x.vigente_desde))+'</td><td class="nw">'+fmt(x.coef*100)+' %</td><td>'+esc(x.estado.replace('_',' '))+'</td><td>'+esc(x.fuente)+'</td><td>'+esc(x.metodo)+'</td><td>'+esc(x.condiciones)+'</td></tr>'}).join('')+'</table></div>':'<div class="note warn">Sin coeficiente registrado: la carga efectiva de este ejercicio aparece como «no disponible». No se usa ningún valor universal.</div>');
 if(!c.coach)return h;
 h+='<div class="okf-c"><b>Agregar coeficiente (nueva versión; las anteriores no se modifican)</b><div class="g2">'+fld('cc','Valor (% del peso corporal)',{ph:'64,4'})+sel('ce','Estado',[['por_verificar','Por verificar'],['literatura','De la literatura'],['medido','Medido por ti']])+'</div><label for="okf-cf">Fuente</label><input id="okf-cf" maxlength="300" placeholder="Autor/año, equipo o medición propia"><label for="okf-cm">Método</label><input id="okf-cm" maxlength="300" placeholder="Cómo se obtuvo"><label for="okf-co">Condiciones</label><input id="okf-co" maxlength="300" placeholder="Posición, apoyo, equipo, sujeto"><div class="g2"><div><label for="okf-cd">Vigente desde</label><input id="okf-cd" type="date" value="'+today()+'"></div><div></div></div><div class="note" id="okf-cerr" style="display:none"></div><button class="okf-btn" data-a="csave">Guardar coeficiente</button></div>';
 var libs=(window.LIB||[]).reduce(function(a,gr){return a.concat(gr[2].map(function(x){return x[0]}))},[]);
 h+='<div class="okf-c"><b>Vincular con un ejercicio de la biblioteca de la app</b><p class="mu">Permite leer los registros de entrenamiento de este ejercicio.</p><select id="okf-mp"><option value="">Sin vincular</option>'+libs.map(function(n){return '<option'+(e.nombre_app===n?' selected':'')+'>'+esc(n)+'</option>'}).join('')+'</select><button class="okf-btn s" data-a="msave">Guardar vínculo</button></div>';
 h+='<div class="okf-c"><b>Relacionar con otro ejercicio</b><label for="okf-rx">Ejercicio</label><select id="okf-rx">'+optsEx('',function(x){return x.id!==e.id})+'</select>'+sel('rr','Relación',Object.keys(REL).map(function(k){return[k,REL[k]]}))+'<div class="note" id="okf-rerr" style="display:none"></div><button class="okf-btn s" data-a="rsave">Guardar relación</button></div>';return h}
function cerr(m,id){var e=$('#okf-'+(id||'cerr'));if(e){e.style.display='block';e.className='note warn';e.textContent=m}return false}
async function dbw(p,msg,id){if(st.busy)return;st.busy=true;var r=await p;st.busy=false;if(r.error)return cerr((msg||'No se pudo guardar')+': '+(r.error.message||'error'),id);await load();render();return true}
async function saveCoef(){var e=byId(st.cat_ex);if(!e)return;var v=N(g('cc')),f=g('cf');if(!(v>=0&&v<=150))return cerr('El valor debe estar entre 0 y 150 %.');if(f.length<3)return cerr('Indica la fuente del coeficiente.');
 await dbw(sb().from('ok_coeficientes').insert({ejercicio_id:e.id,variante:'',coef:Math.round(v*10)/1000,estado:g('ce'),fuente:f,metodo:g('cm'),condiciones:g('co'),vigente_desde:g('cd')||today()}))}
async function saveNew(){var n=($('#okf-nn')||{}).value||'';n=n.trim();if(!n)return cerr('Indica el nombre del ejercicio.');
 var ok=await dbw(sb().from('ok_ejercicios').insert({clave:slug(n)+'_'+Date.now().toString(36).slice(-4),nombre:n,patron:g('np'),grupo:g('ng'),modalidad:g('nm'),recurso:g('nr'),lateralidad:g('nl')}));if(ok)st.cat_new=false}
async function saveRel(){var e=byId(st.cat_ex),x=g('rx');if(!e||!x)return cerr('Elige un ejercicio.','rerr');await dbw(sb().from('ok_equivalencias').insert({ejercicio_a:e.id,ejercicio_b:x,relacion:g('rr')}),'No se pudo relacionar (¿ya existe?)','rerr')}
async function saveMap(){var e=byId(st.cat_ex);if(!e)return;var v=($('#okf-mp')||{}).value||null;await dbw(sb().from('ok_ejercicios').update({nombre_app:v}).eq('id',e.id))}
/* ---------- pantalla y arranque ---------- */
var TABS=[['comp','Comparar'],['eval','Evaluar'],['hist','Historial'],['mod','Modalidades'],['cat','Catálogo']];
function build(){if($('#okf'))return;
 var o=document.createElement('div');o.id='okf';o.setAttribute('role','dialog');o.setAttribute('aria-label','Comparador de fuerza Old Kraft');
 o.innerHTML='<div class="okf-h"><b>Comparador de fuerza Old Kraft<small class="okf-sub"></small></b><button class="okf-x" data-a="close">Cerrar</button></div><div class="okf-t"></div><div class="okf-b"></div>';document.body.appendChild(o);
 o.addEventListener('click',onClick);o.addEventListener('change',onChange);o.addEventListener('input',onInput)}
function render(keep){var o=$('#okf');if(!o)return;var c=ctx(),b=$('.okf-b',o),y=b.scrollTop;$('.okf-sub',o).textContent=c?c.name:'';
 if(c&&!c.coach&&st.tab==='eval')st.tab='comp';
 $('.okf-t',o).innerHTML=TABS.filter(function(t){return !c||c.coach||t[0]!=='eval'}).map(function(t){return '<button data-a="tab" data-t="'+t[0]+'"'+(st.tab===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('');
 if(st.loading)b.innerHTML='<p class="mu">Cargando…</p>';else if(!c)b.innerHTML='<div class="note warn">Abre un alumno para usar el comparador.</div>';else if(st.err)b.innerHTML='<div class="note warn">'+esc(st.err)+'</div><p class="mu">Si es la primera vez, comprueba la conexión e intenta de nuevo.</p>';
 else b.innerHTML=({comp:vComp,eval:vEval,hist:vHist,mod:vMod,cat:vCat}[st.tab])();
 b.scrollTop=keep?y:0}
async function open(){build();var o=$('#okf');o.classList.add('on');var f=$('#okf-fab');if(f)f.classList.remove('on');st.loading=true;render();await load();st.loading=false;render()}
function close(){var o=$('#okf');if(o)o.classList.remove('on');sync()}
function onClick(ev){var t=ev.target.closest('[data-a]');if(!t)return;var a=t.getAttribute('data-a'),id=t.getAttribute('data-id');
 if(a==='close')return close();
 if(a==='tab'){st.tab=t.getAttribute('data-t');st.msg=a==='tab'&&st.tab!=='eval'?'':st.msg;return render()}
 if(a==='pre'||a==='hpre'){var L=PRESETS[+t.getAttribute('data-i')][1].map(byClave).filter(Boolean).map(function(e){return e.id});if(a==='pre')st.sel=L;else st.hsel=L;return render()}
 if(a==='rm'){st.sel=st.sel.filter(function(x){return x!==id});return render(1)}
 if(a==='hrm'){st.hsel=st.hsel.filter(function(x){return x!==id});return render(1)}
 if(a==='met'){st.hmet=t.getAttribute('data-m');return render(1)}
 if(a==='save')return saveEval();if(a==='tsave')return saveTrans();
 if(a==='cex'){st.cat_ex=id;return render()}if(a==='cback'){st.cat_ex='';return render()}if(a==='cnew'){st.cat_new=!st.cat_new;return render(1)}
 if(a==='csave')return saveCoef();if(a==='nsave')return saveNew();if(a==='rsave')return saveRel();if(a==='msave')return saveMap()}
function onChange(ev){var id=ev.target.id;
 if(id==='okf-add'&&ev.target.value){if(st.sel.indexOf(ev.target.value)<0)st.sel.push(ev.target.value);return render(1)}
 if(id==='okf-hadd'&&ev.target.value){if(st.hsel.indexOf(ev.target.value)<0)st.hsel.push(ev.target.value);return render(1)}
 if(id==='okf-hp'){st.pat=ev.target.value;return render(1)}if(id==='okf-hm'){st.mod=ev.target.value;return render(1)}if(id==='okf-cp'){st.cat_pat=ev.target.value;return render(1)}
 if(id==='okf-ex'){st.evEx=ev.target.value;st.msg='';var mm=$('#okf-msg');if(mm)mm.remove();var ex=byId(st.evEx),f=$('#okf-form');if(f)f.innerHTML=ex?formEval(ex):'<p class="mu">Elige un ejercicio para ver los campos que corresponden.</p>';return}
 if(id==='okf-cfg'){var u=ev.target.value==='una';$('#okf-wd').style.display=u?'none':'';$('#okf-ws').style.display=u?'':'none';return onInput(ev)}}
function onInput(ev){var id=ev.target.id;if(id==='okf-md'||id==='okf-mi'||id==='okf-ps'||id==='okf-cfg'){var t=$('#okf-tot');if(!t)return;var u=g('cfg')==='una',v=u?N(g('ps')):((N(g('md'))||0)+(N(g('mi'))||0));t.textContent='Carga externa total: '+(v>0?fmt(v)+' kg':'—')}}
function sync(){var f=$('#okf-fab'),o=$('#okf'),on=!!ctx()&&!(o&&o.classList.contains('on'));if(f)f.classList.toggle('on',on);try{prefetch()}catch(e){}}
function boot(){var f=document.createElement('button');f.id='okf-fab';f.type='button';f.textContent='Fuerza';f.setAttribute('aria-label','Abrir el comparador de fuerza Old Kraft');f.addEventListener('click',open);document.body.appendChild(f);
 var l=document.createElement('link');l.rel='stylesheet';l.href='ok-fuerza.css';document.head.appendChild(l);setInterval(sync,1500);sync();try{var sc=document.createElement('script');sc.src='ok-fuerza-pdf.js';sc.async=true;sc.onerror=function(){};document.head.appendChild(sc)}catch(e){}}
/* ---------- acceso de solo lectura para el PDF (ok-fuerza-pdf.js) ---------- */
function warm(){var c=ctx();return !!(c&&st.ok&&st.aid===c.id&&st.ts&&Date.now()-st.ts<600000)}
var _ens=null;
function ensure(){if(warm())return Promise.resolve(true);if(_ens)return _ens;_ens=load().then(function(){_ens=null;return warm()},function(){_ens=null;return false});return _ens}
var _pf=0;
function prefetch(){var c=ctx();if(!c||!sb()||warm()||Date.now()-_pf<20000)return;if(!document.querySelector('[data-pdf],[data-pdfcur]'))return;_pf=Date.now();ensure()}
window.okFuerza={open:open,close:close,state:st,ctx:ctx,render:render,
 api:{ensure:ensure,warm:warm,st:st,pts:pts,ref:ref,refK:refK,rel:rel,rm1:rm1,record:record,coefFor:coefFor,byId:byId,byClave:byClave,PRESETS:PRESETS,NIV:NIV,PAT:PAT,MOD:MOD,REC:REC,
  coefById:function(id){return st.coefs.filter(function(x){return x.id===id})[0]||null},
  modalidad:function(hasta){var sh=shareBy(allPts(),addDays(hasta,-30),hasta);return{dom:dom(sh),sh:sh}}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
