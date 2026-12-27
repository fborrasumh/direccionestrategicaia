/* ══ Consejo de administración: quién pregunta, qué espera oír, cómo se cuentan las ideas y las cifras y cómo se vota.
   El voto lo decide el código con reglas visibles. Lógica pura (usa norm() de 30-verify y L()). ══ */
const _rx = (es, en, pt) => ({es, en, pt});
const CONSEJO = [
  {id: 'pres', ini: 'BM', col: '#E4572E', g: 'f', n: 'Beatriz Montalvo', c: T3('Presidenta', 'Chair', 'Presidente'), foco: T3('Estrategia y prioridades', 'Strategy and priorities', 'Estratégia e prioridades'),
   q: [T3('¿Qué tiene que ver este plan de talento con la estrategia de la compañía? Convénzame de que no es solo un plan de recursos humanos.', 'What does this talent plan have to do with the company’s strategy? Convince me it is not just an HR plan.', 'O que tem este plano de talento a ver com a estratégia da empresa? Convença-me de que não é só um plano de recursos humanos.'),
       T3('Si solo pudiera quedarse con una línea de este plan, ¿cuál sería y a qué renunciaría?', 'If you could keep only one line of this plan, which would it be and what would you give up?', 'Se só pudesse ficar com uma linha deste plano, qual seria e a que renunciaria?')],
   ideas: [
    {id: 'estrategia', n: T3('Vincula el plan con la estrategia de la empresa', 'Links the plan to the company’s strategy', 'Liga o plano à estratégia da empresa'), rx: _rx('estrateg|alinea|exporta|innova|calidad de|certific|expan|diferenci', 'strateg|align|export|innovat|quality of|certif|expan|differentiat', 'estrateg|alinha|exporta|inova|qualidade d|certific|expan|diferenci'), rep: T3('Sigo sin ver el vínculo. ¿Qué objetivo de la compañía se quedaría sin cumplir si no aprobamos esto?', 'I still do not see the link. Which company goal would be missed if we do not approve this?', 'Continuo sem ver a ligação. Que objetivo da empresa ficaria por cumprir se não aprovarmos isto?')},
    {id: 'prioridad', n: T3('Explica qué prioriza y a qué renuncia', 'Explains what is prioritised and what is given up', 'Explica o que prioriza e a que renuncia'), rx: _rx('priori|renunci|en lugar de|en vez de|sacrific|primero|dejamos de|a cambio|concentra|apost', 'priorit|give up|gave up|instead of|rather than|sacrific|first|trade|concentrat|focus|bet ', 'priori|renunci|em vez de|em lugar de|sacrific|primeiro|deixamos de|em troca|concentra|apost'), rep: T3('Todo no puede ser prioritario. ¿Qué ha dejado fuera a propósito?', 'Not everything can be a priority. What have you left out on purpose?', 'Nem tudo pode ser prioritário. O que deixou de fora de propósito?')},
    {id: 'negocio', n: T3('Traduce el plan a un resultado de negocio o de cliente', 'Translates the plan into a business or customer result', 'Traduz o plano num resultado de negócio ou de cliente'), rx: _rx('client|pacient|mercado|venta|ingres|productiv|competitiv|negocio|usuari', 'customer|client|patient|market|sales|revenue|productiv|competitiv|business|user', 'client|pacient|mercado|venda|receita|produtiv|competitiv|negocio|utilizador|usuari'), rep: T3('¿Y qué notará el cliente, o el negocio, dentro de tres años?', 'And what will the customer, or the business, notice in three years?', 'E o que notará o cliente, ou o negócio, daqui a três anos?')}]},
  {id: 'fin', ini: 'OT', col: '#1F6FB2', g: 'm', n: 'Óscar Treviño', c: T3('Consejero de finanzas', 'Finance director', 'Conselheiro de finanças'), foco: T3('Coste, retorno y cifras', 'Cost, return and figures', 'Custo, retorno e números'),
   q: [T3('Me está pidiendo dinero. ¿Cuánto cuesta, qué recuperamos y con qué cifra lo sostiene?', 'You are asking me for money. How much does it cost, what do we get back and which figure supports it?', 'Está a pedir-me dinheiro. Quanto custa, o que recuperamos e com que número o sustenta?'),
       T3('Si el año que viene hay que recortar a la mitad, ¿qué se rompe primero y cuánto nos cuesta?', 'If we have to cut the budget in half next year, what breaks first and how much does it cost us?', 'Se no próximo ano for preciso cortar para metade, o que se parte primeiro e quanto nos custa?')],
   ideas: [
    {id: 'coste', n: T3('Dice cuánto cuesta el plan', 'States how much the plan costs', 'Diz quanto custa o plano'), rx: _rx('cuesta|coste|costo|inver[st]|presupuest|gast', 'cost|invest|budget|spend|spent', 'custa|custo|investi|orcament|gast'), rep: T3('No le he oído el coste. ¿De cuánto estamos hablando?', 'I have not heard the cost. How much are we talking about?', 'Não lhe ouvi o custo. De quanto estamos a falar?')},
    {id: 'retorno', n: T3('Explica qué se recupera o se ahorra', 'Explains what is recovered or saved', 'Explica o que se recupera ou se poupa'), rx: _rx('retorno|ahorr|recuper|benefici|rentab|evita|roi\\b', 'return|sav(?:e|ing)|recover|benefit|profitab|avoid|roi\\b', 'retorno|poupa|recuper|benefici|rentab|evita|roi\\b'), rep: T3('Eso es lo que gastamos. ¿Y lo que recuperamos?', 'That is what we spend. And what do we get back?', 'Isso é o que gastamos. E o que recuperamos?')},
    {id: 'cifra', n: T3('Sostiene el argumento con una cifra de su expediente', 'Supports the argument with a figure from the dossier', 'Sustenta o argumento com um número do dossiê'), rx: null, rep: T3('Deme una cifra de su expediente, no una impresión.', 'Give me a figure from your dossier, not an impression.', 'Dê-me um número do seu dossiê, não uma impressão.')}]},
  {id: 'pla', ini: 'IN', col: '#0E8C7A', g: 'f', n: 'Itzel Navarrete', c: T3('Representante de la plantilla', 'Employee representative', 'Representante dos trabalhadores'), foco: T3('Personas, equidad y condiciones', 'People, equity and conditions', 'Pessoas, equidade e condições'),
   q: [T3('Hablan de indicadores, pero yo represento a personas. ¿Qué cambia para quien trabaja aquí y quién se queda fuera?', 'You talk about indicators, but I represent people. What changes for those who work here and who is left out?', 'Falam de indicadores, mas eu represento pessoas. O que muda para quem trabalha aqui e quem fica de fora?'),
       T3('La plantilla ya ha visto pasar otros planes. ¿Por qué deberían creer en este?', 'Staff have seen other plans come and go. Why should they believe in this one?', 'As pessoas já viram passar outros planos. Porque deveriam acreditar neste?')],
   ideas: [
    {id: 'equidad', n: T3('Trata la equidad: a quién llega y con qué criterio', 'Deals with equity: who it reaches and by what criterion', 'Trata a equidade: a quem chega e com que critério'), rx: _rx('equidad|equitativ|just[oai]|igual|transparen|criterio|divers|mujer|discrimin|todas las personas|todos los', 'equit|fair|equal|transparen|criteri|divers|women|discriminat|everyone|all staff', 'equidade|equitativ|just[oai]|igual|transparen|criterio|divers|mulher|discrimin|todas as pessoas|todos os'), rep: T3('¿Con qué criterio decide quién accede y quién no? Eso es lo que me van a preguntar.', 'By what criterion do you decide who gets access and who does not? That is what I will be asked.', 'Com que critério decide quem tem acesso e quem não tem? É isso que me vão perguntar.')},
    {id: 'participa', n: T3('Cuenta con la plantilla: escucha y participación', 'Involves staff: listening and participation', 'Conta com as pessoas: escuta e participação'), rx: _rx('escuch|particip|consult|dialog|encuesta|negoci|representa|sindica|opini|comite|preguntar', 'listen|particip|consult|dialog|survey|negotiat|union|opinion|committee|ask(?:ed|ing)? (?:staff|people|them)|involve', 'escut|particip|consult|dialog|inquerito|negoci|sindica|opini|comite|comissao|perguntar|ouvi'), rep: T3('¿Se lo ha preguntado a alguien de la planta o lo han decidido en este despacho?', 'Have you asked anyone on the floor, or was it decided in this office?', 'Perguntou a alguém que lá trabalha ou decidiram neste gabinete?')},
    {id: 'condiciones', n: T3('Concreta mejoras en el trabajo diario', 'Specifies improvements in daily work', 'Concretiza melhorias no trabalho diário'), rx: _rx('flexib|horari|turno|concilia|carga|salud|salari|carrera|promoci|ascen|formaci|capacita|teletrabaj|remoto|descans|guardia', 'flexib|schedul|shift|work life|balance|workload|health|salar|pay|career|promot|training|remote|rest', 'flexib|horari|turno|concilia|carga|saude|salari|carreira|promoc|formac|teletrabalh|remoto|descans|escala'), rep: T3('Póngame un ejemplo de algo que mejore el lunes por la mañana de una persona concreta.', 'Give me an example of something that improves one specific person’s Monday morning.', 'Dê-me um exemplo de algo que melhore a segunda-feira de manhã de uma pessoa concreta.')}]},
  {id: 'ops', ini: 'DO', col: '#C98200', g: 'm', n: 'Daniel Okafor', c: T3('Consejero de operaciones internacionales', 'International operations director', 'Conselheiro de operações internacionais'), foco: T3('Ejecución y contexto local', 'Execution and local context', 'Execução e contexto local'),
   q: [T3('En el papel todo encaja. ¿Quién lo hace, en qué orden y qué cambia de una sede a otra?', 'On paper everything fits. Who does it, in what order, and what changes from one site to another?', 'No papel tudo encaixa. Quem o faz, por que ordem e o que muda de uma sede para outra?'),
       T3('Mis mandos intermedios ya no dan abasto. ¿Cómo piensa que esto llegue al terreno?', 'My middle managers are already overloaded. How do you expect this to reach the ground?', 'As minhas chefias intermédias já não têm mãos a medir. Como pensa que isto chegue ao terreno?')],
   ideas: [
    {id: 'calendario', n: T3('Da un calendario o unas fases', 'Gives a timetable or phases', 'Dá um calendário ou fases'), rx: _rx('primer(?:o|a|os|as)? (?:ano|mes|fase|trimestre|semestre|paso)|segundo ano|tercer ano|fase|calendario|trimestre|semestre|meses|etapa|piloto|ano (?:uno|dos|tres|1|2|3)', 'first (?:year|month|phase|quarter|step)|second year|third year|phase|timetable|timeline|quarter|months|stage|pilot|year (?:one|two|three|1|2|3)', 'primeiro (?:ano|mes|trimestre|semestre|passo)|primeira fase|segundo ano|terceiro ano|fase|calendario|trimestre|semestre|meses|etapa|piloto|ano (?:um|dois|tres|1|2|3)'), rep: T3('¿Qué estará hecho dentro de seis meses que hoy no lo está?', 'What will be done in six months that is not done today?', 'O que estará feito daqui a seis meses que hoje não está?')},
    {id: 'responsable', n: T3('Dice quién lo ejecuta y con qué apoyo', 'Says who carries it out and with what support', 'Diz quem o executa e com que apoio'), rx: _rx('responsab|mandos|jefa|jefe|jefatur|supervis|lider|gerent|equipo de|directiv|coordina|encarg', 'responsib|manager|supervis|leader|head of|team of|in charge|coordinat|owner', 'responsa|chefia|chefe|supervis|lider|gerent|gestor|equipa de|diret|coordena|encarreg'), rep: T3('No me ha dicho un responsable. ¿A quién llamo si esto se atasca?', 'You have not named anyone responsible. Who do I call if this gets stuck?', 'Não me disse um responsável. A quem telefono se isto encravar?')},
    {id: 'local', n: T3('Adapta el plan al contexto local o de cada sede', 'Adapts the plan to the local or site context', 'Adapta o plano ao contexto local ou de cada sede'), rx: _rx('local|cada (?:pais|sede|planta|clinica|centro)|adapt|cultur|contexto|region|filial|paises|normativ|legisla', 'local|each (?:country|site|plant|clinic|centre|center)|every (?:country|site|plant|clinic)|adapt|cultur|context|region|subsidiar|countries|regulation|legislat', 'local|cada (?:pais|sede|fabrica|clinica|centro)|adapt|cultur|contexto|regia|filial|paises|normativ|legisla'), rep: T3('¿La misma receta para todas las sedes? ¿Qué puede decidir cada una?', 'The same recipe for every site? What can each one decide?', 'A mesma receita para todas as sedes? O que pode cada uma decidir?')}]},
  {id: 'ind', ini: 'CL', col: '#6B4FD8', g: 'f', n: 'Carmen Lozano', c: T3('Consejera independiente', 'Independent director', 'Conselheira independente'), foco: T3('Riesgos, alternativas y evidencia', 'Risks, alternatives and evidence', 'Riscos, alternativas e evidência'),
   q: [T3('Imagine que dentro de tres años el plan ha fracasado. ¿Por qué ha sido y cómo lo habríamos visto venir?', 'Imagine that in three years the plan has failed. Why did it happen and how would we have seen it coming?', 'Imagine que daqui a três anos o plano fracassou. Porquê e como o teríamos visto chegar?'),
       T3('¿Qué otra opción consideró en serio y por qué la descartó?', 'What other option did you seriously consider and why did you discard it?', 'Que outra opção considerou a sério e porque a descartou?')],
   ideas: [
    {id: 'riesgo', n: T3('Reconoce un riesgo concreto del plan', 'Acknowledges a specific risk of the plan', 'Reconhece um risco concreto do plano'), rx: _rx('riesgo|fracas|fall(?:ar|a|o)|amenaz|peligro|vulnerab|incertid|podria salir mal|debilidad', 'risk|fail|threat|danger|vulnerab|uncertain|go wrong|weakness', 'risco|fracass|falh|ameac|perigo|vulnerab|incert|correr mal|fraqueza|debilidade'), rep: T3('Todo plan tiene un punto débil. ¿Cuál es el del suyo?', 'Every plan has a weak point. What is yours?', 'Todo o plano tem um ponto fraco. Qual é o do seu?')},
    {id: 'planb', n: T3('Ofrece una alternativa o un plan B', 'Offers an alternative or a plan B', 'Oferece uma alternativa ou um plano B'), rx: _rx('plan b|alternativ|si no funciona|en caso de|si (?:cae|sube|baja|falla|ocurre)|opcion|descart|conting|corregir|ajustar', 'plan b|alternativ|if it does not|if it doesn|in case|if (?:it|turnover|this) (?:falls|rises|fails|happens)|option|discard|conting|correct|adjust', 'plano b|alternativ|se nao funcionar|em caso de|se (?:cair|subir|baixar|falhar|acontecer)|opcao|opcoes|descart|conting|corrigir|ajustar'), rep: T3('Y si ese riesgo se cumple, ¿qué haría al día siguiente?', 'And if that risk comes true, what would you do the next day?', 'E se esse risco se concretizar, o que faria no dia seguinte?')},
    {id: 'seguimiento', n: T3('Dice cómo se medirá y cuándo se revisará', 'Says how it will be measured and when it will be reviewed', 'Diz como se medirá e quando se revê'), rx: _rx('indicador|medir|medi(?:mos|remos|cion)|seguimiento|revis|cada (?:mes|trimestre|semestre|ano)|cuadro de mando|umbral|alerta|evalu', 'indicator|measur|monitor|track|review|every (?:month|quarter|six|year)|dashboard|threshold|alert|evaluat', 'indicador|medir|medi(?:mos|remos|cao)|seguimento|acompanha|rever|revis|cada (?:mes|trimestre|semestre|ano)|painel|limiar|alerta|avalia'), rep: T3('¿Qué dato me haría levantar la mano antes de que sea tarde?', 'Which data point would make me raise my hand before it is too late?', 'Que dado me faria levantar a mão antes de ser tarde?')}]}
];
const CONS = id => CONSEJO.find(c => c.id === id);
const TXC = {
  abre: T3('Se abre la sesión. Tiene la palabra: presente su estrategia de talento y diga qué pide a este consejo.', 'The meeting is open. You have the floor: present your talent strategy and say what you ask of this board.', 'Está aberta a sessão. Tem a palavra: apresente a sua estratégia de talento e diga o que pede a este conselho.'),
  abre2: T3('Retomamos la sesión. Díganos qué ha cambiado en su propuesta desde la última vez.', 'We resume the meeting. Tell us what has changed in your proposal since last time.', 'Retomamos a sessão. Diga-nos o que mudou na sua proposta desde a última vez.'),
  paso: T3('En su exposición ya ha respondido a lo que me preocupaba. No tengo preguntas.', 'Your presentation has already answered my concerns. I have no questions.', 'Na sua exposição já respondeu ao que me preocupava. Não tenho perguntas.'),
  cierra: T3('Último turno. En un minuto: ¿por qué deberíamos aprobar este plan hoy?', 'Last turn. In one minute: why should we approve this plan today?', 'Última intervenção. Num minuto: porque deveríamos aprovar este plano hoje?')
};
const MIN_PAL = 10;   // por debajo de este número de palabras no se cuentan ideas: una lista de palabras clave no es un argumento
const palabras = s => (String(s || '').trim().match(/[\p{L}\p{N}]+/gu) || []).length;

