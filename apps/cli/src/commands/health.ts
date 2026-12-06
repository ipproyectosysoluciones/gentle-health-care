import chalk from "chalk";
import { Command } from "commander";
import ora from "ora";

interface HealthCheckResult {
	name: string;
	status: "up" | "down";
	latency_ms?: number;
	free_space_gb?: number;
	encrypted?: boolean;
	model_loaded?: boolean;
	voice_loaded?: boolean;
	connected?: boolean;
	error?: string;
}

export const healthCommand = new Command("health")
	.description("System health checks")
	.option("-c, --check", "Run all health checks")
	.option("--db", "Check database connectivity")
	.option("--voice", "Check voice models (Whisper/Piper)")
	.option("--engram", "Check Engram connection")
	.action(async (options) => {
		const spinner = ora("Running health checks...").start();

		const checks = [
			{ name: "Database (SQLite+SQLCipher)", check: checkDatabase },
			{ name: "Voice STT (Whisper.cpp)", check: checkVoiceSTT },
			{ name: "Voice TTS (Piper)", check: checkVoiceTTS },
			{ name: "Engram Memory", check: checkEngram },
			{ name: "Storage Space", check: checkStorage },
		];

		const results: HealthCheckResult[] = [];

		for (const { name, check } of checks) {
			spinner.text = `Checking ${name}...`;
			try {
				const result = await check();
				results.push({ name, status: "up", ...result });
			} catch (error) {
				results.push({
					name,
					status: "down",
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}

		spinner.stop();

		const allUp = results.every((r) => r.status === "up");
		console.log(
			allUp
				? chalk.green("\n✅ All systems healthy")
				: chalk.yellow("\n⚠️  Some systems degraded"),
		);

		console.log(`\n${chalk.bold("Health Checks:")}`);
		for (const { name, status, ...rest } of results) {
			const icon = status === "up" ? chalk.green("●") : chalk.red("●");
			console.log(`  ${icon} ${name}: ${status}`);
			if (rest.latency_ms !== undefined)
				console.log(`    Latency: ${rest.latency_ms}ms`);
			if (rest.free_space_gb !== undefined)
				console.log(`    Free space: ${rest.free_space_gb}GB`);
			if (rest.encrypted !== undefined)
				console.log(`    Encrypted: ${rest.encrypted ? "yes" : "no"}`);
			if (rest.model_loaded !== undefined)
				console.log(`    Model loaded: ${rest.model_loaded ? "yes" : "no"}`);
			if (rest.voice_loaded !== undefined)
				console.log(`    Voice loaded: ${rest.voice_loaded ? "yes" : "no"}`);
			if (rest.connected !== undefined)
				console.log(`    Connected: ${rest.connected ? "yes" : "no"}`);
			if (rest.error) console.log(`    Error: ${chalk.red(rest.error)}`);
		}

		if (!allUp) process.exit(1);
	});

async function checkDatabase(): Promise<{ latency_ms: number }> {
	// TODO: Actual SQLite connection check
	return { latency_ms: 5 };
}

async function checkVoiceSTT(): Promise<{
	latency_ms: number;
	model_loaded: boolean;
}> {
	// TODO: Check Whisper.cpp model loaded
	return { latency_ms: 100, model_loaded: true };
}

async function checkVoiceTTS(): Promise<{
	latency_ms: number;
	voice_loaded: boolean;
}> {
	// TODO: Check Piper voice loaded
	return { latency_ms: 50, voice_loaded: true };
}

async function checkEngram(): Promise<{
	latency_ms: number;
	connected: boolean;
}> {
	// TODO: Check Engram connection
	return { latency_ms: 20, connected: true };
}

async function checkStorage(): Promise<{
	free_space_gb: number;
	encrypted: boolean;
}> {
	// TODO: Check disk space
	return { free_space_gb: 45.2, encrypted: true };
}
