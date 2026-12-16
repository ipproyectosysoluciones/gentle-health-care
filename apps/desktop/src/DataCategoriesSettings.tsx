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
				Categorías de Datos
			</h2>
			<p
				className="section-desc"
				style={{
					color: "var(--text-secondary)",
					marginBottom: "var(--space-5)",
				}}
			>
				Elige qué tipos de datos quieres almacenar y gestionar.
			</p>
			{categories.map((category) => (
				<div
					key={category.id}
					className="data-category"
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
					onClick={() => onToggle(category.id)}
					onKeyDown={(e) => {
						if (e.key === "Enter" || e.key === " ") {
							e.preventDefault();
							onToggle(category.id);
						}
					}}
				>
					<label className="checkbox-container">
						<input
							type="checkbox"
							checked={category.enabled}
							onChange={() => onToggle(category.id)}
							style={{ width: 0, height: 0, opacity: 0 }}
						/>
						<span
							className="checkbox-checkmark"
							style={{
								display: "inline-block",
								width: 24,
								height: 24,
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
						<span>{category.label}</span>
					</label>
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
				</div>
			))}
		</article>
	);
}