/* cifras dichas: admite 1.200, 1,200, 18,5, 14 millones… Los enteros ≤ 3 y los años no se miran */
function cifrasDe(txt) {
  const out = [], s = String(txt || ''), rx = /\d+(?:[.,\s]\d{3})+(?![\d])|\d+(?:[.,]\d+)?/g; let m;
  while ((m = rx.exec(s))) {
    const raw = m[0]; let v = /^\d{1,3}(?:[.,\s]\d{3})+$/.test(raw) ? +raw.replace(/[.,\s]/g, '') : +raw.replace(/\s/g, '').replace(',', '.');
    const tras = norm(s.slice(m.index + raw.length, m.index + raw.length + 24)), pct = /^\s*(?:%|por ciento|per cent|percent|por cento)/i.test(s.slice(m.index + raw.length));
    let dinero = false; if (/^(?:de )?(?:millon|million|milhoe|milhao)/.test(tras)) { v *= 1000; dinero = true; }
    else if (/^(?:mil|thousand)\b/.test(tras)) dinero = true;
    if (!pct && !dinero && ((Number.isInteger(v) && v <= 3) || (v >= 1990 && v <= 2100))) continue;
    /* cláusula alrededor de la cifra: sirve para saber de qué indicador habla */
    const ini = Math.max(0, ...[',', ';', '.', ' y ', ' and ', ' e '].map(q => { const i = s.lastIndexOf(q, m.index - 1); return i < 0 ? 0 : (q === '.' || q === ',') && /\d/.test(s[i + 1] || '') ? 0 : i; }));
    out.push({raw: raw + (pct ? ' %' : ''), v, pct, dinero, antes: norm(s.slice(Math.max(ini, m.index - 70), m.index)), tras: norm(s.slice(m.index + raw.length).split(/[.,;:!?](?:\s|$)/)[0].slice(0, 24))});
  }
  return out;
}
const RX_KPI = {rot: /rotaci|turnover|rotativ/, comp: /competenc/, clima: /clima|climate/, rel: /relevo|successor|sucess|sucesi/};
/* hechos del expediente con los que se compara (dinero en miles) */
function hechos(x, e) {
  const h = [], add = (v, k) => h.push({v: Math.abs(v), k});
  [['ini', x.ini], ['fin', x.fin], ['sin', x.sin]].forEach(([m, o]) => ['comp', 'rot', 'clima', 'rel'].forEach(k => add(o[k], k + '.' + m)));
  ['comp', 'rot', 'clima', 'rel'].forEach(k => { add(x.fin[k] - x.ini[k], k + '.dif'); add(x.fin[k] - x.sin[k], k + '.difsin'); });
  add(x.idx0, 'idx.ini'); add(x.idxF, 'idx.fin'); add(x.idxS, 'idx.sin'); add(x.idxF - x.idxS, 'idx.difsin'); add(x.idxF - x.idx0, 'idx.dif');
  add(x.inv, 'inv'); add(x.ahorro, 'ahorro'); add(x.ahorro - x.inv, 'neto'); add(x.roi, 'roi'); add(x.evitadas, 'evitadas'); add(e.plantilla, 'plantilla'); add(x.cuota, 'cuota'); add(e.costeBaja, 'costebaja');
  x.estres.forEach(s => add(s.idx, 'estres.' + s.id)); return h;
}
const _cerca = (a, b, dinero) => Math.abs(a - b) <= Math.max(dinero ? 60 : 0.51, b * 0.015);
/* → [{raw, est: 'ok'|'choca'|'sin', k}] */
function contrasta(txt, x, e) {
  const H = hechos(x, e);
  return cifrasDe(txt).map(c => {
    const kpi = c.dinero ? null : Object.keys(RX_KPI).filter(k => RX_KPI[k].test(c.antes)).pop() || Object.keys(RX_KPI).find(k => RX_KPI[k].test(c.tras));
    if (kpi) { const pts = /^(?:punto|point|ponto)/.test(c.tras), h = H.find(h => h.k.startsWith(kpi + '.') && /dif/.test(h.k) === pts && _cerca(c.v, h.v)); return h ? {raw: c.raw, est: 'ok', k: h.k} : {raw: c.raw, est: 'choca', k: kpi}; }
    const h = H.find(h => _cerca(c.v, h.v, c.dinero)); return h ? {raw: c.raw, est: 'ok', k: h.k} : {raw: c.raw, est: 'sin', k: null};
  });
}
/* ideas que aparecen en un texto, por consejero: {pres: ['estrategia'], …} */
function ideasEn(txt, lang, cifras) {
  const o = {}, ok = palabras(txt) >= MIN_PAL, q = ' ' + norm(txt) + ' ';
  CONSEJO.forEach(c => { o[c.id] = !ok ? [] : c.ideas.filter(i => i.rx ? new RegExp('\\b(?:' + (i.rx[lang] || i.rx.es) + ')').test(q) : (cifras || []).some(f => f.est === 'ok')).map(i => i.id); });
  return o;
}
const votoDe = (n, choca) => { const v = n >= 2 ? 2 : n === 1 ? 1 : 0; return ['no', 'abst', 'si'][Math.max(0, v - (choca ? 1 : 0))]; };
/* sesión nueva. asientos: ids que asisten; previa: sesión anterior (para la segunda vuelta) */
function nuevaSesion(empId, asientos, lang, previa) {
  const s = {emp: empId, lang, vuelta: previa ? previa.vuelta + 1 : 1, asientos, turnos: [], metas: {}, fase: 'apertura', cola: null, idx: 0, rep: false, votos: null, ia: null, t0: Date.now()};
  asientos.forEach(id => { s.metas[id] = previa ? {...previa.metas[id]} : {}; });
  s.turnos.push({de: 'pres', k: previa ? 'abre2' : 'abre'}); return s;
}
const nMetas = (s, id) => Object.keys(s.metas[id] || {}).length;
const falta1 = (s, id) => CONS(id).ideas.find(i => !s.metas[id][i.id]);
/* registra lo que dice el estudiante y decide el siguiente turno del consejo (determinista) */
function responde(s, txt, x, e, extra = {}) {
  const cif = contrasta(txt, x, e), id = ideasEn(txt, s.lang, cif), tn = {de: 'est', txt, cif, ...extra}; s.turnos.push(tn);
  s.asientos.forEach(a => (id[a] || []).forEach(i => { s.metas[a][i] = s.metas[a][i] || 'cod'; }));
  if (s.fase === 'cierre') { s.fase = 'fin'; vota(s); return null; }
  if (s.fase === 'apertura') {
    /* empieza quien menos ha oído de lo suyo; a igualdad, por orden de asiento */
    s.cola = s.asientos.map((a, i) => [a, nMetas(s, a), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); s.fase = 'preguntas'; s.idx = 0; s.rep = false;
    return pregunta(s);
  }
  const act = s.cola[s.idx];
  if (!s.rep && nMetas(s, act) < 2) { s.rep = true; const f = falta1(s, act); const p = {de: act, k: 'rep', idea: f.id}; s.turnos.push(p); return p; }
  s.idx++; s.rep = false; return pregunta(s);
}
function pregunta(s) {
  while (s.idx < s.cola.length) {
    const a = s.cola[s.idx];
    if (nMetas(s, a) >= 3) { s.turnos.push({de: a, k: 'paso'}); s.idx++; continue; }
    const p = {de: a, k: 'q', n: (s.vuelta - 1) % CONS(a).q.length}; s.turnos.push(p); return p;
  }
  s.fase = 'cierre'; const p = {de: 'pres', k: 'cierra'}; s.turnos.push(p); return p;
}
function vota(s) {
  const choca = s.turnos.filter(q => q.de === 'est').flatMap(q => q.cif || []).some(c => c.est === 'choca');
  s.votos = {}; s.asientos.forEach(a => { s.votos[a] = votoDe(nMetas(s, a), a === 'fin' && choca); });
  s.aprobado = Object.values(s.votos).filter(v => v === 'si').length > s.asientos.length / 2; return s.votos;
}
/* texto de un turno del consejo en un idioma (los turnos guardan datos, no frases) */
function textoTurno(tn, lang) {
  const l = o => o[lang] || o.es;
  if (tn.txt) return tn.txt;
  if (tn.k === 'q') return l(CONS(tn.de).q[tn.n || 0]);
  if (tn.k === 'rep') return l(CONS(tn.de).ideas.find(i => i.id === tn.idea).rep);
  return l(TXC[tn.k]);
}
/* oratoria: solo hechos contables */
const MULET = {es: /\b(?:eh+|este|o sea|bueno|pues|digamos|osea|en plan|como que)\b/g, en: /\b(?:um+|uh+|like|you know|i mean|sort of|kind of|basically)\b/g, pt: /\b(?:hum+|tipo|pronto|ou seja|digamos|bem|portanto)\b/g};
function oratoria(s) {
  const e = s.turnos.filter(q => q.de === 'est'), tx = e.map(q => q.txt).join(' '), v = e.filter(q => q.seg > 3);
  const pv = v.reduce((n, q) => n + palabras(q.txt), 0), sg = v.reduce((n, q) => n + q.seg, 0);
  return {pal: palabras(tx), turnos: e.length, ppm: sg ? Math.round(pv / sg * 60) : null, mul: (norm(tx).match(MULET[s.lang] || MULET.es) || []).length};
}
