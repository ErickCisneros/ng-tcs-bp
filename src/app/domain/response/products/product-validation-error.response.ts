/**
 * Errores de validación devueltos por el API, indexados por nombre de campo.
 *
 * @example
 * ```ts
 * const errors: ProductValidationErrorResponse = { name: 'El nombre es requerido' };
 * ```
 */
export type ProductValidationErrorResponse = Record<string, string>;
