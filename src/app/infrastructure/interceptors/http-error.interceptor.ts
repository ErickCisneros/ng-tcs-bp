import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/** Mensaje mostrado cuando el error no tiene un mensaje específico. */
const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Intenta nuevamente.';

/**
 * Mensajes para el usuario según el código de estado HTTP.
 *
 * @remarks
 * El código `0` corresponde a errores de red; todos los `5xx` se agrupan en `500`.
 */
const HTTP_ERROR_MESSAGES: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Verifica tu conexión.',
  400: 'La solicitud no es válida.',
  401: 'No tienes permisos para realizar esta acción.',
  404: 'No se encontró el producto solicitado.',
  500: 'Error interno del servidor. Intenta más tarde.',
};

/**
 * Traduce un error a un mensaje legible para el usuario.
 *
 * @param error - Error capturado.
 * @returns El mensaje asociado al código de estado, o {@link DEFAULT_MESSAGE}.
 */
const resolveMessage = (error: unknown): string => {
  if (!(error instanceof HttpErrorResponse)) {
    return DEFAULT_MESSAGE;
  }
  const status = error.status >= 500 ? 500 : error.status;
  return HTTP_ERROR_MESSAGES[status] ?? DEFAULT_MESSAGE;
};

/**
 * Interceptor que convierte los errores HTTP en `Error` con mensajes para el usuario.
 *
 * @param request - Petición saliente.
 * @param next - Siguiente manejador de la cadena.
 * @returns Observable con los eventos de la respuesta; en caso de fallo emite un `Error`
 * cuyo `message` se puede mostrar directamente en la interfaz.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => throwError(() => new Error(resolveMessage(error)))),
  );
