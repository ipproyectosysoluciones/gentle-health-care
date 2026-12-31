import { describe, expect, it } from "vitest";
import { isBranded } from "./branded.js";
import type {
	BreakSessionId,
	CheckInId,
	ExerciseId,
	ImpostorExerciseId,
	ReflectionId,
	SessionId,
	StressId,
	UserId,
} from "./index.js";

describe("Branded Types", () => {
	describe("Branded ID types", () => {
		it("creates a branded UserId", () => {
			const id = "user-123";
			const userId = id as UserId;
			expect(userId).toBe(id);
		});

		it("creates a branded CheckInId", () => {
			const id = "checkin-456";
			const checkInId = id as CheckInId;
			expect(checkInId).toBe(id);
		});

		it("creates branded IDs for all types", () => {
			expect("stress-1" as StressId).toBe("stress-1");
			expect("session-1" as SessionId).toBe("session-1");
			expect("exercise-1" as ExerciseId).toBe("exercise-1");
			expect("reflection-1" as ReflectionId).toBe("reflection-1");
			expect("break-1" as BreakSessionId).toBe("break-1");
			expect("impostor-1" as ImpostorExerciseId).toBe("impostor-1");
		});
	});

	describe("isBranded", () => {
		it("returns true for correctly branded values (non-empty strings)", () => {
			const userId = "user-123" as UserId;
			expect(isBranded(userId, "UserId")).toBe(true);
		});

		it("returns true for any non-empty string (branding is compile-time only)", () => {
			// At runtime, branded types are just strings
			expect(isBranded("plain-string", "UserId")).toBe(true);
		});

		it("returns false for empty strings", () => {
			expect(isBranded("", "UserId")).toBe(false);
		});

		it("returns false for null", () => {
			expect(isBranded(null, "UserId")).toBe(false);
		});

		it("returns false for undefined", () => {
			expect(isBranded(undefined, "UserId")).toBe(false);
		});

		it("returns false for non-objects", () => {
			expect(isBranded(123, "UserId")).toBe(false);
		});
	});

	describe("brand preservation", () => {
		it("preserves brand through function calls", () => {
			function processUserId(id: string): string {
				return id;
			}

			const id = "user-123" as UserId;
			const result = processUserId(id);
			expect(result).toBe(id);
		});
	});
});
