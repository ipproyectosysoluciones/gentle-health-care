import type React from "react";

interface IndicatorCardProps {
	name: string;
	value: string;
	trend: string;
	trendColor: string;
}

export function IndicatorCard({
	name,
	value,
	trend,
	trendColor,
}: IndicatorCardProps) {
	return (
		<article
			className="metric-card"
			style={{
				flex: 1,
				padding: "var(--space-4)",
				background: "var(--bg-surface)",
				borderRadius: "var(--radius-lg)",
				boxShadow: "var(--shadow-md)",
				border: "1px solid var(--border-color)",
			}}
		>
			<div className="stat-value">
				<div
					className="stat-label"
					style={{
						fontSize: "0.875rem",
						color: "var(--text-secondary)",
						marginBottom: "var(--space-1)",
					}}
				>
					{name}
				</div>
				<div
					className="stat-value"
					style={{
						fontSize: "2rem",
						fontWeight: 700,
						color: "var(--text-primary)",
						marginBottom: "var(--space-2)",
					}}
				>
					{value}
				</div>
				<div
					className="metric-trend"
					style={{ fontSize: "0.875rem", color: trendColor, fontWeight: 600 }}
				>
					{trend}
				</div>
			</div>
		</article>
	);
}
