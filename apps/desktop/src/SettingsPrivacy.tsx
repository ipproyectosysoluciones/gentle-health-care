import type React from "react";
import { useState } from "react";
import { BreaksTabs } from "./BreaksTabs";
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

interface StorageSettingsProps {
	value: string;
	onChange: (value: string) => void;
	options: {
		id: string;
		name: string;
		icon: string;
		description: string;
		features: string[];
		current: boolean;
	}[];
}

interface DataCategory {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

interface MemorySetting {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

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

const STORAGE_OPTIONS: StorageSettingsProps["options"] = [
	{
		id: "engram",
		name: "Estrés actual",
		icon: "🧠",
		description: "Estrés acumulado y nivel general",
		features: [
			"Indicador de estrés",
			"Puntuación del 0 al 100",
			"Recomendaciones personalizadas",
		],
		current: true,
	},
	{
		id: "energía",
		name: "Energía",
		icon: "⚡",
		description: "Nivel de energía disponible",
		features: ["Nivel de energía", "Tiempo de actividad", "Descanso adecuado"],
		current: false,
	},
	{
		id: "carga_laboral",
		name: "Carga laboral",
		icon: "💼",
		description: "Intensidad y volumen de trabajo",
		features: [
			"Horas de trabajo",
			"Tareas pendientes",
			"Equilibrio vida-trabajo",
		],
		current: false,
	},
];

const DATA_CATEGORIES: DataCategory[] = [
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

const MEMORY_SETTINGS: MemorySetting[] = [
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
				>
					<BreaksTabs
						tabs={DATA_CATEGORIES}
						activeTab={activeStorage}
						onChange={setActiveStorage}
					/>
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
