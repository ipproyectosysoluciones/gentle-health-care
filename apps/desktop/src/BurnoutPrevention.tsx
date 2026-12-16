import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Indicator {
	name: string;
	value: number;
	color: string;
	icon: React.ReactNode;
	description: string;
}

interface Action {
	icon: string;
	name: string;
	description: string;
	primary: boolean;
	onClick: () => void;
}

const INDICATORS: Indicator[] = [
	{
		name: "Estrés sostenido",
		value: 68,
		color: "var(--accent-amber)",
		description: "Nivel de estrés mantenido en el tiempo",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Estrés sostenido"
			>
				<title>Estrés sostenido</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Recuperación",
		value: 72,
		color: "var(--accent-green)",
		description: "Capacidad de recuperación entre jornadas",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Recuperación"
			>
				<title>Recuperación</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Carga laboral",
		value: 78,
		color: "var(--accent-rose)",
		description: "Intensidad y volumen de trabajo actual",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Carga laboral"
			>
				<title>Carga laboral</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Satisfacción",
		value: 65,
		color: "var(--accent-green)",
		description: "Satisfacción general con el trabajo",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Satisfacción"
			>
				<title>Satisfacción</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
];

const ACTIONS: Action[] = [
	{
		icon: "⏸️",
		name: "Programar pausas",
		description:
			"Tu carga laboral está alta. Programa micro-pausas cada 90 min.",
		primary: true,
		onClick: () => alert("Configurando recordatorios de pausa..."),
	},
	{
		icon: "🧘",
		name: "Respiración guiada",
		description: "Reduce el estrés sostenido con ejercicios de 3 minutos.",
		primary: true,
		onClick: () => alert("Iniciando respiración guiada..."),
	},
	{
		icon: "💬",
		name: "Hablar con Gentle",
		description:
			"Conversa sobre tus preocupaciones y recibe apoyo personalizado.",
		primary: false,
		onClick: () => alert("Abriendo chat con Gentle..."),
	},
	{
		icon: "📊",
		name: "Ver informe detallado",
		description:
			"Análisis completo de tendencias y recomendaciones personalizadas.",
		primary: false,
		onClick: () => alert("Abriendo informe detallado..."),
	},
];

export function BurnoutPrevention() {
	const [riskLevel, setRiskLevel] = useState(52);
	const gaugeRef = useRef<SVGCircleElement>(null);

	useEffect(() => {
		const circumference = 2 * Math.PI * 120;
		const offset = circumference - (riskLevel / 100) * circumference;
		if (gaugeRef.current) {
			gaugeRef.current.style.strokeDashoffset = offset.toString();
		}
	}, [riskLevel]);

	const getRiskClass = () => {
		if (riskLevel < 30) return "risk-low";
		if (riskLevel < 70) return "risk-medium";
		return "risk-high";
	};

	const getRiskLabel = () => {
		if (riskLevel < 30) return "Riesgo Bajo";
		if (riskLevel < 70) return "Riesgo Moderado";
		return "Riesgo Alto";
	};

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<ul className="nav" aria-label="Navegación principal">
					<NavItem href="/" icon={<HomeIcon />} label="Inicio" />
					<NavItem href="/tracking" icon={<ChartIcon />} label="Seguimiento" />
					<NavItem href="/breaks" icon={<ClockIcon />} label="Pausas" />
					<NavItem
						href="/companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
					/>
					<NavItem
						href="/burnout"
						icon={<ShieldIcon />}
						label="Burnout"
						active
					/>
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
					<h1 className="page-title">Prevención de Burnout</h1>
					<div className="topbar-actions">
						<button
							type="button"
							className="btn btn-ghost btn-sm"
							aria-label="Tema"
						>
							<ThemeIcon />
						</button>
						<button
							type="button"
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
					className="burnout-header"
					style={{
						textAlign: "center",
						padding: "var(--space-8) var(--space-4)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h1
						className="burnout-title"
						style={{
							fontSize: "var(--text-2xl)",
							fontWeight: 600,
							marginBottom: "var(--space-2)",
						}}
					>
						Monitor de Riesgo de Burnout
					</h1>
					<p
						className="burnout-subtitle"
						style={{
							color: "var(--text-secondary)",
							maxWidth: 600,
							margin: "0 auto",
						}}
					>
						Evaluación continua basada en tus patrones de estrés, energía,
						recuperación y satisfacción laboral.
					</p>
				</div>

				<div
					className={`gauge-container ${getRiskClass()}`}
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						marginBottom: "var(--space-8)",
					}}
				>
					<div
						className="gauge"
						role="img"
						aria-label={`Nivel de riesgo de burnout: ${riskLevel}%, ${getRiskLabel()}`}
						style={{ position: "relative", width: 280, height: 280 }}
					>
						<svg
							viewBox="0 0 280 280"
							style={{ transform: "rotate(-90deg)", width: 280, height: 280 }}
							aria-label="Gauge de riesgo de burnout"
							role="img"
						>
							<circle
								className="gauge-bg"
								cx="140"
								cy="140"
								r="120"
								fill="none"
								stroke="var(--bg-tertiary)"
								strokeWidth="16"
							/>
							<circle
								ref={gaugeRef}
								className="gauge-progress"
								cx="140"
								cy="140"
								r="120"
								fill="none"
								strokeWidth="16"
								strokeLinecap="round"
								strokeDasharray="754"
								strokeDashoffset="362"
								style={{ transition: "stroke-dashoffset 500ms ease" }}
							/>
						</svg>
						<div
							className="gauge-center"
							style={{
								position: "absolute",
								top: "50%",
								left: "50%",
								transform: "translate(-50%, -50%)",
								textAlign: "center",
							}}
						>
							<div
								className="gauge-value"
								style={{ fontSize: "3rem", fontWeight: 700, lineHeight: 1 }}
							>
								{riskLevel}%
							</div>
							<div
								className="gauge-label"
								style={{
									fontSize: "var(--text-sm)",
									color: "var(--text-secondary)",
									marginTop: "var(--space-1)",
								}}
							>
								Puntuación de riesgo
							</div>
							<div
								className="gauge-level"
								style={{
									fontSize: "var(--text-lg)",
									fontWeight: 600,
									marginTop: "var(--space-2)",
								}}
							>
								{getRiskLabel()}
							</div>
						</div>
					</div>
				</div>

				<section
					className="indicators-grid"
					aria-label="Indicadores de riesgo"
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
						gap: "var(--space-4)",
						marginBottom: "var(--space-8)",
						maxWidth: 1000,
					}}
				>
					{INDICATORS.map((indicator) => (
						<article
							key={indicator.name}
							className="indicator-card"
							style={{
								background: "var(--bg-secondary)",
								border: "1px solid var(--border-subtle)",
								borderRadius: "var(--radius-lg)",
								padding: "var(--space-5)",
							}}
						>
							<div
								className="indicator-header"
								style={{
									display: "flex",
									alignItems: "center",
									gap: "var(--space-3)",
									marginBottom: "var(--space-3)",
								}}
							>
								<div
									className="indicator-icon"
									style={{
										width: 40,
										height: 40,
										borderRadius: "var(--radius-md)",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: "1.25rem",
										background: `${indicator.color}20`,
										color: indicator.color,
									}}
									aria-hidden="true"
								>
									{indicator.icon}
								</div>
								<div className="indicator-info" style={{ flex: 1 }}>
									<div
										className="indicator-name"
										style={{ fontWeight: 600, fontSize: "var(--text-base)" }}
									>
										{indicator.name}
									</div>
									<div
										className="indicator-value"
										style={{
											fontSize: "var(--text-xl)",
											fontWeight: 700,
											color: indicator.color,
										}}
									>
										{indicator.value}%
									</div>
								</div>
							</div>
							<div
								className="indicator-bar"
								style={{
									height: 6,
									background: "var(--bg-tertiary)",
									borderRadius: "var(--radius-full)",
									overflow: "hidden",
								}}
							>
								<div
									className="indicator-bar-fill"
									style={{
										height: "100%",
										background: indicator.color,
										borderRadius: "var(--radius-full)",
										transition: "width 300ms ease",
										width: `${indicator.value}%`,
									}}
								/>
							</div>
						</article>
					))}
				</section>

				<div
					className="actions-section"
					style={{ maxWidth: 800, margin: "0 auto" }}
				>
					<h2
						className="actions-title"
						style={{
							fontSize: "var(--text-xl)",
							fontWeight: 600,
							marginBottom: "var(--space-4)",
							textAlign: "center",
						}}
					>
						Acciones Recomendadas
					</h2>
					<div
						className="actions-grid"
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{ACTIONS.map((action) => (
							<article
								key={action.name}
								className="action-card"
								style={{
									background: "var(--bg-secondary)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-lg)",
									padding: "var(--space-5)",
									textAlign: "center",
									transition: "all 150ms ease",
								}}
							>
								<div
									className="action-icon"
									style={{ fontSize: "2rem", marginBottom: "var(--space-3)" }}
									aria-hidden="true"
								>
									{action.icon}
								</div>
								<h3
									className="action-name"
									style={{
										fontSize: "var(--text-lg)",
										fontWeight: 600,
										marginBottom: "var(--space-2)",
									}}
								>
									{action.name}
								</h3>
								<p
									className="action-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
										marginBottom: "var(--space-4)",
									}}
								>
									{action.description}
								</p>
								<button
									className={`action-btn ${action.primary ? "action-btn-primary" : "action-btn-secondary"}`}
									type="button"
									style={{
										width: "100%",
										padding: "var(--space-3) var(--space-4)",
										borderRadius: "var(--radius-md)",
										fontSize: "var(--text-sm)",
										fontWeight: 500,
										border: "none",
										cursor: "pointer",
										transition: "all 150ms ease",
										minHeight: 44,
										background: action.primary
											? "var(--accent-calm)"
											: "var(--bg-tertiary)",
										color: action.primary ? "white" : "var(--text-secondary)",
									}}
									onClick={action.onClick}
								>
									{action.primary ? "Ejecutar" : "Ver más"}
								</button>
							</article>
						))}
					</div>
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
		<li>
			<a
				href={href}
				className={`nav-item ${active ? "active" : ""}`}
				aria-current={active ? "page" : undefined}
			>
				<span className="nav-icon">{icon}</span>
				<span>{label}</span>
			</a>
		</li>
	);
}

function HomeIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Inicio</title>
			<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
			<polyline points="9 22 9 12 15 12 15 22" />
		</svg>
	);
}
function ChartIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Seguimiento</title>
			<line x1="18" y1="20" x2="18" y2="10" />
			<line x1="12" y1="20" x2="12" y2="4" />
			<line x1="6" y1="20" x2="6" y2="14" />
		</svg>
	);
}
function ClockIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Pausas</title>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</svg>
	);
}
function MessageIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Acompañamiento</title>
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
		</svg>
	);
}
function ShieldIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Burnout</title>
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
		</svg>
	);
}
function MicIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Voz</title>
			<path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
			<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
			<line x1="12" y1="19" x2="12" y2="22" />
			<line x1="8" y1="23" x2="16" y2="23" />
		</svg>
	);
}
function SettingsIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			aria-hidden="true"
		>
			<title>Configuración</title>
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7" />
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
			aria-hidden="true"
		>
			<title>Tema</title>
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
			aria-hidden="true"
		>
			<title>Notificaciones</title>
			<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	);
}
