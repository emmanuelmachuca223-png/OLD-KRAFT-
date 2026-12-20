/* OLD KRAFT · Módulo DEPORTISTA · informes PDF (escritor PDF propio, sin librerías, sin red).
   Recibe una "instantánea" (snap) con los datos reales; nunca modifica los registros. */
(function(root){
'use strict';
var D=root.OKDEP;if(!D)return;
var W=595.28,H=841.89,MX=40,CW=W-2*MX;
var BG='#0b0d10',PN='#141820',HD='#1a1f27',OR='#ff7a1a',TX='#f2f4ef',MU='#9aa1ad',LN='#2a2f38',OKC='#4cd98a',BAD='#ff5d5d';
var WR=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
var WB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,556,500,778,556,556,500,389,280,389,584];
var MP={8211:150,8212:151,8226:149,8230:133,8220:147,8221:148,8216:145,8217:146};
function pe(s){var o='';Array.from(String(s==null?'':s)).forEach(function(ch){var c=ch.codePointAt(0);if(c===8594){o+='->';return}if(c<32){o+=' ';return}if(c<128||(c>=160&&c<=255)){o+=ch;return}if(MP[c])o+=String.fromCharCode(MP[c])});return o}
function cw(ch,b){var c=ch.charCodeAt(0),t=b?WB:WR;if(c>=32&&c<=126)return t[c-32];if(c===149)return 350;if(c===150)return 556;if(c===151)return 1000;if(c>=145&&c<=148)return 300;var bc=ch.normalize('NFD').charCodeAt(0);if(bc>=32&&bc<=126)return t[bc-32];return 556}
function tw(s,sz,b){s=pe(s);var w=0,i;for(i=0;i<s.length;i++)w+=cw(s.charAt(i),b);return w*sz/1000}
function esc2(s){return pe(s).replace(/[\\()]/g,'\\$&')}
function hex(h,st){var n=parseInt(h.slice(1),16);return(((n>>16)&255)/255).toFixed(3)+' '+(((n>>8)&255)/255).toFixed(3)+' '+((n&255)/255).toFixed(3)+(st?' RG':' rg')}
function f(n){return String(Math.round(n*100)/100)}

function Doc(){var pages=[],cur=null,foot=null,d={};
 d.page=function(){cur=[];pages.push(cur);return d};
 d.rect=function(x,y,w,h,fill,stroke,lw){if(fill)cur.push(hex(fill,0)+' '+f(x)+' '+f(H-y-h)+' '+f(w)+' '+f(h)+' re f');if(stroke)cur.push(hex(stroke,1)+' '+f(lw||.6)+' w '+f(x)+' '+f(H-y-h)+' '+f(w)+' '+f(h)+' re S')};
 d.line=function(x1,y1,x2,y2,col,lw){cur.push(hex(col||MU,1)+' '+f(lw||.6)+' w [] 0 d '+f(x1)+' '+f(H-y1)+' m '+f(x2)+' '+f(H-y2)+' l S')};
 d.poly=function(p,col,lw){if(p.length<2)return;cur.push(hex(col,1)+' '+f(lw||1.5)+' w [] 0 d 1 j 1 J '+p.map(function(q,i){return f(q[0])+' '+f(H-q[1])+(i?' l':' m')}).join(' ')+' S')};
 d.text=function(x,y,s,sz,o){o=o||{};var b=o.b?1:0,w=tw(s,sz,b),xx=o.al==='r'?x-w:o.al==='c'?x-w/2:x;cur.push('BT '+hex(o.c||TX,0)+' /F'+(b?2:1)+' '+f(sz)+' Tf '+f(xx)+' '+f(H-y)+' Td ('+esc2(s)+') Tj ET')};
 d.footer=function(fn){foot=fn};d.count=function(){return pages.length};
 d.build=function(title){var i,n=pages.length,objs=[],kids=[],id=6;
  if(foot)for(i=0;i<n;i++){cur=pages[i];foot(i+1,n)}
  objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
  objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objs[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objs[5]='<< /Title ('+esc2(title||'')+') /Producer (Old Kraft) >>';
  pages.forEach(function(ops){var cs=ops.join('\n'),cid=id++,pid=id++;objs[cid]='<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream';
   objs[pid]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+f(W)+' '+f(H)+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+cid+' 0 R >>';kids.push(pid+' 0 R')});
  objs[2]='<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+kids.length+' >>';
  var out='%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n',offs=[];
  for(i=1;i<id;i++){offs[i]=out.length;out+=i+' 0 obj\n'+objs[i]+'\nendobj\n'}
  var xr=out.length;out+='xref\n0 '+id+'\n0000000000 65535 f \n';
  for(i=1;i<id;i++)out+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
  out+='trailer\n<< /Size '+id+' /Root 1 0 R /Info 5 0 R >>\nstartxref\n'+xr+'\n%%EOF';
  var u=new Uint8Array(out.length);for(i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;
  return u};
 return d}

function fd(s){var p=String(s||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:String(s||'')}
function fn(v){return D.util.fmt(v)}
function wrap(s,w,sz,b){var out=[];String(s==null?'':s).split(/\r?\n/).forEach(function(par){var words=par.split(/\s+/),line='';
 if(!par.trim()){out.push('');return}
 words.forEach(function(wd){while(tw(wd,sz,b)>w&&wd.length>1){var k=wd.length;while(k>1&&tw(wd.slice(0,k),sz,b)>w)k--;if(line){out.push(line);line=''}out.push(wd.slice(0,k));wd=wd.slice(k)}
  var t=line?line+' '+wd:wd;if(tw(t,sz,b)<=w)line=t;else{if(line)out.push(line);line=wd}});out.push(line)});return out}
var TIPOS={individual:'Informe individual',inicial:'Informe de evaluación inicial',comparativo:'Informe comparativo',progreso:'Informe de progreso'};
var EVT={inicial:'Inicial',intermedia:'Intermedia',final:'Final',seguimiento:'Seguimiento'};

/* snap: {sport,nombre,prep,tipo,fecha,perfil,evals,sel:{a,b},obj,concl} */
function build(snap){
 var SP=D.SPORTS[snap.sport];if(!SP)throw new Error('Deporte desconocido');
 var evs=D.sortEvals(snap.evals||[]);if(!evs.length)throw new Error('Registra al menos una evaluación para generar el informe.');
 var tipo=TIPOS[snap.tipo]?snap.tipo:'individual',P=Doc(),y=0,pn=0;
 var first=evs[0],last=evs[evs.length-1],evA=first,evB=last,main=last;
 function byId(id){for(var i=0;i<evs.length;i++)if(evs[i].id===id)return evs[i];return null}
 if(tipo==='inicial')main=first;
 if(tipo==='comparativo'){evA=byId(snap.sel&&snap.sel.a);evB=byId(snap.sel&&snap.sel.b);
  if(!evA||!evB||evA.id===evB.id)throw new Error('Elige dos evaluaciones distintas para el informe comparativo.');
  if(evA.fecha>evB.fecha){var tmp=evA;evA=evB;evB=tmp}}
 var set=tipo==='comparativo'?[evA,evB]:evs;
 var e0=tipo==='comparativo'?evA:first,e1=tipo==='comparativo'?evB:last;
 var perfil=snap.perfil||{},nombre=perfil.nombre||snap.nombre||'Deportista';

 function newPage(sub){P.page();pn++;P.rect(0,0,W,H,BG);P.rect(0,0,W,6,OR);
  P.text(MX,34,'OLD KRAFT',13,{b:1,c:OR});P.text(W-MX,34,SP.nombre+' · '+nombre,8.5,{al:'r',c:MU});P.line(MX,44,W-MX,44,LN,.8);y=66;
  if(sub){P.text(MX,y+6,sub,17,{b:1,c:OR});y+=28}}
 function ensure(h,sub){if(y+h>H-58)newPage(sub?sub+' (continuación)':'')}
 function para(txt,sz,col,b,w){wrap(txt,w||CW,sz,b).forEach(function(l){ensure(sz+4);P.text(MX,y+sz,l,sz,{c:col||TX,b:b});y+=sz+4})}
 function table(cols,rows,sub,sz){sz=sz||8.5;var x0=MX;
  function head(){ensure(24,sub);P.rect(MX,y,CW,18,HD);var x=x0;cols.forEach(function(c){P.text(c.al==='r'?x+c.w-5:x+5,y+12.5,c.h,8,{b:1,c:OR,al:c.al==='r'?'r':'l'});x+=c.w});y+=18}
  head();
  rows.forEach(function(r){var lines=cols.map(function(c,i){var cell=r[i];var t=cell&&typeof cell==='object'?cell.t:cell;return wrap(t==null?'':t,c.w-10,sz,cell&&cell.b)});
   var n=Math.max.apply(null,lines.map(function(l){return l.length||1})),rh=n*(sz+3)+7;
   if(y+rh>H-58){newPage(sub?sub+' (continuación)':'');head()}
   var x=x0;cols.forEach(function(c,i){var cell=r[i],col=cell&&typeof cell==='object'&&cell.c?cell.c:TX,bb=cell&&typeof cell==='object'&&cell.b;
    lines[i].forEach(function(l,j){P.text(c.al==='r'?x+c.w-5:x+5,y+4+sz+j*(sz+3),l,sz,{c:col,b:bb,al:c.al==='r'?'r':'l'})});x+=c.w});
   y+=rh;P.line(MX,y,W-MX,y,LN,.5)});
  y+=8}
 function colorEstado(c){return c&&c.ok?(c.estado==='mejora'?OKC:c.estado==='retroceso'?BAD:MU):MU}
 function lbl(l,v){if(v===''||v==null)return;ensure(16);P.text(MX,y+11,l,9,{c:MU});P.text(MX+150,y+11,String(v),10.5,{b:1});y+=17}

 /* ---- Página: PORTADA ---- */
 P.page();pn++;P.rect(0,0,W,H,BG);P.rect(0,0,W,10,OR);P.rect(0,H-10,W,10,OR);
 P.text(MX,150,'OLD KRAFT',46,{b:1,c:OR});P.text(MX,176,'Preparación física · '+SP.nombre,14,{c:MU});P.line(MX,196,W-MX,196,OR,1.5);
 P.text(MX,236,TIPOS[tipo],11,{c:MU});
 wrap(nombre,CW,28,1).slice(0,2).forEach(function(l,i){P.text(MX,272+i*32,l,28,{b:1})});
 y=340;
 var evTxt=tipo==='comparativo'?fd(evA.fecha)+' -> '+fd(evB.fecha):tipo==='progreso'?fd(first.fecha)+' a '+fd(last.fecha):fd(main.fecha);
 var cover=[['Deporte',SP.nombre],['Edad',perfil.edad?perfil.edad+' años':''],['Categoría',perfil.categoria],['Categoría de peso',perfil.catpeso],['Posición',perfil.posicion],['Guardia',perfil.guardia],['Estatura',perfil.estatura?perfil.estatura+' cm':''],['Peso',perfil.peso?perfil.peso+' kg':''],['Fecha de evaluación',evTxt],['Preparador físico',snap.prep]];
 cover.forEach(function(r){lbl(r[0],r[1])});
 P.text(MX,H-44,'Informe generado el '+fd(snap.fecha),9,{c:MU});

 /* ---- Página: PERFIL ---- */
 newPage('Perfil del deportista');
 var gen=[],esp=[];SP.perfil.forEach(function(fl){var v=perfil[fl.k];if(v===''||v==null||fl.k==='nombre')return;var t=v+(fl.u?' '+fl.u:'');(fl.esp?esp:gen).push([fl.l,t])});
 P.text(MX,y+9,'Características individuales',11,{b:1});y+=22;
 lbl('Nombre',nombre);gen.forEach(function(r){lbl(r[0],r[1])});
 var band=D.ageBand(perfil.edad);if(band)lbl('Grupo de edad',D.bandName(band));
 if(esp.length){y+=10;P.text(MX,y+9,'Características específicas de '+SP.nombre.toLowerCase(),11,{b:1});y+=22;esp.forEach(function(r){lbl(r[0],r[1])})}
 if(band==='nino'){y+=10;para('Deportista infantil: las pruebas se interpretan contra su propia evolución. No se usan estándares de adultos.',9,MU)}

 /* ---- Página: EVALUACIÓN FÍSICA (inicial / individual) ---- */
 if(tipo==='individual'||tipo==='inicial'){
  newPage('Evaluación física · '+fd(main.fecha)+(main.tipo?' · '+EVT[main.tipo]:''));
  var rows=[];SP.tests.forEach(function(t){D.keysOf(t).forEach(function(k){var v=main.r[k.k];if(!D.util.isNum(v))return;
   var pr=D.proto(main,t),ob=D.obsOf(main,t);rows.push([t.nombre+(k.l?' ('+k.l+')':''),{t:fn(v),b:1,c:OR},D.unitLabel(t),fd(main.fecha),[pr?'Protocolo: '+pr:'',ob].filter(Boolean).join(' · ')])})});
  table([{h:'Prueba',w:200},{h:'Resultado',w:62,al:'r'},{h:'Unidad',w:70},{h:'Fecha',w:62},{h:'Observaciones',w:CW-394}],rows,'Evaluación física');
  if(main.obs){P.text(MX,y+9,'Observaciones de la evaluación',10,{b:1});y+=18;para(main.obs,9.5,TX)}

  /* ---- Página: CAPACIDADES ---- */
  newPage('Análisis de capacidades físicas');
  var cs=D.capsOf(snap.sport,main),prevEv=null;
  if(tipo==='individual'){for(var i=evs.length-2;i>=0;i--){prevEv=evs[i];break}}
  var cr=[],any=false;
  D.CAP_ORDER.filter(function(c){return c!=='habilidad'}).forEach(function(c){var l=cs[c];if(!l)return;any=true;
   l.forEach(function(it,j){var cc=prevEv&&D.util.isNum(prevEv.r[it.k])?D.cmp(it.t,prevEv.r[it.k],it.v,D.proto(prevEv,it.t),D.proto(main,it.t)):null;
    cr.push([j===0?{t:D.CAPS[c],b:1,c:OR}:'',it.label,{t:fn(it.v)+' '+D.unitLabel(it.t),b:1},cc&&cc.ok?{t:D.estadoTxt(cc)+' vs '+fd(prevEv.fecha),c:colorEstado(cc)}:''])})});
  if(any)table([{h:'Capacidad',w:100},{h:'Prueba',w:210},{h:'Resultado',w:90},{h:'Cambio',w:CW-400}],cr,'Capacidades');
  else para('No hay pruebas de capacidades físicas generales en esta evaluación.',10,MU);
  para('Solo se muestran las capacidades que fueron evaluadas.',8.5,MU);

  /* ---- Página: ESPECÍFICO ---- */
  newPage('Análisis específico · '+SP.nombre);
  para(SP.analisisTxt+'.',9,MU);y+=4;
  var sr=[];SP.analisis.forEach(function(id){var t=D.testOf(snap.sport,id);D.keysOf(t).forEach(function(k){var v=main.r[k.k];if(!D.util.isNum(v))return;
   var cc=prevEv&&D.util.isNum(prevEv.r[k.k])?D.cmp(t,prevEv.r[k.k],v,D.proto(prevEv,t),D.proto(main,t)):null;
   sr.push([t.nombre+(k.l?' ('+k.l+')':''),{t:fn(v)+' '+D.unitLabel(t),b:1,c:OR},cc&&cc.ok?{t:D.estadoTxt(cc)+(cc.warn?' *':''),c:colorEstado(cc)}:''])})});
  if(sr.length)table([{h:'Prueba',w:270},{h:'Resultado',w:110},{h:'Cambio vs evaluación anterior',w:CW-380}],sr,'Análisis específico');else para('No hay pruebas específicas de este análisis en la evaluación.',10,MU);
  var ex=[];SP.tests.forEach(function(t){var a=D.asim(t,main);if(a)ex.push([t.nombre,fn(a.a)+' / '+fn(a.b)+' '+D.unitLabel(t)+' ('+t.lado[0]+' / '+t.lado[1]+')',fn(a.diff)+' '+D.unitLabel(t),fn(a.pct)+'%'])});
  if(ex.length){P.text(MX,y+9,'Diferencia entre lados',10,{b:1});y+=18;table([{h:'Prueba',w:170},{h:'Valores',w:190},{h:'Dif. absoluta',w:80},{h:'Dif. %',w:CW-440}],ex,'Diferencia entre lados')}
  var pv=[];SP.pares.forEach(function(pr){var r=D.parVal(snap.sport,pr,main);if(r)pv.push([pr.n,fn(r.a)+' ('+pr.ua+') / '+fn(r.b)+' ('+pr.ub+') '+r.u,r.tipo==='ret'?'Retención '+fn(r.pct)+'%':'Dif. '+fn(r.diff)+' '+r.u+' ('+fn(r.pct)+'%)'+(r.warn?' *':'')])});
  if(pv.length){P.text(MX,y+9,'Indicadores comparativos',10,{b:1});y+=18;table([{h:'Indicador',w:200},{h:'Valores',w:180},{h:'Resultado',w:CW-380}],pv,'Indicadores')}
  if(sr.some(function(r){return r[2]&&String(r[2].t).slice(-1)==='*'})||pv.some(function(r){return/\*$/.test(r[2])}))para('* Protocolos distintos: comparar con cautela.',8,MU);
 }

 /* ---- Página: PROGRESO (individual con 2+ evals, comparativo, progreso) ---- */
 var prog=(tipo==='comparativo'||tipo==='progreso'||tipo==='individual')&&evs.length>=2;
 var rowsP=prog?D.pairRows(snap.sport,e0,e1):[];
 if(prog){
  newPage('Progreso · '+fd(e0.fecha)+' a '+fd(e1.fecha));
  var mid=null;if(tipo!=='comparativo'){evs.forEach(function(e){if(e.tipo==='intermedia'&&e.id!==e0.id&&e.id!==e1.id)mid=e})}
  var pr2=[],warnAny=false;
  rowsP.forEach(function(r){var mv=mid&&D.util.isNum(mid.r[r.k])?fn(mid.r[r.k]):'-';if(r.c.warn)warnAny=true;
   var row=[r.label+' ('+D.unitLabel(r.t)+')'+(r.c.warn?' *':''),fn(r.a)];if(mid)row.push(mv);row.push({t:fn(r.b),b:1},(r.c.abs>0?'+':'')+fn(r.c.abs),{t:r.c.estado==='igual'?'-':(r.c.pct==null?'n/d':fn(r.c.pct)+'%'),c:colorEstado(r.c)},{t:r.c.estado==='mejora'?'Mejora':r.c.estado==='retroceso'?'Retroceso':'Sin cambio',c:colorEstado(r.c),b:1});pr2.push(row)});
  var h1=tipo==='comparativo'?'Evaluación A':'Inicial',h3=tipo==='comparativo'?'Evaluación B':'Actual';
  var cols=mid?[{h:'Prueba',w:170},{h:h1,w:52,al:'r'},{h:'Intermedia',w:60,al:'r'},{h:h3,w:52,al:'r'},{h:'Dif. abs.',w:55,al:'r'},{h:'Dif. %',w:50,al:'r'},{h:'Estado',w:CW-439}]:[{h:'Prueba',w:200},{h:h1,w:58,al:'r'},{h:h3,w:58,al:'r'},{h:'Dif. abs.',w:60,al:'r'},{h:'Dif. %',w:52,al:'r'},{h:'Estado',w:CW-428}];
  if(pr2.length)table(cols,pr2,'Progreso');else para('Las dos evaluaciones no tienen pruebas en común para comparar.',10,MU);
  para('Mejora o retroceso se calcula según la prueba: en tiempos, bajar es mejorar; en alturas, distancias y repeticiones, subir es mejorar. El porcentaje no se calcula cuando el valor base es cero o negativo (n/d).'+(warnAny?' * Protocolos distintos entre evaluaciones: comparar con cautela.':''),8,MU);
  /* gráficos reales */
  var ch=[];SP.tests.forEach(function(t){D.keysOf(t).forEach(function(k){var s=D.series(snap.sport,set,t,k.k);if(s.length>=2)ch.push({t:t,l:k.l,s:s})})});
  if(ch.length){ensure(30,'Gráficos de progreso');P.text(MX,y+10,'Evolución por prueba',11,{b:1});y+=22;
   var gw=(CW-14)/2,gh=104,col=0;
   ch.forEach(function(c){if(col===0)ensure(gh+10,'Gráficos de progreso');var gx=MX+col*(gw+14);miniChart(gx,y,gw,gh,c.t.nombre+(c.l?' ('+c.l+')':'')+' ['+D.unitLabel(c.t)+']',c.s);col++;if(col===2){col=0;y+=gh+10}});
   if(col===1)y+=gh+10}
 }

 function miniChart(x,y0,w,h,title,s){P.rect(x,y0,w,h,PN,LN,.6);
  wrap(title,w-12,7.5,1).slice(0,2).forEach(function(l,i){P.text(x+6,y0+11+i*9,l,7.5,{b:1,c:OR})});
  var px=x+30,pw=w-44,py=y0+34,ph=h-58,vs=s.map(function(p){return p.v}),mn=Math.min.apply(null,vs),mx=Math.max.apply(null,vs);if(mx===mn){mx+=1;mn-=1}
  var pad=(mx-mn)*.12;mn-=pad;mx+=pad;var t0=Date.parse(s[0].f),t1=Date.parse(s[s.length-1].f);
  function X(p){return t1===t0?px+pw/2:px+(Date.parse(p.f)-t0)/(t1-t0)*pw}function Y(v){return py+ph-(v-mn)/(mx-mn)*ph}
  P.line(px,py,px,py+ph,LN,.6);P.line(px,py+ph,px+pw,py+ph,LN,.6);
  var dmx=Math.max.apply(null,vs),dmn=Math.min.apply(null,vs);P.text(px-3,Y(dmx)+2.5,fn(dmx),6.5,{al:'r',c:MU});if(dmn!==dmx)P.text(px-3,Y(dmn)+2.5,fn(dmn),6.5,{al:'r',c:MU});
  P.poly(s.map(function(p){return[X(p),Y(p.v)]}),OR,1.6);
  s.forEach(function(p){P.rect(X(p)-2,Y(p.v)-2,4,4,OR)});
  P.text(X(s[0]),Y(s[0].v)-6,fn(s[0].v),7,{c:TX,al:'c'});P.text(X(s[s.length-1]),Y(s[s.length-1].v)-6,fn(s[s.length-1].v),7,{c:TX,al:'c',b:1});
  P.text(px,y0+h-6,fd(s[0].f),6.5,{c:MU});P.text(px+pw,y0+h-6,fd(s[s.length-1].f),6.5,{c:MU,al:'r'})}

 /* ---- Página: FORTALEZAS Y ASPECTOS POR MEJORAR ---- */
 if(tipo!=='inicial'){
  newPage('Fortalezas y aspectos por mejorar');
  if(evs.length<2||!rowsP.length){para('Se necesitan al menos dos evaluaciones con pruebas en común para identificar capacidades destacadas o que requieran desarrollo. No se generan conclusiones con datos insuficientes.',10,MU)}
  else{
   var up=rowsP.filter(function(r){return r.c.estado==='mejora'}).sort(function(a,b){return(b.c.pct||0)-(a.c.pct||0)}),dn=rowsP.filter(function(r){return r.c.estado==='retroceso'||r.c.estado==='igual'});
   P.text(MX,y+9,'Capacidades y pruebas destacadas (mejoras)',11,{b:1,c:OKC});y+=20;
   if(up.length)table([{h:'Prueba',w:250},{h:'Cambio',w:130},{h:'Dif. absoluta',w:CW-380}],up.slice(0,8).map(function(r){return[r.label,{t:D.estadoTxt(r.c),c:OKC},(r.c.abs>0?'+':'')+fn(r.c.abs)+' '+D.unitLabel(r.t)]}),'Fortalezas');else para('Sin mejoras en las pruebas comparadas.',9.5,MU);
   P.text(MX,y+9,'Capacidades que requieren desarrollo (retrocesos o sin cambio)',11,{b:1,c:BAD});y+=20;
   if(dn.length)table([{h:'Prueba',w:250},{h:'Cambio',w:130},{h:'Dif. absoluta',w:CW-380}],dn.slice(0,10).map(function(r){return[r.label,{t:D.estadoTxt(r.c),c:r.c.estado==='retroceso'?BAD:MU},(r.c.abs>0?'+':'')+fn(r.c.abs)+' '+D.unitLabel(r.t)]}),'Aspectos por mejorar');else para('Ninguna prueba retrocedió ni quedó sin cambio.',9.5,MU);
   var as=[];SP.tests.forEach(function(t){var a=D.asim(t,e1);if(a)as.push([t.nombre,fn(a.pct)+'% de diferencia entre lados ('+fn(a.diff)+' '+D.unitLabel(t)+')'+(a.mejor?'; mejor lado: '+a.mejor:'')])});
   if(as.length){P.text(MX,y+9,'Resultados relevantes',11,{b:1});y+=20;table([{h:'Prueba',w:220},{h:'Diferencia entre lados (última evaluación)',w:CW-220}],as,'Resultados relevantes')}}
  var ob=[];evs.forEach(function(e){if(e.obs)ob.push(fd(e.fecha)+': '+e.obs)});
  if(ob.length){ensure(30);P.text(MX,y+9,'Observaciones del preparador físico',11,{b:1});y+=20;ob.slice(-4).forEach(function(o){para(o,9.5,TX)})}}

 /* ---- Página: OBJETIVOS Y RECOMENDACIONES ---- */
 var o=snap.obj||{},sec=String(o.secundarios||'').split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean),pri=Array.isArray(o.prioritarias)?o.prioritarias:[];
 if(o.principal||sec.length||pri.length||o.recomendaciones||o.proxima){
  newPage('Objetivos y recomendaciones');
  if(o.principal){P.text(MX,y+9,'Objetivo principal',11,{b:1,c:OR});y+=20;para(o.principal,10.5,TX);y+=6}
  if(sec.length){P.text(MX,y+9,'Objetivos secundarios',11,{b:1,c:OR});y+=20;sec.forEach(function(s){para('- '+s,10,TX)});y+=6}
  if(pri.length){P.text(MX,y+9,'Capacidades prioritarias',11,{b:1,c:OR});y+=20;para(pri.join(', '),10,TX);y+=6}
  if(o.recomendaciones){P.text(MX,y+9,'Recomendaciones de entrenamiento',11,{b:1,c:OR});y+=20;para(o.recomendaciones,10,TX);y+=6}
  if(o.proxima){P.text(MX,y+9,'Próxima evaluación',11,{b:1,c:OR});y+=20;para(fd(o.proxima),10.5,TX)}}

 /* ---- Página: CONCLUSIÓN ---- */
 newPage('Conclusión profesional');
 if(snap.concl&&String(snap.concl).trim())para(snap.concl,10.5,TX);
 else{P.text(MX,y+9,'Análisis del preparador físico:',9.5,{c:MU});y+=18;for(var q=0;q<18;q++){P.line(MX,y+q*24+18,W-MX,y+q*24+18,LN,.7)};y+=18*24+10}
 y=Math.max(y+30,H-120);P.line(MX,y+30,MX+200,y+30,MU,.8);P.text(MX,y+44,snap.prep||'Preparador físico',9.5,{b:1});P.text(MX,y+56,'Preparador físico',8,{c:MU});

 P.footer(function(i,n){P.text(MX,H-26,'OLD KRAFT · '+TIPOS[tipo]+' · '+nombre,7.5,{c:MU});P.text(W-MX,H-26,'Página '+i+' de '+n,7.5,{al:'r',c:MU})});
 var bytes=P.build('OLD KRAFT - '+TIPOS[tipo]+' - '+nombre);
 return{bytes:bytes,pages:P.count(),blob:function(){return new Blob([bytes],{type:'application/pdf'})}}}

D.pdf={build:build,TIPOS:TIPOS,tw:tw};
})(typeof window!=='undefined'?window:globalThis);
