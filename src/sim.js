/* ══ Laboratorio de estrategia: modelo didáctico, determinista y transparente. Los coeficientes son inventados para enseñar
   relaciones (ajuste, retardo, complementariedad), NO estimaciones empíricas. Lógica pura: se prueba en Node. ══ */
const PALANCAS = [
  {id: 'atr', tema: '2.2', col: '#1F6FB2', n: T3('Atracción y selección', 'Attraction and selection', 'Atração e seleção'), d: T3('Trae competencias rápido; sin acogida ni relevo, se van pronto.', 'Brings competencies quickly; without onboarding or a career path, people leave soon.', 'Traz competências depressa; sem integração nem carreira, saem cedo.')},
  {id: 'cap', tema: '3.1', col: '#0E8C7A', n: T3('Capacitación', 'Training', 'Formação'), d: T3('Rinde con retardo: parte de su efecto llega al año siguiente.', 'Pays off with a lag: part of its effect arrives the following year.', 'Rende com atraso: parte do efeito chega no ano seguinte.')},
  {id: 'suc', tema: '3.1.4', col: '#6B4FD8', n: T3('Sucesión y carrera', 'Succession and career', 'Sucessão e carreira'), d: T3('Prepara relevos para puestos clave y da razones para quedarse.', 'Prepares successors for key posts and gives reasons to stay.', 'Prepara sucessores para postos-chave e dá razões para ficar.')},
  {id: 'des', tema: '4.1', col: '#C98200', n: T3('Desempeño y retroalimentación', 'Performance and feedback', 'Desempenho e feedback'), d: T3('Mejora el clima y orienta el esfuerzo hacia la estrategia.', 'Improves climate and points effort towards the strategy.', 'Melhora o clima e orienta o esforço para a estratégia.')},
  {id: 'tec', tema: '4.2.1', col: '#2E4B6B', n: T3('Tecnología y analítica', 'Technology and analytics', 'Tecnologia e analítica'), d: T3('Multiplica la capacitación; sin ella, genera rechazo.', 'Multiplies training; without it, it breeds resistance.', 'Multiplica a formação; sem ela, gera rejeição.')},
  {id: 'flx', tema: '5.2', col: '#E4572E', n: T3('Flexibilidad y equidad', 'Flexibility and equity', 'Flexibilidade e equidade'), d: T3('Retiene y mejora el clima.', 'Retains people and improves climate.', 'Retém e melhora o clima.')}
];
const PRESU = 10, PMAX = 4, ANIOS = 3;
const KPIS = [
  {id: 'comp', u: '%', n: T3('Competencias críticas cubiertas', 'Critical competencies covered', 'Competências críticas cobertas'), mejor: 1},
  {id: 'rot', u: '%', n: T3('Rotación anual', 'Annual turnover', 'Rotatividade anual'), mejor: -1},
  {id: 'clima', u: '', n: T3('Clima laboral (0-100)', 'Work climate (0-100)', 'Clima laboral (0-100)'), mejor: 1},
  {id: 'rel', u: '%', n: T3('Puestos clave con relevo', 'Key posts with a successor', 'Postos-chave com sucessor'), mejor: 1}
];
const EMPRESAS = [
  {id: 'valle', plantilla: 1200, costeBaja: 64, punto: 480, ini: {comp: 58, rot: 27, clima: 52, rel: 25}, P: 2, D: 5, w: {comp: .4, rot: .35, clima: .1, rel: .15}, ef: {flx: .8, des: 1.1, atr: .8, cap: 1.25, suc: .8},
   n: T3('Alimentos Valle Alto', 'Valle Alto Foods', 'Alimentos Valle Alto'), sec: T3('Industria alimentaria · 1200 personas', 'Food manufacturing · 1,200 people', 'Indústria alimentar · 1200 pessoas'),
   est: T3('Crecer en exportación con costes controlados y calidad certificada.', 'Grow exports with controlled costs and certified quality.', 'Crescer na exportação com custos controlados e qualidade certificada.'),
   ctx: T3('Dos plantas a turnos. El 27 % de la plantilla se va cada año, casi siempre en los seis primeros meses. Un cliente extranjero exige certificar la línea en dieciocho meses y hay pocas personas que dominen el proceso.', 'Two plants on shifts. 27% of the workforce leaves every year, nearly always in the first six months. A foreign customer demands that the line be certified within eighteen months and few people master the process.', 'Duas fábricas por turnos. 27 % do pessoal sai todos os anos, quase sempre nos primeiros seis meses. Um cliente estrangeiro exige certificar a linha em dezoito meses e poucas pessoas dominam o processo.'),
   ev: {2: {rot: 5, tx: T3('Un competidor abre una planta a doce kilómetros y paga más a operarios con experiencia.', 'A competitor opens a plant twelve kilometres away and pays experienced operators more.', 'Um concorrente abre uma fábrica a doze quilómetros e paga mais a operários experientes.')}, 3: {comp: -9, tx: T3('Llega la línea automatizada: parte de lo que la plantilla sabía hacer deja de servir.', 'The automated line arrives: part of what the workforce knew how to do is no longer useful.', 'Chega a linha automatizada: parte do que o pessoal sabia fazer deixa de servir.')}}},
  {id: 'arboleda', plantilla: 800, costeBaja: 80, punto: 420, ini: {comp: 66, rot: 21, clima: 45, rel: 30}, P: 2.2, D: 4, w: {comp: .2, rot: .25, clima: .35, rel: .2}, ef: {flx: 1.35, des: 1.1, atr: .7, cap: .75, suc: 1.1},
   n: T3('Red Clínica Arboleda', 'Arboleda Clinics', 'Rede Clínica Arboleda'), sec: T3('Servicios de salud · 800 personas', 'Health services · 800 people', 'Serviços de saúde · 800 pessoas'),
   est: T3('Diferenciarse por la calidad de la atención y abrir dos clínicas.', 'Stand out through quality of care and open two clinics.', 'Diferenciar-se pela qualidade dos cuidados e abrir duas clínicas.'),
   ctx: T3('Seis clínicas en una región. La valoración de los pacientes cae cuando cambia el personal de enfermería. Las guardias se reparten mal y la mitad de las jefaturas se jubila en cinco años.', 'Six clinics in one region. Patient ratings fall when nursing staff change. On-call shifts are poorly distributed and half of the unit heads retire within five years.', 'Seis clínicas numa região. A avaliação dos pacientes cai quando muda o pessoal de enfermagem. Os turnos de urgência estão mal distribuídos e metade das chefias reforma-se em cinco anos.'),
   ev: {2: {clima: -8, rot: 3, tx: T3('Un invierno muy duro: guardias dobles y agotamiento en enfermería.', 'A very hard winter: double shifts and exhaustion in nursing.', 'Um inverno muito duro: turnos duplos e esgotamento na enfermagem.')}, 3: {rel: -14, comp: -4, tx: T3('Se abren las dos clínicas nuevas: hacen falta jefaturas y equipos formados.', 'The two new clinics open: unit heads and trained teams are needed.', 'Abrem as duas novas clínicas: são precisas chefias e equipas formadas.')}}},
  {id: 'pagora', plantilla: 350, costeBaja: 190, punto: 390, ini: {comp: 62, rot: 24, clima: 60, rel: 18}, P: 2.4, D: 7, w: {comp: .45, rot: .25, clima: .1, rel: .2}, ef: {flx: .9, des: .7, atr: 1.5, cap: 1, suc: 1.1},
   n: T3('Pagora Digital', 'Pagora Digital', 'Pagora Digital'), sec: T3('Tecnología financiera · 350 personas en cuatro países', 'Financial technology · 350 people in four countries', 'Tecnologia financeira · 350 pessoas em quatro países'),
   est: T3('Liderar por innovación y expandirse a cuatro países.', 'Lead through innovation and expand to four countries.', 'Liderar pela inovação e expandir-se a quatro países.'),
   ctx: T3('Equipos en México, Colombia, Brasil y España, casi todos en remoto. El producto depende de unas pocas personas muy buscadas. Cada país aplica sus propias normas de evaluación y ascenso.', 'Teams in Mexico, Colombia, Brazil and Spain, nearly all remote. The product depends on a few highly sought-after people. Each country applies its own appraisal and promotion rules.', 'Equipas no México, na Colômbia, no Brasil e em Espanha, quase todas em remoto. O produto depende de poucas pessoas muito procuradas. Cada país aplica as suas regras de avaliação e promoção.'),
   ev: {2: {rot: 6, tx: T3('Empresas extranjeras contratan en remoto a tus perfiles clave y pagan en moneda fuerte.', 'Foreign companies hire your key profiles remotely and pay in hard currency.', 'Empresas estrangeiras contratam em remoto os seus perfis-chave e pagam em moeda forte.')}, 3: {comp: -10, tx: T3('Las herramientas de IA cambian el trabajo de desarrollo: hacen falta competencias nuevas.', 'AI tools change development work: new competencies are needed.', 'As ferramentas de IA mudam o trabalho de desenvolvimento: são precisas competências novas.')}}}
];
const EMP = id => EMPRESAS.find(e => e.id === id);
const ESTRES = [
  {id: 'talento', n: T3('Guerra por el talento', 'War for talent', 'Guerra pelo talento'), d: T3('El mercado tira más de tu gente todos los años.', 'The market pulls harder on your people every year.', 'O mercado puxa mais pelas suas pessoas todos os anos.'), mod: {rot: 4}},
  {id: 'tecno', n: T3('Salto tecnológico', 'Technological leap', 'Salto tecnológico'), d: T3('Las competencias caducan más deprisa.', 'Competencies expire faster.', 'As competências caducam mais depressa.'), mod: {comp: -5}},
  {id: 'crisis', n: T3('Recorte de presupuesto', 'Budget cut', 'Corte de orçamento'), d: T3('El tercer año solo se ejecuta la mitad de lo previsto.', 'In the third year only half of the plan is carried out.', 'No terceiro ano só se executa metade do previsto.'), corte: .5},
  {id: 'reputa', n: T3('Crisis de confianza', 'Crisis of trust', 'Crise de confiança'), d: T3('Un conflicto interno daña el clima cada año.', 'An internal conflict damages climate every year.', 'Um conflito interno prejudica o clima todos os anos.'), mod: {clima: -6}}
];
const _f = x => 1 - Math.exp(-0.55 * (x || 0)), _cl = (x, a, b) => Math.max(a, Math.min(b, x)), _r1 = x => Math.round(x * 10) / 10;
const VACIO = () => ({atr: 0, cap: 0, suc: 0, des: 0, tec: 0, flx: 0});
const gasto = p => Object.values(p).reduce((s, v) => s + (v || 0), 0);
function indice(e, k) { return _r1(e.w.comp * k.comp + e.w.rot * _cl(100 - 2.2 * k.rot, 0, 100) + e.w.clima * k.clima + e.w.rel * k.rel); }
/* un año: estado anterior + decisiones de este año y del anterior + suceso → estado nuevo y efectos con nombre (para explicar) */
function anio(e, k, p, prev, ev = {}, mod = {}) {
  const f = {}; PALANCAS.forEach(x => { f[x.id] = _f(p[x.id]); });
  const capE = (0.6 * f.cap + 0.4 * _f(prev.cap)) * e.ef.cap, notas = [];
  const rechazo = p.tec >= 2 && p.cap === 0 && prev.cap === 0, puerta = p.atr >= 3 && p.cap === 0, sinCarrera = p.atr >= 3 && p.suc === 0;
  if (rechazo) notas.push('rechazo'); if (puerta) notas.push('puerta'); if (sinCarrera) notas.push('sincarrera');
  if (p.tec >= 1 && p.cap >= 2) notas.push('sinergia'); if (prev.cap >= 2) notas.push('retardo'); if (p.des >= 1 && p.flx >= 1) notas.push('clima');
  const rot = _cl(k.rot + e.P + (ev.rot || 0) + (mod.rot || 0) - 3.6 * f.flx * e.ef.flx - 2.4 * f.des * e.ef.des - 2.6 * f.suc * e.ef.suc - f.cap - 0.04 * (k.clima - 50) + (puerta ? 2.5 : 0) + (sinCarrera ? 1.5 : 0), 4, 60);
  const comp = _cl(k.comp - e.D + (ev.comp || 0) + (mod.comp || 0) - 0.15 * (rot - 10) + 11 * f.atr * e.ef.atr + 15 * capE * (1 + 0.4 * f.tec) + 3 * f.des * e.ef.des, 10, 98);
  const clima = _cl(k.clima - 3 + (ev.clima || 0) + (mod.clima || 0) + 6 * f.flx * e.ef.flx + 5 * f.des * e.ef.des + 2 * f.cap + 2 * f.suc - (rechazo ? 7 : 0), 5, 98);
  const rel = _cl(k.rel - 5 + (ev.rel || 0) + 19 * f.suc * e.ef.suc + 6 * capE - 0.1 * (rot - 10), 0, 98);
  return {k: {comp: _r1(comp), rot: _r1(rot), clima: _r1(clima), rel: _r1(rel)}, notas};
}
/* plan = [p1, p2, p3]; escenario opcional de ESTRES */
function simula(e, plan, esc = null) {
  const tray = [{...e.ini}], notas = []; let k = e.ini, prev = VACIO();
  plan.forEach((p0, i) => {
    let p = p0; if (esc && esc.corte && i === 2) { p = {}; PALANCAS.forEach(x => { p[x.id] = p0[x.id] * esc.corte; }); }
    const r = anio(e, k, p, prev, e.ev[i + 1], (esc && esc.mod) || {}); k = r.k; prev = p; tray.push(k); notas.push(r.notas);
  });
  return {tray, notas, idx: tray.map(x => indice(e, x))};
}
const SINPLAN = n => Array.from({length: n}, VACIO);
/* expediente: las cifras que el estudiante puede defender (y con las que el código contrasta lo que dice) */
function expediente(e, plan) {
  const s = simula(e, plan), b = simula(e, SINPLAN(plan.length)), n = plan.length, F = s.tray[n], B = b.tray[n];
  const inv = plan.reduce((x, p) => x + gasto(p), 0) * e.punto;
  let evitadas = 0; for (let i = 1; i <= n; i++) evitadas += (b.tray[i].rot - s.tray[i].rot) / 100 * e.plantilla;
  evitadas = Math.round(evitadas); const ahorro = evitadas * e.costeBaja, roi = inv ? Math.round((ahorro - inv) / inv * 100) : 0;
  const estres = ESTRES.map(x => ({id: x.id, idx: simula(e, plan, x).idx[n], base: simula(e, SINPLAN(n), x).idx[n]}));
  const peor = [...estres].sort((x, y) => x.idx - y.idx)[0], tot = {}; PALANCAS.forEach(p => { tot[p.id] = plan.reduce((x, q) => x + q[p.id], 0); });
  const g = gasto(tot), mayor = PALANCAS.slice().sort((x, y) => tot[y.id] - tot[x.id])[0].id;
  return {emp: e.id, n, ini: e.ini, fin: F, sin: B, idx0: s.idx[0], idxF: s.idx[n], idxS: b.idx[n], inv, evitadas, ahorro, roi, estres, peor: peor.id, tot, mayor, cuota: g ? Math.round(tot[mayor] / g * 100) : 0};
}
if (typeof module !== 'undefined') module.exports = {PALANCAS, KPIS, EMPRESAS, ESTRES, simula, expediente, gasto, SINPLAN, VACIO};
