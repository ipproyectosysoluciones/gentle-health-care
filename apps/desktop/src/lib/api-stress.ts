/**
 * API Stress - Stress Log management
 */

import { invokeCommand, invokeWithInput, invokeWithPerfilId, invokePaginated, invokeWithDateRange } from "./api-client-base";
import type {
	CreateStressLogInput,
	StressLogResponse,
} from "./api-types";

export async function createStressLog(input: CreateStressLogInput) {
	return invokeWithInput<StressLogResponse>("create_stress_log", input);
}

export async function getStressLog(id: string) {
	return invokeCommand<StressLogResponse | null>("get_stress_log", { id });
}

export async function listStressLogs(perfil_id: string, start_date?: string, end_date?: string, limit?: number, offset?: number) {
	return invokeWithDateRange<StressLogResponse[]>("list_stress_logs", perfil_id, start_date, end_date, limit, offset);
}

export async function getLatestStressLog(perfil_id: string) {
	return invokeWithPerfilId<StressLogResponse | null>("get_latest_stress_log", perfil_id);
}
EOF
git add apps/desktop/src/lib/api-stress.ts && git commit -m "feat(desktop): add api-stress.ts

- Stress Log API: createStressLog, getStressLog, listStressLogs, getLatestStressLog

~40 lines in 1 file

Refs: #desktop-infrastructure"
