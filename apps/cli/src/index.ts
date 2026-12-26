#!/usr/bin/env node
import chalk from "chalk";
import { program } from "commander";
import pkg from "../package.json" with { type: "json" };
const { version } = pkg;
import { breakCommand } from "./commands/break.js";
import { burnoutCommand } from "./commands/burnout.js";
import { checkinCommand } from "./commands/checkin.js";
import { exportCommand } from "./commands/export.js";
import { healthCommand } from "./commands/health.js";
import { settingsCommand } from "./commands/settings.js";
import { stressCommand } from "./commands/stress.js";

program
	.name("ghc")
	.description("Gentle Health Care - CLI companion for emotional well-being")
	.version(version)
	.helpOption("-h, --help", "Show help")
	.addHelpText(
		"after",
		`
Examples:
  $ ghc checkin --interactive
  $ ghc stress --log --level 7 --trigger "deadline"
  $ ghc break --type micro --duration 5
  $ ghc burnout --assess
  $ ghc export --format json --output ./backup
  $ ghc settings --show
  $ ghc health --check
`,
	);

program.addCommand(checkinCommand);
program.addCommand(stressCommand);
program.addCommand(breakCommand);
program.addCommand(burnoutCommand);
program.addCommand(settingsCommand);
program.addCommand(exportCommand);
program.addCommand(healthCommand);

program.parseAsync(process.argv).catch((error) => {
	console.error(chalk.red("Error:"), error.message);
	process.exit(1);
});
