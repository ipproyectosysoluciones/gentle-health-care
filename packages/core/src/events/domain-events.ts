/**
 * Eventos de dominio específicos para Gentle Health Care.
 *
 * Cada evento específico extiende DomainEvent y añade payload tipado.
 */

import type { EmotionalState } from "../domain/value-objects.js";
import type { CheckInId, UserId } from "../types/ids.js";
import { type DomainEvent, createBaseEvent } from "./types.js";

/**
 * Emitido cuando un usuario completa un check-in emocional.
 */
export interface CheckInCompletedEvent extends DomainEvent<"CheckInCompleted"> {
	readonly checkInId: string; // CheckInId
	readonly userId: string; // UserId
	readonly emotionalState: string; // EmotionalState
	readonly energyLevel: number;
	readonly stressLevel: number;
	readonly tags?: readonly string[];
	readonly notes?: string;
}

/**
 * Emitido cuando un usuario registra un nivel de estrés.
 */
export interface StressLoggedEvent extends DomainEvent<"StressLogged"> {
	readonly stressId: string;
	readonly userId: string;
	readonly level: number;
	readonly triggers?: readonly string[];
	readonly context?: string;
}

/**
 * Emitido cuando un usuario inicia una pausa.
 */
export interface BreakStartedEvent extends DomainEvent<"BreakStarted"> {
	readonly sessionId: string;
	readonly userId: string;
	readonly breakType: string;
	readonly durationMinutes: number;
}

/**
 * Emitido cuando un usuario completa una pausa.
 */
export interface BreakCompletedEvent extends DomainEvent<"BreakCompleted"> {
	readonly sessionId: string;
	readonly userId: string;
	readonly completed: boolean;
	readonly durationMinutes: number;
}

/**
 * Emitido cuando un usuario completa un ejercicio para impostor.
 */
export interface ImpostorExerciseCompletedEvent
	extends DomainEvent<"ImpostorExerciseCompleted"> {
	readonly exerciseId: string;
	readonly userId: string;
	readonly exerciseType: string;
	readonly response?: string;
}

/**
 * Emitido cuando un usuario crea una reflexión.
 */
export interface ReflectionLoggedEvent extends DomainEvent<"ReflectionLogged"> {
	readonly reflectionId: string;
	readonly userId: string;
}

/**
 * Emitido cuando se detecta riesgo de burnout.
 */
export interface BurnoutRiskDetectedEvent
	extends DomainEvent<"BurnoutRiskDetected"> {
	readonly userId: string;
	readonly riskLevel: string;
	readonly indicators: readonly string[];
	readonly recommendedActions: readonly string[];
}

/**
 * Emitido cuando se actualizan preferencias de usuario.
 */
export interface PreferencesUpdatedEvent
	extends DomainEvent<"PreferencesUpdated"> {
	readonly userId: string;
	readonly changes: Record<string, unknown>;
}

/**
 * Factory para crear eventos de check-in completado.
 */
export function createCheckInCompletedEvent(
	checkInId: string,
	userId: string,
	emotionalState: string,
	energyLevel: number,
	stressLevel: number,
	options: {
		tags?: readonly string[];
		notes?: string;
		correlationId?: string;
		causationId?: string;
	} = {},
) {
	return {
		checkInId,
		userId,
		emotionalState,
		energyLevel,
		stressLevel,
		tags: options.tags,
		notes: options.notes,
		...createBaseEvent("CheckInCompleted", {
			correlationId: options.correlationId,
			causationId: options.causationId,
		}),
	};
}

/**
 * Factory para crear evento de estrés registrado.
 */
export function createStressLoggedEvent(
	stressId: string,
	userId: string,
	level: number,
	options: {
		triggers?: readonly string[];
		context?: string;
		correlationId?: string;
		causationId?: string;
	} = {},
) {
	return {
		stressId,
		userId,
		level: level,
		triggers: options.triggers,
		context: options.context,
		...createBaseEvent("StressLogged", {
			correlationId: options.correlationId,
			causationId: options.causationId,
		}),
	};
}
