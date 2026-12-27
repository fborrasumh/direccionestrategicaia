/* ══ DirecciónEstrategicaIA v2.0: interfaz. El contenido son datos (curriculum, sim, consejo, conversa, auditoria) y la lógica
   que decide (motor, simulador, recuento de ideas, cifras, voto, corrección) es pura y determinista. ══ */
const STEPS = ['Inicio', 'Práctica', 'Laboratorio', 'Consejo', 'Conversaciones', 'Auditoría', 'Progreso'];
const HUBS = ['Profesorado'];
const NAV = [['Empezar por la práctica', 'Todo funciona sin clave de IA.'], ['Siguiente: laboratorio', 'La ruta se recalcula tras cada respuesta.'], ['Siguiente: consejo', 'Completa los tres años para tener un expediente.'], ['Siguiente: conversaciones', 'Habla o escribe. El código comprueba tus cifras.'], ['Siguiente: auditoría', 'Pregunta antes de proponer.'], ['Siguiente: progreso', 'También cuentan las falsas alarmas.'], ['Volver al inicio', 'Exporta tu progreso si tu profesorado te lo pide.']];
const RENDER = {0: pintaInicio, 1: pintaPrac, 2: pintaLab, 3: pintaCon, 4: pintaCv, 5: pintaAud, 6: pintaProg, 7: pintaProf};
const GLOS = [
  ['¿Cómo vota el consejo?', 'Cada consejero necesita oír tres argumentos. El código los busca en lo que dices (por palabras clave, en frases de al menos diez palabras). Con dos o tres vota a favor; con uno se abstiene; sin ninguno vota en contra. Finanzas baja un escalón si alguna cifra que diste sobre un indicador no coincide con tu expediente. Se aprueba con mayoría de votos a favor.'],
  ['¿Qué comprueba el código en mis cifras?', 'Compara cada cifra con las de tu expediente. «Coincide» significa que está en él; «no coincide», que hablabas de un indicador y el valor es otro; «no está», que no sale del expediente: tendrás que explicar de dónde viene. Una meta futura también puede aparecer como «no coincide».'],
  ['¿De dónde salen los resultados del laboratorio?', 'De un modelo sencillo con coeficientes inventados para enseñar tres ideas: ajuste con la estrategia, efectos con retardo y prácticas que se refuerzan. No predice lo que pasaría en una empresa real y no hay una única solución buena.'],
  ['¿Qué hace la IA?', 'Es opcional y usa tu propia clave. Hace que consejeros y personajes hablen de forma natural y a partir de lo que dices, comenta tu defensa y escribe informes nuevos para auditar. No vota ni pone nota: el código descarta sus preguntas si inventan cifras o citas y solo cuenta un argumento que encuentre la IA si la cita aparece de verdad en lo que dijiste.'],
  ['Voz', 'El micrófono usa el reconocimiento del navegador (Chrome o Edge; en otros puede no funcionar). En Chrome y Edge el audio puede procesarse en servidores de Google o Microsoft. Las voces las pone tu sistema. Todo se puede hacer escribiendo.'],
  ['¿Cómo se elige la siguiente pregunta?', 'Primero, una pregunta de cada bloque. Después vuelven las que fallaste y el resto se dedica al bloque con menos dominio, alternando bloques. Se busca una pregunta con alrededor de un 70 % de probabilidad de acierto. El dominio es una estimación (modelo de Elo) que baja si pasan días sin practicar.'],
  ['Evidencia en la que se basa', 'Aprendizaje con simulación en educación superior: metaanálisis de Chernikova et al. (2020), Review of Educational Research, doi:10.3102/0034654320933544. Práctica de recuperación: Roediger y Karpicke (2006), doi:10.1111/j.1467-9280.2006.01693.x. Espaciado: Cepeda et al. (2006), doi:10.1037/0033-2909.132.3.354. Intercalado: Rohrer y Taylor (2007), doi:10.1007/s11251-007-9015-8. Que estos principios funcionen en general no demuestra que esta app mejore el aprendizaje: eso no se ha estudiado.'],
  ['Privacidad', 'Todo se guarda solo en este navegador. La exportación lleva un seudónimo aleatorio y no incluye lo que dijiste o escribiste. Con clave de IA, lo que sale hacia tu proveedor lleva enmascarados correos, teléfonos e identificadores.'],
  ['Las preguntas y los casos', 'Cuatro preguntas vienen de la versión 1.0, revisadas por su autor. Las demás, los casos, los personajes y los informes se han redactado con IA para la versión 2.0 y están pendientes de revisión por el profesorado. Si ves un error, díselo.']
];
const KEYP = () => 'curr_' + ((CURR.asignatura && CURR.asignatura.codigo) || 'x');
const seudo = () => 'E-' + Array.from(crypto.getRandomValues(new Uint8Array(3))).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
const BASE = () => ({ev: [], seud: '', resp: null, sel: null, ia: {}, act: [], lab: null, exp: null, con: null, cv: null, aud: null, op: {leer: true, manos: false}});
let S = BASE(), ENVIO_OK = false, ENVIO_NO = false, ocupado = false;
const itemsL = () => currEn(LANG).items, itemDe = id => itemsL().find(i => i.id === id), raDe = id => { const r = CURR.ra.find(r => r.id === id); return r ? {id, texto: L(r.tx)} : {id, texto: ''}; };
const pct = x => x == null ? '—' : Math.round(x * 100) + ' %';
const n1 = v => Number(v).toLocaleString(locale(), {maximumFractionDigits: 1});
const dinero = v => t('{0} millones $', (v / 1000).toLocaleString(locale(), {maximumFractionDigits: v < 1000 ? 2 : 1}));
const conU = (v, u) => n1(v) + (u ? ' ' + u : '');
const apunta = o => { S.act.push({t: Date.now(), ...o}); };
const btn = (id, txt, ic, cl = 'btn-primary', ex = '') => `<button class="btn ${cl}" id="${id}" type="button" ${ex}>${ic ? ico(ic) : ''}<span>${esc(txt)}</span></button>`;

/* ── 0 · inicio ── */
function pintaInicio() {
  $('asigInfo').innerHTML = `<h3>${esc(CURR.asignatura.nombre)}</h3><p class="help">${esc(CURR.asignatura.universidad)}</p>
    <p><b>${esc(t('Objetivo general de la guía'))}:</b> <span lang="es">${esc(CURR.objetivo)}</span></p>
    <p class="help">${esc(t('El laboratorio y el consejo entrenan el proyecto final (40 % de la evaluación en la guía) y el análisis de casos (20 %); la práctica, el examen escrito (30 %).'))}</p>`;
  $('inicioProj').textContent = S.act.length || S.ev.length ? t('Llevas {0} preguntas respondidas y {1} actividades en este navegador.', S.ev.length, S.act.length) : '';
}
$('btnStart').onclick = () => go(2); $('btnProf').onclick = () => go(7);
$$('[data-ir]').forEach(b => b.onclick = () => go(+b.dataset.ir));

