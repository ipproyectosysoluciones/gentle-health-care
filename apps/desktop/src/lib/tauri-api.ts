/**
 * Tauri API Service Layer
 * Wraps @tauri-apps/api invoke calls with TypeScript types
 */

import { invoke } from "@tauri-apps/api/core";

// ============================================
// Types (mirroring backend command signatures)
// ============================================

// Common
export interface UuidString {
	value: string;
}

// Check-in
export interface CreateCheckinInput {
	perfil_id: string;
	estado_emocional: string;
	nivel_estres: number;
	nivel_energia: number;
	categorias_emocionales?: string[];
	comentario?: string;
}

export interface UpdateCheckinInput {
	estado_emocional?: string;
	nivel_estres?: number;
	nivel_energia?: number;
	categorias_emocionales?: string[];
	comentario?: string;
}

export interface CheckinResponse {
	id: string;
	perfil_id: string;
	estado_emocional: string;
	nivel_estres: number;
	nivel_energia: number;
	categorias_emocionales: string[];
	comentario: string | null;
	fecha_hora: string;
	fecha_creacion: string;
	fecha_actualizacion: string;
}

// User/Profile
export interface CreateUserInput {
	nombre_visual: string;
	email?: string;
	preferencias?: Partial<UserPreferencesInput>;
}

export interface UpdateProfileInput {
	nombre_visual?: string;
	email?: string;
}

export interface UpdatePreferencesInput {
	idioma?: string;
	zona_horaria?: string;
	horario_inicio_trabajo?: string;
	horario_fin_trabajo?: string;
	recordatorios_pausa?: boolean;
	intervalo_pausa_minutos?: number;
	seguimiento_estres?: boolean;
	apoyo_impostor?: boolean;
	prompts_reflexion?: boolean;
	monitoreo_burnout?: boolean;
	notificaciones?: boolean;
	tema?: string;
}

export interface UserPreferencesInput {
	idioma?: string;
	zona_horaria?: string;
	horario_inicio_trabajo?: string;
	horario_fin_trabajo?: string;
	recordatorios_pausa?: boolean;
	intervalo_pausa_minutos?: number;
	seguimiento_estres?: boolean;
	apoyo_impostor?: boolean;
	prompts_reflexion?: boolean;
	monitoreo_burnout?: boolean;
	notificaciones?: boolean;
	tema?: string;
}

export interface UserResponse {
	id: string;
	nombre_visual: string;
	email: string | null;
	fecha_creacion: string;
	fecha_actualizacion: string;
	preferencias: UserPreferencesResponse;
}

export interface UserPreferencesResponse {
	perfil_id: string;
	idioma: string;
	zona_horaria: string;
	horario_inicio_trabajo: string;
	horario_fin_trabajo: string;
	recordatorios_pausa: boolean;
	intervalo_pausa_minutos: number;
	seguimiento_estres: boolean;
	apoyo_impostor: boolean;
	prompts_reflexion: boolean;
	monitoreo_burnout: boolean;
	notificaciones: boolean;
	tema: string;
	fecha_actualizacion: string;
}

// Stress Log
export interface CreateStressLogInput {
	perfil_id: string;
	nivel: number;
	triggers?: string[];
	contexto?: string;
}

export interface StressLogResponse {
	id: string;
	perfil_id: string;
	nivel: number;
	triggers: string[];
	contexto: string | null;
	fecha_creacion: string;
}

// Break Session
export interface StartBreakInput {
	perfil_id: string;
	tipo: string;
	duracion_minutos: number;
}

export interface BreakSessionResponse {
	id: string;
	perfil_id: string;
	tipo: string;
	duracion_minutos: number;
	iniciado_en: string;
	completado_en: string | null;
	completado: boolean;
}

// Impostor Exercise
export interface StartExerciseInput {
	perfil_id: string;
	tipo: string;
}

export interface CompleteExerciseInput {
	respuesta: string;
}

export interface ImpostorExerciseResponse {
	id: string;
	perfil_id: string;
	tipo: string;
	prompt: string;
	respuesta: string | null;
	completado: boolean;
	creado_en: string;
	completado_en: string | null;
}

// Reflection
export interface CreateReflectionInput {
	perfil_id: string;
	tipo: string;
	contenido: string;
}

export interface ReflectionResponse {
	id: string;
	perfil_id: string;
	tipo: string;
	contenido: string;
	fecha_creacion: string;
}

// Burnout
export interface BurnoutIndicators {
	low_energy: boolean;
	high_stress: boolean;
	very_low_emotion: boolean;
	low_emotion: boolean;
	high_stress_sustained: boolean;
}

