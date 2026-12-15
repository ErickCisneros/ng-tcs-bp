import { inject } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

/**
 * Caso de uso: registra un nuevo producto financiero.
 *
 * @remarks
 * Delega en {@link IProductsInteractor}.
 */
export class CreateProductUseCase implements Usecase<ProductModel, Observable<ProductModel>> {
  private readonly interactor = inject(IProductsInteractor);

  /**
   * Crea el producto indicado.
   *
   * @param product - Producto a crear.
   * @returns Observable que emite el producto creado, o falla si el identificador ya existe.
   */
  execute(product: ProductModel): Observable<ProductModel> {
    return this.interactor.create(product);
  }
}
