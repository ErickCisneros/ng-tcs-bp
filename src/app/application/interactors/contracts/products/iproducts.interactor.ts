import { ProductModel } from '@domain';
import { Observable } from 'rxjs';

/**
 * Contrato del interactor de productos: orquesta la lógica de negocio sobre el repositorio.
 *
 * @remarks
 * Trabaja con el modelo de dominio {@link ProductModel}. Se declara como clase abstracta
 * para poder usarse como token de inyección de Angular.
 */
export abstract class IProductsInteractor {
  /**
   * Obtiene todos los productos.
   *
   * @returns Observable que emite la lista de productos.
   */
  abstract getAll(): Observable<ProductModel[]>;

  /**
   * Registra un nuevo producto, validando que su identificador no exista previamente.
   *
   * @param product - Producto a crear.
   * @returns Observable que emite el producto creado, o falla si el identificador ya existe.
   */
  abstract create(product: ProductModel): Observable<ProductModel>;

  /**
   * Actualiza un producto existente.
   *
   * @param product - Producto con los datos actualizados.
   * @returns Observable que emite el producto actualizado.
   */
  abstract update(product: ProductModel): Observable<ProductModel>;

  /**
   * Elimina un producto.
   *
   * @param id - Identificador del producto a eliminar.
   * @returns Observable que se completa cuando el producto ha sido eliminado.
   */
  abstract delete(id: string): Observable<void>;

  /**
   * Verifica si ya existe un producto con el identificador indicado.
   *
   * @param id - Identificador a verificar.
   * @returns Observable que emite `true` si el identificador ya está registrado.
   */
  abstract verifyId(id: string): Observable<boolean>;
}
