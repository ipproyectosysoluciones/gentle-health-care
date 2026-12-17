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

export function BreakCardItem({ breakType }: BreakCardProps) {
	return (
		<li className="break-card" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", padding: "var(--space-4)" }}>
			<div className="break-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
				<span className="break-icon">{breakType.icon}</div>
				<div className="break-meta">
					<span className="break-type">{breakType.type}</span>
					<span className="break-duration">{breakType.defaultDuration}</span>
				</div>
			</div>
			<div className="break-info">
				<h3 className="break-name">{breakType.name}</h3>
				<p className="break-description">{breakType.description}</p>
			</div>
			<div className="break-actions">
				<button className={`break-action-btn ${breakType.actionPrimary ? "primary" : "secondary"}`} type="button">
					{breakType.actionLabel}
				</button>
			</div>
		</li>
	);
}