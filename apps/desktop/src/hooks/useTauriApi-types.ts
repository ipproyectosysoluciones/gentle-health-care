/**
 * Type definitions for useTauriApi hooks
 */

import type {
	CheckinResponse,
	UserResponse,
	UserPreferencesResponse,
	StressLogResponse,
	BreakSessionResponse,
	ImpostorExerciseResponse,
	ReflectionResponse,
	BurnoutRiskResponse,
	SidecarStatus,
	SystemHealthResponse,
	AppInfoResponse,
} from "../lib/api-client";

// ============================================
// Generic hook types
// ============================================

export interface UseAsyncResult<T, Args extends unknown[]> {
	data: T | null;
	loading: boolean;
	error: Error | null;
	execute: (...args: Args) => Promise<T | null>;
}

export interface UseListResult<T> {
	items: T[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

// ============================================
// Domain-specific hook return types
// ============================================

export interface UseCheckinsReturn {
	items: CheckinResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseLatestCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseCreateCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateCheckinInput) => Promise<CheckinResponse | null>;
}

export interface UseUpdateCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdateCheckinInput) => Promise<CheckinResponse | null>;
}

export interface UseDeleteCheckinReturn {
	data: boolean | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string) => Promise<boolean | null>;
}

export interface UseUserReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateUserInput) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseGetUserReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseGetUserByEmailReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (email: string) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseUpdateProfileReturn {
	data: import("../lib/api-types").UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdateProfileInput) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseUpdatePreferencesReturn {
	data: import("../lib/api-types").UserPreferencesResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdatePreferencesInput) => Promise<import("../lib/api-types").UserPreferencesResponse | null>;
}

export interface UsePreferencesReturn {
	data: import("../lib/api-types").UserPreferencesResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseStressLogsReturn {
	items: import("../lib/api-types").StressLogResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseCreateStressLogReturn {
	data: import("../lib/api-types").StressLogResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateStressLogInput) => Promise<import("../lib/api-types").StressLogResponse | null>;
}

export interface UseLatestStressLogReturn {
	data: import("../lib/api-types").StressLogResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseBreaksReturn {
	items: import("../lib/api-types").BreakSessionResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseStartBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").StartBreakInput) => Promise<import("../lib/api-types").BreakSessionResponse | null>;
}

export interface UseCompleteBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string) => Promise<import("../lib/api-types").BreakSessionResponse | null>;
}

export interface UseActiveBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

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

export interface UseBurnoutRiskReturn {
	data: import("../lib/api-types").BurnoutRiskResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseSidecarsReturn {
	data: import("../lib/api-types").SidecarStatus[];
	loading: boolean;
	error: Error | null;
	fetch: () => Promise<void>;
	start: () => Promise<void>;
	stop: () => Promise<void>;
	restart: (name: string) => Promise<void>;
}

export interface UseMigrationsReturn {
	data: unknown | null;
	loading: boolean;
	error: Error | null;
	execute: () => Promise<unknown | null>;
}

export interface UseMigrationStatusReturn {
	data: unknown | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseSystemHealthReturn {
	data: import("../lib/api-types").SystemHealthResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseAppInfoReturn {
	data: import("../lib/api-types").AppInfoResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
