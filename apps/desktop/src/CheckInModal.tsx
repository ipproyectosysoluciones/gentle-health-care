import type React from "react";
import { useEffect, useState } from "react";

interface CheckInModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: CheckInData) => void;
}

interface CheckInData {
	emotionalState: string;
	energyLevel: number;
	stressLevel: number;
	tags: string[];
	notes: string;
}

const EMOTIONAL_STATES: { value: string; label: string; icon: string }[] = [
	{ value: "very_low", label: "Muy bajo", icon: "😔" },
	{ value: "low", label: "Bajo", icon: "😕" },
	{ value: "neutral", label: "Neutral", icon: "😐" },
	{ value: "good", label: "Bueno", icon: "😊" },
	{ value: "very_good", label: "Muy bueno", icon: "😄" },
];

export function CheckInModal({ isOpen, onClose, onSubmit }: CheckInModalProps) {
	const [emotionalState, setEmotionalState] = useState<string>("neutral");
	const [energyLevel, setEnergyLevel] = useState(7);
	const [stressLevel, setStressLevel] = useState(4);
	const [tags, setTags] = useState<string[]>(["trabajo", "enfoque"]);
	const [newTag, setNewTag] = useState("");
	const [notes, setNotes] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		onSubmit({
			emotionalState,
			energyLevel,
			stressLevel,
			tags,
			notes,
		});
	};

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

	if (!isOpen) {
		return null;
	}

	return (
		<dialog
			className="modal-overlay"
			onClick={onClose}
			onKeyDown={(e) => {
				if (e.key === "Escape") onClose();
			}}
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
				>
					×
				</button>
				<h2 className="modal-title">Check-in emocional</h2>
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
								>
									<span aria-hidden="true">{state.icon}</span>
									<span>{state.label}</span>
								</button>
							))}
						</div>
					</div>
					<div className="form-group">
						<label htmlFor="energyLevel">Energía (1-10)</label>
						<input
							id="energyLevel"
							type="range"
							min="1"
							max="10"
							value={energyLevel}
							onChange={(e) => setEnergyLevel(Number(e.target.value))}
						/>
						<span>{energyLevel}</span>
					</div>
					<div className="form-group">
						<label htmlFor="stressLevel">Estrés (1-10)</label>
						<input
							id="stressLevel"
							type="range"
							min="1"
							max="10"
							value={stressLevel}
							onChange={(e) => setStressLevel(Number(e.target.value))}
						/>
						<span>{stressLevel}</span>
					</div>
					<div className="form-group">
						<label htmlFor="tags">Etiquetas</label>
						<div className="tags-container">
							{tags.map((tag) => (
								<span key={tag} className="tag">
									{tag}
									<button type="button" onClick={() => removeTag(tag)}>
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
								/>
								<button type="button" onClick={addTag}>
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
						/>
					</div>
					<div className="form-actions">
						<button
							type="button"
							onClick={onClose}
							className="btn btn-secondary"
						>
							Cancelar
						</button>
						<button type="submit" className="btn btn-primary">
							Guardar check-in
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
}
