import type React from "react";

interface BreaksTabsProps {
	activeTab: string;
	onChange: (id: string) => void;
	tabs: { id: string; label: string }[];
}

export function BreaksTabs({
	activeTab,
	onChange,
	tabs,
}: BreaksTabsProps) {
	return (
		<div className="tabs" role="tablist" aria-label="Tipos de pausa">
			{tabs.map((tab) => (
				<button
					key={tab.id}
					className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
					role="tab"
					aria-selected={activeTab === tab.id}
					aria-controls={`panel-${tab.id}`}
					id={`tab-${tab.id}`}
					style={{
						padding: "var(--space-2) var(--space-4)",
						border: "none",
						background:
							activeTab === tab.id
								? "var(--accent-calm-light)"
								: "transparent",
						color:
							activeTab === tab.id
								? "var(--accent-calm)"
								: "var(--text-secondary)",
						fontSize: "var(--text-sm)",
						fontWeight: 500,
						borderRadius: "var(--radius-md)",
						cursor: "pointer",
						transition: "all 150ms ease",
						minWidth: "44px",
						minHeight: "44px",
						borderBottom:
							activeTab === tab.id
								? "2px solid var(--accent-calm)"
								: "none",
					}}
					type="button"
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}
