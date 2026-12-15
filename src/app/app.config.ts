import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { authorIdInterceptor, httpErrorInterceptor, PRODUCTS_IOC } from '@infrastructure';
import { routes } from './app.routes';

/**
 * Configuración global de la aplicación.
 *
 * @remarks
 * Registra:
 * - los listeners globales de errores del navegador,
 * - el enrutador con las {@link routes} de la aplicación,
 * - `HttpClient` con los interceptores {@link authorIdInterceptor} y {@link httpErrorInterceptor},
 * - los proveedores de inyección de dependencias del módulo de productos ({@link PRODUCTS_IOC}).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authorIdInterceptor, httpErrorInterceptor])),
    ...PRODUCTS_IOC,
  ],
};
