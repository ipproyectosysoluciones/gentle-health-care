/**
 * Type definitions for useTauriApi sidecar hooks
 */

import type { SidecarStatus } from "../lib/api-client";

export interface UseSidecarsReturn {
	data: import("../lib/api-types").SidecarStatus[];
	loading: boolean;
	error: Error | null;
	fetch: () => Promise<void>;
	start: () => Promise<void>;
	stop: () => Promise<void>;
	restart: (name: string) => Promise<void>;
}
