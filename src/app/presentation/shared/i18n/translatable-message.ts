import { InterpolationParameters } from '@ngx-translate/core';

/**
 * Mensaje pendiente de traducir: clave de `public/i18n` más sus parámetros.
 *
 * @remarks
 * Se traduce en la plantilla con el pipe `translate`, de modo que el texto cambia al
 * instante cuando el usuario cambia de idioma.
 */
export interface TranslatableMessage {
  /** Clave de traducción, p. ej. `errors.field.required`. */
  key: string;
  /** Valores interpolados en la traducción, p. ej. `{ requiredLength: 3 }`. */
  params?: InterpolationParameters;
}
