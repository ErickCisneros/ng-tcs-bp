import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

/**
 * Caso de uso: elimina un producto financiero.
 *
 * @remarks
 * Delega en {@link IProductsInteractor}.
 */
export class DeleteProductUseCase implements Usecase<string, Observable<void>> {
  private readonly interactor = inject(IProductsInteractor);

  /**
   * Elimina el producto indicado.
   *
   * @param id - Identificador del producto a eliminar.
   * @returns Observable que se completa cuando el producto ha sido eliminado.
   */
  execute(id: string): Observable<void> {
    return this.interactor.delete(id);
  }
}
