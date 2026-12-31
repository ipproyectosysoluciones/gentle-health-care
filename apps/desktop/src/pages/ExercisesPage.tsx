import React, { useState, useEffect } from "react";
import { StatCard } from "../StatCard";
import { useAppContext } from "../context/AppContext";
import {
	useCompleteExercise,
	useExercises,
	useIncompleteExercises,
	useStartExercise,
} from "../hooks/useTauriApi";
import * as api from "../lib/api-client";

const EXERCISE_TYPES = [
	{
		id: "reframing",
		label: "Reencuadre",
		icon: "🔄",
		description:
			"Identifica un pensamiento de impostor y reencuáralo con evidencia real.",
	},
	{
		id: "evidence_log",
		label: "Registro de evidencias",
		icon: "📋",
		description:
			"Lista 5 logros específicos o retroalimentación positiva recibida recientemente.",
	},
	{
		id: "strengths_inventory",
		label: "Inventario de fortalezas",
		icon: "💪",
		description:
			"Enumera tus 5 fortalezas profesionales con ejemplos concretos.",
	},
	{
		id: "growth_mindset",
		label: "Mentalidad de crecimiento",
		icon: "🌱",
		description:
			"Describe un reto reciente. ¿Qué aprendiste? ¿Cómo te ayudó a crecer?",
	},
];

const EXERCISE_PROMPTS: Record<string, string> = {
	reframing:
		"Identify a recent situation where you felt like an impostor. Write down the thought, then reframe it with evidence of your actual competence.",
	evidence_log:
		"List 5 specific accomplishments or positive feedback you've received recently. Be specific about the impact.",
	strengths_inventory:
		"List your top 5 professional strengths. For each, write a specific example of when you used it successfully.",
	growth_mindset:
		"Describe a recent challenge or failure. What did you learn? How did it help you grow?",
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

export function ExercisesPage() {
	const { user } = useAppContext();
	const {
		items: exercises,
		loading,
		loadMore,
		hasMore,
		refresh,
	} = useExercises(user?.id || "");
	const { data: incompleteExercises, refetch: refetchIncomplete } =
		useIncompleteExercises(user?.id || "");
	const { execute: startExercise, loading: starting } = useStartExercise();
	const { execute: completeExercise, loading: completing } =
		useCompleteExercise();

	const [showStartModal, setShowStartModal] = useState(false);
	const [selectedType, setSelectedType] = useState("reframing");
	const [response, setResponse] = useState("");
	const [completingId, setCompletingId] = useState<string | null>(null);

	const handleStartExercise = async (type: string) => {
		if (!user?.id) return;
		try {
			await api.startExercise({ perfil_id: user.id, tipo: type });
			setShowStartModal(false);
			refresh();
		} catch (err) {
			console.error("Error starting exercise:", err);
			alert("Error al iniciar el ejercicio. Intenta de nuevo.");
		}
	};

	const handleCompleteExercise = async (id: string, responseText: string) => {
		setCompletingId(id);
		try {
			await api.completeExercise(id, { respuesta: responseText });
			setResponse("");
			refresh();
		} catch (err) {
			console.error("Error completing exercise:", err);
			alert("Error al completar el ejercicio. Intenta de nuevo.");
		} finally {
			setCompletingId(null);
		}
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Ejercicios para el Síndrome del Impostor</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => setShowStartModal(true)}
					>
						Nuevo ejercicio
					</button>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					{/* Incomplete Exercises */}
					{incompleteExercises.length > 0 && (
						<div className="card">
							<h2>Ejercicios en progreso</h2>
							<div className="exercises-list">
								{incompleteExercises.map((ex) => (
									<div key={ex.id} className="exercise-card in-progress">
										<div className="exercise-header">
											<h3>
												{EXERCISE_TYPES.find((t) => t.id === ex.tipo)?.label ||
													ex.tipo}
											</h3>
											<span className="exercise-status in-progress">
												En progreso
											</span>
										</div>
										<p className="exercise-prompt">{ex.prompt}</p>
										<div className="exercise-response">
											<textarea
												value={response}
												onChange={(e) => setResponse(e.target.value)}
												placeholder="Escribe tu respuesta aquí..."
												rows={4}
												disabled={completingId === ex.id}
											/>
											<button
												type="button"
												className="btn btn-primary"
												onClick={() => {
													if (response.trim()) {
														api.completeExercise(ex.id, {
															respuesta: response,
														});
													}
												}}
												disabled={completingId === ex.id || !response.trim()}
											>
												Completar ejercicio
											</button>
										</div>
										<time className="exercise-date">
											Iniciado: {formatDate(ex.creado_en)}
										</time>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Start New Exercise */}
					<div className="card">
						<h2>Iniciar nuevo ejercicio</h2>
						<div className="exercise-types">
							{EXERCISE_TYPES.map((type) => (
								<button
									type="button"
									key={type.id}
									className={`exercise-type-btn ${selectedType === type.id ? "active" : ""}`}
									onClick={() => {
										setSelectedType(type.id);
										api.startExercise({ perfil_id: user.id, tipo: type.id });
									}}
									disabled={starting}
								>
									<span className="exercise-icon">{type.icon}</span>
									<div className="exercise-info">
										<span className="exercise-label">{type.label}</span>
										<span className="exercise-description">
											{type.description}
										</span>
									</div>
								</button>
							))}
						</div>
					</div>

					{/* Completed Exercises */}
					<div className="card">
						<h2>Ejercicios completados</h2>
						{exercises.filter((e) => e.completado).length > 0 ? (
							<div className="exercises-list">
								{exercises
									.filter((e) => e.completado)
									.slice(0, 10)
									.map((ex) => (
										<div key={ex.id} className="exercise-card completed">
											<div className="exercise-header">
												<h3>
													{EXERCISE_TYPES.find((t) => t.id === ex.tipo)
														?.label || ex.tipo}
												</h3>
												<span className="exercise-status completed">
													Completado
												</span>
											</div>
											<p className="exercise-prompt">{ex.prompt}</p>
											<div className="exercise-response">
												<p>{ex.respuesta || "Sin respuesta"}</p>
											</div>
											<time className="exercise-date">
												Completado:{" "}
												{formatDate(ex.completado_en || ex.creado_en)}
											</time>
										</div>
									))}
							</div>
						) : (
							<p className="empty-state">No hay ejercicios completados aún</p>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}
