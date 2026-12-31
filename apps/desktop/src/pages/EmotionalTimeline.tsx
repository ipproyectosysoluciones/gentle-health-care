/**
 * EmotionalTimeline — check-in history with stress/energy indicators and
 * burnout-pattern detection via the engram-psychology sidecar.
 * Spec: fase4-ecosystem T4 (S2). Degrades gracefully when the sidecar is
 * down (required:false sidecar): errors render inline, the page never crashes.
 */

import { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { usePsychology } from "../hooks/usePsychology";
import { useCheckins } from "../hooks/useTauriApi";

const EMOTIONAL_STATES: Record<string, { label: string; icon: string }> = {
	very_low: { label: "Muy bajo", icon: "😔" },
	low: { label: "Bajo", icon: "😕" },
	neutral: { label: "Neutral", icon: "😐" },
	good: { label: "Bueno", icon: "😊" },
	very_good: { label: "Muy bueno", icon: "😄" },
};

const formatDate = (dateString: string) =>
	new Date(dateString).toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});

function LevelBar({
	label,
	value,
	color,
}: {
	label: string;
	value: number;
	color: string;
}) {
	return (
		<div
			className="level-bar"
			aria-label={`${label}: ${value} de 10`}
			style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
		>
			<span style={{ minWidth: "4.5rem", fontSize: "0.85rem" }}>{label}</span>
			<span
				aria-hidden="true"
				style={{
					flex: 1,
					height: "0.5rem",
					borderRadius: "999px",
					backgroundColor: "var(--border-color, rgba(0,0,0,0.1))",
					overflow: "hidden",
				}}
			>
				<span
					style={{
						display: "block",
						height: "100%",
						width: `${Math.min(Math.max(value, 0), 10) * 10}%`,
						backgroundColor: color,
					}}
				/>
			</span>
			<span style={{ fontSize: "0.85rem", minWidth: "2.5rem" }}>
				{value}/10
			</span>
		</div>
	);
}

export function EmotionalTimeline() {
	const { user } = useAppContext();
	const perfilId = user?.id ?? "";

	const {
		items: checkins,
		loading: checkinsLoading,
		error: checkinsError,
		load,
	} = useCheckins(perfilId);
	const {
		patterns,
		loading: psychologyLoading,
		error: psychologyError,
	} = usePsychology();

	const [patternsWindow, setPatternsWindow] = useState(14);
	const [patternsResult, setPatternsResult] = useState<string | null>(null);

	// Load history once per perfil: the list hook recreates `load` on every
	// render, so the ref guards against re-fetch loops.
	const loadedForRef = useRef<string | null>(null);
	useEffect(() => {
		if (perfilId && loadedForRef.current !== perfilId) {
			loadedForRef.current = perfilId;
			void load(perfilId);
		}
	}, [perfilId, load]);

	const handleDetectPatterns = async () => {
		setPatternsResult(null);
		const result = await patterns(patternsWindow);
		if (result) setPatternsResult(result.result);
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Timeline emocional</h1>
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
						disabled={psychologyLoading}
					>
						{psychologyLoading ? "Detectando..." : "Detectar patrones"}
					</button>
				</div>
			</header>

			<main className="main">
				{psychologyError && (
					<p role="alert" className="empty-state">
						Sidecar de psicología no disponible: {psychologyError}. El historial
						local sigue funcionando.
					</p>
				)}

				{patternsResult !== null && (
					<section className="card" aria-label="Patrones detectados">
						<div className="card-header">
							<h2>Patrones detectados ({patternsWindow} días)</h2>
						</div>
						<p>{patternsResult}</p>
					</section>
				)}

				<section className="card" aria-label="Historial de check-ins">
					<div className="card-header">
						<h2>Historial de check-ins</h2>
					</div>

					{checkinsLoading && <p>Cargando historial...</p>}
					{checkinsError && (
						<p role="alert">
							Error al cargar el historial: {checkinsError.message}
						</p>
					)}
					{!checkinsLoading && !checkinsError && checkins.length === 0 && (
						<div className="empty-state">
							<p>
								Aún no hay check-ins. Usa «Nuevo Check-in» para registrar el
								primero.
							</p>
						</div>
					)}

					{checkins.length > 0 && (
						<ol
							style={{ listStyle: "none", padding: 0, margin: 0 }}
							aria-label="Check-ins registrados"
						>
							{checkins.map((checkin) => {
								const estado = EMOTIONAL_STATES[checkin.estado_emocional];
								return (
									<li
										key={checkin.id}
										style={{
											padding: "0.75rem 0",
											borderBottom:
												"1px solid var(--border-color, rgba(0,0,0,0.08))",
										}}
									>
										<div
											style={{
												display: "flex",
												justifyContent: "space-between",
												gap: "1rem",
												marginBottom: "0.5rem",
											}}
										>
											<strong>
												<span aria-hidden="true">{estado?.icon ?? "🙂"}</span>{" "}
												{estado?.label ?? checkin.estado_emocional}
											</strong>
											<time dateTime={checkin.fecha_hora}>
												{formatDate(checkin.fecha_hora)}
											</time>
										</div>
										<LevelBar
											label="Estrés"
											value={checkin.nivel_estres}
											color="var(--accent-rose, #e11d48)"
										/>
										<LevelBar
											label="Energía"
											value={checkin.nivel_energia}
											color="var(--accent-amber, #d97706)"
										/>
										{checkin.comentario && (
											<p style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
												{checkin.comentario}
											</p>
										)}
									</li>
								);
							})}
						</ol>
					)}
				</section>
			</main>
		</div>
	);
}
