/**
 * API Client - Barrel export for all domain APIs
 * Re-exports all domain-specific API modules and types
 */

// Types
export * from "./api-types";

// Base
export * from "./api-client-base";

// Domain APIs
export * from "./api-user";
export * from "./api-stress";
export * from "./api-breaks";
export * from "./api-exercises";
export * from "./api-reflections";
export * from "./api-burnout";
export * from "./api-sidecar";
export * from "./api-database";
export * from "./api-health";
EOF
git add apps/desktop/src/lib/api-client.ts && git commit -m "feat(desktop): add api-client.ts barrel export

- Re-exports all domain APIs and types
- Types, base, user, stress, breaks, exercises, reflections, burnout, sidecar, database, health

~30 lines in 1 file

Refs: #desktop-infrastructure"
