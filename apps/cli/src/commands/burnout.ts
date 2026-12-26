import {
	BurnoutPreventionService,
	CheckInService,
	StressLogService,
	checkInRepository,
	stressLogRepository,
} from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";

const checkInService = new CheckInService(checkInRepository);
const stressLogService = new StressLogService(stressLogRepository);
const burnoutService = new BurnoutPreventionService(
	checkInService,
	stressLogService,
);

export const burnoutCommand = new Command("burnout")
	.description("Burnout prevention assessment")
	.option("--assess", "Assess burnout risk", false)
	.option("--user <id>", "User ID (default: default-user)", "default-user")
	.action(async (options) => {
		const spinner = ora("Assessing burnout risk...").start();

		try {
			if (!options.assess) {
				spinner.fail("Use --assess to run burnout risk assessment");
				process.exit(1);
			}

			const result = await burnoutService.assessBurnoutRisk(options.user);

			spinner.stop();

			const riskColors: Record<string, (text: string) => string> = {
				low: chalk.green,
				moderate: chalk.yellow,
				high: chalk.redBright,
				critical: chalk.red,
			};

			const color = riskColors[result.riskLevel] || chalk.white;

			console.log(chalk.cyan("\n🔥 Burnout Risk Assessment\n"));
			console.log(`Risk Level: ${color(result.riskLevel.toUpperCase())}`);
			console.log("\nIndicators:");
			for (const [key, value] of Object.entries(result.indicators)) {
				const label = key
					.replace(/_/g, " ")
					.replace(/\b\w/g, (l) => l.toUpperCase());
				console.log(`  ${label}: ${value ? chalk.red("✓") : chalk.green("✗")}`);
			}
			console.log("\nRecommended Actions:");
			result.recommendedActions.forEach((action, i) => {
				console.log(`  ${i + 1}. ${action}`);
			});
			console.log(`\nAssessed: ${result.assessedAt.toISOString()}`);
		} catch (error) {
			spinner.fail(chalk.red("Failed to assess burnout risk"));
			console.error(
				chalk.red(error instanceof Error ? error.message : String(error)),
			);
			process.exit(1);
		}
	});
