/**
 * Petición que identifica a un producto por su `id`.
 *
 * @remarks
 * Se usa para eliminar un producto y para verificar si un identificador ya existe.
 */
export interface ProductIdRequest {
  /** Identificador del producto. */
  id: string;
}
