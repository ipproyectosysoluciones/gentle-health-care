import type { ImpostorExercise } from "@ghc/domain";
import type { ImpostorExerciseType } from "@ghc/domain";
import type { ImpostorExerciseRepository } from "@ghc/repositories/impostor-exercise-repository";
import type { Result } from "@ghc/types";
import { isOk } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { ImpostorExerciseService } from "./impostor-exercise-service.js";
import type { StartImpostorExerciseInput } from "./impostor-exercise-service.js";

const VALID_EXERCISE_TYPES: ImpostorExerciseType[] = [
	"reframing",
	"evidence_log",
	"strengths_inventory",
	"growth_mindset",
];

const createMockRepository = () => {
	const storage = new Map<string, ImpostorExercise>();
	return {
		storage,
		save: async (exercise: ImpostorExercise): Promise<Result<void, Error>> => {
			storage.set(exercise.id, exercise);
			return { ok: true, value: undefined };
		},
		findById: async (
			id: string,
		): Promise<Result<ImpostorExercise | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByUserId: async (
			userId: string,
		): Promise<Result<ImpostorExercise[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(e) => e.userId === userId,
			);
			return { ok: true, value: results };
		},
		findIncompleteByUserId: async (
			userId: string,
		): Promise<Result<ImpostorExercise[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(e) => e.userId === userId && !e.completed,
			);
			return { ok: true, value: results };
		},
		update: async (
			exercise: ImpostorExercise,
		): Promise<Result<void, Error>> => {
			storage.set(exercise.id, exercise);
			return { ok: true, value: undefined };
		},
	} as ImpostorExerciseRepository;
};

