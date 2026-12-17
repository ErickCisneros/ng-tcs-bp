import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { authorIdInterceptor, httpErrorInterceptor, PRODUCTS_IOC } from '@infrastructure';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
// Importación directa para no arrastrar todo '@presentation/shared' al bundle inicial.
import { DEFAULT_LANGUAGE, LanguageService } from '@presentation/shared/services/language';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';

/**
 * Configuración global de la aplicación.
 *
 * @remarks
 * Registra:
 * - los listeners globales de errores del navegador,
 * - el enrutador con las {@link routes} de la aplicación,
 * - `HttpClient` con los interceptores {@link authorIdInterceptor} y {@link httpErrorInterceptor},
 * - los proveedores de inyección de dependencias del módulo de productos ({@link PRODUCTS_IOC}),
 * - `ngx-translate`, que carga las traducciones desde `public/i18n/{idioma}.json`. La app no
 *   arranca hasta tener cargado el idioma guardado, para no mostrar claves sin traducir.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authorIdInterceptor, httpErrorInterceptor])),
    ...PRODUCTS_IOC,
    provideTranslateService({
      fallbackLang: DEFAULT_LANGUAGE,
      // `useHttpBackend` evita los interceptores de la API al pedir los JSON de traducción.
      loader: provideTranslateHttpLoader({
        prefix: 'i18n/',
        suffix: '.json',
        useHttpBackend: true,
      }),
    }),
    provideAppInitializer(() => firstValueFrom(inject(LanguageService).init())),
  ],
};
