import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IProductsInteractor } from '../../interactors';
import { Usecase } from '../usecase';

export class DeleteProductUseCase implements Usecase<string, Observable<void>> {
  private readonly interactor = inject(IProductsInteractor);

  execute(id: string): Observable<void> {
    return this.interactor.delete(id);
  }
}
