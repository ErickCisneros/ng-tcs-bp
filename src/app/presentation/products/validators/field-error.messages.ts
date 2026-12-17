import { ValidationErrors } from '@angular/forms';
import { TranslatableMessage } from '@presentation/shared/i18n';

/** Función que genera el mensaje de un error de validación a partir de sus datos. */
type MessageResolver = (error: { requiredLength?: number }) => TranslatableMessage;

/** Mensaje sin parámetros para la clave `errors.field.{name}`. */
const plain =
  (name: string): MessageResolver =>
  () => ({ key: `errors.field.${name}` });

/** Mensaje que interpola la longitud requerida en la clave `errors.field.{name}`. */
const withLength =
  (name: string): MessageResolver =>
  ({ requiredLength }) => ({ key: `errors.field.${name}`, params: { requiredLength } });

/** Mensajes (claves de traducción) por clave de error de validación. */
const ERROR_MESSAGES: Record<string, MessageResolver> = {
  required: plain('required'),
  minlength: withLength('minlength'),
  maxlength: withLength('maxlength'),
  idTaken: plain('idTaken'),
  idVerification: plain('idVerification'),
  releaseDate: plain('releaseDate'),
  url: plain('url'),
};

/**
 * Obtiene el mensaje del primer error de validación conocido.
 *
 * @param errors - Errores del control.
 * @returns Mensaje a traducir y mostrar, o `null` si no hay errores conocidos.
 */
export const resolveFieldError = (errors: ValidationErrors | null): TranslatableMessage | null => {
  if (!errors) {
    return null;
  }
  const key = Object.keys(errors).find((errorKey) => errorKey in ERROR_MESSAGES);
  return key ? ERROR_MESSAGES[key](errors[key]) : null;
};
