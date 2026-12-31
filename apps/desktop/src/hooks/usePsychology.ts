/**
 * Hook for the engram-psychology sidecar (RPC contract, issue #330).
 *
 * Exposes the six psychology_* Tauri commands with shared loading/error
 * state. Every action resolves to its response or `null` on failure: when
 * the sidecar is down the error lands in `error` and the page degrades
 * gracefully instead of crashing (required:false sidecar, ODD fase4).
 */

import { useCallback, useState } from "react";
import * as api from "../lib/tauri-api";

export interface UsePsychologyResult {
	search: (
		query: string,
		k?: number,
	) => Promise<api.PsychologySearchResponse | null>;
	upsert: (
		record: api.PsychologyUpsertRecord,
	) => Promise<api.PsychologyUpsertResponse | null>;
	getExercise: (
		query: string,
		k?: number,
	) => Promise<api.PsychologyGetExerciseResponse | null>;
	complete: (
		id: string,
		response?: string,
	) => Promise<api.PsychologyCompleteExerciseResponse | null>;
	patterns: (
		windowDays?: number,
	) => Promise<api.PsychologyPatternsResponse | null>;
	checkin: (
		input: api.PsychologyCheckinInput,
	) => Promise<api.PsychologyCheckinResponse | null>;
	loading: boolean;
	error: string | null;
	clearError: () => void;
}

export function usePsychology(): UsePsychologyResult {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const run = useCallback(
		async <T>(action: () => Promise<T>): Promise<T | null> => {
			setLoading(true);
			setError(null);
			try {
				return await action();
			} catch (err) {
				setError(err instanceof Error ? err.message : String(err));
				return null;
			} finally {
				setLoading(false);
			}
		},
		[],
	);

	const search = useCallback(
		(query: string, k?: number) => run(() => api.psychologySearch(query, k)),
		[run],
	);

	const upsert = useCallback(
		(record: api.PsychologyUpsertRecord) =>
			run(() => api.psychologyUpsert(record)),
		[run],
	);

	const getExercise = useCallback(
		(query: string, k?: number) =>
			run(() => api.psychologyGetExercise(query, k)),
		[run],
	);

	const complete = useCallback(
		(id: string, response?: string) =>
			run(() => api.psychologyComplete(id, response)),
		[run],
	);

	const patterns = useCallback(
		(windowDays?: number) => run(() => api.psychologyPatterns(windowDays)),
		[run],
	);

	const checkin = useCallback(
		(input: api.PsychologyCheckinInput) =>
			run(() => api.psychologyCheckin(input)),
		[run],
	);

	const clearError = useCallback(() => setError(null), []);

	return {
		search,
		upsert,
		getExercise,
		complete,
		patterns,
		checkin,
		loading,
		error,
		clearError,
	};
}
