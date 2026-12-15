import { ProductModel } from '@domain';
import { Observable } from 'rxjs';

/**
 * Contrato del repositorio de productos: expone el acceso a datos en términos del modelo de dominio.
 *
 * @remarks
 * Traduce entre {@link ProductModel} y las entidades del API. Se declara como clase
 * abstracta para poder usarse como token de inyección de Angular.
 */
export abstract class IProductsRepository {
  /**
   * Obtiene todos los productos.
   *
   * @returns Observable que emite la lista de productos.
   */
  abstract getAll(): Observable<ProductModel[]>;

  /**
   * Registra un nuevo producto.
   *
   * @param product - Producto a crear.
   * @returns Observable que emite el producto creado.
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
