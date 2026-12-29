package seed

// Exercises is the curated library of validated psychological exercises
// (Fase 2, S1). Categories: reframing, evidence_log, strengths, growth.
//
// These are well-being / self-reflection exercises (cognitive restructuring,
// evidence logging, strengths identification, growth mindset). They are NOT
// diagnosis or treatment: consistent with ADR-004 the sidecar never
// diagnoses or prescribes; this content supports voluntary self-reflection.
//
// First batch (16). The corpus grows toward 50+ validated exercises.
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
}
