import type { UserPreferences, UserProfile } from "@ghc/domain";
import { DEFAULT_USER_PREFERENCES } from "@ghc/domain";
import type { UserRepository } from "@ghc/repositories/user-repository";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

/**
 * In-memory implementation of UserRepository for development/testing.
 * En producción se reemplazaría por adaptador PostgreSQL/SQLite.
 */
export class InMemoryUserRepository {
	private users = new Map<string, UserProfile>();
	private emails = new Map<string, string>(); // email -> userId

	async create(profile: UserProfile): Promise<Result<void, Error>> {
		if (profile.email && this.emails.has(profile.email.toLowerCase())) {
			return { ok: false, error: new Error("Email already registered") };
		}
		this.users.set(profile.id, profile);
		if (profile.email) {
			this.emails.set(profile.email.toLowerCase(), profile.id);
		}
		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<UserProfile | null, Error>> {
		const profile = this.users.get(id) ?? null;
		return { ok: true, value: profile };
	}

	async findByEmail(email: string): Promise<Result<UserProfile | null, Error>> {
		const userId = this.emails.get(email.toLowerCase());
		if (!userId) return { ok: true, value: null };
		return { ok: true, value: this.users.get(userId) ?? null };
	}

	async update(profile: UserProfile): Promise<Result<void, Error>> {
		if (!this.users.has(profile.id)) {
			return { ok: false, error: new Error("User not found") };
		}
		this.users.set(profile.id, profile);
		return { ok: true, value: undefined };
	}

	async updatePreferences(
		userId: string,
		preferences: Partial<UserPreferences>,
	): Promise<Result<void, Error>> {
		const user = this.users.get(userId);
		if (!user) return { ok: false, error: new Error("User not found") };

		this.users.set(userId, {
			...user,
			preferences: { ...user.preferences, ...preferences },
			updatedAt: new Date(),
		});
		return { ok: true, value: undefined };
	}

	async delete(id: string): Promise<Result<void, Error>> {
		const user = this.users.get(id);
		if (user?.email) {
			this.emails.delete(user.email.toLowerCase());
		}
		this.users.delete(id);
		return { ok: true, value: undefined };
	}
}

export const userRepository = new InMemoryUserRepository();
