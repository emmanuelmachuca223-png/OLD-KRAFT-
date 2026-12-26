/* OLD KRAFT · Progreso por ejercicio (solo lectura de alumnos.data.logs) */
(function (g) {
  const num = v => Number(v) || 0;
  const fmt = v => (Math.round(v * 10) / 10).toLocaleString('es-CL');
  const unidad = e => e.tipo === 'tiempo' ? 's' : (e.tipo === 'peso' || e.tipo === 'lastre') ? 'kg' : 'reps';
  const series = l => (Array.isArray(l.ss) && l.ss.length ? l.ss : [[l.kg, l.type === 'tiempo' ? l.sec : l.reps]])
    .map(s => ({ kg: num(s[0]), n: num(s[1]), ll: num(l.ll), ay: num(l.as), ne: num(l.ne), c: num(s[0]) + num(l.ll) - num(l.as) })).filter(s => s.n > 0);
  const valor = (tipo, s) => (tipo === 'peso' || tipo === 'lastre') ? s.kg : s.n;
  const mejorDe = (tipo, lista) => lista.reduce((a, b) =>
    (tipo === 'tiempo' ? (b.n - a.n || b.c - a.c) : (b.c - a.c || b.n - a.n)) > 0 ? b : a);

  /* Agrupa por nombre escrito + tipo + modalidad: nunca mezcla distintos */
  function agrupar(logs) {
    const m = new Map();
    (logs || []).forEach(l => {
      const nombre = String(l.ex || '').trim(), ss = series(l);
      if (!nombre || !l.d || !ss.length) return;
      const k = JSON.stringify([nombre, l.type || 'reps', l.mod || '']);
      if (!m.has(k)) m.set(k, { k, nombre, tipo: l.type || 'reps', mod: l.mod || '', ses: [] });
      m.get(k).ses.push({ d: l.d, bw: num(l.bw), rpe: num(l.rpe) || null, ss });
    });
    m.forEach(e => e.ses.sort((a, b) => a.d.localeCompare(b.d)));
    return [...m.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  const extra = s => (s.ll ? ` · lastre ${fmt(s.ll)} kg` : '') + (s.ay ? ` · ayuda ${fmt(s.ay)} kg` : '') + (s.ne ? ` · excéntrica ${fmt(s.ne)} s` : '');
  const marca = (e, s) => (e.tipo === 'tiempo' ? `${s.n} s${s.kg ? ' · ' + fmt(s.kg) + ' kg' : ''}`
    : (e.tipo === 'peso' || e.tipo === 'lastre') ? `${fmt(s.kg)} kg × ${s.n}`
    : e.tipo === 'banda' && s.kg ? `${s.n} reps · banda ${fmt(s.kg)}` : `${s.n} reps`) + extra(s);
  const dif = (a, b, u) => `${b >= a ? '+' : ''}${fmt(b - a)} ${u}` + (a > 0 ? ` (${b >= a ? '+' : ''}${fmt((b - a) / a * 100)} %)` : '');

  function resumen(e) {
    const tops = e.ses.map(x => mejorDe(e.tipo, x.ss));
    const primera = tops[0], ultima = tops[tops.length - 1], mejor = mejorDe(e.tipo, tops);
    let cambio = 'Se necesitan al menos 2 sesiones';
    if (tops.length > 1) {
      const a = primera, b = mejor, conKg = e.tipo === 'peso' || e.tipo === 'lastre';
      cambio = e.tipo === 'banda' ? 'Con banda no se calcula porcentaje'
        : conKg ? (a.c !== b.c ? dif(a.c, b.c, 'kg') : dif(a.n, b.n, 'reps'))
        : a.c !== b.c ? `${marca(e, a)} → ${marca(e, b)}`
        : dif(a.n, b.n, unidad(e));
    }
    return { primera, ultima, mejor, cambio };
  }

  /* Epley, solo 1 a 10 reps. En lastre requiere peso corporal */
  function rm(e) {
    if (e.tipo !== 'peso' && !(e.tipo === 'lastre' && /dominad|fondo/i.test(e.nombre))) return null;
    let top = null;
    e.ses.forEach(x => x.ss.forEach(s => {
      if (s.n > 10 || (e.tipo === 'lastre' ? !x.bw : !s.kg)) return;
      const carga = s.c + (e.tipo === 'lastre' ? x.bw : 0);
      const est = s.n === 1 ? carga : carga * (1 + s.n / 30);
      if (!top || est > top.total) top = { total: est, lastre: e.tipo === 'lastre' ? est - x.bw : null };
    }));
    return top;
  }

  const lunes = d => { const f = new Date(d + 'T12:00:00Z'); f.setUTCDate(f.getUTCDate() - (f.getUTCDay() + 6) % 7); return f.toISOString().slice(0, 10); };
  function porPeriodo(e, modo, ciclos) {
    const m = new Map();
    e.ses.forEach(x => {
      let k = modo === 'mes' ? x.d.slice(0, 7) : lunes(x.d);
      if (modo === 'ciclo') {
        const c = (ciclos || []).find(c => x.d >= c.inicio && x.d <= c.fin);
        k = c ? (c.nombre || 'Ciclo ' + c.numero) : 'Fuera de ciclo';
      }
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(...x.ss);
    });
    return [...m].map(([k, ss]) => ({ k, top: mejorDe(e.tipo, ss) }));
  }

  const CSS = `.okp{background:#0E0E10;color:#F4F4F5;font:15px system-ui,sans-serif;padding:16px;max-width:520px;margin:auto}
.okp select{width:100%;height:46px;margin:6px 0;background:#17171A;color:#F4F4F5;border:1px solid #FF7A00;border-radius:10px;padding:0 10px}
.okp .c{background:#17171A;border-radius:12px;padding:14px;margin:10px 0}.okp .m{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
.okp .m .c{padding:10px 4px;margin:0}.okp small{color:#A1A1AA}.okp .g{display:flex;align-items:flex-end;gap:6px;height:190px;overflow-x:auto}
.okp .b{flex:1 0 46px;text-align:center;font-size:11px}.okp .b i{display:block;background:#FF7A00;border-radius:5px 5px 0 0}
.okp table{width:100%;border-collapse:collapse;font-size:13px}.okp td{padding:6px 2px;border-top:1px solid #2A2A2E}`;

  function mount(el, sb, id) {
    let datos = [], ciclos = [], sel = '', meses = 3, modo = 'semana';
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const op = (v, t, s) => `<option value="${esc(v)}"${String(v) === String(s) ? ' selected' : ''}>${esc(t)}</option>`;
    function pintar() {
      const e = datos.find(x => x.k === sel) || datos[0];
      if (!e) { el.innerHTML = `<style>${CSS}</style><div class="okp">Sin datos suficientes. Registra tu primer entrenamiento.</div>`; return; }
      sel = e.k;
      const r = resumen(e), est = rm(e), desde = new Date(); desde.setMonth(desde.getMonth() - meses);
      const lim = meses ? desde.toISOString().slice(0, 10) : '';
      const ses = e.ses.filter(x => x.d >= lim);
      const per = porPeriodo({ ...e, ses }, modo, ciclos), max = Math.max(1, ...per.map(p => valor(e.tipo, p.top)));
      const rep = datos.filter(x => x.nombre === e.nombre).length > 1;
      el.innerHTML = `<style>${CSS}</style><div class="okp"><h2>Mi progreso</h2>
<select data-s="sel">${datos.map(x => op(x.k, x.nombre + (datos.filter(y => y.nombre === x.nombre).length > 1 ? ` (${x.tipo} ${x.mod})` : ''), e.k)).join('')}</select>
<select data-s="meses">${[[1, '1 mes'], [3, '3 meses'], [6, '6 meses'], [0, 'Todo']].map(o => op(o[0], o[1], meses)).join('')}</select>
<select data-s="modo">${['semana', 'mes', 'ciclo'].map(o => op(o, 'Comparar por ' + o, modo)).join('')}</select>
<div class="m">${[['Primera', r.primera], ['Última', r.ultima], ['Mejor', r.mejor]].map(m => `<div class="c"><small>${m[0]}</small><br><b>${marca(e, m[1])}</b></div>`).join('')}</div>
<div class="c"><b style="font-size:20px;color:#3DDC84">${r.cambio}</b><br><small>Primera marca vs. mejor marca, todo el historial</small></div>
<div class="c"><b>Mejor serie (${unidad(e)})</b><div class="g">${per.length ? per.map(p => `<div class="b">${marca(e, p.top)}<i style="height:${valor(e.tipo, p.top) / max * 120}px"></i><small>${esc(modo === 'semana' ? p.k.slice(5) : p.k)}</small></div>`).join('') : 'Sin registros en este período'}</div></div>
${est ? `<div class="c">1RM estimado: <b>${fmt(est.total)} kg</b>${est.lastre === null ? '' : `<br><small>Total con peso corporal. Lastre equivalente: ${fmt(est.lastre)} kg</small>`}</div>` : ''}
<div class="c"><b>Historial</b><table>${ses.slice().reverse().map(x => `<tr><td>${esc(x.d)}</td><td>${x.ss.map(s => marca(e, s)).join('<br>')}</td><td><small>${x.rpe ? 'Esfuerzo ' + x.rpe : ''}</small></td></tr>`).join('')}</table></div></div>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => {
        if (s.dataset.s === 'sel') sel = s.value; else if (s.dataset.s === 'meses') meses = +s.value; else modo = s.value;
        pintar();
      });
    }
    async function cargar() {
      const [a, c] = await Promise.all([
        sb.from('alumnos').select('data').eq('id', id).maybeSingle(),
        sb.from('ciclos').select('numero,nombre,inicio,fin').eq('alumno_id', id)]);
      if (a.error) { el.textContent = 'No se pudieron cargar tus datos. Revisa tu conexión.'; return; }
      datos = agrupar(a.data && a.data.data.logs); ciclos = c.data || []; pintar();
    }
    cargar();
    sb.channel('okp-' + id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'alumnos', filter: 'id=eq.' + id }, cargar).subscribe();
  }

  const api = { agrupar, resumen, rm, porPeriodo, mount };
  if (typeof module !== 'undefined') module.exports = api; else g.OKProgreso = api;
})(this);
