import { ValidationErrors } from '@angular/forms';

/** Función que genera el mensaje de un error de validación a partir de sus datos. */
type MessageResolver = (error: { requiredLength?: number }) => string;

/** Mensajes para el usuario por clave de error de validación. */
const ERROR_MESSAGES: Record<string, MessageResolver> = {
  required: () => 'Este campo es requerido!',
  minlength: ({ requiredLength }) => `Mínimo ${requiredLength} caracteres!`,
  maxlength: ({ requiredLength }) => `Máximo ${requiredLength} caracteres!`,
  idTaken: () => 'ID no válido! Este ID ya existe.',
  idVerification: () => 'No se pudo verificar el ID!',
  releaseDate: () => 'La fecha debe ser hoy o posterior!',
  url: () => 'Ingresa una URL válida (http o https)!',
};

/**
 * Obtiene el mensaje del primer error de validación conocido.
 *
 * @param errors - Errores del control.
 * @returns Mensaje a mostrar, o `null` si no hay errores conocidos.
 */
export const resolveFieldError = (errors: ValidationErrors | null): string | null => {
  if (!errors) {
    return null;
  }
  const key = Object.keys(errors).find((errorKey) => errorKey in ERROR_MESSAGES);
  return key ? ERROR_MESSAGES[key](errors[key]) : null;
};
