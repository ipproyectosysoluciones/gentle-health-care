/**
 * Type definitions for useTauriApi health hooks
 */

import type { SystemHealthResponse, AppInfoResponse } from "../lib/api-client";

export interface UseSystemHealthReturn {
	data: import("../lib/api-types").SystemHealthResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseAppInfoReturn {
	data: import("../lib/api-types").AppInfoResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
