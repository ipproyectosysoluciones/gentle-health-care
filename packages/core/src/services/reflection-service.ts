import type { Reflection } from "@ghc/domain";
import type { ReflectionType } from "@ghc/domain";
import type { ReflectionRepository } from "@ghc/repositories/reflection-repository";
import type { ReflectionId, UserId } from "@ghc/types";
import type { Result } from "@ghc/types";
import { err, ok } from "@ghc/types";

const VALID_REFLECTION_TYPES: ReflectionType[] = [
	"gratitude",
	"achievement",
	"challenge",
	"learning",
	"free_form",
];

export interface CreateReflectionInput {
	userId: string; // UserId
	type: ReflectionType;
	content: string;
}

export class ReflectionService {
	constructor(private readonly repository: ReflectionRepository) {}

	async create(
		input: CreateReflectionInput,
	): Promise<Result<Reflection, Error>> {
		if (!input.userId)
			return { ok: false, error: new Error("User ID is required") };
		if (!VALID_REFLECTION_TYPES.includes(input.type)) {
			return { ok: false, error: new Error("Invalid reflection type") };
		}
		if (!input.content?.trim()) {
			return { ok: false, error: new Error("Content is required") };
		}

		const now = new Date();
		const reflection: Reflection = {
			id: crypto.randomUUID() as ReflectionId,
			userId: input.userId,
			type: input.type,
			content: input.content.trim(),
			createdAt: now,
		};

		const saveResult = await this.repository.save(reflection);
		if (!saveResult.ok) return { ok: false, error: saveResult.error };

		return { ok: true, value: reflection };
	}

	async getByUserId(userId: string) {
		return this.repository.findByUserId(userId);
	}

	async getByUserIdAndType(userId: string, type: ReflectionType) {
		return this.repository.findByUserIdAndType(userId, type);
	}

	async getById(id: string) {
		return this.repository.findById(id);
	}
}
