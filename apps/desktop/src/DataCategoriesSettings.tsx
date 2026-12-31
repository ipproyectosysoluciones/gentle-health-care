import type React from "react";

interface DataCategory {
	id: string;
	label: string;
	description: string;
	enabled: boolean;
}

interface DataCategoriesSettingsProps {
	categories: DataCategory[];
	onToggle: (id: string) => void;
}

export function DataCategoriesSettings({
	categories,
	onToggle,
}: DataCategoriesSettingsProps) {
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
					marginBottom: "var(--space-4)",
				}}
			>
				Categorías de datos
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Elige qué tipos de datos quieres almacenar.
			</p>
			{categories.map((category) => (
				<button
					type="button"
					key={category.id}
					className="section-card-item"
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
					onClick={() => onToggle(category.id)}
				>
					<label className="checkbox-container">
						<input
							type="checkbox"
							checked={category.enabled}
							onChange={(e) => {
								e.stopPropagation();
								onToggle(category.id);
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
									category.enabled
										? "var(--accent-calm)"
										: "var(--border-subtle)"
								}`,
								borderRadius: "6px",
								background: category.enabled
									? "var(--accent-calm)"
									: "transparent",
								marginRight: "var(--space-3)",
							}}
						>
							{category.enabled && (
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
						<span className="category-label">{category.label}</span>
						<span
							className="category-desc"
							style={{
								fontSize: "var(--text-sm)",
								color: "var(--text-secondary)",
								flex: 1,
							}}
						>
							{category.description}
						</span>
					</label>
				</button>
			))}
		</article>
	);
}
