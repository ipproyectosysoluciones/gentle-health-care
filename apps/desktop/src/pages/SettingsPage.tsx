import type React from "react";
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { usePreferences, useUpdatePreferences } from "../hooks/useTauriApi";

export function SettingsPage() {
	const { user, refreshUser } = useAppContext();
	const { data: preferences } = usePreferences(user?.id || "");
	const { execute: updatePrefs } = useUpdatePreferences();

	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

	const [formData, setFormData] = useState({
		recordatorios_pausa: preferences?.recordatorios_pausa ?? true,
		intervalo_pausa_minutos: preferences?.intervalo_pausa_minutos || 90,
		seguimiento_estres: preferences?.seguimiento_estres ?? true,
		apoyo_impostor: preferences?.apoyo_impostor ?? true,
		prompts_reflexion: preferences?.prompts_reflexion ?? true,
		monitoreo_burnout: preferences?.monitoreo_burnout ?? true,
		notificaciones: preferences?.notificaciones ?? true,
	});

	const handleSave = async () => {
		setSaving(true);
		setMessage(null);
		try {
			const updateInput: Record<string, unknown> = {};
			["recordatorios_pausa", "intervalo_pausa_minutos", "seguimiento_estres", "apoyo_impostor", "prompts_reflexion", "monitoreo_burnout", "notificaciones"].forEach((key) => {
				if (formData[key as keyof typeof formData] !== undefined) updateInput[key] = formData[key as keyof typeof formData];
			});
			await updatePrefs(user?.id || "", updateInput);
			setMessage({ type: "success", text: "Configuración guardada" });
			refreshUser();
		} catch (err) { console.error(err); setMessage({ type: "error", text: "Error al guardar" }); }
		finally { setSaving(false); }
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page"><header className="topbar"><h1 className="page-title">Configuración</h1><div className="topbar-actions"><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Guardando..." : "Guardar cambios"}</button></div></header>
		<main className="main"><div className="settings-page"><aside className="settings-sidebar"><nav className="settings-nav"><button className="settings-nav-item" disabled><span className="nav-icon">⚙️</span><span>General</span></button><button className={`settings-nav-item active`}><span className="nav-icon">🔔</span><span>Notificaciones</span></button></nav></aside><div className="settings-content">{message && <div className={`message message-${message.type}`} onClick={() => setMessage(null)}>{message.text}</div>}<div className="settings-section"><h2>Recordatorios y notificaciones</h2><div className="settings-options"><label className="toggle-option"><input type="checkbox" checked={formData.recordatorios_pausa} onChange={(e) => setFormData((prev) => ({ ...prev, recordatorios_pausa: e.target.checked }))}/><span>Recordatorios de pausa</span></label><div className="form-group"><label htmlFor="intervalo_pausa_minutos">Intervalo entre pausas (minutos)</label><input id="intervalo_pausa_minutos" type="number" min="5" max="180" value={formData.intervalo_pausa_minutos} onChange={(e) => setFormData((prev) => ({ ...prev, intervalo_pausa_minutos: Number(e.target.value) }))}/></div></div><h2>Seguimiento y monitoreo</h2><div className="settings-options"><label className="toggle-option"><input type="checkbox" checked={formData.seguimiento_estres}/><span>Seguimiento de estrés</span></label><label className="toggle-option"><input type="checkbox" checked={formData.apoyo_impostor}/><span>Apoyo para síndrome del impostor</span></label><label className="toggle-option"><input type="checkbox" checked={formData.prompts_reflexion}/><span>Prompts de reflexión</span></label><label className="toggle-option"><input type="checkbox" checked={formData.monitoreo_burnout}/><span>Monitoreo de burnout</span></label><label className="toggle-option"><input type="checkbox" checked={formData.notificaciones}/><span>Notificaciones push</span></label></div></div></div></div></main></div>
	);
}
export function SettingsPage() { return null; }
