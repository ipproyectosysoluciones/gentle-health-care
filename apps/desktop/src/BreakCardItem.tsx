import type React from "react";

interface BreakCardItemProps {
	breakType: {
		id: string;
		name: string;
		icon: string;
		description: string;
		defaultDuration: string;
		type: string;
		iconClass: string;
		actionLabel: string;
		actionPrimary: boolean;
	};
}

export function BreakCardItem({ breakType }: BreakCardItemProps) {
	return (
		<li
			className="break-card"
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "var(--space-4)",
				padding: "var(--space-4)",
			}}
		>
			<div
				className="break-header"
				style={{
					display: "flex",
					alignItems: "center",
					gap: "12px",
					marginBottom: "12px",
				}}
			>
				<div className="break-label">{breakType.name}</div>
				<div className="break-meta">
					<span className="break-type">{breakType.type}</span>
					<span className="break-duration">{breakType.defaultDuration}</span>
				</div>
			</div>
			<div className="break-info">
				<div className="break-description">{breakType.description}</div>
			</div>
			<div className="break-actions">
				<button
					className={`break-action-btn ${breakType.actionPrimary ? "primary" : "secondary"}`}
					type="button"
				>
					{breakType.actionLabel}
				</button>
			</div>
		</li>
	);
}
