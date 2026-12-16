import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Indicator {
	name: string;
	value: number;
	color: string;
	description: string;
}

interface Action {
	id: string;
	icon: string;
	title: string;
	description: string;
}

const INDICATORS: Indicator[] = [
	{
		name: "Energía baja",
		value: 25,
		color: "var(--accent-rose)",
		description: "Nivel de energía ≤ 3 en check-ins recientes",
	},
	{
		name: "Estrés alto",
		value: 25,
		color: "var(--accent-rose)",
		description: "Nivel de estrés ≥ 7 en check-ins recientes",
	},
	{
		name: "Emoción muy baja",
		value: 20,
		color: "var(--accent-rose)",
		description: 'Estado emocional "very_low" detectado',
	},
	{
		name: "Emoción baja",
		value: 15,
		color: "var(--accent-amber)",
		description: 'Estado emocional "low" frecuente',
	},
	{
		name: "Estrés sostenido",
		value: 20,
		color: "var(--accent-amber)",
		description: "≥ 3 días con estrés ≥ 7 en últimos 7 días",
	},
];

const IMMEDIATE_ACTIONS: Action[] = [
	{
		id: "pause-mandatory",
		icon: "⏸️",
		title: "Pausa Obligatoria",
		description:
			"Detén tu tarea actual. Toma 15 minutos de desconexión total: sin pantallas, sin trabajo, solo respiración y movimiento suave.",
	},
	{
		id: "notify-network",
		icon: "📱",
		title: "Notificar a tu Red",
		description:
			'Envía un mensaje predefinido a tu contacto de confianza o manager: "Necesito una pausa por salud. Vuelvo en 30 min."',
	},
	{
		id: "protection-mode",
		icon: "🛡️",
		title: "Activar Modo Protección",
		description:
			"Silencia notificaciones no críticas. Bloquea reuniones por 2 horas. Solo permite comunicación de emergencia.",
	},
];

const RECOVERY_ACTIONS: Action[] = [
	{
		id: "session-gentle",
		icon: "💬",
		title: "Sesión con Gentle",
		description:
			"Agenda una conversación guiada para procesar la sobrecarga y definir límites claros.",
	},
	{
		id: "review-commitments",
		icon: "✅",
		title: "Revisar Compromisos",
		description:
			"Identifica 3 tareas que puedas delegar, posponer o cancelar. Prioriza solo lo esencial.",
	},
	{
		id: "medical-evaluation",
		icon: "🏥",
		title: "Evaluación Médica",
		description:
			"Si los síntomas persisten (insomnio, ansiedad, agotamiento), agenda consulta con profesional de salud mental.",
	},
];

const EMERGENCY_RESOURCES = [
	{
		id: "telefono-esperanza",
		icon: "📞",
		title: "Teléfono de la Esperanza",
		description: "Línea de prevención del suicidio",
		phone: "717 003 717 (España) / 988 (EE.UU.)",
	},
	{
		id: "crisis-text-line",
		icon: "💬",
		title: "Crisis Text Line",
		description: "Apoyo por mensaje de texto 24/7",
		phone: 'Envía "HOME" al 741741',
	},
	{
		id: "emergencias",
		icon: "🚑",
		title: "Emergencias",
		description: "Emergencias médicas inmediatas",
		phone: "112 (Europa) / 911 (EE.UU.)",
	},
	{
		id: "buscar-psicologo",
		icon: "🧠",
		title: "Buscar Psicólogo",
		description: "Directorio de profesionales de salud mental",
		phone: "Colegio Oficial de Psicólogos / Psychology Today",
	},
];

const IndicatorIcon = ({ color }: { color: string }) => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="10" />
		<path d="M12 6v6l4 2" />
	</svg>
);

const SafetyIcon = () => (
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
		<line x1="12" y1="8" x2="12" y2="12" />
		<line x1="12" y1="16" x2="12.01" y2="16" />
	</svg>
);

const AlertIcon = () => (
	<svg
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
		<line x1="12" y1="9" x2="12" y2="13" />
		<line x1="12" y1="17" x2="12.01" y2="17" />
	</svg>
);

