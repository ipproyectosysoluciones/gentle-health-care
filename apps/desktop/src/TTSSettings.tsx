import type React from "react";

interface TTSSettingsProps {
	volume: number;
	onVolumeChange: (value: number) => void;
	rate: number;
	onRateChange: (value: number) => void;
	voice: string;
	onVoiceChange: (value: string) => void;
}

export function TTSSettings({
	volume,
	onVolumeChange,
	rate,
	onRateChange,
	voice,
	onVoiceChange,
}: TTSSettingsProps) {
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
			<div
				className="setting-row"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "var(--space-4) 0",
					borderBottom: "1px solid var(--border-subtle)",
				}}
			>
				<div className="setting-info" style={{ flex: 1 }}>
					<div
						className="setting-label"
						style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
					>
						Velocidad
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Velocidad de reproducción del habla
					</div>
				</div>
				<div className="setting-value">{Math.round(rate * 100)}%</div>
				<input
					type="range"
					min="0.5"
					max="2.0"
					step="0.1"
					value={rate}
					onChange={(e) => onRateChange(Number(e.target.value))}
					style={{
						width: "var(--space-12)",
						height: 6,
						accentColor: "var(--accent-calm)",
					}}
				/>
			</div>
			<div
				className="setting-row"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "var(--space-4) 0",
					borderBottom: "1px solid var(--border-subtle)",
				}}
			>
				<div className="setting-info" style={{ flex: 1 }}>
					<div
						className="setting-label"
						style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
					>
						Volumen
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Volumen de salida de voz
					</div>
				</div>
				<div className="setting-value">{Math.round(volume * 100)}%</div>
				<input
					type="range"
					min="0"
					max="1"
					step="0.1"
					value={volume}
					onChange={(e) => onVolumeChange(Number(e.target.value))}
					style={{
						width: "var(--space-12)",
						height: 6,
						accentColor: "var(--accent-calm)",
					}}
				/>
			</div>
			<div
				className="setting-row"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "var(--space-4) 0",
					borderBottom: "1px solid var(--border-subtle)",
				}}
			>
				<div className="setting-info" style={{ flex: 1 }}>
					<div
						className="setting-label"
						style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
					>
						Voz
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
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
						minWidth: 300,
					}}
				>
					<option value="carlos">Carlos (es-ES)</option>
					<option value="lucia">Lucía (es-ES)</option>
					<option value="pablo">Pablo (es-ES)</option>
				</select>
			</div>
			<div
				className="setting-row"
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "var(--space-4) 0",
					borderBottom: "1px solid var(--border-subtle)",
				}}
			>
				<div className="setting-info" style={{ flex: 1 }}>
					<div
						className="setting-label"
						style={{ fontWeight: 500, marginBottom: "var(--space-1)" }}
					>
						Probar voz
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Escuchar una muestra de la voz seleccionada
					</div>
				</div>
				<button
					className="btn btn-primary"
					type="button"
					onClick={() => {
						// Voice test handled by parent
					}}
					style={{
						padding: "var(--space-3) var(--space-5)",
						minHeight: 44,
					}}
				>
					Reproducir muestra
				</button>
			</div>
		</article>
	);
}
