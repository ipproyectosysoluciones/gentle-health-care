import type { CheckIn } from "@ghc/domain";
import type { CheckInRepository } from "@ghc/repositories/check-in-repository";
import type { CheckInId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

/**
 * In-memory implementation of CheckInRepository.
 * In production, this would be replaced by a PostgreSQL/SQLite adapter.
 */
export class InMemoryCheckInRepository {
	private checkIns = new Map<string, CheckIn>();
	private userIndex = new Map<string, Set<string>>(); // userId -> Set<checkInId>

	async save(checkIn: CheckIn): Promise<Result<void, Error>> {
		this.checkIns.set(checkIn.id, checkIn);

		// Update user index
		if (!this.userIndex.has(checkIn.userId)) {
			this.userIndex.set(checkIn.userId, new Set());
		}
		this.userIndex.get(checkIn.userId)?.add(checkIn.id);

		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<CheckIn | null, Error>> {
		const checkIn = this.checkIns.get(id) ?? null;
		return { ok: true, value: checkIn };
	}

	async findByUserIdAndDateRange(
		userId: string,
		startDate: Date,
		endDate: Date,
	): Promise<Result<CheckIn[], Error>> {
		const userCheckInIds = this.userIndex.get(userId) || new Set();
		const checkIns: CheckIn[] = [];

		for (const id of userCheckInIds) {
			const checkIn = this.checkIns.get(id);
			if (
				checkIn &&
				checkIn.createdAt >= startDate &&
				checkIn.createdAt <= endDate
			) {
				checkIns.push(checkIn);
			}
		}

		// Sort by date descending
		checkIns.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

		return { ok: true, value: checkIns };
	}

	async findLatestByUserId(
		userId: string,
	): Promise<Result<CheckIn | null, Error>> {
		const userCheckInIds = this.userIndex.get(userId) || new Set();
		let latest: CheckIn | null = null;
		let latestTime = 0;

		for (const id of userCheckInIds) {
			const checkIn = this.checkIns.get(id);
			if (checkIn && checkIn.createdAt.getTime() > latestTime) {
				latest = checkIn;
				latestTime = checkIn.createdAt.getTime();
			}
		}

		return { ok: true, value: latest };
	}

	async update(checkIn: CheckIn): Promise<Result<void, Error>> {
		if (!this.checkIns.has(checkIn.id)) {
			return { ok: false, error: new Error("CheckIn not found") };
		}
		this.checkIns.set(checkIn.id, checkIn);
		return { ok: true, value: undefined };
	}

	async delete(id: string): Promise<Result<void, Error>> {
		const checkIn = this.checkIns.get(id);
		if (checkIn) {
			this.checkIns.delete(id);
			this.userIndex.get(checkIn.userId)?.delete(id);
		}
		return { ok: true, value: undefined };
	}
}

export const checkInRepository = new InMemoryCheckInRepository();
