import React, { useState, useEffect, useCallback } from "react";
import { StatCard } from "../StatCard";
import { useAppContext } from "../context/AppContext";
import {
	useActiveBreak,
	useBreaks,
	useCompleteBreak,
	useStartBreak,
} from "../hooks/useTauriApi";
import * as api from "../lib/api-client";

const BREAK_TYPES = [
	{ id: "micro", label: "Micro", duration: 2, icon: "⚡" },
	{ id: "short", label: "Corta", duration: 10, icon: "☕" },
	{ id: "long", label: "Larga", duration: 30, icon: "🌿" },
	{ id: "custom", label: "Personalizada", duration: 0, icon: "⚙️" },
];

const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

export function BreaksPage() {
	const { user } = useAppContext();
	const {
		items: breaks,
		loading,
		loadMore,
		hasMore,
		refresh,
	} = useBreaks(user?.id || "");
	const {
		data: activeBreak,
		loading: activeLoading,
		refetch: refetchActive,
	} = useActiveBreak(user?.id || "");
	const { execute: startBreak, loading: starting } = useStartBreak();
	const { execute: completeBreak, loading: completing } = useCompleteBreak();

	const [showStartModal, setShowStartModal] = useState(false);
	const [selectedType, setSelectedType] = useState("short");
	const [customDuration, setCustomDuration] = useState(10);

	const handleStartBreak = async (type: string, duration: number) => {
		if (!user?.id) return;
		try {
			await api.startBreak({
				perfil_id: user.id,
				tipo: type,
				duracion_minutos: duration,
			});
			setShowStartModal(false);
			refresh();
		} catch (err) {
			console.error("Error starting break:", err);
			alert("Error al iniciar la pausa. Intenta de nuevo.");
		}
	};

	const handleCompleteBreak = async (id: string) => {
		try {
			await api.completeBreak(id);
			refresh();
		} catch (err) {
			console.error("Error completing break:", err);
			alert("Error al completar la pausa. Intenta de nuevo.");
		}
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Pausas Activas</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => setShowStartModal(true)}
					>
						Iniciar pausa
					</button>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					{/* Active Break Card */}
					<div className="card active-break-card">
						<h2>Pausa Activa</h2>
						{activeBreak ? (
							<div className="active-break">
								<div className="break-type">{activeBreak.tipo}</div>
								<div className="break-timer">
									{activeBreak.duracion_minutos} min
								</div>
								<div className="break-progress">
									<div className="progress-bar">
										<div className="progress-fill" style={{ width: "65%" }} />
									</div>
									<span className="progress-text">65% completado</span>
								</div>
								<button
									type="button"
									className="btn btn-primary"
									onClick={() => completeBreak(activeBreak.id)}
									disabled={completing}
								>
									Completar pausa
								</button>
							</div>
						) : (
							<div className="no-active-break">
								<p>No hay pausa activa en este momento</p>
								<button
									type="button"
									className="btn btn-primary"
									onClick={() => setShowStartModal(true)}
								>
									Iniciar pausa
								</button>
							</div>
						)}
					</div>

					{/* Quick Start Buttons */}
					<div className="card">
						<h3>Iniciar pausa rápida</h3>
						<div className="quick-breaks">
							{BREAK_TYPES.map((type) => (
								<button
									type="button"
									key={type.id}
									className={`quick-break-btn ${selectedType === type.id ? "active" : ""}`}
									onClick={() => {
										setSelectedType(type.id);
										if (type.id === "custom") {
											setShowStartModal(true);
										} else {
											handleStartBreak(type.id, type.duration);
										}
									}}
									disabled={starting}
								>
									<span className="break-icon">{type.icon}</span>
									<div className="break-info">
										<span className="break-label">{type.label}</span>
										{type.duration > 0 && (
											<span className="break-duration">
												{type.duration} min
											</span>
										)}
									</div>
								</button>
							))}
						</div>
					</div>

					{/* Stats */}
					<div className="card-grid">
						<StatCard
							label="Pausas hoy"
							value={
								breaks.filter(
									(b) =>
										new Date(b.iniciado_en).toDateString() ===
										new Date().toDateString(),
								).length
							}
							trend="Esta semana"
							trendColor="var(--accent-calm)"
						/>
						<StatCard
							label="Tiempo total"
							value={`${breaks.reduce((sum, b) => sum + b.duracion_minutos, 0)} min`}
							trend="Esta semana"
							trendColor="var(--accent-green)"
						/>
						<StatCard
							label="Pausas completadas"
							value={breaks.filter((b) => b.completado).length}
							trend="De {breaks.length} totales"
							trendColor="var(--accent-calm)"
						/>
					</div>

					{/* Breaks History */}
					<div className="card">
						<div className="card-header">
							<h3>Historial de pausas</h3>
						</div>
						{breaks.length > 0 ? (
							<div className="breaks-list">
								{breaks.slice(0, 10).map((breakSession) => (
									<div key={breakSession.id} className="break-item">
										<div className="break-info">
											<span className="break-type">{breakSession.tipo}</span>
											<span className="break-duration">
												{breakSession.duracion_minutos} min
											</span>
											<span
												className={`break-status ${breakSession.completado ? "completed" : "active"}`}
											>
												{breakSession.completado ? "Completada" : "Activa"}
											</span>
										</div>
										<div className="break-meta">
											<time>{formatDate(breakSession.iniciado_en)}</time>
											{breakSession.completado_en && (
												<time>{formatDate(breakSession.completado_en)}</time>
											)}
										</div>
										{!breakSession.completado && (
											<button
												type="button"
												className="btn btn-primary btn-sm"
												onClick={() => completeBreak(breakSession.id)}
												disabled={completing}
											>
												Completar
											</button>
										)}
									</div>
								))}
								{hasMore && (
									<button
										type="button"
										className="btn btn-outline load-more"
										onClick={loadMore}
									>
										Cargar más
									</button>
								)}
							</div>
						) : (
							<p className="empty-state">No hay pausas registradas aún</p>
						)}
					</div>
				</div>
			</main>

			{/* Start Break Modal */}
			{showStartModal && (
				<dialog
					className="modal-overlay"
					onClick={() => setShowStartModal(false)}
					onKeyDown={(e) => e.key === "Escape" && setShowStartModal(false)}
				>
					<div
						className="modal-content"
						onClick={(e) => e.stopPropagation()}
						onKeyDown={(e) => e.stopPropagation()}
					>
						<button
							className="btn btn-ghost"
							type="button"
							onClick={() => setShowStartModal(false)}
							aria-label="Cerrar"
						>
							×
						</button>
						<h2 className="modal-title">Iniciar pausa personalizada</h2>
						<div className="break-type-selector">
							{BREAK_TYPES.filter((t) => t.id !== "custom").map((type) => (
								<button
									type="button"
									key={type.id}
									className={`break-type-btn ${selectedType === type.id ? "active" : ""}`}
									onClick={() => {
										setSelectedType(type.id);
										handleStartBreak(type.id, type.duration);
										setShowStartModal(false);
									}}
									disabled={starting}
								>
									<span className="break-icon">{type.icon}</span>
									<div className="break-info">
										<span className="break-label">{type.label}</span>
										<span className="break-duration">{type.duration} min</span>
									</div>
								</button>
							))}
						</div>
						<div className="custom-duration">
							<label htmlFor="customDuration">
								Duración personalizada (minutos)
							</label>
							<input
								id="customDuration"
								type="number"
								min="1"
								max="120"
								value={customDuration}
								onChange={(e) => setCustomDuration(Number(e.target.value))}
							/>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => {
									handleStartBreak("custom", customDuration);
									setShowStartModal(false);
								}}
								disabled={starting}
							>
								Iniciar pausa personalizada
							</button>
						</div>
					</div>
				</dialog>
			)}
		</div>
	);
}
