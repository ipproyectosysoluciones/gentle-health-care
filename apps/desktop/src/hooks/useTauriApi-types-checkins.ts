/**
 * Type definitions for useTauriApi check-ins hooks
 */

import type { CheckinResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseCheckinsReturn {
	items: CheckinResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseLatestCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseCreateCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateCheckinInput) => Promise<CheckinResponse | null>;
}

export interface UseUpdateCheckinReturn {
	data: CheckinResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdateCheckinInput) => Promise<CheckinResponse | null>;
}

export interface UseDeleteCheckinReturn {
	data: boolean | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string) => Promise<boolean | null>;
}
