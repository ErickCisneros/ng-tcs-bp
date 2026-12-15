import {
  CreateProductRequest,
  ProductEntity,
  ProductIdRequest,
  UpdateProductRequest,
} from '@domain';
import { Observable } from 'rxjs';

/**
 * Contrato del adaptador que se comunica con la fuente de datos remota de productos.
 *
 * @remarks
 * Trabaja con los tipos del API ({@link ProductEntity} y las peticiones del dominio).
 * Se declara como clase abstracta para poder usarse como token de inyección de Angular;
 * la implementación concreta vive en la capa de infraestructura.
 */
export abstract class IProductsAdapter {
  /**
   * Obtiene todos los productos financieros.
   *
   * @returns Observable que emite la lista de productos tal como los devuelve el API.
   */
  abstract getAll(): Observable<ProductEntity[]>;

  /**
   * Registra un nuevo producto.
   *
   * @param request - Datos del producto a crear.
   * @returns Observable que emite el producto creado.
   */
  abstract create(request: CreateProductRequest): Observable<ProductEntity>;

  /**
   * Actualiza un producto existente.
   *
   * @param request - Datos completos del producto a actualizar.
   * @returns Observable que emite el producto actualizado.
   */
  abstract update(request: UpdateProductRequest): Observable<ProductEntity>;

  /**
   * Elimina un producto.
   *
   * @param request - Identificador del producto a eliminar.
   * @returns Observable que se completa cuando el producto ha sido eliminado.
   */
  abstract delete(request: ProductIdRequest): Observable<void>;

  /**
   * Verifica si ya existe un producto con el identificador indicado.
   *
   * @param request - Identificador a verificar.
   * @returns Observable que emite `true` si el identificador ya está registrado.
   */
  abstract verifyId(request: ProductIdRequest): Observable<boolean>;
}
