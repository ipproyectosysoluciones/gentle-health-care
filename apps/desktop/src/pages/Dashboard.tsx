import React, { useState, useEffect, useCallback } from "react";
import { BurnoutAction } from "../BurnoutAction";
import { BurnoutIndicator } from "../BurnoutIndicator";
import { BurnoutRiskGauge } from "../BurnoutRiskGauge";
import { StatCard } from "../StatCard";
import { TrendCard } from "../TrendCard";
import { CheckInModal } from "../components/CheckInModal";
import { useAppContext } from "../context/AppContext";
import {
	useActiveBreak,
	useBurnoutRisk,
	useLatestCheckin,
	usePreferences,
} from "../hooks/useTauriApi";
import {
	ChartIcon,
	ClockIcon,
	HomeIcon,
	MessageIcon,
	MicIcon,
	NavItem,
	SettingsIcon,
	ShieldIcon,
} from "../icons";
import type { BurnoutIndicators } from "../lib/api-client";

const EMOTIONAL_STATES = [
	{ value: "very_low", label: "Muy bajo", icon: "😔" },
	{ value: "low", label: "Bajo", icon: "😕" },
	{ value: "neutral", label: "Neutral", icon: "😐" },
	{ value: "good", label: "Bueno", icon: "😊" },
	{ value: "very_good", label: "Muy bueno", icon: "😄" },
];

const ACTIONS = [
	{
		icon: "⏸️",
		name: "Programar pausas",
		description:
			"Tu carga laboral está alta. Programa micro-pausas cada 90 min.",
		primary: true,
	},
	{
		icon: "🧘",
		name: "Respiración guiada",
		description: "Reduce el estrés sostenido con ejercicios de 3 minutos.",
		primary: true,
	},
	{
		icon: "💬",
		name: "Hablar con Gentle",
		description:
			"Conversa sobre tus preocupaciones y recibe apoyo personalizado.",
		primary: false,
	},
	{
		icon: "📊",
		name: "Ver informe detallado",
		description:
			"Análisis completo de tendencias y recomendaciones personalizadas.",
		primary: false,
	},
];

const getRiskLabel = (level: string) => {
	if (level === "low") return "Riesgo Bajo";
	if (level === "moderate") return "Riesgo Moderado";
	if (level === "high") return "Riesgo Alto";
	if (level === "critical") return "Riesgo Crítico";
	return level;
};

const riskLevelToNumber = (level: string): number => {
	switch (level) {
		case "low":
			return 20;
		case "moderate":
			return 50;
		case "high":
			return 75;
		case "critical":
			return 95;
		default:
			return 0;
	}
};

const getEmotionLabel = (state: string) => {
	const labels: Record<string, string> = {
		very_low: "Muy bajo",
		low: "Bajo",
		neutral: "Neutral",
		good: "Bueno",
		very_good: "Muy bueno",
	};
	return labels[state] || state;
};

const getEmotionIcon = (state: string) => {
	const icons: Record<string, string> = {
		very_low: "😔",
		low: "😕",
		neutral: "😐",
		good: "😊",
		very_good: "😄",
	};
	return icons[state] || "😐";
};

const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

