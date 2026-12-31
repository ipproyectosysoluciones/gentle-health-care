import { describe, expect, it } from "vitest";
import {
	BREAK_TYPES,
	BURNOUT_RISK_LEVELS,
	BreakType,
	BurnoutRiskLevel,
	EMOTIONAL_STATES,
	ENERGY_LEVELS,
	EmotionalState,
	EnergyLevel,
	IMPOSTOR_EXERCISE_TYPES,
	ImpostorExerciseType,
	REFLECTION_TYPES,
	ReflectionType,
	STRESS_LEVELS,
	StressLevel,
	isValidBreakType,
	isValidBurnoutRiskLevel,
	isValidEmotionalState,
	isValidEnergyLevel,
	isValidImpostorExerciseType,
	isValidReflectionType,
	isValidStressLevel,
} from "../domain/value-objects.js";

describe("Domain Value Objects", () => {
	describe("EmotionalState", () => {
		it("should accept valid emotional states", () => {
			const validStates = ["very_low", "low", "neutral", "good", "very_good"];
			for (const state of validStates) {
				expect(isValidEmotionalState(state)).toBe(true);
			}
		});

		it("should reject invalid emotional states", () => {
			expect(isValidEmotionalState("invalid")).toBe(false);
			expect(isValidEmotionalState("happy")).toBe(false);
			expect(isValidEmotionalState("")).toBe(false);
		});

		it("should have all valid states in EMOTIONAL_STATES constant", () => {
			expect(EMOTIONAL_STATES).toEqual([
				"very_low",
				"low",
				"neutral",
				"good",
				"very_good",
			]);
		});
	});

	describe("EnergyLevel", () => {
		it("should accept valid energy levels (1-10)", () => {
			for (const level of ENERGY_LEVELS) {
				expect(isValidEnergyLevel(level)).toBe(true);
			}
		});

		it("should reject invalid energy levels", () => {
			expect(isValidEnergyLevel(0)).toBe(false);
			expect(isValidEnergyLevel(11)).toBe(false);
			expect(isValidEnergyLevel(-1)).toBe(false);
		});

		it("should have all valid levels in ENERGY_LEVELS constant", () => {
			expect(ENERGY_LEVELS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
		});
	});

	describe("StressLevel", () => {
		it("should accept valid stress levels (1-10)", () => {
			for (const level of STRESS_LEVELS) {
				expect(isValidStressLevel(level)).toBe(true);
			}
		});

		it("should reject invalid stress levels", () => {
			expect(isValidStressLevel(0)).toBe(false);
			expect(isValidStressLevel(11)).toBe(false);
			expect(isValidStressLevel(-1)).toBe(false);
		});

		it("should have all valid levels in STRESS_LEVELS constant", () => {
			expect(STRESS_LEVELS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
		});
	});

	describe("BreakType", () => {
		it("should accept valid break types", () => {
			const validTypes = ["micro", "short", "long", "custom"];
			for (const type of validTypes) {
				expect(isValidBreakType(type)).toBe(true);
			}
		});

		it("should reject invalid break types", () => {
			expect(isValidBreakType("invalid")).toBe(false);
			expect(isValidBreakType("")).toBe(false);
		});

		it("should have all valid types in BREAK_TYPES constant", () => {
			expect(BREAK_TYPES).toEqual(["micro", "short", "long", "custom"]);
		});
	});

	describe("ImpostorExerciseType", () => {
		it("should accept valid impostor exercise types", () => {
			for (const type of IMPOSTOR_EXERCISE_TYPES) {
				expect(isValidImpostorExerciseType(type)).toBe(true);
			}
		});

		it("should reject invalid types", () => {
			expect(isValidImpostorExerciseType("invalid")).toBe(false);
			expect(isValidImpostorExerciseType("")).toBe(false);
		});

		it("should have all valid types in IMPOSTOR_EXERCISE_TYPES constant", () => {
			expect(IMPOSTOR_EXERCISE_TYPES).toEqual([
				"reframing",
				"evidence_log",
				"strengths_inventory",
				"growth_mindset",
			]);
		});
	});

	describe("ReflectionType", () => {
		it("should accept valid reflection types", () => {
			for (const type of REFLECTION_TYPES) {
				expect(isValidReflectionType(type)).toBe(true);
			}
		});

		it("should reject invalid types", () => {
			expect(isValidReflectionType("invalid")).toBe(false);
			expect(isValidReflectionType("")).toBe(false);
		});

		it("should have all valid types in REFLECTION_TYPES constant", () => {
			expect(REFLECTION_TYPES).toEqual([
				"gratitude",
				"achievement",
				"challenge",
				"learning",
				"free_form",
			]);
		});
	});

	describe("BurnoutRiskLevel", () => {
		it("should accept valid burnout risk levels", () => {
			for (const level of BURNOUT_RISK_LEVELS) {
				expect(isValidBurnoutRiskLevel(level)).toBe(true);
			}
		});

		it("should reject invalid levels", () => {
			expect(isValidBurnoutRiskLevel("invalid")).toBe(false);
			expect(isValidBurnoutRiskLevel("")).toBe(false);
		});

		it("should have all valid levels in BURNOUT_RISK_LEVELS constant", () => {
			expect(BURNOUT_RISK_LEVELS).toEqual([
				"low",
				"moderate",
				"high",
				"critical",
			]);
		});
	});
});