describe("ImpostorExerciseService", () => {
	let service: ImpostorExerciseService;
	let mockRepo: ReturnType<typeof createMockRepository>;

	beforeEach(() => {
		mockRepo = createMockRepository();
		service = new ImpostorExerciseService(mockRepo);
	});

	describe("start", () => {
		for (const type of VALID_EXERCISE_TYPES) {
			it(`starts a valid ${type} exercise`, async () => {
				const input: StartImpostorExerciseInput = {
					userId: "user-1",
					exerciseType: type,
				};

				const result = await service.start(input);

				expect(result.ok).toBe(true);
				if (!result.ok) throw new Error("Expected success");
				const exercise = result.value;
				expect(exercise.id).toBeDefined();
				expect(exercise.userId).toBe("user-1");
				expect(exercise.exerciseType).toBe(type);
				expect(exercise.prompt).toBeDefined();
				expect(exercise.prompt.length).toBeGreaterThan(0);
				expect(exercise.response).toBeNull();
				expect(exercise.completed).toBe(false);
				expect(exercise.createdAt).toBeInstanceOf(Date);
				expect(exercise.completedAt).toBeNull();
			});
		}

		it("rejects missing userId", async () => {
			const input: StartImpostorExerciseInput = {
				userId: "",
				exerciseType: "reframing",
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User ID is required");
			}
		});

		it("rejects invalid exercise type", async () => {
			const input: StartImpostorExerciseInput = {
				userId: "user-1",
				exerciseType: "invalid" as ImpostorExerciseType,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Invalid exercise type");
			}
		});

		it("rejects when incomplete exercise of same type exists", async () => {
			const input: StartImpostorExerciseInput = {
				userId: "user-1",
				exerciseType: "reframing",
			};

			const first = await service.start(input);
			expect(first.ok).toBe(true);

			const second = await service.start(input);

			expect(second.ok).toBe(false);
			if (!second.ok) {
				expect(second.error.message).toBe(
					"An incomplete exercise of this type already exists",
				);
			}
		});

		it("allows same type after previous completed", async () => {
			const input: StartImpostorExerciseInput = {
				userId: "user-1",
				exerciseType: "reframing",
			};

			const first = await service.start(input);
			if (!first.ok) throw new Error("Expected success");

			await service.complete(first.value.id, "My response");

			const second = await service.start(input);
			if (!second.ok) throw new Error("Expected success");
		});

		it("allows different type while one incomplete", async () => {
			const first = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});
			if (!first.ok) throw new Error("Expected success");

			const second = await service.start({
				userId: "user-1",
				exerciseType: "evidence_log",
			});
			if (!second.ok) throw new Error("Expected success");
		});
	});

	describe("complete", () => {
		it("completes an exercise with response", async () => {
			const startResult = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const exercise = startResult.value;

			const completeResult = await service.complete(
				exercise.id,
				"I overcame this challenge by...",
			);

			expect(completeResult.ok).toBe(true);
			if (!completeResult.ok) throw new Error("Expected success");
			const completed = completeResult.value;
			expect(completed.id).toBe(exercise.id);
			expect(completed.response).toBe("I overcame this challenge by...");
			expect(completed.completed).toBe(true);
			expect(completed.completedAt).toBeInstanceOf(Date);
			expect(completed.completedAt?.getTime()).toBeGreaterThanOrEqual(
				exercise.createdAt.getTime(),
			);
		});

		it("returns error for non-existent exercise", async () => {
			const result = await service.complete("non-existent-id", "response");

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Exercise not found");
			}
		});

		it("returns error for already completed exercise", async () => {
			const startResult = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const exercise = startResult.value;

			await service.complete(exercise.id, "First response");

			const secondComplete = await service.complete(
				exercise.id,
				"Second response",
			);
			expect(secondComplete.ok).toBe(false);
			if (!secondComplete.ok) {
				expect(secondComplete.error.message).toBe("Exercise already completed");
			}
		});

		it("accepts empty string response", async () => {
			const startResult = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");

			const completeResult = await service.complete(startResult.value.id, "");
			expect(completeResult.ok).toBe(true);
			if (completeResult.ok) {
				expect(completeResult.value.response).toBe("");
			}
		});
	});

	describe("getByUserId", () => {
		it("returns all exercises for user", async () => {
			await service.start({ userId: "user-1", exerciseType: "reframing" });
			await service.start({ userId: "user-1", exerciseType: "evidence_log" });
			await service.start({
				userId: "user-2",
				exerciseType: "strengths_inventory",
			});

			const result = await service.getByUserId("user-1");

			expect(result.ok).toBe(true);
			if (result.ok) {
				expect(result.value).toHaveLength(2);
				expect(result.value?.every((e) => e.userId === "user-1")).toBe(true);
			}
		});

		it("returns empty array for user with no exercises", async () => {
			const result = await service.getByUserId("non-existent-user");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});
	});

	describe("getIncompleteByUserId", () => {
		it("returns only incomplete exercises", async () => {
			const ex1 = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});
			const ex2 = await service.start({
				userId: "user-1",
				exerciseType: "evidence_log",
			});

			if (!isOk(ex1)) throw new Error("Expected success");
			if (!isOk(ex2)) throw new Error("Expected success");
			const ex2Value = ex2.value;

			await service.complete(ex1.value.id, "Completed response");

			const result = await service.getIncompleteByUserId("user-1");

			expect(isOk(result)).toBe(true);
			if (isOk(result)) {
				const exercises = result.value;
				if (exercises.length === 0)
					throw new Error("Expected at least one exercise");
				expect(exercises).toHaveLength(1);
				const firstExercise = exercises[0] as ImpostorExercise;
				expect(firstExercise.id).toBe(ex2Value.id);
				expect(firstExercise.completed).toBe(false);
			}
		});

		it("returns empty when all completed", async () => {
			const ex1 = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});
			if (!isOk(ex1)) throw new Error("Expected success");
			await service.complete(ex1.value.id, "Done");

			const result = await service.getIncompleteByUserId("user-1");
			if (!isOk(result)) throw new Error("Expected success");
			expect(result.value).toEqual([]);
		});

		it("returns empty for user with no exercises", async () => {
			const result = await service.getIncompleteByUserId("non-existent-user");
			if (!isOk(result)) throw new Error("Expected success");
			expect(result.value).toEqual([]);
		});
	});

	describe("getById", () => {
		it("returns exercise if found", async () => {
			const startResult = await service.start({
				userId: "user-1",
				exerciseType: "reframing",
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const exercise = startResult.value;

			const found = await service.getById(exercise.id);

			expect(found.ok).toBe(true);
			if (found.ok && found.value) {
				expect(found.value.id).toBe(exercise.id);
				expect(found.value.exerciseType).toBe("reframing");
			}
		});

		it("returns null if not found", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});
});
