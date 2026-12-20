/**
 * Type definitions for useTauriApi burnout hooks
 */

import type { BurnoutRiskResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseBurnoutRiskReturn {
	data: import("../lib/api-types").BurnoutRiskResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
