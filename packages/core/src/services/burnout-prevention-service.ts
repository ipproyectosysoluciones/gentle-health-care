import type { BurnoutRiskLevel } from "@ghc/domain";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";
import type { CheckInService } from "./check-in-service.js";
import type { StressLogService } from "./stress-log-service.js";

const BURNOUT_INDICATORS = {
	low_energy: { weight: 0.25, threshold: 3 }, // energy <= 3
	high_stress: { weight: 0.25, threshold: 7 }, // stress >= 7
	very_low_emotion: { weight: 0.2, threshold: "very_low" },
	low_emotion: { weight: 0.15, threshold: "low" },
	high_stress_sustained: { weight: 0.2, windowDays: 7, threshold: 7 }, // stress >= 7 for 7 days
} as const;

interface CheckInSummary {
	emotionalState: string;
	energyLevel: number;
	stressLevel: number;
	createdAt: Date;
}

interface StressLogSummary {
	level: number;
	createdAt: Date;
}

export class BurnoutPreventionService {
	constructor(
		private readonly checkInService: CheckInService,
		private readonly stressLogService: StressLogService,
	) {}

	async assessBurnoutRisk(userId: string): Promise<{
		riskLevel: "low" | "moderate" | "high" | "critical";
		indicators: Record<string, boolean>;
		recommendedActions: string[];
		assessedAt: Date;
	}> {
		const [checkInsResult, stressLogsResult] = await Promise.all([
			this.checkInService.getByUserIdAndDateRange(
				userId,
				new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
				new Date(),
			),
			this.stressLogService.getByUserIdAndDateRange(
				userId,
				new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
				new Date(),
			),
		]);

		if (!checkInsResult.ok || !stressLogsResult.ok) {
			return {
				riskLevel: "low" as const,
				indicators: {},
				recommendedActions: ["Unable to assess risk due to data access error"],
				assessedAt: new Date(),
			};
		}

		const checkIns: CheckInSummary[] = checkInsResult.value || [];
		const stressLogs: StressLogSummary[] = stressLogsResult.value || [];

		// Analyze indicators
		const indicators = {
			low_energy: checkIns.some((c) => c.energyLevel <= 3),
			high_stress: checkIns.some((c) => c.stressLevel >= 7),
			very_low_emotion: checkIns.some((c) => c.emotionalState === "very_low"),
			low_emotion: checkIns.some((c) => c.emotionalState === "low"),
			high_stress_sustained: stressLogs.filter((s) => s.level >= 7).length >= 3, // 3+ high stress days
		};

		// Calculate risk score
		let score = 0;
		if (indicators.low_energy) score += 25;
		if (indicators.high_stress) score += 25;
		if (indicators.very_low_emotion) score += 20;
		if (indicators.low_emotion) score += 15;
		if (indicators.high_stress_sustained) score += 20;

		let riskLevel: "low" | "moderate" | "high" | "critical" = "low";
		if (score >= 70) riskLevel = "critical";
		else if (score >= 50) riskLevel = "high";
		else if (score >= 30) riskLevel = "moderate";

		const recommendedActions = this.getRecommendedActions(indicators);

		return {
			riskLevel,
			indicators,
			recommendedActions,
			assessedAt: new Date(),
		};
	}

	private getRecommendedActions(indicators: Record<string, boolean>): string[] {
		const actions = [];

		if (indicators.low_energy) {
			actions.push("Take a 15-minute break every 90 minutes");
			actions.push("Ensure 7-8 hours of sleep tonight");
		}
		if (indicators.high_stress) {
			actions.push("Practice 5-minute breathing exercise now");
			actions.push("Schedule a 15-minute walk outside");
		}
		if (indicators.very_low_emotion) {
			actions.push("Reach out to a trusted colleague or friend");
			actions.push("Consider speaking with a mental health professional");
		}
		if (indicators.low_emotion) {
			actions.push("Write down 3 things you're grateful for today");
			actions.push("Listen to uplifting music for 10 minutes");
		}
		if (indicators.high_stress_sustained) {
			actions.push("Schedule a 30-minute break from screens");
			actions.push("Consider delegating or postponing non-critical tasks");
		}

		if (actions.length === 0) {
			return ["Keep up the great work! Maintain current habits."];
		}

		return actions;
	}
}
