import type { StressLog } from "@ghc/domain";
import type { StressLevel } from "@ghc/domain";
import type { StressLogRepository } from "@ghc/repositories/stress-log-repository";
import type { StressId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

export interface CreateStressLogInput {
	userId: string;
	level: number; // StressLevel 1-10
	triggers?: readonly string[];
	context?: string;
}

export class StressLogService {
	constructor(private readonly repository: StressLogRepository) {}

	async create(input: CreateStressLogInput): Promise<Result<StressLog, Error>> {
		if (!input.userId)
			return { ok: false, error: new Error("User ID is required") };
		if (!Number.isInteger(input.level) || input.level < 1 || input.level > 10) {
			return {
				ok: false,
				error: new Error("Stress level must be between 1 and 10"),
			};
		}

		const now = new Date();
		const stressLog: StressLog = {
			id: crypto.randomUUID() as StressId,
			userId: input.userId,
			level: input.level,
			triggers: input.triggers ?? [],
			context: input.context ?? null,
			createdAt: now,
		};

		const saveResult = await this.repository.save(stressLog);
		if (!saveResult.ok) return { ok: false, error: saveResult.error };

		return { ok: true, value: stressLog };
	}

	async getById(id: string) {
		return this.repository.findById(id);
	}

	async getByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	) {
		return this.repository.findByUserIdAndDateRange(userId, startDate, endDate);
	}

	async getLatestByUserId(userId: string) {
		return this.repository.findLatestByUserId(userId);
	}
}
