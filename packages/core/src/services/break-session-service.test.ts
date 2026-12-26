import type { BreakSession } from "@ghc/domain";
import type { BreakSessionRepository } from "@ghc/repositories/break-session-repository";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { BreakSessionService } from "./break-session-service.js";
import type { StartBreakInput } from "./break-session-service.js";

const createMockRepository = () => {
	const storage = new Map<string, BreakSession>();
	return {
		storage,
		save: async (session: BreakSession): Promise<Result<void, Error>> => {
			storage.set(session.id, session);
			return { ok: true, value: undefined };
		},
		findById: async (
			id: string,
		): Promise<Result<BreakSession | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByUserId: async (
			userId: string,
		): Promise<Result<BreakSession[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(s) => s.userId === userId,
			);
			return { ok: true, value: results };
		},
		findActiveByUserId: async (
			userId: string,
		): Promise<Result<BreakSession | null, Error>> => {
			const active = Array.from(storage.values()).find(
				(s) => s.userId === userId && !s.completed,
			);
			return { ok: true, value: active ?? null };
		},
		update: async (session: BreakSession): Promise<Result<void, Error>> => {
			storage.set(session.id, session);
			return { ok: true, value: undefined };
		},
	} as BreakSessionRepository;
};

describe("BreakSessionService", () => {
	let service: BreakSessionService;
	let mockRepo: ReturnType<typeof createMockRepository>;

	beforeEach(() => {
		mockRepo = createMockRepository();
		service = new BreakSessionService(mockRepo);
	});

	describe("start", () => {
		it("starts a valid break session", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const session = result.value;
			expect(session.id).toBeDefined();
			expect(session.userId).toBe("user-1");
			expect(session.breakType).toBe("short");
			expect(session.durationMinutes).toBe(10);
			expect(session.startedAt).toBeInstanceOf(Date);
			expect(session.completedAt).toBeNull();
			expect(session.completed).toBe(false);
		});

		it("starts a micro break", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "micro",
				durationMinutes: 2,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const session = result.value;
			expect(session.breakType).toBe("micro");
		});

		it("starts a long break", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "long",
				durationMinutes: 30,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const session = result.value;
			expect(session.breakType).toBe("long");
		});

		it("starts a custom break", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "custom",
				durationMinutes: 45,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			const session = result.value;
			expect(session.breakType).toBe("custom");
		});

		it("rejects missing userId", async () => {
			const input: StartBreakInput = {
				userId: "",
				breakType: "short",
				durationMinutes: 10,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User ID is required");
			}
		});

		it("rejects invalid break type", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "invalid",
				durationMinutes: 10,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Invalid break type");
			}
		});

		it("rejects zero duration", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "short",
				durationMinutes: 0,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Duration must be a positive integer",
				);
			}
		});

		it("rejects negative duration", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "short",
				durationMinutes: -5,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Duration must be a positive integer",
				);
			}
		});

		it("rejects non-integer duration", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10.5,
			};

			const result = await service.start(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe(
					"Duration must be a positive integer",
				);
			}
		});

		it("rejects when active session already exists", async () => {
			const input: StartBreakInput = {
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			};

			const first = await service.start(input);
			expect(first.ok).toBe(true);

			const second = await service.start(input);

			expect(second.ok).toBe(false);
			if (!second.ok) {
				expect(second.error.message).toBe(
					"An active break session already exists",
				);
			}
		});
	});

	describe("complete", () => {
		it("completes an active break session", async () => {
			const startResult = await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const session = startResult.value;

			const completeResult = await service.complete(session.id);

			expect(completeResult.ok).toBe(true);
			if (!completeResult.ok) throw new Error("Expected success");
			const completed = completeResult.value;
			expect(completed.id).toBe(session.id);
			expect(completed.completed).toBe(true);
			expect(completed.completedAt).toBeInstanceOf(Date);
			expect(completed.completedAt?.getTime()).toBeGreaterThanOrEqual(
				session.startedAt.getTime(),
			);
		});

		it("returns error for non-existent session", async () => {
			const result = await service.complete("non-existent-id");

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Break session not found");
			}
		});

		it("returns error for already completed session", async () => {
			const startResult = await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const session = startResult.value;

			await service.complete(session.id);

			const secondComplete = await service.complete(session.id);
			expect(secondComplete.ok).toBe(false);
			if (!secondComplete.ok) {
				expect(secondComplete.error.message).toBe(
					"Break session already completed",
				);
			}
		});
	});

	describe("getActiveByUserId", () => {
		it("returns active session for user", async () => {
			await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});

			const result = await service.getActiveByUserId("user-1");

			expect(result.ok).toBe(true);
			if (result.ok && result.value) {
				expect(result.value.userId).toBe("user-1");
				expect(result.value.completed).toBe(false);
			}
		});

		it("returns null when no active session", async () => {
			const result = await service.getActiveByUserId("user-1");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});

		it("returns null after session completed", async () => {
			const startResult = await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");

			await service.complete(startResult.value.id);

			const result = await service.getActiveByUserId("user-1");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});

	describe("getByUserId", () => {
		it("returns all sessions for user", async () => {
			const micro = await service.start({
				userId: "user-1",
				breakType: "micro",
				durationMinutes: 2,
			});
			if (!micro.ok) throw new Error("Expected success");
			await service.complete(micro.value.id);

			const short = await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});
			if (!short.ok) throw new Error("Expected success");
			await service.complete(short.value.id);

			await service.start({
				userId: "user-2",
				breakType: "long",
				durationMinutes: 30,
			});

			const result = await service.getByUserId("user-1");

			expect(result.ok).toBe(true);
			if (result.ok) {
				expect(result.value).toHaveLength(2);
				expect(result.value?.every((s) => s.userId === "user-1")).toBe(true);
			}
		});

		it("returns empty array for user with no sessions", async () => {
			const result = await service.getByUserId("non-existent-user");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});
	});

	describe("getById", () => {
		it("returns session if found", async () => {
			const startResult = await service.start({
				userId: "user-1",
				breakType: "short",
				durationMinutes: 10,
			});

			expect(startResult.ok).toBe(true);
			if (!startResult.ok) throw new Error("Expected success");
			const session = startResult.value;

			const found = await service.getById(session.id);

			expect(found.ok).toBe(true);
			if (found.ok && found.value) {
				expect(found.value.id).toBe(session.id);
			}
		});

		it("returns null if not found", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});
});
