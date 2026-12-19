/**
 * API Client Base - Core invoke wrapper and utilities
 * Provides the base invoke function for all API clients
 */

import { invoke } from "@tauri-apps/api/core";

/**
 * Base invoke wrapper with error handling
 */
export async function invokeCommand<T>(command: string, args?: Record<string, unknown>): Promise<T> {
	try {
		return await invoke<T>(command, args);
	} catch (error) {
		console.error(`[API] ${command} failed:`, error);
		throw error;
	}
}

/**
 * Invoke without arguments
 */
export async function invokeSimple<T>(command: string): Promise<T> {
	return invokeCommand<T>(command, undefined);
}

/**
 * Invoke with single argument object
 */
export async function invokeWithInput<T, I>(command: string, input: I): Promise<T> {
	return invokeCommand<T>(command, { input });
}

/**
 * Invoke with id and input
 */
export async function invokeWithIdAndInput<T, I>(command: string, id: string, input: I): Promise<T> {
	return invokeCommand<T>(command, { id, input });
}

/**
 * Invoke with perfil_id and optional params
 */
export async function invokeWithPerfilId<T>(
	command: string,
	perfil_id: string,
	extra?: Record<string, unknown>
): Promise<T> {
	return invokeCommand<T>(command, { perfil_id, ...extra });
}

/**
 * Invoke with pagination
 */
export async function invokePaginated<T>(
	command: string,
	perfil_id: string,
	limit?: number,
	offset?: number
): Promise<T> {
	return invokeCommand<T>(command, { perfil_id, limit, offset });
}

/**
 * Invoke with date range
 */
export async function invokeWithDateRange<T>(
	command: string,
	perfil_id: string,
	start_date?: string,
	end_date?: string,
	limit?: number,
	offset?: number
): Promise<T> {
	return invokeCommand<T>(command, { perfil_id, start_date, end_date, limit, offset });
}

// Re-export types
export type {
	CreateCheckinInput,
	UpdateCheckinInput,
	CheckinResponse,
	CreateUserInput,
	UpdateProfileInput,
	UpdatePreferencesInput,
	UserPreferencesInput,
	UserResponse,
	UserPreferencesResponse,
	CreateStressLogInput,
	StressLogResponse,
	StartBreakInput,
	BreakSessionResponse,
	StartExerciseInput,
	CompleteExerciseInput,
	ImpostorExerciseResponse,
	CreateReflectionInput,
	ReflectionResponse,
	BurnoutIndicators,
	BurnoutRiskResponse,
	SidecarStatus,
	HealthCheckResult,
	SystemHealthResponse,
	AppInfoResponse,
} from "./api-types";
