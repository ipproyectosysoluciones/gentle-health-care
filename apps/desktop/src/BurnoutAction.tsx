import type React from "react";

interface BurnoutActionProps {
	icon: string;
	name: string;
	description: string;
	primary: boolean;
	onClick: () => void;
}

export function BurnoutAction({
	icon,
	name,
	description,
	primary,
	onClick,
}: BurnoutActionProps) {
	return (
		<button
			className={`action-card ${primary ? "primary" : ""}`}
			type="button"
			onClick={onClick}
			style={{
				display: "flex",
				alignItems: "center",
				gap: "var(--space-3)",
				padding: "var(--space-4)",
				borderRadius: "var(--radius-lg)",
				border: "1px solid var(--border-subtle)",
				background: primary ? "var(--accent-calm-light)" : "var(--bg-primary)",
				color: primary ? "var(--accent-calm)" : "var(--text-primary)",
				cursor: "pointer",
				transition: "all 0.2s ease",
				width: "100%",
			}}
		>
			<div
				className="action-icon"
				style={{
					width: 40,
					height: 40,
					borderRadius: "var(--radius-md)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontSize: "1.5rem",
					background: primary ? "var(--accent-calm)" : "var(--bg-tertiary)",
					color: primary ? "white" : "var(--text-secondary)",
				}}
				aria-hidden="true"
			>
				{icon}
			</div>
			<div className="action-info" style={{ flex: 1 }}>
				<div
					className="action-name"
					style={{ fontWeight: 600, fontSize: "var(--text-base)" }}
				>
					{name}
				</div>
				<div
					className="action-desc"
					style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}
				>
					{description}
				</div>
			</div>
		</button>
	);
}
