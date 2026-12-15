/**
 * Producto financiero tal como lo expone el API remoto.
 *
 * @remarks
 * Usa la nomenclatura `snake_case` del backend. Para trabajar en la aplicación se
 * convierte a {@link ProductModel} mediante `ProductMapper`.
 */
export interface ProductEntity {
  /** Identificador único del producto. */
  id: string;
  /** Nombre del producto. */
  name: string;
  /** Descripción del producto. */
  description: string;
  /** URL del logo del producto. */
  logo: string;
  /** Fecha de liberación (ISO 8601). */
  date_release: string;
  /** Fecha de revisión (ISO 8601); un año después de la liberación. */
  date_revision: string;
}
