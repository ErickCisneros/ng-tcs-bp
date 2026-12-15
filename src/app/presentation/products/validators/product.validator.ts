import { AsyncValidatorFn, ValidatorFn, Validators } from '@angular/forms';
import { PRODUCT_RULES, VerifyProductIdUseCase, isHttpUrl, isReleaseDateValid } from '@application';
import { catchError, map, of, switchMap, timer } from 'rxjs';

const ID_VERIFICATION_DEBOUNCE_MS = 400;

export const releaseDateValidator: ValidatorFn = (control) => {
  const value = control.value as string;
  return !value || isReleaseDateValid(value) ? null : { releaseDate: true };
};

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

export const logoUrlValidator: ValidatorFn = (control) => {
  const value = control.value as string;
  return !value || isHttpUrl(value) ? null : { url: true };
};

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
