import { AsyncValidatorFn, ValidatorFn, Validators } from '@angular/forms';
import { PRODUCT_RULES, VerifyProductIdUseCase, isHttpUrl, isReleaseDateValid } from '@application';
import { catchError, map, of, switchMap, timer } from 'rxjs';

/** Tiempo de espera (ms) antes de verificar el identificador en el API. */
const ID_VERIFICATION_DEBOUNCE_MS = 400;

/**
 * Valida que la fecha de liberación sea hoy o posterior.
 *
 * @returns `{ releaseDate: true }` si la fecha es anterior a hoy; `null` si es válida o está vacía.
 */
export const releaseDateValidator: ValidatorFn = (control) => {
  const value = control.value as string;
  return !value || isReleaseDateValid(value) ? null : { releaseDate: true };
};

/**
 * Crea un validador asíncrono que comprueba que el identificador no exista ya.
 *
 * @remarks
 * Espera {@link ID_VERIFICATION_DEBOUNCE_MS} ms antes de consultar el API; si el valor
 * cambia antes, la verificación anterior se descarta.
 *
 * @param verifyProductId - Caso de uso para verificar el identificador.
 * @returns Validador que devuelve `{ idTaken: true }` si el identificador existe,
 * `{ idVerification: true }` si la verificación falla, o `null` si está disponible.
 */
export const productIdAvailableValidator =
  (verifyProductId: VerifyProductIdUseCase): AsyncValidatorFn =>
  (control) => {
    const id = control.value as string;
    if (!id) {
      return of(null);
    }
    return timer(ID_VERIFICATION_DEBOUNCE_MS).pipe(
      switchMap(() => verifyProductId.execute(id)),
      map((exists) => (exists ? { idTaken: true } : null)),
      catchError(() => of({ idVerification: true })),
    );
  };

/**
 * Valida que el logo sea una URL `http` o `https` válida.
 *
 * @returns `{ url: true }` si la URL no es válida; `null` si es válida o está vacía.
 */
export const logoUrlValidator: ValidatorFn = (control) => {
  const value = control.value as string;
  return !value || isHttpUrl(value) ? null : { url: true };
};

/**
 * Validadores síncronos de cada campo del formulario de producto,
 * basados en las reglas de {@link PRODUCT_RULES}.
 */
export const PRODUCT_FIELD_VALIDATORS: Record<
  'id' | 'name' | 'description' | 'logo' | 'releaseDate',
  ValidatorFn[]
> = {
  id: [
    Validators.required,
    Validators.minLength(PRODUCT_RULES.id.min),
    Validators.maxLength(PRODUCT_RULES.id.max),
  ],
  name: [
    Validators.required,
    Validators.minLength(PRODUCT_RULES.name.min),
    Validators.maxLength(PRODUCT_RULES.name.max),
  ],
  description: [
    Validators.required,
    Validators.minLength(PRODUCT_RULES.description.min),
    Validators.maxLength(PRODUCT_RULES.description.max),
  ],
  logo: [Validators.required, logoUrlValidator],
  releaseDate: [Validators.required, releaseDateValidator],
};
