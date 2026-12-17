import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { resolveFieldError } from './field-error.messages';

describe('resolveFieldError', () => {
  it('devuelve null cuando no hay errores', () => {
    expect(resolveFieldError(null)).toBeNull();
  });

  it.each([
    [{ required: true }, { key: 'errors.field.required' }],
    [
      { minlength: { requiredLength: 3, actualLength: 1 } },
      { key: 'errors.field.minlength', params: { requiredLength: 3 } },
    ],
    [
      { maxlength: { requiredLength: 10, actualLength: 11 } },
      { key: 'errors.field.maxlength', params: { requiredLength: 10 } },
    ],
    [{ idTaken: true }, { key: 'errors.field.idTaken' }],
    [{ idVerification: true }, { key: 'errors.field.idVerification' }],
    [{ releaseDate: true }, { key: 'errors.field.releaseDate' }],
    [{ url: true }, { key: 'errors.field.url' }],
  ])('traduce %o a su clave', (errors, message) => {
    expect(resolveFieldError(errors)).toEqual(message);
  });

  it.each([
    [{ required: true }, 'Este campo es requerido!', 'This field is required!'],
    [{ minlength: { requiredLength: 3 } }, 'Mínimo 3 caracteres!', 'Minimum 3 characters!'],
    [{ maxlength: { requiredLength: 10 } }, 'Máximo 10 caracteres!', 'Maximum 10 characters!'],
    [{ idTaken: true }, 'ID no válido! Este ID ya existe.', 'Invalid ID! This ID already exists.'],
    [{ idVerification: true }, 'No se pudo verificar el ID!', 'The ID could not be verified!'],
    [
      { releaseDate: true },
      'La fecha debe ser hoy o posterior!',
      'The date must be today or later!',
    ],
    [{ url: true }, 'Ingresa una URL válida (http o https)!', 'Enter a valid URL (http or https)!'],
  ])('cada clave de %o tiene texto en español e inglés', (errors, es, en) => {
    const translate = TestBed.inject(TranslateService);
    const { key, params } = resolveFieldError(errors)!;
    expect(translate.instant(key, params)).toBe(es);
    translate.use('en');
    expect(translate.instant(key, params)).toBe(en);
  });

  it('devuelve null cuando ningún error es conocido', () => {
    expect(resolveFieldError({ pattern: true })).toBeNull();
  });

  it('ignora los errores desconocidos y usa el primero conocido', () => {
    expect(resolveFieldError({ pattern: true, required: true })).toEqual({
      key: 'errors.field.required',
    });
  });

  it('usa el primer error conocido cuando hay varios', () => {
    expect(resolveFieldError({ minlength: { requiredLength: 5 }, idTaken: true })).toEqual({
      key: 'errors.field.minlength',
      params: { requiredLength: 5 },
    });
  });
});
