import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Indicator {
	name: string;
	value: number;
	color: string;
	icon: React.ReactNode;
	description: string;
}

interface Action {
	icon: string;
	name: string;
	description: string;
	primary: boolean;
	onClick: () => void;
}

const INDICATORS: Indicator[] = [
	{
		name: "Estrés sostenido",
		value: 68,
		color: "var(--accent-amber)",
		description: "Nivel de estrés mantenido en el tiempo",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Estrés sostenido"
			>
				<title>Estrés sostenido</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Recuperación",
		value: 72,
		color: "var(--accent-green)",
		description: "Capacidad de recuperación entre jornadas",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Recuperación"
			>
				<title>Recuperación</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Carga laboral",
		value: 78,
		color: "var(--accent-rose)",
		description: "Intensidad y volumen de trabajo actual",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Carga laboral"
			>
				<title>Carga laboral</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
	{
		name: "Satisfacción",
		value: 65,
		color: "var(--accent-green)",
		description: "Satisfacción general con el trabajo",
		icon: (
			<svg
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				aria-label="Satisfacción"
			>
				<title>Satisfacción</title>
				<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
				<polyline points="22 4 12 14.01 9 11.01" />
			</svg>
		),
	},
];

const ACTIONS: Action[] = [
	{
		icon: "⏸️",
		name: "Programar pausas",
		description:
			"Tu carga laboral está alta. Programa micro-pausas cada 90 min.",
		primary: true,
		onClick: () => alert("Configurando recordatorios de pausa..."),
	},
	{
		icon: "🧘",
		name: "Respiración guiada",
		description: "Reduce el estrés sostenido con ejercicios de 3 minutos.",
		primary: true,
		onClick: () => alert("Iniciando respiración guiada..."),
	},
	{
		icon: "💬",
		name: "Hablar con Gentle",
		description:
			"Conversa sobre tus preocupaciones y recibe apoyo personalizado.",
		primary: false,
		onClick: () => alert("Abriendo chat con Gentle..."),
	},
	{
		icon: "📊",
		name: "Ver informe detallado",
		description:
			"Análisis completo de tendencias y recomendaciones personalizadas.",
		primary: false,
		onClick: () => alert("Abriendo informe detallado..."),
	},
];

export function BurnoutPrevention() {
	const [riskLevel, setRiskLevel] = useState(52);
	const gaugeRef = useRef<SVGCircleElement>(null);

	useEffect(() => {
		const circumference = 2 * Math.PI * 120;
		const offset = circumference - (riskLevel / 100) * circumference;
		if (gaugeRef.current) {
			gaugeRef.current.style.strokeDashoffset = offset.toString();
		}
	}, [riskLevel]);

	const getRiskClass = () => {
		if (riskLevel < 30) return "risk-low";
		if (riskLevel < 70) return "risk-medium";
		return "risk-high";
	};

	const getRiskLabel = () => {
		if (riskLevel < 30) return "Riesgo Bajo";
		if (riskLevel < 70) return "Riesgo Moderado";
		return "Riesgo Alto";
	};

	return (
		<div className="page">
			<nav className="sidebar" aria-label="Navegación principal">
				<div className="sidebar-header">Gentle Health Care</div>
				<ul className="nav" aria-label="Navegación principal">
					<NavItem href="/" icon={<HomeIcon />} label="Inicio" />
					<NavItem href="/tracking" icon={<ChartIcon />} label="Seguimiento" />
					<NavItem href="/breaks" icon={<ClockIcon />} label="Pausas" />
					<NavItem
						href="/companion"
						icon={<MessageIcon />}