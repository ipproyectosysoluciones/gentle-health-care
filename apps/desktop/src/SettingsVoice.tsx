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