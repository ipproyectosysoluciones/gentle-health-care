import type React from "react";
import { useEffect, useState } from "react";
import { StatCard } from "../StatCard";
import { useAppContext } from "../context/AppContext";
import { useCreateReflection, useReflections } from "../hooks/useTauriApi";
import * as api from "../lib/api-client";

const REFLECTION_TYPES = [
	{
		id: "gratitude",
		label: "Gratitud",
		icon: "🙏",
		color: "var(--accent-green)",
	},
	{
		id: "achievement",
		label: "Logro",
		icon: "🏆",
		color: "var(--accent-amber)",
	},
	{ id: "challenge", label: "Reto", icon: "🧗", color: "var(--accent-rose)" },
	{
		id: "learning",
		label: "Aprendizaje",
		icon: "📚",
		color: "var(--accent-calm)",
	},
	{ id: "free_form", label: "Libre", icon: "✍️", color: "var(--accent-calm)" },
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

export function ReflectionsPage() {
	const { user } = useAppContext();
	const {
		items: reflections,
		loading,
		loadMore,
		hasMore,
		refresh,
	} = useReflections(user?.id || "");
	const { execute: createReflection, loading: creating } =
		useCreateReflection();

	const [showCreateModal, setShowCreateModal] = useState(false);
	const [selectedType, setSelectedType] = useState("gratitude");
	const [content, setContent] = useState("");

	const handleCreateReflection = async (type: string, contentText: string) => {
		if (!user?.id) return;
		try {
			await api.createReflection({
				perfil_id: user.id,
				tipo: type,
				contenido: contentText,
			});
			setShowCreateModal(false);
			setContent("");
			refresh();
		} catch (err) {
			console.error("Error creating reflection:", err);
			alert("Error al guardar la reflexión. Intenta de nuevo.");
		}
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Reflexiones</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-primary"
						onClick={() => setShowCreateModal(true)}
					>
						Nueva reflexión
					</button>
				</div>
			</header>

			<main className="main">
				<div className="dashboard">
					{/* Stats */}
					<div className="card-grid">
						<StatCard
							label="Total reflexiones"
							value={reflections.length}
							trend="Todas"
							trendColor="var(--accent-calm)"
						/>
						<StatCard
							label="Esta semana"
							value={
								reflections.filter(
									(r) =>
										new Date(r.fecha_creacion) >
										new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
								).length
							}
							trend="Últimos 7 días"
							trendColor="var(--accent-green)"
						/>
						<StatCard
							label="Gratitud"
							value={reflections.filter((r) => r.tipo === "gratitude").length}
							trend="Tipo más frecuente"
							trendColor="var(--accent-green)"
						/>
					</div>

					{/* Create Reflection */}
					<div className="card">
						<h2>Nueva reflexión</h2>
						<div className="reflection-types">
							{REFLECTION_TYPES.map((type) => (
								<button
									type="button"
									key={type.id}
									className={`reflection-type-btn ${selectedType === type.id ? "active" : ""}`}
									onClick={() => setSelectedType(type.id)}
									style={{ "--type-color": type.color } as React.CSSProperties}
								>
									<span className="reflection-icon">{type.icon}</span>
									<span className="reflection-label">{type.label}</span>
								</button>
							))}
						</div>
						<div className="reflection-form">
							<label htmlFor="reflectionContent">Tu reflexión</label>
							<textarea
								id="reflectionContent"
								value={content}
								onChange={(e) => setContent(e.target.value)}
								rows={4}
								placeholder="Escribe tu reflexión aquí..."
							/>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => handleCreateReflection(selectedType, content)}
								disabled={creating || !content.trim()}
							>
								{creating ? "Guardando..." : "Guardar reflexión"}
							</button>
						</div>
					</div>

					{/* Reflections by Type */}
					<div className="card">
						<h2>Reflexiones por tipo</h2>
						<div className="reflections-by-type">
							{REFLECTION_TYPES.map((type) => {
								const typeReflections = reflections.filter(
									(r) => r.tipo === type.id,
								);
								if (typeReflections.length === 0) return null;
								return (
									<div
										key={type.id}
										className="type-section"
										style={
											{ "--type-color": type.color } as React.CSSProperties
										}
									>
										<h3>
											<span className="type-icon">{type.icon}</span>
											{type.label} ({typeReflections.length})
										</h3>
										<div className="type-reflections">
											{typeReflections.slice(0, 3).map((r) => (
												<div key={r.id} className="reflection-preview">
													<p>
														{r.contenido.substring(0, 100)}
														{r.contenido.length > 100 ? "..." : ""}
													</p>
													<time>{formatDate(r.fecha_creacion)}</time>
												</div>
											))}
										</div>
									</div>
								);
							})}
						</div>
					</div>

					{/* All Reflections */}
					<div className="card">
						<div className="card-header">
							<h2>Todas las reflexiones</h2>
						</div>
						{reflections.length > 0 ? (
							<div className="reflections-list">
								{reflections.map((r) => (
									<div
										key={r.id}
										className="reflection-card"
										style={
											{
												"--type-color":
													REFLECTION_TYPES.find((t) => t.id === r.tipo)
														?.color || "var(--accent-calm)",
											} as React.CSSProperties
										}
									>
										<div className="reflection-header">
											<span
												className="reflection-type"
												style={{
													backgroundColor: REFLECTION_TYPES.find(
														(t) => t.id === r.tipo,
													)?.color,
												}}
											>
												{REFLECTION_TYPES.find((t) => t.id === r.tipo)?.icon}
											</span>
											<time>{formatDate(r.fecha_creacion)}</time>
										</div>
										<p className="reflection-content">{r.contenido}</p>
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
								No hay reflexiones aún. ¡Escribe tu primera reflexión!
							</p>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}
