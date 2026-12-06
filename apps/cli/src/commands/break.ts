import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { z } from 'zod';

const BreakSchema = z.object({
  type: z.enum(['micro', 'short', 'long', 'custom']),
  duration: z.number().int().positive(),
});

export const breakCommand = new Command('break')
  .description('Start or manage active breaks')
  .option('-s, --start', 'Start a new break')
  .option('-c, --complete', 'Complete current active break')
  .option('--type <type>', 'Break type (micro|short|long|custom)', 'micro')
  .option('--duration <minutes>', 'Duration in minutes', parseInt)
  .option('--history', 'Show break history')
  .option('--active', 'Show currently active break')
  .action(async (options) => {
    const spinner = ora('Processing break...').start();

    try {
      if (options.start) {
        const data = BreakSchema.parse({
          type: options.type,
          duration: options.duration || getDefaultDuration(options.type),
        });

        // TODO: Integrate with @ghc/core BreakSessionService
        spinner.succeed(chalk.green(`Break started: ${data.type} (${data.duration} min)`));
        console.log(chalk.gray(JSON.stringify(data, null, 2)));
      } else if (options.complete) {
        // TODO: Integrate with @ghc/core BreakSessionService
        spinner.succeed(chalk.green('Break completed'));
      } else if (options.active) {
        // TODO: Integrate with @ghc/core BreakSessionService
        spinner.succeed(chalk.green('Active break status'));
        console.log(chalk.gray('TODO: Show active break'));
      } else if (options.history) {
        // TODO: Integrate with @ghc/core BreakSessionService
        spinner.succeed(chalk.green('Break history'));
        console.log(chalk.gray('TODO: Show history'));
      } else {
        breakCommand.help();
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

function getDefaultDuration(type: string): number {
  const defaults: Record<string, number> = { micro: 3, short: 10, long: 30, custom: 15 };
  return defaults[type] || 5;
}