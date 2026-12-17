import type React from "react";

interface StatCardProps {
	label: string;
	value: string | number;
	trend?: string;
	trendColor?: string;
}

export function StatCard({ label, value, trend, trendColor }: StatCardProps) {
	return (
		<article
			className="stat-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "12px",
				padding: "20px",
				textAlign: "center",
			}}
		>
			<div
				className="stat-value"
				style={{
					fontSize: "2rem",
					fontWeight: 700,
					color: "var(--text-primary)",
				}}
			>
				{value}
			</div>
			<div
				className="stat-label"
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
