import { StressLogService, stressLogRepository } from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { type ZodIssue, z } from "zod";

const StressLogSchema = z.object({
	level: z.number().int().min(1).max(10),
	triggers: z.array(z.string()).optional(),
	context: z.string().optional(),
});

const stressLogService = new StressLogService(stressLogRepository);

export const stressCommand = new Command("stress")
	.description("Log stress level")
	.option("--log", "Log a stress entry", false)
	.option("--level <level>", "Stress level 1-10", Number.parseInt)
	.option("--triggers <triggers>", "Comma-separated triggers")
	.option("--context <context>", "Context description")
	.option("--list", "List recent stress logs")
	.option("--latest", "Show latest stress log")
	.action(async (options) => {
		const spinner = ora("Processing stress log...").start();

		try {
			if (options.list) {
				const result = await stressLogService.getByUserIdAndDateRange(
					"default-user",
					new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
					new Date(),
				);
				if (!result.ok) throw new Error(result.error.message);
				spinner.stop();
				if (result.value.length === 0) {
					console.log(chalk.yellow("No stress logs found"));
				} else {
					console.log(chalk.cyan("Recent stress logs:"));
					result.value.forEach((log) => {
						const triggers = log.triggers?.length
							? log.triggers.join(", ")
							: "";
						console.log(
							`  ${log.createdAt.toISOString()} - Level: ${log.level}${triggers ? ` - Triggers: ${triggers}` : ""}${log.context ? ` - ${log.context}` : ""}`,
						);
					});
				}
				return;
			}

			if (options.latest) {
				const result = await stressLogService.getLatestByUserId("default-user");
				if (!result.ok) throw new Error(result.error.message);
				spinner.stop();
				if (result.value) {
					const triggers = result.value.triggers?.length
						? result.value.triggers.join(", ")
						: "";
					console.log(chalk.cyan("Latest stress log:"));
					console.log(
						`  ${result.value.createdAt.toISOString()} - Level: ${result.value.level}${triggers ? ` - Triggers: ${triggers}` : ""}${result.value.context ? ` - ${result.value.context}` : ""}`,
					);
				} else {
					console.log(chalk.yellow("No stress logs found"));
				}
				return;
			}

			if (!options.log) {
				spinner.fail(
					"Use --log to log a stress entry, --list to list, or --latest for latest",
				);
				process.exit(1);
			}

			if (!options.level) {
				spinner.fail("Missing required field: --level");
				process.exit(1);
			}

			const data = StressLogSchema.parse({
				level: options.level,
				triggers:
					options.triggers?.split(",").map((t: string) => t.trim()) || [],
				context: options.context,
			});

			const createInput: {
				userId: string;
				level: number;
				triggers?: readonly string[];
				context?: string;
			} = {
				userId: "default-user",
				level: data.level,
			};

			if (data.triggers?.length) {
				createInput.triggers = data.triggers as readonly string[];
			}

			if (data.context && data.context.trim()) {
				createInput.context = data.context.trim();
			}

			const result = await stressLogService.create(createInput);

			if (!result.ok) {
				spinner.fail(
					chalk.red(`Failed to create stress log: ${result.error.message}`),
				);
				process.exit(1);
			}

			spinner.succeed(chalk.green("Stress log registered successfully"));
			console.log(chalk.gray(JSON.stringify(result.value, null, 2)));
		} catch (error) {
			spinner.fail(chalk.red("Failed to process stress log"));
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
