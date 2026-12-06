import type React from "react";
import { useState } from "react";

interface StorageOption {
	id: string;
	name: string;
	icon: string;
	description: string;
	features: string[];
	current: boolean;
}

const STORAGE_OPTIONS: StorageOption[] = [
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

interface DataCategory {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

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

interface MemorySetting {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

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
			<aside
				className="sidebar"
				role="navigation"
				aria-label="Navegación principal"
			>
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
			</aside>

			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Configuración</h1>
					<div className="topbar-actions">
						<button className="btn btn-ghost btn-sm" aria-label="Tema">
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
					>
						General
					</button>
				</div>

				<article
					className="section-card"
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h2
						className="section-title"
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							marginBottom: "var(--space-1)",
						}}
					>
						Almacenamiento de Datos
					</h2>
					<p
						className="section-desc"
						style={{
							color: "var(--text-secondary)",
							marginBottom: "var(--space-5)",
						}}
					>
						Elige dónde se guardan tus datos de check-ins, conversaciones y
						preferencias. Engram es local-first; PostgreSQL permite
						sincronización entre dispositivos.
					</p>
					<div
						className="storage-comparison"
						role="radiogroup"
						aria-label="Tipo de almacenamiento"
						style={{
							display: "grid",
							gridTemplateColumns: "1fr 1fr",
							gap: "var(--space-4)",
							marginTop: "var(--space-4)",
						}}
					>
						{STORAGE_OPTIONS.map((option) => (
							<article
								key={option.id}
								className={`storage-card ${activeStorage === option.id ? "active" : ""}`}
								aria-checked={activeStorage === option.id}
								style={{
									background: "var(--bg-primary)",
									border: `1px solid ${activeStorage === option.id ? "var(--accent-calm)" : "var(--border-subtle)"}`,
									borderRadius: "var(--radius-md)",
									padding: "var(--space-4)",
									boxShadow:
										activeStorage === option.id
											? "0 0 0 2px var(--accent-calm-light)"
											: "none",
								}}
								onClick={() => setActiveStorage(option.id)}
								onKeyPress={(e) => {
									if (e.key === "Enter" || e.key === " ") {
										e.preventDefault();
										setActiveStorage(option.id);
									}
								}}
							>
								<div
									className="storage-card-header"
									style={{
										display: "flex",
										alignItems: "center",
										gap: "var(--space-2)",
										marginBottom: "var(--space-3)",
									}}
								>
									<div
										className="storage-icon"
										style={{
											width: 40,
											height: 40,
											borderRadius: "var(--radius-md)",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											fontSize: "1.25rem",
											background:
												activeStorage === option.id
													? "var(--accent-calm-light)"
													: "var(--bg-tertiary)",
											color:
												activeStorage === option.id
													? "var(--accent-calm)"
													: "var(--text-secondary)",
										}}
										aria-hidden="true"
									>
										{option.icon}
									</div>
									<div
										className="storage-card-title"
										style={{ fontWeight: 600 }}
									>
										{option.name}
									</div>
									{option.current && (
										<span
											className="storage-badge"
											style={{
												marginLeft: "auto",
												fontSize: "var(--text-xs)",
												padding: "2px 8px",
												borderRadius: "var(--radius-full)",
												background: "var(--accent-calm-light)",
												color: "var(--accent-calm)",
											}}
										>
											Actual
										</span>
									)}
								</div>
								<ul
									className="storage-features"
									style={{
										listStyle: "none",
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									{option.features.map((feature, i) => (
										<li
											key={i}
											style={{
												padding: "var(--space-2) 0",
												display: "flex",
												alignItems: "center",
												gap: "var(--space-2)",
											}}
										>
											<span
												style={{
													color: "var(--accent-green)",
													fontWeight: 600,
												}}
											>
												✓
											</span>
											{feature}
										</li>
									))}
								</ul>
							</article>
						))}
					</div>
				</article>

				<article
					className="section-card"
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h2
						className="section-title"
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							marginBottom: "var(--space-1)",
						}}
					>
						Datos que se Almacenan
					</h2>
					<p
						className="section-desc"
						style={{
							color: "var(--text-secondary)",
							marginBottom: "var(--space-5)",
						}}
					>
						Controla qué categorías de datos se guardan. Desactivar una opción
						elimina datos existentes de esa categoría.
					</p>
					{dataCategories.map((category) => (
						<div
							key={category.id}
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
								borderBottom: "1px solid var(--border-subtle)",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									{category.label}
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									{category.description}
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked={category.enabled}
									onChange={() => toggleDataCategory(category.id)}
									style={{ opacity: 0, width: 0, height: 0 }}
								/>
								<span
									className="toggle-slider"
									style={{
										position: "absolute",
										cursor: "pointer",
										top: 0,
										left: 0,
										right: 0,
										bottom: 0,
										background: category.enabled
											? "var(--accent-calm)"
											: "var(--bg-tertiary)",
										border: `1px solid ${category.enabled ? "var(--accent-calm)" : "var(--border-subtle)"}`,
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
					))}
				</article>

				<article
					className="section-card"
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h2
						className="section-title"
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							marginBottom: "var(--space-1)",
						}}
					>
						Memoria y Contexto (Engram)
					</h2>
					<p
						className="section-desc"
						style={{
							color: "var(--text-secondary)",
							marginBottom: "var(--space-5)",
						}}
					>
						Gestiona qué recuerda Gentle entre sesiones para personalizar el
						acompañamiento.
					</p>
					{memorySettings.map((setting) => (
						<div
							key={setting.id}
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
								borderBottom: "1px solid var(--border-subtle)",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									{setting.label}
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									{setting.description}
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked={setting.enabled}
									onChange={() => toggleMemorySetting(setting.id)}
									style={{ opacity: 0, width: 0, height: 0 }}
								/>
								<span
									className="toggle-slider"
									style={{
										position: "absolute",
										cursor: "pointer",
										top: 0,
										left: 0,
										right: 0,
										bottom: 0,
										background: setting.enabled
											? "var(--accent-calm)"
											: "var(--bg-tertiary)",
										border: `1px solid ${setting.enabled ? "var(--accent-calm)" : "var(--border-subtle)"}`,
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
					))}
				</article>

				<article
					className="section-card"
					style={{
						background: "var(--bg-secondary)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-lg)",
						padding: "var(--space-6)",
						marginBottom: "var(--space-6)",
						borderTop: "2px solid var(--accent-rose)",
					}}
				>
					<h3
						className="danger-title"
						style={{
							fontSize: "var(--text-lg)",
							fontWeight: 600,
							color: "var(--accent-rose)",
							marginBottom: "var(--space-1)",
						}}
					>
						⚠️ Zona de Peligro
					</h3>
					<p
						className="danger-desc"
						style={{
							color: "var(--text-secondary)",
							marginBottom: "var(--space-4)",
						}}
					>
						Estas acciones son irreversibles. Los datos eliminados no se pueden
						recuperar.
					</p>
					<div
						className="danger-actions"
						style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}
					>
						<button
							className="btn btn-ghost"
							type="button"
							style={{
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "var(--space-2)",
								padding: "var(--space-2) var(--space-4)",
								borderRadius: "var(--radius-md)",
								fontSize: "var(--text-sm)",
								fontWeight: 500,
								border: "none",
								cursor: "pointer",
								transition: "all 150ms ease",
								minHeight: 44,
								background: "transparent",
								color: "var(--text-secondary)",
							}}
						>
							Exportar todos mis datos (JSON)
						</button>
						<button
							className="btn btn-danger"
							type="button"
							style={{
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "var(--space-2)",
								padding: "var(--space-2) var(--space-4)",
								borderRadius: "var(--radius-md)",
								fontSize: "var(--text-sm)",
								fontWeight: 500,
								border: "none",
								cursor: "pointer",
								transition: "all 150ms ease",
								minHeight: 44,
								background: "var(--accent-rose)",
								color: "white",
							}}
						>
							Eliminar mi cuenta y todos los datos
						</button>
					</div>
				</article>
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
			<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 1-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H21a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82-.33H3a2 2 0 0 0-2-2V7a2 2 0 0 0 2-2h.09a1.65 1.65 0 0 1 .33-1.82l-.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 1 1.82-.33H17a2 2 0 0 0 2-2v-.09a1.65 1.65 0 0 1-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 1-1.82.33H5a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06.06a1.65 1.65 0 0 1-1.82.33H3a2 2 0 0 0-2 2v.09a1.65 1.65 0 0 1-.33 1.82l-.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 1 1.82.33H7" />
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
