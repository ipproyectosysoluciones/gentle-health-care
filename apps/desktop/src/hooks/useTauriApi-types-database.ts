/**
 * Type definitions for useTauriApi database hooks
 */

export interface UseMigrationsReturn {
	data: unknown | null;
	loading: boolean;
	error: Error | null;
	execute: () => Promise<unknown | null>;
}

export interface UseMigrationStatusReturn {
	data: unknown | null;
	loading: boolean;
	error: Error | null;
	refetch: () => Promise<void>;
}
