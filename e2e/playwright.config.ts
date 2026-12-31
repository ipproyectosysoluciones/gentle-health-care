import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "../e2e",
	timeout: 30000,
	retries: 0,
	workers: 1,
	reporter: [["html"], ["list"]],
	use: {
		baseURL: "http://localhost:3000",
		...devices["Desktop Chrome"],
		trace: "on-first-retry",
	},
});
