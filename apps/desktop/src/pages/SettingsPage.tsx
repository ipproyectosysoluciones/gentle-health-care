import type React from "react";
import { useEffect, useState } from "react";
import { StatCard } from "../StatCard";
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

	const [activeTab, setActiveTab] = useState<
		"general" | "notifications" | "privacy" | "appearance" | "data"
	>("general");
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState<{
		type: "success" | "error";
		text: string;
	} | null>(null);
	const [importFile, setImportFile] = useState<File | null>(null);

	const [formData, setFormData] = useState({
		nombre_visual: user?.nombre_visual || "",
		email: user?.email || "",
		idioma: preferences?.idioma || "es",
		zona_horaria: preferences?.zona_horaria || "UTC",
		horario_inicio_trabajo: preferences?.horario_inicio_trabajo || "09:00",
		horario_fin_trabajo: preferences?.horario_fin_trabajo || "18:00",
		recordatorios_pausa: preferences?.recordatorios_pausa ?? true,
		intervalo_pausa_minutos: preferences?.intervalo_pausa_minutos || 90,
		seguimiento_estres: preferences?.seguimiento_estres ?? true,
		apoyo_impostor: preferences?.apoyo_impostor ?? true,
		prompts_reflexion: preferences?.prompts_reflexion ?? true,
		monitoreo_burnout: preferences?.monitoreo_burnout ?? true,
		notificaciones: preferences?.notificaciones ?? true,
		tema: preferences?.tema || "system",
	});

	const handleChange = (field: string, value: unknown) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setSaving(true);
		setMessage(null);
		try {
			// Update profile if name or email changed
			if (
				formData.nombre_visual !== user?.nombre_visual ||
				formData.email !== user?.email
			) {
				const profileInput: { nombre_visual: string; email?: string } = {
					nombre_visual: formData.nombre_visual,
				};
				if (formData.email.trim()) profileInput.email = formData.email;
				await updateProfile(user?.id || "", profileInput);
			}

			// Update preferences
			const updateInput: Record<string, unknown> = {};
			[
				"idioma",
				"zona_horaria",
				"horario_inicio_trabajo",
				"horario_fin_trabajo",
				"recordatorios_pausa",
				"intervalo_pausa_minutos",
				"seguimiento_estres",
				"apoyo_impostor",
				"prompts_reflexion",
				"monitoreo_burnout",
				"notificaciones",
				"tema",
			];
			for (const key of [
				"idioma",
				"zona_horaria",
				"horario_inicio_trabajo",
				"horario_fin_trabajo",
				"recordatorios_pausa",
				"intervalo_pausa_minutos",
				"seguimiento_estres",
				"apoyo_impostor",
				"prompts_reflexion",
				"monitoreo_burnout",
				"notificaciones",
				"tema",
			]) {
				if (formData[key as keyof typeof formData] !== undefined) {
					updateInput[key] = formData[key as keyof typeof formData];
				}
			}

			await updatePrefs(user?.id || "", updateInput);
			setMessage({
				type: "success",
				text: "Configuración guardada correctamente",
			});
			refreshUser();
		} catch (err) {
			console.error("Error saving settings:", err);
			setMessage({ type: "error", text: "Error al guardar la configuración" });
		} finally {
			setSaving(false);
		}
	};

	const handleReset = () => {
		if (preferences) {
			setFormData({
				nombre_visual: user?.nombre_visual || "",
				email: user?.email || "",
				idioma: preferences.idioma || "es",
				zona_horaria: preferences.zona_horaria || "UTC",
				horario_inicio_trabajo: preferences.horario_inicio_trabajo || "09:00",
				horario_fin_trabajo: preferences.horario_fin_trabajo || "18:00",
				recordatorios_pausa: preferences.recordatorios_pausa ?? true,
				intervalo_pausa_minutos: preferences.intervalo_pausa_minutos || 90,
				seguimiento_estres: preferences.seguimiento_estres ?? true,
				apoyo_impostor: preferences.apoyo_impostor ?? true,
				prompts_reflexion: preferences.prompts_reflexion ?? true,
				monitoreo_burnout: preferences.monitoreo_burnout ?? true,
				notificaciones: preferences.notificaciones ?? true,
				tema: preferences.tema || "system",
			});
		}
	};

	const exportData = () => {
		alert("Función de exportación en desarrollo");
	};

	const exportCSV = () => {
		alert("Exportación CSV en desarrollo");
	};

	const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			setImportFile(file);
			alert("Importación en desarrollo");
		}
	};

	const confirmDeleteAccount = () => {
		if (
			confirm(
				"¿Estás seguro de que quieres eliminar tu cuenta y todos tus datos? Esta acción es irreversible.",
			)
		) {
			alert("Eliminación de cuenta en desarrollo");
		}
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Configuración</h1>
				<div className="topbar-actions">
					<button
						type="button"
						className="btn btn-secondary"
						onClick={handleReset}
						disabled={saving}
					>
						Restablecer
					</button>
					<button
						type="button"
						className="btn btn-primary"
						onClick={handleSave}
						disabled={saving}
					>
						{saving ? "Guardando..." : "Guardar cambios"}
					</button>
				</div>
			</header>

			<main className="main">
				<div className="settings-page">
					<aside className="settings-sidebar">
						<nav className="settings-nav" aria-label="Configuración">
							<button
								type="button"
								className={`settings-nav-item ${activeTab === "general" ? "active" : ""}`}
								onClick={() => setActiveTab("general")}
							>
								<span className="nav-icon">⚙️</span>
								<span>General</span>
							</button>
							<button
								type="button"
								className={`settings-nav-item ${activeTab === "notifications" ? "active" : ""}`}
								onClick={() => setActiveTab("notifications")}
							>
								<span className="nav-icon">🔔</span>
								<span>Notificaciones</span>
							</button>
							<button
								type="button"
								className={`settings-nav-item ${activeTab === "privacy" ? "active" : ""}`}
								onClick={() => setActiveTab("privacy")}
							>
								<span className="nav-icon">🔒</span>
								<span>Privacidad</span>
							</button>
							<button
								type="button"
								className={`settings-nav-item ${activeTab === "appearance" ? "active" : ""}`}
								onClick={() => setActiveTab("appearance")}
							>
								<span className="nav-icon">🎨</span>
								<span>Apariencia</span>
							</button>
							<button
								type="button"
								className={`settings-nav-item ${activeTab === "data" ? "active" : ""}`}
								onClick={() => setActiveTab("data")}
							>
								<span className="nav-icon">💾</span>
								<span>Datos</span>
							</button>
						</nav>
					</aside>

					<div className="settings-content">
						{message && (
							<div
								className={`message message-${message.type}`}
								onClick={() => setMessage(null)}
								onKeyDown={(e) => e.stopPropagation()}
							>
								{message.text}
							</div>
						)}

						{activeTab === "general" && (
							<div className="settings-section">
								<h2>Información personal</h2>
								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="nombre_visual">Nombre visible</label>
										<input
											id="nombre_visual"
											type="text"
											value={formData.nombre_visual}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													nombre_visual: e.target.value,
												}))
											}
										/>
									</div>
									<div className="form-group">
										<label htmlFor="email">Email</label>
										<input
											id="email"
											type="email"
											value={formData.email}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													email: e.target.value,
												}))
											}
										/>
									</div>
								</div>

								<h2>Preferencias de horario</h2>
								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="zona_horaria">Zona horaria</label>
										<select
											id="zona_horaria"
											value={formData.zona_horaria}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													zona_horaria: e.target.value,
												}))
											}
										>
											{TIMEZONES.map((tz) => (
												<option key={tz} value={tz}>
													{tz}
												</option>
											))}
										</select>
									</div>
									<div className="form-group">
										<label htmlFor="idioma">Idioma</label>
										<select
											id="idioma"
											value={formData.idioma}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													idioma: e.target.value,
												}))
											}
										>
											<option value="es">Español</option>
											<option value="en">English</option>
										</select>
									</div>
								</div>

								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="horario_inicio_trabajo">
											Inicio de jornada
										</label>
										<input
											id="horario_inicio_trabajo"
											type="time"
											value={formData.horario_inicio_trabajo}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													horario_inicio_trabajo: e.target.value,
												}))
											}
										/>
									</div>
									<div className="form-group">
										<label htmlFor="horario_fin_trabajo">Fin de jornada</label>
										<input
											id="horario_fin_trabajo"
											type="time"
											value={formData.horario_fin_trabajo}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													horario_fin_trabajo: e.target.value,
												}))
											}
										/>
									</div>
								</div>
							</div>
						)}

						{activeTab === "notifications" && (
							<div className="settings-section">
								<h2>Recordatorios y notificaciones</h2>
								<div className="settings-options">
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.recordatorios_pausa}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													recordatorios_pausa: e.target.checked,
												}))
											}
										/>
										<span>Recordatorios de pausa</span>
									</label>
									<div className="form-group">
										<label htmlFor="intervalo_pausa_minutos">
											Intervalo entre pausas (minutos)
										</label>
										<input
											id="intervalo_pausa_minutos"
											type="number"
											min="5"
											max="180"
											value={formData.intervalo_pausa_minutos}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													intervalo_pausa_minutos: Number(e.target.value),
												}))
											}
										/>
									</div>
								</div>

								<h2>Seguimiento y monitoreo</h2>
								<div className="settings-options">
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.seguimiento_estres}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													seguimiento_estres: e.target.checked,
												}))
											}
										/>
										<span>Seguimiento de estrés</span>
									</label>
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.apoyo_impostor}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													apoyo_impostor: e.target.checked,
												}))
											}
										/>
										<span>Apoyo para síndrome del impostor</span>
									</label>
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.prompts_reflexion}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													prompts_reflexion: e.target.checked,
												}))
											}
										/>
										<span>Prompts de reflexión</span>
									</label>
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.monitoreo_burnout}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													monitoreo_burnout: e.target.checked,
												}))
											}
										/>
										<span>Monitoreo de burnout</span>
									</label>
									<label className="toggle-option">
										<input
											type="checkbox"
											checked={formData.notificaciones}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													notificaciones: e.target.checked,
												}))
											}
										/>
										<span>Notificaciones push</span>
									</label>
								</div>
							</div>
						)}

						{activeTab === "privacy" && (
							<div className="settings-section">
								<h2>Privacidad y datos</h2>
								<div className="settings-options">
									<label className="toggle-option">
										<input type="checkbox" defaultChecked disabled />
										<span>
											Cifrado local de datos sensibles (siempre activado)
										</span>
									</label>
									<label className="toggle-option">
										<input type="checkbox" defaultChecked disabled />
										<span>Datos nunca salen del dispositivo (local-first)</span>
									</label>
								</div>

								<h2>Consentimientos</h2>
								<div className="settings-options">
									<label className="toggle-option">
										<input type="checkbox" defaultChecked />
										<span>Seguimiento emocional</span>
									</label>
									<label className="toggle-option">
										<input type="checkbox" defaultChecked />
										<span>Registro de estrés</span>
									</label>
									<label className="toggle-option">
										<input type="checkbox" />
										<span>Grabaciones de voz (opcional)</span>
									</label>
								</div>

								<h2>Retención de datos</h2>
								<p className="settings-description">
									Los datos se almacenan localmente en tu dispositivo. Puedes
									exportar o eliminar tus datos en cualquier momento desde la
									pestaña "Datos".
								</p>
							</div>
						)}

						{activeTab === "appearance" && (
							<div className="settings-section">
								<h2>Apariencia</h2>
								<div className="form-group">
									<label htmlFor="tema">Tema</label>
									<select
										id="tema"
										value={formData.tema}
										onChange={(e) =>
											setFormData((prev) => ({ ...prev, tema: e.target.value }))
										}
									>
										<option value="system">Sistema</option>
										<option value="light">Claro</option>
										<option value="dark">Oscuro</option>
									</select>
								</div>

								<h2>Idioma</h2>
								<div className="form-group">
									<label htmlFor="idioma">Idioma</label>
									<select
										id="idioma"
										value={formData.idioma}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												idioma: e.target.value,
											}))
										}
									>
										<option value="es">Español</option>
										<option value="en">English</option>
									</select>
								</div>

								<h2>Zona horaria</h2>
								<div className="form-group">
									<label htmlFor="zona_horaria">Zona horaria</label>
									<select
										id="zona_horaria"
										value={formData.zona_horaria}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												zona_horaria: e.target.value,
											}))
										}
									>
										{TIMEZONES.map((tz) => (
											<option key={tz} value={tz}>
												{tz}
											</option>
										))}
									</select>
								</div>
							</div>
						)}

						{activeTab === "data" && (
							<div className="settings-section">
								<h2>Exportar datos</h2>
								<div className="data-actions">
									<button
										type="button"
										className="btn btn-primary"
										onClick={exportData}
									>
										Exportar todos los datos (JSON)
									</button>
									<button
										type="button"
										className="btn btn-outline"
										onClick={exportCSV}
									>
										Exportar CSV
									</button>
								</div>

								<h2>Importar datos</h2>
								<div className="data-actions">
									<input
										type="file"
										accept=".json"
										onChange={handleImportData}
										className="file-input"
									/>
									<button
										type="button"
										className="btn btn-primary"
										disabled={!importFile}
									>
										Importar JSON
									</button>
								</div>

								<h2>Eliminar cuenta</h2>
								<div className="danger-zone">
									<p className="warning-text">
										Esta acción eliminará permanentemente todos tus datos y no
										se puede deshacer.
									</p>
									<button
										type="button"
										className="btn btn-danger"
										onClick={confirmDeleteAccount}
									>
										Eliminar mi cuenta y todos mis datos
									</button>
								</div>
							</div>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}
