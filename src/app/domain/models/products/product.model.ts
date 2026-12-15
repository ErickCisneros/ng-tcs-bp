/**
 * Producto financiero en el modelo de dominio de la aplicación.
 */
export interface ProductModel {
  /** Identificador único del producto (3 a 10 caracteres). */
  id: string;
  /** Nombre del producto (5 a 100 caracteres). */
  name: string;
  /** Descripción del producto (10 a 200 caracteres). */
  description: string;
  /** URL HTTP(S) del logo del producto. */
  logo: string;
  /** Fecha de liberación en formato `yyyy-MM-dd`; debe ser hoy o posterior. */
  releaseDate: string;
  /** Fecha de revisión en formato `yyyy-MM-dd`; exactamente un año después de `releaseDate`. */
  revisionDate: string;
}
