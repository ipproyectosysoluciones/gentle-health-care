import type { CheckIn } from "@ghc/domain";
import type { CheckInRepository } from "@ghc/repositories/check-in-repository";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { CheckInService } from "./check-in-service.js";
import type { CreateCheckInInput } from "./check-in-service.js";

// Mock repository
const createMockRepository = () => {
	const storage = new Map<string, CheckIn>();
	return {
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
	} as CheckInRepository;
};

describe("CheckInService", () => {
	let service: CheckInService;
	let mockRepo: ReturnType<typeof createMockRepository>;

	beforeEach(() => {
		mockRepo = createMockRepository();
		service = new CheckInService(mockRepo);
	});

	describe("create", () => {
		it("creates a valid check-in", async () => {
			const input: CreateCheckInInput = {
				userId: "user-1",
				emotionalState: "good",
				energyLevel: 7,
				stressLevel: 3,
				tags: ["work", "focused"],
				notes: "Feeling productive today",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const checkIn = result.value;
			expect(checkIn.id).toBeDefined();
			expect(checkIn.userId).toBe("user-1");
			expect(checkIn.emotionalState).toBe("good");
			expect(checkIn.energyLevel).toBe(7);
			expect(checkIn.stressLevel).toBe(3);
			expect(checkIn.tags).toEqual(["work", "focused"]);
			expect(checkIn.notes).toBe("Feeling productive today");
			expect(checkIn.createdAt).toBeInstanceOf(Date);
			expect(checkIn.updatedAt).toBeInstanceOf(Date);
		});

		it("rejects invalid emotional state", async () => {
			const input: CreateCheckInInput = {
				userId: "user-1",
				emotionalState: "invalid",
				energyLevel: 5,
				stressLevel: 5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Invalid emotional state");
			}
		});

		it("rejects energy level out of range", async () => {
			const input: CreateCheckInInput = {
				userId: "user-1",
				emotionalState: "neutral",
				energyLevel: 15,
				stressLevel: 5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Energy level must be between 1 and 10",
				);
			}
		});

		it("rejects stress level out of range", async () => {
			const input: CreateCheckInInput = {
				userId: "user-1",
				emotionalState: "neutral",
				energyLevel: 5,
				stressLevel: 0,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Stress level must be between 1 and 10",
				);
			}
		});

		it("rejects missing userId", async () => {
			const input: CreateCheckInInput = {
				userId: "",
				emotionalState: "good",
				energyLevel: 5,
				stressLevel: 5,
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User ID is required");
			}
		});
	});

	describe("getById", () => {
		it("returns check-in if found", async () => {
			const createResult = await service.create({
				userId: "user-1",
				emotionalState: "good",
				energyLevel: 7,
				stressLevel: 3,
			});

			expect(createResult.ok).toBe(true);
			if (!createResult.ok) throw new Error("Expected success");
			// biome-ignore lint/style/noNonNullAssertion: ok checked above with throw
			const createdCheckIn = createResult.value!;

			const found = await service.getById(createdCheckIn.id);

			expect(found.ok).toBe(true);
			if (found.ok && found.value) {
				expect(found.value.id).toBe(createdCheckIn.id);
			}
		});

		it("returns null if not found", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});

	describe("update", () => {
		it("updates a check-in", async () => {
			const createResult = await service.create({
				userId: "user-1",
				emotionalState: "neutral",
				energyLevel: 5,
				stressLevel: 5,
			});

			expect(createResult.ok).toBe(true);
			if (!createResult.ok) throw new Error("Expected success");
			// biome-ignore lint/style/noNonNullAssertion: ok checked above with throw
			const createdCheckIn = createResult.value!;

			const updateResult = await service.update(createdCheckIn.id, {
				emotionalState: "very_good",
				energyLevel: 9,
			});

			expect(updateResult.ok).toBe(true);
			if (!updateResult.ok) throw new Error("Expected success");
			// biome-ignore lint/style/noNonNullAssertion: ok checked above with throw
			const updatedCheckIn = updateResult.value!;
			expect(updatedCheckIn.emotionalState).toBe("very_good");
			expect(updatedCheckIn.energyLevel).toBe(9);
			expect(updatedCheckIn.stressLevel).toBe(5); // unchanged
			expect(updatedCheckIn.updatedAt).toBeInstanceOf(Date);
			expect(updatedCheckIn.updatedAt.getTime()).toBeGreaterThanOrEqual(
				createdCheckIn.createdAt.getTime(),
			);
		});

		it("returns error for non-existent check-in", async () => {
			const result = await service.update("non-existent", {
				emotionalState: "good",
			});
			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Check-in not found");
			}
		});
	});

	describe("delete", () => {
		it("deletes a check-in", async () => {
			const createResult = await service.create({
				userId: "user-1",
				emotionalState: "good",
				energyLevel: 7,
				stressLevel: 3,
			});

			expect(createResult.ok).toBe(true);
			if (!createResult.ok) throw new Error("Expected success");
			// biome-ignore lint/style/noNonNullAssertion: ok checked above with throw
			const createdCheckIn = createResult.value!;

			const deleteResult = await service.delete(createdCheckIn.id);
			expect(deleteResult.ok).toBe(true);

			const findResult = await service.getById(createdCheckIn.id);
			expect(findResult.ok).toBe(true);
			if (findResult.ok) expect(findResult.value).toBeNull();
		});
	});
	describe("getLatestByUserId", () => {
		it("returns latest check-in for user", async () => {
			const checkIn1Result = await service.create({
				userId: "user-1",
				emotionalState: "good",
				energyLevel: 7,
				stressLevel: 3,
			});
			expect(checkIn1Result.ok).toBe(true);
			if (!checkIn1Result.ok) throw new Error("Expected success");
			const checkIn1 = checkIn1Result.value;

			const checkIn2Result = await service.create({
				userId: "user-1",
				emotionalState: "low",
				energyLevel: 3,
				stressLevel: 8,
			});
			expect(checkIn2Result.ok).toBe(true);
			if (!checkIn2Result.ok) throw new Error("Expected success");
			const checkIn2 = checkIn2Result.value;

			const latestResult = await service.getLatestByUserId("user-1");
			expect(latestResult.ok).toBe(true);
			if (!latestResult.ok) throw new Error("Expected success");
			const latest = latestResult.value;

			// The mock sorts by createdAt; both creates may share the same
			// millisecond, so the expected latest is the max by createdAt.
			const expected =
				checkIn1.createdAt.getTime() >= checkIn2.createdAt.getTime()
					? checkIn1
					: checkIn2;
			expect(latest?.id).toBe(expected.id);
		});
		it("returns null for user with no check-ins", async () => {
			const result = await service.getLatestByUserId("user-nonexistent");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});
});
