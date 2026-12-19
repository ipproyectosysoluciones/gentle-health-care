/**
 * API Reflections - Reflection management
 */

import { invokeCommand, invokeWithInput, invokePaginated } from "./api-client-base";
import type {
	CreateReflectionInput,
	ReflectionResponse,
} from "./api-types";

export async function createReflection(input: CreateReflectionInput) {
	return invokeWithInput<ReflectionResponse>("create_reflection", input);
}

export async function listReflections(perfil_id: string, limit?: number, offset?: number) {
	return invokePaginated<ReflectionResponse[]>("list_reflections", perfil_id, limit, offset);
}

export async function listReflectionsByType(perfil_id: string, tipo: string, limit?: number, offset?: number) {
	return invokeCommand<ReflectionResponse[]>("list_reflections_by_type", { perfil_id, tipo, limit, offset });
}

export async function getReflection(id: string) {
	return invokeCommand<ReflectionResponse | null>("get_reflection", { id });
}
EOF
git add apps/desktop/src/lib/api-reflections.ts && git commit -m "feat(desktop): add api-reflections.ts

- Reflection API: createReflection, listReflections, listReflectionsByType, getReflection

~40 lines in 1 file

Refs: #desktop-infrastructure"
