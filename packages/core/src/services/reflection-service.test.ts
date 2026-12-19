import type { Reflection } from "@ghc/domain";
import type { ReflectionType } from "@ghc/domain";
import type { ReflectionRepository } from "@ghc/repositories/reflection-repository";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { ReflectionService } from "./reflection-service.js";
import type { CreateReflectionInput } from "./reflection-service.js";

const VALID_REFLECTION_TYPES: ReflectionType[] = [
	"gratitude",
	"achievement",
	"challenge",
	"learning",
	"free_form",
];

const createMockRepository = () => {
	const storage = new Map<string, Reflection>();
	return {
		storage,
		save: async (reflection: Reflection): Promise<Result<void, Error>> => {
			storage.set(reflection.id, reflection);
			return { ok: true, value: undefined };
		},
		findById: async (id: string): Promise<Result<Reflection | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByUserId: async (
			userId: string,
		): Promise<Result<Reflection[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(r) => r.userId === userId,
			);
			return { ok: true, value: results };
		},
		findByUserIdAndType: async (
			userId: string,
			type: string,
		): Promise<Result<Reflection[], Error>> => {
			const results = Array.from(storage.values()).filter(
				(r) => r.userId === userId && r.type === type,
			);
			return { ok: true, value: results };
		},
	} as ReflectionRepository;
};

describe("ReflectionService", () => {
	let service: ReflectionService;
	let mockRepo: ReturnType<typeof createMockRepository>;

	beforeEach(() => {
		mockRepo = createMockRepository();
		service = new ReflectionService(mockRepo);
	});

	describe("create", () => {
		for (const type of VALID_REFLECTION_TYPES) {
			it(`creates a valid ${type} reflection`, async () => {
				const input: CreateReflectionInput = {
					userId: "user-1",
					type,
					content: `This is my ${type} reflection content.`,
				};

				const result = await service.create(input);

				expect(result.ok).toBe(true);
				if (!result.ok) throw new Error("Expected success");
				const reflection = result.value;
				expect(reflection.id).toBeDefined();
				expect(reflection.userId).toBe("user-1");
				expect(reflection.type).toBe(type);
				expect(reflection.content).toBe(
					`This is my ${type} reflection content.`,
				);
				expect(reflection.createdAt).toBeInstanceOf(Date);
			});
		}

		it("trims content whitespace", async () => {
			const input: CreateReflectionInput = {
				userId: "user-1",
				type: "gratitude",
				content: "  Grateful for today  ",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(true);
			if (!result.ok) throw new Error("Expected success");
			expect(result.value.content).toBe("Grateful for today");
		});

		it("rejects missing userId", async () => {
			const input: CreateReflectionInput = {
				userId: "",
				type: "gratitude",
				content: "Some content",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User ID is required");
			}
		});

		it("rejects invalid reflection type", async () => {
			const input: CreateReflectionInput = {
				userId: "user-1",
				type: "invalid" as ReflectionType,
				content: "Some content",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Invalid reflection type");
			}
		});

		it("rejects empty content", async () => {
			const input: CreateReflectionInput = {
				userId: "user-1",
				type: "gratitude",
				content: "",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Content is required");
			}
		});

		it("rejects whitespace-only content", async () => {
			const input: CreateReflectionInput = {
				userId: "user-1",
				type: "gratitude",
				content: "   ",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Content is required");
			}
		});
	});

	describe("getByUserId", () => {
		it("returns all reflections for user", async () => {
			await service.create({
				userId: "user-1",
				type: "gratitude",
				content: "Grateful for coffee",
			});
			await service.create({
				userId: "user-1",
				type: "achievement",
				content: "Finished project",
			});
			await service.create({
				userId: "user-2",
				type: "gratitude",
				content: "User 2 reflection",
			});

			const result = await service.getByUserId("user-1");

			expect(result.ok).toBe(true);
			if (result.ok) {
				expect(result.value).toHaveLength(2);
				expect(result.value?.every((r) => r.userId === "user-1")).toBe(true);
			}
		});

		it("returns empty array for user with no reflections", async () => {
			const result = await service.getByUserId("non-existent-user");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});
	});

	describe("getByUserIdAndType", () => {
		it("returns reflections of specific type for user", async () => {
			await service.create({
				userId: "user-1",
				type: "gratitude",
				content: "First gratitude",
			});
			await service.create({
				userId: "user-1",
				type: "gratitude",
				content: "Second gratitude",
			});
			await service.create({
				userId: "user-1",
				type: "achievement",
				content: "Achievement reflection",
			});

			const result = await service.getByUserIdAndType("user-1", "gratitude");

			expect(result.ok).toBe(true);
			if (result.ok) {
				expect(result.value).toHaveLength(2);
				expect(result.value?.every((r) => r.type === "gratitude")).toBe(true);
			}
		});

		it("returns empty when type has no reflections", async () => {
			await service.create({
				userId: "user-1",
				type: "gratitude",
				content: "Grateful",
			});

			const result = await service.getByUserIdAndType("user-1", "challenge");

			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});

		it("returns empty for non-existent user", async () => {
			const result = await service.getByUserIdAndType(
				"non-existent",
				"gratitude",
			);
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toEqual([]);
		});
	});

	describe("getById", () => {
		it("returns reflection if found", async () => {
			const createResult = await service.create({
				userId: "user-1",
				type: "gratitude",
				content: "Test reflection",
			});

			expect(createResult.ok).toBe(true);
			if (!createResult.ok) throw new Error("Expected success");
			const reflection = createResult.value;

			const found = await service.getById(reflection.id);

			expect(found.ok).toBe(true);
			if (found.ok && found.value) {
				expect(found.value.id).toBe(reflection.id);
				expect(found.value.type).toBe("gratitude");
				expect(found.value.content).toBe("Test reflection");
			}
		});

		it("returns null if not found", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});
});
