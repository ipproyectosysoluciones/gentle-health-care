import type { BreakSession } from "@ghc/domain";
import type { BreakSessionRepository } from "@ghc/repositories/break-session-repository";
import type { BreakSessionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { ok } from "@ghc/types";

export class InMemoryBreakSessionRepository {
	private sessions = new Map<string, BreakSession>();
	private userIndex = new Map<string, Set<string>>();

	async save(session: BreakSession): Promise<Result<void, Error>> {
		this.sessions.set(session.id, session);

		if (!this.userIndex.has(session.userId)) {
			this.userIndex.set(session.userId, new Set());
		}
		this.userIndex.get(session.userId)?.add(session.id);

		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<BreakSession | null, Error>> {
		return { ok: true, value: this.sessions.get(id) ?? null };
	}

	async findByUserId(userId: string): Promise<Result<BreakSession[], Error>> {
		const sessionIds = this.userIndex.get(userId) || new Set();
		const sessions: BreakSession[] = [];

		for (const id of sessionIds) {
			const session = this.sessions.get(id);
			if (session) sessions.push(session);
		}

		sessions.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());

		return { ok: true, value: sessions };
	}

	async findActiveByUserId(
		userId: string,
	): Promise<Result<BreakSession | null, Error>> {
		const sessionIds = this.userIndex.get(userId) || new Set();

		for (const id of sessionIds) {
			const session = this.sessions.get(id);
			if (session && !session.completed) {
				return { ok: true, value: session };
			}
		}

		return { ok: true, value: null };
	}

	async update(session: BreakSession): Promise<Result<void, Error>> {
		if (!this.sessions.has(session.id)) {
			return { ok: false, error: new Error("Session not found") };
		}
		this.sessions.set(session.id, session);
		return { ok: true, value: undefined };
	}
}

export const breakSessionRepository = new InMemoryBreakSessionRepository();
