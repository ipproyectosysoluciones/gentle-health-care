/**
 * Check-in Modal Component
 * Connected to Tauri backend via useCreateCheckin hook
 */

import type React from "react";
import { useCallback, useState } from "react";
import { useCreateCheckin } from "../hooks/useTauriApi";

interface CheckInModalProps {
	isOpen: boolean;
	onClose: () => void;
	perfilId: string;
	onSuccess?: () => void;
}

const EMOTIONAL_STATES: { value: string; label: string; icon: string }[] = [
	{ value: "very_low", label: "Muy bajo", icon: "😔" },
	{ value: "low", label: "Bajo", icon: "😕" },
	{ value: "neutral", label: "Neutral", icon: "😐" },
	{ value: "good", label: "Bueno", icon: "😊" },
	{ value: "very_good", label: "Muy bueno", icon: "😄" },
];

export function CheckInModal({
	isOpen,
	onClose,
	perfilId,
	onSuccess,
}: CheckInModalProps) {
	const [emotionalState, setEmotionalState] = useState<string>("neutral");
	const [energyLevel, setEnergyLevel] = useState(7);
	const [stressLevel, setStressLevel] = useState(4);
	const [tags, setTags] = useState<string[]>([]);
	const [newTag, setNewTag] = useState("");
	const [notes, setNotes] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const { execute: createCheckin, loading, error } = useCreateCheckin();

	const handleSubmit = useCallback(
		async (e: React.FormEvent) => {
			e.preventDefault();

			if (!perfilId) {
				alert("Perfil no disponible");
				return;
			}

			setSubmitting(true);
			try {
				const input = {
					perfil_id: perfilId,
					estado_emocional: emotionalState,
					nivel_energia: energyLevel,
					nivel_estres: stressLevel,
				} as const;

				if (tags.length > 0) {
					// Type assertion needed for exactOptionalPropertyTypes
					(
						input as { categorias_emocionales?: string[] }
					).categorias_emocionales = tags;
				}
				if (notes.trim()) {
					(input as { comentario?: string }).comentario = notes.trim();
				}

				await createCheckin(input);
				onClose();
				onSuccess?.();
			} catch (err) {
				console.error("Error creating checkin:", err);
				alert("Error al guardar el check-in. Intenta de nuevo.");
			} finally {
				setSubmitting(false);
			}
		},
		[
			perfilId,
			emotionalState,
			energyLevel,
			stressLevel,
			tags,
			notes,
			createCheckin,
			onClose,
			onSuccess,
		],
	);

	const addTag = () => {
		const trimmed = newTag.trim();
		if (trimmed && !tags.includes(trimmed)) {
			setTags([...tags, trimmed]);
			setNewTag("");
		}
	};

	const removeTag = (tag: string) => {
		setTags(tags.filter((t) => t !== tag));
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === "Escape") onClose();
	};

	if (!isOpen) {
		return null;
	}

	return (
		<dialog
			className="modal-overlay"
			onClick={onClose}
			onKeyDown={handleKeyDown}
		>
			<div
				className="modal-content"
				onClick={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.stopPropagation()}
			>
				<button
					className="btn btn-ghost"
					type="button"
					onClick={onClose}
					aria-label="Cerrar"
					disabled={submitting}
				>
					×
				</button>
				<h2 className="modal-title">Check-in emocional</h2>
				{error && (
					<div className="error-banner" role="alert">
						{error.message}
					</div>
				)}
				<form onSubmit={handleSubmit}>
					<div className="form-group">
						<label htmlFor="emotionalState">¿Cómo te sientes?</label>
						<div className="emotional-states">
							{EMOTIONAL_STATES.map((state) => (
								<button
									key={state.value}
									className={`emotion-btn ${emotionalState === state.value ? "active" : ""}`}
									type="button"
									onClick={() => setEmotionalState(state.value)}
									aria-pressed={emotionalState === state.value}
									disabled={submitting}
								>
									<span aria-hidden="true">{state.icon}</span>
									<span>{state.label}</span>
								</button>
							))}
						</div>
					</div>
					<div className="form-group">
						<label htmlFor="energyLevel">Energía (1-10)</label>
						<div className="slider-container">
							<input
								id="energyLevel"
								type="range"
								min="1"
								max="10"
								value={energyLevel}
								onChange={(e) => setEnergyLevel(Number(e.target.value))}
								disabled={submitting}
							/>
							<span className="slider-value">{energyLevel}</span>
						</div>
					</div>
					<div className="form-group">
						<label htmlFor="stressLevel">Estrés (1-10)</label>
						<div className="slider-container">
							<input
								id="stressLevel"
								type="range"
								min="1"
								max="10"
								value={stressLevel}
								onChange={(e) => setStressLevel(Number(e.target.value))}
								disabled={submitting}
							/>
							<span className="slider-value">{stressLevel}</span>
						</div>
					</div>
					<div className="form-group">
						<label htmlFor="tags">Etiquetas</label>
						<div className="tags-container">
							{tags.map((tag) => (
								<span key={tag} className="tag">
									{tag}
									<button
										type="button"
										onClick={() => removeTag(tag)}
										disabled={submitting}
										aria-label={`Eliminar etiqueta ${tag}`}
									>
										×
									</button>
								</span>
							))}
							<div className="new-tag-input">
								<input
									id="newTag"
									type="text"
									value={newTag}
									onChange={(e) => setNewTag(e.target.value)}
									onKeyDown={(e) => e.key === "Enter" && addTag()}
									placeholder="Nueva etiqueta..."
									disabled={submitting}
								/>
								<button
									type="button"
									onClick={addTag}
									disabled={submitting || !newTag.trim()}
								>
									+
								</button>
							</div>
						</div>
					</div>
					<div className="form-group">
						<label htmlFor="notes">Notas</label>
						<textarea
							id="notes"
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							rows={3}
							placeholder="¿Cómo te sientes hoy?..."
							disabled={submitting}
						/>
					</div>
					<div className="form-actions">
						<button
							type="button"
							onClick={onClose}
							className="btn btn-secondary"
							disabled={submitting}
						>
							Cancelar
						</button>
						<button
							type="submit"
							className="btn btn-primary"
							disabled={submitting}
						>
							{submitting ? "Guardando..." : "Guardar check-in"}
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
}
