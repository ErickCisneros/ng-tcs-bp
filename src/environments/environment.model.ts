/**
 * Forma común de las variables de entorno.
 *
 * @remarks
 * `environment.ts` (producción) y `environment.development.ts` (desarrollo) deben
 * cumplir esta interfaz para que el reemplazo de archivos en la compilación sea seguro.
 */
export interface Environment {
  /**
   * URL base del microservicio de productos financieros.
   *
   * @remarks
   * En desarrollo es `/api`: el proxy de `ng serve` (`proxy-local.conf.json` o
   * `proxy.conf.json`) la redirige al backend correspondiente.
   */
  apiUrl: string;
  /** Identificador del autor enviado en la cabecera `authorId` de las peticiones. */
  authorId: string;
}
