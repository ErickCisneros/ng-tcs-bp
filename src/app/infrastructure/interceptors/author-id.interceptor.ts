import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL, AUTHOR_ID } from '../config';

/**
 * Interceptor que añade la cabecera `authorId` a las peticiones dirigidas al API de productos.
 *
 * @remarks
 * Solo modifica las peticiones cuya URL empieza por {@link API_BASE_URL}; el resto
 * se envía sin cambios.
 *
 * @param req - Petición saliente.
 * @param next - Siguiente manejador de la cadena.
 * @returns Observable con los eventos de la respuesta.
 */
export const authorIdInterceptor: HttpInterceptorFn = (req, next) => {
  const baseUrl = inject(API_BASE_URL);
  const authorId = inject(AUTHOR_ID);

  if (!req.url.startsWith(baseUrl)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { authorId } }));
};
