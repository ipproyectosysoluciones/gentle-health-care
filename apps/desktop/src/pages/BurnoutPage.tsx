import React, { useState, useEffect } from "react";
import { BurnoutAction } from "../BurnoutAction";
import { BurnoutIndicator } from "../BurnoutIndicator";
import { BurnoutRiskGauge } from "../BurnoutRiskGauge";
import { useAppContext } from "../context/AppContext";
import { useBurnoutRisk } from "../hooks/useTauriApi";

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

const getRiskColor = (level: string) => {
	if (level === "low") return "var(--accent-green)";
	if (level === "moderate") return "var(--accent-amber)";
	if (level === "high") return "var(--accent-rose)";
	if (level === "critical") return "var(--accent-rose)";
	return "var(--accent-calm)";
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

const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

export function BurnoutPage() {
	const { user } = useAppContext();
	const {
		data: burnoutRisk,
		loading,
		refetch,
	} = useBurnoutRisk(user?.id || "");

	if (!user) return <div className="loading-screen">Cargando...</div>;

	const indicators = burnoutRisk?.indicators || {};

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Prevención de Burnout</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => refetch()}
					>
						Reevaluar
					</button>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					{/* Risk Gauge */}
					<div className="card burnout-gauge-card">
						<h2>Evaluación de Riesgo de Burnout</h2>
						{burnoutRisk ? (
							<div className="burnout-gauge-container">
								<BurnoutRiskGauge
									riskLevel={riskLevelToNumber(burnoutRisk.risk_level)}
								/>
								<div className="risk-label">
									<span className={`risk-level ${burnoutRisk.risk_level}`}>
										{getRiskLabel(burnoutRisk.risk_level)}
									</span>
									<p className="assessed-at">
										Evaluado: {formatDate(burnoutRisk.assessed_at)}
									</p>
								</div>
							</div>
						) : (
							<div className="loading-gauge">Evaluando riesgo...</div>
						)}
					</div>

					{/* Indicators */}
					<div className="card">
						<h2>Indicadores de riesgo</h2>
						<div className="indicators-grid">
							{/* Low Energy */}
							<BurnoutIndicator
								name="Energía baja"
								value={burnoutRisk?.indicators?.low_energy ? 100 : 0}
								color="var(--accent-amber)"
								description="Nivel de energía ≤ 3 en check-ins recientes"
								icon={<span>⚡</span>}
								active={!!burnoutRisk?.indicators?.low_energy}
							/>
							{/* High Stress */}
							<BurnoutIndicator
								name="Estrés alto"
								value={burnoutRisk?.indicators?.high_stress ? 100 : 0}
								color="var(--accent-rose)"
								description="Nivel de estrés ≥ 7 en check-ins recientes"
								icon={<span>😰</span>}
								active={!!burnoutRisk?.indicators?.high_stress}
							/>
							{/* Very Low Emotion */}
							<BurnoutIndicator
								name="Emoción muy baja"
								value={burnoutRisk?.indicators?.very_low_emotion ? 100 : 0}
								color="var(--accent-rose)"
								description="Estado emocional: very_low detectado"
								icon={<span>😔</span>}
								active={!!burnoutRisk?.indicators?.very_low_emotion}
							/>
							{/* Low Emotion */}
							<BurnoutIndicator
								name="Emoción baja"
								value={burnoutRisk?.indicators?.low_emotion ? 100 : 0}
								color="var(--accent-amber)"
								description="Estado emocional: low detectado"
								icon={<span>😕</span>}
								active={!!burnoutRisk?.indicators?.low_emotion}
							/>
							{/* High Stress Sustained */}
							<BurnoutIndicator
								name="Estrés sostenido"
								value={burnoutRisk?.indicators?.high_stress_sustained ? 100 : 0}
								color="var(--accent-rose)"
								description="Estrés ≥ 7 durante 3+ días en los últimos 30 días"
								icon={<span>⏱️</span>}
								active={!!burnoutRisk?.indicators?.high_stress_sustained}
							/>
						</div>
					</div>

					{/* Recommended Actions */}
					<div className="card">
						<h2>Acciones recomendadas</h2>
						<div className="actions-grid">
							{burnoutRisk?.recommended_actions?.map((action, i) => (
								<BurnoutAction
									key={action}
									icon={ACTIONS[i]?.icon || "📋"}
									name={action}
									description="Acción recomendada basada en tu perfil de riesgo"
									primary={i < 2}
									onClick={() => {
										console.log("Action clicked:", action);
									}}
								/>
							))}
						</div>
					</div>

					{/* Risk History */}
					<div className="card">
						<h2>Historial de riesgo</h2>
						<p className="empty-state">
							El historial de evaluaciones de riesgo estará disponible
							próximamente.
						</p>
					</div>
				</div>
			</main>
		</div>
	);
}
