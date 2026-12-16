import type React from "react";

interface IndicatorCardProps {
	name: string;
	value: number;
	color: string;
	icon: React.ReactNode;
	description: string;
}

export function IndicatorCard({
	name,
	value,
	color,
	icon,
	description,
}: IndicatorCardProps) {
	return (
		<article
			className="indicator-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "var(--radius-lg)",
				padding: "var(--space-5)",
			}}
		>
			<div
				className="indicator-header"
				style={{
					display: "flex",
					alignItems: "center",
					gap: "var(--space-3)",
					marginBottom: "var(--space-3)",
				}}
			>
				<div
					className="indicator-icon"
					style={{
						width: 40,
						height: 40,
						borderRadius: "var(--radius-md)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontSize: "1.25rem",
						background: `${color}20`,
						color: color,
					}}
					aria-hidden="true"
				>
					{icon}
				</div>
				<div className="indicator-info" style={{ flex: 1 }}>
					<div
						className="indicator-name"
						style={{ fontWeight: 600, fontSize: "var(--text-base)" }}
					>
						{name}
					</div>
					<div
						className="indicator-value"
						style={{
							fontSize: "var(--text-xl)",
							fontWeight: 700,
							color: color,
						}}
					>
						{value}%
					</div>
				</div>
			</div>
			<div
				className="indicator-bar"
				style={{
					height: 6,
					background: "var(--bg-tertiary)",
					borderRadius: "var(--radius-full)",
					overflow: "hidden",
				}}
			>
				<div
					className="indicator-bar-fill"
					style={{
						height: "100%",
						background: color,
						borderRadius: "var(--radius-full)",
						transition: "width 300ms ease",
						width: `${value}%`,
					}}
				/>
			</div>
		</article>
	);
}
