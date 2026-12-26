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
		const userSessions = this.userIndex.get(userId);
		if (!userSessions) return { ok: true, value: [] };
		const sessions: BreakSession[] = [];
		for (const id of userSessions) {
			const s = this.sessions.get(id);
			if (s) sessions.push(s);
		}
		return { ok: true, value: sessions };
	}

	async findActiveByUserId(
		userId: string,
	): Promise<Result<BreakSession | null, Error>> {
		const userSessions = this.userIndex.get(userId);
		if (!userSessions) return { ok: true, value: null };
		for (const id of userSessions) {
			const s = this.sessions.get(id);
			if (s && !s.completed) return { ok: true, value: s };
		}
		return { ok: true, value: null };
	}

	async update(session: BreakSession): Promise<Result<void, Error>> {
		if (!this.sessions.has(session.id)) {
			return { ok: false, error: new Error("Break session not found") };
		}
		this.sessions.set(session.id, session);
		return { ok: true, value: undefined };
	}
}

export const breakSessionRepository = new InMemoryBreakSessionRepository();
