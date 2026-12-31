import type React from "react";
import { useState } from "react";
import { PrivacySettings } from "./PrivacySettings";
import { STTSettings } from "./STTSettings";
import { TTSSettings } from "./TTSSettings";
import { WakewordSettings } from "./WakewordSettings";
import { HomeIcon, MicIcon, ShieldIcon } from "./icons";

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

export function SettingsVoice() {
	const [activeTab, setActiveTab] = useState<
		"stt" | "tts" | "wakeword" | "privacy"
	>("stt");
	const [sttProvider, setSttProvider] = useState("whisper-local");
	const [sttModel, setSttModel] = useState("base");
	const [sttLanguage, setSttLanguage] = useState("es");
	const [sttProcessOnDevice, setSttProcessOnDevice] = useState(true);
	const [ttsVolume, setTtsVolume] = useState(0.8);
	const [ttsRate, setTtsRate] = useState(1.0);
	const [ttsVoice, setTtsVoice] = useState("carlos");
	const [wakewordEnabled, setWakewordEnabled] = useState(false);
	const [wakewordSensitivity, setWakewordSensitivity] = useState(0.5);
	const [wakewordPhrase, setWakewordPhrase] = useState("Hey Gentle");
	const [storeTranscripts, setStoreTranscripts] = useState(false);
	const [autoDeleteDays, setAutoDeleteDays] = useState(30);
	const [shareAnonymized, setShareAnonymized] = useState(false);

	const tabs = [
		{ id: "stt", label: "Reconocimiento (STT)" },
		{ id: "tts", label: "Síntesis (TTS)" },
		{ id: "wakeword", label: "Palabra de Activación" },
		{ id: "privacy", label: "Privacidad" },
	];

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<nav className="nav" aria-label="Navegación principal">
					<NavItem
						href="/settings"
						icon={<HomeIcon />}
						label="Inicio"
						active={false}
					/>
					<NavItem
						href="/settings/voice"
						icon={<MicIcon />}
						label="Voz"
						active={true}
					/>
					<NavItem
						href="/settings/privacy"
						icon={<ShieldIcon />}
						label="Privacidad"
						active={false}
					/>
				</nav>
			</nav>
			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Configuración de Voz</h1>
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
					aria-label="Configuración de voz"
					style={{
						display: "flex",
						gap: "var(--space-2)",
						marginBottom: "var(--space-6)",
						borderBottom: "1px solid var(--border-subtle)",
						paddingBottom: "var(--space-2)",
					}}
				>
					{tabs.map((tab) => (
						<button
							key={tab.id}
							className={`settings-tab ${activeTab === tab.id ? "active" : ""}`}
							role="tab"
							aria-selected={activeTab === tab.id}
							aria-controls={`panel-${tab.id}`}
							id={`tab-${tab.id}`}
							style={{
								padding: "var(--space-2) var(--space-4)",
								border: "none",
								background:
									activeTab === tab.id
										? "var(--accent-calm-light)"
										: "transparent",
								color:
									activeTab === tab.id
										? "var(--accent-calm)"
										: "var(--text-secondary)",
								fontSize: "var(--text-sm)",
								fontWeight: 500,
								borderRadius: "var(--radius-md)",
								cursor: "pointer",
								transition: "all 150ms ease",
								minHeight: 44,
							}}
							onClick={() => setActiveTab(tab.id as typeof activeTab)}
							type="button"
						>
							{tab.label}
						</button>
					))}
				</div>

				{activeTab === "stt" && (
					<STTSettings
						value={sttProvider}
						onChange={setSttProvider}
						model={sttModel}
						onModelChange={setSttModel}
						language={sttLanguage}
						onLanguageChange={setSttLanguage}
						processOnDevice={sttProcessOnDevice}
						onProcessOnDeviceChange={setSttProcessOnDevice}
					/>
				)}
				{activeTab === "tts" && (
					<TTSSettings
						volume={ttsVolume}
						onVolumeChange={setTtsVolume}
						rate={ttsRate}
						onRateChange={setTtsRate}
						voice={ttsVoice}
						onVoiceChange={setTtsVoice}
					/>
				)}
				{activeTab === "wakeword" && (
					<WakewordSettings
						enabled={wakewordEnabled}
						onEnabledChange={setWakewordEnabled}
						sensitivity={wakewordSensitivity}
						onSensitivityChange={setWakewordSensitivity}
						phrase={wakewordPhrase}
						onPhraseChange={setWakewordPhrase}
					/>
				)}
				{activeTab === "privacy" && (
					<PrivacySettings
						storeTranscripts={storeTranscripts}
						onStoreTranscriptsChange={setStoreTranscripts}
						autoDeleteDays={autoDeleteDays}
						onAutoDeleteDaysChange={setAutoDeleteDays}
						shareAnonymized={shareAnonymized}
						onShareAnonymizedChange={setShareAnonymized}
					/>
				)}
			</main>
		</div>
	);
}
