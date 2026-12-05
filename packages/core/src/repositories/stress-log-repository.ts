import type { StressLog } from "@ghc/domain";
import type { StressId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";

/**
 * Repositorio para logs de estrés.
 */
export interface StressLogRepository {
	/**
	 * Guarda un nuevo registro de estrés.
	 */
	save(stressLog: StressLog): Promise<Result<void, Error>>;

	/**
	 * Busca un registro por ID.
	 */
	findById(id: string): Promise<Result<StressLog | null, Error>>;

	/**
	 * Busca logs de estrés por usuario y rango de fechas.
	 */
	findByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	): Promise<Result<StressLog[], Error>>;

	/**
	 * Obtiene el último registro de estrés de un usuario.
	 */
	findLatestByUserId(userId: string): Promise<Result<StressLog | null, Error>>;
}
