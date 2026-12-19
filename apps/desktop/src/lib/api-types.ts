/**
 * API Types - All TypeScript interfaces for Tauri backend
 * Generated from backend command signatures
 */

import { invoke } from "@tauri-apps/api/core";

// ============================================
// Common Types
// ============================================

export interface UuidString {
	value: string;
}

// ============================================
// Check-in Types
// ============================================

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

// ============================================
// User/Profile Types
// ============================================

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

// ============================================
// Stress Log Types
// ============================================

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

// ============================================
// Break Session Types
// ============================================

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

// ============================================
// Impostor Exercise Types
// ============================================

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

// ============================================
// Reflection Types
// ============================================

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

// ============================================
// Burnout Types
// ============================================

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

// ============================================
// Sidecar Types
// ============================================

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

// ============================================
// Health Types
// ============================================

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

export interface AppInfoResponse {
	name: string;
	version: string;
	description: string;
	tauri_version: string;
	rust_version: string;
}

// ============================================
// Re-export all types for convenience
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
};
