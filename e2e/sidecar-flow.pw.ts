import { expect, test } from "@playwright/test";

test("verificación de comunicación sidecar: health check", async ({ page }) => {
	// 1. Verificar que el sidecar está saludable
	await page.goto("/");
	const healthResponse = await page.evaluate(() => {
		return fetch("http://localhost:7438/health")
			.then((r) => r.json())
			.then((j) => j.status);
	});
	expect(healthResponse).toBe("ok");
});

test("verificación de comunicación sidecar: get_exercise endpoint", async ({
	page,
}) => {
	// 2. Verificar endpoint /get_exercise
	await page.goto("/");
	const getExerciseResponse = await page.evaluate(() => {
		return fetch("http://localhost:7438/get_exercise", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ tipo: "reframing", k: 1 }),
		})
			.then((r) => r.json())
			.then((j) => ({ count: j.count, error: j.error }));
	});
	expect(getExerciseResponse.count).toBeDefined();
});

test("verificación de comunicación sidecar: complete_exercise endpoint", async ({
	page,
}) => {
	// 3. Verificar endpoint /complete_exercise
	await page.goto("/");
	const completeExerciseResponse = await page.evaluate(() => {
		return fetch("http://localhost:7438/complete_exercise", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				ejercicio_id: "test_ej_001",
				respuesta: "contexto prueba",
			}),
		})
			.then((r) => r.json())
			.then((j) => ({ error: j.error }));
	});
	expect(completeExerciseResponse.error).toContain("no encontrado");
});

test("verificación completa: health + get + complete", async ({ page }) => {
	// 4. Flujo completo verificado vía HTTP
	await page.goto("/");

	// Health check
	const health = await page.evaluate(() => {
		return fetch("http://localhost:7438/health").then((r) =>
			r.json().then((j) => j.status),
		);
	});
	expect(health).toBe("ok");

	// Get exercise
	const getResult = await page.evaluate(() => {
		return fetch("http://localhost:7438/get_exercise", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ tipo: "reframing", k: 1 }),
		}).then((r) => r.json());
	});
	expect(getResult.results).toBeDefined();

	// Complete exercise
	const completeResult = await page.evaluate(() => {
		return fetch("http://localhost:7438/complete_exercise", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				ejercicio_id: "test_ej_001",
				respuesta: "El pensamiento catastrófico era...",
			}),
		}).then((r) => r.json());
	});
	expect(completeResult.error).toContain("no encontrado");
});
