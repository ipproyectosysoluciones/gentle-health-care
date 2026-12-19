import type React from "react";
import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import {
	useGetUser,
	usePreferences,
	useUpdatePreferences,
	useUpdateProfile,
} from "../hooks/useTauriApi";
import * as api from "../lib/api-client";

const TIMEZONES = [
	"UTC",
	"Europe/Madrid",
	"America/New_York",
	"America/Los_Angeles",
	"America/Mexico_City",
	"America/Bogota",
	"America/Argentina/Buenos_Aires",
	"America/Santiago",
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

export function SettingsPage() {
	const { user, refreshUser } = useAppContext();
	const {
		data: preferences,
		loading: prefsLoading,
		refetch: refetchPrefs,
	} = usePreferences(user?.id || "");
	const { execute: updatePrefs, loading: updating } = useUpdatePreferences();
	const { execute: updateProfile } = useUpdateProfile();
	const { execute: getUser } = useGetUser();

	const [activeTab, setActiveTab] = useState<"general" | "notifications">("general");
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

	const [formData, setFormData] = useState({
		nombre_visual: user?.nombre_visual || "",
		email: user?.email || "",
		idioma: preferences?.idioma || "es",
		zona_horaria: preferences?.zona_horaria || "UTC",
		horario_inicio_trabajo: preferences?.horario_inicio_trabajo || "09:00",
		horario_fin_trabajo: preferences?.horario_fin_trabajo || "18:00",
		recordatorios_pausa: preferences?.recordatorios_pausa ?? true,
		intervalo_pausa_minutos: preferences?.intervalo_pausa_minutos || 90,
	});

	const handleChange = (field: string, value: unknown) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setSaving(true);
		setMessage(null);
		try {
			if (formData.nombre_visual !== user?.nombre_visual || formData.email !== user?.email) {
				const profileInput: { nombre_visual: string; email?: string } = { nombre_visual: formData.nombre_visual };
				if (formData.email.trim()) profileInput.email = formData.email;
				await updateProfile(user?.id || "", profileInput);
			}
			const updateInput: Record<string, unknown> = {};
			["idioma", "zona_horaria", "horario_inicio_trabajo", "horario_fin_trabajo", "recordatorios_pausa", "intervalo_pausa_minutos"].forEach((key) => {
				if (formData[key as keyof typeof formData] !== undefined) updateInput[key] = formData[key as keyof typeof formData];
			});
			await updatePrefs(user?.id || "", updateInput);
			setMessage({ type: "success", text: "Configuración guardada correctamente" });
			refreshUser();
		} catch (err) {
			console.error("Error saving settings:", err);
			setMessage({ type: "error", text: "Error al guardar la configuración" });
		} finally { setSaving(false); }
	};

	const handleReset = () => {
		if (preferences) {
			setFormData({ nombre_visual: user?.nombre_visual || "", email: user?.email || "", idioma: preferences.idioma || "es", zona_horaria: preferences.zona_horaria || "UTC", horario_inicio_trabajo: preferences.horario_inicio_trabajo || "09:00", horario_fin_trabajo: preferences.horario_fin_trabajo || "18:00", recordatorios_pausa: preferences.recordatorios_pausa ?? true, intervalo_pausa_minutos: preferences.intervalo_pausa_minutos || 90 });
		}
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar"><h1 className="page-title">Configuración</h1><div className="topbar-actions"><button className="btn btn-secondary" onClick={handleReset} disabled={saving}>Restablecer</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Guardando..." : "Guardar cambios"}</button></div></header>
			<main className="main"><div className="settings-page"><aside className="settings-sidebar"><nav className="settings-nav" aria-label="Configuración"><button className={`settings-nav-item ${activeTab === "general" ? "active" : ""}`} onClick={() => setActiveTab("general")}><span className="nav-icon">⚙️</span><span>General</span></button><button className={`settings-nav-item ${activeTab === "notifications" ? "active" : ""}`} onClick={() => setActiveTab("notifications")}><span className="nav-icon">🔔</span><span>Notificaciones</span></button></nav></aside><div className="settings-content">{message && <div className={`message message-${message.type}`} onClick={() => setMessage(null)}>{message.text}</div>}{activeTab === "general" && (<div className="settings-section"><h2>Información personal</h2><div className="form-grid"><div className="form-group"><label htmlFor="nombre_visual">Nombre visible</label><input id="nombre_visual" type="text" value={formData.nombre_visual} onChange={(e) => setFormData((prev) => ({ ...prev, nombre_visual: e.target.value }))}/></div><div className="form-group"><label htmlFor="email">Email</label><input id="email" type="email" value={formData.email} onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}/></div></div><h2>Preferencias de horario</h2><div className="form-grid"><div className="form-group"><label htmlFor="zona_horaria">Zona horaria</label><select id="zona_horaria" value={formData.zona_horaria} onChange={(e) => setFormData((prev) => ({ ...prev, zona_horaria: e.target.value }))}>{TIMEZONES.map((tz) => (<option key={tz} value={tz}>{tz}</option>))}</select></div><div className="form-group"><label htmlFor="idioma">Idioma</label><select id="idioma" value={formData.idioma} onChange={(e) => setFormData((prev) => ({ ...prev, idioma: e.target.value }))}><option value="es">Español</option><option value="en">English</option></select></div></div><div className="form-grid"><div className="form-group"><label htmlFor="horario_inicio_trabajo">Inicio de jornada</label><input id="horario_inicio_trabajo" type="time" value={formData.horario_inicio_trabajo} onChange={(e) => setFormData((prev) => ({ ...prev, horario_inicio_trabajo: e.target.value }))}/></div><div className="form-group"><label htmlFor="horario_fin_trabajo">Fin de jornada</label><input id="horario_fin_trabajo" type="time" value={formData.horario_fin_trabajo} onChange={(e) => setFormData((prev) => ({ ...prev, horario_fin_trabajo: e.target.value }))}/></div></div></div>)}{activeTab === "notifications" && (<div className="settings-section"><h2>Recordatorios y notificaciones</h2><div className="settings-options"><label className="toggle-option"><input type="checkbox" checked={formData.recordatorios_pausa} onChange={(e) => setFormData((prev) => ({ ...prev, recordatorios_pausa: e.target.checked }))}/><span>Recordatorios de pausa</span></label><div className="form-group"><label htmlFor="intervalo_pausa_minutos">Intervalo entre pausas (minutos)</label><input id="intervalo_pausa_minutos" type="number" min="5" max="180" value={formData.intervalo_pausa_minutos} onChange={(e) => setFormData((prev) => ({ ...prev, intervalo_pausa_minutos: Number(e.target.value) }))}/></div></div><h2>Seguimiento y monitoreo</h2><div className="settings-options"><label className="toggle-option"><input type="checkbox" checked={formData.seguimiento_estres} onChange={(e) => setFormData((prev) => ({ ...prev, seguimiento_estres: e.target.checked }))}/><span>Seguimiento de estrés</span></label><label className="toggle-option"><input type="checkbox" checked={formData.apoyo_impostor} onChange={(e) => setFormData((prev) => ({ ...prev, apoyo_impostor: e.target.checked }))}/><span>Apoyo para síndrome del impostor</span></label><label className="toggle-option"><input type="checkbox" checked={formData.prompts_reflexion} onChange={(e) => setFormData((prev) => ({ ...prev, prompts_reflexion: e.target.checked }))}/><span>Prompts de reflexión</span></label><label className="toggle-option"><input type="checkbox" checked={formData.monitoreo_burnout} onChange={(e) => setFormData((prev) => ({ ...prev, monitoreo_burnout: e.target.checked }))}/><span>Monitoreo de burnout</span></label><label className="toggle-option"><input type="checkbox" checked={formData.notificaciones} onChange={(e) => setFormData((prev) => ({ ...prev, notificaciones: e.target.checked }))}/><span>Notificaciones push</span></label></div></div>)}</div></main></div>
	);
}
