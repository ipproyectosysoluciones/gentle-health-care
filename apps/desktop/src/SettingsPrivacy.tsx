import type React from "react";
import { useState } from "react";
import { DataCategoriesSettings } from "./DataCategoriesSettings";
import { MemorySettings } from "./MemorySettings";
import { StorageSettings } from "./StorageSettings";
import {
	ChartIcon,
	ClockIcon,
	HomeIcon,
	MessageIcon,
	MicIcon,
	SettingsIcon,
	ShieldIcon,
} from "./icons";

interface NavItemProps {
	href: string;
	icon: React.ReactNode;
	label: string;
	active?: boolean;
}

function NavItem({ href, icon, label, active = false }: NavItemProps) {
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

const STORAGE_OPTIONS = [
	{
		id: "engram",
		name: "Engram (Local-First)",
		icon: "🧠",
		description:
			"Cifrado en dispositivo (AES-256), sin servidores externos, control total, funciona offline, exportación JSON",
		features: [
			"Cifrado en dispositivo (AES-256)",
			"Sin servidores externos",
			"Control total de tus datos",
			"Funciona offline",
			"Exportación JSON en cualquier momento",
		],
		current: true,
	},
	{
		id: "postgresql",
		name: "PostgreSQL (Cloud)",
		icon: "🐘",
		description:
			"Sincronización multi-dispositivo, backups automáticos, colaboración con terapeuta, requiere cuenta y conexión",
		features: [
			"Sincronización multi-dispositivo",
			"Backups automáticos",
			"Colaboración con terapeuta",
			"Requiere cuenta y conexión",
			"Datos en servidor gestionado",
		],
		current: false,
	},
];

const DATA_CATEGORIES = [
	{
		id: "checkins",
		label: "Check-ins emocionales",
		description: "Estado emocional, energía, estrés, etiquetas y notas diarias",
		enabled: true,
	},
	{
		id: "conversations",
		label: "Conversaciones con Gentle",
		description: "Historial de chat, respuestas de IA y contexto de sesión",
		enabled: true,
	},
	{
		id: "stress",
		label: "Registros de estrés y pausas",
		description:
			"Niveles de estrés, sesiones de pausa y ejercicios completados",
		enabled: true,
	},
	{
		id: "impostor",
		label: "Ejercicios de impostor y reflexiones",
		description: "Respuestas a ejercicios cognitivos y reflexiones guiadas",
		enabled: true,
	},
	{
		id: "voice",
		label: "Datos de voz (STT/TTS)",
		description: "Grabaciones temporales para reconocimiento y síntesis de voz",
		enabled: false,
	},
];

const MEMORY_SETTINGS = [
	{
		id: "longTerm",
		label: "Memoria a largo plazo",
		description: "Patrones emocionales, preferencias, contexto de trabajo",
		enabled: true,
	},
	{
		id: "anonymousSharing",
		label: "Compartir con compañeros (anónimo)",
		description:
			"Contribuye a mejorar el modelo con datos agregados y anonimizados",
		enabled: false,
	},
	{
		id: "autoCleanup",
		label: "Auto-limpieza (90 días)",
		description: "Elimina automáticamente conversaciones antiguas > 90 días",
		enabled: true,
	},
];

export function SettingsPrivacy() {
	const [activeStorage, setActiveStorage] = useState("engram");
	const [dataCategories, setDataCategories] = useState(DATA_CATEGORIES);
	const [memorySettings, setMemorySettings] = useState(MEMORY_SETTINGS);

	const toggleDataCategory = (id: string) => {
		setDataCategories((prev) =>
			prev.map((cat) =>
				cat.id === id ? { ...cat, enabled: !cat.enabled } : cat,
			),
		);
	};

	const toggleMemorySetting = (id: string) => {
		setMemorySettings((prev) =>
			prev.map((setting) =>
				setting.id === id ? { ...setting, enabled: !setting.enabled } : setting,
			),
		);
	};

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<nav className="nav" aria-label="Navegación principal">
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
						active
					/>
				</nav>
			</nav>
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Configuración</h1>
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
					className="settings-tabs"
					role="tablist"
					aria-label="Secciones de configuración"
					style={{
						display: "flex",
						gap: "var(--space-2)",
						marginBottom: "var(--space-6)",
						borderBottom: "1px solid var(--border-subtle)",
						paddingBottom: "var(--space-2)",
					}}
				>
					<button
						className="settings-tab active"
						role="tab"
						aria-selected="true"
						aria-controls="panel-privacy"
						id="tab-privacy"
						style={{
							padding: "var(--space-2) var(--space-4)",
							border: "none",
							background: "var(--accent-calm-light)",
							color: "var(--accent-calm)",
							fontSize: "var(--text-sm)",
							fontWeight: 500,
							borderRadius: "var(--radius-md)",
							cursor: "pointer",
							transition: "all 150ms ease",
							minHeight: 44,
						}}
						type="button"
					>
						Privacidad y Memoria
					</button>
					<button
						className="settings-tab"
						role="tab"
						aria-selected="false"
						aria-controls="panel-voice"
						id="tab-voice"
						style={{
							padding: "var(--space-2) var(--space-4)",
							border: "none",
							background: "transparent",
							color: "var(--text-secondary)",
							fontSize: "var(--text-sm)",
							fontWeight: 500,
							borderRadius: "var(--radius-md)",
							cursor: "pointer",
							transition: "all 150ms ease",
							minHeight: 44,
						}}
						type="button"
					>
						Voz
					</button>
					<button
						className="settings-tab"
						role="tab"
						aria-selected="false"
						aria-controls="panel-general"
						id="tab-general"
						style={{
							padding: "var(--space-2) var(--space-4)",
							border: "none",
							background: "transparent",
							color: "var(--text-secondary)",
							fontSize: "var(--text-sm)",
							fontWeight: 500,
							borderRadius: "var(--radius-md)",
							cursor: "pointer",
							transition: "all 150ms ease",
							minHeight: 44,
						}}
						type="button"
					>
						General
					</button>
				</div>

				<StorageSettings
					value={activeStorage}
					onChange={setActiveStorage}
					options={STORAGE_OPTIONS}
				/>
				<DataCategoriesSettings
					categories={dataCategories}
					onToggle={toggleDataCategory}
				/>
				<MemorySettings
					settings={memorySettings}
					onToggle={toggleMemorySetting}
				/>
			</main>
		</div>
	);
}
