/**
 * Type definitions for useTauriApi breaks hooks
 */

import type { BreakSessionResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseBreaksReturn {
	items: import("../lib/api-types").BreakSessionResponse[];
	loading: boolean;
	error: Error | null;
	load: (perfilId: string, limit?: number, offset?: number) => Promise<void>;
	loadMore: () => Promise<void>;
	refresh: () => Promise<void>;
	hasMore: boolean;
}

export interface UseStartBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").StartBreakInput) => Promise<import("../lib/api-types").BreakSessionResponse | null>;
}

export interface UseCompleteBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string) => Promise<import("../lib/api-types").BreakSessionResponse | null>;
}

export interface UseActiveBreakReturn {
	data: import("../lib/api-types").BreakSessionResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
