import type {
	BreakSessionId,
	CheckInId,
	ExerciseId,
	ImpostorExerciseId,
	ReflectionId,
	SessionId,
	StressId,
	UserId,
} from "../types/ids.js";

/**
 * User Preferences - Configuración personalizable del usuario
 */
export interface UserPreferences {
	language: "es" | "en";
	timezone: string;
	workHoursStart: string; // HH:mm
	workHoursEnd: string; // HH:mm
	breakRemindersEnabled: boolean;
	breakIntervalMinutes: number;
	stressTrackingEnabled: boolean;
	impostorSupportEnabled: boolean;
	reflectionPromptsEnabled: boolean;
	burnoutMonitoringEnabled: boolean;
	notificationsEnabled: boolean;
	theme: "light" | "dark" | "system";
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
	language: "es",
	timezone: "UTC",
	workHoursStart: "09:00",
	workHoursEnd: "18:00",
	breakRemindersEnabled: true,
	breakIntervalMinutes: 90,
	stressTrackingEnabled: true,
	impostorSupportEnabled: true,
	reflectionPromptsEnabled: true,
	burnoutMonitoringEnabled: true,
	notificationsEnabled: true,
	theme: "system",
};

/**
 * User Profile - Perfil completo del usuario
 */
export interface UserProfile {
	id: string; // UserId
	displayName: string;
	email: string | null;
	preferences: UserPreferences;
	createdAt: Date;
	updatedAt: Date;
}

/**
 * CheckIn - Registro de estado emocional
 */
export interface CheckIn {
	id: string; // CheckInId
	userId: string; // UserId
	emotionalState: string; // EmotionalState
	energyLevel: number; // EnergyLevel (1-10)
	stressLevel: number; // StressLevel (1-10)
	tags: readonly string[];
	notes: string | null;
	createdAt: Date;
	updatedAt: Date;
}

/**
 * StressLog - Registro de nivel de estrés
 */
export interface StressLog {
	id: string; // StressId
	userId: string; // UserId
	level: number; // StressLevel (1-10)
	triggers?: readonly string[];
	context: string | null;
	createdAt: Date;
}

/**
 * BreakSession - Sesión de pausa/descanso
 */
export interface BreakSession {
	id: string; // BreakSessionId
	userId: string; // UserId
	breakType: string; // BreakType
	durationMinutes: number;
	startedAt: Date;
	completedAt: Date | null;
	completed: boolean;
}

/**
 * ImpostorExercise - Ejercicio para síndrome del impostor
 */
export interface ImpostorExercise {
	id: string; // ExerciseId
	userId: string; // UserId
	exerciseType: string; // ImpostorExerciseType
	prompt: string;
	response: string | null;
	completed: boolean;
	createdAt: Date;
	completedAt: Date | null;
}

/**
 * Reflection - Reflexión personal
 */
export interface Reflection {
	id: string; // ReflectionId
	userId: string; // UserId
	type: string; // ReflectionType
	content: string;
	createdAt: Date;
}

/**
 * BurnoutRiskAssessment - Evaluación de riesgo de burnout
 */
export interface BurnoutRiskAssessment {
	userId: string; // UserId
	riskLevel: string; // BurnoutRiskLevel
	indicators: Record<string, boolean>;
	recommendedActions: readonly string[];
	assessedAt: Date;
}
