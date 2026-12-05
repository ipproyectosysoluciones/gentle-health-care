/**
 * Branded type utility for creating nominal types in TypeScript.
 * Provides type safety for IDs and other primitive values.
 *
 * Note: The branding is a compile-time construct using TypeScript's structural typing.
 * At runtime, branded values are just their underlying type (e.g., string).
 * The `isBranded` function performs a best-effort runtime check.
 */
export type Brand<K, T> = K & { __brand: T };

/**
 * Creates a branded type from a base type.
 */
export type Branded<T, B extends string> = T & { readonly __brand: B };

/**
 * Type guard to check if a value is a branded type.
 * Since branding is a compile-time construct, this performs a best-effort runtime check.
 * For string-based IDs, we check if it's a non-empty string.
 */
export function isBranded<T, B extends string>(
	value: unknown,
	brand: B,
): value is Branded<T, B> {
	if (typeof value !== "string" || value === "") {
		return false;
	}
	// Since branding is a compile-time construct, we can't verify the brand at runtime.
	// We just verify it's a valid non-empty string for string-based branded types.
	return true;
}

/**
 * Creates a branded value from a base value.
 * This is a compile-time cast; at runtime it's just the value itself.
 */
export function createBranded<T, B extends string>(
	value: T,
	_brand: B,
): Branded<T, B> {
	return value as Branded<T, B>;
}
