import type React from "react";

interface TTTSettingsProps {
	value: string;
	onChange: (value: string) => void;
	model: string;
	onModelChange: (value: string) => void;
	language: string;
	onLanguageChange: (value: string) => void;
	processOnDevice: boolean;
	onProcessOnDeviceChange: (value: boolean) => void;
}

export function TTTSettings({
	value,
	onChange,
	model,
	onModelChange,
	language,
	onLanguageChange,
	processOnDevice,
	onProcessOnDeviceChange,
}: TTTSettingsProps) {
	return (
		<article
			className="section-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "var(--radius-lg)",
				padding: "var(--space-6)",
				marginBottom: "var(--space-6)",
			}}
		>
			<h2
				className="section-title"
				style={{
					fontSize: "var(--text-lg)",
					fontWeight: 600,
					marginBottom: "var(--space-1)",
				}}
			>
				Configuración de Voz
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Elige el modelo de síntesis de voz. Los modelos locales procesan todo en tu dispositivo.
			</p>
			<div className="setting-row">
				<div className="setting-label">
					Modelo de voz
				</div>
				<select
					value={model}
					onChange={(e) => onModelChange(e.target.value)}
				>
					<option value="es-ES">Carlos (es-ES)</option>
					<option value="en-US">David (en-US)</option>
					<option value="fr-FR">Paul (fr-FR)</option>
				</select>
			</div>
			<div className="setting-row">
				<div className="setting-label">
					Velocidad
				</div>
				<input
					type="range"
					min="0.5"
					max="2.0"
					step="0.1"
					value={value}
					onChange={(e) => onChange(e.target.value)}
				/>
				<span>{parseFloat(value).toFixed(1)}x</span>
			</div>
			<div className="setting-row">
				<div className="setting-label">
					Volumen
				</div>
				<input
					type="range"
					min="0"
					max="1"
					step="0.1"
					value={value}
					onChange={(e) => onChange(e.target.value)}
				/>
				<span>{Math.round(parseFloat(value) * 100)}%</span>
			</div>
		</article>
	);
}
