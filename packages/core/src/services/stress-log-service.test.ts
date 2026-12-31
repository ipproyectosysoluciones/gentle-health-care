import type { StressLog } from "@ghc/domain";
import type { StressLogRepository } from "@ghc/repositories/stress-log-repository";
import type { Result } from "@ghc/types";
import { isOk } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { StressLogService } from "./stress-log-service.js";
import type { CreateStressLogInput } from "./stress-log-service.js";

const createMockRepository = () => {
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

describe("StressLogService", () => {
	let service: StressLogService;
	let mockRepo: ReturnType<typeof createMockRepository>;

	beforeEach(() => {
		mockRepo = createMockRepository();
		service = new StressLogService(mockRepo);
	});

	describe("create", () => {
		it("creates a valid stress log", async () => {
			const input: CreateStressLogInput = {
				userId: "user-1",
				level: 7,
				triggers: ["deadline", "meeting"],
				context: "Preparing for quarterly review",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const stressLog = result.value;
			expect(stressLog.id).toBeDefined();
			expect(stressLog.userId).toBe("user-1");
			expect(stressLog.level).toBe(7);
			expect(stressLog.triggers).toEqual(["deadline", "meeting"]);
			expect(stressLog.context).toBe("Preparing for quarterly review");
			expect(stressLog.createdAt).toBeInstanceOf(Date);
		});

		it("creates stress log with minimal input", async () => {
			const input: CreateStressLogInput = {
				userId: "user-1",
				level: 5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const stressLog = result.value;
			expect(stressLog.triggers).toEqual([]);
			expect(stressLog.context).toBeNull();
		});

		it("rejects missing userId", async () => {
			const input: CreateStressLogInput = {
				userId: "",
				level: 5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User ID is required");
			}
		});

		it("rejects stress level below 1", async () => {
			const input: CreateStressLogInput = {
				userId: "user-1",
				level: 0,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Stress level must be between 1 and 10",
				);
			}
		});

		it("rejects stress level above 10", async () => {
			const input: CreateStressLogInput = {
				userId: "user-1",
				level: 11,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Stress level must be between 1 and 10",
				);
			}
		});

		it("rejects non-integer stress level", async () => {
			const input: CreateStressLogInput = {
				userId: "user-1",
				level: 5.5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Stress level must be between 1 and 10",
				);
			}
		});
	});

	describe("getById", () => {
		it("returns stress log if found", async () => {
			const createResult = await service.create({
				userId: "user-1",
				level: 7,
			});

			expect(createResult.ok).toBe(true);
			if (!createResult.ok) throw new Error("Expected success");
			const createdLog = createResult.value;

			const found = await service.getById(createdLog.id);

			expect(found.ok).toBe(true);
			if (found.ok && found.value) {
				expect(found.value.id).toBe(createdLog.id);
				expect(found.value.level).toBe(7);
			}
		});

		it("returns null if not found", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});

	describe("getByUserIdAndDateRange", () => {
		it("returns logs within date range", async () => {
			const now = new Date();
			const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
			const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

			await service.create({ userId: "user-1", level: 5 });
			await service.create({ userId: "user-1", level: 7 });
			await service.create({ userId: "user-2", level: 3 });

			const result = await service.getByUserIdAndDateRange(
				"user-1",
				yesterday,
				tomorrow,
			);

			expect(result.ok).toBe(true);
			if (result.ok) {
				expect(result.value).toHaveLength(2);
				expect(result.value?.every((l) => l.userId === "user-1")).toBe(true);
			}
		});

		it("returns empty array for user with no logs", async () => {
			const now = new Date();
			const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
			const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

			const result = await service.getByUserIdAndDateRange(
				"non-existent-user",
				yesterday,
				tomorrow,
			);

			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});

		it("excludes logs outside date range", async () => {
			const oldDate = new Date("2020-01-01");
			const recentDate = new Date();

			// Manually add old log to storage
			mockRepo.storage.set("old-log", {
				id: "old-log",
				userId: "user-1",
				level: 5,
				triggers: [],
				context: null,
				createdAt: oldDate,
			});

			await service.create({ userId: "user-1", level: 7 });

			const result = await service.getByUserIdAndDateRange(
				"user-1",
				new Date("2023-01-01"),
				recentDate,
			);

			expect(isOk(result)).toBe(true);
			if (isOk(result)) {
				const logs = result.value;
				if (logs.length === 0) throw new Error("Expected at least one log");
				expect(logs).toHaveLength(1);
				const firstLog = logs[0] as StressLog;
				expect(firstLog.level).toBe(7);
			}
		});
	});

	describe("getLatestByUserId", () => {
		it("returns latest stress log for user", async () => {
			// Insert directly into mock storage with known timestamps
			const log1: StressLog = {
				id: "log-1",
				userId: "user-1",
				level: 3,
				triggers: [],
				context: null,
				createdAt: new Date("2024-01-01T10:00:00Z"),
			};
			const log2: StressLog = {
				id: "log-2",
				userId: "user-1",
				level: 5,
				triggers: [],
				context: null,
				createdAt: new Date("2024-01-01T11:00:00Z"),
			};
			const log3: StressLog = {
				id: "log-3",
				userId: "user-1",
				level: 8,
				triggers: [],
				context: null,
				createdAt: new Date("2024-01-01T12:00:00Z"),
			};
			mockRepo.storage.set("log-1", log1);
			mockRepo.storage.set("log-2", log2);
			mockRepo.storage.set("log-3", log3);

			const result = await service.getLatestByUserId("user-1");

			expect(result.ok).toBe(true);
			if (result.ok && result.value) {
				expect(result.value.level).toBe(8);
			}
		});

		it("returns null for user with no logs", async () => {
			const result = await service.getLatestByUserId("non-existent-user");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});
});