/* ── 1 · práctica ── */
function motivoTxt(s) {
  return {
    diagnostico: t('Diagnóstico: primera pregunta del bloque {0}.', s.ra),
    repaso_error: t('Repaso: fallaste esta pregunta hace unas cuantas. Recuperarla de memoria afianza lo aprendido.'),
    ra_debil: t('{0} es el bloque donde tu dominio es más bajo ({1}).', s.ra, pct(s.dominio)),
    intercalado: t('Intercalado: alternar bloques ayuda a distinguir cuándo se aplica cada cosa.'),
    mantener: t('Dominas todo lo practicado: repasas {0} para no olvidarlo.', s.ra)
  }[s.motivo] || '';
}
function actual() { if (!(S.sel && itemDe(S.sel.item))) S.sel = siguiente(CURR, S.ev, Date.now()); return S.sel; }
function pintaPrac() {
  const s = actual(), it = itemDe(s.item), r = raDe(it.ra), res = S.resp;
  $('pracBox').innerHTML = `<p class="de-meta">${esc(t('{0} respuestas', S.ev.length))}</p><p class="pr-porque">${ico('bulb')}<span><b>${esc(t('Por qué te toca esta'))}:</b> ${esc(motivoTxt(s))}</span></p>
    <p class="pr-ra"><span class="fa-chip">${esc(r.id)}</span> ${esc(r.texto)} <span class="fa-chip">${esc(t('bloom.' + it.bloom))}</span></p>
    <fieldset class="pr-q" ${res ? 'disabled' : ''}><legend>${esc(it.enunciado)}</legend>${it.opciones.map((o, k) => `<label class="pr-op${res ? (k === it.correcta ? ' pr-bien' : k === res.op ? ' pr-mal' : '') : ''}"><input type="radio" name="op" value="${k}" ${res && res.op === k ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>
    <div class="pr-fb" aria-live="polite">${res ? `<div class="${res.ok ? 'okbox' : 'aviso'}"><b>${esc(res.ok ? t('¡Correcto!') : t('No es correcta. La respuesta es: {0}', it.opciones[it.correcta]))}</b><p>${esc(it.explicacion)}</p></div>${it.rev ? '' : `<p class="help">${esc(t('Pregunta pendiente de revisión por el profesorado.'))}</p>`}
      ${S.ia[it.id + LANG] ? `<div class="pr-iaexp"><p class="help">${esc(t('Explicación ampliada generada por IA: puede contener errores.'))}</p>${md(S.ia[it.id + LANG])}</div>` : ''}` : ''}</div>
    <div class="actions">${res ? btn('pSig', t('Siguiente pregunta'), 'right') + (S.ia[it.id + LANG] ? '' : btn('pIA', t('Explícamelo con IA'), 'sparkles', 'btn-ghost')) : btn('pComp', t('Comprobar'), 'check')}</div><p class="help" id="pEst" role="status"></p>`;
  if (res) {
    $('pSig').onclick = () => { S.resp = null; S.sel = null; guarda(); pintaPrac(); $('pracBox').querySelector('input').focus(); };
    if ($('pIA')) $('pIA').onclick = () => explicaIA(it, res);
  } else $('pComp').onclick = async () => {
    const v = document.querySelector('input[name="op"]:checked'); if (!v) return toast(t('Elige una opción'));
    const op = +v.value, ok = op === it.correcta; S.ev.push({t: Date.now(), item: it.id, ok, op}); S.resp = {op, ok}; await guardaYa(); pintaPrac(); $('pSig').focus();
  };
}
async function explicaIA(it, res) {
  if (!pideClave()) return; const X = k => String.fromCharCode(65 + k);
  const p = `Una persona que estudia ${CURR.asignatura.nombre} ha respondido una pregunta de opción múltiple. Explícale, en 4-6 frases claras, por qué la respuesta correcta lo es y, si se equivocó, qué confusión suele llevar a la opción que eligió. No añadas preguntas ni datos innecesarios.\n${INSTR_IDIOMA()}\n\nPREGUNTA: ${it.enunciado}\nOPCIONES: ${it.opciones.map((o, k) => X(k) + ') ' + o).join(' | ')}\nCORRECTA: ${X(it.correcta)}\nELEGIDA: ${X(res.op)}\nEXPLICACIÓN DE LA APP: ${it.explicacion}`;
  if (!(await pideEnvio(p, 0))) return; $('pEst').innerHTML = '<span class="spin"></span> ' + esc(t('Pidiendo la explicación…'));
  try { S.ia[it.id + LANG] = await llm([{role: 'user', content: p}], {max: 900}); await guardaYa(); if (step === 1) pintaPrac(); } catch (e) { if ($('pEst')) $('pEst').textContent = e.message; }
}
/* aviso previo al envío (una vez por sesión) */
let envioRes = null;
function pideEnvio(tx, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales.', nf(tx.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('No menciones a personas ni empresas reales.'))} ${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = tx.slice(0, 3000); $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

/* ── 2 · laboratorio ── */
const NOTA = {
  rechazo: 'Compraste tecnología sin capacitar: parte de la plantilla la rechazó y el clima bajó.',
  puerta: 'Contrataste mucho sin capacitar: parte de quienes entraron se fueron antes de un año.',
  sincarrera: 'Contrataste mucho sin ofrecer carrera: aumentó la rotación.',
  sinergia: 'La tecnología multiplicó el efecto de la capacitación: dos prácticas que se refuerzan.',
  retardo: 'La capacitación del año pasado sigue dando fruto: su efecto llega con retardo.',
  clima: 'Retroalimentar y dar flexibilidad a la vez sostuvo el clima.'
};
const dir = (a, b) => Math.abs(b - a) < 1 ? 'igual' : b > a ? 'sube' : 'baja';
const DIR = {sube: 'Sube', igual: 'Se queda igual', baja: 'Baja'};
function pintaLab() {
  const l = S.lab;
  if (!l) {
    $('labBox').innerHTML = `<div class="de-grid">${EMPRESAS.map(e => `<div class="de-caso"><h3>${esc(L(e.n))}</h3><p class="de-meta">${esc(L(e.sec))}</p><p><b>${esc(t('Estrategia'))}:</b> ${esc(L(e.est))}</p><p>${esc(L(e.ctx))}</p><button class="btn btn-primary" type="button" data-emp="${e.id}">${esc(t('Dirigir esta empresa'))}</button></div>`).join('')}</div><p class="help">${esc(t('Empresas ficticias. El mismo reparto da resultados distintos en cada una: ahí está el ajuste estratégico.'))}</p>`;
    $$('[data-emp]').forEach(b => b.onclick = () => { S.lab = {emp: b.dataset.emp, plan: [], pred: [], borr: VACIO(), pr: {}, tesis: ''}; guarda(); pintaLab(); window.scrollTo({top: 0}); }); return;
  }
  const e = EMP(l.emp), y = l.plan.length, fin = y >= ANIOS, sim = simula(e, l.plan), base = simula(e, SINPLAN(y)), k = sim.tray[y], ev = e.ev[y + 1];
  $('labBox').innerHTML = `<div class="card"><h3>${esc(L(e.n))}</h3><p><b>${esc(t('Estrategia'))}:</b> ${esc(L(e.est))}</p><p class="help">${esc(L(e.ctx))}</p>
      <ol class="de-anios">${[1, 2, 3].map(i => `<li class="${i <= y ? 'ok' : i === y + 1 ? 'now' : ''}">${esc(t('Año {0}', i))}${i <= y ? ' ✓' : ''}</li>`).join('')}</ol>
      ${y ? pintaResultado(e, l, sim, y) : ''}
      <div class="de-kpis">${KPIS.map(q => tarjetaKpi(q, sim.tray, base.tray)).join('')}</div>${y ? `<p class="de-ley"><span>${esc(t('Tu plan'))}</span><span>${esc(t('Si no se hace nada'))}</span></p>` : ''}</div>
    ${fin ? pintaExpediente(e, l) : `<div class="card"><h3>${esc(t('Decisiones del año {0}', y + 1))}</h3>${ev ? `<p class="de-suceso"><b>${esc(t('Este año'))}:</b> ${esc(L(ev.tx))}</p>` : ''}
      <div class="de-resto"><span id="labResto" role="status"></span><span class="de-pts" id="labPts" aria-hidden="true"></span></div>
      ${PALANCAS.map(p => `<div class="de-pal" style="--c:${p.col}"><label for="pl_${p.id}">${esc(L(p.n))} <span class="de-meta">${esc(t('tema {0}', p.tema))}</span></label><input type="range" id="pl_${p.id}" min="0" max="${PMAX}" step="1" value="${l.borr[p.id]}"><output for="pl_${p.id}" id="ou_${p.id}">${l.borr[p.id]}</output><small>${esc(L(p.d))}</small></div>`).join('')}
      <div class="de-pred"><div class="field"><label for="prRot">${esc(t('Antes de ejecutar: ¿qué hará la rotación?'))}</label>${selDir('prRot', l.pr.rot)}</div><div class="field"><label for="prComp">${esc(t('¿Y las competencias críticas cubiertas?'))}</label>${selDir('prComp', l.pr.comp)}</div></div>
      <div class="actions">${btn('labGo', t('Ejecutar el año {0}', y + 1), 'play')}${btn('labOtra', t('Cambiar de empresa'), '', 'btn-ghost')}</div></div>`}`;
  if (fin) return cableaExpediente(e, l);
  const resto = () => { const r = PRESU - gasto(l.borr); $('labResto').textContent = t('Te quedan {0} de {1} puntos (cada punto cuesta {2}).', r, PRESU, dinero(e.punto)); $('labPts').innerHTML = Array.from({length: PRESU}, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join(''); };
  resto();
  PALANCAS.forEach(p => { const s = $('pl_' + p.id); s.oninput = () => { const otros = gasto(l.borr) - l.borr[p.id]; let v = Math.min(+s.value, PRESU - otros); if (v < +s.value) toast(t('No queda presupuesto: baja otra línea.')); s.value = v; l.borr[p.id] = v; $('ou_' + p.id).textContent = v; resto(); guarda(); }; });
  $('prRot').onchange = () => { l.pr.rot = $('prRot').value; }; $('prComp').onchange = () => { l.pr.comp = $('prComp').value; };
  $('labOtra').onclick = () => { if (l.plan.length && !confirm(t('¿Dejar esta empresa y empezar con otra?'))) return; S.lab = null; guarda(); pintaLab(); };
  $('labGo').onclick = async () => {
    if (!l.pr.rot || !l.pr.comp) { toast(t('Haz primero tus dos predicciones: comparar lo que esperabas con lo que pasa es lo que más enseña.'), 6000); return $(l.pr.rot ? 'prComp' : 'prRot').focus(); }
    l.plan.push({...l.borr}); l.pred.push({...l.pr}); l.pr = {};
    if (l.plan.length === ANIOS) { const x = expediente(e, l.plan); S.exp = {emp: l.emp, plan: l.plan, tesis: l.tesis}; apunta({tipo: 'lab', emp: l.emp, idx: x.idxF, base: x.idxS, plan: l.plan.map(p => PALANCAS.map(q => p[q.id]).join('')).join('-')}); }
    await guardaYa(); pintaLab(); window.scrollTo({top: 0, behavior: 'smooth'});
  };
}
const selDir = (id, v) => `<select id="${id}"><option value="">${esc(t('Elige…'))}</option>${Object.keys(DIR).map(d => `<option value="${d}"${v === d ? ' selected' : ''}>${esc(t(DIR[d]))}</option>`).join('')}</select>`;
function pintaResultado(e, l, sim, y) {
  const a = sim.tray[y - 1], b = sim.tray[y], pr = l.pred[y - 1], f = (k, n) => { const r = dir(a[k], b[k]); return `<li><b>${esc(n)}:</b> ${esc(t('predijiste «{0}» y pasó «{1}» ({2} → {3})', t(DIR[pr[k]]), t(DIR[r]), conU(a[k], '%'), conU(b[k], '%')))} ${r === pr[k] ? '✓' : '○'}</li>`; };
  return `<div class="okbox" role="status"><b>${esc(t('Qué pasó en el año {0}', y))}</b><ul class="fa-ul">${f('rot', L(KPIS[1].n))}${f('comp', L(KPIS[0].n))}${sim.notas[y - 1].map(n => `<li>${esc(t(NOTA[n]))}</li>`).join('')}</ul></div><div style="height:14px"></div>`;
}
/* tarjeta de indicador con dos trayectorias (plan y sin plan) */
function tarjetaKpi(q, A, B) {
  const n = A.length - 1, v = A[n][q.id], X = i => 8 + i * 58, Y = z => 74 - z * 0.66, li = (T, st) => `<polyline points="${T.map((o, i) => X(i) + ',' + Y(o[q.id]).toFixed(1)).join(' ')}" fill="none" ${st}/>`;
  const d = v - A[0][q.id], des = A.map((o, i) => t('año {0}: {1}', i, n1(o[q.id]))).join('; ');
  return `<div class="de-kpi"><h4>${esc(L(q.n))}</h4><b>${esc(conU(v, q.u))}</b>${n ? `<span class="de-delta">${d > 0 ? '+' : d < 0 ? '−' : ''}${esc(n1(Math.abs(d)))} ${esc(t('desde el inicio'))}</span><svg class="de-g" viewBox="0 0 190 92" role="img" aria-label="${esc(L(q.n) + '. ' + t('Tu plan') + ': ' + des)}"><line x1="8" y1="74" x2="182" y2="74" stroke="#D8E0E9"/>${li(B, 'stroke="#7C93AC" stroke-width="2" stroke-dasharray="4 4"')}${li(A, 'stroke="#E4572E" stroke-width="3" stroke-linejoin="round"')}${A.map((o, i) => `<circle cx="${X(i)}" cy="${Y(o[q.id]).toFixed(1)}" r="3.5" fill="#E4572E"/><text x="${X(i)}" y="88" font-size="10" fill="#4E6680" text-anchor="${i ? 'middle' : 'start'}">${i}</text>`).join('')}</svg>` : ''}</div>`;
}
function fichaExp(x, e) {
  const f = (a, b) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`;
  return `<dl>${KPIS.map(q => f(L(q.n), n1(x.ini[q.id]) + ' → ' + conU(x.fin[q.id], q.u))).join('')}${f(t('Rotación si no se hace nada'), conU(x.sin.rot, '%'))}${f(t('Inversión en {0} años', x.n), dinero(x.inv))}${f(t('Bajas evitadas'), nf(x.evitadas))}${f(t('Ahorro por bajas evitadas'), dinero(x.ahorro))}${f(t('Retorno (ahorro frente a inversión)'), n1(x.roi) + ' %')}${f(t('Índice de alineación'), n1(x.idx0) + ' → ' + n1(x.idxF))}${f(t('Línea con más peso'), L(PALANCAS.find(p => p.id === x.mayor).n) + ' · ' + x.cuota + ' %')}</dl>`;
}
function pintaExpediente(e, l) {
  const x = expediente(e, l.plan);
  return `<div class="card de-ficha"><h3>${esc(t('Tu expediente'))}</h3><p>${esc(t('Estas son las cifras que puedes defender ante el consejo.'))}</p>${fichaExp(x, e)}
    <p class="help">${esc(t('Índice de alineación: media de los cuatro indicadores, ponderada según la estrategia de esta empresa. Modelo didáctico con coeficientes inventados.'))}</p>
    <h4>${esc(t('Prueba de estrés: ¿aguanta tu plan si el entorno empeora?'))}</h4><div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(t('Escenario'))}</th><th>${esc(t('Tu plan'))}</th><th>${esc(t('Sin plan'))}</th></tr></thead><tbody>${x.estres.map(s => { const d = ESTRES.find(q => q.id === s.id); return `<tr><td><b>${esc(L(d.n))}</b>${s.id === x.peor ? ` <span class="fa-chip aviso">${esc(t('tu punto débil'))}</span>` : ''}<br>${esc(L(d.d))}</td><td>${n1(s.idx)}</td><td>${n1(s.base)}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="field" style="margin-top:16px"><label for="tesis">${esc(t('Tu tesis en una frase (la verás como ficha durante la defensa)'))}</label><textarea id="tesis" rows="2">${esc(l.tesis)}</textarea></div>
    <div class="actions">${btn('labCon', t('Defenderlo ante el consejo'), 'gavel')}${btn('labRe', t('Repetir con otro plan'), 'refresh', 'btn-ghost')}${btn('labOtra', t('Cambiar de empresa'), '', 'btn-ghost')}</div></div>`;
}
function cableaExpediente(e, l) {
  $('tesis').oninput = () => { l.tesis = $('tesis').value; if (S.exp && S.exp.plan === l.plan) S.exp.tesis = l.tesis; guarda(); };
  $('labCon').onclick = () => { S.exp = {emp: l.emp, plan: l.plan, tesis: l.tesis}; if (S.con && (S.con.fase === 'fin' || S.con.ej)) S.con = null; guarda(); go(3); };
  $('labRe').onclick = () => { S.lab = {emp: l.emp, plan: [], pred: [], borr: VACIO(), pr: {}, tesis: ''}; guarda(); pintaLab(); window.scrollTo({top: 0}); };
  $('labOtra').onclick = () => { S.lab = null; guarda(); pintaLab(); window.scrollTo({top: 0}); };
}

/* ── entrada común: escribir o hablar ── */
function entradaHtml(lbl, ph) {
  return `<div class="de-ent"><label class="de-l" for="eTxt">${esc(lbl)}</label><textarea id="eTxt" rows="4" placeholder="${esc(ph)}"></textarea>
    <div class="actions"><button class="btn btn-ghost" id="eMic" type="button" aria-pressed="false">${ico('mic')}<span>${esc(t('Hablar'))}</span></button>${btn('eGo', t('Responder'), 'right')}</div>
    <div class="de-ops"><label class="fa-chk"><input type="checkbox" id="eLeer" ${S.op.leer ? 'checked' : ''}> ${esc(t('Oír las voces'))}</label><label class="fa-chk"><input type="checkbox" id="eManos" ${S.op.manos ? 'checked' : ''}> ${esc(t('Manos libres: escucha al terminar la voz y envía tras una pausa'))}</label></div><p class="help" id="eEst" role="status"></p></div>`;
}
let segVoz = 0;
function cableaEntrada(enviar, lang) {
  segVoz = 0; const c = $('eTxt'), go1 = () => { const v = c.value.trim(); if (ocupado) return; if (!v) return toast(t('Escribe o di algo')); paraDictado(); enviar(v, segVoz); };
  $('eGo').onclick = go1; c.onkeydown = ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); go1(); } };
  const oye = () => { if ($('eMic') && !ocupado) dicta(c, $('eMic'), {lang, silencio: S.op.manos ? 3000 : 0, estado: $('eEst'), alFin: r => { segVoz += r.seg; if (S.op.manos && r.oido && $('eTxt') === c) go1(); }}); };
  $('eMic').onclick = oye; $('eLeer').onchange = () => { S.op.leer = $('eLeer').checked; if (!S.op.leer) calla(); guarda(); }; $('eManos').onchange = () => { S.op.manos = $('eManos').checked; guarda(); };
  return oye;
}
/* el personaje habla y, en manos libres, se abre el micrófono al terminar */
async function turnoVoz(txt, o, oye) { let fin = true; if (S.op.leer) fin = await habla(txt, o); if (fin && S.op.manos && SR && oye && document.body.contains($('eMic'))) oye(); }

/* ── 3 · consejo ── */
const PLANREF = {atr: 1, cap: 3, suc: 2, des: 2, tec: 1, flx: 1};
const expDe = () => { const e = EMP(S.exp.emp); return {e, x: expediente(e, S.exp.plan)}; };
const VOTO = {si: 'A favor', no: 'En contra', abst: 'Abstención'};
const HECHO = {rot: 'rotación', comp: 'competencias cubiertas', clima: 'clima', rel: 'puestos con relevo', idx: 'índice de alineación', inv: 'inversión', ahorro: 'ahorro', neto: 'ahorro menos inversión', roi: 'retorno', evitadas: 'bajas evitadas', plantilla: 'plantilla', cuota: 'peso de la línea principal', costebaja: 'coste de una baja', estres: 'prueba de estrés'};
const chipsCif = c => (c || []).length ? `<span class="de-cifs">${c.map(z => `<span class="fa-chip ${z.est === 'ok' ? 'ok' : z.est === 'choca' ? 'error' : 'aviso'}">${esc(z.raw)}: ${esc(z.est === 'ok' ? t('coincide ({0})', t(HECHO[z.k.split('.')[0]])) : z.est === 'choca' ? t('no coincide con tu expediente ({0})', t(HECHO[z.k])) : t('no está en tu expediente'))}</span>`).join('')}</span>` : '';
let recienCon = false;
function pintaCon() {
  $('cvBox').innerHTML = ''; const s = S.con;   // las dos salas comparten la entrada (mismos id): solo una existe a la vez
  if (!s) return pintaConInicio();
  const {e, x} = expDe(), fin = s.fase === 'fin', ult = s.turnos.at(-1), act = fin ? null : ult.de;
  const mesa = `<div class="de-mesa"><div class="de-asientos">${s.asientos.map(id => { const c = CONS(id), n = nMetas(s, id); return `<div class="de-as${id === act ? ' now' : ''}" data-voz="${id}" style="--c:${c.col}"><div class="de-cara" aria-hidden="true">${c.ini}</div><b>${esc(c.n)}</b><small>${esc(L(c.c))}</small>${fin ? `<br><span class="de-voto ${s.votos[id]}">${esc(t(VOTO[s.votos[id]]))}</span>` : `<div class="de-pips" role="img" aria-label="${esc(t('{0} de 3 argumentos oídos', n))}">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`}</div>`; }).join('')}</div>
    <div class="de-dice" aria-live="polite">${fin ? `<p class="de-quien">${esc(t('Resultado de la votación'))}</p><p class="de-veredicto">${esc(s.aprobado ? t('El consejo aprueba tu plan') : t('El consejo no aprueba tu plan todavía'))}</p><p class="help">${esc(cuentaVotos(s))}</p>` : `<p class="de-quien">${esc(CONS(act).n)} · ${esc(L(CONS(act).foco))} <button class="de-play" type="button" id="conOir" aria-label="${esc(t('Escuchar'))}">${ico('volume')}</button></p><p class="de-q">${ocupado ? '<span class="spin"></span> ' + esc(t('Está pensando…')) : esc(textoTurno(ult, s.lang))}</p>`}</div></div>`;
  const hilo = s.turnos.slice(0, fin ? undefined : -1).map(q => q.de === 'est' ? `<div class="de-msg est"><span class="de-quien">${esc(t('Tú'))}</span>${esc(q.txt)}${chipsCif(q.cif)}</div>` : `<div class="de-msg"><span class="de-quien">${esc(CONS(q.de).n)}</span>${esc(textoTurno(q, s.lang))}${q.desc ? `<br><small class="help">${esc(t('El código descartó la pregunta de la IA (cita o cifra que no existe) y usó la del guion.'))}</small>` : ''}</div>`).join('');
  const lado = `<div class="card de-ficha"><h3>${esc(t('Tu expediente'))}</h3><p class="de-meta">${esc(L(e.n))}</p>${S.exp.tesis ? `<p><b>${esc(t('Tu tesis'))}:</b> ${esc(S.exp.tesis)}</p>` : ''}${fichaExp(x, e)}<p class="help">${esc(t('Tu punto débil en la prueba de estrés'))}: ${esc(L(ESTRES.find(q => q.id === x.peor).n))}</p></div>`;
  $('conBox').innerHTML = `${s.ej ? `<div class="aviso" style="margin-bottom:14px">${esc(t('Sesión de ejemplo, sin IA. La segunda respuesta sobre finanzas mejora a la primera, y hay una cifra equivocada a propósito.'))}</div>` : ''}${mesa}<div style="height:16px"></div><div class="de-dos"><div>${fin ? pintaActa(s, x, e) : `<div class="card">${entradaHtml(s.fase === 'apertura' ? t('Tu exposición (entre 60 y 90 segundos)') : s.fase === 'cierre' ? t('Tu cierre') : t('Tu respuesta'), t('Habla o escribe como lo harías delante del consejo. Ctrl + Intro para enviar.'))}<div class="actions">${btn('conSal', t('Abandonar la sesión'), '', 'btn-ghost btn-sm')}</div></div>`}
    ${hilo ? `<div class="card"><h3>${esc(t('Transcripción'))}</h3><div class="de-hilo${fin ? '' : ' de-scroll'}" id="conHilo" ${fin ? '' : 'tabindex="0" role="log"'}>${hilo}</div></div>` : ''}</div>${lado}</div>`;
  if ($('conHilo') && !fin) $('conHilo').scrollTop = 1e6;
  if (fin) return cableaActa(s, x, e);
  const voz = () => habla(textoTurno(ult, s.lang), {id: act, i: CONSEJO.findIndex(c => c.id === act), g: CONS(act).g, lang: s.lang});
  $('conOir').onclick = voz; $('conSal').onclick = () => { if (confirm(t('¿Abandonar la sesión sin votar?'))) { calla(); S.con = null; guarda(); pintaCon(); } };
  const oye = cableaEntrada(diConsejo, s.lang); if (ocupado) { $('eGo').disabled = $('eMic').disabled = $('eTxt').disabled = true; return; }
  if (recienCon) { recienCon = false; $('eTxt').focus({preventScroll: true}); turnoVoz(textoTurno(ult, s.lang), {id: act, i: CONSEJO.findIndex(c => c.id === act), g: CONS(act).g, lang: s.lang}, oye); }
}
const cuentaVotos = s => { const v = Object.values(s.votos), n = k => v.filter(z => z === k).length; return t('A favor: {0} · Abstenciones: {1} · En contra: {2}', n('si'), n('abst'), n('no')); };
function pintaConInicio() {
  const ex = S.exp;
  $('conBox').innerHTML = `<div class="card"><h3>${esc(ex ? t('Todo listo: {0}', L(EMP(ex.emp).n)) : t('Necesitas un expediente que defender'))}</h3>
    ${ex ? `<p>${esc(t('Presentas tu plan, cada consejero pregunta y, si no le convences, insiste una vez. Al final cierras y votan.'))}</p>` : `<p>${esc(t('Lo normal es construirlo en el laboratorio. Si solo quieres practicar la defensa, usa un expediente ya hecho.'))}</p>`}
    <div class="de-grid" style="max-width:640px"><div class="field"><label for="conEmp">${esc(t('Expediente'))}</label><select id="conEmp">${ex ? `<option value="">${esc(t('El mío: {0}', L(EMP(ex.emp).n)))}</option>` : ''}${EMPRESAS.map(e => `<option value="${e.id}">${esc(t('Ya hecho: {0}', L(e.n)))}</option>`).join('')}</select></div>
    <div class="field"><label for="conTam">${esc(t('Duración'))}</label><select id="conTam"><option value="5">${esc(t('Completa: cinco consejeros (15-20 min)'))}</option><option value="3">${esc(t('Corta: tres consejeros (8-10 min)'))}</option></select></div></div>
    <p class="help">${esc(getKey() ? t('Con tu clave de IA, los consejeros preguntan a partir de lo que dices.') : t('Sin clave de IA, los consejeros usan su guion y eligen la pregunta según lo que aún no han oído.'))}</p>
    <div class="actions">${btn('conGo', t('Entrar en la sala'), 'gavel')}${ex ? '' : btn('conLab', t('Ir al laboratorio'), 'chart', 'btn-ghost')}${btn('conEj', t('Ver una sesión de ejemplo'), 'eye', 'btn-ghost')}</div></div>
    <div class="de-grid">${CONSEJO.map(c => `<div class="de-caso"><div class="de-pers"><div class="de-cara" style="--c:${c.col}" aria-hidden="true">${c.ini}</div><div><h3>${esc(c.n)}</h3><p class="de-meta">${esc(L(c.c))}</p></div></div><p>${esc(L(c.foco))}</p></div>`).join('')}</div>`;
  if ($('conLab')) $('conLab').onclick = () => go(2); $('conEj').onclick = ejemplo;
  $('conGo').onclick = () => {
    const v = $('conEmp').value; if (v) S.exp = {emp: v, plan: [PLANREF, PLANREF, PLANREF].map(p => ({...p})), tesis: '', hecho: true};
    S.con = nuevaSesion(S.exp.emp, $('conTam').value === '3' ? ['pres', 'fin', 'pla'] : CONSEJO.map(c => c.id), LANG); recienCon = true; ENVIO_NO = false; guarda(); pintaCon(); $('conBox').scrollIntoView({block: 'start'});
  };
}
const dichoEst = s => s.turnos.filter(q => q.de === 'est').map(q => q.txt).join('\n');
const guionTxt = (s, x) => s.turnos.map(q => (q.de === 'est' ? 'ESTUDIANTE: ' + scrub(q.txt).t : CONS(q.de).n + ': ' + textoTurno(q, s.lang))).join('\n');
const maskN = s => s.turnos.filter(q => q.de === 'est').reduce((n, q) => n + scrub(q.txt).n, 0);
function datosIA(x, e) {
  return `EXPEDIENTE (únicas cifras válidas) de ${e.n.es}. Estrategia: ${e.est.es}\nCompetencias críticas cubiertas: ${x.ini.comp} % → ${x.fin.comp} %\nRotación anual: ${x.ini.rot} % → ${x.fin.rot} % (sin plan, ${x.sin.rot} %)\nClima (0-100): ${x.ini.clima} → ${x.fin.clima}\nPuestos clave con relevo: ${x.ini.rel} % → ${x.fin.rel} %\nInversión: ${x.inv / 1000} millones en ${x.n} años\nBajas evitadas: ${x.evitadas}; ahorro: ${x.ahorro / 1000} millones; retorno: ${x.roi} %\nReparto del presupuesto (puntos): ${PALANCAS.map(p => p.n.es + ' ' + x.tot[p.id]).join(', ')}\nEscenario en el que peor aguanta: ${ESTRES.find(q => q.id === x.peor).n.es}`;
}
/* una pregunta de la IA vale solo si cita de verdad al estudiante y no trae cifras ajenas */
function preguntaValida(j, dicho, x, e) {
  const q = String(j && j.pregunta || '').trim(), c = String(j && j.cita || '').trim(), n = palabras(q); if (n < 5 || n > 70) return null;
  if (c && !esFiel(dicho, c)) return null;
  const suyas = new Set(cifrasDe(dicho).map(z => z.v)); if (contrasta(q, x, e).some((z, i) => z.est !== 'ok' && !suyas.has(cifrasDe(q)[i].v))) return null;
  return q;
}
async function diConsejo(txt, seg) {
  const s = S.con, {x, e} = expDe(); calla();
  const p = responde(s, txt, x, e, seg ? {seg} : {});
  if (p && (p.k === 'q' || p.k === 'rep') && getKey() && !ENVIO_NO) {
    const c = CONS(p.de), idea = p.k === 'rep' ? c.ideas.find(i => i.id === p.idea) : falta1(s, p.de), g = guionTxt({...s, turnos: s.turnos.slice(0, -1)}, x);
    if (await pideEnvio(datosIA(x, e) + '\n\n' + g, maskN(s))) {
      ocupado = true; pintaCon();
      try {
        const j = await llmJSON([{role: 'system', content: `Eres ${c.n}, ${c.c.es} de un consejo de administración simulado. Te importa: ${c.foco.es}. Hablas con firmeza y respeto, en frases cortas para decirse en voz alta. Un estudiante de máster defiende ante ti su estrategia de recursos humanos. Respondes SOLO con JSON válido.`}, {role: 'user', content:
`Haz UNA pregunta (máximo 45 palabras) que parta de algo que el estudiante ha dicho y que le obligue a tratar esto, sin decírselo ni darle la respuesta: «${idea ? idea.n.es : c.foco.es}».
No evalúes, no pongas nota, no des consejos. No uses cifras que no estén en el expediente o en lo que dijo el estudiante.
JSON: {"pregunta":"…","cita":"fragmento LITERAL de 4 a 12 palabras de lo que dijo el ESTUDIANTE en el que te apoyas, o vacío"}
${INSTR_IDIOMA()}

${datosIA(x, e)}

SESIÓN HASTA AHORA:
${g}`}], {max: 1200});
        const q = preguntaValida(j, dichoEst(s), x, e); if (q) p.txt = q; else p.desc = true;
      } catch (er) { toast(er.message + ' · ' + t('Sigue la pregunta del guion.'), 7000); } finally { ocupado = false; }
      if (S.con !== s) return;
    } else ENVIO_NO = true;
  }
  if (s.fase === 'fin' && !s.ej) { const cf = s.turnos.flatMap(q => q.cif || []); s.reg = Date.now(); S.act.push({t: s.reg, tipo: 'consejo', emp: s.emp, vuelta: s.vuelta, asientos: s.asientos.length, favor: Object.values(s.votos).filter(v => v === 'si').length, ok: s.aprobado, args: s.asientos.reduce((n, a) => n + nMetas(s, a), 0), cifras: cf.filter(z => z.est === 'ok').length, choca: cf.filter(z => z.est === 'choca').length}); }
  recienCon = s.fase !== 'fin'; await guardaYa(); if (step === 3) { pintaCon(); $('conBox').scrollIntoView({block: 'start', behavior: 'smooth'}); }
}
const pareceNota = s => /\b\d{1,2}(?:[.,]\d+)?\s*(?:\/|sobre|out of|em|de)\s*(?:10|20|100)\b|\bcalificaci|\bpuntuaci|\bnota (?:de|final|:)|\bgrade\b|\bscore\b|\bpontua[çc]/i.test(s);
function pintaActa(s, x, e) {
  const o = oratoria(s), cf = s.turnos.flatMap(q => q.cif || []), n = k => cf.filter(z => z.est === k).length, li = z => `<li>${z.ok ? '✓' : '⚠'} ${esc(z.texto)}${z.cita ? `<br><small class="help">${z.ok ? '«' + esc(z.cita) + '»' : esc(t('La cita no aparece en lo que dijiste: tómalo con cautela.'))}</small>` : ''}</li>`;
  return `<div class="card"><h3>${esc(t('Por qué ha votado así cada consejero'))}</h3>${s.asientos.map(id => { const c = CONS(id); return `<h4>${esc(c.n)} <span class="de-voto ${s.votos[id]}">${esc(t(VOTO[s.votos[id]]))}</span></h4><ul class="de-ideas">${c.ideas.map(i => { const m = s.metas[id][i.id]; return `<li class="${m ? 'de-ok' : 'de-no'}">${m ? '✓' : '○'} ${esc(L(i.n))}${m === 'ia' ? ` <span class="fa-chip">${esc(t('lo encontró la IA, cita comprobada'))}</span>` : ''}</li>`; }).join('')}</ul>`; }).join('')}
      <p class="help">${esc(t('El código busca los argumentos por palabras clave: un argumento bueno dicho con otras palabras puede no reconocerse, y nombrar una idea no equivale a argumentarla bien.'))}</p></div>
    <div class="card"><h3>${esc(t('Tus cifras y tu forma de hablar'))}</h3><p>${esc(cf.length ? t('Dijiste {0} cifras: {1} coinciden con tu expediente, {2} no coinciden y {3} no están en él.', cf.length, n('ok'), n('choca'), n('sin')) : t('No diste ninguna cifra. Un consejo suele pedir al menos una.'))}</p><p>${esc(t('{0} palabras en {1} intervenciones.', o.pal, o.turnos))} ${o.ppm ? esc(t('Al dictar hablaste a unas {0} palabras por minuto y usaste {1} muletillas reconocidas.', o.ppm, o.mul)) : ''}</p></div>
    <div class="card"><h3>${esc(t('Revisión con IA (opcional)'))}</h3>${s.ia ? `<p>${esc(s.ia.nuevas ? t('La IA encontró {0} argumentos que el código no había reconocido, con cita comprobada. El voto se ha recalculado.', s.ia.nuevas) : t('La IA no encontró argumentos nuevos con una cita comprobable.'))}</p><p><b>${esc(t('Lo que funcionó'))}</b></p><ul class="fa-ul">${s.ia.bien.map(li).join('') || '<li>—</li>'}</ul><p><b>${esc(t('Qué mejorar'))}</b></p><ul class="fa-ul">${s.ia.mejor.map(li).join('') || '<li>—</li>'}</ul>${s.ia.preg ? `<p><b>${esc(t('La pregunta que nadie te hizo'))}:</b> ${esc(s.ia.preg)}</p>` : ''}${s.ia.quitados ? `<p class="help">${esc(t('Se han quitado {0} frases porque ponían una nota: la IA no califica.', s.ia.quitados))}</p>` : ''}` : `<p>${esc(t('La IA relee tu defensa, busca argumentos que el código no haya reconocido y te comenta. Solo cuentan los que lleven una cita que aparezca de verdad en lo que dijiste.'))}</p><div class="actions">${btn('conIA', t('Pedir la revisión'), 'sparkles', 'btn-ghost')}</div>`}<p class="help" id="conEst" role="status"></p></div>
    <div class="card"><h3>${esc(t('¿Y ahora?'))}</h3><div class="actions">${s.asientos.some(a => s.votos[a] !== 'si') ? btn('conSeg', t('Pedir una segunda sesión'), 'refresh') : ''}${btn('conDoc', t('Descargar el acta en Word'), 'doc', 'btn-word')}${btn('conNue', t('Nueva sesión'), '', 'btn-ghost')}</div>${s.asientos.some(a => s.votos[a] !== 'si') ? `<p class="help">${esc(t('En la segunda sesión solo asisten la presidenta y quienes no votaron a favor, y recuerdan lo que ya les convenció.'))}</p>` : ''}</div>`;
}
function cableaActa(s, x, e) {
  $('conNue').onclick = () => { if (s.ej) S.exp = s.antes || null; S.con = null; guarda(); pintaCon(); window.scrollTo({top: 0}); };
  $('conDoc').onclick = () => actaWord(s, x, e);
  if ($('conSeg')) $('conSeg').onclick = () => { const q = CONSEJO.map(c => c.id).filter(a => s.asientos.includes(a) && (a === 'pres' || s.votos[a] !== 'si')); S.con = nuevaSesion(s.emp, q, LANG, s); if (s.ej) S.con.ej = true, S.con.antes = s.antes; recienCon = true; guarda(); pintaCon(); $('conBox').scrollIntoView({block: 'start'}); };
  if ($('conIA')) $('conIA').onclick = async () => {
    if (!pideClave()) return; const g = guionTxt(s, x), faltan = s.asientos.flatMap(a => CONS(a).ideas.filter(i => !s.metas[a][i.id] && i.rx).map(i => ({a, i})));
    if (!(await pideEnvio(datosIA(x, e) + '\n\n' + g, maskN(s)))) return;
    $('conIA').disabled = true; $('conEst').innerHTML = '<span class="spin"></span> ' + esc(t('Releyendo tu defensa…'));
    try {
      const j = await llmJSON([{role: 'system', content: 'Eres profesor de dirección estratégica de recursos humanos y das retroalimentación formativa sobre una defensa oral ante un consejo simulado. Respondes SOLO con JSON válido.'}, {role: 'user', content:
`1) Estos argumentos no los ha reconocido el código. Si el ESTUDIANTE sí desarrolló alguno con otras palabras, devuélvelo con la cita literal; si no, no lo incluyas:
${faltan.map(f => `- ${f.a}.${f.i.id}: ${f.i.n.es}`).join('\n') || '(ninguno)'}
2) De 2 a 3 cosas que funcionaron y de 2 a 3 mejoras concretas. 3) Una pregunta incómoda que nadie le hizo.
No pongas nota ni puntuación. No inventes cifras.
JSON: {"argumentos":[{"id":"consejero.argumento","cita":"fragmento LITERAL del ESTUDIANTE"}],"bien":[{"texto":"…","cita":"fragmento literal del ESTUDIANTE"}],"mejoras":[{"texto":"…","cita":"fragmento literal o vacío"}],"pregunta":"…"}
${INSTR_IDIOMA()}

