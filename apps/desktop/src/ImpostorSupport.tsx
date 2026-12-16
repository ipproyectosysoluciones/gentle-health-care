import type React from "react";
import { useState } from "react";

interface Exercise {
	id: string;
	name: string;
	description: string;
	icon: string;
	duration: string;
	sessions: string;
	level: string;
	progress: number;
}

const EXERCISES: Exercise[] = [
	{
		id: "1",
		name: "Registro de Pensamientos",
		description:
			"Identifica y anota pensamientos automáticos de impostor cuando aparecen.",
		icon: "🔍",
		duration: "10 min",
		sessions: "3 sesiones",
		level: "Principiante",
		progress: 60,
	},
	{
		id: "2",
		name: "Reformulación Cognitiva",
		description:
			'Transforma pensamientos de "no soy suficiente" en "estoy aprendiendo y creciendo".',
		icon: "🔄",
		duration: "15 min",
		sessions: "4 sesiones",
		level: "Intermedio",
		progress: 25,
	},
	{
		id: "3",
		name: "Inventario de Logros",
		description:
			"Recopila evidencia objetiva de tus competencias y éxitos pasados.",
		icon: "📊",
		duration: "20 min",
		sessions: "2 sesiones",
		level: "Intermedio",
		progress: 0,
	},
	{
		id: "4",
		name: "Compartir y Normalizar",
		description:
			"Conversa con pares de confianza para darte cuenta de que no estás solo.",
		icon: "🤝",
		duration: "30 min",
		sessions: "1 sesión",
		level: "Avanzado",
		progress: 0,
	},
];

const STEPS = [
	{ id: 1, label: "Identificar" },
	{ id: 2, label: "Reformular" },
	{ id: 3, label: "Evidencia" },
	{ id: 4, label: "Integrar" },
];

export function ImpostorSupport() {
	const [activeExercise, setActiveExercise] = useState<string>("1");

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<ul className="nav" aria-label="Navegación principal" role="list">
					<NavItem href="/" icon={<HomeIcon />} label="Inicio" />
					<NavItem href="/tracking" icon={<ChartIcon />} label="Seguimiento" />
					<NavItem href="/breaks" icon={<ClockIcon />} label="Pausas" />
					<NavItem
						href="/companion"
						icon={<MessageIcon />}
						label="Acompañamiento"
					/>
					<NavItem href="/burnout" icon={<ShieldIcon />} label="Burnout" />
					<NavItem href="/voice" icon={<MicIcon />} label="Voz" />
					<NavItem
						href="/settings"
						icon={<SettingsIcon />}
						label="Configuración"
					/>
				</ul>
			</nav>

			<main className="main">
				<header className="topbar">
					<h1 className="page-title">Síndrome del Impostor</h1>
					<div className="topbar-actions">
						<button
							type="button"
							className="btn btn-ghost btn-sm"
							aria-label="Tema"
						>
							<ThemeIcon />
						</button>
						<button
							className="btn btn-ghost btn-sm"
							aria-label="Notificaciones"
						>
							<BellIcon />
						</button>
						<div
							style={{
								width: 36,
								height: 36,
								borderRadius: "50%",
								background: "var(--accent-calm-light)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								color: "var(--accent-calm)",
							}}
						>
							AL
						</div>
					</div>
				</header>

				<div
					className="impostor-header"
					style={{
						textAlign: "center",
						padding: "var(--space-8) var(--space-4)",
						marginBottom: "var(--space-6)",
					}}
				>
					<h1
						className="impostor-title"
						style={{
							fontSize: "var(--text-2xl)",
							fontWeight: 600,
							marginBottom: "var(--space-2)",
						}}
					>
						Apoyo para el Síndrome del Impostor
					</h1>
					<p
						className="impostor-subtitle"
						style={{
							color: "var(--text-secondary)",
							maxWidth: 600,
							margin: "0 auto",
						}}
					>
						Ejercicios guiados para reconocer tus logros, reformular
						pensamientos y construir confianza basada en evidencia.
					</p>
				</div>

				<div
					className="stepper"
					role="navigation"
					aria-label="Progreso del programa"
					style={{
						display: "flex",
						justifyContent: "center",
						gap: "var(--space-4)",
						marginBottom: "var(--space-8)",
						flexWrap: "wrap",
					}}
				>
					{STEPS.map((step, index) => (
						<div
							key={step.id}
							className="step"
							style={{
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "var(--space-2)",
								minWidth: 80,
							}}