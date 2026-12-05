/**
 * Core Types - Unified exports for all type definitions
 */

// Result types
export * from "./result.js";

// Branded IDs
export * from "./ids.js";

// Branded utilities (functions only, types from ids.ts)
export { isBranded, createBranded, type Branded } from "./branded.js";