export interface BurnoutRiskResponse {
	risk_level: string;
	indicators: BurnoutIndicators;
	recommended_actions: string[];
	assessed_at: string;
}

// Sidecar
export interface HealthCheckResult {
	healthy: boolean;
	latency_ms?: number;
	details?: string;
}

export interface SidecarStatus {
	name: string;
	running: boolean;
	pid?: number;
	uptime_secs?: number;
	health_check?: HealthCheckResult;
	error?: string;
}

// Health
export interface ComponentHealth {
	status: string;
	message?: string;
	latency_ms?: number;
}

export interface SystemHealthResponse {
	app: ComponentHealth;
	database: ComponentHealth;
	sidecars: SidecarStatus[];
	overall: string;
}

// ============================================
// Psychology (engram-psychology sidecar, RPC contract #330)
// Parity with docs/02-architecture/PSYCHOLOGY-RPC-CONTRACT.md and the
// psychology_* Tauri commands in src-tauri/src/psychology.rs.
// ============================================

export interface PsychologySearchResponse {
	result: string;
	count: number;
}

export interface PsychologyUpsertRecord {
	id: string;
	text: string;
	kind: string;
}

export interface PsychologyUpsertResponse {
	tok: boolean;
	id: string;
}

export interface PsychologyGetExerciseResponse {
	result: string;
	count: number;
}

export interface PsychologyCompleteExerciseResponse {
	tok: boolean;
	id: string;
}

export interface PsychologyPatternsResponse {
	result: string;
}

export interface PsychologyCheckinInput {
	perfil_id: string;
	estado_emocional: string;
	nivel_estres: number;
	nivel_energia: number;
	categorias_emocionales?: string[];
	comentario?: string;
}

export interface PsychologyCheckinResponse {
	ok: boolean;
	id: string;
}

export interface AppInfoResponse {
	name: string;
	version: string;
	description: string;
	tauri_version: string;
	rust_version: string;
}

// ============================================
// API Functions
// ============================================

// Check-in
export async function createCheckin(
	input: CreateCheckinInput,
): Promise<CheckinResponse> {
	return invoke("create_checkin", { input });
}

export async function getCheckin(id: string): Promise<CheckinResponse | null> {
	return invoke("get_checkin", { id });
}

