import type React from "react";

interface PrivacySettingsProps {
	storeTranscripts: boolean;
	onStoreTranscriptsChange: (value: boolean) => void;
	autoDeleteDays: number;
	onAutoDeleteDaysChange: (value: number) => void;
	shareAnonymized: boolean;
	onShareAnonymizedChange: (value: boolean) => void;
}

export function PrivacySettings({
	storeTranscripts,
	onStoreTranscriptsChange,
	autoDeleteDays,
	onAutoDeleteDaysChange,
	shareAnonymized,
	onShareAnonymizedChange,
}: PrivacySettingsProps) {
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
				Privacidad de Voz
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Controla cómo se almacenan y procesan tus datos de voz.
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
						Almacenar transcripciones
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Guardar historial de lo que dices
					</div>
				</div>
				<label
					className="toggle"
					style={{ position: "relative", width: 56, height: 32 }}
				>
					<input
						type="checkbox"
						checked={storeTranscripts}
						onChange={(e) => onStoreTranscriptsChange(e.target.checked)}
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
							backgroundColor: storeTranscripts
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
								left: storeTranscripts ? 26 : 4,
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
						Eliminar automáticamente tras
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Días de retención de transcripciones
					</div>
				</div>
				<div className="setting-value">{autoDeleteDays} días</div>
				<input
					type="range"
					min="1"
					max="365"
					step="1"
					value={autoDeleteDays}
					onChange={(e) => onAutoDeleteDaysChange(Number(e.target.value))}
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
						Compartir datos anonimizados
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Ayudar a mejorar Gentle con datos anónimos
					</div>
				</div>
				<label
					className="toggle"
					style={{ position: "relative", width: 56, height: 32 }}
				>
					<input
						type="checkbox"
						checked={shareAnonymized}
						onChange={(e) => onShareAnonymizedChange(e.target.checked)}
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
							backgroundColor: shareAnonymized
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
								left: shareAnonymized ? 26 : 4,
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
						Exportar transcripciones
					</div>
					<div
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
						}}
					>
						Descargar tu historial de voz en JSON
					</div>
				</div>
				<button
					className="btn btn-ghost"
					type="button"
					style={{
						padding: "var(--space-3) var(--space-5)",
						minHeight: 44,
					}}
				>
					Exportar JSON
				</button>
			</div>
		</article>
	);
}
