import { ValidationErrors } from '@angular/forms';

type MessageResolver = (error: { requiredLength?: number }) => string;

const ERROR_MESSAGES: Record<string, MessageResolver> = {
  required: () => 'Este campo es requerido!',
  minlength: ({ requiredLength }) => `Mínimo ${requiredLength} caracteres!`,
  maxlength: ({ requiredLength }) => `Máximo ${requiredLength} caracteres!`,
  idTaken: () => 'ID no válido! Este ID ya existe.',
  idVerification: () => 'No se pudo verificar el ID. Intenta nuevamente.',
  releaseDate: () => 'La fecha debe ser igual o mayor a la fecha actual!',
};

export const resolveFieldError = (errors: ValidationErrors | null): string | null => {
  if (!errors) {
    return null;
  }
  const key = Object.keys(errors).find((errorKey) => errorKey in ERROR_MESSAGES);
  return key ? ERROR_MESSAGES[key](errors[key]) : null;
};
