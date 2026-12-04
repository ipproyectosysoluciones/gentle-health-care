import type {
	CheckIn,
	EmotionalState,
	EnergyLevel,
	StressLevel,
} from "@ghc/domain";
import type { CheckInRepository } from "@ghc/repositories/check-in-repository";
import type { CheckInId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

export interface CreateCheckInInput {
	userId: string; // UserId
	emotionalState: string; // EmotionalState
	energyLevel: number; // EnergyLevel
	stressLevel: number; // StressLevel
	tags?: readonly string[];
	notes?: string;
}

export interface UpdateCheckInInput {
	emotionalState?: string; // EmotionalState
	energyLevel?: number; // EnergyLevel
	stressLevel?: number; // StressLevel
	tags?: readonly string[];
	notes?: string;
}

export class CheckInService {
	constructor(private readonly repository: CheckInRepository) {}

	async create(input: CreateCheckInInput): Promise<Result<CheckIn, Error>> {
		if (!input.userId)
			return { ok: false, error: new Error("User ID is required") };

		const validStates: EmotionalState[] = [
			"very_low",
			"low",
			"neutral",
			"good",
			"very_good",
		];
		if (!validStates.includes(input.emotionalState as EmotionalState)) {
			return { ok: false, error: new Error("Invalid emotional state") };
		}

		if (input.energyLevel < 1 || input.energyLevel > 10) {
			return {
				ok: false,
				error: new Error("Energy level must be between 1 and 10"),
			};
		}

		if (input.stressLevel < 1 || input.stressLevel > 10) {
			return {
				ok: false,
				error: new Error("Stress level must be between 1 and 10"),
			};
		}

		const now = new Date();
		const checkIn: CheckIn = {
			id: crypto.randomUUID() as CheckInId,
			userId: input.userId,
			emotionalState: input.emotionalState,
			energyLevel: input.energyLevel,
			stressLevel: input.stressLevel,
			tags: input.tags ?? [],
			notes: input.notes ?? null,
			createdAt: now,
			updatedAt: now,
		};

		const saveResult = await this.repository.save(checkIn);
		if (!saveResult.ok) return { ok: false, error: saveResult.error };

		return { ok: true, value: checkIn };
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

	async update(
		id: string,
		updates: UpdateCheckInInput,
	): Promise<Result<CheckIn, Error>> {
		const findResult = await this.repository.findById(id);
		if (!findResult.ok) return findResult;
		if (!findResult.value)
			return { ok: false, error: new Error("Check-in not found") };

		const checkIn = findResult.value;
		const updatedCheckIn: CheckIn = {
			...checkIn,
			emotionalState: updates.emotionalState ?? checkIn.emotionalState,
			energyLevel: updates.energyLevel ?? checkIn.energyLevel,
			stressLevel: updates.stressLevel ?? checkIn.stressLevel,
			tags: updates.tags ?? checkIn.tags,
			notes: updates.notes ?? checkIn.notes,
			updatedAt: new Date(),
		};

		const updateResult = await this.repository.update(updatedCheckIn);
		if (!updateResult.ok) return { ok: false, error: updateResult.error };

		return { ok: true, value: updatedCheckIn };
	}

	async delete(id: string) {
		return this.repository.delete(id);
	}
}
