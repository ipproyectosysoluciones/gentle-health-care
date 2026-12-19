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
