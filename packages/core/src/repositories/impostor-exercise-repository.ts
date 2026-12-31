import type { ImpostorExercise } from "@ghc/domain";
import type { ExerciseId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para ejercicios de síndrome del impostor.
 */
export interface ImpostorExerciseRepository {
	/**
	 * Guarda un nuevo ejercicio.
	 */
	save(exercise: ImpostorExercise): Promise<Result<void, Error>>;

	/**
	 * Busca un ejercicio por ID.
	 */
	findById(id: string): Promise<Result<ImpostorExercise | null, Error>>;

	/**
	 * Busca ejercicios por usuario.
	 */
	findByUserId(userId: string): Promise<Result<ImpostorExercise[], Error>>;

	/**
	 * Busca ejercicios incompletos por usuario.
	 */
	findIncompleteByUserId(
		userId: string,
	): Promise<Result<ImpostorExercise[], Error>>;

	/**
	 * Actualiza un ejercicio existente.
	 */
	update(exercise: ImpostorExercise): Promise<Result<void, Error>>;
}