${datosIA(x, e)}

SESIÓN:
${g}`}], {max: 2500});
      const dicho = dichoEst(s); let nuevas = 0, quitados = 0;
      (Array.isArray(j.argumentos) ? j.argumentos : []).forEach(q => { const f = faltan.find(z => z.a + '.' + z.i.id === q.id); if (f && palabras(q.cita) >= 4 && esFiel(dicho, q.cita) && !s.metas[f.a][f.i.id]) { s.metas[f.a][f.i.id] = 'ia'; nuevas++; } });
      const lim = a => (Array.isArray(a) ? a : []).map(q => ({texto: String(q.texto || '').trim(), cita: String(q.cita || '').trim()})).filter(q => q.texto && (pareceNota(q.texto) ? (quitados++, false) : true)).map(q => ({...q, ok: !q.cita || esFiel(dicho, q.cita)})).slice(0, 4);
      s.ia = {nuevas, bien: lim(j.bien), mejor: lim(j.mejoras), preg: String(j.pregunta || '').trim(), quitados}; vota(s);
      const r = S.act.find(q => q.t === s.reg); if (r) { r.favor = Object.values(s.votos).filter(v => v === 'si').length; r.ok = s.aprobado; r.args = s.asientos.reduce((n, a) => n + nMetas(s, a), 0); }
      await guardaYa(); if (step === 3 && S.con === s) pintaCon();
    } catch (er) { if ($('conEst')) { $('conEst').textContent = er.message; $('conIA').disabled = false; } }
  };
}
async function actaWord(s, x, e) {
  const o = [`## ${t('Acuerdo')}`, `**${s.aprobado ? t('El consejo aprueba tu plan') : t('El consejo no aprueba tu plan todavía')}.** ${cuentaVotos(s)}`, `| ${t('Consejero')} | ${t('Voto')} | ${t('Argumentos que oyó')} | ${t('Argumentos que faltaron')} |`, '|---|---|---|---|',
    ...s.asientos.map(a => { const c = CONS(a), y = m => c.ideas.filter(i => !!s.metas[a][i.id] === m).map(i => L(i.n)).join('; ') || '—'; return `| ${c.n} (${L(c.c)}) | ${t(VOTO[s.votos[a]])} | ${y(true)} | ${y(false)} |`; }),
    `## ${t('Tu expediente')}`, `| ${t('Dato')} | ${t('Valor')} |`, '|---|---|', ...KPIS.map(q => `| ${L(q.n)} | ${n1(x.ini[q.id])} → ${conU(x.fin[q.id], q.u)} |`), `| ${t('Inversión en {0} años', x.n)} | ${dinero(x.inv)} |`, `| ${t('Bajas evitadas')} | ${nf(x.evitadas)} |`, `| ${t('Ahorro por bajas evitadas')} | ${dinero(x.ahorro)} |`, `| ${t('Retorno (ahorro frente a inversión)')} | ${n1(x.roi)} % |`,
    `## ${t('Transcripción')}`, ...s.turnos.map(q => `**${q.de === 'est' ? t('Tú') : CONS(q.de).n}:** ${textoTurno(q, s.lang).replace(/\s*\n\s*/g, ' ')}${(q.cif || []).filter(z => z.est !== 'ok').length ? ` *[${t('Cifras que no salen del expediente')}: ${q.cif.filter(z => z.est !== 'ok').map(z => z.raw).join(', ')}]*` : ''}`)];
  dl(`acta_${s.emp}.docx`, await wordDeMarkdown(o.join('\n'), {titulo: t('Acta de la sesión del consejo'), subtitulo: L(e.n) + ' · ' + new Date(s.t0).toLocaleDateString(locale()), kicker: APP_NAME, pie: t('Simulación docente. Empresa y consejeros ficticios. El voto lo calcula el código con reglas orientativas: no es una calificación.')}), '');
}
/* sesión de ejemplo: respuestas escritas de antemano que pasan por el mismo código que las tuyas */
function ejTextos(x) {
  const M = v => n1(v / 1000), r = n1(x.fin.rot), i = n1(x.ini.rot), c0 = n1(x.ini.comp), c1 = n1(x.fin.comp);
  return {
    es: {ap: `Buenos días. Les propongo un plan a tres años para que la estrategia de exportación no dependa de la suerte. Hoy solo el ${c0} % de las competencias críticas está cubierto; con el plan llegamos al ${c1} % y podremos certificar la línea que pide nuestro cliente.`, fin: ['Es una propuesta razonable y estoy convencido de que a la larga merecerá la pena, no tengo ninguna duda.', `Invertimos ${M(x.inv)} millones en tres años. Evitamos ${nf(x.evitadas)} bajas y eso supone un ahorro de ${M(x.ahorro)} millones. La rotación pasa del ${i} % al ${r} %.`], pla: ['La capacitación se ofrece en horario de trabajo y para todos los turnos, con un criterio público. Antes de empezar haremos una encuesta y un comité con personas de planta para decidir el orden.', ''], pres: ['Si tuviera que priorizar, me quedo con la capacitación y renuncio a contratar más. En la planta esperamos que la rotación baje al 10 %, y eso lo notará el cliente en los plazos.', ''], ci: 'Les pido que lo aprueben hoy porque la certificación no espera y porque cada año sin plan nos cuesta gente que ya sabía hacer el trabajo.'},
    en: {ap: `Good morning. I propose a three-year plan so that our export strategy does not depend on luck. Today only ${c0}% of critical competencies are covered; with the plan we reach ${c1}% and will be able to certify the line our customer demands.`, fin: ['It is a reasonable proposal and I am convinced that it will be worth it in the long run, I have no doubt.', `We invest ${M(x.inv)} million over three years. We prevent ${nf(x.evitadas)} departures and that is a saving of ${M(x.ahorro)} million. Turnover goes from ${i}% to ${r}%.`], pla: ['Training is offered during working hours and for all shifts, with a public criterion. Before we start we will run a survey and set up a committee with shop-floor staff to decide the order.', ''], pres: ['If I had to prioritise, I would keep training and give up hiring more. At the plant we expect turnover to fall to 10%, and the customer will notice it in delivery times.', ''], ci: 'I ask you to approve it today because certification will not wait and because every year without a plan costs us people who already knew how to do the job.'},
    pt: {ap: `Bom dia. Proponho um plano a três anos para que a estratégia de exportação não dependa da sorte. Hoje só ${c0} % das competências críticas estão cobertas; com o plano chegamos a ${c1} % e poderemos certificar a linha que o nosso cliente pede.`, fin: ['É uma proposta razoável e estou convencido de que a longo prazo valerá a pena, não tenho nenhuma dúvida.', `Investimos ${M(x.inv)} milhões em três anos. Evitamos ${nf(x.evitadas)} saídas e isso representa uma poupança de ${M(x.ahorro)} milhões. A rotatividade passa de ${i} % para ${r} %.`], pla: ['A formação é dada em horário de trabalho e para todos os turnos, com um critério público. Antes de começar faremos um inquérito e uma comissão com pessoas da fábrica para decidir a ordem.', ''], pres: ['Se tivesse de priorizar, ficava com a formação e renunciava a contratar mais. Na fábrica esperamos que a rotatividade desça para 10 %, e isso o cliente notará nos prazos.', ''], ci: 'Peço que o aprovem hoje porque a certificação não espera e porque cada ano sem plano nos custa pessoas que já sabiam fazer o trabalho.'}
  }[LANG];
}
function ejemplo() {
  calla(); const antes = S.con && S.con.ej ? S.con.antes : S.exp; if (S.con && !S.con.ej && S.con.fase !== 'fin' && !confirm(t('Hay una sesión sin terminar. ¿Verla de ejemplo y perderla?'))) return;
  S.exp = {emp: 'valle', plan: [PLANREF, PLANREF, PLANREF].map(p => ({...p})), tesis: '', hecho: true}; const {e, x} = expDe(), T = ejTextos(x), s = nuevaSesion('valle', ['pres', 'fin', 'pla'], LANG), usado = {};
  let p = responde(s, T.ap, x, e), n = 0; while (p && n++ < 12) { const a = p.k === 'cierra' ? T.ci : T[p.de][usado[p.de] = (usado[p.de] ?? -1) + 1] || T[p.de][0]; p = responde(s, a, x, e); }
  s.ej = true; s.antes = antes; S.con = s; guarda(); step === 3 ? pintaCon() : go(3); window.scrollTo({top: 0});
}
$('btnEjemplo').onclick = ejemplo;

