import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';

export const burnoutCommand = new Command('burnout')
  .description('Burnout risk assessment and prevention')
  .option('-a, --assess', 'Assess current burnout risk')
  .option('--plan', 'Show prevention plan')
  .option('--safety', 'Show safety protocol (for high/critical risk)')
  .action(async (options) => {
    const spinner = ora('Processing burnout assessment...').start();

    try {
      if (options.assess) {
        // TODO: Integrate with @ghc/core BurnoutPreventionService
        spinner.succeed(chalk.green('Burnout risk assessment'));
        console.log(chalk.gray(`
Risk Level: Moderate (Score: 42/100)
Active Indicators:
  - Stress alto (≥7): 25 pts
  - Energía baja (≤3): 0 pts
  - Emoción muy_baja: 0 pts
  - Emoción baja: 15 pts
  - Estrés sostenido: 2 pts

Recommended Actions:
  1. Pausa activa ahora (micro 5 min)
  2. Revisar compromisos - delegar 1 tarea
  3. Check-in emocional esta tarde
        `));
      } else if (options.plan) {
        spinner.succeed(chalk.green('Prevention plan'));
        console.log(chalk.gray('TODO: Show prevention plan'));
      } else if (options.safety) {
        spinner.succeed(chalk.yellow('Safety Protocol'));
        console.log(chalk.gray(`
🚨 RIESGO ALTO DETECTADO - PROTOCOLO DE SEGURIDAD

Acciones Inmediatas (30 min):
  ⏸️ Pausa obligatoria - 15 min desconexión total
  📱 Notificar a tu red - "Necesito una pausa por salud"
  🛡️ Activar modo protección - Silenciar no crítico

Plan Recuperación (24h):
  💬 Sesión con Gentle
  ✅ Revisar compromisos - delegar 3 tareas
  🏥 Evaluación médica si persiste

Recursos 24/7:
  📞 Teléfono Esperanza: 717 003 717 (España) / 988 (EE.UU.)
  💬 Crisis Text Line: Envía "HOME" al 741741
  🚑 Emergencias: 112 (Europa) / 911 (EE.UU.)
  🧠 Buscar Psicólogo: Colegio Oficial / Psychology Today
        `));
      } else {
        burnoutCommand.help();
      }
    } catch (error) {
      spinner.fail(chalk.red('Failed'));
      console.error(chalk.red(error instanceof Error ? error.message : String(error)));
      process.exit(1);
    }
  });