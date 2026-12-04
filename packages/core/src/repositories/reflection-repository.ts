import type { Reflection } from "@ghc/domain";
import type { ReflectionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para reflexiones personales.
 */
export interface ReflectionRepository {
	/**
	 * Guarda una nueva reflexión.
	 */
	save(reflection: Reflection): Promise<Result<void, Error>>;

	/**
	 * Busca una reflexión por ID.
	 */
	findById(id: string): Promise<Result<Reflection | null, Error>>;

	/**
	 * Busca reflexiones por usuario.
	 */
	findByUserId(userId: string): Promise<Result<Reflection[], Error>>;

	/**
	 * Busca reflexiones por usuario y tipo.
	 */
	findByUserIdAndType(
		userId: string,
		type: string,
	): Promise<Result<Reflection[], Error>>;
}
