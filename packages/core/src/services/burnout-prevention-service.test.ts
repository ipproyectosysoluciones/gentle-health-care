import type { CheckIn } from "@ghc/domain";
import type { StressLog } from "@ghc/domain";
import type { CheckInRepository } from "@ghc/repositories/check-in-repository";
import type { StressLogRepository } from "@ghc/repositories/stress-log-repository";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { BurnoutPreventionService } from "./burnout-prevention-service.js";
import { CheckInService } from "./check-in-service.js";
import { StressLogService } from "./stress-log-service.js";

const createMockCheckInRepo = () => {
	const storage = new Map<string, CheckIn>();
	const repo = {
		storage,
		save: async (checkIn: CheckIn): Promise<Result<void, Error>> => {
			storage.set(checkIn.id, checkIn);
			return { ok: true, value: undefined };
		},
		findById: async (id: string): Promise<Result<CheckIn | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByUserIdAndDateRange: async (
			userId: string,
			startDate: Date,
			endDate: Date,
		): Promise<Result<CheckIn[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(c) =>
					c.userId === userId &&
					c.createdAt >= startDate &&
					c.createdAt <= endDate,
			);
			return { ok: true, value: results };
		},
		findLatestByUserId: async (
			userId: string,
		): Promise<Result<CheckIn | null, Error>> => {
			const userCheckIns = Array.from(storage.values()).filter(
				(c) => c.userId === userId,
			);
			userCheckIns.sort(
				(a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
			);
			return { ok: true, value: userCheckIns[0] ?? null };
		},
		update: async (checkIn: CheckIn): Promise<Result<void, Error>> => {
			storage.set(checkIn.id, checkIn);
			return { ok: true, value: undefined };
		},
		delete: async (id: string): Promise<Result<void, Error>> => {
			storage.delete(id);
			return { ok: true, value: undefined };
		},
	};
	return repo as CheckInRepository & { storage: Map<string, CheckIn> };
};

const createMockStressLogRepo = () => {
	const storage = new Map<string, StressLog>();
	const repo = {
		storage,
		save: async (stressLog: StressLog): Promise<Result<void, Error>> => {
			storage.set(stressLog.id, stressLog);
			return { ok: true, value: undefined };
		},
		findById: async (id: string): Promise<Result<StressLog | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByUserIdAndDateRange: async (
			userId: string,
			startDate: Date,
			endDate: Date,
		): Promise<Result<StressLog[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(s) =>
					s.userId === userId &&
					s.createdAt >= startDate &&
					s.createdAt <= endDate,
			);
			return { ok: true, value: results };
		},
		findLatestByUserId: async (
			userId: string,
		): Promise<Result<StressLog | null, Error>> => {
			const userLogs = Array.from(storage.values()).filter(
				(s) => s.userId === userId,
			);
			userLogs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
			return { ok: true, value: userLogs[0] ?? null };
		},
	};
	return repo as StressLogRepository & { storage: Map<string, StressLog> };
};

