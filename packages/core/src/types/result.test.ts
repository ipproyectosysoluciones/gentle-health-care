import { beforeEach, describe, expect, it } from "vitest";
import {
	Result,
	combine,
	err,
	flatMap,
	fromPromise,
	isErr,
	isOk,
	map,
	mapErr,
	ok,
	toPromise,
	tryCatch,
	unwrap,
	unwrapOr,
} from "../types/result.js";

describe("Result Type", () => {
	describe("ok", () => {
		it("creates a successful result", () => {
			const result = ok(42);
			expect(result).toEqual({ ok: true, value: 42 });
		});

		it("preserves the value type", () => {
			const result = ok("hello");
			expect(isOk(result)).toBe(true);
			if (isOk(result)) expect(result.value).toBe("hello");
		});
	});

	describe("err", () => {
		it("creates a failed result", () => {
			const result = err(new Error("Something went wrong"));
			expect(result).toEqual({
				ok: false,
				error: new Error("Something went wrong"),
			});
		});

		it("preserves the error type", () => {
			const error = new Error("test error");
			const result = err(error);
			expect(isErr(result)).toBe(true);
			if (isErr(result)) expect(result.error).toBe(error);
		});
	});

	describe("isOk", () => {
		it("returns true for successful results", () => {
			const result = ok(42);
			expect(isOk(result)).toBe(true);
		});

		it("returns false for failed results", () => {
			const result = err(new Error("error"));
			expect(isOk(result)).toBe(false);
		});
	});

	describe("isErr", () => {
		it("returns true for failed results", () => {
			const result = err(new Error("error"));
			expect(isErr(result)).toBe(true);
		});

		it("returns false for successful results", () => {
			const result = ok(42);
			expect(isErr(result)).toBe(false);
		});
	});

	describe("map", () => {
		it("maps successful values", () => {
			const result = ok(2);
			const mapped = map(result, (x) => x * 3);
			expect(isOk(mapped)).toBe(true);
			if (isOk(mapped)) expect(mapped.value).toBe(6);
		});

		it("does not map errors", () => {
			const result = err(new Error("error"));
			const mapped = map(result, (x) => x * 3);
			expect(isErr(mapped)).toBe(true);
			if (isErr(mapped)) expect(mapped.error).toBe(mapped.error);
		});
	});

	describe("mapErr", () => {
		it("maps errors", () => {
			const result = err(new Error("original error"));
			const mapped = mapErr(result, (e) => new Error(`Wrapped: ${e.message}`));
			expect(isErr(mapped)).toBe(true);
			if (isErr(mapped))
				expect(mapped.error.message).toBe("Wrapped: original error");
		});

		it("does not map successful values", () => {
			const result = ok(42);
			const mapped = mapErr(result, (e) => new Error("wrapped"));
			expect(isOk(mapped)).toBe(true);
			if (isOk(mapped)) expect(mapped.value).toBe(42);
		});
	});

	describe("flatMap", () => {
		it("chains successful results", () => {
			const result = ok(2);
			const chained = flatMap(result, (x) => ok(x * 3));
			expect(isOk(chained)).toBe(true);
			if (isOk(chained)) expect(chained.value).toBe(6);
		});

		it("short-circuits on error", () => {
			const result = err(new Error("error"));
			const chained = flatMap(result, (x) => ok(x * 3));
			expect(isErr(chained)).toBe(true);
			if (isErr(chained)) expect(chained.error).toBe(chained.error);
		});

		it("propagates errors from the mapper", () => {
			const result = ok(2);
			const chained = flatMap(result, () => err(new Error("mapper error")));
			expect(isErr(chained)).toBe(true);
		});
	});

	describe("unwrap", () => {
		it("returns the value for successful results", () => {
			const result = ok(42);
			expect(unwrap(result)).toBe(42);
		});

		it("throws for failed results", () => {
			const result = err(new Error("test error"));
			expect(() => unwrap(result)).toThrow("test error");
		});
	});

	describe("unwrapOr", () => {
		it("returns the value for successful results", () => {
			const result = ok(42);
			expect(unwrapOr(result, 0)).toBe(42);
		});

		it("returns default for failed results", () => {
			const result = err(new Error("error"));
			expect(unwrapOr(result, 0)).toBe(0);
		});
	});

	describe("toPromise", () => {
		it("converts ok to resolved promise", async () => {
			const result = ok(42);
			await expect(toPromise(result)).resolves.toBe(42);
		});

		it("converts err to rejected promise", async () => {
			const result = err(new Error("test"));
			await expect(toPromise(result)).rejects.toThrow("test");
		});
	});

	describe("tryCatch", () => {
		it("wraps successful sync function", () => {
			const result = tryCatch(() => 42);
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBe(42);
		});

		it("wraps thrown error", () => {
			const result = tryCatch(() => {
				throw new Error("oops");
			});
			expect(result.ok).toBe(false);
			if (!result.ok) expect(result.error.message).toBe("oops");
		});
	});

	describe("fromPromise", () => {
		it("resolves successful promise", async () => {
			const result = await fromPromise(Promise.resolve(42));
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBe(42);
		});

		it("catches rejected promise", async () => {
			const result = await fromPromise(Promise.reject(new Error("fail")));
			expect(result.ok).toBe(false);
			if (!result.ok) expect(result.error.message).toBe("fail");
		});
	});

	describe("combine", () => {
		it("combines successful results", () => {
			const results = [ok(1), ok(2), ok(3)];
			const combined = combine(results);
			expect(combined.ok).toBe(true);
			if (combined.ok) {
				expect(combined.value).toEqual([1, 2, 3]);
			}
		});

		it("fails fast on first error", () => {
			const results = [ok(1), err(new Error("fail")), ok(3)];
			const combined = combine(results);
			expect(combined.ok).toBe(false);
		});
	});
});
