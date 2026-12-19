/**
 * React hooks for Tauri API - Extra hooks
 * Sidecar, Database, Health
 */

import { useCallback, useEffect, useState } from "react";
import * as api from "../lib/api-client";
import type {
	UseSidecarsReturn,
	UseMigrationsReturn,
	UseMigrationStatusReturn,
	UseSystemHealthReturn,
	UseAppInfoReturn,
} from "./useTauriApi-types";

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

// ============================================
// Sidecar hooks
// ============================================

export function useSidecars() {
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

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, fetch: start, start, stop, restart };
}

// ============================================
// Database hooks
// ============================================

export function useMigrations() {
	const [data, setData] = useState<unknown | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);

	const execute = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await api.runMigrations();
			setData(result);
			return result;
		} catch (err) {
			const error = err instanceof Error ? err : new Error(String(err));
			setError(error);
			return null;
		} finally {
			setLoading(false);
		}
	}, []);

	return { data, loading, error, execute };
}

export function useMigrationStatus() {
	const [data, setData] = useState<unknown | null>(null);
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

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Health hooks
// ============================================

export function useSystemHealth() {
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

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

export function useAppInfo() {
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

	useEffect(() => { fetch(); }, [fetch]);

	return { data, loading, error, refetch: fetch };
}

// ============================================
// Generic hooks (re-export from core)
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
