import {
	type UserPreferences,
	UserService,
	preferencesRepository,
	userRepository,
} from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { z } from "zod";

const SettingsSchema = z.object({
	language: z.enum(["es", "en"]).optional(),
	timezone: z.string().optional(),
	workHoursStart: z
		.string()
		.regex(/^\d{2}:\d{2}$/)
		.optional(),
	workHoursEnd: z
		.string()
		.regex(/^\d{2}:\d{2}$/)
		.optional(),
	breakRemindersEnabled: z.boolean().optional(),
	breakIntervalMinutes: z.number().int().positive().optional(),
	stressTrackingEnabled: z.boolean().optional(),
	impostorSupportEnabled: z.boolean().optional(),
	reflectionPromptsEnabled: z.boolean().optional(),
	burnoutMonitoringEnabled: z.boolean().optional(),
	notificationsEnabled: z.boolean().optional(),
	theme: z.enum(["light", "dark", "system"]).optional(),
});

type SettingsInput = z.infer<typeof SettingsSchema>;

const userService = new UserService(userRepository, preferencesRepository);

const printPreferences = (prefs: UserPreferences) => {
	console.log(chalk.cyan("\n⚙️  Settings\n"));
	console.log(`  Language: ${prefs.language}`);
	console.log(`  Timezone: ${prefs.timezone}`);
	console.log(`  Work Hours: ${prefs.workHoursStart} - ${prefs.workHoursEnd}`);
	console.log(
		`  Break Reminders: ${prefs.breakRemindersEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(`  Break Interval: ${prefs.breakIntervalMinutes} min`);
	console.log(
		`  Stress Tracking: ${prefs.stressTrackingEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(
		`  Impostor Support: ${prefs.impostorSupportEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(
		`  Reflection Prompts: ${prefs.reflectionPromptsEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(
		`  Burnout Monitoring: ${prefs.burnoutMonitoringEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(
		`  Notifications: ${prefs.notificationsEnabled ? "Enabled" : "Disabled"}`,
	);
	console.log(`  Theme: ${prefs.theme}`);
};

export const settingsCommand = new Command("settings")
	.description("Manage user settings and preferences")
	.option("--show", "Show current settings", false)
	.option("--language <lang>", "Language (es|en)")
	.option("--timezone <tz>", "Timezone (e.g., UTC, America/New_York)")
	.option("--work-start <time>", "Work start time HH:MM")
	.option("--work-end <time>", "Work end time HH:MM")
	.option("--break-reminders <on|off>", "Break reminders enabled")
	.option(
		"--break-interval <minutes>",
		"Break interval in minutes",
		Number.parseInt,
	)
	.option("--stress-tracking <on|off>", "Stress tracking enabled")
	.option("--impostor-support <on|off>", "Impostor support enabled")
	.option("--reflection-prompts <on|off>", "Reflection prompts enabled")
	.option("--burnout-monitoring <on|off>", "Burnout monitoring enabled")
	.option("--notifications <on|off>", "Notifications enabled")
	.option("--theme <theme>", "Theme (light|dark|system)")
	.action(async (options) => {
		const spinner = ora("Processing settings...").start();

		try {
			if (options.show || Object.keys(options).length === 1) {
				// Show current settings
				const result = await userService.getPreferences("default-user");
				if (!result.ok) throw new Error(result.error.message);
				if (!result.value) throw new Error("Preferences not found");
				spinner.stop();
				printPreferences(result.value);
				return;
			}

			// Build updates object conditionally to avoid undefined values
			const updates: Partial<UserPreferences> = {};

			if (options.language !== undefined) updates.language = options.language;
			if (options.timezone !== undefined) updates.timezone = options.timezone;
			if (options.workStart !== undefined)
				updates.workHoursStart = options.workStart;
			if (options.workEnd !== undefined) updates.workHoursEnd = options.workEnd;
			if (options.breakReminders !== undefined)
				updates.breakRemindersEnabled = options.breakReminders === "on";
			if (options.breakInterval !== undefined)
				updates.breakIntervalMinutes = options.breakInterval;
			if (options.stressTracking !== undefined)
				updates.stressTrackingEnabled = options.stressTracking === "on";
			if (options.impostorSupport !== undefined)
				updates.impostorSupportEnabled = options.impostorSupport === "on";
			if (options.reflectionPrompts !== undefined)
				updates.reflectionPromptsEnabled = options.reflectionPrompts === "on";
			if (options.burnoutMonitoring !== undefined)
				updates.burnoutMonitoringEnabled = options.burnoutMonitoring === "on";
			if (options.notifications !== undefined)
				updates.notificationsEnabled = options.notifications === "on";
			if (options.theme !== undefined) updates.theme = options.theme;

			// Build clean object without undefined values using IIFE with explicit return type
			// Build clean object without undefined values - use a type-safe builder
			const cleanUpdates = {
				...(updates.language !== undefined && { language: updates.language }),
				...(updates.timezone !== undefined && { timezone: updates.timezone }),
				...(updates.workHoursStart !== undefined && {
					workHoursStart: updates.workHoursStart,
				}),
				...(updates.workHoursEnd !== undefined && {
					workHoursEnd: updates.workHoursEnd,
				}),
				...(updates.breakRemindersEnabled !== undefined && {
					breakRemindersEnabled: updates.breakRemindersEnabled,
				}),
				...(updates.breakIntervalMinutes !== undefined && {
					breakIntervalMinutes: updates.breakIntervalMinutes,
				}),
				...(updates.stressTrackingEnabled !== undefined && {
					stressTrackingEnabled: updates.stressTrackingEnabled,
				}),
				...(updates.impostorSupportEnabled !== undefined && {
					impostorSupportEnabled: updates.impostorSupportEnabled,
				}),
				...(updates.reflectionPromptsEnabled !== undefined && {
					reflectionPromptsEnabled: updates.reflectionPromptsEnabled,
				}),
				...(updates.burnoutMonitoringEnabled !== undefined && {
					burnoutMonitoringEnabled: updates.burnoutMonitoringEnabled,
				}),
				...(updates.notificationsEnabled !== undefined && {
					notificationsEnabled: updates.notificationsEnabled,
				}),
				...(updates.theme !== undefined && { theme: updates.theme }),
			};

			// Use safeParse to avoid exactOptionalPropertyTypes issues
			const parseResult = SettingsSchema.safeParse(cleanUpdates);
			if (!parseResult.success) {
				spinner.fail(chalk.red("Failed to validate settings"));
				console.error(chalk.red(parseResult.error.message));
				process.exit(1);
			}
			const parsed = parseResult.data;

			// Create a clean object with only defined values for the service
			const updateInput = {
				...(parsed.language !== undefined && { language: parsed.language }),
				...(parsed.timezone !== undefined && { timezone: parsed.timezone }),
				...(parsed.workHoursStart !== undefined && {
					workHoursStart: parsed.workHoursStart,
				}),
				...(parsed.workHoursEnd !== undefined && {
					workHoursEnd: parsed.workHoursEnd,
				}),
				...(parsed.breakRemindersEnabled !== undefined && {
					breakRemindersEnabled: parsed.breakRemindersEnabled,
				}),
				...(parsed.breakIntervalMinutes !== undefined && {
					breakIntervalMinutes: parsed.breakIntervalMinutes,
				}),
				...(parsed.stressTrackingEnabled !== undefined && {
					stressTrackingEnabled: parsed.stressTrackingEnabled,
				}),
				...(parsed.impostorSupportEnabled !== undefined && {
					impostorSupportEnabled: parsed.impostorSupportEnabled,
				}),
				...(parsed.reflectionPromptsEnabled !== undefined && {
					reflectionPromptsEnabled: parsed.reflectionPromptsEnabled,
				}),
				...(parsed.burnoutMonitoringEnabled !== undefined && {
					burnoutMonitoringEnabled: parsed.burnoutMonitoringEnabled,
				}),
				...(parsed.notificationsEnabled !== undefined && {
					notificationsEnabled: parsed.notificationsEnabled,
				}),
				...(parsed.theme !== undefined && { theme: parsed.theme }),
			};

			const result = await userService.updatePreferences(
				"default-user",
				updateInput,
			);

			if (!result.ok) {
				spinner.fail(
					chalk.red(`Failed to update settings: ${result.error.message}`),
				);
				process.exit(1);
			}

			spinner.succeed(chalk.green("Settings updated successfully"));

			// Show updated settings
			const showResult = await userService.getPreferences("default-user");
			if (showResult.ok && showResult.value) {
				printPreferences(showResult.value);
			}
		} catch (error) {
			spinner.fail(chalk.red("Failed to process settings"));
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
