/* Old Kraft · lenguaje del perfil «Persona: Salud y bienestar» (etapa 4)
   Solo cambia la PRESENTACIÓN: se suman reglas a la lista FR que la app ya usa (fr/simplifyDom) para el alumno de Salud.
   El perfil Deportista no se toca. No cambia datos, mediciones ni registros históricos. */
(function(){
 if(window.__okPerfil||typeof FR==='undefined'||!Array.isArray(FR))return;window.__okPerfil=1;
 var R=[
  ['Mi mes de entrenamiento','Mi mes de actividad física'],
  ['Periodización del mes','Plan del mes'],
  ['Mi evolución','Evolución de mi condición física'],
  ['Modelo de carga del mes','Evolución de la condición física del mes'],
  ['Esfuerzo y RIR reales por semana','Tolerancia al esfuerzo y repeticiones de reserva por semana'],
  ['Fuerza estimada (1RM)','Desarrollo de la fuerza (estimado)'],
  ['Kg (fuerza estimada)','Kg (desarrollo de la fuerza)'],
  ['Días entrenados','Días de actividad física'],
  ['Mejora promedio','Progreso físico promedio'],
  ['Esfuerzo promedio','Tolerancia al esfuerzo promedio'],
  ['Esfuerzo prom.','Tolerancia al esfuerzo'],
  ['Esfuerzo por ejercicio','Tolerancia al esfuerzo por ejercicio'],
  ['Esfuerzo percibido','Tolerancia al esfuerzo'],
  ['Récords personales','Mis mejores marcas'],
  ['Progresión de este ejercicio','Evolución de este ejercicio'],
  ['Intensidad plan','Exigencia planificada'],['Intensidad real','Exigencia real'],['Intensidad promedio','Exigencia promedio'],
  ['Int. plan','Exigencia plan'],['Int. real','Exigencia real'],
  ['Tonelaje añadido','Peso total añadido'],['Tonelaje','Peso total movido'],
  ['Rendimiento','Condición física']
 ];
 function esc(t){return t.replace(/[().+?*\[\]\\$^|{}]/g,'\\$&')}
 Array.prototype.unshift.apply(FR,R.map(function(q){return [new RegExp('(^|[^A-Za-zÀ-ÿ])'+esc(q[0])+'(?![A-Za-zÀ-ÿ])','g'),q[1]]}));
})();
