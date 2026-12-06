import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { z } from 'zod';

const SettingsSchema = z.object({
  workHoursStart: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  workHoursEnd: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-9][0-9]$/).optional(),
  breakRemindersEnabled: z.boolean().optional(),
  breakIntervalMinutes: z.number().int().positive().optional(),
  stressTrackingEnabled: z.boolean().optional(),
  notificationsEnabled: z.boolean().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});

export const settingsCommand = new Command('settings')
  .description('Manage application settings')
  .option('-s, --show', 'Show current settings')
  .option('--set <key=value>', 'Set a setting (e.g., workHoursStart=09:00)')
  .option('--reset', 'Reset all settings to defaults')
  .action(async (options) => {
    const spinner = ora('Processing settings...').start();

    try {
      if (options.show) {
        // TODO: Integrate with @ghc/core UserService
        spinner.succeed(chalk.green('Current settings'));
        console.log(chalk.gray(`
{
  "workHoursStart": "09:00",
  "workHoursEnd": "18:00",
  "workDays": [1,2,3,4,5],
  "timezone": "Europe/Madrid",
  "breakRemindersEnabled": true,
  "breakIntervalMinutes": 90,
  "stressTrackingEnabled": true,
  "impostorSupportEnabled": true,
  "reflectionPromptsEnabled": true,
  "burnoutMonitoringEnabled": true,
  "notificationsEnabled": true,
  "theme": "system",
  "language": "es"
}
        `));
      } else if (options.set) {
        const [key, ...valueParts] = options.set.split('=');
        const value = valueParts.join('=');

        // Validate the setting
        const partialSettings: Record<string, any> = {};
        try {
          // Try to parse as JSON first (for booleans, numbers)
          partialSettings[key] = JSON.parse(value);
        } catch {
          partialSettings[key] = value;
        }

        const validated = SettingsSchema.parse(partialSettings);

        // TODO: Integrate with @ghc/core UserService
        spinner.succeed(chalk.green(`Setting updated: ${key} = ${JSON.stringify(validated[key])}`));
      } else if (options.reset) {
        // TODO: Integrate with @ghc/core UserService
        spinner.succeed(chalk.yellow('Settings reset to defaults'));
      } else {
        settingsCommand.help();
      }
    } catch (error) {
      spinner.fail(chalk.red('Failed'));
      if (error instanceof z.ZodError) {
        console.error(chalk.red(error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('\n')));
      } else {
        console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      }
      process.exit(1);
    }
  });