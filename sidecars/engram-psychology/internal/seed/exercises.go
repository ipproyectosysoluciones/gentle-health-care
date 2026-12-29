package seed

// Exercises is the curated library of validated psychological exercises
// (Fase 2, S1). Categories: reframing, evidence_log, strengths, growth.
//
// These are well-being / self-reflection exercises (cognitive restructuring,
// evidence logging, strengths identification, growth mindset). They are NOT
// diagnosis or treatment: consistent with ADR-004 the sidecar never
// diagnoses or prescribes; this content supports voluntary self-reflection.
//
// Corpus completo: 50 ejercicios validados (S1 exige 50+), repartidos en
// las cuatro categorías. Cada entrada es contenido original del producto
// (LicenseOriginal) alineado con ADR-004: autocuidado voluntario, nunca
// diagnóstico ni tratamiento.
var Exercises = []Item{
	// ── Reframing (reestructuración cognitiva) ──────────────────────────
	{
		ID: "ejercicio:reframing-01", Title: "Reestructuración de un pensamiento automático",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "reestructuración", "pensamiento"},
		Content: "Ejercicio de reestructuración: cuando notes un pensamiento negativo frecuente, " +
			"escríbelo textual. Luego responde: ¿qué evidencia concreta lo apoya y qué evidencia lo contradice? " +
			"Formula una versión más equilibrada y realista del pensamiento, no necesariamente positiva pero sí justa.",
	},
	{
		ID: "ejercicio:reframing-02", Title: "La perspectiva del amigo objetivo",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "distanciamiento", "autocompasión"},
		Content: "Ejercicio del amigo objetivo: piensa en una situación que te preocupe. " +
			"Pregúntate: ¿qué le dirías a un amigo querido que estuviera pasando exactamente por esto? " +
			"Escribe esa frase amable y objetiva, y reflexiona por qué te resultaría más fácil ofrecérsela a otros que a ti mismo.",
	},
	{
		ID: "ejercicio:reframing-03", Title: "Descatastrofización guiada",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "ansiedad", "catastrofización"},
		Content: "Ejercicio de catastrofización: ante una preocupación, responde por escrito: " +
			"¿qué es lo peor que podría pasar? ¿Cuál es lo más probable que pase realmente? " +
			"Si ocurriera lo peor, ¿cómo podrías enfrentarlo? Comparar el peor escenario con el más probable suele reducir la ansiedad.",
	},
	{
		ID: "ejercicio:reframing-04", Title: "Reencuadre del error como aprendizaje",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "error", "aprendizaje"},
		Content: "Ejercicio de reencuadre: elige un error o tropiezo reciente. Reescríbelo como un evento de aprendizaje: " +
			"¿qué intentabas lograr? ¿qué descubres ahora que antes no veías? ¿qué harías diferente? " +
			"Cierra nombrando una habilidad que ganaste con la experiencia.",
	},

	// ── Evidence log (registro de evidencia) ────────────────────────────
	{
		ID: "ejercicio:evidence-01", Title: "Registro de evidencia semanal",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "logros", "impostor"},
		Content: "Registro de evidencia: anota al menos tres logros o cosas que hiciste bien esta semana, " +
			"por pequeños que parezcan. Para cada uno, escribe la evidencia concreta (qué hiciste, qué resultado tuvo). " +
			"Revisar este registro ayuda a contrarrestar la tendencia a descartar las propias competencias.",
	},
	{
		ID: "ejercicio:evidence-02", Title: "Carpeta de reconocimientos",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "reconocimiento", "realimentación"},
		Content: "Carpeta de reconocimientos: reúne en un solo lugar los elogios, agradecimientos y reconocimientos " +
			"que has recibido (mensajes, comentarios, evaluaciones). Léela cuando dudes de ti. " +
			"Objetivo: acumular evidencia externa objetiva que contraste con la autocrítica dura.",
	},
	{
		ID: "ejercicio:evidence-03", Title: "Evidencia contra una creencia negativa",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "creencias", "impostor"},
		Content: "Evidencia contra la creencia: identifica una creencia negativa sobre ti (p. ej. 'no soy competente'). " +
			"Lista al menos cinco hechos concretos y verificables que la contradicen, incluyendo momentos en que resolviste algo difícil. " +
			"Usa solo evidencia observable, no opiniones.",
	},
	{
		ID: "ejercicio:evidence-04", Title: "Micro-evidencia diaria",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "hábito", "diario"},
		Content: "Micro-evidencia diaria: cada día, antes de cerrar la jornada, anota una cosa concreta que hiciste bien " +
			"o que aprendiste, por mínima que sea. El objetivo es construir el hábito de registrar la evidencia positiva " +
			"de forma constante, no de forma excepcional.",
	},

	// ── Strengths (fortalezas) ──────────────────────────────────────────
	{
		ID: "ejercicio:strengths-01", Title: "Fortalezas de carácter en acción",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "fortalezas", "VIA"},
		Content: "Fortalezas en acción: identifica tus tres fortalezas de carácter más marcadas (p. ej. curiosidad, " +
			"perseverancia, amabilidad). Elige una y úsala conscientemente hoy en una situación cotidiana. " +
			"Al final, anota cómo se sintió aplicarla.",
	},
	{
		ID: "ejercicio:strengths-02", Title: "Carta desde tus fortalezas",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "fortalezas", "narrativa"},
		Content: "Carta desde tus fortalezas: escribe una carta corta hacia ti mismo/a como si la escribieras " +
			"desde tu fortaleza principal. ¿Qué te diría esa fortaleza sobre un desafío actual? " +
			"Da voz a tus recursos estables en lugar a tus miedos.",
	},
	{
		ID: "ejercicio:strengths-03", Title: "Fortaleza aplicada a un desafío",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "fortalezas", "desafío"},
		Content: "Fortaleza aplicada: piensa en un desafío concreto que tengas enfrente. " +
			"¿Cuál de tus fortalezas puede ayudarte a enfrentarlo? Describe cómo la usarías de forma práctica esta semana.",
	},
	{
		ID: "ejercicio:strengths-04", Title: "Linaje de fortalezas",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "fortalezas", "role models"},
		Content: "Linaje de fortalezas: piensa en una o dos personas que admiras. ¿Qué fortalezas reconoces en ellas " +
			"que también están en ti? Reconocer fortalezas heredadas o modeladas refuerza la sensación de continuidad y recurso propio.",
	},

	// ── Growth (mentalidad de crecimiento) ──────────────────────────────
	{
		ID: "ejercicio:growth-01", Title: "El poder del 'aún'",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "mentalidad", "lenguaje"},
		Content: "Ejercicio del 'aún': cuando te descubras diciendo 'no puedo' o 'no sé', añade la palabra 'aún' al final " +
			"('no puedo aún', 'no sé aún'). Reescribe tres de esas frases. El objetivo es observar cómo el lenguaje moldea " +
			"la posibilidad de aprendizaje.",
	},
	{
		ID: "ejercicio:growth-02", Title: "El desafío como oportunidad",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "desafío", "aprendizaje"},
		Content: "Desafío como oportunidad: elige una situación difícil actual. Reescríbelo respondiendo: " +
			"¿qué habilidad estoy construyendo con esto? ¿Cómo me hará más capaz en el futuro? " +
			"Reencuadrar la dificultad como entrenamiento cambia la relación emocional con ella.",
	},
	{
		ID: "ejercicio:growth-03", Title: "Carta desde el yo futuro",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "yo futuro", "perspectiva"},
		Content: "Carta desde el yo futuro: escribe una carta corta desde la perspectiva de ti dentro de un año, " +
			"mirando hacia atrás en este desafío. ¿Qué te diría esa versión más lejana sobre esta etapa? " +
			"¿Qué prioridad le daría?",
	},
	{
		ID: "ejercicio:growth-04", Title: "Incomodidad deliberada",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "incomodidad", "desarrollo"},
		Content: "Incomodidad deliberada: elige una pequeña incomodidad voluntaria para esta semana (pedir feedback, " +
			"hablar en una reunión, probar algo nuevo). Planea cuándo y cómo la harás. " +
			"La incomodidad elegida entrena la tolerancia y amplía la zona de confort de forma deliberada.",
	},
	{ID: "ejercicio:growth-05", Title: "El fracaso como dato", Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "fracaso", "aprendizaje"},
		Content: "El fracaso como dato: piensa en un intento que no salió como querías. En lugar de juzgarte, trátalo como un " +
			"experimento: ¿qué te enseñó el resultado? ¿Qué variable cambiarías la próxima vez? Extraer el aprendizaje convierte " +
			"el revés en información accionable."},
	{ID: "ejercicio:growth-06", Title: "Esfuerzo sobre talento", Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "esfuerzo", "mentalidad"},
		Content: "Esfuerzo sobre talento: identifica un área donde confías en tu talento natural. Reescríbelo enfocándote en el " +
			"esfuerzo: ¿cuánto has trabajado realmente en ello? Recordar que la habilidad se construye con práctica reduce la " +
			"presión de tener que destacar sin esfuerzo."},

	// ── Reframing, segunda batería ──────────────────────────────────────
	{
		ID: "ejercicio:reframing-05", Title: "Registro completo de un pensamiento difícil",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "registro", "abc"},
		Content: "Registro A-B-C: escribe la situación objetiva (A), el pensamiento que te cruzó (B) y la emoción y " +
			"sensación corporal que surgieron (C). Después formula una respuesta alternativa equilibrada y valora de nuevo " +
			"la intensidad de la emoción inicial. Repetir el registro con distintos episodios entrena la observación propia.",
	},
	{
		ID: "ejercicio:reframing-06", Title: "Poner nombre a la distorsión",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "distorsiones", "reestructuración"},
		Content: "Nombra la distorsión: ante un pensamiento negativo identifica qué sesgo lo alimenta (todo o nada, " +
			"lectura de mente, sobregeneralización, descalificar lo positivo). Poner nombre al sesgo crea distancia y " +
			"facilita responderle con una pregunta útil en lugar de creerlo.",
	},
	{
		ID: "ejercicio:reframing-07", Title: "Yo no soy mis pensamientos",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "descentramiento", "mindfulness"},
		Content: "Descentramiento: reescribe tus pensamientos difíciles con la fórmula 'estoy teniendo el pensamiento de que…' " +
			"('estoy teniendo el pensamiento de que no valgo'). Observa el cambio: el pensamiento deja de ser una verdad " +
			"y pasa a ser un evento mental que puedes observar sin identificarte con él.",
	},
	{
		ID: "ejercicio:reframing-08", Title: "Costos y beneficios de creer el pensamiento",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "costos beneficios", "motivación"},
		Content: "Costos y beneficios: elige un pensamiento negativo recurrente y haz dos listas: qué ganas creyéndolo " +
			"(aunque sea algo aparente, como evitar exponerte) y qué te cuesta. Comparar ambas listas suele revelar por qué " +
			"la creencia se sostiene y qué se ganaría al flexibilizarla.",
	},
	{
		ID: "ejercicio:reframing-09", Title: "Creencia en porcentaje",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "evidencia", "creencias"},
		Content: "Creencia en porcentaje: pon un nombre a una creencia negativa (p. ej. 'fracasaré') y valora cuánto la " +
			"cres hoy del 0 al 100. Revisa la evidencia a favor y en contra, y vuelve a valorarla. Ver el número bajar tras " +
			"revisar evidencia hace el progreso visible y medible.",
	},
	{
		ID: "ejercicio:reframing-10", Title: "El filtro de la evidencia",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "sesgos", "atención"},
		Content: "Filtro de la evidencia: identifica qué tipo de evidencia sueles contar y qué sueles descartar (p. ej. " +
			"contar solo los errores e ignorar los aciertos). Esta semana, registra deliberadamente un suceso positivo por cada " +
			"negativo que anotes. Equilibrar el conteo corrige el filtro sesgado de la atención.",
	},
	{
		ID: "ejercicio:reframing-11", Title: "Reescritura del crítico interno",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "autocompasión", "diálogo interno"},
		Content: "Crítico interno reescrito: escribe la frase exacta que te dices cuando fallas. Reescríbelo con el tono de " +
			"un mentor exigente pero justo: firme con el problema, respetuoso con la persona. Lee las dos versiones y nota " +
			"la diferencia en tu disposición a actuar.",
	},
	{
		ID: "ejercicio:reframing-12", Title: "De qué soy capaz",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"reframing", "recursos", "autonomía"},
		Content: "Cambio de marco: cuando te descubras preguntando 'qué me pasa', reformula la pregunta como 'de qué " +
			"recursos dispongo para esto'. Lista tres recursos concretos (habilidades, personas, experiencias previas). El " +
			"cambio de pregunta desplaza la atención del déficit a la capacidad.",
	},

	// ── Evidence log, segunda batería ───────────────────────────────────
	{
		ID: "ejercicio:evidence-05", Title: "Lista de bien hecho del día",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "diario", "hábito"},
		Content: "Lista de bien hecho: al terminar la jornada, anota tres cosas que hiciste bien, por pequeñas que sean " +
			"(una conversación difícil, un bug arreglado, una pausa a tiempo). Con los días, la lista se convierte en un " +
			"archivo privado de competencia diaria verificable.",
	},
	{
		ID: "ejercicio:evidence-06", Title: "Pedir feedback específico",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "feedback", "realimentación"},
		Content: "Feedback específico: pide a un compañero un ejemplo concreto de trabajo tuyo que considere bueno y por qué. " +
			"Evita elogios genéricos: el ejemplo específico es evidencia utilizable; el genérico se descarta sola cuando " +
			"aparece la autocrítica. Guarda el ejemplo en tu registro de evidencia.",
	},
	{
		ID: "ejercicio:evidence-07", Title: "Línea de tiempo de competencias",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "trayectoria", "aprendizaje"},
		Content: "Línea de tiempo: dibuja una línea temporal y marca tres momentos en los que aprendiste algo que entonces " +
			"te parecía difícil. Revisar la trayectoria recuerda que la competencia siempre fue construida, no recibida, y que " +
			"lo difícil de hoy también se volverá pasado competente.",
	},
	{
		ID: "ejercicio:evidence-08", Title: "El consejo que darías",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "mentoría", "autocompasión"},
		Content: "El consejo que darías: imagina que un compañero Junior llega con exactamente tu problema actual. Escribe " +
			"el consejo que le darías. Eso que sabes aconsejar es evidencia de tu competencia: a menudo ves la solución ajena " +
			"con más claridad que la propia, y nombrarlo ayuda.",
	},
	{
		ID: "ejercicio:evidence-09", Title: "Tarro de la evidencia",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "impostor", "ritual"},
		Content: "Tarro de la evidencia: cada vez que recibas un reconocimiento o termines algo bien, anótalo en un papel y " +
			"guárdalo. Los días de duda de impostor, saca varios papeles y léelos en voz alta. El ritual materializa la " +
			"evidencia externa en un momento en que la autocrítica la inhabilita.",
	},
	{
		ID: "ejercicio:evidence-10", Title: "Inventario de habilidades",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "habilidades", "inventario"},
		Content: "Inventario de habilidades: lista tus habilidades técnicas y humanas con una evidencia concreta de cada una. " +
			"Revísalo cada trimestre y añade lo nuevo. El inventario convierte la autopercepción difusa en un documento " +
			"consultable cuando la duda aparece.",
	},
	{
		ID: "ejercicio:evidence-11", Title: "Elogio sí, evidencia también",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "elogios", "evidencia"},
		Content: "Elogio versus evidencia: cuando recibas un elogio, anota dos cosas: el elogio recibido y el hecho verificable " +
			"que lo originó. Si solo queda el elogio, la duda lo desarma; si queda el hecho, la evidencia se sostiene sola. " +
			"Registra el hecho, no solo la opinión.",
	},
	{
		ID: "ejercicio:evidence-12", Title: "Micro-victorias bajo presión",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"evidence_log", "estrés", "resiliencia"},
		Content: "Micro-victorias bajo presión: en las semanas difíciles, anota cada noche una cosa pequeña que sosteniste bien " +
			"(respirar antes de responder, pedir ayuda, cerrar a hora). En semanas de alta carga, la evidencia de sostenimiento " +
			"vale más que la de logros.",
	},

	// ── Strengths, segunda batería ──────────────────────────────────────
	{
		ID: "ejercicio:strengths-05", Title: "Mis fortalezas en el trabajo",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "fortalezas", "trabajo"},
		Content: "Fortalezas en el trabajo: elige tus tres fortalezas más marcadas y escribe, para cada una, una situación " +
			"concreta de tu trabajo actual donde la usaste esta última semana. Las fortalezas sin uso reciente se oxidan; " +
			"nombrarlas ancladas al contexto las mantiene activas.",
	},
	{
		ID: "ejercicio:strengths-06", Title: "La sombra de la fortaleza",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "equilibrio", "flexibilidad"},
		Content: "La sombra de la fortaleza: piensa en una fortaleza tuya (p. ej. meticulosidad, amabilidad) y describe cuándo " +
			"se pasó de punto o cuándo te faltó. Toda fortaleza tiene exceso y déficit posibles; reconocerlos permite usarla " +
			"con criterio en lugar de en automático.",
	},
	{
		ID: "ejercicio:strengths-07", Title: "Rediseñar una tarea con fortalezas",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "diseño", "motivación"},
		Content: "Rediseño con fortalezas: elige una tarea que te aburre o te pesa y rediseñala para usar una fortaleza tuya " +
			"(p. ej. si eres curioso, conviértela en un experimento; si eres sociable, hazla en pareja). El rediseño cambia la " +
			"relación con la tarea sin cambiar la tarea.",
	},
	{
		ID: "ejercicio:strengths-08", Title: "Reconocer la fortaleza ajena",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "gratitud", "equipo"},
		Content: "Fortaleza ajena: piensa en un compañero y nombra una fortaleza que admires en él/ella y un momento en que " +
			"te ayudó. Si puedes, compártelo. Reconocer fortalezas ajenas fortalece el vínculo y entrena la mirada que también " +
			"detecta lo bueno en los demás, incluido tú.",
	},
	{
		ID: "ejercicio:strengths-09", Title: "La historia de mi fortaleza",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "narrativa", "identidad"},
		Content: "Historia de fortaleza: escribe un episodio concreto (6-10 líneas) donde una de tus fortalezas fue decisiva: " +
			"qué pasaba, qué hiciste, qué pasó después. Las historias específicas son memoria identidad estable; los adjetivos " +
			"genéricos ('soy persistente') se desmoronan, los episodios no.",
	},
	{
		ID: "ejercicio:strengths-10", Title: "Auditoría de energía",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "energía", "autoconocimiento"},
		Content: "Auditoría de energía: durante una semana, anota qué tareas te recargan y qué tareas te vacían. Lo que te " +
			"recarga suele señalar fortalezas en uso; lo que te vacía, fortalezas forzadas o límites. Ajusta la próxima semana " +
			"con al menos un cambio basado en los datos.",
	},
	{
		ID: "ejercicio:strengths-11", Title: "Fortalezas en los momentos difíciles",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "resiliencia", "historia"},
		Content: "Fortalezas en la adversidad: recuerda un momento difícil que superaste. ¿Qué fortalezas usaste para sostenerte? " +
			"Escríbelas con el contexto. Las fortalezas demostradas bajo dificultad son las más fiables: no funcionan solo en " +
			"escenarios cómodos.",
	},
	{
		ID: "ejercicio:strengths-12", Title: "Enseñar lo que sé",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"strengths", "transferencia", "mentoría"},
		Content: "Enseñar lo que sé: explica a alguien (o escribe como si se lo explicaras a un novato) una habilidad o forma " +
			"de trabajar que domines. Enseñar consolida el conocimiento, hace visible la competencia propia y abre la puerta " +
			"a la mentoría mutua.",
	},

	// ── Growth, tercera batería ─────────────────────────────────────────
	{
		ID: "ejercicio:growth-07", Title: "Mapa del 'aún'",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "metas", "plan"},
		Content: "Mapa del 'aún': elige tres habilidades que quieras desarrollar y para cada una escribe el siguiente paso " +
			"pequeño y concretísimo ('aún no sé deployar; este semana leo la guía interna y lo pregunto a alguien'). Metas en " +
			"pasos observables convierten la intención en progreso.",
	},
	{
		ID: "ejercicio:growth-08", Title: "Bloque de práctica deliberada",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "práctica", "foco"},
		Content: "Práctica deliberada: agenda un bloque de 25 minutos centrado en una debilidad específica (no en lo cómodo). " +
			"Define antes qué vas a intentar y cómo sabrás si mejore. La práctica deliberada exige incomodidad focalizada, no " +
			"horas extra de lo ya dominado.",
	},
	{
		ID: "ejercicio:growth-09", Title: "La crítica como dato",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "feedback", "aprendizaje"},
		Content: "Crítica como dato: tras recibir una crítica, separa el dato útil del juicio. Escribe: ¿qué hecho concreto " +
			"señala? ¿qué puedo hacer con eso? Lo que no tiene hecho ni acción, se suelta. Convertir la crítica en dato reduce " +
			"su carga emocional y la vuelve accionable.",
	},
	{
		ID: "ejercicio:growth-10", Title: "Compararme con mi yo de antes",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "progreso", "comparación"},
		Content: "Comparación hacia dentro: revisa tu registro de evidencia o tu trabajo de hace unos meses y compárate solo " +
			"con esa versión. La comparación social constante es un terreno sin fin; el progreso propio es medible y justo. " +
			"Nombra dos cosas que hoy haces mejor que entonces.",
	},
	{
		ID: "ejercicio:growth-11", Title: "Permiso de principiante",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "principiante", "flexibilidad"},
		Content: "Permiso de principiante: elige algo nuevo que quieras aprender y hazlo explícitamente mal durante una " +
			"sesión: sin objetivo de calidad, solo exploración. Quitarse la exigencia de destacar desbloquea la exploración, " +
			"que es la condición del aprendizaje real.",
	},
	{
		ID: "ejercicio:growth-12", Title: "Diario de aprendizaje",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "diario", "metacognición"},
		Content: "Diario de aprendizaje: cada día, una línea: 'hoy aprendí que…'. Una vez por semana, relea las entradas. " +
			"El diario hace visible el aprendizaje invisible del día a día y acumula evidencia de crecimiento incluso en " +
			"etapas donde todo parece estancado.",
	},
	{
		ID: "ejercicio:growth-13", Title: "Zona de estiramiento",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "zona de confort", "desafío"},
		Content: "Zona de estiramiento: identifica tareas que están justo por encima de tu comfort zone (ni zona de seguridad " +
			"ni pánico). Planifica una para esta semana con apoyo o red de seguridad. El crecimiento vive en la zona " +
			"intermedia: suficiente reto, suficiente soporte.",
	},
	{
		ID: "ejercicio:growth-14", Title: "Celebrar el proceso",
		Category: CategoryEjercicio, Source: "original", License: LicenseOriginal,
		Tags: []string{"growth", "proceso", "refuerzo"},
		Content: "Celebrar el proceso: al terminar un proyecto o semana, reconoce no solo el resultado sino el proceso: qué " +
			"estrategias probaste, qué esfuerzo sostuviste, qué aprendiste por el camino. Reforzar el proceso (no solo el resultado) " +
			"consolida la mentalidad de crecimiento y la motivación para lo que viene.",
	},
}
