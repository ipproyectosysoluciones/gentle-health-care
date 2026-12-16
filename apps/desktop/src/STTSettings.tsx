import type React from "react";

interface STTSettingsProps {
	value: string;
	onChange: (value: string) => void;
	model: string;
	onModelChange: (value: string) => void;
	language: string;
	onLanguageChange: (value: string) => void;
	processOnDevice: boolean;
	onProcessOnDeviceChange: (value: boolean) => void;
}

export function STTSettings({
	value,
	onChange,
	model,
	onModelChange,
	language,
	onLanguageChange,
	processOnDevice,
	onProcessOnDeviceChange,
}: STTSettingsProps) {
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
				Motor de Reconocimiento
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Elige el modelo STT. Los modelos locales procesan todo en tu
				dispositivo; las APIs ofrecen mayor precisión pero requieren conexión.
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
						Proveedor STT
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Motor de reconocimiento de voz
					</div>
				</div>
				<select
					value={value}
					onChange={(e) => onChange(e.target.value)}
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
					<option value="whisper-local">
						Whisper.cpp (Local, Privado, Offline) - Recomendado
					</option>
					<option value="whisper-api">
						OpenAI Whisper API (Alta precisión, Requiere red)
					</option>
					<option value="vosk">Vosk (Ligero, Offline, Multilingüe)</option>
					<option value="speech-recognition">
						Web Speech API (Navegador, Requiere red)
					</option>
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
						Modelo Whisper
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Tamaño del modelo (más grande = más preciso, más lento)
					</div>
				</div>
				<select
					value={model}
					onChange={(e) => onModelChange(e.target.value)}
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
					<option value="tiny">Tiny (39 MB, ~Rápido, Precisión básica)</option>
					<option value="base">Base (74 MB, Rápido, Buena precisión)</option>
					<option value="small">Small (244 MB, Medio, Alta precisión)</option>
					<option value="medium">
						Medium (769 MB, Lento, Muy alta precisión)
					</option>
					<option value="large">
						Large (1.5 GB, Muy lento, Máxima precisión)
					</option>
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
						Idioma
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Idioma principal para transcripción
					</div>
				</div>
				<select
					value={language}
					onChange={(e) => onLanguageChange(e.target.value)}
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
					<option value="es">Español</option>
					<option value="en">Inglés</option>
					<option value="auto">Auto-detectar</option>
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
						Procesar en dispositivo
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Nunca envía audio a servidores externos (requiere modelo local)
					</div>
				</div>
				<label
					className="toggle"
					style={{ position: "relative", width: 56, height: 32 }}
				>
					<input
						type="checkbox"
						checked={processOnDevice}
						onChange={(e) => onProcessOnDeviceChange(e.target.checked)}
						style={{ opacity: 0, width: 0, height: 0, position: "absolute" }}
					/>
					<span
						className="toggle-slider"
						style={{
							position: "absolute",
							cursor: "pointer",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							backgroundColor: processOnDevice
								? "var(--accent-calm)"
								: "var(--border-subtle)",
							transition: ".4s",
							borderRadius: "34px",
						}}
					>
						<span
							className="toggle-slider-knob"
							style={{
								position: "absolute",
								content: '""',
								height: 26,
								width: 26,
								left: processOnDevice ? 26 : 4,
								bottom: 3,
								backgroundColor: "white",
								transition: ".4s",
								borderRadius: "50%",
							}}
						/>
					</span>
				</label>
			</div>
		</article>
	);
}
