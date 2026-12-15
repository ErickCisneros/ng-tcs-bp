import { inject } from '@angular/core';
import { ProductModel } from '@domain';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

/**
 * Caso de uso: obtiene el listado de productos financieros.
 *
 * @remarks
 * Delega en {@link IProductsInteractor}.
 */
export class GetProductsUseCase implements Usecase<void, Observable<ProductModel[]>> {
  private readonly interactor = inject(IProductsInteractor);

  /**
   * Obtiene todos los productos.
   *
   * @returns Observable que emite la lista de productos.
   */
  execute(): Observable<ProductModel[]> {
    return this.interactor.getAll();
  }
}
