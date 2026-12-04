import type { UserPreferences, UserProfile } from "@ghc/domain";
import { DEFAULT_USER_PREFERENCES } from "@ghc/domain";
import type { PreferencesRepository } from "@ghc/repositories/preferences-repository";
import type { UserRepository } from "@ghc/repositories/user-repository";
import type { UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

export interface CreateUserInput {
	displayName: string;
	email?: string;
	preferences?: Partial<UserPreferences>;
}

export class UserService {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly preferencesRepository: PreferencesRepository,
	) {}

	async create(input: CreateUserInput): Promise<Result<UserProfile, Error>> {
		if (!input.displayName?.trim()) {
			return { ok: false, error: new Error("Display name is required") };
		}

		if (input.email) {
			const existingEmail = await this.userRepository.findByEmail(input.email);
			if (existingEmail.ok && existingEmail.value) {
				return err(new Error("Email already registered"));
			}
		}

		const userId = crypto.randomUUID() as UserId;
		const preferences: UserPreferences = {
			...DEFAULT_USER_PREFERENCES,
			...input.preferences,
		};

		const profile: UserProfile = {
			id: userId,
			displayName: input.displayName.trim(),
			email: input.email?.toLowerCase() ?? null,
			preferences,
			createdAt: new Date(),
			updatedAt: new Date(),
		};

		const userResult = await this.userRepository.create(profile);
		if (!userResult.ok) return { ok: false, error: userResult.error };

		const prefsResult = await this.preferencesRepository.save(
			preferences,
			profile.id,
		);
		if (!prefsResult.ok) {
			await this.userRepository.delete(profile.id);
			return { ok: false, error: prefsResult.error };
		}

		return { ok: true, value: { ...profile, preferences } };
	}

	async getById(userId: string) {
		return this.userRepository.findById(userId);
	}

	async getByEmail(email: string) {
		return this.userRepository.findByEmail(email);
	}

	async updateProfile(
		userId: string,
		updates: Partial<UserProfile>,
	): Promise<Result<UserProfile, Error>> {
		const findResult = await this.userRepository.findById(userId);
		if (!findResult.ok) return findResult;
		if (!findResult.value)
			return { ok: false, error: new Error("User not found") };

		const updatedProfile: UserProfile = {
			...findResult.value,
			...updates,
			updatedAt: new Date(),
		};

		const updateResult = await this.userRepository.update(updatedProfile);
		if (!updateResult.ok) return { ok: false, error: updateResult.error };

		return { ok: true, value: updatedProfile };
	}

	async updatePreferences(
		userId: string,
		preferences: Partial<UserPreferences>,
	): Promise<Result<void, Error>> {
		return this.preferencesRepository.update(userId, preferences);
	}

	async getPreferences(userId: string) {
		return this.preferencesRepository.findByUserId(userId);
	}
}
