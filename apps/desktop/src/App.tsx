/**
 * Gentle Health Care - Main App Component
 * Sets up providers, routing, and main layout
 */

import type React from "react";
import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CheckInModal } from "./components/CheckInModal";
import { AppProvider, useAppContext } from "./context/AppContext";
import "./styles/main.css";

// ============================================
// Lazy-loaded page components
// ============================================

const Dashboard = lazy(() =>
	import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })),
);
const StressMonitorPage = lazy(() =>
	import("./pages/StressMonitorPage").then((m) => ({
		default: m.StressMonitorPage,
	})),
);
const BreaksPage = lazy(() =>
	import("./pages/BreaksPage").then((m) => ({ default: m.BreaksPage })),
);
const BurnoutPage = lazy(() =>
	import("./pages/BurnoutPage").then((m) => ({ default: m.BurnoutPage })),
);
const SettingsPage = lazy(() =>
	import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const CompanionPage = lazy(() =>
	import("./pages/CompanionPage").then((m) => ({ default: m.CompanionPage })),
);
const ExercisesPage = lazy(() =>
	import("./pages/ExercisesPage").then((m) => ({ default: m.ExercisesPage })),
);
const ReflectionsPage = lazy(() =>
	import("./pages/ReflectionsPage").then((m) => ({
		default: m.ReflectionsPage,
	})),
);
const KnowledgeBrowser = lazy(() =>
	import("./pages/KnowledgeBrowser").then((m) => ({
		default: m.KnowledgeBrowser,
	})),
);
const ExerciseLibrary = lazy(() =>
	import("./pages/ExerciseLibrary").then((m) => ({
		default: m.ExerciseLibrary,
	})),
);
const EmotionalTimeline = lazy(() =>
	import("./pages/EmotionalTimeline").then((m) => ({
		default: m.EmotionalTimeline,
	})),
);

// ============================================
// Layout Components
// ============================================

function Sidebar() {
	const { user } = useAppContext();

	return (
		<nav className="sidebar" aria-label="Navegación principal">
			<div className="sidebar-header">Gentle Health Care</div>
			<nav className="nav" aria-label="Navegación principal">
				<NavItem to="/" icon={<HomeIcon />} label="Inicio" />
				<NavItem to="/tracking" icon={<ChartIcon />} label="Seguimiento" />
				<NavItem to="/breaks" icon={<ClockIcon />} label="Pausas" />
				<NavItem
					to="/companion"
					icon={<MessageIcon />}
					label="Acompañamiento"
				/>
				<NavItem to="/burnout" icon={<ShieldIcon />} label="Burnout" />
				<NavItem
					to="/knowledge"
					icon={<LightbulbIcon />}
					label="Conocimiento"
				/>
				<NavItem
					to="/exercise-library"
					icon={<BookIcon />}
					label="Ejercicios"
				/>
				<NavItem to="/timeline" icon={<HeartIcon />} label="Timeline" />
				<NavItem to="/voice" icon={<MicIcon />} label="Voz" />
				<NavItem to="/settings" icon={<SettingsIcon />} label="Configuración" />
			</nav>
			{user && (
				<div className="sidebar-footer">
					<div className="user-info">
						<div className="user-avatar" aria-hidden="true">
							{user.nombre_visual.charAt(0).toUpperCase()}
						</div>
						<span>{user.nombre_visual}</span>
					</div>
				</div>
			)}
		</nav>
	);
}

function MainLayout({ children }: { children: React.ReactNode }) {
	const { openCheckInModal } = useAppContext();

	return (
		<div className="app">
			<Sidebar />
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Gentle Health Care</h1>
					<div className="topbar-actions">
						<button
							type="button"
							className="btn btn-primary"
							onClick={openCheckInModal}
						>
							Nuevo Check-in
						</button>
						<div className="topbar-user">
							<div className="theme-toggle" aria-label="Cambiar tema">
								<svg
									width="20"
									height="20"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
								>
									<title>Icono del tema</title>
									<circle cx="12" cy="12" r="5" />
									<path d="M12 1v2" />
									<path d="M12 21v2" />
									<path d="M4.22 4.22l1.42 1.42" />
									<path d="M18.36 18.36l1.42 1.42" />
									<path d="M1 12h2" />
									<path d="M21 12h2" />
									<path d="M4.22 19.78l1.42-1.42" />
									<path d="M18.36 5.64l1.42-1.42" />
								</svg>
							</div>
							<div className="user-avatar-small" aria-hidden="true">
								AL
							</div>
						</div>
					</div>
				</header>
				{children}
			</main>
		</div>
	);
}

// ============================================
// Icons
// ============================================

const HomeIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
		<polyline points="9 22 9 12 15 12 15 22" />
	</svg>
);

const ChartIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<line x1="18" y1="20" x2="18" y2="10" />
		<line x1="12" y1="20" x2="12" y2="4" />
		<line x1="6" y1="20" x2="6" y2="16" />
	</svg>
);

const ClockIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="10" />
		<polyline points="12 6 12 12 16 14" />
	</svg>
);

const MessageIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
	</svg>
);

const ShieldIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
	</svg>
);

const MicIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
		<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
		<line x1="12" y1="19" x2="12" y2="22" />
		<line x1="8" y1="22" x2="16" y2="22" />
	</svg>
);

const HeartIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
	</svg>
);
const BookIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
		<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
	</svg>
);
const LightbulbIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M9 18h6" />
		<path d="M10 22h4" />
		<path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z" />
	</svg>
);
const SettingsIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="3" />
		<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 1 4.6 9a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
	</svg>
);

// ============================================
// Navigation Item
// ============================================

interface NavItemProps {
	to: string;
	icon: React.ReactNode;
	label: string;
	active?: boolean;
}

function NavItem({ to, icon, label, active = false }: NavItemProps) {
	return (
		<a
			href={to}
			className={`nav-item ${active ? "active" : ""}`}
			aria-current={active ? "page" : undefined}
		>
			<span className="nav-icon" aria-hidden="true">
				{icon}
			</span>
			<span className="nav-label">{label}</span>
		</a>
	);
}

// ============================================
// Main App Component
// ============================================

function AppRoutes() {
	return (
		<Routes>
			<Route path="/" element={<Dashboard />} />
			<Route path="/tracking" element={<StressMonitorPage />} />
			<Route path="/breaks" element={<BreaksPage />} />
			<Route path="/burnout" element={<BurnoutPage />} />
			<Route path="/knowledge" element={<KnowledgeBrowser />} />
			<Route path="/exercise-library" element={<ExerciseLibrary />} />
			<Route path="/timeline" element={<EmotionalTimeline />} />
			<Route path="/companion" element={<CompanionPage />} />
			<Route path="/voice" element={<CompanionPage />} />
			<Route path="/exercises" element={<ExercisesPage />} />
			<Route path="/reflections" element={<ReflectionsPage />} />
			<Route path="/settings" element={<SettingsPage />} />
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}

function AppContent() {
	const { user, loading, error } = useAppContext();

	if (loading) {
		return (
			<output className="loading-screen" aria-label="Cargando aplicación">
				<div className="spinner" aria-hidden="true" />
				<p>Cargando Gentle Health Care...</p>
			</output>
		);
	}

	if (error) {
		return (
			<div className="error-screen" role="alert">
				<h2>Error al cargar la aplicación</h2>
				<p>{error.message}</p>
				<button
					type="button"
					className="btn btn-primary"
					onClick={() => window.location.reload()}
				>
					Reintentar
				</button>
			</div>
		);
	}

	if (!useAppContext().user) {
		return <div className="loading-screen">Inicializando...</div>;
	}

	return (
		<BrowserRouter>
			<Suspense fallback={<div className="page-loading">Cargando...</div>}>
				<AppRoutes />
			</Suspense>
		</BrowserRouter>
	);
}

// ============================================
// Main App Component
// ============================================

export default function App() {
	return (
		<AppProvider>
			<AppContent />
		</AppProvider>
	);
}