describe("BurnoutPreventionService", () => {
	let service: BurnoutPreventionService;
	let checkInService: CheckInService;
	let stressLogService: StressLogService;
	let checkInRepo: ReturnType<typeof createMockCheckInRepo>;
	let stressLogRepo: ReturnType<typeof createMockStressLogRepo>;

	beforeEach(() => {
		checkInRepo = createMockCheckInRepo();
		stressLogRepo = createMockStressLogRepo();
		checkInService = new CheckInService(checkInRepo);
		stressLogService = new StressLogService(stressLogRepo);
		service = new BurnoutPreventionService(checkInService, stressLogService);
	});

	const createCheckIn = async (
		userId: string,
		emotionalState: string,
		energyLevel: number,
		stressLevel: number,
		daysAgo = 0,
	) => {
		const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
		const checkIn: CheckIn = {
			id: crypto.randomUUID(),
			userId,
			emotionalState,
			energyLevel,
			stressLevel,
			tags: [],
			notes: null,
			createdAt,
			updatedAt: createdAt,
		};
		checkInRepo.storage.set(checkIn.id, checkIn);
		return checkIn;
	};

	const createStressLog = async (
		userId: string,
		level: number,
		daysAgo = 0,
	) => {
		const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
		const stressLog: StressLog = {
			id: crypto.randomUUID(),
			userId,
			level,
			triggers: [],
			context: null,
			createdAt,
		};
		stressLogRepo.storage.set(stressLog.id, stressLog);
		return stressLog;
	};

	describe("assessBurnoutRisk", () => {
		it("returns low risk for user with no data", async () => {
			const result = await service.assessBurnoutRisk("user-no-data");

			expect(result.riskLevel).toBe("low");
			expect(result.indicators).toEqual({
				high_stress: false,
				high_stress_sustained: false,
				low_emotion: false,
				low_energy: false,
				very_low_emotion: false,
			});
			expect(result.recommendedActions).toContain(
				"Keep up the great work! Maintain current habits.",
			);
		});

		it("returns low risk when all indicators are positive", async () => {
			await createCheckIn("user-1", "very_good", 9, 2, 0);
			await createCheckIn("user-1", "good", 8, 3, 1);
			await createStressLog("user-1", 3, 0);
			await createStressLog("user-1", 2, 1);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("low");
			expect(result.indicators.low_energy).toBe(false);
			expect(result.indicators.high_stress).toBe(false);
			expect(result.indicators.very_low_emotion).toBe(false);
			expect(result.indicators.low_emotion).toBe(false);
			expect(result.indicators.high_stress_sustained).toBe(false);
			expect(result.recommendedActions).toContain(
				"Keep up the great work! Maintain current habits.",
			);
		});

		it("detects low_energy indicator (energy <= 3)", async () => {
			await createCheckIn("user-1", "neutral", 3, 5, 0);
			await createCheckIn("user-1", "good", 7, 4, 1);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.low_energy).toBe(true);
			expect(result.recommendedActions).toContain(
				"Take a 15-minute break every 90 minutes",
			);
			expect(result.recommendedActions).toContain(
				"Ensure 7-8 hours of sleep tonight",
			);
		});

		it("detects high_stress indicator (stress >= 7)", async () => {
			await createCheckIn("user-1", "neutral", 5, 8, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.high_stress).toBe(true);
			expect(result.recommendedActions).toContain(
				"Practice 5-minute breathing exercise now",
			);
			expect(result.recommendedActions).toContain(
				"Schedule a 15-minute walk outside",
			);
		});

		it("detects very_low_emotion indicator", async () => {
			await createCheckIn("user-1", "very_low", 5, 5, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.very_low_emotion).toBe(true);
			expect(result.recommendedActions).toContain(
				"Reach out to a trusted colleague or friend",
			);
			expect(result.recommendedActions).toContain(
				"Consider speaking with a mental health professional",
			);
		});

		it("detects low_emotion indicator", async () => {
			await createCheckIn("user-1", "low", 5, 5, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.low_emotion).toBe(true);
			expect(result.recommendedActions).toContain(
				"Write down 3 things you're grateful for today",
			);
			expect(result.recommendedActions).toContain(
				"Listen to uplifting music for 10 minutes",
			);
		});

		it("detects high_stress_sustained (3+ high stress days in 30 days)", async () => {
			await createStressLog("user-1", 8, 0);
			await createStressLog("user-1", 7, 2);
			await createStressLog("user-1", 9, 5);
			await createStressLog("user-1", 3, 10); // low stress, shouldn't count

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.high_stress_sustained).toBe(true);
			expect(result.recommendedActions).toContain(
				"Schedule a 30-minute break from screens",
			);
			expect(result.recommendedActions).toContain(
				"Consider delegating or postponing non-critical tasks",
			);
		});

		it("does not detect high_stress_sustained with only 2 high stress days", async () => {
			await createStressLog("user-1", 8, 0);
			await createStressLog("user-1", 7, 2);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.high_stress_sustained).toBe(false);
		});

		it("calculates moderate risk (score 30-49)", async () => {
			// low_energy (25) + low_emotion (15) = 40
			await createCheckIn("user-1", "low", 3, 5, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("moderate");
		});

		it("calculates high risk (score 50-69)", async () => {
			// low_energy (25) + high_stress (25) = 50
			await createCheckIn("user-1", "neutral", 3, 8, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("high");
		});

		it("calculates critical risk (score >= 70)", async () => {
			// low_energy (25) + high_stress (25) + very_low_emotion (20) = 70
			await createCheckIn("user-1", "very_low", 3, 8, 0);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("critical");
		});

		it("combines multiple indicators correctly", async () => {
			// Multiple check-ins over 30 days
			await createCheckIn("user-1", "good", 7, 3, 10);
			await createCheckIn("user-1", "neutral", 5, 5, 5);
			await createCheckIn("user-1", "low", 3, 7, 1); // low_energy + high_stress + low_emotion

			await createStressLog("user-1", 4, 10);
			await createStressLog("user-1", 6, 5);
			await createStressLog("user-1", 8, 1); // high stress day

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.low_energy).toBe(true);
			expect(result.indicators.high_stress).toBe(true);
			expect(result.indicators.low_emotion).toBe(true);
			expect(result.indicators.very_low_emotion).toBe(false);
			// Only 1 high stress log in last 30 days (the one at day 1), not 3+
			expect(result.indicators.high_stress_sustained).toBe(false);

			// Score: 25 + 25 + 15 = 65 -> high
			expect(result.riskLevel).toBe("high");
		});

		it("handles repository errors gracefully", async () => {
			// Corrupt the repo to return error
			checkInRepo.findByUserIdAndDateRange = async () => {
				return { ok: false, error: new Error("DB error") };
			};

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("low");
			expect(result.recommendedActions).toContain(
				"Unable to assess risk due to data access error",
			);
		});

		it("handles empty check-ins but high stress logs", async () => {
			await createStressLog("user-1", 8, 0);
			await createStressLog("user-1", 7, 2);
			await createStressLog("user-1", 9, 5);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.indicators.high_stress_sustained).toBe(true);
			expect(result.indicators.low_energy).toBe(false);
			expect(result.indicators.high_stress).toBe(false); // no check-ins
			// high_stress_sustained = 20 points -> low risk (< 30)
			expect(result.riskLevel).toBe("low");
		});

		it("only considers last 30 days of data", async () => {
			// Old data (35 days ago) - should be ignored
			await createCheckIn("user-1", "very_low", 2, 9, 35);
			await createStressLog("user-1", 9, 35);

			// Recent data (5 days ago) - positive
			await createCheckIn("user-1", "very_good", 9, 2, 5);
			await createStressLog("user-1", 2, 5);

			const result = await service.assessBurnoutRisk("user-1");

			expect(result.riskLevel).toBe("low");
			expect(result.indicators.low_energy).toBe(false);
			expect(result.indicators.high_stress).toBe(false);
		});
	});
});
