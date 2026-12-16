import type React from "react";
import { useState } from "react";

interface StatCardProps {
	label: string;
	value: string | number;
	trend?: string;
	trendColor?: string;
}

function StatCard({ label, value, trend, trendColor }: StatCardProps) {
	return (
		<article
			className="stat-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "12px",
				padding: "20px",
				textAlign: "center",
			}}
		>
			<div
				className="stat-value"
				style={{
					fontSize: "2rem",
					fontWeight: 700,
					color: "var(--text-primary)",
				}}
			>
				{value}
			</div>
			<div
				className="stat-label"
				style={{
					fontSize: "0.75rem",
					color: "var(--text-muted)",
					marginTop: "4px",
				}}
			>
				{label}
			</div>
			{trend && (
				<div
					style={{
						fontSize: "0.75rem",
						fontWeight: 500,
						marginTop: "8px",
						color: trendColor,
					}}
				>
					{trend}
				</div>
			)}
		</article>
	);
}

interface IndicatorCardProps {
	name: string;
	value: number;
	color: string;
	icon: React.ReactNode;
	description: string;
}

function IndicatorCard({
	name,
	value,
	color,
	icon,
	description,
}: IndicatorCardProps) {
	return (
		<article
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
						background: `${color}20`,
						color: color,
					}}
					aria-hidden="true"
				>
					{icon}
				</div>
				<div className="indicator-info" style={{ flex: 1 }}>
					<div
						className="indicator-name"
						style={{ fontWeight: 600, fontSize: "var(--text-base)" }}
					>
						{name}
					</div>
					<div
						className="indicator-value"
						style={{
							fontSize: "var(--text-xl)",
							fontWeight: 700,
							color: color,
						}}
					>
						{value}%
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
						background: color,
						borderRadius: "var(--radius-full)",
						transition: "width 300ms ease",
						width: `${value}%`,
					}}
				/>
			</div>
		</article>
	);
}

interface TrendCardProps {
	trendColor?: string;
	label: string;
	value: string;
	trend: "up" | "down" | "neutral";
	description: string;
}

function TrendCard({
	label,
	value,
	trend,
	trendColor,
	description,
}: TrendCardProps) {
	return (
		<article
			className="trend-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "12px",
				padding: "20px",
				textAlign: "center",
			}}
		>
			<div
				className="trend-value"
				style={{
					fontSize: "2rem",
					fontWeight: 700,
					color: "var(--text-primary)",
				}}
			>
				{value}
			</div>
			<div
				className="trend-label"
				style={{
					fontSize: "0.75rem",
					color: "var(--text-muted)",
					marginTop: "4px",
				}}
			>
				{label}
			</div>
			{trend && (
				<div
					style={{
						fontSize: "0.75rem",
						fontWeight: 500,
						marginTop: "8px",
						color: trendColor,
					}}
				>
					{trend}
				</div>
			)}
		</article>
	);
}

export function StressMonitor() {
	const [period, setPeriod] = useState("day");

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<nav className="nav" aria-label="Navegación principal">
					<NavItem
						view="dashboard"
						icon={<HomeIcon />}
						label="Inicio"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						view="tracking"
						icon={<ChartIcon />}
						label="Seguimiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						view="breaks"
						icon={<ClockIcon />}
						label="Pausas"
						active={true}
						onClick={() => {}}
					/>
					<NavItem
						view="companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						view="burnout"
						icon={<ShieldIcon />}
						label="Burnout"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						view="voice"
						icon={<MicIcon />}
						label="Voz"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						view="settings"
						icon={<SettingsIcon />}
						label="Configuración"
						active={false}
						onClick={() => {}}
					/>
				</nav>
			</nav>
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Monitor de Estrés</h1>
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
								stroke-width="2"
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
								stroke-width="2"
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

				<section
					className="card-grid"
					aria-label="Indicadores del monitor de estrés"
				>
					<StatCard
						label="Estrés actual"
						value="6/10"
						trend="▲ 2 pts vs ayer"
						trendColor="var(--accent-calm)"
					/>
					<StatCard
						label="Energía"
						value="8/10"
						trend="▲ 1 pt vs ayer"
						trendColor="var(--accent-green)"
					/>
					<StatCard
						label="Carga de trabajo"
						value="3/10"
						trend="▼ 1 pt vs ayer"
						trendColor="var(--accent-rose)"
					/>
				</section>

				<section
					className="card-grid"
					aria-label="Evolución de estrés (últimos 7 días)"
				>
					<StatCard
						label="Estrés diarios"
						value="7 días"
						trend="Promedio: 5/10"
						trendColor="var(--accent-calm)"
					/>
					<StatCard
						label="Tendencia"
						value="Estable"
						trend="Sin cambios significativos"
						trendColor="var(--accent-calm)"
					/>
				</section>

				<section
					className="companion-card"
					aria-label="Estadísticas secundarias"
				>
					<div className="companion-header">
						<div className="companion-avatar" aria-hidden="true">
							📊
						</div>
						<strong>Gentle</strong>
					</div>
					<div className="quick-actions">
						<span className="metric-trend">Última pausa: Micro en 25 min</span>
						<span className="metric-trend">
							Pausas completadas esta semana: 4
						</span>
						<span className="metric-trend">Respiraciones guiadas: 12</span>
					</div>
				</section>
			</main>
		</div>
	);
}

function NavItem({
	view,
	icon,
	label,
	active,
	onClick,
}: {
	view: string;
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
			<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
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
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33 1.82 1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 .33 1.82H7a2 2 0 0 0 2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l.06.06a1.65 1.65 0 0 0 .33 1.82H7a2 2 0 0 0 2 2z" />
		</svg>
	);
}
