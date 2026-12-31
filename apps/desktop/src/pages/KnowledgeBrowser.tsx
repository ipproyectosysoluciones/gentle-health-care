/**
 * KnowledgeBrowser — burnout patterns and personal insights via
 * psychology_patterns, plus sidecar check-in capture via psychology_checkin.
 * Spec: fase4-ecosystem T4 (S2). Degrades gracefully when the sidecar is
 * down: errors render inline, the page never crashes.
 */

import type React from "react";
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { usePsychology } from "../hooks/usePsychology";
import type { PsychologyCheckinInput } from "../lib/tauri-api";

const EMOTIONAL_STATES = [
	{ value: "very_low", label: "Muy bajo", icon: "😔" },
	{ value: "low", label: "Bajo", icon: "😕" },
	{ value: "neutral", label: "Neutral", icon: "😐" },
	{ value: "good", label: "Bueno", icon: "😊" },
	{ value: "very_good", label: "Muy bueno", icon: "😄" },
];

export function KnowledgeBrowser() {
	const { user } = useAppContext();

	const { patterns, checkin, loading, error, clearError } = usePsychology();

	const [patternsWindow, setPatternsWindow] = useState(14);
	const [patternsResult, setPatternsResult] = useState<string | null>(null);

	const [estadoEmocional, setEstadoEmocional] = useState("neutral");
	const [nivelEstres, setNivelEstres] = useState(5);
	const [nivelEnergia, setNivelEnergia] = useState(5);
	const [comentario, setComentario] = useState("");
	const [checkinId, setCheckinId] = useState<string | null>(null);

	const handleDetectPatterns = async () => {
		setPatternsResult(null);
		const result = await patterns(patternsWindow);
		if (result) setPatternsResult(result.result);
	};

	const handleCheckin = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user) return;
		setCheckinId(null);

		const input: PsychologyCheckinInput = {
			perfil_id: user.id,
			estado_emocional: estadoEmocional,
			nivel_estres: nivelEstres,
			nivel_energia: nivelEnergia,
		};
		if (comentario.trim()) input.comentario = comentario.trim();

		const result = await checkin(input);
		if (result?.ok) {
			setCheckinId(result.id);
			setComentario("");
		}
	};

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Conocimiento y patrones</h1>
			</header>

			<main className="main">
				{error && (
					<p role="alert" className="empty-state">
						Sidecar de psicología no disponible: {error}. El registro local de
						check-ins sigue funcionando.
					</p>
				)}

				<section className="card" aria-label="Patrones de burnout">
					<div className="card-header">
						<h2>Patrones de burnout</h2>
						<div className="topbar-actions">
							<select
								aria-label="Ventana de análisis"
								value={patternsWindow}
								onChange={(e) => setPatternsWindow(Number(e.target.value))}
							>
								<option value={14}>14 días</option>
								<option value={30}>30 días</option>
							</select>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => void handleDetectPatterns()}
								disabled={loading}
							>
								{loading ? "Analizando..." : "Detectar patrones"}
							</button>
						</div>
					</div>
					{patternsResult === null && !loading && (
						<p>
							Analiza tu historial de check-ins para detectar patrones de estrés
							sostenido, energía baja o riesgo de burnout.
						</p>
					)}
					{patternsResult !== null && (
						<p style={{ whiteSpace: "pre-wrap" }}>{patternsResult}</p>
					)}
				</section>

				<section className="card" aria-label="Registrar check-in en el sidecar">
					<div className="card-header">
						<h2>Registrar check-in</h2>
					</div>
					<form onSubmit={(e) => void handleCheckin(e)}>
						<div style={{ marginBottom: "0.75rem" }}>
							<label
								htmlFor="kb-estado"
								style={{ display: "block", marginBottom: "0.25rem" }}
							>
								Estado emocional
							</label>
							<select
								id="kb-estado"
								value={estadoEmocional}
								onChange={(e) => setEstadoEmocional(e.target.value)}
							>
								{EMOTIONAL_STATES.map((estado) => (
									<option key={estado.value} value={estado.value}>
										{estado.icon} {estado.label}
									</option>
								))}
							</select>
						</div>

						<div style={{ marginBottom: "0.75rem" }}>
							<label
								htmlFor="kb-estres"
								style={{ display: "block", marginBottom: "0.25rem" }}
							>
								Nivel de estrés: {nivelEstres}/10
							</label>
							<input
								id="kb-estres"
								type="range"
								min={1}
								max={10}
								value={nivelEstres}
								onChange={(e) => setNivelEstres(Number(e.target.value))}
							/>
						</div>

						<div style={{ marginBottom: "0.75rem" }}>
							<label
								htmlFor="kb-energia"
								style={{ display: "block", marginBottom: "0.25rem" }}
							>
								Nivel de energía: {nivelEnergia}/10
							</label>
							<input
								id="kb-energia"
								type="range"
								min={1}
								max={10}
								value={nivelEnergia}
								onChange={(e) => setNivelEnergia(Number(e.target.value))}
							/>
						</div>

						<div style={{ marginBottom: "0.75rem" }}>
							<label
								htmlFor="kb-comentario"
								style={{ display: "block", marginBottom: "0.25rem" }}
							>
								Comentario (opcional)
							</label>
							<textarea
								id="kb-comentario"
								value={comentario}
								onChange={(e) => setComentario(e.target.value)}
								rows={3}
								placeholder="¿Qué está pasando hoy?"
								style={{ width: "100%" }}
							/>
						</div>

						<button
							type="submit"
							className="btn btn-primary"
							disabled={loading || !user}
						>
							{loading ? "Registrando..." : "Registrar check-in"}
						</button>
					</form>
					{checkinId && (
						<p style={{ marginTop: "0.75rem" }}>
							<output>
								✅ Check-in registrado en el sidecar (id: {checkinId}).
							</output>{" "}
							<button
								type="button"
								className="btn btn-ghost"
								onClick={() => {
									setCheckinId(null);
									clearError();
								}}
							>
								Aceptar
							</button>
						</p>
					)}
				</section>
			</main>
		</div>
	);
}
