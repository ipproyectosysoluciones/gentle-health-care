import type { BreakSession } from "@ghc/domain";
import type { BreakType } from "@ghc/domain";
import type { BreakSessionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para sesiones de pausa/descanso.
 */
export interface BreakSessionRepository {
	/**
	 * Guarda una nueva sesión de pausa.
	 */
	save(session: BreakSession): Promise<Result<void, Error>>;

	/**
	 * Busca una sesión por ID.
	 */
	findById(id: string): Promise<Result<BreakSession | null, Error>>;

	/**
	 * Busca sesiones por usuario.
	 */
	findByUserId(userId: string): Promise<Result<BreakSession[], Error>>;

	/**
	 * Busca la sesión activa de un usuario.
	 */
	findActiveByUserId(
		userId: string,
	): Promise<Result<BreakSession | null, Error>>;

	/**
	 * Actualiza una sesión existente.
	 */
	update(session: BreakSession): Promise<Result<void, Error>>;
}
