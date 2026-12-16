import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Indicator {
	name: string;
	value: number;
	color: string;
	description: string;
}

interface Action {
	id: string;
	icon: string;
	title: string;
	description: string;
}

const INDICATORS: Indicator[] = [
	{
		name: "Energía baja",
		value: 25,
		color: "var(--accent-rose)",
		description: "Nivel de energía ≤ 3 en check-ins recientes",
	},
	{
		name: "Estrés alto",
		value: 25,
		color: "var(--accent-rose)",
		description: "Nivel de estrés ≥ 7 en check-ins recientes",
	},
	{
		name: "Emoción muy baja",
		value: 20,
		color: "var(--accent-rose)",
		description: 'Estado emocional "very_low" detectado',
	},
	{
		name: "Emoción baja",
		value: 15,
		color: "var(--accent-amber)",
		description: 'Estado emocional "low" frecuente',
	},
	{
		name: "Estrés sostenido",
		value: 20,
		color: "var(--accent-amber)",
		description: "≥ 3 días con estrés ≥ 7 en últimos 7 días",
	},
];

const IMMEDIATE_ACTIONS: Action[] = [
	{
		id: "pause-mandatory",
		icon: "⏸️",
		title: "Pausa Obligatoria",
		description:
			"Detén tu tarea actual. Toma 15 minutos de desconexión total: sin pantallas, sin trabajo, solo respiración y movimiento suave.",
	},
	{
		id: "notify-network",
		icon: "📱",
		title: "Notificar a tu Red",
		description:
			'Envía un mensaje predefinido a tu contacto de confianza o manager: "Necesito una pausa por salud. Vuelvo en 30 min."',
	},
	{
		id: "protection-mode",
		icon: "🛡️",
		title: "Activar Modo Protección",
		description:
			"Silencia notificaciones no críticas. Bloquea reuniones por 2 horas. Solo permite comunicación de emergencia.",
	},
];

const RECOVERY_ACTIONS: Action[] = [
	{
		id: "session-gentle",
		icon: "💬",
		title: "Sesión con Gentle",
		description:
			"Agenda una conversación guiada para procesar la sobrecarga y definir límites claros.",
	},
	{
		id: "review-commitments",
		icon: "✅",
		title: "Revisar Compromisos",
		description:
			"Identifica 3 tareas que puedas delegar, posponer o cancelar. Prioriza solo lo esencial.",
	},
	{
		id: "medical-evaluation",
		icon: "🏥",
		title: "Evaluación Médica",
		description:
			"Si los síntomas persisten (insomnio, ansiedad, agotamiento), agenda consulta con profesional de salud mental.",
	},
];

const EMERGENCY_RESOURCES = [
	{
		id: "telefono-esperanza",
		icon: "📞",
		title: "Teléfono de la Esperanza",
		description: "Línea de prevención del suicidio",
		phone: "717 003 717 (España) / 988 (EE.UU.)",
	},
	{
		id: "crisis-text-line",
		icon: "💬",
		title: "Crisis Text Line",
		description: "Apoyo por mensaje de texto 24/7",
		phone: 'Envía "HOME" al 741741',
	},
	{
		id: "emergencias",
		icon: "🚑",
		title: "Emergencias",
		description: "Emergencias médicas inmediatas",
		phone: "112 (Europa) / 911 (EE.UU.)",
	},
	{
		id: "buscar-psicologo",
		icon: "🧠",
		title: "Buscar Psicólogo",
		description: "Directorio de profesionales de salud mental",
		phone: "Colegio Oficial de Psicólogos / Psychology Today",
	},
];

const IndicatorIcon = ({ color }: { color: string }) => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="10" />
		<path d="M12 6v6l4 2" />
	</svg>
);

const SafetyIcon = () => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<circle cx="12" cy="12" r="10" />
		<line x1="12" y1="8" x2="12" y2="12" />
		<line x1="12" y1="16" x2="12.01" y2="16" />
	</svg>
);

const AlertIcon = () => (
	<svg
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		aria-hidden="true"
	>
		<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
		<line x1="12" y1="9" x2="12" y2="13" />
		<line x1="12" y1="17" x2="12.01" y2="17" />
	</svg>
);

export function BurnoutSafety() {
	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>