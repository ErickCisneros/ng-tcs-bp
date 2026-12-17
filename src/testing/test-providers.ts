import {
  provideTranslateLoader,
  provideTranslateService,
  TranslateLoader,
} from '@ngx-translate/core';
import { of } from 'rxjs';
import en from '../../public/i18n/en.json';
import es from '../../public/i18n/es.json';

/**
 * Cargador de traducciones para los tests: sirve los JSON reales de `public/i18n` de forma
 * síncrona, sin peticiones HTTP.
 */
class InMemoryTranslateLoader implements TranslateLoader {
  getTranslation(lang: string) {
    return of(lang === 'en' ? en : es);
  }
}

/**
 * Proveedores globales del entorno de pruebas (opción `providersFile` del builder
 * `@angular/build:unit-test`).
 *
 * @remarks
 * Todos los tests arrancan en español, así las aserciones validan también los textos reales.
 */
export default [
  provideTranslateService({
    lang: 'es',
    fallbackLang: 'es',
    loader: provideTranslateLoader(InMemoryTranslateLoader),
  }),
];