export function BurnoutSafety() {
	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<ul className="nav" aria-label="Navegación principal">
					<li>
						<button
							type="button"
							className="nav-item"
							onClick={() => {}}
							aria-current="page"
						>
							<span className="nav-icon" aria-hidden="true">
								🏠
							</span>
							<span>Dashboard</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								📝
							</span>
							<span>Check-in</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								📊
							</span>
							<span>Estrés</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								☕
							</span>
							<span>Pausas</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								💬
							</span>
							<span>Compañero</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								🛡️
							</span>
							<span>Impostor</span>
						</button>
					</li>
					<li>
						<button
							type="button"
							className="nav-item active"
							onClick={() => {}}
						>
							<span className="nav-icon" aria-hidden="true">
								🔥
							</span>
							<span>Burnout</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								🎤
							</span>
							<span>Voz</span>
						</button>
					</li>
					<li>
						<button type="button" className="nav-item" onClick={() => {}}>
							<span className="nav-icon" aria-hidden="true">
								⚙️
							</span>
							<span>Configuración</span>
						</button>
					</li>
				</ul>
			</nav>

			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Protocolo de Seguridad</h1>
					<div className="topbar-actions">
						<button
							type="button"
							className="btn btn-ghost btn-sm"
							aria-label="Tema"
						>
							<span aria-hidden="true">🌙</span>
						</button>
						<button
							type="button"
							className="btn btn-ghost btn-sm"
							aria-label="Notificaciones"
						>
							<span aria-hidden="true">🔔</span>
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
					className="alert-banner"
					role="alert"
					aria-live="assertive"
					style={{
						background: "var(--accent-rose-light)",
						border: "2px solid var(--accent-rose)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
						display: "flex",
						alignItems: "flexStart",
						gap: "var(--space-4)",
					}}
				>
					<div
						className="alert-icon"
						style={{
							width: 48,
							height: 48,
							borderRadius: "50%",
							background: "var(--accent-rose)",
							color: "white",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: "1.5rem",
							flexShrink: 0,
						}}
						aria-hidden="true"
					>
						<AlertIcon />
					</div>
					<div className="alert-content" style={{ flex: 1 }}>
						<h2
							style={{
								fontSize: "var(--text-xl)",
								fontWeight: 700,
								color: "var(--accent-rose)",
								marginBottom: "var(--space-2)",
							}}
						>
							Riesgo Alto Detectado
						</h2>
						<p
							style={{
								fontSize: "var(--text-base)",
								color: "var(--text-primary)",
								lineHeight: "var(--leading-normal)",
							}}
						>
							Tu puntuación de riesgo de burnout ha alcanzado el 87%. Se han
							activado medidas de protección automáticas. Por favor, revisa las
							acciones recomendadas a continuación.
						</p>
					</div>
				</div>

				<article
					className="safety-section"
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h3
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							marginBottom: "var(--space-4)",
							display: "flex",
							alignItems: "center",
							gap: "var(--space-2)",
						}}
					>
						<IndicatorIcon color="var(--accent-calm)" /> Acciones Inmediatas
						(Próximos 30 min)
					</h3>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{IMMEDIATE_ACTIONS.map((action) => (
							<article
								key={action.id}
								style={{
									background: "var(--bg-primary)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									padding: "var(--space-4)",
								}}
							>
								<h4
									style={{
										fontWeight: 600,
										marginBottom: "var(--space-2)",
										display: "flex",
										alignItems: "center",
										gap: "var(--space-2)",
									}}
								>
									<span style={{ fontSize: "1.25rem" }}>{action.icon}</span>
									{action.title}
								</h4>
								<p
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
										lineHeight: "var(--leading-normal)",
									}}
								>
									{action.description}
								</p>
							</article>
						))}
					</div>
				</article>

				<article
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h3
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							marginBottom: "var(--space-4)",
							display: "flex",
							alignItems: "center",
							gap: "var(--space-2)",
						}}
					>
						<SafetyIcon /> Plan de Recuperación (Próximas 24h)
					</h3>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{RECOVERY_ACTIONS.map((action) => (
							<article
								key={action.id}
								style={{
									background: "var(--bg-primary)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									padding: "var(--space-4)",
								}}
							>
								<h4
									style={{
										fontWeight: 600,
										marginBottom: "var(--space-2)",
										display: "flex",
										alignItems: "center",
										gap: "var(--space-2)",
									}}
								>
									<span style={{ fontSize: "1.25rem" }}>{action.icon}</span>
									{action.title}
								</h4>
								<p
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
										lineHeight: "var(--leading-normal)",
									}}
								>
									{action.description}
								</p>
							</article>
						))}
					</div>
				</article>

				<article
					style={{
						background: "var(--accent-rose-light)",
						border: "2px solid var(--accent-rose)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
					}}
				>
					<h3
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							color: "var(--accent-rose)",
							marginBottom: "var(--space-4)",
							display: "flex",
							alignItems: "center",
							gap: "var(--space-2)",
						}}
					>
						<SafetyIcon /> Recursos de Emergencia - Disponibles 24/7
					</h3>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{EMERGENCY_RESOURCES.map((resource) => (
							<button
								key={resource.id}
								type="button"
								style={{
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									gap: "var(--space-2)",
									padding: "var(--space-4)",
									background: "var(--bg-secondary)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									cursor: "pointer",
									transition: "all 150ms ease",
									minHeight: 120,
									textAlign: "center",
									color: "var(--text-primary)",
								}}
							>
								<div style={{ fontSize: "2rem" }}>{resource.icon}</div>
								<div style={{ fontWeight: 600, fontSize: "var(--text-base)" }}>
									{resource.title}
								</div>
								<div
									style={{
										fontSize: "var(--text-xs)",
										color: "var(--text-secondary)",
									}}
								>
									{resource.description}
								</div>
								<div
									style={{
										fontSize: "var(--text-xs)",
										color: "var(--accent-rose)",
										fontWeight: 500,
									}}
								>
									{resource.phone}
								</div>
							</button>
						))}
					</div>
				</article>
			</main>
		</div>
	);
}

export function NavItem({
	view,
	icon,
	label,
	active = false,
}: { view: string; icon: React.ReactNode; label: string; active?: boolean }) {
	return (
		<button
			type="button"
			className={`nav-item ${active ? "active" : ""}`}
			onClick={() => {}}
			aria-current={active ? "page" : undefined}
		>
			<span className="nav-icon">{icon}</span>
			<span>{label}</span>
		</button>
	);
}

export function HomeIcon() {
	return (
		<svg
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
}

export function ChartIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<line x1="18" y1="20" x2="18" y2="10" />
			<line x1="12" y1="20" x2="12" y2="4" />
			<line x1="6" y1="20" x2="6" y2="14" />
		</svg>
	);
}

export function ClockIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</svg>
	);
}

export function MessageIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
		</svg>
	);
}

export function ShieldIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
		</svg>
	);
}

export function MicIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
			<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
			<line x1="12" y1="19" x2="12" y2="22" />
			<line x1="8" y1="23" x2="16" y2="23" />
		</svg>
	);
}

export function SettingsIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7a2 2 0 0 0 2 2v.09a1.65 1.65 0 0 1 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7" />
		</svg>
	);
}

export function ThemeIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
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

export function BellIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	);
}
