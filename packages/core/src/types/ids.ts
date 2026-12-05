/**
 * Branded Types para IDs de dominio.
 * Proporcionan type-safety nominal para identificadores de entidades.
 */

/**
 * Utilidad para crear tipos branded (nominal typing).
 * Permite distinguir IDs de diferentes entidades en tiempo de compilación.
 */
export type Brand<T, TBrand> = T & { readonly __brand: TBrand };

/**
 * Identificador único de usuario.
 * Garantiza que solo se pasen UserIds donde se espera un UserId.
 */
export type UserId = Brand<string, "UserId">;

/**
 * Identificador único de check-in emocional.
 */
export type CheckInId = Brand<string, "CheckInId">;

/**
 * Identificador único de registro de estrés.
 */
export type StressId = Brand<string, "StressId">;

/**
 * Identificador único de sesión (break, ejercicio, reflexión).
 */
export type SessionId = Brand<string, "SessionId">;

/**
 * Identificador único de ejercicio para síndrome del impostor.
 */
export type ExerciseId = Brand<string, "ExerciseId">;

/**
 * Identificador único de reflexión personal.
 */
export type ReflectionId = Brand<string, "ReflectionId">;

/**
 * Identificador único de sesión de pausa.
 */
export type BreakSessionId = Brand<string, "BreakSessionId">;

/**
 * Identificador único de ejercicio para síndrome del impostor.
 */
export type ImpostorExerciseId = Brand<string, "ImpostorExerciseId">;

/**
 * Factory functions para crear IDs tipados de forma segura.
 * En runtime son solo strings, pero en compile-time proporcionan type-safety.
 */
export const IdFactory = {
	userId: (id: string) => id as UserId,
	checkInId: (id: string) => id as CheckInId,
	stressId: (id: string) => id as StressId,
	sessionId: (id: string) => id as SessionId,
	exerciseId: (id: string) => id as ExerciseId,
	reflectionId: (id: string) => id as ReflectionId,
	breakSessionId: (id: string) => id as BreakSessionId,
	impostorExerciseId: (id: string) => id as ImpostorExerciseId,
};

/**
 * Genera un UUID v4 como string.
 * Útil para generar nuevos IDs tipados.
 */
export function generateId(): string {
	return crypto.randomUUID();
}

/**
 * Genera un ID tipado para una entidad específica.
 */
export function createId<T extends string>(): Brand<string, T> {
	return crypto.randomUUID() as Brand<string, T>;
}
