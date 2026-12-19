import {
	BreakSessionService,
	CheckInService,
	StressLogService,
	breakSessionRepository,
	checkInRepository,
	stressLogRepository,
} from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";

const checkInService = new CheckInService(checkInRepository);
const stressLogService = new StressLogService(stressLogRepository);
const breakSessionService = new BreakSessionService(breakSessionRepository);

export const healthCommand = new Command("health")
	.description("System health check")
	.option("--check", "Run health check", false)
	.option("--user <id>", "User ID (default: default-user)", "default-user")
	.action(async (options) => {
		const spinner = ora("Running health check...").start();

		try {
			if (!options.check) {
				spinner.fail("Use --check to run health check");
				process.exit(1);
			}

			// Check data access
			const [checkins, stressLogs, breaks] = await Promise.all([
				checkInService.getLatestByUserId(options.user),
				stressLogService.getLatestByUserId(options.user),
				breakSessionService.getActiveByUserId(options.user),
			]);

			const checks = [
				{
					name: "Database connection",
					status: "ok",
					details: "In-memory repositories",
				},
				{
					name: "Check-in service",
					status: checkins.ok ? "ok" : "error",
					details: checkins.ok ? "Responsive" : checkins.error.message,
				},
				{
					name: "Stress log service",
					status: stressLogs.ok ? "ok" : "error",
					details: stressLogs.ok ? "Responsive" : stressLogs.error.message,
				},
				{
					name: "Break session service",
					status: breaks.ok ? "ok" : "error",
					details: breaks.ok ? "Responsive" : breaks.error.message,
				},
			];

			const allOk = checks.every((c) => c.status === "ok");

			spinner.stop();

			console.log(chalk.cyan("\n🏥 System Health Check\n"));

			checks.forEach((check) => {
				const statusIcon =
					check.status === "ok" ? chalk.green("✓") : chalk.red("✗");
				const statusText =
					check.status === "ok" ? chalk.green("OK") : chalk.red("ERROR");
				console.log(`  ${statusIcon} ${check.name}: ${statusText}`);
				if (check.details) console.log(`    ${chalk.gray(check.details)}`);
			});

			console.log(
				`\n  Overall: ${allOk ? chalk.green("HEALTHY") : chalk.red("UNHEALTHY")}`,
			);

			if (!allOk) {
				process.exit(1);
			}
		} catch (error) {
			spinner.fail(chalk.red("Health check failed"));
			console.error(
				chalk.red(error instanceof Error ? error.message : String(error)),
			);
			process.exit(1);
		}
	});
