import { InjectionToken, isDevMode } from '@angular/core';

/** URL del microservicio de productos financieros, usada en producción. */
const REMOTE_API_URL =
  'https://tribu-ti-staffing-desarrollo-afangwbmcrhucqfh.z01.azurefd.net/ipf-msa-productosfinancieros';

/** Prefijo que el proxy de desarrollo redirige al API remoto. */
const PROXIED_API_URL = '/api';

/**
 * Token con la URL base del API de productos.
 *
 * @remarks
 * En modo desarrollo usa `/api` (redirigido por el proxy de `ng serve`); en cualquier otro
 * caso, la URL remota del microservicio.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => (isDevMode() ? PROXIED_API_URL : REMOTE_API_URL),
});

/**
 * Token con el identificador del autor que se envía en la cabecera `authorId`.
 */
export const AUTHOR_ID = new InjectionToken<string>('AUTHOR_ID', {
  providedIn: 'root',
  factory: () => 'bp-author-001',
});
