/**
 * Tauri API Functions - Low-level invoke wrappers
 * Re-exports types from tauri-types
 */

import { invoke } from "@tauri-apps/api/core";
import type {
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
	BurnoutRiskResponse,
	SidecarStatus,
	HealthCheckResult,
	SystemHealthResponse,
	AppInfoResponse,
} from "./tauri-types";

// ============================================
// Invoke helper
// ============================================

async function invokeCommand<T>(command: string, args?: Record<string, unknown>): Promise<T> {
	try {
		return await invoke<T>(command, args);
	} catch (error) {
		console.error(`[TauriAPI] ${command} failed:`, error);
		throw error;
	}
}

// ============================================
// Check-in API
// ============================================

export async function createCheckin(input: CreateCheckinInput): Promise<CheckinResponse> {
	return invokeCommand("create_checkin", { input });
}

export async function getCheckin(id: string): Promise<CheckinResponse | null> {
	return invokeCommand("get_checkin", { id });
}

export async function listCheckins(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<CheckinResponse[]> {
	return invokeCommand("list_checkins", { perfil_id, limit, offset });
}

export async function updateCheckin(id: string, input: UpdateCheckinInput): Promise<CheckinResponse> {
	return invokeCommand("update_checkin", { id, input });
}

export async function deleteCheckin(id: string): Promise<boolean> {
	return invokeCommand("delete_checkin", { id });
}

export async function getLatestCheckin(perfil_id: string): Promise<CheckinResponse | null> {
	return invokeCommand("get_latest_checkin", { perfil_id });
}

// ============================================
// User/Profile API
// ============================================

export async function createUser(input: CreateUserInput): Promise<UserResponse> {
	return invokeCommand("create_user", { input });
}

export async function getUser(id: string): Promise<UserResponse | null> {
	return invokeCommand("get_user", { id });
}

export async function getUserByEmail(email: string): Promise<UserResponse | null> {
	return invokeCommand("get_user_by_email", { email });
}

export async function updateProfile(id: string, input: UpdateProfileInput): Promise<UserResponse> {
	return invokeCommand("update_profile", { id, input });
}

export async function updatePreferences(id: string, input: UpdatePreferencesInput): Promise<UserPreferencesResponse> {
	return invokeCommand("update_preferences", { id, input });
}

export async function getPreferences(id: string): Promise<UserPreferencesResponse> {
	return invokeCommand("get_preferences", { id });
}

// ============================================
// Stress Log API
// ============================================

export async function createStressLog(input: CreateStressLogInput): Promise<StressLogResponse> {
	return invokeCommand("create_stress_log", { input });
}

export async function getStressLog(id: string): Promise<StressLogResponse | null> {
	return invokeCommand("get_stress_log", { id });
}

export async function listStressLogs(
	perfil_id: string,
	start_date?: string,
	end_date?: string,
	limit?: number,
	offset?: number,
): Promise<StressLogResponse[]> {
	return invokeCommand("list_stress_logs", { perfil_id, start_date, end_date, limit, offset });
}

export async function getLatestStressLog(perfil_id: string): Promise<StressLogResponse | null> {
	return invokeCommand("get_latest_stress_log", { perfil_id });
}

// ============================================
// Break Session API
// ============================================

export async function startBreak(input: StartBreakInput): Promise<BreakSessionResponse> {
	return invokeCommand("start_break", { input });
}

export async function completeBreak(id: string): Promise<BreakSessionResponse> {
	return invokeCommand("complete_break", { id });
}

export async function getActiveBreak(perfil_id: string): Promise<BreakSessionResponse | null> {
	return invokeCommand("get_active_break", { perfil_id });
}

export async function listBreaks(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<BreakSessionResponse[]> {
	return invokeCommand("list_breaks", { perfil_id, limit, offset });
}

export async function getBreak(id: string): Promise<BreakSessionResponse | null> {
	return invokeCommand("get_break", { id });
}

// ============================================
// Impostor Exercise API
// ============================================

export async function startExercise(input: StartExerciseInput): Promise<ImpostorExerciseResponse> {
	return invokeCommand("start_exercise", { input });
}

export async function completeExercise(id: string, input: CompleteExerciseInput): Promise<ImpostorExerciseResponse> {
	return invokeCommand("complete_exercise", { id, input });
}

export async function listExercises(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<ImpostorExerciseResponse[]> {
	return invokeCommand("list_exercises", { perfil_id, limit, offset });
}

export async function listIncompleteExercises(perfil_id: string): Promise<ImpostorExerciseResponse[]> {
	return invokeCommand("list_incomplete_exercises", { perfil_id });
}

export async function getExercise(id: string): Promise<ImpostorExerciseResponse | null> {
	return invokeCommand("get_exercise", { id });
}

// ============================================
// Reflection API
// ============================================

export async function createReflection(input: CreateReflectionInput): Promise<ReflectionResponse> {
	return invokeCommand("create_reflection", { input });
}

export async function listReflections(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<ReflectionResponse[]> {
	return invokeCommand("list_reflections", { perfil_id, limit, offset });
}

export async function listReflectionsByType(
	perfil_id: string,
	tipo: string,
	limit?: number,
	offset?: number,
): Promise<ReflectionResponse[]> {
	return invokeCommand("list_reflections_by_type", { perfil_id, tipo, limit, offset });
}

export async function getReflection(id: string): Promise<ReflectionResponse | null> {
	return invokeCommand("get_reflection", { id });
}

// ============================================
// Burnout API
// ============================================

export async function assessBurnoutRisk(perfil_id: string): Promise<BurnoutRiskResponse> {
	return invokeCommand("assess_burnout_risk", { perfil_id });
}

// ============================================
// Sidecar API
// ============================================

export async function startSidecars(): Promise<SidecarStatus[]> {
	return invokeCommand("start_sidecars");
}

export async function stopSidecars(): Promise<SidecarStatus[]> {
	return invokeCommand("stop_sidecars");
}

export async function getSidecarStatus(): Promise<SidecarStatus[]> {
	return invokeCommand("get_sidecar_status");
}

export async function restartSidecar(name: string): Promise<SidecarStatus> {
	return invokeCommand("restart_sidecar", { name });
}

// ============================================
// Database API
// ============================================

export async function runMigrations(): Promise<unknown> {
	return invokeCommand("run_migrations");
}

export async function getMigrationStatus(): Promise<unknown> {
	return invokeCommand("get_migration_status");
}

export async function backupDatabase(path: string): Promise<string> {
	return invokeCommand("backup_database", { path });
}

export async function restoreDatabase(path: string): Promise<string> {
	return invokeCommand("restore_database", { path });
}

// ============================================
// Health API
// ============================================

export async function getAppInfo(): Promise<AppInfoResponse> {
	return invokeCommand("get_app_info");
}

export async function getSystemHealth(): Promise<SystemHealthResponse> {
	return invokeCommand("get_system_health");
}

// ============================================
// Re-export types
// ============================================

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
} from "./tauri-types";
EOF
git add apps/desktop/src/lib/tauri-api.ts && git commit -m "feat(desktop): add tauri-api.ts (functions)

- Low-level invoke wrappers for all backend commands
- Re-exports types from tauri-types
- ~200 lines in 1 file

Refs: #desktop-infrastructure"
