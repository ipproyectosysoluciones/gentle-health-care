package seed

// Cards is the curated psychoeducation knowledge base (Fase 2, S1, T2):
// 32 cards on burnout, stress, impostor syndrome, boundaries and healthy
// work habits. Each card carries its license per the local-RAG policy
// (docs/05-knowledge/RAG-KNOWLEDGE-POLICY.md): all content is original to
// the product (LicenseOriginal) and paraphrases public scientific concepts
// with the source institution recorded in Source (RK-001 procedencia,
// RK-002 licencia, RK-009 referencias). No third-party text is copied.
//
// Consistent with ADR-004 these cards inform and never diagnose; when a
// card mentions professional help it points to care, not to a label.
var Cards = []Item{
	// ── Burnout ─────────────────────────────────────────────────────────
	{
		ID: "ficha:burnout-que-es", Title: "Qué es el burnout (y qué no es)",
		Category: CategoryPsicoeducacion, Source: "OMS, CIE-11 (concepto parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "psicoeducación", "OMS"},
		Content: "La OMS incluye el burnout en la CIE-11 como fenómeno ocupacional, no como condición médica. " +
			"Se describe por tres dimensiones: agotamiento extremo, distancia mental con el trabajo (cinismo) y " +
			"reducción de la eficacia profesional. No es un defecto personal ni falta de voluntad: está relacionado " +
			"con cronificación de estrés laboral no gestionado.",
	},
	{
		ID: "ficha:burnout-tres-dimensiones", Title: "Las tres dimensiones del burnout",
		Category: CategoryPsicoeducacion, Source: "OMS CIE-11 / Maslach (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "dimensiones", "psicoeducación"},
		Content: "Agotamiento: cansancio profundo sostenido que no se va con el descanso, no el cansancio del día " +
			"que pasa al dormir. Cinismo o distancia: desgana, irritación o actitudes negativas hacia el trabajo. " +
			"Eficacia reducida: sensación de hacer mal el trabajo o de no rendir, aunque los hechos digan otra cosa. " +
			"Las tres juntas pintan un patrón; una sola puede ser simplemente una mala semana.",
	},
	{
		ID: "ficha:burnout-senales-tempranas", Title: "Señales tempranas de burnout",
		Category: CategoryPsicoeducacion, Source: "literatura de salud ocupacional (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "señales", "prevención"},
		Content: "Las señales tempranas suelen ser físicas y de ánimo antes que de conducta: cansancio que no se va con " +
			"el descanso, irritabilidad menor (el atasco, el mensaje tardío), dificultad para concentrarse en lectura " +
			"larga, y la primera frase 'me da igual'. Detectarlas pronto es la ventana más barata de prevención.",
	},
	{
		ID: "ficha:burnout-etapas", Title: "Etapas descriptivas del desgaste",
		Category: CategoryPsicoeducacion, Source: "modelos de etapas del burnout (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "etapas", "psicoeducación"},
		Content: "Algunos modelos describen una progresión: entusiasmo idealista, luego estancamiento con más esfuerzo, " +
			"frustración y desgaste, y finalmente apatía o distanciamiento. No es una escalera obligatoria ni exacta, " +
			"pero nombrar la fase actual ayuda a intervenir antes del final del recorrido.",
	},
	{
		ID: "ficha:burnout-vs-estres", Title: "Burnout y estrés no son lo mismo",
		Category: CategoryPsicoeducacion, Source: "literatura de salud ocupacional (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "estrés", "diferencia"},
		Content: "El estrés es exceso: demasiada carga, presión y urgencia, con energía aún presente (aunque alta). " +
			"El burnout es vacío: descreimiento, agotamiento y distancia, incluso cuando la baja carga continúa. " +
			"Por eso el descanso solo no siempre basta en burnout: hace falta revisar condiciones y sentido, no solo " +
			"recuperar energía.",
	},
	{
		ID: "ficha:burnout-factores-riesgo", Title: "Factores de riesgo ocupacional",
		Category: CategoryPsicoeducacion, Source: "modelo demanda-control-apoyo (Karasek/Siegrist, parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "factores de riesgo", "trabajo"},
		Content: "La evidencia ocupacional asocia mayor riesgo con: carga excesiva sostenida, poco control o autonomía " +
			"sobre el trabajo, falta de reconocimiento, comunidades injustas (favoritismos, trampas) y conflicto con " +
			"los propios valores. Son condiciones del entorno y la organización, no rasgos de la persona.",
	},
	{
		ID: "ficha:burnout-proteccion", Title: "Factores de protección",
		Category: CategoryPsicoeducacion, Source: "literatura de prevención (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "protección", "prevención"},
		Content: "Lo que protege es aburridamente abarcable: control razonable sobre el trabajo, reconocimiento " +
			"proporcionado, apoyo de compañeros y superiores, límites claros (desconexión psicológica), recuperación " +
			"real fuera del horario y sentido en lo que se hace. Ninguno es exclusivo; la suma pesa más que cada uno.",
	},
	{
		ID: "ficha:burnout-cuando-buscar-ayuda", Title: "Cuándo buscar ayuda profesional",
		Category: CategoryPsicoeducacion, Source: "consenso de autocuidado (parafraseado)", License: LicenseOriginal,
		Tags: []string{"burnout", "ayuda profesional", "seguridad"},
		Content: "Consulta con un profesional de salud mental si el desgaste dura semanas, afecta sueño, trabajo o " +
			"relaciones, o aparece desesperanza. Esto no es un signo de fracaso: es la misma decisión razonable que " +
			"ir al médico con un dolor que no cede. El sidecar acompaña la reflexión; el diagnóstico y el tratamiento " +
			"son de quien corresponde (ADR-004).",
	},

	// ── Estrés ──────────────────────────────────────────────────────────
	{
		ID: "ficha:estres-que-es", Title: "Qué es el estrés",
		Category: CategoryPsicoeducacion, Source: "fisiología del estrés (parafraseado)", License: LicenseOriginal,
		Tags: []string{"estrés", "psicoeducación", "respuestas"},
		Content: "El estrés es la respuesta del cuerpo y la mente a una demanda percibida como mayor que los recursos " +
			"disponibles: activación (corazón, respiración, músculos) y foco selectivo. Es adaptativa a corto plazo; " +
			"el problema no es sentirla, sino la cronicidad sin recuperación.",
	},
	{
		ID: "ficha:estres-senales-cuerpo", Title: "Cómo avisa el estrés en el cuerpo",
		Category: CategoryPsicoeducacion, Source: "psicofisiología (parafraseado)", License: LicenseOriginal,
		Tags: []string{"estrés", "señales", "cuerpo"},
		Content: "El estrés rara vez avisa con palabras: avisa con mandíbula apretada, hombros elevados, sueño " +
			"fragmentado, digestión pesada, respiración corta y urgencia por responder. Aprender a leer esas señales " +
			"corporales permite intervenir antes de la fase de explosión o agotamiento.",
	},
	{
		ID: "ficha:estres-ventana-tolerancia", Title: "La ventana de tolerancia",
		Category: CategoryPsicoeducacion, Source: "Dan Siegel, ventana de tolerancia (parafraseado)", License: LicenseOriginal,
		Tags: []string{"estrés", "regulación", "ventana de tolerancia"},
		Content: "Dentro de una ventana óptima de activación podemos pensar con claridad y regular emociones; por " +
			"encima (hiperactivación: ansiedad, ira) o por debajo (hipoactivación: bloqueo, entumecimiento) la " +
			"capacidad reguladora cae. La regulación no es aguantar: es volver a la ventana, con respiración, " +
			"movimiento, apoyo o reestructuración del pensamiento.",
	},
	{
		ID: "ficha:estres-recuperacion", Title: "La recuperación no es un premio",
		Category: CategoryPsicoeducacion, Source: "literatura de recuperación laboral (parafraseado)", License: LicenseOriginal,
		Tags: []string{"estrés", "recuperación", "descanso"},
		Content: "La energía se gasta y se recorre: sueño, pausas reales, actividad física, tiempo social y " +
			"desconexión psicológica del trabajo son los mecanismos de recarga conocidos. Sin recuperación, la " +
			"activación se acumula; con recuperación, el mismo trabajo deja de ser crónicamente destructivo.",
	},
	{
		ID: "ficha:estres-cronico", Title: "Estrés crónico: por importa",
		Category: CategoryPsicoeducacion, Source: "psiconeuroendocrinología (parafraseado)", License: LicenseOriginal,
		Tags: []string{"estrés", "cronificación", "salud"},
		Content: "Un estrés sostenido mantiene el eje del estrés activado (cortisol, adrenalina) y con el tiempo se " +
			"asocia a alteraciones del sueño, cardiovasculares, inmunes y del ánimo. No se trata de eliminar todo " +
			"estrés (imposible y a veces útil), sino de evitar la cronicidad sin recuperación.",
	},

	// ── Síndrome del impostor ───────────────────────────────────────────
	{
		ID: "ficha:impostor-que-es", Title: "Qué es el fenómeno del impostor",
		Category: CategoryPsicoeducacion, Source: "Clance & Imes, fenómeno del impostor (parafraseado)", License: LicenseOriginal,
		Tags: []string{"impostor", "autoeficacia", "psicoeducación"},
		Content: "El fenómeno del impostor es un patrón de duda persistente sobre la propia competencia: pese a " +
			"evidencia objetiva de éxito, la persona lo atribuye a suerte, esfuerzo exagerado o error ajeno, y vive " +
			"con miedo a ser 'descubierta'. No es un diagnóstico clínico, es un patrón muy común en contextos " +
			"exigentes y se trabaja con evidencia y narrativa, no con afirmaciones vacías.",
	},
	{
		ID: "ficha:impostor-patrones", Title: "Patrones habituales del impostor",
		Category: CategoryPsicoeducacion, Source: "literatura del fenómeno del impostor (parafraseado)", License: LicenseOriginal,
		Tags: []string{"impostor", "patrones", "autoeficacia"},
		Content: "Suelen describirse perfiles recurrentes: el experto solitario (pide ayuda solo en la catástrofe), " +
			"la supererudita/superhumana (compensa con exceso de trabajo), el genio natural (si cuesta esfuerzo, " +
			"'no es talento real') y el estafador expulsado (atribuye el éxito al entorno). Reconocer el propio " +
			"patrón despersonaliza la duda: es un guion conocido, no una verdad sobre ti.",
	},
	{
		ID: "ficha:impostor-disparadores", Title: "Disparadores típicos",
		Category: CategoryPsicoeducacion, Source: "literatura del fenómeno del impostor (parafraseado)", License: LicenseOriginal,
		Tags: []string{"impostor", "disparadores", "contexto"},
		Content: "La duda del impostor se activa en hitos: un puesto nuevo, un reto visiblemente difícil, un " +
			"reconocimiento público, una evaluación o cuando entras a un grupo que admiras. Paradójicamente, cuanto " +
			"mejor te va, más probable es el disparador; no es señal de estar fraudulento, es la situación activando " +
			"el patrón.",
	},
	{
		ID: "ficha:impostor-que-ayuda", Title: "Qué ayuda con el impostor",
		Category: CategoryPsicoeducacion, Source: "literatura de intervención (parafraseado)", License: LicenseOriginal,
		Tags: []string{"impostor", "estrategias", "evidencia"},
		Content: "Lo que funciona es aburridamente concreto: nombrar el patrón cuando aparece, llevar un registro de " +
			"evidencia (logros y feedback real, no elogios vagos), hablarlo con alguien de confianza y permitir que " +
			"las cosas estén 'bien aunque no perfectas'. Evitarlo todo (no postular, no hablar en reunión) mantiene " +
			"el miedo intacto.",
	},

	// ── Límites y hábitos saludables ─────────────────────────────────────
	{
		ID: "ficha:limites-que-son", Title: "Qué son los límites psicológicos",
		Category: CategoryPsicoeducacion, Source: "psicoeducación sobre límites (parafraseado)", License: LicenseOriginal,
		Tags: []string{"límites", "asertividad", "psicoeducación"},
		Content: "Los límites son la frontera entre lo que puedo dar y lo que me costo: tiempo, energía, valores y " +
			"cuerpo. No son muros ni rechazo; son la información que permite que el 'sí' sea real. Sin límites, todo " +
			"'sí' es un 'no' disfrazado a largo plazo.",
	},
	{
		ID: "ficha:limites-asserividad", Title: "Asertividad: decir no sin culpa",
		Category: CategoryPsicoeducacion, Source: "entrenamiento en asertividad (parafraseado)", License: LicenseOriginal,
		Tags: []string{"límites", "asertividad", "comunicación"},
		Content: "La asertividad ni cede ni ataca: nombra la propia necesidad con respeto. Una fórmula simple: " +
			"agradecimiento o validación + límite concreto + alternativa si es posible ('no puedo revisar esto hoy; " +
			"el jueves a primera hora sí'). Practicar frases preparadas reduce la carga en el momento real.",
	},
	{
		ID: "ficha:limites-desconexion", Title: "Desconexión psicológica del trabajo",
		Category: CategoryPsicoeducacion, Source: "literatura de desconexión psicológica (parafraseado)", License: LicenseOriginal,
		Tags: []string{"límites", "desconexión", "recuperación"},
		Content: "La desconexión psicológica es estar de cuerpo presente y cabeza en el trabajo el resto del día; se " +
			"asocia a peor recuperación y más burnout. Ayudan los ritos de cierre: cerrar el día con una lista, " +
			"apagar notificaciones, un trayecto o actividad que marque el fin, y dejar el trabajo en un punto " +
			"donde se pueda retomar.",
	},
	{
		ID: "ficha:pausas-activas", Title: "Pausas activas y microdescansos",
		Category: CategoryPsicoeducacion, Source: "ergonomía y salud ocupacional (parafraseado)", License: LicenseOriginal,
		Tags: []string{"pausas", "ergonomía", "hábitos"},
		Content: "La evidencia en salud ocupacional asocia pausas breves y regulares con menos fatiga, menor tensión " +
			"musculoesquelética y mejor desempeño sostenido. Regla útil para pantalla: cada 20 minutos, mirar algo a " +
			"6 metros durante 20 segundos; y cada hora, levantarse un minuto. Lo constante pesa más que lo perfecto.",
	},
	{
		ID: "ficha:sueno-base", Title: "El sueño es la base",
		Category: CategoryPsicoeducacion, Source: "higiene del sueño (parafraseado)", License: LicenseOriginal,
		Tags: []string{"sueño", "hábitos", "regulación emocional"},
		Content: "La privación de sueño degrada la regulación emocional, la concentración y la tolerancia al estrés " +
			"más que casi cualquier otra conducta voluntaria. Las palancas básicas: horario y hora de levantarse " +
			"regulares, luz natural por la mañana, cafeína antes del mediodía y pantallas con luz baja al final del día.",
	},
	{
		ID: "ficha:actividad-fisica-estado", Title: "Actividad física y estado de ánimo",
		Category: CategoryPsicoeducacion, Source: "evidencia de salud pública (parafraseado)", License: LicenseOriginal,
		Tags: []string{"actividad física", "ánimo", "hábitos"},
		Content: "La actividad física regular se asocia de forma consistente con mejor ánimo y menor ansiedad y " +
			"depresión leve-moderada, y con mejor sueño. No hace falta gimnasio perfecto: caminar rápido a diario ya " +
			"mueve la aguja. La adherencia gana a la intensidad.",
	},
	{
		ID: "ficha:teletrabajo-ergonomia", Title: "Ergonomía y trabajo remoto",
		Category: CategoryPsicoeducacion, Source: "ergonomía de puesto de trabajo (parafraseado)", License: LicenseOriginal,
		Tags: []string{"ergonomía", "teletrabajo", "hábitos"},
		Content: "En trabajo remoto, el puesto suele improvisarse: pantalla a la altura de los ojos, codos apoyados, " +
			"espalda respaldada, pies en el suelo y pausas cada hora. Además del cuerpo, el espacio mental: un lugar " +
			"donde se trabaja y un gesto que separe 'trabajo' de 'casa' cuando no hay oficina.",
	},

	// ── Regulación emocional ────────────────────────────────────────────
	{
		ID: "ficha:emociones-nombrar", Title: "Nombrar las emociones las baja",
		Category: CategoryPsicoeducacion, Source: "affect labeling (parafraseado)", License: LicenseOriginal,
		Tags: []string{"emociones", "regulación", "lenguaje"},
		Content: "Poner palabras exactas a lo que se siente ('esto es decepción, no ira') reduce la activación de la " +
			"amígdala y amplía la respuesta posible: es el llamado affect labeling. Nombrar no es juzgar ni dramatizar; " +
			"es pasar la emoción de ruido a dato utilizable.",
	},
	{
		ID: "ficha:grounding-54321", Title: "Grounding 5-4-3-2-1",
		Category: CategoryPsicoeducacion, Source: "técnicas de grounding (parafraseado)", License: LicenseOriginal,
		Tags: []string{"grounding", "ansiedad", "regulación"},
		Content: "Para volver al presente desde la activación: nombra 5 cosas que ves, 4 que puedes tocar, 3 que " +
			"oyes, 2 que hueles y 1 que saboreas. Ancla la atención en los sentidos, interrumpe la rumiación y baja " +
			"la ola. Es discreto, no requiere material y se puede hacer en cualquier reunión o calle.",
	},
	{
		ID: "ficha:autocompasion", Title: "Autocompasión, no complacencia",
		Category: CategoryPsicoeducacion, Source: "Kristin Neff, autocompasión (parafraseado)", License: LicenseOriginal,
		Tags: []string{"autocompasión", "diálogo interno", "regulación"},
		Content: "La autocompasión trata al propio sufrimiento como se trataría a alguien querido: amabilidad " +
			"conmigo, reconocimiento de humanidad compartida ('esto le pasa a mucha gente') y mindfulness del " +
			"momento difícil. No es bajarse las listas de exigencia: la evidencia asocia autocompasión con más " +
			"resiliencia y motivación que la autocrítica dura.",
	},
	{
		ID: "ficha:respiracion-lenta", Title: "Respiración lenta y exhalación larga",
		Category: CategoryPsicoeducacion, Source: "fisiología respiratoria (parafraseado)", License: LicenseOriginal,
		Tags: []string{"respiración", "ansiedad", "regulación"},
		Content: "Respirar lento, con la exhalación más larga que la inhalación (p. ej. 4 dentro, 6-8 fuera), favorece el " +
			"tono parasimpático y baja la activación aguda. Es la palanca física más rápida conocida para la ola de " +
			"ansiedad: no elimina la causa, corta la fisiología del pánico mientras la mente vuelve.",
	},
	{
		ID: "ficha:red-apoyo", Title: "El apoyo social amortigua",
		Category: CategoryPsicoeducacion, Source: "hipótesis de amortiguación social (parafraseado)", License: LicenseOriginal,
		Tags: []string{"apoyo social", "vínculos", "resiliencia"},
		Content: "La evidencia asocia una red de apoyo sólida con menor impacto del estrés sobre la salud: la " +
			"presencia de alguien de confianza amortigua la respuesta al estrés. Pedir y aceptar apoyo es una " +
			"habilidad entrenable, no una debilidad; aislarse es uno de los mantenimientos más comunes del problema.",
	},

	// ── Pensamiento y CBT ───────────────────────────────────────────────
	{
		ID: "ficha:distorsiones-cognitivas", Title: "Distorsiones cognitivas comunes",
		Category: CategoryPsicoeducacion, Source: "reestructuración cognitiva (parafraseado)", License: LicenseOriginal,
		Tags: []string{"CBT", "pensamientos", "distorsiones"},
		Content: "La TCC describe sesgos habituales del pensamiento bajo estrés: todo o nada ('o perfecto o un " +
			"fracaso'), lectura de mente ('piensan que soy incapaz'), sobregeneralización ('siempre me pasa'), " +
			"descalificar lo positivo ('no valió nada') y catastrofización. nombrar la distorsión es el primer paso " +
			"para responderle con preguntas en vez de creerla.",
	},
	{
		ID: "ficha:reestructuracion-cognitiva", Title: "Reestructuración: el bucle básico",
		Category: CategoryPsicoeducacion, Source: "TCC de Beck (parafraseado)", License: LicenseOriginal,
		Tags: []string{"CBT", "reestructuración", "evidencia"},
		Content: "El bucle básico: situación → pensamiento automático → emoción y conducta. Registrar los tres " +
			"eslabones y contrastar el pensamiento con evidencia (a favor y en contra) suele producir una versión " +
			"más justa, no más positiva. No se trata de pensar 'bonito', sino de pensar con precisión.",
	},
	{
		ID: "ficha:dicotomia-control", Title: "Lo controlable y lo no",
		Category: CategoryPsicoeducacion, Source: "estoicismo (Epicteto, parafraseado)", License: LicenseOriginal,
		Tags: []string{"estoicismo", "control", "aceptación"},
		Content: "Una distinción antigua y vigente: algunas cosas dependen de nosotros (esfuerzo, preparación, " +
			"respuesta) y otras no (la opinión ajena, el resultado final, el pasado). Investigar la ansiedad suele " +
			"ser preocupación por lo segundo; la energía útil se invierte en lo primero. Preguntarse '¿esto depende " +
			"de mí?' ordena la mente en un minuto.",
	},
}
