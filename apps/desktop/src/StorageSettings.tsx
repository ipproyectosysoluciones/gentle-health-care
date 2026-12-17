import type React from "react";

interface StorageSettingsProps {
	value: string;
	onChange: (value: string) => void;
	options: {
		id: string;
		name: string;
		icon: string;
		description: string;
		features: string[];
		current: boolean;
	}[];
}

export function StorageSettings({
	value,
	onChange,
	options,
}: StorageSettingsProps) {
	return (
		<article
			className="settings-section"
			style={{
				marginBottom: "var(--space-6)",
			}}
		>
			<h2
				className="section-title"
				style={{
					fontSize: "var(--text-lg)",
					fontWeight: 600,
					marginBottom: "var(--space-4)",
				}}
			>
				Almacenamiento de datos
			</h2>
			{options.map((option) => (
				<button
					key={option.id}
					className="storage-option"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--space-4)",
						padding: "var(--space-4)",
						borderRadius: "var(--radius-md)",
						cursor: "pointer",
						border:
							value === option.id
								? "2px solid var(--accent-calm)"
								: "1px solid var(--border-subtle)",
						background:
							value === option.id
								? "var(--accent-calm-light)"
								: "var(--bg-primary)",
					}}
					type="button"
					onClick={() => onChange(option.id)}
				>
					<div
						className="storage-icon"
						style={{
							width: "48px",
							height: "48px",
							borderRadius: "12px",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							background:
								value === option.id
									? "var(--accent-calm-light)"
									: "var(--bg-surface)",
							color:
								value === option.id
									? "var(--accent-calm)"
									: "var(--text-secondary)",
							flexShrink: 0,
						}}
					>
						{option.icon}
					</div>
					<div className="storage-info" style={{ flex: 1 }}>
						<div className="storage-name" style={{ fontWeight: 600 }}>
							{option.name}
						</div>
						<div
							className="storage-desc"
							style={{
								fontSize: "var(--text-sm)",
								color: "var(--text-secondary)",
								marginTop: "var(--space-1)",
							}}
						>
							{option.description}
						</div>
					</div>
					<div className="storage-features">
						{option.features.map((feature) => (
							<span
								key={feature}
								className="storage-feature"
								style={{
									marginLeft: "var(--space-2)",
									fontSize: "0.75rem",
									color: "var(--text-secondary)",
								}}
							>
								{feature}
							</span>
						))}
					</div>
				</button>
			))}
		</article>
	);
}
