import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		include: ["packages/**/*.test.ts"],
		root: ".",
	},
	resolve: {
		alias: {
			"@ghc/core": path.resolve(__dirname, "packages/core/src"),
			"@ghc/types": path.resolve(__dirname, "packages/core/src/types"),
			"@ghc/domain": path.resolve(__dirname, "packages/core/src/domain"),
			"@ghc/repositories": path.resolve(
				__dirname,
				"packages/core/src/repositories",
			),
		},
		conditions: ["import", "module", "default"],
	},
});
