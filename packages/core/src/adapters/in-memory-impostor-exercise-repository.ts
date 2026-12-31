import type { ImpostorExercise } from "@ghc/domain";
import type { ImpostorExerciseRepository } from "@ghc/repositories/impostor-exercise-repository";
import type { ExerciseId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { ok } from "@ghc/types";

export class InMemoryImpostorExerciseRepository {
	private exercises = new Map<string, ImpostorExercise>();
	private userIndex = new Map<string, Set<string>>();

	async save(exercise: ImpostorExercise): Promise<Result<void, Error>> {
		this.exercises.set(exercise.id, exercise);
		if (!this.userIndex.has(exercise.userId)) {
			this.userIndex.set(exercise.userId, new Set());
		}
		this.userIndex.get(exercise.userId)?.add(exercise.id);
		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<ImpostorExercise | null, Error>> {
		return { ok: true, value: this.exercises.get(id) ?? null };
	}

	async findByUserId(
		userId: string,
	): Promise<Result<ImpostorExercise[], Error>> {
		const userExIds = this.userIndex.get(userId);
		if (!userExIds) return { ok: true, value: [] };
		const results: ImpostorExercise[] = [];
		for (const id of userExIds) {
			const ex = this.exercises.get(id);
			if (ex) results.push(ex);
		}
		return { ok: true, value: results };
	}

	async findIncompleteByUserId(
		userId: string,
	): Promise<Result<ImpostorExercise[], Error>> {
		const userExIds = this.userIndex.get(userId);
		if (!userExIds) return { ok: true, value: [] };
		const results: ImpostorExercise[] = [];
		for (const id of userExIds) {
			const ex = this.exercises.get(id);
			if (ex && !ex.completed) results.push(ex);
		}
		return { ok: true, value: results };
	}

	async update(exercise: ImpostorExercise): Promise<Result<void, Error>> {
		if (!this.exercises.has(exercise.id)) {
			return { ok: false, error: new Error("Exercise not found") };
		}
		this.exercises.set(exercise.id, exercise);
		return { ok: true, value: undefined };
	}
}

export const impostorExerciseRepository =
	new InMemoryImpostorExerciseRepository();
