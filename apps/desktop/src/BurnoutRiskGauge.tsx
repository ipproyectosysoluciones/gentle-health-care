import React from "react";

interface BurnoutRiskGaugeProps {
	riskLevel: number;
}

export function BurnoutRiskGauge({ riskLevel }: BurnoutRiskGaugeProps) {
	const gaugeRef = React.useRef<SVGCircleElement>(null);

	React.useEffect(() => {
		const circumference = 2 * Math.PI * 120;
		const offset = circumference - (riskLevel / 100) * circumference;
		if (gaugeRef.current) {
			gaugeRef.current.style.strokeDashoffset = offset.toString();
		}
	}, [riskLevel]);

	const riskColor =
		riskLevel < 30
			? "var(--accent-green)"
			: riskLevel < 70
				? "var(--accent-amber)"
				: "var(--accent-rose)";
	const riskLabel =
		riskLevel < 30
			? "Riesgo Bajo"
			: riskLevel < 70
				? "Riesgo Moderado"
				: "Riesgo Alto";

	return (
		<article
			className="gauge-card"
			style={{
				background: "var(--bg-secondary)",
				border: "1px solid var(--border-subtle)",
				borderRadius: "var(--radius-lg)",
				padding: "var(--space-6)",
				textAlign: "center",
			}}
		>
			<div
				className="gauge-container"
				style={{
					width: "var(--space-32)",
					height: "var(--space-32)",
					margin: "0 auto var(--space-4)",
				}}
			>
				<svg
					width="240"
					height="240"
					viewBox="0 0 240 240"
					aria-label="Gauge de riesgo de burnout"
					role="img"
				>
					<circle
						cx="120"
						cy="120"
						r="120"
						fill="none"
						stroke="var(--bg-tertiary)"
						strokeWidth="16"
					/>
					<circle
						cx="120"
						cy="120"
						r="120"
						fill="none"
						stroke={riskColor}
						strokeWidth="16"
						strokeLinecap="round"
						strokeDasharray="754"
						strokeDashoffset={
							circumference() - (riskLevel / 100) * circumference()
						}
						ref={gaugeRef}
					/>
					<text
						x="120"
						y="130"
						textAnchor="middle"
						fontSize="48"
						fontWeight="700"
						fill="var(--text-primary)"
					>
						{riskLevel}%
					</text>
					<text
						x="120"
						y="170"
						textAnchor="middle"
						fontSize="16"
						fill="var(--text-secondary)"
					>
						{riskLabel}
					</text>
				</svg>
			</div>
		</article>
	);

	function circumference() {
		return 2 * Math.PI * 120;
	}
}
