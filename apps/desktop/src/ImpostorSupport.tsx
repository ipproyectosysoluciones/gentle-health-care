import type React from "react";
import { useState } from "react";

interface Exercise {
	id: string;
	name: string;
	description: string;
	icon: string;
	duration: string;
	sessions: string;
	level: string;
	progress: number;
}

const EXERCISES: Exercise[] = [
	{
		id: "1",
		name: "Registro de Pensamientos",
		description:
			"Identifica y anota pensamientos automáticos de impostor cuando aparecen.",
		icon: "🔍",
		duration: "10 min",
		sessions: "3 sesiones",
		level: "Principiante",
		progress: 60,
	},
	{
		id: "2",
		name: "Reformulación Cognitiva",
		description:
			'Transforma pensamientos de "no soy suficiente" en "estoy aprendiendo y creciendo".',
		icon: "🔄",
		duration: "15 min",
		sessions: "4 sesiones",
		level: "Intermedio",
		progress: 25,
	},
	{
		id: "3",
		name: "Inventario de Logros",
		description:
			"Recopila evidencia objetiva de tus competencias y éxitos pasados.",
		icon: "📊",
		duration: "20 min",
		sessions: "2 sesiones",
		level: "Intermedio",
		progress: 0,
	},
	{
		id: "4",
		name: "Compartir y Normalizar",
		description:
			"Conversa con pares de confianza para darte cuenta de que no estás solo.",
		icon: "🤝",
		duration: "30 min",
		sessions: "1 sesión",
		level: "Avanzado",
		progress: 0,
	},
];

const STEPS = [
	{ id: 1, label: "Identificar" },
	{ id: 2, label: "Reformular" },
	{ id: 3, label: "Evidencia" },
	{ id: 4, label: "Integrar" },
];

