import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
	BreakSessionService,
	CheckInService,
	ImpostorExerciseService,
	ReflectionService,
	StressLogService,
	breakSessionRepository,
	checkInRepository,
	impostorExerciseRepository,
	reflectionRepository,
	stressLogRepository,
} from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { z } from "zod";

const ExportSchema = z.object({
	format: z.enum(["json", "csv"]),
	output: z.string(),
	from: z.string().datetime().optional(),
	to: z.string().datetime().optional(),
});

const checkInService = new CheckInService(checkInRepository);
const stressLogService = new StressLogService(stressLogRepository);
const breakSessionService = new BreakSessionService(breakSessionRepository);
const impostorExerciseService = new ImpostorExerciseService(
	impostorExerciseRepository,
);
const reflectionService = new ReflectionService(reflectionRepository);

export const exportCommand = new Command("export")
	.description("Export personal data")
	.requiredOption("--format <format>", "Export format (json|csv)")
	.requiredOption("--output <file>", "Output file path")
	.option("--from <date>", "Start date (ISO 8601)")
	.option("--to <date>", "End date (ISO 8601)")
	.action(async (options) => {
		const spinner = ora("Exporting data...").start();

		try {
			const parsed = ExportSchema.parse({
				format: options.format,
				output: options.output,
				from: options.from,
				to: options.to,
			});

			const fromDate = parsed.from
				? new Date(parsed.from)
				: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
			const toDate = parsed.to ? new Date(parsed.to) : new Date();

			// Fetch all data
			const [checkins, stressLogs, breaks, exercises, reflections] =
				await Promise.all([
					checkInService.getByUserIdAndDateRange(
						"default-user",
						fromDate,
						toDate,
					),
					stressLogService.getByUserIdAndDateRange(
						"default-user",
						fromDate,
						toDate,
					),
					breakSessionService.getByUserId("default-user"),
					impostorExerciseService.getByUserId("default-user"),
					reflectionService.getByUserId("default-user"),
				]);

			// Check for errors
			if (!checkins.ok) throw new Error(checkins.error.message);
			if (!stressLogs.ok) throw new Error(stressLogs.error.message);
			if (!breaks.ok) throw new Error(breaks.error.message);
			if (!exercises.ok) throw new Error(exercises.error.message);
			if (!reflections.ok) throw new Error(reflections.error.message);

			const exportData = {
				exportedAt: new Date().toISOString(),
				dateRange: { from: fromDate.toISOString(), to: toDate.toISOString() },
				checkins: checkins.value,
				stressLogs: stressLogs.value,
				breakSessions: breaks.value,
				impostorExercises: exercises.value,
				reflections: reflections.value,
			};

			let content: string;
			if (parsed.format === "json") {
				content = JSON.stringify(exportData, null, 2);
			} else {
				// CSV format - simplified
				const lines: string[] = [
					"type,id,createdAt,data",
					...exportData.checkins.map(
						(c: { id: string; createdAt: Date }) =>
							`checkin,${c.id},${c.createdAt},${JSON.stringify(c)}`,
					),
					...exportData.stressLogs.map(
						(s: { id: string; createdAt: Date }) =>
							`stress_log,${s.id},${s.createdAt},${JSON.stringify(s)}`,
					),
					...exportData.breakSessions.map(
						(b: { id: string; startedAt: Date }) =>
							`break_session,${b.id},${b.startedAt},${JSON.stringify(b)}`,
					),
					...exportData.impostorExercises.map(
						(e: { id: string; createdAt: Date }) =>
							`impostor_exercise,${e.id},${e.createdAt},${JSON.stringify(e)}`,
					),
					...exportData.reflections.map(
						(r: { id: string; createdAt: Date }) =>
							`reflection,${r.id},${r.createdAt},${JSON.stringify(r)}`,
					),
				];
				content = lines.join("\n");
			}

			const outputPath = resolve(parsed.output);
			writeFileSync(outputPath, content, "utf-8");

			spinner.succeed(chalk.green(`Data exported to ${outputPath}`));
			console.log(
				chalk.gray(
					`Records: ${exportData.checkins.length} check-ins, ${exportData.stressLogs.length} stress logs, ${exportData.breakSessions.length} break sessions, ${exportData.impostorExercises.length} exercises, ${exportData.reflections.length} reflections`,
				),
			);
		} catch (error) {
			spinner.fail(chalk.red("Failed to export data"));
			if (error instanceof z.ZodError) {
				console.error(
					chalk.red(
						error.issues
							.map((e) => `${e.path.join(".")}: ${e.message}`)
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
