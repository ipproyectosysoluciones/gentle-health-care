import type { UserProfile } from "@ghc/domain";
import type { UserPreferences } from "@ghc/domain";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para perfiles de usuario.
 */
export interface UserRepository {
	/**
	 * Crea un nuevo usuario.
	 */
	create(profile: UserProfile): Promise<Result<void, Error>>;

	/**
	 * Busca un usuario por ID.
	 */
	findById(id: string): Promise<Result<UserProfile | null, Error>>;

	/**
	 * Busca un usuario por email.
	 */
	findByEmail(email: string): Promise<Result<UserProfile | null, Error>>;

	/**
	 * Actualiza un perfil de usuario.
	 */
	update(profile: UserProfile): Promise<Result<void, Error>>;

	/**
	 * Actualiza preferencias de usuario.
	 */
	updatePreferences(
		userId: string,
		preferences: Partial<UserPreferences>,
	): Promise<Result<void, Error>>;

	/**
	 * Elimina un usuario.
	 */
	delete(id: string): Promise<Result<void, Error>>;
}
