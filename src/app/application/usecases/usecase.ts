/**
 * Contrato de un caso de uso de la aplicación.
 *
 * @typeParam T - Tipo del parámetro de entrada.
 * @typeParam R - Tipo del resultado.
 */
export interface Usecase<T, R> {
  /**
   * Ejecuta el caso de uso.
   *
   * @param param - Parámetro de entrada.
   * @returns Resultado del caso de uso.
   */
  execute(param: T): R;
}
