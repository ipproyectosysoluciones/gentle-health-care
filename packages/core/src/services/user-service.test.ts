import type { UserPreferences, UserProfile } from "@ghc/domain";
import { DEFAULT_USER_PREFERENCES } from "@ghc/domain";
import type { PreferencesRepository } from "@ghc/repositories/preferences-repository";
import type { UserRepository } from "@ghc/repositories/user-repository";
import type { Result } from "@ghc/types";
import { isOk } from "@ghc/types";
import { beforeEach, describe, expect, it } from "vitest";
import { UserService } from "./user-service.js";
import type { CreateUserInput } from "./user-service.js";

const createMockUserRepo = () => {
	const storage = new Map<string, UserProfile>();
	return {
		storage,
		create: async (profile: UserProfile): Promise<Result<void, Error>> => {
			storage.set(profile.id, profile);
			return { ok: true, value: undefined };
		},
		findById: async (
			id: string,
		): Promise<Result<UserProfile | null, Error>> => {
			return { ok: true, value: storage.get(id) ?? null };
		},
		findByEmail: async (
			email: string,
		): Promise<Result<UserProfile | null, Error>> => {
			for (const profile of storage.values()) {
				if (profile.email === email) return { ok: true, value: profile };
			}
			return { ok: true, value: null };
		},
		update: async (profile: UserProfile): Promise<Result<void, Error>> => {
			storage.set(profile.id, profile);
			return { ok: true, value: undefined };
		},
		updatePreferences: async (
			userId: string,
			preferences: Partial<UserPreferences>,
		): Promise<Result<void, Error>> => {
			const profile = storage.get(userId);
			if (profile) {
				storage.set(userId, {
					...profile,
					preferences: { ...profile.preferences, ...preferences },
				});
			}
			return { ok: true, value: undefined };
		},
		delete: async (id: string): Promise<Result<void, Error>> => {
			storage.delete(id);
			return { ok: true, value: undefined };
		},
	} as UserRepository;
};

const createMockPrefsRepo = () => {
	const storage = new Map<string, UserPreferences>();
	return {
		storage,
		save: async (
			preferences: UserPreferences,
			userId: string,
		): Promise<Result<void, Error>> => {
			storage.set(userId, preferences);
			return { ok: true, value: undefined };
		},
		findByUserId: async (
			userId: string,
		): Promise<Result<UserPreferences | null, Error>> => {
			return { ok: true, value: storage.get(userId) ?? null };
		},
		update: async (
			userId: string,
			preferences: Partial<UserPreferences>,
		): Promise<Result<void, Error>> => {
			const existing = storage.get(userId);
			if (!existing) {
				return { ok: false, error: new Error("User preferences not found") };
			}
			storage.set(userId, { ...existing, ...preferences });
			return { ok: true, value: undefined };
		},
	} as PreferencesRepository;
};

