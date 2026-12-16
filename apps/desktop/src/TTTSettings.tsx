import type React from "react";

interface TTTSettingsProps {
	value: number;
	onChange: (value: number) => void;
	voice: string;
	onVoiceChange: (value: string) => void;
}

export function TTTSettings({
	value,
	onChange,
	voice,
	onVoiceChange,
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
				Síntesis de Voz (TTS)
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Configura la voz con la que Gentle te responde.
			</p>
			<div className="setting-row" style={{ marginBottom: "var(--space-4)" }}>
				<div className="setting-info" style={{ flex: 1 }}>
					<div className="setting-label" style={{ fontWeight: 500 }}>
						Velocidad
					</div>
					<div className="setting-desc">
						Velocidad de reproducción del habla
					</div>
				</div>
				<input
					type="range"
					min="0.5"
					max="2"
					step="0.1"
					value={value}
					onChange={(e) => onChange(Number(e.target.value))}
					style={{
						width: "var(--space-12)",
						height: 6,
						accentColor: "var(--accent-calm)",
					}}
				/>
				<div className="setting-value">
					{Math.round(value * 100)}%
				</div>
			</div>
			<div className="setting-row" style={{ marginBottom: "var(--space-4)" }}>
				<div className="setting-info" style={{ flex: 1 }}>
					<div className="setting-label" style={{ fontWeight: 500 }}>
						Volumen
					</div>
					<div className="setting-desc">
						Volumen de salida de voz
					</div>
				</div>
				<input
					type="range"
					min="0"
					max="1"
					step="0.1"
					value={value}
					onChange={(e) => onChange(Number(e.target.value))}
					style={{
						width: "var(--space-12)",
						height: 6,
						accentColor: "var(--accent-calm)",
					}}
				/>
				<div className="setting-value">
					{Math.round(value * 100)}%
				</div>
			</div>
			<div className="setting-row">
				<div className="setting-info" style={{ flex: 1 }}>
					<div className="setting-label" style={{ fontWeight: 500 }}>
						Voz
					</div>
					<div className="setting-desc">
						Voz de síntesis utilizada
					</div>
				</div>
				<select
					value={voice}
					onChange={(e) => onVoiceChange(e.target.value)}
					style={{
						padding: "var(--space-2) var(--space-3)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-md)",
						background: "var(--bg-primary)",
						color: "var(--text-primary)",
						minHeight: 44,
						minWidth: 200,
					}}
				>
					<option value="carlos">Carlos (es-ES)</option>
					<option value="lucia">Lucía (es-ES)</option>
					<option value="pablo">Pablo (es-ES)</option>
				</select>
			</div>
		</article>
	);
}
