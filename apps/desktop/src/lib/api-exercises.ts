/**
 * API Exercises - Impostor Exercise management
 */

import { invokeCommand, invokeWithInput, invokeWithIdAndInput, invokePaginated } from "./api-client-base";
import type {
	StartExerciseInput,
	CompleteExerciseInput,
	ImpostorExerciseResponse,
} from "./api-types";

export async function startExercise(input: StartExerciseInput) {
	return invokeWithInput<ImpostorExerciseResponse>("start_exercise", input);
}

export async function completeExercise(id: string, input: CompleteExerciseInput) {
	return invokeWithIdAndInput<ImpostorExerciseResponse>("complete_exercise", id, input);
}

export async function listExercises(perfil_id: string, limit?: number, offset?: number) {
	return invokePaginated<ImpostorExerciseResponse[]>("list_exercises", perfil_id, limit, offset);
}

export async function listIncompleteExercises(perfil_id: string) {
	return invokeCommand<ImpostorExerciseResponse[]>("list_incomplete_exercises", { perfil_id });
}

export async function getExercise(id: string) {
	return invokeCommand<ImpostorExerciseResponse | null>("get_exercise", { id });
}
EOF
git add apps/desktop/src/lib/api-exercises.ts && git commit -m "feat(desktop): add api-exercises.ts

- Impostor Exercise API: startExercise, completeExercise, listExercises, listIncompleteExercises, getExercise

~40 lines in 1 file

Refs: #desktop-infrastructure"
