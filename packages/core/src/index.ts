/**
 * Core Domain Contracts - Gentle Health Care
 *
 * Este paquete contiene los contratos de dominio fundamentales:
 * - Tipos de dominio (value objects, branded IDs)
 * - Tipos de resultado (Result<T,E>)
 * - Eventos de dominio
 * - Repositorios (interfaces)
 * - Servicios de dominio
 * - Adaptadores en memoria (para desarrollo y testing)
 */

// Types
export * from "./types/ids.js";
export * from "./types/result.js";

// Domain
export * from "./domain/value-objects.js";
export * from "./domain/models.js";

// Events
export * from "./events/types.js";
export * from "./events/domain-events.js";

// Repositories
export * from "./repositories/index.js";

// Services
export * from "./services/index.js";

// Adapters (in-memory implementations)
export * from "./adapters/index.js";
