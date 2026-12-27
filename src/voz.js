/* ══ Voz: síntesis y reconocimiento del propio navegador (sin servidores de la app). ══ */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const VOZ = {tok: 0, rec: null, quien: null};
const marcaVoz = id => { VOZ.quien = id; $$('[data-voz]').forEach(x => x.classList.toggle('de-habla', !!id && x.dataset.voz === id)); };
function calla() { VOZ.tok++; try { window.speechSynthesis && speechSynthesis.cancel(); } catch {} marcaVoz(null); }
/* cada personaje recibe una voz distinta si el sistema tiene varias; si no, cambia el tono */
function vozDe(i, lg) {
  const vs = speechSynthesis.getVoices().filter(v => (v.lang || '').toLowerCase().startsWith(lg)); if (!vs.length) return null;
  const loc = LOCALE[lg].toLowerCase(), o = [...vs.filter(v => v.lang.toLowerCase() === loc), ...vs.filter(v => v.lang.toLowerCase() !== loc)]; return o[i % o.length];
}
/* dice un texto frase a frase (Chrome corta los textos largos) y resuelve true si termina sin que lo interrumpan */
async function habla(txt, {id = '', i = 0, g = 'f', lang = LANG} = {}) {
  calla(); if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
  const tok = VOZ.tok; marcaVoz(id);
  for (const fr of String(txt).match(/[^.!?…]+[.!?…]*/g) || []) {
    if (tok !== VOZ.tok) return false;
    await new Promise(ok => {
      const u = new SpeechSynthesisUtterance(fr.trim()), fin = () => { clearTimeout(tm); ok(); }, tm = setTimeout(fin, 3000 + fr.length * 110);   // si el navegador no avisa del final, sigue
      u.lang = LOCALE[lang]; const v = vozDe(i, lang); if (v) u.voice = v; u.pitch = (g === 'f' ? 1.12 : 0.82) + (i % 3) * 0.05; u.rate = 1; u.onend = fin; u.onerror = fin;
      try { speechSynthesis.speak(u); } catch { fin(); }
    });
  }
  if (tok !== VOZ.tok) return false; marcaVoz(null); return true;
}
const paraDictado = () => { if (VOZ.rec) { try { VOZ.rec.stop(); } catch {} } };
/* dicta en un campo. silencio (ms): se para sola tras esa pausa. alFin({seg, oido}) al terminar */
function dicta(campo, boton, {lang = LANG, silencio = 0, alFin, estado} = {}) {
  if (!SR) { toast(t('Tu navegador no transcribe la voz (prueba Chrome o Edge). Puedes escribir.'), 7000); return false; }
  if (VOZ.rec) { paraDictado(); return false; }
  calla(); const base = campo.value.trim() ? campo.value.trim() + ' ' : ''; let fin = '', t0 = 0, t1 = 0, tm;
  const r = VOZ.rec = new SR(); r.lang = LOCALE[lang]; r.interimResults = true; r.continuous = true;
  const pon = on => { boton.classList.toggle('de-rec', on); boton.setAttribute('aria-pressed', on ? 'true' : 'false'); const l = boton.querySelector('span'); if (l) l.textContent = on ? t('Escuchando… (pulsa para parar)') : t('Hablar'); };
  const di = m => { if (estado) estado.textContent = m; };
  r.onresult = e => {
    let inter = ''; if (!t0) t0 = Date.now(); t1 = Date.now();
    for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + ' '; else inter += x[0].transcript; }
    campo.value = (base + fin + inter).trim(); clearTimeout(tm); if (silencio) tm = setTimeout(paraDictado, silencio);
  };
  let error = false;
  r.onerror = e => { error = true; const p = t('No hay permiso para usar el micrófono. Actívalo en el navegador o escribe.'); di({'not-allowed': p, 'service-not-allowed': p, 'no-speech': t('No se ha oído nada. Vuelve a intentarlo.'), network: t('El reconocimiento de voz necesita conexión. Escribe tu respuesta.'), 'audio-capture': t('No se encuentra ningún micrófono.')}[e.error] || ''); };
  r.onend = () => { clearTimeout(tm); VOZ.rec = null; pon(false); if (!error) di(''); if (alFin) alFin({seg: t0 ? Math.round((t1 - t0) / 100) / 10 : 0, oido: !!fin.trim() && !error}); };
  try { r.start(); pon(true); di(t('Habla ahora: el texto aparece mientras hablas.')); return true; } catch { VOZ.rec = null; pon(false); return false; }
}
