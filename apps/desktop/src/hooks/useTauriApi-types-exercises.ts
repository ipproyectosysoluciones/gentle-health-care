/**
 * Type definitions for useTauriApi exercises hooks
 */

import type { ImpostorExerciseResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseExercisesReturn {
	items: import("../lib/api-types").ImpostorExerciseResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseStartExerciseReturn {
	data: import("../lib/api-types").ImpostorExerciseResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").StartExerciseInput) => Promise<import("../lib/api-types").ImpostorExerciseResponse | null>;
}

export interface UseCompleteExerciseReturn {
	data: import("../lib/api-types").ImpostorExerciseResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").CompleteExerciseInput) => Promise<import("../lib/api-types").ImpostorExerciseResponse | null>;
}

export interface UseIncompleteExercisesReturn {
	data: import("../lib/api-types").ImpostorExerciseResponse[];
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
