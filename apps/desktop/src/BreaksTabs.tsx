import type React from "react";

interface BreaksTabsProps {
	activeTab: string;
	onTabChange: (id: string) => void;
	tabs: { id: string; label: string }[];
}

export function BreaksTabs({ activeTab, onTabChange, tabs }: BreaksTabsProps) {
	return (
		<div className="tabs" role="tablist" aria-label="Tipos de pausa">
			{tabs.map((tab) => (
				<button
					key={tab.id}
					className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
					role="tab"
					aria-selected={activeTab === tab.id}
					onClick={() => onTabChange(tab.id)}
					style={{
						padding: "12px 24px",
						border: "none",
						background: "transparent",
						color:
							activeTab === tab.id
								? "var(--accent-calm)"
								: "var(--text-secondary)",
						fontSize: "0.875rem",
						fontWeight: 500,
						borderRadius: "8px",
						cursor: "pointer",
						transition: "all 150ms",
						minWidth: "44px",
						minHeight: "44px",
						borderBottom:
							activeTab === tab.id ? "2px solid var(--accent-calm)" : "none",
					}}
					type="button"
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}
