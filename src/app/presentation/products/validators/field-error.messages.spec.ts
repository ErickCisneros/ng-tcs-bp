import { resolveFieldError } from './field-error.messages';

describe('resolveFieldError', () => {
  it('devuelve null cuando no hay errores', () => {
    expect(resolveFieldError(null)).toBeNull();
  });

  it.each([
    [{ required: true }, 'Este campo es requerido!'],
    [{ minlength: { requiredLength: 3, actualLength: 1 } }, 'Mínimo 3 caracteres!'],
    [{ maxlength: { requiredLength: 10, actualLength: 11 } }, 'Máximo 10 caracteres!'],
    [{ idTaken: true }, 'ID no válido! Este ID ya existe.'],
    [{ idVerification: true }, 'No se pudo verificar el ID!'],
    [{ releaseDate: true }, 'La fecha debe ser hoy o posterior!'],
    [{ url: true }, 'Ingresa una URL válida (http o https)!'],
  ])('traduce %o', (errors, message) => {
    expect(resolveFieldError(errors)).toBe(message);
  });

  it('devuelve null cuando ningún error es conocido', () => {
    expect(resolveFieldError({ pattern: true })).toBeNull();
  });

  it('ignora los errores desconocidos y usa el primero conocido', () => {
    expect(resolveFieldError({ pattern: true, required: true })).toBe('Este campo es requerido!');
  });

  it('usa el primer error conocido cuando hay varios', () => {
    expect(resolveFieldError({ minlength: { requiredLength: 5 }, idTaken: true })).toBe(
      'Mínimo 5 caracteres!',
    );
  });
});
