/* Old Kraft · escritura estable (etapa 1)
   Problema: draw() reconstruye toda la pantalla y lo llaman procesos automáticos (actualizaciones de
   Supabase, sondeo de 60 s, solicitudes de acceso, carga del historial). Si eso ocurre mientras escribes,
   el campo pierde el foco, el cursor y, en algunos campos, el texto aún no guardado.
   Solución: este archivo solo envuelve draw(). No toca datos, Supabase ni el guardado.
   - Redibujo provocado por un toque o cambio del usuario: pasa igual, sin demora.
   - Redibujo automático mientras hay un campo activo: se pospone hasta que sueltes el campo.
   - Si de todas formas se redibuja con un campo activo, se restauran texto, foco y cursor. */
(function(){
 if(window.__okEstable||typeof window.draw!=='function')return;
 window.__okEstable=1;
 var orig=window.draw,lastTap=0,lastType=0,pressing=false,pend=false,iv=null,IDLE_MAX=90000;
 function now(){return Date.now()}
 function isField(el){
  if(!el||!el.tagName)return false;var t=el.tagName;
  if(t==='TEXTAREA')return true;
  if(t!=='INPUT')return false;
  return /^(text|number|tel|url|email|search|password)$/i.test(el.type||'text')}
 function editing(){var a=document.activeElement;return isField(a)&&!!document.getElementById('view')&&document.getElementById('view').contains(a)}
 function snapshot(){
  var a=document.activeElement;if(!editing()||!a.id)return null;
  var s={id:a.id,tag:a.tagName,type:a.type,val:a.value,y:window.scrollY,tab:(document.getElementById('view')||{}).getAttribute&&document.getElementById('view').getAttribute('data-tab')};
  try{s.a=a.selectionStart;s.b=a.selectionEnd;s.d=a.selectionDirection}catch(e){}
  return s}
 function restore(s){
  if(!s)return;
  var v=document.getElementById('view'),el=document.getElementById(s.id);
  if(!el||el.tagName!==s.tag||(v&&s.tab!==v.getAttribute('data-tab')))return;
  try{if(el.value!==s.val&&s.tag!=='SELECT')el.value=s.val;else if(s.tag==='SELECT'&&el.value!==s.val)el.value=s.val}catch(e){}
  try{el.focus({preventScroll:true})}catch(e){try{el.focus()}catch(x){}}
  try{if(s.a!=null&&el.setSelectionRange)el.setSelectionRange(s.a,s.b,s.d);else if(el.tagName==='INPUT'){var vv=el.value;el.value='';el.value=vv}}catch(e){}
  try{window.scrollTo(0,s.y)}catch(e){}}
 function run(self,args){
  pend=false;if(iv){clearInterval(iv);iv=null}
  var s=snapshot(),r=orig.apply(self,args);restore(s);return r}
 function watch(){
  if(iv)return;
  iv=setInterval(function(){
   if(!pend){clearInterval(iv);iv=null;return}
   if(pressing||now()-lastTap<600)return;
   if(editing()&&now()-lastType<IDLE_MAX)return;
   run(window,[])},300)}
 window.draw=function(){
  if(editing()&&!pressing&&now()-lastTap>450){pend=true;watch();return}
  return run(this,arguments)};
 var cap=true,D=document;
 ['pointerdown','touchstart','mousedown'].forEach(function(e){D.addEventListener(e,function(ev){if(isField(ev.target))return;pressing=true;lastTap=now();setTimeout(function(){pressing=false},3000)},cap)});
 ['pointerup','touchend','touchcancel','pointercancel','mouseup'].forEach(function(e){D.addEventListener(e,function(ev){if(isField(ev.target))return;lastTap=now();setTimeout(function(){pressing=false},350)},cap)});
 ['click','change'].forEach(function(e){D.addEventListener(e,function(ev){if(isField(ev.target))return;lastTap=now()},cap)});
 ['input','keydown','compositionupdate'].forEach(function(e){D.addEventListener(e,function(){lastType=now()},cap)});
})();
