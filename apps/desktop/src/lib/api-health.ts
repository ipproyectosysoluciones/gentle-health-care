/**
 * API Health - System health and app info
 */

import { invokeCommand } from "./api-client-base";
import type {
	SystemHealthResponse,
	AppInfoResponse,
} from "./api-types";

export async function getAppInfo() {
	return invokeCommand<AppInfoResponse>("get_app_info");
}

export async function getSystemHealth() {
	return invokeCommand<SystemHealthResponse>("get_system_health");
}
EOF
git add apps/desktop/src/lib/api-health.ts && git commit -m "feat(desktop): add api-health.ts

- Health API: getAppInfo, getSystemHealth

~25 lines in 1 file

Refs: #desktop-infrastructure"
