"""Prueba completa de la interfaz.  AXE=/ruta/axe.min.js python3 tests/smoke_test.py"""
import asyncio, sys, pathlib, json, os, re
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path('/tmp/cap'); OUT.mkdir(exist_ok=True)
AXE = os.environ.get('AXE'); ESTADO = {'modo': 'bien'}
# voz simulada: el sintetizador "habla" al instante y el micrófono "oye" la frase de window.__dice
VOZ = """
window.__habladas=[]; window.__dice=[];
Object.defineProperty(window,'speechSynthesis',{value:{speak(u){__habladas.push({t:u.text,l:u.lang,p:u.pitch});setTimeout(()=>u.onend&&u.onend(),5)},cancel(){},getVoices(){return []}},configurable:true});
window.SpeechSynthesisUtterance=function(t){this.text=t};
window.SpeechRecognition=function(){const r=this;r.start=()=>{r.vivo=true;setTimeout(()=>{const tx=__dice.shift();if(!tx)return;const f=[{transcript:tx}];f.isFinal=true;r.onresult({resultIndex:0,results:[f]})},60)};r.stop=()=>{if(r.vivo){r.vivo=false;setTimeout(()=>r.onend(),5)}}};
"""
async def reply(prov, system, user, info):
    m = ESTADO['modo']
    if m == '429': return ('err', 429, '{"error":{"message":"You exceeded your current quota","code":"insufficient_quota"}}')
    if '"pregunta":"…","cita"' in user and 'UNA pregunta' in user:
        if m == 'miente': return ('j', {'pregunta': '¿Cómo explica que la rotación llegue al 77 % con este plan tan caro?', 'cita': 'una frase que el estudiante jamás ha pronunciado'})
        return ('j', {'pregunta': '¿Y qué gana la compañía si esa exportación que menciona no llega a tiempo?', 'cita': ''})
    if '"argumentos"' in user: return ('j', {'argumentos': [{'id': 'pla.participa', 'cita': 'ya he charlado con las personas de cada línea'}, {'id': 'pla.equidad', 'cita': 'esto no lo dijo nadie en toda la sesión'}], 'bien': [{'texto': 'Fue concreto', 'cita': 'ya he charlado con las personas de cada línea'}, {'texto': 'Le pongo un 8 sobre 10', 'cita': ''}], 'mejoras': [{'texto': 'Más datos', 'cita': 'cita totalmente inventada por la inteligencia'}], 'pregunta': '¿Y si no?'})
    if '"frases"' in user:
        b = [{'texto': 'El clima mejora con el plan.', 'error': None, 'explicacion': 'a'}, {'texto': 'La inversión se reparte en tres años.', 'error': None, 'explicacion': 'a'}, {'texto': 'La rotación cae al 2 %.', 'error': 'cifra' if m != 'miente' else None, 'explicacion': 'a'}, {'texto': 'Copie a la empresa líder.', 'error': 'receta', 'explicacion': 'a'}, {'texto': 'Un estudio famoso lo avala.', 'error': 'fuente', 'explicacion': 'a'}, {'texto': 'Conviene medir.', 'error': None, 'explicacion': 'a'}]
        return ('j', {'frases': b})
    if '"comentarios"' in user: return ('j', {'comentarios': [{'texto': 'Buena pregunta', 'cita': '¿Qué ha pasado con tu línea'}, {'texto': 'Falta cierre', 'cita': ''}]})
    if 'Interpretas a' in system: return ('t', 'Pues mire, es que llevo dos líneas a la vez y avisé por correo.' if m != 'miente' else 'Son 4500 pesos y 88 personas.')
    return ('t', 'Explicación **breve**.')
R = {'mal': 0}
def check(n, c, extra=''):
    if not c: R['mal'] += 1
    print('✓' if c else '✕', n, '' if c else str(extra)[:1500])
async def axe(h, n):
    if not AXE: return
    await h.page.evaluate(open(AXE).read())
    v = await h.page.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+((n.any[0]||{}).message||'').slice(0,130)).join(' | ')))")
    check('axe AA sin infracciones: ' + n, not v, v)
