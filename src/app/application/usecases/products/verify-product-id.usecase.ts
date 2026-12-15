import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors/contracts';
import { Usecase } from '../usecase';

/**
 * Caso de uso: verifica si un identificador de producto ya está registrado.
 *
 * @remarks
 * Delega en {@link IProductsInteractor}.
 */
export class VerifyProductIdUseCase implements Usecase<string, Observable<boolean>> {
  private readonly interactor = inject(IProductsInteractor);

  /**
   * Verifica la existencia del identificador.
   *
   * @param id - Identificador a verificar.
   * @returns Observable que emite `true` si el identificador ya existe.
   */
  execute(id: string): Observable<boolean> {
    return this.interactor.verifyId(id);
  }
}
