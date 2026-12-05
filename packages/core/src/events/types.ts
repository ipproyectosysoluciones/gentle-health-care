/**
 * Eventos de dominio base para Gentle Health Care.
 *
 * Los eventos de dominio representan hechos ocurridos en el sistema.
 * Son inmutables, serializables y llevan metadatos de trazabilidad.
 */

/**
 * Interfaz base para todos los eventos de dominio.
 *
 * Cada evento debe tener:
 * - type: Discriminador para pattern matching
 * - occurredAt: Timestamp del evento (ISO 8601)
 * - correlationId: ID para rastrear flujos relacionados
 * - causationId: ID del evento que causó este evento
 */
export interface DomainEvent<T extends string = string> {
	readonly type: T;
	readonly occurredAt: string; // ISO 8601
	readonly correlationId?: string | undefined;
	readonly causationId?: string | undefined;
}

/**
 * Metadata adicional para serialización de eventos.
 */
export interface EventMetadata {
	readonly eventId: string;
	readonly eventType: string;
	readonly timestamp: string;
	readonly correlationId?: string | undefined;
	readonly causationId?: string | undefined;
}

/**
 * Envelope para publicación de eventos.
 * Separa metadata del payload.
 */
export interface EventEnvelope<T extends DomainEvent = DomainEvent> {
	readonly metadata: EventMetadata;
	readonly payload: T;
}

/**
 * Factory para crear metadata de evento.
 */
export function createEventMetadata<T extends DomainEvent>(
	event: T,
): EventMetadata {
	return {
		eventId: crypto.randomUUID(),
		eventType: event.type,
		timestamp: event.occurredAt,
		correlationId: event.correlationId ?? undefined,
		causationId: event.causationId ?? undefined,
	};
}

/**
 * Crea un envelope de evento listo para publicación.
 */
export function createEventEnvelope<T extends DomainEvent>(
	event: T,
): EventEnvelope<T> {
	return {
		metadata: createEventMetadata(event),
		payload: event,
	};
}

/**
 * Genera un correlationId único para un flujo de eventos.
 */
export function generateCorrelationId(): string {
	return crypto.randomUUID();
}

/**
 * Crea un evento base con metadata estándar.
 */
export function createBaseEvent<T extends string>(
	type: T,
	options: {
		correlationId?: string | undefined;
		causationId?: string | undefined;
		occurredAt?: string;
	} = {},
): DomainEvent<T> {
	return {
		type,
		occurredAt: options.occurredAt ?? new Date().toISOString(),
		correlationId: options.correlationId,
		causationId: options.causationId,
	};
}
