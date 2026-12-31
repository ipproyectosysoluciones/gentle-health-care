import type { StressLog } from "@ghc/domain";
import type { StressLogRepository } from "@ghc/repositories/stress-log-repository";
import type { StressId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { ok } from "@ghc/types";

export class InMemoryStressLogRepository {
	private stressLogs = new Map<string, StressLog>();
	private userIndex = new Map<string, Set<string>>();

	async save(stressLog: StressLog): Promise<Result<void, Error>> {
		this.stressLogs.set(stressLog.id, stressLog);
		if (!this.userIndex.has(stressLog.userId)) {
			this.userIndex.set(stressLog.userId, new Set());
		}
		this.userIndex.get(stressLog.userId)?.add(stressLog.id);
		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<StressLog | null, Error>> {
		return { ok: true, value: this.stressLogs.get(id) ?? null };
	}

	async findByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	): Promise<Result<StressLog[], Error>> {
		const userLogIds = this.userIndex.get(userId);
		if (!userLogIds) return { ok: true, value: [] };

		const results: StressLog[] = [];
		for (const id of userLogIds) {
			const log = this.stressLogs.get(id);
			if (log && log.createdAt >= startDate && log.createdAt <= endDate) {
				results.push(log);
			}
		}
		return { ok: true, value: results };
	}

	async findLatestByUserId(
		userId: string,
	): Promise<Result<StressLog | null, Error>> {
		const userLogIds = this.userIndex.get(userId);
		if (!userLogIds) return { ok: true, value: null };

		let latest: StressLog | null = null;
		for (const id of userLogIds) {
			const log = this.stressLogs.get(id);
			if (log && (!latest || log.createdAt > latest.createdAt)) {
				latest = log;
			}
		}
		return { ok: true, value: latest };
	}
}

export const stressLogRepository = new InMemoryStressLogRepository();
