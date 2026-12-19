/**
 * React hooks for Tauri API - Core hooks
 * Check-in, User, Stress, Breaks, Exercises, Reflections, Burnout
 */

import { useCallback, useEffect, useState } from "react";
import type {
	UseCheckinsReturn,
	UseLatestCheckinReturn,
	UseCreateCheckinReturn,
	UseUpdateCheckinReturn,
	UseDeleteCheckinReturn,
	UseUserReturn,
	UseGetUserReturn,
	UseGetUserByEmailReturn,
	UseUpdateProfileReturn,
	UseUpdatePreferencesReturn,
	UsePreferencesReturn,
	UseStressLogsReturn,
	UseCreateStressLogReturn,
	UseLatestStressLogReturn,
	UseBreaksReturn,
	UseStartBreakReturn,
	UseCompleteBreakReturn,
	UseActiveBreakReturn,
	UseExercisesReturn,
	UseStartExerciseReturn,
	UseCompleteExerciseReturn,
	UseIncompleteExercisesReturn,
	UseReflectionsReturn,
	UseCreateReflectionReturn,
	UseReflectionsByTypeReturn,
	UseBurnoutRiskReturn,
} from "./useTauriApi-types";
import * as api from "../lib/api-client";

// ============================================
// Generic hook for async operations
// ============================================

function useAsync<T, Args extends unknown[]>(
	fn: (...args: Args) => Promise<T>,
) {
	const [data, setData] = useState<T | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const execute = useCallback(
		async (...args: Args): Promise<T | null> => {
			setLoading(true);
			setError(null);
			try {
				const result = await fn(...args);
				setData(result);
				return result;
			} catch (err) {
				const error = err instanceof Error ? err : new Error(String(err));
				setError(error);
				return null;
			} finally {
				setLoading(false);
			}
		},
		[fn],
	);

	return { data, loading, error, execute };
}

// ============================================
// Hook for list data with pagination
// ============================================

function useList<T>(
	fetchFn: (perfilId: string, limit: number, offset: number) => Promise<T[]>,
	defaultLimit = 50,
) {
	const [items, setItems] = useState<T[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);
	const [offset, setOffset] = useState(0);
	const [hasMore, setHasMore] = useState(true);
	const [currentPerfilId, setCurrentPerfilId] = useState<string | null>(null);

	const load = useCallback(
		async (perfilId: string, limit = defaultLimit, customOffset?: number) => {
			setLoading(true);
			setError(null);
			const newOffset = customOffset ?? 0;
			try {
				const newItems = await fetchFn(perfilId, limit, newOffset);
				if (newOffset === 0) {
					setItems(newItems);
				} else {
					setItems((prev) => [...prev, ...newItems]);
				}
				setHasMore(newItems.length >= limit);
				setOffset(newOffset + newItems.length);
				setCurrentPerfilId(perfilId);
			} catch (err) {
				setError(err instanceof Error ? err : new Error(String(err)));
			} finally {
				setLoading(false);
			}
		},
		[fetchFn, defaultLimit],
	);

	const loadMore = useCallback(async () => {
		if (!currentPerfilId || loading || !hasMore) return;
		await load(currentPerfilId, defaultLimit, offset);
	}, [currentPerfilId, loading, hasMore, offset, load]);

	const refresh = useCallback(async () => {
		if (!currentPerfilId) return;
		await load(currentPerfilId, 50, 0);
	}, [currentPerfilId]);

	return { items, loading, error, load, loadMore, refresh, hasMore };
}

// ============================================
// Check-in hooks
// ============================================

export function useCheckins(perfilId: string) {
	return useList(
		(pid, limit, offset) => api.listCheckins(pid, limit, offset),
		50,
	);
}

export function useCreateCheckin() {
	return useAsync(api.createCheckin);
}

export function useUpdateCheckin() {
	return useAsync(api.updateCheckin);
}

export function useDeleteCheckin() {
	return useAsync(api.deleteCheckin);
}

