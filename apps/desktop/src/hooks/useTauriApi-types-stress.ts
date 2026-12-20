/**
 * Type definitions for useTauriApi stress logs hooks
 */

import type { StressLogResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseStressLogsReturn {
	items: import("../lib/api-types").StressLogResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseCreateStressLogReturn {
	data: import("../lib/api-types").StressLogResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateStressLogInput) => Promise<import("../lib/api-types").StressLogResponse | null>;
}

export interface UseLatestStressLogReturn {
	data: import("../lib/api-types").StressLogResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
