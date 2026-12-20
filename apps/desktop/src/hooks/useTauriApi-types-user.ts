/**
 * Type definitions for useTauriApi user/profile hooks
 */

import type { UserResponse, UserPreferencesResponse } from "../lib/api-client";
import type { UseListResult } from "./useTauriApi-types";

export interface UseUserReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (input: import("../lib/api-types").CreateUserInput) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseGetUserReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}

export interface UseGetUserByEmailReturn {
	data: UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (email: string) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseUpdateProfileReturn {
	data: import("../lib/api-types").UserResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdateProfileInput) => Promise<import("../lib/api-types").UserResponse | null>;
}

export interface UseUpdatePreferencesReturn {
	data: import("../lib/api-types").UserPreferencesResponse | null;
	loading: boolean;
	error: Error | null;
	execute: (id: string, input: import("../lib/api-types").UpdatePreferencesInput) => Promise<import("../lib/api-types").UserPreferencesResponse | null>;
}

export interface UsePreferencesReturn {
	data: import("../lib/api-types").UserPreferencesResponse | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
