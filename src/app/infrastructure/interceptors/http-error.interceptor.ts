import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Intenta nuevamente.';

const HTTP_ERROR_MESSAGES: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Verifica tu conexión.',
  400: 'La solicitud no es válida.',
  401: 'No tienes permisos para realizar esta acción.',
  404: 'No se encontró el producto solicitado.',
  500: 'Error interno del servidor. Intenta más tarde.',
};

const resolveMessage = (error: unknown): string => {
  if (!(error instanceof HttpErrorResponse)) {
    return DEFAULT_MESSAGE;
  }
  const status = error.status >= 500 ? 500 : error.status;
  return HTTP_ERROR_MESSAGES[status] ?? DEFAULT_MESSAGE;
};

export const httpErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    catchError((error: unknown) => throwError(() => new Error(resolveMessage(error)))),
  );
