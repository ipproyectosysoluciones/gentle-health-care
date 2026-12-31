import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { BurnoutIndicator } from "../BurnoutIndicator";
import { StatCard } from "../StatCard";
import { useAppContext } from "../context/AppContext";
import {
	useCreateStressLog,
	useLatestStressLog,
	useStressLogs,
} from "../hooks/useTauriApi";
import * as api from "../lib/api-client";

const formatDate = (dateString: string) => {
	return new Date(dateString).toLocaleString("es-ES", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

const getStressColor = (level: number) => {
	if (level <= 3) return "var(--accent-green)";
	if (level <= 6) return "var(--accent-amber)";
	return "var(--accent-rose)";
};

export function StressMonitorPage() {
	const { user } = useAppContext();
	const {
		items: stressLogs,
		loading,
		loadMore,
		hasMore,
		refresh,
	} = useStressLogs(user?.id || "");
	const { data: latestStress, loading: latestLoading } = useLatestStressLog(
		user?.id || "",
	);
	const { execute: createStressLog, loading: creating } = useCreateStressLog();

	const [showLogModal, setShowLogModal] = useState(false);
	const [stressLevel, setStressLevel] = useState(5);
	const [triggers, setTriggers] = useState<string[]>([]);
	const [newTrigger, setNewTrigger] = useState("");
	const [context, setContext] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user?.id) return;

		setSubmitting(true);
		try {
			const input: {
				perfil_id: string;
				nivel: number;
				triggers?: string[];
				contexto?: string;
			} = {
				perfil_id: user.id,
				nivel: stressLevel,
			};
			if (triggers.length > 0) input.triggers = triggers;
			if (context.trim()) input.contexto = context.trim();
			await api.createStressLog(input);
			setShowLogModal(false);
			setStressLevel(5);
			setTriggers([]);
			setNewTrigger("");
			setContext("");
			refresh();
		} catch (err) {
			console.error("Error creating stress log:", err);
			alert("Error al guardar el registro de estrés. Intenta de nuevo.");
		} finally {
			setSubmitting(false);
		}
	};

	const addTrigger = () => {
		const trimmed = newTrigger.trim();
		if (trimmed && !triggers.includes(trimmed)) {
			setTriggers([...triggers, trimmed]);
			setNewTrigger("");
		}
	};

	const removeTrigger = (trigger: string) => {
		setTriggers(triggers.filter((t) => t !== trigger));
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Monitor de Estrés</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => setShowLogModal(true)}
					>
						Registrar Estrés
					</button>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					{/* Stats Cards */}
					<div className="card-grid">
						<StatCard
							label="Estrés actual"
							value={latestStress ? `${latestStress.nivel}/10` : "—"}
							trend={
								latestStress
									? `Último: ${formatDate(latestStress.fecha_creacion)}`
									: "Sin datos"
							}
							trendColor="var(--accent-calm)"
						/>
						<StatCard
							label="Promedio (7 días)"
							value={
								stressLogs.length > 0
									? `${(stressLogs.reduce((sum, s) => sum + s.nivel, 0) / stressLogs.length).toFixed(1)}/10`
									: "—"
							}
							trend="Promedio semanal"
							trendColor="var(--accent-calm)"
						/>
						<StatCard
							label="Registros totales"
							value={stressLogs.length}
							trend="Esta semana"
							trendColor="var(--accent-calm)"
						/>
					</div>

					{/* Latest Stress Log */}
					<div className="card">
						<h3>Último registro de estrés</h3>
						{latestStress ? (
							<div className="stress-log-detail">
								<div
									className="stress-level-badge"
									style={{
										backgroundColor: getStressColor(latestStress.nivel),
									}}
								>
									{latestStress.nivel}/10
								</div>
								{latestStress.triggers?.length && (
									<div className="triggers">
										{latestStress.triggers.map((t) => (
											<span key={t} className="trigger-tag">
												{t}
											</span>
										))}
									</div>
								)}
								{latestStress.contexto && (
									<p className="context">{latestStress.contexto}</p>
								)}
								<time>{formatDate(latestStress.fecha_creacion)}</time>
							</div>
						) : (
							<p className="empty-state">No hay registros de estrés aún</p>
						)}
					</div>

					{/* Stress Logs List */}
					<div className="card">
						<div className="card-header">
							<h3>Historial de estrés</h3>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => setShowLogModal(true)}
							>
								Nuevo registro
							</button>
						</div>
						{stressLogs.length > 0 ? (
							<div className="stress-logs-list">
								{stressLogs.map((log) => (
									<div key={log.id} className="stress-log-item">
										<div className="log-header">
											<span
												className="stress-level"
												style={{ backgroundColor: getStressColor(log.nivel) }}
											>
												{log.nivel}/10
											</span>
											<time>{formatDate(log.fecha_creacion)}</time>
										</div>
										{log.triggers?.length && (
											<div className="triggers">
												{log.triggers.map((t) => (
													<span key={t} className="trigger-tag">
														{t}
													</span>
												))}
											</div>
										)}
										{log.contexto && (
											<p className="log-context">{log.contexto}</p>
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
							<p className="empty-state">
								No hay registros de estrés aún. ¡Registra tu primero!
							</p>
						)}
					</div>
				</div>
			</main>

			{/* Log Stress Modal */}
			{showLogModal && (
				<dialog
					className="modal-overlay"
					onClick={() => setShowLogModal(false)}
					onKeyDown={(e) => e.key === "Escape" && setShowLogModal(false)}
				>
					<div
						className="modal-content"
						onClick={(e) => e.stopPropagation()}
						onKeyDown={(e) => e.stopPropagation()}
					>
						<button
							className="btn btn-ghost"
							type="button"
							onClick={() => setShowLogModal(false)}
							aria-label="Cerrar"
						>
							×
						</button>
						<h2 className="modal-title">Registrar nivel de estrés</h2>
						<form onSubmit={handleSubmit}>
							<div className="form-group">
								<label htmlFor="stressLevel">Nivel de estrés (1-10)</label>
								<div className="slider-container">
									<input
										id="stressLevel"
										type="range"
										min="1"
										max="10"
										value={stressLevel}
										onChange={(e) => setStressLevel(Number(e.target.value))}
									/>
									<span className="slider-value">{stressLevel}</span>
								</div>
							</div>
							<div className="form-group">
								<label htmlFor="triggers">Desencadenantes</label>
								<div className="tags-container">
									{triggers.map((trigger) => (
										<span key={trigger} className="tag">
											{trigger}
											<button
												type="button"
												onClick={() => removeTrigger(trigger)}
												aria-label={`Eliminar ${trigger}`}
											>
												×
											</button>
										</span>
									))}
									<div className="new-tag-input">
										<input
											id="newTrigger"
											type="text"
											value={newTrigger}
											onChange={(e) => setNewTrigger(e.target.value)}
											onKeyDown={(e) => e.key === "Enter" && addTrigger()}
											placeholder="Ej: deadline, reunión, tráfico..."
										/>
										<button
											type="button"
											onClick={addTrigger}
											disabled={!newTrigger.trim()}
										>
											+
										</button>
									</div>
								</div>
							</div>
							<div className="form-group">
								<label htmlFor="context">Contexto</label>
								<textarea
									id="context"
									value={context}
									onChange={(e) => setContext(e.target.value)}
									rows={3}
									placeholder="Describe la situación..."
								/>
							</div>
							<div className="form-actions">
								<button
									type="button"
									onClick={() => setShowLogModal(false)}
									className="btn btn-secondary"
								>
									Cancelar
								</button>
								<button
									type="submit"
									className="btn btn-primary"
									disabled={submitting}
								>
									{submitting ? "Guardando..." : "Guardar"}
								</button>
							</div>
						</form>
					</div>
				</dialog>
			)}
		</div>
	);
}