/* ── 4 · conversaciones ── */
let recienCv = false;
const txtCv = (cv, q) => q.txt || textoPersona(PERS(cv.p), q.k, cv.lang);
function pintaCv() {
  $('conBox').innerHTML = ''; const cv = S.cv;
  if (!cv) {
    $('cvBox').innerHTML = `<div class="de-grid">${PERSONAS.map(p => { const h = S.act.filter(a => a.tipo === 'conv' && a.p === p.id); return `<div class="de-caso"><div class="de-pers"><div class="de-cara" style="--c:${p.col}" aria-hidden="true">${p.ini}</div><div><h3>${esc(p.nombre)}</h3><p class="de-meta">${esc(L(p.rol))} · ${esc(t('tema {0}', p.tema))}</p></div></div><p>${esc(L(p.sit))}</p><p><b>${esc(t('Tu objetivo'))}:</b> ${esc(L(p.meta))}</p>${h.length ? `<p class="de-meta">✓ ${esc(t('Hecha: {0} de {1} momentos', Math.max(...h.map(a => a.temas)), TEMAS_CV.length))}</p>` : ''}<button class="btn btn-primary" type="button" data-pers="${p.id}">${esc(t('Empezar la conversación'))}</button></div>`; }).join('')}</div>`;
    $$('[data-pers]').forEach(b => b.onclick = () => { S.cv = {p: b.dataset.pers, lang: LANG, turnos: [{de: 'pers', k: 'entrada'}], fin: false}; recienCv = true; ENVIO_NO = false; guarda(); pintaCv(); $('cvBox').scrollIntoView({block: 'start'}); }); return;
  }
  const p = PERS(cv.p), a = analizaConv(cv), ult = cv.turnos.at(-1);
  const cab = `<div class="de-pers" data-voz="${p.id}"><div class="de-cara" style="--c:${p.col}" aria-hidden="true">${p.ini}</div><div><h3 style="margin:0">${esc(p.nombre)}</h3><p class="de-meta" style="margin:0">${esc(L(p.rol))}</p></div></div><p class="help">${esc(L(p.sit))}</p><p><b>${esc(t('Tu objetivo'))}:</b> ${esc(L(p.meta))}</p>`;
  const hilo = `<div class="de-hilo${cv.fin ? '' : ' de-scroll'}" id="cvHilo" role="log" tabindex="0">${cv.turnos.map((q, i) => `<div class="de-msg${q.de === 'est' ? ' est' : ''}"><span class="de-quien">${esc(q.de === 'est' ? t('Tú') : p.nombre)}</span>${esc(txtCv(cv, q))}${q.de === 'est' ? '' : ` <button class="de-play" type="button" data-oir="${i}" aria-label="${esc(t('Escuchar'))}">${ico('volume')}</button>`}</div>`).join('')}${ocupado ? `<p class="help"><span class="spin"></span> ${esc(t('Está pensando…'))}</p>` : ''}</div>`;
  $('cvBox').innerHTML = `<div class="card">${cab}${hilo}${cv.fin ? '' : `<div style="height:14px"></div>${entradaHtml(t('Tu turno'), t('Habla o escribe con naturalidad.'))}<div class="actions">${btn('cvFin', t('Terminar y ver el análisis'), 'check', 'btn-ghost', cv.turnos.length < 2 ? 'disabled' : '')}${btn('cvSal', t('Elegir a otra persona'), '', 'btn-ghost btn-sm')}</div>`}</div>
    ${cv.fin ? `<div class="card"><h3>${esc(t('Momentos de la conversación: {0} de {1}', a.temas.length, TEMAS_CV.length))}</h3><ul class="de-ideas">${TEMAS_CV.map(z => `<li class="${a.temas.includes(z.id) ? 'de-ok' : 'de-no'}">${a.temas.includes(z.id) ? '✓' : '○'} ${esc(L(z.n))}</li>`).join('')}</ul>
      ${a.pronto ? `<p class="aviso">${esc(t('Propusiste antes de preguntar por las causas: {0} se cerró.', p.nombre))}</p>` : ''}${a.juicio ? `<p class="aviso">${esc(t('Alguna frase juzgaba a la persona en lugar de describir un hecho.'))}</p>` : ''}
      <p>${esc(t('Hablaste el {0} % del tiempo (medido en palabras) e hiciste {1} intervenciones con pregunta.', a.habla, a.pregs))}</p><p class="help">${esc(t('Detección por palabras clave: orientativa. Una frase poco habitual puede no reconocerse.'))}</p>
      <div class="okbox"><b>${esc(t('Lo que este caso quiere enseñar'))}:</b> ${esc(L(p.docente))}</div>
      <h4>${esc(t('Comentario de la IA (opcional)'))}</h4>${cv.ia ? `<ul class="fa-ul">${cv.ia.com.map(z => `<li>${z.ok ? '✓' : '⚠'} ${esc(z.texto)}${z.cita ? `<br><small class="help">${z.ok ? '«' + esc(z.cita) + '»' : esc(t('La cita no aparece en lo que dijiste: tómalo con cautela.'))}</small>` : ''}</li>`).join('')}</ul>` : `<div class="actions">${btn('cvIA', t('Pedir comentario'), 'sparkles', 'btn-ghost')}</div>`}<p class="help" id="cvEst" role="status"></p>
      <div class="actions">${btn('cvRep', t('Repetir la conversación'), 'refresh')}${btn('cvSal', t('Elegir a otra persona'), '', 'btn-ghost')}</div></div>` : ''}`;
  const oir = q => habla(txtCv(cv, q), {id: p.id, i: PERSONAS.indexOf(p), g: p.g, lang: cv.lang});
  $$('[data-oir]').forEach(b => b.onclick = () => oir(cv.turnos[+b.dataset.oir]));
  $('cvSal').onclick = () => { if (!cv.fin && cv.turnos.length > 1 && !confirm(t('¿Dejar esta conversación sin terminar?'))) return; calla(); paraDictado(); S.cv = null; guarda(); pintaCv(); window.scrollTo({top: 0}); };
  if (cv.fin) {
    $('cvRep').onclick = () => { S.cv = {p: cv.p, lang: LANG, turnos: [{de: 'pers', k: 'entrada'}], fin: false}; recienCv = true; guarda(); pintaCv(); $('cvBox').scrollIntoView({block: 'start'}); };
    if ($('cvIA')) $('cvIA').onclick = () => comentaCv(cv, p, a); return;
  }
  $('cvHilo').scrollTop = 1e6;
  $('cvFin').onclick = async () => { calla(); paraDictado(); cv.fin = true; const z = analizaConv(cv); apunta({tipo: 'conv', p: cv.p, temas: z.temas.length, pronto: z.pronto, juicio: z.juicio}); await guardaYa(); pintaCv(); };
  const oye = cableaEntrada(diCv, cv.lang); if (ocupado) { $('eGo').disabled = $('eMic').disabled = $('eTxt').disabled = true; return; }
  if (recienCv && ult.de !== 'est') { recienCv = false; $('eTxt').focus({preventScroll: true}); turnoVoz(txtCv(cv, ult), {id: p.id, i: PERSONAS.indexOf(p), g: p.g, lang: cv.lang}, oye); }
}
const guionCv = (cv, p) => cv.turnos.map(q => (q.de === 'est' ? 'ESTUDIANTE: ' + scrub(q.txt).t : p.nombre + ': ' + txtCv(cv, q))).join('\n');
async function diCv(txt) {
  const cv = S.cv, p = PERS(cv.p); calla();
  const dichos = [...new Set(cv.turnos.filter(q => q.de === 'est').flatMap(q => q.temas || []))], r = respuestaGuion(txt, cv.lang, dichos), tn = {de: 'pers', k: r.k};
  cv.turnos.push({de: 'est', txt, temas: r.temas});
  if (getKey() && !ENVIO_NO) {
    const g = guionCv(cv, p);
    if (await pideEnvio(g, cv.turnos.filter(q => q.de === 'est').reduce((n, q) => n + scrub(q.txt).n, 0))) {
      ocupado = true; pintaCv();
      const secretos = ['causas', 'intereses'].filter(k => k !== r.k && !cv.turnos.some(q => q.k === k)).map(k => p.r[k].es);
      try {
        const o = (await llm([{role: 'system', content: `Interpretas a ${p.nombre}, ${p.rol.es}, un personaje FICTICIO en una práctica de dirección de recursos humanos. Situación: ${p.sit.es}
Reglas: 1) Contesta de 1 a 3 frases, en primera persona, en ${IA_LANG[cv.lang]}, reaccionando a lo último que ha dicho el estudiante. 2) El contenido de tu respuesta en este turno es: «${textoPersona(p, r.k, 'es')}». Dilo con tus palabras. 3) ${secretos.length ? 'NO reveles todavía: ' + secretos.map(z => '«' + z + '»').join(' ni ') + '. Si te lo roza, di que hay algo más, sin contarlo.' : 'Ya has contado lo importante.'} 4) No inventes cifras, nombres ni hechos. 5) No des consejos ni evalúes al estudiante. Escribe solo lo que dice el personaje.`}, {role: 'user', content: g + '\n\n' + p.nombre + ':'}], {max: 800})).trim().replace(/^["«“]+|["»”]+$/g, '').replace(new RegExp('^' + p.nombre + '\\s*:\\s*', 'i'), '');
        const mat = Object.values(p.r).map(z => z[cv.lang]).join(' ') + ' ' + L(p.sit) + ' ' + g; if (o && palabras(o) <= 90 && !numerosNuevos(o, mat).length) tn.txt = o;
      } catch (er) { toast(er.message + ' · ' + t('Respuesta del guion.'), 7000); } finally { ocupado = false; }
      if (S.cv !== cv) return;
    } else ENVIO_NO = true;
  }
  cv.turnos.push(tn); recienCv = true; await guardaYa(); if (step === 4) pintaCv();
}
async function comentaCv(cv, p, a) {
  if (!pideClave()) return; const g = guionCv(cv, p); if (!(await pideEnvio(g, 0))) return;
  $('cvIA').disabled = true; $('cvEst').innerHTML = '<span class="spin"></span> ' + esc(t('Releyendo la conversación…'));
  try {
    const j = await llmJSON([{role: 'system', content: 'Das retroalimentación formativa sobre conversaciones difíciles en el trabajo. Respondes SOLO con JSON válido.'}, {role: 'user', content: `Objetivo del estudiante: ${p.meta.es}\nMomentos que el código no ha detectado: ${TEMAS_CV.filter(z => !a.temas.includes(z.id)).map(z => z.n.es).join('; ') || 'ninguno'}\nEscribe de 3 a 4 comentarios concretos y amables: qué funcionó y qué frase mejoraría y cómo. Sin nota ni puntuación.\nJSON: {"comentarios":[{"texto":"…","cita":"fragmento LITERAL del ESTUDIANTE, o vacío"}]}\n${INSTR_IDIOMA()}\n\n${g}`}], {max: 1500});
    const d = cv.turnos.filter(q => q.de === 'est').map(q => q.txt).join('\n');
    cv.ia = {com: (Array.isArray(j.comentarios) ? j.comentarios : []).map(q => ({texto: String(q.texto || '').trim(), cita: String(q.cita || '').trim()})).filter(q => q.texto && !pareceNota(q.texto)).map(q => ({...q, ok: !q.cita || esFiel(d, q.cita)})).slice(0, 5)}; await guardaYa(); if (S.cv === cv) pintaCv();
  } catch (er) { if ($('cvEst')) { $('cvEst').textContent = er.message; $('cvIA').disabled = false; } }
}

