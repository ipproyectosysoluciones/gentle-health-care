import type React from "react";

interface BreakCardProps {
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

export function BreakCard({ breakType }: BreakCardProps) {
	return (
		<li
			key={breakType.id}
			className="break-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "16px",
				padding: "24px",
				display: "flex",
				flexDirection: "column",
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
				<div
					className={`break-icon ${breakType.iconClass}`}
					aria-hidden="true"
					style={{
						width: "48px",
						height: "48px",
						borderRadius: "12px",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontSize: "1.5rem",
						background:
							breakType.iconClass === "micro"
								? "var(--accent-calm-light)"
								: breakType.iconClass === "short"
									? "var(--accent-warm-light)"
									: breakType.iconClass === "long"
										? "var(--accent-green-light)"
										: "var(--accent-amber-light)",
						color:
							breakType.iconClass === "micro"
								? "var(--accent-calm)"
								: breakType.iconClass === "short"
									? "var(--accent-warm)"
									: breakType.iconClass === "long"
										? "var(--accent-green)"
										: "var(--accent-amber)",
					}}
				>
					{breakType.icon}
				</div>
				<div className="break-info" style={{ flex: 1 }}>
					<h2
						className="break-title"
						style={{
							fontSize: "1.125rem",
							fontWeight: 600,
							color: "var(--text-primary)",
						}}
					>
						{breakType.name}
					</h2>
					<p
						className="break-desc"
						style={{
							fontSize: "0.875rem",
							color: "var(--text-secondary)",
							marginTop: "4px",
						}}
					>
						{breakType.description}
					</p>
				</div>
			</div>
			<div
				className="break-meta"
				style={{
					display: "flex",
					gap: "16px",
					marginTop: "12px",
					fontSize: "0.75rem",
					color: "var(--text-secondary)",
				}}
			>
				<span>Duración por defecto: {breakType.defaultDuration}</span>
				<span>Tipo: {breakType.type}</span>
			</div>
			<div
				className="break-actions"
				style={{
					marginTop: "auto",
					paddingTop: "16px",
					borderTop: "1px solid var(--border-subtle)",
					display: "flex",
					gap: "8px",
				}}
			>
				<button
					className={`btn ${breakType.actionPrimary ? "btn-primary" : "btn-secondary"} btn-full`}
					type="button"
					style={{
						flex: 1,
						display: "inline-flex",
						alignItems: "center",
						justifyContent: "center",
						gap: "8px",
						padding: "10px 20px",
						borderRadius: "8px",
						fontSize: "0.875rem",
						fontWeight: 500,
						border: "none",
						cursor: "pointer",
						transition: "all 150ms",
						minHeight: "44px",
						background: breakType.actionPrimary
							? "var(--accent-calm)"
							: "var(--bg-tertiary)",
						color: breakType.actionPrimary
							? "var(--text-primary)"
							: "var(--text-primary)",
					}}
				>
					{breakType.actionLabel}
				</button>
			</div>
		</li>
	);
}
