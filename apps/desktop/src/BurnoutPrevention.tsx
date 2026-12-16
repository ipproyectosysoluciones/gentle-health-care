import type React from "react";
import { useState } from "react";
import { BurnoutAction } from "./BurnoutAction";
import { BurnoutIndicator } from "./BurnoutIndicator";
import { BurnoutRiskGauge } from "./BurnoutRiskGauge";

interface IndicatorData {
	name: string;
	value: number;
	color: string;
	icon: React.ReactNode;
	description: string;
}

interface ActionData {
	icon: string;
	name: string;
	description: string;
	primary: boolean;
	onClick: () => void;
}

export function BurnoutPrevention() {
	const [riskLevel, setRiskLevel] = useState(52);

	const indicators: IndicatorData[] = [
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
					aria-hidden="true"
				>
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
					aria-hidden="true"
				>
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
					aria-hidden="true"
				>
					<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
					<polyline points="22 4 12 14.01 9 11.01" />
				</svg>
			),
		},
	];

	const actions: ActionData[] = [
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
				<nav className="nav" aria-label="Navegación principal">
					<NavItem
						href="/"
						icon={<HomeIcon />}
						label="Inicio"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="/tracking"
						icon={<ChartIcon />}
						label="Seguimiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="/breaks"
						icon={<ClockIcon />}
						label="Pausas"
						active={true}
						onClick={() => {}}
					/>
					<NavItem
						href="/companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="/burnout"
						icon={<ShieldIcon />}
						label="Burnout"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="/voice"
						icon={<MicIcon />}
						label="Voz"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="/settings"
						icon={<SettingsIcon />}
						label="Configuración"
						active={false}
						onClick={() => {}}
					/>
				</nav>
			</nav>
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Prevención de Burnout</h1>
					<div className="topbar-actions">
						<button
							className="btn btn-ghost btn-sm"
							type="button"
							aria-label="Tema"
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								aria-hidden="true"
							>
								<title>Theme</title>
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
						</button>
						<button
							className="btn btn-ghost btn-sm"
							type="button"
							aria-label="Notificaciones"
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								aria-hidden="true"
							>
								<title>Notifications</title>
								<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
								<path d="M13.73 21a2 2 0 0 1-3.46 0" />
							</svg>
						</button>
						<div
							style={{
								width: "36px",
								height: "36px",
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
					className="burnout-container"
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "var(--space-6)",
						padding: "var(--space-6)",
					}}
				>
					<BurnoutRiskGauge riskLevel={riskLevel} />

					<div
						className="indicators-section"
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{indicators.map((indicator) => (
							<BurnoutIndicator key={indicator.name} {...indicator} />
						))}
					</div>

					<div
						className="actions-section"
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
							gap: "var(--space-4)",
						}}
					>
						{actions.map((action) => (
							<BurnoutAction key={action.name} {...action} />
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
	active,
	onClick,
}: {
	href: string;
	icon: React.ReactNode;
	label: string;
	active: boolean;
	onClick: () => void;
}) {
	return (
		<button
			className={`nav-item ${active ? "active" : ""}`}
			onClick={onClick}
			aria-current={active ? "page" : undefined}
			style={{
				display: "flex",
				alignItems: "center",
				gap: "var(--space-3)",
				padding: "var(--space-3) var(--space-2)",
				borderRadius: "var(--radius-md)",
				color: active ? "var(--accent-calm)" : "var(--text-secondary)",
				textDecoration: "none",
				transition: "background 150ms ease, color 150ms ease",
				minHeight: "44px",
				background: active ? "var(--accent-calm-light)" : "transparent",
				border: "none",
				width: "100%",
				textAlign: "left",
			}}
			type="button"
		>
			<span
				className="nav-icon"
				style={{ width: 20, height: 20, flexShrink: 0 }}
			>
				{icon}
			</span>
			<span>{label}</span>
		</button>
	);
}

function HomeIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Home</title>
			<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
			<polyline points="9 22 9 12 15 12 15 22" />
		</svg>
	);
}

function ChartIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Chart</title>
			<line x1="18" y1="20" x2="18" y2="10" />
			<line x1="12" y1="20" x2="12" y2="4" />
			<line x1="6" y1="20" x2="6" y2="14" />
		</svg>
	);
}

function ClockIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Clock</title>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</svg>
	);
}

function MessageIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Message</title>
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2 2h14a2 2 0 0 1 2 2z" />
		</svg>
	);
}

function ShieldIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Shield</title>
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
		</svg>
	);
}

function MicIcon() {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<title>Mic</title>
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
			<title>Settings</title>
			<circle cx="12" cy="12" r="3" />
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33 1.82 1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 .33 1.82H7a2 2 0 0 0 2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l.06.06a1.65 1.65 0 0 0 .33 1.82H7a2 2 0 0 0 2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l.06.06a1.65 1.65 0 0 0 .33 1.82H7a2 2 0 0 0 2 2z" />
		</svg>
	);
}
