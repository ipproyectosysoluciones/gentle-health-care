import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { z } from 'zod';

const StressLogSchema = z.object({
  level: z.number().int().min(1).max(10),
  triggers: z.array(z.string()).optional(),
  context: z.string().max(200).optional(),
});

export const stressCommand = new Command('stress')
  .description('Log stress level and triggers')
  .option('-l, --log', 'Log a stress entry')
  .option('--level <level>', 'Stress level 1-10', parseInt)
  .option('--triggers <triggers>', 'Comma-separated triggers (max 5)')
  .option('--context <context>', 'Context description (max 200 chars)')
  .option('--trends [days]', 'Show stress trends for last N days (default: 7)', parseInt)
  .option('--export <format>', 'Export stress logs (json|csv)')
  .action(async (options) => {
    const spinner = ora('Processing stress log...').start();

    try {
      if (options.log) {
        if (!options.level) {
          spinner.fail('Missing --level (1-10)');
          process.exit(1);
        }

        const data = StressLogSchema.parse({
          level: options.level,
          triggers: options.triggers?.split(',').map((t: string) => t.trim()).slice(0, 5) || [],
          context: options.context,
        });

        // TODO: Integrate with @ghc/core StressLogService
        spinner.succeed(chalk.green('Stress log registered'));
        console.log(chalk.gray(JSON.stringify(data, null, 2)));
      } else if (options.trends !== undefined) {
        const days = options.trends || 7;
        spinner.text = `Fetching stress trends for last ${days} days...`;
        // TODO: Integrate with @ghc/core StressLogService
        spinner.succeed(chalk.green(`Stress trends for ${days} days`));
        console.log(chalk.gray('TODO: Implement trends display'));
      } else if (options.export) {
        spinner.text = `Exporting stress logs as ${options.export}...`;
        // TODO: Integrate with @ghc/core StressLogService
        spinner.succeed(chalk.green(`Exported as ${options.export}`));
      } else {
        stressCommand.help();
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