export function ImpostorSupport() {
	const [activeExercise, setActiveExercise] = useState<string>("1");

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<ul className="nav" aria-label="Navegación principal" role="list">
					<NavItem href="/" icon={<HomeIcon />} label="Inicio" />
					<NavItem href="/tracking" icon={<ChartIcon />} label="Seguimiento" />
					<NavItem href="/breaks" icon={<ClockIcon />} label="Pausas" />
					<NavItem
						href="/companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
					/>
					<NavItem href="/burnout" icon={<ShieldIcon />} label="Burnout" />
					<NavItem href="/voice" icon={<MicIcon />} label="Voz" />
					<NavItem
						href="/settings"
						icon={<SettingsIcon />}
						label="Configuración"
					/>
				</ul>
			</nav>

			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Síndrome del Impostor</h1>
					<div className="topbar-actions">
						<button
							type="button"
							className="btn btn-ghost btn-sm"
							aria-label="Tema"
						>
							<ThemeIcon />
						</button>
						<button
							className="btn btn-ghost btn-sm"
							aria-label="Notificaciones"
						>
							<BellIcon />
						</button>
						<div
							style={{
								width: 36,
								height: 36,
								borderRadius: "50%",
								background: "var(--accent-calm-light)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								color: "var(--accent-calm)",
							}}
						>
							AL
						</div>
					</div>
				</header>

				<div
					className="impostor-header"
					style={{
						textAlign: "center",
						padding: "var(--space-8) var(--space-4)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h1
						className="impostor-title"
						style={{
							fontSize: "var(--text-2xl)",
							fontWeight: 600,
							marginBottom: "var(--space-2)",
						}}
					>
						Apoyo para el Síndrome del Impostor
					</h1>
					<p
						className="impostor-subtitle"
						style={{
							color: "var(--text-secondary)",
							maxWidth: 600,
							margin: "0 auto",
						}}
					>
						Ejercicios guiados para reconocer tus logros, reformular
						pensamientos y construir confianza basada en evidencia.
					</p>
				</div>

				<div
					className="stepper"
					role="navigation"
					aria-label="Progreso del programa"
					style={{
						display: "flex",
						justifyContent: "center",
						gap: "var(--space-4)",
						marginBottom: "var(--space-8)",
						flexWrap: "wrap",
					}}
				>
					{STEPS.map((step, index) => (
						<div
							key={step.id}
							className="step"
							style={{
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "var(--space-2)",
								minWidth: 80,
							}}
						>
							<div
								className={`step-number ${index < 1 ? "completed" : index === 1 ? "active" : ""}`}
								style={{
									width: 40,
									height: 40,
									borderRadius: "50%",
									background:
										index < 1
											? "var(--accent-green)"
											: index === 1
												? "var(--accent-calm)"
												: "var(--bg-tertiary)",
									border: `2px solid ${index < 1 ? "var(--accent-green)" : index === 1 ? "var(--accent-calm)" : "var(--border-subtle)"}`,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									fontWeight: 600,
									color:
										index < 1 || index === 1 ? "white" : "var(--text-muted)",
									transition: "all 150ms ease",
								}}
							>
								{step.id}
							</div>
							<div
								className={`step-label ${index === 1 ? "active" : index < 1 ? "completed" : ""}`}
								style={{
									fontSize: "var(--text-xs)",
									color:
										index < 1
											? "var(--accent-green)"
											: index === 1
												? "var(--accent-calm)"
												: "var(--text-secondary)",
									textAlign: "center",
									fontWeight: index === 1 ? 500 : 400,
								}}
							>
								{step.label}
							</div>
						</div>
					))}
				</div>

				<div
					className="exercises-grid"
					role="list"
					aria-label="Ejercicios disponibles"
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
						gap: "var(--space-4)",
						maxWidth: 1000,
						margin: "0 auto",
					}}
				>
					{EXERCISES.map((exercise) => (
						<article
							key={exercise.id}
							className={`exercise-card ${activeExercise === exercise.id ? "active" : ""}`}
							role="listitem"
							style={{
								background: "var(--bg-secondary)",
								border: `1px solid ${activeExercise === exercise.id ? "var(--accent-calm)" : "var(--border-subtle)"}`,
								borderRadius: "var(--radius-lg)",
								padding: "var(--space-5)",
								transition: "all 150ms ease",
								boxShadow:
									activeExercise === exercise.id
										? "0 0 0 2px var(--accent-calm-light)"
										: "none",
							}}
						>
							<div
								className="exercise-header"
								style={{
									display: "flex",
									alignItems: "flexStart",
									gap: "var(--space-3)",
									marginBottom: "var(--space-4)",
								}}
							>
								<div
									className="exercise-icon"
									style={{
										width: 48,
										height: 48,
										borderRadius: "var(--radius-md)",
										background: "var(--accent-calm-light)",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: "1.5rem",
										flexShrink: 0,
									}}
									aria-hidden="true"
								>
									{exercise.icon}
								</div>
								<div className="exercise-info" style={{ flex: 1 }}>
									<h2
										className="exercise-name"
										style={{
											fontSize: "var(--text-lg)",
											fontWeight: 600,
											marginBottom: "var(--space-1)",
										}}
									>
										{exercise.name}
									</h2>
									<p
										className="exercise-desc"
										style={{
											fontSize: "var(--text-sm)",
											color: "var(--text-secondary)",
										}}
									>
										{exercise.description}
									</p>
								</div>
							</div>
							<div
								className="exercise-meta"
								style={{
									display: "flex",
									gap: "var(--space-3)",
									marginBottom: "var(--space-4)",
									paddingTop: "var(--space-3)",
									borderTop: "1px solid var(--border-subtle)",
								}}
							>
								<div
									className="meta-item"
									style={{
										display: "flex",
										alignItems: "center",
										gap: "var(--space-1)",
										fontSize: "var(--text-xs)",
										color: "var(--text-muted)",
									}}
								>
									<svg
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									>
										<circle cx="12" cy="12" r="10" />
										<path d="M12 6v6l4 2" />
									</svg>
									<span>{exercise.duration}</span>
								</div>
								<div
									className="meta-item"
									style={{
										display: "flex",
										alignItems: "center",
										gap: "var(--space-1)",
										fontSize: "var(--text-xs)",
										color: "var(--text-muted)",
									}}
								>
									<svg
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									>
										<path d="M9 11l3 3L22 4" />
										<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
									</svg>
									<span>{exercise.sessions}</span>
								</div>
								<div
									className="meta-item"
									style={{
										display: "flex",
										alignItems: "center",
										gap: "var(--space-1)",
										fontSize: "var(--text-xs)",
										color: "var(--text-muted)",
									}}
								>
									<svg
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									<span>{exercise.level}</span>
								</div>
							</div>
							<div
								className="exercise-progress"
								style={{
									height: 6,
									background: "var(--bg-tertiary)",
									borderRadius: "var(--radius-full)",
									overflow: "hidden",
									marginBottom: "var(--space-4)",
								}}
								role="progressbar"
								aria-valuenow={exercise.progress}
								aria-valuemin={0}
								aria-valuemax={100}
								aria-label={`Progreso: ${exercise.progress}%`}
							>
								<div
									className="exercise-progress-bar"
									style={{
										height: "100%",
										background: "var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "width 300ms ease",
										width: `${exercise.progress}%`,
									}}
								/>
							</div>
							<div
								className="exercise-actions"
								style={{ display: "flex", gap: "var(--space-2)" }}
							>
								<button
									className="exercise-btn exercise-btn-primary"
									type="button"
									style={{
										flex: 1,
										padding: "var(--space-2) var(--space-3)",
										borderRadius: "var(--radius-md)",
										fontSize: "var(--text-sm)",
										fontWeight: 500,
										border: "none",
										cursor: "pointer",
										transition: "all 150ms ease",
										minHeight: 44,
										background:
											activeExercise === exercise.id
												? "var(--accent-green)"
												: "var(--accent-calm)",
										color: "white",
									}}
									onClick={() => setActiveExercise(exercise.id)}
								>
									{activeExercise === exercise.id
										? "En progreso"
										: exercise.progress > 0
											? "Continuar"
											: "Comenzar"}
								</button>
								<button
									className="exercise-btn exercise-btn-ghost"
									type="button"
									style={{
										flex: 1,
										padding: "var(--space-2) var(--space-3)",
										borderRadius: "var(--radius-md)",
										fontSize: "var(--text-sm)",
										fontWeight: 500,
										border: "none",
										cursor: "pointer",
										transition: "all 150ms ease",
										minHeight: 44,
										background: "var(--bg-tertiary)",
										color: "var(--text-secondary)",
									}}
								>
									Ver detalles
								</button>
							</div>
						</article>
					))}
				</div>
			</main>
		</div>
	);
}

function NavItem({
	href,
	icon,
	label,
	active = false,
}: { href: string; icon: React.ReactNode; label: string; active?: boolean }) {
	return (
		<a
			href={href}
			className={`nav-item ${active ? "active" : ""}`}
			aria-current={active ? "page" : undefined}
		>
			<span className="nav-icon">{icon}</span>
			<span>{label}</span>
		</a>
	);
}

function HomeIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
			<polyline points="9 22 9 12 15 12 15 22" />
		</svg>
	);
}
function ChartIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<line x1="18" y1="20" x2="18" y2="10" />
			<line x1="12" y1="20" x2="12" y2="4" />
			<line x1="6" y1="20" x2="6" y2="14" />
		</svg>
	);
}
function ClockIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</svg>
	);
}
function MessageIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
		</svg>
	);
}
function ShieldIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
		</svg>
	);
}
function MicIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
			<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
			<line x1="12" y1="19" x2="12" y2="22" />
			<line x1="8" y1="23" x2="16" y2="23" />
		</svg>
	);
}
function SettingsIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7" />
		</svg>
	);
}
function ThemeIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
		>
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
	);
}
function BellIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
		>
			<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	);
}
