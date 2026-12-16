import type React from "react";

interface TrendCardProps {
	trendColor?: string;
	label: string;
	value: string;
	trend: "up" | "down" | "neutral";
	description: string;
}

export function TrendCard({
	label,
	value,
	trend,
	trendColor,
	description,
}: TrendCardProps) {
	return (
		<article
			className="trend-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "12px",
				padding: "20px",
				textAlign: "center",
			}}
		>
			<div
				className="trend-value"
				style={{
					fontSize: "2rem",
					fontWeight: 700,
					color: "var(--text-primary)",
				}}
			>
				{value}
			</div>
			<div
				className="trend-label"
				style={{
					fontSize: "0.75rem",
					color: "var(--text-muted)",
					marginTop: "4px",
				}}
			>
				{label}
			</div>
			{trend && (
				<div
					style={{
						fontSize: "0.75rem",
						fontWeight: 500,
						marginTop: "8px",
						color: trendColor,
					}}
				>
					{trend}
				</div>
			)}
		</article>
	);
}
