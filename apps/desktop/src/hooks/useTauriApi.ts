/**
 * React hooks for Tauri API
 * Provides typed, reactive access to backend commands
 */

import { useCallback, useEffect, useState } from "react";
import * as api from "../lib/api-client";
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
	UseSidecarsReturn,
	UseMigrationsReturn,
	UseMigrationStatusReturn,
	UseSystemHealthReturn,
	UseAppInfoReturn,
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
	}, [currentPerfilId, loading, hasMore, offset, load, defaultLimit]);

	const refresh = useCallback(async () => {
		if (!currentPerfilId) return;
		await load(currentPerfilId, defaultLimit, 0);
	}, [currentPerfilId, load, defaultLimit]);

	return { items, loading, error, load, loadMore, refresh, hasMore };
}

// ============================================
// Check-in hooks
// ============================================

export function useCheckins(perfilId: string): UseCheckinsReturn {
	return useList(
		(pid, limit, offset) => api.listCheckins(pid, limit, offset),
		50,
	);
}

export function useCreateCheckin(): UseCreateCheckinReturn {
	return useAsync(api.createCheckin);
}

export function useUpdateCheckin(): UseUpdateCheckinReturn {
	return useAsync(api.updateCheckin);
}

export function useDeleteCheckin(): UseDeleteCheckinReturn {
	return useAsync(api.deleteCheckin);
}

export function useLatestCheckin(perfilId: string): UseLatestCheckinReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// User/Profile hooks
// ============================================

export function useCreateUser(): UseUserReturn {
	return useAsync(api.createUser);
}

export function useGetUser(): UseGetUserReturn {
	return useAsync(api.getUser);
}

export function useGetUserByEmail(): UseGetUserByEmailReturn {
	return useAsync(api.getUserByEmail);
}

export function useUpdateProfile(): UseUpdateProfileReturn {
	return useAsync(api.updateProfile);
}

export function useUpdatePreferences(): UseUpdatePreferencesReturn {
	return useAsync(api.updatePreferences);
}

export function usePreferences(perfilId: string): UsePreferencesReturn {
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

	const refetch = useCallback(async () => {
		await fetch();
	}, [fetch]);

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch };
}

// ============================================
// Stress Log hooks
// ============================================

export function useStressLogs(perfilId: string): UseStressLogsReturn {
	return useList(
		(pid, limit, offset) => api.listStressLogs(pid, undefined, undefined, limit, offset),
		50,
	);
}

export function useCreateStressLog(): UseCreateStressLogReturn {
	return useAsync(api.createStressLog);
}

export function useLatestStressLog(perfilId: string): UseLatestStressLogReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Break Session hooks
// ============================================

export function useBreaks(perfilId: string): UseBreaksReturn {
	return useList(
		(pid, limit, offset) => api.listBreaks(pid, limit, offset),
		50,
	);
}

export function useStartBreak(): UseStartBreakReturn {
	return useAsync(api.startBreak);
}

export function useCompleteBreak(): UseCompleteBreakReturn {
	return useAsync(api.completeBreak);
}

export function useActiveBreak(perfilId: string): UseActiveBreakReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Impostor Exercise hooks
// ============================================

export function useExercises(perfilId: string): UseExercisesReturn {
	return useList(
		(pid, limit, offset) => api.listExercises(pid, limit, offset),
		50,
	);
}

export function useStartExercise(): UseStartExerciseReturn {
	return useAsync(api.startExercise);
}

export function useCompleteExercise(): UseCompleteExerciseReturn {
	return useAsync(api.completeExercise);
}

export function useIncompleteExercises(perfilId: string): UseIncompleteExercisesReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Reflection hooks
// ============================================

export function useReflections(perfilId: string): UseReflectionsReturn {
	return useList(
		(pid, limit, offset) => api.listReflections(pid, limit, offset),
		50,
	);
}

export function useCreateReflection(): UseCreateReflectionReturn {
	return useAsync(api.createReflection);
}

export function useReflectionsByType(perfilId: string, tipo: string): UseReflectionsByTypeReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Burnout hooks
// ============================================

export function useBurnoutRisk(perfilId: string): UseBurnoutRiskReturn {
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

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Sidecar hooks
// ============================================

export function useSidecars(): UseSidecarsReturn {
	const [data, setData] = useState<api.SidecarStatus[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.getSidecarStatus();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	const start = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.startSidecars();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	const stop = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.stopSidecars();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	const restart = useCallback(async (name: string) => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.restartSidecar(name);
			setData((prev) => prev.map((s) => (s.name === name ? result : s)));
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, fetch: start, start, stop, restart };
}

// ============================================
// Database hooks
// ============================================

export function useMigrations() {
	return useAsync(api.runMigrations);
}

export function useMigrationStatus() {
	const [data, setData] = useState<unknown>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.getMigrationStatus();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Health hooks
// ============================================

export function useSystemHealth(): UseSystemHealthReturn {
	const [data, setData] = useState<api.SystemHealthResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.getSystemHealth();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

export function useAppInfo(): UseAppInfoReturn {
	const [data, setData] = useState<api.AppInfoResponse | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const fetch = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.getAppInfo();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetch();
	}, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Re-export API types
// ============================================

export type {
	CreateCheckinInput,
	UpdateCheckinInput,
	CheckinResponse,
	CreateUserInput,
	UpdateProfileInput,
	UpdatePreferencesInput,
	UserPreferencesInput,
	UserResponse,
	UserPreferencesResponse,
	CreateStressLogInput,
	StressLogResponse,
	StartBreakInput,
	BreakSessionResponse,
	StartExerciseInput,
	CompleteExerciseInput,
	ImpostorExerciseResponse,
	CreateReflectionInput,
	ReflectionResponse,
	BurnoutIndicators,
	BurnoutRiskResponse,
	SidecarStatus,
	HealthCheckResult,
	SystemHealthResponse,
	AppInfoResponse,
} from "../lib/api-client";
