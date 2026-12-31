import type React from "react";

interface NavItemProps {
	href: string;
	icon: React.ReactNode;
	label: string;
	active?: boolean;
	onClick?: () => void;
}

export function BurnoutNavItem({
	href,
	icon,
	label,
	active = false,
	onClick,
}: NavItemProps) {
	return (
		<button
			className={`nav-item ${active ? "active" : ""}`}
			onClick={onClick}
			aria-current={active ? "page" : undefined}
			style={{
				display: "flex",
				alignItems: "center",
				gap: "var(--space-3)",
				padding: "var(--space-3) var(--space-2)",
				borderRadius: "var(--radius-md)",
				color: active ? "var(--accent-calm)" : "var(--text-secondary)",
				textDecoration: "none",
				transition: "background 150ms ease, color 150ms ease",
				minHeight: "44px",
				background: active ? "var(--accent-calm-light)" : "transparent",
				border: "none",
				width: "100%",
				textAlign: "left",
			}}
			type="button"
		>
			<span
				className="nav-icon"
				style={{ width: 20, height: 20, flexShrink: 0 }}
			>
				{icon}
			</span>
			<span>{label}</span>
		</button>
	);
}
