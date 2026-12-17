import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

/** Clave de traducción del mensaje mostrado cuando el error no tiene uno específico. */
const DEFAULT_MESSAGE = 'errors.http.unexpected';

/**
 * Claves de traducción (ver `public/i18n`) del mensaje para el usuario según el código
 * de estado HTTP.
 *
 * @remarks
 * El código `0` corresponde a errores de red; todos los `5xx` se agrupan en `500`.
 * Se emiten claves y no textos para que la presentación los traduzca al idioma activo
 * (y se actualicen si el usuario cambia de idioma con el error en pantalla).
 */
const HTTP_ERROR_MESSAGES: Record<number, string> = {
  0: 'errors.http.network',
  400: 'errors.http.badRequest',
  401: 'errors.http.unauthorized',
  404: 'errors.http.notFound',
  500: 'errors.http.server',
};

/**
 * Traduce un error a la clave del mensaje para el usuario.
 *
 * @param error - Error capturado.
 * @returns La clave asociada al código de estado, o {@link DEFAULT_MESSAGE}.
 */
const resolveMessage = (error: unknown): string => {
  if (!(error instanceof HttpErrorResponse)) {
    return DEFAULT_MESSAGE;
  }
  const status = error.status >= 500 ? 500 : error.status;
  return HTTP_ERROR_MESSAGES[status] ?? DEFAULT_MESSAGE;
};

/**
 * Interceptor que convierte los errores HTTP en `Error` cuyo mensaje es una clave de traducción.
 *
 * @param request - Petición saliente.
 * @param next - Siguiente manejador de la cadena.
 * @returns Observable con los eventos de la respuesta; en caso de fallo emite un `Error`
 * cuyo `message` es una clave que la interfaz muestra con el pipe `translate`.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => throwError(() => new Error(resolveMessage(error)))),
  );
