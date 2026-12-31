import type { UserPreferences } from "@ghc/domain";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para preferencias de usuario.
 */
export interface PreferencesRepository {
	/**
	 * Guarda preferencias para un usuario.
	 */
	save(
		preferences: UserPreferences,
		userId: string,
	): Promise<Result<void, Error>>;

	/**
	 * Busca preferencias por ID de usuario.
	 */
	findByUserId(userId: string): Promise<Result<UserPreferences | null, Error>>;

	/**
	 * Actualiza preferencias de un usuario.
	 */
	update(
		userId: string,
		preferences: Partial<UserPreferences>,
	): Promise<Result<void, Error>>;
}
