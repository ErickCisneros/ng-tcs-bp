/**
 * Contrato genérico para convertir datos entre dos representaciones.
 *
 * @typeParam I - Tipo de origen (por ejemplo, la entidad del API).
 * @typeParam O - Tipo de destino (por ejemplo, el modelo de dominio).
 */
export abstract class Mapper<I, O> {
  /**
   * Convierte un valor del tipo de origen al tipo de destino.
   *
   * @param param - Valor de origen.
   * @returns Valor convertido.
   */
  abstract mapFrom(param?: I): O;

  /**
   * Convierte un valor del tipo de destino al tipo de origen.
   *
   * @param param - Valor de destino.
   * @returns Valor convertido.
   */
  abstract mapTo(param?: O): I;
}
