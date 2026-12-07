import fs from "node:fs/promises";
import path from "node:path";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { type ZodIssue, z } from "zod";

const ExportSchema = z.object({
	format: z.enum(["json", "csv"]),
	output: z.string(),
	include: z
		.array(
			z.enum([
				"checkins",
				"stress",
				"breaks",
				"impostor",
				"reflections",
				"burnout",
				"conversations",
				"all",
			]),
		)
		.default(["all"]),
	startDate: z.string().optional(),
	endDate: z.string().optional(),
});

type ExportDataType = z.infer<typeof ExportSchema>["include"][number];
type ExportDataRecord = Record<string, unknown>;

export const exportCommand = new Command("export")
	.description("Export data for backup or migration")
	.option("-f, --format <format>", "Export format (json|csv)", "json")
	.option("-o, --output <path>", "Output file path", "./ghc-backup.json")
	.option(
		"--include <types>",
		"Comma-separated data types to include (default: all)",
	)
	.option("--start-date <date>", "Start date (YYYY-MM-DD)")
	.option("--end-date <date>", "End date (YYYY-MM-DD)")
	.action(async (options) => {
		const spinner = ora("Exporting data...").start();

		try {
			const data = ExportSchema.parse({
				format: options.format,
				output: options.output,
				include: options.include
					? options.include
							.split(",")
							.map((t: string) => t.trim() as ExportDataType)
					: ["all"],
				startDate: options.startDate,
				endDate: options.endDate,
			});

			// TODO: Integrate with @ghc/core repositories
			const exportData = {
				version: "1.0",
				exportedAt: new Date().toISOString(),
				data: {
					checkins: [] as ExportDataRecord[],
					stressLogs: [] as ExportDataRecord[],
					breaks: [] as ExportDataRecord[],
					impostorExercises: [] as ExportDataRecord[],
					reflections: [] as ExportDataRecord[],
					burnoutAssessments: [] as ExportDataRecord[],
					conversations: [] as ExportDataRecord[],
				},
				metadata: {
					totalRecords: 0,
					dateRange: data.startDate
						? {
								start: data.startDate,
								end: data.endDate || new Date().toISOString().split("T")[0],
							}
						: null,
				},
			};

			const outputPath = path.resolve(data.output);
			await fs.mkdir(path.dirname(outputPath), { recursive: true });

			if (data.format === "json") {
				await fs.writeFile(outputPath, JSON.stringify(exportData, null, 2));
			} else {
				// CSV export - simplified
				const csvLines = ["type,id,createdAt,data"];
				for (const [type, records] of Object.entries(exportData.data)) {
					for (const record of records) {
						csvLines.push(
							`${type},${record.id ?? ""},${record.createdAt ?? ""},"${JSON.stringify(record).replace(/"/g, '""')}"`,
						);
					}
				}
				await fs.writeFile(outputPath, csvLines.join("\n"));
			}

			spinner.succeed(chalk.green(`Data exported to ${outputPath}`));
			console.log(
				chalk.gray(
					`Format: ${data.format}, Records: ${exportData.metadata.totalRecords}`,
				),
			);
		} catch (error) {
			spinner.fail(chalk.red("Export failed"));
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
