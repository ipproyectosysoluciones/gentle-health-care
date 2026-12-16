import type React from "react";

interface StorageOption {
	id: string;
	name: string;
	icon: string;
	description: string;
	features: string[];
	current: boolean;
}

interface StorageSettingsProps {
	value: string;
	onChange: (value: string) => void;
	options: StorageOption[];
}

export function StorageSettings({
	value,
	onChange,
	options,
}: StorageSettingsProps) {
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
				Almacenamiento de Datos
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Elige dónde se guardan tus datos de check-ins, conversaciones y
				preferencias. Engram es local-first; PostgreSQL permite sincronización
				multi-dispositivo.
			</p>
			{options.map((option) => (
				<div
					key={option.id}
					className="storage-option"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "var(--space-4)",
						padding: "var(--space-4)",
						borderRadius: "var(--radius-md)",
						cursor: "pointer",
						transition: "all 150ms ease",
						border: option.current
							? "2px solid var(--accent-calm)"
							: "1px solid var(--border-subtle)",
						background: option.current
							? "var(--accent-calm-light)"
							: "var(--bg-primary)",
					}}
					onClick={() => onChange(option.id)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault();
							onChange(option.id);
						}
					}}
				>
					<div
						className="storage-icon"
						style={{
							width: 48,
							height: 48,
							borderRadius: "12px",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: "1.5rem",
							background: option.current
								? "var(--accent-calm)"
								: "var(--bg-tertiary)",
							color: option.current ? "white" : "var(--text-secondary)",
						}}
						aria-hidden="true"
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
							}}
						>
							{option.description}
						</div>
					</div>
				</div>
			))}
			<div className="storage-features" style={{ marginTop: "var(--space-4)" }}>
				<h3 style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
					Características seleccionadas:
				</h3>
				<ul className="feature-list" style={{ marginTop: "var(--space-2)" }}>
					{options
						.find((o) => o.id === value)
						?.features.map((feature) => (
							<li key={feature} style={{ marginBottom: "var(--space-1)" }}>
								✓ {feature}
							</li>
						))}
				</ul>
			</div>
		</article>
	);
}