export function useLatestCheckin(perfilId: string) {
	const [data, setData] = useState<api.CheckinResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.getLatestCheckin(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// User/Profile hooks
// ============================================

export function useCreateUser() {
	return useAsync(api.createUser);
}

export function useGetUser() {
	return useAsync(api.getUser);
}

export function useGetUserByEmail() {
	return useAsync(api.getUserByEmail);
}

export function useUpdateProfile() {
	return useAsync(api.updateProfile);
}

export function useUpdatePreferences() {
	return useAsync(api.updatePreferences);
}

export function usePreferences(perfilId: string) {
	const [data, setData] = useState<api.UserPreferencesResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.getPreferences(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	const refetch = useCallback(async () => { await fetch(); }, [fetch]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch };
}

// ============================================
// Stress Log hooks
// ============================================

export function useStressLogs(perfilId: string) {
	return useList(
		(pid, limit, offset) => api.listStressLogs(pid, undefined, undefined, limit, offset),
		50,
	);
}

export function useCreateStressLog() {
	return useAsync(api.createStressLog);
}

export function useLatestStressLog(perfilId: string) {
	const [data, setData] = useState<api.StressLogResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.getLatestStressLog(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Break Session hooks
// ============================================

export function useBreaks(perfilId: string) {
	return useList(
		(pid, limit, offset) => api.listBreaks(pid, limit, offset),
		50,
	);
}

export function useStartBreak() {
	return useAsync(api.startBreak);
}

export function useCompleteBreak() {
	return useAsync(api.completeBreak);
}

export function useActiveBreak(perfilId: string) {
	const [data, setData] = useState<api.BreakSessionResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.getActiveBreak(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Impostor Exercise hooks
// ============================================

export function useExercises(perfilId: string) {
	return useList(
		(pid, limit, offset) => api.listExercises(pid, limit, offset),
		50,
	);
}

export function useStartExercise() {
	return useAsync(api.startExercise);
}

export function useCompleteExercise() {
	return useAsync(api.completeExercise);
}

export function useIncompleteExercises(perfilId: string) {
	const [data, setData] = useState<api.ImpostorExerciseResponse[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.listIncompleteExercises(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Reflection hooks
// ============================================

export function useReflections(perfilId: string) {
	return useList(
		(pid, limit, offset) => api.listReflections(pid, limit, offset),
		50,
	);
}

export function useCreateReflection() {
	return useAsync(api.createReflection);
}

export function useReflectionsByType(perfilId: string, tipo: string) {
	const [data, setData] = useState<api.ReflectionResponse[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId || !tipo) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.listReflectionsByType(perfilId, tipo, 50, 0);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId, tipo]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Burnout hooks
// ============================================

export function useBurnoutRisk(perfilId: string) {
	const [data, setData] = useState<api.BurnoutRiskResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		if (!perfilId) return;
		setLoading(true);
		setError(null);
		try {
			const result = await api.assessBurnoutRisk(perfilId);
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [perfilId]);

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Generic hooks
// ============================================

function useAsync<T, Args extends unknown[]>(
	fn: (...args: Args) => Promise<T>,
) {
	const [data, setData] = useState<T | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const execute = useCallback(
		async (...args: Args): Promise<T | null> => {
			setLoading(true);
			setError(null);
			try {
				const result = await fn(...args);
				setData(result);
				return result;
			} catch (err) {
				const error = err instanceof Error ? err : new Error(String(err));
				setError(error);
				return null;
			} finally {
				setLoading(false);
			}
		},
		[fn],
	);

	return { data, loading, error, execute };
}

function useList<T>(
	fetchFn: (perfilId: string, limit: number, offset: number) => Promise<T[]>,
	defaultLimit = 50,
) {
	const [items, setItems] = useState<T[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);
	const [offset, setOffset] = useState(0);
	const [hasMore, setHasMore] = useState(true);
	const [currentPerfilId, setCurrentPerfilId] = useState<string | null>(null);

	const load = useCallback(
		async (perfilId: string, limit = 50, customOffset?: number) => {
			setLoading(true);
			setError(null);
			const newOffset = customOffset ?? 0;
			try {
				const newItems = await fetchFn(perfilId, limit, newOffset);
				if (newOffset === 0) {
					setItems(newItems);
				} else {
					setItems((prev) => [...prev, ...newItems]);
				}
				setHasMore(newItems.length >= limit);
				setOffset(newOffset + newItems.length);
				setCurrentPerfilId(perfilId);
			} catch (err) {
				setError(err instanceof Error ? err : new Error(String(err)));
			} finally {
				setLoading(false);
			}
		},
		[fetchFn],
	);

	const loadMore = useCallback(async () => {
		if (!currentPerfilId || loading || !hasMore) return;
		await load(currentPerfilId, 50, offset);
	}, [currentPerfilId, loading, hasMore, offset]);

	const refresh = useCallback(async () => {
		if (!currentPerfilId) return;
		await load(currentPerfilId, 50, 0);
	}, [currentPerfilId]);

	return { items, loading, error, load, loadMore, refresh, hasMore };
}
