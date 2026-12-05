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
		const stressLog = this.stressLogs.get(id) ?? null;
		return { ok: true, value: stressLog };
	}

	async findByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	): Promise<Result<StressLog[], Error>> {
		const userLogIds = this.userIndex.get(userId) || new Set();
		const logs: StressLog[] = [];

		for (const id of userLogIds) {
			const log = this.stressLogs.get(id);
			if (log && log.createdAt >= startDate && log.createdAt <= endDate) {
				logs.push(log);
			}
		}

		logs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

		return { ok: true, value: logs };
	}

	async findLatestByUserId(
		userId: string,
	): Promise<Result<StressLog | null, Error>> {
		const userLogIds = this.userIndex.get(userId) || new Set();
		let latest: StressLog | null = null;
		let latestTime = 0;

		for (const id of userLogIds) {
			const log = this.stressLogs.get(id);
			if (log && log.createdAt.getTime() > latestTime) {
				latest = log;
				latestTime = log.createdAt.getTime();
			}
		}

		return { ok: true, value: latest };
	}
}

export const stressLogRepository = new InMemoryStressLogRepository();
