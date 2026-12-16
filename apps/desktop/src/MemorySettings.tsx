import type React from "react";

interface MemorySetting {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

interface MemorySettingsProps {
	settings: MemorySetting[];
	onToggle: (id: string) => void;
}

export function MemorySettings({ settings, onToggle }: MemorySettingsProps) {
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
				Configuración de Memoria
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Controla cómo Gentle recuerda y gestiona tu información.
			</p>
			{settings.map((setting) => (
				<div
					key={setting.id}
					className="memory-setting"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--space-3)",
						padding: "var(--space-3)",
						borderRadius: "var(--radius-md)",
						cursor: "pointer",
						transition: "all 150ms ease",
						border: "1px solid var(--border-subtle)",
						background: "var(--bg-primary)",
					}}
					onClick={() => onToggle(setting.id)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault();
							onToggle(setting.id);
						}
					}}
				>
					<label className="checkbox-container">
						<input
							type="checkbox"
							checked={setting.enabled}
							onChange={() => onToggle(setting.id)}
							style={{ width: 0, height: 0, opacity: 0 }}
						/>
						<span
							className="checkbox-checkmark"
							style={{
								display: "inline-block",
								width: 24,
								height: 24,
								border: `2px solid ${
									setting.enabled
										? "var(--accent-calm)"
										: "var(--border-subtle)"
								}`,
								borderRadius: "6px",
								background: setting.enabled
									? "var(--accent-calm)"
									: "transparent",
								marginRight: "var(--space-3)",
							}}
						>
							{setting.enabled && (
								<span
									style={{
										color: "white",
										fontSize: "var(--text-sm)",
									}}
								>
									✓
								</span>
							)}
						</span>
						<span>{setting.label}</span>
					</label>
					<span
						className="setting-desc"
						style={{
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
							flex: 1,
						}}
					>
						{setting.description}
					</span>
				</div>
			))}
		</article>
	);
}
