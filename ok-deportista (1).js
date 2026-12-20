/* OLD KRAFT · Módulo DEPORTISTA · núcleo (catálogo de pruebas, cálculos y almacenamiento local)
   Independiente del INDEX: no toca Supabase, tablas, RLS ni autenticación.
   Los datos se guardan SOLO en este dispositivo (localStorage), separados por coach, alumno y deporte. */
(function(root){
'use strict';
var D=root.OKDEP=root.OKDEP||{};
var ISO=/^\d{4}-\d{2}-\d{2}$/;
function p2(n){return(n<10?'0':'')+n}
function today(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function isNum(x){return typeof x==='number'&&isFinite(x)}
function rnd(x,n){var f=Math.pow(10,n);return Math.round(x*f)/f}
function fmt(v){return isNum(v)?String(rnd(v,2)).replace('.',','):''}
function clone(o){return JSON.parse(JSON.stringify(o))}

/* ---------- Unidades y capacidades ---------- */
var UNITS={s:'s',m:'m',cm:'cm',kg:'kg',rep:'rep',pct:'%',W:'W',pts:'pts (escala 1-10)',mps:'m/s',gpm:'golpes/min'};
var CAPS={fuerza:'Fuerza',potencia:'Potencia',velocidad:'Velocidad',aceleracion:'Aceleración',resistencia:'Resistencia',agilidad:'Agilidad',coordinacion:'Coordinación',movilidad:'Movilidad',habilidad:'Habilidades específicas'};
var CAP_ORDER=['fuerza','potencia','velocidad','aceleracion','resistencia','agilidad','coordinacion','movilidad','habilidad'];
var FASES=['Adaptación','Desarrollo de capacidades','Carga','Carga pesada','Choque','Descarga'];
var FASES_NINO=['Adaptación','Desarrollo de capacidades','Carga','Descarga'];
var CICLOS=['Microciclo','Mesociclo','Macrociclo'];
var PLAN_CAPS=['Fuerza','Potencia','Velocidad','Aceleración','Resistencia','Agilidad','Coordinación','Movilidad','Específica del deporte'];
var LP=['Derecha','Izquierda'];

/* T(id, nombre, capacidad, unidad, sentido de mejora, mínimo plausible, máximo plausible, opciones)
   dir 'menor' = mejora si baja (tiempos). dir 'mayor' = mejora si sube (alturas, repeticiones, distancias).
   Opciones: g 'hab' = habilidad específica · l = lados · dev = requiere dispositivo válido · mx = prueba máxima (no para niños) */
function T(id,n,cap,u,dir,min,max,o){o=o||{};return{id:id,nombre:n,cap:cap,u:u,dir:dir,min:min,max:max,grupo:o.g||'fis',lado:o.l||null,dev:!!o.dev,maxT:!!o.mx,nota:o.nota||''}}
function H(id,n,u,dir,min,max,o){o=o||{};o.g='hab';return T(id,n,'habilidad',u,dir,min,max,o)}
function F(k,l,t,o){o=o||{};return{k:k,l:l,t:t||'text',opts:o.opts||null,u:o.u||'',min:o.min,max:o.max,esp:!!o.esp}}
function common(extra){return[F('nombre','Nombre','text'),F('edad','Edad','num',{u:'años',min:4,max:80}),F('categoria','Categoría','text'),F('nivel','Nivel deportivo','sel',{opts:['Iniciación','Intermedio','Avanzado']})].concat(extra)}

var SPORTS={
futbol:{nombre:'Fútbol',emoji:'⚽',
 perfil:common([F('estatura','Estatura','num',{u:'cm',min:80,max:230}),F('peso','Peso','num',{u:'kg',min:15,max:200}),F('posicion','Posición','sel',{opts:['Arquero','Defensa','Lateral','Mediocampista','Extremo','Delantero'],esp:1}),F('pierna','Pierna dominante','sel',{opts:['Derecha','Izquierda','Ambas'],esp:1}),F('experiencia','Experiencia deportiva','text')]),
 tests:[
 T('v5','Velocidad 5 m','velocidad','s','menor',0.5,5),T('v10','Velocidad 10 m','velocidad','s','menor',1,8),T('v20','Velocidad 20 m','velocidad','s','menor',2,10),T('v30','Velocidad 30 m','velocidad','s','menor',3,12),
 T('acel','Aceleración (tiempo del tramo de aceleración)','aceleracion','s','menor',0.5,8,{nota:'Indica el tramo en Protocolo.'}),
 T('vmax','Velocidad máxima','velocidad','mps','mayor',2,14),
 T('cdir','Cambios de dirección (sin balón)','agilidad','s','menor',2,30),
 T('t505','Test 505','agilidad','s','menor',1.5,8,{l:LP}),
 T('sv','Salto vertical','potencia','cm','mayor',5,100),T('sh','Salto horizontal','potencia','cm','mayor',50,400),T('su','Salto unilateral','potencia','cm','mayor',5,100,{l:LP}),
 T('ftI','Fuerza del tren inferior','fuerza','kg','mayor',1,600,{mx:1,nota:'Carga de la prueba; indica el ejercicio en Protocolo.'}),
 T('eq','Equilibrio unipodal','coordinacion','s','mayor',1,300,{l:LP}),
 T('mov','Movilidad (sit and reach)','movilidad','cm','mayor',-50,70),
 T('aer','Resistencia aeróbica (distancia recorrida)','resistencia','m','mayor',100,6000),
 T('rsa','Capacidad de repetir esfuerzos (decremento en sprints repetidos)','resistencia','pct','menor',0,100),
 H('cond','Conducción de balón','s','menor',2,60),H('reg','Regate entre conos','s','menor',2,60),H('cdirb','Cambios de dirección con balón','s','menor',2,40),
 H('pase','Precisión de pases (aciertos)','rep','mayor',0,200,{nota:'Indica los intentos en Protocolo.'}),H('ctrl','Control orientado (aciertos)','rep','mayor',0,200),H('coob','Coordinación con balón (toques en tiempo fijo)','rep','mayor',0,300)],
 pares:[{id:'bal',n:'Rendimiento con y sin balón (cambio de dirección)',a:'cdir',b:'cdirb',k:'dif',ua:'sin balón',ub:'con balón'}],
 analisis:['acel','v10','v20','vmax','cdir','t505','cdirb','sv','sh','su','cond','reg','coob'],
 analisisTxt:'Aceleración, velocidad, cambios de dirección, salto, conducción y coordinación con balón'},
basquet:{nombre:'Básquetbol',emoji:'🏀',
 perfil:common([F('estatura','Estatura','num',{u:'cm',min:80,max:240}),F('peso','Peso','num',{u:'kg',min:15,max:200}),F('envergadura','Envergadura','num',{u:'cm',min:80,max:260,esp:1}),F('posicion','Posición','sel',{opts:['Base','Escolta','Alero','Ala-pívot','Pívot'],esp:1}),F('mano','Mano dominante','sel',{opts:['Derecha','Izquierda','Ambidiestra'],esp:1}),F('experiencia','Experiencia deportiva','text')]),
 tests:[
 T('v5','Velocidad 5 m','velocidad','s','menor',0.5,5),T('v10','Velocidad 10 m','velocidad','s','menor',1,8),T('v20','Velocidad 20 m','velocidad','s','menor',2,10),
 T('acel','Aceleración (tiempo del tramo de aceleración)','aceleracion','s','menor',0.5,8,{nota:'Indica el tramo en Protocolo.'}),
 T('cmj','Salto vertical con contramovimiento','potencia','cm','mayor',5,120),T('sj','Salto sin contramovimiento','potencia','cm','mayor',5,120),T('sh','Salto horizontal','potencia','cm','mayor',50,400),T('su','Salto unilateral','potencia','cm','mayor',5,100,{l:LP}),
 T('srep','Capacidad de salto repetido (altura promedio)','potencia','cm','mayor',5,120,{nota:'Indica nº de saltos y pausa en Protocolo.'}),
 T('ftI','Fuerza del tren inferior','fuerza','kg','mayor',1,600,{mx:1}),T('ftS','Fuerza del tren superior','fuerza','kg','mayor',1,400,{mx:1}),
 T('aer','Resistencia (distancia recorrida)','resistencia','m','mayor',100,6000),
 T('agil','Agilidad','agilidad','s','menor',2,30),T('cdir','Cambios de dirección','agilidad','s','menor',2,30),
 T('eq','Equilibrio unipodal','coordinacion','s','mayor',1,300,{l:LP}),
 H('drib','Dribling (circuito)','s','menor',2,60),H('dribM','Dribling con ambas manos (circuito)','s','menor',2,60,{l:LP}),H('cmano','Cambios de mano (en tiempo fijo)','rep','mayor',0,200),
 H('defd','Desplazamientos defensivos','s','menor',2,60),H('reac','Velocidad de reacción','s','menor',0.1,3),H('coor','Coordinación','pts','mayor',1,10),
 H('fin','Finalizaciones (aciertos)','rep','mayor',0,200,{nota:'Indica los intentos en Protocolo.'}),H('lat','Desplazamientos laterales','s','menor',2,60)],
 pares:[{id:'cmsj',n:'Diferencia entre saltos (con y sin contramovimiento)',a:'sj',b:'cmj',k:'dif',ua:'sin contramovimiento',ub:'con contramovimiento'}],
 analisis:['cmj','sj','srep','agil','cdir','v5','v10','v20','defd','lat','coor'],
 analisisTxt:'Salto vertical, agilidad, velocidad, desplazamiento defensivo, coordinación y saltos repetidos'},
voleibol:{nombre:'Voleibol',emoji:'🏐',
 perfil:common([F('estatura','Estatura','num',{u:'cm',min:80,max:240}),F('peso','Peso','num',{u:'kg',min:15,max:200}),F('envergadura','Envergadura','num',{u:'cm',min:80,max:260,esp:1}),F('posicion','Posición','sel',{opts:['Armador','Central','Punta','Opuesto','Líbero'],esp:1}),F('mano','Mano dominante','sel',{opts:['Derecha','Izquierda','Ambidiestra'],esp:1}),F('experiencia','Experiencia deportiva','text')]),
 tests:[
 T('sv','Salto vertical','potencia','cm','mayor',5,120),T('sat','Salto de ataque','potencia','cm','mayor',5,130),T('sbl','Salto de bloqueo','potencia','cm','mayor',5,120),T('sap','Salto con carrera de aproximación','potencia','cm','mayor',5,130),
 T('srep','Salto repetido (altura promedio)','potencia','cm','mayor',5,120,{nota:'Indica nº de saltos y pausa en Protocolo.'}),
 T('v5','Velocidad 5 m','velocidad','s','menor',0.5,5),T('v10','Velocidad 10 m','velocidad','s','menor',1,8),
 T('acel','Aceleración (tiempo del tramo de aceleración)','aceleracion','s','menor',0.5,8,{nota:'Indica el tramo en Protocolo.'}),
 T('agil','Agilidad','agilidad','s','menor',2,30),T('lat','Desplazamiento lateral','agilidad','s','menor',2,30),
 T('ftI','Fuerza del tren inferior','fuerza','kg','mayor',1,600,{mx:1}),T('ftS','Fuerza del tren superior','fuerza','kg','mayor',1,400,{mx:1}),
 T('pot','Potencia (con dispositivo válido)','potencia','W','mayor',50,6000,{dev:1}),
 T('movH','Movilidad de hombros','movilidad','pts','mayor',1,10,{nota:'Escala 1-10 definida por el preparador; indica el criterio en Protocolo.'}),
 T('core','Estabilidad del core (plancha)','coordinacion','s','mayor',1,600),
 H('defd','Desplazamientos defensivos','s','menor',2,60),H('reac','Reacción ante estímulos','s','menor',0.1,3),H('ocul','Coordinación óculo-manual (en tiempo fijo)','rep','mayor',0,300),
 H('rec','Precisión de recepción (aciertos)','rep','mayor',0,200,{nota:'Indica los intentos en Protocolo.'}),H('blq','Desplazamiento para bloqueo','s','menor',0.5,30),
 H('apr','Aproximación de ataque','pts','mayor',1,10,{nota:'Escala 1-10 del preparador.'}),H('golp','Coordinación de salto y golpeo','pts','mayor',1,10,{nota:'Escala 1-10 del preparador.'})],
 pares:[{id:'atbl',n:'Diferencia entre salto de ataque y de bloqueo',a:'sbl',b:'sat',k:'dif',ua:'bloqueo',ub:'ataque'}],
 analisis:['sat','sbl','sv','sap','srep','pot','lat','v5','v10'],
 analisisTxt:'Salto de ataque, salto de bloqueo, potencia, velocidad de desplazamiento y saltos repetidos'},
boxeo:{nombre:'Boxeo',emoji:'🥊',
 perfil:common([F('catpeso','Categoría de peso','text',{esp:1}),F('peso','Peso actual','num',{u:'kg',min:15,max:200}),F('estatura','Estatura','num',{u:'cm',min:80,max:230}),F('envergadura','Envergadura','num',{u:'cm',min:80,max:260,esp:1}),F('guardia','Guardia','sel',{opts:['Diestra','Zurda'],esp:1}),F('experiencia','Experiencia deportiva','text')]),
 tests:[
 T('fmax','Fuerza máxima','fuerza','kg','mayor',1,600,{mx:1,nota:'Solo cuando corresponda; indica el ejercicio en Protocolo.'}),
 T('fexp','Fuerza explosiva (salto vertical)','potencia','cm','mayor',5,100),
 T('ptS','Potencia del tren superior (lanzamiento de balón medicinal)','potencia','m','mayor',1,30,{nota:'Indica el peso del balón en Protocolo.'}),
 T('ptI','Potencia del tren inferior (salto horizontal)','potencia','cm','mayor',50,400),
 T('pot','Potencia de golpeo (con dispositivo válido)','potencia','W','mayor',50,6000,{dev:1}),
 T('rtm','Tiempo de reacción','velocidad','s','menor',0.1,2),T('vrea','Velocidad de reacción (aciertos a estímulos)','velocidad','rep','mayor',0,100),
 T('desp','Velocidad de desplazamiento','velocidad','s','menor',0.5,20),T('agil','Agilidad','agilidad','s','menor',2,30),
 T('aer','Resistencia aeróbica (distancia recorrida)','resistencia','m','mayor',100,6000),T('ana','Resistencia anaeróbica (distancia en tiempo fijo)','resistencia','m','mayor',10,800),
 T('rsa','Capacidad de repetir esfuerzos (decremento)','resistencia','pct','menor',0,100),
 T('rmus','Resistencia muscular (repeticiones máximas)','resistencia','rep','mayor',0,300,{mx:1}),
 T('core','Estabilidad del core (plancha)','coordinacion','s','mayor',1,600),
 H('vgol','Velocidad de golpes (golpes en tiempo fijo)','rep','mayor',0,200),H('fgol','Frecuencia de golpes','gpm','mayor',0,600),
 H('golI','Golpes en el primer intervalo','rep','mayor',0,600),H('golF','Golpes en el último intervalo','rep','mayor',0,600),
 H('comb','Combinaciones (correctas)','rep','mayor',0,200),H('coor','Coordinación','pts','mayor',1,10,{nota:'Escala 1-10 del preparador.'}),
 H('despl','Desplazamientos (circuito)','s','menor',2,60),H('jpie','Juego de piernas','pts','mayor',1,10,{nota:'Escala 1-10 del preparador.'}),
 H('esq','Esquivas (aciertos)','rep','mayor',0,200),H('rvis','Reacción ante estímulo visual','s','menor',0.1,3),H('raud','Reacción ante estímulo auditivo','s','menor',0.1,3),
 H('prec','Precisión de golpeo','pct','mayor',0,100)],
 pares:[{id:'mant',n:'Capacidad de mantener el rendimiento (golpes último / primer intervalo)',a:'golI',b:'golF',k:'ret',ua:'primer intervalo',ub:'último intervalo'}],
 analisis:['rtm','vrea','rvis','raud','fgol','vgol','despl','desp','aer','ana','coor','pot'],
 analisisTxt:'Velocidad de reacción, frecuencia de golpes, desplazamientos, resistencia, coordinación y potencia (solo con medición válida)'}
};
var SPORT_ORDER=['futbol','basquet','voleibol','boxeo'];
function testOf(sp,id){var a=SPORTS[sp].tests;for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function unitLabel(t){return UNITS[t.u]||t.u}
/* Una prueba con lados genera dos "claves" de resultado (id|0, id|1). */
function keysOf(t){return t.lado?[{k:t.id+'|0',l:t.lado[0]},{k:t.id+'|1',l:t.lado[1]}]:[{k:t.id,l:''}]}

/* ---------- Edad y nivel ---------- */
function ageBand(e){e=+e;if(!isFinite(e)||e<=0)return null;return e<12?'nino':e<18?'adolescente':'adulto'}
function bandName(b){return b==='nino'?'Niño/a (menor de 12 años)':b==='adolescente'?'Adolescente (12 a 17 años)':b==='adulto'?'Adulto':'Edad no indicada'}
function visibleTests(sp,band){return SPORTS[sp].tests.filter(function(t){return !(band==='nino'&&t.maxT)})}
function fasesFor(band){return band==='nino'?FASES_NINO:FASES}

/* ---------- Validación de un valor ---------- */
function parseVal(t,s){s=String(s==null?'':s).trim().replace(',','.');
 if(s==='')return{empty:true};
 if(!/^-?\d+(\.\d+)?$/.test(s))return{err:'«'+t.nombre+'»: escribe solo un número.'};
 var v=+s;if(v<t.min||v>t.max)return{err:'«'+t.nombre+'»: el valor debe estar entre '+t.min+' y '+t.max+' '+unitLabel(t)+'.'};
 return{v:v}}

/* ---------- Comparación válida de dos valores ---------- */
/* a = valor anterior, b = valor nuevo. Devuelve estado (mejora/retroceso/igual), diferencia absoluta con signo real
   y porcentaje siempre >= 0 (la dirección la da "estado"). Si el valor base es <= 0 no se calcula porcentaje. */
function cmp(t,a,b,pa,pb){
 if(!isNum(a)||!isNum(b))return{ok:false};
 var na=String(pa||'').trim().toLowerCase(),nb=String(pb||'').trim().toLowerCase();
 var warn=na!==nb?'Protocolos distintos: comparar con cautela.':'';
 var abs=rnd(b-a,2),mej=t.dir==='menor'?a-b:b-a,eps=1e-9;
 var estado=mej>eps?'mejora':mej<-eps?'retroceso':'igual';
 var pct=a>0?rnd(Math.abs(mej)/a*100,1):null;
 if(estado==='igual')pct=0;
 return{ok:true,abs:abs,estado:estado,pct:pct,warn:warn}}
function estadoTxt(c){if(!c||!c.ok)return'';if(c.estado==='igual')return'Sin cambio';var p=c.pct==null?'':' '+fmt(c.pct)+'%';return(c.estado==='mejora'?'Mejora':'Retroceso')+p}

/* ---------- Evaluaciones ---------- */
function sortEvals(a){return a.slice().sort(function(x,y){return x.fecha<y.fecha?-1:x.fecha>y.fecha?1:(x.creado||0)-(y.creado||0)})}
function proto(ev,t){return(ev.m&&ev.m[t.id]&&ev.m[t.id].p)||''}
function obsOf(ev,t){return(ev.m&&ev.m[t.id]&&ev.m[t.id].o)||''}
function series(sp,evals,t,key){return sortEvals(evals).filter(function(e){return isNum(e.r[key])}).map(function(e){return{f:e.fecha,v:e.r[key],p:proto(e,t),id:e.id}})}
function pairRows(sp,e0,e1){var rows=[];SPORTS[sp].tests.forEach(function(t){keysOf(t).forEach(function(k){var a=e0.r[k.k],b=e1.r[k.k];if(isNum(a)&&isNum(b))rows.push({t:t,k:k.k,label:t.nombre+(k.l?' ('+k.l+')':''),a:a,b:b,c:cmp(t,a,b,proto(e0,t),proto(e1,t))})})});return rows}
/* Diferencia entre lados (pierna/mano). Porcentaje relativo al valor mayor. */
function asim(t,ev){if(!t.lado)return null;var a=ev.r[t.id+'|0'],b=ev.r[t.id+'|1'];if(!isNum(a)||!isNum(b)||a<=0||b<=0)return null;
 var diff=rnd(Math.abs(a-b),2),pct=rnd(Math.abs(a-b)/Math.max(a,b)*100,1);
 var mejor=a===b?null:(t.dir==='menor'?(a<b?0:1):(a>b?0:1));return{a:a,b:b,diff:diff,pct:pct,mejor:mejor===null?null:t.lado[mejor]}}
/* Indicadores entre dos pruebas de la misma evaluación (neutros: no se califican como mejora/retroceso). */
function parVal(sp,pr,ev){var ta=testOf(sp,pr.a),tb=testOf(sp,pr.b),a=ev.r[pr.a],b=ev.r[pr.b];
 if(!isNum(a)||!isNum(b)||a<=0)return null;
 var warn=String(proto(ev,ta)).trim().toLowerCase()!==String(proto(ev,tb)).trim().toLowerCase()?'Las dos pruebas tienen protocolos distintos: interpretar con cautela.':'';
 if(pr.k==='ret')return{a:a,b:b,pct:rnd(b/a*100,1),tipo:'ret',warn:warn,u:unitLabel(ta)};
 return{a:a,b:b,diff:rnd(b-a,2),pct:rnd((b-a)/a*100,1),tipo:'dif',warn:warn,u:unitLabel(ta)}}

/* ---------- Capacidades presentes en una evaluación ---------- */
function capsOf(sp,ev){var o={};SPORTS[sp].tests.forEach(function(t){keysOf(t).forEach(function(k){if(isNum(ev.r[k.k])){(o[t.cap]=o[t.cap]||[]).push({t:t,k:k.k,label:t.nombre+(k.l?' ('+k.l+')':''),v:ev.r[k.k]})}})});return o}

/* ---------- Carga de entrenamiento ---------- */
function vol(series_,reps,carga){series_=+series_;reps=+reps;carga=+carga;if(!(series_>0)||!(reps>0))return null;
 return carga>0?{v:rnd(series_*reps*carga,1),u:'kg'}:{v:series_*reps,u:'rep'}}

/* ---------- Almacenamiento local (por coach · alumno · deporte) ---------- */
var mem={};
var store={get:function(k){try{var v=root.localStorage.getItem(k);return v}catch(e){return mem.hasOwnProperty(k)?mem[k]:null}},
 set:function(k,v){try{root.localStorage.setItem(k,v);return true}catch(e){if(e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014))return false;mem[k]=v;return true}}};
function ctx(){var coach=(root.CUID)||'local',al=null,nombre='';
 try{if(root.MODE==='coach'&&root.U&&root.U.sel&&!root.U.prev)al=root.U.sel;else if(root.MODE==='local')al='local';
  nombre=(root.S&&root.S.name)||''}catch(e){}
 return{coach:coach,alumno:al,nombre:nombre}}
function key(c){return'okdep-v1|'+c.coach+'|'+c.alumno}
function emptySport(){return{perfil:{},evals:[],plan:[],reg:[],obj:{},concl:'',informes:[],trash:[]}}
function sport(data,id){if(!SPORTS[id])throw new Error('Deporte desconocido');var s=data.sports[id];if(!s)s=data.sports[id]=emptySport();
 ['evals','plan','reg','informes','trash'].forEach(function(k){if(!Array.isArray(s[k]))s[k]=[]});if(!s.perfil||typeof s.perfil!=='object')s.perfil={};if(!s.obj||typeof s.obj!=='object')s.obj={};if(typeof s.concl!=='string')s.concl='';return s}
function load(c){if(!c||!c.alumno)return null;var raw=store.get(key(c)),d=null;
 try{d=raw?JSON.parse(raw):null}catch(e){d=null}
 if(!d||typeof d!=='object'||d.alumno&&d.alumno!==c.alumno)d={v:1,alumno:c.alumno,sports:{}};
 d.alumno=c.alumno;if(!d.sports||typeof d.sports!=='object')d.sports={};if(c.nombre)d.nombre=c.nombre;return d}
function save(c,d){if(!c||!c.alumno||!d||d.alumno!==c.alumno)return false;return store.set(key(c),JSON.stringify(d))}
function getPrep(c){return store.get('okdep-v1-prep|'+c.coach)||''}
function setPrep(c,v){return store.set('okdep-v1-prep|'+c.coach,String(v||'').slice(0,80))}

/* ---------- Respaldo: exportar / importar (sin sobrescribir; solo agrega lo que falta) ---------- */
function exportData(c,d){return JSON.stringify({app:'old-kraft-deportista',v:1,exportado:new Date().toISOString(),alumno:c.alumno,nombre:c.nombre||d.nombre||'',data:d})}
function mergeImport(c,cur,txt){var o;try{o=JSON.parse(txt)}catch(e){return{err:'El archivo no es un respaldo válido.'}}
 if(!o||o.app!=='old-kraft-deportista'||!o.data||typeof o.data.sports!=='object')return{err:'El archivo no es un respaldo de DEPORTISTA.'};
 if(o.alumno!==c.alumno)return{err:'Este respaldo pertenece a otro alumno. No se importó para no mezclar información.'};
 var add=0;
 Object.keys(o.data.sports).forEach(function(id){if(!SPORTS[id])return;var src=o.data.sports[id]||{},dst=sport(cur,id);
  ['evals','plan','reg','informes','trash'].forEach(function(k){var have={};dst[k].forEach(function(x){have[x.id]=1});(Array.isArray(src[k])?src[k]:[]).forEach(function(x){if(x&&x.id&&!have[x.id]){dst[k].push(x);add++}})});
  Object.keys(src.perfil||{}).forEach(function(k){if(dst.perfil[k]===undefined){dst.perfil[k]=src.perfil[k]}});
  Object.keys(src.obj||{}).forEach(function(k){if(dst.obj[k]===undefined){dst.obj[k]=src.obj[k]}});
  if(!dst.concl&&src.concl)dst.concl=String(src.concl)});
 return{ok:true,add:add}}

D.SPORTS=SPORTS;D.SPORT_ORDER=SPORT_ORDER;D.CAPS=CAPS;D.CAP_ORDER=CAP_ORDER;D.UNITS=UNITS;D.FASES=FASES;D.CICLOS=CICLOS;D.PLAN_CAPS=PLAN_CAPS;
D.testOf=testOf;D.unitLabel=unitLabel;D.keysOf=keysOf;D.ageBand=ageBand;D.bandName=bandName;D.visibleTests=visibleTests;D.fasesFor=fasesFor;
D.parseVal=parseVal;D.cmp=cmp;D.estadoTxt=estadoTxt;D.sortEvals=sortEvals;D.proto=proto;D.obsOf=obsOf;D.series=series;D.pairRows=pairRows;D.asim=asim;D.parVal=parVal;D.capsOf=capsOf;D.vol=vol;
D.ctx=ctx;D.load=load;D.save=save;D.sport=sport;D.getPrep=getPrep;D.setPrep=setPrep;D.exportData=exportData;D.mergeImport=mergeImport;
D.util={today:today,uid:uid,isNum:isNum,rnd:rnd,fmt:fmt,clone:clone,ISO:ISO};
D._store=store;
})(typeof window!=='undefined'?window:globalThis);
