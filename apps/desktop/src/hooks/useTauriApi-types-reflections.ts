/**
 * Type definitions for useTauriApi reflections hooks
 */

import type { ReflectionResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseReflectionsReturn {
	items: import("../lib/api-types").ReflectionResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseCreateReflectionReturn {
	data: import("../lib/api-types").ReflectionResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateReflectionInput) => Promise<import("../lib/api-types").ReflectionResponse | null>;
}

export interface UseReflectionsByTypeReturn {
	data: import("../lib/api-types").ReflectionResponse[];
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
