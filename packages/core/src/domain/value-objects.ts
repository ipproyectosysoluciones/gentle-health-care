/**
 * Value Objects tipados para el dominio de Gentle Health Care.
 * Proporcionan type-safety y semántica de dominio para valores primitivos.
 */

/**
 * Estado emocional del usuario.
 * Escala de 5 niveles desde muy bajo hasta muy bueno.
 */
export type EmotionalState =
	| "very_low"
	| "low"
	| "neutral"
	| "good"
	| "very_good";

/**
 * Nivel de energía del usuario (1-10).
 */
export type EnergyLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/**
 * Nivel de estrés percibido (1-10).
 */
export type StressLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/**
 * Tipo de pausa/descanso.
 */
export type BreakType =
	| "micro" // 1-5 min: respiración, estiramiento rápido
	| "short" // 5-15 min: caminata, café, estiramiento
	| "long" // 15-60 min: almuerzo, siesta, ejercicio
	| "custom"; // Duración personalizada

/**
 * Tipo de ejercicio para síndrome del impostor.
 */
export type ImpostorExerciseType =
	| "reframing" // Reencuadre cognitivo
	| "evidence_log" // Registro de evidencias de competencia
	| "strengths_inventory" // Inventario de fortalezas
	| "growth_mindset"; // Mentalidad de crecimiento

/**
 * Tipo de reflexión personal.
 */
export type ReflectionType =
	| "gratitude" // Agradecimiento
	| "achievement" // Logro
	| "challenge" // Desafío superado
	| "learning" // Aprendizaje
	| "free_form"; // Forma libre

/**
 * Nivel de riesgo de burnout.
 */
export type BurnoutRiskLevel = "low" | "moderate" | "high" | "critical";

/**
 * Estado emocional para validación.
 */
export const EMOTIONAL_STATES: readonly EmotionalState[] = [
	"very_low",
	"low",
	"neutral",
	"good",
	"very_good",
] as const;

/**
 * Niveles de energía válidos (1-10).
 */
export const ENERGY_LEVELS: readonly EnergyLevel[] = [
	1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
] as const;

/**
 * Niveles de estrés válidos (1-10).
 */
export const STRESS_LEVELS: readonly StressLevel[] = [
	1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
] as const;

/**
 * Tipos de pausa válidos.
 */
export const BREAK_TYPES: readonly BreakType[] = [
	"micro",
	"short",
	"long",
	"custom",
] as const;

/**
 * Tipos de ejercicio para impostor válidos.
 */
export const IMPOSTOR_EXERCISE_TYPES: readonly ImpostorExerciseType[] = [
	"reframing",
	"evidence_log",
	"strengths_inventory",
	"growth_mindset",
] as const;

/**
 * Tipos de reflexión válidos.
 */
export const REFLECTION_TYPES: readonly ReflectionType[] = [
	"gratitude",
	"achievement",
	"challenge",
	"learning",
	"free_form",
] as const;

/**
 * Niveles de riesgo de burnout válidos.
 */
export const BURNOUT_RISK_LEVELS: readonly BurnoutRiskLevel[] = [
	"low",
	"moderate",
	"high",
	"critical",
] as const;

/**
 * Valida si un estado emocional es válido.
 */
export function isValidEmotionalState(state: string): state is EmotionalState {
	return EMOTIONAL_STATES.includes(state as EmotionalState);
}

/**
 * Valida si un nivel de energía es válido (1-10).
 */
export function isValidEnergyLevel(level: number): level is EnergyLevel {
	return ENERGY_LEVELS.includes(level as EnergyLevel);
}

/**
 * Valida si un nivel de estrés es válido (1-10).
 */
export function isValidStressLevel(level: number): level is StressLevel {
	return STRESS_LEVELS.includes(level as StressLevel);
}

/**
 * Valida si un tipo de pausa es válido.
 */
export function isValidBreakType(type: string): type is BreakType {
	return BREAK_TYPES.includes(type as BreakType);
}

/**
 * Valida si un tipo de ejercicio para impostor es válido.
 */
export function isValidImpostorExerciseType(
	type: string,
): type is ImpostorExerciseType {
	return IMPOSTOR_EXERCISE_TYPES.includes(type as ImpostorExerciseType);
}

/**
 * Valida si un tipo de reflexión es válido.
 */
export function isValidReflectionType(type: string): type is ReflectionType {
	return REFLECTION_TYPES.includes(type as ReflectionType);
}

/**
 * Valida si un nivel de riesgo de burnout es válido.
 */
export function isValidBurnoutRiskLevel(
	level: string,
): level is BurnoutRiskLevel {
	return BURNOUT_RISK_LEVELS.includes(level as BurnoutRiskLevel);
}
