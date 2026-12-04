import { describe, expect, it } from "vitest";
import {
	type BreakSessionId,
	type CheckInId,
	type ExerciseId,
	IdFactory,
	type ImpostorExerciseId,
	type ReflectionId,
	type SessionId,
	type StressId,
	type UserId,
	createId,
	generateId,
} from "./ids.js";

describe("Branded IDs", () => {
	describe("IdFactory", () => {
		it("creates UserId", () => {
			const id = IdFactory.userId("user-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("user-123");
		});

		it("creates CheckInId", () => {
			const id = IdFactory.checkInId("checkin-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("checkin-123");
		});

		it("creates StressId", () => {
			const id = IdFactory.stressId("stress-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("stress-123");
		});

		it("creates SessionId", () => {
			const id = IdFactory.sessionId("session-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("session-123");
		});

		it("creates ExerciseId", () => {
			const id = IdFactory.exerciseId("exercise-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("exercise-123");
		});

		it("creates ReflectionId", () => {
			const id = IdFactory.reflectionId("reflection-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("reflection-123");
		});

		it("creates BreakSessionId", () => {
			const id = IdFactory.breakSessionId("break-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("break-123");
		});

		it("creates ImpostorExerciseId", () => {
			const id = IdFactory.impostorExerciseId("impostor-123");
			expect(typeof id).toBe("string");
			expect(id).toBe("impostor-123");
		});
	});

	describe("generateId", () => {
		it("generates a valid UUID v4", () => {
			const id = generateId();
			expect(id).toMatch(
				/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
			);
		});

		it("generates unique IDs", () => {
			const ids = new Set();
			for (let i = 0; i < 100; i++) {
				ids.add(generateId());
			}
			expect(ids.size).toBe(100);
		});
	});

	describe("createId", () => {
		it("creates a branded ID with specific brand", () => {
			const id = createId<UserId>();
			expect(typeof id).toBe("string");
			expect(id.length).toBeGreaterThan(0);
		});
	});

	describe("Brand preservation", () => {
		it("preserves brand through function calls", () => {
			function processUserId(id: UserId): UserId {
				return id;
			}

			const id = "user-123" as UserId;
			const result = processUserId(id);
			expect(result).toBe("user-123");
		});
	});
});
