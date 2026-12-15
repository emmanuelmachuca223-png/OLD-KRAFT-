/* Old Kraft · biblioteca ampliada y campos de registro según el ejercicio (etapa 3)
   - Agrega grupos nuevos a LIB sin tocar ni repetir los ejercicios existentes.
   - Muestra solo los campos que corresponden a cada ejercicio (altura, distancia, contacto, RIR, observaciones…).
   - Los datos nuevos se guardan dentro del mismo registro (S.logs); no cambia Supabase ni los registros antiguos. */
(function(){
 if(window.__okBib||typeof LIB==='undefined'||typeof card!=='function')return;window.__okBib=1;
 function nrm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
 /* ---------- 1) Ejercicios nuevos (sin duplicar los que ya existen) ---------- */
 var NEW=[
  ['Core · estabilidad','core',[['Superman','tiempo'],['Bird Dog','reps'],['Dead Bug','reps'],['Plancha lateral','tiempo'],['Plancha con apoyo unilateral','tiempo'],['Extensiones lumbares','reps']]],
  ['Movilidad · columna vertebral','core',[['Gato-Camello (Cat-Cow)','reps']]],
  ['Hombros y espalda alta','sup',[['Vuelos posteriores con mancuernas','peso'],['Vuelos posteriores con bandas','reps'],['Elevaciones en Y','peso'],['Elevaciones en T','peso'],['Pájaros inclinados','peso'],['Rotaciones externas de hombro','peso']]],
  ['Pliometría','inf',[['Countermovement Jump (CMJ)','reps'],['Box Jump','reps'],['Drop Jump','reps'],['Broad Jump','reps'],['Saltos unipodales','reps'],['Saltos alternados','reps'],['Multisaltos','reps'],['Saltos laterales','reps'],['Saltos con rebote','reps'],['Saltos de tobillo (Pogos)','reps']]],
  ['Potencia · tren superior','sup',[['Flexiones explosivas','reps'],['Flexiones con despegue','reps'],['Fondos explosivos','reps'],['Lanzamientos de balón medicinal','peso']]],
  ['Potencia · tren inferior','inf',[['Sentadillas explosivas','reps'],['Saltos explosivos','reps']]],
  ['Fuerza · variantes con lastre, bandas y mancuernas (tren superior)','sup',[['Flexiones con lastre','lastre'],['Flexiones con banda','reps'],['Dominadas asistidas con banda','reps'],['Fondos asistidos con banda','reps'],['Remo a 1 brazo con banda','reps']]],
  ['Fuerza · variantes con lastre, bandas y unilaterales (tren inferior)','inf',[['Sentadilla con lastre','lastre'],['Sentadilla goblet con mancuerna','peso'],['Sentadilla isométrica en pared','tiempo'],['Puente de glúteo a 1 pierna','reps'],['Peso muerto a 1 pierna con mancuerna','peso']]]
 ];
 var have={},prev={};LIB.forEach(function(g){g[2].forEach(function(x){have[nrm(x[0])]=1;prev[nrm(x[0])]=1})});
 NEW.forEach(function(g){var items=g[2].filter(function(x){var k=nrm(x[0]);if(have[k])return false;have[k]=1;return true});
  if(!items.length)return;LIB.push([g[0],g[1],items]);
  if(typeof ZLIB!=='undefined'&&ZLIB[g[1]])items.forEach(function(x){ZLIB[g[1]].push(x[0])})});
 /* Clasificación por grupo muscular (gráficos): se amplían las palabras reconocidas, sin quitar ninguna. */
 if(typeof GR!=='undefined'){GR.forEach(function(r){var add={Core:'|gato|camello|cat-cow|extensiones lumbares',Hombros:'|vuelos posteriores|pajaros|elevaciones en [yt]\\b|rotaciones externas',Piernas:'|cmj|countermovement|box jump|drop jump|broad jump|pogo|multisalto|sentadillas explosivas',Glúteos:''}[r[0]];
   if(add)r[2]=new RegExp(r[2].source+add)})}
 /* ---------- 2) Campos que se muestran según el ejercicio ---------- */
 var FD={
  rir:{l:'RIR (repeticiones que te quedaron)',min:0,max:10,step:1,ph:'Ej: 2',u:'RIR'},
  alt:{l:'Altura de salto (cm)',min:0,max:200,step:0.5,ph:'Ej: 38',u:'altura de salto',cm:1},
  dist:{l:'Distancia de salto (cm)',min:0,max:1000,step:1,ph:'Ej: 210',u:'distancia',cm:1},
  caida:{l:'Altura de caída (cm)',min:0,max:200,step:1,ph:'Ej: 30',u:'altura de caída',cm:1},
  cajon:{l:'Altura del cajón (cm)',min:0,max:200,step:1,ph:'Ej: 50',u:'cajón',cm:1},
  cont:{l:'Tiempo de contacto con el suelo (ms, si lo mides)',min:0,max:2000,step:1,ph:'Ej: 180',u:'contacto',ms:1},
  tej:{l:'Tiempo de ejecución (seg, si corresponde)',min:0,max:3600,step:1,ph:'Ej: 30',u:'tiempo',s:1},
  obs:{l:'Observaciones técnicas',txt:1,max:300,ph:'Ej: sin compensar la zona lumbar'}};
 var P={}; function def(names,f,o){names.forEach(function(n){P[nrm(n)]=Object.assign({f:f,hideRpe:false},o||{})})}
 def(['Superman'],['obs'],{hideRpe:true});
 def(['Bird Dog','Dead Bug','Plancha lateral','Plancha con apoyo unilateral','Extensiones lumbares'],['obs']);
 def(['Gato-Camello (Cat-Cow)'],['tej','obs'],{hideRpe:true,obsL:'Observaciones de movilidad'});
 def(['Vuelos posteriores con mancuernas','Vuelos posteriores con bandas','Elevaciones en Y','Elevaciones en T','Pájaros inclinados','Rotaciones externas de hombro'],['rir']);
 def(['Box Jump'],['cajon'],{hideRpe:true});
 def(['Drop Jump'],['caida','cont'],{hideRpe:true});
 def(['Countermovement Jump (CMJ)','Saltos explosivos'],['alt']);
 def(['Broad Jump','Saltos alternados','Multisaltos','Saltos laterales'],['dist']);
 def(['Saltos unipodales'],['alt','dist']);
 def(['Saltos con rebote'],['alt','cont']);
 def(['Saltos de tobillo (Pogos)'],['cont']);
 def(['Lanzamientos de balón medicinal'],['dist']);
 def(['Flexiones explosivas','Flexiones con despegue','Fondos explosivos','Sentadillas explosivas'],['obs']);
 function prof(name){var p=P[nrm(name)];if(p)return p;
  if(!prev[nrm(name)]&&/salto|jump|pogo/.test(nrm(name)))return{f:['alt','dist'],hideRpe:false};return null}
 window.xfProf=prof;
 function dv(id,lg,k){var d=(window.U&&U.dr)||{};if(d[id]!==undefined)return d[id];return(lg&&lg[k]!=null&&lg[k]!=='')?lg[k]:''}
 function box(e,i,lg){var p=prof(e.name);if(!p||!p.f.length)return '';var a='',t='';
  p.f.forEach(function(k){var d=FD[k],id='zz_'+k+i,v=esc(String(dv(id,lg,k)));
   if(d.txt)t+='<label for="'+id+'">'+esc(p.obsL||d.l)+'</label><textarea id="'+id+'" maxlength="'+d.max+'" style="min-height:60px;margin-bottom:8px" placeholder="'+esc(d.ph)+'">'+v+'</textarea>';
   else a+='<div><label for="'+id+'">'+d.l+'</label><input id="'+id+'" type="number" inputmode="decimal" min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" placeholder="'+esc(d.ph)+'" value="'+v+'"></div>'});
  return '<div class="xf">'+(a?'<div class="g2">'+a+'</div>':'')+t+'</div>'}
 window.xfRead=function(e,i){var p=prof(e.name),f={},err='';if(!p)return{f:f,err:''};
  p.f.forEach(function(k){if(err)return;var d=FD[k],el=document.getElementById('zz_'+k+i);if(!el)return;var raw=String(el.value).replace(',','.').trim();
   if(d.txt){if(raw)f[k]=raw.slice(0,d.max);return}
   if(raw==='')return;var n=parseFloat(raw);if(!(n>=d.min&&n<=d.max)){err='El campo «'+d.l.replace(/ \(.*\)$/,'')+'» debe estar entre '+d.min+' y '+d.max+'.';return}f[k]=Math.round(n*100)/100});
  return{f:f,err:err}};
 window.xfTxt=function(l){if(!l)return '';var p=prof(l.ex),o=[];if(!p)return '';
  p.f.forEach(function(k){var d=FD[k],v=l[k];if(v==null||v==='')return;
   if(k==='obs')o.push((p.obsL||'Observaciones')+': '+String(v));else if(k==='rir')o.push('RIR '+v);else o.push(d.u+' '+v+(d.cm?' cm':d.ms?' ms':d.s?' s':''))});
  return o.length?'<span class="un nb mt">'+o.map(esc).join(' · ')+'</span>':''};
 /* ---------- 3) Conexión con la tarjeta y con el guardado existentes ---------- */
 var _card=window.card;
 window.card=function(e,i){var h=_card(e,i),p=prof(e&&e.name);if(!p)return h;
  var lg=S.logs.filter(function(l){return l.ex===e.name&&l.d===U.rd})[0],rx=/<label>Esfuerzo percibido[\s\S]*?<p class="rpe-t"[^>]*>[\s\S]*?<\/p>/,m=h.match(rx);
  if(p.hideRpe&&m)h=h.replace(rx,'');
  var ins=box(e,i,lg);if(ins){var at=h.indexOf('<label>Esfuerzo percibido');if(at<0)at=h.lastIndexOf('<button class="ok" data-s=');h=h.slice(0,at)+ins+h.slice(at)}
  if(lg){var tx=window.xfTxt(lg);if(tx){var z=h.lastIndexOf('</div>');h=h.slice(0,z)+tx+h.slice(z)}}
  return h};
 var _mr=window.modRead;
 window.modRead=function(e,i){var r=_mr(e,i);if(r&&r.err)return r;var x=window.xfRead(e,i);
  if(x.err)return{f:(r&&r.f)||{},err:x.err};if(!Object.keys(x.f).length)return r;
  r=r||{f:{}};r.f=Object.assign({},r.f,x.f);r.err='';return r};
 var _mk=window.mkLog;
 window.mkLog=function(e,ss,rpe,ex){var o=_mk(e,ss,rpe,ex),i=S.routine.indexOf(e);
  if(i>=0&&U.dr)Object.keys(U.dr).forEach(function(q){if(new RegExp('^zz_[a-z]+'+i+'$').test(q))delete U.dr[q]});return o};
 document.addEventListener('input',function(ev){var id=ev.target.id||'';if(/^zz_[a-z]+\d+$/.test(id)){U.dr=U.dr||{};U.dr[id]=ev.target.value}});
})();
