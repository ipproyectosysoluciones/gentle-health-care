import { BreakSessionService, breakSessionRepository } from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { type ZodIssue, z } from "zod";

const BreakSchema = z.object({
	type: z.enum(["micro", "short", "long", "custom"]),
	durationMinutes: z.number().int().positive(),
});

const breakSessionService = new BreakSessionService(breakSessionRepository);

export const breakCommand = new Command("break")
	.description("Manage break sessions")
	.option("--start", "Start a new break session", false)
	.option("--type <type>", "Break type (micro|short|long|custom)", "short")
	.option("--duration <minutes>", "Duration in minutes", Number.parseInt, 10)
	.option("--complete", "Complete active break session")
	.option("--active", "Show active break session")
	.option("--list", "List recent break sessions")
	.action(async (options) => {
		const spinner = ora("Processing break session...").start();

		try {
			if (options.active) {
				const result =
					await breakSessionService.getActiveByUserId("default-user");
				if (!result.ok) throw new Error(result.error.message);
				spinner.stop();
				if (result.value) {
					console.log(chalk.cyan("Active break session:"));
					console.log(`  Type: ${result.value.breakType}`);
					console.log(`  Duration: ${result.value.durationMinutes} min`);
					console.log(`  Started: ${result.value.startedAt.toISOString()}`);
				} else {
					console.log(chalk.yellow("No active break session"));
				}
				return;
			}

			if (options.list) {
				const result = await breakSessionService.getByUserId("default-user");
				if (!result.ok) throw new Error(result.error.message);
				spinner.stop();
				if (result.value.length === 0) {
					console.log(chalk.yellow("No break sessions found"));
				} else {
					console.log(chalk.cyan("Recent break sessions:"));
					for (const session of result.value) {
						const status = session.completed
							? chalk.green("✓ Completed")
							: chalk.yellow("⏳ Active");
						console.log(
							`  ${session.startedAt.toISOString()} - ${session.breakType} (${session.durationMinutes} min) - ${status}`,
						);
					}
				}
				return;
			}

			if (options.complete) {
				// Get active session first
				const active =
					await breakSessionService.getActiveByUserId("default-user");
				if (!active.ok) throw new Error(active.error.message);
				if (!active.value) {
					spinner.fail(chalk.red("No active break session to complete"));
					process.exit(1);
				}
				const result = await breakSessionService.complete(active.value.id);
				if (!result.ok) throw new Error(result.error.message);
				spinner.succeed(chalk.green("Break session completed"));
				console.log(chalk.gray(JSON.stringify(result.value, null, 2)));
				return;
			}

			if (!options.start) {
				spinner.fail(
					"Use --start to start a break, --complete to complete active, --active to show active, or --list to list",
				);
				process.exit(1);
			}

			const data = BreakSchema.parse({
				type: options.type,
				durationMinutes: options.duration,
			});

			const result = await breakSessionService.start({
				userId: "default-user",
				breakType: data.type,
				durationMinutes: data.durationMinutes,
			});

			if (!result.ok) {
				spinner.fail(
					chalk.red(`Failed to start break: ${result.error.message}`),
				);
				process.exit(1);
			}

			spinner.succeed(chalk.green("Break session started"));
			console.log(chalk.gray(JSON.stringify(result.value, null, 2)));
		} catch (error) {
			spinner.fail(chalk.red("Failed to process break session"));
			if (error instanceof z.ZodError) {
				console.error(
					chalk.red(
						error.issues
							.map((e: ZodIssue) => `${e.path.join(".")}: ${e.message}`)
							.join("\n"),
					),
				);
			} else {
				console.error(
					chalk.red(error instanceof Error ? error.message : String(error)),
				);
			}
			process.exit(1);
		}
	});
