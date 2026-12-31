import type React from "react";

interface TrendCardProps {
	label: string;
	value: string;
	trend: string;
	trendColor: string;
}

export function TrendCard({ label, value, trend, trendColor }: TrendCardProps) {
	return (
		<article
			className="metric-card"
			style={{
				background: "var(--bg-surface)",
				borderRadius: "var(--radius-lg)",
				padding: "var(--space-6)",
				border: "1px solid var(--border-color)",
			}}
		>
			<div className="metric-value">
				<div
					className="metric-value-text"
					style={{
						fontSize: "2rem",
						fontWeight: 700,
						color: "var(--text-primary)",
					}}
				>
					{value}
				</div>
				<div
					className="metric-label"
					style={{
						fontSize: "0.875rem",
						color: "var(--text-secondary)",
						marginTop: "var(--space-1)",
					}}
				>
					{label}
				</div>
			</div>
			{trend && (
				<div className="trend-box" style={{ marginTop: "var(--space-3)" }}>
					<div
						className="trend-label"
						style={{
							fontSize: "0.875rem",
							color: "var(--text-secondary)",
							marginBottom: "var(--space-1)",
						}}
					>
						Tendencia
					</div>
					<div
						className="trend-value"
						style={{ fontSize: "1rem", color: trendColor, fontWeight: 600 }}
					>
						{trend}
					</div>
				</div>
			)}
		</article>
	);
}
