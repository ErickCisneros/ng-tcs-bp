/**
 * Cuerpo de la petición para crear un producto en el API.
 */
export interface CreateProductRequest {
  /** Identificador único del producto. */
  id: string;
  /** Nombre del producto. */
  name: string;
  /** Descripción del producto. */
  description: string;
  /** URL del logo del producto. */
  logo: string;
  /** Fecha de liberación (`yyyy-MM-dd`). */
  date_release: string;
  /** Fecha de revisión (`yyyy-MM-dd`). */
  date_revision: string;
}