describe("UserService", () => {
	let service: UserService;
	let mockUserRepo: ReturnType<typeof createMockUserRepo>;
	let mockPrefsRepo: ReturnType<typeof createMockPrefsRepo>;

	beforeEach(() => {
		mockUserRepo = createMockUserRepo();
		mockPrefsRepo = createMockPrefsRepo();
		service = new UserService(mockUserRepo, mockPrefsRepo);
	});

	describe("create", () => {
		it("creates a valid user with defaults", async () => {
			const input: CreateUserInput = {
				displayName: "Test User",
				email: "test@example.com",
			};

			const result = await service.create(input);

			expect(isOk(result)).toBe(true);
			if (isOk(result)) {
				const user = result.value;
				expect(user.id).toBeDefined();
				expect(user.displayName).toBe("Test User");
				expect(user.email).toBe("test@example.com");
				expect(user.preferences).toEqual(DEFAULT_USER_PREFERENCES);
				expect(user.createdAt).toBeInstanceOf(Date);
				expect(user.updatedAt).toBeInstanceOf(Date);
			}
		});

		it("uses provided preferences", async () => {
			const input: CreateUserInput = {
				displayName: "Test User 2",
				email: "test2@example.com",
				preferences: {
					language: "en",
					theme: "dark",
				},
			};

			const result = await service.create(input);

			expect(isOk(result)).toBe(true);
			if (isOk(result)) {
				const user = result.value;
				expect(user.preferences.language).toBe("en");
				expect(user.preferences.theme).toBe("dark");
			}
		});

		it("rejects empty display name", async () => {
			const input: CreateUserInput = {
				displayName: "",
				email: "test@example.com",
			};

			const result = await service.create(input);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Display name is required");
			}
		});

		it("rejects duplicate email", async () => {
			const input1: CreateUserInput = {
				displayName: "User 1",
				email: "duplicate@example.com",
			};
			await service.create(input1);

			const input2: CreateUserInput = {
				displayName: "User 2",
				email: "duplicate@example.com",
			};

			const result = await service.create(input2);

			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("Email already registered");
			}
		});

		it("trims display name", async () => {
			const input: CreateUserInput = {
				displayName: "  Trimmed User  ",
				email: "trimmed@example.com",
			};

			const result = await service.create(input);

			expect(isOk(result)).toBe(true);
			if (isOk(result)) {
				const user = result.value;
				expect(user.displayName).toBe("Trimmed User");
			}
		});
	});

	describe("getById", () => {
		it("returns user if found", async () => {
			const createResult = await service.create({
				displayName: "Find Me",
				email: "findme@example.com",
			});

			expect(isOk(createResult)).toBe(true);
			if (isOk(createResult)) {
				const createdUser = createResult.value;

				const result = await service.getById(createdUser.id);

				expect(result.ok).toBe(true);
				if (result.ok && result.value) {
					expect(result.value.id).toBe(createdUser.id);
				}
			}
		});

		it("returns null for non-existent", async () => {
			const result = await service.getById("non-existent-id");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});

	describe("getByEmail", () => {
		it("returns user by email", async () => {
			const createResult = await service.create({
				displayName: "Email Find",
				email: "emailfind@example.com",
			});

			expect(isOk(createResult)).toBe(true);
			if (isOk(createResult)) {
				const createdUser = createResult.value;

				const result = await service.getByEmail("emailfind@example.com");

				expect(result.ok).toBe(true);
				if (result.ok && result.value) {
					expect(result.value.id).toBe(createdUser.id);
				}
			}
		});

		it("returns null for non-existent email", async () => {
			const result = await service.getByEmail("nonexistent@example.com");
			expect(result.ok).toBe(true);
			if (result.ok) expect(result.value).toBeNull();
		});
	});

	describe("updateProfile", () => {
		it("updates display name", async () => {
			const createResult = await service.create({
				displayName: "Original Name",
				email: "updatename@example.com",
			});

			expect(isOk(createResult)).toBe(true);
			if (isOk(createResult)) {
				const createdUser = createResult.value;

				const result = await service.updateProfile(createdUser.id, {
					displayName: "Updated Name",
				});

				expect(result.ok).toBe(true);
				if (isOk(result)) {
					const updated = result.value;
					expect(updated.displayName).toBe("Updated Name");
					expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(
						createdUser.updatedAt.getTime(),
					);
				}
			}
		});

		it("returns error for non-existent user", async () => {
			const result = await service.updateProfile("non-existent", {
				displayName: "New Name",
			});
			expect(result.ok).toBe(false);
			if (!result.ok) {
				expect(result.error.message).toBe("User not found");
			}
		});
	});

	describe("updatePreferences", () => {
		it("updates user preferences", async () => {
			const createResult = await service.create({
				displayName: "Prefs User",
				email: "prefs@example.com",
			});

			expect(isOk(createResult)).toBe(true);
			if (isOk(createResult)) {
				const createdUser = createResult.value;

				const result = await service.updatePreferences(createdUser.id, {
					language: "en",
					theme: "dark",
				});

				expect(result.ok).toBe(true);
			}
		});
	});

	describe("getPreferences", () => {
		it("returns user preferences", async () => {
			const createResult = await service.create({
				displayName: "Prefs Get",
				email: "prefsget@example.com",
			});

			expect(isOk(createResult)).toBe(true);
			if (isOk(createResult)) {
				const createdUser = createResult.value;

				const result = await service.getPreferences(createdUser.id);

				expect(result.ok).toBe(true);
				if (result.ok) {
					expect(result.value).toBeDefined();
					expect(result.value?.language).toBeDefined();
				}
			}
		});
	});
});