export async function listCheckins(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<CheckinResponse[]> {
	return invoke("list_checkins", { perfil_id, limit, offset });
}

export async function updateCheckin(
	id: string,
	input: UpdateCheckinInput,
): Promise<CheckinResponse> {
	return invoke("update_checkin", { id, input });
}

export async function deleteCheckin(id: string): Promise<boolean> {
	return invoke("delete_checkin", { id });
}

export async function getLatestCheckin(
	perfil_id: string,
): Promise<CheckinResponse | null> {
	return invoke("get_latest_checkin", { perfil_id });
}

// User/Profile
export async function createUser(
	input: CreateUserInput,
): Promise<UserResponse> {
	return invoke("create_user", { input });
}

export async function getUser(id: string): Promise<UserResponse | null> {
	return invoke("get_user", { id });
}

export async function getUserByEmail(
	email: string,
): Promise<UserResponse | null> {
	return invoke("get_user_by_email", { email });
}

export async function updateProfile(
	id: string,
	input: UpdateProfileInput,
): Promise<UserResponse> {
	return invoke("update_profile", { id, input });
}

export async function updatePreferences(
	id: string,
	input: UpdatePreferencesInput,
): Promise<UserPreferencesResponse> {
	return invoke("update_preferences", { id, input });
}

export async function getPreferences(
	id: string,
): Promise<UserPreferencesResponse> {
	return invoke("get_preferences", { id });
}

// Stress Log
export async function createStressLog(
	input: CreateStressLogInput,
): Promise<StressLogResponse> {
	return invoke("create_stress_log", { input });
}

export async function getStressLog(
	id: string,
): Promise<StressLogResponse | null> {
	return invoke("get_stress_log", { id });
}

export async function listStressLogs(
	perfil_id: string,
	start_date?: string,
	end_date?: string,
	limit?: number,
	offset?: number,
): Promise<StressLogResponse[]> {
	return invoke("list_stress_logs", {
		perfil_id,
		start_date,
		end_date,
		limit,
		offset,
	});
}

export async function getLatestStressLog(
	perfil_id: string,
): Promise<StressLogResponse | null> {
	return invoke("get_latest_stress_log", { perfil_id });
}

// Break Session
export async function startBreak(
	input: StartBreakInput,
): Promise<BreakSessionResponse> {
	return invoke("start_break", { input });
}

export async function completeBreak(id: string): Promise<BreakSessionResponse> {
	return invoke("complete_break", { id });
}

export async function getActiveBreak(
	perfil_id: string,
): Promise<BreakSessionResponse | null> {
	return invoke("get_active_break", { perfil_id });
}

export async function listBreaks(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<BreakSessionResponse[]> {
	return invoke("list_breaks", { perfil_id, limit, offset });
}

export async function getBreak(
	id: string,
): Promise<BreakSessionResponse | null> {
	return invoke("get_break", { id });
}

// Impostor Exercise
export async function startExercise(
	input: StartExerciseInput,
): Promise<ImpostorExerciseResponse> {
	return invoke("start_exercise", { input });
}

export async function completeExercise(
	id: string,
	input: CompleteExerciseInput,
): Promise<ImpostorExerciseResponse> {
	return invoke("complete_exercise", { id, input });
}

export async function listExercises(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<ImpostorExerciseResponse[]> {
	return invoke("list_exercises", { perfil_id, limit, offset });
}

export async function listIncompleteExercises(
	perfil_id: string,
): Promise<ImpostorExerciseResponse[]> {
	return invoke("list_incomplete_exercises", { perfil_id });
}

export async function getExercise(
	id: string,
): Promise<ImpostorExerciseResponse | null> {
	return invoke("get_exercise", { id });
}

// Reflection
export async function createReflection(
	input: CreateReflectionInput,
): Promise<ReflectionResponse> {
	return invoke("create_reflection", { input });
}

export async function listReflections(
	perfil_id: string,
	limit?: number,
	offset?: number,
): Promise<ReflectionResponse[]> {
	return invoke("list_reflections", { perfil_id, limit, offset });
}

export async function listReflectionsByType(
	perfil_id: string,
	tipo: string,
	limit?: number,
	offset?: number,
): Promise<ReflectionResponse[]> {
	return invoke("list_reflections_by_type", { perfil_id, tipo, limit, offset });
}

export async function getReflection(
	id: string,
): Promise<ReflectionResponse | null> {
	return invoke("get_reflection", { id });
}

// Burnout
export async function assessBurnoutRisk(
	perfil_id: string,
): Promise<BurnoutRiskResponse> {
	return invoke("assess_burnout_risk", { perfil_id });
}

// Psychology sidecar (engram-psychology :7438, RPC contract #330)
export async function psychologySearch(
	query: string,
	k?: number,
): Promise<PsychologySearchResponse> {
	return invoke("psychology_search", { query, k });
}

export async function psychologyUpsert(
	record: PsychologyUpsertRecord,
): Promise<PsychologyUpsertResponse> {
	return invoke("psychology_upsert", {
		id: record.id,
		text: record.text,
		kind: record.kind,
	});
}

export async function psychologyGetExercise(
	query: string,
	k?: number,
): Promise<PsychologyGetExerciseResponse> {
	return invoke("psychology_get_exercise", { query, k });
}

export async function psychologyComplete(
	id: string,
	response?: string,
): Promise<PsychologyCompleteExerciseResponse> {
	return invoke("psychology_complete", { id, response });
}

export async function psychologyPatterns(
	windowDays?: number,
): Promise<PsychologyPatternsResponse> {
	return invoke("psychology_patterns", { window_days: windowDays });
}

export async function psychologyCheckin(
	input: PsychologyCheckinInput,
): Promise<PsychologyCheckinResponse> {
	return invoke("psychology_checkin", { input });
}

// Sidecar
export async function startSidecars(): Promise<SidecarStatus[]> {
	return invoke("start_sidecars");
}

export async function stopSidecars(): Promise<SidecarStatus[]> {
	return invoke("stop_sidecars");
}

export async function getSidecarStatus(): Promise<SidecarStatus[]> {
	return invoke("get_sidecar_status");
}

export async function restartSidecar(name: string): Promise<SidecarStatus> {
	return invoke("restart_sidecar", { name });
}

// Database
export interface MigrationStatusResponse {
	total_applied: number;
	total_failed: number;
	pending_count: number;
	migrations: Array<{
		version: number;
		description: string;
		installed_on: string;
		success: boolean;
	}>;
	pending: string[];
}

export async function runMigrations(): Promise<MigrationStatusResponse> {
	return invoke("run_migrations");
}

export async function getMigrationStatus(): Promise<MigrationStatusResponse> {
	return invoke("get_migration_status");
}

export async function backupDatabase(path: string): Promise<string> {
	return invoke("backup_database", { path });
}

export async function restoreDatabase(path: string): Promise<string> {
	return invoke("restore_database", { path });
}

// Health
export async function getAppInfo(): Promise<AppInfoResponse> {
	return invoke("get_app_info");
}

export async function getSystemHealth(): Promise<SystemHealthResponse> {
	return invoke("get_system_health");
}
