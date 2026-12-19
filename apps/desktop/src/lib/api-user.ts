/**
 * API User - User and Profile management
 */

import { invokeCommand, invokeWithInput, invokeWithIdAndInput } from "./api-client-base";
import type {
	CreateUserInput,
	UpdateProfileInput,
	UpdatePreferencesInput,
	UserResponse,
	UserPreferencesResponse,
} from "./api-types";

export async function createUser(input: CreateUserInput) {
	return invokeWithInput<UserResponse>("create_user", input);
}

export async function getUser(id: string) {
	return invokeCommand<UserResponse | null>("get_user", { id });
}

export async function getUserByEmail(email: string) {
	return invokeCommand<UserResponse | null>("get_user_by_email", { email });
}

export async function updateProfile(id: string, input: UpdateProfileInput) {
	return invokeWithIdAndInput<UserResponse>("update_profile", id, input);
}

export async function updatePreferences(id: string, input: UpdatePreferencesInput) {
	return invokeWithIdAndInput<UserPreferencesResponse>("update_preferences", id, input);
}

export async function getPreferences(id: string) {
	return invokeCommand<UserPreferencesResponse>("get_preferences", { id });
}
EOF
git add apps/desktop/src/lib/api-user.ts && git commit -m "feat(desktop): add api-user.ts

- User/Profile API: createUser, getUser, getUserByEmail
- updateProfile, updatePreferences, getPreferences

~50 lines in 1 file

Refs: #desktop-infrastructure"
