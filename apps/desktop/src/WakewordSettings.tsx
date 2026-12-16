import type React from "react";

interface WakewordSettingsProps {
	enabled: boolean;
	onEnabledChange: (value: boolean) => void;
	sensitivity: number;
	onSensitivityChange: (value: number) => void;
	phrase: string;
	onPhraseChange: (value: string) => void;
}

export function WakewordSettings({
	enabled,
	onEnabledChange,
	sensitivity,
	onSensitivityChange,
	phrase,
	onPhraseChange,
}: WakewordSettingsProps) {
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
				Palabra de Activación (Wake Word)
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Configura la palabra clave para activar a Gentle por voz.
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
						Activar palabra clave
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Escuchar "Hey Gentle" continuamente
					</div>
				</div>
				<label
					className="toggle"
					style={{ position: "relative", width: 56, height: 32 }}
				>
					<input
						type="checkbox"
						checked={enabled}
						onChange={(e) => onEnabledChange(e.target.checked)}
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
							backgroundColor: enabled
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
								left: enabled ? 26 : 4,
								bottom: 3,
								backgroundColor: "white",
								transition: ".4s",
								borderRadius: "50%",
							}}
						/>
					</span>
				</label>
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
						Sensibilidad
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Qué tan sensible es la detección
					</div>
				</div>
				<div className="setting-value">{Math.round(sensitivity * 100)}%</div>
				<input
					type="range"
					min="0.1"
					max="1.0"
					step="0.1"
					value={sensitivity}
					onChange={(e) => onSensitivityChange(Number(e.target.value))}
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
						Frase de activación
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Palabra o frase para despertar a Gentle
					</div>
				</div>
				<input
					type="text"
					value={phrase}
					onChange={(e) => onPhraseChange(e.target.value)}
					placeholder="Hey Gentle"
					style={{
						padding: "var(--space-2) var(--space-3)",
						border: "1px solid var(--border-subtle)",
						borderRadius: "var(--radius-md)",
						background: "var(--bg-primary)",
						color: "var(--text-primary)",
						minHeight: 44,
						minWidth: 200,
					}}
				/>
			</div>
		</article>
	);
}