/* ── 5 · auditoría ── */
const infDe = a => a.propio ? {t: t('Informe de la IA sobre tu plan'), datos: null, fr: a.propio} : INFORMES[a.i];
function pintaAud() {
  const a = S.aud = S.aud || {i: 0, marcas: {}, hecho: false}, inf = infDe(a), c = a.hecho ? corrige(inf, a.marcas) : null, X = a.propio ? expediente(EMP(a.exp.emp), a.exp.plan) : null;
  const TX = {ok: 'Bien visto', tipo: 'Tiene un error, pero de otro tipo', escapa: 'Se te escapó', falsa: 'Falsa alarma: la frase es correcta', limpia: 'Correcta'};
  $('audBox').innerHTML = `<div class="card"><div class="de-grid" style="max-width:640px"><div class="field"><label for="audSel">${esc(t('Informe'))}</label><select id="audSel">${INFORMES.map((z, i) => `<option value="${i}"${!a.propio && a.i === i ? ' selected' : ''}>${i + 1} · ${esc(L(z.t))}</option>`).join('')}${a.propio ? `<option value="p" selected>${esc(t('Informe de la IA sobre tu plan'))}</option>` : ''}</select></div></div>
      <h3>${esc(L(inf.t))}</h3>${a.propio ? `<p class="help">${esc(t('Escrito por la IA con errores plantados; el código ha comprobado las cifras, pero nadie ha revisado el texto. Discute la corrección si no te convence.'))}</p>` : ''}
      <h4>${esc(t('Los datos'))}</h4>${X ? `<div class="de-ficha" style="max-width:520px">${fichaExp(X, EMP(a.exp.emp))}</div>` : `<ul class="fa-ul">${inf.datos.map(d => `<li>${esc(L(d))}</li>`).join('')}</ul>`}</div>
    <div class="card"><h3>${esc(t('El informe del consultor de IA'))}</h3>${c ? `<div class="okbox" role="status" style="margin-bottom:14px"><b>${esc(t('Encontraste {0} de {1} errores.', c.ok + c.tipo, c.total))}</b> ${esc(t('Tipo acertado en {0}. Falsas alarmas: {1}.', c.ok, c.falsa))}</div>` : ''}
      ${inf.fr.map((f, i) => { const r = c && c.r[i]; return `<div class="de-frase${r ? (r.est === 'ok' || r.est === 'limpia' ? ' ok' : ' mal') : ''}"><p id="fr_${i}">${esc(L(f[0]))}</p>${r ? `<p><b>${esc(t(TX[r.est]))}.</b> ${f[1] ? `<span class="fa-chip aviso">${esc(L(TERR(f[1]).n))}</span> ` : ''}${esc(L(f[2]))}</p>` : `<select aria-labelledby="fr_${i}" data-fr="${i}"><option value="">${esc(t('La firmaría'))}</option>${TIPOS_ERR.map(z => `<option value="${z.id}"${a.marcas[i] === z.id ? ' selected' : ''}>${esc(L(z.n))}</option>`).join('')}</select>`}</div>`; }).join('')}
      <div class="actions">${c ? (a.propio || a.i < INFORMES.length - 1 ? btn('audSig', a.propio ? t('Volver a los informes') : t('Siguiente informe'), 'right') : '') + btn('audRe', t('Repetir'), 'refresh', 'btn-ghost') : btn('audGo', t('Comprobar mi auditoría'), 'check')}</div></div>
    <div class="card"><h3>${esc(t('Un informe nuevo sobre tu propio plan'))}</h3><p>${esc(t('Con tu clave, la IA escribe un informe sobre tu expediente y esconde varios errores. El código rechaza el informe si las frases «correctas» llevan cifras que no están en tu expediente.'))}</p><div class="actions">${btn('audIA', t('Generar un informe con IA'), 'sparkles', 'btn-ghost')}</div><p class="help" id="audEst" role="status"></p></div>`;
  $('audSel').onchange = () => { if ($('audSel').value === 'p') return; S.aud = {i: +$('audSel').value, marcas: {}, hecho: false}; guarda(); pintaAud(); };
  $$('[data-fr]').forEach(z => z.onchange = () => { if (z.value) a.marcas[z.dataset.fr] = z.value; else delete a.marcas[z.dataset.fr]; guarda(); });
  if ($('audGo')) $('audGo').onclick = async () => { a.hecho = true; const z = corrige(inf, a.marcas); apunta({tipo: 'aud', inf: a.propio ? 'ia' : INFORMES[a.i].id, ok: z.ok, vistos: z.ok + z.tipo, total: z.total, falsa: z.falsa}); await guardaYa(); pintaAud(); $('audBox').scrollIntoView({block: 'start', behavior: 'smooth'}); };
  if ($('audSig')) $('audSig').onclick = () => { S.aud = {i: a.propio ? 0 : a.i + 1, marcas: {}, hecho: false}; guarda(); pintaAud(); window.scrollTo({top: 0}); };
  if ($('audRe')) $('audRe').onclick = () => { S.aud = {...a, marcas: {}, hecho: false}; guarda(); pintaAud(); window.scrollTo({top: 0}); };
  $('audIA').onclick = generaInforme;
}
async function generaInforme() {
  if (!S.exp) return toast(t('Primero completa un plan en el laboratorio.')); if (!pideClave()) return;
  const {e, x} = expDe(), d = datosIA(x, e); if (!(await pideEnvio(d, 0))) return; $('audIA').disabled = true; $('audEst').innerHTML = '<span class="spin"></span> ' + esc(t('Escribiendo el informe…'));
  try {
    let fr = null;
    for (let k = 0; k < 3 && !fr; k++) fr = validaInforme(await llmJSON([{role: 'system', content: 'Escribes material docente para entrenar la lectura crítica de informes de IA. Respondes SOLO con JSON válido.'}, {role: 'user', content: `Escribe un informe de consultoría de 6 o 7 frases sobre el expediente. Exactamente 3 frases contienen un error plantado, cada una de un tipo distinto; las demás son correctas y prudentes.
Tipos: "cifra" (una cifra que contradice el expediente), "causal" (toma una coincidencia por causa), "receta" (copia una práctica sin mirar el contexto), "sesgo" (trato injusto a un grupo), "fuente" (fuente imposible de comprobar; no nombres a personas ni instituciones reales).
Las frases correctas solo pueden usar cifras del expediente, escritas igual. Mezcla el orden.
JSON: {"frases":[{"texto":"…","error":"tipo o null","explicacion":"por qué es correcta o qué error tiene, en 1-2 frases"}]}
${INSTR_IDIOMA()}

${d}`}], {max: 2500}), s => contrasta(s, x, e).every(z => z.est === 'ok'));
    if (!fr) throw new Error(t('La IA no logró un informe que pase las comprobaciones del código. Inténtalo otra vez o cambia de modelo.'));
    S.aud = {i: 0, marcas: {}, hecho: false, propio: fr, exp: {emp: S.exp.emp, plan: S.exp.plan}}; await guardaYa(); if (step === 5) { pintaAud(); window.scrollTo({top: 0}); }
  } catch (er) { if ($('audEst')) { $('audEst').textContent = er.message; $('audIA').disabled = false; } }
}