export function Dashboard() {
	const { user, openCheckInModal, refreshUser } = useAppContext();
	const {
		data: latestCheckin,
		loading: checkinLoading,
		refetch: refetchCheckin,
	} = useLatestCheckin(user?.id || "");
	const {
		data: activeBreak,
		loading: breakLoading,
		refetch: refetchBreak,
	} = useActiveBreak(user?.id || "");
	const {
		data: burnoutRisk,
		loading: burnoutLoading,
		refetch: refetchBurnout,
	} = useBurnoutRisk(user?.id || "");
	const { data: preferences } = usePreferences(user?.id || "");

	const refreshAll = () => {
		refreshUser();
	};

	if (!user) {
		return <div className="loading-screen">Cargando...</div>;
	}

	const indicators: BurnoutIndicators = burnoutRisk?.indicators ?? {
		low_energy: false,
		high_stress: false,
		very_low_emotion: false,
		low_emotion: false,
		high_stress_sustained: false,
	};

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Gentle Health Care</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() =>
							window.dispatchEvent(new CustomEvent("open-checkin"))
						}
					>
						Nuevo Check-in
					</button>
					<div className="topbar-user">
						<div className="theme-toggle" aria-label="Cambiar tema">
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<title>Icono del tema</title>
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
						</div>
						<div className="user-avatar-small" aria-hidden="true">
							{user?.nombre_visual?.charAt(0).toUpperCase() || "U"}
						</div>
					</div>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					<section className="dashboard-section">
						<div className="dashboard-header">
							<h2>Bienvenido, {user?.nombre_visual}</h2>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() =>
									window.dispatchEvent(new CustomEvent("open-checkin"))
								}
							>
								Nuevo Check-in
							</button>
						</div>

						<div className="dashboard-grid">
							{/* Latest Check-in Card */}
							<div className="card checkin-card">
								<h3>Último Check-in</h3>
								{latestCheckin ? (
									<div className="checkin-summary">
										<div className="emotion-badge">
											<span className="emotion-icon">
												{getEmotionIcon(latestCheckin.estado_emocional)}
											</span>
											<span>
												{getEmotionLabel(latestCheckin.estado_emocional)}
											</span>
										</div>
										<div className="checkin-metrics">
											<div className="metric">
												<span className="metric-label">Energía</span>
												<span className="metric-value">
													{latestCheckin.nivel_energia}/10
												</span>
											</div>
											<div className="metric">
												<span className="metric-label">Estrés</span>
												<span className="metric-value">
													{latestCheckin.nivel_estres}/10
												</span>
											</div>
										</div>
										{latestCheckin.comentario && (
											<p className="checkin-notes">
												{latestCheckin.comentario}
											</p>
										)}
										<time className="checkin-time">
											{formatDate(latestCheckin.fecha_hora)}
										</time>
									</div>
								) : (
									<p className="empty-state">
										No hay check-ins aún. ¡Haz tu primero!
									</p>
								)}
							</div>

							{/* Active Break Card */}
							<div className="card break-card">
								<h3>Pausa Activa</h3>
								{activeBreak ? (
									<div className="active-break">
										<div className="break-type">{activeBreak.tipo}</div>
										<div className="break-timer">
											{activeBreak.duracion_minutos} min
										</div>
										<button
											type="button"
											className="btn btn-secondary"
											onClick={() => {}}
										>
											Completar pausa
										</button>
									</div>
								) : (
									<div className="break-options">
										<p>No hay pausa activa</p>
										<div className="break-buttons">
											<button
												type="button"
												className="btn btn-outline"
												onClick={() => {}}
											>
												Micro (2 min)
											</button>
											<button
												type="button"
												className="btn btn-outline"
												onClick={() => {}}
											>
												Corta (10 min)
											</button>
											<button
												type="button"
												className="btn btn-outline"
												onClick={() => {}}
											>
												Larga (30 min)
											</button>
										</div>
									</div>
								)}
							</div>

							{/* Burnout Risk Card */}
							<div className="card burnout-card">
								<h3>Riesgo de Burnout</h3>
								{burnoutRisk ? (
									<div className="burnout-assessment">
										<BurnoutRiskGauge
											riskLevel={riskLevelToNumber(burnoutRisk.risk_level)}
										/>
										<div className="indicators-section">
											{indicators.low_energy && (
												<BurnoutIndicator
													name="Energía baja"
													value={indicators.low_energy ? 100 : 0}
													color="var(--accent-amber)"
													description="Nivel de energía ≤ 3"
													icon={<span>⚡</span>}
												/>
											)}
											{indicators.high_stress && (
												<BurnoutIndicator
													name="Estrés alto"
													value={indicators.high_stress ? 100 : 0}
													color="var(--accent-rose)"
													description="Nivel de estrés ≥ 7"
													icon={<span>😰</span>}
												/>
											)}
											{indicators.very_low_emotion && (
												<BurnoutIndicator
													name="Emoción muy baja"
													value={indicators.very_low_emotion ? 100 : 0}
													color="var(--accent-rose)"
													description="Estado emocional: very_low"
													icon={<span>😔</span>}
												/>
											)}
											{indicators.low_emotion && (
												<BurnoutIndicator
													name="Emoción baja"
													value={indicators.low_emotion ? 100 : 0}
													color="var(--accent-amber)"
													description="Estado emocional: low"
													icon={<span>😕</span>}
												/>
											)}
											{indicators.high_stress_sustained && (
												<BurnoutIndicator
													name="Estrés sostenido"
													value={indicators.high_stress_sustained ? 100 : 0}
													color="var(--accent-rose)"
													description="Estrés ≥ 7 por 3+ días"
													icon={<span>⏱️</span>}
												/>
											)}
										</div>
										<div className="recommended-actions">
											<h4>Acciones recomendadas</h4>
											<ul>
												{burnoutRisk?.recommended_actions?.map((action, i) => (
													<li key={action}>{action}</li>
												))}
											</ul>
										</div>
									</div>
								) : (
									<p className="empty-state">Evaluando riesgo...</p>
								)}
							</div>
						</div>
					</section>

					<section className="dashboard-section">
						<h2>Accesos rápidos</h2>
						<div className="quick-actions">
							<button
								type="button"
								className="action-card"
								onClick={() => {
									window.location.href = "/tracking";
								}}
							>
								<span className="action-icon">📊</span>
								<span>Monitor de estrés</span>
							</button>
							<button
								type="button"
								className="action-card"
								onClick={() => {
									window.location.href = "/breaks";
								}}
							>
								<span className="action-icon">☕</span>
								<span>Pausas activas</span>
							</button>
							<button
								type="button"
								className="action-card"
								onClick={() => {
									window.location.href = "/exercises";
								}}
							>
								<span className="action-icon">💪</span>
								<span>Ejercicios impostor</span>
							</button>
							<button
								type="button"
								className="action-card"
								onClick={() => {
									window.location.href = "/reflections";
								}}
							>
								<span className="action-icon">📝</span>
								<span>Reflexiones</span>
							</button>
							<button
								type="button"
								className="action-card"
								onClick={() => {
									window.location.href = "/settings";
								}}
							>
								<span className="action-icon">⚙️</span>
								<span>Configuración</span>
							</button>
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
