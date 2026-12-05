import type { CheckIn } from "@ghc/domain";
import type { CheckInId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para CheckIns.
 * Define el contrato de persistencia para check-ins emocionales.
 */
export interface CheckInRepository {
	/**
	 * Guarda un nuevo check-in.
	 */
	save(checkIn: CheckIn): Promise<Result<void, Error>>;

	/**
	 * Busca un check-in por ID.
	 */
	findById(id: string): Promise<Result<CheckIn | null, Error>>;

	/**
	 * Busca check-ins por usuario en un rango de fechas.
	 */
	findByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	): Promise<Result<CheckIn[], Error>>;

	/**
	 * Obtiene el último check-in de un usuario.
	 */
	findLatestByUserId(userId: string): Promise<Result<CheckIn | null, Error>>;

	/**
	 * Actualiza un check-in existente.
	 */
	update(checkIn: CheckIn): Promise<Result<void, Error>>;

	/**
	 * Elimina un check-in.
	 */
	delete(id: string): Promise<Result<void, Error>>;
}
