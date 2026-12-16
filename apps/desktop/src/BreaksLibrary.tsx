import type React from "react";
import { useState } from "react";
import { BreakCard } from "./BreakCard";
import {
	ChartIcon,
	ClockIcon,
	HomeIcon,
	MessageIcon,
	MicIcon,
	NavItem,
	SettingsIcon,
	ShieldIcon,
} from "./icons";

interface BreakType {
	id: string;
	name: string;
	icon: string;
	description: string;
	defaultDuration: string;
	type: string;
	iconClass: string;
	actionLabel: string;
	actionPrimary: boolean;
}

const BREAK_TYPES: BreakType[] = [
	{
		id: "micro",
		name: "Micro-pausa",
		icon: "☕",
		description: "1-5 min · Respiración, estiramiento, grounding",
		defaultDuration: "3 min",
		type: "Micro",
		iconClass: "micro",
		actionLabel: "Iniciar ahora",
		actionPrimary: true,
	},
	{
		id: "short",
		name: "Pausa Corta",
		icon: "🚶",
		description: "5-15 min · Caminata, estiramiento, café consciente",
		defaultDuration: "10 min",
		type: "Corta",
		iconClass: "short",
		actionLabel: "Iniciar ahora",
		actionPrimary: true,
	},
	{
		id: "long",
		name: "Pausa Larga",
		icon: "🌳",
		description: "15-60 min · Almuerzo, siesta, ejercicio, exterior",
		defaultDuration: "30 min",
		type: "Larga",
		iconClass: "long",
		actionLabel: "Iniciar ahora",
		actionPrimary: true,
	},
	{
		id: "custom",
		name: "Pausa Personalizada",
		icon: "⚙️",
		description: "Duración, tipo, guía personalizada",
		defaultDuration: "Configurable",
		type: "Personalizada",
		iconClass: "custom",
		actionLabel: "Crear",
		actionPrimary: true,
	},
];

const TABS = [
	{ id: "library", label: "Biblioteca" },
	{ id: "history", label: "Historial" },
	{ id: "settings", label: "Configuración" },
];

export function BreaksLibrary() {
	const [activeTab, setActiveTab] = useState("library");

	if (activeTab !== "library") {
		return (
			<div className="page">
				<nav className="sidebar" aria-label="Navegación principal">
					<div className="sidebar-header">Gentle Health Care</div>
					<nav className="nav" aria-label="Navegación principal">
						<NavItem
							href="dashboard"
							icon={<HomeIcon />}
							label="Inicio"
							active={false}
							onClick={() => {}}
						/>
						<NavItem
							href="tracking"
							icon={<ChartIcon />}
							label="Seguimiento"
							active={false}
							onClick={() => {}}
						/>
						<NavItem
							href="breaks"
							icon={<ClockIcon />}
							label="Pausas"
							active={true}
							onClick={() => {}}
						/>
						<NavItem
							href="companion"
							icon={<MessageIcon />}
							label="Acompañamiento"
							active={false}
							onClick={() => {}}
						/>
						<NavItem
							href="burnout"
							icon={<ShieldIcon />}
							label="Burnout"
							active={false}
							onClick={() => {}}
						/>
						<NavItem
							href="voice"
							icon={<MicIcon />}
							label="Voz"
							active={false}
							onClick={() => {}}
						/>
						<NavItem
							href="settings"
							icon={<SettingsIcon />}
							label="Configuración"
							active={false}
							onClick={() => {}}
						/>
					</nav>
				</nav>
				<main className="main">
					<header className="topbar">
						<h1 className="page-title">Pausas</h1>
						<div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
							<button
								className="btn btn-primary"
								type="button"
								style={{
									padding: "12px 24px",
									borderRadius: "8px",
									fontSize: "0.875rem",
									fontWeight: 500,
									border: "none",
									cursor: "pointer",
									minHeight: "44px",
								}}
							>
								+ Nueva pausa
							</button>
						</div>
					</header>
					<div className="tabs" role="tablist" aria-label="Tipos de pausa">
						{TABS.map((tab) => (
							<button
								key={tab.id}
								className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
								role="tab"
								aria-selected={activeTab === tab.id}
								onClick={() => setActiveTab(tab.id)}
								style={{
									padding: "12px 24px",
									border: "none",
									background: "transparent",
									color:
										activeTab === tab.id
											? "var(--accent-calm)"
											: "var(--text-secondary)",
									fontSize: "0.875rem",
									fontWeight: 500,
									borderRadius: "8px",
									cursor: "pointer",
									transition: "all 150ms",
									minWidth: "44px",
									minHeight: "44px",
									borderBottom:
										activeTab === tab.id
											? "2px solid var(--accent-calm)"
											: "none",
								}}
								type="button"
							>
								{tab.label}
							</button>
						))}
					</div>
					<div
						style={{
							textAlign: "center",
							padding: "48px",
							color: "var(--text-secondary)",
						}}
					>
						<p>
							{activeTab === "history"
								? "Historial de pausas próximamente"
								: "Configuración de pausas próximamente"}
						</p>
					</div>
				</main>
			</div>
		);
	}

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<nav className="nav" aria-label="Navegación principal">
					<NavItem
						href="dashboard"
						icon={<HomeIcon />}
						label="Inicio"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="tracking"
						icon={<ChartIcon />}
						label="Seguimiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="breaks"
						icon={<ClockIcon />}
						label="Pausas"
						active={true}
						onClick={() => {}}
					/>
					<NavItem
						href="companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="burnout"
						icon={<ShieldIcon />}
						label="Burnout"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="voice"
						icon={<MicIcon />}
						label="Voz"
						active={false}
						onClick={() => {}}
					/>
					<NavItem
						href="settings"
						icon={<SettingsIcon />}
						label="Configuración"
						active={false}
						onClick={() => {}}
					/>
				</nav>
			</nav>
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Pausas</h1>
					<div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
						<button
							className="btn btn-primary"
							type="button"
							style={{
								padding: "12px 24px",
								borderRadius: "8px",
								fontSize: "0.875rem",
								fontWeight: 500,
								border: "none",
								cursor: "pointer",
								minHeight: "44px",
							}}
						>
							+ Nueva pausa
						</button>
					</div>
				</header>

				<div className="tabs" role="tablist" aria-label="Tipos de pausa">
					{TABS.map((tab) => (
						<button
							key={tab.id}
							className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
							role="tab"
							aria-selected={activeTab === tab.id}
							onClick={() => setActiveTab(tab.id)}
							style={{
								padding: "12px 24px",
								border: "none",
								background: "transparent",
								color:
									activeTab === tab.id
										? "var(--accent-calm)"
										: "var(--text-secondary)",
								fontSize: "0.875rem",
								fontWeight: 500,
								borderRadius: "8px",
								cursor: "pointer",
								transition: "all 150ms",
								minWidth: "44px",
								minHeight: "44px",
								borderBottom:
									activeTab === tab.id
										? "2px solid var(--accent-calm)"
										: "none",
							}}
							type="button"
						>
							{tab.label}
						</button>
					))}
				</div>

				<ul className="card-grid" aria-label="Tipos de pausa disponibles">
					{BREAK_TYPES.map((breakType) => (
						<BreakCard key={breakType.id} breakType={breakType} />
					))}
				</ul>
			</main>
		</div>
	);
}
