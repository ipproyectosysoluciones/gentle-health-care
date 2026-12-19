/**
 * App Context - Global state management for the app
 */

import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	type ReactNode,
} from "react";
import { CheckInModal } from "../components/CheckInModal";
import {
	useCreateUser,
	useGetUser,
	usePreferences,
} from "../hooks/useTauriApi";

// ============================================
// Types
// ============================================

interface UserProfile {
	id: string;
	nombre_visual: string;
	email: string | null;
	fecha_creacion: string;
	fecha_actualizacion: string;
}

interface AppContextValue {
	user: UserProfile | null;
	userPreferences:
		| import("../hooks/useTauriApi").UserPreferencesResponse
		| null;
	loading: boolean;
	error: Error | null;
	initializeUser: () => Promise<void>;
	showCheckInModal: boolean;
	openCheckInModal: () => void;
	closeCheckInModal: () => void;
	refreshUser: () => Promise<void>;
}

// ============================================
// Context
// ============================================

const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext() {
	const context = useContext(AppContext);
	if (!context) {
		throw new Error("useAppContext must be used within AppProvider");
	}
	return context;
}

// ============================================
// Provider
// ============================================

interface AppProviderProps {
	children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
	const [user, setUser] = useState<UserProfile | null>(null);
	const [userPreferences, setUserPreferences] = useState<
		import("../hooks/useTauriApi").UserPreferencesResponse | null
	>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<Error | null>(null);
	const [showCheckInModal, setShowCheckInModal] = useState(false);

	const { execute: createUser } = useCreateUser();
	const { execute: getUser } = useGetUser();
	const { data: preferences, refetch: refetchPreferences } = usePreferences(
		user?.id || "",
	);

	// Initialize user on mount
	const initializeUser = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			// Try to get existing user (for now, create a default if none exists)
			const existingUser = await getUser(
				"00000000-0000-0000-0000-000000000000",
			);

			if (!existingUser) {
				// Create default user
				const newUser = await createUser({
					nombre_visual: "Usuario",
					email: "usuario@local",
					preferencias: {
						idioma: "es",
						zona_horaria: "UTC",
						horario_inicio_trabajo: "09:00",
						horario_fin_trabajo: "18:00",
						recordatorios_pausa: true,
						intervalo_pausa_minutos: 90,
						seguimiento_estres: true,
						apoyo_impostor: true,
						prompts_reflexion: true,
						monitoreo_burnout: true,
						notificaciones: true,
						tema: "system",
					},
				});
				setUser(newUser);
			} else {
				setUser(existingUser);
			}
		} catch (err) {
			setError(err instanceof Error ? err : new Error(String(err)));
		} finally {
			setLoading(false);
		}
	}, [createUser, getUser]);

	const refreshUser = useCallback(async () => {
		if (user) {
			const updated = await getUser(user.id);
			if (updated) {
				setUser(updated);
			}
		}
	}, [user, getUser]);

	const openCheckInModal = useCallback(() => {
		setShowCheckInModal(true);
	}, []);

	const closeCheckInModal = useCallback(() => {
		setShowCheckInModal(false);
	}, []);

	// Initialize on mount
	useEffect(() => {
		initializeUser();
	}, [initializeUser]);

	const value = {
		user,
		userPreferences,
		loading,
		error,
		initializeUser,
		showCheckInModal,
		openCheckInModal,
		closeCheckInModal,
		refreshUser,
	};

	return (
		<AppContext.Provider value={value}>
			{children}
			<CheckInModal
				isOpen={showCheckInModal}
				onClose={closeCheckInModal}
				perfilId={user?.id || ""}
				onSuccess={refreshUser}
			/>
		</AppContext.Provider>
	);
}
