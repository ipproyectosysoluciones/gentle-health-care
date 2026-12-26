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
				Memoria y privacidad
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Controla qué datos almacena Gentle y quién puede acceder a ellos.
			</p>
			{settings.map((setting) => (
				<button
					type="button"
					key={setting.id}
					className="memory-setting"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--space-3)",
						padding: "var(--space-3)",
						borderRadius: "var(--radius-md)",
						cursor: "pointer",
						border: "1px solid var(--border-subtle)",
						background: "var(--bg-primary)",
					}}
					onClick={() => onToggle(setting.id)}
					onKeyDown={(e) => {
						if (e.key === "Enter") onToggle(setting.id);
					}}
				>
					<label className="checkbox-container">
						<input
							type="checkbox"
							checked={setting.enabled}
							onChange={(e) => {
								e.stopPropagation();
								onToggle(setting.id);
							}}
							style={{ width: 0, height: 0, opacity: 0 }}
						/>
						<span
							className="checkbox-checkmark"
							style={{
								display: "inline-block",
								width: "24px",
								height: "24px",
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
						<span className="setting-label" style={{ flex: 1 }}>
							{setting.label}
						</span>
						<span
							className="setting-desc"
							style={{
								fontSize: "var(--text-sm)",
								color: "var(--text-secondary)",
							}}
						>
							{setting.description}
						</span>
					</label>
				</button>
			))}
		</article>
	);
}
