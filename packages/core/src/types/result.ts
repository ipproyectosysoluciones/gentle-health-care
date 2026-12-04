/**
 * Railway-Oriented Programming: Result Type.
 *
 * Representa el resultado de una operación que puede fallar.
 * Inspirado en Railway-Oriented Programming (Scott Wlaschin).
 *
 * Ventajas sobre excepciones:
 * - Tipos de error explícitos en la firma
 * - Composición segura con map/flatMap
 * - No hay stack traces innecesarios
 * - Control de flujo explícito
 */

/**
 * Resultado de una operación que puede fallar.
 *
 * @typeParam T - Tipo del valor en caso de éxito
 * @typeParam E - Tipo del error en caso de fallo (default: Error)
 */
export type Result<T, E = Error> =
	| { readonly ok: true; readonly value: T }
	| { readonly ok: false; readonly error: E };

/**
 * Crea un resultado exitoso.
 *
 * @example
 * const result = ok(42); // { ok: true, value: 42 }
 */
export function ok<T>(value: T): Result<T, never> {
	return { ok: true, value };
}

/**
 * Crea un resultado fallido.
 *
 * @example
 * const result = err(new Error('Something went wrong'));
 */
export function err<E>(error: E): Result<never, E> {
	return { ok: false, error };
}

/**
 * Verifica si un Result es exitoso (ok: true).
 * Type guard para narrowing de tipos.
 */
export function isOk<T, E>(
	result: Result<T, E>,
): result is { readonly ok: true; readonly value: T } {
	return result.ok === true;
}

/**
 * Verifica si un Result es fallido (ok: false).
 * Type guard para narrowing de tipos.
 */
export function isErr<T, E>(
	result: Result<T, E>,
): result is { readonly ok: false; readonly error: E } {
	return result.ok === false;
}

/**
 * Transforma el valor de un Result exitoso.
 * No ejecuta la función si el Result es un error.
 *
 * @example
 * const result = ok(2).map(x => x * 3); // ok(6)
 * const err = err(new Error('oops')).map(x => x * 3); // err preserved
 */
export function map<T, E, U>(
	result: Result<T, E>,
	fn: (value: T) => U,
): Result<U, E> {
	if (result.ok) {
		return ok(fn(result.value));
	}
	return result;
}

/**
 * Transforma el error de un Result fallido.
 * No ejecuta la función si el Result es exitoso.
 */
export function mapErr<T, E, F>(
	result: Result<T, E>,
	fn: (error: E) => F,
): Result<T, F> {
	if (!result.ok) {
		return err(fn(result.error));
	}
	return result;
}

/**
 * Encadena dos operaciones que retornan Result.
 * Si el primero falla, propaga el error. Si tiene éxito, aplica la función.
 *
 * @example
 * const result = ok(2).flatMap(x => ok(x * 3)); // ok(6)
 * const err = err(new Error('fail')).flatMap(x => ok(x * 3)); // err preserved
 */
export function flatMap<T, E, U>(
	result: Result<T, E>,
	fn: (value: T) => Result<U, E>,
): Result<U, E> {
	if (result.ok) {
		return fn(result.value);
	}
	return result;
}

/**
 * Extrae el valor de un Result exitoso.
 * Lanza excepción si el Result es un error.
 *
 * @throws {E} Si el Result es un error
 * @example
 * const value = unwrap(ok(42)); // 42
 * unwrap(err(new Error('fail'))); // throws Error
 */
export function unwrap<T, E>(result: Result<T, E>): T {
	if (result.ok) {
		return result.value;
	}
	throw result.error;
}

/**
 * Extrae el valor o retorna un valor por defecto.
 *
 * @example
 * unwrapOr(ok(42), 0); // 42
 * unwrapOr(err(new Error()), 0); // 0
 */
export function unwrapOr<T, E>(result: Result<T, E>, defaultValue: T): T {
	return result.ok ? result.value : defaultValue;
}

/**
 * Convierte un Result en una Promise.
 * Útil para interoperabilidad con APIs basadas en Promises.
 */
export function toPromise<T, E>(result: Result<T, E>): Promise<T> {
	return result.ok
		? Promise.resolve(result.value)
		: Promise.reject(result.error);
}

/**
 * Crea un Result desde una función que puede lanzar.
 * Útil para envolver código síncrono que lanza excepciones.
 */
export function tryCatch<T>(fn: () => T): Result<T, Error> {
	try {
		return ok(fn());
	} catch (error) {
		return err(error instanceof Error ? error : new Error(String(error)));
	}
}

/**
 * Crea un Result desde una Promise.
 * Útil para convertir código async basado en Promises.
 */
export async function fromPromise<T>(
	promise: Promise<T>,
): Promise<Result<T, Error>> {
	try {
		const value = await promise;
		return ok(value);
	} catch (error) {
		return err(error instanceof Error ? error : new Error(String(error)));
	}
}

/**
 * Combina múltiples Results en uno solo.
 * Falla rápido: retorna el primer error encontrado.
 */
export function combine<T extends readonly Result<unknown, unknown>[]>(
	results: T,
): Result<
	{ [K in keyof T]: T[K] extends Result<infer V, unknown> ? V : never },
	unknown
> {
	const values: unknown[] = [];
	for (const result of results) {
		if (!result.ok) {
			return err(result.error);
		}
		values.push(result.value);
	}
	return ok(
		values as {
			[K in keyof T]: T[K] extends Result<infer V, unknown> ? V : never;
		},
	);
}