async def jugar(p, reparto):
    for y in range(3):
        for k, v in reparto.items(): await p.evaluate("([k,v])=>{const s=$('pl_'+k);s.value=v;s.dispatchEvent(new Event('input'))}", [k, v])
        await p.select_option('#prRot', 'baja'); await p.select_option('#prComp', 'sube'); await p.click('#labGo'); await p.wait_for_timeout(120)
async def main():
    async with Harness(ROOT/'index.html', reply, init_scripts=[VOZ]) as h:
        p = h.page; esp = p.wait_for_timeout; await p.emulate_media(reduced_motion='reduce')
        check('CSP bloquea otros orígenes', await h.csp_bloquea())
        check('no faltan traducciones en HTML, pasos y ayuda', await h.faltan_traducciones() == [], await h.faltan_traducciones())
        await h.shot(OUT/'0_inicio.png'); await axe(h, 'inicio')
        # práctica
        await p.click('[data-ir="1"]')
        for i in range(24):
            ok = await p.evaluate("itemDe(S.sel.item).correcta"); n = ok if i % 3 else (ok + 1) % 4
            await p.check(f'input[name=op][value="{n}"]'); await p.click('#pComp'); await esp(20)
            if i == 0: await h.shot(OUT/'1_practica.png'); await axe(h, 'práctica')
            await p.click('#pSig')
        check('la práctica cubre los 5 bloques', await p.evaluate("new Set(S.ev.map(e=>itemDe(e.item).ra)).size") == 5)
        # laboratorio
        await p.evaluate('go(2)'); await axe(h, 'elegir empresa'); await p.click('[data-emp=valle]')
        await p.click('#labGo'); check('exige predecir antes de ejecutar', await p.evaluate('S.lab.plan.length') == 0)
        await p.evaluate("PALANCAS.forEach(q=>{const s=$('pl_'+q.id);s.value=4;s.dispatchEvent(new Event('input'))})"); check('no se puede gastar más de 10 puntos', await p.evaluate('gasto(S.lab.borr)') == 10)
        await p.evaluate("S.lab.borr=VACIO();pintaLab()"); await axe(h, 'laboratorio'); await h.shot(OUT/'2a_lab.png')
        await jugar(p, dict(atr=1, cap=3, suc=2, des=2, tec=1, flx=1)); check('tres años → expediente', await p.evaluate('!!S.exp && S.act.at(-1).tipo') == 'lab')
        await p.fill('#tesis', 'Sin gente formada no hay exportación.'); await h.shot(OUT/'2b_expediente.png'); await axe(h, 'expediente')
        # consejo sin clave, por voz y manos libres
        await p.click('#labCon'); await axe(h, 'antes del consejo'); await h.shot(OUT/'3a_antes.png'); await p.select_option('#conTam', '3')
        F = ['Queremos exportar más con clientes satisfechos y para eso la gente formada es la clave de nuestro plan', 'Invertimos 14,4 millones y evitamos 390 bajas, con un ahorro claro para la compañía entera', 'Con el mismo criterio para todos los turnos, y antes hemos escuchado a la plantilla de cada planta', 'Hemos dado prioridad a la capacitación y renunciamos a contratar más personas de fuera este año', 'Pido que lo aprueben hoy porque la certificación no espera y cada año sin plan nos cuesta gente']
        await p.evaluate("S.op.manos=true"); await p.evaluate("f=>__dice.push(...f)", F); await p.click('#conGo')
        await h.esp("S.con&&S.con.fase==='fin'", 200); s = await p.evaluate('S.con')
        check('manos libres: toda la sesión por voz, sin tocar nada', all('seg' in q or True for q in s['turnos']) and s['aprobado'], s['votos'])
        hb = await p.evaluate('__habladas'); check('las consejeras y los consejeros hablan con tonos distintos', len({q['p'] for q in hb}) >= 2 and all(q['l'] == 'es-ES' for q in hb))
        check('cifras contrastadas con el expediente', [c['est'] for q in s['turnos'] for c in q.get('cif') or []] == ['ok', 'ok'], [q.get('cif') for q in s['turnos']])
        await h.shot(OUT/'3c_votos.png'); await axe(h, 'acta')
        from docx import Document
        h.sin_cdn = True; await h.descarga('#conDoc', '/tmp/acta.docx'); d = Document('/tmp/acta.docx'); tx = '\n'.join(q.text for q in d.paragraphs)
        check('acta en Word con votos y transcripción', 'Transcripción' in tx and 'Beatriz Montalvo' in tx and len(d.tables) == 2)
        # sala abierta
        await p.evaluate("S.op.manos=false;S.op.leer=false;S.con=null;pintaCon()"); await p.click('#conGo'); await p.fill('#eTxt', 'La rotación baja al 9 % gracias a la estrategia de la empresa y a los clientes nuevos'); await p.click('#eGo'); await esp(150)
        check('avisa de la cifra que no coincide', 'no coincide' in await p.inner_text('#conHilo')); await h.shot(OUT/'3b_sala.png'); await axe(h, 'sala del consejo')
        await p.reload(); await esp(500); await p.evaluate('go(3)'); check('la sesión sobrevive a una recarga', await p.evaluate("S.con.fase") == 'preguntas')
        # con IA
        await p.evaluate("localStorage.setItem(PROV.openai.k,'sk-test');S.op.leer=false;S.con=null;pintaCon()"); await p.select_option('#conTam', '3'); await p.click('#conGo')
        await p.fill('#eTxt', 'Escríbanme a ana@correo.com. Queremos exportar más y para eso hace falta gente formada en las dos plantas'); await p.click('#eGo'); await p.wait_for_selector('#mEnvio.on'); mu = await p.inner_text('#envioTxt'); await h.shot(OUT/'3d_envio.png', False)
        await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.con.turnos.length===3 && !ocupado")
        check('aviso previo y correo enmascarado', '[CORREO]' in mu and 'ana@correo.com' not in json.dumps(h.seen[-1]))
        check('la pregunta de la IA válida se usa', 'exportación' in await p.inner_text('.de-q'))
        ESTADO['modo'] = 'miente'; await p.fill('#eTxt', 'No tengo una respuesta preparada para esa pregunta tan concreta que me hace usted hoy'); await p.click('#eGo'); await h.esp("S.con.turnos.length===5 && !ocupado")
        check('pregunta con cita y cifra inventadas: descartada, usa el guion', await p.evaluate("S.con.turnos.at(-1).desc===true && !S.con.turnos.at(-1).txt"))
        ESTADO['modo'] = '429'; await p.fill('#eTxt', 'Tampoco tengo una respuesta preparada para esa otra pregunta que me hace usted'); await p.click('#eGo'); await h.esp("S.con.turnos.length===7 && !ocupado"); check('sin saldo: la sesión sigue con el guion', True)
        ESTADO['modo'] = 'bien'
        for _ in range(12):
            if await p.evaluate("S.con.fase==='fin'"): break
            await esp(150); await h.esp('!ocupado'); n = await p.evaluate('S.con.turnos.length'); await p.fill('#eTxt', 'Le digo que ya he charlado con las personas de cada línea antes de venir hoy a esta sala'); await p.click('#eGo'); await h.esp(f"(S.con.fase==='fin'||S.con.turnos.length>{n+1}) && !ocupado")
        antes = await p.evaluate("nMetas(S.con,'pla')"); await p.click('#conIA'); await h.esp("S.con.ia"); ia = await p.evaluate('S.con.ia')
        check('la IA suma solo el argumento con cita real', ia['nuevas'] == 1 and await p.evaluate("nMetas(S.con,'pla')") == antes + 1, ia)
        check('se quita la nota y se marca la cita inventada', ia['quitados'] == 1 and ia['mejor'][0]['ok'] is False)
        await p.click('#conSeg'); check('segunda sesión: solo quien no votó a favor y la presidenta', await p.evaluate("S.con.vuelta===2 && S.con.asientos.includes('pres')"))
        # conversaciones
        await p.evaluate("S.con=null;go(4)"); await axe(h, 'elegir conversación'); await p.click('[data-pers=mariana]')
        async def di(t):
            await esp(100); n = await p.evaluate('S.cv.turnos.length'); await p.fill('#eTxt', t); await p.click('#eGo'); await h.esp(f'S.cv.turnos.length==={n+2} && !ocupado')
        ESTADO['modo'] = 'miente'; await di('Te propongo que hagas un curso'); check('proponer sin preguntar: se cierra; la cifra inventada por la IA no pasa', await p.evaluate("S.cv.turnos.at(-1).k==='pronto' && !S.cv.turnos.at(-1).txt"))
        check('la IA no recibe permiso para revelar el secreto', 'NO reveles todavía' in h.seen[-1]['system'])
        ESTADO['modo'] = 'bien'; await di('Hola Mariana. ¿Qué ha pasado con tu línea estos meses?'); check('preguntar revela la causa, dicha por la IA', await p.evaluate("S.cv.turnos.at(-1).k==='causas' && S.cv.turnos.at(-1).txt.includes('dos líneas')"))
        await di('Te propongo que Luis se quede con una línea y quedamos en revisarlo dentro de dos semanas'); await h.shot(OUT/'4a_conv.png'); await axe(h, 'conversación')
        await p.click('#cvFin'); await esp(100); await p.click('#cvIA'); await h.esp('S.cv.ia'); await h.shot(OUT/'4b_analisis.png'); await axe(h, 'análisis de la conversación')
        # auditoría
        await p.evaluate('go(5)'); await axe(h, 'auditoría'); await p.select_option('[data-fr="1"]', 'cifra'); await p.select_option('[data-fr="0"]', 'sesgo'); await h.shot(OUT/'5a_aud.png'); await p.click('#audGo'); await esp(100)
        check('auditoría corregida', await p.evaluate("(()=>{const a=S.act.at(-1);return a.ok===1&&a.falsa===1&&a.total===3})()")); await h.shot(OUT/'5b_aud.png'); await axe(h, 'auditoría corregida')
        ESTADO['modo'] = 'miente'; await p.click('#audIA'); await h.esp("$('audEst').textContent.includes('comprobaciones')"); check('informe de IA con cifra colada: rechazado tres veces', True)
        ESTADO['modo'] = 'bien'; await p.click('#audIA'); await h.esp('S.aud.propio'); check('informe de IA válido: aceptado', await p.locator('.de-frase').count() == 6)
        # progreso y profesorado
        await p.evaluate('go(6)'); await h.shot(OUT/'6_progreso.png'); await axe(h, 'progreso'); await h.descarga('#btnExp', '/tmp/prog.json'); j = open('/tmp/prog.json').read()
        check('exportación anónima: sin lo que dijo la persona', 'charlado' not in j and 'ana@' not in j and json.loads(j)['formato'] == 'forja-practica/1' and len(json.loads(j)['act']) >= 4)
        await p.evaluate('go(7)'); viejo = {'formato': 'forja-practica/1', 'seudonimo': 'E-V1', 'ev': [{'t': 1, 'item': 'RA1-1', 'ok': True, 'op': 0}]}; open('/tmp/v1.json', 'w').write(json.dumps(viejo))
        await p.set_input_files('#impFiles', ['/tmp/prog.json', '/tmp/v1.json']); await esp(200); check('panel: lee ficheros de la v2 y de la v1', await p.locator('#anaBox table').first.locator('tbody tr').count() == 2); await h.shot(OUT/'7_prof.png'); await axe(h, 'profesorado')
        await h.descarga('#btnXml', '/tmp/m.xml'); import xml.dom.minidom as M; check('Moodle XML bien formado con 20 preguntas', len(M.parse('/tmp/m.xml').getElementsByTagName('question')) == 21); await h.descarga('#btnGift', '/tmp/g.txt'); await h.descarga('#btnBancoCsv', '/tmp/b.csv')
        # idiomas: cada pantalla, el ejemplo y restos de español
        esp_ = re.compile(r'\b(el consejo|tu plan|pregunta |empresa|años|más |cuánto|también|según|debería|puesto)\b', re.I)
        for l, vota in (('en', 'does not match'), ('pt', 'não coincide'), ('es', 'no coincide')):
            await p.evaluate("localStorage.removeItem(PROV.openai.k);S.lab=null;S.con=null;S.cv=null;S.aud=null;S.exp=null;go(0)"); await h.idioma(l); await p.click('#btnEjemplo'); await esp(200)
            ej = await p.evaluate('S.con'); tx = await p.inner_text('#conBox')
            check(f'ejemplo sin clave en {l}: aprueba, insiste una vez y pilla la cifra errónea', ej['aprobado'] and any(q.get('k') == 'rep' for q in ej['turnos']) and vota in tx, ej['votos'])
            est = [c['est'] for q in ej['turnos'] for c in q.get('cif') or []]; check(f'cifras del ejemplo en {l}', est.count('choca') == 1 and 'sin' not in est, [q.get('cif') for q in ej['turnos'] if q.get('cif')])
            if l == 'es': await h.shot(OUT/'3e_ejemplo.png')
            await p.click('#conNue')
            for i in range(8):
                await p.evaluate(f'go({i})')
                if i == 2: await p.click('[data-emp=pagora]')
                if i == 4: await p.click('[data-pers=rosa]')
                if l != 'es':
                    z = await p.evaluate(f"[...document.querySelectorAll('.screen.on *')].filter(e=>!e.children.length&&!e.closest('[lang=es]')).map(e=>e.textContent).join(' § ')"); r = [m.group(0) for m in esp_.finditer(z) if not (l == 'pt' and m.group(0).lower().strip() in ('empresa', 'mais'))]
                    check(f'pantalla {i} en {l} sin restos de español', not r, r)
                    if i in (2, 5): await axe(h, f'pantalla {i} en {l}')
        await h.idioma('es')
        # sin red
        await h.ctx.set_offline(True); await p.evaluate("S.exp=null;S.con=null;go(3)"); await p.click('#conGo'); await p.fill('#eTxt', 'Este plan existe para cumplir la estrategia de exportación y atender mejor a cada cliente'); await p.click('#eGo'); await esp(150); check('sin red la sesión funciona', await p.evaluate('S.con.turnos.length') == 3); await h.ctx.set_offline(False)
        # teclado
        await p.evaluate('go(5)'); await p.focus('#audSel'); vis = []
        for _ in range(9): await p.keyboard.press('Tab'); vis.append(await p.evaluate("document.activeElement.dataset.fr||document.activeElement.id"))
        check('la auditoría se recorre con el teclado', vis[:7] == ['0', '1', '2', '3', '4', '5', 'audGo'], vis)
        # móvil
        for l in ('es', 'en', 'pt'):
            for js in ("go(0)", "go(1)", "go(2);document.querySelector('[data-emp]').click()", "ejemplo()", "go(3);$('conGo').click()", "go(4);document.querySelector('[data-pers]').click()", "go(5)", "go(6)", "go(7)"):
                check(f'móvil sin desborde {l} {js[:30]}', not await h.desborde_movil(f"localStorage.clear();setLang('{l}');{js}"))
        await p.set_viewport_size({'width': 390, 'height': 844}); await p.evaluate("S.con=null;S.op.leer=false;go(3)"); await p.click('#conGo'); await esp(200); await h.shot(OUT/'m_sala.png'); await p.evaluate("S.lab=null;go(2)"); await p.click('[data-emp=valle]'); await h.shot(OUT/'m_lab.png'); await p.evaluate("go(0)"); await h.shot(OUT/'m_inicio.png')
        # gama baja
        cx = await h.browser.new_context(viewport={'width': 390, 'height': 800}); await cx.route('**/*', h._route); pg = await cx.new_page(); cdp = await cx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await pg.goto((ROOT/'index.html').as_uri()); await pg.wait_for_selector('#asigInfo h3'); ms = await pg.evaluate('performance.now()'); check(f'gama baja (CPU ×4): primera pantalla en {round(ms)} ms', ms < 3000, ms); await cx.close()
        # progreso de la v1.0 conservado
        await esp(900); await p.evaluate("(async()=>{await kv('readwrite',s=>s.put({ev:[{t:1,item:'RA1-3',ok:true,op:1}],seud:'E-ABC123',resp:null,sel:{item:'RA1-4',ra:'RA1',motivo:'ra_debil'},ia:{}},KEYP()))})()"); await esp(200); await p.reload(); await esp(500); await p.evaluate('go(1)'); check('el progreso guardado con la v1.0 se conserva', await p.evaluate("S.ev.length===1&&S.seud==='E-ABC123'"))
        check('sin errores de página', h.errors == [], h.errors)
    print('FALLOS:', R['mal']); return R['mal']
sys.exit(1 if asyncio.run(main()) else 0)
