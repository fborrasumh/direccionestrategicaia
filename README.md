# DirecciónEstrategicaIA

Laboratorio, consejo de administración por voz y práctica adaptativa para **Dirección estratégica de recursos humanos** (Universidad Autónoma del Estado de México). Aplicación web de un solo fichero.

**Usar la app:** https://fborrasumh.github.io/direccionestrategicaia/

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25684263.svg)](https://doi.org/10.5281/zenodo.25684263)

**Idiomas:** español (por defecto), inglés y portugués; selector en la barra superior (o `?lang=en` / `?lang=pt` en la URL).

> **Versión 2.0, contenido pendiente de revisión.** Cuatro de las 20 preguntas vienen de la v1.0 y las revisó su autor. Las otras 16, las empresas, los consejeros, los personajes y los informes se han redactado con IA para esta versión, a partir del programa de la asignatura, y aún no los ha revisado el profesorado.

## Qué hace

1. **Práctica adaptativa.** 20 preguntas de los cinco bloques del programa. El código elige la siguiente con reglas explicables (diagnóstico, repaso de errores, intercalado) y siempre dice por qué toca.
2. **Laboratorio de estrategia.** Tres empresas ficticias con estrategias distintas. El estudiante reparte 10 puntos de presupuesto al año durante tres años, predice qué pasará y compara. El mismo reparto da resultados distintos en cada empresa. Al final obtiene un expediente con cifras y una prueba de estrés en cuatro escenarios.
3. **Consejo de administración por voz.** Defiende ese expediente ante cinco consejeros (presidencia, finanzas, plantilla, operaciones internacionales e independiente). Cada uno necesita oír tres argumentos; si no los oye, insiste. El código contrasta cada cifra dicha con el expediente, cuenta los argumentos y calcula el voto. Modo manos libres, segunda sesión para quien no convenció y acta en Word.
4. **Conversaciones difíciles por voz.** Una evaluación del desempeño, un relevo con una oferta externa, una negociación sindical y una filial que no aplica la política global. Si el estudiante propone antes de preguntar, el personaje se cierra; si pregunta, cuenta lo que hay detrás.
5. **Audita a la IA.** Tres informes de un consultor simulado con errores plantados (cifra, causalidad, receta universal, sesgo y fuente incomprobable). Cuentan también las falsas alarmas. Con clave, la IA escribe informes nuevos sobre el plan del propio estudiante.

Además: progreso por bloque, exportación anónima en JSON y panel del profesorado (banco con estado de revisión, criterios de los consejeros, analítica de ítems, Moodle XML, GIFT y CSV). Lee también los ficheros exportados con la v1.0.

## Qué hace el código y qué hace la IA

Todo funciona **sin clave de IA**. El código hace el simulador, el contraste de cifras, el recuento de argumentos, el voto, la corrección de las auditorías y la ruta de práctica.

Con la clave de OpenAI, Google Gemini o Anthropic Claude de cada persona, la IA da voz natural a consejeros y personajes, comenta y genera informes para auditar. **No vota ni pone nota.** El código descarta sus preguntas si citan algo que el estudiante no dijo o traen cifras ajenas al expediente, y solo suma un argumento encontrado por la IA si la cita aparece literalmente en lo que dijo el estudiante.

## Privacidad

- Las respuestas, los planes y las transcripciones se guardan solo en el navegador.
- Con clave de IA, lo dicho en una sesión va al proveedor elegido con correos, teléfonos e identificadores enmascarados; antes del primer envío se muestra lo que sale.
- El dictado usa el reconocimiento de voz del navegador: en Chrome y Edge el audio puede procesarse en servidores de Google o Microsoft. Todo se puede hacer escribiendo.
- La exportación lleva un seudónimo aleatorio y no incluye lo dicho ni lo escrito.

## Límites

- El simulador usa **coeficientes inventados** para enseñar ajuste estratégico, efectos con retardo y complementariedad entre prácticas. No predice lo que pasaría en una empresa real.
- Los argumentos se buscan por palabras clave: uno bueno dicho con otras palabras puede no reconocerse, y nombrar una idea no equivale a argumentarla bien. El voto no es una calificación.
- Una meta futura puede marcarse como cifra que «no coincide» con el expediente. Las cifras dichas con letras no se comprueban.
- El reconocimiento de voz depende del navegador (Chrome o Edge).
- No se ha estudiado si la app mejora el aprendizaje. Que la simulación funcione en general en educación superior ([Chernikova et al., 2020](https://doi.org/10.3102/0034654320933544)) no lo demuestra. Para publicar resultados hacen falta comité de ética, consentimiento informado y, a ser posible, un grupo de comparación.

## Pruebas realizadas

Lógica pura en Node (`tests/logica_test.js`) e interfaz en Chromium con IA y voz simuladas (`tests/smoke_test.py`): sesión completa por voz en manos libres, citas y cifras inventadas por la IA, falta de saldo, tres idiomas en todas las pantallas, funcionamiento sin red, móvil sin desborde y CPU ralentizada ×4. El comprobador automático axe-core no encontró infracciones WCAG 2.2 AA en las pantallas revisadas; eso no equivale a una auditoría completa de accesibilidad. **No se ha probado con claves reales, con micrófono real ni con estudiantes.**

## Adaptarla a otra asignatura

El contenido son datos en `src/`: `curriculum.js` (bloques y preguntas), `sim.js` (empresas y coeficientes), `consejo.js` (consejeros y argumentos), `conversa.js` y `auditoria.js`. Tras editarlos, `python3 build.py` monta `index.html`.

## Autoría

- **Christian Karel Salgado Vargas** (Universidad Autónoma del Estado de México) · ORCID [0000-0003-3311-9131](https://orcid.org/0000-0003-3311-9131). Conceptualización, software y validación de la v1.0.
- **Fernando Borrás Rocher** (Universidad Miguel Hernández de Elche) · ORCID [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573). Conceptualización y software de la v2.0.

La v1.0 está en https://github.com/karelita20/direccionestrategicaia. El programa de la unidad de aprendizaje lo elaboraron la Dra. María del Rocío Gómez Díaz y la Dra. Minerva Martínez Ávila.

## Cómo citar

Salgado Vargas, C. K. y Borrás Rocher, F. (2026). *DirecciónEstrategicaIA* (v2.0.0) [Software]. DOI: [10.5281/zenodo.25684263](https://doi.org/10.5281/zenodo.25684263)

## Licencia

MIT. Véase [LICENSE](LICENSE).
