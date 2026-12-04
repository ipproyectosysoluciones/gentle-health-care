import type { ImpostorExercise } from "@ghc/domain";
import type { ImpostorExerciseType } from "@ghc/domain";
import type { ImpostorExerciseRepository } from "@ghc/repositories/impostor-exercise-repository";
import type { ExerciseId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

const EXERCISE_PROMPTS: Record<ImpostorExerciseType, string> = {
	reframing:
		"Identify a recent situation where you felt like an impostor. Write down the thought, then reframe it with evidence of your actual competence.",
	evidence_log:
		"List 5 specific accomplishments or positive feedback you've received recently. Be specific about the impact.",
	strengths_inventory:
		"List your top 5 professional strengths. For each, write a specific example of when you used it successfully.",
	growth_mindset:
		"Describe a recent challenge or failure. What did you learn? How did it help you grow?",
};

export interface StartImpostorExerciseInput {
	userId: string; // UserId
	exerciseType: ImpostorExerciseType;
}

export class ImpostorExerciseService {
	constructor(private readonly repository: ImpostorExerciseRepository) {}

	async start(
		input: StartImpostorExerciseInput,
	): Promise<Result<ImpostorExercise, Error>> {
		if (!input.userId)
			return { ok: false, error: new Error("User ID is required") };
		if (!Object.keys(EXERCISE_PROMPTS).includes(input.exerciseType)) {
			return { ok: false, error: new Error("Invalid exercise type") };
		}

		// Check for incomplete exercise of same type
		const incompleteResult = await this.repository.findIncompleteByUserId(
			input.userId,
		);
		if (incompleteResult.ok) {
			const sameTypeIncomplete = incompleteResult.value.find(
				(e) => e.exerciseType === input.exerciseType && !e.completed,
			);
			if (sameTypeIncomplete) {
				return {
					ok: false,
					error: new Error(
						"An incomplete exercise of this type already exists",
					),
				};
			}
		}

		const now = new Date();
		const exercise: ImpostorExercise = {
			id: crypto.randomUUID() as ExerciseId,
			userId: input.userId,
			exerciseType: input.exerciseType,
			prompt: EXERCISE_PROMPTS[input.exerciseType] || "",
			response: null,
			completed: false,
			createdAt: new Date(),
			completedAt: null,
		};

		const saveResult = await this.repository.save(exercise);
		if (!saveResult.ok) return { ok: false, error: saveResult.error };

		return { ok: true, value: exercise };
	}

	async complete(
		exerciseId: string,
		response: string,
	): Promise<Result<ImpostorExercise, Error>> {
		const findResult = await this.repository.findById(exerciseId);
		if (!findResult.ok) return { ok: false, error: findResult.error };
		if (!findResult.value)
			return { ok: false, error: new Error("Exercise not found") };

		const exercise = findResult.value;
		if (exercise.completed) {
			return { ok: false, error: new Error("Exercise already completed") };
		}

		const now = new Date();
		const updatedExercise: ImpostorExercise = {
			...exercise,
			response,
			completed: true,
			completedAt: now,
		};

		const updateResult = await this.repository.update(updatedExercise);
		if (!updateResult.ok) return { ok: false, error: updateResult.error };

		return { ok: true, value: updatedExercise };
	}

	async getByUserId(userId: string) {
		return this.repository.findByUserId(userId);
	}

	async getIncompleteByUserId(userId: string) {
		return this.repository.findIncompleteByUserId(userId);
	}

	async getById(id: string) {
		return this.repository.findById(id);
	}
}
