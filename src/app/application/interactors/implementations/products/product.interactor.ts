import { inject, Injectable } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable, switchMap, throwError } from 'rxjs';
import { IProductsRepository } from '../../../repositories';
import { IProductsInteractor } from '../../contracts';

/**
 * Implementación de {@link IProductsInteractor} que delega en {@link IProductsRepository}.
 */
@Injectable()
export class ProductsInteractor implements IProductsInteractor {
  private readonly repository = inject(IProductsRepository);

  /** {@inheritDoc IProductsInteractor.getAll} */
  getAll(): Observable<ProductModel[]> {
    return this.repository.getAll();
  }

  /**
   * Registra un nuevo producto si su identificador aún no existe.
   *
   * @param product - Producto a crear.
   * @returns Observable que emite el producto creado.
   * @throws `Error` (emitido en el observable) si ya existe un producto con el mismo `id`.
   */
  create(product: ProductModel): Observable<ProductModel> {
    return this.repository
      .verifyId(product.id)
      .pipe(
        switchMap((exists) =>
          exists
            ? throwError(() => new Error(`El producto con ID ${product.id} ya existe`))
            : this.repository.create(product),
        ),
      );
  }

  /** {@inheritDoc IProductsInteractor.update} */
  update(product: ProductModel): Observable<ProductModel> {
    return this.repository.update(product);
  }

  /** {@inheritDoc IProductsInteractor.delete} */
  delete(id: string): Observable<void> {
    return this.repository.delete(id);
  }

  /** {@inheritDoc IProductsInteractor.verifyId} */
  verifyId(id: string): Observable<boolean> {
    return this.repository.verifyId(id);
  }
}