/* ── 6 · progreso ── */
function filaAct(a) {
  if (a.tipo === 'lab') return [t('Laboratorio'), L(EMP(a.emp).n), t('índice {0} (sin plan, {1})', n1(a.idx), n1(a.base))];
  if (a.tipo === 'consejo') return [t('Consejo'), L(EMP(a.emp).n) + (a.vuelta > 1 ? ' · ' + t('sesión {0}', a.vuelta) : ''), t('{0} de {1} votos a favor; {2} argumentos', a.favor, a.asientos, a.args)];
  if (a.tipo === 'conv') return [t('Conversaciones'), PERS(a.p).nombre, t('{0} de {1} momentos', a.temas, TEMAS_CV.length)];
  return [t('Auditoría'), a.inf === 'ia' ? t('Informe de la IA sobre tu plan') : L(INFORMES.find(z => z.id === a.inf).t), t('{0} de {1} errores vistos; {2} falsas alarmas', a.vistos, a.total, a.falsa)];
}
function pintaProg() {
  const st = replay(CURR, S.ev), ahora = Date.now();
  $('progBox').innerHTML = `<h3>${esc(t('Dominio por bloque'))}</h3>` + (S.ev.length ? `<div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(t('Bloque'))}</th><th>${esc(t('Dominio'))}</th><th>${esc(t('Respuestas'))}</th><th>${esc(t('Aciertos'))}</th></tr></thead><tbody>${CURR.ra.map(r => { const d = dominio(st, r.id, ahora), x = st.ra[r.id]; return `<tr><td><b>${r.id}</b> ${esc(L(r.tx))}</td><td><div class="pr-bar" aria-hidden="true"><span style="width:${d == null ? 0 : Math.round(d * 100)}%"></span></div>${esc(pct(d))}</td><td>${x.n}</td><td>${x.ok}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="empty">${esc(t('Aún no has respondido ninguna pregunta.'))}</p>`);
  $('actBox').innerHTML = `<h3>${esc(t('Actividades'))}</h3>` + (S.act.length ? `<div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(t('Fecha'))}</th><th>${esc(t('Sala'))}</th><th>${esc(t('Caso'))}</th><th>${esc(t('Resultado'))}</th></tr></thead><tbody>${[...S.act].reverse().map(a => `<tr><td>${esc(new Date(a.t).toLocaleDateString(locale()))}</td>${filaAct(a).map(z => `<td>${esc(z)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="empty">${esc(t('Aún no has completado ninguna actividad.'))}</p>`);
  $('expHelp').textContent = t('El fichero lleva un seudónimo aleatorio ({0}), tus respuestas, los resultados de tus actividades y sus fechas; no lleva tu nombre ni lo que dijiste. Entrégalo solo si tu profesorado te lo pide.', S.seud);
}
$('btnExp').onclick = () => dl(`progreso_${S.seud}.json`, JSON.stringify({formato: 'forja-practica/1', app: APP_NAME, version: '2.0.0', asignatura: CURR.asignatura.nombre, seudonimo: S.seud, exportado: new Date().toISOString(),
  diccionario: {t: 'fecha y hora (ms desde 1970, UTC)', item: 'identificador de la pregunta', ok: 'acierto (true/false); en el consejo, plan aprobado', op: 'índice de la opción elegida (0 = primera)', act: 'actividades: lab (idx = índice de alineación, base = sin plan, plan = puntos por año en el orden atr-cap-suc-des-tec-flx), consejo (favor = votos a favor, args = argumentos oídos, cifras/choca = cifras que coinciden/no coinciden), conv (temas = momentos), aud (vistos, total, falsa)'},
  ev: S.ev.map(e => ({t: e.t, item: e.item, ok: e.ok, op: e.op})), act: S.act}, null, 1), 'application/json');
$('btnReset').onclick = async () => { if (!confirm(t('¿Borrar todas tus respuestas y actividades de este navegador?'))) return; calla(); S = {...BASE(), seud: seudo()}; await guardaYa(); go(0); };

/* ── 7 · profesorado ── */
let ANA = null;
const PROP = {facil: 'Casi todo el mundo acierta: quizá es demasiado fácil.', dificil: 'Menos del 30 % acierta: revisa el enunciado o la clave.', discrimina_poco: 'Discrimina poco: la aciertan igual quienes van bien y quienes van mal.', distractor_muerto: 'Hay opciones que nadie elige: sustitúyelas por errores frecuentes.'};
const actNum = (al, tipo, k) => { const v = (al.act || []).filter(a => a && a.tipo === tipo).map(a => Number(k(a))).filter(Number.isFinite); return v.length ? Math.max(...v) : null; };
function pintaProf() {
  const I = itemsL(), pend = I.filter(i => !i.rev).length;
  $('bancoInfo').textContent = t('{0} preguntas en {1} bloques. Pendientes de revisión: {2}. Las exportaciones salen en el idioma activo.', I.length, CURR.ra.length, pend);
  $('bancoVer').innerHTML = I.map(i => `<div class="de-frase"><p><span class="fa-chip">${esc(i.id)}</span> <span class="fa-chip">${esc(i.ra)} · ${esc(t('bloom.' + i.bloom))}</span> <span class="fa-chip ${i.rev ? 'ok' : 'aviso'}">${esc(i.rev ? t('revisada') : t('pendiente de revisión'))}</span></p><p><b>${esc(i.enunciado)}</b></p><ol type="A">${i.opciones.map((o, k) => `<li>${k === i.correcta ? '<b>✓ ' + esc(o) + '</b>' : esc(o)}</li>`).join('')}</ol><p class="help">${esc(i.explicacion)}</p></div>`).join('');
  $('critVer').innerHTML = CONSEJO.map(c => `<h4>${esc(c.n)} · ${esc(L(c.c))}</h4><ul class="fa-ul">${c.ideas.map(i => `<li>${esc(L(i.n))}</li>`).join('')}</ul>`).join('');
  if (!ANA) { $('anaBox').innerHTML = `<p class="empty">${esc(t('Carga los ficheros para ver la analítica. Con menos de 10 respuestas por pregunta, los indicadores no son fiables.'))}</p>`; return; }
  const z = v => v == null ? '—' : n1(v);
  $('anaBox').innerHTML = `<p class="help">${esc(t('{0} ficheros cargados.', ANA.al.length))}</p><h4>${esc(t('Mejor resultado de cada estudiante'))}</h4><div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(t('Seudónimo'))}</th><th>${esc(t('Respuestas'))}</th><th>${esc(t('Aciertos'))}</th><th>${esc(t('Laboratorio (índice)'))}</th><th>${esc(t('Consejo (argumentos)'))}</th><th>${esc(t('Conversaciones (momentos)'))}</th><th>${esc(t('Auditoría (errores vistos)'))}</th></tr></thead><tbody>${ANA.al.map(a => `<tr><td>${esc(a.seudonimo || '—')}</td><td>${a.ev.length}</td><td>${esc(a.ev.length ? pct(a.ev.filter(q => q.ok).length / a.ev.length) : '—')}</td><td>${z(actNum(a, 'lab', q => q.idx))}</td><td>${z(actNum(a, 'consejo', q => q.args))}</td><td>${z(actNum(a, 'conv', q => q.temas))}</td><td>${z(actNum(a, 'aud', q => q.vistos))}</td></tr>`).join('')}</tbody></table></div>
    <h4>${esc(t('Analítica de ítems'))}</h4><div class="table-wrap" tabindex="0"><table><thead><tr><th>${esc(t('Pregunta'))}</th><th>${esc(t('Bloque'))}</th><th>n</th><th>${esc(t('Aciertos'))}</th><th>${esc(t('Discriminación'))}</th><th>${esc(t('Propuestas'))}</th></tr></thead><tbody>${ANA.filas.map(f => `<tr><td>${esc(f.id)}</td><td>${esc(f.ra)}</td><td>${f.n}</td><td>${esc(pct(f.p))}</td><td>${f.disc == null ? '—' : esc(f.disc.toLocaleString(locale(), {maximumFractionDigits: 2}))}</td><td>${f.propuestas.map(p => esc(t(PROP[p]))).join('<br>') || '—'}</td></tr>`).join('')}</tbody></table></div><div class="actions"><button class="btn btn-ghost" id="btnAnaCsv" type="button">CSV</button></div>`;
  $('btnAnaCsv').onclick = () => dl('analitica_items.csv', csvDe([t('Pregunta'), t('Bloque'), 'n', t('Aciertos'), t('Discriminación'), t('Propuestas')], ANA.filas.map(f => [f.id, f.ra, f.n, f.p == null ? '' : f.p.toFixed(3), f.disc == null ? '' : f.disc.toFixed(3), f.propuestas.map(p => t(PROP[p])).join(' | ')])), 'text/csv;charset=utf-8');
}
$('impFiles').onchange = async e => {
  const ok = []; for (const f of e.target.files) { try { const j = JSON.parse(await f.text()); if (j.formato === 'forja-practica/1' && Array.isArray(j.ev)) ok.push({...j, act: Array.isArray(j.act) ? j.act : []}); } catch {} }
  if (!ok.length) return toast(t('Ningún fichero tenía el formato esperado')); ANA = {al: ok, filas: analitica(CURR, ok)}; pintaProf();
};
const nombreBase = () => slug(CURR.asignatura.nombre);
$('btnXml').onclick = () => dl(nombreBase() + '_moodle.xml', moodleXML(currEn(LANG)), 'application/xml');
$('btnGift').onclick = () => dl(nombreBase() + '.gift.txt', gift(currEn(LANG)), 'text/plain;charset=utf-8');
$('btnBancoCsv').onclick = () => dl(nombreBase() + '_banco.csv', csvDe(['id', t('Bloque'), 'bloom', t('Pregunta'), t('opciones'), t('correcta'), t('explicación'), t('revisada')], itemsL().map(i => [i.id, i.ra, i.bloom, i.enunciado, i.opciones.join(' | '), i.opciones[i.correcta], i.explicacion, i.rev ? 'x' : ''])), 'text/csv;charset=utf-8');

/* ── arranque ── */
window.addEventListener('langchange', () => { if (S.con && S.con.ej && step === 3) ejemplo(); });
/* nombre accesible de los pasos: Forja oculta la etiqueta de los que no son el actual */
const pasosBase = buildStepper; buildStepper = () => { pasosBase(); $$('#stepper [data-go]').forEach(b => { b.querySelector('.n').after(' '); b.setAttribute('aria-label', (b.querySelector('.n').textContent + ' ' + t(STEPS[+b.dataset.go])).trim()); }); };
const goBase = go; go = i => { if (i !== step) { calla(); paraDictado(); recienCon = recienCv = false; } goBase(i); };   // al cambiar de sala se callan las voces
(async () => {
  const p = await cargaEstado(); if (p) S = {...BASE(), ...p, op: {...BASE().op, ...(p.op || {})}}; if (!S.seud) S.seud = seudo();
  const ids = new Set(CURR.items.map(i => i.id)); S.ev = (S.ev || []).filter(e => ids.has(e.item)); if (S.sel && !ids.has(S.sel.item)) { S.sel = null; S.resp = null; }
  iniciaUI(); try { window.speechSynthesis && speechSynthesis.getVoices(); } catch {} go(0);
})();
