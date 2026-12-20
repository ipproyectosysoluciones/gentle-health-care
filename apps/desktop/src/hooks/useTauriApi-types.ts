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
