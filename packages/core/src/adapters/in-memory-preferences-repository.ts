import type { UserPreferences } from "@ghc/domain";
import type { PreferencesRepository } from "@ghc/repositories/preferences-repository";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { ok } from "@ghc/types";

export class InMemoryPreferencesRepository {
	private preferences = new Map<string, UserPreferences>();

	async save(
		preferences: UserPreferences,
		userId: string,
	): Promise<Result<void, Error>> {
		this.preferences.set(userId, preferences);
		return { ok: true, value: undefined };
	}

	async findByUserId(
		userId: string,
	): Promise<Result<UserPreferences | null, Error>> {
		return { ok: true, value: this.preferences.get(userId) ?? null };
	}

	async update(
		userId: string,
		preferences: Partial<UserPreferences>,
	): Promise<Result<void, Error>> {
		const existing = this.preferences.get(userId);
		if (!existing) {
			return { ok: false, error: new Error("User preferences not found") };
		}
		this.preferences.set(userId, { ...existing, ...preferences });
		return { ok: true, value: undefined };
	}
}

export const preferencesRepository = new InMemoryPreferencesRepository();
