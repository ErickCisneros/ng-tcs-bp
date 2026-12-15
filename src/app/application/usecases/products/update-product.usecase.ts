import { inject } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

/**
 * Caso de uso: actualiza un producto financiero existente.
 *
 * @remarks
 * Delega en {@link IProductsInteractor}.
 */
export class UpdateProductUseCase implements Usecase<ProductModel, Observable<ProductModel>> {
  private readonly interactor = inject(IProductsInteractor);

  /**
   * Actualiza el producto indicado.
   *
   * @param product - Producto con los datos actualizados.
   * @returns Observable que emite el producto actualizado.
   */
  execute(product: ProductModel): Observable<ProductModel> {
    return this.interactor.update(product);
  }
}
