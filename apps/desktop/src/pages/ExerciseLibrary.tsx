/**
 * ExerciseLibrary — browse clinical exercises via psychology_get_exercise and
 * complete them with the user's response via psychology_complete.
 * Spec: fase4-ecosystem T4 (S2). Degrades gracefully when the sidecar is
 * down: errors render inline, the page never crashes.
 */

import { useState } from "react";
import { usePsychology } from "../hooks/usePsychology";

const EXERCISE_TYPES = [
	{ id: "reframing", label: "Reencuadre" },
	{ id: "evidence_log", label: "Registro de evidencias" },
	{ id: "strengths_inventory", label: "Inventario de fortalezas" },
	{ id: "growth_mindset", label: "Mentalidad de crecimiento" },
];

interface ExerciseItem {
	id: string;
	text: string;
}

/**
 * The Rust adapter encodes `result` as a JSON array of `{id, text}` records
 * (see src-tauri/src/psychology.rs `get_exercise_rpc`). Plain-text results
 * (older sidecars) degrade to an empty list and render as raw text.
 */
function parseExerciseResult(result: string): ExerciseItem[] {
	let parsed: unknown;
	try {
		parsed = JSON.parse(result);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];

	const items: ExerciseItem[] = [];
	for (const entry of parsed) {
		if (typeof entry !== "object" || entry === null) continue;
		const { id, text } = entry as { id?: unknown; text?: unknown };
		if (typeof id === "string" && typeof text === "string") {
			items.push({ id, text });
		}
	}
	return items;
}

export function ExerciseLibrary() {
	const { getExercise, complete, loading, error, clearError } = usePsychology();

	const [tipo, setTipo] = useState("reframing");
	const [items, setItems] = useState<ExerciseItem[]>([]);
	const [rawResult, setRawResult] = useState<string | null>(null);
	const [selected, setSelected] = useState<ExerciseItem | null>(null);
	const [respuesta, setRespuesta] = useState("");
	const [completedId, setCompletedId] = useState<string | null>(null);

	const handleBrowse = async () => {
		setSelected(null);
		setCompletedId(null);
		setRawResult(null);
		const result = await getExercise(tipo, 5);
		if (!result) return;
		const parsed = parseExerciseResult(result.result);
		setItems(parsed);
		if (parsed.length === 0 && result.result.trim()) {
			setRawResult(result.result);
		}
	};

	const handleComplete = async () => {
		if (!selected) return;
		const result = await complete(selected.id, respuesta.trim());
		if (result?.tok) {
			setCompletedId(result.id);
			setSelected(null);
			setRespuesta("");
		}
	};

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Biblioteca de ejercicios</h1>
				<div className="topbar-actions">
					<select
						aria-label="Tipo de ejercicio"
						value={tipo}
						onChange={(e) => setTipo(e.target.value)}
					>
						{EXERCISE_TYPES.map((type) => (
							<option key={type.id} value={type.id}>
								{type.label}
							</option>
						))}
					</select>
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => void handleBrowse()}
						disabled={loading}
					>
						{loading ? "Buscando..." : "Buscar ejercicios"}
					</button>
				</div>
			</header>

			<main className="main">
				{error && (
					<p role="alert" className="empty-state">
						Sidecar de psicología no disponible: {error}
					</p>
				)}

				{completedId && (
					<p className="empty-state">
						<output>
							✅ Ejercicio completado y registrado (id: {completedId}).
						</output>{" "}
						<button
							type="button"
							className="btn btn-ghost"
							onClick={() => {
								setCompletedId(null);
								clearError();
							}}
						>
							Aceptar
						</button>
					</p>
				)}

				<section className="card" aria-label="Ejercicios disponibles">
					<div className="card-header">
						<h2>Ejercicios</h2>
					</div>

					{!loading && items.length === 0 && !rawResult && !error && (
						<div className="empty-state">
							<p>
								Elige un tipo y pulsa «Buscar ejercicios». Los ejercicios
								provienen del sidecar clínico local (engram-psychology).
							</p>
						</div>
					)}

					{items.length > 0 && (
						<ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
							{items.map((item) => (
								<li
									key={item.id}
									style={{
										padding: "0.75rem 0",
										borderBottom:
											"1px solid var(--border-color, rgba(0,0,0,0.08))",
									}}
								>
									<label
										style={{
											display: "flex",
											gap: "0.75rem",
											alignItems: "flex-start",
											cursor: "pointer",
										}}
									>
										<input
											type="radio"
											name="exercise"
											value={item.id}
											checked={selected?.id === item.id}
											onChange={() => setSelected(item)}
										/>
										<span>
											<strong>{item.id}</strong>
											<br />
											{item.text}
										</span>
									</label>
								</li>
							))}
						</ul>
					)}

					{rawResult !== null && items.length === 0 && (
						<p style={{ whiteSpace: "pre-wrap" }}>{rawResult}</p>
					)}
				</section>

				{selected && (
					<section className="card" aria-label="Completar ejercicio">
						<div className="card-header">
							<h2>Completar: {selected.id}</h2>
						</div>
						<form
							onSubmit={(e) => {
								e.preventDefault();
								void handleComplete();
							}}
						>
							<label
								htmlFor="exercise-response"
								style={{ display: "block", marginBottom: "0.5rem" }}
							>
								Tu respuesta o reflexión
							</label>
							<textarea
								id="exercise-response"
								value={respuesta}
								onChange={(e) => setRespuesta(e.target.value)}
								rows={4}
								placeholder="Escribe tu reflexión sobre el ejercicio..."
								style={{ width: "100%", marginBottom: "0.75rem" }}
							/>
							<button
								type="submit"
								className="btn btn-primary"
								disabled={loading || !respuesta.trim()}
							>
								{loading ? "Guardando..." : "Completar ejercicio"}
							</button>
						</form>
					</section>
				)}
			</main>
		</div>
	);
}
