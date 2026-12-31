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
		const userCheckInIds = this.userIndex.get(userId);
		if (!userCheckInIds) return { ok: true, value: [] };

		const results: CheckIn[] = [];
		for (const id of userCheckInIds) {
			const checkIn = this.checkIns.get(id);
			if (
				checkIn &&
				checkIn.createdAt >= startDate &&
				checkIn.createdAt <= endDate
			) {
				results.push(checkIn);
			}
		}
		return { ok: true, value: results };
	}

	async findLatestByUserId(
		userId: string,
	): Promise<Result<CheckIn | null, Error>> {
		const userCheckInIds = this.userIndex.get(userId);
		if (!userCheckInIds) return { ok: true, value: null };

		let latest: CheckIn | null = null;
		for (const id of userCheckInIds) {
			const checkIn = this.checkIns.get(id);
			if (checkIn && (!latest || checkIn.createdAt > latest.createdAt)) {
				latest = checkIn;
			}
		}
		return { ok: true, value: latest };
	}

	async update(checkIn: CheckIn): Promise<Result<void, Error>> {
		if (!this.checkIns.has(checkIn.id)) {
			return { ok: false, error: new Error("Check-in not found") };
		}
		this.checkIns.set(checkIn.id, checkIn);
		return { ok: true, value: undefined };
	}

	async delete(id: string): Promise<Result<void, Error>> {
		const checkIn = this.checkIns.get(id);
		if (!checkIn) return { ok: true, value: undefined };

		this.checkIns.delete(id);
		this.userIndex.get(checkIn.userId)?.delete(id);
		return { ok: true, value: undefined };
	}
}

/**
 * Singleton instance for application use.
 */
export const checkInRepository = new InMemoryCheckInRepository();
