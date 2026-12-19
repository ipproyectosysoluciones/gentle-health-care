/**
 * API Breaks - Break Session management
 */

import { invokeCommand, invokeWithInput, invokeWithPerfilId, invokePaginated } from "./api-client-base";
import type {
	StartBreakInput,
	BreakSessionResponse,
} from "./api-types";

export async function startBreak(input: StartBreakInput) {
	return invokeWithInput<BreakSessionResponse>("start_break", input);
}

export async function completeBreak(id: string) {
	return invokeCommand<BreakSessionResponse>("complete_break", { id });
}

export async function getActiveBreak(perfil_id: string) {
	return invokeWithPerfilId<BreakSessionResponse | null>("get_active_break", perfil_id);
}

export async function listBreaks(perfil_id: string, limit?: number, offset?: number) {
	return invokePaginated<BreakSessionResponse[]>("list_breaks", perfil_id, limit, offset);
}

export async function getBreak(id: string) {
	return invokeCommand<BreakSessionResponse | null>("get_break", { id });
}
EOF
git add apps/desktop/src/lib/api-breaks.ts && git commit -m "feat(desktop): add api-breaks.ts

- Break Session API: startBreak, completeBreak, getActiveBreak, listBreaks, getBreak

~40 lines in 1 file

Refs: #desktop-infrastructure"
