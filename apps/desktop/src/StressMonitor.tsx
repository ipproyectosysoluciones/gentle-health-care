import type React from "react";
import { useState } from "react";
import { IndicatorCard } from "./IndicatorCard";
import { StatCard } from "./StatCard";
import { TrendCard } from "./TrendCard";
import {
	ChartIcon,
	ClockIcon,
	HomeIcon,
	MessageIcon,
	MicIcon,
	SettingsIcon,
	ShieldIcon,
} from "./icons";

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

export function StressMonitor() {
	const [period, setPeriod] = useState("day");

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
