import type { UserPreferences, UserProfile } from "@ghc/domain";
import { DEFAULT_USER_PREFERENCES } from "@ghc/domain";
import type { UserRepository } from "@ghc/repositories/user-repository";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

export class InMemoryUserRepository {
	private profiles = new Map<string, UserProfile>();
	private emailIndex = new Map<string, string>(); // email -> userId

	async create(profile: UserProfile): Promise<Result<void, Error>> {
		if (profile.email && this.emailIndex.has(profile.email)) {
			return { ok: false, error: new Error("Email already registered") };
		}
		this.profiles.set(profile.id, profile);
		if (profile.email) this.emailIndex.set(profile.email, profile.id);
		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<UserProfile | null, Error>> {
		return { ok: true, value: this.profiles.get(id) ?? null };
	}

	async findByEmail(email: string): Promise<Result<UserProfile | null, Error>> {
		const userId = this.emailIndex.get(email);
		if (!userId) return { ok: true, value: null };
		return { ok: true, value: this.profiles.get(userId) ?? null };
	}

	async update(profile: UserProfile): Promise<Result<void, Error>> {
		if (!this.profiles.has(profile.id)) {
			return { ok: false, error: new Error("User not found") };
		}
		this.profiles.set(profile.id, profile);
		if (profile.email) this.emailIndex.set(profile.email, profile.id);
		return { ok: true, value: undefined };
	}

	async updatePreferences(
		userId: string,
		prefs: Partial<UserPreferences>,
	): Promise<Result<void, Error>> {
		const profile = this.profiles.get(userId);
		if (!profile) {
			return { ok: false, error: new Error("User not found") };
		}
		this.profiles.set(userId, {
			...profile,
			preferences: { ...profile.preferences, ...prefs },
		});
		return { ok: true, value: undefined };
	}

	async delete(id: string): Promise<Result<void, Error>> {
		const profile = this.profiles.get(id);
		if (profile?.email) this.emailIndex.delete(profile.email);
		this.profiles.delete(id);
		return { ok: true, value: undefined };
	}
}

export const userRepository = new InMemoryUserRepository();
