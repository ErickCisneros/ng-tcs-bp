import { InjectionToken } from '@angular/core';
import { environment } from '@environments/environment';

/**
 * Token con la URL base del API de productos.
 *
 * @remarks
 * Toma el valor de `environment.apiUrl`: `/api` en desarrollo (redirigido por el proxy
 * de `ng serve`) y la URL remota del microservicio en producción.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiUrl,
});

/**
 * Token con el identificador del autor que se envía en la cabecera `authorId`.
 *
 * @remarks
 * Toma el valor de `environment.authorId`.
 */
export const AUTHOR_ID = new InjectionToken<string>('AUTHOR_ID', {
  providedIn: 'root',
  factory: () => environment.authorId,
});
