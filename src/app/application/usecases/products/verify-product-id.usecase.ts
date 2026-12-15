import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors/contracts';
import { Usecase } from '../usecase';

export class VerifyProductIdUseCase implements Usecase<string, Observable<boolean>> {
  private readonly interactor = inject(IProductsInteractor);

  execute(id: string): Observable<boolean> {
    return this.interactor.verifyId(id);
  }
}
