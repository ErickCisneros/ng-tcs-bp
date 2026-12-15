import { FormControl, ValidationErrors, Validators } from '@angular/forms';
import { VerifyProductIdUseCase } from '@application';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';
import {
  PRODUCT_FIELD_VALIDATORS,
  logoUrlValidator,
  productIdAvailableValidator,
  releaseDateValidator,
} from './product.validator';

describe('product.validator', () => {
  describe('releaseDateValidator', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 5, 15, 12));
    });
    afterEach(() => vi.useRealTimers());

    it('no valida un valor vacío', () => {
      expect(releaseDateValidator(new FormControl(''))).toBeNull();
    });

    it('acepta la fecha de hoy y las posteriores', () => {
      expect(releaseDateValidator(new FormControl('2026-06-15'))).toBeNull();
      expect(releaseDateValidator(new FormControl('2026-07-01'))).toBeNull();
    });

    it('rechaza una fecha anterior a hoy', () => {
      expect(releaseDateValidator(new FormControl('2026-06-14'))).toEqual({ releaseDate: true });
    });
  });

  describe('logoUrlValidator', () => {
    it('no valida un valor vacío', () => {
      expect(logoUrlValidator(new FormControl(''))).toBeNull();
    });

    it('acepta una URL http(s)', () => {
      expect(logoUrlValidator(new FormControl('https://example.com/logo.png'))).toBeNull();
    });

    it('rechaza un valor que no es URL http(s)', () => {
      expect(logoUrlValidator(new FormControl('logo.png'))).toEqual({ url: true });
    });
  });

  describe('productIdAvailableValidator', () => {
    const createValidator = (response: Observable<boolean>) => {
      const useCase = { execute: vi.fn(() => response) };
      const validator = productIdAvailableValidator(useCase as unknown as VerifyProductIdUseCase);
      return { useCase, validator };
    };

    const run = (validator: ReturnType<typeof createValidator>['validator'], value: string) =>
      firstValueFrom(validator(new FormControl(value)) as Observable<ValidationErrors | null>);

    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('no consulta el API cuando el valor está vacío', async () => {
      const { useCase, validator } = createValidator(of(false));
      await expect(run(validator, '')).resolves.toBeNull();
      expect(useCase.execute).not.toHaveBeenCalled();
    });

    it('espera 400 ms antes de verificar el ID', async () => {
      const { useCase, validator } = createValidator(of(false));
      const result = run(validator, 'abc');

      await vi.advanceTimersByTimeAsync(399);
      expect(useCase.execute).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(useCase.execute).toHaveBeenCalledWith('abc');
      await expect(result).resolves.toBeNull();
    });

    it('marca idTaken cuando el ID ya existe', async () => {
      const { validator } = createValidator(of(true));
      const result = run(validator, 'abc');
      await vi.advanceTimersByTimeAsync(400);
      await expect(result).resolves.toEqual({ idTaken: true });
    });

    it('marca idVerification cuando la verificación falla', async () => {
      const { validator } = createValidator(throwError(() => new Error('falló')));
      const result = run(validator, 'abc');
      await vi.advanceTimersByTimeAsync(400);
      await expect(result).resolves.toEqual({ idVerification: true });
    });
  });

  describe('PRODUCT_FIELD_VALIDATORS', () => {
    const errorsOf = (field: keyof typeof PRODUCT_FIELD_VALIDATORS, value: string) =>
      new FormControl(value, PRODUCT_FIELD_VALIDATORS[field]).errors;

    it('todos los campos son requeridos', () => {
      for (const field of Object.keys(PRODUCT_FIELD_VALIDATORS)) {
        expect(PRODUCT_FIELD_VALIDATORS[field as keyof typeof PRODUCT_FIELD_VALIDATORS]).toContain(
          Validators.required,
        );
      }
    });

    it.each([
      ['id', 3, 10],
      ['name', 5, 100],
      ['description', 10, 200],
    ] as const)('%s acepta entre %i y %i caracteres', (field, min, max) => {
      expect(errorsOf(field, 'a'.repeat(min - 1))).toHaveProperty('minlength');
      expect(errorsOf(field, 'a'.repeat(min))).toBeNull();
      expect(errorsOf(field, 'a'.repeat(max))).toBeNull();
      expect(errorsOf(field, 'a'.repeat(max + 1))).toHaveProperty('maxlength');
    });

    it('logo exige una URL válida', () => {
      expect(errorsOf('logo', 'logo')).toEqual({ url: true });
      expect(errorsOf('logo', 'https://example.com/logo.png')).toBeNull();
    });

    it('releaseDate rechaza fechas pasadas', () => {
      expect(errorsOf('releaseDate', '2000-01-01')).toEqual({ releaseDate: true });
    });
  });
});
