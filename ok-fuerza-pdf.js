/* Old Kraft · «Comparación de fuerza» dentro del PDF del alumno (módulo independiente)
   Se carga desde ok-fuerza.js. No modifica index.html ni ninguna tabla. Usa los datos que ya lee el comparador
   (solo lectura) y se engancha al gancho okLogrosPdf que ya existe al final de los informes.
   Reglas: sin coeficientes inventados; cada valor se rotula como MEDIDA, ESTIMADA, POR VERIFICAR o NO DISPONIBLE;
   si algo falla, el PDF actual sale igual que antes. */
(function(){
'use strict';
if(window.__okFuerzaPdf)return;window.__okFuerzaPdf=1;
var MOSTRAR_PAGINA_SIN_DATOS=true; /* false = omitir la sección cuando el alumno no tiene datos */
var ORG='#ff8a1f',INK='#f2f4ef',MU='#9aa1ad',LN='#2a2f38',BG='#141820',BGP='#0b0d10',HD='#1a1f27',COLS=['#ff8a1f','#3bb4ff','#4fe0b0','#ff7ab6'];
var TAGC={medida:'#4fe0b0',estimada:'#3bb4ff',porver:'#f2c94c',nd:'#9aa1ad'},TAGT={medida:'Medida',estimada:'Estimada',porver:'Por verificar',nd:'No disponible'};
function api(){return window.okFuerza&&window.okFuerza.api}
/* ---------- utilidades (el PDF solo admite el juego de caracteres WinAnsi) ---------- */
function asc(s){return String(s==null?'':s).replace(/→/g,' a ').replace(/≈/g,'aprox. ').replace(/≤/g,'hasta ').replace(/≥/g,'desde ').replace(/[✕✓]/g,'').replace(/[^\u0000-\u00ff\u2013\u2014\u2022\u2026\u2018\u2019\u201c\u201d\u20ac]/g,'?')}
function nf(v,d){if(v==null||isNaN(v))return '—';d=d==null?1:d;var k=Math.pow(10,d),s=String(Math.round(v*k)/k).split('.');s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');return s.join(',')}
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function df(d){if(!d)return '—';var p=String(d).slice(0,10).split('-');return p.length<3?String(d):(+p[2])+' '+MES[+p[1]-1]+' '+p[0]}
function dep(){return typeof esDep==='function'?esDep():true}
function tr(t){return dep()?String(t):(typeof fr==='function'?fr(String(t)):String(t))}
function tw(t,z,b){return PDFX.tw(tr(asc(t)),z,b?1:0)}
function wrap(t,w,z,b){var out=[],cur='';String(t).split(/\s+/).forEach(function(wd){var q=cur?cur+' '+wd:wd;if(tw(q,z,b)<=w||!cur)cur=q;else{out.push(cur);cur=wd}});if(cur)out.push(cur);return out}
function clip(t,w,z,b){t=String(t);if(tw(t,z,b)<=w)return t;while(t.length>1&&tw(t+'…',z,b)>w)t=t.slice(0,-1);return t+'…'}
/* ---------- clasificación de cada valor ---------- */
function clean(p){var q=Object.assign({},p);if(q.src==='reg'){q.ef=null;q.orig=null}return q} /* la carga efectiva de registros antiguos no se usa */
function etiq(p){var A=api();if(p.ef==null)return 'nd';if(p.orig==='medido')return 'medida';var cf=p.cid?A.coefById(p.cid):null;return(!cf||cf.estado==='por_verificar')?'porver':'estimada'}
function refInfo(p){if(p.ef!=null)return{v:p.ef,k:'efectiva',t:etiq(p)};if(p.ext!=null)return{v:p.ext,k:'externa',t:'medida'};return null}
function relInfo(p){var r=refInfo(p);return(r&&p.bw>0)?{v:r.v/p.bw,t:r.t,k:r.k}:null}
function repsTxt(p){if(p.rd!=null||p.ri!=null)return 'D '+nf(p.rd,0)+' / I '+nf(p.ri,0);return p.reps!=null?nf(p.reps,0):(p.seg!=null?nf(p.seg,0)+' s':'—')}
function bestOf(P){var b=null;P.forEach(function(p){var r=refInfo(p);if(r&&(!b||r.v>b.v))b={v:r.v,k:r.k,t:r.t,f:p.f,bw:p.bw,las:p.las}});if(b)return b;
 P.forEach(function(p){if(p.reps!=null&&(!b||p.reps>b.v))b={v:p.reps,k:'reps',t:'medida',f:p.f,bw:p.bw,las:p.las}});return b}
function condTxt(d){var A=api(),o=[];d=d||{};if(d.config)o.push(d.config);if(d.derecha!=null)o.push('mancuerna D '+nf(d.derecha)+' kg / I '+nf(d.izquierda)+' kg');if(d.mancuerna!=null)o.push('mancuerna '+nf(d.mancuerna)+' kg');
 if(d.altura_silla_cm!=null)o.push('silla '+nf(d.altura_silla_cm,0)+' cm');if(d.nivel_asistencia){var n=A.NIV.filter(function(x){return x[0]===d.nivel_asistencia})[0];o.push(n?n[1]:d.nivel_asistencia)}
 if(d.mano&&d.mano!=='ninguna')o.push('mano '+d.mano);if(d.fuerza_apoyo_kg!=null)o.push('fuerza en el apoyo '+nf(d.fuerza_apoyo_kg)+' kg (medida)');if(d.profundidad)o.push(d.profundidad);if(d.inclinacion_torso!=null)o.push('torso '+d.inclinacion_torso+' grados');
 if(d.tipo_apoyo)o.push(d.tipo_apoyo);if(d.posicion_torso)o.push(d.posicion_torso);if(d.rango)o.push('rango '+d.rango);if(d.tecnica)o.push('técnica '+d.tecnica+'/5');if(d.velocidad)o.push(d.velocidad);return o.join(', ')}
/* ---------- modelo: todo el contenido, sin dibujar ---------- */
function model(m){var A=api(),hasta=m.e,cat=A.st.cat,rows=[],evs=A.st.evs.filter(function(e){return e.fecha<=hasta}),M={nombre:m.name||(window.S&&S.name)||'Alumno',s:m.s,e:m.e};
 cat.forEach(function(ex){var P=A.pts(ex).filter(function(p){return p.f<=hasta}).map(clean);if(P.length)rows.push({ex:ex,P:P,L:P[P.length-1],n:P.length,rec:bestOf(P)})});
 rows.sort(function(a,b){return(A.PAT[a.ex.patron]||'').localeCompare(A.PAT[b.ex.patron]||'')||a.ex.nombre.localeCompare(b.ex.nombre)});
 M.rows=rows;M.nEval=evs.length;M.nReg=rows.reduce(function(a,r){return a+r.P.filter(function(p){return p.src==='reg'}).length},0);M.hasData=rows.length>0;
 /* datos del alumno */
 var bw=null,bd='';rows.forEach(function(r){r.P.forEach(function(p){if(p.bw>0&&p.f>=bd){bd=p.f;bw=p.bw}})});((window.S&&S.pesos)||[]).forEach(function(p){if(p.d<=hasta&&p.d>=bd&&+p.kg>0){bd=p.d;bw=+p.kg}});
 M.bw=bw;M.ultEval=evs.length?evs[evs.length-1].fecha:null;var md=A.modalidad(hasta);M.modalidad=md&&md.dom?A.MOD[md.dom]:null;
 /* comparaciones */
 M.comps=[];A.PRESETS.forEach(function(pr){var sel=[];pr[1].map(A.byClave).filter(Boolean).forEach(function(e){var r=rows.filter(function(x){return x.ex.id===e.id})[0];if(r)sel.push(r)});if(sel.length>=2)M.comps.push({t:pr[0],sel:sel,lim:limites(sel)})});M.comps=M.comps.slice(0,5);
 /* diferencias bilaterales */
 M.bil=rows.filter(function(r){return r.P.some(function(p){return p.rd!=null&&p.ri!=null})}).map(function(r){var B=r.P.filter(function(p){return p.rd!=null&&p.ri!=null}),L=B[B.length-1],dif=function(p){var mx=Math.max(p.rd,p.ri);return mx>0?Math.abs(p.rd-p.ri)/mx*100:0};
  return{r:r,L:L,dif:dif(L),dbil:B.length>1?dif(B[B.length-2]):null,n:B.length}});
 /* historial de evaluaciones */
 M.hist=evs.slice().sort(function(a,b){return a.fecha<b.fecha?1:a.fecha>b.fecha?-1:0}).slice(0,14).map(function(e){var ex=A.byId(e.ejercicio_id),p=clean(A.pts({id:e.ejercicio_id,nombre_app:null,nombre:e.ejercicio_nombre,modalidad:e.modalidad,recurso:ex?ex.recurso:'peso_corporal'}).filter(function(q){return q.id===e.id})[0]||{});return{e:e,p:p,nombre:ex?ex.nombre:e.ejercicio_nombre}});
 /* gráficos de evolución */
 var cand=[];M.comps.forEach(function(c){var S=c.sel.filter(function(r){return r.n>=2});if(S.length)cand.push({t:c.t,sel:S})});
 rows.filter(function(r){return r.n>=2}).forEach(function(r){if(!cand.some(function(c){return c.sel.some(function(x){return x.ex.id===r.ex.id})}))cand.push({t:r.ex.nombre,sel:[r]})});
 M.charts=[];var vistos={};
 cand.forEach(function(c){if(M.charts.length>=4)return;var kinds={},uni=false;
  var ser=c.sel.map(function(r){return{name:r.ex.nombre,pts:r.P.map(function(p){var q=refInfo(p);if(q)kinds[q.k==='externa'?'carga externa':('carga efectiva '+(q.t==='porver'?'por verificar':q.t==='estimada'?'estimada':'medida'))]=1;return q?{f:p.f,v:q.v}:null}).filter(Boolean)}}),unit;
  if(ser.every(function(s){return s.pts.length>=2}))unit='kg · '+Object.keys(kinds).join(' + ');
  else{ser=c.sel.map(function(r){if(r.ex.lateralidad==='unilateral')uni=true;return{name:r.ex.nombre,pts:r.P.map(function(p){return p.reps!=null?{f:p.f,v:p.reps}:null}).filter(Boolean)}});unit=uni?'repeticiones (lado con más repeticiones)':'repeticiones (mejor serie)'}
  ser=ser.filter(function(s){return s.pts.length>=2});if(!ser.length)return;
  var key=ser.map(function(s){return s.name}).sort().join('|')+unit;if(vistos[key])return;vistos[key]=1;
  M.charts.push({t:ser.length===1?ser[0].name:c.t,ser:ser,unit:unit})});
 /* récords */
 M.recs=rows.filter(function(r){return r.rec}).map(function(r){return{r:r}});
 /* coeficientes usados */
 var used={};rows.forEach(function(r){r.P.forEach(function(p){if(p.cid&&p.ef!=null)used[p.cid]=r.ex.nombre})});M.coefs=Object.keys(used).map(function(id){var c=A.coefById(id);return c?{ej:used[id],c:c}:null}).filter(Boolean);
 M.interp=interpretar(M,rows,evs);return M}
function limites(sel){var o=[],L=sel.map(function(r){return r.L}),ext=L.filter(function(p){return p.ext!=null}),ef=L.filter(function(p){return p.ef!=null});
 if(ext.length>=2)o.push('Las cargas externas (kg) se comparan como cifras, pero no representan la misma demanda mecánica: cambian palancas, estabilidad y recorrido.');
 if(ef.length&&ext.length)o.push('Se contrasta una carga efectiva con una carga externa: solo es una referencia orientativa.');
 if(ef.some(function(p){return etiq(p)==='porver'}))o.push('La carga efectiva usa un coeficiente por verificar: tómala como orden de magnitud, no como valor validado.');
 else if(ef.some(function(p){return etiq(p)==='estimada'}))o.push('La carga efectiva es una estimación con un coeficiente registrado por el entrenador, no una medición.');
 sel.forEach(function(r){if(!refInfo(r.L))o.push(r.ex.nombre+': No disponible en kg ('+((r.ex.recurso==='asistido'||r.ex.recurso==='banda')?'falta la asistencia real':'sin coeficiente registrado ni medición')+'). Solo se compara repeticiones y evolución.')});
 if(sel.some(function(r){return r.ex.lateralidad==='unilateral'})&&sel.some(function(r){return r.ex.lateralidad==='bilateral'}))o.push('Unilateral frente a bilateral: la carga de un lado no se duplica ni se suma al comparar con un ejercicio bilateral.');
 var bws=L.map(function(p){return p.bw}).filter(function(v){return v>0});if(bws.length>1&&Math.max.apply(null,bws)/Math.min.apply(null,bws)>1.03)o.push('El peso corporal difiere entre registros: la fuerza relativa usa el peso de cada fecha.');
 var fs=L.map(function(p){return p.f}).sort();if(fs.length>1&&(Date.parse(fs[fs.length-1])-Date.parse(fs[0]))>60*864e5)o.push('Los últimos registros están separados por más de 2 meses.');
 if(sel.some(function(r){return r.ex.recurso==='mancuernas'&&r.P.some(function(p){return p.src==='reg'})}))o.push('En registros de entrenamiento antiguos no se sabe si los kg de mancuernas son por mancuerna o totales.');
 o.push('Ninguna comparación implica que dos ejercicios exijan lo mismo.');return o}
function interpretar(M,rows,evs){var A=api(),o=[];if(!rows.length)return o;
 o.push('Se analizaron '+rows.length+' ejercicio'+(rows.length>1?'s':'')+' con datos ('+M.nEval+' '+(M.nEval===1?'evaluación':'evaluaciones')+' de fuerza y '+M.nReg+' registro'+(M.nReg===1?'':'s')+' de entrenamiento vinculados).');
rows.forEach(function(r){if(r.n<2)return;var a=r.P[0],b=r.L,ra=refInfo(a),rb=refInfo(b),pt=[],ef=false,t;
  if(ra&&rb&&ra.k===rb.k){var d=ra.v>0?(rb.v-ra.v)/ra.v*100:null;ef=ra.k==='efectiva';pt.push(Math.abs(d||0)<1?'carga '+ra.k+' sin cambios ('+nf(rb.v)+' kg)':'carga '+ra.k+' de '+nf(ra.v)+' a '+nf(rb.v)+' kg ('+(d>=0?'+':'')+nf(d,0)+' %)')}
  if(a.rd==null&&a.reps!=null&&b.reps!=null&&a.reps!==b.reps)pt.push('repeticiones de '+nf(a.reps,0)+' a '+nf(b.reps,0));
  if(a.rd!=null&&b.rd!=null&&(a.rd!==b.rd||a.ri!==b.ri))pt.push('repeticiones por lado: derecho '+nf(a.rd,0)+' a '+nf(b.rd,0)+', izquierdo '+nf(a.ri,0)+' a '+nf(b.ri,0));
  if(!ra||!rb||ra.k!==rb.k)pt.push('sin carga comparable en kg entre ambas fechas');
  if(!pt.length)pt.push('sin cambios entre ambas fechas');
  t=r.ex.nombre+': '+pt.join('; ')+' ('+df(a.f)+' a '+df(b.f)+').';
  if(ef&&(ra.t!=='medida'||rb.t!=='medida'))t+=' Valores '+((ra.t==='porver'||rb.t==='porver')?'por verificar':'estimados')+'.';
  if(a.bw>0&&b.bw>0&&Math.abs(b.bw-a.bw)/a.bw>=0.02)t+=(ef?' La carga efectiva depende del peso corporal ('+nf(a.bw)+' a '+nf(b.bw)+' kg): puede cambiar aunque el rendimiento no cambie.':' El peso corporal pasó de '+nf(a.bw)+' a '+nf(b.bw)+' kg, lo que influye en la fuerza relativa.');
  o.push(t)});
 M.bil.forEach(function(x){if(x.dif>=10)o.push(x.r.ex.nombre+': diferencia de '+nf(x.dif,0)+' % entre lados en las repeticiones registradas'+(x.n<2?' (una sola evaluación: se necesita otra para ver si es una tendencia)':'')+'.')});
 rows.forEach(function(r){var E=r.P.filter(function(p){return p.src==='eval'&&p.det&&p.det.nivel_asistencia});if(E.length>=2&&E[0].det.nivel_asistencia!==E[E.length-1].det.nivel_asistencia){var nm=function(k){var n=A.NIV.filter(function(x){return x[0]===k})[0];return n?n[1]:k};o.push(r.ex.nombre+': el nivel de apoyo pasó de «'+nm(E[0].det.nivel_asistencia)+'» a «'+nm(E[E.length-1].det.nivel_asistencia)+'». Son niveles cualitativos: no se convierten en porcentaje de descarga.')}});
 rows.forEach(function(r){var E=r.P.filter(function(p){return p.src==='eval'});if(E.length===1)o.push(r.ex.nombre+': una sola evaluación; se necesita otra para analizar su evolución.')});
 return o.slice(0,12)}
/* ---------- dibujo ---------- */
function rgb(h){var n=parseInt(h.slice(1),16);return(((n>>16)&255)/255).toFixed(3)+' '+(((n>>8)&255)/255).toFixed(3)+' '+((n&255)/255).toFixed(3)}
function dot(P,x,y,r,col){var k=.5523*r,a=x,b=P.H-y;function f(v){return String(Math.round(v*100)/100)}P.raw(rgb(col)+' rg '+f(a+r)+' '+f(b)+' m '+f(a+r)+' '+f(b+k)+' '+f(a+k)+' '+f(b+r)+' '+f(a)+' '+f(b+r)+' c '+f(a-k)+' '+f(b+r)+' '+f(a-r)+' '+f(b+k)+' '+f(a-r)+' '+f(b)+' c '+f(a-r)+' '+f(b-k)+' '+f(a-k)+' '+f(b-r)+' '+f(a)+' '+f(b-r)+' c '+f(a+k)+' '+f(b-r)+' '+f(a+r)+' '+f(b-k)+' '+f(a+r)+' '+f(b)+' c h f')}
function chart(P,x,y,w,h,title,ser,unit){P.rect(x,y,w,h,BG,LN);P.text(x+8,y+13,clip(title,w-16,8.5,1),8.5,{b:1});P.text(x+8,y+23,clip(unit,w-16,6.8,0),6.8,{c:MU});
 var L=x+34,R=x+w-12,T=y+32,B=y+h-30,all=[];ser.forEach(function(s){s.pts.forEach(function(p){all.push(p)})});
 var ts=all.map(function(p){return Date.parse(p.f)}),t0=Math.min.apply(null,ts),t1=Math.max.apply(null,ts),vs=all.map(function(p){return p.v}),v0=0,vm=Math.max.apply(null,vs);if(vm<=0)vm=1;
 var e10=Math.pow(10,Math.floor(Math.log(vm/3)/Math.LN10)),fq=(vm/3)/e10,stp=(fq<=1?1:fq<=2?2:fq<=2.5?2.5:fq<=5?5:10)*e10,v1=Math.ceil(vm/stp)*stp,nt=Math.round(v1/stp);
 function X(t){return t1===t0?(L+R)/2:L+(t-t0)/(t1-t0)*(R-L)}function Y(v){return T+(B-T)*(1-(v-v0)/(v1-v0))}
 for(var k=0;k<=nt;k++){var gv=v0+stp*k;P.line(L,Y(gv),R,Y(gv),LN,.4);P.text(L-4,Y(gv)+2.5,nf(gv,stp<1?1:(stp%1?1:0)),6.8,{c:MU,al:'r'})}
 P.text(L,B+11,df(new Date(t0).toISOString().slice(0,10)),6.8,{c:MU});P.text(R,B+11,df(new Date(t1).toISOString().slice(0,10)),6.8,{c:MU,al:'r'});
 ser.forEach(function(s,i){var c=COLS[i%COLS.length],pp=s.pts.map(function(p){return[X(Date.parse(p.f)),Y(p.v)]});if(pp.length>1)P.poly(pp,c,1.8);pp.forEach(function(q){dot(P,q[0],q[1],2.4,c)})});
 var lx=x+8;ser.forEach(function(s,i){var c=COLS[i%COLS.length],nm=clip(s.name,Math.max(40,(w-16)/ser.length-14),6.8,0);P.rect(lx,y+h-12,6,6,c);P.text(lx+9,y+h-6.5,nm,6.8,{c:INK});lx+=tw(nm,6.8,0)+22})}
function draw(P,M){var W=P.W,H=P.H,mx=36,cw=W-72,y=0;
 function pageNew(first){P.page();P.rect(0,0,W,H,BGP);P.rect(mx,22,cw,2,ORG);y=36;
  if(first){P.rect(mx,y,4,32,ORG);P.text(mx+12,y+17,'OLD KRAFT',20,{b:1});P.text(mx+12,y+29,'STRENGTH IS BUILT',6.5,{b:1,c:ORG});P.text(W-mx,y+14,'Comparación de fuerza',12,{b:1,al:'r'});P.text(W-mx,y+28,asc(M.nombre)+' · '+df(M.s)+' – '+df(M.e),8,{c:MU,al:'r'});y+=54}
  else{P.text(mx,y+10,'Comparación de fuerza · '+asc(M.nombre),8.5,{b:1,c:MU});P.line(mx,y+16,W-mx,y+16,LN,.5);y+=28}}
 function need(h){if(y+h>H-56)pageNew(false)}
 function sec(t,h){need(h||60);P.rect(mx,y,3,13,ORG);P.text(mx+10,y+11,t,12,{b:1});y+=17;P.line(mx,y,W-mx,y,LN,.6);y+=10}
 function para(t,z,c,x0,w){z=z||8;x0=x0==null?mx:x0;w=w||cw;wrap(asc(t),w,z,0).forEach(function(ln){need(z+5);P.text(x0,y+z,ln,z,{c:c||INK});y+=z+3.5});}
 function bullet(t,z){z=z||8;var ls=wrap(asc(t),cw-12,z,0);need(ls.length*(z+3.5)+3);P.rect(mx,y+z-4.5,3,3,ORG);ls.forEach(function(ln){P.text(mx+10,y+z,ln,z,{c:INK});y+=z+3.5});y+=1.5}
 function cellLines(c,w){var L=[];if(c==null)c='—';if(typeof c==='string')c={l:[{t:c}]};(c.l||[]).forEach(function(q){var z=q.z||7.6;wrap(asc(q.t),w-6,z,q.b).forEach(function(s){L.push({t:s,z:z,c:q.c||INK,b:q.b})})});return L}
 function table(cols,hdr,data){var xs=[],x=mx;cols.forEach(function(c){xs.push(x);x+=c.w});
  function head(){need(34);P.rect(mx,y,cw,17,HD);hdr.forEach(function(t,i){var al=cols[i].al==='r'?'r':'l';P.text(al==='r'?xs[i]+cols[i].w-4:xs[i]+4,y+11.5,t,6.8,{b:1,c:ORG,al:al})});y+=17}
  head();data.forEach(function(row){var cl=row.map(function(c,i){return cellLines(c,cols[i].w)}),lh=Math.max.apply(null,cl.map(function(L){return L.reduce(function(a,q){return a+q.z+2.6},0)}).concat([10]))+7;
   if(y+lh>H-56){pageNew(false);head()}
   cl.forEach(function(L,i){var yy=y+4;L.forEach(function(q){var al=cols[i].al==='r'?'r':'l';P.text(al==='r'?xs[i]+cols[i].w-4:xs[i]+4,yy+q.z,q.t,q.z,{c:q.c,b:q.b,al:al});yy+=q.z+2.6})});
   y+=lh;P.line(mx,y,W-mx,y,LN,.4)});y+=8}
 function tagCell(v,t){return{l:[{t:v,b:1},{t:TAGT[t],z:6.4,c:TAGC[t]}]}}
 pageNew(true);
 /* datos del alumno */
 P.rect(mx,y,cw,44,HD,LN);var cwid=cw/4;[['Alumno',M.nombre],['Peso corporal actual',M.bw?nf(M.bw)+' kg':'Sin datos suficientes'],['Última evaluación de fuerza',M.ultEval?df(M.ultEval):'Sin evaluaciones'],['Modalidad actual',M.modalidad||'Sin datos suficientes']].forEach(function(q,i){P.text(mx+10+i*cwid,y+14,q[0],6.8,{c:MU});P.text(mx+10+i*cwid,y+30,clip(q[1],cwid-14,9.5,1),9.5,{b:1})});y+=54;
 /* cómo leer */
 P.rect(mx,y,cw,70,BG,LN);P.rect(mx,y,3,70,ORG);P.text(mx+12,y+13,'Cómo leer esta sección',8.5,{b:1});
 var lg=[['medida','Carga o fuerza registrada directamente: kg de la barra, la mancuerna o la máquina, o fuerza medida con báscula.'],['estimada','Carga efectiva calculada con un coeficiente registrado por el entrenador. No es una medición.'],['porver','Calculada con un coeficiente cuya fuente aún no está verificada. Úsala solo como orden de magnitud.'],['nd','Faltan datos, o no hay un coeficiente registrado ni una medición. No se inventa ningún valor.']];
 lg.forEach(function(q,i){var yy=y+24+i*11;P.rect(mx+12,yy-6,6,6,TAGC[q[0]]);P.text(mx+23,yy,TAGT[q[0]]+':',7.2,{b:1,c:TAGC[q[0]]});P.text(mx+88,yy,clip(q[1],cw-100,7,0),7,{c:INK})});y+=78;
 if(!M.hasData){sec('Sin datos suficientes',50);para('Todavía no hay evaluaciones de fuerza ni registros de entrenamiento vinculados al catálogo para este alumno. Para ver esta sección se necesita al menos una evaluación (pestaña Evaluar del comparador) o registros de ejercicios del catálogo.',8.5,INK);return}
 /* tabla comparativa */
 sec('Fuerza absoluta y relativa por ejercicio',80);
 var rr=M.rows.slice(0,16),cols=[{w:124},{w:58,al:'r'},{w:84,al:'r'},{w:56,al:'r'},{w:70,al:'r'},{w:72,al:'r'},{w:59}];
 table(cols,['Ejercicio','Carga externa','Carga efectiva','Reps','Fuerza relativa','Récord','Dato de'],rr.map(function(r){var p=r.L,fr_=relInfo(p),rec=r.rec;
  return[{l:[{t:r.ex.nombre,b:1},{t:(api().MOD[r.ex.modalidad]||'')+' · '+(api().REC[r.ex.recurso]||''),z:6.4,c:MU}]},
   p.ext!=null?tagCell(nf(p.ext)+' kg','medida'):(p.las>0?{l:[{t:'+'+nf(p.las)+' kg',b:1},{t:'lastre · '+TAGT.medida,z:6.4,c:TAGC.medida}]}:'—'),
   p.ef!=null?tagCell(nf(p.ef)+' kg',etiq(p)):{l:[{t:'—'},{t:TAGT.nd,z:6.4,c:TAGC.nd}]},
   {l:[{t:repsTxt(p)},{t:p.ser?p.ser+' series':'',z:6.4,c:MU}]},
   fr_?tagCell(nf(fr_.v,2)+' x PC',fr_.t):{l:[{t:'—'},{t:p.bw>0?'sin carga':'sin peso corp.',z:6.4,c:MU}]},
   rec?{l:[{t:nf(rec.v)+(rec.k==='reps'?' reps':' kg'),b:1},{t:df(rec.f),z:6.4,c:MU}]}:'—',
   {l:[{t:p.src==='eval'?'Evaluación':'Registro de entrenam.',z:6.8},{t:df(p.f),z:6.4,c:MU}]}]}));
 if(M.rows.length>16)para('Se muestran 16 de '+M.rows.length+' ejercicios con datos.',7,MU);
 if(M.rows.some(function(r){return r.ex.recurso==='mancuernas'&&r.P.some(function(p){return p.src==='reg'})}))para('Registros de entrenamiento antiguos: no se sabe si los kg de mancuernas son por mancuerna o totales.',7,MU);
 para('Fuerza relativa = carga (efectiva o, si no hay, externa) dividida por el peso corporal de esa fecha (PC). Un valor rotulado «Por verificar» o «Estimada» no es una medición.',7,MU);y+=4;
 /* comparaciones */
 sec('Comparaciones entre ejercicios',90);
 if(!M.comps.length)para('Sin datos suficientes: se necesitan datos de al menos dos ejercicios relacionados (por ejemplo flexiones y press banca) para compararlos.',8.5,INK);
 M.comps.forEach(function(c){need(60);P.text(mx,y+9,c.t,9.5,{b:1,c:ORG});y+=15;
  c.sel.forEach(function(r){var p=r.L,rf=refInfo(p),fr_=relInfo(p);need(13);P.text(mx+8,y+8,clip(r.ex.nombre+' ('+(api().MOD[r.ex.modalidad]||'')+')',230,8,0),8,{c:INK});
   var tx=rf?nf(rf.v)+' kg':'No disponible';P.text(mx+250,y+8,tx,8,{b:1});P.text(mx+312,y+8,rf?TAGT[rf.t]:TAGT.nd,7,{c:rf?TAGC[rf.t]:TAGC.nd});P.text(mx+385,y+8,fr_?nf(fr_.v,2)+' x PC':'',7.6,{c:INK});P.text(W-mx,y+8,df(p.f),7,{c:MU,al:'r'});y+=13});
  y+=2;c.lim.forEach(function(t){bullet(t,7.4)});y+=5});
 /* bilaterales */
 sec('Diferencias bilaterales',70);
 if(!M.bil.length)para('Sin datos suficientes: se necesitan evaluaciones con las repeticiones del lado derecho y del izquierdo. Los registros de entrenamiento comunes no guardan cada lado por separado.',8.5,INK);
 else{table([{w:150},{w:60},{w:60,al:'r'},{w:60,al:'r'},{w:193}],['Ejercicio','Fecha','Derecho','Izquierdo','Diferencia'],M.bil.map(function(x){var p=x.L,tx=p.rd===p.ri?'Sin diferencia':nf(x.dif,0)+' % menos repeticiones en el lado '+(p.rd<p.ri?'derecho':'izquierdo');if(x.dbil!=null)tx+=' (evaluación anterior: '+nf(x.dbil,0)+' %)';return[{l:[{t:x.r.ex.nombre,b:1}]},df(p.f),nf(p.rd,0)+' reps',nf(p.ri,0)+' reps',tx]}));
  para('La diferencia se calcula con las repeticiones registradas, no con la fuerza máxima de cada lado. Con una sola evaluación es una foto, no una tendencia.',7,MU)}
 /* historial */
 sec('Historial de evaluaciones de fuerza',80);
 if(!M.hist.length)para('Sin datos suficientes: todavía no hay evaluaciones de fuerza guardadas. Los registros de entrenamiento se muestran en la tabla anterior.',8.5,INK);
 else{table([{w:52},{w:112},{w:42,al:'r'},{w:78,al:'r'},{w:56,al:'r'},{w:183}],['Fecha','Ejercicio','Peso','Carga','Reps','Condiciones de ejecución'],M.hist.map(function(h){var p=h.p,e=h.e,carga=p.ef!=null?tagCell(nf(p.ef)+' kg',etiq(p)):(p.ext!=null?tagCell(nf(p.ext)+' kg','medida'):{l:[{t:'—'},{t:TAGT.nd,z:6.4,c:TAGC.nd}]});
   return[df(e.fecha),{l:[{t:h.nombre,b:1}]},p.bw?nf(p.bw)+' kg':'—',carga,repsTxt(p),{l:[{t:condTxt(e.detalle)||'—',z:6.8},e.nota?{t:'Obs.: '+e.nota,z:6.4,c:MU}:{t:''}]}]}));
  if(M.nEval>14)para('Se muestran las 14 evaluaciones más recientes de '+M.nEval+'.',7,MU)}
 /* evolución */
 sec('Evolución del rendimiento',130);
 if(!M.charts.length)para('Sin datos suficientes: se necesitan al menos 2 registros del mismo ejercicio para mostrar su evolución.',8.5,INK);
 else{var cwid2=(cw-12)/2,ch=150,i=0;while(i<M.charts.length){need(ch+8);for(var k=0;k<2&&i<M.charts.length;k++,i++){var c=M.charts[i];chart(P,mx+k*(cwid2+12),y,cwid2,ch,c.t,c.ser,c.unit)}y+=ch+10}}
 /* récords */
 sec('Récords personales',70);
 table([{w:170},{w:92,al:'r'},{w:90},{w:80},{w:91,al:'r'}],['Ejercicio','Récord','Tipo de valor','Fecha','Peso corporal ese día'],M.recs.map(function(x){var b=x.r.rec;return[{l:[{t:x.r.ex.nombre,b:1}]},{l:[{t:nf(b.v)+(b.k==='reps'?' reps':' kg'),b:1}]},{l:[{t:b.k==='reps'?'Repeticiones':(b.k==='efectiva'?'Carga efectiva':'Carga externa'),z:7},{t:TAGT[b.t],z:6.4,c:TAGC[b.t]}].concat(b.las>0?[{t:'con +'+nf(b.las)+' kg de lastre',z:6.4,c:MU}]:[])},df(b.f),b.bw>0?nf(b.bw)+' kg':'—']}));
 para('El récord es el valor más alto registrado hasta la fecha del informe, según la carga disponible: la carga efectiva si existe y, si no, la externa; en ejercicios sin carga, las repeticiones.',7,MU);
 /* interpretación */
 sec('Interpretación a partir de los datos',70);
 if(M.interp.length<2)para('Sin datos suficientes para interpretar la evolución: se necesita otra evaluación.',8.5,INK);
 M.interp.forEach(function(t){bullet(t,8)});
 if(M.coefs.length){y+=4;need(30);P.text(mx,y+8,'Coeficientes utilizados en este informe',8.5,{b:1,c:ORG});y+=14;
  M.coefs.forEach(function(q){var c=q.c;bullet(q.ej+': '+nf(c.coef*100)+' % del peso corporal, estado «'+({por_verificar:'por verificar',literatura:'literatura',medido:'medido por el entrenador'}[c.estado]||c.estado)+'». Fuente indicada: '+(c.fuente||'—')+(c.metodo?'. Método: '+c.metodo:'')+(c.condiciones?'. Condiciones: '+c.condiciones:'')+'.',7.2)});
  para('Old Kraft no valida científicamente estos coeficientes: muestra la fuente que registró el entrenador.',7,MU)}
 y+=6;need(40);P.rect(mx,y,cw,30,BG,LN);P.rect(mx,y,3,30,ORG);
 wrap('Las estimaciones no son mediciones. Esta sección usa solo datos registrados; si falta un dato aparece «No disponible» o «Sin datos suficientes». Comparar ejercicios distintos no equivale a comparar la misma demanda biomecánica.',cw-24,7.2,0).slice(0,3).forEach(function(ln,i){P.text(mx+12,y+11+i*9,ln,7.2,{c:MU})})}
/* ---------- integración: nunca debe romper el PDF actual ---------- */
function stub(P){var n=function(){};return{W:P.W,H:P.H,page:n,rect:n,line:n,poly:n,text:n,raw:n}}
function instalar(){
 if(window.__okFuerzaPdfOn)return;window.__okFuerzaPdfOn=1;
 var prev=window.okLogrosPdf;
 window.okLogrosPdf=function(P,m){
  try{var A=api();if(A&&A.warm()){var M=model(m);if(M.hasData||MOSTRAR_PAGINA_SIN_DATOS){draw(stub(P),M);draw(P,M)}}}catch(e){console.error('ok-fuerza-pdf:',e)}
  if(typeof prev==='function')return prev.apply(this,arguments)};
 var run=window.pdfRun;
 if(typeof run==='function')window.pdfRun=function(s,e,share){var A=api(),self=this,args=arguments;
  if(!A||A.warm())return run.apply(self,args);
  var done=false,go=function(){if(done)return;done=true;run.apply(self,args)},t=setTimeout(go,4000);
  try{A.ensure().then(function(){clearTimeout(t);go()},function(){clearTimeout(t);go()})}catch(x){clearTimeout(t);go()}};
 window.okFuerzaPdf={model:model,draw:draw}}
if(api())instalar();else{var n=0,iv=setInterval(function(){if(api()){clearInterval(iv);instalar()}else if(++n>40)clearInterval(iv)},250)}
})();
