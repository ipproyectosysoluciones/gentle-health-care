import type React from "react";
import { useEffect, useRef, useState } from "react";

export function SettingsVoice() {
	const [activeTab, setActiveTab] = useState<
		"stt" | "tts" | "wakeword" | "privacy"
	>("stt");
	const [sttSpeed, setSttSpeed] = useState(1.0);
	const [ttsVolume, setTtsVolume] = useState(0.8);
	const [wakewordSensitivity, setWakewordSensitivity] = useState(0.5);
	const [listening, setListening] = useState(false);
	const [speaking, setSpeaking] = useState(false);
	const waveformRef = useRef<HTMLDivElement>(null);
	const wakewordWaveformRef = useRef<HTMLDivElement>(null);

	const tabs = [
		{ id: "stt", label: "Reconocimiento (STT)" },
		{ id: "tts", label: "Síntesis (TTS)" },
		{ id: "wakeword", label: "Wake Word" },
		{ id: "privacy", label: "Privacidad" },
	];

	const createWaveform = (ref: React.RefObject<HTMLDivElement>) => {
		if (!ref.current || ref.current.children.length > 0) return;
		for (let i = 0; i < 32; i++) {
			const bar = document.createElement("div");
			bar.className = "waveform-bar";
			bar.style.height = "15%";
			bar.style.animationDelay = `${i * 30}ms`;
			ref.current?.appendChild(bar);
		}
	};

	const animateWaveform = (
		ref: React.RefObject<HTMLDivElement>,
		active: boolean,
	) => {
		if (!active || !ref.current) return;
		const bars = ref.current.querySelectorAll(".waveform-bar");
		bars.forEach((bar: Element) => {
			const h = 15 + Math.random() * 70;
			(bar as HTMLElement).style.height = `${h}%`;
		});
		requestAnimationFrame(() => animateWaveform(ref, active));
	};

	useEffect(() => {
		createWaveform(waveformRef);
		createWaveform(wakewordWaveformRef);
	}, []);

	useEffect(() => {
		if (listening) animateWaveform(waveformRef, true);
		if (speaking) animateWaveform(wakewordWaveformRef, true);
	}, [listening, speaking]);

	const handleMicClick = () => {
		if (listening) {
			setListening(false);
			setTimeout(() => {
				setSpeaking(true);
				setTimeout(() => setSpeaking(false), 2000);
			}, 500);
		} else {
			setListening(true);
		}
	};

	const handleTtsTest = () => {
		setSpeaking(true);
		if ("speechSynthesis" in window) {
			const utterance = new SpeechSynthesisUtterance(
				"Hola, soy Gentle. ¿En qué puedo ayudarte hoy?",
			);
			utterance.lang = "es-ES";
			utterance.rate = 1.0;
			utterance.onend = () => setSpeaking(false);
			speechSynthesis.speak(utterance);
		} else {
			setTimeout(() => setSpeaking(false), 2000);
		}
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
					<NavItem href="/voice" icon={<MicIcon />} label="Voz" active />
					<NavItem
						href="/settings"
						icon={<SettingsIcon />}
						label="Configuración"
					/>
				</nav>
			</aside>

			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Compañero de Voz</h1>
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
						>
							{tab.label}
						</button>
					))}
				</div>

				{activeTab === "stt" && (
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
							Motor de Reconocimiento
						</h2>
						<p
							className="section-desc"
							style={{
								color: "var(--text-secondary)",
								marginBottom: "var(--space-5)",
							}}
						>
							Elige el modelo STT. Los modelos locales procesan todo en tu
							dispositivo; las APIs ofrecen mayor precisión pero requieren
							conexión.
						</p>
						<div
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
									Proveedor STT
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Motor de reconocimiento de voz
								</div>
							</div>
							<select
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									minWidth: 300,
								}}
							>
								<option value="whisper-local">
									Whisper.cpp (Local, Privado, Offline) - Recomendado
								</option>
								<option value="whisper-api">
									OpenAI Whisper API (Alta precisión, Requiere red)
								</option>
								<option value="vosk">
									Vosk (Ligero, Offline, Multilingüe)
								</option>
								<option value="speech-recognition">
									Web Speech API (Navegador, Requiere red)
								</option>
							</select>
						</div>
						<div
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
									Modelo Whisper
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Tamaño del modelo (más grande = más preciso, más lento)
								</div>
							</div>
							<select
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									minWidth: 300,
								}}
							>
								<option value="tiny">
									Tiny (39 MB, ~Rápido, Precisión básica)
								</option>
								<option value="base">
									Base (74 MB, Rápido, Buena precisión)
								</option>
								<option value="small">
									Small (244 MB, Medio, Alta precisión)
								</option>
								<option value="medium">
									Medium (769 MB, Lento, Muy alta precisión)
								</option>
								<option value="large">
									Large (1.5 GB, Muy lento, Máxima precisión)
								</option>
							</select>
						</div>
						<div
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
									Idioma
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Idioma principal para transcripción
								</div>
							</div>
							<select
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									minWidth: 300,
								}}
							>
								<option value="es">Español</option>
								<option value="en">Inglés</option>
								<option value="auto">Auto-detectar</option>
							</select>
						</div>
						<div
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
									Procesar en dispositivo
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Nunca envía audio a servidores externos (requiere modelo
									local)
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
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
									Filtrado de ruido
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Reduce ruido de fondo antes de transcribir
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									Puntuación automática
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Añade puntos, comas y mayúsculas automáticamente
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
					</article>
				)}

				{activeTab === "tts" && (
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
							Motor de Síntesis
						</h2>
						<p
							className="section-desc"
							style={{
								color: "var(--text-secondary)",
								marginBottom: "var(--space-5)",
							}}
						>
							Elige cómo Gentle te habla. Los modelos locales garantizan
							privacidad total.
						</p>
						<div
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
									Proveedor TTS
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Motor de síntesis de voz
								</div>
							</div>
							<select
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									minWidth: 300,
								}}
							>
								<option value="piper">
									Piper (Local, Privado, Offline) - Recomendado
								</option>
								<option value="coqui">Coqui TTS (Calidad alta, Local)</option>
								<option value="edge">
									Microsoft Edge TTS (Muy natural, Requiere red)
								</option>
								<option value="web-speech">
									Web Speech API (Navegador, Básico)
								</option>
							</select>
						</div>
						<div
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
									Voz
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Selecciona la voz de Gentle
								</div>
							</div>
							<select
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									minWidth: 300,
								}}
							>
								<option value="es_ES-carlfm">
									Carlos (Español, Masculino, Calmado) - Recomendado
								</option>
								<option value="es_ES-female">
									María (Español, Femenino, Cálido)
								</option>
								<option value="en_US-lessac">Lessac (Inglés, Neutral)</option>
								<option value="en_US-amy">
									Amy (Inglés, Femenino, Profesional)
								</option>
							</select>
						</div>
						<div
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
									Velocidad
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									1.0 = normal, 0.5 = lento, 1.5 = rápido
								</div>
							</div>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "var(--space-3)",
								}}
							>
								<input
									type="range"
									min="0.5"
									max="1.5"
									step="0.1"
									value={sttSpeed}
									onChange={(e) =>
										setSttSpeed(Number.parseFloat(e.target.value))
									}
									style={{ flex: 1, maxWidth: 300 }}
								/>
								<span style={{ minWidth: 40, textAlign: "right" }}>
									{sttSpeed.toFixed(1)}x
								</span>
							</div>
						</div>
						<div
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
									Volumen
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Nivel de volumen de la voz
								</div>
							</div>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "var(--space-3)",
								}}
							>
								<input
									type="range"
									min="0"
									max="1"
									step="0.1"
									value={ttsVolume}
									onChange={(e) =>
										setTtsVolume(Number.parseFloat(e.target.value))
									}
									style={{ flex: 1, maxWidth: 300 }}
								/>
								<span style={{ minWidth: 40, textAlign: "right" }}>
									{Math.round(ttsVolume * 100)}%
								</span>
							</div>
						</div>
						<div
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
									Respuestas por voz automáticas
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Gentle responde por voz en el chat sin que lo pidas
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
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
										background: "var(--bg-tertiary)",
										border: "1px solid var(--border-subtle)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									Procesar en dispositivo
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Nunca envía texto a servidores externos para síntesis
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
					</article>
				)}

				{activeTab === "wakeword" && (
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
							Palabra de Activación
						</h2>
						<p
							className="section-desc"
							style={{
								color: "var(--text-secondary)",
								marginBottom: "var(--space-5)",
							}}
						>
							Configura la palabra que activa la escucha continua. Solo funciona
							con modelos locales compatibles.
						</p>
						<div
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
									Wake Word
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Palabra o frase para activar a Gentle
								</div>
							</div>
							<input
								type="text"
								value="Hey Gentle"
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									width: 300,
								}}
							/>
						</div>
						<div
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
									Sensibilidad
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Umbral de detección (alto = más sensible, más falsos
									positivos)
								</div>
							</div>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "var(--space-3)",
								}}
							>
								<input
									type="range"
									min="0.1"
									max="1.0"
									step="0.05"
									value={wakewordSensitivity}
									onChange={(e) =>
										setWakewordSensitivity(Number.parseFloat(e.target.value))
									}
									style={{ flex: 1, maxWidth: 300 }}
								/>
								<span style={{ minWidth: 40, textAlign: "right" }}>
									{wakewordSensitivity.toFixed(2)}
								</span>
							</div>
						</div>
						<div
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
									Escucha continua
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Mantiene micrófono activo para detectar wake word (consume más
									batería)
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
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
										background: "var(--bg-tertiary)",
										border: "1px solid var(--border-subtle)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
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
									Confirmación por voz
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Gentle dice "Sí?" al detectar la wake word
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									Timeout de sesión
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Segundos sin actividad antes de volver a escucha pasiva
								</div>
							</div>
							<input
								type="number"
								value="30"
								min="10"
								max="300"
								style={{
									padding: "var(--space-2) var(--space-3)",
									border: "1px solid var(--border-subtle)",
									borderRadius: "var(--radius-md)",
									background: "var(--bg-primary)",
									color: "var(--text-primary)",
									minHeight: 44,
									width: 100,
								}}
							/>
						</div>
					</article>
				)}

				{activeTab === "privacy" && (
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
							Privacidad de Voz
						</h2>
						<p
							className="section-desc"
							style={{
								color: "var(--text-secondary)",
								marginBottom: "var(--space-5)",
							}}
						>
							Controla cómo se manejan tus datos de audio y voz.
						</p>
						<div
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
									Almacenar grabaciones
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Guarda temporalmente audio para mejorar precisión (se elimina
									en 24h)
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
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
										background: "var(--bg-tertiary)",
										border: "1px solid var(--border-subtle)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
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
									Enviar métricas anónimas
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Ayuda a mejorar modelos con datos agregados y anonimizados
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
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
										background: "var(--bg-tertiary)",
										border: "1px solid var(--border-subtle)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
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
									Procesamiento 100% local
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Fuerza que todo STT/TTS ocurra en dispositivo (requiere
									modelos locales)
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
						<div
							className="setting-row"
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								padding: "var(--space-4) 0",
							}}
						>
							<div className="setting-info" style={{ flex: 1 }}>
								<div
									className="setting-label"
									style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
								>
									Eliminar audio al cerrar sesión
								</div>
								<div
									className="setting-desc"
									style={{
										fontSize: "var(--text-sm)",
										color: "var(--text-secondary)",
									}}
								>
									Limpia buffers y cachés de audio al salir de la app
								</div>
							</div>
							<label
								className="toggle"
								style={{ position: "relative", width: 56, height: 32 }}
							>
								<input
									type="checkbox"
									checked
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
										background: "var(--accent-calm)",
										border: "1px solid var(--accent-calm)",
										borderRadius: "var(--radius-full)",
										transition: "all 150ms ease",
									}}
								/>
							</label>
						</div>
					</article>
				)}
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
