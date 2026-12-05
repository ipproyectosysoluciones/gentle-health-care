import type { BreakSession } from "@ghc/domain";
import type { BreakType } from "@ghc/domain";
import type { BreakSessionRepository } from "@ghc/repositories/break-session-repository";
import type { BreakSessionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

export interface StartBreakInput {
	userId: string; // UserId
	breakType: string; // BreakType
	durationMinutes: number;
}

export class BreakSessionService {
	constructor(private readonly repository: BreakSessionRepository) {}

	async start(input: {
		userId: string;
		breakType: string;
		durationMinutes: number;
	}): Promise<Result<BreakSession, Error>> {
		if (!input.userId)
			return { ok: false, error: new Error("User ID is required") };
		if (!["micro", "short", "long", "custom"].includes(input.breakType)) {
			return { ok: false, error: new Error("Invalid break type") };
		}
		if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 1) {
			return {
				ok: false,
				error: new Error("Duration must be a positive integer"),
			};
		}

		// Check for active session
		const activeResult = await this.repository.findActiveByUserId(input.userId);
		if (activeResult.ok && activeResult.value) {
			return {
				ok: false,
				error: new Error("An active break session already exists"),
			};
		}

		const now = new Date();
		const session: BreakSession = {
			id: crypto.randomUUID() as BreakSessionId,
			userId: input.userId,
			breakType: input.breakType,
			durationMinutes: input.durationMinutes,
			startedAt: now,
			completedAt: null,
			completed: false,
		};

		const saveResult = await this.repository.save(session);
		if (!saveResult.ok) return { ok: false, error: saveResult.error };

		return { ok: true, value: session };
	}

	async complete(sessionId: string): Promise<Result<BreakSession, Error>> {
		const findResult = await this.repository.findById(sessionId);
		if (!findResult.ok) return { ok: false, error: findResult.error };
		if (!findResult.value)
			return { ok: false, error: new Error("Break session not found") };

		const session = findResult.value;
		if (session.completed) {
			return { ok: false, error: new Error("Break session already completed") };
		}

		const now = new Date();
		const updatedSession: BreakSession = {
			...session,
			completedAt: now,
			completed: true,
		};

		const updateResult = await this.repository.update(updatedSession);
		if (!updateResult.ok) return { ok: false, error: updateResult.error };

		return { ok: true, value: updatedSession };
	}

	async getActiveByUserId(userId: string) {
		return this.repository.findActiveByUserId(userId);
	}

	async getByUserId(userId: string) {
		return this.repository.findByUserId(userId);
	}

	async getById(id: string) {
		return this.repository.findById(id);
	}
}
