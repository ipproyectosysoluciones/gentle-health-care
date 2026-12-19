import { CheckInService, checkInRepository, userRepository } from "@ghc/core";
import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";
import { type ZodIssue, z } from "zod";

const CheckinSchema = z.object({
	emotionalState: z.enum(["very_low", "low", "neutral", "good", "very_good"]),
	energyLevel: z.number().int().min(1).max(10),
	stressLevel: z.number().int().min(1).max(10),
	tags: z.array(z.string()).optional(),
	notes: z.string().max(500).optional(),
});

// Initialize services with in-memory repositories
const checkInService = new CheckInService(checkInRepository);

export const checkinCommand = new Command("checkin")
	.description("Register emotional check-in")
	.option("-i, --interactive", "Interactive mode with prompts")
	.option(
		"-e, --emotional-state <state>",
		"Emotional state (very_low|low|neutral|good|very_good)",
	)
	.option("--energy <level>", "Energy level 1-10", Number.parseInt)
	.option("--stress <level>", "Stress level 1-10", Number.parseInt)
	.option("--tags <tags>", "Comma-separated tags")
	.option("--notes <notes>", "Free text notes (max 500 chars)")
	.action(async (options) => {
		const spinner = ora("Processing check-in...").start();

		try {
			let data: z.infer<typeof CheckinSchema>;

			if (options.interactive) {
				data = await interactiveCheckin();
			} else {
				if (!options.emotionalState || !options.energy || !options.stress) {
					spinner.fail(
						"Missing required fields. Use --interactive or provide --emotional-state, --energy, --stress",
					);
					process.exit(1);
				}

				data = CheckinSchema.parse({
					emotionalState: options.emotionalState,
					energyLevel: options.energy,
					stressLevel: options.stress,
					tags: options.tags?.split(",").map((t: string) => t.trim()) || [],
					notes: options.notes,
				});
			}

			// Use the actual CheckInService
			const createInput: {
				userId: string;
				emotionalState: string;
				energyLevel: number;
				stressLevel: number;
				tags?: readonly string[];
				notes?: string;
			} = {
				userId: "default-user",
				emotionalState: data.emotionalState,
				energyLevel: data.energyLevel,
				stressLevel: data.stressLevel,
			};

			if (data.tags?.length) {
				createInput.tags = data.tags as readonly string[];
			}

			if (data.notes && data.notes.trim()) {
				createInput.notes = data.notes.trim();
			}

			const result = await checkInService.create(createInput);

			if (!result.ok) {
				spinner.fail(
					chalk.red(`Failed to create check-in: ${result.error.message}`),
				);
				process.exit(1);
			}

			spinner.succeed(chalk.green("Check-in registered successfully"));
			console.log(chalk.gray(JSON.stringify(result.value, null, 2)));
		} catch (error) {
			spinner.fail(chalk.red("Failed to register check-in"));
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

async function interactiveCheckin(): Promise<z.infer<typeof CheckinSchema>> {
	const readline = await import("node:readline/promises");
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout,
	});

	console.log(chalk.cyan("\n📝 Emotional Check-in\n"));

	const emotionalState = await rl.question(
		"Emotional state (very_low/low/neutral/good/very_good): ",
	);
	if (
		!["very_low", "low", "neutral", "good", "very_good"].includes(
			emotionalState,
		)
	) {
		throw new Error("Invalid emotional state");
	}

	const energy = Number.parseInt(
		await rl.question("Energy level (1-10): "),
		10,
	);
	if (Number.isNaN(energy) || energy < 1 || energy > 10)
		throw new Error("Energy must be 1-10");

	const stress = Number.parseInt(
		await rl.question("Stress level (1-10): "),
		10,
	);
	if (Number.isNaN(stress) || stress < 1 || stress > 10)
		throw new Error("Stress must be 1-10");

	const tagsInput = await rl.question("Tags (comma-separated, optional): ");
	const tags = tagsInput ? tagsInput.split(",").map((t) => t.trim()) : [];

	const notes = await rl.question("Notes (optional, max 500 chars): ");
	if (notes.length > 500) throw new Error("Notes too long (max 500 chars)");

	rl.close();

	return {
		emotionalState: emotionalState as z.infer<
			typeof CheckinSchema
		>["emotionalState"],
		energyLevel: energy,
		stressLevel: stress,
		tags,
		notes: notes || undefined,
	};
}
