import type { Reflection } from "@ghc/domain";
import type { ReflectionRepository } from "@ghc/repositories/reflection-repository";
import type { ReflectionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { ok } from "@ghc/types";

export class InMemoryReflectionRepository {
	private reflections = new Map<string, Reflection>();
	private userIndex = new Map<string, Set<string>>();

	async save(reflection: Reflection): Promise<Result<void, Error>> {
		this.reflections.set(reflection.id, reflection);

		if (!this.userIndex.has(reflection.userId)) {
			this.userIndex.set(reflection.userId, new Set());
		}
		this.userIndex.get(reflection.userId)?.add(reflection.id);

		return { ok: true, value: undefined };
	}

	async findById(id: string): Promise<Result<Reflection | null, Error>> {
		return { ok: true, value: this.reflections.get(id) ?? null };
	}

	async findByUserId(userId: string): Promise<Result<Reflection[], Error>> {
		const reflectionIds = this.userIndex.get(userId) || new Set();
		const reflections: Reflection[] = [];

		for (const id of reflectionIds) {
			const reflection = this.reflections.get(id);
			if (reflection) reflections.push(reflection);
		}

		reflections.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

		return { ok: true, value: reflections };
	}

	async findByUserIdAndType(
		userId: string,
		type: string,
	): Promise<Result<Reflection[], Error>> {
		const reflectionIds = this.userIndex.get(userId) || new Set();
		const reflections: Reflection[] = [];

		for (const id of reflectionIds) {
			const reflection = this.reflections.get(id);
			if (reflection && reflection.type === type) {
				reflections.push(reflection);
			}
		}

		return { ok: true, value: reflections };
	}
}

export const reflectionRepository = new InMemoryReflectionRepository();
